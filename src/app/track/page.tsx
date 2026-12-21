import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Ambulance, ArrowLeft, CheckCircle2, RefreshCw } from 'lucide-react';
import { api, type ApiCase } from '../../lib/api';
import { AMBULANCE_STATUS_LABELS } from '../../lib/cases';
import { CaseTimeline } from '../../components/CaseTimeline';
import { TriageBadge } from '../../components/TriageBadge';

export default function TrackCasePage() {
  const { caseId = '' } = useParams();
  const [record, setRecord] = useState<ApiCase | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!caseId) return;
    try {
      const data = await api.getCase(caseId);
      setRecord(data);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Case not found.');
    } finally {
      setLoading(false);
    }
  }, [caseId]);

  useEffect(() => {
    void load();
    const interval = window.setInterval(() => void load(), 3000);
    return () => window.clearInterval(interval);
  }, [load]);

  const timelineStatus = record && record.status !== 'REJECTED' ? record.status : 'MATCHED';

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F1E9] text-[#252627]">
      <header className="border-b border-[#D2CBBC] bg-[#FAF7F2]">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#52504A] hover:text-[#252627]">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            CareMesh
          </Link>
          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Refresh
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-8 sm:px-6">
        <div>
          <p className="font-mono text-xs font-semibold text-emerald-800">LIVE CASE TRACKING</p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-[#252627]">{caseId}</h1>
        </div>

        {loading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
            Loading live status…
          </div>
        )}

        {!loading && error && (
          <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-900">
            {error}
          </div>
        )}

        {record && (
          <>
            <TriageBadge triage={record.triage} />

            <CaseTimeline status={timelineStatus} token={record.handoff?.token ?? null} />

            {record.isolated && (
              <section className="rounded-2xl border border-red-300 bg-red-50 p-5 text-sm text-red-950">
                <p className="font-bold">Isolated / Road-Blocked Alert</p>
                <p className="mt-1">
                  This patient reported blocked access or flooding. Keep them warm, hydrated if conscious, and apply firm pressure to any bleeding. Open the{' '}
                  <Link to="/patient/guide" className="font-semibold underline">
                    offline first-aid guide
                  </Link>{' '}
                  for step-by-step instructions.
                </p>
              </section>
            )}

            {record.handoff ? (
              <section className="rounded-2xl border border-emerald-200 bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    {record.status === 'RECEIVED' ? (
                      <CheckCircle2 className="h-6 w-6 text-emerald-700" aria-hidden="true" />
                    ) : (
                      <Ambulance className="h-6 w-6 text-emerald-700" aria-hidden="true" />
                    )}
                    <div>
                      <h2 className="font-display text-lg font-bold text-slate-900">
                        {record.handoff.hospitalName}
                      </h2>
                      <p className="text-sm text-slate-600 tabular-nums">
                        {record.handoff.ambulanceNumber} · {AMBULANCE_STATUS_LABELS[record.handoff.ambulanceStatus]} · ETA {record.handoff.etaMinutes} min
                      </p>
                    </div>
                  </div>
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-right">
                    <p className="text-[11px] font-medium text-emerald-800">Handoff token</p>
                    <p className="font-mono text-lg font-bold tracking-wider text-emerald-900">
                      {record.handoff.token}
                    </p>
                  </div>
                </div>
              </section>
            ) : (
              <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
                Waiting for hospital acceptance. Status refreshes automatically every 3 seconds.
              </section>
            )}

            <section className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-700">
              <p><strong>Patient:</strong> {record.patientName}</p>
              <p className="mt-1"><strong>Location:</strong> {record.locationText}</p>
              <p className="mt-1"><strong>Channel:</strong> {record.channel.toUpperCase()}</p>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
