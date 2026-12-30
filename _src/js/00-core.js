/* Shared behaviour: reveals, videos, menu, header, tabs, FAQ, on-this-page bar */
(function () {
  var AR = window.AR = {};
  var reduce = AR.reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = AR.$ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = AR.$$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var store = AR.store = {
    get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} },
    del: function (k) { try { sessionStorage.removeItem(k); } catch (e) {} }
  };
  /* sample documents show rupees in India and dollars everywhere else */
  try { AR.inr = /Kolkata|Calcutta/.test(Intl.DateTimeFormat().resolvedOptions().timeZone); } catch (e) {}
  AR.cash = function (t) { return AR.inr ? t : t.replace(/₹/g, '$'); };
  if (!AR.inr) $$('[data-usd]').forEach(function (e) { e.textContent = e.dataset.usd; });
  var hasIO = 'IntersectionObserver' in window;

  /* reveal on scroll, count-up numbers */
  function countUp(el) {
    var to = +el.dataset.count, pre = el.dataset.pre || '', suf = el.dataset.suf || '', t0 = null;
    if (reduce) return;
    requestAnimationFrame(function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / 1300), e = 1 - Math.pow(1 - k, 3);
      el.textContent = pre + Math.round(to * e) + suf;
      if (k < 1) requestAnimationFrame(step);
    });
  }
  var io = hasIO && !reduce ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('on');
      var n = $('[data-count]', e.target);
      if (n && !n.dataset.done) { n.dataset.done = 1; countUp(n); }
      io.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }) : null;
  $$('.cinfo .photo, .band').forEach(function (el) { el.classList.add('rv', 'rv-clip'); });
  $$('.rv').forEach(function (el) {
    if (!io) { el.classList.add('on'); return; }
    if (!/\bd[1-4]\b/.test(el.className) && !el.classList.contains('rv-clip')) {
      var i = [].filter.call(el.parentElement.children, function (c) { return c.classList.contains('rv'); }).indexOf(el);
      if (i > 0) el.style.transitionDelay = Math.min(i, 6) * 0.08 + 's';
    }
    io.observe(el);
  });

  /* Home headline: words rise in one after another */
  $$('.hero .h1.in').forEach(function (h) {
    var i = 0;
    (function walk(node) {
      [].slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 1) return walk(n);
        if (n.nodeType !== 3) return;
        var frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          var w = document.createElement('span'), inner = document.createElement('span');
          w.className = 'w'; inner.textContent = part; inner.style.setProperty('--i', i++);
          w.appendChild(inner); frag.appendChild(w);
        });
        node.replaceChild(frag, n);
      });
    })(h);
    h.classList.remove('in'); h.classList.add('wsplit');
  });

  /* videos play only while on screen, and never when the visitor saves data */
  var saveData = navigator.connection && navigator.connection.saveData;
  if (hasIO && !reduce && !saveData) {
    var vio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target; v.muted = true;
        if (e.isIntersecting && !v.dataset.userPaused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
      });
    }, { threshold: 0.05 });
    $$('video.loop').forEach(function (v) { vio.observe(v); });
  }

  /* mobile menu */
  var menuBtn = $('#menuBtn'), mmenu = $('#mmenu'), outside = $$('main, footer, .arc, .totop');
  var setMenu = AR.setMenu = function (open) {
    document.body.classList.toggle('menu-open', open); document.body.classList.toggle('lock', open);
    menuBtn.setAttribute('aria-expanded', String(open)); menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    outside.forEach(function (el) { el.inert = open; });
  };
  menuBtn.addEventListener('click', function () { setMenu(!document.body.classList.contains('menu-open')); });
  mmenu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setMenu(false); menuBtn.focus(); }
  });

  /* header, progress line, back to top */
  var hd = $('#hd'), top = $('#totop'), prog = $('#prog'), lastY = 0, queued = false;
  function setHdh() { document.documentElement.style.setProperty('--hdh', (hd.classList.contains('hide') ? 0 : hd.offsetHeight) + 'px'); }
  function onScroll() {
    queued = false;
    var y = window.scrollY, max = document.documentElement.scrollHeight - innerHeight;
    hd.classList.toggle('shadow', y > 8); top.classList.toggle('show', y > 900);
    if (!document.body.classList.contains('menu-open')) {
      if (y > 320 && y > lastY + 2) hd.classList.add('hide');
      else if (y < lastY - 2 || y <= 320) hd.classList.remove('hide');
    }
    document.documentElement.classList.toggle('reading', hd.classList.contains('hide'));
    lastY = y;
    prog.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
    spy();
  }
  addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
  document.addEventListener('focusin', function (e) { if (hd.contains(e.target)) hd.classList.remove('hide'); });
  top.addEventListener('click', function () { scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
  if (window.MutationObserver) new MutationObserver(setHdh).observe(hd, { attributes: true, attributeFilter: ['class'] });
  addEventListener('resize', setHdh); setHdh();

  /* "On this page" bar and article contents: highlight the section being read */
  var bars = $$('.onpage, .toc').map(function (bar) {
    return { bar: bar, links: $$('a[href^="#"]', bar).map(function (a) { return [a, document.getElementById(a.getAttribute('href').slice(1))]; }), cur: null };
  });
  function spy() {
    bars.forEach(function (b) {
      if (!b.bar.offsetParent) return;
      var hit = null;
      b.links.forEach(function (l) { if (l[1] && l[1].getBoundingClientRect().top <= innerHeight * 0.3) hit = l[0]; });
      if (hit === b.cur) return;
      b.cur = hit;
      b.links.forEach(function (l) { l[0].classList.toggle('on', l[0] === hit); if (l[0] === hit) l[0].setAttribute('aria-current', 'true'); else l[0].removeAttribute('aria-current'); });
      var sc = $('.op-s', b.bar);
      if (hit && sc) sc.scrollTo({ left: hit.offsetLeft - sc.clientWidth / 2 + hit.offsetWidth / 2, behavior: reduce ? 'auto' : 'smooth' });
    });
  }
  onScroll();
  addEventListener('load', function () { document.documentElement.classList.add('smooth'); });

  /* timeline fill */
  var tl = $('#timeline');
  if (tl) {
    if (!io) tl.classList.add('on');
    else { var tio = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { tl.classList.add('on'); tio.disconnect(); } }, { threshold: 0.3 }); tio.observe(tl); }
  }

  /* playbook tabs */
  var tabs = $$('.pb-tab');
  function sel(t, focus) {
    tabs.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
    if (focus) t.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { sel(t); });
    t.addEventListener('keydown', function (e) {
      var n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (n === undefined) return;
      e.preventDefault(); sel(tabs[(n + tabs.length) % tabs.length], true);
    });
  });

  /* FAQ */
  $$('.qa').forEach(function (q) {
    var b = $('button', q), ans = $('.ans', q);
    ans.inert = true;
    b.addEventListener('click', function () { var o = q.classList.toggle('open'); b.setAttribute('aria-expanded', String(o)); ans.inert = !o; });
  });
})();
