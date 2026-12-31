import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Mail, Calendar, Clock, CreditCard, IndianRupee, Layers, FileText,
  RefreshCw, Loader2, ShieldCheck, ArrowLeft, Download,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { getProfile } from '../api.js';
import { saveBlob } from '../utils/download.js';

const card = 'rounded-xl border border-slate-200 bg-surface p-5';

const PLAN_LABELS = {
  free: 'Free Trial',
  'credit-pack': 'Credit Pack (200 pages)',
  pro: 'CA / Office Pro',
  admin: 'Admin',
};

const fmtDate = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? '—'
    : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

const fmtDateTime = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? '—'
    : d.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

export default function Profile() {
  const { user: authUser } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getProfile();
      setData(res);
    } catch (e) {
      setError(e.message || 'Could not load profile.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const downloadInvoice = (p) =>
    saveBlob(
      `GST TAX INVOICE\r\nInvoice: ${p.id}\r\nDate: ${p.date}\r\nDescription: ${p.desc}\r\nAmount: INR ${p.amount}\r\nPayment: ${p.method}\r\nStatus: ${p.status}\r\n`,
      `${p.id}.txt`,
      'text/plain'
    );

  if (loading && !data) {
    return (
      <div className="min-h-[calc(100vh-4rem)] grid place-items-center">
        <Loader2 size={28} className="animate-spin text-brand" />
      </div>
    );
  }

  const u = data?.user || authUser || {};
  const summary = data?.summary || {
    paymentCount: 0, paidCount: 0, totalSpent: 0, batchCount: 0, totalPages: 0, totalRows: 0,
  };
  const payments = data?.payments || [];
  const recentUploads = data?.recentUploads || [];

  const initials = (u.name || 'U')
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const metrics = [
    {
      icon: CreditCard,
      label: 'Payments Made',
      value: summary.paymentCount,
      sub: `${summary.paidCount} paid transaction${summary.paidCount === 1 ? '' : 's'}`,
    },
    {
      icon: IndianRupee,
      label: 'Total Amount Paid',
      value: `₹${Number(summary.totalSpent || 0).toLocaleString('en-IN')}`,
      sub: 'Across all paid invoices',
    },
    {
      icon: Layers,
      label: 'Pages Remaining',
      value: u.credits ?? 0,
      sub: PLAN_LABELS[u.plan] || u.plan || 'Free Trial',
    },
    {
      icon: FileText,
      label: 'Pages Uploaded',
      value: summary.totalPages,
      sub: `${summary.batchCount} batch${summary.batchCount === 1 ? '' : 'es'} · ${summary.totalRows} rows`,
    },
  ];

  const th = 'px-3 py-2.5 text-left text-xs uppercase tracking-wider text-slate2 font-medium';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-slate2 hover:text-navy transition-colors">
          <ArrowLeft size={15} />
          Back to Dashboard
        </Link>
        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="inline-flex items-center gap-1.5 border border-slate-200 hover:border-brand bg-surface text-sm px-3.5 py-2 rounded-lg transition-colors"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin text-brand' : 'text-brand'} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="mb-6 rounded-lg bg-danger border border-red-400/30 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* User Identity Header */}
      <div className={`${card} flex flex-wrap items-center justify-between gap-6`}>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-brand/20 text-brand border border-brand/40 grid place-items-center text-lg font-bold shrink-0">
            {initials}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl font-semibold tracking-tight">{u.name}</h1>
              <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-brand/15 text-brand border border-brand/30">
                {PLAN_LABELS[u.plan] || u.plan || 'Free Trial'}
              </span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate2">
              <span className="inline-flex items-center gap-1.5 break-all"><Mail size={13} className="shrink-0" />{u.email}</span>
              <span className="inline-flex items-center gap-1.5"><Calendar size={13} className="shrink-0" />Joined {fmtDate(u.createdAt)}</span>
              <span className="inline-flex items-center gap-1.5"><Clock size={13} className="shrink-0" />Last active {fmtDateTime(u.lastActiveAt)}</span>
            </div>
          </div>
        </div>
        <Link
          to="/pricing"
          className="bg-brand hover:bg-brand-dark text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          Upgrade / Buy Pages
        </Link>
      </div>

      {/* 4 Live MongoDB Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mt-5">
        {metrics.map(({ icon: Icon, label, value, sub }) => (
          <div key={label} className={card}>
            <div className="flex items-center justify-between text-sm text-slate2">
              <span>{label}</span>
              <Icon size={17} className="text-brand" />
            </div>
            <div className="text-3xl font-semibold mt-2 tabular-nums">{value}</div>
            <div className="text-xs text-slate2 mt-1">{sub}</div>
          </div>
        ))}
      </div>

      {/* Account Details + Payment History */}
      <div className="grid gap-5 lg:grid-cols-3 mt-5">
        {/* Stored Account Data */}
        <div className={card}>
          <div className="flex items-center gap-2 font-medium mb-4">
            <ShieldCheck size={16} className="text-brand" />
            <h2>Stored Account Data</h2>
          </div>
          <dl className="divide-y divide-slate-100 text-sm">
            {[
              ['Account ID', u.id || '—', true],
              ['Full Name', u.name || '—', false],
              ['Email', u.email || '—', false],
              ['Current Plan', PLAN_LABELS[u.plan] || u.plan || 'Free Trial', false],
              ['Credits Left', `${u.credits ?? 0} pages`, false],
              ['Total Payments', `${summary.paymentCount} time${summary.paymentCount === 1 ? '' : 's'}`, false],
              ['Member Since', fmtDate(u.createdAt), false],
            ].map(([k, v, mono]) => (
              <div key={k} className="py-2.5 flex items-center justify-between gap-3">
                <dt className="text-slate2 text-xs">{k}</dt>
                <dd className={`text-right truncate max-w-[190px] ${mono ? 'font-mono text-xs text-slate2' : 'font-medium text-navy'}`} title={String(v)}>
                  {v}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Payment History */}
        <section className={`${card} lg:col-span-2`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-medium">
              Payment History <span className="text-slate2 font-normal text-sm">· {payments.length} record{payments.length === 1 ? '' : 's'}</span>
            </h2>
            <span className="text-xs text-slate2">Total Paid: <b className="text-navy">₹{Number(summary.totalSpent || 0).toLocaleString('en-IN')}</b></span>
          </div>

          {payments.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate2">
              You have made <b className="text-navy">0 payments</b> so far.{' '}
              <Link to="/pricing" className="text-brand hover:underline font-medium">View plans →</Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[520px]">
                <thead className="border-b border-slate-200">
                  <tr>
                    {['Invoice', 'Date', 'Plan / Pack', 'Amount', 'Status', ''].map((h, i) => (
                      <th key={i} className={th}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p.id} className="border-t border-slate-100">
                      <td className="px-3 py-3 font-mono text-xs">{p.id}</td>
                      <td className="px-3 py-3 text-xs text-slate2 whitespace-nowrap">{p.date}</td>
                      <td className="px-3 py-3">
                        <div className="font-medium">{p.desc}</div>
                        <div className="text-xs text-slate2">{p.method}</div>
                      </td>
                      <td className="px-3 py-3 tabular-nums font-medium">₹{Number(p.amount).toLocaleString('en-IN')}</td>
                      <td className="px-3 py-3">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${p.status === 'Paid' ? 'text-emerald-700 bg-emerald-50' : 'text-yellow-800 bg-warn'}`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right">
                        <button onClick={() => downloadInvoice(p)} className="inline-flex items-center gap-1 text-xs text-brand hover:underline">
                          <Download size={13} /> Invoice
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* Recent Uploads */}
      <section className={`${card} mt-5`}>
        <h2 className="font-medium mb-4">
          Recent Uploads <span className="text-slate2 font-normal text-sm">· {recentUploads.length} batch{recentUploads.length === 1 ? '' : 'es'}</span>
        </h2>
        {recentUploads.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate2">No documents uploaded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[600px]">
              <thead className="border-b border-slate-200">
                <tr>
                  {['Date', 'Batch', 'Doc Type', 'Pages', 'Rows', 'Status', ''].map((h, i) => (
                    <th key={i} className={th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentUploads.map((b) => (
                  <tr key={b.id} className="border-t border-slate-100">
                    <td className="px-3 py-3 text-xs text-slate2 whitespace-nowrap">{b.date}</td>
                    <td className="px-3 py-3 font-medium">{b.name}</td>
                    <td className="px-3 py-3 text-slate2">{b.docType}</td>
                    <td className="px-3 py-3 tabular-nums">{b.pages}</td>
                    <td className="px-3 py-3 tabular-nums">{b.rowCount ?? 0}</td>
                    <td className="px-3 py-3">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${b.status === 'Completed' ? 'text-emerald-700 bg-emerald-50' : 'text-yellow-800 bg-warn'}`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-right">
                      <Link to="/converter" state={{ batchId: b.batchId, fileNames: [b.name] }} className="text-xs text-brand hover:underline">
                        Open
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
