/* Role cache for the pages that have no pq.js of their own (station pages and the design/lab pages).
   Those pages read the role from a cached copy of station_users; when that copy was missing (first visit,
   cleared storage) or old (role changed), the menu fell back to "no role = show everything". This file
   refreshes the cache from station_users before the menu is built, and blocks the page when the role is
   unknown or when the role is not allowed on this page. It only ever narrows access: it never shows a page
   that the page's own gate would hide. Signed out = standalone lab use, no gate (as before). */
(function(){
if(window.RC)return;
var KEY='cc-pq-cache:me:',MAXAGE=10*60*1000;
/* same keys and same matrix as the side menu (pq-ui.js allow / nav.js allow / role-gate.js) */
var P={reg:{manager:1,quality:1,technician:1,dispatcher:1,operator:1},sched:{manager:1,quality:1,technician:1},trucks:{manager:1,quality:1,dispatcher:1,technician:1},dash:{manager:1,quality:1},mgr:{manager:1,quality:1},brk:{manager:1,quality:1,sampler:1},nsm:{manager:1,quality:1,technician:1,dispatcher:1,operator:1},smp:{manager:1,quality:1,sampler:1},load:{manager:1,quality:1,dispatcher:1,operator:1},techp:{manager:1,quality:1,technician:1},store:{manager:1,quality:1,storekeeper:1}};
var K={'mix.html':'dash','bs.html':'dash','stats.html':'dash','quality.html':'dash','cubes.html':'dash','clients.html':'mgr','sync.html':'mgr','tech.html':'techp','stcubes.html':'smp','pq-samples.html':'smp','pq-load.html':'load','pq-trucks.html':'trucks','pq-sources.html':'store'};
var RN={manager:'مدير المحطة',quality:'مدير الجودة',dispatcher:'مشرف التوزيع',technician:'فني موقع',operator:'مشغل المحطة',sampler:'فني العينات',storekeeper:'أمين المخزن'};
var PAGE=(location.pathname.split('/').pop()||'');
function email(){try{return((JSON.parse(CCk.g('cc_fb_auth')||'{}')||{}).e||'').toLowerCase()}catch(e){return''}}
function cached(em){try{var c=JSON.parse(CCk.g(KEY+em)||'null');return c&&c.v?c:null}catch(e){return null}}
function save(em,me){try{CCk.s(KEY+em,JSON.stringify({t:Date.now(),v:me}))}catch(e){}}
function dec(v){if(!v)return null;
 if(v.nullValue!==undefined)return null;
 if(v.booleanValue!==undefined)return v.booleanValue;
 if(v.integerValue!==undefined)return Number(v.integerValue);
 if(v.doubleValue!==undefined)return v.doubleValue;
 if(v.stringValue!==undefined)return v.stringValue;
 if(v.arrayValue)return(v.arrayValue.values||[]).map(dec);
 if(v.mapValue){var o={};for(var k in (v.mapValue.fields||{}))o[k]=dec(v.mapValue.fields[k]);return o}
 return null}
function key(){var k=null;
 try{(window.WSM_NAV||[]).forEach(function(g){g.i.forEach(function(x){if(!k&&x[1].split('#')[0]===PAGE)k=x[2]})})}catch(e){}
 if(!k)k=K[PAGE]||null;
 if(!k&&/^[cd]\d+\.html$/.test(PAGE))k='dash';
 return k}
function allowed(me,k){if(window.RP)return RP.allowed(me,PAGE||k);if(!k||k==='all')return true;
 var rs=[me&&me.role].concat((me&&Array.isArray(me.xroles))?me.xroles:[]).filter(Boolean);
 if(!rs.length)return false;
 var t=P[k];if(!t)return true;
 return rs.some(function(r){return !!t[r]})}
function block(title,msg){
 var emb=/[?&]embed=1/.test(location.search);
 document.body.innerHTML='<div style="font-family:Cairo,system-ui,sans-serif;direction:rtl;max-width:520px;margin:60px auto;background:#fff;border:1px solid #d7deea;border-radius:14px;padding:28px;text-align:center;color:#1e293b"><div style="font-size:40px">\ud83d\udd12</div><h2>'+title+'</h2><p style="color:#64748b">'+msg+'</p>'+(emb?'':'<a href="pq-home.html" style="display:inline-block;background:#1e3a5f;color:#fff;border-radius:8px;padding:9px 18px;text-decoration:none;font-weight:700">الرجوع للرئيسية</a>')+'</div>';
 document.body.style.background='#eef1f6';document.body.style.display='block'}
function toHome(){try{sessionStorage.setItem('pq-next',PAGE)}catch(e){}location.replace('pq-home.html')}
function fetchMe(em){
 var C=CCVer.cfg();
 return CCVer.getToken().then(function(t){
  return fetch(C.fs+'/v1/projects/'+C.projectId+'/databases/(default)/documents/station_users/'+encodeURIComponent(em),{headers:{Authorization:'Bearer '+t}})
   .then(function(r){return r.text().then(function(tx){var j=null;try{j=JSON.parse(tx)}catch(e){}return{status:r.status,j:j}})})})}
function run(){
 var em=email();if(!em)return;                 /* signed out: standalone use, no gate */
 var k=key();if(!k)return;                     /* this page has no gate of its own */
 var c=cached(em),fresh=c&&Date.now()-(c.t||0)<MAXAGE;
 if(fresh){if(!allowed(c.v,k))block('هذه الصفحة غير متاحة لدورك','دورك الحالي: <b>'+(RN[c.v.role]||c.v.role||'')+'</b>. هذه الصفحة لأدوار أخرى. إذا احتجت صلاحية فاطلبها من مدير المحطة.');return}
 if(!window.CCVer||!CCVer.cfg||!CCVer.getToken){if(c){if(!allowed(c.v,k))block('هذه الصفحة غير متاحة لدورك','دورك الحالي: <b>'+(RN[c.v.role]||c.v.role||'')+'</b>.');return}toHome();return}
 var tried=false;try{tried=!!sessionStorage.getItem('rc-rl:'+em)}catch(e){}
 fetchMe(em).then(function(r){
  if(r.status===200&&r.j&&r.j.fields){var me=dec({mapValue:{fields:r.j.fields}});me.email=em;
   var changed=!!(c&&c.v&&(c.v.role!==me.role));
   save(em,me);
   if(!allowed(me,k)){block('هذه الصفحة غير متاحة لدورك','دورك الحالي: <b>'+(RN[me.role]||me.role||'')+'</b>. هذه الصفحة لأدوار أخرى. إذا احتجت صلاحية فاطلبها من مدير المحطة.');return}
   /* the menu was built with no role (or an older copy): rebuild it once with the real one */
   if((!c||changed)&&!tried){try{sessionStorage.setItem('rc-rl:'+em,'1')}catch(e){}location.reload()}
   return}
  if(r.status===404){try{sessionStorage.removeItem('rc-rl:'+em)}catch(e){}toHome();return}
  if(!c){block('تعذر التحقق من صلاحيتك','لم نتمكن من قراءة دورك من المحطة الآن. تأكد من الاتصال ثم أعد فتح الصفحة.')}
 },function(){
  if(!c){block('تعذر التحقق من صلاحيتك','لم نتمكن من قراءة دورك من المحطة الآن. تأكد من الاتصال ثم أعد فتح الصفحة.')}
 })}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
window.RC={ready:run,email:email,key:key,allowed:allowed,block:block};
})();
