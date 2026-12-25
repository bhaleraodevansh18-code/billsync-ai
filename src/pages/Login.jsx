import { useState } from 'react';
import { Link, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { Loader2, Eye, EyeOff, AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import AuthBackdrop from '../components/AuthBackdrop.jsx';

export default function Login() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';
  const registered = Boolean(location.state?.registered);

  const [form, setForm] = useState({ email: location.state?.email || '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [busy, setBusy] = useState(false);

  if (!loading && user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : from} replace />;
  }

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const signedIn = await login(form.email, form.password);
      navigate(signedIn?.role === 'admin' ? '/admin' : from, { replace: true });
    } catch (err) {
      setError(err.message);
      setShakeKey((k) => k + 1);
    } finally {
      setBusy(false);
    }
  };

  const input =
    'w-full rounded-lg border border-slate-300 bg-white/90 px-3.5 py-2.5 text-sm text-navy placeholder:text-slate2/60 focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 transition-all duration-200';

  return (
    <div className="relative min-h-screen grid place-items-center px-4 py-12 overflow-hidden">
      <AuthBackdrop />

      <div className="relative z-10 w-full max-w-sm">
        {/* Logo */}
        <div className="anim-field-in flex items-center justify-center gap-2.5 mb-8">
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand to-orange-400 text-white grid place-items-center text-sm font-bold shadow-lg shadow-brand/30 animate-pop">
            B
          </span>
          <span className="font-semibold tracking-tight text-xl">
            BillSync<span className="text-brand"> AI</span>
          </span>
        </div>

        {/* Animated gradient-border card */}
        <div key={shakeKey} className={`relative rounded-2xl p-[1px] overflow-hidden shadow-2xl shadow-black/40 anim-card-in ${shakeKey > 0 ? 'anim-shake' : ''}`}>
          {/* Rotating conic border sheen */}
          <div
            className="anim-border-spin pointer-events-none absolute -inset-[120%] opacity-60"
            style={{
              background: 'conic-gradient(from 0deg, transparent 0deg, #ff6d5a 55deg, transparent 120deg, #7c3aed 230deg, transparent 300deg)',
            }}
          />

          <div className="relative rounded-[15px] bg-surface/95 backdrop-blur-xl p-8">
            <div className="anim-field-in" style={{ animationDelay: '70ms' }}>
              <h1 className="text-xl font-semibold tracking-tight mb-1">Welcome back</h1>
              <p className="text-sm text-slate2 mb-6">Sign in to your account</p>
            </div>

            {registered && !error && (
              <div
                role="status"
                className="anim-field-in mb-4 flex items-start gap-2.5 rounded-lg bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-sm text-emerald-700"
              >
                <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
                <span>Account created! Please sign in to continue.</span>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="anim-field-in mb-4 flex items-start gap-2.5 rounded-lg bg-danger border border-red-400/30 px-3.5 py-2.5 text-sm text-red-300"
              >
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={submit} className="space-y-4">
              <div className="anim-field-in" style={{ animationDelay: '130ms' }}>
                <label className="block text-sm font-medium mb-1.5" htmlFor="email">
                  Email or Username
                </label>
                <input
                  id="email"
                  type="text"
                  autoComplete="username"
                  required
                  value={form.email}
                  onChange={set('email')}
                  placeholder="you@example.com or admin"
                  className={input}
                />
              </div>

              <div className="anim-field-in" style={{ animationDelay: '190ms' }}>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-sm font-medium" htmlFor="password">
                    Password
                  </label>
                </div>
                <div className="relative">
                  <input
                    id="password"
                    type={showPw ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={form.password}
                    onChange={set('password')}
                    placeholder="••••••••"
                    className={`${input} pr-10`}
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

              <div className="anim-field-in pt-1" style={{ animationDelay: '250ms' }}>
                <button
                  type="submit"
                  disabled={busy}
                  className="btn-shimmer group relative overflow-hidden w-full bg-brand hover:bg-brand-dark disabled:opacity-60 text-white font-medium text-sm rounded-lg py-2.5 shadow-lg shadow-brand/25 hover:shadow-brand/40 active:scale-[0.98] transition-all duration-200 inline-flex items-center justify-center gap-2"
                >
                  {busy && <Loader2 size={15} className="animate-spin" />}
                  <span>{busy ? 'Signing in…' : 'Sign in'}</span>
                  {!busy && <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-0.5" />}
                </button>
              </div>
            </form>
          </div>
        </div>

        <p className="anim-field-in text-center text-sm text-slate2 mt-5" style={{ animationDelay: '310ms' }}>
          Don't have an account?{' '}
          <Link to="/signup" className="text-brand hover:underline font-medium">
            Create one free
          </Link>
        </p>
      </div>
    </div>
  );
}
