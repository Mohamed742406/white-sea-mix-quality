(function(){
var KEY='cc-clients',ACT='cc-active';
var TESTS=[['c136','C136 التحليل المنخلي'],['c127','C127 كثافة نوعية خشن'],['c128','C128 كثافة نوعية ناعم'],['c29','C29 الكثافة الظاهرية'],['c131','C131 لوس أنجلوس'],['c117','C117 المواد الأنعم من #200'],['c142','C142 الطين والجزيئات الهشة'],['c88','C88 اختبار الأصالة'],['d2419','D2419 المكافئ الرملي'],['d4791','D4791 الجزيئات المفلطحة'],['c40','C40 الشوائب العضوية'],['tech','TECH ورقة متابعة الفني'],['c39','C39 مقاومة الانضغاط'],['cubes','EN 12390-3 مكعبات'],['mix','تصميم الخلطة ACI'],['bs','تصميم BS / BRE']];
function tn(k){for(var i=0;i<TESTS.length;i++)if(TESTS[i][0]===k)return TESTS[i][1];return k}
function rd(){try{var a=JSON.parse(CCk.g(KEY)||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}}
function wr(a){try{CCk.s(KEY,JSON.stringify(a))}catch(e){}}
function act(){try{return JSON.parse(CCk.g(ACT)||'null')}catch(e){return null}}
function setAct(c,p){try{if(c)CCk.s(ACT,JSON.stringify({c:c,p:p||''}));else CCk.d(ACT)}catch(e){}}
function uid(){return 'x'+Date.now().toString(36)+Math.random().toString(36).slice(2,5)}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var PG=(location.pathname.split('/').pop()||'index.html').replace(/\.html$/,'').toLowerCase();
function find(){var a=act();if(!a)return null;var cl=rd().filter(function(x){return x.id===a.c})[0];if(!cl)return null;var pr=(cl.projects||[]).filter(function(x){return x.id===a.p})[0];return {cl:cl,pr:pr||null}}
function required(f){return !!(f&&f.pr&&f.pr.req&&f.pr.req[PG])}
function setProj(o){try{var p=JSON.parse(CCk.g('cc-proj')||'{}');Object.keys(o).forEach(function(k){if(o[k]==null)delete p[k];else p[k]=o[k]});CCk.s('cc-proj',JSON.stringify(p))}catch(e){}}
function fillInputs(o){var m={'اسم المشروع':o.projectName,'المقاول':o.contractor,'الاستشاري':o.consultant};Object.keys(m).forEach(function(k){var i=document.querySelector('input[placeholder="'+k+'"]');if(i&&m[k]!=null){i.value=m[k];i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))}})}
/* ---- apply on test pages: fill only when this test is on the active project's list; never the phone ---- */
function apply(){var f=find();if(!f)return;var vals={projectName:f.pr?f.pr.name:'',contractor:f.cl.contractor||'',consultant:f.cl.consultant||''};
 if(required(f)){setProj(vals);fillInputs(vals)}
 else{try{var p=JSON.parse(CCk.g('cc-proj')||'{}'),c={};['projectName','contractor','consultant'].forEach(function(k){if(vals[k]&&p[k]===vals[k])c[k]=null});if(Object.keys(c).length){setProj(c);fillInputs({projectName:c.projectName===null?'':undefined,contractor:c.contractor===null?'':undefined,consultant:c.consultant===null?'':undefined})}}catch(e){}}}
function logReport(){var f=find();if(!f||!required(f))return;var a=rd(),cl=a.filter(function(x){return x.id===f.cl.id})[0];if(!cl)return;cl.reports=cl.reports||[];var pr=cl.projects.filter(function(x){return x.id===f.pr.id})[0];cl.reports.push({id:uid(),pg:PG,p:f.pr.id,at:Date.now()});pr.req[PG]='done';wr(a);bar()}
function hook(){
 var n=0,t=setInterval(function(){n++;if(window.CC_report&&!window.CC_report.__cl){var o=window.CC_report;window.CC_report=function(){try{logReport()}catch(e){}return o.apply(this,arguments)};window.CC_report.__cl=1}
 if(window.CC_reportPage&&!window.CC_reportPage.__cl){var o2=window.CC_reportPage;window.CC_reportPage=function(){try{logReport()}catch(e){}return o2.apply(this,arguments)};window.CC_reportPage.__cl=1}
 if(n>40)clearInterval(t)},250);
 document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('#b-print'))logReport()},true)}
/* ---- picker (floating, hidden in print) ---- */
var box;
/* the client picker lives inside the control panel (gear). mount() puts it in a host element; no floating button */
function bar(){if(!box)return;
 var a=rd(),s=act(),f=find(),h='';
 h+='<b>العميل والمشروع</b><div style="margin:6px 0;padding:6px 10px;background:#eef1f6;border-radius:8px;color:#111">العميل الحالي: '+(f?esc(f.cl.name)+(f.pr?' / '+esc(f.pr.name):'')+(required(f)?' ✓':''):'—')+'</div>';
 h+='<select id="cl-c" style="width:100%;margin-bottom:6px;padding:6px;border:1px solid #cbd5e1;border-radius:8px"><option value="">— بدون عميل —</option>'+a.map(function(c){return '<option value="'+c.id+'"'+(s&&s.c===c.id?' selected':'')+'>'+esc(c.name)+'</option>'}).join('')+'</select>';
 if(f){h+='<select id="cl-p" style="width:100%;margin-bottom:6px;padding:6px;border:1px solid #cbd5e1;border-radius:8px"><option value="">— المشروع —</option>'+(f.cl.projects||[]).map(function(p){return '<option value="'+p.id+'"'+(s&&s.p===p.id?' selected':'')+'>'+esc(p.name)+'</option>'}).join('')+'</select>'}
 h+='<div style="font-size:12px;color:#444;margin-bottom:4px">'+(f&&f.pr?(required(f)?'هذا الاختبار ضمن اختبارات المشروع: تتملى بيانات المشروع والمقاول والاستشاري (الهاتف لا).':'هذا الاختبار ليس ضمن اختبارات المشروع: لا تتملى بيانات العميل.'):'اختار العميل والمشروع.')+'</div><a href="clients.html" style="color:#1d4ed8;font-weight:700">إدارة العملاء والمتابعة ←</a>';
 box.innerHTML=h}
window.CCClients={mount:function(host){box=host;if(!host.__b){host.__b=1;host.addEventListener('change',onCh)}bar()}};
function onCh(e){var s=act()||{};if(e.target.id==='cl-c'){setAct(e.target.value,'');var f=find();if(f&&f.cl.projects&&f.cl.projects.length===1)setAct(f.cl.id,f.cl.projects[0].id)}else if(e.target.id==='cl-p'){setAct(s.c,e.target.value)}else return;apply();bar()}
/* ---- clients page ---- */
function page(){var R=document.getElementById('cl-root');if(!R)return false;var sel=null;
 var card='background:var(--cl-card);color:var(--cl-text);border:1px solid var(--cl-line);border-radius:12px;padding:12px;margin-bottom:12px',inp='background:var(--cl-field);color:var(--cl-text);border:1px solid var(--cl-line);border-radius:6px;padding:5px 8px;width:100%;font:inherit',bt='border:1px solid #3b82f6;background:rgba(59,130,246,.15);color:var(--cl-link);border-radius:8px;padding:5px 12px;cursor:pointer;font:700 12px Cairo,system-ui,sans-serif';
 function draw(){var a=rd(),c=a.filter(function(x){return x.id===sel})[0],h='<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:12px"><h1 style="font-size:20px;font-weight:800;flex:1">العملاء ومتابعة الاختبارات</h1><a href="index.html" style="'+bt+'">الرئيسية</a><button id="cl-new" style="'+bt+'">+ عميل جديد</button></div>';
  h+='<div style="'+card+'">'+(a.length?a.map(function(x){var tot=0,dn=0;(x.projects||[]).forEach(function(p){Object.keys(p.req||{}).forEach(function(k){tot++;if(p.req[k]==='done')dn++})});return '<button data-sel="'+x.id+'" style="'+bt+';margin:2px;'+(x.id===sel?'background:rgba(59,130,246,.4)':'')+'">'+esc(x.name)+' ('+dn+'/'+tot+')</button>'}).join(''):'<div style="opacity:.7">لا يوجد عملاء بعد. اضغط "+ عميل جديد".</div>')+'</div>';
  if(c){h+='<div style="'+card+'"><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px">'+[['name','اسم العميل'],['phone','الهاتف (لا يُطبع)'],['contractor','المقاول'],['consultant','الاستشاري']].map(function(f){return '<label style="font-size:11px">'+f[1]+'<input data-f="'+f[0]+'" value="'+esc(c[f[0]])+'" style="'+inp+'"></label>'}).join('')+'</div><label style="font-size:11px;display:block;margin-top:6px">ملاحظات<input data-f="notes" value="'+esc(c.notes)+'" style="'+inp+'"></label><div style="margin-top:8px;display:flex;gap:6px"><button id="cl-use" style="'+bt+'">استخدم هذا العميل في الاختبارات</button><button id="cl-del" style="'+bt+';border-color:#ef4444;color:var(--cl-danger)">حذف العميل</button></div></div>';
   h+='<div style="'+card+'"><div style="display:flex;align-items:center;margin-bottom:6px"><b style="flex:1">المشاريع والاختبارات المطلوبة</b><button id="pr-new" style="'+bt+'">+ مشروع</button></div>'+(c.projects||[]).map(function(p){var rq=p.req||{};return '<div style="border:1px dashed #475569;border-radius:10px;padding:8px;margin-bottom:8px"><div style="display:flex;gap:6px;margin-bottom:6px"><input data-pf="name" data-p="'+p.id+'" value="'+esc(p.name)+'" placeholder="اسم المشروع" style="'+inp+'"><input data-pf="site" data-p="'+p.id+'" value="'+esc(p.site)+'" placeholder="موقع المشروع (لا يُطبع)" style="'+inp+'"><button data-pdel="'+p.id+'" style="'+bt+';border-color:#ef4444;color:var(--cl-danger)">حذف</button></div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:4px">'+TESTS.map(function(t){var st=rq[t[0]];return '<div style="display:flex;gap:4px;align-items:center;font-size:12px"><input type="checkbox" data-rq="'+t[0]+'" data-p="'+p.id+'"'+(st?' checked':'')+'><span style="flex:1">'+t[1]+'</span>'+(st?'<select data-st="'+t[0]+'" data-p="'+p.id+'" style="background:var(--cl-field);color:var(--cl-text);border:1px solid var(--cl-line);border-radius:6px;font-size:11px"><option value="todo"'+(st==='todo'?' selected':'')+'>لم يُنفَّذ</option><option value="done"'+(st==='done'?' selected':'')+'>تم</option></select>':'')+'</div>'}).join('')+'</div></div>'}).join('')+'</div>';
   var rep=(c.reports||[]).slice().reverse();h+='<div style="'+card+'"><b>سجل التقارير</b>'+(rep.length?'<table style="width:100%;font-size:12px;margin-top:6px;border-collapse:collapse">'+rep.map(function(r){var p=(c.projects||[]).filter(function(x){return x.id===r.p})[0];return '<tr><td style="border:1px solid var(--st-line);padding:3px 6px">'+new Date(r.at).toLocaleString('en-GB')+'</td><td style="border:1px solid var(--st-line);padding:3px 6px">'+esc(tn(r.pg))+'</td><td style="border:1px solid var(--st-line);padding:3px 6px">'+esc(p?p.name:'')+'</td><td style="border:1px solid var(--st-line);padding:3px 6px"><a href="'+r.pg+'.html" style="color:var(--cl-link)">فتح</a></td></tr>'}).join('')+'</table>':'<div style="opacity:.7;font-size:12px">لا تقارير بعد. التقرير الذي يُنشأ من اختبار مطلوب للمشروع النشط يُسجَّل هنا ويتحول الاختبار إلى "تم".</div>')+'</div>'}
  R.innerHTML=h;
  function ch(fn){var a2=rd(),c2=a2.filter(function(x){return x.id===sel})[0];if(c2){fn(c2);wr(a2)}}
  R.querySelectorAll('[data-sel]').forEach(function(b){b.onclick=function(){sel=b.dataset.sel;draw()}});
  var q=function(i){return R.querySelector('#'+i)};
  q('cl-new').onclick=function(){var a2=rd(),n={id:uid(),name:'عميل جديد',phone:'',contractor:'',consultant:'',notes:'',projects:[],reports:[]};a2.push(n);wr(a2);sel=n.id;draw()};
  R.querySelectorAll('[data-f]').forEach(function(i){i.oninput=function(){ch(function(c2){c2[i.dataset.f]=i.value})}});
  if(c){q('cl-use').onclick=function(){setAct(c.id,(c.projects[0]||{}).id||'');alert('تم. اختار الاختبار من الرئيسية: بيانات المشروع تتملى في الاختبارات المطلوبة فقط.')};
   q('cl-del').onclick=function(){if(confirm('حذف العميل وكل سجله؟')){var a2=rd().filter(function(x){return x.id!==sel});wr(a2);var s=act();if(s&&s.c===sel)setAct(null);sel=null;draw()}};
   q('pr-new').onclick=function(){ch(function(c2){c2.projects=c2.projects||[];c2.projects.push({id:uid(),name:'مشروع جديد',site:'',req:{}})});draw()};
   R.querySelectorAll('[data-pf]').forEach(function(i){i.oninput=function(){ch(function(c2){c2.projects.forEach(function(p){if(p.id===i.dataset.p)p[i.dataset.pf]=i.value})})}});
   R.querySelectorAll('[data-pdel]').forEach(function(b){b.onclick=function(){if(confirm('حذف المشروع؟')){ch(function(c2){c2.projects=c2.projects.filter(function(p){return p.id!==b.dataset.pdel})});draw()}}});
   R.querySelectorAll('[data-rq]').forEach(function(i){i.onchange=function(){ch(function(c2){c2.projects.forEach(function(p){if(p.id===i.dataset.p){p.req=p.req||{};if(i.checked)p.req[i.dataset.rq]='todo';else delete p.req[i.dataset.rq]}})});draw()}});
   R.querySelectorAll('[data-st]').forEach(function(i){i.onchange=function(){ch(function(c2){c2.projects.forEach(function(p){if(p.id===i.dataset.p)p.req[i.dataset.st]=i.value})});draw()}})}}
 var a0=rd(),s0=act();sel=s0&&s0.c||(a0[0]&&a0[0].id)||null;draw();return true}
function boot(){if(page())return;if(['dashboard','index','verify','clients'].indexOf(PG)>=0)return;apply();bar();hook()}
window.CCCL={find:find,apply:apply,log:logReport,tests:TESTS};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(boot,400)});else setTimeout(boot,400);
})();
