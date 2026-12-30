// Height chart of the far shore. Each point holds a palette number and an ink density.
// The same coordinate system feeds the upright view and every ripple on the lake.
const width=2400,height=1040,chart=new Uint16Array(width*height)
const pack=(v,p=0)=>p*256+round(255*clamp(v))
function put(x,y,v,p=0){
 const i=round(x)+1200,j=round(y)+height-1
 if(i>=0&&j>=0&&i<width&&j<height)chart[i+j*width]=pack(v,p)
}
function stroke(x,y,X,Y,w,l,p=0){
 let n=Math.ceil(hypot(X-x,Y-y))||1
 for(let j=0;j<=n;j++){
  const u=j/n,a=x+(X-x)*u,b=y+(Y-y)*u
  for(let i=-w;i<=w;i++)for(let k=-w;k<=w;k++)if(i*i+k*k<=w*w)put(a+i,b+k,l,p)
 }
}
function ridge(x,k){
 let u=x+k*150
 const peaks=[[-830,330],[-640,395],[-453,299],[-364,370],[-258,429],[-219,399],[-173,486],[-105,332],[-28,288],[92,224],[213,320],[370,408],[540,312],[872,407]]
 let h=0
 for(const [a,b] of peaks)h=max(h,b-abs(u-a)*(.87+.24*sin(a)))
 return -h+noise(u/46)*40+noise(u/17)*17+noise(u/6)*7+noise(u/2)*3+k*104
}
function backdrop(){
 for(let i=0;i<width;i++){
  const x=i-1200,top=ridge(x,0),low=ridge(x,1)
  for(let y=-height+1;y<=0;y++){
   const j=i+(y+height-1)*width,r=hash(j)
   let c=0,l=0
   if(y<top){
    const dusk=ease(-660,-170,y),v=fb(x/200+y/110,y/42),glow=bell((x+216)/360)*bell((y+360)/168)
    const sky=.6*glow+.48*dusk+v*.13+.09
    c=sky>.58?1:6
    l=.035+sky*.87+.07*r+.19*ease(.19,.6,v)*dusk
    if(r>.99905&&y<top-24){l=.75+.25*hash(j+55);c=0}
   }else{
    let k=y>low?1:0,h=k?low:top,d=y-h
    let u=x+d*(.31+.36*sin(x/100))+fb(x/62,y/113)*29
    const a=ridge(u+6,k),b=ridge(u-6,k),sun=clamp(.47+(a-b)*.047)
    const g=fb(u/19,y/48),f=fb(u/57,y/100),snow=ease(.28,.62,.92-d/183+g*.45+f*.55+sun*.17)
    l=.145+.27*sun+.21*g+.23*f+snow*(.27+.42*sun+.09*r)+.06*r
    if(d<3)l+=.23
    l=lerp(l,.44+.11*fb(x/170,y/13),ease(-310,-108,y)*.88)
    c=snow>.22&&sun>.54?1:0
    if(k){l=.15+.28*l+.16*ease(-190,-90,y)+.11*g;c=0}
   }
   chart[j]=pack(l,c)
  }
 }
}
function fir(x,y,h,seed,light){
 const w=h*(.105+hash(seed)*.095),lean=hash(seed+9)*.08-.04
 for(let q=0;q<h;q++){
  const u=q/h,Y=y-h+q,X=x+lean*(h-q),j=floor(q/(.048*h+1))
  const b=.48+.5*((q/(.048*h+1))%1)
  const r=(u+.02)*w*b*(.71+.49*hash(seed+j))
  for(let i=-r;i<=r;i++){
   const g=hash(round(i*115+q*92+seed)),edge=abs(i)/(r+.001)
   if(edge>.6+g*.55)continue
   const l=light*(.38+.55*g+.28*hash(j+seed)+(i<0?.54:0))
   put(X+i,Y+abs(i)*.39+g*3,l,7)
  }
 }
}
function cottage(){
 // Two timber walls, projecting gable, slate roof, stovepipe and a single casement.
 for(let x=-108;x<=172;x++)for(let y=-252;y<=0;y++){
  let v=null,c=0,r=hash(x+1253*y)
  const edge=-209+abs(x)*1.03,far=-201+max(0,x-68)*.94
  if(x>93&&x<113&&y> -217&&y<-123)v=.16+r*.19+(x<98?.29:0)
  if(x>=0&&x<166&&y>=far&&y<-99+x*.054){
   v=.18+.23*r+.1*sin(.78*y)+.06*sin((x-y)*.68)
   if(y<far+6||y>-106+x*.054)v=.68
  }
  if(x>=74&&x<153&&y>=-99+x*.054&&y< -19-x*.035){
   v=.09+.085*r+.095*cos(y*.62)+.08*cos(x*.2)
   if(x>96&&x<131&&y> -77&&y< -38)v=x%13<3||y%18<3?.045:.24
  }
  if(abs(x)<=82&&y>=edge&&y< -17){
   v=.155+.075*r+.09*cos(y*.54)+.045*cos(x*.14)
   if(abs(x)>74||y>-26)v=.35
   const glow=bell(x/52)*bell((y+90)/66)
   if(glow>.14){v+=.45*glow;c=1}
   if(abs(x)<37&&y>=-139&&y< -48){v=.085;c=1}
   if(abs(x)<31&&y>=-132&&y< -57){
    v=abs(x)<3||abs(y+97)<3?.1:.93+.07*r-.17*(y+132)/75;c=2
   }
   if(abs(x)<40&&abs(y+51)<3){v=.78;c=1}
   if(abs(x)<10&&abs(y+165)<9){v=.065;c=0}
   if(abs(y+165)<13&&abs(x)<13&&max(abs(y+165),abs(x))>9){v=.52;c=1}
   if(abs(x)>42&&abs(x)<60&&y<-46&&y>-134){v=.16+.068*cos(y*.73);c=1}
   if(abs(x)>41&&abs(x)<61&&(abs(y+61)<3||abs(y+120)<3)){v=.55;c=1}
   if(abs(x)<39&&abs(y+138)<3){v=.71;c=1}
   if(abs(x)>29&&abs(x)<35&&abs(y+95)<39){v=.24;c=1}
  }
  if(abs(x)<102&&abs(y-edge)<10){v=y<edge-3?.82:r*.18+.14;c=y<edge-3?1:0}
  if(v!==null)put(x,y,v,c)
 }
 for(let i=-108;i<=154;i++){
  let h=19+4*noise(i/36)+hash(i)*4
  for(let j=0;j<h;j++)put(i,-j,.09+hash(i*41+j)*.18+(j>h-4?.28:0))
 }
 for(let i=-220;i<80;i++){
  let y=-10+.017*i
  for(let j=0;j<7;j++)put(i,y+j,j<3?.76:.2)
  if((i+220)%46<7)for(let j=-29;j<14;j++)put(i,y+j,j< -23?.76:.32)
 }
}
backdrop()
for(let k=0;k<3;k++)for(let i=0;i<500;i++){
 const seed=k*1200+i,x=hash(seed+71)*2000-1000
 const hill=(.45+.45*sin(x/123+2*k))*72+35*noise(x/125)
 const y=-12-(2-k)*45-hill*(1-.36*k)
 const h=(32+hash(seed+144)*66)*(1+.32*k)
 for(let j=round(y);j<=0;j++)for(let a=0;a<12;a++)put(x+a,j,.085+(2-k)*.088+hash(a*89+j)*.11,7)
 fir(x,y+9,h,seed,.106+(2-k)*.093)
}
for(let i=0;i<37;i++){
 const x=i%2?170+hash(i+21)*360:-124-hash(i+42)*514
 fir(x,-4,81+hash(i+102)*202,i+54,.148)
}
for(let x=-1200;x<1200;x++){
 let h=6+noise(x/47)*9+hash(x+751)*6
 for(let a=0;a<h;a++)put(x,-a,a<2?.46:.12+.24*hash(x+a*131))
}
// Keep a few readable crowns above the tree line beside the house.
for(let [x,h] of [[-333,233],[-279,192],[-191,277],[-143,204],[196,245],[257,328],[302,258]]){
 fir(x,-6,h,x+943,.255)
}
cottage()
// Integrate fine textures over the character footprint before the camera moves.
const original=chart.slice()
for(let i=width*2+2;i<chart.length-width*2-2;i++){
 const l=original[i]&255
 const w=original[i]>>8
 const mean=((original[i-2]&255)+(original[i+2]&255)+(original[i-width*2]&255)+(original[i+width*2]&255))*.25
 chart[i]=w*256+round(lerp(l,mean,w===2?.09:.51))
}
