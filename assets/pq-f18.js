/* F18 نموذج خلطة العميل: trial mix entry (batch weights, slump loss, strength) + the client mix-design
   report generated from the same data (nothing typed twice). Prints match the two paper templates. */
(function(){
var root=document.getElementById('pq-root');
var me=null,list=[],cur=null,canE=false;
function esc(s){return PQ.esc(s)}
function num(v){var x=parseFloat(String(v==null?'':v).replace(/[٠-٩]/g,function(c){return c.charCodeAt(0)-1632}).replace(',','.'));return isFinite(x)?x:null}
function r(x,d){return x==null||!isFinite(x)?'':(+x).toFixed(d==null?2:d)}
var ROWS=[['cem1','Cement Type (OPC) kg'],['cem2','Cement Type (  ) kg'],['waterT','Water (Total) liters'],['waterF','Water (Free) liters'],['a20','20mm kg.'],['a12','12.5mm kg.'],['a9','9mm kg.'],['sand','Sand (0-5 mm) kg.'],['adm1','Admix.1 (  ) litr'],['adm2','Admix.2 (  ) litr']];
var AGG_DEF={a20:'20',a12:'12.5',a9:'9'};
var AGG_PRE=['3/4 inch','3/8 inch','9','12.5','20','25','0-5','0-4.75'];
function aggList(){var l=String(STG.aggSizes||'').split(/[,،]/).map(function(x){return x.trim()}).filter(Boolean);return l.length?l:AGG_PRE}
function aggDL(){return '<datalist id="agg-dl">'+aggList().map(function(x){return '<option value="'+esc(x)+'">'}).join('')+'</datalist>'}
function isAgg(k){return k==='a20'||k==='a12'||k==='a9'||/^x\d+$/.test(k)}
function aggSize(k){var R=cur.rows[k]||{};return R.size==null?(AGG_DEF[k]||''):R.size}
function aggLbl(k){var z=aggSize(k);return 'Aggregate ('+(z===''?'   ':z)+' mm) kg.'}
function rowsAll(){var out=[];ROWS.forEach(function(rw){out.push(rw);if(rw[0]==='a9')(cur.xagg||[]).forEach(function(k){out.push([k,''])})});return out}
var SLUMP_T=[['t0','Initial'],['t15','15 min.'],['t30','30 min.'],['t45','45 min.'],['t60','60 min.'],['t90','90 min.'],['t120','120 min.']];
function blank(){return{no:'',refCust:'',company:'',project:'',date:PQ.today(),time:'',standards:'ECP 203-2007',mixDesc:'',cementContent:'',expectedStrength:'',trialVol:'2.000',
 rows:{},slump:{},air:'',uw:'',fslump:'',str:[],remarks:'',labNo:'',reqStr:'',slumpFrom:'',slumpTo:'',reqCem:''}}
function ensureRows(){if(!cur.xagg)cur.xagg=[];rowsAll().forEach(function(rw){if(!cur.rows[rw[0]])cur.rows[rw[0]]={kg:'',vol:'',adj:'',fin:'',src:'',type:'',name:''}});
 SLUMP_T.forEach(function(s){if(!cur.slump[s[0]])cur.slump[s[0]]={s:'',t:''}});
 if(!cur.str.length)cur.str=[{date:'',age:'3',cubes:[]},{date:'',age:'7',cubes:[]}];
 cur.str.forEach(function(st){while(st.cubes.length<6)st.cubes.push({m:'',l:''})})}
function load(){return PQ.listColl(PQ.labPath()+'/pq_f18',200).then(function(l){list=l.sort(function(a,b){return(b.date||'').localeCompare(a.date||'')})})}
var STG={};
/* cube size: from this trial's own field, else the plant setting (dims), else the paper's 150x150x150; never a hidden constant */
function cubeDim(){var t=String((cur&&cur.cubeDims)||STG.dims||'150x150x150').replace(/[٠-٩]/g,function(c){return c.charCodeAt(0)-1632}).match(/\d+(?:\.\d+)?/g)||[];var a=+t[0]||150,b=+t[1]||a,h=+t[2]||a;return{a:a,b:b,h:h}}
/* load (kN) -> kgf: 1 kgf = 9.80665 N (standard gravity); area in cm2 = a*b/100 (mm) */
function kraw(kn){kn=+kn;if(!(kn>0))return null;var d=cubeDim();return kn*1000/9.80665/(d.a*d.b/100)}
function kgcm2(kn){var v=kraw(kn);return v==null?'':Math.round(v*10)/10}
function avgStr(cubes,dflt){var v=cubes.map(function(c){return kraw(c.l)}).filter(function(x){return x!=null});return v.length?(v.reduce(function(a,x){return a+x},0)/v.length).toFixed(1):dflt}
function uwt(m){m=+m;if(!(m>0))return '';var d=cubeDim();return Math.round(m/(d.a*d.b*d.h/1e9))}
function wc(){var cem=num(cur.rows.cem1.kg)+ (num(cur.rows.cem2.kg)||0);var wf=num(cur.rows.waterF.kg);return cem>0&&wf!=null?Math.round(wf/cem*100)/100:''}
function trial(kg){var v=num(cur.trialVol);var k=num(kg);return v&&k!=null?(k*v).toFixed(3):''}
function drawList(){var h='<div class="pq-card"><div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px"><h2 style="margin:0">نموذج خلطة العميل (F18)</h2>'+(canE?'<button class="pq-btn gr sm" id="nw">+ تجربة خلطة جديدة</button>':'')+'</div>';
 h+='<p class="pq-mut">تجربة الخلطة المعملية (أوزان الباتش، فقدان الهبوط، المقاومة) ومنها يُولَّد تقرير تصميم الخلطة الذي يُرسل للعميل — دون إعادة كتابة. الطباعة بنفس شكل الورقتين.</p>';
 h+=(list.map(function(t){return '<div class="pq-rowcard"><div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px"><span><b>'+esc(t.no||'(بدون رقم)')+'</b> · '+esc(t.company||t.refCust||'')+' · '+esc(t.mixDesc||'')+'</span><span class="pq-mut">'+esc(t.date||'')+'</span></div><div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap"><button class="pq-btn sm" data-e="'+t._id+'">فتح</button><button class="pq-btn ghost sm" data-pt="'+t._id+'">طباعة التجربة</button><button class="pq-btn ghost sm" data-pc="'+t._id+'">طباعة تقرير العميل</button>'+(PQ.hasRole('manager')?'<button class="pq-btn rd sm" data-d="'+t._id+'">حذف</button>':'')+'</div></div>'}).join('')||'<p class="pq-mut">لا تجارب محفوظة بعد.</p>');
 h+='</div><div id="pp"></div>';
 root.innerHTML=h;
 var nw=root.querySelector('#nw');if(nw)nw.onclick=function(){cur=blank();ensureRows();drawForm()};
 [].forEach.call(root.querySelectorAll('[data-e]'),function(b){b.onclick=function(){cur=JSON.parse(JSON.stringify(list.filter(function(x){return x._id===b.dataset.e})[0]));ensureRows();drawForm()}});
 [].forEach.call(root.querySelectorAll('[data-d]'),function(b){b.onclick=function(){if(!confirm('حذف التجربة نهائيا؟'))return;PQ.delDoc(PQ.labPath()+'/pq_f18/'+b.dataset.d).then(function(){load().then(drawList)})}});
 [].forEach.call(root.querySelectorAll('[data-pt]'),function(b){b.onclick=function(){cur=JSON.parse(JSON.stringify(list.filter(function(x){return x._id===b.dataset.pt})[0]));ensureRows();paperTrial()}});
 [].forEach.call(root.querySelectorAll('[data-pc]'),function(b){b.onclick=function(){cur=JSON.parse(JSON.stringify(list.filter(function(x){return x._id===b.dataset.pc})[0]));ensureRows();paperClient()}})}
function inp(k,v,ph){return '<input class="tbl-in" data-k="'+k+'" value="'+esc(v==null?'':v)+'" placeholder="'+esc(ph||'')+'">'}
function rowInp(rw,cls){return '<input class="tbl-in '+(cls||'')+'" data-rw="'+rw+'" value="'+esc(cur.rows[rw[0]]||'')+'">'}
function drawForm(){var h='<div class="pq-card"><div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px"><h2 style="margin:0">تجربة خلطة '+(cur._id?'':'جديدة')+'</h2><button class="pq-btn ghost sm" id="bk">رجوع للقايمة</button></div>';
 h+='<div class="pq-grid c4" style="margin-top:8px">'
  +'<div class="pq-f"><label>رقم التجربة (PLANT/Trial No.)</label>'+inp('no',cur.no,'013/2026')+'</div>'
  +'<div class="pq-f"><label>Ref. Cust (المرجع/العميل)</label>'+inp('refCust',cur.refCust)+'</div>'
  +'<div class="pq-f"><label>الشركة</label>'+inp('company',cur.company)+'</div>'
  +'<div class="pq-f"><label>المشروع</label>'+inp('project',cur.project)+'</div>'
  +'<div class="pq-f"><label>التاريخ</label><input class="tbl-in" data-k="date" type="date" value="'+esc(cur.date)+'"></div>'
  +'<div class="pq-f"><label>الوقت</label>'+inp('time',cur.time)+'</div>'
  +'<div class="pq-f"><label>المواصفة Standards</label>'+inp('standards',cur.standards)+'</div>'
  +'<div class="pq-f"><label>Mix Description (كجم/سم²)</label>'+inp('mixDesc',cur.mixDesc,'400 kg/cm2')+'</div>'
  +'<div class="pq-f"><label>Cement Content (Kg/m3)</label>'+inp('cementContent',cur.cementContent)+'</div>'
  +'<div class="pq-f"><label>Expected strength (28 يوم)</label>'+inp('expectedStrength',cur.expectedStrength)+'</div>'
  +'<div class="pq-f"><label>حجم التجربة Trial (m3)</label>'+inp('trialVol',cur.trialVol)+'</div>'
  +'<div class="pq-f"><label>أبعاد المكعب (مم)</label>'+inp('cubeDims',cur.cubeDims||STG.dims||'')+'</div>'
  +'</div>';
 h+='<h3 class="fh" style="margin:12px 0 6px">Batch Weights — أوزان الخلطة</h3><div class="pq-tw"><table class="pq-tbl resp"><thead><tr><th>Ingredients</th><th>kg/m3</th><th>Volume</th><th>Trial (m3)<br><small>تلقائي</small></th><th>Adjustment</th><th>Final Adjstd</th><th>Source</th></tr></thead><tbody>';
 rowsAll().forEach(function(rw){var R=cur.rows[rw[0]];
  var lbl=rw[1];if(isAgg(rw[0]))lbl='Aggregate ( <input class="tbl-in" data-sz="'+rw[0]+'" list="agg-dl" style="width:84px" placeholder="12.5" value="'+esc(aggSize(rw[0]))+'"> mm) kg.';if(rw[0]==='cem1'||rw[0]==='cem2'||rw[0]==='adm1'||rw[0]==='adm2')lbl+=' <input class="tbl-in" data-tp="'+rw[0]+'" style="width:90px" placeholder="النوع" value="'+esc(R.type||R.name||'')+'">';
  h+='<tr><td data-h="Ingredients" style="text-align:left">'+lbl+'</td><td data-h="kg/m3"><input class="tbl-in" data-kg="'+rw[0]+'" type="number" step="any" value="'+esc(R.kg)+'"></td><td data-h="Volume"><input class="tbl-in" data-vl="'+rw[0]+'" value="'+esc(R.vol)+'"></td><td data-h="Trial" data-calc-trial="'+rw[0]+'">'+trial(R.kg)+'</td><td data-h="Adjustment"><input class="tbl-in" data-ad="'+rw[0]+'" value="'+esc(R.adj)+'"></td><td data-h="Final Adjstd"><input class="tbl-in" data-fn="'+rw[0]+'" value="'+esc(R.fin)+'"></td><td data-h="Source"><input class="tbl-in" data-sr="'+rw[0]+'" value="'+esc(R.src)+'"></td></tr>'});
 h+='</tbody></table></div>'+aggDL()+(canE?'<button class="pq-btn ghost sm" id="addAgg" style="margin-top:6px">+ إضافة ركام بمقاس آخر</button>':'');
 h+='<h3 class="fh" style="margin:12px 0 6px">Measured properties — القياسات</h3><div class="pq-tw"><table class="pq-tbl"><thead><tr><th>الوقت</th><th>Slump Loose (cm)</th><th>Temperature C°</th></tr></thead><tbody>';
 SLUMP_T.forEach(function(s){var S=cur.slump[s[0]];h+='<tr><td data-h="الوقت">'+s[1]+'</td><td data-h="Slump"><input class="tbl-in" data-ss="'+s[0]+'" type="number" step="any" value="'+esc(S.s)+'"></td><td data-h="Temp"><input class="tbl-in" data-st="'+s[0]+'" type="number" step="any" value="'+esc(S.t)+'"></td></tr>'});
 h+='</tbody></table></div><div class="pq-grid c4" style="margin-top:8px">'
  +'<div class="pq-f"><label>Air content %</label>'+inp('air',cur.air)+'</div>'
  +'<div class="pq-f"><label>Unit Weight</label>'+inp('uw',cur.uw)+'</div>'
  +'<div class="pq-f"><label>Final slump (cm)</label>'+inp('fslump',cur.fslump)+'</div>'
  +'<div class="pq-f"><label>Free W/C Ratio (تلقائي)</label><input class="tbl-in ro" readonly data-calc-wc value="'+wc()+'"></div></div>';
 h+='<h3 class="fh" style="margin:12px 0 6px">Strength according to '+esc(cur.standards||'ECP203-2007')+' — المقاومة</h3><div class="pq-tw"><table class="pq-tbl"><thead><tr><th>البند</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th></tr></thead><tbody>';
 cur.str.forEach(function(st,si){
  h+='<tr><td data-h="البند"><b>Test date</b></td>'+st.cubes.map(function(c,ci){return ci===0?'<td colspan="2"><input class="tbl-in" data-sd="'+si+'" type="date" value="'+esc(st.date)+'"></td><td colspan="4"></td>':''}).join('')+'</tr>';
  h+='<tr><td data-h="البند"><b>Age (Days)</b></td>'+st.cubes.map(function(c,ci){return ci===0?'<td colspan="2"><input class="tbl-in" data-sa="'+si+'" type="number" step="1" value="'+esc(st.age)+'"></td><td colspan="4"></td>':''}).join('')+'</tr>';
  h+='<tr><td data-h="البند">Mass (kg.)</td>'+st.cubes.map(function(c,ci){return '<td><input class="tbl-in" data-sm="'+si+':'+ci+'" type="number" step="any" value="'+esc(c.m)+'"></td>'}).join('')+'</tr>';
  h+='<tr><td data-h="البند">unit weight (kg/m3)</td>'+st.cubes.map(function(c,ci){return '<td data-calc-uw="'+si+':'+ci+'">'+uwt(c.m)+'</td>'}).join('')+'</tr>';
  h+='<tr><td data-h="البند">Load (kn)</td>'+st.cubes.map(function(c,ci){return '<td><input class="tbl-in" data-sl="'+si+':'+ci+'" type="number" step="any" value="'+esc(c.l)+'"></td>'}).join('')+'</tr>';
  var strs=st.cubes.map(function(c){return kgcm2(c.l)});var avg=avgStr(st.cubes,'');
  h+='<tr><td data-h="البند">Strength (kg/cm2)</td>'+strs.map(function(x,ci){return '<td data-calc-str="'+si+':'+ci+'">'+x+'</td>'}).join('')+'</tr>';
  h+='<tr class="tot"><td data-h="البند">Average Strength(kg/cm2)</td><td colspan="6"><b data-calc-avg="'+si+'">'+avg+'</b></td></tr>'});
 h+='</tbody></table></div>';
 h+='<div class="pq-f" style="margin-top:8px"><label>Remarks / ملاحظات</label><input class="tbl-in" data-k="remarks" style="width:100%" value="'+esc(cur.remarks)+'"></div>';
 h+='<div class="pq-sec" style="margin-top:14px;font-weight:800;color:var(--pq-navy)">بيانات تقرير العميل (F18 الثانية)</div><div class="pq-grid c4">'
  +'<div class="pq-f"><label>رقم تقرير المعمل Lab report no.</label>'+inp('labNo',cur.labNo)+'</div>'
  +'<div class="pq-f"><label>المقاومة المطلوبة بعد 28 يوم (كجم/سم²)</label>'+inp('reqStr',cur.reqStr)+'</div>'
  +'<div class="pq-f"><label>مدى الهبوط من (مم)</label>'+inp('slumpFrom',cur.slumpFrom)+'</div>'
  +'<div class="pq-f"><label>إلى (مم)</label>'+inp('slumpTo',cur.slumpTo)+'</div>'
  +'<div class="pq-f"><label>نوع الأسمنت في التقرير</label>'+inp('reqCem',cur.reqCem,'ordinary Portland cement Type I')+'</div></div>';
 h+='<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">'+(canE?'<button class="pq-btn gr sm" id="sv">حفظ التجربة</button>':'')+'<button class="pq-btn sm" id="pt">معاينة طباعة التجربة</button><button class="pq-btn sm" id="pc">معاينة تقرير العميل</button></div></div><div id="pp"></div>';
 root.innerHTML=h;
 root.querySelector('#bk').onclick=function(){load().then(drawList)};
 /* Update the results in place: replacing the form on blur removes the button or field being clicked. */
 function refreshCalc(){
  [].forEach.call(root.querySelectorAll('[data-calc-trial]'),function(e){e.textContent=trial(cur.rows[e.dataset.calcTrial].kg)});
  var w=root.querySelector('[data-calc-wc]');if(w)w.value=wc();
  function cube(e,k){var a=e.getAttribute(k).split(':');return cur.str[+a[0]].cubes[+a[1]]}
  [].forEach.call(root.querySelectorAll('[data-calc-uw]'),function(e){e.textContent=uwt(cube(e,'data-calc-uw').m)});
  [].forEach.call(root.querySelectorAll('[data-calc-str]'),function(e){e.textContent=kgcm2(cube(e,'data-calc-str').l)});
  [].forEach.call(root.querySelectorAll('[data-calc-avg]'),function(e){e.textContent=avgStr(cur.str[+e.dataset.calcAvg].cubes,'')});
 }
 [].forEach.call(root.querySelectorAll('[data-k]'),function(i){i.onchange=function(){cur[i.dataset.k]=i.value;if(i.dataset.k==='trialVol'||i.dataset.k==='cubeDims')refreshCalc()}});
 [].forEach.call(root.querySelectorAll('[data-kg]'),function(i){i.onchange=function(){cur.rows[i.dataset.kg].kg=i.value;refreshCalc()}});
 [].forEach.call(root.querySelectorAll('[data-vl]'),function(i){i.onchange=function(){cur.rows[i.dataset.vl].vol=i.value}});
 [].forEach.call(root.querySelectorAll('[data-ad]'),function(i){i.onchange=function(){cur.rows[i.dataset.ad].adj=i.value}});
 [].forEach.call(root.querySelectorAll('[data-fn]'),function(i){i.onchange=function(){cur.rows[i.dataset.fn].fin=i.value}});
 [].forEach.call(root.querySelectorAll('[data-sr]'),function(i){i.onchange=function(){cur.rows[i.dataset.sr].src=i.value}});
 [].forEach.call(root.querySelectorAll('[data-sz]'),function(i){i.onchange=function(){cur.rows[i.dataset.sz].size=i.value}});
 var xa=root.querySelector('#addAgg');if(xa)xa.onclick=function(){var n=1;while((cur.xagg||[]).indexOf('x'+n)>=0)n++;cur.xagg.push('x'+n);ensureRows();drawForm()};
 [].forEach.call(root.querySelectorAll('[data-tp]'),function(i){i.onchange=function(){cur.rows[i.dataset.tp].type=i.value;cur.rows[i.dataset.tp].name=i.value}});
 [].forEach.call(root.querySelectorAll('[data-ss]'),function(i){i.onchange=function(){cur.slump[i.dataset.ss].s=i.value}});
 [].forEach.call(root.querySelectorAll('[data-st]'),function(i){i.onchange=function(){cur.slump[i.dataset.st].t=i.value}});
 [].forEach.call(root.querySelectorAll('[data-sd]'),function(i){i.onchange=function(){cur.str[+i.dataset.sd].date=i.value}});
 [].forEach.call(root.querySelectorAll('[data-sa]'),function(i){i.onchange=function(){cur.str[+i.dataset.sa].age=i.value}});
 [].forEach.call(root.querySelectorAll('[data-sm]'),function(i){i.onchange=function(){var p=i.dataset.sm.split(':');cur.str[+p[0]].cubes[+p[1]].m=i.value;refreshCalc()}});
 [].forEach.call(root.querySelectorAll('[data-sl]'),function(i){i.onchange=function(){var p=i.dataset.sl.split(':');cur.str[+p[0]].cubes[+p[1]].l=i.value;refreshCalc()}});
 var sv=root.querySelector('#sv');if(sv)sv.onclick=function(){var o=JSON.parse(JSON.stringify(cur));delete o._id;delete o._path;o.updatedAt=Date.now();o.updatedBy=PQ.email();
  (cur._id?PQ.patchDoc(PQ.labPath()+'/pq_f18/'+cur._id,o):PQ.createDoc(PQ.labPath()+'/pq_f18',null,Object.assign(o,{createdAt:Date.now(),createdBy:PQ.email()}))).then(function(d){return PQ.audit('f18-save',d._id||cur._id||'','حفظ تجربة خلطة '+(o.no||'')).then(function(){return d})}).then(function(d){cur._id=cur._id||(d&&d._id);alert('حُفظت التجربة.');load().then(drawList)},function(e){alert('فشل الحفظ: '+(e&&e.message||e))})};
 root.querySelector('#pt').onclick=paperTrial;
 root.querySelector('#pc').onclick=paperClient}
function paperTrial(){FP.head({code:'18',codeTitle:'تجربة خلطة'}).then(function(hd){
 var h='<div class="fp-page" data-cc-skip="1">'+hd;
 h+='<div class="fp-tt" style="direction:ltr">Trial Mix Report<small>Q.C department · ( PLANT/Trial No. '+esc(cur.no||'')+' )</small></div>';
 h+='<div class="fp-kv" style="direction:ltr"><span><b>Ref. Cust. :</b> '+esc(cur.refCust||'')+'</span><span><b>Date:</b> '+esc(cur.date||'')+'</span><span><b>Time:</b> '+esc(cur.time||'')+'</span><span><b>Standards :</b> '+esc(cur.standards||'')+'</span></div>';
 h+='<table class="fp-tb" style="direction:ltr;margin-bottom:6px"><thead><tr><th>Mix Description :</th><th>'+esc(cur.mixDesc||'')+'</th><th>Cement Content:</th><th>'+esc(cur.cementContent||'')+' Kg/m3</th><th>Expected strength :</th><th>'+esc(cur.expectedStrength||'')+' kg/cm2 -cube (28Days)</th></tr></thead></table>';
 h+='<div class="fp-sec" style="direction:ltr;text-align:left"><u>Batch Weights</u></div>';
 h+='<table class="fp-tb" style="direction:ltr"><thead><tr><th>Ingredients</th><th>kg /m3</th><th>Volume</th><th>Trial ( m3 )<br>'+esc(cur.trialVol||'')+'</th><th>Adjustment</th><th>Final Adjstd</th><th>Source</th></tr></thead><tbody>';
 rowsAll().forEach(function(rw){var R=cur.rows[rw[0]];var lbl=isAgg(rw[0])?aggLbl(rw[0]):rw[1];
  if(rw[0]==='cem1')lbl='Cement Type ('+(R.type||'OPC')+')  kg';if(rw[0]==='cem2')lbl='Cement Type ('+(R.type||'')+')  kg';
  if(rw[0]==='adm1')lbl='Admix.1 ('+(R.name||R.type||'')+') litr';if(rw[0]==='adm2')lbl='Admix.2 ('+(R.name||R.type||'')+') litr';
  h+='<tr><td style="text-align:left">'+esc(lbl)+'</td><td>'+esc(R.kg||0)+'</td><td>'+esc(R.vol||'')+'</td><td>'+trial(R.kg)+'</td><td>'+esc(R.adj||'')+'</td><td>'+esc(R.fin||'')+'</td><td>'+esc(R.src||'')+'</td></tr>'});
 h+='</tbody></table>';
 h+='<div class="fp-sec" style="direction:ltr;text-align:left"><u>Measured properties</u></div>';
 h+='<div style="display:grid;grid-template-columns:1.6fr 1fr;gap:8px;direction:ltr"><table class="fp-tb"><thead><tr><th>Slump Loose ( cm )</th><th></th><th>Temperature&nbsp;&nbsp;C°</th><th></th></tr></thead><tbody>';
 SLUMP_T.forEach(function(s){var S=cur.slump[s[0]];h+='<tr><td>'+s[1]+'</td><td>'+esc(S.s||'')+'</td><td>'+s[1]+'</td><td>'+esc(S.t||'')+'</td></tr>'});
 h+='</tbody></table><table class="fp-tb"><tbody>'
  +'<tr><td style="text-align:left">Air content :</td><td>'+esc(cur.air||'')+(cur.air?'%':'')+'</td></tr>'
  +'<tr><td style="text-align:left">Unite Weight :</td><td>'+esc(cur.uw||'')+'</td></tr>'
  +'<tr><td style="text-align:left">Final slump(cm.) :</td><td>'+esc(cur.fslump||'')+(cur.fslump?' cm':'')+'</td></tr>'
  +'<tr><td style="text-align:left">Free Water =</td><td>'+esc(cur.rows.waterF.kg||'')+'</td></tr>'
  +'<tr><td style="text-align:left">Free W/C Ratio</td><td>'+wc()+'</td></tr></tbody></table></div>';
 h+='<div class="fp-sec" style="direction:ltr;text-align:center">Strength according to '+esc(cur.standards||'ECP203-2007')+'</div>';
 h+='<table class="fp-tb" style="direction:ltr"><thead><tr><th>Reference</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th></tr></thead><tbody>';
 cur.str.forEach(function(st){
  var strs=st.cubes.map(function(c){return kgcm2(c.l)});var avg=avgStr(st.cubes,'0.0');
  h+='<tr><td style="text-align:left;font-weight:700">Test date</td><td colspan="3">'+esc(st.date||'')+'</td><td colspan="3">'+esc(st.date2||st.date||'')+'</td></tr>';
  h+='<tr><td style="text-align:left;font-weight:700">Age (Days)</td><td colspan="3">'+esc(st.age||'')+'</td><td colspan="3">'+esc(st.age2||st.age||'')+'</td></tr>';
  h+='<tr><td style="text-align:left;font-weight:700">Mass (kg.)</td>'+st.cubes.map(function(c){return '<td>'+esc(c.m||'0.0')+'</td>'}).join('')+'</tr>';
  h+='<tr><td style="text-align:left;font-weight:700">unit weight (kg/m3)</td>'+st.cubes.map(function(c){return '<td>'+(uwt(c.m)||'0.0')+'</td>'}).join('')+'</tr>';
  h+='<tr><td style="text-align:left;font-weight:700">Load ( kn )</td>'+st.cubes.map(function(c){return '<td>'+esc(c.l||'0.0')+'</td>'}).join('')+'</tr>';
  h+='<tr><td style="text-align:left;font-weight:700">Strength (kg/cm2)</td>'+strs.map(function(x){return '<td>'+(x||'0.0')+'</td>'}).join('')+'</tr>';
  h+='<tr class="tot"><td style="text-align:left">Average Strength(kg/cm2)</td><td colspan="3">'+avg+'</td><td colspan="3"></td></tr>'});
 h+='<tr><td style="text-align:left;font-weight:700">Remarks</td><td colspan="6">'+esc(cur.remarks||'')+'</td></tr></tbody></table>';
 h+='<div class="fp-ft"><span>White Sea Mix Q.C</span><span>SMC-PR-08-F18 (1/2)</span><span>'+esc(cur.date||'')+'</span></div></div>';
 window.__printParts=['SMC-PR-08-F18','تجربة خلطة',cur.no||'',cur.date||''];document.getElementById('pp').innerHTML=FP.pbar('pp')+h;document.getElementById('pp').scrollIntoView({behavior:'smooth'})})}
function aggRows(){var ks=['a12','a20'];if(R9(cur.rows.a9))ks.push('a9');(cur.xagg||[]).forEach(function(k){if(R9(cur.rows[k]))ks.push(k)});
 return ks.map(function(k,i){return '<tr><td style="text-align:left">Aggregate '+(i+1)+' ('+esc(aggSize(k))+' mm) kg/m3</td><td colspan="3">'+esc(cur.rows[k].kg==null?'':cur.rows[k].kg)+'</td></tr>'}).join('')}
function R9(r){return r&&r.kg!==''&&r.kg!=null&&+r.kg!==0}
function paperClient(){FP.head({code:'18',codeTitle:'تقرير خلطة العميل'}).then(function(hd){
 var R=cur.rows;var wcr=wc();
 function crow(l,v){return '<tr><td style="text-align:left">'+l+'</td><td colspan="3">'+esc(v==null?'':v)+'</td></tr>'}
 var h='<div class="fp-page" data-cc-skip="1">'+hd;
 h+='<div class="fp-tt" style="direction:ltr">Concrete Mix Design<br>Technical Report</div>';
 h+='<div style="display:flex;justify-content:space-between;font-size:13px;font-weight:800;margin:4px 0"><span>الشركة :- '+esc(cur.company||'')+'</span><span>المشروع :- '+esc(cur.project||'')+'</span></div>';
 h+='<div class="fp-kv" style="direction:ltr"><span><b>Lab report number</b> '+esc(cur.labNo||'')+'</span></div>';
 h+='<div style="direction:ltr;font-size:12px;margin:6px 0;line-height:1.8"><b>- ***Requirements***</b><br>Concrete mix design to achieve cube compressive strength of '+esc(cur.reqStr||'')+' kg/cm² after 28 days by using '+esc(cur.reqCem||'')+', the range of slump is from '+esc(cur.slumpFrom||'')+' mm to '+esc(cur.slumpTo||'')+' mm.<br><b>***Composition of one cubic meter Mix design number '+esc(cur.labNo||'')+'***</b></div>';
 h+='<table class="fp-tb" style="direction:ltr"><tbody>'
  +crow('Compressive strength after 28 days (kg/cm²)',cur.reqStr)
  +crow('Cement kg / m3 (OPC)',R.cem1.kg)
  +crow('Natural sand (0-4.75 mm) kg / m3',R.sand.kg)
  +aggRows()
  +crow('FREE Water   Liter /m3',R.waterF.kg)
  +crow('Water cement ratio',wcr)
  +crow('Admixture Type G   Liter / m3',R.adm1.kg)
  +crow('Admixture Type F   Liter / m3',R.adm2.kg)
  +'</tbody></table>';
 h+='<div style="margin-top:auto"></div><div class="fp-ft" style="margin-top:26px"><span>SMC-PR-08-F18 (2/2)</span><span>'+esc(cur.date||'')+'</span></div></div>';
 window.__printParts=['SMC-PR-08-F18','تقرير خلطة العميل',cur.no||'',cur.date||''];document.getElementById('pp').innerHTML=FP.pbar('pp')+h;document.getElementById('pp').scrollIntoView({behavior:'smooth'})})}
PQui.boot('نموذج خلطة العميل (F18)',function(m){me=m;var sy=document.createElement('style');sy.textContent='.pq-f .tbl-in{width:100%}#pq-root .pq-tbl td:first-child{direction:ltr;text-align:left}@media(max-width:700px){#pq-root .pq-tbl.resp td:first-child{text-align:right}}';document.head.appendChild(sy);canE=PQ.hasAny(['manager','quality']);PQ.settings().catch(function(){return null}).then(function(st){STG=st||{};return load()}).then(drawList)});
})();
