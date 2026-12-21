import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  MapPin,
  Phone,
  Search,
  Wind,
  X,
} from 'lucide-react';
import { MOCK_FACILITIES, type Facility } from '../../../lib/mockFacilities';
import { api } from '../../../lib/api';

type FilterKey = 'staffed' | 'oxygen' | 'medicines' | 'cardiac' | 'trauma';

interface FilterOption {
  key: FilterKey;
  label: string;
}

const FILTER_OPTIONS: FilterOption[] = [
  { key: 'staffed', label: 'Has staffed beds' },
  { key: 'oxygen', label: 'Has oxygen' },
  { key: 'medicines', label: 'Has medicines' },
  { key: 'cardiac', label: 'Cardiac capable' },
  { key: 'trauma', label: 'Trauma capable' },
];

const BLOOD_TYPES = ['A+', 'B+', 'O+', 'O-', 'AB+'] as const;

function matchesFilter(facility: Facility, key: FilterKey): boolean {
  switch (key) {
    case 'staffed':
      return facility.beds.staffed > 0;
    case 'oxygen':
      return facility.supplies.oxygenCylinders > 0;
    case 'medicines':
      return (facility.supplies.insulin ?? 0) > 0 && (facility.supplies.antibiotics ?? 0) > 0;
    case 'cardiac':
      return facility.capabilities.some((cap) => cap.toLowerCase().includes('cardiac'));
    case 'trauma':
      return facility.capabilities.some((cap) => cap.toLowerCase().includes('trauma'));
  }
}

export default function NearbyPage() {
  const [facilities, setFacilities] = useState<Facility[]>(MOCK_FACILITIES);
  const [isLive, setIsLive] = useState(false);
  const [query, setQuery] = useState('');
  const [activeFilters, setActiveFilters] = useState<FilterKey[]>([]);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let active = true;
    api
      .getFacilities()
      .then((data) => {
        if (!active) return;
        setFacilities(data);
        setIsLive(true);
      })
      .catch(() => {
        // Keep fallback sample list if backend is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleFilter = (key: FilterKey) => {
    setActiveFilters((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key],
    );
  };

  const clearAllFilters = () => {
    setQuery('');
    setActiveFilters([]);
  };

  const toggleExpanded = (facilityId: string) => {
    setExpandedIds((prev) => ({
      ...prev,
      [facilityId]: !prev[facilityId],
    }));
  };

  const filteredFacilities = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return facilities.filter((facility) => {
      if (normalizedQuery && !facility.name.toLowerCase().includes(normalizedQuery)) {
        return false;
      }
      return activeFilters.every((filterKey) => matchesFilter(facility, filterKey));
    });
  }, [facilities, query, activeFilters]);

  const hasActiveCriteria = query.trim() !== '' || activeFilters.length > 0;

  return (
    <div className="space-y-6 pb-24">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
          Nearby hospitals
        </h1>
        <p className="text-sm text-slate-600">
          {isLive
            ? 'Live view of staffed beds, blood units, and critical supplies synced from CareMesh backend.'
            : 'Reference view of staffed beds, blood units, and critical supplies.'}
        </p>
      </div>

      <div className="space-y-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search hospitals by name"
            aria-label="Search hospitals by name"
            className="block min-h-[44px] w-full rounded-xl border border-slate-300 bg-white pl-10 pr-10 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {FILTER_OPTIONS.map((option) => {
            const active = activeFilters.includes(option.key);
            return (
              <button
                key={option.key}
                type="button"
                aria-pressed={active}
                onClick={() => toggleFilter(option.key)}
                className={`inline-flex min-h-[40px] cursor-pointer items-center whitespace-nowrap rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-1 ${
                  active
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50'
                }`}
              >
                {option.label}
              </button>
            );
          })}

          {hasActiveCriteria && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="inline-flex min-h-[40px] cursor-pointer items-center whitespace-nowrap px-2 text-sm font-medium text-slate-600 underline underline-offset-4 hover:text-slate-900"
            >
              Clear filters
            </button>
          )}
        </div>

        <p className="text-xs font-medium text-slate-500 tabular-nums">
          Showing {filteredFacilities.length} of {facilities.length} hospitals
        </p>
      </div>

      {filteredFacilities.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="font-display text-lg font-semibold text-slate-900">
            No matching hospitals
          </p>
          <p className="mt-1.5 text-sm text-slate-600">
            Try removing a filter or searching with a shorter hospital name.
          </p>
          <button
            type="button"
            onClick={clearAllFilters}
            className="mt-5 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredFacilities.map((facility) => {
            const isExpanded = Boolean(expandedIds[facility.facilityId]);
            const telHref = `tel:${facility.phone.replace(/[^\d+]/g, '')}`;
            const hasStaffedBeds = facility.beds.staffed > 0;

            return (
              <article
                key={facility.facilityId}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
              >
                <div className="p-5 sm:p-6">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            facility.acceptingPatients
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-red-50 text-red-800 border border-red-200'
                          }`}
                        >
                          {facility.acceptingPatients ? 'Accepting patients' : 'Not accepting'}
                        </span>
                        <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 tabular-nums">
                          updated {facility.updatedMinutesAgo} min ago
                        </span>
                        {facility.accessible === false && (
                          <span className="inline-flex items-center rounded-full border border-red-300 bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-900">
                            Road blocked
                          </span>
                        )}
                      </div>

                      <h2 className="mt-2.5 font-display text-xl font-bold tracking-tight text-slate-900">
                        {facility.name}
                      </h2>

                      <div className="mt-1.5 flex flex-col gap-1 text-sm text-slate-600 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-3">
                        <span className="inline-flex items-center gap-1 font-medium text-slate-800 tabular-nums">
                          <MapPin className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                          {facility.distanceKm.toFixed(1)} km away
                        </span>
                        <span className="hidden text-slate-300 sm:inline" aria-hidden="true">·</span>
                        <span>{facility.address}</span>
                      </div>

                      <p className="mt-1 text-sm font-mono tabular-nums text-slate-600">
                        {facility.phone}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 pt-1 sm:pt-0">
                      <a
                        href={telHref}
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
                      >
                        <Phone className="h-4 w-4" aria-hidden="true" />
                        Call
                      </a>
                      <button
                        type="button"
                        onClick={() => toggleExpanded(facility.facilityId)}
                        aria-expanded={isExpanded}
                        className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors duration-150 hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
                      >
                        {isExpanded ? 'Hide details' : 'View details'}
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-2.5 sm:gap-3">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 sm:px-4">
                      <p className="text-xs font-medium text-slate-500">Total beds</p>
                      <p className="mt-1 font-display text-xl font-bold tabular-nums text-slate-900 sm:text-2xl">
                        {facility.beds.total}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 sm:px-4">
                      <p className="text-xs font-medium text-slate-500">Occupied</p>
                      <p className="mt-1 font-display text-xl font-bold tabular-nums text-slate-700 sm:text-2xl">
                        {facility.beds.occupied}
                      </p>
                    </div>
                    <div
                      className={`rounded-xl border px-3 py-3 sm:px-4 ${
                        hasStaffedBeds
                          ? 'border-emerald-300 bg-emerald-50'
                          : 'border-red-200 bg-red-50'
                      }`}
                    >
                      <p
                        className={`text-xs font-semibold ${
                          hasStaffedBeds ? 'text-emerald-800' : 'text-red-800'
                        }`}
                      >
                        Staffed beds
                      </p>
                      <p
                        className={`mt-1 font-display text-xl font-bold tabular-nums sm:text-2xl ${
                          hasStaffedBeds ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {facility.beds.staffed}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="mr-1 text-xs font-medium text-slate-500">Blood:</span>
                      {BLOOD_TYPES.map((type) => {
                        const units = facility.blood[type];
                        return (
                          <span
                            key={type}
                            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium tabular-nums ${
                              units > 0
                                ? 'border-slate-200 bg-slate-50 text-slate-800'
                                : 'border-slate-200 bg-white text-slate-400'
                            }`}
                          >
                            <span className="font-semibold">{type}</span>
                            <span>{units}</span>
                          </span>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600 tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <Wind className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        Oxygen: <strong className="font-semibold text-slate-900">{facility.supplies.oxygenCylinders}</strong>
                      </span>
                      <span>
                        Ventilators: <strong className="font-semibold text-slate-900">{facility.supplies.ventilators}</strong>
                      </span>
                    </div>
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-slate-200 bg-slate-50/70 px-5 py-5 sm:px-6">
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                      <div>
                        <h3 className="text-xs font-semibold text-slate-500">
                          Capabilities
                        </h3>
                        <ul className="mt-2.5 space-y-1.5 text-sm text-slate-800">
                          {facility.capabilities.map((capability) => (
                            <li key={capability}>{capability}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h3 className="text-xs font-semibold text-slate-500">
                          Blood inventory (units)
                        </h3>
                        <div className="mt-2.5 grid grid-cols-3 gap-2">
                          {BLOOD_TYPES.map((type) => (
                            <div
                              key={type}
                              className="rounded-lg border border-slate-200 bg-white px-3 py-2"
                            >
                              <p className="text-xs font-medium text-slate-500">{type}</p>
                              <p
                                className={`mt-0.5 font-display text-base font-bold tabular-nums ${
                                  facility.blood[type] > 0 ? 'text-slate-900' : 'text-slate-400'
                                }`}
                              >
                                {facility.blood[type]}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h3 className="text-xs font-semibold text-slate-500">
                          Critical supplies
                        </h3>
                        <dl className="mt-2.5 space-y-2 text-sm">
                          <div className="flex items-center justify-between border-b border-slate-200/70 pb-1.5">
                            <dt className="text-slate-600">Oxygen cylinders</dt>
                            <dd className="font-semibold tabular-nums text-slate-900">
                              {facility.supplies.oxygenCylinders}
                            </dd>
                          </div>
                          <div className="flex items-center justify-between border-b border-slate-200/70 pb-1.5">
                            <dt className="text-slate-600">Ventilators</dt>
                            <dd className="font-semibold tabular-nums text-slate-900">
                              {facility.supplies.ventilators}
                            </dd>
                          </div>
                          <div className="flex items-center justify-between border-b border-slate-200/70 pb-1.5">
                            <dt className="text-slate-600">PPE kits</dt>
                            <dd className="font-semibold tabular-nums text-slate-900">
                              {facility.supplies.ppeKits}
                            </dd>
                          </div>
                          <div className="flex items-center justify-between border-b border-slate-200/70 pb-1.5">
                            <dt className="text-slate-600">Insulin vials</dt>
                            <dd className="font-semibold tabular-nums text-slate-900">
                              {facility.supplies.insulin ?? 0}
                            </dd>
                          </div>
                          <div className="flex items-center justify-between border-b border-slate-200/70 pb-1.5">
                            <dt className="text-slate-600">Antibiotics</dt>
                            <dd className="font-semibold tabular-nums text-slate-900">
                              {facility.supplies.antibiotics ?? 0}
                            </dd>
                          </div>
                          <div className="flex items-center justify-between">
                            <dt className="text-slate-600">IV / ORS fluids</dt>
                            <dd className="font-semibold tabular-nums text-slate-900">
                              {facility.supplies.ivFluids ?? 0}
                            </dd>
                          </div>
                        </dl>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 px-4 py-2.5 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <span className="text-sm font-medium text-slate-700">
            Emergency? Press SOS
          </span>
          <Link
            to="/patient/sos"
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2"
          >
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
            Emergency SOS
          </Link>
        </div>
      </div>
    </div>
  );
}
