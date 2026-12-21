export type TriageLevel = 'RED' | 'AMBER' | 'GREEN';
export type CaseChannel = 'app' | 'sms' | 'voice';
export type CaseStatus = 'REQUESTED' | 'MATCHED' | 'ACCEPTED' | 'RECEIVED' | 'REJECTED';
export type AmbulanceStatus = 'dispatched' | 'picked_up' | 'arrived';
export type SupplyKey =
  | 'oxygenCylinders'
  | 'ventilators'
  | 'ppeKits'
  | 'insulin'
  | 'antibiotics'
  | 'ivFluids';
export type UserRole = 'patient' | 'hospital' | 'coordinator';
export type CallbackStatus = 'PENDING' | 'ASSIGNED' | 'COMPLETED';

export interface BloodInventory {
  'A+': number;
  'B+': number;
  'O+': number;
  'O-': number;
  'AB+': number;
}

export interface BedInventory {
  total: number;
  occupied: number;
  staffed: number;
  updatedAt: string;
}

export interface SupplyInventoryItem {
  id: string;
  facilityId: string;
  key: SupplyKey;
  name: string;
  category: 'equipment' | 'medicine';
  stock: number;
  threshold: number;
  updatedAt: string;
}

export interface FacilityRecord {
  facilityId: string;
  name: string;
  distanceKm: number;
  address: string;
  phone: string;
  lat: number;
  lng: number;
  capabilities: string[];
  beds: {
    total: number;
    occupied: number;
    staffed: number;
  };
  blood: BloodInventory;
  supplies: {
    oxygenCylinders: number;
    ventilators: number;
    ppeKits: number;
    insulin: number;
    antibiotics: number;
    ivFluids: number;
  };
  supplyItems: SupplyInventoryItem[];
  updatedAt: string;
  updatedMinutesAgo: number;
  acceptingPatients: boolean;
  accessible: boolean;
  accessNote: string;
}

export interface HealthProfileInput {
  age?: string | number;
  bloodGroup?: string;
  allergies?: string;
  medications?: string;
  chronicConditions?: string[];
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  consent?: boolean;
}

export interface ParsedSymptoms {
  age: number | null;
  spo2: number | null;
  heartRate: number | null;
  temperatureC: number | null;
  symptoms: string[];
  requiredCapabilities: string[];
  needsOxygen: boolean;
  needsVentilator: boolean;
  needsBlood: boolean;
  needsInsulin: boolean;
  pregnancy: boolean;
  unconscious: boolean;
  severeBleeding: boolean;
  isolated: boolean;
  source: 'gemini' | 'groq' | 'rules';
}

export interface TriageResult {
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

export interface HandoffRecord {
  id: string;
  caseId: string;
  facilityId: string;
  hospitalName: string;
  token: string;
  ambulanceNumber: string;
  etaMinutes: number;
  ambulanceStatus: AmbulanceStatus;
  acceptedAt: string;
  receivedAt: string | null;
  updatedAt: string;
}

export interface CaseRecord {
  caseId: string;
  channel: CaseChannel;
  patientName: string;
  patientPhone: string;
  age: number | null;
  bloodGroup: string;
  allergies: string;
  medications: string;
  chronicConditions: string[];
  symptomText: string;
  parsed: ParsedSymptoms;
  locationText: string;
  lat: number | null;
  lng: number | null;
  triage: TriageResult;
  matches: FacilityMatch[];
  selectedFacilityId: string | null;
  status: CaseStatus;
  isolated: boolean;
  rejectedFacilityIds: string[];
  handoff: HandoffRecord | null;
  createdAt: string;
  updatedAt: string;
}

export interface SupplyTransferItem {
  id: string;
  requestId?: string;
  urgency: TriageLevel;
  supplyKey: SupplyKey;
  supplyLabel: string;
  category: 'equipment' | 'medicine';
  fromFacilityId: string;
  fromName: string;
  surplusAmount: number;
  toFacilityId: string;
  toName: string;
  transferAmount: number;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  approved: boolean;
  source: 'request' | 'auto';
  createdAt: string;
  resolvedAt: string | null;
}

export interface SmsMessageRecord {
  id: string;
  phone: string;
  direction: 'in' | 'out';
  body: string;
  caseId: string | null;
  createdAt: string;
}

export interface DoctorCallbackRecord {
  id: string;
  name: string;
  phone: string;
  issue: string;
  status: CallbackStatus;
  createdAt: string;
}
