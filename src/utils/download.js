const esc = (s) => String(s ?? '').replace(/[<>&"']/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[c]));

const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
const VALID_GSTIN_RE = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const VALID_HSN_RE = /^\d{4}(\d{2}(\d{2})?)?$/;

function toTallyDate(d) {
  const s = String(d ?? '').trim();
  if (/^\d{8}$/.test(s)) return s;
  const iso = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (iso) return `${iso[1]}${iso[2].padStart(2, '0')}${iso[3].padStart(2, '0')}`;
  const dmy = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (dmy) return `${dmy[3]}${dmy[2].padStart(2, '0')}${dmy[1].padStart(2, '0')}`;
  const digits = s.replace(/\D/g, '');
  if (digits.length === 8) return digits;
  return new Date().toISOString().slice(0, 10).replace(/-/g, '');
}

export function saveBlob(content, filename, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// Ledger masters so Tally can create any ledger that doesn't exist yet during import.
function ledgerMasters(list) {
  const seen = new Set();
  return list.filter((l) => l.name && !seen.has(l.name) && seen.add(l.name)).map((l) => `
      <TALLYMESSAGE xmlns:UDF="TallyUDF">
        <LEDGER NAME="${esc(l.name)}" ACTION="Create">
          <NAME>${esc(l.name)}</NAME>
          <PARENT>${esc(l.parent)}</PARENT>${l.extra || ''}
        </LEDGER>
      </TALLYMESSAGE>`).join('');
}
const GST_HEADS = { CGST: 'Central Tax', SGST: 'State Tax', IGST: 'Integrated Tax' };

export const isBankRows = (rows) => rows.length > 0 && 'narration' in rows[0];

export function downloadCsv(rows, filename = 'billsysncai-export.csv') {
  const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  if (isBankRows(rows)) {
    const head = ['Date', 'Narration', 'Ref No', 'Debit', 'Credit', 'Balance'];
    const lines = [head.map(q).join(',')].concat(rows.map((r) => [r.date, r.narration, r.refNo, r.debit, r.credit, r.balance].map(q).join(',')));
    return saveBlob('\uFEFF' + lines.join('\r\n'), filename, 'text/csv;charset=utf-8');
  }
  const head = ['Invoice No', 'Date', 'Vendor Name', 'GSTIN', 'HSN', 'Taxable', 'CGST', 'SGST', 'IGST', 'Total'];
  const lines = [head.map(q).join(',')].concat(
    rows.map((r) => [r.invoiceNo, r.date, r.vendorName ?? r.vendor, r.gstin, r.hsn, r.taxable, r.cgst, r.sgst, r.igst, r.total].map(q).join(','))
  );
  saveBlob('\uFEFF' + lines.join('\r\n'), filename, 'text/csv;charset=utf-8');
}

function bankTallyXml(rows) {
  const v = rows.filter((r) => +r.debit > 0 || +r.credit > 0).map((r) => {
    const pay = +r.debit > 0, amt = round2(pay ? +r.debit : +r.credit), t = pay ? 'Payment' : 'Receipt';
    return `
      <TALLYMESSAGE xmlns:UDF="TallyUDF">
        <VOUCHER VCHTYPE="${t}" ACTION="Create">
          <DATE>${toTallyDate(r.date)}</DATE>
          <VOUCHERTYPENAME>${t}</VOUCHERTYPENAME>
          <NARRATION>${esc(r.narration)}</NARRATION>
          <REFERENCE>${esc(r.refNo)}</REFERENCE>
          <ALLLEDGERENTRIES.LIST><LEDGERNAME>Suspense A/c</LEDGERNAME><ISDEEMEDPOSITIVE>${pay ? 'Yes' : 'No'}</ISDEEMEDPOSITIVE><AMOUNT>${pay ? -amt : amt}</AMOUNT></ALLLEDGERENTRIES.LIST>
          <ALLLEDGERENTRIES.LIST><LEDGERNAME>Bank Account</LEDGERNAME><ISDEEMEDPOSITIVE>${pay ? 'No' : 'Yes'}</ISDEEMEDPOSITIVE><AMOUNT>${pay ? amt : -amt}</AMOUNT></ALLLEDGERENTRIES.LIST>
        </VOUCHER>
      </TALLYMESSAGE>`;
  }).join('');
  return `<?xml version="1.0" encoding="UTF-8"?>
<ENVELOPE>
  <HEADER><TALLYREQUEST>Import Data</TALLYREQUEST></HEADER>
  <BODY><IMPORTDATA><REQUESTDESC><REPORTNAME>Vouchers</REPORTNAME></REQUESTDESC><REQUESTDATA>${ledgerMasters([{ name: 'Bank Account', parent: 'Bank Accounts' }, { name: 'Suspense A/c', parent: 'Suspense A/c' }])}${v}
  </REQUESTDATA></IMPORTDATA></BODY>
</ENVELOPE>`;
}

export function normalizeInvoiceRow(r) {
  const rawVendor = String(r.vendorName ?? r.vendor ?? '').trim();
  const vendorName = rawVendor && !/^range-\d+$/i.test(rawVendor) ? rawVendor : 'Sundry Creditor';
  const invoiceNo = String(r.invoiceNo ?? '').trim();

  const rawGstin = String(r.gstin ?? '').trim().toUpperCase();
  const gstin = VALID_GSTIN_RE.test(rawGstin) ? rawGstin : '';

  let taxable = round2(r.taxable);
  const cgst = round2(r.cgst);
  const sgst = round2(r.sgst);
  const igst = round2(r.igst);
  const sumParts = round2(taxable + cgst + sgst + igst);
  const rawTotal = round2(r.total);

  let total = sumParts;
  if (sumParts === 0 && rawTotal > 0) {
    taxable = rawTotal;
    total = rawTotal;
  }

  const rawHsn = String(r.hsn ?? '').trim();
  const hsnNum = Number(rawHsn);
  const hsn = VALID_HSN_RE.test(rawHsn) && hsnNum !== taxable && hsnNum !== total ? rawHsn : '';
  const purchaseLedger = hsn ? `Purchase (HSN ${hsn})` : 'Purchase';

  return { date: toTallyDate(r.date), invoiceNo, vendorName, gstin, hsn, purchaseLedger, taxable, cgst, sgst, igst, total };
}

export function downloadTallyXml(rows, filename = 'billsysncai-tally.xml') {
  if (isBankRows(rows)) return saveBlob(bankTallyXml(rows), filename, 'application/xml');
  const normalized = rows.map(normalizeInvoiceRow);
  const vouchers = normalized.map((r) => {
    const gst = [['CGST', r.cgst], ['SGST', r.sgst], ['IGST', r.igst]].filter(([, v]) => v > 0);
    return `
      <TALLYMESSAGE xmlns:UDF="TallyUDF">
        <VOUCHER VCHTYPE="Purchase" ACTION="Create">
          <DATE>${r.date}</DATE>
          <VOUCHERTYPENAME>Purchase</VOUCHERTYPENAME>
          <VOUCHERNUMBER>${esc(r.invoiceNo)}</VOUCHERNUMBER>
          <REFERENCE>${esc(r.invoiceNo)}</REFERENCE>
          <PARTYLEDGERNAME>${esc(r.vendorName)}</PARTYLEDGERNAME>${r.gstin ? `
          <PARTYGSTIN>${esc(r.gstin)}</PARTYGSTIN>` : ''}
          <ALLLEDGERENTRIES.LIST>
            <LEDGERNAME>${esc(r.vendorName)}</LEDGERNAME>
            <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
            <AMOUNT>${r.total}</AMOUNT>
          </ALLLEDGERENTRIES.LIST>
          <ALLLEDGERENTRIES.LIST>
            <LEDGERNAME>${esc(r.purchaseLedger)}</LEDGERNAME>
            <ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE>
            <AMOUNT>${r.taxable > 0 ? -r.taxable : 0}</AMOUNT>
          </ALLLEDGERENTRIES.LIST>${gst.map(([n, v]) => `
          <ALLLEDGERENTRIES.LIST>
            <LEDGERNAME>Input ${n}</LEDGERNAME>
            <ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE>
            <AMOUNT>-${v}</AMOUNT>
          </ALLLEDGERENTRIES.LIST>`).join('')}
        </VOUCHER>
      </TALLYMESSAGE>`;
  }).join('');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<ENVELOPE>
  <HEADER><TALLYREQUEST>Import Data</TALLYREQUEST></HEADER>
  <BODY>
    <IMPORTDATA>
      <REQUESTDESC><REPORTNAME>Vouchers</REPORTNAME></REQUESTDESC>
      <REQUESTDATA>${ledgerMasters([
        ...normalized.map((r) => ({ name: r.vendorName, parent: 'Sundry Creditors', extra: r.gstin ? `\n          <PARTYGSTIN>${esc(r.gstin)}</PARTYGSTIN>` : '' })),
        ...normalized.map((r) => ({ name: r.purchaseLedger, parent: 'Purchase Accounts' })),
        ...['CGST', 'SGST', 'IGST'].filter((n) => normalized.some((r) => r[n.toLowerCase()] > 0)).map((n) => ({ name: `Input ${n}`, parent: 'Duties & Taxes', extra: `\n          <TAXTYPE>GST</TAXTYPE>\n          <GSTDUTYHEAD>${GST_HEADS[n]}</GSTDUTYHEAD>` })),
      ])}${vouchers}
      </REQUESTDATA>
    </IMPORTDATA>
  </BODY>
</ENVELOPE>`;
  saveBlob(xml, filename, 'application/xml');
}
