/* Storage separation per deployment (approved plan 2026-12-01): the same zip can be published under
   two paths on one origin (e.g. /materials-lab and /plant-lab-quality), and localStorage is shared
   per origin. This file maps every app key to a per-path name (cc-<first path segment>-...).
   A root deployment keeps the old key names, so nothing changes there. */
(function(){
var LS=window.localStorage;
var seg='';try{var parts=location.pathname.split('/').filter(function(x){return x});var f=parts[0]||'';if(f&&!/\.html?$/.test(f))seg=f.toLowerCase().replace(/[^a-z0-9-]/g,'')}catch(e){}
function own(k){return /^cc[-_]/.test(k)||k==='wsm-projects'}
function n(k){if(!seg||!own(k))return k;if(k==='wsm-projects')return 'cc-'+seg+'-projects';return 'cc-'+seg+'-'+k.replace(/^cc[-_]/,'')}
window.CCk={seg:seg,own:own,n:n,
 u:function(k){if(seg&&k&&k.indexOf('cc-'+seg+'-')===0){var r=k.slice(('cc-'+seg+'-').length);return r==='projects'?'wsm-projects':'cc-'+r}return k},
 g:function(k){try{return LS.getItem(n(k))}catch(e){return null}},
 /* امتلاء التخزين: كان setItem بيرمي استثناء ويضيّع الحفظ بصمت. بقى ينضّف كاش القراءة القديم
    (أقل حاجة أهمية) ويحاول تاني، ولو فشل بيرفع علم ظاهر بدل ما يبان كأنه اتحفظ. */
 s:function(k,v){try{LS.setItem(n(k),v);return true}catch(e){
   if(!/quota/i.test(String(e&&e.name)+String(e&&e.message))){return false}
   try{prune()}catch(x){}
   try{LS.setItem(n(k),v);return true}catch(e2){window.CC_QUOTA=1;try{console.warn('تخزين الجهاز ممتلئ — الحفظ المحلي فشل')}catch(x){};return false}
 }},
 d:function(k){LS.removeItem(n(k))}};
/* كاش القراءة (cc-pq-cache) والصور المؤقتة أول حاجة تتشال عند الامتلاء — مش بيانات مستخدم */
function prune(){
 var pref=seg?('cc-'+seg+'-pq-cache:'):'cc-pq-cache:',del=[];
 for(var i=0;i<LS.length;i++){var k=LS.key(i);if(k&&k.indexOf(pref)===0)del.push(k)}
 del.forEach(function(k){try{LS.removeItem(k)}catch(e){}});
 /* ممنوع نمسح رسومات المستخدم (cc-raw) أو أي بيانات يدخلها — الكاش والصور المؤقتة بس */
 if(!del.length){var olds=[];for(var j=0;j<LS.length;j++){var k2=LS.key(j);if(k2&&/pq-cache:/.test(k2))olds.push(k2)}olds.slice(0,Math.ceil(olds.length/2)).forEach(function(k){try{LS.removeItem(k)}catch(e){}})}
}
/* repo renamed materials-lab -> wsm (same origin): copy (never move) the old per-path keys once, after a frozen backup */
if(seg==='wsm'){try{
 if(!LS.getItem('cc-wsm-legacy-ml-done')){
  var OLD='cc-materials-lab-',ob={},oc=0;
  for(var j=0;j<LS.length;j++){var ok=LS.key(j);if(ok&&ok.indexOf(OLD)===0&&ok.indexOf('backup-before')<0){ob[ok]=LS.getItem(ok);oc++}}
  if(oc){
   try{LS.setItem('cc-wsm-backup-before-rename',JSON.stringify({at:new Date().toISOString(),keys:ob}))}catch(e){}
   for(var ok2 in ob){var nk='cc-wsm-'+ok2.slice(OLD.length);if(LS.getItem(nk)==null)LS.setItem(nk,ob[ok2])}
  }
  LS.setItem('cc-wsm-legacy-ml-done','1');
 }
}catch(e){}}
/* one-time migration: copy (never move) the old shared keys into this deployment's namespace,
   after writing a frozen full backup. Old keys stay in place so the other deployment can still migrate from them. */
if(seg){try{
 if(!LS.getItem('cc-'+seg+'-split-done')){
  var app={},c=0;
  for(var i=0;i<LS.length;i++){var k=LS.key(i);if(k&&own(k)&&k.indexOf('cc-backup-before-split')!==0){app[k]=LS.getItem(k);c++}}
  if(c){
   var backup={at:new Date().toISOString(),seg:seg,keys:{}};
   for(var b in app)backup.keys[b]=app[b];
   try{LS.setItem('cc-'+seg+'-backup-before-split',JSON.stringify(backup))}catch(e){}
   for(var b2 in app)if(LS.getItem(n(b2))==null)LS.setItem(n(b2),app[b2]);
  }
  LS.setItem('cc-'+seg+'-split-done','1');
  LS.setItem('cc-'+seg+'-split-notice',String(c));
 }
 var N=LS.getItem('cc-'+seg+'-split-notice');
 if(N!==null&&N!=='0'){
  var show=function(){var bar=document.getElementById('cc-splitbn');if(bar)return;bar=document.createElement('div');bar.id='cc-splitbn';bar.setAttribute('data-cc-skip','1');
   bar.style.cssText='background:#1e3a8a;color:#fff;border-radius:10px;padding:12px 14px;margin:0 0 12px;font:13px Cairo,system-ui;line-height:1.8;direction:rtl';
   bar.innerHTML='تم فصل بيانات هذا الموقع عن أي نسخة أخرى من البرنامج على الرابط نفسه. نُسخت بياناتك القديمة كما هي دون حذفها من مكانها القديم، وإذا كانت النسخة الأخرى تستخدم النظام نفسه فستجد البيانات نفسها هناك في أول زيارة (لقطة من وقت الفصل، والتعديلات الجديدة لا تُشارَك). <button type="button" id="cc-split-dl" style="background:#3b82f6;color:#fff;border:0;border-radius:8px;padding:5px 12px;font:700 12px Cairo,system-ui;cursor:pointer">تحميل نسخة احتياطية من بيانات ما قبل الفصل</button> <button type="button" id="cc-split-x" style="background:transparent;color:#cbd5e1;border:1px solid #64748b;border-radius:8px;padding:5px 12px;font:700 12px Cairo,system-ui;cursor:pointer">إغلاق</button>';
   (document.querySelector('main')||document.body).insertBefore(bar,(document.querySelector('main')||document.body).firstChild);
   var done=function(){try{LS.removeItem('cc-'+seg+'-split-notice')}catch(e){}bar.remove()};
   bar.querySelector('#cc-split-x').onclick=done;
   bar.querySelector('#cc-split-dl').onclick=function(){var raw=LS.getItem('cc-'+seg+'-backup-before-split');if(!raw)return done();
    var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}));a.download='wsm-backup-before-split.json';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500);done()}};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',show);else show();
 }
}catch(e){}
}
})();
