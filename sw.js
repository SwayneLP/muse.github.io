const key='muse-v3'
const photos=Array.from({length:12},(_,i)=>['poses/'+i+'.webp','poses/'+i+'-masque.webp']).flat()
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll([
 './','index.html','app.js','library.js','app.webmanifest','192.png','512.png','poses/plongee.webp',...photos
])))
self.onactivate=e=>e.waitUntil(Promise.all([
 caches.delete('muse-v1'),caches.delete('muse-v2'),self.clients.claim()
]))
self.onfetch=e=>{
 const request=e.request,url=new URL(request.url)
 if(request.method!=='GET')return
 if(url.origin==='https://i.pinimg.com'&&request.destination==='image'){
  e.respondWith((async()=>{
   const cache=await caches.open('muse-pin-images')
   const saved=await cache.match(request)
   if(saved)return saved
   const response=await fetch(request)
   if(response.ok||response.type==='opaque'){
    try{await cache.put(request,response.clone())}catch{}
   }
   return response
  })())
 }else if(url.origin===self.location.origin){
  e.respondWith(caches.open(key).then(async c=>await c.match(request)||fetch(request)))
 }
}
