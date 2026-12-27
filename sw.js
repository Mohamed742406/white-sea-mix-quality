/* Shell cache: pages, scripts and styles are fetched fresh first (3.5 s timeout, then cache so it still works offline); fonts and images come from cache. API calls always go to the network. */
var CACHE='pq-shell-v104';
self.addEventListener('install',function(e){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE&&k.indexOf('pq-shell')===0}).map(function(k){return caches.delete(k)}))}).then(function(){return clients.claim()}))});
self.addEventListener('fetch',function(e){
 if(e.request.method!=='GET')return;
 var u=new URL(e.request.url);
 if(u.origin!==location.origin)return;
 var fresh=/\.(html|js|css|json)$/.test(u.pathname)||/\/$/.test(u.pathname)||e.request.mode==='navigate';
 e.respondWith(caches.open(CACHE).then(function(c){
  return c.match(e.request).then(function(hit){
   var net=fetch(e.request).then(function(r){if(r&&r.status===200&&r.type==='basic')c.put(e.request,r.clone());return r});
   if(!fresh)return hit||net;
   if(!hit)return net;
   return new Promise(function(res){var d=false,t=setTimeout(function(){if(!d){d=true;res(hit)}},3500);
    net.then(function(r){if(!d){d=true;clearTimeout(t);res(r)}},function(){if(!d){d=true;clearTimeout(t);res(hit)}})})
  })}))});
