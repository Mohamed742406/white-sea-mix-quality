/* Sample group code log: every code with its site, project, consultant, element, concrete type, pour date, technicians and cubes. */
(function(){
var root=document.getElementById('pq-root');
var rows=[],setsAll=[];
function cubeOf(pid){var n=0,any=false;setsAll.forEach(function(s){if(s.pourId===pid||(s._path||'').indexOf('/pq_pours/'+pid+'/')>=0){any=true;n+=(+s.count||0)}});return any?n:''}
function esc(s){return PQ.esc(s)}
var ST={open:['جارية','g'],closed:['بانتظار الاعتماد','y'],approved:['معتمدة','b'],planned:['مخططة','n']};
function techs(p){var n=p.techNames||{};var a=Object.keys(n).map(function(k){return n[k]});if(!a.length&&p.createdByName)a=[p.createdByName];return a.join('، ')}
function mixOf(p){var f=p.f||{};return[f.mix,f.spec28?('جهد '+f.spec28+' MPa'):'',f.cementContent?('محتوى '+f.cementContent):''].filter(Boolean).join(' · ')}
function build(ps){return ps.filter(function(p){return p.code}).map(function(p){var f=p.f||{};return{id:p._id,seq:p.codeSeq||0,year:p.codeYear||'',code:p.code,site:p.site||'',client:f.client||'',project:p.project||f.project||'',consultant:f.consultant||'',element:f.structure||'',mix:mixOf(p),date:p.date||'',tech:techs(p),cubes:cubeOf(p._id),status:p.status||'',disp:p.disp||''}}).sort(function(a,b){return(b.year-a.year)||(b.seq-a.seq)})}
function filtered(){var q=(document.getElementById('cd-q')||{}).value||'',s=(document.getElementById('cd-site')||{}).value||'',y=(document.getElementById('cd-year')||{}).value||'';q=q.trim().toLowerCase();
 return rows.filter(function(r){if(s&&r.site!==s)return false;if(y&&String(r.year)!==y)return false;if(q&&(r.code+' '+r.site+' '+r.client+' '+r.project+' '+r.consultant+' '+r.element+' '+r.tech+' '+r.disp).toLowerCase().indexOf(q)<0)return false;return true})}
function drawRows(){var rs=filtered(),box=document.getElementById('cd-body');
 box.innerHTML=rs.length?rs.map(function(r){var st=ST[r.status]||['—','n'];
  return '<tr><td data-h="الكود"><b dir="ltr" style="display:inline-block;white-space:nowrap">'+esc(r.code)+'</b><br><span class="pq-mut">'+esc(r.disp)+'</span></td><td data-h="الموقع">'+esc(r.site)+'</td><td data-h="العميل / المشروع">'+esc(r.client)+'<br><span class="pq-mut">'+esc(r.project)+'</span></td><td data-h="الاستشاري">'+esc(r.consultant)+'</td><td data-h="العنصر">'+esc(r.element)+'</td><td data-h="الخرسانة">'+esc(r.mix)+'</td><td data-h="تاريخ الصب">'+esc(r.date)+'</td><td data-h="الفني">'+esc(r.tech)+'</td><td data-h="المكعبات">'+esc(r.cubes===''?'—':r.cubes)+'</td><td data-h="الحالة"><span class="pq-chip '+st[1]+'">'+st[0]+'</span></td><td><a class="pq-btn ghost sm" href="pq-pour.html?id='+esc(r.id)+'">فتح</a></td></tr>'}).join(''):'<tr><td colspan="11" class="pq-mut" style="text-align:center">لا توجد أكواد.</td></tr>';
 var c=document.getElementById('cd-cnt');if(c)c.textContent=rs.length+' كود'}
function csv(){var rs=filtered(),H=['الكود','رقم الصبة','الموقع','العميل','المشروع','الاستشاري','العنصر','الخرسانة','تاريخ الصب','الفني','المكعبات','الحالة'];
 var L=[H].concat(rs.map(function(r){return[r.code,r.disp,r.site,r.client,r.project,r.consultant,r.element,r.mix,r.date,r.tech,r.cubes,(ST[r.status]||['—'])[0]]}));
 var t='\ufeff'+L.map(function(a){return a.map(function(v){v=String(v==null?'':v);return '"'+v.replace(/"/g,'""')+'"'}).join(',')}).join('\r\n');
 var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv;charset=utf-8'}));a.download='sample-codes-'+PQ.today()+'.csv';a.click()}
function draw(){var sites=[],years=[];rows.forEach(function(r){if(r.site&&sites.indexOf(r.site)<0)sites.push(r.site);if(r.year&&years.indexOf(String(r.year))<0)years.push(String(r.year))});
 root.innerHTML='<div class="pq-card"><div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px"><h2 style="margin:0">سجل الاكواد <span class="pq-chip n" id="cd-cnt"></span></h2><div style="display:flex;gap:6px"><button class="pq-btn sm" id="cd-csv">تصدير CSV</button><button class="pq-btn ghost sm" onclick="window.print()">طباعة</button></div></div>'
 +'<p class="pq-mut" style="margin:6px 0 10px">كل كود عينة مربوط بالموقع والمشروع والاستشاري والعنصر ونوع الخرسانة وتاريخ الصب والفني وعدد المكعبات.</p>'
 +'<div class="pq-grid c3"><div class="pq-f"><label>بحث</label><input id="cd-q" placeholder="كود، موقع، عميل، فني..."></div><div class="pq-f"><label>الموقع</label><select id="cd-site"><option value="">الكل</option>'+sites.map(function(s){return '<option>'+esc(s)+'</option>'}).join('')+'</select></div><div class="pq-f"><label>السنة</label><select id="cd-year"><option value="">الكل</option>'+years.sort().map(function(s){return '<option>'+esc(s)+'</option>'}).join('')+'</select></div></div>'
 +'<div class="pq-tw" style="margin-top:10px"><table class="pq-tbl resp"><thead><tr><th>الكود</th><th>الموقع</th><th>العميل / المشروع</th><th>الاستشاري</th><th>العنصر</th><th>الخرسانة</th><th>تاريخ الصب</th><th>الفني</th><th>المكعبات</th><th>الحالة</th><th></th></tr></thead><tbody id="cd-body"></tbody></table></div></div>';
 ['cd-q','cd-site','cd-year'].forEach(function(i){var e=document.getElementById(i);e.oninput=e.onchange=drawRows});
 document.getElementById('cd-csv').onclick=csv;drawRows()}
PQui.boot('سجل الاكواد',function(me){Promise.all([PQ.listColl(PQ.labPath()+'/pq_pours',1000),PQ.queryGroup('sets',null,3000).catch(function(){return[]})]).then(function(r){setsAll=r[1];rows=build(r[0]);draw()},function(e){root.innerHTML='<div class="pq-card">تعذر التحميل: '+esc(e&&e.message||e)+'</div>'})});
})();
