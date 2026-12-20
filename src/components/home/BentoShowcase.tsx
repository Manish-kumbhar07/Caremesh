import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import calmHeroImg from '../../assets/images/caremesh_calm_hero_1797776145922.jpg';
import coordCommandImg from '../../assets/images/caremesh_coord_command_1797779751152.jpg';

export function BentoShowcase() {
  const [calmFailed, setCalmFailed] = useState(false);
  const [coordFailed, setCoordFailed] = useState(false);

  return (
    <section
      id="features"
      className="scroll-mt-16 border-b border-[#D2CBBC] bg-[#EAE5DB] py-16 sm:py-22"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-serif text-3xl font-semibold tracking-[-0.02em] text-[#252627] sm:text-4xl">
            Two modes built around one shared network
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#52504A]">
            Thoughtful preparation before a crisis, paired with direct routing and ambulance dispatch when every minute matters.
          </p>
        </div>

        {/* Asymmetric editorial pair — clean framing without heavy overlay scrims */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <article className="flex flex-col overflow-hidden rounded-md border border-[#CFC7B8] bg-[#FAF7F2] lg:col-span-7">
            <div className="aspect-[16/9] w-full overflow-hidden bg-[#DDD6C8]">
              {!calmFailed ? (
                <img
                  src={calmHeroImg}
                  alt="Quiet sunlit clinic reception desk and seating area"
                  loading="lazy"
                  decoding="async"
                  onError={() => setCalmFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-[#5C5549]">
                  Hospital readiness view
                </div>
              )}
            </div>
            <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
              <div>
                <p className="text-xs font-medium text-emerald-800">Calm mode</p>
                <h3 className="mt-1.5 font-serif text-2xl font-semibold text-[#252627]">
                  Prepare while you have time to think
                </h3>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#52504A] sm:text-[15px]">
                  Browse staffed beds, blood units, and oxygen availability near you. Save allergies and emergency contacts once, and consult the non-diagnostic health guide for mild symptoms.
                </p>
              </div>
              <Link
                to="/patient/nearby"
                className="mt-5 inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-emerald-800 underline decoration-emerald-700/40 underline-offset-4 transition-colors hover:text-emerald-900 hover:decoration-emerald-800"
              >
                Browse nearby hospitals
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </article>

          <article className="flex flex-col justify-between rounded-md border border-[#CFC7B8] bg-[#FAF7F2] p-6 sm:p-7 lg:col-span-5">
            <div>
              <p className="text-xs font-medium text-red-700">Emergency mode</p>
              <h3 className="mt-1.5 font-serif text-2xl font-semibold text-[#252627]">
                One action when every minute counts
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#52504A] sm:text-[15px]">
                Type or speak symptoms — or reach CareMesh via SMS and voice without a smartphone. Your saved profile is sent ahead, urgent red flags escalate immediately, and your family receives a live update.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#252627]">
                An ambulance is assigned with your handoff token — visible to you, the hospital, and the driver.
              </p>
            </div>

            <div className="mt-8 border-t border-[#D2CBBC] pt-5">
              <div className="aspect-[16/9] w-full overflow-hidden rounded-sm bg-[#DDD6C8]">
                {!coordFailed ? (
                  <img
                    src={coordCommandImg}
                    alt="Regional coordination desk monitoring hospital capacity"
                    loading="lazy"
                    decoding="async"
                    onError={() => setCoordFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-[#5C5549]">
                    Coordination desk
                  </div>
                )}
              </div>
              <div className="mt-4 flex items-center justify-between gap-4">
                <span className="text-xs text-[#5C5549]">Works on SMS &amp; voice</span>
                <Link
                  to="/patient/sos"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-700 underline decoration-red-700/40 underline-offset-4 transition-colors hover:text-red-800 hover:decoration-red-800"
                >
                  Open Emergency SOS
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </article>
        </div>

        {/* Clean 3-column hairline capability band — no boxed icons or card clutter */}
        <div className="mt-12 grid grid-cols-1 divide-y divide-[#CFC7B8] border-y border-[#CFC7B8] md:grid-cols-3 md:divide-x md:divide-y-0">
          <div className="py-7 md:pr-8">
            <h3 className="text-base font-semibold text-[#252627]">
              Right hospital, not nearest
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#52504A]">
              Standard maps route strictly by distance. CareMesh checks live capability, staffed beds, oxygen, and hospital acceptance before matching.
            </p>
          </div>
          <div className="py-7 md:px-8">
            <h3 className="text-base font-semibold text-[#252627]">
              Ambulance coordination
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#52504A]">
              The hospital assigns an ambulance with a handoff token — no separate dispatch call. Status progresses cleanly from dispatched to arrived.
            </p>
          </div>
          <div className="py-7 md:pl-8">
            <h3 className="text-base font-semibold text-[#252627]">
              City-wide supply balancing
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#52504A]">
              Coordinators view staffed capacity on a live map, approve urgent oxygen and ventilator transfers, and export CSV snapshots.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
