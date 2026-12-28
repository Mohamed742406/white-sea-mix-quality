/* Notification recipients + the plant's own sending settings (EmailJS, filled by the plant manager).
   Sending is optional: with the switch off or the keys empty, nothing leaves the platform. */
(function(){
var root=document.getElementById('pq-root');
var me=null,rows=[],cfg={};
function esc(s){return PQ.esc(s)}
var SCHED=[['instant','فوري مع كل إشعار']];
function schedName(k){var f=SCHED.filter(function(x){return x[0]===k})[0];return f?f[1]:SCHED[0][1]}
function canEdit(){return PQ.can('manageSites')===1}
function load(){return Promise.all([PQ.listColl(PQ.labPath()+'/pq_recipients',100),PQ.mailCfg()]).then(function(r){
 rows=(r[0]||[]).sort(function(a,b){return (a.name||'').localeCompare(b.name||'')});cfg=r[1]||{}})}
function draw(){
 var ed=canEdit();
 var h='';
 if(ed){
  h+='<div class="pq-card"><h2 style="margin-top:0">إعدادات الإرسال</h2>'
  +'<div class="pq-mut" style="margin-bottom:8px">الإرسال اختياري. لو الخانات فاضية أو المفتاح مقفول، مفيش أي إيميل بيطلع بره المنصة والجرس شغال عادي.</div>'
  +'<div class="pq-grid c2">'
  +'<div class="pq-f"><label>الإيميل اللي بيبعت</label><input id="cf-from" dir="ltr" value="'+esc(cfg.notifyFrom||'')+'" placeholder="plant@example.com"></div>'
  +'<div class="pq-f"><label>مفتاح التفعيل</label><select id="cf-on"><option value="0"'+(cfg.notifyOn?'':' selected')+'>مقفول (مفيش إرسال)</option><option value="1"'+(cfg.notifyOn?' selected':'')+'>مفتوح</option></select></div>'
  +'<div class="pq-f"><label>EmailJS Public Key</label><input id="cf-k" dir="ltr" value="'+esc(cfg.ejsKey||'')+'"></div>'
  +'<div class="pq-f"><label>Service ID</label><input id="cf-s" dir="ltr" value="'+esc(cfg.ejsService||'')+'"></div>'
  +'<div class="pq-f"><label>Template ID</label><input id="cf-t" dir="ltr" value="'+esc(cfg.ejsTemplate||'')+'"></div>'
  +'<div class="pq-f"><label>&nbsp;</label><button class="pq-btn gr sm" id="cf-ok">حفظ الإعدادات</button></div>'
  +'</div>'
  +'<div class="pq-note" style="margin-top:10px">إزاي تجهزها مرة واحدة: افتح emailjs.com واعمل حساب مجاني → اربط إيميل المحطة (Email service) → اعمل Template فيه المتغيرات {{to_email}} و{{subject}} و{{message}} → هات الـ Public Key و Service ID و Template ID من الموقع وحطهم هنا. الخطة المجانية بتسمح 200 رسالة في الشهر.</div></div>';
 }
 h+='<div class="pq-card"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><h2 style="margin:0">مستلمو الإشعارات</h2>'+(ed?'<button class="pq-btn or" id="rc-add">+ إضافة مستلم</button>':'<span class="pq-chip n">اطلاع</span>')+'</div>';
 h+='<div class="pq-mut" style="margin:8px 0">'+(rows.length?rows.length+' مستلم':'مفيش مستلمين بعد')+' · نفس إشعارات الجرس بتتبعت للمستلمين اللي هنا.</div>';
 h+='<div class="pq-tw"><table class="pq-tbl resp"><thead><tr><th>الاسم</th><th>الإيميل</th><th>المعاد</th><th>الحالة</th><th></th></tr></thead><tbody id="rc-rows"></tbody></table></div></div>';
 root.innerHTML=h;
 drawRows();
 var ad=document.getElementById('rc-add');if(ad)ad.onclick=function(){form(null)};
 var ok=document.getElementById('cf-ok');if(ok)ok.onclick=function(){
  var o={notifyFrom:document.getElementById('cf-from').value.trim(),notifyOn:document.getElementById('cf-on').value==='1',
   ejsKey:document.getElementById('cf-k').value.trim(),ejsService:document.getElementById('cf-s').value.trim(),ejsTemplate:document.getElementById('cf-t').value.trim()};
  PQ.patchDoc(PQ.labPath()+'/pq_meta/mailcfg',o).catch(function(){return PQ.createDoc(PQ.labPath()+'/pq_meta','mailcfg',o)}).then(function(){
   /* المفاتيح القديمة كانت في settings المقروء لكل الأعضاء — تتشال بعد ما اتنقلت */
   return PQ.patchDoc(PQ.labPath()+'/pq_meta/settings',{ejsKey:'',ejsService:'',ejsTemplate:''}).catch(function(){})}).then(function(){return PQ.audit('notify-cfg',o.notifyOn?'on':'off','حفظ إعدادات إرسال الإشعارات')}).then(function(){cfg=Object.assign(cfg,o);alert('اتحفظت.')})}}
function drawRows(){var tb=document.getElementById('rc-rows');if(!tb)return;var ed=canEdit();
 tb.innerHTML=rows.length?rows.map(function(r){
  return '<tr><td data-h="الاسم"><b>'+esc(r.name||'—')+'</b></td>'
  +'<td data-h="الإيميل"><span dir="ltr">'+esc(r.email||'—')+'</span></td>'
  +'<td data-h="المعاد">'+esc(schedName(r.schedule))+'</td>'
  +'<td data-h="الحالة">'+(r.active===false?'<span class="pq-chip r">موقوف</span>':'<span class="pq-chip g">نشط</span>')+'</td>'
  +'<td data-h="">'+(ed?'<div class="pq-acts"><button class="pq-btn ghost sm" data-e="'+r._id+'">تعديل</button><button class="pq-btn rd sm" data-d="'+r._id+'">مسح</button></div>':'')+'</td></tr>'}).join('')
 :'<tr><td colspan="5" class="pq-mut">مفيش مستلمين. اضغط «+ إضافة مستلم» واكتب الاسم والإيميل.</td></tr>';
 if(!ed)return;
 [].forEach.call(tb.querySelectorAll('[data-e]'),function(b){b.onclick=function(){form(rows.filter(function(x){return x._id===b.dataset.e})[0])}});
 [].forEach.call(tb.querySelectorAll('[data-d]'),function(b){b.onclick=function(){
  var r=rows.filter(function(x){return x._id===b.dataset.d})[0];if(!r)return;
  if(!confirm('مسح المستلم '+(r.name||r.email||'')+'؟ مش هيوصله إشعار بعد كده.'))return;
  PQ.delDoc(r._path).then(function(){return PQ.audit('recipient-del',r.email||'','مسح مستلم إشعارات')}).then(function(){load().then(draw)})}})}
function form(r){if(!canEdit())return;var isNew=!r;r=r||{};
 var w=document.createElement('div');w.className='pq-card';w.style.border='2px solid var(--pq-navy)';
 w.innerHTML='<h3>'+(isNew?'إضافة مستلم':'تعديل '+(r.name||r.email||''))+'</h3><div class="pq-grid c2">'
 +'<div class="pq-f"><label>الاسم*</label><input id="rc-nm" value="'+esc(r.name||'')+'"></div>'
 +'<div class="pq-f"><label>الإيميل*</label><input id="rc-em" dir="ltr" inputmode="email" value="'+esc(r.email||'')+'" placeholder="name@example.com"></div>'
 +'<div class="pq-f"><label>المعاد</label><select id="rc-sc">'+SCHED.map(function(s){return '<option value="'+s[0]+'">'+s[1]+'</option>'}).join('')+'</select></div>'
 +'<div class="pq-f"><label>الحالة</label><select id="rc-ac"><option value="1"'+(r.active!==false?' selected':'')+'>نشط</option><option value="0"'+(r.active===false?' selected':'')+'>موقوف</option></select></div></div>'
 +'<div style="display:flex;gap:8px;margin-top:10px"><button class="pq-btn gr sm" id="rc-ok">حفظ</button><button class="pq-btn ghost sm" id="rc-no">إلغاء</button></div>';
 root.insertBefore(w,root.firstChild);w.querySelector('#rc-no').onclick=function(){w.remove()};
 w.querySelector('#rc-ok').onclick=function(){
  var nm=w.querySelector('#rc-nm').value.trim(),em=w.querySelector('#rc-em').value.trim();
  if(!nm)return alert('الاسم مطلوب.');
  if(!em||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em))return alert('اكتب إيميل صحيح.');
  var rec={name:nm,email:em,channel:'email',schedule:w.querySelector('#rc-sc').value,active:w.querySelector('#rc-ac').value==='1'};
  (isNew?PQ.createDoc(PQ.labPath()+'/pq_recipients',null,rec):PQ.patchDoc(r._path,rec))
   .then(function(){return PQ.audit(isNew?'recipient-add':'recipient-edit',em,(isNew?'إضافة مستلم ':'تعديل مستلم ')+nm)})
   .then(function(){w.remove();load().then(draw)})}}
PQui.boot('مستلمو الإشعارات',function(m){me=m;load().then(draw)});
})();
