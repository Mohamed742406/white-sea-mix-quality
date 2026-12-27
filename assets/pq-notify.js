/* Notifications inbox (approved mockup m2_alerts): upcoming break dates computed live + sent notifications.
   In-app layer works now; closed-app push is the staged FCM/GitHub-Action route (needs his console steps). */
(function(){
var root=document.getElementById('pq-root');
function esc(s){return PQ.esc(s)}
PQui.boot('التنبيهات',function(me){
 Promise.all([PQ.myInbox(60),PQ.queryGroup('sets',null,500)]).then(function(r){
  var items=r[0].sort(function(a,b){return(b.at||0)-(a.at||0)});
  var sets=r[1];var t=PQ.today();
  var due=sets.filter(function(s){return s.stage!=='broken'&&s.stage!=='rejected'&&s.due});
  var today=due.filter(function(s){return s.due===t}),tm=due.filter(function(s){return s.due===PQ.addDays(t,1)}),later=due.filter(function(s){return s.due>t&&s.due!==PQ.addDays(t,1)}),late=due.filter(function(s){return s.due<t});
  var h='<div class="pq-card"><h2>مواعيد كسر قادمة</h2>';
  function row(s,label,cls){return '<div class="pq-rowcard" style="border-inline-start:4px solid var(--pq-'+(cls==='r'?'red':cls==='o'?'orange':'blue')+');padding:8px 12px"><b>'+label+'</b> — كسر '+(s.age||'')+' أيام: '+esc(s.sampleCode||s._id)+' (صبة '+(s._path.split('/pq_pours/')[1]?'':'')+')'+'</div>'}
  h+=today.map(function(s){return row(s,'اليوم','o')}).join('')+tm.map(function(s){return row(s,'غدا','b')}).join('')+later.slice(0,8).map(function(s){return row(s,'بعد '+Math.round((new Date(s.due)-new Date(t))/86400000)+' أيام','b')}).join('')+late.map(function(s){return row(s,'متأخر يوم','r')}).join('');
  if(!due.length)h+='<p class="pq-mut">لا مواعيد كسر قادمة.</p>';
  h+='</div>';
  if(PQ.can('breakResults'))h+='<a class="pq-btn or block" href="pq-break.html" style="margin-bottom:12px">فتح شاشة إدخال النتائج</a>';
  h+='<div class="pq-card"><h2>الإشعارات</h2>'+(items.map(function(x){
  var href=(window.PQui&&PQui.notifHref)?PQui.notifHref(x):'';
  var body='<div style="font-size:13.5px">'+esc(x.text)+'</div><div class="pq-mut">'+PQ.fmtDate(x.at)+' '+PQ.fmtTime(x.at)+(x.read?'':' · <b>جديد</b>')+'</div>';
  var box='padding:9px 4px;border-bottom:1px solid var(--pq-line);'+(x.read?'':'background:#fffbeb;border-radius:8px');
  return href?'<a href="'+href+'" style="display:block;text-decoration:none;color:inherit;'+box+'">'+body+'<span class="pq-chip b" style="margin-top:5px">افتح الصبة ←</span></a>':'<div style="'+box+'">'+body+'</div>'}).join('')||'<p class="pq-mut">لا إشعارات.</p>')+'</div>';
  root.innerHTML=h;
  items.filter(function(x){return!x.read}).slice(0,30).forEach(function(x){PQ.patchDoc(x._path,{read:true}).catch(function(){})});
 }).catch(function(e){root.innerHTML='<div class="pq-note red">'+esc(PQ.friendly(e))+'</div>'});
});
})();
