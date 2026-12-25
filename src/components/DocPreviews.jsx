// Compact document previews for the converter's left panel (mock; swap for real page images later).
export function BankStatementPreview({ name = 'Bank Statement' }) {
  const rows = [
    ['02/04', 'UPI/4471/METRO CASH & CARRY/PAYMENT FOR GOODS', '42,000.00', '', '3,18,400.00'],
    ['05/04', 'NEFT/CR/AXISP0042/PATIL CONSTR', '', '1,20,000.00', '4,38,400.00'],
    ['09/04', 'NEFT/SHARMA LOGISTICS/FREIGHT MAR', '15,500.00', '', '4,22,900.00'],
    ['18/04', 'CHQ 000021 NASHIK POWER DIST', '8,200.00', '', '4,14,700.00'],
  ];
  return (
    <div className="bg-[#f6f6f1] text-[#334155] w-[420px] p-5 shadow-md border border-slate-300 font-mono text-[9.5px] leading-snug" style={{ filter: 'grayscale(.5) contrast(.95)' }}>
      <div className="flex justify-between border-b border-slate-400 pb-2">
        <div><div className="text-sm font-bold">STATE BANK OF INDIA</div><div>Current A/c ••••4821 · Nashik Main Br.</div></div>
        <div className="text-right"><div>Statement</div><div>01/04/2026 – 30/04/2026</div></div>
      </div>
      <div className="grid grid-cols-[34px_1fr_58px_58px_66px] gap-x-2 font-bold border-b border-slate-400 py-1 mt-2">
        <span>Date</span><span>Narration</span><span className="text-right">Debit</span><span className="text-right">Credit</span><span className="text-right">Balance</span>
      </div>
      {rows.map((r) => (
        <div key={r[0]} className="grid grid-cols-[34px_1fr_58px_58px_66px] gap-x-2 py-1.5 border-b border-dotted border-slate-300">
          <span>{r[0]}</span><span className="break-words">{r[1]}</span><span className="text-right">{r[2]}</span><span className="text-right">{r[3]}</span><span className="text-right">{r[4]}</span>
        </div>
      ))}
      <div className="mt-3 text-right font-bold">Closing Balance: 4,14,700.00</div>
      <div className="mt-1 text-[8px] text-slate-500">{name}</div>
    </div>
  );
}

export function LorryReceiptPreview() {
  return (
    <div className="bg-[#f4efe0] text-[#3b4252] w-[380px] p-5 shadow-md border border-stone-300 font-mono text-[10px] leading-snug" style={{ filter: 'contrast(.93) saturate(.7)' }}>
      <div className="text-center border-b border-stone-400 pb-2">
        <div className="text-sm font-bold">RAJESH TRANSPORT CO.</div>
        <div>Nashik Road · Fleet owners &amp; Commission agents</div>
        <div className="font-bold mt-1">LORRY RECEIPT (BILTY)</div>
      </div>
      <div className="grid grid-cols-2 gap-y-1 py-2">
        <span>LR No: <b>LR/NSK/10231</b></span><span>Date: 03/04/2026</span>
        <span>Vehicle: MH-15-GH-4821</span><span>From: Nashik → Pune</span>
        <span className="col-span-2">Consignor: Shree Ganesh Traders</span>
        <span className="col-span-2">Consignee: Gujarat Tiles &amp; Ceramics</span>
      </div>
      <div className="border border-stone-400">
        <div className="grid grid-cols-3 font-bold bg-stone-300/50 px-1 border-b border-stone-400"><span>Goods</span><span className="text-right">Weight</span><span className="text-right">Freight</span></div>
        <div className="grid grid-cols-3 px-1 py-1"><span>MS Bars (120 pcs)</span><span className="text-right">9.8 T</span><span className="text-right">12,000</span></div>
      </div>
      <div className="mt-2 flex justify-between"><span>Advance: 4,000</span><span>Balance: 8,000</span></div>
      <div className="mt-4 text-right italic">Driver sign / Stamp</div>
    </div>
  );
}
