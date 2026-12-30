// Every occupied cell owns its birth, path, character and departure time.
const glyphSet='.:;+*oxvXO0%8@~=/#{}'
const gx=32,gy=44
function planFlight(c,i){
 const {x,y,u,v,wood,town,grain,eddy,star,starId,delay,radius,fleck,ridge}=c
 const px=u*width,py=v*height
 const a=hash(i,11),b=hash(i,15),d=hash(i,82),e=hash(i,381)
 const starCentre=stars.find(s=>s[0]===starId)
 const jitter=.35*grain+.26*eddy+.24*b+.12*d
 let cx,cy,birth,kind,angle,dist,travel,drift
 const primary=starId===453
 const r1=hypot((x-657)/181,(y-329)/160),r2=hypot((x-878)/117,(y-488)/103)
 const band=abs(y-ridge+78)
 const dx=fieldAt(x,y,0),dy=fieldAt(x,y,1)
 const unit=hypot(dx,dy)||1
 if(wood>.36){
  kind=4
  birth=6.78+1.31*(1-v)+jitter+.33*sin(11*u+5*v)-1.21*e*e
  travel=1.12+.52*a;angle=-1.57+.23*sin(y/46)
 }else if(town>.42){
  kind=3
  birth=5.11+2.09*(v-.53)+.71*(1-u)+jitter+e*.56
  travel=1.04+.59*d;angle=-.65+.83*sin(u*8+v*12)
 }else if(star>.018+.22*e*e+.035*grain){
  kind=1
  cx=(starCentre[0]-22)*width/1230
  cy=(starCentre[1]-11)*height/988
  dist=hypot(px-cx,py-cy)
  angle=atan2(py-cy,px-cx)
  if(primary){
   birth=.19+radius*.63+.38*b+.13*sin(angle*2+radius*7)+.16*d
   travel=1.18+.54*a
  }else{
   birth=1.77+.45*delay+.53*radius+jitter*.78
   travel=1.05+.57*d
  }
 }else if(min(r1,r2)<1.02+.47*e+.16*grain){
  kind=2
  const big=r1<r2,q=big?r1:r2
  cx=big?555:751;cy=big?416:627
  dist=hypot(px-cx,py-cy)
  angle=atan2(py-cy,px-cx)
  const spiralArm=sin(2*angle+q*8+.6*sin(angle*3))
  birth=(big?1.12:2.17)+.83*q+.4*spiralArm+jitter+.54*e
  travel=1.31+.62*a
 }else{
  kind=0
  const arch=abs(y-230-72*sin(x*.0084))
  const start=min(3.23+.82*abs(u-.52)+.8*(1-v),1.44+arch/79+1.5*abs(u-.43),3.1+band/105+u*.92)
  birth=start+jitter+.59*d-.27*grain
  travel=1.02+.76*e
  angle=atan2(dy/unit,dx/unit)
 }
 const spark=kind===1&&primary
 const leader=spark&&px===375&&py===692
 if(leader){birth=.10;angle=2.21;travel=1.84}
 const hue=spark||kind===1||c.sill>.1||kind===4&&a<.27
 const font=leader?4:floor((glyphSet.length-.01)*a)
 const last=leader?21.91:min(21.77,22.11-.25*b-.2*a-.54*grain-.24*eddy-(spark?.05:kind===1?.4:kind===2?.53:kind===4?1.58:kind===3?1.32:.89))
 c.f={px,py,cx,cy,angle,kind,dist,birth,travel,last,leader,spark,font,hue,
  reach:70+134*a,delta:(b-.5)*1.55,turn:TAU*e,
  size:leader?65:spark?12+24*d:kind===2?10+13*d:9+8*d,
  alpha:leader?1:spark?.56+.44*a:kind===2?.44+.44*a:.22+.51*a}
}
function makeGlyphs(){
 const ctx=surface(gx*glyphSet.length,gy)
 ctx.font='bold 48px Consolas, monospace'
 ctx.fillStyle='#fff';ctx.textAlign='center'
 const data=new Uint8Array(glyphSet.length*gx*gy)
 for(let i=0;i<glyphSet.length;i++){
  const m=ctx.measureText(glyphSet[i])
  ctx.fillText(glyphSet[i],i*gx+gx/2,gy/2+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)
  const pixels=ctx.getImageData(i*gx,0,gx,gy).data
  for(let j=0;j<gx*gy;j++)data[i*gx*gy+j]=pixels[j*4+3]
 }
 return data
}
// Bilinear mask sampling keeps thin stems stable between pixels as each letter lands.
function sprite(glyphs,id,x,y,size,opacity,r,g,b){
 if(opacity<.003)return
 const h=size*.5,w=h*gx/gy,step=gy/size
 const x0=max(0,ceil(x-w)),x1=min(width,ceil(x+w)),y0=max(0,ceil(y-h)),y1=min(height,ceil(y+h))
 if(x0>=x1||y0>=y1)return
 const src=id*gx*gy
 for(let j=y0;j<y1;j++){
  const sy=(j-y)*step+gy*.5,iy=floor(sy),v=sy-iy
  if(iy<0||iy>=gy-1)continue
  let p=(j*width+x0)*4
  for(let i=x0;i<x1;i++,p+=4){
   const sx=(i-x)*step+gx*.5,ix=floor(sx)
   if(ix<0||ix>=gx-1)continue
   const u=sx-ix,at=src+gx*iy+ix
   const a=opacity*mix(mix(glyphs[at],glyphs[at+1],u),mix(glyphs[at+gx],glyphs[at+gx+1],u),v)/255
   if(a>0){
    ink[p]+=a*r*(1-ink[p]/255)
    ink[p+1]+=a*g*(1-ink[p+1]/255)
    ink[p+2]+=a*b*(1-ink[p+2]/255)
   }
  }
 }
}
function flights(t,assets){
 const glyphs=assets.glyphs
 // The first letter sheds a short wisp of punctuation on the way to its star.
 if(t<2.4){
  for(let i=1;i<=35;i++){
   const delay=i/35
   const age=(t-.1-.52*delay)/1.84
   if(age<=0||age>=.92)continue
   const {turn,radius}=gather(2.21,3,age)
   const wind=(1-age)**2
   const a=turn+.14*delay*sin(5*age+i*3)
   const r=radius+wind*(35+(hash(i,759)-.5)*73*delay)
   const x=378.44+cos(a)*r,y=692.6+sin(a)*r*(1-.17*wind)
   const alpha=ease(0,.16,age)*ease(.9,.37,age)*(1-delay*.78)
   sprite(glyphs,i%5,x,y,10+16*wind,alpha,255,213,118)
  }
 }
 for(let i=0;i<N;i++){
  const f=cells[i].f
  if(t<f.birth||t>=f.last)continue
  const exiting=t>f.last-1.3
  if(!exiting&&t>f.birth+f.travel)continue
  const {px,py,cx,cy,angle,kind,dist,reach,delta,turn}=f
  let x=px,y=py,amp,size
  if(!exiting){
   const {age,ink,settle}=firstMark(t,f.birth,f.travel)
   const loose=1-age, weight=loose*loose
   if(kind===1||kind===2){
    const spin=gather(angle,dist,age)
    const a=spin.turn+weight*(f.leader?0:delta*.47)
    const radius=spin.radius+(f.leader?35:reach-123)*weight
    const radiusY=radius*(1-.17*weight)
    x=cx+cos(a)*radius;y=cy+sin(a)*radiusY
   }else{
    const side=weight*(46*sin(age*3.1+turn)+32*delta)
    x+=weight*(-reach*cos(angle))+side*sin(angle)
    y+=weight*(-reach*sin(angle))-side*cos(angle)
   }
   amp=f.alpha*ink*(1-settle)
   size=8+(f.size-8)*ease(.94,.16,age)
  }else{
   const out=release(t,f.last)
   const a=angle+(kind===1||kind===2?PI/2:0)+.28*sin(turn+t)+out.lift*.009
   x+=out.lift*cos(a);y+=out.lift*(sin(a)-.58)
   size=8+out.lift*(f.leader?.49:f.spark?.18:.078); amp=f.alpha*ease(0,13,out.lift)*out.ink*(f.spark?1:.75)
  }
  const p=i*3
  const r=f.hue?255:68+min(148,rgb[p]*.88)
  const g=f.hue?183+58*cells[i].fleck:130+min(115,rgb[p+1]*.77)
  const b=f.hue?68+94*cells[i].fleck:255
  sprite(glyphs,f.font,x,y,size,amp,r,g,b)
 }
}
// Follow strands of moving type along closely spaced streamlines through both curls.
function currents(t,assets){
 const air=ease(3.1,6.2,t)*ease(20,18,t)
 if(!air)return
 for(let j=0;j<1220;j++){
  const big=j<800, seed=hash(j,901), f=hash(j,915)
  const arm=j%11,rate=big?1.04:1.29
  const q=.17+.95*seed
  const phase=arm*TAU/11+hash(arm,29)*.49
  const angle=spiral(t,q,rate)+phase-q*3.7+(f-.5)*.44
  const r=q*(1+.081*sin(2*angle+q)+.04*sin(3*angle-2*q))
  const x=(big?555:751)+cos(angle)*r*(big?158:86)
  const y=(big?416:627)+sin(angle)*r*(big?176:105)
  const flow=ease(.15,.46,q)*ease(1.1,.87,q)
  const shimmer=.5+.5*cos(phase*4+q*11+f*2+t*1.7)
  const amp=air*flow*(.04+.51*shimmer*shimmer)*(.24+.76*hash(j,812))
  sprite(assets.glyphs,j%10,x,y,7+3*seed,amp,156,222,248)
 }
}
