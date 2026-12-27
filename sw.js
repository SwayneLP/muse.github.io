const key='muse-v1'
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./','index.html','app.js','app.webmanifest','192.png','512.png'])))
self.onfetch=e=>e.respondWith(caches.open(key).then(async c=>await c.match(e.request)||fetch(e.request)))
