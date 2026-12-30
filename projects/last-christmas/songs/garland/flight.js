let bass=0
function night(t,pan,H0){
 let moon=969-pan*.04,cy=H0-413
 for(let i=0;i<C;i++){
  let x=i*5+2.5,u=x+pan
  for(let j=0;j<R;j++){
   let y=80+j*8,v=y-H0+550,dx=(x-moon)/76,dy=(y-cy)/76,d=dx*dx+dy*dy
   let l=terrain(u,v)
   if(v<0||!l){
    l=.042+.12*bell((v-283)/172)+.17*exp(-d*.31)+.22*bell((d-1)*3)
    if(d<=1)l=lunar(dx,dy)
   }
   set(i,j,l)
  }
 }
 for(let n=0;n<330;n++){
  let u=rand(n+80)*1520-230,x=u-pan,v=rand(n+487)*620-272
  if(v>lineAt(u)||x<0||x>=1080)continue
  let y=H0-550+v
  if(y<76||y>=1180)continue
  set(floor(x/5),floor((y-76)/8),.35+.55*rand(n+44)+.12*sin(t*2+n),4,n%13?'.': '+')
 }
}
function ground(t,cam,H0,pan){
 let {height,z,x}=cam
 for(let j=R-1;j>=0;j--){
  let depth=j*8+80-H0+(cam.offset||0)
  if(depth<=0)break
  let v=(depth-(cam.offset||0))/860,si=cam.si||0,co=cam.co??1
  let dist=height/(si+v*co),Z=z+dist*(co-v*si)
  if(Z>140)continue
  for(let i=0;i<C;i++){
   let X=x+(i*5+2.5-540+pan)*dist/860
   let k=i+j*C,r=rand(k),f=grain(X*1.4,Z*2)
   {
    let trail=X+1.34*cos(Z*.243),d=abs(abs(trail)-1.3)
    let shore=ease(2.3,4.1,abs(X))
    let shade=.41+.14*noise(Z*.18+X*.12)+.065*f+.055*r+.27*shore
    shade-=.08*bell(trail*.54)
    let light=bell((abs(X)-5)/2.3)*(bell((Z-16)/3)+bell((Z-28)/3))
    for(let post of [13,23,33]){
     let radius=((abs(X)-3.55)**2+(Z-post)**2)/5
     light+=.75*exp(-radius)
    }
    set(i,j,shade+.36*light,light>.15+.54*r?4:0)
   }
  }
 }
}
function fence(cam,H0,pan,t){
 for(let side of [-1,1]){
  for(let n=side===1?65:0;n<280;n++){
   let z=32-n*.085,s=860/((z-cam.z)*(cam.co??1)+cam.height*(cam.si||0))
   if(s<=0||s>800)break
   let x=540-pan+(side*4.2-cam.x)*s,y=H0+(cam.height*(cam.co??1)-(z-cam.z)*(cam.si||0))*s
   if(x< -40||x>1120)continue
   if(n%4===0){
    area(x-.058*s,y-1.35*s,x+.058*s,y,(X,Y,i,j)=>set(i,j,Y<y-1.26*s?.96:.37,Y<y-1.26*s?0:1,'|'))
   }
   for(let a of [.36,.94]){
    area(x-.042*s,y-(a+.14)*s,x+.042*s,y-a*s,(X,Y,i,j)=>set(i,j,Y<y-(a+.1)*s?.9:.32,Y<y-(a+.1)*s?0:1,'='))
   }
   if(n%16===0)bulb(x,y-1.41*s,4+s*.037,n%48?1:2)
  }
 }
}
function scene(t,tilt){
 let cam={...glide(t),...lift(t)}, {z,x,height,horizon}=cam
 let pan=-128*ease(4.1,-1,t)+34*sin(t*1.16)*ease(-1,1.8,t)
 let H0=mix(horizon,630+(15.5-height)*860/max(2,106-z),ease(18,25,t))
 let focus=ease(22,34,clockTime),fade=1-ease(35,40.4,clockTime)
 if(t>=3.85){
  let u=sat((t-3.85)/16.65),k=approach(u),v=ease(0,1,k)
  cam.z=z=mix(15.4,37-860*11.5/924,k)
  cam.x=x=mix(glide(3.85).x,1.15,v)-.58*sin(k*Math.PI)
  cam.height=height=mix(lift(3.85).height,4.55,v)
  pan=mix(34*sin(3.85*1.16)-128*ease(4.1,-1,3.85),2.5*924/11.5,v)+55*sin(Math.PI*k)
  H0=mix(lift(3.85).horizon,1102-4.55*924/11.5,v)
 }
 if(tilt){cam=tilt.cam;pan=tilt.pan;H0=tilt.H0;({z,x,height}=cam)}
 let si=cam.si||0,co=cam.co??1
 cam.offset=860*si/co
 night(t,pan,H0+cam.offset)
 let tree,mirrored=false
 for(let o of objects){
  if(o.z<=z+.8)continue
  if(!mirrored&&o.z<56){ground(t,cam,H0,pan);mirrored=true}
  let scale=860/((o.z-z)*co+height*si),X=540-pan+(o.x-x)*scale,Y=H0+(height*co-(o.z-z)*si)*scale,h=o.h*scale*co
  if(abs(X-540)>560+1.25*h)continue
  if(o.kind==="tree"){
   tree={X,Y,h}
   continue
  }
  if(o.kind==='house'||o.kind==='bell')chalet(o,cam,H0,pan,t)
  else pine(X,Y,h,o.id,o.kind==='tree',t)
 }
 if(!mirrored)ground(t,cam,H0,pan)
 if(z<32)fence(cam,H0,pan,t)
 lanternRow(cam,H0,pan,t)
 // A drooping line of lamps marks the last gate before open water.
 if(z<24.7){
  let s=860/((25-z)*co+height*si),mid=540-pan-x*s,raise=2.8*ease(16,0,z)
  let gate=H0+((co-1)*height-(25-z)*si)*s
  for(let sign of [-1,1]){
   let post=mid+sign*4.2*s
   area(post-.081*s,gate+(height-9.83-raise)*s,post+.081*s,gate+height*s,(X,Y,i,j)=>set(i,j,.45,1,'|'))
  }
 }
 tag=0
 let previous=ctx.globalAlpha
 if(tree){
  let {X,Y,h}=tree
  area(X-h*.51,Y-h*1.07,X+h*.51,Y+h*.06,(px,py,i,j)=>{
   let v=(Y-py)/h,w=(1-sat(v))**.78*(.33+.035*cos(48*v))
   let cover=ease(w+.11,w-.04,abs(px-X)/h)*ease(1.05,.93,v)*ease(-.02,.11,v)
   lum[i+j*C]*=1-.985*cover
  })
 }
 ctx.globalAlpha*=fade*(1-.76*focus)
 display()
 ctx.globalAlpha=previous
 if(tree){
  let {X,Y,h}=tree
  roots(X,Y,h/924,fade)
  fir(clockTime-30,sat((clockTime-36.7)/6.1),X,Y,h/924,cam,H0,pan)
 }
 ctx.globalAlpha=previous*fade

 for(let n=0;n<450;n++){
  let q=rand(n+310),s=.32+q*q*1.17
  let X=(rand(n+916)*1600+3200-54*t*s+35*sin(t*1.6+n)-x*16*s-pan)%1600-260
  let Y=((rand(n+712)*1290+3870+74*t*s+height*17*s+H0-590)%1290+1290)%1290
  mark(X,Y,n%15?n%3?'.':'+':'*',.27+.47*q,0,s)
 }
 ctx.globalAlpha=previous
 if(fade<1){ctx.globalAlpha=1-fade;dust(clockTime-44.45);ctx.globalAlpha=previous}
}
function flake(x,y,r,spin,alpha){
 let old=ctx.globalAlpha
 if(r>100){
  for(let n=0;n<490;n++){
   let radius=(.2+rand(n+12)*1.84)*r
   let a=n*2.4+spin*.35
   mark(x+cos(a)*radius,y+sin(a)*radius,n%7?'.':'+',alpha*ease(100,300,r)*(.31+.54*rand(n+77)),0,.9)
  }
 }
 ctx.globalAlpha=old*alpha
 for(let n=0;n<6;n++){
  let a=tau*n/6+spin
  function arm(u,v,b,len,w){
   let steps=max(1,Math.ceil(len*r/4))
   for(let j=0;j<=steps;j++){
    let X=x+r*(u+cos(b)*len*j/steps),Y=y+r*(v+sin(b)*len*j/steps)
    mark(X,Y,j%3?'*':'@',1,4,min(1.3,.8+r*.002))
    if(r>85)for(let d of [-1,1])mark(X+sin(b)*d*w,Y-cos(b)*d*w,'+',.82,1)
   }
  }
  arm(0,0,a,1,7)
  for(let k of [.22,.53,.74])for(let d of [-1,1])arm(cos(a)*k,sin(a)*k,a+d*1.04,k===.53?.33:.2,5)
  if(r>65){
   for(let d of [-1,1]){
    let b=a+d*1.04
    for(let k of [.12,.235]){
     let X=cos(a)*.53+cos(b)*k,Y=sin(a)*.53+sin(b)*k
     arm(X,Y,b-d*.92,.092,3)
     arm(X,Y,b+d*.92,.07,3)
    }
    arm(cos(a)*.9,sin(a)*.9,b,.073,3)
   }
  }
  if(n===0&&r>100){
   for(let k=0;k<6;k++){
    let q=(k+.5)*tau/6+spin
    let R=r*(.64+.05*sin(6*q+spin*8))
    for(let j=-4;j<=4;j++){
     mark(x+cos(q)*R+5*j,y+sin(q)*R,j?'=':'@',.85,4)
     mark(x+cos(q)*R,y+sin(q)*R+6*j,'+',.97,4)
    }
   }
  }
  mark(x+r*cos(a),y+r*sin(a),'*',1,4,1.8)
 }
 ctx.globalAlpha=old
}

// Cast iron lamps, lit panes and caps of drifting snow.
function lanternRow(cam,H0,pan,t){
 for(let z of [33,23,13])for(let side of [-1,1]){
  if(cam.z>=z-.6||side===1&&z===33)continue
  let s=860/((z-cam.z)*(cam.co??1)+cam.height*(cam.si||0)),x=540-pan+(side*3.64-cam.x)*s,y=H0+(cam.height*(cam.co??1)-(z-cam.z)*(cam.si||0))*s
  if(x<-.66*s||x>1080+.66*s)continue
  area(x-.74*s,y-4.15*s,x+.74*s,y,(X,Y,i,j)=>{
   let a=(X-x)/s,b=(y-Y)/s,d=abs(a)
   let width=.085+.14*ease(.59,0,b)+.068*bell((b-2.68)*15)
   if(b<2.79&&d<width)set(i,j,d>width*.64?.55:.16,0,'|')
   if(b>2.76&&b<3.5&&d<.206+(b-2.76)*.142){
    let bar=d>.17+(b-2.76)*.142||abs(d-.098)<.02||b<2.84
    set(i,j,bar?.19:.95+.05*sin(t*4),bar?0:d<.12?4:1,bar?'|':'@')
   }
   if(b>=3.48&&d<.4&&b+.87*d<3.875)set(i,j,b+.87*d>3.76?.98:.19,0,'#')
   if(b>3.8&&b<4.01&&d<.036)set(i,j,.84,1,'|')
   if(b<.24+.055*noise(a*7)-.22*d&&d<.54)set(i,j,.8,0,'#')
   let bloom=.45*exp(-5*(d*d+(b-3.14)**2))
   if(bloom>.042&&d>.286&&lum[i+j*C]<bloom)set(i,j,bloom,1,'+')
  })
 }
}
