/* اخطار تسليم خرسانة (delivery notice): printed per truck, rides with the driver, matching the plant's paper notice.
   Auto-filled from the truck + pour. Number, cement type, material, pump no. are saved on the truck doc (notice).
   QR opens the truck on the live board so the site technician confirms arrival and the handover (client / neutral lab). */
(function(){
var root=document.getElementById('pq-root');
var me=null,pours=[],trucks=[],curP=null,curT=null,nt={};
function esc(s){return PQ.esc(s)}
function num(v){var x=parseFloat(String(v==null?'':v).replace(/[٠-٩]/g,function(c){return c.charCodeAt(0)-1632}).replace(',','.'));return isFinite(x)?x:null}
function r2(x){return x==null?'':String(Math.round(x*100)/100)}
function canE(){var r=PQ.role();return r==='manager'||r==='quality'||r==='dispatcher'||PQ.can('registerPour')===1}
function loadP(){return PQ.listColl(PQ.labPath()+'/pq_pours',500).then(function(ps){pours=ps.sort(function(a,b){return(b.date||'').localeCompare(a.date||'')}).slice(0,60)})}
function loadT(p){return PQ.listColl(PQ.labPath()+'/pq_pours/'+p._id+'/trucks',100).then(function(ts){trucks=ts.sort(function(a,b){return(+a.no||0)-(+b.no||0)})})}
function logAt(t,s){var l=(t.stateLog||[]).filter(function(x){return x.s===s})[0];return l?(l.at||''):''}
function prevQty(){var s=0;trucks.forEach(function(x){if((+x.no||0)<(+curT.no||0)&&!x.rejected){var q=num(x.qty);if(q)s+=q}});return s}
function defaults(){var f=curP.f||{};var n=curT.notice||{};
 nt={no:n.no!=null?n.no:(String(curP.disp||curP._id).replace(/\s+/g,'')+'-'+curT.no),cementType:n.cementType!=null?n.cementType:(f.cement||''),material:n.material!=null?n.material:'خرسانة جاهزة',pumpNo:n.pumpNo||''}}
function vals(){var f=curP.f||{};var q=num(curT.qty),pv=prevQty();var d=curP.date||'';
 return{date:d,client:f.client||'',project:f.project||'',driver:curT.driver||'',cement:nt.cementType,conc:curT.mixId||f.mix||'',material:nt.material,element:f.structure||'',method:curT.castMethod||'',pump:nt.pumpNo,
  mixNo:curT.mixId||f.mix||'',truckNo:curT.plate?(curT.no+' · '+curT.plate):curT.no,dep:logAt(curT,'left'),arr:logAt(curT,'arrived'),ret:logAt(curT,'returned'),
  qty:q,prev:pv,total:q!=null?pv+q:null}}
function drawPick(){var h='<div class="pq-card"><h2>اخطار تسليم خرسانة</h2><p class="pq-mut">اختر الصبة، وسيظهر الاخطار تحتها لكل خلاطة للطباعة.</p>';
 if(!pours.length)h+='<p class="pq-mut">لا صبات مسجلة.</p>';
 h+='<div class="pq-grid c3">'+pours.map(function(p){var on=curP&&curP._id===p._id;return '<button class="pq-btn '+(on?'':'ghost ')+'sm" data-p="'+p._id+'" style="text-align:right"><b>'+esc(p.disp||p._id)+'</b> · '+esc(p.site||'')+'<br><span class="'+(on?'':'pq-mut')+'">'+esc(p.date||'')+' · '+esc((p.f&&p.f.client)||'')+'</span></button>'}).join('')+'</div></div><div id="nt-sec"></div>';
 root.innerHTML=h;[].forEach.call(root.querySelectorAll('[data-p]'),function(b){b.onclick=function(){pickPour(pours.filter(function(x){return x._id===b.dataset.p})[0])}})}
function msg(t,bad){var s=document.getElementById('nt-sec');if(s)s.innerHTML='<div class="pq-card"'+(bad?' style="border:1px solid #dc2626;background:#fef2f2;color:#991b1b"':'')+'><p style="margin:0">'+esc(t)+'</p></div>'}
function pickPour(p,wantTruck){curP=p;curT=null;drawPick();msg('جاري تحميل خلاطات الصبة...');var s=document.getElementById('nt-sec');if(s)s.scrollIntoView({behavior:'smooth',block:'nearest'});
 loadT(p).then(function(){showTrucks(wantTruck)}).catch(function(e){msg('تعذر تحميل خلاطات الصبة: '+((e&&e.message)||e),1)})}
function showTrucks(want){var sec=document.getElementById('nt-sec');if(!sec)return;
 if(!trucks.length){msg('الصبة '+(curP.disp||curP._id)+' لا توجد خلاطات مسجلة على هذه الصبة، ويُنشأ الاخطار لكل خلاطة. سجّل خلاطة على الصبة من «الصبات المباشرة» أو من ورقة الصبة ثم سيظهر هنا.');return}
 var h='<div class="pq-card"><h3 style="margin:0 0 8px">خلاطات الخرسانة صبة '+esc(curP.disp||curP._id)+'</h3><div class="pq-grid c4" id="nt-tr">'+trucks.map(function(t){return '<button class="pq-btn ghost sm" data-t="'+esc(t.no)+'" style="text-align:right"><b>#'+esc(t.no)+' · '+esc(t.plate||'')+'</b><br><span class="pq-mut">'+esc(t.qty||'')+' م³ · '+esc(t.driver||'')+'</span></button>'}).join('')+'</div></div><div id="nt-form"></div>';
 sec.innerHTML=h;
 function sel(t){curT=t;defaults();[].forEach.call(sec.querySelectorAll('[data-t]'),function(b){b.className='pq-btn sm'+(String(t.no)===b.dataset.t?'':' ghost')});drawForm()}
 [].forEach.call(sec.querySelectorAll('[data-t]'),function(b){b.onclick=function(){sel(trucks.filter(function(x){return String(x.no)===b.dataset.t})[0])}});
 sel((want&&trucks.filter(function(x){return String(x.no)===String(want)})[0])||trucks[0])}
function line(l,v,w){return '<div style="display:flex;gap:6px;align-items:baseline;border-bottom:1px dotted #555;padding:2px 0;'+(w?'flex:'+w:'')+'"><b style="white-space:nowrap">'+l+' :</b><span style="font-weight:700">'+esc(v==null?'':v)+'</span></div>'}
function trow(l,v){return '<tr><td style="width:56%;background:#f6f8fb"><b>'+l+'</b></td><td class="fp-mono">'+esc(v==null?'':v)+'</td></tr>'}
function paperHtml(url){var v=vals(),i=window.__fpi||{};var tk=curT.ticket;
 var dd=String(v.date||'').split('-');var dtx=dd.length===3?dd[2]+' / '+dd[1]+' / '+dd[0]:v.date;
 var h='<div class="nt-page" data-cc-skip="1" dir="rtl">'
 +'<div style="display:flex;justify-content:space-between;align-items:center"><div style="text-align:right;font-weight:800;color:#1e3a5f;line-height:1.35;font-size:15px">'+esc(i.name||'White Sea Mix')+'<div style="font-size:10px;color:#475569;font-weight:600;direction:ltr">READY MIX CONCRETE &amp; CEMENT PRODUCTS</div>'+((i.addr||i.phone)?'<div style="font-size:9.5px;color:#334155;font-weight:600">'+esc(i.addr||'')+(i.addr&&i.phone?' · ':'')+(i.phone?esc(i.phone):'')+'</div>':'')+'</div>'
 +'<div style="text-align:center"><div style="font-size:20px;font-weight:800;border-bottom:2px solid #111;padding:0 14px 2px">اخطار تسليم خرسانة</div><div class="fp-mono" style="color:#b91c1c;font-size:20px;margin-top:4px;letter-spacing:1px;direction:ltr">'+esc(nt.no)+'</div></div>'
 +'<div style="text-align:left">'+(i.logo?'<img src="'+esc(PQ.imgUrl(i.logo))+'" style="height:50px" alt="">':'')+'<div id="nt-qr" style="margin-top:2px"></div></div></div>'
 +'<div style="display:flex;justify-content:space-between;margin-top:8px;font-size:12.5px">'+line('التاريخ',dtx)+'</div>'
 +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:0 24px;font-size:12.5px">'+line('اسم العميل',v.client)+line('اسم السائق',v.driver)+'</div>'
 +'<div style="font-size:12.5px">'+line('العملية',v.project)+'</div>'
 +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px;align-items:start">'
 +'<table class="fp-tb" style="font-size:11.5px"><tbody>'+trow('رقم الخلطة',v.mixNo)+trow('رقم النقلة',v.truckNo)+trow('وقت القيام من المحطة',v.dep)+trow('وقت الوصول إلى الموقع',v.arr)+trow('وقت العودة إلى المحطة',v.ret)+'</tbody></table>'
 +'<table class="fp-tb" style="font-size:11.5px"><tbody>'+trow('نوع الأسمنت',v.cement)+trow('نوع الخرسانة',v.conc)+trow('نوع المادة',v.material)+trow('العنصر المصبوب',v.element)+trow('طريقة الصب',v.method)+trow('رقم المضخة',v.pump)+'</tbody></table></div>'
 +'<table class="fp-tb" style="margin-top:8px;font-size:12px"><thead><tr><th>كمية النقلة (م³)</th><th>السابق تسليمه (م³)</th><th>إجمالي المسلم (م³)</th></tr></thead><tbody><tr><td class="fp-mono" style="height:26px">'+esc(r2(v.qty))+'</td><td class="fp-mono">'+esc(r2(v.prev))+'</td><td class="fp-mono">'+esc(r2(v.total))+'</td></tr></tbody></table>'
 +'<div style="margin-top:8px;font-size:12.5px;display:flex;gap:18px;align-items:center;flex-wrap:wrap"><b>تسليم الاخطار إلى :</b><span>'+(tk&&tk.to==='client'?'&#9745;':'&#9744;')+' العميل</span><span>'+(tk&&tk.to==='lab'?'&#9745;':'&#9744;')+' المختبر المحايد</span><span>الاسم: <b>'+esc(tk&&tk.name||'.................')+'</b></span><span>الوقت: <b>'+esc(tk&&tk.at||'.........')+'</b></span></div>'
 +'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:12px;font-size:12px;font-weight:800">'+['مسئول المعمل','مسئول المحطة','العميل ( مستلم الخرسانة )'].map(function(r){return '<div>'+r+'<div style="font-weight:600;margin-top:8px">الاسم : ........................</div><div style="font-weight:600;margin-top:8px">التوقيع : ......................</div></div>'}).join('')+'</div>'
 +'<div style="font-size:9px;color:#64748b;margin-top:6px;display:flex;justify-content:space-between"><span>امسح الـ QR لتأكيد الوصول وفتح سجل الصبة</span><span>White Sea Mix</span></div></div>';
 return h}
function drawForm(){var e=canE();
 var h='<div class="pq-card"><div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px"><h2 style="margin:0">اخطار تسليم - خلاطة #'+esc(curT.no)+' · '+esc(curT.plate||'')+'</h2></div>'
 +'<p class="pq-mut" style="margin:6px 0">الباقي (العميل، العملية، الخلطة، السائق، الأوقات، الكميات) يُعبَّأ تلقائيا من الصبة والخلاطة واللوحة الحية.</p>'
 +'<div class="pq-grid c4"><div class="pq-f"><label>رقم الاخطار</label><input id="n-no" value="'+esc(nt.no)+'" '+(e?'':'disabled')+'></div>'
 +'<div class="pq-f"><label>نوع الأسمنت</label><input id="n-ce" value="'+esc(nt.cementType)+'" '+(e?'':'disabled')+'></div>'
 +'<div class="pq-f"><label>نوع المادة</label><input id="n-ma" value="'+esc(nt.material)+'" '+(e?'':'disabled')+'></div>'
 +'<div class="pq-f"><label>رقم المضخة</label><input id="n-pu" value="'+esc(nt.pumpNo)+'" '+(e?'':'disabled')+'></div></div>'
 +'<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">'+(e?'<button class="pq-btn gr sm" id="n-save">حفظ</button>':'')+'<button class="pq-btn sm" id="n-print">طباعة الاخطار</button>'+(PQ.hasAny(['manager','quality','dispatcher','operator'])?'<a class="pq-btn ghost sm" style="text-decoration:none" href="pq-load.html?pour='+encodeURIComponent(curP._id)+'&truck='+encodeURIComponent(curT.no)+'">ورقة المحطة: الفعلي والمستهدف والفرق</a>':'')+'</div></div><div id="nt-paper"></div>';
 document.getElementById('nt-form').innerHTML=h;
 function rd(){nt.no=root.querySelector('#n-no').value.trim();nt.cementType=root.querySelector('#n-ce').value.trim();nt.material=root.querySelector('#n-ma').value.trim();nt.pumpNo=root.querySelector('#n-pu').value.trim()}
 function paint(){rd();var url=location.href.replace(/[?#].*$/,'').replace(/[^\/]*$/,'pq-pour.html')+'?id='+encodeURIComponent(curP._id)+'&truck='+encodeURIComponent(curT.no);
  document.getElementById('nt-paper').innerHTML=paperHtml(url);
  if(window.qrcode){try{var q=qrcode(0,'M');q.addData(url);q.make();document.getElementById('nt-qr').innerHTML=q.createImgTag(2)}catch(x){}}}
 ['n-no','n-ce','n-ma','n-pu'].forEach(function(id){root.querySelector('#'+id).oninput=paint});
 if(e)root.querySelector('#n-save').onclick=function(){rd();PQ.patchDoc(PQ.labPath()+'/pq_pours/'+curP._id+'/trucks/'+curT.no,{notice:nt}).then(function(){curT.notice=JSON.parse(JSON.stringify(nt));return PQ.audit('notice-save',curP._id+'/'+curT.no,'حفظ اخطار تسليم خلاطة '+(curT.plate||curT.no))}).then(function(){alert('حُفظ الاخطار.')})};
 root.querySelector('#n-print').onclick=function(){paint();
  /* رمز الإخطار بيفتح نسخة منشورة للقراءة فقط — بننشرها لحظة الطباعة (مدير المحطة/الجودة فقط).
     لو اللي بيطبع مش مسموح له بالنشر، الرمز بيفتح الصبة لأي حد مسجل دخول بس. */
  try{PQ.publishShare('q'+curP._id,{pourIds:[curP._id],items:['pours','results']}).catch(function(){})}catch(e){}
  PQ.printAs([nt.no,vals().client,'اخطار تسليم'])};
 paint()}
function css(){var s=document.createElement('style');s.textContent='.nt-page{background:#fff;color:#111;font-family:Cairo,system-ui,sans-serif;width:210mm;min-height:148mm;margin:10px auto;padding:8mm 10mm;box-shadow:0 3px 18px rgba(0,0,0,.16)}@media screen and (max-width:760px){.nt-page{zoom:.42}}@media print{body *{visibility:hidden}.nt-page,.nt-page *{visibility:visible}.nt-page{position:absolute;inset:0;margin:0;box-shadow:none;width:auto;min-height:0}@page{size:A4 portrait;margin:8mm}.nt-page{break-inside:avoid;page-break-inside:avoid;overflow:hidden;height:auto}html,body{height:auto!important;overflow:hidden!important}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}';document.head.appendChild(s)}
PQui.boot('اخطار تسليم خرسانة',function(m){me=m;FP.ensure();css();
 FP.info().then(function(i){window.__fpi=i;var qp=new URLSearchParams(location.search);
  return loadP().then(function(){var pp=qp.get('pour')&&pours.filter(function(x){return x._id===qp.get('pour')})[0];drawPick();if(pp)pickPour(pp,qp.get('truck'))})}).catch(function(e){root.innerHTML='<div class="pq-card" style="border:1px solid #dc2626;color:#991b1b">تعذر تحميل الصفحة: '+esc((e&&e.message)||e)+'</div>'})});
})();
