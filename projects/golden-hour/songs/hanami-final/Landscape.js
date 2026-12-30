// The pond and its banks share one profile in the scene and in Lake.frag.
function waterline(x){
 const u=x/1080
 return 1296*(.607+.11*u*u+.011*sin(8*u))
}
function foreground(x){
 return 1329-289*pow(x/1080,3)+17*sin(x/170)+7*sin(x/54)
}
function dot(ctx,x,y,r,s,c,a=0){
 ctx.fillStyle=c;ctx.beginPath()
 ctx.ellipse(x,y,r,s,a,0,tau);ctx.fill()
}
function stroke(ctx,points,w,c){
 ctx.lineWidth=w;ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle=c
 ctx.beginPath();ctx.moveTo(...points[0])
 for(const p of points.slice(1))ctx.lineTo(...p)
 ctx.stroke()
}
function poly(ctx,points,c){
 ctx.fillStyle=c;ctx.beginPath()
 for(const p of points)ctx.lineTo(...p)
 ctx.closePath();ctx.fill()
}
function wash(ctx,x,y,r,c){
 let g=ctx.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00')
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
}
function thicket(ctx,x,y,rx,ry,dark,light,scale=1){
 for(let k=0;k<38;k++){
  const a=range(0,tau),d=sqrt(rng()),u=x+cos(a)*d*rx,v=y+sin(a)*d*ry
  const h=.33+.22*bell()-.36*(v-y)/ry
  const size=range(10,32)*scale
  dot(ctx,u,v,size,size*.56,rgb(mix3(dark,light,Math.max(0,h*.63))),a)
  for(let i=0;i<24;i++){
   const b=range(0,tau),z=range(.53,1.47),dy=z*sin(b)
   const c=mix3(dark,light,Math.max(.01,h-.21*dy+.27*bell()))
   dot(ctx,u+size*cos(b)*z,v+size*.64*dy,range(2.5,10)*scale,range(1,5)*scale,rgb(c),b+.5)
  }
 }
}
function woods(ctx){
 ctx.fillStyle='#132725';ctx.fillRect(0,0,1080,1296)
 wash(ctx,504,290,606,'#c7bf70')
 for(let layer=0;layer<3;layer++){
  for(let i=0;i<19-4*layer;i++){
   let x=range(-60,1140),y=743,lean=range(-27,27)
   const weight=range(4,23)*(layer*.45+.5),col=['#34433377','#212d24a6','#0e211dd1'][layer]
   for(let s=0;s<8;s++){
    let a=x+lean+range(-22,22)
    stroke(ctx,[[x,y],[a,y-112]],weight*(1-s*.1),col)
    if(s>1){
     const side=rng()<.5?-1:1,b=a+side*range(44,143)
     stroke(ctx,[[x,y],[.6*x+.4*b,y-73],[b,y-109],[b+side*28,y-193]],weight*.22,col)
    }
    x=a;y-=112
   }
  }
  for(let k=0;k<19;k++){
   const x=range(0,1080)
   thicket(ctx,x,range(0,424),range(39,157),range(44,106),[11,31,26],[73,107,49],range(.64,1.55))
  }
  wash(ctx,487,292,521,'#cbd48956')
 }
 for(let i=0;i<27;i++){
  const x=range(-20,1110)
  thicket(ctx,x,range(520,669),range(70,167),range(45,129),[3,16,21],[29,67,41],1.4)
 }
 wash(ctx,608,235,408,'#ffecac84')
 wash(ctx,303,551,429,'#f6d88330')
 ctx.fillStyle='#1e341b';ctx.fillRect(0,681,1080,614)
 for(let i=0;i<18000;i++){
  const x=range(-20,1100),y=range(657,916)
  const spot=exp(-(((x-274)/248)**2+((y-733)/54)**2))
  const d=.5+.22*sin(x*.019+y*.074)+.16*sin(.047*x-.15*y)+.17*bell()
  const sun=.04+.15*d+spot*1.24*d
  dot(ctx,x,y,range(1,19),range(.6,5),rgb(mix3([8,25,17],[255,229,94],sun)),range(-.52,.37))
 }
 for(let i=0;i<13;i++){
  const left=i<6
  thicket(ctx,left?range(-105,90):range(670,1123),range(535,697),range(47,130),range(60,98),[3,19,22],left?[101,155,47]:[43,93,49],1.17)
 }
 for(let i=0;i<380;i++){
  const x=range(0,990),y=range(708,waterline(x)-4)
  const h=range(8,75),u=x+range(-15,23)
  stroke(ctx,[[x,y],[u,y-h]],range(.7,3),'#90b549')
  const v=y-h
  if(rng()<.47){
   const r=range(1,6)
   dot(ctx,u,v,r*1.45,r*.72,rng()<.53?'#ff9298':'#fff9b7',bell())
   dot(ctx,u-2,v-2,r*.51,r*.42,'#fffce1')
  }
 }
}
// A taper-following ribbon with fissures that curve with the branch.
function limb(ctx,path){
 const strips=[]
 for(let i=0;i<path.length-1;i++){
  const a=path[Math.max(0,i-1)],b=path[i],c=path[i+1],d=path[Math.min(i+2,path.length-1)]
  for(let j=0;j<9;j++){
   const t=j/9,q=t*t
   const p=b.map((v,k)=>v+.5*t*(c[k]-a[k]+t*(2*a[k]-5*v+4*c[k]-d[k])+q*(3*(v-c[k])+d[k]-a[k])))
   const angle=Math.atan2(c[1]-b[1],c[0]-b[0])
   strips.push([p[0],p[1],p[2]*(1+bell()*.052),angle])
  }
 }
 function edge([x,y,r,a],z){return [x+sin(a)*r*z,y-cos(a)*r*z]}
 poly(ctx,[...strips.map(p=>edge(p,-1)),...strips.map(p=>edge(p,1)).reverse()],'#140f19')
 for(let i=0;i<84;i++){
  const side=range(-1,1),first=Math.floor(range(0,strips.length-2))
  const path=strips.slice(first,first+range(5,22)).map((p,j)=>edge(p,side+sin(j*.42+i)*.075+bell()*.06))
  const h=Math.max(0,side-.45)
  stroke(ctx,path,range(.024,.15)*strips[first][2],rgb(mix3([37,22,26],[248,165,92],h*rng()+.14*bell())))
 }
 for(let i=0;i<strips.length-3;i+=3){
  stroke(ctx,strips.slice(i,i+4).map(p=>edge(p,.98)),Math.max(1,strips[i][2]*.084),rng()<.47?'#efb26a':'#8e5a45')
 }
}
function cherry(ctx){
 const arms=[
 [[871,873,46],[915,777,44],[929,633,47],[904,522,49],[866,406,55],[812,338,54],[777,222,49],[803,126,52],[925,-81,83]],
 [[846,395,45],[769,305,34],[686,251,35],[642,176,32],[519,157,26],[379,169,21],[267,126,15],[153,156,10],[-50,101,3]],
 [[688,258,27],[591,244,23],[531,215,17],[419,236,11],[331,208,7],[249,270,3],[195,301,1]],
 [[526,153,25],[431,92,20],[332,37,17],[224,5,11],[140,-60,6]],
 [[884,464,33],[901,362,38],[971,310,29],[1022,179,20],[1100,114,10]],
 [[779,223,34],[725,147,31],[661,89,20],[581,65,17],[473,-24,9]],
 [[906,550,16],[844,521,13],[768,452,9],[698,436,6],[632,464,1]],
 [[913,741,27],[911,814,33],[970,878,13],[1070,897,2]],
 [[925,775,30],[880,807,28],[784,853,11],[729,848,1]],
 [[889,795,17],[853,847,18],[820,863,2]],
 [[937,617,18],[988,538,14],[1010,459,11],[1098,403,4]]]
 // Keep the bark and planting seeds stable while trimming the side limb
 // behind the hanging flowers. The glade to their left is open.
 for(const arm of arms){
  ctx.save()
  if(arm[0][0]===906){ctx.beginPath();ctx.rect(765,0,315,1296);ctx.clip()}
  limb(ctx,arm)
  ctx.restore()
 }
}
function boulder(ctx,x,y,r,h,amount){
 const tone=t=>rgb(mix3([32,35,37],[255,241,215],amount*t))
 const a=range(-.38,.22)
 let points=[[-1,0],[-.91,-.47],[-.5,-.88],[a+.39,-1],[.81,-.65],[1,-.08],[.49,.074],[-.5,.06]].map(([u,v])=>[x+u*r,y+(v+bell()*.12)*h])
 poly(ctx,points,tone(.28))
 const center=[x+a*r,y-.55*h]
 poly(ctx,[points[0],points[1],points[2],center,points[7]],tone(.55))
 poly(ctx,[points[1],points[2],points[3],points[4],center],tone(.89))
 stroke(ctx,points.slice(1,4),2.6,tone(1.41))
}
function grass(ctx,x,y,h,light){
 for(let i=0;i<25;i++){
  const a=range(-1,1),b=h*range(.42,1.23)*(1-.45*abs(a))
  const u=x+a*h*.22,v=y+range(-3,8)
  const col=mix3([5,30,22],[195,240,100],light*range(.07,1.04))
  poly(ctx,[[u-3,v],[u+a*b*.21-5,v-b*.55],[u+a*b*.74,v-b],[u+a*b*.21+3,v-b*.48],[u+3,v]],rgb(col))
 }
}
function banks(ctx,front){
 const profile=front?foreground:waterline
 if(front){
  const coast=Array.from({length:110},(_,i)=>[i*10,profile(i*10)])
  poly(ctx,[...coast,[1100,1340],[0,1340]],'#101d1c')
 }
 for(let i=0;i<(front?69:110);i++){
  const x=range(0,1100),y=profile(x)+range(-9,16),size=front?range(12,52):range(13,43)
  const light=front?range(.18,.67):range(.37,1.05)
  boulder(ctx,x,y,size,size*range(.46,1.12),light)
 }
 for(let i=0;i<45;i++){
  const x=front?range(465,1160):range(-10,1100)
  if(!front&&x>198&&x<549&&rng()<.85)continue
  grass(ctx,x,profile(x)+range(-10,21),range(23,front?103:88),range(.37,1.13))
 }
 if(front){
  thicket(ctx,931,1273,232,68,[3,16,20],[58,119,44],1.51)
  thicket(ctx,1090,1200,114,44,[9,23,28],[99,129,36],1.3)
  for(let i=0;i<53;i++){
   const x=range(644,1130),y=foreground(x)+range(-45,92)
   stroke(ctx,[[x+18,y+84],[x,y]],2,'#87a541')
   for(let j=0;j<5;j++)dot(ctx,x+cos(j*1.257)*6,y+sin(j*1.257)*5,range(3,9),range(2,6),rng()<.6?'#fb90ad':'#ffe2ce',j*1.257)
   dot(ctx,x,y,3,3,'#efac66')
  }
 }
}
