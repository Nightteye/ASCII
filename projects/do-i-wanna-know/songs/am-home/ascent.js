// The centre of the last pass is the notch on the record sleeve.
// The road, the shoulders and the terrain all share the same camera.
function altitude(t){
 const heights=[2.47,10,32,76,140,235,402,694,1030,1350]
 const times=[38.1,39,40,41,42,43,44,45,46,47.18]
 const logs=heights.map(Math.log)
 let i=0
 while(i<8&&times[i+1]<t)i++
 const span=times[i+1]-times[i],u=sat((t-times[i])/span)
 const tangent=j=>j===0||j===9?0:span*(logs[j+1]-logs[j-1])/(times[j+1]-times[j-1])
 return exp(mix(logs[i],logs[i+1],u*u*(3-2*u))+u*(1-u)*((1-u)*tangent(i)-u*tangent(i+1)))
}
function crane(t){
 const {lift,turn,merge}=home(t)
 const h=altitude(t),p=lift*tau/4,c=cos(p),s=sin(p)
 const az=turn*tau/4,ca=cos(az),sa=sin(az)
 const z=mix(drive(t),290,ease(40,43,t))
 const base=mix(602+12*sin(z/36),635,lift)
 const horizon=base-675*s/max(.00001,c)
 const relax=ease(38.95,41.9,t)
 const pulse=ease(45.2,47.18,t)
 // Flatten the last mountain switchbacks in perspective. The familiar
 // cover rhythm is already present before the camera reaches the top.
 function centre(Z){
  if(!relax)return bends(Z)
  const pixel=540+(Z-290)*.5
  const lobe=(cover(max(0,min(1080,pixel)),t)-635)*2
  const still=(cover(max(0,min(1080,pixel)),0)-635)*2
  const road=mix(still,lobe,pulse)
  return mix(bends(Z),road*mix(.24,1,merge),relax)
 }
 const x=centre(z)*(1-ease(41,44,t))
 const yaw=(bends(z+15)-bends(z-4))/19*(1-ease(38.1,40.25,t))
 function depth(y){
  let v=y-base
  return h*(675*c-v*s)/max(.001,675*s+v*c)
 }
 function point(d,offset=0,up=0){
  const scale=675/max(.02,d*c+(h-up)*s)
  const a=scale*(centre(z+d)-x+offset-d*yaw)
  const b=base-635+scale*((h-up)*c-d*s)
  return [540+a*ca-b*sa,635+a*sa+b*ca,scale]
 }
 return {height:h,base,z,horizon,yaw,x,depth,point,centre,ca,sa,c,s}
}
// Pre-sample the road once per metre, with a continuous estimate of its tangent.
function hillside(t,C,k){
 const {height:h,base,z,depth,centre,x,yaw,ca,sa,c,s}=C
 const samples=new Float32Array(2402)
 for(let i=0;i<samples.length;i++)samples[i]=centre(i-900)
 const detail=ease(40,43.8,t)
 const land=1-ease(42.8,46.4,t)
 const dots=1-ease(41.75,44.4,t)
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  let U=i*6+3-540,V=j*9+82-635
  const u=U*ca+V*sa,y=635+V*ca-U*sa
  if(y<=C.horizon)continue
  let d=depth(y),Z=z+d,S=675/(d*c+h*s)
  let a=u/S+x+d*yaw
  let index=floor(Z)+900
  if(index<1||index>2399)continue
  let delta=a-mix(samples[index],samples[index+1],Z-floor(Z))
  const slope=(samples[index+1]-samples[index-1])*.5
  const dist=abs(delta)/sqrt(1+slope*slope)
  const n=j*cols+i
  const near=grain(a*.32,Z*.25)
  const wood=grain(a/9,Z/9)
  const relief=grain(a/52,Z/72)+.38*grain(a/23,Z/20)
  const moon=grain(a/80+Z/59,Z/106)
  const ridge=abs(relief-.64)
  let l=.04+.14*wood+.19*near*wood*(1-detail)+.13*moon
  l+=detail*(.19*bell(ridge*14)+.062*bell(ridge*4)+.085*bell((ridge-.22)*25))
  l*=.58+.59*moon
  // Treetops become flecks and bands of moonlit rock at altitude.
  const gleam=bell((dist-6)/5)
  l=l*(1-.68*gleam)+gleam*.17
  if(dist<3.65){
   l=.066+.055*near
   if(dist<max(.09,2.8/S)&&((Z+1100)%5.5)<2.65)l+=.77*dots
   if(abs(dist-3.43)<max(.08,2/S))l+=.56*(1-ease(40,40.86,t))
  }
  field[n]=mix(field[n],l*land,k)
 }
}
// Walk both edges at uniform glyph spacing in screen space. The dashed
// centreline becomes a single continuous stroke when the shoulders meet.
function tracing(t,C){
 const {lift,turn,merge}=home(t)
 const {z,height:h,depth,point,ca,sa,horizon}=C
 const face=ease(39.12,41.3,t),ink=ease(41.1,44.9,t)
 const half=3.65*(1-ease(42.67,45.18,t))
 const extension=261*sin(turn*Math.PI)+47*ease(38.2,39.34,t)*(1-ease(41.6,43,t))
 const bottom=1185+extension,top=mix(horizon+675*h/245,76-extension,face)
 const span=max(100,bottom-top)
 const n=1800
 const glint=Array.from({length:81},(_,i)=>[answer(t-i*.00525,0),answer(t-i*.00525,1)])
 for(const side of [-1,1]){
  let oldX,oldY,dist=0,count=0
  const fade=side===1?1-ease(44.8,46.38,t):1
  if(fade===0)continue
  ctx.globalAlpha=fade
  for(let i=0;i<=n;i++){
   const u=i/n,screenY=bottom-u*span
   let d=depth(screenY)
   if(screenY<=horizon||d>3900)break
   const px=540+.5*(d+z-290)
   if(px<0||px>1080)continue
   const slope=(C.centre(z+d+1)-C.centre(z+d-1))*.5
   const angle=Math.atan(slope)*face
   let [X,Y]=point(d-side*half*sin(angle),side*half*cos(angle))
   if(i===0||oldX===undefined){oldX=X;oldY=Y;continue}
   let dx=X-oldX,dy=Y-oldY,L=Math.hypot(dx,dy)
   if(L<.0001)continue
   let v=glint[floor(80*(1-u))][side<0?0:1]
   let l=mix((side<0?.68:.77)+.33*v,1,ink)
   l*=mix((.44+.93*v)*(1-ease(22,69,d)),1,face)
   const thick=mix(.13,1,ease(41.87,45.95,t))
   for(let j=6.1-dist;j<=L;j+=6.1){
    let a=oldX+dx*j/L,b=oldY+dy*j/L
    if(thick>.19)for(let e of [-1,1])mark(a+e*5.7*dy/L,b-e*5.7*dx/L,'+x#%M'[(count+3)%5],l*thick*.94)
    if(face<1&&v>.29)for(let e=1;e<=3;e++)mark(a+side*e*6,b,'+::.'[e-1],l*v*(1-face)*(1-e*.17))
    mark(a,b,'M#8@W%'[count%6],l,1.05)
    count++
   }
   dist=(dist+L)%6.1
   oldX=X;oldY=Y
  }
  ctx.globalAlpha=1
 }
}
function ascent(t){
 const C=crane(t)
 const overhead=ease(39.14,40.28,t)
 field.fill(0)
 if(overhead<1){
  vista(t,C)
  route(t,C)
 }
 if(overhead>0&&t<46.4)hillside(t,C,overhead)
 printField(1)
 tracing(t,C)
}

