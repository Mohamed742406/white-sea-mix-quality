/* Pour step timeline (شاشة الفني): the technician records each step of the pour with its time,
   the admin sees the same order live on pq-live. The steps are stored on the pour document itself
   (p.steps, appended in time order, lastStep kept for the board) so the admin screen reads one
   collection and nothing has to be recomputed on the client. */
(function(){
if(window.PQS)return;
function esc(s){return PQ.esc(s)}
var STEPS=[
 {k:'arrive',t:'العربية وصلت',ty:'tap'},
 {k:'start',t:'بدأ الصب',ty:'tap'},
 {k:'end',t:'خلص الصب',ty:'tap'},
 {k:'ticket',t:'التذكرة اتسلمت',ty:'tap'},
 {k:'sample',t:'أخذ عينة',ty:'yesno'},
 {k:'temp',t:'حرارة الخرسانة',ty:'temp'},
 {k:'note',t:'إضافة / عطل',ty:'note'}
];
var SINGLE={arrive:1,start:1,end:1,ticket:1,sample:1,temp:1};
var TY={add:'إضافة',fault:'عطل',note:'ملاحظة'};
function def(k){return STEPS.filter(function(x){return x.k===k})[0]||{k:k,t:k,ty:'tap'}}
function label(k){return def(k).t}
function num(v){var x=parseFloat(String(v==null?'':v).replace(',','.'));return isFinite(x)?x:NaN}
function list(p){var a=(p&&p.steps)||[];if(!Array.isArray(a))return[];return a.filter(function(s){return s&&s.k}).sort(function(x,y){return(x.at||0)-(y.at||0)})}
function lastOf(p,k){var a=list(p).filter(function(s){return s.k===k});return a.length?a[a.length-1]:null}
/* temperature verdict against the limits the engineer wrote on the pour itself — no default limits */
function tempVerdict(p,v){var f=(p&&p.f)||{};var t=num(v);if(!isFinite(t))return null;
 var mn=num(f.tMin),mx=num(f.tMax);if(!isFinite(mn)&&!isFinite(mx))return null;
 if(isFinite(mn)&&t<mn)return false;if(isFinite(mx)&&t>mx)return false;return true}
function valHtml(s,p){if(!s)return'';
 if(s.k==='temp'){var v=num(s.v);var vd=tempVerdict(p,s.v);
  return (isFinite(v)?esc(PQ.fmtNum(v))+' °م':'—')+(vd===false?' · <b style="color:#b91c1c">خارج الحدود</b>':vd===true?' · <b style="color:#15803d">ضمن الحدود</b>':'')}
 if(s.k==='sample')return s.v?'نعم':'لا';
 if(s.k==='note')return (TY[s.ty]||'ملاحظة')+(s.v?' — '+esc(s.v):'');
 return ''}
function rowsHtml(p,limit){var a=list(p);if(!a.length)return '<span class="pq-mut">لا خطوات مسجلة بعد.</span>';
 var show=limit?a.slice(-limit):a;
 return show.map(function(s){var v=valHtml(s,p);
  return '<div class="pqs-row"><b dir="ltr">'+esc(PQ.fmtTime(s.at))+'</b><span>'+esc(label(s.k))+'</span>'+(v?'<span>'+v+'</span>':'')+'<span class="pq-mut">'+esc(s.byName||s.by||'')+'</span></div>'}).join('')}
/* who is on the pour, in names */
function techNames(p){var n=(p&&p.techNames)||{};return((p&&p.techs)||[]).map(function(t){return n[t]||String(t).split('@')[0]})}
function isOpen(p){return !!p&&(p.status==='open'||p.status==='planned')}
function mine(p,email){if(!p)return false;return(p.techs||[]).indexOf(email)>=0||p.createdBy===email}
/* ---------- auto close: the pour closes itself, no one has to press «إنهاء الصب» ----------
   Rule (approved by the user, 16 Dec): the pour closes at the last real step (التذكرة اتسلمت),
   and if nobody reaches it, 3 hours after the pour started. The steps stay open for the technician
   until the pour is closed, and the record says it was closed automatically. */
var AUTO_MS=3*60*60*1000;
function startAt(p){var a=list(p).filter(function(s){return s.k==='start'});if(a.length&&a[0].at)return a[0].at;return (p&&(p.createdAt||p.updatedAt))||0}
function closeReasonText(r){return r==='timeout3h'?'بعد ٣ ساعات من بداية الصبة':'بعد خطوة «التذكرة اتسلمت»'}
function autoClose(p,reason){
 if(!p||!p._id||!isOpen(p))return Promise.resolve(p);
 var now=Date.now();
 return PQ.patchDoc(PQ.labPath()+'/pq_pours/'+p._id,{status:'closed',closedAt:now,closedBy:'auto',autoClosed:true,closeReason:reason,autoClosedAt:now,updatedAt:now}).then(function(){
  p.status='closed';p.autoClosed=true;p.closeReason=reason;p.closedAt=now;p.closedBy='auto';
  return PQ.audit('auto-close-pour',p._id,(p.code||p.disp||'')+' — أُغلقت تلقائياً '+closeReasonText(reason));
 }).then(function(){
  var tx='الصبة '+((p.disp||p.code||''))+' ('+(p.site||'')+') أُغلقت تلقائياً وجاهزة للمراجعة';
  return PQ.notifyRole('quality','pour-review',tx,{ref:p._id}).then(function(){return PQ.notifyRole('manager','pour-review',tx,{ref:p._id})});
 }).then(function(){return p},function(){return p})}
/* 3 hours from the pour start: checked on every station screen, so no pour waits for a person */
function sweep(){
 if(sweep._run)return sweep._run;
 if(!PQ.email()||!PQ.lab())return Promise.resolve(0);
 sweep._run=PQ.listColl(PQ.labPath()+'/pq_pours',500).then(function(ps){
  var due=(ps||[]).filter(function(p){return p&&p.status==='open'&&startAt(p)&&(Date.now()-startAt(p))>AUTO_MS&&((p.truckCount||0)>0||list(p).length>0)});
  return due.reduce(function(ch,p){return ch.then(function(){return autoClose(p,'timeout3h')})},Promise.resolve()).then(function(){return due.length})},function(){return 0}).then(function(n){sweep._run=null;return n},function(){sweep._run=null;return 0});
 return sweep._run}
if(!window.__pqsSweepTimer){window.__pqsSweepTimer=setInterval(function(){try{if(!document.hidden)sweep()}catch(e){}},5*60*1000)}
/* the steps the technician presses are the same stages the mixer board shows, so the two screens never disagree */
var STEP_STAGE={arrive:'arrived',start:'pouring',end:'done',ticket:'done'};
var STAGE_FIELD={arrived:'arr',pouring:'pourAt',done:'fin'};
function stageState(t){return t.state||(t.fin?'done':(t.arr?'arrived':'loaded'))}
function syncStages(pid,p,k){
 var to=STEP_STAGE[k];if(!to||!pid)return Promise.resolve();
 var base=PQ.labPath()+'/pq_pours/'+pid;
 return PQ.listColl(base+'/trucks',500).then(function(ts){
  var chain=Promise.resolve();
  (ts||[]).forEach(function(t){
   if(t.rejected)return;
   var c=stageState(t);
   var ok=(to==='arrived'&&(c==='loaded'||c==='left'))||(to==='pouring'&&c==='arrived')||(to==='done'&&(c==='arrived'||c==='pouring'));
   if(!ok)return;
   var now=Date.now(),at=PQ.fmtTime(now);
   var rec={state:to,stateLog:(t.stateLog||[]).concat([{s:to,ts:now,at:at,by:'auto',byName:'تلقائي — من خطوات الصب'}])};
   rec[STAGE_FIELD[to]]=at;if(to==='pouring')rec.start=at;
   chain=chain.then(function(){return PQ.patchDoc(base+'/trucks/'+t.no,rec)});
  });
  return chain}).catch(function(){})}
/* pours assigned to this technician that are still open, newest scheduled first */
function openMine(pours,email){return(pours||[]).filter(function(p){return isOpen(p)&&mine(p,email)})
 .sort(function(a,b){return String(a.time||'99:99').localeCompare(String(b.time||'99:99'))||((a.createdAt||0)-(b.createdAt||0))})}
/* ---------- write ---------- */
function add(pid,p,k,o){o=o||{};
 var rec={k:k,at:o.at||Date.now(),by:PQ.email(),byName:(PQ.me()&&PQ.me().name)||PQ.email()};
 if(o.v!==undefined&&o.v!==null&&o.v!=='')rec.v=o.v;
 if(o.ty)rec.ty=o.ty;
 var path=PQ.labPath()+'/pq_pours/'+pid;
 return PQ.getDoc(path).then(function(fresh){
  var base=list(fresh||p);
  if(SINGLE[k])base=base.filter(function(s){return s.k!==k});
  base.push(rec);base=base.slice(-300);
  var last=base[base.length-1];
  return PQ.patchDoc(path,{steps:base,lastStep:{k:last.k,at:last.at,by:last.by,byName:last.byName},updatedAt:Date.now()}).then(function(){
   if(fresh){fresh.steps=base;fresh.lastStep=last}
   PQ.audit('pour-step',pid+'/'+k,label(k)+(rec.v?' — '+rec.v:''));
   if(k==='note'&&rec.ty==='fault'){var tx='عطل في صبة '+((p&&(p.code||p.disp))||'')+' ('+((p&&p.site)||'')+'): '+(rec.v||'');
    PQ.notifyRole('quality','fault',tx,{ref:pid});PQ.notifyRole('manager','fault',tx,{ref:pid})}
   var doc=fresh||p;
   return syncStages(pid,doc,k).then(function(){
    if(k==='ticket'&&doc&&isOpen(doc))return autoClose(doc,'ticket');
    return doc}).then(function(d){return d||doc})})})}
/* ---------- technician card ---------- */
function head(p,me,opt){opt=opt||{};
 var serial=(p&&(p.code||p.disp))||'';
 var op=(p&&p.f&&p.f.structure)||'';
 var h='<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap">'
  +'<div><h2 style="margin:0">'+(opt.title||'خطوات الصب')+'</h2>'
  +'<div class="pq-mut" style="font-size:12px">كل خطوة تتسجل بوقتها وباسم من سجلها، وتظهر عند مدير الجودة في نفس اللحظة.</div></div>'
  +'<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">'
  +(serial?'<span class="pq-chip b" dir="ltr">'+esc(serial)+'</span>':'')
  +(isOpen(p)?'<span class="pq-chip g">مفتوحة</span>':'<span class="pq-chip n">'+(p&&p.status==='approved'?'معتمدة':'مغلقة')+'</span>')
  +(opt.assign!==false&&PQ.hasAny(['manager','quality'])?'<button type="button" class="pq-btn sm" data-act="assign">إسناد فني</button>':'')
  +'</div></div>';
 if(p){var meta=[p.site?'الموقع: '+p.site:'',op?'العملية: '+op:'',p.date?'التاريخ: '+p.date:'',p.time?'الميعاد: '+p.time:''].filter(Boolean);
  if(meta.length)h+='<div class="pq-mut" style="margin-top:4px;font-size:12.5px">'+esc(meta.join(' · '))+'</div>';
  var tn=techNames(p);if(tn.length)h+='<div style="margin-top:5px;font-size:12.5px">المسندون: '+tn.map(function(n){return '<span class="pq-chip b">'+esc(n)+'</span>'}).join('')+'</div>'}
 return h}
function tile(p,ro,k){var d=def(k),s=lastOf(p,k),v=valHtml(s,p);
 if(d.ty==='tap')return '<div class="pqs-t'+(s?' done':'')+(ro?' ro':'')+'"><button type="button" class="pqs-btn-tap" data-act="tap" data-k="'+k+'"'+(ro?' disabled':'')+'>'
  +'<span class="pqs-l">'+esc(d.t)+'</span><span class="pqs-v">'+(s?esc(PQ.fmtTime(s.at))+(s.byName?' · '+esc(s.byName):''):(ro?'—':'اضغط عند الحدوث'))+'</span></button></div>';
 if(d.ty==='yesno')return '<div class="pqs-t'+(s?' done':'')+(ro?' ro':'')+'"><span class="pqs-l">'+esc(d.t)+'</span><span class="pqs-v">'+(s?(s.v?'نعم':'لا')+' '+esc(PQ.fmtTime(s.at)):'لسه متسجلتش')+'</span>'
  +(ro?'':'<div style="display:flex;gap:6px;margin-top:5px"><button type="button" class="pq-btn sm gr" data-act="sample" data-v="1" style="flex:1">نعم</button><button type="button" class="pq-btn sm ghost" data-act="sample" data-v="0" style="flex:1">لا</button></div>')+'</div>';
 if(d.ty==='temp')return '<div class="pqs-t'+(s?' done':'')+(ro?' ro':'')+'"><span class="pqs-l">'+esc(d.t)+'</span><span class="pqs-v">'+(s?esc(PQ.fmtNum(num(s.v)))+' °م '+esc(PQ.fmtTime(s.at)):'لسه متسجلتش')+'</span>'
  +(ro?'':'<div class="pqs-temp"><input class="pqs-in" inputmode="decimal" placeholder="°م" value="'+(s&&isFinite(num(s.v))?esc(num(s.v)):'')+'"><button type="button" class="pq-btn sm" data-act="temp">سجّل</button></div>')+'</div>';
 return '<div class="pqs-t'+(s?' done':'')+(ro?' ro':'')+'"><span class="pqs-l">'+esc(d.t)+'</span><span class="pqs-v">'+(s?v+' '+esc(PQ.fmtTime(s.at)):'مفيش إضافات أو أعطال')+'</span>'
  +(ro?'':'<button type="button" class="pq-btn sm or" data-act="notef" style="margin-top:5px">تسجيل</button>')+'</div>'}
function card(p,me,opt){opt=opt||{};if(!p)return'';
 var ro=!isOpen(p)||opt.readonly;
 var h='<div class="pq-card pqs-card" data-stepcard="'+esc(p._id||'')+'">'+head(p,me,opt);
 h+='<div class="pqs-grid">'+STEPS.map(function(d){return tile(p,ro,d.k)}).join('')+'</div>';
 if(!ro)h+='<div class="pqs-nf" data-nf><div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">'
  +'<select class="pqs-sel"><option value="add">إضافة (مواد / معالجة)</option><option value="fault">عطل / توقف</option><option value="note">ملاحظة</option></select>'
  +'<input class="pqs-in pqs-in-w" placeholder="اكتب التفاصيل"><button type="button" class="pq-btn sm gr" data-act="notesave">حفظ</button><button type="button" class="pq-btn ghost sm" data-act="notecancel">إلغاء</button></div></div>';
 h+='<div class="pqs-trks" data-trk="'+esc(p._id||'')+'" data-ro="'+(ro?1:0)+'"><div class="pqs-trks-h"><b>خانات الموقع لكل عربية</b>'
  +((p.f&&(p.f.sMin||p.f.sMax))?'<span class="pq-mut">مدى المواصفة للهبوط: '+esc(p.f.sMin||'—')+' إلى '+esc(p.f.sMax||'—')+' مم (من مواصفات الصبة)</span>':'')+'</div>'
  +'<div class="pqs-trk-list"><span class="pq-mut">جاري التحميل…</span></div></div>';
 h+='<div class="pqs-log">'+rowsHtml(p)+'</div></div>';
 return h}
/* compact live strip for the admin board: last step + time */
function strip(p){var a=list(p);if(!a.length)return '<span class="pq-chip n">لا خطوات</span>';
 var s=a[a.length-1],v=valHtml(s,p);
 return '<span class="pq-chip '+(s.k==='note'&&s.ty==='fault'?'r':'b')+'">'+esc(label(s.k))+' '+esc(PQ.fmtTime(s.at))+(v?' · '+v:'')+'</span>'}
/* ---------- per-truck site slump + cube count, recorded on the truck itself ---------- */
function trkFields(){
 return [['temp','حرارة الموقع (°م)','number'],['slump','هبوط الموقع (مم)','number'],['cubes','عدد المكعبات','number'],
  ['admixL','الإضافات (لتر)','number'],['stopMin','توقف (دقيقة)','number'],['stopReason','سبب التوقف','text'],['problems','مشاكل بالموقع','text']];
}
function trkMissing(t){
 return trkFields().filter(function(f){var k=f[0]==='cubes'?'cubesTaken':(f[0]==='temp'?'temp':f[0]);
  var v=t[k];return v===undefined||v===null||String(v).trim()===''}).map(function(f){return f[1].replace(/\s*\(.*\)$/,'')});
}
function trkRow(t,ro){
 var n=esc(t.no||''),plate=esc(t.plate||'');
 var miss=trkMissing(t);
 var head='<div class="pqs-trk-h"><b>#'+n+(plate?' · '+plate:'')+'</b>'+(t.qty?'<span class="pq-mut">'+esc(t.qty)+' م³</span>':'')
  +(miss.length?'<span class="pq-chip y">ناقص: '+esc(miss.join(' · '))+'</span>':'<span class="pq-chip g">مكتمل</span>')+'</div>';
 if(ro)return '<div class="pqs-trk" data-tr="'+n+'">'+head+'<div class="pqs-trk-v">'+trkFields().map(function(f){
  var k=f[0]==='cubes'?'cubesTaken':f[0];var v=t[k];
  return '<span>'+esc(f[1].replace(/\s*\(.*\)$/,''))+': <b>'+(v===undefined||v===null||v===''?'—':esc(v))+'</b></span>'}).join('')+'</div></div>';
 return '<div class="pqs-trk" data-tr="'+n+'">'+head
  +'<div class="pqs-trk-f">'+trkFields().map(function(f){
    var k=f[0]==='cubes'?'cubesTaken':f[0];var v=t[k];
    return '<label>'+esc(f[1])+'<input class="pqs-in" data-f="'+f[0]+'" type="'+f[2]+'"'+(f[2]==='number'?' step="any" inputmode="decimal" min="0"':'')+' value="'+esc(v==null?'':v)+'"></label>'}).join('')
  +'<button type="button" class="pq-btn sm gr" data-act="trksave">حفظ</button></div>'
  +'<div class="pqs-trk-s pq-mut"></div></div>';
}
function loadTrucks(root){
 [].forEach.call(root.querySelectorAll('[data-trk]'),function(box){
  var pid=box.getAttribute('data-trk'),p=root.__pqs&&root.__pqs.map[pid];if(!p)return;
  var listEl=box.querySelector('.pqs-trk-list');if(!listEl)return;
  var base=p._path||(PQ.labPath()+'/pq_pours/'+pid);
  PQ.listColl(base+'/trucks',200).then(function(ts){
   ts=(ts||[]).sort(function(a,b){return(+a.no||0)-(+b.no||0)});
   var ro=box.getAttribute('data-ro')==='1';
   listEl.innerHTML=ts.length?ts.map(function(t){return trkRow(t,ro)}).join('')
    :'<span class="pq-mut">مفيش عربيات مسجلة للصبة دي لسه — سجّل العربية من فورم «إضافة خلاطة» فوق.</span>';
  },function(e){listEl.innerHTML='<span class="pq-mut">تعذر تحميل عربيات الصبة.</span>'});
 });
}

/* ---------- wiring (delegated, so a re-render never needs re-binding) ---------- */
function wire(root,pours,me,onSaved){
 var map={};(pours||[]).forEach(function(p){if(p&&p._id)map[p._id]=p});
 root.__pqs={map:map,me:me,onSaved:onSaved};
 if(root.__pqsBound){loadTrucks(root);return}
 root.__pqsBound=1;loadTrucks(root);
 function rerender(cardEl,pid){var p=root.__pqs.map[pid];if(!p||!cardEl)return;
  var tmp=document.createElement('div');tmp.innerHTML=card(p,root.__pqs.me);
  var nw=tmp.firstChild;if(nw&&cardEl.parentNode)cardEl.parentNode.replaceChild(nw,cardEl);loadTrucks(root)}
 function fail(e){alert('فشل الحفظ: '+(e&&e.message||e))}
 root.addEventListener('click',function(ev){
  var b=ev.target.closest?ev.target.closest('[data-act]'):null;if(!b||!root.contains(b))return;
  var cardEl=b.closest('[data-stepcard]');var pid=cardEl&&cardEl.getAttribute('data-stepcard');
  var p=pid&&root.__pqs.map[pid];var act=b.getAttribute('data-act');
  if(act==='assign'){ev.preventDefault();if(p)assign(p,root.__pqs.me,function(){if(root.__pqs.onSaved)root.__pqs.onSaved(null)});return}
  if(!p)return;
  function done(upd){if(upd&&upd._id)root.__pqs.map[pid]=upd;rerender(cardEl,pid);if(root.__pqs.onSaved)root.__pqs.onSaved(upd)}
  if(act==='tap'){var k=b.getAttribute('data-k');var cur=lastOf(p,k);
   if(cur&&!confirm('«'+label(k)+'» متسجلة الساعة '+PQ.fmtTime(cur.at)+'. تحدّث وقتها للوقت الحالي؟'))return;
   add(pid,p,k,{}).then(done,fail);return}
  if(act==='sample'){add(pid,p,'sample',{v:b.getAttribute('data-v')==='1'}).then(done,fail);return}
  if(act==='temp'){var inp=cardEl.querySelector('.pqs-in');var v=inp&&inp.value.trim();
   if(!v)return alert('اكتب حرارة الخرسانة.');if(!isFinite(num(v)))return alert('اكتب رقم صحيح للحرارة.');
   add(pid,p,'temp',{v:num(v)}).then(done,fail);return}
  if(act==='trksave'){
   var rowEl=b.closest('.pqs-trk');if(!rowEl)return;
   var tno=rowEl.getAttribute('data-tr');
   var vals={},bad=null;
   [].forEach.call(rowEl.querySelectorAll('[data-f]'),function(i){
    var k=i.getAttribute('data-f'),v=i.value.trim();
    if(v!==''&&k!=='stopReason'&&k!=='problems'&&!isFinite(num(v)))bad=i.previousSibling?i.previousSibling.textContent:'';
    if(k==='cubes')vals.cubesTaken=v;else vals[k]=v;
   });
   if(bad)return alert('اكتب رقم صحيح في: '+bad);
   var tpath=(p._path||(PQ.labPath()+'/pq_pours/'+pid))+'/trucks/'+tno;
   vals.slumpBy=PQ.email();vals.slumpAt=Date.now();
   b.disabled=true;
   PQ.patchDoc(tpath,vals).then(function(){
    PQ.audit('truck-site',pid+'/'+tno,'خانات الموقع للخلاطة '+tno);
    rowEl.classList.add('saved');var sEl=rowEl.querySelector('.pqs-trk-s');
    if(sEl){sEl.textContent='اتحفظ '+PQ.fmtTime(Date.now());sEl.style.color='#15803d'}
    if(root.__pqs.onSaved)root.__pqs.onSaved(null);
   },fail).then(function(){b.disabled=false});
   return}
  if(act==='notef'){var nf=cardEl.querySelector('[data-nf]');if(nf)nf.classList.toggle('on');return}
  if(act==='notecancel'){var nf2=cardEl.querySelector('[data-nf]');if(nf2){nf2.classList.remove('on');var i2=nf2.querySelector('.pqs-in-w');if(i2)i2.value=''}return}
  if(act==='notesave'){var nf3=cardEl.querySelector('[data-nf]');if(!nf3)return;
   var ty=nf3.querySelector('.pqs-sel').value,txt=nf3.querySelector('.pqs-in-w').value.trim();
   if(!txt)return alert('اكتب تفاصيل الإضافة أو العطل.');
   add(pid,p,'note',{ty:ty,v:txt}).then(done,fail);return}
 });
}
/* ---------- admin: assign technicians to this pour from his own screen ---------- */
function assign(p,me,after){
 var old=document.getElementById('pqs-assign');if(old){old.remove();return}
 if(!p||!p._id)return;
 var box=document.createElement('div');box.id='pqs-assign';box.className='pq-card';box.style.border='2px solid var(--pq-navy)';
 box.innerHTML='<h3 style="margin:0 0 6px">إسناد فنيين — صبة '+esc(p.code||p.disp||'')+'</h3><div class="pq-mut">أي فني تختاره يظهر عنده الصبة أول ما يفتح التطبيق، ويسجل خطواتها من شاشته. لا يوجد حد أقصى.</div><div id="pqs-asl" style="margin-top:8px"><span class="pq-mut">جارٍ التحميل…</span></div>'
  +'<div style="display:flex;gap:8px;margin-top:10px"><button type="button" class="pq-btn sm gr" id="pqs-asok">حفظ وإشعار الفنيين</button><button type="button" class="pq-btn ghost sm" id="pqs-asno">إلغاء</button></div>';
 var host=document.getElementById('pq-root')||document.body;host.insertBefore(box,host.firstChild);
 box.querySelector('#pqs-asno').onclick=function(){box.remove()};
 var cur=(p.techs||[]).slice(),tn=p.techNames||{};
 PQ.query('station_users',[{f:'lab',v:PQ.lab()}],null,100).then(function(us){
  var techs=(us||[]).filter(function(u){return u.active!==false&&(u.role==='technician'||(u.xroles||[]).indexOf('technician')>=0)});
  return PQ.listColl(PQ.labPath()+'/pq_pours',500).catch(function(){return[]}).then(function(ps){
   var busy={};(ps||[]).forEach(function(x){if(x._id!==p._id&&x.status==='open')(x.techs||[]).forEach(function(t){busy[t]=x.code||x.disp})});
   var l=box.querySelector('#pqs-asl');
   l.innerHTML=techs.length?techs.map(function(t){
    var on=cur.indexOf(t._id)>=0,b=busy[t._id];
    return '<label style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 4px;border-bottom:1px solid var(--pq-line);cursor:pointer">'
     +'<span style="display:flex;align-items:center;gap:8px"><input type="checkbox" class="pqs-asck" value="'+esc(t._id)+'" data-nm="'+esc(t.name||t._id)+'"'+(on?' checked':'')+'> <b>'+esc(t.name||t._id)+'</b></span>'
     +'<span class="pq-chip '+(t.leave?'r':b?'o':'g')+'">'+(t.leave?'إجازة':b?'مشغول — '+esc(b):'متاح')+'</span></label>'}).join('')
    : '<span class="pq-mut">مفيش فنيين مسجلين في المحطة. يضيفهم مدير المحطة من شاشة المستخدمين والأدوار.</span>';
  })
 }).then(function(){
  box.querySelector('#pqs-asok').onclick=function(){
   var sel=[],nm={};[].forEach.call(box.querySelectorAll('.pqs-asck'),function(c){if(c.checked){sel.push(c.value);nm[c.value]=c.getAttribute('data-nm')}});
   var added=sel.filter(function(t){return cur.indexOf(t)<0});
   box.querySelector('#pqs-asok').textContent='جارٍ الحفظ…';
   PQ.patchDoc(PQ.labPath()+'/pq_pours/'+p._id,{techs:sel,techNames:nm,updatedAt:Date.now()}).then(function(){
    p.techs=sel;p.techNames=nm;
    return PQ.audit('assign-techs',p._id,(p.code||p.disp||'')+' — المسندون: '+(sel.length?sel.join('، '):'لا أحد'))
   }).then(function(){
    var ch=Promise.resolve();added.forEach(function(t){ch=ch.then(function(){return PQ.notify(t,'assign','تم تكليفك: صبة '+((p.code||p.disp)||'')+' — '+((p.site||''))+(p.time?' ('+p.time+')':''),{ref:p._id})})});return ch
   }).then(function(){box.remove();if(after)after()},function(e){box.querySelector('#pqs-asok').textContent='حفظ وإشعار الفنيين';alert('فشل الحفظ: '+(e&&e.message||e))})};
 },function(e){box.querySelector('#pqs-asl').innerHTML='<span style="color:#b91c1c">تعذر تحميل الفنيين: '+esc(e&&e.message||e)+'</span>'});
}
window.PQS={STEPS:STEPS,label:label,list:list,lastOf:lastOf,tempVerdict:tempVerdict,rows:rowsHtml,card:card,strip:strip,wire:wire,add:add,assign:assign,isOpen:isOpen,mine:mine,openMine:openMine,techNames:techNames,autoClose:autoClose,sweep:sweep,pourStart:startAt,closeReasonText:closeReasonText,syncStages:syncStages,AUTO_MS:AUTO_MS};
})();
