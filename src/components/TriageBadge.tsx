import type { Triage, TriageLevel } from '../lib/types';

const TRIAGE_STYLES: Record<
  TriageLevel,
  {
    container: string;
    label: string;
    levelText: string;
    scoreBadge: string;
    chip: string;
  }
> = {
  RED: {
    container: 'border-red-300 bg-red-50',
    label: 'text-red-800',
    levelText: 'text-red-700',
    scoreBadge: 'border-red-200 bg-white text-red-800',
    chip: 'border-red-200 bg-white text-red-900',
  },
  AMBER: {
    container: 'border-amber-300 bg-amber-50',
    label: 'text-amber-800',
    levelText: 'text-amber-700',
    scoreBadge: 'border-amber-200 bg-white text-amber-800',
    chip: 'border-amber-200 bg-white text-amber-900',
  },
  GREEN: {
    container: 'border-emerald-300 bg-emerald-50',
    label: 'text-emerald-800',
    levelText: 'text-emerald-700',
    scoreBadge: 'border-emerald-200 bg-white text-emerald-800',
    chip: 'border-emerald-200 bg-white text-emerald-900',
  },
};

interface TriageBadgeProps {
  triage: Triage;
}

export function TriageBadge({ triage }: TriageBadgeProps) {
  const styles = TRIAGE_STYLES[triage.level];

  return (
    <section
      aria-label={`Triage level ${triage.level}, score ${triage.score}`}
      className={`rounded-2xl border p-5 sm:p-6 ${styles.container}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className={`text-xs font-semibold ${styles.label}`}>
            Triage priority
          </p>
          <p className={`mt-1 font-display text-4xl font-bold tracking-tight ${styles.levelText}`}>
            {triage.level}
          </p>
        </div>

        <div className={`rounded-xl border px-3.5 py-2 text-right ${styles.scoreBadge}`}>
          <p className="text-xs font-medium opacity-80">Score</p>
          <p className="font-display text-2xl font-bold tabular-nums leading-tight">
            {triage.score}
          </p>
        </div>
      </div>

      {triage.reasons.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {triage.reasons.map((reason) => (
            <span
              key={reason}
              className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${styles.chip}`}
            >
              {reason}
            </span>
          ))}
        </div>
      )}
    </section>
  );
}
