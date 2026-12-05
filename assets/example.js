/* "Load example" button: fills a realistic, hand-checked trial example into the current test page.
   Values go through the page's own input events, so every calculation, the saved project and the report work as with typed data. */
(function(){
var PG=(location.pathname.split('/').pop()||'').replace('.html','');
/* index -> value, same field order the page uses (project and environment fields first) */
var D={
 c29:{i:{11:'5.2',12:'0.00283',16:'9.9',17:'10.0',18:'10.1',19:'2.63',20:'2.60',21:'1.2',22:'3'}},
 c117:{i:{11:'2000',12:'1980',13:'1000',14:'990',15:'500',16:'480'}},
 c127:{i:{11:'2035',12:'2000',13:'1250'}},
 c128:{i:{11:'500',12:'490',13:'700',14:'1010'}},
 c131:{i:{12:'5000',13:'5000',14:'3900',15:'3920'}},
 c142:{i:{12:'25',13:'1000',14:'980',16:'50',17:'1000',18:'995'}},
 c88:{rows:[[20,100,95],[30,100,96],[30,100,97],[20,100,98],[40,1000,990],[40,1000,985],[20,1000,992]],base:11},
 d2419:{i:{11:'3.9',12:'4.0',13:'5.0',14:'5.1'}},
 d4791:{i:{17:'2000',18:'120',19:'90',21:'1500',22:'100',23:'75',25:'1000',26:'60',27:'40',34:'500',35:'30',36:'20'}},
 c136:{i:{11:'5000',13:'4970'},sieve:[0,250,2400,3400,4700,4900,4980],sbase:14},
 c40:{color:2},
 cubes:{cub:[['2026-11-01','P1','7','150','455','8.10'],['2026-11-01','P1','7','150','462','8.12'],['2026-11-22','P1','28','150','700','8.11'],['2026-11-22','P1','28','150','712','8.09'],['2026-11-29','P2','28','150','688','8.13'],['2026-11-29','P2','28','150','695','8.10']]},
 stats:{},
 c39:{fc:'30',cyl:[['2026-11-01','7','410'],['2026-11-01','7','415'],['2026-11-22','28','560'],['2026-11-22','28','565'],['2026-11-29','28','540'],['2026-11-29','28','548'],['2026-12-06','28','575'],['2026-12-06','28','570']]}
};
if(!D[PG])return;
var IS_ST=PG==='stats';
var setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
function put(e,v){if(!e)return;if(e.tagName==='TEXTAREA'){Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(e,v);e.dispatchEvent(new Event('input',{bubbles:true}));return;}if(e.tagName==='SELECT'){e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}));}else{setter.call(e,v);e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));}}
function fields(){return [].filter.call(document.querySelectorAll('input,select'),function(i){return i.type!=='hidden'&&i.type!=='file'&&!i.closest('header')});}
var C136T=[{i:{11:'5000',13:'4970'},sieve:[0,250,2400,3400,4700,4900,4980],sbase:14},
 {i:{11:'4040',13:'3990'},sieve:[0,200,3200,3800,3920,4000],sbase:14},
 {i:{11:'1012',13:'998'},sieve:[0,20,140,320,580,830,950,980,1000],sbase:14}];
function c136Tabs(){var s=[].filter.call(document.querySelectorAll('span'),function(x){return x.textContent.trim()==='المواصفة:'})[0];return s?s.parentNode.parentNode.children[1].children:null}
function c136Type(){var tb=c136Tabs();if(!tb)return -1;var s=[].filter.call(document.querySelectorAll('span'),function(x){return x.textContent.trim()==='المواصفة:'})[0];var root=s.parentNode.parentNode;var t=[].filter.call(root.children,function(c){return c.offsetParent}).map(function(c){return c.innerText}).join(' ');if(/Blend Percentages/.test(t))return 3;if(/Gradation Curve — Fine/.test(t))return 2;if(/Gradation Curve — Coarse 3\/8/.test(t))return 1;if(/Gradation Curve — Coarse 3\/4/.test(t))return 0;return -1}
function putSet(d){var ins=fields();if(d.i)Object.keys(d.i).forEach(function(k){put(ins[+k],d.i[k]);});if(d.sieve)d.sieve.forEach(function(v,k){put(ins[d.sbase+k*3],String(v));});}
async function fill(){
 if(PG==='c136'){var tb=c136Tabs(),ty=c136Type();
  if(tb&&ty===3){for(var q=0;q<3;q++){tb[q].click();await sleep(250);putSet(C136T[q]);await sleep(150);}
   tb[3].click();await sleep(300);var bi=[].filter.call(document.querySelectorAll('input'),function(x){return x.offsetParent&&x.type==='number'&&x.closest('div')&&/Blend Percentages|نسب المزج/.test((x.closest('.glass-card')||x.parentNode).textContent)});
   [40,20,40].forEach(function(v,k){put(bi[k],String(v))});return;}
  if(tb&&ty>=0){putSet(C136T[ty]);return;}}
 var d=D[PG],ins=fields();
 if(d.i)Object.keys(d.i).forEach(function(k){put(ins[+k],d.i[k]);});
 if(d.rows)d.rows.forEach(function(r,i){r.forEach(function(v,j){put(ins[d.base+i*3+j],String(v));});});
 if(d.sieve)d.sieve.forEach(function(v,k){put(ins[d.sbase+k*3],String(v));});
 if(d.color){var h=document.getElementById('c40-color');if(h){setter.call(h,String(d.color));h.dispatchEvent(new Event('input',{bubbles:true}));h.dispatchEvent(new Event('change',{bubbles:true}));}}
 if(IS_ST){put(document.getElementById('s-fc'),'30');put(document.getElementById('s-data'),'31.2 33.5 29.8 34.1 32.4 35.0 30.8 33.1 32.9 31.5');return;}
 if(d.cub){var sec2=document.querySelector('.print-section')||document.body;var add2=[].filter.call(sec2.querySelectorAll('button'),function(b){return /إضافة عينة/.test(b.textContent)})[0];var have2=function(){var q={};[].forEach.call(sec2.querySelectorAll('tbody tr[data-i]'),function(t){q[t.getAttribute('data-i')]=1});return Object.keys(q).length;};var g2=0;while(have2()<d.cub.length&&add2&&g2++<40){add2.click();await sleep(120);}await sleep(200);var sn={};[].forEach.call(sec2.querySelectorAll('tbody tr[data-i]'),function(tr){var i=+tr.getAttribute('data-i');if(sn[i]||!d.cub[i])return;sn[i]=1;var x=tr.querySelectorAll('input,select'),c=d.cub[i];put(x[0],c[0]);put(x[1],c[1]);put(x[2],c[2]);put(x[3],c[3]);put(x[4],c[4]);put(x[7],c[5]);});}
 if(d.cyl){
  var sec=document.querySelector('.print-section');
  var add=[].filter.call(sec.querySelectorAll('button'),function(b){return /إضافة عينة/.test(b.textContent)})[0];
  var have=function(){var s={};[].forEach.call(sec.querySelectorAll('tbody tr[data-i]'),function(t){s[t.getAttribute('data-i')]=1});return Object.keys(s).length;};
  var guard=0;while(have()<d.cyl.length&&add&&guard++<40){add.click();await sleep(120);}
  await sleep(200);var seen={};
  [].forEach.call(sec.querySelectorAll('tbody tr[data-i]'),function(tr){var i=+tr.getAttribute('data-i');if(seen[i]||!d.cyl[i])return;seen[i]=1;var x=tr.querySelectorAll('input');put(x[0],d.cyl[i][0]);put(x[1],'P'+(d.cyl[i][0]>'2026-11-10'?2:1));put(x[2],d.cyl[i][1]);put(x[3],d.cyl[i][2]);put(x[4],'300');});
  put(sec.querySelector('input[placeholder="25"]'),d.fc);
 }
}
var LK=false,lkBtn=null,lkMo=null;
function applyLock(){
 var els=[].slice.call(document.querySelectorAll('input,select,textarea')).filter(function(i){return i.type!=='hidden'&&!i.closest('header')});
 els.forEach(function(e){e.disabled=LK;});
 [].forEach.call(document.querySelectorAll('button'),function(b){if(b.closest('header')||b===lkBtn)return;if(b.id==='cc-example-btn'||b.id==='cc-clear-btn'||b.hasAttribute('data-del')||/إضافة عينة|إضافة صف|Add/.test(b.textContent)){b.disabled=LK;b.style.opacity=LK?'.45':'';}});
}
function toggleLock(){
 LK=!LK;
 lkBtn.innerHTML=LK?'<span>🔒 النتائج مقفلة — اضغط للفتح</span>':'<span>🔓 قفل النتائج</span>';
 lkBtn.className=lkBtn.className.replace(/ ?cc-lk-on/,'')+(LK?' cc-lk-on':'');
 lkBtn.style.cssText=LK?'background:rgba(245,158,11,.15);border-color:rgba(245,158,11,.4);color:#f59e0b':'';
 applyLock();
 if(LK&&!lkMo){lkMo=new MutationObserver(function(){if(LK){lkMo.disconnect();applyLock();lkMo.observe(document.body,{childList:true,subtree:true});}});lkMo.observe(document.body,{childList:true,subtree:true});}
 if(!LK&&lkMo){lkMo.disconnect();lkMo=null;}
}
function mkLock(base){var l=document.createElement('button');l.id='cc-lock-btn';l.type='button';l.className=base.className.replace(/bg-primary\/10|border-primary\/30|text-primary/g,'')+' border border-border';l.innerHTML='<span>🔓 قفل النتائج</span>';l.title='قفل المدخلات والنتائج من التعديل';l.addEventListener('click',toggleLock);lkBtn=l;return l;}
function clearAll(){
 var d=D[PG]||{};
 [].forEach.call(document.querySelectorAll('input[data-del],button[data-del]'),function(x){});
 fields().forEach(function(e){if(e.tagName==='SELECT')return;if(e.type==='date'||e.type==='checkbox'||e.type==='radio')return;if(e.value!=='')put(e,'');});
 if(d.color){var h=document.getElementById('c40-color');if(h)put(h,'');}
}
function add(){
 var pb=document.querySelector('header button[title="Print Settings"]');if(IS_ST){var r0=document.getElementById('s-root');if(!r0||document.getElementById('cc-example-btn'))return;var bb=document.createElement('button');bb.id='cc-example-btn';bb.type='button';bb.className='px-3 py-1.5 rounded-lg text-xs font-bold bg-primary/10 border border-primary/30 text-primary mb-3';bb.textContent='مثال تجريبي';bb.addEventListener('click',function(){fill()});r0.parentNode.insertBefore(bb,r0);var bc=document.createElement('button');bc.id='cc-clear-btn';bc.type='button';bc.className=bb.className.replace('bg-primary/10 border-primary/30 text-primary','border-border text-muted-foreground')+' mr-2';bc.textContent='مسح المدخلات';bc.addEventListener('click',function(){put(document.getElementById('s-fc'),'');put(document.getElementById('s-data'),'')});r0.parentNode.insertBefore(bc,r0);var bl=mkLock(bb);bl.className+=' mr-2';r0.parentNode.insertBefore(bl,r0);return;}
 if(!pb||document.getElementById('cc-example-btn'))return;
 var en=false;try{en=CCk.g('wsm-lang')==='en'}catch(e){}
 var b=document.createElement('button');b.id='cc-example-btn';b.type='button';b.className=pb.className.replace('px-2.5','px-3');
 b.title=en?'Fill a realistic trial example':'تعبئة مثال تجريبي واقعي';
 b.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2v7.5L4.5 19a2 2 0 0 0 1.7 3h11.6a2 2 0 0 0 1.7-3L14 9.5V2"/><path d="M8.5 2h7"/><path d="M7 16h10"/></svg><span class="hidden sm:inline">'+(en?'Example':'مثال تجريبي')+'</span>';
 b.addEventListener('click',function(){b.disabled=true;fill().then(function(){b.disabled=false;});});
 pb.parentNode.insertBefore(b,pb.nextSibling);
 var c=b.cloneNode(false);c.id='cc-clear-btn';c.title=en?'Reset and clear all inputs':'إعادة تعيين ومسح المدخلات';
 c.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg><span class="hidden sm:inline">'+(en?'Reset':'مسح')+'</span>';
 c.addEventListener('click',function(){clearAll()});
 b.parentNode.insertBefore(c,b.nextSibling);
 c.parentNode.insertBefore(mkLock(c),c.nextSibling);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();
})();
