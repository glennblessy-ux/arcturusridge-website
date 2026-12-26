/* Learning: search the glossary. Phones start with eight terms. */
(function () {
  var AR = window.AR, q = AR.$('#glQ'); if (!q) return;
  var list = AR.$('#glL'), rows = AR.$$('div', list), n = AR.$('#glN'), more = document.createElement('button');
  q.closest('.gl-f').hidden = false; list.classList.add('few');
  more.type = 'button'; more.className = 'btn btn-ol gl-more'; more.textContent = 'Show all ' + rows.length + ' terms'; list.after(more);
  function all() { list.classList.toggle('few', false); more.hidden = true; }
  more.addEventListener('click', all);
  q.addEventListener('input', function () {
    var s = q.value.trim().toLowerCase(), c = 0; if (s) all();
    rows.forEach(function (r) { var ok = !s || r.textContent.toLowerCase().indexOf(s) > -1; r.hidden = !ok; if (ok) c++; });
    n.textContent = s ? (c ? c + (c === 1 ? ' term' : ' terms') : 'No match. Try a shorter word, or ask our team.') : '';
  });
})();
