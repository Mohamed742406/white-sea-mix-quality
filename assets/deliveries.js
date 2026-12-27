/* Station phase 3: deliveries (client, project, grade, m3) and daily production with material consumption.
   Production now reads the pours registered on the pour pages (pq-pour) and the incoming materials from the inward tab,
   so a number is typed once. Fields that have no other source get a pick list. */
(function(){
var D=CCSt.load(),E=CCSt.esc;
function uid(){return CCSt.uid()}
function save(){CCSt.save(D)}
function $(i){return document.getElementById(i)}
function num(v){var n=parseFloat(String(v==null?'':v).replace(/[٠-٩]/g,function(c){return c.charCodeAt(0)-1632}).replace(',','.'));return isFinite(n)?n:NaN}
function n0(v){var n=num(v);return isNaN(n)?0:n}
function rnd(x){return Math.round(x*1000)/1000}
var ST=['في الطريق','تم التسليم','ملغي'];
function clients(){try{return JSON.parse(CCk.g('cc-clients')||'[]')||[]}catch(e){return[]}}
/* ---- المصدر التلقائي: الصبات من صفحات الصب، والوارد من تبويب الوارد ---- */
var PKEY='cc-pours-sum',POURS={rows:null,at:0,src:'none',err:''};
function pCache(){try{var c=JSON.parse(CCk.g(PKEY)||'null');return c&&c.rows?c:null}catch(e){return null}}
function pSave(rows){try{CCk.s(PKEY,JSON.stringify({at:Date.now(),rows:rows}))}catch(e){}}
function mapPour(p){return{id:p._id,disp:p.disp||'',date:p.date||'',client:(p.f&&p.f.client)||p.client||'',project:(p.f&&p.f.project)||p.project||'',site:p.site||'',grade:p.mixGrade||'',code:String((p.f&&p.f.mix)||p.mix||'').trim(),qty:n0(p.totalQty),trucks:n0(p.truckCount),status:p.status||''}}
function loadPours(){
 var c=pCache();if(c&&!POURS.rows)POURS={rows:c.rows,at:c.at,src:'cache',err:''};
 var can=!!(window.PQ&&window.CCVer&&CCVer.signedIn&&CCVer.signedIn());
 if(!can){POURS.err='not-signed';if(!POURS.rows)POURS.src='none';return Promise.resolve(POURS)}
 return PQ.whoAmI().then(fetchPours).then(function(ps){
  POURS={rows:ps.map(mapPour),at:Date.now(),src:'live',err:''};pSave(POURS.rows);return POURS
 },function(e){POURS.err=String((e&&e.message)||e);POURS.src=POURS.rows?'cache':'none';return POURS})}
function pdec(v){if(!v)return null;if(v.nullValue!==undefined)return null;if(v.booleanValue!==undefined)return v.booleanValue;
 if(v.integerValue!==undefined)return Number(v.integerValue);if(v.doubleValue!==undefined)return v.doubleValue;
 if(v.stringValue!==undefined)return v.stringValue;if(v.arrayValue)return (v.arrayValue.values||[]).map(pdec);
 if(v.mapValue)return pdecF(v.mapValue.fields||{});return null}
function pdecF(f){var o={};Object.keys(f||{}).forEach(function(k){o[k]=pdec(f[k])});return o}
/* قراءة مباشرة (مش من كاش المحرك) عشان نعرف بالظبط الصبات جايه من السيرفر ولا من الذاكرة */
function fetchPours(){
 return PQ.api('GET',PQ.labPath()+'/pq_pours?pageSize=500').then(function(r){
  if(r.status===404)return [];
  if(r.status!==200)throw new Error('list '+r.status);
  return ((r.j&&r.j.documents)||[]).map(function(d){var o=pdecF(d.fields||{});o._id=String(d.name||'').split('/').pop();return o});
 })}
function poursActive(){return (POURS.rows||[]).filter(function(p){return p.status!=='canceled'&&p.status!=='planned'})}
function pourLabel(st){return {planned:'مبرمجة',open:'مفتوحة',closed:'مغلقة',approved:'معتمدة',canceled:'ملغاة'}[st]||st||''}
function matName(id){var m=D.materials.filter(function(x){return x.id===id})[0];return m?(m.name||'(بدون اسم)'):''}
function qtyOf(r){var q=num(r.qty);if(!isNaN(q))return q;var t=num(r.trips),v=num(r.vol);return(!isNaN(t)&&!isNaN(v))?t*v:0}
function gName(id){var g=D.grades.filter(function(x){return x.id===id})[0];return g?(g.code||'(بدون كود)'):''}
function gOf(id){return D.grades.filter(function(x){return x.id===id})[0]}
function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function nextNo(){var m=0;D.deliveries.forEach(function(r){var k=/(\d+)\s*$/.exec(r.no||'');if(k)m=Math.max(m,+k[1])});return 'D-'+('0000'+(m+1)).slice(-4)}
function gopts(sel,all){return '<option value="">'+(all?'كل الدرجات':'اختر الدرجة')+'</option>'+D.grades.map(function(g){return '<option value="'+g.id+'"'+(g.id===sel?' selected':'')+'>'+E(g.code||'(بدون كود)')+'</option>'}).join('')}
function sopts(sel,all){return '<option value="">'+(all?'كل الحالات':'—')+'</option>'+ST.map(function(s){return '<option'+(s===sel?' selected':'')+'>'+s+'</option>'}).join('')}
var SEL='background:var(--st-fld);color:var(--st-fldt);border:1px solid var(--st-fldb);border-radius:6px;padding:5px;min-width:110px';
function dl(){var f={g:$('f-g').value,s:$('f-s').value,c:$('f-c').value.trim(),a:$('f-a').value,b:$('f-b').value};return f}
function fdel(){var f=dl();return D.deliveries.filter(function(r){return(!f.g||r.grade===f.g)&&(!f.s||r.status===f.s)&&(!f.c||(r.cn||'').indexOf(f.c)>-1)&&(!f.a||(r.date&&r.date>=f.a))&&(!f.b||(r.date&&r.date<=f.b))})}
function fprod(){var f=dl();return D.production.filter(function(r){return(!f.g||r.grade===f.g)&&(!f.a||(r.date&&r.date>=f.a))&&(!f.b||(r.date&&r.date<=f.b))})}
function sortD(a){return a.slice().sort(function(x,y){return (y.date||'').localeCompare(x.date||'')||String(y.no||'').localeCompare(String(x.no||''))})}
/* daily production: pours (automatic) + deliveries entered here + production without a client */
function fpours(){var f=dl();return poursActive().filter(function(p){return(!f.g||p.grade===f.g)&&(!f.c||String(p.client||'').indexOf(f.c)>-1)&&(!f.a||(p.date&&p.date>=f.a))&&(!f.b||(p.date&&p.date<=f.b))})}
function summary(){var by={};
 function at(d,g){var k=(d||'')+'|'+(g||'');return by[k]=by[k]||{key:k,date:d||'',grade:g||'',p:0,pn:0,d:0,dn:0,m:0}}
 fpours().forEach(function(p){var s=at(p.date,p.grade);s.p+=p.qty;s.pn++});
 fdel().forEach(function(r){if(r.status==='ملغي')return;var s=at(r.date,r.grade);s.d+=qtyOf(r);s.dn++});
 fprod().forEach(function(r){var s=at(r.date,r.grade);s.m+=qtyOf(r)});
 return Object.keys(by).map(function(k){var s=by[k];s.q=rnd(s.p+s.d+s.m);return s}).sort(function(a,b){return b.date.localeCompare(a.date)||a.grade.localeCompare(b.grade)})}
function rateOf(s,mid){var o=(D.over[s.key]||{})[mid];var v=(o!==undefined&&o!=='')?num(o):num(((gOf(s.grade)||{}).rates||{})[mid]);return v}
function cons(s,mid){var r=rateOf(s,mid);return isNaN(r)?null:rnd(s.q*r)}
function clientNames(){var s={},o=[];function add(n){n=String(n||'').trim();if(n&&!s[n]){s[n]=1;o.push(n)}}
 clients().forEach(function(c){add(c.name)});(D.deliveries||[]).forEach(function(r){add(r.cn)});(POURS.rows||[]).forEach(function(p){add(p.client)});
 return o.sort(function(a,b){return a.localeCompare(b,'ar')})}
function projNames(cn){var s={},o=[];function add(n){n=String(n||'').trim();if(n&&!s[n]){s[n]=1;o.push(n)}}
 var c=clients().filter(function(x){return x.name===cn})[0];((c&&c.projects)||[]).forEach(function(p){add(p.name)});
 (D.deliveries||[]).forEach(function(r){if(r.cn===cn)add(r.pn)});return o}
function clientSel(sel){var ns=clientNames(),has=!!sel&&ns.indexOf(sel)>=0;
 return '<select data-f="cn" style="'+SEL+'"><option value="">اختر العميل</option>'+(sel&&!has?'<option value="'+E(sel)+'" selected>'+E(sel)+'</option>':'')+ns.map(function(n){return '<option value="'+E(n)+'"'+(n===sel?' selected':'')+'>'+E(n)+'</option>'}).join('')+'<option value="__new">+ عميل جديد…</option></select>'}
function projSel(cn,sel){var ns=cn?projNames(cn):[],has=!!sel&&ns.indexOf(sel)>=0;
 return '<select data-f="pn" style="'+SEL+'"'+(cn?'':' disabled')+'><option value="">'+(cn?'اختر المشروع':'اختر العميل أولا')+'</option>'+(sel&&!has?'<option value="'+E(sel)+'" selected>'+E(sel)+'</option>':'')+ns.map(function(n){return '<option value="'+E(n)+'"'+(n===sel?' selected':'')+'>'+E(n)+'</option>'}).join('')+(cn?'<option value="__new">+ مشروع جديد…</option>':'')+'</select>'}
function addClientName(n){var cs=clients(),c=cs.filter(function(x){return x.name===n})[0];
 if(!c){c={id:'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),name:n,projects:[]};cs.push(c);CCk.s('cc-clients',JSON.stringify(cs))}return c.id||''}
function addProjName(cn,n){var cs=clients(),c=cs.filter(function(x){return x.name===cn})[0];if(!c)return '';
 c.projects=c.projects||[];var p=c.projects.filter(function(x){return x.name===n})[0];
 if(!p){p={id:'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),name:n};c.projects.push(p);CCk.s('cc-clients',JSON.stringify(cs))}return p.id||''}
function fillLists(){var cs=clients();$('dl-c').innerHTML=cs.map(function(c){return '<option value="'+E(c.name)+'">'}).join('');
 function uni(k){var m={},o=[];(D.deliveries||[]).forEach(function(r){var x=String(r[k]||'').trim();if(x&&!m[x]){m[x]=1;o.push(x)}});return o.sort(function(a,b){return a.localeCompare(b,'ar')})}
 $('dl-v').innerHTML=uni('veh').map(function(x){return '<option value="'+E(x)+'">'}).join('');
 $('dl-d').innerHTML=uni('drv').map(function(x){return '<option value="'+E(x)+'">'}).join('')}
function projList(cn){var c=clients().filter(function(x){return x.name===cn})[0];$('dl-p').innerHTML=c?(c.projects||[]).map(function(p){return '<option value="'+E(p.name)+'">'}).join(''):''}
function drawFilters(){var g=$('f-g').value;$('f-g').innerHTML=gopts(g,1);$('f-g').value=D.grades.some(function(x){return x.id===g})?g:'';var s=$('f-s').value;$('f-s').innerHTML=sopts(s,1);$('f-s').value=s}
function drawDel(){
 $('dh').innerHTML='<tr><th>الرقم</th><th>التاريخ</th><th>العميل</th><th>المشروع</th><th>الدرجة</th><th>م٣</th><th>رحلات</th><th>حجم الخلاطة م٣</th><th>الخلاطة</th><th>السائق</th><th>الحالة</th><th>ملاحظة</th>'+D.dlFields.map(function(f){return '<th><input data-fn="'+f.id+'" value="'+E(f.name)+'" placeholder="اسم الحقل" style="min-width:90px"> <button class="del" data-delf="'+f.id+'">x</button></th>'}).join('')+'<th></th></tr>';
 var rows=sortD(fdel());
 $('dt').innerHTML=rows.length?rows.map(function(r){var q=qtyOf(r);return '<tr data-id="'+r.id+'"><td><input data-f="no" value="'+E(r.no)+'" style="min-width:80px"></td><td><input type="date" data-f="date" value="'+E(r.date)+'" style="min-width:130px"></td><td>'+clientSel(r.cn)+'</td><td>'+projSel(r.cn,r.pn)+'</td><td><select data-f="grade" style="'+SEL+'">'+gopts(r.grade||'')+'</select></td><td><input data-f="qty" value="'+E(r.qty)+'" inputmode="decimal" placeholder="'+(isNaN(num(r.qty))&&q?rnd(q):'')+'" style="min-width:70px"></td><td><input data-f="trips" value="'+E(r.trips)+'" inputmode="decimal" style="min-width:60px"></td><td><input data-f="vol" value="'+E(r.vol)+'" inputmode="decimal" style="min-width:70px"></td><td><input style="min-width:120px" data-f="veh" list="dl-v" value="'+E(r.veh)+'"></td><td><input style="min-width:120px" data-f="drv" list="dl-d" value="'+E(r.drv)+'"></td><td><select data-f="status" style="'+SEL+'">'+sopts(r.status||'')+'</select></td><td><input style="min-width:120px" data-f="note" value="'+E(r.note)+'"></td>'+D.dlFields.map(function(f){return '<td><input data-x="'+f.id+'" value="'+E((r.x||{})[f.id])+'"></td>'}).join('')+'<td style="white-space:nowrap"><button class="btn" data-note="'+r.id+'" style="padding:2px 8px">سند</button> <button class="del" data-del="'+r.id+'">حذف</button></td></tr>'}).join(''):'<tr><td colspan="'+(13+D.dlFields.length)+'" class="empty">لم تُسجَّل تسليمات بعد. اضغط "+ تسليم".</td></tr>';
 var tot={};fdel().forEach(function(r){if(r.status==='ملغي')return;var k=r.grade||'';var t=tot[k]=tot[k]||{n:0,q:0};t.n++;t.q+=qtyOf(r)});
 var ks=Object.keys(tot);$('dsum').innerHTML=ks.length?ks.map(function(k){return '<tr><td>'+E(k?gName(k):'(بدون درجة)')+'</td><td>'+tot[k].n+'</td><td>'+rnd(tot[k].q)+'</td></tr>'}).join('')+(ks.length>1?'<tr><td><b>الإجمالي</b></td><td><b>'+ks.reduce(function(a,k){return a+tot[k].n},0)+'</b></td><td><b>'+rnd(ks.reduce(function(a,k){return a+tot[k].q},0))+'</b></td></tr>':''):'<tr><td colspan="3" class="empty">لا توجد تسليمات (الملغي غير محسوب).</td></tr>'}
function drawProd(){var rows=sortD(fprod());
 $('pt').innerHTML=rows.length?rows.map(function(r){return '<tr data-id="'+r.id+'"><td><input type="date" data-f="date" value="'+E(r.date)+'" style="min-width:130px"></td><td><select data-f="grade" style="'+SEL+'">'+gopts(r.grade||'')+'</select></td><td><input data-f="qty" value="'+E(r.qty)+'" inputmode="decimal" style="min-width:70px"></td><td><input data-f="trips" value="'+E(r.trips)+'" inputmode="decimal" style="min-width:60px"></td><td><input data-f="vol" value="'+E(r.vol)+'" inputmode="decimal" style="min-width:70px"></td><td><input data-f="note" value="'+E(r.note)+'"></td><td><button class="del" data-delp="'+r.id+'">حذف</button></td></tr>'}).join(''):'<tr><td colspan="7" class="empty">لا يوجد إنتاج يدوي. الإنتاج المرتبط بعميل يُحسب من التسليمات.</td></tr>'}
function drawSum(){var S=summary(),M=D.materials,np=POURS.src==='none';
 $('sh').innerHTML='<tr><th>التاريخ</th><th>الدرجة</th><th>من الصبات م٣</th><th>تسليمات مسجلة م٣</th><th>إنتاج بدون عميل م٣</th><th>الإجمالي م٣</th>'+M.map(function(m){return '<th>'+E(m.name||'خامة')+(m.unit?' <span class="sm" style="color:#dbeafe">('+E(m.unit)+')</span>':'')+'</th>'}).join('')+'</tr>';
 $('st').innerHTML=S.length?S.map(function(s){return '<tr data-k="'+E(s.key)+'"><td>'+E(s.date||'—')+'</td><td>'+E(s.grade?gName(s.grade):'(بدون درجة)')+'</td><td>'+(np&&!s.p?'<span class="sm">—</span>':rnd(s.p))+'</td><td>'+rnd(s.d)+'</td><td>'+rnd(s.m)+'</td><td><b>'+rnd(s.q)+'</b></td>'+M.map(function(m){var o=(D.over[s.key]||{})[m.id];var r=num(((gOf(s.grade)||{}).rates||{})[m.id]);var c=cons(s,m.id);return '<td><div data-c="'+m.id+'">'+(c==null?'<span class="sm">—</span>':c)+'</div><input data-o="'+m.id+'" value="'+E(o)+'" inputmode="decimal" placeholder="'+(isNaN(r)?'معدل':r)+'" title="معدل فعلي لهذا اليوم (اختياري). فارغ = معدل الدرجة" style="min-width:60px;margin-top:3px"></td>'}).join('')+'</tr>'}).join(''):'<tr><td colspan="'+(6+M.length)+'" class="empty">لا يوجد إنتاج في هذه الفترة.</td></tr>';
 var w=$('p-warn');if(w){w.style.display=np?'block':'none';w.textContent=np?('الصبات مش متاحة دلوقتي ('+(POURS.err==='not-signed'?'سجّل الدخول':'مفيش اتصال')+')، فالإجمالي تحت مافيهوش إنتاج الصبات.'):''}}
function drawPours(){var el=$('prows');if(!el)return;var src=$('p-src'),at=$('p-at');
 var f=dl(),win=!!(f.a||f.b),cut='';
 if(!win){var d=new Date();d.setDate(d.getDate()-60);cut=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
 var rows=poursActive().filter(function(p){if(f.g&&p.grade!==f.g)return false;if(f.c&&String(p.client||'').indexOf(f.c)<0)return false;if(f.a&&(!p.date||p.date<f.a))return false;if(f.b&&(!p.date||p.date>f.b))return false;if(cut&&(!p.date||p.date<cut))return false;return true}).slice().sort(function(a,b){return (b.date||'').localeCompare(a.date||'')||String(b.disp).localeCompare(String(a.disp))});
 if(src){src.textContent=POURS.src==='live'?'متصل':(POURS.src==='cache'?'من الذاكرة':'غير متاح');
  src.style.background=POURS.src==='live'?'#dcfce7':(POURS.src==='cache'?'#fef3c7':'#fee2e2');src.style.color=POURS.src==='live'?'#166534':(POURS.src==='cache'?'#92400e':'#991b1b');src.style.borderColor='transparent'}
 if(at)at.textContent=(POURS.at?('آخر تحديث: '+new Date(POURS.at).toLocaleString('ar-EG',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})):'')+(win?'':' · بيظهر آخر ٦٠ يوم، والإجماليات لكل الصبات');
 if(POURS.src==='none'){el.innerHTML='<tr><td colspan="9" class="empty">الصبات مش متاحة دلوقتي ('+(POURS.err==='not-signed'?'سجّل الدخول الأول':'مفيش اتصال')+'). الإجماليات تحت مافيهاش إنتاج الصبات لحد ما تتصل.</td></tr>';return}
 if(!rows.length){el.innerHTML='<tr><td colspan="9" class="empty">'+(win?'مفيش صبات في الفترة دي.':'مفيش صبات مسجلة في صفحات الصب لسه.')+'</td></tr>';return}
 el.innerHTML=rows.slice(0,300).map(function(p){var g=gOf(p.grade);
  return '<tr><td>'+E(p.date||'—')+'</td><td><b>'+E(p.disp||'—')+'</b></td><td>'+E(p.client||'')+'</td><td>'+E(g?gName(p.grade):(p.code||'—'))+'</td><td class="h-trucks">'+p.trucks+'</td><td><b>'+rnd(p.qty)+'</b></td><td class="h-status"><span class="chip">'+E(pourLabel(p.status))+'</span></td><td class="h-proj">'+E(p.project||'')+'</td><td><a class="btn" style="padding:2px 8px;text-decoration:none" href="pq-pour.html?id='+encodeURIComponent(p.id)+'">فتح</a></td></tr>'}).join('')}
function drawInward(){var el=$('iw');if(!el)return;var f=dl(),by={};
 function at(d,mat){var k=(d||'')+'|'+mat;return by[k]=by[k]||{date:d||'',mat:mat,inn:0,use:0,useKnown:false}}
 D.inward.forEach(function(r){if(!r.mat)return;if(f.a&&(!r.date||r.date<f.a))return;if(f.b&&(!r.date||r.date>f.b))return;at(r.date,r.mat).inn+=n0(r.qty)});
 summary().forEach(function(s){D.materials.forEach(function(m){var c=cons(s,m.id);if(c==null)return;var o=at(s.date,m.id);o.use+=c;o.useKnown=true})});
 var rows=Object.keys(by).map(function(k){return by[k]}).sort(function(a,b){return b.date.localeCompare(a.date)||String(matName(a.mat)).localeCompare(String(matName(b.mat)),'ar')});
 if(!rows.length){el.innerHTML='<tr><td colspan="5" class="empty">مفيش وارد مسجل في الفترة دي. سجّله في تبويب «الوارد» وهيتقرا هنا لوحده.</td></tr>';return}
 el.innerHTML=rows.map(function(s){var d=rnd(s.inn-rnd(s.use)),col=d<0?'#b91c1c':(d>0?'#166534':'#475569');
  return '<tr><td>'+E(s.date||'—')+'</td><td>'+E(matName(s.mat)||'—')+'</td><td>'+rnd(s.inn)+'</td><td>'+rnd(s.use)+'</td><td style="color:'+col+';font-weight:700">'+d+'</td></tr>'}).join('')}
function gradeTotals(){var t={};function row(g){return t[g]=t[g]||{p:0,d:0,q:0}}
 fpours().forEach(function(p){row(p.grade||'').p+=p.qty});
 fdel().forEach(function(r){if(r.status==='ملغي')return;row(r.grade||'').d+=qtyOf(r)});
 Object.keys(t).forEach(function(k){t[k].q=rnd(t[k].p+t[k].d)});return t}
function drawGradeTotals(){var t=gradeTotals(),ks=Object.keys(t),np=POURS.src==='none';
 var w=$('g-warn');if(w){w.style.display=np?'block':'none';w.textContent=np?('الصبات مش متاحة دلوقتي ('+(POURS.err==='not-signed'?'سجّل الدخول':'مفيش اتصال')+')، فعمود «من الصبات» فاضي والإجمالي ده تسليمات مسجلة بس — مش إنتاج الصبات.'):''}
 $('dsum').innerHTML=ks.length?ks.map(function(k){return '<tr><td>'+E(k?gName(k):'(بدون درجة)')+'</td><td>'+(np&&!t[k].p?'<span class="sm">—</span>':rnd(t[k].p))+'</td><td>'+rnd(t[k].d)+'</td><td><b>'+rnd(t[k].q)+(np?' ⚠':'')+'</b></td></tr>'}).join('')+(ks.length>1?'<tr><td><b>الإجمالي</b></td><td><b>'+(np?'—':rnd(ks.reduce(function(a,k){return a+t[k].p},0)))+'</b></td><td><b>'+rnd(ks.reduce(function(a,k){return a+t[k].d},0))+'</b></td><td><b>'+rnd(ks.reduce(function(a,k){return a+t[k].q},0))+(np?' ⚠':'')+'</b></td></tr>':''):'<tr><td colspan="4" class="empty">لا توجد تسليمات (الملغي غير محسوب).</td></tr>'}
function render(){drawFilters();fillLists();drawDel();drawProd();drawSum();drawPours();drawInward();drawGradeTotals()}
function rec(a,id){return a.filter(function(x){return x.id===id})[0]}
document.addEventListener('input',function(e){var t=e.target;if(!t.matches('input,select'))return;
 if(t.dataset.fn){var f=D.dlFields.filter(function(x){return x.id===t.dataset.fn})[0];if(f){f.name=t.value;save()}return}
 if(t.dataset.o){var tr=t.closest('tr'),k=tr.dataset.k;D.over[k]=D.over[k]||{};if(t.value==='')delete D.over[k][t.dataset.o];else D.over[k][t.dataset.o]=t.value;save();var s=summary().filter(function(x){return x.key===k})[0];if(s){var c=cons(s,t.dataset.o);tr.querySelector('[data-c="'+t.dataset.o+'"]').innerHTML=c==null?'<span class="sm">—</span>':c}drawInward();return}
 var tr=t.closest('#dt tr, #pt tr');if(!tr)return;var isD=!!t.closest('#dt');var r=rec(isD?D.deliveries:D.production,tr.dataset.id);if(!r)return;
 if(t.dataset.f){
  if(t.value==='__new'){var nm=prompt(t.dataset.f==='cn'?'اسم العميل الجديد:':'اسم المشروع الجديد:');nm=nm?String(nm).trim():'';
   if(!nm){render();return}
   if(t.dataset.f==='cn'){r.cid=addClientName(nm);r.cn=nm;r.pn='';r.pid=''}
   else{if(!r.cn){alert('اختر العميل الأول.');render();return}r.pid=addProjName(r.cn,nm);r.pn=nm}
   save();render();return}
  r[t.dataset.f]=t.value;
  if(isD&&t.dataset.f==='cn'){var c=clients().filter(function(x){return x.name===t.value})[0];r.cid=c?c.id:'';r.pn='';r.pid='';save();render();return}
  if(isD&&t.dataset.f==='pn'){var c2=clients().filter(function(x){return x.name===r.cn})[0];var p=c2&&(c2.projects||[]).filter(function(x){return x.name===t.value})[0];r.pid=p?p.id:''}}
 else if(t.dataset.x){r.x=r.x||{};r.x[t.dataset.x]=t.value}
 save();drawSum();drawInward();if(isD)drawGradeTotals()});
document.addEventListener('focusin',function(e){var t=e.target;if(t.dataset&&t.dataset.f==='cn')projList(t.value);if(t.dataset&&t.dataset.f==='pn'){var tr=t.closest('tr');var r=tr&&rec(D.deliveries,tr.dataset.id);if(r)projList(r.cn)}});
document.addEventListener('change',function(e){var t=e.target;if(['f-g','f-s','f-c','f-a','f-b'].indexOf(t.id)>-1)render();else if(t.dataset&&t.dataset.f==='grade'||t.dataset&&t.dataset.f==='date'||t.dataset&&t.dataset.f==='status')render()});
document.addEventListener('click',function(e){var t=e.target;
 if(t.id==='p-refresh'){t.disabled=true;t.textContent='بيتحدّث...';loadPours().then(function(){t.disabled=false;t.textContent='تحديث من صفحات الصب';render()})}
 else if(t.id==='add-d'){var id=uid();D.deliveries.push({id:id,date:today(),no:nextNo(),cn:'',pn:'',grade:'',qty:'',trips:'',vol:'',veh:'',drv:'',status:'',note:'',x:{}});save();['f-g','f-s','f-c','f-a','f-b'].forEach(function(i){$(i).value=''});render();var el=$('dt').querySelector('[data-id="'+id+'"] [data-f=cn]');if(el)el.focus()}
 else if(t.id==='add-p'){var pid=uid();D.production.push({id:pid,date:today(),grade:'',qty:'',trips:'',vol:'',note:''});save();render()}
 else if(t.id==='add-f'){D.dlFields.push({id:uid(),name:''});save();render();var a=$('dh').querySelectorAll('input[data-fn]');if(a.length)a[a.length-1].focus()}
 else if(t.id==='f-x'){['f-g','f-s','f-c','f-a','f-b'].forEach(function(i){$(i).value=''});render()}
 else if(t.dataset&&t.dataset.del){if(!confirm('حذف التسليم؟'))return;D.deliveries=D.deliveries.filter(function(r){return r.id!==t.dataset.del});save();render()}
 else if(t.dataset&&t.dataset.delp){if(!confirm('حذف سجل الإنتاج؟'))return;D.production=D.production.filter(function(r){return r.id!==t.dataset.delp});save();render()}
 else if(t.dataset&&t.dataset.delf){if(!confirm('حذف الحقل وقيمه من كل التسليمات؟'))return;D.dlFields=D.dlFields.filter(function(f){return f.id!==t.dataset.delf});D.deliveries.forEach(function(r){if(r.x)delete r.x[t.dataset.delf]});save();render()}
 else if(t.dataset&&t.dataset.note){var r=rec(D.deliveries,t.dataset.note);if(r)printNote(r)}});
function printNote(r){CCSt.report({title:'Delivery Note',name:'delivery_'+(r.no||'note'),key:'dn',demo:!!r.demo,pages:function(R){var g=gOf(r.grade)||{};
 return [R.sec(1,'Delivery')+R.kv([['Delivery no.',r.no],['Date',r.date],['Status',r.status],['Client',r.cn],['Project',r.pn],['Grade / mix',g.code||''],['Quantity (m3)',qtyOf(r)?String(rnd(qtyOf(r))):''],['Trips x mixer volume (m3)',(r.trips||r.vol)?(r.trips||'-')+' x '+(r.vol||'-'):''],['Vehicle no.',r.veh],['Driver',r.drv]],3)
  +(D.dlFields.length?R.sec(2,'Additional')+R.kv(D.dlFields.map(function(f){return [f.name||'-',(r.x||{})[f.id]]}),3):'')
  +R.sec(D.dlFields.length?3:2,'Notes')+'<div class="rem" style="min-height:50px">'+E(r.note||'')+'</div>'+R.sec(D.dlFields.length?4:3,'Receiver')+'<div class="rem" style="min-height:70px">Name / signature:</div>']}})}
$('print').onclick=function(){var f=dl(),hasDemo=fdel().concat(fprod()).some(function(r){return r.demo});
 CCSt.report({title:'Station: Deliveries and Daily Production',name:'station_deliveries',key:'dl',demo:hasDemo,pages:function(R){
  var rows=sortD(fdel()),S=summary(),M=D.materials;
  var gt=gradeTotals(),gks=Object.keys(gt);
  var first=R.sec(1,'Filter')+R.kv([['Grade',f.g?gName(f.g):'All'],['Status',f.s||'All'],['Client contains',f.c||'All'],['From date',f.a||'All'],['To date',f.b||'All']],3)
   +R.sec(2,'Totals by grade (cancelled not counted)')+R.table(['Grade','From pours m3','Registered deliveries m3','Total m3'],gks.length?gks.map(function(k){return [E(k?gName(k):'(no grade)'),POURS.src==='none'?'':String(rnd(gt[k].p)),String(rnd(gt[k].d)),String(rnd(gt[k].q))]}):[['-','','','']]);
  var hd=['No.','Date','Client','Project','Grade','m3','Vehicle','Driver','Status','Note'].concat(D.dlFields.map(function(x){return E(x.name||'-')}));
  function ln(r){return [E(r.no),E(r.date),E(r.cn),E(r.pn),E(gName(r.grade)),qtyOf(r)?String(rnd(qtyOf(r))):'',E(r.veh),E(r.drv),E(r.status),E(r.note)].concat(D.dlFields.map(function(x){return E((r.x||{})[x.id])}))}
  var out=[],ch=[],i0=0;ch.push(rows.slice(0,20));i0=20;for(var i=i0;i<rows.length;i+=30)ch.push(rows.slice(i,i+30));
  ch.forEach(function(c,i){out.push((i===0?first:'')+R.sec(i===0?3:1,i===0?'Deliveries':'Deliveries (continued)')+R.table(hd,c.length?c.map(ln):[['-']]))});
  var sh=['Date','Grade','From pours m3','Registered deliveries m3','Production without a client m3','Total m3'].concat(M.map(function(m){return E(m.name||'-')+(m.unit?' ('+E(m.unit)+')':'')}));
  function sl(s){return [E(s.date),E(gName(s.grade)),POURS.src==='none'?'':String(rnd(s.p)),String(rnd(s.d)),String(rnd(s.m)),String(rnd(s.q))].concat(M.map(function(m){var c=cons(s,m.id);return c==null?'':String(c)}))}
  var pr=fpours().slice().sort(function(a,b){return (b.date||'').localeCompare(a.date||'')});
  var ph=['Date','Pour','Client','Project','Grade','Mixers','m3','Status'];
  function pl(p){return [E(p.date),E(p.disp),E(p.client),E(p.project),E(gName(p.grade)),String(p.trucks),String(rnd(p.qty)),E(pourLabel(p.status))]}
  var pc=[];for(var q=0;q<pr.length;q+=30)pc.push(pr.slice(q,q+30));if(!pc.length)pc.push([]);
  pc.forEach(function(c,j){out.push(R.sec(1,j===0?'Deliveries from pours (automatic)':'Deliveries from pours (continued)')+(POURS.src==='none'?'<div class="rem">Pours are not available right now - the production total below does not include them.</div>':R.table(ph,c.length?c.map(pl):[['-']])))});
  var per2=30,sc=[];for(var j=0;j<S.length;j+=per2)sc.push(S.slice(j,j+per2));if(!sc.length)sc.push([]);
  sc.forEach(function(c,j){out.push(R.sec(1,j===0?'Daily production and material consumption':'Daily production (continued)')+R.table(sh,c.length?c.map(sl):[['-']]))});
  return out}})};
function boot(){loadPours().then(function(){render()})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else setTimeout(boot,0);
CCSt.bar(D,'deliv',function(){render()});
render()})();
