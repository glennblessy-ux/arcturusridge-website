/* Pricing: savings calculator. Healthcare: days in AR. Both can travel to the contact form. */
(function () {
  var AR = window.AR, $ = AR.$;
  // monthly cost per person: min, max, step, starting value
  var CUR = {
    INR: { loc: 'en-IN', r: [20000, 300000, 5000, 35000] }, USD: { loc: 'en-US', r: [1000, 12000, 250, 4500] }, GBP: { loc: 'en-GB', r: [1000, 9000, 250, 3000] },
    EUR: { loc: 'en-IE', r: [1000, 10000, 250, 3500] }, AED: { loc: 'en-AE', r: [3000, 40000, 500, 9000] }, AUD: { loc: 'en-AU', r: [1500, 15000, 250, 6000] }, SGD: { loc: 'en-SG', r: [1500, 15000, 250, 4500] }
  };
  function money(n, c) { return new Intl.NumberFormat(CUR[c].loc, { style: 'currency', currency: c, currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0 }).format(n); }
  function guess() {
    var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    if (/Kolkata|Calcutta/.test(tz)) return 'INR'; if (/Dubai/.test(tz)) return 'AED'; if (/London|Belfast/.test(tz)) return 'GBP';
    if (/Singapore/.test(tz)) return 'SGD'; if (/^Australia/.test(tz)) return 'AUD'; if (/^America/.test(tz)) return 'USD';
    if (/Dublin|Paris|Berlin|Madrid|Rome|Amsterdam|Brussels|Vienna|Lisbon|Helsinki|Athens|Luxembourg/.test(tz)) return 'EUR';
    return 'INR';
  }
  function picker(host, list, start, cb) {
    list.forEach(function (c) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = c; b.setAttribute('aria-pressed', String(c === start));
      b.addEventListener('click', function () { AR.$$('button', host).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); cb(c); });
      host.appendChild(b);
    });
  }
  function fill(el) { el.style.setProperty('--f', ((el.value - el.min) / (el.max - el.min) * 100).toFixed(1) + '%'); }

  if ($('#calc')) (function () {
    var cur = guess(), S = $('#cStaff'), C = $('#cCost'), P = $('#cSave'), sum = '';
    function setCur(c) { var r = CUR[c].r; cur = c; C.min = r[0]; C.max = r[1]; C.step = r[2]; C.value = r[3]; calc(); }
    function calc() {
      var now = S.value * C.value, save = now * P.value / 100;
      $('#oStaff').textContent = S.value; $('#oCost').textContent = money(+C.value, cur); $('#oSave').textContent = P.value + '%';
      $('#rNow').textContent = money(now, cur); $('#rMonth').textContent = money(save, cur); $('#rYear').textContent = money(save * 12, cur);
      $('#cBar').style.width = 100 - P.value + '%'; [S, C, P].forEach(fill);
      sum = 'AP savings estimate: ' + S.value + (S.value === '1' ? ' person' : ' people') + ' at ' + money(+C.value, cur) + ' a month each, ' + P.value + '% reduction, ' + money(save * 12, cur) + ' a year.';
    }
    [S, C, P].forEach(function (el) { el.addEventListener('input', calc); });
    picker($('#cCur'), Object.keys(CUR), cur, setCur); setCur(cur);
    $('#cSend').addEventListener('click', function () { AR.store.set('ar-estimate', sum); });
  })();

  if ($('#dar')) (function () {
    var cur = 'USD', A = $('#dAr'), C = $('#dCh'), T = $('#dTg'), sum = '';
    function num(el) { return +el.value.replace(/[^\d.]/g, '') || 0; }
    function calc() {
      var ar = num(A), day = num(C) * 12 / 365, days = day ? ar / day : 0, tgt = +T.value, gap = ar - tgt * day, ok = day > 0 && ar > 0;
      $('#oTg').textContent = tgt + ' days'; fill(T);
      $('#dDays').textContent = ok ? Math.round(days) + ' days' : 'Add your figures';
      $('#dDay').textContent = ok ? money(day, cur) : '–';
      $('#dGapL').textContent = ok && gap <= 0 ? 'You’re at or below your target' : 'AR above your target';
      $('#dGap').textContent = ok && gap > 0 ? money(gap, cur) : '–';
      var top = Math.max(days, tgt) || 1; $('#dB1').style.width = Math.min(100, days / top * 100) + '%'; $('#dB2').style.width = tgt / top * 100 + '%';
      sum = ok ? 'Days in AR: ' + Math.round(days) + ' (open AR ' + money(ar, cur) + ', monthly charges ' + money(num(C), cur) + '), target ' + tgt + ' days.' : '';
    }
    [A, C].forEach(function (el) {
      el.addEventListener('input', calc);
      el.addEventListener('blur', function () { var n = num(el); el.value = n ? n.toLocaleString(CUR[cur].loc) : ''; });
    });
    T.addEventListener('input', calc);
    picker($('#dCur'), ['USD', 'GBP', 'AED', 'INR'], cur, function (c) { cur = c; calc(); }); calc();
    $('#dSend').addEventListener('click', function () { if (sum) AR.store.set('ar-estimate', sum); });
  })();

  /* a link can say which service the enquiry is about */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-service]'); if (a) AR.store.set('ar-service', a.dataset.service);
  });
})();
