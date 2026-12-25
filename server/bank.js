// Bank statement parser (text-based). One record per transaction; multi-line narrations are merged.
const MON = '(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*';
const DATE_START = new RegExp(`^(\\d{4}-\\d{2}-\\d{2}|\\d{1,2}[\\/\\-.]\\d{1,2}[\\/\\-.]\\d{2,4}|\\d{1,2}[\\s\\-]${MON}[\\s,\\-]+\\d{2,4})\\b`, 'i');
const AMT = /^[₹]?\d[\d,]*\.\d{2}$/;
const DASH = /^[-–—]+$/;
const isCell = (t) => AMT.test(t) || DASH.test(t);
// take up to 3 trailing amount cells; the right-most real amount is the balance, dashes become 0.00
function takeAmounts(toks) {
  const out = [];
  while (toks.length && out.length < 3 && isCell(toks[toks.length - 1])) out.unshift(toks.pop());
  while (out.length && DASH.test(out[out.length - 1])) toks.push(out.pop()); // a trailing dash is narration, not an amount
  return out.map((t) => (DASH.test(t) ? '0.00' : t));
}
const num = (s) => parseFloat(String(s).replace(/[,₹]/g, '')) || 0;

export function bankIso(raw) {
  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) return raw.slice(0, 10);
  let m = raw.match(/(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})/);
  if (m) { const y = m[3].length === 2 ? '20' + m[3] : m[3]; return `${y}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`; }
  m = raw.match(new RegExp(`(\\d{1,2})[\\s\\-]+(${MON})[\\s,\\-]+(\\d{2,4})`, 'i'));
  if (m) {
    const mon = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'].indexOf(m[2].slice(0, 3).toLowerCase());
    return `${m[3].length === 2 ? '20' + m[3] : m[3]}-${String(mon + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  }
  return '';
}

const CREDIT_HINT = /\b(cr|credit|deposit|received|salary|interest|neft\s*cr|imps\s*cr|by\s+(?:transfer|clg|cash)|refund|reversal)\b|\/cr\//i;

function refFrom(narration) {
  const m = narration.match(/\b(?:UTR|REF(?:ERENCE)?|RRN|CHQ|CHEQUE)[\s:.\-#]*(?:NO\.?)?[\s:.\-#]*([A-Z0-9]{5,})\b/i) || narration.match(/\b(\d{9,16})\b/) || narration.match(/\b([A-Z]{4}\d{6,}[A-Z0-9]*)\b/);
  return m ? m[1] : '';
}

// Running-balance check: previous balance - debit + credit must equal this row's balance.
export function balanceBreaks(rows, opening = null) {
  let n = 0, prev = opening;
  rows.forEach((r) => {
    if (prev != null && Math.abs(prev - (+r.debit || 0) + (+r.credit || 0) - (+r.balance || 0)) > 0.01) n++;
    prev = +r.balance || 0;
  });
  return n;
}

export function looksLikeBankPage(text) {
  const lines = text.split('\n');
  return lines.filter((l) => DATE_START.test(l.trim()) && l.trim().split(/\s+/).filter((t) => AMT.test(t)).length >= 2).length >= 2;
}

export function parseBank(pages, ctx = {}) {
  const rows = [];
  const warnings = [];
  let opening = ctx.opening ?? null;
  let prevBal = ctx.prevBalance ?? null;
  let cur = null;

  const flush = () => {
    if (!cur) return;
    const { dateTok, mid, amts, crdr } = cur;
    const narration = mid.join(' ').replace(/\s{2,}/g, ' ').trim();
    const row = { date: bankIso(dateTok), narration, refNo: refFrom(narration), debit: 0, credit: 0, balance: 0 };
    const w = [];
    if (amts.length >= 3) {
      const [d, c, b] = amts.slice(-3).map(num);
      row.debit = d; row.credit = c; row.balance = b;
    } else if (amts.length === 2) {
      const [a, b] = amts.map(num);
      row.balance = b;
      let isCredit;
      if (prevBal != null) isCredit = b > prevBal;
      else if (crdr) isCredit = /cr/i.test(crdr);
      else { isCredit = CREDIT_HINT.test(narration); w.push('debit/credit guessed from the narration'); }
      if (isCredit) row.credit = a; else row.debit = a;
    } else {
      if (amts.length !== 1 || prevBal == null) w.push('amount columns could not be read');
      if (amts.length === 1) row.balance = num(amts[0]);
    }
    if (!row.debit && !row.credit && prevBal != null && row.balance && Math.abs(prevBal - row.balance) > 0.005) {
      const delta = +(prevBal - row.balance).toFixed(2); // >0: money went out
      if (delta > 0) row.debit = delta; else row.credit = -delta;
      w.push('amount inferred from the running balance');
    }
    if (!row.date) w.push('date not found');
    rows.push({ ...row, _w: w });
    prevBal = row.balance;
    cur = null;
  };

  for (const page of pages) {
    let stop = false; // reset per page: later pages may carry more transactions
    for (const raw of page.split('\n')) {
      const line = raw.replace(/\u00a0/g, ' ').trim();
      if (!line) continue;
      const isSummary = (/\b(total\s+debits?|total\s+credits?|closing\s+balance|statement\s+summary|grand\s+total)\b/i.test(line) && !DATE_START.test(line))
        || (/^opening\s+balance\b/i.test(line) && !/\d[\d,]*\.\d{2}/.test(line));
      if (isSummary && (cur || rows.length)) { flush(); stop = true; continue; }
      if (stop) continue; // rest of this page is footer (summary boxes, notes)
      const ob = line.match(/opening\s+balance[^\d\n]{0,20}(\d[\d,]*\.\d{2})/i);
      if (ob && opening == null) { opening = num(ob[1]); if (prevBal == null) prevBal = opening; continue; }
      if (/^(closing\s+balance|total|grand\s+total|page\s+\d|statement|account\s+(no|number|name)|ifsc|branch|customer)/i.test(line) && !DATE_START.test(line)) { flush(); continue; }
      const dm = line.match(DATE_START);
      if (dm) {
        flush();
        let rest = line.slice(dm[0].length).trim();
        // optional value date straight after the transaction date
        const vd = rest.match(DATE_START);
        if (vd) rest = rest.slice(vd[0].length).trim();
        const toks = rest.split(/\s+/);
        let crdr = '';
        const last = toks[toks.length - 1];
        if (/^(cr|dr)\.?$/i.test(last)) crdr = toks.pop();
        const amts = [];
        amts.push(...takeAmounts(toks));
        cur = { dateTok: dm[0], mid: toks, amts, crdr };
      } else if (cur) {
        // wrapped narration: continue the current transaction (ignore pure header lines)
        if (!/^(date|txn|tran|value|narration|particulars|description|withdrawal|deposit|debit|credit|balance|chq|ref)\b/i.test(line)) {
          const toks = line.split(/\s+/);
          if (cur.amts.length < 2) { // amounts that wrapped onto the continuation line
            if (/^(cr|dr)\.?$/i.test(toks[toks.length - 1])) cur.crdr = toks.pop();
            const more = takeAmounts(toks);
            cur.amts = [...cur.amts, ...more].slice(-3);
          }
          if (toks.length) cur.mid.push(toks.join(' '));
        }
      }
    }
  }
  flush();

  rows.forEach((r, i) => r._w.forEach((m) => warnings.push(`row ${i + 1}${r.date ? ` (${r.date})` : ''}: ${m}`)));
  return { rows: rows.map(({ _w, ...r }) => r), warnings, opening };
}


