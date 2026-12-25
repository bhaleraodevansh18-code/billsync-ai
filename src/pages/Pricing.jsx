import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Minus } from 'lucide-react';
import { plans, faqs } from '../data/mockData.js';

export default function Pricing() {
  const [open, setOpen] = useState(0);
  return (
    <div className="max-w-5xl mx-auto px-6 pt-20">
      <div className="text-center">
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">Simple Pricing. Pay Only for What You Convert.</h1>
        <p className="mt-4 text-slate2">Start with 10 free pages. No credit card required.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3 mt-14">
        {plans.map((p, i) => (
          <div key={p.name} style={{ animationDelay: `${i * 120}ms` }} className={`animate-fadeUp hover:-translate-y-1 transition-transform rounded-xl p-6 flex flex-col border ${p.highlight ? 'border-brand' : 'border-slate-200'}`}>
            <div className="flex items-center justify-between h-6">
              <h3 className="font-medium">{p.name}</h3>
              {p.badge && <span className={`text-xs ${p.highlight ? 'text-brand font-medium' : 'text-slate2'}`}>{p.badge}</span>}
            </div>
            <div className="mt-4"><span className="text-4xl font-semibold">{p.price}</span> <span className="text-slate2 text-sm">{p.suffix}</span></div>
            <ul className="mt-6 space-y-2 text-sm text-slate2 flex-1">
              {p.features.map((f) => <li key={f}>{f}</li>)}
            </ul>
            <Link to={p.to} className={`mt-8 text-center text-sm rounded-lg py-2.5 ${p.highlight ? 'bg-brand hover:bg-brand-dark text-white' : 'border border-slate-300 hover:border-brand'}`}>
              {p.button}
            </Link>
          </div>
        ))}
      </div>

      <p className="mt-10 text-center text-sm text-slate2">
        Instant activation via UPI, PhonePe, Google Pay, Cards, and NetBanking (GST invoice provided).
      </p>

      <section className="max-w-2xl mx-auto mt-24">
        <h2 className="text-xl font-semibold mb-4">FAQ</h2>
        <div className="divide-y divide-slate-100 border-y border-slate-100">
          {faqs.map((f, i) => (
            <div key={f.q}>
              <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}
                className="w-full flex items-center justify-between gap-4 text-left py-4 text-sm font-medium">
                {f.q}
                {open === i ? <Minus size={16} className="shrink-0 text-slate2" /> : <Plus size={16} className="shrink-0 text-slate2" />}
              </button>
              {open === i && <p className="pb-4 text-sm text-slate2">{f.a}</p>}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
