// Small text and date helpers shared by the feed parser and the page templates.
import { TIME_ZONE } from './config.mjs';

const WORDS_PER_MINUTE = 230;
const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

export const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ESCAPES[c]);

export function decodeEntities(text) {
  return String(text ?? '').replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, code) => {
    if (code[0] !== '#') return NAMED[code.toLowerCase()] ?? whole;
    const isHex = code[1].toLowerCase() === 'x';
    const point = parseInt(code.slice(isHex ? 2 : 1), isHex ? 16 : 10);
    return point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : whole;
  });
}

/** Markup in, one line of readable text out. Entities are decoded after tags are removed. */
export function toPlainText(markup) {
  const withoutTags = String(markup ?? '')
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<\/?(?:em|strong|b|i|a|span|sup|sub|code|s|u)\b[^>]*>/gi, '')
    .replace(/<[^>]*>/g, ' ');
  return decodeEntities(withoutTags).replace(/\s+/g, ' ').trim();
}

export function shorten(text, max) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const space = cut.lastIndexOf(' ');
  return `${cut.slice(0, space > 0 ? space : max).replace(/[\s,;:.–-]+$/, '')}…`;
}

export const countWords = text => (text ? text.split(/\s+/).length : 0);
export const readingMinutes = words => Math.max(1, Math.round(words / WORDS_PER_MINUTE));

const formatter = options => new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, ...options });
const LONG = formatter({ month: 'long', day: 'numeric', year: 'numeric' });
const SHORT = formatter({ month: 'short', day: 'numeric' });
const YEAR = formatter({ year: 'numeric' });

export const longDate = iso => LONG.format(new Date(iso));
export const shortDate = iso => SHORT.format(new Date(iso));
export const yearOf = iso => YEAR.format(new Date(iso));
