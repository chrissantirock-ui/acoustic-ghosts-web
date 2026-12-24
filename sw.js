// __PRECACHE__ and __VERSION__ are filled in by vite.config.ts at build time.
const CACHE = 'ghosts-1b1528c0';
const PRECACHE = ["./assets/GhostAudioEngine-DFus31N3.js","./assets/main-CIMCUVHB.js","./assets/main-CoYCZ-Qv.css","./icons/apple-touch-icon.png","./icons/icon-192.png","./icons/icon-512.png","./icons/maskable-512.png","./index.html","./manifest.webmanifest"];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('ghosts-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

async function networkFirst(request, fallback) {
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch(request);
    if (res.status === 200) await cache.put(request, res.clone());
    return res;
  } catch (err) {
    const hit = (await cache.match(request)) || (fallback && (await cache.match(fallback)));
    if (hit) return hit;
    throw err;
  }
}

self.addEventListener('fetch', e => {
  const { request } = e;
  const url = new URL(request.url);
  // map tiles, fonts and other third parties go straight to the network
  if (request.method !== 'GET' || url.origin !== location.origin || request.headers.has('range')) return;
  const isAudioOrApi = request.destination === 'audio' || /\/api\//.test(url.pathname) || /\.(wav|mp3|m4a|ogg|webm)$/i.test(url.pathname);
  if (isAudioOrApi) e.respondWith(networkFirst(request));
  else if (request.mode === 'navigate') e.respondWith(networkFirst(request, './index.html'));
  else e.respondWith(caches.match(request).then(hit => hit || networkFirst(request)));
});
