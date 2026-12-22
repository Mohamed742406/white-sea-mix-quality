/* Daily work-distribution schedule (approved mockups sched_p1-3): quality distributes 1-10+ techs per pour,
   copy yesterday, join requests with approval, move techs, full audit log. Technician: my day + join. */
(function(){
var root=document.getElementById('pq-root');
var me=null,date=PQ.today(),sched=null,pours=[],techs=[],joins=[],ST=null;
function esc(s){return PQ.esc(s)}
function load(){return Promise.all([PQ.getDoc(PQ.labPath()+'/pq_sched/'+date),PQ.listColl(PQ.labPath()+'/pq_pours',500),PQ.query('station_users',[{f:'lab',v:PQ.lab()}],null,100).catch(function(){return[]}),PQ.listColl(PQ.labPath()+'/pq_join',200),stationDoc()]).then(function(r){
 sched=r[0]||{entries:[],log:[]};pours=r[1];techs=r[2].filter(function(u){return u.role==='technician'&&u.active!==false});
 joins=r[3].filter(function(j){return j.status==='pending'});ST=r[4]})}
/* خلطات المحطة المسجلة (نفس مصدر صفحة «الخلطات والمعدلات»)، عشان اختيار الخلطة يبقى من القائمة مش كتابة حرة */
function stationDoc(){var loc=null;try{loc=window.CCSt?CCSt.load():null}catch(e){loc=null}
 if(loc&&(loc.grades||[]).length)return Promise.resolve({materials:loc.materials||[],grades:loc.grades||[]});
 /* مش متسجلة على الجهاز ده: النسخة المتزامنة من السحابة، وبعدها لقطة المحطة */
 return PQ.stationCloud().then(function(c){if(c&&(c.grades||[]).length)return c;
  return PQ.getDoc(PQ.labPath()+'/pq_meta/station').then(function(d){if(!d||!d.json)return {materials:[],grades:[]};
   try{var j=JSON.parse(d.json);return {materials:j.materials||[],grades:j.grades||[]}}catch(e){return {materials:[],grades:[]}}},function(){return {materials:[],grades:[]}})})}
function gradesList(){return ((ST&&ST.grades)||[]).filter(function(g){return String(g.code||'').trim()})}
function gradeByCode(c){c=String(c||'').trim();if(!c)return null;return gradesList().filter(function(g){return String(g.code||'').trim()===c})[0]||null}
function gradeById(id){if(!id)return null;return gradesList().filter(function(g){return g.id===id})[0]||null}
function gradeRates(g){var out=[];((ST&&ST.materials)||[]).forEach(function(m){var r=parseFloat(((g&&g.rates)||{})[m.id]);if(isFinite(r)&&r!==0)out.push({name:m.name||'',unit:m.unit||'',rate:r})});return out}
/* الصبة اللي الجدول بيشاور عليها: المعرّف المحفوظ أولا، وبعده مطابقة نصية لو مطابقة واحدة بس (دفاعي) */
function pourOf(e){if(!e)return null;
 if(e.pid){var byId=pours.filter(function(x){return x._id===e.pid})[0];if(byId)return byId}
 var m=pours.filter(function(x){return x.disp===e.disp&&(!x.date||x.date===date)});
 if(m.length===1)return m[0];
 return null}
/* ترحيل دفاعي: بياخد المعرّف بس لو فيه مطابقة واحدة، ومبيكسرش أي صف قديم */
function migratePids(){var changed=false;(sched.entries||[]).forEach(function(e){if(!e||e.pid)return;
 var m=pours.filter(function(x){return x.disp===e.disp&&(!x.date||x.date===date)});if(m.length===1){e.pid=m[0]._id;changed=true}});
 return changed?save('ربط صبات الجدول بمعرّف الصبة (ترحيل تلقائي)'):Promise.resolve()}
function save(logText){sched._logDirty=undefined;if(logText)sched.log=(sched.log||[]).concat([{at:Date.now(),by:me.email,byName:me.name||me.email,text:logText}]);
 var o={entries:sched.entries||[],log:(sched.log||[]).slice(-80),date:date};return PQ.patchDoc(PQ.labPath()+'/pq_sched/'+date,o).catch(function(){return PQ.createDoc(PQ.labPath()+'/pq_sched',date,o)})}
function codeOf(e){if(e.code)return e.code;var l=pours.filter(function(p){return p.disp===e.disp})[0];return(l&&l.code)||''}
function codeChip(e){var c=codeOf(e);return c?'<br><span class="pq-chip b" dir="ltr" style="margin-top:3px">'+esc(c)+'</span>':''}
function planBits(e){var a=[];if(e.mix)a.push('خلطة '+e.mix);if(e.strength)a.push('جهد '+e.strength+' MPa');if(e.qty)a.push(e.qty+' م³');if(e.method)a.push(e.method);if(e.techOrder)a.push('ترتيب الفني '+e.techOrder);return a}
function planLine(e){var a=planBits(e);var ph=String((e&&e.phone)||'').trim();if(ph)a.push('ت: '+ph);return a.length?'<div class="pq-plan">'+a.map(function(x){return '<span><bdi>'+esc(x)+'</bdi></span>'}).join('<i class="pq-plan-s">·</i>')+'</div>':''}
function siteRange(ents){var cs=ents.map(codeOf).filter(Boolean);if(!cs.length)return '';return ' <span class="pq-chip b" dir="ltr" title="الأكواد المخصصة للموقع اليوم">'+esc(cs.length===1?cs[0]:cs[0]+' → '+cs[cs.length-1])+'</span>'}
function genDay(){if(!navigator.onLine)return alert('توليد الأكواد يحتاج اتصال بالإنترنت.');var sites=[];(sched.entries||[]).forEach(function(e){if(sites.indexOf(e.site)<0)sites.push(e.site)});
 var list=[];sites.forEach(function(s){entriesOf(s).forEach(function(e){if(!codeOf(e))list.push(e)})});
 if(!list.length)return alert('كل صبات اليوم لها أكواد.');
 var chain=Promise.resolve(),n=0;list.forEach(function(e){chain=chain.then(function(){var p=pours.filter(function(x){return x.disp===e.disp})[0];if(!p)return;return PQ.ensurePourCode(p._id,p).then(function(){e.code=p.code;n++})})});
 chain.then(function(){return save('ولّد أكواد اليوم ('+n+' صبة)')}).then(function(){load().then(draw)},function(er){alert('فشل التوليد: '+(er&&er.message||er))})}
function entriesOf(site){return(sched.entries||[]).filter(function(e){return e.site===site}).sort(function(a,b){return(a.time||'').localeCompare(b.time||'')})}
function techStatus(em){var busy=(sched.entries||[]).filter(function(e){return(e.techs||[]).indexOf(em)>=0})[0];return busy}
function draw(){var mgr=me.role==='manager'||me.role==='quality';
 var sites=[];(sched.entries||[]).forEach(function(e){if(sites.indexOf(e.site)<0)sites.push(e.site)});
 var dayName=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'][new Date(date+'T12:00:00').getDay()];
 var h='<div class="pq-card" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:space-between"><div style="display:flex;gap:6px;align-items:center"><button class="pq-btn ghost sm" id="pq-prev">◀</button><b style="font-size:15px">'+dayName+' · '+date+'</b><button class="pq-btn ghost sm" id="pq-next">▶</button></div>';
 if(mgr)h+='<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="pq-btn sm" id="pq-copy">نسخ جدول أمس</button><button class="pq-btn sm" id="pq-gen">توليد أكواد اليوم</button><button class="pq-btn sm" id="pq-addplan">+ إضافة صبة مخططة</button><button class="pq-btn ghost sm" id="pq-print">طباعة الجدول</button><button class="pq-btn sm" id="pq-printprog">طباعة برنامج اليوم</button><button class="pq-btn ghost sm" id="pq-copyprog">نسخ البرنامج كنص</button><button class="pq-btn ghost sm" id="pq-exp">تصدير</button><button class="pq-btn ghost sm" id="pq-imp">استيراد</button><input type="file" id="pq-impf" accept=".json" style="display:none"></div>';
 h+='</div>';
 var side='';
 if(mgr){
  side='<div><div class="pq-card"><h3>الفنيين اليوم ('+techs.length+')</h3>'+(techs.map(function(t){var b=techStatus(t._id);var st=t.leave?['إجازة','r']:(b?['مشغول - '+b.disp,'o']:['متاح','g']);
   return '<div style="display:flex;justify-content:space-between;align-items:center;padding:5px 0;border-bottom:1px solid var(--pq-line)"><span style="font-size:12.5px;font-weight:700">'+esc(t.name||t._id)+'</span><span class="pq-chip '+st[1]+'">'+st[0]+'</span></div>'}).join('')||'<p class="pq-mut">لا فنيين.</p>')+'<div class="pq-mut" style="margin-top:6px">'+(window.PQRO&&PQRO.on()?'الفنيون المسندون للصبات':'اسحب الفني إلى الصبة، أو اضغط + فني')+'</div></div>';
  side+='<div class="pq-card"><h3>ملخص اليوم</h3>'+[['صبات مخططة',(sched.entries||[]).length],['جارية الآن',(sched.entries||[]).filter(function(e){var l=pours.filter(function(p){return p.disp===e.disp})[0];return l&&l.status==='open'}).length],['فنيين مسندين',(sched.entries||[]).reduce(function(s2,e){return s2+(e.techs||[]).length},0)],['صبات بدون فني',(sched.entries||[]).filter(function(e){return!(e.techs||[]).length}).length],['طلبات انضمام',joins.length]].map(function(x){return '<div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid var(--pq-line)"><span class="pq-mut">'+x[0]+'</span><b>'+x[1]+'</b></div>'}).join('')+'<div class="pq-mut" style="margin-top:6px">التعديل: مدير الجودة ومدير المحطة</div></div></div>';
  if(joins.length)h+='<div class="pq-card"><h3>طلبات الانضمام</h3>'+joins.map(function(j){return '<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid var(--pq-line)"><span>'+esc(j.byName||j.by)+' يطلب الانضمام إلى <b>'+esc(j.disp)+'</b></span><span><button class="pq-btn gr sm" data-okj="'+j._id+'">قبول</button> <button class="pq-btn rd sm" data-noj="'+j._id+'">رفض</button></span></div>'}).join('')+'</div>';
 }
 if(!sites.length)h+='<div class="pq-card"><p class="pq-mut">لا توجد صبات في جدول اليوم.'+(mgr&&!(window.PQRO&&PQRO.on())?' اضغط "+ إضافة صبة مخططة" أو "نسخ جدول أمس".':'')+'</p></div>';
 var mainStart=h.length;
 sites.forEach(function(site){var ents=entriesOf(site);
  var hasLive=ents.some(function(e){var l=pours.filter(function(p){return p.disp===e.disp})[0];return l&&l.status==='open'});
  h+='<div class="pq-card pq-sitecard'+(hasLive?' live':'')+'"><h2>الموقع: '+esc(site)+' <span class="pq-chip n">'+ents.length+' صبة</span>'+siteRange(ents)+'</h2><div class="pq-tw"><table class="pq-tbl"><thead><tr><th>الصبة</th><th>العميل</th><th>العنصر</th><th>الوقت</th><th>الحالة</th><th>الفنيين المسندين</th>'+(mgr?'<th class="no-print">إجراءات</th>':'')+'</tr></thead><tbody>';
  h+=ents.map(function(e,i){var gi=(sched.entries||[]).indexOf(e);var live=pours.filter(function(p){return p.disp===e.disp})[0];
   var lp=pourOf(e);
   return '<tr><td>'+(lp?'<a href="pq-pour.html?id='+lp._id+'" style="text-decoration:none;color:inherit;border-bottom:1px dashed var(--pq-navy)"><b>'+esc(e.disp)+'</b></a>':'<b>'+esc(e.disp)+'</b>')+codeChip(e)+'</td><td>'+esc((live&&live.f&&live.f.client)||e.client||'')+'</td><td>'+esc(e.element||'')+planLine(e)+'</td><td>'+esc(e.time||'')+'</td><td>'+(live&&live.status==='open'?'<span class="pq-chip g">جارية</span>':'<span class="pq-chip n">مخططة</span>')+'</td><td>'+((e.techs||[]).length?(e.techs||[]).map(function(t){return '<span class="pq-chip b">'+esc((e.techNames||{})[t]||t.split('@')[0])+'</span>'}).join(''):'<span style="color:var(--pq-red);font-weight:800">لا يوجد فني مسند</span>')+'</td>'+(mgr?'<td class="no-print"><div class="pq-acts">'+(lp?'<a class="pq-btn sm" href="pq-pour.html?id='+lp._id+'" style="text-decoration:none">فتح الصبة</a>':'')+'<button class="pq-addchip" data-assign="'+gi+'">+ فني</button><button class="pq-btn ghost sm" data-edit="'+gi+'">تعديل</button><button class="pq-btn rd sm" data-del="'+gi+'">حذف</button></div></td>':'')+'</tr>'}).join('');
  h+='</tbody></table></div></div>'});
 if(mgr){h+='<div class="pq-card"><h3>سجل التعديلات</h3>'+((sched.log||[]).slice().reverse().slice(0,20).map(function(l){return '<div class="pq-mut" style="padding:3px 0">'+PQ.fmtTime(l.at)+' — '+esc(l.byName||l.by)+': '+esc(l.text)+'</div>'}).join('')||'<p class="pq-mut">لا تعديلات بعد.</p>')+'</div>';
  h+='<div class="pq-mut">التعديل: مدير الجودة ومدير المحطة. يوزّع الفنيين مدير الجودة، ويعدل مدير المحطة، ويظهر للفني إشعار عند أي تعديل.</div>'}
 else{ /* technician: my day */
  var mine=(sched.entries||[]).filter(function(e){return(e.techs||[]).indexOf(me.email)>=0});
  h+='<div class="pq-card"><h2>جدولي اليوم</h2>'+(mine.map(function(e){var live=pours.filter(function(p){return p.disp===e.disp})[0];
   return '<div class="pq-rowcard"><div style="display:flex;justify-content:space-between"><b>الصبة '+esc(e.disp)+'</b>'+codeChip(e)+'<span class="pq-chip '+(live&&live.status==='open'?'g':'n')+'">'+(live&&live.status==='open'?'جارية':'مخططة')+'</span></div><div class="pq-mut" style="margin:4px 0">الموقع '+esc(e.site)+((live&&live.f&&live.f.client)?' · العميل '+esc(live.f.client):'')+' · '+esc(e.element||'')+' · '+esc(e.time||'')+'</div>'+(planBits(e).length?'<div class="pq-mut">'+esc(planBits(e).join(' · '))+'</div>':'')+(live?'<a class="pq-btn sm" href="pq-pour.html?id='+live._id+'">فتح الصبة وتسجيل خلاطة</a>':'<span class="pq-mut">الصبة لم تفتح بعد</span>')+'</div>'}).join('')||'<p class="pq-mut">لا تكليفات لك اليوم.</p>')+'</div>';
  var running=pours.filter(function(p){return p.status==='open'&&PQ.inSites(p.site)&&!((p.techs||[]).indexOf(me.email)>=0)});
  if(running.length)h+='<div class="pq-card"><h2>صبات جارية في موقعي</h2>'+running.map(function(p){var asked=joins.concat().filter(function(j){return j.pid===p._id&&j.by===me.email})[0];
   return '<div class="pq-rowcard"><div style="display:flex;justify-content:space-between;align-items:center"><span><b>'+esc(p.disp)+'</b> · '+esc(p.site)+' <span class="pq-chip o">'+(p.techs||[]).length+' فنيين</span></span>'+(asked?'<span class="pq-chip y">طلبك قيد المراجعة</span>':'<button class="pq-btn ghost sm" data-join="'+p._id+'" data-disp="'+esc(p.disp)+'">طلب انضمام</button>')+'</div><div class="pq-mut">الانضمام بموافقة مدير الجودة</div></div>'}).join('')+'</div>'}
 if(mgr&&side)h=h.slice(0,mainStart)+'<div class="pq-grid rsp r21" style="align-items:start"><div>'+h.slice(mainStart)+'</div>'+side+'</div>';
 root.innerHTML=h;wire()}
/* برنامج اليوم: نسخة نظيفة للطباعة A4 (من غير لوحة الفنيين والسجل)، ونسخة نصية للواتساب */
function progRows(){var list=(sched.entries||[]).slice().sort(function(a,b){return String(a.time||'99').localeCompare(String(b.time||'99'))});
 return list.map(function(e){var lp=pourOf(e);var g=(e.mixId&&gradeById(e.mixId))||gradeByCode(e.mix);
  return {time:e.time||'',disp:e.disp,site:e.site,element:e.element||'',mix:e.mix||'',mixDesc:(g&&g.desc)||'',
   strength:e.strength||'',qty:e.qty||'',method:e.method||'',op:e.operation||'',notes:e.notes||'',client:(lp&&lp.f&&lp.f.client)||e.client||'',
   phone:e.phone||(lp&&lp.phone)||'',techs:(e.techs||[]).map(function(t){return (e.techNames||{})[t]||t.split('@')[0]}),
   status:(lp&&lp.status)||'planned'}})}
function progSites(){var out=[],seen={};progRows().forEach(function(r){if(!seen[r.site]){seen[r.site]=1;out.push(r.site)}});return out}
var EL_EN={'قواعد':'Foundations','سقف':'Slab','بلاطات':'Hollow blocks','أعمدة':'Columns','أرضيات':'Floor slab','حوائط':'Walls','سلالم':'Stairs','مسلحة':'Reinforced','لبشة':'Raft','ميدة':'Beam','ميدات':'Beams'};
var MTH_EN={'مضخة':'Pump','مزراب':'Chute'};
var AR_DAY=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'],EN_DAY=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
function dayBi(d){var x=new Date(String(d)+'T00:00:00');if(isNaN(x.getTime()))return['',''];return[AR_DAY[x.getDay()],EN_DAY[x.getDay()]]}
function elBi(v,plain){var t=String(v==null?'':v).trim();if(!t)return'—';var e=EL_EN[t];if(!e)return esc(t);return plain?(esc(t)+' ('+e+')'):(esc(t)+'<span class="en">'+e+'</span>')}
function mthBi(v,plain){var t=String(v==null?'':v).trim();if(!t)return'—';var e=MTH_EN[t];if(!e)return esc(t);return plain?(esc(t)+' / '+e):(esc(t)+'<span class="en">'+e+'</span>')}
var PROG_CSS=['@page{size:A4 landscape;margin:7mm}',
'#pq-progsheet{width:100%;background:#fff;color:#111;direction:rtl;font-family:Cairo,"Noto Sans Arabic",system-ui,sans-serif;box-sizing:border-box}',
'#pq-progsheet *{box-sizing:border-box}',
'#pq-progsheet .frame{border:1.6pt solid #14395c;padding:3.5mm 4.5mm}',
'#pq-progsheet .top{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:1.6pt solid #14395c;padding-bottom:2mm;gap:4mm}',
'#pq-progsheet .brand{font-size:13pt;font-weight:800;color:#14395c;white-space:nowrap}',
'#pq-progsheet .brand small{display:block;font-size:6.8pt;font-weight:600;color:#4a6b85;margin-top:.4mm}',
'#pq-progsheet .ttl{flex:1;text-align:center}',
'#pq-progsheet .ttl h1{font-size:14pt;margin:0;font-weight:800;color:#14395c}',
'#pq-progsheet .ttl .en{display:block;font-size:8pt;font-weight:700;letter-spacing:.6px;color:#3d5b74;margin-top:.3mm}',
'#pq-progsheet .meta{font-size:7.4pt;line-height:1.45;text-align:left;color:#22445c;min-width:44mm;flex:0 0 auto}',
'#pq-progsheet .meta div{white-space:nowrap}',
'#pq-progsheet .meta .en{display:block;font-size:6.8pt;color:#4a6b85}',
'#pq-progsheet table{width:100%;border-collapse:collapse;table-layout:fixed;margin-top:2.5mm}',
'#pq-progsheet th,#pq-progsheet td{border:.6pt solid #6b7c8c;padding:1.1mm .7mm;font-size:7.8pt;text-align:center;vertical-align:middle;line-height:1.22}',
'#pq-progsheet th{background:#dfe8f1;color:#14395c;font-weight:800;font-size:7.6pt}',
'#pq-progsheet th .en{display:block;font-size:6.2pt;font-weight:700;color:#3d5b74;margin-top:.4mm;letter-spacing:.2px}',
'#pq-progsheet td .en{display:block;font-size:6.2pt;color:#4a6b85}',
'#pq-progsheet td.r{text-align:right;padding-right:1.4mm}',
'#pq-progsheet tbody td{height:8.2mm;background:#fff}','#pq-progsheet tr.blank td{height:8.2mm}',
'#pq-progsheet tfoot td{background:#eef3f8;font-weight:800;font-size:8pt}',
'#pq-progsheet tfoot td .en{display:inline;font-size:6.4pt;font-weight:700;color:#3d5b74;margin-inline-start:1mm}',
'#pq-progsheet .note{margin-top:1.4mm;font-size:6.4pt;color:#5a7184;line-height:1.4}',
'#pq-progsheet .foot{display:flex;justify-content:space-between;margin-top:3.5mm;font-size:7.4pt;color:#33475b}',
'#pq-progsheet .sig{border-top:.6pt dotted #6b7c8c;padding-top:.8mm;width:72mm;text-align:center}',
'#pq-progsheet .foot{break-inside:avoid;page-break-inside:avoid}',
'#pq-progsheet .frame.compact tbody td{height:auto;padding:.55mm .5mm;font-size:7pt;line-height:1.14}',
'#pq-progsheet .frame.compact td .en{font-size:5.6pt}',
'#pq-progsheet .frame.compact th{padding:.6mm .45mm;font-size:6.8pt}',
'#pq-progsheet .frame.compact th .en{font-size:5.6pt}',
'#pq-progsheet .frame.compact table{margin-top:1.8mm}',
'#pq-progsheet .sig .en{display:block;font-size:6.2pt;color:#5a7184}',
'@media print{#pq-progsheet{width:auto;margin:0;padding:0;box-shadow:none;min-height:0}}'].join('');

/* برنامج الصب: النسخة العربية بس هي المعتمدة دلوقتي. النسخة الثنائية (عربي+إنجليزي) محفوظة في فرع bilingual-print — رجّع PROG_BI=true لتفعيلها. */
var PROG_BI=false;
function buildProgHtml(){
 var rows=progRows();
 if(!rows.length)return '<div style="padding:10mm;text-align:center;font-weight:700">لا صبات مخططة في '+esc(date)+'<div style="font-size:10pt;color:#555;margin-top:2mm">No planned pours on '+esc(date)+'</div></div>';
 var dn=dayBi(date),tot=0;rows.forEach(function(r){var q=parseFloat(r.qty);if(isFinite(q))tot+=q});tot=Math.round(tot*100)/100;
 var cols=[['م','#','2.5'],['الوقت','Time','5.5'],['رقم الصبة','Pour No.','6.5'],['العميل','Client','10.5'],['العملية','Operation','7.5'],['الموقع','Site','9.5'],['العنصر','Element','6.5'],['نوع الخلطة','Mix','11.5'],['الجهد','MPa','5','الجهد MPa'],['الكمية','m³','5','الكمية م³'],['طريقة الصب','Method','6'],['رقم التواصل','Phone','9'],['الفنيين','Technicians','6'],['ملاحظات','Notes','9']];
 var busy=rows.length>12,BI=PROG_BI;
 var h='<div class="frame'+(busy?' compact':'')+'"><div class="top">'
  +'<div class="brand">White Sea Mix<small>قسم الإنتاج والتشغيل'+(BI?' · Production &amp; Operations':'')+'</small></div>'
  +'<div class="ttl"><h1>برنامج الصب اليومي'+(BI?'<span class="en">DAILY POUR PROGRAM</span>':'')+'</h1></div>'
  +'<div class="meta"><div>'+esc(dn[0])+' · '+esc(date)+(BI?'<span class="en">'+esc(dn[1])+' · '+esc(date)+'</span>':'')+'</div>'
  +'<div>عدد الصبات: '+rows.length+(BI?'<span class="en">Pours: '+rows.length+'</span>':'')+'</div>'
  +'<div>إجمالي الكمية: '+tot+' م³'+(BI?'<span class="en">Total: '+tot+' m³</span>':'')+'</div></div></div>'
  +'<table><colgroup>'+cols.map(function(c){return '<col style="width:'+c[2]+'%">'}).join('')+'</colgroup><thead><tr>'
  +cols.map(function(c){return '<th>'+esc(!BI&&c[3]?c[3]:c[0])+(BI?'<span class="en">'+esc(c[1])+'</span>':'')+'</th>'}).join('')+'</tr></thead><tbody>';
 rows.forEach(function(r,i){h+='<tr><td>'+(i+1)+'</td><td>'+esc(r.time||'—')+'</td><td dir="ltr">'+esc(r.disp||'—')+'</td>'
  +'<td class="r">'+esc(r.client||'—')+'</td><td>'+esc(r.op||'—')+'</td><td class="r">'+esc(r.site||'—')+'</td>'
  +'<td>'+(BI?elBi(r.element):esc(r.element))+'</td><td class="r">'+esc(r.mix||'—')+(r.mixDesc?'<span class="en">'+esc(r.mixDesc)+'</span>':'')+'</td>'
  +'<td>'+esc(r.strength||'—')+'</td><td>'+esc(r.qty||'—')+'</td><td>'+(BI?mthBi(r.method):esc(r.method))+'</td>'
  +'<td dir="ltr">'+esc(r.phone||'—')+'</td><td>'+esc(r.techs.length?r.techs.join('، '):'—')+'</td><td class="r">'+esc(r.notes||'—')+'</td></tr>'});
 var blanks=busy?0:Math.max(0,14-rows.length);
 for(var i=0;i<blanks;i++)h+='<tr class="blank"><td>'+(rows.length+i+1)+'</td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>';
 h+='</tbody><tfoot><tr><td colspan="9">الإجمالي'+(BI?'<span class="en">TOTAL</span>':'')+'</td><td>'+tot+'</td><td colspan="4"></td></tr></tfoot></table>'
  +'<div class="note">الأسماء والمواقع والملاحظات تُطبع كما اتكتبت'+(BI?' — Names, sites and notes are printed as entered':'')+'. الصفوف الفاضية للكتابة باليد'+(BI?' — blank rows are for handwriting':'')+'.</div>'
  +'<div class="foot"><div class="sig">توقيع مسؤول المحطة'+(BI?'<span class="en">Plant Supervisor</span>':'')+'</div><div class="sig">توقيع مدير الجودة'+(BI?'<span class="en">Quality Manager</span>':'')+'</div></div></div>';
 return h}

function printProg(){
 var st=document.getElementById('pq-progcss');
 if(!st){st=document.createElement('style');st.id='pq-progcss';st.appendChild(document.createTextNode(PROG_CSS));document.head.appendChild(st)}
 var d=document.createElement('div');d.className='fp-page';d.id='pq-progsheet';
 d.setAttribute('style','display:block;background:#fff');
 d.innerHTML=buildProgHtml();document.body.appendChild(d);
 PQ.printAs(['برنامج صبات','Pour Program',date]);
 var kill=function(){var x=document.getElementById('pq-progsheet');if(x)x.parentNode.removeChild(x);var y=document.getElementById('pq-progcss');if(y)y.parentNode.removeChild(y);window.removeEventListener('afterprint',kill)};
 window.addEventListener('afterprint',kill);setTimeout(kill,20000)}

function progText(){var BI=PROG_BI;var rows=progRows();if(!rows.length)return 'لا صبات مخططة في '+date+(BI?' — No planned pours on '+date:'');
 var t=['برنامج صب يوم '+date+(BI?' — Daily Pour Program':''),''];
 progSites().forEach(function(site){t.push('■ '+site);rows.filter(function(r){return r.site===site}).forEach(function(r){
  var a=[r.time,r.disp,(r.element?(BI?elBi(r.element,1):r.element):''),(r.op||'')].filter(Boolean).join(' · ');
  var b=[];if(r.mix)b.push((BI?'الخلطة / Mix: ':'الخلطة: ')+r.mix+(r.mixDesc?' ('+r.mixDesc+')':''));if(r.strength)b.push((BI?'الجهد / Strength: ':'الجهد: ')+r.strength+' MPa');if(r.qty)b.push((BI?'الكمية / Qty: ':'الكمية: ')+r.qty+(BI?' m³':' م³'));if(r.method)b.push(BI?mthBi(r.method,1):r.method);
  t.push('- '+a+(b.length?' — '+b.join(' · '):''));
  if(r.client||r.phone)t.push('  العميل'+(BI?' / Client':'')+': '+[r.client,r.phone].filter(Boolean).join(' — '));
  if(r.techs.length)t.push('  الفنيين'+(BI?' / Technicians':'')+': '+r.techs.join('، '));
  if(r.notes)t.push('  ملاحظات'+(BI?' / Notes':'')+': '+r.notes)});t.push('')});
 return t.join('\n')}
function copyProg(){var t=progText();
 var done=function(ok){alert(ok?'تم نسخ البرنامج كنص. الصقه في جروب الواتساب أو الرسائل.':'تعذر النسخ تلقائيا. اطبع الورقة أو انسخ من هنا:\n\n'+t.slice(0,900))};
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(function(){done(1)},function(){fallback()})}else fallback();
 function fallback(){var ta=document.createElement('textarea');ta.value=t;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();
  var ok=false;try{ok=document.execCommand('copy')}catch(e){ok=false}ta.parentNode.removeChild(ta);done(ok)}}
function wire(){var q=function(s){return root.querySelector(s)};
 var pv=q('#pq-prev'),nx=q('#pq-next');if(pv)pv.onclick=function(){date=PQ.addDays(date,-1);load().then(draw)};if(nx)nx.onclick=function(){date=PQ.addDays(date,1);load().then(draw)};
 var cp=q('#pq-copy');if(cp)cp.onclick=function(){var y=PQ.addDays(date,-1);PQ.getDoc(PQ.labPath()+'/pq_sched/'+y).then(function(ys){if(!ys||!(ys.entries||[]).length)return alert('لا يوجد جدول أمس ('+y+').');
  if(!confirm('نسخ '+(ys.entries.length)+' صبة من جدول أمس؟ الفنيون الذين في إجازة اليوم يتخطاهم النسخ.'))return;
  var skipped=[];var ents=ys.entries.map(function(e){var e2=JSON.parse(JSON.stringify(e));e2.techs=(e2.techs||[]).filter(function(t){var u=techs.filter(function(x){return x._id===t})[0];if(u&&u.leave){skipped.push(u.name||t);return false}return true});return e2});
  sched.entries=(sched.entries||[]).concat(ents);save('نسخ جدول أمس ('+ents.length+' صبة)'+(skipped.length?' — تجاوز لإجازة: '+skipped.join('، '):'')).then(function(){load().then(draw)})})};
 var ap=q('#pq-addplan');if(ap)ap.onclick=function(){planForm()};var gd=q('#pq-gen');if(gd)gd.onclick=genDay;
 [].forEach.call(root.querySelectorAll('[data-assign]'),function(b){b.onclick=function(){assignForm(+b.dataset.assign)}});
 [].forEach.call(root.querySelectorAll('[data-edit]'),function(b){b.onclick=function(){planForm(+b.dataset.edit)}});
 [].forEach.call(root.querySelectorAll('[data-del]'),function(b){b.onclick=function(){delEntry(+b.dataset.del)}});
 [].forEach.call(root.querySelectorAll('[data-okj]'),function(b){b.onclick=function(){var j=joins.filter(function(x){return x._id===b.dataset.okj})[0];if(!j)return;
  var p=pours.filter(function(x){return x._id===j.pid})[0];var t=(p&&p.techs||[]).concat([j.by]);var tn=Object.assign({},p&&p.techNames);tn[j.by]=j.byName;
  PQ.patchDoc(PQ.labPath()+'/pq_pours/'+j.pid,{techs:t,techNames:tn}).then(function(){return PQ.patchDoc(PQ.labPath()+'/pq_join/'+j._id,{status:'approved',by2:me.email,at2:Date.now()})}).then(function(){return PQ.notify(j.by,'join-ok','وافق مدير الجودة على انضمامك للصبة '+j.disp,{ref:j.pid})}).then(function(){load().then(draw)})}});
 [].forEach.call(root.querySelectorAll('[data-noj]'),function(b){b.onclick=function(){var j=joins.filter(function(x){return x._id===b.dataset.noj})[0];if(!j)return;
  PQ.patchDoc(PQ.labPath()+'/pq_join/'+j._id,{status:'rejected',by2:me.email,at2:Date.now()}).then(function(){return PQ.notify(j.by,'join-no','رُفض طلب انضمامك للصبة '+j.disp,{ref:j.pid})}).then(function(){load().then(draw)})}});
 [].forEach.call(root.querySelectorAll('[data-join]'),function(b){b.onclick=function(){PQ.createDoc(PQ.labPath()+'/pq_join',null,{pid:b.dataset.join,disp:b.dataset.disp,by:me.email,byName:me.name||me.email,status:'pending',at:Date.now()}).then(function(){return PQ.notifyRole('quality','join-req',(me.name||me.email)+' يطلب الانضمام للصبة '+b.dataset.disp,{ref:b.dataset.join})}).then(function(){load().then(draw)})}});
 var pr=q('#pq-print');if(pr)pr.onclick=function(){PQ.printAs(['جدول التوزيع اليومي',date])};
 var pp=q('#pq-printprog');if(pp)pp.onclick=printProg;
 var cpp=q('#pq-copyprog');if(cpp)cpp.onclick=copyProg;
 var ex=q('#pq-exp');if(ex)ex.onclick=function(){var blob=new Blob([JSON.stringify({app:'pqplant-sched',v:1,date:date,entries:sched.entries||[]},null,1)],{type:'application/json'});var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='pq-sched-'+date+'.json';a.click()};
 var im=q('#pq-imp'),imf=q('#pq-impf');if(im&&imf){im.onclick=function(){imf.click()};imf.onchange=function(){var f=imf.files[0];if(!f)return;var r=new FileReader();r.onload=function(){try{var j=JSON.parse(r.result);if(!j||!j.entries)throw 0;sched.entries=(sched.entries||[]).concat(j.entries);save('استيراد جدول ('+j.entries.length+' صبة)').then(function(){load().then(draw)})}catch(e){alert('ملف غير صالح')}};r.readAsText(f)}}}
function planForm(gi){
 if(document.getElementById('pq-planform'))return;
 var edit=(gi!=null&&gi>=0)?(sched.entries||[])[gi]:null;
 PQ.listColl(PQ.labPath()+'/pq_sites',100).then(function(ss){ss=ss.filter(function(s){return s.active!==false});
 if(document.getElementById('pq-planform'))return;var w=document.createElement('div');w.id='pq-planform';w.className='pq-card';w.style.border='2px solid var(--pq-navy)';
 var mixes=[];pours.forEach(function(p){var m=(p.f&&p.f.mix)||p.planMix||'';if(m&&mixes.indexOf(m)<0)mixes.push(m)});
 /* قائمة الخلطات = خلطات المحطة المسجلة فقط. قيمة قديمة مش في القائمة تظهر للقراءة بس، عشان ما نضيّعش بيانات صبة قديمة */
 var gs=gradesList(),known=gs.map(function(g){return String(g.code||'').trim()});
 var curMix=(edit&&edit.mix)||'',curMixId=(edit&&edit.mixId)||'';
 var mixOpts='<option value="">— اختر الخلطة —</option>'+gs.map(function(g){var c=String(g.code||'').trim();
  return '<option value="'+esc(g.id||c)+'" data-code="'+esc(c)+'"'+(curMixId?curMixId===g.id:(curMix===c)?' selected':'')+'>'+esc(c)+(g.desc?' — '+esc(g.desc):'')+'</option>'}).join('');
 if(curMix&&known.indexOf(curMix)<0)mixOpts='<option value="__legacy" data-code="'+esc(curMix)+'" selected>'+esc(curMix)+' (غير مسجلة في خلطات المحطة)</option>'+mixOpts;
 if(!gs.length)mixOpts='<option value="">لا توجد خلطات مسجلة — أضفها من «الخلطات والمعدلات»</option>'+mixOpts;
 var curSite=edit?ss.filter(function(s){return s.name===edit.site})[0]:null;
 var opts=ss.map(function(s){return '<option value="'+esc(s._id)+'"'+(curSite&&curSite._id===s._id?' selected':'')+'>'+esc(s.name)+'</option>'}).join('');
 if(edit&&!curSite)opts='<option value="__cur" selected>'+esc(edit.site||'')+'</option>'+opts;
 opts+='<option value="__new">+ موقع جديد</option>';
 var v=function(k){return edit&&edit[k]!=null?esc(edit[k]):''};
 w.innerHTML='<h3>'+(edit?'تعديل صبة مخططة '+esc(edit.disp):'إضافة صبة مخططة')+' <a href="pq-sites.html" style="font-size:12px;font-weight:600;margin-inline-start:8px">إدارة المواقع</a></h3>'
  +'<div class="pq-grid c3">'
  +'<div class="pq-f"><label>الموقع</label><select id="pf-site">'+opts+'</select>'+(ss.length?'':'<div class="pq-mut" style="margin-top:4px">لا توجد مواقع. اختر «+ موقع جديد» أو أضف من «العملاء والمواقع».</div>')+'</div><div id="pf-info" class="pq-note" style="margin-top:6px;display:none"></div>'
  +'<div class="pq-f" id="pf-newbox" style="display:none"><label>اسم الموقع</label><input id="pf-nn"><label style="margin-top:6px">العميل / المشروع</label><input id="pf-nc"></div>'
  +'<div class="pq-f"><label>العنصر</label><input id="pf-el" value="'+v('element')+'"></div>'
  +'<div class="pq-f"><label>الوقت</label><input id="pf-time" type="time" value="'+v('time')+'"></div>'
  +'<div class="pq-f"><label>الخلطة المطلوبة (من خلطات المحطة)</label>'+(gs.length>6?'<input id="pf-mixq" placeholder="ابحث في الخلطات..." style="margin-bottom:4px">':'')+'<select id="pf-mix">'+mixOpts+'</select><div class="pq-mut" id="pf-mixinfo" style="margin-top:4px"></div></div>'
  +'<div class="pq-f"><label>الجهد المطلوب (MPa)</label><input id="pf-str" type="number" step="any" min="0" inputmode="decimal" value="'+v('strength')+'" placeholder="مثال: 30"></div>'
  +'<div class="pq-f"><label>رقم تواصل العميل</label><input id="pf-ph" dir="ltr" inputmode="tel" value="'+v('phone')+'" placeholder="من سجل العملاء، ويمكن تعديله"></div>'
  +'<div class="pq-f"><label>الكمية (م³)</label><input id="pf-qty" type="number" step="any" min="0" inputmode="decimal" value="'+v('qty')+'"></div>'
  +'<div class="pq-f"><label>طريقة الصب</label><select id="pf-method"><option value="">—</option>'+['مضخة','مزراب'].map(function(m){return '<option'+(edit&&edit.method===m?' selected':'')+'>'+m+'</option>'}).join('')+'</select></div>'
  +'<div class="pq-f"><label>العملية</label><input id="pf-op" maxlength="80" value="'+v('operation')+'" placeholder="مثال: صب أساسات"></div>'
  +'<div class="pq-f"><label>ملاحظات</label><input id="pf-note" maxlength="200" value="'+v('notes')+'" placeholder="مثال: تأكيد وصول المضخة 6:00"></div>'
  +'<div class="pq-f"><label>ترتيب الفني</label><input id="pf-order" type="number" step="1" min="1" inputmode="numeric" value="'+v('techOrder')+'"></div>'
  +'</div>'
  +'<div class="pq-mut" style="margin-top:6px">تأخذ الصبة كود عينة تلقائيا بالتسلسل، وكل الفنيين على الصبة يسجّلون عيناتهم تحت نفس الكود.</div>'
  +'<div style="display:flex;gap:8px;margin-top:10px"><button class="pq-btn gr sm" id="pf-ok">'+(edit?'حفظ التعديل':'إضافة')+'</button><button class="pq-btn ghost sm" id="pf-no">إلغاء</button></div>';
 root.insertBefore(w,root.firstChild);w.querySelector('#pf-no').onclick=function(){w.remove()};
 var sel0=w.querySelector('#pf-site'),nb=w.querySelector('#pf-newbox'),inf=w.querySelector('#pf-info');
 var chg=function(){nb.style.display=sel0.value==='__new'?'':'none';
  var sr=ss.filter(function(x){return x._id===sel0.value})[0];
  if(!inf)return;
  if(!sr||sel0.value==='__new'){inf.style.display='none';return}
  var parts=[];if(sr.client)parts.push('العميل: '+esc(sr.client));if(sr.project)parts.push('المشروع: '+esc(sr.project));if(sr.consultant)parts.push('الاستشاري: '+esc(sr.consultant));if(sr.manager)parts.push('المسؤول: '+esc(sr.manager));if(sr.phone)parts.push('تليفون: '+esc(sr.phone));if(sr.address)parts.push('العنوان: '+esc(sr.address));
  inf.innerHTML=parts.length?('من سجل العملاء — '+parts.join(' · ')+'<div class="pq-mut" style="margin-top:4px">بتتكتب في الصبة تلقائيا.</div>'):'<span class="pq-mut">السجل مفيش فيه بيانات لهذا العميل. كمّلها من «سجل العملاء والمواقع».</span>';
  inf.style.display=''};sel0.onchange=chg;if(!ss.length&&!edit){sel0.value='__new'}chg();
 var mixSel=w.querySelector('#pf-mix'),mixInf=w.querySelector('#pf-mixinfo'),phIn=w.querySelector('#pf-ph'),qtyIn=w.querySelector('#pf-qty');
 var showMix=function(){var opt=mixSel.options[mixSel.selectedIndex]||{};var g=(mixSel.value&&mixSel.value!=='__legacy')?gradeById(mixSel.value):gradeByCode(opt.getAttribute?opt.getAttribute('data-code'):'');
  if(!g){mixInf.innerHTML=mixSel.value?'<span style="color:var(--pq-red);font-weight:700">الخلطة غير مسجلة في المحطة — اختر خلطة من القائمة عشان المسحوبات تتحسب صح.</span>':'مكونات الخلطة تظهر هنا بعد الاختيار.';return}
  var rr=gradeRates(g);if(!rr.length){mixInf.innerHTML='<span style="color:var(--pq-red);font-weight:700">الخلطة '+esc(g.code||'')+' ملهاش معدلات مسجلة في «الخلطات والمعدلات» — المسحوبات مش هتتحسب.</span>';return}
  var q=parseFloat(qtyIn&&qtyIn.value);
  mixInf.innerHTML='مكونات '+esc(g.code||'')+' لكل م³: '+rr.map(function(x){return esc(x.name)+' '+x.rate+(x.unit?' '+esc(x.unit):'')}).join(' · ')+(isFinite(q)&&q>0?'<div style="margin-top:3px">للكمية '+q+' م³: '+rr.map(function(x){return esc(x.name)+' '+(Math.round(x.rate*q*100)/100)}).join(' · ')+'</div>':'')};
 mixSel.onchange=showMix;if(qtyIn)qtyIn.oninput=showMix;showMix();
 /* البحث بيفلتر نفس القائمة، والقيمة بتتاخد من القائمة نفسها (مفيش كتابة حرة) */
 var mixQ=w.querySelector('#pf-mixq');
 if(mixQ)mixQ.oninput=function(){var t=mixQ.value.trim().toLowerCase(),first=null,n=0;
  [].forEach.call(mixSel.options,function(o,i){if(!i)return;var hit=!t||o.text.toLowerCase().indexOf(t)>=0;o.hidden=!hit;o.style.display=hit?'':'none';if(hit){n++;if(!first)first=o}});
  if(t&&n===1&&first){mixSel.value=first.value;showMix()}};
 var fillPh=function(){if(phIn&&!phIn.value){var s1=ss.filter(function(x){return x._id===sel0.value})[0];if(s1&&s1.phone)phIn.value=s1.phone}};
 fillPh();var oldChg=chg;sel0.onchange=function(){oldChg();fillPh()};
 w.querySelector('#pf-ok').onclick=function(){
  var el=w.querySelector('#pf-el').value.trim(),tm=w.querySelector('#pf-time').value;
  var mixSelEl=w.querySelector('#pf-mix'),mixOpt=mixSelEl.options[mixSelEl.selectedIndex]||{};
  var mixId=(mixSelEl.value&&mixSelEl.value!=='__legacy')?mixSelEl.value:'';
  var mx=String((mixOpt.getAttribute?mixOpt.getAttribute('data-code'):'')||'').trim().slice(0,60);
  var mixG=mixId?gradeById(mixId):gradeByCode(mx);
  var st=w.querySelector('#pf-str').value.trim(),ph=w.querySelector('#pf-ph').value.trim().slice(0,40);
  var qy=w.querySelector('#pf-qty').value.trim();
  var md=w.querySelector('#pf-method').value,od=w.querySelector('#pf-order').value.trim();
  var op=w.querySelector('#pf-op').value.trim().slice(0,80),nt=w.querySelector('#pf-note').value.trim().slice(0,200);
  if(st&&!(+st>0))return alert('الجهد المطلوب يجب أن يكون رقما أكبر من صفر.');
  if(st)st=String(Math.round(+st*10)/10);
  if(qy&&!(+qy>0))return alert('الكمية يجب أن تكون رقما أكبر من صفر.');
  if(qy)qy=String(Math.round(+qy*100)/100);
  if(od&&!(+od>0))return alert('ترتيب الفني يجب أن يكون رقما من 1 فأكثر.');
  if(od)od=String(Math.round(+od));
  if(edit){
   var sel=sel0.value;if(sel==='__new')return alert('لتغيير الموقع: أضف الموقع أولا من «إدارة المواقع»، ثم اختره هنا.');
   var s2=(sel==='__cur')?null:ss.filter(function(x){return x._id===sel})[0];if(!s2&&sel!=='__cur')return alert('اختر الموقع.');
   var siteName=s2?s2.name:(edit.site||''),siteId=s2?s2._id:edit.siteId;
   var ch=[],mv=function(k,label,nv){var ov=(edit[k]==null?'':String(edit[k]));if(ov!==nv)ch.push(label+': '+(ov===''?'—':ov)+' ← '+(nv===''?'—':nv))};
   mv('element','العنصر',el);mv('time','الوقت',tm);mv('mix','الخلطة',mx);mv('qty','الكمية',qy);mv('method','طريقة الصب',md);mv('techOrder','ترتيب الفني',od);
   mv('strength','الجهد المطلوب',st);mv('phone','رقم التواصل',ph);mv('operation','العملية',op);mv('notes','ملاحظات',nt);
   if((edit.site||'')!==siteName)ch.push('الموقع: '+(edit.site||'—')+' ← '+siteName);
   if(!ch.length)return alert('لا يوجد تغيير لحفظه.');
   edit.element=el;edit.time=tm;edit.mix=mx;edit.mixId=mixId;edit.strength=st;edit.phone=ph;edit.qty=qy;edit.method=md;edit.techOrder=od;edit.operation=op;edit.notes=nt;edit.site=siteName;edit.siteId=siteId;
   var p=pourOf(edit),pr=Promise.resolve();
   if(p){var pf={site:siteName,siteId:siteId,time:tm,client:(s2&&s2.client)||(curSite&&curSite.client)||'',updatedAt:Date.now(),planMix:mx,planMixId:mixId,planQty:qy?+qy:null,planMethod:md,planTechOrder:od?+od:null,planStrength:st?+st:null,planPhone:ph,planOperation:op,planNotes:nt,'f.structure':el};
    if(mx)pf['f.mix']=mx;if(mixId)pf.mixGrade=mixId;if(st)pf['f.spec28']=+st;if(ph)pf.phone=ph;
    pr=PQ.patchDoc(PQ.labPath()+'/pq_pours/'+p._id,pf)}
   return pr.then(function(){return save('عدّل صبة مخططة '+edit.disp+' — '+ch.join(' · '))}).then(function(){w.remove();load().then(draw)},function(er){alert('فشل الحفظ: '+(er&&er.message||er))});
  }
  var isNewSite=sel0.value==='__new';var s=ss.filter(function(x){return x._id===sel0.value})[0];
  if(!navigator.onLine)return alert('توليد الكود يحتاج اتصال بالإنترنت.');
  var pre=Promise.resolve();
  if(isNewSite){var nn=w.querySelector('#pf-nn').value.trim();if(!nn)return alert('اكتب اسم الموقع.');var nc=w.querySelector('#pf-nc').value.trim();
   pre=PQ.createDoc(PQ.labPath()+'/pq_sites',null,{name:nn,project:'',client:nc,consultant:'',prefix:'P',active:true}).then(function(){return PQ.audit('site-add',nn,'إضافة موقع '+nn)}).then(function(){return PQ.listColl(PQ.labPath()+'/pq_sites',100)}).then(function(l){s=l.filter(function(x){return x.name===nn})[0];if(!s)throw new Error('تعذر حفظ الموقع')})}
  else if(!s)return alert('اختر الموقع.');
  pre.then(function(){return PQ.nextPourSeq()}).then(function(seq){return PQ.allocCodes(date,1).then(function(cd){return{seq:seq,cd:cd}})}).then(function(sc){var seq=sc.seq,cd=sc.cd,disp=PQ.pourDisplayId(s,seq);
   if(!mixId&&!mx)return alert('اختر الخلطة من خلطات المحطة. القائمة بتتولد من «الخلطات والمعدلات».');
   if(mx&&!mixG)return alert('الخلطة «'+mx+'» غير مسجلة في خلطات المحطة. سجّلها في «الخلطات والمعدلات» أو اختر خلطة من القائمة.');
   var pf={client:s.client||'',project:s.project||'',consultant:s.consultant||'',structure:el,source:s.name};if(mx)pf.mix=mx;if(st)pf.spec28=+st;
   return PQ.withSpec(pf).then(function(ff){return PQ.createDoc(PQ.labPath()+'/pq_pours',null,{disp:disp,seq:seq,site:s.name,siteId:s._id,project:s.project||'',client:s.client||'',date:date,f:ff,agesPlan:{},status:'planned',createdBy:me.email,createdByName:me.name||me.email,createdAt:Date.now(),updatedAt:Date.now(),truckCount:0,totalQty:0,techs:[],time:tm,code:cd.codes[0],codeSeq:cd.codeSeqs[0],codeYear:cd.codeYear,planMix:mx,planMixId:mixId,planQty:qy?+qy:null,planMethod:md,planTechOrder:od?+od:null,planStrength:st?+st:null,planPhone:ph,planOperation:op,planNotes:nt,mixGrade:mixId,mixDesc:(mixG&&mixG.desc)||'',phone:ph})}).then(function(){
    sched.entries=(sched.entries||[]).concat([{disp:disp,site:s.name,siteId:s._id,element:el,time:tm,techs:[],techNames:{},code:cd.codes[0],mix:mx,mixId:mixId,strength:st,phone:ph,qty:qy,method:md,techOrder:od,operation:op,notes:nt}]);
    var bits=planBits({mix:mx,qty:qy,method:md,techOrder:od});
    return save('أضاف صبة مخططة '+disp+' ('+cd.codes[0]+') في '+s.name+(bits.length?' — '+bits.join(' · '):''))}).then(function(){load().then(draw)},function(er){alert('فشل الحفظ: '+(er&&er.message||er))})})}})}
function delEntry(gi){
 var e=(sched.entries||[])[gi];if(!e)return;
 var p=pourOf(e);
 if(p&&p.status==='open')return alert('الصبة '+e.disp+' جارية الآن — أغلقها أولا ثم احذفها.');
 if(p&&(p.status==='closed'||p.status==='approved'))return alert('الصبة '+e.disp+' مسجّلة ومقفولة — لا يمكن حذفها.');
 if(p&&(+p.truckCount||0)>0)return alert('الصبة '+e.disp+' بها '+p.truckCount+' خلاطة مسجّلة — لا يمكن حذفها.');
 var where=[e.site,e.element,e.time].filter(Boolean).join(' · ');
 var who=(e.techs||[]).length?' · الفنيين: '+(e.techs||[]).map(function(t){return(e.techNames||{})[t]||t.split('@')[0]}).join('، '):'';
 if(!confirm('حذف الصبة '+e.disp+' من جدول '+date+'؟\n'+where+who+'\nلا يمكن الرجوع بعد الحذف.'))return;
 var hard=PQ.can('deleteRec')===1,op=Promise.resolve();
 if(p)op=hard?PQ.delDoc(PQ.labPath()+'/pq_pours/'+p._id):PQ.patchDoc(PQ.labPath()+'/pq_pours/'+p._id,{status:'canceled',canceledAt:Date.now(),canceledBy:me.email});
 op.then(function(){sched.entries=(sched.entries||[]).filter(function(x){return x!==e});
  return save('حذف صبة مخططة '+e.disp+' ('+where+')'+(p&&!hard?' — أُلغيت الصبة من السجلات':''))}).then(function(){return PQ.audit('sched-del',e.disp,'حذف صبة '+e.disp+' من جدول '+date)}).then(function(){load().then(draw)},function(er){alert('فشل الحذف: '+(er&&er.message||er));load().then(draw)});
}
function assignForm(gi){var e=(sched.entries||[])[gi];if(!e)return;
 var w=document.createElement('div');w.className='pq-card';w.style.border='2px solid var(--pq-navy)';
 var busyMap={};(sched.entries||[]).forEach(function(x,xi){if(xi!==gi)(x.techs||[]).forEach(function(t){busyMap[t]=x.disp})});
 w.innerHTML='<h3>تعيين فنيين على '+esc(e.disp)+' — '+esc(e.site)+' · '+esc(e.element||'')+'</h3><div class="pq-mut">اسحب فنيا متاحا إلى هنا لإضافته (أو اضغط عليه). لا يوجد حد أقصى: من فني واحد إلى 10 فنيين أو أكثر.</div><div id="af-list" style="margin-top:8px">'+techs.map(function(t){var st=t.leave?['إجازة — لا يمكن إسناده','r']:(busyMap[t._id]?['مشغول — '+busyMap[t._id],'o']:['متاح','g']);
  var on=(e.techs||[]).indexOf(t._id)>=0;return '<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 4px;border-bottom:1px solid var(--pq-line)"><span>'+esc(t.name||t._id)+' <span class="pq-chip '+st[1]+'">'+st[0]+'</span></span>'+(t.leave?'':(on?'<button class="pq-btn rd sm" data-rm="'+t._id+'">× إزالة</button>':'<button class="pq-btn ghost sm" data-add="'+t._id+'" data-nm="'+esc(t.name||'')+'">'+(busyMap[t._id]?'إضافة رغم ذلك':'+ إضافة')+'</button>'))+'</div>'}).join('')+'</div><div style="display:flex;gap:8px;margin-top:10px"><button class="pq-btn sm" id="af-done">حفظ وإشعار الفنيين</button><button class="pq-btn ghost sm" id="af-no">إلغاء</button></div>';
 root.insertBefore(w,root.firstChild);
 e.techs=e.techs||[];e.techNames=e.techNames||{};var added=[],removed=[],removedEmails=[];
 w.querySelector('#af-no').onclick=function(){load().then(draw)};
 [].forEach.call(w.querySelectorAll('[data-add]'),function(b){b.onclick=function(){if(e.techs.indexOf(b.dataset.add)<0){e.techs.push(b.dataset.add);e.techNames[b.dataset.add]=b.dataset.nm;added.push(b.dataset.nm)}b.outerHTML='<button class="pq-btn rd sm" data-rm="'+b.dataset.add+'">× إزالة</button>';wireRm()}});
 function wireRm(){[].forEach.call(w.querySelectorAll('[data-rm]'),function(b){b.onclick=function(){e.techs=e.techs.filter(function(t){return t!==b.dataset.rm});removed.push(e.techNames[b.dataset.rm]||b.dataset.rm);removedEmails.push(b.dataset.rm);delete e.techNames[b.dataset.rm];b.outerHTML='<span class="pq-mut">أزيل — سيُحفظ عند الضغط على حفظ</span>'}})}
 wireRm();
 w.querySelector('#af-done').onclick=function(){save('عدّل فنيين الصبة '+e.disp+(added.length?' — أضاف: '+added.join('، '):'')+(removed.length?' — أزال: '+removed.join('، '):'')).then(function(){
  var chain=syncPourTechs(e,removedEmails);e.techs.forEach(function(t){if(added.length)chain=chain.then(function(){return PQ.notify(t,'assign','تم تكليفك: صبة '+e.disp+' — '+e.site+' ('+(e.time||'')+')',{ref:e.disp})})});return chain}).then(function(){load().then(draw)})}}
/* Assignment is only real when it reaches the pour and the technician: copy the entry's technicians to the pour record
   (pour.techs/techNames, keeping the pour's creator). Access is per pour: PQ.onPour and the security rules both check pour.techs,
   so the technician's user doc (sites) is NOT touched. Best effort: a failure here never blocks the schedule save. */
function syncPourTechs(e,removedEmails){var p=pourOf(e);if(!p)return Promise.resolve();
 var cur=(p.techs||[]).slice();(e.techs||[]).forEach(function(t){if(cur.indexOf(t)<0)cur.push(t)});
 cur=cur.filter(function(t){return t===p.createdBy||(removedEmails||[]).indexOf(t)<0});
 var tn=Object.assign({},p.techNames);Object.keys(e.techNames||{}).forEach(function(k){tn[k]=e.techNames[k]});(removedEmails||[]).forEach(function(t){if(t!==p.createdBy)delete tn[t]});
 var chain=PQ.patchDoc(PQ.labPath()+'/pq_pours/'+p._id,{techs:cur,techNames:tn,updatedAt:Date.now()}).then(function(){p.techs=cur;p.techNames=tn},function(){});
 return chain}
PQui.boot('جدول توزيع العمل اليومي',function(m){me=m;load().then(function(){return migratePids()}).then(function(){draw();PQ.poll(function(){return load().then(draw)},30000)})});
})();
