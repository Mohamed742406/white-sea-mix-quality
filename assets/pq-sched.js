/* Daily work-distribution schedule (approved mockups sched_p1-3): quality distributes 1-10+ techs per pour,
   copy yesterday, join requests with approval, move techs, full audit log. Technician: my day + join. */
(function(){
var root=document.getElementById('pq-root');
var me=null,date=PQ.today(),sched=null,pours=[],techs=[],joins=[];
function esc(s){return PQ.esc(s)}
function load(){return Promise.all([PQ.getDoc(PQ.labPath()+'/pq_sched/'+date),PQ.listColl(PQ.labPath()+'/pq_pours',500),PQ.query('station_users',[{f:'lab',v:PQ.lab()}],null,100).catch(function(){return[]}),PQ.listColl(PQ.labPath()+'/pq_join',200)]).then(function(r){
 sched=r[0]||{entries:[],log:[]};pours=r[1];techs=r[2].filter(function(u){return u.role==='technician'&&u.active!==false});
 joins=r[3].filter(function(j){return j.status==='pending'})})}
function save(logText){sched._logDirty=undefined;if(logText)sched.log=(sched.log||[]).concat([{at:Date.now(),by:me.email,byName:me.name||me.email,text:logText}]);
 var o={entries:sched.entries||[],log:(sched.log||[]).slice(-80),date:date};return PQ.patchDoc(PQ.labPath()+'/pq_sched/'+date,o).catch(function(){return PQ.createDoc(PQ.labPath()+'/pq_sched',date,o)})}
function codeOf(e){if(e.code)return e.code;var l=pours.filter(function(p){return p.disp===e.disp})[0];return(l&&l.code)||''}
function codeChip(e){var c=codeOf(e);return c?'<br><span class="pq-chip b" dir="ltr" style="margin-top:3px">'+esc(c)+'</span>':''}
function planBits(e){var a=[];if(e.mix)a.push('خلطة '+e.mix);if(e.qty)a.push(e.qty+' م³');if(e.method)a.push(e.method);if(e.techOrder)a.push('ترتيب الفني '+e.techOrder);return a}
function planLine(e){var a=planBits(e);return a.length?'<div class="pq-plan">'+a.map(function(x){return '<span><bdi>'+esc(x)+'</bdi></span>'}).join('<i class="pq-plan-s">·</i>')+'</div>':''}
function siteRange(ents){var cs=ents.map(codeOf).filter(Boolean);if(!cs.length)return '';return ' <span class="pq-chip b" dir="ltr" title="الأكواد المخصصة للموقع اليوم">'+esc(cs.length===1?cs[0]:cs[0]+' → '+cs[cs.length-1])+'</span>'}
function genDay(){if(!navigator.onLine)return alert('توليد الأكواد يحتاج اتصال بالإنترنت.');var sites=[];(sched.entries||[]).forEach(function(e){if(sites.indexOf(e.site)<0)sites.push(e.site)});
 var list=[];sites.forEach(function(s){entriesOf(s).forEach(function(e){if(!codeOf(e))list.push(e)})});
 if(!list.length)return alert('كل صبات اليوم لها أكواد.');
 var chain=Promise.resolve(),n=0;list.forEach(function(e){chain=chain.then(function(){var p=pours.filter(function(x){return x.disp===e.disp})[0];if(!p)return;return PQ.ensurePourCode(p._id,p).then(function(){e.code=p.code;n++})})});
 chain.then(function(){return save('ولّد أكواد اليوم ('+n+' صبة)')}).then(function(){load().then(draw)},function(er){alert('فشل التوليد: '+(er&&er.message||er))})}
function entriesOf(site){return(sched.entries||[]).filter(function(e){return e.site===site}).sort(function(a,b){return(a.time||'').localeCompare(b.time||'')})}
function techStatus(em){var busy=(sched.entries||[]).filter(function(e){return(e.techs||[]).indexOf(em)>=0})[0];return busy}
function draw(){var mgr=me.role==='manager'||me.role==='quality';
 var sites=[];(sched.entries||[]).forEach(function(e){if(sites.indexOf(e.site)<0)sites.push(e.site)});
 var dayName=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'][new Date(date+'T12:00:00').getDay()];
 var h='<div class="pq-card" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:space-between"><div style="display:flex;gap:6px;align-items:center"><button class="pq-btn ghost sm" id="pq-prev">◀</button><b style="font-size:15px">'+dayName+' · '+date+'</b><button class="pq-btn ghost sm" id="pq-next">▶</button></div>';
 if(mgr)h+='<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="pq-btn sm" id="pq-copy">نسخ جدول أمس</button><button class="pq-btn sm" id="pq-gen">توليد أكواد اليوم</button><button class="pq-btn sm" id="pq-addplan">+ إضافة صبة مخططة</button><button class="pq-btn ghost sm" id="pq-print">طباعة الجدول</button><button class="pq-btn ghost sm" id="pq-exp">تصدير</button><button class="pq-btn ghost sm" id="pq-imp">استيراد</button><input type="file" id="pq-impf" accept=".json" style="display:none"></div>';
 h+='</div>';
 var side='';
 if(mgr){
  side='<div><div class="pq-card"><h3>الفنيين اليوم ('+techs.length+')</h3>'+(techs.map(function(t){var b=techStatus(t._id);var st=t.leave?['إجازة','r']:(b?['مشغول - '+b.disp,'o']:['متاح','g']);
   return '<div style="display:flex;justify-content:space-between;align-items:center;padding:5px 0;border-bottom:1px solid var(--pq-line)"><span style="font-size:12.5px;font-weight:700">'+esc(t.name||t._id)+'</span><span class="pq-chip '+st[1]+'">'+st[0]+'</span></div>'}).join('')||'<p class="pq-mut">لا فنيين.</p>')+'<div class="pq-mut" style="margin-top:6px">اسحب الفني إلى الصبة، أو اضغط + فني</div></div>';
  side+='<div class="pq-card"><h3>ملخص اليوم</h3>'+[['صبات مخططة',(sched.entries||[]).length],['جارية الآن',(sched.entries||[]).filter(function(e){var l=pours.filter(function(p){return p.disp===e.disp})[0];return l&&l.status==='open'}).length],['فنيين مسندين',(sched.entries||[]).reduce(function(s2,e){return s2+(e.techs||[]).length},0)],['صبات بدون فني',(sched.entries||[]).filter(function(e){return!(e.techs||[]).length}).length],['طلبات انضمام',joins.length]].map(function(x){return '<div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid var(--pq-line)"><span class="pq-mut">'+x[0]+'</span><b>'+x[1]+'</b></div>'}).join('')+'<div class="pq-mut" style="margin-top:6px">التعديل: مدير الجودة ومدير المحطة</div></div></div>';
  if(joins.length)h+='<div class="pq-card"><h3>طلبات الانضمام</h3>'+joins.map(function(j){return '<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid var(--pq-line)"><span>'+esc(j.byName||j.by)+' يطلب الانضمام إلى <b>'+esc(j.disp)+'</b></span><span><button class="pq-btn gr sm" data-okj="'+j._id+'">قبول</button> <button class="pq-btn rd sm" data-noj="'+j._id+'">رفض</button></span></div>'}).join('')+'</div>';
 }
 if(!sites.length)h+='<div class="pq-card"><p class="pq-mut">لا توجد صبات في جدول اليوم.'+(mgr?' اضغط "+ إضافة صبة مخططة" أو "نسخ جدول أمس".':'')+'</p></div>';
 var mainStart=h.length;
 sites.forEach(function(site){var ents=entriesOf(site);
  var hasLive=ents.some(function(e){var l=pours.filter(function(p){return p.disp===e.disp})[0];return l&&l.status==='open'});
  h+='<div class="pq-card pq-sitecard'+(hasLive?' live':'')+'"><h2>الموقع: '+esc(site)+' <span class="pq-chip n">'+ents.length+' صبة</span>'+siteRange(ents)+'</h2><div class="pq-tw"><table class="pq-tbl"><thead><tr><th>الصبة</th><th>العميل</th><th>العنصر</th><th>الوقت</th><th>الحالة</th><th>الفنيين المسندين</th>'+(mgr?'<th class="no-print">إجراءات</th>':'')+'</tr></thead><tbody>';
  h+=ents.map(function(e,i){var gi=(sched.entries||[]).indexOf(e);var live=pours.filter(function(p){return p.disp===e.disp})[0];
   return '<tr><td><b>'+esc(e.disp)+'</b>'+codeChip(e)+'</td><td>'+esc((live&&live.f&&live.f.client)||e.client||'')+'</td><td>'+esc(e.element||'')+planLine(e)+'</td><td>'+esc(e.time||'')+'</td><td>'+(live&&live.status==='open'?'<span class="pq-chip g">جارية</span>':'<span class="pq-chip n">مخططة</span>')+'</td><td>'+((e.techs||[]).length?(e.techs||[]).map(function(t){return '<span class="pq-chip b">'+esc((e.techNames||{})[t]||t.split('@')[0])+'</span>'}).join(''):'<span style="color:var(--pq-red);font-weight:800">لا يوجد فني مسند</span>')+'</td>'+(mgr?'<td class="no-print"><div class="pq-acts"><button class="pq-addchip" data-assign="'+gi+'">+ فني</button><button class="pq-btn ghost sm" data-edit="'+gi+'">تعديل</button><button class="pq-btn rd sm" data-del="'+gi+'">حذف</button></div></td>':'')+'</tr>'}).join('');
  h+='</tbody></table></div></div>'});
 if(mgr){h+='<div class="pq-card"><h3>سجل التعديلات</h3>'+((sched.log||[]).slice().reverse().slice(0,20).map(function(l){return '<div class="pq-mut" style="padding:3px 0">'+PQ.fmtTime(l.at)+' — '+esc(l.byName||l.by)+': '+esc(l.text)+'</div>'}).join('')||'<p class="pq-mut">لا تعديلات بعد.</p>')+'</div>';
  h+='<div class="pq-mut">التعديل: مدير الجودة ومدير المحطة. يوزّع الفنيين مدير الجودة، ويعدل مدير المحطة، ويظهر للفني إشعار عند أي تعديل.</div>'}
 else{ /* technician: my day */
  var mine=(sched.entries||[]).filter(function(e){return(e.techs||[]).indexOf(me.email)>=0});
  h+='<div class="pq-card"><h2>جدولي اليوم</h2>'+(mine.map(function(e){var live=pours.filter(function(p){return p.disp===e.disp})[0];
   return '<div class="pq-rowcard"><div style="display:flex;justify-content:space-between"><b>الصبة '+esc(e.disp)+'</b>'+codeChip(e)+'<span class="pq-chip '+(live&&live.status==='open'?'g':'n')+'">'+(live&&live.status==='open'?'جارية':'مخططة')+'</span></div><div class="pq-mut" style="margin:4px 0">الموقع '+esc(e.site)+((live&&live.f&&live.f.client)?' · العميل '+esc(live.f.client):'')+' · '+esc(e.element||'')+' · '+esc(e.time||'')+'</div>'+(planBits(e).length?'<div class="pq-mut">'+esc(planBits(e).join(' · '))+'</div>':'')+(live?'<a class="pq-btn sm" href="pq-pour.html?id='+live._id+'">فتح الصبة وتسجيل خلاطة</a>':'<span class="pq-mut">الصبة لم تفتح بعد</span>')+'</div>'}).join('')||'<p class="pq-mut">لا تكليفات لك اليوم.</p>')+'</div>';
  var running=pours.filter(function(p){return p.status==='open'&&PQ.inSites(p.site)&&!((p.techs||[]).indexOf(me.email)>=0)});
  if(running.length)h+='<div class="pq-card"><h2>صبات جارية في موقعي</h2>'+running.map(function(p){var asked=joins.concat().filter(function(j){return j.pid===p._id&&j.by===me.email})[0];
   return '<div class="pq-rowcard"><div style="display:flex;justify-content:space-between;align-items:center"><span><b>'+esc(p.disp)+'</b> · '+esc(p.site)+' <span class="pq-chip o">'+(p.techs||[]).length+' فنيين</span></span>'+(asked?'<span class="pq-chip y">طلبك قيد المراجعة</span>':'<button class="pq-btn ghost sm" data-join="'+p._id+'" data-disp="'+esc(p.disp)+'">طلب انضمام</button>')+'</div><div class="pq-mut">الانضمام بموافقة مدير الجودة</div></div>'}).join('')+'</div>'}
 if(mgr&&side)h=h.slice(0,mainStart)+'<div class="pq-grid rsp r21" style="align-items:start"><div>'+h.slice(mainStart)+'</div>'+side+'</div>';
 root.innerHTML=h;wire()}
function wire(){var q=function(s){return root.querySelector(s)};
 var pv=q('#pq-prev'),nx=q('#pq-next');if(pv)pv.onclick=function(){date=PQ.addDays(date,-1);load().then(draw)};if(nx)nx.onclick=function(){date=PQ.addDays(date,1);load().then(draw)};
 var cp=q('#pq-copy');if(cp)cp.onclick=function(){var y=PQ.addDays(date,-1);PQ.getDoc(PQ.labPath()+'/pq_sched/'+y).then(function(ys){if(!ys||!(ys.entries||[]).length)return alert('لا يوجد جدول أمس ('+y+').');
  if(!confirm('نسخ '+(ys.entries.length)+' صبة من جدول أمس؟ الفنيون الذين في إجازة اليوم يتخطاهم النسخ.'))return;
  var skipped=[];var ents=ys.entries.map(function(e){var e2=JSON.parse(JSON.stringify(e));e2.techs=(e2.techs||[]).filter(function(t){var u=techs.filter(function(x){return x._id===t})[0];if(u&&u.leave){skipped.push(u.name||t);return false}return true});return e2});
  sched.entries=(sched.entries||[]).concat(ents);save('نسخ جدول أمس ('+ents.length+' صبة)'+(skipped.length?' — تجاوز لإجازة: '+skipped.join('، '):'')).then(function(){load().then(draw)})})};
 var ap=q('#pq-addplan');if(ap)ap.onclick=function(){planForm()};var gd=q('#pq-gen');if(gd)gd.onclick=genDay;
 [].forEach.call(root.querySelectorAll('[data-assign]'),function(b){b.onclick=function(){assignForm(+b.dataset.assign)}});
 [].forEach.call(root.querySelectorAll('[data-edit]'),function(b){b.onclick=function(){planForm(+b.dataset.edit)}});
 [].forEach.call(root.querySelectorAll('[data-del]'),function(b){b.onclick=function(){delEntry(+b.dataset.del)}});
 [].forEach.call(root.querySelectorAll('[data-okj]'),function(b){b.onclick=function(){var j=joins.filter(function(x){return x._id===b.dataset.okj})[0];if(!j)return;
  var p=pours.filter(function(x){return x._id===j.pid})[0];var t=(p&&p.techs||[]).concat([j.by]);var tn=Object.assign({},p&&p.techNames);tn[j.by]=j.byName;
  PQ.patchDoc(PQ.labPath()+'/pq_pours/'+j.pid,{techs:t,techNames:tn}).then(function(){return PQ.patchDoc(PQ.labPath()+'/pq_join/'+j._id,{status:'approved',by2:me.email,at2:Date.now()})}).then(function(){return PQ.notify(j.by,'join-ok','وافق مدير الجودة على انضمامك للصبة '+j.disp,{ref:j.pid})}).then(function(){load().then(draw)})}});
 [].forEach.call(root.querySelectorAll('[data-noj]'),function(b){b.onclick=function(){var j=joins.filter(function(x){return x._id===b.dataset.noj})[0];if(!j)return;
  PQ.patchDoc(PQ.labPath()+'/pq_join/'+j._id,{status:'rejected',by2:me.email,at2:Date.now()}).then(function(){return PQ.notify(j.by,'join-no','رُفض طلب انضمامك للصبة '+j.disp,{ref:j.pid})}).then(function(){load().then(draw)})}});
 [].forEach.call(root.querySelectorAll('[data-join]'),function(b){b.onclick=function(){PQ.createDoc(PQ.labPath()+'/pq_join',null,{pid:b.dataset.join,disp:b.dataset.disp,by:me.email,byName:me.name||me.email,status:'pending',at:Date.now()}).then(function(){return PQ.notifyRole('quality','join-req',(me.name||me.email)+' يطلب الانضمام للصبة '+b.dataset.disp,{ref:b.dataset.join})}).then(function(){load().then(draw)})}});
 var pr=q('#pq-print');if(pr)pr.onclick=function(){PQ.printAs(['جدول التوزيع اليومي',date])};
 var ex=q('#pq-exp');if(ex)ex.onclick=function(){var blob=new Blob([JSON.stringify({app:'pqplant-sched',v:1,date:date,entries:sched.entries||[]},null,1)],{type:'application/json'});var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='pq-sched-'+date+'.json';a.click()};
 var im=q('#pq-imp'),imf=q('#pq-impf');if(im&&imf){im.onclick=function(){imf.click()};imf.onchange=function(){var f=imf.files[0];if(!f)return;var r=new FileReader();r.onload=function(){try{var j=JSON.parse(r.result);if(!j||!j.entries)throw 0;sched.entries=(sched.entries||[]).concat(j.entries);save('استيراد جدول ('+j.entries.length+' صبة)').then(function(){load().then(draw)})}catch(e){alert('ملف غير صالح')}};r.readAsText(f)}}}
function planForm(gi){
 if(document.getElementById('pq-planform'))return;
 var edit=(gi!=null&&gi>=0)?(sched.entries||[])[gi]:null;
 PQ.listColl(PQ.labPath()+'/pq_sites',100).then(function(ss){ss=ss.filter(function(s){return s.active!==false});
 if(document.getElementById('pq-planform'))return;var w=document.createElement('div');w.id='pq-planform';w.className='pq-card';w.style.border='2px solid var(--pq-navy)';
 var mixes=[];pours.forEach(function(p){var m=(p.f&&p.f.mix)||p.planMix||'';if(m&&mixes.indexOf(m)<0)mixes.push(m)});
 var curSite=edit?ss.filter(function(s){return s.name===edit.site})[0]:null;
 var opts=ss.map(function(s){return '<option value="'+esc(s._id)+'"'+(curSite&&curSite._id===s._id?' selected':'')+'>'+esc(s.name)+'</option>'}).join('');
 if(edit&&!curSite)opts='<option value="__cur" selected>'+esc(edit.site||'')+'</option>'+opts;
 opts+='<option value="__new">+ موقع جديد</option>';
 var v=function(k){return edit&&edit[k]!=null?esc(edit[k]):''};
 w.innerHTML='<h3>'+(edit?'تعديل صبة مخططة '+esc(edit.disp):'إضافة صبة مخططة')+' <a href="pq-sites.html" style="font-size:12px;font-weight:600;margin-inline-start:8px">إدارة المواقع</a></h3>'
  +'<div class="pq-grid c3">'
  +'<div class="pq-f"><label>الموقع</label><select id="pf-site">'+opts+'</select>'+(ss.length?'':'<div class="pq-mut" style="margin-top:4px">لا توجد مواقع. اختر «+ موقع جديد» أو أضف من «العملاء والمواقع».</div>')+'</div><div id="pf-info" class="pq-note" style="margin-top:6px;display:none"></div>'
  +'<div class="pq-f" id="pf-newbox" style="display:none"><label>اسم الموقع</label><input id="pf-nn"><label style="margin-top:6px">العميل / المشروع</label><input id="pf-nc"></div>'
  +'<div class="pq-f"><label>العنصر</label><input id="pf-el" value="'+v('element')+'"></div>'
  +'<div class="pq-f"><label>الوقت</label><input id="pf-time" type="time" value="'+v('time')+'"></div>'
  +'<div class="pq-f"><label>الخلطة المطلوبة</label><input id="pf-mix" list="pf-mixl" value="'+v('mix')+'" placeholder="مثال: C35/20 أو رقم الخلطة"><datalist id="pf-mixl">'+mixes.map(function(m){return '<option value="'+esc(m)+'">'}).join('')+'</datalist></div>'
  +'<div class="pq-f"><label>الكمية (م³)</label><input id="pf-qty" type="number" step="any" min="0" inputmode="decimal" value="'+v('qty')+'"></div>'
  +'<div class="pq-f"><label>طريقة الصب</label><select id="pf-method"><option value="">—</option>'+['مضخة','مزراب'].map(function(m){return '<option'+(edit&&edit.method===m?' selected':'')+'>'+m+'</option>'}).join('')+'</select></div>'
  +'<div class="pq-f"><label>ترتيب الفني</label><input id="pf-order" type="number" step="1" min="1" inputmode="numeric" value="'+v('techOrder')+'"></div>'
  +'</div>'
  +'<div class="pq-mut" style="margin-top:6px">تأخذ الصبة كود عينة تلقائيا بالتسلسل، وكل الفنيين على الصبة يسجّلون عيناتهم تحت نفس الكود.</div>'
  +'<div style="display:flex;gap:8px;margin-top:10px"><button class="pq-btn gr sm" id="pf-ok">'+(edit?'حفظ التعديل':'إضافة')+'</button><button class="pq-btn ghost sm" id="pf-no">إلغاء</button></div>';
 root.insertBefore(w,root.firstChild);w.querySelector('#pf-no').onclick=function(){w.remove()};
 var sel0=w.querySelector('#pf-site'),nb=w.querySelector('#pf-newbox'),inf=w.querySelector('#pf-info');
 var chg=function(){nb.style.display=sel0.value==='__new'?'':'none';
  var sr=ss.filter(function(x){return x._id===sel0.value})[0];
  if(!inf)return;
  if(!sr||sel0.value==='__new'){inf.style.display='none';return}
  var parts=[];if(sr.client)parts.push('العميل: '+esc(sr.client));if(sr.project)parts.push('المشروع: '+esc(sr.project));if(sr.consultant)parts.push('الاستشاري: '+esc(sr.consultant));if(sr.manager)parts.push('المسؤول: '+esc(sr.manager));if(sr.phone)parts.push('تليفون: '+esc(sr.phone));if(sr.address)parts.push('العنوان: '+esc(sr.address));
  inf.innerHTML=parts.length?('من سجل العملاء — '+parts.join(' · ')+'<div class="pq-mut" style="margin-top:4px">بتتكتب في الصبة تلقائيا.</div>'):'<span class="pq-mut">السجل مفيش فيه بيانات لهذا العميل. كمّلها من «سجل العملاء والمواقع».</span>';
  inf.style.display=''};sel0.onchange=chg;if(!ss.length&&!edit){sel0.value='__new'}chg();
 w.querySelector('#pf-ok').onclick=function(){
  var el=w.querySelector('#pf-el').value.trim(),tm=w.querySelector('#pf-time').value;
  var mx=w.querySelector('#pf-mix').value.trim().slice(0,60),qy=w.querySelector('#pf-qty').value.trim();
  var md=w.querySelector('#pf-method').value,od=w.querySelector('#pf-order').value.trim();
  if(qy&&!(+qy>0))return alert('الكمية يجب أن تكون رقما أكبر من صفر.');
  if(qy)qy=String(Math.round(+qy*100)/100);
  if(od&&!(+od>0))return alert('ترتيب الفني يجب أن يكون رقما من 1 فأكثر.');
  if(od)od=String(Math.round(+od));
  if(edit){
   var sel=sel0.value;if(sel==='__new')return alert('لتغيير الموقع: أضف الموقع أولا من «إدارة المواقع»، ثم اختره هنا.');
   var s2=(sel==='__cur')?null:ss.filter(function(x){return x._id===sel})[0];if(!s2&&sel!=='__cur')return alert('اختر الموقع.');
   var siteName=s2?s2.name:(edit.site||''),siteId=s2?s2._id:edit.siteId;
   var ch=[],mv=function(k,label,nv){var ov=(edit[k]==null?'':String(edit[k]));if(ov!==nv)ch.push(label+': '+(ov===''?'—':ov)+' ← '+(nv===''?'—':nv))};
   mv('element','العنصر',el);mv('time','الوقت',tm);mv('mix','الخلطة',mx);mv('qty','الكمية',qy);mv('method','طريقة الصب',md);mv('techOrder','ترتيب الفني',od);
   if((edit.site||'')!==siteName)ch.push('الموقع: '+(edit.site||'—')+' ← '+siteName);
   if(!ch.length)return alert('لا يوجد تغيير لحفظه.');
   edit.element=el;edit.time=tm;edit.mix=mx;edit.qty=qy;edit.method=md;edit.techOrder=od;edit.site=siteName;edit.siteId=siteId;
   var p=pours.filter(function(x){return x.disp===edit.disp&&x.date===date})[0],pr=Promise.resolve();
   if(p){var pf={site:siteName,siteId:siteId,time:tm,client:(s2&&s2.client)||(curSite&&curSite.client)||'',updatedAt:Date.now(),planMix:mx,planQty:qy?+qy:null,planMethod:md,planTechOrder:od?+od:null,'f.structure':el};if(mx)pf['f.mix']=mx;
    pr=PQ.patchDoc(PQ.labPath()+'/pq_pours/'+p._id,pf)}
   return pr.then(function(){return save('عدّل صبة مخططة '+edit.disp+' — '+ch.join(' · '))}).then(function(){w.remove();load().then(draw)},function(er){alert('فشل الحفظ: '+(er&&er.message||er))});
  }
  var isNewSite=sel0.value==='__new';var s=ss.filter(function(x){return x._id===sel0.value})[0];
  if(!navigator.onLine)return alert('توليد الكود يحتاج اتصال بالإنترنت.');
  var pre=Promise.resolve();
  if(isNewSite){var nn=w.querySelector('#pf-nn').value.trim();if(!nn)return alert('اكتب اسم الموقع.');var nc=w.querySelector('#pf-nc').value.trim();
   pre=PQ.createDoc(PQ.labPath()+'/pq_sites',null,{name:nn,project:'',client:nc,consultant:'',prefix:'P',active:true}).then(function(){return PQ.audit('site-add',nn,'إضافة موقع '+nn)}).then(function(){return PQ.listColl(PQ.labPath()+'/pq_sites',100)}).then(function(l){s=l.filter(function(x){return x.name===nn})[0];if(!s)throw new Error('تعذر حفظ الموقع')})}
  else if(!s)return alert('اختر الموقع.');
  pre.then(function(){return PQ.nextPourSeq()}).then(function(seq){return PQ.allocCodes(date,1).then(function(cd){return{seq:seq,cd:cd}})}).then(function(sc){var seq=sc.seq,cd=sc.cd,disp=PQ.pourDisplayId(s,seq);
   var pf={client:s.client||'',project:s.project||'',consultant:s.consultant||'',structure:el,source:s.name};if(mx)pf.mix=mx;
   return PQ.withSpec(pf).then(function(ff){return PQ.createDoc(PQ.labPath()+'/pq_pours',null,{disp:disp,seq:seq,site:s.name,siteId:s._id,project:s.project||'',client:s.client||'',date:date,f:ff,agesPlan:{},status:'planned',createdBy:me.email,createdByName:me.name||me.email,createdAt:Date.now(),updatedAt:Date.now(),truckCount:0,totalQty:0,techs:[],time:tm,code:cd.codes[0],codeSeq:cd.codeSeqs[0],codeYear:cd.codeYear,planMix:mx,planQty:qy?+qy:null,planMethod:md,planTechOrder:od?+od:null})}).then(function(){
    sched.entries=(sched.entries||[]).concat([{disp:disp,site:s.name,siteId:s._id,element:el,time:tm,techs:[],techNames:{},code:cd.codes[0],mix:mx,qty:qy,method:md,techOrder:od}]);
    var bits=planBits({mix:mx,qty:qy,method:md,techOrder:od});
    return save('أضاف صبة مخططة '+disp+' ('+cd.codes[0]+') في '+s.name+(bits.length?' — '+bits.join(' · '):''))}).then(function(){load().then(draw)},function(er){alert('فشل الحفظ: '+(er&&er.message||er))})})}})}
function delEntry(gi){
 var e=(sched.entries||[])[gi];if(!e)return;
 var p=pours.filter(function(x){return x.disp===e.disp&&x.date===date})[0];
 if(p&&p.status==='open')return alert('الصبة '+e.disp+' جارية الآن — أغلقها أولا ثم احذفها.');
 if(p&&(p.status==='closed'||p.status==='approved'))return alert('الصبة '+e.disp+' مسجّلة ومقفولة — لا يمكن حذفها.');
 if(p&&(+p.truckCount||0)>0)return alert('الصبة '+e.disp+' بها '+p.truckCount+' خلاطة مسجّلة — لا يمكن حذفها.');
 var where=[e.site,e.element,e.time].filter(Boolean).join(' · ');
 var who=(e.techs||[]).length?' · الفنيين: '+(e.techs||[]).map(function(t){return(e.techNames||{})[t]||t.split('@')[0]}).join('، '):'';
 if(!confirm('حذف الصبة '+e.disp+' من جدول '+date+'؟\n'+where+who+'\nلا يمكن الرجوع بعد الحذف.'))return;
 var hard=PQ.can('deleteRec')===1,op=Promise.resolve();
 if(p)op=hard?PQ.delDoc(PQ.labPath()+'/pq_pours/'+p._id):PQ.patchDoc(PQ.labPath()+'/pq_pours/'+p._id,{status:'canceled',canceledAt:Date.now(),canceledBy:me.email});
 op.then(function(){sched.entries=(sched.entries||[]).filter(function(x){return x!==e});
  return save('حذف صبة مخططة '+e.disp+' ('+where+')'+(p&&!hard?' — أُلغيت الصبة من السجلات':''))}).then(function(){return PQ.audit('sched-del',e.disp,'حذف صبة '+e.disp+' من جدول '+date)}).then(function(){load().then(draw)},function(er){alert('فشل الحذف: '+(er&&er.message||er));load().then(draw)});
}
function assignForm(gi){var e=(sched.entries||[])[gi];if(!e)return;
 var w=document.createElement('div');w.className='pq-card';w.style.border='2px solid var(--pq-navy)';
 var busyMap={};(sched.entries||[]).forEach(function(x,xi){if(xi!==gi)(x.techs||[]).forEach(function(t){busyMap[t]=x.disp})});
 w.innerHTML='<h3>تعيين فنيين على '+esc(e.disp)+' — '+esc(e.site)+' · '+esc(e.element||'')+'</h3><div class="pq-mut">اسحب فنيا متاحا إلى هنا لإضافته (أو اضغط عليه). لا يوجد حد أقصى: من فني واحد إلى 10 فنيين أو أكثر.</div><div id="af-list" style="margin-top:8px">'+techs.map(function(t){var st=t.leave?['إجازة — لا يمكن إسناده','r']:(busyMap[t._id]?['مشغول — '+busyMap[t._id],'o']:['متاح','g']);
  var on=(e.techs||[]).indexOf(t._id)>=0;return '<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 4px;border-bottom:1px solid var(--pq-line)"><span>'+esc(t.name||t._id)+' <span class="pq-chip '+st[1]+'">'+st[0]+'</span></span>'+(t.leave?'':(on?'<button class="pq-btn rd sm" data-rm="'+t._id+'">× إزالة</button>':'<button class="pq-btn ghost sm" data-add="'+t._id+'" data-nm="'+esc(t.name||'')+'">'+(busyMap[t._id]?'إضافة رغم ذلك':'+ إضافة')+'</button>'))+'</div>'}).join('')+'</div><div style="display:flex;gap:8px;margin-top:10px"><button class="pq-btn sm" id="af-done">حفظ وإشعار الفنيين</button><button class="pq-btn ghost sm" id="af-no">إلغاء</button></div>';
 root.insertBefore(w,root.firstChild);
 e.techs=e.techs||[];e.techNames=e.techNames||{};var added=[],removed=[],removedEmails=[];
 w.querySelector('#af-no').onclick=function(){load().then(draw)};
 [].forEach.call(w.querySelectorAll('[data-add]'),function(b){b.onclick=function(){if(e.techs.indexOf(b.dataset.add)<0){e.techs.push(b.dataset.add);e.techNames[b.dataset.add]=b.dataset.nm;added.push(b.dataset.nm)}b.outerHTML='<button class="pq-btn rd sm" data-rm="'+b.dataset.add+'">× إزالة</button>';wireRm()}});
 function wireRm(){[].forEach.call(w.querySelectorAll('[data-rm]'),function(b){b.onclick=function(){e.techs=e.techs.filter(function(t){return t!==b.dataset.rm});removed.push(e.techNames[b.dataset.rm]||b.dataset.rm);removedEmails.push(b.dataset.rm);delete e.techNames[b.dataset.rm];b.outerHTML='<span class="pq-mut">أزيل — سيُحفظ عند الضغط على حفظ</span>'}})}
 wireRm();
 w.querySelector('#af-done').onclick=function(){save('عدّل فنيين الصبة '+e.disp+(added.length?' — أضاف: '+added.join('، '):'')+(removed.length?' — أزال: '+removed.join('، '):'')).then(function(){
  var chain=syncPourTechs(e,removedEmails);e.techs.forEach(function(t){if(added.length)chain=chain.then(function(){return PQ.notify(t,'assign','تم تكليفك: صبة '+e.disp+' — '+e.site+' ('+(e.time||'')+')',{ref:e.disp})})});return chain}).then(function(){load().then(draw)})}}
/* Assignment is only real when it reaches the pour and the technician: copy the entry's technicians to the pour record
   (pour.techs/techNames, keeping the pour's creator). Access is per pour: PQ.onPour and the security rules both check pour.techs,
   so the technician's user doc (sites) is NOT touched. Best effort: a failure here never blocks the schedule save. */
function syncPourTechs(e,removedEmails){var p=pours.filter(function(x){return x.disp===e.disp})[0];if(!p)return Promise.resolve();
 var cur=(p.techs||[]).slice();(e.techs||[]).forEach(function(t){if(cur.indexOf(t)<0)cur.push(t)});
 cur=cur.filter(function(t){return t===p.createdBy||(removedEmails||[]).indexOf(t)<0});
 var tn=Object.assign({},p.techNames);Object.keys(e.techNames||{}).forEach(function(k){tn[k]=e.techNames[k]});(removedEmails||[]).forEach(function(t){if(t!==p.createdBy)delete tn[t]});
 var chain=PQ.patchDoc(PQ.labPath()+'/pq_pours/'+p._id,{techs:cur,techNames:tn,updatedAt:Date.now()}).then(function(){p.techs=cur;p.techNames=tn},function(){});
 return chain}
PQui.boot('جدول توزيع العمل اليومي',function(m){me=m;load().then(function(){draw();PQ.poll(function(){return load().then(draw)},30000)})});
})();
