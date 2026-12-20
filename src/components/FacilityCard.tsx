import { Check } from 'lucide-react';
import type { FacilityMatch } from '../lib/types';

interface FacilityCardProps {
  facility: FacilityMatch;
  rank: number;
  selected?: boolean;
  disabled?: boolean;
  onSelect: (facility: FacilityMatch) => void;
}

export function FacilityCard({
  facility,
  rank,
  selected = false,
  disabled = false,
  onSelect,
}: FacilityCardProps) {
  if (facility.skipped) {
    return (
      <article className="rounded-2xl border border-slate-200 bg-slate-100/80 p-5 text-slate-500">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">
              Skipped — {facility.skippedReason || 'Unavailable'}
            </p>
            <h3 className="mt-1 font-display text-lg font-semibold text-slate-600">
              {facility.name}
            </h3>
            <p className="mt-1 text-sm tabular-nums text-slate-500">
              {facility.distanceKm.toFixed(1)} km away · {facility.staffedBeds} staffed beds
            </p>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className={`rounded-2xl border p-5 transition-colors duration-150 ${
        selected
          ? 'border-emerald-600 bg-emerald-50/40'
          : 'border-slate-200 bg-white'
      }`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
            <span>Option {rank}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums text-emerald-700 font-semibold">
              Match score {facility.score}
            </span>
          </div>

          <h3 className="mt-1 font-display text-xl font-bold tracking-tight text-slate-900">
            {facility.name}
          </h3>

          <p className="mt-1 text-sm tabular-nums text-slate-600">
            {facility.distanceKm.toFixed(1)} km away ·{' '}
            <strong className="font-semibold text-emerald-700">
              {facility.staffedBeds} staffed beds
            </strong>
          </p>

          {facility.reasons.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-600">
              {facility.reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          )}
        </div>

        <button
          type="button"
          disabled={disabled || selected}
          onClick={() => onSelect(facility)}
          className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 ${
            selected
              ? 'bg-emerald-100 text-emerald-800 cursor-default'
              : disabled
                ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                : 'bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer'
          }`}
        >
          {selected ? (
            <>
              <Check className="h-4 w-4" aria-hidden="true" />
              Sent
            </>
          ) : (
            'Send to this hospital'
          )}
        </button>
      </div>
    </article>
  );
}
