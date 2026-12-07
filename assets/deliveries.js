/* Station phase 3: deliveries (client, project, grade, m3) and daily production (derived + manual) with material consumption. All values are entered by the user. */
(function(){
var D=CCSt.load(),E=CCSt.esc;
function uid(){return CCSt.uid()}
function save(){CCSt.save(D)}
function $(i){return document.getElementById(i)}
function num(v){var n=parseFloat(String(v==null?'':v).replace(/[٠-٩]/g,function(c){return c.charCodeAt(0)-1632}).replace(',','.'));return isFinite(n)?n:NaN}
function n0(v){var n=num(v);return isNaN(n)?0:n}
function rnd(x){return Math.round(x*1000)/1000}
var ST=['في الطريق','تم التسليم','ملغي'];
function clients(){try{return JSON.parse(CCk.g('cc-clients')||'[]')||[]}catch(e){return[]}}
function qtyOf(r){var q=num(r.qty);if(!isNaN(q))return q;var t=num(r.trips),v=num(r.vol);return(!isNaN(t)&&!isNaN(v))?t*v:0}
function gName(id){var g=D.grades.filter(function(x){return x.id===id})[0];return g?(g.code||'(بدون كود)'):''}
function gOf(id){return D.grades.filter(function(x){return x.id===id})[0]}
function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function nextNo(){var m=0;D.deliveries.forEach(function(r){var k=/(\d+)\s*$/.exec(r.no||'');if(k)m=Math.max(m,+k[1])});return 'D-'+('0000'+(m+1)).slice(-4)}
function gopts(sel,all){return '<option value="">'+(all?'كل الدرجات':'اختر الدرجة')+'</option>'+D.grades.map(function(g){return '<option value="'+g.id+'"'+(g.id===sel?' selected':'')+'>'+E(g.code||'(بدون كود)')+'</option>'}).join('')}
function sopts(sel,all){return '<option value="">'+(all?'كل الحالات':'—')+'</option>'+ST.map(function(s){return '<option'+(s===sel?' selected':'')+'>'+s+'</option>'}).join('')}
var SEL='background:var(--st-fld);color:var(--st-fldt);border:1px solid var(--st-fldb);border-radius:6px;padding:5px;min-width:110px';
function dl(){var f={g:$('f-g').value,s:$('f-s').value,c:$('f-c').value.trim(),a:$('f-a').value,b:$('f-b').value};return f}
function fdel(){var f=dl();return D.deliveries.filter(function(r){return(!f.g||r.grade===f.g)&&(!f.s||r.status===f.s)&&(!f.c||(r.cn||'').indexOf(f.c)>-1)&&(!f.a||(r.date&&r.date>=f.a))&&(!f.b||(r.date&&r.date<=f.b))})}
function fprod(){var f=dl();return D.production.filter(function(r){return(!f.g||r.grade===f.g)&&(!f.a||(r.date&&r.date>=f.a))&&(!f.b||(r.date&&r.date<=f.b))})}
function sortD(a){return a.slice().sort(function(x,y){return (y.date||'').localeCompare(x.date||'')||String(y.no||'').localeCompare(String(x.no||''))})}
/* daily production summary rows */
function summary(){var by={};
 fdel().forEach(function(r){if(r.status==='ملغي')return;var k=(r.date||'')+'|'+(r.grade||'');var s=by[k]=by[k]||{date:r.date||'',grade:r.grade||'',d:0,m:0,n:0};s.d+=qtyOf(r);s.n++});
 fprod().forEach(function(r){var k=(r.date||'')+'|'+(r.grade||'');var s=by[k]=by[k]||{date:r.date||'',grade:r.grade||'',d:0,m:0,n:0};s.m+=qtyOf(r)});
 return Object.keys(by).map(function(k){var s=by[k];s.key=k;s.q=s.d+s.m;return s}).sort(function(a,b){return b.date.localeCompare(a.date)||a.grade.localeCompare(b.grade)})}
function rateOf(s,mid){var o=(D.over[s.key]||{})[mid];var v=(o!==undefined&&o!=='')?num(o):num(((gOf(s.grade)||{}).rates||{})[mid]);return v}
function cons(s,mid){var r=rateOf(s,mid);return isNaN(r)?null:rnd(s.q*r)}
function clientLists(){var cs=clients();$('dl-c').innerHTML=cs.map(function(c){return '<option value="'+E(c.name)+'">'}).join('');}
function projList(cn){var c=clients().filter(function(x){return x.name===cn})[0];$('dl-p').innerHTML=c?(c.projects||[]).map(function(p){return '<option value="'+E(p.name)+'">'}).join(''):''}
function drawFilters(){var g=$('f-g').value;$('f-g').innerHTML=gopts(g,1);$('f-g').value=D.grades.some(function(x){return x.id===g})?g:'';var s=$('f-s').value;$('f-s').innerHTML=sopts(s,1);$('f-s').value=s}
function drawDel(){
 $('dh').innerHTML='<tr><th>الرقم</th><th>التاريخ</th><th>العميل</th><th>المشروع</th><th>الدرجة</th><th>م٣</th><th>رحلات</th><th>حجم الخلاطة م٣</th><th>الخلاطة</th><th>السائق</th><th>الحالة</th><th>ملاحظة</th>'+D.dlFields.map(function(f){return '<th><input data-fn="'+f.id+'" value="'+E(f.name)+'" placeholder="اسم الحقل" style="min-width:90px"> <button class="del" data-delf="'+f.id+'">x</button></th>'}).join('')+'<th></th></tr>';
 var rows=sortD(fdel());
 $('dt').innerHTML=rows.length?rows.map(function(r){var q=qtyOf(r);return '<tr data-id="'+r.id+'"><td><input data-f="no" value="'+E(r.no)+'" style="min-width:80px"></td><td><input type="date" data-f="date" value="'+E(r.date)+'" style="min-width:130px"></td><td><input style="min-width:120px" data-f="cn" list="dl-c" value="'+E(r.cn)+'"></td><td><input style="min-width:120px" data-f="pn" list="dl-p" value="'+E(r.pn)+'"></td><td><select data-f="grade" style="'+SEL+'">'+gopts(r.grade||'')+'</select></td><td><input data-f="qty" value="'+E(r.qty)+'" inputmode="decimal" placeholder="'+(isNaN(num(r.qty))&&q?rnd(q):'')+'" style="min-width:70px"></td><td><input data-f="trips" value="'+E(r.trips)+'" inputmode="decimal" style="min-width:60px"></td><td><input data-f="vol" value="'+E(r.vol)+'" inputmode="decimal" style="min-width:70px"></td><td><input style="min-width:120px" data-f="veh" value="'+E(r.veh)+'"></td><td><input style="min-width:120px" data-f="drv" value="'+E(r.drv)+'"></td><td><select data-f="status" style="'+SEL+'">'+sopts(r.status||'')+'</select></td><td><input style="min-width:120px" data-f="note" value="'+E(r.note)+'"></td>'+D.dlFields.map(function(f){return '<td><input data-x="'+f.id+'" value="'+E((r.x||{})[f.id])+'"></td>'}).join('')+'<td style="white-space:nowrap"><button class="btn" data-note="'+r.id+'" style="padding:2px 8px">سند</button> <button class="del" data-del="'+r.id+'">حذف</button></td></tr>'}).join(''):'<tr><td colspan="'+(13+D.dlFields.length)+'" class="empty">لم تُسجَّل تسليمات بعد. اضغط "+ تسليم".</td></tr>';
 var tot={};fdel().forEach(function(r){if(r.status==='ملغي')return;var k=r.grade||'';var t=tot[k]=tot[k]||{n:0,q:0};t.n++;t.q+=qtyOf(r)});
 var ks=Object.keys(tot);$('dsum').innerHTML=ks.length?ks.map(function(k){return '<tr><td>'+E(k?gName(k):'(بدون درجة)')+'</td><td>'+tot[k].n+'</td><td>'+rnd(tot[k].q)+'</td></tr>'}).join('')+(ks.length>1?'<tr><td><b>الإجمالي</b></td><td><b>'+ks.reduce(function(a,k){return a+tot[k].n},0)+'</b></td><td><b>'+rnd(ks.reduce(function(a,k){return a+tot[k].q},0))+'</b></td></tr>':''):'<tr><td colspan="3" class="empty">لا توجد تسليمات (الملغي غير محسوب).</td></tr>'}
function drawProd(){var rows=sortD(fprod());
 $('pt').innerHTML=rows.length?rows.map(function(r){return '<tr data-id="'+r.id+'"><td><input type="date" data-f="date" value="'+E(r.date)+'" style="min-width:130px"></td><td><select data-f="grade" style="'+SEL+'">'+gopts(r.grade||'')+'</select></td><td><input data-f="qty" value="'+E(r.qty)+'" inputmode="decimal" style="min-width:70px"></td><td><input data-f="trips" value="'+E(r.trips)+'" inputmode="decimal" style="min-width:60px"></td><td><input data-f="vol" value="'+E(r.vol)+'" inputmode="decimal" style="min-width:70px"></td><td><input data-f="note" value="'+E(r.note)+'"></td><td><button class="del" data-delp="'+r.id+'">حذف</button></td></tr>'}).join(''):'<tr><td colspan="7" class="empty">لا يوجد إنتاج يدوي. الإنتاج المرتبط بعميل يُحسب من التسليمات.</td></tr>'}
function drawSum(){var S=summary(),M=D.materials;
 $('sh').innerHTML='<tr><th>التاريخ</th><th>الدرجة</th><th>من التسليمات م٣</th><th>إنتاج يدوي م٣</th><th>الإجمالي م٣</th>'+M.map(function(m){return '<th>'+E(m.name||'خامة')+(m.unit?' <span class="sm" style="color:#dbeafe">('+E(m.unit)+')</span>':'')+'</th>'}).join('')+'</tr>';
 $('st').innerHTML=S.length?S.map(function(s){return '<tr data-k="'+E(s.key)+'"><td>'+E(s.date||'—')+'</td><td>'+E(s.grade?gName(s.grade):'(بدون درجة)')+'</td><td>'+rnd(s.d)+'</td><td>'+rnd(s.m)+'</td><td><b>'+rnd(s.q)+'</b></td>'+M.map(function(m){var o=(D.over[s.key]||{})[m.id];var r=num(((gOf(s.grade)||{}).rates||{})[m.id]);var c=cons(s,m.id);return '<td><div data-c="'+m.id+'">'+(c==null?'<span class="sm">—</span>':c)+'</div><input data-o="'+m.id+'" value="'+E(o)+'" inputmode="decimal" placeholder="'+(isNaN(r)?'معدل':r)+'" title="معدل فعلي لهذا اليوم (اختياري). فارغ = معدل الدرجة" style="min-width:60px;margin-top:3px"></td>'}).join('')+'</tr>'}).join(''):'<tr><td colspan="'+(5+M.length)+'" class="empty">لا يوجد إنتاج في هذه الفترة.</td></tr>'}
function render(){drawFilters();clientLists();drawDel();drawProd();drawSum()}
function rec(a,id){return a.filter(function(x){return x.id===id})[0]}
document.addEventListener('input',function(e){var t=e.target;if(!t.matches('input,select'))return;
 if(t.dataset.fn){var f=D.dlFields.filter(function(x){return x.id===t.dataset.fn})[0];if(f){f.name=t.value;save()}return}
 if(t.dataset.o){var tr=t.closest('tr'),k=tr.dataset.k;D.over[k]=D.over[k]||{};if(t.value==='')delete D.over[k][t.dataset.o];else D.over[k][t.dataset.o]=t.value;save();var s=summary().filter(function(x){return x.key===k})[0];if(s){var c=cons(s,t.dataset.o);tr.querySelector('[data-c="'+t.dataset.o+'"]').innerHTML=c==null?'<span class="sm">—</span>':c}return}
 var tr=t.closest('#dt tr, #pt tr');if(!tr)return;var isD=!!t.closest('#dt');var r=rec(isD?D.deliveries:D.production,tr.dataset.id);if(!r)return;
 if(t.dataset.f){r[t.dataset.f]=t.value;if(isD&&t.dataset.f==='cn'){projList(t.value);var c=clients().filter(function(x){return x.name===t.value})[0];r.cid=c?c.id:''}if(isD&&t.dataset.f==='pn'){var c2=clients().filter(function(x){return x.name===r.cn})[0];var p=c2&&(c2.projects||[]).filter(function(x){return x.name===t.value})[0];r.pid=p?p.id:''}}
 else if(t.dataset.x){r.x=r.x||{};r.x[t.dataset.x]=t.value}
 save();drawSum();if(isD)drawTotals()});
function drawTotals(){var tmp=document.createElement('tbody');/* totals only */var tot={};fdel().forEach(function(r){if(r.status==='ملغي')return;var k=r.grade||'';var t=tot[k]=tot[k]||{n:0,q:0};t.n++;t.q+=qtyOf(r)});var ks=Object.keys(tot);$('dsum').innerHTML=ks.length?ks.map(function(k){return '<tr><td>'+E(k?gName(k):'(بدون درجة)')+'</td><td>'+tot[k].n+'</td><td>'+rnd(tot[k].q)+'</td></tr>'}).join('')+(ks.length>1?'<tr><td><b>الإجمالي</b></td><td><b>'+ks.reduce(function(a,k){return a+tot[k].n},0)+'</b></td><td><b>'+rnd(ks.reduce(function(a,k){return a+tot[k].q},0))+'</b></td></tr>':''):'<tr><td colspan="3" class="empty">لا توجد تسليمات (الملغي غير محسوب).</td></tr>'}
document.addEventListener('focusin',function(e){var t=e.target;if(t.dataset&&t.dataset.f==='cn')projList(t.value);if(t.dataset&&t.dataset.f==='pn'){var tr=t.closest('tr');var r=tr&&rec(D.deliveries,tr.dataset.id);if(r)projList(r.cn)}});
document.addEventListener('change',function(e){var t=e.target;if(['f-g','f-s','f-c','f-a','f-b'].indexOf(t.id)>-1)render();else if(t.dataset&&t.dataset.f==='grade'||t.dataset&&t.dataset.f==='date'||t.dataset&&t.dataset.f==='status')render()});
document.addEventListener('click',function(e){var t=e.target;
 if(t.id==='add-d'){var id=uid();D.deliveries.push({id:id,date:today(),no:nextNo(),cn:'',pn:'',grade:'',qty:'',trips:'',vol:'',veh:'',drv:'',status:'',note:'',x:{}});save();['f-g','f-s','f-c','f-a','f-b'].forEach(function(i){$(i).value=''});render();var el=$('dt').querySelector('[data-id="'+id+'"] [data-f=cn]');if(el)el.focus()}
 else if(t.id==='add-p'){var pid=uid();D.production.push({id:pid,date:today(),grade:'',qty:'',trips:'',vol:'',note:''});save();render()}
 else if(t.id==='add-f'){D.dlFields.push({id:uid(),name:''});save();render();var a=$('dh').querySelectorAll('input[data-fn]');if(a.length)a[a.length-1].focus()}
 else if(t.id==='f-x'){['f-g','f-s','f-c','f-a','f-b'].forEach(function(i){$(i).value=''});render()}
 else if(t.dataset&&t.dataset.del){if(!confirm('حذف التسليم؟'))return;D.deliveries=D.deliveries.filter(function(r){return r.id!==t.dataset.del});save();render()}
 else if(t.dataset&&t.dataset.delp){if(!confirm('حذف سجل الإنتاج؟'))return;D.production=D.production.filter(function(r){return r.id!==t.dataset.delp});save();render()}
 else if(t.dataset&&t.dataset.delf){if(!confirm('حذف الحقل وقيمه من كل التسليمات؟'))return;D.dlFields=D.dlFields.filter(function(f){return f.id!==t.dataset.delf});D.deliveries.forEach(function(r){if(r.x)delete r.x[t.dataset.delf]});save();render()}
 else if(t.dataset&&t.dataset.note){var r=rec(D.deliveries,t.dataset.note);if(r)printNote(r)}});
function printNote(r){CCSt.report({title:'Delivery Note',name:'delivery_'+(r.no||'note'),key:'dn',demo:!!r.demo,pages:function(R){var g=gOf(r.grade)||{};
 return [R.sec(1,'Delivery')+R.kv([['Delivery no.',r.no],['Date',r.date],['Status',r.status],['Client',r.cn],['Project',r.pn],['Grade / mix',g.code||''],['Quantity (m3)',qtyOf(r)?String(rnd(qtyOf(r))):''],['Trips x mixer volume (m3)',(r.trips||r.vol)?(r.trips||'-')+' x '+(r.vol||'-'):''],['Vehicle no.',r.veh],['Driver',r.drv]],3)
  +(D.dlFields.length?R.sec(2,'Additional')+R.kv(D.dlFields.map(function(f){return [f.name||'-',(r.x||{})[f.id]]}),3):'')
  +R.sec(D.dlFields.length?3:2,'Notes')+'<div class="rem" style="min-height:50px">'+E(r.note||'')+'</div>'+R.sec(D.dlFields.length?4:3,'Receiver')+'<div class="rem" style="min-height:70px">Name / signature:</div>']}})}
$('print').onclick=function(){var f=dl(),hasDemo=fdel().concat(fprod()).some(function(r){return r.demo});
 CCSt.report({title:'Station: Deliveries and Daily Production',name:'station_deliveries',key:'dl',demo:hasDemo,pages:function(R){
  var rows=sortD(fdel()),S=summary(),M=D.materials;
  var tot={};rows.forEach(function(r){if(r.status==='ملغي')return;var k=r.grade||'';var t=tot[k]=tot[k]||{n:0,q:0};t.n++;t.q+=qtyOf(r)});var ks=Object.keys(tot);
  var first=R.sec(1,'Filter')+R.kv([['Grade',f.g?gName(f.g):'All'],['Status',f.s||'All'],['Client contains',f.c||'All'],['From date',f.a||'All'],['To date',f.b||'All']],3)
   +R.sec(2,'Totals by grade (cancelled not counted)')+R.table(['Grade','Deliveries','Total m3'],ks.length?ks.map(function(k){return [E(k?gName(k):'(no grade)'),String(tot[k].n),String(rnd(tot[k].q))]}):[['-','','']]);
  var hd=['No.','Date','Client','Project','Grade','m3','Vehicle','Driver','Status','Note'].concat(D.dlFields.map(function(x){return E(x.name||'-')}));
  function ln(r){return [E(r.no),E(r.date),E(r.cn),E(r.pn),E(gName(r.grade)),qtyOf(r)?String(rnd(qtyOf(r))):'',E(r.veh),E(r.drv),E(r.status),E(r.note)].concat(D.dlFields.map(function(x){return E((r.x||{})[x.id])}))}
  var out=[],ch=[],i0=0;ch.push(rows.slice(0,20));i0=20;for(var i=i0;i<rows.length;i+=30)ch.push(rows.slice(i,i+30));
  ch.forEach(function(c,i){out.push((i===0?first:'')+R.sec(i===0?3:1,i===0?'Deliveries':'Deliveries (continued)')+R.table(hd,c.length?c.map(ln):[['-']]))});
  var sh=['Date','Grade','From deliveries m3','Manual m3','Total m3'].concat(M.map(function(m){return E(m.name||'-')+(m.unit?' ('+E(m.unit)+')':'')}));
  function sl(s){return [E(s.date),E(gName(s.grade)),String(rnd(s.d)),String(rnd(s.m)),String(rnd(s.q))].concat(M.map(function(m){var c=cons(s,m.id);return c==null?'':String(c)}))}
  var per2=30,sc=[];for(var j=0;j<S.length;j+=per2)sc.push(S.slice(j,j+per2));if(!sc.length)sc.push([]);
  sc.forEach(function(c,j){out.push(R.sec(1,j===0?'Daily production and material consumption':'Daily production (continued)')+R.table(sh,c.length?c.map(sl):[['-']]))});
  return out}})};
CCSt.bar(D,'deliv',render);
render()})();
