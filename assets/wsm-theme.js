/* Unified light/dark theme for every page of the system. Light is the default; the chosen mode is saved (localStorage "theme") and shared by all pages. Toggle buttons carry data-wsm-th and are repainted centrally. */
(function(){
var R=document.documentElement;
function cur(){var t='';try{t=localStorage.getItem('theme')||''}catch(e){}return t==='dark'?'dark':'light'}
function apply(){var t=cur();R.classList.toggle('dark',t==='dark');R.classList.toggle('light',t!=='dark');try{R.style.colorScheme=t}catch(e){}}
function paint(){var t=cur();[].forEach.call(document.querySelectorAll('[data-wsm-th]'),function(b){b.textContent=t==='dark'?'\u2600':'\u263D';b.title=t==='dark'?'\u0627\u0644\u0648\u0636\u0639 \u0627\u0644\u0641\u0627\u062a\u062d':'\u0627\u0644\u0648\u0636\u0639 \u0627\u0644\u062f\u0627\u0643\u0646'})}
window.WSM_THEME={get:cur,apply:apply,paint:paint,toggle:function(){try{localStorage.setItem('theme',cur()==='dark'?'light':'dark')}catch(e){}apply();paint()}};
apply();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',paint);else paint();
})();
