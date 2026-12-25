export const STRIKE_RADIUS=1.25
export const BLAST_RADIUS=1.85
export const ROAD_SPEED=3.2
const names=['INFANTERI','TANK','DRONE']
const weapons=['Pistol','SMG','Shotgun','Rifle','Minigun','Roket','Railgun']
export class Game {
 constructor(sound=()=>{}){this.sound=sound;this.reset()}
 reset(){
 Object.assign(this,{x:0,total:[1,0,0],wave:1,level:1,time:0,distance:0,score:0,dead:false,choices:null,enemies:[],bullets:[],effects:[],gate:null,crate:null,boss:null,power:1,rate:1,safeUntil:0,hp:5,healed:false,fire:0,notice:'',until:0,spawn:.95,nextRunner:16,nextTnt:34,rewardDelay:0,next:2,event:0,weapon:0,remaining:0,bossAt:65,hit:0})
 this.arrange()
 this.position()
 this.pack(-10,true);this.spawn=.95
 }
 message(s){this.notice=s;this.until=this.time+1.6}
 arrange(){
 this.tiers=this.total.map(n=>{
 let a=[]
 for(let k=0;n;k++,n=Math.floor(n/5))for(let j=0;j<n%5;j++)a.unshift(k)
 return a
 })
 this.units=[]
 this.tiers.forEach((list,type)=>{
 let cols=type?4:6,scale=Math.min(1,5/Math.min(cols,list.length)/(type?1.5:1),2.7/Math.ceil(list.length/cols))
 list.forEach((tier,i)=>{
 let row=Math.floor(i/cols),n=Math.min(cols,list.length-row*cols)
 this.units.push({type,tier,halfWidth:(n-1)/2*scale*(type?1.48:.95),dx:(i%cols-(n-1)/2)*scale*(type?1.48:.95),z:type===1?-1.55-row*scale*1.95:type===2?-2.8-row*scale:row*scale,scale:scale*[.94,.59,.83][type]})
 })
 })
 }
 add(type,n){
 let old=this.tiers[type].length
 this.total[type]+=n;this.arrange()
 if(this.tiers[type].length<old+n)this.sound('unit_merge',this.x)
 this.message((this.tiers[type].length<old+n?'MERGE!  ':'')+'+'+n+' '+names[type])
 }
 get interval(){return Math.max(.075,[.27,.15,.32,.18,.095,.28,.21][this.weapon]/this.rate)}
 damage(u){return 6**u.tier*[1,3,1.3][u.type]*this.power*[1,1,1.4,2,1.5,4,6][this.weapon]}
 difficulty(){
 // Size ordinary enemies for a typical shooter. A single high-tier merge
 // should make that lane stronger without pricing out the other lanes.
 const hits=this.units.map(u=>this.damage(u)).sort((a,b)=>a-b)
 const typical=hits[Math.floor((hits.length-1)/2)]||1
 const peak=hits.at(-1)||1
 const minutes=Math.min(this.time/60,30)
 const relief=this.hp<=2?.7:1
 const ramp=.58*2**(Math.min(this.time,300)/39)
 const coverage=new Set(this.units.map(u=>Math.round(u.dx/.85))).size
 const capacity=.61+.21*Math.min(5,coverage-1)+.15*Math.min(4,this.wave-1)+.075*this.weapon
 const beforeBoss=this.bossAt-this.time<=7
 const pressure=this.boss ? .45 : beforeBoss ? .52 : 1
 const density=Math.min(ramp,capacity,3+.15*Math.min(this.wave-1,6),.72/this.interval+1.2)*relief*pressure
 const hp=Math.min(Math.max(2.4,typical*1.95),2*1.22**minutes*typical**.76)*relief
 const lane=Math.min(peak,typical*2)+.28*typical
 const bossHP=lane/this.interval*Math.min(10,5.4*1.08**(this.wave-1))*relief
 return {density,hp,bossHP}
 }
 pack(z,opening=false){
 const lanes=[-4.2,-3,-1.8,-.55,.65,1.8]
 const {density,hp}=this.difficulty()
 const count=opening?3:Math.min(4,Math.ceil(density*.77))
 // Keep each group together, with a single approach lane during boss fights.
 const first=Math.floor(Math.random()*(lanes.length-count+1))
 const group=lanes.slice(first,first+count)
 for(let i=0;i<count;i++){
 let kind=0
 const x=opening?[-.55,-1.8,.65][i]:this.boss?this.boss.x:group[i]
 if(!opening){
 if(this.time>=this.nextTnt&&!this.boss){
 kind=5;this.nextTnt=this.time+Math.max(6,13-this.wave)+Math.random()*3
 }else if(this.time>=this.nextRunner){
 kind=1;this.nextRunner=this.time+Math.max(1.65,5-this.wave*.55)+Math.random()
 }else if(this.wave>=2&&Math.random()<.24)kind=2+Math.floor(Math.random()*Math.min(3,this.wave-1))
 }
 const health=Math.max(1,Math.round(hp*[1,.58,1.45,1.8,1.15,.76][kind]))
 this.enemies.push({x,z:opening?z-i*4:z-i*1.5-Math.random()*.4,hp:health,max:health,kind,speed:[1.1,4.1,.95,.82,1.65,1.24][kind]+Math.min(this.wave*.09,1.35)})
 }
 this.spawn=count/density
 }
 eventStart(){
 let i=this.event++
 this.next=this.time+10
 if(i%2&&this.weapon<6){
 const hp=[50,100,200,500,1000,2500][this.weapon]
 this.crate={z:-22,hp:this.remaining||hp,max:hp,title:weapons[this.weapon+1]}
 return
 }
 const type=Math.floor(i/2)%2?2:1
 const opt=(id,n,mult)=>{
  if(!mult&&n===4)n=5
  return {title:names[id],label:mult?'×2':'+'+n,id,n}
 }
 let double=i>0&&this.total[0]<65&&this.total[0]>1
 this.gate={z:-19.2,left:opt(0,double?this.total[0]:5,double),right:opt(type,2+Math.floor(this.wave/2),false)}
 }
 position(){
 // Each row slides to the rail independently, retaining its internal spacing.
 for(const u of this.units){
 const limit=3.85-u.halfWidth
 u.px=Math.max(-limit,Math.min(limit,this.x))+u.dx
 }
 }
 shoot(){
 const w=this.weapon
 this.fire=this.interval
 if(this.total[0])this.sound('weapon_'+['pistol','smg','shotgun','rifle','minigun','rocket','railgun'][w],this.x)
 if(this.total[1])this.sound('weapon_tank',this.x)
 if(this.total[2])this.sound('weapon_drone',this.x)
 for(const u of this.units){
 const tank=u.type===1
 for(let k of w===2&&!u.type?[-.44,0,.44]:[0]){
 let x=u.px+k
 this.bullets.push({x,z:u.z-(tank?1:.6),damage:this.damage(u),blast:tank||w===5,pierce:w===6?new Set():null})
 }
 }
 }
 offer(){
 this.choices=[['power','Daya tembak','+30%','Kerusakan peluru',()=>this.power*=1.3],['rate','Rentetan','+25%','Laju tembakan',()=>this.rate*=1.25],['tanks','Tank','+3','Ledakan area',()=>this.add(1,3)],['drones','Drone','+3','Dukungan udara',()=>this.add(2,3)]].map(([id,title,value,desc,apply])=>({id,title,value,desc,apply}))
 for(let i=this.choices.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[this.choices[i],this.choices[j]]=[this.choices[j],this.choices[i]]}
 this.choices.length=3
 }
 choose(i){
 if(!this.choices?.[i])return
 this.sound('upgrade_select');this.choices[i].apply();this.choices=null;this.wave++;this.level=this.wave;this.bossAt=this.time+65;this.next=this.time+3
 }
 get center(){const xs=this.units.map(u=>u.px);return (Math.min(...xs)+Math.max(...xs))/2}
 get immunity(){return Math.max(3,16-this.wave)/10}
 hitTeam(){
  if(this.dead||this.time+1e-8<this.safeUntil)return
  this.safeUntil=this.time+this.immunity
  this.hp--
  this.hit=this.time+.28
  this.sound(this.hp?'player_damage':'shield_break')
  if(!this.hp){this.dead=true;this.choices=null}
 }
 strike(e,dt){
  if(!e.slam){
   e.attack-=dt
   if(e.attack<=0)e.slam={age:0,x:this.center}
   return
  }
  const s=e.slam
  s.age+=dt
  if(s.age>=.92&&!s.struck){
   s.struck=true
   this.sound('weapon_tank',e.x)
  }
  if(s.age>=1.37&&!s.resolved){
   s.resolved=true
   this.effects.push({blast:true,x:s.x,z:-.25,life:.42})
   if(Math.abs(this.center-s.x)<=STRIKE_RADIUS)this.hitTeam()
   else this.message('LOLOS!')
  }
  if(s.age>=1.8){e.slam=null;e.attack=1.45}
 }
 step(dt){
 if(this.dead||this.choices)return
 this.time+=dt
 this.effects=this.effects.filter(e=>(e.life-=dt)>0)
 if(this.rewardDelay>0){
 this.rewardDelay-=dt
 if(this.rewardDelay<=0)this.offer()
 return
 }
 const roadStep=this.boss?.z>=-5?0:ROAD_SPEED*dt
 this.distance+=roadStep
 if((this.spawn-=dt)<=0){
 if(this.enemies.length<90)this.pack(-21)
 else this.spawn=.25
 }
 
 if(!this.boss&&this.time>=this.bossAt&&!this.gate&&!this.crate){
 const hp=Math.round(this.difficulty().bossHP)
 this.boss={x:this.wave%2?-2.45:1.55,z:-23,hp,max:hp,boss:true,speed:2.6,attack:0}
 this.sound('boss_spawn',this.boss.x);this.enemies.push(this.boss);this.message(this.boss.x<0?'‹  BOSS KIRI':'BOSS KANAN  ›')
 }
 if(!this.boss&&this.time>=this.next&&this.time<this.bossAt-7)this.eventStart()
 if(this.gate&&(this.gate.z+=roadStep)>=0){
 const p=this.x<=0?this.gate.left:this.gate.right
 this.sound('gate_activate',this.x);this.add(p.id,p.n);this.gate=null
 }
 if(this.crate&&(this.crate.z+=roadStep)>=0){this.remaining=this.crate.hp;this.crate=null;this.message("PROGRES PETI TERSIMPAN")}
 this.position();if((this.fire-=dt)<=0)this.shoot()
 this.bullets=this.bullets.filter(b=>{
 const previousZ=b.z
 b.z-=dt*26
 if(b.z< -29)return false
 const c=this.crate
 if(c&&b.x>=2.5&&Math.abs(b.z-c.z)<1.2){
 c.hp-=Math.min([4,6,9,14,22,40][this.weapon],Math.ceil(b.damage*4));this.effects.push({x:b.x,z:c.z,life:.28})
 if(c.hp>0)this.sound('crate_hit',3.7)
 if(c.hp<=0){this.sound('crate_break',3.7);this.sound('weapon_unlock');this.remaining=0;this.weapon++;this.message(c.title.toUpperCase()+'!');this.crate=null}
 return false
 }
 for(const e of this.enemies){
 const radius=e.boss?1.25:.68
 if(e.hp<=0||b.pierce?.has(e)||e.z<b.z-radius||e.z>previousZ+radius||Math.abs(e.x-b.x)>(e.boss?1.45:.65))continue
 e.lastHit=this.time;e.hp-=b.damage;if(e.hp>0)this.sound('zombie_hit',e.x);this.effects.push({x:b.x,z:e.z,life:.32})
 if(b.blast)for(const a of this.enemies)if(a!==e&&Math.hypot(e.x-a.x,e.z-a.z)<2){a.lastHit=this.time;a.hp-=b.damage*.7}
 if(!b.pierce)return false
 b.pierce.add(e)
 }
 return true
 })
 this.enemies=this.enemies.filter(e=>{
 if(e.hp<=0){
 if(e.warning)this.sound('stopWarning')
 this.sound(e.boss?'boss_death':'zombie_pop',e.x)
 this.score+=e.boss?500:10
 this.effects.push({pop:true,x:e.x,z:e.z,kind:e.kind,boss:e.boss,life:.34})
 if(e.boss){
  this.boss=null
  if(!this.dead){
   this.healed=this.hp<5
   this.hp=Math.min(5,this.hp+1)
   this.rewardDelay=.38
  }
 }
 return false
 }
 if(e.boss){e.z=Math.min(-5,e.z+roadStep+dt*e.speed)
 if(e.z>=-5&&!this.dead)this.strike(e,dt)
 return true}
 e.z+=roadStep+dt*e.speed
 if(e.kind===1&&!e.called&&e.z>=-15){e.called=true;this.sound('zombie_runner',e.x)}
 if(e.kind===5){
 // Project the blast onto the front line. The carrier stays in its lane.
 if(!e.warning&&e.z>=-1.15-(ROAD_SPEED+e.speed)*1.3){e.warning=true;this.sound('zombie_tnt_warning',e.x)}
 if(e.z>=-1.15){
 const near=this.units.some(u=>Math.abs(u.px-e.x)<=BLAST_RADIUS)
 this.sound('stopWarning');this.sound('zombie_tnt_explosion',e.x)
 if(near&&!this.dead&&!this.rewardDelay)this.hitTeam()
 this.effects.push({blast:true,x:e.x,z:-.3,life:.42})
 return false
 }
 }
 // Resolve the crossing once, including misses. No enemies behind the formation.
 if(e.z>=-.35){
 this.hitTeam()
 return false
 }
 return true
 })
 if(!this.dead&&!this.enemies.length){this.pack(-18)}
 }
}
