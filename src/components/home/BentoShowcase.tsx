import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Ambulance, ArrowRight, Compass, PhoneCall } from 'lucide-react';
import { Reveal } from './Reveal';

export function BentoShowcase() {
  const [calmFailed, setCalmFailed] = useState(false);
  const [coordFailed, setCoordFailed] = useState(false);

  return (
    <section
      id="features"
      className="scroll-mt-20 border-t border-[#D2CBBC] bg-[#EAE5DB] py-18 sm:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-emerald-700">
              Two modes. One transparent network.
            </p>
            <h2 className="mt-2.5 font-serif text-3xl font-bold tracking-[-0.02em] text-[#252627] sm:text-4xl">
              Designed for calm preparation and critical moments
            </h2>
          </div>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Calm Mode — Large Editorial Photo Card */}
          <Reveal delayMs={60} className="lg:col-span-7">
            <div className="group relative flex h-full min-h-[340px] flex-col justify-end overflow-hidden rounded-lg border border-[#CFC7B8] bg-[#252627] transition-transform duration-300 hover:-translate-y-0.5">
              {!calmFailed && (
                <img
                  src="/src/assets/images/caremesh_calm_hero_1797776145922.jpg"
                  alt="Sunlit modern clinic atrium with pale oak bench and indoor greenery"
                  referrerPolicy="no-referrer"
                  onError={() => setCalmFailed(true)}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#252627]/92 via-[#252627]/48 to-[#252627]/10"
              />
              <div className="relative z-10 p-6 sm:p-8">
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-emerald-300">
                  Calm mode
                </p>
                <h3 className="mt-2 font-serif text-2xl font-bold tracking-tight text-[#FAF7F2]">
                  Prepare while you have time to think
                </h3>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#EAE5DB]">
                  Browse staffed beds, blood units, and oxygen near you. Save your allergies and emergency contact once. Ask the non-diagnostic AI Health Guide about mild symptoms.
                </p>
                <Link
                  to="/patient/nearby"
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#FAF7F2] underline underline-offset-4 transition-colors hover:text-[#D2CBBC]"
                >
                  Explore nearby hospitals
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>
          </Reveal>

          {/* Right, not nearest — Deep Charcoal Ink Architectural Card */}
          <Reveal delayMs={120} className="lg:col-span-5">
            <div className="flex h-full min-h-[340px] flex-col justify-between rounded-lg bg-[#252627] p-7 text-[#FAF7F2] transition-transform duration-300 hover:-translate-y-0.5 sm:p-8">
              <div>
                <span className="flex h-10 w-10 items-center justify-center rounded-md border border-emerald-700/60 bg-emerald-900/60 text-emerald-300">
                  <Compass className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-6 font-serif text-2xl font-bold tracking-tight text-[#FAF7F2]">
                  Right, not nearest
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#D2CBBC] sm:text-base">
                  Standard maps route strictly by distance — even to a hospital with zero staffed beds or no oxygen. CareMesh checks live capability, staffed readiness, supplies, and acceptance first.
                </p>
              </div>

              <div className="mt-8 border-t border-[#3E3E3B] pt-5 text-xs font-medium text-emerald-300">
                Capability · Staffed beds · Critical supplies · Acceptance
              </div>
            </div>
          </Reveal>

          {/* Emergency Mode — Crisp Ivory Card with Restrained Red Accent */}
          <Reveal delayMs={160} className="lg:col-span-5">
            <div className="group flex h-full min-h-[340px] flex-col justify-between rounded-lg border border-[#D2CBBC] bg-[#FAF7F2] p-7 transition-transform duration-300 hover:-translate-y-0.5 sm:p-8">
              <div>
                <span className="flex h-10 w-10 items-center justify-center rounded-md bg-red-50 text-red-700">
                  <AlertCircle className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="mt-6 text-xs font-semibold uppercase tracking-[0.08em] text-red-700">
                  Emergency mode
                </p>
                <h3 className="mt-2 font-serif text-2xl font-bold tracking-tight text-[#252627]">
                  One tap when every minute counts
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#52504A] sm:text-base">
                  Type or speak symptoms — or reach CareMesh via SMS and voice without a smartphone. Your profile is sent ahead, red flags escalate immediately, and family is notified automatically.
                </p>
                <p className="mt-3 text-sm font-medium leading-relaxed text-[#252627]">
                  An ambulance is assigned with your handoff token — visible to you, the hospital, and the driver.
                </p>
              </div>

              <div className="mt-8 flex items-center justify-between gap-4 border-t border-[#D2CBBC] pt-5">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#52504A]">
                  <PhoneCall className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                  Works on SMS &amp; voice
                </span>
                <Link
                  to="/patient/sos"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-red-700 hover:text-red-800"
                >
                  Open SOS
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>
          </Reveal>

          {/* Coordinator Command — Large Editorial Photo Card */}
          <Reveal delayMs={220} className="lg:col-span-7">
            <div className="group relative flex h-full min-h-[340px] flex-col justify-end overflow-hidden rounded-lg border border-[#CFC7B8] bg-[#252627] transition-transform duration-300 hover:-translate-y-0.5">
              {!coordFailed && (
                <img
                  src="/src/assets/images/caremesh_coord_command_1797779751152.jpg"
                  alt="Modern public health coordination center desk overlooking green city trees"
                  referrerPolicy="no-referrer"
                  onError={() => setCoordFailed(true)}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#252627]/92 via-[#252627]/50 to-[#252627]/10"
              />
              <div className="relative z-10 p-6 sm:p-8">
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-emerald-300">
                  Hospital &amp; coordinator network
                </p>
                <h3 className="mt-2 font-serif text-2xl font-bold tracking-tight text-[#FAF7F2]">
                  City-wide visibility and supply balancing
                </h3>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#EAE5DB]">
                  Track staffed beds on a live OpenStreetMap view, approve urgent oxygen and ventilator transfers between facilities, and export structured CSV reports for command teams.
                </p>
                <Link
                  to="/coordinator"
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#FAF7F2] underline underline-offset-4 transition-colors hover:text-[#D2CBBC]"
                >
                  Open coordinator map
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Dedicated Ambulance Coordination feature card */}
        <Reveal delayMs={260} className="mt-6">
          <div className="flex flex-col gap-4 rounded-lg border border-[#D2CBBC] bg-[#FAF7F2] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-emerald-200 bg-emerald-50 text-emerald-700">
                <Ambulance className="h-5.5 w-5.5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-serif text-xl font-bold text-[#252627]">
                  Ambulance coordination
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-[#52504A]">
                  The hospital assigns an ambulance with a handoff token — no separate dispatch call.
                </p>
              </div>
            </div>
            <Link
              to="/patient/sos"
              className="group inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-emerald-700 transition-colors hover:text-emerald-800"
            >
              See live SOS flow
              <ArrowRight
                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
