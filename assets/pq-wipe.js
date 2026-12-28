/* «مسح البيانات والبدء من جديد» — مدير المحطة فقط.
   الترتيب مقصود ولا يمكن تجاوزه: نسخة احتياطية كاملة تتحفظ على جهاز المستخدم → تحقق إن النسخة مطابقة
   للوضع الحالي على السيرفر → اختيار النطاق → تأكيد بالكتابة → المسح → تسجيل العملية في سجل التعديلات.
   مفيش أي حذف على السيرفر قبل الخطوتين الأوليين. */
(function(){
var root=document.getElementById('pq-root');
var me=null,WORD='امسح البيانات',WORD2='تجريبي',LIVE=null;
/* شبكة أمان: لو المتصفح ما بعتش حدث الإدخال (لصق، لوحة مفاتيح عربية، ملء تلقائي) الحالة بتتحدّث كل نص ثانية */
setInterval(function(){try{if(LIVE)LIVE()}catch(e){}},500);
var S={counts:null,countsAt:0,snap:null,snapName:'',snapSize:0,verified:false,saved:false,busy:false,last:null,result:null,restoreRes:null,noBackup:false};
function esc(s){return PQ.esc(s)}
function n0(v){v=+v||0;return v.toLocaleString('en-US')}
function mb(b){return (b/1048576>=0.1?(Math.round(b/1048576*10)/10)+' ميجا':Math.round(b/1024)+' ك.ب')}
function el(id){return document.getElementById(id)}
function setStatus(t){var x=el('wp-step');if(x)x.textContent=t||''}
function chip(t,k){return '<span class="pq-chip '+(k||'n')+'">'+esc(t)+'</span>'}
/* مقارنة الكلمة المكتوبة: كانت مقارنة حرفية، فأي فرق في التشكيل أو نوع الألف أو مسافة زيادة
   كان بيسيب الزر مقفول من غير ما المستخدم يعرف ليه. بنطبّع النصين قبل المقارنة. */
function norm(s){return String(s==null?'':s)
 .replace(/[\u064B-\u0652\u0670\u0640]/g,'')
 .replace(/[\u0623\u0625\u0622\u0671]/g,'\u0627')
 .replace(/\u0649/g,'\u064A')
 .replace(/\u0629/g,'\u0647')
 .replace(/[\u200E\u200F\u202A-\u202E\u00A0]/g,'')
 .replace(/[\u00AB\u00BB"\u201C\u201D\u2018\u2019']/g,'')
 .replace(/\s+/g,' ').trim()}
function eqWord(v,w){return !!norm(v)&&norm(v)===norm(w)}

/* ---------- gate ---------- */
function isManager(m){return !!m&&(m.role==='manager'||(m.xroles||[]).indexOf('manager')>=0)}
function deny(){root.innerHTML='<div class="pq-card" style="text-align:center;max-width:520px;margin:40px auto"><div style="font-size:40px">🔒</div>'
 +'<h2>الصفحة دي لمدير المحطة بس</h2><div class="pq-mut">مسح البيانات بيغيّر كل أرقام المنصة، فمتاح لمدير المحطة وحده. لو محتاج مسح بيانات تجريبية، اطلبها منه.</div>'
 +'<div style="margin-top:12px"><a class="pq-btn" href="pq-home.html">الرجوع للرئيسية</a></div></div>'}

/* ---------- counts ---------- */
function opBuckets(c){var op=0,keep=0;Object.keys(c.buckets||{}).forEach(function(b){var x=c.buckets[b];
 if(x.kind)op+=x.live;else keep+=x.live});return{op:op,keep:keep}}
function countsHtml(c){
 if(!c)return '<div class="pq-mut">جارٍ قراءة البيانات من السيرفر…</div>';
 var ob=opBuckets(c);
 var rows=[['الصبات',c.pours,'pours'],['العربيات (الخلاطات)',c.trucks,'trucks'],['مجموعات العينات',c.sets,'sets'],
  ['المكعبات ونتائجها',c.cubes,'cubes'],['صور الصب',c.photos,'photos'],['بلاغات المواقع',c.complaints,'complaints'],
  ['اختبارات المواد',c.mtests,'mtests'],['خلطات تجريبية (F18)',c.f18,'f18'],['أيام جدول التوزيع',c.sched,'sched'],
  ['حركات المخزون والإنتاج والهالك',ob.op,'stock'],['الإشعارات المسجلة',c.notify||0,'notify']];
 var keepRows=[['المستخدمون والأدوار',c.users],['العملاء والمواقع',c.sites],['مصادر الخامات',c.sources],
  ['الخلطات المسجلة والخامات وأسعارها',ob.keep],['إعدادات المحطة والصلاحيات',1],['سجل التعديلات',1]];
 var dn=(c.denied&&c.denied.length)?'<div class="pq-note" style="background:#fef3c7;border:1px solid #d97706;color:#92400e;font-size:12px;margin-bottom:8px">قواعد فايربيز مش سامحة بقراءة: <b>'+esc(c.denied.join('، '))+'</b> — اتعاملنا معاها كأنها فاضية والمسح بيكمّل عادي. لو محتاج تتأكد من محتواها، لازم تتضاف قاعدتها (الملف بيتبعت مع التعديلات).</div>':'';
 return dn+'<div class="pq-grid c2" style="gap:10px"><div><div class="pq-mut" style="font-weight:800;margin-bottom:4px">بيانات التشغيل الموجودة الآن</div>'
  +'<div class="pq-tw"><table class="pq-tbl"><tbody>'+rows.map(function(r){return '<tr><td>'+esc(r[0])+'</td><td style="width:80px;text-align:left"><b>'+n0(r[1])+'</b></td></tr>'}).join('')+'</tbody></table></div></div>'
  +'<div><div class="pq-mut" style="font-weight:800;margin-bottom:4px">بيانات هتفضل زي ما هي</div>'
  +'<div class="pq-tw"><table class="pq-tbl"><tbody>'+keepRows.map(function(r){return '<tr><td>'+esc(r[0])+'</td><td style="width:80px;text-align:left"><b>'+n0(r[1])+'</b></td></tr>'}).join('')+'</tbody></table></div></div></div>'
  +'<div class="pq-mut" style="font-size:12px;margin-top:8px">آخر قراءة: '+new Date(S.countsAt).toLocaleTimeString('ar-EG')+' · <a href="#" id="wp-refresh">تحديث الأرقام</a></div>'}

function isNet(e){return !!(e&&e.net)||/fetch|network|Failed to fetch|NetworkError/i.test(String((e&&e.message)||e))}
function netCard(msg){
 return '<div class="pq-note" style="background:#fef3c7;border:1px solid #d97706;color:#92400e;font-size:13px;line-height:1.9">'
  +'<b>الإنترنت ضعيف أو مقطوع.</b> '+esc(msg)
  +'<div style="margin-top:8px"><button class="pq-btn gr" id="wp-netretry">حاول تاني</button>'
  +' <span class="pq-mut" style="font-size:12px">أو استنى لما الشبكة ترجع — الصفحة بتحاول لوحدها.</span></div></div>'}
function refreshCounts(){
 var box=el('wp-counts');if(box)box.innerHTML='<div class="pq-mut">جارٍ قراءة البيانات من السيرفر…</div>';
 return PQPurge.counts(function(t){var st=el('wp-cstep');if(st)st.textContent=t}).then(function(c){
  S.counts=c;S.countsAt=Date.now();if(box)box.innerHTML=countsHtml(c);
  bindRefresh();updateScopeCounts();return c},function(e){
  var q=(e&&e.quota)||/RESOURCE_EXHAUSTED|quota|\b429\b/i.test(String((e&&e.message)||e));
  if(box)box.innerHTML=isNet(e)?netCard(q
    ?'حصة فايربيز المجانية لليوم خلصت (429). البيانات زي ما هي، ومفيش أي حذف حصل. مش محتاج تعمل حاجة — الخدمة بترجع بعد تجديد الحصة (حوالي ١١ الصبح).'
    :'مقدرتش أقرا البيانات من السيرفر. البيانات زي ما هي، ومفيش أي حذف حصل.')
   :'<div class="pq-note" style="background:#fee2e2;border:1px solid #dc2626;color:#991b1b">تعذر قراءة البيانات: '+esc(PQ.friendly(e))+'</div>';
  var b=el('wp-netretry');if(b)b.onclick=function(){refreshCounts().catch(function(){})};
  throw e})}
window.addEventListener('online',function(){
 if(S.busy)return;
 if(!S.counts)refreshCounts().catch(function(){});
 else if(!S.result)refreshCounts().catch(function(){});
});
function bindRefresh(){var b=el('wp-refresh');if(b)b.onclick=function(ev){ev.preventDefault();refreshCounts().catch(function(){})}}

/* ---------- step 1: backup ---------- */
function saveFile(json,name){
 if(window.showSaveFilePicker){
  return window.showSaveFilePicker({suggestedName:name,types:[{description:'JSON',accept:{'application/json':['.json']}}]})
   .then(function(h){return h.createWritable()}).then(function(w){return w.write(new Blob([json],{type:'application/json'})).then(function(){return w.close()})})
   .then(function(){return{ok:true,how:'picker'}},function(e){
    if(e&&(e.name==='AbortError'))return{ok:false,how:'canceled'};
    var ok=PQPurge.download(json,name);return{ok:ok,how:'download'}})}
 var ok=PQPurge.download(json,name);return Promise.resolve({ok:ok,how:'download'})}

async function doBackup(){
 if(S.busy)return;S.busy=true;S.saved=false;S.verified=false;S.snap=null;drawSteps();
 setStatus('جارٍ قراءة كل البيانات من السيرفر…');
 try{
  var obj=await PQPurge.backupAll(function(t){setStatus('جارٍ تجهيز النسخة — '+t)});
  var json=JSON.stringify(obj),name='WSM-backup-'+PQPurge.stamp()+'.json';
  S.snap=obj;S.snapName=name;S.snapSize=json.length;
  setStatus('جارٍ حفظ الملف على جهازك…');
  await PQPurge.idbPut('last',{name:name,at:obj.at,json:json}).catch(function(){return false});
  var r=await saveFile(json,name);
  S.saved=!!r.ok;S.how=r.how;
  if(!S.saved){S.busy=false;drawSteps();alert('مااتحفظتش النسخة على جهازك، فالمسح مقفول. جرّب تاني أو نزّل الملف من متصفح تاني.');return}
  setStatus('جارٍ التحقق إن النسخة مطابقة للوضع الحالي…');
  var fp=await PQPurge.fingerprint();
  S.verified=PQPurge.sameFp(fp,S.snap.fingerprint);
  S.busy=false;setStatus('');
  if(!S.verified)alert('البيانات اتغيرت على السيرفر أثناء تجهيز النسخة (حد سجّل بيانات في نفس اللحظة). نزّل نسخة جديدة قبل المسح.');
  drawSteps();
 }catch(e){S.busy=false;drawSteps();setStatus('');alert('تعذر تجهيز النسخة الاحتياطية: '+((e&&e.message)||e))}}

/* ---------- step 2: scope ---------- */
function drawScope(){
 var box=el('wp-scope');if(!box)return;
 box.innerHTML=(S.noBackup?'<div class="pq-note" style="background:#fee2e2;border:1px solid #dc2626;color:#991b1b;font-size:12.5px">وضع المسح الكامل بلا نسخة: كل الاختيارات تحت مفعّلة وإجبارية — كل بيانات التشغيل + الخلطات + العملاء والمواقع + تصفير الترقيم.</div>':'')
 +'<div class="pq-note blue" style="font-size:12.5px">الأساس ثابت ومش قابل للتغيير: كل بيانات التشغيل تتحذف. الاختيارات اللي تحت بتزود عليها، ومش مفعّلة افتراضياً.</div>'
 +'<label style="display:flex;gap:8px;align-items:flex-start;margin-top:10px"><input type="checkbox" id="wp-mixes"><span><b>امسح الخلطات المسجلة كمان</b><br><span class="pq-mut" style="font-size:12.5px">الخلطات والمعدلات (<span id="wp-cm">—</span>) وقفل الإضافات المعتمدة. لو مسحتها هترجع تعرّف الخلطات من أول وجديد.</span></span></label>'
 +'<label style="display:flex;gap:8px;align-items:flex-start;margin-top:8px"><input type="checkbox" id="wp-clients"><span><b>امسح العملاء والمواقع كمان</b><br><span class="pq-mut" style="font-size:12.5px">سجل العملاء والمواقع (<span id="wp-cc">—</span>). مسحهم معناه إن الصبات الجديدة تبدأ من غير قايمة عملاء.</span></span></label>'
 +'<label style="display:flex;gap:8px;align-items:flex-start;margin-top:8px"><input type="checkbox" id="wp-counters" checked><span><b>صفّر الترقيم</b><br><span class="pq-mut" style="font-size:12.5px">أرقام الصبات وأكواد العينات ترجع تبدأ من 1 (P-0001 و WSM 1-A). لو مش مفعّل، الترقيم يكمل من آخر رقم.</span></span></label>';
 var m=el('wp-mixes'),c=el('wp-clients'),k=el('wp-counters');
 if(S.noBackup){[m,c,k].forEach(function(x){if(x){x.checked=true;x.disabled=true}})}
 updateScopeCounts()}
function updateScopeCounts(){
 var c=S.counts||{},g=(c.buckets&&c.buckets.grades)?c.buckets.grades.live:0;
 var a=el('wp-cm'),b=el('wp-cc');
 if(a)a.textContent=n0(g)+' خلطة';
 if(b)b.textContent=n0(c.sites||0)+' عميل/موقع'}

/* ---------- steps 1..3 drawing ---------- */
function drawSteps(){
 var step1=el('wp-step1'),step3=el('wp-step3');
 if(step1){
  var done=!!S.snap&&S.saved;
  step1.innerHTML='<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">'
   +'<button class="pq-btn gr" id="wp-backup"'+(S.busy?' disabled':'')+'>'+(S.snap?'تحميل نسخة احتياطية جديدة':'١. تحميل نسخة احتياطية كاملة (JSON)')+'</button>'
   +(S.snap?'<button class="pq-btn ghost" id="wp-verify">٢. التحقق من النسخة</button>':'')
   +'</div>'
   +(S.snap?'<div style="margin-top:8px;font-size:13px">الملف: <bdi dir="ltr">'+esc(S.snapName)+'</bdi> · '+mb(S.snapSize)+' · '
     +(S.saved?chip(S.how==='picker'?'اتحفظ على جهازك':'اتنزّل على جهازك','g'):chip('مااتحفظش','r'))+' '
     +(S.verified?chip('مطابقة للوضع الحالي ✓','g'):chip('في تغييرات جديدة — هتتنزّل نسخة محدّثة قبل المسح','y'))+'</div>'
    +(S.saved?'<div class="pq-note" style="background:#f0fdf4;border:1px solid #16a34a;color:#166534;font-size:12.5px;margin-top:8px"><b>النسخة نزلت على جهازك ✓</b> — خلاص تقدر تمسح. انزل للخطوة ٣ تحت، اكتب <b>«امسح البيانات»</b> وعلّم الإقرار، والزرار الأحمر يتفعّل.</div>':'')
    +'<div class="pq-mut" style="font-size:12px;margin-top:6px">النسخة فيها: '+n0(S.snap.counts.pours)+' صبة · '+n0(S.snap.counts.trucks)+' عربية · '+n0(S.snap.counts.sets)+' عينة · '+n0(S.snap.counts.cubes)+' مكعب · '+n0(S.snap.counts.sites)+' عميل/موقع · '+n0(S.snap.counts.bucketLive)+' سجل مخزن · '+n0(S.snap.counts.users)+' مستخدم · ونسخة من بيانات هذا الجهاز.</div>':'')
   +'<div id="wp-step" class="pq-mut" style="font-size:12.5px;margin-top:8px"></div>';
  var b=el('wp-backup');if(b)b.onclick=doBackup;
  var v=el('wp-verify');if(v)v.onclick=function(){if(!S.snap)return;setStatus('جارٍ التحقق…');
   PQPurge.fingerprint().then(function(fp){S.verified=PQPurge.sameFp(fp,S.snap.fingerprint);setStatus('');
    alert(S.verified?'النسخة مطابقة للبيانات الموجودة على السيرفر الآن. تقدر تكمل للمسح.':'البيانات اتغيرت بعد ما نزّلت النسخة. نزّل نسخة جديدة قبل المسح.');drawSteps()},function(e){alert('تعذر التحقق: '+((e&&e.message)||e))})}}
 if(step3){
  var ready=(!!S.snap&&S.saved)||S.noBackup;
  step3.innerHTML=(ready?'':(S.noBackup?'':'<div class="pq-note" style="background:#fef3c7;border:1px solid #d97706;color:#92400e;font-size:12.5px">المسح مقفول لحد ما تنزّل نسخة احتياطية. اضغط الزر الأخضر فوق «تحميل نسخة احتياطية كاملة» والزرار هنا يتفعّل على طول.</div>'))
   +(S.noBackup?'<div class="pq-note" style="background:#fee2e2;border:1px solid #dc2626;color:#991b1b;font-size:12.5px">وضع البيانات التجريبية: مفيش نسخة احتياطية هتتحفظ. مفيش رجوع خالص بعد المسح.</div>':'')
   +'<div style="margin-top:10px;font-size:13px">اكتب <b>«'+WORD+'»</b> في الخانة دي عشان يتفعّل زر المسح:</div>'
   +'<input id="wp-word" placeholder="'+WORD+'" autocomplete="off" style="width:100%;max-width:340px;padding:9px;border:1.5px solid var(--pq-line);border-radius:8px;margin-top:6px;font:700 14px Cairo,system-ui">'
   +'<label style="display:flex;gap:8px;align-items:center;margin-top:10px;font-size:13px"><input type="checkbox" id="wp-ack"> أعرف إن المسح مفيش رجوع فيه، والرجوع الوحيد هو ملف النسخة الاحتياطية</label>'
   +((PQPurge.hasQueue&&PQPurge.hasQueue())?'<div class="pq-note" style="background:#eff6ff;border:1px solid #3b82f6;color:#1e3a8a;font-size:12.5px;margin-top:8px">فيه مسح وقف في النص. الزر هنا هيكمّل من اللي فضل (مش هيبدأ من الأول) — النسخة الاحتياطية اللي نزّلتها قبل كده هي المرجع.</div>':'')
   +'<div style="margin-top:12px"><button class="pq-btn" id="wp-go" disabled style="background:#b91c1c;border-color:#b91c1c;color:#fff">امسح بيانات التشغيل نهائياً</button></div>'
   +'<div id="wp-why" class="pq-note" style="display:none;background:#fef3c7;border:1px solid #d97706;color:#92400e;font-size:12.5px;margin-top:8px"></div>'
   +'<div id="wp-wstep" class="pq-mut" style="font-size:12.5px;margin-top:8px"></div>';
  var w=el('wp-word'),a=el('wp-ack'),g=el('wp-go'),why=el('wp-why');
  if(ready&&w&&document.activeElement!==w&&!w.value){try{w.focus({preventScroll:true})}catch(e){}}
  function sync(){
   if(!g)return;
   var typed=w?eqWord(w.value,WORD):false;
   var ok=ready&&typed&&a&&a.checked;
   g.disabled=!ok;g.style.opacity=ok?'1':'.55';
   if(why){
    if(ok||!typed||!a||!a.checked){why.style.display='none';why.innerHTML=''}
    else if(!ready){
     why.style.display='block';
     why.innerHTML='<b>الزر مقفول لأن مفيش نسخة احتياطية.</b> يا تنزّل النسخة من الخطوة ١ فوق، يا لو البيانات تجريبية ومش محتاج ترجعها: '
      +'<button type="button" id="wp-nbgo" class="pq-btn sm" style="background:#b91c1c;border-color:#b91c1c;color:#fff;margin-top:6px">كمّل مسح كامل بلا نسخة احتياطية</button>';
     var nb=el('wp-nbgo');if(nb)nb.onclick=function(){
      if(!confirm('مسح كامل بلا نسخة احتياطية: هيتمسح كل حاجة (الخلطات والعملاء والمواقع كمان) ومفيش رجوع خالص. نكمل؟'))return;
      var bx=el('wp-nbword'),ba=el('wp-nback');
      if(bx)bx.value=WORD2;if(ba)ba.checked=true;
      S.noBackup=true;drawSteps();drawScope();
      var m=el('wp-nbmsg');if(m)m.textContent='مفعّل: النسخة الاحتياطية بقت اختيارية، والمسح هيشمل كل حاجة.';
      try{var st=el('wp-step3');if(st)st.scrollIntoView({behavior:'smooth',block:'center'})}catch(e){}
     };
    }
   }
  }
  if(w){w.addEventListener('input',sync);w.addEventListener('keyup',sync);w.addEventListener('change',sync);w.oninput=sync}
  if(a){a.addEventListener('change',sync);a.onclick=sync;a.onchange=sync}
  if(g)g.onclick=doWipe;
  LIVE=function(){if(!document.body.contains(g)){LIVE=null;return}sync()};
  sync()}
}

/* ---------- wipe ---------- */
function scope(){return{mixes:!!(el('wp-mixes')&&el('wp-mixes').checked),clients:!!(el('wp-clients')&&el('wp-clients').checked),counters:!!(el('wp-counters')&&el('wp-counters').checked)}}
async function doWipe(){
 if(S.busy)return;
 var sc;
 if(S.noBackup){sc={mixes:true,clients:true,counters:true,noBackup:true,full:true,backupName:''}}
 else{sc=scope();sc.backupName=S.snapName}
 var txt='هيتمسح نهائياً: '+n0(S.counts&&S.counts.pours)+' صبة وكل عربياتها ومكعباتها ونتائجها، والجدول والبلاغات واختبارات المواد وحركات المخزن'
  +(sc.mixes?'، والخلطات المسجلة':'')+(sc.clients?'، والعملاء والمواقع':'')
  +(S.noBackup?'. مسح كامل بلا نسخة احتياطية — مفيش رجوع خالص. نكمل؟':'. مفيش رجوع غير من ملف النسخة. نكمل؟');
 if(!confirm(txt))return;
 if(S.noBackup&&!confirm('تأكيد أخير: مفيش نسخة احتياطية ومفيش رجوع. امسح كل البيانات التجريبية؟'))return;
 S.busy=true;setStatus('');
 /* طول ما المسح شغال: ممنوع محرك المزامنة يرفع أي حاجة من الجهاز ده */
 try{localStorage.setItem((window.CCk?CCk.n('cc-wiping'):'cc-wiping'),'1')}catch(e){}
 try{
  var resuming=PQPurge.hasQueue&&PQPurge.hasQueue();
  if(!resuming&&!S.noBackup){
  var fp=await PQPurge.fingerprint();
  if(!PQPurge.sameFp(fp,S.snap.fingerprint)){
   /* حد سجّل حاجة بعد ما نزّل النسخة: بناخد نسخة جديدة من الوضع الحالي بدل ما نقفل الزرار في وشه */
   var w0=el('wp-wstep');if(w0)w0.textContent='في بيانات جديدة بعد النسخة — بنجهّز نسخة محدّثة…';
   var fresh=await PQPurge.backupAll(function(t){if(w0)w0.textContent='نسخة محدّثة — '+t});
   var j2=JSON.stringify(fresh),n2='WSM-backup-'+PQPurge.stamp()+'.json';
   await PQPurge.idbPut('last',{name:n2,at:fresh.at,json:j2}).catch(function(){return false});
   var r2=await saveFile(j2,n2);
   if(!r2.ok){S.busy=false;drawSteps();alert('تعذر حفظ النسخة المحدّثة على جهازك، فالمسح مقفول. جرّب تاني.');return}
   S.snap=fresh;S.snapName=n2;S.snapSize=j2.length;S.saved=true;S.how=r2.how;
   S.verified=PQPurge.sameFp(await PQPurge.fingerprint(),fresh.fingerprint);
   drawSteps();}
  }else{var wr=el('wp-wstep');if(wr)wr.textContent='استكمال المسح من اللي فضل…'}
  var w=el('wp-wstep');if(w)w.textContent=resuming?'استكمال المسح من اللي فضل…':'جارٍ المسح…';
  var res=await PQPurge.wipe(sc,function(t){var x=el('wp-wstep');if(x)x.textContent=t});
  PQPurge.clearLocal();
  S.result=res;S.busy=false;S.snap=null;S.saved=false;S.verified=false;S.noBackup=false;
  var nw=el('wp-nbword');if(nw)nw.value='';var na=el('wp-nback');if(na)na.checked=false;
  drawResult();drawSteps();drawScope();drawLog();refreshCounts().catch(function(){});
 }catch(e){S.busy=false;
  try{localStorage.removeItem((window.CCk?CCk.n('cc-wiping'):'cc-wiping'))}catch(e2){}
  var msg=String((e&&e.message)||e);
  var box=el('wp-result');
  var net=isNet(e);
  if(box)box.innerHTML='<div class="pq-card" style="border:2px solid '+(net?'#d97706':'#b91c1c')+';background:'+(net?'#fffbeb':'#fef2f2')+'">'
   +'<h3 style="margin:0 0 6px;color:'+(net?'#92400e':'#991b1b')+'">'+(e&&e.quota?'حصة فايربيز خلصت':(net?'الإنترنت اتقطع أثناء المسح':'المسح مااكتملش'))+'</h3>'
   +'<div style="font-size:13px;line-height:1.9">'+esc(msg)+'</div>'
   +'<div class="pq-mut" style="font-size:12.5px;margin-top:6px">'+(net
     ?'البيانات اللي على السيرفر زي ما هي، وبيانات الجهاز مااتمسحتش. لما الشبكة ترجع اضغط «امسح» تاني — إعادة المسح آمنة ومش بتعمل حذف مكرر.'
     :'بيانات الجهاز مااتمسحتش عشان مايحصلش نص مسح. اتأكد من الإنترنت واضغط «امسح» تاني — النسخة الاحتياطية اللي نزّلتها في أمان على جهازك.')+'</div>'
   +((el('wp-wstep')&&el('wp-wstep').textContent)?'<div class="pq-mut" style="font-size:12px;margin-top:6px">وقف عند: '+esc(el('wp-wstep').textContent)+'</div>':'')
   +'<div style="margin-top:10px"><button class="pq-btn gr" id="wp-retry">حاول تاني</button></div></div>';
  var rb=el('wp-retry');if(rb)rb.onclick=function(){
   if(S.busy)return;S.result=null;if(el('wp-result'))el('wp-result').innerHTML='';drawSteps();
   if(PQPurge.hasQueue&&PQPurge.hasQueue())doWipe();
   else refreshCounts().catch(function(){})};
  var x=el('wp-wstep');if(x)x.innerHTML='';drawSteps()}}

function drawResult(){
 var box=el('wp-result');if(!box||!S.result)return;var r=S.result;
 box.innerHTML='<div class="pq-card" style="border:2px solid #16a34a;background:#f0fdf4"><h3 style="margin:0 0 6px;color:#166534">تم المسح وسُجّل في سجل التعديلات</h3>'
  +'<div class="pq-grid c4" style="margin-top:6px">'+[['صبات',r.pours],['عربيات',r.trucks],['عينات',r.sets],['مكعبات',r.cubes]].map(function(x){
   return '<div class="pq-card" style="padding:10px"><div class="pq-mut" style="font-size:12px">'+x[0]+'</div><div style="font-size:22px;font-weight:800">'+n0(x[1])+'</div></div>'}).join('')+'</div>'
  +'<div style="margin-top:8px;font-size:13px">'+chip(n0(r.cols.complaints||0)+' بلاغ','n')+' '+chip(n0(r.cols.mtests||0)+' اختبار مواد','n')+' '+chip(n0(r.cols.sched||0)+' يوم جدول','n')+' '
  +(r.notify?chip(n0(r.notify)+' إشعار','n'):'')+(r.shares?chip(n0(r.shares)+' رابط استشاري ملغي','y'):'')+(r.mixes?chip(n0(r.mixes)+' خلطة','y'):'')+(r.clients?chip(n0(r.clients)+' عميل/موقع','y'):'')+'</div>'
  +(r.notifyBlocked?'<div class="pq-note" style="background:#fee2e2;border:1px solid #dc2626;color:#991b1b;font-size:12.5px;margin-top:8px">الإشعارات المسجلة مااتمسحتش: قواعد فايربيز لسه مااتنشرتش بالقاعدة الجديدة اللي بتسمح لمدير المحطة بمسح الإشعارات. البيانات التانية كلها اتمسحت عادي. راجع القاعدة، وبعد نشرها امسح الإشعارات من نفس الصفحة.</div>':'')
  +((r.skippedDenied&&r.skippedDenied.length)?'<div class="pq-note" style="background:#fee2e2;border:1px solid #dc2626;color:#991b1b;font-size:12.5px;margin-top:8px"><b>مجموعات القواعد رفضت حذفها فاتخطّت:</b> '+esc(r.skippedDenied.join(' · '))+'<br>البيانات دي لسه على السيرفر. انشر ملف القواعد الجديد (اللي فيه قاعدة حذف لمدير المحطة) واضغط «امسح» تاني — إعادة المسح آمنة ومش بتكرر حذف.</div>':'')
  +((r.denied&&r.denied.length&&!(r.skippedDenied&&r.skippedDenied.length))?'<div class="pq-note" style="background:#fef3c7;border:1px solid #d97706;color:#92400e;font-size:12px;margin-top:8px">مش مقروء أو مرفوض بسبب قواعد فايربيز: <b>'+esc(r.denied.join('، '))+'</b> — اتعاملنا معاها كأنها فاضية.</div>':'')
  +'<div class="pq-mut" style="font-size:12px;margin-top:6px">مجموعات مقصود إنها ما تتمسحش أبداً: سجل التعديلات، طلبات الانضمام، إعدادات المحطة، والمخازن (بتتفضّى مش بتتحذف).</div>'
  +(r.resumed?'<div class="pq-mut" style="font-size:12px;margin-top:6px">العملية دي كانت استكمال لمسح وقف في النص: كان فاضل '+n0((r.planTotal||0)-(r.planStart||0))+' مستند من '+n0(r.planTotal||0)+'.</div>':'')
  +(r.verify?'<div class="pq-note" style="background:#ecfdf5;border:1px solid #10b981;color:#065f46;font-size:12.5px;margin-top:8px"><b>اتأكدنا من السيرفر بعد المسح:</b> '+n0(r.verify.pours)+' صبة · '+n0(r.verify.sched)+' يوم جدول · '+n0(r.verify.complaints)+' بلاغ · '+n0(r.verify.mtests)+' اختبار مواد · '+n0(r.verify.notify)+' إشعار · '+n0(r.verify.buckets)+' سجل مخزن. يعني البيانات مش موجودة على السيرفر ومش هترجع لما تفتح المنصة تاني.</div>':'')
  +'<div class="pq-mut" style="font-size:12.5px;margin-top:8px">اللي فضل: المستخدمين والأدوار، العملاء والمواقع'+(r.clients?' (اتمسحوا باختيارك)':'')+'، الخلطات'+(r.mixes?' (اتمسحت باختيارك)':'')+'، إعدادات المحطة واللوجو، وسجل التعديلات. '
  +'الإشعارات المسجلة اتمسحت كمان، وروابط الاستشاري اتلغت.</div>'
  +'<div style="margin-top:10px"><button class="pq-btn gr" id="wp-reload">تحديث الصفحة لبدء العمل</button></div></div>';
 var b=el('wp-reload');if(b)b.onclick=function(){location.reload()}}

/* ---------- restore ---------- */
function readFile(f){return new Promise(function(ok,no){var r=new FileReader();r.onload=function(){try{ok(JSON.parse(r.result))}catch(e){no(new Error('الملف مش JSON صالح.'))}};r.onerror=function(){no(new Error('تعذر قراءة الملف.'))};r.readAsText(f)})}
function restoreSummary(o){
 if(!o||o.app!=='White Sea Mix')return 'الملف ده مش نسخة من منصة المحطة.';
 var c=o.counts||{};
 if(o.kind==='pour-backup')return 'نسخة صبة واحدة: '+esc((o.pour&&(o.pour.disp||o.pour._id))||'')+' · '+n0(c.trucks)+' عربية · '+n0(c.sets)+' عينة · '+n0(c.cubes)+' مكعب';
 if(o.kind==='full-backup')return 'نسخة كاملة من '+new Date(o.at).toLocaleString('en-GB')+' — '+n0(c.pours)+' صبة · '+n0(c.trucks)+' عربية · '+n0(c.sets)+' عينة · '+n0(c.cubes)+' مكعب · '+n0(c.sites)+' عميل/موقع · '+n0(c.bucketLive)+' سجل مخزن';
 return 'نوع الملف غير معروف.'}
async function doRestore(obj){
 var box=el('wp-rmsg');if(box)box.innerHTML='<div class="pq-mut">جارٍ الاسترجاع…</div>';
 var users=!!(el('wp-rusers')&&el('wp-rusers').checked);
 try{
  var res=await PQPurge.restore(obj,{users:users},function(t){var x=el('wp-rstep');if(x)x.textContent=t});
  S.restoreRes=res;
  if(box)box.innerHTML='<div class="pq-card" style="border:2px solid #16a34a;background:#f0fdf4"><b style="color:#166534">تم الاسترجاع وسُجّل في سجل التعديلات</b>'
   +'<div style="margin-top:6px;font-size:13px">'+n0(res.pours)+' صبة · '+n0(res.trucks)+' عربية · '+n0(res.sets)+' عينة · '+n0(res.cubes)+' مكعب · '+n0(res.buckets)+' سجل مخزن'
   +(res.users?' · '+n0(res.users)+' مستخدم':'')+((res.notify)?' · '+n0(res.notify)+' إشعار':'')+'</div>'
   +(res.skipped.length?'<div class="pq-mut" style="font-size:12px;margin-top:6px">اتخطى: '+res.skipped.map(function(s){return s==='pq_audit'?'سجل التعديلات (قواعد قاعدة البيانات بتمنع كتابة سجل باسم حد تاني)':'طلبات الانضمام'}).join('، ')+'</div>':'')
   +'<div style="margin-top:10px"><button class="pq-btn gr" id="wp-rreload">تحديث الصفحة</button></div></div>';
  var b=el('wp-rreload');if(b)b.onclick=function(){location.reload()};
  refreshCounts().catch(function(){});
 }catch(e){if(box)box.innerHTML='<div class="pq-note" style="background:#fee2e2;border:1px solid #dc2626;color:#991b1b">وقف الاسترجاع: '+esc((e&&e.message)||e)+'</div>'}}

/* ---------- audit list ---------- */
function drawLog(){
 var box=el('wp-log');if(!box)return;
 PQ.listColl(PQ.labPath()+'/pq_audit',300).then(function(a){
  var mine=(a||[]).filter(function(x){return /^(wipe|pour-del|restore|restore-pour)$/.test(String(x.act||''))}).sort(function(x,y){return(y.at||0)-(x.at||0)}).slice(0,12);
  box.innerHTML=mine.length?('<div class="pq-tw"><table class="pq-tbl resp"><thead><tr><th>الوقت</th><th>العملية</th><th>باسم</th></tr></thead><tbody>'
   +mine.map(function(x){return '<tr><td data-h="الوقت" dir="ltr">'+esc(PQ.fmtDate(x.at)+' '+PQ.fmtTime(x.at))+'</td><td data-h="العملية"><span style="unicode-bidi:plaintext">'+esc(x.label||x.act)+'</span></td><td data-h="باسم">'+esc(x.by||'')+'</td></tr>'}).join('')
   +'</tbody></table></div>'):'<div class="pq-mut">مفيش عمليات مسح أو استرجاع لسه.</div>'},function(){box.innerHTML='<div class="pq-mut">تعذر تحميل السجل.</div>'})}

/* ---------- draw page ---------- */
function draw(){
 root.innerHTML=
  '<div class="pq-card" style="border:2px solid var(--pq-navy)"><h2 style="margin:0">مسح البيانات والبدء من جديد</h2>'
  +'<div class="pq-mut" style="margin-top:6px">الصفحة دي بتخلي المحطة تبدأ تشغيل فعلي نضيف: كل بيانات التشغيل التجريبية تتحذف مرة واحدة، واللي بيفضل هو اللي محتاجه الشغل اليومي (المستخدمين والأدوار، العملاء والمواقع، الخلطات، إعدادات المحطة واللوجو، وسجل التعديلات).</div>'
  +'<div class="pq-note" style="background:#fef3c7;border:1px solid #d97706;color:#92400e;font-size:12.5px;margin-top:10px">الترتيب إجباري: <b>نسخة احتياطية كاملة</b> تتحفظ على جهازك الأول، وبعدها تحقق إنها مطابقة، وبعدها تأكيد بالكتابة. مفيش حذف على السيرفر قبل كده.</div></div>'
  +'<div class="pq-card"><h3 style="margin:0 0 8px">الوضع الحالي</h3><div id="wp-counts"></div><div id="wp-cstep" class="pq-mut" style="font-size:12px"></div></div>'
  +'<div class="pq-card"><h3 style="margin:0 0 4px">١) النسخة الاحتياطية (إجبارية)</h3><div class="pq-mut" style="font-size:12.5px;margin-bottom:8px">ملف JSON واحد فيه كل حاجة على السيرفر + نسخة من بيانات هذا الجهاز. الملف بيتحفظ على جهازك، ونسخة منه بتتحفظ جوه المتصفح كضمان إضافي.</div><div id="wp-step1"></div></div>'
  +'<div class="pq-card" style="border:1.5px dashed #b91c1c"><h3 style="margin:0 0 4px;color:#b91c1c">أو: مسح بيانات تجريبية بلا نسخة احتياطية</h3>'
  +'<div class="pq-mut" style="font-size:12.5px;margin-bottom:8px">للبيانات التجريبية فقط. لو كل اللي على المنصة تجريبي ومش محتاج ترجعه، اكتب <b>«'+WORD2+'»</b> وعلّم الإقرار — الخطوة ١ تبقى اختيارية، والمسح يشمل كل حاجة: الصبات والعربيات والمكعبات والنتائج والاختبارات والمخزون والبلاغات <b>والخلطات والعملاء والمواقع</b>، ويُسجَّل في سجل التعديلات إنه كان بلا نسخة.</div>'
  +'<input id="wp-nbword" placeholder="'+WORD2+'" style="width:100%;max-width:340px;padding:9px;border:1.5px solid var(--pq-line);border-radius:8px;font:700 14px Cairo,system-ui">'
  +'<label style="display:flex;gap:8px;align-items:center;margin-top:10px;font-size:13px"><input type="checkbox" id="wp-nback"> أعرف إن مفيش نسخة احتياطية ومفيش رجوع بعد المسح</label>'
  +'<div id="wp-nbmsg" class="pq-mut" style="font-size:12.5px;margin-top:6px"></div></div>'
  +'<div class="pq-card"><h3 style="margin:0 0 4px">٢) نطاق المسح</h3><div id="wp-scope"></div></div>'
  +'<div class="pq-card" style="border:2px solid #b91c1c"><h3 style="margin:0 0 4px;color:#b91c1c">٣) التأكيد والمسح</h3><div class="pq-mut" style="font-size:12.5px">المسح مبيرجعش. الرجوع الوحيد هو ملف النسخة الاحتياطية اللي نزّلته.</div><div id="wp-step3"></div></div>'
  +'<div id="wp-result"></div>'
  +'<div class="pq-card"><h3 style="margin:0 0 4px">ترحيل حقل المحطة</h3>'
  +'<div class="pq-mut" style="font-size:12.5px;margin-bottom:8px">بيضيف حقل المحطة لكل العينات والخلاطات القديمة. اتشغّل مرة واحدة بعد رفع النسخة الجديدة <b>وقبل</b> نشر قواعد Firestore الجديدة، وإلا العينات القديمة مش هتظهر في صفحات العينات والكسر (البيانات نفسها مش بتتأثر).</div>'
  +'<button class="pq-btn sm" id="wp-mig">ترحيل حقل المحطة</button><div id="wp-migmsg" class="pq-mut" style="font-size:12px;margin-top:6px"></div></div>'
  +'<div class="pq-card"><h3 style="margin:0 0 4px">استرجاع نسخة احتياطية</h3><div class="pq-mut" style="font-size:12.5px;margin-bottom:8px">لو حصل مسح بالغلط أو عايز ترجع البيانات التجريبية: اختار ملف النسخة، أو ارجع لآخر نسخة محفوظة على الجهاز.</div>'
  +'<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><label class="pq-btn ghost" style="cursor:pointer">اختار ملف النسخة<input id="wp-file" type="file" accept=".json,application/json" style="display:none"></label>'
  +'<button class="pq-btn ghost" id="wp-idb">استرجاع آخر نسخة على الجهاز</button>'
  +'<label style="display:flex;gap:6px;align-items:center;font-size:12.5px"><input type="checkbox" id="wp-rusers"> أضف المستخدمين الناقصين كمان</label></div>'
  +'<div id="wp-rstep" class="pq-mut" style="font-size:12px;margin-top:6px"></div><div id="wp-rmsg" style="margin-top:8px"></div></div>'
  +'<div class="pq-card"><h3 style="margin:0 0 4px">آخر عمليات المسح والاسترجاع (سجل التعديلات)</h3><div id="wp-log"></div></div>';
 drawSteps();drawScope();drawLog();
 var nbw=el('wp-nbword'),nba=el('wp-nback');
 function nbSync(){
  var on=!!(nbw&&eqWord(nbw.value,WORD2)&&nba&&nba.checked);
  if(on===S.noBackup)return;
  S.noBackup=on;var m=el('wp-nbmsg');
  if(m)m.textContent=on?'مفعّل: النسخة الاحتياطية بقت اختيارية، والمسح هيشمل كل حاجة.':'';
  drawSteps();drawScope()}
 if(nbw){nbw.addEventListener('input',nbSync);nbw.addEventListener('keyup',nbSync);nbw.oninput=nbSync}
 if(nba){nba.addEventListener('change',nbSync);nba.onclick=nbSync;nba.onchange=nbSync}
 var f=el('wp-file');if(f)f.onchange=function(){var file=this.files[0];this.value='';if(!file)return;
  readFile(file).then(function(obj){
   var msg=el('wp-rmsg');
   if(obj.app!=='White Sea Mix'){if(msg)msg.innerHTML='<div class="pq-note" style="background:#fee2e2;border:1px solid #dc2626;color:#991b1b">الملف ده مش نسخة من منصة المحطة. مفيش أي تغيير.</div>';return}
   if(msg)msg.innerHTML='<div class="pq-card" style="border:1.5px solid #0f766e;background:#f0fdfa"><b>'+restoreSummary(obj)+'</b>'
    +'<div class="pq-mut" style="font-size:12.5px;margin-top:6px">الاسترجاع بيضيف السجلات الناقصة ويرجّع الموجود. مش بيمسح أي حاجة موجودة.</div>'
    +'<div style="margin-top:8px"><button class="pq-btn gr" id="wp-rgo">استرجع النسخة دي</button></div></div>';
   var g=el('wp-rgo');if(g)g.onclick=function(){g.disabled=true;doRestore(obj)}},function(e){var msg=el('wp-rmsg');if(msg)msg.innerHTML='<div class="pq-note" style="background:#fee2e2;border:1px solid #dc2626;color:#991b1b">'+esc(PQ.friendly(e))+'</div>'})};
 var ib=el('wp-idb');if(ib)ib.onclick=function(){
  PQPurge.idbGet('last').then(function(v){if(!v||!v.json){alert('مفيش نسخة محفوظة على الجهاز.');return}
   var obj=JSON.parse(v.json);var msg=el('wp-rmsg');
   if(msg)msg.innerHTML='<div class="pq-card" style="border:1.5px solid #0f766e;background:#f0fdfa"><b>آخر نسخة على الجهاز: '+esc(v.name)+' — '+new Date(v.at).toLocaleString('en-GB')+'</b>'
    +'<div class="pq-mut" style="font-size:12.5px;margin-top:6px">'+restoreSummary(obj)+'</div>'
    +'<div style="margin-top:8px"><button class="pq-btn gr" id="wp-rgo2">استرجع النسخة دي</button></div></div>';
   var g=el('wp-rgo2');if(g)g.onclick=function(){g.disabled=true;doRestore(obj)}},function(){alert('تعذر قراءة النسخة المحفوظة على الجهاز.')})};
 var mg=el('wp-mig');if(mg)mg.onclick=function(){
  if(!confirm('ترحيل حقل المحطة لكل العينات والخلاطات القديمة؟ العملية بتكتب على المستندات الناقصة بس.'))return;
  mg.disabled=true;var msg=el('wp-migmsg');
  PQ.migrateLab(function(i,n,u){if(msg)msg.textContent='جارٍ الترحيل… '+i+' من '+n+' صبة — اتعدّل '+u+' مستند'})
   .then(function(r){if(msg)msg.innerHTML='<b>خلص الترحيل.</b> صبات: '+r.pours+' — مستندات اتعدّلت: '+r.updated+'<br>تقدر تنشر قواعد Firestore الجديدة بعد كده.'},
         function(e){mg.disabled=false;if(msg)msg.innerHTML='<b>فشل الترحيل:</b> '+esc(PQ.friendly(e))})};
 bindRefresh();refreshCounts().catch(function(){})}

PQui.boot('مسح البيانات والبدء من جديد',function(m){me=m;if(!isManager(m)){deny();return}draw()});
})();
