import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useLocation } from 'react-router-dom';
import {
  Loader2, Eye, EyeOff, AlertCircle, CheckCircle2, ArrowRight,
  Mail, Lock, ShieldCheck, Sparkles, FileText, FileCode2, Zap, Clock, Play, X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import BrandLogo from '../components/BrandLogo.jsx';

const LIVE_STEPS = [
  { label: 'Reading GSTIN & HSN codes…' },
  { label: 'Validating CGST + SGST math…' },
  { label: 'Generating Tally Prime XML…' },
];

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}

export default function Login() {
  const { user, loading, login, loginDemo, forgotPassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';
  const registered = Boolean(location.state?.registered);

  const [form, setForm] = useState({ email: location.state?.email || '', password: '' });
  const [remember, setRemember] = useState(true);
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [demoBusy, setDemoBusy] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [spot, setSpot] = useState({ x: 50, y: 30, active: false });
  const [showForgot, setShowForgot] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetBusy, setResetBusy] = useState(false);
  const [resetMsg, setResetMsg] = useState('');
  const [resetErr, setResetErr] = useState('');
  const cardRef = useRef(null);

  useEffect(() => {
    const id = setInterval(() => setStepIdx((i) => (i + 1) % LIVE_STEPS.length), 2800);
    return () => clearInterval(id);
  }, []);

  if (!loading && user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : from} replace />;
  }

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const onMouseMove = (e) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    setSpot({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setBusy(true);
    try {
      const signedIn = await login(form.email, form.password, remember);
      navigate(signedIn?.role === 'admin' ? '/admin' : from, { replace: true });
    } catch (err) {
      setError(err.message);
      setShakeKey((k) => k + 1);
    } finally {
      setBusy(false);
    }
  };

  const handleDemo = async () => {
    setError('');
    setInfo('');
    setDemoBusy(true);
    try {
      await loginDemo();
      navigate('/converter', { replace: true, state: { sample: 'gst' } });
    } catch (err) {
      setError(err.message);
    } finally {
      setDemoBusy(false);
    }
  };

  const handleGoogle = () => {
    setError('');
    setInfo('Google Workspace SSO is coming soon. Sign in with your work email or click "Explore with Sample Invoices" below.');
  };

  const submitForgot = async (e) => {
    e.preventDefault();
    setResetErr('');
    setResetMsg('');
    setResetBusy(true);
    try {
      const res = await forgotPassword(resetEmail);
      setResetMsg(res.message);
    } catch (err) {
      setResetErr(err.message);
    } finally {
      setResetBusy(false);
    }
  };

  const inputCls =
    'w-full rounded-xl border border-slate-300/80 bg-[#130f22] pl-10 pr-3.5 py-2.5 text-sm text-navy placeholder:text-slate2/50 focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/25 transition-all duration-200';

  return (
    <div className="relative min-h-screen flex items-stretch overflow-hidden bg-[#0c0816]">
      {/* Ambient background layer */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 bg-dots opacity-75" />
        <div
          className="anim-orb-a absolute -top-32 -left-28 w-[520px] h-[520px] rounded-full blur-[135px] opacity-25"
          style={{ background: 'radial-gradient(circle, #ff6d5a 0%, transparent 70%)' }}
        />
        <div
          className="anim-orb-b absolute -bottom-36 right-[-10%] w-[560px] h-[560px] rounded-full blur-[145px] opacity-25"
          style={{ background: 'radial-gradient(circle, #7c3aed 0%, transparent 70%)' }}
        />
      </div>

      {/* Main split container */}
      <div className="relative z-10 w-full max-w-6xl mx-auto grid lg:grid-cols-12 items-center gap-8 xl:gap-12 px-5 sm:px-6 py-8">
        {/* LEFT COLUMN — Live AI Product Showcase (Desktop only, cleanly hidden on tablet/mobile) */}
        <div className="hidden lg:flex lg:col-span-7 flex-col justify-center pr-2 xl:pr-4">
          {/* Brand + Live status */}
          <div className="anim-field-in mb-7">
            <BrandLogo className="h-9 w-auto" />
            <div className="text-xs text-slate2 mt-2 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-700 animate-pulse" />
              GST Invoices · Bank Statements · Tally Prime XML
            </div>
          </div>

          {/* Hero copy */}
          <h1 className="anim-field-in text-3xl xl:text-[42px] font-semibold tracking-tight leading-[1.15] mb-3.5" style={{ animationDelay: '70ms' }}>
            Turn messy GST bills into{' '}
            <span className="bg-gradient-to-r from-brand via-orange-300 to-amber-200 bg-clip-text text-transparent">
              Tally-ready books.
            </span>
          </h1>
          <p className="anim-field-in text-slate2 text-sm xl:text-[15px] leading-relaxed max-w-lg mb-7" style={{ animationDelay: '130ms' }}>
            Built for Indian CAs, GST practitioners, and accounting teams. Extract every line item, auto-verify tax math, and import clean XML straight into Tally Prime.
          </p>

          {/* Live Animated Scan → Tally Pipeline Widget */}
          <div className="anim-card-in relative rounded-2xl border border-slate-200/90 bg-surface/80 backdrop-blur-xl p-4 xl:p-5 shadow-2xl shadow-black/40 max-w-xl" style={{ animationDelay: '180ms' }}>
            <div className="flex items-center justify-between text-xs pb-3 mb-3.5 border-b border-slate-200/80">
              <div className="flex items-center gap-2 text-navy font-medium">
                <Sparkles size={14} className="text-brand" />
                <span>Live Extraction Preview</span>
              </div>
              <span key={stepIdx} className="anim-field-in inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-brand/15 text-brand border border-brand/30 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse" />
                {LIVE_STEPS[stepIdx].label}
              </span>
            </div>

            <div className="grid grid-cols-12 gap-3 items-center">
              {/* Source Invoice with sweeping laser scan beam */}
              <div className="col-span-5 relative rounded-xl border border-slate-200 bg-[#120e21] p-3 overflow-hidden">
                <div
                  className="anim-scan-beam pointer-events-none absolute left-0 right-0 h-[2px] z-10"
                  style={{
                    background: 'linear-gradient(90deg, transparent, #ff6d5a, #fb923c, transparent)',
                    boxShadow: '0 0 12px 2px rgba(255,109,90,0.65)',
                  }}
                />
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate2 mb-2">
                  <FileText size={13} className="text-brand shrink-0" />
                  <span className="truncate">INV/24-25/0412.pdf</span>
                </div>
                <div className="space-y-1 text-[11px]">
                  <div className="font-semibold text-navy truncate">Shri Ganesh Traders</div>
                  <div className="font-mono text-[10px] text-slate2">27AABCU9603R1ZM</div>
                  <div className="pt-1.5 mt-1.5 border-t border-slate-200/70 space-y-1 tabular-nums">
                    <div className="flex justify-between text-slate2"><span>Taxable</span><span className="text-navy">₹1,00,000</span></div>
                    <div className="flex justify-between text-slate2"><span>CGST 9%</span><span className="text-navy">₹9,000</span></div>
                    <div className="flex justify-between text-slate2"><span>SGST 9%</span><span className="text-navy">₹9,000</span></div>
                    <div className="flex justify-between font-semibold text-navy pt-1 border-t border-slate-200/60">
                      <span>Total</span><span className="text-brand">₹1,18,000</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Animated flow connector */}
              <div className="col-span-1 flex flex-col items-center justify-center">
                <div className="w-7 h-7 rounded-full bg-brand/15 border border-brand/40 grid place-items-center text-brand">
                  <ArrowRight size={13} className="animate-pulse" />
                </div>
              </div>

              {/* Output Tally Voucher Card */}
              <div className="col-span-6 rounded-xl border border-emerald-200/40 bg-[#120e21] p-3">
                <div className="flex items-center justify-between text-[11px] mb-2">
                  <span className="inline-flex items-center gap-1 font-medium text-navy">
                    <FileCode2 size={13} className="text-brand" />
                    Tally Voucher
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    <CheckCircle2 size={11} /> Balanced ₹0.00
                  </span>
                </div>
                <div className="space-y-1.5 text-[11px] tabular-nums">
                  <div className={`flex justify-between px-2 py-1 rounded-md transition-colors ${stepIdx === 0 ? 'bg-brand/15' : 'bg-white/5'}`}>
                    <span className="text-navy truncate">Shri Ganesh <span className="text-slate2">(Cr)</span></span>
                    <span className="font-mono font-semibold text-emerald-700">₹1,18,000</span>
                  </div>
                  <div className={`flex justify-between px-2 py-1 rounded-md transition-colors ${stepIdx === 1 ? 'bg-brand/15' : 'bg-white/5'}`}>
                    <span className="text-navy truncate">Purchase HSN 7214 <span className="text-slate2">(Dr)</span></span>
                    <span className="font-mono text-navy">-₹1,00,000</span>
                  </div>
                  <div className={`flex justify-between px-2 py-1 rounded-md transition-colors ${stepIdx === 2 ? 'bg-brand/15' : 'bg-white/5'}`}>
                    <span className="text-navy truncate">Input CGST + SGST <span className="text-slate2">(Dr)</span></span>
                    <span className="font-mono text-navy">-₹18,000</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Trust metrics strip */}
          <div className="anim-field-in grid grid-cols-3 gap-3.5 mt-6 max-w-xl" style={{ animationDelay: '260ms' }}>
            {[
              [Zap, '30 sec', 'Avg batch speed'],
              [ShieldCheck, '24 hrs', 'Auto-delete privacy'],
              [Clock, '10 Free', 'Pages to start'],
            ].map(([Icon, val, label]) => (
              <div key={label} className="rounded-xl border border-slate-200/70 bg-surface/50 px-3 py-2.5 flex items-center gap-2.5">
                <Icon size={16} className="text-brand shrink-0" />
                <div>
                  <div className="text-sm font-semibold text-navy leading-tight">{val}</div>
                  <div className="text-[11px] text-slate2">{label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT COLUMN — Elevated Glassmorphic Login Card */}
        <div className="lg:col-span-5 w-full max-w-md mx-auto">
          {/* Mobile / Tablet logo */}
          <div className="anim-field-in flex items-center justify-center mb-6 lg:hidden">
            <BrandLogo className="h-8 w-auto" />
          </div>

          <div
            ref={cardRef}
            onMouseMove={onMouseMove}
            onMouseLeave={() => setSpot((s) => ({ ...s, active: false }))}
            key={shakeKey}
            className={`relative rounded-2xl p-[1px] overflow-hidden shadow-2xl shadow-black/50 anim-card-in ${shakeKey > 0 ? 'anim-shake' : ''}`}
          >
            {/* Rotating conic-gradient border sheen */}
            <div
              className="anim-border-spin pointer-events-none absolute -inset-[120%] opacity-65"
              style={{
                background:
                  'conic-gradient(from 0deg, transparent 0deg, #ff6d5a 55deg, transparent 130deg, #7c3aed 230deg, transparent 310deg)',
              }}
            />

            <div className="relative rounded-[15px] bg-[#161126]/95 backdrop-blur-2xl p-6 sm:p-7 overflow-hidden">
              {/* Interactive mouse-tracking spotlight */}
              <div
                className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                style={{
                  opacity: spot.active ? 1 : 0,
                  background: `radial-gradient(280px circle at ${spot.x}% ${spot.y}%, rgba(255,109,90,0.11), transparent 70%)`,
                }}
              />

              <div className="relative">
                {/* Segmented Sign In / Sign Up Switcher */}
                <div className="anim-field-in grid grid-cols-2 p-1 rounded-xl bg-[#0e0a1a] border border-slate-200/80 mb-5">
                  <div className="text-center py-2 rounded-lg bg-surface text-navy text-xs font-semibold shadow-sm border border-slate-200/60">
                    Sign in
                  </div>
                  <Link
                    to="/signup"
                    className="text-center py-2 rounded-lg text-slate2 hover:text-navy text-xs font-medium transition-colors"
                  >
                    Create account
                  </Link>
                </div>

                <div className="anim-field-in" style={{ animationDelay: '60ms' }}>
                  <h2 className="text-xl font-semibold tracking-tight mb-0.5">Welcome back</h2>
                  <p className="text-sm text-slate2 mb-5">Sign in to your CA & GST workspace</p>
                </div>

                {/* Continue with Google */}
                <div className="anim-field-in" style={{ animationDelay: '90ms' }}>
                  <button
                    type="button"
                    onClick={handleGoogle}
                    className="w-full rounded-xl border border-slate-300/80 bg-[#130f22] hover:bg-[#1c1632] hover:border-slate-300 text-navy text-sm font-medium py-2.5 px-4 transition-all duration-200 inline-flex items-center justify-center gap-2.5"
                  >
                    <GoogleIcon />
                    <span>Continue with Google</span>
                  </button>
                </div>

                <div className="anim-field-in relative my-4 flex items-center" style={{ animationDelay: '110ms' }}>
                  <div className="flex-1 border-t border-slate-200/80" />
                  <span className="px-3 text-[11px] uppercase tracking-wider text-slate2/80">or sign in with email</span>
                  <div className="flex-1 border-t border-slate-200/80" />
                </div>

                {registered && !error && !info && (
                  <div
                    role="status"
                    className="anim-field-in mb-4 flex items-start gap-2.5 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs text-emerald-700"
                  >
                    <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
                    <span>Account created! Please sign in to continue.</span>
                  </div>
                )}

                {info && (
                  <div
                    role="status"
                    className="anim-field-in mb-4 flex items-start gap-2.5 rounded-xl bg-brand/10 border border-brand/30 px-3.5 py-2.5 text-xs text-navy"
                  >
                    <Sparkles size={15} className="shrink-0 mt-0.5 text-brand" />
                    <span>{info}</span>
                  </div>
                )}

                {error && (
                  <div
                    role="alert"
                    className="anim-field-in mb-4 flex items-start gap-2.5 rounded-xl bg-danger border border-red-400/30 px-3.5 py-2.5 text-xs text-red-300"
                  >
                    <AlertCircle size={15} className="shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={submit} className="space-y-3.5">
                  <div className="anim-field-in" style={{ animationDelay: '140ms' }}>
                    <label className="block text-xs font-medium text-slate2 mb-1.5" htmlFor="email">
                      Work Email
                    </label>
                    <div className="relative">
                      <Mail size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate2/70" />
                      <input
                        id="email"
                        type="text"
                        autoComplete="username"
                        required
                        value={form.email}
                        onChange={set('email')}
                        placeholder="name@firm.com"
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div className="anim-field-in" style={{ animationDelay: '180ms' }}>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-medium text-slate2" htmlFor="password">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setResetEmail(form.email.includes('@') ? form.email : '');
                          setResetErr('');
                          setResetMsg('');
                          setShowForgot(true);
                        }}
                        className="text-xs text-brand hover:underline font-medium"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate2/70" />
                      <input
                        id="password"
                        type={showPw ? 'text' : 'password'}
                        autoComplete="current-password"
                        required
                        value={form.password}
                        onChange={set('password')}
                        placeholder="••••••••"
                        className={`${inputCls} pr-10`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPw((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate2 hover:text-navy transition-colors"
                        aria-label={showPw ? 'Hide password' : 'Show password'}
                      >
                        {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  {/* Remember me */}
                  <div className="anim-field-in flex items-center justify-between pt-0.5" style={{ animationDelay: '210ms' }}>
                    <label className="inline-flex items-center gap-2 text-xs text-slate2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={remember}
                        onChange={(e) => setRemember(e.target.checked)}
                        className="w-3.5 h-3.5 rounded border-slate-300 bg-[#130f22] accent-[#ff6d5a]"
                      />
                      <span>Remember me for 30 days</span>
                    </label>
                  </div>

                  <div className="anim-field-in pt-1" style={{ animationDelay: '240ms' }}>
                    <button
                      type="submit"
                      disabled={busy || demoBusy}
                      className="btn-shimmer group relative overflow-hidden w-full bg-gradient-to-r from-brand to-[#ff8167] hover:from-brand-dark hover:to-brand disabled:opacity-60 text-white font-semibold text-sm rounded-xl py-2.5 shadow-lg shadow-brand/30 hover:shadow-brand/45 active:scale-[0.98] transition-all duration-200 inline-flex items-center justify-center gap-2"
                    >
                      {busy && <Loader2 size={15} className="animate-spin" />}
                      <span>{busy ? 'Signing in…' : 'Sign in'}</span>
                      {!busy && <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-1" />}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>

          {/* One-click Live Demo CTA below card */}
          <div className="anim-field-in mt-3.5" style={{ animationDelay: '290ms' }}>
            <button
              type="button"
              onClick={handleDemo}
              disabled={demoBusy || busy}
              className="w-full rounded-xl border border-slate-300/80 hover:border-brand/70 bg-surface/65 hover:bg-surface text-navy text-sm font-medium py-2.5 px-4 transition-all duration-200 inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {demoBusy ? <Loader2 size={15} className="animate-spin text-brand" /> : <Play size={14} className="text-brand fill-brand/30" />}
              <span>{demoBusy ? 'Opening sample workspace…' : 'Explore with Sample Invoices'}</span>
            </button>
          </div>

          {/* Compliance / security footer */}
          <p className="anim-field-in text-center text-[11px] text-slate2/85 mt-3.5 flex items-center justify-center gap-1.5" style={{ animationDelay: '320ms' }}>
            <ShieldCheck size={13} className="text-emerald-700 shrink-0" />
            <span>256-bit TLS encrypted • Files processed securely &amp; never shared</span>
          </p>

          <p className="anim-field-in text-center text-xs text-slate2 mt-3" style={{ animationDelay: '350ms' }}>
            New to BillSync AI?{' '}
            <Link to="/signup" className="text-brand hover:underline font-medium">
              Start free with 10 pages →
            </Link>
          </p>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgot && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm grid place-items-center p-4"
          onClick={() => setShowForgot(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Reset password"
            className="anim-card-in w-full max-w-sm rounded-2xl border border-slate-200 bg-surface p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-lg font-semibold">Reset your password</h3>
              <button
                type="button"
                onClick={() => setShowForgot(false)}
                aria-label="Close"
                className="p-1.5 text-slate2 hover:text-navy rounded-lg"
              >
                <X size={17} />
              </button>
            </div>
            <p className="text-xs text-slate2 mb-4">
              Enter your registered work email and we'll help you recover access.
            </p>

            {resetErr && (
              <div className="mb-3 rounded-lg bg-danger border border-red-400/30 px-3 py-2 text-xs text-red-300">
                {resetErr}
              </div>
            )}
            {resetMsg && (
              <div className="mb-3 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-700">
                {resetMsg}
              </div>
            )}

            <form onSubmit={submitForgot} className="space-y-3">
              <div className="relative">
                <Mail size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate2/70" />
                <input
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="name@firm.com"
                  className={inputCls}
                />
              </div>
              <button
                type="submit"
                disabled={resetBusy}
                className="w-full bg-brand hover:bg-brand-dark disabled:opacity-60 text-white font-medium text-sm rounded-xl py-2.5 inline-flex items-center justify-center gap-2 transition-colors"
              >
                {resetBusy && <Loader2 size={14} className="animate-spin" />}
                {resetBusy ? 'Sending…' : 'Send reset instructions'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
