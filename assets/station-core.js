/* Station section shared code: storage, sample data (clearly marked, removable) and report printing. */
(function(){
var KEY='cc-station',TAG='[مثال] ';
function load(){var d;try{d=JSON.parse(CCk.g(KEY)||'')}catch(e){}d=d&&typeof d==='object'?d:{};d.materials=d.materials||[];d.grades=d.grades||[];d.settings=d.settings||{};d.inward=d.inward||[];d.inFields=d.inFields||[];d.deliveries=d.deliveries||[];d.production=d.production||[];d.over=d.over||{};d.dlFields=d.dlFields||[];d.adj=d.adj||[];d.waste=d.waste||[];d.cost=d.cost||{};d.cost.prices=d.cost.prices||{};d.cost.sell=d.cost.sell||{};return d}
/* وضع الاطلاع فقط: مدير الجودة على الإنتاج والمخزن مايقدرش يحفظ أي تعديل — الحفظ نفسه بيترفض. */
function roOn(){try{return !!(window.PQRO&&window.PQRO.on&&window.PQRO.on())}catch(e){return false}}
function save(D){if(roOn()){try{window.PQRO.deny()}catch(e){}return}D.at=Date.now();CCk.s(KEY,JSON.stringify(D))}
function uid(){return 'x'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function allRecs(D){return D.materials.concat(D.grades,D.inward,D.deliveries,D.production,D.adj,D.waste)}
function hasReal(D){return allRecs(D).some(function(x){return !x.demo})}
function hasDemo(D){return allRecs(D).some(function(x){return x.demo})}
function demoMats(D){var m=D.materials.filter(function(x){return x.demo});if(m.length)return m;
 [['خامة 1','طن','50','10'],['خامة 2','م٣','200','40'],['خامة 3','م٣','150','30']].forEach(function(r){D.materials.push({id:uid(),demo:1,name:TAG+r[0],unit:r[1],open:r[2],alert:r[3]})});return D.materials.filter(function(x){return x.demo})}
function demoGrades(D){var g=D.grades.filter(function(x){return x.demo});if(g.length)return g;var M=demoMats(D);
 [['درجة 1',['0.30','0.45','0.70']],['درجة 2',['0.35','0.42','0.68']]].forEach(function(r){var o={};M.forEach(function(m,k){o[m.id]=r[1][k]||''});D.grades.push({id:uid(),demo:1,code:TAG+r[0],desc:'وصف مثال',rates:o,ref:''})});return D.grades.filter(function(x){return x.demo})}
function pad(n){return ('0000'+n).slice(-4)}
function dstr(t){var d=new Date(t);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function addDemo(D,kind){
 if(kind==='cost'){if(D.waste.some(function(x){return x.demo})){alert('المثال التجريبي محمّل بالفعل. امسحه أولا إذا أردت تحميله مرة أخرى.');return false}
  if(hasReal(D)&&!confirm('توجد بيانات حقيقية في المحطة. سيُضاف بجانبها مثال تجريبي معلّم بكلمة [مثال]، ويمكنك مسحه بزر "مسح المثال" دون التأثير على ما كتبته. هل نكمل؟'))return false;
  window.__ccQ=1;try{if(!D.deliveries.some(function(x){return x.demo}))addDemo(D,'deliv')}finally{window.__ccQ=0}
  var M=demoMats(D),G=demoGrades(D),now=Date.now();
  [1000,200,150].forEach(function(v,i){D.cost.prices[M[i].id]=String(v)});D.cost.sell[G[0].id]='700';D.cost.sell[G[1].id]='750';
  D.cost.extra=D.cost.extra||'';D.cost.demoExtra='50';D.cost.demoSet={waste:'3',cap:'60',tgt:'40'};
  D.waste.push({id:uid(),demo:1,date:dstr(now),grade:G[0].id,qty:'2',reason:'مثال: خرسانة راجعة',note:''});
  D.waste.push({id:uid(),demo:1,date:dstr(now-86400000),grade:G[1].id,qty:'0.5',reason:'مثال: تالف في الموقع',note:''});
  save(D);return true}
 if(kind==='rep'){if(D.waste.some(function(x){return x.demo})&&D.deliveries.some(function(x){return x.demo})){alert('المثال التجريبي محمّل بالفعل. امسحه أولا إذا أردت تحميله مرة أخرى.');return false}
  if(hasReal(D)&&!confirm('توجد بيانات حقيقية في المحطة. سيُضاف بجانبها مثال تجريبي معلّم بكلمة [مثال]، ويمكنك مسحه بزر "مسح المثال" دون التأثير على ما كتبته. هل نكمل؟'))return false;
  window.__ccQ=1;try{if(!D.inward.some(function(x){return x.demo}))addDemo(D,'inward');if(!D.deliveries.some(function(x){return x.demo}))addDemo(D,'deliv');if(!D.waste.some(function(x){return x.demo}))addDemo(D,'cost')}finally{window.__ccQ=0}
  return true}
 if(kind==='cube'){D.cube=D.cube||{};D.cube.req=D.cube.req||{};D.cube.link=D.cube.link||{};D.cube.rows=D.cube.rows||[];
  if(D.cube.rows.some(function(x){return x.demo})){alert('المثال التجريبي محمّل بالفعل. امسحه أولا إذا أردت تحميله مرة أخرى.');return false}
  if(hasReal(D)&&!confirm('توجد بيانات حقيقية في المحطة. سيُضاف بجانبها مثال تجريبي معلّم بكلمة [مثال]، ويمكنك مسحه بزر "مسح المثال" دون التأثير على ما كتبته. هل نكمل؟'))return false;
  window.__ccQ=1;try{if(!D.deliveries.some(function(x){return x.demo}))addDemo(D,'deliv')}finally{window.__ccQ=0}
  var G=demoGrades(D),DL=D.deliveries.filter(function(x){return x.demo});
  D.cube.req[G[0].id]='30';D.cube.req[G[1].id]='25';
  function sv(n,ages){ages.forEach(function(a){a[1].forEach(function(l){D.cube.rows.push({demo:1,pour:TAG+n,age:String(a[0]),dia:'150',load:String(l),mode:'',note:'',wt:'',date:'',cast:''})})})}
  sv('1',[[7,[450,460]],[28,[700,720]]]);D.cube.link[DL[0].id]=TAG+'1';
  sv('3',[[7,[400,410]]]);D.cube.link[DL[1].id]=TAG+'3';
  sv('2',[[7,[480,500]],[28,[640,660]]]);D.cube.link[DL[2].id]=TAG+'2';
  save(D);return true}
 if(kind==='bal'){if(D.adj.some(function(x){return x.demo})){alert('المثال التجريبي محمّل بالفعل. امسحه أولا إذا أردت تحميله مرة أخرى.');return false}
  if(hasReal(D)&&!confirm('توجد بيانات حقيقية في المحطة. سيُضاف بجانبها مثال تجريبي معلّم بكلمة [مثال]، ويمكنك مسحه بزر "مسح المثال" دون التأثير على ما كتبته. هل نكمل؟'))return false;
  window.__ccQ=1;try{if(!D.inward.some(function(x){return x.demo}))addDemo(D,'inward');if(!D.deliveries.some(function(x){return x.demo}))addDemo(D,'deliv')}finally{window.__ccQ=0}
  var M=demoMats(D);D.adj.push({id:uid(),demo:1,date:dstr(Date.now()),mat:M[2].id,qty:'-140',note:'مثال: جرد، تالف'});save(D);return true}
 var have=kind==='mix'?D.grades.some(function(x){return x.demo}):kind==='deliv'?(D.deliveries.some(function(x){return x.demo})||D.production.some(function(x){return x.demo})):D.inward.some(function(x){return x.demo});
 if(have){alert('المثال التجريبي محمّل بالفعل. امسحه أولا إذا أردت تحميله مرة أخرى.');return false}
 if(!window.__ccQ&&hasReal(D)&&!confirm('توجد بيانات حقيقية في المحطة. سيُضاف بجانبها مثال تجريبي معلّم بكلمة [مثال]، ويمكنك مسحه بزر "مسح المثال" دون التأثير على ما كتبته. هل نكمل؟'))return false;
 var M=demoMats(D);
 if(kind==='deliv'){var G=demoGrades(D),now=Date.now();
  [[0,0,'8','','','عميل 1','مشروع أ','تم التسليم'],[0,1,'7','','','عميل 2','مشروع ب','تم التسليم'],[1,0,'','2','4','عميل 1','مشروع أ','تم التسليم'],[2,1,'6','','','عميل 2','مشروع ب','ملغي'],[2,0,'9','','','عميل 1','مشروع أ','في الطريق']].forEach(function(r,i){D.deliveries.push({id:uid(),demo:1,no:'D-'+pad(9001+i),date:dstr(now-r[0]*86400000),cn:TAG+r[5],pn:TAG+r[6],grade:G[r[1]].id,qty:r[2],trips:r[3],vol:r[4],veh:TAG+(2000+i),drv:TAG+'سائق',status:r[7],note:'مثال تجريبي',x:{}})});
  D.production.push({id:uid(),demo:1,date:dstr(now),grade:G[0].id,qty:'5',trips:'',vol:'',note:'مثال: إنتاج بدون عميل'})}
 else if(kind==='mix'){var rates=[['درجة 1','0.30','0.45','0.70','0.60'],['درجة 2','0.35','0.42','0.68','0.58']];
  rates.forEach(function(r,i){var o={};M.forEach(function(m,k){o[m.id]=r[1+k]||''});D.grades.push({id:uid(),demo:1,code:TAG+r[0],desc:'وصف مثال',rates:o,ref:''})})}
 else{var base=new Date();[[0,'12.5'],[1,'30'],[0,'11'],[2,'28']].forEach(function(r,i){var d=new Date(base.getTime()-i*86400000);var ds=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);D.inward.push({id:uid(),demo:1,date:ds,mat:M[r[0]].id,qty:r[1],veh:TAG+(1000+i),sup:TAG+'مورد',bill:String(7000+i),note:'مثال تجريبي',x:{}})})}
 save(D);return true}
function clearDemo(D){D.cube=D.cube||{};D.cube.req=D.cube.req||{};D.cube.link=D.cube.link||{};D.cube.rows=D.cube.rows||[];D.cube.rows=D.cube.rows.filter(function(r){return !r.demo});D.deliveries.forEach(function(r){if(r.demo)delete D.cube.link[r.id]});D.grades.forEach(function(g){if(g.demo)delete D.cube.req[g.id]});var dm={};D.materials.forEach(function(m){if(m.demo)dm[m.id]=1});
 var dg={};D.grades.forEach(function(g){if(g.demo)dg[g.id]=1});var refs=D.inward.concat(D.adj).filter(function(r){return !r.demo&&dm[r.mat]}).length+D.deliveries.filter(function(r){return !r.demo&&dg[r.grade]}).length+D.production.filter(function(r){return !r.demo&&dg[r.grade]}).length;
 if(refs&&!confirm('يوجد '+refs+' سجل مما كتبته مربوط بخامة أو درجة مثال. سيُزال الربط بالخامة أو الدرجة من هذه السجلات (تبقى السجلات نفسها). هل نكمل؟'))return false;
 D.inward.concat(D.adj).forEach(function(r){if(!r.demo&&dm[r.mat])r.mat=''});D.waste.forEach(function(r){if(!r.demo&&dg[r.grade])r.grade=''});D.deliveries.concat(D.production).forEach(function(r){if(!r.demo&&dg[r.grade])r.grade=''});
 D.materials=D.materials.filter(function(m){return !m.demo});D.grades=D.grades.filter(function(g){return !g.demo});D.inward=D.inward.filter(function(r){return !r.demo});D.deliveries=D.deliveries.filter(function(r){return !r.demo});D.production=D.production.filter(function(r){return !r.demo});D.adj=D.adj.filter(function(r){return !r.demo});D.waste=D.waste.filter(function(r){return !r.demo});Object.keys(dm).forEach(function(k){delete D.cost.prices[k]});Object.keys(dg).forEach(function(k){delete D.cost.sell[k]});delete D.cost.demoSet;delete D.cost.demoExtra;Object.keys(D.over).forEach(function(k){if(dg[k.split('|')[1]])delete D.over[k]});
 D.grades.forEach(function(g){if(g.rates)Object.keys(dm).forEach(function(k){delete g.rates[k]})});
 save(D);return true}
function bar(D,kind,after){var el=document.getElementById('demobar');if(!el)return;
 function draw(){var dm=hasDemo(D);el.innerHTML='<div class="note" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:flex-start"><span>'+(dm?'توجد بيانات مثال تجريبية معلّمة بكلمة [مثال]. ليست بياناتك، وتُمسح بزر "مسح المثال".':'تريد تجربة الصفحة؟ حمّل مثالا تجريبيا. سيُعلَّم بكلمة [مثال] ويمكنك مسحه وحده.')+'</span><span style="display:flex;gap:6px"><button class="btn" id="demo-load">تحميل مثال تجريبي</button>'+(dm?'<button class="btn" id="demo-clear" style="border-color:#ef4444;color:#fca5a5">مسح المثال</button>':'')+'</span></div>';
  el.querySelector('#demo-load').onclick=function(){if(addDemo(D,kind)){after();draw()}};
  var c=el.querySelector('#demo-clear');if(c)c.onclick=function(){if(clearDemo(D)){after();draw()}}}
 draw()}
/* report printing: A4 lab report template, preview window with print / PDF and the lab signatures */
function sigHtml(R,ctx){var S=ctx.sig||{};var v=[0,1,2].map(function(i){return {name:(S.names||[])[i]||'',img:(S.imgs||[])[i]||''}});var rl=[0,1,2].map(function(i){return (S.roles&&S.roles[i])||['Tested by','Reviewed by','Approved by'][i]});return R.sig(rl,v)}
function report(o){/* o:{title,std,name,key,body:function(R,ctx)->[bodyHtml,...pages bodies sans signature], demo:bool} */
 window.CC_report({key:o.key,name:o.name,docNo:'ST-'+new Date().toISOString().slice(0,10).replace(/-/g,'')+'-'+String(o.key||'').toUpperCase(),build:function(style,ctx,done){try{var R=window.CCReport;var bodies=o.pages(R,ctx);var N=bodies.length;var d=new Date().toISOString().slice(0,10);
  var pages=bodies.map(function(b,i){return R.page({title:o.title,sub:'White Sea Mix Laboratory Report'+(o.demo?' - includes SAMPLE data':''),std:o.std||'',docNo:ctx.docNo,hideNo:ctx.hideNo,noLabel:'Report No.',revLabel:'Rev.',rev:'01',date:d,body:b+(i===N-1?sigHtml(R,ctx):''),foot:'',pageNo:(i+1)+' / '+N})});
  done(R.doc(style,pages,ctx.fontBase))}catch(x){done(null,x)}}})}
window.CCSt={KEY:KEY,TAG:TAG,load:load,save:save,uid:uid,esc:esc,hasReal:hasReal,hasDemo:hasDemo,bar:bar,report:report};
})();
