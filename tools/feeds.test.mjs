// Feed parsing, the archive fallback, and the image proxy rules. Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseEssays, parseEpisodes } from '../lib/parse-feeds.mjs';
import { loadContent, mergeEssays } from '../lib/content.mjs';
import { parseImage, isUsedBy, mediaPath, mediaSrcset, upstreamUrl } from '../lib/media.mjs';
import { cleanBody } from '../lib/essay-body.mjs';
import { longDate, shortDate, toPlainText } from '../lib/text.mjs';

const cdn = (signature, id, transform = 'f_auto,q_auto:good') =>
  `https://substackcdn.com/image/fetch/$s_!${signature}!,${transform}/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F${id}`;
const PHOTO = cdn('AbC1', '11111111-aaaa-bbbb-cccc-222222222222_4000x3000.jpeg');
const AVATAR = cdn('ZzZ9', '99999999-aaaa-bbbb-cccc-888888888888_628x628.jpeg', 'w_256,c_limit,f_auto,q_auto:good');

const item = ({ slug, title, date, image = AVATAR, body = '<p>An opening line that is long enough to use.</p>' }) =>
  `<item><title><![CDATA[${title}]]></title><description><![CDATA[Sub &#8217; title]]></description><link>https://thejackpitts.substack.com/p/${slug}</link><pubDate>${date}</pubDate><enclosure url="${image}" length="0" type="image/jpeg"/><content:encoded><![CDATA[${body}]]></content:encoded></item>`;
const feed = (...items) => `<?xml version="1.0"?><rss><channel><title>T</title>${items.join('')}</channel></rss>`;
const OLDER = item({ slug: 'older', title: 'Older', date: 'Sun, 01 Nov 2026 22:00:00 GMT' });
const NEWER = item({ slug: 'newer', title: 'Newer &amp; better', date: 'Sun, 13 Dec 2026 22:00:00 GMT', image: PHOTO, body: `<figure><img src="${PHOTO}"></figure><p>Hello there, this is how the essay begins.</p>` });
const EPISODES = feed(`<item><title>Ep</title><pubDate>Thu, 10 Dec 2026 12:00:00 GMT</pubDate><itunes:duration>00:46:39</itunes:duration><enclosure url="https://api.riverside.com/x.mp3" type="audio/mpeg"/></item>`);

const reply = (body, status = 200) => ({ ok: status < 400, status, text: async () => body });
const network = essays => async url => (String(url).includes('substack') ? essays() : reply(EPISODES));
const ARCHIVE = { essays: [{ slug: 'saved', published: '2025-01-01T00:00:00.000Z' }], episodes: {} };

test('sorts essays by publication date, whatever order the feed uses', () => {
  assert.deepEqual(parseEssays(feed(OLDER, NEWER)).map(e => e.slug), ['newer', 'older']);
});

test('reads titles, summaries, opening lines and real photos', () => {
  const [essay] = parseEssays(feed(NEWER));
  assert.equal(essay.title, 'Newer & better');
  assert.equal(essay.subtitle, 'Sub ’ title');
  assert.equal(essay.opening, 'Hello there, this is how the essay begins.');
  assert.deepEqual(essay.cover, { signature: 'AbC1', id: '11111111-aaaa-bbbb-cccc-222222222222_4000x3000.jpeg', width: 4000, height: 3000 });
});

test('does not mistake the author avatar for a cover photo', () => {
  assert.equal(parseEssays(feed(OLDER))[0].cover, null);
});

test('shows the date it was in Chicago, not in London', () => {
  assert.equal(longDate('2026-10-19T00:41:47.000Z'), 'October 18, 2026');
  assert.equal(shortDate('2026-12-13T22:01:10.000Z'), 'Dec 13');
});

test('an empty, broken or non-RSS response is an error, not an empty page', () => {
  for (const bad of [feed(), '<html>Just a moment...</html>', '', feed('<item><title>No link</title></item>')]) {
    assert.throws(() => parseEssays(bad));
  }
});

test('a newly published essay appears without any code change', async () => {
  const before = await loadContent({ archive: ARCHIVE, fetchImpl: network(() => reply(feed(OLDER))) });
  const after = await loadContent({ archive: ARCHIVE, fetchImpl: network(() => reply(feed(NEWER, OLDER))) });
  assert.equal(before.essays.items[0].slug, 'older');
  assert.equal(after.essays.items[0].slug, 'newer');
  assert.equal(after.essays.isLive, true);
});

test('falls back to the archive and says so when Substack fails', async t => {
  t.mock.method(console, 'error', () => {});
  for (const failure of [() => reply('', 503), () => reply('<html></html>'), () => { throw new Error('offline'); }]) {
    const { essays } = await loadContent({ archive: ARCHIVE, fetchImpl: network(failure) });
    assert.deepEqual(essays.items, ARCHIVE.essays);
    assert.equal(essays.isLive, false);
    assert.ok(essays.error);
  }
  assert.ok(console.error.mock.callCount() >= 3);
});

test('retries once before giving up', async () => {
  let calls = 0;
  const { essays } = await loadContent({ archive: ARCHIVE, fetchImpl: network(() => { calls += 1; return calls === 1 ? reply('', 500) : reply(feed(NEWER)); }) });
  assert.equal(essays.isLive, true);
});

test('keeps essays that have aged out of the feed, drops ones that were unpublished', () => {
  const live = parseEssays(feed(NEWER, OLDER));
  const archived = [{ slug: 'unpublished', published: '2026-12-01T00:00:00.000Z' }, { slug: 'aged-out', published: '2025-06-01T00:00:00.000Z' }, live[0]];
  assert.deepEqual(mergeEssays(live, archived).map(e => e.slug), ['newer', 'older', 'aged-out']);
});

test('article markup is limited to safe tags', () => {
  const dirty = '<p onclick="x()">Hi <a href="javascript:alert(1)">bad</a><script>alert(1)</script></p><button>Share</button><p> </p><iframe src="https://www.youtube.com/embed/abc"></iframe>';
  const clean = cleanBody(dirty);
  assert.doesNotMatch(clean, /onclick|javascript|<script|<button|Share|<iframe|alert/);
  assert.match(clean, /href="https:\/\/www\.youtube\.com\/embed\/abc"/);
});

test('article photos are served from this site', () => {
  const clean = cleanBody(`<figure><a class="image-link" href="${PHOTO}"><img src="${PHOTO}"></a></figure><img src="https://tracker.example/pixel.gif">`);
  assert.match(clean, /src="\/media\/AbC1\/1200\/webp\//);
  assert.match(clean, /width="4000" height="3000"/);
  assert.doesNotMatch(clean, /substackcdn|tracker\.example/);
});

test('image addresses survive the round trip, and nothing else gets through the proxy', () => {
  const image = parseImage(PHOTO);
  const [, , signature, width, format, id] = mediaPath(image, 800).split('/');
  assert.match(upstreamUrl({ signature, width, format, id }), /^https:\/\/substackcdn\.com\/image\/fetch\/\$s_!AbC1!,w_800,c_limit,f_webp/);
  for (const bad of [{ width: '9999' }, { format: 'svg' }, { signature: '../x' }, { id: '../../etc/passwd' }, { id: 'a%2Fb.jpg' }, { format: 'constructor' }]) {
    assert.equal(upstreamUrl({ signature, width, format, id, ...bad }), null, JSON.stringify(bad));
  }
  assert.equal(parseImage('https://evil.example/a.jpg'), null);
  assert.ok(!mediaSrcset({ ...image, width: 900 }).includes('1200w'));
});

test('the proxy only serves photos that an essay uses', () => {
  const essays = parseEssays(feed(NEWER));
  const image = parseImage(PHOTO);
  assert.equal(isUsedBy(essays, image), true);
  assert.equal(isUsedBy(essays.map(e => ({ ...e, cover: null })), image), true, 'photos inside the essay count too');
  assert.equal(isUsedBy(essays, { ...image, signature: 'ZZZZ' }), false);
  assert.equal(isUsedBy(essays, { ...image, id: 'someone-elses-photo.jpg' }), false);
});

test('reports a post it had to leave out', async t => {
  t.mock.method(console, 'error', () => {});
  const odd = NEWER.replace('/p/newer', '/p/Not%20Readable');
  const { essays } = await loadContent({ archive: ARCHIVE, fetchImpl: network(() => reply(feed(odd, OLDER))) });
  assert.equal(essays.skipped, 1);
  assert.equal(essays.items[0].slug, 'older');
});

test('reads podcast episodes and refuses audio from unknown hosts', () => {
  const [episode] = parseEpisodes(EPISODES);
  assert.equal(episode.seconds, 2799);
  assert.equal(episode.audio, 'https://api.riverside.com/x.mp3');
  assert.equal(parseEpisodes(EPISODES.replace('api.riverside.com', 'evil.example'))[0].audio, null);
});

test('plain text keeps words together across inline tags', () => {
  assert.equal(toPlainText('<p>reading <em>Titan</em>, now</p>'), 'reading Titan, now');
});
