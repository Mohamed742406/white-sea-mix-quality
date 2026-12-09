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
function onePour(sh,lp){
 return PQ.getDocAnon(lp+'/pq_pours/'+sh.pourId).then(function(p){
  if(!p)throw new Error('الصبة غير موجودة.');
  var pp=p._path;
  return Promise.all([PQ.listCollAnon(pp+'/trucks',400),PQ.listCollAnon(pp+'/sets',50),p.siteId?PQ.getDocAnon(lp+'/pq_sites/'+p.siteId):null]).then(function(r){
   var trucks=r[0].sort(function(a,b){return(+a.no)-(+b.no)}),sets=r[1],site=r[2];
   return Promise.all(sets.map(function(s){return PQ.listCollAnon(s._path+'/cubes',12).then(function(cs){s._cubes=cs;return s})})).then(function(){
    var h='<div class="pq-card"><h2 style="margin-top:0">صبة '+esc(p.disp||p.pourId||'')+'</h2><div class="pq-mut">'+esc(site?site.name+' — '+(site.project||''):(p.site||''))+' · '+esc(p.date||'')+' · '+esc(p.element||(p.f&&(p.f.structure||p.f.element))||'')+' · '+esc(p.grade||(p.f&&p.f.mix)||'')+'</div>';
    h+='<div class="pq-cards" style="margin-top:10px"><div class="pq-card"><div class="pq-mut">خلاطات الخرسانة</div><div style="font-size:24px;font-weight:800">'+(trucks.length||p.truckCount||0)+'</div></div><div class="pq-card"><div class="pq-mut">كمية</div><div style="font-size:24px;font-weight:800">'+(trucks.reduce(function(a,t){var v=(t.vol!=null&&t.vol!=='')?t.vol:t.qty;v=parseFloat(String(v==null?'':v).replace(/[\u0660-\u0669]/g,function(c){return c.charCodeAt(0)-1632}).replace(/,/g,'.'));return a+(isFinite(v)?v:0)},0)||p.totalQty||0)+' م³</div></div><div class="pq-card"><div class="pq-mut">الحالة</div><div style="font-size:24px;font-weight:800">'+esc(p.status==='approved'?'معتمدة':p.status==='closed'?'مغلقة':'جارية')+'</div></div></div></div>';
    h+='<div class="pq-card"><h2>نتائج المكعبات</h2><div class="pq-tw"><table class="pq-tbl resp"><thead><tr><th>العينة</th><th>العمر</th><th>النتائج</th><th>المتوسط MPa</th><th>قراءة الجهاز MPa</th><th>الحالة</th></tr></thead><tbody>';
    h+=sets.sort(function(a,b){return(a.seq||0)-(b.seq||0)}).map(function(s){var ms=(s.results||[]).map(function(r){return r.mpa}).filter(function(x){return x!=null&&x!==''});if(!ms.length)ms=s._cubes.filter(function(c){return c.mpa!=null&&c.mpa!==''}).map(function(c){return+c.mpa});var av=ms.length?Math.round(ms.reduce(function(x,y){return x+y},0)/ms.length*10)/10:'—';
     return '<tr><td data-h="العينة">'+esc(s.sampleCode||s._id)+'</td><td data-h="العمر">'+(s.age||'')+' يوم</td><td data-h="النتائج">'+((s.results&&s.results.length?s.results:s._cubes).map(function(c){return (c.mpa!=null&&c.mpa!=='')?c.mpa:'-'}).join(' / ')||'-')+'</td><td data-h="المتوسط MPa"><b>'+av+'</b>'+(av!=='—'?'<div class="pq-mut" style="font-size:10.5px">'+Math.round(av*10.197)+' kg/cm²</div>':'')+'</td><td data-h="قراءة الجهاز MPa">'+((s.results||[]).some(function(r){return r.mpaDev})?(s.results||[]).map(function(r){return r.mpaDev?r.mpaDev+(r.mismatch?' *':''):'—'}).join(' / '):'—')+'</td><td data-h="الحالة">'+(s.stage==='broken'?'<span class="pq-chip g">تم الكسر</span>':'<span class="pq-chip n">'+esc(s.stage==='curing'?'معالجة':s.stage==='ready'?'جاهزة':'قيد الانتظار')+'</span>')+'</td></tr>'}).join('')||'<tr><td colspan="6" class="pq-mut">لا عينات.</td></tr>';
    h+='</tbody></table></div></div>';
    h+='<a class="pq-btn" href="pq-report.html?s='+encodeURIComponent(token)+'">عرض التقرير الكامل (طباعة)</a>';
    h+='<div class="pq-note" style="margin-top:10px">عرض للقراءة فقط عبر رابط مشاركة من المختبر.</div>';
    root.innerHTML=h})})})
}
})();
