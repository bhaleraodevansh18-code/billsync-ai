import { Link } from 'react-router-dom';
import {
  FileText, Landmark, FileCode2, Truck, LayoutDashboard,
  CreditCard, User, Sparkles, Upload,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const MODULES = [
  {
    icon: Upload,
    title: 'GST Invoice Converter',
    sub: 'EXTRACT PDFS & PHOTOS FAST',
    to: '/converter',
    color: '#FF6B4A',
  },
  {
    icon: Landmark,
    title: 'Bank Statements',
    sub: 'MULTI-LINE NARRATIONS TO EXCEL',
    to: '/bank-statement-pdf-to-excel-india',
    color: '#A78BFA',
  },
  {
    icon: FileCode2,
    title: 'Tally Prime XML',
    sub: 'AUTO-BALANCED VOUCHER IMPORT',
    to: '/pdf-invoice-to-tally-xml',
    color: '#34D399',
  },
  {
    icon: Truck,
    title: 'Transport LR / Bilty',
    sub: 'DIGITIZE LORRY RECEIPTS',
    to: '/transport-lr-bilty-to-excel',
    color: '#FBBF24',
  },
  {
    icon: LayoutDashboard,
    title: 'Analytics Dashboard',
    sub: 'TRACK PAGES & CONVERSIONS',
    to: '/dashboard',
    color: '#60A5FA',
  },
  {
    icon: CreditCard,
    title: 'Plans & UPI Credits',
    sub: 'ZERO-FEE YOUPI-PG BILLING',
    to: '/pricing',
    color: '#FF8A65',
  },
  {
    icon: User,
    title: 'Account & Payments',
    sub: 'VIEW HISTORY & INVOICES',
    to: '/profile',
    color: '#C084FC',
  },
  {
    icon: Sparkles,
    title: 'Sample Sandbox',
    sub: 'TEST WITH GST INVOICE',
    to: '/converter',
    state: { sample: 'gst' },
    color: '#34D399',
  },
];

export default function WorkspaceHub() {
  const { user } = useAuth();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 lg:py-14">
      {/* Studiovity-style centered Hub header */}
      <div className="text-center max-w-2xl mx-auto">
        <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FF8A65] mb-3">
          The GST &amp; Accounting Suite
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#FFF0EB]">
          Welcome to your Accounting Hub
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#a79fbd] leading-relaxed">
          {user?.name ? `Hi ${user.name.split(' ')[0]}, select` : 'Select'} a module below to convert invoices, parse bank statements, or export straight to Tally Prime.
        </p>
      </div>

      {/* Clean Modules Container Card */}
      <section className="mt-8 sm:mt-10 rounded-2xl border border-white/[0.08] bg-[#161224] p-4 sm:p-8 shadow-xl shadow-black/25">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#FFF0EB]">Modules</h2>
            <p className="text-xs text-[#a79fbd] mt-0.5">All tools you use every day.</p>
          </div>
          <Link
            to="/converter"
            className="inline-flex items-center gap-2 text-xs font-semibold text-white px-4 py-2 rounded-lg shadow-lg shadow-[#FF6B4A]/20 transition-all"
            style={{ background: 'linear-gradient(135deg, #FF6B4A 0%, #FF8A65 100%)' }}
          >
            <FileText size={14} />
            <span>New Conversion</span>
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {MODULES.map(({ icon: Icon, title, sub, to, state, color }) => (
            <Link
              key={title}
              to={to}
              state={state}
              className="group rounded-xl border border-white/[0.08] bg-[#120E1E] hover:border-[#FF6B4A]/55 hover:-translate-y-0.5 p-5 transition-all duration-200 flex items-start gap-3.5"
            >
              <span
                className="w-10 h-10 rounded-xl grid place-items-center shrink-0 transition-transform duration-200 group-hover:scale-105"
                style={{ background: `${color}1f`, color }}
              >
                <Icon size={19} />
              </span>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#FFF0EB] group-hover:text-white leading-snug">
                  {title}
                </div>
                <div className="text-[10px] tracking-wider text-[#a79fbd] mt-1 font-medium">
                  {sub}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
