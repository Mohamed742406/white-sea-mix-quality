/* لوحة متابعة خلاطات الخرسانة — ٣ ضغطات في الرحلة: خروج من المحطة · وصول الموقع · رجوع للمحطة.
   المراحل مشتقّة من الأزمنة المحفوظة على مستند العربية (leftAt · arr · retAt · fin):
   في المحطة ← في الطريق ← في الموقع (بتصب) ← راجعة ← في المحطة تاني.
   «راجعة» تتحول أوتوماتيك بعد وقت الصب المتوقع للموقع (أو بعد إنهاء الصب من ورقة الفني)،
   وضغطة «رجعت المحطة» تسجّل الوقت الحقيقي وتصححها.
   «متأخرة» = عدّى زمن الرحلة المتوقع للموقع ولسه ماوصلتش.
   زمن الرحلة وزمن الصب: حقلان في بيانات كل موقع، وافتراضي عام من إعدادات اللوحة. */
(function(){
var root=document.getElementById('pq-root');
var me=null,rows=[],sites=[],siteByName={},cfg={truckDefTravel:25,truckDefPour:30};
var openStage='all',siteF='all',openCard=null;
/* الصلاحيات الافتراضية لكل ضغطة (زي ما كانت معتمدة)؛ مدير المحطة ومدير الجودة يقدروا يأكدوا أي ضغطة. */
var DEF_STAGE={left:['dispatcher','operator'],arrived:['technician'],returned:['dispatcher','operator']};
var stageRoles=DEF_STAGE, stageSettingsReady=true;
var GRANTABLE=[['dispatcher','مشرف التوزيع'],['technician','فني الموقع'],['operator','مشغل الخلاطة']];
var STAGE_L={left:'تأكيد الخروج من المحطة',arrived:'تأكيد الوصول للموقع',returned:'تأكيد الرجوع للمحطة'};
var ACT_L={left:'خرجت من المحطة',arrived:'وصلت الموقع',returned:'رجعت المحطة'};
var ST={plant:['في المحطة','n'],way:['في الطريق','b'],site:['في الموقع — بتصب','o'],back:['راجعة','y'],done:['في المحطة تاني','g']};
var STAGES=['plant','way','site','back','done'];
var OPEN_TITLE={all:'كل الخلاطات',plant:'في المحطة (لم تخرج بعد)',way:'في الطريق',site:'في الموقع (بتصب)',back:'راجعة للمحطة',late:'متأخرة',done:'في المحطة تاني'};

function esc(s){return PQ.esc(s)}
function toMin(hhmm){if(!hhmm)return null;var m=/^(\d{1,2}):(\d{2})/.exec(String(hhmm));if(!m)return null;return (+m[1])*60+(+m[2])}
function nowMin(){var d=new Date();return d.getHours()*60+d.getMinutes()}
/* الفرق بالدقايق بين وقت مسجّل و«دلوقتي»، مع مراعاة منتصف الليل */
function sinceMin(hhmm){var t=toMin(hhmm);if(t===null)return null;var d=(nowMin()-t+1440)%1440;return d>720?0:d}

function siteFor(p){var key=String(p.site||'').trim();if(!key)return null;return siteByName[key]||null}
function siteTravel(p){var s=siteFor(p);var v=s&&+s.travelMin;return (v>0)?v:(+cfg.truckDefTravel||25)}
function sitePour(p){var s=siteFor(p);var v=s&&+s.pourMin;return (v>0)?v:(+cfg.truckDefPour||30)}

/* المرحلة مشتقّة من الأزمنة، مش من آخر ضغطة محفوظة */
function stageOf(t,p){
 if(t.retAt)return 'done';
 if(t.arr){
  if(t.fin)return 'back';
  var a=toMin(t.arr);
  if(a!==null&&nowMin()>=a+sitePour(p))return 'back';
  return 'site';
 }
 if(t.leftAt||t.state==='left'||t.state==='arrived'||t.state==='pouring'||t.state==='done')return 'way';
 return 'plant';
}
function lateBy(t,p){
 if(stageOf(t,p)!=='way')return 0;
 var e=sinceMin(t.leftAt),th=siteTravel(p);
 if(e===null||e<=th)return 0;
 return e-th;
}
function lastLog(t){var l=t.stateLog||[];return l.length?l[l.length-1]:null}
function grpOf(st){return st==='late'?'late':st}
function countIn(list,st){
 if(st==='all')return list.length;
 if(st==='late')return list.filter(function(r){return lateBy(r.t,r.pour)>0}).length;
 return list.filter(function(r){return stageOf(r.t,r.pour)===st}).length;
}
function pool(){return siteF==='all'?rows:rows.filter(function(r){return siteKey(r.pour)===siteF})}
function siteKey(p){var s=siteFor(p);return s?('s:'+s._id):('n:'+String(p.site||''))}
function siteName(p){var s=siteFor(p);if(s)return s.name||s.client||p.site||'';return String(p.site||'—')}
function siteShort(p){var n=siteName(p);return n.split(' — ')[0].split(' - ')[0]}

/* أعمدة اللوحة: كل موقع شغال النهارده (من الصبات المسجلة + سجل المواقع) */
function siteColumns(){
 var map={},order=[];
 rows.forEach(function(r){
  var k=siteKey(r.pour);
  if(!map[k]){map[k]={key:k,pour:r.pour,name:siteName(r.pour),short:siteShort(r.pour),travel:siteTravel(r.pour),pourMin:sitePour(r.pour),list:[]};order.push(k)}
  map[k].list.push(r);
 });
 return order.map(function(k){return map[k]}).sort(function(a,b){return String(a.name).localeCompare(String(b.name),'ar')});
}

function canAct(r,action){
 if(!me)return false;
 var rl=me.role;
 if(rl==='manager'||rl==='quality')return true;
 if(!stageSettingsReady||(stageRoles[action]||[]).indexOf(rl)<0)return false;
 if(rl==='technician'&&!PQ.onPour(r.pour))return false;
 return true;
}
function canHand(r){var st=stageOf(r.t,r.pour);if(st==='plant')return false;
 var rl=me&&me.role;if(rl==='manager'||rl==='quality')return true;
 return rl==='technician'&&PQ.onPour(r.pour)}

function toast(m){var d=document.createElement('div');d.style.cssText='position:fixed;bottom:18px;left:50%;transform:translateX(-50%);background:#0f172a;color:#fff;padding:9px 18px;border-radius:999px;font-size:13.5px;font-weight:700;z-index:99;box-shadow:0 4px 14px rgba(0,0,0,.25)';d.textContent=m;document.body.appendChild(d);setTimeout(function(){d.remove()},2600)}

function load(){
 var today=PQ.today();
 return Promise.all([
  PQ.listColl(PQ.labPath()+'/pq_pours',500).catch(function(){return[]}),
  PQ.listColl(PQ.labPath()+'/pq_sites',200).catch(function(){return[]})
 ]).then(function(res){
  var ps=res[0]||[];
  sites=res[1]||[];
  siteByName={};
  sites.forEach(function(s){if(s.name)siteByName[String(s.name).trim()]=s;if(s.client&&!siteByName[String(s.client).trim()])siteByName[String(s.client).trim()]=s});
  ps=ps.filter(function(p){return p.date===today||p.status==='open'});
  if(me.role==='technician')ps=ps.filter(function(p){return PQ.onPour(p)});
  return Promise.all(ps.map(function(p){return PQ.listColl(PQ.labPath()+'/pq_pours/'+p._id+'/trucks',1000).then(function(ts){return ts.map(function(t){return{pour:p,t:t}})},function(){return[]})})).then(function(rr){
   rows=[].concat.apply([],rr);
   rows.sort(function(a,b){
    var la=lateBy(a.t,a.pour),lb=lateBy(b.t,b.pour);if(la!==lb)return lb-la;
    var oa=STAGES.indexOf(stageOf(a.t,a.pour)),ob=STAGES.indexOf(stageOf(b.t,b.pour));if(oa!==ob)return oa-ob;
    return String(siteName(a.pour)).localeCompare(String(siteName(b.pour)),'ar');
   });
  });
 });
}

function rowCard(r){
 var t=r.t,p=r.pour,st=stageOf(t,p),info=ST[st],lb=lateBy(t,p),e=sinceMin(t.leftAt),key=p._id+'|'+t.no;
 var act=null;
 if(st==='plant'&&canAct(r,'left'))act='left';
 if(st==='way'&&canAct(r,'arrived'))act='arrived';
 if(st==='back'&&canAct(r,'returned'))act='returned';
 var h='<div class="pq-rowcard" style="margin-bottom:9px;'+(lb?'border:1.5px solid var(--pq-red);':'')+'">';
 h+='<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap"><b>خلاطة '+esc(t.plate||'')+' <span class="pq-chip n">#'+esc(t.no)+'</span></b><span style="display:flex;gap:4px;flex-wrap:wrap"><span class="pq-chip '+info[1]+'">'+info[0]+'</span>'+(lb?'<span class="pq-chip r">متأخرة +'+lb+' د</span>':'')+'</span></div>';
 h+='<div class="pq-mut" style="margin-top:3px"><b style="color:var(--pq-navy)">'+esc(siteName(p))+'</b> · '+esc(p.disp||p.pourId||p._id)+' · '+esc((p.f&&p.f.mix)||'')+' · <b>'+esc(t.qty||'')+' م³</b>'+(t.driver?' · السائق: '+esc(t.driver):'')+'</div>';
 var line='';
 if(st==='plant')line='متعيّنة على الصبة — لم تخرج من المحطة بعد';
 if(st==='way')line='خرجت '+esc(t.leftAt||'—')+' — في الطريق '+e+' دقيقة (زمن الرحلة المتوقع '+siteTravel(p)+' د)';
 if(st==='site')line='وصلت '+esc(t.arr||'—')+' — في الموقع '+sinceMin(t.arr)+' دقيقة (زمن الصب المتوقع '+sitePour(p)+' د)';
 if(st==='back')line='وصلت '+esc(t.arr||'—')+' — '+(t.fin?'انتهى الصب '+esc(t.fin):'عدّى زمن الصب المتوقع ('+sitePour(p)+' د)')+' وبقت «راجعة»';
 if(st==='done')line='وصلت '+esc(t.arr||'—')+' · رجعت المحطة '+esc(t.retAt||'—');
 h+='<div style="font-size:12.5px;margin-top:3px;color:'+(lb?'var(--pq-red)':'var(--pq-mut)')+'">'+line+'</div>';
 h+='<div style="display:flex;gap:6px;margin-top:7px;flex-wrap:wrap">'
  +(act?'<button class="pq-btn '+(act==='left'?'or':act==='arrived'?'gr':'')+' sm" data-act="'+key+'" data-a="'+act+'">'+ACT_L[act]+'</button>':'')
  +'<button class="pq-btn ghost sm" data-tl="'+key+'">'+(openCard===key?'إخفاء المراحل':'المراحل والأزمنة')+'</button>'
  +(canHand(r)?'<button class="pq-btn '+(t.ticket?'gr':'')+' sm" data-tk="'+key+'">'+(t.ticket?'التذكرة سُلّمت ✓':'تسليم التذكرة')+'</button>':'')
  +'<a class="pq-btn ghost sm" href="pq-pour.html?id='+encodeURIComponent(p._id)+'" style="text-decoration:none">فتح الصبة</a></div>';
 if(t.ticket)h+='<div class="pq-mut" style="margin-top:4px;font-size:12px">التذكرة سُلّمت لـ<b>'+(t.ticket.to==='lab'?'المختبر المحايد':'العميل')+'</b>'+(t.ticket.name?' ('+esc(t.ticket.name)+')':'')+' — '+esc(t.ticket.at||'')+(t.ticket.byName?' · '+esc(t.ticket.byName):'')+'</div>';
 if(openCard===key)h+=timeline(t);
 return h+'</div>';
}

function timeline(t){var l=(t.stateLog||[]).slice();
 if(!l.length)return '<div class="pq-mut" style="margin-top:8px">لا توجد مراحل مسجلة من اللوحة بعد.</div>';
 return '<div style="margin-top:8px;border-top:1px dashed #cbd5e1;padding-top:7px">'+l.map(function(x,i){
  var nm=x.s==='left'?'خرجت من المحطة':x.s==='arrived'?'وصلت الموقع':x.s==='returned'?'رجعت المحطة':x.s==='pouring'?'بدأ الصب':x.s==='done'?'انتهى الصب':x.s==='loaded'?'تحميل':'—';
  return '<div style="display:flex;gap:8px;align-items:center;font-size:13px;margin:3px 0"><span style="width:9px;height:9px;border-radius:50%;background:'+(i===l.length-1?'var(--pq-navy)':'#94a3b8')+';flex:none"></span><b style="min-width:110px">'+esc(nm)+'</b><span>'+esc(x.at||'')+'</span><span class="pq-mut">'+esc(x.byName||x.by||'')+'</span></div>'}).join('')+'</div>'}

function seg(log,a,b){var ta=null,tb=null;(log||[]).forEach(function(x){if(x.s===a&&ta===null)ta=x.ts;if(x.s===b&&tb===null)tb=x.ts});return(ta&&tb)?Math.round((tb-ta)/60000):null}
function summary(){
 var done=rows.filter(function(r){var t=r.t;return t.leftAt&&t.arr&&t.retAt});
 if(!done.length)return '';
 var trs=done.map(function(r){var t=r.t,l=t.stateLog||[];
  return{p:r.pour,t:t,tr:(toMin(t.arr)!==null&&toMin(t.leftAt)!==null)?((toMin(t.arr)-toMin(t.leftAt)+1440)%1440):seg(l,'left','arrived'),
   wt:(t.fin&&toMin(t.fin)!==null)?((toMin(t.fin)-toMin(t.arr)+1440)%1440):seg(l,'arrived','pouring'),
   rt:(toMin(t.retAt)!==null&&toMin(t.fin||t.arr)!==null)?((toMin(t.retAt)-toMin(t.fin||t.arr)+1440)%1440):seg(l,'done','returned')}});
 function avg(k){var v=trs.map(function(x){return x[k]}).filter(function(x){return x!==null&&x>=0});return v.length?Math.round(v.reduce(function(a,b){return a+b},0)/v.length):null}
 function cell(v){return v===null||v===undefined?'—':v}
 var h='<div class="pq-card" style="margin-top:12px"><h2>ملخص زمن الرحلة (اليوم)</h2><div class="pq-tw"><table class="pq-tbl resp"><thead><tr><th>الصبة / الخلاطة</th><th>الانتقال (د)</th><th>الصب (د)</th><th>العودة (د)</th></tr></thead><tbody>';
 h+=trs.map(function(x){return '<tr><td><b>'+esc(x.p.disp||'')+'</b> · خلاطة '+esc(x.t.plate||x.t.no)+'</td><td data-h="الانتقال (د)">'+cell(x.tr)+'</td><td data-h="الصب (د)">'+cell(x.wt)+'</td><td data-h="العودة (د)">'+cell(x.rt)+'</td></tr>'}).join('');
 h+='<tr style="font-weight:800"><td>المتوسط</td><td data-h="الانتقال (د)">'+cell(avg('tr'))+'</td><td data-h="الصب (د)">'+cell(avg('wt'))+'</td><td data-h="العودة (د)">'+cell(avg('rt'))+'</td></tr>';
 return h+'</tbody></table></div><div class="pq-mut" style="margin-top:5px">الأزمنة بالدقائق من الأزمنة المسجلة: خرجت ← وصلت = الانتقال، وصلت ← انتهى الصب = الصب، انتهى ← رجعت = العودة.</div></div>'}

function settingsCard(){
 if(!me||me.role!=='manager'||!stageSettingsReady)return '';
 var stages='<div class="pq-tw"><table class="pq-tbl"><thead><tr><th>الضغطة</th>'+GRANTABLE.map(function(g){return '<th>'+g[1]+'</th>'}).join('')+'</tr></thead><tbody>'
  +['left','arrived','returned'].map(function(ns){return '<tr><td><b>'+STAGE_L[ns]+'</b></td>'+GRANTABLE.map(function(g){return '<td><input type="checkbox" data-stg="'+ns+'" value="'+g[0]+'"'+((stageRoles[ns]||[]).indexOf(g[0])>=0?' checked':'')+'></td>'}).join('')+'</tr>'}).join('')
  +'</tbody></table></div>';
 return '<div class="pq-card" style="margin-top:12px"><h2>إعدادات لوحة متابعة خلاطات الخرسانة</h2>'
 +'<h3 style="margin-top:4px">صلاحيات كل ضغطة</h3>'+stages
 +'<div class="pq-mut" style="margin:5px 0">مدير المحطة ومدير الجودة يقدروا يأكدوا أي ضغطة. الفني يؤكد «وصلت الموقع» لمواقعه المسندة فقط.</div>'
 +'<h3>الأزمنة الافتراضية (دقيقة)</h3><div class="pq-grid c2">'
 +'<div class="pq-f"><label>زمن الرحلة المتوقع (افتراضي لكل موقع)</label><input id="tk-tr" type="number" min="1" value="'+esc(cfg.truckDefTravel||25)+'"></div>'
 +'<div class="pq-f"><label>زمن الصب المتوقع (افتراضي لكل موقع)</label><input id="tk-pr" type="number" min="1" value="'+esc(cfg.truckDefPour||30)+'"></div></div>'
 +'<div class="pq-mut" style="margin:4px 0 8px">القيم اللي بتتحط في بيانات كل موقع بتغلب الافتراضي. منها بيتحسب «متأخرة» و«راجعة».</div>'
 +'<button class="pq-btn sm" id="tk-save">حفظ الإعدادات</button></div>'}

function kpi(k,cls,n,label,hint){
 return '<button type="button" class="tkk '+(cls||'')+(openStage===k?' on':'')+'" data-k="'+k+'">'
  +'<span class="tkk-tick">✓</span><span class="tkk-n">'+n+'</span><span class="tkk-t">'+label+'</span><span class="tkk-h">'+hint+'</span></button>';
}

function siteTableHTML(cols){
 var h='<div class="pq-card tkk-desk"><h2>خلاطات بالمواقع <span style="font-weight:700;font-size:12px;color:#6b7280">('+cols.length+' موقع شغال)</span></h2><div class="pq-tw"><table class="pq-tbl tkk-sites"><thead><tr><th>الموقع</th><th>الرحلة (د)</th><th>الصب (د)</th><th>في المحطة</th><th>في الطريق</th><th>في الموقع</th><th>راجعة</th><th style="color:#b91c1c">متأخرة (من الطريق)</th><th>في المحطة تاني</th><th>الإجمالي</th></tr></thead><tbody>';
 cols.forEach(function(c){
  var late=countIn(c.list,'late');
  h+='<tr data-site="'+esc(c.key)+'" class="'+(siteF===c.key?'on':'')+'"><td><b>'+esc(c.name)+'</b></td><td>'+c.travel+'</td><td>'+c.pourMin+'</td><td>'+countIn(c.list,'plant')+'</td><td>'+countIn(c.list,'way')+'</td><td>'+countIn(c.list,'site')+'</td><td>'+countIn(c.list,'back')+'</td><td'+(late?' style="color:#dc2626;font-weight:800"':'')+'>'+late+'</td><td>'+countIn(c.list,'done')+'</td><td class="tkk-tot">'+c.list.length+'</td></tr>';
 });
 var t={plant:0,way:0,site:0,back:0,late:0,done:0};
 cols.forEach(function(c){STAGES.forEach(function(s){t[s]+=countIn(c.list,s)});t.late+=countIn(c.list,'late')});
 h+='<tr class="tkk-totrow"><td>الإجمالي</td><td>—</td><td>—</td><td>'+t.plant+'</td><td>'+t.way+'</td><td>'+t.site+'</td><td>'+t.back+'</td><td style="color:#dc2626">'+t.late+'</td><td>'+t.done+'</td><td class="tkk-tot">'+rows.length+'</td></tr>';
 h+='</tbody></table></div><div class="pq-mut" style="margin-top:6px;font-size:12px">اضغط على أي موقع في الجدول تفلتر اللوحة كلها عليه. زمن الرحلة وزمن الصب في بيانات كل موقع — منهم بيتحسب «متأخرة» و«راجعة». «متأخرة» جزء من «في الطريق»، مش مرحلة لوحدها.</div></div>';
 return h;
}
function siteCardsHTML(cols){
 var h='<div class="tkk-mob" style="margin-bottom:12px"><div class="pq-card" style="margin-bottom:8px;padding:12px 13px"><h2 style="margin:0">خلاطات بالمواقع <span style="font-weight:700;font-size:11.5px;color:#6b7280">('+cols.length+' موقع)</span></h2></div>';
 cols.forEach(function(c){
  var late=countIn(c.list,'late');
  h+='<div class="tkk-site '+(siteF===c.key?'on':'')+'" data-site="'+esc(c.key)+'">'
   +'<div class="tkk-site-h"><span>'+esc(c.name)+'</span><span class="pq-chip n">'+c.list.length+' خلاطة</span></div>'
   +'<div class="tkk-site-c"><span class="pq-chip o">في الموقع '+countIn(c.list,'site')+'</span><span class="pq-chip b">في الطريق '+countIn(c.list,'way')+'</span><span class="pq-chip n">في المحطة '+countIn(c.list,'plant')+'</span><span class="pq-chip y">راجعة '+countIn(c.list,'back')+'</span>'+(late?'<span class="pq-chip r">متأخرة '+late+'</span>':'')+'<span class="pq-chip g">في المحطة تاني '+countIn(c.list,'done')+'</span></div>'
   +'<div class="pq-mut" style="font-size:11px;margin-top:4px">الرحلة المتوقعة '+c.travel+' د · الصب المتوقع '+c.pourMin+' د</div></div>';
 });
 h+='<div class="pq-mut" style="font-size:11.5px">اضغط على الموقع تفلتر عليه.</div></div>';
 return h;
}

function draw(){
 var list=pool(),cols=siteColumns();
 var h='';
 h+='<div class="tkk-kpis">'
  +kpi('all','tkk-total',countIn(list,'all'),'إجمالي خلاطات اليوم','الإجمالي — اضغط للعرض')
  +kpi('plant','',countIn(list,'plant'),'في المحطة','متعيّنة ولم تخرج')
  +kpi('way','',countIn(list,'way'),'في الطريق','خرجت ولم تصل')
  +kpi('site','',countIn(list,'site'),'في الموقع','بتصب — اضغط تعرف فين')
  +kpi('back','',countIn(list,'back'),'راجعة','محسوبة من زمن الصب')
  +kpi('late','tkk-red',countIn(list,'late'),'متأخرة','عدّت زمن الرحلة — من اللي في الطريق')
  +kpi('done','tkk-done',countIn(list,'done'),'في المحطة تاني','خلصت ورجعت')
  +'</div>';
 if(!rows.length){h+='<div class="pq-note">لا توجد خلاطات على صبات النهارده. سجّل صبة وأضف عربياتها من «تسجيل صبة».</div>';root.innerHTML=h;return}
 h+=siteTableHTML(cols)+siteCardsHTML(cols);
 h+='<div class="tkk-chips"><button type="button" class="tkk-chip '+(siteF==='all'?'on':'')+'" data-site="all">كل المواقع <b>('+rows.length+')</b></button>';
 cols.forEach(function(c){h+='<button type="button" class="tkk-chip '+(siteF===c.key?'on':'')+'" data-site="'+esc(c.key)+'">'+esc(c.short)+' <b>('+c.list.length+')</b></button>'});
 h+='</div>';
 var sel=list.filter(function(r){
  if(openStage==='all')return true;
  if(openStage==='late')return lateBy(r.t,r.pour)>0;
  return stageOf(r.t,r.pour)===openStage;
 });
 h+='<div class="pq-card"><h2>'+OPEN_TITLE[openStage]+' — '+sel.length+' خلاطة <span style="font-weight:700;font-size:12px;color:#6b7280">· '+(siteF==='all'?'كل المواقع':esc(siteName(sel[0]?sel[0].pour:{})))+'</span></h2>';
 h+= sel.length?sel.map(rowCard).join(''):'<div class="pq-note">لا توجد خلاطات في هذه الحالة.</div>';
 h+='<div class="pq-mut" style="margin-top:6px;font-size:12px">ضغطة واحدة لكل عربية في كل مرحلة: خروج من المحطة ← وصول الموقع ← رجوع للمحطة. «راجعة» بتتحول أوتوماتيك بعد وقت الصب المتوقع، والضغطة بتسجل الوقت الحقيقي.</div></div>';
 if(PQ.can('tripSummary'))h+=summary();
 if(!stageSettingsReady)h+='<div class="pq-note">تعذّر تحميل إعدادات اللوحة. أعد تحميل الصفحة.</div>';
 h+=settingsCard();
 h+='<div class="pq-note" style="margin-top:10px">اللوحة تُحدَّث تلقائيا كل 15 ثانية. كل ضغطة تُسجَّل باسم من ضغطها ووقتها، وتنعكس على ورقة الفني والصبات المباشرة.</div>';
 root.innerHTML=h;
 bind();
}

function bind(){
 [].forEach.call(root.querySelectorAll('[data-k]'),function(b){b.onclick=function(){openStage=(openStage===b.dataset.k?'all':b.dataset.k);draw()}});
 [].forEach.call(root.querySelectorAll('[data-site]'),function(b){b.onclick=function(){var v=b.dataset.site;siteF=(siteF===v?'all':v);draw()}});
 [].forEach.call(root.querySelectorAll('[data-tl]'),function(b){b.onclick=function(){openCard=openCard===b.dataset.tl?null:b.dataset.tl;draw()}});
 [].forEach.call(root.querySelectorAll('[data-act]'),function(b){b.onclick=function(){act(b.dataset.act,b.dataset.a)}});
 [].forEach.call(root.querySelectorAll('[data-tk]'),function(b){b.onclick=function(){hand(b.dataset.tk)}});
 var sv=root.querySelector('#tk-save');
 if(sv)sv.onclick=function(){
  var sr={};['left','arrived','returned'].forEach(function(ns){sr[ns]=[].map.call(root.querySelectorAll('[data-stg="'+ns+'"]:checked'),function(c){return c.value})});
  var o={truckDefTravel:+root.querySelector('#tk-tr').value||25,truckDefPour:+root.querySelector('#tk-pr').value||30,truckStageRoles:sr};
  PQ.saveSettings(o).then(function(){return PQ.audit('truck-settings','','تعديل إعدادات لوحة متابعة خلاطات الخرسانة')}).then(function(){cfg=Object.assign({},cfg,o);stageRoles=sr;toast('حُفظت إعدادات اللوحة');draw()},function(e){alert('فشل الحفظ: '+(e&&e.message||e))})};
}

var acting={};
function act(key,action){
 if(acting[key])return;
 var r=rows.filter(function(x){return x.pour._id+'|'+x.t.no===key})[0];if(!r)return;
 if(!canAct(r,action))return;
 if(!navigator.onLine){toast('لا يوجد اتصال بالإنترنت — حاول مرة أخرى عند عودة الشبكة');return}
 var t=r.t,p=r.pour,now=Date.now(),at=PQ.fmtTime(now);
 acting[key]=true;
 var rec={state:action==='left'?'left':action==='arrived'?'arrived':'returned',
  stateLog:(t.stateLog||[]).concat([{s:action==='left'?'left':action==='arrived'?'arrived':'returned',ts:now,at:at,by:PQ.email(),byName:(me&&me.name)||PQ.email()}])};
 if(action==='left')rec.leftAt=at;
 if(action==='arrived')rec.arr=at;
 if(action==='returned')rec.retAt=at;
 PQ.patchDoc(PQ.labPath()+'/pq_pours/'+p._id+'/trucks/'+t.no,rec)
  .then(function(){return PQ.audit('truck-'+action,p._id+'/'+t.no,ACT_L[action]+' — خلاطة '+(t.plate||t.no)+' ('+(p.disp||p._id)+')')})
  .then(function(){Object.assign(t,rec);toast('سُجّل: '+ACT_L[action]+' '+at);return load()})
  .then(function(){draw()},function(e){alert('فشل التسجيل: '+(e&&e.message||e))})
  .then(function(){delete acting[key]});
}

function hand(key){
 var r=rows.filter(function(x){return x.pour._id+'|'+x.t.no===key})[0];if(!r)return;
 var t=r.t,p=r.pour;
 var w=document.createElement('div');w.className='pq-card';w.style.border='2px solid var(--pq-navy)';
 var now=PQ.fmtTime(Date.now());
 w.innerHTML='<h3>تسليم تذكرة التحميل — خلاطة '+esc(t.plate||t.no)+' ('+esc(p.disp||p._id)+')</h3><div class="pq-grid c3"><div class="pq-f"><label>سُلّمت لـ</label><select id="hd-to"><option value="client">العميل</option><option value="lab">المختبر المحايد</option></select></div><div class="pq-f"><label>اسم المستلم</label><input id="hd-name" value="'+esc(t.ticket&&t.ticket.name||'')+'"></div><div class="pq-f"><label>الوقت</label><input id="hd-at" value="'+esc(t.ticket&&t.ticket.at||now)+'"></div></div><div style="display:flex;gap:8px;margin-top:10px"><button class="pq-btn gr sm" id="hd-ok">تسجيل التسليم</button><button class="pq-btn ghost sm" id="hd-no">إلغاء</button></div><div class="pq-mut" style="margin-top:6px">فني الموقع يسلّم ورقة التحميل للعميل أو للمختبر المحايد بعد الوصول. التسليم يُسجَّل هنا ويظهر في تقرير الصبة.</div>';
 root.insertBefore(w,root.firstChild);w.scrollIntoView({behavior:'smooth'});
 w.querySelector('#hd-no').onclick=function(){w.remove()};
 w.querySelector('#hd-ok').onclick=function(){
  var rec={ticket:{to:w.querySelector('#hd-to').value,name:w.querySelector('#hd-name').value.trim(),at:w.querySelector('#hd-at').value.trim(),by:PQ.email(),byName:(me&&me.name)||PQ.email()}};
  PQ.patchDoc(PQ.labPath()+'/pq_pours/'+p._id+'/trucks/'+t.no,rec)
   .then(function(){return PQ.audit('ticket-hand',p._id+'/'+t.no,'تسليم تذكرة التحميل ('+(rec.ticket.to==='lab'?'مختبر محايد':'عميل')+') — خلاطة '+(t.plate||t.no))})
   .then(function(){toast('سُجّل تسليم التذكرة');return load()})
   .then(draw,function(e){alert('فشل التسجيل: '+(e&&e.message||e))})};
}

/* ستايل اللوحة (القرص والكروت) — جوه الملف عشان مفيش تعديل على pq.css */
function style(){
 if(document.getElementById('tkk-css'))return;
 var s=document.createElement('style');s.id='tkk-css';
 s.textContent=[
 '.tkk-kpis{display:grid;grid-template-columns:repeat(7,1fr);gap:8px;margin-bottom:12px}',
 '.tkk{background:#fff;border:1px solid var(--pq-line);border-radius:14px;padding:11px 5px 9px;text-align:center;cursor:pointer;position:relative;box-shadow:0 1px 4px rgba(15,23,42,.06);font-family:inherit;transition:.12s}',
 '.tkk:hover{border-color:var(--pq-navy);box-shadow:0 3px 10px rgba(30,58,95,.14)}',
 '.tkk.on{border:2px solid var(--pq-navy);background:#f3f7ff;padding:10px 4px 8px}',
 '.tkk-n{display:block;font-size:25px;font-weight:800;color:var(--pq-navy);line-height:1.1}',
 '.tkk-red .tkk-n{color:var(--pq-red)}',
 '.tkk-t{display:block;font-size:11px;font-weight:700;color:#334155;margin-top:3px}',
 '.tkk-h{display:block;font-size:9.5px;color:#94a3b8;margin-top:4px;line-height:1.4}',
 '.tkk.on .tkk-h{color:var(--pq-navy);font-weight:800}',
 '.tkk-tick{position:absolute;top:5px;inset-inline-start:6px;font-size:10px;color:var(--pq-navy);font-weight:800;display:none}',
 '.tkk.on .tkk-tick{display:block}',
 '.tkk-chips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}',
 '.tkk-chip{border:1px solid #cbd5e1;background:#fff;border-radius:999px;padding:6px 13px;font-size:12.5px;font-weight:700;cursor:pointer;font-family:inherit;color:#334155}',
 '.tkk-chip.on{background:var(--pq-navy);border-color:var(--pq-navy);color:#fff}',
 '.tkk-sites th,.tkk-sites td{text-align:center}',
 '.tkk-sites th:first-child,.tkk-sites td:first-child{text-align:start}',
 '.tkk-sites tbody tr{cursor:pointer}',
 '.tkk-sites tbody tr.on td{background:#e3edff!important;font-weight:800}',
 '.tkk-sites td.tkk-tot{background:#f1f5f9;font-weight:800}',
 '.tkk-sites tr.tkk-totrow td{background:#f1f5f9;font-weight:800}',
 '.tkk-mob{display:none}',
 '.tkk-site{background:#fff;border:1px solid var(--pq-line);border-radius:12px;padding:10px 12px;margin-bottom:8px;cursor:pointer;box-shadow:0 1px 4px rgba(15,23,42,.05)}',
 '.tkk-site.on{border:2px solid var(--pq-navy);background:#f3f7ff;padding:9px 11px}',
 '.tkk-site-h{display:flex;justify-content:space-between;align-items:center;gap:8px;font-weight:800;font-size:13.5px}',
 '.tkk-site-c{font-size:12px;color:#475569;margin-top:4px;line-height:1.9}',
 '@media(max-width:820px){.tkk-kpis{grid-template-columns:repeat(2,1fr)}.tkk-n{font-size:24px}.tkk-total,.tkk-red,.tkk-done{grid-column:1 / -1}.tkk-desk{display:none}.tkk-mob{display:block}}'
 ].join('');
 document.head.appendChild(s);
}

PQui.boot('لوحة متابعة خلاطات الخرسانة',function(m){
 me=m;style();
 function ready(){load().then(function(){draw();PQ.poll(function(){return load().then(draw)},15000,false)},function(e){
  root.innerHTML='<div class="pq-card"><h2>تعذّر تحميل لوحة الخلاطات</h2><p>'+esc(e&&e.message||e)+'</p><button class="pq-btn" type="button" id="tk-retry">إعادة المحاولة</button></div>';
  var b=root.querySelector('#tk-retry');if(b)b.onclick=function(){location.reload()}})}
 PQ.settings().then(function(s){
  if(s){
   if(s.truckDefTravel)cfg.truckDefTravel=+s.truckDefTravel;
   else if(s.stgTravelMin)cfg.truckDefTravel=+s.stgTravelMin;
   if(s.truckDefPour)cfg.truckDefPour=+s.truckDefPour;
   else if(s.stgPourMin)cfg.truckDefPour=+s.stgPourMin;
   if(s.truckStageRoles)stageRoles=Object.assign({},DEF_STAGE,s.truckStageRoles);
  }
  ready();
 },function(){stageSettingsReady=false;ready()});
});
})();
