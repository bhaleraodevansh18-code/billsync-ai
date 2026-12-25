const esc = (s) => String(s ?? '').replace(/[<>&"']/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[c]));

const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
const VALID_GSTIN_RE = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const VALID_HSN_RE = /^\d{4}(\d{2}(\d{2})?)?$/;

// Normalize date strings (YYYY-MM-DD, DD/MM/YYYY, DD-MM-YYYY, or YYYYMMDD) to Tally YYYYMMDD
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

// Normalize a purchase invoice row, sanitize vendorName/gstin/hsn, and guarantee 0.00 balance
function normalizeInvoiceRow(r) {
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

  // Ensure voucher always balances to 0.00 (Credit = Sum of Debits)
  let total = sumParts;
  if (sumParts === 0 && rawTotal > 0) {
    taxable = rawTotal;
    total = rawTotal;
  }

  // Only accept HSN if it is a 4/6/8-digit code and not accidentally the taxable/total amount
  const rawHsn = String(r.hsn ?? '').trim();
  const hsnNum = Number(rawHsn);
  const hsn = VALID_HSN_RE.test(rawHsn) && hsnNum !== taxable && hsnNum !== total ? rawHsn : '';
  const purchaseLedger = hsn ? `Purchase (HSN ${hsn})` : 'Purchase';

  return {
    date: toTallyDate(r.date),
    invoiceNo,
    vendorName,
    gstin,
    hsn,
    purchaseLedger,
    taxable,
    cgst,
    sgst,
    igst,
    total,
  };
}

export function buildTallyXml(rows, opts = {}) {
  if (rows.length && 'narration' in rows[0]) return buildBankTallyXml(rows, opts);

  const normalized = rows.map(normalizeInvoiceRow);

  const vouchers = normalized.map((r) => {
    const gst = [
      ['CGST', r.cgst],
      ['SGST', r.sgst],
      ['IGST', r.igst],
    ].filter(([, v]) => v > 0);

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

  return `<?xml version="1.0" encoding="UTF-8"?>
<ENVELOPE>
  <HEADER><TALLYREQUEST>Import Data</TALLYREQUEST></HEADER>
  <BODY>
    <IMPORTDATA>
      <REQUESTDESC><REPORTNAME>Vouchers</REPORTNAME></REQUESTDESC>
      <REQUESTDATA>${ledgerMasters([
        ...normalized.map((r) => ({
          name: r.vendorName,
          parent: 'Sundry Creditors',
          extra: r.gstin ? `
          <PARTYGSTIN>${esc(r.gstin)}</PARTYGSTIN>` : '',
        })),
        ...normalized.map((r) => ({ name: r.purchaseLedger, parent: 'Purchase Accounts' })),
        ...['CGST', 'SGST', 'IGST']
          .filter((n) => normalized.some((r) => r[n.toLowerCase()] > 0))
          .map((n) => ({
            name: `Input ${n}`,
            parent: 'Duties & Taxes',
            extra: `
          <TAXTYPE>GST</TAXTYPE>
          <GSTDUTYHEAD>${GST_HEADS[n]}</GSTDUTYHEAD>`,
          })),
      ])}${vouchers}
      </REQUESTDATA>
    </IMPORTDATA>
  </BODY>
</ENVELOPE>`;
}

// Bank statement -> Payment (debit) and Receipt (credit) vouchers against a bank ledger and a Suspense ledger.
export function buildBankTallyXml(rows, { bankLedger = 'Bank Account', otherLedger = 'Suspense A/c' } = {}) {
  const vouchers = rows.filter((r) => (+r.debit || 0) > 0 || (+r.credit || 0) > 0).map((r) => {
    const isPay = (+r.debit || 0) > 0;
    const amt = round2(isPay ? +r.debit : +r.credit);
    const type = isPay ? 'Payment' : 'Receipt';
    return `
      <TALLYMESSAGE xmlns:UDF="TallyUDF">
        <VOUCHER VCHTYPE="${type}" ACTION="Create">
          <DATE>${toTallyDate(r.date)}</DATE>
          <VOUCHERTYPENAME>${type}</VOUCHERTYPENAME>
          <NARRATION>${esc(r.narration)}</NARRATION>
          <REFERENCE>${esc(r.refNo)}</REFERENCE>
          <ALLLEDGERENTRIES.LIST>
            <LEDGERNAME>${esc(otherLedger)}</LEDGERNAME>
            <ISDEEMEDPOSITIVE>${isPay ? 'Yes' : 'No'}</ISDEEMEDPOSITIVE>
            <AMOUNT>${isPay ? -amt : amt}</AMOUNT>
          </ALLLEDGERENTRIES.LIST>
          <ALLLEDGERENTRIES.LIST>
            <LEDGERNAME>${esc(bankLedger)}</LEDGERNAME>
            <ISDEEMEDPOSITIVE>${isPay ? 'No' : 'Yes'}</ISDEEMEDPOSITIVE>
            <AMOUNT>${isPay ? amt : -amt}</AMOUNT>
          </ALLLEDGERENTRIES.LIST>
        </VOUCHER>
      </TALLYMESSAGE>`;
  }).join('');
  return `<?xml version="1.0" encoding="UTF-8"?>
<ENVELOPE>
  <HEADER><TALLYREQUEST>Import Data</TALLYREQUEST></HEADER>
  <BODY>
    <IMPORTDATA>
      <REQUESTDESC><REPORTNAME>Vouchers</REPORTNAME></REQUESTDESC>
      <REQUESTDATA>${ledgerMasters([
    { name: bankLedger, parent: 'Bank Accounts' },
    { name: otherLedger, parent: 'Suspense A/c' },
  ])}${vouchers}
      </REQUESTDATA>
    </IMPORTDATA>
  </BODY>
</ENVELOPE>`;
}
