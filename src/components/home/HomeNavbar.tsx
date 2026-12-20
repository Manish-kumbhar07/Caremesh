import { useEffect, useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, HeartPulse, Menu, PhoneCall, X } from 'lucide-react';
import { getRoleHomePath, type User } from '../../lib/store';

export const HOME_NAV_LINKS = [
  { label: 'Case passport', id: 'case-passport' },
  { label: 'For hospitals', id: 'for-hospitals' },
  { label: 'Features', id: 'features' },
  { label: 'For governments', id: 'for-governments' },
] as const;

interface HomeNavbarProps {
  activeSection: string;
  savedUser: User | null;
  onNavigateSection: (sectionId: string) => void;
}

export function HomeNavbar({
  activeSection,
  savedUser,
  onNavigateSection,
}: HomeNavbarProps) {
  const [openMenu, setOpenMenu] = useState<'' | 'explore' | 'mobile'>('');
  const [scrollProgress, setScrollProgress] = useState(0);
  const id = useId().replace(/:/g, '');

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(Math.min(1, Math.max(0, scrollTop / docHeight)));
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  useEffect(() => {
    if (!openMenu) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu('');
    };
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Element | null;
      if (!target || !target.closest('[data-cm-pop]')) {
        setOpenMenu('');
      }
    };

    document.addEventListener('keydown', handleKey);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [openMenu]);

  const handleLinkClick = (sectionId: string) => {
    setOpenMenu('');
    onNavigateSection(sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md shadow-[0_1px_0_#D2CBBC,0_10px_22px_-16px_rgba(37,38,39,0.22)]">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-4 px-4 sm:px-6 md:h-20 lg:px-8">
        {/* Brand wordmark */}
        <Link
          to="/"
          className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-sm font-serif text-[22px] font-bold tracking-[-0.02em] text-[#252627] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF7F2] sm:text-[25px]"
        >
          <span className="flex h-8.5 w-8.5 items-center justify-center rounded-lg bg-emerald-700 text-white shadow-xs">
            <HeartPulse className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <span>CareMesh</span>
        </Link>

        {/* Primary editorial nav with dropdown + dotted divider */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center md:ml-[clamp(24px,5%,64px)] md:flex"
        >
          <div className="relative" data-cm-pop="">
            <button
              type="button"
              aria-expanded={openMenu === 'explore'}
              aria-controls={`${id}-explore`}
              onClick={() => setOpenMenu((prev) => (prev === 'explore' ? '' : 'explore'))}
              className={`inline-flex h-10 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg px-2 text-[15px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                openMenu === 'explore' || activeSection === 'case-passport' || activeSection === 'features'
                  ? 'text-emerald-700'
                  : 'text-[#52504A] hover:text-emerald-700'
              }`}
            >
              <span>Platform</span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-emerald-700 transition-transform duration-300 ease-out ${
                  openMenu === 'explore' ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            <div
              id={`${id}-explore`}
              role="menu"
              aria-hidden={openMenu !== 'explore'}
              className={`absolute left-0 top-[calc(100%+12px)] z-30 min-w-[236px] rounded-2xl border border-[#D2CBBC] bg-[#FAF7F2] p-2 shadow-[0_20px_44px_-18px_rgba(37,38,39,0.28)] transition-[opacity,transform] duration-250 ease-out ${
                openMenu === 'explore'
                  ? 'pointer-events-auto translate-y-0 opacity-100'
                  : 'pointer-events-none -translate-y-1.5 opacity-0'
              }`}
            >
              {HOME_NAV_LINKS.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <a
                    key={link.id}
                    href={`#${link.id}`}
                    role="menuitem"
                    tabIndex={openMenu === 'explore' ? 0 : -1}
                    onClick={(e) => {
                      e.preventDefault();
                      handleLinkClick(link.id);
                    }}
                    className={`flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-[14.5px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                      isActive
                        ? 'bg-[#EAE5DB] text-[#252627]'
                        : 'text-[#3D3C38] hover:bg-[#EAE5DB]/80 hover:text-[#252627]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                        isActive ? 'bg-emerald-700' : 'bg-emerald-500/75'
                      }`}
                    />
                    {link.label}
                  </a>
                );
              })}
              <hr className="mx-2.5 my-1.5 border-0 border-t-2 border-dotted border-[#CFC7B8]" />
              <Link
                to="/government-integration"
                role="menuitem"
                tabIndex={openMenu === 'explore' ? 0 : -1}
                onClick={() => setOpenMenu('')}
                className="flex items-center rounded-xl px-3.5 py-2.5 text-[14px] font-medium text-[#52504A] transition-colors hover:bg-[#EAE5DB]/80 hover:text-[#252627]"
              >
                Integration specification
              </Link>
            </div>
          </div>

          <span
            aria-hidden="true"
            className="mx-6 h-6 border-l-2 border-dotted border-[#CFC7B8]"
          />

          <a
            href="#for-hospitals"
            aria-current={activeSection === 'for-hospitals' ? 'location' : undefined}
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('for-hospitals');
            }}
            className={`relative inline-flex h-10 items-center whitespace-nowrap rounded-lg px-1 text-[15px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C5549] ${
              activeSection === 'for-hospitals'
                ? 'text-[#252627]'
                : 'text-[#52504A] hover:text-[#252627]'
            }`}
          >
            For hospitals
          </a>

          <span
            aria-hidden="true"
            className="mx-6 hidden h-6 border-l-2 border-dotted border-[#CFC7B8] lg:block"
          />

          <a
            href="#for-governments"
            aria-current={activeSection === 'for-governments' ? 'location' : undefined}
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('for-governments');
            }}
            className={`relative hidden h-10 items-center whitespace-nowrap rounded-lg px-1 text-[15px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C5549] lg:inline-flex ${
              activeSection === 'for-governments'
                ? 'text-[#252627]'
                : 'text-[#52504A] hover:text-[#252627]'
            }`}
          >
            For governments
          </a>
        </nav>

        {/* Right utility & CTA cluster */}
        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
          <a
            href="tel:112"
            title="Emergency dispatch (112)"
            aria-label="Call emergency dispatch 112"
            className="hidden h-9 w-9 items-center justify-center rounded-full text-[#52504A] transition-colors duration-150 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 sm:inline-flex"
          >
            <PhoneCall className="h-4.5 w-4.5" aria-hidden="true" />
          </a>

          {savedUser ? (
            <Link
              to={getRoleHomePath(savedUser.role)}
              className="inline-flex min-h-[40px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-emerald-700 px-4.5 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF7F2]"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="hidden shrink-0 items-center whitespace-nowrap rounded-lg px-3 py-2 text-[14.5px] font-medium text-[#3D3C38] transition-colors duration-150 hover:bg-[#EAE5DB] hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 md:inline-flex"
              >
                Login
              </Link>
              <Link
                to="/join"
                className="inline-flex min-h-[40px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-emerald-700 px-4.5 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF7F2]"
              >
                Join Us
              </Link>
            </>
          )}

          {/* Mobile floating menu trigger */}
          <div className="relative md:hidden" data-cm-pop="">
            <button
              type="button"
              onClick={() => setOpenMenu((prev) => (prev === 'mobile' ? '' : 'mobile'))}
              aria-expanded={openMenu === 'mobile'}
              aria-controls={`${id}-mobile`}
              aria-label={openMenu === 'mobile' ? 'Close menu' : 'Open menu'}
              className="inline-flex min-h-[42px] min-w-[42px] cursor-pointer items-center justify-center rounded-full text-[#252627] transition-colors hover:bg-[#EAE5DB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C5549]"
            >
              {openMenu === 'mobile' ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>

            <div
              id={`${id}-mobile`}
              role="menu"
              aria-hidden={openMenu !== 'mobile'}
              className={`absolute right-0 top-[calc(100%+10px)] z-30 min-w-[240px] rounded-2xl border border-[#D2CBBC] bg-[#FAF7F2] p-2 shadow-[0_20px_44px_-18px_rgba(37,38,39,0.28)] transition-[opacity,transform] duration-250 ease-out ${
                openMenu === 'mobile'
                  ? 'pointer-events-auto translate-y-0 opacity-100'
                  : 'pointer-events-none -translate-y-1.5 opacity-0'
              }`}
            >
              {HOME_NAV_LINKS.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <a
                    key={link.id}
                    href={`#${link.id}`}
                    role="menuitem"
                    tabIndex={openMenu === 'mobile' ? 0 : -1}
                    onClick={(e) => {
                      e.preventDefault();
                      handleLinkClick(link.id);
                    }}
                    className={`flex min-h-[44px] items-center gap-2.5 rounded-xl px-3.5 text-[15px] font-medium transition-colors ${
                      isActive
                        ? 'bg-[#EAE5DB] font-semibold text-[#252627]'
                        : 'text-[#3D3C38] hover:bg-[#EAE5DB]/80'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                        isActive ? 'bg-emerald-700' : 'bg-emerald-500/75'
                      }`}
                    />
                    {link.label}
                  </a>
                );
              })}

              <hr className="mx-2.5 my-1.5 border-0 border-t-2 border-dotted border-[#CFC7B8]" />

              {!savedUser && (
                <Link
                  to="/login"
                  role="menuitem"
                  tabIndex={openMenu === 'mobile' ? 0 : -1}
                  onClick={() => setOpenMenu('')}
                  className="flex min-h-[44px] items-center rounded-xl px-3.5 text-[15px] font-semibold text-emerald-700 hover:bg-[#EAE5DB]/80"
                >
                  Login
                </Link>
              )}

              <a
                href="tel:112"
                role="menuitem"
                tabIndex={openMenu === 'mobile' ? 0 : -1}
                onClick={() => setOpenMenu('')}
                className="flex min-h-[44px] items-center gap-2 rounded-xl px-3.5 text-[14.5px] font-medium text-red-700 hover:bg-red-50"
              >
                <PhoneCall className="h-4 w-4" aria-hidden="true" />
                Emergency dispatch (112)
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll-progress hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-emerald-700 transition-transform duration-100 motion-reduce:hidden"
        style={{ transform: `scaleX(${scrollProgress})` }}
      />
    </header>
  );
}
