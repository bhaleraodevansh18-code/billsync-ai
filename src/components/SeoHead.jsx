import { useEffect } from 'react';

export const SITE_URL = 'https://billsysncai.in';
export const SITE_NAME = 'billsysncai.in';
const DEFAULT_IMAGE = `${SITE_URL}/og-image.svg`;

function setMeta(attr, key, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

/**
 * Updates document <title>, meta description, canonical URL, Open Graph,
 * Twitter Card, robots directive, and per-page JSON-LD structured data.
 */
export default function SeoHead({
  title,
  description,
  path = '/',
  keywords,
  noindex = false,
  image = DEFAULT_IMAGE,
  jsonLd = null,
}) {
  const canonical = `${SITE_URL}${path === '/' ? '/' : path}`;

  useEffect(() => {
    if (title) document.title = title;
    if (description) setMeta('name', 'description', description);
    if (keywords) setMeta('name', 'keywords', keywords);
    setMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large');
    setCanonical(canonical);

    // Open Graph
    setMeta('property', 'og:site_name', SITE_NAME);
    setMeta('property', 'og:locale', 'en_IN');
    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', canonical);
    setMeta('property', 'og:image', image);

    // Twitter Card
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', image);

    // Per-page JSON-LD structured data
    const id = 'billsync-page-jsonld';
    const prev = document.getElementById(id);
    if (prev) prev.remove();
    if (jsonLd) {
      const script = document.createElement('script');
      script.id = id;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }

    return () => {
      const cur = document.getElementById(id);
      if (cur) cur.remove();
    };
  }, [title, description, canonical, keywords, noindex, image, jsonLd]);

  return null;
}
