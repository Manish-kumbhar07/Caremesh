import { Link } from 'react-router-dom';
import {
  ArrowRight,
  FileSpreadsheet,
  Lock,
  PhoneCall,
  ScrollText,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { Reveal } from './Reveal';

const INTEGRATION_PILLARS = [
  {
    title: 'Open API + CSV export',
    description: 'Plugs directly into existing district and state health dashboards.',
    icon: FileSpreadsheet,
  },
  {
    title: 'SMS & IVR-first',
    description: 'Runs on existing telecom infrastructure without requiring app installs.',
    icon: PhoneCall,
  },
  {
    title: 'Self-hostable, audit-logged',
    description: 'Zero vendor lock-in. Every dispatch and handoff action is traceable.',
    icon: ShieldCheck,
  },
] as const;

const SAFETY_COMMITMENTS = [
  {
    label: '01',
    title: 'Non-diagnostic AI guardrails',
    description:
      'Triage scores explain their clinical triggers, never diagnose conditions, never name medicines, and escalate red-flag symptoms immediately.',
    icon: ShieldAlert,
  },
  {
    label: '02',
    title: 'Consent-bound health data',
    description:
      'Profiles are shared solely with the receiving facility during an emergency after explicit patient consent — or bypassed cleanly in guest SOS mode.',
    icon: Lock,
  },
  {
    label: '03',
    title: 'End-to-end traceable handoffs',
    description:
      'Every case ID, hospital acceptance, desk token, and supply transfer maintains a structured record for rapid desk confirmation and review.',
    icon: ScrollText,
  },
] as const;

export function StandardsSection() {
  return (
    <>
      {/* Public Health Infrastructure Band — Zen Linen Deep Charcoal */}
      <section
        id="for-governments"
        className="scroll-mt-20 bg-[#252627] py-18 text-[#FAF7F2] sm:py-24"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-emerald-300">
                  Public health infrastructure
                </p>
                <h2 className="mt-2.5 font-serif text-3xl font-bold tracking-[-0.02em] text-[#FAF7F2] [text-wrap:balance] sm:text-4xl">
                  Built to plug into what governments already have.
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#D2CBBC]">
                  CareMesh operates as a lightweight coordination layer over existing hospital desks, ambulances, and telecom lines.
                </p>
              </div>

              <Link
                to="/government-integration"
                className="group inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-emerald-700/70 bg-emerald-900/50 px-4.5 py-2.5 text-sm font-semibold text-[#FAF7F2] transition-colors duration-150 hover:border-emerald-500 hover:bg-emerald-800/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                Read integration spec
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </Reveal>

          <Reveal delayMs={100}>
            <div className="mt-12 grid grid-cols-1 divide-y divide-[#3E3E3B] border-t border-[#3E3E3B] md:grid-cols-3 md:divide-x md:divide-y-0">
              {INTEGRATION_PILLARS.map(({ title, description, icon: Icon }) => (
                <div key={title} className="py-7 md:px-8 md:first:pl-0 md:last:pr-0">
                  <span className="flex h-10 w-10 items-center justify-center rounded-md border border-emerald-700/60 bg-emerald-900/50 text-emerald-300">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-serif text-xl font-bold text-[#FAF7F2]">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#D2CBBC]">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Clinical Safety & Governance Commitments */}
      <section
        aria-label="Clinical safety and governance"
        className="border-t border-[#D2CBBC] bg-[#FAF7F2] py-18 sm:py-24"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-emerald-700">
                Safety &amp; governance
              </p>
              <h2 className="mt-2.5 font-serif text-3xl font-bold tracking-[-0.02em] text-[#252627] [text-wrap:balance] sm:text-4xl">
                Clear rules for clinical safety and patient trust
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#52504A]">
                Emergency tools require predictable behavior, transparent reasoning, and strict privacy boundaries.
              </p>
            </div>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
            {SAFETY_COMMITMENTS.map(({ label, title, description, icon: Icon }, index) => (
              <Reveal key={label} delayMs={index * 70}>
                <div className="border-t-2 border-emerald-700 pt-6">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold tabular-nums text-emerald-700">
                      {label}
                    </span>
                    <Icon className="h-4.5 w-4.5 text-[#8C8373]" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-serif text-xl font-bold text-[#252627]">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#52504A]">
                    {description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
