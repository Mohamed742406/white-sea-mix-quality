/* Technician follow-up sheet (Arabic, RTL). Linked to the C39 sample serial (cc-c39 groups). Data: cc-tech = {serial:{f:{...},trucks:[...]}}.
   Spec limits are entered by the user from the project specification; nothing is preset. Data is structured per truck with times and readings so alerts can be added later. */
(function(){
var root=document.getElementById('t-root');
document.documentElement.setAttribute('dir','rtl');
try{if(window.WSM_THEME)WSM_THEME.apply()}catch(e){}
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
/* ورقة متابعة الفني بقت جوه سجل الصبة نفسه: الصفحة دي بتفتح ورقة الصبة (أو تقريرها) بدل ما يكون فيه
   إدخال تاني منفصل. كل حقل كان في الورقة موجود في سجل الصبة، ومفيش حقل بيتكتب مرتين. */
function status(t,f){var a=chk(t.temp,f.tMin,f.tMax),b=chk(t.slump,f.sMin,f.sMax);if(a==null&&b==null)return '—';return (a===false||b===false)?'✗':'✓'}
function draw(){
 var h='<div class="glass-card-elevated p-4 space-y-3" dir="rtl">'
  +'<div class="flex items-center justify-between flex-wrap gap-2"><h2 class="text-xl font-black text-foreground">ورقة متابعة الفني — جوه سجل الصبة</h2><a class="px-3 py-2 rounded-lg border text-xs font-bold" href="pq-live.html">كل الصبات</a></div>'
  +'<p class="text-xs" style="line-height:1.95">كل اللي الفني بيسجله — وقت الوصول، بدء وانتهاء الصب، حرارة وهبوط الموقع، عدد المكعبات، الإضافات، التوقف وسببه، عربية مرفوضة وسببها، والملاحظات — بيتسجل مرة واحدة في ورقة الصبة، والتقرير بيطلع منها على طول. مفيش ورقة تانية بتتكتب لوحدها.</p>'
  +'<div class="flex items-center gap-2 flex-wrap"><label class="text-xs font-bold">اختار الصبة</label>'
  +'<select id="t-pour" class="input-engineering text-xs" style="min-width:280px"><option value="">جارٍ تحميل الصبات…</option></select>'
  +'<button id="t-open" class="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold">افتح ورقة الصبة</button>'
  +'<a id="t-rep" class="px-3 py-2 rounded-lg border text-xs font-bold" href="#" target="_blank" style="opacity:.55">تقرير الصبة</a></div>'
  +'<p class="text-[10px] text-muted-foreground">الصبات اللي اتسجلت في الورقة القديمة على الجهاز لسه محفوظة زي ما هي (cc-tech) — ما اتحذفتش، بس الإدخال الجديد بقى في ورقة الصبة.</p></div>';
 root.innerHTML=h;wire()}
function wire(){var q=function(s){return root.querySelector(s)};
 var sel=q('#t-pour'),op=q('#t-open'),rp=q('#t-rep');
 function go(){var id=sel&&sel.value;if(!id)return;location.href='pq-pour.html?id='+encodeURIComponent(id)}
 if(op)op.onclick=go;
 if(sel)sel.onchange=function(){if(rp){rp.href=sel.value?('pq-report.html?id='+encodeURIComponent(sel.value)):'#';rp.style.opacity=sel.value?'1':'.55'}};
 if(!window.PQ){if(sel)sel.innerHTML='<option value="">تعذر تحميل سجل المنصة</option>';return}
 PQ.whoAmI().then(function(){return PQ.listColl(PQ.labPath()+'/pq_pours',300).then(function(ps){
  ps=(ps||[]).filter(function(p){return PQ.onPour(p)}).sort(function(a,b){return String(b.date||'').localeCompare(String(a.date||''))||((b.createdAt||0)-(a.createdAt||0))});
  if(!sel)return;
  if(!ps.length){sel.innerHTML='<option value="">مفيش صبات مسجلة باسمك</option>';return}
  sel.innerHTML=ps.slice(0,60).map(function(p){return '<option value="'+esc(p._id)+'">'+esc(p.disp||'')+' — '+esc(p.site||'')+' — '+esc(p.date||'')+(p.code?' · '+esc(p.code):'')+' · '+(p.truckCount||0)+' خلاطة</option>'}).join('');
  sel.onchange();
 })}).catch(function(e){if(sel)sel.innerHTML='<option value="">تعذر تحميل الصبات: '+esc(e&&e.message||e)+'</option>'})}
draw();
draw();
/* ---- report (Arabic, shared template, 4 styles) ---- */
var ENM=[["ورقة متابعة الفني - الخرسانة الطازجة", "Technician Follow-up Sheet - Fresh Concrete"], ["حدود المواصفات (من مواصفات المشروع)", "Specification limits (from project specs)"], ["مقاومة 28 يوم المطلوبة* (MPa)", "Required 28-day strength* (MPa)"], ["درجة حرارة الجو المحيط (°م)", "Ambient temperature (°C)"], ["نوع الخرسانة / رقم الخلطة", "Concrete type / mix no."], ["الأسمنت ومقاومة المواصفات", "Cement and specified strength"], ["المبنى / العنصر الإنشائي", "Building / structural element"], ["تقرير معمل White Sea Mix", "White Sea Mix Laboratory Report"], ["محتوى الأسمنت* (كجم/م٣)", "Cement content* (kg/m³)"], ["متابعة الخلاطات (تابع)", "Truck follow-up (continued)"], ["الأعمار المطلوبة (يوم)", "Required ages (days)"], ["بيانات الصبة والعينة", "Pour and sample data"], ["تاريخ استلام العينة", "Sample receipt date"], ["حرارة الخرسانة (°م)", "Concrete temperature (°C)"], ["طريقة أخذ العينة*", "Sampling method*"], ["رقم تسلسل العينة", "Sample serial no."], ["المصدر / المحطة*", "Source / plant*"], ["متابعة الخلاطات", "Truck follow-up"], ["تم الفحص بواسطة", "Tested by"], ["وقت انتهاء الصب", "Pour end time"], ["رقم المرجع REF", "Reference no."], ["عدد الأسطوانات", "Cylinders"], ["رقم التصريح*", "Permit no.*"], ["نوع الأسمنت*", "Cement type*"], ["عدد المكعبات", "Cubes"], ["الهبوط (مم)", "Slump (mm)"], ["رقم السيارة", "Truck no."], ["الكمية (م٣)", "Qty (m³)"], ["وقت التحميل", "Loading time"], ["رقم التقرير", "Report No."], ["ضمن الحدود", "Within limits"], ["تاريخ الصب", "Pour date"], ["الاستشاري*", "Consultant*"], ["وقت الوصول", "Arrival time"], ["التاريخ:", "Date:"], ["المشروع*", "Project*"], ["حرارة: ", "Temp: "], ["العميل*", "Client*"], ["الموقع*", "Location*"], ["ملاحظات", "Remarks"], ["اعتمده", "Approved by"], ["هبوط: ", "Slump: "], ["مراجعة", "Rev."], ["راجعه", "Reviewed by"], [" إلى ", " to "], ["الفني", "Technician"], [" °م", " °C"], [" مم", " mm"]];function toEn(h){ENM.forEach(function(p){h=h.split(p[0]).join(p[1])});return h}
window.CC_techBuild=function(style,ctx,done){try{var R=window.CCReport,r=rec(cur),f=r.f,g=groups().filter(function(x){return x.serial===cur})[0]||{};var d='—';
 function v(k){return f[k]===''||f[k]==null?d:f[k]}
 /* مكونات الخلطة المحفوظة مع الصبة وقت التسجيل (لكل م³) — تظهر في ورقة متابعة الفني تحت نوع الخلطة */
 function mixComp(p){var c=(p&&p.mixComponents)||[];if(!c.length)return '';
  return '<div style="font-size:8px;line-height:1.35;color:#222;margin-top:2px">المكونات لكل م³: '+c.map(function(x){return String(x.name||'')+' '+(x.rate==null?'':x.rate)+(x.unit?' '+x.unit:'')}).join(' · ')+'</div>'}
 var ages=g.ages?g.ages.map(function(a){return a.age}).join(' ، '):d;
 var SIG=R.sig(['تم الفحص بواسطة','راجعه','اعتمده'],[{name:f.tech||''},{},{}],'التاريخ:');
 var head=TH.slice(0,7).concat(['ضمن الحدود'],TH.slice(7));
 function rowOf(t,i){return [t.no||String(i+1),t.qty||'',t.load||'',t.arr||'',t.fin||'',t.temp||'',t.slump||'',status(t,f)==='—'?'':status(t,f),t.cyl||'',t.cube||'',t.note||'']}
 var T=r.trucks.map(rowOf).map(function(x){return x.map(function(c){return c===''?'<div style="height:19px"></div>':c})}),first=Math.max(8,0);var p1=T.slice(0,first);while(p1.length<10)p1.push(['<div style="height:19px"></div>','','','','','','','','','','']);
 var rest=T.slice(first),pages=[];
 var lim=(f.tMin||f.tMax?'حرارة: '+(f.tMin||'—')+' إلى '+(f.tMax||'—')+' °م':'')+((f.tMin||f.tMax)&&(f.sMin||f.sMax)?' · ':'')+(f.sMin||f.sMax?'هبوط: '+(f.sMin||'—')+' إلى '+(f.sMax||'—')+' مم':'');
 var B=R.sec(1,'بيانات الصبة والعينة')+R.kv([['رقم تسلسل العينة',cur],['تاريخ الصب',g.cast||d],['العميل*',v('client')],['المشروع*',v('project')],['الاستشاري*',v('consultant')],['رقم المرجع REF',v('ref')],['الموقع*',v('location')],['المبنى / العنصر الإنشائي',v('structure')],['المصدر / المحطة*',v('source')],['رقم التصريح*',v('permit')],['نوع الخرسانة / رقم الخلطة',v('mix')+mixComp(r)],['طريقة أخذ العينة*',v('method')],['الفني',v('tech')],['الأعمار المطلوبة (يوم)',ages],['تاريخ استلام العينة',v('receipt')],['درجة حرارة الجو المحيط (°م)',v('ambient')]],2)
 +R.sec(2,'الأسمنت ومقاومة المواصفات')+R.kv([['نوع الأسمنت*',v('cement')],['محتوى الأسمنت* (كجم/م٣)',v('cementContent')],['مقاومة 28 يوم المطلوبة* (MPa)',v('spec28')]],2)
 +R.sec(3,'حدود المواصفات (من مواصفات المشروع)')+R.kv([['حرارة الخرسانة (°م)',(f.tMin||f.tMax)?(v('tMin')+' إلى '+v('tMax')):d],['الهبوط (مم)',(f.sMin||f.sMax)?(v('sMin')+' إلى '+v('sMax')):d]],2)
 +R.sec(4,'متابعة الخلاطات')+R.table(head,p1)+R.sec(5,'ملاحظات')+'<div class="rem" style="min-height:40px">—</div>'+SIG;
 var base={title:'ورقة متابعة الفني - الخرسانة الطازجة',sub:'تقرير معمل White Sea Mix',std:'ASTM C143 · C1064 · C31',docNo:ctx.docNo,hideNo:ctx.hideNo,noLabel:'رقم التقرير',revLabel:'مراجعة',rev:'01',date:new Date().toISOString().slice(0,10),foot:''};
 var N=1+(rest.length?Math.ceil(rest.length/24):0);
 pages.push(R.page(Object.assign({},base,{body:B,pageNo:'1 / '+N})));
 for(var i=0;i<rest.length;i+=24){var ch=rest.slice(i,i+24);pages.push(R.page(Object.assign({},base,{body:R.sec(1,'متابعة الخلاطات (تابع)')+R.table(head,ch)+SIG,pageNo:(2+i/24)+' / '+N})))}
 var html=R.doc(style,pages,ctx.fontBase);if(ctx.lang==='en')html=toEn(html);else html=html.replace('<html lang="en" dir="ltr">','<html lang="ar" dir="rtl">');done(html)}catch(x){done(null,x)}};
window.CC_reportPage=function(){CC_report({build:window.CC_techBuild,name:'technician_sheet_'+cur,key:'tech',langs:true})};
})();
