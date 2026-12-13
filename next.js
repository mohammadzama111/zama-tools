/* Zama OS - batch loader: naye auto files yahan jodo (index.html chhota rakhne ke liye).
   Har file sirf ek baar load hoti hai - pehle se tag ho to dobara nahi. */
(function () {
  var BUILD = 'b4c8bc7f';  /* build.py rewrites this from the files ka content hash */
  var files = ['auto2.js', 'auto3.js', 'auto4.js', 'auto5.js', 'auto6.js', 'auto7.js', 'auto8.js', 'auto9.js', 'auto10.js', 'auto11.js', 'auto12.js', 'auto13.js', 'auto14.js', 'auto15.js', 'auto16.js', 'auto17.js', 'auto18.js', 'auto19.js', 'auto20.js', 'auto21.js', 'auto22.js', 'auto23.js', 'auto59.js', 'auto60.js', 'auto61.js', 'auto62.js', 'auto63.js', 'auto64.js', 'auto65.js', 'auto66.js', 'auto67.js', 'auto68.js', 'auto69.js', 'auto70.js', 'auto71.js', 'auto72.js', 'auto73.js', 'auto74.js', 'auto75.js', 'auto76.js', 'auto77.js', 'auto78.js', 'auto79.js', 'auto80.js', 'auto81.js', 'auto82.js', 'auto83.js', 'auto84.js', 'auto85.js', 'auto86.js', 'auto87.js', 'auto88.js', 'auto89.js', 'auto90.js', 'auto91.js', 'auto92.js', 'auto93.js', 'auto94.js', 'auto95.js', 'auto96.js', 'auto97.js', 'auto98.js', 'auto99.js', 'auto100.js', 'auto101.js', 'auto102.js', 'auto103.js', 'auto104.js', 'auto105.js', 'auto106.js', 'auto107.js', 'auto108.js', 'auto109.js', 'auto110.js', 'chains.js'];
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
