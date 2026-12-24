// Lets the site open without a connection. Radio streams and song names never go through here.
const BOX = 'eteris-1';
addEventListener('install', () => skipWaiting());
addEventListener('activate', (e) => e.waitUntil(clients.claim()));
addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(registration.scope)) return;
  const save = async (res) => { if (res.ok) (await caches.open(BOX)).put(e.request, res.clone()); return res; };
  e.respondWith(u.pathname.includes('/_astro/')
    ? caches.match(e.request).then((hit) => hit ?? fetch(e.request).then(save))
    : fetch(e.request).then(save).catch(async () => (await caches.match(e.request)) ?? Response.error()));
});
