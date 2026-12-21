import type { HealthProfileInput, ParsedSymptoms, TriageLevel, TriageResult } from '../types.ts';

/**
 * Deterministic, explainable rule-based triage engine.
 * LLM only parses symptom text into structured signals; this engine owns the final score & level.
 */
export function scoreTriage(
  parsed: ParsedSymptoms,
  rawText: string,
  profile?: HealthProfileInput | null,
): TriageResult {
  const lower = rawText.toLowerCase();
  let score = 18;
  const reasons: string[] = [];

  const add = (points: number, reason: string) => {
    score += points;
    if (!reasons.includes(reason)) reasons.push(reason);
  };

  // Oxygen saturation (SpO2)
  if (parsed.spo2 !== null) {
    if (parsed.spo2 < 90) {
      add(42, `Low oxygen (${parsed.spo2}%)`);
    } else if (parsed.spo2 < 94) {
      add(26, `Borderline oxygen (${parsed.spo2}%)`);
    }
  }

  // Critical life-threatening signals
  if (parsed.unconscious) {
    add(48, 'Unconscious / fainting reported');
  }
  if (parsed.severeBleeding) {
    add(45, 'Severe uncontrolled bleeding');
  }
  if (/chest\s*(pain|tightness|pressure)|heart\s*attack|cardiac/.test(lower)) {
    add(36, 'Chest pain / cardiac warning');
  }
  if (/stroke|face\s*droop|slurred\s*speech|arm\s*weakness/.test(lower)) {
    add(46, 'Possible stroke warning signs');
  }
  if (/can'?t\s*breathe|cannot\s*breathe|gasping|suffocat/.test(lower)) {
    add(40, 'Severe breathing distress');
  } else if (/shortness of breath|difficulty breathing|trouble breathing/.test(lower)) {
    add(28, 'Shortness of breath');
  } else if (/wheez|tight breathing/.test(lower)) {
    add(22, 'Moderate wheezing / tight breathing');
  }
  if (/seizure|convuls/.test(lower)) {
    add(34, 'Seizure / neurological event');
  }
  if (/accident|crash|trauma|head\s*injury/.test(lower)) {
    add(28, 'Trauma / road accident');
  }
  if (/burn\b|burns\b/.test(lower)) {
    add(26, 'Burn injury');
  }
  if (parsed.pregnancy) {
    add(24, 'Obstetric / pregnancy alert');
  }
  if (parsed.isolated) {
    add(12, 'Isolated / road access blocked');
  }
  if (/severe\s*(abdominal|stomach)\s*pain/.test(lower)) {
    add(28, 'Severe abdominal pain');
  }

  // Vitals
  if (parsed.heartRate !== null && (parsed.heartRate > 120 || parsed.heartRate < 45)) {
    add(20, `Abnormal heart rate (${parsed.heartRate} bpm)`);
  }
  if (parsed.temperatureC !== null) {
    if (parsed.temperatureC >= 39.5) {
      add(22, `High fever (${parsed.temperatureC}°C)`);
    } else if (parsed.temperatureC >= 38) {
      add(12, `Fever (${parsed.temperatureC}°C)`);
    }
  } else if (/fever/.test(lower)) {
    if (/confusion|confused|stiff neck/.test(lower)) {
      add(35, 'Fever with confusion / neck stiffness');
    } else {
      add(12, 'Fever reported');
    }
  }

  // Moderate symptoms
  if (/dizz|vertigo|blood\s*pressure|\bbp\b/.test(lower)) {
    add(20, 'Dizziness / blood pressure concern');
  }
  if (/fracture|broken/.test(lower)) {
    add(20, 'Suspected fracture');
  }
  if (/vomit|dehydrat/.test(lower)) {
    add(14, 'Vomiting / dehydration risk');
  }
  if (/sprain|minor|mild|rash/.test(lower) && score < 40) {
    reasons.push('Minor injury / stable presentation');
  }

  // Age risk factor
  if (parsed.age !== null) {
    if (parsed.age >= 65) {
      add(14, `Age ${parsed.age} (high-risk)`);
    } else if (parsed.age <= 2) {
      add(16, `Infant (age ${parsed.age})`);
    } else if (parsed.age >= 55) {
      add(6, `Age ${parsed.age}`);
    }
  }

  // Chronic conditions from profile
  const chronic = (profile?.chronicConditions ?? []).filter((c) => c && c !== 'None');
  if (chronic.length > 0) {
    const highRiskMatch = chronic.filter((c) =>
      ['Heart disease', 'Asthma', 'Diabetes', 'Hypertension', 'Kidney disease', 'Epilepsy'].includes(c),
    );
    if (highRiskMatch.length > 0) {
      const boost = Math.min(16, highRiskMatch.length * 7);
      add(boost, `Chronic: ${highRiskMatch.join(', ')}`);
    }
  }

  // Clamp score
  const finalScore = Math.max(10, Math.min(99, Math.round(score)));
  let level: TriageLevel = 'GREEN';
  if (finalScore >= 75) level = 'RED';
  else if (finalScore >= 45) level = 'AMBER';

  if (reasons.length === 0) {
    reasons.push('General urgent assessment requested');
  }

  return {
    level,
    score: finalScore,
    reasons: reasons.slice(0, 5),
  };
}
