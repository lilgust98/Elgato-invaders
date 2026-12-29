const CACHE='el-gato-space-invaders-v1';
const CORE=['./','./index.html','./game.js','./config.js','./manifest.json','./icons/icon-192.png','./icons/icon-512.png'];
const EXTRA=[
 './assets/images/game-over.jpg','./assets/audio/game-over.mp3',
 './assets/music/track1.mp3','./assets/music/track2.mp3','./assets/music/track3.mp3','./assets/music/track4.mp3','./assets/music/track5.mp3'
];
self.addEventListener('install',event=>event.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(CORE);await Promise.all(EXTRA.map(async u=>{try{const r=await fetch(u);if(r.ok)await c.put(u,r)}catch(e){}}));await self.skipWaiting()})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const k of await caches.keys())if(k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',event=>{if(event.request.method!=='GET')return;event.respondWith((async()=>{const cached=await caches.match(event.request);if(cached)return cached;try{const response=await fetch(event.request);if(response.ok&&new URL(event.request.url).origin===self.location.origin){const c=await caches.open(CACHE);c.put(event.request,response.clone())}return response}catch(e){return cached||new Response('Recurso indisponível offline',{status:503})}})())});