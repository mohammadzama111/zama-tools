/* Zama OS - batch loader: naye auto files yahan jodo (index.html chhota rakhne ke liye).
 Har file sirf ek baar load hoti hai - pehle se tag ho to dobara nahi. */
(function () {
 var BUILD = 'bundle-20261228a'; /* build.py rewrites this from the files ka content hash */
 var files = ['auto-all.js']; /* 28 Dec: 53 alag files ek bundle me - 52 requests kam */
 var tags = '';
 for (var i = 0; i < files.length; i++) {
 var f = files[i];
 if (document.querySelector('script[src="' + f + '"]')) continue;
 if (document.querySelector('script[src$="/' + f + '"]')) continue;
 if (document.querySelector('script[src^="' + f + '?v="]')) continue;
 tags += '<script src="' + f + '?v=' + BUILD + '"><\/script>';
 }
 if (!tags) return;
 if (document.readyState === 'loading') document.write(tags);
 else {
 for (var j = 0; j < files.length; j++) {
 var g = files[j];
 if (document.querySelector('script[src^="' + g + '?v="]')) continue;
 var t = document.createElement('script');
 t.src = g + '?v=' + BUILD;
 document.body.appendChild(t);
 }
 }
})();
