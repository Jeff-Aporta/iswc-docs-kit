(function () {
  var q = new URLSearchParams(location.search);
  var tiene = q.has('conn') || q.has('spec') || q.has('api');
  document.documentElement.dataset.modo = tiene ? 'app' : 'hero';
})();
