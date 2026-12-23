/* Station phase 2: incoming materials log. Materials come from the user's own list (station page). */
(function(){
var D=CCSt.load();
function uid(){return CCSt.uid()}
function save(){CCSt.save(D)}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')}
function $(i){return document.getElementById(i)}
function matName(id){var m=D.materials.filter(function(x){return x.id===id})[0];return m?(m.name||'(بدون اسم)'):''}
function matUnit(id){var m=D.materials.filter(function(x){return x.id===id})[0];return m?(m.unit||''):''}
function num(v){var n=parseFloat(String(v==null?'':v).replace(/[٠-٩]/g,function(c){return c.charCodeAt(0)-1632}).replace(',','.'));return isFinite(n)?n:0}
function filtered(){var m=$('f-m').value,a=$('f-a').value,b=$('f-b').value;return D.inward.filter(function(r){return(!m||r.mat===m)&&(!a||(r.date&&r.date>=a))&&(!b||(r.date&&r.date<=b))})}
function opts(sel){return '<option value="">'+(sel===undefined?'كل الخامات':'اختر الخامة')+'</option>'+D.materials.map(function(m){return '<option value="'+m.id+'"'+(m.id===sel?' selected':'')+'>'+esc(m.name||'(بدون اسم)')+'</option>'}).join('')}
function sums(){var rows=filtered(),by={};rows.forEach(function(r){if(!r.mat)return;var s=by[r.mat]=by[r.mat]||{n:0,q:0};s.n++;s.q+=num(r.qty)});
 var ids=Object.keys(by);$('sum').innerHTML=ids.length?ids.map(function(id){return '<tr><td>'+esc(matName(id))+'</td><td>'+esc(matUnit(id))+'</td><td>'+by[id].n+'</td><td>'+(Math.round(by[id].q*1000)/1000)+'</td></tr>'}).join(''):'<tr><td colspan="4" class="empty">لا توجد شحنات.</td></tr>'}
function fillLists(){function uni(k){var m={},o=[];D.inward.forEach(function(r){var x=String(r[k]||'').trim();if(x&&!m[x]){m[x]=1;o.push(x)}});return o.sort(function(a,b){return a.localeCompare(b,'ar')})}
 var e1=$('dl-iveh'),e2=$('dl-isup');if(e1)e1.innerHTML=uni('veh').map(function(x){return '<option value="'+esc(x)+'">'}).join('');
 if(e2)e2.innerHTML=uni('sup').map(function(x){return '<option value="'+esc(x)+'">'}).join('')}
function render(keepFilter){
 var fm=$('f-m').value;$('f-m').innerHTML=opts();$('f-m').value=D.materials.some(function(m){return m.id===fm})?fm:'';
 $('nomat').style.display=D.materials.length?'none':'block';
 $('rh').innerHTML='<tr><th>التاريخ</th><th>الخامة</th><th>الوحدة</th><th>الكمية</th><th>رقم السيارة</th><th>المورد</th><th>رقم البوليصة</th><th>ملاحظة</th>'+D.inFields.map(function(f){return '<th><input data-fn="'+f.id+'" value="'+esc(f.name)+'" placeholder="اسم الحقل" style="min-width:90px"> <button class="del" data-delf="'+f.id+'">x</button></th>'}).join('')+'<th></th></tr>';
 var rows=filtered().slice().sort(function(a,b){return (b.date||'').localeCompare(a.date||'')});
 fillLists();
 $('rt').innerHTML=rows.length?rows.map(function(r){return '<tr data-id="'+r.id+'"><td><input type="date" data-f="date" value="'+esc(r.date)+'" style="min-width:130px"></td><td><select data-f="mat" style="background:var(--st-fld);color:var(--st-fldt);border:1px solid var(--st-fldb);border-radius:6px;padding:5px;min-width:110px">'+opts(r.mat||'')+'</select></td><td class="u">'+esc(matUnit(r.mat))+'</td><td><input data-f="qty" value="'+esc(r.qty)+'" inputmode="decimal"></td><td><input data-f="veh" list="dl-iveh" value="'+esc(r.veh)+'"></td><td><input data-f="sup" list="dl-isup" value="'+esc(r.sup)+'"></td><td><input data-f="bill" value="'+esc(r.bill)+'"></td><td><input data-f="note" value="'+esc(r.note)+'"></td>'+D.inFields.map(function(f){return '<td><input data-x="'+f.id+'" value="'+esc((r.x||{})[f.id])+'"></td>'}).join('')+'<td><button class="del" data-del="'+r.id+'">حذف</button></td></tr>'}).join(''):'<tr><td colspan="'+(9+D.inFields.length)+'" class="empty">لم تُسجَّل شحنات بعد. اضغط "+ شحنة واردة".</td></tr>';
 sums()}
function rec(id){return D.inward.filter(function(r){return r.id===id})[0]}
document.addEventListener('input',function(e){var t=e.target;if(!t.matches('input,select'))return;
 if(t.dataset.fn){var f=D.inFields.filter(function(x){return x.id===t.dataset.fn})[0];if(f){f.name=t.value;save()}return}
 var tr=t.closest('#rt tr');if(!tr)return;var r=rec(tr.dataset.id);if(!r)return;
 if(t.dataset.f){r[t.dataset.f]=t.value;if(t.dataset.f==='mat'){tr.querySelector('.u').textContent=matUnit(t.value)}}else if(t.dataset.x){r.x=r.x||{};r.x[t.dataset.x]=t.value}
 save();sums()});
document.addEventListener('change',function(e){var t=e.target;if(t.id==='f-m'||t.id==='f-a'||t.id==='f-b')render()});
document.addEventListener('click',function(e){var t=e.target;
 if(t.id==='add-r'){if(!D.materials.length){$('nomat').style.display='block';return}var today=new Date();var d=today.getFullYear()+'-'+('0'+(today.getMonth()+1)).slice(-2)+'-'+('0'+today.getDate()).slice(-2);D.inward.push({id:uid(),date:d,mat:'',qty:'',veh:'',sup:'',bill:'',note:'',x:{}});save();$('f-m').value='';$('f-a').value='';$('f-b').value='';render();var s=$('rt').querySelector('[data-id="'+D.inward[D.inward.length-1].id+'"] select');if(s)s.focus()}
 else if(t.id==='add-f'){D.inFields.push({id:uid(),name:''});save();render();var i=$('rh').querySelector('input[data-fn]:last-of-type');var all=$('rh').querySelectorAll('input[data-fn]');if(all.length)all[all.length-1].focus()}
 else if(t.id==='f-x'){$('f-m').value='';$('f-a').value='';$('f-b').value='';render()}
 else if(t.dataset&&t.dataset.del){if(window.PQRO&&PQRO.noDel&&PQRO.noDel()){PQRO.deny();return}if(!confirm('حذف الشحنة؟'))return;D.inward=D.inward.filter(function(r){return r.id!==t.dataset.del});save();render()}
 else if(t.dataset&&t.dataset.delf){if(window.PQRO&&PQRO.noDel&&PQRO.noDel()){PQRO.deny();return}if(!confirm('حذف الحقل وقيمه من كل الشحنات؟'))return;D.inFields=D.inFields.filter(function(f){return f.id!==t.dataset.delf});D.inward.forEach(function(r){if(r.x)delete r.x[t.dataset.delf]});save();render()}});

$('print').onclick=function(){var E=CCSt.esc,rows=filtered().slice().sort(function(a,b){return (b.date||'').localeCompare(a.date||'')}),hasDemo=rows.some(function(r){return r.demo});
 var fm=$('f-m').value,fa=$('f-a').value,fb=$('f-b').value;
 CCSt.report({title:'Station: Incoming Materials Log',name:'station_incoming',key:'in',demo:hasDemo,pages:function(R){
  var by={};rows.forEach(function(r){if(!r.mat)return;var s=by[r.mat]=by[r.mat]||{n:0,q:0};s.n++;s.q+=num(r.qty)});
  var ids=Object.keys(by);
  var head=['Date','Material','Unit','Quantity','Vehicle no.','Supplier','Waybill no.','Note'].concat(D.inFields.map(function(f){return E(f.name||'-')}));
  function line(r){return [E(r.date),E(matName(r.mat)),E(matUnit(r.mat)),E(r.qty),E(r.veh),E(r.sup),E(r.bill),E(r.note)].concat(D.inFields.map(function(f){return E((r.x||{})[f.id])}))}
  var first=R.sec(1,'Filter')+R.kv([['Material',fm?matName(fm):'All'],['From date',fa||'All'],['To date',fb||'All']],3)
   +R.sec(2,'Totals by material')+R.table(['Material','Unit','Shipments','Total quantity'],ids.length?ids.map(function(id){return [E(matName(id)),E(matUnit(id)),String(by[id].n),String(Math.round(by[id].q*1000)/1000)]}):[['-','','','']]);
  var per=22,chunks=[];for(var i=0;i<rows.length;i+=per)chunks.push(rows.slice(i,i+per));if(!chunks.length)chunks.push([]);
  var out=[];chunks.forEach(function(ch,i){var tb=R.table(head,ch.length?ch.map(line):[['-']]);out.push((i===0?first:'')+R.sec(i===0?3:1,i===0?'Incoming shipments':'Incoming shipments (continued)')+tb)});
  return out}})};
/* سطر التوضيح تحت الجدول: بيتغيّر حسب الدور — أمين المخزن مالوش دعوة بصفحة الخلطات ولا الحقول الإضافية ولا الحذف */
function myRole(){try{var em=(JSON.parse(CCk.g('cc_fb_auth')||'{}').e||'').toLowerCase();
 var c=JSON.parse(CCk.g('cc-pq-cache:me:'+em)||'null');return (c&&c.v&&c.v.role)||''}catch(e){return''}}
function note(){var el=document.getElementById('in-note');if(!el)return;
 var r=myRole(),store=false;
 try{store=!!(window.RP&&RP.storeOnly&&RP.storeOnly({role:r,xroles:[]}))}catch(e){store=(r==='storekeeper')}
 if(store)el.textContent='كل شحنة داخلة تتسجل هنا: الخامة والكمية ورقم السيارة والمورد. الحفظ بيتم أول ما تكتب وبيتزامن مع باقي الأجهزة. تقدر تعدّل أي سجل، والحذف مش متاح لدورك — لو سجل اتكتب غلط عدّله، ولو لازم يتشال كلّم مدير المحطة.';
 else el.textContent='الخامات من قائمة المحطة في صفحة «الخلطات والمعدلات». الحقول الإضافية تضيفها أنت وتظهر كأعمدة. الحفظ بيتم أول ما تكتب وبيتزامن مع باقي الأجهزة.'}
CCSt.bar(D,'inward',render);note();
setTimeout(note,1500);setTimeout(note,3500);
render()})();
