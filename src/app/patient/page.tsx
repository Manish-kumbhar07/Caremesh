import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  AlertTriangle,
  Ambulance,
  ArrowRight,
  CheckCircle2,
  Clock,
  MapPin,
  MessageSquareHeart,
  Siren,
} from 'lucide-react';
import {
  AMBULANCE_STATUS_LABELS,
  findPatientCase,
  type StoredCaseRecord,
} from '../../lib/cases';
import {
  calculateProfileCompleteness,
  loadStoredUser,
  useStore,
} from '../../lib/store';

interface LastCaseRecord {
  caseId?: string;
  hospital: string;
  status: string;
  time: string;
}

function loadLastCase(): LastCaseRecord | null {
  try {
    const raw = window.localStorage.getItem('caremesh_last_case');
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const record = parsed as Record<string, unknown>;
    const caseId = typeof record.caseId === 'string' ? record.caseId.trim() : undefined;
    const hospital = typeof record.hospital === 'string' ? record.hospital.trim() : '';
    const status = typeof record.status === 'string' ? record.status.trim() : '';
    const time = typeof record.time === 'string' ? record.time.trim() : '';
    if (!hospital && !status && !time) return null;
    return {
      caseId,
      hospital: hospital || 'Matched hospital',
      status: status || 'Submitted',
      time: time || 'Recently',
    };
  } catch {
    return null;
  }
}

export default function PatientDashboardPage() {
  const { user, profile } = useStore();
  const [lastCase, setLastCase] = useState<LastCaseRecord | null>(null);
  const [matchedCase, setMatchedCase] = useState<StoredCaseRecord | null>(null);

  const storedUser = loadStoredUser();
  const activeUser = user ?? storedUser;

  useEffect(() => {
    const storedLast = loadLastCase();
    setLastCase(storedLast);
    setMatchedCase(findPatientCase(storedLast?.caseId));
  }, []);

  // Edge case: no signed-in or guest user found -> redirect to homepage
  if (!activeUser) {
    return <Navigate to="/" replace />;
  }

  const isGuest = activeUser.isGuest;
  const displayName = activeUser.name.trim() || 'Guest';
  const completenessPercent = calculateProfileCompleteness(profile);
  const isProfileComplete = completenessPercent === 100;

  const isReceived = matchedCase?.caseStatus === 'received';
  const ambulanceNumber = matchedCase?.ambulanceNumber;
  const etaMinutes = matchedCase?.etaMinutes;
  const ambulanceStatusLabel = matchedCase?.ambulanceStatus
    ? AMBULANCE_STATUS_LABELS[matchedCase.ambulanceStatus]
    : null;
  const hasAmbulanceInfo = Boolean(ambulanceNumber && typeof etaMinutes === 'number' && ambulanceStatusLabel);

  return (
    <div className="mx-auto w-full max-w-[1000px] space-y-8">
      {/* 1. Header & Guest Banner */}
      <div className="space-y-4">
        <div>
          <h1 className="font-serif text-3xl font-bold tracking-[-0.02em] text-slate-900 sm:text-4xl">
            Hello, {displayName}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 sm:text-base">
            Stay ready. We&apos;ll be here when you need us.
          </p>
        </div>

        {isGuest && (
          <div
            role="status"
            className="flex flex-col gap-3 rounded-xl border border-amber-300 bg-amber-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-2.5 sm:items-center">
              <AlertTriangle
                className="mt-0.5 h-4.5 w-4.5 shrink-0 text-amber-700 sm:mt-0"
                aria-hidden="true"
              />
              <p className="text-sm font-medium text-amber-950">
                You&apos;re in guest mode. Create an account to save your health profile.
              </p>
            </div>
            <Link
              to="/join/patient"
              className="inline-flex min-h-[40px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-amber-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-amber-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2 focus-visible:ring-offset-amber-50"
            >
              Create account
            </Link>
          </div>
        )}
      </div>

      {/* 2. Profile Completeness Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl flex-1">
            <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
              Your health profile is{' '}
              <span className="tabular-nums text-emerald-700">{completenessPercent}%</span>{' '}
              complete
            </h2>

            <div
              role="progressbar"
              aria-valuenow={completenessPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Health profile completeness"
              className="mt-3.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
            >
              <div
                className="h-full rounded-full bg-emerald-600 transition-[width] duration-500 ease-out"
                style={{ width: `${completenessPercent}%` }}
              />
            </div>

            {isProfileComplete ? (
              <p className="mt-3 flex items-start gap-2 text-sm font-medium text-emerald-800">
                <CheckCircle2
                  className="mt-0.5 h-4.5 w-4.5 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
                <span>
                  Profile complete — we&apos;ll send this automatically in an emergency.
                </span>
              </p>
            ) : (
              <p className="mt-2.5 text-xs text-slate-600 sm:text-sm">
                Complete all 8 details (age, blood group, allergies, medications, chronic conditions, emergency contact, and consent) so hospitals can prepare before you arrive.
              </p>
            )}
          </div>

          {!isProfileComplete && (
            <Link
              to="/patient/profile"
              className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
            >
              Complete profile
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </section>

      {/* 3. Quick Action Grid (Emergency SOS prominently emphasized) */}
      <section aria-label="Quick actions" className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {/* Nearby hospitals */}
        <Link
          to="/patient/nearby"
          className="group flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-emerald-500 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
        >
          <div>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <MapPin className="h-5.5 w-5.5" aria-hidden="true" />
            </span>
            <h3 className="mt-5 text-lg font-bold text-slate-900">
              Nearby hospitals
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Beds, blood, oxygen, supplies
            </p>
          </div>
          <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
            Browse facilities
            <ArrowRight
              className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </Link>

        {/* Emergency SOS — visually most prominent */}
        <Link
          to="/patient/sos"
          className="group flex h-full flex-col justify-between rounded-2xl border-2 border-red-600 bg-red-50/60 p-6 shadow-sm transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-red-700 hover:bg-red-50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2"
        >
          <div>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-600 text-white shadow-xs">
              <Siren className="h-5.5 w-5.5" aria-hidden="true" />
            </span>
            <h3 className="mt-5 text-lg font-bold text-red-900">
              Emergency SOS
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-red-800/90">
              One tap. Profile + location sent.
            </p>
            <p className="mt-1 text-xs font-medium text-red-700/85">
              Includes ambulance dispatch + family notification
            </p>
          </div>
          <span className="mt-6 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors group-hover:bg-red-700">
            Trigger SOS
            <ArrowRight
              className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </Link>

        {/* AI Health Guide */}
        <Link
          to="/patient/guide"
          className="group flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-emerald-500 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
        >
          <div>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <MessageSquareHeart className="h-5.5 w-5.5" aria-hidden="true" />
            </span>
            <h3 className="mt-5 text-lg font-bold text-slate-900">
              AI Health Guide
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Ask about symptoms
            </p>
          </div>
          <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
            Open guide
            <ArrowRight
              className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </Link>
      </section>

      {/* 4. Recent Activity */}
      <section aria-label="Recent activity">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Recent activity
        </h2>
        <div className="mt-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-xs">
          {lastCase || matchedCase ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                  {hasAmbulanceInfo ? (
                    <Ambulance className="h-4.5 w-4.5 text-emerald-700" aria-hidden="true" />
                  ) : (
                    <Clock className="h-4.5 w-4.5" aria-hidden="true" />
                  )}
                </span>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-slate-800">
                    Last SOS:{' '}
                    <span className="font-semibold text-slate-900">
                      {lastCase?.hospital || matchedCase?.hospitalName || 'Matched hospital'}
                    </span>{' '}
                    — {lastCase?.status || (isReceived ? 'Received' : 'Accepted')} —{' '}
                    <span className="text-slate-600">{lastCase?.time || 'Recently'}</span>
                  </p>
                  {hasAmbulanceInfo && (
                    <p className="text-xs font-medium text-emerald-800 tabular-nums">
                      Ambulance: {ambulanceNumber} · ETA {etaMinutes} min · {ambulanceStatusLabel}
                    </p>
                  )}
                </div>
              </div>

              {isReceived && (
                <span className="inline-flex w-fit shrink-0 items-center gap-1 rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  Received
                </span>
              )}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No recent activity.</p>
          )}
        </div>
      </section>

      {/* 5. Bottom Help Link */}
      <p className="pt-2 text-center text-sm text-slate-500">
        Need help?{' '}
        <Link
          to="/#faq"
          className="font-medium text-emerald-700 underline decoration-emerald-300 underline-offset-4 transition-colors hover:text-emerald-800 hover:decoration-emerald-700"
        >
          Read the FAQ
        </Link>
      </p>
    </div>
  );
}
