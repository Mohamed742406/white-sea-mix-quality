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
  var plantAd=(function(){var c={};try{c=JSON.parse(localStorage.getItem('pq-plant-info')||'{}')}catch(e){}var ad=c.addr||window.PQ_ADDR||'',ph=c.phone||window.PQ_PHONE||'';return ad+(ad&&ph?' · ':'')+(ph?'ت: '+ph:'')})();
  var lg=window.PQ_LOGO?(function(){var a=document.createElement('a');a.href=window.PQ_LOGO;return a.href})():'';
  var rows='';var cls={};
  var _p0=pours[((doneSets[0]||{})._pid)||'']||{};var _sg=_p0.sigs||{};
  function _sigBox(k,label){var g=_sg[k]||{};var d='';if(g.at){var _d=new Date(g.at);var _p2=function(n){return('0'+n).slice(-2)};var _hh=_d.getHours(),_ap=_hh>=12?'م':'ص',_h12=_hh%12||12;d=_p2(_d.getDate())+'/'+_p2(_d.getMonth()+1)+'/'+_d.getFullYear()+' · '+_p2(_h12)+':'+_p2(_d.getMinutes())+' '+_ap}
   return '<div style="flex:1;border:1px solid #444;border-radius:5px;padding:4px 6px;min-height:54px">'
    +'<div style="font-size:11px;font-weight:700">'+label+'</div>'
    +(g.img?'<div style="height:34px;display:flex;align-items:flex-end;justify-content:center"><img src="'+esc(PQ.imgSrc(g.img))+'" style="width:80%;max-height:34px;object-fit:contain;object-position:bottom"></div>':'<div style="height:34px"></div>')
    +'<div style="border-top:1px solid #444;font-size:9.5px;line-height:1.5;padding-top:2px">'+((g.byName||g.by)?esc(g.byName||g.by)+(d?' · <span dir="ltr" style="unicode-bidi:isolate">'+esc(d)+'</span>':''):'الاسم: ........................')+'</div></div>'}
  var sigHtml=_sigBox('labtech','فني المعمل')+_sigBox('plant','مدير المعمل')+_sigBox('quality','مدير الجودة');
var list=doneSets.slice().sort(function(a,b){return(a.sampleCode||'').localeCompare(b.sampleCode||'')});
  list.forEach(function(s){var p=pours[s._pid]||{};var cl=((p.f&&p.f.client)||'').trim();if(cl)cls[cl]=1;var rs=s.results||[];rs.forEach(function(r,i){
   rows+='<tr><td>'+(i===0?esc(s.sampleCode||''):'')+'</td><td>'+(i===0?esc((p.disp||'—')+' · '+(p.site||'')):'')+'</td><td>'+(i===0?esc(cl):'')+'</td><td>'+(i===0?esc(s.age||''):'')+'</td><td>'+(i+1)+'</td><td>'+esc(r.weight)+'</td><td>'+esc(r.density)+'</td><td>'+esc(r.loadKn)+'</td><td>'+esc(r.loadKn?Math.round(r.loadKn*101.97):'')+'</td><td>'+esc(r.mpaDev||'')+'</td><td><b>'+esc(r.mpa)+'</b>'+(r.mismatch?' *':'')+'</td><td>'+esc(r.mpa?Math.round(r.mpa*10.197):'')+'</td><td>'+(i===0&&(s.avgMpa||s.sdMpa)?esc(s.avgMpa||'—')+(s.sdMpa?' · SD '+esc(s.sdMpa):''):'')+'</td></tr>'})});
  if(!rows)rows='<tr><td colspan="13">لا نتائج محفوظة.</td></tr>';
  w.document.write('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>'+esc(PQ.fname([PQ.today(),Object.keys(cls).join(' + '),'نتائج كسر المكعبات']))+'</title><style>body{font-family:Cairo,Segoe UI,Arial,sans-serif;direction:rtl;margin:12mm;color:#000}table{width:100%;border-collapse:collapse;font-size:12px;margin-top:8px}th,td{border:1px solid #444;padding:4px 6px;text-align:center}th{background:#eee}.hd{display:flex;align-items:center;gap:12px;border-bottom:2px solid #1e3a8a;padding-bottom:6px}.hd img{height:44px}.hd b{font-size:16px}.sig{display:flex;justify-content:space-between;margin-top:26px;font-size:12px}.noprint{margin-top:12px}@media print{.noprint{display:none}}@page{size:A4 landscape;margin:10mm}</style></head><body><div class="hd">'+(lg?'<img src="'+lg+'">':'')+'<div><b>'+esc(window.PQ_BRAND_EN||window.PQ_BRAND||'')+'</b>'+(plantAd?'<div style="font-size:9.5px">'+esc(plantAd)+'</div>':'')+'<div>نتائج كسر المكعبات — '+esc(PQ.today())+'</div><div style="margin-top:3px">اسم العميل: '+(Object.keys(cls).length?esc(Object.keys(cls).join('، ')):'..............................................')+'</div></div></div><table><thead><tr><th>العينة</th><th>الصبة / الموقع</th><th>العميل</th><th>العمر (يوم)</th><th>المكعب</th><th>الوزن</th><th>الكثافة kg/m³</th><th>الحمل kN</th><th>kgf</th><th>قراءة الجهاز MPa</th><th>المقاومة MPa</th><th>kg/cm²</th><th>متوسط العينة</th></tr></thead><tbody>'+rows+'</tbody></table><p style="font-size:11px;margin-top:6px">علامة * تعني أن قراءة الجهاز تختلف عن المحسوبة من الحمل والمساحة، والرقمان محفوظان دون تعديل.</p><div class="sig" style="display:flex;gap:12px">'+sigHtml+'</div><p class="noprint"><button onclick="window.print()">طباعة</button></p></body></html>');w.document.close()}
function draw(){if(cur)return drawEntry();
 var order={};sets.forEach(function(s){var b=bucket(s);(order[b]=order[b]||[]).push(s)});
 var cnt=function(b){return(order[b]||[]).length};
 var h='<div class="pq-card"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between"><div style="display:flex;gap:8px;flex-wrap:wrap"><span class="pq-chip r">متأخر '+cnt('متأخر')+'</span><span class="pq-chip o">اليوم '+cnt('اليوم')+'</span><span class="pq-chip b">غدا '+cnt('غدا')+'</span><span class="pq-chip n">الأسبوع '+cnt('الأسبوع')+'</span></div><span class="pq-mut">تحدد المحطة الأعمار من الإعدادات</span></div></div>';
 h+='<div class="pq-grid rsp r21" style="align-items:start"><div class="pq-card"><h2>جدول الكسر</h2><div class="pq-tw"><table class="pq-tbl resp"><thead><tr><th>العينة</th><th>الصبة / الموقع</th><th>العمر</th><th>موعد الكسر</th><th>الحالة</th><th></th></tr></thead><tbody>';
 h+=sets.slice().sort(function(a,b){return(a.due||'').localeCompare(b.due||'')}).map(function(s){var p=pours[s._pid]||{};var b=bucket(s);var chip={متأخر:'r',اليوم:'o',غدا:'b',الأسبوع:'n'}[b];
  return '<tr><td data-h="العينة"><b>'+esc(s.sampleCode||s._id)+'</b></td><td data-h="الصبة / الموقع">صبة '+esc(p.disp||'—')+' · '+esc(p.site||'')+'</td><td data-h="العمر">'+(s.age||'')+' يوم</td><td data-h="موعد الكسر">'+(b==='متأخر'?'أمس أو قبله':esc(s.due||''))+'</td><td data-h="الحالة"><span class="pq-chip '+chip+'">'+b+'</span></td><td>'+(PQ.can('breakResults')?'<button class="pq-btn sm block" data-e="'+esc(s._path)+'">إدخال النتيجة</button>':'<span class="pq-mut">اطلاع</span>')+(s._pid&&PQ.hasAny(['manager','quality'])?' <a class="pq-btn ghost sm" target="_blank" href="pq-report.html?id='+encodeURIComponent(s._pid)+'">تقرير الكسر</a>':'')+'</td></tr>'}).join('')||'<tr><td colspan="6" class="pq-mut">لا توجد عينات بانتظار الكسر.</td></tr>';
 h+='</tbody></table></div><div class="pq-mut" style="margin-top:6px">المتأخر يظهر بالأحمر ويصل تنبيه لمدير الجودة وفني الكسر.</div></div>';
 h+='<div class="pq-card"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h3 style="margin:0">جدول المكعبات (نتائج محفوظة)</h3><button class="pq-btn ghost sm no-print" id="pq-prn" type="button">طباعة النتائج</button></div><div class="pq-tw"><table class="pq-tbl resp"><thead><tr><th>العينة</th><th>المكعب</th><th>الوزن</th><th>الكثافة kg/m³</th><th>الحمل kN</th><th>قراءة الجهاز MPa</th><th>المقاومة MPa</th></tr></thead><tbody id="pq-done"></tbody></table></div><div class="pq-mut" style="margin-top:6px">الكثافة تظهر لكل مكعب في جدول المكعبات وتقرير الصبة ورابط الاستشاري.</div></div></div>';
 root.innerHTML=h;
 [].forEach.call(root.querySelectorAll('[data-e]'),function(b){b.onclick=function(){openEntry(b.dataset.e)}});
 var pb=document.getElementById('pq-prn');if(pb)pb.onclick=function(){printResults()};
 groupsCard();
 var db=document.getElementById('pq-done');var rows='';doneSets.slice(-30).reverse().forEach(function(s){(s.results||[]).forEach(function(r,i){rows+='<tr><td data-h="العينة">'+esc(s.sampleCode||'')+(i===0&&s._pid?'<div><a class="pq-btn ghost sm" style="margin-top:4px" target="_blank" href="pq-report.html?id='+encodeURIComponent(s._pid)+'">تقرير الكسر</a></div>':'')+'</td><td data-h="المكعب">'+(i+1)+'</td><td data-h="الوزن">'+esc(r.weight)+(r.weightUnit?' '+(r.weightUnit==='g'?'جم':'كجم'):'')+'</td><td data-h="الكثافة kg/m³">'+esc(r.density)+'</td><td data-h="الحمل kN">'+esc(r.loadKn)+(r.loadKn?'<div class="pq-mut" style="font-size:10.5px">'+Math.round(r.loadKn*101.97)+' kgf</div>':'')+'</td><td data-h="قراءة الجهاز MPa">'+(r.mpaDev?esc(r.mpaDev):'—')+(r.mismatch?'<div class="pq-note red" style="font-size:10.5px">تختلف عن المحسوبة '+esc(r.mpaCalc)+'</div>':'')+'</td><td data-h="المقاومة MPa"><b>'+esc(r.mpa)+'</b>'+(r.mpa?'<div class="pq-mut" style="font-size:10.5px">'+Math.round(r.mpa*10.197)+' kg/cm²</div>':'')+(i===0&&(s.avgMpa||s.sdMpa)?'<div class="pq-mut" style="font-size:10.5px;border-top:1px dashed var(--pq-line);margin-top:2px">متوسط العينة '+(s.avgMpa||'—')+(s.sdMpa?' · SD '+s.sdMpa:'')+'</div>':'')+'</td></tr>'})});
 db.innerHTML=rows||'<tr><td colspan="6" class="pq-mut">لا نتائج محفوظة بعد.</td></tr>'}
function openEntry(path){cur=path;PQ.listColl(path+'/cubes',100).then(function(cs){cubes[path]=cs.sort(function(a,b){return(String(a._id)).localeCompare(String(b._id))});drawEntry()})}
function devOf(c){var d=parseFloat(c.mpaDev);return d>0?d:''}
function usedMpa(c){var m=strength(c.loadKn,c.a||150,c.b||150);return m||devOf(c)}
function mism(c){var m=strength(c.loadKn,c.a||150,c.b||150),d=devOf(c);return !!(m&&d&&Math.abs(m-d)>0.11)}
function kgcm(m){return m?Math.round(m*10.197):''}
function mcell(c){var m=strength(c.loadKn,c.a||150,c.b||150),u=usedMpa(c);if(!u)return'—';var h='<b>'+u+' MPa</b><br>'+kgcm(u)+' kg/cm²'+(c.loadKn?'<br>'+Math.round(c.loadKn*101.97)+' kgf':'');if(mism(c))h+='<div class="pq-note red" style="font-size:10.5px;margin-top:3px">تنبيه: قراءة الجهاز '+devOf(c)+' MPa تختلف عن المحسوبة من الحمل والمساحة '+m+' MPa. لم يُعدَّل أي رقم.</div>';else if(!c.loadKn)h+='<div class="pq-mut" style="font-size:10.5px">من قراءة الجهاز</div>';return h}
function vol(a,b,h){a=+a;b=+b;h=+h;if(!(a>0&&b>0&&h>0))return'';return(a*b*h/1e9)}
function volCm3(a,b,h){a=+a;b=+b;h=+h;if(!(a>0&&b>0&&h>0))return'';return(a*b*h/1000)}
/* وزن العينة: الفني بيكتبه بالجرام (8500) أو بالكيلو، والوحدة بتتخزن مع القراءة. الكثافة بتتحسب من الكتلة بالكيلو ÷ الحجم بالمتر المكعب */
function unitOf(c){var u=(c&&c.weightUnit)||'';if(u==='g'||u==='kg')return u;var w=parseFloat(c&&c.weight);return isFinite(w)&&w>=100?'g':'kg'}
function massKg(c){var w=parseFloat(c&&c.weight);if(!(w>0))return'';return unitOf(c)==='g'?w/1000:w}
function dens(w,v){w=+w;v=+v;if(!(w>0&&v>0))return'';return Math.round(w/v)}
function densOf(c){var v=vol(c.a||150,c.b||150,c.h||150),m=massKg(c);return(v&&m)?dens(m,v):''}
function volTxt(c){var cm=volCm3(c.a||150,c.b||150,c.h||150),m=vol(c.a||150,c.b||150,c.h||150);
 return cm?(Math.round(cm).toLocaleString('en-US')+' سم³<div class="pq-mut" style="font-size:10.5px">'+m.toFixed(6)+' m³</div>'):'—'}
function densTxt(c){var d=densOf(c);return d?(d.toLocaleString('en-US')+' kg/m³<div class="pq-mut" style="font-size:10.5px">'+(d/1000).toFixed(2)+' g/cm³</div>'):'<span class="pq-mut">اكتب الوزن والأبعاد</span>'}
function strength(kn,a,b){kn=+kn;a=+a;b=+b;if(!(kn>0&&a>0&&b>0))return'';return Math.round(kn*1000/(a*b)*10)/10}
function drawEntry(){var s=sets.filter(function(x){return x._path===cur})[0];if(!s){cur=null;return draw()}
 var p=pours[s._pid]||{};var cs=cubes[cur]||[];
 var h='<div class="pq-card"><div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px"><h2 style="margin:0">إدخال نتيجة '+esc(s.sampleCode||s._id)+'</h2><button class="pq-btn ghost sm" id="pq-back">رجوع</button></div>';
 h+='<div class="pq-mut" style="margin-top:4px">صبة '+esc(p.disp||'—')+' · خلاطة '+esc(s.plate||s.truckNo||'—')+' · فني '+esc((s.by||'').split('@')[0])+' · معالجة: '+esc(s.curePlace||'—')+'</div>';
 h+='<div class="pq-tw" style="margin-top:8px"><table class="pq-tbl resp"><thead><tr><th>المكعب</th><th>الوزن<br><small>الوحدة جانب الخانة</small></th><th>الأبعاد (mm)<br><small>طول × عرض × ارتفاع</small></th><th>الحجم<br><small>تلقائي</small></th><th>الكثافة<br><small>تلقائي: الكتلة ÷ الحجم</small></th><th>الحمل (kN)</th><th>قراءة الجهاز (MPa)<br><small>من شاشة الجهاز</small></th><th>المقاومة<br><small>تلقائي: من الحمل والمساحة</small></th></tr></thead><tbody>';
 h+=cs.map(function(c,i){var mpa=strength(c.loadKn,c.a||150,c.b||150);
  return '<tr data-ci="'+i+'"><td data-h="المكعب">'+(i+1)+'</td><td data-h="الوزن"><input class="pq-inp-sm" data-k="weight" type="number" step="any" inputmode="decimal" value="'+esc(c.weight)+'" style="width:74px"><select class="pq-inp-sm" data-k="weightUnit" style="width:66px;margin-top:3px"><option value="g"'+(unitOf(c)==='g'?' selected':'')+'>جم</option><option value="kg"'+(unitOf(c)==='kg'?' selected':'')+'>كجم</option></select></td><td data-h="الأبعاد (mm)"><input class="pq-inp-sm" data-k="a" type="number" step="any" value="'+esc(c.a||150)+'" style="width:60px"> × <input class="pq-inp-sm" data-k="b" type="number" step="any" value="'+esc(c.b||150)+'" style="width:60px"> × <input class="pq-inp-sm" data-k="h" type="number" step="any" value="'+esc(c.h||150)+'" style="width:60px"></td><td data-v data-h="الحجم">'+volTxt(c)+'</td><td data-d data-h="الكثافة">'+densTxt(c)+'</td><td data-h="الحمل (kN)"><input class="pq-inp-sm" data-k="loadKn" type="number" step="any" value="'+esc(c.loadKn)+'" style="width:80px"><div class="pq-mut" data-kgf style="font-size:10.5px">'+(c.loadKn?Math.round(c.loadKn*101.97)+' kgf':'')+'</div></td><td data-h="قراءة الجهاز (MPa)"><input class="pq-inp-sm" data-k="mpaDev" type="number" step="any" value="'+esc(c.mpaDev||'')+'" style="width:80px"></td><td data-m data-h="المقاومة">'+mcell(c)+'</td></tr>'}).join('');
 h+='</tbody></table></div><div id="pq-stats" style="margin-top:6px;font-size:12.5px"></div>';
 h+='<div class="pq-f" style="margin-top:8px"><label>تاريخ ووقت الكسر · الفني الكاسر · صورة نمط الانهيار (اختياري)</label><input id="pq-bnote" placeholder="ملاحظة"></div>';
 h+='<button class="pq-btn block" id="pq-save" style="margin-top:10px;max-width:280px">حفظ النتيجة</button>';
 h+='<div class="pq-note blue" style="margin-top:10px">الحجم والكثافة والمقاومة تُحسب تلقائيا من المدخلات، والحكم على القبول حسب الكود الذي تختاره المحطة. شكل وأبعاد العينة (مكعب/أسطوانة) من الإعدادات.</div>';
 if(PQ.can('samplePhotos'))h+='<div class="pq-card" style="margin-top:10px"><h3>صور شاشة جهاز الكسر</h3><div class="pq-mut">صوّر شاشة الجهاز عند كل قراءة. تُضغط الصور تلقائيا وتدخل ملخص المجموعة.</div><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0"><select id="pq-dvc"><option value="">كل المكعبات</option>'+cs.map(function(c,i){return '<option>'+(i+1)+'</option>'}).join('')+'</select><input type="file" id="pq-dvf" accept="image/*" capture="environment" multiple></div><div id="pq-dvl" style="display:flex;gap:8px;flex-wrap:wrap"></div></div>';
 h+='<div class="pq-card" style="margin-top:10px;background:#f8fafc"><h3>بعد الحفظ</h3><div class="pq-mut">تُحدَّث حالة العينة إلى «تم الكسر» · الكثافة والمقاومة تدخل تقرير الصبة · تنبيه لمدير الجودة إذا كانت النتيجة خارج القبول حسب كود المحطة · تظهر في التقرير ورابط الاستشاري</div></div></div>';
 root.innerHTML=h;
 q('#pq-back').onclick=function(){cur=null;draw()};
 wireDevPhotos(s);
 [].forEach.call(root.querySelectorAll('tr[data-ci] input,tr[data-ci] select'),function(inp){var ev=inp.tagName==='SELECT'?'onchange':'oninput';inp[ev]=function(){var tr=inp.closest('tr');var i=+tr.dataset.ci;var c=cs[i];c[inp.dataset.k]=inp.value;
  tr.querySelector('[data-v]').innerHTML=volTxt(c);
  tr.querySelector('[data-d]').innerHTML=densTxt(c);
  tr.querySelector('[data-m]').innerHTML=mcell(c);
  tr.querySelector('[data-kgf]').innerHTML=c.loadKn?Math.round(c.loadKn*101.97)+' kgf':'';
  updStats()}});
 function updStats(){var ms=cs.map(function(c){return usedMpa(c)}).filter(function(x){return x});var el=root.querySelector('#pq-stats');if(!el)return;
  if(!ms.length){el.innerHTML='';return}
  var av=Math.round(ms.reduce(function(a,x){return a+x},0)/ms.length*10)/10;
  var sd='—';if(ms.length>1){var m=ms.reduce(function(a,x){return a+x},0)/ms.length;sd=Math.round(Math.sqrt(ms.reduce(function(a,x){return a+(x-m)*(x-m)},0)/(ms.length-1))*10)/10}
  el.innerHTML='المتوسط: <b>'+av+' MPa</b>'+(sd!=='—'?' · الانحراف المعياري: <b>'+sd+' MPa</b>':'')}
 updStats();
 q('#pq-save').onclick=function(){var results=cs.map(function(c){var A=c.a||150,B=c.b||150,H=c.h||150;var v=vol(A,B,H),d=densOf(c),mpa=usedMpa(c);return{code:c.code,mpaDev:devOf(c),mpaCalc:strength(c.loadKn,A,B)||'',mismatch:mism(c),weight:c.weight,weightUnit:unitOf(c),massKg:massKg(c)?+massKg(c).toFixed(3):'',dims:A+'×'+B+'×'+H,vol:v?+v.toFixed(6):'',volCm3:volCm3(A,B,H)?Math.round(volCm3(A,B,H)):'',density:d||'',loadKn:c.loadKn,kgf:c.loadKn?Math.round(c.loadKn*101.97):'',mpa:mpa||'',kgcm2:mpa?Math.round(mpa*10.197):''}});
  if(results.some(function(r){return r.mpa===''})){if(!confirm('توجد مكعبات بدون حمل/مقاومة. هل تريد الحفظ على أي حال؟'))return}
  if(results.some(function(r){return r.mismatch})){if(!confirm('تنبيه: قراءة الجهاز تختلف عن المحسوبة من الحمل والمساحة في بعض المكعبات. تُحفظ القراءتان دون تعديل. هل تريد الحفظ؟'))return}
  var avg=results.filter(function(r){return r.mpa!==''});var sdl='';if(avg.length>1){var mm=avg.reduce(function(s2,r){return s2+r.mpa},0)/avg.length;sdl=Math.round(Math.sqrt(avg.reduce(function(s2,r){return s2+(r.mpa-mm)*(r.mpa-mm)},0)/(avg.length-1))*10)/10}
  avg=avg.length?Math.round(avg.reduce(function(s2,r){return s2+r.mpa},0)/avg.length*10)/10:'';
  var hist=s.history||[];hist.push({stage:'broken',at:Date.now(),by:me.email,byName:me.name||me.email,note:q('#pq-bnote').value.trim()});
  var limit=(window.__st||{}).minStrength;var out=limit&&avg!==''&&avg<+limit;
  var chain=Promise.resolve();cs.forEach(function(c,i){chain=chain.then(function(){return PQ.patchDoc(c._path,{weight:c.weight,weightUnit:unitOf(c),a:c.a||150,b:c.b||150,h:c.h||150,loadKn:c.loadKn,mpaDev:devOf(c),mpa:results[i].mpa,density:results[i].density,vol:results[i].vol,brokenAt:Date.now(),brokenBy:me.email})})});
  chain.then(function(){return PQ.patchDoc(s._path,{stage:'broken',results:results,avgMpa:avg,sdMpa:sdl,brokenAt:Date.now(),brokenBy:me.email,history:hist})}).then(function(){
   if(out)return PQ.notifyRole('quality','break-out','تنبه: نتيجة العينة '+(s.sampleCode||'')+' ('+avg+' MPa) أقل من حد القبول المدخل في الإعدادات ('+limit+' MPa)',{ref:s.sampleCode});
   }).then(function(){try{PQ.refreshPourPub(s._pid).catch(function(){})}catch(e){};return PQ.audit('break',s.sampleCode,'كسر العينة '+(s.sampleCode||'')+' — متوسط '+avg+' MPa')}).then(function(){alert('حُفظت النتيجة.');cur=null;load().then(draw)})}}
/* ---------- device-screen photos (kept in the pour's photos collection with kind:'device', so the consultant read model and rules are unchanged) ---------- */
function compressTo(file,cb){var rd=new FileReader();rd.onload=function(){var img=new Image();img.onload=function(){var cv=document.createElement('canvas');var sc=Math.min(1,1000/Math.max(img.width,img.height));cv.width=img.width*sc;cv.height=img.height*sc;cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);var d=cv.toDataURL('image/jpeg',0.72);if(d.length>900000)return alert('الصورة كبيرة حتى بعد الضغط، جرب صورة أصغر.');cb(d)};img.src=rd.result};rd.readAsDataURL(file)}
function devPhotos(pid){return PQ.listColl(PQ.labPath()+'/pq_pours/'+pid+'/photos',200).then(function(ps){return ps.filter(function(p){return p.kind==='device'})}).catch(function(){return[]})}
function wireDevPhotos(s){var inp=root.querySelector('#pq-dvf'),box=root.querySelector('#pq-dvl');if(!inp)return;
 function show(){devPhotos(s._pid).then(function(ps){ps=ps.filter(function(p){return p.setId===s._id}).sort(function(a,b){return(a.at||0)-(b.at||0)});
  box.innerHTML=ps.map(function(p){return '<div style="width:120px"><img src="'+esc(PQ.imgSrc(p.data))+'" style="width:120px;height:90px;object-fit:cover;border-radius:8px;border:1px solid var(--pq-line)"><div class="pq-mut" style="font-size:10.5px">'+(p.cubeNo?'المكعب '+esc(p.cubeNo)+' · ':'')+esc(p.byName||'')+'</div></div>'}).join('')||'<span class="pq-mut">لم تُرفع صور بعد.</span>'})}
 show();
 inp.onchange=function(){var cn=(root.querySelector('#pq-dvc')||{}).value||'';[].forEach.call(inp.files,function(file){compressTo(file,function(d){PQ.createDoc(PQ.labPath()+'/pq_pours/'+s._pid+'/photos',null,{data:d,kind:'device',setId:s._id,setCode:s.sampleCode||'',cubeNo:cn,by:me.email,byName:me.name||me.email,at:Date.now()}).then(show)})});inp.value=''}}
/* ---------- cube group summary (one group = one pour) ---------- */
function groupOf(pid){return sets.concat(doneSets).filter(function(s){return s._pid===pid})}
function groupsCard(){var pids={};sets.concat(doneSets).forEach(function(s){pids[s._pid]=1});var ks=Object.keys(pids);if(!ks.length||!PQ.can('groupSummary'))return;
 var h='<div class="pq-card"><h3>ملخص مجموعات المكعبات</h3><div class="pq-mut">لكل صبة ملخص بالصور يُطبع PDF: العدد وما كُسر وما تبقى والمتوسط لكل عمر وصور شاشة الجهاز.</div><div class="pq-tw"><table class="pq-tbl resp"><thead><tr><th>الصبة / العميل</th><th>العينات</th><th>تم الكسر</th><th></th></tr></thead><tbody>';
 h+=ks.map(function(pid){var p=pours[pid]||{};var g=groupOf(pid);var br=g.filter(function(s){return s.stage==='broken'}).length;
  return '<tr><td data-h="الصبة / العميل"><b>'+esc(p.code||p.disp||pid)+'</b> · '+esc(p.site||'')+'<div class="pq-mut">'+esc((p.f&&p.f.client)||'')+'</div></td><td data-h="العينات">'+g.length+'</td><td data-h="تم الكسر">'+br+' / '+g.length+'</td><td><button class="pq-btn sm" type="button" data-gs="'+esc(pid)+'">ملخص المجموعة</button></td></tr>'}).join('');
 h+='</tbody></table></div></div>';root.insertAdjacentHTML('beforeend',h);
 [].forEach.call(root.querySelectorAll('[data-gs]'),function(b){b.onclick=function(){openSummary(b.dataset.gs)}})}
function tgtKey(pid,age){return 'wsm-tgt:'+pid+':'+age}
function openSummary(pid){var g=groupOf(pid);var p=pours[pid]||{};
 Promise.all([FP.head({codeText:'ملخص مجموعة المكعبات',codeTitle:'Cube group summary'}),devPhotos(pid),Promise.all(g.map(function(s){return PQ.listColl(s._path+'/cubes',100).then(function(c){s.__cubes=c},function(){s.__cubes=[]})}))]).then(function(r){draw2(r[0],r[1])});
 function draw2(hd,photos){
  var box=document.getElementById('pq-sum');if(!box){box=document.createElement('div');box.id='pq-sum';document.body.appendChild(box)}
  var qrOn=false;
  function r1(x){return Math.round(x*10)/10}
  function render(){
   var cl=((p.f&&p.f.client)||'').trim();var ages={};g.forEach(function(s){(ages[s.age]=ages[s.age]||[]).push(s)});
   var ak=Object.keys(ages).sort(function(a,b){return a-b});var tot=0,brk=0;
   var arows=ak.map(function(a){var ss=ages[a];var n=0,b=0,ms=[],dates=[];ss.forEach(function(s){var c=(s.__cubes||[]).length||s.count||(s.results||[]).length||0;n+=c;if(s.stage==='broken'){var rs=s.results||[];b+=rs.length||c;rs.forEach(function(x){if(x.mpa!==''&&x.mpa!=null)ms.push(+x.mpa)});dates.push(s.brokenAt?PQ.fmtDate(s.brokenAt):(s.due||''))}});
    tot+=n;brk+=b;var avg=ms.length?r1(ms.reduce(function(x,y){return x+y},0)/ms.length):'';
    var tg=(p['tgt'+a]!=null&&p['tgt'+a]!=='')?p['tgt'+a]:(localStorage.getItem(tgtKey(pid,a))||((window.__st&&window.__st.targets&&window.__st.targets[a])||''));
    var cmp=(tg!==''&&avg!=='')?(avg>=+tg?'المتوسط أعلى من المستهدف المُدخل أو يساويه':'المتوسط أقل من المستهدف المُدخل'):'—';
    return '<tr><td>'+a+' يوم</td><td>'+n+'</td><td>'+b+'</td><td>'+(n-b)+'</td><td>'+(dates.length?esc(dates.filter(function(x,i,ar){return ar.indexOf(x)===i}).join(' / ')):'—')+'</td><td><b>'+(avg===''?'—':avg)+'</b></td><td class="no-print-inp"><input data-tg="'+a+'" type="number" step="any" value="'+esc(tg)+'" placeholder="أدخله" style="max-width:70px"></td><td>'+cmp+'</td></tr>'}).join('');
   var crow='';g.slice().sort(function(a,b){return(a.sampleCode||'').localeCompare(b.sampleCode||'')}).forEach(function(s){var rs=s.results||[];
    if(s.stage==='broken'&&rs.length)rs.forEach(function(x,i){crow+='<tr><td>'+(i===0?esc(s.sampleCode||''):'')+'</td><td>'+esc(x.code||('#'+(i+1)))+'</td><td>'+esc(s.age)+'</td><td>'+esc(x.weight)+(x.weightUnit?' '+(x.weightUnit==='g'?'جم':'كجم'):'')+'</td><td>'+esc(x.density)+'</td><td>'+esc(x.loadKn)+'</td><td><b>'+esc(x.mpa)+'</b>'+(x.mismatch?' *':'')+'</td><td>'+esc(x.mpaDev||'')+'</td><td>'+esc(x.mpa?Math.round(x.mpa*10.197):'')+'</td></tr>'});
    else{var cn=(s.__cubes||[]).length||s.count||0;crow+='<tr><td>'+esc(s.sampleCode||'')+'</td><td>'+cn+' مكعبات</td><td>'+esc(s.age)+'</td><td colspan="6">لم تُكسر بعد · الموعد '+esc(s.due||'—')+'</td></tr>'}});
   var url=((window.CCVer&&CCVer.cfg&&CCVer.cfg().baseUrl)||(location.origin+location.pathname.replace(/[^\/]*$/,'').replace(/\/$/,'')))+'/pq-report.html?id='+encodeURIComponent(pid);
   var qr='';if(qrOn&&window.qrcode){try{var q2=qrcode(0,'M');q2.addData(url);q2.make();qr='<div style="display:flex;gap:10px;align-items:center;border:1px solid #94a3b8;border-radius:8px;padding:6px 10px;margin-top:6px;padding:4px 10px"><div id="sm-qrimg">'+q2.createImgTag(3)+'</div><div style="font-size:11px;color:#334155"><b>الصفحة الحية للصبة</b><div>امسح الرمز لفتح حالة الصبة ونتائجها.</div><div style="color:#b91c1c;font-weight:700">تنبيه: كل من يملك هذا الرابط يرى الصفحة دون تسجيل دخول.</div></div></div>'}catch(e){}}
   var pages='<div class="fp-page" data-cc-skip="1">'+hd+'<div class="fp-tt" style="margin:4px 0">ملخص مجموعة المكعبات<small>Cube group summary</small></div>'
    +'<div class="fp-kv"><span>العميل: <b>'+esc(cl||'—')+'</b></span><span>الموقع: <b>'+esc(p.site||'—')+'</b></span><span>كود الصبة: <b>'+esc(p.code||p.disp||'—')+'</b></span><span>تاريخ الصب: <b>'+esc(p.date||'—')+'</b></span>'+(p.f&&p.f.structure?'<span>العنصر: <b>'+esc(p.f.structure)+'</b></span>':'')+(p.f&&p.f.mix?'<span>الخلطة: <b>'+esc(p.f.mix)+'</b></span>':'')+'</div>'
    +'<table class="fp-tb" style="margin-bottom:8px"><tr><th>عدد المكعبات</th><th>تم كسرها</th><th>المتبقي</th><th>عدد المجموعات (عينات)</th></tr><tr><td><b>'+tot+'</b></td><td><b>'+brk+'</b></td><td><b>'+(tot-brk)+'</b></td><td>'+g.length+'</td></tr></table>'
    +'<div class="fp-sec">المتوسط لكل عمر</div><table class="fp-tb"><tr><th>العمر</th><th>العدد</th><th>تم كسره</th><th>المتبقي</th><th>تاريخ الكسر</th><th>المتوسط MPa</th><th>المقاومة المستهدفة MPa</th><th>المقارنة</th></tr>'+arows+'</table>'
    +'<div class="fp-note">المقاومة المستهدفة لكل عمر تُدخل من المواصفة المعتمدة للمشروع، ولا تحمل المنظومة أي رقم افتراضي. الحكم النهائي يعتمده مدير الجودة. علامة * تعني أن قراءة الجهاز تختلف عن المحسوبة من الحمل والمساحة، والرقمان محفوظان دون تعديل.</div>'
    +'<div class="fp-sec">المكعبات ونتائجها</div><table class="fp-tb"><tr><th>العينة</th><th>المكعب</th><th>العمر</th><th>الوزن</th><th>الكثافة kg/m³</th><th>الحمل kN</th><th>المقاومة MPa</th><th>قراءة الجهاز MPa</th><th>kg/cm²</th></tr>'+crow+'</table>'+qr
    +'<div style="break-inside:avoid;page-break-inside:avoid">'+FP.sig(['فني العينات','مدير الجودة (الاعتماد)'],2)+'</div>'+'</div>';
   var ph='<div class="fp-page" data-cc-skip="1"><div class="fp-tt">صور شاشة جهاز الكسر<small>Device screen photos</small></div>';
   if(photos.length){ph+='<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px">'+photos.sort(function(a,b){return(a.setCode||'').localeCompare(b.setCode||'')||(a.at||0)-(b.at||0)}).map(function(x){return '<div style="border:1px solid #94a3b8;border-radius:6px;padding:4px;break-inside:avoid"><img src="'+esc(PQ.imgSrc(x.data))+'" style="width:100%;height:230px;object-fit:contain;background:#f1f5f9"><div style="font-size:10.5px;margin-top:2px"><b>'+esc(x.setCode||'')+'</b>'+(x.cubeNo?' · المكعب '+esc(x.cubeNo):'')+' · '+esc(x.byName||'')+' · '+PQ.fmtDate(x.at)+' '+PQ.fmtTime(x.at)+'</div></div>'}).join('')+'</div>'}
   else ph+='<p style="text-align:center;color:#64748b;margin:30px 0">لم تُرفع صور شاشة الجهاز لهذه المجموعة بعد.</p>';
   ph+='<div class="fp-ft"><span>White Sea Mix</span><span>'+esc(p.code||p.disp||'')+'</span></div></div>';
   box.innerHTML='<div class="fp-tools no-print"><button class="p" onclick="wsmPrint()">طباعة / حفظ PDF</button><button id="sm-x" type="button">إغلاق</button><label class="lb"><input type="checkbox" id="sm-qrc" '+(qrOn?'checked':'')+'> إضافة QR للصفحة الحية (اختياري)</label></div>'
    +(qrOn?'<div class="fp-tools no-print"><span class="lb" style="color:#b91c1c">تنبيه: الرابط يفتح دون تسجيل دخول، وكل من يصله يرى الصفحة. أضفه فقط لمن تريد أن يرى الصبة.</span></div>':'')+pages+ph;
   window.__printParts=[PQ.today(),cl,'ملخص مجموعة المكعبات',p.code||p.disp||''];
   box.querySelector('#sm-x').onclick=function(){box.innerHTML='';root.style.display=''};
   box.querySelector('#sm-qrc').onchange=function(){if(this.checked&&!confirm('الرابط يفتح دون تسجيل دخول، وكل من يملكه يرى صفحة الصبة. هل تريد إضافة الـ QR؟')){this.checked=false;return}qrOn=this.checked;render()};
   [].forEach.call(box.querySelectorAll('[data-tg]'),function(i){i.onchange=function(){var a=i.dataset.tg,v=String(i.value||'').trim();try{localStorage.setItem(tgtKey(pid,a),v)}catch(e){};p['tgt'+a]=v;var o={};o['tgt'+a]=v;PQ.patchDoc(PQ.labPath()+'/pq_pours/'+pid,o).catch(function(){});render()}})}
  root.style.display='none';render();window.scrollTo(0,0)}}
function q(s){return root.querySelector(s)}
PQui.boot('جدول الكسر وإدخال النتيجة',function(m){me=m;PQ.settings().then(function(st){window.__st=st;return load()}).then(function(){draw();PQ.poll(function(){if(cur)return Promise.resolve();return load().then(draw)},40000)})});
})();
