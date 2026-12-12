/* Zama OS - batch loader: naye auto files yahan jodo (index.html chhota rakhne ke liye).
   Har file sirf ek baar load hoti hai - pehle se tag ho to dobara nahi. */
(function () {
  var files = ['auto59.js', 'auto60.js', 'auto61.js', 'auto62.js', 'auto63.js', 'auto64.js', 'auto65.js', 'auto66.js', 'auto67.js', 'auto68.js', 'auto69.js', 'auto70.js', 'auto71.js', 'auto72.js', 'auto73.js', 'auto74.js', 'auto75.js', 'auto76.js'];
  var tags = '';
  for (var i = 0; i < files.length; i++) {
    var f = files[i];
    if (document.querySelector('script[src="' + f + '"]')) continue;
    if (document.querySelector('script[src$="/' + f + '"]')) continue;
    tags += '<script src="' + f + '"><\/script>';
  }
  if (!tags) return;
  if (document.readyState === 'loading') document.write(tags);
  else {
    var s = document.createElement('script');
    s.src = files[files.length - 1];
    document.body.appendChild(s);
  }
})();
