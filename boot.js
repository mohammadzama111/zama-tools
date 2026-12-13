/* Zama OS - boot */
(function () {
  if (!location.hash || location.hash === '#') location.hash = '#/';
  route();
})();
