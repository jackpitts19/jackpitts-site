import { test } from 'node:test';
import assert from 'node:assert/strict';
import { archiveFrom } from './snapshot.mjs';
import { archiveResponse } from '../api/archive.mjs';
import { readArchive } from '../lib/content.mjs';

const saved = readArchive();
const answer = (status, body) => async () => new Response(JSON.stringify(body), { status });
const contentWith = isLive => ({
  essays: { items: saved.essays, isLive, skipped: 0 },
  shows: Object.entries(saved.episodes).map(([id, items]) => ({ id, episodes: { items, isLive: true } })),
});

test('the site hands over exactly what the archive holds when every feed is live', () => {
  const { status, body } = archiveResponse(contentWith(true));
  assert.equal(status, 200);
  assert.deepEqual(body, saved);
});

test('the site refuses to hand over an archive when a feed is down', () => {
  assert.equal(archiveResponse(contentWith(false)).status, 503);
});

test('a good answer from the site is accepted', async () => {
  assert.deepEqual(await archiveFrom('https://example.test', saved, answer(200, saved)), saved);
});

test('an error, an empty answer or missing essays leave the archive alone', async () => {
  const bad = [
    answer(503, { error: 'down' }),
    answer(200, { essays: [], episodes: saved.episodes }),
    answer(200, { essays: saved.essays, episodes: {} }),
    answer(200, { essays: saved.essays.map(({ body, ...rest }) => rest), episodes: saved.episodes }),
  ];
  for (const fetchImpl of bad) {
    await assert.rejects(archiveFrom('https://example.test', saved, fetchImpl));
  }
});
