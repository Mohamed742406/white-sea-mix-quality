/* Site complaints log + per-site/per-type analysis (quality manager & plant manager). */
(function(){
var root=document.getElementById('pq-root');
function esc(s){return PQ.esc(s)}
var sites=[];
PQui.boot('شكاوى المواقع',function(me){
 var canDel=me.role==='manager'||me.role==='quality';
 function load(){return Promise.all([PQ.listColl(PQ.labPath()+'/pq_sites',100),PQ.listColl(PQ.labPath()+'/pq_complaints',500)]).then(function(r){sites=r[0];return r[1]})}
 function draw(items){
  var h='<div class="pq-card"><h2>تسجيل شكوى</h2><div class="pq-grid">';
  h+='<div class="pq-f"><label>الموقع</label><select id="cf-site"><option value="">— اختر —</option>'+sites.map(function(s){return '<option value="'+esc(s.name||s._id)+'">'+esc(s.name||s._id)+'</option>'}).join('')+'</select></div>';
  h+='<div class="pq-f"><label>التاريخ</label><input id="cf-date" type="date" value="'+PQ.today()+'"></div>';
  h+='<div class="pq-f"><label>نوع الشكوى</label><select id="cf-type"><option>جودة الخرسانة</option><option>تأخير التوريد</option><option>الهبوط / القوام</option><option>درجة الحرارة</option><option>أخرى</option></select></div>';
  h+='<div class="pq-f"><label>الحالة</label><select id="cf-status"><option>مفتوحة</option><option>قيد المعالجة</option><option>مغلقة</option></select></div>';
  h+='<div class="pq-f" style="grid-column:1/-1"><label>وصف الشكوى</label><input id="cf-text"></div></div>';
  h+='<button class="pq-btn block" id="cf-save" style="margin-top:10px;max-width:280px">حفظ الشكوى</button></div>';
  /* analysis */
  var bySite={},byType={};var open=items.filter(function(c){return c.status!=='مغلقة'}).length;
  items.forEach(function(c){bySite[c.site]=(bySite[c.site]||0)+1;byType[c.type]=(byType[c.type]||0)+1});
  h+='<div class="pq-cards" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">'+[['إجمالي الشكاوى',items.length],['شكاوى مفتوحة',open]].map(function(c){return '<div class="pq-card" style="text-align:center"><div style="font-size:26px;font-weight:800">'+c[1]+'</div><div class="pq-mut" style="font-size:12.5px">'+c[0]+'</div></div>'}).join('')+'</div>';
  h+='<div class="pq-card"><h2>تحليل الشكاوى</h2><div class="pq-tw"><table class="pq-tbl resp"><thead><tr><th>الموقع</th><th>عدد الشكاوى</th><th>أكثر نوع</th></tr></thead><tbody>';
  h+=Object.keys(bySite).map(function(sn){var tp={};items.filter(function(c){return c.site===sn}).forEach(function(c){tp[c.type]=(tp[c.type]||0)+1});var top=Object.keys(tp).sort(function(a,b){return tp[b]-tp[a]})[0];
   return '<tr><td data-h="الموقع">'+esc(sn)+'</td><td data-h="عدد الشكاوى">'+bySite[sn]+'</td><td data-h="أكثر نوع">'+esc(top||'—')+'</td></tr>'}).join('')||'<tr><td colspan="3" class="pq-mut">لا شكاوى مسجلة.</td></tr>';
  h+='</tbody></table></div></div>';
  h+='<div class="pq-card"><h2>سجل الشكاوى</h2><div class="pq-tw"><table class="pq-tbl resp"><thead><tr><th>التاريخ</th><th>الموقع</th><th>النوع</th><th>الوصف</th><th>الحالة</th><th></th></tr></thead><tbody>';
  h+=items.slice().sort(function(a,b){return(b.date||'').localeCompare(a.date||'')}).map(function(c){var chip=c.status==='مغلقة'?'g':(c.status==='قيد المعالجة'?'o':'r');
   return '<tr><td data-h="التاريخ">'+esc(c.date||'')+'</td><td data-h="الموقع">'+esc(c.site||'')+'</td><td data-h="النوع">'+esc(c.type||'')+'</td><td data-h="الوصف">'+esc(c.text||'')+'</td><td data-h="الحالة"><span class="pq-chip '+chip+'">'+esc(c.status||'مفتوحة')+'</span></td><td>'+(canDel?'<button class="pq-btn ghost sm" data-close="'+c._path+'">إغلاق</button>':'')+'</td></tr>'}).join('')||'<tr><td colspan="6" class="pq-mut">لا شكاوى مسجلة.</td></tr>';
  h+='</tbody></table></div></div>';
  root.innerHTML=h;
  root.querySelector('#cf-save').onclick=function(){var rec={site:val('cf-site'),date:val('cf-date'),type:val('cf-type'),status:val('cf-status'),text:val('cf-text'),by:me.email,byName:me.name||me.email,at:Date.now()};
   if(!rec.site||!rec.text){alert('اختر الموقع واكتب وصف الشكوى.');return}
   PQ.createDoc(PQ.labPath()+'/pq_complaints',null,rec).then(function(){return PQ.audit('complaint',rec.site,'شكوى '+rec.type+' — '+rec.site)}).then(function(){load().then(draw)})};
  [].forEach.call(root.querySelectorAll('[data-close]'),function(b){b.onclick=function(){PQ.patchDoc(b.dataset.close,{status:'مغلقة'}).then(function(){load().then(draw)})}});
 }
 function val(id){var e=root.querySelector('#'+id);return e?e.value.trim():''}
 load().then(draw);
});
})();
