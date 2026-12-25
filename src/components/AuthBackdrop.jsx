import { FileSpreadsheet, FileCode2, ShieldCheck, Receipt } from 'lucide-react';

export default function AuthBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      {/* Subtle dotted grid */}
      <div className="absolute inset-0 bg-dots opacity-80" />

      {/* Drifting ambient aurora orbs */}
      <div
        className="anim-orb-a absolute -top-28 -left-24 w-[420px] h-[420px] rounded-full blur-[120px] opacity-25"
        style={{ background: 'radial-gradient(circle, #ff6d5a 0%, transparent 70%)' }}
      />
      <div
        className="anim-orb-b absolute -bottom-32 -right-24 w-[460px] h-[460px] rounded-full blur-[130px] opacity-25"
        style={{ background: 'radial-gradient(circle, #7c3aed 0%, transparent 70%)' }}
      />
      <div
        className="anim-orb-a absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[300px] rounded-full blur-[140px] opacity-15"
        style={{ background: 'radial-gradient(circle, #ff6d5a 0%, #6d28d9 60%, transparent 100%)', animationDelay: '-4s' }}
      />

      {/* Animated workflow data-flow beams (SVG) */}
      <svg className="absolute inset-0 w-full h-full opacity-35" viewBox="0 0 1440 800" fill="none" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="beamCoral" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ff6d5a" stopOpacity="0" />
            <stop offset="50%" stopColor="#ff6d5a" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#fb923c" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="beamViolet" x1="100%" y1="0%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#a78bfa" stopOpacity="0" />
            <stop offset="50%" stopColor="#a78bfa" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#ff6d5a" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Static subtle tracks */}
        <path d="M -40 220 C 260 220, 320 400, 620 400" stroke="#2c2540" strokeWidth="1.2" />
        <path d="M -40 580 C 260 580, 340 420, 620 420" stroke="#2c2540" strokeWidth="1.2" />
        <path d="M 1480 210 C 1180 210, 1100 400, 820 400" stroke="#2c2540" strokeWidth="1.2" />
        <path d="M 1480 590 C 1160 590, 1080 420, 820 420" stroke="#2c2540" strokeWidth="1.2" />

        {/* Animated light pulses */}
        <path d="M -40 220 C 260 220, 320 400, 620 400" stroke="url(#beamCoral)" strokeWidth="2" strokeLinecap="round" className="anim-pulse-flow" />
        <path d="M -40 580 C 260 580, 340 420, 620 420" stroke="url(#beamViolet)" strokeWidth="2" strokeLinecap="round" className="anim-pulse-flow" style={{ animationDelay: '-2.1s' }} />
        <path d="M 1480 210 C 1180 210, 1100 400, 820 400" stroke="url(#beamViolet)" strokeWidth="2" strokeLinecap="round" className="anim-pulse-flow" style={{ animationDelay: '-1.2s' }} />
        <path d="M 1480 590 C 1160 590, 1080 420, 820 420" stroke="url(#beamCoral)" strokeWidth="2" strokeLinecap="round" className="anim-pulse-flow" style={{ animationDelay: '-3.1s' }} />
      </svg>

      {/* Floating ambient product chips (desktop only) */}
      <div className="hidden xl:flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200/70 bg-surface/65 backdrop-blur-md text-xs text-slate2 absolute top-[22%] left-[9%] animate-float shadow-lg shadow-black/20">
        <Receipt size={14} className="text-brand" />
        <span>GST Invoice → GSTR-2B</span>
      </div>
      <div className="hidden xl:flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200/70 bg-surface/65 backdrop-blur-md text-xs text-slate2 absolute bottom-[22%] left-[11%] animate-float shadow-lg shadow-black/20" style={{ animationDelay: '-1.4s' }}>
        <FileSpreadsheet size={14} className="text-emerald-700" />
        <span>Bank Statement → Excel</span>
      </div>
      <div className="hidden xl:flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200/70 bg-surface/65 backdrop-blur-md text-xs text-slate2 absolute top-[24%] right-[9%] animate-float shadow-lg shadow-black/20" style={{ animationDelay: '-0.7s' }}>
        <FileCode2 size={14} className="text-brand" />
        <span>Tally Prime XML Ready</span>
      </div>
      <div className="hidden xl:flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200/70 bg-surface/65 backdrop-blur-md text-xs text-slate2 absolute bottom-[23%] right-[10%] animate-float shadow-lg shadow-black/20" style={{ animationDelay: '-2.1s' }}>
        <ShieldCheck size={14} className="text-emerald-700" />
        <span>Zero-mismatch math check</span>
      </div>
    </div>
  );
}
