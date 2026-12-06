/* Offline-first shell cache: pages, assets and fonts load instantly from cache and refresh in the background. API calls always go to the network (the app queues writes when offline). */
var CACHE='pq-shell-v18';
self.addEventListener('install',function(e){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE&&k.indexOf('pq-shell')===0}).map(function(k){return caches.delete(k)}))}).then(function(){return clients.claim()}))});
self.addEventListener('fetch',function(e){
 if(e.request.method!=='GET')return;
 var u=new URL(e.request.url);
 if(u.origin!==location.origin)return;
 e.respondWith(caches.open(CACHE).then(function(c){
  return c.match(e.request).then(function(hit){
   var net=fetch(e.request).then(function(r){if(r&&r.status===200&&r.type==='basic')c.put(e.request,r.clone());return r});
   return hit||net.catch(function(){return hit});
  })}))});
