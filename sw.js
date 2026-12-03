/* Service Worker — Cable Tray Section Calculator (PWA)
 * Network-first: always loads the latest version from GitHub when online;
 * the cache is only used as a fallback when offline.
 * No manual version bump needed after uploading new files.
 */
const CACHE = 'cable-tray-calc';
const SHELL = [
  './', './index.html', './styles.css', './landing.css', './landing.js', './pwa.js',
  './data.js', './cable-library.js', './user-guide.js', './excel-bank.js', './app.js',
  './manifest.json', './Cable-Data-Bank.xlsx',
  './icons/favicon-64.png', './icons/icon-192.png', './icons/icon-512.png',
  './icons/icon-512-maskable.png', './icons/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))));
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET') return;
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return; // skip chrome-extension etc.
  if (url.origin !== self.location.origin) return;                    // skip external requests

  e.respondWith((async () => {
    try {
      const res = await fetch(req, { cache: 'no-store' });
      if (res && res.ok) {
        const c = await caches.open(CACHE);
        c.put(req, res.clone()).catch(() => {});
      }
      return res;
    } catch (err) {
      const cached = await caches.match(req, { ignoreSearch: true });
      if (cached) return cached;
      if (req.mode === 'navigate') {
        const shell = await caches.match('./index.html');
        if (shell) return shell;
      }
      return new Response('Offline', { status: 503 });
    }
  })());
});
