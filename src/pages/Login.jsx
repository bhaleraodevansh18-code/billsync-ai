import { useState } from 'react';
import { Link, Navigate, useNavigate, useLocation } from 'react-router-dom';
import {
  Loader2, Eye, EyeOff, AlertCircle, CheckCircle2, ArrowRight,
  Mail, Lock, Sparkles, Play, X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import AuthShell from '../components/AuthShell.jsx';
import GoogleSignInButton from '../components/GoogleSignInButton.jsx';

export default function Login() {
  const { user, loading, login, loginWithGoogle, loginDemo, forgotPassword } = useAuth();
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

  const [showForgot, setShowForgot] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetBusy, setResetBusy] = useState(false);
  const [resetMsg, setResetMsg] = useState('');
  const [resetErr, setResetErr] = useState('');

  if (!loading && user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : from} replace />;
  }

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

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

  const handleGoogleCredential = async (credential) => {
    setError('');
    setInfo('');
    const signedIn = await loginWithGoogle(credential, remember);
    navigate(signedIn?.role === 'admin' ? '/admin' : from, { replace: true });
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
    'w-full rounded-xl border border-white/10 bg-[#0E0B18] pl-10 pr-3.5 py-3 text-sm text-[#FFF0EB] placeholder:text-[#a79fbd]/45 focus:outline-none focus:border-[#FF6B4A] focus:ring-2 focus:ring-[#FF6B4A]/20 transition-all duration-200';

  return (
    <AuthShell mode="login">
      <div key={shakeKey} className={shakeKey > 0 ? 'anim-shake' : ''}>
        <div className="mb-6">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#FFF0EB]">
            Welcome back
          </h2>
          <p className="text-sm text-[#a79fbd] mt-1">
            Sign in to your account to continue
          </p>
        </div>

        {/* Continue with Google */}
        <GoogleSignInButton
          label="Continue with Google"
          disabled={busy || demoBusy}
          onCredential={handleGoogleCredential}
          onError={(msg) => setError(msg)}
        />

        <div className="relative my-5 flex items-center">
          <div className="flex-1 border-t border-white/[0.08]" />
          <span className="px-3 text-[11px] uppercase tracking-wider text-[#a79fbd]/70">or with email</span>
          <div className="flex-1 border-t border-white/[0.08]" />
        </div>

        {registered && !error && !info && (
          <div
            role="status"
            className="mb-4 flex items-start gap-2.5 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs text-emerald-700"
          >
            <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
            <span>Account created! Please sign in to continue.</span>
          </div>
        )}

        {info && (
          <div
            role="status"
            className="mb-4 flex items-start gap-2.5 rounded-xl bg-[#FF6B4A]/10 border border-[#FF6B4A]/30 px-3.5 py-2.5 text-xs text-[#FFF0EB]"
          >
            <Sparkles size={15} className="shrink-0 mt-0.5 text-[#FF8A65]" />
            <span>{info}</span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2.5 rounded-xl bg-danger border border-red-400/30 px-3.5 py-2.5 text-xs text-red-300"
          >
            <AlertCircle size={15} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#FFF0EB]/85 mb-1.5" htmlFor="email">
              Work Email
            </label>
            <div className="relative">
              <Mail size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a79fbd]/65" />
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

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-[#FFF0EB]/85" htmlFor="password">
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
                className="text-xs text-[#FF8A65] hover:text-[#FF6B4A] hover:underline font-medium transition-colors"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <Lock size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a79fbd]/65" />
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
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#a79fbd] hover:text-[#FFF0EB] transition-colors"
                aria-label={showPw ? 'Hide password' : 'Show password'}
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-[#a79fbd] cursor-pointer select-none pt-0.5">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="w-3.5 h-3.5 rounded border-white/20 bg-[#0E0B18] accent-[#FF6B4A]"
            />
            <span>Remember me for 30 days</span>
          </label>

          <button
            type="submit"
            disabled={busy || demoBusy}
            className="btn-shimmer group relative overflow-hidden w-full text-white font-semibold text-sm rounded-xl py-3 shadow-lg shadow-[#FF6B4A]/25 hover:shadow-[#FF6B4A]/45 active:scale-[0.98] disabled:opacity-60 transition-all duration-200 inline-flex items-center justify-center gap-2"
            style={{ background: 'linear-gradient(135deg, #FF6B4A 0%, #FF8A65 100%)' }}
          >
            {busy && <Loader2 size={15} className="animate-spin" />}
            <span>{busy ? 'Signing in…' : 'Sign in'}</span>
            {!busy && <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-1" />}
          </button>
        </form>

        {/* Secondary Live Demo Button */}
        <button
          type="button"
          onClick={handleDemo}
          disabled={demoBusy || busy}
          className="mt-3 w-full rounded-xl border border-white/12 hover:border-[#FF6B4A]/55 bg-transparent hover:bg-white/[0.03] text-[#FFF0EB] text-sm font-medium py-2.5 px-4 transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {demoBusy ? (
            <Loader2 size={15} className="animate-spin text-[#FF6B4A]" />
          ) : (
            <Play size={14} className="text-[#FF6B4A] fill-[#FF6B4A]/30" />
          )}
          <span>{demoBusy ? 'Loading sandbox…' : 'Try Live Demo (No Signup)'}</span>
        </button>

        <p className="text-center text-sm text-[#a79fbd] mt-6">
          Don&apos;t have an account?{' '}
          <Link to="/signup" className="text-[#FF8A65] hover:text-[#FF6B4A] hover:underline font-medium transition-colors">
            Create one free
          </Link>
        </p>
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
            className="anim-card-in w-full max-w-sm rounded-2xl border border-white/10 bg-[#181426] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-display text-lg font-semibold text-[#FFF0EB]">Reset your password</h3>
              <button
                type="button"
                onClick={() => setShowForgot(false)}
                aria-label="Close"
                className="p-1.5 text-[#a79fbd] hover:text-[#FFF0EB] rounded-lg"
              >
                <X size={17} />
              </button>
            </div>
            <p className="text-xs text-[#a79fbd] mb-4">
              Enter your registered work email and we&apos;ll send password reset instructions.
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
                <Mail size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a79fbd]/70" />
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
                className="w-full text-white font-semibold text-sm rounded-xl py-2.5 inline-flex items-center justify-center gap-2 disabled:opacity-60 transition-opacity"
                style={{ background: 'linear-gradient(135deg, #FF6B4A 0%, #FF8A65 100%)' }}
              >
                {resetBusy && <Loader2 size={14} className="animate-spin" />}
                {resetBusy ? 'Sending…' : 'Send reset instructions'}
              </button>
            </form>
          </div>
        </div>
      )}
    </AuthShell>
  );
}
