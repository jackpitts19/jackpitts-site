// Saves the current essays and episodes to content/. Run by .github/workflows/writing.yml, or by hand:
//   npm run snapshot
// Nothing is written unless every feed was read live, so a bad day can't damage the archive.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadContent, readArchive } from '../lib/content.mjs';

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

export async function snapshot() {
  const { essays, shows } = await loadContent({ archive: currentArchive() });
  const failures = [essays, ...shows.map(show => show.episodes)].filter(source => !source.isLive);
  if (failures.length) throw new Error(`archive left as it was: ${failures.map(f => f.error).join('; ')}`);
  write('essays.json', essays.items);
  write('episodes.json', Object.fromEntries(shows.map(show => [show.id, show.episodes.items])));
  return essays.items;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  snapshot()
    .then(essays => console.log(`Saved ${essays.length} essays. Newest: "${essays[0].title}" (${essays[0].published})`))
    .catch(error => { console.error(`Snapshot failed, ${error.message}`); process.exit(1); });
}
