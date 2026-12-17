/* Live truck board (approved mockups m1..m5): one card per truck on today's pours,
   one-tap state machine محملة ← خرجت ← وصلت ← تصب ← خلصت ← رجعت.
   State lives on the truck doc itself (state + stateLog) under pq_pours/{pid}/trucks/{no},
   so the pour page, live board and reports all read the same record.
   مشرف التوزيع: خرجت/رجعت · فني الموقع: وصلت/بدء/إنهاء الصب (مواقعه) · المدير: الكل.
   Late = elapsed in current stage over the expected minutes from station settings. */
(function(){
var root=document.getElementById('pq-root');
var me=null,rows=[],cfg={stgTravelMin:45,stgWaitMin:20,stgPourMin:90},filter='all',openCard=null;
/* default stage permissions (approved design); manager overrides per stage from the board settings card.
   manager & quality can always confirm any stage. */
var DEF_STAGE={left:['dispatcher','operator'],arrived:['technician'],pouring:['technician'],done:['technician'],returned:['dispatcher','operator']};
var stageRoles=DEF_STAGE, stageSettingsReady=true;
var STAGE_L={left:'تأكيد الخروج من المحطة',arrived:'تأكيد الوصول للموقع',pouring:'بدء الصب',done:'إنهاء الصب',returned:'تأكيد العودة للمحطة'};
var GRANTABLE=[['dispatcher','مشرف التوزيع'],['technician','فني الموقع'],['operator','مشغل الخلاطة']];
var ST={loaded:['محملة في المحطة','n'],left:['خرجت من المحطة','b'],arrived:['وصلت إلى الموقع','y'],pouring:['تصب في الموقع','o'],done:['انتهى الصب','g'],returned:['عادت إلى المحطة','g']};
var NEXT={loaded:'left',left:'arrived',arrived:'pouring',pouring:'done',done:'returned'};
var ACT_L={left:'تأكيد الخروج',arrived:'تأكيد الوصول',pouring:'بدء الصب',done:'إنهاء الصب',returned:'تأكيد العودة'};
function esc(s){return PQ.esc(s)}
function cur(t){return t.state||(t.fin?'done':(t.arr?'arrived':'loaded'))}
function lastLog(t){var l=t.stateLog||[];return l.length?l[l.length-1]:null}
function elapsedMin(t){var l=lastLog(t);if(!l||!l.ts)return null;return Math.max(0,Math.round((Date.now()-l.ts)/60000))}
function threshold(st){return st==='left'?(+cfg.stgTravelMin||45):st==='arrived'?(+cfg.stgWaitMin||20):st==='pouring'?(+cfg.stgPourMin||90):null}
function lateBy(t){var st=cur(t);if(st==='done'||st==='returned'||t.rejected)return 0;var th=threshold(st);if(!th)return 0;var e=elapsedMin(t);return e!==null&&e>th?e-th:0}
function grp(t){if(t.rejected)return'done';var st=cur(t);if(st==='done'||st==='returned')return'done';if(st==='arrived'||st==='pouring')return'site';return'way'}
function canHand(r){var t=r.t,st=cur(t);if(st==='loaded'||st==='left')return false;
 var rl=me.role;if(rl==='manager'||rl==='quality')return true;
 return rl==='technician'&&PQ.onPour(r.pour)}
function hand(key){var r=rows.filter(function(x){return x.pour._id+'|'+x.t.no===key})[0];if(!r)return;
 var t=r.t,p=r.pour;
 var w=document.createElement('div');w.className='pq-card';w.style.border='2px solid var(--pq-navy)';
 var now=PQ.fmtTime(Date.now());
 w.innerHTML='<h3>تسليم تذكرة التحميل — خلاطة '+esc(t.plate||t.no)+' ('+esc(p.disp||p._id)+')</h3><div class="pq-grid c3"><div class="pq-f"><label>سُلّمت لـ</label><select id="hd-to"><option value="client">العميل</option><option value="lab">المختبر المحايد</option></select></div><div class="pq-f"><label>اسم المستلم</label><input id="hd-name" value="'+esc(t.ticket&&t.ticket.name||'')+'"></div><div class="pq-f"><label>الوقت</label><input id="hd-at" value="'+esc(t.ticket&&t.ticket.at||now)+'"></div></div><div style="display:flex;gap:8px;margin-top:10px"><button class="pq-btn gr sm" id="hd-ok">تسجيل التسليم</button><button class="pq-btn ghost sm" id="hd-no">إلغاء</button></div><div class="pq-mut" style="margin-top:6px">فني الموقع يسلّم ورقة التحميل للعميل أو للمختبر المحايد بعد الوصول. التسليم يُسجَّل هنا ويظهر في تقرير الصبة.</div>';
 root.insertBefore(w,root.firstChild);w.scrollIntoView({behavior:'smooth'});
 w.querySelector('#hd-no').onclick=function(){w.remove()};
 w.querySelector('#hd-ok').onclick=function(){var rec={ticket:{to:w.querySelector('#hd-to').value,name:w.querySelector('#hd-name').value.trim(),at:w.querySelector('#hd-at').value.trim(),by:PQ.email(),byName:(me&&me.name)||PQ.email()}};
  PQ.patchDoc(PQ.labPath()+'/pq_pours/'+p._id+'/trucks/'+t.no,rec).then(function(){return PQ.audit('ticket-hand',p._id+'/'+t.no,'تسليم تذكرة التحميل ('+(rec.ticket.to==='lab'?'مختبر محايد':'عميل')+') — خلاطة '+(t.plate||t.no))}).then(function(){toast('سُجّل تسليم التذكرة');load().then(draw)},function(e){alert('فشل التسجيل: '+(e&&e.message||e))})}}
function canAct(r){var t=r.t;if(t.rejected)return null;var ns=NEXT[cur(t)];if(!ns)return null;
 var rl=me.role;if(rl==='manager'||rl==='quality')return ns;
 if(!stageSettingsReady||(stageRoles[ns]||[]).indexOf(rl)<0)return null;
 if(rl==='technician'&&!PQ.onPour(r.pour))return null;
 return ns}
function toast(m){var d=document.createElement('div');d.style.cssText='position:fixed;bottom:18px;left:50%;transform:translateX(-50%);background:#0f172a;color:#fff;padding:9px 18px;border-radius:999px;font-size:13.5px;font-weight:700;z-index:99;box-shadow:0 4px 14px rgba(0,0,0,.25)';d.textContent=m;document.body.appendChild(d);setTimeout(function(){d.remove()},2600)}
function load(){return PQ.listColl(PQ.labPath()+'/pq_pours',500).then(function(ps){
 var today=PQ.today();
 ps=ps.filter(function(p){return p.date===today||p.status==='open'});
 if(me.role==='technician')ps=ps.filter(function(p){return PQ.onPour(p)});
 return Promise.all(ps.map(function(p){return PQ.listColl(PQ.labPath()+'/pq_pours/'+p._id+'/trucks',1000).then(function(ts){return ts.map(function(t){return{pour:p,t:t}})})})).then(function(rr){
  rows=[].concat.apply([],rr);
  rows.sort(function(a,b){var la=lateBy(a.t),lb=lateBy(b.t);if(la!==lb)return lb-la;
   var ga=grp(a.t)==='done'?1:0,gb=grp(b.t)==='done'?1:0;if(ga!==gb)return ga-gb;
   var ea=elapsedMin(a.t)||0,eb=elapsedMin(b.t)||0;return eb-ea})})})}
function card(r){var t=r.t,p=r.pour,st=cur(t),info=ST[st]||['حالة غير معروفة','n'],lb=lateBy(t),e=elapsedMin(t),ns=canAct(r),key=p._id+'|'+t.no;
 var h='<div class="pq-rowcard" style="margin-bottom:9px;'+(lb?'border:1.5px solid var(--pq-red);':'')+'">';
 h+='<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap"><b>خلاطة '+esc(t.plate||'')+' <span class="pq-chip n">#'+esc(t.no)+'</span></b><span style="display:flex;gap:4px;flex-wrap:wrap">'+(t.rejected?'<span class="pq-chip r">مرفوضة</span>':'<span class="pq-chip '+info[1]+'">'+info[0]+'</span>')+(lb?'<span class="pq-chip r">متأخرة '+lb+' د</span>':'')+'</span></div>';
 h+='<div class="pq-mut" style="margin-top:3px">'+esc(p.disp||p.pourId||p._id)+' · '+esc(p.site||'')+' · '+esc((p.f&&p.f.mix)||'')+' · <b>'+esc(t.qty||'')+' م³</b>'+(t.driver?' · السائق: '+esc(t.driver):'')+'</div>';
 if(!t.rejected&&e!==null)h+='<div style="font-size:12.5px;margin-top:3px;color:'+(lb?'var(--pq-red)':'var(--pq-mut)')+'">في المرحلة الحالية منذ '+e+' دقيقة'+(threshold(st)?' (المتوقع '+threshold(st)+' د)':'')+'</div>';
 h+='<div style="display:flex;gap:6px;margin-top:7px;flex-wrap:wrap">'
  +(ns?'<button class="pq-btn or sm" data-act="'+key+'">'+ACT_L[ns]+'</button>':'')
  +'<button class="pq-btn ghost sm" data-tl="'+key+'">'+(openCard===key?'إخفاء المراحل':'المراحل والأزمنة')+'</button>'
  +(canHand(r)?'<button class="pq-btn '+(t.ticket?'gr':'')+' sm" data-tk="'+key+'">'+(t.ticket?'التذكرة سُلّمت ✓':'تسليم التذكرة')+'</button>':'')
  +'<a class="pq-btn ghost sm" href="pq-pour.html?id='+encodeURIComponent(p._id)+'" style="text-decoration:none">فتح الصبة</a></div>';
 if(t.ticket)h+='<div class="pq-mut" style="margin-top:4px;font-size:12px">التذكرة سُلّمت لـ<b>'+(t.ticket.to==='lab'?'المختبر المحايد':'العميل')+'</b>'+(t.ticket.name?' ('+esc(t.ticket.name)+')':'')+' — '+esc(t.ticket.at||'')+(t.ticket.byName?' · '+esc(t.ticket.byName):'')+'</div>';
 if(openCard===key)h+=timeline(t);
 return h+'</div>'}
function timeline(t){var l=(t.stateLog||[]).slice();
 if(!l.length)return '<div class="pq-mut" style="margin-top:8px">لا توجد مراحل مسجلة من اللوحة بعد — الخلاطة سُجّلت من ورقة الفني.</div>';
 return '<div style="margin-top:8px;border-top:1px dashed #cbd5e1;padding-top:7px">'+l.map(function(x,i){return '<div style="display:flex;gap:8px;align-items:center;font-size:13px;margin:3px 0"><span style="width:9px;height:9px;border-radius:50%;background:'+(i===l.length-1?'var(--pq-navy)':'#94a3b8')+';flex:none"></span><b style="min-width:110px">'+esc((ST[x.s]||[x.s])[0])+'</b><span>'+esc(x.at||'')+'</span><span class="pq-mut">'+esc(x.byName||x.by||'')+'</span></div>'}).join('')+'</div>'}
function seg(log,a,b){var ta=null,tb=null;(log||[]).forEach(function(x){if(x.s===a&&ta===null)ta=x.ts;if(x.s===b&&tb===null)tb=x.ts});return(ta&&tb)?Math.round((tb-ta)/60000):null}
function summary(){var done=rows.filter(function(r){return (r.t.stateLog||[]).length>=2&&(cur(r.t)==='done'||cur(r.t)==='returned')});
 if(!done.length)return '';
 var trs=done.map(function(r){var l=r.t.stateLog;return{p:r.pour,t:r.t,tr:seg(l,'left','arrived'),wt:seg(l,'arrived','pouring'),pr:seg(l,'pouring','done'),rt:seg(l,'done','returned')}});
 function avg(k){var v=trs.map(function(x){return x[k]}).filter(function(x){return x!==null});return v.length?Math.round(v.reduce(function(a,b){return a+b},0)/v.length):null}
 function cell(v){return v===null?'—':v}
 var h='<div class="pq-card" style="margin-top:12px"><h2>ملخص زمن الرحلة (اليوم)</h2><div class="pq-tw"><table class="pq-tbl resp"><thead><tr><th>الصبة / الخلاطة</th><th>الانتقال (د)</th><th>انتظار الموقع (د)</th><th>الصب (د)</th><th>العودة (د)</th></tr></thead><tbody>';
 h+=trs.map(function(x){return '<tr><td><b>'+esc(x.p.disp||'')+'</b> · خلاطة '+esc(x.t.plate||x.t.no)+'</td><td data-h="الانتقال (د)">'+cell(x.tr)+'</td><td data-h="انتظار الموقع (د)">'+cell(x.wt)+'</td><td data-h="الصب (د)">'+cell(x.pr)+'</td><td data-h="العودة (د)">'+cell(x.rt)+'</td></tr>'}).join('');
 h+='<tr style="font-weight:800"><td>المتوسط</td><td data-h="الانتقال (د)">'+cell(avg('tr'))+'</td><td data-h="انتظار الموقع (د)">'+cell(avg('wt'))+'</td><td data-h="الصب (د)">'+cell(avg('pr'))+'</td><td data-h="العودة (د)">'+cell(avg('rt'))+'</td></tr>';
 return h+'</tbody></table></div><div class="pq-mut" style="margin-top:5px">الأزمنة بالدقائق من تأكيدات اللوحة: خرجت ← وصلت = الانتقال، وصلت ← بدء الصب = الانتظار، بدء ← إنهاء = الصب، إنهاء ← رجعت = العودة.</div></div>'}
function settingsCard(){if(me.role!=='manager'||!stageSettingsReady)return '';
 var stages='<div class="pq-tw"><table class="pq-tbl"><thead><tr><th>المرحلة</th>'+GRANTABLE.map(function(g){return '<th>'+g[1]+'</th>'}).join('')+'</tr></thead><tbody>'
  +['left','arrived','pouring','done','returned'].map(function(ns){return '<tr><td><b>'+STAGE_L[ns]+'</b></td>'+GRANTABLE.map(function(g){return '<td><input type="checkbox" data-stg="'+ns+'" value="'+g[0]+'"'+((stageRoles[ns]||[]).indexOf(g[0])>=0?' checked':'')+'></td>'}).join('')+'</tr>'}).join('')
  +'</tbody></table></div>';
 return '<div class="pq-card" style="margin-top:12px"><h2>إعدادات لوحة متابعة خلاطات الخرسانة</h2>'
 +'<h3 style="margin-top:4px">صلاحيات تأكيد كل مرحلة</h3>'+stages
 +'<div class="pq-mut" style="margin:5px 0">يستطيع مدير المحطة ومدير الجودة تأكيد أي مرحلة في أي وقت. الفني يؤكد مراحل الموقع لمواقعه المسندة فقط.</div>'
 +'<h3>الأزمنة المتوقعة لكل مرحلة (دقيقة)</h3><div class="pq-grid c3">'
 +'<div class="pq-f"><label>الانتقال من المحطة للموقع</label><input id="tk-tr" type="number" min="1" value="'+esc(cfg.stgTravelMin)+'"></div>'
 +'<div class="pq-f"><label>الانتظار في الموقع قبل الصب</label><input id="tk-wt" type="number" min="1" value="'+esc(cfg.stgWaitMin)+'"></div>'
 +'<div class="pq-f"><label>مدة الصب في الموقع</label><input id="tk-pr" type="number" min="1" value="'+esc(cfg.stgPourMin)+'"></div></div>'
 +'<button class="pq-btn sm" id="tk-save">حفظ الإعدادات</button><div class="pq-mut" style="margin-top:5px">الخلاطة التي تتجاوز الزمن المتوقع للمرحلة التي هي فيها تتلوّن بالأحمر وتظهر في فلتر «متأخرة».</div></div>'}
function draw(){var late=rows.filter(function(r){return lateBy(r.t)>0});
 var list=rows;if(filter==='way')list=rows.filter(function(r){return grp(r.t)==='way'});if(filter==='site')list=rows.filter(function(r){return grp(r.t)==='site'});if(filter==='late')list=late;if(filter==='done')list=rows.filter(function(r){return grp(r.t)==='done'});
 var h='<div class="pq-grid c4">'
  +'<div class="pq-stat"><div class="n">'+rows.length+'</div><div class="t">خلاطات اليوم</div></div>'
  +'<div class="pq-stat"><div class="n">'+rows.filter(function(r){return grp(r.t)==='way'}).length+'</div><div class="t">في الطريق / المحطة</div></div>'
  +'<div class="pq-stat"><div class="n">'+rows.filter(function(r){return grp(r.t)==='site'}).length+'</div><div class="t">في الموقع</div></div>'
  +'<div class="pq-stat"><div class="n" style="color:var(--pq-red)">'+late.length+'</div><div class="t">متأخرة</div></div></div>';
 h+='<div class="pq-tabs"><a href="#" data-f="all" class="'+(filter==='all'?'on':'')+'">الكل ('+rows.length+')</a><a href="#" data-f="way" class="'+(filter==='way'?'on':'')+'">في الطريق</a><a href="#" data-f="site" class="'+(filter==='site'?'on':'')+'">في الموقع</a><a href="#" data-f="late" class="'+(filter==='late'?'on':'')+'">متأخرة ('+late.length+')</a><a href="#" data-f="done" class="'+(filter==='done'?'on':'')+'">خلصت</a></div>';
 h+=list.length?list.map(card).join(''):'<div class="pq-note">لا توجد خلاطات في هذه الحالة اليوم.</div>';
 if(PQ.can('tripSummary'))h+=summary();
 if(!stageSettingsReady)h+='<div class="pq-note">تعذّر تحميل إعدادات مراحل الخلاطات. أعد تحميل الصفحة لاسترجاع الصلاحيات المخصّصة.</div>';
 h+=settingsCard();
 h+='<div class="pq-note" style="margin-top:10px">اللوحة تُحدَّث تلقائيا كل 15 ثانية. كل تأكيد يُسجَّل باسم من ضغطه ووقته في مراحل الخلاطة، وينعكس على ورقة الفني والصبات المباشرة (وصول / انتهاء الصب).</div>';
 root.innerHTML=h;
 [].forEach.call(root.querySelectorAll('.pq-tabs a'),function(a){a.onclick=function(e){e.preventDefault();filter=a.dataset.f;draw()}});
 [].forEach.call(root.querySelectorAll('[data-tl]'),function(b){b.onclick=function(){openCard=openCard===b.dataset.tl?null:b.dataset.tl;draw()}});
 [].forEach.call(root.querySelectorAll('[data-act]'),function(b){b.onclick=function(){act(b.dataset.act)}});
 [].forEach.call(root.querySelectorAll('[data-tk]'),function(b){b.onclick=function(){hand(b.dataset.tk)}});
 var sv=root.querySelector('#tk-save');if(sv)sv.onclick=function(){var sr={};['left','arrived','pouring','done','returned'].forEach(function(ns){sr[ns]=[].map.call(root.querySelectorAll('[data-stg="'+ns+'"]:checked'),function(c){return c.value})});
  var o={stgTravelMin:+root.querySelector('#tk-tr').value||45,stgWaitMin:+root.querySelector('#tk-wt').value||20,stgPourMin:+root.querySelector('#tk-pr').value||90,truckStageRoles:sr};
  PQ.saveSettings(o).then(function(){return PQ.audit('truck-settings','', 'تعديل إعدادات لوحة متابعة خلاطات الخرسانة (صلاحيات المراحل والأزمنة)')}).then(function(){cfg=Object.assign({},cfg,o);stageRoles=sr;toast('حُفظت إعدادات اللوحة');draw()})}}
var acting={};
function act(key){if(acting[key])return;var r=rows.filter(function(x){return x.pour._id+'|'+x.t.no===key})[0];if(!r)return;
 if(!navigator.onLine){toast('لا يوجد اتصال بالإنترنت — حاول مرة أخرى عند عودة الشبكة');return}
 var t=r.t,p=r.pour,ns=canAct(r);if(!ns)return;acting[key]=true;
 var now=Date.now(),at=PQ.fmtTime(now);
 var log=(t.stateLog||[]).concat([{s:ns,ts:now,at:at,by:PQ.email(),byName:(me&&me.name)||PQ.email()}]);
 var rec={state:ns,stateLog:log};
 if(ns==='left')rec.leftAt=at;if(ns==='arrived')rec.arr=at;if(ns==='pouring'){rec.pourAt=at;rec.start=at;}if(ns==='done')rec.fin=at;if(ns==='returned')rec.retAt=at;
 PQ.patchDoc(PQ.labPath()+'/pq_pours/'+p._id+'/trucks/'+t.no,rec)
  .then(function(){return PQ.audit('truck-'+ns,p._id+'/'+t.no,ST[ns][0]+' — خلاطة '+(t.plate||t.no)+' ('+(p.disp||p._id)+')')})
  .then(function(saved){Object.assign(t,rec);toast('سُجّل: '+ST[ns][0]+' '+at);draw()},function(e){alert('فشل التسجيل: '+(e&&e.message||e))}).then(function(){delete acting[key]})}
PQui.boot('لوحة متابعة خلاطات الخرسانة',function(m){me=m;
 if(window.PQS&&PQS.sweep)PQS.sweep().then(function(){load().then(draw)}).catch(function(){});
 PQ.settings().catch(function(){stageSettingsReady=false;return null}).then(function(s){if(s){['stgTravelMin','stgWaitMin','stgPourMin'].forEach(function(k){if(s[k])cfg[k]=s[k]});if(s.truckStageRoles)stageRoles=Object.assign({},DEF_STAGE,s.truckStageRoles)}
  load().then(function(){
   var qp=new URLSearchParams(location.search);
   if(qp.get('pour')&&qp.get('truck')){openCard=qp.get('pour')+'|'+qp.get('truck')}
   draw();
   if(openCard){setTimeout(function(){var el=[].filter.call(root.querySelectorAll('[data-tl]'),function(b){return b.dataset.tl===openCard})[0];if(el)el.scrollIntoView({behavior:'smooth',block:'center'})},250)}
  PQ.poll(function(){return load().then(draw)},15000,false)}).catch(function(e){console.error('pq-trucks:',e);root.innerHTML='<div class="pq-card"><h2>تعذّر تحميل لوحة الخلاطات</h2><p>'+esc(e.message||e)+'</p><button class="pq-btn" type="button" id="tk-retry">إعادة المحاولة</button></div>';root.querySelector('#tk-retry').onclick=function(){location.reload()}})})});
})();
