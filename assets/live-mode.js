/* Live mode. Set WSM_LIVE=false to bring back the demo/example buttons for training or a trial.
   With true, every demo/example button is hidden so the plant uses the system for real work. */
window.WSM_LIVE=true;
(function(){
if(!window.WSM_LIVE)return;
var RX=/^\s*(مثال تجريبي|مسح المثال|تحميل مثال|حمّل مثال|حمل مثال|تحميل المثال|بيانات تجريبية|Load example|Clear example|Example|Demo data|Load demo|Clear demo)[\s\S]{0,40}$/i;
var IDS='#demo-load,#demo-clear,#tb-ex,#b-ex,#cc-example-btn,.cc-fab,[data-demo],#pq-demo';
var st=document.createElement('style');st.textContent=IDS+'{display:none!important}';
(document.head||document.documentElement).appendChild(st);
function sweep(){
 [].forEach.call(document.querySelectorAll('button,a,.btn,.cc-fab,summary'),function(b){
  if(b.dataset.liveHid)return;var t=(b.textContent||'').trim();
  if(t.length<45&&RX.test(t)){b.style.setProperty('display','none','important');b.dataset.liveHid='1'}});
 [].forEach.call(document.querySelectorAll('.cc-rgrp,.cc-group,section,.card,.pq-card'),function(g){
  if(g.dataset.liveHid)return;var h=g.querySelector('h1,h2,h3,.t');
  if(h&&/^\s*(بيانات تجريبية|Demo data)/i.test(h.textContent)&&g.querySelectorAll('button:not([data-live-hid])').length===0){g.style.setProperty('display','none','important');g.dataset.liveHid='1'}});
}
var tm=null;function later(){clearTimeout(tm);tm=setTimeout(sweep,60)}
document.addEventListener('DOMContentLoaded',function(){sweep();new MutationObserver(later).observe(document.body,{childList:true,subtree:true})});
})();
