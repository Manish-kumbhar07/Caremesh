import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import {
  AMBULANCE_STATUS_LABELS,
  MOCK_STORED_CASES,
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

  if (!activeUser) {
    return <Navigate to="/" replace />;
  }

  const isGuest = activeUser.isGuest;
  const displayName = activeUser.name.trim() || 'Guest';
  const completenessPercent = calculateProfileCompleteness(profile);
  const isProfileComplete = completenessPercent === 100;

  const fallbackCase = MOCK_STORED_CASES[0];
  const isShowingSample = !lastCase && !matchedCase;
  const effectiveCase = matchedCase ?? fallbackCase;

  const isReceived = effectiveCase.caseStatus === 'received';
  const ambulanceNumber = effectiveCase.ambulanceNumber;
  const etaMinutes = effectiveCase.etaMinutes;
  const ambulanceStatusLabel = effectiveCase.ambulanceStatus
    ? AMBULANCE_STATUS_LABELS[effectiveCase.ambulanceStatus]
    : null;
  const hasAmbulanceInfo = Boolean(ambulanceNumber && typeof etaMinutes === 'number' && ambulanceStatusLabel);

  return (
    <div className="mx-auto w-full max-w-[1000px] space-y-10">
      {/* Header & Guest Notice */}
      <div className="space-y-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold tracking-[-0.02em] text-[#252627] sm:text-4xl">
            Hello, {displayName}
          </h1>
          <p className="mt-1.5 text-sm text-[#52504A] sm:text-base">
            Stay ready. We&apos;ll be here when you need us.
          </p>
        </div>

        {isGuest && (
          <div
            role="status"
            className="flex flex-col gap-3 rounded-md border border-amber-300 bg-amber-50 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
          >
            <p className="text-sm font-medium text-amber-950">
              You&apos;re in guest mode. Create an account to save your health profile.
            </p>
            <Link
              to="/join/patient"
              className="inline-flex min-h-[38px] shrink-0 items-center justify-center whitespace-nowrap rounded-md bg-amber-800 px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-amber-900"
            >
              Create account
            </Link>
          </div>
        )}
      </div>

      {/* Health Profile Completeness */}
      <section className="rounded-md border border-[#CFC7B8] bg-[#FAF7F2] p-6 sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl flex-1">
            <h2 className="font-serif text-xl font-semibold text-[#252627] sm:text-2xl">
              Your health profile is{' '}
              <span className="tabular-nums text-emerald-800">{completenessPercent}%</span>{' '}
              complete
            </h2>

            <div
              role="progressbar"
              aria-valuenow={completenessPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Health profile completeness"
              className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-[#E3DDD0]"
            >
              <div
                className="h-full rounded-full bg-emerald-700 transition-[width] duration-300 ease-out"
                style={{ width: `${completenessPercent}%` }}
              />
            </div>

            {isProfileComplete ? (
              <p className="mt-3 flex items-center gap-2 text-sm font-medium text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                <span>
                  Profile complete — we&apos;ll send this automatically in an emergency.
                </span>
              </p>
            ) : (
              <p className="mt-2.5 text-xs text-[#52504A] sm:text-sm">
                Complete all 8 details (age, blood group, allergies, medications, chronic conditions, emergency contact, and consent) so hospitals can prepare before you arrive.
              </p>
            )}
          </div>

          {!isProfileComplete && (
            <Link
              to="/patient/profile"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
            >
              Complete profile
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </section>

      {/* Primary Actions — clean hairline grid without boxed icon squares */}
      <section aria-label="Quick actions" className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <Link
          to="/patient/nearby"
          className="flex h-full flex-col justify-between rounded-md border border-[#CFC7B8] bg-[#FAF7F2] p-6 transition-colors duration-150 hover:border-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
        >
          <div>
            <p className="font-mono text-xs text-[#6E685C]">01</p>
            <h3 className="mt-2 font-serif text-xl font-semibold text-[#252627]">
              Nearby hospitals
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#52504A]">
              Beds, blood, oxygen, and critical supplies.
            </p>
          </div>
          <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800">
            Browse facilities
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </Link>

        <Link
          to="/patient/sos"
          className="flex h-full flex-col justify-between rounded-md border border-red-700 bg-[#FFF8F6] p-6 transition-colors duration-150 hover:border-red-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700"
        >
          <div>
            <p className="font-mono text-xs font-medium text-red-700">02 · Urgent</p>
            <h3 className="mt-2 font-serif text-xl font-semibold text-red-900">
              Emergency SOS
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-red-900/85">
              One tap. Profile and location sent ahead.
            </p>
            <p className="mt-1 text-xs text-red-800">
              Includes ambulance dispatch + family notification
            </p>
          </div>
          <span className="mt-6 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-md bg-red-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-800">
            Trigger SOS
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </Link>

        <Link
          to="/patient/guide"
          className="flex h-full flex-col justify-between rounded-md border border-[#CFC7B8] bg-[#FAF7F2] p-6 transition-colors duration-150 hover:border-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
        >
          <div>
            <p className="font-mono text-xs text-[#6E685C]">03</p>
            <h3 className="mt-2 font-serif text-xl font-semibold text-[#252627]">
              Health Guide
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#52504A]">
              Ask about mild symptoms for calm next steps.
            </p>
          </div>
          <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800">
            Open guide
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </Link>
      </section>

      {/* Recent Activity — flat unboxed hairline row */}
      <section aria-label="Recent activity" className="border-t border-[#CFC7B8] pt-6">
        <h2 className="text-sm font-semibold text-[#52504A]">
          Recent activity
        </h2>
        <div className="mt-3 flex flex-col gap-3 rounded-md border border-[#CFC7B8] bg-[#FAF7F2] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-sm text-[#3D3C38]">
              Last SOS:{' '}
              <span className="font-semibold text-[#252627]">
                {lastCase?.hospital || effectiveCase.hospitalName || 'Matched hospital'}
              </span>{' '}
              — {lastCase?.status || (isReceived ? 'Received' : 'Accepted')} —{' '}
              <span className="tabular-nums text-[#52504A]">
                {lastCase?.time || effectiveCase.updatedAt || 'Recently'}
              </span>
            </p>
            {hasAmbulanceInfo && (
              <p className="text-xs font-medium tabular-nums text-emerald-800">
                Ambulance: {ambulanceNumber} · ETA {etaMinutes} min · {ambulanceStatusLabel}
                {isShowingSample ? ' · Sample data' : ''}
              </p>
            )}
          </div>

          {isReceived && (
            <span className="inline-flex w-fit shrink-0 items-center gap-1.5 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              Received
            </span>
          )}
        </div>
      </section>

      {/* Help Link */}
      <p className="text-center text-sm text-[#52504A]">
        Need help?{' '}
        <Link
          to="/#faq"
          className="font-medium text-emerald-800 underline decoration-emerald-700/40 underline-offset-4 transition-colors hover:text-emerald-900 hover:decoration-emerald-800"
        >
          Read the FAQ
        </Link>
      </p>
    </div>
  );
}
