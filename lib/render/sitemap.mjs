// Essays are left out on purpose: their canonical address is on Substack.
import { SITE } from '../config.mjs';

const STATIC_PAGES = [['/privacy.html', '2026-12-15'], ['/disclosures.html', '2026-12-15']];

export function sitemap({ essays }) {
  const newest = essays.items[0].published.slice(0, 10);
  const entries = [['/', newest], ['/writing', newest], ...STATIC_PAGES];
  const urls = entries.map(([path, date]) => `  <url><loc>${SITE}${path}</loc><lastmod>${date}</lastmod></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}
