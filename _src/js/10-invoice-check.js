/* Home: interactive invoice check */
(function () {
  var AR = window.AR, desk = AR.$('#desk'); if (!desk) return;
  var NA = 'Not shown', ON_ORDER = ['Unit price', '₹120.00', NA, '₹120.00'], AMOUNT = ['Amount', '₹60,000', NA, '₹60,000'], QTY = ['Quantity', '500', '500', '500'];
  var INV = ['Invoice no.', 'In your ERP', 'Not seen before', 'INV-20418'], BANK = ['Bank account', 'In your vendor master', 'Ends 4402', 'Ends 4402'];
  // rows: [label, order, receipt, invoice]; erp: [label, where, on file, invoice]; bad: labels that fail
  var CASES = {
    clean: { rows: [QTY, ON_ORDER, AMOUNT], erp: [INV, BANK], bad: [], title: 'Matched on every line',
      steps: ['The invoice is coded and posted in your ERP.', 'It goes to your approver with the order and receipt attached.', 'It joins the next payment run once you release it.'], you: 'One verified invoice, ready to approve.' },
    price: { rows: [QTY, ['Unit price', '₹120.00', NA, '₹128.00'], ['Amount', '₹60,000', NA, '₹64,000']], erp: [INV, BANK], bad: ['Unit price', 'Amount'], title: '₹4,000 more than agreed',
      steps: ['The invoice is blocked for payment and the ₹8 difference is logged.', 'We ask your buyer whether the new price was approved.', 'If it wasn’t, we get a credit note for ₹4,000 from the supplier.'], you: 'One corrected invoice, with the reason on file.' },
    short: { rows: [['Quantity', '500', '470', '500'], ON_ORDER, AMOUNT], erp: [INV, BANK], bad: ['Quantity'], title: '30 units billed but not received',
      steps: ['The invoice is held against the goods receipt.', 'We check with your warehouse whether the last 30 are still on the way.', 'If they aren’t, we get a credit note for ₹3,600 from the supplier.'], you: 'An invoice for what actually arrived.' },
    dup: { rows: [QTY, ON_ORDER, AMOUNT], erp: [['Invoice no.', 'In your ERP', 'INV-20418, already paid', 'INV 20418'], BANK], bad: ['Invoice no.'], title: '₹60,000 about to be paid twice',
      steps: ['The missing dash doesn’t hide it: supplier, amount and order all match a paid invoice.', 'The second copy is rejected before it is posted.', 'We tell the supplier, with the date of the first payment.'], you: 'Nothing to approve, and a note in the audit trail.' },
    bank: { rows: [QTY, ON_ORDER, AMOUNT], erp: [INV, ['Bank account', 'In your vendor master', 'Ends 4402', 'Ends 7731']], bad: ['Bank account'], title: 'The bank account has changed',
      steps: ['Payment stops. The account in your vendor master stays as it is.', 'We call the supplier on a number we verified independently, never the one on the invoice.', 'Any real change needs a second person’s approval before money moves.'], you: 'A confirmed account, or a fraud attempt stopped.' }
  };
  var btns = AR.$$('.desk-pick button', desk), timers = [], st = AR.$('#deskSt'), panel = AR.$('#deskV');
  function cell(tag, text, cls) { var c = document.createElement(tag); if (cls) c.className = cls; c.textContent = AR.cash(text); return c; }
  function row(r, erp) {
    var tr = document.createElement('tr'), th = cell('th', r[0]); th.scope = 'row'; tr.appendChild(th);
    if (erp) {
      var td = document.createElement('td'), s = cell('small', r[1]); td.colSpan = 2; td.appendChild(s); td.appendChild(document.createTextNode(r[2]));
      tr.appendChild(td);
    } else { tr.appendChild(cell('td', r[1])); tr.appendChild(cell('td', r[2], r[2] === NA ? 'na' : '')); }
    tr.appendChild(cell('td', r[3])); tr.dataset.l = r[0];
    return tr;
  }
  function show(key, instant) {
    var c = CASES[key]; timers.forEach(clearTimeout); timers = [];
    btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.k === key)); });
    var trs = [];
    [['#deskRows', c.rows, false], ['#deskErp', c.erp, true]].forEach(function (g) {
      var body = AR.$(g[0]); body.textContent = '';
      g[1].forEach(function (r) { var tr = row(r, g[2]); body.appendChild(tr); trs.push(tr); });
    });
    function mark(tr) { tr.className = c.bad.indexOf(tr.dataset.l) > -1 ? 'bad' : 'ok'; }
    function verdict() {
      st.textContent = c.bad.length ? 'On hold' : 'Cleared'; st.className = 'desk-st ' + (c.bad.length ? 'hold' : 'clear');
      AR.$('#deskT').textContent = AR.cash(c.title); AR.$('#deskY').textContent = c.you;
      var ol = AR.$('#deskS'); ol.textContent = ''; c.steps.forEach(function (s) { ol.appendChild(cell('li', s)); });
      panel.classList.remove('wait');
    }
    if (instant || AR.reduce) { trs.forEach(mark); verdict(); return; }
    panel.classList.add('wait');
    trs.forEach(function (tr, i) { timers.push(setTimeout(function () { mark(tr); }, 90 + i * 110)); });
    timers.push(setTimeout(verdict, 90 + trs.length * 110));
  }
  btns.forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.k); }); });
  show('price', true);
})();
