/* Plant lab forms (SMC-PR-08-Fxx): structured entry for materials tests + printable delivery note (F24).
   Limits shown in the forms are the ones written on the plant's own paper forms; they are editable and can be saved as the plant default.
   Nothing else is preset. Works offline (pure client code, saves through PQ.createDoc which queues when offline). */
(function(){
var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
function num(v){var x=parseFloat(v);return isFinite(x)?x:null}
function r(x,d){return x==null||!isFinite(x)?'':(+x).toFixed(d==null?2:d)}
var CODE=function(n){return 'SMC-PR-08-F'+n};
/* ---------- form definitions ---------- */
var SIEVE_SAND=[['10','3/8"',100,100],['5','No.4',100,100],['2.36','No.8',65,100],['1.18','No.16',45,100],['0.600','No.30',25,80],['0.300','No.50',5,48],['0.150','No.100',null,null]];
var FORMS=[
 {id:'F04',n:'04',title:'تدرج الرمل',mat:'رمل',kind:'sieve',sieves:SIEVE_SAND,fm:true,per:'يومي'},
 {id:'F05',n:'05',title:'تدرج سن 1 (14 مم)',mat:'سن 1',kind:'sieve',sieves:[['20','3/4"',100,100],['14','',85,100],['10','3/8"',0,50],['5','No.4',0,10]],per:'يومي'},
 {id:'F06',n:'06',title:'تدرج سن 2 (20 مم)',mat:'سن 2',kind:'sieve',sieves:[['25','1"',100,100],['20','3/4"',85,100],['10','3/8"',0,25],['5','No.4',0,5]],per:'يومي'},
 {id:'F07',n:'07',title:'الكثافة الحجمية للرمل',mat:'رمل',kind:'bulk',per:'شهري'},
 {id:'F08',n:'08',title:'الكثافة الحجمية لسن 1',mat:'سن 1',kind:'bulk',per:'شهري'},
 {id:'F09',n:'09',title:'الكثافة الحجمية لسن 2',mat:'سن 2',kind:'bulk',per:'شهري'},
 {id:'F10',n:'10',title:'الكثافة النوعية والامتصاص للسن (ASTM C127، بالغمر)',mat:'سن 1',mats:['سن 1','سن 2'],kind:'sg',sgm:'c127',cols:['سن 1','سن 2'],per:'شهري'},
 {id:'F11',n:'11',title:'الكثافة النوعية والامتصاص للرمل (ASTM C128، بيكنومتر)',mat:'رمل',kind:'sg',sgm:'c128',cols:['عينة 1','عينة 2'],avg:true,per:'شهري'},
 {id:'F12',n:'12',title:'اختبارات المياه',mat:'مياه',kind:'rd',per:'شهري',rows:[['ph','pH','',7,null,'لا يقل عن'],['tds','TDS (ppm)','ppm',null,2000,'لا يزيد عن']]},
 {id:'F13',n:'13',title:'اختبارات الإضافات (كل توريد)',mat:'إضافات',kind:'rd',per:'كل توريد',adm:true,rows:[['sg','الكثافة النوعية (Hydrometer)','',null,null,'فرق عن قيمة المصنع لا يزيد عن'],['ph','pH','',null,null,'مقارنة بقيمة المصنع']],tol:0.02},
 {id:'F14',n:'14',title:'اختبار التهشيم ACV (سن 1+2)',mat:'سن 1',mats:['سن 1','سن 2'],kind:'calc',per:'شهري',
  inp:[['m1','وزن العينة قبل الاختبار M1 (جم)'],['m2','المحجوز على منخل 2.36 M2 (جم)'],['m3','المار من منخل 2.36 M3 (جم)']],
  out:[['acv','ACV %',function(v){return v.m1>0&&v.m3!=null?v.m3*100/v.m1:null},null,25,'لا يزيد عن']]},
 {id:'F22',n:'22',title:'العصوية والتفلطح (BS 812 Part 105)',mat:'سن 1',mats:['سن 1','سن 2'],kind:'calc',per:'شهري',
  inp:[['fl','Flakiness Index %'],['el','Elongation Index %']],
  out:[['fl','Flakiness %',function(v){return v.fl},null,25,'لا يزيد عن'],['el','Elongation %',function(v){return v.el},null,25,'لا يزيد عن']]},
 {id:'F15',n:'15',title:'نسبة الرطوبة (رمل + سن 1 + سن 2)',mat:'رمل',mats:['رمل','سن 1','سن 2'],kind:'moist',per:'يومي'},
 {id:'F19',n:'19',title:'اختبارات الأسمنت',mat:'أسمنت',kind:'cement',per:'شهري',
  ages:[['2','',null],['3','',18],['7','',27],['28','',null]]}
];
FORMS.forEach(function(f){f.no=CODE(f.n)});
function byId(id){for(var i=0;i<FORMS.length;i++)if(FORMS[i].id===id)return FORMS[i]}

/* ---------- limits: plant default (from the paper forms) with saved edits ---------- */
var savedLim=null;
function loadLimits(){return PQ.getDoc(PQ.labPath()+'/pq_meta/formlimits').then(function(d){try{savedLim=d&&d.json?JSON.parse(d.json):{}}catch(e){savedLim={}}return savedLim},function(){savedLim=PQ.jget('cc-pq-formlim',{});return savedLim})}
function limOf(f,key,def){var s=(savedLim&&savedLim[f.id]&&savedLim[f.id][key]);return s!==undefined?s:def}
function inp(k,v,extra,cls){return '<input class="tbl-in '+(cls||'')+'" data-k="'+k+'" value="'+esc(v==null?'':v)+'" '+(extra||'')+'>'}
function nin(k,v,ph,cls){return '<input class="tbl-in '+(cls||'')+'" data-k="'+k+'" type="number" step="any" inputmode="decimal" value="'+esc(v==null?'':v)+'" placeholder="'+esc(ph||'')+'">'}
function ro(k,ph,cls){return '<input class="tbl-in ro '+(cls||'')+'" data-c="'+k+'" readonly placeholder="'+esc(ph||'تلقائي')+'">'}
function lim(f,key,def,ph){var v=limOf(f,key,def);return '<input class="tbl-in lim-in" data-l="'+key+'" type="number" step="any" inputmode="decimal" value="'+esc(v==null?'':v)+'" placeholder="'+(ph||'—')+'">'}
function chipv(){return '<span class="pq-chip n" data-vd="1">—</span>'}
function th(a){return '<thead><tr>'+a.map(function(x){return '<th>'+x+'</th>'}).join('')+'</tr></thead>'}
function F(l,k,v,type){return '<div class="pq-f"><label>'+l+'</label><input data-k="'+k+'" '+(type?'type="'+type+'"':'')+' value="'+esc(v==null?'':v)+'"></div>'}

/* ---------- renderers (return HTML; values come from vals) ---------- */
function body(f,V,cfg){
 V=V||{};var h='';
 if(f.kind==='sieve'){
  h+='<table class="pq-tbl resp">'+th(['المنخل (مم)','No.','وزن محجوز تراكمي (جم)','% مار','حد أدنى','حد أقصى','الحكم'])+'<tbody>';
  f.sieves.forEach(function(s,i){var kk='s'+i;
   h+='<tr data-row="'+kk+'"><td data-h="المنخل (مم)"><input class="tbl-in ro" readonly value="'+s[0]+'"></td><td data-h="No."><input class="tbl-in ro" readonly value="'+esc(s[1])+'"></td><td data-h="وزن محجوز (جم)">'+nin('ret'+i,V['ret'+i])+'</td><td data-h="% مار">'+nin('pass'+i,V['pass'+i])+'</td><td class="lim" data-h="حد أدنى">'+lim(f,kk+':min',s[2])+'</td><td class="lim" data-h="حد أقصى">'+lim(f,kk+':max',s[3])+'</td><td data-h="الحكم">'+chipv()+'</td></tr>'});
  h+='</tbody></table><div class="pq-grid c4" style="margin-top:8px"><div class="pq-f"><label>وزن العينة قبل الغسيل (جم)</label>'+nin('wb',V.wb)+'</div><div class="pq-f"><label>وزن العينة بعد الغسيل (جم)</label>'+nin('wa',V.wa)+'</div><div class="pq-f"><label>المار من منخل 200 %</label>'+nin('p200',V.p200)+'</div>'+
   (f.fm?'<div class="pq-f"><label>معامل النعومة F.M (محسوب)</label>'+ro('fm')+'</div>':'<div class="pq-f"><label>معامل النعومة F.M</label>'+nin('fmm',V.fmm)+'</div>')+'</div><div class="pq-mut" style="font-size:11.5px;margin-top:4px">اكتب الوزن المحجوز التراكمي فيُحسب % المار تلقائيا (من وزن العينة قبل الغسيل)، أو اكتب % المار مباشرة إذا كان من شهادة معمل. الحدود قابلة للتعديل.</div>';
 }else if(f.kind==='bulk'){
  function blk(p,t){var o='<h3 class="fh">'+t+'</h3><table class="pq-tbl resp">'+th(['المحاولة','وزن القالب (جم)','وزن القالب + الركام (جم)','حجم القالب (سم³)','الكثافة (جم/سم³)'])+'<tbody>';
   for(var i=1;i<=3;i++)o+='<tr><td data-h="المحاولة"><input class="tbl-in ro" readonly value="'+i+'"></td><td data-h="وزن القالب">'+nin(p+'a'+i,V[p+'a'+i])+'</td><td data-h="القالب + الركام">'+nin(p+'b'+i,V[p+'b'+i])+'</td><td data-h="الحجم">'+nin(p+'v'+i,V[p+'v'+i])+'</td><td data-h="الكثافة">'+ro(p+'u'+i)+'</td></tr>';
   return o+'<tr><td colspan="4" style="text-align:left;font-weight:800">المتوسط (جم/سم³)</td><td data-h="المتوسط">'+ro(p+'avg')+'</td></tr></tbody></table>'}
  h+=blk('r','مدموك (Rodded)')+blk('l','غير مدموك (Loose)')+'<div class="pq-grid c4" style="margin-top:8px"><div class="pq-f"><label>الكثافة النوعية للمادة (طن/م³)</label>'+nin('sg',V.sg)+'</div><div class="pq-f"><label>Voids % مدموك</label>'+ro('vr')+'</div><div class="pq-f"><label>Voids % غير مدموك</label>'+ro('vl')+'</div></div>';
 }else if(f.kind==='sg'){
  var c128=f.sgm==='c128';
  h+=c128?'<div class="pq-chip y" style="white-space:normal;line-height:1.7;margin-bottom:8px">طريقة الرمل: البيكنومتر، حسب <bdi dir=\"ltr\">ASTM C128-15</bdi> (البند 10، معادلات <bdi dir=\"ltr\">1, 3, 5, 7</bdi>). نموذج المحطة الأصلي مكتوب عليه <bdi dir=\"ltr\">ASTM C127</bdi> و<bdi dir=\"ltr\">V1</bdi> حجم الوعاء ويستخدم معادلات الخشن (غمر)، وهذا لا يطابق C128، فالنموذج هنا صُحّح للبيكنومتر (المدخلات <bdi dir=\"ltr\">A, S, B, C</bdi>). ملحوظة: المتوسط في الخانة الأخيرة من النموذج الأصلي ليس من المواصفة.</div>':'<div class="pq-chip b" style="white-space:normal;line-height:1.7;margin-bottom:8px">طريقة الخشن: وزن مغمور، حسب <bdi dir=\"ltr\">ASTM C127-15</bdi> (البند 9، معادلات <bdi dir=\"ltr\">1, 2, 3, 5</bdi>). <bdi dir=\"ltr\">C</bdi> هو الوزن الظاهر للعينة المشبعة وهي مغمورة في الماء (متوافق مع ورقة المحطة، لكن النموذج الورقي مكتوب فيه <bdi dir=\"ltr\">V1</bdi> حجم الوعاء). إذا العينة فُصلت لأكثر من مقاس، متوسط المواصفة يُوزن بنسب المقاسات (غير مطبق هنا).</div>';
  h+='<table class="pq-tbl resp">'+th(['البند'].concat(f.cols).concat(['وحدة']))+'<tbody>';
  var inRows=c128?[['w','A: وزن العينة جاف بالفرن في الهواء','جم'],['m','S: وزن العينة SSD في الهواء (500±10 جم)','جم'],['b','B: وزن البيكنومتر مملوء بالماء حتى العلامة','جم'],['c','C: وزن البيكنومتر + العينة + الماء حتى العلامة','جم']]:[['w','A: وزن العينة جاف بالفرن في الهواء','جم/كجم'],['m','B: وزن العينة SSD في الهواء','جم/كجم'],['v1','C: الوزن الظاهر للعينة المشبعة في الماء (مغمورة)','جم/كجم']];
  var outRows=c128?[['od','الكثافة النسبية (OD) = <bdi dir="ltr">A/(B+S-C)</bdi>','' ],['ssd','الكثافة النسبية (SSD) = <bdi dir="ltr">S/(B+S-C)</bdi>',''],['app','الكثافة النسبية الظاهرية = <bdi dir="ltr">A/(B+A-C)</bdi>',''],['abs','الامتصاص % = <bdi dir="ltr">((S-A)/A) x 100</bdi>','%']]:[['od','الكثافة النسبية (OD) = <bdi dir="ltr">A/(B-C)</bdi>',''],['ssd','الكثافة النسبية (SSD) = <bdi dir="ltr">B/(B-C)</bdi>',''],['app','الكثافة النسبية الظاهرية = <bdi dir="ltr">A/(A-C)</bdi>',''],['abs','الامتصاص % = <bdi dir="ltr">((B-A)/A) x 100</bdi>','%']];
  inRows.forEach(function(rw){h+='<tr><td data-h="البند">'+rw[1]+'</td>'+f.cols.map(function(c,i){return '<td data-h="'+esc(c)+'">'+nin(rw[0]+i,V[rw[0]+i])+'</td>'}).join('')+'<td>'+rw[2]+'</td></tr>'});
  outRows.forEach(function(rw){h+='<tr><td data-h="البند">'+rw[1]+'</td>'+f.cols.map(function(c,i){return '<td data-h="'+esc(c)+'">'+ro(rw[0]+i)+'</td>'}).join('')+'<td>'+rw[2]+'</td></tr>'});
  h+='<tr><td colspan="'+(f.cols.length+2)+'" class="pq-mut" style="font-size:12px">التقرير حسب المواصفة: الكثافة النسبية لأقرب 0.01 والامتصاص لأقرب 0.1%.</td></tr>';
  if(f.avg)h+='<tr><td data-h="البند">المتوسط: كثافة ظاهرية / امتصاص</td><td data-h="كثافة">'+ro('appavg')+'</td><td data-h="امتصاص">'+ro('absavg')+'</td><td></td></tr>';
  h+='</tbody></table>';
 }else if(f.kind==='rd'){
  if(f.adm)h+='<div class="pq-grid c4" style="margin-bottom:8px">'+F('رقم التشغيلة','batch',V.batch)+F('الاسم التجاري','brand',V.brand)+F('النوع','atype',V.atype)+F('اللون','color',V.color)+F('تاريخ الاستلام','recv',V.recv,'date')+'</div>';
  else h+='<div class="pq-grid c4" style="margin-bottom:8px">'+F('اللون','color',V.color)+'</div>';
  h+='<table class="pq-tbl resp">'+th(['الاختبار','قراءة 1','قراءة 2','قراءة 3','المتوسط'].concat(f.adm?['قيمة المصنع']:[]).concat(['حد أدنى','حد أقصى','الحكم']))+'<tbody>';
  f.rows.forEach(function(rw){var k=rw[0];
   h+='<tr data-row="'+k+'"><td data-h="الاختبار">'+rw[1]+'</td>'+[1,2,3].map(function(i){return '<td data-h="قراءة '+i+'">'+nin(k+i,V[k+i])+'</td>'}).join('')+'<td data-h="المتوسط">'+ro(k+'avg')+'</td>'+(f.adm?'<td data-h="قيمة المصنع">'+nin(k+'mf',V[k+'mf'])+'</td>':'')+'<td class="lim" data-h="حد أدنى">'+lim(f,k+':min',rw[3])+'</td><td class="lim" data-h="حد أقصى">'+lim(f,k+':max',rw[4])+'</td><td data-h="الحكم">'+chipv()+'</td></tr>'});
  h+='</tbody></table>';
  if(f.adm)h+='<div class="pq-grid c4" style="margin-top:8px"><div class="pq-f"><label>فرق الكثافة المسموح عن قيمة المصنع</label><input class="tbl-in lim-in" data-l="tol" type="number" step="any" value="'+esc(limOf(f,'tol',f.tol))+'"></div></div><div class="pq-mut" style="font-size:11.5px">المواصفة المكتوبة في النموذج: B.S. 5075 و ASTM C 494. الـ pH مقارنة بقيمة المصنع بدون حد رقمي.</div>';
 }else if(f.kind==='calc'){
  h+='<div class="pq-grid c3">'+f.inp.map(function(x){return '<div class="pq-f"><label>'+x[1]+'</label>'+nin(x[0],V[x[0]])+'</div>'}).join('')+'</div><table class="pq-tbl resp" style="margin-top:8px">'+th(['البند','النتيجة','حد أدنى','حد أقصى','الحكم'])+'<tbody>';
  f.out.forEach(function(o){h+='<tr data-row="'+o[0]+'"><td data-h="البند">'+o[1]+'</td><td data-h="النتيجة">'+ro('o_'+o[0])+'</td><td class="lim" data-h="حد أدنى">'+lim(f,o[0]+':min',o[3])+'</td><td class="lim" data-h="حد أقصى">'+lim(f,o[0]+':max',o[4])+'</td><td data-h="الحكم">'+chipv()+'</td></tr>'});
  h+='</tbody></table>';
 }else if(f.kind==='moist'){
  var cols=['سن 1','سن 2','رمل'];
  h+='<table class="pq-tbl resp">'+th(['البند'].concat(cols))+'<tbody>';
  [['t','وزن الصينية (1) جم'],['w','وزن الصينية + عينة مبللة (2) جم'],['d','وزن الصينية + عينة جافة (3) جم']].forEach(function(rw){h+='<tr><td data-h="البند">'+rw[1]+'</td>'+cols.map(function(c,i){return '<td data-h="'+c+'">'+nin(rw[0]+i,V[rw[0]+i])+'</td>'}).join('')+'</tr>'});
  [['ws','وزن العينة المبللة (2-1)'],['ds','وزن العينة الجافة (3-1)'],['mc','المحتوى المائي % = (ويت - جاف) / جاف']].forEach(function(rw){h+='<tr><td data-h="البند">'+rw[1]+'</td>'+cols.map(function(c,i){return '<td data-h="'+c+'">'+ro(rw[0]+i)+'</td>'}).join('')+'</tr>'});
  h+='</tbody></table><div class="pq-mut" style="font-size:11.5px">لا يوجد حد في النموذج، فالنتيجة بدون حكم.</div>';
 }else if(f.kind==='cement'){
  h+='<div class="pq-grid c4" style="margin-bottom:8px">'+F('نوع الأسمنت','ctype',V.ctype)+'</div>';
  h+='<h3 class="fh">القوام القياسي</h3><table class="pq-tbl resp">'+th(['محاولة','ماء لكل 400 جم (جم)','قراءة المكبس (مم)','%'])+'<tbody>';
  for(var i=1;i<=3;i++)h+='<tr><td data-h="محاولة"><input class="tbl-in ro" readonly value="'+i+'"></td><td data-h="ماء">'+nin('cw'+i,V['cw'+i])+'</td><td data-h="المكبس">'+nin('cp'+i,V['cp'+i])+'</td><td data-h="%">'+ro('cpc'+i)+'</td></tr>';
  h+='</tbody></table><div class="pq-grid c4" style="margin-top:6px">'+'<div class="pq-f"><label>الماء الأمثل %</label>'+nin('opt',V.opt)+'</div></div>';
  h+='<h3 class="fh">زمن الشك</h3><table class="pq-tbl resp">'+th(['البند','النتيجة','حد أدنى','حد أقصى','الحكم'])+'<tbody>';
  h+='<tr data-row="init"><td data-h="البند">ابتدائي (دقيقة)</td><td data-h="النتيجة">'+nin('init',V.init)+'</td><td class="lim" data-h="حد أدنى">'+lim(f,'init:min',45)+'</td><td class="lim" data-h="حد أقصى">'+lim(f,'init:max',null)+'</td><td data-h="الحكم">'+chipv()+'</td></tr>';
  h+='<tr data-row="fin"><td data-h="البند">نهائي (ساعة)</td><td data-h="النتيجة">'+nin('fin',V.fin)+'</td><td class="lim" data-h="حد أدنى">'+lim(f,'fin:min',null)+'</td><td class="lim" data-h="حد أقصى">'+lim(f,'fin:max',10)+'</td><td data-h="الحكم">'+chipv()+'</td></tr></tbody></table>';
  h+='<h3 class="fh">مقاومة الضغط (مكعبات 7.07 سم)</h3><table class="pq-tbl resp">'+th(['العمر (يوم)','تاريخ الصب','تاريخ الاختبار','الوزن (جم)','الحمل (kN)','المقاومة (N/mm²)','حد أدنى','حد أقصى','الحكم'])+'<tbody>';
  f.ages.forEach(function(a,i){var k='a'+a[0];
   h+='<tr data-row="'+k+'"><td data-h="العمر"><input class="tbl-in ro" readonly value="'+a[0]+'"></td><td data-h="تاريخ الصب"><input class="tbl-in" type="date" data-k="'+k+'cd" value="'+esc(V[k+'cd']||'')+'"></td><td data-h="تاريخ الاختبار"><input class="tbl-in" type="date" data-k="'+k+'td" value="'+esc(V[k+'td']||'')+'"></td><td data-h="الوزن">'+nin(k+'wt',V[k+'wt'])+'</td><td data-h="الحمل">'+nin(k+'ld',V[k+'ld'])+'</td><td data-h="المقاومة">'+nin(k+'st',V[k+'st'],'لم يحن موعدها')+'</td><td class="lim" data-h="حد أدنى">'+lim(f,k+':min',a[2])+'</td><td class="lim" data-h="حد أقصى">'+lim(f,k+':max',null)+'</td><td data-h="الحكم">'+chipv()+'</td></tr>'});
  h+='</tbody></table><div class="pq-mut" style="font-size:11.5px">الحد 18 (3 أيام) و27 (7 أيام) N/mm² من نموذج المحطة. عمر 2 و28 يوم متاح لشهادات المعامل الخارجية، وخانته فارغة دون حد. اكتب الحمل فتُحسب المقاومة (مساحة 7.07×7.07 سم)، أو اكتب المقاومة مباشرة. الخانة الفارغة = لم يحن موعدها.</div>';
 }
 return h}

/* ---------- calculation + verdict (works on a container element) ---------- */
function gv(root,k){var e=root.querySelector('[data-k="'+k+'"]');return e?num(e.value):null}
function sc(root,k,val,d){var e=root.querySelector('[data-c="'+k+'"]');if(e)e.value=val==null?'':r(val,d==null?2:d)}
function gl(root,key){var e=root.querySelector('[data-l="'+key+'"]');return e?num(e.value):null}
function verdictRow(root,f,rowKey,val){var tr=root.querySelector('[data-row="'+rowKey+'"]');if(!tr)return null;
 var chip=tr.querySelector('[data-vd]'),mn=gl(root,rowKey+':min'),mx=gl(root,rowKey+':max'),res=null;
 if(val!=null&&(mn!=null||mx!=null))res=((mn!=null&&val<mn)||(mx!=null&&val>mx))?'خارج':'ضمن';
 if(chip){chip.textContent=res||(val==null?'—':'بدون حكم');chip.className='pq-chip '+(res==='خارج'?'r':(res==='ضمن'?'g':'n'))}
 return res}
function calc(root,f){var verdicts=[],summary='';
 if(f.kind==='sieve'){var tot=gv(root,'wb'),fmSum=0,fmN=0,fmNeed=0;
  f.sieves.forEach(function(s,i){var ret=gv(root,'ret'+i),pe=root.querySelector('[data-k="pass'+i+'"]');
   if(ret!=null&&tot>0&&pe&&!pe.dataset.man){pe.value=r(100-ret*100/tot,1)}
   var p=gv(root,'pass'+i);verdicts.push(verdictRow(root,f,'s'+i,p));
   if(f.fm&&+s[0]<=5){fmNeed++;if(p!=null){fmN++;fmSum+=100-p}}});
  if(f.fm){var fm=(fmNeed&&fmN===fmNeed)?fmSum/100:null;sc(root,'fm',fm,2);summary=fm!=null?'F.M '+r(fm,2):''}
  else{var m=gv(root,'fmm');summary=m!=null?'F.M '+r(m,2):''}
  [].forEach.call(root.querySelectorAll('[data-k^="pass"]'),function(e){if(!e.__w){e.__w=1;e.addEventListener('input',function(){e.dataset.man=e.value===''?'':'1'})}});
 }else if(f.kind==='bulk'){var avgs={};
  ['r','l'].forEach(function(p){var s=0,n=0;for(var i=1;i<=3;i++){var a=gv(root,p+'a'+i),b=gv(root,p+'b'+i),v=gv(root,p+'v'+i),u=(a!=null&&b!=null&&v>0)?(b-a)/v:null;sc(root,p+'u'+i,u,3);if(u!=null){s+=u;n++}}
   avgs[p]=n?s/n:null;sc(root,p+'avg',avgs[p],3)});
  var sg=gv(root,'sg');sc(root,'vr',(sg>0&&avgs.r!=null)?(sg-avgs.r)/sg*100:null,1);sc(root,'vl',(sg>0&&avgs.l!=null)?(sg-avgs.l)/sg*100:null,1);
  summary=avgs.r!=null?('مدموك '+r(avgs.r,3)+' جم/سم³'):'';
 }else if(f.kind==='sg'){var as=[],bs=[],c128=f.sgm==='c128';
  f.cols.forEach(function(c,i){var A=gv(root,'w'+i),S=gv(root,'m'+i),od=null,ssd=null,ap=null,ab=null;
   if(c128){var B=gv(root,'b'+i),C=gv(root,'c'+i);if(A!=null&&S!=null&&B!=null&&C!=null){var d=B+S-C;if(d>0){od=A/d;ssd=S/d}var d2=B+A-C;if(d2>0)ap=A/d2}}
   else{var Cw=gv(root,'v1'+i);if(A!=null&&S!=null&&Cw!=null){var e=S-Cw;if(e>0){od=A/e;ssd=S/e}var e2=A-Cw;if(e2>0)ap=A/e2}}
   if(A>0&&S!=null)ab=(S-A)/A*100;
   sc(root,'od'+i,od,2);sc(root,'ssd'+i,ssd,2);sc(root,'app'+i,ap,2);sc(root,'abs'+i,ab,1);
   if(ap!=null)as.push(ap);if(ab!=null)bs.push(ab)});
   if(f.avg){sc(root,'appavg',as.length?as.reduce(function(a,b){return a+b})/as.length:null,2);sc(root,'absavg',bs.length?bs.reduce(function(a,b){return a+b})/bs.length:null,1)}
  summary=bs.length?('امتصاص '+r(bs[0],1)+'%'):'';
 }else if(f.kind==='rd'){
  f.rows.forEach(function(rw){var k=rw[0],vals=[1,2,3].map(function(i){return gv(root,k+i)}).filter(function(x){return x!=null}),av=vals.length?vals.reduce(function(a,b){return a+b})/vals.length:null;
   sc(root,k+'avg',av,k==='sg'?3:2);var res;
   if(f.adm&&k==='sg'){var mf=gv(root,'sgmf'),tol=gl(root,'tol'),tr=root.querySelector('[data-row="sg"]'),chip=tr&&tr.querySelector('[data-vd]');res=null;if(av!=null&&mf!=null&&tol!=null)res=Math.abs(av-mf)>tol+1e-9?'خارج':'ضمن';if(chip){chip.textContent=res||(av==null?'—':'بدون حكم');chip.className='pq-chip '+(res==='خارج'?'r':(res==='ضمن'?'g':'n'))}}
   else res=verdictRow(root,f,k,av);
   verdicts.push(res);if(!summary&&av!=null)summary=rw[1].split(' ')[0]+' '+r(av,k==='sg'?3:2)});
  if(f.id==='F12'){var t=gv(root,'tds1');}
 }else if(f.kind==='calc'){var v={};f.inp.forEach(function(x){v[x[0]]=gv(root,x[0])});
  f.out.forEach(function(o){var val=o[2](v);sc(root,'o_'+o[0],val,2);verdicts.push(verdictRow(root,f,o[0],val));if(val!=null)summary+=(summary?' · ':'')+o[1]+' '+r(val,2)})
 }else if(f.kind==='moist'){
  for(var i=0;i<3;i++){var t=gv(root,'t'+i),w=gv(root,'w'+i),d=gv(root,'d'+i),ws=(t!=null&&w!=null)?w-t:null,ds=(t!=null&&d!=null)?d-t:null;sc(root,'ws'+i,ws,1);sc(root,'ds'+i,ds,1);var mc=(ws!=null&&ds>0)?(ws-ds)/ds*100:null;sc(root,'mc'+i,mc,2);if(mc!=null)summary+=(summary?' · ':'')+['سن 1','سن 2','رمل'][i]+' '+r(mc,2)+'%'}
 }else if(f.kind==='cement'){
  for(var j=1;j<=3;j++){var w=gv(root,'cw'+j),p=gv(root,'cp'+j);sc(root,'cpc'+j,w!=null?w/400*100:null,1)}
  verdicts.push(verdictRow(root,f,'init',gv(root,'init')));verdicts.push(verdictRow(root,f,'fin',gv(root,'fin')));
  f.ages.forEach(function(a){var k='a'+a[0],ld=gv(root,k+'ld'),stE=root.querySelector('[data-k="'+k+'st"]');
   if(ld!=null&&stE&&!stE.dataset.man)stE.value=r(ld*1000/(70.7*70.7),2);
   var st=gv(root,k+'st'),tr=root.querySelector('[data-row="'+k+'"]'),chip=tr.querySelector('[data-vd]'),mn=gl(root,k+':min'),mx=gl(root,k+':max');
   if(st==null){chip.textContent='لم يحن موعدها';chip.className='pq-chip y'}else{var res=null;if(mn!=null||mx!=null)res=((mn!=null&&st<mn)||(mx!=null&&st>mx))?'خارج':'ضمن';chip.textContent=res||'بدون حكم';chip.className='pq-chip '+(res==='خارج'?'r':(res==='ضمن'?'g':'n'));verdicts.push(res);summary+=(summary?' · ':'')+a[0]+'ي '+r(st,1)+' N/mm²'}});
  [].forEach.call(root.querySelectorAll('[data-k$="st"]'),function(e){if(!e.__w){e.__w=1;e.addEventListener('input',function(){e.dataset.man=e.value===''?'':'1'})}});
 }
 var v=verdicts.indexOf('خارج')>=0?'خارج':(verdicts.indexOf('ضمن')>=0?'ضمن':'');
 return{verdict:v,summary:summary}}

/* ---------- collect / print ---------- */
function collect(root){var V={};[].forEach.call(root.querySelectorAll('[data-k]'),function(e){if(e.value!=='')V[e.dataset.k]=e.value});return V}
function collectLim(root){var L={};[].forEach.call(root.querySelectorAll('[data-l]'),function(e){L[e.dataset.l]=e.value===''?null:num(e.value)});return L}
function saveDefaults(f,root){var L=collectLim(root);savedLim=savedLim||{};savedLim[f.id]=L;PQ.jset('cc-pq-formlim',savedLim);
 return PQ.createDoc(PQ.labPath()+'/pq_meta','formlimits',{json:JSON.stringify(savedLim)}).then(null,function(){return PQ.patchDoc(PQ.labPath()+'/pq_meta/formlimits',{json:JSON.stringify(savedLim)})})}
function brandHdr(code,title){var lg=(window.PQ_LOGO||'');var a=document.createElement('a');a.href=lg;
 return '<div style="display:flex;align-items:center;gap:12px;border-bottom:2px solid #1e3a8a;padding-bottom:6px;margin-bottom:8px">'+(lg?'<img src="'+a.href+'" style="height:44px">':'')+'<div style="flex:1"><div style="font:800 17px Cairo,Arial">'+esc(window.PQ_BRAND_EN||window.PQ_BRAND||'')+'</div><div style="font:700 15px Cairo,Arial">'+esc(title)+'</div></div>'+(code?'<div style="font:800 14px Arial;direction:ltr;border:2px solid #1e3a8a;padding:4px 10px;border-radius:6px">'+esc(code)+'</div>':'')+'</div>'}
/* التوقيعات الثابتة على النماذج: الفني + مدير المعمل + مدير الجودة (بلا خانات إضافية) */
function sigRec(slot){try{var em=(window.PQ&&PQ.email&&PQ.email())||'';return JSON.parse(localStorage.getItem('pq-fsig|'+em+'|'+slot)||'null')}catch(e){return null}}
function sigCell(slot,label){var g=sigRec(slot)||{};
 return '<div style="flex:1;border:1px solid #444;border-radius:5px;padding:4px 6px;min-height:54px">'
  +'<div style="font-size:11px;font-weight:700">'+esc(label)+'</div>'
  +'<div class="fps-im" style="height:34px;display:flex;align-items:flex-end;justify-content:center">'+(g.img?'<img src="'+esc(PQ.imgSrc(g.img))+'" alt="" style="width:80%;max-height:34px;object-fit:contain;object-position:bottom">':'')+'</div>'
  +'<div class="fps-ln" style="border-top:1px solid #444;font-size:9.5px;line-height:1.5;padding-top:2px">'+(g.byName?esc(g.byName)+(g.d?' · <span dir="ltr" style="unicode-bidi:isolate">'+esc(g.d)+'</span>':''):'الاسم: ........................')+'</div>'
  +'<button type="button" class="noprint" onclick="fpsign(this,\''+slot+'\')" style="margin-top:3px;font-size:9.5px;padding:2px 8px;border:1px solid #1e3a5f;background:#1e3a5f;color:#fff;border-radius:6px;cursor:pointer">وقّع</button></div>'}
/* لوحة توقيع مصغّرة تُركّب داخل نافذة الطباعة نفسها (نفس الأصل، تكتب في localStorage) */
function padScript(){
 var em=(window.PQ&&PQ.email&&PQ.email())||'',nm=(window.PQ&&PQ.me&&PQ.me()&&(PQ.me().name||''))||em;
 var d=(function(){var x=new Date(),p2=function(n){return('0'+n).slice(-2)};var hh=x.getHours(),ap=hh>=12?'م':'ص',h12=hh%12||12;
  return p2(x.getDate())+'/'+p2(x.getMonth()+1)+'/'+x.getFullYear()+' · '+p2(h12)+':'+p2(x.getMinutes())+' '+ap})();
 return '<script>(function(){var EM='+JSON.stringify(em)+',NM='+JSON.stringify(nm)+',DT='+JSON.stringify(d)+';'
 +'window.fpsign=function(btn,slot){var ov=document.createElement("div");'
 +'ov.style.cssText="position:fixed;inset:0;background:rgba(15,23,42,.55);z-index:99;display:flex;align-items:center;justify-content:center";'
 +'ov.innerHTML=\'<div style="background:#fff;border-radius:12px;padding:12px;width:min(520px,94vw)"><div style="font-weight:800;margin-bottom:6px">التوقيع</div><div style="border:1.5px dashed #94a3b8;border-radius:8px"><canvas id="fpc" style="width:100%;height:180px;touch-action:none;display:block"></canvas></div><div style="display:flex;gap:8px;margin-top:8px"><button id="fpk" style="flex:1;background:#1e3a5f;color:#fff;border:0;border-radius:8px;padding:10px;font-weight:700">تأكيد</button><button id="fpx" style="background:#f1f5f9;border:1px solid #cbd5e1;border-radius:8px;padding:10px">إلغاء</button></div></div>\';'
 +'document.body.appendChild(ov);var cv=ov.querySelector("#fpc"),ctx=cv.getContext("2d"),dr=false,drawn=false;'
 +'var r=cv.getBoundingClientRect(),dpr=window.devicePixelRatio||1;cv.width=r.width*dpr;cv.height=r.height*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.lineWidth=2.1;ctx.lineCap="round";ctx.strokeStyle="#0f172a";'
 +'function pos(e){var b=cv.getBoundingClientRect(),p=(e.touches&&e.touches[0])?e.touches[0]:e;return{x:p.clientX-b.left,y:p.clientY-b.top}}'
 +'function dn(e){e.preventDefault();dr=true;drawn=true;var q=pos(e);ctx.beginPath();ctx.moveTo(q.x,q.y)}'
 +'function mv(e){if(!dr)return;e.preventDefault();var q=pos(e);ctx.lineTo(q.x,q.y);ctx.stroke()}'
 +'cv.addEventListener("mousedown",dn);cv.addEventListener("mousemove",mv);window.addEventListener("mouseup",function(){dr=false});'
 +'cv.addEventListener("touchstart",dn,{passive:false});cv.addEventListener("touchmove",mv,{passive:false});cv.addEventListener("touchend",function(){dr=false});'
 +'ov.querySelector("#fpx").onclick=function(){ov.remove()};'
 +'ov.querySelector("#fpk").onclick=function(){if(!drawn){alert("وقّع أولا");return}var img=cv.toDataURL("image/png");'
 +'try{localStorage.setItem("pq-fsig|"+EM+"|"+slot,JSON.stringify({img:img,byName:NM,d:DT,at:Date.now()}))}catch(e){}'
 +'var box=btn.parentNode;var im=box.querySelector(".fps-im");if(im)im.innerHTML="<img src=\\""+img+"\\" style=\\"width:80%;max-height:34px;object-fit:contain;object-position:bottom\\">";'
 +'var ln=box.querySelector(".fps-ln");if(ln)ln.innerHTML=NM+" · "+DT;btn.style.display="none";ov.remove()};};})();<\/script>';
}
function sigBand(tech){return '<div style="display:flex;gap:10px;margin-top:16px">'+sigCell('tech',tech||'فني الموقع')+sigCell('plant','مدير المعمل')+sigCell('quality','مدير الجودة')+'</div>'}
var PCSS='<style>body{font-family:Cairo,Segoe UI,Arial,sans-serif;direction:rtl;margin:14mm;color:#000}table{width:100%;border-collapse:collapse;margin:6px 0;font-size:12px}th,td{border:1px solid #444;padding:4px 6px;text-align:center}th{background:#eee}input{border:0;background:none;font:inherit;text-align:center;width:100%;color:#000}.pq-f{display:inline-block;width:24%;vertical-align:top;margin:3px 0}.pq-f label{display:block;font-size:11px;font-weight:700}.pq-f input{border:1px solid #999;text-align:right;padding:3px}.pq-grid{display:block}.pq-chip{font-weight:800}.fh{font-size:13px;margin:10px 0 2px}.pq-mut{font-size:10px;color:#444}.lim-in{color:#444}.pb{margin-top:10px}@media print{.noprint{display:none}}.sig{display:flex;justify-content:space-between;margin-top:26px;font-size:12px}@page{size:A4;margin:10mm}</style>';
function prepClone(el){[].forEach.call(el.querySelectorAll('input'),function(i){i.setAttribute('value',i.value);if(i.type==='date'&&!i.value)i.setAttribute('type','text');i.setAttribute('readonly','')});[].forEach.call(el.querySelectorAll('select'),function(s){var o=s.options[s.selectedIndex];var sp=document.createElement('span');sp.textContent=o?o.text:'';s.parentNode.replaceChild(sp,s)});return el.innerHTML}
function openPrint(inner,code,title,nosig,client){var w=window.open('','_blank');if(!w){alert('المتصفح منع نافذة الطباعة. اسمح بالنوافذ المنبثقة.');return}
 w.document.write('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>'+esc(PQ.fname([code,client,title]))+'</title>'+PCSS+'</head><body>'+brandHdr(code,title)+inner+(nosig?'':sigBand('فني المعمل'))+'<p class="noprint"><button onclick="window.print()">طباعة</button></p>'+padScript()+'</body></html>');w.document.close();try{if(window.PQI)PQI.doc(w)}catch(e){}}

/* ---------- entry form UI ---------- */
function common(V,sources,mat){var opts=sources.filter(function(x){return x.mat===mat});
 return '<div class="pq-grid c4"><div class="pq-f"><label>المصدر / المورد</label><select data-k="source"><option value="">—</option>'+opts.map(function(x){return '<option'+(V.source===x.name?' selected':'')+'>'+esc(x.name)+'</option>'}).join('')+'</select></div>'+F('المقاس','size',V.size)+F('تاريخ العينة','sdate',V.sdate||PQ.today(),'date')+F('تاريخ الاختبار','tdate',V.tdate||PQ.today(),'date')+F('جُمعت بواسطة','coll',V.coll)+F('اختُبرت بواسطة','tby',V.tby)+F('رُوجعت بواسطة','chk',V.chk)+F('رقم الشهادة (إذا من معمل خارجي)','cert',V.cert)+F('المعمل (إذا خارجي)','extlab',V.extlab)+'<div class="pq-f" style="grid-column:1/-1"><label>ملاحظات</label><input data-k="note" value="'+esc(V.note||'')+'"></div></div>'}
function mount(box,fid,sources,onSave,me,initial){
 var f=byId(fid);initial=initial||{};var V=initial.V||{};var mat=initial.mat||f.mat;
 var h='<div class="pq-card form-card"><h2>'+esc(f.title)+'</h2><div id="fm-codebox" class="pq-grid c4" style="margin-bottom:8px"><div class="pq-f"><label>كود النموذج (اكتبه بنفسك)</label><input id="fm-code" dir="ltr" placeholder="اختياري" value="'+esc(initial.code||'')+'"></div></div>';
 if(f.mats)h+='<div class="pq-grid c4" style="margin-bottom:8px"><div class="pq-f"><label>المادة</label><select id="fm-mat">'+f.mats.map(function(m){return '<option'+(m===mat?' selected':'')+'>'+m+'</option>'}).join('')+'</select></div></div>';
 h+='<div id="fm-common">'+common(V,sources,mat)+'</div><div id="fm-body" style="margin-top:10px">'+body(f,V)+'</div>'+
  '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><span id="fm-vd" class="pq-chip n">—</span><button class="pq-btn" id="fm-save" style="max-width:220px">حفظ الاختبار</button><button class="pq-btn ghost" id="fm-print" type="button">طباعة / PDF</button><button class="pq-btn ghost" id="fm-defl" type="button">حفظ هذه الحدود كافتراضي للنموذج</button></div>'+
  '<div class="pq-note blue" style="margin-top:10px">الحدود (الخانات المتقطعة) مكتوبة مثل نموذج المحطة ويمكن تعديلها في أي وقت. إذا تركت خانة حد فارغة تُسجَّل النتيجة بدون حكم.</div></div>';
 box.innerHTML=h;
 function codeVal(){var e=box.querySelector('#fm-code');return e?e.value.trim():''}
 function refresh(){var res=calc(box,f);var vd=box.querySelector('#fm-vd');vd.textContent=res.verdict?('الحكم العام: '+res.verdict):'بدون حكم';vd.className='pq-chip '+(res.verdict==='خارج'?'r':(res.verdict==='ضمن'?'g':'n'));return res}
 box.addEventListener('input',refresh);refresh();
 var ms=box.querySelector('#fm-mat');if(ms)ms.onchange=function(){mat=ms.value;var cur=collect(box.querySelector('#fm-common'));box.querySelector('#fm-common').innerHTML=common(cur,sources,mat)};
 box.querySelector('#fm-print').onclick=function(){var c=box.querySelector('.form-card').cloneNode(true);var bt=c.querySelector('div[style*="flex-wrap"]');if(bt)bt.remove();var nt=c.querySelector('.pq-note');if(nt)nt.remove();var hd=c.querySelector('h2');if(hd)hd.remove();var cb=c.querySelector('#fm-codebox');if(cb)cb.remove();openPrint(prepClone(c),codeVal(),f.title)};
 box.querySelector('#fm-defl').onclick=function(){saveDefaults(f,box).then(function(){alert('حُفظت الحدود كافتراضي للنموذج: '+f.title)},function(){alert('حُفظت على الجهاز وستتزامن عند عودة الإنترنت.')})};
 box.querySelector('#fm-save').onclick=function(){var res=refresh(),vals=collect(box),L=collectLim(box);
  var rec={mat:mat,form:f.id,formNo:codeVal(),test:f.title,per:f.per||'',date:vals.tdate||PQ.today(),source:vals.source||'',result:res.summary||'—',verdict:res.verdict,v:JSON.stringify(vals),lim:JSON.stringify(L),cert:vals.cert||'',extlab:vals.extlab||'',note:vals.note||'',by:me.email,byName:me.name||me.email,at:Date.now()};
  if(!res.summary){alert('اكتب نتيجة واحدة على الأقل قبل الحفظ.');return}
  onSave(rec)}}
function printRecord(rec){var f=byId(rec.form);if(!f)return;var V={};try{V=JSON.parse(rec.v||'{}')}catch(e){}
 var d=document.createElement('div');d.innerHTML='<div>'+common(V,[{mat:rec.mat,name:V.source||''}],rec.mat)+'</div>'+body(f,V);
 try{var L=JSON.parse(rec.lim||'{}');[].forEach.call(d.querySelectorAll('[data-l]'),function(e){if(L[e.dataset.l]!=null)e.value=L[e.dataset.l];else e.value=''})}catch(e){}
 [].forEach.call(d.querySelectorAll('[data-k]'),function(e){if(V[e.dataset.k]!=null)e.value=V[e.dataset.k]});
 calc(d,f);openPrint(prepClone(d),rec.formNo||'',f.title+(rec.mat?' — '+rec.mat:''))}

/* ---------- F24 delivery note (printable, from a truck) ---------- */
function deliveryNote(pour,t,trucks){pour=pour||{};var fl=pour.f||{};t=t||{};
 var prev=0;(trucks||[]).forEach(function(x){if(+x.no<+t.no&&!x.rejected)prev+=num(x.qty)||0});var q=num(t.qty)||0;
 var no=(pour.disp||'')+'-'+t.no;
 function row(a,b){return '<tr><th style="width:22%">'+a+'</th><td style="text-align:right">'+esc(b==null?'':b)+'</td></tr>'}
 function ed(){return '<td contenteditable="true" style="min-width:60px"></td>'}
 var h='<table>'+row('رقم الاذن',no)+row('التاريخ',pour.date||PQ.today())+row('العميل',fl.client)+row('المشروع / الموقع',fl.project)+row('كود / نوع الخلطة',fl.mix)+row('مقاومة الضغط المطلوبة (MPa)',fl.spec28)+row('نوع الأسمنت ومحتواه (كجم/م³)',(fl.cement||'')+(fl.cementContent?' / '+fl.cementContent:''))+row('الهبوط عند الوصول (مم)',(t.slump==null||t.slump==='')?((fl.sMin||fl.sMax)?('المدى: '+(fl.sMin||'—')+' إلى '+(fl.sMax||'—')+' مم'):''):(t.slump+((fl.sMin||fl.sMax)?(' — المدى: '+(fl.sMin||'—')+' إلى '+(fl.sMax||'—')+' مم'):'')))+row('عدد المكعبات التي أخذها الموقع',(t.cubesTaken==null?'':t.cubesTaken))+'</table>';
 h+='<h3 class="fh">تركيب المتر المكعب (يكتب يدويا او على الشاشة قبل الطباعة)</h3><table><tr><th>الأسمنت ونوعه (كجم)</th><th>المياه (كجم)</th><th>الرمل (كجم)</th><th>سن 1 (كجم)</th><th>سن 2 (كجم)</th><th>الإضافات 1</th><th>الإضافات 2</th></tr><tr>'+ed()+ed()+ed()+ed()+ed()+ed()+ed()+'</tr></table>';
 h+='<table>'+row('طريقة الصب',t.castMethod)+row('اسم السائق',t.driver)+row('رقم السيارة',t.plate)+row('حمولة الخلاطة (م³)',t.qty)+row('وقت الخروج من المحطة',t.load)+row('وقت الوصول',t.arr)+row('نهاية الصب',t.fin)+row('الكمية السابقة (م³)',prev?r(prev,1):'0')+row('الكمية الاجمالية (م³)',r(prev+q,1))+row('مشغل المضخة',t.pumpOp)+'</table>';
 h+='<p style="font-size:11px">لا يسمح بأي تغيير في تصميم الخلطة الخرسانية وبخاصة إضافة الماء. تعتمد النتيجة النهائية على طريقة الصب والدمك والمعالجة. يتم تفريغ الحمولة في مدة أقصاها 4 دقائق/م³.</p>'+sigBand('فني الموقع')+'';
 openPrint(h,no,'اذن تسليم خرسانة',true,fl.client)}

window.PQForms={FORMS:FORMS,byId:byId,mount:mount,loadLimits:loadLimits,printRecord:printRecord,deliveryNote:deliveryNote,code:CODE,_calc:calc,_body:body};
})();
