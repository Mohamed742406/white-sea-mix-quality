/* Who sees which page. One decision function used by every gate in the system: the quality pages
   (pq-ui.js), the station pages (nav.js), the design/lab pages (role-gate.js) and the role cache
   (role-cache.js). The built-in matrix below is the default; the manager can override it per role and
   per page from «صلاحيات الأدوار» in the settings, and the override is stored in
   station_labs/{lab}/pq_meta/perms so it reaches every device. */
(function(){
if(window.RP)return;
var KEY='cc-pq-cache:perms',TTL=60*1000;
/* built-in matrix: page key -> roles that may open it */
var P={all:1,
 reg:{manager:1,quality:1,technician:1,dispatcher:1,operator:1},
 sched:{manager:1,quality:1,technician:1},
 trucks:{manager:1,quality:1,dispatcher:1,technician:1},
 dash:{manager:1,quality:1},
 codes:{manager:1,quality:1,sampler:1},
 mgr:{manager:1,quality:1},
 brk:{manager:1,quality:1,sampler:1},
 nsm:{manager:1,quality:1,technician:1,dispatcher:1,operator:1},
 smp:{manager:1,quality:1,sampler:1},
 load:{manager:1,quality:1,dispatcher:1,operator:1},
 techp:{manager:1,quality:1,technician:1},
 store:{manager:1,quality:1,storekeeper:1},
 /* مسح البيانات والبدء من جديد: مدير المحطة فقط — مش قابل للتفويض من شاشة الصلاحيات */
 wipe:{manager:1}};
/* pages that have no menu entry of their own */
var K={'mix.html':'dash','bs.html':'dash','stats.html':'dash','quality.html':'dash','cubes.html':'dash',
 'clients.html':'mgr','sync.html':'mgr','tech.html':'techp','stcubes.html':'smp','pq-samples.html':'smp',
 'pq-load.html':'load','pq-trucks.html':'trucks','pq-report.html':'mgr','pq-codes.html':'codes','pq-sources.html':'store','pq-wipe.html':'wipe'};
var ROLES=['manager','quality','dispatcher','technician','operator','sampler','storekeeper'];
var RN={manager:'مدير المحطة',quality:'مدير الجودة',dispatcher:'مشرف التوزيع',technician:'فني موقع',operator:'مشغل المحطة',sampler:'فني عينات',storekeeper:'أمين المخزن'};
/* مفتاح «تعديل الإنتاج والمخزن»: بيغطي 5 صفحات (جدول التوزيع، التسليمات والإنتاج، الرصيد والتنبيهات،
   الوارد، الهالك والتكلفة) + إضافة صبة. بيتخزن مع نفس صلاحيات الأدوار في pq_meta/perms،
   فمدير المحطة يقدر يفتحه أو يقفله لأي دور من شاشة الصلاحيات من غير كود. */
var EDITKEY='#edit-prod-stock';
var EDITD={manager:1,operator:1,technician:1,dispatcher:1,quality:0,sampler:0,storekeeper:1};
function clean(h){return String(h||'').split('#')[0].split('?')[0]}
function keyOf(href){href=clean(href);var k=null;
 try{(window.WSM_NAV||[]).forEach(function(g){g.i.forEach(function(x){if(!k&&clean(x[1])===href)k=x[2]})})}catch(e){}
 if(!k)k=K[href]||null;
 if(!k&&/^[cd]\d+\.html$/.test(href))k='dash';
 return k}
function rs(me){return [me&&me.role].concat((me&&Array.isArray(me.xroles))?me.xroles:[]).filter(Boolean)}
/* أمين المخزن: قائمة بيضا صريحة — ٤ صفحات بس (الرئيسية والوارد والرصيد والمصادر).
   أي صفحة تانية (حتى اللي مفتوحة للكل زي دليل الاستخدام) متظهرش ومتفتحش، إلا لو مدير المحطة
   فتحها له من «صلاحيات الصفحات» (التخصيص بيكسب قبل القائمة البيضا). */
var STORE_OK={'pq-home.html':1,'inward.html':1,'balance.html':1,'pq-sources.html':1};
function storeOnly(me){var r=rs(me);if(!r.length)return false;
 if(r.indexOf('manager')>=0||r.indexOf('quality')>=0)return false;
 return r.indexOf('storekeeper')>=0}
function builtin(me,href){if(String(href)===EDITKEY)return editOn(me);var p2=clean(href);
 if(storeOnly(me))return !!STORE_OK[p2];
 var k=keyOf(href);if(!k||k==='all')return true;var t=P[k];if(!t)return true;
 return rs(me).some(function(r){return !!t[r]})}
function map(){try{var c=JSON.parse(CCk.g(KEY)||'null');return (c&&c.v&&typeof c.v==='object')?c.v:{}}catch(e){return{}}}
/* هل الدور يقدر يعدّل الإنتاج والمخزن (والصفحات الخمسة + إضافة صبة)؟ التخصيص بيكسب، وإلا الافتراضي */
function editOn(me){var m=map(),r=rs(me);
 for(var i=0;i<r.length;i++){var row=m[r[i]];if(row&&Object.prototype.hasOwnProperty.call(row,EDITKEY))return !!row[EDITKEY]}
 return r.some(function(x){return !!EDITD[x]})}
/* the override wins when the manager set this page for one of the user's roles */
function allowed(me,href,key){if(!me)return false;if(String(href)===EDITKEY)return editOn(me);href=clean(href)||String(key||'');var m=map(),r=rs(me);
 for(var i=0;i<r.length;i++){var row=m[r[i]];if(row&&Object.prototype.hasOwnProperty.call(row,href))return !!row[href]}
 if(storeOnly(me))return !!STORE_OK[href];
 var k=key||keyOf(href);if(!k||k==='all')return true;var t=P[k];if(!t)return true;
 return r.some(function(x){return !!t[x]})}
function cache(m){try{CCk.s(KEY,JSON.stringify({t:Date.now(),v:m}))}catch(e){}}
function load(force){var c=null;try{c=JSON.parse(CCk.g(KEY)||'null')}catch(e){}
 if(!force&&c&&Date.now()-(c.t||0)<TTL)return Promise.resolve(c.v||{});
 if(!window.PQ||!PQ.lab||!PQ.lab())return Promise.resolve(map());
 return PQ.getDoc(PQ.labPath()+'/pq_meta/perms').then(function(d){
  var m=(d&&d.map&&typeof d.map==='object')?d.map:{};cache(m);return m},function(){return map()})}
function save(m,note){
 return PQ.patchDoc(PQ.labPath()+'/pq_meta/perms',{map:m,updatedAt:Date.now(),updatedBy:PQ.email()})
  .then(function(){cache(m);return PQ.audit('perms-save','perms',String(note||'').slice(0,120))})}
/* the full page list the manager sees in the settings, taken from the menu plus the pages that have no entry */
function pages(){
 var out=[],seen={};
 function add(label,href){href=clean(href);if(!href||href==='#'||seen[href])return;seen[href]=1;out.push({label:label,href:href})}
 try{(window.WSM_NAV||[]).forEach(function(g){g.i.forEach(function(x){add(x[0],x[1])})})}catch(e){}
 [['ورقة متابعة الفني','tech.html'],['مكعبات المحطة والتسليمات','stcubes.html'],['تقرير الصبة','pq-report.html'],
  ['مكعبات المحطة (cubes)','cubes.html'],['تقرير الكسر','pq-break.html']].forEach(function(x){add(x[0],x[1])});
 /* مفتاح واحد بدل ما نكرر خمس صفحات + إضافة صبة */
 out.push({label:'تعديل الإنتاج والمخزن (٥ صفحات + إضافة صبة)',href:EDITKEY,edit:1});
 return out}
/* صفحات تبقى عرض فقط لدور معيّن حتى لو مفتاح «تعديل الإنتاج والمخزن» مفتوح له.
   أمين المخزن: الرصيد والتنبيهات عرض فقط — بيضيف ويعدل الوارد بس. */
var FORCE_RO={'balance.html':['storekeeper']};
function roleRO(me,href){var r=rs(me),p=clean(href),f=FORCE_RO[p];if(!f)return false;
 if(r.indexOf('manager')>=0||r.indexOf('quality')>=0)return false;
 return r.some(function(x){return f.indexOf(x)>=0})}
/* أمين المخزن: يضيف ويعدل سجلات الوارد، وممنوع عليه الحذف نهائيًا */
function noDel(me){var r=rs(me);if(!r.length)return false;
 if(r.indexOf('manager')>=0||r.indexOf('quality')>=0)return false;
 return r.indexOf('storekeeper')>=0}
window.RP={ROLES:ROLES,roleRO:roleRO,noDel:noDel,storeOnly:storeOnly,RN:RN,P:P,K:K,keyOf:keyOf,builtin:builtin,allowed:allowed,map:map,load:load,save:save,pages:pages,roles:rs,EDITKEY:EDITKEY,EDITD:EDITD,edit:editOn};
})();
