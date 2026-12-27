(function () {
  var modo = document.documentElement.dataset.modo || 'app';
  var hero = document.querySelector('.hero');
  var app = document.querySelector('docs-viewer');
  if (modo === 'hero') {
    hero.hidden = false;
  } else {
    app.hidden = false;
  }
})();
