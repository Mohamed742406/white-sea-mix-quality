/* Shell cache: pages, scripts and styles are fetched fresh first (3.5 s timeout, then cache so it still works offline); fonts and images come from cache. API calls always go to the network.
   Precache: الصفحات والملفات الأساسية بتتحفظ أول ما ملف الخدمة يتثبت، فأول فتحة على النت الضعيف في الموقع
   بتلاقيها جاهزة بدل ما تحتاج تزور كل صفحة مرة قبل ما تشتغل أوفلاين. */
var V='wsm110';
var CACHE='pq-shell-v110';
var PRECACHE=[
 'pq-home.html','index.html','tests.html','pq-pour.html','pq-codes.html','pq-break.html','pq-view.html',
 'pq-notice.html','pq-live.html','pq-sched.html','pq-users.html','pq-samples.html','pq-dash.html','pq-load.html',
 'sync.html','manifest.webmanifest',
 'assets/pq.css','assets/app.css','assets/pq.js','assets/pq-ui.js','assets/pq-i18n.js','assets/pq-sign.js',
 'assets/pq-forms.js','assets/pq-fpaper.js','assets/pq-steps.js','assets/pq-work.js','assets/pq-site.js',
 'assets/pq-purge.js','assets/pq-pour.js','assets/pq-codes.js','assets/pq-break.js','assets/pq-view.js',
 'assets/pq-notice.js','assets/pq-live.js','assets/pq-sched.js','assets/pq-users.js','assets/pq-samples.js',
 'assets/sync.js','assets/station-core.js','assets/station-auth.js','assets/role-perms.js','assets/role-cache.js',
 'assets/nav.js','assets/wsm-nav.js','assets/wsm-tabs.js','assets/brand.js','assets/cckeys.js','assets/ccver.js',
 'assets/qrcode.js','assets/live-mode.js','assets/i18n-ecp.js','assets/langbtn.js','assets/logo-icon.png','assets/logo.jpg'
].map(function(u){return /\.(html|webmanifest)$/.test(u)?u:u+'?v='+V});
self.addEventListener('install',function(e){
 self.skipWaiting();
 e.waitUntil(caches.open(CACHE).then(function(c){
  /* كل ملف لوحده: ملف ناقص مايفشّلش تثبيت ملف الخدمة كله */
  return Promise.all(PRECACHE.map(function(u){
   return fetch(u,{cache:'reload'}).then(function(r){if(r&&r.ok)return c.put(u,r)}).catch(function(){});
  }));
 }));
});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE&&k.indexOf('pq-shell')===0}).map(function(k){return caches.delete(k)}))}).then(function(){return clients.claim()}))});
self.addEventListener('fetch',function(e){
 if(e.request.method!=='GET')return;
 var u=new URL(e.request.url);
 if(u.origin!==location.origin)return;
 var fresh=/\.(html|js|css|json|webmanifest)$/.test(u.pathname)||/\/$/.test(u.pathname)||e.request.mode==='navigate';
 e.respondWith(caches.open(CACHE).then(function(c){
  return c.match(e.request).then(function(hit){
   /* رد خطأ من الشبكة مايكسبش الكاش السليم */
   var net=fetch(e.request).then(function(r){
     if(r&&r.status===200&&r.type==='basic')c.put(e.request,r.clone());
     /* خطأ من الشبكة (404/500) مايكسبش نسخة سليمة في الكاش */
     if(r&&r.status>=400&&hit)return hit;
     return r},function(err){if(hit)return hit;throw err});
   if(!fresh)return hit||net;
   if(!hit)return net;
   return new Promise(function(res){var d=false,t=setTimeout(function(){if(!d){d=true;res(hit)}},3500);
    net.then(function(r){if(!d){d=true;clearTimeout(t);res(r)}},function(){if(!d){d=true;clearTimeout(t);res(hit)}})
   })
  })}))});
