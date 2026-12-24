/* 3D invoice journey: stages flip up into place as you scroll (How it works) */
(function(){
var steps=document.querySelector('[data-page="how-it-works"] .steps');if(!steps)return;
var sec=steps.closest('section'),cards=[].slice.call(steps.querySelectorAll('.step')),rail,doc,lbl,on=false;
var mq=matchMedia('(min-width: 900px) and (prefers-reduced-motion: no-preference)');
function build(){if(rail)return;rail=document.createElement('div');rail.className='j3d-rail';rail.setAttribute('aria-hidden','true');
 rail.innerHTML='<i></i><span class="j3d-doc"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg></span><span class="j3d-lbl">Invoice in progress</span>';
 steps.parentNode.insertBefore(rail,steps);doc=rail.querySelector('.j3d-doc');lbl=rail.querySelector('.j3d-lbl')}
function frame(){if(!on)return;var r=sec.getBoundingClientRect(),span=sec.offsetHeight-innerHeight+72,p=Math.min(1,Math.max(0,(72-r.top)/span));
 var q=.27+p*.8; /* stage 1 is already standing when the section arrives */rail.style.setProperty('--p',Math.min(1,p*1.1).toFixed(4));
 cards.forEach(function(c,i){var t=Math.min(1,Math.max(0,q*cards.length-i));t=1-Math.pow(1-t,3);c.style.setProperty('--t',t.toFixed(3));c.classList.toggle('cur',t>0&&t<1||(i===cards.length-1&&t===1&&p<1&&p>.9))});
 var done=p>=.92;doc.classList.toggle('done',done);lbl.textContent=done?'Ready to pay':'Invoice in progress'}
function set(){var want=mq.matches&&!!document.querySelector('[data-page="how-it-works"].active, .page.active[data-page="how-it-works"]');
 if(want===on)return;on=want;sec.classList.toggle('j3d',true);sec.classList.toggle('on',on);
 if(on){build();rail.hidden=false;frame()}else{if(rail)rail.hidden=true;cards.forEach(function(c){c.style.removeProperty('--t');c.classList.remove('cur')})}}
var tick=false;addEventListener('scroll',function(){if(!on||tick)return;tick=true;requestAnimationFrame(function(){tick=false;frame()})},{passive:true});
addEventListener('resize',function(){set();frame()});addEventListener('hashchange',function(){setTimeout(set,60)});
if(mq.addEventListener)mq.addEventListener('change',set);set();setTimeout(set,600);
})();
