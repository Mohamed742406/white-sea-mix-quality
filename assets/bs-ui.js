window.SCN={pfa:'pfa (fly ash)',ggbs:'ggbs',sf:'silica fume',mk:'metakaolin',np:'natural pozzolan',rha:'rice husk ash',lime:'limestone powder'};
window.ENX=function(t){t=String(t);var NM={'سيليكا فيوم':'Silica fume','ميتاكاولين':'Metakaolin','بوزولان طبيعي':'Natural pozzolan','رماد قشر الأرز':'Rice husk ash','مسحوق جيري':'Limestone powder'};var m;
 var L=[[/^الماء −(\S+) kg\/m³ \(Table 9 Part B\)/,function(m){return 'Free water -'+m[1]+' kg/m3 (BRE Table 9 Part B)'}],
 [/^W\/\(C\+0\.30F\) = ([\d.]+) \(Fig 4 [^،]*، Table 10 = (\d+),/,function(m){return 'W/(C+0.30F) = '+m[1]+' (Fig 4 approximate; Table 10 = '+m[2]+' N/mm2; BRE 9.2.2, 9.3.1)'}],
 [/^الماء −5 kg\/m³/,function(){return 'Free water -5 kg/m3 (BRE 10.2.1, approximate)'}],
 [/^إضافة كيميائية: الماء −(\S+)%/,function(m){return 'Chemical admixture: water -'+m[1]+' % (entered by user)'}],
 [/^نسبة ggbs (\S+)%/,function(m){return 'ggbs proportion '+m[1]+' % is outside the usual 30-50 % (BRE 10.2); above 40 % extra binder is needed (BRE 10.3).'}],
 [/^(.+?): لا توجد قاعدة حساب في BRE/,function(m){var x=NM[m[1]]||'Addition';var r=String(t);var tail=/ACI 7\.3\.4/.test(r)?' ACI 211.1-22 7.3.4: typically 5 to 15 %.':/ACI 7\.4/.test(r)?' ACI 211.1-22 7.4: typically 10 to 20 %.':/Table 7\.2/.test(r)?' ACI 211.1-22 Table 7.2 lists it as an SCM, with no proportion.':/Table A\.6/.test(r)?' BS 8500-1 Table A.6: 6 to 20 % in IIA.':'';return x+': no calculation rule in BRE. Replaced 1:1 by mass; water change entered by user (no reference).'+tail}],
 [/^نسبة (\S+)% خارج (\d+)–(\d+)% \((.+)\)/,function(m){return 'Proportion '+m[1]+' % is outside '+m[2]+'-'+m[3]+' % ('+m[4]+')'}],
 [/^بدون إضافة معدنية/,function(){return 'No mineral addition.'}],
 [/^محبس الهواء/,function(){return 'Air-entraining admixture: BRE gives no correction for air content, so no effect on volumes is calculated.'}],
 [/^هذا النوع/,function(){return 'For this type no source gives a water effect; any change is entered by the user.'}],
 [/^لم تدخل نسبة تخفيض/,function(){return 'No water reduction entered for the chemical admixture: no effect on water (no value in BRE).'}],
 [/^محتوى المادة الرابطة المحسوب أقل من الحد الأدنى (\S+):/,function(m){return 'Calculated binder content is below the minimum '+m[1]+': minimum used (3.4).'}],
 [/^⚠ المادة الرابطة (\S+) تتجاوز الحد الأقصى (\S+)\./,function(m){return 'Warning: binder '+m[1]+' exceeds the maximum '+m[2]+'.'}]];
 for(var i=0;i<L.length;i++){if((m=L[i][0].exec(t)))return L[i][1](m)}
 return /[\u0600-\u06FF]/.test(t)?'':t};
window.CHN={wra:'WRA Type A',b:'Type B retarder',c:'Type C accelerator',d:'Type D water-reducing + retarding',e:'Type E water-reducing + accelerating',hr:'HRWRA Type F',g:'Type G HRWRA + retarding',aea:'air-entraining (ASTM C260)',sra:'shrinkage-reducing',ci:'corrosion inhibitor',wp:'permeability-reducing'};
/* BS mix design tab. Part 1 durability limits (BS 8500-1:2015+A2:2019). Part 2 proportioning (BRE "Design of normal concrete mixes", DOE method). Figs 4/5/6 digitised: APPROXIMATE. */
(function(){
var C=window.CCBSC,root=document.getElementById('s-root');if(!root||!C)return;
var KEY='cc-bs',st={};try{st=JSON.parse(CCk.g(KEY)||'{}')||{}}catch(e){}
function g(id,d){return st[id]!=null?st[id]:'';}
function sel(id,opts,d){var v=g(id,d);opts=[['','— اختر —']].concat(opts.map(function(o){return Array.isArray(o)?o:[o,o]}));return '<select id="'+id+'" class="input-engineering w-full text-xs text-center">'+opts.map(function(o){var val=Array.isArray(o)?o[0]:o,lab=Array.isArray(o)?o[1]:o;return '<option value="'+val+'"'+(String(val)===String(v)?' selected':'')+'>'+lab+'</option>'}).join('')+'</select>';}
function inp(id,d,ph){return '<input id="'+id+'" type="text" inputmode="decimal" dir="ltr" class="input-engineering w-full text-xs text-center" value="'+g(id,d)+'" placeholder="'+(ph||'')+'">';}
function fld(t,en,h){return '<div class="space-y-1"><label class="text-[10px] text-muted-foreground">'+t+'<br><span class="font-mono">'+en+'</span></label>'+h+'</div>';}
window.BSTB=function(A,v,lang){var rows=[['Portland cement',A.q.pc],['Mineral addition',A.q.sc],['Free water',A.q.w],['Fine aggregate (SSD)',A.q.f],['Coarse aggregate (SSD)',A.q.k]].map(function(r){return [r[0],r[1],(r[1]*v).toFixed(2)]});if(A.chem&&isFinite(A.cd)){var ml=A.cd*(A.q.pc+A.q.sc)/100;rows.push(['Chemical admixture (ml, supplier dosage)',ml.toFixed(0),(ml*v).toFixed(0)])}return rows};
function num(id){var v=parseFloat(String(document.getElementById(id).value).replace(',','.'));return isFinite(v)?v:NaN;}
function f(x,n){return isFinite(x)?x.toFixed(n==null?1:n):'—';}
function card(t,en,v,u,cls){return '<div class="glass-card p-3 text-center"><div class="text-[10px] text-muted-foreground">'+t+'<br><span class="font-mono">'+en+'</span></div><div class="text-lg font-bold font-mono '+(cls||'')+'">'+v+'</div><div class="text-[10px] text-muted-foreground font-mono">'+(u||'')+'</div></div>';}
var CL=['X0','XC1','XC2','XC3/4','XD1','XD2','XD3','XS1','XS2','XS3'];
var DESC={X0:'No risk of corrosion or attack',XC1:'Dry or permanently wet',XC2:'Wet, rarely dry','XC3/4':'Moderate humidity or cyclic wet and dry',XD1:'Moderate humidity (chlorides other than sea water)',XD2:'Wet, rarely dry (chlorides other than sea water)',XD3:'Cyclic wet and dry (chlorides other than sea water)',XS1:'Exposed to airborne salt, not in direct contact with sea water',XS2:'Permanently submerged (sea water)',XS3:'Tidal, splash and spray zones (sea water)'};
var NOTES={'A.4':{F:'If the concrete is specified as air entrained per the XF2 or XF4 recommendations in Table A.9, the minimum strength class for chloride corrosion may be reduced to C28/35.',G:'In some parts of the UK it is not possible to produce a practical concrete with a maximum w/c ratio of 0.35.',H:'For IVB-P, IVB-Q and IVB-V increase the strength class to C28/35.'},'A.5':{F:'If the concrete is specified as air entrained per the XF2 or XF4 recommendations in Table A.9, the minimum strength class for chloride corrosion may be reduced to C28/35.',G:'In some parts of the UK it is not possible to produce a practical concrete with a maximum w/c ratio of 0.35.',H:'For pre-cast, pre-tensioned concrete only.'}};
var covOpts=function(life,exp,grp){return C.covers(life,exp,grp);};
var BADCELL='A.5|XS1|IIIB|40';
root.innerHTML=
'<div class="glass-card p-4 mb-4"><h2 class="text-base font-bold mb-1">تصميم الخلطة BS <span class="font-mono text-xs text-muted-foreground">BS Mix Design</span></h2><p class="text-[10px] text-muted-foreground mb-2 font-mono">BS 8500-1:2015+A2:2019 (Tables A.1, A.4, A.5, A.7, A.9) · BRE Design of normal concrete mixes (DOE) Tables 2, 3 and Figs 3, 4, 5, 6</p>'+
'<p class="text-[11px] leading-5">الجزء 1 يعطي حدود المتانة (أقل فئة مقاومة، أقصى w/c، أقل محتوى أسمنت). الجزء 2 يحسب نسب الخلطة بطريقة BRE/DOE ويأخذ هذه الحدود. رسومات BRE (Fig 4 و5 و6) مرقّمة من صور الصفحات، والقيم المقروءة منها <b>تقريبية</b>.</p></div>'+
'<div class="glass-card p-4 mb-4"><button id="b-ex" type="button" class="px-3 py-1.5 rounded-lg text-xs font-bold bg-primary/10 border border-primary/30 text-primary">مثال تجريبي (مثال BRE رقم 1)</button> <button id="b-clr" type="button" class="px-3 py-1.5 rounded-lg text-xs font-bold border border-border text-muted-foreground">مسح المدخلات</button><div class="text-[10px] text-muted-foreground mt-2">المثال: f = 30، عيوب 2.5%، s = 8، أسمنت 42.5، ركام غير مكسور، هبوط 10-30، مقاس 20 مم، 70% مار من 600 µm. جزء المتانة: XC3/4، 50 سنة، غطاء 40 مم. النتيجة في الكتاب: w/c 0.47، ماء 160، أسمنت 340.</div></div>'+
'<div class="glass-card p-4 mb-4"><div class="text-sm font-bold mb-2">1. المتانة <span class="font-mono text-xs text-muted-foreground">Durability (BS 8500-1)</span></div>'+
'<div class="grid grid-cols-2 gap-3 mb-3">'+fld('العمر التصميمي','Intended working life',sel('b-life',[[50,'50 years (Table A.4)'],[100,'100 years (Table A.5)']],50))+
fld('أقصى مقاس ركام (mm)','Maximum aggregate size (Table A.7)',sel('b-size',[[10,'10'],[14,'14'],[20,'20'],[40,'≥ 40 (40)']],20))+
fld('فئات التعرض (يمكن أكثر من فئة)','Exposure classes (tick all that apply)','<div id="b-cls" class="flex flex-wrap gap-2 text-[11px] pt-1" dir="ltr">'+CL.map(function(c){var on=(st['b-cls']||[]).indexOf(c)>=0;return '<label class="flex items-center gap-1 px-2 py-1 border border-border rounded"><input type="checkbox" data-cls="'+c+'"'+(on?' checked':'')+'>'+c+'</label>'}).join('')+'</div>')+
fld('الغطاء الاسمي c + Δc (mm)','Nominal cover (minimum cover + allowance Δc)',sel('b-cov',[15,20,25,30,35,40,45,50,55,60,65,70,75,80],g('b-cov',40)))+'</div>'+
'<div id="b-cem"></div>'+
'<div class="grid grid-cols-2 gap-3 mb-3">'+fld('التجمد والذوبان (XF)','Freeze-thaw (Table A.9)',sel('b-xf',[['','none'],['XF1','XF1'],['XF2','XF2'],['XF3','XF3'],['XF4','XF4']],''))+fld('خرسانة بهواء مُحبَس','Air-entrained',sel('b-air',[['n','No'],['y','Yes']],'n'))+'</div>'+
'<div id="b-out"></div></div>'+
'<div class="glass-card p-4 mb-4"><div class="text-sm font-bold mb-2">2. نسب الخلطة <span class="font-mono text-xs text-muted-foreground">Proportioning, BRE/DOE method</span></div>'+
'<div class="grid grid-cols-2 gap-3 mb-3">'+
fld('المقاومة المميزة (N/mm²)','Characteristic strength (BRE: cube basis)',inp('d-fc','30'))+
fld('العمر (يوم)','Age (days)',sel('d-age',[3,7,28,91],28))+
fld('نسبة العيوب %','Proportion defective (k)',sel('d-def',[[10,'10% (k = 1.28)'],[5,'5% (k = 1.64)'],[2.5,'2.5% (k = 1.96)'],[1,'1% (k = 2.33)']],5))+
fld('الانحراف المعياري (N/mm²)، فارغ = من Fig 3','Standard deviation (blank = Fig 3)',inp('d-sd','',''))+fld('هامش محدد (N/mm²، اختياري)','Specified margin (blank = k × s)',inp('d-mg','',''))+
fld('فئة الأسمنت','Cement strength class',sel('d-cem',['42.5','52.5'],'42.5'))+
fld('نوع الركام الخشن','Coarse aggregate',sel('d-ca',[['unc','Uncrushed'],['cr','Crushed']],'unc'))+
fld('نوع الركام الناعم','Fine aggregate',sel('d-fa',[['unc','Uncrushed'],['cr','Crushed']],'unc'))+
fld('الهبوط (mm)','Slump (Vebe time)',sel('d-sl',[[0,'0-10 (Vebe > 12 s)'],[1,'10-30 (6-12 s)'],[2,'30-60 (3-6 s)'],[3,'60-180 (0-3 s)']],1))+
fld('أقصى مقاس ركام (mm)','Maximum aggregate size',sel('d-size',[10,20,40],20))+
fld('% المار من منخل 600 µm للناعم','Fine aggregate passing 600 µm (%)',inp('d-p6','70'))+
fld('الكثافة النسبية SSD (فارغ = مفترضة 2.6 / 2.7)','Relative density SSD (blank = assumed)',inp('d-rd','',''))+
fld('أقصى w/c محدد (اختياري)','Maximum w/c specified',inp('d-mwc','',''))+
fld('أقل محتوى أسمنت (kg/m³، اختياري)','Minimum cement content',inp('d-mic','',''))+
fld('أقصى محتوى أسمنت (kg/m³، اختياري)','Maximum cement content',inp('d-mac','',''))+
fld('امتصاص الناعم % / الخشن %','Absorption fine / coarse (%, optional)','<div class="flex gap-2">'+inp('d-af','','')+inp('d-ac','','')+'</div>')+
fld('حجم الخلطة التجريبية (m³)','Trial batch volume',inp('d-v','0.02'))+'</div>'+
'<div id="d-views" class="flex gap-2 mb-3 cc-noprint"><button type="button" data-bv="plain" class="px-3 py-1.5 rounded-lg text-xs font-bold border">بدون إضافات</button><button type="button" data-bv="adm" class="px-3 py-1.5 rounded-lg text-xs font-bold border">بإضافات</button><button type="button" data-bv="cmp" class="px-3 py-1.5 rounded-lg text-xs font-bold border">مقارنة</button><button type="button" id="b-vdemo" title="مثال تجريبي لهذا التبويب. أرقام توضيحية" class="px-3 py-1.5 rounded-lg text-xs font-bold border border-primary/30 text-primary" style="margin-inline-start:auto">مثال تجريبي (تجريبي)</button></div>'+
'<div id="d-admbox" class="glass-card p-3 mb-3" style="border:1px dashed rgba(120,160,255,.4);display:none"><div class="text-xs font-bold mb-1">إضافات كيميائية ومعدنية (اختياري) <span class="font-mono text-muted-foreground">Admixtures and SCM, optional second mix for comparison</span></div><div class="text-[10px] text-muted-foreground mb-2 leading-5">الخلطة الأساسية فوق لا تتغير. اختر "إضافات" لحساب خلطة ثانية بنفس المدخلات ومقارنتها جنب الأولى. القيم المأخوذة من المواصفة مكتوب جنبها المرجع، وأي قيمة غير موجودة في المواصفات تدخلها أنت.</div><div class="grid grid-cols-2 gap-3">'+
fld('تفعيل خلطة الإضافات','Compute mix with additions',sel('d-adm',[['1','إضافات (مقارنة)']],''))+
fld('إضافة معدنية','Mineral addition',sel('d-scm',[['pfa','رماد متطاير pfa (BRE 9)'],['ggbs','خبث ggbs (BRE 10)'],['sf','سيليكا فيوم (لا يوجد حساب في BRE)'],['mk','ميتاكاولين (ACI 7.3.4؛ لا حساب في BRE)'],['np','بوزولان طبيعي (ACI 7.4؛ لا حساب في BRE)'],['rha','رماد قشر أرز (ACI Table 7.2؛ لا نسبة ولا حساب)'],['lime','مسحوق جيري (BS 8500-1 Table A.6؛ لا حساب في BRE)']],''))+
fld('pfa: نسبة p من (C+F) %، قيم Table 9 Part B','pfa proportion p',sel('d-pfa',[10,20,30,40,50],''))+
fld('ggbs / سيليكا / ميتاكاولين / بوزولان / رماد أرز / جيري: نسبة الإحلال % بالكتلة (تدخلها أنت)','Replacement % by mass',inp('d-scmr','',''))+
fld('ggbs: مادة رابطة إضافية kg/m³ (BRE 10.3: 10 إلى 50 لمحتوى ggbs العالي، تدخلها أنت)','Extra binder kg/m3',inp('d-gadd','',''))+
fld('غير pfa/ggbs: تغيّر الماء % (لا يوجد مرجع، تدخله أنت، سالب = تخفيض)','Water change % (SF)',inp('d-sfw','',''))+
fld('إضافة كيميائية','Chemical admixture',sel('d-chem',[['wra','ملدن عادي Type A (ASTM C494)'],['b','مؤخر Type B'],['c','مسرّع Type C'],['d','ملدن مؤخر Type D'],['e','ملدن مسرّع Type E'],['hr','فائق التلدين Type F (HRWRA)'],['g','فائق التلدين مؤخر Type G'],['aea','محبس هواء (ASTM C260)'],['sra','مقلل انكماش'],['ci','مثبط تآكل'],['wp','مانع نفاذية']],''))+
fld('نسبة تخفيض الماء % (لا يوجد في BRE/BS، تدخلها أنت. مرجع ACI 211.1-22 Table 5.3.3.1: WRA 5، HRWRA 12؛ باقي الأنواع لا رقم لها)','Water reduction % (user)',inp('d-chemr','',''))+
fld('الجرعة ml/100kg مادة رابطة (من نشرة المورد)','Dosage (supplier data)',inp('d-chemd','',''))+
fld('سعر الأسمنت البورتلاندي / طن (للمقارنة، تدخله أنت)','Portland cement price per tonne',inp('d-pcp','',''))+fld('سعر الإضافة المعدنية / طن (تدخله أنت)','Mineral addition price per tonne',inp('d-psp','',''))+fld('سعر الإضافة الكيميائية / لتر (تدخله أنت)','Chemical admixture price per litre',inp('d-pch','',''))+
fld('معاملة الإضافة المعدنية في حدود BS 8500-1','Treatment in BS 8500-1 limits',sel('d-comb',[['comb','جزء من التركيبة (Table A.6)'],['add','إضافة فوق التركيبة (A.4.2 ملحوظة: لا تُحسب)']],'comb'))+
'</div><div id="d-admout"></div></div>'+
'<button id="d-use" type="button" class="px-3 py-1.5 rounded-lg text-xs font-bold bg-primary/10 border border-primary/30 text-primary mb-3">استخدم حدود المتانة من الجزء 1 (w/c، أقل أسمنت، فئة المقاومة)</button><span id="d-usemsg" class="text-[10px] text-muted-foreground mr-2"></span>'+
'<div id="d-out"></div></div>';
function sel1(id){return document.getElementById(id);}
function selCls(){return [].map.call(root.querySelectorAll('[data-cls]:checked'),function(x){return x.getAttribute('data-cls')});}
var lim=null,LD=null,LP=null,BV='plain';
function durability(){
 var life=+sel1('b-life').value,size=+sel1('b-size').value,cov=+sel1('b-cov').value,cl=selCls(),h='';
 if(!life||!size||!cov||!cl.length){lim=null;LD=null;sel1('b-cem').innerHTML='';sel1('b-out').innerHTML='<div class="text-[11px] text-muted-foreground">اختر العمر التصميمي ومقاس الركام والغطاء وفئة تعرض واحدة على الأقل لعرض الحدود.</div>';return;}
 var cemBox=sel1('b-cem'),cur=st['b-grp']||{};
 var needG=cl.filter(function(c){return c!=='X0'});
 cemBox.innerHTML=needG.length?'<div class="grid grid-cols-2 gap-3 mb-3">'+needG.map(function(c){var gs=C.groups(life,c),v=cur[c];if(gs.indexOf(v)<0)v=gs[0];cur[c]=v;return fld('نوع الأسمنت / التركيبة لـ '+c,'Cement / combination group for '+c,'<select data-grp="'+c+'" class="input-engineering w-full text-xs text-center">'+gs.map(function(x){return '<option'+(x===v?' selected':'')+'>'+x+'</option>'}).join('')+'</select>')}).join('')+'</div>':'';
 st['b-grp']=cur;
 var rows=[],maxCube=0,maxCyl=0,minW=Infinity,maxC=0,dash=false,warn=[],notes={};
 cl.forEach(function(c){
  if(c==='X0'){rows.push({c:c,txt:'لا توجد توصيات في A.4/A.5 (X0: بدون خطر تآكل)'});return;}
  var grp=cur[c],cellv=C.cell(life,c,grp,cov),tn=life>=100?'A.5':'A.4';
  if(cellv===undefined){rows.push({c:c,txt:'غير متاح'});return;}
  if(cellv===null){dash=true;rows.push({c:c,grp:grp,txt:'— (يُنصح بغطاء أكبر)'});return;}
  var cn=C.clsNum(cellv[0]),cem=C.a7(cellv[1],cellv[2],size);
  if(cem==null)cem=cellv[2];
  rows.push({c:c,grp:grp,cls:cellv[0],wc:cellv[1],cem20:cellv[2],cem:cem,nc:cellv[3],nw:cellv[4],am:cellv[5],tn:tn});
  if(cn){maxCube=Math.max(maxCube,cn.cube);maxCyl=Math.max(maxCyl,cn.cyl);}
  minW=Math.min(minW,cellv[1]);maxC=Math.max(maxC,cem);
  [cellv[3],cellv[4]].forEach(function(k){if(k)notes[tn+k]=NOTES[tn][k];});
  /* removed: A.5 / XS1 / IIIB / 40+dc verified against the printed BS 8500-1 (PDF p39, rotated): C32/40 0.45 380 is as printed */
 });
 var xf=sel1('b-xf').value,air=sel1('b-air').value==='y',xr=null;
 if(xf){var X=C.XF[xf],si=size>=40?0:size===20?1:size===14?2:3;xr=air?{cls:X.cl,wc:X.wc,cem:X.cemAir[si],air:X.air[si]}:{cls:X.noAir.cls,wc:X.noAir.wc,cem:X.noAir.cem[si],air:null};
  var xn=C.clsNum(xr.cls);if(xn){maxCube=Math.max(maxCube,xn.cube);maxCyl=Math.max(maxCyl,xn.cyl);}minW=Math.min(minW,xr.wc);maxC=Math.max(maxC,xr.cem);}
 h+='<div class="overflow-x-auto"><table class="w-full text-xs border-collapse"><thead><tr class="bg-muted/50"><th class="py-1 px-2 border border-border">Class</th><th class="py-1 px-2 border border-border">Group</th><th class="py-1 px-2 border border-border">Strength class</th><th class="py-1 px-2 border border-border">Max w/c</th><th class="py-1 px-2 border border-border">Min cement kg/m³ (20 mm)</th><th class="py-1 px-2 border border-border">Min cement kg/m³ ('+(size===40?'≥40':size)+' mm)</th></tr></thead><tbody>'+
 rows.map(function(r){return r.cls?'<tr><td class="py-1 px-2 border border-border text-center font-mono">'+r.c+'</td><td class="py-1 px-2 border border-border text-[10px]">'+r.grp+'</td><td class="py-1 px-2 border border-border text-center font-mono">'+r.cls+(r.nc?'<sup>'+r.nc+'</sup>':'')+'</td><td class="py-1 px-2 border border-border text-center font-mono">'+r.wc.toFixed(2)+(r.nw?'<sup>'+r.nw+'</sup>':'')+'</td><td class="py-1 px-2 border border-border text-center font-mono">'+r.cem20+'</td><td class="py-1 px-2 border border-border text-center font-mono">'+r.cem+'</td></tr>':'<tr><td class="py-1 px-2 border border-border text-center font-mono">'+r.c+'</td><td colspan="5" class="py-1 px-2 border border-border text-[11px]">'+(r.grp?r.grp+' — ':'')+r.txt+'</td></tr>'}).join('')+
 (xr?'<tr><td class="py-1 px-2 border border-border text-center font-mono">'+xf+'</td><td class="py-1 px-2 border border-border text-[10px]">Table A.9'+(air?' (air-entrained, air ≥ '+xr.air+'%)':' (no air entrainment)')+'</td><td class="py-1 px-2 border border-border text-center font-mono">'+xr.cls+'</td><td class="py-1 px-2 border border-border text-center font-mono">'+xr.wc.toFixed(2)+'</td><td colspan="2" class="py-1 px-2 border border-border text-center font-mono">'+xr.cem+' ('+(size===40?'≥40':size)+' mm column)</td></tr>':'')+
 '</tbody></table></div>';
 var ok=isFinite(minW)&&maxCube>0;
 LD={life:life,size:size,cov:cov,rows:rows,xf:xf,air:air,xr:xr,warn:warn,dash:dash};
 lim={cube:maxCube,cyl:maxCyl,wc:isFinite(minW)?minW:null,cem:maxC||null,ok:ok};
 if(ok)h+='<div class="grid grid-cols-2 sm:grid-cols-4 gap-3 my-3">'+card('أقل فئة مقاومة','Min strength class','C'+maxCyl+'/'+maxCube,'governing (the highest)')+card('أقصى w/c','Max w/c',minW.toFixed(2),'governing (the lowest)')+card('أقل أسمنت','Min cement',maxC,'kg/m³ (the highest)')+card('مقاس الركام','Aggregate',size===40?'≥40':size,'mm')+'</div><div class="text-[10px] text-muted-foreground leading-5">الأشد من كل فئة يحكم (استنتاج مطبّق: يؤخذ أعلى فئة مقاومة وأقل w/c وأعلى أسمنت من الفئات المختارة). الفئات المقروءة من جداول A.4 وA.5 وA.7 وA.9 بعد مراجعة صور الصفحات.</div>';
 if(dash)h+='<div class="text-[11px] text-destructive mt-2">خلية "—" في الجدول: يُنصح بغطاء أكبر لهذه الفئة.</div>';
 if(life===100&&cl.some(function(c){return /^X[DS]/.test(c)}))h+='<div class="text-[10px] text-muted-foreground mt-1">عمر 100 سنة في بيئات الكلوريدات: الملحق A يذكر عدم يقين في هذه التوصيات.</div>';
 var am=rows.filter(function(r){return r.am});if(am.length)h+='<div class="text-[10px] text-muted-foreground mt-1">خلايا معدّلة بتعديل A1 (مأخوذة من الصفحة المطبوعة): '+am.map(function(r){return r.c}).join(', ')+'.</div>';
 Object.keys(notes).forEach(function(k){h+='<div class="text-[10px] text-muted-foreground mt-1"><sup>'+k.slice(3)+'</sup> '+notes[k]+' ('+k.slice(0,3)+')</div>';});
 warn.forEach(function(w){h+='<div class="text-[11px] text-destructive mt-2">⚠ '+w+'</div>';});
 sel1('b-out').innerHTML=h;
 var ec=cl.filter(function(c){return DESC[c]}).map(function(c){return c+': '+DESC[c]}).join(' · ');
 if(ec)sel1('b-out').insertAdjacentHTML('afterbegin','<div class="text-[10px] text-muted-foreground mb-2" dir="ltr">'+ec+' (Table A.1)</div>');
}
function proportion(){
 var o=[],E=sel1('d-out'),fc=num('d-fc'),age=+sel1('d-age').value,k={10:1.28,5:1.64,2.5:1.96,1:2.33}[+sel1('d-def').value];
 var need=['d-def','d-cem','d-ca','d-fa','d-sl','d-size','d-age'].some(function(i){return sel1(i).value===''});
 if(!(fc>0)||need||!(num('d-p6')>0)){LP=null;E.innerHTML='<div class="text-[11px] text-muted-foreground">أدخل المقاومة المميزة والعمر ونسبة العيوب وفئة الأسمنت ونوع الركامين والهبوط والمقاس ونسبة المار من 600 µm لعرض النتائج.</div>';return;}
 var sdv=num('d-sd'),s=C.sd(fc,isFinite(sdv)?sdv:null),M0=k*s,mgv=num('d-mg'),M=isFinite(mgv)?mgv:M0,fm=fc+M,fm2=Number(fm.toPrecision(2));
 var cem=sel1('d-cem').value,ca=sel1('d-ca').value,fa=sel1('d-fa').value,sl=+sel1('d-sl').value,size=+sel1('d-size').value,p6=num('d-p6');
 var S0=C.T2[cem][ca][age],w1=C.wcFor(fm2,S0),mwc=num('d-mwc'),wc1=Math.round(w1.w*100)/100,wc=isFinite(mwc)?Math.min(wc1,mwc):wc1;
 var Wc=C.T3[size][ca][sl],Wf=C.T3[size][fa][sl],W=ca===fa?Wc:C.r5(2/3*Wf+1/3*Wc);
 var C1=W/wc,mic=num('d-mic'),mac=num('d-mac'),mod=wc,C2=C1,msg=[];
 if(isFinite(mic)&&C1<mic){C2=mic;mod=W/mic;msg.push('المحتوى المحسوب '+f(C1,0)+' أقل من الحد الأدنى '+mic+': يُستخدم الحد الأدنى ويصبح w/c المعدّل '+mod.toFixed(2)+' (3.4). النتيجة خرسانة أعلى من المقاومة المستهدفة.');}
 if(isFinite(mac)&&C2>mac)msg.push('⚠ محتوى الأسمنت '+f(C2,0)+' يتجاوز الحد الأقصى '+mac+': لا يمكن تحقيق المقاومة والتشغيلية معاً بهذه المواد. غيّر نوع أو فئة الأسمنت أو الركام أو التشغيلية، أو استخدم مخفّض ماء (BRE 5.3).');
 var rdIn=num('d-rd'),rd=isFinite(rdIn)?rdIn:(ca==='cr'&&fa==='cr'?2.7:ca==='unc'&&fa==='unc'?2.6:2.65),rdNote=isFinite(rdIn)?'':' (مفترضة: 2.6 غير مكسور، 2.7 مكسور'+(ca!==fa?'، المتوسط للمخلوط':'')+')';
 var D=C.density(rd,W),A=D-C2-W,fp=C.fines(size,sl,mod,p6),Fn=A*fp/100,Cn=A-Fn,
  P=function(x){return C.r5(x)};
 var q={c:P(C2),w:P(W),f:P(Fn),k:P(Cn)};
 var v=num('d-v')||1,af=num('d-af'),ac=num('d-ac');
 var h='';
 h+='<div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">'+card('الهامش M = k × s','Margin',f(M,1),(isFinite(mgv)?'محدد (يتجاوز k×s)':'k = '+k+' × s = '+f(s,1)+' N/mm²'+(isFinite(sdv)?' (مدخل)':' (Fig 3)')))+card('المقاومة المستهدفة','Target mean fm',String(fm2),'N/mm² (رقمان معنويان، C2)')+card('مقاومة Table 2','28/age strength at w/c 0.5',S0,'N/mm² ('+cem+', '+(ca==='cr'?'crushed':'uncrushed')+', '+age+' d)')+card('w/c من Fig 4','Free w/c (approx.)',wc1.toFixed(2),(w1.out==='low'?'⚠ أقل من 0.4 (خارج المرقّم)':'تقريبي')+(isFinite(mwc)&&mwc<wc1?' ← يُستخدم الحد '+mwc.toFixed(2):''),'text-primary')+'</div>';
 h+='<div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">'+card('الماء الحر','Free water (Table 3)',f(W,0),'kg/m³ (slump '+['0-10','10-30','30-60','60-180'][sl]+', '+size+' mm)')+card('الأسمنت','Cement (C3)',f(C2,0),'kg/m³')+card('كثافة الخرسانة الرطبة','Wet density (Fig 5, approx.)',f(D,0),'kg/m³, RD '+rd+rdNote)+card('إجمالي الركام','Total aggregate (C4)',f(A,0),'kg/m³ SSD')+'</div>';
 h+='<div class="grid grid-cols-2 gap-3 mb-3">'+card('نسبة الناعم','Fine proportion (Fig 6, approx.)',f(fp,0),'% of total aggregate (passing 600 µm = '+f(p6,0)+'%)')+card('w/c المستخدم','Used',mod.toFixed(2),'')+'</div>';
 h+='<div class="glass-card p-3 mb-3"><div class="text-xs font-bold mb-2">الكميات لكل 1 م٣ (مقرّبة لأقرب 5 كجم، ركام SSD) <span class="font-mono text-muted-foreground">Quantities per m³ (nearest 5 kg, SSD aggregates)</span></div><div class="overflow-x-auto"><table class="w-full text-xs border-collapse"><thead><tr class="bg-muted/50"><th class="py-1 px-2 border border-border">Material</th><th class="py-1 px-2 border border-border">kg/m³</th><th class="py-1 px-2 border border-border">Trial batch '+v+' m³ (kg)</th>'+((isFinite(af)||isFinite(ac))?'<th class="py-1 px-2 border border-border">Oven-dry basis kg/m³</th>':'')+'</tr></thead><tbody>';
 var rows=[['Cement',q.c,q.c],['Free water',q.w,q.w],['Fine aggregate (SSD)',q.f,q.f],['Coarse aggregate (SSD)',q.k,q.k]];
 rows.forEach(function(r,i){var od='';if(isFinite(af)||isFinite(ac)){if(i===2&&isFinite(af))od=f(r[1]*100/(100+af),0);else if(i===3&&isFinite(ac))od=f(r[1]*100/(100+ac),0);else if(i===1){var ad=(isFinite(af)?q.f-q.f*100/(100+af):0)+(isFinite(ac)?q.k-q.k*100/(100+ac):0);od=f(r[1]+ad,0)+' (+ '+f(ad,0)+' absorbed)';}else od=r[1];}
  h+='<tr><td class="py-1 px-2 border border-border">'+r[0]+'</td><td class="py-1 px-2 border border-border text-center font-mono">'+r[1]+'</td><td class="py-1 px-2 border border-border text-center font-mono">'+(r[2]*v).toFixed(1)+'</td>'+((isFinite(af)||isFinite(ac))?'<td class="py-1 px-2 border border-border text-center font-mono">'+od+'</td>':'')+'</tr>';});
 h+='</tbody></table></div><div class="text-[10px] text-muted-foreground mt-1">الماء الزائد عن امتصاص الركام الجاف يُضاف لماء الخلط (BRE 7.1). القيم النهائية للخلطة التجريبية تُعدَّل حسب النتائج.</div></div>';
 msg.forEach(function(m){h+='<div class="text-[11px] mb-2 '+(m.indexOf('⚠')===0?'text-destructive':'')+'">'+m+'</div>';});
 if(lim&&lim.ok&&isFinite(fc)){var okS=fc>=lim.cube,okW=!(isFinite(mwc))||true;h+='<div class="text-[11px] mb-2">مقارنة بحدود المتانة (الجزء 1): فئة المقاومة المطلوبة C'+lim.cyl+'/'+lim.cube+' '+(fc>=lim.cube?'✓ المقاومة المميزة ≥ '+lim.cube:'✗ المقاومة المميزة المدخلة '+fc+' أقل من '+lim.cube+' (قيمة المكعب)')+'؛ w/c المستخدم '+mod.toFixed(2)+(mod<=lim.wc+1e-9?' ≤ ':' > ')+lim.wc.toFixed(2)+(mod<=lim.wc+1e-9?' ✓':' ✗')+'؛ الأسمنت '+f(C2,0)+(C2>=lim.cem?' ≥ ':' < ')+lim.cem+(C2>=lim.cem?' ✓':' ✗')+'.</div>';}
 h+='<div class="text-[10px] text-muted-foreground leading-5">تنبيه: الأرقام من Fig 4 و5 و6 مرقّمة من صور كتاب BRE وهي تقريبية. معادلة الماء المخلوط لركام مختلف النوع: ⅔Wf + ⅓Wc (Table 3 ملاحظة). المقاومة المميزة في BRE على أساس المكعب. مقاس 14 مم ليس في Table 3 (متاح في الجزء 1 فقط).</div>';

 var ALT=null,admH='';
 if(BV!=='plain'){(function(){
    var GEN={sf:{ar:'سيليكا فيوم',lo:5,hi:10,src:'ACI 211.1-22 §7.3.3',ref:''},mk:{ar:'ميتاكاولين',lo:5,hi:15,src:'ACI 211.1-22 §7.3.4',ref:'ACI 7.3.4: 5 إلى 15% نموذجيًا.'},np:{ar:'بوزولان طبيعي',lo:10,hi:20,src:'ACI 211.1-22 §7.4',ref:'ACI 7.4: 10 إلى 20% نموذجيًا.'},rha:{ar:'رماد قشر الأرز',lo:0,hi:0,src:'',ref:'ACI Table 7.2 يذكره كمادة SCM فقط، بدون نسبة.'},lime:{ar:'مسحوق جيري',lo:6,hi:20,src:'BS 8500-1 Table A.6',ref:'BS 8500-1 Table A.6: 6 إلى 20% في IIA.'}};
  var scm=sel1('d-scm').value,chem=sel1('d-chem').value,pp=+sel1('d-pfa').value,sr=num('d-scmr'),gadd=num('d-gadd'),sfw=num('d-sfw'),cr=num('d-chemr'),cd=num('d-chemd'),comb=sel1('d-comb').value;
  var TB={10:[5,5,5,10],20:[10,10,10,15],30:[15,15,20,20],40:[20,20,25,25],50:[25,25,30,30]},T10={'42.5':{unc:42,cr:49},'52.5':{unc:48,cr:55}};
  var notes=[],err=null,Wa=W,wca=wc,S0a=S0,pc=0,sc=0,T,ref=[];
  if(scm==='pfa'){ if(!(pp>0))err='اختر نسبة pfa'; else if(age!==28)err='pfa: BRE 9.2.2 يعتمد مقاومة 28 يوماً فقط (Table 10). اختر العمر 28.'; else{Wa=W-TB[pp][sl];ref.push('الماء −'+TB[pp][sl]+' kg/m³ (Table 9 Part B)');S0a=T10[cem][ca];var w1p=C.wcFor(fm2,S0a);wca=Math.round(w1p.w*100)/100;ref.push('W/(C+0.30F) = '+wca.toFixed(2)+' (Fig 4 تقريبي، Table 10 = '+S0a+', 9.2.2 و9.3.1)');}}
  else if(scm==='ggbs'){Wa=W-5;ref.push('الماء −5 kg/m³ (BRE 10.2.1، تقدير تقريبي)');if(!(sr>0&&sr<100))err='أدخل نسبة إحلال ggbs %';else if(sr<30||sr>50)notes.push('نسبة ggbs '+sr+'% خارج 30–50% المعتادة (BRE 10.2)، فوق 40% يلزم زيادة المادة الرابطة (10.3).');}
  else if(GEN[scm]){var gn=GEN[scm];if(!(sr>0&&sr<100))err='أدخل نسبة إحلال '+gn.ar+' %';else{notes.push(gn.ar+': لا توجد قاعدة حساب في BRE. الإحلال 1:1 بالكتلة وتغيّر الماء من إدخالك (بدون مرجع). '+gn.ref);if(gn.lo&&(sr<gn.lo||sr>gn.hi))notes.push('نسبة '+sr+'% خارج '+gn.lo+'–'+gn.hi+'% ('+gn.src+')');if(isFinite(sfw))Wa=W*(1+sfw/100);}}
  if(!err&&scm==='')notes.push('بدون إضافة معدنية.');
  if(!err&&chem){if(chem==='aea')notes.push('محبس الهواء: BRE لا يعطي تصحيحًا لمحتوى الهواء، فلا يُحسب أثره على الحجوم (ACI Table 5.3.3 يخص ACI فقط).');if(['b','c','sra','ci','wp'].indexOf(chem)>=0)notes.push('هذا النوع: لا يوجد في ACI/BS/BRE رقم لتأثيره على الماء. أي تغيّر للماء تدخله أنت.');if(!(cr>=0)||!isFinite(cr))notes.push('لم تدخل نسبة تخفيض الماء للإضافة الكيميائية: لا تأثير على الماء (لا يوجد رقم في BRE).');else{Wa=Wa*(1-cr/100);ref.push('إضافة كيميائية: الماء −'+cr+'% (قيمة مدخلة)');}}
  if(!err){
   if(scm==='pfa'){var Ceq=Wa/wca,k3=1+0.3*pp/(100-pp);pc=Ceq/k3;sc=pc*pp/(100-pp);}
   else{var Tb=Wa/wca;if(scm==='ggbs'){if(isFinite(gadd))Tb+=gadd;pc=Tb*(1-sr/100);sc=Tb*sr/100;}else if(GEN[scm]){pc=Tb*(1-sr/100);sc=Tb*sr/100;}else{pc=Tb;sc=0;}}
   T=pc+sc;var minNote='';
   if(isFinite(mic)&&T<mic){var kf=mic/T;pc*=kf;sc*=kf;T=mic;minNote='محتوى المادة الرابطة المحسوب أقل من الحد الأدنى '+mic+': يستخدم الحد الأدنى (3.4).';notes.push(minNote);}
   if(isFinite(mac)&&T>mac)notes.push('⚠ المادة الرابطة '+f(T,0)+' تتجاوز الحد الأقصى '+mac+'.');
   var ra=Wa/T,Da=C.density(rd,Wa),Aa=Da-T-Wa,fpa=C.fines(size,sl,ra,p6),Fa=Aa*fpa/100,Ca=Aa-Fa;
   ALT={scm:scm,chem:chem,pp:pp,sr:sr,W:Wa,pc:pc,sc:sc,T:T,ra:ra,wpc:Wa/pc,D:Da,A:Aa,fp:fpa,q:{pc:C.r5(pc),sc:C.r5(sc),w:C.r5(Wa),f:C.r5(Fa),k:C.r5(Ca)},ref:ref,notes:notes,wca:wca,comb:comb,cd:cd,cr:cr};
   // BS 8500-1 limits check
   var cls='';
   if(sc>0){var pct=sc/T*100;if(scm==='pfa')cls=pct>=6&&pct<=20?'IIA':pct<=35?'IIB':pct<=55?'IVB-V':'';else if(scm==='ggbs')cls=pct>=6&&pct<=20?'IIA':pct<=35?'IIB':pct<=65?'IIIA':pct<=80?'IIIB':'';else if(scm==='sf')cls=pct>=6&&pct<=10?'IIA (CEM I + SF)':'';else if(scm==='lime'||scm==='np'||scm==='mk')cls=pct>=6&&pct<=20?'IIA ('+(scm==='lime'?'limestone':'pozzolana')+')':'';ALT.cls=cls;ALT.pctS=pct;}
   if(lim&&lim.ok){var counted=(sc>0&&comb==='add')?pc:T,wcnt=Wa/counted;ALT.lim={counted:counted,w:wcnt,okW:wcnt<=lim.wc+1e-9,okC:counted>=lim.cem-1e-9};}
  }
  if(err)ALT={err:err};
 })();
  var X1=function(x){return String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;')};
  if(ALT&&ALT.err)admH='<div class="text-[11px] text-destructive mt-2">'+ALT.err+'</div>';
  else if(ALT){var rw=function(l,a,b,u){var d=b-a;return '<tr><td class="py-1 px-2 border border-border">'+l+'</td><td class="py-1 px-2 border border-border text-center font-mono">'+a+'</td><td class="py-1 px-2 border border-border text-center font-mono">'+b+'</td><td class="py-1 px-2 border border-border text-center font-mono '+(d<0?'text-emerald-400':d>0?'text-amber-400':'')+'">'+(d>0?'+':'')+(typeof d==='number'?d.toFixed(u||0):d)+'</td></tr>'};
   admH='<div class="glass-card p-3 mt-3"><div class="text-xs font-bold mb-2">مقارنة: بدون إضافات / مع إضافات <span class="font-mono text-muted-foreground">Comparison per m³ (nearest 5 kg)</span></div><div class="overflow-x-auto"><table class="w-full text-xs border-collapse"><thead><tr class="bg-muted/50"><th class="py-1 px-2 border border-border">Material</th><th class="py-1 px-2 border border-border">Base</th><th class="py-1 px-2 border border-border">With additions</th><th class="py-1 px-2 border border-border">Δ</th></tr></thead><tbody>'
   +rw('Portland cement kg/m³',q.c,ALT.q.pc)+rw('Mineral addition kg/m³ ('+({pfa:'pfa',ggbs:'ggbs',sf:'silica fume',mk:'metakaolin',np:'natural pozzolan',rha:'rice husk ash',lime:'limestone powder'}[ALT.scm]||'none')+')',0,ALT.q.sc)+rw('Total binder kg/m³',q.c,ALT.q.pc+ALT.q.sc)+rw('Free water kg/m³',q.w,ALT.q.w)+rw('Fine aggregate (SSD) kg/m³',q.f,ALT.q.f)+rw('Coarse aggregate (SSD) kg/m³',q.k,ALT.q.k)
   +'<tr><td class="py-1 px-2 border border-border">Water / Portland cement</td><td class="py-1 px-2 border border-border text-center font-mono">'+(W/C2).toFixed(2)+'</td><td class="py-1 px-2 border border-border text-center font-mono">'+ALT.wpc.toFixed(2)+'</td><td class="py-1 px-2 border border-border"></td></tr>'
   +'<tr><td class="py-1 px-2 border border-border">Water / total binder</td><td class="py-1 px-2 border border-border text-center font-mono">'+mod.toFixed(2)+'</td><td class="py-1 px-2 border border-border text-center font-mono">'+ALT.ra.toFixed(2)+'</td><td class="py-1 px-2 border border-border"></td></tr></tbody></table></div>'
   +'<div class="text-[10px] text-muted-foreground mt-1 leading-5">توفير الأسمنت البورتلاندي: <b>'+(q.c-ALT.q.pc)+' kg/m³</b> ('+((q.c-ALT.q.pc)/q.c*100).toFixed(0)+'%). المادة الرابطة الكلية: '+((ALT.q.pc+ALT.q.sc-q.c)>=0?'+':'')+(ALT.q.pc+ALT.q.sc-q.c)+' kg/m³. الأرقام تقريبية وتحتاج خلطة تجريبية.</div>'
   +(ALT.ref.length?'<div class="text-[10px] text-muted-foreground mt-1">المراجع المطبقة: '+ALT.ref.map(X1).join('؛ ')+'.</div>':'')
   +ALT.notes.map(function(n){return '<div class="text-[10px] mt-1 '+(n.indexOf('⚠')===0?'text-destructive':'text-muted-foreground')+'">'+X1(n)+'</div>'}).join('')
   +(ALT.lim?'<div class="text-[11px] mt-2">حدود BS 8500-1 (الجزء 1): '+(ALT.comb==='add'&&ALT.sc>0?'الإضافة فوق التركيبة لا تُحسب في الأسمنت وw/c (BS 8500-1 A.4.2) ما لم تثبت المكافئة بـ ECPC في BS 8500-2؛ المحسوب على الأسمنت فقط: ':'التركيبة '+(ALT.cls?ALT.cls+' (Table A.6)':'خارج نطاقات Table A.6، لا تُعدّ تركيبة')+'؛ المحسوب: ')+'w/c '+ALT.lim.w.toFixed(2)+(ALT.lim.okW?' ≤ ':' > ')+lim.wc.toFixed(2)+' '+(ALT.lim.okW?'✓':'✗')+'، الأسمنت '+Math.round(ALT.lim.counted)+(ALT.lim.okC?' ≥ ':' < ')+lim.cem+' '+(ALT.lim.okC?'✓':'✗')+'</div>':'')
   +(ALT.chem&&isFinite(ALT.cd)?'<div class="text-[10px] text-muted-foreground mt-1">الجرعة (مدخلة): '+ALT.cd+' ml/100kg ← '+(ALT.cd*ALT.q.pc/100+ALT.cd*ALT.q.sc/100).toFixed(0)+' ml/m³.</div>':'')
   +'</div>';}
 }

 if(ALT&&!ALT.err&&BV!=='plain'){var pcp=num('d-pcp'),psp=num('d-psp'),pch=num('d-pch'),Q=ALT.q,chL=(ALT.chem&&isFinite(ALT.cd))?(ALT.cd*(Q.pc+Q.sc)/100)/1000:0;
  var cb=isFinite(pcp)?q.c*pcp/1000:null,ca2=isFinite(pcp)?(Q.pc*pcp/1000+(isFinite(psp)?Q.sc*psp/1000:0)+(isFinite(pch)?chL*pch:0)):null;
  ALT.cost=(cb!=null)?{base:cb,alt:ca2,partial:!(isFinite(psp)||Q.sc===0)||(chL>0&&!isFinite(pch))}:null;
  var CH='';if(ALT.cost){CH='<div class="text-[11px] mt-2"><b>التكلفة لكل م٣ (بأسعارك المدخلة):</b> بدون إضافات '+cb.toFixed(1)+' ← مع إضافات '+ca2.toFixed(1)+' (الفرق '+(ca2-cb>=0?'+':'')+(ca2-cb).toFixed(1)+')'+(ALT.cost.partial?' <span class="text-amber-400">ناقصة: سعر الإضافة المعدنية أو الكيميائية غير مدخل.</span>':'')+'</div>';}else CH='<div class="text-[10px] text-muted-foreground mt-2">أدخل سعر الأسمنت (وأسعار الإضافات) لإظهار التكلفة. لا توجد أسعار في المراجع.</div>';
  if(BV==='cmp'&&typeof admH==='string')admH=admH.replace(/<\/div>$/,CH+'</div>');
  else if(BV==='adm'){var r2=function(l,v){return '<tr><td class="py-1 px-2 border border-border">'+l+'</td><td class="py-1 px-2 border border-border text-center font-mono">'+v+'</td></tr>'};
   admH='<div class="glass-card p-3 mt-3"><div class="text-xs font-bold mb-2">الخلطة بإضافات <span class="font-mono text-muted-foreground">Mix with additions, per m³ (nearest 5 kg)</span></div><div class="overflow-x-auto"><table class="w-full text-xs border-collapse"><tbody>'
   +r2('Portland cement kg/m³',Q.pc)+r2('Mineral addition kg/m³',Q.sc)+r2('Free water kg/m³',Q.w)+r2('Fine aggregate (SSD) kg/m³',Q.f)+r2('Coarse aggregate (SSD) kg/m³',Q.k)+r2('Water / Portland cement',ALT.wpc.toFixed(2))+r2('Water / total binder',ALT.ra.toFixed(2))+'</tbody></table></div>'
   +(ALT.ref.length?'<div class="text-[10px] text-muted-foreground mt-1">المراجع المطبقة: '+ALT.ref.map(X1).join('؛ ')+'.</div>':'')
   +ALT.notes.map(function(n){return '<div class="text-[10px] mt-1 '+(n.indexOf('⚠')===0?'text-destructive':'text-muted-foreground')+'">'+X1(n)+'</div>'}).join('')
   +(ALT.lim?'<div class="text-[11px] mt-2">حدود BS 8500-1 (الجزء 1): w/c المحسوب '+ALT.lim.w.toFixed(2)+(ALT.lim.okW?' ✓':' ✗')+'، الأسمنت '+Math.round(ALT.lim.counted)+(ALT.lim.okC?' ✓':' ✗')+'.</div>':'')
   +CH+'<div class="text-[10px] text-muted-foreground mt-1">الأرقام تقريبية وتحتاج خلطة تجريبية.</div></div>';}
 }
 if(BV!=='plain'&&ALT&&!ALT.err&&typeof admH==='string'){var TBv=num('d-v')||1;admH+='<div class="glass-card p-3 mt-3"><div class="text-xs font-bold mb-2">خلطة تجريبية مصغرة (بإضافات): '+TBv+' م٣ <span class="font-mono text-muted-foreground">Trial batch</span></div><table class="w-full text-xs border-collapse"><thead><tr class="bg-muted/50"><th class="py-1 px-2 border border-border">Material</th><th class="py-1 px-2 border border-border">per m³</th><th class="py-1 px-2 border border-border">Trial batch (kg)</th></tr></thead><tbody>'+BSTB(ALT,TBv).map(function(r){return '<tr><td class="py-1 px-2 border border-border">'+r[0]+'</td><td class="py-1 px-2 border border-border text-center font-mono">'+r[1]+'</td><td class="py-1 px-2 border border-border text-center font-mono">'+r[2]+'</td></tr>'}).join('')+'</tbody></table><div class="text-[10px] text-muted-foreground mt-1">ضرب مباشر في الحجم. الركام SSD: صحّح الرطوبة عند الخلط.</div></div>'}
 sel1('d-admout').innerHTML=(BV==='plain'?'':admH);
 E.innerHTML=h;
 LP={fc:fc,age:age,k:k,s:s,M:M,fm:fm2,S0:S0,cem:cem,ca:ca,fa:fa,sl:sl,size:size,p6:p6,wc1:wc1,wc:mod,W:W,C:C2,D:D,A:A,fp:fp,q:q,rd:rd,v:v,msg:msg,mwc:mwc,mic:mic,mac:mac,alt:ALT};
}
function save(){var o={};root.querySelectorAll('input[id],select[id]').forEach(function(e){o[e.id]=e.value});o['b-cls']=selCls();o['b-grp']=st['b-grp'];st=o;try{CCk.s(KEY,JSON.stringify(o))}catch(e){}}
function setBV(v){BV=v;sel1('d-adm').value=v==='plain'?'':'1';
 root.querySelectorAll('[data-bv]').forEach(function(b){var on=b.getAttribute('data-bv')===v;b.style.cssText=on?'background:rgba(59,130,246,.2);border-color:rgba(59,130,246,.5);color:#60a5fa':'';});
 sel1('d-admbox').style.display=v==='plain'?'none':'';sel1('d-out').style.display=(v==='plain')?'':'none';}
function all(){durability();proportion();save();}
root.addEventListener('input',function(e){if(e.target.matches('[data-grp]')){st['b-grp'][e.target.getAttribute('data-grp')]=e.target.value;}all();});
root.addEventListener('change',function(e){if(e.target.matches('[data-grp]')){st['b-grp'][e.target.getAttribute('data-grp')]=e.target.value;}all();});
sel1('b-vdemo').addEventListener('click',function(){var v=BV;sel1('b-ex').click();setBV(v);if(v!=='plain'){var X={'d-scm':'pfa','d-pfa':'30','d-chem':'hr','d-chemr':'12','d-pcp':'2500','d-psp':'1200','d-pch':'25','d-comb':'comb'};Object.keys(X).forEach(function(k){sel1(k).value=X[k]})}all();});
root.querySelectorAll('[data-bv]').forEach(function(b){b.addEventListener('click',function(){setBV(b.getAttribute('data-bv'));all();})});
sel1('d-use').addEventListener('click',function(){if(!lim||!lim.ok){sel1('d-usemsg').textContent='لا توجد حدود صالحة في الجزء 1.';return;}
 if(isFinite(num('d-fc'))&&num('d-fc')<lim.cube)sel1('d-fc').value=lim.cube;sel1('d-mwc').value=lim.wc.toFixed(2);sel1('d-mic').value=lim.cem;
 var sz=+sel1('b-size').value;if([10,20,40].indexOf(sz)>=0)sel1('d-size').value=sz;
 sel1('d-usemsg').textContent='تم: f = '+sel1('d-fc').value+' (قيمة المكعب لأعلى فئة)، أقصى w/c '+sel1('d-mwc').value+'، أقل أسمنت '+sel1('d-mic').value+'.';all();});
function fill(o){root.querySelectorAll('input[id],select[id]').forEach(function(e){if(o[e.id]!=null)e.value=o[e.id];else if(o===EX||o===null)e.value='';});}
var EX={'d-v':'0.02','b-life':'50','b-size':'20','b-cov':'40','b-xf':'','b-air':'n','d-fc':'30','d-age':'28','d-def':'2.5','d-sd':'8','d-cem':'42.5','d-ca':'unc','d-fa':'unc','d-sl':'1','d-size':'20','d-p6':'70'};
sel1('b-ex').addEventListener('click',function(){root.querySelectorAll('input[id],select[id]').forEach(function(e){e.value=EX[e.id]!=null?EX[e.id]:''});root.querySelectorAll('[data-cls]').forEach(function(c){c.checked=c.getAttribute('data-cls')==='XC3/4'});st['b-grp']={};all();});
sel1('b-clr').addEventListener('click',function(){root.querySelectorAll('input[id],select[id]').forEach(function(e){if(e.id!=='b-ex')e.value=''});root.querySelectorAll('[data-cls]').forEach(function(c){c.checked=false});st['b-grp']={};all();});

var CAT={unc:'Uncrushed',cr:'Crushed'},SLS=['0-10','10-30','30-60','60-180'];
function X(x){return String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function tbl(h,rows){return '<table class="bsr-t"><thead><tr>'+h.map(function(c){return '<th>'+c+'</th>'}).join('')+'</tr></thead><tbody>'+rows.map(function(r){return '<tr>'+r.map(function(c){return '<td>'+X(c)+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table>';}
function report(){
 var o='<h1>Concrete Mix Design Report'+(BV==='adm'?' - Mix with additions':BV==='cmp'?' - Comparison: without / with additions':' - Mix without additions')+'</h1><div class="bsr-s">Durability limits: BS 8500-1:2015+A2:2019. Proportioning: BRE, Design of normal concrete mixes (DOE method). Figs 4, 5 and 6 are read from digitised curves: approximate.</div>';
 o+='<div class="bsr-d">Date: '+new Date().toISOString().slice(0,10)+'</div>';
 if(LD){o+='<h2>1. Durability (BS 8500-1)</h2><div>Working life '+LD.life+' years, nominal cover (c + &Delta;c) '+LD.cov+' mm, maximum aggregate size '+(LD.size>=40?'&ge; 40':LD.size)+' mm.</div>';
  var rr=LD.rows.map(function(r){return r.cls?[r.c,r.grp,r.cls+(r.nc||''),r.wc.toFixed(2)+(r.nw||''),r.cem20,r.cem]:[r.c,r.grp||'','-','-','-','No limit given ('+(r.txt.indexOf('X0')>=0?'X0':'dash: increase cover')+')']});
  if(LD.xr)rr.push([LD.xf,'Table A.9'+(LD.air?' air-entrained, air >= '+LD.xr.air+'%':' no air entrainment'),LD.xr.cls,LD.xr.wc.toFixed(2),'-',LD.xr.cem]);
  o+=tbl(['Class','Cement group','Strength class','Max w/c','Min cement (20 mm) kg/m3','Min cement (size used) kg/m3'],rr);
  if(lim&&lim.ok)o+='<div><b>Governing:</b> strength class C'+lim.cyl+'/'+lim.cube+', maximum w/c '+lim.wc.toFixed(2)+', minimum cement '+lim.cem+' kg/m3 (strictest of the selected classes: applied inference).</div>';
  LD.warn.forEach(function(w){o+='<div class="bsr-w">Warning: cell A.5 / XS1 / IIIB / '+LD.cov+': w/c 0.45 with 380 kg/m3 is not a pair listed in Table A.7. Check against the printed standard.</div>';});}
 if(LP){var P=LP;o+='<h2>2. Mix proportioning (BRE / DOE)</h2>';
  o+=tbl(['Item','Value','Reference'],[
   ['Characteristic strength',P.fc+' N/mm2 at '+P.age+' days','Specified'],
   ['Standard deviation / margin','s = '+P.s.toFixed(1)+' N/mm2, margin = '+P.M.toFixed(1)+' N/mm2 (k = '+P.k+')','Fig 3, C1'],
   ['Target mean strength',P.fm+' N/mm2','C2'],
   ['Cement / coarse / fine',P.cem+' / '+CAT[P.ca]+' / '+CAT[P.fa],'Specified'],
   ['Strength at w/c 0.5',P.S0+' N/mm2','Table 2'],
   ['Free w/c (from curves, approximate)',P.wc1.toFixed(2),'Fig 4'],
   ['w/c used',P.wc.toFixed(2),isFinite(P.mwc)?'Max w/c '+P.mwc:''],
   ['Slump / max size',SLS[P.sl]+' mm / '+P.size+' mm','Table 3'],
   ['Free water',P.W+' kg/m3','Table 3'],
   ['Cement content',Math.round(P.C)+' kg/m3',isFinite(P.mic)?'Min '+P.mic:'C3'],
   ['Aggregate relative density (SSD)',P.rd,'Assumed unless entered'],
   ['Wet density (approximate)',Math.round(P.D)+' kg/m3','Fig 5'],
   ['Total aggregate',Math.round(P.A)+' kg/m3','C4'],
   ['Fine aggregate proportion (approximate)',P.fp.toFixed(0)+' % (passing 600 um: '+P.p6+' %)','Fig 6']]);
  o+='<h3>Quantities (nearest 5 kg, SSD aggregates)</h3>'+tbl(['Material','kg/m3','Trial batch '+P.v+' m3 (kg)'],[['Cement',P.q.c,(P.q.c*P.v).toFixed(1)],['Free water',P.q.w,(P.q.w*P.v).toFixed(1)],['Fine aggregate (SSD)',P.q.f,(P.q.f*P.v).toFixed(1)],['Coarse aggregate (SSD)',P.q.k,(P.q.k*P.v).toFixed(1)]]);
  if(P.mac&&P.C>P.mac)o+='<div class="bsr-w">Warning: cement content exceeds the specified maximum '+P.mac+' kg/m3.</div>';
  o+='<div class="bsr-s">Strength basis in BRE is cube strength. Trial batch results must be checked and the mix adjusted.</div>';}
 if(LP&&LP.alt&&!LP.alt.err&&BV!=='plain'){var A_=LP.alt;o+='<h2>3. '+(BV==='adm'?'Mix with admixtures / mineral additions':'Comparison: mix without / with admixtures and mineral additions')+'</h2>';
  if(BV==='adm')o+=tbl(['Item','With additions'],[['Portland cement kg/m3',A_.q.pc],['Mineral addition kg/m3 ('+(SCN[A_.scm]||'none')+')',A_.q.sc],['Total binder kg/m3',A_.q.pc+A_.q.sc],['Free water kg/m3',A_.q.w],['Fine aggregate (SSD) kg/m3',A_.q.f],['Coarse aggregate (SSD) kg/m3',A_.q.k],['Water / Portland cement',A_.wpc.toFixed(2)],['Water / total binder',A_.ra.toFixed(2)]]);else
  o+=tbl(['Item','Base','With additions'],[['Portland cement kg/m3',LP.q.c,A_.q.pc],['Mineral addition kg/m3 ('+(SCN[A_.scm]||'none')+')',0,A_.q.sc],['Total binder kg/m3',LP.q.c,A_.q.pc+A_.q.sc],['Free water kg/m3',LP.q.w,A_.q.w],['Fine aggregate (SSD) kg/m3',LP.q.f,A_.q.f],['Coarse aggregate (SSD) kg/m3',LP.q.k,A_.q.k],['Water / Portland cement',(LP.W/LP.C).toFixed(2),A_.wpc.toFixed(2)],['Water / total binder',LP.wc.toFixed(2),A_.ra.toFixed(2)]]);
  if(BV==='cmp'&&A_.cost)o+='<div><b>Cost per m3 (user-entered prices):</b> without additions '+A_.cost.base.toFixed(1)+', with additions '+A_.cost.alt.toFixed(1)+(A_.cost.partial?' (incomplete: some prices not entered)':'')+'.</div>';
  if(BV==='cmp')o+='<div><b>Portland cement change:</b> '+(A_.q.pc-LP.q.c)+' kg/m3 ('+((A_.q.pc-LP.q.c)/LP.q.c*100).toFixed(0)+' %). Total binder change: '+(A_.q.pc+A_.q.sc-LP.q.c)+' kg/m3.</div>';
  A_.ref.forEach(function(r){var e=ENX(r);if(e)o+='<div class="bsr-s">Applied: '+X(e)+'</div>';});
  A_.notes.forEach(function(r){var e=ENX(r);if(e)o+='<div class="bsr-w">'+X(e)+'</div>';});
  if(A_.chem)o+='<div class="bsr-s">Chemical admixture: '+((window.CHN||{})[A_.chem]||A_.chem)+(isFinite(A_.cr)?', water reduction '+A_.cr+' % (entered by user)':'')+(isFinite(A_.cd)?', dosage '+A_.cd+' ml/100 kg (supplier data)':'')+'.</div>';
  o+='<h3>Trial batch with additions, '+(num('d-v')||1)+' m3</h3>'+tbl(['Material','per m3','Trial batch (kg)'],BSTB(A_,num('d-v')||1));
  o+='<div class="bsr-s">Estimated. Trial batch required (BRE section 6).</div>';}
 if(!LD&&!LP)o+='<div>No data entered.</div>';
 var SG=(function(){try{return JSON.parse(CCk.g('cc-sig')||'{}')||{}}catch(e){return {}}})();o+='<div class="bsr-sig">'+[0,1,2].map(function(i){var r=(SG.roles&&SG.roles[i])||['Tested by','Reviewed by','Approved by'][i];return '<div><b>'+r.replace(/[<&]/g,' ')+'</b><div class="bsr-sg">'+((SG.imgs&&SG.imgs[i]&&CCk.g('cc-sigshow')==='1')?'<img src="'+SG.imgs[i]+'" style="max-height:100%;max-width:100%">':'')+'</div><div>'+((SG.names&&SG.names[i])||'').replace(/[<&]/g,' ')+'</div><small>Date: ____ / ____ / ______</small></div>'}).join('')+'</div>';
 return o;}
var st0=document.createElement('style');st0.textContent='.bsr-sig{display:flex;gap:10px;margin-top:10px}.bsr-sig>div{flex:1;font-size:10px}.bsr-sg{height:34px;border-bottom:1px solid #444;margin:2px 0}#bs-rep{display:none}@media print{body *:not(#bs-rep):not(#bs-rep *):not(:has(#bs-rep)){display:none!important}html,body{height:auto!important;min-height:0!important;overflow:visible!important}#bs-rep{display:block!important;position:static;left:0;top:0;width:100%;background:#fff;color:#000;direction:ltr;font:12px Arial,sans-serif;padding:16mm}.bsr-t{width:100%;border-collapse:collapse;margin:6px 0}.bsr-t th,.bsr-t td{border:1px solid #444;padding:3px 6px;text-align:left;color:#000}.bsr-t th{background:#eee}#bs-rep.bsr-c{padding:7mm 11mm!important}.bsr-c .bsr-qr svg{width:18mm!important;height:18mm!important}.bsr-c .bsr-qr{margin-top:4px!important}.bsr-c h3{margin:6px 0 2px}.bsr-c .bsr-sg{height:24px}.bsr-c .bsr-sig{margin-top:6px}.bsr-c h1{font-size:16px;margin:4px 0}.bsr-c .bsr-s{margin:2px 0}#bs-rep.bsr-c .bsr-t th,#bs-rep.bsr-c .bsr-t td{padding:0 5px!important;font-size:10.5px}#bs-rep.bsr-c h2{margin-top:8px}#bs-rep h1{font-size:18px}#bs-rep h2{font-size:14px;margin-top:12px}#bs-rep h3{font-size:12px}.bsr-s{font-size:10px;color:#333;margin:4px 0}.bsr-w{color:#a00;margin:4px 0}}';document.head.appendChild(st0);
var rp=document.createElement('div');rp.id='bs-rep';document.body.appendChild(rp);
var pb=document.createElement('div');pb.className='glass-card p-4 mb-4 cc-noprint';pb.innerHTML='<button id="b-print" type="button" class="px-3 py-1.5 rounded-lg text-xs font-bold bg-primary/10 border border-primary/30 text-primary">طباعة التقرير (English)</button> <span class="text-[10px] text-muted-foreground">تقرير إنجليزي بالمدخلات والنتائج الحالية.</span>';root.appendChild(pb);
var sgd=document.createElement('div');sgd.style.cssText='display:flex;gap:6px;margin-top:6px;flex-wrap:wrap';(function(){var SGr=function(){try{return JSON.parse(CCk.g('cc-sig')||'{}')||{}}catch(e){return {}}};var D=['Tested by','Reviewed by','Approved by'];[0,1,2].forEach(function(i){var w=document.createElement('div');w.style.cssText='display:flex;flex-direction:column;gap:2px';var a=document.createElement('input'),b=document.createElement('input');a.id='sg-r'+i;b.id='sg-n'+i;a.title='اسم الخانة';b.placeholder='الاسم';var S0=SGr();a.value=(S0.roles&&S0.roles[i])||D[i];b.value=(S0.names&&S0.names[i])||'';[a,b].forEach(function(x){x.style.cssText='border:1px solid #888;border-radius:4px;padding:2px 6px;font-size:12px;background:transparent;color:inherit;width:150px'});a.style.fontWeight='700';a.addEventListener('input',function(){var o=SGr();o.roles=o.roles||['','',''];o.roles[i]=a.value;try{CCk.s('cc-sig',JSON.stringify(o))}catch(e){}});b.addEventListener('input',function(){var o=SGr();o.names=o.names||['','',''];o.names[i]=b.value;try{CCk.s('cc-sig',JSON.stringify(o))}catch(e){}});w.appendChild(a);w.appendChild(b);sgd.appendChild(w)})})();pb.appendChild(sgd);
var bsq=document.createElement('span');bsq.className='text-[10px] text-muted-foreground cc-noprint';bsq.id='bs-qrst';pb.appendChild(document.createElement('br'));pb.appendChild(bsq);var bsg=document.createElement('button');bsg.type='button';bsg.title='QR settings';bsg.textContent='⚙ QR';bsg.className='px-2 py-1 rounded-lg text-xs font-bold border border-border text-muted-foreground';bsg.addEventListener('click',function(){if(window.CCVer)CCVer.panel()});pb.appendChild(bsg);var bsd=document.createElement('button');bsd.type='button';bsd.textContent='⬇ تحميل الكيو ار PNG';bsd.className='px-2 py-1 rounded-lg text-xs font-bold border border-border text-muted-foreground';bsd.addEventListener('click',function(){if(!window.CCVer)return;var V=CCVer.wrapBS(report());CCVer.exportQr(V,function(){bsq.textContent=CCVer.statusText(V)})});pb.appendChild(bsd);
pb.querySelector('button').addEventListener('click',function(){var V=window.CCVer?CCVer.wrapBS(report()):{inner:report(),rec:null};rp.className=BV==='plain'?'':'bsr-c';rp.innerHTML=V.inner;
 if(V.rec&&!V.rec.pub){CCVer.publish(V).then(function(){bsq.textContent=CCVer.statusText(V)},function(e){bsq.textContent='QR: فشل النشر ('+(e&&e.message||e)+'). '+CCVer.statusText(V)})}else bsq.textContent=window.CCVer?CCVer.statusText(V):'';
 window.print();});
function trialRep(){var P=LP;if(!P)return '<div>No data entered.</div>';var pj={};try{pj=JSON.parse(CCk.g('cc-proj')||'{}')}catch(e){}var v=P.v||1,adm=BV!=='plain'&&P.alt&&!P.alt.err;var rows=adm?BSTB(P.alt,v):[['Cement',P.q.c,(P.q.c*v).toFixed(2)],['Free water',P.q.w,(P.q.w*v).toFixed(2)],['Fine aggregate (SSD)',P.q.f,(P.q.f*v).toFixed(2)],['Coarse aggregate (SSD)',P.q.k,(P.q.k*v).toFixed(2)]];
 var o='<h1>Trial Batch Report - '+(adm?'Mix with additions':'Mix without additions')+'</h1><div class="bsr-s">Method: BRE (DOE) with BS 8500-1 limits. Date: '+new Date().toISOString().slice(0,10)+'</div>'+tbl(['Project','Contractor','Consultant'],[[X(pj.projectName||'-'),X(pj.contractor||'-'),X(pj.consultant||'-')]])+'<h2>Batch volume: '+v+' m3</h2>'+tbl(['Material','kg/m3','Trial batch (kg)'],rows)+'<div class="bsr-s">Direct multiplication by batch volume. Aggregates are SSD: correct for moisture at the mixer. Estimated; trial batch results must be checked and the mix adjusted.</div>';
 var SG=(function(){try{return JSON.parse(CCk.g('cc-sig')||'{}')||{}}catch(e){return {}}})();o+='<div class="bsr-sig">'+[0,1,2].map(function(i){var r=(SG.roles&&SG.roles[i])||['Tested by','Reviewed by','Approved by'][i];return '<div><b>'+r.replace(/[<&]/g,' ')+'</b><div class="bsr-sg">'+((SG.imgs&&SG.imgs[i]&&CCk.g('cc-sigshow')==='1')?'<img src="'+SG.imgs[i]+'" style="max-height:100%;max-width:100%">':'')+'</div><div>'+((SG.names&&SG.names[i])||'').replace(/[<&]/g,' ')+'</div><small>Date: ____ / ____ / ______</small></div>'}).join('')+'</div>';return o}
var tb2=document.createElement('button');tb2.type='button';tb2.id='b-trialprint';tb2.className='px-3 py-1.5 rounded-lg text-xs font-bold bg-primary/10 border border-primary/30 text-primary';tb2.textContent='طباعة تقرير الخلطة المصغرة (English)';tb2.style.marginInlineStart='6px';pb.insertBefore(tb2,pb.firstChild.nextSibling);
tb2.addEventListener('click',function(){var V=window.CCVer?CCVer.wrapBS(trialRep()):{inner:trialRep(),rec:null};rp.className='bsr-c';rp.innerHTML=V.inner;if(V.rec&&!V.rec.pub){CCVer.publish(V).then(function(){bsq.textContent=CCVer.statusText(V)},function(e){bsq.textContent='QR: فشل النشر. '+CCVer.statusText(V)})}window.print();});
window.CCBSReport=function(){return report()};
var fs=document.createElement('style');fs.textContent='#s-root input,#s-root select,#s-root button{font-family:Cairo,system-ui,sans-serif!important;font-weight:700!important;font-size:16px!important;letter-spacing:0}#s-root label{font-weight:700;font-size:11px!important;color:hsl(var(--foreground))}#s-root td,#s-root th{font-weight:700}#s-root .font-mono{font-family:Cairo,system-ui,sans-serif!important}#s-root input,#s-root select{color:hsl(var(--foreground))}';document.head.appendChild(fs);
var bl=document.createElement('button');bl.type='button';bl.id='b-lock';bl.className='px-3 py-1.5 rounded-lg text-xs font-bold border border-border text-muted-foreground';bl.textContent='🔓 قفل النتائج';var LKB=false;
bl.addEventListener('click',function(){LKB=!LKB;bl.textContent=LKB?'🔒 النتائج مقفلة — اضغط للفتح':'🔓 قفل النتائج';bl.style.cssText=LKB?'background:rgba(245,158,11,.15);border-color:rgba(245,158,11,.4);color:#f59e0b':'';root.querySelectorAll('input,select').forEach(function(e){e.disabled=LKB});['b-ex','b-clr','d-use'].forEach(function(i){sel1(i).disabled=LKB;sel1(i).style.opacity=LKB?'.45':''});});
sel1('b-clr').parentNode.insertBefore(bl,sel1('b-clr').nextSibling);
setBV('plain');all();
})();
