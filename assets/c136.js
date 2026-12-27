/* ASTM C136 sieve analysis (behaviour copied from the original by testing; fixes listed in FIXES.md) */
(function(){
var SP=['ASTM C33','BS 882','ECP'];
var TYPES=[{ar:'سن 3/4',en:'Coarse 3/4"',pr:'سن 3/4"'},{ar:'سن 3/8',en:'Coarse 3/8"',pr:'سن 3/8"'},{ar:'رمل',en:'Fine / Sand',pr:'رمل'},{ar:'مركب',en:'Compound',pr:'التدرج المركب'}];
var NAMES=[['1"','3/4"','1/2"','3/8"','#4','#8'],['1/2"','3/8"','#4','#8','#16'],['3/8"','#4','#8','#16','#30','#50','#100','#200']];
/* [min,max] per sieve (Pan has none) */
/* C33/C33M-24a Table 2 has no 1/2 in. (12.5 mm) limit for size 67; shown as empty = no limit. */ var LIM={
0:[[[100,100],[90,100],['-','-'],[20,55],[0,10],[0,5]],[[100,100],[85,100],[10,30],[0,10],[0,5]],[[100,100],[95,100],[80,100],[50,85],[25,60],[5,30],[0,10],[0,3]]],
1:[[[100,100],[85,100],['-','-'],[25,55],[0,10],[0,5]],[[100,100],[89,100],[15,40],[0,10],[0,5]],[[100,100],[89,100],[60,100],[30,100],[15,54],[5,40],[0,15],[0,5]]],
2:[[[100,100],[85,100],['-','-'],[20,55],[0,10],[0,5]],[[100,100],[85,100],[10,35],[0,10],[0,5]],[[100,100],[95,100],[75,100],[45,85],[20,60],[5,30],[0,10],[0,5]]]};
var FMSET=['#4','#8','#16','#30','#50','#100'];
var UNION=['1"','3/4"','1/2"','3/8"','#4','#8','#16','#30','#50','#100','#200'];
var SIZE={'1"':25,'3/4"':19,'1/2"':12.5,'3/8"':9.5,'#4':4.75,'#8':2.36,'#16':1.18,'#30':.6,'#50':.3,'#100':.15,'#200':.075};
var spec=0,type=0;
var data=[0,1,2].map(function(){return {cum:[],orig:'',dry:'',wash:''}});
var edits=[0,1,2].map(function(){return {min:{},max:{}}});
var blend=[40,20,40];
var specRow=null,root=null,panel=null,customCount=0;
[].forEach.call(document.querySelectorAll('span'),function(s){if(!specRow&&s.textContent.trim()==='المواصفة:')specRow=s.parentNode;});
if(!specRow)return;specRow.classList.add('cc-noprint');root=specRow.parentNode;
var kids=[].slice.call(root.children);var tabs=kids[1];
var gen=[];/* generated nodes */
function ico(k){return k==='ok'?'<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>':'<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>';}
/* C136/C136M-25 10.2: percentages to the nearest whole number, except passing 75 um (#200) below 10 %, to 0.1 %. Display only; calculation unchanged. */ function pct(x,nm,isPass){return (isPass&&nm==='#200'&&x<10?CC.fmt(x,1):String(Math.round(x)))+'%';}
function limits(ti,i){var l=ti>=4?['','']:LIM[spec][ti][i];var e=edits[ti];return [e.min[i]!=null?e.min[i]:String(l[0]),e.max[i]!=null?e.max[i]:String(l[1])];}
/* core calc for one aggregate type */
function calc(ti){
 var names=NAMES[ti],n=names.length,d=data[ti],cums=[];
 var prev=0,hasAny=false;
 for(var i=0;i<=n;i++){var v=CC.num(d.cum[i]);var blank=!isFinite(v)||d.cum[i]===''||d.cum[i]==null;if(!blank)hasAny=true;cums.push({blank:blank,eff:blank?prev:v});prev=blank?prev:v;}
 /* إجمالي العينة = الوزن التراكمي على الـPan لو مدخل؛ وإلا وزن العينة (الجاف)؛ وإلا آخر منخل مدخل (تقريبي).
    قبل كده كان «أكبر وزن تراكمي»، فلو الـPan فاضي كان الإجمالي بيطلع = تراكم آخر منخل، ومار #200 يطلع 0%
    والتدرج وFM يطلعوا غلط. */
 var panV=(!cums[n].blank&&isFinite(cums[n].eff))?cums[n].eff:null;
 var dryV=CC.num(d.dry),total=0,totalSrc='none';
 if(panV!=null&&panV>0){total=panV;totalSrc='pan'}
 else if(isFinite(dryV)&&dryV>0){total=dryV;totalSrc='dry'}
 else{var mx=0;for(var k=0;k<n;k++){if(!cums[k].blank&&cums[k].eff>mx)mx=cums[k].eff}if(mx>0){total=mx;totalSrc='approx'}}
 var rows=[];
 for(var i=0;i<=n;i++){
  var c=cums[i];var cp=total>0?c.eff/total*100:0;var pass=total>0?100-cp:(i===0?100:0);
  var retained=null;if(!c.blank&&c.eff>0){retained=c.eff-(i?cums[i-1].eff:0);}
  var r={name:i<n?names[i]:'Pan',cum:d.cum[i]==null?'':d.cum[i],ret:retained,cp:cp,pass:pass};
  /* الحكم على القيمة نفسها مش على قيمة مقرّبة: 10.04% ماينفعش تعدّي حد 10% بالتقريب */
  if(i<n){var L=limits(ti,i);r.min=L[0];r.max=L[1];var lo=CC.num(L[0]),hi=CC.num(L[1]);r.ok=(!isFinite(lo)||pass>=lo-1e-9)&&(!isFinite(hi)||pass<=hi+1e-9);}
  rows.push(r);
 }
 var fm=0;rows.forEach(function(r){if(FMSET.indexOf(r.name)>=0)fm+=Math.round(r.cp*10)/10;});
 return {rows:rows,total:total,totalSrc:totalSrc,fm:fm/100,all:rows.slice(0,n).every(function(r){return r.ok}),hasData:total>0};
}
function tableHtml(ti,res){
 var h='<div class="space-y-3"><div class="flex items-center gap-2 text-sm flex-wrap" data-badge>'+badgeHtml(res)+'</div><div class="overflow-x-auto rounded-lg border border-border"><table class="cc-itbl cc-v8 w-full text-xs border-collapse"><thead><tr class="bg-muted/50 border-b-2 border-border"><th class="text-center py-2 px-2 text-foreground font-bold border-l border-border cc-s"><span class="cc-hf">Sieve No.</span><span class="cc-hs">Sieve</span></th><th class="text-center py-2 px-2 text-primary font-bold border-l border-border bg-primary/8 cc-w"><span class="block cc-hf">الوزن التراكمي</span><span class="block cc-hs">الوزن</span><span class="block text-[9px] font-normal text-muted-foreground cc-hf">Cum. Wt. Ret. (gm) ← أدخل</span><span class="block text-[9px] font-normal text-muted-foreground cc-hs">أدخل (gm)</span></th><th class="text-center py-2 px-2 text-foreground font-bold border-l border-border cc-p"><span class="cc-hf">Wt. Retained</span><span class="cc-hs">Wt.Ret</span><br><span class="font-normal text-muted-foreground text-[9px] cc-hf">محسوب (gm)</span><span class="font-normal text-muted-foreground text-[9px] cc-hs">محسوب</span></th><th class="text-center py-2 px-2 text-foreground font-bold border-l border-border cc-p"><bdi>Cum%</bdi><br>Ret.</th><th class="text-center py-2 px-2 text-foreground font-bold border-l border-border cc-p"><span class="cc-hf">% Passing</span><span class="cc-hs"><bdi>%Pass</bdi></span></th><th class="text-center py-2 px-2 text-accent font-bold border-l border-border cc-m">Min<br><span class="font-normal text-[9px]">قابل للتعديل</span></th><th class="text-center py-2 px-2 text-accent font-bold border-l border-border cc-m">Max<br><span class="font-normal text-[9px]">قابل للتعديل</span></th><th class="text-center py-2 px-2 text-foreground font-bold w-14"><span class="cc-hf">Remarks</span><span class="cc-hs">Rem</span></th></tr></thead><tbody>';
 res.rows.forEach(function(r,i){h+=rowHtml(r,i);});
 if(ti>=4)h=h.split('<span class="font-normal text-[9px]">قابل للتعديل</span>').join('<span class="font-normal text-[9px]"> (user-entered) مُدخل</span>');
 h+='</tbody><tfoot><tr class="bg-muted/40 border-t-2 border-border font-bold"><td colspan="5" class="py-2 px-3 text-right text-xs text-foreground border-l border-border" data-fm>'+fmHtml(res)+'</td><td class="py-2 px-2 text-center font-mono text-xs text-muted-foreground border-l border-border" data-t1>gm '+CC.fmt(res.total,2)+'</td><td class="py-2 px-2 text-center font-mono text-xs text-muted-foreground border-l border-border" data-t2>gm '+CC.fmt(sumRet(res),2)+'</td><td class="border-l border-border"></td></tr></tfoot></table></div></div>';
 return h;
}
function sumRet(res){return res.rows.reduce(function(a,r){return a+(r.ret||0)},0);}
function fmHtml(res){return 'Fineness Modulus = <span class="text-primary font-mono">'+(res.hasData?CC.fmt(res.fm,2):'—')+'</span>';}
function badgeHtml(res){var ok=res.all;return '<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full '+(ok?'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400':'bg-red-500/10 border border-red-500/20 text-red-400')+' font-bold text-xs">'+ico(ok?'ok':'x')+(ok?' مطابق للمواصفات':' غير مطابق')+'</span>'+(res.hasData?'<span class="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-mono text-primary font-bold">FM = '+CC.fmt(res.fm,2)+'</span>':'');}
function rowHtml(r,i){
 var pan=r.min==null;var fail=!pan&&!r.ok;
 return '<tr class="border-b border-border transition-colors '+(fail?'bg-destructive/5':'hover:bg-muted/20')+'" data-i="'+i+'"><td class="py-2 px-2 text-center font-mono font-bold text-foreground border-l border-border">'+r.name+'</td><td class="py-2 px-2 text-center border-l border-border bg-primary/5"><input type="text" inputmode="decimal" dir="ltr" class="input-engineering w-20 text-center text-xs mx-auto border-primary/30 focus:border-primary" placeholder="0" value="'+r.cum+'" data-k="cum"></td><td class="py-2 px-2 text-center font-mono text-muted-foreground border-l border-border text-xs" data-c="ret">'+(r.ret==null?'—':CC.fmt(r.ret,2))+'</td><td class="py-2 px-2 text-center font-mono text-muted-foreground border-l border-border" data-c="cp">'+pct(r.cp,r.name,false)+'</td><td class="py-2 px-2 text-center font-mono font-bold border-l border-border '+(fail?'text-destructive':'text-foreground')+'" data-c="pass">'+pct(r.pass,r.name,true)+'</td>'+
 (pan?'<td class="py-2 px-2 text-center border-l border-border">—</td><td class="py-2 px-2 text-center border-l border-border">—</td><td class="py-2 px-2 text-center font-bold text-xs text-muted-foreground" data-c="rem"></td>':
 '<td class="py-2 px-2 text-center border-l border-border"><input type="text" inputmode="decimal" dir="ltr" class="input-engineering w-14 text-center text-xs mx-auto border-accent/30 focus:border-accent" min="0" max="100" value="'+r.min+'" data-k="min"></td><td class="py-2 px-2 text-center border-l border-border"><input type="text" inputmode="decimal" dir="ltr" class="input-engineering w-14 text-center text-xs mx-auto border-accent/30 focus:border-accent" min="0" max="100" value="'+r.max+'" data-k="max"></td><td class="py-2 px-2 text-center font-bold text-xs '+(fail?'text-destructive':'text-emerald-400')+'" data-c="rem">'+((!isFinite(CC.num(r.min))&&!isFinite(CC.num(r.max)))?'-':(fail?'✗ Fail':'✓ O.K.'))+'</td>')+'</tr>';
}
function weightsHtml(ti){
 var d=data[ti];var res=calc(ti);
 return '<div class="glass-card p-4 mb-4 space-y-3"><div class="flex items-center gap-2 text-xs font-bold text-foreground">⚖ أوزان العينة</div><div class="grid grid-cols-3 gap-3"><div class="space-y-1"><label class="text-[10px] font-bold text-foreground block">① الأصلي (رطب)</label><label class="text-[9px] text-muted-foreground font-mono block">Original Weight (gm)</label><input type="text" inputmode="decimal" dir="ltr" class="input-engineering w-full text-xs text-center" placeholder="0" value="'+d.orig+'" data-w="orig"></div><div class="space-y-1"><label class="text-[10px] font-bold text-foreground block">② الجاف</label><label class="text-[9px] text-muted-foreground font-mono block">Dry Weight (gm)</label><input type="text" inputmode="decimal" dir="ltr" class="input-engineering w-full text-xs text-center" placeholder="0" value="'+d.dry+'" data-w="dry"><p class="text-[9px] text-muted-foreground">مجفف في الفرن قبل الغسيل</p></div><div class="space-y-1"><label class="text-[10px] font-bold text-foreground block">③ بعد الغسيل</label><label class="text-[9px] text-muted-foreground font-mono block">After Washing (gm)</label><input type="text" inputmode="decimal" dir="ltr" class="input-engineering w-full text-xs text-center" placeholder="0" value="'+d.wash+'" data-w="wash"></div></div><div class="flex gap-3 flex-wrap" data-chips>'+chipsHtml(ti)+'</div></div>';
}
function chipsHtml(ti){
 var d=data[ti],res=calc(ti),dry=CC.num(d.dry),o=CC.num(d.orig),w=CC.num(d.wash),h='';
 var chip=function(cl,t){return '<span class="inline-flex items-center gap-1 px-2 py-1 rounded-full '+cl+' text-[10px] font-mono font-bold">'+t+'</span>';};
 if(isFinite(o)&&o>0&&dry>0){
  if(o>=dry)h+=chip('bg-primary/10 border border-primary/20 text-primary','المحتوى الرطوبي MC = '+CC.fmt((o-dry)/dry*100,2)+'% (للتصميم)');
  else h+=chip('bg-destructive/10 border border-destructive/20 text-destructive','⚠ الأصلي أقل من الجاف');
 }
 if(isFinite(w)&&w>0&&dry>0){
  /* فقد الغسيل (بند 7.3) للعلم — حد 0.3% في بند 8.7 خاص بفرق كتلة التنخيل مش بفقد الغسيل */
  if(w<=dry)h+=chip('bg-muted/40 border border-border text-muted-foreground','فقد الغسيل = '+CC.fmt((dry-w)/dry*100,2)+'% (للعلم)');
  else h+=chip('bg-destructive/10 border border-destructive/20 text-destructive','⚠ بعد الغسيل أكبر من الجاف');
 }
 if(res.totalSrc==='approx')h+=chip('bg-destructive/10 border border-destructive/20 text-destructive','⚠ إجمالي العينة محسوب من آخر منخل مدخل — أدخل وزن العينة أو الـPan لنتيجة معتمدة');
 var sr=sumRet(res);if(isFinite(w)&&w>0&&sr>0){var df=Math.abs(sr-w)/w*100;h+=chip(df>0.3?'bg-destructive/10 border border-destructive/20 text-destructive':'bg-primary/10 border border-primary/20 text-primary',df>0.3?'⚠ C136 8.7: فرق الكتلة بعد التنخيل <bdi dir="ltr">'+CC.fmt(df,2)+'% &gt; 0.3%</bdi> — لا تُستخدم للقبول':'C136 8.7: فرق الكتلة <bdi dir="ltr">'+CC.fmt(df,2)+'% ≤ 0.3%</bdi>');}
 return h;
}
/* gradation chart (own SVG, same geometry as the original recharts chart) */
function chartSvg(names,series,h){
 var W=699,H=h,L=60,R=689,T=5,Bt=150,n=names.length;
 var X=function(i){return n>1?L+i*(R-L)/(n-1):L;},Y=function(v){v=Math.max(0,Math.min(100,v));return Bt-v*(Bt-T)/100;};
 var s='<svg class="recharts-surface" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" style="width:100%;height:100%;direction:ltr" direction="ltr">';
 for(var g=0;g<=4;g++){var y=Bt-g*(Bt-T)/4;s+='<line stroke-dasharray="2 4" stroke="#cbd5e1" x1="'+L+'" y1="'+y+'" x2="'+R+'" y2="'+y+'"/><text font-size="10" x="52" y="'+(y+3)+'" text-anchor="end" fill="#334155">'+(g*25)+'%</text>';}
 names.forEach(function(nm,i){s+='<line stroke-dasharray="2 4" stroke="#cbd5e1" x1="'+X(i)+'" y1="'+T+'" x2="'+X(i)+'" y2="'+Bt+'"/><text font-size="10" x="'+X(i)+'" y="'+(Bt+14)+'" text-anchor="middle" fill="#334155">'+nm+'</text>';});
 s+='<line stroke="#666" x1="'+L+'" y1="'+Bt+'" x2="'+R+'" y2="'+Bt+'"/><line stroke="#666" x1="'+L+'" y1="'+T+'" x2="'+L+'" y2="'+Bt+'"/>';
 series.forEach(function(se){
  /* only sieves that have a value are drawn; the line jumps over empty ones (no invented numbers) */
  var pts=[];se.v.forEach(function(v,i){if(typeof v==='number'&&isFinite(v))pts.push([X(i),Y(v)])});
  if(pts.length>1)s+='<path d="'+pts.map(function(p,k){return (k?'L':'M')+p[0]+','+p[1]}).join(' ')+'" fill="none" stroke="'+se.c+'" stroke-width="'+se.w+'" stroke-linejoin="round"'+(se.dash?' stroke-dasharray="'+se.dash+'"':'')+'/>';
  if(se.dots)pts.forEach(function(p){s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+se.dots+'" fill="#fff" stroke="'+se.c+'" stroke-width="1.5"/>'});
 });
 var lg=series.filter(function(se){return se.n});
 if(lg.length){var lx=L+14;lg.forEach(function(se){s+='<line x1="'+lx+'" y1="'+(H-14)+'" x2="'+(lx+22)+'" y2="'+(H-14)+'" stroke="'+se.c+'" stroke-width="'+se.w+'"'+(se.dash?' stroke-dasharray="'+se.dash+'"':'')+'/><text font-size="10" x="'+(lx+28)+'" y="'+(H-10)+'" text-anchor="start" fill="#334155">'+se.n+'</text>';lx+=28+se.n.length*6+22;});}
 return s+'</svg>';
}
function legend(items){return '<ul style="padding:0;margin:0;text-align:center;font-size:9px;margin-top:-18px">'+items.map(function(it){return '<li style="display:inline-block;margin-right:10px;color:'+it[1]+'">'+it[0]+'</li>'}).join('')+'</ul>';}
function limSeries(res,names){var rr=res.rows.slice(0,names.length);return [{n:'Max limit',c:'#dc2626',w:2,dash:'6 3',dots:3,v:rr.map(function(r){return CC.num(r.max)})},{n:'Min limit',c:'#ea7d24',w:2,dash:'6 3',dots:3,v:rr.map(function(r){return CC.num(r.min)})},{n:'% Passing',c:'#1d4ed8',w:2.75,dots:3.5,v:rr.map(function(r){return r.pass})}]}
function curveCard(ti,res){
 var names=res.rows.slice(0,NAMES[ti].length).map(function(r){return r.name});
 var series=limSeries(res,names);
 return '<div class="glass-card p-4 mt-4" data-curve><p class="text-xs font-bold text-foreground mb-3">Gradation Curve — '+TYPES[ti].en+(ti>=4?' (user-entered limits)':'')+'</p><div class="recharts-responsive-container" style="width:100%;height:200px"><div class="recharts-wrapper" style="position:relative;width:100%;height:100%;max-height:200px;max-width:699px">'+chartSvg(names,series,200)+'</div></div></div>';
}
function blendTotal(){return blend.reduce(function(a,b){return a+(isFinite(b)?b:0)},0);}
function passAt(ti,sv){var res=calc(ti),names=NAMES[ti];var idx=names.indexOf(sv);if(idx>=0)return res.rows[idx].pass;
 var top=SIZE[names[0]],bot=SIZE[names[names.length-1]];return SIZE[sv]>top?100:(SIZE[sv]<bot?0:0);}
function blended(){return UNION.map(function(sv){var t=0;for(var k=0;k<3;k++)t+=(blend[k]||0)/100*passAt(k,sv);return t;});}
function compoundHtml(){
 var tot=blendTotal();var okTot=Math.abs(tot-100)<1e-9;
 var lab=['Coarse 3/4"','Coarse 3/8"','Fine / Sand'],col=['bg-amber-500','bg-blue-400','bg-emerald-400'];
 var h='<div class="glass-card p-4 mb-4 space-y-3" data-blend><div class="flex items-center justify-between"><p class="text-xs font-bold text-foreground">نسب المزج — Blend Percentages</p><span class="text-xs font-mono font-bold '+(okTot?'text-emerald-400':'text-destructive')+'" data-tot>Total = '+CC.fmt(tot,2)+'% '+(okTot?'':'⚠ يجب = 100%')+'</span></div>';
 for(var k=0;k<3;k++)h+='<div class="flex items-center gap-3"><div class="w-2 h-2 rounded-full '+col[k]+' flex-shrink-0"></div><span class="text-xs text-foreground w-28 flex-shrink-0">'+lab[k]+'</span><input type="range" min="0" max="100" step="1" class="flex-1 accent-primary" value="'+blend[k]+'" data-r="'+k+'"><input type="text" inputmode="decimal" dir="ltr" class="input-engineering w-14 text-center text-xs" placeholder="0" value="'+blend[k]+'" data-b="'+k+'"><span class="text-xs text-muted-foreground font-mono">%</span></div>';
 return h+'</div><div class="glass-card p-4 mt-2" data-curve>'+compCurve()+'</div>';
}
function compCurve(){
 var series=[{c:'#f59e0b',w:1.5,v:UNION.map(function(sv){return passAt(0,sv)})},{c:'#60a5fa',w:1.5,v:UNION.map(function(sv){return passAt(1,sv)})},{c:'#34d399',w:1.5,v:UNION.map(function(sv){return passAt(2,sv)})},{c:'hsl(var(--primary))',w:3,v:blended()}];
 return '<p class="text-xs font-bold text-foreground mb-1">منحنى التدرج المركب — Compound Gradation</p><p class="text-[10px] text-muted-foreground font-mono mb-3" data-sub>'+CC.fmt(blend[0],2)+'% Coarse 3/4" + '+CC.fmt(blend[1],2)+'% Coarse 3/8" + '+CC.fmt(blend[2],2)+'% Fine</p><div class="recharts-responsive-container" style="width:100%;height:220px"><div class="recharts-wrapper" style="position:relative;width:100%;height:100%;max-height:220px;max-width:699px">'+chartSvg(UNION,series,220)+legend([['3/4"','#f59e0b'],['3/8"','#60a5fa'],['Sand','#34d399'],['Blended','var(--primary-color,#d4a017)']])+'</div></div>';
}
window.CC_c136Custom=function(){return type>=4?TYPES[type].en:null};window.CC_c136Name=function(){return TYPES[type].en};
function setActive(){
 var sb=specRow.querySelectorAll('button');[].forEach.call(sb,function(b,i){b.className='text-xs px-3 py-1.5 rounded-lg border font-medium transition-all '+(i===spec?'bg-primary text-primary-foreground border-primary':'bg-muted/30 text-muted-foreground border-border hover:border-primary/40');});
 var tb=tabs.querySelectorAll('button');[].forEach.call(tb,function(b,i){if(b.hasAttribute('data-ct')){var k=+b.getAttribute('data-ct');b.className='px-4 py-2 rounded-t-lg text-xs font-bold transition-all '+(k===type?'bg-primary text-primary-foreground':'bg-muted/30 text-muted-foreground hover:bg-muted/60');return;}if(b.hasAttribute('data-addct')||b.title){return;}if(i>3)return;b.className='px-4 py-2 rounded-t-lg text-xs font-bold transition-all '+(i===type?'bg-primary text-primary-foreground':'bg-muted/30 text-muted-foreground hover:bg-muted/60');});
 var pb=tabs.querySelector('button[title]');if(pb){pb.lastChild.nodeValue='طباعة '+TYPES[type].pr;}
}
function clear(){gen.forEach(function(n){n.remove()});gen=[];}
function put(html){var w=document.createElement('div');w.innerHTML=html;while(w.firstChild){var n=w.firstChild;root.insertBefore(n,kids[4]||root.children[2]&&null);gen.push(n);}}
/* insertion point: right after the tabs */
function insertAfterTabs(html){var w=document.createElement('div');w.innerHTML=html;var ref=tabs.nextSibling;var out=[];while(w.firstChild){var n=w.firstChild;root.insertBefore(n,ref);out.push(n);}gen=gen.concat(out);}
function render(){
 clear();
 [].forEach.call(root.children,function(c){if(gen.indexOf(c)<0&&c!==specRow&&c!==tabs)c.parentNode&&c.setAttribute('data-orig','1');});
 var orig=[].slice.call(root.children).filter(function(c){return c!==specRow&&c!==tabs&&c!==panel;});orig.forEach(function(c){c.style.display='none'});
 setActive();
 if(type===3){insertAfterTabs(compoundHtml());wireCompound();return;}
 var res=calc(type);
 insertAfterTabs(weightsHtml(type)+tableHtml(type,res)+curveCard(type,res));
 wireTable();
}
function saveSt(){try{var cu=[];for(var k=0;k<customCount;k++){var ti=4+k;cu.push({name:TYPES[ti].en,names:NAMES[ti],data:data[ti],edits:edits[ti]});}var fr=calc(2);CCk.s('cc-c136',JSON.stringify({std:[0,1,2].map(function(i){return data[i]}),blend:blend,custom:cu,fm:fr.hasData?CC.fmt(fr.fm,2):null,at:Date.now()}))}catch(e){}}
function patch(){
 var res=calc(type);saveSt();
 var tb=root.querySelector('table');if(!tb)return;
 [].forEach.call(tb.querySelectorAll('tbody tr'),function(tr,i){var r=res.rows[i];
  var fail=r.min!=null&&!r.ok;
  tr.className='border-b border-border transition-colors '+(fail?'bg-destructive/5':'hover:bg-muted/20');
  tr.querySelector('[data-c=ret]').textContent=r.ret==null?'—':CC.fmt(r.ret,2);
  tr.querySelector('[data-c=cp]').textContent=pct(r.cp,r.name,false);
  var p=tr.querySelector('[data-c=pass]');p.textContent=pct(r.pass,r.name,true);p.className='py-2 px-2 text-center font-mono font-bold border-l border-border '+(fail?'text-destructive':'text-foreground');
  var rm=tr.querySelector('[data-c=rem]');if(r.min!=null){rm.textContent=(!isFinite(CC.num(r.min))&&!isFinite(CC.num(r.max)))?'-':(fail?'✗ Fail':'✓ O.K.');rm.className='py-2 px-2 text-center font-bold text-xs '+(fail?'text-destructive':'text-emerald-400');}
 });
 root.querySelector('[data-badge]').innerHTML=badgeHtml(res);
 root.querySelector('[data-fm]').innerHTML=fmHtml(res);
 root.querySelector('[data-t1]').textContent='gm '+CC.fmt(res.total,2);root.querySelector('[data-t2]').textContent='gm '+CC.fmt(sumRet(res),2);
 root.querySelector('[data-chips]').innerHTML=chipsHtml(type);
 var cv=root.querySelector('[data-curve]');var names=res.rows.slice(0,NAMES[type].length).map(function(r){return r.name});
 var series=limSeries(res,names);
 cv.querySelector('.recharts-wrapper').innerHTML=chartSvg(names,series,200);
}
function wireTable(){
 root.querySelectorAll('tbody tr').forEach(function(tr,i){[].forEach.call(tr.querySelectorAll('input'),function(inp){inp.addEventListener('input',function(){var k=inp.getAttribute('data-k');if(k==='cum')data[type].cum[i]=inp.value;else if(edits[type]&&edits[type][k])edits[type][k][i]=inp.value;patch();});});});
 root.querySelectorAll('[data-w]').forEach(function(inp){inp.addEventListener('input',function(){data[type][inp.getAttribute('data-w')]=inp.value;saveSt();root.querySelector('[data-chips]').innerHTML=chipsHtml(type);});});
}
function wireCompound(){
 function upd(k,v){blend[k]=isFinite(v)?v:0;saveSt();var tot=blendTotal();var ok=Math.abs(tot-100)<1e-9;var t=root.querySelector('[data-tot]');t.textContent='Total = '+CC.fmt(tot,2)+'% '+(ok?'':'⚠ يجب = 100%');t.className='text-xs font-mono font-bold '+(ok?'text-emerald-400':'text-destructive');root.querySelector('[data-curve]').innerHTML=compCurve();}
 root.querySelectorAll('[data-b]').forEach(function(inp){inp.addEventListener('input',function(){var k=+inp.getAttribute('data-b');var v=CC.num(inp.value);root.querySelector('[data-r="'+k+'"]').value=isFinite(v)?v:0;upd(k,v);});});
 root.querySelectorAll('[data-r]').forEach(function(inp){inp.addEventListener('input',function(){var k=+inp.getAttribute('data-r');root.querySelector('[data-b="'+k+'"]').value=inp.value;upd(k,+inp.value);});});
}

/* user-defined coarse sizes: name, sieves and limits are all entered by the user (no preset limits) */

function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var addBtn=document.createElement('button');addBtn.type='button';addBtn.setAttribute('data-addct','1');addBtn.className='px-3 py-2 rounded-t-lg text-xs font-bold border border-dashed border-primary/40 text-primary cc-noprint';addBtn.innerHTML='+ مقاس خشن آخر<span class="block text-[9px] font-normal opacity-70">Add coarse size (user limits)</span>';
tabs.insertBefore(addBtn,tabs.querySelector('button[title]')||null);
panel=document.createElement('div');panel.className='glass-card p-3 mb-3 cc-noprint';panel.style.display='none';panel.setAttribute('data-cc-skip','1');
panel.innerHTML='<div class="text-[10px] text-muted-foreground mb-2">مقاس جديد: اكتب اسمه واختر المناخل. حدود Min/Max تدخلها بنفسك في الجدول (لا توجد حدود جاهزة، وتظهر في التقرير بعلامة «مُدخل من المستخدم»). <span class="font-mono">User-defined size: limits are entered by the user, not preset.</span></div><div class="flex flex-wrap items-end gap-3"><label class="text-[10px] text-muted-foreground">اسم المقاس<br><input data-cc-skip="1" data-cn="name" type="text" dir="auto" class="input-engineering text-xs text-center w-40" placeholder="مثال: خشن 1&quot;"></label><div class="text-[10px] text-muted-foreground">المناخل<br><span class="flex flex-wrap gap-2" data-cn="sv">'+UNION.map(function(u){return '<label class="inline-flex items-center gap-1 font-mono text-xs"><input data-cc-skip="1" type="checkbox" value="'+u+'"'+(['1"','3/4"','1/2"','3/8"','#4','#8'].indexOf(u)>=0?' checked':'')+'>'+u+'</label>'}).join('')+'</span></div><button type="button" data-cn="ok" class="px-3 py-2 rounded-lg border border-primary/40 text-primary text-xs font-bold">إنشاء</button><button type="button" data-cn="cancel" class="px-3 py-2 rounded-lg border border-border text-xs">إلغاء</button></div>';
root.insertBefore(panel,tabs.nextSibling);
addBtn.addEventListener('click',function(){panel.style.display=panel.style.display==='none'?'':'none'});
panel.querySelector('[data-cn=cancel]').addEventListener('click',function(){panel.style.display='none'});
function addCustom(nm,names){var ti=4+customCount++;TYPES[ti]={ar:nm,en:nm,pr:nm};NAMES[ti]=names;data[ti]={cum:[],orig:'',dry:'',wash:''};edits[ti]={min:{},max:{}};
 var b=document.createElement('button');b.type='button';b.setAttribute('data-ct',ti);b.innerHTML=esc(nm)+'<span class="block text-[9px] font-normal opacity-70">User-defined</span>';
 b.addEventListener('click',function(){type=ti;render();});tabs.insertBefore(b,addBtn);
 type=ti;saveSt();render();}
panel.querySelector('[data-cn=ok]').addEventListener('click',function(){var nm=panel.querySelector('[data-cn=name]').value.trim();var sv=[].filter.call(panel.querySelectorAll('[data-cn=sv] input'),function(c){return c.checked}).map(function(c){return c.value});
 if(!nm||!sv.length)return;for(var q=0;q<customCount;q++){if(TYPES[4+q].en===nm&&NAMES[4+q].join(',')===sv.slice().sort(function(a,b){return SIZE[b]-SIZE[a]}).join(','))return;}sv.sort(function(a,b){return SIZE[b]-SIZE[a]});addCustom(nm,sv);panel.querySelector('[data-cn=name]').value='';panel.style.display='none';});
/* spec and type buttons */
specRow.querySelectorAll('button').forEach(function(b,i){b.addEventListener('click',function(){spec=i;edits.forEach(function(e,ti){if(ti>=4)return;e.min={};e.max={};});render();});});
[].forEach.call(tabs.querySelectorAll('button'),function(b,i){if(b.title||b.hasAttribute('data-ct')||b.hasAttribute('data-addct'))return;b.addEventListener('click',function(){type=i;render();});});
var pbtn=tabs.querySelector('button[title]');if(pbtn)pbtn.addEventListener('click',function(){window.CC_report()});
try{var sv=JSON.parse(CCk.g('cc-c136')||'null');if(sv){(sv.std||[]).forEach(function(d,i){if(d&&i<3)data[i]=Object.assign({cum:[],orig:'',dry:'',wash:''},d)});if(sv.blend&&sv.blend.length===3)blend=sv.blend;(sv.custom||[]).forEach(function(c){addCustom(c.name,c.names);var ti=3+customCount;data[ti]=c.data?Object.assign({cum:[],orig:'',dry:'',wash:''},c.data):data[ti];edits[ti]=c.edits||edits[ti];});saveSt();type=0;}}catch(e){}
render();
})();
