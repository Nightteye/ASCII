function camera(t){
 const {drift:d,lean,focus}=distance(t)
 const scale=.84+.66*d+.19*focus
 const x=530+193*lean+115*d-56*focus
 const y=590+48*lean-54*d
 return {x,y,scale,focus,d}
}
// The pupil is also the aperture through which the camera passes.
function portrait(x,y,u,v,z,lid,light,seed){
 if(u<0||u>639||v<0||v>639)return
 const a=u-315,b=v-184,ax=abs(a),ay=abs(b)
 const arch=max(0,1-(a/33)**2),top=-11*arch*lid,bottom=9*arch+.5
 const upper=lerp(bottom,top,lid)
 let i=3*(floor(u)+640*floor(v)),r=img[i],g=img[i+1],bl=img[i+2],p=3
 if(z<6&&v>1&&v<638&&u>1&&u<638){
  const f=ease(6,1,z)*.7
  r=lerp(r,(img[i-3]+img[i+3]+img[i-1920]+img[i+1920])*.25,f)
  g=lerp(g,(img[i-2]+img[i+4]+img[i-1919]+img[i+1921])*.25,f)
  bl=lerp(bl,(img[i-1]+img[i+5]+img[i-1918]+img[i+1922])*.25,f)
 }
 let level=1-(.26*r+.61*g+.13*bl)/255
 let ch
 if(ax<34&&ay<13){
  level=.02
  if(abs(b-upper)<max(1.03,2.3/z)||abs(b-bottom)<max(.73,1.7/z)){level=.99;ch=abs(a)<11?'=':a*(b-3)>0?'/':'\\'}
  if(b>upper&&b<bottom&&a*a+b*b<165){
   level=.99
   if(hypot(a,b*1.35)<2.05*light){p=2;level=.96;ch='#'}
  }
 }else{
  if(z>3){level=lerp(level,1-sample(u,v)/255,ease(3,7,z))}
  if(z<5){
   const q=1.74/z
   const m=1-min(r,sample(u+q,v),sample(u-q,v),sample(u,v+q),sample(u,v-q))/255
   level=max(level,m*.71*ease(5,3,z))
  }
  if(r-bl>17&&r>69){p=r>188?5:4;level=max(.37,level+.16)
   if(p===4){
    if(r<100){p=3;level=.89}
    const dx=sample(u+1.7,v)-sample(u-1.7,v),dy=sample(u,v+1.7)-sample(u,v-1.7)
    ch=abs(dx)<abs(dy)*.45?'=':abs(dy)<abs(dx)*.5?'|':dx*dy>0?'/':'\\'
    if(r<130)ch='%'
   }
  }
 }
 if(level<.066)return
 const ramp=" .,:;+xXX%##WM@@"
 if(level>.86&&p===3)mark(x+.8,y+1.7,'M',1,3,1.04)
 mark(x,y,ch||ramp[min(15,floor(level*15+seed*1.85))],p===4?.10+seed*.25:p===5?.35+seed*.35:1,p,level>.79?.98:.87)
}
function scenery(t,cam){
 const {scale:z,zoom,home}=passage(t),{lid,glint}=opening(t)
 const {x:wx,y:wy,scale:s,focus}=cam
 const sky=zoom>.9999,light=glint*(1-home)
 const px=532+8*ease(0,.4,zoom),py=326+224*ease(0,.57,zoom)
 const mag=z*1.67,open=ease(1.65,4.7,z)
 const ringAge=t-39.33
 const cx=wx,cy=wy+94*s
 const wt=wy-94*s
 const phase=ease(0,.52,zoom)
 const cx0=lerp(320,315,phase),cy0=lerp(320,184,phase)
 const fx=lerp(540,px,phase),fy=lerp(555,py,phase)
 // The warm catchlight stays pinned to the window throughout the dive.
 const portX=fx+(315-cx0)*mag,portY=fy+(184-cy0)*mag
 const fill=ease(.16,.79,zoom)
 const ratio=lerp(.055*z,1,fill)
 const gx=lerp(portX,wx,fill),gy=lerp(portY,wt,fill)
 const horizon=gy+94*s*ratio,scale=s*ratio
 const iris=ease(39.91,41.3,t)
 const paper=1-ease(.67,.921,zoom)
 ctx.fillStyle='rgb('+[5+250*paper,10+239*paper,21+217*paper].join(',')+')';ctx.fillRect(0,0,1080,1110)
 const {bass}=current(t)
 for(let j=0;j<159;j++){
  const y=j*7+2,v=cy0+(y-fy)/mag
  const dy=(y-horizon)/scale,waterline=dy>0,depth=clamp(abs(dy)/565)
  const phaseY=dy*.137+t*1.29,drift=sin(phaseY)+.45*cos(phaseY*2.3)
  const row=noise(dy*.21+t*.83),long=water(t,depth)
  for(let i=0;i<216;i++){
   const x=2.5+5*i,u=cx0+(x-fx)/mag,seed=hash(j*216+i)
   const da=(u-315)/13.42,db=(v-184)/10.33
   const radius=da*da+db*db*.66
   const inside=(v-184)>-10.72*(1-((u-315)/33)**2)&&(v-184)<8.97*(1-((u-315)/33)**2)
   if(!sky&&(radius>1||!open||!inside)){
    portrait(x,y,u,v,z,lid,light,seed);continue
   }
   let a=(x-gx)/scale,b=abs(dy),wave=0,crest=0,delta=0
   if(waterline){
    const d1=sin(a*.026+phaseY)*.4+sin(a*.011-phaseY*.57)*.49
    wave=(row*1.4+d1+drift*.4+long*.23)
    const rad=sqrt(a*a+((dy-94)*2.13)**2)*s
    crest=ripple(t,rad)
    delta=ease(0,.42,ringAge)*ease(4.1,2.6,ringAge)*bell(rad/235)
    a+=wave*(1.2+depth*28+delta*99)+crest*52
    b+=wave*(.95+depth*21)+crest*31+delta*34*sin(dy*.45+t*4)
   }
   const A=round(a)+1200,B=height-1-round(abs(b)),index=A+width*B
   const val=A>=0&&A<width&&B>=0?chart[index]:0
   let p=val>>8,l=(val&255)/255
   if(!waterline&&p!==2&&b<156&&abs(a)<82){
    const fire=bell((b-94)/52)*bell(a/52)
    if(fire>.17){p=1;l+=fire*.19}
   }
   if(!waterline&&b>250){
    const star=hash(floor(a/6)+floor(b/7)*543)
    if(star>.994&&l<.38){l=.76+.21*sin(t*2+star*1200);p=0}
   }
   if(waterline){
    const fold=sin(a*.049+dy*.44+t*2.3)+sin(a*.018-dy*.18+t)
    const glitter=ease(1.32,1.98,fold+.28*row)
    const warm=bell(a/(33+depth*49))*ease(5,67,dy)*exp(-abs(dy-93)*.0064)
    if(p===2&&l>.6){
     l=(.91+wave*.112+.13*seed)*(1-.73*delta)*(1-.91*ease(.35,1.5,ringAge))
    }else{
     p=0
     l=.085+.56*l+.06*wave+glitter*(.16+depth*.16)+.032*seed
     if(warm>.10&&glitter>.20){p=2;l+=.83*warm*glitter}
     if(abs(crest)>.09){p=crest>0?2:1;l+=.61*abs(crest)}
    }
   }
   if(p===2)l*=.956+bass*.061
   if(!sky){
    const rim=ease(.63,.99,radius)
    l*=open*(1-.81*rim)
    if(radius>.58){
     const angle=Math.atan2(db,da)
     const fleck=noise(86*angle+2*radius)+.6*noise(178*angle+3*radius)
     l+=ease(.58,.85,radius)*(.23+.37*fleck)*ease(1,.94,radius)
     if(radius>.74)p=4
    }
   }
   if(iris>0){
    const q=hypot(x-portX,y-portY)
    l+=iris*.36*pow(.5+.5*cos(q*.099-t*4),7)*ease(1,.38,radius)
   }
   if(paper>0){ctx.globalAlpha=paper;mark(x,y,'@',1,3,1.06);mark(x+1.2,y+2,'M',1,3,1.05);ctx.globalAlpha=1}
   tone(x,y,l,p,seed,waterline?lines:shades)
  }
 }
 return {portX,portY,mag,fx,fy,cx0,cy0,zoom}
}
