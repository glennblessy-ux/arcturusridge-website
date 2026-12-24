(function(){
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var bands = [].slice.call(document.querySelectorAll('.nk-band'));
  /* split statement words for scroll brightening */
  [].slice.call(document.querySelectorAll('.nk-state')).forEach(function(h){
    if (h.dataset.split) return; h.dataset.split = 1;
    var parts = [];
    [].slice.call(h.childNodes).forEach(function(n){
      if (n.nodeType === 3) n.textContent.split(/(\s+)/).forEach(function(t){ if (t) parts.push(/^\s+$/.test(t) ? document.createTextNode(t) : mk(t)); });
      else { var w = mk(''); w.appendChild(n.cloneNode(true)); parts.push(w); }
    });
    h.textContent = ''; parts.forEach(function(p){ h.appendChild(p); });
    function mk(t){ var s = document.createElement('span'); s.className = 'w'; s.textContent = t; return s; }
  });
  function onScroll(){
    var vh = window.innerHeight;
    bands.forEach(function(b){
      var r = b.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var bg = b.querySelector('.nk-bg');
      if (bg && !reduce) bg.style.setProperty('--nkpy', ((r.top + r.height / 2 - vh / 2) * -0.08).toFixed(1) + 'px');
      var ws = b.querySelectorAll('.nk-state .w'); if (!ws.length) return;
      var k = reduce ? 1 : Math.max(0, Math.min(1, (vh * 0.9 - r.top) / (vh * 0.6)));
      for (var i = 0; i < ws.length; i++) {
        var t = Math.max(0, Math.min(1, k * (ws.length + 2) - i));
        ws[i].style.setProperty('--o', (0.22 + 0.78 * t).toFixed(3));
      }
    });
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  window.addEventListener('resize', onScroll);
  window.addEventListener('hashchange', function(){ setTimeout(onScroll, 60); });
  onScroll();

  /* starfield over band photo: slow drifting, twinkling gold and white points */
  bands.forEach(function(b){
    var c = b.querySelector('canvas'); if (!c) return;
    var ctx = c.getContext('2d'), W = 0, H = 0, dpr = Math.min(2, window.devicePixelRatio || 1), stars = [], run = !reduce, vis = false, raf = 0;
    function size(){
      W = b.clientWidth; H = b.clientHeight; c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
      var n = Math.round(W * H / 9000); stars = [];
      for (var i = 0; i < n; i++) stars.push({x:Math.random()*W, y:Math.random()*H*0.72, r:Math.random()*1.3+0.3, p:Math.random()*6.28, s:Math.random()*0.6+0.2, g:Math.random()<0.18});
      draw(0);
    }
    function draw(t){
      ctx.clearRect(0,0,W,H);
      for (var i = 0; i < stars.length; i++){
        var s = stars[i], a = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(s.p + t * 0.0012 * s.s * 2));
        var x = (s.x + t * 0.004 * s.s) % W;
        ctx.globalAlpha = a; ctx.fillStyle = s.g ? '#E6C77A' : '#FFFFFF';
        ctx.beginPath(); ctx.arc(x, s.y, s.r, 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    function loop(t){ draw(t); if (run && vis) raf = requestAnimationFrame(loop); }
    function go(){ cancelAnimationFrame(raf); if (run && vis) raf = requestAnimationFrame(loop); }
    if ('IntersectionObserver' in window) new IntersectionObserver(function(e){ vis = e[0].isIntersecting; go(); }).observe(b);
    var btn = b.querySelector('.nk-pause');
    if (btn) {
      if (reduce) btn.hidden = true;
      btn.addEventListener('click', function(){
        run = !run; btn.setAttribute('aria-pressed', String(!run));
        btn.setAttribute('aria-label', run ? 'Pause star animation' : 'Play star animation');
        btn.innerHTML = run ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>' : '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5l12 7-12 7z"/></svg>';
        go();
      });
    }
    window.addEventListener('resize', size); window.addEventListener('hashchange', function(){ setTimeout(size, 80); });
    size();
  });
})();
