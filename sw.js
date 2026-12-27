/* ==========================================================================
   منصة الري والصرف — Service Worker
   Service Worker — العمل بدون إنترنت بعد أول فتح بالنت
   نسخة irrigation-2026-12-27-v10
   ========================================================================== */
var VERSION = 'irrigation-2026-12-27-v10';
var CACHE = VERSION;
var CACHE_PREFIX = 'irrigation-';

var ASSETS = [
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

var CDN = [];

async function warm() {
  var c = await caches.open(CACHE);
  for (var i = 0; i < ASSETS.length; i++) {
    var u = ASSETS[i];
    try {
      var hit = await c.match(u, { ignoreSearch: true });
      if (hit) continue;
      await c.add(new Request(u, { cache: 'reload' }));
    } catch (e) { /* ملف واحد مش متاح مايوقفش الباقي */ }
  }
  for (var j = 0; j < CDN.length; j++) {
    try {
      if (!(await c.match(CDN[j]))) await c.add(CDN[j]);
    } catch (e) { }
  }
  /* خطوط جوجل: نكاش ملفات الخط نفسها اللي جوه ملف الـCSS */
  for (var k = 0; k < CDN.length; k++) {
    if (CDN[k].indexOf('fonts.googleapis.com') === -1) continue;
    try {
      var cssRes = await c.match(CDN[k]);
      if (!cssRes) continue;
      var cssText = await cssRes.clone().text();
      var urls = cssText.match(/https:\/\/fonts\.gstatic\.com\/[^)\s'"]+/g) || [];
      for (var m = 0; m < urls.length; m++) {
        try { if (!(await c.match(urls[m]))) await c.add(urls[m]); } catch (e2) { }
      }
    } catch (e3) { }
  }
}

self.addEventListener('install', function (e) {
  e.waitUntil((async function () {
    try { await warm(); } catch (e) { }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', function (e) {
  e.waitUntil((async function () {
    var keys = await caches.keys();
    await Promise.all(keys.map(function (k) {
      /* نمسح نسخ الموقع ده القديمة بس — مش كاشات باقي المواقع على نفس الدومين */
      return (k.indexOf(CACHE_PREFIX) === 0 && k !== CACHE) ? caches.delete(k) : Promise.resolve();
    }));
    await self.clients.claim();
    try { await warm(); } catch (e) { }
  })());
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  /* الصفحات: من الشبكة لو فيه نت، ومن الكاش لو مفيش */
  if (req.mode === 'navigate') {
    e.respondWith((async function () {
      try {
        var fresh = await fetch(req);
        if (fresh && fresh.ok) {
          var c1 = await caches.open(CACHE);
          c1.put(new Request('index.html', { cache: 'reload' }), fresh.clone()).catch(function () { });
        }
        return fresh;
      } catch (err) {
        var c2 = await caches.open(CACHE);
        return (await c2.match(req, { ignoreSearch: true })) ||
               (await c2.match('index.html')) ||
               (await c2.match('./')) ||
               new Response('<meta charset="utf-8"><h1 style="font-family:sans-serif;padding:24px">افتح الموقع مرة واحدة والنت شغال الأول.</h1>', { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      }
    })());
    return;
  }

  /* الملفات: من الكاش الأول، والتحديث في الخلفية */
  e.respondWith((async function () {
    var c = await caches.open(CACHE);
    var hit = await c.match(req, { ignoreSearch: true });
    if (hit) {
      fetch(req).then(function (r) {
        if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()).catch(function () { });
      }).catch(function () { });
      return hit;
    }
    try {
      var r2 = await fetch(req);
      if (r2 && (r2.ok || r2.type === 'opaque')) c.put(req, r2.clone()).catch(function () { });
      return r2;
    } catch (err2) {
      var h2 = await c.match(req, { ignoreSearch: true });
      if (h2) return h2;
      return new Response('', { status: 504, statusText: 'offline' });
    }
  })());
});
