/* ASTM C39 compressive strength records (behaviour copied from the original by testing) */
(function(){
var rows=[];try{var __st=JSON.parse(CCk.g('cc-c39')||'null');if(__st&&Array.isArray(__st.rows))rows=__st.rows}catch(e){}
var __fc0='';try{__fc0=(__st&&__st.fc)||''}catch(e){}
var bodies=[].map.call(document.querySelectorAll('[data-section-id="compressive"] button'),function(b){return /إضافة عينة|Add sample/.test(b.textContent)?b:null}).filter(Boolean);
var sec=document.querySelector('[data-section-id="compressive"]');
function today(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
/* C39/C39M-23 7.2: diameter = average of two measurements at right angles at about mid-height. 7.4.1: length = average of three measurements evenly spaced around the circumference. 7.1: no test if any two diameters of one cylinder differ by more than 2 %. Without readings the nominal diameter select / typed length is used. */
function mv(x){var v=CC.num(x);return isFinite(v)&&v>0?v:NaN;}
function Dm(r){var a=mv(r.d1),b=mv(r.d2);return isFinite(a)&&isFinite(b)?(a+b)/2:CC.num(r.dia);}
function Lm(r){var a=mv(r.h1),b=mv(r.h2),c=mv(r.h3);return isFinite(a)&&isFinite(b)&&isFinite(c)?(a+b+c)/3:CC.num(r.len);}
function dBad(r){var a=mv(r.d1),b=mv(r.d2);return isFinite(a)&&isFinite(b)&&Math.abs(a-b)>0.02*Math.min(a,b);}
function area(r){var d=Dm(r);return Math.PI/4*d*d;}
function strength(r){var l=CC.num(r.load);return isFinite(l)&&l>0?l*1000/area(r):NaN;}
/* C39/C39M-26 9.2: L/D <= 1.75 -> factor 0.98/0.96/0.93/0.87 at L/D 1.75/1.50/1.25/1.00, interpolated. L/D below 1.00 is outside the table: no correction, flagged. Length is optional. */
var LDT=[[1.00,0.87],[1.25,0.93],[1.50,0.96],[1.75,0.98]];
function ld(r){var L=Lm(r),D=Dm(r);return isFinite(L)&&L>0&&D>0?L/D:NaN;}
/* عند L/D = 1.75 بالضبط المعامل 0.98 (الجدول بيبدأ من 1.75) — كان الشرط x>=1.75 بيرجّع 1 بدون معامل */
function corr(r){var x=ld(r);if(!isFinite(x)||x>1.75)return 1;if(x<1.0)return 1;for(var i=0;i<LDT.length-1;i++){if(x<=LDT[i+1][0]){var a=LDT[i],b=LDT[i+1];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);}}return 1;}
function sv(r){var s=strength(r);return isFinite(s)?s*corr(r):NaN;}
/* C39/C39M-26 8.3 age tolerance: 24 h +-0.5 h, 3 d +-2 h, 7 d +-6 h, 28 d +-20 h, 90 d +-2 d, other ages +-2.0 % of the specified age. Actual age in hours is optional. */
var AGETOL={1:0.5,3:2,7:6,28:20,90:48};
function ageChk(r){var a=CC.num(r.age),h=CC.num(r.hrs);if(!isFinite(a)||a<=0||!isFinite(h)||h<=0)return null;var tol=AGETOL[a]!=null?AGETOL[a]:0.02*a*24;return Math.abs(h-a*24)<=tol+1e-9?{ok:true,tol:tol}:{ok:false,tol:tol};}
function fcv(){var i=sec.querySelector('input[placeholder="25"]');var v=i?CC.num(i.value):NaN;return isFinite(v)&&v>0?v:NaN;}
function is28(r){return CC.num(r.age)===28;}
/* حد النتيجة الفردية: f'c−3.5 لو f'c ≤ 35، و0.90f'c فوق كده (ACI 318-19 26.12.3.1) — كان دايمًا f'c−3.5 */
function singleLimit(f){return f<=35?f-3.5:0.9*f}
function cls(s,r){var f=fcv();if(!isFinite(f)||!is28(r))return 'text-foreground';var lim=singleLimit(f);return s>=f?'text-emerald-500':(s>=lim?'text-yellow-500':'text-destructive');}
/* ACI 318-19 26.12.3.1 on the 28-day samples: every 3 consecutive average >= f'c, no single result < f'c - 3.5 */
function tests28(){var g={},o=[];rows.filter(is28).forEach(function(r){var x=sv(r);if(!isFinite(x))return;var k=(r.pour||'').trim()?('P:'+r.pour.trim()):('D:'+(r.date||''));if(!g[k]){g[k]=[];o.push(k)}g[k].push(x);});/* ترتيب رقمي: الترتيب النصي كان بيحط P10 قبل P2 فيبوّظ متوسط الـ3 المتتالية */
 o.sort(function(a,b){var na=parseFloat(String(a).replace(/^[A-Za-z]:/,''))||0,nb=parseFloat(String(b).replace(/^[A-Za-z]:/,''))||0;return(na-nb)||String(a).localeCompare(String(b))});
 return o.map(function(k){var a=g[k];return{key:k,pour:k.charAt(0)==='P'?k.slice(2):'',date:k.charAt(0)==='D'?k.slice(2):'',n:a.length,vals:a,range:Math.max.apply(null,a)-Math.min.apply(null,a),avg:a.reduce(function(x,y){return x+y},0)/a.length};});}
/* a strength test = average of >=2 companion cylinders of one pour (ACI 214R-11). Grouped by the pour / sample number; rows without a number fall back to grouping by date (flagged on the stats tab). */
function verdict(){var f=fcv();if(!isFinite(f))return null;var t=tests28().filter(function(x){return x.n>=2});
 var lim=singleLimit(f);
 if(t.some(function(x){return x.avg<lim}))return false;
 if(t.length<3)return null;
 for(var i=0;i+2<t.length;i++){if((t[i].avg+t[i+1].avg+t[i+2].avg)/3<f)return false;}
 return true;}
function ldTxt(r){var x=ld(r);if(!isFinite(x))return '—';if(x<1.0)return 'L/D '+x.toFixed(2)+' (below 1.00: no factor)';var f=corr(r);return x>=1.75?'L/D '+x.toFixed(2)+' (no correction)':'L/D '+x.toFixed(2)+' ×'+f.toFixed(3);}
function ageTxt(r){var c=ageChk(r);if(!c)return '—';var t='±'+(c.tol>=48?(c.tol/24)+' d':(+c.tol.toFixed(1))+' h');return c.ok?'<span class="text-emerald-500">✓ within '+t+'</span>':'<span class="text-destructive">✗ outside '+t+'</span>';}
function denTxt(r){var w=CC.num(r.wt),L=Lm(r),a=area(r);return isFinite(w)&&w>0&&isFinite(L)&&L>0&&a>0?(Math.round(w*1e6/(a*L)/10)*10).toLocaleString('en-US'):'—';}
function rowHtml(r,i){
 var s=sv(r);
 return '<tr class="border-b border-border/30 hover:bg-muted/20" data-i="'+i+'">'+
 '<td class="py-2 px-2 text-center"><input type="date" class="input-engineering text-[10px] text-center w-28" value="'+r.date+'"></td>'+
 '<td class="py-2 px-2 text-center border-l border-border"><input type="text" dir="ltr" class="input-engineering text-xs text-center w-20 font-mono" placeholder="—" value="'+(r.pour||'')+'"></td>'+
 '<td class="py-2 px-2 text-center border-l border-border"><input type="text" inputmode="decimal" dir="ltr" class="input-engineering text-xs text-center w-16 font-mono" placeholder="0" value="'+r.age+'" list="age-presets"><datalist id="age-presets"><option value="1"></option><option value="3"></option><option value="7"></option><option value="14"></option><option value="28"></option><option value="56"></option><option value="91"></option></datalist></td>'+
 '<td class="py-2 px-2 text-center border-l border-border"><select class="input-engineering text-xs text-center w-16"><option value="100"'+(r.dia=='100'?' selected':'')+'>100</option><option value="150"'+(r.dia=='150'?' selected':'')+'>150</option></select></td>'+
 '<td class="py-2 px-2 text-center border-l border-border"><input type="text" inputmode="decimal" dir="ltr" class="input-engineering w-20 text-center text-xs" placeholder="0" value="'+r.load+'"></td>'+
 '<td class="py-2 px-2 text-center border-l border-border"><input type="text" inputmode="decimal" dir="ltr" class="input-engineering w-16 text-center text-xs" placeholder="—" value="'+(r.len||'')+'"></td>'+
 '<td class="py-2 px-2 text-center font-mono text-muted-foreground border-l border-border" data-c="ld">'+ldTxt(r)+'</td>'+
 '<td class="py-2 px-2 text-center border-l border-border"><input type="text" inputmode="decimal" dir="ltr" class="input-engineering w-16 text-center text-xs" placeholder="—" value="'+(r.hrs||'')+'"></td>'+
 '<td class="py-2 px-2 text-center font-mono text-[10px] border-l border-border" data-c="age">'+ageTxt(r)+'</td>'+
 '<td class="py-2 px-2 text-center font-mono text-muted-foreground border-l border-border" data-c="area">'+Math.round(area(r)).toLocaleString('en-US')+'</td>'+
 '<td class="py-2 px-2 text-center font-mono font-bold text-base border-l border-border '+(isFinite(s)?cls(s,r):'text-muted-foreground')+'" data-c="str">'+(isFinite(s)?s.toFixed(1):'—')+'</td>'+
 '<td class="py-2 px-2 text-center border-l border-border"><select class="input-engineering w-14 text-xs text-center"><option value="">—</option>'+[1,2,3,4,5,6].map(function(k){return '<option value="'+k+'"'+(r.mode==String(k)?' selected':'')+'>'+k+'</option>'}).join('')+'</select></td>'+
 '<td class="py-2 px-2 text-center border-l border-border"><input type="text" class="input-engineering w-24 text-[10px] text-center" placeholder="..." value="'+r.note+'"></td>'+
 '<td class="py-2 px-2 text-center border-l border-border"><input type="text" inputmode="decimal" dir="ltr" class="input-engineering w-20 text-center text-xs" placeholder="—" value="'+(r.wt||'')+'"></td>'+
 '<td class="py-2 px-2 text-center font-mono text-muted-foreground border-l border-border" data-c="den">'+denTxt(r)+'</td>'+
 '<td class="py-2 px-2 text-center font-mono text-[10px] text-muted-foreground border-l border-border" data-c="cast">'+(r.cast||'—')+'</td>'+
 '<td class="py-2 px-2 text-center border-l border-border"><button class="p-1 hover:bg-destructive/10 rounded text-destructive/60 hover:text-destructive transition-colors" data-del="1"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg></button></td></tr>';
}
function mHtml(r,i){var th='class="py-1.5 px-2 text-center border-t border-border/40"';
 function inp(k){return '<td '+th+'><input type="text" inputmode="decimal" dir="ltr" data-k="'+k+'" class="input-engineering w-16 text-center text-xs" placeholder="—" value="'+(r[k]||'')+'"></td>';}
 return '<tr data-mi="'+i+'"><td '+th+'>'+(r.pour||('#'+(i+1)))+' / '+r.age+'</td>'+inp('d1')+inp('d2')+'<td '+th+' data-m="dm"></td>'+inp('h1')+inp('h2')+inp('h3')+'<td '+th+' data-m="lm"></td>'+inp('wt')+'<td '+th+' data-m="den"></td><td '+th+' data-m="chk"></td></tr>';}
function mTxt(r,tr){var a=mv(r.d1),b=mv(r.d2),h=[mv(r.h1),mv(r.h2),mv(r.h3)].filter(isFinite).length;
 tr.querySelector('[data-m=dm]').textContent=isFinite(a)&&isFinite(b)?((a+b)/2).toFixed(2):'—';
 tr.querySelector('[data-m=lm]').textContent=h===3?Lm(r).toFixed(2):'—';tr.querySelector('[data-m=den]').textContent=denTxt(r);
 var c=tr.querySelector('[data-m=chk]');c.innerHTML=dBad(r)?'<span class="text-destructive">✗ القطران يختلفان بأكثر من 2 % (7.1): لا يُختبر</span>':(isFinite(a)&&isFinite(b)?'<span class="text-emerald-500">✓ ضمن 2 % (7.1)</span>':'—');}
function measHtml(){if(!rows.length)return '';
 var hd=['العينة / العمر','القطر 1 (mm)','القطر 2 (mm)','متوسط القطر (mm) (7.2)','الطول 1 (mm)','الطول 2 (mm)','الطول 3 (mm)','متوسط الطول (mm) (7.4.1)','الوزن (g)','الكثافة (kg/m³) (9.3)','فحص القطر (7.1)'];
 return '<div class="overflow-x-auto rounded-lg border border-border" data-dyn="meas"><p class="text-xs font-bold px-3 py-2">الأبعاد المقاسة (C39/C39M بند 7.2 و7.4.1). تُحسب المساحة وL/D منها عند إدخالها.</p><table class="w-full text-xs border-collapse"><thead><tr class="bg-muted/50 border-b-2 border-border">'+hd.map(function(h){return '<th class="py-2 px-2 text-center font-bold text-foreground">'+h+'</th>'}).join('')+'</tr></thead><tbody>'+rows.map(mHtml).join('')+'</tbody></table></div>';}
function mBind(root){[].forEach.call(root.querySelectorAll('tr[data-mi]'),function(tr){var i=+tr.getAttribute('data-mi');mTxt(rows[i],tr);
 [].forEach.call(tr.querySelectorAll('input[data-k]'),function(inp){inp.addEventListener('input',function(){rows[i][this.getAttribute('data-k')]=this.value;mTxt(rows[i],tr);[].forEach.call(sec.querySelectorAll('tr[data-mi="'+i+'"] input[data-k="'+this.getAttribute('data-k')+'"]'),function(o){if(o!==inp)o.value=inp.value;});if(this.getAttribute('data-k')==='wt'){[].forEach.call(sec.querySelectorAll('tr[data-i="'+i+'"]'),function(mt){var q=mt.querySelectorAll('input');if(q[7])q[7].value=rows[i].wt||'';});}upd();saveStore();});});});}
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
function saveStore(){try{CCk.s('cc-c39',JSON.stringify({rows:rows,fc:(function(){var q=sec.querySelector('input[placeholder="25"]');return q?q.value:''})(),sets:tests28(),groups:groupsLog(),at:Date.now()}));}catch(e){}}
function render(){saveStore();
 var firstBtns=[].filter.call(sec.querySelectorAll('button'),function(b){return /إضافة عينة|Add sample/.test(b.textContent)});
 firstBtns.forEach(function(btn){
  var par=btn.parentNode;
  [].forEach.call(par.querySelectorAll('[data-dyn-wrap]'),function(n){n.remove()});
  if(!rows.length)return;
  var w=document.createElement('div');w.setAttribute('data-dyn-wrap','1');w.style.cssText='display:flex;flex-direction:column;gap:1rem';
  w.innerHTML=logHtml()+cards()+'<div class="glass-card-elevated p-4"><h4 class="text-xs font-bold text-foreground mb-3 flex items-center gap-2"> منحنى تطور المقاومة مع العمر<span class="text-[9px] font-mono text-muted-foreground font-normal">Strength vs Age</span></h4><div data-chartbox>'+chart()+'</div></div>'+
  '<div class="overflow-x-auto rounded-lg border border-border"><table class="w-full text-xs border-collapse"><thead><tr class="bg-muted/50 border-b-2 border-border">'+['التاريخ','رقم الصبة / العينة','العمر (يوم)','القطر (mm)','الحمل (kN)','الطول L (mm)','L/D (جدول 9.2)','العمر الفعلي (ساعة)','تفاوت العمر (8.3)','المساحة mm²',"f'c (MPa)",'نمط الكسر (Fig. 2)','عيوب / ملاحظات (10.1.9)','الوزن (g)','الكثافة (kg/m³)','تاريخ الصب',''].map(function(h){return '<th class="py-2.5 px-2 text-center font-bold text-foreground">'+h+'</th>'}).join('')+'</tr></thead><tbody>'+rows.map(rowHtml).join('')+'</tbody></table></div>'+measHtml();
  par.insertBefore(w,btn);mBind(w);
  [].forEach.call(w.querySelectorAll('tbody tr[data-i]'),function(tr){
   var i=+tr.getAttribute('data-i');var ins=tr.querySelectorAll('input'),sels=tr.querySelectorAll('select');
   ins[0].addEventListener('input',function(){rows[i].date=this.value;sync();});
   ins[1].addEventListener('input',function(){rows[i].pour=this.value;upd();sync();});
   ins[2].addEventListener('input',function(){rows[i].age=this.value;upd();sync();});
   sels[0].addEventListener('change',function(){rows[i].dia=this.value;upd();sync();});
   ins[3].addEventListener('input',function(){rows[i].load=this.value;upd();sync();});
   ins[4].addEventListener('input',function(){rows[i].len=this.value;upd();sync();});
   ins[5].addEventListener('input',function(){rows[i].hrs=this.value;upd();sync();});
   sels[1].addEventListener('change',function(){rows[i].mode=this.value;sync();});
   ins[6].addEventListener('input',function(){rows[i].note=this.value;sync();});
   ins[7].addEventListener('input',function(){rows[i].wt=this.value;upd();sync();});
   tr.querySelector('[data-del]').addEventListener('click',function(){rows.splice(i,1);render();});
  });
 });
 badge();
}
function sync(){saveStore();/* mirror the typed values into the other copy of the table */
 var ts=[].filter.call(sec.querySelectorAll('table'),function(t){return t.querySelector('tr[data-i]')});if(ts.length<2)return;
 [].forEach.call(ts,function(t){[].forEach.call(t.querySelectorAll('tbody tr[data-i]'),function(tr,i){var r=rows[i];if(!r)return;var ins=tr.querySelectorAll('input'),sels=tr.querySelectorAll('select');ins[0].value=r.date;ins[1].value=r.pour||'';ins[2].value=r.age;ins[3].value=r.load;ins[4].value=r.len||'';ins[5].value=r.hrs||'';ins[6].value=r.note;ins[7].value=r.wt||'';sels[0].value=r.dia;sels[1].value=r.mode;});});
}
function upd(){
 [].forEach.call(sec.querySelectorAll('tr[data-mi]'),function(tr){var r=rows[+tr.getAttribute('data-mi')];if(r){mTxt(r,tr);var w=tr.querySelector('input[data-k=wt]');if(w&&document.activeElement!==w)w.value=r.wt||'';}});
 [].forEach.call(sec.querySelectorAll('table'),function(t){[].forEach.call(t.querySelectorAll('tbody tr[data-i]'),function(tr,i){var r=rows[i];if(!r)return;var s=sv(r);tr.querySelector('[data-c=area]').textContent=Math.round(area(r)).toLocaleString('en-US');tr.querySelector('[data-c=ld]').textContent=ldTxt(r);tr.querySelector('[data-c=den]').textContent=denTxt(r);tr.querySelector('[data-c=age]').innerHTML=ageTxt(r);var c=tr.querySelector('[data-c=str]');c.textContent=isFinite(s)?s.toFixed(1):'—';c.className='py-2 px-2 text-center font-mono font-bold text-base border-l border-border '+(isFinite(s)?cls(s,r):'text-muted-foreground');});});
 [].forEach.call(sec.querySelectorAll('[data-dyn-wrap]'),function(w){var c=w.querySelector('[data-dyn=cards]');var nc=document.createElement('div');nc.innerHTML=cards();if(c&&nc.firstChild)c.replaceWith(nc.firstChild);var lg=w.querySelector('[data-dyn=log]');if(lg){var nl=document.createElement('div');nl.innerHTML=logHtml();if(nl.firstChild)lg.replaceWith(nl.firstChild);}var cb=w.querySelector('[data-chartbox]');if(cb)cb.innerHTML=chart();});
 badge();
}
function badge(){
 var hdr=sec.children[0];var spans=hdr.querySelectorAll('span');var host=spans[0]&&spans[0].parentNode;if(!host)return;
 var old=host.querySelector('[data-badge]');if(old)old.remove();
 if(!rows.length)return;
 var v=verdict();var b=document.createElement('span');b.setAttribute('data-badge','1');
 var c=v===null?'bg-muted/40 text-muted-foreground border-border':(v?'bg-emerald-500/10 text-emerald-500 border-emerald-500/25':'bg-destructive/10 text-destructive border-destructive/25');
 b.className='text-[9px] font-bold px-2 py-0.5 rounded-full border '+c;
 var EN=false;try{EN=CCk.g('pq-lang')==='en'}catch(e){}b.textContent=EN?rows.filter(is28).length+' samples (28 days) — '+(v===null?'not evaluated (needs three consecutive tests, each of two or more cylinders)':(v?'✓ compliant':'✗ non-compliant')):rows.filter(is28).length+' عينة (28 يوم) — '+(v===null?'لم يُقيَّم (يلزم ثلاثة اختبارات متتالية، كل اختبار أسطوانتان أو أكثر)':(v?'✓ مطابق':'✗ غير مطابق'));host.appendChild(b);
}
function addRow(){
 var last=rows[rows.length-1];
 rows.push({date:today(),pour:'',age:'28',dia:last?last.dia:'150',load:'',len:'',hrs:'',mode:'',note:'',wt:''});render();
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
 ages.forEach(function(a){for(var j=0;j<k;j++)rows.push({cast:cast,date:addDays(cast,+a),pour:ser,age:a,dia:last?last.dia:'150',load:'',len:'',hrs:'',mode:'',note:'',wt:''});});
 bar.querySelector('[data-g=ser]').value='';render();}
[].forEach.call(sec.querySelectorAll('button'),function(b){if(!/إضافة عينة|Add sample/.test(b.textContent))return;
 var bar=document.createElement('div');bar.setAttribute('data-cc-skip','1');bar.className="glass-card p-3 mb-3 cc-noprint";
 bar.innerHTML='<div class="text-[10px] text-muted-foreground mb-2">مجموعة اسطوانات برقم تسلسلي واحد: نصف الاسطوانات يُكسر عند كل عمر (الافتراضي 7 و28 يوم، ويمكن للعميل تغييرها) <span class="font-mono">Group with one serial number, ages editable</span></div><div class="flex flex-wrap items-end gap-3">'+
 '<label class="text-[10px] text-muted-foreground">الرقم التسلسلي<br><input data-cc-skip="1" data-g="ser" type="text" dir="ltr" class="input-engineering text-xs text-center w-24 font-mono" placeholder="تلقائي"></label>'+
 '<label class="text-[10px] text-muted-foreground">تاريخ الصب<br><input data-cc-skip="1" data-g="cast" type="date" class="input-engineering text-[10px] text-center w-28" value="'+today()+'"></label>'+
 '<label class="text-[10px] text-muted-foreground">الأعمار (يوم)<br><input data-cc-skip="1" data-g="ages" type="text" dir="ltr" class="input-engineering text-xs text-center w-28 font-mono" value="7, 28"></label>'+
 '<div class="text-[10px] text-muted-foreground">أعمار شائعة / عمر آخر<br><span class="flex flex-wrap items-center gap-1">'+[1,3,7,14,28,56,90].map(function(x){return '<button type="button" data-g="chip" data-a="'+x+'" class="px-2 py-1 rounded border border-border text-[10px] font-mono">'+x+'</button>'}).join('')+'<input data-cc-skip="1" data-g="extra" type="text" inputmode="decimal" dir="ltr" placeholder="مثال 45" class="input-engineering text-xs text-center w-16 font-mono"><button type="button" data-g="extraadd" class="px-2 py-1 rounded border border-primary/40 text-primary text-[10px] font-bold">+ عمر</button></span></div>'+
 '<label class="text-[10px] text-muted-foreground">عدد الاسطوانات لكل عمر<br><input data-cc-skip="1" data-g="n" type="text" inputmode="numeric" dir="ltr" class="input-engineering text-xs text-center w-20 font-mono" value="2"></label>'+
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
 for(var j=0;j<k;j++)rows.push({cast:g.cast,date:addDays(g.cast,+v),pour:ser,age:String(+v),dia:g.dia,load:'',len:'',hrs:'',mode:'',note:'',wt:''});render();});
var fci=sec.querySelectorAll('input[placeholder="25"]');if(__fc0)[].forEach.call(fci,function(i){i.value=__fc0});[].forEach.call(fci,function(i){i.addEventListener('input',function(){upd();saveStore();});});
/* mirror the setup fields between the screen and the print copy */
var setups=[].map.call(sec.querySelectorAll('input:not([type=date]),select'),function(e){return e}).filter(function(e){return !e.closest('table')&&!e.hasAttribute('data-cc-skip')&&!e.closest('[data-cc-skip]')&&!e.closest('[data-dyn-wrap]')});
setups.forEach(function(el,i){var half=setups.length/2;var o=setups[(i+half)%setups.length];var h=function(){o.value=el.value;};el.addEventListener('input',h);el.addEventListener('change',h);});
if(rows.length)render();
})();
