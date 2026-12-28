/* Quality dashboard (approved mockup d1_dash): active sites, pours this month, breaks due within 3 days,
   non-compliant results, compliance rate; latest results table; due-breaks alert; 7-day pours chart; sites overview. */
(function(){
var root=document.getElementById('pq-root');
function esc(s){return PQ.esc(s)}
function avg(a){a=(a||[]).filter(function(x){return x!=null&&x!==''});return a.length?Math.round(a.reduce(function(x,y){return x+(+y)},0)/a.length*10)/10:null}
PQui.boot('لوحة مدير الجودة - كل المواقع',function(me){
 var week=[];for(var i=6;i>=0;i--)week.push(PQ.addDays(PQ.today(),-i));
 Promise.all([PQ.listColl(PQ.labPath()+'/pq_pours',200),PQ.listColl(PQ.labPath()+'/pq_sites',50)]).then(function(r0){
  /* sets/trucks من مسار كل صبة — collection group كان بيطلب فهرس مركب (خطأ 400 على اللوحة) */
  return Promise.all([PQ.allSets(500,r0[0]),PQ.allTrucks(1000,r0[0]).catch(function(){return[]})]).then(function(rr){return [r0[0],r0[1],rr[0],rr[1]]})}).then(function(r){
  var pours=r[0],sites=r[1],sets=r[2],allTk=r[3],t=PQ.today();
  pours.forEach(function(p){});
  sets.forEach(function(s){s._pid=s._path.split('/pq_pours/')[1].split('/')[0]});
  var pourMap={};pours.forEach(function(p){pourMap[p._id]=p});
  var siteMap={};sites.forEach(function(s){siteMap[s._id]=s});
  function setAvg(s){return avg((s.results||[]).map(function(x){return x.mpa}))}
  function siteName(s){var p=pourMap[s._pid]||{};return(p.site)||(siteMap[s.siteId]||{}).name||'—'}
  function evalOf(s){var a=setAvg(s);if(a==null)return null;var spec=+((pourMap[s._pid]||{}).f||{}).spec28;if(!spec)return null;return a>=spec}
  var broken=sets.filter(function(s){return s.stage==='broken'});
  var evals=broken.filter(function(s){return +s.age===28&&evalOf(s)!=null});
  var fails=evals.filter(function(s){return evalOf(s)===false});
  var rate=evals.length?Math.round(evals.filter(function(s){return evalOf(s)}).length/evals.length*100)+'%':'—';
  var due3=sets.filter(function(s){return s.stage!=='broken'&&s.stage!=='rejected'&&s.due>=t&&s.due<=PQ.addDays(t,3)});
  var month=pours.filter(function(p){return(p.date||'').slice(0,7)===t.slice(0,7)});
  var tPours={};pours.filter(function(p){return p.date===t}).forEach(function(p){tPours[p._id]=1});
  var tk=allTk.filter(function(x){return tPours[x._path.split('/pq_pours/')[1].split('/')[0]]});
  var tq=tk.reduce(function(a,x){return a+(+x.qty||+x.vol||0)},0);
  function mins(hm){var p2=String(hm||'').split(':');return p2.length===2&&p2[0]!==''?(+p2[0])*60+(+p2[1]):null}
  var stT=tk.map(function(x){return mins(x.load)}).filter(function(x){return x!=null}).sort(function(a,b){return a-b});
  var enT=tk.map(function(x){return mins(x.fin||x.arr)}).filter(function(x){return x!=null}).sort(function(a,b){return a-b});
  var prate=(stT.length&&enT.length&&enT[enT.length-1]>stT[0])?Math.round(tq/((enT[enT.length-1]-stT[0])/60)*10)/10:null;
  var cards=[['مواقع نشطة',sites.filter(function(s){return s.active!==false}).length],['صبة هذا الشهر',month.length],['معدل الصب اليوم (م³/س)',prate==null?'—':prate],['كسر مستحق خلال 3 أيام',due3.length],['نتيجة غير مطابقة',fails.length],['نسبة المطابقة',rate]];
  var colors=['','','', '#b91c1c','#15803d'];
  var h='<div class="pq-cards" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">'+cards.map(function(c,i){return '<div class="pq-card" style="text-align:center"><div style="font-size:26px;font-weight:800;color:'+(c[1]===0&&i===3?'#16a34a':(i>=3?colors[i]:'inherit'))+'">'+c[1]+'</div><div class="pq-mut" style="font-size:12.5px">'+c[0]+'</div></div>'}).join('')+'</div>';
  /* latest results */
  var latest=broken.slice().sort(function(a,b){return(b.due||'').localeCompare(a.due||'')}).slice(0,6);
  h+='<div class="pq-card"><h2>آخر النتائج</h2><div class="pq-tw"><table class="pq-tbl resp"><thead><tr><th>الموقع</th><th>العنصر</th><th>الرتبة</th><th>العمر (يوم)</th><th>المقاومة (MPa)</th><th>kg/cm²</th><th>قراءة الجهاز MPa</th><th>التقييم</th></tr></thead><tbody>';
  h+=latest.map(function(s){var p=pourMap[s._pid]||{};var f=p.f||{};var a=setAvg(s);var ev=evalOf(s);
   var chip=(+s.age===28&&ev!=null)?(ev?'<span class="pq-chip g">مطابق</span>':'<span class="pq-chip r">غير مطابق</span>'):(+s.age===28?'<span class="pq-chip o">قيد المتابعة</span>':'<span class="pq-chip o">قيد المتابعة</span>');
   return '<tr><td data-h="الموقع">'+esc(siteName(s))+'</td><td data-h="العنصر">'+esc(f.structure||'—')+'</td><td data-h="الرتبة">'+esc(f.mix||'—')+'</td><td data-h="العمر (يوم)">'+(s.age||'—')+'</td><td data-h="المقاومة (MPa)">'+(a!=null?a:'—')+'</td><td data-h="kg/cm²">'+(a!=null?Math.round(a*10.197):'—')+'</td><td data-h="قراءة الجهاز MPa">'+((s.results||[]).some(function(x){return x.mpaDev})?(s.results||[]).map(function(x){return x.mpaDev?x.mpaDev+(x.mismatch?' *':''):'—'}).join(' / '):'—')+'</td><td data-h="التقييم">'+chip+'</td></tr>'}).join('')||'<tr><td colspan="8" class="pq-mut">لا نتائج بعد.</td></tr>';
  h+='</tbody></table></div></div>';
  /* due breaks alert */
  var dueToday=sets.filter(function(s){return s.stage!=='broken'&&s.stage!=='rejected'&&s.due===t});
  var dueTmr=sets.filter(function(s){return s.stage!=='broken'&&s.stage!=='rejected'&&s.due===PQ.addDays(t,1)});
  function grp(list){return list.map(function(s){return 'كسر '+(s.age||'')+' أيام - '+siteName(s)}).join(' | ')}
  if(dueToday.length||dueTmr.length)h+='<div class="pq-card"><h2>كسر مستحق</h2><div class="pq-note" style="background:#ffedd5;border-color:#fdba74">'+[dueToday.length?('اليوم: '+grp(dueToday)):'',dueTmr.length?('غدا: '+grp(dueTmr)):''].filter(function(x){return x}).join(' &nbsp;·&nbsp; ')+'</div></div>';
  /* 7-day chart */
  var days=week.map(function(d){return pours.filter(function(p){return p.date===d}).length});
  var mx=Math.max.apply(null,days.concat([1]));
  h+='<div class="pq-card"><h2>الصبات المجدولة — آخر 7 أيام</h2><div style="display:flex;gap:8px;align-items:flex-end;height:130px;padding:8px 2px">'+days.map(function(v,i){return '<div style="flex:1;text-align:center"><div style="background:var(--pq-orange);border-radius:6px 6px 0 0;height:'+Math.max(4,Math.round(v/mx*100))+'px;margin:0 3px"></div><div style="font-size:11px;margin-top:5px" class="pq-mut">'+week[i].slice(5)+'</div><div style="font-size:11px;font-weight:700">'+v+'</div></div>'}).join('')+'</div></div>';
  /* sites overview */
  h+='<div class="pq-card"><h2>المواقع</h2><div class="pq-tw"><table class="pq-tbl resp"><thead><tr><th>الموقع</th><th>صبات مفتوحة</th><th>عينات في الدورة</th><th>نتائج 28 يوم</th></tr></thead><tbody>';
  h+=sites.filter(function(s){return s.active!==false}).map(function(s){var op=pours.filter(function(p){return p.siteId===s._id&&(p.status==='open'||p.status==='planned')}).length;var ss=sets.filter(function(x){return x.siteId===s._id&&x.stage!=='broken'&&x.stage!=='rejected'}).length;var r28=sets.filter(function(x){return x.siteId===s._id&&x.stage==='broken'&&(+x.age===28)}).length;
   return '<tr><td data-h="الموقع"><b>'+esc(s.name)+'</b></td><td data-h="صبات مفتوحة">'+op+'</td><td data-h="عينات في الدورة">'+ss+'</td><td data-h="نتائج 28 يوم">'+r28+'</td></tr>'}).join('')||'<tr><td colspan="4" class="pq-mut">لا مواقع.</td></tr>';
  h+='</tbody></table></div></div>';
  h+='<div style="display:flex;gap:8px;flex-wrap:wrap"><a class="pq-btn" href="pq-samples.html">دورة العينات</a><a class="pq-btn" href="pq-break.html">نتائج الكسر</a><a class="pq-btn" href="pq-sched.html">الجدولة اليومية</a><a class="pq-btn" href="pq-live.html">مواقع الصب المتاحة</a></div>';
  root.innerHTML=h;
 }).catch(function(e){root.innerHTML='<div class="pq-note red">'+esc(PQ.friendly(e))+'</div>'});
});
})();
