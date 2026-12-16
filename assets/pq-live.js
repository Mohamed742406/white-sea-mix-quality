/* Live pours board: all sites, running totals, per-truck live table (approved mockup pour_live_list). */
(function(){
var root=document.getElementById('pq-root');
var me=null,pours=[],cur=null,trucks=[],sets=[],filter='open';
function esc(s){return PQ.esc(s)}
function loadPours(){return PQ.listColl(PQ.labPath()+'/pq_pours',500).then(function(ps){
 ps.sort(function(a,b){return(b.updatedAt||b.createdAt||0)-(a.updatedAt||a.createdAt||0)});
 if(me.role==='technician')ps=ps.filter(function(p){return PQ.onPour(p)});
 pours=ps})}
function openPours(){return pours.filter(function(p){return p.status==='open'})}
function closedPours(){return pours.filter(function(p){return p.status!=='open'})}
function draw(){var open=openPours(),closed=closedPours();
 var h='<div class="pq-tabs"><a href="#" data-f="open" class="'+(filter==='open'?'on':'')+'">جارية ('+open.length+')</a><a href="#" data-f="closed" class="'+(filter==='closed'?'on':'')+'">منتهية ('+closed.length+')</a><a href="#" data-f="all" class="'+(filter==='all'?'on':'')+'">الكل</a></div>';
 h+='<div style="display:grid;gap:12px" class="pq-live2"><div><div id="pq-plist">'+(filter==='open'?open:filter==='closed'?closed:pours).map(pourCard).join('')+'</div>';
 h+='<div class="pq-note" style="margin-top:6px">كل صبة لها رقم مستقل (P-0001...) لا يتكرر، ويمكن أن تعمل أكثر من صبة في الوقت نفسه، وفي نفس الموقع أو مواقع مختلفة. الفني يرى صباته فقط، والمدير يرى الكل.</div></div>';
 h+='<div id="pq-detail"></div></div>';
 root.innerHTML=h;
 [].forEach.call(root.querySelectorAll('.pq-tabs a'),function(a){a.onclick=function(e){e.preventDefault();filter=a.dataset.f;cur=null;draw()}});
 [].forEach.call(root.querySelectorAll('[data-pid]'),function(c){c.onclick=function(){select(c.dataset.pid)}});
 if(cur)renderDetail()}
function pourCard(p){var st=p.status==='open'?['جارية','g']:(p.status==='closed'?[(p.autoClosed?'مغلقة تلقائياً - للمراجعة':'مغلقة - للمراجعة'),'y']:['معتمدة','b']);
 return '<div class="pq-rowcard" data-pid="'+p._id+'" style="cursor:pointer;'+(cur===p._id?'border:2px solid var(--pq-blue)':'')+'"><div style="display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap"><b>'+esc(p.disp)+' · '+esc(p.site)+(p.code?' <span class="pq-chip b" dir="ltr">'+esc(p.code)+'</span>':'')+'</b><span class="pq-chip '+st[1]+'">'+st[0]+'</span></div><div class="pq-mut" style="margin-top:3px">'+esc((p.f&&p.f.structure)||'')+' · '+esc((p.f&&p.f.mix)||'')+' · '+(p.truckCount||0)+' خلاطة · '+(p.totalQty||0)+' م³</div><div class="pq-mut">الفنيين: '+esc(((p.techs||[]).map(function(t){return p.techNames&&p.techNames[t]||t.split('@')[0]}).join('، '))||'—')+'</div><div style="margin-top:4px" data-strip="'+p._id+'">'+(window.PQS?PQS.strip(p):'')+'</div></div>'}
function select(pid){cur=pid;Promise.all([PQ.getDoc(PQ.labPath()+'/pq_pours/'+pid),PQ.listColl(PQ.labPath()+'/pq_pours/'+pid+'/trucks',1000),PQ.listColl(PQ.labPath()+'/pq_pours/'+pid+'/sets',200)]).then(function(r){window.__pour=r[0];trucks=r[1].sort(function(a,b){return(b.no||0)-(a.no||0)});sets=r[2];renderDetail();draw()})}
function tStatus(t,p){if(t.rejected)return'مرفوضة';var f=p.f||{};function chk(v,mn,mx){v=parseFloat(v);if(!isFinite(v))return null;mn=parseFloat(mn);mx=parseFloat(mx);if(!isFinite(mn)&&!isFinite(mx))return null;return !((isFinite(mn)&&v<mn)||(isFinite(mx)&&v>mx))}
 var a=chk(t.temp,f.tMin,f.tMax),b=chk(t.slump,f.sMin,f.sMax);if(a==null&&b==null)return'—';return(a===false||b===false)?'خارج':'ضمن'}
function setCubes(t){var cs=sets.filter(function(s){return s.truckNo===t.no||s.truckPlate===t.plate});return cs.length?cs.length+' مكعبات':''}
function renderDetail(){var box=document.getElementById('pq-detail');if(!box||!cur)return;var p=window.__pour;if(!p)return;
 var tot=trucks.reduce(function(s,t){return s+(parseFloat(t.qty)||0)},0);
 var h='<div class="pq-card"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><h2 style="margin:0">'+esc(p.disp)+' · '+esc(p.site)+' · '+esc((p.f&&p.f.structure)||'')+'</h2><span style="display:flex;gap:6px;align-items:center">'+(p.status==='open'?'<span class="pq-chip g">جارية · مباشر</span>':(p.status==='approved'?'<span class="pq-chip b">✓ معتمدة</span>':'<span class="pq-chip y">'+(p.autoClosed?'مغلقة تلقائياً - للمراجعة':'مغلقة - للمراجعة')+'</span>'))+'<span class="pq-mut" id="pq-live-stamp" style="font-size:11.5px"></span></span></div>';
 h+='<div style="margin:6px 0">'+((p.techs||[]).map(function(t){return '<span class="pq-chip b">'+esc(p.techNames&&p.techNames[t]||t.split('@')[0])+' · متصل</span>'}).join(''))+'</div>';
 h+='<div id="pq-stepswrap"></div>';
 h+='<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px"><a class="pq-btn gr" href="pq-pour.html?id='+p._id+'">+ إضافة خلاطة</a><input id="pq-tsearch" class="pq-inp-sm" style="flex:1;min-width:150px" placeholder="بحث برقم السيارة أو المسلسل..."></div>';
 h+='<div class="pq-tw pq-tdesk"><table class="pq-tbl"><thead><tr><th>#</th><th>رقم السيارة</th><th>الكمية م³</th><th>الحرارة</th><th>الهبوط</th><th>سجّلها</th><th>الوقت</th></tr></thead><tbody id="pq-tbody">';
 h+=trucks.slice(0,60).map(function(t){var stt=tStatus(t,p);var bg=stt==='خارج'?' style="background:#fee2e2"':'';return '<tr'+bg+'><td>'+t.no+'</td><td>'+esc(t.plate||'')+(t.rejected?' <span class="pq-chip r">مرفوضة</span>':'')+(t.stopMin?' <span class="pq-chip y">توقف '+esc(t.stopMin)+'د</span>':'')+'</td><td>'+esc(t.qty||'')+'</td><td>'+esc(t.temp||'')+(t.tempPlant?' <span class="pq-mut">(Δ'+((+t.temp)-(+t.tempPlant))+'°)</span>':'')+'</td><td>'+esc(t.slump||'')+(t.slumpPlant?' <span class="pq-mut">(Δ'+((+t.slump)-(+t.slumpPlant))+')</span>':'')+'</td><td>'+esc(t.byName||'')+'</td><td>'+esc(t.fin||t.arr||'')+'</td></tr>'}).join('');
 h+='</tbody></table></div>';
 h+='<div class="pq-tmob">'+trucks.slice(0,60).map(function(t){var stt=tStatus(t,p);var bc=(stt==='خارج'||stt==='مرفوضة')?'r':'g';var cb=setCubes(t);
  return '<div class="pq-rowcard" style="margin-bottom:8px"><div style="display:flex;justify-content:space-between;align-items:center"><b>خلاطة '+esc(t.plate||'')+' <span class="pq-chip n">#'+t.no+'</span></b><span style="display:flex;gap:4px"><span class="pq-chip y">'+cb+'</span><span class="pq-chip '+bc+'">'+(stt==='مرفوضة'?'مرفوضة':(stt==='خارج'?'خارج الحدود':'ضمن الحدود'))+'</span>'+(t.stopMin?'<span class="pq-chip y">توقف '+esc(t.stopMin)+'د</span>':'')+'</span></div><div class="pq-mut" style="margin-top:4px">تحميل '+esc(t.load||'')+' · وصول '+esc(t.arr||'')+' · انتهاء الصب '+esc(t.fin||'')+(t.stopReason?' · سبب التوقف: '+esc(t.stopReason):'')+'</div><div style="display:flex;gap:10px;margin-top:4px;font-size:13px;flex-wrap:wrap"><span>الكمية <b>'+esc(t.qty||'')+' م³</b></span><span>الحرارة <b>'+esc(t.temp||'')+' م°</b>'+(t.tempPlant?' <span class="pq-mut">(محطة '+esc(t.tempPlant)+' · Δ'+((+t.temp)-(+t.tempPlant))+'°)</span>':'')+'</span><span>الهبوط <b>'+esc(t.slump||'')+' مم</b>'+(t.slumpPlant?' <span class="pq-mut">(محطة '+esc(t.slumpPlant)+' · Δ'+((+t.slump)-(+t.slumpPlant))+')</span>':'')+'</span></div>'+(t.rejected&&t.rejectReason?'<div style="color:var(--pq-red);font-size:12.5px;margin-top:3px">سبب الرفض: '+esc(t.rejectReason)+'</div>':'')+'<div class="pq-mut">سجّلها: '+esc(t.byName||'')+'</div></div>'}).join('')+'</div>';
 var ts=box.querySelector('#pq-tsearch');if(ts)ts.oninput=function(){var v=ts.value.trim();var rows=box.querySelectorAll('#pq-tbody tr');[].forEach.call(rows,function(r){r.style.display=!v||r.textContent.indexOf(v)>=0?'':'none'})};
 if(trucks.length>60)h+='<div class="pq-mut">... الخلاطات من 20 إلى 1 فوق، بالترتيب</div>';
 h+='<div class="pq-mut" style="margin-top:6px">إجمالي حالي: '+trucks.length+' خلاطة · '+tot.toFixed(1)+' م³</div>';
 h+='<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><a class="pq-btn sm" href="pq-pour.html?id='+p._id+'">فتح الصبة</a>'+(PQ.hasAny(['manager','quality'])?'<a class="pq-btn ghost sm" href="pq-report.html?id='+p._id+'" target="_blank">التقرير</a>':'')+'</div>';
 h+='<div class="pq-note" style="margin-top:10px"><b>كيف يعمل أكثر من فني على الصبة نفسها دون أن يمسح أحدهم عمل الآخر:</b><br>• كل خلاطة سجل مستقل يُحفظ تلقائيا بمجرد أن يضغط الفني حفظ (فليست الصبة كلها ملفا واحدا يُكتب فوقه).<br>• الترقيم التلقائي يأخذ الرقم التالي من السيرفر، فإذا أضاف اثنان في اللحظة نفسها يحصل كل منهما على رقم مختلف.<br>• كل فني يستطيع أن يعدل أو يحذف خلاطاته هو فقط قبل الاعتماد، والمدير يعدل الكل، وكل تعديل يُسجَّل باسمه ووقته.<br>• إذا انقطع الإنترنت تُحفظ الخلاطة على الجوال وتُرفع تلقائيا عند عودته.</div></div>';
 box.innerHTML=h;drawSteps()}
/* live: the technician's steps land here in order, every 5 seconds, with the time of the last read */
function drawSteps(){var box=document.getElementById('pq-stepswrap');var p=window.__pour;if(!box||!p||!window.PQS)return;
 box.innerHTML=PQS.card(p,me,{readonly:true,title:'خطوات الصب — مباشر'});
 PQS.wire(box,[p],me,function(upd){if(upd)window.__pour=upd;else liveTick()})}
function stamp(){var el=document.getElementById('pq-live-stamp');if(el)el.textContent='آخر تحديث '+PQ.fmtTime(Date.now())}
function liveTick(){if(document.hidden)return Promise.resolve();
 return PQ.listColl(PQ.labPath()+'/pq_pours',500).then(function(ps){
  ps.sort(function(a,b){return(b.updatedAt||b.createdAt||0)-(a.updatedAt||a.createdAt||0)});
  if(me.role==='technician')ps=ps.filter(function(p){return PQ.onPour(p)});
  pours=ps;
  pours.forEach(function(p){var el=document.querySelector('[data-strip="'+p._id+'"]');if(el&&window.PQS)el.innerHTML=PQS.strip(p)});
  if(cur)return PQ.getDoc(PQ.labPath()+'/pq_pours/'+cur).then(function(p){if(p)window.__pour=p;drawSteps()});
 }).then(stamp).catch(function(){})}
PQui.boot('مواقع الصب المتاحة',function(m){me=m;var pre=(window.PQS&&PQS.sweep)?PQS.sweep().catch(function(){}):Promise.resolve();pre.then(function(){loadPours().then(function(){var q=new URLSearchParams(location.search).get('p');if(q)select(q);draw();
 PQ.poll(function(){return loadPours().then(function(){if(cur)return select(cur);draw()})},15000);
 setInterval(liveTick,5000)})})});
})();
