const CACHE = "el-gato-invaders-v2";
const CORE = ["./","./index.html","./config.js","./game.js","./manifest.json","./icons/icon-192.png","./icons/icon-512.png"];
const MEDIA = [
 "./assets/images/player.png","./assets/images/enemy1.png","./assets/images/enemy2.png",
 "./assets/images/enemy3.png","./assets/images/enemy4.png","./assets/images/shot.png",
 "./assets/images/enemyshot.png","./assets/images/gameover.jpg",
 "./assets/audio/game-over.mp3",
 "./assets/music/track1.mp3","./assets/music/track2.mp3","./assets/music/track3.mp3",
 "./assets/music/track4.mp3","./assets/music/track5.mp3"
];
self.addEventListener("install",e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE); await c.addAll(CORE);
 await Promise.all(MEDIA.map(async u=>{try{const r=await fetch(u);if(r.ok)await c.put(u,r);}catch(_){}}));
 await self.skipWaiting();
})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k!==CACHE)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener("fetch",e=>{
 if(e.request.method!=="GET")return;
 e.respondWith((async()=>{
  const cached=await caches.match(e.request);if(cached)return cached;
  try{const r=await fetch(e.request);if(r.ok&&new URL(e.request.url).origin===self.location.origin){const c=await caches.open(CACHE);c.put(e.request,r.clone());}return r;}
  catch(_){return cached||new Response("Recurso indisponível offline",{status:503});}
 })());
});