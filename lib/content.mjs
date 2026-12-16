// The one place pages get their essays and episodes from.
//
//   1. The live feed, read on every render (the CDN caches the rendered page for a few minutes).
//   2. If that fails, the archive in content/, which a scheduled workflow keeps current.
//
// Every fallback is logged and reported by /api/health, which the same workflow checks.
import { readFileSync } from 'node:fs';
import { ESSAY_FEED, SHOWS } from './config.mjs';
import { readEssays, parseEpisodes, newestFirst } from './parse-feeds.mjs';

const FETCH_TIMEOUT_MS = 4000;
const ATTEMPTS = 2;
const MEMORY_MS = 60_000;
const EPISODES_KEPT = 3;

const readJson = name => JSON.parse(readFileSync(new URL(`../content/${name}`, import.meta.url), 'utf8'));
export const readArchive = () => ({ essays: readJson('essays.json'), episodes: readJson('episodes.json') });

export async function fetchFeed(url, fetchImpl = fetch) {
  let lastError;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
    try {
      const res = await fetchImpl(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
      if (!res.ok) throw new Error(`${url} answered ${res.status}`);
      return await res.text();
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

/**
 * Substack's feed only holds recent posts, so older ones come from the archive. An archived post
 * that should still be in the feed but isn't was unpublished, and stays unpublished here.
 */
export function mergeEssays(live, archived) {
  const liveSlugs = new Set(live.map(essay => essay.slug));
  const oldestLive = newestFirst(live).at(-1).published;
  const older = archived.filter(essay => !liveSlugs.has(essay.slug) && essay.published < oldestLive);
  return newestFirst([...live, ...older]);
}

async function liveOrArchived(label, load, fallback) {
  try {
    return { skipped: 0, ...await load(), isLive: true, error: null };
  } catch (error) {
    console.error(`[feeds] ${label} fell back to the archive: ${error.message}`);
    return { items: fallback, skipped: 0, isLive: false, error: error.message };
  }
}

const loadEssays = (fetchImpl, archived) => liveOrArchived('essays',
  async () => {
    const { essays, skipped } = readEssays(await fetchFeed(ESSAY_FEED, fetchImpl));
    if (skipped) console.error(`[feeds] ${skipped} essay(s) in the feed could not be read and are not shown`);
    return { items: mergeEssays(essays, archived), skipped };
  }, archived);

const loadEpisodes = (show, fetchImpl, archived) => liveOrArchived(show.name,
  async () => ({ items: parseEpisodes(await fetchFeed(show.feed, fetchImpl), show.name).slice(0, EPISODES_KEPT) }), archived);

export async function loadContent({ fetchImpl = fetch, archive = readArchive() } = {}) {
  const [essays, ...episodes] = await Promise.all([
    loadEssays(fetchImpl, archive.essays),
    ...SHOWS.map(show => loadEpisodes(show, fetchImpl, archive.episodes[show.id] ?? [])),
  ]);
  return { essays, shows: SHOWS.map((show, i) => ({ ...show, episodes: episodes[i] })) };
}

let memory = { at: 0, promise: null };

/** loadContent, shared between requests that land on the same instance within `maxAge`. */
export function getContent({ maxAge = MEMORY_MS } = {}) {
  const now = Date.now();
  if (!memory.promise || now - memory.at > maxAge) memory = { at: now, promise: loadContent() };
  return memory.promise;
}
