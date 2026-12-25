import { Upload, ScanText, Calculator, FileCode2 } from 'lucide-react';

// n8n-style workflow canvas: nodes joined by animated dashed connectors.
const nodes = [
  { icon: Upload, title: 'Upload', sub: 'PDF · JPG · PNG', tone: 'text-sky-300' },
  { icon: ScanText, title: 'Extract', sub: 'Fields & taxes', tone: 'text-violet-300' },
  { icon: Calculator, title: 'Math-check', sub: 'Flags GST errors', tone: 'text-yellow-300' },
  { icon: FileCode2, title: 'Export', sub: 'Tally XML · Excel', tone: 'text-brand' },
];

function Connector() {
  return (
    <svg className="hidden md:block w-12 lg:w-16 shrink-0 h-3" viewBox="0 0 64 12" preserveAspectRatio="none" aria-hidden>
      <path d="M0 6 H64" stroke="#ff6d5a" strokeWidth="2" strokeDasharray="6 6" fill="none" className="animate-dash" />
      <circle cx="62" cy="6" r="3" fill="#ff6d5a" />
    </svg>
  );
}

export default function WorkflowCanvas() {
  return (
    <div className="relative rounded-2xl border border-slate-200 bg-surface p-6 sm:p-10 overflow-hidden">
      <div className="absolute inset-0 bg-dots opacity-70" />
      <div className="relative flex flex-col md:flex-row items-stretch md:items-center justify-center gap-4 md:gap-0">
        {nodes.map(({ icon: Icon, title, sub, tone }, i) => (
          <div key={title} className="flex flex-col md:flex-row items-center">
            <div className="w-full md:w-44 rounded-xl border border-slate-300 bg-slate-100 px-4 py-4 flex items-center gap-3 shadow-lg shadow-black/30 hover:border-brand transition-colors animate-fadeUp" style={{ animationDelay: `${i * 150}ms` }}>
              <span className={`w-9 h-9 rounded-lg bg-white grid place-items-center ${tone}`}><Icon size={18} /></span>
              <div className="min-w-0"><div className="text-sm font-medium">{title}</div><div className="text-[11px] text-slate2 truncate">{sub}</div></div>
            </div>
            {i < nodes.length - 1 && <Connector />}
            {i < nodes.length - 1 && <div className="md:hidden w-px h-6 border-l-2 border-dashed border-brand/60" />}
          </div>
        ))}
      </div>
    </div>
  );
}
