/* Sites & projects management (manager edits, quality views). Site prefix drives pour numbering (PL-0147). */
(function(){
var root=document.getElementById('pq-root');
var me=null,sites=[];
function esc(s){return PQ.esc(s)}
function load(){return PQ.listColl(PQ.labPath()+'/pq_sites',200).then(function(ss){sites=ss})}
var q='';
function hay(s){return [s.name,s.client,s.project,s.consultant,s.manager,s.phone,s.address].join(' ').toLowerCase()}
function match(s){return !q||hay(s).indexOf(q)>=0}
function rowsHTML(){var mgr=PQ.can('manageSites')===1,list=sites.filter(match);
 if(!list.length)return '<tr><td colspan="9" class="pq-mut">'+(sites.length?'لا نتائج للبحث.':'لا عملاء بعد. اضغط «+ إضافة عميل / موقع».')+'</td></tr>';
 return list.map(function(s){
  var tel=s.phone?('<a href="tel:'+esc(String(s.phone).replace(/[^0-9+]/g,''))+'" dir="ltr" style="color:inherit">'+esc(s.phone)+'</a>'):'—';
  return '<tr><td data-h="العميل"><b>'+esc(s.client||s.name)+'</b>'+(s.client&&s.name!==s.client?'<div class="pq-mut" style="font-size:11px">الموقع: '+esc(s.name)+'</div>':'')+'</td>'
  +'<td data-h="المشروع">'+esc(s.project||'—')+'</td>'
  +'<td data-h="الاستشاري">'+esc(s.consultant||'—')+'</td>'
  +'<td data-h="مدير المشروع / المسؤول">'+esc(s.manager||'—')+'</td>'
  +'<td data-h="رقم التليفون">'+tel+'</td>'
  +'<td data-h="عنوان المشروع">'+esc(s.address||'—')+'</td>'
  +'<td data-h="بادئة الترقيم">'+esc(s.prefix||'P')+'</td>'
  +'<td data-h="الحالة">'+(s.active===false?'<span class="pq-chip r">موقوف</span>':'<span class="pq-chip g">نشط</span>')+'</td>'
  +'<td data-h="">'+(mgr?'<button class="pq-btn ghost sm" data-e="'+s._id+'">تعديل</button>':'')+'</td></tr>'}).join('')}
function bindRows(){if(me.role!=='manager')return;
 [].forEach.call(root.querySelectorAll('[data-e]'),function(b){b.onclick=function(){form(sites.filter(function(s){return s._id===b.dataset.e})[0])}})}
function drawRows(){var tb=root.querySelector('#pq-rows');if(!tb)return;tb.innerHTML=rowsHTML();bindRows();
 var c=root.querySelector('#pq-cnt');if(c)c.textContent=sites.filter(match).length+' من '+sites.length+' عميل'}
function draw(){var mgr=PQ.can('manageSites')===1;
 var h='<div class="pq-card"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><h2 style="margin:0">سجل العملاء والمواقع</h2>'+(mgr?'<button class="pq-btn or" id="pq-add">+ إضافة عميل / موقع</button>':'<span class="pq-chip n">اطلاع</span>')+'</div>';
 h+='<div class="pq-f" style="margin-top:10px"><input id="pq-q" placeholder="بحث بالعميل أو المشروع أو الاستشاري أو المسؤول أو التليفون أو العنوان" value="'+esc(q)+'"></div>';
 h+='<div class="pq-mut" style="margin:8px 0"><span id="pq-cnt"></span> · السجل متزامن مع باقي النظام، واختيار العميل في الصبة المخططة يملّي المشروع والاستشاري والتليفون تلقائيا.</div>';
 h+='<div class="pq-tw"><table class="pq-tbl resp"><thead><tr><th>العميل</th><th>المشروع</th><th>الاستشاري</th><th>مدير المشروع / المسؤول</th><th>رقم التليفون</th><th>عنوان المشروع</th><th>بادئة الترقيم</th><th>الحالة</th><th></th></tr></thead><tbody id="pq-rows"></tbody></table></div>';
 h+='<div class="pq-note" style="margin-top:8px">بادئة الترقيم تُحدَّد لكل موقع (مثلا PL لبرج اللوتس) وتظهر في أرقام الصبات وأكواد المكعبات تلقائيا.</div></div>';
 h+='<div class="pq-card"><h2>إعدادات القبول والمعالجة</h2><div id="pq-set"></div></div>';
 root.innerHTML=h;
 drawRows();
 var ad=document.getElementById('pq-add');if(ad)ad.onclick=function(){form(null)};
 var qi=document.getElementById('pq-q');if(qi)qi.oninput=function(){q=qi.value.toLowerCase().trim();drawRows();qi.focus();try{qi.setSelectionRange(qi.value.length,qi.value.length)}catch(e){}};
 drawSettings()}
function form(s){var isNew=!s;s=s||{};var mgr=PQ.can('manageSites')===1;if(!mgr)return;
 var w=document.createElement('div');w.className='pq-card';w.style.border='2px solid var(--pq-navy)';
 w.innerHTML='<h3>'+(isNew?'إضافة عميل / موقع':'تعديل '+esc(s.client||s.name||''))+'</h3><div class="pq-grid c2">'
 +'<div class="pq-f"><label>العميل*</label><input id="sf-cl" value="'+esc(s.client||'')+'"></div>'
 +'<div class="pq-f"><label>المشروع</label><input id="sf-pr" value="'+esc(s.project||'')+'"></div>'
 +'<div class="pq-f"><label>الاستشاري</label><input id="sf-co" value="'+esc(s.consultant||'')+'"></div>'
 +'<div class="pq-f"><label>مدير المشروع / المسؤول</label><input id="sf-mg" value="'+esc(s.manager||'')+'"></div>'
 +'<div class="pq-f"><label>رقم التليفون</label><input id="sf-ph" inputmode="tel" dir="ltr" value="'+esc(s.phone||'')+'"></div>'
 +'<div class="pq-f"><label>عنوان المشروع</label><input id="sf-ad" value="'+esc(s.address||'')+'"></div>'
 +'<div class="pq-f"><label>اسم الموقع (في جدول التوزيع)</label><input id="sf-nm" value="'+esc(s.name||'')+'" placeholder="افتراضي: اسم العميل"></div>'
 +'<div class="pq-f"><label>بادئة ترقيم الصبات</label><input id="sf-px" value="'+esc(s.prefix||'P')+'" style="width:80px"></div>'
 +'<div class="pq-f"><label>الحالة</label><select id="sf-ac"><option value="1"'+(s.active!==false?' selected':'')+'>نشط</option><option value="0"'+(s.active===false?' selected':'')+'>موقوف</option></select></div></div>'
 +'<div style="display:flex;gap:8px;margin-top:10px"><button class="pq-btn gr sm" id="sf-ok">حفظ</button><button class="pq-btn ghost sm" id="sf-no">إلغاء</button></div>';
 root.insertBefore(w,root.firstChild);w.querySelector('#sf-no').onclick=function(){w.remove()};
 w.querySelector('#sf-ok').onclick=function(){var cl=w.querySelector('#sf-cl').value.trim(),nm=w.querySelector('#sf-nm').value.trim();
  if(!cl&&!nm)return alert('اسم العميل مطلوب.');
  if(!nm)nm=cl;
  var rec={name:nm,client:cl||nm,project:w.querySelector('#sf-pr').value.trim(),consultant:w.querySelector('#sf-co').value.trim(),manager:w.querySelector('#sf-mg').value.trim(),phone:w.querySelector('#sf-ph').value.trim(),address:w.querySelector('#sf-ad').value.trim(),prefix:w.querySelector('#sf-px').value.trim()||'P',active:w.querySelector('#sf-ac').value==='1'};
  (isNew?PQ.createDoc(PQ.labPath()+'/pq_sites',null,rec):PQ.patchDoc(s._path,rec)).then(function(){return PQ.audit(isNew?'site-add':'site-edit',nm,(isNew?'إضافة موقع ':'تعديل موقع ')+nm)}).then(function(){w.remove();load().then(draw)})}}
function drawSettings(){PQ.settings().then(function(st){var box=document.getElementById('pq-set');if(!box)return;var canE=PQ.can('acceptLimits')===1;
 box.innerHTML='<div class="pq-grid c3"><div class="pq-f"><label>أعمار الكسر (يوم، مفصولة بفواصل)</label><input id="st-ages" value="'+esc((st.ages||[3,7,28]).join(', '))+'" '+(canE?'':'disabled')+'></div>'
 +'<div class="pq-f"><label>ظروف المعالجة المطلوبة (حسب الكود المختار)</label><input id="st-curing" value="'+esc(st.curing||'')+'" '+(canE?'':'disabled')+'></div>'
 +'<div class="pq-f"><label>حد القبول الأدنى للمقاومة (MPa)</label><input id="st-min" type="number" step="any" value="'+esc(st.minStrength||'')+'" '+(canE?'':'disabled')+'></div>'
 +'<div class="pq-f"><label>مقاسات الركام الجاهزة (مفصولة بفاصلة، تظهر كقائمة اختيار في F18)</label><input id="st-agg" placeholder="3/4 inch, 3/8 inch, 9, 12.5, 20, 25, 0-5" value="'+esc(st.aggSizes||'')+'" '+(canE?'':'disabled')+'></div>'
 +'<div class="pq-f"><label>شكل وأبعاد العينة الافتراضية (مم)</label><input id="st-dims" value="'+esc(st.dims||'150×150×150')+'" '+(canE?'':'disabled')+'></div>'
 +'<div class="pq-f"><label>عنوان المحطة (يظهر على الاستمارات)</label><input id="st-addr" value="'+esc(st.plantAddr||'')+'" '+(canE?'':'disabled')+'></div>'
 +'<div class="pq-f"><label>هاتف المحطة</label><input id="st-tel" value="'+esc(st.plantPhone||'')+'" '+(canE?'':'disabled')+'></div>'
 +'<div class="pq-f"><label>الكود المختار للتقييم</label><input id="st-code" value="'+esc(st.code||'')+'" placeholder="يدخل من مواصفات المشروع" '+(canE?'':'disabled')+'></div></div>'
 +(canE?'<button class="pq-btn sm" id="st-ok" style="margin-top:10px">حفظ الإعدادات</button>':'<div class="pq-mut" style="margin-top:8px">الإعدادات يعدّلها مدير الجودة. لا توجد أرقام مسبقة من المنصة.</div>');
 if(canE){var box2=document.getElementById('pq-set');
  var pnl=document.createElement('div');pnl.className='pq-note';pnl.style.cssText='margin-top:12px;background:#f8fafc;border:1px solid var(--pq-line)';
  pnl.innerHTML='<b>الصبات القديمة: مقاومة 28 يوم</b><div class="pq-mut" style="margin-top:4px">بعض الصبات القديمة اتسجلت من غير مقاومة 28 يوم، فبتطبع شرطة في التقرير. الزرار ده بيعدّها، وبيكتب فيها حد القبول الأدنى للمقاومة من الإعدادات. مبيشتغلش لوحده، ومحتاج تأكيد قبل الكتابة.</div><div id="pq-fixspec-msg" style="margin-top:8px;font-size:12.5px"></div><button class="pq-btn ghost sm" id="pq-fixspec-scan" style="margin-top:8px">عدّ الصبات الناقصة</button>';
  if(box2)box2.appendChild(pnl);
  var scan=document.getElementById('pq-fixspec-scan');
  if(scan)scan.onclick=function(){
   var msg=document.getElementById('pq-fixspec-msg');var val=String((document.getElementById('st-min')||{}).value||st.minStrength||'').trim();
   if(!val){msg.innerHTML='<span style="color:#b91c1c">حدد حد القبول الأدنى للمقاومة واحفظ الإعدادات الأول.</span>';return}
   scan.disabled=true;msg.textContent='بيعد …';
   PQ.listColl(PQ.labPath()+'/pq_pours',1000).then(function(ps){
    var miss=ps.filter(function(x){return !((x.f||{}).spec28)});
    var note=ps.length>=1000?' (قرأنا أول 1000 صبة)':'';scan.disabled=false;
    if(!miss.length){msg.innerHTML='<b>مفيش صبات ناقصها المقاومة.</b> العدد: 0 من '+ps.length+' صبة'+note+'.';return}
    msg.innerHTML='<b>الصبات اللي ناقصها المقاومة: '+miss.length+'</b> من '+ps.length+' صبة'+note+'. هيتكتب '+PQ.esc(val)+' MPa في '+miss.length+' صبة. <button class="pq-btn sm" id="pq-fixspec-go" style="margin-top:8px;display:block">تأكيد وكتابة القيمة</button>';
    var go=document.getElementById('pq-fixspec-go');if(!go)return;
    go.onclick=function(){
     if(!confirm('هتكتب '+val+' MPa في '+miss.length+' صبة. نكمل؟'))return;
     go.disabled=true;scan.disabled=true;var done=0,fail=0,chain=Promise.resolve();
     miss.forEach(function(x){chain=chain.then(function(){var nf=Object.assign({},(x.f||{}),{spec28:String(val)});
      return PQ.patchDoc(x._path,{f:nf}).then(function(){done++},function(){fail++})})});
     chain.then(function(){return PQ.listColl(PQ.labPath()+'/pq_pours',1000)}).then(function(ps2){
      var left=ps2.filter(function(x){return !((x.f||{}).spec28)}).length;
      PQ.audit('spec28-fill',val,'ملء مقاومة 28 يوم في '+done+' صبة');
      msg.innerHTML='<b>تم.</b> قبل: '+miss.length+' · بعد: '+left+(fail?' · فشل: '+fail:'')+'.';scan.disabled=false
     })
    }
   },function(e){scan.disabled=false;msg.innerHTML='<span style="color:#b91c1c">تعذر العد: '+PQ.esc((e&&e.message)||e)+'</span>'});
  }
 }
 var ok=document.getElementById('st-ok');if(ok)ok.onclick=function(){var ages=(document.getElementById('st-ages').value.split(/[,،]/).map(function(x){return parseInt(x)}).filter(function(x){return x>0}));
  PQ.saveSettings({ages:ages.length?ages:[3,7,28],curing:document.getElementById('st-curing').value.trim(),minStrength:document.getElementById('st-min').value,dims:document.getElementById('st-dims').value.trim(),code:document.getElementById('st-code').value.trim(),aggSizes:document.getElementById('st-agg').value.trim(),plantAddr:document.getElementById('st-addr').value.trim(),plantPhone:document.getElementById('st-tel').value.trim()}).then(function(){try{localStorage.setItem('pq-plant-info',JSON.stringify({addr:document.getElementById('st-addr').value.trim(),phone:document.getElementById('st-tel').value.trim()}))}catch(e){};alert('حُفظت الإعدادات.')})}})}
PQui.boot('سجل العملاء والمواقع',function(m){me=m;load().then(draw)});
})();
