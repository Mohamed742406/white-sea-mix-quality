/* Section home: technician view (my sites, my pours) + shortcuts per role (approved mockup r3_mobile). */
(function(){
var root=document.getElementById('pq-root');
function esc(s){return PQ.esc(s)}
PQui.boot('الرئيسية',function(me){
 if(window.PQS&&PQS.sweep)PQS.sweep().catch(function(){});
 try{var nx=sessionStorage.getItem('pq-next');if(nx){sessionStorage.removeItem('pq-next');if(/^[a-z0-9_-]+\.html$/i.test(nx)&&nx!=='pq-home.html'){location.replace(nx);return}}}catch(e){}
 var h='';
 if(me.role==='technician'){
  h+='<div class="pq-card" style="background:linear-gradient(135deg,#16a34a,#15803d);color:#fff;border:0"><div style="display:flex;justify-content:space-between;align-items:center"><div><b style="font-size:17px">'+esc(me.name||me.email)+'</b><br><span class="pq-chip" style="background:rgba(255,255,255,.25);color:#fff">فني موقع</span></div><div style="width:52px;height:52px;border-radius:50%;background:rgba(255,255,255,.3);display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:800">'+esc((me.name||'?')[0])+'</div></div><div style="font-size:12px;margin-top:8px;opacity:.9">شاشة فني الموقع: يرى مواقعه المسندة فقط ويسجّل الصبّات</div></div>';
  h+='<div id="pq-open"></div>';
  h+='<a class="pq-btn gr block" href="pq-pour.html" style="padding:16px;font-size:16px">+ تسجيل صبة جديدة</a>';
  h+='<h3 style="margin:14px 0 8px">مواقعي ('+((me.sites||[]).length)+')</h3><div id="pq-sites"></div>';
  h+='<h3 style="margin:14px 0 8px">آخر صبّاتي</h3><div id="pq-mine"></div>';
  h+='<div class="pq-note blue">لا تظهر له: نتائج الكسر والتقييم · باقي المواقع · إدارة المستخدمين · الإعدادات. تعديل الصبة متاح قبل اعتماد مدير الجودة فقط.</div>';
 }else if(me.role==='sampler'){
  h+='<div class="pq-card" style="background:linear-gradient(135deg,#0369a1,#075985);color:#fff;border:0"><b style="font-size:17px">'+esc(me.name||me.email)+'</b><br><span class="pq-chip" style="background:rgba(255,255,255,.25);color:#fff">فني العينات</span></div>';
  h+='<div class="pq-grid c3" id="pq-sstats"></div><div class="pq-grid c2" style="margin-top:4px"><a class="pq-btn block" href="pq-samples.html" style="padding:16px;font-size:16px">دورة العينات ومتابعة المعالجة</a><a class="pq-btn block" href="pq-break.html" style="padding:16px;font-size:16px">الكسر وإدخال القراءة</a></div>';
  h+='<div class="pq-note blue" style="margin-top:10px">صلاحياتك: تسجيل المكعبات، متابعة المعالجة، الكسر وإدخال القراءة، رفع صور شاشة الجهاز. اعتماد النتيجة لمدير الجودة. لا تظهر لك الإعدادات ولا التقارير.</div>';
 }else if(me.role==='storekeeper'){
  h+='<div class="pq-card" style="background:linear-gradient(135deg,#475569,#334155);color:#fff;border:0"><b style="font-size:17px">'+esc(me.name||me.email)+'</b><br><span class="pq-chip" style="background:rgba(255,255,255,.25);color:#fff">أمين المخزن</span><div style="font-size:12px;margin-top:8px;opacity:.9">تسجيل الخامات الواردة طول اليوم ومتابعة أرصدة المخزن</div></div>';
  h+='<div class="pq-grid c2" style="margin-top:4px"><a class="pq-btn block" href="inward.html" style="padding:16px;font-size:16px">تسجيل الوارد (استلام الخامات)</a><a class="pq-btn block" href="balance.html" style="padding:16px;font-size:16px">المخزون والأرصدة</a><a class="pq-btn block" href="pq-sources.html" style="padding:16px;font-size:16px">مصادر الخامات</a></div>';
  h+='<div class="pq-note blue" style="margin-top:10px">صلاحياتك: تسجيل الشحنات الواردة وتعديل سجلاتها، والاطلاع على الأرصدة ومصادر الخامات. لا حذف، ولا تعديل في الأسعار أو الإعدادات، ولا صب ولا مكعبات ولا تقارير جودة.</div>';
 }else{
  h+='<div class="pq-grid c3" id="pq-stats"></div>';
  h+='<div class="pq-grid c2" style="margin-top:4px"><a class="pq-btn block" href="pq-live.html">مواقع الصب المتاحة</a><a class="pq-btn block" href="pq-sched.html">جدول التوزيع اليومي</a><a class="pq-btn block" href="pq-break.html">الكسر وإدخال النتائج</a><a class="pq-btn block" href="pq-samples.html">دورة العينات</a><a class="pq-btn block" href="pq-dash.html">لوحة مدير الجودة</a>'+(window.PQ&&PQ.canCreatePour&&PQ.canCreatePour()?'<a class="pq-btn ghost block" href="pq-pour.html">+ تسجيل صبة</a>':'<a class="pq-btn block" href="pq-pour.html">الصبات — عرض واعتماد</a>')+'</div>';
  h+='<h3 style="margin:14px 0 8px">آخر الصبات</h3><div id="pq-mine"></div>'}
 root.innerHTML=h;if(window.PQDemo)PQDemo.card(root,me);
 if(me.role==='storekeeper')return;
 if(me.role==='sampler'){PQ.queryGroup('sets',null,500).then(function(ss){var t=PQ.today();var op=ss.filter(function(x){return x.stage!=='broken'&&x.stage!=='rejected'});document.getElementById('pq-sstats').innerHTML=[['كسر متأخر',op.filter(function(x){return x.due&&x.due<t}).length],['كسر اليوم',op.filter(function(x){return x.due===t}).length],['تحت المعالجة',ss.filter(function(x){return x.stage==='curing'}).length]].map(function(x){return '<div class="pq-stat"><div class="n">'+x[1]+'</div><div class="t">'+x[0]+'</div></div>'}).join('')}).catch(function(){});return}
 PQ.listColl(PQ.labPath()+'/pq_pours',500).then(function(ps){ps.sort(function(a,b){return(b.createdAt||0)-(a.createdAt||0)});
  if(me.role==='technician'){var allMine=ps.filter(function(p){return p.createdBy===me.email||(p.techs||[]).indexOf(me.email)>=0});
   var openBox=document.getElementById('pq-open');
   if(openBox&&window.PQS){var op=PQS.openMine(ps,me.email);
    openBox.innerHTML='<h3 style="margin:4px 0 8px">الصبة المفتوحة المسندة إليك ('+op.length+')</h3>'+(op.length?op.map(function(p){return PQS.card(p,me)}).join(''):'<div class="pq-note blue">لا توجد صبة مفتوحة مسندة إليك الآن. أول ما يسندك مدير المحطة على صبة تظهر هنا فورا بخطواتها.</div>');
    PQS.wire(openBox,op,me,function(upd){if(upd&&op.indexOf(upd)<0)op.push(upd)})}
   var mine=allMine.slice(0,6);
   document.getElementById('pq-mine').innerHTML=mine.map(function(p){var st=p.status==='open'?'<span class="pq-chip g">جارية</span>':(p.status==='planned'?'<span class="pq-chip n">مخططة</span>':(p.status==='closed'?'<span class="pq-chip y">مغلقة - للمراجعة</span>':'<span class="pq-chip b">✓ معتمدة</span>'));
    return '<a href="pq-pour.html?id='+p._id+'" style="text-decoration:none;color:inherit"><div class="pq-rowcard"><div style="display:flex;justify-content:space-between"><b>'+esc(p.disp)+' — '+esc(p.site)+'</b>'+st+'</div><div class="pq-mut" style="margin-top:3px">'+esc((p.f&&p.f.structure)||'')+' · '+esc((p.f&&p.f.mix)||'')+' · '+(p.truckCount||0)+' خلاطة</div></div></a>'}).join('')||'<p class="pq-mut">لا توجد صبات بعد.</p>';
   var sitesBox=document.getElementById('pq-sites');
   PQ.listColl(PQ.labPath()+'/pq_sites',100).then(function(ss){var as={};ps.forEach(function(p){if((p.techs||[]).indexOf(me.email)>=0)as[p.site]=1});var my=ss.filter(function(s){return(me.sites||[]).indexOf(s.name)>=0||as[s.name]});
    sitesBox.innerHTML=my.map(function(s){var last=ps.filter(function(p){return p.siteId===s._id})[0];
     return '<div class="pq-rowcard"><div style="display:flex;justify-content:space-between"><b>'+esc(s.name)+'</b><span class="pq-chip g">نشط</span></div><div class="pq-mut" style="margin-top:3px">'+(last?'آخر صبة: '+esc(last.disp)+' — '+(last.date===PQ.today()?'اليوم':esc(last.date)):'لا صبات بعد')+'</div></div>'}).join('')||'<p class="pq-mut">مدير المحطة لم يسند لك مواقع بعد.</p>'})}
  else{var open=ps.filter(function(p){return p.status==='open'});
   document.getElementById('pq-stats').innerHTML=[['مواقع الصب المتاحة',open.length],['صبات هذا الشهر',ps.filter(function(p){return(p.date||'').slice(0,7)===PQ.today().slice(0,7)}).length],['إجمالي الصبات',ps.length]].map(function(x){return '<div class="pq-stat"><div class="n">'+x[1]+'</div><div class="t">'+x[0]+'</div></div>'}).join('');
   document.getElementById('pq-mine').innerHTML=ps.slice(0,8).map(function(p){var st=p.status==='open'?['جارية','g']:(p.status==='closed'?['مغلقة - للمراجعة','y']:['معتمدة','b']);
    return '<a href="pq-pour.html?id='+p._id+'" style="text-decoration:none;color:inherit"><div class="pq-rowcard"><div style="display:flex;justify-content:space-between"><b>'+esc(p.disp)+' — '+esc(p.site)+'</b><span class="pq-chip '+st[1]+'">'+st[0]+'</span></div><div class="pq-mut" style="margin-top:3px">'+esc(p.date||'')+' · '+(p.truckCount||0)+' خلاطة · '+(p.totalQty||0)+' م³</div></div></a>'}).join('')||'<p class="pq-mut">لا توجد صبات بعد.</p>'}}).catch(function(e){root.insertAdjacentHTML('beforeend','<div class="pq-note red">'+esc(PQ.friendly(e))+'</div>')});
});
})();
