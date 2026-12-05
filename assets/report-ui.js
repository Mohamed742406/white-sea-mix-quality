/* report dialog: style picker (4 styles), signatures (name + image, saved with the project), remarks, live preview, print / save as PDF */
(function(){
var PAGE=(location.pathname.split('/').pop()||'index.html').replace('.html','')||'index';
var L=function(){try{return CCk.g('wsm-lang')==='en'?'en':'ar'}catch(e){return 'ar'}};
var T={ar:{title:'تقرير',style:'النمط',sig:'التوقيعات',name:'الاسم',img:'صورة التوقيع',clear:'مسح',rem:'ملاحظات التقرير',hideno:'إظهار مربع رقم التقرير في الترويسة',print:'طباعة / حفظ PDF',close:'إغلاق',roles:['أجرى الاختبار','راجعه','اعتمده'],loading:'جارٍ تجهيز التقرير...'},
 en:{title:'Report',style:'Style',sig:'Signatures',name:'Name',img:'Signature image',clear:'Clear',rem:'Report remarks',hideno:'Show report-number box in header',print:'Print / Save PDF',close:'Close',roles:['Tested by','Reviewed by','Approved by'],loading:'Preparing report...'}};
var STY=[['color','Color'],['classic','Classic'],['modern','Modern'],['formal','Formal']];if(PAGE==='c39')STY.push(['labform','Lab Form']);
function ls(k,d){try{var v=CCk.g(k);return v==null?d:v}catch(e){return d}}
function lw(k,v){try{CCk.s(k,v)}catch(e){}}
function sig(){try{return JSON.parse(ls('cc-sig','{}'))||{}}catch(e){return {}}}
function docNo(){var s=[].slice.call(document.querySelectorAll('span')).filter(function(x){return x.textContent.trim()==='Doc ID:'})[0];var v=s&&s.nextElementSibling&&s.nextElementSibling.textContent.trim();return v||('QF-'+PAGE.toUpperCase())}
function small(file,cb){var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var s=Math.min(1,320/im.width,110/im.height),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*s));c.height=Math.max(1,Math.round(im.height*s));c.getContext('2d').drawImage(im,0,0,c.width,c.height);cb(c.toDataURL('image/png'))};im.src=r.result};r.readAsDataURL(file)}
window.CC_report=function(opts){opts=opts||{};var tx=T[L()],style=ls('cc-style','color'),S=sig();S.names=S.names||['','',''];S.imgs=S.imgs||['','',''];
  var old=document.getElementById('cc-rep-dlg');if(old)old.remove();
  var d=document.createElement('div');d.id='cc-rep-dlg';d.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;font-family:Cairo,Arial,sans-serif';
  var key='cc-rem-'+(opts.key||PAGE);
  d.innerHTML='<div style="background:#fff;color:#111;border-radius:12px;width:min(1100px,96vw);height:92vh;display:grid;grid-template-columns:300px 1fr;overflow:hidden;direction:ltr">'
   +'<div style="padding:14px;overflow:auto;border-right:1px solid #ddd;font-size:13px"><div style="font-weight:800;font-size:16px;margin-bottom:8px">'+tx.title+'</div>'
   +'<div id=ra style="margin:6px 0"></div>'
   +(opts.langs?'<div style="font-weight:700;margin:6px 0">لغة التقرير / Report language</div><div id=rl style="display:grid;grid-template-columns:1fr 1fr;gap:6px"></div>':'')
   +'<div style="font-weight:700;margin:6px 0">'+tx.style+'</div><div id=rs style="display:grid;grid-template-columns:1fr 1fr;gap:6px"></div><div id=rlf></div>'
   +'<label style="display:flex;gap:6px;align-items:center;margin:10px 0;cursor:pointer;font-weight:700"><input id=rn type=checkbox data-cc-skip '+(ls('cc-hideno','0')==='1'?'':'checked')+'>'+tx.hideno+'</label>'
   +'<div style="font-weight:700;margin:12px 0 4px">'+tx.sig+'</div><div id=rg></div>'
   +'<div style="font-weight:700;margin:12px 0 4px">'+tx.rem+'</div><textarea id=rr rows=3 style="width:100%;border:1px solid #bbb;border-radius:6px;padding:6px;font:inherit"></textarea>'
   +'<button id=rqd type=button style="width:100%;margin-top:10px;background:#0f766e;color:#fff;border:0;border-radius:8px;padding:9px;font-weight:700;cursor:pointer">⬇ تحميل الكيو ار كصورة (PNG)</button>'
   +'<div style="margin-top:6px;display:flex;gap:6px;align-items:flex-start"><div id=rq data-cc-skip style="flex:1;font-size:12px;color:#444;font-weight:700"></div><button id=rqs type=button title="QR settings" style="background:#eee;border:0;border-radius:6px;padding:3px 8px;cursor:pointer;font-size:15px">⚙</button></div>'
   +'<div style="display:flex;gap:8px;margin-top:12px"><button id=rp style="flex:1;background:#2563eb;color:#fff;border:0;border-radius:8px;padding:9px;font-weight:700;cursor:pointer">'+tx.print+'</button><button id=rc style="background:#eee;border:0;border-radius:8px;padding:9px 12px;cursor:pointer">'+tx.close+'</button></div></div>'
   +'<iframe id=rf style="width:100%;height:100%;border:0;background:#e8ecf0"></iframe></div>';
  document.body.appendChild(d);var $=function(i){return d.querySelector('#'+i)};
  $('rr').value=ls(key,'');
  function btns(){$('rs').innerHTML=STY.map(function(s){return '<button data-s="'+s[0]+'" style="padding:8px;border-radius:8px;border:2px solid '+(s[0]===style?'#2563eb':'#ccc')+';background:'+(s[0]===style?'#eff6ff':'#fff')+';font-weight:700;cursor:pointer">'+s[1]+'</button>'}).join('');
    [].forEach.call($('rs').querySelectorAll('button'),function(b){b.onclick=function(){style=b.dataset.s;lw('cc-style',style);btns();draw()}})}
  function sigs(){$('rg').innerHTML=[0,1,2].map(function(i){return '<div style="border:1px solid #ddd;border-radius:8px;padding:6px;margin-bottom:6px"><input data-ro="'+i+'" title="اسم الخانة" value="'+((S.roles&&S.roles[i])||tx.roles[i]).replace(/"/g,'&quot;')+'" style="font-weight:700;margin-bottom:3px;width:100%;border:1px dashed #bbb;border-radius:4px;padding:2px 4px;font:inherit"><input data-n="'+i+'" placeholder="'+tx.name+'" value="'+(S.names[i]||'').replace(/"/g,'&quot;')+'" style="width:100%;border:1px solid #bbb;border-radius:6px;padding:4px 6px;font:inherit;margin-bottom:4px"><div style="display:flex;gap:6px;align-items:center"><label style="flex:1;cursor:pointer;background:#f3f4f6;border-radius:6px;padding:4px 6px;font-size:12px">'+tx.img+'<input data-f="'+i+'" type="file" accept="image/*" style="display:none"></label>'+(S.imgs[i]?'<img src="'+S.imgs[i]+'" style="height:26px;max-width:80px"><button data-c="'+i+'" style="border:0;background:#fee2e2;border-radius:6px;padding:3px 6px;cursor:pointer">'+tx.clear+'</button>':'')+'</div></div>'}).join('');
    [].forEach.call($('rg').querySelectorAll('input[data-ro]'),function(x){x.oninput=function(){S.roles=S.roles||['','',''];S.roles[x.dataset.ro]=x.value;save();dr()}});
    [].forEach.call($('rg').querySelectorAll('input[data-n]'),function(x){x.oninput=function(){S.names[x.dataset.n]=x.value;save();dr()}});
    [].forEach.call($('rg').querySelectorAll('input[data-f]'),function(x){x.onchange=function(){var f=x.files[0];if(f)small(f,function(u){S.imgs[x.dataset.f]=u;save();sigs();draw()})}});
    [].forEach.call($('rg').querySelectorAll('button[data-c]'),function(x){x.onclick=function(){S.imgs[x.dataset.c]='';save();sigs();draw()}})}
  function save(){lw('cc-sig',JSON.stringify(S))}
  var tm;function dr(){clearTimeout(tm);tm=setTimeout(draw,350)}
  $('rr').oninput=function(){lw(key,$('rr').value);dr()};
  var rlang=ls('cc-replang','en');function rlb(){var e=d.querySelector('#rl');if(!e)return;e.innerHTML=[['ar','العربية (RTL)'],['en','English (LTR)']].map(function(x){return '<button data-l="'+x[0]+'" style="padding:8px;border-radius:8px;border:2px solid '+(x[0]===rlang?'#2563eb':'#ccc')+';background:'+(x[0]===rlang?'#eff6ff':'#fff')+';font-weight:700;cursor:pointer">'+x[1]+'</button>'}).join('');[].forEach.call(e.querySelectorAll('button'),function(b){b.onclick=function(){rlang=b.dataset.l;lw('cc-replang',rlang);rlb();draw()}})}
  var ageSel=null,ageList=[];
  function curAge(){if(opts.build)return null;try{var dd=CCLive.extract();var l=[];dd.blocks.forEach(function(b){if(b.age!=null&&l.indexOf(String(b.age))<0)l.push(String(b.age))});ageList=l;if(l.length<2){$('ra').innerHTML='';ageSel=null;return null}
   if(ageSel==null||l.indexOf(ageSel)<0)ageSel=l.indexOf('28')>=0?'28':l[0];
   $('ra').innerHTML='<div style="font-weight:700;margin:6px 0">'+(L()==='ar'?'العمر (تقرير مستقل لكل عمر)':'Age (separate report per age)')+'</div><div style="display:flex;gap:6px;flex-wrap:wrap">'+l.map(function(a){return '<button data-a="'+a+'" style="padding:6px 10px;border-radius:8px;border:2px solid '+(a===ageSel?'#2563eb':'#ccc')+';background:'+(a===ageSel?'#eff6ff':'#fff')+';font-weight:700;cursor:pointer">'+a+(L()==='ar'?' يوم':' d')+'</button>'}).join('')+'</div>';
   [].forEach.call($('ra').querySelectorAll('button'),function(b){b.onclick=function(){ageSel=b.dataset.a;draw()}});return ageSel}catch(e){return null}}
  var html='',cur=null;function qs(){var e=d.querySelector('#rq');if(e&&window.CCVer)e.textContent=CCVer.statusText(cur)}
  function draw(){var pe0=$('rlf');if(pe0&&style!=='labform')pe0.innerHTML='';$('rf').srcdoc='<body style="font-family:Arial;padding:30px;color:#555">'+tx.loading+'</body>';
    var ctx={age:curAge(),hideNo:!$('rn').checked,docNo:opts.docNo||docNo(),remarks:$('rr').value,lang:(opts.langs?rlang:undefined),sig:(ls('cc-sigshow','0')==='1'?S:Object.assign({},S,{imgs:['','','']})),fontBase:new URL('assets/fonts',location.href).href};
    var done=function(h,e){if(!h){$('rf').srcdoc='<body style="padding:30px;color:#b91c1c">Report error: '+(e&&e.message||e)+'</body>';return}var V=window.CCVer?CCVer.wrap(h):{html:h,rec:null};cur=V;html=V.html;$('rf').srcdoc=V.html;qs()};
    if(style==='labform'&&window.CCLab&&!opts.build){var pe=$('rlf');if(pe&&!pe.firstChild)window.CCLab.panel(pe,draw);window.CCLab.build(ctx,done)}else if(opts.build)opts.build(style,ctx,done);else{var data=CCLive.extract();CCLive.render(style,data,ctx,done)}}
  $('rn').onchange=function(){lw('cc-hideno',$('rn').checked?'0':'1');draw()};
  $('rc').onclick=function(){d.remove()};$('rqd').onclick=function(){if(window.CCVer)CCVer.exportQr(cur,qs)};$('rqs').onclick=function(){if(window.CCVer)CCVer.panel()};
  $('rp').onclick=function(){if(window.CCVer&&cur&&cur.rec&&!cur.rec.pub){CCVer.publish(cur).then(qs,function(e){var q=d.querySelector('#rq');if(q)q.textContent='QR: فشل النشر ('+(e&&e.message||e)+'). '+CCVer.statusText(cur)})}var w=$('rf').contentWindow;w.focus();var old=document.title;try{w.document.title=(opts.name||PAGE)+(ageSel?'_'+ageSel+'d':'')+'_'+style}catch(e){}w.print()};
  btns();sigs();rlb();draw();};
})();
