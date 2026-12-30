// Layered boughs. Project individual twigs and clumps of snow in branch order.
function spruce(seed){
 let a=[],id=seed*351,roll=()=>rand(id++)
 for(let n=0;n<28;n++){
  let level=.1+n*.032,width=.27*(1-level)**.78
  for(let b=0;b<14;b++){
   let angle=(b+roll()*.6)*tau/14
   let reach=width*(.69+.37*roll()),shade=.47+.46*roll()
   for(let l=0;l<34;l++){
    let u=l/34,d=u*reach,h=level+width*(.38-.83*u+.34*u**5)
    for(let m=0;m<4;m++){
     let r=roll(),dx=(roll()-.5)*.32*width*(1-u*.72)
     let y=h+(.095-r*r*.19)*width*(1-u*.62)+.011*roll()
     let x=d*cos(angle)+dx*sin(angle)
     let bright=r<.49&&u>.26?shade*(.79+.28*roll()):(.14+.34*roll())*(1-r*.35)
     a.push(x,y,bright,bright>.38?0:3)
    }
   }
  }
 }
 // Cache a continuous canopy density so sub-cell camera motion never
 // reshuffles the overlapping branches.
 let map=new Float32Array(160*300)
 for(let i=0;i<a.length;i+=4){
  let x=floor(80+a[i]*270),y=floor(a[i+1]*270)
  for(let j=-1;j<=1;j++)for(let m=-1;m<=1;m++){
   let k=x+m+160*(y+j)
   map[k]=map[k]*.29+a[i+2]*.71
  }
 }
 return map
}
const spruces=Array.from({length:5},(_,i)=>spruce(i+1))
function pine(x,y,h,id,festive,t,spread=1){
 let a=spruces[id%5]
 if(festive){
  spread=1.36
  area(x-.32*h,y-h,x+.32*h,y,(X,Y,i,j)=>{
   let v=(y-Y)/h,w=(1-v)**.79*(.25+.055*cos(55*v))
   if(abs(X-x)<w*h)set(i,j,.12+.12*rand(i+216*j),3)
  })
 }
 area(x-.023*h,y-h*.91,x+.023*h,y,(X,Y,i,j)=>set(i,j,.17+.11*noise((X-x)*.3),1,'|'))
 area(x-.29*h*spread,y-h*1.04,x+.29*h*spread,y,(X,Y,i,j)=>{
  let u=(X-x)/h/spread*270+80,v=(y-Y)/h*270,k=floor(u)+160*floor(v)
  let b=mix(mix(a[k],a[k+1],u%1),mix(a[k+160],a[k+161],u%1),v%1)
  if(b>.05)set(i,j,b*(festive?1.27:1.04),b>.46?0:3)
  else if(abs(u-80)<.154*(266-v)&&v>29)set(i,j,.115,3)
 })
 if(!festive)return
 for(let n=0;n<9;n++){
  let level=.14+n*.09,width=.219*(1-level)**.79
  let count=5+2*(9-n)
  for(let b=0;b<count;b++){
   let u=b/(count-1)*2-1
   let X=x+width*h*u,Y=y-h*(level+.054*u*u+.013*u*(-1)**n)
   let power=.7+.28*lanterns(t,level+.07*u)
   bulb(X,Y,max(3,h*.008),[1,2,1,3,4,2][(b+n)%6],power*(.86+.13*sin(3*t+b*23+n)+bass*.19))
  }
 }
}
const objects=[]
function place(kind,x,z,h,id){objects.push({kind,x,z,h,id})}
for(let n=0;n<145;n++)place('fir',rand(n+321)*194-97,133+rand(n)*30,8+18*rand(n+393),n)
// Keep the foreground ribbon sources large enough to read on a phone.
place('house',-11.35,45,7.7,21)
place('bell',0,52,9.9,22)
place('house',11.5,48.7,9.35,23)
place('fir',-6,50,9,32)
place('fir',6,51,11,33)

for(let n=0;n<43;n++){
 let z=7+n*2.31
 let dir=n%2?1:-1
 place('fir',dir*(z<32?16+5*rand(n):23+10*rand(n)),z,8+rand(n+4)*10,n)
}
place('house',-8.8,18,8.2,2)
place('house',10,29,8,4)
place('fir',7,14,11,7)
place('fir',-9,31,12,4)
place('fir',10,36,12,2)
place('fir',-5.6,40,6,2)
place('tree',3.65,37,11.5,0)
place('fir',-5.4,22,5.4,3)
place('fir',6,18,6.5,1)
place('fir',-8,104,11,7)
place('fir',8,103,8,4)

objects.sort((a,b)=>b.z-a.z)


// Intersect the camera ray of each character with a rotated chalet.
// The two roof pitches, eaves, log walls and chimney use independent planes.
function chalet(o,cam,H0,pan,t){
 const h=o.h,dz=o.z-cam.z,dx=o.x-cam.x,A=(o.x<0?1:-1)*(o.id===22?0:o.id===2?.06:.28+.16*rand(o.id)),ca=cos(A),sa=sin(A)
 const co=cam.co??1,si=cam.si??0
 if(!si&&dz<.84*h&&abs(dx)>h*.86+dz*.77)return
 const ox=(-dx*ca-dz*sa)/h, oz=(dx*sa-dz*ca)/h, oy=cam.height/h
 const U=540-pan,F=860,church=o.kind==='bell'
 function project(x,y,z){
  let Z=dz+h*(z*ca+x*sa),V=cam.height-y*h,f=F/(Z*co+V*si)
  return [U+(dx+h*(x*ca-z*sa))*f,H0+(V*co-Z*si)*f,f*h]
 }
 let left=1080,right=0,top=1180,bottom=76
 for(let x of [-.61,.61])for(let z of [-.51,.51]){
  let [u,y,s]=project(x,0,z)
  if(s<0){left=0;right=1080;top=76;bottom=1180;continue}
  left=min(left,u);right=max(right,u);top=min(top,y-s*(church?1.88:1.22));bottom=max(bottom,y)
 }
 area(left-4,top-4,right+4,bottom+4,(X,Y,i,j)=>{
  let u=(X-U)/F,v=(H0-Y)/F,w=co+v*si,a=ca*u+sa*w,b=v*co-si,c=-sa*u+ca*w
  let hit=1e5,L=0,P=0,G=''
  for(let sign of [-1,1]){
   let f=(sign*.403-oz)/c,x=ox+a*f,y=oy+b*f
   if(f>0&&f<hit&&abs(x)<.50&&y>0&&y<.965-.81*abs(x)){
    let g=abs(x),row=y*24,edge=abs(row-Math.round(row))
    L=.31+.11*noise(row)+.1*grain(x*19,y*44)+.10*(1-g)
    P=o.id===21||o.id===4?2:1
    if(church){L=.59+.09*noise(row);P=0}
    if(y>.53&&abs(g-.82*(y-.56))<.016||abs(g-.44)<.014||y>.56&&abs(g-.208)<.012){L=.18;P=1}
    if(o.id===23&&y<.55){P=0;L=.47+.15*noise(row)}
    G=edge<.11?'-':''
    if(edge<.11)L*=.5
    if(g>.463||abs(y-.55)<.017||y>.92-.81*g)L=.19
    let attic=y>.56,wx=attic?g:abs(g-.296),wy=abs(y-(attic?.71:.303))
    if(y<.10&&g<.19){L=.74;P=0;G='='}
    let w=attic?.078:.102,r=attic?.073:.128
    if(!attic&&wx>w+.024&&wx<w+.081&&wy<r+.016){
     L=.42+.13*cos(188*y);P=o.id%2?2:3;G='='
    }
    if(wx<w+.03&&wy<r+.03){
     L=.17
     if(wx<w&&wy<r){
      L=.8+.19*sin(x*52+o.id)+.1*bass;P=wx>w*.6?1:4
      if(wx<.009||wy<.008||(!attic&&abs(wy-.072)<.006)){L=.24;G='+';P=1}
     }else if(wy>=r&&y<(attic?.71:.303)){L=.95;P=0;G='='}
    }
    if(!attic&&wx<w+.04&&abs(y-.151)<.023){P=3;L=.55+.23*cos(88*x);G='*'}
    if(y>.453&&y<.516&&g<.445){
     let sag=.494-.036*abs(sin(x*15))
     if(abs(y-sag)<.016){P=3;L=.58;G='*'}
     if(abs(y-.49)<.012&&abs(sin(x*15))<.19){P=2;L=.98;G='@'}
    }
    if(g<.113&&y<.425){
     L=.38+.11*cos(x*146);P=2;G='|'
     let rad=Math.hypot(x,y-.283)
     if(abs(rad-.066)<.022){P=3;L=.9;G='*'}
     if(abs(x-.071)<.01&&abs(y-.17)<.014){L=1;P=1;G='@'}
     if(y<.07){P=0;G='=';L=.81}
     if(abs(y-.218)<.016&&g<.044){P=2;G='@';L=1}
    }
    hit=f
   }
   f=(sign*.5-ox)/a
   let z=oz+c*f;y=oy+b*f
   if(f>0&&f<hit&&abs(z)<.403&&y>0&&y<.57){
    L=.18+.08*cos(y*151)+.07*grain(z*8,y*24);P=1;G=''
    if(abs(abs(z)-.194)<.095&&abs(y-.29)<.124){
     L=abs(abs(z)-.194)<.012||abs(y-.29)<.01?.23:.99;G='#'
    }
    hit=f
   }
   f=(1.025-oy-.81*sign*ox)/(b+.81*sign*a)
   x=ox+a*f;z=oz+c*f
   if(f>0&&f<hit&&x*sign>=0&&abs(x)<.595&&abs(z)<.487){
    L=(sign>0?.62:.86)+.19*grain(z*11,x*7)+.08*sin(z*55+x*5)
    G='';P=0;hit=f
   }
   f=(sign*.487-oz)/c;x=ox+a*f;y=oy+b*f
   if(f>0&&f<hit&&abs(x)<.596&&abs(y+.81*abs(x)-.997)<.043){
    L=y+.81*abs(x)>.985?.99:.46;P=L>.8?0:1;G=x<0?'/':'\\';hit=f
   }
  }
  function block(x,y,z,w,r,d,tower){
   let k=max(min((x-w-ox)/a,(x+w-ox)/a),min((y-r-oy)/b,(y+r-oy)/b),min((z-d-oz)/c,(z+d-oz)/c))
   if(k<=0||k>=hit||abs(ox+k*a-x)>w+.0001||abs(oy+k*b-y)>r+.0001||abs(oz+k*c-z)>d+.0001)return
   hit=k;let v=oy+k*b
   L=v>y+r-.036?.98:.32+.1*sin(v*91);P=L>.8?0:1;G=''
   if(tower&&abs(v-1.19)<.087&&abs(ox+k*a)<.049){P=4;L=.98;G='@'}
  }
  if(!church)block(.287,.925,.13,.064,.21,.067,false)
  if(church)block(0,1.05,.09,.163,.32,.16,true)
  if(hit<1e5)set(i,j,L,P,G)
 })
 // Snow piles along the sill. Recessed steps lead to the wreath.
 for(let n=0;n<3;n++){
  let [x,y,s]=project(0,.056-.021*n,-.43-.063*n)
  if(s<=0)continue
  let w=s*(.16+n*.032)
  area(x-w,y-.014*s,x+w,y+.025*s,(X,Y,i,j)=>set(i,j,Y<y?.85:.24,Y<y?0:1,'='))
 }
 for(let k=-12;k<=12;k++){
  let [x,y,s]=project(k*.047,.945-.81*abs(k*.047),-.49)
  tag=o.id>=21?1:0
  if(s>0&&s<1600)bulb(x,y,max(o.id>=100?1.55:4,.014*s),k%4?1:2,.91+bass*.12)
  tag=0
 }
 if(church){
  let [x,y,s]=project(0,1.36,.09)
  s*=co+.08*si
  area(x-.19*s,y-.49*s,x+.19*s,y,(X,Y,i,j)=>{
   let q=abs(X-x)/s+(y-Y)/s*.39
   if(q<.185)set(i,j,q>.155?.96:.32+.15*cos(120*q))
  })
  const cy=y+.19*s
  area(x-.18*s,y-.04*s,x+.18*s,y+.39*s,(X,Y,i,j)=>{
   let a=(X-x)/s,b=(Y-cy)/s,d=Math.hypot(a,b)
   if(abs(b)>.172){set(i,j,.87,0,'=');return}
   if(d>.136)return
   let angle=1.15*(1-ease(-1,3.83,t))
   let hands=b<.018&&(abs(a)<.012&&d<.066||abs(a*cos(angle)-b*sin(angle))<.012&&d<.104)
   let tick=d>.083&&abs(sin(6*Math.atan2(b,a)))<.23
   set(i,j,hands||tick?.08:d<.108?.99:.66,d<.108?4:1,hands||tick?'.':'@')
  })
  bulb(x,y-.48*s,5,1)
 }else{
  let [x,y,s]=project(.287,1.135,.13)
  for(let k=0;k<154;k++){
   let f=(rand(k)*2+t*.26+2)%1
   let X=x+s*f*(.23+.1*sin(f*7+t)+.23*(rand(k+32)-.5)),Y=y-s*f*.48
   if(s>0&&X>=0&&X<1080&&Y>=76&&Y<1180)set(floor(X/5),floor((Y-76)/8),.43*(1-f),0,',')
  }
 }
}
