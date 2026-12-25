import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Loader2, Eye, EyeOff, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const PERKS = [
  '10 free pages — no credit card needed',
  'GST invoices, bank statements & lorry receipts',
  'Excel + Tally Prime XML export',
  'Files auto-deleted after 24 hours',
];

export default function Signup() {
  const { user, loading, signup } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!loading && user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/'} replace />;
  }

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setBusy(true);
    try {
      await signup(form.name, form.email, form.password);
      navigate('/login', { replace: true, state: { registered: true, email: form.email.trim() } });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const input =
    'w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy placeholder:text-slate2/60 focus:outline-none focus:border-brand transition-colors';

  return (
    <div className="relative min-h-[calc(100vh-4rem)] overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-dots opacity-70" />

      <div className="relative min-h-[calc(100vh-4rem)] grid lg:grid-cols-2 place-items-center px-4 py-12 gap-8 max-w-5xl mx-auto">
        {/* Left: perks */}
        <div className="hidden lg:block w-full">
          <div className="flex items-center gap-2 mb-8">
            <span className="w-8 h-8 rounded-lg bg-brand text-white grid place-items-center text-sm font-bold">B</span>
            <span className="font-semibold tracking-tight text-lg">
              BillSync<span className="text-brand"> AI</span>
            </span>
          </div>
          <h2 className="text-3xl font-semibold tracking-tight leading-snug mb-4">
            Stop typing bills.<br />
            <span className="bg-gradient-to-r from-brand to-orange-300 bg-clip-text text-transparent">
              Convert in 30 seconds.
            </span>
          </h2>
          <p className="text-slate2 mb-8">Built for Indian CAs, GST practitioners and transport firms.</p>
          <ul className="space-y-3">
            {PERKS.map((p) => (
              <li key={p} className="flex items-center gap-3 text-sm">
                <CheckCircle2 size={17} className="text-brand shrink-0" />
                {p}
              </li>
            ))}
          </ul>
        </div>

        {/* Right: form */}
        <div className="w-full max-w-sm">
          {/* Logo (mobile only) */}
          <div className="flex items-center justify-center gap-2 mb-8 lg:hidden">
            <span className="w-8 h-8 rounded-lg bg-brand text-white grid place-items-center text-sm font-bold">B</span>
            <span className="font-semibold tracking-tight text-lg">
              BillSync<span className="text-brand"> AI</span>
            </span>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-surface p-8 shadow-lg shadow-black/25">
            <h1 className="text-xl font-semibold tracking-tight mb-1">Create your account</h1>
            <p className="text-sm text-slate2 mb-6">Free — 10 pages, no credit card</p>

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
                <label className="block text-sm font-medium mb-1.5" htmlFor="name">
                  Full name
                </label>
                <input
                  id="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={form.name}
                  onChange={set('name')}
                  placeholder="Rajesh Kumar"
                  className={input}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5" htmlFor="email">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={form.email}
                  onChange={set('email')}
                  placeholder="you@example.com"
                  className={input}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5" htmlFor="password">
                  Password <span className="text-slate2 font-normal">(min 6 characters)</span>
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPw ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    minLength={6}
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
                {busy ? 'Creating account…' : 'Create free account'}
              </button>
            </form>

            <p className="text-xs text-slate2 text-center mt-4">
              By signing up you agree that your files are auto-deleted after 24 hours and never used to train models.
            </p>
          </div>

          <p className="text-center text-sm text-slate2 mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-brand hover:underline font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
