/* Zama OS service worker - page aur saare tools offline chalte hain.
   Naya version = naya cache; purana cache activate par mit jata hai.
   Cache key me poora URL (build stamp ke saath) rakha jata hai, warna purana
   file naye code ke saath chal sakta hai.

   2026-12-13: next.js ko index.html har baar naye ?t= ke saath maangta hai,
   isliye wo kabhi cache nahi hota tha aur offline 480 tools gayab ho jate the.
   Ab next.js ek hi stable key par rakha jata hai, aur install par uske saare
   batch files (?v=BUILD) pehle se cache ho jate hain - ek hi visit me poora
   offline copy ban jata hai. */
var V = 'zama-v14-20261227a';
var SHELL = ['index.html', 'manifest.json', 'ui.js', 'chains.js', 'next.js', 'icon-192.png', 'fuse.min.js'];  /* 512 sirf install icon ke liye hai, precache me nahi */

function packUrls(text) {
  var m = /BUILD\s*=\s*'([^']+)'/.exec(text || '');
  var b = m ? m[1] : '';
  var l = /files\s*=\s*\[([\s\S]*?)\]/.exec(text || '');
  var out = [];
  if (l) {
    l[1].split(',').forEach(function (f) {
      f = f.replace(/["'\s]/g, '');
      if (f) out.push(f + (b ? '?v=' + b : ''));
    });
  }
  return out;
}

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(V).then(function (c) {
    return Promise.all(SHELL.map(function (u) { return c.add(u).catch(function () { }); }))
      .then(function () {
        return fetch('next.js', { cache: 'no-store' }).then(function (r) { return r.text(); })
          .then(function (t) {
            var urls = packUrls(t);
            /* key me ?v= nahi - warna wahi file do naam se cache hoti hai (chains.js + chains.js?v=) */
            return Promise.all(urls.map(function (u) {
              return fetch(u, { cache: 'reload' }).then(function (res) {
                if (!res || res.status !== 200) return;
                var clean = new URL(u, self.location.href);
                return c.put(clean.origin + clean.pathname, res);
              }).catch(function () { });
            }));
          }).catch(function () { });
      });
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
  /* stable key: next.js, ui.js, chains.js - inke ?v= badalte rehte hain, isliye
     cache me ek hi entry rakhi jati hai, warna purana file naye code ko dhak deta hai */
  var stable = /\.js$/.test(url.pathname);   /* har script: network pehle, cache fallback */
  var key = stable ? (url.origin + url.pathname) : req;
  e.respondWith(caches.open(V).then(function (c) {
    return c.match(key).then(function (hit) {
      /* loader aur shared files: network pehle, cache fallback - warna purana
         next.js/ui.js/chains.js naye code ko dhak deta hai (aaj yahi hua) */
      if (stable) {
        /* cache:'reload' - warna browser ka 10 minute wala HTTP cache purana script
           laut deta hai aur SW ka network-first bekaar ho jata hai */
        return fetch(req, { cache: 'reload' }).then(function (res) {
          if (res && res.status === 200 && res.type === 'basic') c.put(key, res.clone());
          return res;
        }).catch(function () { return hit; });
      }
      var net = fetch(req).then(function (res) {
        if (res && res.status === 200 && res.type === 'basic') c.put(key, res.clone());
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    });
  }));
});
