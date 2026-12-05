/* Statistics and acceptance tab. Sources: ACI 214R-11 (4-1..4-4, Table 5.1), ACI 301M-20 1.7.6.1 and 318-19 26.12.3.1 (acceptance), 301M-20 (f'cr without data).
   Items marked [unverified] were not re-read from the page image: the 1.34 / 2.33 factors of the f'cr equations. */
(function(){
var S=window.CCSTAT_ACI,root=document.getElementById('s-root-aci');if(!root||!S)return;
function f(x,n){return isFinite(x)?x.toFixed(n==null?1:n):'—';}
root.innerHTML='<div class="glass-card p-4 mb-4"><h2 class="text-base font-bold mb-1">الإحصاء وقبول المقاومة <span class="font-mono text-xs text-muted-foreground">Statistics and Strength Acceptance</span></h2><p class="text-[10px] text-muted-foreground mb-3 font-mono">ACI 214R-11 · ACI 301M-20 1.7.6.1 · ACI 318-19 26.12.3.1</p>'+
'<div class="grid grid-cols-2 gap-3 mb-3"><div class="space-y-1"><label class="text-[10px] text-muted-foreground">المقاومة المحددة f\'c (MPa)<br><span class="font-mono">Specified f\'c</span></label><input id="as-fc" type="text" inputmode="decimal" dir="ltr" class="input-engineering w-full text-xs text-center" value="30"></div>'+
'<div class="space-y-1"><label class="text-[10px] text-muted-foreground">أقل عدد اختبارات للحساب<br><span class="font-mono">Tests needed</span></label><div class="text-xs font-mono pt-2" id="as-need">—</div></div></div>'+
'<label class="text-[10px] text-muted-foreground">نتائج الاختبارات بالترتيب الزمني (MPa)، كل نتيجة = متوسط اسطوانتين أو أكثر، تُفصل بمسافة أو فاصلة أو سطر جديد<br><span class="font-mono">Strength test results in order (each = average of the cylinders)</span></label>'+
'<div class="flex gap-2 items-center mb-2 flex-wrap"><button id="as-imp" type="button" class="px-3 py-1.5 rounded-lg text-xs font-bold bg-primary/10 border border-primary/30 text-primary">استيراد نتائج 28 يوم من اختبار الانضغاط (C39)</button><span id="as-impmsg" class="text-[10px] text-muted-foreground"></span></div>'+
'<textarea id="as-data" dir="ltr" rows="4" class="input-engineering w-full text-xs mt-1" placeholder="31.2 33.5 29.8 34.1 ..."></textarea></div>'+
'<div class="glass-card p-4 mb-4"><div class="grid grid-cols-2 gap-3"><div class="space-y-1"><label class="text-[10px] text-muted-foreground">نوع التشغيل (جداول 4.3 / 4.4)<br><span class="font-mono">Class of operation</span></label><select id="as-op" class="input-engineering w-full text-xs text-center"><option value="gen">General construction testing / Field control</option><option value="lab">Laboratory trial batches</option></select></div></div>'+
'<label class="text-[10px] text-muted-foreground mt-3 block">الاسطوانات الفردية: كل سطر = اختبار واحد (صبة واحدة)، المقاومات الفردية مفصولة بمسافة<br><span class="font-mono">Individual cylinders, one test per line (for within-batch variation, 214R 4.3.1)</span></label><textarea id="as-spec" dir="ltr" rows="3" class="input-engineering w-full text-xs mt-1" placeholder="31.0 32.4"></textarea></div>'+
'<div id="as-out"></div>';
function parse(){return (document.getElementById('as-data').value.match(/[0-9]+(?:[.,][0-9]+)?/g)||[]).map(function(x){return parseFloat(x.replace(',','.'))}).filter(isFinite);}
function card(t,en,v,u,cls){return '<div class="glass-card p-3 text-center"><div class="text-[10px] text-muted-foreground">'+t+'<br><span class="font-mono">'+en+'</span></div><div class="text-lg font-bold font-mono '+(cls||'')+'">'+v+'</div><div class="text-[10px] text-muted-foreground font-mono">'+(u||'')+'</div></div>';}
function render(){
 var fc=parseFloat(document.getElementById('as-fc').value.replace(',','.')),a=parse(),n=a.length,h='';
 if(!(fc>0)){document.getElementById('as-out').innerHTML='<div class="glass-card p-3 text-xs text-destructive">أدخل f\'c صحيح</div>';return;}
 var m=n?S.mean(a):NaN,sd=n>1?S.sd(a):NaN,cv=n>1?S.cov(a):NaN;
 h+='<div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">'+card('عدد النتائج','n',n,'')+card('المتوسط','Mean',f(m,1),'MPa')+card('الانحراف المعياري','s',f(sd,2),'MPa (4-2, n-1)')+card('معامل الاختلاف','V',f(cv,1),'% (4-4)')+'</div>';
 /* f'cr */
 var mf=n>=15?S.modFactor(n):null,fcrND=S.fcrNoData(fc),sAdj=(mf&&isFinite(sd))?sd*mf:NaN,fcr,note;
 if(mf&&isFinite(sAdj)){var e1=fc+1.34*sAdj,e2=(fc<=35?fc-3.5:0.9*fc)+2.33*sAdj;fcr=Math.max(e1,e2);
  note='n = '+n+': معامل التصحيح (Table 5.1) = '+mf.toFixed(2)+' ← s المعدّل = '+sAdj.toFixed(2)+' MPa. f\'cr = الأكبر من f\'c + 1.34s = '+e1.toFixed(1)+' و '+(fc<=35?'f\'c − 3.5':'0.90f\'c')+' + 2.33s = '+e2.toFixed(1)+' <span class="text-muted-foreground">[unverified: عاملا 1.34 و 2.33 من 318-19/301M-20، لم يُراجعا بصورة في هذه الجلسة]</span>';}
 else{fcr=fcrND;note=(n>=15?'n ≥ 30 مطلوب لجدول 5.1 ضمن 15–29 فقط':'n < 15: لا توجد بيانات كافية')+' ← f\'cr بدون بيانات حسب 301M-20: '+(fc<21?'f\'c + 7':fc<=35?'f\'c + 8.3':'1.1 f\'c + 5')+' = '+fcr.toFixed(1)+' MPa';}
 h+='<div class="glass-card p-4 mb-4"><div class="text-xs font-bold mb-1">المقاومة المتوسطة المطلوبة f\'cr <span class="font-mono text-muted-foreground">Required average strength</span></div><div class="text-2xl font-bold font-mono text-primary">'+fcr.toFixed(1)+' <span class="text-xs">MPa</span></div><div class="text-[11px] mt-2 leading-5">'+note+'</div></div>';
 /* acceptance */
 if(n>=3){var r=S.accept(fc,a),lim=r.minIndividual;
  h+='<div class="glass-card p-4 mb-4"><div class="text-xs font-bold mb-1">فحص القبول <span class="font-mono text-muted-foreground">Acceptance (301M-20 1.7.6.1 / 318-19 26.12.3.1)</span></div>'+
  '<div class="text-[11px] mb-2">الشرطان: (1) متوسط كل 3 نتائج متتالية ≥ f\'c = '+fc+' MPa. (2) لا نتيجة أقل من '+(fc<=35?'f\'c − 3.5':'0.90 f\'c')+' = '+lim.toFixed(1)+' MPa.</div>'+
  '<div class="overflow-x-auto"><table class="w-full text-xs border-collapse"><thead><tr class="bg-muted/50"><th class="py-1 px-2 border border-border">#</th><th class="py-1 px-2 border border-border">النتيجة MPa</th><th class="py-1 px-2 border border-border">متوسط 3 متتالية</th><th class="py-1 px-2 border border-border">الشرط 1</th><th class="py-1 px-2 border border-border">الشرط 2</th></tr></thead><tbody>';
  a.forEach(function(v,i){var av=i>=2?S.mean(a.slice(i-2,i+1)):NaN,b1=i>=2?av>=fc:null,b2=v>=lim;
   h+='<tr><td class="py-1 px-2 border border-border text-center font-mono">'+(i+1)+'</td><td class="py-1 px-2 border border-border text-center font-mono">'+v.toFixed(1)+'</td><td class="py-1 px-2 border border-border text-center font-mono">'+(i>=2?av.toFixed(1):'—')+'</td><td class="py-1 px-2 border border-border text-center '+(b1===false?'text-destructive':'text-emerald-500')+'">'+(b1===null?'—':b1?'✓':'✗')+'</td><td class="py-1 px-2 border border-border text-center '+(b2?'text-emerald-500':'text-destructive')+'">'+(b2?'✓':'✗')+'</td></tr>';});
  h+='</tbody></table></div><div class="mt-3 text-sm font-bold '+(r.ok?'text-emerald-500':'text-destructive')+'">'+(r.ok?'✓ مطابقة للقبول':'✗ غير مطابقة للقبول')+'</div></div>';}
 else h+='<div class="glass-card p-3 text-xs text-muted-foreground mb-4">فحص القبول يحتاج 3 نتائج على الأقل.</div>';

 /* within-batch variation: 214R-11 4.2.3.2, 4.3.1, Eq. (4-5), (4-6), Table 4.1 */
 var D2={2:1.128,3:1.693,4:2.059},lines=document.getElementById('as-spec').value.split(/\n/).map(function(l){return (l.match(/[0-9]+(?:[.,][0-9]+)?/g)||[]).map(function(x){return parseFloat(x.replace(',','.'))})}).filter(function(a){return a.length>=2});
 var op=document.getElementById('as-op').value,CL=['Excellent','Very good','Good','Fair','Poor'];
 function cls(x,lim){for(var i=0;i<lim.length;i++)if(x<lim[i])return CL[i];return CL[4];}
 h+='<div class="glass-card p-4 mb-4"><div class="text-xs font-bold mb-1">التباين داخل الدفعة <span class="font-mono text-muted-foreground">Within-batch variation (214R-11 4.3.1, Eq. 4-5, 4-6)</span></div>';
 if(!lines.length)h+='<div class="text-[11px] text-muted-foreground">أدخل الاسطوانات الفردية لكل اختبار (سطر لكل اختبار) أو استورد من C39.</div>';
 else{var bad=lines.filter(function(a){return !D2[a.length]}),ok=lines.filter(function(a){return D2[a.length]});
  if(!ok.length)h+='<div class="text-[11px] text-destructive">Table 4.1 تغطي 2 أو 3 أو 4 اسطوانات فقط.</div>';
  else{var Rs=ok.map(function(a){return Math.max.apply(null,a)-Math.min.apply(null,a)}),Rb=S.mean(Rs),d2=ok.reduce(function(x,a){return x+D2[a.length]},0)/ok.length,s1=Rb/d2,Xb=S.mean(ok.map(S.mean)),V1=s1/Xb*100;
   var lim=op==='lab'?[2,3,4,5]:[3,4,5,6];
   h+='<div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-2">'+card('عدد الاختبارات','tests',ok.length,ok.length<10?'أقل من 10 (4.3.1 يطلب 10 على الأقل)':'')+card('متوسط المدى','R-bar',f(Rb,2),'MPa')+card('d2 (Table 4.1)','d2',f(d2,3),'weighted by tests')+card('s1 = R-bar / d2','Eq. 4-5',f(s1,2),'MPa')+'</div>'+
   '<div class="grid grid-cols-2 gap-3 mb-2">'+card('V1 = s1 / X-bar × 100','Eq. 4-6',f(V1,1),'%')+card('التصنيف (4.3 / 4.4)','Classification',cls(V1,lim),op==='lab'?'Laboratory trial batches':'Field control testing')+'</div>';
   h+='<div class="overflow-x-auto"><table class="w-full text-xs border-collapse"><thead><tr class="bg-muted/50"><th class="py-1 px-2 border border-border">#</th><th class="py-1 px-2 border border-border">n</th><th class="py-1 px-2 border border-border">Max</th><th class="py-1 px-2 border border-border">Min</th><th class="py-1 px-2 border border-border">R</th></tr></thead><tbody>'+ok.map(function(a,i){return '<tr><td class="py-1 px-2 border border-border text-center font-mono">'+(i+1)+'</td><td class="py-1 px-2 border border-border text-center font-mono">'+a.length+'</td><td class="py-1 px-2 border border-border text-center font-mono">'+Math.max.apply(null,a).toFixed(1)+'</td><td class="py-1 px-2 border border-border text-center font-mono">'+Math.min.apply(null,a).toFixed(1)+'</td><td class="py-1 px-2 border border-border text-center font-mono">'+Rs[i].toFixed(1)+'</td></tr>'}).join('')+'</tbody></table></div>';
   if(bad.length)h+='<div class="text-[11px] text-destructive mt-1">'+bad.length+' سطر بعدد اسطوانات غير 2 أو 3 أو 4 تم استبعاده (Table 4.1).</div>';}}
 h+='</div>';
 /* overall control classification, Tables 4.3 and 4.4 (printed p. 7) */
 if(n>=2){var ov;
  if(fc<=35){var L=op==='lab'?[1.4,1.7,2.1,2.4]:[2.8,3.4,4.1,4.8];ov=['Standard deviation s = '+sd.toFixed(2)+' MPa (Table 4.3, f\'c ≤ 35 MPa)',cls(sd,L)];}
  else{var L2=op==='lab'?[3.5,4.5,5,7]:[7,9,11,14];ov=['Coefficient of variation V = '+cv.toFixed(1)+'% (Table 4.4, f\'c ≥ 35 MPa)',cls(cv,L2)];}
  h+='<div class="glass-card p-4 mb-4"><div class="text-xs font-bold mb-1">تصنيف التحكم الكلي <span class="font-mono text-muted-foreground">Overall control (Tables 4.3 / 4.4)</span></div><div class="text-[11px]">'+ov[0]+'</div><div class="text-lg font-bold font-mono text-primary">'+ov[1]+'</div><div class="text-[10px] text-muted-foreground">عند f\'c = 35 بالظبط استُخدم جدول 4.3. الحدود بين الفئات تُقرأ: أقل من الحد الأعلى للفئة.</div></div>';}
 h+='<div class="text-[10px] text-muted-foreground leading-5">لم تُنفَّذ بعد: جدول 4.2 ومقارنة متوسطين. المقاومات مقرّبة للعرض فقط.</div>';
 document.getElementById('as-out').innerHTML=h;
 document.getElementById('as-need').textContent=(n>=30?'≥ 30 ✓':n>=15?'15–29 (معامل '+S.modFactor(n).toFixed(2)+')':'< 15 (بدون بيانات)');
}

/* import: C39 page stores {rows, sets} in localStorage key cc-c39 on this browser. sets = 28-day specimens grouped by test date; each set = average of its specimens (ACI 214R: one test = average of the cylinders cast from one sample). Corrected strength (C39 9.2) is used. */
document.getElementById('as-imp').addEventListener('click',function(){
 var m=document.getElementById('as-impmsg'),d;try{d=JSON.parse(CCk.g('cc-c39')||'null')}catch(e){d=null}
 if(!d||!d.sets||!d.sets.length){m.textContent='لا توجد نتائج 28 يوم محفوظة من صفحة C39 على هذا المتصفح. أدخلها هناك أولاً أو اكتبها يدوياً.';return;}
 var v=d.sets.map(function(s){return s.avg}).filter(isFinite).map(function(x){return x.toFixed(1)});
 var nd=d.sets.filter(function(s){return !s.pour}).length;
 document.getElementById('as-data').value=v.join(' ');
 document.getElementById('as-spec').value=d.sets.filter(function(s){return s.vals&&s.vals.length>=2}).map(function(s){return s.vals.map(function(x){return x.toFixed(1)}).join(' ')}).join('\n');
 m.textContent='تم استيراد '+v.length+' اختبار (كل صبة = اختبار، متوسط اسطواناتها، عمر 28 يوم) من C39، آخر تحديث '+new Date(d.at).toLocaleString('en-GB')+'.'+(nd?' تنبيه: '+nd+' مجموعة بدون رقم صبة، تم تجميعها حسب تاريخ الاختبار.':'');render();});
['as-fc','as-data','as-spec','as-op'].forEach(function(id){document.getElementById(id).addEventListener('input',render);document.getElementById(id).addEventListener('change',render);});
render();
})();
