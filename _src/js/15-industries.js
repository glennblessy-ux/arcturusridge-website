/* Industries: the tiles switch one panel. Without JavaScript every industry is listed. */
(function () {
  var AR = window.AR, box = AR.$('#indP'); if (!box) return;
  var links = AR.$$('.ixgrid a'), all = AR.$$('.ind', box);
  function show(id, move) {
    var hit = all.filter(function (p) { return p.id === id; })[0]; if (!hit) return;
    all.forEach(function (p) { p.hidden = p !== hit; });
    links.forEach(function (a) { if (a.getAttribute('href').split('#')[1] === id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    // keep the tiles in view, so the next industry is one click away
    if (move && (box.getBoundingClientRect().top > innerHeight * 0.6 || box.getBoundingClientRect().top < 0)) scrollTo({ top: scrollY + AR.$('.ixgrid').getBoundingClientRect().top - 96, behavior: AR.reduce ? 'auto' : 'smooth' });
  }
  box.classList.add('one'); show(all[0].id);
  links.forEach(function (a) { a.addEventListener('click', function (e) { var id = a.getAttribute('href').split('#')[1]; e.preventDefault(); history.replaceState(null, '', '#' + id); show(id, true); AR.$('h2', document.getElementById(id)).focus({ preventScroll: true }); }); });
  // the industry travels with the request
  all.forEach(function (p) { AR.$$('a[href$="contact/"], a[href="#contact"]', p).forEach(function (a) { a.addEventListener('click', function () { AR.store.set('ar-industry', 'Industry: ' + AR.$('h2', p).textContent + '.'); }); }); });
  function hash() { show(location.hash.slice(1), true); }
  addEventListener('hashchange', hash); hash();
})();
