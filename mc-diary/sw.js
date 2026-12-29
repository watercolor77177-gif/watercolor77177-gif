// MC 다이어리 — offline cache (only touches caches named mc-diary-*)
const V = 'mc-diary-v1.1';
const ASSETS = ["./", "index.html", "manifest.webmanifest", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-64.png", "fonts/CormorantLF-300.woff2", "fonts/CormorantLF-300i.woff2", "fonts/CormorantLF-400.woff2", "fonts/CormorantLF-500.woff2", "fonts/Pretendard-Light.woff2", "fonts/Pretendard-Medium.woff2", "fonts/Pretendard-Regular.woff2"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('mc-diary-') && k !== V).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(r, { ignoreSearch: true, cacheName: V }).then(hit => hit || fetch(r).then(res => {
      if (res && res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); }
      return res;
    }).catch(() => r.mode === 'navigate' ? caches.match('index.html', { cacheName: V }) : Response.error()))
  );
});
