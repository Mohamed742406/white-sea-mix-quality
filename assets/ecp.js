/* White Sea Mix: ECP 203-2025 (6th update) data and rules for mix design (Chapter 2 and Chapter 8).
   Every number carries its clause or table in a comment or in the 'ref' field.
   ECP 203 has no mix-estimation method. ACI 211.1 stays as the estimation method for the trial mix
   and the Egyptian code gives the requirements (limits, target strength, acceptance).
   Page numbers are the printed code pages (2-x). */
(function(g){
var E={};
function n(v){v=parseFloat(v);return isFinite(v)?v:0}
function r1(x){return Math.round(x*10)/10}

/* ---- Table 2-14 (p. 2-22): conversion factor to the standard 150 mm cube. Valid for grades up to 40 (footnote). */
E.SPEC=[['cube150','مكعب 150 مم (القياسي)',1.00],['cube100','مكعب 100 مم',0.97],['cube200','مكعب 200 مم',1.05],['cyl150','أسطوانة 150×300 مم',1.25],['cyl100','أسطوانة 100×200 مم',1.20]];
E.CYL=1.25; /* Table 2-14: cylinder 150x300 to cube 150. Used to enter the ACI w/c strength tables (they are cylinder based). */
function specFactor(k){for(var i=0;i<E.SPEC.length;i++)if(E.SPEC[i][0]===k)return E.SPEC[i][2];return 1}
E.specFactor=specFactor;

/* ---- Clause 2-3-2-1 (p. 2-21) and Table 2-13 (p. 2-22): grades. Plain min 15, max 60.
   Reinforced: minimum grade depends on the steel yield strength fy (Table 2-13). Prestressed min 30. */
E.STRUCT=[['plain','خرسانة عادية (بدون تسليح)'],['reinforced','خرسانة مسلحة'],['prestressed','خرسانة سابقة الإجهاد']];
E.FY=[['420','حديد fy حتى 420 ن/مم²',20],['500','حديد fy أكبر من 420 حتى 500 ن/مم²',30],['600','حديد fy أكبر من 500 حتى 600 ن/مم²',35],['700','حديد fy أكبر من 600 حتى 700 ن/مم²',40]];
E.MAXGRADE=60;
function fyMin(s){var k=String(s&&s.steelFy||'420');for(var i=0;i<E.FY.length;i++)if(E.FY[i][0]===k)return E.FY[i][2];return 20}
E.minGrade=function(s){var st=(s&&s.structure)||'reinforced';return st==='plain'?15:st==='prestressed'?30:fyMin(s)};
E.gradesFor=function(s){var st=(s&&s.structure)||'reinforced';if(st==='plain')return null;var o=[];for(var g=E.minGrade(s);g<=E.MAXGRADE;g+=5)o.push(g);return o};
E.GRADES={plain:null,reinforced:[20,25,30,35,40,45,50,55,60],prestressed:[30,35,40,45,50,55,60]};
E.MINGRADE={plain:15,reinforced:20,prestressed:30};

/* ---- Table 2-30 (p. 2-44) with clause 2-4-2-2 (p. 2-42): safety margin M. K = 1.64 (Eq. 2-12). fm = fcu + M (Eq. 2-11). */
E.K=1.64;
function Mmin(fcu){return fcu<20?5.5:fcu<40?6.0:6.5}
E.target=function(s){
 var fcu=E.fcu(s),n40=n(s.prevCount),S=n(s.stdDev),M,rule,ref='جدول 2-30 ص 2-44، بند 2-4-2-2 ص 2-43',kind;
 if(!(fcu>0))return{fcu:0,M:0,fm:0,rule:'',ref:ref,kind:'none'};
 if(n40>=40&&S>0){M=Math.max(E.K*S,Mmin(fcu));kind='data';rule='n = '+n40+' (40 أو أكثر)، S = '+S+': M = 1.64 × S = '+(E.K*S).toFixed(2)+(E.K*S<Mmin(fcu)?' وهي أقل من الحد '+Mmin(fcu)+' فتؤخذ M = '+Mmin(fcu):'')+' ن/مم²'}
 else{kind='nodata';
  M=fcu<20?8.5:fcu<40?10:6+0.1*fcu;
  rule='بدون بيانات كافية: M = '+(fcu<20?'8.5 (fcu أقل من 20)':fcu<40?'10 (fcu من 20 إلى أقل من 40)':'6 + 0.1 × fcu (fcu من 40 فأكثر)')+' = '+r1(M)+' ن/مم²';}
 return{fcu:r1(fcu),M:r1(M),fm:r1(fcu+M),rule:rule,ref:ref,kind:kind,n:n40,S:S,K:E.K,Mmin:Mmin(fcu)}};
/* fcu on the 150 mm cube basis (Table 2-14 factor on the entered value) */
E.fcu=function(s){return n(s.targetStrength)*specFactor(s.specimen||'cube150')};

/* ---- Exposure tables 2-21 .. 2-23: [max w/c, min cement kg/m3, min fcu N/mm2, min cover mm, cover prestressed mm] ---- */
E.CARB={ /* Table 2-21 (p. 2-32), carbonation */
 c0:{ar:'بيئة شديدة الجفاف (رطوبة نسبية أقل من 30%)',wc:null,cem:null,fcu:20,cov:20,covP:20},
 c1:{ar:'جافة (رطوبة 30 إلى 50%) أو مغمورة بصفة دائمة',wc:0.60,cem:325,fcu:25,cov:25,covP:25},
 c2:{ar:'بلل شبه مستمر وجفاف نادر',wc:0.55,cem:350,fcu:30,cov:35,covP:45},
 c3:{ar:'رطوبة معتدلة (50 إلى 70%)',wc:0.50,cem:350,fcu:30,cov:35,covP:45},
 c4:{ar:'دورات بلل وجفاف',wc:0.45,cem:375,fcu:35,cov:40,covP:50}};
E.CHL={ /* Table 2-22 (p. 2-33), chlorides */
 k1:{ar:'أجواء رطبة معتدلة ومحملة بالكلوريدات',wc:0.50,cem:350,fcu:30,cov:45,covP:55},
 k2:{ar:'بلل شبه مستمر أو جفاف نادر مع أملاح كلوريدات',wc:0.45,cem:375,fcu:35,cov:50,covP:60},
 k3:{ar:'دورات بلل وجفاف مع أملاح كلوريدات',wc:0.40,cem:400,fcu:40,cov:60,covP:70}};
E.SEA={ /* Table 2-23 (p. 2-34), seawater and double attack */
 s1:{ar:'أجواء محملة بالأملاح',wc:0.45,cem:375,fcu:35,cov:45,covP:55},
 s2:{ar:'غمر مستمر في ماء البحر (سابقة الصب)',wc:0.45,cem:375,fcu:40,cov:50,covP:60},
 s3:{ar:'غمر مستمر في ماء البحر (صب في الموقع)',wc:0.45,cem:400,fcu:40,cov:50,covP:60},
 s4:{ar:'مناطق المد والجزر وتلاطم الأمواج',wc:0.40,cem:425,fcu:45,cov:60,covP:70}};
E.CARB_REF='جدول 2-21 ص 2-32';E.CHL_REF='جدول 2-22 ص 2-33';E.SEA_REF='جدول 2-23 ص 2-34';

/* ---- Table 2-24 (p. 2-35), sulfates. Min cement by largest aggregate size D = 32 / 20 / 10 mm. Read from the hi-res page. ---- */
E.SULF=[null,
 {wc:0.52,cem:[325,350,350],fcu:0,type:'CEM I أو CEM I-SR5 أو CEM III أو CEM IV/A-SR',ins:false},
 {wc:0.50,cem:[350,375,375],fcu:25,type:'CEM I أو CEM III أو CEM IV/A-SR (حتى 500 ppm)، وCEM I-SR5 أو CEM III أو CEM IV/A-SR (من 500 إلى 700 ppm)',ins:false},
 {wc:0.45,cem:[350,375,375],fcu:30,type:'CEM I-SR5 أو CEM III أو CEM IV/A-SR',ins:false},
 {wc:0.425,cem:[375,400,400],fcu:35,type:'CEM I-SR3 أو CEM III',ins:false},
 {wc:0.40,cem:[425,425,425],fcu:40,type:'CEM I-SR3 أو CEM III مع عزل',ins:true},
 {wc:0.375,cem:[450,450,450],fcu:45,type:'CEM III/B-SR مع عزل',ins:true}];
E.SULF_REF='جدول 2-24 ص 2-35';
E.SULF_MG={wc:0.35,fcu:55}; /* note under Table 2-24: magnesium sulfate above 1200 ppm */
/* the row is the highest one reached by any of the three measurements. Boundaries as printed in Table 2-24. */
E.sulfRow=function(s){var a=n(s.sulfSoilTotal),b=n(s.sulfSoil21),c=n(s.sulfGW),r=0;
 if(a>0)r=Math.max(r,a<=0.2?1:a<=0.35?2:a<=0.5?3:a<=1.0?4:a<=2.0?5:6);
 if(b>0)r=Math.max(r,b<=1.0?1:b<=1.5?2:b<=1.9?3:b<=3.1?4:b<=5.6?5:6);
 if(c>0)r=Math.max(r,c<=300?1:c<=700?2:c<=1200?3:c<=2500?4:c<=5000?5:6);
 return r};
/* Table 2-24 gives columns for D = 32, 20, 10 mm only. For a size between them the column of the smaller listed size is used
   (more cement, on the safe side). This choice is ours, not a code text. */
function dCol(d){return d>=32?0:d>=20?1:2}
E.dColName=function(d){return d>=32?'32':d>=20?'20':'10'};

/* ---- cement types, clause 2-2-1 (pp. 2-1, 2-2) ---- */
E.CEM=[['CEM I','CEM I'],['CEM I-SR3','CEM I-SR3 (مقاوم للكبريتات)'],['CEM I-SR5','CEM I-SR5 (مقاوم للكبريتات)'],
 ['CEM II/A-S','CEM II/A-S (بورتلاندي خبث أفران)'],['CEM II/B-S','CEM II/B-S (بورتلاندي خبث أفران)'],['CEM II/A-D','CEM II/A-D (بورتلاندي غبار سيليكا)'],['CEM II/A-P','CEM II/A-P (بورتلاندي بوزولاني)'],['CEM II/A-V','CEM II/A-V (بورتلاندي رماد متطاير)'],
 ['CEM II/A-L','CEM II/A-L (بورتلاندي حجر جيري)'],['CEM II/A-LL','CEM II/A-LL (بورتلاندي حجر جيري)'],
 ['CEM III/A','CEM III/A (خبث أفران)'],['CEM III/B','CEM III/B (خبث أفران)'],['CEM III/B-SR','CEM III/B-SR (خبث مقاوم للكبريتات)'],
 ['CEM IV/A-SR(P)','CEM IV/A-SR (P) (بوزولاني مقاوم للكبريتات)'],['CEM IV/A-SR(V)','CEM IV/A-SR (V) (رماد متطاير مقاوم للكبريتات)']];
E.CEMGRADES=['32.5','42.5','52.5'];
function isIII(t){return t==='CEM III/A'||t==='CEM III/B'||t==='CEM III/B-SR'}
function isLime(t){return t==='CEM II/A-L'||t==='CEM II/A-LL'}
function isIV(t){return t==='CEM IV/A-SR(P)'||t==='CEM IV/A-SR(V)'}
/* Table 2-1 types other than CEM I and the CEM I-SR types: clause 2-2-1 ب-6 to ب-8 (p. 2-2): central plants, w/c <= 0.50, grade >= 42.5 */
function isTbl21(t){return /^CEM (II|III|IV)/.test(t)}
/* Table 2-24 (p. 2-35): cement types accepted in each row. Row 2 splits at groundwater 500 ppm (CEM I only up to 500). */
E.sulfOK=function(t,row,gw){
 var I=t==='CEM I',S5=t==='CEM I-SR5',S3=t==='CEM I-SR3',III=isIII(t),IV=isIV(t),B=t==='CEM III/B-SR';
 if(row===1)return I||S5||S3||III||IV||B;
 if(row===2)return (gw>500?false:I)||S5||S3||III||IV||B;
 if(row===3)return S5||S3||III||IV||B;
 if(row===4||row===5)return S3||III||B;
 return B};
/* ---- freezing and thawing, clause 2-3-4-2-15 (p. 2-36): entrained air by volume, guide values ---- */
E.freezeAir=function(nms){return nms>40?4:nms>20?5:nms>15?6:nms>10?7:null};
E.FREEZE_REF='بند 2-3-4-2-15 ص 2-36 (قيم استرشادية)';

/* ---- limits that apply (tables 2-21..2-24 combined). Returns the strictest of each column. ---- */
E.limits=function(s){
 var st=s.structure||'reinforced',pre=st==='prestressed',rows=[],notes=[],wc=null,cem=0,fcu=0,cov=0,types=[],ins=false;
 var ct=s.cemType||'CEM I',III=isIII(ct);
 function add(o){rows.push(o);if(o.wc!=null)wc=wc==null?o.wc:Math.min(wc,o.wc);if(o.cem)cem=Math.max(cem,o.cem);if(o.fcu)fcu=Math.max(fcu,o.fcu);if(o.cov)cov=Math.max(cov,o.cov);}
 function tbl(T,key,ref,label,adj){var t=T[key];if(!t)return;
  if(st==='plain'&&T!==E.SEA){notes.push(label+': الجدول ('+ref+') للخرسانة المسلحة وسابقة الإجهاد، ولا حد للخرسانة العادية في هذا الجدول، فلم يُطبَّق.');return}
  var o={tab:ref,name:label+': '+t.ar,wc:t.wc,cem:t.cem,fcu:t.fcu,cov:pre?t.covP:t.cov,adj:''};
  if(adj){var A=adj(o);if(A)o.adj=A}
  add(o)}
 tbl(E.CARB,s.carbClass,E.CARB_REF,'كربنة');
 tbl(E.CHL,s.chlClass,E.CHL_REF,'كلوريدات',function(o){ /* note under Table 2-22: CEM III/A or III/B */
  if(ct==='CEM III/A'||ct==='CEM III/B'||ct==='CEM III/B-SR'){o.fcu=r1(o.fcu-2.5);o.cem-=25;o.wc=Math.round((o.wc+0.025)*1000)/1000;return 'مع CEM III: المقاومة ناقص 2.5 والأسمنت ناقص 25 وماء/أسمنت زائد 0.025 (هامش جدول 2-22)'}});
 tbl(E.SEA,s.seaClass,E.SEA_REF,'ماء بحر'); /* Table 2-23 (p. 2-34) has no CEM III or plain-concrete modification in ECP 203-2025 */
 var sr=E.sulfRow(s);
 if(sr>0){var R=E.SULF[sr],ci=dCol(n(s.maxAggSize)),o={tab:E.SULF_REF,name:'كبريتات: صف '+sr+' من الجدول (نوع الأسمنت المطلوب: '+R.type+')',wc:R.wc,cem:R.cem[ci],fcu:R.fcu,cov:0,adj:'أدنى أسمنت لعمود D = '+E.dColName(n(s.maxAggSize))+' مم'};
  add(o);ins=ins||R.ins;
  if(n(s.mgSO4)>1200){add({tab:E.SULF_REF+' (الهامش)',name:'كبريتات مغنسيوم أكثر من 1200 ppm',wc:E.SULF_MG.wc,cem:0,fcu:E.SULF_MG.fcu,cov:0,adj:'CEM III/B-SR أو CEM I-SR3 مع عزل دائم'});ins=true}}
 else if(n(s.mgSO4)>1200){add({tab:E.SULF_REF+' (الهامش)',name:'كبريتات مغنسيوم أكثر من 1200 ppm',wc:E.SULF_MG.wc,cem:0,fcu:E.SULF_MG.fcu,cov:0,adj:'CEM III/B-SR أو CEM I-SR3 مع عزل دائم'});ins=true}
 /* clause 2-3-4-2-14 (p. 2-36): pH below 5.5 */
 if(n(s.phEnv)>0&&n(s.phEnv)<5.5){add({tab:'بند 2-3-4-2-14 ص 2-36',name:'الأحماض: pH أقل من 5.5',wc:0.40,cem:400,fcu:40,cov:50,adj:'يلزم CEM III'})}
 /* clause 2-2-1 ب-7 (p. 2-2): cements of Table 2-1 (II, III, IV types), w/c not above 0.50 */
 if(isTbl21(ct))add({tab:'بند 2-2-1 ب-7 ص 2-2',name:'أنواع أسمنت جدول 2-1 (CEM II وIII وIV): '+ct,wc:0.50,cem:0,fcu:0,cov:0,adj:''});
 /* clause 2-3-4-3-2 (p. 2-36): abrasion */
 if(s.abrasion){add({tab:'بند 2-3-4-3-2 أ ص 2-36',name:'مقاومة البري والتآكل',wc:0.50,cem:0,fcu:30,cov:0,adj:''})}
 rows.forEach(function(r){r.en=(r.tab.indexOf('2-21')>=0?'Carbonation, Table 2-21 (p. 2-32)':r.tab.indexOf('2-22')>=0?'Chlorides, Table 2-22 (p. 2-33)':r.tab.indexOf('2-23')>=0?'Seawater, Table 2-23 (p. 2-34)':r.tab.indexOf('2-24')>=0?(r.name.indexOf('مغنسيوم')>=0?'Magnesium sulfate above 1200 ppm, note to Table 2-24 (p. 2-35)':'Sulfates, Table 2-24 (p. 2-35), row '+sr):r.tab.indexOf('2-3-4-2-14')>=0?'Acid attack pH below 5.5, cl. 2-3-4-2-14 (p. 2-36)':r.tab.indexOf('2-2-1')>=0?'Cements of Table 2-1 (CEM II, III, IV), cl. 2-2-1 b-7 (p. 2-2)':'Abrasion, cl. 2-3-4-3-2 (p. 2-36)')});
 return{wc:wc,cem:cem,fcu:fcu,cover:cov,rows:rows,notes:notes,insulation:ins,sulfRow:sr}};

/* ---- aggregate suitability, Tables 2-1 and 2-2 (pp. 2-3, 2-4) and Tables 2-3, 2-4 (pp. 2-5, 2-6) ---- */
E.aggRows=function(s){var out=[],pre=s.structure==='prestressed',cG=s.aggTypeC!=='crushed',fS=s.aggTypeF!=='crushed',ab=!!s.abrasion,fair=s.finishType==='fair';
 function R(name,val,lim,unit,ref,kind){if(!(val>0))return;out.push({name:name,val:val,lim:lim,unit:unit||'%',ref:ref,ok:kind==='min'?val>=lim:val<=lim})}
 R('مواد ناعمة مارة من منخل 63 ميكرون، ركام كبير',n(s.fines63C),cG?1:2.5,'%','جدول 2-2 ص 2-4');
 R('مواد ناعمة مارة من منخل 63 ميكرون، ركام صغير',n(s.fines63F),fS?2.5:4,'%','جدول 2-2 ص 2-4');
 R('طين وكتل قابلة للتفتت، ركام كبير',n(s.clayC),cG?1:3,'%','جدول 2-2 ص 2-4');
 R('طين وكتل قابلة للتفتت، ركام صغير',n(s.clayF),fS?3:5,'%','جدول 2-2 ص 2-4');
 R('معامل لوس أنجلوس',n(s.laLos),30,'%','جدول 2-2 ص 2-4');
 R('معامل التفلطح',n(s.flakiness),25,'%','جدول 2-2 ص 2-4');
 R('معامل الشكل (العصوية)',n(s.shapeIdx),30,'%','جدول 2-2 ص 2-4');
 R('امتصاص 24 ساعة، ركام كبير',n(s.coarseAbsorption),2.5,'%','جدول 2-2 ص 2-4 (هامش: الزيادة تؤخذ في الاعتبار في التصميم)');
 R('امتصاص 24 ساعة، ركام صغير',n(s.fineAbsorption),2,'%','جدول 2-2 ص 2-4 (هامش: الزيادة تؤخذ في الاعتبار في التصميم)');
 R('معامل الصدم',n(s.impactVal),ab?30:45,'%','جدول 2-2 ص 2-4');
 R('شوائب عضوية خفيفة الوزن، ركام كبير',n(s.orgC),fair?0.05:0.1,'%','جدول 2-2 ص 2-4');
 R('شوائب عضوية خفيفة الوزن، ركام صغير',n(s.orgF),fair?0.25:0.5,'%','جدول 2-2 ص 2-4');
 R('كلوريدات ذائبة في الماء، ركام كبير',n(s.clC),0.04,'%','جدول 2-3 ص 2-5');
 R('كلوريدات ذائبة في الماء، ركام صغير',n(s.clF),0.06,'%','جدول 2-3 ص 2-5');
 R('كبريتات SO3 الكلية، ركام كبير',n(s.so3C),0.4,'%','جدول 2-3 ص 2-5');
 R('كبريتات SO3 الكلية، ركام صغير',n(s.so3F),0.4,'%','جدول 2-3 ص 2-5');
 R('ثبات الحجم بكبريتات المغنسيوم، ركام كبير',n(s.mgC),18,'%','جدول 2-3 ص 2-5');
 R('ثبات الحجم بكبريتات المغنسيوم، ركام صغير',n(s.mgF),15,'%','جدول 2-3 ص 2-5');
 R('ثبات الحجم بكبريتات الصوديوم، ركام كبير',n(s.naC),12,'%','جدول 2-3 ص 2-5');
 R('ثبات الحجم بكبريتات الصوديوم، ركام صغير',n(s.naF),10,'%','جدول 2-3 ص 2-5');
 /* Table 2-4(a) (p. 2-6): alkali-silica. Mortar bar 14 d: <= 0.10 use, 0.10 to 0.20 run test 2, > 0.20 reject. C1293 1 year: >= 0.04 reject. Table 2-4(b) (p. 2-7): C586 at 28 d < 0.20 continue to 84 d, >= 0.20 run test 2 (C1105). Clause 2-2-2-2 ASR tables are 2-4(a) p. 2-6 and 2-4(b) p. 2-7. */
 var mb=n(s.asrBar),cc=n(s.asrC1293),c586=n(s.carbC586);
 if(mb>0)out.push({name:'التفاعل القلوي السيليسي: منشور المونة المعجل 14 يوم',val:mb,lim:0.10,unit:'%',ref:'جدول 2-4 أ ص 2-6',ok:mb<=0.10,mid:mb>0.10&&mb<=0.20,note:mb>0.10&&mb<=0.20?'بين 0.10 و0.20%: يجرى الاختبار رقم 2 (منشور الخرسانة C1293)':mb>0.20?'أكثر من 0.20%: يُرفض الركام':''});
 if(cc>0)out.push({name:'التفاعل القلوي السيليسي: منشور الخرسانة C1293 (سنة)',val:cc,lim:0.04,unit:'%',ref:'جدول 2-4 أ ص 2-6',ok:cc<0.04,note:cc>=0.04?'0.04% أو أكثر: يُرفض الركام':''});
 if(c586>0)out.push({name:'التفاعل القلوي الكربوناتي: أسطوانة الصخر C586',val:c586,lim:0.20,unit:'%',ref:'جدول 2-4 ب ص 2-7',ok:c586<0.20,mid:c586>=0.20,note:c586>=0.20?'0.20% أو أكثر عند 28 يوم: يُجرى الاختبار رقم 2 (منشور الخرسانة C1105)':''});
 return out.map(E.en)};

/* ---- mixing water, clause 2-2-3 (pp. 2-7, 2-8). Limits in g/L as printed. ---- */
E.waterRows=function(s){var out=[];
 function R(name,val,lim,unit,ref,kind){if(!(val>0))return;var ok=kind==='min'?val>=lim:kind==='abs'?Math.abs(val)<=lim:val<=lim;out.push({name:name,val:val,lim:lim,unit:unit,ref:ref,ok:ok,kind:kind||'max'})}
 R('الأملاح الكلية الذائبة (T.D.S)',n(s.wTDS),2.00,'جم/لتر','بند 2-2-3 أ ص 2-7');
 R('الكلوريدات Cl',n(s.wCl),0.50,'جم/لتر','بند 2-2-3 أ ص 2-7');
 R('الكبريتات SO3',n(s.wSO3),0.30,'جم/لتر','بند 2-2-3 أ ص 2-7');
 R('الكربونات والبيكربونات',n(s.wCarb),1.00,'جم/لتر','بند 2-2-3 أ ص 2-7');
 R('كبريتيد الصوديوم',n(s.wNaS),0.10,'جم/لتر','بند 2-2-3 أ ص 2-7');
 R('المواد العضوية',n(s.wOrg),0.20,'جم/لتر','بند 2-2-3 أ ص 2-7');
 R('المواد غير العضوية (طين ومواد عالقة)',n(s.wInorg),2.00,'جم/لتر','بند 2-2-3 أ ص 2-7');
 R('الأس الهيدروجيني pH (لا يقل عن)',n(s.wPH),7.00,'','بند 2-2-3 ب ص 2-7','min');
 R('زمن الشك الابتدائي (لا يقل عن)',n(s.wSetI),45,'دقيقة','بند 2-2-3 ج ص 2-7','min');
 R('فرق زمن الشك الابتدائي عن الماء المقطر',Math.abs(n(s.wSetIdiff)),25,'%','بند 2-2-3 ج ص 2-7','max');
 R('زمن الشك النهائي',n(s.wSetF),12,'ساعة','بند 2-2-3 د ص 2-7');
 R('فرق زمن الشك النهائي عن الماء المقطر',Math.abs(n(s.wSetFdiff)),25,'%','بند 2-2-3 د ص 2-7','max');
 R('مقاومة مونة 7 أيام نسبة إلى الماء المقطر (لا تقل عن)',n(s.wMort7),90,'%','بند 2-2-3 هـ ص 2-7','min');
 return out.map(E.en)};

/* ---- structural / mix warnings (live checks). Each: {l:'error'|'warn'|'info', t:text} ---- */
E.checks=function(s){var a=[],st=s.structure||'reinforced',T=E.target(s),fcu=T.fcu,ct=s.cemType||'CEM I',L=E.limits(s),nms=n(s.maxAggSize);
 /* grade, clause 2-3-2-1 and Table 2-13 */
 if(n(s.targetStrength)>0){
  if(fcu>E.MAXGRADE)a.push({l:'error',t:'fcu = '+fcu+' ن/مم² أعلى من الحد الأقصى للرتبة 60 (بند 2-3-2-1 ص 2-21)'});
  var mg=E.minGrade(s),gl=E.gradesFor(s),fyTxt=st==='reinforced'?' (fy '+(s.steelFy==='500'?'أكبر من 420 حتى 500':s.steelFy==='600'?'أكبر من 500 حتى 600':s.steelFy==='700'?'أكبر من 600 حتى 700':'حتى 420')+' ن/مم²)':'';
  if(fcu<mg)a.push({l:'error',t:'fcu = '+fcu+' ن/مم² أقل من الحد الأدنى لرتبة '+(E.STRUCT.filter(function(x){return x[0]===st})[0][1])+fyTxt+' وهو '+mg+' (بند 2-3-2-1 ص 2-21، جدول 2-13 ص 2-22)'});
  else if(gl&&gl.indexOf(Math.round(fcu*10)/10)<0&&fcu<=E.MAXGRADE)a.push({l:'warn',t:'fcu = '+fcu+' ليست من الرتب المسموحة: '+gl.join(' و ')+' (جدول 2-13 ص 2-22)'});
  if(s.specimen&&s.specimen!=='cube150'&&fcu>0)a.push({l:'info',t:'الإدخال على عينة غير مكعب 150 مم: حُوِّل بمعامل جدول 2-14 ص 2-22 (×'+specFactor(s.specimen)+') ليصير fcu = '+fcu+' ن/مم²'});
  if(fcu>40)a.push({l:'warn',t:'معاملات جدول 2-14 صالحة للرتب حتى 40 ن/مم² (هامش الجدول). فوق 40 يلزم اختبار عملي، وتحويل مقاومة ACI (أسطوانة) داخل الحساب تقريبي'});
  if(L.fcu>0&&fcu<L.fcu-1e-9)a.push({l:'error',t:'fcu = '+fcu+' أقل من الحد الأدنى لبيئة التعرض '+L.fcu+' ن/مم² (بند 2-3-4-2-9 ص 2-30 مع جداول 2-21 إلى 2-24)'});
 }
 if(T.kind==='nodata'&&n(s.prevCount)>0&&n(s.prevCount)<40)a.push({l:'info',t:'عدد النتائج السابقة '+n(s.prevCount)+' أقل من 40: لا يُعتد بـ S، وتؤخذ M من جدول 2-30 للحالة بدون بيانات'});
 if(n(s.prevCount)>=40&&!(n(s.stdDev)>0))a.push({l:'warn',t:'أدخلت 40 نتيجة أو أكثر بدون الانحراف المعياري S: حُسبت M بدون بيانات. أدخل S'});
 if(n(s.prevCount)>=40&&n(s.stdDev)>0)a.push({l:'info',t:'شرط استخدام S: 40 نتيجة متتابعة على الأقل من خلطات مماثلة خلال 12 شهراً بنفس المواد وظروف الإنتاج، ومقاومتها في حدود ±5 ن/مم² من fcu (بند 2-4-2-2 ص 2-43)'});
 /* exposure on plain concrete */
 L.notes.forEach(function(t){a.push({l:'info',t:t})});
 /* cement type, clause 2-2-1 */
 var anyAgg=!!(s.carbClass&&s.carbClass!=='none'||s.chlClass&&s.chlClass!=='none'||s.seaClass&&s.seaClass!=='none'||L.sulfRow>0||n(s.phEnv)>0&&n(s.phEnv)<7);
 var harsh=!!(s.chlClass&&s.chlClass!=='none'||s.seaClass&&s.seaClass!=='none'||L.sulfRow>0||n(s.phEnv)>0&&n(s.phEnv)<5.5);
 var chlSea=!!(s.chlClass&&s.chlClass!=='none'||s.seaClass&&s.seaClass!=='none');
 if(isTbl21(ct)){
  if(s.cemGrade&&parseFloat(s.cemGrade)<42.5)a.push({l:'error',t:'أسمنت جدول 2-1 ('+ct+'): رتبة الأسمنت لا تقل عن 42.5 (بند 2-2-1 ب-8 ص 2-2)'});
  a.push({l:'info',t:'أسمنت '+ct+': يُستخدم في محطات الخلط المركزية ذات الضبط المنتظم للجودة فقط، وماء/أسمنت لا يزيد على 0.50 (بند 2-2-1 ب-6 إلى ب-8 ص 2-2، طُبِّق حد 0.50 تلقائياً)'});
  if(ct==='CEM III/A'||ct==='CEM III/B')a.push({l:'info',t:'CEM III/A و III/B: بطء اكتساب المقاومة المبكرة، تُؤخذ احتياطات عند حساب زمن فك الشدات (بند 2-2-1 ب-9 ص 2-2)'})}
 if(ct==='CEM II/A-D'&&st!=='prestressed')a.push({l:'error',t:'CEM II/A-D (غبار السيليكا) يقتصر على الخرسانة سابقة الإجهاد (بند 2-2-1 ب ص 2-1)'});
 if(isLime(ct)&&(harsh||s.soilContact))a.push({l:'error',t:'أسمنت الحجر الجيري لا يستخدم في الأساسات أو الأعمال الملامسة للتربة أو المنشآت الساحلية أو البيئة العدوانية (بند 2-2-1 ب ص 2-1 وبنود 2-3-4-2-11 و2-3-4-2-12 ص 2-31 و2-33)'});
 if(chlSea&&(isLime(ct)||ct==='CEM II/A-P'||isIV(ct)))a.push({l:'error',t:'الكلوريدات وماء البحر: لا يُسمح بـ CEM II/A-L وII/A-LL وII/A-P وIV/A-SR (بنود 2-3-4-2-11 و2-3-4-2-12 ص 2-31 و2-33)'});
 if(isIV(ct)&&(chlSea||(L.sulfRow>0&&chlSea)))a.push({l:'error',t:'CEM IV/A-SR غير مسموح في المنشآت المعرضة للكلوريدات أو للهجوم المزدوج كلوريدات وكبريتات (بند 2-2-1 ز ص 2-3)'});
 if(isIV(ct)&&n(s.mgSO4)>1200)a.push({l:'error',t:'كبريتات مغنسيوم أكثر من 1200 ppm: CEM III/B-SR أو CEM I-SR3 فقط (هامش جدول 2-24 ص 2-35)'});
 if(s.cemGrade&&parseFloat(s.cemGrade)<42.5&&L.sulfRow>0)a.push({l:'warn',t:'جدول 2-24: كل رتب الأسمنت 42.5 (ص 2-35)'});
 if(chlSea&&(ct==='CEM I'||isIII(ct)||ct==='CEM I-SR3'||ct==='CEM I-SR5')&&!isIII(ct)){
  a.push({l:'info',t:'الكلوريدات وماء البحر: يستخدم CEM I أو CEM III، ويفضل CEM III/A أو III/B مع دورات البلل والجفاف (بنود 2-3-4-2-11 و2-3-4-2-12 ص 2-31 و2-33)'})}
 if(L.sulfRow>0){var R=E.SULF[L.sulfRow];
  if(!E.sulfOK(ct,L.sulfRow,n(s.sulfGW)))a.push({l:'error',t:'الكبريتات (صف '+L.sulfRow+'): الجدول 2-24 ص 2-35 يطلب '+R.type+' ونوع الأسمنت المختار '+ct});
  if(s.cemGrade&&false){}
  if(R.ins)a.push({l:'warn',t:'الكبريتات (صف '+L.sulfRow+'): يلزم عزل دائم للخرسانة (جدول 2-24 ص 2-35)'});
  if(n(s.mgSO4)>1200)a.push({l:'warn',t:'كبريتات مغنسيوم أكثر من 1200 ppm: CEM III/B-SR أو CEM I-SR3 وماء/أسمنت لا يزيد على 0.35 ومقاومة 55 وعزل دائم (هامش جدول 2-24 ص 2-35)'});
 }
 if(n(s.phEnv)>0&&n(s.phEnv)<5.5){if(!isIII(ct))a.push({l:'error',t:'pH أقل من 5.5: يلزم CEM III بأسمنت لا يقل عن 400 كجم/م³ وماء/أسمنت لا يزيد على 0.40 وغطاء 50 مم ومقاومة 40 (بند 2-3-4-2-14 ص 2-36)'});else a.push({l:'info',t:'pH أقل من 5.5: غطاء خرساني لا يقل عن 50 مم (بند 2-3-4-2-14 ص 2-36)'})}
 else if(n(s.phEnv)>=5.5&&n(s.phEnv)<7)a.push({l:'info',t:'pH أقل من 7: انتبه لهجوم الأحماض، زد الأسمنت وخفض ماء/أسمنت (بند 2-3-4-2-13 و2-3-4-2-14 ص 2-34 و2-36)'});
 a.push({l:'info',t:'لا يُسمح بخلط أكثر من نوع أو رتبة أسمنت في نفس الخلطة (بند 2-2-1 د ص 2-2)'+'. كلوريد الأسمنت: لا يزيد على 0.04% من وزن الأسمنت في السابقة الإجهاد (شد سابق، ولاحق غير متماسك، والجراوت) وعلى 0.10% في المسلحة والسابقة الإجهاد لاحقة الشد المتماسكة (بند 2-2-1 هـ ص 2-2)'});
 if(L.cover>0)a.push({l:'info',t:'الغطاء الخرساني الأدنى لبيئة التعرض: '+L.cover+' مم (جداول 2-21 إلى 2-23، بند 2-3-4-2-7 ص 2-30). مرجع للتصميم الإنشائي وليس جزءاً من حساب الخلطة'});
 /* temperature, clause 2-3-1-6 (p. 2-20) */
 if(n(s.concTemp)>35)a.push({l:'warn',t:'درجة حرارة الخرسانة '+n(s.concTemp)+' م أعلى من 35 م عند الخلط والصب (بند 2-3-1-6 ص 2-21). راجع مواصفات الأجواء الحارة (بند 2-6 ص 2-46)'});
 /* aggregate size, clause 2-2-2-1 و and ز (p. 2-3) */
 if(nms>0){
  var lim=st==='prestressed'?25:38;
  if(st!=='plain'&&nms>lim)a.push({l:'error',t:'أكبر مقاس اعتباري للركام '+nms+' مم يتجاوز '+lim+' مم ('+(st==='prestressed'?'سابقة الإجهاد':'الخرسانة المسلحة')+') (بند 2-2-2-1 ز ص 2-3)'});
  var md=n(s.minDim),sl=n(s.slabThk),bs=n(s.barSpace);
  if(md>0&&nms>md/5)a.push({l:'error',t:'المقاس '+nms+' مم أكبر من خُمس أصغر بُعد للقطاع ('+(md/5)+' مم) (بند 2-2-2-1 و ص 2-3)'});
  if(sl>0&&nms>sl/3)a.push({l:'error',t:'المقاس '+nms+' مم أكبر من ثُلث سمك البلاطة ('+r1(sl/3)+' مم) (بند 2-2-2-1 و ص 2-3)'});
  if(bs>0&&nms>bs*0.75)a.push({l:'error',t:'المقاس '+nms+' مم أكبر من ثلاثة أرباع المسافة الخالصة بين الأسياخ ('+r1(bs*0.75)+' مم) (بند 2-2-2-1 و ص 2-3)'});
  if(s.abrasion&&nms>25)a.push({l:'error',t:'مقاومة البري: المقاس الاعتباري الأكبر لا يزيد على 25 مم (بند 2-3-4-3-2 أ-2 ص 2-36)'});
 }
 if(st==='prestressed'&&n(s.finenessModulus)>0&&n(s.finenessModulus)<2.6)a.push({l:'error',t:'معيار نعومة الرمل '+n(s.finenessModulus)+' أقل من 2.6 في الخرسانة سابقة الإجهاد (بند 2-2-2-1 د ص 2-3)'});
 /* abrasion */
 if(s.abrasion){
  if(fcu>0&&fcu<30)a.push({l:'error',t:'مقاومة البري: رتبة لا تقل عن 30 ن/مم² (بند 2-3-4-3-2 أ ص 2-36)'});
  if(s.slump&&s.slump!=='25-50')a.push({l:'warn',t:'مقاومة البري: الهبوط لا يزيد على 75 مم (بند 2-3-4-3-2 أ-4 ص 2-37). الشريحة المختارة '+s.slump+' مم تتجاوز ذلك'});
  a.push({l:'info',t:'مقاومة البري: هواء محبوس لا يزيد على 3% (أ-6)، والتأكد من معامل لوس أنجلوس والصدم في الرصف والمطارات (أ-3)، ومعالجة 7 أيام متصلة على الأقل (و) (بند 2-3-4-3-2 ص 2-36 و2-37)'})}
 /* freezing */
 if(s.freezeThaw){var fa=E.freezeAir(nms);
  a.push({l:'info',t:fa==null?'التجمد والذوبان: لا قيمة في الكود لمقاس 10 مم أو أقل (بند 2-3-4-2-15 ص 2-36)، استُخدمت قيمة ACI ويحددها المهندس الاستشاري':'التجمد والذوبان: هواء محبوس '+fa+'% بالحجم لمقاس '+nms+' مم (بند 2-3-4-2-15 ص 2-36، قيم استرشادية يقررها المهندس الاستشاري)'});
  if(s.airEntrained===false||true){}}
 /* aggregate suitability */
 E.aggRows(s).forEach(function(r){if(!r.ok)a.push({l:r.val>0&&r.mid?'warn':'error',t:'ركام غير مطابق: '+r.name+' = '+r.val+r.unit+' ('+(r.lim?'الحد '+r.lim+r.unit:'')+') '+r.ref+(r.note?'. '+r.note:'')});else if(r.mid)a.push({l:'warn',t:r.name+' = '+r.val+r.unit+': '+r.note+' ('+r.ref+')'})});
 /* water */
 var W=E.waterRows(s);
 W.forEach(function(r){if(!r.ok)a.push({l:'error',t:'ماء الخلط غير مطابق: '+r.name+' = '+r.val+' '+r.unit+' (الحد '+r.lim+' '+r.unit+') '+r.ref})});
 if(s.waterSource==='sea'){
  if(st!=='plain')a.push({l:'error',t:'ماء البحر لا يسمح باستخدامه إطلاقاً في خلط الخرسانة المسلحة وسابقة الإجهاد أو التي تحتوي معادن (بند 2-2-3 ص 2-8)'});
  else a.push({l:'warn',t:'ماء البحر للخرسانة العادية بدون تسليح ولا معادن عند الضرورة فقط، بشرط ألا تزيد الكبريتات على 0.30 جم/لتر SO3 (بند 2-2-3 ص 2-8)'})}
 if(s.waterSource==='other'&&!W.length)a.push({l:'info',t:'ماء الخلط غير ماء الشرب: يلزم تحليل (بند 2-2-3 أ إلى هـ ص 2-7) وإدخال النتائج في قسم ماء الخلط. الماء المستخدم في التصميم هو نفس ماء الموقع'});
 if(s.waterSource==='potable')a.push({l:'info',t:'ماء الشرب: لا يلزم تحليل (بند 2-2-3 ص 2-7). يجب استخدام نفس نوع الماء في الخلطات التجريبية والتأكيدية وعند التنفيذ'});
 return a};

/* ---- confirmatory mix, clause 2-4-3-2 (p. 2-45) ---- */
E.confirm=function(fcu,fm,c28,early,trialMean){
 var res={rows:[],ok:null,n28:c28.length,nEarly:early.length};
 if(c28.length<6){res.rows.push({t:'عدد مكعبات 28 يوم',en:'28-day cubes count (minimum 6)',v:c28.length,lim:'6 على الأقل',ok:false,ref:'بند 2-4-3-2 ص 2-45'});res.ok=false;return res}
 var m=c28.reduce(function(a,b){return a+b},0)/c28.length,mx=Math.max.apply(null,c28),mn=Math.min.apply(null,c28),add=fcu<20?5.5:fcu<40?6.0:6.5;
 res.mean=m;
 res.rows.push({t:'إجمالي عدد المكعبات',v:c28.length+early.length,lim:'9 على الأقل (يجوز اختبار 3 منها مبكراً)',ok:c28.length+early.length>=9,ref:'بند 2-4-3-2 ص 2-44'});
 res.rows.push({t:'متوسط مقاومة 28 يوم (لعدد '+c28.length+' مكعب) لا يقل عن 95% من fm',v:r1(m)+' ن/مم²',lim:r1(0.95*fm)+' (0.95 × '+r1(fm)+')',ok:m>=0.95*fm-1e-9,ref:'بند 2-4-3-2 (1) ص 2-45'});
 res.rows.push({t:'متوسط 28 يوم لا يقل عن fcu + '+add,v:r1(m)+' ن/مم²',lim:r1(fcu+add)+' ('+fcu+' + '+add+')',ok:m>=fcu+add-1e-9,ref:'بند 2-4-3-2 (1) ص 2-45 مع جدول 2-30'});
 res.rows.push({t:'أقل مكعب منفرد لا يقل عن 1.05 × fcu',v:r1(mn)+' ن/مم²',lim:r1(1.05*fcu),ok:mn>=1.05*fcu-1e-9,ref:'بند 2-4-3-2 (2) ص 2-45'});
 res.rows.push({t:'الفرق بين أكبر وأصغر مكعب لا يزيد على 10% من المتوسط',v:r1(mx-mn)+' ن/مم² ('+((mx-mn)/m*100).toFixed(1)+'%)',lim:r1(0.1*m)+' (10% من '+r1(m)+')',ok:(mx-mn)<=0.1*m+1e-9,ref:'بند 2-4-3-2 (3) ص 2-45'});
 if(trialMean>0)res.rows.push({t:'مقارنة متوسط الخلطة التجريبية 28 يوم مع fm',v:r1(trialMean)+' ن/مم²',lim:'مقارنة فقط مع fm = '+r1(fm),ok:null,ref:'بند 2-4-3-1 (5) ص 2-44'});
 var EN=['Total number of cubes (minimum 9)','28-day mean not less than 95% of fm','28-day mean not less than fcu + '+add,'Lowest single cube not less than 1.05 x fcu','Max minus min cube not more than 10% of the mean','Trial mix 28-day mean compared with fm'];
 res.rows.forEach(function(r,i){if(!r.en)r.en=EN[i]});
 res.ok=res.rows.every(function(r){return r.ok!==false});return res};

/* ---- Chapter 8: strength acceptance and control (used by stats.html) ---- */
E.CH8={};
/* clause 8-8 (p. 8-10, 2025: 20%): a test result is the mean of at least 3 cubes from one batch; cubes more than 20% from the batch mean are dropped. */
E.CH8.dropOutliers=function(a){if(a.length<3)return{kept:a,dropped:[]};var m=a.reduce(function(x,y){return x+y},0)/a.length,k=[],d=[];a.forEach(function(v){(Math.abs(v-m)>0.20*m?d:k).push(v)});return{kept:k,dropped:d}};
/* Table 8-4: d by number of cubes. n = 2 only after one cube of a 3-cube group was dropped (footnote). */
E.CH8.D={2:1.128,3:1.693,4:2.059,5:2.326,6:2.534};
/* Table 8-3 (overall V, %), Table 8-5 (within batch V1, %), Table 8-6 (between batches V2, %). Lower bounds: excellent, very good, good, acceptable. */
E.CH8.GRADES=['ممتاز','جيد جداً','جيد','مقبول','ضعيف'];
E.CH8.T83=[8,11,14,17];E.CH8.T85=[3.5,4.5,6.0,7.5];E.CH8.T86=[7.5,10.0,12.5,15.0];
E.CH8.grade=function(v,lim){for(var i=0;i<lim.length;i++)if(v<lim[i])return i;return 4};
/* Table 8-7 (p. 8-14): minimum overall grade by structure class, normal / aggressive environment (index into GRADES). */
E.CH8.T87=[
 {ar:'منشآت حيوية (بيارات، أنفاق، سدود، محطات صرف ومياه شرب، مستشفيات، محطات قوى، مطارات، جراجات عامة)',normal:1,aggr:1},
 {ar:'مبانٍ تعليمية وإدارية ومراكز تجارية ودور عبادة ومحطات وقود ومبانٍ حكومية وطرق خرسانية',normal:2,aggr:1},
 {ar:'مبانٍ سكنية ومنشآت خرسانية أخرى',normal:3,aggr:2}];
E.CH8.T87_REF='جدول 8-7 ص 8-14';

E.EN={"مواد ناعمة مارة من منخل 63 ميكرون، ركام كبير": "Fines passing 63 um, coarse aggregate", "مواد ناعمة مارة من منخل 63 ميكرون، ركام صغير": "Fines passing 63 um, fine aggregate", "طين وكتل قابلة للتفتت، ركام كبير": "Clay lumps and friable particles, coarse", "طين وكتل قابلة للتفتت، ركام صغير": "Clay lumps and friable particles, fine", "معامل لوس أنجلوس": "Los Angeles abrasion loss", "معامل التفلطح": "Flakiness index", "معامل الشكل (العصوية)": "Shape index", "امتصاص 24 ساعة، ركام كبير": "Water absorption 24 h, coarse", "امتصاص 24 ساعة، ركام صغير": "Water absorption 24 h, fine", "معامل الصدم": "Impact value", "شوائب عضوية خفيفة الوزن، ركام كبير": "Light organic impurities, coarse", "شوائب عضوية خفيفة الوزن، ركام صغير": "Light organic impurities, fine", "كلوريدات ذائبة في الماء، ركام كبير": "Water-soluble chloride Cl, coarse", "كلوريدات ذائبة في الماء، ركام صغير": "Water-soluble chloride Cl, fine", "كبريتات SO3 الكلية، ركام كبير": "Total sulfate SO3, coarse", "كبريتات SO3 الكلية، ركام صغير": "Total sulfate SO3, fine", "ثبات الحجم بكبريتات المغنسيوم، ركام كبير": "Soundness, magnesium sulfate, coarse", "ثبات الحجم بكبريتات المغنسيوم، ركام صغير": "Soundness, magnesium sulfate, fine", "ثبات الحجم بكبريتات الصوديوم، ركام كبير": "Soundness, sodium sulfate, coarse", "ثبات الحجم بكبريتات الصوديوم، ركام صغير": "Soundness, sodium sulfate, fine", "التفاعل القلوي السيليسي: منشور المونة المعجل 14 يوم": "Alkali-silica reaction: accelerated mortar bar, 14 d", "التفاعل القلوي السيليسي: منشور الخرسانة C1293 (سنة)": "Alkali-silica reaction: concrete prism C1293, 1 year", "التفاعل القلوي الكربوناتي: أسطوانة الصخر C586": "Alkali-carbonate reaction: rock cylinder C586", "الأملاح الكلية الذائبة (T.D.S)": "Total dissolved solids (T.D.S)", "الكلوريدات Cl": "Chloride Cl", "الكبريتات SO3": "Sulfate SO3", "الكربونات والبيكربونات": "Carbonates and bicarbonates", "كبريتيد الصوديوم": "Sodium sulfide", "المواد العضوية": "Organic matter", "المواد غير العضوية (طين وعالقة)": "Inorganic matter (clay, suspended)", "الأس الهيدروجيني pH (لا يقل عن)": "pH (minimum)", "زمن الشك الابتدائي (لا يقل عن)": "Initial setting time (minimum)", "فرق زمن الشك الابتدائي عن الماء المقطر": "Initial set difference from distilled water", "زمن الشك النهائي": "Final setting time (maximum)", "فرق زمن الشك النهائي عن الماء المقطر": "Final set difference from distilled water", "مقاومة مونة 7 أيام نسبة إلى الماء المقطر (لا تقل عن)": "7-day mortar strength vs distilled water (minimum)"};
E.en=function(r){r.en=E.EN[r.name]||r.name;return r};
E.enRef=function(r){var m={'أ':'a','ب':'b','ج':'c','د':'d','هـ':'e','و':'f','ز':'g'};return String(r).replace(/\s*\([^)]*[\u0600-\u06FF][^)]*\)/g,'').replace(/جدول/g,'Table').replace(/بند/g,'cl.').replace(/ص\s/g,'p. ').replace(/(\d)\s(هـ|[أبجدوز])(?=[\s\-)]|$)/g,function(x,d,l){return d+' '+m[l]}).replace(/\s*\(الهامش\)/,' note')};
g.ECP=E;
})(window);
