/* Loading ticket (تذكرة التحميل): batching printout per truck, matching the plant's real ticket.
   Header: client, mix code, truck no, driver, quantity, batches, qty/batch.
   Table: per-material columns with target/batch row, actual per batch, ACT/TAR/DIF/Tole% totals.
   Target rates come from the station mixes page (grade whose code = truck mix) — nothing typed twice.
   Saved on the truck doc (loadTicket) so the site tech sees it; QR opens the truck on the live board. */
(function(){
var root=document.getElementById('pq-root');
var me=null,pours=[],trucks=[],curP=null,curT=null,tk=null,D=null;
function esc(s){return PQ.esc(s)}
function num(v){var x=parseFloat(String(v==null?'':v).replace(/[٠-٩]/g,function(c){return c.charCodeAt(0)-1632}).replace(',','.'));return isFinite(x)?x:null}
function r2(x){return x==null||!isFinite(x)?'':String(Math.round(x*100)/100)}
function station(){if(D)return D;try{D=window.CCSt?CCSt.load():{materials:[],grades:[]}}catch(e){D={materials:[],grades:[]}}return D}
function gradeOf(code){var d=station();code=String(code||'').trim();if(!code)return null;
 var g=d.grades.filter(function(x){return (x.code||'').trim()===code})[0];
 if(!g)g=d.grades.filter(function(x){return code.indexOf((x.code||'').trim())===0||(x.code&&code.indexOf(x.code)>=0)})[0];
 return g||null}
function matCols(g){var d=station();var mats=d.materials||[];if(!g)return mats.map(function(m){return{id:m.id,name:m.name,unit:m.unit||''}});
 return mats.filter(function(m){return num((g.rates||{})[m.id])!=null&&num((g.rates||{})[m.id])!==0}).map(function(m){return{id:m.id,name:m.name,unit:m.unit||'',rate:num(g.rates[m.id])}})}
function load(){return PQ.listColl(PQ.labPath()+'/pq_pours',500).then(function(ps){pours=ps.sort(function(a,b){return(b.date||'').localeCompare(a.date||'')}).slice(0,60)})}
function loadTrucks(p){return PQ.listColl(PQ.labPath()+'/pq_pours/'+p._id+'/trucks',100).then(function(ts){trucks=ts.sort(function(a,b){return(+a.no||0)-(+b.no||0)})})}
function blankTicket(){return{vol:num(PQ.jget('pq-load-vol','2'))||'',batches:'',mats:[],tar:[],act:{},no:''}}
function ensureShape(){var cols=tk.mats.length;
 if(!tk.tar||tk.tar.length!==cols)tk.tar=tk.mats.map(function(m){return m.rate!=null&&num(tk.vol)?r2(m.rate*num(tk.vol)):''});
 if(num(tk.batches)==null&&num(curT&&curT.qty)&&num(tk.vol)){var qq=num(curT.qty)/num(tk.vol);if(Math.abs(qq-Math.round(qq))<1e-9)tk.batches=Math.round(qq)}
 tk.batches=tk.batches||'';var n=num(tk.batches)||0;
 for(var b=1;b<=n;b++){if(!tk.act[b])tk.act[b]=tk.mats.map(function(){return''})}
 Object.keys(tk.act).forEach(function(k){if(+k>n)delete tk.act[k];else if(tk.act[k].length!==cols)tk.act[k]=tk.mats.map(function(m,i){return (tk.act[k]||[])[i]||''})})}
function fromGrade(){var g=gradeOf((curT&&curT.mixId)||(curP.f&&curP.f.mix)||'');var cols=matCols(g);
 tk.mats=cols.map(function(m){return{id:m.id,name:m.name,unit:m.unit||''}});
 if(g)tk.mats.forEach(function(m,i){var c=cols[i];m.rate=c?c.rate:null});
 ensureShape()}
function totals(){var cols=tk.mats.length,n=num(tk.batches)||0;var act=[],tar=[];
 for(var i=0;i<cols;i++){var a=0,has=false;for(var b=1;b<=n;b++){var v=num((tk.act[b]||[])[i]);if(v!=null){a+=v;has=true}}act[i]=has?a:null;
  var t=num(tk.tar[i]);tar[i]=(t!=null&&n)?t*n:null}
 var dif=act.map(function(a,i){return(a!=null&&tar[i]!=null)?a-tar[i]:null});
 var tol=dif.map(function(d,i){return(d!=null&&tar[i])?d*100/tar[i]:null});
 return{act:act,tar:tar,dif:dif,tol:tol}}
function drawPick(){var h='<div class="pq-card"><h2>تذكرة التحميل</h2><p class="pq-mut">التذكرة تُنشأ لكل خلاطة: اختر الصبة ثم الخلاطة. الهدف لكل باتش يُجلب من صفحة «الخلطات والمعدلات» حسب كود الخلطة، والفعلي تكتبه من شاشة الخلاطة. التذكرة تُحفظ على الخلاطة وتظهر للفني في اللوحة الحية، وعليها QR يفتح الخلاطة مباشرة.</p>';
 if(!pours.length){h+='<p class="pq-mut">لا صبات مسجلة.</p>'}
 h+='<div class="pq-grid c3">'+pours.map(function(p){return '<button class="pq-btn ghost sm" data-p="'+p._id+'" style="text-align:right"><b>'+esc(p.disp||p._id)+'</b> · '+esc(p.site||'')+'<br><span class="pq-mut">'+esc(p.date||'')+' · '+esc((p.f&&p.f.client)||'')+'</span></button>'}).join('')+'</div></div>';
 root.innerHTML=h;
 [].forEach.call(root.querySelectorAll('[data-p]'),function(b){b.onclick=function(){curP=pours.filter(function(x){return x._id===b.dataset.p})[0];loadTrucks(curP).then(drawTrucks)}})}
function drawTrucks(){var h='<div class="pq-card"><div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px"><h2 style="margin:0">صبة '+esc(curP.disp||curP._id)+' — اختر الخلاطة</h2><button class="pq-btn ghost sm" id="bk">رجوع</button></div>';
 if(!trucks.length)h+='<p class="pq-mut" style="margin-top:8px">لا توجد خلاطات مسجلة على هذه الصبة.</p>';
 h+='<div class="pq-grid c3" style="margin-top:8px">'+trucks.map(function(t){return '<button class="pq-btn ghost sm" data-t="'+t.no+'" style="text-align:right"><b>#'+esc(t.no)+' · '+esc(t.plate||'')+'</b><br><span class="pq-mut">'+esc(t.qty||'')+' م³ · '+esc(t.mixId||(curP.f&&curP.f.mix)||'')+(t.loadTicket?' · تذكرة محفوظة':'')+'</span></button>'}).join('')+'</div></div>';
 root.innerHTML=h;
 root.querySelector('#bk').onclick=drawPick;
 [].forEach.call(root.querySelectorAll('[data-t]'),function(b){b.onclick=function(){curT=trucks.filter(function(x){return String(x.no)===String(b.dataset.t)})[0];
  tk=curT.loadTicket?JSON.parse(JSON.stringify(curT.loadTicket)):blankTicket();
  if(!tk.mats||!tk.mats.length)fromGrade();else ensureShape();
  drawForm()}})}
function drawForm(){var n=num(tk.batches)||0,T=totals();
 var canE=PQ.can('registerPour')===1;
 var h='<div class="pq-card"><div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px"><h2 style="margin:0">تذكرة تحميل — خلاطة #'+esc(curT.no)+' · '+esc(curT.plate||'')+'</h2><button class="pq-btn ghost sm" id="bk2">رجوع</button></div>';
 h+='<div class="pq-grid c4" style="margin-top:8px"><div class="pq-f"><label>رقم التذكرة</label><input id="lt-no" value="'+esc(tk.no||'')+'" '+(canE?'':'disabled')+'></div>'
  +'<div class="pq-f"><label>سعة الخلاطة للباتش (م³)</label><input id="lt-vol" type="number" step="any" inputmode="decimal" value="'+esc(tk.vol)+'" '+(canE?'':'disabled')+'></div>'
  +'<div class="pq-f"><label>عدد الباتشات</label><input id="lt-b" type="number" step="1" inputmode="numeric" value="'+esc(tk.batches)+'" '+(canE?'':'disabled')+'></div>'
  +'<div class="pq-f"><label>الكمية/باتش (تلقائي)</label><input readonly class="ro" value="'+(num(tk.vol)||'')+'"></div></div>';
 h+='<div class="pq-mut" style="margin:4px 0 8px">الخلطة: <b>'+esc(curT.mixId||(curP.f&&curP.f.mix)||'—')+'</b>'+(gradeOf(curT.mixId||(curP.f&&curP.f.mix))?'':' — الكود غير موجود في «الخلطات والمعدلات»، اكتب الهدف يدويا')+'. الكمية: '+esc(curT.qty||'—')+' م³ · السائق: '+esc(curT.driver||'—')+'</div>';
 if(!tk.mats.length){h+='<p class="pq-mut">لا خامات معرفة في صفحة المحطة. عرّف الخامات والمعدلات أولا.</p>'}
 else{
  h+='<div class="pq-tw"><table class="pq-tbl"><thead><tr><th>Batches</th>'+tk.mats.map(function(m){return '<th>'+esc(m.name)+'</th>'}).join('')+'</tr></thead><tbody>';
  h+='<tr><td data-h="Batches"><b>0</b><div class="pq-mut" style="font-size:10px">هدف/باتش</div></td>'+tk.mats.map(function(m,i){return '<td>'+(canE?'<input class="tbl-in" data-tar="'+i+'" type="number" step="any" value="'+esc(tk.tar[i])+'">':esc(tk.tar[i]||'—'))+'</td>'}).join('')+'</tr>';
  for(var b=1;b<=n;b++){h+='<tr><td data-h="Batches"><b>'+b+'</b></td>'+tk.mats.map(function(m,i){return '<td>'+(canE?'<input class="tbl-in" data-act="'+b+':'+i+'" type="number" step="any" value="'+esc((tk.act[b]||[])[i])+'">':esc((tk.act[b]||[])[i]||'—'))+'</td>'}).join('')+'</tr>'}
  h+='<tr class="tot"><td>ACT</td>'+T.act.map(function(a){return '<td>'+(a==null?'':r2(a))+'</td>'}).join('')+'</tr>';
  h+='<tr><td><b>TAR</b></td>'+T.tar.map(function(a){return '<td>'+(a==null?'':r2(a))+'</td>'}).join('')+'</tr>';
  h+='<tr><td><b>DIF</b></td>'+T.dif.map(function(a){return '<td>'+(a==null?'':r2(a))+'</td>'}).join('')+'</tr>';
  h+='<tr><td><b>Tole %</b></td>'+T.tol.map(function(a){return '<td>'+(a==null?'':r2(a))+'</td>'}).join('')+'</tr>';
  h+='</tbody></table></div>';
 }
 h+='<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">'+(canE?'<button class="pq-btn gr sm" id="lt-save">حفظ التذكرة</button>':'')+'<button class="pq-btn sm" id="lt-print">معاينة الطباعة</button></div>';
 h+='<div class="pq-mut" style="margin-top:6px">الطباعة بنفس شكل ورقة المحطة: بيانات العميل والخلطة والخلاطة والسائق، وجدول الباتشات ACT / TAR / DIF / Tole%‎، وQR يفتح الخلاطة في اللوحة الحية لتأكيد الوصول.</div></div>';
 h+='<div id="lt-paper"></div>';
 root.innerHTML=h;
 root.querySelector('#bk2').onclick=function(){loadTrucks(curP).then(drawTrucks)};
 if(canE){var sv=function(){var v=root.querySelector('#lt-vol'),b=root.querySelector('#lt-b'),no=root.querySelector('#lt-no');
   tk.vol=v.value;tk.batches=b.value;tk.no=no.value;PQ.jset('pq-load-vol',String(num(tk.vol)||''));ensureShape();drawForm()};
  root.querySelector('#lt-vol').onchange=sv;root.querySelector('#lt-b').onchange=sv;root.querySelector('#lt-no').onchange=function(){tk.no=root.querySelector('#lt-no').value};
  [].forEach.call(root.querySelectorAll('[data-tar]'),function(inp){inp.onchange=function(){tk.tar[+inp.dataset.tar]=inp.value;drawForm()}});
  [].forEach.call(root.querySelectorAll('[data-act]'),function(inp){inp.onchange=function(){var p=inp.dataset.act.split(':');tk.act[p[0]][+p[1]]=inp.value;drawForm()}});
  root.querySelector('#lt-save').onclick=function(){collect();var rec={loadTicket:Object.assign({},tk,{by:PQ.email(),byName:(me&&me.name)||PQ.email(),at:Date.now()})};
   PQ.patchDoc(PQ.labPath()+'/pq_pours/'+curP._id+'/trucks/'+curT.no,rec).then(function(){return PQ.audit('load-ticket',curP._id+'/'+curT.no,'تذكرة تحميل خلاطة '+(curT.plate||curT.no)+' ('+(curP.disp||curP._id)+')')}).then(function(){curT.loadTicket=rec.loadTicket;alert('حُفظت التذكرة.')},function(e){alert('فشل الحفظ: '+(e&&e.message||e))})}}
 root.querySelector('#lt-print').onclick=function(){collect();renderPaper()}
 function collect(){if(!canE)return;var v=root.querySelector('#lt-vol'),b=root.querySelector('#lt-b'),no=root.querySelector('#lt-no');if(v)tk.vol=v.value;if(b)tk.batches=b.value;if(no)tk.no=no.value;
  [].forEach.call(root.querySelectorAll('[data-tar]'),function(inp){tk.tar[+inp.dataset.tar]=inp.value});
  [].forEach.call(root.querySelectorAll('[data-act]'),function(inp){var p=inp.dataset.act.split(':');tk.act[p[0]][+p[1]]=inp.value});ensureShape()}
}
function renderPaper(){var n=num(tk.batches)||0,T=totals(),qB=num(tk.vol);window.__printParts=[String(curP.disp||curP._id)+'-'+curT.no,(curP.f&&curP.f.client)||'','تذكرة تحميل'];
 FP.head({code:'',codeText:'LOADING TICKET',codeTitle:'تذكرة تحميل'}).then(function(hd){
 var now=new Date();var dt=now.getDate()+'-'+(now.getMonth()+1)+'-'+now.getFullYear();
 var tm=('0'+now.getHours()).slice(-2)+':'+('0'+now.getMinutes()).slice(-2)+':'+('0'+now.getSeconds()).slice(-2);
 var url=location.origin+location.pathname.replace(/[^\/]*$/,'pq-pour.html')+'?id='+encodeURIComponent(curP._id)+'&truck='+encodeURIComponent(curT.no);
 var h='<div class="fp-page" data-cc-skip="1">'+hd;
 h+='<div class="fp-kv" style="justify-content:space-between;margin-top:6px"><span><b>Date :</b> '+dt+'</span><span><b>Time :</b> '+tm+'</span></div>';
 function row(l,v,en){return '<div style="display:flex;justify-content:space-between;border-bottom:1px dashed #94a3b8;padding:3px 2px;font-size:12.5px"><b>'+l+'</b><span style="font-weight:700">'+esc(v||'')+'</span><span class="fp-mono" style="color:#475569;font-size:11px">'+en+'</span></div>'}
 h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:2px 26px;margin:6px 0 8px">'
  +row('اسم العميل',(curP.f&&curP.f.client)||'','Client Name')
  +row('كود الخلطة',curT.mixId||(curP.f&&curP.f.mix)||'','Mix Code')
  +row('رقم العربية',curT.plate||curT.no,'Truck Number')
  +row('اسم السائق',curT.driver||'','Driver Name')
  +row('الكمية',(curT.qty||'')+' م³','Quantity')
  +row('عدد الباتشات',tk.batches,'Number Of Batches')
  +row('الكمية/باتش',(qB?qB+' م³':''),'Quantity/batch')
  +'</div>';
 h+='<table class="fp-tb fp-mono"><thead><tr><th>Batches</th>'+tk.mats.map(function(m){return '<th>'+esc(m.name)+'</th>'}).join('')+'</tr></thead><tbody>';
 h+='<tr><td>0</td>'+tk.mats.map(function(m,i){return '<td>'+esc(tk.tar[i]||0)+'</td>'}).join('')+'</tr>';
 for(var b=1;b<=n;b++){h+='<tr><td>'+b+'</td>'+tk.mats.map(function(m,i){return '<td>'+esc((tk.act[b]||[])[i]||0)+'</td>'}).join('')+'</tr>'}
 h+='<tr class="tot"><td>ACT</td>'+T.act.map(function(a){return '<td>'+(a==null?0:r2(a))+'</td>'}).join('')+'</tr>';
 h+='<tr><td>TAR</td>'+T.tar.map(function(a){return '<td>'+(a==null?0:r2(a))+'</td>'}).join('')+'</tr>';
 h+='<tr><td>DIF</td>'+T.dif.map(function(a){return '<td>'+(a==null?0:r2(a))+'</td>'}).join('')+'</tr>';
 h+='<tr><td>Tole %</td>'+T.tol.map(function(a){return '<td>'+(a==null?'0.00':r2(a))+'</td>'}).join('')+'</tr>';
 h+='</tbody></table>';
 h+='<div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:10px"><div><div style="font-size:11px;color:#475569">رقم التذكرة</div><div class="fp-mono" style="font-size:16px">'+esc(tk.no||'—')+'</div></div><div style="text-align:center"><div id="lt-qr"></div><div style="font-size:9.5px;color:#475569;margin-top:2px">امسح لتأكيد الوصول وفتح سجل الصبة</div></div></div>';
 h+='<div class="fp-ft"><span>White Sea Mix</span><span>تذكرة تحميل</span><span>'+dt+' '+tm+'</span></div></div>';
 document.getElementById('lt-paper').innerHTML=FP.pbar('lt-paper')+h;
 if(window.qrcode){try{var q=qrcode(0,'M');q.addData(url);q.make();document.getElementById('lt-qr').innerHTML=q.createImgTag(3)}catch(e){}}
 document.getElementById('lt-paper').scrollIntoView({behavior:'smooth'})})}
PQui.boot('تذكرة التحميل',function(m){me=m;
 var qp=new URLSearchParams(location.search);
 load().then(function(){
  if(qp.get('pour')){curP=pours.filter(function(x){return x._id===qp.get('pour')})[0];
   if(curP)return loadTrucks(curP).then(function(){if(qp.get('truck')){curT=trucks.filter(function(x){return String(x.no)===String(qp.get('truck'))})[0];
    if(curT){tk=curT.loadTicket?JSON.parse(JSON.stringify(curT.loadTicket)):blankTicket();if(!tk.mats||!tk.mats.length)fromGrade();else ensureShape();return drawForm()}}return drawTrucks()})}
  drawPick()})});
})();
