const esc = (s) => String(s ?? '').replace(/[<>&"']/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[c]));

// Embedded CSS stylesheet so opening the .xml file in Chrome/Edge renders clean voucher cards
// instead of the "no style information associated with it" raw XML tree.
// Tally Prime ignores <?xml-stylesheet?> processing instructions and imports the XML normally.
const XML_CSS = `
ENVELOPE{display:block;max-width:860px;margin:32px auto;padding:24px 20px;font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;color:#0f172a;background:#f8fafc}
ENVELOPE::before{content:"BillSync AI — Tally Prime Import File";display:block;font-size:20px;font-weight:700;color:#0f172a;margin-bottom:4px}
HEADER{display:block;font-size:13px;color:#475569;margin-bottom:20px;padding-bottom:14px;border-bottom:1px solid #e2e8f0}
TALLYREQUEST::before{content:"Ready for Tally Prime (Gateway of Tally → Import Data → Vouchers) · "}
REQUESTDESC{display:none}
BODY,IMPORTDATA,REQUESTDATA,TALLYMESSAGE{display:block}
TALLYMESSAGE:has(> LEDGER){display:inline-block}
LEDGER{display:inline-flex;gap:5px;align-items:center;background:#fff;border:1px solid #e2e8f0;border-radius:999px;padding:4px 12px;margin:0 8px 10px 0;font-size:12px;color:#334155}
LEDGER>NAME{font-weight:600;color:#0f172a}
LEDGER>PARENT::before{content:"(";color:#64748b}
LEDGER>PARENT::after{content:")";color:#64748b}
LEDGER>PARTYGSTIN,LEDGER>TAXTYPE,LEDGER>GSTDUTYHEAD{display:none}
VOUCHER{display:block;background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:16px 20px;margin:12px 0;box-shadow:0 1px 2px rgba(15,23,42,.05)}
VOUCHERTYPENAME{display:inline-block;background:#fff1ef;color:#e11d48;border:1px solid #fecdd3;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;padding:2px 8px;border-radius:999px;margin-right:10px}
DATE{display:inline-block;font-size:12px;font-weight:600;color:#475569;margin-right:12px}
DATE::before{content:"Date: ";font-weight:400;color:#64748b}
VOUCHERNUMBER{display:inline-block;font-size:12px;font-weight:600;color:#0f172a;margin-right:12px}
VOUCHERNUMBER::before{content:"Invoice: ";font-weight:400;color:#64748b}
REFERENCE{display:inline-block;font-size:12px;color:#475569;margin-right:12px}
REFERENCE::before{content:"Ref: ";color:#64748b}
REFERENCE:empty{display:none}
PARTYLEDGERNAME{display:block;font-size:14px;font-weight:600;color:#0f172a;margin-top:8px}
PARTYGSTIN{display:block;font-size:12px;font-family:ui-monospace,Consolas,monospace;color:#475569;margin-bottom:6px}
PARTYGSTIN::before{content:"GSTIN: "}
PARTYGSTIN:empty{display:none}
NARRATION{display:block;font-size:13px;color:#334155;margin:8px 0;padding:6px 10px;background:#f8fafc;border-radius:6px}
ALLLEDGERENTRIES\\.LIST{display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-top:1px solid #f1f5f9;font-size:13px}
LEDGERNAME{font-weight:500;color:#0f172a}
ISDEEMEDPOSITIVE{display:none}
AMOUNT{font-family:ui-monospace,Consolas,monospace;font-weight:600;color:#0f172a}
AMOUNT::before{content:"₹"}
`.trim();
const XML_PI = `<?xml-stylesheet type="text/css" href="data:text/css;charset=utf-8,${encodeURIComponent(XML_CSS)}"?>`;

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
export function buildTallyXml(rows, opts = {}) {
  if (rows.length && 'narration' in rows[0]) return buildBankTallyXml(rows, opts);
  const fmtDate = (d) => String(d).replace(/-/g, '');
  const vouchers = rows.map((r) => {
    const gst = [['CGST', r.cgst], ['SGST', r.sgst], ['IGST', r.igst]].filter(([, v]) => Number(v) > 0);
    return `
      <TALLYMESSAGE xmlns:UDF="TallyUDF">
        <VOUCHER VCHTYPE="Purchase" ACTION="Create">
          <DATE>${fmtDate(r.date)}</DATE>
          <VOUCHERTYPENAME>Purchase</VOUCHERTYPENAME>
          <VOUCHERNUMBER>${esc(r.invoiceNo)}</VOUCHERNUMBER>
          <REFERENCE>${esc(r.invoiceNo)}</REFERENCE>
          <PARTYLEDGERNAME>${esc(r.vendor)}</PARTYLEDGERNAME>
          <PARTYGSTIN>${esc(r.gstin)}</PARTYGSTIN>
          <ALLLEDGERENTRIES.LIST>
            <LEDGERNAME>${esc(r.vendor)}</LEDGERNAME>
            <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
            <AMOUNT>${Number(r.total)}</AMOUNT>
          </ALLLEDGERENTRIES.LIST>
          <ALLLEDGERENTRIES.LIST>
            <LEDGERNAME>Purchase (HSN ${esc(r.hsn)})</LEDGERNAME>
            <ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE>
            <AMOUNT>-${Number(r.taxable)}</AMOUNT>
          </ALLLEDGERENTRIES.LIST>${gst.map(([n, v]) => `
          <ALLLEDGERENTRIES.LIST>
            <LEDGERNAME>Input ${n}</LEDGERNAME>
            <ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE>
            <AMOUNT>-${Number(v)}</AMOUNT>
          </ALLLEDGERENTRIES.LIST>`).join('')}
        </VOUCHER>
      </TALLYMESSAGE>`;
  }).join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
${XML_PI}
<ENVELOPE>
  <HEADER><TALLYREQUEST>Import Data</TALLYREQUEST></HEADER>
  <BODY>
    <IMPORTDATA>
      <REQUESTDESC><REPORTNAME>Vouchers</REPORTNAME></REQUESTDESC>
      <REQUESTDATA>${ledgerMasters([
        ...rows.map((r) => ({ name: r.vendor, parent: 'Sundry Creditors', extra: r.gstin ? `
          <PARTYGSTIN>${esc(r.gstin)}</PARTYGSTIN>` : '' })),
        ...rows.map((r) => ({ name: `Purchase (HSN ${r.hsn})`, parent: 'Purchase Accounts' })),
        ...['CGST', 'SGST', 'IGST'].filter((n) => rows.some((r) => Number(r[n.toLowerCase()]) > 0)).map((n) => ({ name: `Input ${n}`, parent: 'Duties & Taxes', extra: `
          <TAXTYPE>GST</TAXTYPE>
          <GSTDUTYHEAD>${GST_HEADS[n]}</GSTDUTYHEAD>` })),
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
    const amt = isPay ? +r.debit : +r.credit;
    const type = isPay ? 'Payment' : 'Receipt';
    return `
      <TALLYMESSAGE xmlns:UDF="TallyUDF">
        <VOUCHER VCHTYPE="${type}" ACTION="Create">
          <DATE>${String(r.date).replace(/-/g, '')}</DATE>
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
${XML_PI}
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

