/* سجل الأكواد: كل كود عينة مع بيان صبته المسحوب من سجل الصبة (الموقع والمشروع والاستشاري والعنصر
   ونوع الخرسانة ونوع الأسمنت والجهد المطلوب بعد 28 يوم والكمية وتاريخ الصب وتاريخي الكسر 7 و28 والفني
   وعدد المكعبات)، والكود نفسه يفتح الصبة. كل قيمة مسحوبة من بيانات الصبة أو من مجموعات مكعباتها،
   وأي خانة غير مسجلة تظهر «—» ولا تُحسب صفرا.
   الطباعة: ورقة تقرير (ترويسة المحطة + الجدول + ترقيم صفحة x من y + توقيعات) وليست صورة من الشاشة. */
(function(){
var root=document.getElementById('pq-root');
var rows=[],setsAll=[];
/* وضع التجربة: pq-codes.html?s=wsm-demo يعرض سجل الأكواد من بيانات النموذج (pq-sample.js) بدون تسجيل دخول
   وبدون فايربيز، ويرسم رمز QR محليا لكل كود يفتح صفحة بيانات الكود التجريبي — نفس صفحة الرمز الحقيقي.
   النسخة الحقيقية (فايربيز) لا يتغير فيها شيء: الرمز يظهر من المشاركة المحفوظة بنفس الكود القديم. */
var DEMO=(function(){try{var t=new URLSearchParams(location.search).get('s');return(t&&window.PQSample&&PQSample.isDemo(t))?String(t).trim():''}catch(e){return ''}})();
var PER=13; /* عدد صفوف الجدول في صفحة الطباعة الواحدة (A4 عرضي) */
function esc(s){return PQ.esc(s)}
function num(v){var x=parseFloat(String(v==null?'':v).replace(',','.'));return isFinite(x)?x:NaN}
function r2(x){return isFinite(x)?String(Math.round(x*100)/100):''}
var ST={open:['جارية','g'],closed:['بانتظار الاعتماد','y'],approved:['معتمدة','b'],planned:['مخططة','n']};
function isPourOf(s,pid){return s.pourId===pid||(s._path||'').indexOf('/pq_pours/'+pid+'/')>=0}
function cubeOf(pid){var n=0,any=false;setsAll.forEach(function(s){if(isPourOf(s,pid)){any=true;n+=(+s.count||0)}});return any?n:''}
function techs(p){var n=p.techNames||{};var a=Object.keys(n).map(function(k){return n[k]});if(!a.length&&p.createdByName)a=[p.createdByName];return a.join('، ')}
/* كمية الصبة: مجموع الخلاطات كما يحفظه سجل الصبة، وإلا الكمية المخططة */
function qtyOf(p){var q=num(p.totalQty);if(isFinite(q)&&q>0)return r2(q);var v=num(p.plannedVol);if(isFinite(v)&&v>0)return r2(v);return ''}
/* تاريخا الكسر 7 و28 محسوبان من تاريخ الصب + عمر الاختبار (مش من تاريخ إدخال البيانات).
   كل عمر مستقل: يتوقف عن كونه مستحقا أول ما تتسجل نتيجته. ولو تاريخ الصب مش مسجل يظهر «غير معروف» مش «متأخر». */
function setVal(s){var rs=(s.results||[]).map(function(r){return num(r.mpa)}).filter(function(x){return isFinite(x)});
 if(!rs.length)return null;return Math.round(rs.reduce(function(a,b){return a+b},0)/rs.length*10)/10}
function breakInfo(p){var date=p.date||'',out={};
 [7,28].forEach(function(age){var rec={age:age,known:!!date,due:date?PQ.addDays(date,age):'',done:false,at:'',val:null};
  setsAll.forEach(function(s){if(!isPourOf(s,p._id)||+s.age!==age)return;
   var hist=s.history||[],at=null;
   for(var i=hist.length-1;i>=0;i--){if(hist[i]&&hist[i].stage==='broken'){at=hist[i].at||null;break}}
   var v=setVal(s);
   if(at||s.stage==='broken'||v!=null){rec.done=true;if(at&&!rec.at)rec.at=at;if(v!=null&&rec.val==null)rec.val=v}});
  out[age]=rec});
 return out}
function brTxt(b){if(!b)return '—';
 if(b.done){var d=b.at?PQ.fmtDate(b.at):b.due;return (d?d+' ✓':'تم الكسر ✓')+(b.val!=null?' ('+b.val+' MPa)':'')}
 if(!b.known)return 'غير معروف';
 return b.due}
function brCell(b){if(!b)return '<span class="pq-mut">—</span>';
 if(b.done)return '<span class="pq-chip g" title="تم الكسر">'+esc(b.at?PQ.fmtDate(b.at):b.due)+' ✓</span>'+(b.val!=null?'<div class="pq-mut" style="font-size:10.5px" dir="ltr">'+esc(b.val)+' MPa</div>':'');
 if(!b.known)return '<span class="pq-mut" title="تاريخ الصب غير مسجل في سجل الصبة">غير معروف</span>';
 var od=b.due<PQ.today();
 return '<span'+(od?' style="color:#b91c1c;font-weight:800" title="موعد الكسر متأخر"':'')+'>'+esc(b.due)+'</span>'+(od?'<div style="font-size:10.5px;color:#b91c1c;font-weight:700">متأخر</div>':'')}
function cementOf(p){var f=p.f||{},h='';if(f.cement)h+=esc(String(f.cement));if(f.cementContent)h+='<div class="pq-mut">'+esc(f.cementContent)+'</div>';return h}
function cementTxt(p){var f=p.f||{};return [f.cement,f.cementContent].filter(Boolean).join(' ')}
function specOf(p){var v=(p.f||{}).spec28;return(v==null||v==='')?'':v}
function build(ps){return ps.filter(function(p){return p.code}).map(function(p){var f=p.f||{},br=breakInfo(p);
 return{id:p._id,seq:p.codeSeq||0,year:p.codeYear||'',code:p.code,site:p.site||'',client:f.client||'',project:p.project||f.project||'',consultant:f.consultant||'',element:f.structure||'',mix:f.mix||'',cement:cementOf(p),cementTxt:cementTxt(p),spec:specOf(p),qty:qtyOf(p),date:p.date||'',b7:br[7],b28:br[28],tech:techs(p),cubes:cubeOf(p._id),status:p.status||'',disp:p.disp||''}})
 .sort(function(a,b){return(b.year-a.year)||(b.seq-a.seq)})}
/* ---------- رمز QR لكل كود: يفتح بيانات الكود كاملة للقراءة فقط من غير تسجيل دخول ----------
   رابط الكود محفوظ مع الكود نفسه: معرّف المشاركة مشتق من معرّف الصبة (q+معرّف الصبة)، فالرابط ثابت
   ومينفعش يتغير أو يتكرر، وأي حد يمسحه يفتح صفحة القراءة فقط (pq-view) بدون حساب. */
function qrBase(){try{var c=(window.CCVer&&CCVer.cfg&&CCVer.cfg())||{};var b=String(c.baseUrl||'').replace(/\/+$/,'');if(b)return b}catch(e){}
 var u=location.href.split('#')[0].split('?')[0];return u.replace(/\/[^\/]*$/,'')}
function tokOf(pid){return 'q'+pid}
function viewUrl(pid){return qrBase()+'/pq-view.html?s='+encodeURIComponent(tokOf(pid))}
/* في التجربة الرمز يفتح صفحة بيانات الكود التجريبي: نفس الصفحة اللي بيفتحها الرمز الحقيقي، بكود النموذج */
function demoUrl(){return qrBase()+'/pq-view.html?s='+encodeURIComponent(DEMO)}
function viewUrlFor(pid){return DEMO?demoUrl():viewUrl(pid)}
function qrCell(u,id){return '<a href="'+esc(u)+'" target="_blank" rel="noopener" title="فتح بيانات الكود للقراءة فقط">'+qrSvg(u,12)+'</a>'
 +'<button type="button" class="pq-btn ghost sm" data-qrdl="'+esc(id)+'" style="margin-top:2px;padding:1px 5px;font-size:10px" title="تنزيل الرمز كصورة لإرسالها">PNG</button>'}
function qrSvg(url,mm){try{if(!window.qrcode)return '';var q=window.qrcode(0,'M');q.addData(url);q.make();
 var n=q.getModuleCount(),m=4,d='';
 for(var r=0;r<n;r++){var c=0;while(c<n){if(q.isDark(r,c)){var s=c;while(c<n&&q.isDark(r,c))c++;d+='M'+(s+m)+' '+(r+m)+'h'+(c-s)+'v1h-'+(c-s)+'z'}else c++}}
 var t=n+2*m;return '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="QR" width="'+mm+'mm" height="'+mm+'mm" viewBox="0 0 '+t+' '+t+'" shape-rendering="crispEdges" style="display:block;width:'+mm+'mm;height:'+mm+'mm;background:#fff"><rect width="'+t+'" height="'+t+'" fill="#fff"/><path d="'+d+'" fill="#000"/></svg>'}catch(e){return ''}}
function qrPng(url,name){try{var q=window.qrcode(0,'M');q.addData(url);q.make();var n=q.getModuleCount(),m=4,sc=Math.max(4,Math.floor(600/(n+2*m))),sz=(n+2*m)*sc;
 var c=document.createElement('canvas');c.width=sz;c.height=sz;var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,sz,sz);x.fillStyle='#000';
 for(var r=0;r<n;r++)for(var cc=0;cc<n;cc++)if(q.isDark(r,cc))x.fillRect((cc+m)*sc,(r+m)*sc,sc,sc);
 c.toBlob(function(b){var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name+'-qr.png';document.body.appendChild(a);a.click();setTimeout(function(){a.remove();URL.revokeObjectURL(a.href)},600)})}catch(e){}}
var qrReady={};
/* رمز الكود بيفتح نسخة منشورة (pq_pub) للقراءة فقط. الرمز ثابت لكل صبة (q+معرّف الصبة)،
   والنسخة بتتحدث لما النتائج تتغير، لكن الصبة نفسها مابقتش مقروءة للعامة. */
function ensureShare(p){var tok=tokOf(p._id);
 if(qrReady[tok]!==undefined)return Promise.resolve(qrReady[tok]);
 if(!PQ.hasAny(['manager','quality'])){qrReady[tok]=null;return null}
 return PQ.getDoc('/pq_shares/'+tok).catch(function(){return null}).then(function(sh){
  var step=(sh&&sh.pourId===p._id)?Promise.resolve():PQ.settings().catch(function(){return null}).then(function(st){
   return PQ.createDoc('/pq_shares',tok,{lab:PQ.lab(),at:Date.now(),by:PQ.email(),active:true,pourId:p._id,items:['pours','results'],snap:{minStrength:(st&&st.minStrength)||''}})}).catch(function(){return null});
  return step.then(function(){return PQ.publishShare(tok,{pourIds:[p._id],items:['pours','results']})})
 }).then(function(){qrReady[tok]=tok;return tok},function(){qrReady[tok]=null;return null})}
function fillQrs(rs){rs.forEach(function(r){var cell=document.getElementById('qr-'+r.id);
 if(DEMO){if(cell)cell.innerHTML=qrCell(viewUrlFor(r.id),r.id);return}
 ensureShare({_id:r.id}).then(function(tok){
 if(!cell)return;
 if(!tok){cell.innerHTML='<span class="pq-mut" style="font-size:10.5px" title="يفتحه مدير المحطة أو مدير الجودة مرة واحدة ليظهر الرمز">—</span>';return}
 cell.innerHTML=qrCell(viewUrl(r.id),r.id);})})}
function filtered(){var q=(document.getElementById('cd-q')||{}).value||'',s=(document.getElementById('cd-site')||{}).value||'',y=(document.getElementById('cd-year')||{}).value||'';q=q.trim().toLowerCase();
 return rows.filter(function(r){if(s&&r.site!==s)return false;if(y&&String(r.year)!==y)return false;
  if(q&&(r.code+' '+r.site+' '+r.client+' '+r.project+' '+r.consultant+' '+r.element+' '+r.tech+' '+r.disp+' '+r.mix+' '+r.cementTxt).toLowerCase().indexOf(q)<0)return false;return true})}
function stName(r){return (ST[r.status]||['—'])[0]}
/* ---------- الشاشة ---------- */
function drawRows(){var rs=filtered(),box=document.getElementById('cd-body');
 box.innerHTML=rs.length?rs.map(function(r){var st=ST[r.status]||['—','n'];
  return '<tr><td data-h="الكود"><div style="display:flex;gap:7px;align-items:flex-start">'
   +'<div style="min-width:0"><a class="pq-btn ghost sm" dir="ltr" '+(DEMO?('href="'+esc(demoUrl())+'" target="_blank" rel="noopener" title="فتح بيانات الكود (نسخة تجريبية)"'):('href="pq-pour.html?id='+esc(r.id)+'" data-pid="'+esc(r.id)+'" title="فتح الصبة"'))+'>'+esc(r.code)+'</a>'
   +'<div style="margin-top:4px;display:flex;gap:5px;align-items:center;flex-wrap:wrap"><span class="pq-chip '+st[1]+'">'+st[0]+'</span>'+(r.disp?'<span class="pq-mut">'+esc(r.disp)+'</span>':'')+'</div></div>'
   +'<div class="cd-qr" id="qr-'+esc(r.id)+'" style="text-align:center"><span class="pq-mut" style="font-size:10.5px">…</span></div>'
   +'</div></td>'
  +'<td data-h="الموقع">'+esc(r.site)+'</td>'
  +'<td data-h="العميل / المشروع">'+esc(r.client)+'<br><span class="pq-mut">'+esc(r.project)+'</span></td>'
  +'<td data-h="الاستشاري">'+esc(r.consultant)+'</td>'
  +'<td data-h="العنصر">'+esc(r.element)+'</td>'
  +'<td data-h="الخرسانة">'+esc(r.mix||'—')+'</td>'
  +'<td data-h="نوع الأسمنت (كجم/م³)">'+(r.cement||'<span class="pq-mut">—</span>')+'</td>'
  +'<td data-h="جهد 28 يوم المطلوب (MPa)">'+(r.spec===''?'<span class="pq-mut">—</span>':'<b dir="ltr">'+esc(r.spec)+'</b>')+'</td>'
  +'<td data-h="الكمية (م³)">'+(r.qty===''?'<span class="pq-mut">—</span>':'<b dir="ltr">'+esc(r.qty)+'</b>')+'</td>'
  +'<td data-h="تاريخ الصب">'+esc(r.date||'—')+'</td>'
  +'<td data-h="كسر 7 أيام">'+brCell(r.b7)+'</td>'
  +'<td data-h="كسر 28 يوم">'+brCell(r.b28)+'</td>'
  +'<td data-h="الفني">'+esc(r.tech||'—')+'</td>'
  +'<td data-h="المكعبات">'+esc(r.cubes===''?'—':r.cubes)+'</td></tr>'}).join('')
  :'<tr><td colspan="14" class="pq-mut" style="text-align:center">لا توجد أكواد.</td></tr>';
 var c=document.getElementById('cd-cnt');if(c)c.textContent=rs.length+' كود';
 fillQrs(rs)}
/* فني العينات مايفتحش كود مش من مواقعه */
function guardClick(e){var a=(!DEMO&&e.target&&e.target.closest)?e.target.closest('a[data-pid]'):null;
 if(a){var id=a.getAttribute('data-pid'),r=null;rows.forEach(function(x){if(x.id===id)r=x});
  if(r&&!PQ.inSites(r.site)){e.preventDefault();alert('الكود '+r.code+' تابع لـ'+(r.site||'موقع غير مسجل')+'، وده مش من مواقعك. راجع مدير المحطة لو محتاج صلاحية عليه.');return}}
 var d=e.target&&e.target.closest?e.target.closest('[data-qrdl]'):null;
 if(d){e.preventDefault();qrPng(viewUrlFor(d.getAttribute('data-qrdl')),d.getAttribute('data-qrdl'))}}
function csv(){var rs=filtered(),H=['الكود','رقم الصبة','الحالة','الموقع','العميل','المشروع','الاستشاري','العنصر','الخرسانة','نوع الأسمنت / المحتوى (كجم/م³)','جهد 28 يوم المطلوب (MPa)','الكمية (م³)','تاريخ الصب','كسر 7 أيام','كسر 28 يوم','الفني','المكعبات','رابط الكود (QR)'];
 var L=[H].concat(rs.map(function(r){return[r.code,r.disp,stName(r),r.site,r.client,r.project,r.consultant,r.element,r.mix,r.cementTxt,r.spec,r.qty,r.date,brTxt(r.b7),brTxt(r.b28),r.tech,r.cubes,(DEMO?demoUrl():(qrReady[tokOf(r.id)]?viewUrl(r.id):''))]}));
 /* حماية من حقن الصيغ: أي خانة تبدأ بـ = + - @ بتتكتب كنص عشان ما تتنفذش في Excel */
 var t='\ufeff'+L.map(function(a){return a.map(function(v){v=String(v==null?'':v);if(/^[=+\-@\t\r]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'}).join(',')}).join('\r\n');
 var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv;charset=utf-8'}));a.download='sample-codes-'+PQ.today()+'.csv';a.click()}
/* ---------- تنسيق الشاشة وورقة الطباعة ---------- */
function pageCss(){if(document.getElementById('cd-css'))return;var s=document.createElement('style');s.id='cd-css';
 s.textContent='@media(min-width:1200px){.pq-wrap{max-width:1360px}}'
 +'#cd-tbl{font-size:11px}'
 +'@media(min-width:701px){#cd-tbl th,#cd-tbl td{padding:5px 4px;white-space:nowrap}'
 +'#cd-tbl td:nth-child(1),#cd-tbl td:nth-child(2),#cd-tbl td:nth-child(3),#cd-tbl td:nth-child(5),#cd-tbl td:nth-child(7),#cd-tbl td:nth-child(13){white-space:normal}'
 +'#cd-tbl td:nth-child(1) a.pq-btn{white-space:nowrap}'
 +'#cd-tbl td:nth-child(1) .pq-chip{font-size:10.5px;padding:2px 8px;margin:0}'
 +'#cd-tbl .cd-qr{flex:0 0 auto;width:40px}'
 +'#cd-tbl .cd-qr svg{width:40px;height:40px}}'
 +'@media(max-width:700px){#cd-tbl th,#cd-tbl td{padding:3px 8px;white-space:normal!important}'
 +'#cd-tbl .cd-qr{width:64px}#cd-tbl .cd-qr svg{width:64px;height:64px}}'
 +'#cd-paper{display:none}'
 +'@media print{@page{size:A4 landscape;margin:8mm}'
 +'#cd-paper{display:block}'
 +'body.pq-ltp #cd-paper{display:block!important}'
 +'.cd-pg{page-break-after:always;break-after:page;overflow:hidden;color:#111;font-family:Cairo,system-ui,sans-serif}'
 +'.cd-pg:last-child{page-break-after:auto;break-after:auto}'
 +'.cd-hd{display:flex;justify-content:space-between;align-items:flex-start;gap:8mm;border-bottom:1.5pt solid #111;padding-bottom:1.5mm;margin-bottom:2.5mm}'
 +'.cd-hd-r{display:flex;gap:3mm;align-items:center}'
 +'.cd-hd-r img{height:13mm;object-fit:contain}'
 +'.cd-hd-t{font-weight:800;font-size:10.5pt;line-height:1.3}'
 +'.cd-hd-s{font-size:7pt;color:#333;line-height:1.35}'
 +'.cd-hd-l{text-align:left}'
 +'.cd-title{font-size:14pt;font-weight:800;line-height:1.25}'
 +'.cd-meta{font-size:7pt;color:#333;margin-top:0.8mm}'
 +'.cd-tb{width:100%;border-collapse:collapse;table-layout:fixed;font-size:7.2pt}'
 +'.cd-tb th,.cd-tb td{border:0.5pt solid #777;padding:0.9mm 0.8mm;vertical-align:top;word-wrap:break-word;overflow-wrap:break-word;hyphens:auto}'
 +'.cd-tb th{background:#e9e9e9;font-weight:800;font-size:7pt;text-align:center;line-height:1.25}'
 +'.cd-tb td{text-align:center;line-height:1.35}'
 +'.cd-tb td.rt{text-align:right}'
 +'.cd-tb td .sm{font-size:6.4pt;color:#444;display:block}'
 +'.cd-tb tr{page-break-inside:avoid;break-inside:avoid}'
 +'.cd-late{color:#b91c1c;font-weight:800}'
 +'.cd-ft{display:flex;justify-content:space-between;font-size:6.8pt;color:#333;border-top:0.5pt solid #999;margin-top:1.5mm;padding-top:0.8mm}'
 +'.cd-sig{display:flex;gap:8mm;margin-top:3mm}'
 +'.cd-sig>div{flex:1;border:0.5pt solid #777;padding:1.5mm 2mm;min-height:14mm;font-size:7.2pt;color:#111}'
 +'.cd-sig b{font-weight:800}'
 +'}';
 document.head.appendChild(s)}
/* ---------- ورقة الطباعة ---------- */
function plantInfo(){var c={};try{c=JSON.parse(localStorage.getItem('pq-plant-info')||'{}')}catch(e){}
 return{name:window.PQ_BRAND||'',logo:window.PQ_LOGO||'',addr:c.addr||window.PQ_ADDR||'',phone:c.phone||window.PQ_PHONE||''}}
function pBr(b){if(!b)return '—';var t=brTxt(b);
 if(b.done||!b.known)return esc(t);
 return b.due<PQ.today()?'<span class="cd-late">'+esc(t)+'</span>':esc(t)}
function pRow(r){var st=stName(r);
 return '<tr><td><b dir="ltr" style="unicode-bidi:isolate">'+esc(r.code)+'</b>'+(r.disp?'<span class="sm">'+esc(r.disp)+'</span>':'')+'<span class="sm">'+esc(st)+'</span></td>'
 +'<td class="rt">'+esc(r.site||'—')+'</td>'
 +'<td class="rt">'+esc(r.client||'—')+(r.project?'<span class="sm">'+esc(r.project)+'</span>':'')+'</td>'
 +'<td class="rt">'+esc(r.consultant||'—')+'</td>'
 +'<td class="rt">'+esc(r.element||'—')+'</td>'
 +'<td>'+esc(r.mix||'—')+'</td>'
 +'<td>'+esc(r.cementTxt||'—')+'</td>'
 +'<td>'+esc(r.spec===''?'—':r.spec)+'</td>'
 +'<td>'+esc(r.qty===''?'—':r.qty)+'</td>'
 +'<td>'+esc(r.date||'—')+'</td>'
 +'<td>'+pBr(r.b7)+'</td>'
 +'<td>'+pBr(r.b28)+'</td>'
 +'<td class="rt">'+esc(r.tech||'—')+'</td>'
 +'<td>'+esc(r.cubes===''?'—':r.cubes)+'</td></tr>'}
function pHead(){return '<thead><tr><th style="width:9%">الكود</th><th style="width:8%">الموقع</th><th style="width:11%">العميل / المشروع</th><th style="width:8%">الاستشاري</th><th style="width:8%">العنصر</th><th style="width:5%">الخرسانة</th><th style="width:9%">نوع الأسمنت / المحتوى كجم/م³</th><th style="width:5%">جهد 28 يوم MPa</th><th style="width:4.5%">الكمية م³</th><th style="width:6.5%">تاريخ الصب</th><th style="width:7%">كسر 7 أيام</th><th style="width:7%">كسر 28 يوم</th><th style="width:6.5%">الفني</th><th style="width:4.5%">المكعبات</th></tr></thead>'}
function pSig(){return '<div class="cd-sig"><div><b>مدير الجودة / مدير المحطة</b><br>الاسم: ..............................<br><br>التوقيع: .............................. &nbsp;&nbsp; التاريخ: ......................</div>'
 +'<div><b>فني العينات</b><br>الاسم: ..............................<br><br>التوقيع: .............................. &nbsp;&nbsp; التاريخ: ......................</div></div>'}
function printReport(){pageCss();
 var rs=filtered();
 var box=document.getElementById('cd-paper');
 if(!box){box=document.createElement('div');box.id='cd-paper';document.body.appendChild(box)}
 var pages=Math.max(1,Math.ceil(rs.length/PER));
 var t=PQ.today(),tm=PQ.fmtTime(Date.now());
 var fSite=(document.getElementById('cd-site')||{}).value||'',fYear=(document.getElementById('cd-year')||{}).value||'';
 var fQ=((document.getElementById('cd-q')||{}).value||'').trim();
 var filter='السنة: '+(fYear||'كل السنوات')+' · الموقع: '+(fSite||'كل المواقع')+(fQ?' · بحث: '+fQ:'');
 var pi=plantInfo();
 var h='';
 for(var i=0;i<pages;i++){
  var part=rs.slice(i*PER,(i+1)*PER);
  h+='<div class="cd-pg fp-page">'
   +'<div class="cd-hd"><div class="cd-hd-r">'+(pi.logo?'<img src="'+esc(pi.logo)+'" alt="">':'')
   +'<div><div class="cd-hd-t">'+esc(pi.name||'')+'</div><div class="cd-hd-s">'+esc(pi.addr)+(pi.phone?' · ت: '+esc(pi.phone):'')+'</div></div></div>'
   +'<div class="cd-hd-l"><div class="cd-title">سجل الأكواد</div><div class="cd-meta">تاريخ الطباعة: <span dir="ltr">'+esc(t)+'</span> — <span dir="ltr">'+esc(tm)+'</span></div>'
   +'<div class="cd-meta">'+esc(filter)+' · عدد الأكواد: '+rs.length+'</div></div></div>'
   +'<table class="cd-tb">'+pHead()+'<tbody>'+(part.length?part.map(pRow).join(''):'<tr><td colspan="14">لا توجد أكواد مطابقة للفلتر.</td></tr>')+'</tbody></table>'
   +(i===pages-1?pSig():'')
   +'<div class="cd-ft"><span>صفحة '+(i+1)+' من '+pages+'</span><span>طُبع من منصة جودة المحطة</span></div>'
   +'</div>';
 }
 box.innerHTML=h;
 PQ.printAs(['سجل الأكواد',(fYear||'كل السنوات'),t])}
function draw(){pageCss();
 var sites=[],years=[];rows.forEach(function(r){if(r.site&&sites.indexOf(r.site)<0)sites.push(r.site);if(r.year&&years.indexOf(String(r.year))<0)years.push(String(r.year))});
 root.innerHTML='<div class="pq-card"><div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px"><h2 style="margin:0">سجل الأكواد <span class="pq-chip n" id="cd-cnt"></span></h2><div class="no-print" style="display:flex;gap:6px"><button class="pq-btn sm" id="cd-csv">تصدير CSV</button><button class="pq-btn ghost sm" id="cd-print">طباعة</button></div></div>'
 +(scopedNote?'<div class="pq-note" style="margin-top:8px">'+scopedNote+'</div>':'')
 +'<p class="pq-mut" style="margin:6px 0 10px">'+(DEMO?'كود نموذج تجريبي بكل بياناته: الموقع والمشروع والاستشاري والعنصر ونوع الخرسانة ونوع الأسمنت والجهد المطلوب بعد 28 يوم والكمية وتاريخ الصب وتاريخي الكسر 7 و28 يوم والفني وعدد المكعبات. اضغط على الكود أو على رمز QR لفتح بيانات الكود كاملة للقراءة فقط بدون تسجيل دخول (زر PNG ينزل الرمز كصورة لإرسالها). في النسخة الحقيقية كل كود في السجل عنده رمزه الخاص. و«طباعة» تُخرج السجل في ورقة تقرير بترويسة المحطة.':'كل كود عينة مربوط بصبته: الموقع والمشروع والاستشاري والعنصر ونوع الخرسانة ونوع الأسمنت والجهد المطلوب بعد 28 يوم والكمية وتاريخ الصب وتاريخي الكسر 7 و28 يوم والفني وعدد المكعبات. اضغط على الكود لفتح الصبة، وعلى رمز QR لفتح بيانات الكود كاملة للقراءة فقط بدون تسجيل دخول (زر PNG ينزل الرمز كصورة لإرسالها). و«طباعة» تُخرج السجل في ورقة تقرير بترويسة المحطة.</p>')
 +'<div class="pq-grid c3" id="cd-filters"><div class="pq-f"><label>بحث</label><input id="cd-q" placeholder="كود، موقع، عميل، فني، أسمنت..."></div><div class="pq-f"><label>الموقع</label><select id="cd-site"><option value="">الكل</option>'+sites.map(function(s){return '<option>'+esc(s)+'</option>'}).join('')+'</select></div><div class="pq-f"><label>السنة</label><select id="cd-year"><option value="">الكل</option>'+years.sort().map(function(s){return '<option>'+esc(s)+'</option>'}).join('')+'</select></div></div>'
 +'<div class="pq-tw" style="margin-top:10px"><table class="pq-tbl resp" id="cd-tbl"><thead><tr><th>الكود / QR</th><th>الموقع</th><th>العميل / المشروع</th><th>الاستشاري</th><th>العنصر</th><th>الخرسانة</th><th>نوع الأسمنت<br><span style="font-weight:400;font-size:10.5px">المحتوى كجم/م³</span></th><th>جهد 28 يوم (MPa)</th><th>الكمية (م³)</th><th>تاريخ الصب</th><th>كسر 7 أيام</th><th>كسر 28 يوم</th><th>الفني</th><th>المكعبات</th></tr></thead><tbody id="cd-body"></tbody></table></div></div>';
 ['cd-q','cd-site','cd-year'].forEach(function(i){var e=document.getElementById(i);e.oninput=e.onchange=drawRows});
 document.getElementById('cd-csv').onclick=csv;document.getElementById('cd-print').onclick=printReport;
 document.getElementById('cd-body').addEventListener('click',guardClick);
 drawRows()}
var scopedNote='';
/* ---------- النسخة التجريبية: سجل من كود النموذج، رمز QR محلي، بدون فايربيز ---------- */
function demoRows(){var p=PQSample.pour()||{},sets=PQSample.sets()||[],f=p.f||{};
 function br(age){var due=p.date?PQ.addDays(p.date,age):'',done=false,at='',val=null;
  sets.forEach(function(s){if(+s.age!==age)return;var hist=s.history||[];
   for(var i=hist.length-1;i>=0;i--){if(hist[i]&&hist[i].stage==='broken'){at=hist[i].at||'';break}}
   var ms=(s.results||[]).map(function(x){return +x.mpa}).filter(function(x){return isFinite(x)});
   if(at||s.stage==='broken'||ms.length){done=true;if(ms.length&&val==null)val=Math.round(ms.reduce(function(a,b){return a+b},0)/ms.length*10)/10}});
  return {age:age,known:!!p.date,due:due,done:done,at:at,val:val}}
 var cubes=0;sets.forEach(function(s){cubes+=(+s.count||((s.results||[]).length)||0)});
 return [{id:p._id||'demo',seq:p.codeSeq||0,year:String(p.codeYear||''),code:p.code||'',site:p.site||'',client:f.client||'',
  project:f.project||p.project||'',consultant:f.consultant||'',element:f.structure||p.element||'',mix:f.mix||p.grade||'',
  cement:cementOf(p),cementTxt:cementTxt(p),spec:specOf(p),qty:qtyOf(p),date:p.date||'',b7:br(7),b28:br(28),
  tech:techs(p),cubes:cubes,status:p.status||'',disp:p.disp||'',demo:true}]}
function demoBoot(){var b=window.PQ_BRAND||'';document.title='سجل الأكواد - '+b;
 try{var st=document.createElement('style');st.id='cd-demo-css';
  st.textContent='.pq-top{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 4px}.pq-top .brand{font-weight:800;font-size:13.5px}'
  +'#pq-lang{top:auto!important;bottom:14px!important;left:12px!important;right:auto!important;z-index:50}'
  +'@media(max-width:640px){.pq-top .brand{flex:1 1 100%;order:1;white-space:normal;font-size:13px;line-height:1.45;text-align:center}.pq-top .pq-chip{order:2;margin:0 auto}}'
  /* في التجربة الرمز أكبر شوية عن السجل الحقيقي علشان يتقرأ بالموبايل من على الشاشة مباشرة */
  +'@media(min-width:701px){#cd-tbl .cd-qr{width:96px!important}#cd-tbl .cd-qr svg{width:88px!important;height:88px!important}}'
  +'@media(max-width:700px){#cd-tbl .cd-qr{width:104px!important}#cd-tbl .cd-qr svg{width:96px!important;height:96px!important}}';
  document.head.appendChild(st)}catch(e){}
 try{var tp=document.createElement('div');tp.className='pq-top no-print';
  tp.innerHTML='<span class="brand">'+esc(b)+'</span><span class="pq-chip n">نسخة تجريبية (قراءة فقط)</span>';
  document.body.insertBefore(tp,document.body.firstChild)}catch(e){}
 rows=demoRows();setsAll=[];draw();
 try{var bn=document.createElement('div');bn.className='pq-note no-print';
  bn.setAttribute('style','margin:0 0 10px;background:#fff7e6;border:1px solid #f0c36d');
  bn.innerHTML='<b>نسخة تجريبية للعرض فقط.</b> البيانات وهمية ولا تخص أي صبة حقيقية، ولا تُحفظ ولا تُعدّل. رمز QR على الكود يفتح صفحة بيانات الكود كاملة بدون تسجيل دخول، وزر PNG ينزّل الرمز كصورة.';
  root.insertBefore(bn,root.firstChild)}catch(e){}}
if(DEMO){demoBoot()}
else PQui.boot('سجل الأكواد',function(me){
 var scoped=!PQ.hasAny(['manager','quality']);
 var mine=((me&&me.sites)||[]).filter(Boolean);
 if(scoped)scopedNote=mine.length?('بتشوف أكواد مواقعك فقط: '+mine.join('، ')+'. لو محتاج موقع تاني راجع مدير المحطة.'):'حسابك غير مرتبط بأي موقع في شاشة المستخدمين، فلن تظهر لك أكواد. راجع مدير المحطة ليضيف مواقعك.';
 Promise.all([PQ.listColl(PQ.labPath()+'/pq_pours',1000),PQ.queryGroup('sets',null,3000).catch(function(){return[]})]).then(function(r){setsAll=r[1];var ps=r[0]||[];
  if(scoped)ps=ps.filter(function(p){return p&&mine.indexOf(p.site)>=0});
  rows=build(ps);draw()},function(e){root.innerHTML='<div class="pq-card">تعذر التحميل: '+esc(PQ.friendly(e))+'</div>'})});
})();
