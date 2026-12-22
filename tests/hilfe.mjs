import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { chromium } from 'playwright';

const ARTEN = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
export async function umgebung() {
  const wurzel = new URL('..', import.meta.url).pathname;
  const server = http.createServer(async (q, a) => {
    try {
      const pfad = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname));
      const datei = join(wurzel, pfad === '/' ? 'index.html' : pfad);
      const inhalt = pfad === '/config.js' ? 'export const firebaseConfig = null;' : await readFile(datei);
      a.writeHead(200, { 'content-type': ARTEN[extname(datei)] || 'text/plain' }).end(inhalt);
    } catch { a.writeHead(404).end(); }
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch();
  const fehler = [];
  return {
    url: `http://127.0.0.1:${server.address().port}/`, fehler,
    async geraet(viewport = { width: 390, height: 844 }) {
      const k = await browser.newContext({ viewport, locale: 'de-DE', timezoneId: 'Europe/Berlin' });
      const s = await k.newPage();
      s.setDefaultTimeout(10000);
      s.on('pageerror', e => fehler.push(String(e)));
      return s;
    },
    async ende() { await browser.close(); server.closeAllConnections(); server.close(); },
  };
}
