/* Pour registration & follow-up (ورقة الصبة). Built on the existing technician sheet fields (tech.js FIELDS)
   + per-truck table with no cap + auto cube codes + photos + approval flow. Approved mockups m1_v2, m1v3, pl. */
(function(){
var root=document.getElementById('pq-root');
var FIELDS=[['client','العميل*'],['project','المشروع*'],['consultant','الاستشاري*'],['ref','رقم المرجع'],['structure','المبنى / العنصر الإنشائي'],['source','المصدر / المحطة*'],['mixer','الخلاطة / رقمها'],['permit','رقم التصريح*'],['mix','نوع الخرسانة / رقم الخلطة'],['method','طريقة أخذ العينة*'],['receipt','تاريخ استلام العينة','date'],['ambient','درجة حرارة الجو المحيط (°م)','number'],['chillerTemp','حرارة الشيلر (°م)','number'],['cement','نوع الأسمنت*'],['cementContent','محتوى الأسمنت* (كجم/م٣)','number'],['spec28','مقاومة 28 يوم المطلوبة* (MPa)','number'],['tMin','حد أدنى لحرارة الخرسانة (°م)','number'],['tMax','حد أقصى لحرارة الخرسانة (°م)','number'],['sMin','حد أدنى للهبوط (مم)','number'],['sMax','حد أقصى للهبوط (مم)','number']];
var PID=new URLSearchParams(location.search).get('id')||'';
var QRT=(new URLSearchParams(location.search).get('truck')||'');
var me=null,pour=null,sites=[],trucks=[],sets=[],st='',agesPlan={},stopPoll=null,sources=[],pours=[],savingPour=false;
function num(v){var x=parseFloat(String(v==null?'':v).replace(',','.'));return isFinite(x)?x:NaN}
function esc(s){return PQ.esc(s)}
function chk(v,mn,mx){v=num(v);if(!isFinite(v))return null;mn=num(mn);mx=num(mx);if(!isFinite(mn)&&!isFinite(mx))return null;return !((isFinite(mn)&&v<mn)||(isFinite(mx)&&v>mx))}
/* ---- خلطات/درجات صفحة المحطة: مصدر معدلات الخامات (مفيش أي رقم مكتوب في الكود) ---- */
/* بيانات المحطة: من النسخة المحلية، ولو الجهاز مفيهوش خلطات بنقرا مستند المحطة من السحابة مرة واحدة (خطة بديلة) */
var STF=null;
function stationLocal(){try{return window.CCSt?CCSt.load():null}catch(e){return null}}
function stationD(){var d=stationLocal();if(d&&(d.grades||[]).length)return d;if(STF)return STF;return d||{materials:[],grades:[]}}
function loadStationFallback(){var d=stationLocal();if(d&&(d.grades||[]).length)return Promise.resolve('local');
 /* مش على الجهاز ده: النسخة المتزامنة من السحابة، وبعدها لقطة المحطة */
 return (typeof PQ.stationCloud==='function'?PQ.stationCloud():Promise.resolve(null)).then(function(c){
  if(c&&(c.grades||[]).length){STF={materials:c.materials||[],grades:c.grades||[],admLock:c.admLock||{}};return 'cloud'}
  return PQ.getDoc(PQ.labPath()+'/pq_meta/station').then(function(doc){
   if(!doc||!doc.json)return 'none';
   try{var j=JSON.parse(doc.json);if(j&&(j.grades||[]).length){STF={materials:j.materials||[],grades:j.grades||[],admLock:j.admLock||{}};return 'cloud'}}catch(e){}
   return 'none'},function(){return 'none'})}).catch(function(){return 'error'})}
function gradesList(){return (stationD().grades||[]).filter(function(g){return String(g.code||'').trim()})}
function gradeByCode(c){c=String(c||'').trim();if(!c)return null;return gradesList().filter(function(g){return String(g.code||'').trim()===c})[0]||null}
function gradeById(id){if(!id)return null;return (stationD().grades||[]).filter(function(g){return g.id===id})[0]||null}
function gradeRates(g){var d=stationD(),out=[];(d.materials||[]).forEach(function(m){var r=num(((g&&g.rates)||{})[m.id]);if(isFinite(r)&&r!==0)out.push({id:m.id,name:m.name||'',unit:m.unit||'',rate:r})});return out}
function r2(x){return x==null||!isFinite(x)?'':String(Math.round(x*100)/100)}
function pourVol(){return trucks.reduce(function(s,t){return s+(num(t.qty)||0)},0)}
/* نوع الخرسانة: قائمة اختيار من خلطات صفحة المحطة، والقيمة بتتخزن في نفس خانة f.mix */
function mixField(f,ro){
 var cur=String((f&&f.mix)||'').trim();var gs=gradesList();var codes=gs.map(function(g){return String(g.code||'').trim()});
 var other=!!cur&&codes.indexOf(cur)<0;
 var opts='<option value="">اختر الخلطة</option>'+gs.map(function(g){var c=String(g.code||'').trim();var has=gradeRates(g).length;
  return '<option value="'+esc(c)+'"'+(cur===c?' selected':'')+'>'+esc(c)+(g.desc?' — '+esc(g.desc):'')+(has?'':' (بدون معدلات)')+'</option>'}).join('')
  +(other?'<option value="'+esc(cur)+'" selected>'+esc(cur)+' (غير مسجلة في خلطات المحطة)</option>':'');
 if(ro)return '<div class="pq-f"><label>نوع الخرسانة / رقم الخلطة</label><input class="ro" readonly value="'+esc(cur)+'"></div>';
 return '<div class="pq-f"><label>نوع الخرسانة / رقم الخلطة</label><input type="hidden" data-f="mix" id="pq-mix" value="'+esc(cur)+'">'
  +(gs.length>6?'<input id="pq-mixq" placeholder="ابحث في الخلطات..." style="margin-bottom:4px">':'')
  +'<select id="pq-mixsel">'+opts+'</select>'
  +(other?'<div class="pq-mut" style="font-size:11px;color:var(--pq-red);font-weight:700;margin-top:4px">الخلطة دي محفوظة على الصبة بس مش مسجلة في «الخلطات والمعدلات» — اختار خلطة مسجلة عشان المسحوبات تتحسب.</div>':'')
  +(gs.length?'<div class="pq-mut" style="font-size:11px;margin-top:4px">القائمة من خلطات المحطة المسجلة في «الخلطات والمعدلات».</div>':'<div class="pq-mut" style="font-size:11px;color:var(--pq-red);font-weight:700;margin-top:4px">مفيش خلطات مسجلة في «الخلطات والمعدلات». عرّف الخلطات من صفحة المحطة الأول.</div>')
  +'</div>'}
function mixSync(){var s=document.getElementById('pq-mixsel'),hid=document.getElementById('pq-mix');
 if(!hid)return String((pour&&pour.f&&pour.f.mix)||'').trim();
 var out=s?s.value:String(hid.value||'').trim();hid.value=out;return out}
/* كارت كميات الخامات للصبة: معدل الدرجة × حجم الصبة الفعلي (مجموع الخلاطات) */
function drawMats(){var box=document.getElementById('pq-mats');if(!box)return;
 var code=mixSync();var vol=pourVol();var h='<div class="pq-card"><h2>كميات الخامات للصبة</h2>';
 if(!code){box.innerHTML=h+'<div class="pq-mut">اختر نوع الخرسانة من القائمة فوق، وكميات الخامات بتتحمل لوحدها من خلطة الدرجة في «الخلطات والمعدلات».</div></div>';return}
 var g=gradeByCode(code);
 if(!g){box.innerHTML=h+'<div class="pq-mut">«'+esc(code)+'» مش من خلطات صفحة المحطة، فمفيش معدلات خامات تتحسب عليها. لو دي درجة عندكم، ضيفها في «الخلطات والمعدلات» بمعدلاتها لكل م³.</div></div>';return}
 var cols=gradeRates(g);
 h+='<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:6px"><span class="pq-chip b" dir="ltr">'+esc(String(g.code||'').trim())+'</span>'
  +(g.desc?'<span class="pq-mut">'+esc(g.desc)+'</span>':'')+'<span class="pq-chip '+(vol?'g':'n')+'">حجم الصبة الفعلي: '+r2(vol)+' م³</span></div>';
 if(!cols.length){box.innerHTML=h+'<div class="pq-mut">الدرجة دي مالهاش معدلات خامات في «الخلطات والمعدلات»، فمفيش كميات تتحسب.</div></div>';return}
 h+='<div class="pq-tw"><table class="pq-tbl"><thead><tr><th>الخامة</th><th>الوحدة</th><th>المعدل / م³</th><th>الكمية للصبة</th></tr></thead><tbody>'
  +cols.map(function(c){return '<tr><td>'+esc(c.name)+'</td><td>'+esc(c.unit)+'</td><td>'+r2(c.rate)+'</td><td><b>'+(vol?r2(c.rate*vol):'—')+'</b></td></tr>'}).join('')
  +'</tbody></table></div>';
 h+='<div class="pq-mut" style="margin-top:6px">المعدلات من «الخلطات والمعدلات» في صفحة المحطة، والكمية = المعدل × حجم الصبة الفعلي (مجموع الخلاطات).'
  +(vol?'':' لسه مفيش خلاطات مسجلة على الصبة، فالكميات هتتحسب أول ما تتسجل أول خلاطة.')+'</div></div>';
 box.innerHTML=h}

function tStatus(t){if(t.rejected)return'مرفوضة';var f=pour.f||{};var a=chk(t.temp,f.tMin,f.tMax),b=chk(t.slump,f.sMin,f.sMax);if(a==null&&b==null)return'—';return(a===false||b===false)?'خارج':'ضمن'}
function editable(){if(!pour)return true;if(PQ.hasAny(['manager','quality']))return pour.status!=='approved';if(pour.status!=='open'&&pour.status!=='planned')return false;if(PQ.hasRole('dispatcher'))return true;return PQ.inSites(pour.site)||(pour.techs||[]).indexOf(me.email)>=0}
function loadAll(){if(!PID)return Promise.resolve();
 return PQ.getDoc(PQ.labPath()+'/pq_pours/'+PID).then(function(p){if(p&&!p.code&&navigator.onLine&&PQ.can('registerPour')&&p.status!=='approved'){return PQ.ensurePourCode(PID,p).then(function(){return p},function(){return p})}return p}).then(function(p){pour=p;
  return Promise.all([PQ.listColl(PQ.labPath()+'/pq_pours/'+PID+'/trucks',1000),PQ.listColl(PQ.labPath()+'/pq_pours/'+PID+'/sets',200)])}).then(function(r){trucks=r[0].sort(function(a,b){return(b.no||0)-(a.no||0)});sets=r[1]})}
/* ---------- header fields ---------- */
function hHead(){var f=(pour&&pour.f)||{},ro=!editable();
 var h='<div class="pq-card"><h2>بيانات الصبة والعينة</h2><div class="pq-grid c3">';
 h+='<div class="pq-f"><label>رقم تسلسل الصبة</label><input class="ro" readonly value="'+esc(pour?pour.disp:'(تلقائي بعد الحفظ)')+'"></div>';
 h+=pour?'<div class="pq-f"><label>كود العينة (المجموعة)</label><input class="ro" readonly dir="ltr" style="text-align:right;font-weight:800" value="'+esc(pour.code||'يتحدد عند الاتصال')+'"></div>':'<div class="pq-f"><label>كود العينة (المجموعة)</label><input class="ro" readonly value="(يتولد تلقائيا بعد الحفظ)"></div>';
 h+='<div class="pq-f"><label>تاريخ الصب*</label><input id="pq-date" type="date" value="'+esc(pour?pour.date:PQ.today())+'" '+(ro?'disabled':'')+'></div>';
 h+='<div class="pq-f"><label>الموقع* '+(me.role==='technician'?'<span class="pq-chip o">مقيد بمواقعك</span>':'')+'</label>'+(pour?'<input class="ro" readonly value="'+esc(pour.site||'')+'">':'<input id="pq-site" list="dl-sites" placeholder="اسم الموقع (اختر من المسجل أو اكتب جديدا)" value="'+esc(pour?pour.site:'')+'">')+'</div>';
 h+='</div><div class="pq-grid c3" style="margin-top:8px">'+FIELDS.map(function(fl){if(fl[0]==='mix')return mixField(f,ro);return '<div class="pq-f"><label>'+fl[1]+'</label><input data-f="'+fl[0]+'" type="'+(fl[2]||'text')+'" step="any" value="'+esc(f[fl[0]])+'" list="dl-'+fl[0]+'" '+(ro?'disabled':'')+'></div>'}).join('')+'</div>';
 var SRCF=[['srcCement','مصدر الأسمنت','أسمنت'],['srcSand','مصدر الرمل','رمل'],['srcAgg1','مصدر سن 1','سن 1'],['srcAgg2','مصدر سن 2','سن 2'],['srcWater','مصدر المياه','مياه'],['srcAdmix','الإضافات','إضافات']];
 h+='<div style="margin-top:8px"><label style="font-size:11.5px;font-weight:700;color:var(--pq-mut)">مصادر الخامات (من قائمة المحطة في صفحة اختبارات المواد)</label><div class="pq-grid c3" style="margin-top:5px">'+SRCF.map(function(sf){var opts=sources.filter(function(x){return x.mat===sf[2]});return '<div class="pq-f"><label>'+sf[1]+'</label><select data-sf="'+sf[0]+'" '+(ro?'disabled':'')+'><option value="">—</option>'+opts.map(function(x){return '<option'+(f[sf[0]]===x.name?' selected':'')+'>'+esc(x.name)+'</option>'}).join('')+'</select></div>'}).join('')+'</div></div>';
 h+='<div class="pq-f" style="margin-top:8px"><label>الفني المسجل</label><input class="ro" readonly value="'+esc(pour?pour.createdByName:(me.name||me.email))+'"></div>';
 h+='<div style="margin-top:10px"><label style="font-size:11.5px;font-weight:700;color:var(--pq-mut)">الأعمار المطلوبة للكسر (يوم) وعدد المكعبات لكل عمر — عينة الصبة</label><div id="pq-ages" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:5px"></div></div>';
 h+='<div id="pq-codes" class="pq-mut" style="margin-top:8px"></div>';
 if(!pour||editable())h+='<button class="pq-btn gr block" id="pq-save" style="margin-top:12px">'+(pour?'حفظ بيانات الصبة':'حفظ الصبة وفتح تسجيل الخلاطات')+'</button>';
 h+=dataLists();
 h+='</div>';return h}
function uniq(arr){var o={};arr.forEach(function(x){if(x)o[x]=1});return Object.keys(o)}
function dataLists(){
 var clients=uniq(sites.map(function(s){return s.client}).concat(pours.map(function(p){return p.f&&p.f.client})));
 var projects=uniq(sites.map(function(s){return s.project}).concat(pours.map(function(p){return p.f&&p.f.project})));
 var consultants=uniq(sites.map(function(s){return s.consultant}).concat(pours.map(function(p){return p.f&&p.f.consultant})));
 var mixers=uniq(pours.map(function(p){return p.f&&p.f.mixer}));
 var drivers=uniq(trucks.map(function(t){return t.driver}));
 function dl(id,items){return '<datalist id="'+id+'">'+items.map(function(x){return '<option value="'+esc(x)+'">'}).join('')+'</datalist>'}
 return dl('dl-sites',sites.map(function(s){return s.name}))+dl('dl-client',clients)+dl('dl-project',projects)+dl('dl-consultant',consultants)+dl('dl-mixer',mixers)+dl('dl-drivers',drivers)}
function drawAges(){var box=document.getElementById('pq-ages');if(!box)return;PQ.settings().then(function(st2){st=st2;var ages=st.ages&&st.ages.length?st.ages:[3,7,28];
 var plan=pour?(pour.agesPlan||{}):agesPlan;
 box.innerHTML=ages.map(function(a){var on=plan[a]!==undefined;return '<span class="pq-chip '+(on?'g':'n')+'" data-age="'+a+'" style="cursor:'+(editable()?'pointer':'default')+';font-size:13px">'+a+' يوم '+(on?'✓':'')+'</span>'+(on?'<input data-acnt="'+a+'" type="number" min="0" step="1" value="'+(plan[a]||0)+'" style="width:64px" title="عدد المكعبات" '+(editable()?'':'disabled')+'>':'')}).join('');
 [].forEach.call(box.querySelectorAll('[data-age]'),function(c){c.onclick=function(){if(!editable())return;var a=c.dataset.age;if(plan[a]!==undefined)delete plan[a];else plan[a]=1;if(pour)pour.agesPlan=plan;drawAges()}});
 [].forEach.call(box.querySelectorAll('[data-acnt]'),function(i){i.onchange=function(){plan[i.dataset.acnt]=Math.max(0,parseInt(i.value)||0)}});
 previewCodes()})}
function previewCodes(){var box=document.getElementById('pq-codes');if(!box)return;var plan=pour?(pour.agesPlan||{}):agesPlan;var disp=pour?(pour.code||pour.disp):'WSM n-A '+PQ.today().slice(0,4);var out=[];
 Object.keys(plan).forEach(function(a){var n=plan[a]||0;for(var i=0;i<n;i++)out.push(disp+' · '+a+'d-A'+(i+1))});
 box.innerHTML=out.length?'أكواد المكعبات (تلقائي): '+out.map(esc).join(' · '):''}
/* ---------- trucks ---------- */
function hTrucks(){if(!pour)return'';var ro=!editable();
 if(!trucks.length)return '<div class="pq-card"><h2>خلاطات الصبة <span class="pq-chip b" style="direction:ltr">SMC-PR-08-F03</span></h2>'
  +'<div class="pq-mut" style="margin:6px 0 10px">لسه مفيش عربيات مسجلة على الصبة دي. سجّل أول عربية، وبعدها يظهر هنا جدول الخلاطات والإجماليات والبحث.</div>'
  +(ro?'':'<button class="pq-btn gr" id="pq-tadd">+ إضافة خلاطة</button>')+'</div>';
 var h='<div class="pq-card"><h2>خلاطات الصبة <span class="pq-chip b" style="direction:ltr">SMC-PR-08-F03</span></h2>';
 var tot=trucks.reduce(function(s,t){return s+(num(t.qty)||0)},0),smpl=sets.length;
 h+='<div class="pq-grid c3" style="margin-bottom:10px"><div class="pq-stat"><div class="n">'+trucks.length+'</div><div class="t">عدد الخلاطات</div></div><div class="pq-stat"><div class="n">'+tot.toFixed(1)+' م³</div><div class="t">إجمالي الكمية (تلقائي)</div></div><div class="pq-stat"><div class="n">'+smpl+'</div><div class="t">عينات مأخوذة</div></div></div>';
 h+='<input id="pq-search" placeholder="بحث برقم السيارة أو المسلسل..." style="border:1px solid #cbd5e1;border-radius:8px;padding:8px 10px;font:13px Cairo,system-ui;width:100%;margin-bottom:10px">';
 h+='<div id="pq-tlist"></div>';
 if(!ro)h+='<button class="pq-btn gr" id="pq-tadd">+ إضافة خلاطة</button>';
 h+='<div class="pq-note" style="margin-top:10px">لا يوجد حد أقصى لعدد الخلاطات: إذا بلغت الصبة 100 خلاطة أو أكثر فتُسجَّل كل خلاطة بسرعة بنفس الترقيم التلقائي، ويجد البحث أي خلاطة برقمها. إجمالي كمية الصبة يُحسب تلقائيا من مجموع الخلاطات ويُحدَّث مع كل إضافة أو تعديل أو حذف. إذا انقطع الإنترنت تُحفظ الخلاطة على الجوال وتُرفع تلقائيا عند عودته.</div></div>';
 return h}
function truckCard(t){var stt=tStatus(t);var setsT=sets.filter(function(s){return s.truckNo===t.no});
 var cls=stt==='خارج'?'r':(stt==='ضمن'?'g':'n');
 var h='<div class="pq-rowcard" data-no="'+t.no+'"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><div><b style="font-size:15px">#'+t.no+' · خلاطة '+esc(t.plate||'')+'</b>'+(t.driver?' <span class="pq-mut">'+esc(t.driver)+'</span>':'')+' ';
 if(setsT.length)h+='<span class="pq-chip b">'+setsT.length+' عينة</span>';else h+='<span class="pq-chip n">بدون عينة</span>';
 h+=' <span class="pq-chip '+cls+'">'+(stt==='—'?'—':stt+' الحدود')+'</span>'+(t.offline?'<span class="pq-chip y">لم ترفع</span>':'')+(function(){var R2=me.role||'',isM=(R2==='manager'||R2==='quality'),m=[];
  if(R2==='technician'){if(!t.arr)m.push('وصول');if(!(t.start||t.pourAt))m.push('بدء');if(!t.fin)m.push('انتهاء');if(!t.temp)m.push('حرارة الوصول');if(!t.slump)m.push('هبوط الموقع')}
  else if(R2==='operator'||R2==='dispatcher'){if(!t.plate)m.push('رقم السيارة');if(!t.qty)m.push('الكمية');if(!t.load)m.push('وقت التحميل');if(!t.tempPlant)m.push('حرارة المحطة');if(!t.slumpPlant)m.push('هبوط المحطة')}
  if(isM){if(!t.cubesTaken)m.push('مكعبات');if(!t.stopMin)m.push('توقفات');if(!t.problems)m.push('مشاكل')}
  return m.length?'<span class="pq-chip y">ناقص عند دورك: '+esc(m.join(' · '))+'</span>':''})()+'</div>';
 if(!t.offline&&editable()&&(PQ.hasAny(['manager','quality','dispatcher','operator'])||t.by===me.email))h+='<div><button class="pq-btn ghost sm" data-edit="'+t.no+'">E</button> <button class="pq-btn ghost sm" data-del="'+t.no+'" style="color:var(--pq-red);border-color:var(--pq-red)">X</button></div>';
 h+='<div><button class="pq-btn ghost sm" data-dn="'+t.no+'" title="SMC-PR-08-F24">إذن تسليم</button></div></div><div class="pq-mut" style="margin-top:4px">تحميل '+esc(t.load||'—')+' · وصول '+esc(t.arr||'—')+' · بدء الصب '+esc(t.start||t.pourAt||'—')+' · انتهاء الصب '+esc(t.fin||'—')+(t.stopMin?' · توقف <b style="color:var(--pq-amber)">'+esc(t.stopMin)+' د'+(t.stopReason?' ('+esc(t.stopReason)+')':'')+'</b>':'')+'</div>';
 h+='<div style="font-size:13.5px;margin-top:3px">الكمية <b>'+esc(t.qty||'—')+' م³</b> · الحرارة <b>'+esc(t.temp||'—')+' °م</b>'+(t.tempPlant?' <span class="pq-mut">(محطة '+esc(t.tempPlant)+' · فرق '+((+t.temp)-(+t.tempPlant)>=0?'+':'')+((+t.temp)-(+t.tempPlant)).toFixed(0)+'°)</span>':'')+' · الهبوط <b>'+esc(t.slump||'—')+' مم</b>'+(t.cubesTaken?' · مكعبات الموقع <b>'+esc(t.cubesTaken)+'</b>':'')+(t.slumpPlant?' <span class="pq-mut">(محطة '+esc(t.slumpPlant)+' · فرق '+((+t.slump)-(+t.slumpPlant))+' مم)</span>':'')+'</div>';
 if(t.readings&&t.readings.length)h+='<div class="pq-mut" style="margin-top:3px">قياسات الفنيين: '+t.readings.map(function(r){return esc(r.byName||r.by)+' ('+esc(r.at||'')+(r.slump?' هبوط '+esc(r.slump):'')+(r.temp?' حرارة '+esc(r.temp):'')+')'}).join(' · ')+'</div>';
 if(t.scans&&t.scans.length)h+='<div class="pq-mut" style="margin-top:3px">مسح QR: '+t.scans.map(function(x){return esc(x.byName||x.by)+' '+esc(x.at||'')}).join(' · ')+'</div>';
 if(t.admixL||t.castMethod||t.vibrator||t.pumpOp||t.returnedM3||t.wasteM3||t.problems)h+='<div class="pq-mut" style="margin-top:3px">'+[t.castMethod?'الصب: '+esc(t.castMethod):'',t.admixL?'إضافات '+esc(t.admixL)+' لتر':'',t.pumpOp?'مشغل المضخة: '+esc(t.pumpOp):'',t.vibrator?'الهزاز: '+esc(t.vibrator):'',t.returnedM3?'مرتجع '+esc(t.returnedM3)+' م³':'',t.wasteM3?'هالك '+esc(t.wasteM3)+' م³':'',t.problems?'مشاكل: '+esc(t.problems):''].filter(Boolean).join(' · ')+'</div>';
 if(t.rejected)h+='<div style="color:var(--pq-red);font-size:12.5px;margin-top:3px">خلاطة مرفوضة'+(t.rejectReason?': '+esc(t.rejectReason):'')+'</div>';
 if(setsT.length)h+='<div class="pq-mut" style="margin-top:3px">مكعبات '+setsT.map(function(s){return(s.cubeCodes||[]).map(function(c){return esc(c)}).join(' ')}).join(' · ')+'</div>';
 if(t.note)h+='<div style="color:var(--pq-red);font-size:12.5px;margin-top:3px">ملاحظة: '+esc(t.note)+'</div>';
 h+='<div class="pq-mut" style="margin-top:3px">سجّلها: '+esc(t.byName||t.by||'')+'</div></div>';return h}
function drawTList(){var box=document.getElementById('pq-tlist');if(!box)return;var q=(document.getElementById('pq-search')||{}).value||'';q=q.trim();
 var list=trucks;if(q)list=trucks.filter(function(t){return String(t.plate||'').indexOf(q)>=0||String(t.no).indexOf(q)>=0});
 box.innerHTML=list.length?list.map(truckCard).join(''):'<p class="pq-mut">لا توجد خلاطات بعد.</p>';
 [].forEach.call(box.querySelectorAll('[data-del]'),function(b){b.onclick=function(){if(!confirm('حذف الخلاطة #'+b.dataset.del+'؟'))return;
   PQ.delDoc(PQ.labPath()+'/pq_pours/'+PID+'/trucks/'+b.dataset.del).then(function(){return recalcTotals()}).then(reload)}});
 [].forEach.call(box.querySelectorAll('[data-dn]'),function(b){b.onclick=function(){var t=trucks.filter(function(x){return String(x.no)===b.dataset.dn})[0];if(t)PQForms.deliveryNote(pour,t,trucks)}});
 [].forEach.call(box.querySelectorAll('[data-edit]'),function(b){b.onclick=function(){var t=trucks.filter(function(x){return String(x.no)===b.dataset.edit})[0];if(t)truckForm(t)}})}
function truckForm(t){var isNew=!t;t=t||{};var wrap=document.createElement('div');wrap.className='pq-card pq-dlg';wrap.style.border='2px solid var(--pq-navy)';
 var ages=(st.ages&&st.ages.length?st.ages:[3,7,28]);
 var fromQr=(QRT&&!isNew&&String(t.no)===String(QRT));
 /* كل دور بيكتب حقوله هو: الفني بيانات العربية والأوقات وحرارة وهبوط المحطة، والموقع (العميل) حرارة الوصول وهبوط الموقع،
    والمعمل المكعبات والتوقفات والرفض والمشاكل. الحقول اللي مش من دور المستخدم مبتظهرش ومبتتبعتش في الحفظ. */
 var R=me.role||'',isMgr=(R==='manager'||R==='quality');
 /* the plant computer (مشرف التنفيذ / مشغل المحطة) writes the plant side only; the site technician writes the site side.
    Manager and quality see both. Nothing the other side owns is shown here, so a save can never wipe it. */
 var isPlant=(R==='dispatcher'||R==='operator');
 var canPlant=isMgr||isPlant;
 var canSite=isMgr||R==='technician';
 var canLab=isMgr;
 function fld(id,label,val,type,step,extra){return '<div class="pq-f"><label>'+label+'</label><input id="'+id+'"'+(type?' type="'+type+'"':'')+(step?' step="'+step+'"':'')+' value="'+esc(val||'')+'">'+(extra||'')+'</div>'}
 function sel(id,label,val,opts){return '<div class="pq-f"><label>'+label+'</label><select id="'+id+'">'+opts.map(function(o){return '<option value="'+esc(o[0])+'"'+(String(val||'')===String(o[0])?' selected':'')+'>'+esc(o[1])+'</option>'}).join('')+'</select></div>'}
 function sec(title,note,inner){return '<div style="border:1px solid var(--pq-line);border-radius:10px;padding:10px;margin-bottom:10px"><div style="font-weight:800;font-size:13.5px">'+title+'</div><div class="pq-mut" style="font-size:11.5px;margin:2px 0 8px">'+note+'</div><div class="pq-grid c2">'+inner+'</div></div>'}
 var h='<h2>'+(isNew?'إضافة خلاطة':'تعديل خلاطة #'+(t.no||''))+'</h2>';
 if(fromQr)h+='<div class="pq-note" style="border:1.5px solid #16a34a;background:#f0fdf4;margin-bottom:8px"><b>اتحمّل من إخطار التسليم (مسح QR):</b> رقم السيارة '+esc(t.plate||'—')+' · السائق '+esc(t.driver||'—')+' · الكمية '+esc(t.qty||'—')+' م³ · نوع الخلطة '+esc((pour&&pour.f&&pour.f.mix)||t.mix||'—')+' · وقت التحميل '+esc(t.load||'—')+(t.leftAt?' · وقت الخروج من المحطة '+esc(t.leftAt):'')+' · وقت الوصول للموقع '+esc(t.arr||'—')+' · حرارة المحطة '+esc(t.tempPlant||'—')+' °م · هبوط المحطة '+esc(t.slumpPlant||'—')+' مم.<br>الباقي عليك: بدء وانتهاء الصب، الهبوط وحرارة الوصول، الإضافات وأسبابها، التوقف والملاحظات — خاناتهم فاضية تحت.</div>';
 h+='<div class="pq-mut" style="font-size:12px;margin-bottom:8px">كل دور بيكتب حقوله هو. الحفظ مش بيطلب أي خانة من دور تاني: الفني بيانات العربية والأوقات وقراءات الموقع، والمعمل التوقفات والرفض والمشاكل والعينات.</div>';
 if(canPlant)h+=sec('بيانات العربية — المحطة','رقم السيارة والسائق والكمية ووقت التحميل، وقراءات المحطة.',
  fld('tf-plate','رقم السيارة',t.plate)+fld('tf-driver','اسم السائق',t.driver)+fld('tf-qty','الكمية (م³)',t.qty,'number','any')
  +fld('tf-load','وقت التحميل',t.load,'time')+fld('tf-tempPlant','حرارة المحطة (°م)',t.tempPlant,'number','any')+fld('tf-slumpPlant','هبوط المحطة (مم)',t.slumpPlant,'number','any'));
 if(canSite)h+=sec('بيانات الموقع — فني المعمل','وقت الوصول وبدء وانتهاء الصب وحرارة وهبوط الموقع. الخانات دي بتاعة الفني في الموقع فقط.',
  fld('tf-arr','وقت الوصول',t.arr,'time')+fld('tf-start','بدء الصب',t.start||t.pourAt,'time')+fld('tf-fin','وقت انتهاء الصب',t.fin,'time')
  +fld('tf-temp','حرارة الوصول (°م)',t.temp,'number','any')
  +'<div class="pq-f"><label>هبوط الموقع (مم)</label><input id="tf-slump" type="number" step="any" value="'+esc(t.slump||'')+'">'+((pour&&pour.f&&(pour.f.sMin||pour.f.sMax))?'<div class="pq-mut" style="font-size:11px">مدى المواصفة للهبوط: '+(pour.f.sMin||'—')+' إلى '+(pour.f.sMax||'—')+' مم (من مواصفات الصبة)</div>':'')+'</div>');
 if(canPlant)h+='<details style="margin-bottom:10px" open><summary style="cursor:pointer;font-weight:700;font-size:12.5px">بيانات المحطة — أعطال وإضافات وتأخير</summary><div class="pq-grid c2" style="margin-top:8px">'
  +sel('tf-plantIssue','ما حدث في المحطة؟',t.plantIssue,[['','لا شيء'],['عطل خلاطة','عطل الخلاطة'],['إضافة مواد','إضافة مواد / لترات'],['تأخير العربية','تأخير العربية بسبب المحطة'],['مشكلة أخرى','مشكلة أخرى']])
  +fld('tf-plantDelayMin','تأخير بسبب المحطة (دقيقة)',t.plantDelayMin,'number','any')
  +fld('tf-plantAddL','لترات مضافة بالمحطة',t.plantAddL,'number','any')
  +fld('tf-plantIssueNote','تفاصيل ما حدث في المحطة',t.plantIssueNote)+'</div></details>';
 if(canSite)h+='<details style="margin-bottom:10px"><summary style="cursor:pointer;font-weight:700;font-size:12.5px">بيانات الموقع الإضافية (اختياري)</summary><div class="pq-grid c2" style="margin-top:8px">'
  +sel('tf-castMethod','طريقة الصب',t.castMethod,[['','—'],['مضخة','مضخة'],['مزراب','مزراب']])+fld('tf-pumpOp','مشغل المضخة',t.pumpOp)
  +sel('tf-vibrator','استخدام الهزاز',t.vibrator,[['','—'],['تم','تم'],['لم يتم','لم يتم'],['ليس بصورة جيدة','ليس بصورة جيدة']])
  +fld('tf-stopMin','توقف في الموقع (دقيقة)',t.stopMin,'number','any')+fld('tf-stopReason','سبب التوقف',t.stopReason)
  +fld('tf-problems','مشاكل حدثت بالموقع',t.problems)+fld('tf-note','ملاحظات',t.note)+'</div></details>';
 if(canLab)h+='<details style="margin-bottom:10px"><summary style="cursor:pointer;font-weight:700;font-size:12.5px">بيانات المعمل والمرتجعات (اختياري)</summary><div class="pq-grid c2" style="margin-top:8px">'
  +sel('tf-rejected','رفض الخلاطة؟',t.rejected?true:'',[['','لا'],['1','مرفوضة']])+fld('tf-rejectReason','سبب الرفض',t.rejectReason)
  +fld('tf-admixL','إضافات باللتر (للخلاطة)',t.admixL,'number','any')
  +fld('tf-returnedM3','خرسانة مرتجعة (م³)',t.returnedM3,'number','any')+fld('tf-wasteM3','الهالك التقديري (م³)',t.wasteM3,'number','any')+'</div></details>';
 if(canSite&&isNew)h+='<div style="margin-top:10px;border:1.5px solid #c4b5fd;border-radius:10px;padding:10px"><label style="font-weight:800;font-size:13.5px">أُخذت من هذه الخلاطة عينة؟ (بيتسجل هنا مرة واحدة، وهو مكان عدد المكعبات) <span class="pq-chip b" id="tf-swtch" style="cursor:pointer">لا</span></label><div id="tf-samp" style="display:none;margin-top:8px"><div style="display:flex;gap:8px;flex-wrap:wrap" id="tf-agecnt">'+ages.map(function(a){return '<span class="pq-f" style="min-width:90px"><label>'+a+' يوم: عدد</label><input data-ta="'+a+'" type="number" min="0" step="1" value="0"></span>'}).join('')+'</div><div class="pq-mut" style="margin-top:6px">أكواد المكعبات تُولَّد تلقائيا مربوطة بالصبة، ومواعيد الكسر تدخل في تنبيهات المختبر.</div></div></div>';
 h+='<div style="display:flex;gap:8px;margin-top:12px"><button class="pq-btn gr" id="tf-save">'+(isNew?'حفظ وإضافة الخلاطة التالية':'حفظ التعديل')+'</button><button class="pq-btn ghost" id="tf-cancel">إلغاء</button></div>';
 wrap.innerHTML=h;
 root.insertBefore(wrap,root.children[1]);wrap.scrollIntoView({behavior:'smooth'});
 var sampled=false;var sw=wrap.querySelector('#tf-swtch');if(sw)sw.onclick=function(){sampled=!sampled;sw.textContent=sampled?'نعم':'لا';sw.className='pq-chip '+(sampled?'b':'n');wrap.querySelector('#tf-samp').style.display=sampled?'':'none'};
 wrap.querySelector('#tf-cancel').onclick=function(){wrap.remove()};
 wrap.querySelector('#tf-save').onclick=function(){
  function v(id){var el=wrap.querySelector('#'+id);return el?el.value.trim():null}
  function has(id){return !!wrap.querySelector('#'+id)}
  var MAP=[['tf-plate','plate'],['tf-driver','driver'],['tf-qty','qty'],['tf-load','load'],['tf-arr','arr'],['tf-start','start'],['tf-fin','fin'],
   ['tf-tempPlant','tempPlant'],['tf-slumpPlant','slumpPlant'],['tf-temp','temp'],['tf-slump','slump'],['tf-cubes','cubesTaken'],
   ['tf-stopMin','stopMin'],['tf-stopReason','stopReason'],['tf-rejectReason','rejectReason'],['tf-admixL','admixL'],
   ['tf-problems','problems'],['tf-note','note'],['tf-castMethod','castMethod'],['tf-pumpOp','pumpOp'],['tf-vibrator','vibrator'],
   ['tf-returnedM3','returnedM3'],['tf-wasteM3','wasteM3'],
   ['tf-plantIssue','plantIssue'],['tf-plantDelayMin','plantDelayMin'],['tf-plantAddL','plantAddL'],['tf-plantIssueNote','plantIssueNote']];
  /* بنبعت الحقول اللي ظاهرة للمستخدم بس — عشان حفظ الفني ميمسحش بيانات المعمل أو الموقع */
  var rec={};MAP.forEach(function(p){if(has(p[0]))rec[p[1]]=v(p[0])});
  if(isNew&&pour&&pour.f&&pour.f.mix&&!rec.mix)rec.mix=pour.f.mix;
  if(has('tf-start'))rec.pourAt=rec.start;
  if(has('tf-rejected'))rec.rejected=!!v('tf-rejected');
  if(has('tf-plate')&&!rec.plate)return alert('اكتب رقم السيارة.');
  if(has('tf-qty')&&!rec.qty)return alert('اكتب الكمية بالمتر المكعب.');
  if(isNew){var ageCnt={};var anySample=false;[].forEach.call(wrap.querySelectorAll('[data-ta]'),function(i){var n=parseInt(i.value)||0;if(n>0){ageCnt[i.dataset.ta]=n;anySample=true}});if(!sampled)anySample=false;
   addTruck(rec,anySample?ageCnt:null).then(function(r){wrap.remove();if(r&&r.no&&(isPlant||isMgr))return truckHandover(r.no).then(reload,reload);reload()},function(e){alert('فشل الحفظ: '+(e&&e.message||e))})}
  else{PQ.patchDoc(PQ.labPath()+'/pq_pours/'+PID+'/trucks/'+t.no,rec).then(function(){return recalcTotals()}).then(function(){wrap.remove();reload()},function(e){alert('فشل الحفظ: '+(e&&e.message||e))})}}}
function truckWrites(rec,no){var C=CCVer.cfg();var base='projects/'+C.projectId+'/databases/(default)/documents'+PQ.labPath()+'/pq_pours/'+PID;
 var o={};Object.keys(rec).forEach(function(k){if(k==='offline'||k==='_ageCnt'||k==='_queued'||k==='lid')return;o[k]=rec[k]});o.no=no;o.lab=PQ.lab();
 var f={};Object.keys(o).forEach(function(k){f[k]=(function enc2(v){if(v==null)return{nullValue:null};if(typeof v==='boolean')return{booleanValue:v};if(typeof v==='number')return Number.isInteger(v)?{integerValue:String(v)}:{doubleValue:v};return{stringValue:String(v)}})(o[k])});
 var qty=parseFloat(o.qty)||0;
 return[{update:{name:base+'/trucks/'+no,fields:f},currentDocument:{exists:false}},{transform:{document:base,fieldTransforms:[{fieldPath:'truckCount',increment:{integerValue:'1'}},{fieldPath:'totalQty',increment:{doubleValue:qty}}]}}]}
/* an offline truck is kept locally with a local id and gets its real number (atomic counter shared by all technicians) only when it uploads, so two technicians can never write the same truck number */
function queueTruck(rec,ageCnt){var pend=PQ.jget('cc-pq-pendtrucks',{});var list=pend[PID]=pend[PID]||[];
 var maxNo=trucks.reduce(function(m,t){return Math.max(m,+t.no||0)},0);
 rec.lid='L'+Date.now()+'_'+Math.floor(Math.random()*1e6);rec.no=maxNo+list.length+1;rec.by=me.email;rec.byName=me.name||me.email;rec.at=Date.now();rec.offline=true;rec._ageCnt=ageCnt||null;
 list.push(rec);PQ.jset('cc-pq-pendtrucks',pend);return Promise.resolve({offline:true})}
function addTruck(rec,ageCnt){
 if(!navigator.onLine)return queueTruck(rec,ageCnt);
 return PQ.nextTruckNo(PID).then(function(no){rec.no=no;rec.by=me.email;rec.byName=me.name||me.email;rec.at=Date.now();
  return PQ.enqueueOrCommit(truckWrites(rec,no)).then(function(r){
   if(r&&r.offline){var pend=PQ.jget('cc-pq-pendtrucks',{});rec.offline=true;rec._queued=true;rec._ageCnt=ageCnt||null;(pend[PID]=pend[PID]||[]).push(rec);PQ.jset('cc-pq-pendtrucks',pend);return r}
   if(ageCnt)return makeSets(no,ageCnt).then(function(){return{no:no}});return{no:no}})},function(e){if(!navigator.onLine||e instanceof TypeError)return queueTruck(rec,ageCnt);throw e})}
/* بعد حفظ الخلاطة في المحطة بقت شغل الموقع: تتحول لفني المعمل ويوصله تنبيه إن فيه خلاطة في الطريق */
function truckHandover(no){
 var now=Date.now(),at=PQ.fmtTime(now);
 var rec={state:'loaded',stateLog:[{s:'loaded',ts:now,at:at,by:PQ.email(),byName:(me&&me.name)||PQ.email()}]};
 return PQ.patchDoc(PQ.labPath()+'/pq_pours/'+PID+'/trucks/'+no,rec).then(function(){
  return PQ.audit('truck-handover',PID+'/'+no,'تحويل خلاطة #'+no+' من المحطة إلى فني المعمل');
 }).then(function(){
  var techs=(pour&&pour.techs)||[],tx='خلاطة جديدة في الطريق: خلاطة #'+no+' — صبة '+((pour&&pour.disp)||'');
  var ch=Promise.resolve();
  techs.forEach(function(t){ch=ch.then(function(){return PQ.notify(t,'truck-way',tx,{ref:PID})})});
  return ch}).catch(function(){})}
/* after the connection returns and queued trucks upload, create their sample sets then clear the pending list */
function processPendSets(){if(!navigator.onLine)return Promise.resolve();
 var all=PQ.jget('cc-pq-pendtrucks',{});var list=(all[PID]||[]).slice();if(!list.length)return Promise.resolve();
 var need=list.some(function(t){return t._ageCnt});
 var pre=(need&&!pour)?PQ.getDoc(PQ.labPath()+'/pq_pours/'+PID).then(function(d){if(d)pour=d}).catch(function(){}):Promise.resolve();
 function drop(t){var a=PQ.jget('cc-pq-pendtrucks',{});a[PID]=(a[PID]||[]).filter(function(x){return t.lid?x.lid!==t.lid:!(x._queued&&x.no===t.no)});PQ.jset('cc-pq-pendtrucks',a)}
 return pre.then(function(){var chain=Promise.resolve();list.forEach(function(t){chain=chain.then(function(){
   var step=t._queued?Promise.resolve(t.no):PQ.nextTruckNo(PID).then(function(no){t.no=no;return PQ.enqueueOrCommit(truckWrites(t,no)).then(function(r){if(r&&r.offline)throw new Error('offline');return no})});
   return step.then(function(no){if(!trucks.some(function(x){return x.no===no&&!x.offline}))trucks.unshift(t);return(t._ageCnt&&pour)?makeSets(no,t._ageCnt).catch(function(){}):0}).then(function(){drop(t)})})});
  return chain.catch(function(){})})}
window.addEventListener('online',function(){PQ.flush().then(function(){return processPendSets()}).then(function(){reload()})});
function makeSets(truckNo,ageCnt,cubesTaken){return PQ.getDoc(PQ.labPath()+'/pq_pours/'+PID+'/m/meta').then(function(m){var setSeq=((m&&m.setSeq)||0);
 var chain=Promise.resolve();var grpCode=pour.code||'';Object.keys(ageCnt).forEach(function(age){if(age==='_g')return;var n=ageCnt[age];if(!n)return;
  chain=chain.then(function(){return PQ.incr(PQ.labPath()+'/pq_pours/'+PID+'/m/meta','setSeq',1).then(function(sn){var letter=String.fromCharCode(64+sn);
   var baseC=grpCode||pour.disp;var codes=[];for(var i=0;i<n;i++)codes.push(baseC+' · '+age+'d-'+letter+(i+1));
   var sid='S'+('0000'+sn).slice(-4);
   return PQ.createDoc(PQ.labPath()+'/pq_pours/'+PID+'/sets',sid,{sampleCode:(grpCode||('S-'+pour.disp.replace(/^[^-]+-/,'')))+' · '+age+'d-'+letter,group:grpCode,setNo:'C-'+('00'+sn).slice(-2),truckNo:truckNo,plate:(trucks.filter(function(t){return t.no===truckNo})[0]||{}).plate||'',age:+age,count:n,cubeCodes:codes,due:PQ.addDays(pour.date,+age),cubesTaken:(cubesTaken||''),lab:PQ.lab(),stage:'cast',history:[{stage:'cast',at:Date.now(),by:me.email}],by:me.email,at:Date.now()}).then(function(){
    var cchain=Promise.resolve();codes.forEach(function(cd,ci){cchain=cchain.then(function(){return PQ.createDoc(PQ.labPath()+'/pq_pours/'+PID+'/sets/'+sid+'/cubes',String(ci+1),{code:cd,age:+age,due:PQ.addDays(pour.date,+age),weight:'',a:'',b:'',h:'',loadKn:'',mpa:''})})});return cchain})})})});
 return chain})}
function recalcTotals(){return PQ.listColl(PQ.labPath()+'/pq_pours/'+PID+'/trucks',1000).then(function(ts){var tot=ts.reduce(function(s,t){return s+(parseFloat(t.qty)||0)},0);
 return PQ.patchDoc(PQ.labPath()+'/pq_pours/'+PID,{truckCount:ts.length,totalQty:Math.round(tot*100)/100,updatedAt:Date.now()})})}
function mergePend(){var all=PQ.jget('cc-pq-pendtrucks',{});var pend=PID?(all[PID]||[]):[];if(!pend.length)return;var live={};trucks.forEach(function(t){live[t.no]=1});trucks=trucks.filter(function(t){return!t.offline});pend.forEach(function(t){trucks.unshift(t)})}
function reload(){return loadAll().then(function(){mergePend();draw()},showError)}
/* ---------- photos ---------- */
function hPhotos(){if(!pour)return'';var ro=!PQ.can('photos');return '<div class="pq-card"><h2>صور الصبة</h2><div id="pq-ph" style="display:flex;gap:8px;flex-wrap:wrap"></div>'+(ro?'':'<input type="file" id="pq-phf" accept="image/*" multiple style="margin-top:8px"><div class="pq-mut">الصور تُضغط تلقائيا قبل الرفع.</div>')+'</div>'}
function drawPhotos(){PQ.listColl(PQ.labPath()+'/pq_pours/'+PID+'/photos',50).then(function(ps){var box=document.getElementById('pq-ph');if(!box)return;
 ps=ps.filter(function(p){return p.kind!=='device'});box.innerHTML=ps.map(function(p){return '<div style="width:110px"><img src="'+esc(PQ.imgSrc(p.data))+'" style="width:110px;height:82px;object-fit:cover;border-radius:8px;border:1px solid var(--pq-line)"><div class="pq-mut" style="font-size:10.5px">'+esc(p.byName||p.by||'')+'</div></div>'}).join('')||'<span class="pq-mut">لا توجد صور.</span>'}).catch(function(){})}
function wirePhotos(){var f=document.getElementById('pq-phf');if(!f)return;f.onchange=function(){[].forEach.call(f.files,function(file){var rd=new FileReader();
 rd.onload=function(){var img=new Image();img.onload=function(){var cv=document.createElement('canvas');var sc=Math.min(1,900/Math.max(img.width,img.height));cv.width=img.width*sc;cv.height=img.height*sc;cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);
  var data=cv.toDataURL('image/jpeg',0.7);if(data.length>900000)return alert('الصورة كبيرة حتى بعد الضغط، جرب صورة أصغر.');
  PQ.createDoc(PQ.labPath()+'/pq_pours/'+PID+'/photos',null,{data:data,by:me.email,byName:me.name||me.email,at:Date.now()}).then(drawPhotos)};img.src=rd.result};rd.readAsDataURL(file)});f.value=''}}
/* ---------- assemble ---------- */
function admLockWarn(){
 try{
  var lock=((stationD()||{}).admLock||{}).productId||'';
  if(!lock)return '';
  var used=((pour.mix&&pour.mix.admixtures)||[]).map(function(a){return {id:a.productId||'',name:a.productName||a.name||''}});
  if(!used.length)return '';
  var bad=used.filter(function(u){return u.id&&u.id!==lock});
  if(!bad.length)return '<div class="pq-card" style="border-color:#15803d"><b style="color:#15803d">الإضافة مطابقة للمنتج المعتمد للمحطة.</b><div style="font-size:12px;color:#475569;margin-top:4px">المعتمد: '+esc(lock)+'</div></div>';
  return '<div class="pq-card" style="border-color:#b91c1c;background:#fef2f2"><b style="color:#b91c1c">تنبيه: الصبة استخدمت منتج إضافة غير المعتمد للمحطة.</b><div style="font-size:12px;color:#475569;margin-top:4px">المعتمد: '+esc(lock)+' — المستخدم: '+esc(bad.map(function(u){return u.name||u.id}).join('، '))+'</div></div>';
 }catch(e){return ''}
}
function pqsCard(){if(!pour||!window.PQS)return '';return PQS.card(pour,me)}
/* ---------- the whole pour on one page: a status bar on top, then one collapsible section per part ---------- */
function autoNote(){
 if(!pour||!pour.autoClosed)return '';
 var why=(window.PQS&&PQS.closeReasonText)?PQS.closeReasonText(pour.closeReason):'';
 var at=pour.closedAt||pour.autoClosedAt;
 return '<div class="pq-note blue" style="margin-top:8px">أُغلقت الصبة تلقائياً '+(at?'الساعة '+PQ.fmtTime(at)+' ':'')+why+'، والسجل مكتوب باسم «إغلاق تلقائي». لو محتاج تعديل استخدم «إعادة فتح الصبة».</div>'}
function hBar(){
 if(!pour)return '';
 var st=pour.status;
 var chip=st==='open'?'<span class="pq-chip g">جارية</span>':(st==='approved'?'<span class="pq-chip b">✓ معتمدة</span>':'<span class="pq-chip y">مغلقة - للمراجعة</span>');
 var tot=trucks.reduce(function(s,t){return s+(num(t.qty)||0)},0);
 var h='<div class="pq-card" style="border:2px solid var(--pq-navy)">';
 h+='<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center"><b style="font-size:16px">'+esc(pour.disp)+' · '+esc(pour.site||'')+'</b><span style="display:flex;gap:5px;flex-wrap:wrap">'+chip+(pour.autoClosed?'<span class="pq-chip o">أُغلقت تلقائياً</span>':'')+'</span></div>';
 h+='<div class="pq-mut" style="margin-top:4px">'+esc((pour.f&&pour.f.structure)||'')+' · '+esc((pour.f&&pour.f.mix)||'')+' · '+trucks.length+' خلاطة · '+tot.toFixed(1)+' م³ · '+sets.length+' عينة</div>';
 if(window.PQS){var tn=PQS.techNames(pour);if(tn.length)h+='<div style="margin-top:5px;font-size:12.5px">المسندون: '+tn.map(function(n){return '<span class="pq-chip b">'+esc(n)+'</span>'}).join('')+'</div>'}
 h+=autoNote();
 var b='';
 if(st==='open'&&(me.role==='quality'||PQ.hasRole('manager')))b+='<button class="pq-btn" id="pq-close">إغلاق الصبة وإصدار التقرير</button>';
 if((st==='closed'&&PQ.hasAny(['manager','quality','dispatcher','operator']))||(st==='approved'&&PQ.hasRole('manager')))b+='<button class="pq-btn ghost" id="pq-reopen">إعادة فتح الصبة</button>';
 if(st==='closed')b+='<button class="pq-btn gr" id="pq-approve">اعتماد الصبة</button>';
 if(me.role==='quality'||PQ.hasRole('manager'))b+='<a class="pq-btn ghost" href="pq-report.html?id='+PID+'" target="_blank">التقرير الكامل</a>';
 if(PQ.hasRole('manager'))b+='<button class="pq-btn ghost" id="pq-delpour" style="border-color:#b91c1c;color:#b91c1c">حذف الصبة وكل بياناتها</button>';
 h+='<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">'+b+'</div>';
 if(me.role==='technician'&&st==='open'){var dn=pour.doneTechs||[];
  h+=dn.indexOf(me.email)>=0?'<div class="pq-chip y" style="margin-top:10px">أغلقت الصبة، وهي الآن عند مدير الجودة ومدير المعمل للمراجعة</div>':'<button class="pq-btn or block" id="pq-sendq" style="margin-top:10px">إغلاق الصبة (أنهيت عملي)</button><div class="pq-mut" style="margin-top:4px;font-size:12px">أول فني يدوس الزرار ده الصبة تتقفل على طول وتتحول لمدير الجودة ومدير المعمل للمراجعة (مدير المحطة أو الجودة يقدر يعيد فتحها لو محتاج). ولو محدش داس، بتتقفل تلقائياً بعد خطوة «التذكرة اتسلمت» أو بعد ٣ ساعات من بدايتها.</div>'}
 if(me.role==='technician'&&st!=='open'&&st!=='planned')h+='<div class="pq-chip '+(st==='approved'?'b':'y')+'" style="margin-top:10px">'+(st==='approved'?'الصبة معتمدة':(pour.autoClosed?'الصبة أُغلقت تلقائياً، بانتظار مراجعة مدير الجودة ومدير المعمل':'الصبة مغلقة، بانتظار مراجعة مدير الجودة ومدير المعمل'))+'</div>';
 return h+'</div>'}
function secBar(title,meta){return '<summary><span>'+title+'</span>'+(meta?'<span class="pq-sec-m">'+meta+'</span>':'')+'</summary>'}
function envCard(){var p=pour||{};return '<div class="pq-card"><h2>بيانات الجو وقت الصب</h2>'
  +'<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">'
  +'<label style="font-size:12px">حرارة الخلط °م<input id="pq-mixTemp" inputmode="decimal" style="width:100%;border:1px solid #cbd5e1;border-radius:8px;padding:6px" value="'+esc((p.env&&p.env.mixTemp)||'')+'" '+(editable()?'':'disabled')+'></label>'
  +'<label style="font-size:12px">حرارة الجو °م<input id="pq-airTemp" inputmode="decimal" style="width:100%;border:1px solid #cbd5e1;border-radius:8px;padding:6px" value="'+esc((p.env&&p.env.airTemp)||'')+'" '+(editable()?'':'disabled')+'></label>'
  +'<label style="font-size:12px">الرطوبة %<input id="pq-humidity" inputmode="decimal" style="width:100%;border:1px solid #cbd5e1;border-radius:8px;padding:6px" value="'+esc((p.env&&p.env.humidity)||'')+'" '+(editable()?'':'disabled')+'></label>'
  +'</div>'+(editable()?'<button class="pq-btn sm" id="pq-envsv" style="margin-top:6px">حفظ بيانات الجو</button>':'')
  +'<div style="font-size:11px;color:#64748b;margin-top:6px">حرارة الخلط بتتقارن بحد الكود المصري 35 °م عند الخلط والصب (بند 2-3-1-6 ص 2-21).</div></div>'}
function remarksCard(){var p=pour||{};return '<div class="pq-card"><h2>ملاحظات</h2><textarea id="pq-rem" style="width:100%;min-height:60px;border:1px solid #cbd5e1;border-radius:8px;padding:8px;font:13px Cairo,system-ui" '+(editable()?'':'disabled')+'>'+esc(p.remarks||'')+'</textarea>'+(editable()?'<button class="pq-btn sm" id="pq-remsv" style="margin-top:6px">حفظ الملاحظات</button>':'')+'</div>'}
function hWay(){
 if(!pour||!trucks.length)return '';
 var way=trucks.filter(function(t){return !t.rejected&&!t.arr&&(t.state==='loaded'||t.state==='left')});
 if(!way.length)return '';
 return '<div class="pq-card" style="border:2px solid var(--pq-amber)"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>خلاطات في الطريق ('+way.length+')</b><span class="pq-chip o">من المحطة</span></div>'
  +'<div class="pq-mut" style="margin-top:3px">محفوظة من كمبيوتر المحطة، وتستقبلها بتسجيل «العربية وصلت» في خطوات الصب.</div>'
  +way.map(function(t){return '<div class="pq-rowcard" style="margin-top:6px"><b>خلاطة '+esc(t.plate||'')+' <span class="pq-chip n">#'+esc(t.no)+'</span></b>'
   +'<span class="pq-mut"> · '+esc(t.qty||'')+' م³'+(t.driver?' · '+esc(t.driver):'')+(t.load?' · تحميل '+esc(t.load):'')+(t.tempPlant?' · حرارة المحطة '+esc(t.tempPlant):'')+(t.slumpPlant?' · هبوط المحطة '+esc(t.slumpPlant):'')+'</span>'
   +(t.plantIssue?'<div class="pq-mut" style="color:var(--pq-amber)">المحطة: '+esc(t.plantIssue)+(t.plantIssueNote?' — '+esc(t.plantIssueNote):'')+'</div>':'')+'</div>'}).join('')+'</div>'}
function showError(e){
 var m=(e&&(e.message||e))||'خطأ غير معروف';m=String(m);
 if(/permission|403|insufficient/i.test(m))m='مفيش صلاحية لقراءة بيانات المحطة من السحابة ('+m+')';
 root.innerHTML='<div class="pq-card" style="border:2px solid var(--pq-red)"><h2>تعذّر تحميل صفحة الصبة</h2>'
  +'<div class="pq-mut" style="margin:6px 0">'+esc(m)+'</div>'
  +'<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="pq-btn" id="pq-retry">إعادة المحاولة</button><a class="pq-btn ghost" href="pq-sched.html">جدول التوزيع اليومي</a></div>'
  +'<div class="pq-mut" style="font-size:11.5px;margin-top:8px">لو تكرر: اخرج وادخل تاني، ولو لسه، ابعت الصورة دي للمهندس المسؤول عن المنصة.</div></div>';
 var b=document.getElementById('pq-retry');if(b)b.onclick=function(){location.reload()};
 try{console.error('pq-pour:',e)}catch(x){}}
/* فني الموقع: شاشة عربية واحدة في المرة — كارت كامل لكل عربية، وأول ما تخلص الصفحة تفتح للعربية اللي بعدها.
   الطلب: مهندس المحطة 20 ديسمبر. باقي الأدوار بتشوف الصفحة كاملة زي ما هي. */
/* الفني يشوف شاشة الخلاطة الواحدة. أي دور إشرافي فوقه (مدير/جودة/توزيع/محطة) بيشوف الصفحة الكاملة زي الأول. */
function techMode(){return !!(me&&me.role==='technician'&&!PQ.hasAny(['manager','quality','dispatcher','operator'])&&pour&&window.PQSITE)}
function techDraw(){
 /* كارت الخلاطة هو شاشة الإدخال الوحيدة للفني. الباقي (بيانات الصبة والعينات والسجل والصور) أقسام مقفولة تحت، للعرض لو احتاجها. */
 var tail='<details class="pq-sec">'+secBar('بيانات الصبة والعينة',esc(pour.date||''))+hHead()+'<div id="pq-mats"></div></details>';
 tail+='<details class="pq-sec">'+secBar('العينات',sets.length+' عينة')+'<div class="pq-card">'+(window.PQW?PQW.samples(pour,sets):'<span class="pq-mut">—</span>')+'</div></details>';
 tail+='<details class="pq-sec">'+secBar('سجل الصبة','')+'<div class="pq-card">'+(window.PQW?PQW.log(pour):'<span class="pq-mut">—</span>')+'</div></details>';
 tail+='<details class="pq-sec">'+secBar('صور وملاحظات وجو الصب','')+hPhotos()+envCard()+remarksCard()+'</details>';
 root.innerHTML=hBar()+PQSITE.view(pour,trucks,me,{sets:sets,readonly:!editable()})+tail;
 PQSITE.wire(root,pour,trucks,me,{reload:reload,addTruck:addTruck,makeSets:makeSets});
 var sq=document.getElementById('pq-sendq');if(sq)sq.onclick=techDone;
 wire();
}
function techDone(){if(!confirm('إغلاق الصبة؟ مش هتقدر تضيف خلاطات بعد كده، وتتحول لمدير الجودة ومدير المعمل للمراجعة (تقدروا تعيدوا فتحها لو محتاجين).'))return;
 var dn=(pour.doneTechs||[]).concat([me.email]);
 var np={doneTechs:dn,status:'closed',closedAt:Date.now(),closedBy:me.email,closedByName:(me.name||me.email),closedByTech:true};
 PQ.patchDoc(PQ.labPath()+'/pq_pours/'+PID,np).then(function(){return PQ.audit('tech-done',pour.disp,'إغلاق الصبة '+pour.disp+' بواسطة '+(me.name||me.email))}).then(function(){var tx='الصبة '+pour.disp+' ('+pour.site+') أُغلقت وجاهزة للمراجعة';return PQ.notifyRole('quality','pour-review',tx,{ref:PID}).then(function(){return PQ.notifyRole('manager','pour-review',tx,{ref:PID})})}).then(reload)}
/* وضع الاطلاع (الدور مالوش مفتاح تعديل الإنتاج والمخزن): بدل شيت صبة جديد فاضي،
   نعرض قايمة الصبات — يفتح الصبة ويشوفها ويعتمدها من غير ما يضيف. */
function roList(){
 try{document.title='الصبات — عرض واعتماد - White Sea Mix'}catch(e){}
 var ST={planned:'مخططة',open:'مفتوحة',approved:'معتمدة',closed:'مغلقة',cancelled:'ملغية'};
 var rows=(pours||[]).slice().sort(function(a,b){var x=String(b.date||''),y=String(a.date||'');return x===y?((b.createdAt||0)-(a.createdAt||0)):(x>y?1:-1)}).slice(0,60);
 var h='<div class="pq-card"><h2 style="margin:0 0 6px">الصبات — عرض واعتماد</h2><div class="pq-mut" style="font-size:12.5px">الإضافة والتعديل لمدير المحطة والمشغل. انت تفتح الصبة وتشوف خطواتها ومكعباتها وتوافق عليها.</div></div>';
 if(!rows.length){h+='<div class="pq-card"><p class="pq-mut">مفيش صبات مسجلة لسه.</p></div>'}
 else{h+='<div class="pq-card"><div class="pq-tw"><table class="pq-tbl resp"><thead><tr><th>الصبة</th><th>التاريخ</th><th>الموقع</th><th>العميل</th><th>الحالة</th><th></th></tr></thead><tbody>'
  +rows.map(function(p){return '<tr><td data-h="الصبة"><b>'+esc(p.disp||p.code||p._id)+'</b></td><td data-h="التاريخ">'+esc(p.date||'')+'</td><td data-h="الموقع">'+esc(p.site||'')+'</td><td data-h="العميل">'+esc(p.client||'')+'</td>'
   +'<td data-h="الحالة"><span class="pq-chip '+(p.status==='approved'?'g':p.status==='open'?'y':'n')+'">'+esc(ST[p.status]||p.status||'')+'</span></td>'
   +'<td><a class="pq-btn ghost sm" href="pq-pour.html?id='+encodeURIComponent(p._id)+'">فتح الصبة</a></td></tr>'}).join('')
  +'</tbody></table></div></div>'}
 root.innerHTML=h}
function draw(){
 if(techMode()){try{techDraw()}catch(e){showError(e)}return}
 if(!PID&&window.PQ&&PQ.canCreatePour&&!PQ.canCreatePour()){try{roList()}catch(e){showError(e)}return}
 var old=[].map.call(root.querySelectorAll('details.pq-sec'),function(d){return d.open});var h=hBar()+hWay();
 h+='<details class="pq-sec"'+(pour?'':' open')+'>'+secBar('بيانات الصبة والعينة',pour?esc(pour.date||''):'')+hHead()+'<div id="pq-mats"></div></details>';
 h+='<details class="pq-sec" open>'+secBar('خطوات الصب',pour?(pour.status==='open'?'مفتوحة — تُسجَّل بالاسم والوقت':'مقفولة'):'')+pqsCard()+'</details>';
 h+='<details class="pq-sec" open>'+secBar('خلاطات الصبة',pour?(trucks.length+' خلاطة · '+pourVol().toFixed(1)+' م³ · '+sets.length+' عينة'):'')+hTrucks()+'</details>';
 h+='<details class="pq-sec">'+secBar('مراحل الخلاطات — لوحة المتابعة','')+(pour&&window.PQW?PQW.stages(pour,trucks,me):'<div class="pq-card"><span class="pq-mut">تُفتح بعد حفظ الصبة.</span></div>')+'</details>';
 h+='<details class="pq-sec">'+secBar('العينات',pour?(sets.length+' عينة'):'')+'<div class="pq-card">'+(pour&&window.PQW?PQW.samples(pour,sets):'<span class="pq-mut">تُفتح بعد حفظ الصبة.</span>')+'</div></details>';
 h+='<details class="pq-sec">'+secBar('سجل الصبة','')+'<div class="pq-card">'+(pour&&window.PQW?PQW.log(pour):'<span class="pq-mut">يُفتح بعد حفظ الصبة.</span>')+'</div></details>';
 h+='<details class="pq-sec">'+secBar('صور وملاحظات وجو الصب','')+(pour?admLockWarn()+hPhotos()+envCard()+remarksCard():'<div class="pq-card"><span class="pq-mut">تُفتح بعد حفظ الصبة.</span></div>')+'</details>';
 root.innerHTML=h;
 [].forEach.call(root.querySelectorAll('details.pq-sec'),function(d,i){if(i<old.length)d.open=old[i]});
 wire();
 if(pour&&window.PQW)PQW.wire(root,pour,trucks,me,reload)}
function refreshTrucks(){
 if(techMode()){if(PQSITE.isDirty())return Promise.resolve(0);
  return PQ.listColl(PQ.labPath()+'/pq_pours/'+PID+'/trucks',1000).then(function(ts){
   var sig=function(a){return (a||[]).map(function(t){return [t.no,t.fin?1:0,t.arr||'',t.doneAt?1:0].join(':')}).sort().join('|')};
   if(sig(ts)===sig(trucks)){trucks=ts;mergePend();return 0}
   trucks=ts;mergePend();draw();return 1},function(){return 0})}
 return PQ.listColl(PQ.labPath()+'/pq_pours/'+PID+'/trucks',1000).then(function(ts){
 if(PQ.busy())return;
 ts.sort(function(a,b){return(b.no||0)-(a.no||0)});
 if(JSON.stringify(ts)===JSON.stringify(trucks.filter(function(t){return !t.offline})))return;
 var n=trucks.length;trucks=ts;mergePend();
 if(trucks.length!==n){draw();return}
 drawTList();
 var way=document.getElementById('pq-way'), next=hWay();if(way){if(next)way.outerHTML=next;else way.remove()}else if(next&&root.firstElementChild){root.firstElementChild.insertAdjacentHTML('afterend',next)}
 if(pour&&window.PQW)PQW.refresh(root,pour,trucks,me,reload);
 if(pour&&window.PQS)PQS.wire(root,[pour],me,root.__pqs&&root.__pqs.onSaved);
 })}
function wire(){drawAges();
 var ms=document.getElementById('pq-mixsel');
 if(ms)ms.onchange=function(){mixSync();drawMats()};
 var mq=document.getElementById('pq-mixq');
 if(mq&&ms)mq.oninput=function(){var t=mq.value.trim().toLowerCase(),first=null,n=0;
  [].forEach.call(ms.options,function(o,i){if(!i)return;var hit=!t||o.text.toLowerCase().indexOf(t)>=0;o.hidden=!hit;o.style.display=hit?'':'none';if(hit){n++;if(!first)first=o}});
  if(t&&n===1&&first){ms.value=first.value;mixSync();drawMats()}};
 drawMats();
 [].forEach.call(root.querySelectorAll('input[data-f]'),function(i){i.onchange=function(){if(!pour)return;}});
 var sv=document.getElementById('pq-save');if(sv)sv.onclick=savePour;
 var ta=document.getElementById('pq-tadd');if(ta)ta.onclick=function(){truckForm(null)};
 var se=document.getElementById('pq-search');if(se)se.oninput=drawTList;
 drawTList();if(PID){wirePhotos();drawPhotos()}
 if(pour&&window.PQS)PQS.wire(root,[pour],me,function(upd){if(!upd){reload();return}var was=pour.status;pour.steps=upd.steps||pour.steps;pour.lastStep=upd.lastStep||pour.lastStep;pour.techs=upd.techs||pour.techs;pour.techNames=upd.techNames||pour.techNames;if(upd.status&&upd.status!==was){reload()}});
 var dp=document.getElementById('pq-delpour');if(dp)dp.onclick=function(){if(!window.PQPurge)return alert('حدّث الصفحة (Ctrl+F5) وحاول تاني.');PQPurge.pourDeleteDialog(PID,pour,function(){location.href='pq-sched.html'})};
 var cl=document.getElementById('pq-close');if(cl)cl.onclick=function(){if(!confirm('إغلاق الصبة؟ لن يتمكن الفنيون من إضافة خلاطات بعدها (يمكنك أن تعيد فتحها).'))return;PQ.patchDoc(PQ.labPath()+'/pq_pours/'+PID,{status:'closed',closedAt:Date.now(),closedBy:me.email}).then(function(){return PQ.audit('close-pour',pour.disp,'إنهاء الصبة '+pour.disp)}).then(reload)};
 var ap=document.getElementById('pq-approve');if(ap)ap.onclick=function(){PQ.patchDoc(PQ.labPath()+'/pq_pours/'+PID,{status:'approved',approvedAt:Date.now(),approvedBy:me.email}).then(function(){return PQ.audit('approve-pour',pour.disp,'اعتماد الصبة '+pour.disp)}).then(reload)};
 /* أول فني يدوس «أنهيت عملي» الصبة تتقفل على طول (تعليمات محمد)، مش بنستنى باقي الفنيين */
 var sq=document.getElementById('pq-sendq');if(sq)sq.onclick=techDone;
 var ro=document.getElementById('pq-reopen');if(ro)ro.onclick=function(){if(!confirm('إعادة فتح الصبة؟ سيتمكن الفنيون من الإضافة والتعديل مرة أخرى.'))return;PQ.patchDoc(PQ.labPath()+'/pq_pours/'+PID,{status:'open',doneTechs:[],reopenedAt:Date.now(),reopenedBy:me.email}).then(function(){return PQ.audit('reopen-pour',pour.disp,'إعادة فتح الصبة '+pour.disp)}).then(reload)};
 var es=document.getElementById('pq-envsv');
 if(es)es.onclick=function(){
  var env={mixTemp:document.getElementById('pq-mixTemp').value,airTemp:document.getElementById('pq-airTemp').value,humidity:document.getElementById('pq-humidity').value};
  var np={env:env,updatedAt:Date.now()};
  if(pour.mix){pour.mix.env=env;np.mix=pour.mix}
  PQ.patchDoc(PQ.labPath()+'/pq_pours/'+PID,np).then(function(){
   try{CCk.s('cc-pour-env',JSON.stringify({pourId:PID,disp:pour.disp,date:pour.date,env:env,at:Date.now()}))}catch(e){}
   alert('حُفظت بيانات الجو.')
  },function(e){alert('فشل الحفظ: '+(e&&e.message||e))});
 };
 var rs=document.getElementById('pq-remsv');if(rs)rs.onclick=function(){PQ.patchDoc(PQ.labPath()+'/pq_pours/'+PID,{remarks:document.getElementById('pq-rem').value}).then(function(){alert('حُفظت.')})}}

/* نسخة تركيب الخلطة مع كل صبة: تتحفظ لحظة تسجيل الصبة من تصميم الخلطة الحالي في المنصة + معدلات الخامات من صفحة المحطة. */
function mixSnapshot(){
 var snap={at:Date.now(),atText:new Date().toLocaleString('ar-EG'),src:[]};
 try{if(pour&&pour.env)snap.env={mixTemp:pour.env.mixTemp||'',airTemp:pour.env.airTemp||'',humidity:pour.env.humidity||''}}catch(e){}
 try{
  var raw=(window.CCk&&CCk.g)?CCk.g('cc-mix'):localStorage.getItem('cc-mix');
  if(raw){var d=JSON.parse(raw);snap.design=d.s||d;snap.designPi=d.pi||{};
   var dd=snap.design||{};
   snap.admixtures=[];
   if(String(dd.useWRA)==='true'||dd.useWRA===true)snap.admixtures.push({kind:'WRA',productId:dd.wraProductId||'',productName:dd.wraProductName||'',name:dd.wraType||'',dose:(dd.wraPercent||dd.wraDosage||''),basis:(dd.wraPercent?'% من المواد الأسمنتية':'جرعة من الداتا شيت')});
   if(String(dd.useHRWRA)==='true'||dd.useHRWRA===true)snap.admixtures.push({kind:'HRWRA',productId:dd.hrwraProductId||'',productName:dd.hrwraProductName||'',name:dd.hrwraType||'',dose:(dd.hrwraPercent||dd.hrwraDosage||''),basis:(dd.hrwraPercent?'% من المواد الأسمنتية':'جرعة من الداتا شيت')});
   if(String(dd.useRetarder)==='true'||dd.useRetarder===true)snap.admixtures.push({kind:'Retarder',name:'',dose:(dd.retarderPercent||dd.retarderDosage||''),basis:'%'});
   if(String(dd.useAccelerator)==='true'||dd.useAccelerator===true)snap.admixtures.push({kind:'Accelerator',name:'',dose:(dd.acceleratorPercent||dd.acceleratorDosage||''),basis:'%'});
   snap.scm=((String(dd.useSCM)==='true'||dd.useSCM===true)?{type:dd.scmType||'',percent:dd.scmPercent||'',productId:dd.scmProductId||'',productName:dd.scmProductName||''}:null);
   snap.src.push('صفحة تصميم الخلطة')}
 }catch(e){}
 try{
  var s2=stationD()||{};
  if(s2&&((s2.grades||[]).length||(s2.materials||[]).length)){snap.station={grades:s2.grades||null,materials:s2.materials||null};snap.src.push('صفحة المحطة (الدرجات ومعدلات الخامات)')}
 }catch(e){}
 if(!snap.src.length)snap.src.push('مفيش تصميم خلطة محفوظ وقت تسجيل الصبة');
 return snap;
}

try{window.mixSnapshot=mixSnapshot}catch(e){}
function savePour(){if(savingPour)return;mixSync();var f={},head=root.querySelector('details.pq-sec')||root;[].forEach.call(head.querySelectorAll('input[data-f]'),function(i){f[i.dataset.f]=i.value.trim()});[].forEach.call(head.querySelectorAll('select[data-sf]'),function(i){f[i.dataset.sf]=i.value.trim()});
 var date=(document.getElementById('pq-date')||{}).value||PQ.today();
 if(!f.client||!f.project){alert('العميل والمشروع حقول مطلوبة.');return}
 var _mg=gradeByCode(f.mix);var mixMeta={mixId:_mg?(_mg.id||''):'',mixGrade:_mg?_mg.id:'',mixDesc:_mg?(_mg.desc||''):'',mixComponents:_mg?gradeRates(_mg).map(function(x){return{name:x.name,unit:x.unit,rate:x.rate}}):[]};
 if(!_mg){if(!pour)return alert('اختر الخلطة من خلطات المحطة. القائمة بتتولد من «الخلطات والمعدلات» — مش كتابة حرة.');
  if(!confirm('الخلطة «'+(f.mix||'')+'» مش مسجلة في خلطات المحطة، فمفيش مكونات تتحسب عليها. تحفظ زي ما هي؟'))return}
 if(!pour){var siteName=((document.getElementById('pq-site')||{}).value||'').trim();if(!siteName){alert('اكتب اسم الموقع.');return}
  savingPour=true;var saveButton=document.getElementById('pq-save');if(saveButton)saveButton.disabled=true;
  var site=sites.filter(function(s){return s.name===siteName})[0];
  var siteP=site?Promise.resolve(site):PQ.createDoc(PQ.labPath()+'/pq_sites',null,{name:siteName,project:f.project||'',client:f.client||'',consultant:f.consultant||'',active:true,at:Date.now()}).then(function(ns){sites.push(ns);return ns});
  var seqP=siteP.then(function(site2){site=site2;return navigator.onLine?PQ.nextPourSeq():Promise.resolve(Date.now()%100000)});
  var codeP=seqP.then(function(seq){return(navigator.onLine?PQ.allocCodes(date,1).catch(function(){return null}):Promise.resolve(null)).then(function(cd){return{seq:seq,cd:cd}})});
  return codeP.then(function(sc){var seq=sc.seq,cd=sc.cd||{};var disp=PQ.pourDisplayId(site,seq);var plan={};Object.keys(agesPlan).forEach(function(a){if(agesPlan[a]>0)plan[a]=agesPlan[a]});
   return PQ.withSpec(f).then(function(ff){return PQ.createDoc(PQ.labPath()+'/pq_pours',null,{disp:disp,seq:seq,site:site.name,siteId:site._id,project:site.project||ff.project,date:date,f:ff,agesPlan:plan,status:'open',createdBy:me.email,createdByName:me.name||me.email,createdAt:Date.now(),updatedAt:Date.now(),truckCount:0,totalQty:0,techs:(PQ.hasRole('technician')?[me.email]:[]),code:(cd.codes||[])[0]||'',codeSeq:(cd.codeSeqs||[])[0]||null,codeYear:cd.codeYear||null,mix:mixSnapshot(),mixId:mixMeta.mixId,mixGrade:mixMeta.mixGrade,mixDesc:mixMeta.mixDesc,mixComponents:mixMeta.mixComponents})})}).then(function(p){
   return PQ.audit('new-pour',p.disp,'تسجيل الصبة '+p.disp+' في '+p.site).then(function(){
    var plan2=agesPlan,chain=Promise.resolve();var any=Object.keys(plan2).some(function(a){return plan2[a]>0});
    if(any)chain=PQ.incr(PQ.labPath()+'/pq_pours/'+p._id+'/m/meta','setSeq',0).then(function(){return makeSetsOn(p._id,0,plan2,p.disp,date,p.code)});
    return chain.catch(function(e){console.error('pq-pour: sample setup',e);alert('تم حفظ الصبة، لكن لم يكتمل تسجيل العينات الأولية. راجع قسم العينات داخل الصبة قبل إضافة أي عينة مرة أخرى.')}).then(function(){location.href='pq-pour.html?id='+encodeURIComponent(p._id)})})}).catch(function(e){savingPour=false;if(saveButton)saveButton.disabled=false;alert('فشل الحفظ: '+(e&&e.message||e))})}
 PQ.withSpec(f).then(function(ff){var np={f:ff,date:date,agesPlan:pour.agesPlan||{},updatedAt:Date.now(),mixId:mixMeta.mixId,mixGrade:mixMeta.mixGrade,mixDesc:mixMeta.mixDesc,mixComponents:mixMeta.mixComponents};if(!pour.mix)np.mix=mixSnapshot();if(pour.status==='planned')np.status='open';
 return PQ.patchDoc(PQ.labPath()+'/pq_pours/'+PID,np)}).then(function(){alert('حُفظت.')},function(e){alert('فشل الحفظ: '+(e&&e.message||e))})}
function makeSetsOn(pid,truckNo,ageCnt,disp,date,code){var save=pour;pour={disp:disp,date:date,code:code||''};PID=pid;var r=makeSets(truckNo,ageCnt);return r}
/* QR scan from the delivery notice: any number of technicians can scan the same truck. All open the same pour/truck record.
   Arrival is recorded once (first scan, never overwritten). Every scan (name + time) is appended to t.scans, and each technician
   adds his own readings (slump / temp / note) to t.readings under his name without touching anyone else's. */
function scanTruck(){var no=new URLSearchParams(location.search).get('truck');if(!no||!pour)return Promise.resolve();
 var path=PQ.labPath()+'/pq_pours/'+PID+'/trucks/'+no;
 var t0=trucks.filter(function(x){return String(x.no)===String(no)})[0];
 if(!t0){var od=document.getElementById('pq-scan');if(od)od.remove();
  var nd=document.createElement('div');nd.id='pq-scan';nd.className='pq-card';nd.style.border='2px solid #dc2626';
  nd.innerHTML='<h3 style="margin-top:0">العربية #'+esc(no)+' مش مسجلة على الصبة</h3><div class="pq-mut">الإخطار بيخص عربية مش موجودة في سجل الصبة دي — راجع مشرف المحطة. مفيش سطر اتضاف تلقائيا علشان ميحصلش تكرار.</div>';
  root.insertBefore(nd,root.children[1]);return Promise.resolve()}
 if(!editable()){alert('الصبة مغلقة أو ليست ضمن مواقعك.');return Promise.resolve()}
 return PQ.getDoc(path).catch(function(){return null}).then(function(fresh){var t=Object.assign(t0,fresh||{});
  var log=(t.stateLog||[]).slice();var last=log.length?log[log.length-1].s:(t.fin?'done':(t.arr?'arrived':'loaded'));
  return PQ.settings().catch(function(){return null}).then(function(st){var roles=Object.assign({arrived:['technician']},(st&&st.truckStageRoles)||{});
   var ok=PQ.hasRole('manager')||me.role==='quality'||(roles.arrived||[]).indexOf(me.role)>=0;
   var now=Date.now(),at=PQ.fmtTime(now);var arrivedNow=false;
   var scans=(t.scans||[]).slice();scans.push({by:PQ.email(),byName:me.name||PQ.email(),ts:now,at:at});
   var rec={scans:scans};var l0=(t.stateLog||[]).filter(function(x){return x.s==='loaded'})[0];if(!t.load&&l0&&l0.at)rec.load=l0.at;
   if(last==='left'&&ok&&navigator.onLine){log.push({s:'arrived',ts:now,at:at,by:PQ.email(),byName:me.name||PQ.email(),scan:true});rec.state='arrived';rec.stateLog=log;rec.arr=at;arrivedNow=true}
   if(!navigator.onLine)return{t:t,at:null};
   return PQ.patchDoc(path,rec).then(function(){return PQ.audit(arrivedNow?'truck-arrived':'truck-scan',PID+'/'+t.no,(arrivedNow?'تأكيد وصول بمسح QR':'مسح QR')+' - خلاطة '+(t.plate||t.no))}).then(function(){Object.assign(t,rec);return{t:t,at:arrivedNow?at:null}})})})
 .then(function(r){var t=r.t,at=r.at;
  if(!t.load){var l=(t.stateLog||[]).filter(function(x){return x.s==='loaded'})[0];if(l)t.load=l.at}
  if(techMode()){PQSITE.open(t.no);PQSITE.say(at?('سُجّل وصولك بمسح رمز الـ QR الساعة '+at+'.'):'تم مسح رمز الـ QR — الوصول مسجل بالفعل.');draw();return}
  draw();scanCard(t,at);truckForm(t)})}
function scanCard(t,at){var old=document.getElementById('pq-scan');if(old)old.remove();
 var scans=t.scans||[],rd=t.readings||[];var first=(t.stateLog||[]).filter(function(x){return x.s==='arrived'})[0];
 var d=document.createElement('div');d.id='pq-scan';d.className='pq-card';d.style.border='2px solid #16a34a';
 d.innerHTML='<h3 style="margin-top:0">خلاطة '+esc(t.plate||t.no)+' - تأكيد الوصول</h3>'
  +'<div class="pq-mut">'+(first?'وصلت الساعة <b>'+esc(first.at||t.arr||'')+'</b> (أول مسح'+(first.byName?' - '+esc(first.byName):'')+'، الوقت ثابت ولا يتغير).':'تعذّر تسجيل الوصول (لم تخرج الخلاطة من المحطة بعد أو الدور غير مسموح له).')+(at?' <b style="color:#166534">سُجّل بمسحتك الان.</b>':'')+'</div>'
  +'<div style="margin-top:6px;font-size:13px"><b>ما مسحوا الـ QR:</b> '+(scans.map(function(s){return esc(s.byName||s.by)+' ('+esc(s.at||'')+')'}).join('، ')||'-')+'</div>'
  +'<div style="margin-top:8px;font-weight:800">قياساتي (باسمي، لا تمسح قياسات غيرك)</div><div class="pq-grid c4" style="margin-top:4px"><div class="pq-f"><label>الهبوط (مم)</label><input id="rd-s" type="number" step="any" inputmode="decimal"></div><div class="pq-f"><label>الحرارة (°م)</label><input id="rd-t" type="number" step="any" inputmode="decimal"></div><div class="pq-f"><label>ملاحظة</label><input id="rd-n"></div><div class="pq-f"><label>&nbsp;</label><button class="pq-btn gr sm" id="rd-ok">إضافة قياساتي</button></div></div>'
  +'<div id="rd-list" style="margin-top:6px;font-size:13px">'+rdList(rd)+'</div>';
 root.insertBefore(d,root.children[1]);
 d.querySelector('#rd-ok').onclick=function(){var s=d.querySelector('#rd-s').value.trim(),tm=d.querySelector('#rd-t').value.trim(),n=d.querySelector('#rd-n').value.trim();if(!s&&!tm&&!n)return alert('اكتب قياسا واحدا على الأقل.');
  var path=PQ.labPath()+'/pq_pours/'+PID+'/trucks/'+t.no;
  PQ.getDoc(path).then(function(f){var cur=((f&&f.readings)||t.readings||[]).slice();var now=Date.now();cur.push({by:PQ.email(),byName:me.name||PQ.email(),ts:now,at:PQ.fmtTime(now),slump:s,temp:tm,note:n});
   var rec={readings:cur};if(s&&!(f&&f.slump)&&!t.slump)rec.slump=s;if(tm&&!(f&&f.temp)&&!t.temp)rec.temp=tm;
   return PQ.patchDoc(path,rec).then(function(){return PQ.audit('truck-reading',PID+'/'+t.no,'قياسات خلاطة '+(t.plate||t.no))}).then(function(){Object.assign(t,rec);d.querySelector('#rd-list').innerHTML=rdList(cur);['#rd-s','#rd-t','#rd-n'].forEach(function(q){d.querySelector(q).value=''});var a=document.getElementById('tf-slump');if(a&&rec.slump&&!a.value)a.value=rec.slump;var b=document.getElementById('tf-temp');if(b&&rec.temp&&!b.value)b.value=rec.temp})}).catch(function(e){alert('فشل الحفظ: '+(e&&e.message||e))})}}
function rdList(rd){return rd.length?'<table class="pq-tbl resp"><thead><tr><th>الفني</th><th>الوقت</th><th>الهبوط</th><th>الحرارة</th><th>ملاحظة</th></tr></thead><tbody>'+rd.map(function(r){return '<tr><td data-h="الفني">'+esc(r.byName||r.by)+'</td><td data-h="الوقت">'+esc(r.at||'')+'</td><td data-h="الهبوط">'+esc(r.slump||'-')+'</td><td data-h="الحرارة">'+esc(r.temp||'-')+'</td><td data-h="ملاحظة">'+esc(r.note||'')+'</td></tr>'}).join('')+'</tbody></table>':'<span class="pq-mut">لا قياسات متسجلة بعد.</span>'}
/* نسخة تصميم الخلطة محفوظة في المتصفح اللي اتعمل عليه التصميم؛ لو الجهاز ده مفيهوش تصميم بنجيب النسخة المتزامنة من السحابة مرة واحدة، عشان لقطة الخلطة وقت تسجيل الصبة متبقاش فاضية على جهاز تاني. */
function hydrateMixDesign(){try{
 if((window.CCk&&CCk.g?CCk.g('cc-mix'):localStorage.getItem('cc-mix')))return;
 PQ.getDoc(PQ.labPath()+'/b/dk_ccmix').then(function(d){
  var it=d&&d.items&&d.items['K:cc-mix'];if(!it||it.j==null)return;
  var v=typeof it.j==='string'?it.j:JSON.stringify(it.j);
  if(window.CCk)CCk.s('cc-mix',v);else localStorage.setItem('cc-mix',v)
 }).catch(function(){})}catch(e){}}
PQui.boot(PID?'تسجيل الصبة — ورقة الفني':'تسجيل صبة جديدة',function(m){me=m;hydrateMixDesign();try{
 Promise.resolve().then(function(){return loadStationFallback()}).catch(function(){return null}).then(function(){return PQ.seedSources()}).catch(function(){return[]}).then(function(ss){sources=ss;return PQ.listColl(PQ.labPath()+'/pq_sites',100)}).then(function(ss){sites=ss;return PQ.listColl(PQ.labPath()+'/pq_pours',200).catch(function(){return[]})}).then(function(ps){pours=ps;sites=sites.filter(function(s){return s.active!==false});
  if(me.role==='technician')sites=sites.filter(function(s){return PQ.inSites(s.name)});
  if(!sites.length&&!PID&&!(window.PQ&&PQ.canCreatePour&&!PQ.canCreatePour())){root.innerHTML='<div class="pq-card"><p>لا توجد مواقع متسجلة. '+(PQ.hasRole('manager')?'<a href="pq-sites.html">أضف موقعا من هنا</a> أولا.':'يضيف مدير المحطة المواقع أولا.')+'</p></div>';return}
  PQ.flush().then(processPendSets).then(loadAll).then(function(){if(PID&&!pour){root.innerHTML='<div class="pq-card"><p>الصبة غير موجودة.</p></div>';return}
   var pend=PID?(PQ.jget('cc-pq-pendtrucks',{})[PID]||[]):[];if(pend.length){pend.forEach(function(t){trucks.unshift(t)})}
   var go=function(){try{draw()}catch(e){showError(e)}scanTruck()};
   /* sweep first: any pour that closed itself is reloaded before the sheet is drawn, so a scan is never wiped */
   if(window.PQS&&PQS.sweep)PQS.sweep().then(function(n){if(n)return loadAll()}).catch(function(){}).then(go);else go();
   if(PID&&pour&&pour.status==='open')stopPoll=PQ.poll(refreshTrucks,15000,false)}).catch(showError)}).catch(showError)}catch(e0){showError(e0)}});
})();
