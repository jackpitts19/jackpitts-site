// Guards the whole public site against regressions, rendered pages included. Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readArchive } from '../lib/content.mjs';
import { SHOWS } from '../lib/config.mjs';
import { homePage } from '../lib/render/home.mjs';
import { writingPage, essayPage, notFoundPage } from '../lib/render/essays.mjs';
import { notesPage, notePage } from '../lib/render/notes.mjs';
import { NOTES } from '../lib/notes/index.mjs';
import { sitemap } from '../lib/render/sitemap.mjs';

const PUBLIC = join(dirname(fileURLToPath(import.meta.url)), '../public');
const readPublic = path => readFileSync(join(PUBLIC, path), 'utf8');
const archive = readArchive();
const CONTENT = {
  essays: { items: archive.essays, isLive: true },
  shows: SHOWS.map(show => ({ ...show, episodes: { items: archive.episodes[show.id] } })),
};
const STATIC = ['404.html', 'privacy.html', 'disclosures.html', ...readdirSync(join(PUBLIC, 'blog')).map(f => `blog/${f}`)];
const PAGES = {
  '/': homePage(CONTENT),
  '/writing': writingPage(CONTENT),
  ...Object.fromEntries(archive.essays.map(e => [`/writing/${e.slug}`, essayPage(CONTENT, e.slug)])),
  '/notes': notesPage(),
  ...Object.fromEntries(NOTES.map(n => [`/notes/${n.slug}`, notePage(n.slug)])),
  '/missing': notFoundPage(),
  ...Object.fromEntries(STATIC.map(f => [`/${f}`, readPublic(f)])),
};
const RENDERED = /^\/(?:$|(?:writing|notes)(?:\/[a-z0-9-]+)?$|media\/)/;
const FORBIDDEN = ['helmiq', 'helmiq.net/book/', 'calendar.app.google', 'calendar.google.com', 'beehiiv', 'luma.com', 'tiktok.com', 'fonts.googleapis.com', 'substackcdn.com'];

function isServed(page, href) {
  const path = href.split(/[?#]/)[0];
  if (!path) return true;
  const full = path.startsWith('/') ? path : normalize(join(dirname(page), path));
  if (RENDERED.test(full)) return !full.startsWith('/writing/') || archive.essays.some(e => full === `/writing/${e.slug}`);
  return existsSync(join(PUBLIC, full.endsWith('/') ? `${full}index.html` : full));
}

for (const [path, html] of Object.entries(PAGES)) {
  test(`${path}: links, scripts, headings and wording`, () => {
    const refs = [...html.matchAll(/\s(?:href|src)="([^"]+)"/g)].map(m => m[1]).filter(h => !/^(https?:|mailto:)/.test(h));
    assert.deepEqual(refs.filter(href => !isServed(path, href)), [], 'broken local links');
    for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes(`id="${id}"`), `#${id} has no target`);
    for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) assert.doesNotThrow(() => JSON.parse(json));
    assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)/, 'inline script (the CSP blocks it)');
    assert.doesNotMatch(html, /\son(click|load|error|submit)=/i);
    for (const word of FORBIDDEN) assert.ok(!html.toLowerCase().includes(word), `found ${word}`);
    assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
    assert.equal((html.match(/<main\b/g) ?? []).length, 1);
    assert.match(html, /<title>[^<]{10,}<\/title>/);
    assert.doesNotMatch(html, /undefined|\[object Object\]|NaN/);
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(ids).size, ids.length, 'duplicate ids');
  });
}

// The creek itself is the one thing allowed to be plain "Salt Creek".
const CREEK = /<figure class="creek"[\s\S]*?<\/figure>|with Salt Creek running/g;

test('the firm is always called Salt Creek Advisory', () => {
  for (const [path, html] of Object.entries(PAGES).filter(([path]) => !path.startsWith('/writing/'))) {
    assert.ok(!/Salt Creek(?! Advisory)/.test(html.replace(CREEK, '')), path);
  }
});

test('the homepage leads with the newest essay', () => {
  assert.ok(PAGES['/'].includes(`/writing/${archive.essays[0].slug}`));
});

test('the archive page lists every essay', () => {
  for (const { slug } of archive.essays) assert.ok(PAGES['/writing'].includes(`/writing/${slug}`), slug);
});

test('essays point search engines at the Substack original and carry sharing previews', () => {
  for (const essay of archive.essays) {
    const html = PAGES[`/writing/${essay.slug}`];
    assert.ok(html.includes(`<link rel="canonical" href="${essay.url}">`));
    assert.match(html, /<meta property="og:image" content="https:\/\/thejackpitts\.com\/(?:media\/[^"]+\/jpg\/|assets\/og-)[^"]+">/);
    assert.ok(html.includes(essay.published));
  }
});

test('an unknown essay is not rendered', () => assert.equal(essayPage(CONTENT, 'nope'), null));

test('indexable pages are in the sitemap, older posts and essay copies are not', () => {
  const xml = sitemap(CONTENT);
  for (const path of ['/', '/writing', '/privacy.html', '/disclosures.html']) assert.ok(xml.includes(`<loc>https://thejackpitts.com${path}</loc>`), path);
  assert.doesNotMatch(xml, /\/blog\/|\/writing\//);
  for (const f of STATIC.filter(f => f.startsWith('blog/'))) assert.match(readPublic(f), /name="robots" content="noindex, follow"/, f);
});

test('notes are indexable at their own address, in the sitemap, and out of the main menu', () => {
  const xml = sitemap(CONTENT);
  for (const { slug } of NOTES) {
    const html = PAGES[`/notes/${slug}`];
    assert.ok(html.includes(`<link rel="canonical" href="https://thejackpitts.com/notes/${slug}">`), slug);
    assert.match(html, /name="robots" content="index, follow/);
    assert.ok(xml.includes(`/notes/${slug}</loc>`), slug);
  }
  assert.equal(notePage('nope'), null);
  assert.doesNotMatch(PAGES['/'].match(/<nav class="menu"[\s\S]*?<\/nav>/)[0], /\/notes/);
  assert.match(PAGES['/'].match(/<footer[\s\S]*?<\/footer>/)[0], /href="\/notes"/);
});

test('every row of a note has a cell for every column', () => {
  for (const note of NOTES) for (const { items } of note.groups) for (const item of items) assert.equal(item.cells.length + 1, note.columns.length, item.name);
});

test('the creek photo keeps its credit and licence', () => {
  assert.match(PAGES['/'], /commons\.wikimedia\.org[^>]+>Photo by AlphaBeta135<\/a>, <a href="https:\/\/creativecommons\.org\/licenses\/by\/4\.0\/"/);
});

test('the homepage links both podcasts and all three Instagram accounts', () => {
  for (const url of ['instagram.com/thejackpitts"', 'instagram.com/saltcreekadvisory"', 'instagram.com/themakingofhostedbyjackpitts"',
    'open.spotify.com/show/4vUJmF28QI4N7WViFmFofH', 'open.spotify.com/show/0346Msd0zGSseN8XNyDzc4']) assert.ok(PAGES['/'].includes(url), url);
});

test('vercel.json keeps a strict Content-Security-Policy', () => {
  const config = JSON.parse(readFileSync(join(PUBLIC, '../vercel.json'), 'utf8'));
  const csp = config.headers.find(h => h.source === '/(.*)').headers.find(h => h.key === 'Content-Security-Policy').value;
  assert.match(csp, /script-src 'self';/);
  assert.match(csp, /frame-ancestors 'none'/);
});
