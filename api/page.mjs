// Renders the pages that show essays or episodes. The CDN keeps each one for five minutes, so a new
// essay appears on its own shortly after it is published, and readers almost never wait on a render.
import { getContent } from '../lib/content.mjs';
import { homePage } from '../lib/render/home.mjs';
import { writingPage, essayPage, notFoundPage } from '../lib/render/essays.mjs';
import { notesPage, notePage } from '../lib/render/notes.mjs';
import { sitemap } from '../lib/render/sitemap.mjs';

const FRESH = 'public, max-age=0, s-maxage=300, stale-while-revalidate=600, stale-if-error=2592000';
const RETRY_SOON = 'public, max-age=0, s-maxage=60, stale-while-revalidate=600, stale-if-error=2592000';
const HTML = 'text/html; charset=utf-8';

function render(view, slug, content) {
  if (view === 'home') return { type: HTML, body: homePage(content) };
  if (view === 'writing') return { type: HTML, body: writingPage(content) };
  if (view === 'sitemap') return { type: 'application/xml; charset=utf-8', body: sitemap(content) };
  if (view === 'notes') return { type: HTML, body: notesPage() };
  if (view === 'note') return { type: HTML, body: notePage(slug) };
  if (view === 'essay') return { type: HTML, body: essayPage(content, slug) };
  return { type: HTML, body: null };
}

export default async function handler(req, res) {
  const { view = '', slug = '' } = req.query;
  const content = await getContent();
  const { type, body } = render(String(view), String(slug), content);
  const isAllLive = content.essays.isLive && content.shows.every(show => show.episodes.isLive);
  res.statusCode = body ? 200 : 404;
  res.setHeader('Content-Type', type);
  res.setHeader('Cache-Control', body && isAllLive ? FRESH : RETRY_SOON);
  res.setHeader('X-Essays-Source', content.essays.isLive ? 'live' : 'archive');
  res.end(body ?? notFoundPage());
}
