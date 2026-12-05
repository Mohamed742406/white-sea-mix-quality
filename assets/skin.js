/* White Sea Mix skin: layout A/B/C + day/night + side list of the 13 tests. Loaded in <head>. No calculation code here. */
(function(){
var base=(document.currentScript&&document.currentScript.src||'').replace(/[^\/]*$/,'');
var R=document.documentElement;
function ls(k,d){try{var v=CCk.g(k);return v==null?d:v}catch(e){return d}}
function lw(k,v){try{CCk.s(k,v)}catch(e){}}
var L=ls('cc-layout','A');if('ABC'.indexOf(L)<0)L='A';
R.setAttribute('data-ccl',L);if(ls('cc-side','1')==='0')R.setAttribute('data-ccside','0');
['skin-tokens.css','skin.css'].forEach(function(f){var l=document.createElement('link');l.rel='stylesheet';l.href=base+f;document.head.appendChild(l);});
var PAGE=(location.pathname.split('/').pop()||'index.html').replace('.html','')||'index';
var TESTS=[['c136','C136','التحليل المنخلي'],['c127','C127','الكثافة النوعية — خشن'],['c128','C128','الكثافة النوعية — ناعم'],['c29','C29','الكثافة الظاهرية'],['c88','C88','اختبار الأصالة'],['c142','C142','كتل الطين والجزيئات الهشة'],['c117','C117','المواد الأنعم من #200'],['c131','C131','مقاومة التآكل لوس أنجلوس'],['d2419','D2419','المكافئ الرملي'],['d4791','D4791','الجزيئات المفلطحة'],['c40','C40','الشوائب العضوية'],['tech','TECH','ورقة متابعة الفني'],['c39','C39','مقاومة الانضغاط']];
var IC={sun:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',moon:'<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',menu:'<svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',flask:'<svg viewBox="0 0 24 24"><path d="M10 2v7.5L4.5 19a2 2 0 0 0 1.7 3h11.6a2 2 0 0 0 1.7-3L14 9.5V2"/><path d="M8.5 2h7M7 16h10"/></svg>',file:'<svg viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>',print:'<svg viewBox="0 0 24 24"><path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',mix:'<svg viewBox="0 0 24 24"><path d="M4 7h16l-2 13H6zM8 7l1-4h6l1 4"/></svg>',dash:'<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',shield:'<svg viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>',chev:'<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>',cost:'<svg viewBox="0 0 24 24"><path d="M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',gear:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/></svg>'};
function isDark(){return R.classList.contains('dark');}
function themeBtn(){return document.querySelector('button[aria-label="تبديل الوضع"]');}
function build(){
 var root=document.querySelector('.min-h-screen'),hd=root&&root.querySelector(':scope>header'),mn=root&&root.querySelector(':scope>main');
 if(!root||!hd||!mn||document.querySelector('.cc-main'))return;
 var wrap=document.createElement('div');wrap.className='cc-main';root.insertBefore(wrap,hd);
 /* chrome pieces that sit inside the main column, in header order */
 wrap.appendChild(hd);
 var crumb=document.createElement('div');crumb.className='cc-crumb';
 var tabs=document.createElement('div');tabs.className='cc-tabs';
 var rib=document.createElement('div');rib.className='cc-ribbon';
 wrap.appendChild(tabs);wrap.appendChild(rib);wrap.appendChild(crumb);wrap.appendChild(mn);
 var cur=TESTS.filter(function(t){return t[0]===PAGE})[0];
 /* recent tabs (A) */
 var rec=[];try{rec=JSON.parse(ls('cc-recent','[]'))||[]}catch(e){}
 if(cur){rec=rec.filter(function(x){return x!==PAGE});rec.unshift(PAGE);rec=rec.slice(0,5);lw('cc-recent',JSON.stringify(rec));}
 function paintTabs(){tabs.innerHTML=rec.map(function(p){var t=TESTS.filter(function(x){return x[0]===p})[0];if(!t)return '';return '<a href="'+p+'.html" class="'+(p===PAGE?'on':'')+'">'+IC.file.replace('<svg','<svg width="13" height="13" style="fill:none;stroke:currentColor;stroke-width:2"')+'<span>'+t[1]+' '+t[2]+'</span></a>'}).join('');}
 paintTabs();
 /* side list */
 var side=document.createElement('aside');side.className='cc-side';
 function items(from,to){return TESTS.slice(from,to).map(function(t){return '<a class="cc-ti'+(t[0]===PAGE?' on':'')+'" href="'+t[0]+'.html"><i>'+t[1]+'</i><span>'+t[2]+'</span></a>'}).join('');}
 var shut={};try{shut=JSON.parse(ls('cc-shut','{}'))||{}}catch(e){}
 function grp(id,title,from,to){return '<button class="cc-g'+(shut[id]?' shut':'')+'" data-g="'+id+'"><span>'+title+'</span>'+IC.chev+'</button><div class="cc-items">'+items(from,to)+'</div>';}
 side.innerHTML='<div class="cc-brand">White Sea Mix</div><div class="cc-ctl-m"></div><h4>مستكشف الاختبارات</h4>'+grp('agg','الركام',0,11)+grp('con','الخرسانة',11,13).replace(/<\/div>$/,'<a class="cc-ti'+(PAGE==='stats'?' on':'')+'" href="stats.html"><i>STAT</i><span>الإحصاء وقبول المقاومة</span></a>'+'<a class="cc-ti'+(PAGE==='cubes'?' on':'')+'" href="cubes.html"><i>EN</i><span>مقاومة المكعبات</span></a><a class="cc-ti'+(PAGE==='bs'?' on':'')+'" href="bs.html"><i>BS</i><span>تصميم الخلطة BS</span></a></div>');
 side.addEventListener('click',function(e){var g=e.target.closest('.cc-g');if(g){var id=g.getAttribute('data-g');g.classList.toggle('shut');shut[id]=g.classList.contains('shut');lw('cc-shut',JSON.stringify(shut));}});
 document.body.appendChild(side);
 var ov=document.createElement('div');ov.className='cc-ov';ov.addEventListener('click',function(){R.classList.remove('cc-open')});document.body.appendChild(ov);
 /* rail (A, C) */
 var rail=document.createElement('nav');rail.className='cc-rail';
 var sect=PAGE==='mix'?'mix':PAGE==='dashboard'?'dash':'tests';
 rail.innerHTML='<a class="logo" href="index.html" style="'+(L==='C'?'':'display:none')+'">'+IC.flask+'</a><a class="'+(sect==='tests'?'on':'')+'" href="index.html" title="اختبارات المواد">'+IC.shield+'</a><a class="'+(sect==='mix'?'on':'')+'" href="mix.html" title="تصميم الخلطة">'+IC.mix+'</a><a class="'+(sect==='dash'?'on':'')+'" href="index.html" title="لوحة التحكم">'+IC.dash+'</a><a class="'+(PAGE==='stats'?'on':'')+'" href="stats.html" title="الإحصاء وقبول المقاومة">'+IC.file+'</a><a class="'+(PAGE==='station'?'on':'')+'" href="station.html" title="المحطة"><svg viewBox="0 0 24 24"><path d="M3 21V9l6 3V9l6 3V4h6v17z"/></svg></a>';
 document.body.appendChild(rail);
 /* status bar (A) and bottom nav (A, C) and fab (B) */
 var st=document.createElement('div');st.className='cc-status';st.innerHTML='<span>● محفوظ تلقائياً</span><span>الحسابات: دقة كاملة · العرض: تقريب المواصفة</span>';document.body.appendChild(st);
 var bn=document.createElement('nav');bn.className='cc-bn';
 bn.innerHTML='<a class="'+(sect==='tests'?'on':'')+'" href="#" data-open="1">'+IC.shield+'<span>الاختبارات</span></a><a class="'+(sect==='mix'?'on':'')+'" href="mix.html">'+IC.mix+'<span>الخلطة</span></a><button data-rep="1">'+IC.file+'<span>التقرير</span></button><a class="'+(sect==='dash'?'on':'')+'" href="index.html">'+IC.dash+'<span>اللوحة</span></a>';
 document.body.appendChild(bn);
 bn.querySelector('[data-open]').addEventListener('click',function(e){e.preventDefault();R.classList.add('cc-open')});
 bn.querySelector('[data-rep]').addEventListener('click',function(){if(window.CC_reportAuto)window.CC_reportAuto();});
 var fab=document.createElement('a');fab.className='cc-fab';fab.innerHTML=IC.flask+'<span>مثال تجريبي</span>';fab.style.display='';document.body.appendChild(fab);
 fab.addEventListener('click',function(){var b=document.getElementById('cc-example-btn');if(b)b.click();});
 /* header controls: burger, layout switch, day/night */
 var grpL=hd.querySelector('div>div.flex.items-center.gap-2')||hd.firstElementChild;
 var burger=document.createElement('button');burger.type='button';burger.className='cc-burger';burger.title='قائمة الاختبارات';burger.innerHTML=IC.menu;
 burger.addEventListener('click',function(){if(matchMedia('(max-width:768px)').matches){R.classList.toggle('cc-open');}else{var c=R.getAttribute('data-ccside')==='0';if(c)R.removeAttribute('data-ccside');else R.setAttribute('data-ccside','0');lw('cc-side',c?'1':'0');}});
 var ctl=document.createElement('div');ctl.className='cc-ctl';
 function ctlHtml(){return '<div class="cc-seg" title="تخطيط الواجهة">'+['A','B','C'].map(function(x){return '<button type="button" data-l="'+x+'" class="'+(x===L?'on':'')+'">'+x+'</button>'}).join('')+'</div><div class="cc-tog" title="نهاري / ليلي"><button type="button" data-t="light" class="'+(isDark()?'':'on')+'">'+IC.sun+'</button><button type="button" data-t="dark" class="'+(isDark()?'on':'')+'">'+IC.moon+'</button></div>';}
 ctl.innerHTML=ctlHtml();
 grpL.insertBefore(burger,grpL.firstChild);grpL.appendChild(ctl);
 var cm=side.querySelector('.cc-ctl-m');cm.innerHTML='<div class="cc-seg">'+['A','B','C'].map(function(x){return '<button type="button" data-l="'+x+'" class="'+(x===L?'on':'')+'">'+x+'</button>'}).join('')+'</div><div class="cc-tog"><button type="button" data-t="light">'+IC.sun+'</button><button type="button" data-t="dark">'+IC.moon+'</button></div>';
 function paintTog(){[].forEach.call(document.querySelectorAll('.cc-tog button'),function(b){b.classList.toggle('on',(b.getAttribute('data-t')==='dark')===isDark());});}
 document.addEventListener('click',function(e){
  var b=e.target.closest('[data-l],[data-t]');if(!b)return;
  if(b.hasAttribute('data-l')){lw('cc-layout',b.getAttribute('data-l'));location.reload();return;}
  var want=b.getAttribute('data-t')==='dark';if(want!==isDark()){var tb=themeBtn();if(tb)tb.click();}
  setTimeout(paintTog,50);
 });
 paintTog();
 /* B ribbon: proxies the existing header actions */
 function hdBtn(t){return [].filter.call(hd.querySelectorAll('button'),function(x){return x.textContent.indexOf(t)>=0})[0];}
 function rbn(ic,t,fn,pri){var a=document.createElement('a');a.href='#';a.className='cc-rbn'+(pri?' pri':'');a.innerHTML=IC[ic]+'<span>'+t+'</span>';a.addEventListener('click',function(e){e.preventDefault();fn()});return a;}
 function rgrp(title,btns){var g=document.createElement('div');g.className='cc-rg';var b=document.createElement('div');b.className='cc-rb';btns.forEach(function(x){b.appendChild(x)});g.appendChild(b);var l=document.createElement('div');l.className='cc-rl';l.textContent=title;g.appendChild(l);return g;}
 rib.appendChild(rgrp('ملف',[rbn('file','ملف',function(){var b=hdBtn('ملف');if(b)b.click()}),rbn('cost','التكلفة',function(){var b=hdBtn('التكلفة');if(b)b.click()})]));
 if(cur)rib.appendChild(rgrp('بيانات تجريبية',[rbn('flask','مثال تجريبي',function(){var b=document.getElementById('cc-example-btn');if(b)b.click()},true)]));
 rib.appendChild(rgrp('التقرير',[rbn('file','معاينة التقرير',function(){if(window.CC_reportAuto)window.CC_reportAuto()}),rbn('print','طباعة / PDF',function(){if(window.CC_reportAuto)window.CC_reportAuto()})]));
 rib.appendChild(rgrp('التنقل',[rbn('shield','اختبارات',function(){location.href='index.html'}),rbn('mix','الخلطة',function(){location.href='mix.html'}),rbn('dash','اللوحة',function(){location.href='index.html'})]));
 /* C breadcrumb */
 var title=cur?cur[2]+' <span dir="ltr" style="color:hsl(var(--muted-foreground));font-weight:600;font-size:13px">ASTM '+cur[1]+'</span>':(PAGE==='mix'?'تصميم الخلطة — ACI 211.1':PAGE==='dashboard'?'لوحة التحكم':'اختبارات المواد');
 crumb.innerHTML='<div class="cc-bc">'+(PAGE==='mix'?'تصميم الخلطة':PAGE==='dashboard'?'لوحة التحكم':'اختبارات المواد')+' /<b>'+title+'</b></div><div class="cc-seg"><a class="'+(sect==='tests'?'on':'')+'" href="index.html">اختبارات</a><a class="'+(sect==='mix'?'on':'')+'" href="mix.html">خلطة</a><a class="'+(sect==='dash'?'on':'')+'" href="index.html">لوحة</a></div>';
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(build,0)});else setTimeout(build,0);
})();
