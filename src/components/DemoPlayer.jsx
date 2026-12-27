import { useEffect, useState } from 'react';
import { Play, Pause, Check, FileText, AlertTriangle, Download } from 'lucide-react';

export const SCENES = [
  { title: 'Upload', hint: 'Drop PDFs, WhatsApp photos, bank statements or lorry receipts. First 10 pages are free.' },
  { title: 'Extract', hint: 'AI reads GSTIN, HSN, CGST/SGST/IGST and totals in about 30 seconds.' },
  { title: 'Math-check', hint: 'Rows where the numbers don\u2019t add up turn yellow. Bad GSTINs get a red border. Click any cell to fix it.' },
  { title: 'Export', hint: 'Download a GSTR-2B ready Excel or a Tally Prime XML and import it into Tally.' },
];
const SCENE_MS = 4500;

function Upload() {
  return (
    <div className="h-full grid place-items-center">
      <div className="w-64 h-40 rounded-xl border border-dashed border-brand grid place-items-center relative">
        <span className="text-sm text-slate2">Drop files here</span>
        <div className="absolute -top-2 flex items-center gap-2 bg-white border border-slate-200 shadow-md rounded-lg px-3 py-2 text-sm animate-fall">
          <FileText size={16} className="text-brand" /> invoice_0412.pdf
        </div>
        <div className="absolute bottom-3 left-4 right-4 h-1 bg-slate-100 rounded overflow-hidden">
          <div className="h-full bg-brand animate-grow" style={{ animationDelay: '1s' }} />
        </div>
      </div>
    </div>
  );
}

function Extract() {
  const fields = [['Invoice', 'INV/24-25/0412'], ['GSTIN', '27AABCS1429B1Z5'], ['HSN', '7214'], ['Taxable', '1,00,000'], ['CGST + SGST', '18,000'], ['Total', '1,18,000']];
  return (
    <div className="h-full grid grid-cols-2 gap-4 items-center">
      <div className="relative h-52 bg-[#fdfcf7] border border-slate-200 rounded-lg p-3 overflow-hidden">
        {[70, 90, 55, 80, 65, 85, 50].map((w, i) => <div key={i} className="h-2 bg-slate-200 rounded mb-3" style={{ width: `${w}%` }} />)}
        <div className="absolute left-0 right-0 h-0.5 bg-brand shadow-[0_0_12px_2px_rgba(5,150,105,.5)] animate-scan" />
      </div>
      <div className="space-y-2">
        {fields.map(([k, v], i) => (
          <div key={k} className="flex justify-between text-sm border-b border-slate-100 pb-1 animate-rowIn" style={{ animationDelay: `${0.6 + i * 0.35}s` }}>
            <span className="text-slate2">{k}</span><span className="font-medium">{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function MathCheck() {
  const rows = [['INV/0412', '27AABCS1429B1Z5', '1,18,000', 'ok'], ['GT/1187', '24AAACG2115R1ZN', '64,310', 'ok'], ['MH-8841', '27AAFFO5522K1Z', '28,084', 'gstin'], ['RT/0099', '29AAECR7781M1ZX', '18,900', 'math']];
  return (
    <div className="h-full grid place-items-center">
      <div className="w-full text-sm">
        {rows.map(([a, g, t, s], i) => (
          <div key={a} className={`grid grid-cols-[1fr_1.6fr_1fr_24px] gap-2 items-center px-3 py-2.5 border-b border-slate-100 animate-rowIn ${s === 'math' ? 'animate-flash' : ''}`}
            style={{ animationDelay: `${i * 0.3}s`, ...(s === 'math' ? { backgroundColor: '#FEF9C3' } : {}) }}>
            <span>{a}</span>
            <span><span className={`px-1.5 py-0.5 rounded border ${s === 'gstin' ? 'bg-danger border-red-300' : 'border-transparent'}`}>{g}</span></span>
            <span className="text-right">{t}</span>
            {s === 'math' ? <AlertTriangle size={16} className="text-yellow-600 animate-pop" style={{ animationDelay: '1.4s' }} /> : <span />}
          </div>
        ))}
        <p className="text-xs text-slate2 mt-3 animate-rowIn" style={{ animationDelay: '1.6s' }}>Yellow = math mismatch · Red border = GSTIN not 15 characters</p>
      </div>
    </div>
  );
}

function Export() {
  return (
    <div className="h-full grid place-items-center">
      <div className="flex flex-col items-center gap-4">
        <div className="flex gap-3">
          <span className="inline-flex items-center gap-2 bg-brand text-white text-sm px-4 py-2 rounded-lg animate-pop"><Download size={15} /> Download Excel</span>
          <span className="inline-flex items-center gap-2 border border-slate-300 text-sm px-4 py-2 rounded-lg animate-pop" style={{ animationDelay: '.3s' }}><Download size={15} /> Download Tally XML</span>
        </div>
        <div className="w-56 h-1 bg-slate-100 rounded overflow-hidden"><div className="h-full bg-brand animate-grow" style={{ animationDelay: '.8s', animationDuration: '1.6s' }} /></div>
        <div className="flex items-center gap-2 text-sm text-brand animate-pop" style={{ animationDelay: '2.5s' }}><Check size={16} /> Imported into Tally Prime</div>
      </div>
    </div>
  );
}

const Views = [Upload, Extract, MathCheck, Export];

// Auto-playing animated walkthrough. `scene` / `onScene` allow external control.
export default function DemoPlayer({ scene, onScene }) {
  const [inner, setInner] = useState(0);
  const [playing, setPlaying] = useState(true);
  const current = scene ?? inner;
  const set = (i) => (onScene ? onScene(i) : setInner(i));

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => set((current + 1) % SCENES.length), SCENE_MS);
    return () => clearTimeout(t);
  }, [current, playing]); // eslint-disable-line

  const View = Views[current];
  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="flex items-center gap-1 px-4 py-2 border-b border-slate-100">
        <span className="w-2.5 h-2.5 rounded-full bg-slate-200" /><span className="w-2.5 h-2.5 rounded-full bg-slate-200" /><span className="w-2.5 h-2.5 rounded-full bg-slate-200" />
        <span className="ml-3 text-xs text-slate2">billsysncai.in — {SCENES[current].title}</span>
      </div>
      <div key={`${current}-${playing}`} className="h-72 p-6"><View /></div>
      <div className="px-4 py-3 border-t border-slate-100 flex items-center gap-3">
        <button onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause' : 'Play'} className="p-1.5 rounded-lg hover:bg-surface">
          {playing ? <Pause size={16} /> : <Play size={16} />}
        </button>
        <div className="flex-1 grid grid-cols-4 gap-1.5">
          {SCENES.map((s, i) => (
            <button key={s.title} onClick={() => set(i)} className="text-left group" aria-label={`Go to ${s.title}`}>
              <div className="h-1 rounded bg-slate-100 overflow-hidden">
                <div className={`h-full bg-brand ${i < current ? 'w-full' : i === current && playing ? 'animate-grow' : i === current ? 'w-full' : 'w-0'}`}
                  style={i === current && playing ? { animationDuration: `${SCENE_MS}ms` } : undefined} />
              </div>
              <span className={`text-xs mt-1 block ${i === current ? 'text-navy font-medium' : 'text-slate2'}`}>{i + 1}. {s.title}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
