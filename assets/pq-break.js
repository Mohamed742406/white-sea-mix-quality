/* Break schedule & result entry (approved mockups cube_p1-3): per cube weight, dimensions,
   auto volume & density, then load → strength (MPa and kg/cm²). Average per set. Acceptance per the code
   the plant selects in settings — nothing preset. */
(function(){
var root=document.getElementById('pq-root');
var me=null,sets=[],pours={},cubes={},cur=null,doneSets=[];
function esc(s){return PQ.esc(s)}
function load(){return PQ.queryGroup('sets',null,500).then(function(ss){sets=ss.filter(function(s){return s.stage!=='broken'&&s.stage!=='rejected'});doneSets=ss.filter(function(s){return s.stage==='broken'});
 var ids={};ss.forEach(function(s){s._pid=s._path.split('/pq_pours/')[1].split('/')[0];ids[s._pid]=1});
 var chain=Promise.resolve();Object.keys(ids).slice(0,80).forEach(function(pid){chain=chain.then(function(){return PQ.getDoc(PQ.labPath()+'/pq_pours/'+pid).then(function(p){pours[pid]=p}).catch(function(){})})});
 return chain})}
function bucket(s){var t=PQ.today();if(s.due<t)return'متأخر';if(s.due===t)return'اليوم';if(s.due===PQ.addDays(t,1))return'غدا';return'الأسبوع'}
 function printResults(){var w=window.open('','_blank');if(!w){alert('المتصفح منع نافذة الطباعة. اسمح بالنوافذ المنبثقة.');return}
  var lg=window.PQ_LOGO?(function(){var a=document.createElement('a');a.href=window.PQ_LOGO;return a.href})():'';
  var rows='';var cls={};var list=doneSets.slice().sort(function(a,b){return(a.sampleCode||'').localeCompare(b.sampleCode||'')});
  list.forEach(function(s){var p=pours[s._pid]||{};var cl=((p.f&&p.f.client)||'').trim();if(cl)cls[cl]=1;var rs=s.results||[];rs.forEach(function(r,i){
   rows+='<tr><td>'+(i===0?esc(s.sampleCode||''):'')+'</td><td>'+(i===0?esc((p.disp||'—')+' · '+(p.site||'')):'')+'</td><td>'+(i===0?esc(cl):'')+'</td><td>'+(i===0?esc(s.age||''):'')+'</td><td>'+(i+1)+'</td><td>'+esc(r.weight)+'</td><td>'+esc(r.density)+'</td><td>'+esc(r.loadKn)+'</td><td><b>'+esc(r.mpa)+'</b></td><td>'+(i===0&&(s.avgMpa||s.sdMpa)?esc(s.avgMpa||'—')+(s.sdMpa?' · SD '+esc(s.sdMpa):''):'')+'</td></tr>'})});
  if(!rows)rows='<tr><td colspan="10">لا نتائج محفوظة.</td></tr>';
  w.document.write('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>نتائج كسر المكعبات</title><style>body{font-family:Cairo,Segoe UI,Arial,sans-serif;direction:rtl;margin:12mm;color:#000}table{width:100%;border-collapse:collapse;font-size:12px;margin-top:8px}th,td{border:1px solid #444;padding:4px 6px;text-align:center}th{background:#eee}.hd{display:flex;align-items:center;gap:12px;border-bottom:2px solid #1e3a8a;padding-bottom:6px}.hd img{height:44px}.hd b{font-size:16px}.sig{display:flex;justify-content:space-between;margin-top:26px;font-size:12px}.noprint{margin-top:12px}@media print{.noprint{display:none}}@page{size:A4 landscape;margin:10mm}</style></head><body><div class="hd">'+(lg?'<img src="'+lg+'">':'')+'<div><b>'+esc(window.PQ_BRAND_EN||window.PQ_BRAND||'')+'</b><div>نتائج كسر المكعبات — '+esc(PQ.today())+'</div><div style="margin-top:3px">اسم العميل: '+(Object.keys(cls).length?esc(Object.keys(cls).join('، ')):'..............................................')+'</div></div></div><table><thead><tr><th>العينة</th><th>الصبة / الموقع</th><th>العميل</th><th>العمر (يوم)</th><th>المكعب</th><th>الوزن kg</th><th>الكثافة kg/m³</th><th>الحمل kN</th><th>المقاومة MPa</th><th>متوسط العينة</th></tr></thead><tbody>'+rows+'</tbody></table><div class="sig"><div>فني الكسر: ........................</div><div>مراجعة الجودة: ........................</div></div><p class="noprint"><button onclick="window.print()">طباعة</button></p></body></html>');w.document.close()}
function draw(){if(cur)return drawEntry();
 var order={};sets.forEach(function(s){var b=bucket(s);(order[b]=order[b]||[]).push(s)});
 var cnt=function(b){return(order[b]||[]).length};
 var h='<div class="pq-card"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between"><div style="display:flex;gap:8px;flex-wrap:wrap"><span class="pq-chip r">متأخر '+cnt('متأخر')+'</span><span class="pq-chip o">اليوم '+cnt('اليوم')+'</span><span class="pq-chip b">غدا '+cnt('غدا')+'</span><span class="pq-chip n">الأسبوع '+cnt('الأسبوع')+'</span></div><span class="pq-mut">الأعمار تتحددها المحطة من الإعدادات</span></div></div>';
 h+='<div class="pq-grid rsp r21" style="align-items:start"><div class="pq-card"><h2>جدول الكسر</h2><div class="pq-tw"><table class="pq-tbl resp"><thead><tr><th>العينة</th><th>الصبة / الموقع</th><th>العمر</th><th>موعد الكسر</th><th>الحالة</th><th></th></tr></thead><tbody>';
 h+=sets.slice().sort(function(a,b){return(a.due||'').localeCompare(b.due||'')}).map(function(s){var p=pours[s._pid]||{};var b=bucket(s);var chip={متأخر:'r',اليوم:'o',غدا:'b',الأسبوع:'n'}[b];
  return '<tr><td data-h="العينة"><b>'+esc(s.sampleCode||s._id)+'</b></td><td data-h="الصبة / الموقع">صبة '+esc(p.disp||'—')+' · '+esc(p.site||'')+'</td><td data-h="العمر">'+(s.age||'')+' يوم</td><td data-h="موعد الكسر">'+(b==='متأخر'?'أمس أو قبله':esc(s.due||''))+'</td><td data-h="الحالة"><span class="pq-chip '+chip+'">'+b+'</span></td><td>'+(PQ.can('breakResults')?'<button class="pq-btn sm block" data-e="'+esc(s._path)+'">إدخال النتيجة</button>':'<span class="pq-mut">اطلاع</span>')+(s._pid?' <a class="pq-btn ghost sm" target="_blank" href="pq-report.html?id='+encodeURIComponent(s._pid)+'">تقرير الكسر</a>':'')+'</td></tr>'}).join('')||'<tr><td colspan="6" class="pq-mut">لا عينات بانتظار الكسر.</td></tr>';
 h+='</tbody></table></div><div class="pq-mut" style="margin-top:6px">المتأخر يظهر بالأحمر ويصل تنبيه لمدير الجودة وفني الكسر.</div></div>';
 h+='<div class="pq-card"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h3 style="margin:0">جدول المكعبات (نتائج محفوظة)</h3><button class="pq-btn ghost sm no-print" id="pq-prn" type="button">طباعة النتائج</button></div><div class="pq-tw"><table class="pq-tbl resp"><thead><tr><th>العينة</th><th>المكعب</th><th>الوزن kg</th><th>الكثافة kg/m³</th><th>الحمل kN</th><th>المقاومة MPa</th></tr></thead><tbody id="pq-done"></tbody></table></div><div class="pq-mut" style="margin-top:6px">الكثافة تظهر لكل مكعب في جدول المكعبات وتقرير الصبة ورابط الاستشاري.</div></div></div>';
 root.innerHTML=h;
 [].forEach.call(root.querySelectorAll('[data-e]'),function(b){b.onclick=function(){openEntry(b.dataset.e)}});
 var pb=document.getElementById('pq-prn');if(pb)pb.onclick=function(){printResults()};
 var db=document.getElementById('pq-done');var rows='';doneSets.slice(-30).reverse().forEach(function(s){(s.results||[]).forEach(function(r,i){rows+='<tr><td data-h="العينة">'+esc(s.sampleCode||'')+(i===0&&s._pid?'<div><a class="pq-btn ghost sm" style="margin-top:4px" target="_blank" href="pq-report.html?id='+encodeURIComponent(s._pid)+'">تقرير الكسر</a></div>':'')+'</td><td data-h="المكعب">'+(i+1)+'</td><td data-h="الوزن kg">'+esc(r.weight)+'</td><td data-h="الكثافة kg/m³">'+esc(r.density)+'</td><td data-h="الحمل kN">'+esc(r.loadKn)+(r.loadKn?'<div class="pq-mut" style="font-size:10.5px">'+Math.round(r.loadKn*101.97)+' kgf</div>':'')+'</td><td data-h="المقاومة MPa"><b>'+esc(r.mpa)+'</b>'+(r.mpa?'<div class="pq-mut" style="font-size:10.5px">'+Math.round(r.mpa*10.197)+' kg/cm²</div>':'')+(i===0&&(s.avgMpa||s.sdMpa)?'<div class="pq-mut" style="font-size:10.5px;border-top:1px dashed var(--pq-line);margin-top:2px">متوسط العينة '+(s.avgMpa||'—')+(s.sdMpa?' · SD '+s.sdMpa:'')+'</div>':'')+'</td></tr>'})});
 db.innerHTML=rows||'<tr><td colspan="6" class="pq-mut">لا نتائج محفوظة بعد.</td></tr>'}
function openEntry(path){cur=path;PQ.listColl(path+'/cubes',100).then(function(cs){cubes[path]=cs.sort(function(a,b){return(String(a._id)).localeCompare(String(b._id))});drawEntry()})}
function vol(a,b,h){a=+a;b=+b;h=+h;if(!(a>0&&b>0&&h>0))return'';return(a*b*h/1e9)}
function dens(w,v){w=+w;v=+v;if(!(w>0&&v>0))return'';return Math.round(w/v)}
function strength(kn,a,b){kn=+kn;a=+a;b=+b;if(!(kn>0&&a>0&&b>0))return'';return Math.round(kn*1000/(a*b)*10)/10}
function drawEntry(){var s=sets.filter(function(x){return x._path===cur})[0];if(!s){cur=null;return draw()}
 var p=pours[s._pid]||{};var cs=cubes[cur]||[];
 var h='<div class="pq-card"><div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px"><h2 style="margin:0">إدخال نتيجة '+esc(s.sampleCode||s._id)+'</h2><button class="pq-btn ghost sm" id="pq-back">رجوع</button></div>';
 h+='<div class="pq-mut" style="margin-top:4px">صبة '+esc(p.disp||'—')+' · سيارة '+esc(s.plate||s.truckNo||'—')+' · فني '+esc((s.by||'').split('@')[0])+' · معالجة: '+esc(s.curePlace||'—')+'</div>';
 h+='<div class="pq-tw" style="margin-top:8px"><table class="pq-tbl"><thead><tr><th>المكعب</th><th>الوزن (kg)</th><th>الأبعاد (mm)<br><small>طول × عرض × ارتفاع</small></th><th>الحجم<br><small>تلقائي</small></th><th>الكثافة<br><small>تلقائي: الكتلة ÷ الحجم</small></th><th>الحمل (kN)</th><th>المقاومة<br><small>تلقائي</small></th></tr></thead><tbody>';
 h+=cs.map(function(c,i){var v=vol(c.a||150,c.b||150,c.h||150);var d=dens(c.weight,v);var mpa=strength(c.loadKn,c.a||150,c.b||150);
  return '<tr data-ci="'+i+'"><td>'+(i+1)+'</td><td><input class="pq-inp-sm" data-k="weight" type="number" step="any" value="'+esc(c.weight)+'" style="width:80px"></td><td><input class="pq-inp-sm" data-k="a" type="number" step="any" value="'+esc(c.a||150)+'" style="width:60px"> × <input class="pq-inp-sm" data-k="b" type="number" step="any" value="'+esc(c.b||150)+'" style="width:60px"> × <input class="pq-inp-sm" data-k="h" type="number" step="any" value="'+esc(c.h||150)+'" style="width:60px"></td><td data-v>'+(v?(v.toFixed(6)+' m³'):'—')+'</td><td data-d>'+(d?(d+' kg/m³<br>'+(d/1000).toFixed(2)+' g/cm³'):'—')+'</td><td><input class="pq-inp-sm" data-k="loadKn" type="number" step="any" value="'+esc(c.loadKn)+'" style="width:80px"><div class="pq-mut" data-kgf style="font-size:10.5px">'+(c.loadKn?Math.round(c.loadKn*101.97)+' kgf':'')+'</div></td><td data-m>'+(mpa?('<b>'+mpa+' MPa</b><br>'+Math.round(mpa*10.197)+' kg/cm²'):'—')+'</td></tr>'}).join('');
 h+='</tbody></table></div><div id="pq-stats" style="margin-top:6px;font-size:12.5px"></div>';
 h+='<div class="pq-f" style="margin-top:8px"><label>تاريخ ووقت الكسر · الفني الكاسر · صورة نمط الانهيار (اختياري)</label><input id="pq-bnote" placeholder="ملاحظة"></div>';
 h+='<button class="pq-btn block" id="pq-save" style="margin-top:10px;max-width:280px">حفظ النتيجة</button>';
 h+='<div class="pq-note blue" style="margin-top:10px">الحجم والكثافة والمقاومة تُحسب تلقائيا من المدخلات، والحكم على القبول حسب الكود الذي تختاره المحطة. شكل وأبعاد العينة (مكعب/أسطوانة) من الإعدادات.</div>';
 h+='<div class="pq-card" style="margin-top:10px;background:#f8fafc"><h3>بعد الحفظ</h3><div class="pq-mut">تتحدث حالة العينة إلى «تم الكسر» · الكثافة والمقاومة تدخل تقرير الصبة · تنبيه لمدير الجودة لو النتيجة خارج القبول حسب كود المحطة · تظهر في التقرير ورابط الاستشاري</div></div></div>';
 root.innerHTML=h;
 q('#pq-back').onclick=function(){cur=null;draw()};
 [].forEach.call(root.querySelectorAll('tr[data-ci] input'),function(inp){inp.oninput=function(){var tr=inp.closest('tr');var i=+tr.dataset.ci;var c=cs[i];c[inp.dataset.k]=inp.value;
  var v=vol(c.a,c.b,c.h),d=dens(c.weight,v),mpa=strength(c.loadKn,c.a,c.b);
  tr.querySelector('[data-v]').innerHTML=v?v.toFixed(6)+' m³':'—';
  tr.querySelector('[data-d]').innerHTML=d?d+' kg/m³<br>'+(d/1000).toFixed(2)+' g/cm³':'—';
  tr.querySelector('[data-m]').innerHTML=mpa?'<b>'+mpa+' MPa</b><br>'+Math.round(mpa*10.197)+' kg/cm²':'—';
  tr.querySelector('[data-kgf]').innerHTML=c.loadKn?Math.round(c.loadKn*101.97)+' kgf':'';
  updStats()}});
 function updStats(){var ms=cs.map(function(c){return strength(c.loadKn,c.a||150,c.b||150)}).filter(function(x){return x});var el=root.querySelector('#pq-stats');if(!el)return;
  if(!ms.length){el.innerHTML='';return}
  var av=Math.round(ms.reduce(function(a,x){return a+x},0)/ms.length*10)/10;
  var sd='—';if(ms.length>1){var m=ms.reduce(function(a,x){return a+x},0)/ms.length;sd=Math.round(Math.sqrt(ms.reduce(function(a,x){return a+(x-m)*(x-m)},0)/(ms.length-1))*10)/10}
  el.innerHTML='المتوسط: <b>'+av+' MPa</b>'+(sd!=='—'?' · الانحراف المعياري: <b>'+sd+' MPa</b>':'')}
 updStats();
 q('#pq-save').onclick=function(){var results=cs.map(function(c){var v=vol(c.a,c.b,c.h),d=dens(c.weight,v),mpa=strength(c.loadKn,c.a,c.b);return{code:c.code,weight:c.weight,dims:(c.a||'')+'×'+(c.b||'')+'×'+(c.h||''),vol:v?+v.toFixed(6):'',density:d||'',loadKn:c.loadKn,mpa:mpa||'',kgcm2:mpa?Math.round(mpa*10.197):''}});
  if(results.some(function(r){return r.mpa===''||r.loadKn===''})){if(!confirm('فيه مكعبات بدون حمل/مقاومة. حفظ على أي حال؟'))return}
  var avg=results.filter(function(r){return r.mpa!==''});var sdl='';if(avg.length>1){var mm=avg.reduce(function(s2,r){return s2+r.mpa},0)/avg.length;sdl=Math.round(Math.sqrt(avg.reduce(function(s2,r){return s2+(r.mpa-mm)*(r.mpa-mm)},0)/(avg.length-1))*10)/10}
  avg=avg.length?Math.round(avg.reduce(function(s2,r){return s2+r.mpa},0)/avg.length*10)/10:'';
  var hist=s.history||[];hist.push({stage:'broken',at:Date.now(),by:me.email,byName:me.name||me.email,note:q('#pq-bnote').value.trim()});
  var limit=(window.__st||{}).minStrength;var out=limit&&avg!==''&&avg<+limit;
  var chain=Promise.resolve();cs.forEach(function(c,i){chain=chain.then(function(){return PQ.patchDoc(c._path,{weight:c.weight,a:c.a,b:c.b,h:c.h,loadKn:c.loadKn,mpa:results[i].mpa,brokenAt:Date.now(),brokenBy:me.email})})});
  chain.then(function(){return PQ.patchDoc(s._path,{stage:'broken',results:results,avgMpa:avg,sdMpa:sdl,brokenAt:Date.now(),brokenBy:me.email,history:hist})}).then(function(){
   if(out)return PQ.notifyRole('quality','break-out','تنبيه: نتيجة العينة '+(s.sampleCode||'')+' ('+avg+' MPa) أقل من حد القبول المدخل في الإعدادات ('+limit+' MPa)',{ref:s.sampleCode});
   }).then(function(){return PQ.audit('break',s.sampleCode,'كسر العينة '+(s.sampleCode||'')+' — متوسط '+avg+' MPa')}).then(function(){alert('اتحفظت النتيجة.');cur=null;load().then(draw)})}}
function q(s){return root.querySelector(s)}
PQui.boot('جدول الكسر وإدخال النتيجة',function(m){me=m;PQ.settings().then(function(st){window.__st=st;return load()}).then(function(){draw();PQ.poll(function(){if(cur)return Promise.resolve();return load().then(draw)},40000)})});
})();
