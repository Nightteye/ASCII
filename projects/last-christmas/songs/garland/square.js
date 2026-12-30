// The engraving and the street plan share the same branching ratios.
const lanes=[],cottages=[]
for(let n=0;n<6;n++){
 const a=.52+n*tau/6
 function street(x,z,b,len,width,homes){
  let c=cos(b),s=sin(b)
  for(let i=0;i<len;i+=.77){
   for(let j=-width;j<=width;j++){
    let lamp=abs(j)===width&&Math.round(i/.77)%4===0
    lanes.push([x+c*i-s*j,z-s*i-c*j,lamp?'@':j?'*':'+',lamp?1:.48+.23*rand(lanes.length),lamp?1:j?0:4])
   }
  }
  if(homes)for(let i=7;i<len-1;i+=9.5)for(let side of [-1,1]){
   if((Math.round((i-7)/9.5)%2?1:-1)!==side)continue
   let d=side*(width+3.3+.7*rand(cottages.length))
   cottages.push({x:x+c*i-s*d,z:z-s*i-c*d,h:3.05+rand(cottages.length),id:100+cottages.length,kind:'house'})
  }
 }
 street(0,52,a,86,2,n!==1)
 for(let k of [.22,.53,.74,.9])for(let side of [-1,1]){
  let b=a+side*1.04,x=86*k*cos(a),z=52-86*k*sin(a)
  street(x,z,b,k===.53?28.38:k===.9?6:17.2,1,k!==.9)
  if(k===.53)for(let d of [.12,.235])for(let sign of [-1,1])
   street(x+86*d*cos(b),z-86*d*sin(b),b+sign*.92,7,0,false)
 }
}
function fly(t){
 let {turn,pitch,range}=descent(t),si=sin(pitch),co=cos(pitch)
 let cam={x:glide(-1).x*turn,z:52-range*co,height:3.24*turn+range*si,si,co}
 let pan=-128*turn,H0=615+41*turn
 function point(x,z,h=0){
  let Z=z-cam.z,V=cam.height-h,S=860/(Z*co+V*si)
  return [540-pan+(x-cam.x)*S,H0+(V*co-Z*si)*S,S]
 }
 let reveal=ease(4.5,5.98,t),join=ease(9.65,10.5,t)
 dust(t-4.5)
 ctx.globalAlpha=reveal
 blank()
 if(si<.75)night(t,pan,H0+860*si/co)
 for(let j=0;j<R;j++){
  let v=(80+j*8-H0)/860
  if(si+v*co<=0)continue
  let dist=cam.height/(si+v*co),Z=cam.z+dist*(co-v*si)
  if(Z>140&&turn>.60)continue
  for(let i=0;i<C;i++){
   let X=cam.x+(i*5+2.5-540+pan)*dist/860
   let r=Math.hypot(X,Z-52),g=grain(X*.37,Z*.37)
   let snow=.42+.14*noise(Z*.18+X*.12)+.07*g+.25*ease(2.3,4.1,abs(X))
   let woodland=(.12+.16*g+.07*noise(r*.55))*ease(103,71,r)
   set(i,j,mix(woodland,snow,ease(.42,.99,turn)),0)
  }
 }
 display()
 for(let [x,z,ch,l,c] of lanes){
  let [X,Y,S]=point(x,z)
  if(S>0&&S<80)mark(X,Y,ch,l*(1-ease(.4,.86,turn)),c,min(1.24,.15+S*.14))
 }
 blank()
 for(let o of cottages){
  let [X,Y,S]=point(o.x,o.z)
  if(S<0||S>45||abs(X-540)>560+5*S||abs(Y-620)>580+6*S)continue
  chalet(o,cam,H0,pan,t)
 }
 ctx.globalAlpha*=1-ease(.24,.72,turn)
 display()
 ctx.globalAlpha=reveal
 blank()
 for(let o of objects){
  let [X,Y,S]=point(o.x,o.z),h=o.h*S
  if(o.z>130&&turn<.54)continue
  if(S<=0||S>100||abs(X-540)>560+1.25*h||Y-h>1184||Y<60)continue
  if(o.kind==='house'||o.kind==='bell')chalet(o,cam,H0,pan,-1)
  else if(co>.05)pine(X,Y,h*co*(o.z>130?ease(.54,.68,turn):1),o.id,false,-1,o.kind==='tree'?1.48:1)
 }
 display()
 garland(cam,H0,pan,0,0,0,1)

 ctx.globalAlpha=1
 if(reveal<1)flake(540,615,860*86/range,.52,1-reveal)
 if(join>0){
  ctx.globalAlpha=join
  ctx.fillStyle="#030712";ctx.fillRect(0,0,W,H)
  scene(-1,{cam,H0,pan})
  ctx.globalAlpha=1
 }
}
let clockTime=0
function roots(x,y,k,fade){
 // Horizontal snow ridges share the projection of the trunk.
 for(let i=0;i<3600;i++){
  let r=sqrt(rand(i+371)),a=i*2.39996
  let dx=406*r*cos(a),dy=60*r*sin(a)
  let shade=(.34+.78*rand(i+94))*(1-r*r)*fade
  let shadow=bell(dx/148)*bell(dy/33)
  mark(x+dx*k,y+(dy+5*noise(dx*.04))*k,i%4?'=':'*',shade*(1-.91*shadow),0,.47+.32*k)
 }
}

// Each bulb, wire link and glint has one immutable address along the string.
const strand=Array.from({length:1501},(_,i)=>({
 index:i/1500, lamp:i%15===0, color:[4,1,2,1,4][floor(i/15)%5],
 glyph:i%15===0?'@':i%3?'*':'+',seed:rand(i+901)
}))
function garland(cam,H0,pan,mid,base,unit,exposure){
 let t=clockTime,si=cam.si||0,co=cam.co??1
 let raise=2.8*ease(16,0,cam.z)
 let s=860/((25-cam.z)*co+cam.height*si)
 let gx=540-pan-cam.x*s,gy=H0+(cam.height*co-(25-cam.z)*si)*s
 let loose=ease(15,20.4,t)
 let left=mix(gx-4.2*s,mid-389,loose),top=mix(gy-(9.6+raise)*s,218,loose)
 if(t>20.4){left=mid-389;top=218}
 for(let g of strand){
  let q=relay(t,g.index),x,y,depth=1
  let moving=ease(-.24,.16,q)
  if(q<=0){
   let u=-1-2*q
   x=left+4.2*(u+1)*s
   y=top+1.03*(1-u*u)*s
  }else if(q<1){
   // Free end folds back on itself, then falls into the first turn.
   let v=1-q,dx=mid+185.23*unit,dy=base-87.42*unit
   let ax=max(43,left-157),ay=top-46
   let bx=mid-430*unit-150,by=dy+35*unit
   x=v*v*v*left+3*v*v*q*ax+3*v*q*q*bx+q*q*q*dx
   y=v*v*v*top+3*v*v*q*ay+3*v*q*q*by+q*q*q*dy
  }else{
   let level=sat((q-1)/5),{angle:a,radius:r,depth:z}=ribbon(level)
   x=mid+unit*r*sin(a);y=base-unit*(110+752*level-27*z)
   depth=ease(-.37,-.02,z)
  }
  if(depth<.02||x<-60||x>1140||y<30||y>1230)continue
  let lamp=g.lamp,head=g.index===0,hot=bell((t-13.65-g.index*2.5)*2)
  let size=mix(min(1.22,.38+s*.009),.85+.35*unit,moving)
  let power=exposure*depth*(.78+.12*cos(t*4+g.index*97)+bass*.18)
  let bead=ease(-.14,.77,q)
  let major=floor(g.index*100+.5)%5===0
  let c=lamp?(major?[1,2,1,4][Math.round(g.index*20)%4]:g.color):1
  let width=mix(.15,1,moving)
  if(!major&&lamp)power*=.35+.65*bead
  if(!lamp)power*=.56+.44*bead
  mark(x,y,g.glyph,power*(lamp?1.3:.82),c,size*(lamp?1.22:.81))
  if(!lamp){
   let d=(g.seed-.5)*14*width
   mark(x,y+d,g.glyph,power*.58,c,size*.75)
   continue
  }
  let lead=head?ease(12.6,13.7,t)*(1-ease(30.6,31.6,t)):0
  let rad=(4+size*3.8)*(1+lead*1.3+.29*hot)*(major?1.12:.16+.84*bead)
  for(let j=0;j<22;j++){
   let a=j*2.4,r=rad*sqrt(j/22)
   mark(x+r*cos(a),y+r*sin(a),j<5?'@':'*',power*(1.08-j*.032),j<3?4:c,size*.86)
  }
  if(lead>0)for(let j=-6;j<=6;j++)for(let d of [0,1]){
   mark(x+j*7*d,y+j*7*(1-d),'+',lead*depth*(1-abs(j)/7),4,1.35)
  }
 }
}
