// Real extraction pipeline: PDF text layer (pdf-parse) or image OCR (tesseract.js) -> heuristic Indian GST invoice parser.
import { createRequire } from 'node:module';
import path from 'node:path';
import { parseBank, looksLikeBankPage } from './bank.js';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse/lib/pdf-parse.js'); // direct path avoids the package's debug-mode bug

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ---------- text extraction ----------
async function pdfPages(buffer) {
  const pages = [];
  await pdfParse(buffer, {
    pagerender(pageData) {
      return pageData.getTextContent({ normalizeWhitespace: false, disableCombineTextItems: false }).then((tc) => {
        let lastY, text = '';
        for (const item of tc.items) {
          const y = item.transform[5];
          text += lastY === undefined || Math.abs(lastY - y) < 2 ? (text && !text.endsWith('\n') ? '  ' : '') + item.str : '\n' + item.str;
          lastY = y;
        }
        pages.push(text);
        return text;
      });
    },
  });
  return pages;
}

let ocrWorker;
async function ocrImage(buffer) {
  const { createWorker } = await import('tesseract.js');
  if (!ocrWorker) ocrWorker = await createWorker('eng', 1, { cachePath: path.join(__dirname, '.tessdata') });
  const { data } = await ocrWorker.recognize(buffer);
  return data.text;
}

export async function extractPages(file) {
  const name = file.originalname.toLowerCase();
  if (name.endsWith('.pdf')) {
    const pages = await pdfPages(file.buffer);
    const chars = pages.join('').replace(/\s/g, '').length;
    if (chars < 40) {
      const e = new Error('This PDF has no readable text (scanned image). Upload the pages as JPG/PNG instead.');
      e.code = 'SCANNED_PDF';
      throw e;
    }
    return { pages, method: 'pdf-text' };
  }
  return { pages: [await ocrImage(file.buffer)], method: 'ocr' };
}

// ---------- parsing helpers ----------
const num = (s) => (s == null ? 0 : parseFloat(String(s).replace(/[,₹\s]/g, '')) || 0);
const GSTIN_RE = /\b(\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z])\b/g;
const AMT = String.raw`(\d[\d,]*(?:\.\d{1,2})?)`;

function toIso(raw) {
  if (!raw) return '';
  let m = raw.match(/(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})/);
  if (m) {
    let [, d, mo, y] = m;
    if (y.length === 2) y = '20' + y;
    return `${y}-${mo.padStart(2, '0')}-${d.padStart(2, '0')}`; // Indian dd/mm/yyyy
  }
  m = raw.match(/(\d{1,2})[\s\-]+([A-Za-z]{3,9})[a-z]*[\s,\-]+(\d{2,4})/);
  if (m) {
    const mon = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'].indexOf(m[2].slice(0, 3).toLowerCase());
    if (mon >= 0) return `${m[3].length === 2 ? '20' + m[3] : m[3]}-${String(mon + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  }
  return '';
}

function firstMatch(text, regexes) {
  for (const re of regexes) { const m = text.match(re); if (m) return m; }
  return null;
}

function taxAmount(text, tax) {
  // "CGST 9% 810.00", "CGST @ 9%: 810", "CGST (9%) 810", "CGST Amount 810", "CGST 810"
  const re = new RegExp(`${tax}[^\\d\\n]{0,18}?(?:\\d{1,2}(?:\\.\\d+)?\\s*%)?[^\\d\\n]{0,18}?${AMT}(?![\\d,.]*\\s*%)`, 'gi');
  let best = 0, m;
  while ((m = re.exec(text))) { const v = num(m[1]); if (v > best) best = v; }
  return best;
}

export function parseInvoice(text) {
  const t = text.replace(/\r/g, '');
  const lines = t.split('\n').map((l) => l.trim()).filter(Boolean);
  const warnings = [];

  const gstins = [...new Set([...t.matchAll(GSTIN_RE)].map((m) => m[1]))];
  let gstin = gstins[0] || '';
  if (!gstin) { // labelled but malformed (e.g. 14 chars): must start with 2 digits and contain letters+digits
    const m = t.match(/GSTIN(?:\/UIN)?\s*(?:No\.?)?\s*[:\-]?\s*(\d{2}[0-9A-Z]{6,15})\b/i);
    if (m && /[A-Z]/i.test(m[1])) { gstin = m[1].toUpperCase(); warnings.push(`GSTIN "${gstin}" is not a valid 15-character GSTIN`); }
    else warnings.push('GSTIN not found');
  }

  const inv = firstMatch(t, [
    /(?:tax\s+)?invoice\s*(?:no\.?|number|#)\s*[:.\-]?\s*([A-Z0-9][A-Z0-9\/\-_.]{1,24})/i,
    /\bbill\s*(?:no\.?|number)\s*[:.\-]?\s*([A-Z0-9][A-Z0-9\/\-_.]{1,24})/i,
    /\binv\s*(?:no\.?|#)\s*[:.\-]?\s*([A-Z0-9][A-Z0-9\/\-_.]{1,24})/i,
    /\bno\.?\s*[:.\-]\s*([A-Z0-9]{2,}[\/\-][A-Z0-9\/\-_.]+)/i,
  ]);
  const invoiceNo = inv ? inv[1].replace(/[.,]$/, '') : '';
  if (!invoiceNo) warnings.push('Invoice number not found');

  const dm = firstMatch(t, [
    /(?:invoice\s*)?date(?:d)?\s*[:.\-]?\s*(\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4})/i,
    /(?:invoice\s*)?date(?:d)?\s*[:.\-]?\s*(\d{1,2}[\s\-](?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\s,\-]+\d{2,4})/i,
    /(\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{4})/,
  ]);
  const date = toIso(dm?.[1]);
  if (!date) warnings.push('Date not found');

  // vendor: first meaningful line near the top
  const skip = /invoice|gstin|original|duplicate|triplicate|bill of supply|page \d|^tax\b|e-?way|irn|ack|^\d+$|phone|mob|e-?mail|www\./i;
  const vendor = (lines.slice(0, 10).find((l) => /[A-Za-z]{3,}/.test(l) && !skip.test(l) && l.length <= 70) || '').replace(/\s{2,}/g, ' ');
  if (!vendor) warnings.push('Vendor name not found');

  const hm = firstMatch(t, [/(?:HSN|SAC)(?:\/SAC)?(?:\s*code)?[^\d\n]{0,20}(\d{4,8})\b/i]);
  let hsn = hm?.[1] || '';
  if (!hsn) { // HSN column rows: a 4/6/8 digit code (not a round amount like 100000) inside item lines
    const cand = t.match(/\b(\d{4}|\d{6}|\d{8})\b(?=[^\n]*\d[\d,]*\.\d{2})/);
    if (cand && !/0000$/.test(cand[1])) hsn = cand[1];
  }

  const cgst = taxAmount(t, 'CGST');
  const sgst = taxAmount(t, '(?:SGST|UTGST)');
  const igst = taxAmount(t, 'IGST');

  let taxable = 0;
  const tm = [...t.matchAll(new RegExp(`(?:taxable\\s*(?:value|amount|amt)?|sub\\s*-?\\s*total|net\\s*amount)[^\\d\\n]{0,20}${AMT}`, 'gi'))];
  if (tm.length) taxable = Math.max(...tm.map((m) => num(m[1])));

  let total = 0;
  const gm = [...t.matchAll(new RegExp(`(?:grand\\s*total|invoice\\s*(?:total|value)|total\\s*(?:invoice\\s*)?(?:value|amount)|amount\\s*payable|net\\s*payable|total\\s*payable|total)[^\\d\\n]{0,22}${AMT}`, 'gi'))];
  if (gm.length) total = Math.max(...gm.map((m) => num(m[1])));
  if (!total) warnings.push('Total not found, please verify');
  if (!taxable && total && (cgst + sgst + igst)) taxable = +(total - cgst - sgst - igst).toFixed(2);
  if (!taxable) warnings.push('Taxable value not found');

  return { invoiceNo, date, vendor, gstin, hsn, taxable, cgst, sgst, igst, total, _warnings: warnings, _gstins: gstins };
}

// ---------- multi-row invoice register / ledger tables ----------
const NUMERIC_FIELDS = ['taxable', 'cgst', 'sgst', 'igst', 'total'];
const FIELD_RE = {
  taxable: /taxable|assessable|basic\s*value/i,
  cgst: /\bcgst\b/i,
  sgst: /\b(?:sgst|utgst)\b/i,
  igst: /\bigst\b/i,
  total: /\b(?:grand\s*)?total\b|invoice\s*(?:value|amount)/i,
};
const STATUS_WORDS = /^(valid|check|ok|paid|pending|review|✓|✔|⚠)$/i;
const DATE_TOKEN = /\b\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4}\b|\b\d{1,2}[\s\-](?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\s,\-]+\d{2,4}\b/i;
const GSTIN_LOOSE = /^\d{2}[A-Z0-9]{10,13}$/;
const isNumTok = (s) => /^[₹]?\d[\d,]*(?:\.\d+)?$/.test(s);

// Returns the header description if the page contains an invoice-register table header.
export function findTableHeader(text) {
  const lines = normLines(text);
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    const hits = [/invoice|inv\.?\s*no|bill\s*no/i, /gstin/i, /taxable/i, /\bcgst\b/i, /\bsgst\b/i, /\bigst\b/i, /\bhsn\b/i, /vendor|party|supplier|name/i, /date/i]
      .filter((re) => re.test(l)).length;
    if (hits >= 4 && /taxable|cgst|sgst|igst|total/i.test(l)) {
      const order = NUMERIC_FIELDS
        .map((f) => ({ f, pos: l.search(FIELD_RE[f]) }))
        .filter((x) => x.pos >= 0)
        .sort((a, b) => a.pos - b.pos)
        .map((x) => x.f);
      return { index: i, order, hasHsn: /\bhsn\b|\bsac\b/i.test(l), hasGstin: /gstin/i.test(l) };
    }
  }
  return null;
}

const normLines = (text) => text.split('\n').map((l) => l.replace(/\u00a0/g, ' ').trim()).filter(Boolean);

export function parseTable(text, header) {
  const body = normLines(text).slice(header.index + 1);
  const rows = [];
  const warnings = [];

  // Build logical rows first: wrapped cells (e.g. a long vendor name) can spill onto the next physical line.
  const tailLen = (l) => { const t = l.split(/\s+/); let n = 0; while (t.length && STATUS_WORDS.test(t[t.length - 1])) t.pop(); while (t.length && isNumTok(t[t.length - 1])) { t.pop(); n++; } return n; };
  const logical = [];
  for (const raw of body) {
    if (/^(grand\s+)?(sub\s*)?total\b/i.test(raw) || /^page\s+\d/i.test(raw)) continue;
    const prev = logical[logical.length - 1];
    const hasDate = DATE_TOKEN.test(raw);
    const complete = tailLen(raw) >= header.order.length;
    const prevComplete = prev && tailLen(prev.line) >= header.order.length;
    const isGstinLine = raw.split(/\s+/).some((t) => GSTIN_LOOSE.test(t) && /[A-Z]/.test(t));
    if (!prev || hasDate || (prevComplete && (isGstinLine || complete))) logical.push({ line: raw, cont: [] });
    else if (!prevComplete) prev.line += ' ' + raw;
    else if (/[A-Za-z]/.test(raw)) prev.cont.push(raw);
  }

  for (const { line, cont } of logical) {
    const toks = line.split(/\s+/);
    while (toks.length && STATUS_WORDS.test(toks[toks.length - 1])) toks.pop();

    const dateTok = (line.match(DATE_TOKEN) || [])[0];
    const gstinTok = toks.find((t) => GSTIN_LOOSE.test(t) && /[A-Z]/.test(t));

    // trailing run of numeric tokens = the amount columns
    const nums = [];
    let end = toks.length;
    while (end > 0 && isNumTok(toks[end - 1])) { nums.unshift(toks[end - 1]); end--; }

    const row = { invoiceNo: '', date: '', vendor: '', gstin: gstinTok || '', hsn: '', taxable: 0, cgst: 0, sgst: 0, igst: 0, total: 0 };
    const warn = [];

    // amount columns are right-aligned to the header order
    const take = nums.slice(-header.order.length);
    const offset = header.order.length - take.length;
    take.forEach((v, i) => { row[header.order[i + offset]] = num(v); });
    if (offset > 0) warn.push('some amount columns are missing');

    let head = toks.slice(0, end - (nums.length - take.length)); // extra leading numbers stay with the text
    head = head.slice(0, head.length - 0);
    if (nums.length > take.length) head = toks.slice(0, end).concat(nums.slice(0, nums.length - take.length));

    // HSN: 4/6/8 digit token directly before the amounts
    if (header.hasHsn && head.length && /^\d{4}(\d{2}(\d{2})?)?$/.test(head[head.length - 1])) row.hsn = head.pop();
    // everything from the GSTIN onward is not part of invoice no / vendor
    if (gstinTok && head.includes(gstinTok)) head = head.slice(0, head.indexOf(gstinTok));

    const joined = head.join(' ');
    if (dateTok && joined.includes(dateTok)) {
      const at = joined.indexOf(dateTok);
      row.invoiceNo = joined.slice(0, at).trim().replace(/^\d{1,3}\s+(?=\S*[\/\-])/, '');
      row.vendor = joined.slice(at + dateTok.length).trim();
      row.date = toIso(dateTok);
    } else {
      row.invoiceNo = head[0] || '';
      row.vendor = head.slice(1).join(' ');
    }

    if (cont.length) row.vendor = `${row.vendor} ${cont.join(' ')}`.trim();
    if (!row.invoiceNo) warn.push('invoice number not found');
    if (!row.date) warn.push('date not found');
    if (!row.gstin) warn.push('GSTIN not found');
    if (!row.total) warn.push('total not found, please verify');
    rows.push({ ...row, _warn: warn });
  }

  rows.forEach((r, i) => r._warn.forEach((w) => warnings.push(`table row ${i + 1}${r.invoiceNo ? ` (${r.invoiceNo})` : ''}: ${w}`)));
  return { rows: rows.map(({ _warn, ...r }) => r), warnings };
}


// ---------- document classification ----------
export function classify(text) {
  const t = text.toLowerCase();
  // An invoice-register table beats any keyword in a page title/subtitle (e.g. "Transport Lorry Receipts (LR)")
  if (findTableHeader(text)) return 'GST Invoice';
  const bankHits = ['narration', 'withdrawal', 'deposit', 'closing balance', 'opening balance', 'statement of account', 'value date', 'cheque no']
    .filter((k) => t.includes(k)).length;
  if (bankHits >= 2 && /(debit|credit)/.test(t)) return 'Bank Statement';
  const lrHits = ['lorry receipt', 'bilty', 'consignor', 'consignee', 'vehicle no', 'freight', 'l.r. no', 'lr no']
    .filter((k) => t.includes(k)).length;
  if (lrHits >= 3) return 'Transport LR';
  return 'GST Invoice';
}

const looksLikeInvoice = (text) => /invoice|gstin|cgst|sgst|igst|taxable|hsn/i.test(text);

export async function extractFile(file) {
  const { pages, method } = await extractPages(file);
  const out = { docType: 'GST Invoice', method, pages: pages.length, rows: [], warnings: [] };
  const invoiceRows = [];
  const bankPages = [];
  const other = new Set();
  let bankMode = false;

  // classify page by page so a mixed PDF (bills + a bank statement) is handled per page
  pages.forEach((p, i) => {
    const header = findTableHeader(p);
    if (header) { // invoice register / ledger: one record per table row, not per page
      const t = parseTable(p, header);
      t.rows.forEach((r) => invoiceRows.push(r));
      t.warnings.forEach((w) => out.warnings.push(`Page ${i + 1}: ${w}`));
      if (!t.rows.length) out.warnings.push(`Page ${i + 1}: table found but no rows could be read`);
      return;
    }
    const type = classify(p);
    // later pages of a statement often lack the header, so trust earlier pages
    if (type === 'Bank Statement' || (bankMode && looksLikeBankPage(p))) { bankMode = true; bankPages.push(p); return; }
    if (type !== 'GST Invoice') { other.add(type); out.warnings.push(`Page ${i + 1}: looks like a ${type}. ${type} extraction is not available yet, skipped`); return; }
    if (!looksLikeInvoice(p)) { out.warnings.push(`Page ${i + 1}: no invoice fields detected, skipped`); return; }
    const { _warnings, _gstins, ...row } = parseInvoice(p);
    invoiceRows.push(row);
    _warnings.forEach((w) => out.warnings.push(`${file.originalname} p${i + 1}: ${w}`));
  });

  const bank = bankPages.length ? parseBank(bankPages) : { rows: [], warnings: [], opening: null };
  bank.warnings.forEach((w) => out.warnings.push(`Bank statement ${w}`));

  // a batch has one table shape; pick whichever document type produced more rows
  if (bank.rows.length > invoiceRows.length) {
    out.docType = 'Bank Statement';
    out.rows = bank.rows;
    out.opening = bank.opening;
    if (invoiceRows.length) out.warnings.push(`${invoiceRows.length} invoice row(s) were also found but not shown. Upload invoices separately from the statement.`);
  } else {
    out.rows = invoiceRows;
    if (bank.rows.length) out.warnings.push(`${bank.rows.length} bank transaction(s) were also found but not shown. Upload the statement separately.`);
    if (!invoiceRows.length && other.size) out.docType = [...other][0];
  }
  return out;
}
