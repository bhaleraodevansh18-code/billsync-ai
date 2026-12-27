import { useCallback, useEffect, useState } from 'react';
import {
  ShieldCheck, Users, FileText, CreditCard, IndianRupee, RefreshCw,
  Search, Loader2, AlertCircle, Eye, EyeOff, Plus, CheckCircle2, Activity,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { getAdminOverview, updateAdminUser, createAdminPayment } from '../api.js';

const card = 'rounded-xl border border-slate-200 bg-surface p-5';
const inputCls =
  'w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy placeholder:text-slate2/60 focus:outline-none focus:border-brand transition-colors';

const fmtDate = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

const fmtRelative = (iso) => {
  if (!iso) return 'Never';
  const diffMin = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return fmtDate(iso);
};

function AdminLoginGate() {
  const { user, login, logout } = useAuth();
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const signedIn = await login(form.username, form.password);
      if (signedIn?.role !== 'admin') {
        setError('This account does not have admin privileges.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] grid place-items-center px-4 py-12 overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-dots opacity-70" />
      <div className="relative w-full max-w-sm">
        <div className="flex items-center justify-center gap-2 mb-8">
          <span className="w-9 h-9 rounded-lg bg-brand text-white grid place-items-center">
            <ShieldCheck size={20} />
          </span>
          <span className="font-semibold tracking-tight text-lg">
            billsysncai<span className="text-brand"> Admin</span>
          </span>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-surface p-8 shadow-lg shadow-black/25">
          <h1 className="text-xl font-semibold tracking-tight mb-1">Admin Panel Login</h1>
          <p className="text-sm text-slate2 mb-6">
            Enter your admin username and password to open the control panel.
          </p>

          {user && user.role !== 'admin' && (
            <div className="mb-4 rounded-lg bg-warn border border-yellow-600/30 px-3.5 py-2.5 text-xs text-yellow-700 flex items-center justify-between gap-2">
              <span>Signed in as <strong>{user.email}</strong> (non-admin).</span>
              <button type="button" onClick={logout} className="underline font-medium shrink-0">Sign out</button>
            </div>
          )}

          {error && (
            <div role="alert" className="mb-4 flex items-start gap-2.5 rounded-lg bg-danger border border-red-400/30 px-3.5 py-2.5 text-sm text-red-300">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5" htmlFor="admin-user">
                Admin Username or Email
              </label>
              <input
                id="admin-user"
                type="text"
                autoComplete="username"
                required
                value={form.username}
                onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
                placeholder="admin"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5" htmlFor="admin-pw">
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-pw"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  placeholder="••••••••"
                  className={`${inputCls} pr-10`}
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
              {busy ? 'Signing in…' : 'Open Admin Panel'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function Admin() {
  const { user, loading: authLoading } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('users');
  const [query, setQuery] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [showAddPay, setShowAddPay] = useState(false);
  const [payForm, setPayForm] = useState({
    userName: '', userEmail: '', desc: 'CA / Office Pro — monthly', method: 'UPI (Razorpay)', amount: '499', status: 'Paid',
  });
  const [payMsg, setPayMsg] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getAdminOverview();
      setData(res);
    } catch (e) {
      setError(e.message || 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === 'admin') load();
  }, [user, load]);

  if (authLoading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] grid place-items-center">
        <Loader2 size={28} className="animate-spin text-brand" />
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return <AdminLoginGate />;
  }

  const addCredits = async (u, delta = 50) => {
    setBusyId(u.id);
    try {
      await updateAdminUser(u.id, { credits: (u.credits || 0) + delta });
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusyId(null);
    }
  };

  const changePlan = async (u, plan) => {
    setBusyId(u.id);
    try {
      await updateAdminUser(u.id, { plan });
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusyId(null);
    }
  };

  const submitPayment = async (e) => {
    e.preventDefault();
    setPayMsg('');
    try {
      await createAdminPayment({ ...payForm, amount: Number(payForm.amount) });
      setPayForm({ userName: '', userEmail: '', desc: 'CA / Office Pro — monthly', method: 'UPI (Razorpay)', amount: '499', status: 'Paid' });
      setShowAddPay(false);
      setPayMsg('Payment recorded in MongoDB.');
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const stats = data?.stats || {
    totalUsers: 0, activeNow: 0, active24h: 0, totalUploads: 0,
    totalPagesUploaded: 0, totalRowsExtracted: 0, payingUsers: 0, totalPayments: 0, totalRevenue: 0,
  };

  const q = query.trim().toLowerCase();
  const filteredUsers = (data?.users || []).filter(
    (u) => !q || `${u.name} ${u.email} ${u.plan} ${u.role}`.toLowerCase().includes(q)
  );
  const filteredUploads = (data?.uploads || []).filter(
    (b) => !q || `${b.name} ${b.userName} ${b.userEmail} ${b.docType} ${b.status}`.toLowerCase().includes(q)
  );
  const filteredPayments = (data?.payments || []).filter(
    (p) => !q || `${p.invoiceId} ${p.userName} ${p.userEmail} ${p.desc} ${p.method} ${p.status}`.toLowerCase().includes(q)
  );

  const kpis = [
    {
      icon: Users,
      label: 'Registered Users',
      value: stats.totalUsers,
      sub: `${stats.activeNow} active now · ${stats.active24h} in 24h`,
    },
    {
      icon: FileText,
      label: 'Pages Uploaded',
      value: stats.totalPagesUploaded,
      sub: `${stats.totalUploads} batches · ${stats.totalRowsExtracted} rows extracted`,
    },
    {
      icon: CreditCard,
      label: 'Paying Users',
      value: stats.payingUsers,
      sub: `${stats.totalPayments} paid transactions`,
    },
    {
      icon: IndianRupee,
      label: 'Total Revenue',
      value: `₹${stats.totalRevenue.toLocaleString('en-IN')}`,
      sub: 'Live from MongoDB payments',
    },
  ];

  const th = 'px-3 py-2.5 text-left font-medium text-xs uppercase tracking-wider text-slate2';

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-medium text-brand bg-brand/10 border border-brand/30 rounded-full px-3 py-1 mb-2">
            <ShieldCheck size={14} />
            Admin Control Panel · MongoDB Live
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Platform Analytics & Management</h1>
          <p className="text-sm text-slate2 mt-1">
            Monitor active users, uploaded pages, extracted data batches, and customer payments.
          </p>
        </div>

        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="inline-flex items-center gap-2 border border-slate-200 hover:border-brand bg-surface text-sm px-4 py-2 rounded-lg transition-colors"
        >
          <RefreshCw size={15} className={loading ? 'animate-spin text-brand' : 'text-brand'} />
          Refresh Data
        </button>
      </div>

      {error && (
        <div role="alert" className="mt-5 flex items-center gap-2.5 rounded-lg bg-danger border border-red-400/30 px-4 py-3 text-sm text-red-300">
          <AlertCircle size={16} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {payMsg && (
        <div className="mt-5 flex items-center gap-2.5 rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle2 size={16} className="shrink-0" />
          <span>{payMsg}</span>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mt-7">
        {kpis.map(({ icon: Icon, label, value, sub }) => (
          <div key={label} className={card}>
            <div className="flex items-center justify-between text-sm text-slate2">
              <span>{label}</span>
              <Icon size={18} className="text-brand" />
            </div>
            <div className="text-3xl font-semibold mt-2 tabular-nums">{value}</div>
            <div className="text-xs text-slate2 mt-1.5 flex items-center gap-1.5">
              <Activity size={12} className="text-emerald-700 shrink-0" />
              <span>{sub}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs & Search */}
      <div className={`${card} mt-6`}>
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="flex flex-wrap gap-2">
            {[
              ['users', `Users (${data?.users?.length || 0})`],
              ['uploads', `Uploads & Pages (${data?.uploads?.length || 0})`],
              ['payments', `Payments (${data?.payments?.length || 0})`],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => { setTab(id); setQuery(''); }}
                className={`text-sm px-3.5 py-2 rounded-lg font-medium transition-colors ${
                  tab === id
                    ? 'bg-brand text-white'
                    : 'bg-white border border-slate-200 text-slate2 hover:text-navy hover:border-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate2" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${tab}…`}
                className="w-full text-sm border border-slate-300 bg-white rounded-lg pl-9 pr-3 py-2 focus:outline-none focus:border-brand"
              />
            </div>
            {tab === 'payments' && (
              <button
                type="button"
                onClick={() => setShowAddPay((v) => !v)}
                className="inline-flex items-center gap-1.5 bg-brand hover:bg-brand-dark text-white text-sm font-medium px-3.5 py-2 rounded-lg shrink-0"
              >
                <Plus size={15} />
                Add Payment
              </button>
            )}
          </div>
        </div>

        {/* Add Payment Form */}
        {tab === 'payments' && showAddPay && (
          <form onSubmit={submitPayment} className="mt-4 p-4 rounded-xl bg-white border border-slate-200 grid gap-3 sm:grid-cols-3">
            <input required placeholder="Customer Name" value={payForm.userName} onChange={(e) => setPayForm((f) => ({ ...f, userName: e.target.value }))} className={inputCls} />
            <input required type="email" placeholder="Customer Email" value={payForm.userEmail} onChange={(e) => setPayForm((f) => ({ ...f, userEmail: e.target.value }))} className={inputCls} />
            <input required placeholder="Plan / Pack" value={payForm.desc} onChange={(e) => setPayForm((f) => ({ ...f, desc: e.target.value }))} className={inputCls} />
            <input required placeholder="Payment Method" value={payForm.method} onChange={(e) => setPayForm((f) => ({ ...f, method: e.target.value }))} className={inputCls} />
            <input required type="number" min="1" placeholder="Amount (₹)" value={payForm.amount} onChange={(e) => setPayForm((f) => ({ ...f, amount: e.target.value }))} className={inputCls} />
            <div className="flex gap-2">
              <select value={payForm.status} onChange={(e) => setPayForm((f) => ({ ...f, status: e.target.value }))} className={inputCls}>
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
                <option value="Failed">Failed</option>
              </select>
              <button type="submit" className="bg-brand hover:bg-brand-dark text-white text-sm font-medium px-4 rounded-lg shrink-0">
                Save
              </button>
            </div>
          </form>
        )}

        {/* Users Table */}
        {tab === 'users' && (
          <div className="overflow-x-auto mt-4">
            <table className="w-full text-sm min-w-[820px]">
              <thead className="border-b border-slate-200">
                <tr>
                  {['User', 'Role', 'Plan', 'Credits', 'Pages Uploaded', 'Total Paid', 'Last Active', 'Joined', 'Actions'].map((h) => (
                    <th key={h} className={th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 && (
                  <tr><td colSpan={9} className="px-3 py-10 text-center text-slate2">No users found.</td></tr>
                )}
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="border-t border-slate-100 hover:bg-white/50">
                    <td className="px-3 py-3">
                      <div className="font-medium text-navy">{u.name}</div>
                      <div className="text-xs text-slate2">{u.email}{u.username ? ` · @${u.username}` : ''}</div>
                    </td>
                    <td className="px-3 py-3">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${u.role === 'admin' ? 'bg-brand/15 text-brand' : 'bg-slate-100 text-slate2'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      {u.role === 'admin' ? (
                        <span className="text-xs text-slate2">admin</span>
                      ) : (
                        <select
                          value={u.plan}
                          disabled={busyId === u.id}
                          onChange={(e) => changePlan(u, e.target.value)}
                          className="text-xs bg-white border border-slate-300 rounded px-2 py-1 text-navy"
                        >
                          <option value="free">free</option>
                          <option value="credit-pack">credit-pack</option>
                          <option value="pro">pro</option>
                        </select>
                      )}
                    </td>
                    <td className="px-3 py-3 tabular-nums font-medium">{u.credits}</td>
                    <td className="px-3 py-3 tabular-nums">{u.pagesUploaded} <span className="text-xs text-slate2">({u.uploadCount} batches)</span></td>
                    <td className="px-3 py-3 tabular-nums">₹{(u.totalPaid || 0).toLocaleString('en-IN')}</td>
                    <td className="px-3 py-3 text-xs text-slate2 whitespace-nowrap">{fmtRelative(u.lastActiveAt)}</td>
                    <td className="px-3 py-3 text-xs text-slate2 whitespace-nowrap">{fmtDate(u.createdAt)}</td>
                    <td className="px-3 py-3">
                      {u.role !== 'admin' && (
                        <button
                          type="button"
                          disabled={busyId === u.id}
                          onClick={() => addCredits(u, 50)}
                          className="text-xs text-brand hover:underline font-medium whitespace-nowrap"
                        >
                          +50 Credits
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Uploads Table */}
        {tab === 'uploads' && (
          <div className="overflow-x-auto mt-4">
            <table className="w-full text-sm min-w-[780px]">
              <thead className="border-b border-slate-200">
                <tr>
                  {['Date', 'User', 'Batch / File', 'Doc Type', 'Files', 'Pages', 'Rows Extracted', 'Status'].map((h) => (
                    <th key={h} className={th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredUploads.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-3 py-10 text-center text-slate2">
                      No document uploads recorded yet. Upload files in the Converter to see live batches here.
                    </td>
                  </tr>
                )}
                {filteredUploads.map((b) => (
                  <tr key={b.id} className="border-t border-slate-100 hover:bg-white/50">
                    <td className="px-3 py-3 text-xs text-slate2 whitespace-nowrap">{fmtDate(b.createdAt)}</td>
                    <td className="px-3 py-3">
                      <div className="font-medium">{b.userName}</div>
                      <div className="text-xs text-slate2">{b.userEmail}</div>
                    </td>
                    <td className="px-3 py-3 font-medium">{b.name}</td>
                    <td className="px-3 py-3 text-slate2 whitespace-nowrap">{b.docType}</td>
                    <td className="px-3 py-3 tabular-nums">{b.files}</td>
                    <td className="px-3 py-3 tabular-nums font-medium">{b.pages}</td>
                    <td className="px-3 py-3 tabular-nums">{b.rowCount}</td>
                    <td className="px-3 py-3">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium whitespace-nowrap ${b.status === 'Completed' ? 'text-emerald-700 bg-emerald-50' : 'text-yellow-800 bg-warn'}`}>
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Payments Table */}
        {tab === 'payments' && (
          <div className="overflow-x-auto mt-4">
            <table className="w-full text-sm min-w-[760px]">
              <thead className="border-b border-slate-200">
                <tr>
                  {['Invoice ID', 'Date', 'Customer', 'Plan / Pack', 'Method', 'Amount (₹)', 'Status'].map((h) => (
                    <th key={h} className={th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredPayments.length === 0 && (
                  <tr><td colSpan={7} className="px-3 py-10 text-center text-slate2">No payments recorded.</td></tr>
                )}
                {filteredPayments.map((p) => (
                  <tr key={p.id} className="border-t border-slate-100 hover:bg-white/50">
                    <td className="px-3 py-3 font-mono text-xs">{p.invoiceId}</td>
                    <td className="px-3 py-3 text-xs text-slate2 whitespace-nowrap">{p.date}</td>
                    <td className="px-3 py-3">
                      <div className="font-medium">{p.userName}</div>
                      <div className="text-xs text-slate2">{p.userEmail}</div>
                    </td>
                    <td className="px-3 py-3">{p.desc}</td>
                    <td className="px-3 py-3 text-slate2">{p.method}</td>
                    <td className="px-3 py-3 tabular-nums font-medium">₹{Number(p.amount).toLocaleString('en-IN')}</td>
                    <td className="px-3 py-3">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                        p.status === 'Paid'
                          ? 'text-emerald-700 bg-emerald-50'
                          : p.status === 'Pending'
                            ? 'text-yellow-800 bg-warn'
                            : 'text-red-300 bg-danger'
                      }`}>
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
