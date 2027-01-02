import { Link } from 'react-router-dom';
import { SUPPORT_EMAIL } from '../data/mockData.js';
import BrandLogo from './BrandLogo.jsx';

const col = 'text-sm text-slate2 hover:text-navy transition-colors';

export default function Footer() {
  return (
    <footer className="border-t border-slate-100 bg-surface mt-24">
      <div className="max-w-6xl mx-auto px-6 py-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link to="/" className="inline-flex items-center">
            <BrandLogo className="h-7 w-auto" />
          </Link>
          <p className="text-sm text-slate2 mt-4 max-w-xs">
            GST invoices, bank statements and lorry receipts to GSTR-2B Excel and Tally Prime XML.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-medium mb-4">Tools</h4>
          <ul className="space-y-3">
            <li><Link className={col} to="/bank-statement-pdf-to-excel-india">Bank Statement PDF to Excel</Link></li>
            <li><Link className={col} to="/sbi-bank-statement-pdf-to-excel">SBI Statement PDF to Excel</Link></li>
            <li><Link className={col} to="/hdfc-bank-statement-pdf-to-excel">HDFC Statement PDF to Excel</Link></li>
            <li><Link className={col} to="/pdf-invoice-to-tally-xml">PDF Invoice to Tally XML</Link></li>
            <li><Link className={col} to="/transport-lr-bilty-to-excel">Transport LR to Excel</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-medium mb-4">Product</h4>
          <ul className="space-y-3">
            <li><Link className={col} to="/converter">Converter</Link></li>
            <li><Link className={col} to="/pricing">Pricing</Link></li>
            <li><Link className={col} to="/dashboard">Dashboard</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-medium mb-4">Support</h4>
          <ul className="space-y-3">
            <li><a className={col} href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></li>
            <li className="text-sm text-slate2">Files auto-deleted after 24 hours</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-5 flex flex-col sm:flex-row gap-2 justify-between text-xs text-slate2">
          <span>© {new Date().getFullYear()} billsysncai. Made in India.</span>
          <span>Your documents are never used to train models.</span>
        </div>
      </div>
    </footer>
  );
}
