/* Sample lifecycle board + detail (approved mockups sample_p1-4):
   cast(تسجيل بالموقع) → shipped(في الشحن) → received(استلام المعمل) → curing(تحت المعالجة) → broken(تم الكسر).
   Every stage is recorded with who/when; curing conditions come from settings, never preset. */
(function(){
var root=document.getElementById('pq-root');
var me=null,sets=[],pours={},cur=null;
var STAGES=[['cast','تسجيل بالموقع'],['shipped','في الشحن'],['received','استلام المعمل'],['curing','تحت المعالجة'],['ready','جاهزة للكسر'],['broken','تم الكسر']];
function esc(s){return PQ.esc(s)}
function stageName(s){var x=STAGES.filter(function(y){return y[0]===s})[0];return x?x[1]:s}
function load(){return PQ.queryGroup('sets',null,500).then(function(ss){sets=ss;
 var ids={};ss.forEach(function(s){s._pid=s._path.split('/pq_pours/')[1].split('/')[0];ids[s._pid]=1});
 var chain=Promise.resolve();Object.keys(ids).slice(0,60).forEach(function(pid){chain=chain.then(function(){return PQ.getDoc(PQ.labPath()+'/pq_pours/'+pid).then(function(p){pours[pid]=p}).catch(function(){})})});
 return chain})}
function todayStr(){return PQ.today()}
function draw(){if(cur)return drawDetail();
 var byStage={};STAGES.forEach(function(s){byStage[s[0]]=0});sets.forEach(function(s){byStage[s.stage]=(byStage[s.stage]||0)+1});
 var late=sets.filter(function(s){return s.stage!=='broken'&&s.due&&s.due<todayStr()});
 var noCure=sets.filter(function(s){return s.stage==='received'});
 var soon=sets.filter(function(s){return s.stage!=='broken'&&s.due===PQ.addDays(todayStr(),1)});
 var h='<div class="pq-grid c3" style="grid-template-columns:repeat(3,1fr)">'+STAGES.map(function(st,i){return '<div class="pq-stat" style="border-top:4px solid '+['#64748b','#d97706','#2563eb','#16a34a','#dc2626','#334155'][i]+'"><div class="t">'+(i+1)+' '+st[1]+'</div><div class="n">'+(byStage[st[0]]||0)+'</div></div>'}).join('')+'</div>';
 if(PQ.can('registerSets'))h+='<div class="pq-card" id="pq-reg"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><b>تسجيل مكعبات جديدة على صبة</b><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="pq-btn ghost sm" id="pq-lbltoday" type="button">لابل عينات اليوم</button><button class="pq-btn sm" id="pq-regb" type="button">+ تسجيل مجموعة مكعبات</button></div></div><div id="pq-regf"></div></div>';
 h+='<div class="pq-grid rsp r21" style="align-items:start;margin-top:4px"><div class="pq-card"><h2>العينات</h2><div class="pq-tw"><table class="pq-tbl resp"><thead><tr><th>كود العينة</th><th>الصبة / الموقع</th><th>الخلاطة</th><th>العمر</th><th>الحالة</th><th>الخطوة القادمة</th><th>اللابل</th></tr></thead><tbody>';
 h+=sets.slice().sort(function(a,b){return(b.at||0)-(a.at||0)}).map(function(s){var p=pours[s._pid]||{};
  var next={cast:'شحن للمعمل',shipped:'استلام بالمعمل',received:'بدء المعالجة',curing:'كسر حسب العمر',ready:'كسر الآن',broken:'مكتمل'}[s.stage]||'';
  var chip={cast:'n',shipped:'o',received:'b',curing:'g',ready:'y',broken:'n'}[s.stage]||'n';
  var overdue=s.stage!=='broken'&&s.due&&s.due<todayStr();
  return '<tr data-sid="'+esc(s._path)+'" style="cursor:pointer"><td data-h="كود العينة"><b>'+esc(s.sampleCode||s._id)+'</b></td><td data-h="الصبة / الموقع">صبة '+esc(p.disp||'—')+' · '+esc(p.site||'')+'</td><td data-h="الخلاطة">'+esc(s.plate||s.truckNo||'')+'</td><td data-h="العمر">'+(s.age||'')+' يوم</td><td data-h="الحالة"><span class="pq-chip '+(overdue?'r':chip)+'">'+(overdue?'كسر متأخر':stageName(s.stage))+'</span></td><td data-h="الخطوة القادمة" class="pq-mut">'+next+'</td><td data-h="اللابل"><button class="pq-btn ghost sm" data-lbl="'+esc(s._path)+'" type="button" style="white-space:nowrap">طباعة اللابل</button></td></tr>'}).join('');
 h+='</tbody></table></div></div>';
 h+='<div><div class="pq-card"><h3>تنبهات</h3>';
 if(late.length)h+='<div class="pq-note red" style="margin-bottom:6px">كسر متأخر: '+late.length+' عينة</div>';
 if(noCure.length)h+='<div class="pq-note red" style="margin-bottom:6px">'+noCure.length+' عينات استُلمت ولم تبدأ معالجتها</div>';
 if(soon.length)h+='<div class="pq-note blue" style="margin-bottom:6px">كسر غدا: '+soon.length+' عينة</div>';
 if(!late.length&&!noCure.length&&!soon.length)h+='<p class="pq-mut">لا تنبهات.</p>';
 h+='</div><div class="pq-card"><h3>الربط</h3><p class="pq-mut">كل عينة مربوطة بـ: الصبة · الموقع · الخلاطة · الفني الذي أخذها · من استلمها ومتى · حوض أو غرفة المعالجة · من كسرها</p></div>';
 h+='<div class="pq-card"><h3>التنبيهات تصل للموبايل</h3><p class="pq-mut">موعد الكسر · تأخر الاستلام · تأخر بدء المعالجة</p></div></div></div>';
 root.innerHTML=h;
 var rb=document.getElementById('pq-regb');if(rb)rb.onclick=regForm;
 var lt=document.getElementById('pq-lbltoday');if(lt)lt.onclick=function(){PQLabel.printToday(sets,pours)};
 [].forEach.call(root.querySelectorAll('[data-lbl]'),function(b){b.onclick=function(ev){ev.stopPropagation();
  var s=sets.filter(function(x){return x._path===b.getAttribute('data-lbl')})[0];
  if(s)PQLabel.printOne(s,pours[s._pid])}});
 [].forEach.call(root.querySelectorAll('[data-sid]'),function(r){r.onclick=function(){cur=r.dataset.sid;drawDetail()}})}
function drawDetail(){var s=sets.filter(function(x){return x._path===cur})[0];if(!s){cur=null;return draw()}
 var p=pours[s._pid]||{};var hist=s.history||[];
 var h='<div class="pq-card" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><h2 style="margin:0">العينة: '+esc(s.sampleCode||s._id)+' · الاستلام وبدء المعالجة</h2><div style="display:flex;gap:6px"><button class="pq-btn ghost sm" id="pq-lbl" type="button">طباعة اللابل</button><button class="pq-btn ghost sm" id="pq-back">رجوع</button></div></div>';
 h+='<div class="pq-grid rsp r11" style="align-items:start">';
 h+='<div><div class="pq-card"><h3>سجل العينة</h3>'+hist.map(function(x,i){return '<div class="pq-stage '+(i===hist.length-1?'cur':'done')+'"><div><b>'+esc(stageName(x.stage)||x.stage)+'</b><div class="dt">'+esc(x.byName||x.by||'')+' · '+PQ.fmtDate(x.at)+' '+PQ.fmtTime(x.at)+(x.note?' · '+esc(x.note):'')+'</div></div></div>'}).join('')+'</div>';
 if(s.stage==='curing'||s.stage==='ready')h+='<div class="pq-card"><h3>متابعة المعالجة</h3><div id="pq-curelog"></div><div style="display:flex;gap:6px;margin-top:6px"><input id="pq-cnote" placeholder="قراءة / ملاحظة (من الإعدادات: '+esc((window.__st||{}).curing||'ظروف المعالجة')+')" class="pq-inp-sm"><button class="pq-btn sm" id="pq-cadd">تسجيل</button></div></div>';
 h+='</div><div>';
 if(s.stage==='cast'||s.stage==='shipped')h+='<div class="pq-card"><h3>الاستلام في المعمل</h3><div class="pq-f"><label>المستلم</label><input class="ro" readonly value="'+esc(me.name||me.email)+'"></div><div class="pq-f" style="margin-top:6px"><label>تاريخ ووقت الاستلام</label><input class="ro" readonly value="تلقائي عند الضغط"></div><div class="pq-f" style="margin-top:6px"><label>حالة العينة عند الاستلام</label><div id="pq-cond"><span class="pq-chip g" data-c="سليمة" style="cursor:pointer">✓ سليمة</span><span class="pq-chip y" data-c="بها عيب" style="cursor:pointer">بها عيب</span><span class="pq-chip r" data-c="مرفوضة" style="cursor:pointer">مرفوضة</span></div></div><div class="pq-f" style="margin-top:6px"><label>ملاحظات وصورة</label><input id="pq-rnote" placeholder="اكتب ملاحظة أو أرفق صورة"></div><button class="pq-btn block" id="pq-recv" style="margin-top:10px">تأكيد الاستلام</button></div>';
 if(s.stage==='received')h+='<div class="pq-card"><h3>بدء المعالجة</h3><div class="pq-f"><label>مكان المعالجة</label><div id="pq-place"><span class="pq-chip g" data-p="حوض 1" style="cursor:pointer">✓ حوض 1</span><span class="pq-chip n" data-p="حوض 2" style="cursor:pointer">حوض 2</span><span class="pq-chip n" data-p="غرفة" style="cursor:pointer">غرفة</span></div></div><div class="pq-f" style="margin-top:6px"><label>تاريخ ووقت البداية</label><input class="ro" readonly value="تلقائي، ويمكن تعديله"></div><div class="pq-f" style="margin-top:6px"><label>ظروف المعالجة المطلوبة</label><input class="ro" readonly value="'+esc((window.__st||{}).curing||'تُدخل من الإعدادات حسب الكود المختار')+'"></div><button class="pq-btn block" id="pq-cure" style="margin-top:10px">بدء المعالجة</button></div>';
 if(s.stage==='curing')h+='<div class="pq-card"><h3>جاهزة للكسر</h3><p class="pq-mut">موعد الكسر: '+esc(s.due||'—')+'</p><a class="pq-btn block" href="pq-break.html">فتح شاشة إدخال النتيجة</a></div>';
 h+='<div class="pq-card"><h3>معلومات</h3><div class="pq-kv"><span>الصبة</span><b>'+esc(p.disp||'—')+'</b><span>الموقع</span><b>'+esc(p.site||'—')+'</b><span>الخلاطة</span><b>'+esc(s.plate||s.truckNo||'—')+'</b><span>العمر</span><b>'+(s.age||'')+' يوم</b><span>موعد الكسر</span><b>'+esc(s.due||'—')+'</b><span>عدد المكعبات</span><b>'+(s.count||0)+'</b>'+(s.cubesTaken?'<span>مكعبات الموقع</span><b>'+esc(s.cubesTaken)+'</b>':'')+'</div></div>';
 h+='</div></div>';
 root.innerHTML=h;wireDetail(s,p)}

/* register a cube set on an existing pour (sampling technician). Ages come from settings; the code uses the pour code + the pour's own letter counter, like the pour sheet. */
function regForm(){var box=document.getElementById('pq-regf');if(!box)return;if(box.innerHTML){box.innerHTML='';return}
 PQ.listColl(PQ.labPath()+'/pq_pours',200).then(function(ps){ps.sort(function(a,b){return(b.createdAt||0)-(a.createdAt||0)});ps=ps.slice(0,40);
  var ages=(window.__st&&window.__st.ages&&window.__st.ages.length)?window.__st.ages:[3,7,28];
  box.innerHTML='<div class="pq-grid c3" style="margin-top:8px"><div class="pq-f"><label>الصبة</label><select id="rg-p">'+ps.map(function(p,i){return '<option value="'+esc(p._id)+'">'+esc(p.code||p.disp||'')+' · '+esc(p.site||'')+' · '+esc(p.date||'')+'</option>'}).join('')+'</select></div><div class="pq-f"><label>العمر (يوم)</label><select id="rg-a">'+ages.map(function(a){return '<option>'+a+'</option>'}).join('')+'</select></div><div class="pq-f"><label>عدد المكعبات</label><input id="rg-n" type="number" min="1" max="12" value="3"></div></div><div class="pq-f"><label>رقم الخلاطة (اختياري)</label><input id="rg-t" type="number" min="1" style="max-width:160px"></div><button class="pq-btn" id="rg-save" type="button" style="margin-top:8px">حفظ المجموعة</button>';
  document.getElementById('rg-save').onclick=function(){var pid=document.getElementById('rg-p').value,age=+document.getElementById('rg-a').value,n=+document.getElementById('rg-n').value,tn=document.getElementById('rg-t').value.trim();
   var pour=ps.filter(function(p){return p._id===pid})[0];if(!pour||!(n>0)||!(age>0))return alert('اختر الصبة والعمر وعدد المكعبات.');
   var base=PQ.labPath()+'/pq_pours/'+pid;this.disabled=true;
   var newCode='';
   PQ.incr(base+'/m/meta','setSeq',1).then(function(sn){var letter=String.fromCharCode(64+sn);var grp=pour.code||'';var baseC=grp||pour.disp;var codes=[];for(var i=0;i<n;i++)codes.push(baseC+' · '+age+'d-'+letter+(i+1));var sid='S'+('0000'+sn).slice(-4);
    newCode=(grp||('S-'+String(pour.disp||'').replace(/^[^-]+-/,'')))+' · '+age+'d-'+letter;
    return PQ.createDoc(base+'/sets',sid,{lab:PQ.lab(),sampleCode:(grp||('S-'+String(pour.disp||'').replace(/^[^-]+-/,'')))+' · '+age+'d-'+letter,group:grp,setNo:'C-'+('00'+sn).slice(-2),truckNo:tn?+tn:'',plate:'',age:age,count:n,cubeCodes:codes,due:PQ.addDays(pour.date||PQ.today(),age),stage:'cast',history:[{stage:'cast',at:Date.now(),by:me.email,byName:me.name||me.email}],by:me.email,at:Date.now()}).then(function(){var ch=Promise.resolve();codes.forEach(function(cd,ci){ch=ch.then(function(){return PQ.createDoc(base+'/sets/'+sid+'/cubes',String(ci+1),{code:cd,age:age,due:PQ.addDays(pour.date||PQ.today(),age),weight:'',a:'',b:'',h:'',loadKn:'',mpa:''})})});return ch}).then(function(){return PQ.audit('set-new',codes[0],'تسجيل مجموعة مكعبات '+codes[0]+' ('+n+')')})}).then(function(){return load()}).then(function(){draw();
    var nw=sets.filter(function(x){return x.sampleCode===newCode})[0];
    if(nw&&confirm('حُفظت المجموعة. تطبع لابل العينة دلوقتي؟'))PQLabel.printOne(nw,pours[nw._pid]||pour);
   }).catch(function(e){alert('تعذر الحفظ: '+e.message)})}}).catch(function(e){alert('تعذر تحميل الصبات.')})}
function wireDetail(s,p){var q=function(x){return root.querySelector(x)};
 q('#pq-back').onclick=function(){cur=null;draw()};
 var lb=q('#pq-lbl');if(lb)lb.onclick=function(){PQLabel.printOne(s,p)};
 var cond='سليمة';[].forEach.call(root.querySelectorAll('#pq-cond [data-c]'),function(c){c.onclick=function(){cond=c.dataset.c;[].forEach.call(root.querySelectorAll('#pq-cond [data-c]'),function(x){x.className='pq-chip n'});c.className='pq-chip '+(cond==='سليمة'?'g':cond==='مرفوضة'?'r':'y')}});
 var place='حوض 1';[].forEach.call(root.querySelectorAll('#pq-place [data-p]'),function(c){c.onclick=function(){place=c.dataset.p;[].forEach.call(root.querySelectorAll('#pq-place [data-p]'),function(x){x.className='pq-chip n'});c.className='pq-chip g'}});
 function setStage(btn,st,note){if(btn.disabled)return;btn.disabled=true;
  var hist=(s.history||[]).concat([{stage:st,at:Date.now(),by:me.email,byName:me.name||me.email,note:note||''}]);
  var rec={stage:st,history:hist};if(st==='curing')rec.curePlace=place;
  PQ.patchDoc(s._path,rec).then(function(saved){
   if(saved&&saved._offline){btn.disabled=false;alert('حُفظ التغيير على الجهاز وسيُرسل عند عودة الاتصال.');return}
   Object.assign(s,rec);drawDetail();return PQ.audit('sample-'+st,s.sampleCode,'العينة '+(s.sampleCode||s._id)+' → '+st);
  },function(e){btn.disabled=false;alert('فشل حفظ المرحلة: '+(e&&e.message||e))})}
 var rv=q('#pq-recv');if(rv)rv.onclick=function(){setStage(this,cond==='مرفوضة'?'rejected':'received',cond+((q('#pq-rnote')||{}).value?' — '+q('#pq-rnote').value:''))};
 var cu=q('#pq-cure');if(cu)cu.onclick=function(){setStage(this,'curing',place)};
 var ca=q('#pq-cadd');if(ca)ca.onclick=function(){var n=q('#pq-cnote').value.trim();if(!n)return;var log=s.cureLog||[];log.push({at:Date.now(),by:me.email,note:n});
  PQ.patchDoc(s._path,{cureLog:log}).then(function(){s.cureLog=log;drawCureLog(s);q('#pq-cnote').value=''})};
 if(s.stage==='curing'||s.stage==='ready')drawCureLog(s)}
function drawCureLog(s){var box=document.getElementById('pq-curelog');if(!box)return;
 box.innerHTML='<table class="pq-tbl"><thead><tr><th>التاريخ والوقت</th><th>المكان</th><th>الظروف (تدخل يدويا)</th><th>المسجل</th></tr></thead><tbody>'+((s.cureLog||[]).map(function(l){return '<tr><td>'+PQ.fmtDate(l.at)+' '+PQ.fmtTime(l.at)+'</td><td>—</td><td>'+esc(l.note)+'</td><td>'+esc((l.by||'').split('@')[0])+'</td></tr>'}).join('')||'<tr><td colspan="4" class="pq-mut">لا سجلات بعد.</td></tr>')+'</tbody></table>'}
PQui.boot('دورة حياة العينة: لوحة المعمل',function(m){me=m;PQ.settings().then(function(st){window.__st=st;return load()}).then(function(){draw();PQ.poll(function(){if(cur)return Promise.resolve();return load().then(draw)},30000)})});
})();
