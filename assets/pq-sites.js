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
 if(!list.length)return '<tr><td colspan="10" class="pq-mut">'+(sites.length?'لا نتائج للبحث.':'لا عملاء بعد. اضغط «+ إضافة عميل / موقع».')+'</td></tr>';
 return list.map(function(s){
  var tel=s.phone?('<a href="tel:'+esc(String(s.phone).replace(/[^0-9+]/g,''))+'" dir="ltr" style="color:inherit">'+esc(s.phone)+'</a>'):'—';
  return '<tr><td data-h="العميل"><b>'+esc(s.client||s.name)+'</b>'+(s.client&&s.name!==s.client?'<div class="pq-mut" style="font-size:11px">الموقع: '+esc(s.name)+'</div>':'')+'</td>'
  +'<td data-h="المشروع">'+esc(s.project||'—')+'</td>'
  +'<td data-h="الاستشاري">'+esc(s.consultant||'—')+'</td>'
  +'<td data-h="مدير المشروع / المسؤول">'+esc(s.manager||'—')+'</td>'
  +'<td data-h="رقم التليفون">'+tel+'</td>'
  +'<td data-h="عنوان المشروع">'+esc(s.address||'—')+'</td>'
  +'<td data-h="بادئة الترقيم">'+esc(s.prefix||'P')+'</td>'
  +'<td data-h="الرحلة / الصب (د)">'+((+s.travelMin>0)?+s.travelMin:25)+' / '+((+s.pourMin>0)?+s.pourMin:30)+'</td>'
  +'<td data-h="الحالة">'+(s.active===false?'<span class="pq-chip r">موقوف</span>':'<span class="pq-chip g">نشط</span>')+'</td>'
  +'<td data-h="" style="white-space:nowrap">'+acts(s)+'</td></tr>'}).join('')}
function acts(s){var isMgr=me&&me.role==='manager',isQ=me&&(me.role==='quality'||(me.xroles||[]).indexOf('quality')>=0),b='';
 if(isMgr)b+='<button class="pq-btn ghost sm" data-e="'+s._id+'">تعديل</button> <button class="pq-btn ghost sm" data-del="'+s._id+'" style="border-color:#ef4444;color:#b91c1c">حذف</button>';
 if(isQ&&!isMgr)b+=(s.active===false?'<button class="pq-btn ghost sm" data-on="'+s._id+'">إعادة تفعيل</button>':'<button class="pq-btn ghost sm" data-off="'+s._id+'">إيقاف</button>');
 return b}
function bindRows(){
 [].forEach.call(root.querySelectorAll('[data-e]'),function(b){b.onclick=function(){form(sites.filter(function(s){return s._id===b.dataset.e})[0])}});
 [].forEach.call(root.querySelectorAll('[data-del]'),function(b){b.onclick=function(){delSite(sites.filter(function(s){return s._id===b.dataset.del})[0],b)}});
 [].forEach.call(root.querySelectorAll('[data-off]'),function(b){b.onclick=function(){setActive(sites.filter(function(s){return s._id===b.dataset.off})[0],false,b)}});
 [].forEach.call(root.querySelectorAll('[data-on]'),function(b){b.onclick=function(){setActive(sites.filter(function(s){return s._id===b.dataset.on})[0],true,b)}})}
function siteLabel(s){return (s.client||s.name||'')+(s.project?' — '+s.project:'')}
/* linked pours/reports/samples: a client with history is never erased, only switched off */
function linkedPours(s){return PQ.listColl(PQ.labPath()+'/pq_pours',1000).then(function(ps){
 return ps.filter(function(p){var f=p.f||{};return (p.site&&p.site===s.name)||(f.client&&f.client===(s.client||s.name))||(p.siteId&&p.siteId===s._id)})})}
function modal(html,onClose){var w=document.createElement('div');w.id='pq-modal';
 w.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;z-index:2147483000;padding:14px;direction:rtl';
 w.innerHTML='<div role="dialog" aria-modal="true" style="background:#fff;color:#111;border-radius:14px;max-width:460px;width:100%;padding:18px;box-shadow:0 18px 50px rgba(0,0,0,.3);font:15px/1.7 Cairo,system-ui;text-align:right">'+html+'</div>';
 document.body.appendChild(w);
 var close=function(){w.remove();document.removeEventListener('keydown',key);if(onClose)onClose()};
 var key=function(e){if(e.key==='Escape')close()};
 document.addEventListener('keydown',key);
 w.addEventListener('mousedown',function(e){if(e.target===w)close()});
 return {box:w,close:close}}
function delSite(s,btn){if(!s||!me||me.role!=='manager')return;var nm=siteLabel(s);
 var m=modal('<div style="font-size:17px;font-weight:800;color:#b91c1c;margin-bottom:6px">حذف العميل</div>'
  +'<div style="margin-bottom:6px">هتحذف <b>«'+esc(nm)+'»</b> من سجل العملاء والمواقع.</div>'
  +'<div class="pq-mut" style="font-size:13px;margin-bottom:14px">لو عليه صبات أو تقارير مسجلة مش هيتمسح: هيتحول لـ«موقوف» ويختفي من قوائم الصبات الجديدة، وتقاريره القديمة تفضل زي ما هي.</div>'
  +'<div style="display:flex;gap:8px;justify-content:flex-start"><button class="pq-btn ghost sm" id="md-no">إلغاء</button><button class="pq-btn sm" id="md-yes" style="background:#b91c1c;border-color:#b91c1c;color:#fff">تأكيد الحذف</button></div>');
 var no=m.box.querySelector('#md-no'),yes=m.box.querySelector('#md-yes');
 setTimeout(function(){try{no.focus()}catch(e){}},30);
 no.onclick=m.close;
 yes.onclick=function(){yes.disabled=true;yes.textContent='جارٍ الفحص…';
  linkedPours(s).then(function(ps){
   if(ps.length){
    return PQ.patchDoc(s._path,{active:false}).then(function(){return PQ.audit('site-off',nm,'إيقاف موقع '+nm+' لوجود '+ps.length+' صبة مسجلة')}).then(function(){
     m.close();alert('العميل «'+nm+'» عليه '+ps.length+' صبة مسجلة، فمااتمسحش. اتحول لـ«موقوف» ومش هيظهر في قوائم الصبات الجديدة، وتقاريره القديمة زي ما هي.');load().then(draw)})
   }
   /* nothing linked: a second deliberate step before erasing */
   m.close();
   var m2=modal('<div style="font-size:17px;font-weight:800;color:#b91c1c;margin-bottom:6px">تأكيد نهائي</div>'
    +'<div style="margin-bottom:8px">مفيش صبات ولا تقارير على «'+esc(nm)+'»، والحذف النهائي مافيش رجوع فيه.</div>'
    +'<div class="pq-mut" style="font-size:13px;margin-bottom:6px">اكتب كلمة <b>حذف</b> في الخانة عشان يتفعّل الزر.</div>'
    +'<input id="md-word" placeholder="حذف" style="width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:8px;margin-bottom:12px">'
    +'<div style="display:flex;gap:8px;justify-content:flex-start"><button class="pq-btn ghost sm" id="md-no2">إلغاء</button><button class="pq-btn sm" id="md-del2" disabled style="background:#b91c1c;border-color:#b91c1c;color:#fff;opacity:.5">حذف نهائي</button></div>');
   var inp=m2.box.querySelector('#md-word'),no2=m2.box.querySelector('#md-no2'),del2=m2.box.querySelector('#md-del2');
   setTimeout(function(){try{inp.focus()}catch(e){}},30);
   no2.onclick=m2.close;
   inp.oninput=function(){var ok=inp.value.trim()==='حذف';del2.disabled=!ok;del2.style.opacity=ok?'1':'.5'};
   del2.onclick=function(){if(del2.disabled)return;del2.disabled=true;del2.textContent='جارٍ الحذف…';
    PQ.delDoc(s._path).then(function(){return PQ.audit('site-del',nm,'حذف موقع '+nm+' (مفيش بيانات مرتبطة)')}).then(function(){
     m.close();m2.close();alert('اتمسح العميل «'+nm+'».');load().then(draw)})};
  },function(e){m.close();alert('تعذر فحص الصبات: '+((e&&e.message)||e)+'. مااتعملش أي حذف.')})};
}
function setActive(s,on,btn){if(!s)return;var nm=siteLabel(s);
 var m=modal('<div style="font-size:17px;font-weight:800;margin-bottom:6px">'+(on?'إعادة تفعيل':'إيقاف')+' العميل</div>'
  +'<div style="margin-bottom:6px">العميل <b>«'+esc(nm)+'»</b>'+(on?' هيرجع يظهر في قوائم الصبات الجديدة.':' هيتحول لـ«موقوف» ومش هيظهر في قوائم الصبات الجديدة، وتقاريره القديمة تفضل زي ما هي.')+'</div>'
  +'<div style="display:flex;gap:8px;justify-content:flex-start;margin-top:12px"><button class="pq-btn ghost sm" id="sa-no">إلغاء</button><button class="pq-btn sm" id="sa-yes">'+(on?'إعادة تفعيل':'إيقاف')+'</button></div>');
 var no=m.box.querySelector('#sa-no'),yes=m.box.querySelector('#sa-yes');
 setTimeout(function(){try{no.focus()}catch(e){}},30);
 no.onclick=m.close;
 yes.onclick=function(){yes.disabled=true;
  PQ.patchDoc(s._path,{active:!!on}).then(function(){return PQ.audit(on?'site-on':'site-off',nm,(on?'إعادة تفعيل':'إيقاف')+' موقع '+nm)}).then(function(){m.close();load().then(draw)})};
}
function drawRows(){var tb=root.querySelector('#pq-rows');if(!tb)return;tb.innerHTML=rowsHTML();bindRows();
 var c=root.querySelector('#pq-cnt');if(c)c.textContent=sites.filter(match).length+' من '+sites.length+' عميل'}
function draw(){var mgr=PQ.can('manageSites')===1;
 var h='<div class="pq-card"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><h2 style="margin:0">سجل العملاء والمواقع</h2>'+(mgr?'<button class="pq-btn or" id="pq-add">+ إضافة عميل / موقع</button>':'<span class="pq-chip n">اطلاع</span>')+'</div>';
 h+='<div class="pq-f" style="margin-top:10px"><input id="pq-q" placeholder="بحث بالعميل أو المشروع أو الاستشاري أو المسؤول أو التليفون أو العنوان" value="'+esc(q)+'"></div>';
 h+='<div class="pq-mut" style="margin:8px 0"><span id="pq-cnt"></span> · السجل متزامن مع باقي النظام، واختيار العميل في الصبة المخططة يملّي المشروع والاستشاري والتليفون تلقائيا.</div>';
 h+='<div class="pq-tw"><table class="pq-tbl resp"><thead><tr><th>العميل</th><th>المشروع</th><th>الاستشاري</th><th>مدير المشروع / المسؤول</th><th>رقم التليفون</th><th>عنوان المشروع</th><th>بادئة الترقيم</th><th>الرحلة / الصب (د)</th><th>الحالة</th><th></th></tr></thead><tbody id="pq-rows"></tbody></table></div>';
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
 +'<div class="pq-f"><label>زمن الرحلة المتوقع (دقيقة)</label><input id="sf-tr" type="number" min="1" value="'+esc((+s.travelMin>0)?s.travelMin:25)+'"></div>'
 +'<div class="pq-f"><label>زمن الصب المتوقع (دقيقة)</label><input id="sf-pm" type="number" min="1" value="'+esc((+s.pourMin>0)?s.pourMin:30)+'"></div>'
 +'<div class="pq-f"><label>الحالة</label><select id="sf-ac"><option value="1"'+(s.active!==false?' selected':'')+'>نشط</option><option value="0"'+(s.active===false?' selected':'')+'>موقوف</option></select></div></div>'
 +'<div class="pq-mut" style="margin-top:8px;font-size:12px">زمن الرحلة وزمن الصب بيتحسب منهم «متأخرة» و«راجعة» على لوحة متابعة الخلاطات (الافتراضي ٢٥ و٣٠ دقيقة).</div>'
 +'<div style="display:flex;gap:8px;margin-top:10px"><button class="pq-btn gr sm" id="sf-ok">حفظ</button><button class="pq-btn ghost sm" id="sf-no">إلغاء</button></div>';
 root.insertBefore(w,root.firstChild);w.querySelector('#sf-no').onclick=function(){w.remove()};
 w.querySelector('#sf-ok').onclick=function(){var cl=w.querySelector('#sf-cl').value.trim(),nm=w.querySelector('#sf-nm').value.trim();
  if(!cl&&!nm)return alert('اسم العميل مطلوب.');
  if(!nm)nm=cl;
  var rec={name:nm,client:cl||nm,project:w.querySelector('#sf-pr').value.trim(),consultant:w.querySelector('#sf-co').value.trim(),manager:w.querySelector('#sf-mg').value.trim(),phone:w.querySelector('#sf-ph').value.trim(),address:w.querySelector('#sf-ad').value.trim(),prefix:w.querySelector('#sf-px').value.trim()||'P',travelMin:+w.querySelector('#sf-tr').value||25,pourMin:+w.querySelector('#sf-pm').value||30,active:w.querySelector('#sf-ac').value==='1'};
  (isNew?PQ.createDoc(PQ.labPath()+'/pq_sites',null,rec):PQ.patchDoc(s._path,rec)).then(function(){return PQ.audit(isNew?'site-add':'site-edit',nm,(isNew?'إضافة موقع ':'تعديل موقع ')+nm)}).then(function(){w.remove();load().then(draw)})}}
function drawSettings(){PQ.settings().then(function(st){var box=document.getElementById('pq-set');if(!box)return;var canE=PQ.can('acceptLimits')===1;
 box.innerHTML='<div class="pq-grid c3"><div class="pq-f"><label>أعمار الكسر (يوم، مفصولة بفواصل)</label><input id="st-ages" value="'+esc((st.ages||[3,7,28]).join(', '))+'" '+(canE?'':'disabled')+'></div>'
 +'<div class="pq-f"><label>ظروف المعالجة المطلوبة (حسب الكود المختار)</label><input id="st-curing" value="'+esc(st.curing||'')+'" '+(canE?'':'disabled')+'></div>'
 +'<div class="pq-f"><label>حد القبول الأدنى للمقاومة (MPa)</label><input id="st-min" type="number" step="any" value="'+esc(st.minStrength||'')+'" '+(canE?'':'disabled')+'></div>'
 +'<div class="pq-f"><label>مقاسات الركام الجاهزة (مفصولة بفاصلة، تظهر كقائمة اختيار في F18)</label><input id="st-agg" placeholder="3/4 inch, 3/8 inch, 9, 12.5, 20, 25, 0-5" value="'+esc(st.aggSizes||'')+'" '+(canE?'':'disabled')+'></div>'
 +'<div class="pq-f"><label>شكل وأبعاد العينة الافتراضية (مم)</label><input id="st-dims" value="'+esc(st.dims||'150×150×150')+'" '+(canE?'':'disabled')+'></div>'
 +'<div class="pq-f"><label>عنوان المحطة (يظهر على الاستمارات)</label><input id="st-addr" value="'+esc(st.plantAddr||'')+'" '+(canE?'':'disabled')+'></div>'
 +'<div class="pq-f"><label>هاتف المحطة</label><input id="st-tel" value="'+esc(st.plantPhone||'')+'" '+(canE?'':'disabled')+'></div>'
 +'<div class="pq-f"><label>الكود المختار للتقييم</label><input id="st-code" value="'+esc(st.code||'')+'" placeholder="يدخل من مواصفات المشروع" '+(canE?'':'disabled')+'></div>'
 +'<div class="pq-f"><label>مقاس لابل العينة (طباعة حرارية)</label><select id="st-lbl" dir="ltr" style="direction:ltr" '+(canE?'':'disabled')+'><option value="58"'+(st.labelSize==='80'?'':' selected')+'>58 mm</option><option value="80"'+(st.labelSize==='80'?' selected':'')+'>80 mm</option></select><div class="pq-mut" style="font-size:11px;margin-top:2px">لابل أعمى على المكعبات: كود العينة والباركود والاختبار والعدد والتاريخ فقط — بدون عميل أو مشروع أو موقع. افتراضي 58 مم.</div></div></div>'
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
  PQ.saveSettings({ages:ages.length?ages:[3,7,28],curing:document.getElementById('st-curing').value.trim(),minStrength:document.getElementById('st-min').value,dims:document.getElementById('st-dims').value.trim(),code:document.getElementById('st-code').value.trim(),aggSizes:document.getElementById('st-agg').value.trim(),plantAddr:document.getElementById('st-addr').value.trim(),plantPhone:document.getElementById('st-tel').value.trim(),labelSize:(document.getElementById('st-lbl')||{}).value==='80'?'80':'58'}).then(function(){try{localStorage.setItem('pq-plant-info',JSON.stringify({addr:document.getElementById('st-addr').value.trim(),phone:document.getElementById('st-tel').value.trim()}))}catch(e){};alert('حُفظت الإعدادات.')})}})}
PQui.boot('سجل العملاء والمواقع',function(m){me=m;load().then(draw)});
})();
