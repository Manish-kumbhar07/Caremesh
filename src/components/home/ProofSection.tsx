import { Link } from 'react-router-dom';
import { ArrowRight, Building2, Network, UserRound } from 'lucide-react';
import { Reveal } from './Reveal';

const ROLE_WORKSPACES = [
  {
    role: 'Patients',
    summary: 'Save allergies and contacts once, compare staffed beds calmly, or trigger SOS in one tap.',
    cta: 'Open patient view',
    href: '/patient',
    icon: UserRound,
  },
  {
    role: 'Hospitals',
    summary: 'Receive pre-triaged incoming alerts with patient profiles, confirm bed readiness, and issue handoff tokens.',
    cta: 'Open hospital view',
    href: '/hospital',
    icon: Building2,
  },
  {
    role: 'Coordinators',
    summary: 'Track regional capacity on a live map, approve oxygen and ventilator transfers, and export CSV reports.',
    cta: 'Open coordinator view',
    href: '/coordinator',
    icon: Network,
  },
] as const;

export function ProofSection() {
  return (
    <section
      id="for-hospitals"
      className="scroll-mt-20 border-t border-[#D2CBBC] bg-[#F5F1E9] py-18 sm:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-serif text-3xl font-bold tracking-[-0.02em] text-[#252627] sm:text-4xl">
              Built for every hand in the emergency chain
            </h2>
            <p className="mt-3 text-base text-[#52504A] sm:text-lg">
              One shared coordination layer linking citizens, hospital desks, and district command teams — and an ambulance is dispatched with a handoff token the moment the hospital accepts.
            </p>
          </div>
        </Reveal>

        <Reveal delayMs={100}>
          <div className="mt-12 grid grid-cols-1 divide-y divide-[#D2CBBC] border-y border-[#D2CBBC] md:grid-cols-3 md:divide-x md:divide-y-0">
            {ROLE_WORKSPACES.map(({ role, summary, cta, href, icon: Icon }) => (
              <div
                key={role}
                className="group flex flex-col justify-between py-8 md:px-8 md:first:pl-0 md:last:pr-0"
              >
                <div>
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-md border border-emerald-200/80 bg-emerald-50 text-emerald-700">
                      <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                    <h3 className="font-serif text-xl font-bold text-[#252627]">{role}</h3>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[#52504A]">
                    {summary}
                  </p>
                </div>
                <Link
                  to={href}
                  className="mt-6 inline-flex w-fit items-center gap-1.5 rounded-sm text-sm font-semibold text-emerald-700 transition-colors hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                >
                  {cta}
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
