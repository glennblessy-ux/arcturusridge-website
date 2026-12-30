/* Contact form: service choice, country code, validation, sending */
(function () {
  var AR = window.AR, $ = AR.$, form = $('#form'); if (!form) return;
  var CC = "us|United States|1;in|India|91;gb|United Kingdom|44;ae|United Arab Emirates|971;sg|Singapore|65;au|Australia|61;ca|Canada|1;af|Afghanistan|93;al|Albania|355;dz|Algeria|213;ad|Andorra|376;ao|Angola|244;ar|Argentina|54;am|Armenia|374;at|Austria|43;az|Azerbaijan|994;bs|Bahamas|1;bh|Bahrain|973;bd|Bangladesh|880;bb|Barbados|1;by|Belarus|375;be|Belgium|32;bz|Belize|501;bj|Benin|229;bt|Bhutan|975;bo|Bolivia|591;ba|Bosnia and Herzegovina|387;bw|Botswana|267;br|Brazil|55;bn|Brunei|673;bg|Bulgaria|359;bf|Burkina Faso|226;bi|Burundi|257;kh|Cambodia|855;cm|Cameroon|237;cv|Cape Verde|238;cf|Central African Republic|236;td|Chad|235;cl|Chile|56;cn|China|86;co|Colombia|57;km|Comoros|269;cg|Congo|242;cd|Congo (DRC)|243;cr|Costa Rica|506;ci|Côte d’Ivoire|225;hr|Croatia|385;cu|Cuba|53;cy|Cyprus|357;cz|Czechia|420;dk|Denmark|45;dj|Djibouti|253;dm|Dominica|1;do|Dominican Republic|1;ec|Ecuador|593;eg|Egypt|20;sv|El Salvador|503;gq|Equatorial Guinea|240;er|Eritrea|291;ee|Estonia|372;sz|Eswatini|268;et|Ethiopia|251;fj|Fiji|679;fi|Finland|358;fr|France|33;ga|Gabon|241;gm|Gambia|220;ge|Georgia|995;de|Germany|49;gh|Ghana|233;gr|Greece|30;gd|Grenada|1;gt|Guatemala|502;gn|Guinea|224;gw|Guinea-Bissau|245;gy|Guyana|592;ht|Haiti|509;hn|Honduras|504;hk|Hong Kong|852;hu|Hungary|36;is|Iceland|354;id|Indonesia|62;ir|Iran|98;iq|Iraq|964;ie|Ireland|353;il|Israel|972;it|Italy|39;jm|Jamaica|1;jp|Japan|81;jo|Jordan|962;kz|Kazakhstan|7;ke|Kenya|254;ki|Kiribati|686;kw|Kuwait|965;kg|Kyrgyzstan|996;la|Laos|856;lv|Latvia|371;lb|Lebanon|961;ls|Lesotho|266;lr|Liberia|231;ly|Libya|218;li|Liechtenstein|423;lt|Lithuania|370;lu|Luxembourg|352;mo|Macao|853;mg|Madagascar|261;mw|Malawi|265;my|Malaysia|60;mv|Maldives|960;ml|Mali|223;mt|Malta|356;mh|Marshall Islands|692;mr|Mauritania|222;mu|Mauritius|230;mx|Mexico|52;fm|Micronesia|691;md|Moldova|373;mc|Monaco|377;mn|Mongolia|976;me|Montenegro|382;ma|Morocco|212;mz|Mozambique|258;mm|Myanmar|95;na|Namibia|264;nr|Nauru|674;np|Nepal|977;nl|Netherlands|31;nz|New Zealand|64;ni|Nicaragua|505;ne|Niger|227;ng|Nigeria|234;kp|North Korea|850;mk|North Macedonia|389;no|Norway|47;om|Oman|968;pk|Pakistan|92;pw|Palau|680;ps|Palestine|970;pa|Panama|507;pg|Papua New Guinea|675;py|Paraguay|595;pe|Peru|51;ph|Philippines|63;pl|Poland|48;pt|Portugal|351;pr|Puerto Rico|1;qa|Qatar|974;ro|Romania|40;ru|Russia|7;rw|Rwanda|250;kn|Saint Kitts and Nevis|1;lc|Saint Lucia|1;vc|Saint Vincent and the Grenadines|1;ws|Samoa|685;sm|San Marino|378;st|São Tomé and Príncipe|239;sa|Saudi Arabia|966;sn|Senegal|221;rs|Serbia|381;sc|Seychelles|248;sl|Sierra Leone|232;sk|Slovakia|421;si|Slovenia|386;sb|Solomon Islands|677;so|Somalia|252;za|South Africa|27;kr|South Korea|82;ss|South Sudan|211;es|Spain|34;lk|Sri Lanka|94;sd|Sudan|249;sr|Suriname|597;se|Sweden|46;ch|Switzerland|41;sy|Syria|963;tw|Taiwan|886;tj|Tajikistan|992;tz|Tanzania|255;th|Thailand|66;tl|Timor-Leste|670;tg|Togo|228;to|Tonga|676;tt|Trinidad and Tobago|1;tn|Tunisia|216;tr|Türkiye|90;tm|Turkmenistan|993;tv|Tuvalu|688;ug|Uganda|256;ua|Ukraine|380;uy|Uruguay|598;uz|Uzbekistan|998;vu|Vanuatu|678;va|Vatican City|39;ve|Venezuela|58;vn|Vietnam|84;ye|Yemen|967;zm|Zambia|260;zw|Zimbabwe|263".split(';').map(function (s) { var p = s.split('|'); return { iso: p[0], name: p[1], dial: '+' + p[2] }; });
  var EX = {"us": "(201) 555-0123", "ca": "(506) 234-5678", "in": "98765 43210", "gb": "07400 123456", "ae": "050 123 4567", "sg": "8123 4567", "au": "0412 345 678", "nz": "021 123 4567", "de": "01512 3456789", "fr": "06 12 34 56 78", "it": "312 345 6789", "es": "612 34 56 78", "pt": "912 345 678", "nl": "06 12345678", "be": "0470 12 34 56", "ch": "078 123 45 67", "at": "0664 123456", "ie": "085 012 3456", "se": "070-123 45 67", "no": "406 12 345", "dk": "32 12 34 56", "fi": "041 2345678", "pl": "512 345 678", "cz": "601 123 456", "gr": "691 234 5678", "tr": "0501 234 56 78", "ru": "8 (912) 345-67-89", "ua": "050 123 4567", "il": "050-234-5678", "sa": "051 234 5678", "qa": "3312 3456", "kw": "500 12345", "bh": "3600 1234", "om": "9212 3456", "jo": "07 9012 3456", "lb": "71 123 456", "eg": "0100 123 4567", "za": "071 123 4567", "ng": "0802 123 4567", "ke": "0712 123456", "gh": "023 123 4567", "ma": "0650-123456", "tz": "0621 234 567", "ug": "0712 345678", "et": "091 123 4567", "pk": "0301 2345678", "bd": "01812-345678", "lk": "071 234 5678", "np": "984-1234567", "mv": "771-2345", "my": "012-345 6789", "id": "0812-345-678", "th": "081 234 5678", "vn": "091 234 56 78", "ph": "0905 123 4567", "cn": "131 2345 6789", "hk": "5123 4567", "tw": "0912 345 678", "jp": "090-1234-5678", "kr": "010-2000-0000", "br": "(11) 96123-4567", "mx": "222 123 4567", "ar": "011 15-2345-6789", "cl": "(2) 2123 4567", "co": "321 1234567", "pe": "912 345 678", "ve": "0412-1234567", "kz": "8 (771) 000 9998", "mu": "5251 2345", "fj": "701 2345", "ro": "0712 034 567", "hu": "06 20 123 4567", "bg": "048 123 456", "hr": "092 123 4567", "rs": "060 1234567", "sk": "0912 123 456", "si": "031 234 567", "lt": "(8-612) 34567", "lv": "21 234 567", "ee": "5123 4567", "is": "611 1234", "lu": "628 123 456", "mt": "9696 1234", "cy": "96 123456", "iq": "0791 234 5678", "ir": "0912 345 6789", "af": "070 123 4567", "mm": "09 212 3456", "kh": "091 234 567", "la": "020 23 123 456", "bt": "17 12 34 56", "mn": "8812 3456", "uz": "8 91 234 56 78", "az": "040 123 45 67", "ge": "555 12 34 56", "am": "077 123456"};
  var wrap = $('#formWrap'), err = $('#formErr'), F = form.elements, EMAIL = /^\S+@\S+\.\S+$/;

  // intro, then the three audit steps for each service
  var AP = AR.$$('#cS li p').map(function (p) { return p.textContent; });
  var HC = ['An ageing report by payer and age, with patient details removed. We agree a secure way to share it.', 'Which payers hold the most, which balances are close to a deadline, and what looks worth working first.', 'What to fix first, with a proposal and price if you want our help. There is no obligation.'];
  var COPY = {
    'Accounts payable': ['See what is overdue, what may have been billed twice and which controls are missing. We’ll reply within 24 hours to agree what to review.', AP[0], AP[1], AP[2]],
    'Healthcare AR': ['See where your AR is stuck and what looks worth working first. We’ll reply within 24 hours to agree what to review.', HC[0], HC[1], HC[2]],
    'Both': ['We review your payables and your AR separately, and tell you what to fix first in each. We’ll reply within 24 hours to agree what to look at.', 'For payables, a list of open and recently paid invoices without bank details. For AR, an ageing report without patient details.', 'What is overdue or stuck, what may have been billed twice, and which balances are close to a deadline.', HC[2]]
  };

  /* the form asks about invoices and ERPs, or claims and billing systems */
  function service() { return (form.querySelector('[name=service]:checked') || {}).value || 'Accounts payable'; }
  function setService() {
    var s = service(), hc = s !== 'Accounts payable', ap = s !== 'Healthcare AR';
    $('#volL').textContent = hc && ap ? 'Monthly invoices or claims' : hc ? 'Monthly claim volume' : 'Monthly invoice volume';
    $('#erpW').hidden = !ap; $('#bilW').hidden = !hc;
    var c = COPY[s]; $('#cL').textContent = c[0]; AR.$$('#cS li p').forEach(function (p, i) { p.textContent = c[i + 1]; }); $('#cQ').hidden = !ap;
  }
  AR.$$('[name=service]', form).forEach(function (r) { r.addEventListener('change', setService); });

  /* an estimate made in one of the calculators travels with the request */
  function arrive() {
    var s = AR.store.get('ar-service'), e = [AR.store.get('ar-industry'), AR.store.get('ar-estimate')].filter(Boolean).join(' ');
    if (s === 'healthcare') { F.namedItem('service').value = 'Healthcare AR'; AR.store.del('ar-service'); }
    $('#est').hidden = !e; $('#estT').textContent = e || '';
    setService();
  }
  $('#estX').addEventListener('click', function () { AR.store.del('ar-estimate'); AR.store.del('ar-industry'); arrive(); F.namedItem('fullname').focus(); });
  addEventListener('hashchange', arrive); addEventListener('pageshow', arrive); arrive();

  /* country code picker */
  var btn = $('#ccBtn'), pop = $('#ccPop'), list = $('#ccList'), search = $('#ccSearch'), cur = null, act = -1, shown = [];
  function render(q) {
    q = (q || '').trim().toLowerCase().replace(/^\+/, '');
    shown = q ? CC.filter(function (c) { return c.name.toLowerCase().indexOf(q) > -1 || c.dial.slice(1).indexOf(q) === 0 || c.iso === q; }) : CC;
    list.textContent = '';
    if (!shown.length) { var n = document.createElement('li'); n.className = 'none'; n.textContent = 'No match'; list.appendChild(n); }
    shown.forEach(function (c, i) {
      if (!q && i === 7) { var sp = document.createElement('li'); sp.className = 'sep'; sp.setAttribute('role', 'presentation'); list.appendChild(sp); }
      var li = document.createElement('li'); li.setAttribute('role', 'option'); li.id = 'cc-' + c.iso; li.setAttribute('aria-selected', String(c === cur)); li.dataset.i = i;
      [['ci', c.iso.toUpperCase()], ['cn', c.name], ['cd', c.dial]].forEach(function (p) { var s = document.createElement('span'); s.className = p[0]; s.textContent = p[1]; li.appendChild(s); });
      list.appendChild(li);
    });
    act = -1; search.removeAttribute('aria-activedescendant');
  }
  function hi(i) {
    var items = AR.$$('[role=option]', list); if (!items.length) return;
    act = (i + items.length) % items.length;
    items.forEach(function (el, k) { el.classList.toggle('act', k === act); });
    search.setAttribute('aria-activedescendant', items[act].id); items[act].scrollIntoView({ block: 'nearest' });
  }
  function open() {
    render(''); pop.hidden = false; btn.setAttribute('aria-expanded', 'true'); search.value = ''; search.focus();
    var s = $('[aria-selected=true]', list); if (s) s.scrollIntoView({ block: 'nearest' });
  }
  function close(focus) { pop.hidden = true; btn.setAttribute('aria-expanded', 'false'); if (focus) btn.focus(); }
  function pick(c) {
    cur = c; $('#ccIso').textContent = c.iso.toUpperCase(); $('#ccCode').textContent = c.dial; $('#ccDial').value = c.dial; $('#fPhone').placeholder = EX[c.iso] || 'Phone number';
    btn.setAttribute('aria-label', c.iso.toUpperCase() + ' ' + c.dial + ', country code for ' + c.name); close(false);
  }
  function choose(c) { pick(c); $('#fPhone').focus(); }
  btn.addEventListener('click', function () { if (pop.hidden) open(); else close(true); });
  search.addEventListener('input', function () { render(search.value); if (search.value) hi(0); });
  search.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); hi(act + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); hi(act - 1); }
    else if (e.key === 'Enter') { e.preventDefault(); var c = shown[act < 0 ? 0 : act]; if (c) choose(c); }
    else if (e.key === 'Escape') { e.preventDefault(); close(true); }
  });
  list.addEventListener('click', function (e) { var li = e.target.closest('[role=option]'); if (li) choose(shown[+li.dataset.i]); });
  document.addEventListener('click', function (e) { if (!pop.hidden && !$('#tel').contains(e.target)) close(false); });
  /* start on the visitor's own country where the browser gives it away */
  function home() {
    var tz = '', iso = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    iso = /Kolkata|Calcutta/.test(tz) ? 'in' : /London/.test(tz) ? 'gb' : /Dubai/.test(tz) ? 'ae' : /Singapore/.test(tz) ? 'sg' : /^Australia/.test(tz) ? 'au' : ((navigator.language || '').split('-')[1] || '').toLowerCase();
    return CC.filter(function (c) { return c.iso === iso; })[0] || CC[0];
  }
  pick(home());

  /* validation: errors clear as soon as they are fixed */
  function bad(el, on) { el.classList.toggle('bad', on); if (on) { el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', 'formErr'); } else { el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); } }
  var nm = F.namedItem('fullname'), em = F.namedItem('email');
  function okN() { return !!nm.value.trim(); } function okE() { return EMAIL.test(em.value.trim()); }
  [[nm, okN], [em, okE]].forEach(function (p) {
    p[0].addEventListener('input', function () { if (p[0].classList.contains('bad') && p[1]()) { bad(p[0], false); if (!$('.f.bad', form)) err.textContent = ''; } });
  });
  em.addEventListener('blur', function () { if (em.value.trim() && !okE()) { bad(em, true); err.textContent = 'That email address looks incomplete.'; } });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var miss = []; bad(nm, !okN()); bad(em, !okE());
    if (!okN()) miss.push('your name'); if (!okE()) miss.push('a valid work email');
    if (miss.length) { err.textContent = 'Please add ' + miss.join(' and ') + '.'; (okN() ? em : nm).focus(); return; }
    if (F.namedItem('_honey').value) return;
    err.textContent = '';
    var b = $('button[type=submit]', form), label = b.textContent, s = service(), v = function (k) { return F.namedItem(k).value.trim(); };
    b.disabled = true; b.textContent = 'Sending…';
    var body = {
      _subject: 'New website enquiry: ' + v('fullname') + (v('company') ? ' (' + v('company') + ')' : ''), _replyto: v('email'), _template: 'table', _captcha: 'false',
      'Full name': v('fullname'), 'Work email': v('email'), Company: v('company') || '-', Phone: v('phone') ? v('dial') + ' ' + v('phone') : '-', 'Interested in': s
    };
    body[$('#volL').textContent] = v('volume') || '-';
    if (s !== 'Healthcare AR') body.ERP = v('erp') || '-';
    if (s !== 'Accounts payable') body['Billing system'] = v('billing') || '-';
    var est = $('#estT').textContent; if (est) body['From the website tools'] = est;
    body.Message = v('message') || '-';
    fetch('https://formsubmit.co/ajax/support@arcturusridge.com', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || String(j.success) === 'false') throw new Error(j.message || 'fail'); }); })
      .then(function () {
        AR.store.del('ar-estimate'); AR.store.del('ar-industry'); wrap.classList.add('sent');
        var h = $('.thanks h2', wrap); h.tabIndex = -1; h.focus({ preventScroll: true }); wrap.scrollIntoView({ block: 'center', behavior: AR.reduce ? 'auto' : 'smooth' });
      })
      .catch(function () { err.innerHTML = 'Sorry, that didn’t send. Please email <a href="mailto:support@arcturusridge.com">support@arcturusridge.com</a> or <a href="mailto:care@arcturusridge.com">care@arcturusridge.com</a>, or call <a href="tel:+917806894099">+91 78068 94099</a>.'; })
      .then(function () { b.disabled = false; b.textContent = label; });
  });
  $('#again').addEventListener('click', function () { form.reset(); pick(home()); arrive(); wrap.classList.remove('sent'); nm.focus(); });
})();
