// Serves essay photos from this domain. See lib/media.mjs for what is allowed through.
import { upstreamUrl, isUsedBy, MEDIA_FORMATS } from '../lib/media.mjs';
import { getContent, readArchive } from '../lib/content.mjs';

const TIMEOUT_MS = 8000;
const MAX_AGE_ON_MISS_MS = 5000; // a photo from an essay published seconds ago
const FOREVER = 'public, max-age=31536000, s-maxage=31536000, immutable';
const TYPES = { webp: 'image/webp', jpg: 'image/jpeg' };

function fail(res, status, message) {
  res.statusCode = status;
  res.setHeader('Cache-Control', 'no-store');
  res.end(message);
}

async function isOurs(image) {
  if (isUsedBy(readArchive().essays, image)) return true;
  if (isUsedBy((await getContent()).essays.items, image)) return true;
  return isUsedBy((await getContent({ maxAge: MAX_AGE_ON_MISS_MS })).essays.items, image);
}

export default async function handler(req, res) {
  const { sig, w, f, id } = req.query;
  const url = upstreamUrl({ signature: sig, width: w, format: f, id });
  if (!url) return fail(res, 400, 'Unknown image');
  if (!await isOurs({ signature: sig, id })) return fail(res, 404, 'Unknown image');
  try {
    const upstream = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    const type = upstream.headers.get('content-type') ?? '';
    if (!upstream.ok || !type.startsWith('image/') || !Object.hasOwn(MEDIA_FORMATS, f)) throw new Error(`answered ${upstream.status} ${type}`);
    const bytes = Buffer.from(await upstream.arrayBuffer());
    res.setHeader('Content-Type', TYPES[f]);
    res.setHeader('Cache-Control', FOREVER);
    return res.end(bytes);
  } catch (error) {
    console.error(`[media] ${id} at ${w}: ${error.message}`);
    return fail(res, 502, 'Image unavailable');
  }
}
