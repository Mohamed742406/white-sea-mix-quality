/* Lab-form compressive strength report (ASTM C39/C39M with C143 slump and C1064 temperature), layout after the lab's own form.
   Data: cylinder rows saved by the C39 page (cc-c39), project info and f'c from the page (CCLive.extract), extra header fields from the panel (cc-labform-c39).
   Formulas follow the C39 page: area = pi/4 d^2, strength = load x 1000 / area, L/D factor by interpolation (C39/C39M 9.2, as on the page),
   density = mass / (area x length) shown to the nearest 10 kg/m3, kg/cm2 = MPa x 10.197, percent = strength / specified strength x 100. */
(function(){
var KEY='cc-labform-c39';
var F=[['docNo','Document No.'],['issue','Issue Date'],['rev','Rev.'],['revDate','Rev. Date'],['reportNo','Report No.'],['revNo','Rev. No.'],
 ['client','Client*'],['ref','REF.'],['location','Location*'],['sampling','Sampling Method*'],['receipt','Sample Receipt Date'],['source','Source*'],['permit','Permit No.*'],['venue','Testing Venue'],['material','Material Description'],
 ['reporting','Reporting Date'],['cement','Cement Content* (kg/m3)'],['ctype','Type of Cement*'],['spec28','Spec. 28 Days Strength* (MPa)'],['spec7','Spec. 07 Days Strength (MPa)'],['temp','Concrete Temp. (C, C1064)'],['slump','Slump (mm, C143)'],['struct','Type of Structure / Location']];
function ld(){try{var o=JSON.parse(CCk.g(KEY)||'{}');return o&&typeof o==='object'?o:{}}catch(e){return {}}}
function sv(o){try{CCk.s(KEY,JSON.stringify(o))}catch(e){}}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function num(v){var n=parseFloat(String(v==null?'':v).replace(/[٠-٩]/g,function(c){return c.charCodeAt(0)-1632}).replace(',','.'));return isFinite(n)?n:NaN}
function dmy(s){var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s||''));return m?m[3]+'/'+m[2]+'/'+m[1]:(s||'')}
function today(){var d=new Date();return ('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)+'/'+d.getFullYear()}
/* C39/C39M 9.2 table: L/D 1.75, 1.50, 1.25, 1.00 -> 0.98, 0.96, 0.93, 0.87 (same as the C39 page); no factor at 1.75 or above */
var LDT=[[1.00,0.87],[1.25,0.93],[1.50,0.96],[1.75,0.98]];
function mvv(x){var v=num(x);return isFinite(v)&&v>0?v:NaN}
function Dm(r){var a=mvv(r.d1),b=mvv(r.d2);return isFinite(a)&&isFinite(b)?(a+b)/2:num(r.dia)}
function Lm(r){var a=mvv(r.h1),b=mvv(r.h2),c=mvv(r.h3);return isFinite(a)&&isFinite(b)&&isFinite(c)?(a+b+c)/3:num(r.len)}
function ldv(r){var L=Lm(r),D=Dm(r);return isFinite(L)&&L>0&&D>0?L/D:NaN}
function corr(r){var x=ldv(r);if(!isFinite(x)||x>=1.75||x<1)return 1;for(var i=0;i<LDT.length-1;i++){if(x<=LDT[i+1][0]){var a=LDT[i],b=LDT[i+1];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])}}return 1}
function rows(){try{var c=JSON.parse(CCk.g('cc-c39')||'{}');return Array.isArray(c.rows)?c.rows:[]}catch(e){return []}}
function pv(proj,k){var r=(proj||[]).filter(function(x){return String(x[0]).toLowerCase()===k.toLowerCase()})[0];return r?String(r[1]||''):''}
function pre(proj){var o={};[['client','Client'],['location','Location'],['sampling','Sampling Method'],['source','Source'],['permit','Permit No.'],['ref','REF.'],['cement','Cement Content (kg/m3)'],['ctype','Cement Type'],['spec7','Spec. 7-day strength (MPa)']].forEach(function(p){var v=pv(proj,p[1]);if(v)o[p[0]]=v});return o}
function build(ctx,done){
 try{
  var data=window.CCLive.extract(),proj=data.proj.concat(window.CC_customFields?window.CC_customFields():[]),env=data.env;
  var P=Object.assign({},pre(proj),ld());
  var fc='';data.blocks.forEach(function(b){if(b.kind==='kv')b.items.forEach(function(x){if(/^f'c \(MPa\)/.test(String(x[0]).trim()))fc=String(x[1]||'')})});
  if(!P.spec28&&fc)P.spec28=fc;
  var all=rows().filter(function(r){return isFinite(num(r.load))&&num(r.load)>0}),ages=[];
  all.forEach(function(r){var a=num(r.age);if(ages.indexOf(a)<0)ages.push(a)});ages.sort(function(a,b){return a-b});
  var age=ctx.age!=null&&ctx.age!==''?num(ctx.age):(ages.length?ages[ages.length-1]:NaN);
  var R=all.filter(function(r){return num(r.age)===age});
  var s28=num(P.spec28),s7=num(P.spec7),spec=(age===7&&isFinite(s7))?s7:s28;
  var env0=function(k){var r=env.filter(function(x){return String(x[0]).indexOf(k)===0})[0];return r?String(r[1]||''):''};
  var rep=function(k,d){return esc(P[k]!=null&&P[k]!==''?P[k]:(d||'-'))};
  var lab=pv(proj,'Laboratory');
  var tested=R.length?R[0].date:'',cast=R.length?(R[0].cast||''):'';
  var body='',sm=0,sp=0,sk=0,n=0;
  R.forEach(function(r,i){
   var D=Dm(r),L=Lm(r),A=Math.PI/4*D*D,raw=num(r.load)*1000/A,f=corr(r),s=raw*f,w=num(r.wt);
   var den=(isFinite(w)&&w>0&&isFinite(L)&&L>0)?String(Math.round(w*1e6/(A*L)/10)*10):'';
   var pc=isFinite(spec)&&spec>0?Math.round(s/spec*100)+'%':'';
   sm+=s;sk+=s*10.197;if(isFinite(spec)&&spec>0)sp+=s/spec*100;n++;
   body+='<tr><td>'+esc(r.pour||String(i+1))+'</td>'+(i===0?'<td rowspan="@N@" class="st">'+esc(P.struct||'')+'</td>':'')+'<td>'+(isFinite(L)?L.toFixed(2):'')+'</td><td>'+D.toFixed(2)+'</td><td>'+(isFinite(ldv(r))?ldv(r).toFixed(2):'')+'</td><td>'+f.toFixed(2)+'</td><td>'+A.toFixed(1)+'</td><td>'+(isFinite(w)?w:'')+'</td><td>'+den+'</td><td>'+num(r.load).toFixed(1)+'</td><td>'+(s*10.197).toFixed(1)+'</td><td>'+s.toFixed(1)+'</td><td>'+(r.mode?'Type-'+esc(r.mode):'')+'</td><td class="pc">'+pc+'</td></tr>'});
  var total=Math.max(10,R.length);
  for(var k=R.length;k<total;k++)body+='<tr class="e"><td></td>'+(k===0?'<td rowspan="@N@" class="st">'+esc(P.struct||'')+'</td>':'')+'<td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>';
  body=body.split('@N@').join(String(total));
  var avg=n?'<tr class="av"><td colspan="10" style="text-align:right">Avg. Strength:</td><td>'+(sk/n).toFixed(1)+'</td><td>'+(sm/n).toFixed(1)+'</td><td>&mdash;&mdash;</td><td class="pc">'+(isFinite(spec)&&spec>0?Math.round(sp/n)+'%':'')+'</td></tr>':'<tr class="av"><td colspan="10" style="text-align:right">Avg. Strength:</td><td></td><td></td><td></td><td></td></tr>';
  var S=ctx.sig||{},roles=(S.roles&&S.roles.some(function(x){return x}))?S.roles:['Reported By','Reviewed By','Approved By'];
  var sg=[0,1,2].map(function(i){return '<div class="sg"><b>'+esc(roles[i]||'')+':</b>'+((S.imgs&&S.imgs[i])?'<img src="'+S.imgs[i]+'" alt="">':'<div class="sp"></div>')+'<u>'+esc((S.names&&S.names[i])||'')+'</u></div>'}).join('');
  var css='@page{size:A4 portrait;margin:0}body{margin:0;background:#e8ecf0;font-family:Arial,Helvetica,sans-serif;color:#000}.page{width:210mm;height:297mm;margin:6mm auto;background:#fff;box-shadow:0 4px 24px rgba(0,0,0,.18);box-sizing:border-box;padding:10mm 11mm 8mm;display:flex;flex-direction:column;overflow:hidden;position:relative;font-size:8.5pt}'+
  '.lab{font-weight:700;font-size:13pt;min-height:14mm;border-bottom:3px solid #c9a227;margin-bottom:3mm;padding-bottom:2mm}.tt{text-align:center;font-weight:700;margin:1mm 0 2mm}.tt .a{text-decoration:underline;font-size:9pt}.tt .b{text-decoration:underline;font-size:9.5pt;margin-top:1.5mm}'+
  'table{width:100%;border-collapse:collapse}.box td{border:1.4px solid #000;padding:1px 4px;font-weight:700;text-align:center;font-size:7.5pt}.gr{border:1.4px solid #000;margin-top:0}.gr td{padding:1.5px 4px;font-size:8pt;border-bottom:1px dotted #000;height:4.2mm}.gr td.l{font-weight:700;width:21%;border-right:0}.gr td.v{text-align:center;width:29%}.gr td.l2{font-weight:700;width:21%;border-left:1.4px solid #000}'+
  '.sec{border:1.4px solid #000;border-top:0;text-align:center;font-weight:700;font-size:7.5pt;text-decoration:underline;padding:1px}.pl td{border:1.4px solid #000;border-top:0;padding:2px 4px;font-size:8pt;height:4.4mm}.pl td.l{font-weight:400}.pl td.u{width:9%;text-align:right}.pl td.v{text-align:center;width:14%}'+
  '.age{text-align:center;font-weight:700;font-size:11pt;margin:2mm 0 1mm;word-spacing:14mm}.dt{border-collapse:collapse;width:100%}.dt th,.dt td{border:1.2px solid #000;text-align:center;padding:1px 2px;font-size:7pt}.dt th{font-size:6.5pt;font-weight:700}.dt td{height:5.6mm}.dt td.pc{font-weight:700}.dt td.st{font-weight:700;font-size:7.5pt}.dt tr.av td{font-weight:700;height:6mm}'+
  '.rm{margin-top:5mm;font-size:8pt}.rm h4{margin:0 0 1mm;font-style:italic;text-decoration:underline;font-size:8.5pt}.rm p{margin:0 0 .8mm 22mm}.fn{font-size:6.5pt;color:#333;margin:1.5mm 0 0}.sgs{display:flex;justify-content:space-between;margin-top:6mm;text-align:center}.sg{width:30%;font-size:8pt}.sg img{height:11mm;max-width:100%;display:block;margin:0 auto}.sg .sp{height:11mm}.sg u{font-weight:700;display:block}.end{text-align:center;margin-top:7mm;font-size:8.5pt}.pg{text-align:center;font-size:8pt;margin-top:auto}.ft{display:flex;justify-content:flex-end;margin-top:2mm}.qr{display:flex;align-items:center;justify-content:center;font-size:6.5pt;color:#888}.qr svg{width:19mm;height:19mm}.qr span{width:19mm;height:19mm;border:1px dashed #999;display:flex;align-items:center;justify-content:center}'+
  '@media print{body{background:#fff}.page{margin:0;box-shadow:none}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}';
  var rem=['The results in this report relate only to the tested and received samples.','This report shall not be reproduced, in whole or in part, without prior written approval from the lab.','The laboratory is responsible for all report data except information provided by the client, indicated by (*).','Test samples were sampled and provided by the client.'];
  if(ctx.remarks&&String(ctx.remarks).trim())rem.push(esc(String(ctx.remarks).trim()).replace(/\n/g,'<br>'));
  var hdr=function(a,b){return '<td class="l">'+a+'</td><td class="v">'+b+'</td>'};
  var h='<div class="page"><div class="lab">'+esc(lab)+'</div>'+
   '<div class="tt"><div class="a">Test Report</div><div class="a" style="font-size:8.5pt">Compressive Strength of Cylindrical Concrete Specimens &amp; Slump and Fresh Concrete Temperature</div><div class="b">ASTM C39/C39M - ASTM C143 - ASTM C1064</div></div>'+
   '<table class="box"><tr><td>Document No.</td><td>'+rep('docNo',ctx.docNo)+'</td><td>Issue Date</td><td>'+rep('issue')+'</td><td>Rev.</td><td>'+rep('rev')+'</td><td>Rev. Date</td><td>'+rep('revDate')+'</td></tr></table>'+
   '<table class="box" style="margin-top:1.2mm"><tr><td style="width:15%">Report No.</td><td style="width:35%">'+rep('reportNo')+'</td><td style="width:15%">Rev. No.</td><td>'+rep('revNo','00')+'</td></tr></table>'+
   '<table class="gr" style="margin-top:1.2mm">'+
   '<tr>'+hdr('Consultant*',esc(pv(proj,'Consultant')||'-'))+'<td class="l2">Reporting Date</td><td class="v">'+rep('reporting',today())+'</td></tr>'+
   '<tr>'+hdr('Client*',rep('client'))+'<td class="l2">REF.</td><td class="v">'+rep('ref')+'</td></tr>'+
   '<tr>'+hdr('Project*',esc(pv(proj,'Project')||'-'))+'<td class="l2">Tested By</td><td class="v">'+esc(env0('Technician')||'-')+'</td></tr>'+
   '<tr>'+hdr('Location*',rep('location'))+'<td class="l2">Testing sample Date</td><td class="v">'+esc(dmy(tested)||'-')+'</td></tr>'+
   '<tr>'+hdr('Sampling Method*',rep('sampling'))+'<td class="l2">Sample Receipt Date</td><td class="v">'+rep('receipt')+'</td></tr>'+
   '<tr>'+hdr('Env. Conditions (T &deg;C)',esc(env0('Temp')?env0('Temp')+' &deg;C':'-').replace('&amp;deg;','&deg;'))+'<td class="l2">Env. Conditions (Humidity %)</td><td class="v">'+esc(env0('Humidity')?env0('Humidity')+' %':'-')+'</td></tr>'+
   '<tr>'+hdr('Source*',rep('source'))+'<td class="l2">Permit No.*</td><td class="v">'+rep('permit')+'</td></tr>'+
   '<tr>'+hdr('Testing Venue',rep('venue','In-Lab'))+'<td class="l2">Material Description</td><td class="v">'+rep('material','Concrete Cylinder Specimens')+'</td></tr></table>'+
   '<div class="sec" style="margin-top:0">CEMENT PROPERTIES &amp; STRENGTH REQUIREMENTS</div>'+
   '<table class="pl"><tr><td class="l" style="width:20%">CEMENT CONTENT*</td><td class="v" style="width:25%">'+rep('cement')+'</td><td class="u">( kg/m<sup>3</sup> )</td><td class="l" style="width:25%;text-align:center">SPEC.28 DAYS STRENGTH*</td><td class="v">'+(isFinite(s28)?s28.toFixed(1):'-')+'</td><td class="u">( MPa )</td></tr>'+
   '<tr><td class="l">TYPE OF CEMENT*</td><td class="v" colspan="2">'+rep('ctype')+'</td><td class="l" style="text-align:center">SPEC.07 DAYS STRENGTH</td><td class="v">'+(isFinite(s7)?s7.toFixed(1):'-')+'</td><td class="u">( MPa )</td></tr></table>'+
   '<div class="sec" style="border-top:1.4px solid #000;margin-top:1.2mm">CASTING &amp; TESTING INFORMATION</div>'+
   '<table class="pl"><tr><td class="l" style="width:20%">DATE CAST*</td><td class="v" style="width:25%">'+esc(dmy(cast)||'-')+'</td><td class="u"></td><td class="l" style="text-align:center">DATE TESTED</td><td class="v">'+esc(dmy(tested)||'-')+'</td><td class="u"></td></tr>'+
   '<tr><td class="l">Temp.</td><td class="v">'+rep('temp')+'</td><td class="u">C&deg;</td><td class="l" style="text-align:center">Slump</td><td class="v">'+rep('slump')+'</td><td class="u">mm</td></tr></table>'+
   '<div class="age">AGE : &nbsp; '+(isFinite(age)?age:'-')+' &nbsp; DAYS</div>'+
   '<table class="dt"><thead><tr><th rowspan="2" style="width:7%">SAMPLE No.</th><th rowspan="2" style="width:14%">TYPE OF STRUCTURE<br>/LOCATION</th><th rowspan="2">HEIGHT<br>(mm)</th><th rowspan="2">DIAMETER<br>(mm)</th><th rowspan="2">L/D</th><th rowspan="2">Correction<br>Factor</th><th rowspan="2">Cross Section<br>Area (mm<sup>2</sup>)</th><th rowspan="2">WEIGHT<br>(gm)</th><th rowspan="2">DENSITY<br>(kg/m<sup>3</sup>)</th><th rowspan="2">LOAD<br>(kN)</th><th colspan="2">STRENGTH</th><th rowspan="2">Typical<br>Fracture<br>Pattern</th><th rowspan="2">Percent<br>%</th></tr><tr><th>(kg/cm<sup>2</sup>)</th><th>( MPa )</th></tr></thead><tbody>'+body+avg+'</tbody></table>'+
   '<div class="fn">Strength is the measured load divided by the cross-section area, multiplied by the L/D correction factor (ASTM C39/C39M). Percent = strength / specified strength ('+(age===7&&isFinite(s7)?'7-day':'28-day')+'). Density is shown to the nearest 10 kg/m<sup>3</sup>.</div>'+
   '<div class="rm"><h4>REMARKS :</h4>'+rem.map(function(x){return '<p>'+x+'</p>'}).join('')+'</div>'+
   '<div class="sgs">'+sg+'</div><div class="end">----------------------------------------------- &nbsp;<b>End of Report</b>&nbsp; -----------------------------------------------</div>'+
   '<div class="pg">Page 1 of 1</div><div class="ft"><div class="qr"><span>QR</span></div></div></div>';
  done('<!doctype html><html lang="en" dir="ltr"><head><meta charset="utf-8"><title>Report</title><style>'+css+'</style></head><body>'+h+'</body></html>');
 }catch(e){done(null,e)}}
function panel(el,onchange){
 var o=Object.assign({},ld()),pr=[];try{pr=window.CCLive.extract().proj}catch(e){}
 var pf=pre(pr.concat(window.CC_customFields?window.CC_customFields():[]));
 el.innerHTML='<div style="font-weight:700;margin:10px 0 4px">Form fields</div>'+F.map(function(f){var ph=pf[f[0]]||'';return '<label style="display:block;font-size:11px;margin:3px 0">'+esc(f[1])+'<input data-lf="'+f[0]+'" value="'+esc(o[f[0]]||'')+'" placeholder="'+esc(ph)+'" style="width:100%;border:1px solid #bbb;border-radius:5px;padding:3px 5px;font:inherit"></label>'}).join('')+'<div style="font-size:10px;color:#555;margin-top:4px">(*) = information provided by the client. Empty fields print as "-".</div>';
 var t;[].forEach.call(el.querySelectorAll('input[data-lf]'),function(i){i.oninput=function(){o[i.dataset.lf]=i.value;sv(o);clearTimeout(t);t=setTimeout(onchange,350)}})}
window.CCLab={build:build,panel:panel};
})();
