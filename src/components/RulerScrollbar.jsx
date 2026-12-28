import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

// Smooth fisheye warp: stretches ruler ticks around `focus` (0..1) while keeping 0→0 and 1→1.
function fisheye(t, focus, strength = 0.72) {
  if (strength <= 0.001) return t;
  const k = 4.2;
  const warp = (x) => {
    const d = x - focus;
    return d / (1 + Math.abs(d) * k);
  };
  const min = warp(0);
  const max = warp(1);
  const warped = (warp(t) - min) / (max - min);
  return t * (1 - strength) + warped * strength;
}

const DEFAULT_SECTIONS = [
  { id: 'top', label: 'OVERVIEW' },
  { id: 'features', label: 'FEATURES' },
  { id: 'workflow', label: 'WORKFLOW' },
  { id: 'pricing', label: 'PRICING' },
  { id: 'faq', label: 'FAQ' },
];

export default function RulerScrollbar({ sections = DEFAULT_SECTIONS }) {
  const railRef = useRef(null);
  const draggingRef = useRef(false);
  const [progress, setProgress] = useState(0);
  const [vpRatio, setVpRatio] = useState(0.2);
  const [hovered, setHovered] = useState(false);
  const [hoverY, setHoverY] = useState(null);
  const [sectionPos, setSectionPos] = useState([]);

  // Add class to hide native scrollbar while this ruler is mounted
  useEffect(() => {
    document.documentElement.classList.add('has-ruler');
    return () => document.documentElement.classList.remove('has-ruler');
  }, []);

  const measure = useCallback(() => {
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    const p = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    setProgress(p);
    setVpRatio(Math.min(1, window.innerHeight / Math.max(1, doc.scrollHeight)));

    const mapped = sections.map((s) => {
      if (s.id === 'top') return { ...s, pos: 0 };
      const el = document.getElementById(s.id);
      if (!el) return null;
      const top = el.getBoundingClientRect().top + window.scrollY;
      return { ...s, pos: Math.min(1, Math.max(0, top / maxScroll)) };
    }).filter(Boolean);
    setSectionPos(mapped);
  }, [sections]);

  useEffect(() => {
    measure();
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    const t = setTimeout(measure, 300);
    return () => {
      window.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
      clearTimeout(t);
    };
  }, [measure]);

  const scrollToRatio = useCallback((ratio) => {
    const clamped = Math.min(1, Math.max(0, ratio));
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({ top: clamped * maxScroll, behavior: draggingRef.current ? 'auto' : 'smooth' });
  }, []);

  const ratioFromEvent = (e) => {
    const rect = railRef.current?.getBoundingClientRect();
    if (!rect) return 0;
    return Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
  };

  const onPointerDown = (e) => {
    draggingRef.current = true;
    railRef.current?.setPointerCapture?.(e.pointerId);
    scrollToRatio(ratioFromEvent(e));
  };

  const onPointerMove = (e) => {
    const r = ratioFromEvent(e);
    setHoverY(r);
    if (draggingRef.current) scrollToRatio(r);
  };

  const onPointerUp = (e) => {
    draggingRef.current = false;
    railRef.current?.releasePointerCapture?.(e.pointerId);
  };

  const ticks = useMemo(() => Array.from({ length: 101 }, (_, i) => i), []);
  const strength = hovered ? 0 : 0.72;
  const pctLabel = String(Math.round(progress * 100)).padStart(3, '0') + '%';
  const indicatorY = fisheye(progress, progress, strength) * 100;

  // Viewport slice for the hover minimap thumb band
  const thumbTop = progress * (1 - vpRatio) * 100;
  const thumbHeight = Math.max(4, vpRatio * 100);

  return (
    <>
      {/* Fixed section jump links overlay just left of the ruler ticks (hidden on small screens) */}
      <div
        className={`hidden md:block pointer-events-none fixed inset-y-0 right-[62px] z-40 w-36 transition-opacity duration-200 ${
          hovered ? 'opacity-100' : 'opacity-65'
        }`}
      >
        {sectionPos.map((s) => {
          const y = fisheye(s.pos, progress, strength) * 100;
          const isActive =
            s.pos <= progress + 0.03 &&
            (sectionPos.findIndex((x) => x.id === s.id) === sectionPos.length - 1 ||
              sectionPos[sectionPos.findIndex((x) => x.id === s.id) + 1].pos > progress + 0.03);

          return (
            <button
              key={s.id}
              type="button"
              onClick={() => scrollToRatio(s.pos)}
              onMouseEnter={() => setHovered(true)}
              style={{ top: `${Math.min(96, Math.max(2.5, y))}%` }}
              className={`pointer-events-auto absolute right-0 -translate-y-1/2 font-mono text-[10px] tracking-[0.12em] uppercase px-1.5 py-0.5 transition-all duration-300 cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'text-[#FFF0EB] font-semibold'
                  : hovered
                    ? 'text-[#FFF0EB]/75 hover:text-[#FF8A65]'
                    : 'text-[#a79fbd]/45 hover:text-[#FFF0EB]'
              }`}
            >
              {s.label}
            </button>
          );
        })}
      </div>

      {/* Sharp 60px Architectural Drafting-Ruler Scrollbar Rail */}
      <div
        ref={railRef}
        role="scrollbar"
        aria-label="Page position"
        aria-orientation="vertical"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => { setHovered(false); setHoverY(null); draggingRef.current = false; }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        className="hidden md:block fixed top-0 right-0 bottom-0 w-[60px] z-40 cursor-crosshair select-none overflow-hidden bg-transparent"
      >
        {/* Translucent sharp (0px radius) viewport thumb band shown on hover */}
        <div
          className={`pointer-events-none absolute left-0 right-0 border-y border-[#FFF0EB]/25 bg-[#FFF0EB]/[0.06] transition-opacity duration-200 ${
            hovered ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ top: `${thumbTop}%`, height: `${thumbHeight}%` }}
        />

        {/* 0–100 Ruler Ticks (major every 5%, minor every 1%) */}
        {ticks.map((i) => {
          const t = i / 100;
          const y = fisheye(t, progress, strength) * 100;
          const isMajor = i % 5 === 0;
          const dist = Math.abs(t - progress);
          const showNum = isMajor && (hovered || dist < 0.14);

          return (
            <div
              key={i}
              style={{ top: `${y}%` }}
              className="pointer-events-none absolute right-0 flex items-center gap-1.5 -translate-y-1/2 transition-[top] duration-300 ease-out"
            >
              {showNum && (
                <span
                  className={`font-mono text-[9px] tabular-nums leading-none transition-colors ${
                    hovered ? 'text-[#a79fbd]/80' : 'text-[#a79fbd]/55'
                  }`}
                >
                  {i}
                </span>
              )}
              <span
                className={`block h-[1px] ${
                  isMajor
                    ? hovered
                      ? 'w-[18px] bg-[#FFF0EB]/55'
                      : 'w-[16px] bg-[#FFF0EB]/40'
                    : 'w-[8px] bg-[#FFF0EB]/18'
                }`}
              />
            </div>
          );
        })}

        {/* Hover pointer crosshair hairline */}
        {hovered && hoverY != null && (
          <div
            style={{ top: `${hoverY * 100}%` }}
            className="pointer-events-none absolute right-0 w-[34px] h-[1.5px] bg-[#FFF0EB] -translate-y-1/2"
          />
        )}

        {/* Active Scroll Position Accent Line + 3-digit Monospace % Readout */}
        <div
          style={{ top: `${indicatorY}%` }}
          className="pointer-events-none absolute right-0 flex flex-col items-end -translate-y-[1px] transition-[top] duration-150 ease-out"
        >
          <span className="block w-[48px] h-[2px] bg-[#FF6B4A] shadow-[0_0_8px_rgba(255,107,74,0.75)]" />
          <span className="font-mono text-[10px] font-semibold tracking-wider text-[#FF8A65] mt-1 pr-1 tabular-nums leading-none">
            {pctLabel}
          </span>
        </div>
      </div>
    </>
  );
}
