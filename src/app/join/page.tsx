import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  HeartPulse,
  Network,
} from 'lucide-react';
import { useStore } from '../../lib/store';

interface RoleCard {
  id: 'patient' | 'hospital' | 'coordinator';
  title: string;
  subtitle: string;
  href: string;
  icon: typeof HeartPulse;
}

const ROLE_CARDS: RoleCard[] = [
  {
    id: 'patient',
    title: 'Patient',
    subtitle: 'I need care, or want to be ready',
    href: '/join/patient',
    icon: HeartPulse,
  },
  {
    id: 'hospital',
    title: 'Hospital',
    subtitle: 'I manage a facility and accept cases',
    href: '/join/hospital',
    icon: Building2,
  },
  {
    id: 'coordinator',
    title: 'Coordinator',
    subtitle: 'I coordinate region-wide response',
    href: '/join/coordinator',
    icon: Network,
  },
];

export default function JoinPage() {
  const navigate = useNavigate();
  const { continueAsGuest } = useStore();

  const handleContinueAsGuest = () => {
    continueAsGuest();
    navigate('/patient/sos');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F1E9] text-[#252627]">
      {/* Minimal top header with ← Back link */}
      <header className="border-b border-[#D2CBBC] bg-[#FAF7F2]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1000px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-md py-1.5 text-sm font-medium text-[#52504A] transition-colors hover:text-[#252627] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF7F2]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back</span>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-2 font-serif text-lg font-bold tracking-[-0.015em] text-[#252627] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-md"
          >
            <span className="flex h-7.5 w-7.5 items-center justify-center rounded-md bg-emerald-700 text-white">
              <HeartPulse className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>CareMesh</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1000px] flex-1 flex-col justify-center px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="font-serif text-3xl font-bold tracking-[-0.02em] text-[#252627] sm:text-4xl">
            How will you use CareMesh?
          </h1>
          <p className="mt-3 text-base text-[#52504A] sm:text-lg">
            Pick your role. You can only register once per phone number.
          </p>
        </div>

        {/* Three equal-height clickable role cards */}
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {ROLE_CARDS.map(({ id, title, subtitle, href, icon: Icon }) => (
            <Link
              key={id}
              to={href}
              className="group flex h-full flex-col justify-between rounded-2xl border border-[#D2CBBC] bg-[#FAF7F2] p-7 text-left shadow-xs transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-emerald-600 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F1E9]"
            >
              <div>
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80 transition-colors group-hover:bg-emerald-700 group-hover:text-white group-hover:ring-emerald-700">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>

                <h2 className="mt-6 font-serif text-2xl font-bold tracking-tight text-[#252627]">
                  {title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#52504A]">
                  {subtitle}
                </p>
              </div>

              <div className="mt-8">
                <span className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors group-hover:bg-emerald-800">
                  Continue
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Existing account link */}
        <p className="mt-8 text-center text-sm text-[#52504A]">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-emerald-700 underline decoration-emerald-400 underline-offset-4 transition-colors hover:text-emerald-800 hover:decoration-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-sm"
          >
            Login
          </Link>
        </p>

        {/* Emergency guest access card */}
        <div className="mx-auto mt-6 w-full max-w-xl">
          <button
            type="button"
            onClick={handleContinueAsGuest}
            className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-center text-sm font-semibold text-red-800 transition-colors hover:border-red-300 hover:bg-red-100/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F1E9]"
          >
            <AlertCircle className="h-4.5 w-4.5 shrink-0 text-red-600" aria-hidden="true" />
            <span>In an emergency? Continue as Guest — no signup needed.</span>
          </button>
        </div>
      </main>
    </div>
  );
}
