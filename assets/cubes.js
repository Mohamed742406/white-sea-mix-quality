/* BS EN 12390-3:2019 compressive strength of cubes. Cube area = designated size squared (clause 8, EN 12390-1 sizes 100/150/200/250/300 mm); f = F/Ac expressed to the nearest 0,1 MPa (clause 8); loading 0,6 +-0,2 MPa/s (7.2). Adapted from the C39 page. */
(function(){
var rows=[];try{var __st=JSON.parse(CCk.g('cc-cubes')||'null');if(__st&&Array.isArray(__st.rows))rows=__st.rows}catch(e){}
var __fc0='';try{__fc0=(__st&&__st.fc)||''}catch(e){}
var bodies=[].map.call(document.querySelectorAll('[data-section-id="compressive"] button'),function(b){return /إضافة عينة|Add sample/.test(b.textContent)?b:null}).filter(Boolean);
var sec=document.querySelector('[data-section-id="compressive"]');
function today(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function area(r){var d=CC.num(r.dia);return d*d;}
function strength(r){var l=CC.num(r.load);return isFinite(l)&&l>0?l*1000/area(r):NaN;}
/* volume of the cube in cm3 = side^3 (side in mm), and fc in kg/cm2 = MPa x 10.1972 (1 kgf = 9.80665 N) */
function vol(r){var d=CC.num(r.dia);return isFinite(d)&&d>0?d*d*d/1000:NaN;}
function volTxt(r){var v=vol(r);return isFinite(v)?Math.round(v).toLocaleString('en-US'):'—';}
function kgcm2(r){var s=strength(r);return isFinite(s)?s*10.197162129779:NaN;}
function kgTxt(r){var k=kgcm2(r);return isFinite(k)?k.toFixed(1):'—';}




function sv(r){return strength(r);}



function fcv(){var i=sec.querySelector('input[placeholder="25"]');var v=i?CC.num(i.value):NaN;return isFinite(v)&&v>0?v:NaN;}
function is28(r){return CC.num(r.age)===28;}
function cls(s,r){return 'text-foreground';}
/* ACI 318-19 26.12.3.1 on the 28-day samples: every 3 consecutive average >= f'c, no single result < f'c - 3.5 */
function tests28(){return [];}
/* a strength test = average of >=2 companion cylinders of one pour (ACI 214R-11). Grouped by the pour / sample number; rows without a number fall back to grouping by date (flagged on the stats tab). */
function verdict(){return null;}
function denTxt(r){var m=CC.num(r.wt),d=CC.num(r.dia);return isFinite(m)&&m>0&&d>0?(Math.round(m/(d*d*d*1e-9)/10)*10).toLocaleString('en-US'):'—';}
function rowHtml(r,i){
 var s=sv(r);var TD='<td class="py-2 px-2 text-center border-l border-border">',TDM='<td class="py-2 px-2 text-center font-mono text-muted-foreground border-l border-border"';
 var sizes=[[100,'100 مم'],[150,'150 مم — قياسي'],[200,'200 مم'],[250,'250 مم'],[300,'300 مم']],modes=[['','—'],['S','Satisfactory (Fig. 1)'],['1','Unsat. 1 (Fig. 2)'],['2','Unsat. 2'],['3','Unsat. 3'],['4','Unsat. 4'],['5','Unsat. 5'],['6','Unsat. 6'],['7','Unsat. 7'],['8','Unsat. 8'],['9','Unsat. 9']];
 return '<tr class="border-b border-border/30 hover:bg-muted/20" data-i="'+i+'">'+
 '<td class="py-2 px-2 text-center"><input type="date" class="input-engineering text-[10px] text-center w-32" value="'+r.date+'"></td>'+
 TD+'<input type="text" dir="ltr" class="input-engineering text-xs text-center w-20 font-mono" placeholder="—" value="'+(r.pour||'')+'"></td>'+
 TD+'<input type="text" inputmode="decimal" dir="ltr" class="input-engineering text-xs text-center w-16 font-mono" placeholder="0" value="'+r.age+'" list="age-presets"><datalist id="age-presets"><option value="1"></option><option value="3"></option><option value="7"></option><option value="14"></option><option value="28"></option><option value="56"></option><option value="90"></option></datalist></td>'+
 TD+'<select class="input-engineering text-xs text-center font-mono" style="min-width:138px" title="مقاس ضلع المكعب (EN 12390-1)">'+sizes.map(function(z){return '<option value="'+z[0]+'"'+(String(r.dia)===String(z[0])?' selected':'')+'>'+z[1]+'</option>'}).join('')+'</select></td>'+
 TD+'<input type="text" inputmode="decimal" dir="ltr" class="input-engineering w-20 text-center text-xs" placeholder="0" value="'+r.load+'"></td>'+
 TDM+' data-c="area">'+Math.round(area(r)).toLocaleString('en-US')+'</td>'+
 TDM+' data-c="vol">'+volTxt(r)+'</td>'+
 '<td class="py-2 px-2 text-center font-mono font-bold text-base border-l border-border '+(isFinite(s)?cls(s,r):'text-muted-foreground')+'" data-c="str">'+(isFinite(s)?s.toFixed(1):'—')+'</td>'+
 TDM+' data-c="kg">'+kgTxt(r)+'</td>'+
 TD+'<select class="input-engineering w-24 text-[10px] text-center">'+modes.map(function(m){return '<option value="'+m[0]+'"'+(String(r.mode)===m[0]?' selected':'')+'>'+m[1]+'</option>'}).join('')+'</select></td>'+
 TD+'<input type="text" class="input-engineering w-24 text-[10px] text-center" placeholder="..." value="'+r.note+'"></td>'+
 TD+'<input type="text" inputmode="decimal" dir="ltr" class="input-engineering w-16 text-center text-xs" placeholder="—" value="'+(r.wt||'')+'"></td>'+
 TDM+' data-c="den">'+denTxt(r)+'</td>'+
 '<td class="py-2 px-2 text-center font-mono text-[10px] text-muted-foreground border-l border-border" data-c="cast">'+(r.cast||'—')+'</td>'+
 TD+'<button class="p-1 hover:bg-destructive/10 rounded text-destructive/60 hover:text-destructive transition-colors" data-del="1"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg></button></td></tr>';
}
function stats(){var v=rows.filter(is28).map(sv).filter(isFinite);if(!v.length)return {avg:NaN,min:NaN,n:0};var a=v.reduce(function(x,y){return x+y},0)/v.length;return{avg:a,min:Math.min.apply(null,v),n:v.length};}
function cards(){if(!rows.length)return '';var st=stats();
 function c(l,v,u,cl,box){return '<div class="rounded-lg p-3 '+box+' text-center"><p class="text-[10px] text-muted-foreground">'+l+'</p><p class="font-mono font-black text-xl '+cl+'">'+v+'</p><p class="text-[9px] text-muted-foreground">'+u+'</p></div>';}
 return '<div class="grid grid-cols-3 gap-3" data-dyn="cards">'+c('متوسط 28 يوم',(st.n?st.avg.toFixed(1):'—'),'MPa','text-emerald-500','bg-emerald-500/8 border border-emerald-500/20')+c('الأدنى (28 يوم)',(st.n?st.min.toFixed(1):'—'),'MPa','text-foreground','bg-muted/30 border border-border')+c('عدد عينات 28 يوم',st.n,'عينة','text-foreground','bg-muted/30 border border-border')+'</div>';}
function chart(){var pts=rows.map(function(r){return{a:CC.num(r.age),s:sv(r)}}).filter(function(p){return isFinite(p.a)&&isFinite(p.s)}).sort(function(x,y){return x.a-y.a});
 var W=600,H=220,L=40,B=24,T=10,R=10;if(!pts.length)return '<div class="recharts-responsive-container" style="width:100%;height:220px"></div>';
 var xa=pts.map(function(p){return p.a}),mx=Math.max.apply(null,xa)||1,my=Math.max.apply(null,pts.map(function(p){return p.s}))*1.1||1;
 var X=function(a){return L+(a/mx)*(W-L-R)},Y=function(s){return H-B-(s/my)*(H-B-T)};
 var g='';for(var i=0;i<=4;i++){var yy=Y(my*i/4);g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+yy+'" y2="'+yy+'" stroke="currentColor" stroke-opacity=".12" stroke-dasharray="3 3"/><text x="'+(L-4)+'" y="'+(yy+3)+'" font-size="10" text-anchor="end" fill="currentColor" fill-opacity=".6">'+(my*i/4).toFixed(0)+'</text>';}
 pts.forEach(function(p){g+='<text x="'+X(p.a)+'" y="'+(H-8)+'" font-size="10" text-anchor="middle" fill="currentColor" fill-opacity=".6">'+p.a+'</text>';});
 var line=pts.map(function(p,i){return (i?'L':'M')+X(p.a)+' '+Y(p.s)}).join(' ');
 var dots=pts.map(function(p){return '<circle cx="'+X(p.a)+'" cy="'+Y(p.s)+'" r="4" fill="#f59e0b"/>'}).join('');
 return '<div class="recharts-responsive-container" style="width:100%;height:220px" data-dyn="chart"><svg viewBox="0 0 '+W+' '+H+'" width="100%" height="220" style="direction:ltr">'+g+'<path d="'+line+'" fill="none" stroke="#f59e0b" stroke-width="2"/>'+dots+'</svg></div>';}
function saveStore(){try{CCk.s('cc-cubes',JSON.stringify({rows:rows,fc:(function(){var q=sec.querySelector('input[placeholder="25"]');return q?q.value:''})(),sets:tests28(),groups:groupsLog(),at:Date.now()}));}catch(e){}}
function render(){saveStore();
 var firstBtns=[].filter.call(sec.querySelectorAll('button'),function(b){return /إضافة عينة|Add sample/.test(b.textContent)});
 firstBtns.forEach(function(btn){
  var par=btn.parentNode;
  [].forEach.call(par.querySelectorAll('[data-dyn-wrap]'),function(n){n.remove()});
  if(!rows.length)return;
  var w=document.createElement('div');w.setAttribute('data-dyn-wrap','1');w.style.cssText='display:flex;flex-direction:column;gap:1rem';
  w.innerHTML=logHtml()+cards()+'<div class="glass-card-elevated p-4"><h4 class="text-xs font-bold text-foreground mb-3 flex items-center gap-2"> منحنى تطور المقاومة مع العمر<span class="text-[9px] font-mono text-muted-foreground font-normal">Strength vs Age</span></h4><div data-chartbox>'+chart()+'</div></div>'+
  '<div class="text-[10px] text-muted-foreground mb-1">المكعب القياسي 150 مم (EN 12390-1). المساحة = الضلع²، والحجم = الضلع³، وfc = الحمل ÷ المساحة — كلها بتتحدث مع المقاس اللي تختاره.</div>'+'<div class="overflow-x-auto rounded-lg border border-border"><table class="w-full text-xs border-collapse" style="min-width:1150px"><thead><tr class="bg-muted/50 border-b-2 border-border">'+['التاريخ','رقم الصبة / العينة','العمر (يوم)','مقاس المكعب (mm)','الحمل (kN)','المساحة mm²','الحجم cm³','fc (MPa)','fc (kg/cm²)','نمط الكسر (EN 7.3)','ملاحظات / حالة العينة','الكتلة (kg)','الكثافة (kg/m³)','تاريخ الصب',''].map(function(h){return '<th class="py-2.5 px-2 text-center font-bold text-foreground">'+h+'</th>'}).join('')+'</tr></thead><tbody>'+rows.map(rowHtml).join('')+'</tbody></table></div>';
  par.insertBefore(w,btn);
  [].forEach.call(w.querySelectorAll('tbody tr[data-i]'),function(tr){
   var i=+tr.getAttribute('data-i');var ins=tr.querySelectorAll('input'),sels=tr.querySelectorAll('select');
   ins[0].addEventListener('input',function(){rows[i].date=this.value;sync();});
   ins[1].addEventListener('input',function(){rows[i].pour=this.value;upd();sync();});
   ins[2].addEventListener('input',function(){rows[i].age=this.value;upd();sync();});
   sels[0].addEventListener('change',function(){rows[i].dia=this.value;upd();sync();});
   ins[3].addEventListener('input',function(){rows[i].load=this.value;upd();sync();});
   sels[1].addEventListener('change',function(){rows[i].mode=this.value;sync();});
   ins[4].addEventListener('input',function(){rows[i].note=this.value;sync();});
   ins[5].addEventListener('input',function(){rows[i].wt=this.value;upd();sync();});
   tr.querySelector('[data-del]').addEventListener('click',function(){rows.splice(i,1);render();});
  });
 });
 badge();
}
function sync(){saveStore();/* mirror the typed values into the other copy of the table */
 var ts=[].filter.call(sec.querySelectorAll('table'),function(t){return t.querySelector('tr[data-i]')});if(ts.length<2)return;
 [].forEach.call(ts,function(t){[].forEach.call(t.querySelectorAll('tbody tr[data-i]'),function(tr,i){var r=rows[i];if(!r)return;var ins=tr.querySelectorAll('input'),sels=tr.querySelectorAll('select');ins[0].value=r.date;ins[1].value=r.pour||'';ins[2].value=r.age;ins[3].value=r.load;ins[4].value=r.note;ins[5].value=r.wt||'';sels[0].value=r.dia;sels[1].value=r.mode;});});
}
function upd(){
 [].forEach.call(sec.querySelectorAll('table'),function(t){[].forEach.call(t.querySelectorAll('tbody tr[data-i]'),function(tr,i){var r=rows[i];if(!r)return;var s=sv(r);tr.querySelector('[data-c=area]').textContent=Math.round(area(r)).toLocaleString('en-US');var vc=tr.querySelector('[data-c=vol]');if(vc)vc.textContent=volTxt(r);var kc=tr.querySelector('[data-c=kg]');if(kc)kc.textContent=kgTxt(r);tr.querySelector('[data-c=den]').textContent=denTxt(r);var c=tr.querySelector('[data-c=str]');c.textContent=isFinite(s)?s.toFixed(1):'—';c.className='py-2 px-2 text-center font-mono font-bold text-base border-l border-border '+(isFinite(s)?cls(s,r):'text-muted-foreground');});});
 [].forEach.call(sec.querySelectorAll('[data-dyn-wrap]'),function(w){var c=w.querySelector('[data-dyn=cards]');var nc=document.createElement('div');nc.innerHTML=cards();if(c&&nc.firstChild)c.replaceWith(nc.firstChild);var lg=w.querySelector('[data-dyn=log]');if(lg){var nl=document.createElement('div');nl.innerHTML=logHtml();if(nl.firstChild)lg.replaceWith(nl.firstChild);}var cb=w.querySelector('[data-chartbox]');if(cb)cb.innerHTML=chart();});
 badge();
}
function badge(){}
function addRow(){
 var last=rows[rows.length-1];
 rows.push({date:today(),pour:'',age:'28',dia:last?last.dia:'150',load:'',mode:'',note:'',wt:''});render();
}
[].forEach.call(sec.querySelectorAll('button'),function(b){if(/إضافة عينة|Add sample/.test(b.textContent))b.addEventListener('click',addRow);});
/* group of cylinders: one serial number, test ages set per group (default 7 and 28, half the cylinders at each age) */
function addDays(d,n){var x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');}
/* sample log: one entry per serial, with required ages and crushing dates (cast date + age); done = load entered */
function groupsLog(){var g={},o=[];rows.forEach(function(r){var k=(r.pour||'').trim();if(!k||!r.cast)return;if(!g[k]){g[k]={serial:k,cast:r.cast,ages:{}};o.push(k)}var a=g[k].ages[r.age]||(g[k].ages[r.age]={age:+r.age,due:addDays(r.cast,+r.age),n:0,done:0});a.n++;if(isFinite(CC.num(r.load))&&CC.num(r.load)>0)a.done++;});
 return o.map(function(k){var x=g[k];x.ages=Object.keys(x.ages).map(function(a){return x.ages[a]}).sort(function(p,q){return p.age-q.age});return x;});}
function logHtml(){var L=groupsLog();if(!L.length)return '';var t=today(),due=[];
 L.forEach(function(g){g.ages.forEach(function(a){if(a.done<a.n)due.push({serial:g.serial,age:a.age,date:a.due,left:a.n-a.done})})});due.sort(function(x,y){return x.date<y.date?-1:x.date>y.date?1:0});
 var th='class="py-2 px-2 text-center font-bold"',td='class="py-1.5 px-2 text-center font-mono border-t border-border/40"';
 var tb=L.map(function(g){return '<tr><td '+td+'>'+g.serial+'</td><td '+td+'>'+g.cast+'</td><td '+td+'>'+g.ages.map(function(a){return '<div dir="ltr" style="unicode-bidi:isolate">'+a.age+' d → '+a.due+' ('+a.done+'/'+a.n+')</div>'}).join('')+'</td><td '+td+'><span class="flex items-center gap-1 justify-center"><input data-cc-skip="1" data-g="addage" data-ser="'+g.serial+'" type="text" inputmode="decimal" dir="ltr" placeholder="عمر" class="input-engineering text-xs text-center w-14 font-mono"><button type="button" data-g="addagebtn" data-ser="'+g.serial+'" class="px-2 py-1 rounded border border-primary/40 text-primary text-[10px] font-bold">+ عمر</button></span></td></tr>'}).join('');
 var dl=due.length?due.map(function(d){var c=d.date<t?'color:#f87171;font-weight:700':(d.date===t?'color:#facc15;font-weight:700':'');return '<tr><td '+td+'>'+d.serial+'</td><td '+td+'>'+d.age+'</td><td '+td+'><span dir="ltr" style="unicode-bidi:isolate;'+c+'">'+d.date+'</span>'+(d.date<t?' <span style="color:#f87171;font-weight:700">متأخر</span>':(d.date===t?' <span style="color:#facc15;font-weight:700">اليوم</span>':''))+'</td><td '+td+'>'+d.left+'</td></tr>'}).join(''):'<tr><td colspan="4" '+td+'>لا توجد كسرات مستحقة</td></tr>';
 return '<div class="grid gap-3 md:grid-cols-2 cc-noprint" data-dyn="log"><div class="overflow-x-auto rounded-lg border border-border"><div class="p-2 text-xs font-bold">سجل العينات <span class="font-mono text-[9px] text-muted-foreground">Sample log (serial · pour date · ages → crushing dates, done/total)</span></div><table class="w-full text-xs"><thead><tr class="bg-muted/50"><th '+th+'>الرقم التسلسلي</th><th '+th+'>تاريخ الصب</th><th '+th+'>الأعمار وتواريخ الكسر</th><th '+th+'>إضافة عمر</th></tr></thead><tbody>'+tb+'</tbody></table></div>'+
 '<div class="overflow-x-auto rounded-lg border border-border"><div class="p-2 text-xs font-bold">مواعيد الكسر المستحقة <span class="font-mono text-[9px] text-muted-foreground">Crushing due list</span></div><table class="w-full text-xs"><thead><tr class="bg-muted/50"><th '+th+'>الرقم التسلسلي</th><th '+th+'>العمر (يوم)</th><th '+th+'>تاريخ الكسر</th><th '+th+'>المتبقي</th></tr></thead><tbody>'+dl+'</tbody></table></div></div>';}
function nextSerial(){var used={};rows.forEach(function(r){if((r.pour||'').trim())used[r.pour.trim()]=1});var n=1;while(used[String(n)])n++;return String(n);}
function addGroup(bar){
 var ages=(bar.querySelector('[data-g=ages]').value.match(/[0-9]+(?:\.[0-9]+)?/g)||[]).filter(function(a){return +a>0});
 var k=Math.max(1,Math.floor(+bar.querySelector('[data-g=n]').value)||1),ser=bar.querySelector('[data-g=ser]').value.trim()||nextSerial();
 if(!ages.length)return;var last=rows[rows.length-1];
 var cast=bar.querySelector('[data-g=cast]').value||today();
 ages.forEach(function(a){for(var j=0;j<k;j++)rows.push({cast:cast,date:addDays(cast,+a),pour:ser,age:a,dia:last?last.dia:'150',load:'',mode:'',note:'',wt:''});});
 bar.querySelector('[data-g=ser]').value='';render();}
[].forEach.call(sec.querySelectorAll('button'),function(b){if(!/إضافة عينة|Add sample/.test(b.textContent))return;
 var bar=document.createElement('div');bar.setAttribute('data-cc-skip','1');bar.className="glass-card p-3 mb-3 cc-noprint";
 bar.innerHTML='<div class="text-[10px] text-muted-foreground mb-2">مجموعة مكعبات برقم تسلسلي واحد: نصف المكعبات يُكسر عند كل عمر (الافتراضي 7 و28 يوم، ويمكن للعميل تغييرها) <span class="font-mono">Group with one serial number, ages editable</span></div><div class="flex flex-wrap items-end gap-3">'+
 '<label class="text-[10px] text-muted-foreground">الرقم التسلسلي<br><input data-cc-skip="1" data-g="ser" type="text" dir="ltr" class="input-engineering text-xs text-center w-24 font-mono" placeholder="تلقائي"></label>'+
 '<label class="text-[10px] text-muted-foreground">تاريخ الصب<br><input data-cc-skip="1" data-g="cast" type="date" class="input-engineering text-[10px] text-center w-28" value="'+today()+'"></label>'+
 '<label class="text-[10px] text-muted-foreground">الأعمار (يوم)<br><input data-cc-skip="1" data-g="ages" type="text" dir="ltr" class="input-engineering text-xs text-center w-28 font-mono" value="7, 28"></label>'+
 '<div class="text-[10px] text-muted-foreground">أعمار شائعة / عمر آخر<br><span class="flex flex-wrap items-center gap-1">'+[1,3,7,14,28,56,90].map(function(x){return '<button type="button" data-g="chip" data-a="'+x+'" class="px-2 py-1 rounded border border-border text-[10px] font-mono">'+x+'</button>'}).join('')+'<input data-cc-skip="1" data-g="extra" type="text" inputmode="decimal" dir="ltr" placeholder="مثال 45" class="input-engineering text-xs text-center w-16 font-mono"><button type="button" data-g="extraadd" class="px-2 py-1 rounded border border-primary/40 text-primary text-[10px] font-bold">+ عمر</button></span></div>'+
 '<label class="text-[10px] text-muted-foreground">عدد المكعبات لكل عمر<br><input data-cc-skip="1" data-g="n" type="text" inputmode="numeric" dir="ltr" class="input-engineering text-xs text-center w-20 font-mono" value="2"></label>'+
 '<button type="button" class="px-3 py-2 rounded-lg border border-primary/40 text-primary text-xs font-bold" data-g="add">+ إضافة مجموعة</button></div>';
 bar.querySelector('[data-g=add]').addEventListener('click',function(){addGroup(bar)});
 function agesList(){return (bar.querySelector('[data-g=ages]').value.match(/[0-9]+(?:\.[0-9]+)?/g)||[]).filter(function(x){return +x>0})}
 function setAges(l){l=l.filter(function(x,i){return l.indexOf(x)===i}).sort(function(x,y){return +x-+y});bar.querySelector('[data-g=ages]').value=l.join(', ');paint()}
 function paint(){var cur=agesList().map(Number);[].forEach.call(bar.querySelectorAll('[data-g=chip]'),function(c){var on=cur.indexOf(+c.dataset.a)>=0;c.style.background=on?'hsl(var(--primary)/.2)':'';c.style.borderColor=on?'hsl(var(--primary))':''})}
 [].forEach.call(bar.querySelectorAll('[data-g=chip]'),function(c){c.addEventListener('click',function(){var l=agesList();var i=l.map(Number).indexOf(+c.dataset.a);if(i>=0)l.splice(i,1);else l.push(c.dataset.a);setAges(l)})});
 bar.querySelector('[data-g=extraadd]').addEventListener('click',function(){var e=bar.querySelector('[data-g=extra]'),v=(e.value.match(/[0-9]+(?:\.[0-9]+)?/)||[])[0];if(v&&+v>0){setAges(agesList().concat([String(+v)]));e.value=''}});
 bar.querySelector('[data-g=ages]').addEventListener('input',paint);paint();
 b.parentNode.insertBefore(bar,b);});
sec.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-g=addagebtn]');if(!b)return;var ser=b.dataset.ser,inp=b.parentNode.querySelector('[data-g=addage]'),v=((inp.value||'').match(/[0-9]+(?:\.[0-9]+)?/)||[])[0];if(!v||!(+v>0))return;
 var g=rows.filter(function(r){return (r.pour||'').trim()===ser&&r.cast})[0];if(!g)return;var bar=sec.querySelector('[data-g=n]'),k=Math.max(1,Math.floor(+(bar&&bar.value))||1);
 if(rows.some(function(r){return (r.pour||'').trim()===ser&&String(+r.age)===String(+v)}))return;
 for(var j=0;j<k;j++)rows.push({cast:g.cast,date:addDays(g.cast,+v),pour:ser,age:String(+v),dia:g.dia,load:'',mode:'',note:'',wt:''});render();});
var fci=sec.querySelectorAll('input[placeholder="25"]');if(__fc0)[].forEach.call(fci,function(i){i.value=__fc0});[].forEach.call(fci,function(i){i.addEventListener('input',function(){upd();saveStore();});});
/* mirror the setup fields between the screen and the print copy */
var setups=[].map.call(sec.querySelectorAll('input:not([type=date]),select'),function(e){return e}).filter(function(e){return !e.closest('table')&&!e.hasAttribute('data-cc-skip')&&!e.closest('[data-cc-skip]')&&!e.closest('[data-dyn-wrap]')});
setups.forEach(function(el,i){var half=setups.length/2;var o=setups[(i+half)%setups.length];var h=function(){o.value=el.value;};el.addEventListener('input',h);el.addEventListener('change',h);});
if(rows.length)render();
})();
