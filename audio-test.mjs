import {Mixer,mix} from './sound.js'
import {Game} from './game.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
assert.equal(Object.keys(mix).length,26)
for(const key of Object.keys(mix)){
 const file='sfx/'+key+'.mp3'
 if(fs.existsSync(file))assert.deepEqual(fs.readFileSync(file),fs.readFileSync('dist/'+file))
 else assert.equal(fs.existsSync('dist/'+file),false)
}
const events=[]
const g=new Game(name=>events.push(name))
g.fire=99;g.spawn=99;g.enemies=[{x:0,z:-6,kind:5,speed:1.2,hp:2}]
g.step(1/60);g.step(1/60);g.enemies[0].hp=0;g.step(1/60)
assert.deepEqual(events,['zombie_tnt_warning','stopWarning','zombie_pop'])
g.reset();g.total=[4,1,1];g.arrange();g.add(0,1);g.position()
for(let i=0;i<7;i++){g.weapon=i;g.shoot()}
assert.ok(events.includes('unit_merge'))
for(const name of Object.keys(mix).filter(n=>n.startsWith('weapon_')&&n!=='weapon_unlock'))assert.ok(events.includes(name))
let saved
globalThis.localStorage={getItem:()=>saved,setItem:(k,v)=>saved=v}
globalThis.document={hidden:false}
const fake=()=>({connect(){},start(){},stop(){},gain:{cancelScheduledValues(){},setValueAtTime(){},setTargetAtTime(){}},playbackRate:{}})
globalThis.window={AudioContext:class{
 state='running';currentTime=1;createGain=fake;createBufferSource=fake
 createDynamicsCompressor(){return {...fake(),threshold:{},ratio:{},attack:{},release:{}}}
}}
const m=new Mixer();m.data=[];m.unlock()
for(const key of Object.keys(mix))m.buffers[key]={duration:.5}
m.play('zombie_tnt_warning');assert.equal(m.voices.size,1)
m.stop('zombie_tnt_warning');assert.equal(m.voices.size,0)
m.settings(.34,true);m.play('weapon_pistol');assert.equal(m.voices.size,0)
const restored=new Mixer();assert.ok(restored.muted);assert.equal(restored.volume,.34)
m.settings(.7,false)
for(let i=0;i<5;i++){for(const key of Object.keys(mix))m.play(key);m.ctx.currentTime+=2}
assert.equal(m.voices.size,16)
const empty=new Mixer();empty.preload();assert.deepEqual(empty.data,[])
console.log('Optional audio paths, trigger routing, TNT cancellation, saved volume, mute and voice cap OK')
