/* Station section, phase 1: materials, grades and consumption rates. All values are entered by the user. */
(function(){
var D=CCSt.load(),head;
function uid(){return CCSt.uid()}
function save(){CCSt.save(D);pubMixes()}
/* لقطة الخلطات والخامات تتكتب في مستند المحطة pq_meta/station، عشان صفحات الصب والبرنامج اليومي تقراها من أي جهاز مش من المتصفح اللي اتسجلت فيه بس */
var pubBody='',pubT=null,pubLab='';
function pubEmail(){try{return (((JSON.parse(CCk.g('cc_fb_auth')||'{}')||{}).e)||'').toLowerCase()}catch(e){return ''}}
function pubSnapshot(){var mats=(D.materials||[]).filter(function(m){return !m.demo}),gs=(D.grades||[]).filter(function(g){return !g.demo});
 if(!mats.length&&!gs.length)return '';var o={materials:mats,grades:gs};
 if(D.admLock&&D.admLock.productId)o.admLock=D.admLock;
 return JSON.stringify(o)}
function pubMixes(){try{
 if(!(window.CCVer&&CCVer.signedIn&&CCVer.signedIn()))return;
 var b=pubSnapshot();if(!b||b===pubBody)return;
 clearTimeout(pubT);pubT=setTimeout(function(){pubSend(b)},2500)}catch(e){}}
function pubSend(body){try{
 var C=CCVer.cfg(),e=pubEmail();if(!e||!C||!C.fs)return;
 CCVer.getToken().then(function(t){var H={Authorization:'Bearer '+t,'Content-Type':'application/json'};
  var users=C.fs+'/v1/projects/'+C.projectId+'/databases/(default)/documents/station_users/'+encodeURIComponent(e);
  return fetch(users,{headers:{Authorization:'Bearer '+t}}).then(function(r){return r.json()}).then(function(j){
   var lab=((j&&j.fields&&j.fields.lab&&j.fields.lab.stringValue)||pubLab||'').trim();if(!lab)return;pubLab=lab;
   var base=C.fs+'/v1/projects/'+C.projectId+'/databases/(default)/documents/station_labs/'+encodeURIComponent(lab)+'/pq_meta';
   var fields={json:{stringValue:body},at:{integerValue:String(Date.now())},by:{stringValue:e}};
   return fetch(base+'/station',{method:'PATCH',headers:H,body:JSON.stringify({fields:fields})}).then(function(r){
    if(r.ok){pubBody=body;return}
    return fetch(base+'?documentId=station',{method:'POST',headers:H,body:JSON.stringify({fields:fields})}).then(function(r2){if(r2.ok)pubBody=body})})})}).catch(function(){})}catch(e){}}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')}
function $(i){return document.getElementById(i)}
function inp(v,attrs){return '<input value="'+esc(v)+'" '+(attrs||'')+'>'}
function render(){
 var mt=$('mt');
 mt.innerHTML=D.materials.length?D.materials.map(function(m){return '<tr data-id="'+m.id+'"><td>'+inp(m.name,'data-f="name" placeholder="اسم الخامة"')+'</td><td>'+inp(m.unit,'data-f="unit" placeholder="الوحدة"')+'</td><td>'+inp(m.open,'data-f="open" inputmode="decimal"')+'</td><td>'+inp(m.alert,'data-f="alert" inputmode="decimal"')+'</td><td><button class="del" data-del="'+m.id+'">حذف</button></td></tr>'}).join(''):'<tr><td colspan="5" class="empty">لم تُضف خامات بعد. اضغط "+ خامة".</td></tr>';
 head=function(){var gh='<tr><th>كود الدرجة</th><th>الوصف</th>'+D.materials.map(function(m){return '<th>'+esc(m.name||'خامة')+(m.unit?' <span class="sm" style="color:#dbeafe">('+esc(m.unit)+'/م٣)</span>':'')+'</th>'}).join('')+'<th>مرجع التصميم</th><th></th></tr>';
 $('gh').innerHTML=gh}
 head();
 $('gt').innerHTML=D.grades.length?D.grades.map(function(g){return '<tr data-id="'+g.id+'"><td>'+inp(g.code,'data-f="code" placeholder="الكود"')+'</td><td>'+inp(g.desc,'data-f="desc"')+'</td>'+D.materials.map(function(m){return '<td>'+inp((g.rates||{})[m.id],'data-r="'+m.id+'" inputmode="decimal"')+'</td>'}).join('')+'<td>'+inp(g.ref,'data-f="ref"')+'</td><td><button class="del" data-delg="'+g.id+'">حذف</button></td></tr>'}).join(''):'<tr><td colspan="'+(D.materials.length+4)+'" class="empty">لم تُضف درجات بعد. اضغط "+ درجة / خلطة".</td></tr>';
 ['waste','cap','tgt'].forEach(function(k){$('s-'+k).value=D.settings[k]||''})}
function find(a,id){return a.filter(function(x){return x.id===id})[0]}
document.addEventListener('input',function(e){var t=e.target;if(!t.matches('input'))return;
 if(t.id&&t.id.indexOf('s-')===0){D.settings[t.id.slice(2)]=t.value;save();return}
 var tr=t.closest('tr');if(!tr)return;var id=tr.dataset.id;
 if(tr.parentNode.id==='mt'){var m=find(D.materials,id);if(m&&t.dataset.f){m[t.dataset.f]=t.value;save()}}
 else if(tr.parentNode.id==='gt'){var g=find(D.grades,id);if(!g)return;if(t.dataset.f)g[t.dataset.f]=t.value;else if(t.dataset.r){g.rates=g.rates||{};g.rates[t.dataset.r]=t.value}save()}});
/* header labels follow the material name after editing finishes */
document.addEventListener('change',function(e){var tr=e.target.closest&&e.target.closest('#mt tr');if(tr)head()});
document.addEventListener('click',function(e){var t=e.target;
 if(t.id==='add-m'){D.materials.push({id:uid(),name:'',unit:'',open:'',alert:''});save();render();var i=$('mt').querySelector('tr:last-child input');if(i)i.focus()}
 else if(t.id==='add-g'){D.grades.push({id:uid(),code:'',desc:'',rates:{},ref:''});save();render();var j=$('gt').querySelector('tr:last-child input');if(j)j.focus()}
 else if(t.dataset&&t.dataset.del){if(!confirm('حذف الخامة ومعدلاتها من كل الدرجات؟'))return;D.materials=D.materials.filter(function(m){return m.id!==t.dataset.del});D.grades.forEach(function(g){if(g.rates)delete g.rates[t.dataset.del]});save();render()}
 else if(t.dataset&&t.dataset.delg){if(!confirm('حذف الدرجة؟'))return;D.grades=D.grades.filter(function(g){return g.id!==t.dataset.delg});save();render()}});

$('print').onclick=function(){var E=CCSt.esc,hasDemo=CCSt.hasDemo(D);
 CCSt.report({title:'Station: Materials and Mix Consumption Rates',name:'station_mixes',key:'mix',demo:hasDemo,pages:function(R){
  var mats=D.materials,e=function(v){return E(v)};
  var b=R.sec(1,'Materials')+R.table(['Material','Unit','Opening balance','Alert limit'],mats.length?mats.map(function(m){return [e(m.name),e(m.unit),e(m.open),e(m.alert)]}):[['-','','','']])
   +R.sec(2,'Grades and consumption rate per m3')+R.table(['Code','Description'].concat(mats.map(function(m){return e(m.name)+(m.unit?' ('+e(m.unit)+'/m3)':'')}),['Design reference']),D.grades.length?D.grades.map(function(g){return [e(g.code),e(g.desc)].concat(mats.map(function(m){return e((g.rates||{})[m.id])}),[e(g.ref)])}):[['-','']])
   +R.sec(3,'Limits and settings')+R.kv([['Waste review limit (%)',D.settings.waste],['Maximum plant capacity (m3/day)',D.settings.cap],['Daily target (m3/day)',D.settings.tgt]],3);
  return [b]}})};
CCSt.bar(D,'mix',render);
render();pubMixes()})();
