/* One pour, one page: the truck stage board, the samples and the pour log sit under the pour sheet,
   so the technician and the manager stop moving between «الصبات المباشرة» and «لوحة متابعة الخلاطات».
   Reads the same records the other pages read (pq_pours/{id}/trucks, sets, pq_audit) and writes the same
   state/stateLog the board writes, so nothing is duplicated and no existing record is replaced. */
(function(){
if(window.PQW)return;
var ST={loaded:['محملة في المحطة','n'],left:['خرجت من المحطة','b'],arrived:['وصلت إلى الموقع','y'],pouring:['تصب في الموقع','o'],done:['انتهى الصب','g'],returned:['عادت إلى المحطة','g']};
var NEXT={loaded:'left',left:'arrived',arrived:'pouring',pouring:'done',done:'returned'};
var ACT={left:'تأكيد الخروج',arrived:'تأكيد الوصول',pouring:'بدء الصب',done:'إنهاء الصب',returned:'تأكيد العودة'};
var DEF={left:['dispatcher','operator'],arrived:['technician'],pouring:['technician'],done:['technician'],returned:['dispatcher','operator']};
var STG={registered:'مسجلة بالموقع',shipping:'في الشحن',lab:'استُلمت بالمعمل',curing:'تحت المعالجة',ready:'جاهزة للكسر',broken:'تم الكسر',rejected:'مرفوضة'};
var stageRoles=DEF,stageSettingsReady=true;
function esc(s){return PQ.esc(s)}
function cur(t){return t.state||(t.fin?'done':(t.arr?'arrived':'loaded'))}
function canDo(me,pour,ns){
 if(!me)return false;
 var rl=me.role;if(rl==='manager'||rl==='quality')return true;
 if(!stageSettingsReady||(stageRoles[ns]||[]).indexOf(rl)<0)return false;
 if(rl==='technician'&&!PQ.onPour(pour))return false;
 return true}
/* the stage board for one pour, rendered into its host by wire() once the stage roles are known */
function stages(pour,trucks,me){
 if(!pour)return '';
 return '<div class="pqw-host" data-pqw="'+esc(pour._id)+'"><span class="pq-mut">جارٍ تحميل المراحل…</span></div>'}
function stagesHtml(pour,trucks,me){
 if(!trucks||!trucks.length)return '<span class="pq-mut">مفيش خلاطات مسجلة على الصبة دي لسه — سجّل العربية من «خلاطات الصبة» فوق، ومراحلها تظهر هنا.</span>';
 var rows=trucks.slice().sort(function(a,b){return(+a.no||0)-(+b.no||0)}).map(function(t){
  var st=cur(t),info=ST[st]||['—','n'],ns=t.rejected?null:NEXT[st],can=ns&&canDo(me,pour,ns);
  var h='<div class="pq-rowcard" data-tno="'+esc(t.no)+'">';
  h+='<div style="display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap"><b>خلاطة '+esc(t.plate||'')+' <span class="pq-chip n">#'+esc(t.no)+'</span></b><span style="display:flex;gap:4px;flex-wrap:wrap">'+(t.rejected?'<span class="pq-chip r">مرفوضة</span>':'<span class="pq-chip '+info[1]+'">'+info[0]+'</span>')+'</span></div>';
  h+='<div class="pq-mut" style="margin-top:3px">'+esc(t.qty||'')+' م³'+(t.driver?' · السائق: '+esc(t.driver):'')+(t.arr?' · وصول '+esc(t.arr):'')+(t.fin?' · انتهاء الصب '+esc(t.fin):'')+'</div>';
  h+='<div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap">'+(can?'<button type="button" class="pq-btn or sm" data-pqact="'+esc(t.no)+'">'+ACT[ns]+'</button>':'')
   +(ns&&!can?'<span class="pq-mut" style="font-size:12px">الخطوة التالية «'+ACT[ns]+'» ليست من دورك.</span>':'')
   +(!ns?'<span class="pq-mut" style="font-size:12px">انتهت مراحل هذه الخلاطة.</span>':'')+'</div>';
  return h+'</div>'}).join('');
 return rows+'<div class="pq-mut" style="margin-top:6px;font-size:12px">نفس المراحل اللي في «لوحة متابعة الخلاطات»، تُسجَّل هنا باسم من ضغطها ووقتها. الخطوات اللي يسجلها الفني في «خطوات الصب» تتحرك هنا تلقائياً.</div>'}
function samples(pour,sets){
 if(!pour)return '';
 if(!sets||!sets.length)return '<span class="pq-mut">مفيش عينات مسجلة على الصبة دي لسه.</span>';
 var rows=sets.slice().sort(function(a,b){return String(a.due||'').localeCompare(String(b.due||''))}).map(function(s){
  return '<tr><td dir="ltr">'+esc(s.sampleCode||s._id)+'</td><td data-h="العمر">'+(s.age||'')+' يوم</td><td data-h="الخلاطة">'+(s.truckNo||'-')+'</td><td data-h="الحالة">'+esc(STG[s.stage]||s.stage||'-')+'</td><td data-h="موعد الكسر" dir="ltr">'+esc(s.due||'-')+'</td></tr>'}).join('');
 return '<div class="pq-tw"><table class="pq-tbl resp"><thead><tr><th>الكود</th><th>العمر</th><th>الخلاطة</th><th>الحالة</th><th>موعد الكسر</th></tr></thead><tbody>'+rows+'</tbody></table></div>'
  +'<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><a class="pq-btn ghost sm" href="pq-samples.html">دورة العينات</a><a class="pq-btn ghost sm" href="pq-break.html">الكسر والنتائج</a></div>'}
function log(pour){
 if(!pour)return '';
 return '<div class="pqw-log" data-pid="'+esc(pour._id)+'"><span class="pq-mut">جارٍ تحميل السجل…</span></div>'}
function loadLog(box,pour){
 PQ.listColl(PQ.labPath()+'/pq_audit',300).then(function(a){
  var pid=pour._id,disp=String(pour.disp||'');
  var mine=(a||[]).filter(function(x){var r=String(x.ref||'');
   return r===pid||r.indexOf(pid+'/')===0||(disp&&(r.indexOf(disp)>=0||String(x.label||'').indexOf(disp)>=0))});
  mine.sort(function(x,y){return(y.at||0)-(x.at||0)});
  box.innerHTML=mine.length?('<div class="pq-tw"><table class="pq-tbl resp"><thead><tr><th>الوقت</th><th>الحدث</th><th>باسم</th></tr></thead><tbody>'
   +mine.slice(0,60).map(function(x){return '<tr><td data-h="الوقت" dir="ltr">'+esc(PQ.fmtDate(x.at)+' '+PQ.fmtTime(x.at))+'</td><td data-h="الحدث">'+esc(x.label||x.act||'')+'</td><td data-h="باسم">'+esc(x.by||'')+'</td></tr>'}).join('')
   +'</tbody></table></div>'):'<span class="pq-mut">مفيش سجل للصبة دي لسه.</span>';
 },function(){box.innerHTML='<span class="pq-mut">تعذر تحميل السجل.</span>'})}
function bind(host,pour,trucks,me,after){
 host.addEventListener('click',function(ev){
  var b=ev.target.closest?ev.target.closest('[data-pqact]'):null;if(!b||!host.contains(b))return;
  var tno=b.getAttribute('data-pqact');
  var t=(trucks||[]).filter(function(x){return String(x.no)===String(tno)})[0];if(!t)return;
  var ns=NEXT[cur(t)];if(!ns||!canDo(me,pour,ns)||b.disabled)return;
  if(!navigator.onLine)return alert('لا يوجد اتصال بالإنترنت — حاول مرة أخرى عند عودة الشبكة');
  var now=Date.now(),at=PQ.fmtTime(now);
  var rec={state:ns,stateLog:(t.stateLog||[]).concat([{s:ns,ts:now,at:at,by:PQ.email(),byName:(me&&me.name)||PQ.email()}])};
  if(ns==='left')rec.leftAt=at;if(ns==='arrived')rec.arr=at;if(ns==='pouring'){rec.pourAt=at;rec.start=at;}if(ns==='done')rec.fin=at;if(ns==='returned')rec.retAt=at;
  b.disabled=true;
  PQ.patchDoc(PQ.labPath()+'/pq_pours/'+pour._id+'/trucks/'+t.no,rec)
   .then(function(){return PQ.audit('truck-'+ns,pour._id+'/'+t.no,(ST[ns]?ST[ns][0]:ns)+' — خلاطة '+(t.plate||t.no)+' ('+(pour.disp||'')+')')})
   .then(function(){if(after)after()},function(e){b.disabled=false;alert('فشل التسجيل: '+(e&&e.message||e))});
 })}
function wire(root,pour,trucks,me,after){
 if(!pour)return;
 PQ.settings().then(function(s){stageSettingsReady=true;return s},function(){stageSettingsReady=false;return null}).then(function(s){
  if(s&&s.truckStageRoles)stageRoles=Object.assign({},DEF,s.truckStageRoles);
  refresh(root,pour,trucks,me,after);
  var lb=root.querySelector('.pqw-log');
  if(lb)loadLog(lb,pour);
 })}
function refresh(root,pour,trucks,me,after){
 var host=root.querySelector('[data-pqw]');if(!host)return;
 var next=host.cloneNode(false);next.innerHTML=stagesHtml(pour,trucks,me);host.replaceWith(next);bind(next,pour,trucks,me,after);
}
window.PQW={refresh:refresh,stages:stages,samples:samples,log:log,wire:wire,canDo:canDo};
})();
