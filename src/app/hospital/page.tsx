import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Ambulance, Check, Minus, Plus, X } from 'lucide-react';
import { Navbar } from '../../components/Navbar';
import {
  AMBULANCE_STATUS_LABELS,
  upsertStoredCase,
  type AmbulanceStatus,
  type StoredCaseStatus,
} from '../../lib/cases';
import { api, type ApiCallback, type ApiCase, type ApiFacility, type CallbackStatus, type SupplyKey } from '../../lib/api';
import { useStore } from '../../lib/store';
import type { TriageLevel } from '../../lib/types';

type HospitalTab = 'incoming' | 'capacity' | 'callbacks';
type CaseState = 'incoming' | 'active' | 'rejected';

const TRIAGE_ORDER: Record<TriageLevel, number> = {
  RED: 0,
  AMBER: 1,
  GREEN: 2,
};

interface IncomingCase {
  id: string;
  channel: 'app' | 'sms' | 'voice';
  isolated: boolean;
  patientName: string;
  age: number | null;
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
  id: SupplyKey;
  name: string;
  stock: number;
  threshold: number;
  freshness: string;
}

function formatFreshness(minutesAgo: number): string {
  return minutesAgo === 0 ? 'updated just now' : `updated ${minutesAgo} min ago`;
}

function mapApiCase(c: ApiCase, facilityId: string): IncomingCase {
  const match = c.matches.find((m) => m.facilityId === facilityId);
  const dist = match?.distanceKm ?? 2.5;
  const isRejectedHere = c.rejectedFacilityIds.includes(facilityId) || c.status === 'REJECTED';
  const isAcceptedHere = (c.status === 'ACCEPTED' || c.status === 'RECEIVED') && c.handoff?.facilityId === facilityId;
  const state: CaseState = isAcceptedHere ? 'active' : isRejectedHere ? 'rejected' : 'incoming';

  return {
    id: c.caseId,
    channel: c.channel,
    isolated: Boolean(c.isolated),
    patientName: c.patientName,
    age: c.age,
    bloodGroup: c.bloodGroup || 'Unknown',
    allergies: c.allergies || 'None reported',
    chronicConditions: c.chronicConditions.length > 0 ? c.chronicConditions : ['None'],
    triageLevel: c.triage.level,
    triageScore: c.triage.score,
    reasons: c.triage.reasons,
    distanceKm: dist,
    location: c.locationText,
    etaMinutes: c.handoff?.etaMinutes ?? Math.max(5, Math.min(25, Math.round(dist * 3.2 + 2))),
    state,
    token: c.handoff?.token,
    ambulanceNumber: c.handoff?.ambulanceNumber,
    ambulanceStatus: c.handoff?.ambulanceStatus,
    caseStatus: c.status === 'RECEIVED' ? 'received' : c.status === 'ACCEPTED' ? 'accepted' : undefined,
  };
}

function mapBeds(f: ApiFacility): BedState {
  const freshness = formatFreshness(f.updatedMinutesAgo);
  return {
    total: { count: f.beds.total, freshness },
    occupied: { count: f.beds.occupied, freshness },
    staffed: { count: f.beds.staffed, freshness },
  };
}

function mapSupplies(f: ApiFacility): SupplyItem[] {
  const freshness = formatFreshness(f.updatedMinutesAgo);
  if (f.supplyItems && f.supplyItems.length > 0) {
    return f.supplyItems.map((s) => ({
      id: s.key,
      name: s.name,
      stock: s.stock,
      threshold: s.threshold,
      freshness,
    }));
  }
  return [
    { id: 'oxygenCylinders', name: 'Oxygen cylinders', stock: f.supplies.oxygenCylinders, threshold: 25, freshness },
    { id: 'ventilators', name: 'Ventilators', stock: f.supplies.ventilators, threshold: 10, freshness },
    { id: 'ppeKits', name: 'PPE kits', stock: f.supplies.ppeKits, threshold: 180, freshness },
  ];
}

const TRIAGE_BADGE_CLASSES: Record<TriageLevel, string> = {
  RED: 'bg-red-50 text-red-800 border-red-300',
  AMBER: 'bg-amber-50 text-amber-800 border-amber-300',
  GREEN: 'bg-emerald-50 text-emerald-800 border-emerald-300',
};

interface HospitalPageProps {
  title?: string;
  initialTab?: HospitalTab;
}

export default function HospitalPage({ initialTab = 'incoming' }: HospitalPageProps) {
  const { user } = useStore();
  const [facilities, setFacilities] = useState<ApiFacility[]>([]);
  const [selectedFacilityId, setSelectedFacilityId] = useState<string>(
    user?.facilityId && user.facilityId.startsWith('fac-') ? user.facilityId : 'fac-001',
  );
  const currentFacility = facilities.find((f) => f.facilityId === selectedFacilityId) ?? facilities[0];

  const [activeTab, setActiveTab] = useState<HospitalTab>(initialTab);
  const [cases, setCases] = useState<IncomingCase[]>([]);
  const [beds, setBeds] = useState<BedState>({
    total: { count: 0, freshness: 'loading…' },
    occupied: { count: 0, freshness: 'loading…' },
    staffed: { count: 0, freshness: 'loading…' },
  });
  const [supplies, setSupplies] = useState<SupplyItem[]>([]);
  const [callbacks, setCallbacks] = useState<ApiCallback[]>([]);
  const [loadError, setLoadError] = useState('');

  const [modalSupply, setModalSupply] = useState<SupplyItem | null>(null);
  const [requestQty, setRequestQty] = useState('10');
  const [requestUrgency, setRequestUrgency] = useState('High');
  const [requestError, setRequestError] = useState('');
  const [toast, setToast] = useState('');

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(''), 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const loadFacilityData = useCallback(async (facilityId: string) => {
    try {
      const [allFacilities, detail, cbList] = await Promise.all([
        api.getFacilities(),
        api.getFacilityDetail(facilityId),
        api.getCallbacks(),
      ]);
      setFacilities(allFacilities);
      setBeds(mapBeds(detail.facility));
      setSupplies(mapSupplies(detail.facility));
      setCases(detail.cases.map((c) => mapApiCase(c, facilityId)));
      setCallbacks(cbList);
      setLoadError('');
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to reach CareMesh API.');
    }
  }, []);

  useEffect(() => {
    void loadFacilityData(selectedFacilityId);
    const interval = window.setInterval(() => {
      void loadFacilityData(selectedFacilityId);
    }, 4000);
    return () => window.clearInterval(interval);
  }, [selectedFacilityId, loadFacilityData]);

  const handleFacilitySwitch = (facilityId: string) => {
    setSelectedFacilityId(facilityId);
    setModalSupply(null);
    setToast('');
  };

  const handleAcceptCase = async (caseId: string) => {
    try {
      const result = await api.acceptCase(caseId, selectedFacilityId);
      setBeds(mapBeds(result.facility));
      setSupplies(mapSupplies(result.facility));
      upsertStoredCase({
        caseId,
        hospitalName: result.handoff.hospitalName,
        caseStatus: 'accepted',
        token: result.handoff.token,
        ambulanceNumber: result.handoff.ambulanceNumber,
        etaMinutes: result.handoff.etaMinutes,
        ambulanceStatus: result.handoff.ambulanceStatus,
        updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
      await loadFacilityData(selectedFacilityId);
      setToast(`Case ${caseId} accepted · ${result.handoff.ambulanceNumber} dispatched (${result.handoff.token})`);
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Failed to accept case');
    }
  };

  const handleUpdateAmbulanceStatus = async (caseId: string, nextStatus: AmbulanceStatus) => {
    try {
      const result = await api.updateAmbulanceStatus(caseId, nextStatus);
      upsertStoredCase({
        caseId,
        hospitalName: result.handoff.hospitalName,
        caseStatus: nextStatus === 'arrived' ? 'received' : 'accepted',
        token: result.handoff.token,
        ambulanceNumber: result.handoff.ambulanceNumber,
        etaMinutes: result.handoff.etaMinutes,
        ambulanceStatus: result.handoff.ambulanceStatus,
        updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
      await loadFacilityData(selectedFacilityId);
      setToast(
        nextStatus === 'arrived'
          ? `Case ${caseId} marked received at hospital`
          : `Case ${caseId} updated: ${AMBULANCE_STATUS_LABELS[nextStatus]}`,
      );
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Failed to update status');
    }
  };

  const handleRejectCase = async (caseId: string) => {
    try {
      const result = await api.rejectCase(caseId, selectedFacilityId);
      await loadFacilityData(selectedFacilityId);
      setToast(
        result.reroutedTo
          ? `Case ${caseId} declined · auto-rerouted to ${result.reroutedTo}`
          : `Case ${caseId} declined · escalated to coordinator`,
      );
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Failed to decline case');
    }
  };

  const adjustBed = async (key: keyof BedState, delta: number) => {
    try {
      const updated = await api.updateBedDelta(selectedFacilityId, key, delta);
      setBeds(mapBeds(updated));
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Failed to update beds');
    }
  };

  const adjustSupply = async (supplyId: SupplyKey, delta: number) => {
    try {
      const updated = await api.updateSupplyDelta(selectedFacilityId, supplyId, delta);
      setSupplies(mapSupplies(updated));
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Failed to update stock');
    }
  };

  const openRequestModal = (item: SupplyItem) => {
    setModalSupply(item);
    setRequestQty('10');
    setRequestUrgency('High');
    setRequestError('');
  };

  const handleRequestSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!modalSupply) return;

    const qty = Number(requestQty);
    if (!Number.isFinite(qty) || qty < 1) {
      setRequestError('Please enter a quantity of at least 1.');
      return;
    }

    try {
      await api.createSupplyRequest({
        facilityId: selectedFacilityId,
        supplyKey: modalSupply.id,
        quantity: qty,
        urgency: requestUrgency,
        notes: `${requestUrgency} priority request from ${currentFacility?.name ?? selectedFacilityId}`,
      });
      setModalSupply(null);
      setToast('Request sent to coordinator queue');
    } catch (err) {
      setRequestError(err instanceof Error ? err.message : 'Failed to send request');
    }
  };

  const handleCallbackStatus = async (id: string, status: CallbackStatus) => {
    try {
      await api.updateCallbackStatus(id, status);
      await loadFacilityData(selectedFacilityId);
      setToast(`Callback updated to ${status.toLowerCase()}`);
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Failed to update callback');
    }
  };

  // Strict crisis-first sorting: RED -> AMBER -> GREEN, then highest triage score
  const incomingCases = cases
    .filter((c) => c.state === 'incoming')
    .sort((a, b) => TRIAGE_ORDER[a.triageLevel] - TRIAGE_ORDER[b.triageLevel] || b.triageScore - a.triageScore);
  const activeCases = cases.filter((c) => c.state === 'active');
  const rejectedCases = cases.filter((c) => c.state === 'rejected');
  const pendingCallbacksCount = callbacks.filter((cb) => cb.status !== 'COMPLETED').length;

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F1E9] text-[#252627]">
      <Navbar role="hospital" />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {loadError && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
            {loadError}
          </div>
        )}

        <div className="flex flex-col gap-4 rounded-lg border border-[#CFC7B8] bg-[#FAF7F2] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium text-[#6E685C]">Hospital workspace · live synced</p>
            <h1 className="mt-0.5 font-serif text-xl font-semibold text-[#252627] sm:text-2xl">
              Logged in as {currentFacility?.name ?? 'Loading facility…'}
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
              {facilities.map((facility) => (
                <option key={facility.facilityId} value={facility.facilityId}>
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
            Capacity &amp; Medicines
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'callbacks'}
            onClick={() => setActiveTab('callbacks')}
            className={`min-h-[42px] flex-1 cursor-pointer whitespace-nowrap rounded-lg px-5 py-2 text-sm font-semibold transition-colors duration-150 sm:flex-none ${
              activeTab === 'callbacks'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Remote Callbacks ({pendingCallbacksCount})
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
                            <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600">
                              {item.channel}
                            </span>
                            {item.isolated && (
                              <span className="rounded-full border border-red-300 bg-red-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-red-900">
                                Isolated / Road Blocked
                              </span>
                            )}
                          </div>

                          <div>
                            <h3 className="font-display text-xl font-bold text-slate-900">
                              {item.patientName}
                            </h3>
                            <p className="mt-0.5 text-sm text-slate-700 tabular-nums">
                              {item.age !== null ? `Age ${item.age} · ` : ''}Blood group <strong>{item.bloodGroup}</strong> · Allergies: {item.allergies}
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

        {activeTab === 'callbacks' && (
          <section className="space-y-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Remote patient callback queue
              </h2>
              <p className="mt-0.5 text-sm text-slate-600">
                Requests submitted from the AI Health Guide by patients in isolated or low-access areas.
              </p>
            </div>
            {callbacks.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                No doctor callback requests waiting.
              </div>
            ) : (
              <div className="space-y-3">
                {callbacks.map((cb) => (
                  <article key={cb.id} className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                          cb.status === 'PENDING'
                            ? 'border-amber-300 bg-amber-50 text-amber-900'
                            : cb.status === 'ASSIGNED'
                              ? 'border-blue-300 bg-blue-50 text-blue-900'
                              : 'border-emerald-300 bg-emerald-50 text-emerald-900'
                        }`}>
                          {cb.status}
                        </span>
                        <span className="font-mono text-xs text-slate-500">{cb.phone}</span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-slate-900">{cb.name}</h3>
                      <p className="text-sm text-slate-700">{cb.issue}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {cb.status === 'PENDING' && (
                        <button
                          type="button"
                          onClick={() => void handleCallbackStatus(cb.id, 'ASSIGNED')}
                          className="min-h-[40px] cursor-pointer rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          Claim call
                        </button>
                      )}
                      {cb.status !== 'COMPLETED' && (
                        <button
                          type="button"
                          onClick={() => void handleCallbackStatus(cb.id, 'COMPLETED')}
                          className="min-h-[40px] cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Mark completed
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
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
