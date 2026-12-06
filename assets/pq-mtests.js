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
  var h='<div class="pq-card"><h2>تسجيل اختبار مادة (نماذج المحطة SMC-PR-08)</h2><div class="pq-grid c3"><div class="pq-f"><label>النموذج</label><select id="mf-form">'+PQForms.FORMS.map(function(f){return '<option value="'+f.id+'"'+(f.id===curForm?' selected':'')+'>'+f.title+'</option>'}).join('')+'<option value="free"'+(curForm==='free'?' selected':'')+'>اختبار حر (شهادة معمل خارجي / اختبار آخر)</option></select></div></div></div>';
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
  var h='<style>.src-g{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}@media(max-width:900px){.src-g{grid-template-columns:repeat(2,1fr)}}@media(max-width:560px){.src-g{grid-template-columns:1fr}}.src-c{border:1px solid var(--pq-line,#d7deea);border-radius:12px;padding:10px 12px;background:var(--pq-card,#fff);display:flex;flex-direction:column;gap:8px}.src-c h3{margin:0;font-size:14px;display:flex;justify-content:space-between;align-items:center}.src-c h3 span{font-size:11px;font-weight:700;color:#64748b;background:#eef1f6;border-radius:999px;padding:1px 8px}.src-l{display:flex;flex-wrap:wrap;gap:6px;min-height:26px;align-content:flex-start}.src-l .pq-chip{margin:0}.src-l b{cursor:pointer;color:#b91c1c;margin-inline-start:4px}.src-a{display:flex;gap:6px;margin-top:auto}.src-a input{flex:1;min-width:0}.src-c select,.src-c input{width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #cbd5e1;border-radius:8px;font:inherit;background:#fff;color:inherit}.src-a .pq-btn{max-width:none;white-space:nowrap}</style>';
  h+='<div class="pq-card"><h2>مصادر الخامات والموردون</h2><div class="src-g">'+mats.map(function(m){var items=sources.filter(function(x){return x.mat===m});
   return '<div class="src-c"><h3>'+m+'<span>'+items.length+'</span></h3><select data-srcsel="'+m+'"><option value="">'+(items.length?'— اختر المصدر ('+items.length+') —':'لا مصادر بعد')+'</option>'+items.map(function(x){return '<option value="'+esc(x._id)+'">'+esc(x.name)+'</option>'}).join('')+'<option value="__new">+ مصدر جديد</option></select><div class="src-a" data-srcnew="'+m+'" style="display:none"><input data-srcname="'+m+'" placeholder="اكتب اسم المصدر / المورد"><button class="pq-btn sm" type="button" data-srcadd="'+m+'">حفظ</button></div><button class="pq-btn ghost sm" type="button" data-srcdel="'+m+'" style="display:none;color:#b91c1c">حذف المصدر المختار</button></div>'}).join('')+'</div></div>';
  return h}
 function wireSources(){
  root.querySelectorAll('[data-delsrc]').forEach?0:0;
    [].forEach.call(root.querySelectorAll('[data-srcsel]'),function(sel){var mt=sel.dataset.srcsel,box=root.querySelector('[data-srcnew="'+mt+'"]'),del=root.querySelector('[data-srcdel="'+mt+'"]'),inp=root.querySelector('[data-srcname="'+mt+'"]'),add=root.querySelector('[data-srcadd="'+mt+'"]');
  sel.onchange=function(){var v=sel.value;box.style.display=v==='__new'?'':'none';del.style.display=(v&&v!=='__new')?'':'none';if(v==='__new')inp.focus()};
  var go=function(){var n=(inp.value||'').trim();if(!n){inp.focus();return}PQ.createDoc(PQ.labPath()+'/pq_sources',null,{mat:mt,name:n,by:me.email,at:Date.now()}).then(function(){loadSources().then(function(){load().then(draw)})})};
  add.onclick=go;inp.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();go()}};
  del.onclick=function(){var id=sel.value;if(!id||id==='__new')return;var nm=sel.options[sel.selectedIndex].text;if(!confirm('حذف المصدر «'+nm+'»؟'))return;PQ.delDoc(PQ.labPath()+'/pq_sources/'+id).then(function(){loadSources().then(function(){load().then(draw)})})}});
  var matSel=root.querySelector('#mf-mat'),srcSel=root.querySelector('#mf-src');
  function fillSrc(){if(!srcSel)return;var m=matSel?matSel.value:'';var opts=sources.filter(function(x){return x.mat===m});srcSel.innerHTML='<option value="">—</option>'+opts.map(function(x){return '<option>'+esc(x.name)+'</option>'}).join('')}
  if(matSel)matSel.onchange=fillSrc;fillSrc()}
 var _draw=draw;draw=function(items){_draw(items);wireSources()};
 PQForms.loadLimits().then(null,function(){}).then(function(){return loadSources()}).then(function(){load().then(draw)});
});
})();
