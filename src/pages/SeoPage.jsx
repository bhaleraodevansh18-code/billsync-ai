import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Plus, Minus } from 'lucide-react';
import FileDropzone from '../components/FileDropzone.jsx';
import SeoHead, { SITE_URL } from '../components/SeoHead.jsx';
import { seoPages } from '../data/mockData.js';

const sampleFor = {
  '/bank-statement-pdf-to-excel-india': 'sbi',
  '/sbi-bank-statement-pdf-to-excel': 'sbi',
  '/hdfc-bank-statement-pdf-to-excel': 'sbi',
  '/pdf-invoice-to-tally-xml': 'gst',
  '/transport-lr-bilty-to-excel': 'lr',
};

// Reusable template for all SEO routes.
export default function SeoPage({
  title,
  metaTitle,
  metaDescription,
  keywords,
  subtitle,
  badges = [],
  explanation = [],
  faqs = [],
  path,
}) {
  const [openFaq, setOpenFaq] = useState(0);
  const related = Object.entries(seoPages).filter(([p]) => p !== path);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: title, item: `${SITE_URL}${path}` },
        ],
      },
      ...(faqs.length
        ? [
            {
              '@type': 'FAQPage',
              mainEntity: faqs.map((f) => ({
                '@type': 'Question',
                name: f.q,
                acceptedAnswer: { '@type': 'Answer', text: f.a },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <div>
      <SeoHead
        title={metaTitle || `${title} | billsysncai.in`}
        description={metaDescription || subtitle}
        keywords={keywords}
        path={path}
        jsonLd={jsonLd}
      />

      {/* Hero: same look as home, fills the full viewport height under the navbar */}
      <section className="relative min-h-[calc(100vh-4rem)] flex flex-col justify-center px-6 py-12 text-center overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-dots" />
          <div className="absolute left-1/2 -translate-x-1/2 top-0 w-[720px] h-[360px] rounded-full bg-brand/30 blur-[120px] animate-glow" />
        </div>

        <div className="max-w-4xl mx-auto w-full">
          <nav aria-label="Breadcrumb" className="mb-5 text-xs text-slate2 flex items-center justify-center gap-2">
            <Link to="/" className="hover:text-navy">Home</Link>
            <span aria-hidden="true">/</span>
            <span className="text-navy">{title}</span>
          </nav>

          <span className="inline-flex items-center gap-2 text-xs text-slate2 border border-slate-300 rounded-full px-3 py-1 mb-6 animate-fadeUp">
            <span className="w-1.5 h-1.5 rounded-full bg-brand" /> GSTR-2B ready Excel · Tally Prime XML
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-semibold leading-tight tracking-tight bg-gradient-to-r from-white via-white to-orange-300 bg-clip-text text-transparent animate-fadeUp">
            {title}
          </h1>
          <p className="mt-5 text-slate2 max-w-2xl mx-auto animate-fadeUp" style={{ animationDelay: '.15s' }}>{subtitle}</p>

          <div className="mt-9 max-w-2xl mx-auto animate-fadeUp" style={{ animationDelay: '.3s' }}>
            <FileDropzone showSamples sampleKeys={[sampleFor[path] || 'gst']} label="Drop PDF, JPG, or PNG here — First 10 pages free, no signup required" />
          </div>

          <p className="mt-6 text-xs sm:text-sm text-slate2 leading-6 max-w-3xl mx-auto animate-fadeUp" style={{ animationDelay: '.45s' }}>
            {badges.map((b, i) => <span key={b}>{i > 0 && '  •  '}{b}</span>)}
          </p>
        </div>

        <a href="#details" aria-label="Scroll to details" className="mx-auto mt-10 text-slate2 hover:text-brand animate-float"><ChevronDown /></a>
      </section>

      <article id="details" className="max-w-2xl mx-auto px-6 pt-8">
        <h2 className="text-xl font-semibold mb-4">How {title} works</h2>
        <section className="space-y-5 text-slate2 leading-relaxed">
          {explanation.map((p, i) => <p key={i}>{p}</p>)}
        </section>

        {faqs.length > 0 && (
          <section className="mt-14 pt-8 border-t border-slate-100">
            <h2 className="text-xl font-semibold mb-4">Frequently Asked Questions</h2>
            <div className="divide-y divide-slate-100 border-y border-slate-100">
              {faqs.map((f, i) => (
                <div key={f.q}>
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                    aria-expanded={openFaq === i}
                    className="w-full flex items-center justify-between gap-4 text-left py-4 text-sm font-medium"
                  >
                    <span>{f.q}</span>
                    {openFaq === i ? <Minus size={16} className="shrink-0 text-brand" /> : <Plus size={16} className="shrink-0 text-slate2" />}
                  </button>
                  {openFaq === i && <p className="pb-4 text-sm text-slate2 leading-relaxed">{f.a}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="mt-14 pt-8 border-t border-slate-100">
          <h2 className="text-sm font-medium mb-3">Related tools</h2>
          <ul className="space-y-2 text-sm">
            {related.map(([p, cfg]) => (
              <li key={p}><Link to={p} className="text-brand hover:underline">{cfg.title} →</Link></li>
            ))}
          </ul>
        </section>
      </article>
    </div>
  );
}
