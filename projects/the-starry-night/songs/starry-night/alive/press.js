const steps=80, N=rows*cols,tracks=new Float32Array((steps+1)*3*N)
const ripples=new Float32Array((steps+1)*N), cells=[],rgb=new Float32Array(3*N)
const ramp=' .::;+*oxvXoO0%8@'
const ink=new Uint8ClampedArray(width*height*4)
const paper=new Uint32Array(ink.buffer)
function prepare(data,ref){
 buildField(data)
 // Match quantiles of paint in the common crop to the supplied palette.
 const curves=[]
 for(let c=0;c<3;c++){
  const a=new Float32Array(256),b=new Float32Array(256),curve=new Float32Array(256)
  for(let y=5;y<449;y++)for(let x=4;x<731;x++){
   a[round(sample(data,x*1.65+35,y*1.67+112,c))]++
   b[ref[(y*736+x)*3+c]]++
  }
  for(let i=1;i<256;i++){a[i]+=a[i-1];b[i]+=b[i-1]}
  let j=0
  for(let i=0;i<256;i++){
   while(j<255&&b[j]<a[i])j++
   curve[i]=mix(i,j,.69)
  }
  curves.push(curve)
 }
 for(let i=0;i<data.length;i++)data[i]=curves[i%3][data[i]]
 for(let i=0;i<N;i++){
  const u=(i%cols+.5)/cols,v=(floor(i/cols)+.5)/rows
  const [x,y]=mapCell(u,v),ridge=linear(horizon,x)
  const wood=ease(linear(leftEdge,y)-15,linear(leftEdge,y)+2,x)*ease(linear(rightEdge,y)+12,linear(rightEdge,y)-2,x)*ease(31,66,y)
  const town=ease(ridge-6,ridge+7,y)*(1-wood)
  let star=0,delay=0,radius=0,starId,lantern=0,sill=0,litTime=0
  for(const [sx,sy,r,d] of stars){
    const q=hypot(x-sx,y-sy)/r,shine=exp(-1.36*q*q)
    if(shine>star){star=shine;delay=d;radius=q;starId=sx}
  }
  for(const [lx,ly,r,d] of lamps){
    const q=hypot((x-lx)*1.03,y-ly)/r
    const shine=exp(-.175*q*q)
    if(shine>lantern){lantern=shine;sill=exp(-1.6*q*q);litTime=d}
  }
  const fleck=hash(i,89),grain=noise(x/48,y/31),eddy=noise(x/165,y/115)
  const wind=clamp(hypot(fieldAt(x,y,0),fieldAt(x,y,1))*2.3)
  const curl=atan2(y-319,x-639)
  const edge=1.4+u*3.4+1.12*eddy+.45*grain+.47*sin(4*curl)+v*.66
  const cloud=clamp(1-abs(y-ridge+75)/164)
  const cell={u,v,x,y,wood,town,star,delay,radius,starId,lantern,sill,litTime,grain,fleck,eddy,edge,wind,cloud,ridge,
   phase:TAU*noise(x/257,y/176),turns:8.7+1.35*noise(x/294,y/217),
   eye:eddyLight(x-657,y-329,163,1.24),second:eddyLight(x-878,y-488,87,1.16)}
  cells.push(cell)
  planFlight(cell,i)
  const offset=i*(steps+1)*3
  for(const sign of [-1,1]){
   let a=x,b=y
   for(let n=0;n<=steps/2;n++){
    const base=offset+3*(steps/2+sign*n)
    for(let c=0;c<3;c++)tracks[base+c]=sample(data,a,b,c)
    ripples[base/3]=.58*noise(a/56,b/56)+.42*noise(a/20,b/19)-.5
    const speed=sign*1.92
    const dx=fieldAt(a,b,0)*speed,dy=fieldAt(a,b,1)*speed
    a-=speed*fieldAt(a-dx*.5,b-dy*.5,0)
    b-=speed*fieldAt(a-dx*.5,b-dy*.5,1)
   }
  }
 }
}
// Phase follows the arcing ridges of impasto. The two centres turn at different rates.
function eddyLight(dx,dy,r,aspect){
 const q=hypot(dx,dy*aspect)/r,angle=atan2(dy*aspect,dx)
 const phase=angle+q*3.7+.14*sin(angle*2-q*3)
 return {q,phase,amount:ease(.04,.35,q)*ease(1.46,.76,q)}
}
function roll(eye,t,speed){
 if(!eye.amount)return 0
 const p=eye.phase,q=eye.q
 const angle=spiral(t,q,speed)
 const theta=p-angle+.22*sin(2.8*q-t*.7)
 const u=cos(theta),v=sin(theta)
 const broad=noise(u*2.7+8+q*1.2,v*2.7+14-q*.9)
 const fine=noise(u*5.6+q*4+t*.08,v*5.6+q*3)
 const light=sin(theta*2+q*2.7+.63*sin(3*theta+q*4))*.42
 return eye.amount*(light+1.38*(broad-.5)+.68*(fine-.5))
}
function exposure(t,data){
 const tau=TAU*t/duration
 const night=light(t,0)
 for(let i=0;i<N;i++){
  const {u,v,x,y,wood,town,star,delay,radius,starId,lantern,sill,litTime,grain,fleck,eddy,edge,wind,cloud,ridge,phase,turns}=cells[i]
  const offset=i*(steps+1)*3,base=offset+steps/2*3
  const rt=current(t,phase,turns)+.30*(eddy-.5)+.055*(grain-.5)
  const a=brush(rt,0),b=brush(rt,.5)
  const fa=steps*a.age,fb=steps*b.age
  const ia=offset+floor(fa)*3,ib=offset+floor(fb)*3
  const left=fa-floor(fa),right=fb-floor(fb)
  const wave=a.weight*mix(ripples[ia/3],ripples[ia/3+1],left)+b.weight*mix(ripples[ib/3],ripples[ib/3+1],right)
  const air=light(t+1.35,edge)*afterglow(t,u)
  const reveal=light(t+1.8,delay+radius*.34)
  const flame=moonlight(t,radius*3.6+starId)
  const shine=star*flame
  const ember=dusk(t,(ridge-y-44)/640)
  const slope=hill(t,4*u+phase*.35)
  const fold=.53+.34*sin(phase+tau*2+v*14)+.13*cos(x*.017-tau*4)
  const treeShift=wood*cypress(t,1-y/1120)
  const window=windowLight(t,litTime,x)
  const lightOn=window*(.34*lantern+1.22*sill)
  const gust=wind*(.83+.14*fold)*(1-wood)*(1-town)
  const k=3*i
  for(let c=0;c<3;c++){
   const stationary=wood>0?sample(data,x+treeShift,y,c):tracks[base+c]
   const f=mix(tracks[ia+c],tracks[ia+3+c],left)*a.weight+mix(tracks[ib+c],tracks[ib+3+c],right)*b.weight
   rgb[k+c]=mix(stationary,f,gust)
  }
  let r=rgb[k],g=rgb[k+1],b0=rgb[k+2]
  const luma=.22*r+.67*g+.11*b0
  const pigment=clamp((luma-24)/200)
  const yellow=ease(0,74,r-b0+8)
  const dawn=ember*(.56+.44*grain)*(1-wood)*(1-town)
  const horizonLight=cloud*(.57+.43*fold)*(1-town)*(1-wood)
  const level=clamp(air+shine*(.19+.81*reveal)+.16*night)
  const village=light(t,5.8+.8*eddy+.75*u)
  const fade=mix(.30+.72*level,.70+.4*village,town)
  const tone=(.91+.11*pigment+.11*grain+.12*fold)
  const warm=yellow*clamp(.64+level)*.68
  const fire=(.26+.74*reveal)*shine
  const gleam=pow6(clamp(.45+.30*sin(6*tau+phase+u*18+v*9)+.25*cos(4*tau+v*42+eddy*8)))
  const rim=gleam*wind*pigment*(.19+.84*air)
  const fog=slope*town*(1-wood)*exp(-(((y-ridge-52)/70)**2))
  const starlit=starId===1160?.98:1
  const blue=mix(.54,.97,level)+.14*rim
  const shadow=clamp(1-.81*wood)
  const warmSky=clamp(dawn*(.52+.25*pigment))
  r=(r*1.17-.20*g)*fade*tone+warm*28*reveal+fire*78*starlit+rim*97+lightOn*234+fog*17
  g=(g*.90-.05*r)*fade*tone+fire*42+rim*87+lightOn*143+fog*32
  b0=b0*blue*(.58+tone*.44)+horizonLight*12+rim*48-lightOn*35+fog*39-warm*58
  r=mix(r,(luma*1.07+46)*shadow,warmSky)
  g=mix(g,(luma*.56+32)*shadow,warmSky)
  b0=mix(b0,luma*.20+41,warmSky)
  const shade=(1+.38*wood)*(.91+.14*fleck)
  const gold=yellow*(.24+reveal*.9)
  const lamp=starId===1160?1:.62
  const spire=ease(17,4,abs(x-727))*ease(640,691,y)*ease(862,803,y)
  r+=gold*38*lamp+wood*7+spire*28
  g+=spire*49+wood*4+gold*10
  b0+=spire*52+wood*7-gold*27
  const rollLight=roll(cells[i].eye,t,1.04)+roll(cells[i].second,t,1.29)
  const moving=(wave*wind*.82+rollLight*.31)*(.37+.63*level)*(1-wood)*(1-town)
  const mottle=1+moving*.81
  const scatter=max(0,moving)*92
  const silver=(level*.86+.14)*wind*(1-wood)*(1-town)*pigment
  r=r*mottle+scatter*.84+silver*9
  g=g*mottle+scatter+silver*44
  b0=b0*(1+moving*.62)+scatter*.69+silver*15
  if(starId===1160){
    const pearl=exp(-(((x-1182)/62)**2+((y-143)/73)**2))*reveal
    const lip=exp(-(((x-1144)/95)**2+((y-184)/80)**2))*reveal
    r+=pearl*20;g+=pearl*95-lip*69;b0+=pearl*183-lip*68
  }
  const pin=exp(-radius*radius*23)*(.48+.52*reveal)
  r+=pin*74;g+=pin*72;b0+=pin*81
  const dim=1-.14*star*(1-reveal)
  r*=dim;g*=dim;b0*=dim
  rgb[k]=max(3,r*shade);rgb[k+1]=max(6,g*shade);rgb[k+2]=max(10,b0*shade)
 }
}
function pow6(x){const a=x*x*x;return a*a}
// Small pockets of light among the olive trees, carried independently of the sky.
function glimmers(t){
 const evening=light(t,5.4)
 if(!evening)return
 for(let j=0;j<60;j++){
  const a=TAU*(t/duration+hash(j,49)),p=TAU*hash(j,154)
  const strength=pow6(max(0,sin(a*(3+j%3)+p+.65*cos(a*3))))
  if(strength<.04)continue
  const x=cols*(.045+.91*hash(j,67))+4.1*sin(a)+1.7*cos(3*a+p)
  const y=rows*(.775+.204*hash(j,80))+3.4*cos(a*2+p)+sin(a*6)
  const pulse=strength*evening*(.52+hash(j,31)*.55)
  for(let v=max(0,floor(y)-3);v<min(rows,floor(y)+4);v++)
   for(let u=max(0,floor(x)-3);u<min(cols,floor(x)+4);u++){
    const i=(v*cols+u)*3,d=(v-y)**2+(u-x)**2
    const s=pulse*(1.3*exp(-2.24*d)+.18*exp(-.31*d))
    rgb[i]+=s*241;rgb[i+1]+=s*204;rgb[i+2]+=s*87
   }
 }
}
function printFrame(t,paint,assets,weight=largerType?typeWeight:0){
 const masks=assets.masks
 paper.fill(0xff000000)
 exposure(t,paint)
 glimmers(t)
 if(weight)composeLetters(assets,weight)
 for(let cell=0;cell<N;cell++){
  const f=cells[cell].f
  if(t<f.birth+f.travel*.61||t>=f.last-.61)continue
  const placed=ease(.63,1,(t-f.birth)/f.travel)
  const held=placed*ease(f.last-.61,f.last-1.3,t)
  if(held<.0001)continue
  const i=cell*3, col=cell%cols, row=floor(cell/cols)
  const r=rgb[i],g=rgb[i+1],b=rgb[i+2]
  const l=.225*r+.618*g+.157*b
  const n=cells[cell].fleck
  const value=clamp((l-6)/228)
  const load=clamp(value**.78+.154*(n-.5))*(ramp.length-1.001)
  const slot=floor(load),frac=load-slot
  const pos=box*line*slot
  const strength=.79+.47*(1-value)
  const base=.39+.19*value
  const inkR=min(255,r*strength*1.3),inkG=min(255,g*strength*1.32),inkB=min(255,b*strength*1.25)
  const lft=col>0?i-3:i,rgt=col<cols-1?i+3:i,up=row>0?i-cols*3:i,dn=row<rows-1?i+cols*3:i
  const underR=min(250,r*base+.021*(rgb[lft]+rgb[rgt]+rgb[up]+rgb[dn]))
  const underG=min(246,g*base+.021*(rgb[lft+1]+rgb[rgt+1]+rgb[up+1]+rgb[dn+1]))
  const underB=min(229,b*base+.022*(rgb[lft+2]+rgb[rgt+2]+rgb[up+2]+rgb[dn+2]))
  const dx=inkR-underR,dy=inkG-underG,dz=inkB-underB
  if(weight){
   printLetter(cell,pos,frac,held,masks,underR,underG,underB,dx,dy,dz)
   continue
  }
  let pixel=(row*line)*width+col*box,m=pos
  for(let j=0;j<line;j++,pixel+=width-box){
   for(let p=0;p<box;p++,pixel++,m++){
    const a=(masks[m]+frac*(masks[m+box*line]-masks[m]))/255
    paper[pixel]=0xff000000|(((underB+dz*a)*held)<<16)|(((underG+dy*a)*held)<<8)|((underR+dx*a)*held)
   }
  }
 }
 flights(t,assets)
 currents(t,assets)
 return ink
}
