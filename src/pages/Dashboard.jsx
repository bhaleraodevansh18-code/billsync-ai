import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Layers, FileCheck2, Clock, Plus, Upload, Landmark, Truck, AlertTriangle,
  Search, Loader2, RefreshCw, CheckCircle2, CreditCard,
} from 'lucide-react';
import Toast from '../components/Toast.jsx';
import { saveBlob } from '../utils/download.js';
import { useAuth } from '../context/AuthContext.jsx';
import { getDashboard } from '../api.js';

const MINUTES_SAVED_PER_PAGE = 2;
const statusCls = {
  Completed: 'text-emerald-700 bg-emerald-50',
  'Needs Review': 'text-yellow-800 bg-warn',
};
const link = 'text-brand hover:underline whitespace-nowrap';
const card = 'rounded-xl border border-slate-200 bg-surface p-5';

const fmtRelative = (iso) => {
  if (!iso) return '';
  const diffMin = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
};

function BarChart({ data }) {
  const max = Math.max(...data, 1);
  return (
    <div className="flex items-end gap-1.5 h-36">
      {data.map((v, i) => (
        <div key={i} className="flex-1 flex flex-col justify-end h-full group relative">
          <div
            className="rounded-t bg-brand/40 group-hover:bg-brand transition-colors"
            style={{ height: `${(v / max) * 100}%`, minHeight: v ? 4 : 2 }}
          />
          <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs bg-navy text-white rounded px-1.5 py-0.5 opacity-0 group-hover:opacity-100 pointer-events-none">
            {v}
          </span>
        </div>
      ))}
    </div>
  );
}

function Donut({ items }) {
  const total = items.reduce((s, i) => s + i.value, 0) || 1;
  let acc = 0;
  const R = 15.9155;
  return (
    <svg viewBox="0 0 42 42" className="w-32 h-32 -rotate-90 shrink-0">
      <circle cx="21" cy="21" r={R} fill="none" stroke="#2c2540" strokeWidth="6" />
      {items.map((i) => {
        const len = (i.value / total) * 100;
        const el = (
          <circle
            key={i.label}
            cx="21"
            cy="21"
            r={R}
            fill="none"
            stroke={i.color}
            strokeWidth="6"
            strokeDasharray={`${len} ${100 - len}`}
            strokeDashoffset={-acc}
          />
        );
        acc += len;
        return el;
      })}
    </svg>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getDashboard();
      setData(res);
    } catch (e) {
      setError(e.message || 'Could not load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const invoice = (b) =>
    saveBlob(
      `GST TAX INVOICE\r\nInvoice: ${b.id}\r\nDate: ${b.date}\r\nDescription: ${b.desc}\r\nAmount: INR ${b.amount}\r\nPayment: ${b.method}\r\nStatus: ${b.status}\r\n`,
      `${b.id}.txt`,
      'text/plain'
    );

  if (loading && !data) {
    return (
      <div className="min-h-[calc(100vh-4rem)] grid place-items-center">
        <Loader2 size={28} className="animate-spin text-brand" />
      </div>
    );
  }

  const statsData = data?.stats || {
    pagesRemaining: user?.credits ?? 0,
    convertedThisMonth: 0,
    totalPagesUploaded: user?.pagesUploaded ?? 0,
    totalBatches: 0,
  };
  const plan = data?.plan || {
    id: user?.plan || 'free',
    name: user?.plan === 'pro' ? 'CA / Office Pro' : user?.plan === 'credit-pack' ? 'Credit Pack' : 'Free Trial',
    priceLabel: user?.plan === 'pro' ? '₹499 / mo' : user?.plan === 'credit-pack' ? '₹199' : '₹0',
    billingCycle: 'Active',
    used: statsData.totalPagesUploaded,
    total: Math.max((statsData.pagesRemaining || 0) + (statsData.totalPagesUploaded || 0), 10),
    status: 'Active',
    purchasedAt: null,
  };
  const dailyPages = data?.dailyPages || Array(14).fill(0);
  const docTypeBreakdown = data?.docTypeBreakdown || [];
  const attention = data?.attention || [];
  const recentBatches = data?.recentBatches || [];
  const activity = data?.activity || [];
  const billing = data?.billing || [];

  const hours = ((statsData.totalPagesUploaded * MINUTES_SAVED_PER_PAGE) / 60).toFixed(1);
  const pct = plan.total > 0 ? Math.min(100, Math.round((plan.used / plan.total) * 100)) : 0;
  const totalDocs = docTypeBreakdown.reduce((s, i) => s + i.value, 0);
  const last14Total = dailyPages.reduce((a, b) => a + b, 0);

  const stats = [
    {
      icon: Layers,
      label: 'Pages Remaining',
      value: statsData.pagesRemaining,
      extra: <Link to="/pricing" className="text-sm text-brand hover:underline">+ Buy More</Link>,
    },
    {
      icon: FileCheck2,
      label: 'Pages Converted This Month',
      value: statsData.convertedThisMonth,
      extra: <span className="text-sm text-slate2">{statsData.totalBatches} total batch{statsData.totalBatches === 1 ? '' : 'es'}</span>,
    },
    {
      icon: Clock,
      label: 'Estimated Hours Saved',
      value: `~${hours} hrs`,
      extra: <span className="text-sm text-slate2">~{MINUTES_SAVED_PER_PAGE} mins per page</span>,
    },
  ];

  const th = 'px-3 py-2 font-normal text-left';
  const filters = [['All', 'all'], ['GST Invoices', 'GST Invoice'], ['Bank Statements', 'Bank Statement'], ['Transport LR', 'Transport LR']];
  const q = query.trim().toLowerCase();
  const visible = recentBatches.filter(
    (b) => (filter === 'all' || b.docType === filter) && (!q || `${b.name} ${b.docType}`.toLowerCase().includes(q))
  );

  return (
    <div className="max-w-6xl mx-auto px-6 pt-12 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-slate2 mt-1">
            Welcome back{user?.name ? `, ${user.name}` : ''}. Here is your live conversion activity.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={load}
            disabled={loading}
            className="inline-flex items-center gap-1.5 border border-slate-200 hover:border-brand bg-surface text-sm px-3.5 py-2.5 rounded-lg transition-colors"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin text-brand' : 'text-brand'} />
            Refresh
          </button>
          <Link to="/" className="inline-flex items-center gap-2 bg-brand hover:bg-brand-dark text-white text-sm px-4 py-2.5 rounded-lg">
            <Plus size={16} />
            New Conversion Batch
          </Link>
        </div>
      </div>

      {error && (
        <div className="mt-6 rounded-lg bg-danger border border-red-400/30 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3 mt-8">
        {stats.map(({ icon: Icon, label, value, extra }) => (
          <div key={label} className={card}>
            <div className="flex items-center justify-between text-sm text-slate2">
              {label}
              <Icon size={18} className="text-brand" />
            </div>
            <div className="text-3xl font-semibold mt-2 tabular-nums">{value}</div>
            <div className="mt-1 h-5">{extra}</div>
          </div>
        ))}
      </div>

      {/* Chart + Current Plan */}
      <div className="grid gap-4 lg:grid-cols-3 mt-4">
        <div className={`${card} lg:col-span-2`}>
          <div className="flex items-baseline justify-between mb-6">
            <h2 className="font-medium">Pages converted · last 14 days</h2>
            <span className="text-sm text-slate2">{last14Total} page{last14Total === 1 ? '' : 's'}</span>
          </div>
          <BarChart data={dailyPages} />
          <div className="flex justify-between text-xs text-slate2 mt-2">
            <span>14 days ago</span>
            <span>Today</span>
          </div>
        </div>

        <div className={card}>
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs text-slate2 uppercase tracking-wider">Current Plan</span>
              <h2 className="font-semibold text-lg mt-0.5">{plan.name}</h2>
            </div>
            <span className="text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full font-medium">
              {plan.status}
            </span>
          </div>
          <div className="text-sm text-slate2 mt-1">
            {plan.priceLabel} · {plan.billingCycle}
          </div>
          <div className="mt-5 text-sm text-slate2 flex justify-between">
            <span>Pages used</span>
            <span className="tabular-nums">{plan.used} / {plan.total}</span>
          </div>
          <div className="h-2 rounded bg-slate-100 mt-2 overflow-hidden">
            <div className="h-full bg-brand transition-all" style={{ width: `${pct}%` }} />
          </div>
          <p className="text-xs text-slate2 mt-2">
            {pct}% used · {statsData.pagesRemaining} pages remaining
            {plan.purchasedAt ? ` · last billed ${plan.purchasedAt}` : ''}
          </p>
          <Link
            to="/pricing"
            className="mt-5 block text-center text-sm border border-slate-300 hover:border-brand rounded-lg py-2 transition-colors"
          >
            {plan.id === 'free' ? 'Upgrade plan' : 'Manage plan'}
          </Link>
        </div>
      </div>

      {/* Quick actions + breakdown + attention */}
      <div className="grid gap-4 lg:grid-cols-3 mt-4">
        <div className={card}>
          <h2 className="font-medium mb-4">Quick start</h2>
          <div className="space-y-2">
            {[
              [Upload, 'GST invoices', '/'],
              [Landmark, 'Bank statement', '/bank-statement-pdf-to-excel-india'],
              [Truck, 'Transport LR', '/transport-lr-bilty-to-excel'],
            ].map(([Icon, l, to]) => (
              <Link key={l} to={to} className="flex items-center gap-3 rounded-lg border border-slate-100 hover:border-brand px-3 py-2.5 text-sm">
                <Icon size={16} className="text-brand" />
                {l}
              </Link>
            ))}
          </div>
        </div>

        <div className={card}>
          <h2 className="font-medium mb-4">By document type</h2>
          {totalDocs === 0 ? (
            <div className="py-8 text-center text-sm text-slate2">
              No documents converted yet. Upload a PDF or image to see your breakdown.
            </div>
          ) : (
            <div className="flex items-center gap-5">
              <Donut items={docTypeBreakdown} />
              <ul className="space-y-2 text-sm">
                {docTypeBreakdown.map((i) => (
                  <li key={i.label} className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: i.color }} />
                    <span>{i.label}</span>
                    <span className="text-slate2">{Math.round((i.value / totalDocs) * 100)}%</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className={card}>
          <h2 className="font-medium mb-4">Needs your attention</h2>
          {attention.length === 0 ? (
            <div className="py-8 flex flex-col items-center text-center gap-2 text-sm text-slate2">
              <CheckCircle2 size={22} className="text-emerald-700" />
              <span>All clear — no batches need review.</span>
            </div>
          ) : (
            <ul className="space-y-3">
              {attention.map((a) => (
                <li key={a.id} className="flex gap-3 text-sm">
                  <AlertTriangle size={16} className="mt-0.5 shrink-0 text-yellow-600" />
                  <div>
                    <div>{a.text}</div>
                    <Link to="/converter" state={{ batchId: a.batchId, fileNames: [a.batch] }} className="text-xs text-brand hover:underline">
                      {a.batch} →
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Recent Batches */}
      <section className={`${card} mt-4`}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="font-medium">
            Recent batches <span className="text-slate2 font-normal text-sm">· {visible.length} of {recentBatches.length}</span>
          </h2>
          <div className="relative w-full sm:w-64">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search batch…"
              className="w-full text-sm border border-slate-200 bg-white rounded-lg pl-9 pr-3 py-2 focus:outline-none focus:border-brand"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-2 mb-4">
          {filters.map(([label, value]) => (
            <button
              key={label}
              onClick={() => setFilter(value)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                filter === value ? 'bg-navy text-white border-navy' : 'border-slate-200 text-slate2 hover:border-brand'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[700px]">
            <thead className="text-slate2">
              <tr>
                {['Date', 'Batch Name', 'Doc Type', 'Pages', 'Rows', 'Status', 'Action'].map((h) => (
                  <th key={h} className={th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-3 py-10 text-center text-slate2">
                    {recentBatches.length === 0 ? (
                      <span>
                        No conversion batches yet.{' '}
                        <Link to="/" className="text-brand hover:underline font-medium">Upload your first document →</Link>
                      </span>
                    ) : (
                      'No batches match your search.'
                    )}
                  </td>
                </tr>
              )}
              {visible.map((b) => (
                <tr key={b.id} className="border-t border-slate-100 hover:bg-white/40">
                  <td className="px-3 py-3 whitespace-nowrap text-slate2">{b.date}</td>
                  <td className="px-3 py-3">
                    <div className="font-medium">{b.name}</div>
                    <div className="text-xs text-slate2">{b.files} file{b.files > 1 ? 's' : ''}</div>
                  </td>
                  <td className="px-3 py-3 text-slate2 whitespace-nowrap">{b.docType}</td>
                  <td className="px-3 py-3 tabular-nums">{b.pages}</td>
                  <td className="px-3 py-3 tabular-nums">{b.rowCount ?? 0}</td>
                  <td className="px-3 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium whitespace-nowrap ${statusCls[b.status] || 'bg-slate-100 text-slate2'}`}>
                      {b.status}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <Link to="/converter" state={{ batchId: b.batchId, fileNames: [b.name] }} className={link}>
                      Open
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Activity + Billing */}
      <div className="grid gap-4 lg:grid-cols-3 mt-4">
        <div className={card}>
          <h2 className="font-medium mb-4">Recent activity</h2>
          {activity.length === 0 ? (
            <p className="text-sm text-slate2 py-6 text-center">No activity recorded yet.</p>
          ) : (
            <ul className="space-y-4">
              {activity.map((e) => (
                <li key={e.id} className="flex gap-3 text-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand mt-2 shrink-0" />
                  <div>
                    <div>{e.text}</div>
                    <div className="text-xs text-slate2">{fmtRelative(e.createdAt)}</div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <section className={`${card} lg:col-span-2`}>
          <h2 className="font-medium mb-3">Billing history</h2>
          {billing.length === 0 ? (
            <div className="py-8 flex flex-col items-center text-center gap-2 text-sm text-slate2">
              <CreditCard size={22} className="text-slate2" />
              <span>No payments yet — you are currently on the <strong>{plan.name}</strong> plan.</span>
              <Link to="/pricing" className="text-brand hover:underline font-medium mt-1">View plans & credit packs →</Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[460px]">
                <thead className="text-slate2">
                  <tr>
                    {['Date', 'Plan / Pack', 'Amount (₹)', 'Status', ''].map((h, i) => (
                      <th key={i} className={th}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {billing.map((b) => (
                    <tr key={b.id} className="border-t border-slate-100">
                      <td className="px-3 py-3 whitespace-nowrap text-slate2">{b.date}</td>
                      <td className="px-3 py-3">
                        {b.desc}
                        <div className="text-xs text-slate2">{b.method}</div>
                      </td>
                      <td className="px-3 py-3 tabular-nums">₹{Number(b.amount).toLocaleString('en-IN')}</td>
                      <td className="px-3 py-3">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${b.status === 'Paid' ? 'text-emerald-700 bg-emerald-50' : 'text-yellow-800 bg-warn'}`}>
                          {b.status}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right">
                        <button onClick={() => invoice(b)} className={link}>Download GST Invoice</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
      <Toast message={toast} onClose={() => setToast(null)} />
    </div>
  );
}
