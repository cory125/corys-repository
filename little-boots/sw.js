// Network first, so updates arrive; falls back to the saved copy offline.
const C='little-boots-7';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','trails.js','routes.js','weather.js','alerts.js','legal.js','leaflet.js','leaflet.css','images/layers.png','images/layers-2x.png','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'])))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!='GET')return;
 const own=new URL(e.request.url).origin==location.origin;
 e.respondWith((own?fetch(e.request.url,{cache:'no-cache'}):fetch(e.request)).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r}).catch(()=>caches.match(e.request).then(r=>r||(e.request.mode=='navigate'?caches.match('./'):Response.error()))))});
