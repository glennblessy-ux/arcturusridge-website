
(function(){
  var $=function(i){return document.getElementById(i)};
  var arc=$('arc'),btn=$('arcBtn'),bub=$('arcBub'),panel=$('arcPanel'),log=$('arcLog'),chips=$('arcChips'),form=$('arcForm'),inp=$('arcIn'),dot=$('arcDot'),img=btn.querySelector('img');
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ss={get:function(k){try{return sessionStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{sessionStorage.setItem(k,v)}catch(e){}}};
  /* knowledge: [pattern, answer, link, label] */
  var KB=[
    [/(health ?check|self.?check|assess|leak|weak spot|where.*start)/,'Take the 2-minute health check. It lists what to fix first in your payables or healthcare AR.','/health-check/','Start the check'],
    [/(where.*(based|located|you|office|team)|location|offshore|india|time ?zone)/,'Our team is based in Tirunelveli, Tamil Nadu, India. Shifts are aligned to your hours: IST, GMT, EST or PST.','/about/','About us'],
    [/(hipaa|\bbaa\b|\bphi\b|patient (data|info))/,'We handle patient information only under a signed agreement, including a business associate agreement where HIPAA applies. We also agree with you which payers allow offshore work.','/healthcare/#hc-data','Patient data'],
    [/(soc ?[12]|iso ?\d|certif.*(security|compan|firm)|are you certified)/,'I can’t confirm certifications here. Please ask our team, and they’ll tell you exactly what is in place.','/contact/','Ask the team'],
    [/(your (clients|customers)|who.*(clients|customers)|case stud|testimonial|references?\b)/,'We don’t publish client names. Members of our team have run AP at large companies before joining us. Our team can talk you through relevant experience.','/contact/','Ask the team'],
    [/(accura|error rate|mistake|quality|\bslas?\b|\bkpis?\b)/,'Our target is 99.8% or better on data and coding accuracy, checked by a second person. All service levels are on the Pricing page.','/pricing/#slas','See the SLAs'],
    [/(\bsav(e|es|ing|ings)\b|calculat|\broi\b|reduce cost)/,'It depends on your team’s cost and volumes. The calculator shows what a reduction would be worth, and your quote will use our actual rate.','/pricing/#savings','Open the calculator'],
    [/(other client|exclusive|dedicated|share.*(fte|team))/,'No. Every FTE assigned to you works 100% on your account, follows your SOPs and joins your stand-ups on Slack or Teams.','/about/#faq','See all FAQs'],
    [/(control|approv|release|custody|hold.*(fund|money)|bank portal)/,'You keep full control. We prepare, match and validate every payment batch — your leadership releases payments from your own bank portal.','/about/#faq','Read more'],
    [/(secur|safe|privacy|nda|vpn|vdi|data)/,'Specialists sign binding NDAs, work from secure, monitored workstations and connect only through encrypted VPN or VDI with role-based access.','/about/#faq','Security FAQ'],
    [/(go live|golive|how (long|quick|fast)|onboard time|start|transition)/,'Most engagements go live in 2 to 4 weeks: we map your SOPs, set up secure access and run parallel processing before full handover.','/how-it-works/','See the process'],
    [/(leave|resign|sick|holiday|backup|cover)/,'Your operations never pause — every engagement includes cross-trained shadow resources at no extra cost.','/about/#faq','See all FAQs'],
    [/(scale|grow|seasonal|more people|add fte|ramp)/,'Yes. Add FTEs for seasonal peaks, acquisitions or growth with just a few weeks’ notice.','/pricing/','See pricing'],
    [/(per.?invoice|per.?fte|price|pricing|cost|\bfees?\b|\brates?\b|charge|how much|plan)/,'We charge one flat monthly rate per dedicated FTE — no per-invoice surcharges for exceptions or reconciliations.','/pricing/','View pricing'],
    [/(vendor|supplier|onboard|master|kyc|bank detail|fraud|ghost)/,'We verify every supplier in 5 stages — tax checks, duplicate screening, call-back bank verification and maker-checker approval.','/how-it-works/#vendor-master','Vendor master process'],
    [/(playbook|sop|ageing|aging|accrual|reconcil|month.?end|close)/,'Our specialists follow documented SOPs for AP ageing, period-end accruals and vendor & bank reconciliations.','/how-it-works/#playbook','View the playbook'],
    [/(denial|denied|appeal|reason code)/,'We find the cause, correct and resubmit what can be fixed, and prepare appeals for you to approve. You can try six common denial codes on the Healthcare page.','/healthcare/#hc-denials','Try the denial desk'],
    [/(health|hospital|medical|clinic|claim|denial|patient|payer|revenue cycle|rcm|\bar\b|receivable)/,'For healthcare providers and billing companies we run AR follow-up: insurance follow-up, old AR clean-up, patient calls and credit balance audits.','/healthcare/','Healthcare AR services'],
    [/(automotive|bank|capital|travel|expense|insur|manufactur|retail|telecom|industr)/,'We serve 8 industries, each with its own AP playbook.','/industries/','Explore industries'],
    [/(erp|sap|s\/?4|hana|oracle|netsuite|dynamics|ifs|quickbooks|tally|coupa|ariba|concur|mainframe|tlm|system|software|integrat)/,'No new software needed — we work inside your existing ERP, including SAP S/4HANA, Ariba, Concur, Oracle NetSuite, Microsoft Dynamics, IFS, QuickBooks and Tally Prime.','/how-it-works/#coverage','What we cover'],
    [/(\bai\b|ocr|automat|touchless|extract)/,'AI reads and extracts every invoice; your dedicated specialist reviews anything the AI isn’t sure about.','/how-it-works/','How it works'],
    [/(about us|who are you|vision|mission|experience|company|background)/,'Our team has run AP and P2P operations at global enterprises. Here’s our story, vision and mission.','/about/','About us'],
    [/(faq|question)/,'Here are the questions clients ask most.','/about/#faq','Open FAQs'],
    [/(blog|insight|article|read|guide)/,'Our Insights section has practical articles on AP and compliance.','/insights/','Read Insights'],
    [/(contact|call|phone|email|mail|talk|audit|quote|demo|meet|book|consult)/,'Happy to connect you — the form takes under a minute and we reply within 24 hours. You can also email support@arcturusridge.com or care@arcturusridge.com, or call +91 78068 94099.','/contact/','Contact us'],
    [/^(hi|hello|hey|namaste|good (morning|afternoon|evening))\b/,'Hello! I can answer quick questions about our AP services or take you anywhere on the site.',null,null],
    [/^(thank|thanks|great|cool|ok|okay)\b/,'You’re welcome! Anything else I can help with?',null,null]];
  var CHIPS={home:['How does it work?','What does it cost?','Which ERPs do you support?','Is our data secure?'],
    'how-it-works':['Vendor master process','How fast can we go live?','View the playbook','What does it cost?'],
    pricing:['Open the calculator','Per-FTE vs per-invoice?','Can we scale up?','Book a consultation'],
    industries:['Retail','Manufacturing','Healthcare','Talk to the team'],
    healthcare:['Patient follow-up','Old AR clean-up','Talk to the team'],
    about:['Is our data secure?','Do we keep control of payments?','Contact the team'],
    contact:['How fast can we go live?','What does it cost?']};
  function page(){var p=document.querySelector('.page.active');return p?p.dataset.page:'home'}
  function el(t,c,txt){var e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e}
  function scroll(){log.scrollTop=log.scrollHeight}
  function add(who,text,link,label){var m=el('div','arc-m '+who);m.appendChild(el('span',null,text));if(link){m.appendChild(el('br'));var a=el('a','go',label+' →');a.href=link;m.appendChild(a)}log.appendChild(m);scroll()}
  function reply(text,link,label){var t=el('div','arc-m bot arc-typing');t.innerHTML='<i></i><i></i><i></i>';log.appendChild(t);scroll();
    setTimeout(function(){t.remove();add('bot',text,link,label)},reduce?50:650+Math.min(700,text.length*6))}
  function answer(q){var s=q.toLowerCase();for(var i=0;i<KB.length;i++){if(KB[i][0].test(s))return KB[i]}return null}
  function ask(q){q=q.trim();if(!q)return;add('me',q);var k=answer(q);
    if(k)reply(k[1],k[2],k[3]);else reply('I don’t have that one yet, but our team will. They reply within 24 hours.','/contact/','Ask the team')}
  function renderChips(){chips.innerHTML='';(CHIPS[page()]||CHIPS.home).forEach(function(c){var b=el('button',null,null);b.type='button';b.appendChild(el('i',null,'✦'));b.appendChild(document.createTextNode(c));b.addEventListener('click',function(){ask(c)});chips.appendChild(b)})}
  var bt;function say(text,ms){if(arc.classList.contains('open'))return;bub.textContent=text;bub.classList.add('on');clearTimeout(bt);bt=setTimeout(function(){bub.classList.remove('on')},ms||6000)}
  function burst(){if(reduce)return;for(var i=0;i<10;i++){var sp=el('span','arc-burst');var ang=i/10*Math.PI*2,r=46+Math.random()*18;sp.style.setProperty('--dx',(Math.cos(ang)*r).toFixed(0)+'px');sp.style.setProperty('--dy',(Math.sin(ang)*r).toFixed(0)+'px');btn.appendChild(sp);setTimeout(function(x){return function(){x.remove()}}(sp),850)}}
  var greeted=false;
  function open(o){arc.classList.toggle('open',o);btn.setAttribute('aria-expanded',o?'true':'false');panel.setAttribute('aria-hidden',o?'false':'true');panel.inert=!o;
    if(o){bub.classList.remove('on');dot.classList.remove('on');ss.set('arc-seen','1');renderChips();burst();
      if(!greeted){greeted=true;add('bot','Hi, I’m Arc ✦ I can answer quick questions about our AP services or take you anywhere on the site. What would you like to know?')}
      setTimeout(function(){if(window.matchMedia('(pointer:fine)').matches)inp.focus({preventScroll:true})},300)}}
  btn.addEventListener('click',function(){open(!arc.classList.contains('open'))});
  bub.addEventListener('click',function(){open(true)});
  $('arcClose').addEventListener('click',function(){open(false);btn.focus()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&arc.classList.contains('open')){open(false);btn.focus()}});
  document.addEventListener('click',function(e){if(arc.classList.contains('open')&&!arc.contains(e.target))open(false)});
  form.addEventListener('submit',function(e){e.preventDefault();ask(inp.value);inp.value=''});
  /* close after following a link on small screens */
  panel.addEventListener('click',function(e){if(e.target.closest('a')&&window.innerWidth<700)setTimeout(function(){open(false)},100)});
  /* gentle look toward the cursor */
  if(!reduce&&window.matchMedia('(pointer:fine)').matches){window.addEventListener('pointermove',function(e){var r=btn.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);var tilt=Math.max(-12,Math.min(12,dx/40));img.style.translate=(Math.max(-4,Math.min(4,dx/120))).toFixed(1)+'px '+(Math.max(-4,Math.min(4,dy/120))).toFixed(1)+'px';img.style.rotate=(tilt/3).toFixed(1)+'deg'},{passive:true})}
  /* greeting: once per visit, over the Home banner only, and gone as soon as someone scrolls */
  if(page()==='home'&&!ss.get('arc-hi'))setTimeout(function(){if(!ss.get('arc-seen')&&page()==='home'&&window.scrollY<innerHeight*.5&&$('cookie').hidden){ss.set('arc-hi','1');say('Hi! I’m Arc ✦ Need help finding your way?',6000);dot.classList.add('on');window.addEventListener('scroll',function(){bub.classList.remove('on')},{once:true,passive:true})}},4000);
  window.addEventListener('hashchange',function(){setTimeout(renderChips,100)});
  renderChips();
})();
