/* Plant quality section (قسم محطة الخرسانة): shared data layer.
   Firestore REST, lab-scoped under station_labs/{lab}/pq_*. Auth and role via station_users (same as sync.js).
   Roles: manager (مدير المحطة / أدمن), quality (مدير الجودة), technician (فني موقع). Consultant = read-only share link.
   Offline: truck adds queue in localStorage and upload when the connection returns. */
(function(){
if(window.PQ)return;
function ls(k){try{return CCk.g(k)}catch(e){return null}}
function jget(k,d){try{var v=JSON.parse(ls(k)||'null');return v==null?d:v}catch(e){return d}}
function jset(k,v){CCk.s(k,JSON.stringify(v))}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function email(){return ((jget('cc_fb_auth',{})||{}).e||'').toLowerCase()}
/* صور وتوقيعات: القيمة لازم تكون data:image من نوع معروف. أي حاجة تانية (نص، javascript:، http:) بترجع فاضية
   — الحقول دي بتتكتب من المستخدمين وبتتعرض لكل الزملاء، فمن غير الفلتر ده تبقى XSS مخزن. */
var IMGRE=/^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i;
function imgSrc(v){v=String(v==null?'':v);return IMGRE.test(v)?v:''}
/* شعارات المحطة: مسار نسبي داخل المنصة أو data:image — وأي شيء تاني (http، javascript:) بيرجع فاضي */
var IMGURL=/^(data:image\/(png|jpe?g|webp|gif|svg\+xml);base64,[A-Za-z0-9+/=\s]+|[A-Za-z0-9_./-]+\.(png|jpe?g|webp|gif|svg))$/i;
function imgUrl(v){v=String(v==null?'':v).trim();return IMGURL.test(v)?v:''}
function genId(){var a=new Uint8Array(12),s2='',A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
 try{crypto.getRandomValues(a)}catch(e){for(var i=0;i<12;i++)a[i]=Math.floor(Math.random()*256)}
 for(var i=0;i<12;i++)s2+=A[a[i]%A.length];return s2}
/* كل نداء بيتوقف لو النت علّق: من غير المهلة دي الصفحة كانت تفضل فاضية (القايمة الجانبية بترسم قبل رد الخادم) */
var NET_MS=20000;
function timedFetch(u,opt,ms){opt=opt||{};var ctl=(typeof AbortController!=='undefined')?new AbortController():null,to=null;
 if(ctl){opt.signal=ctl.signal;to=setTimeout(function(){try{ctl.abort()}catch(e){}},ms||NET_MS)}
 return fetch(u,opt).then(function(r){if(to)clearTimeout(to);return r},function(e){if(to)clearTimeout(to);throw (e&&e.name==='AbortError')?new Error('network timeout'):e})}
function api(method,path,query,body){var C=CCVer.cfg();return CCVer.getToken().then(function(t){var u=C.fs+'/v1/projects/'+C.projectId+'/databases/(default)/documents'+path+(query?'?'+query:'');
 return timedFetch(u,{method:method,headers:{Authorization:'Bearer '+t,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined}).then(function(r){return r.text().then(function(tx){var j=null;try{j=JSON.parse(tx)}catch(e){}
  /* حصة فايربيز اليوم خلصت؟ بنفتكرها عشان أي رسالة تانية تقول السبب الصح بدل «النت ضعيف» */
  if(r.status===429||/RESOURCE_EXHAUSTED|quota/i.test(tx||'')){try{window.PQ_QUOTA=true;window.PQ_QUOTA_AT=Date.now()}catch(e){}}
  return{status:r.status,j:j}})})})}
/* anonymous GET for consultant links (no auth header) */
function apiAnon(path,query){var C=CCVer.cfg();var u=C.fs+'/v1/projects/'+C.projectId+'/databases/(default)/documents'+path+(query?'?'+query:'');
 return timedFetch(u,{}).then(function(r){return r.text().then(function(tx){var j=null;try{j=JSON.parse(tx)}catch(e){}return{status:r.status,j:j}})})}
/* ---- رسائل الأخطاء ----
   أي قراءة أو كتابة بترجع 429 معناها حصة فايربيز المجانية خلصت، مش إن النت ضعيف ومش خطأ في التطبيق.
   بدل ما الكارت يعرض كود خام زي «list 429»، بنطلع نص واحد مفهوم في كل الشاشات. */
var QUOTA_TEXT='السيرفر مشغول — حصة فايربيز المجانية لليوم خلصت. البيانات زي ما هي، والخدمة بترجع لوحدها بعد تجديد الحصة (حوالي ١١ الصبح بتوقيت السعودية). مش محتاج تعمل أي حاجة.';
function quotaTxt(){return QUOTA_TEXT}
function isQuotaStatus(st){return st===429}
function errTxt(what,status,j){if(isQuotaStatus(status))return QUOTA_TEXT;
 return what+' '+status+(j?': '+JSON.stringify(j).slice(0,200):'')}
/* أي نص خطأ قديم (list 429 / http 429 / RESOURCE_EXHAUSTED) بيتحول لنص مفهوم قبل ما يظهر */
function friendly(e){
 var m=String((e&&e.message)||e||'');
 if(/\b429\b|RESOURCE_EXHAUSTED|quota exceeded/i.test(m))return QUOTA_TEXT;
 return m}
/* ---- Firestore value encode/decode ---- */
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
function decDoc(d){if(!d)return null;var o=decF(d.fields||{});o._id=d.name?d.name.split('/').pop():'';o._path=d.name?d.name.slice(d.name.indexOf('/documents/')+10):'';return o}
/* ---- read cache (offline-first: serve cached data when the connection drops) ---- */
var CPX='cc-pq-cache:';
function cacheSet(path,v){try{jset(CPX+path,{t:Date.now(),v:v})}catch(e){}}
function cacheGet(path){var c=jget(CPX+path,null);return c?c.v:null}
function netErr(e){return !navigator.onLine||/fetch|network|Failed|NetworkError/i.test(String(e&&e.message||e))}
/* ---- identity & role ---- */
var ME=null;
function whoAmI(force){var e=email();if(!e)return Promise.reject(new Error('not-signed-in'));
 if(ME&&ME.e===e&&Date.now()-ME.t<300000&&!force)return Promise.resolve(ME.me);
 return api('GET','/station_users/'+encodeURIComponent(e)).then(function(r){
  if(r.status===404){var err=new Error('no-role');err.noRole=true;throw err}
  if(r.status===403){var er2=new Error('email-not-verified');er2.unverified=true;throw er2}
  if(r.status!==200)throw new Error(errTxt('http',r.status));
  var m=decDoc(r.j);m.email=e;ME={me:m,t:Date.now(),e:e};cacheSet('me:'+e,m);return m},function(err){
   var c=cacheGet('me:'+e);if(c&&netErr(err)){ME={me:c,t:Date.now(),e:e};return c}throw err})}
function setEarly(){var e=email();if(!e||ME)return false;var c=cacheGet('me:'+e);if(!c)return false;c.email=e;ME={me:c,t:0,e:e};return true}
function lab(){return ME&&ME.me.lab||''}
function labPath(){return '/station_labs/'+encodeURIComponent(lab())}
function fname(parts){var s=(parts||[]).map(function(x){return String(x==null?'':x).trim()}).filter(Boolean).join(' - ');s=s.replace(/[\\\/:*?"<>|\u0000-\u001f]/g,' ').replace(/\s+/g,' ').replace(/^[ .]+|[ .]+$/g,'');return s.slice(0,120)||document.title}
var __hid=[];function printOnly(on){if(!on){__hid.forEach(function(e){e.classList.remove('pq-nop')});__hid=[];return}
 var pg=[].slice.call(document.querySelectorAll('.fp-page'));if(!pg.length)return;var keep=new Set();pg.forEach(function(p){var e=p;while(e&&e!==document.body){keep.add(e);e=e.parentElement}});
 pg.forEach(function(p){var e=p;while(e&&e!==document.body){[].forEach.call(e.parentElement.children,function(s){if(!keep.has(s)&&!s.classList.contains('pq-nop')&&s.tagName!=='SCRIPT'&&s.tagName!=='STYLE'){s.classList.add('pq-nop');__hid.push(s)}});e=e.parentElement}});
 [].forEach.call(document.body.children,function(s){if(!keep.has(s)&&!s.classList.contains('pq-nop')&&s.tagName!=='SCRIPT'&&s.tagName!=='STYLE'){s.classList.add('pq-nop');__hid.push(s)}})}
function printAs(parts){var old=document.title,done=false;document.title=fname(parts);printOnly(true);function back(){if(done)return;done=true;document.title=old;printOnly(false);window.removeEventListener('afterprint',back)}window.addEventListener('afterprint',back);setTimeout(back,120000);try{window.print()}finally{setTimeout(back,1500)}}
function role(){return ME&&ME.me.role||''}
function roles(){var m=ME&&ME.me;if(!m)return[];var x=m.xroles;if(!Array.isArray(x))x=[];return[m.role].concat(x).filter(Boolean)}
function hasRole(r){return roles().indexOf(r)>=0}
function hasAny(l){return roles().some(function(r){return l.indexOf(r)>=0})}
/* permission matrix (mockup r2, approved) */
var PERM={
 registerPour:{manager:1,quality:1,technician:'sites',dispatcher:1,operator:1},
 editPour:{manager:1,quality:1,technician:'beforeApproval',dispatcher:'beforeApproval'},
 photos:{manager:1,quality:1,technician:'sites',dispatcher:1,operator:1},
 samplePhotos:{manager:1,quality:1,sampler:1},
 registerSets:{manager:1,quality:1,sampler:1},
 groupSummary:{manager:1,quality:1},
 approvePour:{manager:1,quality:1},
 breakResults:{quality:1,manager:'view',sampler:1},
 approveResults:{quality:1,manager:'view'},
 breakAlerts:{manager:1,quality:1,technician:'sitesView',dispatcher:1},
 dashAll:{manager:1,quality:1,technician:'sitesView',consultant:'link',dispatcher:1},
 manageSites:{manager:1,quality:1},
 acceptLimits:{quality:1,manager:'view'},
 consultLinks:{manager:1,quality:1},
 manageUsers:{manager:1,quality:'view'},
 reports:{manager:1,quality:1,technician:'own',consultant:'link'},
 truckBoard:{manager:1,quality:1,dispatcher:1,technician:'sitesView'},
 tripSummary:{manager:1,quality:1,dispatcher:1},
 deleteRec:{manager:1}};
function can(p){var best=0;roles().forEach(function(r){var v=PERM[p]&&PERM[p][r];if(v===1)best=1;else if(v&&best!==1&&(!best||/^(view|sitesView|own)$/.test(best)))best=v});return best}
function inSites(site){var m=ME&&ME.me;if(!m)return false;if(hasAny(['manager','quality']))return true;var s=m.sites||[];return s.indexOf(site)>=0}
/* May this user see and work on this pour? Site members + every technician assigned to the pour (pour.techs, set from the daily schedule) count the same. */
function onPour(p){if(!p)return false;if(hasAny(['manager','quality']))return true;if(inSites(p.site))return true;return(p.techs||[]).indexOf(email())>=0}
/* وضع الاطلاع فقط (مدير الجودة على الإنتاج والمخزن): الكتابة مرفوضة من الكود نفسه، مش إخفاء زرار وبس. */
function roOn(){try{return !!(window.PQRO&&window.PQRO.on&&window.PQRO.on())}catch(e){return false}}
function roErr(){try{if(window.PQRO&&window.PQRO.deny)window.PQRO.deny()}catch(e){}var er=new Error((window.PQRO&&window.PQRO.msg)||'وضع الاطلاع فقط — التعديل مش مسموح.');er.ro=true;return er}
function roBlock(){return roOn()}
/* إضافة صبة مسموحة بس لو مفتاح «تعديل الإنتاج والمخزن» مفتوح للدور (الافتراضي: مدير المحطة والمشغل والفني ومشرف التوزيع) */
function canCreatePour(){try{if(window.RP&&RP.edit)return !!RP.edit(ME&&ME.me)}catch(e){}return !roOn()}
/* ---- doc helpers ---- */
function getDoc(path){return api('GET',path).then(function(r){if(r.status===404)return null;if(r.status!==200)throw new Error(errTxt('get',r.status));var d=decDoc(r.j);cacheSet(path,d);return d},function(e){var c=cacheGet(path);if(c&&netErr(e))return c;throw e})}
function createDoc(coll,id,fields){if(roBlock())return Promise.reject(roErr());
 if(/\/pq_pours$/.test(String(coll||''))&&!canCreatePour())return Promise.reject(roErr());
 /* الهوية بتتولد على الجهاز قبل أي محاولة: الإنشاء أوفلاين مابيسيبش سجل يتيم بمعرّف وهمي،
    وإعادة الإرسال بتستخدم نفس المعرّف فالطلب يبقى آمن لو اتنفذ مرتين. */
 var did=id||genId();var q='?documentId='+encodeURIComponent(did);
 return enqueueOrApi('POST',coll+q,null,{fields:encF(fields)}).then(function(r){if(r.offline)return{_offline:true,_id:did,_path:coll+'/'+did,_fields:fields};if(r.status!==200)throw new Error(errTxt('create',r.status,r.j));return decDoc(r.j)})}
function patchDoc(path,fields){if(roBlock())return Promise.reject(roErr());var keys=Object.keys(fields);var q=keys.map(function(k){return 'updateMask.fieldPaths='+encodeURIComponent(k)}).join('&');
 return enqueueOrApi('PATCH',path,q,{fields:encF(fields)}).then(function(r){if(r.offline)return{_offline:true,_path:path};if(r.status!==200)throw new Error(errTxt('patch',r.status,r.j));return decDoc(r.j)})}
function delDoc(path){if(roBlock())return Promise.reject(roErr());return enqueueOrApi('DELETE',path).then(function(r){if(r.offline)return true;if(r.status!==200&&r.status!==404)throw new Error(errTxt('del',r.status));return true})}
function listColl(path,pageSize){var key=path+(pageSize?'?'+pageSize:'');
 return api('GET',path+(pageSize?'?pageSize='+pageSize:'')).then(function(r){if(r.status===404)return[];if(r.status!==200)throw new Error(errTxt('list',r.status));var d=((r.j&&r.j.documents)||[]).map(decDoc);cacheSet(key,d);return d},function(e){var c=cacheGet(key);if(c&&netErr(e))return c;throw e})}
function listCollAnon(path,pageSize){return apiAnon(path+(pageSize?'?pageSize='+pageSize:'')).then(function(r){if(r.status!==200)return[];return((r.j&&r.j.documents)||[]).map(decDoc)})}
/* ---- قراءة العينات/الخلاطات من مسار الصبة مباشرة ----
   collection group query بأي فلتر بيفرض على فايربيز فهرس مركب (COLLECTION_GROUP_ASC)، والكونسول مش
   هيتلمس. فبدل ما نسأل «كل مجموعات sets في المشروع» وبنفلتر lab، بنقرا sets جوه كل صبة من مسارها
   المعروف — استعلام على مسار ثابت، مفيش فهرس مركب مطلوب. الشكل الراجع زي ما هو (فيه _path)
   عشان باقي الصفحات ماتتغيرش. */
function subAll(coll,limit,pours){
 var LIM=limit||1e9;
 function fromList(ps){
  ps=ps||[];
  var out=[],i=0,CONC=8;
  function step(){
   if(i>=ps.length||out.length>=LIM)return Promise.resolve(out.slice(0,LIM));
   var chunk=ps.slice(i,i+CONC);i+=CONC;
   return Promise.all(chunk.map(function(p){
    if(!p||!p._id)return Promise.resolve([]);
    return listColl(labPath()+'/pq_pours/'+p._id+'/'+coll,300).catch(function(){return[]})
   })).then(function(rs){rs.forEach(function(a){if(a&&a.length)out=out.concat(a)});return step()})}
  return step()}
 if(pours&&pours.length!==undefined)return fromList(pours);
 return listColl(labPath()+'/pq_pours',1000).then(fromList)}
function allSets(limit,pours){return subAll('sets',limit,pours)}
function allTrucks(limit,pours){return subAll('trucks',limit,pours)}
/* collection group query (across all pours) — مش مستخدمة في أي صفحة بعد التحويل لقراءة المسار المباشر */
function queryGroup(collId,filters,limit){
 /* عزل المحطات: استعلامات المجموعات (العينات/الخلاطات) بقت مفلترة بالمحطة دايمًا — القواعد بترفض
    أي استعلام من غير فلتر المحطة، فالفلتر بيتضاف هنا مرة واحدة لكل الصفحات. */
 filters=(filters||[]).slice();
 if((collId==='sets'||collId==='trucks')&&lab()&&!filters.some(function(x){return x.f==='lab'}))filters.push({f:'lab',v:lab()});
 var q={structuredQuery:{from:[{collectionId:collId,allDescendants:true}],limit:limit||500}};
 if(filters&&filters.length)q.structuredQuery.where={compositeFilter:{op:'AND',filters:filters.map(function(x){return{fieldFilter:{field:{fieldPath:x.f},op:x.op||'EQUAL',value:enc(x.v)}}})}};
 var key='qg:'+collId+':'+JSON.stringify(filters||[])+':'+(limit||500);
 return api('POST',':runQuery',null,q).then(function(r){if(r.status!==200)throw new Error(errTxt('query',r.status,r.j));
  var d=((r.j)||[]).filter(function(x){return x.document}).map(function(x){return decDoc(x.document)});cacheSet(key,d);return d},function(e){var c=cacheGet(key);if(c&&netErr(e))return c;throw e})}
/* structured query: filters=[{f,op,v}] op: EQUAL, GREATER_THAN_OR_EQUAL... */
function query(collId,filters,orderBy,limit,parent){var q={structuredQuery:{from:[{collectionId:collId}],limit:limit||200}};
 if(parent)q.parent='projects/'+CCVer.cfg().projectId+'/databases/(default)/documents'+parent;
 if(filters&&filters.length)q.structuredQuery.where={compositeFilter:{op:'AND',filters:filters.map(function(x){return{fieldFilter:{field:{fieldPath:x.f},op:x.op||'EQUAL',value:enc(x.v)}}})}};
 if(orderBy)q.structuredQuery.orderBy=orderBy.map(function(o){return{field:{fieldPath:o.f},direction:o.desc?'DESCENDING':'ASCENDING'}});
 return api('POST',':runQuery',null,q).then(function(r){if(r.status!==200)throw new Error(errTxt('query',r.status,r.j));
  return((r.j)||[]).filter(function(x){return x.document}).map(function(x){return decDoc(x.document)})})}
/* commit with writes (for atomic transforms) */
function commit(writes){if(roBlock())return Promise.reject(roErr());return api('POST',':commit',null,{writes:writes}).then(function(r){if(r.status!==200)throw new Error(errTxt('commit',r.status,r.j));return r.j})}
/* atomic increment, returns new value */
function incr(docPath,field,by){if(roBlock())return Promise.reject(roErr());var C=CCVer.cfg();var full='projects/'+C.projectId+'/databases/(default)/documents'+docPath;
 return commit([{transform:{document:full,fieldTransforms:[{fieldPath:field,increment:{integerValue:String(by||1)}}]}}]).then(function(r){
  var w=(r.writeResults||[])[0]||{};var tr=(w.transformResults||[])[0]||{};
  if(tr.integerValue!==undefined)return Number(tr.integerValue);
  /* رد ناقص من غير transformResults: زمان كان بيرجع 1 فيكرر الترقيم من أول التسلسل.
     بقى يقرا القيمة الحقيقية، ولو مش قادرين نفشل بوضوح بدل ما نكتب رقم غلط. */
  return getDoc(docPath).then(function(d){var v=d&&d[field];if(v==null||!isFinite(+v))throw new Error('counter-unknown');return +v})})}
/* ---- offline outbox: every write queues when the connection drops and replays in order ---- */
var OB='cc-pq-outbox';
function outbox(){return jget(OB,[])}
/* كل عنصر في الطابور بيتسجل باسم صاحبه: على جهاز مشترك كان أي حد يدخل بعده بينفذ كتاباته بتوكنه هو */
function obPush(item){var q=outbox();item.at=Date.now();item.by=email();q.push(item);jset(OB,q);return{offline:true}}
/* عنصر فشل فشلًا دائمًا (403/400) كان يفضل في الطابور للأبد ويتعاد كل مرة. بقى يخرج منه ويتسجل في قايمة
   «معلقة» يقدر المستخدم يشوفها، واللي بيفضل في الطابور هو الأعطال المؤقتة بس (شبكة/429/5xx) وبحد أقصى للمحاولات. */
function outboxDead(){return jget('cc-pq-outbox-dead',[])}
/* العنصر المرفوض بيتسجل بجسمه كامل عشان ما يضيعش: يقدر حد يرجّعه أو يبعته يدوي */
function parkDead(item,why){var d=outboxDead();
 var body='';try{body=JSON.stringify(item.writes||item.body||'').slice(0,20000)}catch(e){}
 d.push({at:Date.now(),why:String(why||'').slice(0,180),path:item.path||'',method:item.method||'commit',query:item.query||'',body:body});
 jset('cc-pq-outbox-dead',d.slice(-100))}
function retriable(e){if(netErr(e))return true;var st=e&&e.status;return !!st&&(st===429||st===408||st>=500)}
var flushing=null;
function flush(){if(flushing)return flushing;var q=outbox();if(!q.length||!navigator.onLine)return Promise.resolve(0);
 var meNow=email();if(!meNow)return Promise.resolve(0); /* مش مسجل: مانفذش كتابات حد تاني على الجهاز */
 var rest=[],done=0,chain=Promise.resolve();
 q.forEach(function(item){
  if(item.by&&item.by!==meNow){rest.push(item);return}
  chain=chain.then(function(){
  var p=item.writes?commit(item.writes):api(item.method,item.path,item.query,item.body).then(function(r){if(r.status>=400){var e=new Error(errTxt('http',r.status));e.status=r.status;throw e}});
  return p.then(function(){done++},function(e){
   var st=e&&e.status;
   if(st===429){rest.push(item);return}                      /* الحصة مؤقتة: يفضل في الطابور من غير ما يستهلك محاولات */
   item.tries=(item.tries||0)+1;
   if(item.tries>=20||!retriable(e)){parkDead(item,e&&e.message);return}
   rest.push(item)})})});
 flushing=chain.then(function(){jset(OB,rest);flushing=null;return done},function(){jset(OB,rest);flushing=null;return done});
 return flushing}
function enqueueOrCommit(writes){if(!navigator.onLine)return Promise.resolve(obPush({writes:writes}));
 return commit(writes).then(function(r){return r},function(e){if(netErr(e))return obPush({writes:writes});throw e})}
function enqueueOrApi(method,path,query,body){if(!navigator.onLine)return Promise.resolve(obPush({method:method,path:path,query:query,body:body}));
 return api(method,path,query,body).then(function(r){
  /* 429/5xx: الكتابة ماوصلتش — تتحفظ في الطابور بدل ما تضيع بصمت */
  if(r.status===429||r.status>=500){obPush({method:method,path:path,query:query,body:body});return{offline:true,queued:true,status:r.status}}
  return r},function(e){if(netErr(e))return obPush({method:method,path:path,query:query,body:body});throw e})}
window.addEventListener('online',function(){flush().then(function(n){if(n&&!busy())try{location.reload()}catch(e){}})});
if(navigator.onLine&&outbox().length)flush().then(function(n){if(n&&!busy())try{location.reload()}catch(e){}});
/* ---- domain: counters, ids ---- */
/* ---- sample group codes: one counter per year at pq_meta/codeseq (field y<year>) ---- */
function codeLetters(i){var s='';i=Math.floor(i);do{s=String.fromCharCode(65+i%26)+s;i=Math.floor(i/26)-1}while(i>=0);return s}
function codeFmt(seq,year){var B=window.PQ_CODE_BLOCK||100,P=window.PQ_CODE_PREFIX||'WSM';return P+' '+(((seq-1)%B)+1)+'-'+codeLetters(Math.floor((seq-1)/B))+' '+year}
/* عدّاد الأكواد بقى مستند مستقل لكل سنة (pq_meta/codeseq_YYYY بحقل seq) عشان القواعد تقدر تمنع تصفيره
   أو تنقيصه من أي عضو غير مدير المحطة/الجودة. المستند القديم codeseq (حقل yYYYY) بيتقرا مرة واحدة كبداية. */
function allocCodes(date,count){var y=String(date||today()).slice(0,4);count=Math.max(1,parseInt(count,10)||1);
 var dp=labPath()+'/pq_meta/codeseq_'+y;
 return getDoc(dp).then(function(d){
  if(d&&isFinite(+d.seq))return +d.seq;
  return getDoc(labPath()+'/pq_meta/codeseq').then(function(old){
   var seed=(old&&isFinite(+old['y'+y]))?+old['y'+y]:0;
   if(!seed)return 0;
   return createDoc(labPath()+'/pq_meta','codeseq_'+y,{seq:seed}).then(function(){return seed},function(){return 0});
  },function(){return 0});
 }).then(function(seed){
  var start=seed;
  return incr(dp,'seq',count).then(function(last){var seqs=[],codes=[];for(var s=last-count+1;s<=last;s++){seqs.push(s);codes.push(codeFmt(s,y))}return{codes:codes,codeSeqs:seqs,codeYear:+y,groups:count}});
 })}
/* كود الصبة: الجهاز بيسأل السيرفر الأول هل الكود اتكتب من جهاز تاني، وبيكتب بشرط إن الصبة ماتغيرتش
   (updateTime). لو جهاز تاني سبق، بيستخدم كوده بدل ما يحرق كود جديد. */
function ensurePourCode(pourId,pour){
 if(pour&&pour.code)return Promise.resolve(pour);
 return api('GET',labPath()+'/pq_pours/'+pourId).then(function(r){
  if(r.status!==200)throw new Error(errTxt('get',r.status));
  var cur=decDoc(r.j);
  if(cur&&cur.code)return Object.assign(pour||{}, {code:cur.code,codeSeq:cur.codeSeq,codeYear:cur.codeYear});
  var ut=r.j.updateTime;
  return allocCodes((pour&&pour.date)||cur.date,1).then(function(cd){
   var f={code:cd.codes[0],codeSeq:cd.codeSeqs[0],codeYear:cd.codeYear};
   var C=CCVer.cfg(),full='projects/'+C.projectId+'/databases/(default)/documents'+labPath()+'/pq_pours/'+pourId;
   var w={update:{name:full,fields:encF(f),updateMask:{fieldPaths:['code','codeSeq','codeYear']}}};
   if(ut)w.currentDocument={updateTime:ut};
   return commit([w]).then(function(){return Object.assign(pour||cur,f)},function(){
    return getDoc(labPath()+'/pq_pours/'+pourId).then(function(d2){
     if(d2&&d2.code)return Object.assign(pour||{}, {code:d2.code,codeSeq:d2.codeSeq,codeYear:d2.codeYear});
     throw new Error('code-race')})})})})}
function codeLabel(codes){codes=codes||[];if(!codes.length)return '';if(codes.length<=2)return codes.join(' ، ');return codes[0]+' … '+codes[codes.length-1]}
function nextPourSeq(){return incr(labPath()+'/pq_meta/counters','pourSeq',1)}
function nextTruckNo(pid){return incr(labPath()+'/pq_pours/'+encodeURIComponent(pid)+'/m/meta','seq',1)}
function pourDisplayId(site,seq){var p=(site&&site.prefix)||'P';return p+'-'+('0000'+seq).slice(-4)}
/* ---- notifications (in-app inbox) ---- */
function notify(toEmail,kind,text,data,quiet,docId){if(!toEmail)return Promise.resolve();
 var id=docId||(kind+'_'+(data&&data.ref||Date.now()+'_'+Math.random().toString(36).slice(2,7)));
 var doc={at:Date.now(),kind:kind,text:text,read:false,by:email()};if(data)doc.data=data;
 return api('PATCH','/station_labs/'+encodeURIComponent(lab())+'/pq_notify/'+encodeURIComponent(toEmail)+'/items/'+encodeURIComponent(id),null,{fields:encF(doc)}).then(function(r){if(r.status===200&&!quiet)mailNotify(text).catch(function(){});return r.status===200},function(){return false})}
/* optional email fan-out: EmailJS from the browser, only when the plant fills its settings and switches it on */
/* إعدادات الإرسال بقت في pq_meta/mailcfg (مدير المحطة/الجودة بس). غير كده الإرسال مابيشتغلش أصلًا
   ولا حد غيرهم يقدر يقرا مفاتيح EmailJS أو إيميلات المستلمين. */
/* مفاتيح EmailJS كانت بتتحفظ في settings، والمستند ده مقروء لكل الأعضاء.
   بقى مكانها mailcfg (مقروء لمدير المحطة والجودة بس)، وأي مفاتيح قديمة بننقلها ونمسحها من settings. */
function mailCfg(){return getDoc(labPath()+'/pq_meta/mailcfg').catch(function(){return null}).then(function(c){
 if(c&&(c.ejsKey||c.ejsService||c.ejsTemplate))return c;
 return getDoc(labPath()+'/pq_meta/settings').catch(function(){return null}).then(function(st){
  if(!st||!(st.ejsKey||st.ejsService||st.ejsTemplate))return c;
  var moved={notifyFrom:st.notifyFrom||'',notifyOn:!!st.notifyOn,ejsKey:st.ejsKey||'',ejsService:st.ejsService||'',ejsTemplate:st.ejsTemplate||''};
  patchDoc(labPath()+'/pq_meta/settings',{ejsKey:'',ejsService:'',ejsTemplate:''}).catch(function(){});
  patchDoc(labPath()+'/pq_meta/mailcfg',moved).catch(function(){});
  return moved;
 });
})}
function mailNotify(text,subject){return mailCfg().then(function(st){
 if(!st||!st.notifyOn||!st.ejsKey||!st.ejsService||!st.ejsTemplate)return false;
 return listColl(labPath()+'/pq_recipients',50).catch(function(){return[]}).then(function(rs){
  var to=(rs||[]).filter(function(r){return r.active!==false&&r.email}).map(function(r){return r.email});
  if(!to.length)return false;
  return fetch('https://api.emailjs.com/api/v1.0/email/send',{method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({service_id:st.ejsService,template_id:st.ejsTemplate,user_id:st.ejsKey,
    template_params:{to_email:to.join(','),subject:subject||'إشعار من منصة المحطة',message:text,from_email:st.notifyFrom||''}})})
   .then(function(r){return !!r.ok},function(){return false})})})}
function notifyRole(roleName,kind,text,data){return listColl(labPath()+'/pq_users_cache',1).catch(function(){return[]}).then(function(){/* users live in station_users: query there */
  return query('station_users',[{f:'role',v:roleName},{f:'lab',v:lab()}],null,50).then(function(us){var chain=Promise.resolve();
   us.forEach(function(u){chain=chain.then(function(){return notify(u._id,kind,text,data)})});return chain})})}
function myInbox(limit){return listColl(labPath()+'/pq_notify/'+encodeURIComponent(email())+'/items',limit||50).catch(function(){return[]})}
/* ---- تنبيهات مكعبات مستحقة الكسر (فني العينات ومدير الجودة ومدير المحطة): تُكتب في صندوق كل واحد نفسه (نفس نظام الإشعارات).
   الموعد محسوب من تاريخ الصب + عمر الاختبار (مش من تاريخ إدخال البيانات)، وكل عمر مستقل:
   يتوقف التنبيه أول ما تتسجل نتيجة هذا العمر. ولو تاريخ الصب مش مسجل مايتكتبش تنبيه. ---- */
var BRK='cc-pq-brkrem';
function breakReminders(){
 /* التلاتة: فني العينات + مدير الجودة + مدير المحطة — كل واحد بيوصله في صندوقه هو */
 if(!hasAny(['sampler','quality','manager']))return Promise.resolve(0);
 var last=+(jget(BRK,0)||0);if(Date.now()-last<3600*1000)return Promise.resolve(0);
 jset(BRK,Date.now());
 var t=today(),tm=addDays(t,1);
 return allSets(1000).then(function(sets){
  var cand=(sets||[]).filter(function(s){return s&&+s.age&&s.stage!=='broken'&&s.stage!=='rejected'&&!(s.results&&s.results.length)});
  if(!cand.length)return 0;
  var pids={};
  cand.forEach(function(s){var pid=(s._path||'').split('/pq_pours/')[1];pid=pid?pid.split('/')[0]:'';if(pid)pids[pid]=1});
  var pours={};
  return Object.keys(pids).reduce(function(ch,pid){return ch.then(function(){return getDoc(labPath()+'/pq_pours/'+pid).then(function(p){pours[pid]=p||null},function(){pours[pid]=null})})},Promise.resolve()).then(function(){
   return myInbox(200).then(function(inb){
    var have={};(inb||[]).forEach(function(x){have[x._id]=1});
    var n=0,chain=Promise.resolve();
    cand.forEach(function(s){
     var pid=(s._path||'').split('/pq_pours/')[1];pid=pid?pid.split('/')[0]:'';
     var p=pours[pid];if(!p||!p.date)return;
     var due=addDays(p.date,+s.age);if(due!==t&&due!==tm)return;
     var sid=(s._path||'').split('/').pop()||s._id;
     var id='break_'+sid+'_'+due;
     if(have[id])return;
     var site=p.site||'',code=p.code||s.group||s.sampleCode||'';
     var txt='مكعبات مستحقة الكسر '+(due===t?'النهارده':'بكره')+': '+code+' — كسر '+(s.age||'')+' يوم'+(site?' · '+site:'');
     chain=chain.then(function(){return notify(email(),'break',txt,{ref:pid,code:code,site:site,age:s.age,due:due},true,id)}).then(function(ok){if(ok)n++});
    });
    return chain.then(function(){return n})})})}).catch(function(){return 0})}
/* ---- audit ---- */
function audit(act,ref,label){return createDoc(labPath()+'/pq_audit',null,{at:Date.now(),by:email(),role:role(),act:act,ref:ref||'',label:String(label||'').slice(0,120)}).catch(function(){})}
/* ---- share links (consultant) ---- */
function newToken(){var a=new Uint8Array(16),s='',A='abcdefghijkmnpqrstuvwxyz23456789';crypto.getRandomValues(a);for(var i=0;i<16;i++)s+=A[a[i]%A.length];return s}
function getDocAnon(path){return apiAnon(path).then(function(r){if(r.status!==200)return null;return decDoc(r.j)})}
/* the pour is the single source for everything printed: fill the plant minimum strength into a new pour
   when the engineer leaves spec28 blank, so the printed report never depends on settings the public link cannot read. */
function withSpec(f){f=f||{};if(f.spec28)return Promise.resolve(f);
 return settings().catch(function(){return null}).then(function(s){if(s&&s.minStrength&&!f.spec28)f.spec28=String(s.minStrength);return f})}
/* ---------- النسخة المنشورة للقراءة فقط (رابط الاستشاري ورمز QR) ----------
   الصبات ومكعباتها مابقتش مقروءة للعامة. القراءة العامة على مستند واحد pq_pub/{token} فيه صورة للبيانات
   لحظة النشر. إلغاء الرابط (active:false) أو حذفه بيقفل القراءة فورًا، والمعرّف عشوائي مش مشتق من الصبة. */
function pourSnapshot(pid){
 var base=labPath()+'/pq_pours/'+pid;
 return getDoc(base).then(function(p){
  if(!p)throw new Error('pour-missing');
  return Promise.all([listColl(base+'/trucks',400),listColl(base+'/sets',100)]).then(function(r){
   var trucks=r[0]||[],sets=r[1]||[];
   return Promise.all(sets.map(function(s){return listColl(s._path+'/cubes',20).then(function(cs){s._cubes=cs||[];return s},function(){s._cubes=[];return s})})).then(function(){
    return {pour:p,trucks:trucks,sets:sets}})})})}
function publishShare(token,opt){opt=opt||{};var ids=opt.pourIds||[];
 return Promise.all(ids.map(function(pid){return pourSnapshot(pid).catch(function(){return null})})).then(function(list){
  var pours=list.filter(Boolean);
  if(!pours.length)throw new Error('nothing-to-publish');
  var payload={v:1,at:Date.now(),site:opt.site||'',items:opt.items||['pours','results'],pours:pours.map(function(x){return{pour:x.pour,trucks:x.trucks,sets:x.sets}})};
  var json=JSON.stringify(payload);
  if(json.length>900000)throw new Error('snapshot-too-big');
  var f={payload:json,at:Date.now(),by:email(),active:true,exp:0,kind:pours.length===1?'pour':'site',site:payload.site,pourId:pours.length===1?(pours[0].pour._id||''):''};
  /* رابط ملغي مايترجعش للحياة بإعادة نشر: بنولّد token جديد بدل ما نفتح القديم تاني */
  return getDoc('/pq_pub/'+token).catch(function(){return null}).then(function(cur){
   if(cur&&cur.active===false){token=newToken();cur=null}
   if(cur)return patchDoc('/pq_pub/'+token,f);
   return createDoc('/pq_pub',token,Object.assign({lab:lab()},f))}).then(function(){return token})})}
/* تحديث النسخة المنشورة لو كانت موجودة (بعد كسر مكعب أو طباعة) — مش بينشئ رابط عام جديد لوحده */
function pubOff(token){if(!token)return Promise.resolve(false);return patchDoc('/pq_pub/'+token,{active:false}).then(function(){return true},function(){return false})}
function refreshPub(token){if(!token)return Promise.resolve(false);
 return getDoc('/pq_pub/'+token).then(function(d){if(!d||d.active===false)return false;return publishShare(token,{pourIds:[d.pourId],site:d.site,items:d.items}).then(function(){return true})},function(){return false})}
function revokeShare(token){return patchDoc('/pq_pub/'+token,{active:false})}
/* ترحيل حقل المحطة: مستندات العينات والخلاطات القديمة مالها حقل lab، فبتختفي من استعلامات المجموعات
   بعد نشر القواعد الجديدة. الدالة دي بتقرا الصبات ومجموعاتها الفرعية (مسموح في القواعد القديمة والجديدة)
   وبتضيف الحقل الناقص. مدير المحطة بس، وبتشتغل أكتر من مرة بأمان. */
function migrateLab(onStep){
 if(!hasAny(['manager']))return Promise.reject(new Error('manager-only'));
 var updated=0,touched=0;
 function fill(base,list){
  var miss=(list||[]).filter(function(d){return !d.lab});
  return miss.reduce(function(ch,d){return ch.then(function(){
   return patchDoc(base+'/'+d._id,{lab:lab()}).then(function(){updated++;return 1},function(){return 0})})},Promise.resolve(0));
 }
 return listColl(labPath()+'/pq_pours',500).then(function(ps){
  return ps.reduce(function(ch,p,i){return ch.then(function(){
   return Promise.all([listColl(p._path+'/sets',200).catch(function(){return[]}),listColl(p._path+'/trucks',200).catch(function(){return[]})])
    .then(function(r){return fill(p._path+'/sets',r[0]).then(function(){return fill(p._path+'/trucks',r[1])})})
    .then(function(){touched++;if(onStep)try{onStep(touched,ps.length,updated)}catch(e){}});
  })},Promise.resolve()).then(function(){return{updated:updated,pours:ps.length}});
 });
}
/* نسخة عامة لصبة واحدة: تستخدم pubTok المحفوظ على الصبة أو تولّد واحدًا جديدًا.
   لو الرابط القديم ملغي، publishShare بيرجع token جديد وبنحفظه على الصبة. */
function ensurePourPub(pid){
 return getDoc(labPath()+'/pq_pours/'+pid).then(function(p){
  var tok=(p&&p.pubTok)||genId();
  return publishShare(tok,{pourIds:[pid],items:['pours','results']}).then(function(used){
   used=used||tok;
   if(!p||p.pubTok!==used)return patchDoc(labPath()+'/pq_pours/'+pid,{pubTok:used}).then(function(){return used},function(){return used});
   return used;
  });
 });
}
/* تحديث النسخة المنشورة لو كانت موجودة (بعد كسر مكعب مثلًا) */
function refreshPourPub(pid){
 return getDoc(labPath()+'/pq_pours/'+pid).then(function(p){
  if(!p||!p.pubTok)return false;
  return refreshPub(p.pubTok);
 });
}
function createShare(scope){var tok=newToken();var doc={lab:lab(),at:Date.now(),by:email(),active:true};
 if(scope.site)doc.site=scope.site;if(scope.pourId)doc.pourId=scope.pourId;if(scope.pourIds)doc.pourIds=scope.pourIds;doc.items=scope.items||['pours','results'];
 var ids=scope.pourIds||(scope.pourId?[scope.pourId]:[]);
 /* snapshot of the plant values a printed report needs, so the read-only link prints the same as inside the platform */
 return settings().catch(function(){return null}).then(function(s){doc.snap={minStrength:(s&&s.minStrength)||''};return createDoc('/pq_shares',tok,doc)})
  .then(function(){return ids.length?publishShare(tok,{pourIds:ids,site:scope.site,items:doc.items}):tok})
  .then(function(){return tok})}
/* ---- settings (acceptance limits, curing, ages) ---- */
function settings(){return getDoc(labPath()+'/pq_meta/settings').then(function(s){return s||{ages:[3,7,28],curing:''}})}
function saveSettings(o){return patchDoc(labPath()+'/pq_meta/settings',o)}
/* ---- polling helper ---- */
function busy(){try{var a=document.activeElement;if(a&&/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName)&&a.type!=='button')return true;
 if([].some.call(document.querySelectorAll('#pq-planform,.pq-modal,.pq-dlg,dialog[open],[role=dialog]'),function(el){return el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden'}))return true;
 var c=document.querySelectorAll('input,select,textarea');for(var i=0;i<c.length;i++){var e=c[i];if(e.type==='hidden'||e.type==='button'||e.type==='file')continue;
  if(e.type==='checkbox'||e.type==='radio'){if(e.checked!==e.defaultChecked)return true}else if(e.tagName==='SELECT'){var o=e.options[e.selectedIndex];if(o&&!o.defaultSelected&&e.options.length>1&&e.selectedIndex!==0&&!e.hasAttribute('data-filter'))return true}else if(e.value!==e.defaultValue&&e.value!=='')return true}}catch(x){}return false}
var _pv=false;
function poll(fn,ms,immediate){var t=null,run=function(){if(document.hidden||busy())return;var y=window.scrollY;fn().then(function(){if(Math.abs(window.scrollY-y)>2)window.scrollTo(0,y)},function(){})};
 if(immediate!==false)fn().catch(function(){});t=setInterval(run,ms||20000);
 if(!_pv){_pv=true;window._pqRuns=[]}window._pqRuns.push(run);
 if(!poll._v){poll._v=1;document.addEventListener('visibilitychange',function(){if(!document.hidden)(window._pqRuns||[]).forEach(function(r){r()})})}
 return function(){clearInterval(t)}}
/* ---- misc ---- */
function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function fmtTime(ms){var d=new Date(ms);if(isNaN(d))return '—';return('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)}
function fmtDate(ms){var d=new Date(ms);if(isNaN(d))return '—';return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function addDays(dateStr,n){var d=new Date(dateStr+'T12:00:00');d.setDate(d.getDate()+n);return fmtDate(d.getTime())}
function fmtNum(n){n=+n;return isFinite(n)?String(Math.round(n*100)/100):"0"}
if('serviceWorker' in navigator&&/^https?:/.test(location.protocol)){try{navigator.serviceWorker.register((location.pathname.slice(0,location.pathname.lastIndexOf('/')+1))+'sw.js')}catch(e){}}
var SEED_SOURCES=[['أسمنت','شركة النهضة'],['رمل','محاجر قنا'],['سن 1','كسارات المصرية للتعدين'],['سن 2','كسارات المصرية للتعدين'],['مياه','تحلية محطة الفوسفات'],['إضافات','شركة البدر — GL1 medium range'],['إضافات','شركة البدر — GNN PLUS high range'],['إضافات','شركة البدر — FS3 type F and redose'],['إضافات','شركة البدر — Water proof'],['إضافات','شركة البدر — Silica slurry']];
function seedSources(){return listColl(labPath()+'/pq_sources',500).then(function(items){if(items.length)return items;
 var chain=Promise.resolve();SEED_SOURCES.forEach(function(p2){chain=chain.then(function(){return createDoc(labPath()+'/pq_sources',null,{mat:p2[0],name:p2[1],at:Date.now()})})});
 return chain.then(function(){return listColl(labPath()+'/pq_sources',500)})})}

/* خلطات وخامات المحطة من الباكِتات المتزامنة في السحابة (نفس اللي محرك المزامنة بيكتبها)،
   للصفحات اللي مش بتحمّل محرك المزامنة (البرنامج اليومي وورقة الصب) عشان الخلطات تبان على أي جهاز. */
function bucketRaw(b){if(!lab())return Promise.resolve([]);
 return api('GET',labPath()+'/b/'+encodeURIComponent(b)).then(function(r){if(r.status!==200)return [];
  var m=(((r.j||{}).fields||{}).items||{}).mapValue;m=(m&&m.fields)||{};var out=[];
  Object.keys(m).forEach(function(id){var f=(m[id].mapValue||{}).fields||{};if(!f.j||!f.j.stringValue)return;
   try{out.push({id:id,val:JSON.parse(f.j.stringValue)})}catch(e){}});
  return out},function(){return []})}
function stationCloud(){if(!lab())return Promise.resolve(null);
 return Promise.all([bucketRaw('grades'),bucketRaw('materials'),bucketRaw('admLock')]).then(function(r){
  var gs=(r[0]||[]).map(function(x){return x.val}).filter(function(g){return g&&typeof g==='object'&&!g.demo});
  var ms=(r[1]||[]).map(function(x){return x.val}).filter(function(m){return m&&typeof m==='object'&&!m.demo});
  var al={};(r[2]||[]).forEach(function(x){var k=x.id.split(':').slice(-1)[0];if(k)al[k]=x.val});
  if(!gs.length&&!ms.length)return null;
  return {materials:ms,grades:gs,admLock:(al.productId?al:{})}}).catch(function(){return null})}
window.PQ={subAll:subAll,allSets:allSets,allTrucks:allTrucks,ensurePourPub:ensurePourPub,refreshPourPub:refreshPourPub,pubOff:pubOff,migrateLab:migrateLab,mailCfg:mailCfg,imgSrc:imgSrc,imgUrl:imgUrl,genId:genId,pourSnapshot:pourSnapshot,publishShare:publishShare,refreshPub:refreshPub,revokeShare:revokeShare,outboxDead:outboxDead,fname:fname,printAs:printAs,printOnly:printOnly,setEarly:setEarly,fmtNum:fmtNum,netErr:netErr,api:api,apiAnon:apiAnon,email:email,whoAmI:whoAmI,me:function(){return ME&&ME.me},lab:lab,labPath:labPath,role:role,roles:roles,hasRole:hasRole,hasAny:hasAny,can:can,inSites:inSites,onPour:onPour,PERM:PERM,stationCloud:stationCloud,
 quotaText:quotaTxt,friendly:friendly,errText:errTxt,getDoc:getDoc,getDocAnon:getDocAnon,createDoc:createDoc,patchDoc:patchDoc,delDoc:delDoc,listColl:listColl,listCollAnon:listCollAnon,query:query,queryGroup:queryGroup,commit:commit,incr:incr,
 enqueueOrCommit:enqueueOrCommit,seedSources:seedSources,flush:flush,outboxCount:function(){return outbox().length},
 nextPourSeq:nextPourSeq,codeFmt:codeFmt,allocCodes:allocCodes,ensurePourCode:ensurePourCode,codeLabel:codeLabel,nextTruckNo:nextTruckNo,pourDisplayId:pourDisplayId,
 notify:notify,notifyRole:notifyRole,myInbox:myInbox,mailNotify:mailNotify,breakReminders:breakReminders,audit:audit,createShare:createShare,withSpec:withSpec,
 settings:settings,saveSettings:saveSettings,poll:poll,busy:busy,today:today,fmtTime:fmtTime,fmtDate:fmtDate,addDays:addDays,esc:esc,jget:jget,jset:jset,canCreatePour:canCreatePour};
})();
