export default function BrandLogo({ className = 'h-7 w-auto', animate = true }) {
  // Map height utility classes (h-7, h-8, h-9) to clean bold cursive text sizing
  const sizeCls = className.includes('h-9')
    ? 'text-4xl'
    : className.includes('h-8')
      ? 'text-[32px]'
      : 'text-[28px]';

  return (
    <span
      className="relative inline-flex items-center select-none leading-none py-1 pr-1"
      role="img"
      aria-label="Billsysncai.in"
    >
      {/* Faint ghost baseline so layout width stays locked while writing */}
      <span className={`logo-cursive ${sizeCls} opacity-15 tracking-normal pointer-events-none`}>
        <span className="text-[#F4F1FF]">Billsysncai</span>
        <span className="text-[#FF6D5A]">.in</span>
      </span>

      {/* Animated bold cursive layer writing smoothly from B → .in */}
      <span
        aria-hidden="true"
        className={`logo-cursive ${sizeCls} absolute left-0 top-1/2 -translate-y-1/2 whitespace-nowrap tracking-normal ${animate ? 'logo-cursive-write' : ''}`}
      >
        <span className="text-[#F4F1FF]">Billsysncai</span>
        <span className={`text-[#FF6D5A] ${animate ? 'logo-tld-glow' : ''}`}>.in</span>
      </span>

      {/* Glowing coral pen-tip spark gliding from B to .in */}
      {animate && (
        <span
          aria-hidden="true"
          className="logo-cursive-pen pointer-events-none absolute top-1/2 w-2 h-2 rounded-full bg-brand"
          style={{ boxShadow: '0 0 10px 3px rgba(255, 109, 90, 0.85)' }}
        />
      )}
    </span>
  );
}
