import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { MOCK_FACILITIES } from '../../lib/mockFacilities';
import { getRoleHomePath, type User } from '../../lib/store';

interface HeroSectionProps {
  savedUser: User | null;
  onContinueAsGuest: () => void;
}

export function HeroSection({
  savedUser,
  onContinueAsGuest,
}: HeroSectionProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const stats = useMemo(() => {
    const totalFacilities = MOCK_FACILITIES.length;
    const totalStaffedBeds = MOCK_FACILITIES.reduce((sum, f) => sum + f.beds.staffed, 0);
    const acceptingCount = MOCK_FACILITIES.filter((f) => f.acceptingPatients).length;
    return [
      { value: totalFacilities, label: 'Connected facilities' },
      { value: totalStaffedBeds, label: 'Staffed beds available' },
      { value: acceptingCount, label: 'Accepting emergencies' },
    ];
  }, []);

  return (
    <section
      aria-label="CareMesh introduction"
      className="relative w-full overflow-hidden border-b border-[#D2CBBC] bg-[#F5F1E9] lg:h-[540px] xl:h-[580px] 2xl:h-[600px]"
    >
      {/* Desktop right-anchored portrait sized to full hero height so the doctor is never cropped */}
      {!heroImgFailed && (
        <div
          aria-hidden="true"
          className="pointer-events-none hidden select-none lg:block lg:absolute lg:inset-y-0 lg:right-[-12px] lg:[mask-image:linear-gradient(to_right,transparent_0%,black_30%)]"
        >
          <img
            src="/assets/aistudio/image_71e2eed8.png"
            alt=""
            onError={() => setHeroImgFailed(true)}
            className="block h-full w-auto max-w-none object-contain object-right-bottom mix-blend-multiply"
          />
        </div>
      )}

      {/* Soft linen backing behind left text column for crisp legibility on narrower laptops */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block lg:absolute lg:inset-y-0 lg:left-0 lg:w-[54%] lg:bg-gradient-to-r lg:from-[#F5F1E9] lg:via-[#F5F1E9]/88 lg:to-transparent"
      />

      {/* Content locked to the 1200px grid */}
      <div className="relative z-10 mx-auto max-w-[1200px] px-4 sm:px-6 lg:flex lg:h-full lg:items-center lg:px-8">
        <div className="w-full pt-12 pb-6 sm:pt-16 lg:max-w-[540px] lg:py-0">
          <p className="text-sm font-medium text-emerald-800">
            Emergency healthcare coordination · Open source
          </p>

          <h1
            className="mt-4 font-serif font-semibold tracking-[-0.025em] text-[#252627]"
            style={{
              fontSize: 'clamp(2.5rem, 4.4vw, 3.85rem)',
              lineHeight: 1.07,
            }}
          >
            Your health is our priority
          </h1>

          <p className="mt-5 max-w-lg text-base leading-relaxed text-[#52504A] sm:text-[1.0625rem]">
            Connected emergency care — matched to the right staffed hospital, not just the nearest.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            {savedUser ? (
              <Link
                to={getRoleHomePath(savedUser.role)}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-md bg-emerald-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F1E9]"
              >
                Open dashboard
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <Link
                to="/join"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-md bg-emerald-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F1E9]"
              >
                Create free profile
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}

            <button
              type="button"
              onClick={onContinueAsGuest}
              className="inline-flex min-h-[46px] cursor-pointer items-center justify-center whitespace-nowrap rounded-md bg-red-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-red-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F1E9]"
            >
              Emergency SOS (Guest)
            </button>
          </div>

          <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-[#D2CBBC] pt-6 sm:gap-6">
            {stats.map((st) => (
              <div key={st.label}>
                <dt className="text-xs font-medium text-[#5C5549]">{st.label}</dt>
                <dd className="mt-1 font-serif text-2xl font-semibold tabular-nums text-[#252627] sm:text-3xl">
                  {st.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Mobile & Tablet portrait cleanly framed below copy */}
      {!heroImgFailed && (
        <div className="relative mt-2 w-full overflow-hidden lg:hidden">
          <div className="aspect-[16/10] w-full">
            <img
              src="/assets/aistudio/image_71e2eed8.png"
              alt="Doctor wearing a stethoscope standing in a bright hospital corridor"
              onError={() => setHeroImgFailed(true)}
              className="h-full w-full object-cover object-[78%_14%] mix-blend-multiply"
            />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-[#F5F1E9] to-transparent"
          />
        </div>
      )}
    </section>
  );
}
