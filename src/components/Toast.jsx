import { useEffect } from 'react';
import { CheckCircle2, X } from 'lucide-react';

// Small dismissible message pinned to the bottom of the screen.
export default function Toast({ message, onClose, ms = 9000 }) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onClose, ms);
    return () => clearTimeout(t);
  }, [message, onClose, ms]);
  if (!message) return null;
  return (
    <div role="status" className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] max-w-lg w-[calc(100%-2rem)] bg-surface border border-slate-300 rounded-xl shadow-2xl shadow-black/50 p-4 flex gap-3 animate-fadeUp">
      <CheckCircle2 size={20} className="text-brand shrink-0 mt-0.5" />
      <div className="text-sm flex-1">
        <div className="font-medium">{message.title}</div>
        <div className="text-slate2 mt-1">{message.body}</div>
      </div>
      <button onClick={onClose} aria-label="Dismiss" className="text-slate2 hover:text-navy self-start"><X size={16} /></button>
    </div>
  );
}

export const tallyToast = {
  title: 'Tally XML downloaded',
  body: 'Import it in Tally Prime: Gateway of Tally → Import Data → Vouchers → select this file. You can also open the .xml file in your browser to inspect the formatted voucher cards.',
};
