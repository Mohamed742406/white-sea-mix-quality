/* White Sea Mix shared shell: theme, language, nav, tiles, cards, file menu, dialogs, save/open */
(function(){
  var $=function(s,r){return (r||document).querySelector(s);},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s));};
  var T=window.CCT||{};
  var PAGE=(location.pathname.split('/').pop()||'index.html').replace('.html','')||'index';
  function byText(t,sel){return $$(sel||'button').filter(function(e){return e.textContent.indexOf(t)>=0}).sort(function(a,b){return a.textContent.length-b.textContent.length})[0];}
  function el(html){var d=document.createElement('div');d.innerHTML=html;return d.firstElementChild;}

  /* theme */
  function applyTheme(m){var r=document.documentElement;r.classList.toggle('dark',m==='dark');r.classList.toggle('light',m!=='dark');r.style.colorScheme=m;}
  var theme='dark';try{theme=CCk.g('theme')||'dark';}catch(e){}
  applyTheme(theme);
  var tb=$('button[aria-label="تبديل الوضع"]');
  if(tb)tb.addEventListener('click',function(){theme=theme==='dark'?'light':'dark';try{CCk.s('theme',theme);}catch(e){}applyTheme(theme);});

  /* language */
  var lang='ar';try{lang=CCk.g('wsm-lang')==='en'?'en':'ar';}catch(e){}
  var D=window.CCI18N||{},R={};Object.keys(D).forEach(function(k){R[D[k]]=k;});
  function walk(map){
    var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,null),n,list=[];
    while(n=w.nextNode())list.push(n);
    list.forEach(function(n){var t=n.nodeValue.trim();if(t&&map[t]&&map[t]!==t)n.nodeValue=n.nodeValue.replace(t,map[t]);});
  }
  function setLang(l){lang=l;try{CCk.s('wsm-lang',l);}catch(e){}
    walk(l==='en'?D:R);var root=$('#root>div[dir]');if(root)root.setAttribute('dir',l==='en'?'ltr':'rtl');}
  if(lang==='en')setLang('en');

  /* doc id */
  $$('span').forEach(function(s){if(s.textContent.trim()==='Doc ID:'&&s.nextElementSibling)s.nextElementSibling.textContent='QF-'+Math.random().toString(36).slice(2,8).toUpperCase();});

  /* nav */
  function go(u){location.href=u;}
  var nav={'اختبارات المواد':'index.html','تصميم الخلطة':'mix.html','لوحة التحكم':'index.html'};
  $$('header nav button').forEach(function(b){Object.keys(nav).forEach(function(k){if(b.textContent.indexOf(k)>=0)b.addEventListener('click',function(){go(nav[k]);});});});
  var logo=byText('AI · ACI','header button');if(logo)logo.addEventListener('click',function(){go('index.html');});


  /* compliance check button on the tests page */
  $$('button').forEach(function(b){if(b.textContent.indexOf('فحص مطابقة المواصفات')>=0||b.textContent.indexOf('Check Compliance')>=0)b.addEventListener('click',function(){go('quality.html');});});
  /* tiles */
  var built={C127:'c127',C128:'c128',C29:'c29',C131:'c131',C117:'c117',C142:'c142',C88:'c88',D2419:'d2419',D4791:'d4791',C40:'c40',C136:'c136',TECH:'tech','C39':'c39'};
  /* cubes tile (EN 12390-3:2019): cloned from the TECH tile on every page that has the tile grid */
  $$('button').forEach(function(b){var s=b.querySelectorAll('span');if(s.length===3&&s[2].textContent.trim()==='TECH'&&b.parentElement.className.indexOf('grid')>=0&&!b.parentElement.querySelector('[data-cubes-tile]')){var c=b.cloneNode(true);c.setAttribute('data-cubes-tile','1');var t=c.querySelectorAll('span');t[0].textContent='🧱';t[1].textContent='مقاومة المكعبات';t[2].textContent='EN 12390-3';b.parentElement.insertBefore(c,b.nextSibling);}});
  built['EN 12390-3']='cubes';
  $$('button').forEach(function(b){var s=b.querySelectorAll('span');if(s.length===3&&s[2].textContent.trim()==='TECH'&&b.parentElement.className.indexOf('grid')>=0&&!b.parentElement.querySelector('[data-bs-tile]')){var c=b.cloneNode(true);c.setAttribute('data-bs-tile','1');var t=c.querySelectorAll('span');t[0].textContent='🧮';t[1].textContent='تصميم الخلطة BS';t[2].textContent='BS 8500 / BRE';b.parentElement.insertBefore(c,b.nextSibling);}});
  built['BS 8500 / BRE']='bs';

  $$('button').forEach(function(b){var s=b.querySelectorAll('span');if(s.length===3){var code=s[2].textContent.replace('ASTM ','').trim();if(built[code]&&/^[^\w]*/.test(s[0].textContent)&&b.parentElement.className.indexOf('grid')>=0)b.addEventListener('click',function(){go(built[code]+'.html');});}});

  /* print one test (same class flow as the original) */
  function printSingle(sectionId){
    var old=document.title,pn=$('input[placeholder="اسم المشروع"]');
    document.title='اختبارات صلاحية المواد — '+((pn&&pn.value)||'اختبار صلاحية مواد');
    document.body.classList.add('print-single');
    $$('.print-section').forEach(function(x){if(x.dataset.sectionId===sectionId)x.classList.add('print-active');});
    $$('.print-keep, .print-project-header, .iso-header, .iso-footer').forEach(function(x){x.classList.add('print-active');});
    window.print();
    document.title=old;document.body.classList.remove('print-single');
    $$('.print-active').forEach(function(x){x.classList.remove('print-active');});
  }
  window.CC_printSingle=printSingle;
  /* every print / PDF entry point opens the shared report dialog (4 styles, signatures) */
  window.CC_reportAuto=function(){if(window.CC_reportPage)return window.CC_reportPage();if(window.CC_report&&/^(c\d+|d\d+|cubes)$/.test(PAGE))return window.CC_report();window.print();};
  /* real PDF (html2canvas + jsPDF, bundled in assets/) */
  window.CC_exportPDF=function(opts){opts=opts||{};
    function go(){var pn=$('input[placeholder="اسم المشروع"]');var nm=((pn&&pn.value)||'report').replace(/[^\w\u0600-\u06FF-]+/g,'_')+'_'+PAGE+'_'+new Date().toISOString().slice(0,10);
      return window.CCPDF.export({target:opts.target||'main',name:opts.name||nm,prep:opts.prep,done:opts.done});}
    if(window.CCPDF)return go();
    return new Promise(function(ok,no){var sc=document.createElement('script');sc.src='assets/pdf.js';sc.onload=function(){ok(go())};sc.onerror=no;document.head.appendChild(sc)});};

  /* card collapse */
  $$('div[data-section-id]').forEach(function(sec){
    var head=sec.querySelector('button');if(!head)return;
    var body=[].slice.call(sec.children).filter(function(c){return c.style&&c.style.height;})[0];if(!body)return;
    var closed0=body.style.height==='0px';if(closed0){body.style.display='none';}
    head.addEventListener('click',function(){var open=body.style.display!=='none';if(!open&&body.style.height==='0px')body.style.height='auto';body.style.display=open?'none':'';});
    var pb=sec.querySelector('button[title]');if(pb)pb.addEventListener('click',function(e){e.stopPropagation();(window.CC_report&&PAGE!=='mix'&&PAGE!=='quality'&&PAGE!=='dashboard'&&PAGE!=='index'&&PAGE!=='tests'?window.CC_report():printSingle(sec.getAttribute('data-section-id')));});
  });
  function toggleNode(btn,tpl,b0,b1,atEnd){
    if(!btn||!tpl)return;var shown=null,parent=btn.parentElement;
    btn.addEventListener('click',function(){
      if(shown){shown.remove();shown=null;if(b0)btn.innerHTML=b0;}
      else{shown=el(tpl);parent.appendChild(shown);if(b1)btn.innerHTML=b1;}
    });
  }
  toggleNode(byText('دليل الاختبار'),T.guide);
  toggleNode(byText('بيانات هذا الاختبار'),T.info,T.infoBtn0,T.infoBtn1);
  toggleNode(byText('جداول حدود ASTM C33'),T.c33,T.c33Btn0,T.c33Btn1);

  /* project info -> report header */
  var pi={'اسم المشروع':'المشروع','المقاول':'المقاول','الاستشاري':'الاستشاري','تاريخ الاختبار':'التاريخ','رقم العينة':'Sample:'};
  function syncHeader(){
    Object.keys(pi).forEach(function(ph){
      var inp=$('input[placeholder="'+ph+'"]');if(!inp)return;
      var v=inp.value||'—',lab=pi[ph];
      $$('span').forEach(function(s){
        var t=s.textContent.trim();
        if(t===lab||t===lab+':'||t===lab+' :'){var nx=s.nextElementSibling;if(nx&&nx.children.length===0&&s.closest('[class*="border"]')&&!s.closest('label'))nx.textContent=v;}
      });
    });
  }
  ['اسم المشروع','المقاول','الاستشاري','تاريخ الاختبار','رقم العينة','اسم المعمل'].forEach(function(ph){var i=$('input[placeholder="'+ph+'"]');if(i)i.addEventListener('input',syncHeader);});
  /* custom fields -> page print header (.iso-header) */
  function syncCustHeader(){
    var cf=(window.CC_customFields?window.CC_customFields():[]);
    $$('.iso-header').forEach(function(h){
      var o=h.querySelector('.cc-cf-print');if(o)o.remove();
      if(!cf.length)return;
      var d=document.createElement('div');d.className='cc-cf-print grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2 pt-2 border-t border-border/30 text-[10px]';d.setAttribute('dir','rtl');
      cf.forEach(function(f){var c=document.createElement('div'),a=document.createElement('span'),b=document.createElement('span');a.className='text-muted-foreground';a.textContent=f[0]+': ';b.className='font-bold text-foreground';b.textContent=f[1]||'—';c.appendChild(a);c.appendChild(b);d.appendChild(c)});
      var anchor=h.querySelector(':scope > .flex.items-center.justify-between.mt-2');
      if(anchor)h.insertBefore(d,anchor);else h.appendChild(d);
    });
  }
  window.CC_syncCustHeader=syncCustHeader;
  window.addEventListener('beforeprint',syncCustHeader);
  setInterval(syncCustHeader_if,1500);
  var _lastCust='';function syncCustHeader_if(){var k=CCk.g('cc-custom')||'';var n=document.querySelectorAll('.iso-header').length+'|'+document.querySelectorAll('.cc-cf-print').length;if(k+n!==_lastCust){syncCustHeader();_lastCust=k+(document.querySelectorAll('.iso-header').length)+'|'+document.querySelectorAll('.cc-cf-print').length}}


  /* storage */
  var KEY='wsm-projects';
  function list(){try{return JSON.parse(CCk.g(KEY)||'[]');}catch(e){return [];}}
  function allInputs(){return $$('input,select,textarea').filter(function(i){return i.type!=='file';});}
  function snapshot(){return {page:PAGE,values:allInputs().map(function(i){return i.value;})};}
  function currentName(){var i=$('input[placeholder="اسم المشروع"]');return (i&&i.value)||('Project '+new Date().toLocaleDateString());}
  var projId=null;try{projId=sessionStorage.getItem('cc-projid')||null}catch(e){}
  function lsget(k){try{return CCk.g(k)}catch(e){return null}}
  function save(asNew){
    var l=list();if(asNew||!projId||!l.some(function(x){return x.id===projId;}))projId='p'+Date.now().toString(36);try{sessionStorage.setItem('cc-projid',projId)}catch(e){}
    var prev=l.filter(function(x){return x.id===projId;})[0]||{};
    var pv=function(ph){var i=$('input[placeholder="'+ph+'"]');return i?i.value:'';};
    var rec={id:projId,name:currentName(),savedAt:new Date().toISOString(),page:PAGE,snapshot:snapshot(),
      projectInfo:{projectName:pv('اسم المشروع'),testDate:pv('تاريخ الاختبار'),contractor:pv('المقاول')},inputs:{targetStrength:(window.CCMIX&&window.CCMIX.state&&window.CCMIX.state.targetStrength)||0}};
    /* one project = every test page's inputs (cc-raw) + project info + the mix page, like the original single-page app */
    rec.raw=lsget('cc-raw');rec.proj=lsget('cc-proj');rec.cust=lsget('cc-custom');rec.cls=lsget('cc-class');rec.sig=lsget('cc-sig');rec.style=lsget('cc-style');rec.rem={};try{for(var q=0;q<localStorage.length;q++){var kk=localStorage.key(q);if(kk){var lk=CCk.u(kk);if(lk.indexOf('cc-rem-')===0&&CCk.n(lk)===kk)rec.rem[lk]=CCk.g(lk)}}}catch(e){}
    rec.snapshots=Object.assign({},prev.snapshots||{});rec.snapshots[PAGE]=rec.snapshot;
    if(prev.mixResult)rec.mixResult=prev.mixResult;if(prev.inputs&&PAGE!=='mix'&&prev.inputs.targetStrength)rec.inputs=prev.inputs;
    if(PAGE==='mix'&&window.CCMIX&&window.CCMIX.result){rec.mixResult=window.CCMIX.result;}
    var i=l.findIndex(function(x){return x.id===rec.id;});if(i>=0)l[i]=rec;else l.unshift(rec);
    try{CCk.s(KEY,JSON.stringify(l.slice(0,50)));toast(lang==='en'?'Project saved successfully':'تم حفظ المشروع بنجاح');}catch(e){toast('Storage error');}
  }
  function apply(rec,again){
    try{if(rec.raw!=null)CCk.s('cc-raw',rec.raw);else CCk.d('cc-raw');if(rec.cust!=null)CCk.s('cc-custom',rec.cust);else CCk.d('cc-custom');if(rec.proj!=null)CCk.s('cc-proj',rec.proj);else CCk.d('cc-proj');if(rec.cls)CCk.s('cc-class',rec.cls);if(rec.sig!=null)CCk.s('cc-sig',rec.sig);else CCk.d('cc-sig');if(rec.style)CCk.s('cc-style',rec.style);if(rec.rem)Object.keys(rec.rem).forEach(function(k){CCk.s(k,rec.rem[k])});sessionStorage.setItem('cc-projid',rec.id)}catch(e){}
    var mine=(rec.snapshots&&rec.snapshots[PAGE])||(rec.page===PAGE?rec.snapshot:null);
    if(!again&&!mine&&PAGE!=='mix'&&rec.raw!=null){sessionStorage.setItem('cc-load',rec.id);location.reload();return;}
    if(!again&&!mine&&rec.page&&rec.page!==PAGE){sessionStorage.setItem('cc-load',rec.id);go(rec.page+'.html');return;}
    if(mine)rec=Object.assign({},rec,{snapshot:mine});
    var ins=allInputs();(rec.snapshot.values||[]).forEach(function(v,i){if(ins[i]){ins[i].value=v;ins[i].dispatchEvent(new Event('input',{bubbles:true}));ins[i].dispatchEvent(new Event('change',{bubbles:true}));}});
    projId=rec.id;syncHeader();toast(lang==='en'?'Project loaded successfully':'تم تحميل المشروع بنجاح');
  }
  try{var pend=sessionStorage.getItem('cc-load');if(pend){sessionStorage.removeItem('cc-load');var r=list().filter(function(x){return x.id===pend;})[0];if(r)setTimeout(function(){apply(r,true);},50);}}catch(e){}
  function toast(m){var t=el('<div style="position:fixed;bottom:24px;left:50%;transform:translateX(-50%);z-index:300" class="rounded-lg border border-border bg-popover text-foreground px-4 py-2 text-sm shadow-xl"></div>');t.textContent=m;document.body.appendChild(t);setTimeout(function(){t.remove();},2200);}
  function newProject(){if(!confirm(lang==='en'?'Current data will be cleared. Are you sure?':'سيتم مسح البيانات الحالية. متأكد؟'))return;projId=null;try{sessionStorage.removeItem('cc-projid');CCk.d('cc-raw');CCk.d('cc-proj');CCk.d('cc-custom');CCk.d('cc-class')}catch(e){}allInputs().forEach(function(i){if(i.type==='date')return;i.value='';i.dispatchEvent(new Event('input',{bubbles:true}));});syncHeader();if(window.CC_customRender)window.CC_customRender();}
  function openDialog(){
    var d=el(T.openDialog);document.body.appendChild(d);var l=list();
    var close=function(){d.remove();};d.addEventListener('click',function(e){if(e.target===d)close();});
    var cb=d.querySelector('button');if(cb)cb.addEventListener('click',close);
    if(l.length){var box=d.querySelector('p')||d.lastElementChild;var ul=el('<div class="space-y-2 p-4"></div>');
      l.forEach(function(p){var row=el('<div class="flex items-center justify-between gap-2 rounded-lg border border-border p-2 text-sm"><button class="flex-1 text-start"></button><button class="text-destructive text-xs">×</button></div>');
        row.children[0].textContent=p.name+' — '+new Date(p.savedAt).toLocaleString();
        row.children[0].addEventListener('click',function(){close();apply(p);});
        row.children[1].addEventListener('click',function(){if(!confirm(lang==='en'?'Are you sure you want to delete?':'هل أنت متأكد من الحذف؟'))return;var n=list().filter(function(x){return x.id!==p.id;});CCk.s(KEY,JSON.stringify(n));row.remove();});
        ul.appendChild(row);});
      if(box&&box.parentElement)box.replaceWith(ul);else d.firstElementChild.appendChild(ul);}
  }

  /* file menu */
  var fb=byText('ملف','header button');
  if(fb){var host=fb.parentElement,menu=null,bd=null;
    var closeMenu=function(){if(menu){menu.remove();bd.remove();menu=bd=null;}};
    fb.addEventListener('click',function(){
      if(menu){closeMenu();return;}
      bd=el(T.fileMenuBackdrop);menu=el(T.fileMenu);host.appendChild(bd);host.appendChild(menu);bd.addEventListener('click',closeMenu);
      if(lang==='en')walk(D);
      var acts={'مشروع جديد':newProject,'New Project':newProject,'فتح مشروع':openDialog,'Open Project':openDialog,'حفظ':function(){save(false);},'Save':function(){save(false);},'حفظ باسم':function(){save(true);},'Save As':function(){save(true);},
        'تصدير PDF شامل':function(){window.CC_reportAuto();},'Export Full PDF':function(){window.CC_reportAuto();},'طباعة':function(){window.CC_reportAuto();},'Print':function(){window.CC_reportAuto();},'English':function(){setLang('en');},'العربية':function(){setLang('ar');}};
      $$('button',menu).forEach(function(b){var s=b.querySelector('span');var t=s?s.textContent.trim():b.textContent.trim();
        if(acts[t])b.addEventListener('click',function(){closeMenu();acts[t]();});});
    });
  }
  document.addEventListener('keydown',function(e){if((e.ctrlKey||e.metaKey)&&e.key==='s'){e.preventDefault();save(false);}});

  /* cost and print dialogs */
  function dialog(tpl,wire){var d=el(tpl);document.body.appendChild(d);var close=function(){d.remove();};
    d.addEventListener('click',function(e){if(e.target===d)close();});if(wire)wire(d,close);return d;}
  var cb=byText('التكلفة','header button');
  if(cb)cb.addEventListener('click',function(){dialog(T.cost,function(d,close){var x=d.querySelector('button');if(x)x.addEventListener('click',close);});});
  var pb=$('header button[title="Print Settings"]');
  if(pb)pb.addEventListener('click',function(){dialog(T.print,function(d,close){
    $$('button',d).forEach(function(b){var t=b.textContent.trim();
      if(t==='Cancel')b.addEventListener('click',close);
      if(t==='Print')b.addEventListener('click',function(){close();window.CC_reportAuto();});});
  });});
})();
(function(){try{var s=document.createElement('script');s.src='assets/clients.js';document.head.appendChild(s)}catch(e){}})();
