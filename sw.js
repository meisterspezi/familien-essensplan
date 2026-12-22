// Offline-Start: Mit Empfang kommt immer die neueste Fassung, ohne Empfang die zuletzt geladene.
const LAGER = 'essensplan-v1';
const DATEIEN = ['./', 'index.html', 'app.css', 'config.js', 'js/app.js', 'js/logik.js', 'js/startrezepte.js', 'js/speicher-lokal.js',
  'js/speicher-firebase.js', 'vendor/lit.js', 'vendor/firebase.js', 'fonts/figtree.woff2', 'icons/icon.svg', 'icons/icon-192.png', 'manifest.webmanifest'];

self.addEventListener('install', e => e.waitUntil(caches.open(LAGER).then(l => l.addAll(DATEIEN)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(n => n.startsWith('essensplan-') && n !== LAGER).map(n => caches.delete(n)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const lager = await caches.open(LAGER);
    const netz = fetch(request, { cache: 'no-cache' }).then(a => { if (a.ok) lager.put(request, a.clone()); return a; });
    const gespeichert = await lager.match(request, { ignoreSearch: true });
    if (!gespeichert) return netz;
    // Bei schlechtem Empfang im Laden nicht länger als drei Sekunden warten.
    netz.catch(() => {});
    return Promise.race([netz, new Promise(r => setTimeout(r, 3000, gespeichert))]).catch(() => gespeichert);
  })());
});
