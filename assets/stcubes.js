/* Station phase 7: cube sets per delivery (7 / 28 day) with result against the grade's required strength.
   Cube results are READ from the cubes tab (cc-cubes); only the delivery-to-serial link and the required strength are stored here. */
(function(){
var D=CCSt.load(),E=CCSt.esc;
D.cube=D.cube||{};D.cube.req=D.cube.req||{};D.cube.link=D.cube.link||{};D.cube.rows=D.cube.rows||[];
function $(i){return document.getElementById(i)}
function num(v){var n=parseFloat(String(v==null?'':v).replace(/[٠-٩]/g,function(c){return c.charCodeAt(0)-1632}).replace(',','.'));return isFinite(n)?n:NaN}
function r1(x){return Math.round(x*10)/10}
function r2(x){return Math.round(x*100)/100}
function r3(x){return Math.round(x*1000)/1000}
function qtyOf(r){var q=num(r.qty);if(!isNaN(q))return q;var t=num(r.trips),v=num(r.vol);return(!isNaN(t)&&!isNaN(v))?t*v:0}
function gOf(id){return D.grades.filter(function(x){return x.id===id})[0]}
function gName(id){var g=gOf(id);return g?(g.code||'(بدون كود)'):''}
function inR(d){var a=$('f-a').value,b=$('f-b').value;return(!a||(d&&d>=a))&&(!b||(d&&d<=b))}
function hasDemoData(){return D.cube.rows.length>0||D.deliveries.some(function(x){return x.demo})}
function cubeRows(){var rows=[];try{var c=JSON.parse(CCk.g('cc-cubes')||'{}');if(c&&Array.isArray(c.rows))rows=c.rows}catch(e){}
 return rows.concat(D.cube.rows)}
function stren(r){var l=num(r.load),d=num(r.dia);return(l>0&&d>0)?l*1000/(d*d):NaN}
function serials(){var o={};cubeRows().forEach(function(r){var k=String(r.pour||'').trim();if(k)o[k]=1});return Object.keys(o)}
function setFor(serial,age){var v=cubeRows().filter(function(r){return String(r.pour||'').trim()===serial&&num(r.age)===age}).map(stren).filter(isFinite);
 return {n:v.length,avg:v.length?v.reduce(function(a,b){return a+b},0)/v.length:NaN}}
function evalDel(r){var ser=String(D.cube.link[r.id]||'').trim(),req=num(D.cube.req[r.grade]);
 var o={r:r,ser:ser,req:req,s7:{n:0,avg:NaN},s28:{n:0,avg:NaN},res:''};
 if(ser){o.s7=setFor(ser,7);o.s28=setFor(ser,28)}
 o.pct7=(!isNaN(o.s7.avg)&&req>0)?o.s7.avg/req*100:NaN;
 /* اختبار مقاومة = متوسط مكعبين على الأقل (ACI 214R). مكعب واحد مايعملش حكم «مطابق» */
 if(!ser)o.res='unlinked';else if(!(req>0))o.res='noreq';else if(!o.s28.n)o.res='pending';
 else if(o.s28.n<2)o.res='one';else o.res=o.s28.avg>=req?'pass':'fail';
 return o}
var RES={unlinked:['غير مربوط','Not linked','#94a3b8'],noreq:['حدد المقاومة المطلوبة','Set required strength','#fcd34d'],pending:['بانتظار نتيجة 28 يوم','Pending 28 day','#fcd34d'],one:['مكعب واحد — محتاج مكعبين على الأقل','Single cube — need at least 2','#fcd34d'],pass:['مطابق','Pass','#86efac'],fail:['غير مطابق','Fail','#fca5a5']};
function rowsAll(){return D.deliveries.filter(function(r){return r.status!=='ملغي'&&inR(r.date)}).sort(function(a,b){return (b.date||'').localeCompare(a.date||'')||String(b.no||'').localeCompare(String(a.no||''))}).map(evalDel)}
function rowsF(){var c=$('fc').value,p=$('fp').value;return rowsAll().filter(function(o){return(!c||o.r.cn===c)&&(!p||o.r.pn===p)})}
function fmt(x){return isNaN(x)?'—':String(r1(x))}
function csvEsc(v){v=String(v==null?'':v);if(/^[=+\-@\t\r]/.test(v))v="'"+v;return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}
function csvText(){var H=['Date','Delivery No','Client','Project','Grade','Qty m3','Required MPa','Cube serial','Cubes tested 7d','Avg 7d MPa','7d % of required','Cubes tested 28d','Avg 28d MPa','Result'];
 var L=[H.map(csvEsc).join(',')];
 rowsF().forEach(function(o){var r=o.r;L.push([r.date||'',r.no||'',r.cn||'',r.pn||'',gName(r.grade),r3(qtyOf(r)),isNaN(o.req)?'':o.req,o.ser,o.s7.n,isNaN(o.s7.avg)?'':r1(o.s7.avg),isNaN(o.pct7)?'':r1(o.pct7),o.s28.n,isNaN(o.s28.avg)?'':r1(o.s28.avg),RES[o.res][1]].map(csvEsc).join(','))});
 return '\ufeff'+L.join('\r\n')+'\r\n'}
window.CCStCubesCsv=csvText;
function fillFilters(){var all=rowsAll(),cs={},ps={};D.deliveries.forEach(function(r){if(r.cn)cs[r.cn]=1;});
 var c=$('fc').value;D.deliveries.forEach(function(r){if(r.pn&&(!c||r.cn===c))ps[r.pn]=1});
 function f(id,list,cur){var el=$(id);el.innerHTML='<option value="">الكل</option>'+list.sort().map(function(n){return '<option'+(n===cur?' selected':'')+'>'+E(n)+'</option>'}).join('')}
 f('fc',Object.keys(cs),c);var p=$('fp').value;f('fp',Object.keys(ps),Object.keys(ps).indexOf(p)>=0?p:'')}
function drawReq(){var tb=$('rq');if(!D.grades.length){tb.innerHTML='<tr><td colspan="2" class="empty">لا توجد درجات. أضفها من صفحة الخلطات والمعدلات.</td></tr>';return}
 tb.innerHTML=D.grades.map(function(g){return '<tr><td>'+E(g.code||'(بدون كود)')+'</td><td><input inputmode="decimal" data-g="'+E(g.id)+'" value="'+E(D.cube.req[g.id]||'')+'"></td></tr>'}).join('');
 [].forEach.call(tb.querySelectorAll('input'),function(i){i.addEventListener('change',function(){D.cube.req[i.dataset.g]=i.value.trim();CCSt.save(D);render()})})}
function kv(list){return '<div class="kv">'+list.map(function(k){return '<div><small>'+k[0]+'</small><b>'+k[1]+'</b></div>'}).join('')+'</div>'}
function counts(L){var c={pass:0,fail:0,pending:0,unlinked:0,noreq:0};L.forEach(function(o){c[o.res]++});return c}
function dupWarn(){var seen={},dup={};D.deliveries.forEach(function(r){var k=String(D.cube.link[r.id]||'').trim();if(!k)return;if(seen[k])dup[k]=1;seen[k]=1});return Object.keys(dup)}
function render(){fillFilters();var L=rowsF(),c=counts(L);
 $('sers').innerHTML=serials().map(function(s){return '<option value="'+E(s)+'">'}).join('');
 var h=kv([['تسليمات في العرض',L.length],['مطابق',c.pass],['غير مطابق',c.fail],['بانتظار 28 يوم',c.pending],['غير مربوط',c.unlinked],['ناقص مقاومة مطلوبة',c.noreq]]);
 var dw=dupWarn();if(dw.length)h+='<div class="card" style="color:#fcd34d">⚠ نفس رقم المجموعة مربوط بأكتر من تسليم: '+dw.map(E).join('، ')+'. ستتكرر النتيجة لكل تسليم منها.</div>';
 h+='<div class="card"><h3>مكعبات التسليمات</h3><div class="sm" style="margin-bottom:8px">اربط كل تسليم برقم المجموعة التسلسلي الذي كتبته في تبويب المكعبات. تُقرأ النتائج من هناك ولا تُكتب هنا مرة أخرى.</div><div class="tw"><table><thead><tr><th>التاريخ</th><th>الرقم</th><th>العميل</th><th>المشروع</th><th>الدرجة</th><th>المطلوب MPa</th><th>رقم المجموعة</th><th>7 أيام (عدد / متوسط)</th><th>% من المطلوب</th><th>28 يوم (عدد / متوسط)</th><th>النتيجة</th></tr></thead><tbody>'+(L.length?L.map(function(o){var r=o.r,rs=RES[o.res];return '<tr><td>'+E(r.date||'')+'</td><td>'+E(r.no||'')+'</td><td>'+E(r.cn||'')+'</td><td>'+E(r.pn||'')+'</td><td>'+E(gName(r.grade))+'</td><td>'+(isNaN(o.req)?'—':r1(o.req))+'</td><td><input list="sers" data-d="'+E(r.id)+'" value="'+E(o.ser)+'"></td><td>'+o.s7.n+' / '+fmt(o.s7.avg)+'</td><td>'+fmt(o.pct7)+'</td><td>'+o.s28.n+' / '+fmt(o.s28.avg)+'</td><td style="color:'+rs[2]+';font-weight:700">'+rs[0]+'</td></tr>'}).join(''):'<tr><td colspan="11" class="empty">لا توجد تسليمات في الفترة.</td></tr>')+'</tbody></table></div></div>';
 $('pv').innerHTML=h;
 [].forEach.call($('pv').querySelectorAll('input[data-d]'),function(i){i.addEventListener('change',function(){var v=i.value.trim();if(v)D.cube.link[i.dataset.d]=v;else delete D.cube.link[i.dataset.d];CCSt.save(D);render()})})}
function groups(L){var g={};L.forEach(function(o){var k=(o.r.cn||'(بدون عميل)')+'\u0001'+(o.r.pn||'(بدون مشروع)');var s=g[k]=g[k]||{cn:o.r.cn||'(بدون عميل)',pn:o.r.pn||'(بدون مشروع)',n:0,q:0,pass:0,fail:0,pending:0,unlinked:0,noreq:0};s.n++;s.q+=qtyOf(o.r);s[o.res]++});
 return Object.keys(g).sort().map(function(k){return g[k]})}
$('csv').onclick=function(){var t=csvText(),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv;charset=utf-8'}));a.download='station-cubes.csv';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500)};
$('print').onclick=function(){var L=rowsF(),c=counts(L),a=$('f-a').value,b=$('f-b').value,demo=hasDemoData();
 CCSt.report({title:'Station: Cube Quality Report',name:'station_cubes',key:'sq',demo:demo,pages:function(R){
  var o1=R.sec(1,'Scope')+R.kv([['From date',a||'All'],['To date',b||'All'],['Client',E($('fc').value)||'All'],['Project',E($('fp').value)||'All']],2)+R.sec(2,'Summary')+R.kv([['Deliveries',String(L.length)],['Pass',String(c.pass)],['Fail',String(c.fail)],['Pending 28 day',String(c.pending)],['Not linked',String(c.unlinked)],['Required strength missing',String(c.noreq)]],3);
  var G=groups(L);o1+=R.sec(3,'By client and project')+R.table(['Client','Project','Deliveries','m3','Pass','Fail','Pending','Not linked','No required'],G.length?G.map(function(s){return [E(s.cn),E(s.pn),String(s.n),String(r3(s.q)),String(s.pass),String(s.fail),String(s.pending),String(s.unlinked),String(s.noreq)]}):[['-','','','','','','','','']]);
  var out=[o1],head=['Date','No.','Client','Project','Grade','Req. MPa','Serial','7d n / avg','28d n / avg','Result'];
  function row(o){var r=o.r;return [E(r.date||''),E(r.no||''),E(r.cn||''),E(r.pn||''),E(gName(r.grade)),isNaN(o.req)?'':String(r1(o.req)),E(o.ser),o.s7.n+' / '+fmt(o.s7.avg),o.s28.n+' / '+fmt(o.s28.avg),RES[o.res][1]]}
  for(var i=0;i<Math.max(L.length,1);i+=28){var part=L.slice(i,i+28);out.push(R.sec(1,i?'Cube sets (continued)':'Cube sets')+R.table(head,part.length?part.map(row):[['-','','','','','','','','','']]))}
  out[out.length-1]+=R.sec(2,'Basis')+'<p style="font-size:11px">Cube strength = load (kN) x 1000 / (side mm)^2, taken from the Cubes tab records. Result compares the average 28 day strength of the linked set with the required strength entered by the user. It is a simple comparison, not a statistical acceptance check.</p>';
  return out}})};
['f-a','f-b','fc','fp'].forEach(function(id){$(id).addEventListener('change',render)});
$('f-x').onclick=function(){$('f-a').value='';$('f-b').value='';render()};
CCSt.bar(D,'cube',function(){D=CCSt.load();D.cube=D.cube||{};D.cube.req=D.cube.req||{};D.cube.link=D.cube.link||{};D.cube.rows=D.cube.rows||[];drawReq();render()});
drawReq();render()})();
