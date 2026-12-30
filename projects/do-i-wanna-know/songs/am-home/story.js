weave()
// Both strands retain a fixed order from the first crest to the last bend.
function trail(t,C,summit,p,echo){
 const {crest,crossing}=reflection(t),{lift,turn,merge}=home(t)
 const {split}=separate(t),side=p?-1:1
 const active=split*(1-merge)
 const river=ease(13.45,18.4,t)
 const wind=ease(38.8,42.8,t)
 let prev,dist=0,n=0
 const vessel=t>7.7&&t<16.8?skiff(t,C):null
 const voice=answer(t,p)
 const strength=echo?(1-crest)*split*(.39+.55*voice)/(1+.3*echo):1
 if(strength<.04)return
 const N=(t<6||t>41.7)?1800:570
 const cue=Array.from({length:61},(_,k)=>answer(t-k*.007,p))
 for(let i=0;i<=N;i++){
  let u=i/N,x=1080*u,B=cover(x,t)
  const reach=p?u:1-u
  let v=cue[floor(reach*60)]
  const a=reach*38-t*6+echo*.25
  const signal=(sin(a)+.17*sin(1.83*a))*(.16+.84*bell((reach-.51)/.29))
  let y=mix(B,652+side*(104+echo*15)+signal*(19+117*v+14*bass),split)
  let peak=summit(x)
  let reflectionY=C.horizon+(C.horizon-peak)*(.97+.035*sin(35*u+t*3))
  y=mix(y,p?peak:reflectionY,crest)
  // Fold the reflected ridges toward the vanishing point.
  let f=1-u
  let far=675*C.height/245
  let d=675*C.height/((1185-C.horizon-far)*f+far)
  let [rx,ry]=C.point(d,side*3.65)
  let gather=ease(13.5,16,t),open=ease(15.5,18.9,t)
  let pivot=555-65*sin((t-9)*.175)
  x=mix(x,mix(pivot,rx,open),gather)
  y=mix(y,mix(C.horizon+8,ry,open),gather)
  if(t>38.1){
   x=u*1080;y=B
  }
  if(!prev){prev=[x,y];continue}
  let dx=x-prev[0],dy=y-prev[1],len=Math.hypot(dx,dy)
  let step=echo?9:6.1
  for(let k=step-dist;k<=len;k+=step){
   let X=prev[0]+dx*k/len,Y=prev[1]+dy*k/len
   if(vessel && occluded(vessel,X,Y))continue
   let intensity=mix(1,(p?.68:.77)+.33*v,active)
   let shine=bell((reach-((t-5.65)/10.15))/.049)
   let shore=1-(.77-.69*shine)*ease(7.6,10.3,t)*(1-river)
   let highway=river*(1-wind)
   let pulse=cue[floor(f*60)]
   let light=(p?1:ease(1.2,1.58,t)*(1-ease(46.12,46.89,t)))*strength*intensity*shore
   light*=mix(1,(.44+.93*pulse)*(1-ease(22,69,d)),highway)
   light*=1-.99*ease(13.55,14.95,t)*(1-ease(17.85,19.55,t))
   let thick=(1-.87*crest*(1-wind))
   if(!echo&&crest>.32&&t<14.6&&shine>.55){
    let glow=shine*crest*(1-ease(13.55,14.6,t))
    for(let j=-2;j<=2;j++)mark(X,Y+8*j,j?'*':'@',glow*(1-.32*abs(j)))
   }
   if(t>33.1&&t<36.5&&d>210-C.z){
    const [sx,sy,sc]=C.point(210-C.z,5.44,3.43)
    if(abs(X-sx)<1.75*sc&&abs(Y-sy)<1.07*sc)light=0
   }
   if(!echo&&thick>.19){
    for(let j of [-1,1])mark(X+j*5.7*dy/len,Y-j*5.7*dx/len,'+x#%M'[(n+3)%5],light*thick*.94)
   }
   if(highway>.04&&pulse>.29)for(let j=1;j<=3;j++)mark(X+side*j*6,Y,'+::.'[j-1],light*pulse*highway*(1-j*.17))
   mark(X,Y,echo?'..:+'[n%4]:'M#8@W%'[n%6],light,echo?.91:1.05)
   n++
  }
  dist=(dist+len)%step
  prev=[x,y]
 }
}
// Small enamel plates fixed to the lower crossbars, viewed in perspective.
function inscriptions(C){
 for(const [z,words,width] of [[44,'I WANNA BE YOURS',5.5]]){
  const d=z-C.z
  if(d<4||d>50)continue
  const [x,y,s]=C.point(d,0,8.7)
  if(y<60)continue
  const step=width*s/(words.length+2)
  const opacity=1-ease(24,50,d)
  for(let n=0;n<words.length;n++){
   if(words[n]===' ')continue
   const px=x+step*(n-(words.length-1)/2)
   mark(px,y,words[n],opacity*.89,step/9.2)
  }
  for(let sign of [-1,1])mark(x+sign*width*s*.47,y,'+',.61*opacity,step/15)
 }
}
let bass=0
function draw(i){
 i=(i%2880+2880)%2880
 const t=i/60,b=t*85/60
 bass=envelope[i]
 ctx.fillStyle='#04090c';ctx.fillRect(0,0,W,H)
 if(t>38.1 && t<47.18){
  ascent(t)
 }else{
 const cam=camera(t),{lift}=home(t)
 field.fill(0)
 const summit=vista(t,cam)
 if(t>4.25&&lift<1){
  if(t>=takeoff&&t<19.65)for(const g of threads)field[g.n]*=.17*ease(g.start,g.start+1,t)
  route(t,cam)
  boat(t,cam,true)
  printField(1-ease(38.45,42.28,t))
  wake(t,cam)
  liftWater(t,cam)
  inscriptions(cam)
  starfall(t)
  routeDigits(cam)

 }
 for(let e=4;e>=0;e--){
  trail(t,cam,summit,1,e)
  if(t>1.2&&t<46.9)trail(t,cam,summit,0,e)
 }
 boat(t,cam,false)
 }
 ctx.font='20px Consolas, monospace';ctx.fillStyle='#99aaad'
 ctx.fillText('@worldsinwaveforms',441,1223)
 panel(b)
}

const song=document.querySelector('audio'),param=new URLSearchParams(location.search)
const reduce=matchMedia('(prefers-reduced-motion: reduce)');let last=-1
function tick(){
 let n=Math.min(2879,Math.floor(song.currentTime*60))
 if(!reduce.matches&&last!==n){draw(n);last=n}
 if(!reduce.matches&&!song.paused)requestAnimationFrame(tick)
}
function toggle(){if(song.paused)song.play();else song.pause()}
song.onplay=tick;song.onseeked=()=>{if(song.paused)tick()}
canvas.onclick=toggle
onkeydown=e=>{if(e.code==='Space'){e.preventDefault();toggle()}
 if(e.key.startsWith('Arrow')){song.pause();song.currentTime+=e.key==='ArrowLeft'?-1/60:1/60}}
draw(Math.round(Number(param.get('t'))*.06))
window.__ready=true



// A steady passage across the far water, with a slow roll on the swells.
function skiff(t,C){
 const u=(t-8.53)/6.72
 return {x:1080*u,y:C.horizon+129-18*u+2*sin(t*2.48)+.87*sin(t*4.7),
  scale:1-.12*u,heel:-.024+.021*sin(t*2.48-.41)}
}
function occluded(v,X,Y){
 const x=(X-v.x)/v.scale,y=(Y-v.y)/v.scale-x*v.heel
 if(y>1||y< -158)return false
 if(y>=-28)return x>-87&&x<94
 if(y>=-41)return x>-46&&x<18
 let q=sat((y+158)/120)
 return x>4-48*min(1,q/.31)-28*q&&x<13+q*66
}
function behindHull(t,C,X,Y){
 return t>=7.7&&t<16.8&&occluded(skiff(t,C),X,Y)
}
// Reflected lettering, made from the same glints as the rest of the wake.
function moonWriting(t,C,v){
 const alphabet={
  R:[30,17,17,30,20,18,17],U:[17,17,17,17,17,17,14],
  M:[17,27,21,21,17,17,17],I:[14,4,4,4,4,4,14],
  N:[17,25,25,21,19,19,17],E:[31,16,16,30,16,16,31],
  '?':[14,17,1,2,4,0,4]}
 const end=1-ease(13.18,14.62,t)
 if(end<=0)return
 for(const [c,start] of [['R',142],['U',191],['M',243],['I',278],['N',310],['E',347],['?',384]]){
  for(let j=0;j<7;j++)for(let i=0;i<5;i++){
   if(!(alphabet[c][j]&(16>>i)))continue
   const X=start+i*5.85,age=(v.x-X-77)/160
   if(age<=0)continue
   const a=ease(0,.38,age),r=rand(j*771+start+i*49)
   const phase=t*3.34+j*1.41+X*.018
   const ripple=sin(phase)+.55*sin(phase*1.6)
   const spread=1-a+1-end
   const Y=C.horizon+142+(j-3)*5.82-X*.016+2*sin(.036*X-t*2.54)
   const dx=ripple*(1.08+spread*6)
   const dy=sin(X*.02+t*2.35)*1.24+spread*(r-.5)*28
   const light=(.73+.18*r+.07*cos(phase))*a*end
   mark(X+dx,Y+dy,r>.74?'x':'=',light,.88)
   mark(X+dx*1.6,Y+dy+2.9,'-',light*.76,.82)
  }
 }
}
function boat(t,C,mask){
 if(t<7.7||t>16.8)return
 const v=skiff(t,C),{x,y,scale,heel}=v
 if(mask){
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const X=3+i*6,Y=82+j*9
   if(occluded(v,X,Y))field[j*cols+i]*=.015
   else if(X<450&&X>95&&X<x-74){
    const dist=(Y-C.horizon-142+X*.016)/26
    field[j*cols+i]*=1-.92*bell(dist)*ease(0,67,x-X-74)*(1-ease(13,14.66,t))
   }
  }
  return
 }
 // Each crest remains behind the stern and dissipates as it widens.
 for(let j=0;j<188;j++){
  const k=rand(j+807),X=6*j+3*sin(t*2+j),len=x-X
  if(len<33||len>552)continue
  const w=len/552
  const strength=(1-w)**1.06*ease(33,88,len)
  for(let side of [-1,1]){
   const Y=y+(len*.114+4+6*k)*side+2.3*sin(X*.055-t*3)
   mark(X,Y,k>.61?'=':'-',strength*(.54+.42*k),.9)
   if(k>.34)mark(X,Y+side*6*k,':',strength*.46)
  }
  if(k>.39)mark(X,y+3*sin(t*3+j),'~',.58*strength,.72)
  if(len>68&&X>382)mark(X,y+4+min(22,len*.087)+2*sin(X*.067-t*4),k>.76?'=':'-',.82*strength,.95)
 }
 moonWriting(t,C,v)
 if(x>1190||x< -110)return
 // A fine gaff rig. The mirrored strokes break into horizontal ripples.
 function inkAt(u,h,ch,l,size=.72,mirror=true){
  let X=x+scale*u,Y=y+scale*(h+heel*u)
  mark(X,Y,ch,l,size*scale)
  if(!mirror)return
  let k=rand(Math.round(h*47+u*13)+182)
  if(k<.22)return
  let p=h*.24-t*3.13+u*.016
  const dx=(sin(p)+.36*cos(p*1.73))*(2.1-h*.079)
  mark(X+dx,y+.74*(y-Y)+2*sin(p*.94),k>.62?'=':'-',l*(.27+.38*k)*(1+h/315),.78)
 }
 function rope(a,b,c,d,ch,l,step=5,size=.69){
  let n=Math.ceil(Math.hypot(c-a,d-b)/step)
  for(let i=0;i<=n;i++)inkAt(mix(a,c,i/n),mix(b,d,i/n),ch,l,size)
 }
 rope(-81,-29,3,-154,'/',.42,5,.61)
 rope(4,-150,89,-29,'\\',.67,5,.59)
 rope(3,-30,0,-165,'|',.96,4.8,.73)
 rope(-63,-45,4,-42,'=',.78,4)
 rope(0,-148,-45,-121,'/',.84,4)
 // A bowed leech, dark stitched seams and a separate, wind-filled jib.
 for(let j=0;j<24;j++){
  const f=j/23,h=-145+98*f
  const a=-3-38*min(1,f/.25)-24*max(0,(f-.25)/.75)-6*sin(f*3.14),b=-3+.9*f
  const c=9+12*f+3*sin(f*3.14+t*1.1),d=9+62*f**1.31
  for(let u=a;u<=b;u+=4.23){
   let p=(u-a)/(b-a||1),full=sin(3.14*p)
   let L=.42+.43*full+.13*cos(p*6+t*.8)
   inkAt(u,h+3*full*f,j%6===5?'-':p<.12?'#':p<.62?'%':'+',j%6===5?.44:L,.64)
  }
  if(j<3)continue
  for(let u=c;u<d;u+=4.2){
   let p=(u-c)/(d-c)
   inkAt(u,h+12-6*p*f,j%8===6?'-':p>.6?'#':'x',.37+.58*p,.63)
  }
 }
 rope(20,-35,73,-41,'-',.85,4)
 for(let j=0;j<6;j++)inkAt(-j*3.7,-162+2*sin(j*.93+t*3),j<3?'#':'=',.83-j*.061,.65)
 inkAt(0,-167,'+',1,.78)
 // Low cabin, deck fittings and a long raised bow.
 rope(-45,-29,-36,-38,'/',.75,4)
 rope(-36,-38,3,-37,'_',.94,4)
 rope(4,-36,14,-27,'\\',.74,4)
 for(let j=0;j<4;j++)inkAt(-31+9*j,-31,'o',.65,.62)
 for(let j=0;j<12;j++){
  let u=-78+j*14
  if(u< -44||u>13)inkAt(u,-30-(u/45)**2,'|',.63,.54)
 }
 for(let u=-87;u<=96;u+=4){
  const h=-25-4*(u/88)**2-6*ease(56,96,u)
  inkAt(u,h,'=',.96,.67)
  if(u< -68||u>62)inkAt(u,h+5,':',.56,.68)
 }
 rope(-86,-28,-66,-3,'\\',.73,4)
 rope(-66,-3,57,-2,'_',.61,5)
 rope(57,-3,78,-12,'/',.87,4)
 rope(78,-12,96,-35,'/',.94,4)
 for(let j=0;j<8;j++)inkAt(-5+(j-3.5)*14.1,-13,'ARABELLA'[j],1,1.69,false)
 for(let j=0;j<32;j++){
  let q=rand(j+65)
  inkAt(64+q*38,-3+sin(j+t*4)*q*4,'-',.82*(1-q),.79,false)
 }
}




