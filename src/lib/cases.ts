export type AmbulanceStatus = 'dispatched' | 'picked_up' | 'arrived';
export type StoredCaseStatus = 'accepted' | 'received';

export interface StoredCaseRecord {
  caseId: string;
  hospitalName?: string;
  caseStatus?: StoredCaseStatus;
  token?: string;
  ambulanceNumber?: string;
  etaMinutes?: number;
  ambulanceStatus?: AmbulanceStatus;
  updatedAt?: string;
}

export const AMBULANCE_STATUS_LABELS: Record<AmbulanceStatus, string> = {
  dispatched: 'Dispatched',
  picked_up: 'Picked up',
  arrived: 'Arrived at hospital',
};

export const CASES_STORAGE_KEY = 'caremesh_cases';

function normalizeAmbulanceStatus(raw: unknown): AmbulanceStatus | undefined {
  if (raw === 'dispatched' || raw === 'picked_up' || raw === 'arrived') {
    return raw;
  }
  return undefined;
}

function normalizeCaseStatus(raw: unknown): StoredCaseStatus | undefined {
  if (raw === 'accepted' || raw === 'received') {
    return raw;
  }
  return undefined;
}

export function readStoredCases(): StoredCaseRecord[] {
  try {
    const raw = window.localStorage.getItem(CASES_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((entry): entry is Record<string, unknown> => typeof entry === 'object' && entry !== null)
      .map((entry): StoredCaseRecord | null => {
        const caseId =
          typeof entry.caseId === 'string'
            ? entry.caseId.trim()
            : typeof entry.id === 'string'
              ? entry.id.trim()
              : '';
        if (!caseId) return null;

        const etaRaw = entry.etaMinutes;
        const etaMinutes =
          typeof etaRaw === 'number' && Number.isFinite(etaRaw) && etaRaw >= 0
            ? Math.round(etaRaw)
            : undefined;

        const hospitalName =
          typeof entry.hospitalName === 'string'
            ? entry.hospitalName.trim()
            : typeof entry.hospital === 'string'
              ? entry.hospital.trim()
              : undefined;

        const token = typeof entry.token === 'string' ? entry.token.trim() : undefined;
        const ambulanceNumber =
          typeof entry.ambulanceNumber === 'string' && entry.ambulanceNumber.trim()
            ? entry.ambulanceNumber.trim()
            : undefined;
        const caseStatus =
          normalizeCaseStatus(entry.caseStatus) ??
          normalizeCaseStatus(typeof entry.status === 'string' ? entry.status.toLowerCase() : undefined);
        const ambulanceStatus = normalizeAmbulanceStatus(entry.ambulanceStatus);
        const updatedAt = typeof entry.updatedAt === 'string' ? entry.updatedAt : undefined;

        return {
          caseId,
          hospitalName,
          caseStatus,
          token,
          ambulanceNumber,
          etaMinutes,
          ambulanceStatus,
          updatedAt,
        };
      })
      .filter((item): item is StoredCaseRecord => item !== null);
  } catch {
    return [];
  }
}

export const MOCK_STORED_CASES: StoredCaseRecord[] = [
  {
    caseId: 'CASE-1039',
    hospitalName: 'City Hospital',
    caseStatus: 'accepted',
    token: 'HND-4821',
    ambulanceNumber: 'Ambulance 108',
    etaMinutes: 8,
    ambulanceStatus: 'dispatched',
    updatedAt: 'Today, 09:42 AM',
  },
];

export function writeStoredCases(cases: StoredCaseRecord[]): void {
  try {
    window.localStorage.setItem(CASES_STORAGE_KEY, JSON.stringify(cases));
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

export function upsertStoredCase(record: StoredCaseRecord): StoredCaseRecord[] {
  const existing = readStoredCases();
  const idx = existing.findIndex((item) => item.caseId === record.caseId);
  const next =
    idx >= 0
      ? existing.map((item, i) => (i === idx ? { ...item, ...record } : item))
      : [...existing, record];
  writeStoredCases(next);
  return next;
}

export function seedMockCasesIfEmpty(): StoredCaseRecord[] {
  const existing = readStoredCases();
  if (existing.length > 0) return existing;
  writeStoredCases(MOCK_STORED_CASES);
  return MOCK_STORED_CASES;
}

export function findPatientCase(targetCaseId?: string | null): StoredCaseRecord | null {
  const cases = readStoredCases();
  if (cases.length === 0) return null;

  if (targetCaseId) {
    const exact = cases.find((item) => item.caseId === targetCaseId);
    if (exact) return exact;
  }

  const acceptedOrReceived = cases.filter(
    (item) => item.caseStatus === 'accepted' || item.caseStatus === 'received',
  );
  if (acceptedOrReceived.length > 0) {
    return acceptedOrReceived[acceptedOrReceived.length - 1];
  }

  return cases[cases.length - 1];
}
