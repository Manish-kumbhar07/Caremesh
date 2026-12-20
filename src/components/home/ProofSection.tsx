import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const ROLE_WORKSPACES = [
  {
    index: '01',
    role: 'Patients',
    meta: 'Profile · Nearby hospitals · SOS',
    summary:
      'Save allergies and contacts once, compare staffed beds calmly, or trigger Emergency SOS in one tap with live ambulance tracking.',
    cta: 'Open patient view',
    href: '/patient',
  },
  {
    index: '02',
    role: 'Hospitals',
    meta: 'Incoming queue · Bed counts · Tokens',
    summary:
      'Receive pre-triaged incoming alerts with patient profiles, confirm bed readiness, dispatch ambulances, and issue handoff tokens.',
    cta: 'Open hospital view',
    href: '/hospital',
  },
  {
    index: '03',
    role: 'Coordinators',
    meta: 'Regional map · Transfers · CSV export',
    summary:
      'Track regional capacity on a live map, approve oxygen and ventilator transfers between facilities, and export structured reports.',
    cta: 'Open coordinator view',
    href: '/coordinator',
  },
] as const;

export function ProofSection() {
  return (
    <section
      id="for-hospitals"
      className="scroll-mt-16 border-b border-[#D2CBBC] bg-[#F5F1E9] py-16 sm:py-22"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-serif text-3xl font-semibold tracking-[-0.02em] text-[#252627] sm:text-4xl">
            Built for every hand in the emergency chain
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#52504A]">
            One shared coordination layer linking citizens, hospital desks, and district command teams — and an ambulance is dispatched with a handoff token the moment the hospital accepts.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 divide-y divide-[#CFC7B8] border-y border-[#CFC7B8] md:grid-cols-3 md:divide-x md:divide-y-0">
          {ROLE_WORKSPACES.map(({ index, role, meta, summary, cta, href }) => (
            <div
              key={role}
              className="flex flex-col justify-between py-8 md:px-8 md:first:pl-0 md:last:pr-0"
            >
              <div>
                <p className="font-mono text-xs text-[#6E685C]">{index}</p>
                <h3 className="mt-2 font-serif text-2xl font-semibold text-[#252627]">
                  {role}
                </h3>
                <p className="mt-1 text-xs font-medium text-[#6E685C]">{meta}</p>
                <p className="mt-4 text-sm leading-relaxed text-[#52504A]">
                  {summary}
                </p>
              </div>
              <Link
                to={href}
                className="mt-6 inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-emerald-800 underline decoration-emerald-700/40 underline-offset-4 transition-colors hover:text-emerald-900 hover:decoration-emerald-800"
              >
                {cta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
