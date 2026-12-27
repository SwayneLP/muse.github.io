const key='muse-v2'
const photos=Array.from({length:12},(_,i)=>['poses/'+i+'.webp','poses/'+i+'-masque.webp']).flat()
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll([
 './','index.html','app.js','app.webmanifest','192.png','512.png',...photos
])))
self.onactivate=e=>e.waitUntil(caches.delete('muse-v1'))
self.onfetch=e=>e.respondWith(caches.open(key).then(async c=>await c.match(e.request)||fetch(e.request)))
