// Offline: l'app si apre dalla copia salvata; una nuova versione cambia VERSION,
// scarica tutto da capo e sostituisce la cache (vedi update.js).
const VERSION = 'dev'; // sostituita alla pubblicazione (.github/workflows/pages.yml)
const CACHE = `cosmere-app-${VERSION}`;
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'data.js', 'rules.js', 'talents.js', 'pdf.js', 'epic.js', 'update.js', 'graph.js', 'version.js',
  'vendor/pdf-lib.min.js', 'manifest.webmanifest', 'icons/logo.png', 'icons/emblem.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable.png',
  'icons/apple-touch-icon.png'];
// In locale si preferisce la rete, per vedere subito le modifiche.
const LOCAL = ['localhost', '127.0.0.1'].includes(self.location.hostname);

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(async cache => {
    await cache.addAll(FILES.map(f => new Request(f, { cache: 'reload' })));
    await cache.add('sheet.pdf').catch(() => {}); // presente solo nell'uso in locale
    await self.skipWaiting();
  }));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('cosmere-') && k !== CACHE && k !== 'cosmere-user').map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  const cached = () => caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true }));
  e.respondWith(LOCAL
    ? fetch(e.request).catch(cached)
    : cached().then(hit => hit || fetch(e.request)));
});
