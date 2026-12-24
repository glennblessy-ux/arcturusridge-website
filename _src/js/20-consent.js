
(function(){var box=document.getElementById('cookie'),K='ar-consent',YEAR=365*864e5;
function get(){try{var v=JSON.parse(localStorage.getItem(K)||'null');if(v&&Date.now()-v.t<YEAR)return v.c}catch(e){}return null}
function asking(){document.documentElement.classList.toggle('asking',!box.hidden)}
function save(c){try{localStorage.setItem(K,JSON.stringify({c:c,t:Date.now()}))}catch(e){}window.arConsent=c;box.hidden=true;asking();document.dispatchEvent(new CustomEvent('ar:consent',{detail:c}))}
function ga(){if(window.__arGA)return;window.__arGA=1;var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtm.js?id=GTM-N35F6V72';document.head.appendChild(s);window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date())}
document.addEventListener('ar:consent',function(e){if(e.detail==='all')ga()});
window.arConsent=get();if(!window.arConsent){box.hidden=false;asking()}else if(window.arConsent==='all')ga();
document.getElementById('ckAcc').addEventListener('click',function(){save('all')});
document.getElementById('ckRej').addEventListener('click',function(){save('essential')});
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-cookie-settings]');if(b){box.hidden=false;asking();document.getElementById('ckRej').focus()}});})();
