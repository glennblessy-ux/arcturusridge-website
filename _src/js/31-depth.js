
(function(){
var fine=matchMedia('(hover:hover) and (pointer:fine)').matches,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!fine||reduce)return;
/* cards tilt gently toward the pointer */
document.querySelectorAll('#svcGrid .card, .page[data-page="home"] .grid .card, .lc, .vm .card').forEach(function(c){
 c.classList.add('tilt');
 c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
  c.style.setProperty('--ry',(x*6).toFixed(2)+'deg');c.style.setProperty('--rx',(-y*6).toFixed(2)+'deg');c.classList.add('tilting')});
 c.addEventListener('pointerleave',function(){c.classList.remove('tilting')});
});
})();
