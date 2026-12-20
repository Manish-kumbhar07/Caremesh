import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Bell,
  Building2,
  Check,
  ClipboardList,
  ShieldCheck,
  X,
} from 'lucide-react';
import { DEMO_HANDOFF_TOKEN, DEMO_SOS_RESPONSE } from '../../lib/mockSos';
import { Reveal } from './Reveal';

interface PassportStage {
  id: string;
  step: string;
  title: string;
  summary: string;
  icon: typeof ClipboardList;
}

const STAGES: PassportStage[] = [
  {
    id: 'profile',
    step: '01',
    title: 'Health profile saved calmly',
    summary: 'Age, blood group, allergies, medications, and emergency contact are encrypted once before an emergency ever occurs.',
    icon: ClipboardList,
  },
  {
    id: 'triage',
    step: '02',
    title: 'Explainable AI triage',
    summary: 'Typed or spoken symptoms receive a transparent urgency score and clear clinical reasons — never a hidden diagnosis.',
    icon: Activity,
  },
  {
    id: 'match',
    step: '03',
    title: 'Right staffed hospital matched',
    summary: 'CareMesh filters out full or unstaffed facilities automatically and routes directly to a hospital ready to accept.',
    icon: Building2,
  },
  {
    id: 'handoff',
    step: '04',
    title: 'We dispatch and confirm',
    summary:
      "The hospital accepts. An ambulance is assigned with a handoff token. Your family is notified. You see 'Received ✅'.",
    icon: Bell,
  },
];

export function CasePassportSection() {
  const [activeIndex, setActiveIndex] = useState(3);

  const cityHospital = DEMO_SOS_RESPONSE.matches[0];
  const metroCare = DEMO_SOS_RESPONSE.matches[1];

  return (
    <section
      id="case-passport"
      className="scroll-mt-20 bg-[#FAF7F2] py-18 sm:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-emerald-700">
                End-to-end transparency
              </p>
              <h2 className="mt-2.5 font-serif text-3xl font-bold tracking-[-0.02em] text-[#252627] [text-wrap:balance] sm:text-4xl">
                Every emergency carries a verified Case Passport
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#52504A] sm:text-lg">
                Follow the exact record sent across patient, triage engine, hospital desk, and family — auditable at every step.
              </p>
            </div>

            <Link
              to="/patient/sos"
              className="group inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-sm text-sm font-semibold text-emerald-700 transition-colors hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              Try live SOS demo
              <ArrowRight
                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Interactive 4-Step Trace Selector */}
          <Reveal delayMs={80} className="lg:col-span-5">
            <div className="divide-y divide-[#D2CBBC] border-y border-[#D2CBBC]">
              {STAGES.map((stage, index) => {
                const Icon = stage.icon;
                const isActive = index === activeIndex;
                const isCompleted = index < activeIndex;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    aria-pressed={isActive}
                    className={`flex w-full cursor-pointer items-start gap-4 border-l-2 px-4 py-5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-600 ${
                      isActive
                        ? 'border-l-emerald-700 bg-emerald-50/70'
                        : 'border-l-transparent bg-transparent hover:bg-[#EAE5DB]/50'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md font-mono text-xs font-semibold tabular-nums transition-colors ${
                        isActive
                          ? 'bg-emerald-700 text-white'
                          : isCompleted
                            ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
                            : 'border border-[#D2CBBC] bg-[#F5F1E9] text-[#5C5549]'
                      }`}
                    >
                      {isCompleted ? <Check className="h-4 w-4" aria-hidden="true" /> : stage.step}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h3
                          className={`font-sans text-base font-semibold ${
                            isActive ? 'text-[#252627]' : 'text-[#3D3C38]'
                          }`}
                        >
                          {stage.title}
                        </h3>
                        <Icon
                          className={`hidden h-4 w-4 shrink-0 sm:inline ${
                            isActive ? 'text-emerald-700' : 'text-[#8C8373]'
                          }`}
                          aria-hidden="true"
                        />
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-[#52504A]">
                        {stage.summary}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </Reveal>

          {/* Live Structured Emergency Case Passport Card */}
          <Reveal delayMs={160} className="lg:col-span-7">
            <div className="overflow-hidden rounded-lg border border-[#D2CBBC] bg-[#F5F1E9]">
              {/* Passport Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3A3B3C] bg-[#252627] px-6 py-4 text-[#FAF7F2]">
                <div>
                  <p className="text-xs font-medium text-[#D2CBBC]">
                    CareMesh Case Passport
                  </p>
                  <p className="mt-0.5 font-mono text-lg font-semibold tracking-tight tabular-nums text-[#FAF7F2]">
                    {DEMO_SOS_RESPONSE.caseId}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Consent verified</span>
                </div>
              </div>

              <div className="divide-y divide-[#D2CBBC]">
                {/* Step 01 — Profile */}
                <div
                  className={`px-6 py-4 transition-opacity duration-200 ${
                    activeIndex >= 0 ? 'opacity-100' : 'opacity-40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono text-xs font-semibold text-[#6B6253]">
                      01. Patient Snapshot
                    </p>
                    <span className="text-xs font-semibold text-emerald-700">Pre-filled</span>
                  </div>
                  <div className="mt-2.5 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
                    <div>
                      <p className="text-xs text-[#6B6253]">Age</p>
                      <p className="font-semibold tabular-nums text-[#252627]">65 yrs</p>
                    </div>
                    <div>
                      <p className="text-xs text-[#6B6253]">Blood group</p>
                      <p className="font-semibold text-[#252627]">O+</p>
                    </div>
                    <div>
                      <p className="text-xs text-[#6B6253]">Allergies</p>
                      <p className="font-semibold text-[#252627]">Penicillin</p>
                    </div>
                    <div>
                      <p className="text-xs text-[#6B6253]">Contact</p>
                      <p className="font-semibold text-[#252627]">Saved</p>
                    </div>
                  </div>
                </div>

                {/* Step 02 — Triage */}
                <div
                  className={`px-6 py-4 transition-opacity duration-200 ${
                    activeIndex >= 1 ? 'opacity-100' : 'opacity-35'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono text-xs font-semibold text-[#6B6253]">
                      02. AI Triage Reasoning
                    </p>
                    <span className="font-mono text-xs font-bold tabular-nums text-red-700">
                      {DEMO_SOS_RESPONSE.triage.level} · {DEMO_SOS_RESPONSE.triage.score}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-[#3D3C38]">
                    {DEMO_SOS_RESPONSE.triage.reasons.join(' · ')}
                  </p>
                </div>

                {/* Step 03 — Facility Routing Decision */}
                <div
                  className={`px-6 py-4 transition-opacity duration-200 ${
                    activeIndex >= 2 ? 'opacity-100' : 'opacity-35'
                  }`}
                >
                  <p className="font-mono text-xs font-semibold text-[#6B6253]">
                    03. Routing Decision
                  </p>
                  <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="flex items-start gap-2.5 rounded-md border border-[#D2CBBC] bg-[#FAF7F2] px-3.5 py-3">
                      <X className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                      <div className="text-xs">
                        <p className="font-semibold text-[#252627]">
                          {metroCare.name} ({metroCare.distanceKm.toFixed(1)} km)
                        </p>
                        <p className="mt-0.5 text-[#52504A]">
                          Skipped — {metroCare.skippedReason}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5 rounded-md border border-emerald-200 bg-emerald-50/80 px-3.5 py-3">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                      <div className="text-xs">
                        <p className="font-semibold text-[#252627]">
                          {cityHospital.name} ({cityHospital.distanceKm.toFixed(1)} km)
                        </p>
                        <p className="mt-0.5 tabular-nums text-emerald-800">
                          {cityHospital.staffedBeds} staffed beds · Score {cityHospital.score}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Step 04 — Confirmed Handoff */}
                <div
                  className={`bg-[#FAF7F2] px-6 py-5 transition-opacity duration-200 ${
                    activeIndex >= 3 ? 'opacity-100' : 'opacity-35'
                  }`}
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-mono text-xs font-semibold text-emerald-700">
                        04. Confirmed Handoff &amp; Family Notice
                      </p>
                      <p className="mt-1 text-sm text-[#3D3C38]">
                        Hospital desk confirmed receipt. Family SMS link dispatched automatically.
                      </p>
                      <p className="mt-1.5 text-xs font-medium text-emerald-800">
                        Ambulance 108 · ETA 9 min · Handoff token {DEMO_HANDOFF_TOKEN}
                      </p>
                    </div>
                    <div className="shrink-0 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2 text-left sm:text-right">
                      <p className="text-[11px] font-medium text-emerald-800">Desk token</p>
                      <p className="font-mono text-lg font-bold tracking-wider tabular-nums text-emerald-900">
                        {DEMO_HANDOFF_TOKEN}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
