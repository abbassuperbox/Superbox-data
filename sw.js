// يفتح التطبيق من آخر نسخة محفوظة عند انقطاع أو ضعف الاتصال
const CACHE = 'superbox-shell-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== location.origin || !url.pathname.endsWith('/app.html')) return;
  const key = url.origin + url.pathname;
  event.respondWith(caches.open(CACHE).then(cache => cache.match(key).then(saved => {
    const network = fetch(event.request).then(response => {
      if (response.ok) cache.put(key, response.clone());
      return response;
    });
    if (!saved) return network;
    const slow = new Promise(resolve => setTimeout(() => resolve(saved), 5000));
    return Promise.race([network.then(r => r.ok ? r : saved), slow]).catch(() => saved);
  })));
});
