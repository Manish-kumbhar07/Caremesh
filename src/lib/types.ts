export type TriageLevel = 'RED' | 'AMBER' | 'GREEN';

export interface Triage {
  level: TriageLevel;
  score: number;
  reasons: string[];
}

export interface FacilityMatch {
  facilityId: string;
  name: string;
  distanceKm: number;
  staffedBeds: number;
  score: number;
  reasons: string[];
  skipped?: boolean;
  skippedReason?: string;
}

export interface SosResponse {
  caseId: string;
  triage: Triage;
  matches: FacilityMatch[];
}

export type CaseStatus = 'REQUESTED' | 'MATCHED' | 'ACCEPTED' | 'RECEIVED';
