
(function(){
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $$=function(q,c){return [].slice.call((c||document).querySelectorAll(q))};
  /* header glass */
  var hd=document.getElementById('hd');
  function onS(){hd&&hd.classList.toggle('scrolled',window.scrollY>20);vmProgress()}
  /* vendor master progress line */
  var vm=document.querySelector('.vm-steps'),vst=vm?$$('.vm-st',vm):[];
  function vmProgress(){if(!vm)return;var r=vm.getBoundingClientRect(),vh=window.innerHeight;var p=Math.min(1,Math.max(0,(vh*0.6-r.top)/r.height));vm.style.setProperty('--p',reduce?1:p.toFixed(3));vst.forEach(function(li){var b=li.getBoundingClientRect();li.classList.toggle('lit',reduce||b.top<vh*0.6)})}
  window.addEventListener('scroll',onS,{passive:true});window.addEventListener('hashchange',function(){setTimeout(onS,120)});onS();
  /* industries checklist stagger */
  $$('.ind').forEach(function(a){$$('.ind-c li',a).forEach(function(li,i){li.style.setProperty('--i',i)})});
  if(reduce)return;
  var fine=window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  if(!fine)return;
  /* spotlight on new surfaces */
  $$('.pcard,.ind').forEach(function(c){c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')})});
  /* gentle 3D tilt */
  $$('.pcard,.seg,#svcGrid .card,.pipe').forEach(function(c){c.classList.add('tilt');
    c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform='perspective(900px) rotateX('+(-y*5).toFixed(2)+'deg) rotateY('+(x*6).toFixed(2)+'deg) translateY(-4px)'});
    c.addEventListener('pointerleave',function(){c.style.transform=''})});
  /* magnetic buttons */
  $$('.btn').forEach(function(b){b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect();b.style.translate=((e.clientX-r.left-r.width/2)*.18).toFixed(1)+'px '+((e.clientY-r.top-r.height/2)*.28).toFixed(1)+'px'});b.addEventListener('pointerleave',function(){b.style.translate=''})});
})();
