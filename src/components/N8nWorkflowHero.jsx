import { useEffect, useState } from 'react';
import {
  FileText, Landmark, Sparkles, Calculator, FileSpreadsheet, FileCode2, CheckCircle2,
} from 'lucide-react';

const NODES = [
  { id: 'in-pdf', title: 'GST Invoices', sub: 'PDF / WhatsApp JPG', icon: FileText, x: 4, y: 18, color: '#FF6B4A' },
  { id: 'in-bank', title: 'Bank Statements', sub: 'SBI · HDFC · ICICI', icon: Landmark, x: 4, y: 58, color: '#A78BFA' },
  { id: 'ai', title: 'AI OCR Engine', sub: 'Extracts every row', icon: Sparkles, x: 34, y: 38, color: '#FF8A65', core: true },
  { id: 'check', title: 'Auto Validation', sub: 'GSTIN + Tax Math', icon: Calculator, x: 60, y: 38, color: '#34D399' },
  { id: 'out-xlsx', title: 'GSTR-2B Excel', sub: 'Clean .xlsx export', icon: FileSpreadsheet, x: 82, y: 18, color: '#34D399' },
  { id: 'out-xml', title: 'Tally Prime XML', sub: 'Balanced ₹0.00', icon: FileCode2, x: 82, y: 58, color: '#FF6B4A' },
];

export default function N8nWorkflowHero() {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setActiveStep((s) => (s + 1) % 4), 1600);
    return () => clearInterval(t);
  }, []);

  const isActive = (id) => {
    if (activeStep === 0) return id === 'in-pdf' || id === 'in-bank';
    if (activeStep === 1) return id === 'ai';
    if (activeStep === 2) return id === 'check';
    return id === 'out-xlsx' || id === 'out-xml';
  };

  const stepLabels = [
    'Step 1 · Reading uploaded PDFs & bank statements…',
    'Step 2 · AI OCR extracting HSN, GSTIN & line items…',
    'Step 3 · Auto-checking CGST / SGST / IGST math…',
    'Step 4 · Ready: GSTR-2B Excel & Tally Prime XML!',
  ];

  return (
    <div
      className="relative max-w-5xl mx-auto mt-14 rounded-2xl p-[1px] text-left shadow-2xl shadow-black/55"
      style={{
        background: 'linear-gradient(160deg, rgba(255,107,74,0.4) 0%, rgba(255,255,255,0.1) 45%, rgba(124,58,237,0.28) 100%)',
      }}
    >
      <div className="rounded-[15px] bg-[#130F21] overflow-hidden">
        {/* Top n8n-style workflow bar */}
        <div className="px-4 py-2.5 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-400/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-400/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
            <span className="ml-2 font-mono text-[11px] text-[#a79fbd]">billsysncai.in / workflow</span>
          </div>
          <span
            key={activeStep}
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FF6B4A]/15 text-[#FF8A65] border border-[#FF6B4A]/30 text-[11px] font-medium anim-field-in"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B4A] animate-pulse" />
            {stepLabels[activeStep]}
          </span>
        </div>

        {/* Interactive Node Canvas (Desktop) */}
        <div
          className="hidden md:block relative h-[310px] w-full overflow-hidden"
          style={{
            backgroundImage: 'radial-gradient(rgba(167,159,189,0.2) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        >
          {/* Ambient glow behind active node column */}
          <div
            className="pointer-events-none absolute top-1/2 -translate-y-1/2 w-[260px] h-[220px] rounded-full blur-[90px] opacity-25 transition-all duration-700"
            style={{
              left: `${[8, 34, 60, 82][activeStep]}%`,
              background: activeStep >= 2 ? '#34D399' : '#FF6B4A',
            }}
          />

          {/* Flowing SVG Bezier Connectors (n8n style) */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1000 310" preserveAspectRatio="none" fill="none">
            <defs>
              <linearGradient id="flowCoral" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#FF6B4A" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#FF8A65" stopOpacity="0.9" />
              </linearGradient>
              <linearGradient id="flowMint" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#FF8A65" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#34D399" stopOpacity="0.95" />
              </linearGradient>
            </defs>

            {/* Static base tracks */}
            <path d="M 190 88 C 265 88, 265 155, 340 155" stroke="rgba(255,255,255,0.12)" strokeWidth="2" />
            <path d="M 190 215 C 265 215, 265 155, 340 155" stroke="rgba(255,255,255,0.12)" strokeWidth="2" />
            <path d="M 505 155 L 600 155" stroke="rgba(255,255,255,0.12)" strokeWidth="2" />
            <path d="M 760 155 C 790 155, 790 88, 820 88" stroke="rgba(255,255,255,0.12)" strokeWidth="2" />
            <path d="M 760 155 C 790 155, 790 215, 820 215" stroke="rgba(255,255,255,0.12)" strokeWidth="2" />

            {/* Animated flowing dashed signals */}
            <path d="M 190 88 C 265 88, 265 155, 340 155" stroke="url(#flowCoral)" strokeWidth="2.4" strokeDasharray="7 9" className="animate-dash" />
            <path d="M 190 215 C 265 215, 265 155, 340 155" stroke="#A78BFA" strokeWidth="2.4" strokeDasharray="7 9" className="animate-dash" />
            <path d="M 505 155 L 600 155" stroke="url(#flowMint)" strokeWidth="2.6" strokeDasharray="7 9" className="animate-dash" />
            <path d="M 760 155 C 790 155, 790 88, 820 88" stroke="#34D399" strokeWidth="2.4" strokeDasharray="7 9" className="animate-dash" />
            <path d="M 760 155 C 790 155, 790 215, 820 215" stroke="url(#flowCoral)" strokeWidth="2.4" strokeDasharray="7 9" className="animate-dash" />
          </svg>

          {/* Workflow Nodes */}
          {NODES.map((n) => {
            const Icon = n.icon;
            const active = isActive(n.id);
            return (
              <div
                key={n.id}
                style={{ left: `${n.x}%`, top: `${n.y}%` }}
                className={`absolute w-[160px] rounded-xl border p-3 bg-[#1A152B]/95 backdrop-blur-md transition-all duration-300 ${
                  active
                    ? 'border-[#FF6B4A] scale-[1.04] anim-node-ring shadow-xl shadow-[#FF6B4A]/20'
                    : 'border-white/[0.12] hover:border-white/30'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-8 h-8 rounded-lg grid place-items-center shrink-0"
                    style={{ background: `${n.color}22`, color: n.color }}
                  >
                    <Icon size={16} />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#FFF0EB] truncate">{n.title}</div>
                    <div className="text-[10px] text-[#a79fbd] truncate">{n.sub}</div>
                  </div>
                </div>
                <div className="mt-2 pt-1.5 border-t border-white/[0.06] flex items-center justify-between text-[10px]">
                  <span className={active ? 'text-[#FF8A65] font-medium' : 'text-[#a79fbd]/70'}>
                    {active ? 'Processing…' : 'Ready'}
                  </span>
                  <CheckCircle2 size={11} className={active ? 'text-[#FF8A65]' : 'text-emerald-700/70'} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Compact Mobile Stack */}
        <div className="md:hidden p-4 space-y-2.5">
          {NODES.map((n) => {
            const Icon = n.icon;
            const active = isActive(n.id);
            return (
              <div
                key={n.id}
                className={`flex items-center gap-3 rounded-xl border p-3 bg-[#1A152B] ${
                  active ? 'border-[#FF6B4A]' : 'border-white/10'
                }`}
              >
                <span className="w-8 h-8 rounded-lg grid place-items-center shrink-0" style={{ background: `${n.color}22`, color: n.color }}>
                  <Icon size={16} />
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-[#FFF0EB]">{n.title}</div>
                  <div className="text-[11px] text-[#a79fbd]">{n.sub}</div>
                </div>
                <CheckCircle2 size={14} className={active ? 'text-[#FF8A65]' : 'text-emerald-700'} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
