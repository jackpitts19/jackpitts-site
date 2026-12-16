// Hands the scheduled workflow the essays and episodes this site has just read, to save in content/.
// Substack refuses requests from GitHub's servers, so the workflow can't read the feed itself.
// Everything here is already public on the site.
import { getContent } from '../lib/content.mjs';

export function archiveResponse({ essays, shows }) {
  const isAllLive = essays.isLive && essays.skipped === 0 && shows.every(show => show.episodes.isLive);
  if (!isAllLive) return { status: 503, body: { error: 'A feed could not be read, so there is nothing new to save.' } };
  return { status: 200, body: { essays: essays.items, episodes: Object.fromEntries(shows.map(show => [show.id, show.episodes.items])) } };
}

export default async function handler(_req, res) {
  const { status, body } = archiveResponse(await getContent());
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60');
  res.setHeader('X-Robots-Tag', 'noindex');
  res.end(JSON.stringify(body));
}
