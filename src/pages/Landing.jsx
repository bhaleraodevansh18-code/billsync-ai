import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, CheckCircle2, FileText, Landmark, Truck, ShieldCheck,
  Calculator, FileSpreadsheet, FileCode2, Upload, Sparkles, Download,
  Plus, Minus, Building2, Briefcase, Zap,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo.jsx';
import Reveal from '../components/Reveal.jsx';
import N8nWorkflowHero from '../components/N8nWorkflowHero.jsx';
import RulerScrollbar from '../components/RulerScrollbar.jsx';
import SeoHead from '../components/SeoHead.jsx';
import { plans, faqs, SUPPORT_EMAIL } from '../data/mockData.js';

const MARQUEE_ITEMS = [
  'SBI Statements', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Bank of India',
  'PNB', 'Kotak Mahindra', 'GSTR-2B Excel', 'Tally Prime XML', 'WhatsApp Bill Photos',
  'GST Tax Invoices', 'Transport LR / Bilty', '15-Digit GSTIN Check', 'Auto Math Verification',
];

const FEATURES = [
  {
    icon: FileText,
    title: 'GST Invoice OCR',
    desc: 'Extract invoice numbers, dates, vendor names, GSTIN, HSN codes, taxable values, CGST, SGST, and IGST from PDFs or WhatsApp photos.',
  },
  {
    icon: Landmark,
    title: 'Bank Statement Parser',
    desc: 'Built for SBI, HDFC, ICICI, Axis, BOI, PNB & Kotak. Stitches multi-line UPI/NEFT narrations and verifies running balances row by row.',
  },
  {
    icon: Truck,
    title: 'Transport LR / Bilty',
    desc: 'Digitize lorry receipts including stamped or handwritten copies into clean trip-sheet Excel columns ready for freight billing.',
  },
  {
    icon: Calculator,
    title: 'Auto Math & GSTIN Check',
    desc: 'Every row is validated automatically. Math mismatches turn yellow and invalid 15-character GSTINs get flagged before you file.',
  },
  {
    icon: FileSpreadsheet,
    title: 'GSTR-2B Ready Excel',
    desc: 'One-click formatted .xlsx export structured for effortless GSTR-2B reconciliation inside Microsoft Excel or Google Sheets.',
  },
  {
    icon: FileCode2,
    title: 'Tally Prime XML Import',
    desc: 'Generate pure, balanced Tally Prime purchase, payment, and receipt vouchers — ledgers auto-created on import.',
  },
];

const STEPS = [
  {
    num: '01',
    icon: Upload,
    title: 'Upload PDFs or Bill Photos',
    desc: 'Drag and drop up to 50 GST invoices, scanned receipts, or bank statements at once. No formatting or templates required.',
  },
  {
    num: '02',
    icon: Sparkles,
    title: 'AI Extracts & Auto-Checks',
    desc: 'Review side-by-side against the original document. Yellow highlights catch math errors and red borders catch invalid GSTINs.',
  },
  {
    num: '03',
    icon: Download,
    title: 'Export Excel or Tally XML',
    desc: 'Download GSTR-2B ready Excel spreadsheets or pure Tally Prime XML vouchers balanced to ₹0.00 in a single click.',
  },
];

const AUDIENCES = [
  { icon: Briefcase, title: 'CA Firms & Auditors', desc: 'Process monthly client purchase registers and bank statements 10× faster.' },
  { icon: Building2, title: 'GST Practitioners', desc: 'Eliminate manual data entry errors and reconcile GSTR-2B with confidence.' },
  { icon: Truck, title: 'Transport & Logistics', desc: 'Convert stacks of lorry receipts (bilty) into clean freight billing sheets.' },
  { icon: Zap, title: 'SMB Accounting Teams', desc: 'Go from WhatsApp bill photos to Tally Prime vouchers in under 30 seconds.' },
];

export default function Landing() {
  const [openFaq, setOpenFaq] = useState(0);
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  return (
    <div id="top" className="min-h-screen bg-[#0F0B1A] text-[#FFF0EB] overflow-x-hidden">
      <SeoHead
        title="billsysncai.in — GST Invoice & Bank Statement PDF to Excel / Tally Prime XML"
        description="Convert Indian GST invoice PDFs, WhatsApp bill photos, SBI/HDFC/ICICI bank statements, and transport lorry receipts (LR/bilty) to GSTR-2B ready Excel and Tally Prime XML in 30 seconds."
        keywords="GST invoice to Tally XML, bank statement PDF to Excel India, SBI statement to Excel, HDFC statement to Tally, GSTR-2B Excel converter, transport LR bilty to Excel"
        path="/"
        jsonLd={faqSchema}
      />
      <RulerScrollbar />
      {/* Fixed Marketing Navbar */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-[#0F0B1A]/90 backdrop-blur-xl border-b border-white/[0.08] md:pr-[60px]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
          <Link to="/" className="shrink-0">
            <BrandLogo className="h-6 sm:h-7 w-auto" animate />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm text-[#a79fbd]" aria-label="Marketing">
            <a href="#features" className="hover:text-[#FFF0EB] transition-colors">Features</a>
            <a href="#workflow" className="hover:text-[#FFF0EB] transition-colors">How it works</a>
            <a href="#pricing" className="hover:text-[#FFF0EB] transition-colors">Pricing</a>
            <a href="#faq" className="hover:text-[#FFF0EB] transition-colors">FAQ</a>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <Link
              to="/login"
              className="text-xs sm:text-sm font-medium text-[#FFF0EB] hover:text-[#FF8A65] px-2.5 sm:px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap"
            >
              Log in
            </Link>
            <Link
              to="/signup"
              className="text-xs sm:text-sm font-semibold text-white px-3 sm:px-4 py-2 rounded-lg shadow-lg shadow-[#FF6B4A]/25 hover:shadow-[#FF6B4A]/40 transition-all inline-flex items-center gap-1.5 whitespace-nowrap"
              style={{ background: 'linear-gradient(135deg, #FF6B4A 0%, #FF8A65 100%)' }}
            >
              <span>Sign up free</span>
              <ArrowRight size={14} className="hidden sm:inline" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-28 sm:pt-40 pb-16 px-4 sm:px-6">
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div
            className="absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[420px] rounded-full blur-[140px] opacity-25"
            style={{ background: 'radial-gradient(circle, #FF6B4A 0%, #7C3AED 55%, transparent 75%)' }}
          />
          <div className="absolute inset-0 bg-dots opacity-50" />
        </div>

        <div className="relative max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#FF8A65] bg-[#FF6B4A]/10 border border-[#FF6B4A]/30 rounded-full px-3.5 py-1.5 mb-6">
            <Sparkles size={13} />
            <span>AI Accounting Automation for Indian CAs &amp; GST Teams</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08] text-[#FFF0EB] max-w-4xl mx-auto">
            Stop typing bills.{' '}
            <span className="bg-gradient-to-r from-[#FF6B4A] via-[#FF8A65] to-[#FFD2C2] bg-clip-text text-transparent">
              Convert to Excel &amp; Tally
            </span>{' '}
            in 30 seconds.
          </h1>

          <p className="mt-6 text-base sm:text-lg text-[#a79fbd] max-w-2xl mx-auto leading-relaxed">
            Upload GST invoice PDFs, WhatsApp bill photos, bank statements, or lorry receipts. billsysncai extracts every row, validates tax math, and exports GSTR-2B Excel and pure Tally Prime XML.
          </p>

          <div className="mt-9 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
            <Link
              to="/signup"
              className="text-white font-semibold text-sm px-6 py-3 rounded-xl shadow-lg shadow-[#FF6B4A]/30 hover:shadow-[#FF6B4A]/45 transition-all inline-flex items-center justify-center gap-2"
              style={{ background: 'linear-gradient(135deg, #FF6B4A 0%, #FF8A65 100%)' }}
            >
              <span>Start Free — 10 Pages</span>
              <ArrowRight size={16} />
            </Link>
            <Link
              to="/login"
              className="text-sm font-medium text-[#FFF0EB] border border-white/15 hover:border-[#FF6B4A]/60 bg-white/[0.03] hover:bg-white/[0.06] px-6 py-3 rounded-xl transition-colors text-center"
            >
              Log in to Workspace
            </Link>
          </div>

          <p className="mt-4 text-xs text-[#a79fbd]/80 flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
            <span className="inline-flex items-center gap-1.5"><CheckCircle2 size={13} className="text-emerald-700" /> No credit card needed</span>
            <span className="inline-flex items-center gap-1.5"><ShieldCheck size={13} className="text-emerald-700" /> 24-hour auto-delete privacy</span>
            <span className="inline-flex items-center gap-1.5"><CheckCircle2 size={13} className="text-emerald-700" /> Zero-fee UPI billing</span>
          </p>

          {/* n8n-inspired Interactive Workflow Node Canvas */}
          <N8nWorkflowHero />
        </div>
      </section>

      {/* Infinite Scrolling Marquee (n8n integrations ticker style) */}
      <section className="border-y border-white/[0.07] bg-[#141022]/70 py-4 overflow-hidden" aria-label="Supported banks and formats">
        <div className="anim-marquee">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span
              key={idx}
              className="mx-3 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/[0.08] bg-[#1A152B]/80 text-xs font-medium text-[#FFF0EB]/80 whitespace-nowrap"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B4A]" />
              {item}
            </span>
          ))}
        </div>
      </section>

      {/* Key Metrics Strip */}
      <section className="border-y border-white/[0.07] bg-[#141022]/60 py-10 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            ['~30 sec', 'Average batch conversion'],
            ['15-digit', 'Auto GSTIN validation'],
            ['8+ Banks', 'SBI, HDFC, ICICI, Axis & more'],
            ['24 Hours', 'Automatic file deletion'],
          ].map(([v, l]) => (
            <div key={l}>
              <div className="font-display text-2xl sm:text-3xl font-bold text-[#FFF0EB]">{v}</div>
              <div className="text-xs text-[#a79fbd] mt-1">{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="max-w-6xl mx-auto px-6 py-24">
        <div className="text-center max-w-2xl mx-auto">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#FF8A65] mb-2">Features</div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">Everything you need for GST &amp; Tally automation</h2>
          <p className="text-sm sm:text-base text-[#a79fbd] mt-3">One clean workspace replacing hours of manual typing in Excel and Tally Prime.</p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 mt-14">
          {FEATURES.map(({ icon: Icon, title, desc }, i) => (
            <Reveal key={title} delay={i * 70}>
              <div className="h-full rounded-2xl border border-white/[0.08] bg-[#161224] hover:border-[#FF6B4A]/55 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#FF6B4A]/10 p-6 transition-all duration-300">
                <div className="w-10 h-10 rounded-xl bg-[#FF6B4A]/15 text-[#FF8A65] grid place-items-center mb-4">
                  <Icon size={20} />
                </div>
                <h3 className="font-semibold text-base text-[#FFF0EB]">{title}</h3>
                <p className="text-sm text-[#a79fbd] mt-2 leading-relaxed">{desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 3-Step Workflow */}
      <section id="workflow" className="border-y border-white/[0.07] bg-[#141022]/50 py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#FF8A65] mb-2">Workflow</div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">From messy PDFs to Tally in 3 steps</h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3 mt-14">
            {STEPS.map(({ num, icon: Icon, title, desc }, i) => (
              <Reveal key={num} delay={i * 100}>
                <div className="h-full rounded-2xl border border-white/[0.08] bg-[#0F0B1A] hover:border-[#FF6B4A]/45 hover:-translate-y-1 p-6 transition-all duration-300">
                  <div className="flex items-center justify-between mb-5">
                    <span className="font-mono text-xs font-bold text-[#FF8A65] bg-[#FF6B4A]/10 px-2.5 py-1 rounded-md">
                      STEP {num}
                    </span>
                    <Icon size={18} className="text-[#a79fbd]" />
                  </div>
                  <h3 className="font-semibold text-lg text-[#FFF0EB]">{title}</h3>
                  <p className="text-sm text-[#a79fbd] mt-2 leading-relaxed">{desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Built For */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {AUDIENCES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-xl border border-white/[0.08] bg-[#161224]/70 p-5">
              <Icon size={18} className="text-[#FF6B4A] mb-3" />
              <div className="font-semibold text-sm text-[#FFF0EB]">{title}</div>
              <p className="text-xs text-[#a79fbd] mt-1.5 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing Preview */}
      <section id="pricing" className="max-w-5xl mx-auto px-6 py-20">
        <div className="text-center max-w-2xl mx-auto">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#FF8A65] mb-2">Pricing</div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">Simple pricing. Pay only for what you convert.</h2>
          <p className="text-sm text-[#a79fbd] mt-3">Start with 10 free pages. Upgrade anytime via zero-fee UPI.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-3 mt-12">
          {plans.map((p) => (
            <div
              key={p.name}
              className={`rounded-2xl p-6 flex flex-col border bg-[#161224] ${p.highlight ? 'border-[#FF6B4A] shadow-lg shadow-[#FF6B4A]/10' : 'border-white/[0.08]'}`}
            >
              <div className="flex items-center justify-between h-6">
                <h3 className="font-semibold text-[#FFF0EB]">{p.name}</h3>
                {p.badge && <span className={`text-xs ${p.highlight ? 'text-[#FF8A65] font-medium' : 'text-[#a79fbd]'}`}>{p.badge}</span>}
              </div>
              <div className="mt-4">
                <span className="font-display text-4xl font-bold tabular-nums">{p.price}</span>{' '}
                <span className="text-[#a79fbd] text-sm">{p.suffix}</span>
              </div>
              <ul className="mt-6 space-y-2 text-sm text-[#a79fbd] flex-1">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <CheckCircle2 size={15} className="text-[#FF6B4A] shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/signup"
                className={`mt-8 text-center text-sm font-semibold rounded-xl py-2.5 transition-all ${
                  p.highlight
                    ? 'text-white shadow-lg shadow-[#FF6B4A]/25'
                    : 'border border-white/15 hover:border-[#FF6B4A] text-[#FFF0EB]'
                }`}
                style={p.highlight ? { background: 'linear-gradient(135deg, #FF6B4A 0%, #FF8A65 100%)' } : undefined}
              >
                {p.button}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="max-w-2xl mx-auto px-6 py-16">
        <h2 className="font-display text-2xl font-bold text-center mb-8">Frequently asked questions</h2>
        <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
          {faqs.map((f, i) => (
            <div key={f.q}>
              <button
                onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                aria-expanded={openFaq === i}
                className="w-full flex items-center justify-between gap-4 text-left py-4 text-sm font-medium text-[#FFF0EB]"
              >
                <span>{f.q}</span>
                {openFaq === i ? <Minus size={16} className="shrink-0 text-[#FF8A65]" /> : <Plus size={16} className="shrink-0 text-[#a79fbd]" />}
              </button>
              {openFaq === i && <p className="pb-4 text-sm text-[#a79fbd] leading-relaxed">{f.a}</p>}
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="max-w-5xl mx-auto px-6 py-20">
        <div
          className="rounded-3xl p-8 sm:p-12 text-center border border-[#FF6B4A]/30"
          style={{ background: 'linear-gradient(135deg, rgba(255,107,74,0.16) 0%, rgba(20,16,34,0.95) 55%, rgba(124,58,237,0.16) 100%)' }}
        >
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">Ready to automate your GST &amp; Tally work?</h2>
          <p className="text-sm sm:text-base text-[#a79fbd] mt-3 max-w-xl mx-auto">
            Create your free account in 10 seconds and convert your first 10 pages free.
          </p>
          <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
            <Link
              to="/signup"
              className="text-white font-semibold text-sm px-6 py-3 rounded-xl shadow-lg shadow-[#FF6B4A]/30 inline-flex items-center justify-center gap-2"
              style={{ background: 'linear-gradient(135deg, #FF6B4A 0%, #FF8A65 100%)' }}
            >
              <span>Create Free Account</span>
              <ArrowRight size={15} />
            </Link>
            <Link
              to="/login"
              className="text-sm font-medium text-[#FFF0EB] border border-white/15 hover:border-white/35 px-6 py-3 rounded-xl transition-colors text-center"
            >
              Log in
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.08] py-10 px-6">
        <div className="max-w-6xl mx-auto flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-center sm:justify-between gap-4 text-xs text-[#a79fbd] pb-6 border-b border-white/[0.06]">
            <span className="font-medium text-[#FFF0EB]">Free Converter Tools</span>
            <nav aria-label="SEO tool links" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
              <Link to="/bank-statement-pdf-to-excel-india" className="hover:text-[#FFF0EB]">Bank Statement PDF to Excel</Link>
              <Link to="/sbi-bank-statement-pdf-to-excel" className="hover:text-[#FFF0EB]">SBI Statement to Excel</Link>
              <Link to="/hdfc-bank-statement-pdf-to-excel" className="hover:text-[#FFF0EB]">HDFC Statement to Excel</Link>
              <Link to="/pdf-invoice-to-tally-xml" className="hover:text-[#FFF0EB]">PDF Invoice to Tally XML</Link>
              <Link to="/transport-lr-bilty-to-excel" className="hover:text-[#FFF0EB]">Transport LR to Excel</Link>
              <Link to="/pricing" className="hover:text-[#FFF0EB]">Pricing</Link>
            </nav>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#a79fbd]">
            <BrandLogo className="h-6 w-auto" animate={false} />
            <div className="flex flex-wrap items-center gap-5">
              <a href={`mailto:${SUPPORT_EMAIL}`} className="hover:text-[#FFF0EB]">{SUPPORT_EMAIL}</a>
              <Link to="/login" className="hover:text-[#FFF0EB]">Log in</Link>
              <Link to="/signup" className="hover:text-[#FFF0EB]">Sign up</Link>
            </div>
            <span>© {new Date().getFullYear()} billsysncai. Made in India.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
