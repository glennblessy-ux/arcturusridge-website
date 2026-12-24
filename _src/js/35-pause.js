/* Pause controls for moving content (WCAG 2.2.2) */
(function(){
document.querySelectorAll('.mv-pause').forEach(function(b){
  var lab=b.getAttribute('aria-label'),t=b.querySelector('span'),base=t.textContent;
  b.addEventListener('click',function(){
    var on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on?'true':'false');
    t.textContent=on?base.replace('Pause','Play'):base;b.setAttribute('aria-label',on?lab.replace('Pause','Play'):lab);
    var w=b.closest('.mv-wrap');if(w)w.classList.toggle('paused',on);
  });
});
})();
