const $=id=>document.getElementById(id), v=document.querySelector('video')
// Coude, poignet de chaque côté, inclinaison de la tête
const arms=[
['En douceur',18,66,34,81,73,30,58,18,12,'Effleure tes cheveux et relâche l’autre épaule.'],
['Soleil',14,25,40,16,74,63,71,87,-9,'Protège tes yeux du soleil avec la main.'],
['La danse',21,22,32,5,85,33,63,12,16,'Lève les deux bras et incline la tête.'],
['Assurance',17,63,34,73,85,64,67,73,-6,'Pose les mains sur les hanches, coudes ouverts.'],
['Le col',22,69,44,43,78,66,55,43,8,'Ramène les doigts vers le col.'],
['L’envol',8,54,-8,36,90,31,104,11,-14,'Étire tes bras en diagonale.'],
['Pensive',26,63,42,30,76,62,32,65,-12,'Soutiens le coude et rapproche la main du menton.'],
['Au repos',23,68,22,94,77,68,80,94,5,'Laisse tomber les bras et décale une hanche.'],
['La nuque',12,32,39,26,89,29,60,24,-6,'Les mains derrière la nuque, ouvre les épaules.'],
['Le bijou',24,64,40,45,75,63,54,76,15,'Effleure ta clavicule et regarde de côté.'],
['La vague',20,29,43,5,78,60,65,78,-15,'Dessine une courbe au-dessus de ta tête.'],
['Le cadre',18,43,36,21,80,43,64,24,4,'Encadre ton visage du bout des doigts.']]
const legs=[[39,126,56,170,59,126,42,170],[30,126,15,168,61,126,64,170],[24,120,6,168,75,125,94,168],[42,126,42,170,80,119,55,145],[22,92,17,137,68,96,81,139],[45,95,72,139,72,94,48,140],[20,121,3,169,66,124,94,166],[35,122,16,145,67,125,69,170]]
const poses=arms.map((a,i)=>[i,[0,1,3,2,4,6,5,7,0,4,1,5][i]])
const colors=['#ffc8b8','#d7d9f6','#e1e6ce','#f4ddab','#ebc8d7','#bddedb']
let likes=JSON.parse(localStorage.museLikes||'[]'),only=false,items=[],index=0
function art(i,live=false){
 const [a,l]=poses[i], [,x,y,u,w,j,k,m,n,r]=arms[a], [A,B,C,D,E,F,G,H]=legs[l]
 const h=[l===4||l===5?158:190,117,91,57][$('plan').selectedIndex]
 const ink=live?'white':'#432632', bg=live?'transparent':colors[i%6]
 const line=(points,width)=>'<polyline points="'+points+'" fill="none" stroke="currentColor" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round"/>'
 function limb(x,y,a,b,c,d,t){
 return line([x,y,a,b],t)+line([a,b,c,d],t*.72)+line([c,d,c+(c-a)*.22,d+(d-b)*.22],t*.6)}
 return '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="'+(50-h*.4)+' -3 '+h*.8+' '+h+'" style="background:'+bg+';color:'+ink+'" fill="currentColor">'+
 limb(40,84,A,B,C,D,17)+limb(60,84,E,F,G,H,17)+line([C,D,C-7,D+4],7)+line([G,H,G+7,H+4],7)+
 '<path d="M44 26Q47 37 32 37Q22 38 31 51C45 72 25 75 32 92Q50 100 68 92C75 76 56 70 69 51Q78 38 68 37Q53 37 56 26Z"/><g transform="rotate('+r+' 50 26)"><ellipse cx="50" cy="18" rx="12" ry="15"/><circle cx="59" cy="8" r="6"/></g>'+
 limb(31,42,x,y,u,w,9)+limb(69,42,j,k,m,n,9)+'</svg>'
}
function render(){
 items=[];$('list').innerHTML=''
 poses.forEach(([a,l],i)=>{
 const t=l>=6?3:l>=4?2:1
 if(($('kind').selectedIndex&&$('kind').selectedIndex!==t)||(only&&!likes.includes(i)))return
 items.push(i)
 const card=document.createElement('article')
 card.innerHTML='<button>'+art(i)+'<b>'+arms[a][0]+'</b><small>'+$('kind').options[t].text+'</small></button><button class="heart" aria-label="Favori">'+(likes.includes(i)?'♥':'♡')+'</button>'
 card.firstChild.onclick=()=>{index=items.indexOf(i);$('studio').hidden=false;$('home').inert=true;show();camera()}
 card.lastChild.onclick=()=>{likes=likes.includes(i)?likes.filter(x=>x!==i):likes.concat(i);localStorage.museLikes=JSON.stringify(likes);render()}
 $('list').append(card)
 })
 $('count').textContent=items.length?items.length+' pose'+(items.length>1?'s':''):'Aucune pose · Modifie les filtres'
}
$('fav').onclick=()=>{$('fav').classList.toggle('active',only=!only);render()}
$('plan').onchange=$('kind').onchange=render;render()
let dx=0,dy=0,sign=1,start,front=false,stream,request=0,delay=0,clock,file
function move(){
 $('guide').style.transform='translate('+dx+'px,'+dy+'px) scale('+sign*$('size').value/100+','+$('size').value/100+')'
 $('guide').style.opacity=$('opacity').value/100
}
function reset(){dx=dy=0;sign=1;$('size').value=100;move()}
function show(){
 const i=items[index],a=arms[i],h=$('plan').selectedIndex
 $('namePose').textContent=a[0];$('tip').textContent=a[10]
 $('guide').innerHTML=art(i,true);reset()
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
$('back').onclick=()=>{stop();clearPhoto();$('studio').hidden=true;$('home').inert=false}
document.onvisibilitychange=()=>{if(document.hidden)stop();else if(!$('studio').hidden&&$('photo').hidden)camera()}
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
