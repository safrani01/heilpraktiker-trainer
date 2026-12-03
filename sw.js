const CACHE='hp-lernademie-v39';
const CORE=['./','./index.html','./manifest.webmanifest','./icon.svg','./academy.js','./enhancements.js'];

self.addEventListener('install',event=>{
  event.waitUntil(
    caches.open(CACHE)
      .then(cache=>cache.addAll(CORE))
      .then(()=>self.skipWaiting())
  );
});

self.addEventListener('activate',event=>{
  event.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(keys.filter(key=>key.startsWith('hp-lernademie-')&&key!==CACHE).map(key=>caches.delete(key))))
      .then(()=>self.clients.claim())
  );
});

self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  const own=url.origin===self.location.origin;
  const wikimediaImage=/^(commons|upload)\.wikimedia\.org$/.test(url.hostname)&&req.destination==='image';
  if(!own&&!wikimediaImage)return;

  const navigation=req.mode==='navigate';
  const refreshFirst=navigation || (own&&/\.(?:html|js|css)$/.test(url.pathname));
  if(refreshFirst){
    event.respondWith(
      fetch(req,{cache:'no-store'}).then(response=>{
        if(response&&response.ok){
          const copy=response.clone();
          caches.open(CACHE).then(cache=>cache.put(req,copy));
        }
        return response;
      }).catch(()=>caches.match(req).then(hit=>hit||(navigation?caches.match('./index.html'):Response.error())))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(hit=>hit||fetch(req).then(response=>{
      if(response&&(response.ok||(wikimediaImage&&response.type==='opaque'))){
        const copy=response.clone();
        caches.open(CACHE).then(cache=>cache.put(req,copy));
      }
      return response;
    }).catch(()=>own?caches.match('./index.html'):Response.error()))
  );
});
