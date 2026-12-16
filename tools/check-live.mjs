// Asks the live site whether it is showing the newest essay, and fails loudly if it isn't.
//   node tools/check-live.mjs [https://thejackpitts.com]
import { readArchive } from '../lib/content.mjs';
import { SITE } from '../lib/config.mjs';

const ATTEMPTS = 4;
const WAIT_MS = 5 * 60_000; // in all, longer than the page cache and its grace period
const TIMEOUT_MS = 20_000;
const site = process.argv[2] ?? SITE;

const get = path => fetch(`${site}${path}`, { signal: AbortSignal.timeout(TIMEOUT_MS) });

async function problem() {
  const res = await get('/api/health');
  const health = await res.json().catch(() => null);
  if (!health) return `/api/health answered ${res.status} without a report`;
  if (!health.ok) return `feeds are not healthy: ${JSON.stringify({ sources: health.sources, skippedEssays: health.skippedEssays })}`;
  const expected = [health.newestEssay, readArchive().essays[0]].sort((a, b) => b.published.localeCompare(a.published))[0];
  for (const path of ['/', '/writing']) {
    const html = await (await get(path)).text();
    if (!html.includes(`/writing/${expected.slug}"`)) return `${path} is not showing "${expected.title}"`;
  }
  console.log(`${site} is up to date. Newest essay: "${expected.title}" (${expected.published})`);
  return null;
}

let last = null;
for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
  last = await problem().catch(error => error.message);
  if (!last) break;
  console.error(`Attempt ${attempt}: ${last}`);
  if (attempt < ATTEMPTS) await new Promise(resolve => { setTimeout(resolve, WAIT_MS); });
}
if (last) process.exit(1);
