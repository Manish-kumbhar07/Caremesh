import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getRoleHomePath, useStore } from '../lib/store';
import { HOME_NAV_LINKS, HomeNavbar } from '../components/home/HomeNavbar';
import { HeroSection } from '../components/home/HeroSection';
import { CasePassportSection } from '../components/home/CasePassportSection';
import { BentoShowcase } from '../components/home/BentoShowcase';
import { ProofSection } from '../components/home/ProofSection';
import { StandardsSection } from '../components/home/StandardsSection';
import { HomeFooter } from '../components/home/HomeFooter';

const STANDARDS_LABELS = [
  'Open source',
  'Works on SMS & voice',
  'No vendor lock-in',
  'Consent-first data',
  'Self-hostable',
] as const;

export default function LandingPage() {
  const navigate = useNavigate();
  const { user, continueAsGuest } = useStore();
  const [activeSection, setActiveSection] = useState<string>('');

  const savedUser = user && !user.isGuest ? user : null;

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;

    const sectionIds = HOME_NAV_LINKS.map((link) => link.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: [0.1, 0.25, 0.5],
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleContinueAsGuest = () => {
    continueAsGuest();
    navigate('/patient/sos');
  };

  const handleNavigateSection = (sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F1E9] text-[#252627]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[#252627] focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-[#FAF7F2]"
      >
        Skip to main content
      </a>

      <HomeNavbar
        activeSection={activeSection}
        savedUser={savedUser}
        onNavigateSection={handleNavigateSection}
      />

      {savedUser && (
        <div className="border-b border-[#D2CBBC] bg-[#EAE5DB]">
          <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 py-2.5 sm:px-6 lg:px-8">
            <p className="text-sm text-[#252627]">
              Welcome back, <span className="font-semibold">{savedUser.name}</span>. Your {savedUser.role} workspace is ready.
            </p>
            <Link
              to={getRoleHomePath(savedUser.role)}
              className="shrink-0 whitespace-nowrap text-sm font-semibold text-emerald-800 underline decoration-emerald-700/40 underline-offset-4 hover:text-emerald-900"
            >
              Open dashboard
            </Link>
          </div>
        </div>
      )}

      <main id="main-content">
        <HeroSection
          savedUser={savedUser}
          onContinueAsGuest={handleContinueAsGuest}
        />

        {/* Quiet typographic principles strip (zero decorative icons) */}
        <section aria-label="Platform principles" className="border-b border-[#D2CBBC] bg-[#EAE5DB]">
          <div className="mx-auto max-w-[1200px] px-4 py-5 sm:px-6 lg:px-8">
            <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-xs font-medium text-[#3D3C38] sm:text-sm lg:justify-between">
              {STANDARDS_LABELS.map((label) => (
                <li key={label} className="whitespace-nowrap">
                  {label}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <CasePassportSection />
        <BentoShowcase />
        <ProofSection />
        <StandardsSection />
      </main>

      <HomeFooter onNavigateSection={handleNavigateSection} />
    </div>
  );
}
