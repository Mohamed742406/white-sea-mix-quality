/* Unified per-tab button bar: Reset, Example, Export, Import. Each button touches only the data of the tab it is on. */
(function(){
var PG=(location.pathname.split('/').pop()||'').replace('.html','');
var RAW=/^(c127|c128|c29|c131|c117|c142|c88|d2419|d4791)$/;
var KEYS={c136:['cc-c136'],cubes:['cc-cubes'],tech:['cc-tech'],c39:['cc-c39'],c40:['cc-c40-res'],clients:['cc-clients'],quality:['cc-class'],bs:['cc-bs'],mix:['cc-mix'],stats:['cc-stats']};
var SL={station:['materials','grades','settings'],inward:['inward','inFields'],deliveries:['deliveries','production','over','dlFields'],balance:['adj'],waste:['waste','cost'],reports:[],stcubes:['cube'],sync:[]};
var NAME={station:'الخلطات والمعدلات (المحطة)',inward:'الوارد (المحطة)',deliveries:'التسليمات والإنتاج (المحطة)',balance:'الرصيد والتنبيهات (المحطة)',waste:'الهالك والتكلفة والطاقة (المحطة)',reports:'تقارير المحطة',stcubes:'مكعبات المحطة',sync:'المزامنة والأدوار (المحطة)',mix:'تصميم الخلطات',bs:'تصميم الخلطات BS',quality:'فحص المطابقة',tech:'متابعة الفني',stats:'الإحصاء',clients:'العملاء والتقارير',cubes:'المكعبات',c136:'C136',c127:'C127',c128:'C128',c29:'C29',c88:'C88',c142:'C142',c117:'C117',c131:'C131',d2419:'D2419',d4791:'D4791',c40:'C40',c39:'C39'};
var KIND=SL[PG]?'slice':RAW.test(PG)?'raw':KEYS[PG]?'keys':'';
if(!KIND||!(PG in NAME))return;
function ls(k){try{return CCk.g(k)}catch(e){return null}}
function fields(){return [].slice.call(document.querySelectorAll('input,select,textarea')).filter(function(i){return i.type!=='file'&&i.type!=='hidden'&&i.type!=='button'&&!i.hasAttribute('data-cc-skip')&&!i.closest('#cc-tabbar,header,#cc-rep-dlg')})}
var setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;
function put(el,v){if(!el)return;if(el.tagName==='SELECT'||el.tagName==='TEXTAREA'){el.value=v}else setter.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))}
/* does the tab hold any user data right now? */
function hasData(){
 if(PG==='stcubes'){var cd={};try{cd=(JSON.parse(ls('cc-station')||'{}').cube)||{}}catch(e){}return !(cd.rows||[]).some(function(x){return x.demo})&&(Object.keys(cd.req||{}).some(function(k){return cd.req[k]!==''})||Object.keys(cd.link||{}).length>0)}
 if(KIND==='slice'){var d={};try{d=JSON.parse(ls('cc-station')||'{}')}catch(e){}return SL[PG].some(function(k){var v=d[k];return Array.isArray(v)?v.some(function(x){return !x.demo}):v&&typeof v==='object'?Object.keys(v).some(function(z){return v[z]!==''&&v[z]!=null}):false})}
 if(KIND==='raw'){try{var r=JSON.parse(ls('cc-raw')||'{}')[PG];return !!(r&&r.all&&r.all.some(function(v){return v!==''}))}catch(e){return false}}
 if(KIND==='keys')return KEYS[PG].some(function(k){var v=ls(k);return v&&v!=='null'&&v!=='{}'&&v!=='[]'});
 return fields().some(function(e){return(e.type!=='checkbox'&&e.type!=='radio'&&e.tagName!=='SELECT'&&e.type!=='date')&&e.value!==''})}
function snapshot(){
 if(KIND==='slice'){var d={};try{d=JSON.parse(ls('cc-station')||'{}')}catch(e){}var o={};SL[PG].forEach(function(k){o[k]=d[k]===undefined?null:d[k]});return {'cc-station.slice':JSON.stringify(o)}}
 if(KIND==='raw'){var r={};try{r=JSON.parse(ls('cc-raw')||'{}')}catch(e){}return {'cc-raw.page':JSON.stringify(r[PG]||null)}}
 if(KIND==='keys'){var d2={};KEYS[PG].forEach(function(k){d2[k]=ls(k)});return d2}
 return {'dom.fields':JSON.stringify(fields().map(function(e){return (e.type==='checkbox'||e.type==='radio')?(e.checked?'1':'0'):e.value}))}}
function restore(data){
 if(KIND==='slice'){var s=JSON.parse(data['cc-station.slice']);var d={};try{d=JSON.parse(ls('cc-station')||'{}')}catch(e){}SL[PG].forEach(function(k){if(s[k]!==null&&s[k]!==undefined)d[k]=s[k];else delete d[k]});d.at=Date.now();CCk.s('cc-station',JSON.stringify(d));return}
 if(KIND==='raw'){var v=JSON.parse(data['cc-raw.page']||'null');var r={};try{r=JSON.parse(ls('cc-raw')||'{}')}catch(e){}if(v)r[PG]=v;else delete r[PG];CCk.s('cc-raw',JSON.stringify(r));return}
 if(KIND==='keys'){KEYS[PG].forEach(function(k){if(data[k]!=null)CCk.s(k,data[k]);else CCk.d(k)});return}
 var a=JSON.parse(data['dom.fields']),f=fields();f.forEach(function(e,i){if(a[i]==null)return;if(e.type==='checkbox'||e.type==='radio'){e.checked=a[i]==='1';e.dispatchEvent(new Event('change',{bubbles:true}))}else put(e,a[i])})}
function validate(j){
 if(!j||j.app!=='White Sea Mix'||!j.data||typeof j.data!=='object')return 'هذا الملف ليس نسخة White Sea Mix صالحة.';
 if(j.scope!==PG)return 'هذا الملف خاص بالتبويب "'+j.scope+'" وليس "'+PG+'".';
 var ks=Object.keys(j.data);if(!ks.length)return 'الملف فاضي.';
 for(var i=0;i<ks.length;i++){var v=j.data[ks[i]];if(v!==null&&typeof v!=='string')return 'محتوى الملف غير صالح.';if(v&&/^(cc-station\.slice|cc-raw\.page|dom\.fields)$|^cc-/.test(ks[i])){try{JSON.parse(v)}catch(e){if(!/^cc-(c136|cubes|tech|c39|c40-res|clients|class|bs)$/.test(ks[i]))return 'محتوى الملف غير صالح.'}}}
 if(KIND==='slice'){try{var s=JSON.parse(j.data['cc-station.slice']);if(!s||typeof s!=='object')throw 0}catch(e){return 'الملف ناقص بيانات التبويب.'}}
 if(KIND==='raw'&&!('cc-raw.page' in j.data))return 'الملف ناقص بيانات التبويب.';
 if(KIND==='dom'){try{var a=JSON.parse(j.data['dom.fields']);if(!Array.isArray(a)||a.length!==fields().length)return 'عدد الخانات في الملف ('+(a&&a.length)+') مختلف عن الصفحة ('+fields().length+'). لم يتغير شيء.'}catch(e){return 'الملف ناقص بيانات التبويب.'}}
 if(KIND==='keys'&&!KEYS[PG].some(function(k){return k in j.data}))return 'الملف ناقص بيانات التبويب.';
 return ''}
function dl(name,obj){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(obj)],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){a.remove()},300);try{CCk.s('cc-lastbackup',Date.now())}catch(e){}}
function doExport(){if(PG==='reports'||PG==='sync')return alert('يجمع تبويب تقارير المحطة بيانات تبويبات المحطة الأخرى، ويدير تبويب المزامنة المزامنة نفسها، وليس لأي منهما بيانات خاصة، فلا يوجد تصدير. صدّر من كل تبويب على حدة.');dl('wsm-'+PG+'.json',{app:'White Sea Mix',v:1,scope:PG,at:Date.now(),data:snapshot()})}
function doImport(f){if(PG==='reports'||PG==='sync')return alert('يجمع تبويب تقارير المحطة بيانات تبويبات المحطة الأخرى، ويدير تبويب المزامنة المزامنة نفسها، وليس لأي منهما بيانات خاصة، فلا يوجد استيراد. استورد في كل تبويب على حدة.');var r=new FileReader();r.onload=function(){var j,er;try{j=JSON.parse(r.result)}catch(e){er='هذا الملف ليس نسخة White Sea Mix صالحة.'}if(!er)er=validate(j);if(er)return alert(er+' لم يتغير شيء.');
 if(!confirm('سيتم استبدال بيانات "'+NAME[PG]+'" فقط بمحتوى هذا الملف. لن تتغير التبويبات الأخرى. هل نكمل؟'))return;
 try{restore(j.data)}catch(e){return alert('فشل الاستيراد: '+e.message)}
 if(KIND==='dom'){flag(0);setTimeout(function(){alert('تم الاستيراد.')},200)}else location.reload()};r.readAsText(f)}
function flag(v){try{if(v)CCk.s('cc-ex-'+PG,'1');else CCk.d('cc-ex-'+PG)}catch(e){}}
function cl(){try{var a=JSON.parse(ls('cc-clients')||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}}
function isEx(){if(PG==='clients')return cl().some(function(c){return c.demo});return ls('cc-ex-'+PG)==='1'}
function doReset(){if(PG==='reports'||PG==='sync')return alert('يجمع تبويب تقارير المحطة بيانات تبويبات المحطة الأخرى، ويدير تبويب المزامنة المزامنة نفسها، وليس لأي منهما بيانات خاصة، فلا توجد إعادة تعيين. زر "مسح المثال" في الأعلى يمسح بيانات المثال فقط.');
 var msg=isEx()?'سيتم مسح المثال التجريبي من "'+NAME[PG]+'". نكمل؟':'سيتم مسح بيانات "'+NAME[PG]+'" (البيانات التي كتبتها). لن تتغير التبويبات الأخرى. هل نكمل؟';
 if(PG==='station'&&!isEx()&&hasData())msg+='\nتنبيه: تستخدم الخامات والدرجات صفحات الوارد والتسليمات والرصيد، وهتفقد الربط بيها.';
 if(PG==='clients'&&isEx()){if(!confirm('سيتم مسح العميل التجريبي [مثال] فقط. لن يتأثر عملاؤك الحقيقيون. هل نكمل؟'))return;CCk.s('cc-clients',JSON.stringify(cl().filter(function(c){return !c.demo})));location.reload();return}
 if(!confirm(msg))return;flag(0);
 if(KIND==='slice'){var d={};try{d=JSON.parse(ls('cc-station')||'{}')}catch(e){}SL[PG].forEach(function(k){d[k]=(k==='settings'||k==='over'||k==='cost'||k==='cube')?{}:[]});CCk.s('cc-station',JSON.stringify(d));location.reload();return}
 if(KIND==='raw'){var r={};try{r=JSON.parse(ls('cc-raw')||'{}')}catch(e){}delete r[PG];CCk.s('cc-raw',JSON.stringify(r));location.reload();return}
 if(KIND==='keys'){KEYS[PG].forEach(function(k){CCk.d(k)});location.reload();return}
 fields().forEach(function(e){if(e.tagName==='SELECT'||e.type==='date'||e.type==='checkbox'||e.type==='radio')return;if(e.value!=='')put(e,'')})}
function doExample(){
 if(PG==='sync')return alert('ليس لتبويب المزامنة بيانات خاصة، فلا يوجد مثال خاص به. حمّل مثال المحطة من أي تبويب آخر.');
 if(PG==='clients'){if(cl().some(function(c){return c.demo}))return alert('المثال التجريبي محمّل بالفعل. امسحه أولا إذا أردت تحميله مرة أخرى.');
  if(cl().length&&!confirm('لديك عملاء حقيقيون. سيُضاف بجانبهم عميل تجريبي معلّم [مثال]، ويمكنك مسحه وحده بزر إعادة تعيين. هل نكمل؟'))return;
  var a=cl();a.push({id:'demo'+Date.now().toString(36),demo:1,name:'[مثال] شركة النور للمقاولات',projects:[{id:'demop'+Date.now().toString(36),name:'[مثال] برج سكني - أساسات'}],reports:[]});CCk.s('cc-clients',JSON.stringify(a));location.reload();return}
 if(PG==='tech')return alert('تبويب متابعة الفني مربوط بمجموعات عينات C39. أضف مجموعة في تبويب C39 (أو حمّل مثالا هناك) وستظهر هنا، حتى لا يكتب المثال في تبويب آخر.');
 if(PG==='bs'){var bx=document.getElementById('b-ex');if(!bx)return alert('المثال غير جاهز.');if(isEx()){if(!confirm('المثال التجريبي محمّل بالفعل. تحمّله تاني؟'))return}else if(hasData()&&!confirm('توجد بيانات كتبتها في هذا التبويب. سيكتب المثال فوقها. هل نكمل؟'))return;window.__ccFilling=1;bx.click();flag(1);setTimeout(function(){window.__ccFilling=0;flag(1)},3500);return}
 if(PG==='quality')return alert('تبويب فحص المطابقة بيجمع نتائج تبويبات الاختبارات التانية، فمفيش مثال خاص بيه. حمّل مثال في تبويبات الاختبارات (C127, C29 ...) وهتلاقي النتائج هنا.');
 if(PG==='mix'){var mb=[].filter.call(document.querySelectorAll('main button'),function(x){return x.textContent.trim()==='مثال تجريبي'&&!x.closest('#cc-tabbar')})[0];if(!mb)return alert('افتح تاب بيانات التصميم الأول.');
  if(hasData()&&!confirm('توجد بيانات كتبتها في هذا التبويب. سيكتب المثال فوقها. هل نكمل؟'))return;mb.click();return}
 if(KIND==='slice'){var b=document.getElementById('demo-load');if(!b)return alert('لا يوجد مثال لهذا التبويب');b.click();return}
 var eb=document.getElementById('cc-example-btn');if(!eb)return alert('المثال التجريبي لهذا التبويب غير جاهز.');
 if(isEx()){if(!confirm('المثال التجريبي محمّل بالفعل. تحمّله تاني؟'))return}
 else if(hasData()&&!confirm('توجد بيانات كتبتها في هذا التبويب. سيكتب المثال فوقها. هل نكمل؟'))return;
 window.__ccFilling=1;eb.click();flag(1);setTimeout(function(){window.__ccFilling=0;flag(1)},3500)}
function css(){if(document.getElementById('cc-tabbar-css'))return;var s=document.createElement('style');s.id='cc-tabbar-css';
 s.textContent='#cc-tabbar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 12px;padding:8px 10px;border:1px solid rgba(148,163,184,.35);border-radius:10px;background:rgba(148,163,184,.08);font-family:Cairo,system-ui,sans-serif}#cc-tabbar b{font-size:12px;opacity:.8;margin-inline-end:6px}#cc-tabbar button{border:1px solid rgba(59,130,246,.55);background:rgba(59,130,246,.14);color:inherit;border-radius:8px;padding:5px 12px;font:700 13px Cairo,system-ui,sans-serif;cursor:pointer}#cc-tabbar button.r{border-color:rgba(239,68,68,.6);background:rgba(239,68,68,.12)}#cc-tabbar button:hover{filter:brightness(1.15)}#cc-example-btn,#cc-clear-btn,#cc-bkx,#cc-bki{display:none!important}@media print{#cc-tabbar{display:none!important}}';document.head.appendChild(s)}
function build(anchor,where){if(document.getElementById('cc-tabbar'))return true;css();
 var bar=document.createElement('div');bar.id='cc-tabbar';bar.setAttribute('data-cc-skip','1');
 bar.innerHTML='<b>بيانات هذا التبويب:</b><button type="button" class="r" id="tb-reset">إعادة تعيين</button><button type="button" id="tb-ex">مثال تجريبي</button><button type="button" id="tb-exp">تصدير</button><button type="button" id="tb-imp">استيراد</button><input type="file" id="tb-file" accept=".json,application/json" style="display:none" data-cc-skip="1">';
 if(where==='before')anchor.parentNode.insertBefore(bar,anchor);else anchor.insertBefore(bar,anchor.firstChild);
 bar.querySelector('#tb-reset').onclick=doReset;bar.querySelector('#tb-ex').onclick=doExample;bar.querySelector('#tb-exp').onclick=doExport;
 var fi=bar.querySelector('#tb-file');bar.querySelector('#tb-imp').onclick=function(){fi.click()};fi.onchange=function(){var f=fi.files[0];fi.value='';if(f)doImport(f)};
 /* any edit after loading an example makes the data the user's own */
 document.addEventListener('input',function(e){if(isEx()&&!(e.target.closest&&e.target.closest('#cc-tabbar'))&&!window.__ccFilling)flag(0)},true);
 return true}
function place(){
 var m=document.querySelector('main');if(m)return build(m,'in');
 var tb=document.querySelector('.tabs');if(tb)return build(tb,'before');
 var h=document.querySelector('header');if(h&&h.parentNode)return build(h.nextSibling||h,'before');
 var r=document.getElementById('root');if(r&&r.firstElementChild&&r.firstElementChild.firstElementChild)return build(r.firstElementChild,'in');
 return false}
var n=0,iv=setInterval(function(){n++;if(place()||n>80)clearInterval(iv)},250);
window.CCTabBar={kind:KIND,hasData:hasData,snapshot:snapshot,restore:restore,validate:validate};
})();
