
(function(){
var fine=matchMedia('(hover:hover) and (pointer:fine)').matches,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!fine||reduce)return;
/* hero: card tilt, light sheen and a slight parallax */
var hero=document.querySelector('.hero'),pipe=document.querySelector('.pipe');
if(hero){hero.addEventListener('pointermove',function(e){var r=hero.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
 hero.style.setProperty('--hx',(x*-14).toFixed(1)+'px');hero.style.setProperty('--hy',(y*-10).toFixed(1)+'px');
 if(pipe){var p=pipe.getBoundingClientRect();pipe.style.setProperty('--pry',(-9+x*10).toFixed(2)+'deg');pipe.style.setProperty('--prx',(4-y*8).toFixed(2)+'deg');
  pipe.style.setProperty('--gx',((e.clientX-p.left)/p.width*100).toFixed(0)+'%');pipe.style.setProperty('--gy',((e.clientY-p.top)/p.height*100).toFixed(0)+'%')}});
 hero.addEventListener('pointerleave',function(){['--hx','--hy'].forEach(function(k){hero.style.removeProperty(k)});if(pipe)['--pry','--prx','--gx','--gy'].forEach(function(k){pipe.style.removeProperty(k)})})}
/* cards tilt gently toward the pointer */
document.querySelectorAll('#svcGrid .card, .page[data-page="home"] .grid .card, .lc, .vm .card').forEach(function(c){
 c.classList.add('tilt');
 c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
  c.style.setProperty('--ry',(x*6).toFixed(2)+'deg');c.style.setProperty('--rx',(-y*6).toFixed(2)+'deg');c.classList.add('tilting')});
 c.addEventListener('pointerleave',function(){c.classList.remove('tilting')});
});
})();
