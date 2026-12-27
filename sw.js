const CACHE='gymcards-v3.0.58.1';
const ASSETS=['./','./index.html','./storage.js?v=3.0.58.1','./app.js?v=3.0.58.1','./i18n.js?v=3.0.58.1','./anleitung.js?v=3.0.58.1','./manifest.webmanifest','./icon-192.png?v=1.9','./icon-512.png?v=1.9','./apple-touch-icon-v18.png','./gymcards-home-192.png','./gymcards-home-512.png','./apple-touch-icon-gymcards.png','./muscle-icon.png?v=1.8','./icon-pink.png'];
self.addEventListener('install',e=>{e.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})));await self.skipWaiting();})());});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{await Promise.all((await caches.keys()).filter(k=>k.startsWith('gymcards-')&&k!==CACHE).map(k=>caches.delete(k)));await self.clients.claim();})());});
self.addEventListener('fetch',e=>{
  const req=e.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    // Keep HTML and its versioned script together, even during a deployment.
    if(req.mode==='navigate'){
      return (await cache.match('./index.html')) || fetch(req,{cache:'no-cache'});
    }
    const hit=await cache.match(req);if(hit)return hit;
    const response=await fetch(req);if(response.ok)await cache.put(req,response.clone());return response;
  })());
});
