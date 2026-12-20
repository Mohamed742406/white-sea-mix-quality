/* شاشة فني الموقع: عربية واحدة في المرة، وكل حقولها في كارت واحد.
   الطلب (مهندس المحطة، 20 ديسمبر): كل عربية كارت كامل فيه زمن الوصول وبداية ونهاية الصب وحرارة الوصول
   وهبوط الموقع وعدد المكعبات والإضافات والتوقفات والملاحظات، وأول ما يخلص العربية الصفحة تفتح من جديد
   للعربية اللي بعدها جوه نفس الصبة، والعربية اللي خلصت تنزل لقايمة مختصرة تحت — مش تفضل مفتوحة فوق.
   البيانات بتتكتب على نفس مستند الخلاطة (pq_pours/{id}/trucks/{no}) اللي بيقرأه المدير ولوحة المتابعة،
   فمفيش أي سجل جديد ولا نسخة تانية من نفس المعلومة. */
(function(){
if(window.PQSITE)return;
var CUR='',DIRTY=false,NEW=false,MSG='';
function esc(s){return PQ.esc(s)}
function num(v){var x=parseFloat(String(v==null?'':v).replace(',','.'));return isFinite(x)?x:NaN}
function isDone(t){return !!(t&&(t.fin||t.doneAt))}
function byNo(a,b){return(+a.no||0)-(+b.no||0)}
function pending(trucks){return(trucks||[]).filter(function(t){return t&&!t.offline&&!isDone(t)&&!t.rejected}).sort(byNo)}
function all(trucks){return(trucks||[]).slice().sort(byNo)}
function current(trucks){
 if(CUR){var f=all(trucks).filter(function(t){return String(t.no)===CUR})[0];if(f)return f}
 return pending(trucks)[0]||null}
function nowTime(){return PQ.fmtTime(Date.now())}
/* الوقت بيتكتب بأرقام إنجليزي زي باقي المنصة: 930 أو 9:30 أو 09:30 → 09:30 */
function tm(v){v=String(v==null?'':v).trim();if(!v)return '';
 var a=v.match(/^(\d{1,2})[:.](\d{2})$/);if(a)return('0'+a[1]).slice(-2)+':'+a[2];
 var b=v.match(/^(\d{1,2})(\d{2})$/);if(b)return('0'+b[1]).slice(-2)+':'+b[2];
 var c=v.match(/^(\d{1,2})$/);if(c)return('0'+c[1]).slice(-2)+':00';return v}
function stateOf(t){return t.state||(t.fin?'done':(t.arr?'arrived':'loaded'))}
var ADV={loaded:0,left:1,arrived:2,pouring:3,done:4};
function times(t){
 return '<div class="pss-times">'
  +tcell('arr','زمن الوصول',t.arr)
  +tcell('start','بداية الصب',t.start||t.pourAt)
  +tcell('fin','انتهاء الصب',t.fin)
  +'</div>'}
function tcell(k,label,v){
 return '<div class="pss-time'+(v?' on':'')+'" data-cell="'+k+'">'
  +'<span class="pss-tl">'+esc(label)+'</span>'
  +'<input id="pss-'+k+'" type="text" dir="ltr" inputmode="numeric" maxlength="5" placeholder="--:--" value="'+esc(v||'')+'" aria-label="'+esc(label)+'">'
  +'<button type="button" class="pq-btn sm ghost" data-pss="now" data-k="'+k+'">الآن</button>'
  +'</div>'}
function fld(id,label,val,type,hint){
 return '<div class="pq-f"><label>'+esc(label)+'</label><input id="'+id+'"'+(type?' type="'+type+'" step="any" inputmode="decimal" min="0"':'')+' value="'+esc(val==null?'':val)+'">'+(hint?'<div class="pq-mut" style="font-size:11px">'+hint+'</div>':'')+'</div>'}
function tinput(id,label,val){
 return '<div class="pq-f"><label>'+esc(label)+'</label><input id="'+id+'" type="text" dir="ltr" inputmode="numeric" maxlength="5" placeholder="--:--" value="'+esc(val==null?'':val)+'"></div>'}
function txt(id,label,val){
 return '<div class="pq-f"><label>'+esc(label)+'</label><input id="'+id+'" value="'+esc(val==null?'':val)+'"></div>'}

/* ---------- كارت العربية الحالية ---------- */
function card(pour,t,opt){
 opt=opt||{};
 var ro=!!opt.readonly||!!(t&&t.offline);
 var isNew=!t;
 var no=isNew?'':String(t.no||'');
 var f=(pour&&pour.f)||{};
 var spec=(f.sMin||f.sMax)?('مدى المواصفة: '+esc(f.sMin||'—')+' إلى '+esc(f.sMax||'—')+' مم'):'';
 var h='<div class="pq-card pss-card" data-pss="card" data-no="'+esc(no)+'">';
 h+='<div class="pss-h"><div><h2>'+(isNew?'خلاطة جديدة':'الخلاطة رقم '+esc(no))+'</h2>'
  +'<div class="pq-mut">صبة '+esc((pour&&(pour.disp||pour.code))||'')+' · '+esc((pour&&pour.site)||'')+(f.mix?' · خلطة '+esc(f.mix):'')+'</div></div>'
  +(isNew?'<span class="pq-chip o">لم تُسجل بعد</span>':(isDone(t)?'<span class="pq-chip g">انتهت</span>':'<span class="pq-chip y">جارية</span>'))+'</div>';
 /* بيانات المحطة أو المسح: للقراءة، وبتتكتب لو العربية جديدة أو ناقصة البيانات */
 if(isNew||!t.plate||!t.qty){
  h+='<div class="pq-grid c2">'+fld('pss-plate','رقم السيارة',isNew?'':t.plate)+fld('pss-qty','الكمية (م³)',isNew?'':t.qty,'number')
   +fld('pss-driver','اسم السائق',isNew?'':t.driver)+tinput('pss-load','وقت التحميل من المحطة',isNew?'':t.load)+'</div>';
 }else{
  var chips='<span class="pq-chip b" dir="ltr">'+esc(t.plate)+'</span>'
   +(t.qty?'<span class="pq-chip n">'+esc(t.qty)+' م³</span>':'')
   +(t.driver?'<span class="pq-chip n">السائق: '+esc(t.driver)+'</span>':'')
   +(t.load?'<span class="pq-chip n" dir="ltr">تحميل '+esc(t.load)+'</span>':'')
   +(t.tempPlant?'<span class="pq-chip n">حرارة المحطة '+esc(t.tempPlant)+' °م</span>':'')
   +(t.slumpPlant?'<span class="pq-chip n">هبوط المحطة '+esc(t.slumpPlant)+' مم</span>':'');
  h+='<div class="pss-id">'+chips+'</div>';
  if(t.plantIssue)h+='<div class="pq-mut" style="margin-top:4px;color:var(--pq-amber)">المحطة: '+esc(t.plantIssue)+(t.plantIssueNote?' — '+esc(t.plantIssueNote):'')+'</div>';
 }
 h+='<div class="pss-sec-t">الأوقات</div>'+times(isNew?{}:t);
 h+='<div class="pss-sec-t">قراءات الموقع</div><div class="pss-read">'
  +fld('pss-temp','حرارة الوصول (°م)',isNew?'':t.temp,'number')
  +fld('pss-slump','هبوط الموقع (مم)',isNew?'':t.slump,'number',spec)
  +fld('pss-admix','الإضافات (لتر)',isNew?'':t.admixL,'number')+'</div>';
 h+='<div class="pq-grid c2" style="margin-top:8px">'
  +fld('pss-stop','مدة التوقف (دقيقة)',isNew?'':t.stopMin,'number')
  +txt('pss-stopwhy','سبب التوقف',isNew?'':t.stopReason)+'</div>';
 h+='<div class="pss-sec-t">المكعبات</div>'+cubes(pour,t,opt);
 h+='<div style="margin-top:8px">'+txt('pss-problems','مشاكل حدثت بالموقع',isNew?'':t.problems)+'</div>';
 h+='<div class="pq-f" style="margin-top:8px"><label>ملاحظات</label><textarea id="pss-note" rows="2">'+esc(isNew?'':(t.note||''))+'</textarea></div>';
 function freeze(x){return ro?x.replace(/<input /g,'<input disabled ').replace(/<textarea /g,'<textarea disabled ').replace(/data-pss="now"/g,'data-pss="nowoff"'):x}
 if(ro){h+='<div class="pq-note blue" style="margin-top:12px">الصبة مغلقة — البيانات للعرض فقط. مدير المحطة أو مدير الجودة يقدر يعيد فتحها لو فيه تصحيح.</div>';return freeze(h)+'</div>'}
 h+='<div class="pss-acts">'
  +'<button type="button" class="pq-btn gr block" data-pss="save" data-next="1">'+(isNew?'حفظ الخلاطة وفتح التالية':'حفظ الخلاطة وفتح التالية')+'</button>'
  +'<button type="button" class="pq-btn ghost" data-pss="save">حفظ فقط</button>'
  +(isNew?'<button type="button" class="pq-btn ghost" data-pss="cancel">إلغاء</button>':'')
  +'</div>';
 h+='<div class="pq-mut" style="margin-top:8px;font-size:11.5px">يُسجَّل الحفظ في نفس سجل الخلاطة الذي يراه مدير المحطة ومدير الجودة، ويحرّك مرحلة الخلاطة في لوحة متابعة الخلاطات. عند انقطاع الإنترنت يُحفظ على الجهاز ويُرفع تلقائياً.</div>';
 return freeze(h)+'</div>'}

function cubes(pour,t,opt){
 var have=(opt.sets||[]).filter(function(s){return String(s.truckNo)===String(t&&t.no)});
 if(t&&have.length){
  var tot=have.reduce(function(n,s){return n+(+s.count||0)},0);
  return '<div class="pss-cubes"><b>'+esc(tot)+' مكعبات مسجلة</b> <span class="pq-mut">'
   +have.map(function(s){return esc((s.cubeCodes||[]).join(' ')||s.sampleCode||'')+' ('+(s.age||'')+' يوم)'}).join(' · ')+'</span></div>'}
 var plan=(pour&&pour.agesPlan)||{};
 var ages=Object.keys(plan).filter(function(a){return +plan[a]>0});
 if(!ages.length)ages=['3','7','28'];
 var v=(t&&t._ageCnt)||{};
 var planTxt=ages.filter(function(a){return +plan[a]>0}).map(function(a){return a+' يوم: '+plan[a]}).join(' · ');
 return '<div class="pss-cubes"><div class="pq-mut" style="margin-bottom:4px">عدد المكعبات المأخوذة من هذه الخلاطة لكل عمر — تُولَّد لها أكواد ومواعيد كسر تلقائياً.</div>'
  +'<div class="pss-ages">'+ages.map(function(a){
    return '<label>'+esc(a)+' يوم<input id="pss-age-'+esc(a)+'" type="number" min="0" step="1" inputmode="numeric" value="'+esc(v[a]!=null?v[a]:0)+'"></label>'}).join('')+'</div>'
  +'<div class="pq-mut" style="margin-top:4px">الإجمالي: <b id="pss-cubetot">0</b> مكعبة'+(planTxt?' · خطة الصبة: '+esc(planTxt):'')+'</div></div>'}

/* ---------- قايمة العربيات: المفتوحة شرائح فوق، واللي خلصت سطور مختصرة تحت ---------- */
function chips(pour,trucks,cur){
 var p=pending(trucks),d=all(trucks).filter(isDone);
 if(!p.length&&!d.length)return '';
 var h='<div class="pq-card pss-strip"><div class="pss-strip-h"><b>خلاطات الصبة</b><span class="pq-mut">'+all(trucks).length+' خلاطة · '+p.length+' في الانتظار · '+d.length+' انتهت</span></div><div class="pss-chips">';
 h+=all(trucks).map(function(t){
  var on=cur&&String(cur.no)===String(t.no),cls=isDone(t)?'g':(on?'o':'n');
  return '<button type="button" class="pss-chip '+cls+(on?' on':'')+'" data-pss="pick" data-no="'+esc(t.no)+'">#'+esc(t.no)+(t.plate?' · '+esc(t.plate):'')+(isDone(t)?' ✓':'')+'</button>'}).join('');
 h+='<button type="button" class="pss-chip add" data-pss="new">+ خلاطة جديدة</button></div></div>';
 return h}

function doneList(pour,trucks){
 var d=all(trucks).filter(isDone);
 if(!d.length)return '';
 return '<div class="pq-card pss-done"><h2>الخلاطات التي انتهت ('+d.length+')</h2>'
  +d.map(function(t){
   var bits=[t.arr?'وصول '+t.arr:'',(t.start||t.pourAt)?'صب '+(t.start||t.pourAt)+(t.fin?' – '+t.fin:''):'',t.temp?'حرارة '+t.temp+'°':'',t.slump?'هبوط '+t.slump+' مم':'',t.cubesTaken?t.cubesTaken+' مكعبات':'',t.stopMin?'توقف '+t.stopMin+' د':''].filter(Boolean);
   return '<div class="pss-drow"><b>#'+esc(t.no)+(t.plate?' · '+esc(t.plate):'')+'</b><span class="pq-mut">'+esc(bits.join(' · '))+'</span><button type="button" class="pq-btn sm ghost" data-pss="pick" data-no="'+esc(t.no)+'">فتح</button></div>'}).join('')
  +'</div>'}

function emptyCard(pour){
 return '<div class="pq-card"><h2>لا توجد خلاطات في الانتظار</h2><div class="pq-mut">كل خلاطات هذه الصبة سُجِّلت وانتهت. إذا وصلت خلاطة جديدة، سجّلها من الزر أدناه.</div>'
  +'<button type="button" class="pq-btn gr" data-pss="new" style="margin-top:10px">+ خلاطة جديدة</button></div>'}

/* ---------- الواجهة ---------- */
function view(pour,trucks,me,opt){
 opt=opt||{};
 var cur=NEW?null:current(trucks);
 var h=MSG?('<div class="pq-note blue" style="margin-bottom:10px">'+esc(MSG)+'</div>'):'';
 h+=chips(pour,trucks,cur);
 h+=NEW?card(pour,null,opt):(cur?card(pour,cur,opt):emptyCard(pour));
 h+=doneList(pour,trucks);
 return h}

/* ---------- الحفظ ---------- */
function read(cardEl){
 function v(id){var e=cardEl.querySelector('#'+id);return e?String(e.value||'').trim():null}
 function has(id){return !!cardEl.querySelector('#'+id)}
 var rec={};
 if(has('pss-plate')){rec.plate=v('pss-plate');rec.qty=v('pss-qty');rec.driver=v('pss-driver');if(has('pss-load'))rec.load=tm(v('pss-load'))}
 ['arr','start','fin'].forEach(function(k){if(has('pss-'+k)){rec[k]=tm(v('pss-'+k))}});
 if(has('pss-temp'))rec.temp=v('pss-temp');
 if(has('pss-slump'))rec.slump=v('pss-slump');
 if(has('pss-admix'))rec.admixL=v('pss-admix');
 if(has('pss-stop'))rec.stopMin=v('pss-stop');
 if(has('pss-stopwhy'))rec.stopReason=v('pss-stopwhy');
 if(has('pss-problems'))rec.problems=v('pss-problems');
 if(has('pss-note'))rec.note=v('pss-note');
 var ageCnt={},cubes=0;
 [].forEach.call(cardEl.querySelectorAll('[id^="pss-age-"]'),function(i){var a=i.id.replace('pss-age-','');var n=parseInt(i.value,10)||0;if(n>0){ageCnt[a]=n;cubes+=n}});
 rec._ageCnt=ageCnt;rec._cubes=cubes;
 return rec}

function validate(rec,isNew){
 if(isNew&&!rec.plate)return 'اكتب رقم السيارة.';
 if(isNew&&!rec.qty)return 'اكتب الكمية بالمتر المكعب.';
 var bad=null;
 ['arr','start','fin','load'].forEach(function(k){var v=rec[k];if(v&&!/^\d{1,2}:\d{2}/.test(v))bad=bad||k});
 if(bad)return 'اكتب الوقت بصيغة الساعة:الدقيقة.';
 ['temp','slump','admixL','stopMin'].forEach(function(k){var v=rec[k];if(v!==''&&v!=null&&!isFinite(num(v)))bad=bad||k});
 if(bad)return 'اكتب رقم صحيح في الخانات الرقمية.';
 if(rec.arr&&rec.fin&&rec.arr>rec.fin)return 'وقت الوصول بعد انتهاء الصب — راجع الأوقات.';
 if(rec.start&&rec.fin&&rec.start>rec.fin)return 'بداية الصب بعد انتهاء الصب — راجع الأوقات.';
 return null}

/* خطوات الصبة (اللي بيشوفها المدير في «مواقع الصب المتاحة»): تتكتب مرة واحدة من غير ما الفني يفتح قايمة تانية */
function pourStep(pour,k){
 if(!pour||!pour._id)return Promise.resolve();
 var have=((pour.steps)||[]).filter(function(s){return s&&s.k===k});
 if(have.length)return Promise.resolve();
 var rec={k:k,at:Date.now(),by:PQ.email(),byName:(PQ.me()&&PQ.me().name)||PQ.email(),auto:true};
 var steps=((pour.steps)||[]).slice();steps.push(rec);steps=steps.slice(-300);
 return PQ.patchDoc(PQ.labPath()+'/pq_pours/'+pour._id,{steps:steps,lastStep:{k:k,at:rec.at,by:rec.by,byName:rec.byName},updatedAt:Date.now()}).then(function(){pour.steps=steps},function(){})}

/* مرحلة الخلاطة في لوحة المتابعة: تتقدم للأمام بس، وباسم الفني */
function stageRec(t,rec){
 var ns=rec.fin?'done':(rec.start?'pouring':(rec.arr?'arrived':null));
 if(!ns)return null;
 var c=stateOf(t||{});
 if((ADV[ns]||0)<=(ADV[c]||0))return null;
 var now=Date.now(),at=PQ.fmtTime(now);
 var who={by:PQ.email(),byName:(PQ.me()&&PQ.me().name)||PQ.email()};
 var log=((t&&t.stateLog)||[]).slice();
 ['arrived','pouring','done'].forEach(function(k){
  if((ADV[k]||0)<=(ADV[c]||0)||(ADV[k]||0)>(ADV[ns]||0))return;
  var e={s:k,ts:now,at:at};Object.keys(who).forEach(function(x){e[x]=who[x]});log.push(e)});
 var out={state:ns,stateLog:log};
 if(ns==='arrived')out.arr=rec.arr||at;
 if(ns==='pouring'){out.pourAt=rec.start||at;out.start=rec.start||at}
 if(ns==='done'){out.fin=rec.fin||at}
 return out}

function save(root,pour,trucks,me,api,next){
 var cardEl=root.querySelector('[data-pss="card"]');if(!cardEl)return;
 var isNew=!cardEl.getAttribute('data-no');
 var rec=read(cardEl);
 var err=validate(rec,isNew);if(err)return alert(err);
 var ageCnt=rec._ageCnt,cubes=rec._cubes;delete rec._ageCnt;delete rec._cubes;
 var btn=cardEl.querySelector('[data-pss="save"]');if(btn)btn.disabled=true;
 var t=isNew?null:trucks.filter(function(x){return String(x.no)===cardEl.getAttribute('data-no')})[0];
 if(cubes>0)rec.cubesTaken=cubes;
 if(rec.fin)rec.doneAt=Date.now(),rec.doneBy=PQ.email();
 Object.keys(rec).forEach(function(k){if(rec[k]===''&&k!=='plate'&&k!=='qty'&&k!=='driver')delete rec[k]});
 rec.updatedAt=Date.now();
 var p;
 if(isNew){
  if(pour&&pour.f&&pour.f.mix&&!rec.mix)rec.mix=pour.f.mix;
  p=(api.addTruck?api.addTruck(rec,ageCnt):Promise.reject(new Error('no addTruck')))
   .then(function(r){
    if(!r||r.offline||!r.no)return r;
    var extra=stageRec({},rec)||{};
    if(rec.fin){extra.doneAt=rec.doneAt;extra.doneBy=rec.doneBy}
    if(!Object.keys(extra).length)return r;
    return PQ.patchDoc(PQ.labPath()+'/pq_pours/'+pour._id+'/trucks/'+r.no,extra).then(function(){return r},function(){return r})});
 }else{
  var no=t.no;
  var extra=stageRec(t,rec)||{};
  Object.keys(extra).forEach(function(k){rec[k]=extra[k]});
  p=PQ.patchDoc(PQ.labPath()+'/pq_pours/'+pour._id+'/trucks/'+no,rec).then(function(){
   return PQ.audit('truck-site',pour._id+'/'+no,'تسجيل الخلاطة '+(t.plate||no)+' من فني الموقع')}).then(function(){
   if(rec.arr)return pourStep(pour,'arrive');
   return null}).then(function(){
   if(rec.start)return pourStep(pour,'start');
   return null}).then(function(){
   if(rec.fin&&all(trucks).every(function(x){return String(x.no)===String(no)||isDone(x)}))return pourStep(pour,'end');
   return null}).then(function(){
   if(ageCnt&&Object.keys(ageCnt).length&&api.makeSets)return api.makeSets(no,ageCnt).catch(function(){});
   return null});
 }
 p.then(function(){
  MSG=isNew?'حُفظت الخلاطة الجديدة. الصفحة جاهزة للخلاطة التالية.':('حُفظت الخلاطة رقم '+cardEl.getAttribute('data-no')+(rec.fin?' وانتهت':'')+'.');
  if(next){CUR='';NEW=false}
  DIRTY=false;
  if(api.reload)return api.reload();
 },function(e){if(btn)btn.disabled=false;alert('فشل الحفظ: '+(e&&e.message||e))})}

/* ---------- الربط ---------- */
function wire(root,pour,trucks,me,api){
 root.__pss={pour:pour,trucks:trucks,me:me,api:api};
 var cardEl=root.querySelector('[data-pss="card"]');
 if(cardEl){
  cardEl.addEventListener('input',function(){DIRTY=true});
  cardEl.addEventListener('change',function(ev){DIRTY=true;tot();
   var i=ev.target;if(i&&i.id&&/^pss-(arr|start|fin|load)$/.test(i.id)){var n=tm(i.value);if(n!==i.value)i.value=n;
    var c=i.closest('.pss-time');if(c)c.classList.toggle('on',!!n)}});
  tot();
 }
 if(root.__pssBound)return;root.__pssBound=1;
 root.addEventListener('click',function(ev){
  var st=root.__pss||{};
  var b=ev.target.closest?ev.target.closest('[data-pss]'):null;if(!b||!root.contains(b))return;
  var act=b.getAttribute('data-pss');
  if(act==='now'){var k=b.getAttribute('data-k');var i=root.querySelector('#pss-'+k);if(i){i.value=nowTime();DIRTY=true;var c=i.closest('.pss-time');if(c)c.classList.add('on')}return}
  if(act==='pick'){CUR=b.getAttribute('data-no');NEW=false;DIRTY=false;MSG='';if(st.api&&st.api.reload)st.api.reload();return}
  if(act==='new'){NEW=true;CUR='';DIRTY=false;MSG='';if(st.api&&st.api.reload)st.api.reload();return}
  if(act==='cancel'){NEW=false;DIRTY=false;MSG='';if(st.api&&st.api.reload)st.api.reload();return}
  if(act==='save'){save(root,st.pour,st.trucks,st.me,st.api||{},b.getAttribute('data-next')==='1');return}
 });
 function tot(){var n=0;[].forEach.call(root.querySelectorAll('[id^="pss-age-"]'),function(i){n+=parseInt(i.value,10)||0});
  var el=root.querySelector('#pss-cubetot');if(el)el.textContent=String(n)}}

function isDirty(){return DIRTY}
function open(no){CUR=String(no);NEW=false;DIRTY=false;MSG=''}
function say(t){MSG=t||''}
function reset(){CUR='';NEW=false;DIRTY=false;MSG=''}
window.PQSITE={view:view,wire:wire,current:current,isDirty:isDirty,reset:reset,open:open,say:say,isDone:isDone,pending:pending,read:read,validate:validate,card:card};
})();
