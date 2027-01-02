// Mock data layer. Replace these exports with fetch() calls to the .NET OCR API later.

export const SUPPORT_EMAIL = 'support@billsysncai.in';

export const batches = [
  { id: 'b1', name: 'Apr-2026 Purchase Invoices (12 files)', docType: 'GST Invoice' },
  { id: 'b2', name: 'SBI Current A/c Statement (Q1)', docType: 'Bank Statement' },
  { id: 'b3', name: 'Lorry Receipts — Nashik Route', docType: 'Transport LR' },
];

export const initialRows = [
  { id: 1, invoiceNo: 'INV/24-25/0412', date: '2026-04-03', vendor: 'Shree Ganesh Traders', gstin: '27AABCS1429B1Z5', hsn: '7214', taxable: 100000, cgst: 9000, sgst: 9000, igst: 0, total: 118000 },
  { id: 2, invoiceNo: 'GT/1187', date: '2026-04-07', vendor: 'Gujarat Tiles & Ceramics', gstin: '24AAACG2115R1ZN', hsn: '6908', taxable: 54500, cgst: 0, sgst: 0, igst: 9810, total: 64310 },
  { id: 3, invoiceNo: 'MH-8841', date: '2026-04-11', vendor: 'Om Sai Hardware', gstin: '27AAFFO5522K1Z', hsn: '8302', taxable: 23800, cgst: 2142, sgst: 2142, igst: 0, total: 28084 },
  { id: 4, invoiceNo: 'RT/0099', date: '2026-04-15', vendor: 'Rajesh Transport Co.', gstin: '29AAECR7781M1ZX', hsn: '9965', taxable: 18000, cgst: 450, sgst: 450, igst: 0, total: 19800 },
  { id: 5, invoiceNo: 'KP/2290', date: '2026-04-21', vendor: 'Kisan Pipes Pvt Ltd', gstin: '07AABCK3340D1ZQ', hsn: '3917', taxable: 76250, cgst: 0, sgst: 0, igst: 13725, total: 89975 },
];

// Add a YouTube video id (e.g. 'dQw4w9WgXcQ') to youtubeId and the card will play it inline.
export const tutorialVideos = [
  { title: 'Convert your first GST invoice', duration: '1:30', desc: 'Upload, review, export.', youtubeId: '' },
  { title: 'Bank statements to Excel', duration: '1:15', desc: 'SBI, HDFC, ICICI and more.', youtubeId: '' },
  { title: 'Fix flagged rows fast', duration: '1:00', desc: 'Yellow math errors, red GSTINs.', youtubeId: '' },
  { title: 'Import Tally Prime XML', duration: '2:00', desc: 'Vouchers into Tally in clicks.', youtubeId: '' },
];

export const initialCredits = { left: 10, total: 10 };

export const recentBatches = [
  { id: 'r1', date: '2026-04-28', name: 'Apr Purchase Invoices', client: 'Shree Ganesh Traders', files: 12, pages: 34, docType: 'GST Invoice', status: 'Needs Review' },
  { id: 'r2', date: '2026-04-22', name: 'SBI Current A/c Q1', client: 'Patil Constructions', files: 1, pages: 18, docType: 'Bank Statement', status: 'Completed' },
  { id: 'r3', date: '2026-04-15', name: 'Nashik Route Lorry Receipts', client: 'Rajesh Transport Co.', files: 24, pages: 24, docType: 'Transport LR', status: 'Completed' },
  { id: 'r4', date: '2026-04-09', name: 'HDFC OD Account Statement', client: 'Om Sai Hardware', files: 2, pages: 11, docType: 'Bank Statement', status: 'Needs Review' },
  { id: 'r5', date: '2026-04-02', name: 'March Vendor Bills (WhatsApp)', client: 'Kisan Pipes Pvt Ltd', files: 31, pages: 31, docType: 'GST Invoice', status: 'Completed' },
  { id: 'r6', date: '2026-03-28', name: 'ICICI Savings FY Statement', client: 'Dr. Mehta Clinic', files: 1, pages: 26, docType: 'Bank Statement', status: 'Completed' },
  { id: 'r7', date: '2026-03-21', name: 'Mar Freight Bilty', client: 'Gujarat Tiles & Ceramics', files: 15, pages: 15, docType: 'Transport LR', status: 'Needs Review' },
  { id: 'r8', date: '2026-03-14', name: 'Feb Sales Invoices', client: 'Sai Electricals', files: 20, pages: 42, docType: 'GST Invoice', status: 'Completed' },
  { id: 'r9', date: '2026-03-06', name: 'Axis Current A/c Statement', client: 'Amit Stationers', files: 1, pages: 9, docType: 'Bank Statement', status: 'Completed' },
  { id: 'r10', date: '2026-02-27', name: 'Jan Purchase Invoices', client: 'Reliance Retail Franchise', files: 18, pages: 40, docType: 'GST Invoice', status: 'Completed' },
];

export const dashboardStats = { pagesRemaining: 142, convertedThisMonth: 187 };

// Sample rows per recent batch, so each download is different. Replace with GET /api/batches/:id.
const mk = (id, invoiceNo, date, vendor, gstin, hsn, taxable, cgst, sgst, igst) => ({
  id, invoiceNo, date, vendor, gstin, hsn, taxable, cgst, sgst, igst, total: taxable + cgst + sgst + igst,
});
const bk = (id, date, narration, refNo, debit, credit, balance) => ({ id, date, narration, refNo, debit, credit, balance });
// Bank statement samples (opening balance 3,60,400.00). The last SBI row intentionally breaks the running balance.
export const sbiOpening = 360400;
const sbiRows = [
  bk(1, '2026-04-02', 'UPI/4471/METRO CASH & CARRY/PAYMENT FOR GOODS', '4471', 42000, 0, 318400),
  bk(2, '2026-04-05', 'NEFT CR AXISP00421/PATIL CONSTRUCTIONS', 'AXISP00421', 0, 120000, 438400),
  bk(3, '2026-04-09', 'NEFT/SHARMA LOGISTICS/FREIGHT MAR', '', 15500, 0, 422900),
  bk(4, '2026-04-18', 'CHQ 000021 NASHIK POWER DIST', '000021', 8200, 0, 414700),
  bk(5, '2026-04-21', 'UPI/9988776655/SAI ELECTRICALS', '9988776655', 5000, 0, 410700),
  bk(6, '2026-04-22', 'INTEREST CREDIT', '', 0, 312, 411012),
];
export const batchRows = {
  r1: initialRows,
  r2: sbiRows,
  r3: [
    mk(1, 'LR/NSK/10231', '2026-04-03', 'Rajesh Transport Co.', '27AAECR7781M1ZX', '9965', 12000, 300, 300, 0),
    mk(2, 'LR/NSK/10232', '2026-04-04', 'Rajesh Transport Co.', '27AAECR7781M1ZX', '9965', 9500, 237.5, 237.5, 0),
    mk(3, 'LR/NSK/10240', '2026-04-08', 'Patil Roadlines', '27AABFP3320L1ZR', '9965', 15800, 395, 395, 0),
  ],
  r4: [
    bk(1, '2026-04-01', 'RTGS/TATA STEEL LTD/INV 5502', '5502', 250000, 0, 1750000),
    bk(2, '2026-04-05', 'IMPS/BHARAT PETROLEUM/FUEL', '1198', 31200, 0, 1718800),
    bk(3, '2026-04-07', 'NEFT CR/SHREE GANESH TRADERS', '', 0, 118000, 1836800),
  ],
  r5: [
    mk(1, 'WA/0301', '2026-03-04', 'Sai Electricals', '27AAHFS4410B1ZK', '8536', 18400, 1656, 1656, 0),
    mk(2, 'WA/0302', '2026-03-09', 'Amit Stationers', '27AAJPA7712F1Z', '4820', 6400, 576, 576, 0),
    mk(3, 'WA/0303', '2026-03-17', 'Reliance Retail', '27AABCR8809K1ZD', '3926', 22000, 0, 0, 3960),
  ],
};

// "Try sample" pills on the home page. Opens /converter pre-loaded with these rows.
export const sampleSets = {
  gst: { name: 'Sample GST Invoice.pdf', docType: 'GST Invoice', rows: initialRows },
  sbi: { name: 'Sample SBI Statement.pdf', docType: 'Bank Statement', rows: batchRows.r2, opening: sbiOpening },
  lr: { name: 'Sample Lorry Receipt (LR).jpg', docType: 'Transport LR', rows: batchRows.r3 },
};

export const homeStats = [
  ['~30 sec', 'Average batch conversion time'],
  ['15-digit GSTIN', 'Auto-validated on every row'],
  ['8+ Indian Banks', 'SBI, HDFC, ICICI, BOI, Axis & more'],
  ['24-hr Auto-Delete', 'Your client files are not stored long-term'],
];

export const previewRows = [
  { inv: 'INV-084', gstin: '27AABCU9603R1ZM', taxable: 12500, cgst: 1125, sgst: 1125, total: 14750 },
  { inv: 'INV-085', gstin: '27AADCB2230M1Z2', taxable: 8000, cgst: 720, sgst: 720, total: 9400 },
  { inv: 'LR-412', gstin: '27AAACG1234F1Z5', taxable: 6400, cgst: 160, sgst: 160, total: 6720 },
];

export const supportedFormats = [
  { title: 'GST Invoices', fields: 'Extracts Invoice No, Date, GSTIN, HSN, Taxable Value, CGST/SGST/IGST', output: 'GSTR-2B Excel' },
  { title: 'Bank Statements', fields: 'Splits multi-line narrations, Debit, Credit, Closing Balance', output: 'Tally XML' },
  { title: 'Transport LR / Bilty', fields: 'Captures Vehicle No, Consignor/Consignee, Freight, Deductions', output: 'Trip Sheet Excel' },
];

export const plan = { name: 'CA / Office Pro', used: 1058, total: 1200, renews: '2026-05-05' };

// pages converted per day, last 14 days
export const dailyPages = [6, 14, 9, 22, 18, 4, 0, 16, 25, 31, 12, 19, 28, 23];

export const docTypeBreakdown = [
  { label: 'GST Invoices', value: 112, color: '#ff6d5a' },
  { label: 'Bank Statements', value: 48, color: '#a78bfa' },
  { label: 'Transport LRs', value: 27, color: '#94a3b8' },
];

export const attention = [
  { id: 'a1', text: '3 rows with math mismatch', batch: 'Apr Purchase Invoices', kind: 'math' },
  { id: 'a2', text: '2 invalid GSTINs (not 15 characters)', batch: 'Apr Purchase Invoices', kind: 'gstin' },
  { id: 'a3', text: '1 low-confidence page (blurry photo)', batch: 'HDFC OD Account Statement', kind: 'blur' },
];

export const activity = [
  { id: 'e1', text: 'Batch "Apr Purchase Invoices" converted (12 files)', time: '2 hours ago' },
  { id: 'e2', text: 'Tally XML downloaded for "SBI Current A/c Q1"', time: 'Yesterday' },
  { id: 'e3', text: 'Credit Pack purchased · ₹199 via UPI', time: '6 days ago' },
  { id: 'e4', text: 'Excel exported for "Nashik Route Lorry Receipts"', time: '9 days ago' },
];
export const MINUTES_SAVED_PER_PAGE = 2;

export const billing = [
  { id: 'INV-BS-0231', date: '2026-04-01', desc: 'Credit Pack — 200 pages', method: 'UPI (Razorpay)', amount: 199, status: 'Paid' },
  { id: 'INV-BS-0198', date: '2026-03-05', desc: 'CA / Office Pro — monthly', method: 'Card (Razorpay)', amount: 499, status: 'Paid' },
  { id: 'INV-BS-0164', date: '2026-02-05', desc: 'CA / Office Pro — monthly', method: 'PhonePe UPI', amount: 499, status: 'Paid' },
];

export const plans = [
  {
    name: 'Free Trial', price: '₹0', suffix: '', button: 'Start Free', to: '/converter',
    features: ['10 pages free', 'GST Invoice & Bank Statement extraction', 'Excel export', 'No login needed to test'],
  },
  {
    name: 'Credit Pack', price: '₹199', suffix: 'one-time', badge: 'Best for Occasional Use', button: 'Buy 200 Pages', to: '/dashboard',
    features: ['200 pages (never expire)', 'GST Invoices + Bank Statements + Transport LRs', 'Excel + Tally Prime XML export', 'Email support'],
  },
  {
    name: 'CA / Office Pro', price: '₹499', suffix: '/month', badge: 'Most Popular', highlight: true, button: 'Upgrade to Pro', to: '/dashboard',
    features: ['1,200 pages/month', 'Bulk upload (up to 50 files at once)', 'Auto GST math-check & GSTR-2B format', 'Priority processing'],
  },
];

export const faqs = [
  { q: 'Can billsysncai read blurry WhatsApp photos?', a: 'Yes, in most cases. We auto-straighten, denoise and enhance photos before OCR. Fields with low confidence are flagged so you can fix them quickly in the editor. For best results, capture the bill flat, in good light.' },
  { q: 'Is the Tally Prime XML compatible with my Tally?', a: 'The XML follows the Tally Prime import schema for purchase vouchers (Import Data → Vouchers). Ledgers are created automatically if missing. It also works with Tally ERP 9 in most setups.' },
  { q: 'How secure are my files? What does 24-hour auto-deletion mean?', a: 'Uploaded files and extracted data are encrypted in transit and at rest, and are permanently deleted from our servers 24 hours after processing. We never use your documents to train models.' },
  { q: 'Can I buy extra page credits?', a: 'Yes. Buy a Credit Pack of 200 pages for ₹199 anytime — credits never expire. Pro subscribers can also top-up with extra packs when the monthly quota runs out.' },
];

export const seoPages = {
  '/bank-statement-pdf-to-excel-india': {
    title: 'Bank Statement PDF to Excel India',
    metaTitle: 'Bank Statement PDF to Excel India (SBI, HDFC, ICICI, Axis) | billsysncai.in',
    metaDescription: 'Convert Indian bank statement PDFs (SBI, HDFC, ICICI, Bank of India, Axis, PNB, Kotak) to clean Excel or Tally Prime XML in 30 seconds with running-balance verification.',
    keywords: 'bank statement PDF to Excel India, SBI bank statement to Excel, HDFC statement to Tally XML, ICICI PDF to Excel, multi-line narration bank parser',
    subtitle: 'Convert SBI, HDFC, ICICI, Bank of India, Bank of Maharashtra, Axis, PNB and Kotak statements to clean Excel or Tally XML.',
    badges: ['SBI', 'HDFC', 'ICICI', 'Bank of India', 'Bank of Maharashtra', 'Axis', 'PNB', 'Kotak', 'PDF', 'Scanned PDF'],
    explanation: [
      'Indian bank statements are notorious for multi-line narrations — a single UPI or NEFT entry often wraps across three or four lines. billsysncai stitches every wrapped line back into one clean narration cell, so your reference numbers, payee names and UTRs stay together.',
      'Debit and credit columns are preserved exactly as printed. We detect separate Withdrawal/Deposit columns as well as single-column "Dr/Cr" layouts, and validate the running balance on every row so missing or misread amounts are caught immediately.',
      'Export to Excel for reconciliation or to Tally Prime XML as payment and receipt vouchers. Password-protected PDFs are supported, and files are auto-deleted after 24 hours.',
    ],
    faqs: [
      { q: 'Which Indian banks are supported for PDF to Excel conversion?', a: 'We support SBI, HDFC Bank, ICICI Bank, Axis Bank, Bank of India, Bank of Maharashtra, Punjab National Bank (PNB), Kotak Mahindra Bank, and most standard Indian bank PDF layouts.' },
      { q: 'How does billsysncai verify bank statement accuracy?', a: 'Every row is checked against the running balance formula (Previous Balance − Debit + Credit = Current Balance). Any mismatch is highlighted in yellow so you can fix it before exporting to Excel or Tally.' },
      { q: 'Can I import the converted bank statement directly into Tally Prime?', a: 'Yes. Download the Tally XML export to import Payment (debit) and Receipt (credit) vouchers directly via Gateway of Tally → Import Data → Vouchers.' },
    ],
  },
  '/pdf-invoice-to-tally-xml': {
    title: 'PDF Invoice to Tally XML',
    metaTitle: 'PDF Invoice to Tally Prime XML & GSTR-2B Excel Converter | billsysncai.in',
    metaDescription: 'Convert Indian GST invoice PDFs and WhatsApp bill photos into Tally Prime XML purchase vouchers and GSTR-2B ready Excel with auto GSTIN & math checks.',
    keywords: 'PDF invoice to Tally XML, GST invoice to Tally Prime, WhatsApp bill photo to Excel, GSTR-2B Excel converter, purchase voucher XML Tally',
    subtitle: 'Turn GST invoice PDFs and WhatsApp bill photos into Tally Prime XML — no more manual voucher entry.',
    badges: ['GST Invoice PDF', 'JPG', 'PNG', 'WhatsApp Photos', 'Tally Prime XML', 'GSTR-2B Excel', 'CGST / SGST / IGST', 'HSN'],
    explanation: [
      'billsysncai extracts invoice number, date, vendor name, GSTIN, HSN codes and the CGST, SGST and IGST split from messy PDFs and photographed bills — including invoices with multi-line item descriptions and mixed tax rates.',
      'Every row is auto math-checked: if taxable value plus taxes does not equal the invoice total, the row turns yellow. GSTINs that are not 15 characters get a red border so you can fix them before filing.',
      'Download a Tally Prime XML that imports as purchase vouchers with ledgers auto-mapped, or a GSTR-2B ready Excel for reconciliation with the government portal.',
    ],
    faqs: [
      { q: 'Does the Tally XML create missing vendor and GST ledgers automatically?', a: 'Yes. The generated XML includes ledger masters for Sundry Creditors (with GSTIN), Purchase Accounts by HSN, and Input CGST/SGST/IGST ledgers so Tally Prime can import cleanly.' },
      { q: 'Can I convert WhatsApp photos of supplier bills to Tally XML?', a: 'Yes. Upload JPG or PNG bill photos directly. Our OCR extracts the fields and flags any math mismatch or invalid 15-character GSTIN for one-click review.' },
      { q: 'Is the Excel export ready for GSTR-2B reconciliation?', a: 'Yes. Columns include Invoice No, Date, Vendor Name, GSTIN, HSN, Taxable Value, CGST, SGST, IGST, and Total, formatted for quick GSTR-2B matching.' },
    ],
  },
  '/transport-lr-bilty-to-excel': {
    title: 'Transport LR (Bilty) to Excel',
    metaTitle: 'Transport LR (Bilty) to Excel & Tally XML Converter India | billsysncai.in',
    metaDescription: 'Digitize handwritten or printed Indian transport lorry receipts (LR / bilty) into clean trip-sheet Excel and Tally Prime XML in 30 seconds.',
    keywords: 'transport LR to Excel, bilty to Excel converter, lorry receipt OCR India, freight billing Excel, transport accounting Tally XML',
    subtitle: 'Digitize lorry receipts and bilty — even handwritten ones — into a structured Excel sheet.',
    badges: ['Lorry Receipt', 'Bilty', 'Handwritten LR', 'JPG', 'PNG', 'PDF', 'Excel', 'Tally XML'],
    explanation: [
      'Transport firms deal with stacks of LR copies in different formats. billsysncai reads LR number, consignor, consignee, vehicle number, origin/destination, weight, freight and advance, even from handwritten and stamped copies.',
      'Multi-line goods descriptions and charges (hamali, detention, door delivery) are kept together on one row, with freight totals checked so errors are highlighted for review.',
      'Export a clean Excel for billing and reconciliation, or push freight bills to Tally Prime as vouchers. Files auto-delete after 24 hours.',
    ],
    faqs: [
      { q: 'Can it read handwritten or carbon-copy lorry receipts (bilty)?', a: 'Yes. Upload clear photos or scans of handwritten or stamped LRs. Low-confidence numbers are highlighted so your team can verify them side-by-side against the image.' },
      { q: 'What fields are extracted from each LR?', a: 'LR number, date, vehicle number, consignor, consignee, route, weight, freight amount, advance, and deductions — ready for trip sheets and freight invoicing.' },
    ],
  },
  '/sbi-bank-statement-pdf-to-excel': {
    title: 'SBI Bank Statement PDF to Excel',
    metaTitle: 'SBI Bank Statement PDF to Excel & Tally XML Converter | billsysncai.in',
    metaDescription: 'Convert State Bank of India (SBI) Current & Savings account PDF statements into clean Excel (.xlsx) and Tally Prime XML with multi-line UPI/NEFT narration merging.',
    keywords: 'SBI bank statement PDF to Excel, State Bank of India statement to Tally XML, SBI PDF to xlsx, SBI account statement converter',
    subtitle: 'Convert State Bank of India (SBI) Current, OD, and Savings PDF statements into balanced Excel sheets and Tally Prime XML.',
    badges: ['SBI Current A/c', 'SBI Savings A/c', 'SBI OD/CC', 'Multi-line Narrations', 'Excel (.xlsx)', 'Tally Prime XML'],
    explanation: [
      'State Bank of India (SBI) statements frequently wrap UPI, NEFT, and RTGS descriptions across multiple lines and include repeating page headers. billsysncai automatically merges wrapped narrations and strips page footers so every transaction sits on a single clean row.',
      'Each row is verified against SBI’s running balance column. If a debit or credit cell is blank or shown as a dash (-), the balance check catches any discrepancy immediately.',
      'Export a formatted .xlsx workbook for CA audit workpapers, or download a Tally Prime XML file containing balanced Payment and Receipt vouchers.',
    ],
    faqs: [
      { q: 'Does it work with SBI Corporate / Current Account statements?', a: 'Yes. Both SBI Retail (YONO / OnlineSBI) and SBI Corporate (CINB) PDF statements are supported.' },
      { q: 'Are my SBI statement files deleted after conversion?', a: 'Yes. All uploaded bank statements are processed in memory and auto-deleted within 24 hours.' },
    ],
  },
  '/hdfc-bank-statement-pdf-to-excel': {
    title: 'HDFC Bank Statement PDF to Excel',
    metaTitle: 'HDFC Bank Statement PDF to Excel & Tally XML Converter | billsysncai.in',
    metaDescription: 'Convert HDFC Bank Current, OD, and Savings statement PDFs to structured Excel (.xlsx) and Tally Prime XML in 30 seconds with automatic balance checks.',
    keywords: 'HDFC bank statement PDF to Excel, HDFC statement to Tally XML, HDFC NetBanking PDF to xlsx, HDFC OD statement converter',
    subtitle: 'Turn HDFC Bank NetBanking PDF statements into clean Excel sheets and Tally Prime Payment/Receipt vouchers in seconds.',
    badges: ['HDFC Current A/c', 'HDFC Savings', 'HDFC OD/CC', 'UPI / NEFT / RTGS', 'Excel (.xlsx)', 'Tally Prime XML'],
    explanation: [
      'HDFC Bank PDF statements pack long NEFT/RTGS/IMPS narrations, cheque reference numbers, and value dates into tight columns. billsysncai separates Date, Narration, Ref No, Withdrawal (Debit), Deposit (Credit), and Closing Balance cleanly.',
      'Running-balance math is checked automatically on every transaction row, and footer summary boxes are excluded so totals are never double-counted.',
      'Download a clean Excel spreadsheet for bank reconciliation or export directly to Tally Prime XML.',
    ],
    faqs: [
      { q: 'Does it preserve HDFC cheque and UTR reference numbers?', a: 'Yes. UTR, NEFT, IMPS, UPI, and cheque numbers are extracted into the Ref No column and preserved in the Tally XML voucher reference.' },
      { q: 'How many pages can I convert free?', a: 'Every new account gets 10 free pages with no credit card required, and extra credits start at ₹199 for 200 pages.' },
    ],
  },
};
