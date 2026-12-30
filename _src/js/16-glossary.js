/* Learning: search the glossary. Phones start with eight terms. */
(function () {
  var AR = window.AR, q = AR.$('#glQ'); if (!q) return;
  var list = AR.$('#glL'), rows = AR.$$('div', list), n = AR.$('#glN'), more = document.createElement('button');
  q.closest('.gl-f').hidden = false; list.classList.add('few');
  more.type = 'button'; more.className = 'btn btn-ol gl-more'; more.textContent = 'Show all ' + rows.length + ' terms'; list.after(more);
  // “3-way”, “3 way” and “three-way” are the same search; a term matches from the start of a word
  function norm(t) { return ' ' + t.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
  var text = rows.map(function (r) { return norm((r.dataset.k || '') + ' ' + r.textContent); }), name = rows.map(function (r) { return norm((r.dataset.k || '') + ' ' + AR.$('dt', r).textContent); });
  function all() { list.classList.toggle('few', false); more.hidden = true; }
  more.addEventListener('click', all);
  q.addEventListener('input', function () {
    var s = norm(q.value), c = 0; if (s === ' ') s = ''; if (s) all();
    // an exact abbreviation, such as PO or ERA, shows that term and not every word that starts the same way
    var set = s.length < 6 && name.some(function (t) { return (t + ' ').indexOf(s + ' ') > -1; }) ? name : text;
    rows.forEach(function (r, i) { var ok = !s || set[i].indexOf(s) > -1; r.hidden = !ok; if (ok) c++; });
    n.textContent = s ? (c ? c + (c === 1 ? ' term' : ' terms') : 'No match. Try a shorter word, or ask our team.') : '';
  });
})();
