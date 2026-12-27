/* pq-sign.js — التوقيع الإلكتروني: لوحة توقيع + توقيع محفوظ لكل مستخدم + طباعة الصورة داخل خانة التوقيع */
(function(){
 if(window.PQSign)return;
 var ESC=function(s){return window.PQ&&PQ.esc?PQ.esc(s):String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
 function lab(){return PQ.labPath()}
 function mail(){return PQ.email()}
 function myPath(){return lab()+'/pq_sigs/'+encodeURIComponent(mail())}
 function loadMine(){return PQ.getDoc(myPath()).catch(function(){return null})}
 function saveMine(img,name){
  var f={img:img,by:mail(),byName:name||'',at:Date.now()};
  return PQ.getDoc(myPath()).catch(function(){return null}).then(function(cur){
   return cur?PQ.patchDoc(myPath(),f):PQ.createDoc(lab()+'/pq_sigs',encodeURIComponent(mail()),f)}).then(function(){return f})
 }
 function clearMine(){return PQ.delDoc(myPath()).catch(function(){})}
 function crop(cv){
  var w=cv.width,h=cv.height;
  var d=cv.getContext('2d').getImageData(0,0,w,h).data;
  var minX=w,minY=h,maxX=0,maxY=0,found=false;
  for(var y=0;y<h;y++){for(var x=0;x<w;x++){var a=d[(y*w+x)*4+3];if(a>12){found=true;if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y}}}
  if(!found)return cv.toDataURL('image/png');
  var pad=6;minX=Math.max(0,minX-pad);minY=Math.max(0,minY-pad);maxX=Math.min(w-1,maxX+pad);maxY=Math.min(h-1,maxY+pad);
  var out=document.createElement('canvas');out.width=maxX-minX+1;out.height=maxY-minY+1;
  out.getContext('2d').drawImage(cv,minX,minY,out.width,out.height,0,0,out.width,out.height);
  return out.toDataURL('image/png');
 }
 function pad(opts){
  opts=opts||{};
  return new Promise(function(resolve){
   var ov=document.createElement('div');
   ov.setAttribute('style','position:fixed;inset:0;background:rgba(15,23,42,.55);z-index:99999;display:flex;align-items:center;justify-content:center;padding:14px');
   var card=document.createElement('div');
   card.setAttribute('style','background:#fff;border-radius:14px;max-width:520px;width:100%;padding:14px;box-shadow:0 20px 50px rgba(0,0,0,.3);font-family:inherit');
   card.innerHTML='<div style="font-weight:800;font-size:15px;margin-bottom:2px">التوقيع الإلكتروني</div>'
    +'<div style="font-size:12px;color:#64748b;margin-bottom:8px">'+ESC(opts.label||'')+' — وقّع بإصبعك على الموبايل أو بالماوس على الكمبيوتر.</div>'
    +'<div style="border:1.5px dashed #94a3b8;border-radius:10px;background:#fff;overflow:hidden;position:relative">'
    +'<canvas id="pqsp-cv" style="display:block;width:100%;height:190px;touch-action:none;cursor:crosshair"></canvas>'
    +'<div id="pqsp-ph" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#cbd5e1;font-size:13px;pointer-events:none">وقّع هنا</div></div>'
    +'<label style="display:flex;align-items:center;gap:6px;font-size:12px;margin:9px 0 0;color:#334155"><input type="checkbox" id="pqsp-keep" checked> احفظ التوقيع في حسابي لاستخدامه في المرات القادمة</label>'
    +'<div style="display:flex;gap:8px;margin-top:11px;flex-wrap:wrap">'
    +'<button id="pqsp-ok" type="button" style="flex:1;min-width:120px;background:#1e3a8a;color:#fff;border:0;border-radius:9px;padding:11px;font-size:14px;font-weight:700">تأكيد التوقيع</button>'
    +'<button id="pqsp-clr" type="button" style="background:#f1f5f9;color:#334155;border:1px solid #cbd5e1;border-radius:9px;padding:11px 14px;font-size:13px">مسح</button>'
    +'<button id="pqsp-x" type="button" style="background:#fff;color:#64748b;border:1px solid #cbd5e1;border-radius:9px;padding:11px 14px;font-size:13px">إلغاء</button>'
    +'</div>';
   ov.appendChild(card);document.body.appendChild(ov);
   var cv=card.querySelector('#pqsp-cv'),ph=card.querySelector('#pqsp-ph');
   var ctx=cv.getContext('2d'),drawn=false,drawing=false;
   (function fit(){var r=cv.getBoundingClientRect();var dpr=window.devicePixelRatio||1;cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.lineWidth=2.1;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#0f172a'})();
   function pos(e){var r=cv.getBoundingClientRect();var p=(e.touches&&e.touches[0])?e.touches[0]:e;return{x:p.clientX-r.left,y:p.clientY-r.top}}
   function down(e){e.preventDefault();drawing=true;drawn=true;ph.style.display='none';var q=pos(e);ctx.beginPath();ctx.moveTo(q.x,q.y)}
   function move(e){if(!drawing)return;e.preventDefault();var q=pos(e);ctx.lineTo(q.x,q.y);ctx.stroke()}
   function up(){drawing=false}
   cv.addEventListener('mousedown',down);cv.addEventListener('mousemove',move);window.addEventListener('mouseup',up);
   cv.addEventListener('touchstart',down,{passive:false});cv.addEventListener('touchmove',move,{passive:false});cv.addEventListener('touchend',up);
   function close(v){ov.remove();resolve(v)}
   card.querySelector('#pqsp-clr').onclick=function(){ctx.clearRect(0,0,cv.width,cv.height);drawn=false;ph.style.display='flex'};
   card.querySelector('#pqsp-x').onclick=function(){close(null)};
   card.querySelector('#pqsp-ok').onclick=function(){
    if(!drawn){alert('وقّع داخل المربع أولا.');return}
    var out=crop(cv);
    if(card.querySelector('#pqsp-keep').checked){saveMine(out,(PQ.me&&PQ.me()&&(PQ.me().name||''))||'').catch(function(){})}
    close(out)
   };
  })
 }
 function write(docPath,slot,sig){var o={};o['sigs.'+slot]=sig;return PQ.patchDoc(docPath,o).then(function(){return sig})}
 function sign(docPath,slot,label,forceNew){
  function nm(){return (PQ.me&&PQ.me()&&(PQ.me().name||''))||''}
  return loadMine().then(function(mine){
   if(mine&&mine.img&&!forceNew){
    return write(docPath,slot,{img:mine.img,by:mail(),byName:mine.byName||'',at:Date.now()});
   }
   return pad({label:label}).then(function(img){
    if(!img)return null;
    return saveMine(img,nm()).catch(function(){return null}).then(function(){
     return write(docPath,slot,{img:img,by:mail(),byName:nm(),at:Date.now()});
    });
   });
  });
 }
 function boxHtml(sig,label){
  if(!sig||!sig.img)return '<div style="height:46px"></div><div style="border-top:1px solid #555;font-size:9px;margin-top:2px">'+ESC(label)+'</div>';
  var ds=sig.at?fmt(sig.at):'';
  return '<img src="'+ESC(PQ.imgSrc(sig.img))+'" alt="" style="max-height:44px;max-width:100%;object-fit:contain">'
   +'<div style="border-top:1px solid #555;font-size:8.5px;margin-top:3px;line-height:1.35">'+ESC(sig.byName||sig.by||'')+'<div style="font-size:8px;color:#475569"><span dir="ltr" style="unicode-bidi:isolate">'+ESC(ds)+'</span></div></div>';
 }

 function pad2(n){return('0'+n).slice(-2)}
 function fmt(at){if(!at)return '';var d=new Date(at);var hh=d.getHours(),ap=hh>=12?'م':'ص',h12=hh%12||12;
  return pad2(d.getDate())+'/'+pad2(d.getMonth()+1)+'/'+d.getFullYear()+' · '+pad2(h12)+':'+pad2(d.getMinutes())+' '+ap}
 function allowed(slot,p,role){
  if(!role)return false;
  if(slot==='tech')return role==='technician'||role==='quality'||role==='manager';
  if(slot==='quality')return role==='quality'||role==='manager';
  if(slot==='plant')return role==='manager';
  return role==='manager';
 }
 function paint(scope,p,opts){
  opts=opts||{};
  var band=scope.querySelector(opts.selector||'#sigband');if(!band)return;
  var docPath=opts.doc||p._path;
  var slots=opts.slots||[['tech','فني الموقع'],['plant','مدير المعمل'],['quality','مدير الجودة']];
  var role=PQ.role&&PQ.role();
  band.innerHTML=slots.map(function(x){
   var sig=(p.sigs||{})[x[0]];
   var btn=allowed(x[0],p,role)?'<button type="button" data-sg="'+x[0]+'" data-lb="'+ESC(x[1])+'" class="no-print" style="margin-top:3px;font-size:9px;padding:2px 7px;border:1px solid #1e3a8a;background:#1e3a8a;color:#fff;border-radius:6px;cursor:pointer">وقّع</button>':'';
   return '<div class="b">'+ESC(x[1])
    +((sig&&sig.img)?'<div style="height:38px;display:flex;align-items:flex-end;justify-content:center"><img src="'+ESC(PQ.imgSrc(sig.img))+'" alt="" style="width:80%;max-height:38px;object-fit:contain;object-position:bottom"></div>':'<div style="height:32px"></div>')
    +'<div class="l" style="font-size:9.5px;line-height:1.5">'+((sig&&(sig.byName||sig.by))?ESC(sig.byName||sig.by)+(sig.at?' · <span dir="ltr" style="unicode-bidi:isolate">'+ESC(fmt(sig.at))+'</span>':''):'الاسم / التاريخ')+'</div>'+btn+'</div>';
  }).join('');
  [].forEach.call(band.querySelectorAll('[data-sg]'),function(b){
   b.onclick=function(){
    b.disabled=true;b.textContent='...';
    sign(docPath,b.getAttribute('data-sg'),b.getAttribute('data-lb'),false).then(function(){location.reload()}).catch(function(e){b.disabled=false;b.textContent='وقّع';alert('تعذر التوقيع: '+((e&&e.message)||e))});
   };
  });
 }
 window.PQSign={paint:paint,pad:pad,sign:sign,loadMine:loadMine,saveMine:saveMine,clearMine:clearMine,boxHtml:boxHtml,myPath:myPath};
})();
