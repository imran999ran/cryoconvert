// ============================================================
// RELEASING AN UPDATE: change this number every time you upload
// changed files. Phones use it to notice that something is new.
const VERSION = '1.0.0';
// ============================================================

// Every file the app needs offline. Add new files here.
const FILES = [
  './',
  'manifest.webmanifest',
  'css/style.css',
  'js/theme.js',
  'js/app.js',
  'js/about.js',
  'js/state.js',
  'js/convert.js',
  'js/units.js',
  'js/fluids.js',
  'js/fluid-data.js',
  'fonts/barlow-semi-condensed-latin-500-normal.woff2',
  'fonts/barlow-semi-condensed-latin-600-normal.woff2',
  'fonts/barlow-semi-condensed-latin-700-normal.woff2',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png',
];

// All your GitHub Pages projects share one address, so the cache name
// includes this project's folder. Other projects' caches are left alone.
const SCOPE = new URL(self.registration.scope).pathname;
const PREFIX = `cryoconvert|${SCOPE}|`;
const CACHE = PREFIX + VERSION;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache =>
    // 'reload' skips the browser's own cache, so old files are never mixed in.
    cache.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('message', event => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
  if (event.data === 'GET_VERSION') event.ports[0].postMessage(VERSION);
});

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  const home = url.pathname === SCOPE || url.pathname === SCOPE + 'index.html';
  event.respondWith(caches.open(CACHE)
    .then(cache => cache.match(home ? SCOPE : url.origin + url.pathname))
    .then(hit => hit || fetch(request)));
});
