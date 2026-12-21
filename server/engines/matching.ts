import { DEFAULT_REF_LAT, DEFAULT_REF_LNG, listFacilities } from '../db.ts';
import type { FacilityMatch, FacilityRecord, ParsedSymptoms, TriageResult } from '../types.ts';

/**
 * Smart facility matching engine.
 * Ranks by capability fit + staffed & ready beds + required supplies + distance.
 * Explicitly returns skipped nearby facilities (0 staffed beds / not accepting / missing critical supplies)
 * so both patients and coordinators understand WHY the nearest hospital may be bypassed.
 */
export function matchFacilities(
  parsed: ParsedSymptoms,
  triage: TriageResult,
  options?: {
    lat?: number | null;
    lng?: number | null;
    bloodGroup?: string;
    excludeFacilityIds?: string[];
    limit?: number;
  },
): FacilityMatch[] {
  const refLat = typeof options?.lat === 'number' && Number.isFinite(options.lat) ? options.lat : DEFAULT_REF_LAT;
  const refLng = typeof options?.lng === 'number' && Number.isFinite(options.lng) ? options.lng : DEFAULT_REF_LNG;
  const excluded = new Set(options?.excludeFacilityIds ?? []);
  const facilities = listFacilities(refLat, refLng);

  const scored: FacilityMatch[] = [];
  const skipped: FacilityMatch[] = [];

  for (const f of facilities) {
    if (excluded.has(f.facilityId)) {
      skipped.push({
        facilityId: f.facilityId,
        name: f.name,
        distanceKm: f.distanceKm,
        staffedBeds: f.beds.staffed,
        score: 0,
        reasons: [],
        skipped: true,
        skippedReason: 'Previously declined case',
      });
      continue;
    }

    // Hard eligibility checks
    if (!f.accessible) {
      skipped.push({
        facilityId: f.facilityId,
        name: f.name,
        distanceKm: f.distanceKm,
        staffedBeds: f.beds.staffed,
        score: 0,
        reasons: [],
        skipped: true,
        skippedReason: f.accessNote || 'Inaccessible (road blocked)',
      });
      continue;
    }

    if (!f.acceptingPatients || f.beds.staffed <= 0) {
      skipped.push({
        facilityId: f.facilityId,
        name: f.name,
        distanceKm: f.distanceKm,
        staffedBeds: f.beds.staffed,
        score: 0,
        reasons: [],
        skipped: true,
        skippedReason: f.beds.staffed <= 0 ? '0 staffed beds' : 'Not accepting patients',
      });
      continue;
    }

    if (parsed.needsOxygen && f.supplies.oxygenCylinders <= 0) {
      skipped.push({
        facilityId: f.facilityId,
        name: f.name,
        distanceKm: f.distanceKm,
        staffedBeds: f.beds.staffed,
        score: 0,
        reasons: [],
        skipped: true,
        skippedReason: '0 oxygen cylinders in stock',
      });
      continue;
    }

    if (parsed.needsVentilator && f.supplies.ventilators <= 0) {
      skipped.push({
        facilityId: f.facilityId,
        name: f.name,
        distanceKm: f.distanceKm,
        staffedBeds: f.beds.staffed,
        score: 0,
        reasons: [],
        skipped: true,
        skippedReason: 'No ventilators available',
      });
      continue;
    }

    // Soft scoring (0–100)
    const reasons: string[] = [];
    let score = 50;

    // 1. Capability fit (up to +26)
    const specialCaps = parsed.requiredCapabilities.filter((c) => c !== 'Emergency & Triage');
    if (specialCaps.length > 0) {
      const matchedCaps = specialCaps.filter((needed) =>
        f.capabilities.some((cap) => cap.toLowerCase().includes(needed.toLowerCase())),
      );
      if (matchedCaps.length > 0) {
        score += Math.min(26, matchedCaps.length * 14);
        reasons.push(`${matchedCaps.join(' & ')} ready`);
      } else {
        score -= 16;
        if (triage.level === 'RED') {
          reasons.push(`Missing ${specialCaps[0]}`);
        }
      }
    } else if (f.capabilities.some((cap) => cap.toLowerCase().includes('emergency'))) {
      score += 12;
      reasons.push('Emergency & Triage ready');
    }

    // 2. Staffed & ready beds (up to +18)
    if (f.beds.staffed >= 20) {
      score += 18;
    } else if (f.beds.staffed >= 5) {
      score += 12;
    } else {
      score += 4;
    }
    reasons.push(`${f.beds.staffed} staffed beds open`);

    // 3. Required supplies & blood (up to +12)
    if (parsed.needsOxygen) {
      if (f.supplies.oxygenCylinders >= 20) {
        score += 8;
        reasons.push(`Oxygen stocked (${f.supplies.oxygenCylinders})`);
      } else {
        score -= 6;
        reasons.push(`Low oxygen (${f.supplies.oxygenCylinders})`);
      }
    }
    if (parsed.needsVentilator) {
      if (f.supplies.ventilators >= 5) {
        score += 6;
        reasons.push(`${f.supplies.ventilators} ventilators ready`);
      }
    }
    if (parsed.needsInsulin && f.supplies.insulin <= 0) {
      skipped.push({
        facilityId: f.facilityId,
        name: f.name,
        distanceKm: f.distanceKm,
        staffedBeds: f.beds.staffed,
        score: 0,
        reasons: [],
        skipped: true,
        skippedReason: '0 insulin vials in stock',
      });
      continue;
    }

    if (parsed.needsBlood && options?.bloodGroup) {
      const key = options.bloodGroup as keyof FacilityRecord['blood'];
      const units = f.blood[key] ?? f.blood['O-'] ?? 0;
      if (units >= 4) {
        score += 6;
        reasons.push(`Blood ${options.bloodGroup}: ${units} units`);
      }
    }

    // 4. Distance penalty (closer is better, balanced against capability)
    const distPenalty = Math.min(28, Math.round(f.distanceKm * 2.4));
    score -= distPenalty;
    if (f.distanceKm <= 3) {
      reasons.push('Fast transfer distance');
    }

    // 5. Data freshness bonus
    if (f.updatedMinutesAgo <= 10) {
      score += 4;
    }

    scored.push({
      facilityId: f.facilityId,
      name: f.name,
      distanceKm: f.distanceKm,
      staffedBeds: f.beds.staffed,
      score: Math.max(25, Math.min(99, Math.round(score))),
      reasons: reasons.slice(0, 4),
    });
  }

  scored.sort((a, b) => b.score - a.score || a.distanceKm - b.distanceKm);
  skipped.sort((a, b) => a.distanceKm - b.distanceKm);

  const limit = options?.limit ?? 5;
  const topScored = scored.slice(0, Math.max(2, limit - 1));
  const closestSkipped = skipped.slice(0, 2);

  // Interleave closest skipped right after top match so users visibly see why nearest was skipped
  if (topScored.length > 0 && closestSkipped.length > 0) {
    return [topScored[0], closestSkipped[0], ...topScored.slice(1), ...closestSkipped.slice(1)].slice(0, limit);
  }
  return [...topScored, ...closestSkipped].slice(0, limit);
}
