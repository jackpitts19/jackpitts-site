// Feed XML in, plain records out. Throws when a feed isn't usable, so callers can fall back loudly.
import { XMLParser } from 'fast-xml-parser';
import { ESSAY_URL_PREFIX } from './config.mjs';
import { parseImage } from './media.mjs';
import { cleanBody } from './essay-body.mjs';
import { toPlainText, shorten, countWords, readingMinutes } from './text.mjs';

const SLUG = /^[a-z0-9-]{1,120}$/;
const AUDIO_HOST = /^https:\/\/[a-z0-9.-]+\.riverside\.(?:com|fm)\//;
const MAX_OPENING = 220;
const MAX_SUMMARY = 200;

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '',
  processEntities: false,
  parseTagValue: false,
  parseAttributeValue: false,
  isArray: name => name === 'item',
});

function readItems(xml, label) {
  const channel = parser.parse(xml)?.rss?.channel;
  if (!channel) throw new Error(`${label}: response is not an RSS feed`);
  if (!channel.item?.length) throw new Error(`${label}: feed has no items`);
  return channel.item;
}

function toIso(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export const newestFirst = records => [...records].sort((a, b) => b.published.localeCompare(a.published));

function openingLine(body) {
  for (const [, markup] of body.matchAll(/<p>([\s\S]*?)<\/p>/g)) {
    const text = toPlainText(markup);
    if (text.length > 30) return shorten(text, MAX_OPENING);
  }
  return '';
}

function toEssay(item) {
  const url = toPlainText(item.link);
  const slug = url.startsWith(ESSAY_URL_PREFIX) ? url.slice(ESSAY_URL_PREFIX.length) : '';
  const title = toPlainText(item.title);
  const published = toIso(item.pubDate);
  if (!SLUG.test(slug) || !title || !published) return null;
  const rawBody = String(item['content:encoded'] ?? '');
  const body = cleanBody(rawBody);
  const words = countWords(toPlainText(body));
  // Posts without a photo carry the author's avatar as their enclosure. Only a photo that is
  // really in the post counts as its cover.
  const enclosure = parseImage(item.enclosure?.url);
  const cover = enclosure && rawBody.includes(enclosure.id) ? enclosure : null;
  return {
    slug, url, title, published, cover, body, words,
    subtitle: shorten(toPlainText(item.description), MAX_SUMMARY),
    opening: openingLine(body),
    minutes: readingMinutes(words),
  };
}

/** Also says how many posts had to be left out, so a lost one is reported and not just missing. */
export function readEssays(xml) {
  const items = readItems(xml, 'Essays');
  const essays = items.map(toEssay).filter(Boolean);
  if (!essays.length) throw new Error('Essays: no item in the feed could be read');
  return { essays: newestFirst(essays), skipped: items.length - essays.length };
}

export const parseEssays = xml => readEssays(xml).essays;

function toSeconds(value) {
  const parts = String(value ?? '').split(':').map(Number);
  if (parts.some(Number.isNaN)) return 0;
  return Math.round(parts.reduce((total, part) => total * 60 + part, 0));
}

export function parseEpisodes(xml, label = 'Podcast') {
  const episodes = readItems(xml, label).map(item => {
    const audio = toPlainText(item.enclosure?.url);
    return {
      title: toPlainText(item.title),
      published: toIso(item.pubDate),
      seconds: toSeconds(item['itunes:duration']),
      audio: AUDIO_HOST.test(audio) && !/[\s"'<>]/.test(audio) ? audio : null,
    };
  }).filter(episode => episode.title && episode.published);
  if (!episodes.length) throw new Error(`${label}: no episode in the feed could be read`);
  return newestFirst(episodes);
}
