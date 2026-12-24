
(function(){
var nav=document.querySelector('.nav');if(!nav)return;
var ink=document.createElement('span');ink.className='nav-ink';ink.setAttribute('aria-hidden','true');nav.appendChild(ink);
var tops=[].slice.call(nav.querySelectorAll(':scope>a:not(.btn), :scope>.dd>a'));
function place(a){if(!a||!a.offsetWidth){ink.classList.remove('on');return}var pad=14;ink.style.width=(a.offsetWidth-pad*2)+'px';var x=a.getBoundingClientRect().left-nav.getBoundingClientRect().left+pad;ink.style.transform='translateX('+x+'px)';ink.classList.add('on')}
function current(){return tops.filter(function(a){return a.getAttribute('aria-current')==='page'})[0]}
tops.forEach(function(a){var t=a.closest('.dd')||a;t.addEventListener('mouseenter',function(){place(a)});a.addEventListener('focus',function(){place(a)})});
nav.addEventListener('mouseleave',function(){place(current())});
function home(){place(current())}
addEventListener('hashchange',function(){setTimeout(home,60)});addEventListener('resize',home);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(home);setTimeout(home,700);home();
/* keep the "On this page" bar under the header while it resizes */
var hd=document.getElementById('hd');if(hd)hd.addEventListener('transitionend',function(e){if(e.target.classList&&e.target.classList.contains('hd-in'))dispatchEvent(new Event('resize'))});
})();
