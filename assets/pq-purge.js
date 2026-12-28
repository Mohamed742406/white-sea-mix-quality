/* Purge & backup core (used by «مسح البيانات» page and by the pour page's cascade delete).
   Everything here works through the Firestore REST API with the signed-in manager's own token, so the
   Firestore rules stay the last word: the page cannot delete anything the rules forbid.
   Rules that shape the design (firestore_rules_pq.txt):
     • station_labs/{lab}/b/{bucket}  → no delete; the wipe writes tombstones (d:true) and bumps the bucket rev
       in m/meta, so every other device deletes its local copy on the next sync instead of re-uploading it.
     • pq_meta, pq_audit, pq_join, pq_notify, pq_shares → no delete; counters are reset, shares are revoked.
     • everything else is deleted document by document (subcollections first, then the parent). */
(function(){
if(window.PQPurge)return;
function LP(){return PQ.labPath()}
/* ---------- Firestore value helpers (same shape the app already uses) ---------- */
function enc(v){if(v===null||v===undefined)return{nullValue:null};
 if(typeof v==='boolean')return{booleanValue:v};
 if(typeof v==='number')return isFinite(v)?(Number.isInteger(v)&&Math.abs(v)<9e15?{integerValue:String(v)}:{doubleValue:v}):{nullValue:null};
 if(typeof v==='string')return{stringValue:v};
 if(Array.isArray(v))return{arrayValue:{values:v.map(enc)}};
 if(typeof v==='object'){var f={};Object.keys(v).forEach(function(k){if(v[k]!==undefined)f[k]=enc(v[k])});return{mapValue:{fields:f}}}
 return{stringValue:String(v)}}
function encF(o){var f={};Object.keys(o||{}).forEach(function(k){if(o[k]!==undefined)f[k]=enc(o[k])});return f}
function dec(v){if(!v)return null;
 if(v.nullValue!==undefined)return null;
 if(v.booleanValue!==undefined)return v.booleanValue;
 if(v.integerValue!==undefined)return Number(v.integerValue);
 if(v.doubleValue!==undefined)return v.doubleValue;
 if(v.stringValue!==undefined)return v.stringValue;
 if(v.timestampValue!==undefined)return v.timestampValue;
 if(v.arrayValue)return(v.arrayValue.values||[]).map(dec);
 if(v.mapValue)return decF(v.mapValue.fields||{});
 return null}
function decF(f){var o={};Object.keys(f||{}).forEach(function(k){o[k]=dec(f[k])});return o}
function docOf(d){if(!d)return null;var o=decF(d.fields||{});o._id=d.name?d.name.split('/').pop():'';o._path=d.name?d.name.slice(d.name.indexOf('/documents/')+10):'';o._ut=d.updateTime||'';return o}
function full(path){var C=CCVer.cfg();return 'projects/'+C.projectId+'/databases/(default)/documents'+path}
function strip(d){var o={};Object.keys(d||{}).forEach(function(k){if(k==='_id'||k==='_path'||k==='_ut')return;o[k]=d[k]});return o}
function sleep(ms){return new Promise(function(ok){setTimeout(ok,ms)})}
/* ---------- شبكة الموبايل ----------
   طلب واحد بيفشل من غير سبب على شبكة ضعيفة، والفشل مش معناه إن البيانات مش موجودة.
   كل نداء للسيرفر بيتكرر 3 مرات بفاصل قصير (400ms ثم 1200ms) قبل ما نعلن فشل،
   و5xx بتتعامل زي انقطاع الشبكة. 403 و404 ردود مفهومة ومش بتتكرر. */
function netErr(e){return !navigator.onLine||/fetch|network|NetworkError|load failed|timeout|Failed/i.test(String((e&&e.message)||e))}
function netFail(){var e=new Error('الإنترنت ضعيف أو مقطوع — مقدرتش أوصل للسيرفر بعد 3 محاولات. اتأكد من الشبكة واضغط «حاول تاني».');e.net=true;return e}
var BUSY=false;
function busyFail(quota){BUSY=quota?2:1;
 var msg=quota
  ?'حصة فايربيز المجانية لليوم خلصت (429 — RESOURCE_EXHAUSTED). المسح وقف، واللي اتحذف خلاص محفوظ مكانه. مش محتاج تعمل حاجة غير إنك تستنى تجديد الحصة (حوالي ١١ الصبح بتوقيت السعودية) وبعدها «حاول تاني» هيكمّل من اللي فضل — مش من الأول.'
  :'السيرفر مشغول (429) ورفض يستقبل الطلبات لمدة طويلة. المسح وقف مؤقتاً، واللي اتحذف خلاص محفوظ. استنى دقيقة واضغط «حاول تاني» — هيكمّل من اللي فضل مش من الأول.';
 var e=new Error(msg);e.net=true;e.busy=true;e.quota=!!quota;return e}
/* 429 في فايربيز نوعين مختلفين تماماً:
   - حد أقصى للطلبات في الدقيقة (rate limit): بيعدّي لوحده بعد ثواني/دقيقة → لازم نستنى ونكرر.
   - الحصة اليومية خلصت (per day): مفيش فايدة من التكرار → نقول للمستخدم يستنى تجديد الحصة.
   كان فيه خلط بينهم: أي 429 كان بيتعامل كأن الحصة اليومية خلصت، فالمسح كان بيقف على أول ضغط لحظي. */
function isDailyQuota(j){var t=JSON.stringify(j||{});
 if(/per[ _-]?day|daily|PerDay|per-day/i.test(t))return true;
 if(/per[ _-]?minute|per-minute|rate limit|too many requests/i.test(t))return false;
 return false}
async function apiR(method,path,query,body){
 /* الحصة اليومية اتأكدت قبل كده في نفس الجلسة: مفيش فايدة من أي طلب تاني */
 if(BUSY===2)throw busyFail(true);
 /* سلم الانتظار: بيغطي حد الدقيقة (60 ثانية) قبل ما نستسلم */
 var wait=[0,1500,4000,10000,20000,30000],last=null;
 for(var i=0;i<wait.length;i++){
  if(wait[i])await sleep(wait[i]);
  try{var r=await PQ.api(method,path,query,body);
   if(r&&(r.status===429||r.status===500||r.status===502||r.status===503||r.status===504)){
    last=new Error('http '+r.status);last.status=r.status;
    last.quota=(r.status===429)&&isDailyQuota(r.j);
    if(last.quota){BUSY=2;throw busyFail(true)}
    continue}                       /* 429 مؤقت أو 5xx: نستنى ونكرر */
   return r}
  catch(e){last=e;if(!netErr(e))throw e}}
 if(last&&last.status===429){BUSY=1;throw busyFail(last.quota)}
 if(last&&last.status>=500)throw busyFail(false);
 throw netFail()}
/* ---------- reads ---------- */
/* مجموعة مش موجودة (404) أو قواعد فايربيز مش سامحة بقراءتها (403): بنتعامل معاها كأنها فاضية
   وبنفتكر اسمها، عشان صفحة المسح تكمّل شغلها وتقول للمستخدم أي مجموعة مش مقروءة بدل ما تقف. */
var DENIED=[],DENIED_C=[];
/* أسماء المجموعات بالعربي: رسالة المسح بتقول اسم المجموعة اللي اتخطّت بدل خطأ عام */
var COLLNAME={pq_pours:'الصبات',trucks:'العربيات',sets:'مجموعات العينات',cubes:'المكعبات',photos:'صور الصب',
 m:'بيانات فرعية للصبة (m)',pq_sched:'جدول التوزيع',pq_complaints:'بلاغات المواقع',pq_f18:'الخلطات التجريبية',
 pq_mtests:'اختبارات المواد',pq_notify:'الإشعارات',pq_sites:'العملاء والمواقع',pq_shares:'روابط الاستشاري',
 pq_pub:'الروابط العامة',pq_audit:'سجل التعديلات',pq_join:'طلبات الانضمام',pq_meta:'إعدادات المحطة',b:'المخازن',
 station_users:'المستخدمون',reports:'التقارير',concrete_reports:'تقارير الخرسانة'};
function collOf(path){var a=String(path).split('?')[0].split('/');a.pop();return a.pop()||''}
function denied(path){var k=collOf(path)||String(path).split('/').pop();
 if(k==='items')k='pq_notify';
 if(DENIED_C.indexOf(k)<0){DENIED_C.push(k);DENIED.push((COLLNAME[k]||k)+' ('+k+')')}}
async function listAll(path,onPage){var out=[],tok='';
 for(;;){var q='pageSize=300'+(tok?'&pageToken='+encodeURIComponent(tok):'');
  var r=await apiR('GET',path+(path.indexOf('?')>=0?'&':'?')+q);
  if(r.status===404)return out;
  if(r.status===403){denied(path);return out}
  if(r.status!==200)throw new Error('قراءة '+path+' ('+r.status+')');
  ((r.j&&r.j.documents)||[]).forEach(function(d){out.push(docOf(d))});
  tok=(r.j&&r.j.nextPageToken)||'';
  if(onPage)onPage(out.length,path);
  if(!tok)return out}}
async function getDoc(path){var r=await apiR('GET',path);if(r.status===404)return null;
 if(r.status===403){denied(path);return null}
 if(r.status!==200)throw new Error('قراءة '+path+' ('+r.status+')');return docOf(r.j)}
/* ---------- writes ---------- */
/* المسح بيكتب على السيرفر مباشرة: ممنوع يدخل في طابور الأوفلاين، لأن الطابور بيتشال مع مسح بيانات الجهاز
   فالحذف يضيع والسيرفر يفضل زي ما هو. أي فشل شبكة هنا لازم يوقف العملية ويظهر للمستخدم. */
async function strictCommit(writes){
 var r=await apiR('POST',':commit',null,{writes:writes});
 if(r.status===200)return true;
 var body=String(JSON.stringify(r.j||{})).slice(0,160);
 var err=new Error('فشل الحذف على السيرفر ('+r.status+') — '+body);
 err.status=r.status;
 /* القواعد رفضت الحذف: بنعالجها مجموعة مجموعة بدل ما المسح كله يفشل */
 if(r.status===403||/PERMISSION_DENIED|insufficient/i.test(body))err.denied=true;
 throw err}
/* فايربيز بتقبل 500 كتابة في الـcommit الواحد: بنستخدم 450 وبعدها فاصل 160ms
   عشان ما نوصلش لحد الطلبات (429) من الأول. */
var CHUNK=450,GAP=160;
function runBatches(writes,onProg){var bs=[],i;for(i=0;i<writes.length;i+=CHUNK)bs.push(writes.slice(i,i+CHUNK));
 return bs.reduce(function(p,b,ix){return p.then(function(){return strictCommit(b).then(function(){
  if(onProg)onProg(ix+1,bs.length);
  return (ix<bs.length-1)?sleep(GAP):null})})},Promise.resolve())}
/* الحذف: دفعة واحدة سريعة، ولو القواعد رفضت أي مستند فيها بنجرّب مستند مستند
   عشان اللي مسموح يتمسح فعلًا، والمرفوض يتسجل باسم مجموعته ويتقال للمستخدم. */
async function delOneByOne(list){
 var n=0;
 for(var k=0;k<list.length;k++){
  var one=list[k],r=await apiR('DELETE',one);
  if(r.status===200||r.status===404){n++;continue}
  if(r.status===403){denied(one);continue}
  throw new Error('حذف '+one+' ('+r.status+')')
 }
 return n}
async function delPaths(paths,onProg){
 if(!paths.length)return 0;
 var bs=[],i;for(i=0;i<paths.length;i+=CHUNK)bs.push(paths.slice(i,i+CHUNK));
 var n=0;
 for(var bi=0;bi<bs.length;bi++){
  try{await strictCommit(bs[bi].map(function(p){return{delete:full(p)}}));n+=bs[bi].length}
  catch(e){if(!e||!e.denied)throw e;n+=await delOneByOne(bs[bi])}
  if(onProg)onProg(bi+1,bs.length);
  if(bi<bs.length-1)await sleep(GAP)
 }
 return n}
async function putDoc(path,data){var keys=Object.keys(data||{});
 var q=keys.map(function(k){return 'updateMask.fieldPaths='+encodeURIComponent(k)}).join('&');
 var r=await apiR('PATCH',path+(q?'?'+q:''),null,{fields:encF(data)});
 if(r.status!==200)throw new Error('كتابة '+path+' ('+r.status+') — '+String(JSON.stringify(r.j||{})).slice(0,140));
 return true}
async function putDocs(list,onProg){var writes=list.map(function(x){return{update:full(x.path),fields:encF(x.data)}});
 await runBatches(writes,onProg);return list.length}
/* ---------- meta (bucket revisions) ---------- */
async function meta(){return (await getDoc(LP()+'/m/meta'))||{}}
function bucketList(m){var out=[];Object.keys(m||{}).forEach(function(k){
 if(k.indexOf('f_')!==0||typeof m[k]!=='string')return;var v=m[k],i=v.indexOf('|');
 var name=i>0?v.slice(0,i):v;if(!name||name==='wipe'||name.indexOf('zw_')===0)return;out.push({name:name,rev:i>0?v.slice(i+1):''})});
 return out}
async function bucketItems(name){var d=await getDoc(LP()+'/b/'+encodeURIComponent(name));return (d&&d.items)||{}}
function encItems(items){var m={};Object.keys(items||{}).forEach(function(id){var x=items[id];
 var f={u:{integerValue:String(x.u||Date.now())},by:{stringValue:x.by||PQ.email()}};
 if(x.d)f.d={booleanValue:true};else f.j={stringValue:(typeof x.j==='string'?x.j:JSON.stringify(x.j))};
 m[id]={mapValue:{fields:f}}});return{items:{mapValue:{fields:m}}}}
async function saveBucket(name,items,rev){
 var r=await apiR('PATCH',LP()+'/b/'+encodeURIComponent(name),'updateMask.fieldPaths=items',{fields:encItems(items)});
 if(r.status!==200)throw new Error('كتابة مخزن '+name+' ('+r.status+')');
 if(!rev)return true;
 var key='f_'+name.replace(/[^A-Za-z0-9]/g,'_'),f={};f[key]=name+'|'+rev;
 var r2=await apiR('PATCH',LP()+'/m/meta','updateMask.fieldPaths='+encodeURIComponent(key),{fields:encF(f)});
 if(r2.status!==200)throw new Error('تحديث مراجعة '+name+' ('+r2.status+')');
 return true}
/* ---------- what counts as operating data ---------- */
var BUCKET_DEL=[
 {re:/^(inward|deliveries|production|waste|adj)_/,why:'حركات المخزون والإنتاج والهالك'},
 {re:/^cube$/,why:'مكعبات ونتائج'},
 {re:/^cubesraw$/,why:'مكعبات ونتائج'},
 {re:/^over$/,why:'تجاوزات الصبات'},
 {re:/^draw$/,why:'رسومات صفحات الاختبارات'},
 {re:/^dk_/,why:'اختبارات المعمل'}
];
function bucketKind(name){for(var i=0;i<BUCKET_DEL.length;i++)if(BUCKET_DEL[i].re.test(name))return BUCKET_DEL[i].why;return ''}
function countBucketItems(items){var live=0,dead=0;Object.keys(items||{}).forEach(function(k){if(items[k]&&items[k].d)dead++;else live++});return{live:live,dead:dead}}
/* ---------- notifications (in-app inboxes) ---------- */
function notifyUsers(){
 return PQ.query('station_users',[{f:'lab',v:PQ.lab()}],null,200).catch(function(){return[]}).then(function(us){
  var out=(us||[]).map(function(u){return u._id}).filter(Boolean);
  if(PQ.email()&&out.indexOf(PQ.email())<0)out.push(PQ.email());
  return out})}
function notifyItems(em){return listAll(LP()+'/pq_notify/'+encodeURIComponent(em)+'/items').catch(function(){return[]})}
async function notifyAll(){var out=[],ems=await notifyUsers();
 for(var i=0;i<ems.length;i++){var items=await notifyItems(ems[i]);if(items.length)out.push({email:ems[i],items:items.map(function(x){return{id:x._id,data:strip(x)}})})}
 return out}
/* ---------- counts ---------- */
async function counts(onStep){
 var out={pours:0,trucks:0,sets:0,cubes:0,photos:0,sites:0,sched:0,sources:0,mtests:0,complaints:0,f18:0,recipients:0,shares:0,users:0,buckets:{}};
 function step(t){if(onStep)onStep(t)}
 DENIED.length=0;BUSY=false;
 var flat=await Promise.all(['pq_sites','pq_sched','pq_sources','pq_mtests','pq_complaints','pq_f18','pq_recipients'].map(function(c){return listAll(LP()+'/'+c)}));
 out.sites=flat[0].length;out.sched=flat[1].length;out.sources=flat[2].length;out.mtests=flat[3].length;
 out.complaints=flat[4].length;out.f18=flat[5].length;out.recipients=flat[6].length;
 var shares=await listAll('/pq_shares').catch(function(){return[]});
 out.shares=(shares||[]).filter(function(s){return s.lab===PQ.lab()&&s.active!==false}).length;
 var us=await PQ.query('station_users',[{f:'lab',v:PQ.lab()}],null,200).catch(function(){return[]});
 out.users=(us||[]).length;
 var nf=await notifyAll();out.notify=nf.reduce(function(n,x){return n+x.items.length},0);out.notifyInboxes=nf.length;
 var bl=bucketList(await meta());
 step('المخازن');
 var bi=await Promise.all(bl.map(function(b){return bucketItems(b.name).then(function(it){return{name:b.name,rev:b.rev,items:it}},function(){return{name:b.name,rev:b.rev,items:{}}})}));
 bi.forEach(function(b){var c=countBucketItems(b.items);out.buckets[b.name]={rev:b.rev,live:c.live,dead:c.dead,kind:bucketKind(b.name)}});
 step('الصبات');
 var pours=await listAll(LP()+'/pq_pours');out.pours=pours.length;
 for(var i=0;i<pours.length;i++){var p=pours[i],P=LP()+'/pq_pours/'+p._id;
  var r=await Promise.all([listAll(P+'/trucks'),listAll(P+'/sets'),listAll(P+'/photos')]);
  out.trucks+=r[0].length;out.sets+=r[1].length;out.photos+=r[2].length;
  for(var j=0;j<r[1].length;j++){var cs=await listAll(P+'/sets/'+r[1][j]._id+'/cubes');out.cubes+=cs.length}
  step('الصبات: '+(i+1)+' / '+pours.length+' — عربيات '+out.trucks+' · عينات '+out.sets+' · مكعبات '+out.cubes)}
 out.denied=DENIED.slice();return out}
/* a cheap signature of the live data: compared before the wipe so a stale backup can never be the only copy */
function hsh(s){var h=5381;for(var i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return (h>>>0).toString(36)}
async function fingerprint(){
 var r=await Promise.all(['pq_pours','pq_sites','pq_sched','pq_sources','pq_mtests','pq_complaints','pq_f18'].map(function(c){return listAll(LP()+'/'+c)}));
 var m=await meta();
 var fp={pours:hsh(r[0].map(function(x){return x._id+'@'+x._ut}).sort().join(',')),sites:r[1].length,sched:r[2].length,
  sources:r[3].length,mtests:r[4].length,complaints:r[5].length,f18:r[6].length,buckets:{}};
 bucketList(m).forEach(function(b){fp.buckets[b.name]=b.rev});
 return fp}
function sameFp(a,b){try{return JSON.stringify(a)===JSON.stringify(b)}catch(e){return false}}
/* ---------- backup: one pour ---------- */
async function pourBundle(pid){var P=LP()+'/pq_pours/'+pid;
 var p=await getDoc(P);if(!p)throw new Error('الصبة غير موجودة');
 var r=await Promise.all([listAll(P+'/trucks'),listAll(P+'/sets'),listAll(P+'/photos'),listAll(P+'/m')]);
 var cubes={};
 for(var i=0;i<r[1].length;i++){cubes[r[1][i]._id]=await listAll(P+'/sets/'+r[1][i]._id+'/cubes')}
 return{pour:p,trucks:r[0],sets:r[1],cubes:cubes,photos:r[2],meta:r[3]}}
async function backupPour(pid,note){var b=await pourBundle(pid);
 var obj={app:'White Sea Mix',kind:'pour-backup',v:1,at:Date.now(),by:PQ.email(),lab:PQ.lab(),note:note||'',pourId:pid,
  counts:{trucks:b.trucks.length,sets:b.sets.length,cubes:Object.keys(b.cubes).reduce(function(n,k){return n+b.cubes[k].length},0),photos:b.photos.length},
  pour:strip(b.pour),trucks:b.trucks.map(function(x){return{id:x._id,data:strip(x)}}),
  sets:b.sets.map(function(s){return{id:s._id,data:strip(s),cubes:(b.cubes[s._id]||[]).map(function(c){return{id:c._id,data:strip(c)}})}}),
  photos:b.photos.map(function(x){return{id:x._id,data:strip(x)}}),meta:b.meta.map(function(x){return{id:x._id,data:strip(x)}}),
  sched:[],shares:[]};
 /* the daily-schedule rows and the consultant links this pour delete would remove are kept too,
    so restoring the pour puts the day table and the links back exactly as they were */
 var days=await listAll(LP()+'/pq_sched').catch(function(){return[]});
 (days||[]).forEach(function(d){var ents=(d.entries||[]).filter(function(e){return e&&(e.pid===pid||(b.pour.disp&&e.disp===b.pour.disp))});
  if(ents.length)obj.sched.push({date:d._id,entries:ents})});
 var shs=await listAll('/pq_shares').catch(function(){return[]});
 (shs||[]).forEach(function(sh){if(sh.lab!==PQ.lab())return;
  if(sh.pourId===pid||(sh.pourIds||[]).indexOf(pid)>=0)obj.shares.push({id:sh._id,data:strip(sh)})});
 return{json:JSON.stringify(obj,null,1),obj:obj}}
/* ---------- backup: everything ---------- */
async function backupAll(onStep){
 function step(t){if(onStep)onStep(t)}
 var obj={app:'White Sea Mix',kind:'full-backup',v:1,at:Date.now(),by:PQ.email(),lab:PQ.lab(),cols:{},buckets:{},meta:{},users:[],local:{},counts:{}};
 obj.meta.root=await meta();
 for(var i=0;i<['settings','counters','codeseq','perms','station','mailcfg'].length;i++){var id=['settings','counters','codeseq','perms','station','mailcfg'][i];
  obj.meta[id]=await getDoc(LP()+'/pq_meta/'+id)}
 /* مستندات الترقيم السنوية (codeseq_2026 …) كانت بتضيع من النسخة */
 try{var allm=await listAll(LP()+'/pq_meta');obj.meta.allMeta=(allm||[]).map(function(d){return{id:d._id,data:strip(d)}})}catch(e){obj.meta.allMeta=[]}
 var bl=bucketList(obj.meta.root);
 step('المخازن: '+bl.length);
 for(var b=0;b<bl.length;b++){obj.buckets[bl[b].name]={rev:bl[b].rev,items:await bucketItems(bl[b].name)};step('المخازن: '+(b+1)+' / '+bl.length)}
 var COLL=['pq_sites','pq_sched','pq_sources','pq_mtests','pq_complaints','pq_f18','pq_recipients','pq_join','pq_audit'];
 for(var c=0;c<COLL.length;c++){var ds=await listAll(LP()+'/'+COLL[c]).catch(function(){return[]});
  obj.cols[COLL[c]]=ds.map(function(d){return{id:d._id,data:strip(d)}})}
 var ss=await listAll('/pq_shares').catch(function(){return[]});
 obj.cols.pq_shares=(ss||[]).filter(function(s){return s.lab===PQ.lab()}).map(function(s){return{id:s._id,data:strip(s)}});
 var us=await PQ.query('station_users',[{f:'lab',v:PQ.lab()}],null,200).catch(function(){return[]});
 obj.users=(us||[]).map(function(u){return{id:u._id,data:strip(u)}});
 obj.notify=await notifyAll();
 step('الإشعارات');
 var pours=await listAll(LP()+'/pq_pours');
 obj.cols.pq_pours=[];
 for(var k=0;k<pours.length;k++){var bn=await pourBundle(pours[k]._id);
  obj.cols.pq_pours.push({id:pours[k]._id,data:strip(bn.pour),
   trucks:bn.trucks.map(function(x){return{id:x._id,data:strip(x)}}),
   sets:bn.sets.map(function(s){return{id:s._id,data:strip(s),cubes:(bn.cubes[s._id]||[]).map(function(cc){return{id:cc._id,data:strip(cc)}})}}),
   photos:bn.photos.map(function(x){return{id:x._id,data:strip(x)}}),
   meta:bn.meta.map(function(x){return{id:x._id,data:strip(x)}})});
  step('نسخ الصبات: '+(k+1)+' / '+pours.length)}
 obj.local=localKeys();
 obj.counts={pours:obj.cols.pq_pours.length,trucks:obj.cols.pq_pours.reduce(function(n,p){return n+p.trucks.length},0),
  sets:obj.cols.pq_pours.reduce(function(n,p){return n+p.sets.length},0),
  cubes:obj.cols.pq_pours.reduce(function(n,p){return n+p.sets.reduce(function(x,s){return x+s.cubes.length},0)},0),
  photos:obj.cols.pq_pours.reduce(function(n,p){return n+p.photos.length},0),
  sites:(obj.cols.pq_sites||[]).length,sched:(obj.cols.pq_sched||[]).length,sources:(obj.cols.pq_sources||[]).length,
  mtests:(obj.cols.pq_mtests||[]).length,complaints:(obj.cols.pq_complaints||[]).length,f18:(obj.cols.pq_f18||[]).length,
  users:obj.users.length,notify:(obj.notify||[]).reduce(function(n,x){return n+x.items.length},0),buckets:Object.keys(obj.buckets).length,
  bucketLive:Object.keys(obj.buckets).reduce(function(n,k){return n+countBucketItems(obj.buckets[k].items).live},0)};
 obj.fingerprint=await fingerprint();
 return obj}
/* the device copy of the station/test keys (the pages that still read localStorage) */
function localKeys(){var out={};try{
 for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(!k)continue;
  var lk=CCk.u?CCk.u(k):k;if(CCk.n(lk)!==k)continue;
  if(!(/^cc-/.test(lk)||/^wsm-projects$/.test(lk)))continue;
  if(lk==='cc_fb_auth'||lk==='cc-lastbackup'||lk==='cc_sync_cnt'||lk==='cc_sync_state')continue;
  if(lk.indexOf('cc-pq-cache:')===0)continue;
  out[lk]=CCk.g(lk)}}catch(e){}
 return out}
/* ---------- audit ---------- */
async function audit(act,ref,label,extra){
 var rec={at:Date.now(),by:PQ.email(),role:PQ.role(),act:act,ref:String(ref||''),label:String(label||'').slice(0,200)};
 if(extra)rec.counts=extra;
 await PQ.createDoc(LP()+'/pq_audit',null,rec).catch(function(){return null});
 await PQ.createDoc(LP()+'/audit',null,{at:Date.now(),by:PQ.email(),role:PQ.role(),n:0,
  ops:JSON.stringify([{op:act,id:String(ref||''),l:String(label||'').slice(0,120)}])}).catch(function(){return null});
 return true}
/* ---------- delete one pour with everything under it ---------- */
async function deletePour(pid,pour,onStep){
 var P=LP()+'/pq_pours/'+pid,done={trucks:0,sets:0,cubes:0,photos:0,meta:0,sched:0,shares:0};
 function step(t){if(onStep)onStep(t)}
 var r=await Promise.all([listAll(P+'/trucks'),listAll(P+'/sets'),listAll(P+'/photos'),listAll(P+'/m')]);
 done.trucks=r[0].length;done.sets=r[1].length;done.photos=r[2].length;done.meta=r[3].length;
 var cubeLists=[];
 for(var i=0;i<r[1].length;i++){cubeLists.push(await listAll(P+'/sets/'+r[1][i]._id+'/cubes'))}
 step('حذف المكعبات والنتائج');
 var paths=[];
 r[1].forEach(function(s,ix){cubeLists[ix].forEach(function(c){paths.push(P+'/sets/'+s._id+'/cubes/'+c._id)});done.cubes+=cubeLists[ix].length});
 await delPaths(paths);
 step('حذف العربيات والصور والعينات');
 paths=[];
 r[0].forEach(function(x){paths.push(P+'/trucks/'+x._id)});
 r[1].forEach(function(x){paths.push(P+'/sets/'+x._id)});
 r[2].forEach(function(x){paths.push(P+'/photos/'+x._id)});
 r[3].forEach(function(x){paths.push(P+'/m/'+x._id)});
 await delPaths(paths);
 step('حذف مستند الصبة');
 /* الرابط العام بتاع الصبة يتقفل قبل حذفها */
 if(pour&&pour.pubTok){try{await PQ.pubOff(pour.pubTok);done.pub=1}catch(e){}}
 await delPaths([P]);
 /* rows in the daily schedule that point at this pour */
 step('تنظيف جدول التوزيع');
 var days=await listAll(LP()+'/pq_sched');
 for(var d=0;d<days.length;d++){var day=days[d],ents=day.entries||[];
  var keep=ents.filter(function(e){return !(e&&(e.pid===pid||(pour&&pour.disp&&e.disp===pour.disp)))});
  if(keep.length!==ents.length){done.sched+=ents.length-keep.length;
   await putDoc(LP()+'/pq_sched/'+day._id,{entries:keep,log:(day.log||[]).concat([{at:Date.now(),by:PQ.email(),
    byName:(PQ.me()&&PQ.me().name)||PQ.email(),text:'حذف صبة من الجدول: '+((pour&&pour.disp)||pid)}]).slice(-80)})}}
 /* consultant links that pointed only at this pour are revoked */
 var shares=await listAll('/pq_shares').catch(function(){return[]});
 for(var s=0;s<(shares||[]).length;s++){var sh=shares[s];
  if(sh.lab!==PQ.lab()||sh.active===false)continue;
  if(sh.pourId===pid){done.shares++;await putDoc('/pq_shares/'+sh._id,{active:false})}
  else if((sh.pourIds||[]).indexOf(pid)>=0){var ids=sh.pourIds.filter(function(x){return x!==pid});done.shares++;
   await putDoc('/pq_shares/'+sh._id,ids.length?{pourIds:ids}:{pourIds:[],active:false})}}
 step('تسجيل العملية');
 var lbl='حذف الصبة '+((pour&&pour.disp)||pid)+((pour&&pour.site)?' — '+pour.site:'')+' وكل بياناتها (عربيات '+done.trucks+' · عينات '+done.sets+' · مكعبات '+done.cubes+(done.photos?' · صور '+done.photos:'')+')';
 await audit('pour-del',(pour&&pour.disp)||pid,lbl,done);
 return done}
/* ---------- استكمال المسح بعد توقف ----------
   خطة الحذف (مسارات المستندات) بتتحفظ في sessionStorage مع رقم آخر مستند اتحذف.
   لو المسح وقف في النص (شبكة أو 429)، «حاول تاني» بيكمّل من نفس المكان بدل ما يبدأ من الأول. */
var QK='cc-wipe-q';
function loadQ(){try{var o=JSON.parse(sessionStorage.getItem(QK)||'null');
 if(!o||!o.paths||!o.paths.length||o.lab!==PQ.lab())return null;
 if(o.at&&Date.now()-o.at>6*3600*1000){clearQueue();return null}   /* خطة قديمة: نبدأ من جديد */
 return o}catch(e){return null}}
function saveQ(o){try{if(o)sessionStorage.setItem(QK,JSON.stringify(o));else sessionStorage.removeItem(QK)}catch(e){}}
function hasQueue(){return !!loadQ()}
function clearQueue(){saveQ(null)}
async function delPlan(paths,start,onStep){
 for(var k=start;k<paths.length;k+=CHUNK){
  var chunk=paths.slice(k,k+CHUNK);
  try{await strictCommit(chunk.map(function(p){return{delete:full(p)}}))}
  catch(e){if(!e||!e.denied)throw e;await delOneByOne(chunk)}
  saveQ({lab:PQ.lab(),paths:paths,i:k+chunk.length,at:Date.now()});
  if(onStep)onStep(k+chunk.length,paths.length);
  if(k+CHUNK<paths.length)await sleep(GAP)}
 return paths.length}
/* ---------- wipe ---------- */
async function wipe(scope,onStep){
 scope=scope||{};
 /* المسح الكامل (بيانات تجريبية) بيشمل كل حاجة: الخلطات والعملاء والمواقع والترقيم */
 if(scope.full){scope.mixes=true;scope.clients=true;scope.counters=true}
 DENIED.length=0;BUSY=false;
 if(!navigator.onLine)throw new Error('مفيش اتصال بالإنترنت دلوقتي. المسح بيتم على السيرفر، فلازم تكون متصل.');
 try{await listAll(LP()+'/pq_sites')}catch(e){throw netFail()}var res={buckets:{},pours:0,trucks:0,sets:0,cubes:0,photos:0,cols:{},mixes:0,clients:0,counters:0,shares:0};
 function step(t){if(onStep)onStep(t)}
 var pours=await listAll(LP()+'/pq_pours');
 /* النسخ المنشورة للقراءة العامة بتتقفل مع المسح — كانت تفضل مفتوحة للأبد */
 res.pubs=0;
 for(var pi=0;pi<(pours||[]).length;pi++){var pp=pours[pi];if(pp&&pp.pubTok){try{await PQ.pubOff(pp.pubTok);res.pubs++}catch(e){}}}
 var sites=await listAll(LP()+'/pq_sites');
 var sched=await listAll(LP()+'/pq_sched');
 var compl=await listAll(LP()+'/pq_complaints');
 var f18=await listAll(LP()+'/pq_f18');
 var mt=await listAll(LP()+'/pq_mtests');
 var m=await meta();
 var bl=bucketList(m);
 /* 1) pours: subcollections first, then the documents
    لو فيه خطة محفوظة من محاولة سابقة، بنكمّل منها على طول */
 var Q=loadQ();
 if(Q){res.resumed=true;res.planTotal=Q.paths.length;res.planStart=Q.i||0;
  step('استكمال مسح سابق: اتحذف '+(Q.i||0)+' من '+Q.paths.length+' مستند — هيكمّل من اللي فضل');
  await delPlan(Q.paths,Q.i||0,function(a,b){step('حذف المستندات: '+a+' / '+b)});
  step('خلص حذف الصبات واللي تحتها')}
 else{
 var paths=[];
 step('حذف الصبات: 0 / '+pours.length);
 for(var i=0;i<pours.length;i++){var p=pours[i],P=LP()+'/pq_pours/'+p._id;
  var q=await Promise.all([listAll(P+'/trucks'),listAll(P+'/sets'),listAll(P+'/photos'),listAll(P+'/m')]);
  res.trucks+=q[0].length;res.sets+=q[1].length;res.photos+=q[2].length;
  for(var j=0;j<q[1].length;j++){var cs=await listAll(P+'/sets/'+q[1][j]._id+'/cubes');res.cubes+=cs.length;
   cs.forEach(function(c){paths.push(P+'/sets/'+q[1][j]._id+'/cubes/'+c._id)})}
  q[0].forEach(function(x){paths.push(P+'/trucks/'+x._id)});
  q[1].forEach(function(x){paths.push(P+'/sets/'+x._id)});
  q[2].forEach(function(x){paths.push(P+'/photos/'+x._id)});
  q[3].forEach(function(x){paths.push(P+'/m/'+x._id)});
  step('حذف الصبات: '+(i+1)+' / '+pours.length)}
 pours.forEach(function(p){paths.push(LP()+'/pq_pours/'+p._id)});
 res.pours=pours.length;res.planTotal=paths.length;
 step('حذف '+paths.length+' مستند (صبات وعربيات وعينات ومكعبات)');
 saveQ({lab:PQ.lab(),paths:paths,i:0,at:Date.now()});
 await delPlan(paths,0,function(a,b){step('حذف المستندات: '+a+' / '+b)});
 }
 /* 2) the flat operating collections */
 step('حذف الجدول والشكاوى والاختبارات');
 var flat=[];
 sched.forEach(function(d){flat.push(LP()+'/pq_sched/'+d._id)});
 compl.forEach(function(d){flat.push(LP()+'/pq_complaints/'+d._id)});
 f18.forEach(function(d){flat.push(LP()+'/pq_f18/'+d._id)});
 mt.forEach(function(d){flat.push(LP()+'/pq_mtests/'+d._id)});
 res.cols={sched:sched.length,complaints:compl.length,f18:f18.length,mtests:mt.length};
 await delPaths(flat);
 /* 2b) الإشعارات المسجلة في صناديق المستخدمين (تحتاج قاعدة الحذف الجديدة لمدير المحطة) */
 step('حذف الإشعارات');
 res.notify=0;res.notifyBlocked=false;
 var ems=await notifyUsers();
 for(var ni=0;ni<ems.length;ni++){var em=ems[ni],its=await notifyItems(em);
  if(!its.length)continue;
  /* document names in :commit are resource names, not URLs — the email must stay unencoded there */
  var npaths=its.map(function(x){return LP()+'/pq_notify/'+em+'/items/'+x._id});
  try{await delPaths(npaths);res.notify+=its.length}
  catch(e){res.notifyBlocked=true;break}}
 /* 3) buckets → tombstones + a new rev (the rules forbid deleting bucket documents) */
 var kill=bl.filter(function(b){return bucketKind(b.name)});
 if(scope.mixes)kill=kill.concat(bl.filter(function(b){return b.name==='grades'||b.name==='admLock'}));
 if(scope.clients)kill=kill.concat(bl.filter(function(b){return b.name==='clientsraw'}));
 step('تفريغ المخازن: 0 / '+kill.length);
 for(var b=0;b<kill.length;b++){var name=kill[b].name,items=await bucketItems(name);
  var u=Date.now(),by=PQ.email(),n=0;
  Object.keys(items).forEach(function(id){var x=items[id]||{};if(x.d)return;items[id]={u:u,by:by,d:true};n++});
  res.buckets[name]={kind:bucketKind(name)||'خيارات إضافية',cleared:n};
  if(scope.mixes&&name==='grades')res.mixes=n;
  if(scope.clients&&name==='clientsraw')res.clients=n;
  step('تفريغ المخازن: '+(b+1)+' / '+kill.length);
  if(n)await saveBucket(name,items,String(Date.now())+Math.random().toString(36).slice(2,6))}
 /* 3ب) علامة المسح: كل جهاز يفتح المنصة بعد كده يمسح نسخته المحلية قبل أي رفع،
    وإلا جهاز عنده نسخة قديمة كان هيرجّع البيانات للسحابة من تاني. */
 step('تعليم كل الأجهزة إن البيانات اتمسحت');
 var wv=Date.now()+'|'+PQ.email()+'|'+((scope.mixes?'mixes+':'')+(scope.clients?'clients+':'')+'op');
 await putDoc(LP()+'/m/meta',{wipe:wv});
 res.wipeMark=wv;
 /* 4) clients & sites (only when asked) */
 if(scope.clients){step('حذف العملاء والمواقع');
  res.clients+=sites.length;
  await delPaths(sites.map(function(s){return LP()+'/pq_sites/'+s._id}))}
 /* 5) counters: numbering restarts (the counters document cannot be deleted, it is reset) */
 if(scope.counters!==false){step('تصفير الترقيم');
  var cd=await getDoc(LP()+'/pq_meta/counters'),qd=await getDoc(LP()+'/pq_meta/codeseq');
  var f={};if(cd)Object.keys(cd).forEach(function(k){if(/^_/.test(k))return;if(typeof cd[k]==='number')f[k]=0});
  if(Object.keys(f).length){res.counters+=Object.keys(f).length;await putDoc(LP()+'/pq_meta/counters',f)}
  var g={};if(qd)Object.keys(qd).forEach(function(k){if(/^_/.test(k))return;if(typeof qd[k]==='number')g[k]=0});
  if(Object.keys(g).length){res.counters+=Object.keys(g).length;await putDoc(LP()+'/pq_meta/codeseq',g)}}
 /* 6) consultant links: revoked, never deleted (rules) */
 step('إلغاء روابط الاستشاري');
 var shares=await listAll('/pq_shares').catch(function(){return[]});
 for(var s=0;s<(shares||[]).length;s++){var sh=shares[s];
  if(sh.lab!==PQ.lab()||sh.active===false)continue;
  res.shares++;await putDoc('/pq_shares/'+sh._id,{active:false,revokedAt:Date.now(),revokedBy:PQ.email()})}
 /* 7) تحقق: نقرا السيرفر تاني ونتأكد إن اللي المفروض يتمسح اتمسح فعلًا */
 step('التأكد من السيرفر إن البيانات اتمسحت');
 var chk={pours:(await listAll(LP()+'/pq_pours')).length,sched:(await listAll(LP()+'/pq_sched')).length,
  complaints:(await listAll(LP()+'/pq_complaints')).length,mtests:(await listAll(LP()+'/pq_mtests')).length,
  f18:(await listAll(LP()+'/pq_f18')).length,notify:0};
 var ems2=await notifyUsers();
 for(var q2=0;q2<ems2.length;q2++){chk.notify+=(await notifyItems(ems2[q2])).length}
 var ob2=await meta(),bl2=bucketList(ob2),left=0;
 for(var b2=0;b2<bl2.length;b2++){if(!bucketKind(bl2[b2].name)&&!(scope.mixes&&bl2[b2].name==='grades')&&!(scope.clients&&bl2[b2].name==='clientsraw'))continue;
  left+=countBucketItems(await bucketItems(bl2[b2].name)).live}
 chk.buckets=left;res.verify=chk;
 var bad=[],skip=[];
 function chk1(n,coll,txt){if(!n)return;if(DENIED_C.indexOf(coll)>=0)skip.push(txt+' — القواعد رفضت حذفها');else bad.push(txt)}
 chk1(chk.pours,'pq_pours',chk.pours+' صبة');
 chk1(chk.sched,'pq_sched',chk.sched+' يوم جدول');
 chk1(chk.complaints,'pq_complaints',chk.complaints+' بلاغ');
 chk1(chk.mtests,'pq_mtests',chk.mtests+' اختبار مواد');
 chk1(chk.f18,'pq_f18',chk.f18+' خلطة تجريبية');
 chk1(chk.buckets,'b',chk.buckets+' سجل مخزن');
 if(chk.notify&&!res.notifyBlocked)chk1(chk.notify,'pq_notify',chk.notify+' إشعار');
 res.skippedDenied=skip;
 res.denied=DENIED.slice();
 if(bad.length){res.incomplete=true;res.leftLabel=bad.join(' · ');
  if(res.resumed){clearQueue();res.planDropped=true}
  throw new Error('المسح مااكتملش على السيرفر — لسه موجود: '+bad.join(' · ')+'. البيانات اللي على الجهاز ماتمسحتش، ومساحتها محفوظة. اتأكد من النت واضغط «امسح» تاني.')}
 clearQueue();
 /* 8) the log entry: who, when, how many */
 step('تسجيل العملية في سجل التعديلات');
 var lbl='مسح بيانات التشغيل: '+res.pours+' صبة · '+res.trucks+' عربية · '+res.sets+' عينة · '+res.cubes+' مكعب · '
  +(res.cols.complaints||0)+' بلاغ · '+(res.cols.mtests||0)+' اختبار مواد · '+(res.cols.f18||0)+' خلطة تجريبية'+(res.notify?' · '+res.notify+' إشعار':'')
  +(scope.mixes?' · الخلطات ('+res.mixes+')':'')+(scope.clients?' · العملاء والمواقع ('+res.clients+')':'')
  +(scope.counters===false?'':' · تصفير الترقيم');
 if(res.skippedDenied&&res.skippedDenied.length)lbl+=' · اتخطّى (القواعد رفضت الحذف): '+res.skippedDenied.join('، ');
 if(scope.noBackup){lbl+=' · مسح كامل بلا نسخة احتياطية (بيانات تجريبية)';res.noBackup=true;res.full=!!scope.full}
 else if(scope.backupName){lbl+=' · النسخة الاحتياطية: '+scope.backupName;res.backup=scope.backupName}
 await audit('wipe','wipe',lbl,res);
 return res}
/* ---------- restore ---------- */
async function restore(obj,opts,onStep){
 opts=opts||{};var res={pours:0,trucks:0,sets:0,cubes:0,photos:0,cols:{},buckets:0,users:0,counters:0,shares:0,skipped:[]};
 function step(t){if(onStep)onStep(t)}
 if(!obj||obj.app!=='White Sea Mix')throw new Error('هذا الملف مش نسخة من منصة المحطة.');
 if(obj.kind==='pour-backup'){
  var pid=obj.pourId||obj.pour._id||obj.pour.pourId,P=LP()+'/pq_pours/'+pid;
  await putDoc(P,obj.pour);
  var list=[];
  (obj.trucks||[]).forEach(function(t){list.push({path:P+'/trucks/'+t.id,data:t.data})});
  (obj.sets||[]).forEach(function(s){list.push({path:P+'/sets/'+s.id,data:s.data});
   (s.cubes||[]).forEach(function(c){list.push({path:P+'/sets/'+s.id+'/cubes/'+c.id,data:c.data})})});
  (obj.photos||[]).forEach(function(x){list.push({path:P+'/photos/'+x.id,data:x.data})});
  (obj.meta||[]).forEach(function(x){list.push({path:P+'/m/'+x.id,data:x.data})});
  await putDocs(list);
  res.pours=1;res.trucks=(obj.trucks||[]).length;res.sets=(obj.sets||[]).length;res.photos=(obj.photos||[]).length;
  res.cubes=(obj.sets||[]).reduce(function(n,s){return n+(s.cubes||[]).length},0);
  for(var d=0;d<(obj.sched||[]).length;d++){var day=obj.sched[d];
   var cur=await getDoc(LP()+'/pq_sched/'+day.date);
   var ents=((cur&&cur.entries)||[]).slice();
   day.entries.forEach(function(e){if(!ents.some(function(x){return x.pid===e.pid&&x.disp===e.disp}))ents.push(e)});
   await putDoc(LP()+'/pq_sched/'+day.date,{date:day.date,entries:ents,log:((cur&&cur.log)||[]).concat([{at:Date.now(),by:PQ.email(),byName:(PQ.me()&&PQ.me().name)||PQ.email(),text:'استرجاع صبة من نسخة احتياطية: '+(obj.pour.disp||pid)}]).slice(-80)});
   res.sched=(res.sched||0)+1}
  for(var sh2=0;sh2<(obj.shares||[]).length;sh2++){var shd=obj.shares[sh2];
   var ids=(shd.data.pourIds||[]).slice();if(ids.indexOf(pid)<0)ids.push(pid);
   await putDoc('/pq_shares/'+shd.id,{active:true,pourId:shd.data.pourId,pourIds:ids});
   res.shares=(res.shares||0)+1}
  await audit('restore-pour',obj.pour.disp||pid,'استرجاع الصبة '+(obj.pour.disp||pid)+' من نسخة احتياطية',res);
  return res}
 if(obj.kind!=='full-backup')throw new Error('نوع الملف غير معروف.');
 var pours=(obj.cols&&obj.cols.pq_pours)||[];
 for(var i=0;i<pours.length;i++){var p=pours[i],PP=LP()+'/pq_pours/'+p.id,list=[{path:PP,data:p.data}];
  (p.trucks||[]).forEach(function(t){list.push({path:PP+'/trucks/'+t.id,data:t.data})});
  (p.sets||[]).forEach(function(s){list.push({path:PP+'/sets/'+s.id,data:s.data});
   (s.cubes||[]).forEach(function(c){list.push({path:PP+'/sets/'+s.id+'/cubes/'+c.id,data:c.data})})});
  (p.photos||[]).forEach(function(x){list.push({path:PP+'/photos/'+x.id,data:x.data})});
  (p.meta||[]).forEach(function(x){list.push({path:PP+'/m/'+x.id,data:x.data})});
  await putDocs(list);
  res.pours++;res.trucks+=(p.trucks||[]).length;res.sets+=(p.sets||[]).length;res.photos+=(p.photos||[]).length;
  res.cubes+=(p.sets||[]).reduce(function(n,s){return n+(s.cubes||[]).length},0);
  step('استرجاع الصبات: '+res.pours+' / '+pours.length)}
 step('استرجاع الجداول والسجلات');
 var cols=obj.cols||{},list2=[];
 ['pq_sched','pq_sources','pq_mtests','pq_complaints','pq_f18','pq_sites','pq_recipients'].forEach(function(c){
  (cols[c]||[]).forEach(function(d){list2.push({path:LP()+'/'+c+'/'+d.id,data:d.data})});res.cols[c]=(cols[c]||[]).length});
 ['pq_join','pq_audit'].forEach(function(c){if((cols[c]||[]).length)res.skipped.push(c)});
 await putDocs(list2);
 step('استرجاع المخازن');
 var bl=obj.buckets||{},names=Object.keys(bl);
 for(var b=0;b<names.length;b++){var name=names[b],items=await bucketItems(name);
  var add=bl[name].items||{};Object.keys(add).forEach(function(id){items[id]=add[id]});
  res.buckets+=Object.keys(add).length;
  step('استرجاع المخازن: '+(b+1)+' / '+names.length);
  await saveBucket(name,items,String(Date.now())+Math.random().toString(36).slice(2,6))}
 step('إرجاع الترقيم');
 var mc=(obj.meta&&obj.meta.counters)||null,mk=(obj.meta&&obj.meta.codeseq)||null;
 var cur=await Promise.all([mc?getDoc(LP()+'/pq_meta/counters'):null,mk?getDoc(LP()+'/pq_meta/codeseq'):null]);
 async function bump(nowDoc,oldDoc,path){if(!oldDoc)return;var f={};
  Object.keys(oldDoc).forEach(function(k){if(/^_/.test(k))return;if(typeof oldDoc[k]!=='number')return;
   var v=(nowDoc&&typeof nowDoc[k]==='number')?nowDoc[k]:0;if(oldDoc[k]>v)f[k]=oldDoc[k]});
  if(!Object.keys(f).length)return;res.counters+=Object.keys(f).length;await putDoc(path,f)}
 await bump(cur[0],mc,LP()+'/pq_meta/counters');
 await bump(cur[1],mk,LP()+'/pq_meta/codeseq');
 /* الإعدادات والصلاحيات وإعداد الإرسال والترقيم السنوي بترجع زي ما اتاخدت */
 var M=obj.meta||{};
 for(var mi=0;mi<['settings','perms','station','mailcfg'].length;mi++){var mid=['settings','perms','station','mailcfg'][mi];
  if(M[mid]&&Object.keys(M[mid]).length){try{await putDoc(LP()+'/pq_meta/'+mid,strip(M[mid]));res.meta=(res.meta||0)+1}catch(e){}}}
 for(var ai=0;ai<(M.allMeta||[]).length;ai++){var am=M.allMeta[ai];
  if(!/^codeseq_/.test(am.id))continue;try{await putDoc(LP()+'/pq_meta/'+am.id,strip(am.data));res.meta=(res.meta||0)+1}catch(e){}}
 step('إعادة روابط الاستشاري');
 var ss=(cols.pq_shares||[]);
 for(var s=0;s<ss.length;s++){res.shares++;
  await putDoc('/pq_shares/'+ss[s].id,{active:true,lab:ss[s].data.lab,at:ss[s].data.at,by:ss[s].data.by,
   items:ss[s].data.items||['pours','results'],site:ss[s].data.site,pourId:ss[s].data.pourId,
   pourIds:ss[s].data.pourIds,snap:ss[s].data.snap})}
 step('إعادة الإشعارات');
 var nf=obj.notify||[];
 for(var q=0;q<nf.length;q++){var em=nf[q].email,its2=nf[q].items||[];
  for(var z=0;z<its2.length;z++){var d0=its2[z].data||{};
   try{await putDoc(LP()+'/pq_notify/'+encodeURIComponent(em)+'/items/'+its2[z].id,
     {at:d0.at,kind:d0.kind,text:d0.text,read:d0.read===true,by:PQ.email(),origBy:d0.by||'',data:d0.data});
    res.notify=(res.notify||0)+1}catch(e){res.notifySkipped=(res.notifySkipped||0)+1}}}
 if(opts.users&&(obj.users||[]).length){
  step('إضافة المستخدمين الناقصين');
  for(var u=0;u<obj.users.length;u++){var uu=obj.users[u];
   var d=await getDoc('/station_users/'+uu.id).catch(function(){return null});
   if(!d){res.users++;await putDoc('/station_users/'+uu.id,uu.data)}}}
 step('تسجيل الاسترجاع');
 var lbl='استرجاع نسخة احتياطية ('+((obj.at&&new Date(obj.at).toLocaleString('en-GB'))||'')+'): '+res.pours+' صبة · '+res.trucks+' عربية · '+res.sets+' عينة · '+res.cubes+' مكعب'+((res.notify)?' · '+res.notify+' إشعار':'');
 await audit('restore','restore',lbl,res);
 return res}
/* ---------- local device cleanup ---------- */
function clearLocal(){var killed=0;try{
 var keys=[];for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k)keys.push(k)}
 keys.forEach(function(k){var lk=CCk.u?CCk.u(k):k;if(CCk.n(lk)!==k)return;
  if(!(/^cc-/.test(lk)||/^wsm-projects$/.test(lk)))return;
  if(lk==='cc_fb_auth'||lk==='cc-lastbackup')return;
  try{CCk.d(lk);killed++}catch(e){}});
 try{sessionStorage.removeItem('cc_sync_rl')}catch(e){}
}catch(e){}return killed}
/* download helper shared by both pages */
function download(json,name){try{
 var blob=new Blob([json],{type:'application/json'}),url=URL.createObjectURL(blob);
 var a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();
 setTimeout(function(){a.remove();URL.revokeObjectURL(url)},1500);return true}catch(e){return false}}
function stamp(){var d=new Date();function p(n){return('0'+n).slice(-2)}
 return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'_'+p(d.getHours())+p(d.getMinutes())+p(d.getSeconds())}
/* a copy on the device as well as the downloaded file (IndexedDB, so a big backup never hits the localStorage quota) */
var DB='wsm-backup',STORE='files';
function idb(){return new Promise(function(ok,no){try{var r=indexedDB.open(DB,1);
 r.onupgradeneeded=function(){try{r.result.createObjectStore(STORE)}catch(e){}};
 r.onsuccess=function(){ok(r.result)};r.onerror=function(){no(r.error)}}catch(e){no(e)}})}
function idbPut(key,val){return idb().then(function(db){return new Promise(function(ok,no){
 var tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).put(val,key);
 tx.oncomplete=function(){ok(true)};tx.onerror=function(){no(tx.error)}})})}
function idbGet(key){return idb().then(function(db){return new Promise(function(ok,no){
 var tx=db.transaction(STORE,'readonly'),r=tx.objectStore(STORE).get(key);
 r.onsuccess=function(){ok(r.result||null)};r.onerror=function(){no(r.error)}})})}
/* ---------- one-pour delete dialog (shared by the pour page) ---------- */
var PWORD='حذف الصبة';
function pourDeleteDialog(pid,pour,done){
 var ov=document.createElement('div');
 ov.setAttribute('data-cc-skip','1');
 ov.style.cssText='position:fixed;inset:0;z-index:1000000;background:rgba(15,23,42,.55);display:flex;align-items:flex-start;justify-content:center;padding:18px;overflow:auto;direction:rtl';
 ov.innerHTML='<div class="pq-card" style="max-width:640px;width:100%;margin-top:20px;border:2px solid #b91c1c">'
  +'<h2 style="margin:0 0 4px;color:#b91c1c">حذف الصبة وكل بياناتها</h2>'
  +'<div class="pq-mut" style="font-size:12.5px">الصبة <b>'+PQ.esc((pour&&(pour.disp||pour.pourId||pour._id))||pid)+'</b>'+((pour&&pour.site)?' — '+PQ.esc(pour.site):'')+'. هيتحذف معاها كل اللي تحتها، ومفيش رجوع غير من النسخة الاحتياطية.</div>'
  +'<div id="pdl-counts" class="pq-mut" style="margin-top:10px">جارٍ قراءة اللي هيتمسح…</div>'
  +'<div class="pq-note" style="background:#fef3c7;border:1px solid #d97706;color:#92400e;font-size:12.5px;margin-top:10px"><b>هيتمسح:</b> العربيات (الخلاطات) · مجموعات العينات والمكعبات ونتائجها · صور الصب · سطر الصبة في جدول التوزيع · روابط الاستشاري اللي بتشاور عليها. حركة المخزون بتتحسب من الصبات، فبتتشال معاها تلقائياً. <b>بيفضل:</b> العملاء والمواقع والخلطات والمستخدمين والإعدادات وسجل التعديلات.</div>'
  +'<div style="margin-top:12px"><button class="pq-btn gr" id="pdl-bk">١. تحميل نسخة احتياطية من الصبة (JSON)</button> <span id="pdl-bkst" class="pq-mut" style="font-size:12px"></span></div>'
  +'<div style="margin-top:12px;font-size:13px">اكتب <b>«'+PWORD+'»</b> عشان يتفعّل زر الحذف:</div>'
  +'<input id="pdl-word" placeholder="'+PWORD+'" style="width:100%;max-width:320px;padding:9px;border:1.5px solid #cbd5e1;border-radius:8px;margin-top:6px;font:700 14px Cairo,system-ui">'
  +'<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="pq-btn" id="pdl-go" disabled style="background:#b91c1c;border-color:#b91c1c;color:#fff">احذف الصبة نهائياً</button><button class="pq-btn ghost" id="pdl-no">إلغاء</button></div>'
  +'<div id="pdl-st" class="pq-mut" style="font-size:12.5px;margin-top:8px"></div></div>';
 document.body.appendChild(ov);
 var backed=false,busy=false;
 var w=ov.querySelector('#pdl-word'),go=ov.querySelector('#pdl-go');
 function sync(){go.disabled=!(backed&&w.value.trim()===PWORD&&!busy)}
 w.oninput=sync;
 ov.querySelector('#pdl-no').onclick=function(){ov.remove()};
 function st(t,err){ov.querySelector('#pdl-st').innerHTML=err?'<span style="color:#b91c1c;font-weight:700">'+PQ.esc(t)+'</span>':PQ.esc(t)}
 pourBundle(pid).then(function(b){
  var c={trucks:b.trucks.length,sets:b.sets.length,cubes:Object.keys(b.cubes).reduce(function(n,k){return n+b.cubes[k].length},0),photos:b.photos.length};
  ov.querySelector('#pdl-counts').innerHTML='<b>'+c.trucks+'</b> عربية · <b>'+c.sets+'</b> عينة · <b>'+c.cubes+'</b> مكعب · <b>'+c.photos+'</b> صورة';
  var bk=ov.querySelector('#pdl-bk');
  bk.onclick=function(){if(busy)return;busy=true;bk.disabled=true;st('جارٍ تجهيز النسخة…');
   backupPour(pid).then(function(r){
    var name='WSM-pour-'+String((pour&&pour.disp)||pid).replace(/[^\w\-]+/g,'_')+'-'+stamp()+'.json';
    var ok=download(r.json,name);
    if(!ok){busy=false;bk.disabled=false;st('مااتحفظتش النسخة، فالحذف مقفول. جرّب تاني.',1);return}
    return idbPut('pour:'+pid,{name:name,at:Date.now(),json:r.json}).catch(function(){return false}).then(function(){
     busy=false;backed=true;bk.textContent='النسخة اتحملت ✓';ov.querySelector('#pdl-bkst').textContent=name;st('');sync()})},
   function(e){busy=false;bk.disabled=false;st('تعذر تجهيز النسخة: '+((e&&e.message)||e),1)})}}).catch(function(e){st('تعذر قراءة الصبة: '+((e&&e.message)||e),1)});
 go.onclick=function(){if(go.disabled)return;
  var lbl='حذف الصبة '+((pour&&pour.disp)||pid)+((pour&&pour.site)?' — '+pour.site:'');
  if(!confirm('تأكيد أخير: '+lbl+' وكل عربياتها وعيناتها ومكعباتها نهائياً؟'))return;
  busy=true;go.disabled=true;
  deletePour(pid,pour,function(t){st(t)}).then(function(d){
   st('اتمسحت. جارٍ تحديث الصفحة…');
   setTimeout(function(){ov.remove();if(done)done(d);else location.reload()},900)},
  function(e){busy=false;sync();st('وقف الحذف: '+((e&&e.message)||e),1)})}}
window.PQPurge={L:LP,pourDeleteDialog:pourDeleteDialog,counts:counts,fingerprint:fingerprint,sameFp:sameFp,
 backupAll:backupAll,backupPour:backupPour,wipe:wipe,restore:restore,deletePour:deletePour,audit:audit,
 clearLocal:clearLocal,download:download,stamp:stamp,idbPut:idbPut,idbGet:idbGet,listAll:listAll,getDoc:getDoc,
 putDoc:putDoc,delPaths:delPaths,bucketItems:bucketItems,saveBucket:saveBucket,meta:meta,bucketList:bucketList,
 bucketKind:bucketKind,countBucketItems:countBucketItems,encItems:encItems,
 hasQueue:hasQueue,clearQueue:clearQueue};
})();
