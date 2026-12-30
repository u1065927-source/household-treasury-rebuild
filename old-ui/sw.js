/* Household Treasury Current UI service worker v4.15.10 — auto-update, no stale shell */
const CACHE='treasury-current-ui-v4.15.10';
const SHELL=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data&&e.data.type==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin!==self.location.origin)return; /* never cache Neon/auth/API */
  const isShell=req.mode==='navigate'||/\/(index\.html)?$/.test(url.pathname)||url.pathname.endsWith('/manifest.json');
  if(isShell){
    /* Network-first: a published version shows on next open; cache is offline fallback only. */
    e.respondWith(fetch(req,{cache:'no-store'}).then(res=>{
      if(res&&res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req.mode==='navigate'?'./index.html':req,copy))}
      return res;
    }).catch(()=>caches.open(CACHE).then(c=>c.match(req.mode==='navigate'?'./index.html':req,{ignoreSearch:true}))));
    return;
  }
  e.respondWith(caches.open(CACHE).then(async cache=>{
    const cached=await cache.match(req);
    const network=fetch(req).then(res=>{if(res&&res.ok)cache.put(req,res.clone());return res}).catch(()=>cached);
    return cached||network;
  }));
});
