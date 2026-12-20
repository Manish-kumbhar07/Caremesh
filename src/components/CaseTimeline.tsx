import { Check } from 'lucide-react';
import type { CaseStatus } from '../lib/types';

const STEPS: { key: CaseStatus; label: string }[] = [
  { key: 'REQUESTED', label: 'Requested' },
  { key: 'MATCHED', label: 'Matched' },
  { key: 'ACCEPTED', label: 'Accepted' },
  { key: 'RECEIVED', label: 'Received' },
];

interface CaseTimelineProps {
  status: CaseStatus;
  token?: string | null;
}

export function CaseTimeline({ status, token }: CaseTimelineProps) {
  const activeIndex = STEPS.findIndex((step) => step.key === status);

  return (
    <section
      aria-label="Case progress timeline"
      className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <ol className="flex items-start justify-between gap-2">
        {STEPS.map((step, index) => {
          const isCompleted = index < activeIndex || (index === activeIndex && status === 'RECEIVED');
          const isCurrent = index === activeIndex && status !== 'RECEIVED';
          const isReached = index <= activeIndex;
          const isLast = index === STEPS.length - 1;

          return (
            <li key={step.key} className="relative flex flex-1 flex-col items-center text-center">
              {!isLast && (
                <span
                  aria-hidden="true"
                  className={`absolute left-1/2 top-4 h-0.5 w-full ${
                    index < activeIndex ? 'bg-emerald-600' : 'bg-slate-200'
                  }`}
                />
              )}

              <span
                className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold tabular-nums transition-colors duration-200 ${
                  isCompleted
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : isCurrent
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                      : 'border-slate-300 bg-white text-slate-400'
                }`}
              >
                {isCompleted ? (
                  <Check className="h-4 w-4" aria-hidden="true" />
                ) : (
                  index + 1
                )}
              </span>

              <span
                className={`mt-2 text-xs font-medium leading-tight ${
                  isReached ? 'text-slate-900' : 'text-slate-400'
                }`}
              >
                {step.label}
              </span>
            </li>
          );
        })}
      </ol>

      {token && (
        <div className="mt-5 flex flex-col items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 sm:flex-row">
          <span className="text-xs font-medium text-emerald-900">
            Hospital desk token
          </span>
          <span className="font-mono text-xl font-bold tracking-wider tabular-nums text-emerald-800">
            {token}
          </span>
        </div>
      )}
    </section>
  );
}
