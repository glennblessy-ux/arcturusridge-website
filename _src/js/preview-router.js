/* Preview only: every page lives in one document, so links switch between them. */
(function () {
  var SECTIONS = __SECTIONS__, TITLES = __TITLES__, NAVS = __NAVS__, cur = 'home';
  function pages() { return [].slice.call(document.querySelectorAll('.page')); }
  function route() {
    var h = location.hash.slice(1); if (h === 'main') return;
    var key = TITLES[h] ? h : SECTIONS[h] || 'home', t = TITLES[h] ? null : document.getElementById(h);
    if (key !== cur) {
      pages().forEach(function (p) { p.classList.toggle('active', p.dataset.page === key); });
      document.querySelectorAll('[data-nav]').forEach(function (a) { if (a.dataset.nav.split(' ')[0] === NAVS[key]) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      cur = key;
    }
    if (window.AR) window.AR.setMenu(false);
    if (t) t.scrollIntoView(); else window.scrollTo({ top: 0, behavior: 'instant' });
    dispatchEvent(new Event('resize')); dispatchEvent(new Event('scroll'));
  }
  addEventListener('hashchange', route);
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="/"]'); if (!a) return;
    var p = a.getAttribute('href').split('#'), key = p[0] === '/' ? 'home' : p[0].replace(/^\/|\/$/g, '').replace('/', '-');
    e.preventDefault(); location.hash = p[1] || key;
  });
  document.addEventListener('DOMContentLoaded', function () { if (location.hash) route(); });
})();
