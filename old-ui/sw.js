/* Household Treasury Current UI service worker v4.9.5 */
const CACHE='treasury-current-ui-v4.9.5';
const SHELL=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data&&e.data.type==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin!==self.location.origin)return; /* never cache Neon/auth/API */
  e.respondWith(caches.open(CACHE).then(async cache=>{
    const cached=await cache.match(req,{ignoreSearch:req.mode==='navigate'});
    const network=fetch(req).then(res=>{
      if(res&&res.ok)cache.put(req.mode==='navigate'?'./index.html':req,res.clone());
      return res;
    }).catch(()=>cached);
    return cached||network; /* cache-first shell, network updates in background */
  }));
});
