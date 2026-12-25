import { useId } from 'react';

export function SyncLogoMark({ size = 32, animate = true }) {
  const uid = useId().replace(/:/g, '');
  const gradId = `sync-coral-${uid}`;

  return (
    <span
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {/* Pulsing warm coral glow behind icon (SVG SMIL so it always runs smoothly) */}
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        className="pointer-events-none absolute inset-[-22%] overflow-visible"
        style={{ width: size * 1.44, height: size * 1.44 }}
      >
        <defs>
          <radialGradient id={`glow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FF6B4A" stopOpacity="0.7" />
            <stop offset="55%" stopColor="#FF8A65" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#FF6B4A" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="32" cy="32" r="28" fill={`url(#glow-${uid})`}>
          {animate && (
            <>
              <animate
                attributeName="r"
                values="23;31;23"
                dur="2.8s"
                repeatCount="indefinite"
              />
              <animate
                attributeName="opacity"
                values="0.45;0.95;0.45"
                dur="2.8s"
                repeatCount="indefinite"
              />
            </>
          )}
        </circle>
      </svg>

      {/* Minimalist interlocking coral-orange & peach-white S-sync loops (continuous 360° sync) */}
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative"
        style={{ willChange: 'transform' }}
      >
        <defs>
          <linearGradient id={gradId} x1="10" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF6B4A" />
            <stop offset="100%" stopColor="#FF8A65" />
          </linearGradient>
        </defs>

        <g transform="rotate(0 32 32)">
          {animate && (
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="0 32 32"
              to="360 32 32"
              dur="4.5s"
              repeatCount="indefinite"
            />
          )}

          {/* Upper-left coral-orange loop */}
          <path
            d="M 46 21 C 42 12.5 32 9 23.5 12.5 C 14.5 16.2 10.5 26 14 35 C 16.2 40.5 21 44.5 26.8 46 L 34 39 C 28 38.5 23 34.5 22 28.5 C 21 22.8 25 18.2 30.8 18.2 C 34.2 18.2 37.2 19.8 39 22.5 Z"
            fill={`url(#${gradId})`}
          />

          {/* Lower-right peach-white interlocking loop */}
          <path
            d="M 18 43 C 22 51.5 32 55 40.5 51.5 C 49.5 47.8 53.5 38 50 29 C 47.8 23.5 43 19.5 37.2 18 L 30 25 C 36 25.5 41 29.5 42 35.5 C 43 41.2 39 45.8 33.2 45.8 C 29.8 45.8 26.8 44.2 25 41.5 Z"
            fill="#FFF0EB"
          />

          {/* Crisp interlocking bridge cap for seamless S-sync overlap */}
          <path
            d="M 25.5 24.5 C 28.2 20.5 33.5 19.2 38 21.5 L 33.5 27.5 C 31.2 26.2 28.5 26.4 26.6 28 Z"
            fill={`url(#${gradId})`}
          />
        </g>
      </svg>
    </span>
  );
}

export default function BrandLogo({ className = 'h-7 w-auto', animate = true }) {
  const isLg = className.includes('h-9');
  const isMd = className.includes('h-8');
  const iconSize = isLg ? 38 : isMd ? 32 : 28;
  const sizeCls = isLg ? 'text-[30px]' : isMd ? 'text-[25px]' : 'text-[21px]';

  return (
    <span className="inline-flex items-center gap-2.5 select-none leading-none" role="img" aria-label="billsysncai.in">
      <SyncLogoMark size={iconSize} animate={animate} />
      <span className={`font-display font-bold tracking-tight ${sizeCls} whitespace-nowrap`}>
        <span className="text-[#FFF0EB]">billsysncai</span>
        <span className="bg-gradient-to-r from-[#FF6B4A] to-[#FF8A65] bg-clip-text text-transparent">.in</span>
      </span>
    </span>
  );
}
