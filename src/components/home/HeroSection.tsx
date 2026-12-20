import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight } from 'lucide-react';
import { MOCK_FACILITIES } from '../../lib/mockFacilities';
import { getRoleHomePath, type User } from '../../lib/store';

interface HeroSectionProps {
  savedUser: User | null;
  onContinueAsGuest: () => void;
}

const HEADLINE_LINES = ['Your health is', 'our priority'] as const;

const prefersReduced = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const countAt = (target: number, t: number) => {
  const k = Math.min(Math.max(t, 0), 1);
  return Math.round(target * (1 - Math.pow(1 - k, 3)));
};

export function HeroSection({
  savedUser,
  onContinueAsGuest,
}: HeroSectionProps) {
  const rootRef = useRef<HTMLElement | null>(null);
  const parallaxRef = useRef<HTMLDivElement | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const stats = useMemo(() => {
    const totalFacilities = MOCK_FACILITIES.length;
    const totalStaffedBeds = MOCK_FACILITIES.reduce((sum, f) => sum + f.beds.staffed, 0);
    const acceptingCount = MOCK_FACILITIES.filter((f) => f.acceptingPatients).length;
    return [
      { value: totalFacilities, label: 'facilities' },
      { value: totalStaffedBeds, label: 'staffed beds' },
      { value: acceptingCount, label: 'accepting now' },
    ];
  }, []);

  const [counts, setCounts] = useState(() =>
    stats.map((st) => (prefersReduced() ? st.value : 0)),
  );

  // Smooth ease-out cubic count-up synced right after the headline finishes rising
  useEffect(() => {
    if (prefersReduced()) {
      setCounts(stats.map((st) => st.value));
      return;
    }

    let raf = 0;
    const t0 = performance.now() + 650;
    const duration = 1800;

    const tick = (now: number) => {
      const t = (now - t0) / duration;
      setCounts(stats.map((st) => countAt(st.value, t)));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [stats]);

  // Subtle eased pointer & scroll parallax on desktop portrait (bounded so right edge stays seamless)
  useEffect(() => {
    const root = rootRef.current;
    const layer = parallaxRef.current;
    if (!root || !layer || prefersReduced()) return;

    let raf = 0;
    let visible = true;
    let last = performance.now();
    const target = { x: 0, y: 0 };
    const cur = { x: 0, y: 0, scroll: 0 };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = root.getBoundingClientRect();
      target.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      target.y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
    };

    const onLeave = () => {
      target.x = 0;
      target.y = 0;
    };

    const frame = (now: number) => {
      const dt = Math.min(now - last, 64);
      last = now;
      const r = root.getBoundingClientRect();
      const scrollTarget = Math.max(0, Math.min(1, -r.top / Math.max(r.height, 1)));
      const ease = 1 - Math.pow(1 - 0.06, dt / 16.67);

      cur.x += (target.x - cur.x) * ease;
      cur.y += (target.y - cur.y) * ease;
      cur.scroll += (scrollTarget - cur.scroll) * ease;

      const driftX = Math.sin(now / 3200) * 2.5;
      const x = -cur.x * 6 + driftX;
      const y = -cur.y * 2.5 + cur.scroll * 6;
      layer.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;

      if (visible && !document.hidden) {
        raf = requestAnimationFrame(frame);
      } else {
        raf = 0;
      }
    };

    const wake = () => {
      if (!raf && visible && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    const io = new IntersectionObserver((entries) => {
      visible = Boolean(entries[0]?.isIntersecting);
      wake();
    });
    io.observe(root);

    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerleave', onLeave);
    document.addEventListener('visibilitychange', wake);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', wake);
    };
  }, []);

  let wordIndex = 0;
  const lines = HEADLINE_LINES.map((line) => line.split(/(?<= )/));
  const totalWords = lines.reduce((sum, l) => sum + l.length, 0);
  const afterWordsMs = 140 + totalWords * 110;

  return (
    <section
      ref={rootRef}
      aria-label="Your health is our priority"
      className="relative w-full overflow-hidden border-b border-[#D2CBBC] bg-[#F5F1E9] lg:h-[500px] xl:h-[560px] 2xl:h-[600px]"
    >
      {/* Desktop full-bleed right-anchored image: mix-blend-multiply dissolves white seamlessly into Zen Linen */}
      {!heroImgFailed && (
        <div
          ref={parallaxRef}
          aria-hidden="true"
          className="pointer-events-none hidden select-none will-change-transform lg:block lg:absolute lg:bottom-[-8px] lg:right-[-14px] lg:top-[-6px] lg:[mask-image:linear-gradient(to_right,transparent_0%,black_32%)]"
        >
          <img
            src="/assets/aistudio/image_71e2eed8.png"
            alt=""
            onError={() => setHeroImgFailed(true)}
            className="cm-hero-ink block h-full w-auto max-w-none object-contain object-right-bottom mix-blend-multiply"
          />
        </div>
      )}

      {/* Subtle warm linen radial wash behind copy column */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block lg:absolute lg:inset-y-0 lg:left-0 lg:w-[46%] lg:bg-[radial-gradient(ellipse_at_22%_45%,rgba(198,190,176,0.22),transparent_72%)]"
      />

      {/* Content stays locked to the 1200px page grid */}
      <div className="relative z-10 mx-auto flex h-full max-w-[1200px] items-center px-4 sm:px-6 lg:px-8">
        <div className="w-full pt-12 pb-6 sm:pt-14 lg:max-w-[530px] lg:py-0">
          <p
            className="cm-hero-reveal inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-emerald-700"
            style={{ animationDelay: '60ms' }}
          >
            <span aria-hidden="true" className="h-px w-6 bg-emerald-600" />
            Open source · Government-ready
          </p>

          <h1
            className="mt-5 font-serif font-bold tracking-[-0.025em] text-[#252627]"
            style={{
              fontSize: 'clamp(2.65rem, 4.9vw, 4.3rem)',
              lineHeight: 1.05,
            }}
          >
            {lines.map((line, lineIdx) => (
              <span key={lineIdx} className="cm-word-line">
                {line.map((word) => {
                  const delayMs = 140 + wordIndex++ * 110;
                  return (
                    <span
                      key={`${lineIdx}-${word}-${delayMs}`}
                      className="cm-word"
                      style={{ animationDelay: `${delayMs}ms` }}
                    >
                      {word}
                    </span>
                  );
                })}
              </span>
            ))}
          </h1>

          {/* Editorial inline count-up stats line */}
          <p
            className="cm-hero-reveal mt-5 text-[1.05rem] leading-relaxed text-[#252627] sm:text-[1.15rem]"
            style={{ animationDelay: `${afterWordsMs}ms` }}
          >
            {stats.map((st, idx) => (
              <span key={st.label}>
                <span className="inline-grid font-mono font-semibold tabular-nums text-emerald-700">
                  <span className="invisible col-start-1 row-start-1" aria-hidden="true">
                    {st.value.toLocaleString('en-US')}
                  </span>
                  <span className="col-start-1 row-start-1 justify-self-start">
                    {(counts[idx] ?? st.value).toLocaleString('en-US')}
                  </span>
                </span>{' '}
                {st.label}
                {idx < stats.length - 1 ? ', ' : '.'}
              </span>
            ))}
          </p>

          <p
            className="cm-hero-reveal mt-2.5 max-w-md text-base leading-relaxed text-[#52504A] sm:text-[1.0625rem]"
            style={{ animationDelay: `${afterWordsMs + 140}ms` }}
          >
            Connected emergency care — matched to the right staffed hospital, not just the nearest.
          </p>

          <div
            className="cm-hero-reveal mt-7 flex flex-col gap-3 sm:flex-row sm:items-center"
            style={{ animationDelay: `${afterWordsMs + 260}ms` }}
          >
            {savedUser ? (
              <Link
                to={getRoleHomePath(savedUser.role)}
                className="group inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-emerald-700 px-7 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F1E9] sm:text-base"
              >
                Continue to dashboard
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            ) : (
              <Link
                to="/join"
                className="group inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-emerald-700 px-7 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F1E9] sm:text-base"
              >
                Join Us
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            )}

            <button
              type="button"
              onClick={onContinueAsGuest}
              className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-red-600 px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F1E9] sm:text-base"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              Emergency SOS (Guest)
            </button>
          </div>

          {/* Quiet dotted rule + live dataset metadata line anchoring the hero column */}
          <p
            className="cm-hero-reveal mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 border-t-2 border-dotted border-[#CFC7B8] pt-4 text-xs font-medium text-[#5C5549]"
            style={{ animationDelay: `${afterWordsMs + 380}ms` }}
          >
            <span>Illustrative regional dataset · Bengaluru</span>
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
            <span>Works on SMS &amp; voice</span>
          </p>
        </div>
      </div>

      {/* Mobile & Tablet: clean full-width portrait blended into Zen Linen with top feathering */}
      {!heroImgFailed && (
        <div className="cm-hero-image-reveal relative mt-2 w-full overflow-hidden lg:hidden">
          <div className="aspect-[5/4] w-full sm:aspect-[16/9]">
            <img
              src="/assets/aistudio/image_71e2eed8.png"
              alt="Smiling doctor in white coat with stethoscope standing in a bright hospital corridor"
              onError={() => setHeroImgFailed(true)}
              className="h-full w-full object-cover object-[88%_14%] mix-blend-multiply sm:object-[80%_14%]"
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
