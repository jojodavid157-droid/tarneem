// الشبكة الأول، ومن غير نت يفتح آخر نسخة اتحفظت
const CACHE = 'rhythm-net-first-2';
const PAGE = new URL('index.html', self.location).href;
const HOME = new URL('./', self.location).pathname;
const LIB = 'https://cdn.jsdelivr.net/npm/lamejs@1.2.1/lame.min.js';
const FILES = [PAGE, 'manifest.json', 'icon-192.png', 'icon-512.png', LIB];

async function save(cache, key, req) {
  const res = await fetch(req, { cache: 'no-cache' });
  if (res.status === 200) await cache.put(key, res.clone()).catch(() => {});
  return res;
}

self.addEventListener('install', e => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await Promise.all(FILES.map(f => save(cache, f, f).catch(() => {})));
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  await caches.delete('rhythm-net-first-1');
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (req.url !== LIB && url.origin !== location.origin) return;
  // الرابط بـ / أو index.html أو ?v=2 كلهم نسخة واحدة
  const isPage = url.pathname === HOME || url.pathname === HOME + 'index.html';
  const key = isPage ? PAGE : req;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      return await save(cache, key, req);
    } catch (err) {
      return (await cache.match(key)) || Response.error();
    }
  })());
});
