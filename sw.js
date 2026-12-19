// Update the cache whenever the app shell changes.
const PREFIX='sortly-'+self.registration.scope+'-';
const CACHE=PREFIX+'abfallkompass-photo-recovery-20261219';
const ASSETS=['./','./index.html','./photo.js','./photo-worker.js','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/maskable-512.png'];
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
 if(request.mode==='navigate'){
  event.respondWith(fetch(request).then(response=>{
   if(response.ok){const copy=response.clone();caches.open(CACHE).then(c=>c.put('./index.html',copy));}
   return response;
  }).catch(()=>caches.match('./index.html').then(r=>r||Response.error())));
  return;
 }
 event.respondWith(caches.match(request).then(cached=>cached||fetch(request)));
});

