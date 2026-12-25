import sharp from 'sharp'
import ot from 'opentype.js'
import fs from 'node:fs'
import {faGithub} from '@fortawesome/free-brands-svg-icons'
const font=(f,w)=>ot.loadSync('node_modules/@fontsource/'+f+'/files/'+f+'-latin-'+w+'-normal.woff')
const title=font('lilita-one',400),sub=font('barlow-condensed',900)
function path(font,str,x,y,width,h){
 const p=font.getPath(str,0,0,150,{letterSpacing:.015}),b=p.getBoundingBox()
 return '<g transform="translate('+x+' '+y+') scale('+width/(b.x2-b.x1)+' '+h/(b.y2-b.y1)+') translate('+(-b.x1)+' '+(-b.y1)+')"><path d="'+p.toPathData(2)+'"/></g>'
}
const ink='#061935'
const word=path(title,'BREAKWATER',44,58,906,153)
const logo=`<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="350" viewBox="0 0 1000 350"><defs><linearGradient id="gold" x2="0%" y2="100%"><stop stop-color="#ffffaa"/><stop offset=".48" stop-color="#ffde2f"/><stop offset=".5" stop-color="#ffc01c"/><stop offset="1" stop-color="#ff8817"/></linearGradient></defs><g transform="translate(29 25) rotate(-4 500 150) skewX(-9)" stroke-linejoin="round">
<path fill="${ink}" d="M132 185H870L779 309H217Z"/>
<g transform="translate(0 15)" stroke="${ink}" stroke-width="24" fill="${ink}">${word}</g>
<g stroke="${ink}" stroke-width="24" fill="${ink}">${word}</g>
<g fill="#bf4015" transform="translate(0 9)">${word}</g>
<g fill="url(#gold)">${word}</g>
<g fill="white">${path(sub,'HARBOR RUN',316,234,363,58)}</g>
<path fill="#38ebdc" d="M209 243h89l-2 13h-77zm19 24h66l-2 12h-54zm478-24h89l-12 13h-79zm-4 24h68l-11 12h-59z"/>
</g></svg>`
fs.writeFileSync('media/logo.svg',logo)
const [w,h,,,d]=faGithub.icon
fs.writeFileSync('media/github.svg',`<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path fill="white" d="${d}"/></svg>`)
if(process.argv[2])await sharp(process.argv[2]).webp({quality:88}).toFile('media/cover.webp')
const pic=sharp('media/cover.webp')
const hero=await pic.clone().resize(1200,630,{position:'center'}).toBuffer()
const overlay=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><linearGradient id="bg"><stop stop-color="#051831"/><stop offset=".36" stop-color="#072044" stop-opacity=".96"/><stop offset=".75" stop-color="#072044" stop-opacity="0"/></linearGradient></defs><rect width="1200" height="630" fill="url(#bg)"/></svg>')
await sharp({create:{width:1200,height:630,channels:3,background:ink}}).composite([{input:await sharp(hero).extract({left:0,top:0,width:934,height:630}).toBuffer(),left:266,top:0},{input:overlay},{input:await sharp(Buffer.from(logo)).resize(690).png().toBuffer(),left:15,top:184}]).jpeg({quality:93}).toFile('media/share.jpg')
await pic.clone().extract({left:300,top:670,width:340,height:340}).resize(192).png().toFile('media/icon.png')
