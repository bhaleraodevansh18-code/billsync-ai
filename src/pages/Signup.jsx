import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  Loader2, Eye, EyeOff, AlertCircle, ArrowRight, User, Mail, Lock, Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import AuthShell from '../components/AuthShell.jsx';
import GoogleSignInButton from '../components/GoogleSignInButton.jsx';

export default function Signup() {
  const { user, loading, signup, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [busy, setBusy] = useState(false);

  if (!loading && user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/'} replace />;
  }

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const pwStrength = (() => {
    const p = form.password;
    if (!p) return { level: 0, label: '', color: 'bg-white/10' };
    let score = 0;
    if (p.length >= 6) score++;
    if (p.length >= 10) score++;
    if (/[A-Z]/.test(p) && /[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    if (score <= 1) return { level: 1, label: 'Weak', color: 'bg-red-500' };
    if (score === 2) return { level: 2, label: 'Fair', color: 'bg-yellow-600' };
    return { level: 3, label: 'Strong', color: 'bg-emerald-700' };
  })();

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      setShakeKey((k) => k + 1);
      return;
    }
    setBusy(true);
    try {
      await signup(form.name, form.email, form.password);
      navigate('/login', { replace: true, state: { registered: true, email: form.email.trim() } });
    } catch (err) {
      setError(err.message);
      setShakeKey((k) => k + 1);
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleCredential = async (credential) => {
    setError('');
    setInfo('');
    const signedIn = await loginWithGoogle(credential, true);
    navigate(signedIn?.role === 'admin' ? '/admin' : '/', { replace: true });
  };

  const inputCls =
    'w-full rounded-xl border border-white/10 bg-[#0E0B18] pl-10 pr-3.5 py-3 text-sm text-[#FFF0EB] placeholder:text-[#a79fbd]/45 focus:outline-none focus:border-[#FF6B4A] focus:ring-2 focus:ring-[#FF6B4A]/20 transition-all duration-200';

  return (
    <AuthShell mode="signup">
      <div key={shakeKey} className={shakeKey > 0 ? 'anim-shake' : ''}>
        <div className="mb-6">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#FFF0EB]">
            Create your account
          </h2>
          <p className="text-sm text-[#a79fbd] mt-1">
            Start free with 10 pages — no credit card required
          </p>
        </div>

        {/* Continue with Google */}
        <GoogleSignInButton
          label="Sign up with Google"
          disabled={busy}
          onCredential={handleGoogleCredential}
          onError={(msg) => setError(msg)}
        />

        <div className="relative my-5 flex items-center">
          <div className="flex-1 border-t border-white/[0.08]" />
          <span className="px-3 text-[11px] uppercase tracking-wider text-[#a79fbd]/70">or with email</span>
          <div className="flex-1 border-t border-white/[0.08]" />
        </div>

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
            <label className="block text-xs font-medium text-[#FFF0EB]/85 mb-1.5" htmlFor="name">
              Full Name
            </label>
            <div className="relative">
              <User size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a79fbd]/65" />
              <input
                id="name"
                type="text"
                autoComplete="name"
                required
                value={form.name}
                onChange={set('name')}
                placeholder="Rajesh Kumar"
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#FFF0EB]/85 mb-1.5" htmlFor="email">
              Work Email
            </label>
            <div className="relative">
              <Mail size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a79fbd]/65" />
              <input
                id="email"
                type="email"
                autoComplete="email"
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
                Password <span className="text-[#a79fbd]/70 font-normal">(min 6 chars)</span>
              </label>
              {pwStrength.label && (
                <span className="text-[11px] font-medium text-[#a79fbd]">{pwStrength.label}</span>
              )}
            </div>
            <div className="relative">
              <Lock size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a79fbd]/65" />
              <input
                id="password"
                type={showPw ? 'text' : 'password'}
                autoComplete="new-password"
                required
                minLength={6}
                value={form.password}
                onChange={set('password')}
                placeholder="Create a strong password"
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
            {/* Live password strength bar */}
            {form.password && (
              <div className="grid grid-cols-3 gap-1.5 mt-2">
                {[1, 2, 3].map((step) => (
                  <div
                    key={step}
                    className={`h-1 rounded-full transition-colors ${
                      step <= pwStrength.level ? pwStrength.color : 'bg-white/10'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={busy}
            className="btn-shimmer group relative overflow-hidden w-full text-white font-semibold text-sm rounded-xl py-3 shadow-lg shadow-[#FF6B4A]/25 hover:shadow-[#FF6B4A]/45 active:scale-[0.98] disabled:opacity-60 transition-all duration-200 inline-flex items-center justify-center gap-2 mt-1"
            style={{ background: 'linear-gradient(135deg, #FF6B4A 0%, #FF8A65 100%)' }}
          >
            {busy && <Loader2 size={15} className="animate-spin" />}
            <span>{busy ? 'Creating account…' : 'Create free account'}</span>
            {!busy && <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-1" />}
          </button>
        </form>

        <p className="text-[11px] text-[#a79fbd]/70 text-center mt-4 leading-relaxed">
          By signing up you agree that uploaded files are auto-deleted after 24 hours and never used to train AI models.
        </p>

        <p className="text-center text-sm text-[#a79fbd] mt-5">
          Already have an account?{' '}
          <Link to="/login" className="text-[#FF8A65] hover:text-[#FF6B4A] hover:underline font-medium transition-colors">
            Sign in
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
