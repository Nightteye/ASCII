// All scene objects emit characters, including highlights and shadows.
function blank(){tags.fill(0);lum.fill(0);hue.fill(0);symbol.fill(0)}
function dust(t){
 for(let n=0;n<570;n++){
  let f=rand(n+147),x=rand(n+28)*1080+12*sin(n+t),y=76+(rand(n+119)*1104+t*29*f+2208)%1104
  mark(x,y,n%13?'.':'+',.24+.44*rand(n+234),0,.45+f*.61)
 }
}
function branch(x,y,theta,len,seed){
 for(let n=0;n<len;n+=3){
  let q=n/len,a=theta+.25*q
  let X=x+cos(a)*n,Y=y+sin(a)*n
  mark(X,Y,'#',.57,1,1)
  for(let side of [-1,1]){
   let b=a+side*(.48+.91*rand(seed+n)),l=(.45+rand(n+seed+33))*(1-.69*q)*76
   for(let j=0;j<l;j+=5){
    mark(X+cos(b)*j,Y+sin(b)*j+8*(j/l)**2,cos(b)*sin(b)>0?'\\':'/',.23+.39*rand(n+seed+4)+.17*j/l,3,.86)
   }
  }
 }
}
function boughs(){
 for(let k=0;k<2;k++){
  let x=k*1080,a=k?Math.PI:0,s=k?-1:1
  branch(x,119,a+s*.09,498,47+k)
  branch(x,111,a+s*.54,414,83+k)
  branch(x,147,a+s*.98,321,29+k)
  branch(x,271,a+s*1.12,260,12+k)
 }
}
function glass(cx,cy,r,t,detail=true){
 area(cx-r-5,cy-r*1.32,cx+r+5,cy+r+5,(X,Y,i,j)=>{
  let u=(X-cx)/r,v=(Y-cy)/r,d=u*u+v*v
  if(v<-.978&&abs(u)<.154&&v> -1.129){
   set(i,j,.69+.24*cos(u*167)+.13*sin(v*113),abs(u)<.04?4:1,'#');return
  }
  if(d>1)return
  let z=sqrt(1-d),m=rand(i+j*C)
  let light=.18+.72*sat(.73*z-.47*u-.48*v)+.54*bell(z/.16)+.17*m
  let shine=bell((u+.43+.05*sin(t*2))/.15)*bell((v+.51)/.19)
  let edge=bell((z-.36)/.045)*sat(.5+u-v)
  let stripe=abs(v-.072*z)
  let a=Math.atan2(u,z)+.13*sin(t*2)
  let trim=detail&&(abs(stripe-.575)<.013||abs(stripe-.638)<.006||abs(stripe-.501-.028*cos(31*a))<.009)
  let col=trim?1:shine>.47||edge>.43?4:2
  set(i,j,trim?.93:light+shine*.59+edge*.42,col,trim?'*':'')
 })
}
function ornament(t,motif=true){
 dust(t)
 hangingGlass(t,540,141,1,motif)
}
const twigs=collectBranches()
function collectBranches(){
 capture=[]; boughs();let q=capture;capture=null
 // Short tips appear first. The long outer sprays only resolve when
 // the camera is close enough to separate their individual needles.
 return q.map(g=>({...g,edge:sat((abs(g.x-540)-396)/144)}))
}
function fir(t,u,center,foot,ratio,cam,H0,pan){
 const {lens,zoom,background}=homeward(u),time=t-14.45
 // Project the fixed knot first. The ball swings relative to this point.
 const scale=zoom*ratio/10,aim=ease(0,.93,lens)
 const ax=mix(center+96*ratio,540,aim),ay=mix(foot-348*ratio,718,aim)-577*scale
 const mid=ax-96*background*ratio,base=ay+577*scale+348*background*ratio
 const h=924*background*ratio,unit=background*ratio
 const exposure=1-ease(.39,1,lens)
 blank()
 if(exposure>0){
  pine(mid,base,h,2,false,t,1.59)
  pine(mid,base,h,0,false,t,1.48)
  area(mid-.028*h,base-.078*h,mid+.028*h,base+.006*h,(x,y,i,j)=>{
   let r=(x-mid)/h,v=(base-y)/h
   if(v<.005+.004*sin(r*169))set(i,j,.85,0,"*")
   else if(abs(r)<.021+.005*exp(-v*38))set(i,j,.36+.18*cos(480*r)+.12*rand(i),1,"|")
  })
  for(let n=0;n<48;n++){
   let v=.12+.71*rand(n+114),X=mid+(rand(n+16)-.5)*636*unit*(1-v)**.8,Y=base-v*h
   if(Math.hypot(X-(mid+96*unit),Y-(base-348*unit))>62*unit)bulb(X,Y,max(2,9*unit),n%3?2:1,lanterns(t+13.48,v)*(.72+.28*cos(t*2+n)))
  }
  for(let p=0;p<L;p++)if(hue[p]===3)lum[p]*=1.34

  // Defocus the distant needles as the glass fills the frame.
  // Keep every lamp at its own location on the tree.
  const swingPose=pendulum(time)
  for(let p=0;p<L;p++){
   let l=lum[p]
   if(l<.068)continue
   let X=2.5+p%C*5,Y=80+floor(p/C)*8
   let x=ax+(swingPose.x-540)*scale,y=ay+(swingPose.y-141)*scale
   if((X-x)**2+(Y-y)**2<(340*scale)**2)continue
   let light=hue[p]===1||hue[p]===2||hue[p]===4
   let v=l*exposure**(light?.83:1.6)
   let ch=symbol[p]?String.fromCharCode(symbol[p]):ramp[min(13,floor(l*12+rand(p)*1.7))]
   tag=light?1:5
   if(ch!==' ')mark(X,Y,ch,(.12+l*1.1)*v/l,hue[p],.79)
  }
  tag=0
  garland(cam,H0,pan,mid,base,unit,exposure)
  if(background<1.85&&t>.7){
   let lit=crown(t+13.48).arrival
   let apex=base-910*unit
   tag=4
   flake(mid,apex,(49+lit*30)*unit,.05*sin(t*2),lit)
   tag=0
   for(let n=0;n<380;n++){
    let k=sat((t-3.21-rand(n)*.63)/2.65),a=n*2.4
    if(k<=0||k>=1)continue
    let r=(32+420*rand(n+373))*k
    mark(mid+cos(a)*r,apex+sin(a)*r+395*k*k,'*',sin(Math.PI*k),n%3?1:4,.5+rand(n+98)*.7)
   }
  }
 }
 if(scale>.005)hangingGlass(time,ax,ay,scale,true)
 blank()
}

// Every point below is in the opening shot's coordinates relative to
// the knot at (540,141). Only the projection changes on the way in.
function hangingGlass(time,ax,ay,k,motif){
 const pose=pendulum(time)
 const x=ax+k*(pose.x-540),y=ay+k*(pose.y-141),r=340*k
 const inkScale=k**.63
 for(let g of twigs){
  let detail=ease(.19,.91,k)
  let taper=1-g.edge*(1-detail)
  let visibility=detail*taper
  let X=ax+k*(g.x-540)+Math.sign(g.x-540)*(1-k)*680,Y=ay+k*(g.y-141)
  mark(X,Y,g.ch,g.l*visibility,g.c,g.s*inkScale)
 }
 // This limb reaches the trunk behind the bauble, including at wide angle.
 for(let n=-1000;n<555;n+=4){
  let u=n/1000,shade=ease(-1,-.86,u)*(1-ease(.23,.55,u))
  let X=ax+n*k,Y=ay+k*(-99*u*u+31*u+13*sin(u*8))
  if(X<0||X>1080)continue
  mark(X,Y,"#",shade*.45,1,.97*inkScale)
  for(let d of [-1,1]){
   let len=(27+56*rand(n+98*d))*(1-.73*ease(0,.44,u))
   let slope=(.3+rand(n+83)*.62)*d
   for(let j=3;j<len;j+=5){
    let f=j/len,light=shade*(.17+.19*rand(n+132)+.14*f)
    mark(X+j*k,Y+k*j*(slope+.25*f),d>0?"\\":"/",light,3,.85*inkScale)
   }
  }
 }
 const loop=max(2.3,r*.033),cy=y-1.12*r-loop*.86
 const steps=Math.ceil(Math.hypot(x-ax,cy-loop-ay)/3)
 for(let j=0;j<=steps;j++){
  let u=j/steps
  mark(mix(ax,x,u),mix(ay,cy-loop,u),'|',.98,1,.6+.26*k)
 }
 for(let n=0;n<tau*loop;n+=2.65){
  let a=n/loop
  mark(x+loop*cos(a),cy+loop*sin(a),'o',.95,1,.47+.28*k)
 }
 mark(ax,ay,'@',1,1,.63+.37*k)
 mark(x,cy-loop,'@',1,4,.5+.38*k)
 blank()
 glass(x,y,r,time)
 display()
 if(!motif)return
 // Resolve the same filigree continuously, including its fine tips.
 let outer=capture
 capture=[]
 flake(540,630,148,pose.swing,1)
 let motifGlyphs=capture
 capture=outer
 for(let g of motifGlyphs){
  let fine=g.ch==='.'||g.ch==='+'
  let size=g.s*(fine?k**.82:k**.59)
  mark(x+(g.x-540)*k,y+(g.y-612)*k,g.ch,g.l,g.c,size)
 }
}
