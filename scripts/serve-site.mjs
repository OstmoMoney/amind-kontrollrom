// Forhåndsvis den offentlige nettsiden (site/public) lokalt, med ventelista koblet til
// et KV-lager i minnet. Samme funksjon som kjører på Cloudflare (site/functions/api/waitlist.js).
//   node scripts/build-site.mjs && node scripts/serve-site.mjs   →   http://localhost:4320
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUB = path.join(ROOT, 'site', 'public');
const PORT = Number(process.env.SITE_PORT || 4320);
const fn = await import(pathToFileURL(path.join(ROOT, 'site', 'functions', 'api', 'waitlist.js')).href);

const store = new Map();
const KV = { get: async (k) => store.get(k) ?? null, put: async (k, v) => { store.set(k, v); } };
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.mp4': 'video/mp4' };

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  if (url.pathname === '/api/waitlist') {
    let body = ''; for await (const c of req) body += c;
    const request = new Request(url, { method: req.method, headers: req.headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : body });
    const handler = req.method === 'POST' ? fn.onRequestPost : req.method === 'GET' ? fn.onRequestGet : null;
    const r = handler ? await handler({ request, env: { WAITLIST: KV } }) : new Response('{"error":"405"}', { status: 405 });
    res.writeHead(r.status, Object.fromEntries(r.headers)); res.end(await r.text());
    if (req.method === 'POST') console.log('venteliste:', [...store.keys()].join(', '));
    return;
  }
  const file = path.join(PUB, url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname));
  if (!file.startsWith(PUB) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end('404'); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(file).pipe(res);
}).listen(PORT, '127.0.0.1', () => console.log(`Offentlig side (forhåndsvisning): http://localhost:${PORT}`));
