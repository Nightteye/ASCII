// Time is in seconds, independent of the aurora's magnetic field.
// Each journey starts just outside the top of the camera. The clock
// wraps during the idle interval after landing, never during flight.
function createSnow(atlas) {
 const {sin,cos,PI,exp,floor,min,max,hypot}=Math
 const width=1080, height=1296, period=25
 let seed=761174
 function random(){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0
  return seed/4294967296
 }
 const flakes=Array.from({length:139},(_,i)=>{
  const z=random()
  const foreground=z>.70
  const y=foreground ? 1324 : 952+433*z+random()*27
  const duration=21.5-11*z+random()*1.3
  const land=(i+random())*period/139
  const a=random()*2*PI
  const sway=6+random()*8+z*7
  const speed=1.05+random()*.97
  const x=-60+random()*1200
  const glyph=z<.34?240:(z<.69?241:(random()<.72?243:242))
  const opacity=(.50+z*.44)*(.83+random()*.17)
  return {x,y,z,land,duration,a,sway,speed,glyph,opacity}
 })
 function position(f,age){
  const {x,y,a,z,duration,sway,speed}=f
  const wind=2*PI*(age+f.land)/period
  const h=(y+24)/duration
  const dx=age*(-5-8*z)+sway*(sin(age*speed+a)-sin(a))
  const flow=(21+25*z)*(cos(wind*2+z)-cos(4*PI*f.land/period+z))
  const flutter=2.4*(sin(a+age*speed*2)-sin(a))
  return [x+dx+flow, y+age*h+flutter]
 }
 // Splat the font mask at fractional pixel coordinates so the glyph
 // drifts continuously, even when crossing a boundary on the text grid.
 const veil=atlas?new Uint8Array(width*height):null
 const touched=[]
 const coverage=atlas?new Float32Array(width*height):null
 function stamp(cx,cy,g,opacity,scale){
  function add(x,y,w){
   if(w<=0||x<0||y<0||x>=width||y>=height)return
   const k=y*width+x
   if(coverage[k]===0)touched.push(k)
   coverage[k]+=w
  }
  for(let j=0;j<12;j++)for(let i=0;i<8;i++){
   const ink=opacity*scale*atlas[4*(2048*j+8*g+i)]
   if(!ink)continue
   const px=cx+(i-3.5)*scale,py=cy+(j-5.5)*scale
   const x=floor(px),y=floor(py),fx=px-x,fy=py-y
   add(x,y,ink*(1-fx)*(1-fy))
   add(x+1,y,ink*fx*(1-fy))
   add(x,y+1,ink*(1-fx)*fy)
   add(x+1,y+1,ink*fx*fy)
  }
 }
 // Tiny, short-lived disturbances on exposed water only.
 function impact(f,age,rings){
  if(f.y>=height||f.x<0||f.x>=width)return
  const x=f.x/8-.5,y=f.y/12-.5,d=(y-76)/32
  const radius=(2.8+2.2*d)*Math.pow(age,.68)
  const gain=(1-age/1.2)*f.opacity*(.40+.42*d)*min(1,age*12)
  for(let j=max(76,floor(y-3));j<=min(107,y+3);j++)
   for(let i=max(0,floor(x-7));i<=min(134,x+7);i++){
    const delta=hypot(i-x,(j-y)/(.20+.16*d))-radius
    const k=4*(135*j+i)
    rings[k+1]=max(rings[k+1],255*gain*exp(-delta*delta))
    rings[k+2]=max(rings[k+2],255*gain*exp(-(delta+1.3)*(delta+1.3)))
   }
 }
 // Branch endpoints match bough() in Winter.js. A release has a cluster
 // of grains, a crumbling lip, and a smaller fall from the lower bough.
 // Different rest lengths and release times keep flakes from moving in lockstep.
 const boughs=[
  {start:.98, x:137,y:470,side:1,length:60,rise:31,catchY:575, depth:1,  slips:[0,.11,.31]},
  {start:6.02,x:1000,y:691,side:-1,length:42,rise:35,catchY:806,depth:.72,slips:[0,.17]},
  {start:11.13,x:283,y:745,side:1,length:63,rise:34,catchY:884,depth:.94,slips:[0,.065,.24,.28]},
  {start:17.65,x:155,y:578,side:1,length:79,rise:42,catchY:718,depth:1,slips:[0,.27,.40]},
  {start:22.38,x:364,y:824,side:1,length:32,rise:24,catchY:935,depth:.63,slips:[0,.08]}
 ]
 function smooth(lo,hi,v){
  const s=max(0,min(1,(v-lo)/(hi-lo)))
  return s*s*(3-2*s)
 }
 function surface(b,back){
  const q=back/b.length
  return b.y-b.rise*(q-.20*sin(PI*q))
 }
 function signed(a){return (random()-.5)*2*a}
 for(const b of boughs){
  b.particles=[]
  // A few grains run ahead of the lip. Each little piece holds together
  // for a different distance before gravity separates it into grains.
  for(let i=0;i<b.slips.length;i++){
   const back=3+i*6.3+random()*3
   const x=b.x-b.side*back,y=surface(b,back)-5
   const vx=(12+random()*15)*b.side, split=.14+.13*random()
   const g=870*b.depth
   for(let j=0;j<23;j++){
    const heavy=j<4,loose=j>16
    b.particles.push({
     x:x+signed(5.4),y:y+signed(3),vx,split:loose?0:split,
     time:b.slips[i]+(loose?signed(.18):.026*random()),
     speed:heavy?325+signed(35):67+random()*100,
     scatter:signed(heavy?21:43), flutter:random()*6.28,
     size:(heavy?1.06: .77+random()*.32)*(.72+.28*b.depth),
     glyph:heavy?(j%2?243:241):(j%4===0?243:240),
     gain:(heavy?.81:.58)*(.65+.35*b.depth),
     end:b.catchY+signed(14),g,heavy
    })
   }
  }
  // Small contacts with lower needles dislodge a second dusting.
  if(b.depth>.8)for(let j=0;j<21;j++){
   b.particles.push({x:b.x+b.side*6+signed(9),y:b.catchY+signed(4),
    time:.59+random()*.24,vx:b.side*9+signed(15),speed:68+signed(28),
    size:.97,g:385,scatter:signed(23),split:0,flutter:random()*6.28,
    gain:.51,glyph:j%6===0?243:240,end:b.catchY+56+signed(24)})
  }
 }
 // The spare red channel changes the load on the actual branch cells.
 // Once the snow has slipped away the needles show through until it refills.
 function loadBranch(b,age,grid){
  for(let j=floor((b.y-34)/12);j<=floor(b.y/12);j++){
   for(let i=floor((b.x-36)/8);i<=floor((b.x+36)/8);i++){
    const back=(b.x-8*i-4)*b.side
    if(back< -3||back>31)continue
    const dist=(12*j+6-surface(b,back)+6)/8
    const weight=exp(-dist*dist)*(1-smooth(16,31,back))
    const lost=smooth(.011*back,.011*back+.16,age)*(1-smooth(3.2,21,age))
    grid[4*(135*j+i)]=Math.round(255*weight*(1-lost))
   }
  }
 }
 function shed(t,grid){
  for(const b of boughs){
   const age=(t-b.start+period+.4)%period-.4
   if(grid)loadBranch(b,age,grid)
   if(!atlas||age<-.25||age>4.5)continue
   for(const q of b.particles){
    const a=age-q.time
    if(a<=0)continue
    // Use the same position and velocity on either side of the fracture.
    const intact=min(a,q.split),free=a-intact
    const drag=q.g/q.speed
    const fall=.5*q.g*intact*intact+q.speed*free+
      (q.g*intact-q.speed)*(1-exp(-drag*free))/drag
    const side=q.vx*(1-exp(-2.6*a))/2.6+
      q.scatter*(1-exp(-2.1*free))/2.1
    const sway=(sin(4.8*free+q.flutter)-sin(q.flutter))*min(1,free*3)
    const X=q.x+side+sway*(q.heavy?1:4)
    const Y=q.y+fall
    const fade=smooth(0,.14,a)*(.50+.50*smooth(.05,.31,a))*(1-smooth(q.end-29,q.end+1,Y))*
     (1-smooth(1.12,2.24,a))
    if(fade>.001)stamp(X,Y,q.glyph,q.gain*fade,q.size)
   }
  }
 }
 // Moving type sits on a continuous path. Each glyph in the wake keeps
 // the brightness the head had when it passed, then fades in place.
 const meteors=[
  [3.20,.64,914,105,-181,103,.88],
  [8.34,.48,33,270,145,61,.76],
  [14.32,.86,1008,36,-224,144,1],
  [19.86,.56,906,342,125,105,.80],
  [24.03,.54,607,16,-146,65,.94]
 ]
 function shootingStars(t){
  for(const [start,duration,x,y,dx,dy,power] of meteors){
   const age=t-start,life=duration*.34
   if(age<0||age>duration+life)continue
   const len=hypot(dx,dy)
   const intensity=u=>power*smooth(0,.18,u)*(1-smooth(.57,1,u))
   for(let lag=life;lag>0;lag-=duration*2.45/len){
    const u=(age-lag)/duration
    if(u<=0||u>=1)continue
    const fade=1-lag/life
    stamp(x+dx*u,y+dy*u,240,intensity(u)*fade*fade*.94,.94)
   }
   const u=age/duration
   if(u<1){
    const level=intensity(u)
    stamp(x+dx*u,y+dy*u,243,level,1.06)
    stamp(x+dx*u,y+dy*u,240,level,1.18)
   }
  }
 }
 function draw(t,rings,frame){
  for(const k of touched){coverage[k]=0;veil[k]=0}
  touched.length=0
  if(rings)rings.fill(0)
  t=(t%period+period)%period
  for(const f of flakes){
   const age=(t-f.land+2*period-1.3)%period-period+1.3
   if(age>=0){
    if(rings&&age<1.2)impact(f,age,rings)
    continue
   }
   if(!atlas||age < -f.duration)continue
   const [x,y]=position(f,age)
   if(x< -6||x>width+6||y< -8||y>height+8)continue
   const shine=.92+.08*sin(age*2.4+f.a)
   const scale=1+.44*max(0,(f.z-.69)/.31)
   stamp(x,y,f.glyph,f.opacity*shine*min(1,-age*8),scale)
  }
  shed(t,rings)
  if(atlas)shootingStars(t)
  for(const k of touched){
   const alpha=veil[k]=min(255,Math.round(coverage[k]))
   if(!frame)continue
   const u=alpha/255,i=k*4
   frame[i]+=(218-frame[i])*u
   frame[i+1]+=(239-frame[i+1])*u
   frame[i+2]+=(255-frame[i+2])*u
  }
  return veil
 }
 return {draw,flakes,position}
}
