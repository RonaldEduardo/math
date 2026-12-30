const CACHE="caderno-v2";
const FILES=["./","./index.html","./style.css","./app.js","./questions.js","./manifest.webmanifest","./icon-192.png","./icon-512.png","./assets/graficos-leitura.svg"];
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES.map(file=>new Request(new URL(file,self.registration.scope),{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith("caderno-")&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",event=>{if(event.request.method!=="GET"||!event.request.url.startsWith(self.registration.scope))return;event.respondWith(caches.open(CACHE).then(async cache=>await cache.match(event.request)||fetch(event.request).catch(()=>event.request.mode==="navigate"?cache.match("./index.html"):Response.error())))});
