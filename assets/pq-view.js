/* Consultant read-only view (approved mockup d3_consult). Opens via share token: pq-view.html?s=TOKEN.
   No sign-in; the random share token + random pour ids are the access secret (rules allow get-only). */
(function(){
var root=document.getElementById('pq-root');
var token=new URLSearchParams(location.search).get('s');
function esc(s){return PQ.esc(s)}
function avg(m){m=(m||[]).filter(function(x){return x!=null&&x!==''});return m.length?Math.round(m.reduce(function(a,b){return a+(+b)},0)/m.length*10)/10:null}
function setAvg(s){var rs=(s.results||[]).map(function(r){return r.mpa});var a=avg(rs);if(a!=null)return a;
 return avg((s._cubes||[]).map(function(c){return c.mpa}))}
if(!token){root.innerHTML='<div class="pq-note red">رابط غير صالح.</div>';return}
if(window.PQSample&&PQSample.isDemo(token)){renderOne(PQSample.pour(),PQSample.trucks(),PQSample.sets(),null,{pourId:null},true);return}
PQ.getDocAnon('/pq_shares/'+token).then(function(sh){
 if(!sh||sh.revoked||sh.active===false)throw new Error('الرابط منتهي أو متلغي.');
 var lp='/station_labs/'+encodeURIComponent(sh.lab);
 if(sh.pourId)return onePour(sh,lp);
 return siteView(sh,lp);
}).catch(function(e){root.innerHTML='<div class="pq-note red">'+esc(e.message||'رابط غير صالح.')+'</div>'});
/* ---- site scope: table of pours + cube results (mockup d3_consult) ---- */
function siteView(sh,lp){
 var ids=sh.pourIds||[];
 if(!ids.length){root.innerHTML='<div class="pq-note">لا صبات مشمولة في هذا الرابط.</div>';return}
 Promise.all(ids.map(function(pid){return PQ.getDocAnon(lp+'/pq_pours/'+pid).then(function(p){
  if(!p)return null;
  return PQ.listCollAnon(p._path+'/sets',50).then(function(sets){
   return Promise.all(sets.map(function(s){return PQ.listCollAnon(s._path+'/cubes',20).then(function(cs){s._cubes=cs;return s})})).then(function(){p._sets=sets;return p})})})})).then(function(ps){
  ps=ps.filter(function(x){return x});
  ps.sort(function(a,b){return(a.date||'').localeCompare(b.date||'')});
  var ages=[];ps.forEach(function(p){(p._sets||[]).forEach(function(s){if(ages.indexOf(s.age)<0)ages.push(s.age)})});
  ages.sort(function(a,b){return(+a)-(+b)});
  var h='<div class="pq-card"><h2 style="margin-top:0">الصبات ونتائج المكعبات</h2><div class="pq-tw"><table class="pq-tbl resp"><thead><tr><th>التاريخ</th><th>العنصر</th><th>الكمية</th><th>عدد المكعبات</th>';
  ages.forEach(function(a){h+='<th>'+a+' أيام</th>'});
  h+='<th>التقييم</th></tr></thead><tbody>';
  h+=ps.map(function(p){
   var cubes=0;(p._sets||[]).forEach(function(s){cubes+=(s.results&&s.results.length)||(s._cubes||[]).length||(s.cubes||0)});
   if(!cubes&&p.agesPlan)Object.keys(p.agesPlan).forEach(function(a){cubes+=+p.agesPlan[a]||0});
   var row='<tr><td data-h="التاريخ">'+esc((p.date||'').slice(5).split('-').reverse().join('/'))+'</td><td data-h="العنصر">'+esc(p.element||(p.f&&(p.f.structure||p.f.element))||'—')+'</td><td data-h="الكمية">'+(p.totalQty||'—')+'</td><td data-h="عدد المكعبات">'+(cubes||'—')+'</td>';
   var av28=null;
   ages.forEach(function(a){var st=(p._sets||[]).filter(function(s){return+s.age===+a});var av=st.length?setAvg(st[0]):null;if(+a===28)av28=av;
    row+='<td data-h="'+a+' أيام">'+(av!=null?av:'-')+'</td>'});
   var ev;
   if(av28!=null){var spec=p.f&&+p.f.spec28;ev=(spec&&av28<spec)?'<span class="pq-chip r">غير مطابق</span>':'<span class="pq-chip g">مطابق</span>'}
   else ev='<span class="pq-chip o">قيد المتابعة</span>';
   return row+'<td data-h="التقييم">'+ev+'</td></tr>'}).join('')||'<tr><td colspan="9" class="pq-mut">لا صبات.</td></tr>';
  h+='</tbody></table></div><div class="pq-mut" style="margin-top:6px">الرابط يعرض البنود التي اخترها مدير الجودة فقط.</div></div>';
  var hdr=document.getElementById('pq-hdr');if(hdr)hdr.textContent='عرض استشاري (قراءة فقط)'+(sh.site?' - مشروع '+sh.site:'');
  root.innerHTML=h});
}
/* ---- single pour scope (links created from the pour report) ---- */
function renderOne(p,trucks,sets,site,sh,demo){
    var h='<div class="pq-card pv-hero"><h2 style="margin-top:0">صبة '+esc(p.disp||p.pourId||'')+'</h2><div class="pq-mut">'+esc(site?site.name+' — '+(site.project||''):(p.site||''))+' · '+esc(p.date||'')+' · '+esc(p.element||(p.f&&(p.f.structure||p.f.element))||'')+' · '+esc(p.grade||(p.f&&p.f.mix)||'')+'</div>';
    h+='<div class="pq-cards" style="margin-top:10px"><div class="pq-card"><div class="pq-mut">خلاطات الخرسانة</div><div style="font-size:24px;font-weight:800">'+(trucks.length||p.truckCount||0)+'</div></div><div class="pq-card"><div class="pq-mut">كمية</div><div style="font-size:24px;font-weight:800">'+(trucks.reduce(function(a,t){var v=(t.vol!=null&&t.vol!=='')?t.vol:t.qty;v=parseFloat(String(v==null?'':v).replace(/[\u0660-\u0669]/g,function(c){return c.charCodeAt(0)-1632}).replace(/,/g,'.'));return a+(isFinite(v)?v:0)},0)||p.totalQty||0)+' م³</div></div><div class="pq-card"><div class="pq-mut">الحالة</div><div style="font-size:24px;font-weight:800">'+esc(p.status==='approved'?'معتمدة':p.status==='closed'?'مغلقة':'جارية')+'</div></div></div></div>';
    /* بيانات الكود كاملة: كل قيمة مسحوبة من سجل الصبة أو من مجموعات مكعباتها، وغير المسجل يظهر «—» */
    var f=p.f||{};
    function v(x){return (x==null||x==='')?'—':String(x)}
    var cubes=0;(sets||[]).forEach(function(s){cubes+=(+s.count||0)});
    var brk=[7,28].map(function(age){
      var due=p.date?PQ.addDays(p.date,age):'',done=false,at='',val=null;
      (sets||[]).forEach(function(s){if(+s.age!==age)return;var hist=s.history||[];
        for(var i=hist.length-1;i>=0;i--){if(hist[i]&&hist[i].stage==='broken'){at=hist[i].at||'';break}}
        var ms=(s.results||[]).map(function(x){return +x.mpa}).filter(function(x){return isFinite(x)});
        if(!ms.length)ms=(s._cubes||[]).map(function(c){return +c.mpa}).filter(function(x){return isFinite(x)});
        if(at||s.stage==='broken'||ms.length){done=true;if(ms.length&&val==null)val=Math.round(ms.reduce(function(a,b){return a+b},0)/ms.length*10)/10}});
      var txt;
      if(done)txt='تم الكسر'+(at?' '+PQ.fmtDate(at):(due?' '+due:''));
      else if(!p.date)txt='غير معروف (تاريخ الصب غير مسجل)';
      else if(due<PQ.today())txt='متأخر — كان مستحقا '+due;
      else txt='مستحق '+due;
      return {age:age,done:done,txt:txt,late:!done&&!!p.date&&due<PQ.today()};
    });
    h+='<div class="pq-card pv-hd" style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;border-bottom:2.5px solid #1e3a8a">'
      +'<div style="display:flex;align-items:center;gap:12px"><img src="assets/logo.jpg" alt="" style="height:52px;border-radius:4px"><div><div style="font-weight:800;font-size:13.5px;white-space:nowrap">'+esc(window.PQ_BRAND||'White Sea Mix')+' — منصة جودة المحطة</div>'
      +'<div class="pq-mut" style="font-size:11px">'+esc(window.PQ_ADDR||'')+(window.PQ_PHONE?' · '+esc(window.PQ_PHONE):'')+'</div></div></div>'
      +'<div style="text-align:left;font-size:11.5px;line-height:1.7;white-space:nowrap"><div><b>كود الصبة:</b> '+esc(v(p.code||p.disp))+'</div><div><b>تاريخ الصب:</b> '+esc(v(p.date))+'</div></div></div>';
    h+='<div class="pq-card"><h2 style="margin-top:0">بيانات الصبة</h2><div class="pq-grid c3" style="gap:6px 14px">'
      +[['الموقع',p.site],['العميل / المشروع',[f.client,f.project||p.project].filter(Boolean).join(' — ')],
        ['العنصر',f.structure||p.element],['نوع الخرسانة',f.mix||p.grade],
        ['نوع الأسمنت',[f.cement,f.cementContent?('('+f.cementContent+' كجم/م³)'):''].filter(Boolean).join(' ')],
        ['الجهد المطلوب 28 يوم',f.spec28?(f.spec28+' MPa'):''],['الكمية',(p.totalQty||p.plannedVol)?((p.totalQty||p.plannedVol)+' م³'):''],
        ['عدد الخلاطات',(trucks.length||p.truckCount||'')],
        ['الفني',(p.techs||[]).map(function(t){return (p.techNames&&p.techNames[t])||String(t).split('@')[0]}).join('، ')||'—'],['عدد المكعبات',cubes||'']]
       .map(function(x){return '<div class="pq-f"><label>'+esc(x[0])+'</label><div style="font-weight:700">'+esc(v(x[1]))+'</div></div>'}).join('')
      +'</div><div class="pv-brk" style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">'
      +brk.map(function(b){return '<span class="pq-chip '+(b.done?'g':b.late?'r':'n')+'" style="font-weight:700">كسر '+b.age+' يوم: '+esc(b.txt)+'</span>'}).join('')
      +'</div></div>';
    var hCube='<div class="pq-card pv-cubes"><h2>نتائج المكعبات</h2><div class="pq-tw"><table class="pq-tbl resp"><thead><tr><th>المجموعة</th><th>العمر</th><th>م1 MPa</th><th>م2 MPa</th><th>م3 MPa</th><th>المتوسط MPa</th><th>قراءة الجهاز MPa</th><th>الحالة</th></tr></thead><tbody>';
    var srows=(sets||[]).slice().sort(function(a,b){return (+a.age)-(+b.age)||((a.seq||0)-(b.seq||0))});
    hCube+=srows.map(function(s){
      var vals=[],dev=[],broken=(s.stage==='broken'||!!(s.results&&s.results.length));
      (s.results||[]).forEach(function(r){if(r.mpa!=null&&r.mpa!=='')vals.push(+r.mpa);if(r.mpaDev)dev.push(r.mpaDev+(r.mismatch?' *':''))});
      if(!vals.length)(s._cubes||[]).forEach(function(c){if(c.mpa!=null&&c.mpa!=='')vals.push(+c.mpa)});
      var av=vals.length?Math.round(vals.reduce(function(x,y){return x+y},0)/vals.length*10)/10:null;
      var st=broken?'<span class="pq-chip g">تم الكسر</span>':(s.stage==='curing'?'<span class="pq-chip n">معالجة</span>':s.stage==='ready'?'<span class="pq-chip n">جاهزة</span>':'<span class="pq-chip o">قيد الانتظار</span>');
      var cells=[0,1,2].map(function(i){return '<td data-h="م'+(i+1)+'">'+(vals[i]!=null?vals[i]:'—')+'</td>'}).join('');
      return '<tr><td data-h="المجموعة">'+esc(s.sampleCode||s._id||'—')+'</td><td data-h="العمر">'+(s.age?(s.age+' يوم'):'—')+'</td>'+cells
       +'<td data-h="المتوسط MPa">'+(av!=null?'<b>'+av+'</b>':'—')+'</td>'
       +'<td data-h="قراءة الجهاز MPa">'+(dev.length?dev.join(' / '):'—')+'</td>'
       +'<td data-h="الحالة">'+st+'</td></tr>'}).join('')||'<tr><td colspan="8" class="pq-mut">لا عينات.</td></tr>';
    hCube+='</tbody></table></div></div>';
    /* ورقة الفني: خطوات الصبة لكل عربية كما سجلها الفني في سجل الصبة */
    function tv(x){return (x==null||x==='')?'—':String(x)}
    var pid=(sh&&sh.pourId)?sh.pourId:(p.pourId||'');
    var rurl='pq-report.html?s='+encodeURIComponent(token)+(pid?'&id='+encodeURIComponent(pid):'');
    var burl='pq-break-report.html?s='+encodeURIComponent(token)+(pid?'&id='+encodeURIComponent(pid):'');
    h+='<div class="pq-card pv-steps"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><h2 style="margin:0">خطوات الصبة (ورقة الفني)</h2>'
     +'<div class="no-print" style="display:flex;gap:6px;flex-wrap:wrap"><button class="pq-btn sm" id="pv-print">طباعة الورقة</button>'
     +'<a class="pq-btn ghost sm" href="'+esc(rurl)+'" target="_blank" rel="noopener">تقرير الصبة</a>'
     +'<a class="pq-btn ghost sm" href="'+esc(burl)+'" target="_blank" rel="noopener">تقرير التكسير</a></div></div>'
     +'<div class="pq-mut" style="margin:4px 0 8px;font-size:12.5px">كل عربية: التحميل والوصول وبداية ونهاية الصب والحرارة والهبوط وعدد المكعبات والملاحظات.</div>'
     +'<div class="pq-tw"><table class="pq-tbl resp"><thead><tr><th>#</th><th>السيارة</th><th>الكمية م³</th><th>التحميل</th><th>الوصول</th><th>بداية الصب</th><th>نهاية الصب</th><th>حرارة الموقع °م</th><th>هبوط الموقع مم</th><th>مكعبات</th><th>ملاحظات</th></tr></thead><tbody>'
     +(trucks.length?trucks.map(function(t){return '<tr><td data-h="#">'+esc(tv(t.no))+'</td><td data-h="السيارة" dir="ltr">'+esc(tv(t.plate))+'</td><td data-h="الكمية">'+esc(tv(t.qty||t.vol))+'</td><td data-h="التحميل">'+esc(tv(t.load))+'</td><td data-h="الوصول">'+esc(tv(t.arr))+'</td><td data-h="بداية الصب">'+esc(tv(t.start))+'</td><td data-h="نهاية الصب">'+esc(tv(t.fin))+'</td><td data-h="حرارة الموقع">'+esc(tv(t.temp))+'</td><td data-h="هبوط الموقع">'+esc(tv(t.slump))+'</td><td data-h="مكعبات">'+esc(tv(t.cube))+'</td><td data-h="ملاحظات">'+esc(tv(t.note))+'</td></tr>'}).join(''):'<tr><td colspan="11" class="pq-mut">لا توجد عربات مسجلة على الصبة.</td></tr>')
     +'</tbody></table></div></div>';
    function pad2(n){return('0'+n).slice(-2)}
    function dtParts(at){var d=new Date(at);var hh=d.getHours(),ap=hh>=12?'م':'ص',h12=hh%12||12;
     return {d:pad2(d.getDate())+'/'+pad2(d.getMonth()+1)+'/'+d.getFullYear(),t:pad2(h12)+':'+pad2(d.getMinutes())+' '+ap}}
    function sigBox(sig,label){
     var q=(sig&&sig.at)?dtParts(sig.at):null;
     return '<div style="flex:1;min-width:150px;border:1px solid #94a3b8;border-radius:6px;padding:6px 8px;min-height:74px;display:flex;flex-direction:column;justify-content:space-between">'
      +'<div style="font-weight:700;font-size:11px">'+esc(label)+'</div>'
      +((sig&&sig.img)?'<div style="height:40px;display:flex;align-items:flex-end;justify-content:center"><img src="'+esc(sig.img)+'" alt="" style="width:80%;max-height:40px;object-fit:contain;object-position:bottom"></div>':'<div style="height:40px"></div>')
      +'<div style="border-top:1px solid #94a3b8;font-size:9.5px;color:#475569;padding-top:2px;line-height:1.5">'+esc((sig&&(sig.byName||sig.by))||'الاسم: ..............')
      +(q?'<div style="font-size:8.5px"><span dir="ltr" style="unicode-bidi:isolate">'+esc(q.d+' · '+q.t)+'</span></div>':'<div style="font-size:8.5px">التاريخ: ..............</div>')+'</div></div>';
    }
    var SG=p.sigs||{};
    h+='<div class="pq-card pv-sig"><h2 style="margin-top:0">التوقيعات</h2><div style="display:flex;gap:10px;flex-wrap:wrap">'
     +sigBox(SG.tech,'فني الموقع')+sigBox(SG.plant,'مدير المعمل')+sigBox(SG.quality,'مدير الجودة')+'</div></div>';
    h+=hCube;
    /* الخلاصة: المتوسطات والتقييم مقابل الجهد المطلوب */
    var a7=null,a28=null;(sets||[]).forEach(function(s){var ms=(s.results||[]).map(function(x){return +x.mpa}).filter(function(x){return isFinite(x)});
     if(!ms.length)return;var a=Math.round(ms.reduce(function(x,y){return x+y},0)/ms.length*10)/10;
     if(+s.age===7&&a7==null)a7=a;if(+s.age===28&&a28==null)a28=a});
    var spec=+(f.spec28)||0;
    var evd=a28!=null?(spec&&a28<spec?'<span class="pq-chip r">غير مطابق</span>':'<span class="pq-chip g">مطابق</span>'):'<span class="pq-chip o">قيد المتابعة</span>';
    h+='<div class="pq-card pv-sum"><h2 style="margin-top:0">الخلاصة</h2><div class="pq-grid c3" style="gap:6px 14px">'
     +[['متوسط 7 أيام',a7!=null?(a7+' MPa'):'—'],['متوسط 28 يوم',a28!=null?(a28+' MPa'):'—'],['التقييم مقابل الجهد المطلوب',null]]
      .map(function(x){return '<div class="pq-f"><label>'+esc(x[0])+'</label><div style="font-weight:700">'+(x[1]===null?evd:esc(tv(x[1])))+'</div></div>'}).join('')
     +'</div><div class="pq-mut" style="margin-top:8px;font-size:11.5px">ورقة قراءة فقط من رابط مشاركة، وتُطبع على A4.</div></div>';
    try{var st=document.createElement('style');st.id='pv-print-css';
     st.textContent='#pq-lang{top:auto!important;bottom:14px!important;left:12px!important;right:auto!important;z-index:50}'+'@media screen and (max-width:640px){.pv-hd{flex-wrap:wrap}.pv-hd div{white-space:normal!important}.pv-hd img{height:42px!important}#pq-lang{top:auto!important;bottom:14px!important;left:12px!important;right:auto!important;font-size:12px!important;padding:6px 12px!important}.pq-top{display:flex!important;flex-wrap:wrap;gap:6px;align-items:center;padding:8px 10px}.pq-top .brand{flex:1 1 100%;order:1;white-space:normal!important;font-size:13px!important;line-height:1.45;text-align:center;display:block}.pq-top .pq-chip{order:2;margin:0 auto}}@media print{@page{size:A4;margin:8mm}.pq-wrap,#pq-root{zoom:1.12}.pq-card{break-inside:avoid}.pq-top,.pq-btn,button,.pq-note,.pv-hero,.pv-brk,.pv-cubes,.pv-sum{display:none!important}body{background:#fff!important}.pq-card{break-inside:auto;border:0!important;box-shadow:none!important;padding:0!important;margin:0 0 2.5mm!important}.pq-tbl th,.pq-tbl td{border:0.5pt solid #555!important;padding:1mm!important;font-size:7.4pt!important}.pq-card h2{break-after:avoid}h2{font-size:11.5pt!important;margin:0 0 2mm!important}}';
     document.head.appendChild(st);
     setTimeout(function(){var b=document.getElementById('pv-print');if(b)b.onclick=function(){window.print()}},0)}catch(e){}
    if(demo){
     var bn=document.createElement('div');
     bn.className='pq-note no-print';
     bn.setAttribute('style','margin:0 0 10px;background:#fff7e6;border:1px solid #f0c36d');
     bn.innerHTML='<b>نسخة تجريبية للعرض فقط.</b> البيانات وهمية ولا تخص أي صبة حقيقية، ولا تُحفظ ولا تُعدّل. الورقة وتقرير الصبة وتقرير التكسير كلهم من نفس الكود التجريبي وبالتوقيعات الثلاثة.';
     var hd1=document.getElementById('pq-hdr');if(hd1)hd1.textContent='نسخة تجريبية (قراءة فقط)';
     setTimeout(function(){root.insertBefore(bn,root.firstChild)},0);
    }else{
     var hd2=document.getElementById('pq-hdr');if(hd2)hd2.textContent='بيانات الكود (قراءة فقط)';
     h+='<div class="pq-note" style="margin-top:10px">عرض للقراءة فقط عبر رابط مشاركة من المختبر.</div>';
    }
    root.innerHTML=h}

function onePour(sh,lp){
 return PQ.getDocAnon(lp+'/pq_pours/'+sh.pourId).then(function(p){
  if(!p)throw new Error('الصبة غير موجودة.');
  var pp=p._path;
  return Promise.all([PQ.listCollAnon(pp+'/trucks',400),PQ.listCollAnon(pp+'/sets',50),p.siteId?PQ.getDocAnon(lp+'/pq_sites/'+p.siteId):null]).then(function(r){
   var trucks=r[0].sort(function(a,b){return(+a.no)-(+b.no)}),sets=r[1],site=r[2];
   return Promise.all(sets.map(function(s){return PQ.listCollAnon(s._path+'/cubes',12).then(function(cs){s._cubes=cs;return s})})).then(function(){
    renderOne(p,trucks,sets,site,sh,false)})})})}
})();
