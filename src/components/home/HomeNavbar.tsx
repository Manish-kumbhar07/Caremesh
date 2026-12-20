import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, PhoneCall, X } from 'lucide-react';
import { getRoleHomePath, type User } from '../../lib/store';
import { BrandLogo } from '../BrandLogo';

export const HOME_NAV_LINKS = [
  { label: 'How it works', id: 'case-passport' },
  { label: 'Platform', id: 'features' },
  { label: 'Workspaces', id: 'workspaces' },
  { label: 'Governments', id: 'for-governments' },
  { label: 'FAQ', id: 'faq' },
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
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    const handlePointerDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMobileOpen(false);
      }
    };
    document.addEventListener('keydown', handleKey);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [mobileOpen]);

  const handleLinkClick = (sectionId: string) => {
    setMobileOpen(false);
    onNavigateSection(sectionId);
  };

  return (
    <header ref={headerRef} className="sticky top-0 z-40 border-b border-[#D2CBBC] bg-[#FAF7F2]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Clean single-line brand wordmark */}
        <BrandLogo />

        {/* Zone 2: Clean typographic navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 md:flex"
        >
          {HOME_NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                aria-current={isActive ? 'location' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.id);
                }}
                className={`shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 rounded-sm ${
                  isActive
                    ? 'text-[#252627] underline decoration-emerald-700 decoration-2 underline-offset-8'
                    : 'text-[#52504A] hover:text-[#252627]'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Primary action */}
        <div className="flex shrink-0 items-center gap-3">
          <a
            href="tel:112"
            title="Emergency dispatch (112)"
            aria-label="Call emergency dispatch 112"
            className="hidden h-9 items-center gap-1.5 rounded-md border border-red-200 bg-red-50 px-2.5 text-xs font-semibold text-red-800 transition-colors hover:bg-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 sm:inline-flex"
          >
            <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
            <span>112</span>
          </a>
          {savedUser ? (
            <Link
              to={getRoleHomePath(savedUser.role)}
              className="inline-flex min-h-[38px] shrink-0 items-center justify-center whitespace-nowrap rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF7F2]"
            >
              Dashboard
            </Link>
          ) : (
            <div className="flex items-center gap-4">
              <Link
                to="/login"
                className="hidden shrink-0 whitespace-nowrap text-sm font-medium text-[#52504A] transition-colors duration-150 hover:text-[#252627] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 rounded-sm sm:inline-flex"
              >
                Sign in
              </Link>
              <Link
                to="/join"
                className="inline-flex min-h-[38px] shrink-0 items-center justify-center whitespace-nowrap rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF7F2]"
              >
                Join Us
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="home-mobile-menu"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-md text-[#252627] transition-colors hover:bg-[#EAE5DB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 md:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="home-mobile-menu"
          aria-label="Mobile navigation"
          className="border-t border-[#D2CBBC] bg-[#FAF7F2] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col divide-y divide-[#E3DDD0]">
            {HOME_NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(link.id);
                  }}
                  className={`flex min-h-[44px] items-center text-[15px] transition-colors ${
                    isActive
                      ? 'font-semibold text-emerald-800'
                      : 'font-medium text-[#3D3C38] hover:text-[#252627]'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
            {!savedUser && (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center text-[15px] font-medium text-[#3D3C38] hover:text-[#252627]"
              >
                Sign in
              </Link>
            )}
            <a
              href="tel:112"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] items-center gap-2 text-[15px] font-semibold text-red-700 hover:text-red-800"
            >
              <PhoneCall className="h-4 w-4" aria-hidden="true" />
              Emergency dispatch (112)
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
