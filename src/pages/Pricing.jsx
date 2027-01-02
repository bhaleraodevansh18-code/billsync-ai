import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Plus, Minus, Loader2, ShieldCheck, X, Copy, Check,
  AlertCircle, Smartphone, QrCode, ArrowRight, CheckCircle2,
} from 'lucide-react';
import { plans, faqs } from '../data/mockData.js';
import { createPaymentOrder, getPaymentStatus, submitPaymentUtr } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import SeoHead from '../components/SeoHead.jsx';

const PLAN_IDS = {
  'Free Trial': 'free',
  'Credit Pack': 'credit-pack',
  'CA / Office Pro': 'pro',
};

const PAY_METHODS = [
  { id: 'qr', name: 'UPI QR', desc: 'Scan with any UPI app', accent: '#FF6B4A' },
  { id: 'gpay', name: 'Google Pay', desc: 'Instant UPI intent', accent: '#4285F4' },
  { id: 'phonepe', name: 'PhonePe', desc: 'Instant UPI intent', accent: '#8B5CF6' },
  { id: 'paytm', name: 'Paytm', desc: 'Instant UPI intent', accent: '#06B6D4' },
];

export default function Pricing() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(0);
  const [busyPlan, setBusyPlan] = useState(null);
  const [error, setError] = useState('');
  const [modalOrder, setModalOrder] = useState(null);
  const [payMethod, setPayMethod] = useState('qr');
  const [utr, setUtr] = useState('');
  const [copied, setCopied] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [checking, setChecking] = useState(false);
  const [statusNote, setStatusNote] = useState(null);

  const handlePlanClick = async (p) => {
    const planId = PLAN_IDS[p.name];
    if (!planId || planId === 'free') {
      navigate(p.to || '/converter');
      return;
    }
    if (!user) {
      navigate('/login', { state: { from: '/pricing' } });
      return;
    }

    setError('');
    setStatusNote(null);
    setUtr('');
    setPayMethod('qr');
    setBusyPlan(planId);
    try {
      const order = await createPaymentOrder(planId);
      if (order.mode === 'youpi-redirect' && order.checkoutUrl) {
        window.location.href = order.checkoutUrl;
        return;
      }
      setModalOrder(order);
    } catch (err) {
      setError(err.message || 'Could not start YouPI-PG checkout.');
    } finally {
      setBusyPlan(null);
    }
  };

  const copyText = (val, kind) => {
    if (!val) return;
    navigator.clipboard?.writeText(val).catch(() => {});
    if (kind === 'upi') {
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 1800);
    } else {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handlePayNow = () => {
    const selected = PAY_METHODS.find((m) => m.id === payMethod);
    if (modalOrder?.upiUri) {
      window.location.href = modalOrder.upiUri;
      setStatusNote({
        type: 'info',
        text: `Opening ${selected?.name || 'UPI app'}… after paying ₹${modalOrder.amount}, enter your UTR reference below and click Verify.`,
      });
    } else {
      setStatusNote({
        type: 'warn',
        text: `Add your Merchant UPI ID (YOUPI_UPI_ID) in backend .env to launch ${selected?.name || 'UPI'} payment links & live QR codes.`,
      });
    }
  };

  const verifyOrSubmit = async () => {
    if (!modalOrder?.orderId) return;
    setChecking(true);
    setStatusNote(null);
    try {
      const selectedName = PAY_METHODS.find((m) => m.id === payMethod)?.name || 'UPI';
      if (utr.trim()) {
        const res = await submitPaymentUtr(modalOrder.orderId, utr.trim(), selectedName);
        if (res.status === 'Paid') {
          setModalOrder(null);
          navigate('/dashboard');
          return;
        }
        setStatusNote({ type: 'ok', text: res.message });
      } else {
        const s = await getPaymentStatus(modalOrder.orderId);
        if (s.status === 'Paid') {
          setModalOrder(null);
          navigate('/dashboard');
          return;
        }
        setStatusNote({
          type: 'warn',
          text: `Status: ${s.status}. Enter your 12-digit UTR number after paying so we can confirm your order faster.`,
        });
      }
    } catch (err) {
      setStatusNote({ type: 'err', text: err.message || 'Could not verify payment status.' });
    } finally {
      setChecking(false);
    }
  };

  const activeMethod = PAY_METHODS.find((m) => m.id === payMethod) || PAY_METHODS[0];
  const qrUrl = modalOrder?.upiUri
    ? `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(modalOrder.upiUri)}`
    : null;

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
    <div className="max-w-5xl mx-auto px-6 pt-20 pb-12">
      <SeoHead
        title="Pricing — Pay Only for What You Convert | billsysncai.in"
        description="Start with 10 free pages. Credit Pack ₹199 (200 pages, never expire) or CA / Office Pro ₹499/month (1,200 pages). Instant UPI activation with GST invoice."
        keywords="GST invoice converter pricing India, Tally XML converter cost, bank statement PDF to Excel price, CA OCR pricing"
        path="/pricing"
        jsonLd={faqSchema}
      />
      <div className="text-center">
        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-brand bg-brand/10 border border-brand/30 rounded-full px-3 py-1 mb-4">
          <ShieldCheck size={14} />
          Zero-Fee UPI Payments · Powered by YouPI-PG
        </div>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">Simple Pricing. Pay Only for What You Convert.</h1>
        <p className="mt-4 text-slate2">Start with 10 free pages. No credit card required.</p>
      </div>

      {error && (
        <div role="alert" className="max-w-xl mx-auto mt-8 flex items-center gap-2.5 rounded-xl bg-danger border border-red-400/30 px-4 py-3 text-sm text-red-300">
          <AlertCircle size={16} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-3 mt-12">
        {plans.map((p, i) => {
          const planId = PLAN_IDS[p.name];
          const isPaid = planId && planId !== 'free';
          const isBusy = busyPlan === planId;
          return (
            <div
              key={p.name}
              style={{ animationDelay: `${i * 120}ms` }}
              className={`animate-fadeUp hover:-translate-y-1 transition-transform rounded-xl p-6 flex flex-col border bg-surface ${p.highlight ? 'border-brand' : 'border-slate-200'}`}
            >
              <div className="flex items-center justify-between h-6">
                <h3 className="font-medium">{p.name}</h3>
                {p.badge && <span className={`text-xs ${p.highlight ? 'text-brand font-medium' : 'text-slate2'}`}>{p.badge}</span>}
              </div>
              <div className="mt-4">
                <span className="text-4xl font-semibold tabular-nums">{p.price}</span>{' '}
                <span className="text-slate2 text-sm">{p.suffix}</span>
              </div>
              <ul className="mt-6 space-y-2 text-sm text-slate2 flex-1">
                {p.features.map((f) => <li key={f}>{f}</li>)}
              </ul>

              {isPaid ? (
                <button
                  type="button"
                  disabled={Boolean(busyPlan)}
                  onClick={() => handlePlanClick(p)}
                  className={`mt-8 text-center text-sm font-medium rounded-lg py-2.5 inline-flex items-center justify-center gap-2 disabled:opacity-60 transition-colors ${
                    p.highlight ? 'bg-brand hover:bg-brand-dark text-white' : 'border border-slate-300 hover:border-brand'
                  }`}
                >
                  {isBusy && <Loader2 size={15} className="animate-spin" />}
                  {isBusy ? 'Starting UPI checkout…' : p.button}
                </button>
              ) : (
                <Link
                  to={p.to}
                  className="mt-8 text-center text-sm font-medium rounded-lg py-2.5 border border-slate-300 hover:border-brand transition-colors"
                >
                  {p.button}
                </Link>
              )}
            </div>
          );
        })}
      </div>

      <p className="mt-10 text-center text-sm text-slate2">
        Instant activation via Google Pay, PhonePe, Paytm, BHIM &amp; any UPI app using zero-fee YouPI-PG (GST invoice provided).
      </p>

      <section className="max-w-2xl mx-auto mt-24">
        <h2 className="text-xl font-semibold mb-4">FAQ</h2>
        <div className="divide-y divide-slate-100 border-y border-slate-100">
          {faqs.map((f, i) => (
            <div key={f.q}>
              <button
                onClick={() => setOpen(open === i ? -1 : i)}
                aria-expanded={open === i}
                className="w-full flex items-center justify-between gap-4 text-left py-4 text-sm font-medium"
              >
                {f.q}
                {open === i ? <Minus size={16} className="shrink-0 text-slate2" /> : <Plus size={16} className="shrink-0 text-slate2" />}
              </button>
              {open === i && <p className="pb-4 text-sm text-slate2">{f.a}</p>}
            </div>
          ))}
        </div>
      </section>

      {/* Clean 2-Column UPI Checkout Modal */}
      {modalOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md grid place-items-center p-4"
          onClick={() => setModalOrder(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="UPI Checkout"
            className="relative w-full max-w-[780px] max-h-[92vh] overflow-y-auto rounded-2xl border border-white/12 bg-[#161224] shadow-[0_32px_80px_rgba(0,0,0,0.65)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              type="button"
              onClick={() => setModalOrder(null)}
              aria-label="Close"
              className="absolute top-4 right-4 z-10 p-2 rounded-lg text-[#a79fbd] hover:text-[#FFF0EB] hover:bg-white/[0.06] transition-colors"
            >
              <X size={18} />
            </button>

            <div className="grid md:grid-cols-[1fr_1.05fr]">
              {/* Left column: Summary & payment method */}
              <div className="p-6 md:p-7 bg-[#110D1D] border-b md:border-b-0 md:border-r border-white/[0.08] flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-[#FF6B4A]/30 bg-[#FF6B4A]/10 px-2.5 py-1 text-[10px] font-semibold text-[#FF8A65] uppercase tracking-wider">
                    <ShieldCheck size={12} />
                    <span>Zero-Fee UPI Checkout</span>
                  </div>
                  <h3 className="text-xl font-semibold text-[#FFF0EB] mt-3 pr-8 md:pr-0">
                    {modalOrder.planName}
                  </h3>
                  <p className="text-xs text-[#a79fbd] mt-1">
                    Instant credit activation after UTR verification.
                  </p>

                  {/* Hero amount */}
                  <div className="mt-5 rounded-xl border border-white/[0.08] bg-[#181426] p-4">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-xs font-medium text-[#a79fbd]">Amount Payable</span>
                      <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-bold tabular-nums tracking-tight text-[#FFF0EB]">
                          ₹{modalOrder.amount}
                        </span>
                        <span className="text-[11px] text-[#a79fbd]">INR</span>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-white/[0.07] space-y-2.5 text-xs">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[#a79fbd] shrink-0">Order ID</span>
                        <button
                          type="button"
                          onClick={() => copyText(modalOrder.orderId, 'order')}
                          className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#FFF0EB] hover:text-[#FF8A65] transition-colors truncate"
                          title="Copy Order ID"
                        >
                          <span className="truncate">{modalOrder.orderId}</span>
                          {copied ? <Check size={13} className="text-emerald-400 shrink-0" /> : <Copy size={13} className="text-[#a79fbd] shrink-0" />}
                        </button>
                      </div>

                      {modalOrder.upiId && (
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-[#a79fbd] shrink-0">UPI ID</span>
                          <button
                            type="button"
                            onClick={() => copyText(modalOrder.upiId, 'upi')}
                            className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#FFF0EB] hover:text-[#FF8A65] transition-colors truncate"
                            title="Copy UPI ID"
                          >
                            <span className="truncate">{modalOrder.upiId}</span>
                            {copiedUpi ? <Check size={13} className="text-emerald-400 shrink-0" /> : <Copy size={13} className="text-[#a79fbd] shrink-0" />}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Payment Method Selector */}
                  <div className="mt-5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#a79fbd] mb-2.5">
                      Choose Payment App
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {PAY_METHODS.map((m) => {
                        const selected = payMethod === m.id;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => { setPayMethod(m.id); setStatusNote(null); }}
                            className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all ${
                              selected
                                ? 'border-[#FF6B4A] bg-[#FF6B4A]/12 shadow-sm shadow-[#FF6B4A]/15'
                                : 'border-white/[0.08] bg-[#181426] hover:border-white/20'
                            }`}
                          >
                            <span
                              className="w-8 h-8 rounded-lg grid place-items-center shrink-0"
                              style={{ background: `${m.accent}24`, color: m.accent }}
                            >
                              {m.id === 'qr' ? <QrCode size={15} /> : <Smartphone size={15} />}
                            </span>
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-[#FFF0EB] truncate">{m.name}</div>
                              <div className="text-[10px] text-[#a79fbd] truncate">{m.desc}</div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-white/[0.07] flex items-center gap-2 text-[11px] text-[#a79fbd]">
                  <ShieldCheck size={14} className="text-emerald-400 shrink-0" />
                  <span>Direct bank transfer · 0% gateway fee · GST invoice</span>
                </div>
              </div>

              {/* Right column: QR / App button + UTR verification */}
              <div className="p-6 md:p-7 flex flex-col justify-between">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#a79fbd] mb-3 pr-8">
                    Step 1 · Complete Payment
                  </div>

                  {payMethod === 'qr' && qrUrl ? (
                    <div className="rounded-xl border border-white/[0.08] bg-[#110D1D] p-4 flex flex-col items-center text-center">
                      <div className="rounded-xl bg-white p-2.5 shadow-lg shadow-black/30">
                        <img
                          src={qrUrl}
                          alt={`UPI QR code for ₹${modalOrder.amount}`}
                          className="w-40 h-40 block"
                        />
                      </div>
                      <p className="text-xs text-[#a79fbd] mt-3 leading-relaxed">
                        Scan with <span className="font-semibold text-[#FFF0EB]">GPay, PhonePe, Paytm</span> or any UPI app to pay{' '}
                        <span className="font-semibold text-[#FFF0EB]">₹{modalOrder.amount}</span>
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-white/[0.08] bg-[#110D1D] p-5 flex flex-col items-center text-center min-h-[212px] justify-center">
                      <span
                        className="w-12 h-12 rounded-2xl grid place-items-center mb-3"
                        style={{ background: `${activeMethod.accent}22`, color: activeMethod.accent }}
                      >
                        <Smartphone size={24} />
                      </span>
                      <div className="text-sm font-semibold text-[#FFF0EB]">Pay with {activeMethod.name}</div>
                      <p className="text-xs text-[#a79fbd] mt-1 max-w-[230px]">
                        Opens your UPI app with <span className="text-[#FFF0EB] font-medium">₹{modalOrder.amount}</span> pre-filled.
                      </p>
                      <button
                        type="button"
                        onClick={handlePayNow}
                        className="mt-4 w-full text-white font-semibold text-sm rounded-xl py-2.5 shadow-lg shadow-[#FF6B4A]/25 hover:brightness-105 transition-all inline-flex items-center justify-center gap-2"
                        style={{ background: 'linear-gradient(135deg, #FF6B4A 0%, #FF8A65 100%)' }}
                      >
                        <span>Open {activeMethod.name}</span>
                        <ArrowRight size={15} />
                      </button>
                    </div>
                  )}

                  {/* Step 2: UTR Confirmation */}
                  <div className="mt-5">
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#a79fbd] mb-2" htmlFor="utr-input">
                      Step 2 · Confirm Payment (UTR / Ref No.)
                    </label>
                    <input
                      id="utr-input"
                      type="text"
                      value={utr}
                      onChange={(e) => setUtr(e.target.value)}
                      placeholder="Enter 12-digit UTR e.g. 412345678901"
                      className="w-full rounded-xl border border-white/12 bg-[#110D1D] px-3.5 py-2.5 text-sm font-mono text-[#FFF0EB] placeholder:text-[#a79fbd]/45 focus:outline-none focus:border-[#FF6B4A] focus:ring-2 focus:ring-[#FF6B4A]/20 transition-all"
                    />
                  </div>

                  {statusNote && (
                    <div
                      className={`mt-3 rounded-xl px-3.5 py-2.5 text-xs flex items-start gap-2 ${
                        statusNote.type === 'ok'
                          ? 'bg-emerald-500/10 border border-emerald-400/30 text-emerald-300'
                          : statusNote.type === 'err'
                            ? 'bg-red-500/10 border border-red-400/30 text-red-300'
                            : 'bg-amber-500/10 border border-amber-400/30 text-amber-200'
                      }`}
                    >
                      {statusNote.type === 'ok'
                        ? <CheckCircle2 size={15} className="shrink-0 mt-0.5 text-emerald-400" />
                        : <AlertCircle size={15} className="shrink-0 mt-0.5" />}
                      <span>{statusNote.text}</span>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  disabled={checking}
                  onClick={verifyOrSubmit}
                  className="mt-4 w-full text-white font-semibold text-sm rounded-xl py-3 inline-flex items-center justify-center gap-2 shadow-lg shadow-[#FF6B4A]/25 hover:brightness-105 transition-all disabled:opacity-60"
                  style={{ background: 'linear-gradient(135deg, #FF6B4A 0%, #FF8A65 100%)' }}
                >
                  {checking && <Loader2 size={15} className="animate-spin" />}
                  {checking ? 'Verifying…' : utr.trim() ? 'Submit UTR & Verify Payment' : 'I Have Paid — Verify Status'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
