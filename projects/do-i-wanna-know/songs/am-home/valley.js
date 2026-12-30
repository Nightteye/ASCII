// Monochrome light meter. Each sample becomes one glyph at the end of the frame.
const cols=180,rows=123,field=new Float32Array(cols*rows)
function grain(x,y){
 const i=floor(x),j=floor(y)*1543,a=x-i,b=y-floor(y)
 return mix(mix(rand(i+j),rand(i+j+1),a),mix(rand(i+j+1543),rand(i+j+1544),a),b)
}
function rock(x,y){
 return .46*grain(x,y)+.28*grain(x*2.3,y*2.3)+.16*grain(x*5.6,y*5.6)+.1*grain(x*12,y*12)
}
function profile(x,k){
 const peaks=k===0?
 [[-500,230],[-234,345],[-105,225],[8,322],[87,255],[166,316],[244,182],[319,268],[398,294],[466,351],[534,366],[610,329],[662,338],[769,235],[837,264],[915,192],[1047,313],[1172,210],[1300,280],[1550,160]]:
 k===1?[[-430,330],[-112,198],[24,280],[76,267],[118,331],[204,368],[308,301],[390,379],[500,424],[644,395],[738,324],[795,346],[972,209],[1120,365],[1520,305]]:
 [[-510,290],[-60,267],[80,384],[177,402],[242,453],[414,492],[560,529],[720,467],[893,407],[1044,332],[1450,290]]
 let i=1
 while(i<peaks.length-1&&x>peaks[i][0])i++
 let [a,b]=peaks[i-1],[c,d]=peaks[i],u=(x-a)/(c-a)
 return mix(b,d,u)+noise(x/31+52*k)*26+noise(x/11+7*k)*13+noise(x/4)*7
}
// Precompute a long mountain panorama. Side lighting follows the spurs down from the summit.
const N=1200,M=322,range=new Float32Array(N*M)
const tops=Array.from({length:3},(_,k)=>Float32Array.from({length:N},(_,i)=>profile(i*2-660,k)))
function lineAt(x,k=0){let j=(x+660)/2,i=floor(j);return mix(tops[k][i],tops[k][i+1],j-i)}
for(let i=0;i<N;i++){
 let x=i*2-660
 for(let j=0;j<M;j++){
  let y=j*2,v=0
  for(let k=0;k<3;k++){
   let top=tops[k][i],h=y-top
   if(h<0)continue
   let dir=x<530?1:-1
   let f=rock(x/69+k*45,y/91),u=x+dir*h*.62+44*(f-.5)
   let crag=rock(u/25+y/74,y/106)
   let face=(lineAt(u+7,k)-lineAt(u-7,k))*dir/18
   if(!Number.isFinite(face))face=0
   let seam=rock(u/8,y/31)
   let lit=sat(.44+face*.42+(crag-.5)*2.6)
   let snow=ease(.35,.64,.87-h/215+(f-.5)*1.7+(seam-.5)*1.35+lit*.29)
   let fog=ease(350,569,y)
   v=(.09+.27*lit+.16*seam+snow*(.22+.48*lit)+.09*rand(i+j*N))*(1-.28*k)
   v=mix(v,.48-.14*k,fog)
   if(k===2)v=.063+.12*crag+.08*seam+.13*ease(464,560,y)
   if(h<3&&k<2)v+=.22
  }
  range[j*N+i]=v
 }
}
function terrain(x,y){
 let u=(x+660)*.5,i=floor(u),v=max(0,min(M-2,y*.5)),j=floor(v),p=i+N*j
 return mix(mix(range[p],range[p+1],u-i),mix(range[p+N],range[p+N+1],u-i),v-j)
}
// Spherical relief, dark lava plains and impact rings.
function lunar(x,y){
 const r=x*x+y*y
 if(r>1)return .0
 const z=sqrt(1-r),f=rock(x*4+80,y*4),g=rock(x*14,y*14+9)
 let a=x+.31*(f-.5),b=y+.32*(g-.5)
 let sea=0
 for(let [cx,cy,w,h] of [[-.49,-.28,.33,.34],[-.61,.11,.22,.29],[-.18,-.51,.27,.21],[.31,-.36,.18,.18],[.43,-.06,.23,.19],[.65,.07,.14,.18],[.73,-.31,.11,.1],[.07,.08,.14,.17],[-.24,.28,.15,.1]]){
  sea=max(sea,1-ease(.68,1.15,((a-cx)/w)**2+((b-cy)/h)**2))
 }
 let rays=0
 for(let [cx,cy,R] of [[-.19,.58,.066],[-.35,-.06,.043],[.15,.32,.035],[.51,.55,.065],[-.72,-.24,.044]]){
  const d=Math.hypot(x-cx,y-cy)
  rays+=.25*bell((d-R)*65)+.23*exp(-d*6)*rand(floor(33*Math.atan2(y-cy,x-cx)))
 }
 return (.98-.41*sea+.55*(f-.5)+.62*(g-.5)+rays)*(.86+.22*z-.19*x-.1*y)+.12*r
}
function vista(t,cam){
 const {crest,moonrise,crossing}=reflection(t)
 const {lift}=home(t)
 const pan=cam.yaw*440+76*sin((t-9)*.175)*ease(5,13,t)
 const zoom=.91+.15*ease(7,17,t)+.38*ease(25,38,t)
 const water=cam.horizon
 const base=water+35*crossing
 const summit=x=>base+(lineAt(540+(x-540)/zoom+pan)-550)*zoom
 const cx=570-pan*.82
 const R=120-33*ease(18,28,t)
 const cy=base-(88+307*moonrise)+32*ease(18,28,t)
 if(t<4.25||lift===1)return summit
 let dawn=ease(4.25,8.2,t)
 for(let i=0;i<cols;i++){
  let x=3+i*6,X=540+(x-540)/zoom+pan
  for(let j=0;j<rows;j++){
   let y=82+j*9,p=j*cols+i,dy=y-water,l=0
   let below=dy>0
   if(below&&cam.z>=74)continue
   let wave=below?sin(1050/(dy+35)+t*2.6)*3+noise(j*15+t*2)*(6+dy*.087):0
   // The reflected skyline foreshortens as the camera descends.
   const pitch=ease(17.2,22.6,t)
   let Y=below?water-dy*(1+.26*pitch)+wave:y
   const py=550+(Y-base)/zoom
   let mx=(x-cx+wave*1.8)/R,my=(Y-cy)/R,d=mx*mx+my*my
   let m=terrain(X,py)
   if(m>0)l=m*ease(6.3,9.64,t)
   else{
    l=.032+.26*exp(-d*.59)*moonrise+.18*ease(130,430,py)
    let star=rand(p+791)
    if(star>.982)l+=.75*rand(i*43+j)*(.76+.24*sin(t*2+p))
    if(d<=1)l=lunar(mx,my)*ease(6.9,8.8,t)
   }
   // Wisps collect in the hollows below the snow line.
   if(m>0&&py>358&&py<505){
    let mist=grain(X/148-t*.066,py/19)
    let band=bell((py-433-19*noise(X/125))/31)
    l+=.24*mist*mist*band*ease(8,11,t)
   }
   l=shoreline(X,py,l,t,below)
   if(below){
    let ripple=grain(i/7,j*3+t*2),light=bell((x-cx+wave*3)/(53+dy*.21))
    l=(l*(.6+.31*crossing)+light*moonrise*max(0,ripple-.36)*1.42)*(.54+.73*ripple)*(1-(.38-.18*crossing)*dy/500)
    l+=crossing*.28*ripple**3*grain(i*.11,t*.24+j*.018)
   }
   field[p]=l*dawn*(below?1-.13*crossing:1)
  }
 }
 return summit
}
function printField(fade){
 const chars=" .,:;+itxX%8#MW@"
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  let n=i+j*cols,v=field[n]*fade
  if(v<.058)continue
  let a=rand(n+531),h=min(15,floor(v*14+1.75*a))
  if(h===0)continue
  let ch=chars[h]
  if(v>.68&&a>.75)ch='&'
  mark(i*6+3,82+j*9,ch,(.15+v*1.16),.88)
 }
}
