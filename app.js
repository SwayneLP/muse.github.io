const $=id=>document.getElementById(id), v=document.querySelector('video')
// L’indice de chaque pose reste son identifiant dans museLikes.
// Cadrages [gauche, haut, largeur] sur une photo ramenée à 300 unités de large.
// L’ordre correspond aux menus de posture et de cadrage dans index.html.
const poses=[
 {name:'En douceur',kind:1,tip:'Croise les chevilles et effleure ton bonnet du bout des doigts.',
  crops:[[0,62,300],[62,66,188],[83,71,144],[104,75,97]]},
 {name:'L’écharpe',kind:1,tip:'Adosse-toi au mur, croise les pieds et remonte les mains vers ton col.',
  crops:[[0,0,300],[40,36,164],[60,42,128],[76,46,99]]},
 {name:'La danse',kind:1,tip:'En équilibre sur un pied, ouvre le genou et tends un bras sur le côté.',
  crops:[[0,14,300],[85,6,205],[112,9,151],[137,11,106]]},
 {name:'Assurance',kind:1,tip:'Écarte les pieds, garde les bras le long du corps et regarde l’objectif.',
  crops:[[-14,40,328],[40,29,212],[64,35,162],[94,41,98]]},
 {name:'Les marches',kind:2,tip:'Décale les pieds de deux marches et laisse une main tomber entre tes genoux.',
  crops:[[0,56,300],[52,70,182],[62,78,157],[85,84,108]]},
 {name:'L’envol',kind:3,tip:'Écarte les pieds, ouvre les bras et tourne le visage vers la main tendue.',
  crops:[[9,89,282],[62,91,195],[92,103,149],[134,108,112]]},
 {name:'En avant',kind:2,tip:'Assieds-toi de biais, penche-toi vers l’objectif et pose les mains sur tes genoux.',
  crops:[[0,75,300],[29,84,207],[55,88,159],[87,91,111]]},
 {name:'En balade',kind:3,tip:'Marche vers l’objectif en croisant légèrement les pas, les bras souples.',
  crops:[[10,24,280],[65,31,177],[87,35,135],[110,42,92]]},
 {name:'La nuque',kind:1,tip:'Croise une jambe devant l’autre et ouvre les coudes, mains derrière la tête.',
  crops:[[0,72,300],[72,83,164],[86,88,137],[102,94,105]]},
 {name:'En terrasse',kind:2,tip:'Pose un coude sur le genou relevé et incline doucement la tête.',
  crops:[[8,106,267],[63,122,169],[81,126,138],[108,133,103]]},
 {name:'La veste',kind:1,tip:'Porte ta veste sur une épaule et plie un genou vers l’intérieur.',
  crops:[[0,42,300],[54,25,196],[70,28,154],[92,32,104]]},
 {name:'Pensive',kind:2,tip:'Croise les jambes et appuie ta tempe sur la main, coude sur l’accoudoir.',
  crops:[[0,64,300],[0,48,222],[0,54,170],[7,59,132]]}
]
const originals=new Map(poses.entries())
const personal=new Map()
let pins=JSON.parse(localStorage.museBoard||'null')||[initialPin]
let collection,boardOnly=false
let likes=JSON.parse(localStorage.museLikes||'[]'),only=false,items=[],index=0
function reference(i,live=false){
 const pose=collection.get(i)
 const [x,y,width]=pose.crops[$('plan').selectedIndex]
 const img=document.createElement('img')
 img.src=pose.src||'poses/'+i+'.webp'
 img.alt=live?'':pose.tip
 img.draggable=false
 img.style.width=30000/width+'%'
 img.style.left=-100*x/width+'%'
 img.style.top=-80*y/width+'%'
 if(live&&!pose.src)img.style.maskImage='url("poses/'+i+'-masque.webp")'
 return img
}
function render(){
 // Garder la navigation du studio stable pendant une synchronisation.
 if(!$('studio').hidden)return
 collection=new Map([...personal,...pins.map(p=>[p.id,p]),...originals])
 items=[];$('list').replaceChildren()
 collection.forEach(({name,kind:t,crops},i)=>{
 const isPin=typeof i==='string'&&!personal.has(i)
 if(boardOnly&&!isPin)return
 if(($('kind').selectedIndex&&$('kind').selectedIndex!==t)||(only&&!likes.includes(i)))return
 items.push(i)
 const card=document.createElement('article')
 card.innerHTML='<button><span class="crop"></span><b></b><small></small></button><button class="heart" aria-label="Favori"></button>'
 card.querySelector('b').textContent=name
 card.querySelector('small').textContent=(personal.has(i)?'Mes photos · ':'')+(t?$('kind').options[t].text:'Non classée')
 const heart=card.querySelector('.heart')
 heart.textContent=likes.includes(i)?'♥':'♡'
 const crop=card.querySelector('.crop'),photo=reference(i)
 if(crops[$('plan').selectedIndex][2]>300){
  const backdrop=photo.cloneNode()
  backdrop.alt=''
  backdrop.className='backdrop'
  crop.append(backdrop)
 }
 crop.append(photo)
 card.firstChild.onclick=()=>{index=items.indexOf(i);$('studio').hidden=false;$('home').inert=true;show();camera()}
 heart.onclick=()=>{likes=likes.includes(i)?likes.filter(x=>x!==i):likes.concat(i);localStorage.museLikes=JSON.stringify(likes);render()}
 if(personal.has(i)){
  const remove=document.createElement('button')
  remove.className='remove'
  remove.textContent='Supprimer'
  remove.onclick=()=>removePhoto(i)
  card.append(remove)
 }else if(isPin){
  const link=document.createElement('a')
  link.textContent='Pinterest ↗'
  link.href='https://www.pinterest.com/pin/'+i+'/'
  link.target='_blank'
  link.rel='noopener noreferrer'
  card.append(link)
 }
 $('list').append(card)
 })
 $('count').textContent=items.length?items.length+' pose'+(items.length>1?'s':''):'Aucune pose · Modifie les filtres'
}
function remember({blob,...pose}){
 personal.set(pose.id,{...pose,src:URL.createObjectURL(blob)})
}
async function removePhoto(id){
 if(!confirm('Supprimer cette photo de Muse sur cet appareil ?'))return
 try{
  await photosTransaction('readwrite',store=>store.delete(id))
  URL.revokeObjectURL(personal.get(id).src)
  personal.delete(id)
  likes=likes.filter(key=>key!==id)
  render()
  localStorage.museLikes=JSON.stringify(likes)
 }catch{$('status').textContent='Impossible de mettre à jour le stockage local.'}
}
async function refreshBoard(){
 $('sync').disabled=true
 try{
  const fresh=await fetchPins()
  localStorage.museBoard=JSON.stringify(fresh)
  pins=fresh
  $('status').textContent='Pinterest · '+pins.length+' épingle'+(pins.length===1?'':'s')
  render()
 }catch{$('status').textContent='Pinterest indisponible · Dernière sélection conservée.'}
 finally{$('sync').disabled=false}
}
$('sync').onclick=refreshBoard
$('pins').onclick=()=>{
 $('pins').classList.toggle('active',boardOnly=!boardOnly)
 $('kind').selectedIndex=0
 render()
}
for(const option of [...$('kind').options].slice(1))$('posture').append(option.cloneNode(true))
$('add').onclick=()=>{
 $('posture').selectedIndex=Math.max(0,$('kind').selectedIndex-1)
 $('error').textContent=''
 $('importer').showModal()
}
$('cancel').onclick=()=>$('importer').close()
$('importer').oncancel=e=>{if($('submit').disabled)e.preventDefault()}
$('upload').onsubmit=async e=>{
 e.preventDefault()
 const files=Array.from($('files').files),kind=$('posture').selectedIndex+1
 $('submit').disabled=$('cancel').disabled=true
 $('error').textContent='Import en cours…'
 try{
  const batch=[]
  for(const file of files)batch.push(await preparePhoto(file,kind))
  await photosTransaction('readwrite',store=>{for(const photo of batch)store.add(photo)})
  batch.forEach(remember)
  only=boardOnly=false
  $('fav').classList.remove('active')
  $('pins').classList.remove('active')
  $('kind').selectedIndex=$('plan').selectedIndex=0
  $('upload').reset()
  $('importer').close()
  render()
 }catch{$('error').textContent='Import impossible. Vérifie le format des photos et l’espace disponible.'}
 finally{$('submit').disabled=$('cancel').disabled=false}
}
photosTransaction('readonly',store=>store.getAll()).then(rows=>{
 rows.forEach(remember)
 render()
}).catch(()=>{$('status').textContent='Photos personnelles indisponibles sur cet appareil.'})
refreshBoard()
$('fav').onclick=()=>{$('fav').classList.toggle('active',only=!only);render()}
$('plan').onchange=$('kind').onchange=render;render()
let dx=0,dy=0,sign=1,start,front=false,stream,request=0,delay=0,clock,file
function move(){
 $('guide').style.transform='translate('+dx+'px,'+dy+'px) scale('+sign*$('size').value/100+','+$('size').value/100+')'
 $('guide').style.opacity=$('opacity').value/100
}
function reset(){dx=dy=0;sign=1;$('size').value=100;move()}
function show(){
 const i=items[index]
 $('namePose').textContent=collection.get(i).name
 $('tip').textContent=collection.get(i).tip
 $('guide').replaceChildren(reference(i,true))
 reset()
}
$('prev').onclick=()=>{index=(index+items.length-1)%items.length;show()}
$('next').onclick=()=>{index=(index+1)%items.length;show()}
$('size').oninput=$('opacity').oninput=move
$('mirror').onclick=()=>{sign*=-1;move()}
$('reset').onclick=reset
$('lines').onclick=()=>{$('grid').hidden=!$('grid').hidden}
$('frame').onpointerdown=e=>{if(!$('photo').hidden)return;start=[e.clientX-dx,e.clientY-dy];$('frame').setPointerCapture(e.pointerId)}
$('frame').onpointermove=e=>{if(start){dx=e.clientX-start[0];dy=e.clientY-start[1];move()}}
$('frame').onlostpointercapture=()=>start=null
function stop(){
 request++;clearInterval(clock);$('tick').textContent='';$('snap').disabled=true
 stream?.getTracks().forEach(t=>t.stop());v.srcObject=null
}
async function camera(){
 stop();const id=request;$('msg').textContent='Ouverture de la caméra…'
 try{
 const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:front?'user':'environment',width:{ideal:1920},height:{ideal:1920}},audio:false})
 if(id!==request)return s.getTracks().forEach(t=>t.stop())
 stream=s;v.srcObject=s;v.style.transform=front?'scaleX(-1)':'none';await v.play()
 if(id===request){$('msg').textContent='';$('snap').disabled=false}
 }catch(e){if(id===request)$('msg').textContent='Caméra indisponible. Ouvre le site en HTTPS, autorise la caméra puis touche ici pour réessayer.'}
}
$('msg').onclick=camera
$('flip').onclick=()=>{front=!front;camera()}
$('timer').onclick=()=>{$('timer').textContent=(delay=delay===0?3:delay===3?10:0)+' s'}
$('snap').onclick=()=>{
 $('snap').disabled=true
 let t=delay
 if(!t)return shoot()
 $('tick').textContent=t
 clock=setInterval(()=>{if(--t)$('tick').textContent=t;else{clearInterval(clock);$('tick').textContent='';shoot()}},1000)
}
function shoot(){
 const W=v.videoWidth,H=v.videoHeight,c=document.createElement('canvas'),id=request
 if(!W||!H)return camera()
 c.width=Math.floor(Math.min(W,H*.8)/4)*4;c.height=c.width*1.25
 const ctx=c.getContext('2d')
 if(front){ctx.translate(c.width,0);ctx.scale(-1,1)}
 ctx.drawImage(v,(c.width-W)/2,(c.height-H)/2)
 c.toBlob(blob=>{
 if(id!==request)return
 if(!blob){$('snap').disabled=false;return}
 file=new File([blob],'Muse.jpg',{type:'image/jpeg'})
 $('photo').src=$('download').href=URL.createObjectURL(blob)
 $('photo').hidden=$('result').hidden=false;$('controls').hidden=$('flip').hidden=true
 $('save').hidden=!navigator.canShare?.({files:[file]});stop()
 },'image/jpeg',.96)
}
$('save').onclick=async()=>{try{await navigator.share({files:[file]})}catch(e){if(e.name!=='AbortError')$('download').click()}}
function clearPhoto(){URL.revokeObjectURL($('photo').src);$('photo').removeAttribute('src');$('photo').hidden=$('result').hidden=true;$('controls').hidden=$('flip').hidden=false}
$('again').onclick=()=>{clearPhoto();camera()}
$('back').onclick=()=>{stop();clearPhoto();$('studio').hidden=true;$('home').inert=false;render()}
document.onvisibilitychange=()=>{if(document.hidden)stop();else if(!$('studio').hidden&&$('photo').hidden)camera()}
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
