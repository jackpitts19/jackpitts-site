// Local stand-in for Vercel: serves public/, applies the rewrites and headers in vercel.json, runs api/.
//   npm run dev            then open http://localhost:8765/
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const PORT = Number(process.env.PORT) || 8765;
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };
const TEXT = /text|javascript|json|svg|xml/;
const { rewrites, headers } = JSON.parse(readFileSync(join(ROOT, 'vercel.json'), 'utf8'));

function rewrite(pathname) {
  for (const { source, destination } of rewrites) {
    const names = [...source.matchAll(/:(\w+)/g)].map(match => match[1]);
    const found = pathname.match(new RegExp(`^${source.replace(/\./g, '\\.').replace(/:\w+/g, '([^/]+)')}$`));
    if (found) return names.reduce((url, name, i) => url.replace(`=:${name}`, `=${encodeURIComponent(decodeURIComponent(found[i + 1]))}`), destination);
  }
  return null;
}

function compress(req, res) {
  const end = res.end.bind(res);
  res.end = body => {
    const isText = TEXT.test(String(res.getHeader('Content-Type') ?? ''));
    if (!body || !isText || !/gzip/.test(req.headers['accept-encoding'] ?? '')) return end(body);
    res.setHeader('Content-Encoding', 'gzip');
    return end(gzipSync(body));
  };
}

async function serveFile(pathname, res) {
  const file = join(ROOT, 'public', normalize(pathname.endsWith('/') ? `${pathname}index.html` : pathname));
  try {
    const bytes = await readFile(file);
    res.setHeader('Content-Type', TYPES[extname(file)] ?? 'application/octet-stream');
    res.end(bytes);
  } catch {
    res.statusCode = 404;
    res.setHeader('Content-Type', TYPES['.html']);
    res.end(await readFile(join(ROOT, 'public/404.html')));
  }
}

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  compress(req, res);
  headers.filter(rule => new RegExp(`^${rule.source}$`).test(url.pathname))
    .flatMap(rule => rule.headers)
    .forEach(({ key, value }) => res.setHeader(key, value.replace('; upgrade-insecure-requests', '')));
  const target = new URL(rewrite(url.pathname) ?? url.pathname, 'http://localhost');
  const api = target.pathname.match(/^\/api\/(\w+)$/);
  if (!api) return serveFile(target.pathname, res);
  const { default: handler } = await import(`../api/${api[1]}.mjs`);
  return handler(Object.assign(req, { query: Object.fromEntries(target.searchParams) }), res);
}).listen(PORT, () => console.log(`http://localhost:${PORT}/`));
