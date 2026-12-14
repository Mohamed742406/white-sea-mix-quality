/* Plant paper forms built from existing data (no second entry, no duplicate tabs):
   F16 daily production  <- station deliveries/production + grade rates (CCSt)
   F17 cube crushing log <- sample sets + cube results (pq_pours (sets))
   F20 production monitor<- station deliveries + grades (per client row, per-m3 materials)
   F21 mix table         <- station grades (الخلطات والمعدلات)
   F23 work orders       <- daily distribution schedule (pq_sched) + pours
   Each prints in paper layout (landscape A4), light always. */
(function(){
var root=document.getElementById('pq-root');
var me=null,tab='F16',date=PQ.today(),D=null,sched=null,pours=[],sets=[],pmap={};
function esc(s){return PQ.esc(s)}
function num(v){var x=parseFloat(String(v==null?'':v).replace(/[٠-٩]/g,function(c){return c.charCodeAt(0)-1632}).replace(',','.'));return isFinite(x)?x:null}
function r2(x){return x==null||!isFinite(x)?'':String(Math.round(x*100)/100)}
var TABS=[['F21','جدول الخلطات'],['F23','أوامر التشغيل'],['F16','الإنتاج اليومي'],['F20','سجل مراقبة الإنتاج'],['F17','متابعة تكسير المكعبات']];
function st(){try{return window.CCSt?CCSt.load():{materials:[],grades:[],deliveries:[],production:[]}}catch(e){return{materials:[],grades:[],deliveries:[],production:[]}}}
function gOf(id){return(D.grades||[]).filter(function(g){return g.id===id})[0]}
function gCode(id){var g=gOf(id);return g?(g.code||''):''}
function qty(r){var q=num(r.qty);if(q!=null)return q;var t=num(r.trips),v=num(r.vol);return(t!=null&&v!=null)?t*v:0}
function load(){D=st();return Promise.all([PQ.getDoc(PQ.labPath()+'/pq_sched/'+date).catch(function(){return null}),PQ.listColl(PQ.labPath()+'/pq_pours',500).catch(function(){return[]}),PQ.queryGroup('sets',null,500).catch(function(){return[]})]).then(function(r){
 sched=r[0]||{entries:[]};pours=r[1];pmap={};pours.forEach(function(p){pmap[p._id]=p});sets=r[2]})}
function tabs(){return '<div class="pq-tabs" style="margin-bottom:8px">'+TABS.map(function(t){return '<a href="#" data-t="'+t[0]+'" class="'+(tab===t[0]?'on':'')+'">'+t[0]+' · '+t[1]+'</a>'}).join('')+'</div>'}
function bar(extra){return '<div class="pq-card" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between"><div style="display:flex;gap:6px;align-items:center"><button class="pq-btn ghost sm" id="dp">◀</button><input id="dd" type="date" class="tbl-in" style="width:150px" value="'+date+'"><button class="pq-btn ghost sm" id="dn">▶</button></div><div style="display:flex;gap:6px;flex-wrap:wrap">'+(extra||'')+'<button class="pq-btn sm" id="pr">معاينة الطباعة</button></div></div>'}
/* ---- data builders ---- */
function dayDeliveries(){return(D.deliveries||[]).filter(function(r){return r.date===date&&r.status!=='ملغي'})}
/* كمية الصبة: مجموع الخلاطات كما يحفظه سجل الصبة (totalQty يُحدَّث مع كل خلاطة)، وإلا الكمية المخططة */
function pourQty(p){var q=num(p&&p.totalQty);return(q!=null&&q>0)?q:0}
function poursOn(d){return (pours||[]).filter(function(p){return p&&p.date===d&&p.status!=='canceled'&&p.status!=='planned'})}
function gradeIdForMix(mix){var g=(D.grades||[]).filter(function(x){return String(x.code||'').trim()===String(mix||'').trim()})[0];return g?g.id:''}
/* الدرجة من الصبة: المعرّف المحفوظ مع الصبة (mixGrade) أولا، وبعده مطابقة كود الخلطة نصيا */
function gradeOfPour(p){if(!p)return '';var gid=String(p.mixGrade||'').trim();if(gid){var g=gOf(gid);if(g)return g.id}
 return gradeIdForMix((p.f&&p.f.mix)||'')}
/* rows straight from the pours recorded on the platform (technician sheet / live board) */
function pourRows(d){var by={};poursOn(d).forEach(function(p){var f=p.f||{};var q=pourQty(p);if(!q)return;var k=(f.client||'')+'|'+(p.site||'')+'|'+(f.mix||'');
 var s=by[k]=by[k]||{cn:f.client||'',pn:p.site||'',mix:f.mix||'',grade:gradeOfPour(p),q:0,n:0,note:(f.structure||''),src:'pour'};
 s.q+=q;s.n++});
 return Object.keys(by).map(function(k){return by[k]})}
function stationRows(d){var by={};
 (D.deliveries||[]).filter(function(r){return r.date===d&&r.status!=='ملغي'}).forEach(function(r){var k=(r.cn||'')+'|'+(r.pn||'')+'|'+(r.grade||'');var s=by[k]=by[k]||{cn:r.cn,pn:r.pn,mix:gCode(r.grade),grade:r.grade,q:0,n:0,note:'',src:'station'};s.q+=qty(r);s.n++});
 (D.production||[]).filter(function(r){return r.date===d}).forEach(function(r){var k='|manual|'+(r.grade||'');var s=by[k]=by[k]||{cn:'(إنتاج بدون عميل)',pn:'',mix:gCode(r.grade),grade:r.grade,q:0,n:0,note:'',src:'station'};s.q+=qty(r)});
 return Object.keys(by).map(function(k){return by[k]})}
/* الصبات المسجلة على المنصة هي المصدر؛ تسليمات صفحة المحطة تُستخدم فقط لو مفيش صبات مسجلة (منعا للعد المزدوج) */
function rowsFor(d){var pr=pourRows(d);return pr.length?pr:stationRows(d)}
function f16rows(){return rowsFor(date)}
function monthTotals(){var ym=date.slice(0,7),m=0,all=0,days={};
 var srcP=pours.some(function(p){return p&&p.date&&p.date<=date});
 if(srcP){pours.forEach(function(p){if(!p||!p.date||p.status==='canceled'||p.status==='planned'||p.date>date)return;var q=pourQty(p);if(!q)return;all+=q;if(p.date.slice(0,7)===ym){m+=q;days[p.date]=1}})}
 else{(D.deliveries||[]).forEach(function(r){if(r.status==='ملغي'||!r.date||r.date>date)return;var q=qty(r);all+=q;if(r.date.slice(0,7)===ym){m+=q;days[r.date]=1}});
  (D.production||[]).forEach(function(r){if(!r.date||r.date>date)return;var q=qty(r);all+=q;if(r.date.slice(0,7)===ym){m+=q;days[r.date]=1}})}
 var nd=Object.keys(days).length;return{month:m,all:all,avg:nd?m/nd:null,days:nd}}
/* استهلاك الخامات: معدل الدرجة (أو المعدل الفعلي لليوم المسجل في صفحة المحطة) × الكمية */
function consOf(gradeId,q){var g=gOf(gradeId),ov=overOf({date:date,grade:gradeId}),o={};(D.materials||[]).forEach(function(m){var rt=rate(g,m.id,ov);o[m.id]=(rt!=null&&isFinite(rt)?rt*q:null)});return o}
function consTotals(rows){var t={};rows.forEach(function(r){var c=consOf(r.grade,r.q);Object.keys(c).forEach(function(k){if(c[k]!=null)t[k]=(t[k]||0)+c[k]})});return t}
/* الصبات لكل درجة في اليوم: العدد والكمية، من صبات المنصة */
function gradeRows(){var by={};poursOn(date).forEach(function(p){var f=p.f||{},gid=gradeOfPour(p),q=pourQty(p);var g=gOf(gid);
 var k=gid||('x:'+String(f.mix||''));var s=by[k]=by[k]||{grade:gid,code:g?(g.code||''):(f.mix||''),desc:g?(g.desc||''):'',n:0,q:0};
 s.n++;s.q+=q});
 return Object.keys(by).map(function(k){return by[k]}).sort(function(a,b){return (b.q-a.q)||String(a.code).localeCompare(String(b.code))})}
function matHeads(){return(D.materials||[]).map(function(m){return{id:m.id,name:m.name||'خامة',unit:m.unit||''}})}
function overOf(r){var k=(r.date||'')+'|'+(r.grade||'');return(D.over||{})[k]||{}}
function rate(g,mid,over){var o=over&&over[mid];if(o!==undefined&&o!=='')return num(o);return g?num((g.rates||{})[mid]):null}
/* ---- screens ---- */
function draw(){var h=tabs();
 if(tab==='F21')h+=drawF21();else if(tab==='F23')h+=drawF23();else if(tab==='F16')h+=drawF16();else if(tab==='F20')h+=drawF20();else h+=drawF17();
 root.innerHTML=h+'<div id="pp"></div>';wire()}
function empty(t){return '<tr><td colspan="30" class="pq-mut">'+t+'</td></tr>'}
function drawF21(){var M=matHeads();var h='<div class="pq-card"><h2>F21 جدول الخلطات</h2><p class="pq-mut">يُبنى من صفحة «الخلطات والمعدلات» (نفس البيانات، لا يوجد إدخال آخر). عدّل المعدلات من هناك.</p><div class="pq-tw"><table class="pq-tbl"><thead><tr><th>كود الخلطة</th><th>الوصف</th>'+M.map(function(m){return '<th>'+esc(m.name)+(m.unit?'<br><small>'+esc(m.unit)+'/م³</small>':'')+'</th>'}).join('')+'<th>مرجع التصميم</th></tr></thead><tbody>'
 +((D.grades||[]).map(function(g){return '<tr><td><b>'+esc(g.code||'')+'</b></td><td>'+esc(g.desc||'')+'</td>'+M.map(function(m){return '<td>'+esc((g.rates||{})[m.id]||'')+'</td>'}).join('')+'<td>'+esc(g.ref||'')+'</td></tr>'}).join('')||empty('لا خلطات معرفة في «الخلطات والمعدلات».'))+'</tbody></table></div><div style="margin-top:8px"><button class="pq-btn sm" id="pr">معاينة الطباعة</button> <a class="pq-btn ghost sm" href="station.html" style="text-decoration:none">فتح الخلطات والمعدلات</a></div></div>';return h}
function drawF23(){var ents=(sched.entries||[]);var h=bar();
 h+='<div class="pq-card"><h2>F23 بيان أوامر التشغيل — '+date+'</h2><p class="pq-mut">يُبنى من «جدول التوزيع اليومي» (نفس الصبات المخططة). الكمية والخلطة من الصبة.</p><div class="pq-tw"><table class="pq-tbl"><thead><tr><th>#</th><th>العميل</th><th>الموقع</th><th>العنصر</th><th>الكمية م³</th><th>الخلطة</th><th>الوقت</th><th>الفنيين</th></tr></thead><tbody>'
 +(ents.map(function(e,i){var p=pours.filter(function(x){return x.disp===e.disp})[0]||{};var f=p.f||{};return '<tr><td>'+(i+1)+'</td><td>'+esc(f.client||'')+'</td><td>'+esc(e.site||'')+'</td><td>'+esc(e.element||'')+'</td><td>'+esc(p.plannedVol||p.totalQty||'')+'</td><td>'+esc(f.mix||'')+'</td><td>'+esc(e.time||'')+'</td><td>'+esc((e.techs||[]).map(function(t){return(e.techNames||{})[t]||t.split('@')[0]}).join('، '))+'</td></tr>'}).join('')||empty('لا صبات مخططة في هذا اليوم.'))+'</tbody></table></div></div>';return h}
function drawF16(){var rows=f16rows(),tot=monthTotals(),M=matHeads();var dq=rows.reduce(function(a,r){return a+r.q},0);var cT=consTotals(rows);
 var stN=stationRows(date).length,prN=pourRows(date).length;
 var h=bar();h+='<div class="pq-card"><h2>F16 الإنتاج اليومي — '+date+'</h2><p class="pq-mut">'+(prN?'المصدر: الصبات المسجلة على المنصة (كمية كل صبة = مجموع خلاطاتها) — بتتحدث مع كل خلاطة.':'المصدر: تسليمات صفحة المحطة (مفيش صبات مسجلة على التاريخ ده).')+(prN&&stN?'<br><b>تنبيه:</b> فيه '+stN+' تسليمة مسجلة على صفحة المحطة في نفس اليوم ومش محسوبة هنا — الصبات هي المصدر، علشان الرقم ميتعدش مرتين.':'')+' معدلات الخامات من «الخلطات والمعدلات». الإجماليات (اليوم / الشهر / التراكمي / المتوسط) محسوبة.</p><div class="pq-tw"><table class="pq-tbl"><thead><tr><th>العميل</th><th>الموقع</th><th>الخلطة</th><th>الكمية م³</th>'+M.map(function(m){return '<th>'+esc(m.name)+'<br><small>إجمالي '+esc(m.unit)+'</small></th>'}).join('')+'</tr></thead><tbody>'
 +(rows.map(function(r){var g=gOf(r.grade);return '<tr><td>'+esc(r.cn||'')+'</td><td>'+esc(r.pn||'')+'</td><td>'+esc(r.mix||gCode(r.grade))+'</td><td><b>'+r2(r.q)+'</b></td>'+M.map(function(m){var rt=rate(g,m.id,overOf({date:date,grade:r.grade}));return '<td>'+(rt!=null?r2(rt*r.q):'')+'</td>'}).join('')+'</tr>'}).join('')||empty('مفيش صبات مسجلة على '+date+'. سجّل الصبة من «تسجيل صبة ورقة الفني» وهتظهر هنا فورا.'))
 +'<tr class="tot"><td colspan="3">إنتاج اليوم</td><td>'+r2(dq)+'</td>'+M.map(function(m){return '<td><b>'+(cT[m.id]!=null?r2(cT[m.id]):'')+'</b></td>'}).join('')+'</tr><tr class="tot"><td colspan="3">تراكمي الشهر</td><td>'+r2(tot.month)+'</td><td colspan="'+M.length+'"></td></tr><tr class="tot"><td colspan="3">التراكمي حتى تاريخه</td><td>'+r2(tot.all)+'</td><td colspan="'+M.length+'"></td></tr><tr class="tot"><td colspan="3">متوسط الإنتاج اليومي (الشهر)</td><td>'+r2(tot.avg)+'</td><td colspan="'+M.length+'"></td></tr></tbody></table></div>'+gradesCard(M)+'</div>';return h}
/* كارت: عدد الصبات لكل درجة واستهلاك خاماتها اليوم (المسحوب من المخزون) */
function gradesCard(M){var gs=gradeRows(),cT=consTotals(gs),nT=gs.reduce(function(a,g){return a+g.n},0),qT=gs.reduce(function(a,g){return a+g.q},0);
 if(!gs.length)return '';
 var miss=gs.filter(function(g){var gg=gOf(g.grade);return !gg||!Object.keys(gg.rates||{}).length});
 var h='<div class="pq-card" style="margin-top:10px"><h2>الصبات لكل درجة واستهلاك خاماتها اليوم</h2><p class="pq-mut">عدد الصبات المسجلة لكل درجة، والمسحوب من كل خامة = معدل الدرجة × كمية صباتها (المعدلات من «الخلطات والمعدلات»).</p><div class="pq-tw"><table class="pq-tbl"><thead><tr><th>الدرجة</th><th>الوصف</th><th>عدد الصبات</th><th>إجمالي م³</th>'+M.map(function(m){return '<th>'+esc(m.name)+'<br><small>'+esc(m.unit||'')+' مسحوب</small></th>'}).join('')+'</tr></thead><tbody>'
 +gs.map(function(g){var c=consOf(g.grade,g.q);return '<tr><td><b>'+esc(g.code||'—')+'</b></td><td>'+esc(g.desc||'')+'</td><td>'+g.n+'</td><td>'+r2(g.q)+'</td>'+M.map(function(m){return '<td>'+(c[m.id]!=null?r2(c[m.id]):'')+'</td>'}).join('')+'</tr>'}).join('')
 +'<tr class="tot"><td colspan="2">إجمالي اليوم</td><td>'+nT+'</td><td>'+r2(qT)+'</td>'+M.map(function(m){return '<td><b>'+(cT[m.id]!=null?r2(cT[m.id]):'')+'</b></td>'}).join('')+'</tr></tbody></table></div>'
 +(miss.length?'<div class="pq-mut" style="margin-top:6px">درجات بلا معدلات في «الخلطات والمعدلات»: '+esc(miss.map(function(g){return g.code||'—'}).join('، '))+' — خاماتها فاضية لحد ما تتعرّف معدلاتها.</div>':'')
 +'</div>';return h}
function drawF20(){var rows=rowsFor(date),M=matHeads();
 var h=bar();h+='<div class="pq-card"><h2>F20 سجل مراقبة الإنتاج — '+date+'</h2><p class="pq-mut">لكل تسليم: العميل، كود الخلطة، كميات الخامات للمتر (من معدلات الدرجة أو المعدل الفعلي لليوم). عدد المكعبات من عينات الصبة إذا موجودة.</p><div class="pq-tw"><table class="pq-tbl"><thead><tr><th>العميل</th><th>الموقع</th><th>الخلطة</th><th>م³</th>'+M.map(function(m){return '<th>'+esc(m.name)+'<br><small>'+esc(m.unit)+'/م³</small></th>'}).join('')+'<th>ملاحظات</th></tr></thead><tbody>'
 +(rows.map(function(r){var g=gOf(r.grade),ov=overOf({date:date,grade:r.grade});return '<tr><td>'+esc(r.cn||'')+'</td><td>'+esc(r.pn||'')+'</td><td>'+esc(r.mix||gCode(r.grade))+'</td><td>'+r2(r.q)+'</td>'+M.map(function(m){return '<td>'+r2(rate(g,m.id,ov))+'</td>'}).join('')+'<td>'+esc(r.note||'')+'</td></tr>'}).join('')||empty('مفيش صبات مسجلة على '+date+'.'))+'</tbody></table></div></div>';return h}
function setsOfDay(){return sets.filter(function(s){var pid=(s._path.split('/pq_pours/')[1]||'').split('/')[0];var p=pmap[pid];return p&&p.date===date}).map(function(s){s._pid=(s._path.split('/pq_pours/')[1]||'').split('/')[0];return s})}
function drawF17(){var h=bar();var list=sets.filter(function(s){return s.stage==='broken'||(s.results&&s.results.length)}).sort(function(a,b){return(b.brokenAt||0)-(a.brokenAt||0)}).slice(0,60);
 h+='<div class="pq-card"><h2>F17 متابعة تكسير المكعبات</h2><p class="pq-mut">من نتائج «الكسر والنتائج» (نفس البيانات). كل عينة بعمرها وأحمال المكعبات والمتوسط.</p><div class="pq-tw"><table class="pq-tbl resp"><thead><tr><th>كود العينة</th><th>الصبة / الموقع</th><th>العميل</th><th>تاريخ الصب</th><th>العمر</th><th>أحمال الكسر kN</th><th>قراءة الجهاز MPa</th><th>المقاومة kg/cm²</th><th>المتوسط kg/cm²</th></tr></thead><tbody>'
 +(list.map(function(s){var pid=(s._path.split('/pq_pours/')[1]||'').split('/')[0];var p=pmap[pid]||{};var rs=s.results||[];return '<tr><td dir="ltr" data-h="كود العينة">'+esc(s.sampleCode||'')+'</td><td data-h="الصبة / الموقع">'+esc(p.disp||'')+' · '+esc(p.site||'')+'</td><td data-h="العميل">'+esc((p.f&&p.f.client)||'')+'</td><td data-h="تاريخ الصب">'+esc(p.date||'')+'</td><td data-h="العمر">'+esc(s.age||'')+' يوم</td><td data-h="أحمال الكسر kN">'+rs.map(function(x){return esc(x.loadKn)}).join(' / ')+'</td><td data-h="قراءة الجهاز MPa">'+rs.map(function(x){return x.mpaDev?x.mpaDev+(x.mismatch?' *':''):'—'}).join(' / ')+'</td><td data-h="المقاومة kg/cm²">'+rs.map(function(x){return (x.mpa!=null&&x.mpa!==''?Math.round(x.mpa*10.197):'')}).join(' / ')+'</td><td data-h="المتوسط kg/cm²"><b>'+(s.avgMpa!==''&&s.avgMpa!=null?Math.round(s.avgMpa*10.197):'')+'</b></td></tr>'}).join('')||empty('لا نتائج كسر محفوظة.'))+'</tbody></table></div></div>';return h}
/* ---- paper ---- */
function paper(code,title,thead,body,foot,sigs,land){window.__printParts=['SMC-PR-08-F'+code,title,date];FP.head({code:code,codeTitle:title}).then(function(hd){
 var h='<div class="fp-page'+(land?' land':'')+'" data-cc-skip="1">'+hd+'<div class="fp-tt">'+esc(title)+(date?'<small>'+date+'</small>':'')+'</div><table class="fp-tb"><thead><tr>'+thead.map(function(x){return '<th>'+x+'</th>'}).join('')+'</tr></thead><tbody>'+body+'</tbody></table>'+(foot||'')+FP.sig(sigs||['إعداد','مراجعة','اعتماد'])+'<div class="fp-ft"><span>White Sea Mix</span><span>SMC-PR-08-F'+code+'</span><span>'+date+'</span></div></div>';
 var pp=document.getElementById('pp');pp.innerHTML=FP.pbar('pp')+h;pp.scrollIntoView({behavior:'smooth'})})}
function tr(c){return '<tr>'+c.map(function(x){return '<td>'+esc(x)+'</td>'}).join('')+'</tr>'}
function print(){var M=matHeads();
 if(tab==='F21'){paper('21','جدول الخلطات',['كود الخلطة','الوصف'].concat(M.map(function(m){return esc(m.name)+(m.unit?' ('+esc(m.unit)+')':'')}),['مرجع التصميم']),(D.grades||[]).map(function(g){return tr([g.code||'',g.desc||''].concat(M.map(function(m){return(g.rates||{})[m.id]||''}),[g.ref||'']))}).join(''),'',['إعداد','مراجعة مراقب الجودة','اعتماد'],true)}
 else if(tab==='F23'){var ents=sched.entries||[];paper('23','بيان أوامر التشغيل',['#','العميل','الموقع','العنصر','الكمية م³','الخلطة','الوقت','الفنيين'],ents.map(function(e,i){var p=pours.filter(function(x){return x.disp===e.disp})[0]||{};var f=p.f||{};return tr([i+1,f.client||'',e.site||'',e.element||'',p.plannedVol||p.totalQty||'',f.mix||'',e.time||'',(e.techs||[]).map(function(t){return(e.techNames||{})[t]||t.split('@')[0]}).join('، ')])}).join(''),'',['إعداد','مراجعة','اعتماد'],true)}
 else if(tab==='F16'){var rows=f16rows(),tot=monthTotals(),dq=rows.reduce(function(a,r){return a+r.q},0);var cols=M.length;
  var b=rows.map(function(r){var g=gOf(r.grade);return tr([r.cn||'',r.pn||'',r.mix||gCode(r.grade),r2(r.q)].concat(M.map(function(m){var rt=rate(g,m.id,overOf({date:date,grade:r.grade}));return rt!=null?r2(rt*r.q):''})))}).join('');
  var cT=consTotals(rows);
  b+='<tr class="tot"><td colspan="3">إنتاج اليوم</td><td>'+r2(dq)+'</td>'+M.map(function(m){return '<td>'+(cT[m.id]!=null?r2(cT[m.id]):'')+'</td>'}).join('')+'</tr><tr class="tot"><td colspan="3">تراكمي الشهر</td><td>'+r2(tot.month)+'</td><td colspan="'+cols+'"></td></tr><tr class="tot"><td colspan="3">التراكمي حتى تاريخه</td><td>'+r2(tot.all)+'</td><td colspan="'+cols+'"></td></tr><tr class="tot"><td colspan="3">متوسط الإنتاج اليومي</td><td>'+r2(tot.avg)+'</td><td colspan="'+cols+'"></td></tr>';
  paper('16','الإنتاج اليومي',['العميل','الموقع','الخلطة','م³'].concat(M.map(function(m){return esc(m.name)+' ('+esc(m.unit)+')'})),b,'',['إعداد','مراجعة','مدير التنفيذ'],true)}
 else if(tab==='F20'){var rows2=rowsFor(date);paper('20','سجل مراقبة الإنتاج',['العميل','الموقع','الخلطة','م³'].concat(M.map(function(m){return esc(m.name)+' ('+esc(m.unit)+'/م³)'}),['ملاحظات']),rows2.map(function(r){var g=gOf(r.grade),ov=overOf({date:date,grade:r.grade});return tr([r.cn||'',r.pn||'',r.mix||gCode(r.grade),r2(r.q)].concat(M.map(function(m){return r2(rate(g,m.id,ov))}),[r.note||'']))}).join(''),'',['مشغل المحطة','مسئول الوردية','مسئول مراقبة الجودة'],true)}
 else{var list=sets.filter(function(s){return s.stage==='broken'||(s.results&&s.results.length)}).sort(function(a,b){return(b.brokenAt||0)-(a.brokenAt||0)}).slice(0,60);
  paper('17','متابعة تكسير المكعبات',['كود العينة','الصبة / الموقع','العميل','تاريخ الصب','العمر','أحمال الكسر kN','قراءة الجهاز MPa (* تختلف عن المحسوبة)','المقاومة kg/cm²','المتوسط kg/cm²'],list.map(function(s){var pid=(s._path.split('/pq_pours/')[1]||'').split('/')[0];var p=pmap[pid]||{};var rs=s.results||[];return tr([s.sampleCode||'',(p.disp||'')+' · '+(p.site||''),(p.f&&p.f.client)||'',p.date||'',(s.age||'')+' يوم',rs.map(function(x){return x.loadKn}).join(' / '),rs.map(function(x){return x.mpaDev?x.mpaDev+(x.mismatch?' *':''):'—'}).join(' / '),rs.map(function(x){return (x.mpa!=null&&x.mpa!==''?Math.round(x.mpa*10.197):'')}).join(' / '),s.avgMpa!==''&&s.avgMpa!=null?Math.round(s.avgMpa*10.197):''])}).join(''),'',['مراقب الجودة','مدير مراقبة الجودة'],true)}}
function wire(){[].forEach.call(root.querySelectorAll('[data-t]'),function(a){a.onclick=function(e){e.preventDefault();tab=a.dataset.t;history.replaceState(null,'','#'+tab);load().then(draw)}});
 var pr=root.querySelector('#pr');if(pr)pr.onclick=print;
 var dd=root.querySelector('#dd');if(dd)dd.onchange=function(){date=dd.value||PQ.today();load().then(draw)};
 var dp=root.querySelector('#dp');if(dp)dp.onclick=function(){date=PQ.addDays(date,-1);load().then(draw)};var dn=root.querySelector('#dn');if(dn)dn.onclick=function(){date=PQ.addDays(date,1);load().then(draw)}}
PQui.boot('استمارات الإنتاج (F16 · F17 · F20 · F21 · F23)',function(m){me=m;if(!PQ.hasAny(['manager','quality'])){root.innerHTML='<div class="pq-card"><p>هذه الصفحة لمدير المحطة ومدير الجودة.</p></div>';return}var hs=(location.hash||'').replace('#','');if(TABS.some(function(t){return t[0]===hs}))tab=hs;
 Promise.resolve().then(function(){try{if(window.CCSync&&CCSync.cycle)return CCSync.cycle()}catch(e){}return null}).catch(function(){}).then(function(){return load()}).then(draw);window.addEventListener('hashchange',function(){var h=(location.hash||'').replace('#','');if(h!==tab&&TABS.some(function(t){return t[0]===h})){tab=h;draw()}})});
})();
