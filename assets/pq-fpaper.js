window.wsmBack=window.wsmBack||function(f){var r=document.referrer;if(history.length>1&&r&&r.indexOf(location.origin)===0)history.back();else location.href=f||'pq-home.html'};
/* Shared paper-print helpers for the plant's official forms (SMC-PR-08-F16..F23) and the loading ticket.
   Always light (these print on paper). Plant name/logo from assets/brand.js; address/phone come from
   plant settings (pq_meta/settings -> plantAddr/plantPhone), cached in localStorage 'pq-plant-info'
   so the station pages (no sign-in) can print them too. */
(function(){
if(window.FP)return;
var CSS=''
+'*{box-sizing:border-box}body{margin:0;background:#e8ebf0;font-family:Cairo,system-ui,sans-serif;color:#111}'
+'.fp-tools{max-width:1200px;margin:10px auto;display:flex;gap:8px;flex-wrap:wrap;padding:0 10px;align-items:center}'
+'.fp-tools .pq-btn,.fp-tools button{border:1px solid #1e3a5f;background:#fff;color:#1e3a5f;border-radius:8px;padding:7px 14px;font:700 13px Cairo,system-ui;cursor:pointer;text-decoration:none}'
+'.fp-tools .p,.fp-tools button.p{background:#1e3a5f;color:#fff}'
+'.fp-tools select,.fp-tools input{border:1px solid #cbd5e1;border-radius:7px;padding:6px 8px;font:13px Cairo,system-ui;background:#fff}'
+'.fp-tools .lb{font-size:12px;color:#475569;font-weight:700}'
+'.fp-page{background:#fff;margin:8px auto 18px;padding:10mm 9mm;box-shadow:0 3px 18px rgba(0,0,0,.16);width:210mm;min-height:280mm;position:relative}'
+'.fp-page.land{width:297mm;min-height:200mm}.fp-page{direction:rtl}'
+'.fp-hd{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;border-bottom:2.5px solid #1e3a5f;padding-bottom:6px}'
+'.fp-hd .co{display:flex;gap:10px;align-items:center}'
+'.fp-hd .co img{height:52px;border-radius:6px;background:#fff}'
+'.fp-hd .nm{font-size:19px;font-weight:800;color:#1e3a5f;line-height:1.2}'
+'.fp-hd .nm small{display:block;font-size:10.5px;color:#475569;font-weight:600}'
+'.fp-hd .ad{font-size:10.5px;color:#334155;margin-top:2px;font-weight:600}'
+'.fp-code{border:1.6px solid #1e3a5f;border-radius:7px;padding:5px 12px;text-align:center;min-width:150px}'
+'.fp-code b{display:block;font-size:13px;color:#1e3a5f;direction:ltr}'
+'.fp-code small{color:#475569;font-size:10px}'
+'.fp-tt{text-align:center;margin:8px 0 6px;font-size:16.5px;font-weight:800;color:#1e3a5f}'
+'.fp-tt small{display:block;font-size:10.5px;color:#64748b;font-weight:600;direction:ltr}'
+'.fp-kv{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:11.5px;margin:4px 0 8px}'
+'.fp-kv b{color:#1e3a5f}'
+'.fp-tb{width:100%;border-collapse:collapse;font-size:11px}'
+'.fp-tb th{background:#1e3a5f;color:#fff;border:1px solid #1e3a5f;padding:4px 3px;font-weight:700;text-align:center;line-height:1.35}'
+'.fp-tb td{border:1px solid #94a3b8;padding:3.5px 3px;text-align:center}'
+'.fp-tb tr:nth-child(even) td{background:#f6f8fb}'
+'.fp-tb .tot td{font-weight:800;background:#e2e8f0;border-top:2px solid #1e3a5f}'
+'.fp-tb .grp td{background:#dbe4f0;font-weight:800;text-align:right;padding-inline-start:8px}'
+'.fp-tb input{width:100%;min-width:44px;border:0;background:transparent;text-align:center;font:12px Cairo,system-ui;padding:2px}'
+'.fp-tb input.ro{background:#f1f5f9;font-weight:700}'
+'.fp-sig{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:14px}'
+'.fp-sig>div{border:1px solid #94a3b8;border-radius:6px;padding:6px 8px;min-height:58px;font-size:11px;color:#334155}'
+'.fp-sig b{display:block;color:#1e3a5f;font-size:11.5px;margin-bottom:16px}'
+'.fp-sig .ln{border-top:1px dotted #64748b;padding-top:3px;font-size:10px;color:#64748b}'
+'.fp-ft{margin-top:12px;border-top:1.5px solid #1e3a5f;padding-top:4px;display:flex;justify-content:space-between;font-size:9.5px;color:#475569}'
+'.fp-note{font-size:9.5px;color:#64748b;margin-top:6px}'
+'.fp-sec{background:#dbe4f0;color:#1e3a5f;font-weight:800;font-size:12px;padding:4px 10px;border-radius:5px;margin:10px 0 5px}'
+'.fp-mono{font-family:"Courier New",monospace;font-weight:700}'
+'@media screen and (max-width:760px){.fp-page{zoom:1;width:100%;min-width:0;min-height:0;padding:7px;overflow-x:auto;box-shadow:none}.fp-page.land{zoom:1;width:100%}.fp-tb{min-width:560px}.fp-tb th,.fp-tb td{padding:4px 3px}.fp-tt{font-size:12.5px}.fp-ft{font-size:9px}}'
+'@media print{.fp-tools,.no-print{display:none!important}body{background:#fff}.fp-page{margin:0;box-shadow:none;width:auto;min-height:0;page-break-after:always}.fp-page:last-child{page-break-after:auto}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}@page{size:A4 portrait;margin:8mm}.fp-page.land{size:A4 landscape}}'
+'@media print{.fp-page.land{page:land;width:auto;min-height:0}.fp-page{overflow:hidden}}@page land{size:A4 landscape}';
function ensure(){if(document.getElementById('fp-css'))return;var st=document.createElement('style');st.id='fp-css';st.textContent=CSS;document.head.appendChild(st)}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function cacheInfo(o){try{var c=JSON.parse(localStorage.getItem('pq-plant-info')||'{}');if(o)Object.keys(o).forEach(function(k){if(o[k]!==undefined)c[k]=o[k]});localStorage.setItem('pq-plant-info',JSON.stringify(c))}catch(e){}}
function cachedInfo(){try{return JSON.parse(localStorage.getItem('pq-plant-info')||'{}')}catch(e){return{}}}
/* info(): resolve plant name/address/phone. Uses PQ.settings when signed in (and caches it), else the cache. */
function info(){return new Promise(function(res){
 var base={name:(window.PQ_BRAND||'White Sea Mix').split('—')[0].trim(),nameEn:'White Sea Mix',logo:window.PQ_LOGO||''};
 var c=cachedInfo();var out={name:base.name,nameEn:base.nameEn,logo:base.logo,addr:c.addr||window.PQ_ADDR||'',phone:c.phone||window.PQ_PHONE||''};
 if(window.PQ&&window.CCVer&&CCVer.signedIn&&CCVer.signedIn()){
  PQ.whoAmI().then(function(){return PQ.settings()}).then(function(st){if(st){out.addr=st.plantAddr||out.addr;out.phone=st.plantPhone||out.phone;cacheInfo({addr:out.addr,phone:out.phone})}res(out)},function(){res(out)});
 }else res(out)})}
function head(o){ensure();o=o||[];return info().then(function(i){
 var h='<div class="fp-hd"><div class="co">'+(i.logo?'<img src="'+i.logo+'" alt="">':'')+'<div><div class="nm">'+esc(i.name)+'<small>READY MIX CONCRETE &amp; CEMENT PRODUCTS</small></div>'+(i.addr||i.phone?'<div class="ad">'+esc(i.addr)+(i.addr&&i.phone?' · ':'')+(i.phone?'ت: '+esc(i.phone):'')+'</div>':'')+'</div></div>';
 h+='<div class="fp-code"><b>'+(o.code?'SMC-PR-08-F'+esc(o.code):esc(o.codeText||''))+'</b><small>'+esc(o.codeTitle||'')+'</small></div></div>';
 return h})}
/* التوقيعات الثابتة على كل نماذج المحطة: الفني (فني الموقع أو فني المعمل حسب الورقة)
   + مدير المعمل + مدير الجودة. لا خانات إضافية ولا شاشة إعدادات. */
function sigKey(slot){var em=(window.PQ&&PQ.email&&PQ.email())||'';return 'pq-fsig|'+em+'|'+slot}
function sigCache(slot){try{return JSON.parse(localStorage.getItem(sigKey(slot))||'null')}catch(e){return null}}
function sigAllowed(slot){
 var role=(window.PQ&&PQ.role&&PQ.role())||'';
 if(!role)return false;
 if(slot==='tech')return role==='technician'||role==='quality'||role==='manager';
 if(slot==='plant')return role==='manager';
 if(slot==='quality')return role==='quality'||role==='manager';
 return false;
}
function sigBoxHtml(slot,label){
 var g=sigCache(slot)||{};
 var btn=sigAllowed(slot)?'<button type="button" class="no-print" onclick="FPSign(this,\''+slot+'\')" style="margin-top:3px;font-size:9.5px;padding:2px 8px;border:1px solid #1e3a5f;background:#1e3a5f;color:#fff;border-radius:6px;cursor:pointer">وقّع</button>':'';
 return '<div data-sg="'+slot+'"><b style="margin-bottom:2px">'+esc(label)+'</b>'
  +'<div class="fps-im" style="height:34px;display:flex;align-items:flex-end;justify-content:center">'+(g.img?'<img src="'+esc(PQ.imgSrc(g.img))+'" alt="" style="width:80%;max-height:34px;object-fit:contain;object-position:bottom">':'')+'</div>'
  +'<div class="ln" style="margin-top:2px">'+(g.byName?esc(g.byName)+(g.d?' · <span dir="ltr" style="unicode-bidi:isolate">'+esc(g.d)+'</span>':''):'الاسم: ........................')+'</div>'+btn+'</div>';
}
function sig(roles){
 var tech=(roles&&roles[0])||'فني الموقع';
 return '<div class="fp-sig" style="grid-template-columns:repeat(3,1fr)">'
  +sigBoxHtml('tech',tech)+sigBoxHtml('plant','مدير المعمل')+sigBoxHtml('quality','مدير الجودة')+'</div>';
}
window.FPSign=function(btn,slot){
 if(!window.PQSign||!PQSign.pad){alert('التوقيع الإلكتروني غير متاح في هذه الصفحة.');return}
 PQSign.pad({label:'التوقيع'}).then(function(img){
  if(!img)return;
  var em=(window.PQ&&PQ.email&&PQ.email())||'',nm=(window.PQ&&PQ.me&&PQ.me()&&(PQ.me().name||''))||'';
  var d=(function(){var x=new Date(),p2=function(n){return('0'+n).slice(-2)};var hh=x.getHours(),ap=hh>=12?'م':'ص',h12=hh%12||12;
   return p2(x.getDate())+'/'+p2(x.getMonth()+1)+'/'+x.getFullYear()+' · '+p2(h12)+':'+p2(x.getMinutes())+' '+ap})();
  var rec={img:img,byName:nm,by:d,at:Date.now()};
  try{localStorage.setItem(sigKey(slot),JSON.stringify(rec))}catch(e){}
  if(PQSign.saveMine)PQSign.saveMine(img,nm).catch(function(){});
  var box=btn.parentNode;
  var im=box.querySelector('.fps-im');if(im)im.innerHTML='<img src="'+esc(PQ.imgSrc(img))+'" alt="" style="width:80%;max-height:34px;object-fit:contain;object-position:bottom">';
  var ln=box.querySelector('.ln');if(ln)ln.innerHTML=esc(nm)+' · <span dir="ltr" style="unicode-bidi:isolate">'+esc(d)+'</span>';
  btn.style.display='none';
 });
};
window.wsmPrint=function(){var p=window.__printParts;if(window.PQ&&PQ.printAs&&p&&p.length)PQ.printAs(p);else{var po=window.PQ&&PQ.printOnly;if(po)po(true);var dn=0;function bk(){if(dn)return;dn=1;if(po)po(false);window.removeEventListener('afterprint',bk)}window.addEventListener('afterprint',bk);window.print();setTimeout(bk,1500)}};
function pbar(id){return '<div class="fp-tools no-print"><button class="p" onclick="wsmPrint()">طباعة / حفظ PDF</button><button onclick="document.getElementById(\''+id+'\').innerHTML=\'\'">إغلاق المعاينة</button></div>'}
function tools(inner){return '<div class="fp-tools no-print"><button class="p" onclick="wsmPrint()">طباعة / حفظ PDF</button><button onclick="wsmBack()">رجوع</button>'+(inner||'')+'</div>'}
window.FP={pbar:pbar,ensure:ensure,esc:esc,info:info,head:head,sig:sig,tools:tools,cacheInfo:cacheInfo};
})();
