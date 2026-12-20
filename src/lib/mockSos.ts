import type { HealthProfile } from './store';
import type { SosResponse } from './types';

export const DEMO_SOS_RESPONSE: SosResponse = {
  caseId: 'CASE-1042',
  triage: {
    level: 'RED',
    score: 92,
    reasons: ['Low oxygen (88%)', 'Age 65', 'Chest pain'],
  },
  matches: [
    {
      facilityId: 'city-hospital',
      name: 'City Hospital',
      distanceKm: 2.1,
      staffedBeds: 4,
      score: 92,
      reasons: ['Cardiac emergency team ready', '4 staffed beds open', 'Fastest viable transfer'],
    },
    {
      facilityId: 'metro-care',
      name: 'Metro Care',
      distanceKm: 1.2,
      staffedBeds: 0,
      score: 0,
      reasons: [],
      skipped: true,
      skippedReason: '0 staffed beds',
    },
    {
      facilityId: 'aiims-trauma',
      name: 'AIIMS Trauma',
      distanceKm: 7.2,
      staffedBeds: 6,
      score: 81,
      reasons: ['6 staffed beds open', 'Level 1 trauma capable', 'Backup cardiac bay'],
    },
  ],
};

export const DEMO_HANDOFF_TOKEN = 'HND-4821';

export async function sosRequest(
  _text: string,
  _profile: HealthProfile | null,
  _location: string,
): Promise<SosResponse> {
  await new Promise((resolve) => window.setTimeout(resolve, 900));
  return DEMO_SOS_RESPONSE;
}
