/* Zama OS - batch loader: naye auto files yahan jodo (index.html chhota rakhne ke liye) */
(function () {
  var files = ['auto58.js', 'auto59.js'];
  var tags = '';
  for (var i = 0; i < files.length; i++) tags += '<script src="' + files[i] + '"><\/script>';
  if (document.readyState === 'loading') document.write(tags);
  else {
    var s = document.createElement('script');
    s.src = files[files.length - 1];
    document.body.appendChild(s);
  }
})();
