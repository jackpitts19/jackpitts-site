// Essay components (cards, rows), the archive page and the reading page.
import { SITE, SUBSTACK } from '../config.mjs';
import { escapeHtml, longDate, shortDate, yearOf } from '../text.mjs';
import { mediaPath, mediaSrcset } from '../media.mjs';
import { page, jsonLd, star } from './layout.mjs';

const OG_WIDTH = 1200;
const essayPath = essay => `/writing/${essay.slug}`;
const minutes = essay => `${essay.minutes} min read`;
const transitionName = (kind, essay) => `style="view-transition-name:${kind}-${essay.slug}"`;

function picture(image, { sizes, alt = '', isLazy = true, width = 800 }) {
  const size = image.width ? ` width="${image.width}" height="${image.height}"` : '';
  const loading = isLazy ? 'loading="lazy"' : 'fetchpriority="high"';
  return `<img src="${mediaPath(image, width)}" srcset="${mediaSrcset(image)}" sizes="${sizes}"${size} alt="${escapeHtml(alt)}" ${loading} decoding="async">`;
}

/** An essay without a photo gets its own first sentence as its cover. */
const cover = (essay, options) => (essay.cover
  ? picture(essay.cover, options)
  : `<span class="cover-words">${escapeHtml(essay.opening)}</span>`);

export function featuredEssay(essay, { heading = 'h3', isLazy = true } = {}) {
  return `<article class="featured">
  <a href="${essayPath(essay)}">
    <div class="featured-cover${essay.cover ? '' : ' is-words'}" ${transitionName('cover', essay)} ${isLazy ? 'data-unveil' : ''}>${cover(essay, { sizes: '(min-width: 900px) 50vw, 100vw', isLazy })}</div>
    <div class="featured-text">
      <p class="meta"><time datetime="${essay.published}">${longDate(essay.published)}</time><span>${minutes(essay)}</span></p>
      <${heading} class="featured-title">${escapeHtml(essay.title)}</${heading}>
      <p class="featured-sub">${escapeHtml(essay.subtitle)}</p>
      <p class="featured-open">${escapeHtml(essay.opening)}</p>
      <span class="text-link">Read the essay</span>
    </div>
  </a>
</article>`;
}

export function essayRows(essays, { heading = 'h3', hasSummaries = true } = {}) {
  const rows = essays.map(essay => `<li class="row">
    <a href="${essayPath(essay)}">
      <time datetime="${essay.published}">${shortDate(essay.published)}</time>
      <div class="row-text"><${heading} class="row-title">${escapeHtml(essay.title)}</${heading}>${hasSummaries ? `<p>${escapeHtml(essay.subtitle)}</p>` : ''}</div>
      <span class="row-min">${essay.minutes} min</span>
      <div class="row-cover${essay.cover ? '' : ' is-words'}" aria-hidden="true">${cover(essay, { sizes: '320px', width: 480 })}</div>
    </a>
  </li>`).join('\n');
  return `<ol class="rows" data-rows>${rows}</ol>`;
}

function byYear(essays) {
  return essays.reduce((years, essay) => {
    const year = yearOf(essay.published);
    return { ...years, [year]: [...(years[year] ?? []), essay] };
  }, {});
}

const subscribe = () => `<aside class="subscribe">
  <h2>A new essay lands in your inbox when I publish one.</h2>
  <p>It’s free, and it comes through Substack.</p>
  <a class="btn" data-magnet href="${SUBSTACK}/subscribe" rel="noopener"><span>Subscribe on Substack</span></a>
</aside>`;

export function writingPage({ essays }) {
  const [latest, ...rest] = essays.items;
  const years = Object.entries(byYear(rest)).sort(([a], [b]) => Number(b) - Number(a));
  const description = 'Personal essays by Jack Pitts about building Salt Creek Advisory with his brother, meeting business owners, and life in Chicago.';
  const listing = {
    '@context': 'https://schema.org', '@type': 'Blog', '@id': `${SITE}/writing#blog`, url: `${SITE}/writing`,
    name: 'Essays by Jack Pitts', description, author: { '@id': `${SITE}/#jack`, '@type': 'Person', name: 'Jack Pitts' }, sameAs: SUBSTACK,
    blogPost: essays.items.map(e => ({ '@type': 'BlogPosting', headline: e.title, description: e.subtitle, datePublished: e.published, url: e.url })),
  };
  return page({
    className: 'writing', current: '/writing',
    meta: { title: 'Essays by Jack Pitts', description, canonical: `${SITE}/writing` },
    body: `${jsonLd(listing)}
<header class="masthead">
  <h1>Essays</h1>
  <p>Most of these come out of whatever week I just had. They’re about building a firm with my brother, the people I meet, and figuring it out as I go.</p>
</header>
<section class="shell" aria-label="Latest essay">${featuredEssay(latest, { heading: 'h2', isLazy: false })}</section>
<section class="shell archive" aria-label="All essays">
${years.map(([year, list]) => `<div class="year"><h2>${year}</h2>${essayRows(list)}</div>`).join('\n')}
</section>
${subscribe()}`,
  });
}

const coverRatio = image => (image.width ? (image.width / image.height).toFixed(4) : 1.3333);

/** The cover is shown in the header, so drop it when it is also the first thing in the body. */
function bodyWithoutCover(essay) {
  const first = essay.body.match(/^\s*<figure>[\s\S]*?<\/figure>/);
  return essay.cover && first?.[0].includes(essay.cover.id) ? essay.body.slice(first[0].length) : essay.body;
}

function neighbours(essays, index) {
  const links = [['Newer', essays[index - 1]], ['Older', essays[index + 1]]].filter(([, essay]) => essay);
  return `<nav class="next" aria-label="More essays">${links.map(([label, essay]) => `<a class="next-${label.toLowerCase()}" href="${essayPath(essay)}">
    <span class="meta">${label}, ${shortDate(essay.published)}</span><span class="next-title">${escapeHtml(essay.title)}</span></a>`).join('')}</nav>`;
}

export function essayPage({ essays }, slug) {
  const index = essays.items.findIndex(essay => essay.slug === slug);
  if (index === -1) return null;
  const essay = essays.items[index];
  const image = essay.cover
    ? { url: `${SITE}${mediaPath(essay.cover, OG_WIDTH, 'jpg')}`, alt: `Photo from “${essay.title}”` }
    : undefined;
  const article = {
    '@context': 'https://schema.org', '@type': 'BlogPosting', headline: essay.title, description: essay.subtitle,
    datePublished: essay.published, wordCount: essay.words, mainEntityOfPage: essay.url,
    ...(image ? { image: image.url } : {}),
    author: { '@type': 'Person', '@id': `${SITE}/#jack`, name: 'Jack Pitts', url: `${SITE}/` },
  };
  return page({
    className: 'essay', current: '/writing', scripts: ['js/reading.js'],
    preload: `<link rel="preload" href="/assets/fonts/source-serif-4-var.woff2" as="font" type="font/woff2" crossorigin>\n`,
    meta: {
      title: `${essay.title} by Jack Pitts`, description: essay.subtitle || essay.opening, type: 'article', image,
      // Substack holds the original, so search engines are pointed there instead of at a copy.
      canonical: essay.url, url: `${SITE}${essayPath(essay)}`,
      extra: `\n<meta property="article:published_time" content="${essay.published}">\n<meta property="article:author" content="${SITE}/">\n<meta name="author" content="Jack Pitts">`,
    },
    body: `${jsonLd(article)}
<div class="progress" data-progress aria-hidden="true"><i></i>${star()}</div>
<article>
  <header class="essay-head${essay.cover ? '' : ' no-cover'}">
    <div class="essay-intro">
      <p class="meta"><time datetime="${essay.published}">${longDate(essay.published)}</time><span>${minutes(essay)}</span></p>
      <h1>${escapeHtml(essay.title)}</h1>
      <p class="essay-sub">${escapeHtml(essay.subtitle)}</p>
    </div>
    ${essay.cover ? `<div class="essay-cover" style="view-transition-name:cover-${essay.slug};--ratio:${coverRatio(essay.cover)}">${cover(essay, { sizes: '(min-width: 900px) 44vw, 100vw', isLazy: false, width: 1200 })}</div>` : ''}
  </header>
  <div class="essay-body" data-essay>${bodyWithoutCover(essay)}</div>
  <footer class="essay-end">
    ${star()}
    <p>Thanks for reading. Reply, comment or share it <a href="${escapeHtml(essay.url)}" rel="noopener">on Substack</a>.</p>
  </footer>
</article>
${neighbours(essays.items, index)}
${subscribe()}`,
  });
}

export const notFoundPage = () => page({
  className: 'missing',
  meta: { title: 'Page not found, Jack Pitts', description: 'This page does not exist.', canonical: `${SITE}/`, robots: 'noindex, follow' },
  body: `<header class="masthead"><h1>Wrong turn</h1><p>There’s nothing at this address. <a href="/">Start at the beginning</a> or <a href="/writing">read an essay</a>.</p></header>`,
});

