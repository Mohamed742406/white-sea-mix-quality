/* Page gate for the lab / design pages that have no side menu of their own (and for pages opened as tabs inside another page).
   Same keys and same role matrix as the side menu (pq-ui.js allow() / nav.js allow()), so menu and access agree.
   Signed out = standalone use, no gate. Signed in with no known role = back to the home page. */
(function(){
var PAGE=(location.pathname.split('/').pop()||'');
var K={'mix.html':'dash','bs.html':'dash','stats.html':'dash','quality.html':'dash','cubes.html':'dash','clients.html':'mgr','sync.html':'mgr','tech.html':'techp','stcubes.html':'smp','pq-sources.html':'store'};
var k=K[PAGE];if(!k&&/^[cd]\d+\.html$/.test(PAGE))k='dash';
if(!k||k==='all')return;
var P={reg:{manager:1,quality:1,technician:1,dispatcher:1,operator:1},dash:{manager:1,quality:1},mgr:{manager:1,quality:1},smp:{manager:1,quality:1,sampler:1},load:{manager:1,quality:1,dispatcher:1,operator:1},techp:{manager:1,quality:1,technician:1},store:{manager:1,quality:1,storekeeper:1}};
var RN={manager:'مدير المحطة',quality:'مدير الجودة',dispatcher:'مشرف التوزيع',technician:'فني موقع',operator:'مشغل',sampler:'فني العينات',storekeeper:'أمين المخزن'};
function run(){var role='',xr=[],signed=false;
 try{var em=((JSON.parse(CCk.g('cc_fb_auth')||'{}')||{}).e||'').toLowerCase();signed=!!em;var c=JSON.parse((window.CCk?CCk.g('cc-pq-cache:me:'+em):localStorage.getItem('cc-pq-cache:me:'+em))||'null');role=c&&c.v&&c.v.role||'';xr=(c&&c.v&&Array.isArray(c.v.xroles))?c.v.xroles:[]}catch(e){}
 if(!signed)return;
 if(!role){if(!/[?&]embed=1/.test(location.search)){try{sessionStorage.setItem('pq-next',PAGE)}catch(e){}location.replace('pq-home.html')};return}
 if(window.RP&&window.RP.allowed({role:role,xroles:xr},PAGE))return;
 if([role].concat(xr).some(function(r){return P[k][r]}))return;
 var emb=/[?&]embed=1/.test(location.search);
 document.body.innerHTML='<div style="font-family:Cairo,system-ui,sans-serif;direction:rtl;max-width:520px;margin:60px auto;background:#fff;border:1px solid #d7deea;border-radius:14px;padding:28px;text-align:center;color:#1e293b"><div style="font-size:40px">\ud83d\udd12</div><h2>هذه الصفحة غير متاحة لدورك</h2><p style="color:#64748b">دورك الحالي: <b>'+(RN[role]||role)+'</b>. هذه الصفحة لأدوار أخرى. إذا احتجت صلاحية فاطلبها من مدير المحطة.</p>'+(emb?'':'<a href="pq-home.html" style="display:inline-block;background:#1e3a5f;color:#fff;border-radius:8px;padding:9px 18px;text-decoration:none;font-weight:700">الرجوع للرئيسية</a>')+'</div>';
 document.body.style.background='#eef1f6';document.body.style.display='block'}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run()})();
