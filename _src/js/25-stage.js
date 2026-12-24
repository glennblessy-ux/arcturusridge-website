/* 3D stages: the page shows a still picture first. The 3D file loads later, only when a stage is close,
   and never for visitors who ask for less motion or save data. */
(function () {
  var AR = window.AR, all = AR.$$('[data-stage]'), sd = navigator.connection && navigator.connection.saveData, loading;
  if (!all.length || AR.reduce || sd || !('IntersectionObserver' in window) || !('ResizeObserver' in window) || !window.WebGL2RenderingContext) { all.forEach(tidy); return; }
  /* no live scene: show the finished picture instead */
  function tidy(s) { var a = s.querySelector('source'), i = s.querySelector('img'); if (a && i) i.srcset = a.srcset; }
  function load() {
    return loading || (loading = new Promise(function (ok, no) {
      var s = document.createElement('script');
      s.src = '/assets/scene.js?v=__SCENE__'; s.onload = ok; s.onerror = no;
      document.head.appendChild(s);
    }));
  }
  function start() {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        load().then(function () { window.ARStage.mount(e.target); }, function () { tidy(e.target); });
      });
    }, { rootMargin: '300px' });
    all.forEach(function (s) { io.observe(s); });
  }
  function idle() { if (window.requestIdleCallback) requestIdleCallback(start, { timeout: 1500 }); else setTimeout(start, 200); }
  if (document.readyState === 'complete') idle(); else addEventListener('load', idle);
})();
