// Mock "scanned invoice" rendered with HTML/CSS. Swap for a real <img>/PDF page later.
export default function InvoicePreview({ skew = true }) {
  return (
    <div
      className="bg-[#fdfcf7] text-[#334155] w-[340px] p-5 shadow-md border border-slate-300 font-mono text-[10px] leading-tight"
      style={{ filter: 'grayscale(0.6) contrast(0.95)', transform: skew ? 'rotate(-0.6deg)' : 'none' }}
    >
      <div className="text-center border-b border-slate-400 pb-2">
        <div className="text-sm font-bold">SHREE GANESH TRADERS</div>
        <div>Plot 14, MIDC Bhosari, Pune - 411026</div>
        <div>GSTIN: 27AABCS1429B1Z5</div>
        <div className="font-bold mt-1">TAX INVOICE</div>
      </div>
      <div className="flex justify-between py-2">
        <span>Inv No: INV/24-25/0412</span><span>Date: 03/04/2026</span>
      </div>
      <div className="border border-slate-400">
        <div className="grid grid-cols-5 font-bold border-b border-slate-400 bg-slate-200/60 px-1">
          <span className="col-span-2">Item</span><span>HSN</span><span className="text-right">Qty</span><span className="text-right">Amt</span>
        </div>
        {[['MS Round Bar 12mm', '7214', '800', '64,000'], ['MS Angle 40x40', '7216', '300', '24,000'], ['Cutting charges', '7214', '1', '12,000']].map((r) => (
          <div key={r[0]} className="grid grid-cols-5 px-1 py-0.5">
            <span className="col-span-2">{r[0]}</span><span>{r[1]}</span><span className="text-right">{r[2]}</span><span className="text-right">{r[3]}</span>
          </div>
        ))}
      </div>
      <div className="mt-2 ml-auto w-40 space-y-0.5">
        <div className="flex justify-between"><span>Taxable</span><span>1,00,000</span></div>
        <div className="flex justify-between"><span>CGST 9%</span><span>9,000</span></div>
        <div className="flex justify-between"><span>SGST 9%</span><span>9,000</span></div>
        <div className="flex justify-between font-bold border-t border-slate-400 pt-0.5"><span>Total</span><span>1,18,000</span></div>
      </div>
      <div className="mt-4 text-right italic text-[9px]">For Shree Ganesh Traders — Auth. Signatory</div>
    </div>
  );
}
