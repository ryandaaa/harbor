import { build } from 'esbuild'
import { cp, mkdir, readdir, rm, stat } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { mix } from '../sound.js'

const sfx = Object.keys(mix).filter(name => existsSync('sfx/'+name+'.mp3'))
const bgm = existsSync('media/surf-spike-dash.mp3')
await rm('dist',{recursive:true,force:true})
await mkdir('dist/media',{recursive:true})
await mkdir('dist/sfx',{recursive:true})
await build({
  entryPoints:['main.js'], bundle:true, minify:true, outfile:'dist/app.js',
  define:{__BREAKWATER_SFX__:JSON.stringify(sfx),__BREAKWATER_BGM__:JSON.stringify(bgm)}
})
for(const file of ['index.html','models.glb','THREE-LICENSE.txt','LICENSE']) {
  if(existsSync(file)) await cp(file,'dist/'+file)
}
for(const file of await readdir('media')) {
  if((await stat('media/'+file)).isFile() && !/\.(mp3|wav|ogg|m4a|flac|aac|opus)$/i.test(file)) await cp('media/'+file,'dist/media/'+file)
}
for(const name of sfx) await cp('sfx/'+name+'.mp3','dist/sfx/'+name+'.mp3')
if(bgm) await cp('media/surf-spike-dash.mp3','dist/media/surf-spike-dash.mp3')
console.log('Build ready: '+sfx.length+' SFX, BGM '+(bgm?'available':'omitted'))
