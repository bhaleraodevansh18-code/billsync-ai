import express from 'express';
import cors from 'cors';
import multer from 'multer';
import ExcelJS from 'exceljs';
import { randomUUID } from 'node:crypto';
import { buildTallyXml } from './tally.js';
import { extractFile } from './extract.js';
import { balanceBreaks } from './bank.js';

const PORT = process.env.PORT || 3001;
const TTL_MS = 24 * 60 * 60 * 1000; // files/batches auto-deleted after 24 hours
const MAX_FILE_MB = 20;

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_FILE_MB * 1024 * 1024, files: 50 } });

// ---------- in-memory state (swap for a DB later) ----------
const FREE_LIMIT = 10;
const state = {
  credits: { left: FREE_LIMIT, total: FREE_LIMIT },
  batches: new Map(),
  billing: [
    { id: 'INV-BS-0231', date: '2026-04-01', desc: 'Credit Pack — 200 pages', method: 'UPI (Razorpay)', amount: 199, status: 'Paid' },
    { id: 'INV-BS-0198', date: '2026-03-05', desc: 'CA / Office Pro — monthly', method: 'Card (Razorpay)', amount: 499, status: 'Paid' },
    { id: 'INV-BS-0164', date: '2026-02-05', desc: 'CA / Office Pro — monthly', method: 'PhonePe UPI', amount: 499, status: 'Paid' },
  ],
};

const TOL = 0.01;
const isBank = (rows) => rows.length > 0 && 'narration' in rows[0];
const needsReview = (rows, opening = null) => isBank(rows)
  ? balanceBreaks(rows, opening) > 0
  : rows.some((r) => Math.abs(+r.taxable + +r.cgst + +r.sgst + +r.igst - +r.total) > TOL || String(r.gstin || '').length !== 15);

const publicBatch = ({ ...b }) => b;

// Cleanup job: delete expired batches
setInterval(() => {
  const now = Date.now();
  for (const [id, b] of state.batches) if (now - b.createdAt > TTL_MS) state.batches.delete(id);
}, 10 * 60 * 1000).unref();

// ---------- routes ----------
app.get('/api/health', (_req, res) => res.json({ ok: true, time: new Date().toISOString() }));

app.get('/api/credits', (_req, res) => res.json(state.credits));

app.post('/api/convert', upload.array('files', 50), async (req, res, next) => {
  try {
    const files = req.files || [];
    if (!files.length) return res.status(400).json({ error: 'No files uploaded' });
    const ok = /\.(pdf|jpe?g|png)$/i;
    const badType = files.find((f) => !ok.test(f.originalname));
    if (badType) return res.status(415).json({ error: `Unsupported file type: ${badType.originalname}` });
    if (state.credits.left <= 0) return res.status(402).json({ error: 'Free limit reached. Please choose a plan to continue.', credits: state.credits });

    // Files are held in memory only for this request and never persisted.
    const rows = [];
    const warnings = [];
    let docType = null;
    let opening = null;
    let charged = 0;
    let pages = 0;
    for (const f of files) {
      try {
        const r = await extractFile(f);
        pages += r.pages;
        warnings.push(...r.warnings);
        if (!r.rows.length) continue;
        if (docType && docType !== r.docType) { warnings.push(`${f.originalname}: ${r.docType} rows were skipped because this batch holds ${docType} data. Upload it as a separate batch.`); continue; }
        docType = r.docType;
        if (r.opening != null && opening == null) opening = r.opening;
        r.rows.forEach((row) => rows.push({ ...row, id: rows.length + 1 }));
        charged += r.docType === 'Bank Statement' ? r.pages : r.rows.length;
      } catch (e) {
        warnings.push(`${f.originalname}: ${e.message}`);
      }
    }

    const names = files.map((f) => f.originalname);
    const batch = {
      id: randomUUID(),
      createdAt: Date.now(),
      date: new Date().toISOString().slice(0, 10),
      name: names.length === 1 ? names[0] : `${names[0]} +${names.length - 1} more`,
      files: names.length,
      pages,
      docType: docType || 'GST Invoice',
      opening,
      rows,
      warnings,
    };
    batch.status = !rows.length || needsReview(rows, opening) ? 'Needs Review' : 'Completed';
    state.batches.set(batch.id, batch);
    // Only pages that actually produced data are charged; failed extractions are free.
    state.credits.left = Math.max(0, state.credits.left - charged);
    res.status(201).json({ batch: publicBatch(batch), credits: state.credits });
  } catch (e) { next(e); }
});

app.get('/api/batches', (_req, res) => {
  const list = [...state.batches.values()].sort((a, b) => b.createdAt - a.createdAt).map(({ rows, ...b }) => b);
  res.json(list);
});

app.get('/api/batches/:id', (req, res) => {
  const b = state.batches.get(req.params.id);
  if (!b) return res.status(404).json({ error: 'Batch not found or expired' });
  res.json(publicBatch(b));
});

app.put('/api/batches/:id/rows', (req, res) => {
  const b = state.batches.get(req.params.id);
  if (!b) return res.status(404).json({ error: 'Batch not found or expired' });
  if (!Array.isArray(req.body?.rows)) return res.status(400).json({ error: 'rows must be an array' });
  b.rows = req.body.rows;
  b.status = needsReview(b.rows, b.opening ?? null) ? 'Needs Review' : 'Completed';
  res.json(publicBatch(b));
});

app.get('/api/dashboard', (_req, res) => {
  const converted = [...state.batches.values()].reduce((s, b) => s + b.files, 187);
  res.json({ pagesRemaining: state.credits.left + 134, convertedThisMonth: converted });
});

app.get('/api/billing', (_req, res) => res.json(state.billing));

app.post('/api/export/xlsx', async (req, res) => {
  const rows = req.body?.rows;
  if (!Array.isArray(rows)) return res.status(400).json({ error: 'rows must be an array' });
  const wb = new ExcelJS.Workbook();
  const yellow = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF9C3' } };

  if (isBank(rows)) {
    const ws = wb.addWorksheet('Bank Statement');
    ws.columns = [
      { header: 'Date', key: 'date', width: 12 },
      { header: 'Narration', key: 'narration', width: 56 },
      { header: 'Ref No', key: 'refNo', width: 18 },
      ...['debit', 'credit', 'balance'].map((k) => ({ header: k[0].toUpperCase() + k.slice(1), key: k, width: 16, style: { numFmt: '#,##0.00' } })),
    ];
    ws.getRow(1).font = { bold: true };
    let prev = req.body?.opening ?? null;
    rows.forEach((r) => {
      const row = ws.addRow({ ...r, debit: +r.debit || 0, credit: +r.credit || 0, balance: +r.balance || 0 });
      if (prev != null && Math.abs(prev - (+r.debit || 0) + (+r.credit || 0) - (+r.balance || 0)) > TOL) row.eachCell((c) => { c.fill = yellow; });
      prev = +r.balance || 0;
    });
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="billsync-bank-statement.xlsx"');
    await wb.xlsx.write(res);
    return res.end();
  }

  const ws = wb.addWorksheet('GSTR-2B');
  ws.columns = [
    { header: 'Invoice No', key: 'invoiceNo', width: 18 },
    { header: 'Date', key: 'date', width: 12 },
    { header: 'Vendor Name', key: 'vendor', width: 30 },
    { header: 'GSTIN', key: 'gstin', width: 18 },
    { header: 'HSN', key: 'hsn', width: 10 },
    ...['taxable', 'cgst', 'sgst', 'igst', 'total'].map((k) => ({ header: k === 'total' ? 'Total' : k === 'taxable' ? 'Taxable' : k.toUpperCase(), key: k, width: 14, style: { numFmt: '#,##0.00' } })),
  ];
  ws.getRow(1).font = { bold: true };
  rows.forEach((r) => {
    const row = ws.addRow({ ...r, taxable: +r.taxable || 0, cgst: +r.cgst || 0, sgst: +r.sgst || 0, igst: +r.igst || 0, total: +r.total || 0 });
    const mismatch = Math.abs(row.getCell(6).value + row.getCell(7).value + row.getCell(8).value + row.getCell(9).value - row.getCell(10).value) > TOL;
    if (mismatch) row.eachCell((c) => { c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF9C3' } }; });
    if (String(r.gstin || '').length !== 15) row.getCell(4).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEE2E2' } };
  });
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename="billsync-export.xlsx"');
  await wb.xlsx.write(res);
  res.end();
});

app.post('/api/export/tally', (req, res) => {
  const rows = req.body?.rows;
  if (!Array.isArray(rows)) return res.status(400).json({ error: 'rows must be an array' });
  res.setHeader('Content-Type', 'application/xml');
  res.setHeader('Content-Disposition', 'attachment; filename="billsync-tally.xml"');
  res.send(buildTallyXml(rows));
});

// error handler (e.g. multer limits)
app.use((err, _req, res, _next) => {
  const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : err.status || 500;
  res.status(status).json({ error: err.message || 'Server error' });
});

app.listen(PORT, () => console.log(`BillSync API listening on http://localhost:${PORT}`));
