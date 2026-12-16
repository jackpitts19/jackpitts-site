// Saves the current essays and episodes to content/.
//   npm run snapshot                  asks the live site, which is what .github/workflows/writing.yml does
//   npm run snapshot -- --from-feeds  reads the feeds directly (works from a laptop, not from GitHub)
// Nothing is written unless the answer is complete, so a bad day can't damage the archive.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { SITE } from '../lib/config.mjs';
import { loadContent, readArchive } from '../lib/content.mjs';
import { archiveResponse } from '../api/archive.mjs';

const TIMEOUT_MS = 20_000;
const ESSAY_FIELDS = ['slug', 'title', 'published', 'body'];

const write = (name, data) =>
  writeFileSync(new URL(`../content/${name}`, import.meta.url), `${JSON.stringify(data, null, 1)}\n`);

function currentArchive() {
  try {
    return readArchive();
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return { essays: [], episodes: {} };
  }
}

function assertComplete({ essays, episodes }, current) {
  if (!Array.isArray(essays) || !essays.length) throw new Error('there are no essays in the answer');
  const broken = essays.find(essay => ESSAY_FIELDS.some(field => typeof essay[field] !== 'string' || !essay[field]));
  if (broken) throw new Error(`essay "${broken.slug}" is incomplete`);
  const missing = Object.keys(current.episodes).filter(id => !episodes?.[id]?.length);
  if (missing.length) throw new Error(`there are no episodes for ${missing.join(', ')}`);
}

export async function archiveFrom(site, current, fetchImpl = fetch) {
  const res = await fetchImpl(`${site}/api/archive`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`${site}/api/archive answered ${res.status}`);
  const archive = await res.json();
  assertComplete(archive, current);
  return archive;
}

async function archiveFromFeeds(current) {
  const { status, body } = archiveResponse(await loadContent({ archive: current }));
  if (status !== 200) throw new Error(body.error);
  return body;
}

async function snapshot(isFromFeeds) {
  const current = currentArchive();
  const { essays, episodes } = await (isFromFeeds ? archiveFromFeeds(current) : archiveFrom(SITE, current));
  write('essays.json', essays);
  write('episodes.json', episodes);
  console.log(`Saved ${essays.length} essays. Newest: "${essays[0].title}" (${essays[0].published})`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  snapshot(process.argv.includes('--from-feeds'))
    .catch(error => { console.error(`Archive left as it was: ${error.message}`); process.exit(1); });
}
