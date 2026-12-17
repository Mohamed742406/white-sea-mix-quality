/* Station phase 5: waste log, material cost per m3 and per grade, period cost, plant capacity use. Every price, cost and limit is typed by the user. Capacity, target and waste limit come from the settings on the mixes page. */
(function(){
/* A few design tabs also load this script; never bind their controls to the waste log. */
if(!document.getElementById('wt')||!document.getElementById('wsum'))return;
var D=CCSt.load(),E=CCSt.esc;
D.cost=D.cost||{};D.cost.dens=D.cost.dens||{};
function $(i){return document.getElementById(i)}
function save(){CCSt.save(D)}
function uid(){return CCSt.uid()}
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
/* settings: the user's values; sample values only while a sample is loaded and the field is empty */
function setting(k){var v=num((D.settings||{})[k]);if(!isNaN(v))return v;var w=num(((D.cost||{}).demoSet||{})[k]);return isNaN(w)?NaN:w}
function extra(){var v=num(D.cost.extra);if(!isNaN(v))return v;var w=num(D.cost.demoExtra);return isNaN(w)?0:w}
/* production per grade and per date (cancelled deliveries not counted) */
function prod(){var byG={},byD={};
 function add(r){var q=qtyOf(r),g=r.grade||'',d=r.date||'';byG[g]=(byG[g]||0)+q;byD[d]=(byD[d]||0)+q}
 D.deliveries.forEach(function(r){if(r.status!=='ملغي'&&inR(r.date))add(r)});D.production.forEach(function(r){if(inR(r.date))add(r)});return {g:byG,d:byD}}
/* --- unit -> kg conversion -------------------------------------------------
 Prices are typed in the unit each material is bought in (m3, ton, liter, kg)
 while the mix rates are kg per m3, so every price is turned into a price per kg
 before the cost equation. Volume and liquid prices need the material's density;
 a missing density never invents a number: the grade is shown as incomplete. */
function uKind(u){var s=String(u||'').trim().toLowerCase();
 if(!s)return '';
 if(/كجم|كيلو|كج|(^|[^a-z])kg([^a-z]|$)/.test(s))return 'kg';
 if(/طن|(^|[^a-z])ton/.test(s))return 'ton';
 if(/لتر|liter|litre|(^|[^a-z])l([^a-z]|$)/.test(s))return 'lit';
 if(/م\s*[٣3³]|متر\s*مكعب|(^|[^a-z])m3|cum/.test(s))return 'vol';
 return ''}
/* default bulk density, editable: kg per m3 for volume units, kg per liter for liquids */
function defDens(m){var k=uKind(m.unit),n=String(m.name||'');
 if(k==='lit')return 1.1;
 if(/ماء|مياه|مياة|water/.test(n))return 1000;
 if(/رمل|سن|ركام|بحص|زلط|sand|agg/i.test(n))return 1600;
 return 1500}
function densTyped(m){var v=num(D.cost.dens[m.id]);return isNaN(v)?null:v}
function densOf(m){var v=densTyped(m);return (v!=null&&v>0)?v:defDens(m)}
function whyTxt(w){return w==='price'?'اكتب السعر':w==='dens'?'كثافة غير صحيحة':'حدد الوحدة (كجم/طن/م٣/لتر)'}
/* price per kg from the price in the material's own unit */
function perKg(m){var p=num(D.cost.prices[m.id]);if(isNaN(p))return {v:null,why:'price'};
 var k=uKind(m.unit);
 if(k==='kg')return {v:p};
 if(k==='ton')return {v:p/1000};
 if(k==='vol'||k==='lit'){var t=densTyped(m),d=(t==null)?defDens(m):t;if(!(d>0))return {v:null,why:'dens'};return {v:p/d,d:d}}
 return {v:null,why:'unit'}}
function r4(x){return Math.round(x*10000)/10000}
/* material cost per m3 of a grade: null if a priced material lacks a price or a density */
function matCost(g){if(!g)return {v:null,miss:[],why:[]};var t=0,miss=[],why=[],any=false;
 D.materials.forEach(function(m){var rate=num((g.rates||{})[m.id]);if(isNaN(rate)||rate===0)return;any=true;var q=perKg(m);
  if(q.v==null){miss.push(mName(m));why.push(q.why)}else t+=rate*q.v});
 return {v:(any&&!miss.length)?t:null,miss:miss,why:why,any:any}}
function gCost(g){var m=matCost(g);return {mat:m.v,tot:m.v==null?null:m.v+extra(),miss:m.miss,any:m.any}}
var SEL='background:var(--st-fld);color:var(--st-fldt);border:1px solid var(--st-fldb);border-radius:6px;padding:5px;min-width:110px';
function gopts(sel){return '<option value="">بدون درجة</option>'+D.grades.map(function(g){return '<option value="'+g.id+'"'+(g.id===sel?' selected':'')+'>'+E(g.code||'(بدون كود)')+'</option>'}).join('')}
function wasteRows(){return D.waste.filter(function(r){return inR(r.date)}).sort(function(x,y){return (y.date||'').localeCompare(x.date||'')})}
function figures(){var P=prod(),W=wasteRows(),pt=0,wt=0;Object.keys(P.g).forEach(function(k){pt+=P.g[k]});W.forEach(function(r){wt+=n0(r.qty)});
 var pct=pt>0?wt/pt*100:null,lim=setting('waste');
 var rows=D.grades.map(function(g){return g.id}).concat(['']).filter(function(id,i,a){return a.indexOf(id)===i});
 var cr=[],tc=0,tw=0,unk=false;
 rows.forEach(function(id){var q=P.g[id]||0,wq=0;W.forEach(function(r){if((r.grade||'')===id)wq+=n0(r.qty)});if(!q&&!wq)return;
  var c=id?gCost(gOf(id)):{tot:null};var pc=c.tot==null?null:q*c.tot,wc=c.tot==null?null:wq*c.tot;if(pc==null)unk=true;else{tc+=pc;tw+=wc}
  cr.push({id:id,q:q,pc:pc,wq:wq,wc:wc,miss:c.miss||[]})});
 return {P:P,W:W,pt:pt,wt:wt,pct:pct,lim:lim,over:(pct!=null&&!isNaN(lim)&&pct>lim),cr:cr,tc:tc,tw:tw,unk:unk}}
function capRows(F){var cap=setting('cap'),tg=setting('tgt');
 return Object.keys(F.P.d).filter(function(d){return d}).sort().reverse().map(function(d){var q=F.P.d[d];return {d:d,q:q,cap:cap,util:(!isNaN(cap)&&cap>0)?q/cap*100:null,tg:tg,diff:isNaN(tg)?null:q-tg}})}
function drawKpi(F){var cr=capRows(F);var days=cr.length,avg=days?F.pt/days:null;
 var K=[['إنتاج الفترة م٣',r3(F.pt)],['هالك م٣',r3(F.wt)],['نسبة الهالك %',F.pct==null?'—':r2(F.pct)],['متوسط الإنتاج اليومي م٣',avg==null?'—':r2(avg)]];
 $('kp').innerHTML=K.map(function(k){return '<div class="card"><small>'+k[0]+'</small><div class="n">'+k[1]+'</div></div>'}).join('')}
function drawWaste(F){
 var h;if(F.pct==null)h='<span class="sm">لا يوجد إنتاج في الفترة، فلا تُحسب نسبة الهالك.</span>';
 else{h='نسبة الهالك = '+r3(F.wt)+' ÷ '+r3(F.pt)+' = <b>'+r2(F.pct)+'%</b>';if(isNaN(F.lim))h+=' <span class="sm">(لا يوجد حد مراجعة. اكتبه في صفحة الخلطات والمعدلات.)</span>';else h+=F.over?' <b style="color:#fca5a5">⚠ فوق حد المراجعة ('+r2(F.lim)+'%)</b>':' <span style="color:#86efac">تحت حد المراجعة ('+r2(F.lim)+'%)</span>'}
 $('wsum').innerHTML=h;
 $('wt').innerHTML=F.W.length?F.W.map(function(r){return '<tr data-id="'+r.id+'"><td><input type="date" data-f="date" value="'+E(r.date)+'" style="min-width:130px"></td><td><select data-f="grade" style="'+SEL+'">'+gopts(r.grade||'')+'</select></td><td><input data-f="qty" value="'+E(r.qty)+'" inputmode="decimal"></td><td><input data-f="reason" value="'+E(r.reason)+'" style="min-width:160px"></td><td><input data-f="note" value="'+E(r.note)+'" style="min-width:140px"></td><td><button class="del" data-del="'+r.id+'">حذف</button></td></tr>'}).join(''):'<tr><td colspan="6" class="empty">لا يوجد هالك مسجل في الفترة.</td></tr>'}
/* every material bought by m3 or by liter gets a real, editable density value saved with it:
   the default is written once into the data (not only shown as a placeholder), so the plant can change it. */
function seedDens(){var ch=false;
 D.materials.forEach(function(m){var k=uKind(m.unit);if(k!=='vol'&&k!=='lit')return;
  var v=densTyped(m);if(v!=null)return;D.cost.dens[m.id]=String(defDens(m));ch=true});
 if(ch)save()}
function drawPrices(){
 $('pt').innerHTML=D.materials.length?D.materials.map(function(m){var k=uKind(m.unit),q=perKg(m),needs=(k==='vol'||k==='lit');
  return '<tr data-m="'+m.id+'"><td>'+E(mName(m))+'</td><td>'+E(m.unit||'—')+'</td>'
  +'<td><input data-price="'+m.id+'" value="'+E(D.cost.prices[m.id]||'')+'" inputmode="decimal"></td>'
  +'<td>'+(needs?'<input data-dens="'+m.id+'" value="'+E(densTyped(m)==null?'':D.cost.dens[m.id])+'" placeholder="'+densOf(m)+'" inputmode="decimal">':'<span class="sm">لا تحتاج</span>')+'</td>'
  +'<td class="pkg">'+(q.v==null?'<span class="sm">'+whyTxt(q.why)+'</span>':'<b dir="ltr">'+r4(q.v)+'</b>')+'</td></tr>'}).join(''):'<tr><td colspan="5" class="empty">أضف الخامات في صفحة الخلطات والمعدلات.</td></tr>'}
function pkgCell(m){var q=perKg(m);return q.v==null?'<span class="sm">'+whyTxt(q.why)+'</span>':'<b dir="ltr">'+r4(q.v)+'</b>'}
function refreshRow(mid){var tr=document.querySelector('tr[data-m="'+mid+'"]');var m=D.materials.filter(function(x){return x.id===mid})[0];
 if(!tr||!m)return;var td=tr.querySelector('td.pkg');if(td)td.innerHTML=pkgCell(m)}
function drawGrades(F){
 if(document.activeElement!==$('c-extra'))$('c-extra').value=D.cost.extra||'';$('c-extra').placeholder=(D.cost.demoExtra&&!D.cost.extra)?'[مثال] '+D.cost.demoExtra:'';
 $('gt').innerHTML=D.grades.length?D.grades.map(function(g){var c=gCost(g),sp=num(D.cost.sell[g.id]),mg=(c.tot!=null&&!isNaN(sp))?sp-c.tot:null;
  return '<tr data-g="'+g.id+'"><td>'+E(g.code||'(بدون كود)')+'</td><td>'+(c.mat==null?'<span class="sm">'+(c.any?'ناقص سعر أو كثافة: '+E(c.miss.join('، ')):'لا توجد معدلات')+'</span>':r2(c.mat))+'</td><td><b>'+(c.tot==null?'—':r2(c.tot))+'</b></td><td><input data-sell="'+g.id+'" value="'+E(D.cost.sell[g.id]||'')+'" inputmode="decimal"></td><td>'+(mg==null?'—':r2(mg))+'</td><td>'+(mg==null||!sp?'—':r2(mg/sp*100))+'</td></tr>'}).join(''):'<tr><td colspan="6" class="empty">لا توجد درجات. أضفها في صفحة الخلطات والمعدلات.</td></tr>';
 drawReview()}
/* full equation review: every material line of every grade, kg rate x price per kg */
function drawReview(){var box=$('rv');if(!box)return;var h='';
 D.grades.forEach(function(g){var t=0,rows=[],miss=[];
  D.materials.forEach(function(m){var rate=num((g.rates||{})[m.id]);if(isNaN(rate)||rate===0)return;
   var q=perKg(m),c=(q.v==null)?null:rate*q.v;if(c==null)miss.push(mName(m));else t+=c;
   rows.push('<tr><td>'+E(g.code||'(بدون كود)')+'</td><td>'+E(mName(m))+'</td><td>'+r2(rate)+'</td><td>'+(q.v==null?'<span class="sm">'+whyTxt(q.why)+'</span>':r4(q.v))+'</td><td>'+(c==null?'—':r2(c))+'</td></tr>')});
  if(rows.length)h+=rows.join('')+'<tr><td colspan="4" style="text-align:left"><b>إجمالي خامات '+E(g.code||'')+' / م٣</b>'+(miss.length?'<span class="sm"> — ناقص: '+E(miss.join('، '))+' (الإجمالي غير محسوب)</span>':'')+'</td><td><b>'+(miss.length?'—':r2(t))+'</b></td></tr>'});
 box.innerHTML=h||'<tr><td colspan="5" class="empty">لا توجد معدلات في الدرجات.</td></tr>'}
function drawPeriod(F){
 var tot='';if(F.cr.length)tot='<tr><td><b>الإجمالي</b></td><td><b>'+r3(F.pt)+'</b></td><td><b>'+(F.unk?'—':r2(F.tc))+'</b></td><td><b>'+r3(F.wt)+'</b></td><td><b>'+(F.unk?'—':r2(F.tw))+'</b></td></tr>';
 $('ct').innerHTML=F.cr.length?F.cr.map(function(r){return '<tr><td>'+E(r.id?gName(r.id):'(بدون درجة)')+'</td><td>'+r3(r.q)+'</td><td>'+(r.pc==null?'—':r2(r.pc))+'</td><td>'+r3(r.wq)+'</td><td>'+(r.wc==null?'—':r2(r.wc))+'</td></tr>'}).join('')+tot+(F.unk?'<tr><td colspan="5" class="sm">— = درجة بلا سعر كامل أو بلا درجة، غير داخلة في الإجمالي.</td></tr>':''):'<tr><td colspan="5" class="empty">لا يوجد إنتاج أو هالك في الفترة.</td></tr>'}
function drawCost(F){seedDens();drawPrices();drawGrades(F);drawPeriod(F)}
function drawCost2(F){drawGrades(F);drawPeriod(F)}
function drawCap(F){var C=capRows(F),cap=setting('cap'),tg=setting('tgt');
 var s='';if(isNaN(cap))s+='<span class="sm">الطاقة القصوى غير مكتوبة (صفحة الخلطات والمعدلات)، فلا يُحسب الاستغلال. </span>';
 if(isNaN(tg))s+='<span class="sm">الهدف اليومي غير مكتوب. </span>';
 if(C.length){var mx=C.reduce(function(a,r){return r.q>a?r.q:a},0),up=C.filter(function(r){return r.tg!=null&&!isNaN(r.tg)&&r.q>=r.tg}).length,ut=C.filter(function(r){return r.util!=null});
  s+='أيام فيها إنتاج: <b>'+C.length+'</b>، أعلى يوم: <b>'+r3(mx)+'</b> م٣'+(!isNaN(tg)?'، أيام حققت الهدف: <b>'+up+'</b>':'')+(ut.length?'، متوسط الاستغلال: <b>'+r2(ut.reduce(function(a,r){return a+r.util},0)/ut.length)+'%</b>':'')}
 if(((D.cost||{}).demoSet)&&(isNaN(num((D.settings||{}).cap))||isNaN(num((D.settings||{}).tgt))))s+=' <span class="sm">[مثال] الطاقة والهدف ومعيار الهالك هنا قيم المثال لحد ما تكتب قيمك.</span>';
 $('capsum').innerHTML=s;
 $('kt').innerHTML=C.length?C.map(function(r){return '<tr><td>'+E(r.d)+'</td><td>'+r3(r.q)+'</td><td>'+(isNaN(r.cap)?'—':r2(r.cap))+'</td><td>'+(r.util==null?'—':r2(r.util))+'</td><td>'+(isNaN(r.tg)?'—':r2(r.tg))+'</td><td>'+(r.diff==null?'—':r2(r.diff))+'</td></tr>'}).join(''):'<tr><td colspan="6" class="empty">لا يوجد إنتاج بتواريخ في الفترة.</td></tr>'}
function render(){var F=figures();drawKpi(F);drawWaste(F);drawCost(F);drawCap(F)}
function rec(id){return D.waste.filter(function(x){return x.id===id})[0]}
document.addEventListener('input',function(e){var t=e.target;
 if(t.dataset.dens){var vd=t.value.trim();if(vd==='')delete D.cost.dens[t.dataset.dens];else D.cost.dens[t.dataset.dens]=t.value;save();refreshRow(t.dataset.dens);drawCost2(figures());return}
 if(t.dataset.price){var v=t.value.trim();if(v==='')delete D.cost.prices[t.dataset.price];else D.cost.prices[t.dataset.price]=t.value;save();refreshRow(t.dataset.price);drawCost2(figures());return}
 if(t.dataset.sell){if(t.value.trim()==='')delete D.cost.sell[t.dataset.sell];else D.cost.sell[t.dataset.sell]=t.value;save();drawCost2(figures());return}
 if(t.id==='c-extra'){D.cost.extra=t.value;save();drawCost2(figures());return}
 var tr=t.closest&&t.closest('#wt tr');if(!tr||!t.dataset.f)return;var r=rec(tr.dataset.id);if(!r)return;r[t.dataset.f]=t.value;save();var F2=figures();drawKpi(F2);drawWaste2(F2);drawCost2(F2);drawCap(F2)});
/* redraw the computed cells only, so a field being typed in keeps focus */
function drawCost2(F){var ae=document.activeElement,id=ae&&(ae.dataset.price||ae.dataset.sell||ae.id),keep=ae&&ae.value;var sv=ae&&ae.selectionStart;drawCost(F);var nx=ae&&(ae.dataset.price?document.querySelector('[data-price="'+ae.dataset.price+'"]'):ae.dataset.sell?document.querySelector('[data-sell="'+ae.dataset.sell+'"]'):ae.id==='c-extra'?$('c-extra'):null);if(nx){nx.focus();try{nx.setSelectionRange(sv,sv)}catch(x){}}}
function drawWaste2(F){var h=$('wsum');var ae=document.activeElement;var tmp=F;/* summary only */
 var s;if(F.pct==null)s='<span class="sm">لا يوجد إنتاج في الفترة، فلا تُحسب نسبة الهالك.</span>';else{s='نسبة الهالك = '+r3(F.wt)+' ÷ '+r3(F.pt)+' = <b>'+r2(F.pct)+'%</b>';if(isNaN(F.lim))s+=' <span class="sm">(لا يوجد حد مراجعة. اكتبه في صفحة الخلطات والمعدلات.)</span>';else s+=F.over?' <b style="color:#fca5a5">⚠ فوق حد المراجعة ('+r2(F.lim)+'%)</b>':' <span style="color:#86efac">تحت حد المراجعة ('+r2(F.lim)+'%)</span>'}h.innerHTML=s}
document.addEventListener('change',function(e){var t=e.target;var tr=t.closest&&t.closest('#wt tr');if(tr&&t.dataset.f){var r=rec(tr.dataset.id);if(r){r[t.dataset.f]=t.value;save()}}if(t.id==='f-a'||t.id==='f-b'||(tr&&(t.dataset.f==='grade'||t.dataset.f==='date')))render()});
document.addEventListener('click',function(e){var t=e.target;
 if(t.id==='add-w'){var id=uid();D.waste.push({id:id,date:today(),grade:'',qty:'',reason:'',note:''});save();$('f-a').value='';$('f-b').value='';render();var el=$('wt').querySelector('[data-id="'+id+'"] [data-f="qty"]');if(el)el.focus()}
 else if(t.id==='f-x'){$('f-a').value='';$('f-b').value='';render()}
 else if(t.dataset&&t.dataset.del){if(!confirm('حذف سجل الهالك؟'))return;D.waste=D.waste.filter(function(r){return r.id!==t.dataset.del});save();render()}});
var _pr=$('print');if(_pr)_pr.onclick=function(){var a=$('f-a').value,b=$('f-b').value,hasDemo=D.waste.concat(D.deliveries,D.production,D.materials).some(function(r){return r.demo});
 CCSt.report({title:'Station: Waste, Cost and Capacity',name:'station_waste',key:'wc',demo:hasDemo,pages:function(R){
  var F=figures(),C=capRows(F),SG=D.settings,out=[];
  var first=R.sec(1,'Period')+R.kv([['From date',a||'All'],['To date',b||'All']],3)
   +R.sec(2,'Summary')+R.kv([['Production (m3)',String(r3(F.pt))],['Waste (m3)',String(r3(F.wt))],['Waste (%)',F.pct==null?'':String(r2(F.pct))],['Waste review limit (%)',isNaN(F.lim)?'':String(r2(F.lim))],['Review status',F.pct==null||isNaN(F.lim)?'':(F.over?'Above limit':'Within limit')],['Production cost',F.unk||!F.cr.length?'':String(r2(F.tc))],['Waste cost',F.unk||!F.cr.length?'':String(r2(F.tw))]],3);
  var ws=F.W,wh=['Date','Grade','Quantity (m3)','Reason','Note'];
  function wl(r){return [E(r.date),E(gName(r.grade)),E(r.qty),E(r.reason),E(r.note)]}
  var wc=[ws.slice(0,12)];for(var i=12;i<ws.length;i+=30)wc.push(ws.slice(i,i+30));
  wc.forEach(function(c,i){out.push((i===0?first:'')+R.sec(i===0?3:1,i===0?'Waste log':'Waste log (continued)')+R.table(wh,c.length?c.map(wl):[['-']]))});
  var pr=D.materials.map(function(m){return [E(mName(m)),E(m.unit||''),E(D.cost.prices[m.id]||'')]});
  var gr=D.grades.map(function(g){var c=gCost(g),sp=num(D.cost.sell[g.id]),mg=(c.tot!=null&&!isNaN(sp))?sp-c.tot:null;return [E(g.code||''),c.mat==null?'':String(r2(c.mat)),c.tot==null?'':String(r2(c.tot)),E(D.cost.sell[g.id]||''),mg==null?'':String(r2(mg)),(mg==null||!sp)?'':String(r2(mg/sp*100))]});
  out.push(R.sec(1,'Material prices (unit price)')+R.table(['Material','Unit','Price'],pr.length?pr:[['-','','']])+R.kv([['Other cost per m3',E(D.cost.extra||(D.cost.demoExtra||''))]],3)
   +R.sec(2,'Cost per m3 by grade')+R.table(['Grade','Materials / m3','Total / m3','Selling price / m3','Margin / m3','Margin %'],gr.length?gr:[['-','','','','','']])
   +R.sec(3,'Period cost by grade')+R.table(['Grade','Production m3','Production cost','Waste m3','Waste cost'],F.cr.length?F.cr.map(function(r){return [E(r.id?gName(r.id):'(no grade)'),String(r3(r.q)),r.pc==null?'':String(r2(r.pc)),String(r3(r.wq)),r.wc==null?'':String(r2(r.wc))]}):[['-','','','','']]));
  var cc=[C.slice(0,22)];for(var j=22;j<C.length;j+=30)cc.push(C.slice(j,j+30));
  cc.forEach(function(c,j){out.push(R.sec(1,j===0?'Plant capacity use':'Plant capacity use (continued)')+R.table(['Date','Production m3','Max capacity m3/day','Utilization %','Target m3/day','Difference from target'],c.length?c.map(function(r){return [E(r.d),String(r3(r.q)),isNaN(r.cap)?'':String(r2(r.cap)),r.util==null?'':String(r2(r.util)),isNaN(r.tg)?'':String(r2(r.tg)),r.diff==null?'':String(r2(r.diff))]}):[['-','','','','','']]))});
  return out}})};
CCSt.bar(D,'cost',render);
if($('wt')||$('wsum'))render()})();
