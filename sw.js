/* Hält nur die App-Dateien offline bereit (nie Nutzerdaten); holt immer zuerst die aktuelle Version. */
const CACHE = 'laufjahr-v21';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('laufjahr-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL(self.registration.scope).pathname) || u.searchParams.has('check')) return;
  e.respondWith(fetch(e.request.url, { cache: e.request.cache === 'reload' ? 'reload' : 'no-cache', credentials: 'same-origin' }).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
