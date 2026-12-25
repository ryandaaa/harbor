import {Mixer} from './sound.js'
const audio=new Mixer()
audio.preload()
const sound=(name,x)=>name==='stopWarning'?audio.stop('zombie_tnt_warning'):audio.play(name,x)
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {arms,pose} from './slam.js'
import {Game,BLAST_RADIUS,STRIKE_RADIUS} from './game.js'
function renderer(){try{return new T.WebGLRenderer({antialias:true,alpha:true})}catch(e){document.querySelector('main').innerHTML='<div id=menu><small>BREAKWATER</small><h1>WebGL 2 tidak aktif</h1><p>Coba buka di browser lain.</p><button onclick="location.reload()">Coba lagi</button></div>';throw e}}
const $=s=>document.querySelector(s), root=$('main'),menu=$('#menu'),g=new Game(sound),scene=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.2,85)
let r
const sun=new T.DirectionalLight(0xfff0d8,2.25),sky=new T.HemisphereLight(0xfffaff,0x99b3da,1.98)
sun.position.set(-6,10,-4);scene.add(sun,sky)
const mat=c=>new T.MeshStandardMaterial({color:c}),box=new T.BoxGeometry()
function mesh(geo,m,x,y,z,parent=scene){let a=new T.Mesh(geo,m);a.position.set(x,y,z);parent.add(a);return a}
function block(x,y,z,w,h,d,c,parent){let m=mesh(box,typeof c==='object'?c:mat(c),x,y,z,parent);m.scale.set(w,h,d);return m}
function tex(w,h,f){let c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
let asphalt=tex(512,512,c=>{c.fillStyle='#716f74';c.fillRect(0,0,512,512);for(let i=0;i<48000;i++){c.fillStyle=Math.random()<.5?'#ffffff12':'#00000018';c.fillRect(Math.random()*512,Math.random()*512,2,2)}for(let x of [12,495,168,338]){c.fillStyle=x===12||x===495?'#ffbd45':'#eae6da';c.fillRect(x,0,5,x===12||x===495?512:155)}})
asphalt.wrapT=T.RepeatWrapping;asphalt.repeat.y=10
block(0,-.26,-30,10,.5,90,new T.MeshStandardMaterial({map:asphalt}))
block(0,-2,-30,200,.1,150,0x079cac)
scene.background=new T.Color(0xabcbd9);scene.fog=new T.Fog(0xaccaDA,24,47)
const dock=new T.Group();scene.add(dock)
for(let s of [-1,1]){
block(5.19*s,.27,-30,.38,.56,90,0xb7b5b1)
block(s*11,-1.25,-30,5,.65,100,0xaba194)
for(let j=-10;j<3;j++){
let z=j*6
block(5.18*s,.48,z,.45,1,.52,0x777681,dock);block(5.18*s,.83,z,.46,.17,.54,0xffaa22,dock)
for(let k=0;k<2;k++)block(s*(9.7+k*2.2),.1,z,2,2.2,5.7,[0xcc5328,0x2b6491,0xf0a029,0x367975][(j+12+k)%4],dock)
if(j%4===0){
for(let a of [-1,1])block(s*8,.8,z+a*1.8,.48,7,.5,0xe06923,dock).rotation.x=-a*.22
block(s*8,4,z,.7,.7,9,0xe57221,dock)
block(s*8,2,z+4,.07,4,.07,0x152337,dock)
block(s*8,.6,z+4,1.4,1,1.2,0xffb124,dock)
}
}}
const gate=new T.Group();scene.add(gate)
for(let x of [-4.83,0,4.83]){
block(x,1.12,0,.32,2.4,.45,0x343e50,gate);block(x,2.28,0,.38,.32,.5,0xd5dfeb,gate);block(x,.22,0,.53,.44,.6,0xffad15,gate)
}
const panels=[-1,1].map(s=>mesh(new T.PlaneGeometry(4.6,2.1),new T.MeshBasicMaterial({transparent:true,depthWrite:false}),s*2.42,1.19,0,gate))
function label(p,opt,left){
const str=opt.label,key=str+opt.title;if(p.name===key)return;p.name=key;p.material.map?.dispose()
p.material.map=tex(512,240,c=>{let col=left?'#14eac8':'#ffbf16';let a=c.createLinearGradient(0,0,0,240);a.addColorStop(0,col+'ec');a.addColorStop(.55,left?'#006c89dc':'#ed5104db');a.addColorStop(1,col+'ef');c.fillStyle=a;c.fillRect(0,0,512,240);c.shadowColor=col;c.shadowBlur=23;c.strokeStyle=col;c.lineWidth=9;c.strokeRect(3,3,506,234);c.textAlign='center';c.fillStyle='white';c.shadowColor='#172440';c.shadowBlur=10;c.font='italic 1000 144px Arial';c.fillText(str,256,150,468);c.fillStyle='#091b32';c.fillRect(4,165,504,71);c.fillStyle='white';c.font='italic 900 42px Arial';c.fillText(opt.title,256,208)})
p.material.needsUpdate=true}
let active=false,paused=false,drag=false,keys={},last=0,mode='',target=0
const batches={},dummy=new T.Object3D()
function batch(name,geo,m,n){let a=batches[name]=new T.InstancedMesh(geo,m,n);a.frustumCulled=false;scene.add(a);a.count=0}
function put(name,x,y,z,w,h=w,d=w,angle=0,tilt=0){
let a=batches[name];if(a.count>=a.instanceMatrix.count)return
dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,angle,tilt);dummy.updateMatrix();a.setMatrixAt(a.count++,dummy.matrix)}
function unit(name,x,y,z,size,phase=0){
let v=Math.sin(phase)
put(name,x,y+Math.abs(v)*.055,z,size,size,size,phase===0?0:Math.cos(phase)*.055,v*.042)
let f=size*(name==='Tank'?2.7:name==='Drone'?1.45:1)
put('shade',x+.18*f,.012,z+.12*f,f,.015,f*.69)}
const lane=block(3.75,.004,-18,2.5,.008,54,new T.MeshBasicMaterial({color:0xffae23,transparent:true,opacity:.16,depthWrite:false}))
block(2.5,.016,-18,.085,.01,54,0xffb924)
const chest=new T.Group();scene.add(chest)
block(0,.76,0,1.93,1.48,1.42,0xff9915,chest)
for(const side of [-1,1]){
 block(side*.76,.77,0,.19,1.55,1.48,0x26394a,chest)
 block(0,.78+side*.62,0,2,.13,1.5,0xfbd84e,chest)
}
block(0,.82,.78,.46,.53,.14,0x132642,chest)
block(0,.86,.86,.2,.14,.05,0xffefaf,chest)
const sign=new T.Sprite(new T.SpriteMaterial({depthTest:false,transparent:true}))
sign.position.set(-.17,2.36,0);sign.scale.set(2.85,1.49,1);sign.renderOrder=9;chest.add(sign)
const badge=tex(384,200,()=>{});sign.material.map=badge
function arsenal(c){
 chest.visible=!!c
 if(!c)return
 chest.position.set(3.72,0,c.z)
 if(sign.name===c.title+c.hp)return
 sign.name=c.title+c.hp
 const ctx=badge.image.getContext('2d')
 ctx.fillStyle='#081c35';ctx.fillRect(0,0,384,200)
 ctx.textAlign='center';ctx.font='900 54px Arial';ctx.fillStyle='#ffda39';ctx.fillText(c.title.toUpperCase(),192,61,358)
 ctx.fillStyle='#fff';ctx.font='900 94px Arial';ctx.fillText(Math.ceil(c.hp),192,155)
 ctx.fillStyle='#ffc229';ctx.fillRect(0,175,384*c.hp/c.max,25);badge.needsUpdate=true
}
const colors=[0x62ffc6,0xffdd29,0xff70e0,0xf26a16,0x74edff]
colors.forEach((color,i)=>batch('rank'+i,box,new T.MeshBasicMaterial({color}),200))
function resize(){let w=root.clientWidth,h=root.clientHeight;r.setPixelRatio(Math.min(devicePixelRatio,1.8));r.setSize(w,h,false);cam.aspect=w/h;cam.position.set(0,10,8);cam.rotation.x=-.677;cam.fov=2*Math.atan(.34/cam.aspect)*180/Math.PI;cam.updateProjectionMatrix()}
const dynamite=tex(256,160,c=>{
 c.fillStyle='#d92712';c.fillRect(0,0,256,160)
 c.fillStyle='#ff7143';for(let x=0;x<256;x+=43)c.fillRect(x,0,9,160)
 c.fillStyle='#fff0c0';c.fillRect(0,23,256,114)
 c.font='1000 103px Arial';c.fillStyle='#37131a';c.textAlign='center';c.fillText('TNT',128,117)
})
batch('tnt',new T.PlaneGeometry(1,.64),new T.MeshBasicMaterial({map:dynamite}),20)
batch('danger',box,new T.MeshBasicMaterial({color:0xff2615}),100)
const ring=new T.RingGeometry(.88,1,48)
ring.rotateX(-Math.PI/2)
batch('ring',ring,new T.MeshBasicMaterial({color:0xff3e14,transparent:true,opacity:.86,depthWrite:false}),12)
batch('zone',box,new T.MeshBasicMaterial({color:0xff270d,transparent:true,opacity:.34,depthWrite:false}),12)
let giant
function renderBoss(e){
 const {body,indices,base}=giant, a=e.slam.age
 const ease=v=>v*v*(3-2*v)
 const lift=ease(Math.min(1,a/.65))
 const strike=Math.max(0,Math.min(1,(a-.7)/.22))**2
 const recover=ease(Math.min(1,Math.max(0,(a-1.08)/.62)))
 const swing=lift*(1-recover),down=strike*(1-recover)
 pose(base,body.geometry.attributes.position,indices,-2.12*swing+2.58*down)
 body.visible=true
 body.position.set(e.x,.12*swing-.12*down,e.z+.95*down)
 body.rotation.set(0,Math.atan2(e.slam.x-e.x,4.75),0)
 body.scale.set(2.45,2.45+.18*swing-.67*down,2.45)
 put('shade',e.x,.014,body.position.z,2.65,.02,1.85)
 if(e.slam.resolved)return
 const x=e.slam.x
 put('zone',x,.035,-.25,STRIKE_RADIUS*2,.012,2)
 put('ring',x,.06,-.25,STRIKE_RADIUS,1,STRIKE_RADIUS)
 const f=Math.max(0,Math.min(1,(a-.92)/.45))
 if(f>0){
  const px=e.x+(x-e.x)*f,pz=e.z+1.45+3.3*f
  put('ring',px,.085,pz,.55+f*.7,1,.45)
  for(let j=-3;j<=3;j++)put(j%2?'spark':'flash',px+j*.28,.24+.24*Math.sin(a*31+j),pz,.19,.45,.19,0,j*.3)
 }
}
async function init(){
let file=await new GLTFLoader().loadAsync('models.glb')
let icons={}
for(let m of file.scene.children.slice()){
let geo=m.geometry;geo.applyMatrix4(m.matrix);let material=new T.MeshStandardMaterial({vertexColors:true,roughness:.68})
if(['Scout','Walker','Brute'].includes(m.name))material.onBeforeCompile=shader=>{
shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
float scaleX = max(.001,length(instanceMatrix[0].xyz));
float gait = instanceMatrix[0].y / (.042*scaleX);
float lift = instanceMatrix[2].x / (.055*scaleX);
float leg = (1.0-smoothstep(0.12,0.42,position.y))*sign(position.x);
transformed.z += gait*leg*.22;
transformed.y += max(0.,lift*leg*${m.name==="Scout"?"-1.0":"1.0"})*.135;`)}
batch(m.name,geo,material,160)
if(m.name==='Brute'){
 const body=new T.Mesh(geo.clone(),material.clone())
 body.visible=false;scene.add(body)
 giant={body,indices:arms(geo),base:geo.attributes.position}
}
if(m.name==='Walker'){
 const runner=geo.clone(), color=runner.getAttribute('color')
 for(let i=0;i<color.count;i++){
 const green=color.getY(i),red=color.getX(i)
 if(green>red&&green>color.getZ(i))color.setXYZ(i,Math.min(1,green*1.85),.018,.014)
 else if(color.getZ(i)>red)color.setXYZ(i,.12,.02,.035)
 }
 batch('Runner',runner,material,100)
}
let tmp=new T.Scene();tmp.add(sun.clone(),sky.clone(),new T.Mesh(geo,material.clone()));let c=new T.OrthographicCamera(-1.15,1.15,.82,-.82,.1,20)
let k=m.name==='Tank'?1.77:1;c.zoom=1/k;c.updateProjectionMatrix();let y=m.name==='Drone'?0:.75;c.position.set(3,y+2,-5);c.lookAt(0,y,0);r.setSize(160,114,false);r.render(tmp,c);icons[m.name]=r.domElement.toDataURL()
}
$('footer').innerHTML=['Scout','Tank','Drone'].map(n=>'<span><img src="'+icons[n]+'"><strong></strong></span>').join('')
batch('shade',new T.SphereGeometry(.5,12,5),new T.MeshBasicMaterial({color:0x101832,transparent:true,opacity:.36,depthWrite:false}),350)
batch('shot',box,new T.MeshBasicMaterial({color:0xffe171}),500)
batch('burst',box,new T.MeshBasicMaterial({color:0xc1fb4e}),380)
batch('flash',box,new T.MeshBasicMaterial({color:0xfff8be}),380)
batch('spark',box,new T.MeshBasicMaterial({color:0xffad16}),500)
resize();window.onresize=resize;$('#prompt').textContent='Geser untuk mulai'
requestAnimationFrame(frame)}
const meterPlane=new T.PlaneGeometry(1,1)
meterPlane.rotateX(-.677)
for(const [i,color] of [0x071427,0xff5d39,0xffcd32,0x83ef53,0xffffff].entries()){
 const mat=new T.MeshBasicMaterial({color,depthTest:false,depthWrite:false,transparent:true})
 batch('meter'+i,meterPlane,mat,110)
 batches['meter'+i].renderOrder=20+i
}
function enemyHP(e,size){
 if(e.lastHit==null||e.hp<=0)return
 const ratio=Math.max(0,Math.min(1,e.hp/e.max))
 const width=Math.min(1.37,.84+Math.abs(e.z)*.023)
 const y=size*1.52+.23+(e.warning?.7:0)
 const col=g.time-e.lastHit<.095?4:ratio>.55?3:ratio>.25?2:1
 put('meter0',e.x,y,e.z,width+.09,.18,1)
 put('meter'+col,e.x-width*(1-ratio)/2,y,e.z,width*ratio,.095,1)
}
function draw(){
for(let a of Object.values(batches))a.count=0
let t=g.time,x=g.x
asphalt.offset.y=g.distance/9;dock.position.z=g.distance%24
arsenal(g.crate)
giant.body.visible=false
for(const e of g.enemies){
 if(e.slam){renderBoss(e);continue}
 const size=e.boss?2.45:[.9,.85,.99,1.2,1,1.03][e.kind]
 unit(e.boss||e.kind===3?'Brute':e.kind===1?'Runner':'Walker',e.x,0,e.z,size,e.boss&&e.z>=-5?0:t*e.speed*7.14/size+e.x*4)
 if(!e.boss)enemyHP(e,size)
 if(e.kind===5){
 const pulse=Math.sin(t*23)>0
 put('danger',e.x,.83,e.z+.34,1.04,.66,.49)
 put('tnt',e.x,.87,e.z+.61,1.04,1,1)
 put(pulse?'flash':'spark',e.x+.32,1.26,e.z+.5,.14)
 if(e.warning){
 put('zone',e.x,.034,-.3,BLAST_RADIUS*2,.009,1.45)
 put('ring',e.x,.053,-.3,BLAST_RADIUS,1,BLAST_RADIUS)
 put(pulse?'flash':'danger',e.x,2.05,e.z,.16,.54,.16)
 put('flash',e.x,1.68,e.z,.15)
 }
 }
 if(e.kind===2||e.kind===4)put('rank'+(e.kind===2?4:2),e.x,1.42,e.z,.6,.14,.55)
}
g.position()
for(const [i,u] of g.units.entries()){
 const y=u.type===2?1.3+.1*Math.sin(t*4+i):0
 const s=u.scale*(1+.045*Math.min(u.tier,4))
 unit(['Scout','Tank','Drone'][u.type],u.px,y,u.z,s,u.type||g.boss?.z>=-5?0:g.distance*6+i*3)
 for(let j=0;j<Math.min(5,u.tier);j++){
 put('rank'+Math.min(u.tier-1,4),u.px,y+s*([1.44,1.5,.32][u.type]+j*.12),u.z,.49*s,.074*s,.32*s)
 }
}
for(const b of g.bullets)put(b.blast?'spark':'shot',b.x,.89,b.z,b.blast?.13:.055,.075,.56)
for(const e of g.effects){
 if(e.blast){
 const p=1-e.life/.42,r=BLAST_RADIUS*Math.sqrt(p)
 put('ring',e.x,.07,e.z,r,1,r)
 for(let j=0;j<18;j++){
 const a=j*2.4,d=(1-p)*.46
 put(['danger','spark','flash'][j%3],e.x+r*Math.cos(a),.45+Math.sin(p*Math.PI)*(1+j%4*.44),e.z+.85*r*Math.sin(a),d,d,d,a,p*7)
 }
 continue
 }
 if(e.pop){
 const p=1-e.life/.34,size=e.boss?2.45:[.9,.85,.99,1.2,1,1.03][e.kind]
 const k=size*(p<.22?1+p*1.1:1.24*Math.max(0,1-(p-.22)/.43))
 if(k>0)put(e.boss||e.kind===3?'Brute':e.kind===1?'Runner':'Walker',e.x,p*size,e.z,k,k,k,0,p*.48)
 for(let j=0;j<10;j++){
 const a=j*Math.PI/5,r=(.25+1.12*(1-(1-p)**3))*size,d=(1-p)*.18*size
 put(j%2?'burst':'flash',e.x+r*Math.cos(a),size*(.8+.58*Math.sin(Math.PI*p)+.79*r/size*Math.sin(a)),e.z+.25*Math.cos(a*3),d,d*1.65,d,0,a+p*4)
 }
 continue
 }
 for(let i=0;i<6;i++){let d=(.38-e.life)*2;put('spark',e.x+Math.sin(i*4)*d,.92+Math.cos(i*4)*d,e.z,.17*e.life,.6*e.life,.09,0,-i*4)}
}
for(let a of Object.values(batches))a.instanceMatrix.needsUpdate=true
gate.visible=!!g.gate;if(g.gate){gate.position.z=g.gate.z;panels[0].material.opacity=x<=0?.78:.34;panels[1].material.opacity=x>0?.78:.34;label(panels[0],g.gate.left,true);label(panels[1],g.gate.right,false)}
r.render(scene,cam)
}
function hud(){
 const pad=n=>String(Math.floor(n)).padStart(2,'0')
 const write=(el,value)=>{if(el.textContent!==String(value))el.textContent=value}
 write($('#clock'),pad(g.time/60)+':'+pad(g.time%60))
 write($('#wave'),'WAVE '+pad(g.wave))
 write($('#lv'),g.boss?'BOSS':Math.max(0,Math.ceil(g.bossAt-g.time))+'s')
 write($('#loadout'),['PISTOL','SMG','SHOTGUN','RIFLE','MINIGUN','ROKET','RAILGUN'][g.weapon])
 const bar=$('#health')
 if(bar.dataset.hp!==String(g.hp)){
  bar.dataset.hp=g.hp
  bar.setAttribute('aria-valuenow',g.hp)
  bar.querySelectorAll('i').forEach((p,i)=>p.classList.toggle('lost',i>=g.hp))
  bar.querySelector('b').textContent=g.hp+'/5'
 }
 bar.classList.toggle('hurt',g.hit>g.time)
 bar.style.setProperty('--safe',100*Math.min(1,Math.max(0,(g.safeUntil-g.time)/g.immunity))+'%')
 $('#xp i').style.background=g.boss?'#ff5943':''
 $('#loadout').style.color=g.hit>g.time?'#ff6044':'#fff'
 $('#xp i').style.width=100*(g.boss?g.boss.hp/g.boss.max:Math.min(1,1-(g.bossAt-g.time)/65))+'%'
 document.querySelectorAll('footer strong').forEach((el,i)=>{
 const count=g.tiers[i].length;el.dataset.tier=count?'T'+(1+g.tiers[i][0]):''
 write(el,count);el.parentElement.classList.toggle('off',!count)
 })
 write($('#notice'),g.boss?.slam&&!g.boss.slam.resolved?'HINDARI HANTAMAN!':g.enemies.some(e=>e.warning)?'TNT  •  MENGHINDAR!':g.time<g.until?g.notice:g.gate?'PILIH JALUR':g.crate?'TEMBAK PETI  ›':g.boss?'BOSS  '+Math.ceil(g.boss.hp)+' HP':'')
 const state=g.dead?'dead':g.choices?'level'+g.level:paused?'pause':''
 if(mode===state)return
 mode=state;drag=false;keys={};menu.replaceChildren()
 if(!state){
  if(active)playMusic()
  if(g.enemies.some(e=>e.warning))sound('zombie_tnt_warning')
  return
 }
 music.pause()
 if(g.dead){audio.stop();sound('game_over')}
 if(paused){audio.stop();sound('ui_click')}
 menu.innerHTML='<small>'+(g.choices?'BOSS '+g.wave+' TUMBANG'+(g.healed?' • +1 HP':' • HP PENUH'):'WAVE '+pad(g.wave)+'  /  '+g.score+' POIN')+'</small><h1>'+(g.dead?'Pasukan gugur':paused?'Jeda':'Pilih upgrade')+'</h1>'
 function action(html,fn){
 const b=document.createElement('button');b.innerHTML=html;b.onclick=()=>{audio.unlock();if(g.dead)audio.stop();if(!g.choices)sound('ui_click');fn();hud()};menu.append(b);return b
 }
 function slidersInPause(){
  const wrap=document.createElement('div');wrap.style.cssText='width:100%;display:grid;justify-items:center;gap:2cqw';menu.append(wrap);sliders(wrap)
 }
 if(g.dead)action('Main lagi',()=>{g.reset();target=0;paused=false})
 else if(paused){
  action('Lanjutkan',()=>paused=false)
  slidersInPause()
 }
 else g.choices.forEach((c,i)=>{
 const paths={power:'M8 36 28 16 35 23 15 43ZM30 13Q37 5 45 5Q45 14 38 21ZM4 24 16 12 19 15 7 27ZM22 41 33 30 36 33 25 44Z',armor:'M24 3 43 10V22Q42 38 24 46Q6 38 5 22V10ZM24 11V37Q36 31 36 21V15Z',rate:'M26 2 7 28H21L16 47 43 17H28L35 2Z'}
 const art=paths[c.id]?'<svg viewBox="0 0 48 48"><path fill="#092243" fill-rule="evenodd" d="'+paths[c.id]+'"/></svg>':document.querySelectorAll('footer img')[c.id==='tanks'?1:2].outerHTML
 const b=action('<figure>'+art+'</figure><b>'+c.title+'<em>'+c.desc+'</em></b><strong>'+c.value+'</strong>',()=>g.choose(i))
 b.className='pick';b.style.setProperty('--accent',['#ffda39','#54f3cf','#68c7ff'][i])
 })
 if(g.dead||paused){const b=document.createElement('button');b.className='homebtn';b.textContent='MAIN MENU';b.onclick=home;menu.append(b)}
}
const musicAvailable=typeof __BREAKWATER_BGM__ !== 'undefined' && __BREAKWATER_BGM__
const music=new Audio()
if(musicAvailable)music.src='./media/surf-spike-dash.mp3'
music.preload='none';music.loop=true
let gainNode,volume=.28,muted=false,started=false
try{
 const v=JSON.parse(localStorage.getItem('harbor.music'))
 if(v&&Number.isFinite(v.volume)){volume=Math.max(0,Math.min(1,v.volume));muted=!!v.muted}
}catch{}
function setMusic(){
 const level=muted?0:volume
 if(gainNode)gainNode.gain.setTargetAtTime(level,audio.ctx.currentTime,.02)
 else music.volume=level
 music.muted=!level
 try{localStorage.setItem('harbor.music',JSON.stringify({volume,muted}))}catch{}
}
function playMusic(){
 audio.unlock()
 if(!musicAvailable)return
 if(!gainNode&&audio.ctx?.createMediaElementSource){
  const gain=audio.ctx.createGain()
  audio.ctx.createMediaElementSource(music).connect(gain)
  gain.connect(audio.ctx.destination);gainNode=gain
 }
 setMusic()
 if(!muted&&volume&&!document.hidden)music.play().catch(()=>{})
}
function sliders(parent){
 parent.replaceChildren()
 for(const bg of [true,false]){
  const panel=document.createElement('div')
  panel.className='volume'
  const label=bg?'BGM':'SFX'
  panel.innerHTML='<button class="mixbtn" type="button"></button><input type="range" min="0" max="100" aria-label="Volume '+label+'">'
  parent.append(panel)
  const toggle=panel.querySelector('button'),slider=panel.querySelector('input')
  function sync(){
   const val=bg?volume:audio.volume,off=bg?muted:audio.muted
   slider.value=Math.round(val*100)
   toggle.textContent=label+' '+(off||!val?'OFF':slider.value+'%')
   toggle.setAttribute('aria-pressed',String(!off&&val>0))
  }
  function change(val,off){
   audio.unlock()
   if(bg){volume=val;muted=off;setMusic();if(!active)playMusic()}
   else audio.settings(val,off)
   sync()
  }
  toggle.onclick=()=>{change(+slider.value/100||(bg?.28:.7),toggle.getAttribute('aria-pressed')==='true');sound('ui_click')}
  slider.oninput=()=>change(+slider.value/100,false)
  slider.onchange=()=>sound('ui_click')
  sync()
 }
}
function home(){
 audio.stop();music.pause();music.currentTime=0
 active=false;paused=false;mode='';drag=false;keys={};target=0;menu.replaceChildren()
 g.reset();$('#home').hidden=false;$('#play').focus()
}
$('#settings').onclick=()=>{
 playMusic();sound('ui_click');sliders($('#mix'));$('#prefs').hidden=false
 $('#start').inert=true;$('#github').inert=true;$('#back').focus()
}
$('#back').onclick=()=>{
 sound('ui_click');music.pause();$('#prefs').hidden=true
 $('#start').inert=false;$('#github').inert=false;$('#settings').focus()
}
$('#play').onclick=async()=>{
 const play=$('#play')
 if(play.disabled)return
 play.disabled=true;play.setAttribute('aria-busy','true')
 const title=play.innerHTML
 play.textContent='LOADING'
 playMusic();sound('ui_click')
 try{
  if(!started){r=renderer();root.append(r.domElement);await init();started=true}
  active=true;$('#home').hidden=true;$('#prompt').hidden=true
  if(document.hidden){paused=true;hud()}
 }catch(e){music.pause();console.error(e);play.textContent='RETRY';return}
 finally{play.disabled=false;play.removeAttribute('aria-busy')}
 play.innerHTML=title
}

function move(e){target=T.MathUtils.clamp(((e.clientX-root.getBoundingClientRect().left)/root.clientWidth-.5)*9.6,-3.85,3.85)}
root.onpointerdown=e=>{if(!active||mode||e.target.closest('button,#menu'))return;audio.unlock();drag=true;root.setPointerCapture(e.pointerId);move(e)}
root.onpointermove=e=>{if(drag)move(e)}
root.onlostpointercapture=root.onpointerup=()=>drag=false
$('#pause').onclick=()=>{audio.unlock();if(!mode){paused=true;hud()}}
window.onkeydown=e=>{if(!active){if(e.key==='Escape'&&!$('#prefs').hidden)$('#back').click();return}if(e.key==='Escape'&&!g.choices&&!g.dead){paused=!paused;hud()}if(['ArrowLeft','ArrowRight','a','d'].includes(e.key)){audio.unlock();keys[e.key]=1}}
window.onkeyup=e=>keys[e.key]=0
document.onvisibilitychange=()=>{if(document.hidden){music.pause();audio.stop();if(active&&!mode){paused=true;hud()}}}
function frame(now){
let dt=Math.min(.1,(now-last)/1000);last=now
if(active&&!mode){
target=T.MathUtils.clamp(target+dt*11*((keys.ArrowRight||keys.d||0)-(keys.ArrowLeft||keys.a||0)),-3.85,3.85)
g.x+=(target-g.x)*(1-Math.exp(-24*dt))
while(dt>0){g.step(Math.min(dt,1/60));dt-=1/60}
}
if(active){hud();draw()}requestAnimationFrame(frame)}
