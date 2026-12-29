import {
  X, FileSpreadsheet, Table, FileCode2, FileText, FileType, Braces, Eye, CheckCircle2,
} from 'lucide-react';

const FORMATS = [
  {
    id: 'xlsx',
    name: 'Excel (.xlsx)',
    desc: 'Formatted GSTR-2B / Bank sheet with math flags',
    badge: 'Recommended',
    icon: FileSpreadsheet,
    color: '#34D399',
  },
  {
    id: 'csv',
    name: 'CSV (.csv)',
    desc: 'Universal sheet for Excel, Sheets, Zoho & Busy',
    icon: Table,
    color: '#60A5FA',
  },
  {
    id: 'tally',
    name: 'Tally Prime XML (.xml)',
    desc: 'Pure balanced vouchers ready for Tally import',
    badge: 'Popular',
    icon: FileCode2,
    color: '#FF6B4A',
  },
  {
    id: 'pdf',
    name: 'PDF Report (.pdf)',
    desc: 'Clean print-ready PDF summary for sharing',
    icon: FileText,
    color: '#F87171',
  },
  {
    id: 'doc',
    name: 'Word Document (.doc)',
    desc: 'Editable table for Microsoft Word & Google Docs',
    icon: FileType,
    color: '#818CF8',
  },
  {
    id: 'json',
    name: 'JSON (.json)',
    desc: 'Structured raw data for APIs, ERPs & developers',
    icon: Braces,
    color: '#FBBF24',
  },
  {
    id: 'html',
    name: 'Readable Tally Copy (.html)',
    desc: 'Human-friendly voucher cards for browser/print',
    icon: Eye,
    color: '#A78BFA',
  },
];

export default function ExportFormatModal({
  rowCount = 0,
  docType = 'Document',
  batchName = '',
  onSelect,
  onClose,
}) {
  return (
    <div
      className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-sm grid place-items-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Choose export format"
        className="w-full max-w-2xl rounded-2xl border border-white/10 bg-[#181426] p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/[0.08]">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/40 rounded-full px-2.5 py-0.5 mb-2">
              <CheckCircle2 size={13} />
              Scan Complete · {rowCount} {docType === 'Bank Statement' ? 'transactions' : 'rows'} extracted
            </div>
            <h2 className="font-display text-xl font-bold text-[#FFF0EB]">
              Which format do you need your data in?
            </h2>
            {batchName && (
              <p className="text-xs text-[#a79fbd] mt-1 truncate max-w-lg">{batchName}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 text-[#a79fbd] hover:text-[#FFF0EB] rounded-lg"
          >
            <X size={18} />
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 mt-5">
          {FORMATS.map(({ id, name, desc, badge, icon: Icon, color }) => (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(id)}
              className="group flex items-start gap-3.5 rounded-xl border border-white/10 bg-[#120E1E] hover:border-[#FF6B4A]/65 hover:bg-[#1C1630] p-4 text-left transition-all"
            >
              <span
                className="w-10 h-10 rounded-xl grid place-items-center shrink-0 transition-transform group-hover:scale-105"
                style={{ background: `${color}22`, color }}
              >
                <Icon size={20} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-semibold text-[#FFF0EB]">{name}</span>
                  {badge && (
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#FF6B4A]/15 text-[#FF8A65]">
                      {badge}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#a79fbd] mt-1 leading-snug">{desc}</p>
              </div>
            </button>
          ))}
        </div>

        <div className="mt-5 pt-4 border-t border-white/[0.08] flex items-center justify-between gap-3">
          <p className="text-xs text-[#a79fbd]">
            You can also edit rows first and reopen this menu anytime via <b className="text-[#FFF0EB]">Export Format</b>.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-medium px-3.5 py-2 rounded-lg border border-white/15 hover:border-white/30 text-[#FFF0EB] shrink-0"
          >
            Review Data First
          </button>
        </div>
      </div>
    </div>
  );
}
