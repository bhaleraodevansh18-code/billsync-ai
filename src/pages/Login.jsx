import { useState } from 'react';
import { Link, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { Loader2, Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';
  const registered = Boolean(location.state?.registered);

  const [form, setForm] = useState({ email: location.state?.email || '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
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
    } finally {
      setBusy(false);
    }
  };

  const input =
    'w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy placeholder:text-slate2/60 focus:outline-none focus:border-brand transition-colors';

  return (
    <div className="relative min-h-[calc(100vh-4rem)] grid place-items-center px-4 py-12 overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-dots opacity-70" />

      <div className="relative w-full max-w-sm">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <span className="w-8 h-8 rounded-lg bg-brand text-white grid place-items-center text-sm font-bold">B</span>
          <span className="font-semibold tracking-tight text-lg">
            BillSync<span className="text-brand"> AI</span>
          </span>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-surface p-8 shadow-lg shadow-black/25">
          <h1 className="text-xl font-semibold tracking-tight mb-1">Welcome back</h1>
          <p className="text-sm text-slate2 mb-6">Sign in to your account</p>

          {registered && !error && (
            <div
              role="status"
              className="mb-4 flex items-start gap-2.5 rounded-lg bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-sm text-emerald-700"
            >
              <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
              <span>Account created! Please sign in to continue.</span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2.5 rounded-lg bg-danger border border-red-400/30 px-3.5 py-2.5 text-sm text-red-300"
            >
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            <div>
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

            <div>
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
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate2 hover:text-navy"
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full bg-brand hover:bg-brand-dark disabled:opacity-60 text-white font-medium text-sm rounded-lg py-2.5 transition-colors inline-flex items-center justify-center gap-2"
            >
              {busy && <Loader2 size={15} className="animate-spin" />}
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-slate2 mt-5">
          Don't have an account?{' '}
          <Link to="/signup" className="text-brand hover:underline font-medium">
            Create one free
          </Link>
        </p>
      </div>
    </div>
  );
}
