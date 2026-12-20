import { useEffect, useMemo, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import type * as LeafletNS from 'leaflet';
import { Download } from 'lucide-react';
import { Navbar } from '../../components/Navbar';
import { MOCK_FACILITIES, type Facility } from '../../lib/mockFacilities';
import type { TriageLevel } from '../../lib/types';

type SupplyKey = 'oxygenCylinders' | 'ventilators' | 'ppeKits';

interface SupplyTransfer {
  id: string;
  urgency: TriageLevel;
  supplyKey: SupplyKey;
  supplyLabel: string;
  fromFacilityId: string;
  fromName: string;
  surplusAmount: number;
  toFacilityId: string;
  toName: string;
  transferAmount: number;
  approved: boolean;
}

const URGENCY_ORDER: Record<TriageLevel, number> = {
  RED: 0,
  AMBER: 1,
  GREEN: 2,
};

const URGENCY_STYLES: Record<TriageLevel, string> = {
  RED: 'border-red-300 bg-red-50 text-red-800',
  AMBER: 'border-amber-300 bg-amber-50 text-amber-800',
  GREEN: 'border-emerald-300 bg-emerald-50 text-emerald-800',
};

const INITIAL_TRANSFERS: SupplyTransfer[] = [
  {
    id: 'tr-001',
    urgency: 'RED',
    supplyKey: 'oxygenCylinders',
    supplyLabel: 'oxygen',
    fromFacilityId: 'fac-003',
    fromName: 'Manipal Hospital, Old Airport Road',
    surplusAmount: 30,
    toFacilityId: 'fac-006',
    toName: 'Sanjay Gandhi Trauma & Ortho Centre',
    transferAmount: 20,
    approved: false,
  },
  {
    id: 'tr-002',
    urgency: 'RED',
    supplyKey: 'ventilators',
    supplyLabel: 'ventilators',
    fromFacilityId: 'fac-008',
    fromName: 'Narayana Multispeciality Hospital',
    surplusAmount: 10,
    toFacilityId: 'fac-006',
    toName: 'Sanjay Gandhi Trauma & Ortho Centre',
    transferAmount: 4,
    approved: false,
  },
  {
    id: 'tr-003',
    urgency: 'AMBER',
    supplyKey: 'oxygenCylinders',
    supplyLabel: 'oxygen',
    fromFacilityId: 'fac-007',
    fromName: 'Sakra World Hospital',
    surplusAmount: 25,
    toFacilityId: 'fac-004',
    toName: 'Bowring & Lady Curzon Hospital',
    transferAmount: 15,
    approved: false,
  },
  {
    id: 'tr-004',
    urgency: 'GREEN',
    supplyKey: 'ppeKits',
    supplyLabel: 'PPE kits',
    fromFacilityId: 'fac-001',
    fromName: 'St. Martha’s Medical Centre',
    surplusAmount: 120,
    toFacilityId: 'fac-002',
    toName: 'Victoria Government Hospital',
    transferAmount: 60,
    approved: false,
  },
];

function getPinColor(staffedBeds: number): string {
  if (staffedBeds > 3) return '#059669'; // emerald-600
  if (staffedBeds >= 1) return '#d97706'; // amber-600
  return '#dc2626'; // red-600
}

function formatFreshness(minutesAgo: number): string {
  return minutesAgo === 0 ? 'updated just now' : `updated ${minutesAgo} min ago`;
}

function escapeCsvCell(value: string | number | boolean): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function buildPopupElement(facility: Facility): HTMLElement {
  const root = document.createElement('div');
  root.style.minWidth = '200px';
  root.style.fontFamily = 'DM Sans, system-ui, sans-serif';
  root.style.color = '#0f172a';

  const statusRow = document.createElement('div');
  statusRow.style.display = 'flex';
  statusRow.style.flexWrap = 'wrap';
  statusRow.style.gap = '6px';
  statusRow.style.marginBottom = '6px';

  const pill = document.createElement('span');
  pill.textContent = facility.acceptingPatients ? 'Accepting' : 'Not accepting';
  pill.style.fontSize = '11px';
  pill.style.fontWeight = '600';
  pill.style.padding = '2px 8px';
  pill.style.borderRadius = '9999px';
  pill.style.backgroundColor = facility.acceptingPatients ? '#ecfdf5' : '#fef2f2';
  pill.style.color = facility.acceptingPatients ? '#065f46' : '#991b1b';
  pill.style.border = `1px solid ${facility.acceptingPatients ? '#a7f3d0' : '#fecaca'}`;
  statusRow.appendChild(pill);

  const freshness = document.createElement('span');
  freshness.textContent = formatFreshness(facility.updatedMinutesAgo);
  freshness.style.fontSize = '11px';
  freshness.style.color = '#475569';
  freshness.style.padding = '2px 6px';
  freshness.style.borderRadius = '9999px';
  freshness.style.backgroundColor = '#f1f5f9';
  statusRow.appendChild(freshness);

  root.appendChild(statusRow);

  const title = document.createElement('div');
  title.textContent = facility.name;
  title.style.fontWeight = '700';
  title.style.fontSize = '14px';
  title.style.marginBottom = '4px';
  root.appendChild(title);

  const beds = document.createElement('div');
  beds.textContent = `Staffed beds: ${facility.beds.staffed} (total ${facility.beds.total})`;
  beds.style.fontSize = '12px';
  beds.style.fontWeight = '600';
  beds.style.marginBottom = '4px';
  beds.style.color = getPinColor(facility.beds.staffed);
  root.appendChild(beds);

  const blood = document.createElement('div');
  blood.textContent = `Blood: A+${facility.blood['A+']} · B+${facility.blood['B+']} · O+${facility.blood['O+']} · O-${facility.blood['O-']} · AB+${facility.blood['AB+']}`;
  blood.style.fontSize = '11px';
  blood.style.color = '#334155';
  blood.style.marginBottom = '3px';
  root.appendChild(blood);

  const supplies = document.createElement('div');
  supplies.textContent = `Oxygen: ${facility.supplies.oxygenCylinders} · Ventilators: ${facility.supplies.ventilators} · PPE: ${facility.supplies.ppeKits}`;
  supplies.style.fontSize = '11px';
  supplies.style.color = '#334155';
  root.appendChild(supplies);

  return root;
}

interface CoordinatorPageProps {
  title?: string;
  section?: 'map' | 'allocation' | 'export';
}

export default function CoordinatorPage({
  title = 'Coordinator dashboard',
  section = 'map',
}: CoordinatorPageProps) {
  const [facilities, setFacilities] = useState<Facility[]>(() =>
    MOCK_FACILITIES.map((f) => ({
      ...f,
      beds: { ...f.beds },
      blood: { ...f.blood },
      supplies: { ...f.supplies },
      capabilities: [...f.capabilities],
    })),
  );
  const [transfers, setTransfers] = useState<SupplyTransfer[]>(() =>
    [...INITIAL_TRANSFERS].sort((a, b) => URGENCY_ORDER[a.urgency] - URGENCY_ORDER[b.urgency]),
  );
  const [selectedFacilityId, setSelectedFacilityId] = useState<string | null>(null);
  const [tileError, setTileError] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<LeafletNS.Map | null>(null);
  const leafletRef = useRef<typeof LeafletNS | null>(null);
  const markersRef = useRef<Record<string, LeafletNS.Marker>>({});
  const allocationRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (section === 'allocation') {
      allocationRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [section]);

  useEffect(() => {
    let active = true;

    async function initMap() {
      if (!mapContainerRef.current || mapInstanceRef.current) return;
      try {
        const L = await import('leaflet');
        if (!active || !mapContainerRef.current) return;

        leafletRef.current = L;
        const map = L.map(mapContainerRef.current, {
          center: [12.955, 77.615],
          zoom: 12,
          scrollWheelZoom: false,
        });

        const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors',
          maxZoom: 18,
        });

        let tileErrorCount = 0;
        tileLayer.on('tileerror', () => {
          tileErrorCount += 1;
          if (active && tileErrorCount >= 2) {
            setTileError(true);
          }
        });

        tileLayer.addTo(map);
        mapInstanceRef.current = map;

        const bounds: [number, number][] = [];
        MOCK_FACILITIES.forEach((facility) => {
          const pinColor = getPinColor(facility.beds.staffed);
          const icon = L.divIcon({
            className: '',
            html: `<div style="width:18px;height:18px;border-radius:9999px;background:${pinColor};border:3px solid #ffffff;box-shadow:0 2px 6px rgba(15,23,42,0.35);"></div>`,
            iconSize: [18, 18],
            iconAnchor: [9, 9],
            popupAnchor: [0, -10],
          });

          const marker = L.marker([facility.lat, facility.lng], { icon })
            .addTo(map)
            .bindPopup(buildPopupElement(facility));

          marker.on('click', () => {
            if (active) {
              setSelectedFacilityId(facility.facilityId);
            }
          });

          markersRef.current[facility.facilityId] = marker;
          bounds.push([facility.lat, facility.lng]);
        });

        if (bounds.length > 0) {
          map.fitBounds(bounds, { padding: [36, 36] });
        }
      } catch {
        if (active) {
          setTileError(true);
        }
      }
    }

    initMap();

    return () => {
      active = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
      markersRef.current = {};
    };
  }, []);

  // Keep marker popups and pin colors synced after supply transfers update state
  useEffect(() => {
    const L = leafletRef.current;
    if (!L || !mapInstanceRef.current) return;

    facilities.forEach((facility) => {
      const marker = markersRef.current[facility.facilityId];
      if (!marker) return;
      marker.setPopupContent(buildPopupElement(facility));
    });
  }, [facilities]);

  const handleFocusFacility = (facilityId: string) => {
    setSelectedFacilityId(facilityId);
    const map = mapInstanceRef.current;
    const marker = markersRef.current[facilityId];
    const target = facilities.find((f) => f.facilityId === facilityId);
    if (map && marker && target) {
      map.setView([target.lat, target.lng], Math.max(map.getZoom(), 13), { animate: true });
      marker.openPopup();
    }
  };

  const handleApproveTransfer = (transferId: string) => {
    const transfer = transfers.find((t) => t.id === transferId);
    if (!transfer || transfer.approved) return;

    setTransfers((prev) =>
      prev.map((item) =>
        item.id === transferId ? { ...item, approved: true } : item,
      ),
    );

    setFacilities((prev) =>
      prev.map((facility) => {
        if (facility.facilityId === transfer.fromFacilityId) {
          return {
            ...facility,
            supplies: {
              ...facility.supplies,
              [transfer.supplyKey]: Math.max(
                0,
                facility.supplies[transfer.supplyKey] - transfer.transferAmount,
              ),
            },
            updatedMinutesAgo: 0,
          };
        }
        if (facility.facilityId === transfer.toFacilityId) {
          return {
            ...facility,
            supplies: {
              ...facility.supplies,
              [transfer.supplyKey]:
                facility.supplies[transfer.supplyKey] + transfer.transferAmount,
            },
            updatedMinutesAgo: 0,
          };
        }
        return facility;
      }),
    );
  };

  const handleExportCsv = () => {
    const headers = [
      'Name',
      'Staffed Beds',
      'Oxygen Cylinders',
      'Ventilators',
      'Accepting',
      'Updated Minutes Ago',
    ];
    const rows = facilities.map((facility) => [
      escapeCsvCell(facility.name),
      escapeCsvCell(facility.beds.staffed),
      escapeCsvCell(facility.supplies.oxygenCylinders),
      escapeCsvCell(facility.supplies.ventilators),
      escapeCsvCell(facility.acceptingPatients ? 'Yes' : 'No'),
      escapeCsvCell(facility.updatedMinutesAgo),
    ]);

    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'caremesh-facilities.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const stats = useMemo(() => {
    const totalFacilities = facilities.length;
    const totalStaffedBeds = facilities.reduce((sum, f) => sum + f.beds.staffed, 0);
    const notAccepting = facilities.filter((f) => !f.acceptingPatients).length;
    const pendingTransfers = transfers.filter((t) => !t.approved).length;
    return { totalFacilities, totalStaffedBeds, notAccepting, pendingTransfers };
  }, [facilities, transfers]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F1E9] text-[#252627]">
      <Navbar role="coordinator" />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-serif text-3xl font-semibold tracking-[-0.02em] text-[#252627]">
              {title}
            </h1>
            <p className="mt-1 text-sm text-[#52504A]">
              Regional capacity map, supply redistribution, and CSV export. Sample data.
            </p>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Export CSV
          </button>
        </div>

        <section
          aria-label="Regional summary statistics"
          className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4"
        >
          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500">Total facilities</p>
            <p className="mt-2 font-display text-3xl font-bold tabular-nums text-slate-900">
              {stats.totalFacilities}
            </p>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 sm:p-5">
            <p className="text-xs font-semibold text-emerald-800">Staffed beds available</p>
            <p className="mt-2 font-display text-3xl font-bold tabular-nums text-emerald-700">
              {stats.totalStaffedBeds}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500">Not accepting</p>
            <p className="mt-2 font-display text-3xl font-bold tabular-nums text-red-700">
              {stats.notAccepting}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500">Pending transfers</p>
            <p className="mt-2 font-display text-3xl font-bold tabular-nums text-slate-900">
              {stats.pendingTransfers}
            </p>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-8">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 text-xs font-medium text-slate-600">
                <span className="font-semibold text-slate-900">Live facility map</span>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" aria-hidden="true" />
                    Staffed &gt; 3
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-600" aria-hidden="true" />
                    1–3
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-600" aria-hidden="true" />
                    0
                  </span>
                </div>
              </div>

              <div
                ref={mapContainerRef}
                className="relative z-0 h-[320px] w-full bg-slate-100 lg:h-[460px]"
              />

              {tileError && (
                <div className="border-t border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-900">
                  Map tiles could not be loaded. Full facility details are shown in the table below.
                </div>
              )}
            </div>

            {tileError && (
              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold text-slate-600">
                    <tr>
                      <th className="px-4 py-3">Facility</th>
                      <th className="px-4 py-3">Staffed</th>
                      <th className="px-4 py-3">Oxygen</th>
                      <th className="px-4 py-3">Ventilators</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Updated</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {facilities.map((facility) => (
                      <tr key={facility.facilityId}>
                        <td className="px-4 py-3 font-medium text-slate-900">{facility.name}</td>
                        <td className="px-4 py-3 tabular-nums font-semibold">{facility.beds.staffed}</td>
                        <td className="px-4 py-3 tabular-nums">{facility.supplies.oxygenCylinders}</td>
                        <td className="px-4 py-3 tabular-nums">{facility.supplies.ventilators}</td>
                        <td className="px-4 py-3">
                          {facility.acceptingPatients ? 'Accepting' : 'Not accepting'}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-500 tabular-nums">
                          {formatFreshness(facility.updatedMinutesAgo)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <aside
            aria-label="Facilities sidebar"
            className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white lg:col-span-4 lg:max-h-[510px]"
          >
            <div className="border-b border-slate-200 px-4 py-3">
              <h2 className="font-display text-sm font-semibold text-slate-900">
                All facilities ({facilities.length})
              </h2>
            </div>

            <div className="divide-y divide-slate-100 overflow-y-auto">
              {facilities.map((facility) => {
                const isSelected = selectedFacilityId === facility.facilityId;
                const dotColor = getPinColor(facility.beds.staffed);
                return (
                  <button
                    key={facility.facilityId}
                    type="button"
                    onClick={() => handleFocusFacility(facility.facilityId)}
                    className={`w-full cursor-pointer px-4 py-3.5 text-left transition-colors duration-150 ${
                      isSelected ? 'bg-emerald-50/70' : 'bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: dotColor }}
                        />
                        <span className="font-display text-sm font-semibold text-slate-900">
                          {facility.name}
                        </span>
                      </div>
                      <span
                        className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                          facility.acceptingPatients
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                            : 'border-red-200 bg-red-50 text-red-800'
                        }`}
                      >
                        {facility.acceptingPatients ? 'Accepting' : 'Full'}
                      </span>
                    </div>

                    <div className="mt-1.5 space-y-1 pl-4 text-xs text-slate-600 tabular-nums">
                      <p>
                        Staffed beds: <strong className="text-slate-900">{facility.beds.staffed}</strong> · Oxygen:{' '}
                        <strong className="text-slate-900">{facility.supplies.oxygenCylinders}</strong> · Vents:{' '}
                        <strong className="text-slate-900">{facility.supplies.ventilators}</strong>
                      </p>
                      <p>
                        Blood: A+ {facility.blood['A+']} · O+ {facility.blood['O+']} · O- {facility.blood['O-']}
                      </p>
                      <p className="text-slate-500">
                        {formatFreshness(facility.updatedMinutesAgo)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>
        </section>

        <section
          ref={allocationRef}
          aria-label="Supply allocation panel"
          className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
        >
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Supply allocation
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Suggested transfers ranked by urgency. Approving updates both facilities&apos; stock immediately.
            </p>
          </div>

          <div className="divide-y divide-slate-200">
            {transfers.map((transfer) => (
              <div
                key={transfer.id}
                className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${URGENCY_STYLES[transfer.urgency]}`}
                    >
                      {transfer.urgency}
                    </span>
                    <span className="text-xs font-medium text-slate-500 tabular-nums">
                      Transfer {transfer.transferAmount} {transfer.supplyLabel}
                    </span>
                  </div>

                  <p className="mt-1.5 text-sm text-slate-800">
                    <strong className="font-semibold text-slate-900">{transfer.fromName}</strong>{' '}
                    has surplus {transfer.surplusAmount} {transfer.supplyLabel} →{' '}
                    <strong className="font-semibold text-slate-900">{transfer.toName}</strong>{' '}
                    needs {transfer.transferAmount} {transfer.supplyLabel}.
                  </p>
                </div>

                {transfer.approved ? (
                  <span className="inline-flex min-h-[40px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800">
                    Transfer approved ✓
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleApproveTransfer(transfer.id)}
                    className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
                  >
                    Approve transfer
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
