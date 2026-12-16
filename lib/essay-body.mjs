// Turns the HTML in the Substack feed into clean article markup. Only the tags listed here survive.
import sanitizeHtml from 'sanitize-html';
import { parseImage, mediaPath, mediaSrcset } from './media.mjs';

const BODY_WIDTH = 1200;
const BODY_SIZES = '(min-width: 760px) 680px, 100vw';

function transformImage(_tag, attribs) {
  const image = parseImage(attribs.src);
  if (!image) return { tagName: 'span', attribs: {} };
  const size = image.width && image.height ? { width: String(image.width), height: String(image.height) } : {};
  return {
    tagName: 'img',
    attribs: {
      src: mediaPath(image, BODY_WIDTH), srcset: mediaSrcset(image), sizes: BODY_SIZES, ...size,
      alt: attribs.alt ?? '', loading: 'lazy', decoding: 'async',
    },
  };
}

function transformLink(_tag, attribs) {
  // Substack wraps every photo in a link to the full-size file. The photo alone is enough.
  if (/\bimage-link\b/.test(attribs.class ?? '')) return { tagName: 'span', attribs: {} };
  return { tagName: 'a', attribs: { href: attribs.href ?? '', rel: 'noopener' } };
}

function transformEmbed(_tag, attribs) {
  if (!/^https:\/\//.test(attribs.src ?? '')) return { tagName: 'span', attribs: {} };
  return { tagName: 'a', attribs: { href: attribs.src, rel: 'noopener' }, text: 'Open the embedded media' };
}

const OPTIONS = {
  allowedTags: ['p', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'blockquote', 'em', 'strong', 'b', 'i', 's', 'sup', 'sub',
    'a', 'br', 'hr', 'pre', 'code', 'figure', 'figcaption', 'img'],
  allowedAttributes: {
    a: ['href', 'rel'],
    img: ['src', 'srcset', 'sizes', 'width', 'height', 'alt', 'loading', 'decoding'],
  },
  allowedSchemes: ['https', 'http', 'mailto'],
  nonTextTags: ['script', 'style', 'textarea', 'option', 'noscript', 'button', 'svg', 'form'],
  transformTags: { h1: 'h2', img: transformImage, a: transformLink, iframe: transformEmbed },
  exclusiveFilter: frame => frame.tag === 'p' && !frame.text.trim() && frame.mediaChildren.length === 0,
};

export const cleanBody = html => sanitizeHtml(String(html ?? ''), OPTIONS).replace(/\n{2,}/g, '\n').trim();
