/* Plant quality report verification (QR):
   - every printed report carries a QR in its signature strip; the QR opens verify.html?t=<token>
   - verify.html shows the ORIGINAL full report, read-only, with a banner: original / modified / replaced
   - publishing needs the lab login (Firebase Auth, Email/Password or Google); scanning needs no login
   - config (apiKey, projectId, baseUrl) comes from fbconfig.js and can be edited from the settings panel (⚙)
   Only the refresh token is stored, never the password. Nothing secret lives here: the web apiKey is public by design. */
(function(){
var FB=window.CC_FB||{};
function store(k,v){try{if(v===undefined)return JSON.parse(CCk.g(k)||'null');CCk.s(k,JSON.stringify(v))}catch(e){}}
function dirBase(){var u=location.href.split('#')[0].split('?')[0];return u.replace(/\/[^\/]*$/,'')}
function cfg(){var c={apiKey:FB.apiKey||'',projectId:FB.projectId||'',baseUrl:FB.baseUrl||'',fsBase:'',authBase:'',tokenBase:''};
 var s=FB.apiKey&&FB.projectId?null:store('cc_fb_cfg');if(s&&s.apiKey&&s.projectId){c.apiKey=s.apiKey;c.projectId=s.projectId;c.baseUrl=s.baseUrl||c.baseUrl;c.fsBase=s.fsBase||'';c.authBase=s.authBase||'';c.tokenBase=s.tokenBase||''}
 c.baseUrl=(c.baseUrl||dirBase()).replace(/\/+$/,'').replace(/\/materials-lab(?=\/|$)/,'/wsm');c.configured=!!(c.apiKey&&c.projectId);
 c.fs=c.fsBase||'https://firestore.googleapis.com';c.auth=c.authBase||'https://identitytoolkit.googleapis.com';c.tok=c.tokenBase||'https://securetoken.googleapis.com';return c}
function sha256(str){var enc=unescape(encodeURIComponent(str)),l=enc.length,i,j,w=[],hh=[],k=[];var rr=function(v,a){return(v>>>a)|(v<<(32-a))};var p=0,isP={},c=2;for(;p<64;c++){if(!isP[c]){for(i=0;i<313;i+=c)isP[i]=c;hh[p]=(Math.pow(c,.5)*4294967296)|0;k[p++]=(Math.pow(c,1/3)*4294967296)|0}}hh=hh.slice(0,8);enc+='\x80';while(enc.length%64-56)enc+='\x00';for(i=0;i<enc.length;i++){j=enc.charCodeAt(i);w[i>>2]|=j<<((3-i)%4)*8}w[w.length]=((l*8)/4294967296)|0;w[w.length]=(l*8)|0;for(j=0;j<w.length;){var ww=w.slice(j,j+=16),old=hh.slice(0);for(i=0;i<64;i++){var w15=ww[i-15],w2=ww[i-2],a=hh[0],e=hh[4];var t1=hh[7]+(rr(e,6)^rr(e,11)^rr(e,25))+((e&hh[5])^(~e&hh[6]))+k[i]+(ww[i]=(i<16)?ww[i]:(ww[i-16]+(rr(w15,7)^rr(w15,18)^(w15>>>3))+ww[i-7]+(rr(w2,17)^rr(w2,19)^(w2>>>10)))|0);var t2=(rr(a,2)^rr(a,13)^rr(a,22))+((a&hh[1])^(a&hh[2])^(hh[1]&hh[2]));hh=[(t1+t2)|0].concat(hh);hh[4]=(hh[4]+t1)|0;hh.length=8}for(i=0;i<8;i++)hh[i]=(hh[i]+old[i])|0}var out='';for(i=0;i<8;i++)for(j=3;j+1;j--){var b=(hh[i]>>(j*8))&255;out+=(b<16?'0':'')+b.toString(16)}return out}
function opts(){var o=store('cc_ver_opts')||{};return{qr:o.qr!==false}}
function setOpt(k,v){var o=store('cc_ver_opts')||{};o[k]=v;store('cc_ver_opts',o)}
function token(){var a=new Uint8Array(32),s='',A='abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';(window.crypto||window.msCrypto).getRandomValues(a);for(var i=0;i<32;i++)s+=A[a[i]%A.length];return s}
function recFor(fp){var db=store('cc_ver_reg')||{n:0,by:{}};if(!db.by[fp]){db.n++;db.by[fp]={id:'CC-'+new Date().getFullYear()+'-'+('000000'+db.n).slice(-6),tok:token(),at:new Date().toISOString(),pub:false};store('cc_ver_reg',db)}return db.by[fp]}
function markPub(fp){var db=store('cc_ver_reg');if(db&&db.by[fp]){db.by[fp].pub=true;store('cc_ver_reg',db)}}
function lastRec(){var db=store('cc_ver_reg');if(!db||!db.n)return null;var last=null;Object.keys(db.by).forEach(function(k){if(!last||db.by[k].at>last.at)last=db.by[k]});return last}
function verifyUrl(tok){return cfg().baseUrl+'/verify.html?t='+tok}
function qrData(url,cell){var q=qrcode(0,'M');q.addData(url);q.make();return q.createDataURL(cell||4,(cell||4)*2)}
/* inline vector QR: no image decode, nothing async, prints the same in every browser and print preview */
function qrSvg(url,mm){var q=qrcode(0,'M');q.addData(url);q.make();var n=q.getModuleCount(),m=4,d='';
 for(var r=0;r<n;r++){var c=0;while(c<n){if(q.isDark(r,c)){var s=c;while(c<n&&q.isDark(r,c))c++;d+='M'+(s+m)+' '+(r+m)+'h'+(c-s)+'v1h-'+(c-s)+'z'}else c++}}
 var t=n+2*m;return '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="QR" width="'+mm+'mm" height="'+mm+'mm" viewBox="0 0 '+t+' '+t+'" shape-rendering="crispEdges" style="display:block;width:'+mm+'mm;height:'+mm+'mm;background:#fff"><rect width="'+t+'" height="'+t+'" fill="#fff"/><path d="'+d+'" fill="#000"/></svg>'}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
/* lab identity (per device): letterhead, logo, stamp. Entered by the lab, printed only when the toggle is on */
function lab(){var l=store('cc_lab')||{};return l}
function setLab(k,v){var l=lab();l[k]=v;store('cc_lab',l)}
function lhHtml(){var l=lab();if(!l.lh||!(l.name||l.logo||l.line||l.addr))return '';
 return '<div class="cc-lh" style="display:flex;align-items:center;gap:12px;border-bottom:2px solid #1e3a8a;padding:0 14px 4px;margin:6px 0 0;direction:ltr;font-family:Arial,sans-serif;text-align:left">'+(l.logo?'<img src="'+l.logo+'" alt="" style="height:12mm;max-width:30mm;object-fit:contain">':'')+'<div style="flex:1;min-width:0"><div style="font:700 15px Arial;color:#1e3a8a">'+esc(l.name||'')+'</div>'+(l.line?'<div style="font:10.5px Arial;color:#333">'+esc(l.line)+'</div>':'')+(l.addr?'<div style="font:9.5px Arial;color:#555;white-space:pre-line">'+esc(l.addr)+'</div>':'')+'</div></div>'}
var BOX='<div class="qr"><span>QR</span></div>';
/* put a real QR into the signature strip of every page of a report document (string in, string out) */
function wrap(html){
 try{html=String(html);if(!opts().qr||html.indexOf(BOX)<0)return{html:html,rec:null};
  var fp=sha256(html),r=recFor(fp),img=qrSvg(verifyUrl(r.tok),15);
  var stm=(lab().stampShow&&lab().stamp)?'<img class="cc-stamp" src="'+lab().stamp+'" alt="" style="position:absolute;right:92px;bottom:3px;height:15mm;max-width:30mm;object-fit:contain;opacity:.92">':'';var box=stm+'<div class="qr" style="flex-direction:column;gap:1px">'+img+'<span style="width:auto;height:auto;border:0;font-size:4.2pt;color:#333;white-space:nowrap">'+r.id+' | FP '+fp.slice(0,8).toUpperCase()+'</span></div>';
  var out=html.split(BOX).join(box);if(stm)out=out.split('class="sig"').join('class="sig" style="position:relative"');var LH=lhHtml();if(LH){out=out.split('<div class="page">').join('<div class="page">'+LH);var FIT='<script>(function(){function f(){[].forEach.call(document.querySelectorAll(".page"),function(p){var l=p.querySelector(".cc-lh");if(!l||p.__fit)return;p.__fit=1;l.style.flex="none";var H=p.clientHeight,h=l.offsetHeight+4,z=(H-h)/H;[].forEach.call(p.children,function(c){if(c!==l&&!c.classList.contains("cc-stamp"))c.style.zoom=z})})}if(document.readyState==="complete")f();else window.addEventListener("load",f)})()<\/script>';out=out.indexOf('</body>')>=0?out.replace('</body>',FIT+'</body>'):out+FIT}return{html:out,rec:r,fp:fp}
 }catch(e){return{html:html,rec:null}}}

/* English BS/BRE report: not built from the shared template, so it gets its own QR block and a standalone document to publish */
var BSCSS='body{margin:0;background:#fff}#bs-rep{display:block;background:#fff;color:#000;direction:ltr;font:12px Arial,sans-serif;padding:16mm;max-width:210mm;margin:0 auto;box-sizing:border-box}.bsr-t{width:100%;border-collapse:collapse;margin:6px 0}.bsr-t th,.bsr-t td{border:1px solid #444;padding:3px 6px;text-align:left;color:#000}.bsr-t th{background:#eee}#bs-rep h1{font-size:18px}#bs-rep h2{font-size:14px;margin-top:12px}#bs-rep h3{font-size:12px}.bsr-s{font-size:10px;color:#333;margin:4px 0}.bsr-w{color:#a00;margin:4px 0}';
function wrapBS(inner){
 try{inner=String(inner);if(!opts().qr)return{inner:inner,rec:null};
  var fp=sha256(inner),r=recFor(fp),img=qrSvg(verifyUrl(r.tok),22),np=(!r.pub&&!signedIn())?'<br><span class="bsr-unpub" style="color:#a00">Not published online yet: the verification link will not open until the lab signs in and prints again.</span>':'';
  var qb='<div class="bsr-qr" style="display:flex;justify-content:flex-end;align-items:center;gap:8px;margin-top:12px;font-size:9px;color:#333"><div style="text-align:right">Scan to verify this report<br>'+r.id+' | FP '+fp.slice(0,8).toUpperCase()+np+'</div>'+img+'</div>';
  var stp=(lab().stampShow&&lab().stamp)?'<img class="cc-stamp" src="'+lab().stamp+'" alt="" style="height:22mm;max-width:40mm;object-fit:contain;margin-right:auto">':'';qb=qb.replace('<div style="text-align:right">',stp+'<div style="text-align:right">');var full=lhHtml()+inner+qb;
  var doc='<!doctype html><html lang="en"><head><meta charset="utf-8"><title>BS mix design report</title><style>'+BSCSS+'</style></head><body><div id="bs-rep">'+full+'</div></body></html>';
  return{inner:full,html:doc,rec:r,fp:fp}
 }catch(e){return{inner:inner,rec:null}}}
/* ---- lab sign-in: Email/Password (REST) or Google (Firebase SDK loaded on demand) ---- */
var _tok=null;
function authSave(a){store('cc_fb_auth',{p:cfg().projectId,rt:a.refreshToken||a.refresh_token,e:a.email||(store('cc_fb_auth')||{}).e||''});_tok=null}
function getToken(){var C=cfg();if(_tok&&_tok.exp>Date.now()+60000)return Promise.resolve(_tok.t);
 var au=store('cc_fb_auth');if(!au||!au.rt||au.p!==C.projectId){if(au){try{CCk.d('cc_fb_auth')}catch(e){}}return Promise.reject(new Error('not signed in'))}
 return fetch(C.tok+'/v1/token?key='+C.apiKey,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(au.rt)}).then(function(r){return r.json()}).then(function(j){if(!j.id_token){try{CCk.d('cc_fb_auth')}catch(e){}_tok=null;throw new Error('not signed in')}_tok={t:j.id_token,exp:Date.now()+(+j.expires_in||3600)*1000};if(j.refresh_token)authSave({refreshToken:j.refresh_token,email:au.e});_tok={t:j.id_token,exp:Date.now()+(+j.expires_in||3600)*1000};return j.id_token})}
function signInEmail(e,p){var C=cfg();return fetch(C.auth+'/v1/accounts:signInWithPassword?key='+C.apiKey,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:e,password:p,returnSecureToken:true})}).then(function(r){return r.json()}).then(function(a){if(!a.idToken){var er=new Error(authErr((a.error&&a.error.message)||'auth failed'));er.code=(a.error&&a.error.message)||'';throw er}authSave({refreshToken:a.refreshToken,email:a.email||e});return a.email||e},function(x){throw new Error(authErr(x&&x.message))})}
function authErr(m){var t=String(m||'');var M={EMAIL_EXISTS:'هذا البريد الإلكتروني له حساب بالفعل. سجّل الدخول أو اختر نسيت كلمة السر',EMAIL_NOT_FOUND:'لا يوجد حساب بهذا البريد الإلكتروني',INVALID_PASSWORD:'كلمة السر غلط',INVALID_LOGIN_CREDENTIALS:'البريد الإلكتروني أو كلمة السر غير صحيحة',WEAK_PASSWORD:'كلمة السر ضعيفة، يجب ألا تقل عن 6 حروف أو أرقام',INVALID_EMAIL:'البريد الإلكتروني مكتوب بشكل غير صحيح',USER_DISABLED:'الحساب موقوف',OPERATION_NOT_ALLOWED:'التسجيل بالايميل غير مفعل في Firebase',TOO_MANY_ATTEMPTS_TRY_LATER:'محاولات كثيرة، انتظر قليلا ثم أعد المحاولة',MISSING_PASSWORD:'اكتب كلمة السر',MISSING_EMAIL:'اكتب البريد الإلكتروني'};var k=Object.keys(M).filter(function(x){return t.indexOf(x)===0||t.indexOf(x)>=0})[0];return k?M[k]:(/fetch|Network|Failed/i.test(t)?'لا يوجد اتصال بالإنترنت':t)}
function sendVerify(){var C=cfg();return getToken().then(function(t){return fetch(C.auth+'/v1/accounts:sendOobCode?key='+C.apiKey,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({requestType:'VERIFY_EMAIL',idToken:t})})}).then(function(r){return r.json()}).then(function(a){if(a.error)throw new Error(authErr(a.error.message));return true})}
function signUpEmail(e,p){var C=cfg();return fetch(C.auth+'/v1/accounts:signUp?key='+C.apiKey,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:e,password:p,returnSecureToken:true})}).then(function(r){return r.json()}).then(function(a){if(!a.idToken){var er=new Error(authErr((a.error&&a.error.message)||'auth failed'));er.code=(a.error&&a.error.message)||'';throw er}authSave({refreshToken:a.refreshToken,email:a.email||e});return sendVerify().then(function(){return a.email||e},function(){return a.email||e})},function(x){throw new Error(authErr(x&&x.message))})}
/* give the signed-in account a password (accounts created by Google sign-in have none, so email+password can never work for them) */
function setPassword(pw){var C=cfg();return getToken().then(function(t){return fetch(C.auth+'/v1/accounts:update?key='+C.apiKey,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken:t,password:pw,returnSecureToken:true})})}).then(function(r){return r.json()}).then(function(a){if(a.error){var er=new Error(authErr(a.error.message));er.code=a.error.message;throw er}if(a.refreshToken)authSave({refreshToken:a.refreshToken,email:a.email||(store('cc_fb_auth')||{}).e||''});return true},function(x){throw new Error(authErr(x&&x.message))})}
function resetPassword(e){var C=cfg();return fetch(C.auth+'/v1/accounts:sendOobCode?key='+C.apiKey,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({requestType:'PASSWORD_RESET',email:e})}).then(function(r){return r.json()}).then(function(a){if(a.error)throw new Error(authErr(a.error.message));return true},function(x){throw new Error(authErr(x&&x.message))})}
function signOut(){try{CCk.d('cc_fb_auth')}catch(e){}_tok=null}
function loadJs(u){return new Promise(function(ok,no){var x=document.createElement('script');x.src=u;x.onload=ok;x.onerror=function(){no(new Error('SDK load failed (internet?)'))};document.head.appendChild(x)})}
function signInGoogle(){var C=cfg(),base='https://www.gstatic.com/firebasejs/10.12.2/';
 return(window.firebase&&firebase.auth?Promise.resolve():loadJs(base+'firebase-app-compat.js').then(function(){return loadJs(base+'firebase-auth-compat.js')})).then(function(){if(!firebase.apps.length)firebase.initializeApp({apiKey:C.apiKey,authDomain:C.projectId+'.firebaseapp.com',projectId:C.projectId});var A=firebase.auth(),P=new firebase.auth.GoogleAuthProvider();return A.signInWithPopup(P).catch(function(e){var c=e&&e.code||'';if(c==='auth/popup-blocked'||c==='auth/popup-closed-by-browser'||c==='auth/operation-not-supported-in-this-environment'||c==='auth/web-storage-unsupported'){store('cc_g_redir',1);return A.signInWithRedirect(P).then(function(){return new Promise(function(){})})}throw e})}).then(function(r){authSave({refreshToken:r.user.refreshToken,email:r.user.email});return r.user.email})}
function signedIn(){var a=store('cc_fb_auth');return !!(a&&a.rt&&a.p===cfg().projectId)}
/* publish: create-only document reports/<token>. 409 = already there (rules forbid overwrite) = published. */
function publish(res){
 var C=cfg(),r=res.rec;if(!r)return Promise.reject(new Error('no QR in this report'));if(r.pub)return Promise.resolve('already');
 if(!C.configured)return Promise.reject(new Error('Firebase not configured'));
 if(res.html.length>900000)return Promise.reject(new Error('report too large to publish (1 MB limit)'));
 return getToken().then(function(idt){return fetch(C.fs+'/v1/projects/'+C.projectId+'/databases/(default)/documents/concrete_reports?documentId='+r.tok,{method:'POST',headers:{Authorization:'Bearer '+idt,'Content-Type':'application/json'},
  body:JSON.stringify({fields:{hfp:{stringValue:sha256(res.html)},id:{stringValue:r.id},fp:{stringValue:res.fp},at:{stringValue:r.at},html:{stringValue:res.html},status:{stringValue:'active'}}})})})
 .then(function(x){if(x.status===409){markPub(res.fp);r.pub=true;return 'exists'}if(!x.ok)throw new Error('publish failed '+x.status);markPub(res.fp);r.pub=true;return 'published'})}
function statusText(res){
 if(!res||!res.rec)return '';
 if(res.rec.pub)return 'QR: منشور ✓ ('+res.rec.id+')';
 if(!cfg().configured)return 'QR: Firebase غير مضبوط (⚙ الإعدادات)';
 if(!signedIn())return 'QR: لم يُنشر بعد. سجّل دخول المعمل من ⚙ الإعدادات ثم اطبع تاني، علشان الرابط يفتح.';
 return 'QR: سيُنشر عند الطباعة ('+res.rec.id+')'}
function qrPng(last,cb){var u=qrData(verifyUrl(last.tok),10),im=new Image();im.onload=function(){var c=document.createElement('canvas');c.width=460;c.height=560;var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,460,560);x.fillStyle='#111';x.textAlign='center';x.font='bold 24px Arial';x.fillText('Report No.',230,44);x.font='bold 22px Arial';x.fillStyle='#1d4ed8';x.fillText(last.id,230,76);x.imageSmoothingEnabled=false;x.drawImage(im,60,100,340,340);x.fillStyle='#222';x.font='17px Arial';x.fillText('Scan to verify this report',230,480);c.toBlob(function(b){cb(b)},'image/png')};im.src=u}
/* ---- settings panel ---- */
function panel(){
 var old=document.getElementById('cc-verpanel');if(old){old.remove();return}
 var C=cfg(),o=opts(),au=store('cc_fb_auth')||{},L=lastRec(),d=document.createElement('div');d.id='cc-verpanel';d.setAttribute('data-cc-skip','1');
 d.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:2147483000;display:flex;align-items:center;justify-content:center;font-family:Cairo,Segoe UI,Arial,sans-serif;direction:rtl;padding:10px;box-sizing:border-box';
 var B='display:inline-flex;align-items:center;justify-content:center;min-height:38px;padding:7px 14px;border:1px solid #2563eb;border-radius:8px;background:#2563eb;color:#fff;font:700 14px Cairo,Arial,sans-serif;cursor:pointer',S='background:#eff3fb;color:#1e3a8a;border-color:#9db4e6',I='width:100%;min-height:38px;padding:7px 10px;border:1px solid #8aa0c4;border-radius:8px;background:#fff;color:#111;font:15px Arial;box-sizing:border-box;direction:ltr;text-align:left',SEC='border:1px solid #d9e1f0;border-radius:10px;padding:12px 14px;margin:12px 0;background:#fafcff';
 d.innerHTML='<div style="background:#fff;color:#111;padding:18px 20px;border-radius:12px;width:min(640px,100%);max-height:94vh;overflow:auto;font-size:15px;line-height:1.5;text-align:right">'
  +'<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:6px"><b style="font-size:19px;color:#1e3a8a">لوحة التحكم</b><button type="button" id="cvx" style="'+B+';'+S+'">إغلاق</button></div>'
  +'<div style="'+SEC+'" id="cc-clctl"></div>'
  +'<div style="'+SEC+'"><b>1. التوقيعات والختم</b><small style="color:#555;display:block;margin:4px 0">تُحفظ الصور على هذا الجهاز فقط.</small>'
  +'<label style="display:flex;gap:10px;align-items:center;margin:6px 0"><input type="checkbox" id="lbst" '+(lab().stampShow?'checked':'')+' style="width:18px;height:18px"><span>إظهار الختم على كل التقارير (الافتراضي: مخفي)</span></label>'
  +'<label style="display:flex;gap:10px;align-items:center;margin:6px 0"><input type="checkbox" id="lbsg" '+(CCk.g('cc-sigshow')==='1'?'checked':'')+' style="width:18px;height:18px"><span>إظهار صور التوقيعات على التقارير (الافتراضي: مخفي)</span></label>'+['صورة الختم|stamp'].map(function(x){x=x.split('|');return '<div style="display:flex;gap:8px;align-items:center;justify-content:space-between;margin:6px 0"><span>'+x[0]+(lab()[x[1]]?' ✓':'')+'</span><label style="'+B+';'+S+'">اختيار صورة<input type="file" accept="image/*" data-lbf="'+x[1]+'" style="display:none"></label></div>'}).join('')
  +'<small style="color:#555;display:block">تُرفع صور التوقيعات الثلاثة من نافذة التقرير (قسم التوقيعات) كما هي.</small></div>'
  +'<div style="'+SEC+'"><b>2. ترويسة المعمل والشعار</b><label style="display:flex;gap:10px;align-items:center;margin:8px 0"><input type="checkbox" id="lblh" '+(lab().lh?'checked':'')+' style="width:18px;height:18px"><span>طباعة ترويسة المعمل في التقارير (الافتراضي: مقفول)</span></label><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><input type="text" id="lbn" value="'+esc(lab().name||'')+'" placeholder="اسم المعمل" style="'+I+'"><input type="text" id="lbl" value="'+esc(lab().line||'')+'" placeholder="سطر فني (اختياري)" style="'+I+'"></div><textarea id="lba" placeholder="العنوان / الهاتف / البريد الإلكتروني (سطرين)" rows="2" style="'+I+';margin-top:8px">'+esc(lab().addr||'')+'</textarea><div style="display:flex;gap:8px;align-items:center;justify-content:space-between;margin-top:8px"><span>شعار المعمل'+(lab().logo?' ✓':'')+'</span><label style="'+B+';'+S+'">اختيار صورة<input type="file" accept="image/*" data-lbf="logo" style="display:none"></label></div></div>'
  
  +'<div style="'+SEC+'"><b>3. QR التحقق</b><label style="display:flex;gap:10px;align-items:center;margin:8px 0;cursor:pointer"><input type="checkbox" id="cvq" '+(o.qr?'checked':'')+' style="width:18px;height:18px"><span>إظهار QR التحقق في التقارير</span></label><small style="color:#555">الـQR بيفتح التقرير الأصلي كامل للقراءة فقط، بعلامة مطابق / معدل / مستبدل، من غير تسجيل دخول للعميل.</small></div>'
  +'<div style="'+SEC+'"><b>4. تسجيل دخول المعمل (للنشر فقط)</b><div id="cvst" style="margin:8px 0;padding:8px 10px;background:#eef1f6;border-radius:8px">'+(au.rt?'مسجّل: <bdi dir="ltr">'+esc(au.e||'')+'</bdi> <button type="button" id="cvout" style="'+B+';'+S+';min-height:30px;padding:3px 10px;margin-right:8px">خروج</button>':'غير مسجّل')+'</div>'
  +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><input type="text" id="cve" placeholder="Email" autocomplete="username" style="'+I+'"><input type="password" id="cvp" placeholder="Password" autocomplete="current-password" style="'+I+'"></div>'
  +'<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px"><button type="button" id="cveb" style="'+B+'">دخول</button><button type="button" id="cvgb" style="'+B+';'+S+'">تسجيل الدخول بحساب Google</button></div><small style="color:#555;display:block;margin-top:6px">يُخزَّن مفتاح الجلسة فقط وليس كلمة السر. يحمّل تسجيل Google مكتبة Firebase من الإنترنت وقت الضغط فقط.</small></div>'
  +'<div style="'+SEC+'"><b>5. QR آخر تقرير</b><div id="cvinfo" style="margin:8px 0;padding:8px 10px;background:#eef1f6;border-radius:8px"></div><div style="display:flex;flex-wrap:wrap;gap:8px"><button type="button" id="cvdl" style="'+B+'">تنزيل QR كصورة</button><button type="button" id="cvcp" style="'+B+';'+S+'">نسخ رابط التحقق</button></div></div>'
  +'<div style="'+SEC+'"><b>6. إعدادات Firebase</b><div style="margin:6px 0;color:#444;font-size:13px">المشروع: <bdi dir="ltr">'+esc(C.projectId||'—')+'</bdi><br>رابط الموقع للـQR: <bdi dir="ltr">'+esc(C.baseUrl)+'</bdi></div><button type="button" id="cvcfg" style="'+B+';'+S+'">تعديل إعدادات Firebase</button><small style="color:#555;display:block;margin-top:6px">apiKey و projectId و baseUrl. لا يوجد أي مفتاح سري. يجب وضع ملفي verify.html و fbconfig.js في مجلد الموقع نفسه.</small></div>'
  +'</div>';
 document.body.appendChild(d);var $=function(i){return d.querySelector('#'+i)};
 $('cvx').onclick=function(){d.remove()};
 if(window.CCClients&&d.querySelector('#cc-clctl'))CCClients.mount(d.querySelector('#cc-clctl'));
 $('lblh').onchange=function(){setLab('lh',this.checked)};$('lbsg').onchange=function(){try{CCk.s('cc-sigshow',this.checked?'1':'0')}catch(e){}};$('lbst').onchange=function(){setLab('stampShow',this.checked)};
 [['lbn','name'],['lbl','line'],['lba','addr']].forEach(function(x){$(x[0]).oninput=function(){setLab(x[1],this.value)}});
 [].forEach.call(d.querySelectorAll('[data-lbf]'),function(i){i.onchange=function(){var f=i.files[0],k=i.getAttribute('data-lbf');if(!f)return;if(f.size>1500000)return alert('الصورة كبيرة (أكتر من 1.5MB)');var r=new FileReader();r.onload=function(){setLab(k,r.result);d.remove();panel()};r.readAsDataURL(f)}});
 $('cvq').onchange=function(){setOpt('qr',this.checked)};
 var again=function(){d.remove();panel()},fail=function(e){alert('فشل الدخول: '+(e&&e.message||e))};
 $('cveb').onclick=function(){if(!cfg().configured)return alert('اضبط إعدادات Firebase أولاً');signInEmail($('cve').value.trim(),$('cvp').value).then(again,fail)};
 $('cvgb').onclick=function(){if(!cfg().configured)return alert('اضبط إعدادات Firebase أولاً');signInGoogle().then(again,fail)};
 var ob=$('cvout');if(ob)ob.onclick=function(){CCk.d('cc_fb_auth');_tok=null;again()};
 $('cvinfo').innerHTML=L?('آخر تقرير: <bdi dir="ltr">'+L.id+'</bdi>'+(L.pub?' (منشور، الرابط شغال)':' (لم يُنشر بعد: سجّل دخول المعمل ثم اطبع التقرير مرة أخرى)')):'افتح تقرير أولاً (معاينة/طباعة) علشان يتكوّن له رمز.';
 $('cvdl').onclick=function(){var l=lastRec();if(!l)return alert('افتح تقرير أولاً');qrPng(l,function(b){var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=l.id+'-qr.png';document.body.appendChild(a);a.click();setTimeout(function(){a.remove();URL.revokeObjectURL(a.href)},500)})};
 $('cvcp').onclick=function(){var l=lastRec();if(!l)return alert('افتح تقرير أولاً');var u=verifyUrl(l.tok),ok=function(){alert('تم نسخ الرابط')};if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(ok,function(){prompt('انسخ الرابط:',u)});else prompt('انسخ الرابط:',u)};
 $('cvcfg').onclick=function(){var v=prompt('إعدادات Firebase الويب بصيغة JSON (apiKey, projectId, baseUrl). لا يوجد أي مفتاح سري.',JSON.stringify({apiKey:C.apiKey,projectId:C.projectId,baseUrl:C.baseUrl}));if(!v)return;try{var j=JSON.parse(v);if(!j.apiKey||!j.projectId)throw 0;store('cc_fb_cfg',j);location.reload()}catch(e){alert('صيغة غير صحيحة')}};
}
/* settings button in the header (next to the print-settings button) */
function addBtn(){var n=0,iv=setInterval(function(){n++;var pb=document.querySelector('header button[title="Print Settings"]');
 if(pb&&!document.getElementById('cc-verbtn')){var b=document.createElement('button');b.type='button';b.id='cc-verbtn';b.className=pb.className;b.title='QR / Settings';b.setAttribute('data-cc-skip','1');b.innerHTML='<span style="font-size:16px;line-height:1">⚙</span>';b.addEventListener('click',panel);pb.parentNode.insertBefore(b,pb);clearInterval(iv)}
 if(n>40)clearInterval(iv)},250)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addBtn);else addBtn();

/* per-tab backup: export / import this test page's data (header buttons) */
(function(){var PG=(location.pathname.split('/').pop()||'').replace('.html',''),TB={c136:['cc-c136'],cubes:['cc-cubes'],tech:['cc-tech'],c127:0,c128:0,c29:0,c88:0,c142:0,c117:0,c131:0,d2419:0,d4791:0,c40:0,c39:0};
 if(!(PG in TB))return;var SEPK=TB[PG];
 function dl(name,obj){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(obj)],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){a.remove()},300);try{CCk.s('cc-lastbackup',Date.now())}catch(e){}}
 function ex(){var d={};if(SEPK)SEPK.forEach(function(x){d[x]=CCk.g(x)});else{try{var r=JSON.parse(CCk.g('cc-raw')||'{}');d['cc-raw.'+PG]=JSON.stringify(r[PG]||null)}catch(e){}}dl('wsm-'+PG+'.json',{app:'pqplant',v:1,scope:PG,data:d})}
 function im(f){var r=new FileReader();r.onload=function(){var j;try{j=JSON.parse(r.result);if(!j||j.app!=='pqplant'||!j.data)throw 0}catch(e){return alert('هذا الملف ليس نسخة صالحة. لم يتغير شيء.')}
  if(j.scope!==PG)return alert('هذا الملف خاص بالتبويب "'+j.scope+'" وليس "'+PG+'". لم يتغير شيء.');if(!confirm('سيتم استبدال بيانات هذا التبويب. هل أنت متأكد؟'))return;
  if(SEPK)SEPK.forEach(function(x){if(j.data[x]!=null)CCk.s(x,j.data[x])});else{var raw={};try{raw=JSON.parse(CCk.g('cc-raw')||'{}')}catch(e){}var v=JSON.parse(j.data['cc-raw.'+PG]||'null');if(v)raw[PG]=v;else delete raw[PG];CCk.s('cc-raw',JSON.stringify(raw))}location.reload()};r.readAsText(f)}
 function add(){var n=0,iv=setInterval(function(){n++;var g=document.getElementById('cc-verbtn');
  if(g&&!document.getElementById('cc-bkx')){var mk=function(id,t,txt){var b=document.createElement('button');b.type='button';b.id=id;b.className=g.className;b.title=t;b.setAttribute('data-cc-skip','1');b.innerHTML='<span style="font-size:15px;line-height:1">'+txt+'</span>';return b};
   var x=mk('cc-bkx','تصدير بيانات هذا التبويب (JSON)','⬇'),i=mk('cc-bki','استيراد بيانات هذا التبويب (JSON)','⬆'),fi=document.createElement('input');fi.type='file';fi.accept='.json,application/json';fi.style.display='none';fi.setAttribute('data-cc-skip','1');
   x.onclick=ex;i.onclick=function(){fi.click()};fi.onchange=function(){var f=fi.files[0];fi.value='';if(f)im(f)};g.parentNode.insertBefore(x,g);g.parentNode.insertBefore(i,g);g.parentNode.insertBefore(fi,g);clearInterval(iv)}
  if(n>60)clearInterval(iv)},250)}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add()})();
function exportQr(res,cb){if(!res||!res.rec){alert('لا يوجد رمز QR لهذا التقرير');return}var r=res.rec;
 var go=function(){qrPng(r,function(b){var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=r.id+'-qr.png';document.body.appendChild(a);a.click();setTimeout(function(){a.remove();URL.revokeObjectURL(a.href)},500);if(cb)cb()})};
 if(r.pub)return go();
 if(!signedIn()){alert('رمز QR هذا غير منشور بعد، فإذا أُرسل للعميل فلن يفتح شيئا. سجّل دخول المعمل من زر ⚙ أولا، ثم حمّل رمز QR.');return}
 publish(res).then(go,function(e){alert('فشل النشر: '+(e&&e.message||e)+'. لم يتم تحميل رمز QR.')})}

/* returning from a Google redirect (mobile / blocked popup): finish the sign-in */
(function(){try{if(!store('cc_g_redir'))return;var C=cfg(),base='https://www.gstatic.com/firebasejs/10.12.2/';
 loadJs(base+'firebase-app-compat.js').then(function(){return loadJs(base+'firebase-auth-compat.js')}).then(function(){if(!firebase.apps.length)firebase.initializeApp({apiKey:C.apiKey,authDomain:C.projectId+'.firebaseapp.com',projectId:C.projectId});return firebase.auth().getRedirectResult()}).then(function(r){try{CCk.d('cc_g_redir')}catch(e){}if(r&&r.user){authSave({refreshToken:r.user.refreshToken,email:r.user.email})}}).catch(function(){try{CCk.d('cc_g_redir')}catch(e){}})}catch(e){}})();
window.CCVer={getToken:getToken,signInGoogle:signInGoogle,exportQr:exportQr,wrap:wrap,wrapBS:wrapBS,publish:publish,statusText:statusText,panel:panel,sha256:sha256,cfg:cfg,signedIn:signedIn,lastRec:lastRec,signInEmail:signInEmail,signUpEmail:signUpEmail,setPassword:setPassword,sendVerify:sendVerify,resetPassword:resetPassword,signOut:signOut,authErr:authErr,verifyUrl:verifyUrl,qrData:qrData,opts:opts};
})();
