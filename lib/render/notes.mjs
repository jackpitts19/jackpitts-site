// The notes: short reference articles, linked from the footer and the sitemap.
import { SITE } from '../config.mjs';
import { escapeHtml, longDate } from '../text.mjs';
import { NOTES } from '../notes/index.mjs';
import { page, jsonLd } from './layout.mjs';

const AUTHOR = { '@type': 'Person', '@id': `${SITE}/#jack`, name: 'Jack Pitts', url: `${SITE}/` };
export const notePath = note => `/notes/${note.slug}`;
const noon = day => `${day}T12:00:00-06:00`;
const allItems = note => note.groups.flatMap(group => group.items);

const noteSchema = note => ({
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Article', headline: note.title, description: note.description, datePublished: note.published, dateModified: note.updated,
      mainEntityOfPage: `${SITE}${notePath(note)}`, author: AUTHOR, image: `${SITE}/assets/og-jack-pitts.jpg` },
    { '@type': 'ItemList', name: note.title, numberOfItems: allItems(note).length, itemListOrder: 'https://schema.org/ItemListUnordered',
      itemListElement: allItems(note).map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, url: item.url })) },
    { '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], ['Notes', '/notes'], [note.title, notePath(note)]]
      .map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}${path}` })) },
  ],
});

const table = note => `<div class="note-table" role="region" aria-label="At a glance" tabindex="0"><table>
<thead><tr>${note.columns.map(column => `<th scope="col">${escapeHtml(column)}</th>`).join('')}</tr></thead>
<tbody>${allItems(note).map(item => `<tr><th scope="row">${escapeHtml(item.name)}</th>${item.cells.map(cell => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`).join('\n')}</tbody>
</table></div>`;

const group = ({ heading, items }) => `<h2>${heading}</h2>
${items.map(item => `<h3><a href="${item.url}" rel="noopener">${escapeHtml(item.name)}</a></h3>\n<p>${item.text}</p>`).join('\n')}`;

export function notePage(slug) {
  const note = NOTES.find(candidate => candidate.slug === slug);
  if (!note) return null;
  return page({
    className: 'essay note',
    preload: '<link rel="preload" href="/assets/fonts/source-serif-4-var.woff2" as="font" type="font/woff2" crossorigin>\n',
    meta: {
      title: `${note.title} | Jack Pitts`, description: note.description, type: 'article', canonical: `${SITE}${notePath(note)}`,
      extra: `\n<meta property="article:published_time" content="${note.published}">\n<meta property="article:modified_time" content="${note.updated}">\n<meta name="author" content="Jack Pitts">`,
    },
    body: `${jsonLd(noteSchema(note))}
<article>
  <header class="essay-head no-cover"><div class="essay-intro">
    <p class="meta"><a href="/notes">Notes</a><span>Checked <time datetime="${note.updated}">${longDate(noon(note.updated))}</time></span></p>
    <h1>${escapeHtml(note.title)}</h1>
    <p class="note-by">By <a href="/">Jack Pitts</a>, co-founder of <a href="https://saltcreekadvisory.com" rel="noopener">Salt Creek Advisory</a> in Chicago</p>
  </div></header>
  <div class="essay-body">
${note.answer.map(text => `<p>${text}</p>`).join('\n')}
${table(note)}
${note.groups.map(group).join('\n')}
${note.after}
  </div>
</article>`,
  });
}

export function notesPage() {
  const description = 'Short reference articles by Jack Pitts for business owners and people who work on deals in Chicago.';
  return page({
    className: 'notes',
    meta: { title: 'Notes by Jack Pitts', description, canonical: `${SITE}/notes` },
    body: `<header class="masthead">
  <h1>Notes</h1>
  <p>Lists and reference pages I keep up to date. The personal writing is in <a href="/writing">Essays</a>.</p>
</header>
<section class="shell archive" aria-label="All notes"><ul class="note-list">
${NOTES.map(note => `<li><a href="${notePath(note)}"><h2>${escapeHtml(note.title)}</h2><p>${escapeHtml(note.description)}</p></a></li>`).join('\n')}
</ul></section>`,
  });
}
