import { Link } from 'react-router-dom';
import { X, Zap, CheckCircle2 } from 'lucide-react';

export default function UpgradeModal({ onClose }) {
  return (
    <div className="fixed inset-0 z-[80] bg-black/60 backdrop-blur-sm grid place-items-center p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Free limit reached"
        className="bg-surface border border-slate-200 rounded-2xl w-full max-w-md shadow-2xl p-8 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} aria-label="Close" className="absolute top-4 right-4 p-1.5 text-slate2 hover:text-navy">
          <X size={18} />
        </button>

        <div className="w-12 h-12 rounded-full bg-brand/10 grid place-items-center mx-auto mb-4">
          <Zap size={22} className="text-brand" />
        </div>

        <h2 className="text-xl font-semibold tracking-tight">You've used your 10 free pages</h2>
        <p className="text-sm text-slate2 mt-2 mb-6">
          Choose a plan to keep converting GST invoices, bank statements and lorry receipts.
        </p>

        <div className="grid gap-3 text-left mb-6">
          {[
            { name: 'Credit Pack', price: '₹199', desc: '200 pages · never expire', to: '/pricing' },
            { name: 'CA / Office Pro', price: '₹499/mo', desc: '1,200 pages/month · bulk upload', to: '/pricing', highlight: true },
          ].map((p) => (
            <Link
              key={p.name}
              to={p.to}
              onClick={onClose}
              className={`flex items-center justify-between rounded-xl border px-4 py-3 transition-colors ${
                p.highlight ? 'border-brand bg-brand/5 hover:bg-brand/10' : 'border-slate-200 hover:border-brand'
              }`}
            >
              <div>
                <div className="text-sm font-medium">{p.name}</div>
                <div className="text-xs text-slate2 mt-0.5">{p.desc}</div>
              </div>
              <span className={`text-sm font-semibold ${p.highlight ? 'text-brand' : ''}`}>{p.price}</span>
            </Link>
          ))}
        </div>

        <ul className="text-xs text-slate2 space-y-1.5 mb-6 text-left">
          {['Instant activation via UPI, PhonePe, Cards', 'GST invoice provided', 'Files auto-deleted after 24 hours'].map((t) => (
            <li key={t} className="flex items-center gap-2"><CheckCircle2 size={13} className="text-brand shrink-0" />{t}</li>
          ))}
        </ul>

        <button onClick={onClose} className="text-sm text-slate2 hover:text-navy underline underline-offset-2">
          Maybe later
        </button>
      </div>
    </div>
  );
}
