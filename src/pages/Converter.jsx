import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  ZoomIn, ZoomOut, RotateCw, Maximize, Download, FileCode2, AlertTriangle, Plus, Calculator,
  Trash2, CheckCircle2, Loader2, Eye, FileText,
} from 'lucide-react';
import InvoicePreview from '../components/InvoicePreview.jsx';
import Toast, { tallyToast } from '../components/Toast.jsx';
import TallyPreview, { downloadReadableCopy } from '../components/TallyPreview.jsx';
import ExportFormatModal from '../components/ExportFormatModal.jsx';
import UpgradeModal from '../components/UpgradeModal.jsx';
import { BankStatementPreview, LorryReceiptPreview } from '../components/DocPreviews.jsx';
import { batches, initialRows, initialCredits, sampleSets } from '../data/mockData.js';
import {
  downloadCsv, downloadTallyXml, downloadJson, downloadWordDoc, printPdfReport, isBankRows,
} from '../utils/download.js';
import { getCredits, getBatch, saveRows, exportXlsx, exportTally } from '../api.js';

const TOL = 0.01;
const sumOf = (r) => (+r.taxable || 0) + (+r.cgst || 0) + (+r.sgst || 0) + (+r.igst || 0);
const invMismatch = (r) => Math.abs(sumOf(r) - (+r.total || 0)) > TOL;
const badGstin = (r) => (r.gstin || '').length !== 15;
const inr = (n) => (+n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });

const invoiceCols = [
  { k: 'invoiceNo', h: 'Invoice No', w: 'w-[116px]', sticky: true },
  { k: 'date', h: 'Date', w: 'w-[122px]', type: 'date' },
  { k: 'vendor', h: 'Vendor Name', w: 'w-[150px]' },
  { k: 'gstin', h: 'GSTIN', w: 'w-[160px]', mono: true },
  { k: 'hsn', h: 'HSN', w: 'w-[64px]' },
  { k: 'taxable', h: 'Taxable', w: 'w-[96px]', num: true },
  { k: 'cgst', h: 'CGST', w: 'w-[80px]', num: true },
  { k: 'sgst', h: 'SGST', w: 'w-[80px]', num: true },
  { k: 'igst', h: 'IGST', w: 'w-[80px]', num: true },
  { k: 'total', h: 'Total', w: 'w-[100px]', num: true },
];
const bankCols = [
  { k: 'date', h: 'Date', w: 'w-[122px]', type: 'date', sticky: true },
  { k: 'narration', h: 'Narration', w: 'w-[180px]' },
  { k: 'refNo', h: 'Ref No', w: 'w-[104px]', mono: true },
  { k: 'debit', h: 'Debit', w: 'w-[96px]', num: true },
  { k: 'credit', h: 'Credit', w: 'w-[96px]', num: true },
  { k: 'balance', h: 'Balance', w: 'w-[118px]', num: true },
];

const cell =
  'w-full bg-transparent px-1.5 py-1.5 rounded-md text-[13px] border border-transparent hover:border-slate-300 focus:border-brand focus:bg-surface focus:outline-none';

function Preview({ docType, file }) {
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [file?.url]);
  if (file) {
    if (broken) return <p className="text-sm text-slate2 max-w-xs text-center">Preview expired after a page reload. Upload the file again to see it here.</p>;
    return file.type === 'application/pdf'
      ? <iframe title={file.name} src={`${file.url}#toolbar=0&navpanes=0`} className="w-full max-w-[520px] h-[420px] sm:h-[680px] bg-white rounded shadow-md" />
      : <img src={file.url} alt={file.name} onError={() => setBroken(true)} className="w-full max-w-[520px] max-h-[420px] sm:max-h-[680px] object-contain rounded shadow-md" />;
  }
  if (docType === 'Bank Statement') return <BankStatementPreview />;
  if (docType === 'Transport LR') return <LorryReceiptPreview />;
  return <InvoicePreview />;
}

export default function Converter() {
  const location = useLocation();
  const uploaded = location.state?.fileNames;
  const sample = sampleSets[location.state?.sample];
  const serverBatchId = location.state?.batchId;
  const previews = location.state?.previews || [];
  const [fileIdx, setFileIdx] = useState(0);
  const fresh = Boolean(sample);

  const currentBatch = useMemo(() => {
    if (sample) return { id: 'up', name: sample.name, docType: sample.docType };
    if (uploaded?.length) return { id: 'up', name: `${uploaded[0]}${uploaded.length > 1 ? ` +${uploaded.length - 1} more` : ''}`, docType: 'GST Invoice' };
    return batches[0];
  }, [uploaded, sample]);

  const batchId = currentBatch.id;
  const [rows, setRows] = useState(sample ? sample.rows : uploaded?.length ? [] : initialRows);
  const [opening, setOpening] = useState(sample?.opening ?? null);
  const [warnings, setWarnings] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [credits, setCredits] = useState(initialCredits);
  const [docTypeOverride, setDocTypeOverride] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [rot, setRot] = useState(0);
  const [onlyIssues, setOnlyIssues] = useState(false);
  const [checkedAt, setCheckedAt] = useState(false);
  const [saveState, setSaveState] = useState('idle');
  const [toast, setToast] = useState(null);
  const [preview, setPreview] = useState(false);
  const [showExportPicker, setShowExportPicker] = useState(false);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [progress, setProgress] = useState(fresh ? 0 : 100);
  const loaded = useRef(false);
  const promptedExport = useRef(false);

  const docType = (batchId === 'up' && docTypeOverride) || currentBatch.docType;
  const bank = rows.length ? isBankRows(rows) : docType === 'Bank Statement';
  const cols = bank ? bankCols : invoiceCols;
  const extracting = progress < 100;

  // fake "extraction" progress for the sample buttons only (real uploads are already extracted)
  useEffect(() => {
    if (!fresh) return;
    const t = setInterval(() => setProgress((p) => (p >= 100 ? 100 : Math.min(100, p + 7 + Math.random() * 9))), 110);
    return () => clearInterval(t);
  }, [fresh]);

  // Prompt user to choose export format automatically after scan finishes
  useEffect(() => {
    if (!promptedExport.current && fresh && progress >= 100 && rows.length > 0) {
      promptedExport.current = true;
      setShowExportPicker(true);
    }
  }, [fresh, progress, rows.length]);

  useEffect(() => {
    getCredits().then((c) => { setCredits(c); if (c.left <= 0) setShowUpgrade(true); }).catch(() => {});
    if (serverBatchId) {
      getBatch(serverBatchId)
        .then((b) => {
          setRows(b.rows);
          setDocTypeOverride(b.docType);
          setWarnings(b.warnings || []);
          setOpening(b.opening ?? null);
          if (!promptedExport.current && b.rows?.length > 0) {
            promptedExport.current = true;
            setShowExportPicker(true);
          }
        })
        .catch((e) => setLoadError(e.message));
    }
  }, [serverBatchId]);

  // debounced autosave to the Node API (only for batches created via upload)
  useEffect(() => {
    if (!serverBatchId) return;
    if (!loaded.current) { loaded.current = true; return; }
    setSaveState('saving');
    const t = setTimeout(() => saveRows(serverBatchId, rows).then(() => setSaveState('saved')).catch(() => setSaveState('idle')), 800);
    return () => clearTimeout(t);
  }, [rows, serverBatchId]);

  const doExport = async (kind) => {
    const title = currentBatch.name || 'billsysncai Extracted Data';
    if (kind === 'csv') { downloadCsv(rows); return; }
    if (kind === 'json') { downloadJson(rows); return; }
    if (kind === 'doc') { downloadWordDoc(rows, title); return; }
    if (kind === 'pdf') { printPdfReport(rows, title); return; }
    if (kind === 'html') { downloadReadableCopy(rows); return; }
    try { await (kind === 'xlsx' ? exportXlsx(rows, opening) : exportTally(rows)); }
    catch { kind === 'xlsx' ? downloadCsv(rows) : downloadTallyXml(rows); }
    if (kind === 'tally') setToast(tallyToast);
  };

  // ---- validation ----
  // bank: previous balance - debit + credit must equal this row's balance (first row uses the opening balance if known)
  const expectedBalance = (i) => {
    const prev = i === 0 ? opening : +rows[i - 1].balance || 0;
    return prev == null ? null : prev - (+rows[i].debit || 0) + (+rows[i].credit || 0);
  };
  const rowIssue = (r, i) => (bank
    ? (() => { const e = expectedBalance(i); return e != null && Math.abs(e - (+r.balance || 0)) > TOL; })()
    : invMismatch(r));

  const fixHint = (i) => {
    if (!bank) return `set total to ₹${inr(sumOf(rows[i]))}`;
    const prev = i === 0 ? opening : +rows[i - 1].balance || 0;
    const delta = prev - (+rows[i].balance || 0);
    return delta >= 0 ? `set debit to ₹${inr(delta)}` : `set credit to ₹${inr(-delta)}`;
  };

  const update = (id, k, v) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, [k]: v } : r)));
  const fixRow = (id) => setRows((rs) => rs.map((r, i) => {
    if (r.id !== id) return r;
    if (!bank) return { ...r, total: +sumOf(r).toFixed(2) };
    // The printed balance is the more reliable number, so correct the amount instead.
    // That keeps the chain intact for the rows below.
    const prev = i === 0 ? opening : +rs[i - 1].balance || 0;
    if (prev == null) return r;
    const delta = +(prev - (+r.balance || 0)).toFixed(2); // >0 money went out
    return delta >= 0 ? { ...r, debit: delta, credit: 0 } : { ...r, debit: 0, credit: -delta };
  }));
  const addRow = () => setRows((rs) => [...rs, bank
    ? { id: Date.now(), date: '', narration: '', refNo: '', debit: 0, credit: 0, balance: 0 }
    : { id: Date.now(), invoiceNo: '', date: '', vendor: '', gstin: '', hsn: '', taxable: 0, cgst: 0, sgst: 0, igst: 0, total: 0 }]);
  const delRow = (id) => setRows((rs) => rs.filter((r) => r.id !== id));
  const rerun = () => { setRows((r) => [...r]); setCheckedAt(true); setTimeout(() => setCheckedAt(false), 2500); };

  const issueFlags = rows.map(rowIssue);
  const mmCount = issueFlags.filter(Boolean).length;
  const gstCount = bank ? 0 : rows.filter(badGstin).length;
  const noDate = bank ? rows.filter((r) => !r.date).length : 0;
  const visible = rows.map((r, i) => ({ r, i })).filter(({ r, i }) => !onlyIssues || issueFlags[i] || (!bank && badGstin(r)) || (bank && !r.date));
  const sum = (k) => rows.reduce((s, r) => s + (+r[k] || 0), 0);
  const summary = bank
    ? [['Total Debits', sum('debit')], ['Total Credits', sum('credit')], ['Closing Balance', rows.length ? +rows[rows.length - 1].balance || 0 : opening || 0]]
    : [['Total Taxable', sum('taxable')], ['Total GST', sum('cgst') + sum('sgst') + sum('igst')], ['Grand Total', sum('total')]];

  const btn = 'inline-flex items-center gap-2 text-sm px-3 py-2 rounded-lg transition-colors';
  const iconBtn = 'p-2 rounded-md text-slate2 hover:text-navy hover:bg-slate-100';
  const issueLabel = bank ? 'balance mismatch' : 'math mismatch';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
      {/* Top bar */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <div className="inline-flex items-center gap-2 border border-slate-200 rounded-lg px-3 py-2 text-sm bg-surface max-w-full">
          <FileText size={15} className="text-brand shrink-0" />
          <span className="font-medium truncate">{currentBatch.name}</span>
        </div>
        <span className="text-xs font-medium px-2.5 py-1 rounded-full border border-brand/50 text-brand">{docType}</span>
        <button
          onClick={() => credits.left <= 0 ? setShowUpgrade(true) : null}
          className={`text-xs px-2.5 py-1 rounded-full ${credits.left <= 0 ? 'bg-red-50 text-red-600 border border-red-200 cursor-pointer hover:bg-red-100' : 'bg-slate-100 text-slate2'}`}>
          {credits.left <= 0 ? '0 free pages left — Upgrade' : `${credits.left}/${credits.total} Free Pages Left`}
        </button>
        {saveState !== 'idle' && (
          <span className="text-xs text-slate2 inline-flex items-center gap-1">
            {saveState === 'saving' ? <><Loader2 size={12} className="animate-spin" />Saving…</> : <><CheckCircle2 size={12} className="text-emerald-700" />Saved</>}
          </span>
        )}
        <div className="flex flex-wrap gap-2 lg:ml-auto">
          <button onClick={() => setShowExportPicker(true)} className={`${btn} bg-brand hover:bg-brand-dark text-white font-medium`}><Download size={16} /> Export Format</button>
          <button onClick={() => setPreview(true)} className={`${btn} border border-slate-300 hover:border-brand`}><Eye size={16} /> Preview Tally entries</button>
          <button onClick={() => doExport('tally')} className={`${btn} border border-slate-300 hover:border-brand`}><FileCode2 size={16} /> Download Tally XML</button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 lg:h-[calc(100vh-10.5rem)] lg:min-h-[540px]">
        {/* Left: document / image preview */}
        <section className="lg:w-[42%] rounded-xl border border-slate-200 bg-surface flex flex-col min-h-[420px] overflow-hidden">
          <div className="flex items-center gap-1 px-3 py-2 border-b border-slate-200">
            <span className="text-sm font-medium truncate mr-auto">{batchId === 'up' && previews[fileIdx] ? previews[fileIdx].name : currentBatch.name}</span>
            <button aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(0.4, +(z - 0.2).toFixed(1)))} className={iconBtn}><ZoomOut size={16} /></button>
            <span className="text-xs text-slate2 w-10 text-center tabular-nums">{Math.round(zoom * 100)}%</span>
            <button aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(2.5, +(z + 0.2).toFixed(1)))} className={iconBtn}><ZoomIn size={16} /></button>
            <button aria-label="Rotate" onClick={() => setRot((r) => (r + 90) % 360)} className={iconBtn}><RotateCw size={16} /></button>
            <button aria-label="Reset view" title="Reset" onClick={() => { setZoom(1); setRot(0); }} className={iconBtn}><Maximize size={16} /></button>
          </div>
          {batchId === 'up' && previews.length > 1 && (
            <div className="flex gap-1 px-3 py-2 border-b border-slate-200 overflow-x-auto">
              {previews.map((p, i) => (
                <button key={p.url} onClick={() => { setFileIdx(i); setZoom(1); setRot(0); }}
                  className={`text-xs px-2.5 py-1 rounded-md whitespace-nowrap max-w-[180px] truncate ${i === fileIdx ? 'bg-brand/15 text-brand' : 'text-slate2 hover:bg-slate-100'}`}>{i + 1}. {p.name}</button>
              ))}
            </div>
          )}
          <div className="flex-1 overflow-auto p-6 grid place-items-center" style={{ backgroundImage: 'radial-gradient(rgba(167,159,189,.12) 1px, transparent 1px)', backgroundSize: '18px 18px' }}>
            <div style={{ transform: `scale(${zoom}) rotate(${rot}deg)`, transition: 'transform .25s ease', transformOrigin: 'center' }}>
              <Preview docType={docType} file={batchId === 'up' ? previews[fileIdx] : undefined} />
            </div>
          </div>
        </section>

        {/* Right: extracted data table */}
        <section className="lg:w-[58%] min-w-0 rounded-xl border border-slate-200 bg-surface flex flex-col relative overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-sm font-medium mr-2">Extracted data <span className="text-slate2 font-normal">· {rows.length} {bank ? 'transactions' : 'rows'}</span></span>
            <span className={`px-2 py-1 rounded-full ${mmCount ? 'bg-warn text-yellow-700' : 'bg-emerald-50 text-emerald-700'}`}>
              {mmCount} {issueLabel}{mmCount === 1 ? '' : 'es'}
            </span>
            {bank
              ? (opening != null && <span className="px-2 py-1 rounded-full bg-slate-100 text-slate2">Opening ₹{inr(opening)}</span>)
              : <span className={`px-2 py-1 rounded-full ${gstCount ? 'bg-danger text-red-400' : 'bg-emerald-50 text-emerald-700'}`}>{gstCount} invalid GSTIN</span>}
            {bank && noDate > 0 && <span className="px-2 py-1 rounded-full bg-danger text-red-400">{noDate} missing date</span>}
            {checkedAt && <span className="text-emerald-700 inline-flex items-center gap-1"><CheckCircle2 size={12} />Math check re-run</span>}
            <label className="ml-auto inline-flex items-center gap-2 text-slate2 cursor-pointer select-none">
              <input type="checkbox" checked={onlyIssues} onChange={(e) => setOnlyIssues(e.target.checked)} className="accent-[#ff6d5a]" />
              Show issues only
            </label>
          </div>

          {(warnings.length > 0 || loadError) && (
            <div className="px-4 py-2 border-b border-slate-200 bg-warn text-xs text-yellow-700 max-h-24 overflow-auto">
              <div className="font-medium mb-0.5 inline-flex items-center gap-1"><AlertTriangle size={12} />Please review: {loadError || `${warnings.length} note${warnings.length > 1 ? 's' : ''} from extraction`}</div>
              <ul className="list-disc ml-5 space-y-0.5">{warnings.map((w, i) => <li key={i}>{w}</li>)}</ul>
            </div>
          )}

          <div className="flex-1 overflow-auto">
            <table className="text-sm min-w-max border-separate border-spacing-0">
              <thead>
                <tr>
                  <th className="sticky top-0 z-20 bg-surface w-8 border-b border-slate-200" />
                  {cols.map((c) => (
                    <th key={c.k} className={`sticky top-0 ${c.sticky ? 'left-8 z-30' : 'z-20'} bg-surface border-b border-slate-200 text-left px-2 py-2 text-xs font-medium text-slate2 ${c.w} ${c.num ? 'text-right' : ''}`}>{c.h}</th>
                  ))}
                  <th className="sticky top-0 z-20 bg-surface w-8 border-b border-slate-200" />
                </tr>
              </thead>
              <tbody>
                {visible.length === 0 && (
                  <tr><td colSpan={cols.length + 2} className="py-16 text-center text-slate2">
                    {rows.length === 0
                      ? <>{bank ? 'No transactions could be extracted from this file.' : 'No invoice data could be extracted from this file.'}<br /><span className="text-xs">Add rows manually, or upload a text-based PDF / clearer photo.</span></>
                      : <><CheckCircle2 className="mx-auto mb-2 text-emerald-700" />No issues found.</>}
                  </td></tr>
                )}
                {visible.map(({ r, i }) => {
                  const mm = issueFlags[i];
                  return (
                    <tr key={r.id} className={`group/row ${mm ? 'bg-warn' : ''} hover:bg-slate-100/60`}>
                      <td className="border-b border-slate-100 text-center align-middle">
                        {mm && (
                          <span className="group relative inline-block">
                            <button onClick={() => fixRow(r.id)} aria-label={`${bank ? 'Balance' : 'Math'} mismatch — fix`} className="grid place-items-center p-1">
                              <AlertTriangle size={16} className="text-yellow-600" />
                            </button>
                            <span className="pointer-events-none absolute left-7 top-1/2 -translate-y-1/2 z-40 hidden group-hover:block whitespace-nowrap bg-navy text-white text-xs rounded-md px-2.5 py-1.5 shadow-lg">
                              {bank ? 'Balance mismatch' : 'Math mismatch'} — please verify
                              <span className="block text-[11px] text-slate-300">Click to {fixHint(i)}</span>
                            </span>
                          </span>
                        )}
                      </td>
                      {cols.map((c) => {
                        const gstinBad = !bank && c.k === 'gstin' && badGstin(r);
                        return (
                          <td key={c.k} className={`border-b border-slate-100 px-1 py-1 ${c.sticky ? `sticky left-8 z-10 ${mm ? 'bg-[#2a2530]' : 'bg-surface'}` : ''}`}>
                            <input
                              type={c.type || 'text'}
                              inputMode={c.num ? 'decimal' : undefined}
                              value={r[c.k] ?? ''}
                              onChange={(e) => update(r.id, c.k, e.target.value)}
                              aria-label={`${c.h} row ${i + 1}`}
                              className={`${cell} ${c.num ? 'text-right tabular-nums' : ''} ${c.mono ? 'font-mono text-xs' : ''} ${
                                gstinBad ? 'bg-danger !border-red-400 ring-1 ring-red-400/70' : ''
                              } ${(c.k === 'total' || c.k === 'balance') && mm ? 'font-semibold' : ''}`}
                              title={gstinBad ? `GSTIN must be 15 characters (currently ${r.gstin.length})` : c.k === 'narration' ? r.narration : undefined}
                            />
                          </td>
                        );
                      })}
                      <td className="border-b border-slate-100 text-center">
                        <button aria-label="Delete row" onClick={() => delRow(r.id)} className="p-2 sm:p-1 text-slate-400 lg:text-slate-500 opacity-100 lg:opacity-0 lg:group-hover/row:opacity-100 hover:text-red-400 focus:opacity-100"><Trash2 size={15} /></button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-200 p-3 bg-white/40">
            <div className="flex flex-wrap items-center gap-2">
              <button onClick={addRow} className={`${btn} border border-slate-300 hover:border-brand`}><Plus size={16} /> Add Row</button>
              <button onClick={rerun} className={`${btn} border border-slate-300 hover:border-brand`}><Calculator size={16} /> Re-run {bank ? 'Balance' : 'Math'} Check</button>
              <span className="ml-auto text-xs text-slate2 hidden sm:block">Tip: click a ⚠ icon to auto-fix that row's {bank ? 'balance' : 'total'}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-3">
              {summary.map(([l, v], i) => (
                <div key={l} className={`rounded-lg px-3 py-2 ${i === 2 ? 'bg-brand/10 border border-brand/40' : 'bg-slate-100'}`}>
                  <div className="text-[11px] text-slate2">{l}</div>
                  <div className={`font-semibold tabular-nums ${i === 2 ? 'text-brand' : ''}`}>₹{inr(v)}</div>
                </div>
              ))}
            </div>
          </div>

          {extracting && (
            <div className="absolute inset-0 z-50 bg-white/85 backdrop-blur-sm grid place-items-center">
              <div className="w-72 text-center">
                <Loader2 className="mx-auto text-brand animate-spin" />
                <p className="mt-3 text-sm font-medium">{bank ? 'Reading transactions and balances…' : 'Reading GSTIN, HSN and taxes…'}</p>
                <div className="h-1.5 bg-slate-200 rounded mt-3 overflow-hidden"><div className="h-full bg-brand transition-all duration-100" style={{ width: `${progress}%` }} /></div>
                <p className="text-xs text-slate2 mt-2">{Math.round(progress)}%</p>
              </div>
            </div>
          )}
        </section>
      </div>
      <Toast message={toast} onClose={() => setToast(null)} />
      {preview && <TallyPreview rows={rows} onClose={() => setPreview(false)} onDownload={() => { doExport('tally'); setPreview(false); }} />}
      {showExportPicker && (
        <ExportFormatModal
          rowCount={rows.length}
          docType={docType}
          batchName={currentBatch.name}
          onSelect={(fmt) => { doExport(fmt); setShowExportPicker(false); }}
          onClose={() => setShowExportPicker(false)}
        />
      )}
      {showUpgrade && <UpgradeModal onClose={() => setShowUpgrade(false)} />}
    </div>
  );
}


