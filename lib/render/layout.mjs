// The document shell every rendered page shares: head, navigation, footer.
import { SITE, SUBSTACK } from '../config.mjs';
import { escapeHtml } from '../text.mjs';

const VERSION = (process.env.VERCEL_GIT_COMMIT_SHA || process.env.VERCEL_DEPLOYMENT_ID || 'dev').slice(-10);
export const asset = path => `/assets/${path}?v=${VERSION}`;

const DEFAULT_IMAGE = { url: `${SITE}/assets/og-jack-pitts.jpg`, width: 1200, height: 630, alt: 'Jack Pitts, co-founder of Salt Creek Advisory in Chicago' };

/** The six-pointed star from the Chicago flag. It marks where Jack is, on the map and off it. */
export const star = (className = 'star') =>
  `<svg class="${className}" viewBox="-10 -10 20 20" aria-hidden="true" focusable="false"><path d="M0-10 2.1-3.64 8.66-5 4.2 0 8.66 5 2.1 3.64 0 10-2.1 3.64-8.66 5-4.2 0-8.66-5-2.1-3.64Z"/></svg>`;

export const jsonLd = data => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

const NAV = [['/#road', 'My story'], ['/#salt-creek', 'Salt Creek Advisory'], ['/#podcasts', 'Podcasts'], ['/writing', 'Writing'], ['/#contact', 'Contact']];

function navigation(current) {
  const links = NAV.map(([href, label]) =>
    `<a href="${href}"${href === current ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  return `<a class="skip" href="#main">Skip to content</a>
<header class="nav" data-nav>
  <a class="nav-brand" href="/">${star()}<span>Jack Pitts</span></a>
  <nav class="nav-links" aria-label="Main">${links}</nav>
  <button class="nav-toggle" type="button" popovertarget="menu" aria-label="Open menu"><span></span><span></span></button>
</header>
<nav class="menu" id="menu" popover aria-label="Menu">${links}<a href="${SUBSTACK}/subscribe" rel="noopener">Subscribe</a></nav>`;
}

const footer = () => `<footer class="foot">
  <p>© ${new Date().getFullYear()} Jack Pitts, Chicago</p>
  <nav aria-label="Footer">
    <a href="/writing">Writing</a>
    <a href="/notes">Notes</a>
    <a href="${SUBSTACK}/subscribe" rel="noopener">Subscribe</a>
    <a href="https://www.linkedin.com/in/jack-pitts" rel="noopener me">LinkedIn</a>
    <a href="https://www.instagram.com/thejackpitts" rel="noopener me">Instagram</a>
    <a href="/privacy.html">Privacy</a>
    <a href="/disclosures.html">Disclosures</a>
  </nav>
</footer>`;

function metaTags({ title, description, canonical, url, type = 'website', image = DEFAULT_IMAGE, robots, extra = '' }) {
  const t = escapeHtml(title);
  const d = escapeHtml(description);
  const size = image.width ? `\n<meta property="og:image:width" content="${image.width}">\n<meta property="og:image:height" content="${image.height}">` : '';
  return `<title>${t}</title>
<meta name="description" content="${d}">
<link rel="canonical" href="${escapeHtml(canonical)}">
<meta name="robots" content="${robots ?? 'index, follow, max-image-preview:large, max-snippet:-1'}">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="Jack Pitts">
<meta property="og:title" content="${t}">
<meta property="og:description" content="${d}">
<meta property="og:url" content="${escapeHtml(url ?? canonical)}">
<meta property="og:image" content="${escapeHtml(image.url)}">${size}
<meta property="og:image:alt" content="${escapeHtml(image.alt)}">
<meta name="twitter:card" content="summary_large_image">${extra}`;
}

/** Renders a whole page. `scripts` and `preloads` are paths under /assets. */
export function page({ meta, body, className = '', current = '', scripts = [], preload = '' }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
${metaTags(meta)}
<meta name="theme-color" content="#ffffff">
<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
<link rel="alternate" type="application/rss+xml" title="Jack Pitts on Substack" href="${SUBSTACK}/feed">
<link rel="preload" href="/assets/fonts/source-serif-4-display.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/inter-var.woff2" as="font" type="font/woff2" crossorigin>
${preload}<style>@media(prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}</style>
<link rel="stylesheet" href="${asset('site.css')}">
<script type="module" src="${asset('js/site.js')}"></script>
${scripts.map(src => `<script type="module" src="${asset(src)}"></script>`).join('\n')}
</head>
<body class="${className}">
${navigation(current)}
<main id="main">
${body}
</main>
${footer()}
</body>
</html>`;
}
