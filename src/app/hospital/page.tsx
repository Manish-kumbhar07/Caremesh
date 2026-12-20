import { useEffect, useState, type FormEvent } from 'react';
import { Ambulance, Check, Minus, Plus, X } from 'lucide-react';
import { Navbar } from '../../components/Navbar';
import {
  AMBULANCE_STATUS_LABELS,
  seedMockCasesIfEmpty,
  upsertStoredCase,
  type AmbulanceStatus,
  type StoredCaseStatus,
} from '../../lib/cases';
import type { TriageLevel } from '../../lib/types';

type HospitalTab = 'incoming' | 'capacity';
type CaseState = 'incoming' | 'active' | 'rejected';

interface IncomingCase {
  id: string;
  patientName: string;
  age: number;
  bloodGroup: string;
  allergies: string;
  chronicConditions: string[];
  triageLevel: TriageLevel;
  triageScore: number;
  reasons: string[];
  distanceKm: number;
  location: string;
  etaMinutes: number;
  state: CaseState;
  token?: string;
  ambulanceNumber?: string;
  ambulanceStatus?: AmbulanceStatus;
  caseStatus?: StoredCaseStatus;
}

interface CounterValue {
  count: number;
  freshness: string;
}

interface BedState {
  total: CounterValue;
  occupied: CounterValue;
  staffed: CounterValue;
}

interface SupplyItem {
  id: string;
  name: string;
  stock: number;
  threshold: number;
  freshness: string;
}

interface FacilitySeed {
  id: string;
  name: string;
  cases: IncomingCase[];
  beds: BedState;
  supplies: SupplyItem[];
}

const FACILITY_SEEDS: FacilitySeed[] = [
  {
    id: 'city-hospital',
    name: 'City Hospital',
    cases: [
      {
        id: 'CASE-1042',
        patientName: 'Rajesh Nair',
        age: 65,
        bloodGroup: 'O+',
        allergies: 'Penicillin',
        chronicConditions: ['Hypertension', 'Diabetes'],
        triageLevel: 'RED',
        triageScore: 92,
        reasons: ['Low oxygen (88%)', 'Age 65', 'Chest pain'],
        distanceKm: 2.1,
        location: 'MG Road Metro Station, Bengaluru',
        etaMinutes: 9,
        state: 'incoming',
      },
      {
        id: 'CASE-1043',
        patientName: 'Meera Kulkarni',
        age: 41,
        bloodGroup: 'B+',
        allergies: 'None reported',
        chronicConditions: ['Asthma'],
        triageLevel: 'AMBER',
        triageScore: 68,
        reasons: ['Moderate wheezing', 'Persistent cough'],
        distanceKm: 3.4,
        location: 'Indiranagar 100 Feet Road, Bengaluru',
        etaMinutes: 14,
        state: 'incoming',
      },
      {
        id: 'CASE-1044',
        patientName: 'Arjun Verma',
        age: 28,
        bloodGroup: 'A+',
        allergies: 'Peanuts',
        chronicConditions: ['None'],
        triageLevel: 'GREEN',
        triageScore: 34,
        reasons: ['Minor ankle sprain', 'Stable vitals'],
        distanceKm: 1.8,
        location: 'Cubbon Park East Gate, Bengaluru',
        etaMinutes: 11,
        state: 'incoming',
      },
      {
        id: 'CASE-1039',
        patientName: 'Deepa Krishnan',
        age: 54,
        bloodGroup: 'A+',
        allergies: 'None reported',
        chronicConditions: ['Hypertension'],
        triageLevel: 'AMBER',
        triageScore: 74,
        reasons: ['Dizziness', 'Elevated blood pressure'],
        distanceKm: 2.7,
        location: 'Brigade Road Junction, Bengaluru',
        etaMinutes: 8,
        state: 'active',
        token: 'HND-4821',
        ambulanceNumber: 'Ambulance 108',
        ambulanceStatus: 'dispatched',
        caseStatus: 'accepted',
      },
    ],
    beds: {
      total: { count: 120, freshness: 'updated 1 min ago' },
      occupied: { count: 96, freshness: 'updated 1 min ago' },
      staffed: { count: 14, freshness: 'updated 1 min ago' },
    },
    supplies: [
      { id: 'oxygen', name: 'Oxygen cylinders', stock: 32, threshold: 25, freshness: 'updated 1 min ago' },
      { id: 'ventilators', name: 'Ventilators', stock: 8, threshold: 10, freshness: 'updated 1 min ago' },
      { id: 'ppe', name: 'PPE kits', stock: 240, threshold: 150, freshness: 'updated 1 min ago' },
    ],
  },
  {
    id: 'st-marthas',
    name: 'St. Martha’s Medical Centre',
    cases: [
      {
        id: 'CASE-2011',
        patientName: 'Kavitha Rao',
        age: 58,
        bloodGroup: 'AB+',
        allergies: 'Sulfa drugs',
        chronicConditions: ['Heart disease'],
        triageLevel: 'RED',
        triageScore: 89,
        reasons: ['Shortness of breath', 'History of cardiac disease'],
        distanceKm: 1.9,
        location: 'KR Market Circle, Bengaluru',
        etaMinutes: 7,
        state: 'incoming',
      },
      {
        id: 'CASE-2012',
        patientName: 'Vikram Shetty',
        age: 35,
        bloodGroup: 'O-',
        allergies: 'None reported',
        chronicConditions: ['Epilepsy'],
        triageLevel: 'AMBER',
        triageScore: 71,
        reasons: ['Post-seizure observation', 'Drowsiness'],
        distanceKm: 4.2,
        location: 'Basavanagudi DVG Road, Bengaluru',
        etaMinutes: 16,
        state: 'incoming',
      },
      {
        id: 'CASE-2013',
        patientName: 'Neha Sharma',
        age: 24,
        bloodGroup: 'A+',
        allergies: 'None reported',
        chronicConditions: ['None'],
        triageLevel: 'GREEN',
        triageScore: 28,
        reasons: ['Mild fever', 'Needs evaluation'],
        distanceKm: 2.6,
        location: 'Richmond Town, Bengaluru',
        etaMinutes: 12,
        state: 'incoming',
      },
    ],
    beds: {
      total: { count: 210, freshness: 'updated 1 min ago' },
      occupied: { count: 174, freshness: 'updated 1 min ago' },
      staffed: { count: 22, freshness: 'updated 1 min ago' },
    },
    supplies: [
      { id: 'oxygen', name: 'Oxygen cylinders', stock: 18, threshold: 25, freshness: 'updated 1 min ago' },
      { id: 'ventilators', name: 'Ventilators', stock: 14, threshold: 10, freshness: 'updated 1 min ago' },
      { id: 'ppe', name: 'PPE kits', stock: 310, threshold: 200, freshness: 'updated 1 min ago' },
    ],
  },
  {
    id: 'aiims-trauma',
    name: 'AIIMS Trauma',
    cases: [
      {
        id: 'CASE-3081',
        patientName: 'Suresh Iyer',
        age: 52,
        bloodGroup: 'B+',
        allergies: 'Aspirin',
        chronicConditions: ['Kidney disease'],
        triageLevel: 'RED',
        triageScore: 95,
        reasons: ['Road accident', 'Heavy bleeding reported'],
        distanceKm: 5.8,
        location: 'Silk Board Junction, Bengaluru',
        etaMinutes: 18,
        state: 'incoming',
      },
      {
        id: 'CASE-3082',
        patientName: 'Ananya Menon',
        age: 31,
        bloodGroup: 'O+',
        allergies: 'Latex',
        chronicConditions: ['None'],
        triageLevel: 'AMBER',
        triageScore: 63,
        reasons: ['Fractured forearm', 'Moderate pain'],
        distanceKm: 3.1,
        location: 'Jayanagar 4th Block, Bengaluru',
        etaMinutes: 13,
        state: 'incoming',
      },
      {
        id: 'CASE-3083',
        patientName: 'Rohan Das',
        age: 46,
        bloodGroup: 'A-',
        allergies: 'None reported',
        chronicConditions: ['Hypertension'],
        triageLevel: 'GREEN',
        triageScore: 40,
        reasons: ['Elevated blood pressure check', 'No chest pain'],
        distanceKm: 2.9,
        location: 'BTM 2nd Stage, Bengaluru',
        etaMinutes: 10,
        state: 'incoming',
      },
    ],
    beds: {
      total: { count: 180, freshness: 'updated 1 min ago' },
      occupied: { count: 152, freshness: 'updated 1 min ago' },
      staffed: { count: 19, freshness: 'updated 1 min ago' },
    },
    supplies: [
      { id: 'oxygen', name: 'Oxygen cylinders', stock: 54, threshold: 30, freshness: 'updated 1 min ago' },
      { id: 'ventilators', name: 'Ventilators', stock: 12, threshold: 10, freshness: 'updated 1 min ago' },
      { id: 'ppe', name: 'PPE kits', stock: 120, threshold: 180, freshness: 'updated 1 min ago' },
    ],
  },
];

const TRIAGE_BADGE_CLASSES: Record<TriageLevel, string> = {
  RED: 'bg-red-50 text-red-800 border-red-300',
  AMBER: 'bg-amber-50 text-amber-800 border-amber-300',
  GREEN: 'bg-emerald-50 text-emerald-800 border-emerald-300',
};

function generateToken(index: number): string {
  const tokens = ['HND-4821', 'HND-5190', 'HND-6347', 'HND-7204'];
  return tokens[index % tokens.length];
}

function cloneSeed(seed: FacilitySeed) {
  return {
    cases: seed.cases.map((c) => ({ ...c, chronicConditions: [...c.chronicConditions], reasons: [...c.reasons] })),
    beds: {
      total: { ...seed.beds.total },
      occupied: { ...seed.beds.occupied },
      staffed: { ...seed.beds.staffed },
    },
    supplies: seed.supplies.map((s) => ({ ...s })),
  };
}

interface HospitalPageProps {
  title?: string;
  initialTab?: HospitalTab;
}

export default function HospitalPage({ initialTab = 'incoming' }: HospitalPageProps) {
  const [selectedFacilityId, setSelectedFacilityId] = useState(FACILITY_SEEDS[0].id);
  const currentSeed = FACILITY_SEEDS.find((f) => f.id === selectedFacilityId) || FACILITY_SEEDS[0];

  const [activeTab, setActiveTab] = useState<HospitalTab>(initialTab);
  const [cases, setCases] = useState<IncomingCase[]>(() => cloneSeed(FACILITY_SEEDS[0]).cases);
  const [beds, setBeds] = useState<BedState>(() => cloneSeed(FACILITY_SEEDS[0]).beds);
  const [supplies, setSupplies] = useState<SupplyItem[]>(() => cloneSeed(FACILITY_SEEDS[0]).supplies);
  const [tokenCounter, setTokenCounter] = useState(0);

  const [modalSupply, setModalSupply] = useState<SupplyItem | null>(null);
  const [requestQty, setRequestQty] = useState('10');
  const [requestUrgency, setRequestUrgency] = useState('High');
  const [requestError, setRequestError] = useState('');
  const [toast, setToast] = useState('');

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    seedMockCasesIfEmpty();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(''), 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleFacilitySwitch = (facilityId: string) => {
    const nextSeed = FACILITY_SEEDS.find((f) => f.id === facilityId);
    if (!nextSeed) return;
    const fresh = cloneSeed(nextSeed);
    setSelectedFacilityId(nextSeed.id);
    setCases(fresh.cases);
    setBeds(fresh.beds);
    setSupplies(fresh.supplies);
    setTokenCounter(0);
    setModalSupply(null);
    setToast('');
  };

  const handleAcceptCase = (caseId: string) => {
    const token = generateToken(tokenCounter + 1);
    const target = cases.find((item) => item.id === caseId);
    setTokenCounter((prev) => prev + 1);
    setCases((prev) =>
      prev.map((item) =>
        item.id === caseId
          ? {
              ...item,
              state: 'active',
              token,
              ambulanceNumber: item.ambulanceNumber || 'Ambulance 108',
              ambulanceStatus: 'dispatched',
              caseStatus: 'accepted',
            }
          : item,
      ),
    );
    upsertStoredCase({
      caseId,
      hospitalName: currentSeed.name,
      caseStatus: 'accepted',
      token,
      ambulanceNumber: target?.ambulanceNumber || 'Ambulance 108',
      etaMinutes: target?.etaMinutes ?? 9,
      ambulanceStatus: 'dispatched',
      updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
    setToast(`Case ${caseId} accepted · Ambulance 108 dispatched (${token})`);
  };

  const handleUpdateAmbulanceStatus = (caseId: string, nextStatus: AmbulanceStatus) => {
    const target = cases.find((item) => item.id === caseId);
    const nextCaseStatus: StoredCaseStatus = nextStatus === 'arrived' ? 'received' : 'accepted';
    setCases((prev) =>
      prev.map((item) =>
        item.id === caseId
          ? { ...item, ambulanceStatus: nextStatus, caseStatus: nextCaseStatus }
          : item,
      ),
    );
    upsertStoredCase({
      caseId,
      hospitalName: currentSeed.name,
      caseStatus: nextCaseStatus,
      token: target?.token || 'HND-4821',
      ambulanceNumber: target?.ambulanceNumber || 'Ambulance 108',
      etaMinutes: target?.etaMinutes ?? 9,
      ambulanceStatus: nextStatus,
      updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
    setToast(
      nextStatus === 'arrived'
        ? `Case ${caseId} marked received at hospital`
        : `Case ${caseId} updated: ${AMBULANCE_STATUS_LABELS[nextStatus]}`,
    );
  };

  const handleRejectCase = (caseId: string) => {
    setCases((prev) =>
      prev.map((item) =>
        item.id === caseId ? { ...item, state: 'rejected' } : item,
      ),
    );
  };

  const adjustBed = (key: keyof BedState, delta: number) => {
    setBeds((prev) => ({
      ...prev,
      [key]: {
        count: Math.max(0, prev[key].count + delta),
        freshness: 'updated just now',
      },
    }));
  };

  const adjustSupply = (supplyId: string, delta: number) => {
    setSupplies((prev) =>
      prev.map((item) =>
        item.id === supplyId
          ? {
              ...item,
              stock: Math.max(0, item.stock + delta),
              freshness: 'updated just now',
            }
          : item,
      ),
    );
  };

  const openRequestModal = (item: SupplyItem) => {
    setModalSupply(item);
    setRequestQty('10');
    setRequestUrgency('High');
    setRequestError('');
  };

  const handleRequestSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!modalSupply) return;

    const qty = Number(requestQty);
    if (!Number.isFinite(qty) || qty < 1) {
      setRequestError('Please enter a quantity of at least 1.');
      return;
    }

    const updatedId = modalSupply.id;
    setSupplies((prev) =>
      prev.map((item) =>
        item.id === updatedId ? { ...item, freshness: 'updated just now' } : item,
      ),
    );
    setModalSupply(null);
    setToast('Request sent to coordinator');
  };

  const incomingCases = cases.filter((c) => c.state === 'incoming');
  const activeCases = cases.filter((c) => c.state === 'active');
  const rejectedCases = cases.filter((c) => c.state === 'rejected');

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F1E9] text-[#252627]">
      <Navbar role="hospital" />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 rounded-lg border border-[#CFC7B8] bg-[#FAF7F2] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium text-[#6E685C]">Hospital workspace</p>
            <h1 className="mt-0.5 font-serif text-xl font-semibold text-[#252627] sm:text-2xl">
              Logged in as {currentSeed.name}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <label htmlFor="facility-switch" className="shrink-0 text-sm font-medium text-slate-600">
              Facility
            </label>
            <select
              id="facility-switch"
              value={selectedFacilityId}
              onChange={(e) => handleFacilitySwitch(e.target.value)}
              className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            >
              {FACILITY_SEEDS.map((facility) => (
                <option key={facility.id} value={facility.id}>
                  {facility.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Hospital dashboard sections"
          className="inline-flex w-full gap-1 rounded-xl bg-slate-200/70 p-1 sm:w-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'incoming'}
            onClick={() => setActiveTab('incoming')}
            className={`min-h-[42px] flex-1 cursor-pointer whitespace-nowrap rounded-lg px-5 py-2 text-sm font-semibold transition-colors duration-150 sm:flex-none ${
              activeTab === 'incoming'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Incoming SOS ({incomingCases.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'capacity'}
            onClick={() => setActiveTab('capacity')}
            className={`min-h-[42px] flex-1 cursor-pointer whitespace-nowrap rounded-lg px-5 py-2 text-sm font-semibold transition-colors duration-150 sm:flex-none ${
              activeTab === 'capacity'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Capacity
          </button>
        </div>

        {activeTab === 'incoming' && (
          <div className="space-y-8">
            <section className="space-y-3">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Incoming cases
              </h2>

              {incomingCases.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                  No pending incoming SOS requests.
                </div>
              ) : (
                <div className="space-y-3">
                  {incomingCases.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
                    >
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div className="min-w-0 flex-1 space-y-2.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${TRIAGE_BADGE_CLASSES[item.triageLevel]}`}
                            >
                              {item.triageLevel} · {item.triageScore}
                            </span>
                            <span className="text-xs font-mono text-slate-500 tabular-nums">
                              {item.id}
                            </span>
                          </div>

                          <div>
                            <h3 className="font-display text-xl font-bold text-slate-900">
                              {item.patientName}
                            </h3>
                            <p className="mt-0.5 text-sm text-slate-700 tabular-nums">
                              Age {item.age} · Blood group <strong>{item.bloodGroup}</strong> · Allergies: {item.allergies}
                            </p>
                            <p className="mt-0.5 text-sm text-slate-600">
                              Chronic conditions: {item.chronicConditions.join(', ')}
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            {item.reasons.map((reason) => (
                              <span
                                key={reason}
                                className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                              >
                                {reason}
                              </span>
                            ))}
                          </div>

                          <p className="text-sm text-slate-600 tabular-nums">
                            <strong className="font-semibold text-slate-900">
                              {item.distanceKm.toFixed(1)} km away
                            </strong>{' '}
                            · {item.location}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => handleAcceptCase(item.id)}
                            className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 sm:flex-none"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRejectCase(item.id)}
                            className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors duration-150 hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 sm:flex-none"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {activeCases.length > 0 && (
              <section className="space-y-3">
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  Active
                </h2>
                <div className="space-y-3">
                  {activeCases.map((item) => {
                    const ambStatus: AmbulanceStatus = item.ambulanceStatus ?? 'dispatched';
                    const isArrived = ambStatus === 'arrived';
                    return (
                      <article
                        key={item.id}
                        className="rounded-2xl border border-emerald-300 bg-emerald-50/50 p-5"
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                {isArrived ? 'Received' : 'Accepted'}
                              </span>
                              <span
                                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${TRIAGE_BADGE_CLASSES[item.triageLevel]}`}
                              >
                                {item.triageLevel}
                              </span>
                              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-white px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                                <Ambulance className="h-3 w-3" aria-hidden="true" />
                                {AMBULANCE_STATUS_LABELS[ambStatus]}
                              </span>
                            </div>
                            <h3 className="mt-2 font-display text-lg font-bold text-slate-900">
                              {item.patientName}{' '}
                              <span className="text-sm font-normal text-slate-600 tabular-nums">
                                · {item.age} yrs · {item.bloodGroup}
                              </span>
                            </h3>
                            <p className="mt-1 text-sm font-medium text-emerald-900 tabular-nums">
                              {item.ambulanceNumber || 'Ambulance 108'} assigned · ETA {item.etaMinutes} min · Handoff token{' '}
                              <span className="font-mono font-bold">{item.token}</span>
                            </p>
                          </div>

                          <div className="shrink-0 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-left sm:text-right">
                            <p className="text-xs font-medium text-slate-500">Handoff token</p>
                            <p className="font-mono text-lg font-bold tracking-wider tabular-nums text-emerald-800">
                              {item.token}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-emerald-200/80 pt-3.5">
                          <button
                            type="button"
                            disabled={ambStatus !== 'dispatched'}
                            onClick={() => handleUpdateAmbulanceStatus(item.id, 'picked_up')}
                            className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-lg border border-emerald-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            Mark picked up
                          </button>
                          <button
                            type="button"
                            disabled={isArrived}
                            onClick={() => handleUpdateAmbulanceStatus(item.id, 'arrived')}
                            className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-300"
                          >
                            {isArrived ? 'Arrived at hospital' : 'Mark arrived'}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            )}

            {rejectedCases.length > 0 && (
              <section className="space-y-3">
                <h2 className="font-display text-lg font-semibold text-slate-500">
                  Rejected
                </h2>
                <div className="space-y-2.5">
                  {rejectedCases.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-2xl border border-slate-200 bg-slate-100/80 p-4 opacity-70"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="font-display text-base font-semibold text-slate-700">
                            {item.patientName}
                          </h3>
                          <p className="text-xs text-slate-500 tabular-nums">
                            {item.triageLevel} · {item.distanceKm.toFixed(1)} km · {item.location}
                          </p>
                        </div>
                        <span className="rounded-full border border-slate-300 bg-white px-2.5 py-0.5 text-xs font-medium text-slate-600">
                          Rejected
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {activeTab === 'capacity' && (
          <div className="space-y-8">
            <section className="space-y-3">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Bed capacity
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {(
                  [
                    { key: 'total', label: 'Total', highlight: false },
                    { key: 'occupied', label: 'Occupied', highlight: false },
                    { key: 'staffed', label: 'Staffed & Ready', highlight: true },
                  ] as const
                ).map(({ key, label, highlight }) => (
                  <div
                    key={key}
                    className={`rounded-2xl border p-5 ${
                      highlight
                        ? 'border-emerald-300 bg-emerald-50/60'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p
                        className={`text-sm font-semibold ${
                          highlight ? 'text-emerald-900' : 'text-slate-600'
                        }`}
                      >
                        {label}
                      </p>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                        {beds[key].freshness}
                      </span>
                    </div>

                    <p
                      className={`mt-4 font-display text-5xl font-bold tabular-nums tracking-tight ${
                        highlight ? 'text-emerald-700' : 'text-slate-900'
                      }`}
                    >
                      {beds[key].count}
                    </p>

                    <div className="mt-5 flex items-center gap-2">
                      <button
                        type="button"
                        aria-label={`Decrease ${label} beds`}
                        onClick={() => adjustBed(key, -1)}
                        className="inline-flex min-h-[44px] min-w-[44px] flex-1 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                      >
                        <Minus className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Increase ${label} beds`}
                        onClick={() => adjustBed(key, 1)}
                        className="inline-flex min-h-[44px] min-w-[44px] flex-1 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Supplies
              </h2>

              <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                {supplies.map((item) => {
                  const isLow = item.stock <= item.threshold;
                  return (
                    <div
                      key={item.id}
                      className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-lg font-semibold text-slate-900">
                            {item.name}
                          </h3>
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                            {item.freshness}
                          </span>
                          {isLow && (
                            <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                              Below threshold
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-sm text-slate-600 tabular-nums">
                          Stock: <strong className="font-semibold text-slate-900">{item.stock}</strong> · Reorder threshold: {item.threshold}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white">
                          <button
                            type="button"
                            aria-label={`Decrease ${item.name} stock`}
                            onClick={() => adjustSupply(item.id, -1)}
                            className="inline-flex min-h-[42px] min-w-[42px] cursor-pointer items-center justify-center rounded-l-lg text-slate-700 hover:bg-slate-50"
                          >
                            <Minus className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <span className="min-w-[40px] px-2 text-center text-sm font-semibold tabular-nums text-slate-900">
                            {item.stock}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase ${item.name} stock`}
                            onClick={() => adjustSupply(item.id, 1)}
                            className="inline-flex min-h-[42px] min-w-[42px] cursor-pointer items-center justify-center rounded-r-lg text-slate-700 hover:bg-slate-50"
                          >
                            <Plus className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => openRequestModal(item)}
                          className="inline-flex min-h-[42px] cursor-pointer items-center justify-center whitespace-nowrap rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
                        >
                          Request supply
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </main>

      {modalSupply && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="request-supply-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <h2 id="request-supply-title" className="font-display text-xl font-bold text-slate-900">
                Request supply
              </h2>
              <button
                type="button"
                onClick={() => setModalSupply(null)}
                aria-label="Close modal"
                className="cursor-pointer rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleRequestSubmit} className="mt-5 space-y-4">
              <div>
                <label htmlFor="req-item" className="block text-sm font-medium text-slate-700">
                  Item
                </label>
                <input
                  id="req-item"
                  type="text"
                  readOnly
                  value={modalSupply.name}
                  className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-800"
                />
              </div>

              <div>
                <label htmlFor="req-qty" className="block text-sm font-medium text-slate-700">
                  Quantity
                </label>
                <input
                  id="req-qty"
                  type="number"
                  min={1}
                  value={requestQty}
                  onChange={(e) => {
                    setRequestQty(e.target.value);
                    if (requestError) setRequestError('');
                  }}
                  className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-base tabular-nums text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>

              <div>
                <label htmlFor="req-urgency" className="block text-sm font-medium text-slate-700">
                  Urgency
                </label>
                <select
                  id="req-urgency"
                  value={requestUrgency}
                  onChange={(e) => setRequestUrgency(e.target.value)}
                  className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-base text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                >
                  <option value="Normal">Normal</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>

              {requestError && (
                <p role="alert" className="text-sm font-medium text-red-700">
                  {requestError}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalSupply(null)}
                  className="min-h-[44px] cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] cursor-pointer rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
                >
                  Send request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-4 right-4 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3.5 shadow-lg sm:bottom-6 sm:left-auto sm:right-6"
        >
          <p className="text-sm font-medium text-emerald-900">{toast}</p>
          <button
            type="button"
            onClick={() => setToast('')}
            aria-label="Dismiss notification"
            className="shrink-0 cursor-pointer rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
