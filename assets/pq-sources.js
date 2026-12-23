/* مصادر الخامات والموردون — صفحة مستقلة (كانت آخر صفحة «اختبارات المواد») عشان تبقى بند في قائمة أمين المخزن.
   أمين المخزن: عرض فقط. مدير المحطة ومدير الجودة: إضافة وحذف.
   نفس مجموعة المصادر اللي بتغذّي خانة «المصدر» في تسجيل الوارد واختبارات المواد (station_labs/{lab}/pq_sources). */
(function(){
var root=document.getElementById('pq-root');
var me=null,sources=[];
var MATS=['أسمنت','رمل','سن 1','سن 2','مياه','إضافات'];
function esc(s){return PQ.esc(s)}
function canEdit(){return PQ.hasAny(['manager','quality'])}
function load(){
 /* seedSources بينشئ المصادر الافتراضية لو المجموعة فاضية — للأدوار اللي ليها صلاحية الكتابة بس */
 if(canEdit())return PQ.seedSources().then(function(x){sources=x||[]});
 return PQ.listColl(PQ.labPath()+'/pq_sources',500).then(function(x){sources=x||[]});
}
function draw(){
 var ed=canEdit();
 var h='<style>.src-g{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}@media(max-width:900px){.src-g{grid-template-columns:repeat(2,1fr)}}@media(max-width:560px){.src-g{grid-template-columns:1fr}}'
  +'.src-c{border:1px solid var(--pq-line,#d7deea);border-radius:12px;padding:10px 12px;background:var(--pq-card,#fff);display:flex;flex-direction:column;gap:8px}'
  +'.src-c h3{margin:0;font-size:14px;display:flex;justify-content:space-between;align-items:center}.src-c h3 span{font-size:11px;font-weight:700;color:#64748b;background:#eef1f6;border-radius:999px;padding:1px 8px}'
  +'.src-l{display:flex;flex-wrap:wrap;gap:6px;min-height:26px;align-content:flex-start}.src-l .pq-chip{margin:0}.src-l b{cursor:pointer;color:#b91c1c;margin-inline-start:4px}'
  +'.src-a{display:flex;gap:6px;margin-top:auto}.src-a input{flex:1;min-width:0;padding:9px 10px;border:1px solid #cbd5e1;border-radius:8px;font:inherit;background:#fff;color:inherit}'
  +'.src-a .pq-btn{max-width:none;white-space:nowrap}</style>';
 h+='<div class="pq-card"><h2 style="margin:0">مصادر الخامات والموردون</h2>'
  +'<div class="pq-mut" style="font-size:12.5px;margin-top:4px">القائمة دي هي اللي بتظهر في خانة «المصدر» جوه تسجيل الوارد وفي اختبارات المواد.</div>'
  +(ed?'':'<div class="pq-note blue" style="margin-top:8px;font-size:12.5px">عرض فقط — إضافة المصادر وحذفها من صلاحية مدير المحطة أو مدير الجودة.</div>')+'</div>';
 h+='<div class="src-g">'+MATS.map(function(m){
  var items=sources.filter(function(x){return x.mat===m});
  return '<div class="src-c"><h3>'+esc(m)+'<span>'+items.length+'</span></h3><div class="src-l">'
   +(items.map(function(x){return '<span class="pq-chip n">'+esc(x.name)+(ed?' <b data-dsrc="'+esc(x._id)+'" title="حذف المصدر">×</b>':'')+'</span>'}).join('')||'<span class="pq-mut" style="font-size:12px">لا مصادر بعد</span>')
   +'</div>'+(ed?'<div class="src-a"><input data-srcname="'+esc(m)+'" placeholder="اسم المصدر / المورد"><button class="pq-btn sm" type="button" data-srcadd="'+esc(m)+'">إضافة</button></div>':'')
   +'</div>'}).join('')+'</div>';
 h+='<div class="pq-note" style="margin-top:10px;font-size:12.5px">المصادر دي بتتسجل باسم المحطة، فأي مستخدم بيختار منها في الوارد أو في الاختبارات. لو المصدر مش موجود اطلب إضافته من مدير المحطة.</div>';
 root.innerHTML=h;
 wire();
}
function wire(){
 [].forEach.call(root.querySelectorAll('[data-srcadd]'),function(b){
  var inp=root.querySelector('[data-srcname="'+b.getAttribute('data-srcadd')+'"]');
  function go(){var n=(inp.value||'').trim();if(!n){inp.focus();return}
   b.disabled=true;
   PQ.createDoc(PQ.labPath()+'/pq_sources',null,{mat:b.getAttribute('data-srcadd'),name:n,by:me.email,at:Date.now()})
    .then(function(){return PQ.audit('source-add',b.getAttribute('data-srcadd'),n)})
    .then(function(){return load()}).then(function(){draw()},function(e){b.disabled=false;alert('فشل الحفظ: '+((e&&e.message)||e))})}
  b.onclick=go;
  if(inp)inp.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();go()}}
 });
 [].forEach.call(root.querySelectorAll('[data-dsrc]'),function(b){b.onclick=function(){
  var id=b.getAttribute('data-dsrc'),nm=b.parentNode.textContent.replace('×','').trim();
  if(!confirm('حذف المصدر «'+nm+'»؟ السجلات القديمة اللي اختارته تفضل زي ما هي.'))return;
  PQ.delDoc(PQ.labPath()+'/pq_sources/'+id).then(function(){return PQ.audit('source-del',nm,'')}).then(function(){return load()}).then(function(){draw()},function(e){alert('تعذر الحذف: '+((e&&e.message)||e))})}});
}
PQui.boot('مصادر الخامات',function(m){me=m;
 load().then(draw).catch(function(e){root.innerHTML='<div class="pq-card"><b>تعذّر تحميل المصادر</b><div class="pq-mut">'+esc(String(e&&e.message||e))+'</div></div>'})});
})();
