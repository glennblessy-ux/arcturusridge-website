/* Health check: one question at a time, a report that fills in beside it, then what to fix first */
(function () {
  var AR = window.AR, $ = AR.$, $$ = AR.$$, hq = $('#hq'); if (!hq) return;
  var start = $('#hqStart'), form = $('#hqForm'), nav = $('#hqNav'), step = $('#hqStep'), res = $('#hqRes'), sheet = $('#hqSheet'), list = $('#hqList'), foot = $('#hqFoot');
  var KEY = 'ar-check', set = null, qs = [], at = 0, WORD = { yes: 'In place', part: 'Partly in place', no: 'Needs attention' }, timer;
  hq.classList.add('on'); start.hidden = false;
  function el(t, c, txt) { var e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }
  function val(q) { var i = $('input:checked', q); return i ? i.value : ''; }
  function save() { AR.store.set(KEY, JSON.stringify({ s: set.dataset.set, a: qs.map(val) })); }
  function draw() {
    $$('li', list).forEach(function (li, i) {
      var v = val(qs[i]); li.className = v + (i === at && !res.dataset.on ? ' cur' : '');
      $('small', li).textContent = v ? WORD[v] : '';
    });
    var n = qs.filter(val).length; foot.textContent = n ? n + ' of ' + qs.length + ' answered' : 'Fills in as you answer';
  }
  // keep the question in view when the page above it changes height
  function place(low) { var t = hq.getBoundingClientRect().top; if (t < 60 || (low && t > innerHeight * 0.45)) scrollTo({ top: Math.max(0, scrollY + t - 175), behavior: 'instant' }); }
  function show(i, focus) {
    at = i; delete res.dataset.on; res.hidden = true; form.hidden = false; nav.hidden = false; hq.classList.remove('done');
    qs.forEach(function (q, k) { q.classList.toggle('show', k === i); });
    step.textContent = 'Question ' + (i + 1) + ' of ' + qs.length; draw();
    if (focus) { var f = $('input:checked', qs[i]) || $('input', qs[i]); f.focus({ preventScroll: true }); place(true); }
  }
  function choose(k, fresh) {
    set = $('.hq-set[data-set="' + k + '"]', form); $$('.hq-set', form).forEach(function (s) { s.classList.toggle('show', s === set); });
    qs = $$('.hq-q', set); if (fresh) form.reset();
    list.textContent = ''; qs.forEach(function (q) { var li = el('li'); li.appendChild(el('i')); li.appendChild(el('span', null, q.dataset.t)); li.appendChild(el('small')); list.appendChild(li); });
    start.hidden = true; sheet.hidden = false;
  }
  function link(txt, cls, href, fn) { var a = el(href ? 'a' : 'button', cls, txt); if (href) a.href = href; else a.type = 'button'; if (fn) a.addEventListener('click', fn); return a; }
  function finish(focus) {
    function cost(q) { return q.dataset.w * ({ no: 1, part: 0.6 }[val(q)] || 0); }
    // most costly gap first; equal ones keep the order of the questions
    var fix = qs.filter(cost).sort(function (a, b) { return cost(b) - cost(a) || qs.indexOf(a) - qs.indexOf(b); }), ok = qs.length - fix.length, name = set.dataset.name;
    res.dataset.on = 1; form.hidden = true; nav.hidden = true; res.hidden = false; hq.classList.add('done'); res.textContent = '';
    var h = el('h2', null, fix.length ? ok + ' of ' + qs.length + ' in place. ' + (fix.length === 1 ? 'Fix this one next.' : 'Start with ' + (fix.length > 3 ? 'these three.' : 'these.')) : 'All eight are in place.'); h.tabIndex = -1; res.appendChild(h);
    if (!fix.length) res.appendChild(el('p', 'hq-lead', 'That is a well-run process. If the work behind it takes more hours than you’d like, that is worth a conversation.'));
    function items(arr, from) { var ol = el('ol', 'hq-fl'); ol.start = from; ol.style.counterReset = 'n ' + (from - 1); arr.forEach(function (q) { var li = el('li'), c = $('.hq-fix', q).cloneNode(true); li.appendChild(c); ol.appendChild(li); }); return ol; }
    if (fix.length) res.appendChild(items(fix.slice(0, 3), 1));
    if (fix.length > 3) { var d = el('details', 'hq-more'), s = el('summary', null, 'Then these ' + (fix.length - 3)); d.appendChild(s); d.appendChild(items(fix.slice(3), 4)); res.appendChild(d); }
    var act = el('div', 'hq-act');
    act.appendChild(link('Send this with my audit request', 'btn btn-n', '/contact/', function () {
      AR.store.set('ar-estimate', 'Health check, ' + name + ': ' + ok + ' of ' + qs.length + ' in place.' + (fix.length ? ' To fix: ' + fix.map(function (q) { return q.dataset.t + (val(q) === 'part' ? ' (partly)' : ''); }).join(', ') + '.' : ''));
      if (set.dataset.set === 'ar') AR.store.set('ar-service', 'healthcare');
    }));
    act.appendChild(link('Print or save as PDF', 'btn btn-ol', null, function () { $$('details', res).forEach(function (d) { d.open = true; }); print(); }));
    res.appendChild(act);
    var p = el('p', 'hq-again'); p.appendChild(link('Change my answers', '', null, function () { show(0, true); })); p.appendChild(link('Start again', '', null, reset)); res.appendChild(p);
    res.appendChild(el('p', 'hq-note', 'This is a quick self-check based on your own answers. It isn’t an audit opinion.'));
    draw(); if (focus) { h.focus({ preventScroll: true }); place(false); }
  }
  function reset() { AR.store.del(KEY); form.reset(); res.hidden = true; delete res.dataset.on; nav.hidden = true; sheet.hidden = true; form.hidden = true; start.hidden = false; hq.classList.remove('done'); $('button', start).focus(); }
  $$('button', start).forEach(function (b) { b.addEventListener('click', function () { choose(b.dataset.set, true); show(0, true); }); });
  function next() { clearTimeout(timer); save(); if (at < qs.length - 1) show(at + 1, true); else finish(true); }
  // a click or Enter moves on; the arrow keys only move between the answers
  form.addEventListener('change', function () { save(); draw(); });
  form.addEventListener('click', function (e) { if (e.target.name && e.detail > 0) { clearTimeout(timer); timer = setTimeout(next, AR.reduce ? 0 : 320); } });
  form.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.name) { e.preventDefault(); e.target.checked = true; next(); } });
  $('#hqBack').addEventListener('click', function () { clearTimeout(timer); if (at) show(at - 1, true); else reset(); });
  form.hidden = true;
  // coming back to the page keeps the answers
  try {
    var old = JSON.parse(AR.store.get(KEY));
    if (old) { choose(old.s); old.a.forEach(function (v, i) { if (v) $('input[value="' + v + '"]', qs[i]).checked = true; }); var n = old.a.indexOf(''); if (n < 0) finish(); else show(n); }
  } catch (e) {}
})();
