/* Zama OS service worker - page aur saare tools offline chalte hain.
   Naya version = naya cache; purana cache activate par mit jata hai.
   Cache key me poora URL (build stamp ke saath) rakha jata hai, warna purana
   file naye code ke saath chal sakta hai. */
var V = 'zama-v1-20261213c';
var SHELL = ['./', 'index.html', 'manifest.json', 'core.js', 'ui.js', 'os.js', 'rules.js', 'boot.js', 'next.js', 'auto.js', 'icon-192.png'];

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(V).then(function (c) {
    return Promise.all(SHELL.map(function (u) { return c.add(u).catch(function () { }); }));
  }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== location.origin) return;
  // Page (HTML) hamesha network se pehle - warna naya fix purane cache me atak jata hai.
  var isPage = req.mode === 'navigate' || /\.html$/.test(url.pathname) || url.pathname.slice(-1) === '/';
  e.respondWith(caches.open(V).then(function (c) {
    if (isPage) {
      return fetch(req).then(function (res) {
        if (res && res.status === 200 && res.type === 'basic') c.put(req, res.clone());
        return res;
      }).catch(function () { return c.match(req).then(function (hit) { return hit || c.match('index.html'); }); });
    }
    return c.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && res.status === 200 && res.type === 'basic') c.put(req, res.clone());
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    });
  }));
});
