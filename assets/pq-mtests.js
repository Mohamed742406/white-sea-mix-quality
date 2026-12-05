/* Daily/monthly materials tests (cement, water, admixtures): result + optional limits entered by the plant. No preset limits. */
(function(){
var root=document.getElementById('pq-root');
function esc(s){return PQ.esc(s)}
PQui.boot('اختبارات المواد (أسمنت / مياه / إضافات)',function(me){
 var sources=[];var curForm='F04';
 function load(){return PQ.listColl(PQ.labPath()+'/pq_mtests',500)}
 function loadSources(){return PQ.seedSources().then(function(ss){sources=ss})}
 function stat(r){if(r.form)return r.verdict||null;var mn=parseFloat(r.limitMin),mx=parseFloat(r.limitMax),v=parseFloat(r.result);
  if(!isFinite(v)||(!isFinite(mn)&&!isFinite(mx)))return null;
  return((isFinite(mn)&&v<mn)||(isFinite(mx)&&v>mx))?'خارج':'ضمن'}
 function draw(items){
  var h='<div class="pq-card"><h2>تسجيل اختبار مادة (نماذج المحطة SMC-PR-08)</h2><div class="pq-grid c3"><div class="pq-f"><label>النموذج</label><select id="mf-form">'+PQForms.FORMS.map(function(f){return '<option value="'+f.id+'"'+(f.id===curForm?' selected':'')+'>'+f.no+' — '+f.title+'</option>'}).join('')+'<option value="free"'+(curForm==='free'?' selected':'')+'>اختبار حر (شهادة معمل خارجي / اختبار آخر)</option></select></div></div></div>';
  h+='<div id="mf-host"></div>';
  h+='<div id="mf-free" style="display:none"><div class="pq-card"><h2>اختبار حر</h2><div class="pq-grid">';
  h+='<div class="pq-f"><label>المادة</label><select id="mf-mat"><option>أسمنت</option><option>رمل</option><option>سن 1</option><option>سن 2</option><option>مياه</option><option>إضافات</option></select></div>';
  h+='<div class="pq-f"><label>المصدر / المورد</label><select id="mf-src"></select></div>';
  h+='<div class="pq-f"><label>دورية الاختبار</label><select id="mf-per"><option>يومي</option><option>شهري</option></select></div>';
  h+='<div class="pq-f"><label>التاريخ</label><input id="mf-date" type="date" value="'+PQ.today()+'"></div>';
  h+='<div class="pq-f"><label>اسم الاختبار</label><input id="mf-test" placeholder="مثال: كلوريد المياه"></div>';
  h+='<div class="pq-f"><label>النتيجة</label><input id="mf-result" type="number" step="any"></div>';
  h+='<div class="pq-f"><label>حد أدنى (اختياري)</label><input id="mf-min" type="number" step="any"></div>';
  h+='<div class="pq-f"><label>حد أقصى (اختياري)</label><input id="mf-max" type="number" step="any"></div>';
  h+='<div class="pq-f" style="grid-column:1/-1"><label>ملاحظات</label><input id="mf-note"></div></div>';
  h+='<button class="pq-btn block" id="mf-save" style="margin-top:10px;max-width:280px">حفظ الاختبار</button></div></div>';
  h+=hSources();
  h+='<div class="pq-card"><h2>سجل الاختبارات</h2><div class="pq-tw"><table class="pq-tbl resp"><thead><tr><th>النموذج</th><th>التاريخ</th><th>المادة</th><th>الدورية</th><th>الاختبار</th><th>المصدر</th><th>النتيجة</th><th>الحدود</th><th>التقييم</th><th>ملاحظات</th></tr></thead><tbody>';
  h+=items.slice().sort(function(a,b){return(b.date||'').localeCompare(a.date||'')}).map(function(r){var st=stat(r);
   var lim=(r.limitMin||r.limitMax)?(esc(r.limitMin||'—')+' – '+esc(r.limitMax||'—')):'—';
   return '<tr><td data-h="النموذج">'+(r.formNo?'<span class="pq-chip b" style="direction:ltr">'+esc(r.formNo)+'</span>':'—')+'</td><td data-h="التاريخ">'+esc(r.date||'')+'</td><td data-h="المادة">'+esc(r.mat||'')+'</td><td data-h="الدورية">'+esc(r.per||'')+'</td><td data-h="الاختبار">'+esc(r.test||'')+'</td><td data-h="المصدر">'+esc(r.source||'—')+'</td><td data-h="النتيجة"><b>'+esc(r.result||'—')+'</b></td><td data-h="الحدود">'+lim+'</td><td data-h="التقييم">'+(st==null?'—':(st==='ضمن'?'<span class="pq-chip g">ضمن</span>':'<span class="pq-chip r">خارج</span>'))+'</td><td data-h="ملاحظات">'+esc(r.note||'')+(r.form?' <button class="pq-btn ghost sm" data-prt="'+esc(r._id||'')+'">طباعة</button>':'')+'</td></tr>'}).join('')||'<tr><td colspan="10" class="pq-mut">لا اختبارات مسجلة.</td></tr>';
  h+='</tbody></table></div></div>';
  root.innerHTML=h;
  wireForms(items);
  root.querySelector('#mf-save').onclick=function(){var rec={mat:val('mf-mat'),source:val('mf-src'),per:val('mf-per'),date:val('mf-date'),test:val('mf-test'),result:val('mf-result'),limitMin:val('mf-min'),limitMax:val('mf-max'),note:val('mf-note'),by:me.email,byName:me.name||me.email,at:Date.now()};
   if(!rec.test||rec.result===''){alert('اكتب اسم الاختبار والنتيجة.');return}
   PQ.createDoc(PQ.labPath()+'/pq_mtests',null,rec).then(function(){return PQ.audit('mtest',rec.mat,'اختبار '+rec.test+' — '+rec.mat)}).then(function(){load().then(draw)})};
 }
 function wireForms(items){
  var sel=root.querySelector('#mf-form'),host=root.querySelector('#mf-host'),fr=root.querySelector('#mf-free');
  function show(){curForm=sel.value;if(curForm==='free'){host.innerHTML='';fr.style.display=''}else{fr.style.display='none';PQForms.mount(host,curForm,sources,function(rec){PQ.createDoc(PQ.labPath()+'/pq_mtests',null,rec).then(function(){return PQ.audit('mtest',rec.mat,'اختبار '+rec.test+' — '+rec.mat)}).then(function(){load().then(draw)},function(e){alert('فشل الحفظ: '+(e&&e.message||e))})},me)}}
  sel.onchange=show;show();
  [].forEach.call(root.querySelectorAll('[data-prt]'),function(b){b.onclick=function(){var r=items.filter(function(x){return(x._id||'')===b.dataset.prt})[0];if(r)PQForms.printRecord(r)}})}
 function val(id){var e=root.querySelector('#'+id);return e?e.value.trim():''}
 function hSources(){
  var mats=['أسمنت','رمل','سن 1','سن 2','مياه','إضافات'];
  var h='<div class="pq-card"><h2>مصادر الخامات والموردون</h2>';
  h+='<div class="pq-grid">'+mats.map(function(m){var items=sources.filter(function(x){return x.mat===m});
   return '<div class="pq-f"><label>'+m+'</label><div>'+(items.map(function(x){return '<span class="pq-chip b" style="margin:2px">'+esc(x.name)+' <b data-delsrc="'+x._id+'" style="cursor:pointer;color:#b91c1c" title="حذف">×</b></span>'}).join('')||'<span class="pq-mut">—</span>')+'</div></div>'}).join('')+'</div>';
  h+='<div class="pq-grid" style="margin-top:8px"><div class="pq-f"><label>إضافة مصدر — المادة</label><select id="sf-mat">'+mats.map(function(m){return '<option>'+m+'</option>'}).join('')+'</select></div>';
  h+='<div class="pq-f"><label>اسم المصدر / المورد</label><input id="sf-name" placeholder="مثال: شركة النهضة"></div></div>';
  h+='<button class="pq-btn" id="sf-add" style="margin-top:8px;max-width:200px">إضافة المصدر</button></div>';
  return h}
 function wireSources(){
  root.querySelectorAll('[data-delsrc]').forEach?0:0;
  [].forEach.call(root.querySelectorAll('[data-delsrc]'),function(b){b.onclick=function(){if(!confirm('حذف المصدر؟'))return;PQ.delDoc(PQ.labPath()+'/pq_sources/'+b.dataset.delsrc).then(function(){loadSources().then(function(){load().then(draw)})})}});
  var add=root.querySelector('#sf-add');if(add)add.onclick=function(){var m=val('sf-mat'),n=val('sf-name');if(!n){alert('اكتب اسم المصدر.');return}PQ.createDoc(PQ.labPath()+'/pq_sources',null,{mat:m,name:n,by:me.email,at:Date.now()}).then(function(){loadSources().then(function(){load().then(draw)})})};
  var matSel=root.querySelector('#mf-mat'),srcSel=root.querySelector('#mf-src');
  function fillSrc(){if(!srcSel)return;var m=matSel?matSel.value:'';var opts=sources.filter(function(x){return x.mat===m});srcSel.innerHTML='<option value="">—</option>'+opts.map(function(x){return '<option>'+esc(x.name)+'</option>'}).join('')}
  if(matSel)matSel.onchange=fillSrc;fillSrc()}
 var _draw=draw;draw=function(items){_draw(items);wireSources()};
 PQForms.loadLimits().then(null,function(){}).then(function(){return loadSources()}).then(function(){load().then(draw)});
});
})();
