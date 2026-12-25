import { Link } from 'react-router-dom';
import { ShieldCheck, CheckCircle2, FileSpreadsheet, FileCode2, TrendingUp } from 'lucide-react';
import BrandLogo from './BrandLogo.jsx';

export default function AuthShell({ mode = 'login', children }) {
  return (
    <div className="min-h-screen w-full bg-[#0C0914] text-[#FFF0EB] flex items-stretch lg:p-4">
      <div className="w-full flex flex-col lg:grid lg:grid-cols-2 lg:rounded-[28px] overflow-hidden lg:border lg:border-white/[0.08] bg-[#14111F] lg:shadow-2xl lg:shadow-black/60">
        {/* LEFT PANE — Dribbble-style Immersive Dark Fintech Showcase (50%) */}
        <div className="hidden lg:flex relative flex-col justify-between p-10 xl:p-14 bg-[#0F0C18] border-r border-white/[0.07] overflow-hidden">
          {/* Subtle ambient mesh gradients */}
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div
              className="anim-orb-a absolute -top-32 -left-24 w-[480px] h-[480px] rounded-full blur-[130px] opacity-30"
              style={{ background: 'radial-gradient(circle, #FF6B4A 0%, transparent 68%)' }}
            />
            <div
              className="anim-orb-b absolute -bottom-36 -right-24 w-[520px] h-[520px] rounded-full blur-[140px] opacity-25"
              style={{ background: 'radial-gradient(circle, #7C3AED 0%, transparent 68%)' }}
            />
            {/* Delicate radial dot texture */}
            <div
              className="absolute inset-0 opacity-35"
              style={{
                backgroundImage: 'radial-gradient(rgba(255,240,235,0.16) 1px, transparent 1px)',
                backgroundSize: '26px 26px',
                maskImage: 'radial-gradient(ellipse at 45% 50%, #000 25%, transparent 80%)',
                WebkitMaskImage: 'radial-gradient(ellipse at 45% 50%, #000 25%, transparent 80%)',
              }}
            />
          </div>

          {/* Top brand header */}
          <div className="relative z-10 flex items-center justify-between">
            <BrandLogo className="h-8 w-auto" animate />
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-3 py-1 rounded-full border border-white/10 bg-white/[0.04] text-[#FFF0EB]/80 backdrop-blur-md">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-700 animate-pulse" />
              GSTR-2B · Tally Prime Ready
            </span>
          </div>

          {/* Center Headline + Glassmorphic Micro-Widgets */}
          <div className="relative z-10 my-auto py-8 max-w-xl">
            <h1 className="font-display text-4xl xl:text-[44px] font-bold tracking-tight leading-[1.12] text-[#FFF0EB]">
              {mode === 'login' ? (
                <>
                  Precision accounting,{' '}
                  <span className="bg-gradient-to-r from-[#FF6B4A] via-[#FF8A65] to-[#FFD2C2] bg-clip-text text-transparent">
                    automated in seconds.
                  </span>
                </>
              ) : (
                <>
                  Stop typing bills.{' '}
                  <span className="bg-gradient-to-r from-[#FF6B4A] via-[#FF8A65] to-[#FFD2C2] bg-clip-text text-transparent">
                    Convert 10 pages free.
                  </span>
                </>
              )}
            </h1>
            <p className="text-[15px] text-[#a79fbd] mt-4 leading-relaxed max-w-md">
              Built for Indian CAs, GST practitioners, and transport firms. Turn PDFs and bill photos into verified GSTR-2B Excel and Tally Prime XML.
            </p>

            {/* Primary Glassmorphic Micro-Widget: Live Reconciliation Card */}
            <div
              className="mt-9 rounded-2xl p-[1px]"
              style={{
                background: 'linear-gradient(145deg, rgba(255,255,255,0.16) 0%, rgba(255,107,74,0.18) 50%, rgba(255,255,255,0.03) 100%)',
              }}
            >
              <div className="rounded-[15px] bg-[#141022]/80 backdrop-blur-xl p-5 shadow-2xl shadow-black/40">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#FFF0EB]">
                    <TrendingUp size={14} className="text-[#FF6B4A]" />
                    <span>Extraction Summary · Live Batch</span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/30 px-2.5 py-0.5 rounded-full">
                    <CheckCircle2 size={11} /> Balanced ₹0.00
                  </span>
                </div>

                {/* Big metric + mini bar sparkline */}
                <div className="flex items-end justify-between gap-6 pb-4 border-b border-white/[0.08]">
                  <div>
                    <div className="text-[11px] text-[#a79fbd] uppercase tracking-wider">Reconciled Total</div>
                    <div className="font-display text-3xl font-bold text-[#FFF0EB] mt-1 tabular-nums">₹1,18,000</div>
                    <div className="text-[11px] text-[#a79fbd] mt-1">
                      Taxable ₹1,00,000 · CGST + SGST ₹18,000
                    </div>
                  </div>
                  <div className="flex items-end gap-1.5 h-12 shrink-0" aria-hidden="true">
                    {[38, 62, 48, 82, 70, 96, 78].map((h, idx) => (
                      <div
                        key={idx}
                        className="w-2.5 rounded-t-sm transition-all"
                        style={{
                          height: `${h}%`,
                          background: idx >= 5 ? 'linear-gradient(180deg, #FF8A65 0%, #FF6B4A 100%)' : 'rgba(255,240,235,0.14)',
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* Clean invoice row */}
                <div className="mt-3.5 grid grid-cols-12 items-center gap-2 text-xs">
                  <div className="col-span-5">
                    <div className="font-medium text-[#FFF0EB] truncate">Shri Ganesh Traders</div>
                    <div className="font-mono text-[10px] text-[#a79fbd]">27AABCU9603R1ZM</div>
                  </div>
                  <div className="col-span-3 font-mono text-[11px] text-[#a79fbd]">
                    INV/0412 · 7214
                  </div>
                  <div className="col-span-4 flex items-center justify-end gap-1.5">
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/[0.05] text-[10px] font-medium text-[#FFF0EB]/85">
                      <FileSpreadsheet size={11} className="text-emerald-700" /> .xlsx
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#FF6B4A]/15 text-[10px] font-medium text-[#FF8A65]">
                      <FileCode2 size={11} /> XML
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom security & compliance strip */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-white/[0.07] text-xs text-[#a79fbd]">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck size={14} className="text-emerald-700 shrink-0" />
              256-bit TLS encrypted · Files auto-deleted after 24h
            </span>
            <span className="text-[#a79fbd]/80">Never used to train AI models</span>
          </div>
        </div>

        {/* RIGHT PANE — Matte High-Contrast Authentication Pane (50%) */}
        <div className="flex-1 flex flex-col justify-center px-6 sm:px-10 py-10 lg:py-12 bg-[#14111F]">
          <div className="w-full max-w-[440px] mx-auto">
            {/* Mobile brand logo */}
            <div className="flex items-center justify-center mb-8 lg:hidden">
              <BrandLogo className="h-8 w-auto" animate />
            </div>

            {/* Segmented Sign in / Create account pill switcher */}
            <div className="grid grid-cols-2 p-1 rounded-xl bg-[#0E0B18] border border-white/[0.08] mb-7">
              <Link
                to="/login"
                className={`text-center py-2 rounded-lg text-xs font-semibold transition-all ${
                  mode === 'login'
                    ? 'bg-[#1D182C] text-[#FFF0EB] border border-white/10 shadow-sm'
                    : 'text-[#a79fbd] hover:text-[#FFF0EB]'
                }`}
              >
                Sign in
              </Link>
              <Link
                to="/signup"
                className={`text-center py-2 rounded-lg text-xs font-semibold transition-all ${
                  mode === 'signup'
                    ? 'bg-[#1D182C] text-[#FFF0EB] border border-white/10 shadow-sm'
                    : 'text-[#a79fbd] hover:text-[#FFF0EB]'
                }`}
              >
                Create account
              </Link>
            </div>

            {children}

            {/* Mobile trust footer */}
            <p className="lg:hidden text-center text-[11px] text-[#a79fbd]/75 mt-6 leading-relaxed">
              256-bit TLS encrypted • Files auto-deleted after 24 hours • Never used to train AI models
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
