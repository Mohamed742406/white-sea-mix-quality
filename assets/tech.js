/* Technician follow-up sheet (Arabic, RTL). Linked to the C39 sample serial (cc-c39 groups). Data: cc-tech = {serial:{f:{...},trucks:[...]}}.
   Spec limits are entered by the user from the project specification; nothing is preset. Data is structured per truck with times and readings so alerts can be added later. */
(function(){
var root=document.getElementById('t-root');
document.documentElement.setAttribute('dir','rtl');
try{document.documentElement.classList.add((CCk.g('theme')||'dark')==='dark'?'dark':'light')}catch(e){document.documentElement.classList.add('dark')}
function ls(k,d){try{var v=CCk.g(k);return v==null?d:JSON.parse(v)}catch(e){return d}}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
var FIELDS=[['client','العميل*'],['project','المشروع*'],['consultant','الاستشاري*'],['ref','رقم المرجع REF'],['location','الموقع*'],['structure','المبنى / العنصر الإنشائي'],['source','المصدر / المحطة*'],['permit','رقم التصريح*'],['mix','نوع الخرسانة / رقم الخلطة'],['method','طريقة أخذ العينة*'],['tech','الفني'],['receipt','تاريخ استلام العينة','date'],['ambient','درجة حرارة الجو المحيط (°م)','number'],['cement','نوع الأسمنت*'],['cementContent','محتوى الأسمنت* (كجم/م٣)','number'],['spec28','مقاومة 28 يوم المطلوبة* (MPa)','number'],['tMin','حد أدنى لحرارة الخرسانة (°م)','number'],['tMax','حد أقصى لحرارة الخرسانة (°م)','number'],['sMin','حد أدنى للهبوط (مم)','number'],['sMax','حد أقصى للهبوط (مم)','number']];
var TH=['رقم السيارة','الكمية (م٣)','وقت التحميل','وقت الوصول','وقت انتهاء الصب','حرارة الخرسانة (°م)','الهبوط (مم)','عدد الأسطوانات','عدد المكعبات','ملاحظات'];
var TK=['no','qty','load','arr','fin','temp','slump','cyl','cube','note'],TT=['text','number','time','time','time','number','number','number','number','text'];
var db=ls('cc-tech',{}),cur=null;
function save(){try{CCk.s('cc-tech',JSON.stringify(db))}catch(e){}}
function groups(){var s=ls('cc-c39',{}),g=s.groups||[];if(!Array.isArray(g))g=Object.keys(g).map(function(k){return g[k]});return g.map(function(x){var ages=x.ages;if(ages&&!Array.isArray(ages))ages=Object.keys(ages).map(function(k){return ages[k]});return{serial:x.serial,cast:x.cast,ages:(ages||[]).map(function(a){return{age:a.age,due:a.due}})}})}
function proj(){return ls('cc-proj',{})}
function rec(serial){if(!db[serial]){var p=proj();db[serial]={f:{client:'',project:p.projectName||'',consultant:p.consultant||'',method:'ASTM C31',tech:p.technician||''},trucks:[]}}return db[serial]}
function num(v){var x=parseFloat(String(v).replace(',','.'));return isFinite(x)?x:NaN}
function chk(v,mn,mx){v=num(v);if(!isFinite(v))return null;mn=num(mn);mx=num(mx);if(!isFinite(mn)&&!isFinite(mx))return null;return !((isFinite(mn)&&v<mn)||(isFinite(mx)&&v>mx))}
window.CCTech={db:function(){return db},groups:groups,rec:rec,chk:chk};
function draw(){var gs=groups();var sers=gs.map(function(g){return g.serial});Object.keys(db).forEach(function(k){if(sers.indexOf(k)<0)sers.push(k)});
 if(!cur||sers.indexOf(cur)<0)cur=sers[0]||null;
 var h='<div class="glass-card-elevated p-4 space-y-3" dir="rtl"><div class="flex items-center justify-between flex-wrap gap-2"><h2 class="text-xl font-black text-foreground">ورقة متابعة الفني — الخرسانة الطازجة</h2><div class="flex gap-2"><a href="c39.html" class="px-3 py-2 rounded-lg border text-xs font-bold">رجوع لاختبار C39</a><button id="t-print" class="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold">طباعة / PDF</button></div></div>';
 h+='<div class="flex items-center gap-2 flex-wrap"><label class="text-xs font-bold">رقم تسلسل العينة</label><select id="t-ser" class="input-engineering text-xs" data-cc-skip>'+sers.map(function(s){return '<option'+(s===cur?' selected':'')+'>'+esc(s)+'</option>'}).join('')+'</select><input id="t-new" placeholder="تسلسل جديد" class="input-engineering text-xs" data-cc-skip style="width:120px"><button id="t-add" class="px-3 py-2 rounded-lg border text-xs font-bold">+ إضافة</button></div>';
 if(!cur){root.innerHTML=h+'<p class="text-xs text-muted-foreground">لا توجد مجموعات. أضف مجموعة صب في اختبار C39 أو أدخل تسلسلاً هنا.</p></div>';wire();return}
 var r=rec(cur),g=gs.filter(function(x){return x.serial===cur})[0];
 h+='<div class="text-xs text-muted-foreground">تاريخ الصب: <b class="text-foreground">'+esc(g?g.cast:'—')+'</b> · مواعيد الكسر: <b class="text-foreground">'+esc(g?g.ages.map(function(a){return a.age+' يوم ← '+a.due}).join(' · '):'—')+'</b></div>';
 h+='<div class="grid grid-cols-2 md:grid-cols-3 gap-2">'+FIELDS.map(function(f){return '<div><label class="text-[10px] font-bold block">'+f[1]+'</label><input data-f="'+f[0]+'" type="'+(f[2]||'text')+'" step="any" class="input-engineering w-full text-xs" data-cc-skip value="'+esc(r.f[f[0]])+'"></div>'}).join('')+'</div>';
 h+='<p class="text-[10px] text-muted-foreground">حدود الحرارة والهبوط تُدخل من مواصفات المشروع. لا توجد قيم مسبقة.</p>';
 h+='<div style="overflow:auto"><table class="w-full text-xs" id="t-tab"><thead><tr><th>#</th>'+TH.map(function(x){return '<th class="p-1">'+x+'</th>'}).join('')+'<th>ضمن الحدود</th><th></th></tr></thead><tbody></tbody></table></div><button id="t-row" class="px-3 py-2 rounded-lg border text-xs font-bold">+ سيارة</button></div>';
 root.innerHTML=h;rows();wire()}
function status(t,f){var a=chk(t.temp,f.tMin,f.tMax),b=chk(t.slump,f.sMin,f.sMax);if(a==null&&b==null)return '—';return (a===false||b===false)?'✗':'✓'}
function rows(){var r=rec(cur),tb=root.querySelector('#t-tab tbody');tb.innerHTML=r.trucks.map(function(t,i){return '<tr data-i="'+i+'"><td class="p-1">'+(i+1)+'</td>'+TK.map(function(k,j){return '<td><input data-k="'+k+'" type="'+TT[j]+'" step="any" class="input-engineering text-xs" data-cc-skip style="width:'+(k==='note'?130:(TT[j]==='time'?104:78))+'px" value="'+esc(t[k])+'"></td>'}).join('')+'<td class="p-1 text-center" data-st>'+status(t,r.f)+'</td><td><button data-del="'+i+'" class="text-xs px-2">×</button></td></tr>'}).join('')}
function wire(){var q=function(s){return root.querySelector(s)};
 var s=q('#t-ser');if(s)s.onchange=function(){cur=s.value;draw()};
 q('#t-add').onclick=function(){var v=q('#t-new').value.trim();if(v){rec(v);cur=v;save();draw()}};
 q('#t-print').onclick=function(){if(cur)window.CC_reportPage()};
 if(!cur)return;var r=rec(cur);
 [].forEach.call(root.querySelectorAll('input[data-f]'),function(i){i.oninput=function(){r.f[i.dataset.f]=i.value;save();[].forEach.call(root.querySelectorAll('tr[data-i]'),function(tr){tr.querySelector('[data-st]').textContent=status(r.trucks[+tr.dataset.i],r.f)})}});
 q('#t-row').onclick=function(){r.trucks.push({no:String(r.trucks.length+1)});save();rows();wire2()};wire2();
 function wire2(){[].forEach.call(root.querySelectorAll('tr[data-i] input'),function(i){i.oninput=function(){var tr=i.closest('tr'),t=r.trucks[+tr.dataset.i];t[i.dataset.k]=i.value;save();tr.querySelector('[data-st]').textContent=status(t,r.f)}});
  [].forEach.call(root.querySelectorAll('button[data-del]'),function(b){b.onclick=function(){r.trucks.splice(+b.dataset.del,1);save();rows();wire2()}})}}
draw();
/* ---- report (Arabic, shared template, 4 styles) ---- */
var ENM=[["ورقة متابعة الفني - الخرسانة الطازجة", "Technician Follow-up Sheet - Fresh Concrete"], ["حدود المواصفات (من مواصفات المشروع)", "Specification limits (from project specs)"], ["مقاومة 28 يوم المطلوبة* (MPa)", "Required 28-day strength* (MPa)"], ["درجة حرارة الجو المحيط (°م)", "Ambient temperature (°C)"], ["نوع الخرسانة / رقم الخلطة", "Concrete type / mix no."], ["الأسمنت ومقاومة المواصفات", "Cement and specified strength"], ["المبنى / العنصر الإنشائي", "Building / structural element"], ["تقرير معمل White Sea Mix", "White Sea Mix Laboratory Report"], ["محتوى الأسمنت* (كجم/م٣)", "Cement content* (kg/m³)"], ["متابعة السيارات (تابع)", "Truck follow-up (continued)"], ["الأعمار المطلوبة (يوم)", "Required ages (days)"], ["بيانات الصبة والعينة", "Pour and sample data"], ["تاريخ استلام العينة", "Sample receipt date"], ["حرارة الخرسانة (°م)", "Concrete temperature (°C)"], ["طريقة أخذ العينة*", "Sampling method*"], ["رقم تسلسل العينة", "Sample serial no."], ["المصدر / المحطة*", "Source / plant*"], ["متابعة السيارات", "Truck follow-up"], ["تم الفحص بواسطة", "Tested by"], ["وقت انتهاء الصب", "Pour end time"], ["رقم المرجع REF", "Reference no."], ["عدد الأسطوانات", "Cylinders"], ["رقم التصريح*", "Permit no.*"], ["نوع الأسمنت*", "Cement type*"], ["عدد المكعبات", "Cubes"], ["الهبوط (مم)", "Slump (mm)"], ["رقم السيارة", "Truck no."], ["الكمية (م٣)", "Qty (m³)"], ["وقت التحميل", "Loading time"], ["رقم التقرير", "Report No."], ["ضمن الحدود", "Within limits"], ["تاريخ الصب", "Pour date"], ["الاستشاري*", "Consultant*"], ["وقت الوصول", "Arrival time"], ["التاريخ:", "Date:"], ["المشروع*", "Project*"], ["حرارة: ", "Temp: "], ["العميل*", "Client*"], ["الموقع*", "Location*"], ["ملاحظات", "Remarks"], ["اعتمده", "Approved by"], ["هبوط: ", "Slump: "], ["مراجعة", "Rev."], ["راجعه", "Reviewed by"], [" إلى ", " to "], ["الفني", "Technician"], [" °م", " °C"], [" مم", " mm"]];function toEn(h){ENM.forEach(function(p){h=h.split(p[0]).join(p[1])});return h}
window.CC_techBuild=function(style,ctx,done){try{var R=window.CCReport,r=rec(cur),f=r.f,g=groups().filter(function(x){return x.serial===cur})[0]||{};var d='—';
 function v(k){return f[k]===''||f[k]==null?d:f[k]}
 var ages=g.ages?g.ages.map(function(a){return a.age}).join(' ، '):d;
 var SIG=R.sig(['تم الفحص بواسطة','راجعه','اعتمده'],[{name:f.tech||''},{},{}],'التاريخ:');
 var head=TH.slice(0,7).concat(['ضمن الحدود'],TH.slice(7));
 function rowOf(t,i){return [t.no||String(i+1),t.qty||'',t.load||'',t.arr||'',t.fin||'',t.temp||'',t.slump||'',status(t,f)==='—'?'':status(t,f),t.cyl||'',t.cube||'',t.note||'']}
 var T=r.trucks.map(rowOf).map(function(x){return x.map(function(c){return c===''?'<div style="height:19px"></div>':c})}),first=Math.max(8,0);var p1=T.slice(0,first);while(p1.length<10)p1.push(['<div style="height:19px"></div>','','','','','','','','','','']);
 var rest=T.slice(first),pages=[];
 var lim=(f.tMin||f.tMax?'حرارة: '+(f.tMin||'—')+' إلى '+(f.tMax||'—')+' °م':'')+((f.tMin||f.tMax)&&(f.sMin||f.sMax)?' · ':'')+(f.sMin||f.sMax?'هبوط: '+(f.sMin||'—')+' إلى '+(f.sMax||'—')+' مم':'');
 var B=R.sec(1,'بيانات الصبة والعينة')+R.kv([['رقم تسلسل العينة',cur],['تاريخ الصب',g.cast||d],['العميل*',v('client')],['المشروع*',v('project')],['الاستشاري*',v('consultant')],['رقم المرجع REF',v('ref')],['الموقع*',v('location')],['المبنى / العنصر الإنشائي',v('structure')],['المصدر / المحطة*',v('source')],['رقم التصريح*',v('permit')],['نوع الخرسانة / رقم الخلطة',v('mix')],['طريقة أخذ العينة*',v('method')],['الفني',v('tech')],['الأعمار المطلوبة (يوم)',ages],['تاريخ استلام العينة',v('receipt')],['درجة حرارة الجو المحيط (°م)',v('ambient')]],2)
 +R.sec(2,'الأسمنت ومقاومة المواصفات')+R.kv([['نوع الأسمنت*',v('cement')],['محتوى الأسمنت* (كجم/م٣)',v('cementContent')],['مقاومة 28 يوم المطلوبة* (MPa)',v('spec28')]],2)
 +R.sec(3,'حدود المواصفات (من مواصفات المشروع)')+R.kv([['حرارة الخرسانة (°م)',(f.tMin||f.tMax)?(v('tMin')+' إلى '+v('tMax')):d],['الهبوط (مم)',(f.sMin||f.sMax)?(v('sMin')+' إلى '+v('sMax')):d]],2)
 +R.sec(4,'متابعة السيارات')+R.table(head,p1)+R.sec(5,'ملاحظات')+'<div class="rem" style="min-height:40px">—</div>'+SIG;
 var base={title:'ورقة متابعة الفني - الخرسانة الطازجة',sub:'تقرير معمل White Sea Mix',std:'ASTM C143 · C1064 · C31',docNo:ctx.docNo,hideNo:ctx.hideNo,noLabel:'رقم التقرير',revLabel:'مراجعة',rev:'01',date:new Date().toISOString().slice(0,10),foot:''};
 var N=1+(rest.length?Math.ceil(rest.length/24):0);
 pages.push(R.page(Object.assign({},base,{body:B,pageNo:'1 / '+N})));
 for(var i=0;i<rest.length;i+=24){var ch=rest.slice(i,i+24);pages.push(R.page(Object.assign({},base,{body:R.sec(1,'متابعة السيارات (تابع)')+R.table(head,ch)+SIG,pageNo:(2+i/24)+' / '+N})))}
 var html=R.doc(style,pages,ctx.fontBase);if(ctx.lang==='en')html=toEn(html);else html=html.replace('<html lang="en" dir="ltr">','<html lang="ar" dir="rtl">');done(html)}catch(x){done(null,x)}};
window.CC_reportPage=function(){CC_report({build:window.CC_techBuild,name:'technician_sheet_'+cur,key:'tech',langs:true})};
})();
