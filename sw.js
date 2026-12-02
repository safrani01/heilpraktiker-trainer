const CACHE='hp-lernademie-v22';
const CORE=['./','./index.html','./manifest.webmanifest','./icon.svg','./academy.js'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 const own=url.origin===self.location.origin;
 const wikimediaImage=/^(commons|upload)\.wikimedia\.org$/.test(url.hostname)&&req.destination==='image';
 if(!own&&!wikimediaImage)return;
 event.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(res=>{
  if(res&&(res.ok||(wikimediaImage&&res.type==='opaque'))){const copy=res.clone();caches.open(CACHE).then(cache=>cache.put(req,copy))}
  return res;
 }).catch(()=>own?caches.match('./index.html'):Response.error())));
});