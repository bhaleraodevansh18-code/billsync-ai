// Mock phone-photo / scan of a slightly messy invoice (tilted, soft edges, handwritten total).
export default function ScannedInvoice() {
  return (
    <div className="relative w-full max-w-[340px] mx-auto" style={{ transform: 'rotate(-2.2deg)' }}>
      <div
        className="bg-[#f6f2e4] text-[#3b4252] p-5 shadow-lg border border-stone-300 font-mono text-[10px] leading-tight"
        style={{ filter: 'contrast(.92) saturate(.7) blur(.35px)', boxShadow: 'inset 0 0 28px rgba(120,100,60,.28), 0 8px 24px rgba(15,23,42,.15)' }}
      >
        <div className="text-center border-b border-stone-400 pb-2">
          <div className="text-[13px] font-bold">SHRI GANESH TRADERS</div>
          <div>Shop 7, APMC Market, Vashi, Navi Mumbai</div>
          <div>GSTIN: 27AABCU9603R1ZM</div>
          <div className="font-bold mt-1">TAX INVOICE</div>
        </div>
        <div className="flex justify-between py-2"><span>No: INV-2026-084</span><span>Dt: 12/04/2026</span></div>
        <div className="border border-stone-400">
          <div className="grid grid-cols-4 font-bold border-b border-stone-400 bg-stone-300/50 px-1"><span className="col-span-2">Item</span><span>HSN</span><span className="text-right">Amt</span></div>
          {[['Basmati Rice 25kg', '1006', '7,500'], ['Toor Dal 30kg', '0713', '3,800'], ['Loading chg.', '9967', '1,200']].map((r) => (
            <div key={r[0]} className="grid grid-cols-4 px-1 py-0.5"><span className="col-span-2">{r[0]}</span><span>{r[1]}</span><span className="text-right">{r[2]}</span></div>
          ))}
        </div>
        <div className="mt-2 ml-auto w-36 space-y-0.5">
          <div className="flex justify-between"><span>Taxable</span><span>12,500</span></div>
          <div className="flex justify-between"><span>CGST 9%</span><span>1,125</span></div>
          <div className="flex justify-between"><span>SGST 9%</span><span>1,125</span></div>
        </div>
        <div className="mt-2 flex items-end justify-between">
          <span className="text-[9px]">Total (in ink):</span>
          <span className="text-[17px] text-blue-900/80 -rotate-3" style={{ fontFamily: '"Segoe Script","Bradley Hand","Comic Sans MS",cursive' }}>₹ 14,750/-</span>
        </div>
        <div className="mt-3 text-right italic text-[9px]">Auth. Signatory</div>
      </div>
      <div className="absolute -top-2 left-8 w-14 h-5 bg-white/50 border border-white/70 rotate-[-6deg]" />
    </div>
  );
}
