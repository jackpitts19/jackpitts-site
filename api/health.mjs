// Says whether the site is reading its feeds live. 503 means visitors are seeing the saved archive,
// or that a post in the feed could not be read.
// The scheduled workflow calls this, so a broken feed turns into an email instead of a stale site.
import { getContent, readArchive } from '../lib/content.mjs';

export default async function handler(_req, res) {
  const { essays, shows } = await getContent();
  const sources = [['essays', essays], ...shows.map(show => [show.id, show.episodes])];
  const isHealthy = sources.every(([, source]) => source.isLive) && essays.skipped === 0;
  res.statusCode = isHealthy ? 200 : 503;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=30');
  res.setHeader('X-Robots-Tag', 'noindex');
  res.end(JSON.stringify({
    ok: isHealthy,
    newestEssay: { title: essays.items[0].title, slug: essays.items[0].slug, published: essays.items[0].published },
    skippedEssays: essays.skipped,
    newestArchived: readArchive().essays[0].slug,
    sources: Object.fromEntries(sources.map(([name, source]) => [name, source.isLive ? 'live' : 'archive'])),
  }, null, 2));
}
