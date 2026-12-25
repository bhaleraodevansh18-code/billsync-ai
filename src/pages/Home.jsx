import { useState } from 'react';
import { CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';
import FileDropzone from '../components/FileDropzone.jsx';
import ScannedInvoice from '../components/ScannedInvoice.jsx';
import DemoPlayer, { SCENES } from '../components/DemoPlayer.jsx';
import Reveal from '../components/Reveal.jsx';
import WorkflowCanvas from '../components/WorkflowCanvas.jsx';
import { homeStats, previewRows, supportedFormats } from '../data/mockData.js';

const integrations = [
  ['Tally Prime', 'Export · XML'], ['Microsoft Excel', 'Export · .xlsx'], ['GSTR-2B', 'Export · format'],
  ['WhatsApp photos', 'Input · JPG/PNG'], ['PDF / Scans', 'Input'],
  ['SBI', 'Bank statements'], ['HDFC Bank', 'Bank statements'], ['ICICI Bank', 'Bank statements'],
  ['Axis Bank', 'Bank statements'], ['Kotak', 'Bank statements'], ['PNB', 'Bank statements'],
  ['Bank of India', 'Bank statements'], ['Bank of Maharashtra', 'Bank statements'], ['Lorry Receipts', 'Input · LR/bilty'], ['More coming', 'Request a bank'],
];

const steps = [
  ['1', 'Upload Bulk PDFs/Photos', 'Invoices, WhatsApp bill photos, bank statements, lorry receipts.'],
  ['2', 'Extract Every Field', 'GSTIN, HSN, CGST/SGST/IGST and totals read in seconds.'],
  ['3', 'Auto Math-Check', 'GST errors are highlighted in yellow.'],
  ['4', 'Download Tally XML or Excel', 'GSTR-2B ready, imports straight into Tally Prime.'],
];

const inr = (n) => `₹${n.toLocaleString('en-IN')}`;
const isBad = (r) => r.gstin.length !== 15 || r.taxable + r.cgst + r.sgst !== r.total;

export default function Home() {
  const [scene, setScene] = useState(0);
  return (
    <div className="max-w-6xl mx-auto px-6">
      {/* Hero */}
      <section className="relative pt-16 sm:pt-20 pb-10 text-center">
        <div className="pointer-events-none absolute inset-x-0 -top-24 h-[480px] -z-10 overflow-hidden">
          <div className="absolute inset-0 bg-dots" />
          <div className="absolute left-1/2 -translate-x-1/2 top-0 w-[720px] h-[360px] rounded-full bg-brand/30 blur-[120px] animate-glow" />
        </div>
        <span className="inline-flex items-center gap-2 text-xs text-slate2 border border-slate-300 rounded-full px-3 py-1 mb-6 animate-fadeUp">
          <span className="w-1.5 h-1.5 rounded-full bg-brand" /> GSTR-2B ready Excel · Tally Prime XML
        </span>
        <h1 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-semibold leading-tight tracking-tight max-w-4xl mx-auto animate-fadeUp">
          <span className="block">Stop Typing Bills Into Tally.</span>
          <span className="block bg-gradient-to-r from-brand to-orange-300 bg-clip-text text-transparent">Convert PDFs &amp; Photos in 30 Seconds.</span>
        </h1>
        <p className="mt-5 text-slate2 max-w-2xl mx-auto animate-fadeUp" style={{ animationDelay: '.15s' }}>
          Built for Indian CAs, GST practitioners, and transport firms. Extract GSTIN, HSN, CGST/SGST/IGST, and Bank Statements directly to Excel or Tally XML.
        </p>
        <div className="mt-9 max-w-2xl mx-auto animate-fadeUp" style={{ animationDelay: '.3s' }}>
          <FileDropzone showSamples label="Drop PDF, JPG, or PNG here — First 10 pages free, no signup required" />
        </div>
        <p className="mt-6 text-xs sm:text-sm text-slate2 animate-fadeUp" style={{ animationDelay: '.45s' }}>
          Tally Prime XML • GSTR-2B Ready Excel • SBI / HDFC / BOI PDFs • Handwritten Lorry Receipts
        </p>
      </section>

      {/* Mini stats */}
      <section className="border-y border-slate-100 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
        {homeStats.map(([big, small], i) => (
          <Reveal key={big} delay={i * 80}>
            <div className="text-lg sm:text-xl font-semibold">{big}</div>
            <div className="text-xs text-slate2 mt-1 max-w-[12rem] mx-auto">{small}</div>
          </Reveal>
        ))}
      </section>

      {/* Before -> After */}
      <section className="py-14">
        <Reveal className="text-center">
          <h2 className="text-xl font-semibold">From messy bill to clean books</h2>
          <p className="text-sm text-slate2 mt-1">Real fields, auto-validated. The yellow row needs a quick look.</p>
        </Reveal>
        <Reveal className="mt-8" delay={100}>
          <div className="grid gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] items-stretch">
            <div className="rounded-xl bg-surface border border-slate-100 p-6 flex flex-col">
              <div className="text-xs font-medium uppercase tracking-wide text-slate2 mb-5">Before · scanned photo</div>
              <div className="flex-1 grid place-items-center py-2"><ScannedInvoice /></div>
            </div>

            <div className="rounded-xl border border-slate-200 p-6 min-w-0 flex flex-col">
              <div className="flex items-center justify-between mb-5">
                <div className="text-xs font-medium uppercase tracking-wide text-slate2">After · extracted table</div>
                <ArrowRight size={16} className="text-brand hidden lg:block" />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm whitespace-nowrap">
                  <thead className="text-slate2 text-left">
                    <tr>{['Invoice No', 'GSTIN', 'Taxable', 'CGST', 'SGST', 'Total', 'Status'].map((h, i) => (
                      <th key={h} className={`px-2.5 py-2 font-normal ${i >= 2 && i <= 5 ? 'text-right' : ''}`}>{h}</th>))}</tr>
                  </thead>
                  <tbody>
                    {previewRows.map((r) => {
                      const bad = isBad(r);
                      return (
                        <tr key={r.inv} className={`border-t border-slate-100 ${bad ? 'bg-warn' : ''}`}>
                          <td className="px-2.5 py-3 font-medium">{r.inv}</td>
                          <td className="px-2.5 py-3 font-mono text-xs">{r.gstin}</td>
                          <td className="px-2.5 py-3 text-right">{inr(r.taxable)}</td>
                          <td className="px-2.5 py-3 text-right">{inr(r.cgst)}</td>
                          <td className="px-2.5 py-3 text-right">{inr(r.sgst)}</td>
                          <td className="px-2.5 py-3 text-right font-medium">{inr(r.total)}</td>
                          <td className="px-2.5 py-3">
                            {bad
                              ? <span className="inline-flex items-center gap-1 text-yellow-800"><AlertTriangle size={14} />Check</span>
                              : <span className="inline-flex items-center gap-1 text-emerald-700"><CheckCircle2 size={14} />Valid</span>}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-slate2 mt-auto pt-4">INV-085: ₹8,000 + ₹720 + ₹720 = ₹9,440, but the bill says ₹9,400. Flagged automatically.</p>
            </div>
          </div>
        </Reveal>
      </section>

      {/* How it works */}
      <section className="py-14 border-t border-slate-100">
        <Reveal className="text-center"><h2 className="text-xl font-semibold">How it works</h2>
          <p className="text-sm text-slate2 mt-1">One workflow, four nodes, about 30 seconds.</p></Reveal>
        <Reveal className="mt-8" delay={80}><WorkflowCanvas /></Reveal>
        <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-4 mt-10">
          {steps.map(([n, t, d], i) => (
            <Reveal key={n} delay={i * 120}>
              <div className="text-brand text-sm font-medium">{n}</div>
              <h3 className="font-medium mt-1">{t}</h3>
              <p className="text-sm text-slate2 mt-1">{d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* How to use */}
      <section className="py-14 border-t border-slate-100" id="how-to-use">
        <Reveal>
          <h2 className="text-xl font-semibold">How to use BillSync AI</h2>
          <p className="text-sm text-slate2 mt-1">A 20-second walkthrough. Click a step to jump to it.</p>
        </Reveal>
        <Reveal className="mt-8" delay={100}>
          <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-start">
            <DemoPlayer scene={scene} onScene={setScene} />
            <ol className="space-y-5">
              {SCENES.map((s, i) => (
                <li key={s.title}>
                  <button onClick={() => setScene(i)} className={`text-left transition-opacity ${i === scene ? 'opacity-100' : 'opacity-70 hover:opacity-90'}`}>
                    <div className="text-sm font-medium"><span className="text-brand mr-2">{i + 1}</span>{s.title}</div>
                    <p className="text-sm text-slate2 mt-1">{s.hint}</p>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      </section>

      {/* Integrations */}
      <section className="py-14 border-t border-slate-100">
        <Reveal className="text-center">
          <h2 className="text-xl font-semibold">Works with the tools you already use</h2>
          <p className="text-sm text-slate2 mt-1">Bring documents in from anywhere. Send clean data to your books.</p>
        </Reveal>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mt-8">
          {integrations.map(([name, kind], i) => (
            <Reveal key={name} delay={(i % 5) * 60}>
              <div className="rounded-xl border border-slate-200 bg-surface px-4 py-4 hover:border-brand hover:-translate-y-0.5 transition-all">
                <div className="text-sm font-medium">{name}</div>
                <div className="text-[11px] text-slate2 mt-0.5">{kind}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Supported formats */}
      <section className="py-14 border-t border-slate-100">
        <Reveal>
          <h2 className="text-xl font-semibold">Supported documents</h2>
          <p className="text-sm text-slate2 mt-1">Drop in what you already have. Get back what your books need.</p>
        </Reveal>
        <div className="grid gap-4 md:grid-cols-3 mt-8">
          {supportedFormats.map((f, i) => (
            <Reveal key={f.title} delay={i * 100}>
              <div className="h-full rounded-xl border border-slate-200 p-6 hover:border-brand transition-colors">
                <h3 className="font-medium">{f.title}</h3>
                <p className="text-sm text-slate2 mt-2">{f.fields}</p>
                <p className="mt-4 text-sm text-brand font-medium inline-flex items-center gap-1.5"><ArrowRight size={14} />{f.output}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}

