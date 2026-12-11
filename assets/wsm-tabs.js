/* One page per function: the quality page keeps its own content as the first tab, and the matching station page opens as a second tab inside the same page.
   Both parts keep their own data, so nothing already saved is lost. Pages opened inside a tab (?embed=1) hide their own side menu and language button. */
(function(){
var CFG={
 'pq-sites.html':[['سجل العملاء والمواقع'],['سجل العملاء ومتابعة الاختبارات','clients.html']],
 'pq-users.html':[['المستخدمون والصلاحيات'],['المزامنة والأدوار','sync.html']],
 'pq-samples.html':[['دورة العينات'],['مكعبات المحطة والتسليمات','stcubes.html']],
 'pq-pour.html':[['تسجيل الصبة'],['ورقة متابعة الفني (اسطوانات)','tech.html']]};
var PAGE=(location.pathname.split('/').pop()||'');
if(/[?&]embed=1/.test(location.search)){
 var st=document.createElement('style');st.textContent='.tabs,#sd,.side,.mbar,.cc-navov,#ccLangBtn,#pq-lang{display:none!important}.wrap{display:block!important}body{margin:0}';
 document.head.appendChild(st);
 function hide(){[].forEach.call(document.querySelectorAll('a,button'),function(e){var t=(e.textContent||'').trim();if(/^(الرئيسية|Home|رجوع لاختبار .*|Back to .*)$/.test(t))e.style.display='none'})}
 function arm(){hide();new MutationObserver(hide).observe(document.body,{childList:true,subtree:true})}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',arm);else arm();return}
var T=CFG[PAGE];if(!T)return;
function go(){var root=document.getElementById('pq-root');if(!root||document.getElementById('wsm-tabs'))return;
 var bar=document.createElement('div');bar.id='wsm-tabs';bar.className='no-print';bar.style.cssText='display:flex;gap:6px;margin:0 0 10px;flex-wrap:wrap';
 var fr=document.createElement('div');fr.style.cssText='display:none';
 var cur=0,loaded={};
 function show(i){cur=i;[].forEach.call(bar.children,function(b,j){b.className='pq-btn '+(j===i?'':'ghost')+' sm'});
  root.style.display=i===0?'':'none';fr.style.display=i===0?'none':'block';
  if(i>0){if(!loaded[i]){var f=document.createElement('iframe');f.src=T[i][1]+'?embed=1';f.style.cssText='width:100%;height:calc(100vh - 150px);min-height:520px;border:0;border-radius:12px;background:var(--pq-card,#eef1f6)';f.setAttribute('title',T[i][0]);fr.innerHTML='';fr.appendChild(f);loaded[i]=1}}
  try{history.replaceState(null,'',i?'#tab'+i:location.pathname+location.search)}catch(e){}}
 T.forEach(function(t,i){var b=document.createElement('button');b.type='button';b.textContent=t[0];b.onclick=function(){show(i)};bar.appendChild(b)});
 root.parentNode.insertBefore(bar,root);root.parentNode.insertBefore(fr,root.nextSibling);
 var m=/#tab(\d)/.exec(location.hash);show(m&&T[+m[1]]?+m[1]:0)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go()})();
