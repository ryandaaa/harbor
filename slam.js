// Tag complete connected pieces extending beyond the shoulders, including
// split vertices on the UV seams of the original Blender mesh.
export function arms(geo){
 const p=geo.attributes.position, idx=geo.index.array
 const parent=Array.from({length:p.count},(_,i)=>i), seen=new Map()
 function root(i){while(parent[i]!==i)i=parent[i];return i}
 for(let i=0;i<p.count;i++){
  const key=[p.getX(i),p.getY(i),p.getZ(i)].join(',')
  if(seen.has(key))parent[i]=seen.get(key)
  else seen.set(key,i)
 }
 for(let k=0;k<idx.length;k+=3){
  const a=root(idx[k])
  parent[root(idx[k+1])]=a
  parent[root(idx[k+2])]=a
 }
 const groups=new Set()
 for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i))>.5)groups.add(root(i))
 return parent.map((_,i)=>i).filter(i=>groups.has(root(i)))
}
export function pose(src,dst,indices,angle){
 const c=Math.cos(angle),s=Math.sin(angle)
 for(const i of indices){
  const y=src.getY(i)-.86,z=src.getZ(i)+.06
  dst.setY(i,.86+c*y-s*z)
  dst.setZ(i,-.06+s*y+c*z)
 }
 dst.needsUpdate=true
}
