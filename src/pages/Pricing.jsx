import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Plus, Minus, Loader2, ShieldCheck, X, Copy, Check,
  AlertCircle, Smartphone, QrCode, ArrowRight, CheckCircle2,
} from 'lucide-react';
import { plans, faqs } from '../data/mockData.js';
import { createPaymentOrder, getPaymentStatus, submitPaymentUtr } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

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

  return (
    <div className="max-w-5xl mx-auto px-6 pt-20 pb-12">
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

      {/* YouPI-PG Interactive Checkout Modal */}
      {modalOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm grid place-items-center p-4"
          onClick={() => setModalOrder(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="YouPI-PG UPI Checkout"
            className="w-full max-w-md max-h-[92vh] overflow-y-auto rounded-2xl border border-white/10 bg-[#181426] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <div className="text-[11px] font-semibold text-brand uppercase tracking-wider">YouPI-PG · 0% Fee UPI Checkout</div>
                <h3 className="text-lg font-semibold text-[#FFF0EB] mt-0.5">{modalOrder.planName}</h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOrder(null)}
                aria-label="Close"
                className="p-1.5 text-slate2 hover:text-navy rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            {/* Amount & Order Summary */}
            <div className="rounded-xl border border-white/10 bg-[#120E1E] px-4 py-3 space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate2">Amount Payable</span>
                <span className="text-2xl font-bold tabular-nums text-[#FFF0EB]">₹{modalOrder.amount}</span>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/5 text-xs">
                <span className="text-slate2">Order ID</span>
                <button
                  type="button"
                  onClick={() => copyText(modalOrder.orderId, 'order')}
                  className="inline-flex items-center gap-1.5 font-mono text-navy hover:text-brand"
                >
                  <span>{modalOrder.orderId}</span>
                  {copied ? <Check size={13} className="text-emerald-700" /> : <Copy size={13} />}
                </button>
              </div>
              {modalOrder.upiId && (
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/5 text-xs">
                  <span className="text-slate2">Pay to UPI ID</span>
                  <button
                    type="button"
                    onClick={() => copyText(modalOrder.upiId, 'upi')}
                    className="inline-flex items-center gap-1.5 font-mono text-navy hover:text-brand"
                  >
                    <span>{modalOrder.upiId}</span>
                    {copiedUpi ? <Check size={13} className="text-emerald-700" /> : <Copy size={13} />}
                  </button>
                </div>
              )}
            </div>

            {/* Payment Method Selector */}
            <div className="mt-5">
              <div className="text-xs font-medium text-[#FFF0EB]/85 mb-2.5">
                How would you like to pay?
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {PAY_METHODS.map((m) => {
                  const selected = payMethod === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => { setPayMethod(m.id); setStatusNote(null); }}
                      className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-all ${
                        selected
                          ? 'border-brand bg-brand/10 shadow-sm shadow-brand/20'
                          : 'border-white/10 bg-[#120E1E] hover:border-white/25'
                      }`}
                    >
                      <span
                        className="w-8 h-8 rounded-lg grid place-items-center shrink-0 text-white"
                        style={{ background: `${m.accent}28`, color: m.accent }}
                      >
                        {m.id === 'qr' ? <QrCode size={16} /> : <Smartphone size={16} />}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#FFF0EB] truncate">{m.name}</div>
                        <div className="text-[10px] text-slate2 truncate">{m.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* QR View or Direct App Button */}
            {payMethod === 'qr' && qrUrl ? (
              <div className="mt-4 rounded-xl border border-white/10 bg-[#120E1E] p-4 flex flex-col items-center text-center">
                <img
                  src={qrUrl}
                  alt={`UPI QR code for ₹${modalOrder.amount}`}
                  className="w-40 h-40 rounded-lg bg-white p-2"
                />
                <p className="text-xs text-slate2 mt-2.5">
                  Scan with <b className="text-[#FFF0EB]">GPay, PhonePe, Paytm</b> or any UPI app to pay ₹{modalOrder.amount}
                </p>
              </div>
            ) : (
              <button
                type="button"
                onClick={handlePayNow}
                className="mt-4 w-full text-white font-semibold text-sm rounded-xl py-3 shadow-lg shadow-brand/25 hover:shadow-brand/40 transition-all inline-flex items-center justify-center gap-2"
                style={{ background: 'linear-gradient(135deg, #FF6B4A 0%, #FF8A65 100%)' }}
              >
                <span>Pay ₹{modalOrder.amount} via {activeMethod.name}</span>
                <ArrowRight size={15} />
              </button>
            )}

            {/* UTR Confirmation Input */}
            <div className="mt-4 pt-4 border-t border-white/10">
              <label className="block text-xs text-slate2 mb-1.5" htmlFor="utr-input">
                Already paid? Enter 12-digit UTR / Ref No. <span className="text-slate2/60">(optional)</span>
              </label>
              <input
                id="utr-input"
                type="text"
                value={utr}
                onChange={(e) => setUtr(e.target.value)}
                placeholder="e.g. 412345678901"
                className="w-full rounded-xl border border-white/10 bg-[#120E1E] px-3.5 py-2.5 text-sm font-mono text-[#FFF0EB] placeholder:text-slate2/40 focus:outline-none focus:border-brand"
              />
            </div>

            {statusNote && (
              <div
                className={`mt-3 rounded-xl px-3.5 py-2.5 text-xs flex items-start gap-2 ${
                  statusNote.type === 'ok'
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                    : statusNote.type === 'err'
                      ? 'bg-danger border border-red-400/30 text-red-300'
                      : 'bg-warn border border-yellow-600/30 text-yellow-700'
                }`}
              >
                {statusNote.type === 'ok' ? <CheckCircle2 size={15} className="shrink-0 mt-0.5" /> : <AlertCircle size={15} className="shrink-0 mt-0.5" />}
                <span>{statusNote.text}</span>
              </div>
            )}

            <button
              type="button"
              disabled={checking}
              onClick={verifyOrSubmit}
              className="mt-3 w-full border border-white/15 hover:border-brand text-[#FFF0EB] font-medium text-sm rounded-xl py-2.5 inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              {checking && <Loader2 size={14} className="animate-spin text-brand" />}
              {checking ? 'Verifying…' : utr.trim() ? 'Submit UTR & Verify' : 'I Have Paid — Verify Status'}
            </button>

            <p className="mt-3 text-center text-[11px] text-slate2/70 flex items-center justify-center gap-1.5">
              <ShieldCheck size={12} className="text-emerald-700 shrink-0" />
              0% gateway fee · Verified directly via YouPI-PG webhook
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
