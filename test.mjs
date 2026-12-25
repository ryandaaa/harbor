import assert from 'node:assert/strict'
import {Game} from './game.js'
let seed=20261225
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function defend(g){
 const front=g.enemies.filter(e=>!e.boss).sort((a,b)=>b.z-a.z)[0]
 if(g.boss?.slam&&!g.boss.slam.resolved)return g.boss.slam.x>=0?-2.2:2.2
 return g.boss?.x??front?.x??0
}
let g=new Game()
g.total=[72,25,5];g.arrange()
assert.deepEqual(g.tiers,[[2,2,1,1,1,1,0,0],[2],[1]])
g.reset();g.shoot();let x=g.bullets[0].x;g.x=3;g.step(1/60);assert.equal(g.bullets[0].x,x)
g.reset();g.event=1;g.eventStart();g.x=3.6
for(let i=0;i<420;i++)g.step(1/60)
assert.equal(g.weapon,1)
g.reset();g.event=1;g.eventStart()
for(let i=0;i<420;i++)g.step(1/60)
assert.equal(g.weapon,0)
for(const side of [-1,1]){
 g.reset()
 let bosses=0,empty=0
 for(let i=0;i<60*300&&!g.dead;i++){
 if(i%15===0)g.x=g.gate&&g.gate.z>-.9?side:defend(g)
 g.step(1/60)
 if(!g.enemies.length)empty++
 if(g.choices){bosses++;assert.ok(g.time>=65*bosses);assert.equal(g.boss,null);g.choose(0)}
 }
 console.log(g.time,g.wave,g.total,g.weapon,g.hp,empty/60)
 assert.ok(bosses>=1);assert.equal(empty,0)
}
g.reset()
g.bossAt=0
g.fire=99
const locked=new Map()
for(let i=0;i<600;i++){
 g.x=3.7*Math.sin(i*.07)
 g.step(1/60)
 for(const e of g.enemies){
 if(locked.has(e))assert.equal(e.x,locked.get(e))
 locked.set(e,e.x)
 }
}
assert.ok(g.boss)
assert.ok(locked.size>=6)
g.enemies[0].hp=0
g.step(1/60)
assert.ok(g.effects.some(e=>e.pop))
for(let i=0;i<24;i++)g.step(1/60)
assert.ok(!g.effects.some(e=>e.pop))
g.reset()
g.fire=99
g.enemies=[{x:-3,z:-.36,hp:1,speed:2,kind:0}]
g.step(1/60)
assert.equal(g.hp,4)
g.enemies.push({x:0,z:-.36,hp:1,speed:2,kind:0})
g.step(1/60)
assert.equal(g.hp,4)
for(const fps of [30,60,120]){
 g.reset()
 g.fire=999
 g.hitTeam=()=>{}
 for(let frame=0;frame<fps*18;frame++){
  const before=g.distance
  const z=new Map(g.enemies.map(e=>[e,e.z]))
  g.x=Math.sin(frame/fps*3)*3.7
  g.step(1/fps)
  for(const e of g.enemies){
   assert.ok(e.z<-.35)
   if(z.has(e))assert.ok(e.z-z.get(e)>g.distance-before)
  }
 }
}
delete g.hitTeam
g.reset()
assert.equal(g.enemies.length,3)
let start=g.difficulty()
g.total=[9,3,2];g.arrange();g.time=39
assert.equal(g.difficulty().density,start.density*2)
assert.ok(g.difficulty().hp>start.hp)
g.time=1800;g.bossAt=1865
assert.ok(g.difficulty().density<3)
assert.ok(g.difficulty().hp<=1.05/g.interval)
g.reset();g.time=16;g.pack(-21);assert.equal(g.enemies.at(-1).kind,1)
g.time=34;g.pack(-21);assert.ok(g.enemies.some(e=>e.kind===5))
for(const action of ['kill','dodge','stay']){
 g.reset();g.fire=999;g.spawn=999
 g.enemies=[{kind:5,x:0,z:-7,hp:3,speed:1.3}]
 g.step(1/60);assert.ok(g.enemies[0].warning)
 if(action==='kill')g.enemies[0].hp=0
 if(action==='dodge')g.x=3
 for(let i=0;i<82;i++)g.step(1/60)
 assert.equal(g.hp,action==='stay'?4:5)
 assert.equal(g.effects.some(e=>e.blast),action!=='kill')
}
g.reset();g.bossAt=0;g.step(1/60)
assert.ok(g.boss.x< -1.45)
const bossLane=g.boss.x
g.x=3;g.step(1/60);assert.equal(g.boss.x,bossLane)
// Wave 2 screenshot: 2 T2 infantry, 2 tanks, 3 drones. Silence other rows
// to verify actual hits, including after enemies have crossed the drone line.
for(const fps of [30,60,120]){
 for(const [type,z] of [[2,-8],[1,-3.2],[0,-1.6],[0,-.38]]){
  g.reset();g.total=[10,2,3];g.arrange();g.x=-3.85;g.weapon=1;g.position()
  const left=Math.min(...g.units.filter(u=>u.type===type).map(u=>u.px))
  assert.ok(Math.abs(left+4.2)<.59)
  const zombie={x:-4.2,z,speed:1.2,kind:0,hp:1}
  g.enemies=[zombie];g.spawn=10;g.shoot()
  g.bullets=g.bullets.filter(b=>Math.abs(b.x-left)<.01&&Math.abs(b.z-[-.6,-2.55,-3.4][type])<.01)
  assert.equal(g.bullets.length,1)
  for(let i=0;i<fps/3;i++)g.step(1/fps)
  assert.equal(g.score,10);assert.equal(g.hp,5)
 }
}
// Four infantry (one T3, three T2) and one T2 drone approaching boss 2.
g.reset()
Object.assign(g,{wave:2,time:106,bossAt:138,total:[40,0,5],weapon:1,next:999,enemies:[],spawn:0})
g.arrange();g.position()
assert.ok(g.difficulty().hp<=12)
const normal=g.difficulty().density
for(let i=0;i<50*60&&!g.choices&&!g.dead;i++){
 if(i%15===0)g.x=defend(g)

 if(g.boss?.slam&&!g.boss.slam.resolved)g.x=g.boss.slam.x>=0?-2.2:2.2
 if(g.time>=131)assert.ok(g.difficulty().density<normal*.6)
 g.step(1/60)
}
assert.ok(g.choices)
for(let wave=1;wave<=12;wave++){
 g.wave=wave
 for(let i=0;i<20;i++){
 g.time=150+i;g.bossAt=250;g.enemies=[];g.pack(-21)
 const occupied=g.enemies.map(e=>e.x)
 assert.ok(occupied.length<=4)
 const free=[-4.2,-3,-1.8,-.55,.65,1.8].map(x=>!occupied.includes(x))
 assert.ok(free.some((v,k)=>v&&free[k+1]))
 }
}
for(const fps of [30,60,120]){
 const run=new Game()
 run.spawn=999;run.fire=999
 for(let i=1;i<=5;i++){
  run.time=run.safeUntil
  run.enemies=[{x:0,z:-.351,hp:1,speed:1,kind:0}]
  run.step(1/fps)
  assert.equal(run.hp,5-i);assert.equal(run.dead,i===5)
 }
 run.reset();assert.equal(run.hp,5)
 for(const dodge of [true,false]){
  run.reset();run.enemies=[];run.fire=999;run.spawn=999;run.bossAt=0
  run.step(1/fps);run.boss.z=-5;run.step(1/fps)
  assert.ok(run.boss.slam);assert.equal(run.hp,5)
  if(dodge)run.x=3
  for(let i=0;i<fps*1.2;i++)run.step(1/fps)
  assert.equal(run.hp,5)
  for(let i=0;i<fps*.5;i++)run.step(1/fps)
  assert.equal(run.hp,dodge?5:4)
 }
}
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {arms,pose} from './slam.js'
import fs from 'node:fs'
const model=await new GLTFLoader().parseAsync(fs.readFileSync('models.glb').buffer,'')
const geom=model.scene.getObjectByName('Brute').geometry, index=arms(geom)
const base=geom.attributes.position,dst=base.clone()
console.log('Arm vertices',index.length,base.count)
assert.ok(index.length>0&&index.length<base.count/2)
pose(base,dst,index,-2.12)
assert.ok(index.some(i=>dst.getY(i)>1.35))
pose(base,dst,index,0)
assert.ok(index.every(i=>Math.abs(base.getY(i)-dst.getY(i))<.0001))
// First hit and splash damage mark affected enemies only.
for(const blast of [false,true]){
 const game=new Game()
 game.fire=99
 game.enemies=[0,1.4,3].map(x=>({x,z:-6,kind:0,hp:10,max:10,speed:1}))
 game.bullets=[{x:0,z:-5.8,damage:2,blast}]
 game.step(1/60)
 assert.equal(game.enemies[0].hp,8)
 assert.equal(game.enemies[0].lastHit,game.time)
 assert.equal(game.enemies[1].lastHit,blast?game.time:undefined)
 assert.equal(game.enemies[2].lastHit,undefined)
}
for(const hp of [1,3,4,5]){
 const r=new Game()
 r.hp=hp;r.bossAt=0;r.step(1/60)
 r.boss.hp=0
 for(let i=0;i<35;i++)r.step(1/60)
 assert.ok(r.choices)
 assert.equal(r.healed,hp<5)
 assert.equal(r.hp,Math.min(5,hp+1))
 r.choose(0);r.step(1/60)
 assert.equal(r.hp,Math.min(5,hp+1))
}
for(let wave=1;wave<=100;wave++){
 const r=new Game();r.wave=wave;r.weapon=6
 for(const n of [1,4,65]){
  r.total[0]=n;r.eventStart()
  for(const p of [r.gate.left,r.gate.right]){
   assert.notEqual(p.label,'+4')
   assert.equal(p.n,p.label==='×2'?n:Number(p.label))
  }
 }
}
for(const wave of [1,2,5,10,12,13,14,100]){
 const r=new Game()
 r.wave=wave;r.x=3.85;r.fire=999;r.spawn=999
 const breach=()=>({x:-4.2,z:-.351,hp:1,speed:1,kind:0})
 r.enemies=Array.from({length:6},breach)
 r.step(1/60)
 assert.equal(r.hp,4)
 const expiry=r.time+Math.max(.3,1.5-.1*(wave-1))
 assert.ok(Math.abs(r.safeUntil-expiry)<1e-8)
 r.time=expiry-.001;r.hitTeam();assert.equal(r.hp,4)
 r.time=expiry;r.hitTeam();assert.equal(r.hp,3)
 r.reset();assert.equal(r.safeUntil,0)
}
