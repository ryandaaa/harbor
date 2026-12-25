// Relative gain and minimum interval between triggers in seconds.
export const mix={
 weapon_pistol:[.32,.11],weapon_smg:[.33,.096],weapon_rifle:[.31,.11],
 weapon_shotgun:[.32,.2],weapon_minigun:[.2,.087],weapon_rocket:[.27,.25],
 weapon_railgun:[.34,.16],weapon_drone:[.095,.22],weapon_tank:[.2,.36],
 zombie_hit:[.115,.115],zombie_pop:[.28,.09],zombie_runner:[.36,.8],
 zombie_tnt_warning:[.8,.1],zombie_tnt_explosion:[.46,.28],
 boss_spawn:[.42,1],boss_death:[.49,1],player_damage:[.35,.26],
 shield_break:[.52,.4],game_over:[.81,1],gate_activate:[.39,.45],
 unit_merge:[.58,.34],upgrade_select:[.55,.2],crate_hit:[.19,.105],
 crate_break:[.36,.2],weapon_unlock:[.65,.4],ui_click:[.9,.08]
}
export class Mixer {
 constructor(){
  this.volume=.7;this.muted=false;this.buffers={};this.last={};this.voices=new Set()
  try{
   const saved=JSON.parse(localStorage.getItem('breakwater.mix'))
   if(saved&&saved.volume>=0&&saved.volume<=1){this.volume=Number(saved.volume);this.muted=!!saved.muted}
  }catch{}
 }
 settings(volume,muted){
  this.volume=volume;this.muted=muted
  if(this.ctx)this.master.gain.setTargetAtTime(muted?0:volume,this.ctx.currentTime,.012)
  try{localStorage.setItem('breakwater.mix',JSON.stringify({volume,muted}))}catch{}
 }
 preload(){
  const available=typeof __BREAKWATER_SFX__ !== "undefined" ? __BREAKWATER_SFX__ : []
  this.data=available.map(async name=>{
   try{
    const res=await fetch('./sfx/'+name+'.mp3')
    if(!res.ok)throw Error(res.status)
    return [name,await res.arrayBuffer()]
   }catch(e){console.warn('Audio unavailable',name,e)}
  })
 }
 unlock(){
  try{
   if(!this.ctx){
    const ctx=this.ctx=new (window.AudioContext||window.webkitAudioContext)()
    this.master=ctx.createGain();this.master.gain.value=this.muted?0:this.volume
    this.combat=ctx.createGain()
    const limiter=ctx.createDynamicsCompressor()
    limiter.threshold.value=-9;limiter.ratio.value=8;limiter.attack.value=.003;limiter.release.value=.14
    this.combat.connect(this.master);this.master.connect(limiter);limiter.connect(ctx.destination)
    this.ready=Promise.all(this.data.map(async task=>{
     const entry=await task
     if(!entry)return
     const [name,data]=entry
     try{this.buffers[name]=await ctx.decodeAudioData(data)}catch(e){console.warn(name,e)}
    }))
   }
   if(this.ctx.state!=='running')this.ctx.resume().catch(()=>{})
  }catch(e){console.warn('Audio disabled',e)}
 }
 stop(name){
  for(const v of this.voices)if(!name||v.name===name){v.source.stop();this.voices.delete(v)}
  if(!name)this.last={}
 }
 play(name,x=0){
  const ctx=this.ctx,buffer=this.buffers[name]
  if(!ctx||!buffer||this.muted||!this.volume||document.hidden)return
  const [volume,gap]=mix[name],now=ctx.currentTime
  if(now-(this.last[name]??-10)<gap)return
  const combat=/^weapon_(?!unlock)|^zombie_(hit|pop)|^crate_hit/.test(name)
  const current=[...this.voices]
  if(combat&&(current.length>=11||current.filter(v=>v.name===name).length>=3))return
  if(current.length>=16){
   const v=current.find(v=>v.combat)||current[0];v.source.stop();this.voices.delete(v)
  }
  this.last[name]=now
  if(/^(boss_|unit_merge|weapon_unlock|zombie_tnt_|game_over)/.test(name)){
   const gain=this.combat.gain
   gain.cancelScheduledValues(now);gain.setValueAtTime(.36,now);gain.setTargetAtTime(1,now+Math.min(.95,buffer.duration*.7),.11)
  }
  const source=ctx.createBufferSource(),level=ctx.createGain()
  source.buffer=buffer;level.gain.value=volume
  if(combat)source.playbackRate.value=.95+Math.random()*.1
  source.connect(level)
  const out=combat?this.combat:this.master
  if(x&&ctx.createStereoPanner){
   const pan=ctx.createStereoPanner();pan.pan.value=Math.max(-.65,Math.min(.65,x*.15))
   level.connect(pan);pan.connect(out)
  }else level.connect(out)
  const voice={source,name,combat}
  source.onended=()=>this.voices.delete(voice);this.voices.add(voice)
  source.start(now+(name==='weapon_unlock'?.14:0),name==='zombie_tnt_warning'?.06:0)
 }
}
