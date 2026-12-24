/* Healthcare: start each diagram's animation when it comes into view */
(function(){var f=document.querySelectorAll('.hc-age,.hc-cycle,.hc-g3,.hc-line,.hc-steps,.hc-viz');if(!f.length)return;
if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches){f.forEach(function(e){e.classList.add('on')});return}
var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('on');io.unobserve(en.target)}})},{threshold:.3});
f.forEach(function(e){io.observe(e)})})();
