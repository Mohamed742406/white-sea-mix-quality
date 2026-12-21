/* Station phase 4: material balance and low-stock alerts. Balance = opening + incoming + adjustments - consumption. All inputs are entered by the user; nothing is assumed. */
(function(){
var D=CCSt.load(),E=CCSt.esc;
function $(i){return document.getElementById(i)}
function save(){CCSt.save(D)}
function num(v){var n=parseFloat(String(v==null?'':v).replace(/[٠-٩]/g,function(c){return c.charCodeAt(0)-1632}).replace(',','.'));return isFinite(n)?n:NaN}
function n0(v){var n=num(v);return isNaN(n)?0:n}
function rnd(x){return Math.round(x*1000)/1000}
function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function addDays(ds,n){var p=ds.split('-');var d=new Date(+p[0],+p[1]-1,+p[2]+n,12);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function qtyOf(r){var q=num(r.qty);if(!isNaN(q))return q;var t=num(r.trips),v=num(r.vol);return(!isNaN(t)&&!isNaN(v))?t*v:0}
function gOf(id){return D.grades.filter(function(x){return x.id===id})[0]}
/* ---- المسحوب من الصبات: نفس حساب F16 (معدل الدرجة × حجم الصبة)، والصبّات اللي مالهاش درجة/معدلات بتفضل على طريقة التسليمات القديمة ---- */
var POURS=null,PSRC='';
function decV(v){if(!v)return null;if(v.nullValue!==undefined)return null;if(v.booleanValue!==undefined)return v.booleanValue;
 if(v.integerValue!==undefined)return +v.integerValue;if(v.doubleValue!==undefined)return v.doubleValue;if(v.stringValue!==undefined)return v.stringValue;
 if(v.arrayValue)return (v.arrayValue.values||[]).map(decV);if(v.mapValue)return decMap(v.mapValue.fields||{});return null}
function decMap(f){var o={};Object.keys(f||{}).forEach(function(k){o[k]=decV(f[k])});return o}
function gradeOfPour(p){if(!p)return null;var gid=String(p.mixGrade||'').trim();if(gid){var g=gOf(gid);if(g)return g}
 var c=String((p.f&&p.f.mix)||'').trim();return c?(D.grades.filter(function(x){return String(x.code||'').trim()===c})[0]||null):null}
function loadPours(){if(!window.CCSync||!CCSync.api||!CCSync.whoAmI)return Promise.resolve(false);
 return CCSync.whoAmI().then(function(w){var lab=w&&w.lab;if(!lab)return false;
  return CCSync.api('GET','/station_labs/'+encodeURIComponent(lab)+'/pq_pours','pageSize=400').then(function(r){
   if(!r||r.status!==200)return false;
   var list=(r.j.documents||[]).map(function(doc){var o=decMap(doc.fields||{});o._id=(doc.name||'').split('/').pop();return o});
   POURS=list;PSRC='pours';return true})}).catch(function(){return false})}
function pourCon(inRange,end,from7){var byMat={},byMat7={},byDay={},gradedQ=0,ungradedQ=0,n=0;
 (POURS||[]).forEach(function(p){if(!p||p.status==='canceled'||p.status==='planned')return;var d=p.date||'';if(!inRange(d))return;var q=num(p.totalQty);if(!q)return;
  var g=gradeOfPour(p);var hasRates=!!(g&&Object.keys(g.rates||{}).length);
  if(!hasRates){ungradedQ+=q;return}
  n++;gradedQ+=q;byDay[d+'|'+g.id]=(byDay[d+'|'+g.id]||0)+q;
  D.materials.forEach(function(m){var rt=rateOf({key:d+'|'+g.id,grade:g.id},m.id);if(isNaN(rt))return;var c=rt*q;
   byMat[m.id]=(byMat[m.id]||0)+c;if(d>=from7&&d<=end)byMat7[m.id]=(byMat7[m.id]||0)+c})});
 return {byMat:byMat,byMat7:byMat7,byDay:byDay,gradedQ:gradedQ,ungradedQ:ungradedQ,n:n}}
/* التسليمات/الإنتاج القديم: بنشيل منه كمية الصبات اللي ليها درجة في نفس اليوم عشان ميتحسبش مرتين */
function legacySummary(S,byDay){var pool={};Object.keys(byDay||{}).forEach(function(k){pool[k]=byDay[k]});
 var out=[];S.slice().sort(function(x,y){return String(x.date).localeCompare(String(y.date))}).forEach(function(s){
  var q=s.q||0,k=(s.date||'')+'|'+(s.grade||'');var take=Math.min(q,pool[k]||0);if(take>0)pool[k]=(pool[k]||0)-take;
  var eff=q-take;if(eff>0.000001)out.push({date:s.date,grade:s.grade,key:s.key,q:eff})});
 return out}
function summary(){var by={};
 D.deliveries.forEach(function(r){if(r.status==='ملغي')return;var k=(r.date||'')+'|'+(r.grade||'');var s=by[k]=by[k]||{date:r.date||'',grade:r.grade||'',q:0};s.q+=qtyOf(r)});
 D.production.forEach(function(r){var k=(r.date||'')+'|'+(r.grade||'');var s=by[k]=by[k]||{date:r.date||'',grade:r.grade||'',q:0};s.q+=qtyOf(r)});
 return Object.keys(by).map(function(k){var s=by[k];s.key=k;return s})}
function rateOf(s,mid){var o=(D.over[s.key]||{})[mid];var v=(o!==undefined&&o!=='')?num(o):num(((gOf(s.grade)||{}).rates||{})[mid]);return v}
function asof(){return $('f-a').value||''}
/* per-material figures up to the chosen date */
function calc(){var a=asof(),S=summary(),end=a||today(),from7=addDays(end,-6);
 var inRange=function(d){return !a||(d&&d<=a)};
 var PC=pourCon(inRange,end,from7);var S2=legacySummary(S,PC.byDay);
 var missing=0,noRates=0;S2.forEach(function(s){if(!s.q)return;var g=gOf(s.grade);if(!g)missing+=s.q;else if(!Object.keys(g.rates||{}).length)noRates+=s.q});
 var rows=D.materials.map(function(m){var open=n0(m.open),inw=0,adj=0,con=0,c7=0;
  D.inward.forEach(function(r){if(r.mat===m.id&&inRange(r.date))inw+=n0(r.qty)});
  D.adj.forEach(function(r){if(r.mat===m.id&&inRange(r.date))adj+=n0(r.qty)});
  con=PC.byMat[m.id]||0;c7=PC.byMat7[m.id]||0;
  S2.forEach(function(s){var r=rateOf(s,m.id);if(isNaN(r))return;var c=s.q*r;con+=c;if(s.date&&s.date>=from7&&s.date<=end)c7+=c});
  var bal=open+inw+adj-con,lim=num(m.alert),avg=c7/7,st='ok';
  if(bal<0)st='neg';else if(!isNaN(lim)&&bal<=lim)st='low';
  return {m:m,open:open,inw:inw,adj:adj,con:con,bal:bal,lim:lim,days:avg>0?bal/avg:null,st:st}});
 return {rows:rows,missing:missing,noRates:noRates,pours:PC,src:PSRC}}
function balNote(C){var tb=$('bt');if(!tb)return;var host=tb.closest('table');if(!host)return;
 var n=document.getElementById('bal-note');
 if(!n){n=document.createElement('div');n.id='bal-note';n.className='sm';n.style.marginTop='6px';host.parentNode.insertBefore(n,host.nextSibling)}
 var P=C.pours||{};var t='';
 if(C.src==='pours'){
  t='المسحوب محسوب من الصبات المسجلة على المنصة (معدل الدرجة × حجم كل صبة) — '+(P.n||0)+' صبة بدرجة معروفة'+(P.gradedQ?' بإجمالي '+rnd(P.gradedQ)+' م³':'');
  if(P.ungradedQ)t+='، و'+rnd(P.ungradedQ)+' م³ صبات بلا درجة/معدلات بتتحسب بطريقة التسليمات زي الأول';
  t+='.';
 }else{
  t='مقدرناش نقرا الصبات دلوقتي (مفيش اتصال أو جلسة)، فالرصيد محسوب من التسليمات زي الأول.';
 }
 n.textContent=t}
var STL={ok:'تمام',low:'تحت حد التنبيه',neg:'رصيد سالب'},STC={ok:'#86efac',low:'#fcd34d',neg:'#fca5a5'};
function mname(m){return m.name||'(بدون اسم)'}
function mopts(sel){return '<option value="">اختر الخامة</option>'+D.materials.map(function(m){return '<option value="'+m.id+'"'+(m.id===sel?' selected':'')+'>'+E(mname(m))+'</option>'}).join('')}
var SEL='background:var(--st-fld);color:var(--st-fldt);border:1px solid var(--st-fldb);border-radius:6px;padding:5px;min-width:110px';
function drawBal(){var C=calc(),R=C.rows;
 balNote(C);
 $('bt').innerHTML=R.length?R.map(function(r){return '<tr><td>'+E(mname(r.m))+'</td><td>'+E(r.m.unit||'')+'</td><td>'+rnd(r.open)+'</td><td>'+rnd(r.inw)+'</td><td>'+rnd(r.adj)+'</td><td>'+rnd(r.con)+'</td><td><b>'+rnd(r.bal)+'</b></td><td>'+(isNaN(r.lim)?'—':rnd(r.lim))+'</td><td style="color:'+STC[r.st]+';font-weight:700">'+STL[r.st]+'</td><td>'+(r.days==null?'—':Math.floor(r.days*10)/10)+'</td></tr>'}).join(''):'<tr><td colspan="10" class="empty">لا توجد خامات. أضف خاماتك في صفحة الخلطات والمعدلات (أو حمّل مثالا تجريبيا).</td></tr>';
 var al=R.filter(function(r){return r.st!=='ok'}),h='<h3>التنبيهات</h3>';
 if(!R.length)h+='<div class="empty">لا توجد خامات لحساب الرصيد.</div>';
 else if(!al.length)h+='<div style="color:#86efac">كل الخامات فوق حد التنبيه.'+(R.some(function(r){return isNaN(r.lim)})?' <span class="sm">(توجد خامات بلا حد تنبيه، ولن يصدر لها تنبيه.)</span>':'')+'</div>';
 else h+=al.map(function(r){return '<div style="padding:6px 0;border-bottom:1px solid var(--st-line);color:'+STC[r.st]+'">'+(r.st==='neg'?'⛔ ':'⚠ ')+E(mname(r.m))+': '+STL[r.st]+'، الرصيد '+rnd(r.bal)+' '+E(r.m.unit||'')+(isNaN(r.lim)?'':' (الحد '+rnd(r.lim)+')')+'</div>'}).join('');
 if(C.missing>0)h+='<div class="sm" style="margin-top:8px;color:#fcd34d">تنبيه: '+rnd(C.missing)+' م٣ إنتاج بلا درجة محددة، غير داخلة في الاستهلاك.</div>';
 if(C.noRates>0)h+='<div class="sm" style="margin-top:8px;color:#fcd34d">تنبيه: '+rnd(C.noRates)+' م٣ على درجة مسجلة بلا معدلات خامات، غير داخلة في الاستهلاك. اكتب معدلاتها في «الخلطات والمعدلات».</div>';
 $('alerts').innerHTML=h}
function drawAdj(){var rows=D.adj.slice().sort(function(x,y){return (y.date||'').localeCompare(x.date||'')});
 $('at').innerHTML=rows.length?rows.map(function(r){return '<tr data-id="'+r.id+'"><td><input type="date" data-f="date" value="'+E(r.date)+'" style="min-width:130px"></td><td><select data-f="mat" style="'+SEL+'">'+mopts(r.mat)+'</select></td><td><input data-f="qty" value="'+E(r.qty)+'" inputmode="decimal" placeholder="مثال: -5"></td><td><input data-f="note" value="'+E(r.note)+'" style="min-width:200px"></td><td><button class="del" data-del="'+r.id+'">حذف</button></td></tr>'}).join(''):'<tr><td colspan="5" class="empty">لا توجد تسويات. التسوية تصحح الرصيد بعد جرد فعلي (سالب = نقص).</td></tr>'}
function render(){drawBal();drawAdj()}
/* محرك المزامنة بيتحمّل بعد الملف ده، فبنستنى لحد ما يبقى موجود (بحد أقصى ~8 ثواني) وبعدها نقرا الصبات */
var _pt=0;function bootPours(){if(!window.CCSync||!CCSync.api){if(++_pt<28)setTimeout(bootPours,300);return}
 loadPours().then(function(ok){if(ok)drawBal()})}
bootPours();
function rec(id){return D.adj.filter(function(x){return x.id===id})[0]}
document.addEventListener('input',function(e){var t=e.target;var tr=t.closest&&t.closest('#at tr');if(!tr||!t.dataset.f)return;var r=rec(tr.dataset.id);if(!r)return;r[t.dataset.f]=t.value;save();drawBal()});
document.addEventListener('change',function(e){var t=e.target;var tr=t.closest&&t.closest('#at tr');if(tr&&t.dataset.f){var r=rec(tr.dataset.id);if(r){r[t.dataset.f]=t.value;save()}}if(t.id==='f-a'||(t.dataset&&(t.dataset.f==='mat'||t.dataset.f==='date')))render()});
document.addEventListener('click',function(e){var t=e.target;
 if(t.id==='add-a'){var id=uid();D.adj.push({id:id,date:today(),mat:'',qty:'',note:''});save();render();var el=$('at').querySelector('[data-id="'+id+'"] [data-f="qty"]');if(el)el.focus()}
 else if(t.id==='f-x'){$('f-a').value='';render()}
 else if(t.dataset&&t.dataset.del){if(!confirm('حذف التسوية؟'))return;D.adj=D.adj.filter(function(r){return r.id!==t.dataset.del});save();render()}});
function uid(){return CCSt.uid()}
$('print').onclick=function(){var a=asof(),hasDemo=D.adj.concat(D.inward,D.deliveries,D.production,D.materials).some(function(r){return r.demo});
 CCSt.report({title:'Station: Material Balance and Alerts',name:'station_balance',key:'bal',demo:hasDemo,pages:function(R){
  var C=calc(),rows=C.rows,al=rows.filter(function(r){return r.st!=='ok'});
  var SE={ok:'OK',low:'Below alert limit',neg:'Negative balance'};
  var first=R.sec(1,'Filter')+R.kv([['Balance as of',a||'All data']],3)
   +R.sec(2,'Alerts')+R.table(['Material','Status','Balance','Alert limit'],al.length?al.map(function(r){return [E(mname(r.m)),SE[r.st],rnd(r.bal)+' '+E(r.m.unit||''),isNaN(r.lim)?'':String(rnd(r.lim))]}):[[rows.length?'No alerts':'No materials','','','']])
   +(C.missing>0?'<div class="rem">'+rnd(C.missing)+' m3 of production has no grade and is not included in consumption.</div>':'');
  var hd=['Material','Unit','Opening','Incoming','Adjustments','Consumed','Balance','Alert limit','Status','Days of cover'];
  function ln(r){return [E(mname(r.m)),E(r.m.unit||''),String(rnd(r.open)),String(rnd(r.inw)),String(rnd(r.adj)),String(rnd(r.con)),'<b>'+rnd(r.bal)+'</b>',isNaN(r.lim)?'':String(rnd(r.lim)),SE[r.st],r.days==null?'':String(Math.floor(r.days*10)/10)]}
  var out=[],ch=[rows.slice(0,15)];for(var i=15;i<rows.length;i+=30)ch.push(rows.slice(i,i+30));
  var adj=D.adj.slice().sort(function(x,y){return (x.date||'').localeCompare(y.date||'')}).filter(function(r){return !a||(r.date&&r.date<=a)});
  function mn(id){var m=D.materials.filter(function(x){return x.id===id})[0];return m?mname(m):''}
  ch.forEach(function(c,i){out.push((i===0?first:'')+R.sec(i===0?3:1,i===0?'Material balance':'Material balance (continued)')+R.table(hd,c.length?c.map(ln):[['-']]))});
  var ac=[adj.slice(0,25)];for(var j=25;j<adj.length;j+=30)ac.push(adj.slice(j,j+30));
  ac.forEach(function(c,j){out.push(R.sec(1,j===0?'Balance adjustments':'Balance adjustments (continued)')+R.table(['Date','Material','Quantity','Reason / note'],c.length?c.map(function(r){return [E(r.date),E(mn(r.mat)),E(r.qty),E(r.note)]}):[['-']]))});
  return out}})};
CCSt.bar(D,'bal',render);
render()})();
