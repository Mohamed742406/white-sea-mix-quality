/* Station phase 8: device sync over the Firestore REST API (same Firebase project as the lab platform).
   Unit of sync = one item (a record, a setting key). Items live in small "bucket" documents so a poll costs 1 read (meta doc).
   Conflicts: if both sides changed the same item since the last sync, the cloud copy wins and the local copy is kept in the conflicts list. */
(function(){
if(window.CCSync)return;
var SK='cc-station',CK='cc-cubes',KK='cc-clients',ORIG=Storage.prototype.setItem;
function ls(k){try{return CCk.g(k)}catch(e){return null}}
function jget(k,d){try{var v=JSON.parse(ls(k)||'null');return v==null?d:v}catch(e){return d}}
function jset(k,v){ORIG.call(localStorage,CCk.n(k),JSON.stringify(v))}
function cfgS(){var c=jget('cc_sync',null);return c||{on:true}}
function hsh(s){var h=5381;for(var i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return (h>>>0).toString(36)+s.length.toString(36)}
var DKEYS=['cc-c136','cc-tech','cc-c39','cc-c40-res','cc-class','cc-bs','cc-mix','cc-stats','cc-proj','cc-custom','cc-sig','cc-style','cc-cf-print','wsm-projects'];
function dkb(k){return 'dk_'+k.replace(/[^A-Za-z0-9]/g,'')}
var DATED={inward:1,deliveries:1,production:1,waste:1,adj:1},FLAT={materials:'materials',grades:'grades',inFields:'inFields',dlFields:'dlFields'};
var MAPS=['settings','over','cost.prices','cost.sell','cube.req','cube.link','admLock'],SCAL=['cost.extra','cost.demoExtra','cost.demoSet'];
function bucketOfDate(sl,d){return sl+'_'+(/^\d{4}-\d\d-\d\d$/.test(d||'')?d:'nodate')}
function mapBucket(p){return p.indexOf('cost')===0?'cost':p.indexOf('cube')===0?'cube':p}
function getPath(S,p){var o=S;p.split('.').forEach(function(k){o=o==null?undefined:o[k]});return o}
function ensure(S,p){var o=S;p.split('.').forEach(function(k){if(!o[k]||typeof o[k]!=='object')o[k]={};o=o[k]});return o}
function setPath(S,p,v){var a=p.split('.'),o=S;for(var i=0;i<a.length-1;i++){if(!o[a[i]]||typeof o[a[i]]!=='object')o[a[i]]={};o=o[a[i]]}if(v===undefined)delete o[a[a.length-1]];else o[a[a.length-1]]=v}
function recId(r){return (r&&r.id)?String(r.id):'#'+hsh(JSON.stringify(r))}
/* local state -> flat item map: key = bucket+'\u0001'+id */
function items(S,cubesRaw,clientsRaw){var out={};
 function put(b,id,val){out[b+'\u0001'+id]={b:b,id:id,j:JSON.stringify(val)}}
 Object.keys(DATED).forEach(function(sl){(S[sl]||[]).forEach(function(r){put(bucketOfDate(sl,r.date),'L:'+sl+':'+recId(r),r)})});
 Object.keys(FLAT).forEach(function(sl){(S[sl]||[]).forEach(function(r){put(FLAT[sl],'L:'+sl+':'+recId(r),r)})});
 ((S.cube&&S.cube.rows)||[]).forEach(function(r){put('cube','L:cube.rows:'+recId(r),r)});
 MAPS.forEach(function(p){var m=getPath(S,p);if(m&&typeof m==='object')Object.keys(m).forEach(function(k){put(mapBucket(p),'M:'+p+':'+k,m[k])})});
 SCAL.forEach(function(p){var v=getPath(S,p);if(v!==undefined&&v!==null&&!(typeof v==='object'&&!Object.keys(v).length))put('cost','S:'+p,v)});
 DKEYS.forEach(function(k){var v=ls(k);if(v!=null&&v!==''&&v!=='null'&&v!=='{}'&&v!=='[]')out[dkb(k)+'\u0001K:'+k]={b:dkb(k),id:'K:'+k,j:JSON.stringify(v)}});
 var rw=jget('cc-raw',null);if(rw&&typeof rw==='object')Object.keys(rw).forEach(function(pg){if(rw[pg]!=null)out['draw\u0001R:'+pg]={b:'draw',id:'R:'+pg,j:JSON.stringify(rw[pg])}});
 if(cubesRaw)out['cubesraw\u0001B:cubes']={b:'cubesraw',id:'B:cubes',j:JSON.stringify(cubesRaw)};
 if(clientsRaw)out['clientsraw\u0001B:clients']={b:'clientsraw',id:'B:clients',j:JSON.stringify(clientsRaw)};
 Object.keys(out).forEach(function(k){out[k].h=hsh(out[k].j)});return out}
var LPATH={materials:1,grades:1,inFields:1,dlFields:1,inward:1,deliveries:1,production:1,waste:1,adj:1,'cube.rows':1};
/* تطبيق عنصر واحد قادم من السحابة على المخزن المحلي — لكل أنواع البَكِتات.
   pullAll كان بيطبّق L/M/S بس، فبَكِتات المكعبات والعملاء ورسومات الصفحات (B:/R:/K:) كانت بتتعلّم
   «اتزامنت» من غير ما تتطبق — وده اللي كان بيخلي القديم يرفع فوق الجديد. */
function applyRemote(S,x){
 var b=x.it.b,id=x.it.id,val=x.val;
 try{
  if(b==='clientsraw'){if(val===null)CCk.d(KK);else ORIG.call(localStorage,CCk.n(KK),val);return}
  if(b==='draw'){var rr=jget('cc-raw',{})||{},pg=id.slice(2);if(val===null)delete rr[pg];else rr[pg]=JSON.parse(val);ORIG.call(localStorage,CCk.n('cc-raw'),JSON.stringify(rr));return}
  if(/^dk_/.test(b)){var kk=id.slice(2);if(val===null)CCk.d(kk);else ORIG.call(localStorage,CCk.n(kk),JSON.parse(val));return}
  if(b==='cubesraw'){if(val===null)CCk.d(CK);else ORIG.call(localStorage,CCk.n(CK),val);return}
  applyItem(S,x.it,val===null?null:JSON.parse(val));
 }catch(e){}
}
/* apply one item to local data. val=null deletes. */
function applyItem(S,it,val){var p=it.id.split(':'),kind=p[0];
 if(kind==='L'){var path=p[1],rid=p.slice(2).join(':'),arr;if(path==='cube.rows'){ensure(S,'cube');S.cube.rows=S.cube.rows||[];arr=S.cube.rows}else{S[path]=S[path]||[];arr=S[path]}
  var ix=-1;arr.forEach(function(r,i){if(recId(r)===rid)ix=i});
  if(val===null){if(ix>=0)arr.splice(ix,1)}else if(ix>=0)arr[ix]=val;else arr.push(val)}
 else if(kind==='M'){var mp=p[1],key=p.slice(2).join(':');var o=ensure(S,mp);if(val===null)delete o[key];else o[key]=val}
 else if(kind==='S'){setPath(S,p[1],val===null?undefined:val)}}
/* ---------- علامة المسح ----------
   المدير لما يمسح بيانات التشغيل، بيحط علامة في m/meta (wipe = وقت|مين|النطاق).
   أي جهاز بيقرأ العلامة دي أول مرة بعد المسح بيمسح نسخته المحلية ويسقط سجل المزامنة،
   قبل أي رفع — وإلا الجهاز اللي عنده نسخة قديمة كان هيرفعها وترجع البيانات. */
function wipeScope(w){var a=String(w||'').split('|');return{ts:+a[0]||0,by:a[1]||'',mixes:/mixes/.test(a[2]||''),clients:/clients/.test(a[2]||'')}}
function honorWipe(lab,state,w){
 if(!w||state.wipe===w)return 0;
 var sc=wipeScope(w),S=jget(SK,{}),n=0;
 ['inward','deliveries','production','waste','adj','materials','inFields','dlFields'].forEach(function(k){if(S[k]&&S[k].length){n+=S[k].length;S[k]=[]}});
 if(S.cube&&S.cube.rows&&S.cube.rows.length){n+=S.cube.rows.length;S.cube.rows=[]}
 if(sc.mixes&&S.grades&&S.grades.length){n+=S.grades.length;S.grades=[]}
 if(sc.clients&&S.clientsraw&&S.clientsraw.length){n+=S.clientsraw.length;S.clientsraw=[]}
 S.at=Date.now();ORIG.call(localStorage,CCk.n(SK),JSON.stringify(S));
 try{CCk.d(CK)}catch(e){}            /* مكعبات المعمل الخام */
 if(sc.clients){try{CCk.d(KK)}catch(e){}}
 state.base={};state.rev={};state.wipe=w;saveST(state);
 return n}
function wipeMarkOf(mr){try{var fl=(mr.j&&mr.j.fields)||{};return fl.wipe?sv(fl.wipe):''}catch(e){return''}}
function ST(){return jget('cc_sync_state',{})}
function saveST(s){jset('cc_sync_state',s)}
function cnt(kind,n){var d=new Date().toISOString().slice(0,10),c=jget('cc_sync_cnt',{});if(c.d!==d)c={d:d,r:0,w:0};c[kind]+=n;jset('cc_sync_cnt',c)}
var CCV=function(){return window.CCVer};
function email(){return ((jget('cc_fb_auth',{})||{}).e||'').toLowerCase()}
/* كل نداء بمهلة: من غيرها أي طلب معلّق بيسيب دورة المزامنة شغالة للأبد (الزرار يفضل «بيزامن» والكتابة تعلق) */
var NET_MS=30000;
function api(method,path,query,body){var C=CCV().cfg();return CCV().getToken().then(function(t){var u=C.fs+'/v1/projects/'+C.projectId+'/databases/(default)/documents'+path+(query?'?'+query:'');
 var opt={method:method,headers:{Authorization:'Bearer '+t,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined};
 var ctl=(typeof AbortController!=='undefined')?new AbortController():null,to=null;
 if(ctl){opt.signal=ctl.signal;to=setTimeout(function(){try{ctl.abort()}catch(e){}},NET_MS)}
 return fetch(u,opt).then(function(r){if(to)clearTimeout(to);return r.text().then(function(tx){var j=null;try{j=JSON.parse(tx)}catch(e){}return{status:r.status,j:j}})},function(e){if(to)clearTimeout(to);throw (e&&e.name==='AbortError')?new Error('network timeout'):e})})}
function sv(v){return v&&v.stringValue!==undefined?v.stringValue:''}
var ST_={status:'off',role:'',lab:'',msg:'',last:0,pending:null,blocked:[],err:''};
/* أول ثواني الصفحة: الجهاز ممكن يكون لسه ما استلمش بيانات البَكِت، فغياب عنصر محلي مش معناه إنه اتحذف.
   ممنوع نرفع حذف قبل ما البَكِت يكون اتقرأ فعلاً في الجلسة دي وبعد مهلة أمان من فتح الصفحة. */
var BOOT_AT=Date.now(),PULLED={};
var listeners=[];function emit(){listeners.forEach(function(f){try{f(ST_)}catch(e){}})}
function setS(o){for(var k in o)ST_[k]=o[k];emit();paintBadge()}
/* مين يقدر يكتب إيه في بيانات المحطة المشتركة. القراءة مسموحة للكل بعد تسجيل الدخول. */
function canWrite(role,b){
 if(role==='manager')return true;
 if(role==='quality')return /^(grades|materials|over|inFields|dlFields|clientsraw)$/.test(b)||/^cube/.test(b); /* الإنتاج والتسليمات اطلاع فقط لمدير الجودة */
 if(role==='dispatcher')return b==='clientsraw'||b==='dlFields'||b==='over'||/^(deliveries|production)_/.test(b);
 if(role==='operator')return /^(inward|deliveries|production|waste|adj)_/.test(b)||b==='over'||b==='inFields'||b==='dlFields'||b==='clientsraw';
 if(role==='technician')return b==='cube'||b==='cubesraw'||/^deliveries_/.test(b);
 if(role==='sampler')return b==='cube'||b==='cubesraw';
 if(role==='storekeeper')return /^inward_/.test(b); /* أمين المخزن: سجلات الوارد بس — لا أسعار ولا خلطات ولا إعدادات */
 return false}
function whoAmI(){var e=email();if(!e)return Promise.reject(new Error('not signed in'));
 return api('GET','/station_users/'+encodeURIComponent(e)).then(function(r){cnt('r',1);if(r.status===404)throw new Error('no-role');if(r.status!==200)throw new Error('http '+r.status);var f=r.j.fields||{};return{role:sv(f.role),lab:sv(f.lab),name:sv(f.name),xroles:((f.xroles&&f.xroles.arrayValue&&f.xroles.arrayValue.values)||[]).map(sv)}})}
function metaPath(lab){return '/station_labs/'+encodeURIComponent(lab)+'/m/meta'}
function bPath(lab,b){return '/station_labs/'+encodeURIComponent(lab)+'/b/'+encodeURIComponent(b)}
function fname(b){return 'f_'+b.replace(/[^A-Za-z0-9]/g,'_')}
function parseItems(doc){var o={};var m=((doc.fields||{}).items||{}).mapValue;m=(m&&m.fields)||{};Object.keys(m).forEach(function(id){var f=(m[id].mapValue||{}).fields||{};o[id]={j:sv(f.j),u:+((f.u||{}).integerValue||0),by:sv(f.by),d:!!(f.d&&f.d.booleanValue)}});return o}
function encItems(o){var m={};Object.keys(o).forEach(function(id){var x=o[id],f={u:{integerValue:String(x.u)},by:{stringValue:x.by||''}};if(x.d)f.d={booleanValue:true};else f.j={stringValue:x.j};m[id]={mapValue:{fields:f}}});return{items:{mapValue:{fields:m}}}}
var running=false,again=false,ME=null;
function cycle(why){if(!cfgS().on)return Promise.resolve();
 /* مسح جاري على الجهاز ده: ممنوع أي رفع دلوقتي */
 try{if(ls('cc-wiping'))return Promise.resolve()}catch(e){}
 if(running){again=true;return Promise.resolve()}running=true;setS({status:'syncing',err:''});
 var P=Promise.resolve().then(function(){if(!CCV()||!CCV().cfg().configured)throw new Error('not-configured');if(!CCV().signedIn())throw new Error('not signed in');return (ME&&Date.now()-ME.t<600000&&ME.e===email()?Promise.resolve(ME.me):whoAmI().then(function(m){ME={me:m,t:Date.now(),e:email()};return m}))}).then(function(me){
  setS({role:me.role,lab:me.lab});/* مشرف التوزيع وفني العينات كانوا ممنوعين من المزامنة أصلًا رغم إن لهم صلاحيات كتابة */
  if(!me.lab||![me.role].concat(me.xroles||[]).some(function(r){return['manager','operator','technician','quality','storekeeper','dispatcher','sampler'].indexOf(r)>=0}))throw new Error('no-role');
  var lab=me.lab,state=ST();
  if(state.lab&&state.lab!==lab){
   /* تبديل المحطة: كان بياخد بيانات المحطة القديمة ويرفعها للمحطة الجديدة.
      بقى يحتفظ بنسخة من القديمة على الجهاز ويفرّغ المخزن المشترك قبل أي رفع. */
   try{ORIG.call(localStorage,CCk.n('cc-station-old-'+state.lab),ls(SK)||'{}')}catch(e){}
   try{ORIG.call(localStorage,CCk.n(SK),JSON.stringify({at:Date.now()}))}catch(e){}
   try{CCk.d(CK)}catch(e){}try{CCk.d(KK)}catch(e){}
   state={lab:lab,rev:{},base:{}};saveST(state);
   setS({msg:'اتنقلت لمحطة '+lab+': بيانات المحطة السابقة اتحفظت على الجهاز ومش هتترفع هنا'});
  }
  if(state.lab!==lab){state={lab:lab,rev:{},base:{}}}
  state.rev=state.rev||{};state.base=state.base||{};
  return api('GET',metaPath(lab)).then(function(mr){cnt('r',1);var remRev={};if(mr.status===200){var fl=(mr.j.fields||{});Object.keys(fl).forEach(function(k){if(k.indexOf('f_')!==0)return;var s=sv(fl[k]);var i=s.indexOf('|');if(i>0)remRev[s.slice(0,i)]=s.slice(i+1)})}else if(mr.status!==404)throw new Error('meta '+mr.status);
   var wm=wipeMarkOf(mr),wiped=honorWipe(lab,state,wm);
   var S=jget(SK,{}),craw=ls(CK)?jget(CK,null):null,kraw=ls(KK)?jget(KK,null):null,L=items(S,craw,kraw),buckets={};
   if(wiped){setS({status:'ok',last:Date.now(),msg:'اتمسحت بيانات الجهاز بعد مسح المدير'});try{location.reload();return}catch(e){}}
   Object.keys(L).forEach(function(k){buckets[L[k].b]=1});Object.keys(state.base).forEach(function(b){buckets[b]=1});Object.keys(remRev).forEach(function(b){buckets[b]=1});
   var todo=Object.keys(buckets).filter(function(b){var bs=state.base[b];var changedRemote=remRev[b]!==undefined&&(!bs||bs.rev!==remRev[b]);var changedLocal=false;
     var bi=(bs&&bs.items)||{};Object.keys(L).forEach(function(k){if(L[k].b!==b)return;var x=bi[L[k].id];if(!x||x.dead||x.h!==L[k].h)changedLocal=true});Object.keys(bi).forEach(function(id){if(!bi[id].dead&&!L[b+'\u0001'+id])changedLocal=true});return changedRemote||changedLocal});
   var blocked=[],conflicts=jget('cc_sync_conf',[]),c0=conflicts.length,applyQ=[],audit=[],pushed=0;
   var chain=Promise.resolve();
   todo.forEach(function(b){chain=chain.then(function(){return doBucket(lab,me,b,L,state,remRev,blocked,conflicts,applyQ,audit).then(function(n){pushed+=n})})});
   return chain.then(function(){saveST(state);jset('cc_sync_conf',conflicts.slice(-200));if(conflicts.length>c0)conflictBanner(conflicts.length-c0);
    var writeAudit=audit.length?api('POST','/station_labs/'+encodeURIComponent(lab)+'/audit','',{fields:{at:{integerValue:String(Date.now())},by:{stringValue:email()},role:{stringValue:me.role},n:{integerValue:String(audit.length)},ops:{stringValue:JSON.stringify(audit.slice(0,60))}}}).then(function(r){cnt('w',1);return r}):Promise.resolve();
    return writeAudit}).then(function(){
    if(applyQ.length){
     /* ممنوع نطبّق تحديثات السحابة ونعمل reload والمستخدم بيكتب — كنا بنمسح اللي كتبه */
     if(!idle()){setS({status:'ok',last:Date.now(),blocked:blocked,pending:applyQ,msg:''});showBanner(applyQ);return}
     try{applyNow(applyQ);setS({status:'ok',last:Date.now(),blocked:blocked,pending:null,msg:''});
      var rk='cc_sync_rl',rn=0;try{rn=+(sessionStorage.getItem(rk)||0)}catch(e){}
      if(rn<3){try{sessionStorage.setItem(rk,String(rn+1))}catch(e){};try{location.reload()}catch(e){}}
      return}
     catch(e){}
    }
    setS({status:'ok',last:Date.now(),blocked:blocked,pending:null,msg:''})})})
 }).catch(function(e){var m=String(e&&e.message||e);ME=null;if(m==='busy'){again=true;return}if(m==='not signed in'||m==='not-configured'||m==='no-role'){setS({status:'off',err:m})}else setS({status:'error',err:m})}).then(function(){running=false;if(again){again=false;setTimeout(function(){cycle('again')},500)}});return P}
function label(rec){return rec.no||rec.name||rec.code||rec.qty||rec.id||''}
function doBucket(lab,me,b,L,state,remRev,blocked,conflicts,applyQ,audit){
 var bs=state.base[b]||{rev:null,items:{}},bi=bs.items;
 /* لازم نقرا البَكِت من السحابة قبل أي رفع: الكتابة بتحل محل خريطة items كلها، فلو رفعنا من غير قراءة
    (بعد ما m/meta يضيع أو يتصفّر) ممكن نمسح عناصر موجودة على السحابة. */
 var needRemote=remRev[b]!==undefined||!bs.rev;
 var get=needRemote?api('GET',bPath(lab,b)).then(function(r){cnt('r',1);if(r.status===404)return{items:{},ut:null};
  /* بَكِت ممنوع على الدور (مثل الأسعار لغير مدير المحطة/الجودة): يتخطى بدل ما يوقف المزامنة كلها */
  if(r.status===403)return{items:{},ut:null,denied:1}
  if(r.status!==200)throw new Error(PQ.friendly('bucket '+r.status));return{items:parseItems(r.j),ut:r.j.updateTime}}):Promise.resolve({items:{},ut:null});
 return get.then(function(R){PULLED[b]=1;var out={},push=false,newBase={},ids={};
  Object.keys(L).forEach(function(k){if(L[k].b===b)ids[L[k].id]=1});Object.keys(R.items).forEach(function(i){ids[i]=1});Object.keys(bi).forEach(function(i){ids[i]=1});
  var allowed=[me.role].concat(me.xroles||[]).some(function(r){return canWrite(r,b)}),merged=Object.assign({},R.items);
  Object.keys(ids).forEach(function(id){var l=L[b+'\u0001'+id],r=R.items[id],bb=bi[id];
   var lch=l?(!bb||bb.dead||bb.h!==l.h):(bb&&!bb.dead&&!!PULLED[b]&&Date.now()-BOOT_AT>8000);
   var rch=r?(!bb||bb.rv!==r.u+'|'+r.by):false;
   var lj=l?l.j:null,rj=r&&!r.d?r.j:null;
   var rvS=r?r.u+'|'+r.by:null;
   if(lch&&rch){if(lj===rj){newBase[id]={h:l?l.h:null,dead:!l,rv:rvS};return}
    if(l)conflicts.push({at:Date.now(),b:b,id:id,mine:lj,by:r.by});
    lch=false}
   if(lch&&!rch){if(!allowed){blocked.push(b+': '+id.split(':').slice(1).join(':'));if(bb)newBase[id]=bb;return}
    var u=Date.now();merged[id]=l?{j:l.j,u:u,by:email()}:{d:true,u:u,by:email()};push=true;
    var recObj=null;try{recObj=l?JSON.parse(l.j):null}catch(e){}audit.push({op:l?(bb&&!bb.dead?'edit':'add'):'delete',b:b,id:id,l:recObj&&typeof recObj==='object'?String(label(recObj)).slice(0,40):''});return}
   if(rch&&!lch){applyQ.push({it:{b:b,id:id},val:r.d?null:r.j,rv:rvS,h:r.d?null:hsh(r.j),brev:remRev[b]});return}
   if(l)newBase[id]={h:l.h,dead:false,rv:bb?bb.rv:null};else if(bb)newBase[id]=bb});
  if(!push){/* nothing to push: base for untouched items stays; pending applies update base when applied */
   var nb2={rev:(R.ut!==null||needRemote)?remRev[b]:bs.rev,items:newBase};
   /* items pulled but not yet applied must keep the old base so they still count as remote-changed */
   applyQ.forEach(function(q){if(q.it.b===b&&bi[q.it.id])nb2.items[q.it.id]=bi[q.it.id]});
   var pend=applyQ.some(function(q){return q.it.b===b});if(pend)nb2.rev=bs.rev;
   state.base[b]=nb2;return 0}
  var fields=encItems(merged),body={fields:fields};
  if(JSON.stringify(body).length>900000){blocked.push(b+': أكبر من حد المستند');return 0}
  var q='updateMask.fieldPaths=items'+(R.ut?'&currentDocument.updateTime='+encodeURIComponent(R.ut):'&currentDocument.exists=false');
  return api('PATCH',bPath(lab,b),q,body).then(function(w){cnt('w',1);if(w.status===409||w.status===412||w.status===400&&/precondition|exist/i.test(JSON.stringify(w.j||{}))){/* someone else wrote: leave base as is, retry next cycle */throw new Error('busy')}
   if(w.status===403)throw new Error(PQ.friendly('denied'));if(w.status!==200)throw new Error('write '+w.status);
   var rev=String(Date.now())+Math.random().toString(36).slice(2,6);var mf={};mf[fname(b)]={stringValue:b+'|'+rev};
   return api('PATCH',metaPath(lab),'updateMask.fieldPaths='+fname(b),{fields:mf}).then(function(m){cnt('w',1);if(m.status!==200)throw new Error('meta write '+m.status);
    var pend2=applyQ.some(function(q){return q.it.b===b});var nb={rev:pend2?bs.rev:rev,items:{}};Object.keys(newBase).forEach(function(i){nb.items[i]=newBase[i]});
    Object.keys(merged).forEach(function(id){var mm=merged[id],l=L[b+'\u0001'+id];if(mm.by===email()&&mm.u&&(!R.items[id]||R.items[id]!==mm)){if(mm.d)nb.items[id]={h:null,dead:true,rv:mm.u+'|'+mm.by};else nb.items[id]={h:hsh(mm.j),dead:false,rv:mm.u+'|'+mm.by}}});
    /* items pulled in the same bucket but not applied yet: keep old base */
    applyQ.forEach(function(q){if(q.it.b===b){if(bi[q.it.id])nb.items[q.it.id]=bi[q.it.id];else delete nb.items[q.it.id]}});
    state.base[b]=nb;remRev[b]=rev;return 1})})})}
/* ---------- سحب صريح ومباشر (pullAll) ----------
   بيقرا بَكِتس السحابة ويكتب اللي فيها على المخزن المحلي قبل ما الصفحة ترسم. بيعتمد على سجل المزامنة (base)
   عشان يعرف إيه اللي اتغير في السحابة من آخر مرة، فمش بيمسح حاجة محلية لمجرد إنها مش في السحابة. */
function pullAll(){
 if(!CCV()||!CCV().cfg().configured||!CCV().signedIn())return Promise.resolve({ok:false,reason:'auth',applied:0});
 return whoAmI().then(function(me){
  var lab=me.lab;if(!lab)return{ok:false,reason:'no-role',applied:0};
  /* نفس حماية cycle: تبديل المحطة يفرّغ المخزن المحلي قبل أي سحب/رفع، وإلا بيانات المحطة القديمة تترفع للجديدة */
  var st1=ST();
  if(st1.lab&&st1.lab!==lab){
   try{ORIG.call(localStorage,CCk.n('cc-station-old-'+st1.lab),ls(SK)||'{}')}catch(e){}
   try{ORIG.call(localStorage,CCk.n(SK),JSON.stringify({at:Date.now()}))}catch(e){}
   try{CCk.d(CK)}catch(e){}try{CCk.d(KK)}catch(e){}
   saveST({lab:lab,rev:{},base:{}});
  }
  return api('GET',metaPath(lab)).then(function(mr){
   var remRev={};if(mr.status===200){var fl=(mr.j.fields||{});Object.keys(fl).forEach(function(k){if(k.indexOf('f_')!==0)return;var v=sv(fl[k]);var i=v.indexOf('|');if(i>0)remRev[v.slice(0,i)]=v.slice(i+1)})}
   var buckets=Object.keys(remRev);
   var st0=ST();st0.lab=lab;
   var wiped=honorWipe(lab,st0,wipeMarkOf(mr));
   if(!buckets.length)return{ok:true,applied:0,wiped:wiped};
   return Promise.all(buckets.map(function(b){return api('GET',bPath(lab,b)).then(function(r){cnt('r',1);return{status:r.status,items:r.status===200?parseItems(r.j):{},ut:(r.j&&r.j.updateTime)||null}})})).then(function(rs){
    var S=jget(SK,{}),state=ST();state.lab=lab;state.base=state.base||{};
    var applied=0,deleted=0;
    buckets.forEach(function(b,i){var R=rs[i];var bs=state.base[b]=state.base[b]||{rev:null,items:{}};
     Object.keys(R.items).forEach(function(id){
      var r=R.items[id];var rv=r.u+'|'+r.by;var known=bs.items[id];
      if(r.d){ /* اتشال من السحابة: نشيله محليًا لو موجود */
       if(known&&!known.dead){applyRemote(S,{it:{b:b,id:id},val:null});deleted++}
       bs.items[id]={h:null,dead:true,rv:rv};return}
      if(known&&!known.dead&&known.rv===rv)return; /* مفيش تغيير من السحابة */
      applyRemote(S,{it:{b:b,id:id},val:r.j});applied++;
      bs.items[id]={h:hsh(r.j),dead:false,rv:rv};
     });
     bs.rev=remRev[b];
    });
    if(applied||deleted){S.at=Date.now();ORIG.call(localStorage,CCk.n(SK),JSON.stringify(S));saveST(state)}
    else saveST(state);
    return{ok:true,applied:applied,deleted:deleted}
   });
  });
 }).catch(function(e){return{ok:false,reason:String(e&&e.message||e),applied:0}});
}
/* applying pulled items: only when the user is idle, then reload so every page re-reads fresh data */
var lastInput=Date.now();['input','keydown','change','click'].forEach(function(ev){document.addEventListener(ev,function(){lastInput=Date.now()},true)});
function idle(){var a=document.activeElement;var typing=a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&a.type!=='button';return !typing&&Date.now()-lastInput>4000}
function applyNow(q){var S=jget(SK,{});window.__ccSyncApplying=1;
 q.forEach(function(x){applyRemote(S,x)});
 setTimeout(function(){window.__ccSyncApplying=0},0);
 S.at=Date.now();ORIG.call(localStorage,CCk.n(SK),JSON.stringify(S));
 var state=ST();q.forEach(function(x){var bs=state.base[x.it.b]=state.base[x.it.b]||{rev:null,items:{}};bs.items[x.it.id]={h:x.h,dead:x.val===null,rv:x.rv};if(x.brev)bs.rev=x.brev});
 /* mark bucket revs as seen */
 saveST(state);cycleRevFix(q)}
function cycleRevFix(){/* the next cycle re-reads meta; buckets whose items are all applied now have equal items, so it converges without further writes */ }
function conflictBanner(n){var pn=jget('cc_sync_cfwarn',0)||0;if(n)jset('cc_sync_cfwarn',pn+n);n=pn+n;if(!n||document.getElementById('cc-cfbn'))return;var b=document.createElement('div');b.id='cc-cfbn';b.setAttribute('data-cc-skip','1');b.style.cssText='position:fixed;top:48px;left:12px;right:12px;z-index:99999;background:#b45309;color:#fff;border-radius:10px;padding:10px 14px;font:700 13px Cairo,system-ui;display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:space-between;direction:rtl;box-shadow:0 4px 14px rgba(0,0,0,.3)';
 b.innerHTML='<span>تنبيه: '+n+' عنصر تغيّر على جهاز آخر وعلى هذا الجهاز معا. اعتُمدت نسخة السحابة، ونسختك المحلية محفوظة ولم تُحذف.</span><span><a href="sync.html" style="color:#fff;text-decoration:underline;margin-inline-end:12px">عرض النسخ المحفوظة</a><button type="button" style="background:#fff;color:#b45309;border:0;border-radius:8px;padding:4px 10px;font:700 12px Cairo">حسنا</button></span>';
 b.querySelector('button').onclick=function(){jset('cc_sync_cfwarn',0);b.remove()};(document.body||document.documentElement).appendChild(b)}
function tryApply(q){if(!q||!q.length)return;if(idle()){applyNow(q);setS({pending:null});location.reload()}else showBanner(q)}
function showBanner(q){var b=document.getElementById('cc-syncbn');if(!b){b=document.createElement('div');b.id='cc-syncbn';b.setAttribute('data-cc-skip','1');b.style.cssText='position:fixed;bottom:12px;left:12px;right:12px;z-index:99999;background:#1e3a8a;color:#fff;border-radius:10px;padding:10px 14px;font:700 13px Cairo,system-ui;display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:space-between;direction:rtl';b.innerHTML='<span>توجد تحديثات من جهاز آخر. ستُطبَّق عندما تتوقف عن الكتابة.</span><button type="button" style="background:#3b82f6;color:#fff;border:0;border-radius:8px;padding:6px 14px;font:700 13px Cairo,system-ui;cursor:pointer">حدّث الآن</button>';document.body.appendChild(b);b.querySelector('button').onclick=function(){var p=ST_.pending;if(p){applyNow(p);location.reload()}}}}
setInterval(function(){if(ST_.pending&&idle()){var p=ST_.pending;applyNow(p);location.reload()}},2000);
/* badge */
function paintBadge(){var el=document.getElementById('cc-syncbadge');if(!cfgS().on||(ST_.status==='off'&&/^(not signed in|not-configured|no-role)$/.test(ST_.err||''))||(ST_.status==='off'&&!ST_.err)){if(el)el.remove();return}
 if(!el){el=document.createElement('a');el.id='cc-syncbadge';el.href='sync.html';el.setAttribute('data-cc-skip','1');el.style.cssText='position:fixed;top:8px;left:8px;z-index:9999;font:700 11px Cairo,system-ui;padding:3px 9px;border-radius:999px;text-decoration:none;color:#fff;direction:rtl';(document.body||document.documentElement).appendChild(el)}
 var m={ok:['#15803d','متزامن'],syncing:['#2563eb','بيزامن...'],error:['#b91c1c','خطأ مزامنة'],off:['#64748b','مزامنة متوقفة']}[ST_.status]||['#64748b','...'];el.style.background=m[0];el.textContent='☁ '+m[1]+(ST_.blocked.length?' ('+ST_.blocked.length+' غير مرفوعة)':'')}
/* trigger: any write to the station / cubes keys schedules a push; polls while visible */
var timer=null;Storage.prototype.setItem=function(k,v){ORIG.apply(this,arguments);if((k===CCk.n(SK)||k===CCk.n(CK)||k===CCk.n(KK)||k===CCk.n('cc-raw')||DKEYS.some(function(z){return k===CCk.n(z)}))&&this===localStorage&&cfgS().on&&!window.__ccSyncApplying){clearTimeout(timer);timer=setTimeout(function(){cycle('edit')},15000)}};
setInterval(function(){if(cfgS().on&&!document.hidden)cycle('poll')},60000);
document.addEventListener('visibilitychange',function(){if(!document.hidden&&cfgS().on)cycle('visible')});
function enable(){var c=cfgS();c.on=true;jset('cc_sync',c);setS({status:'syncing'});return cycle('enable')}
function disable(){var c=cfgS();c.on=false;c.off=1;jset('cc_sync',c);setS({status:'off',pending:null});var b=document.getElementById('cc-syncbn');if(b)b.remove()}
window.CCSync={state:function(){return ST_},on:function(f){listeners.push(f)},cycle:function(){return cycle('manual')},pullAll:pullAll,enable:enable,disable:disable,api:api,email:email,counters:function(){return jget('cc_sync_cnt',{d:'',r:0,w:0})},conflicts:function(){return jget('cc_sync_conf',[])},clearConflicts:function(){jset('cc_sync_conf',[])},whoAmI:whoAmI,canWrite:canWrite,_items:items,_apply:applyItem,_hsh:hsh};
function boot(){paintBadge();if((jget('cc_sync_cfwarn',0)||0)>0)conflictBanner(0);if(!cfgS().on)return;
 /* سحب فوري أول ما الصفحة تفتح: البيانات المشتركة تتحط في المخزن المحلي قبل الرسم، وبعدها الصفحة تعيد التحميل مرة */
 setTimeout(function(){
  pullAll().then(function(r){
   if(r&&(r.applied||r.deleted)){
    var rk='cc_sync_rl',n=0;try{n=+(sessionStorage.getItem(rk)||0)}catch(e){}
    if(n<3){try{sessionStorage.setItem(rk,String(n+1))}catch(e){};try{location.reload();return}catch(e){}}
   }
   return cycle('load').catch(function(){});
  }).catch(function(){try{cycle('load')}catch(e){}});
 },400)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
