/**
 * EdgeFlow production server for Azure App Service (Linux, Node 22).
 *
 * Zero dependencies: serves the Vite build in ./dist with
 *  - SPA fallback (unknown routes -> index.html)
 *  - long-lived caching for hashed /assets/*, no-cache for HTML
 *  - security headers (HSTS, CSP, nosniff, frame protection, ...)
 *  - HTTP -> HTTPS redirect using App Service's X-Forwarded-Proto header
 *  - gzip/brotli via on-the-fly compression for text files
 */
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createBrotliCompress, createGzip } from 'node:zlib';

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)), 'dist');
const PORT = Number(process.env.PORT) || 8080;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
};

const COMPRESSIBLE = new Set(['.html', '.js', '.mjs', '.css', '.json', '.svg', '.txt', '.xml', '.webmanifest']);

export const SECURITY_HEADERS = {
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; " +
    "connect-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; " +
    'upgrade-insecure-requests',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
};

function cacheControl(urlPath, ext) {
  if (urlPath.startsWith('/assets/')) return 'public, max-age=31536000, immutable';
  if (ext === '.html' || urlPath === '/build-info.json') return 'no-cache';
  return 'public, max-age=3600';
}

async function resolveFile(urlPath) {
  // Block path traversal: the resolved path must stay inside ROOT.
  const candidate = normalize(join(ROOT, decodeURIComponent(urlPath)));
  if (candidate !== ROOT && !candidate.startsWith(ROOT + sep)) return null;
  try {
    const s = await stat(candidate);
    if (s.isFile()) return { path: candidate, size: s.size, mtime: s.mtime };
    if (s.isDirectory()) return resolveFile(join(urlPath, 'index.html'));
  } catch {
    /* not found */
  }
  return null;
}

const server = createServer(async (req, res) => {
  try {
    // App Service terminates TLS and forwards the original scheme.
    const proto = req.headers['x-forwarded-proto'];
    if (proto && proto.split(',')[0].trim() === 'http') {
      res.writeHead(301, { Location: `https://${req.headers.host}${req.url}` });
      return res.end();
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD', ...SECURITY_HEADERS });
      return res.end();
    }

    const urlPath = new URL(req.url, 'http://localhost').pathname;
    let file = await resolveFile(urlPath);
    let servedPath = urlPath;

    if (!file) {
      // Files with an extension (or under /assets) are genuinely missing -> 404.
      // Everything else is an app route -> SPA fallback to index.html.
      if (extname(urlPath) || urlPath.startsWith('/assets/')) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', ...SECURITY_HEADERS });
        return res.end('Not found');
      }
      file = await resolveFile('/index.html');
      servedPath = '/index.html';
      if (!file) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end('Build output missing');
      }
    }

    const ext = extname(file.path).toLowerCase();
    const headers = {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': cacheControl(servedPath, ext),
      'Last-Modified': file.mtime.toUTCString(),
      Vary: 'Accept-Encoding',
      ...SECURITY_HEADERS,
    };

    const accept = String(req.headers['accept-encoding'] || '');
    let encoder = null;
    if (COMPRESSIBLE.has(ext) && file.size > 1024) {
      if (/\bbr\b/.test(accept)) {
        headers['Content-Encoding'] = 'br';
        encoder = createBrotliCompress();
      } else if (/\bgzip\b/.test(accept)) {
        headers['Content-Encoding'] = 'gzip';
        encoder = createGzip();
      }
    }
    if (!encoder) headers['Content-Length'] = file.size;

    res.writeHead(200, headers);
    if (req.method === 'HEAD') return res.end();
    const stream = createReadStream(file.path);
    stream.on('error', () => res.destroy());
    (encoder ? stream.pipe(encoder) : stream).pipe(res);
  } catch (err) {
    console.error(err);
    if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Server error');
  }
});

server.listen(PORT, () => console.log(`EdgeFlow serving ${ROOT} on port ${PORT}`));
