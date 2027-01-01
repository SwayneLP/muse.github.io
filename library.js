// Les identifiants Pinterest restent des chaînes pour conserver tous les chiffres.
const boardFeed='https://widgets.pinterest.com/v3/pidgets/boards/rebouillatlolita/muse/pins/'
const initialPin={
 id:'726768458668268638',src:'poses/plongee.webp',kind:2,name:'En plongée',
 tip:'Assieds-toi, croise les jambes et regarde vers l’objectif placé au-dessus de toi.',
 crops:[[-10,0,320],[30,90,245],[67,145,185],[132,180,146]]
}
function photoCrops(width,height){
 const h=300*height/width
 const full=Math.max(300,h*.8)
 const base=300
 return [full,base*.78,base*.58,base*.38]
  .map((w,i)=>[(300-w)/2,(h-w*1.25)*(h<w*1.25 ? .5 : .15),w])
}
function boardPose(pin){
 if(typeof pin.id!=='string'||!/^\d+$/.test(pin.id))return null
 if(pin.id===initialPin.id)return initialPin
 const image=pin.images?.['564x']||pin.images?.['236x']
 if(!image?.width||!image.height||!image.url.startsWith('https://i.pinimg.com/'))return null
 return {id:pin.id,src:image.url,kind:0,name:pin.description?.trim().slice(0,40)||'Inspiration',
  tip:'Ajuste la taille et la position du guide.',crops:photoCrops(image.width,image.height)}
}
async function fetchPins(){
 const response=await fetch(boardFeed,{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(15000)})
 if(!response.ok)throw Error()
 const {data,status}=await response.json()
 if(status!=='success'||String(data.board.id)!=='726768527307758583'||!Array.isArray(data.pins))throw Error()
 const pins=data.pins.map(boardPose).filter(Boolean)
 if(data.pins.length&&!pins.length)throw Error()
 return pins
}

let database
function photosDB(){
 if(!database)database=new Promise((resolve,reject)=>{
  const open=indexedDB.open('muse-photos',1)
  open.onupgradeneeded=()=>open.result.createObjectStore('photos',{keyPath:'id'})
  open.onsuccess=()=>resolve(open.result)
  open.onerror=()=>reject(open.error)
 })
 return database
}
async function photosTransaction(mode,action){
 const db=await photosDB()
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('photos',mode)
  tx.onabort=()=>reject(tx.error)
  tx.oncomplete=()=>resolve(request?.result)
  const request=action(tx.objectStore('photos'))
 })
}
async function preparePhoto(file,kind){
 const img=new Image()
 img.src=URL.createObjectURL(file)
 try{
  await img.decode()
  const canvas=document.createElement('canvas')
  const scale=Math.min(1,1800/Math.max(img.naturalWidth,img.naturalHeight))
  canvas.width=Math.max(1,Math.round(img.naturalWidth*scale))
  canvas.height=Math.max(1,Math.round(img.naturalHeight*scale))
  canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',.88))
  if(!blob)throw Error()
  return {id:'local-'+crypto.randomUUID(),blob,kind,crops:photoCrops(canvas.width,canvas.height),
   name:file.name.replace(/\.[^.]+$/,'').slice(0,36)||'Ma photo',tip:'Déplace le guide pour aligner ta pose.'}
 }finally{URL.revokeObjectURL(img.src)}
}
