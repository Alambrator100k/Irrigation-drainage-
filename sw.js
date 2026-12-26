/* ==========================================================================
   منصة الري والصرف — Service Worker (العمل بدون إنترنت)
   غيّر VERSION مع كل نشر عشان الملفات الجديدة تتحمّل والكاش القديم يتمسح.
   ========================================================================== */
var VERSION = 'irr-2026-12-22-v6';
var CACHE = 'irrigation-' + VERSION;

var PRECACHE = [
  './',
  './index.html',
  './style.css',
  './content1.js',
  './content2.js',
  './content3.js',
  './content4.js',
  './content5.js',
  './content6.js',
  './finalquiz.js',
  './data.js',
  './app.js',
  './i18n.js',
  './i18n-en.js'
];

self.addEventListener('install', function (e) {
  e.waitUntil((async function () {
    var c = await caches.open(CACHE);
    await c.addAll(PRECACHE.map(function (u) { return new Request(u, { cache: 'reload' }); }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', function (e) {
  e.waitUntil((async function () {
    var keys = await caches.keys();
    await Promise.all(keys.map(function (k) {
      return k === CACHE ? Promise.resolve() : caches.delete(k);
    }));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    e.respondWith((async function () {
      try {
        var fresh = await fetch(req);
        var c1 = await caches.open(CACHE);
        c1.put('./index.html', fresh.clone());
        return fresh;
      } catch (err) {
        var c2 = await caches.open(CACHE);
        return (await c2.match('./index.html')) || (await c2.match('./')) || Response.error();
      }
    })());
    return;
  }

  e.respondWith((async function () {
    var c = await caches.open(CACHE);
    var hit = await c.match(req, { ignoreSearch: true });
    if (hit) {
      fetch(req).then(function (r) { if (r && r.ok) c.put(req, r.clone()); }).catch(function () {});
      return hit;
    }
    try {
      var r2 = await fetch(req);
      if (r2 && r2.ok) c.put(req, r2.clone());
      return r2;
    } catch (err2) {
      return new Response('', { status: 504, statusText: 'offline' });
    }
  })());
});
