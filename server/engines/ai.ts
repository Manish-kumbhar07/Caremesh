import { GoogleGenAI } from '@google/genai';
import type { HealthProfileInput, ParsedSymptoms } from '../types.ts';

export const GUIDE_DISCLAIMER = 'This is guidance, not a diagnosis. Consult a licensed doctor.';

export const GUIDE_SYSTEM_PROMPT = `You are CareMesh's AI Health Guide, a calm triage guide — NOT a doctor.
Strict safety rules:
1. Never diagnose a disease or medical condition.
2. Never name a medicine, drug, supplement, or dosage.
3. If the user mentions ANY red-flag symptom (chest pain, difficulty breathing, face droop, arm weakness, slurred speech, severe bleeding, high fever with confusion, fainting, severe abdominal pain, unconsciousness), immediately stop giving self-care advice and escalate to Emergency SOS.
4. Keep your answer short, calm, and actionable (2-4 sentences).
5. End every non-escalating response with: "${GUIDE_DISCLAIMER}"`;

const RED_FLAG_PHRASES = [
  'chest pain',
  'chest tightness',
  'difficulty breathing',
  'trouble breathing',
  'shortness of breath',
  "can't breathe",
  'cannot breathe',
  'face droop',
  'facial droop',
  'drooping face',
  'arm weakness',
  'weak arm',
  'slurred speech',
  'severe bleeding',
  'heavy bleeding',
  'uncontrolled bleeding',
  'high fever with confusion',
  'fainting',
  'fainted',
  'passed out',
  'unconscious',
  'unresponsive',
  'severe abdominal pain',
  'severe stomach pain',
  'heart attack',
  'stroke',
  'seizure',
];

export function hasRedFlagSymptom(text: string): boolean {
  const lower = text.toLowerCase();
  if (RED_FLAG_PHRASES.some((phrase) => lower.includes(phrase))) {
    return true;
  }
  const hasFever = lower.includes('fever');
  const hasConfusion = lower.includes('confusion') || lower.includes('confused');
  if (hasFever && hasConfusion) return true;
  const spo2Match = /(?:spo2|oxygen|o2|sat(?:uration)?)[^0-9]{0,12}(\d{2,3})/i.exec(text);
  if (spo2Match) {
    const val = Number(spo2Match[1]);
    if (val >= 40 && val <= 90) return true;
  }
  return false;
}

export function getActiveAiProvider(): 'gemini' | 'groq' | 'rules' {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (geminiKey && geminiKey !== 'MY_GEMINI_API_KEY') return 'gemini';
  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (groqKey && groqKey !== 'MY_GROQ_API_KEY') return 'groq';
  return 'rules';
}

export function parseSymptomsWithRules(
  text: string,
  profile?: HealthProfileInput | null,
): ParsedSymptoms {
  const lower = text.toLowerCase();
  const symptoms: string[] = [];
  const requiredCapabilities: string[] = ['Emergency & Triage'];

  // Extract age from text or profile
  let age: number | null = null;
  const ageMatch = /\b(?:age|aged|yo|yr|yrs|years?\s+old)\s*[:=-]?\s*(\d{1,3})\b|\b(\d{1,3})\s*(?:yo|yr|yrs|y\/o|years?\s+old)\b/i.exec(text);
  if (ageMatch) {
    const parsedAge = Number(ageMatch[1] ?? ageMatch[2]);
    if (Number.isFinite(parsedAge) && parsedAge >= 0 && parsedAge <= 120) age = parsedAge;
  } else if (profile?.age !== undefined && profile.age !== '') {
    const parsedAge = Number(profile.age);
    if (Number.isFinite(parsedAge) && parsedAge >= 0 && parsedAge <= 120) age = parsedAge;
  }

  // Extract SpO2 / oxygen
  let spo2: number | null = null;
  const spo2Match = /(?:spo2|oxygen|o2|sat(?:uration)?)[^0-9]{0,12}(\d{2,3})\s*%?/i.exec(text);
  if (spo2Match) {
    const val = Number(spo2Match[1]);
    if (val >= 40 && val <= 100) spo2 = val;
  }

  // Extract heart rate
  let heartRate: number | null = null;
  const hrMatch = /(?:hr|heart\s*rate|pulse)[^0-9]{0,8}(\d{2,3})/i.exec(text);
  if (hrMatch) {
    const val = Number(hrMatch[1]);
    if (val >= 25 && val <= 250) heartRate = val;
  }

  // Extract temperature (C or F -> convert F to C)
  let temperatureC: number | null = null;
  const tempMatch = /(?:temp(?:erature)?|fever)[^0-9]{0,10}(\d{2,3}(?:\.\d)?)\s*(°?\s*[cf])?/i.exec(text);
  if (tempMatch) {
    const rawVal = Number(tempMatch[1]);
    const unit = (tempMatch[2] ?? '').toLowerCase();
    if (unit.includes('f') || rawVal > 45) {
      temperatureC = Math.round((((rawVal - 32) * 5) / 9) * 10) / 10;
    } else if (rawVal >= 34 && rawVal <= 44) {
      temperatureC = rawVal;
    }
  }

  let needsOxygen = false;
  let needsVentilator = false;
  let needsBlood = false;
  let needsInsulin = false;
  let pregnancy = false;
  let unconscious = false;
  let severeBleeding = false;
  let isolated = false;

  const addCap = (cap: string) => {
    if (!requiredCapabilities.includes(cap)) requiredCapabilities.push(cap);
  };

  if (/chest\s*(pain|tightness|pressure)|heart\s*attack|cardiac|palpitation/.test(lower)) {
    symptoms.push('chest pain');
    addCap('Cardiac Care');
    addCap('ICU');
    needsOxygen = true;
  }
  if (/breath|wheez|asthma|suffocat|choking|hypox|gasping/.test(lower)) {
    symptoms.push('breathing difficulty');
    needsOxygen = true;
    if (/can'?t\s*breathe|cannot\s*breathe|gasping|ventilat|intubat/.test(lower)) {
      needsVentilator = true;
      addCap('ICU');
    }
  }
  if (spo2 !== null && spo2 < 94) {
    symptoms.push(`low oxygen (${spo2}%)`);
    needsOxygen = true;
    if (spo2 < 85) {
      needsVentilator = true;
      addCap('ICU');
    }
  }
  if (/accident|crash|trauma|fracture|broken\s*bone|head\s*injury|fall\b|hit\s*by/.test(lower)) {
    symptoms.push('trauma / injury');
    addCap('Trauma Unit');
  }
  if (/burn\b|burns\b|scalded|fire/.test(lower)) {
    symptoms.push('burns');
    addCap('Burns Ward');
    addCap('Trauma Unit');
  }
  if (/bleed|hemorrhag|blood\s*loss/.test(lower)) {
    if (/heavy|severe|uncontrol|lot\s*of|profuse|spurting/.test(lower)) {
      severeBleeding = true;
      needsBlood = true;
      symptoms.push('severe bleeding');
      addCap('Trauma Unit');
      addCap('ICU');
    } else {
      symptoms.push('bleeding');
    }
  }
  if (/stroke|face\s*droop|slurred\s*speech|arm\s*weakness|paralys|seizure|convuls/.test(lower)) {
    symptoms.push('neurological warning');
    addCap('Neurology');
    addCap('Stroke Unit');
  }
  if (/unconscious|unresponsive|faint|passed\s*out|collapsed/.test(lower)) {
    unconscious = true;
    symptoms.push('unconscious / fainting');
    addCap('ICU');
    needsOxygen = true;
  }
  if (/pregnan|labor|labour|delivery|matern|contraction|water\s*broke/.test(lower)) {
    pregnancy = true;
    symptoms.push('pregnancy / obstetric');
    addCap('Maternity');
  }
  if (/child|baby|infant|toddler|newborn|kid\b/.test(lower) || (age !== null && age <= 12)) {
    addCap('Pediatric ICU');
  }
  if (/dialys|kidney\s*fail/.test(lower)) {
    symptoms.push('renal / dialysis concern');
    addCap('Dialysis');
  }
  if (/dizz|vertigo|bp|blood\s*pressure/.test(lower)) {
    symptoms.push('dizziness / blood pressure');
  }
  if (/fever|chills|flu|hot\b/.test(lower)) {
    symptoms.push('fever');
  }
  if (/vomit|nausea|diarrh|dehydrat/.test(lower)) {
    symptoms.push('vomiting / GI');
  }
  if (/stomach|abdom|belly/.test(lower)) {
    symptoms.push(/severe/.test(lower) ? 'severe abdominal pain' : 'abdominal discomfort');
  }
  if (/headache|migraine/.test(lower)) {
    symptoms.push('headache');
  }
  if (/sprain|twist|cut\b|scrape|mild|minor|rash/.test(lower)) {
    symptoms.push('minor injury / symptom');
  }
  if (/insulin|diabet|blood\s*sugar|hyperglyc|hypoglyc/.test(lower)) {
    needsInsulin = true;
    symptoms.push('insulin / diabetic need');
  }
  if (/flood|trapped|cut\s*off|isolated|landslide|road\s*blocked|bridge\s*collapsed|can'?t\s*reach|cannot\s*reach|stranded|no\s*road|inaccessible/.test(lower)) {
    isolated = true;
    symptoms.push('isolated / road inaccessible');
  }
  if (symptoms.length === 0 && text.trim()) {
    symptoms.push(text.trim().slice(0, 60));
  }

  return {
    age,
    spo2,
    heartRate,
    temperatureC,
    symptoms,
    requiredCapabilities,
    needsOxygen,
    needsVentilator,
    needsBlood,
    needsInsulin,
    pregnancy,
    unconscious,
    severeBleeding,
    isolated,
    source: 'rules',
  };
}

function sanitizeJsonText(raw: string): string {
  return raw.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/i, '').trim();
}

export async function parseSymptoms(
  text: string,
  profile?: HealthProfileInput | null,
): Promise<ParsedSymptoms> {
  const baseline = parseSymptomsWithRules(text, profile);
  const provider = getActiveAiProvider();
  if (provider === 'rules' || !text.trim()) {
    return baseline;
  }

  const prompt = `Extract structured medical triage signals from the emergency message below.
Return ONLY valid JSON with these exact keys:
{
  "age": number | null,
  "spo2": number | null,
  "heartRate": number | null,
  "temperatureC": number | null,
  "symptoms": string[],
  "requiredCapabilities": string[],
  "needsOxygen": boolean,
  "needsVentilator": boolean,
  "needsBlood": boolean,
  "pregnancy": boolean,
  "unconscious": boolean,
  "severeBleeding": boolean
}
Allowed requiredCapabilities values: "Emergency & Triage", "Cardiac Care", "Trauma Unit", "ICU", "Neurology", "Stroke Unit", "Burns Ward", "Maternity", "Pediatric ICU", "Dialysis", "Orthopedics".
Do NOT diagnose. Extract only stated facts.
Patient profile age: ${profile?.age ?? 'unknown'}
Message: """${text.trim()}"""`;

  try {
    let rawOutput = '';
    if (provider === 'gemini') {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const res = await ai.models.generateContent({
        model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
        contents: prompt,
      });
      rawOutput = res.text ?? '';
    } else if (provider === 'groq') {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.GROQ_API_KEY!}`,
        },
        body: JSON.stringify({
          model: process.env.GROQ_MODEL || 'llama-3.1-8b-instant',
          temperature: 0,
          messages: [{ role: 'user', content: prompt }],
        }),
      });
      if (!res.ok) return baseline;
      const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
      rawOutput = data.choices?.[0]?.message?.content ?? '';
    }

    if (!rawOutput) return baseline;
    const parsed = JSON.parse(sanitizeJsonText(rawOutput)) as Partial<ParsedSymptoms>;

    // Merge LLM signals conservatively with baseline rules so critical flags are never dropped
    return {
      age: typeof parsed.age === 'number' && parsed.age >= 0 && parsed.age <= 120 ? parsed.age : baseline.age,
      spo2: typeof parsed.spo2 === 'number' && parsed.spo2 >= 40 && parsed.spo2 <= 100 ? parsed.spo2 : baseline.spo2,
      heartRate: typeof parsed.heartRate === 'number' && parsed.heartRate >= 25 && parsed.heartRate <= 250 ? parsed.heartRate : baseline.heartRate,
      temperatureC: typeof parsed.temperatureC === 'number' && parsed.temperatureC >= 34 && parsed.temperatureC <= 44 ? parsed.temperatureC : baseline.temperatureC,
      symptoms: Array.isArray(parsed.symptoms) && parsed.symptoms.length > 0
        ? Array.from(new Set([...baseline.symptoms, ...parsed.symptoms.map(String).slice(0, 8)]))
        : baseline.symptoms,
      requiredCapabilities: Array.from(new Set([
        ...baseline.requiredCapabilities,
        ...(Array.isArray(parsed.requiredCapabilities) ? parsed.requiredCapabilities.map(String) : []),
      ])),
      needsOxygen: Boolean(parsed.needsOxygen || baseline.needsOxygen),
      needsVentilator: Boolean(parsed.needsVentilator || baseline.needsVentilator),
      needsBlood: Boolean(parsed.needsBlood || baseline.needsBlood),
      needsInsulin: Boolean(parsed.needsInsulin || baseline.needsInsulin),
      pregnancy: Boolean(parsed.pregnancy || baseline.pregnancy),
      unconscious: Boolean(parsed.unconscious || baseline.unconscious),
      severeBleeding: Boolean(parsed.severeBleeding || baseline.severeBleeding),
      isolated: Boolean(parsed.isolated || baseline.isolated),
      source: provider,
    };
  } catch {
    return baseline;
  }
}

export async function runHealthGuide(input: string): Promise<{ escalate: boolean; message: string; source: 'gemini' | 'groq' | 'rules' }> {
  const trimmed = input.trim();
  const lower = trimmed.toLowerCase();

  // Deterministic red-flag gate always executes BEFORE any LLM call
  if (hasRedFlagSymptom(lower)) {
    return {
      escalate: true,
      message:
        'Please stop and seek emergency medical care immediately. Do not wait to see if these symptoms pass — open Emergency SOS to notify the nearest staffed hospital.',
      source: 'rules',
    };
  }

  const provider = getActiveAiProvider();
  if (provider !== 'rules') {
    try {
      let text = '';
      if (provider === 'gemini') {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
        const res = await ai.models.generateContent({
          model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
          contents: `${GUIDE_SYSTEM_PROMPT}\n\nUser message: """${trimmed}"""`,
        });
        text = res.text?.trim() ?? '';
      } else if (provider === 'groq') {
        const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.GROQ_API_KEY!}`,
          },
          body: JSON.stringify({
            model: process.env.GROQ_MODEL || 'llama-3.1-8b-instant',
            temperature: 0.2,
            messages: [
              { role: 'system', content: GUIDE_SYSTEM_PROMPT },
              { role: 'user', content: trimmed },
            ],
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
          text = data.choices?.[0]?.message?.content?.trim() ?? '';
        }
      }
      if (text) {
        const withDisclaimer = text.includes(GUIDE_DISCLAIMER) ? text : `${text}\n\n${GUIDE_DISCLAIMER}`;
        return { escalate: false, message: withDisclaimer, source: provider };
      }
    } catch {
      // Fall through to safe rules response
    }
  }

  if (lower.includes('fever')) {
    return {
      escalate: false,
      message: `For mild fever, rest in a cool, comfortable room and drink plenty of fluids like water or clear soup. Check your temperature regularly, and seek prompt in-person care if it rises very high, lasts more than two days, or comes with confusion, stiff neck, or trouble breathing.\n\n${GUIDE_DISCLAIMER}`,
      source: 'rules',
    };
  }
  if (lower.includes('headache')) {
    return {
      escalate: false,
      message: `For a mild headache, try resting in a quiet, dimly lit room, drinking water, and stepping away from bright screens for a while. If the pain comes on suddenly and severely, follows a head injury, or happens alongside vision or speech changes, seek urgent medical care.\n\n${GUIDE_DISCLAIMER}`,
      source: 'rules',
    };
  }
  if (lower.includes('stomach') || lower.includes('abdomen') || lower.includes('abdominal')) {
    return {
      escalate: false,
      message: `For mild stomach discomfort, sip clear fluids slowly, rest, and stick to light, simple foods when you feel ready. Seek prompt medical attention if the pain becomes severe, stays focused in one spot, lasts longer than a day, or comes with persistent vomiting or fever.\n\n${GUIDE_DISCLAIMER}`,
      source: 'rules',
    };
  }

  return {
    escalate: false,
    message: `Thanks for sharing. To help you decide on safe next steps, try noting how long these symptoms have lasted, whether they are getting worse, and resting with steady fluids in the meantime. If you feel unsteady or develop any warning signs such as chest pain, trouble breathing, severe bleeding, or confusion, use Emergency SOS right away.\n\n${GUIDE_DISCLAIMER}`,
    source: 'rules',
  };
}
