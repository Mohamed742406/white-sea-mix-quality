/* White Sea Mix live report: reads the test pages' own fields/tables/charts (nothing typed again, nothing hardcoded) and lays them out with CCReport in one of four styles. */
(function(){
var AR=/[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
var DIC={'حجم المكعب (mm)':'Cube size (mm)','الكتلة (kg)':'Mass (kg)','fc (MPa)':'fc (MPa)','نمط الكسر (EN 12390-3 7.3)':'Failure type (7.3, Fig. 1 / 2)','ملاحظات / حالة العينة':'Notes / specimen condition','تاريخ الصب':'Cast date','الوزن (g)':'Weight (g)','الكثافة (kg/m³) (9.3)':'Density (kg/m³) (9.3)','الكثافة (kg/m³)':'Density (kg/m³)','رقم الصبة / العينة':'Pour / Sample No.','الطول L (mm)':'Length L (mm)','L/D (جدول 9.2)':'L/D and factor (C39 9.2)','العمر الفعلي (ساعة)':'Actual age (h)','تفاوت العمر (8.3)':'Age tolerance (C39 8.3)','نمط الكسر (Fig. 2)':'Fracture type (Fig. 2)','عيوب / ملاحظات (10.1.9)':'Defects / notes (10.1.9)','الإجمالي':'Total','المجموع':'Total','الاجمالي':'Total','إجمالي الركام الناعم':'Fine aggregate total','إجمالي الركام الخشن':'Coarse aggregate total','إجمالي الفقد الموزون':'Weighted total loss','متوسط 28 يوم':'28-day average','الأدنى (28 يوم)':'28-day minimum','عدد عينات 28 يوم':'28-day sample count','عينة':'samples','التاريخ':'Date','العمر (يوم)':'Age (days)','القطر (mm)':'Diameter (mm)','الحمل (kN)':'Load (kN)','المساحة mm²':'Area (mm²)','نمط الكسر':'Fracture type','ملاحظات / وصف العينة':'Sample description / notes','ملاحظات الاختبار':'Field notes','الوحدة':'Unit','الحالة':'Status','النتيجة':'Result','البيان':'Description','القيمة':'Value','ملاحظات':'Remarks','مطابق ✓':'Pass'};
var STAT={'مطابق':'Pass','غير مطابق':'Fail','لم يُدخل':'Not entered','مطابقة':'Pass'};
function clean(t){return String(t==null?'':t).replace(/\s+/g,' ').trim();}
function en(t){t=clean(t);if(!t)return '';if(STAT[t])return STAT[t];if(DIC[t])return DIC[t];if(!AR.test(t))return t;
  if(/=/.test(t)){var eq=clean(t.replace(/[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]+/g,' '));if(/[A-Za-z]/.test(eq))return eq;}
  var parts=t.split(/\s\/\s|\s—\s/);var lat=parts.filter(function(p){return !AR.test(p)&&/[A-Za-z]/.test(p)});if(lat.length)return clean(lat.join(' — '));
  var s=t.replace(/[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]+/g,' ').replace(/[①②③④⑤⑥⑦⑧⑨⑩⚖📦📋]/g,'').replace(/\(\s*\)/g,'').replace(/^[\s\/:—\-\.\)]+|[\s\/:—\-\.]+$/g,'');return clean(s);}
function enEl(e){if(!e)return '';var m=e.querySelector&&e.querySelector('.font-mono');if(m&&clean(m.textContent)){var full=clean(e.textContent);if(full&&full!==clean(m.textContent)&&/=/.test(full))return en(full);return en(m.textContent);}
  if(e.querySelectorAll){var sp=[].slice.call(e.querySelectorAll('span,label,p')).filter(function(x){return !x.children.length&&clean(x.textContent)&&!AR.test(x.textContent)&&/[A-Za-z]/.test(x.textContent)});if(sp.length&&AR.test(e.textContent))return en(sp[sp.length-1].textContent);}
  return en(e.textContent);}
function hasCls(e,c){return e.classList&&e.classList.contains(c);}
var ALLOWPB=0;
function skip(e){if(!e||e.nodeType!==1)return true;var t=e.tagName;if(t==='BUTTON'||t==='SCRIPT'||t==='STYLE'||t==='NOSCRIPT')return true;
  if((hasCls(e,'hidden')&&!(hasCls(e,'print:block')&&ALLOWPB>0))||hasCls(e,'print:hidden')||hasCls(e,'cc-noprint')||hasCls(e,'test-guide-box')||hasCls(e,'fixed'))return true;
  if(e.getAttribute&&(e.getAttribute('aria-hidden')==='true'&&t!=='svg'))return true;
  if(e.style&&e.style.display==='none'&&ALLOWPB<2)return true;return false;}
function val(e){var t=e.tagName;if(t==='INPUT'){if(e.type==='checkbox')return e.checked?'Yes':'No';return clean(e.value);}if(t==='SELECT'){var o=e.options[e.selectedIndex];return o?en(o.textContent):'';}if(t==='TEXTAREA')return clean(e.value);return clean(e.textContent);}
function cellText(c){var i=c.querySelector('input,select,textarea');if(i){var v=val(i);var pc=c.querySelector('.cc-pc');if(pc&&clean(pc.textContent)&&v)v+=' ('+clean(pc.textContent)+')';return v;}return enEl(c)||'';}
function tableOf(t){var head=[].map.call(t.querySelectorAll('thead th'),function(h){return enEl(h)});
  var rows=[].map.call(t.querySelectorAll('tbody tr,tfoot tr'),function(r){if(skip(r))return null;var o=[];[].forEach.call(r.cells,function(c){o.push(cellText(c));for(var k=1;k<(c.colSpan||1);k++)o.push('')});return o}).filter(Boolean);
  if(!head.length&&rows.length){head=rows.shift();}
  /* drop columns that are only the Arabic unit header */
  var n=head.length;rows.forEach(function(r){while(r.length<n)r.push('')});
  for(var c=n-1;c>=0;c--){if(!head[c]&&rows.every(function(r){return !r[c]})){head.splice(c,1);rows.forEach(function(r){r.splice(c,1)})}}
  return {head:head,rows:rows};}
var PH={'اسم المشروع':'Project','المقاول':'Contractor','الاستشاري':'Consultant','رقم العينة':'Sample No.','تاريخ الاختبار':'Test Date','اسم المعمل':'Laboratory'};
function fieldOf(d){if(d.querySelector('button[style*=background],.test-guide-box,table'))return null;var ins=[].slice.call(d.querySelectorAll('input,select,textarea')).filter(function(i){return i.type!=='file'&&i.type!=='button'&&i.type!=='hidden'});if(ins.length!==1)return null;
  var labs=[].slice.call(d.querySelectorAll('label'));var i=ins[0];var l;
  if(PH[i.placeholder])l=PH[i.placeholder];
  else if(labs.length){var mono=labs.filter(function(x){return hasCls(x,'font-mono')});var inner=labs.length===1?labs[0].querySelector('.font-mono'):null;if(inner&&clean(inner.textContent)){var un=(labs[0].textContent.replace(inner.textContent,'').match(/\(([^)]*[A-Za-z³²%][^)]*)\)/)||[])[1];l=clean(inner.textContent)+(un&&inner.textContent.indexOf('(')<0?' ('+un+')':'');}else l=mono.length?en(mono[0].textContent):en(labs.map(function(x){return x.textContent}).join(' / '));if(!l&&PH[i.placeholder])l=PH[i.placeholder];}
  else{var p0=d.querySelector('p,span');var tx=p0?enEl(p0):'';var ns=i.nextElementSibling;var us=ns&&ns.tagName==='SPAN'&&clean(ns.textContent).length<12?en(ns.textContent):'';if(us==='°')us='°C';if(!tx)return null;l=tx+(us?' ('+us+')':'');}
  l=l.replace(/\s*\(optional\)\s*/i,'');
  return {l:l,v:val(i)};}
function svgOf(s){var r=s.getBoundingClientRect();if(r.width<160||r.height<80)return null;var c=s.cloneNode(true);
  [].forEach.call(c.querySelectorAll('.recharts-tooltip-wrapper,.recharts-legend-wrapper'),function(x){x.remove()});
  var vb=s.getAttribute('viewBox')||('0 0 '+Math.round(r.width)+' '+Math.round(r.height));c.setAttribute('viewBox',vb);c.removeAttribute('width');c.removeAttribute('height');c.setAttribute('style','width:100%;height:auto;direction:ltr');
  [].forEach.call(c.querySelectorAll('text'),function(x){var f=x.getAttribute('fill');if(!f||/^(#?fff|white|currentColor|none)/i.test(f)||/var\(/.test(f))x.setAttribute('fill','#333');x.style.fill=x.getAttribute('fill');x.style.fontFamily='Cairo,Arial';});
  [].forEach.call(c.querySelectorAll('line,path'),function(x){var st=x.getAttribute('stroke');var w=parseFloat(x.getAttribute('stroke-width')||'1');if(st&&(/var\(/.test(st)||/^(#?fff|white)/i.test(st)||/^hsl/i.test(st)&&w<2))x.setAttribute('stroke',w>=2?'#1d4ed8':'#cfd6e4');});
  return c.outerHTML;}
/* ---- extract ---- */
function isCard(e){return e.classList&&(e.classList.contains('print-section')||e.classList.contains('glass-card')||e.classList.contains('glass-card-elevated'));}
function cardTitle(c){var ttl='';
  if(c.classList.contains('print-section')){var ms=[].slice.call(c.querySelectorAll('.font-mono')).map(function(m){return clean(m.textContent).replace(/^\(|\)$/g,'')}).filter(function(x){return x.length>14&&!AR.test(x)});ttl=ms[0]||'';return ttl;}
  var p=c.querySelector('p.font-bold,.font-bold,.font-black');if(!p)return '';var par=p.parentElement;var m=par&&par.querySelector(':scope > .font-mono');return m&&clean(m.textContent)?en(m.textContent):en(p.textContent);}
function extract(){
  var root=document.querySelector('#root')||document.body;var out={proj:[],env:[],blocks:[],title:'',std:''};
  function push(card,b){card.n=(card.n||0)+1;b.title=card.title;out.blocks.push(b);}
  function addField(f,card){card.n=(card.n||0)+1;
    if(Object.keys(PH).some(function(k){return PH[k]===f.l})){if(!out.proj.some(function(x){return x[0]===f.l}))out.proj.push([f.l,f.v]);return;}
    if(card.info){if(!out.env.some(function(x){return x[0]===f.l}))out.env.push([f.l,f.v]);return;}
    var b=card.cur;if(!b||out.blocks.indexOf(b)<0){b=card.cur={kind:'kv',items:[]};push(card,b);}b.items.push([f.l,f.v]);}
  function walk(e,card){
    if(skip(e))return;var t=e.tagName;
    if(isCard(e)&&e.parentElement){var hasP=[].some.call(e.querySelectorAll('input'),function(i){return PH[i.placeholder]});
      var nc={title:cardTitle(e),cur:null,info:!e.classList.contains('print-section')&&/Temp|Humidity|Technician/.test(e.textContent)&&!e.querySelector('table')&&!hasP};
      if(e.classList.contains('print-section')){var sm=(e.textContent.match(/ASTM\s?[A-Z]\d{2,4}(?:\/[A-Z]\d+M?)?/)||[''])[0];out.std=out.std||sm;out.title=out.title||nc.title;}
      var kids=[].slice.call(e.children);ALLOWPB=0;kids.forEach(function(k){walk(k,nc)});if(!nc.n){ALLOWPB=1;kids.forEach(function(k){walk(k,nc)});if(!nc.n){ALLOWPB=2;kids.forEach(function(k){walk(k,nc)});}ALLOWPB=0;}return;}
    if(t==='DIV'&&e.children.length>=3&&[].every.call(e.children,function(k){return k.tagName==='BUTTON'&&/background/.test(k.getAttribute('style')||'')})){
      var sel=[].filter.call(e.children,function(k){return !/border-transparent/.test(k.className)})[0];
      var nm=sel?clean(sel.querySelector('span').textContent):'';var fl=sel&&/فشل|Fail/.test(sel.textContent);
      var COL={'أصفر شاحب جداً':'Very pale yellow','أصفر فاتح':'Light yellow','أصفر متوسط':'Medium yellow','أصفر غامق':'Dark yellow','بني غامق':'Dark brown'};
      var dn=sel?(COL[clean(sel.children[1]&&sel.children[1].textContent)]||''):'';
      card.cur=null;var b={kind:'kv',items:[['Colour plate No.',nm||'Not selected'],['Colour',dn||'—'],['Result',sel?(fl?'Darker than reference (plate above 3) - C87 follow-up indicated, pending project requirements':'Not darker than reference (plate 3 or lighter)'):'Not entered']]};push(card,b);card.cur=b;return;}
    if(t==='DIV'&&e.getAttribute('data-dyn')==='cards'){var its=[].map.call(e.children,function(k){var ps=k.querySelectorAll('p');return [en(ps[0].textContent)+(ps[2]?' ('+en(ps[2].textContent)+')':''),clean(ps[1].textContent)]});card.cur=null;push(card,{kind:'kv',items:its});return;}
    if(t==='TABLE'){var tb=tableOf(e);if(tb.rows.length){card.cur=null;push(card,{kind:'table',head:tb.head,rows:tb.rows});}return;}
    if(t==='svg'||t==='SVG'){var h=svgOf(e);if(h){card.cur=null;push(card,{kind:'chart',html:h});}return;}
    if(t==='DIV'&&e.children.length){var f=fieldOf(e);if(f&&!e.querySelector('table')){addField(f,card);return;}}
    if(!e.children.length){return;}
    [].forEach.call(e.children,function(k){walk(k,card)});}
  walk(root,{title:'',cur:null,info:false});
  if(PAGE==='c136'){var tn=0;out.blocks.forEach(function(b){if(!b.title||b.title==='Test Data'){if(b.kind==='chart')return;b.title=b.kind==='table'?'Sieve Results':'Sample Weights';}if(b.kind==='table'&&b.title==='Sieve Results'&&window.CC_c136Custom&&window.CC_c136Custom())b.title='Sieve Results - '+window.CC_c136Custom()+' (user-entered limits)';else if(b.kind==='table'&&b.title==='Sieve Results'&&window.CC_c136Name)b.title='Sieve Results - '+window.CC_c136Name();if(b.kind==='table'){b.rows=b.rows.map(function(r){return /Fineness Modulus/.test(r[0]||'')?r.map(function(c,i){return i>0&&/^gm /.test(c)?'':c}):r});}});}
  var CTR=PAGE==='cubes'?'Cube Test Records':'Cylinder Test Records';
  if(PAGE==='c39'){out.blocks.forEach(function(b){if(b.kind==='table'&&b.head&&/^Sample \/ age/.test(String(b.head[0]))){b.title='Measured Dimensions (ASTM C39/C39M 7.2, 7.4.1)';var any=b.rows.some(function(r){return r.some(function(c,i){return i>0&&[3,7,8,9,10].indexOf(i)<0&&String(c).trim()&&String(c).trim()!=='—'})});b.drop=!any;}});out.blocks=out.blocks.filter(function(b){return !b.drop});}
  if(PAGE==='c39'||PAGE==='cubes'){out.blocks.forEach(function(b){if(!/COMPRESSIVE STRENGTH RECORDS|^EN 12390-3/i.test(b.title||''))return;if(b.kind==='table')b.title=CTR;else if(b.kind==='kv'&&b.items&&b.items[0]&&/28-day average/.test(b.items[0][0]))b.title='Strength Summary (28-day samples)';else if(b.kind==='kv')b.title='Test Setup';});}
  if(PAGE==='c39'||PAGE==='cubes'){var nb=[];out.blocks.forEach(function(b){if(b.kind!=='table'||b.title!==CTR){nb.push(b);return;}
    var ai=-1;b.head.forEach(function(h,i){if(ai<0&&/^Age \(days\)/.test(String(h).replace(/\s+/g,' ').trim()))ai=i;});
    if(ai<0){nb.push(b);return;}var g={},ks=[];b.rows.forEach(function(r){var k=String(r[ai]).trim();if(!g[k]){g[k]=[];ks.push(k)}g[k].push(r);});
    ks.sort(function(x,y){return (parseFloat(x)||0)-(parseFloat(y)||0)});
    ks.forEach(function(k,i){nb.push({kind:'table',head:b.head,rows:g[k],title:ks.length>1?CTR+' - Age '+k+' days':b.title,ageBreak:i>0,age:k});});});out.blocks=nb;
    (function(){var spec=NaN;out.blocks.forEach(function(b){if(b.kind==='kv'&&b.items)b.items.forEach(function(x){if(/^f'c \(MPa\)/.test(String(x[0]).trim())){var v=parseFloat(String(x[1]).replace(/,/g,''));if(isFinite(v)&&v>0)spec=v}})});
      out.blocks.forEach(function(b){if(b.kind!=='table'||!/^(Cylinder|Cube) Test Records/.test(b.title||''))return;(function(){var ci=-1;b.head.forEach(function(h,i){if(/^Cast date/.test(String(h).replace(/\s+/g,' ').trim()))ci=i;});if(ci>0){b.head=[b.head[ci]].concat(b.head.filter(function(h,i){return i!==ci}));b.rows=b.rows.map(function(r){return [r[ci]].concat(r.filter(function(c,i){return i!==ci}))});b.head=b.head.map(function(h,i){return i===1?'Test date':h});}})();var fi=-1;var wi=-1;b.head.forEach(function(h,i){if(wi<0&&/^(Weight \(g\)|Mass \(kg\))/.test(String(h).replace(/\s+/g,' ').trim()))wi=i;});if(wi>=0&&b.rows.every(function(r){var w=String(r[wi]||'').trim();return !w||w==='—'})){b.head=b.head.filter(function(h,i){return i!==wi&&i!==wi+1});b.rows=b.rows.map(function(r){return r.filter(function(c,i){return i!==wi&&i!==wi+1})});}
        b.head.forEach(function(h,i){if(fi<0&&/^f'c \(MPa\)/.test(String(h).replace(/\s+/g,' ').trim()))fi=i;});if(fi<0||PAGE==='cubes')return;
        b.head=b.head.slice(0,fi+1).concat(["f'c (kg/cm²)","Percent %"],b.head.slice(fi+1));b.rows=b.rows.map(function(r){var v=parseFloat(String(r[fi]).replace(/,/g,''));return r.slice(0,fi+1).concat([isFinite(v)?(v*10.197).toFixed(1):'—',isFinite(v)&&isFinite(spec)?Math.round(v/spec*100)+'%':'—'],r.slice(fi+1));});});})();}
  if(PAGE==='d4791'){var ti=0;var nm=['Sample: Aggregate 3/4 in (19 mm)','Sample: Aggregate 3/8 in (9.5 mm)'];out.blocks.forEach(function(b){if(b.kind==='table'&&ti<2){b.title='Flat and Elongated Particles - '+nm[ti++];}});}
  (function(){var seen={};out.blocks.forEach(function(b){if(!b.title)return;if(seen[b.title]){b.title=b.title.replace(/ - (Summary|Data|More)$/,'')+(b.kind==='table'?' - Data':b.kind==='kv'?' - Summary':' - More');}seen[b.title]=1;});})();
  var bd=root.querySelector('.print-section [data-badge]');if(bd){var bt=bd.textContent;out.blocks.push({kind:'kv',title:'Acceptance (ACI 318-19 26.12.3.1, 28-day samples)',items:[['Acceptance',/✓/.test(bt)?'Pass':/✗/.test(bt)?'Fail':'Not evaluated (needs f\'c and 3 consecutive 28-day tests, each the average of 2 or more companion cylinders; tests grouped by pour / sample number)'],['Samples entered (28-day)',(bt.match(/\d+/)||['0'])[0]]]});}
  out.blocks=out.blocks.filter(function(b){return !(b.kind==='kv'&&b.items.every(function(x){return !x[0]&&!x[1]}))});
  return out;}


/* ---- render ---- */
var META={cubes:['Compressive Strength of Concrete Cubes','BS EN 12390-3:2019'],c127:['Relative Density and Absorption of Coarse Aggregate','ASTM C127'],c128:['Relative Density and Absorption of Fine Aggregate','ASTM C128'],c131:['Resistance to Degradation by Abrasion (Los Angeles)','ASTM C131'],c29:['Bulk Density (Unit Weight) and Voids in Aggregate','ASTM C29'],c117:['Materials Finer than 75 µm (No. 200) Sieve','ASTM C117-17'],c142:['Clay Lumps and Friable Particles in Aggregates','ASTM C142-17'],c88:['Soundness of Aggregates by Sodium Sulfate','ASTM C88'],d2419:['Sand Equivalent Value of Soils and Fine Aggregate','ASTM D2419'],d4791:['Flat Particles, Elongated Particles','ASTM D4791-99'],c40:['Organic Impurities in Fine Aggregate','ASTM C40'],c136:['Sieve Analysis of Aggregates','ASTM C136 · ASTM C33'],c39:['Compressive Strength of Cylindrical Concrete Specimens','ASTM C39']};
META.mix=['Concrete Mix Design Report','ACI 211.1'];
META.quality=['Aggregate Quality Test Results Report','ASTM C127, C128, C131, C117, C142, C88, D2419, C29'];
var PAGE=(location.pathname.split('/').pop()||'').replace('.html','');
function cls(c){var t=String(c);if(/^(✓|Pass\b|O\.?K\.?)/i.test(t)||/✓/.test(t))return 'ok';if(/^(✗|Fail\b)/i.test(t)||/✗|Fail/.test(t))return 'bad';return '';}
function cellHtml(c){var t=CCReport.esc(String(c).replace(/\s*←\s*/,'').replace(/^✓\s*/,'✓ ').replace(/^✗\s*/,'✗ '));var k=cls(c);return k?'<span class="'+k+'">'+t+'</span>':t;}
function dedupHead(h){return h.map(function(x){return CCReport.esc(String(x).replace(/\s*←\s*/,''))})}
function blockHtml(b,n,R,rowsOverride){return '<div class="blk">'+blockHtml0(b,n,R,rowsOverride)+'</div>';}
function blockHtml0(b,n,R,rowsOverride){
  if(b.kind==='kv')return R.sec(n,b.title||'Test Data')+R.kv(b.items,b.items.length>8?3:2);
  if(b.kind==='chart')return R.sec(n,b.title||'Chart')+'<div class="box">'+b.html+'</div>';
  var rows=(rowsOverride||b.rows).map(function(r){return r.map(cellHtml)});return R.sec(n,b.title||'Test Data')+R.table(dedupHead(b.head),rows);}
function build(style,data,ctx){
  var R=window.CCReport,m=META[PAGE]||[data.title||'Test Report',data.std||''];
  var proj=data.proj.map(function(x){return [x[0],x[1]]});var env=data.env.map(function(x){return [x[0].replace(/^Temp \(°C\)$/,'Temperature (°C)').replace(/^Calibration$/,'Calibration Date'),x[1]]});
  var cust=(window.CC_customFields?window.CC_customFields():[]).map(function(x){return [R.esc(x[0]),x[1]]});var info=proj.concat(env,cust),infoM=proj.concat(env);var items=[],n=0;
  var secInfo=function(k){return '<div class="blk">'+R.sec(++n,'Project & Test Conditions')+R.kv(info,k)+'</div>'};
  var rem=ctx.remarks?'<div class="rem">'+R.esc(ctx.remarks)+'</div>':'<div class="rem">—</div>';
  var bl=data.blocks.slice();
  if(ctx.age!=null)bl=bl.filter(function(b){return b.age==null||String(b.age)===String(ctx.age)});
  var AG=bl.filter(function(b){return b.age!=null});
  if(AG.length>1||(AG.length===1&&ctx.age!=null)){var setupB=bl.filter(function(b){return b.kind==='kv'&&b.title==='Test Setup'})[0],sum28=bl.filter(function(b){return b.kind==='kv'&&/^Strength Summary/.test(b.title||'')})[0],accB=bl.filter(function(b){return b.kind==='kv'&&/^Acceptance/.test(b.title||'')})[0];
    var used=[setupB,sum28,accB].concat(AG),extra=bl.filter(function(b){return used.indexOf(b)<0});
    AG.forEach(function(a,i){var k=0;items.length=0;});items.length=0;
    AG.forEach(function(a,i){n=0;var last=i===AG.length-1;
      items.push({h:'<div class="blk">'+R.sec(++n,'Project & Test Conditions')+R.kv(info,3)+'</div>'});
      items.push({t:a,n:++n});
      var fi=-1;a.head.forEach(function(h,j){if(fi<0&&/^f'c/.test(String(h).replace(/\s+/g,' ').trim()))fi=j;});
      var v=a.rows.map(function(r){return parseFloat(String(r[fi]).replace(',','.'))}).filter(isFinite);
      if(String(a.age)==='28'&&sum28)items.push({h:blockHtml(sum28,++n,R)});
      else if(v.length){var sm=v.reduce(function(x,y){return x+y},0)/v.length;items.push({h:blockHtml({kind:'kv',title:'Strength Summary ('+a.age+'-day samples)',items:[['Average f\'c (MPa)',sm.toFixed(1)],['Minimum f\'c (MPa)',Math.min.apply(null,v).toFixed(1)],['Number of specimens',String(v.length)]]},++n,R)});}
      if(setupB)items.push({h:blockHtml(setupB,++n,R)});
      if(String(a.age)==='28'&&accB)items.push({h:blockHtml(accB,++n,R)});
      if(last)extra.forEach(function(b){items.push(b.kind==='table'?{t:b,n:++n}:{h:blockHtml(b,++n,R)})});
      items.push({h:'<div class="blk">'+R.sec(++n,'Remarks')+rem+'</div>'});
      if(!last){items.push({sig:1});items.push({brk:1});}});
    return {items:items,meta:m};}
  var kvs=bl.filter(function(b){return b.kind==='kv'}),charts=bl.filter(function(b){return b.kind==='chart'}),rest=bl.filter(function(b){return b.kind==='table'});
  var order;
  if(style==='classic'){items.push({h:secInfo(2)});order=kvs.concat(rest,charts);}
  else if(style==='modern'){order=kvs.concat(charts,rest);var first=charts[0]||kvs[0];
    if(first){order=order.filter(function(b){return b!==first});n++;n=1;items.push({h:'<div class="blk">'+R.sec(1,'Project & Test')+R.kv(infoM,3)+'</div>'});items.push({h:blockHtml(first,2,R)});n=2;if(cust.length){items.push({h:'<div class="blk">'+R.sec(++n,'Additional Information')+R.kv(cust,4)+'</div>'});}}else items.push({h:secInfo(2)});}
  else if(style==='formal'){items.push({h:secInfo(3)});order=rest.concat(kvs,charts);}
  else{items.push({h:secInfo(3)});order=bl;}
  if(bl.some(function(b){return b.ageBreak})){var tt=order.filter(function(b){return b.kind==='table'});order=tt.concat(order.filter(function(b){return b.kind!=='table'}));}
  order.forEach(function(b){if(b.ageBreak){items.push({sig:1});items.push({brk:1});n=1;items.push({h:'<div class="blk">'+R.sec(n,'Project & Test Conditions')+R.kv(info,3)+'</div>'});}n++;if(b.kind==='table')items.push({t:b,n:n});else items.push({h:blockHtml(b,n,R)});});
  items.push({h:'<div class="blk">'+R.sec(++n,'Remarks')+rem+'</div>'});
  return {items:items,meta:m};}
function page(style,data,ctx,items,pn,pt,body,bstyle){ctx=Object.assign({},ctx,{bstyle:bstyle});
  var R=CCReport;var d=(data.proj.filter(function(x){return x[0]==='Test Date'})[0]||[])[1];if(!d||d==='—')d=new Date().toISOString().slice(0,10);
  var m=META[PAGE]||['Test Report',''];
  return R.page({title:m[0],sub:'White Sea Mix Laboratory Report',std:m[1],docNo:ctx.docNo,hideNo:ctx.hideNo,rev:'01',date:d,lab:((data.proj.filter(function(x){return x[0]==='Laboratory'})[0]||[])[1])||'',body:body,bstyle:ctx.bstyle||'',pageNo:'Page '+pn+' / '+pt});}
function sigHtml(ctx){var R=CCReport,S=ctx.sig||{};var v=[0,1,2].map(function(i){return {name:(S.names||[])[i]||'',img:(S.imgs||[])[i]||''}});var rl=[0,1,2].map(function(i){return (S.roles&&S.roles[i])||['Tested by','Reviewed by','Approved by'][i]});return R.sig(rl,v);}
/* paginate by measuring in a hidden iframe */
function render(style,data,ctx,cb){
  var R=window.CCReport;var B=build(style,data,ctx);var fr=document.createElement('iframe');fr.style.cssText='position:fixed;left:-9999px;top:0;width:794px;height:1123px;border:0';document.body.appendChild(fr);
  var d=fr.contentDocument;d.open();d.write('<!doctype html><html><head><meta charset="utf-8"><style>'+R.css(style,ctx.fontBase||new URL('assets/fonts',location.href).href)+'</style></head><body><div id=m></div></body></html>');d.close();
  var go=function(){try{
    var m=d.getElementById('m');m.innerHTML=R.page({title:'x',docNo:'x',body:'<div id=bb></div>',pageNo:''});var bb=d.getElementById('bb');var avail=bb.parentElement.clientHeight-parseFloat(d.defaultView.getComputedStyle(bb.parentElement).paddingTop)-parseFloat(d.defaultView.getComputedStyle(bb.parentElement).paddingBottom);
    var gap=parseFloat(d.defaultView.getComputedStyle(bb.parentElement).rowGap)||5;var availFull=avail;var FS=12;
    function hgt(h){bb.innerHTML=h;return bb.scrollHeight}
    var PG0=bb.closest('.page');
    function fitsL(list){bb.style.cssText='display:flex;flex-direction:column;gap:'+GL+'px';bb.style.setProperty('--ty','2.5px');bb.innerHTML=list.join('');var ok=bb.scrollHeight<=availFull-FS;bb.style.cssText='';return ok}
    var sg=sigHtml(ctx);
    var GL=12,pages;
    for(var attempt=0;attempt<4;attempt++){GL=[12,8,5,3][attempt];
    pages=[[]];
    function cur(){return pages[pages.length-1]}
    function newPage(){pages.push([])}
    function tryAdd(h){var c=cur().concat([h]);if(fitsL(c)){cur().push(h);return true}return false}
    function add(h){if(/<svg/.test(h)){var li=B.items[B.items.length-1],rsv=(li&&li.h?li.h:'')+sg,hs=[0,240,200,170,140,110,90];for(var q=0;q<hs.length;q++){var h2=q?h.replace(/<svg/,'<svg preserveAspectRatio="xMidYMid meet" style="display:block;margin:0 auto;max-width:100%;height:'+hs[q]+'px"'):h;if(fitsL(cur().concat([h2,rsv]))){cur().push(h2);return;}}}
    if(tryAdd(h))return;
    {if(cur().length)newPage();cur().push(h)}}
    B.items.forEach(function(it){
      if(it.sig){add(sg);return;}
      if(it.brk){if(cur().length)newPage();return;}
      if(it.h){add(it.h);return;}
      var b=it.t,rows=b.rows.slice();
      while(rows.length){var k=rows.length,h;
        while(k>1){h=blockHtml(b,it.n,R,rows.slice(0,k));if(fitsL(cur().concat([h])))break;k--;}
        if(k<rows.length&&cur().length&&rows.length===b.rows.length){newPage();continue;}
        if(k<rows.length&&rows.length-k<3&&rows.length>=6)k=Math.max(2,rows.length-3);
        h=blockHtml(b,it.n,R,rows.slice(0,k));
        if(!fitsL(cur().concat([h]))&&cur().length){newPage();continue;}
        cur().push(h);rows=rows.slice(k);if(rows.length)newPage();}
    });
    if(!tryAdd(sg)){var c=cur();var last=c.length>1?c.pop():null;newPage();if(last)cur().push(last);cur().push(sg);}
    if(!(pages.length>1&&cur().length<=3)||attempt===3)break;}
    var N=pages.length,html=pages.map(function(c,i){var body=c.join('');
      bb.style.cssText='display:flex;flex-direction:column;gap:'+gap+'px';bb.innerHTML=body;
      var V={z:1,tz:1,ty:2.5,g:12,rh:34};
      function fits(){var h0=bb.style.height;bb.style.height='auto';var ok=bb.offsetHeight<=availFull/V.z-4;bb.style.height=h0;return ok}
      function apply(){bb.style.zoom=V.z;bb.style.height=(availFull/V.z)+'px';bb.style.gap=V.g+'px';bb.style.justifyContent='flex-start';bb.style.setProperty('--ty',V.ty+'px');bb.style.setProperty('--tz',V.tz);bb.style.setProperty('--rh',V.rh+'px')}
      function bis(k,lo,hi,n){V[k]=lo;apply();if(!fits()){return false}for(var q=0;q<n;q++){var m=(lo+hi)/2;V[k]=m;apply();if(fits())lo=m;else hi=m}V[k]=lo;apply();return true}
      V.z=0.7;if(!bis('z',0.7,1,7)){V.z=0.7}
      bis('tz',1,1.4,7);bis('ty',2.5,14,6);bis('z',V.z,1.1,6);bis('g',12,22,6);bis('rh',34,900,9);
      var wrap='<div class="'+(i===N-1?'pgl':'')+'" style="display:flex;flex-direction:column;gap:'+V.g.toFixed(1)+'px;justify-content:flex-start;flex:none;height:'+(availFull/V.z).toFixed(1)+'px;zoom:'+V.z.toFixed(3)+';--ty:'+V.ty.toFixed(1)+'px;--tz:'+V.tz.toFixed(3)+';--rh:'+V.rh.toFixed(0)+'px">'+(i===N-1?'<style>.pgl>:last-child{margin-top:auto}</style>':'')+body+'</div>';
      bb.style.cssText='';bb.style.removeProperty('--ty');bb.style.removeProperty('--tz');bb.style.removeProperty('--rh');
      return page(style,data,ctx,c,i+1,N,wrap,'')});
    fr.remove();cb(R.doc(style,html,ctx.fontBase||new URL('assets/fonts',location.href).href));
  }catch(e){fr.remove();cb(null,e)}};
  var rdy=d.fonts&&d.fonts.load?Promise.all([d.fonts.load('700 10px Cairo','Aa'),d.fonts.load('400 10px Cairo','Aa'),d.fonts.load('700 10px Cairo','ابت')]).catch(function(){}):Promise.resolve();rdy.then(function(){setTimeout(go,150)});}
window.CCLive={fieldOf:fieldOf,skip:skip,isCard:isCard,extract:extract,render:render,en:en,clean:clean,META:META};
})();
