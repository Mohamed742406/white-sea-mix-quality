/* Station phase 6: combined reports (period daily/monthly, manager summary, per-client). Read-only over the station data; every number comes from the user's own records. */
(function(){
var D=CCSt.load(),E=CCSt.esc;
function $(i){return document.getElementById(i)}
function num(v){var n=parseFloat(String(v==null?'':v).replace(/[٠-٩]/g,function(c){return c.charCodeAt(0)-1632}).replace(',','.'));return isFinite(n)?n:NaN}
function n0(v){var n=num(v);return isNaN(n)?0:n}
function r2(x){return Math.round(x*100)/100}
function r3(x){return Math.round(x*1000)/1000}
function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function qtyOf(r){var q=num(r.qty);if(!isNaN(q))return q;var t=num(r.trips),v=num(r.vol);return(!isNaN(t)&&!isNaN(v))?t*v:0}
function gOf(id){return D.grades.filter(function(x){return x.id===id})[0]}
function gName(id){var g=gOf(id);return g?(g.code||'(بدون كود)'):''}
function mName(m){return m.name||'(بدون اسم)'}
function inR(d){var a=$('f-a').value,b=$('f-b').value;return(!a||(d&&d>=a))&&(!b||(d&&d<=b))}
function setting(k){var v=num((D.settings||{})[k]);if(!isNaN(v))return v;var w=num(((D.cost||{}).demoSet||{})[k]);return isNaN(w)?NaN:w}
function extra(){var v=num(D.cost.extra);if(!isNaN(v))return v;var w=num(D.cost.demoExtra);return isNaN(w)?0:w}
function TYPE(){return $('rt-m').classList.contains('on')?'m':$('rt-c').classList.contains('on')?'c':'p'}
/* deliveries actually counted (cancelled excluded) within the period */
function delivs(){return D.deliveries.filter(function(r){return r.status!=='ملغي'&&inR(r.date)})}
function cancelledCount(){return D.deliveries.filter(function(r){return r.status==='ملغي'&&inR(r.date)}).length}
function prod(){var byG={},byD={},cnt={};
 delivs().forEach(function(r){var q=qtyOf(r),g=r.grade||'',d=r.date||'';byG[g]=(byG[g]||0)+q;byD[d]=(byD[d]||0)+q;cnt[d]=(cnt[d]||0)+1});
 D.production.forEach(function(r){if(!inR(r.date))return;var q=qtyOf(r),g=r.grade||'',d=r.date||'';byG[g]=(byG[g]||0)+q;byD[d]=(byD[d]||0)+q});
 return {g:byG,d:byD,cnt:cnt}}
function wasteFig(){var W=D.waste.filter(function(r){return inR(r.date)});var t=0,byD={},byG={};
 W.forEach(function(r){var q=n0(r.qty);t+=q;byD[r.date||'']=(byD[r.date||'']||0)+q;byG[r.grade||'']=(byG[r.grade||'']||0)+q});
 return {W:W,t:t,d:byD,g:byG}}
/* consumption per material within the period, honoring per-day rate overrides */
function consumption(){var S={};
 delivs().concat(D.production.filter(function(r){return inR(r.date)})).forEach(function(r){var k=(r.date||'')+'|'+(r.grade||'');var s=S[k]=S[k]||{date:r.date||'',grade:r.grade||'',q:0};s.q+=qtyOf(r)});
 var out={};D.materials.forEach(function(m){out[m.id]=0});
 Object.keys(S).forEach(function(k){var s=S[k];if(!s.q)return;
  D.materials.forEach(function(m){var o=(D.over[k]||{})[m.id];var v=(o!==undefined&&o!=='')?num(o):num(((gOf(s.grade)||{}).rates||{})[m.id]);if(isNaN(v))return;out[m.id]+=s.q*v})});
 return out}
function inwardFig(){var o={};D.materials.forEach(function(m){o[m.id]=0});
 D.inward.forEach(function(r){if(r.mat&&inR(r.date))o[r.mat]=(o[r.mat]||0)+n0(r.qty)});return o}
/* balance status per material using the full history up to today (same formula as the balance page) */
function balances(){var S={};
 D.deliveries.forEach(function(r){if(r.status==='ملغي')return;var k=(r.date||'')+'|'+(r.grade||'');var s=S[k]=S[k]||{date:r.date||'',grade:r.grade||'',q:0};s.q+=qtyOf(r)});
 D.production.forEach(function(r){var k=(r.date||'')+'|'+(r.grade||'');var s=S[k]=S[k]||{date:r.date||'',grade:r.grade||'',q:0};s.q+=qtyOf(r)});
 var end=today();
 return D.materials.map(function(m){var open=n0(m.open),inw=0,adj=0,con=0;
  D.inward.forEach(function(r){if(r.mat===m.id&&r.date&&r.date<=end)inw+=n0(r.qty)});
  D.adj.forEach(function(r){if(r.mat===m.id&&r.date&&r.date<=end)adj+=n0(r.qty)});
  Object.keys(S).forEach(function(k){var s=S[k];if(!s.q||!s.date||s.date>end)return;var o=(D.over[k]||{})[m.id];var v=(o!==undefined&&o!=='')?num(o):num(((gOf(s.grade)||{}).rates||{})[m.id]);if(isNaN(v))return;con+=s.q*v});
  var bal=open+inw+adj-con,lim=num(m.alert),st='ok';if(bal<0)st='neg';else if(!isNaN(lim)&&bal<=lim)st='low';
  return {m:m,bal:bal,lim:lim,st:st}})}
function gCost(g){var t=0,miss=[],any=false;
 D.materials.forEach(function(m){var rate=num((g.rates||{})[m.id]);if(isNaN(rate)||rate===0)return;any=true;var p=num((D.cost.prices||{})[m.id]);if(isNaN(p))miss.push(mName(m));else t+=rate*p});
 return {v:(any&&!miss.length)?t+extra():null,any:any}}
function clients(){try{var a=JSON.parse(CCk.g('cc-clients')||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}}
function clientNames(){var names={};
 clients().forEach(function(c){if(c.name)names[c.name]=1});
 D.deliveries.forEach(function(r){if(r.cn)names[r.cn]=1});
 return Object.keys(names).sort()}
function hasDemoData(){return D.materials.concat(D.grades,D.inward,D.deliveries,D.production,D.adj,D.waste).some(function(x){return x.demo})}
/* ---------- models ---------- */
function modelPeriod(){var P=prod(),W=wasteFig(),pt=0;Object.keys(P.g).forEach(function(k){pt+=P.g[k]});
 var days=Object.keys(P.d).filter(function(d){return d}).sort();
 var daily=days.map(function(d){return {d:d,q:P.d[d],n:P.cnt[d]||0,w:W.d[d]||0}});
 var mo={};daily.forEach(function(r){var k=r.d.slice(0,7);var s=mo[k]=mo[k]||{q:0,w:0};s.q+=r.q;s.w+=r.w});
 var monthly=Object.keys(mo).sort().map(function(k){return {m:k,q:mo[k].q,w:mo[k].w,pct:mo[k].q>0?mo[k].w/mo[k].q*100:null}});
 var grades=Object.keys(P.g).map(function(id){return {id:id,name:id?gName(id):'(بدون درجة)',q:P.g[id],w:W.g[id]||0}}).sort(function(a,b){return b.q-a.q});
 var con=consumption(),inw=inwardFig();
 var mats=D.materials.map(function(m){return {m:m,con:con[m.id]||0,inw:inw[m.id]||0}});
 var tc=null,unk=false;grades.forEach(function(g){if(!g.id){if(g.q)unk=true;return}var c=gCost(gOf(g.id));if(c.v==null){if(g.q)unk=true}else tc=(tc||0)+g.q*c.v});
 return {P:P,W:W,pt:pt,pct:pt>0?W.t/pt*100:null,daily:daily,monthly:monthly,grades:grades,mats:mats,tc:tc,unk:unk,del:delivs().length,cancel:cancelledCount()}}
function modelManager(){var p=modelPeriod(),B=balances(),cap=setting('cap'),tg=setting('tgt');
 var days=Object.keys(p.P.d).filter(function(d){return d}).map(function(d){return {d:d,q:p.P.d[d]}});
 var mx=days.reduce(function(a,r){return r.q>a.q?r:a},{q:0,d:''});
 var utils=days.map(function(r){return (!isNaN(cap)&&cap>0)?r.q/cap*100:null}).filter(function(x){return x!=null});
 var avgU=utils.length?utils.reduce(function(a,b){return a+b},0)/utils.length:null;
 var alerts=B.filter(function(r){return r.st!=='ok'});
 var overCap=(!isNaN(cap)&&cap>0)?days.filter(function(r){return r.q>cap}):[];
 var noPrice=D.grades.filter(function(g){return (p.P.g[g.id]||0)>0&&gCost(g).v==null&&gCost(g).any});
 return {p:p,B:B,alerts:alerts,mx:mx,avgU:avgU,cap:cap,tg:tg,overCap:overCap,noPrice:noPrice,days:days.length}}
function modelClient(name){var rows=D.deliveries.filter(function(r){return r.cn===name&&inR(r.date)}).sort(function(a,b){return (b.date||'').localeCompare(a.date||'')});
 var done=rows.filter(function(r){return r.status!=='ملغي'});
 var byG={},tot=0;done.forEach(function(r){var q=qtyOf(r);byG[r.grade||'']=(byG[r.grade||'']||0)+q;tot+=q});
 var grades=Object.keys(byG).map(function(id){return {name:id?gName(id):'(بدون درجة)',q:byG[id]}}).sort(function(a,b){return b.q-a.q});
 var projs={};done.forEach(function(r){if(r.pn)projs[r.pn]=1});
 return {name:name,rows:rows,done:done.length,cancel:rows.length-done.length,grades:grades,tot:tot,projs:Object.keys(projs).sort()}}
/* ---------- preview ---------- */
function tbl(h,rows){return '<div class="tw"><table><thead><tr>'+h.map(function(x){return '<th>'+x+'</th>'}).join('')+'</tr></thead><tbody>'+(rows.length?rows.map(function(r){return '<tr>'+r.map(function(c){return '<td>'+c+'</td>'}).join('')+'</tr>'}).join(''):'<tr><td colspan="'+h.length+'" class="empty">لا توجد بيانات في الفترة.</td></tr>')+'</tbody></table></div>'}
function kv(list){return '<div class="kv">'+list.map(function(k){return '<div><small>'+k[0]+'</small><b>'+k[1]+'</b></div>'}).join('')+'</div>'}
function pvPeriod(){var M=modelPeriod();
 var h=kv([['إنتاج الفترة م٣',r3(M.pt)],['تسليمات (غير ملغاة)',M.del],['تسليمات ملغاة',M.cancel],['هالك م٣',r3(M.W.t)],['نسبة الهالك %',M.pct==null?'—':r2(M.pct)],['تكلفة الإنتاج',M.tc==null?'—':r2(M.tc)]]);
 h+='<div class="card"><h3>الإنتاج اليومي</h3>'+tbl(['التاريخ','الإنتاج م٣','عدد التسليمات','هالك م٣'],M.daily.map(function(r){return [E(r.d),r3(r.q),r.n,r3(r.w)]}))+'</div>';
 h+='<div class="card"><h3>التجميع الشهري</h3>'+tbl(['الشهر','الإنتاج م٣','هالك م٣','نسبة الهالك %'],M.monthly.map(function(r){return [r.m,r3(r.q),r3(r.w),r.pct==null?'—':r2(r.pct)]}))+'</div>';
 h+='<div class="card"><h3>الإنتاج بالدرجة</h3>'+tbl(['الدرجة','الإنتاج م٣','هالك م٣'],M.grades.map(function(g){return [E(g.name),r3(g.q),r3(g.w)]}))+'</div>';
 h+='<div class="card"><h3>استهلاك ووارد الخامات في الفترة</h3>'+tbl(['الخامة','الوحدة','المستهلك','الوارد'],M.mats.map(function(r){return [E(mName(r.m)),E(r.m.unit||''),r3(r.con),r3(r.inw)]}))+(M.unk?'<div class="sm">— توجد درجات بلا سعر كامل أو بلا درجة خارج حساب التكلفة.</div>':'')+'</div>';
 return h}
function pvManager(){var M=modelManager(),p=M.p;
 var h=kv([['إنتاج الفترة م٣',r3(p.pt)],['أيام الإنتاج',M.days],['أعلى يوم م٣',r3(M.mx.q)],['متوسط استغلال الطاقة %',M.avgU==null?'—':r2(M.avgU)],['نسبة الهالك %',p.pct==null?'—':r2(p.pct)],['تكلفة الإنتاج',p.tc==null?'—':r2(p.tc)]]);
 var al='';
 if(!M.alerts.length&&!M.overCap.length&&!M.noPrice.length)al='<div class="ok">لا توجد تنبيهات في الفترة.</div>';
 if(M.alerts.length)al+=M.alerts.map(function(r){return '<div class="'+(r.st==='neg'?'bad':'warn')+'">'+(r.st==='neg'?'⛔ ':'⚠ ')+E(mName(r.m))+': '+(r.st==='neg'?'رصيد سالب':'تحت حد التنبيه')+'، الرصيد '+r3(r.bal)+' '+E(r.m.unit||'')+'</div>'}).join('');
 if(M.overCap.length)al+='<div class="warn">⚠ أيام فوق الطاقة القصوى ('+r2(M.cap)+' م٣): '+M.overCap.map(function(r){return E(r.d)+' ('+r3(r.q)+')'}).join('، ')+'</div>';
 if(M.noPrice.length)al+='<div class="warn">⚠ درجات منتَجة من غير تكلفة كاملة (أسعار ناقصة): '+M.noPrice.map(function(g){return E(g.code||'(بدون كود)')}).join('، ')+'</div>';
 h+='<div class="card"><h3>التنبيهات</h3>'+al+'</div>';
 h+='<div class="card"><h3>أعلى الدرجات إنتاجاً</h3>'+tbl(['الدرجة','الإنتاج م٣','نسبتها من الإنتاج %'],p.grades.slice(0,5).map(function(g){return [E(g.name),r3(g.q),p.pt>0?r2(g.q/p.pt*100):'—']}))+'</div>';
 return h}
function pvClient(){var nm=$('cl').value;if(!nm)return '<div class="card"><div class="empty">اختار عميل من القايمة فوق.</div></div>';
 var M=modelClient(nm);
 var h=kv([['العميل',E(M.name)],['تسليمات (غير ملغاة)',M.done],['تسليمات ملغاة',M.cancel],['إجمالي م٣',r3(M.tot)],['المشاريع',M.projs.length?M.projs.map(E).join('، '):'—']]);
 h+='<div class="card"><h3>التسليمات</h3>'+tbl(['الرقم','التاريخ','المشروع','الدرجة','الكمية م٣','الحالة','الخلاطة'],M.rows.map(function(r){return [E(r.no||''),E(r.date||''),E(r.pn||''),E(gName(r.grade)),r3(qtyOf(r)),E(r.status||''),E(r.veh||'')]}))+'</div>';
 h+='<div class="card"><h3>الإجمالي بالدرجة</h3>'+tbl(['الدرجة','م٣'],M.grades.map(function(g){return [E(g.name),r3(g.q)]}))+'</div>';
 return h}
function render(){var t=TYPE();$('clw').style.display=t==='c'?'':'none';
 if(t==='c'){var sel=$('cl'),cur=sel.value;var names=clientNames();sel.innerHTML='<option value="">— اختار —</option>'+names.map(function(n){return '<option'+(n===cur?' selected':'')+'>'+E(n)+'</option>'}).join('')}
 $('pv').innerHTML=t==='m'?pvManager():t==='c'?pvClient():pvPeriod()}
/* ---------- print ---------- */
function chunk(R,out,secTitle,head,rows,fmt,first){var c=[rows.slice(0,12)];for(var i=12;i<rows.length;i+=30)c.push(rows.slice(i,i+30));
 c.forEach(function(part,i){out.push((i===0?(first||''):'')+R.sec(i===0?1:1,i===0?secTitle:secTitle+' (continued)')+R.table(head,part.length?part.map(fmt):[['-']]))})}
$('print').onclick=function(){var t=TYPE(),a=$('f-a').value,b=$('f-b').value,demo=hasDemoData();
 var per=R=>R.sec(1,'Period')+R.kv([['From date',a||'All'],['To date',b||'All']],3);
 if(t==='m'){var M=modelManager(),p=M.p;
  CCSt.report({title:'Station: Manager Summary',name:'station_manager',key:'mg',demo:demo,pages:function(R){
   var o1=per(R)+R.sec(2,'Key figures')+R.kv([['Production (m3)',String(r3(p.pt))],['Production days',String(M.days)],['Deliveries (done)',String(p.del)],['Deliveries (cancelled)',String(p.cancel)],['Waste (m3)',String(r3(p.W.t))],['Waste (%)',p.pct==null?'':String(r2(p.pct))],['Peak day (m3)',String(r3(M.mx.q))],['Avg capacity utilization (%)',M.avgU==null?'':String(r2(M.avgU))],['Production cost',p.tc==null?'':String(r2(p.tc))]],3);
   var al=M.alerts.map(function(r){return [E(mName(r.m)),r.st==='neg'?'Negative balance':'Below alert limit',String(r3(r.bal)),E(r.m.unit||''),isNaN(r.lim)?'':String(r3(r.lim))]});
   M.overCap.forEach(function(r){al.push(['Capacity exceeded',E(r.d),String(r3(r.q)),'m3',String(r2(M.cap))])});
   M.noPrice.forEach(function(g){al.push([E(g.code||''),'Produced without full cost (missing prices)','','',''])}); 
   o1+=R.sec(3,'Alerts')+(al.length?R.table(['Item','Issue','Balance / Qty','Unit','Limit'],al):'<p>None in period.</p>');
   o1+=R.sec(4,'Top grades by production')+R.table(['Grade','Production m3','Share %'],p.grades.slice(0,5).map(function(g){return [E(g.name),String(r3(g.q)),p.pt>0?String(r2(g.q/p.pt*100)):'']}));
   return [o1]}})} 
 else if(t==='c'){var nm=$('cl').value;if(!nm){alert('اختار عميل الأول.');return}var C=modelClient(nm);
  CCSt.report({title:'Station: Client Report',name:'station_client',key:'cr',demo:demo,pages:function(R){
   var o1=per(R)+R.sec(2,'Client')+R.kv([['Client',E(C.name)],['Projects',C.projs.map(E).join('، ')],['Deliveries (done)',String(C.done)],['Deliveries (cancelled)',String(C.cancel)],['Total m3',String(r3(C.tot))]],3);
   var out=[];chunk(R,out,'Deliveries',['No.','Date','Project','Grade','Qty m3','Status','Vehicle'],C.rows,function(r){return [E(r.no||''),E(r.date||''),E(r.pn||''),E(gName(r.grade)),String(r3(qtyOf(r))),E(r.status||''),E(r.veh||'')]},o1);
   out.push(R.sec(1,'Totals by grade')+R.table(['Grade','m3'],C.grades.length?C.grades.map(function(g){return [E(g.name),String(r3(g.q))]}):[['-','']]));
   return out}})} 
 else{var Mp=modelPeriod();
  CCSt.report({title:'Station: Period Report',name:'station_period',key:'sr',demo:demo,pages:function(R){
   var o1=per(R)+R.sec(2,'Summary')+R.kv([['Production (m3)',String(r3(Mp.pt))],['Deliveries (done)',String(Mp.del)],['Deliveries (cancelled)',String(Mp.cancel)],['Waste (m3)',String(r3(Mp.W.t))],['Waste (%)',Mp.pct==null?'':String(r2(Mp.pct))],['Production cost',Mp.tc==null?'':String(r2(Mp.tc))]],3);
   var out=[];chunk(R,out,'Daily production',['Date','Production m3','Deliveries','Waste m3'],Mp.daily,function(r){return [E(r.d),String(r3(r.q)),String(r.n),String(r3(r.w))]},o1);
   out.push(R.sec(1,'Monthly rollup')+R.table(['Month','Production m3','Waste m3','Waste %'],Mp.monthly.length?Mp.monthly.map(function(r){return [r.m,String(r3(r.q)),String(r3(r.w)),r.pct==null?'':String(r2(r.pct))]}):[['-']]));
   out.push(R.sec(1,'Production by grade')+R.table(['Grade','Production m3','Waste m3'],Mp.grades.length?Mp.grades.map(function(g){return [E(g.name),String(r3(g.q)),String(r3(g.w))]}):[['-','','']])
    +R.sec(2,'Material consumption and incoming in period')+R.table(['Material','Unit','Consumed','Incoming'],Mp.mats.length?Mp.mats.map(function(r){return [E(mName(r.m)),E(r.m.unit||''),String(r3(r.con)),String(r3(r.inw))]}):[['-']]));
   return out}})}};
['rt-p','rt-m','rt-c'].forEach(function(id){$(id).onclick=function(){['rt-p','rt-m','rt-c'].forEach(function(x){$(x).classList.remove('on')});$(id).classList.add('on');render()}});
$('cl').addEventListener('change',render);
document.addEventListener('change',function(e){if(e.target.id==='f-a'||e.target.id==='f-b')render()});
$('f-x').onclick=function(){$('f-a').value='';$('f-b').value='';render()};
CCSt.bar(D,'rep',function(){D=CCSt.load();render()});
render()})();
