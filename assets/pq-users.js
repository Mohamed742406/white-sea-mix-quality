/* User & role management (approved mockups r1_users, r2_matrix). Manager and quality manager edit and set permissions; everyone else views.
   Users live in station_users (same collection as the plant section) with role/lab/name/sites/active/leave. */
(function(){
var root=document.getElementById('pq-root');
var me=null,users=[],sites=[],pmap={},pbase={},pcan=false,tab='users';
var XR=[['manager','مدير المحطة'],['quality','مدير الجودة'],['dispatcher','مشرف التوزيع'],['technician','فني موقع'],['operator','مشغل المحطة'],['sampler','فني العينات'],['storekeeper','أمين المخزن']];
var RN={manager:'مدير المحطة',quality:'مدير الجودة',dispatcher:'مشرف التوزيع',technician:'فني موقع',operator:'مشغل (قسم المحطة)',sampler:'فني العينات',storekeeper:'أمين المخزن'};
var MATRIX=[['تسجيل صبة جديدة (موقع، عنصر، خلطة، مكعبات)','✓','✓','✓','مواقعه فقط','—','—','—'],['تعديل بيانات الصبة','✓','✓','قبل الاعتماد','قبل الاعتماد فقط','—','—','—'],['رفع صور الصب','✓','✓','✓','مواقعه فقط','—','—','—'],['لوحة متابعة خلاطات الخرسانة: تأكيد الخروج والعودة للمحطة','✓','✓','✓ افتراضيًا','قابل للتفعيل','—','—','—'],['لوحة متابعة خلاطات الخرسانة: تأكيد الوصول وبدء وإنهاء الصب','✓','✓','قابل للتفعيل','مواقعه افتراضيًا','—','—','—'],['اعتماد الصبة بعد المراجعة','✓','✓','—','—','—','—','—'],['إدخال نتائج كسر المكعبات','اطلاع','✓','—','—','✓','—','—'],['تسجيل مجموعات المكعبات ومتابعة المعالجة','✓','✓','—','—','✓','—','—'],['رفع صور شاشة جهاز الكسر','✓','✓','—','—','✓','—','—'],['اعتماد النتائج والتقييم النهائي','اطلاع','✓','—','—','—','—','—'],['ملخص مجموعة المكعبات بالصور (طباعة PDF)','✓','✓','—','—','—','—','—'],['تنبهات مواعيد الكسر','✓','✓','✓','اطلاع مواقعه','—','—','—'],['لوحة متابعة كل المواقع','✓','✓','✓','مواقعه فقط','—','—','حسب الرابط'],['إدارة المواقع والمشاريع','✓','اطلاع','—','—','—','—','—'],['إعدادات حدود القبول والكود','اطلاع','✓','—','—','—','—','—'],['إنشاء رابط استشاري وتحديد بنوده','✓','✓','—','—','—','—','—'],['إدارة المستخدمين والأدوار','✓','اطلاع','—','—','—','—','—'],['تصدير التقارير (PDF / Excel)','✓','✓','—','تقرير صبته فقط','—','—','مع عندما يظهر له PDF'],['حذف سجلات (مع سجل تدقيق)','✓','—','—','—','—','—','—'],['تسجيل الوارد (استلام الخامات) وطباعة سجله','✓','اطلاع','—','—','—','✓','—'],['تعديل سجل وارد بعد حفظه','✓','—','—','—','—','✓','—'],['حذف سجل وارد','✓','—','—','—','—','—','—'],['الرصيد والتنبيهات ومصادر الخامات','✓','✓','—','—','—','اطلاع','—']];
function esc(s){return PQ.esc(s)}
var loadErr='';
function load(){loadErr='';
 /* a filtered query (lab==mine) is what the rules allow; an unfiltered list is denied by Firestore */
 var pu=PQ.query('station_users',[{f:'lab',v:PQ.lab()}],null,200).catch(function(){return PQ.listColl('/station_users',200)}).catch(function(e){loadErr='تعذّر قراءة قائمة المستخدمين ('+(e&&e.message||e)+'). تأكد من نشر قواعد Firestore الأخيرة. حسابك الحالي معروض تحت.';return []});
 var ps=PQ.listColl(PQ.labPath()+'/pq_sites',100).catch(function(){return []});
 return Promise.all([pu,ps]).then(function(r){users=(r[0]||[]).filter(function(u){return u.lab===PQ.lab()});
  if(me&&me.email&&!users.some(function(u){return u._id===me.email}))users.unshift({_id:me.email,name:me.name||'',role:me.role,lab:PQ.lab(),active:true,sites:me.sites||[]});
  sites=r[1]})}
function hasT(u){return u.role==='technician'||(u.xroles||[]).indexOf('technician')>=0}
function digits(v){return String(v||'').replace(/[^0-9]/g,'').replace(/^0+/,'')}
/* ---- page permissions: which page each role sees (pq_meta/perms, read by every gate) ---- */
function pmCur(href,role){var r=pmap[role];if(r&&Object.prototype.hasOwnProperty.call(r,href))return !!r[href];return RP.builtin({role:role},href)}
function pmGroups(){var out=[],seen={};var EK=(window.RP&&RP.EDITKEY)||'#edit-prod-stock';
 out.push({t:'تعديل الإنتاج والمخزن',i:[{label:'تعديل الإنتاج والمخزن (٥ صفحات + إضافة صبة)',href:EK,note:'مفتاح واحد: جدول التوزيع · التسليمات والإنتاج · الرصيد والتنبيهات · الوارد · الهالك والتكلفة + إضافة صبة'}]});
 (window.WSM_NAV||[]).forEach(function(g){
 var items=g.i.filter(function(x){var h=String(x[1]).split('#')[0];return h&&h!=='#'&&h.indexOf('.html')>0});
 if(items.length)out.push({t:g.t,i:items.map(function(x){return{label:x[0],href:String(x[1]).split('#')[0]}})});
 items.forEach(function(x){seen[String(x[1]).split('#')[0]]=1})});
 var extra=RP.pages().filter(function(p){return !seen[p.href]&&p.href!==EK});
 if(extra.length)out.push({t:'صفحات بدون بند في القائمة',i:extra});
 return out}
function pmBaseCur(href,role){var r=pbase[role];if(r&&Object.prototype.hasOwnProperty.call(r,href))return !!r[href];return RP.builtin({role:role},href)}
function pmChanges(m){var out=[];RP.pages().forEach(function(p){RP.ROLES.forEach(function(r){
 var before=pmBaseCur(p.href,r),after=!!(m[r]&&m[r][p.href]);
 if(before!==after)out.push((after?'+ ':'− ')+RP.RN[r]+': '+p.label)})});return out}
function pagesTab(){
 var h='<div class="pq-card"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap">'
  +'<div><h2 style="margin:0">صلاحيات الصفحات</h2><div class="pq-mut" style="font-size:12.5px;margin-top:4px">حدد لكل دور الصفحات اللي يشوفها. التغيير يسري على المنصة كلها فور الحفظ، ويتسجل باسمك ووقته في سجل التعديلات.</div></div>'
  +'<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="pq-btn sm" id="pm-save"'+(pcan?'':' disabled')+'>حفظ الصلاحيات</button><button class="pq-btn ghost sm" id="pm-reset"'+(pcan?'':' disabled')+'>رجوع للافتراضي</button></div></div>'
  +'<div class="pq-note '+(pcan?'blue':'')+'" style="margin-top:8px;font-size:12.5px">'+(pcan
   ?'العلامة الملوّنة = الدور بيشوف الصفحة. شيل العلامة يقفلها عليه. ولو فتحت صفحة لدور، الأزرار اللي جوّاها بتفضل حسب صلاحياته (مثال: فتح «الكسر» لفني الموقع يعرض بس من غير إدخال نتيجة).'
   :'عرض فقط: التعديل متاح لمدير المحطة أو مدير الجودة.')+'</div></div>';
 pmGroups().forEach(function(g){
  h+='<div class="pq-card"><h3 style="margin:0 0 6px">'+esc(g.t)+'</h3>'
   +g.i.map(function(it){return '<div class="pp-row"><div class="pp-name"><b>'+esc(it.label)+'</b>'+(it.note?'<span class="pq-mut" style="font-size:11.5px">'+esc(it.note)+'</span>':'<span class="pp-href" dir="ltr">'+esc(it.href)+'</span>')+'</div><div class="pp-roles">'
    +RP.ROLES.map(function(r){return '<button type="button" class="pp-chip'+(pmCur(it.href,r)?' on':'')+'" data-href="'+esc(it.href)+'" data-role="'+r+'"'+(pcan?'':' disabled')+'>'+esc(RP.RN[r])+'</button>'}).join('')
    +'</div></div>'}).join('')+'</div>'});
 return h}
function wirePages(){
 [].forEach.call(root.querySelectorAll('.pp-chip'),function(b){b.onclick=function(){
  if(!pcan)return;var href=b.getAttribute('data-href'),role=b.getAttribute('data-role');
  pmap[role]=pmap[role]||{};var v=!pmCur(href,role);pmap[role][href]=v;b.className='pp-chip'+(v?' on':'');b.blur()}});
 function save(){if(!pcan)return;
  var m={};RP.ROLES.forEach(function(r){m[r]={};RP.pages().forEach(function(p){m[r][p.href]=pmCur(p.href,r)})});
  var ch=pmChanges(m);if(!ch.length){alert('مفيش تغيير عن الوضع الحالي.');return}
  RP.save(m,ch.join(' · ')).then(function(){alert('اتحفظت. التغيير ساري على المنصة الآن.\n\n'+ch.join('\n'));location.reload()},function(e){alert('فشل الحفظ: '+((e&&e.message)||e))})}
 var a=document.getElementById('pm-save');if(a)a.onclick=save;
 var r2=document.getElementById('pm-reset');if(r2)r2.onclick=function(){if(!pcan)return;
  if(!confirm('رجوع كل الصفحات للمصفوفة الافتراضية؟ (هيتمسح أي تخصيص)'))return;
  RP.save({},'رجوع للمصفوفة الافتراضية').then(function(){alert('تم الرجوع للافتراضي.');location.reload()},function(e){alert('فشل: '+((e&&e.message)||e))})};
}
function draw(){var mgr=pcan;
 var counts={manager:0,quality:0,dispatcher:0,technician:0,sampler:0,storekeeper:0};users.forEach(function(u){if(counts[u.role]!==undefined)counts[u.role]++;(u.xroles||[]).forEach(function(x){if(counts[x]!==undefined)counts[x]++})});
 var h='<div class="pq-grid c4">'+[['مدير المحطة',counts.manager,'صلاحية كاملة: المواقع والمشاريع، المستخدمون، حذف السجلات، كل التقارير'],['مدير الجودة',counts.quality,'اعتماد الصبّات، إدخال نتائج الكسر والتقييم، إعدادات القبول، إنشاء رابط الاستشاري'],['مشرف التوزيع',counts.dispatcher,'تسجيل الصبّات والخلاطات، تأكيد خروج وعودة خلاطات الخرسانة على لوحة متابعة خلاطات الخرسانة، ملخص زمن الرحلة'],['فني الموقع',counts.technician,'تسجيل الصبّات ورفع الصور في مواقعه المسندة فقط — أكثر من فني في نفس الموقع'],['فني العينات',counts.sampler,'تسجيل مجموعات المكعبات ومتابعة المعالجة والكسر وإدخال القراءة ورفع صور شاشة الجهاز. لا يعتمد النتيجة ولا يرى الإعدادات أو التقارير'],['أمين المخزن',counts.storekeeper,'يسجّل الخامات الواردة (الركام والأسمنت) طول اليوم ويعدّل سجلاته، ويشوف الأرصدة ومصادر الخامات. لا يحذف، ولا يعدّل أسعارا أو إعدادات، ولا يرى الصب أو المكعبات أو تقارير الجودة'],['الاستشاري','—','قراءة فقط عبر رابط، مقيّد بمشروع وبنود يختارها مدير الجودة']].map(function(c,i){return '<div class="pq-card" style="border-top:4px solid '+['#7c3aed','#0d9488','#b45309','#16a34a','#0369a1','#475569','#c2410c'][i]+'"><h3>'+c[0]+'</h3><div style="font-size:26px;font-weight:800;color:'+['#7c3aed','#0d9488','#b45309','#16a34a','#0369a1','#475569','#c2410c'][i]+'">'+c[1]+'</div><div class="pq-mut">'+c[2]+'</div></div>'}).join('')+'</div>';
 h+='<div class="pq-card"><h3 style="margin:0 0 4px">تحديد دور شخص</h3><div class="pq-mut" style="font-size:12.5px">ابحث بالبريد الإلكتروني أو الموبايل: لو الشخص موجود في المنصة هيظهر ببياناته وتغيّر دوره من هنا — من غير ما تعمل حساب تاني.</div>'
  +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><input id="pq-find" style="flex:1;min-width:200px;border:1.5px solid var(--pq-line);border-radius:8px;padding:8px;font:400 13px Cairo,system-ui" placeholder="بريد إلكتروني أو موبايل"><button class="pq-btn sm" id="pq-findb">بحث</button></div><div id="pq-findr" style="margin-top:8px"></div></div>';
 h+='<div class="pq-card"><div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">المستخدمون</h2>'+(mgr?'<button class="pq-btn or" id="pq-add">+ إضافة مستخدم</button>':'')+'</div>';
 h+='<div class="pq-tw" style="margin-top:10px"><table class="pq-tbl resp"><thead><tr><th>الاسم</th><th>الدور</th><th>المواقع / النطاق</th><th>الحالة</th><th>إجراءات</th></tr></thead><tbody>';
 h+=users.map(function(u){return '<tr><td><b>'+esc(u.name||'')+'</b><br><span class="pq-mut">'+esc(u._id)+(u.phone?' · '+esc(u.phone):'')+'</span></td><td data-h="الدور"><span class="pq-chip '+(({manager:'b',quality:'g',dispatcher:'o',technician:'y',storekeeper:'n'})[u.role]||'n')+'">'+(RN[u.role]||esc(u.role))+'</span>'+(u.xroles||[]).map(function(x){return ' <span class="pq-chip n">+ '+(RN[x]||esc(x))+'</span>'}).join('')+'</td><td data-h="المواقع / النطاق">'+(hasT(u)?esc((u.sites||[]).join('، ')||'—'):'كل المواقع')+'</td><td data-h="الحالة">'+(u.active===false?'<span class="pq-chip r">موقوف</span>':'<span class="pq-chip g">نشط</span>')+(u.leave?' <span class="pq-chip r">إجازة</span>':'')+'</td><td data-h="إجراءات">'+(mgr?'<button class="pq-btn ghost sm" data-e="'+esc(u._id)+'">تعديل</button> <button class="pq-btn ghost sm" data-t="'+esc(u._id)+'">'+(u.active===false?'إرجاع الحساب':'إيقاف الحساب')+'</button>':'<span class="pq-mut">اطلاع</span>')+'</td></tr>'}).join('');
 h+='</tbody></table></div><div class="pq-note" style="margin-top:8px">• إضافة مستخدم: اكتب بريده الإلكتروني واسمه ودوره (ومواقعه لفني الموقع). بعدها يفتح النظام ويدخل بحساب جوجل بنفس البريد الإلكتروني، أو يضغط «تفعيل حسابي» ويضع كلمة مرور خاصة به. البريد الإلكتروني غير المضاف هنا لا يملك صلاحية الدخول<br>• يمكن إسناد أكثر من فني لنفس الموقع (مثل برج اللوتس: محمود وحسن)، والفني الواحد يمكن ربطه بأكثر من موقع — وكل فني يسجّل الصبة باسمه فيظهر من سجّلها.<br>• الاستشاري لا يحتاج حساب دخول، وينشئه مدير الجودة ويحدد فيه المشروع والبنود الظاهرة، ويمكن إلغاؤه في أي وقت.<br>• كل تغيير في الأدوار أو المواقع يسجَّل في سجل التدقيق باسم من قام به ووقته.</div></div>';
 h+='<div class="pq-card"><h2>جدول الصلاحيات حسب الدور</h2><div class="pq-tw"><table class="pq-tbl"><thead><tr><th>الصلاحية</th><th style="background:#7c3aed">مدير المحطة</th><th style="background:#0d9488">مدير الجودة</th><th style="background:#b45309">مشرف التوزيع</th><th style="background:#16a34a">فني الموقع</th><th style="background:#0369a1">فني العينات</th><th style="background:#475569">أمين المخزن</th><th style="background:#c2410c">الاستشاري</th></tr></thead><tbody>'+MATRIX.map(function(r){return '<tr><td>'+r[0]+'</td>'+r.slice(1).map(function(c){return '<td>'+(c==='✓'?'<span class="pq-chip g">✓</span>':c==='—'?'—':'<span class="pq-chip b">'+esc(c)+'</span>')+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div><div class="pq-mut" style="margin-top:6px">✓ صلاحية كاملة · مقيدة: بنطاق محدد · اطلاع: قراءة فقط · — غير متاحة<br>«افتراضيًا / قابل للتفعيل»: صلاحيات مراحل لوحة متابعة خلاطات الخرسانة تتغير حسب الإعداد. يحدد مدير المحطة الأدوار المسموح لها بكل مرحلة من بطاقة «إعدادات لوحة متابعة خلاطات الخرسانة»، ويستطيع المدير ومدير الجودة تأكيد أي مرحلة دائما.</div></div>';
 h+='<div class="pq-card"><h2>روابط الاستشاري</h2><div id="pq-shares"></div>'+(PQ.can('consultLinks')?'<button class="pq-btn sm" id="pq-newshare">+ إنشاء رابط استشاري</button>':'')+'</div>';
 if(loadErr)h='<div class="pq-note" style="background:#fee2e2;border:1px solid #dc2626;color:#991b1b;margin-bottom:8px">'+esc(loadErr)+'</div>'+h;
 var tabs='<div class="pq-tabs" style="margin-bottom:10px"><a href="#" data-tb="users" class="'+(tab==='users'?'on':'')+'">المستخدمون والأدوار</a><a href="#" data-tb="pages" class="'+(tab==='pages'?'on':'')+'">صلاحيات الصفحات</a><a href="sync.html">المزامنة</a></div>';
 root.innerHTML=tabs+'<div id="tb-users"'+(tab==='users'?'':' style="display:none"')+'>'+h+'</div><div id="tb-pages"'+(tab==='pages'?'':' style="display:none"')+'>'+pagesTab()+'</div>';
 [].forEach.call(root.querySelectorAll('[data-tb]'),function(a){a.onclick=function(e){e.preventDefault();tab=a.getAttribute('data-tb');
  document.getElementById('tb-users').style.display=tab==='users'?'':'none';
  document.getElementById('tb-pages').style.display=tab==='pages'?'':'none';
  [].forEach.call(root.querySelectorAll('[data-tb]'),function(x){x.className=x.getAttribute('data-tb')===tab?'on':''})}});
 wire();wirePages();drawShares()}
function wire(){var q=function(s){return root.querySelector(s)};
 var ad=q('#pq-add');if(ad)ad.onclick=function(){userForm(null)};
 var fb=q('#pq-findb');if(fb)fb.onclick=findUser;
 var fi=q('#pq-find');if(fi)fi.onkeydown=function(e){if(e.key==='Enter')findUser()};
 [].forEach.call(root.querySelectorAll('[data-e]'),function(b){b.onclick=function(){userForm(users.filter(function(u){return u._id===b.dataset.e})[0])}});
 [].forEach.call(root.querySelectorAll('[data-t]'),function(b){b.onclick=function(){var u=users.filter(function(x){return x._id===b.dataset.t})[0];if(!u)return;
  toggleUser(u)}});
 var ns=q('#pq-newshare');if(ns)ns.onclick=shareForm}
/* إيقاف/تفعيل حساب: تأكيد واضح + عرض الشغل المفتوح باسمه + تحويله لمستخدم تاني بنفس الدور */
function loadWork(u){
 var L=PQ.labPath();
 return PQ.listColl(L+'/pq_pours',500).catch(function(){return[]}).then(function(ps){
  var mine=(ps||[]).filter(function(p){return (p.status==='open'||p.status==='planned')&&(p.techs||[]).indexOf(u._id)>=0});
  return Promise.all(mine.map(function(p){return PQ.listColl(L+'/pq_pours/'+p._id+'/sets',200).catch(function(){return[]})})).then(function(arr){
   var pending=0;
   (arr||[]).forEach(function(ss){(ss||[]).forEach(function(s){if(s.stage!=='broken'&&s.stage!=='rejected'&&!(s.results&&s.results.length))pending++})});
   return PQ.getDoc(L+'/pq_sched/'+PQ.today()).catch(function(){return null}).then(function(day){
    var rows=((day&&day.entries)||[]).filter(function(e){return (e.techs||[]).indexOf(u._id)>=0});
    return{pours:mine,sets:pending,rows:rows,day:day}})})})}
function toggleUser(u){
 var off=u.active!==false;
 var ov=document.createElement('div');ov.setAttribute('data-cc-skip','1');
 ov.style.cssText='position:fixed;inset:0;z-index:1000000;background:rgba(15,23,42,.55);display:flex;align-items:flex-start;justify-content:center;padding:18px;overflow:auto;direction:rtl';
 var head='<h3 style="margin:0 0 4px;color:'+(off?'#b91c1c':'#166534')+'">'+(off?'إيقاف حساب ':'إرجاع حساب ')+esc(u.name||u._id)+'</h3>'
  +'<div class="pq-mut" style="font-size:12.5px;margin-bottom:8px">'+esc(u._id)+' · '+esc(RN[u.role]||u.role||'')+'</div>';
 ov.innerHTML='<div class="pq-card" style="max-width:620px;width:100%;margin-top:26px;border:2px solid '+(off?'#b91c1c':'#16a34a')+'">'+head+'<div id="tu-body" class="pq-mut">جارٍ قراءة الشغل المفتوح باسمه…</div></div>';
 document.body.appendChild(ov);
 ov.querySelector('.pq-card').addEventListener('click',function(e){if(e.target&&e.target.id==='tu-no')ov.remove()});
 var cands=users.filter(function(x){return x._id!==u._id&&x.active!==false&&(x.role===u.role||(x.xroles||[]).indexOf(u.role)>=0)});
 if(!off){
  ov.querySelector('#tu-body').outerHTML='<div style="font-size:13px;line-height:1.9">• الحساب يرجع يفتح المنصة بصلاحياته زي الأول.<br>• بياناته القديمة وتوقيعاته زي ما هي.</div>'
   +'<div style="display:flex;gap:8px;margin-top:14px"><button class="pq-btn" id="tu-ok">إرجاع الحساب</button><button class="pq-btn ghost" id="tu-no">إلغاء</button></div><div id="tu-st" class="pq-mut" style="font-size:12.5px;margin-top:8px"></div>';
  bindOk(ov,u,false,null);
  return}
 loadWork(u).then(function(w){
  var opts=cands.map(function(c){return '<option value="'+esc(c._id)+'">'+esc(c.name||c._id)+'</option>'}).join('');
  var work='<div style="font-size:13px;line-height:1.85">'
   +'<b>الشغل المفتوح باسمه دلوقتي:</b><br>'
   +'• صبات مفتوحة/مخططة: <b>'+(w.pours.length||0)+'</b>'+(w.pours.length?' ('+w.pours.slice(0,4).map(function(p){return esc(p.disp||p.pourId||p._id)}).join('، ')+(w.pours.length>4?' …':'')+')':'')+'<br>'
   +'• عينات مستنية كسر أو نتيجة: <b>'+(w.sets||0)+'</b><br>'
   +'• صفوف في جدول توزيع اليوم: <b>'+(w.rows.length||0)+'</b></div>'
   +'<div class="pq-note" style="background:#f8fafc;border:1px solid var(--pq-line);font-size:12.5px;margin-top:8px">الإيقاف مش بيمسح أي حاجة: اسمه وتوقيعاته والصبات والتقارير القديمة اللي باسمه تفضل زي ما هي. اللي تحبه هنا هو تحويل الشغل <b>اللسه مفتوح</b> لمستخدم تاني بنفس الدور.</div>'
   +'<div style="margin-top:10px;font-size:13px"><label style="font-weight:700">حوّل الشغل المفتوح إلى:</label><br>'
   +'<select id="tu-to" style="width:100%;max-width:360px;padding:8px;border:1.5px solid var(--pq-line);border-radius:8px;margin-top:5px"><option value="">— من غير تحويل —</option>'+opts+'</select>'
   +(cands.length?'':'<div class="pq-mut" style="font-size:12px;margin-top:4px">مفيش مستخدم تاني نشط بنفس الدور. ضيف واحد الأول من «إضافة مستخدم» لو عايز تحوّل الشغل.</div>')+'</div>'
   +'<div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap"><button class="pq-btn" id="tu-ok" style="background:#b91c1c;border-color:#b91c1c;color:#fff">إيقاف الحساب</button><button class="pq-btn ghost" id="tu-no">إلغاء</button></div>'
   +'<div id="tu-st" class="pq-mut" style="font-size:12.5px;margin-top:8px"></div>';
  ov.querySelector('#tu-body').outerHTML=work;
  bindOk(ov,u,true,w);
 },function(){ov.querySelector('#tu-body').innerHTML='<div style="color:#b91c1c">تعذر قراءة الشغل المفتوح. مااتعملش أي تغيير — جرّب تاني.</div><div style="margin-top:10px"><button class="pq-btn ghost" id="tu-no">إغلاق</button></div>'})}
function bindOk(ov,u,off,w){
 var ok=ov.querySelector('#tu-ok'),st=ov.querySelector('#tu-st');
 if(!ok)return;
 ok.onclick=function(){
  var sel=ov.querySelector('#tu-to'),to=sel?sel.value:'';
  var toName='';if(to){var c=users.filter(function(x){return x._id===to})[0];toName=c?(c.name||c._id):to}
  ok.disabled=true;st.textContent='جارٍ التنفيذ…';
  var L=PQ.labPath();
  PQ.patchDoc('/station_users/'+encodeURIComponent(u._id),{active:off?false:true})
   .then(function(){return PQ.audit('user-toggle',u._id,(off?'إيقاف حساب ':'إرجاع حساب ')+(u.name||u._id)+(to?' — تحويل الشغل إلى '+toName:''))})
   .then(function(){
    if(!off||!to)return true;
    st.textContent='جارٍ تحويل الشغل إلى '+toName+'…';
    var chain=Promise.resolve();
    (w.pours||[]).forEach(function(p){
     chain=chain.then(function(){
      var techs=(p.techs||[]).filter(function(x){return x!==u._id});if(techs.indexOf(to)<0)techs.push(to);
      var names=Object.assign({},p.techNames||{});names[to]=toName;delete names[u._id];
      return PQ.patchDoc(L+'/pq_pours/'+p._id,{techs:techs,techNames:names})})});
    if(w.day&&(w.rows||[]).length){
     chain=chain.then(function(){
      var entries=(w.day.entries||[]).map(function(e){
       if((e.techs||[]).indexOf(u._id)<0)return e;
       var t=(e.techs||[]).filter(function(x){return x!==u._id});if(t.indexOf(to)<0)t.push(to);
       var nm=Object.assign({},e.techNames||{});nm[to]=toName;delete nm[u._id];
       return Object.assign({},e,{techs:t,techNames:nm})});
      return PQ.patchDoc(L+'/pq_sched/'+w.day._id,{entries:entries})})}
    return chain.then(function(){return PQ.audit('handover',u._id,'تحويل شغل '+(u.name||u._id)+' إلى '+toName+' ('+(w.pours||[]).length+' صبة · '+(w.rows||[]).length+' صف جدول)')})})
   .then(function(){ov.remove();load().then(draw)},function(e){ok.disabled=false;st.innerHTML='<span style="color:#b91c1c;font-weight:700">فشل: '+esc((e&&e.message)||e)+'</span>'})}}

function findUser(){
 var box=document.getElementById('pq-findr'),inp=document.getElementById('pq-find');if(!box||!inp)return;
 var q=inp.value.trim();if(!q){box.innerHTML='<div class="pq-note">اكتب بريد أو موبايل.</div>';return}
 var ql=q.toLowerCase(),qd=digits(q);
 var hit=users.filter(function(u){return u._id===ql||(qd.length>=7&&digits(u.phone)===qd)})[0];
 if(hit){
  box.innerHTML='<div class="pq-card" style="border:1.5px solid #0f766e;background:#f0fdfa"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><div><b style="font-size:14px">'+esc(hit.name||hit._id)+'</b>'
   +'<div class="pq-mut" style="font-size:12.5px">'+esc(hit._id)+(hit.phone?' · '+esc(hit.phone):'')+'</div>'
   +'<div style="margin-top:6px"><span class="pq-chip '+(({manager:'b',quality:'g',dispatcher:'o',technician:'y',storekeeper:'n'})[hit.role]||'n')+'">'+(RN[hit.role]||esc(hit.role))+'</span>'
   +(hit.xroles||[]).map(function(x){return ' <span class="pq-chip n">+ '+(RN[x]||esc(x))+'</span>'}).join('')
   +(hit.active===false?' <span class="pq-chip r">موقوف</span>':' <span class="pq-chip g">نشط</span>')
   +(hit.leave?' <span class="pq-chip r">إجازة</span>':'')+'</div>'
   +'<div class="pq-mut" style="font-size:12px;margin-top:4px">المواقع: '+esc((hit.sites||[]).join('، ')||'كل المواقع')+'</div></div>'
   +(pcan?'<div><button class="pq-btn sm" data-fu="1">تغيير الدور / تعديل</button></div>':'<span class="pq-mut">اطلاع</span>')+'</div>'
   +'<div class="pq-note" style="margin-top:8px;font-size:12px">الشخص ده موجود بالفعل — تغيير دوره هنا بيسري على طول وبيتسجل باسمك ووقته.</div></div>';
  var b=box.querySelector('[data-fu]');if(b)b.onclick=function(){userForm(hit)};
  return}
 box.innerHTML='<div class="pq-note" style="font-size:12.5px">مفيش حد بالبريد أو الموبايل ده في المحطة. تقدر تضيفه جديد بدوره من القايمة.'
  +(pcan?'<div style="margin-top:8px"><button class="pq-btn gr sm" id="pq-fadd">+ إضافة «'+esc(q)+'»</button></div>':'')+'</div>';
 var ab=document.getElementById('pq-fadd');if(ab)ab.onclick=function(){userForm(null,/@/.test(q)?q:'')};
}
function userForm(u,prefill){var isNew=!u;u=u||{role:'technician',sites:[],active:true};
 var self=!isNew&&String(u._id||'').toLowerCase()===String(PQ.email()||'').toLowerCase();
 var selfNote=self?'<div class="pq-note" style="font-size:12px;margin-top:6px">بصفتك '+(RN[PQ.role()]||PQ.role())+'، ماتقدرش تغيّر دورك أو صلاحياتك بنفسك — ده شغل مدير المحطة.</div>':'';
 var w=document.createElement('div');w.className='pq-card';w.style.border='2px solid var(--pq-navy)';
 w.innerHTML='<h3>'+(isNew?'إضافة مستخدم':'تعديل '+esc(u.name||u._id))+'</h3><div class="pq-grid c2">'
 +'<div class="pq-f"><label>البريد الإلكتروني (حساب الدخول)</label><input id="uf-em" type="email" value="'+esc(isNew?(prefill||''):u._id)+'" '+(isNew?'':'disabled')+'></div>'
 +'<div class=\"pq-f\"><label>الموبايل (اختياري — للتحقق من التكرار)</label><input id=\"uf-ph\" inputmode=\"tel\" dir=\"ltr\" value=\"'+esc(u.phone||'')+'\"></div>'
 +'<div class="pq-f"><label>الاسم</label><input id="uf-nm" value="'+esc(u.name||'')+'"></div>'
 +'<div class="pq-f"><label>الدور</label><select id="uf-role"><option value="manager"'+(u.role==='manager'?' selected':'')+'>مدير المحطة</option><option value="quality"'+(u.role==='quality'?' selected':'')+'>مدير الجودة</option><option value="dispatcher"'+(u.role==='dispatcher'?' selected':'')+'>مشرف التوزيع</option><option value="technician"'+(u.role==='technician'?' selected':'')+'>فني موقع</option><option value="operator"'+(u.role==='operator'?' selected':'')+'>مشغل المحطة</option><option value="sampler"'+(u.role==='sampler'?' selected':'')+'>فني العينات</option><option value="storekeeper"'+(u.role==='storekeeper'?' selected':'')+'>أمين المخزن</option></select></div>'
 +'<div class="pq-f"><label>صلاحيات إضافية</label><div id="uf-x">'+XR.map(function(x){return '<label style="display:inline-flex;gap:4px;align-items:center;margin:3px 8px 3px 0;font-size:13px"><input type="checkbox" value="'+x[0]+'"'+((u.xroles||[]).indexOf(x[0])>=0?' checked':'')+'> '+x[1]+'</label>'}).join('')+'</div></div>'
 +'<div class="pq-f"><label>المواقع المسندة (لفني الموقع)</label><div id="uf-sites">'+sites.map(function(s){return '<label style="display:inline-flex;gap:4px;align-items:center;margin:3px 8px 3px 0;font-size:13px"><input type="checkbox" value="'+esc(s.name)+'"'+((u.sites||[]).indexOf(s.name)>=0?' checked':'')+'> '+esc(s.name)+'</label>'}).join('')+'</div></div>'
 +'<div class="pq-f" style="margin-top:6px"><label style="display:inline-flex;gap:6px;align-items:center"><input type="checkbox" id="uf-leave"'+(u.leave?' checked':'')+'> في إجازة (لا يظهر للإسناد في الجدول)</label></div>'
 +'</div>'+selfNote+'<div style="display:flex;gap:8px;margin-top:10px"><button class="pq-btn gr sm" id="uf-ok">حفظ</button><button class="pq-btn ghost sm" id="uf-no">إلغاء</button></div>';
 root.insertBefore(w,root.firstChild);w.scrollIntoView({behavior:'smooth'});
 var syncX=function(){var pr=w.querySelector('#uf-role').value;[].forEach.call(w.querySelectorAll('#uf-x input'),function(c){if(c.value===pr){c.checked=false;c.disabled=true}else c.disabled=self||false})};w.querySelector('#uf-role').onchange=syncX;syncX();
 if(self){w.querySelector('#uf-role').disabled=true;[].forEach.call(w.querySelectorAll('#uf-x input'),function(c){c.disabled=true})}
 w.querySelector('#uf-no').onclick=function(){w.remove()};
 w.querySelector('#uf-ok').onclick=function(){var em=w.querySelector('#uf-em').value.trim().toLowerCase();if(!em)return alert('البريد الإلكتروني مطلوب.');
  var dup=users.filter(function(x){return x._id===em})[0];
  if(isNew&&dup){alert('البريد '+em+' موجود بالفعل في المحطة'+(dup.name?' ('+dup.name+')':'')+' بدور '+(RN[dup.role]||dup.role)+'. غيّر دوره من كارت البحث بدل ما تضيفه تاني.');return}
  var nmv=w.querySelector('#uf-nm').value.trim();if(!nmv&&!isNew)nmv=(u.name||'');
  var phv=(w.querySelector('#uf-ph').value||'').trim();
  var dp=phv?users.filter(function(x){return x._id!==em&&digits(x.phone)&&digits(x.phone)===digits(phv)})[0]:null;
  if(dp){alert('الموبايل ده مسجل بالفعل لـ'+(dp.name||dp._id)+' ('+dp._id+'). راجع الرقم أو عدّل دوره من كارت البحث.');return}
  var oldRole=isNew?'':(u.role||'');
  var rec={name:nmv,phone:phv,role:w.querySelector('#uf-role').value,lab:PQ.lab(),xroles:[].map.call(w.querySelectorAll('#uf-x input:checked'),function(c){return c.value}),leave:w.querySelector('#uf-leave').checked,sites:[].map.call(w.querySelectorAll('#uf-sites input:checked'),function(c){return c.value})};
  /* الإيقاف مايتلغيش بالغلط: زمان كل تعديل كان بيبعت active:true فيرجّع الموقوف. الحالة بتتحفظ زي ما هي
     وبتتغير بس من زرار «إيقاف/إرجاع الحساب»، واللي مش مسموح ليه يعدّل الدور مايبعتوش أصلًا. */
  var self=(em===String(PQ.email()||'').toLowerCase());
  if(!isNew){
   if(u.active===false)rec.active=false;
   if(self){delete rec.role;delete rec.xroles;delete rec.lab}
  }
  PQ.patchDoc('/station_users/'+encodeURIComponent(em),rec).catch(function(){return PQ.createDoc('/station_users',em,Object.assign({active:true},rec))}).then(function(){return PQ.audit(isNew?'user-add':'user-role',em,(isNew?'إضافة ':'تعديل ')+rec.name+(rec.role?' — الدور: '+(oldRole&&oldRole!==rec.role?(RN[oldRole]||oldRole)+' → ':'')+(RN[rec.role]||rec.role):' — بيانات شخصية'))}).then(function(){w.remove();load().then(draw)},function(e){alert('فشل الحفظ: '+((e&&e.message)||e))})}}
function drawShares(){PQ.query('pq_shares',[{f:'lab',v:PQ.lab()}],null,200).catch(function(){return PQ.listColl('/pq_shares',100)}).catch(function(){return[]}).then(function(ss){var box=document.getElementById('pq-shares');if(!box)return;var dead=ss.filter(function(x){return x.active===false||x.revoked}).length;ss=ss.filter(function(x){return x.active!==false&&!x.revoked});
 box.innerHTML='<div class="pq-tw"><table class="pq-tbl"><thead><tr><th>الرابط</th><th>النطاق</th><th>أنشئ</th><th></th></tr></thead><tbody>'+ss.map(function(s){var url=CCVer.cfg().baseUrl+'/pq-view.html?s='+s._id;
  return '<tr><td style="direction:ltr;text-align:left"><a href="'+url+'" target="_blank">'+esc(url)+'</a></td><td>'+(s.pourId?'صبة واحدة':'موقع: '+esc(s.site||'كل المواقع'))+' · '+(s.pourIds?s.pourIds.length+' صبة':'')+' · '+esc((s.items||[]).join('، '))+'</td><td class="pq-mut">'+esc((s.by||'').split('@')[0])+'</td><td><button class="pq-btn ghost sm" data-cp="'+esc(url)+'">نسخ</button> <button class="pq-btn ghost sm" data-ds="'+s._id+'">إلغاء الرابط</button></td></tr>'}).join('')+'</tbody></table></div>'+(ss.length?'':'<p class="pq-mut" style="margin:8px 0">لا روابط فعالة.</p>')+(dead?'<p class="pq-mut" style="margin:6px 0">'+dead+' رابط ملغي (مخفي، ولا يفتح).</p>':'')+'<div id="pq-shmsg"></div>';
 [].forEach.call(box.querySelectorAll('[data-cp]'),function(b){b.onclick=function(){copyTxt(b.dataset.cp,function(ok){b.textContent=ok?'نُسخ':'تعذر النسخ';setTimeout(function(){b.textContent='نسخ'},1500)})}});
 [].forEach.call(box.querySelectorAll('[data-ds]'),function(b){b.onclick=function(){if(!confirm('إلغاء الرابط؟ لن يستطيع الاستشاري فتحه مرة أخرى.'))return;PQ.revokeShare(b.dataset.ds).catch(function(){return null}).then(function(){return PQ.patchDoc('/pq_shares/'+b.dataset.ds,{active:false})}).then(drawShares).catch(function(e){var m=document.getElementById('pq-shmsg');if(m)m.innerHTML='<div class="pq-note" style="background:#fee2e2;border:1px solid #dc2626;color:#991b1b">تعذر إلغاء الرابط: '+esc((e&&e.message)||e)+'</div>'})}})}).catch(function(){})}
function copyTxt(t,done){var ok=function(){done(true)},no=function(){try{var a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();var k=document.execCommand('copy');a.remove();done(!!k)}catch(e){done(false)}};if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,no);else no()}
var shareBusy=false;
function shareForm(){var old=document.getElementById('pq-shareform');if(old){old.scrollIntoView({behavior:'smooth',block:'center'});return}
 if(shareBusy)return;shareBusy=true;
 var w=document.createElement('div');w.id='pq-shareform';w.className='pq-card';w.style.border='2px solid var(--pq-navy)';
 PQ.listColl(PQ.labPath()+'/pq_pours',500).catch(function(){return[]}).then(function(ps){shareBusy=false;if(document.getElementById('pq-shareform'))return;ps.sort(function(a,b){return(b.date||'').localeCompare(a.date||'')});
 w.innerHTML='<h3>إنشاء رابط استشاري (قراءة فقط)</h3><div class="pq-grid c2"><div class="pq-f"><label>النطاق</label><select id="sf-scope"><option value="">كل الصبات المختارة</option>'+sites.map(function(s){return '<option value="'+esc(s.name)+'">موقع: '+esc(s.name)+'</option>'}).join('')+'</select></div><div class="pq-f"><label>البنود الظاهرة</label><div><label style="font-size:13px"><input type="checkbox" checked disabled> الصبات ونتائج المكعبات</label></div></div></div><div class="pq-f" style="margin-top:6px"><label>الصبات المشمولة في الرابط</label><div id="sf-pours">'+(ps.map(function(p){return '<label style="display:inline-flex;gap:4px;align-items:center;margin:3px 8px 3px 0;font-size:13px" data-site="'+esc(p.site||'')+'"><input type="checkbox" value="'+esc(p._id)+'" checked> '+esc(p.disp||p.pourId||p._id)+' · '+esc(p.site||'')+' · '+esc(p.date||'')+'</label>'}).join('')||'<span class="pq-mut">لا صبات.</span>')+'</div></div><div id="sf-res"></div><div style="display:flex;gap:8px;margin-top:10px"><button class="pq-btn gr sm" id="sf-ok">إنشاء الرابط</button><button class="pq-btn ghost sm" id="sf-no">إغلاق</button></div>';
 root.insertBefore(w,root.firstChild);w.scrollIntoView({behavior:'smooth',block:'center'});w.querySelector('#sf-no').onclick=function(){w.remove()};
 w.querySelector('#sf-scope').onchange=function(){var v=w.querySelector('#sf-scope').value;[].forEach.call(w.querySelectorAll('#sf-pours label'),function(l){l.style.display=(!v||l.dataset.site===v)?'inline-flex':'none'})};
 var res=w.querySelector('#sf-res');
 w.querySelector('#sf-ok').onclick=function(){var btn=this;var site=w.querySelector('#sf-scope').value;
  var ids=[].map.call(w.querySelectorAll('#sf-pours label'),function(l){var c=l.querySelector('input');return(c&&c.checked&&l.style.display!=='none')?c.value:null}).filter(function(x){return x});
  if(!ids.length){res.innerHTML='<div class="pq-note" style="background:#fee2e2;border:1px solid #dc2626;color:#991b1b;margin-top:8px">اختر صبة واحدة على الأقل.</div>';return}
  btn.disabled=true;res.innerHTML='';
  PQ.createShare({site:site||undefined,pourIds:ids,items:['pours','results']}).then(function(tok){var url=CCVer.cfg().baseUrl+'/pq-view.html?s='+tok;drawShares();
   res.innerHTML='<div style="margin-top:10px;border:2px solid #16a34a;background:#f0fdf4;border-radius:10px;padding:10px"><div style="font-weight:800;color:#166534;margin-bottom:6px">أُنشئ الرابط. انسخه وأرسله إلى الاستشاري.</div><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><input id="sf-url" readonly dir="ltr" style="flex:1;min-width:240px;text-align:left" value="'+esc(url)+'"><button class="pq-btn sm" id="sf-cp" type="button">نسخ الرابط</button></div><div id="sf-cm" style="margin-top:6px;font-weight:700;color:#166534"></div></div>';
   var inp=res.querySelector('#sf-url');inp.onfocus=function(){inp.select()};inp.select();
   res.querySelector('#sf-cp').onclick=function(){copyTxt(url,function(ok){res.querySelector('#sf-cm').textContent=ok?'نُسخ الرابط. الصقه في رسالة للاستشاري.':'تعذّر النسخ تلقائيا. الرابط محدد فوق، اضغط Ctrl+C.';if(!ok)inp.select()})};
   btn.textContent='إنشاء رابط آخر';btn.disabled=false}).catch(function(e){btn.disabled=false;res.innerHTML='<div class="pq-note" style="background:#fee2e2;border:1px solid #dc2626;color:#991b1b;margin-top:8px">تعذر إنشاء الرابط: '+esc((e&&e.message)||e)+'</div>'})}})}
PQui.boot('إدارة المستخدمين والأدوار',function(m){me=m;pcan=PQ.hasAny(['manager','quality']);
 (window.RP?RP.load(true).then(function(x){pmap=x||{};pbase=JSON.parse(JSON.stringify(pmap))},function(){pmap={};pbase={}}):Promise.resolve()).then(function(){return load()}).then(draw).catch(function(e){root.innerHTML='<div class="pq-card"><b>تعذّر تحميل الصفحة</b><div class="pq-mut">'+esc(String(e&&e.message||e))+'</div></div>'})});
})();
