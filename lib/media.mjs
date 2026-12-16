// Substack images are served through this site (/media/...), so a reader's browser never contacts
// Substack's CDN. Only image ids from Substack's own bucket, at fixed widths, can be requested.
export const MEDIA_WIDTHS = [480, 800, 1200, 1600];
export const MEDIA_FORMATS = { webp: 'f_webp', jpg: 'f_jpg' };

const SIGNATURE = /^[A-Za-z0-9_-]{4}$/;
const IMAGE_ID = /^[A-Za-z0-9-]{8,64}(?:_\d{1,5}x\d{1,5})?\.(?:jpe?g|png|webp|gif|heic)$/i;
const CDN_URL = /^https:\/\/substackcdn\.com\/image\/fetch\/\$s_!([^!]+)!,[^/]*\/https%3A%2F%2Fsubstack-post-media\.s3\.amazonaws\.com%2Fpublic%2Fimages%2F([^/?#]+)$/i;

/** Turns a Substack CDN URL into a small record, or null when it isn't one we can proxy. */
export function parseImage(url) {
  const match = String(url ?? '').match(CDN_URL);
  if (!match) return null;
  const [, signature, id] = match;
  if (!SIGNATURE.test(signature) || !IMAGE_ID.test(id)) return null;
  const size = id.match(/_(\d+)x(\d+)\./);
  return { signature, id, width: size ? Number(size[1]) : null, height: size ? Number(size[2]) : null };
}

export function mediaPath(image, width, format = 'webp') {
  return `/media/${image.signature}/${width}/${format}/${image.id}`;
}

export function mediaSrcset(image) {
  const limit = image.width ?? Infinity;
  const widths = MEDIA_WIDTHS.filter((w, i) => i === 0 || w <= limit);
  return widths.map(w => `${mediaPath(image, w)} ${w}w`).join(', ');
}

const MEDIA_LINK = /\/media\/([A-Za-z0-9_-]{4})\/\d+\/\w+\/([A-Za-z0-9_.-]+)/g;

/** True when one of the essays really uses this image, so the proxy can't be borrowed for others. */
export function isUsedBy(essays, { signature, id }) {
  return essays.some(({ cover, body }) => (cover?.signature === signature && cover.id === id)
    || [...body.matchAll(MEDIA_LINK)].some(match => match[1] === signature && match[2] === id));
}

/** Validates a media request and returns the upstream URL, or null when it should be refused. */
export function upstreamUrl({ signature, width, format, id }) {
  const isValid = SIGNATURE.test(signature ?? '') && IMAGE_ID.test(id ?? '')
    && MEDIA_WIDTHS.includes(Number(width)) && Object.hasOwn(MEDIA_FORMATS, format ?? '');
  if (!isValid) return null;
  const source = encodeURIComponent(`https://substack-post-media.s3.amazonaws.com/public/images/${id}`);
  return `https://substackcdn.com/image/fetch/$s_!${signature}!,w_${Number(width)},c_limit,${MEDIA_FORMATS[format]},q_auto:good/${source}`;
}
