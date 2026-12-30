// Save actual glyph positions at the ends of each shot. Partition both
// clouds on alternating axes, keeping neighbours close while they travel.
const paths=new Map()
function collect(fn){
 let prev=capture,old=bass; bass=.45
 capture=[];fn()
 let list=capture;capture=prev;bass=old
 // Resolve overlapping glyphs before moving them so a dense branch
 // cannot overwhelm the rest of the composition on release.
 let grid=new Map()
 for(let g of list)grid.set((g.x>>2)+270*(g.y>>2),g)
 return [...grid.values()]
}
function pairClouds(A,B,depth=0,out=[]){
 if(min(A.length,B.length)<=2){
  for(let i=0;i<max(A.length,B.length);i++)out.push([A[i%A.length],B[i%B.length],i>=A.length,i>=B.length])
  return out
 }
 const by=depth%2?(a,b)=>a.x-b.x:(a,b)=>a.y-b.y
 A.sort(by);B.sort(by)
 let i=A.length>>1,j=B.length>>1
 pairClouds(A.slice(0,i),B.slice(0,j),depth+1,out)
 return pairClouds(A.slice(i),B.slice(j),depth+1,out)
}
function carry(key,u,from,to){
 if(!paths.has(key))paths.set(key,pairClouds(collect(from),collect(to)))
 let n=0
 for(let [a,b,extraA,extraB] of paths.get(key)){
  let q=rand((n++)+118),{turn:f,curl}=unravel(u,min(1,Math.hypot(a.x-540,a.y-680)/580))
  let theta=curl*.23,r=mix(a.x,b.x,f)-540,h=mix(a.y,b.y,f)-620
  let g=f>.35+.30*q?b:a,l=mix(a.l,b.l,f)
  if(extraA)l*=ease(0,.32,f)
  if(extraB)l*=1-ease(.69,1,f)
  l*=1-.86*ease(0,.73,f)*(1-ease(.77,1,f))
  mark(540+r*cos(theta)-h*sin(theta),620+r*sin(theta)+h*cos(theta),g.ch,l*(1-.96*f*(1-f)),g.c,mix(a.s,b.s,f))
 }
}
function openGlass(u){
 carry(0,u,()=>ornament(2.2,false),()=>dust(0))
 let {x,y,swing}=pendulum(2.2)
 let k=u*u*(3-2*u)
 flake(mix(x,540,k),mix(y+18,615,k)+270*u*u*(1-u),148+241*k+152*u*u*(1-u),mix(swing,.52,u*u),1)
}
function draw(frame){
 const t=frame/60;clockTime=t
 bass=envelope[frame]||0
 // Carry a small amount of camera velocity across the pose boundaries.
 let phase=t*tau/44.45
 trackX=10*sin(phase*5)
 trackY=13*sin(phase*6)
 trackScale=1+.018*sin(phase*7)
 ctx.fillStyle='#030712';ctx.fillRect(0,0,W,H)
 if(t<2.2)ornament(t)
 else if(t<4.5)openGlass((t-2.2)/2.3)
 else if(t<11)fly(t)
 else if(t<16.65){
  const road=(t-11)/5.65
  scene(-1+4.85*mix(road,ease(0,1,road),.43))
 }
 else if(t<42.8)scene(t-12.8)
 else ornament(t-44.45)
 ctx.font='20px Consolas, monospace';ctx.fillStyle='#99aaad'
 ctx.fillText('@worldsinwaveforms',441,1223)
 panel(t*108/60)
}

