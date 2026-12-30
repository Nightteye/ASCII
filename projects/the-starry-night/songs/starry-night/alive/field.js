const {min,max,sin,cos,exp,floor,ceil,sqrt,hypot,atan2,round,abs,PI}=Math
const TAU=2*PI,duration=22, width=1080,height=1296,cols=180,rows=162,box=6,line=8
const clamp=x=>max(0,min(1,x)),mix=(a,b,u)=>a+(b-a)*u
function ease(a,b,v){const u=clamp((v-a)/(b-a));return u*u*(3-2*u)}
function hash(a,b){
 let n=Math.imul(a+37,139137)+Math.imul(b-164,732719)
 n=Math.imul(n^(n>>>13),1274126177)
 return ((n^(n>>>16))>>>0)/4294967296
}
function noise(x,y){
 const a=floor(x),b=floor(y),u=ease(0,1,x-a),v=ease(0,1,y-b)
 return mix(mix(hash(a,b),hash(a+1,b),u),mix(hash(a,b+1),hash(a+1,b+1),u),v)
}
const stars=[
 [138,49,59,4.1],[297,35,34,3.8],[442,42,56,2.8],[526,69,42,3.9],
 [783,91,70,2.2],[305,178,50,1.3],[416,331,32,2],[905,237,51,.6],
 [59,458,34,2.7],[170,487,46,1.9],[453,539,85,.1],[1160,172,152,0]
]
const lamps=[
 [618,870,11,7.3],[946,835,7,7.5],[882,871,9,7.72],[777,938,7,8.04],
 [750,942,5,8.14],[981,888,7,8.4],[1014,886,6,8.5],[1134,934,6,8.87],
 [742,856,5,9.3],[710,865,5,9.18],[127,887,4,10.2],[815,837,4,11.03]
]
const horizon=[[0,745],[84,732],[177,738],[306,721],[462,740],[553,697],[626,719],[694,699],[768,658],[845,635],[906,646],[995,626],[1049,611],[1116,599],[1142,557],[1178,547],[1176,532],[1230,511],[1280,516]]
const leftEdge=[[40,242],[110,236],[234,232],[291,241],[333,229],[386,217],[412,204],[370,195],[461,190],[531,208],[562,188],[680,185],[735,202],[793,185],[838,151],[895,161],[1014,188]]
const rightEdge=[[40,246],[92,260],[212,250],[259,258],[305,284],[403,285],[488,308],[531,312],[611,332],[676,347],[733,374],[667,357],[591,380],[655,393],[701,441],[760,480],[843,493],[917,582],[1014,596]]
function linear(table,x){
 let i=1
 while(i<table.length-1&&x>table[i][0])i++
 const [a,b]=table[i-1],[c,d]=table[i]
 return mix(b,d,clamp((x-a)/(c-a)))
}
// Integrate tangents along the original arcs, including the two opposing curls.
const knots=[]
function ribbon(points,r,power){
 const q=[points[0],...points,points.at(-1)]
 for(let i=1;i+2<q.length;i++){
  const [a,b,c,d]=q.slice(i-1,i+3),n=ceil(hypot(c[0]-b[0],c[1]-b[1])/17)
  for(let j=0;j<n;j++){
   const f=(j+.5)/n, pos=[],dir=[]
   for(let k=0;k<2;k++){
    const u=.5*(c[k]-a[k]),v=.5*(d[k]-b[k]),m=3*(c[k]-b[k])-2*u-v,l=2*(b[k]-c[k])+u+v
    pos.push(b[k]+f*(u+f*(m+f*l)));dir.push(u+f*(2*m+3*l*f))
   }
   const speed=power/hypot(...dir)
   knots.push([pos[0],pos[1],dir[0]*speed,dir[1]*speed,r])
  }
 }
}
ribbon([[-60,93],[95,246],[204,280],[345,257],[493,186],[627,174],[741,216],[783,307],[754,370],[685,383],[648,350],[657,314]],86,1)
ribbon([[581,345],[620,398],[712,423],[805,397],[865,369],[957,405],[978,488],[949,535],[875,546],[837,508],[858,461],[898,467],[890,499]],65,.86)
ribbon([[520,302],[498,376],[549,460],[648,500],[727,477],[811,426],[885,426],[920,468],[900,513],[855,500]],49,.86)
ribbon([[-75,615],[67,627],[195,687],[387,660],[544,619],[745,569],[939,578],[1047,531],[1144,445],[1320,358]],83,1.25)
ribbon([[-30,28],[168,107],[360,114],[575,119],[774,40],[865,-35]],65,.55)
ribbon([[753,-35],[908,41],[1001,216],[1094,328],[1286,284]],60,.6)
ribbon([[-30,276],[110,379],[253,394],[395,335],[486,260],[562,244],[615,272],[649,355],[712,356],[733,300]],51,.81)
ribbon([[625,583],[742,522],[786,488],[825,474],[845,519],[905,540]],44,.79)
const gw=161,gh=128,field=new Float32Array(gw*gh*2)
function sample(data,x,y,c=0,channels=3,w=1280,h=1014){
 x=max(0,min(x,w-1.001));y=max(0,min(y,h-1.001))
 const i=floor(x),j=floor(y),u=x-i,v=y-j,p=channels*(i+w*j)+c,b=p+channels*w
 return mix(mix(data[p],data[p+channels],u),mix(data[b],data[b+channels],u),v)
}
function fieldAt(x,y,k){return sample(field,x/8,y/8,k,2,gw,gh)}
function buildField(paint){
 for(let y=0;y<gh*8;y+=8)for(let x=0;x<gw*8;x+=8){
  let vx=.024,vy=0,sum=.064
  for(const [cx,cy,u,v,r] of knots){
   const d=((cx-x)**2+(cy-y)**2)/(r*r)
   if(d>4)continue
   const a=exp(-1.5*d);vx+=a*u;vy+=a*v;sum+=a
  }
  vx/=sum;vy/=sum
  // A local structure tensor gives the slant of the loaded brush.
  let xx=0,yy=0,xy=0
  for(let j=y-11;j<=y+11;j+=5)for(let i=x-11;i<=x+11;i+=5){
   const dx=sample(paint,i+3,j,1)-sample(paint,i-3,j,1)
   const dy=sample(paint,i,j+3,1)-sample(paint,i,j-3,1)
   xx+=dx*dx;yy+=dy*dy;xy+=dx*dy
  }
  const confidence=hypot(2*xy,xx-yy)/(xx+yy+1)
  const a=.5*atan2(2*xy,xx-yy)+PI/2,speed=hypot(vx,vy)
  const proj=(vx*cos(a)+vy*sin(a))/(speed+.0001),weight=abs(proj)*confidence*.95
  vx=mix(vx,cos(a)*Math.sign(proj)*speed,weight)
  vy=mix(vy,sin(a)*Math.sign(proj)*speed,weight)
  // Smooth turns through both eddies. Each core entrains the current at its rim.
  for(const [cx,cy,rx,ry] of [[657,329,161,143],[878,488,103,81]]){
   const dx=(x-cx)/rx,dy=(y-cy)/ry,r=hypot(dx,dy)+.0001
   const f=ease(1.38,.68,r),w=(.92+.13*sin(3*atan2(dy,dx)+r*6))*min(1,r*2.3)
   const pitch=.12*sin(3.7*r)-.1
   vx=mix(vx,(-dy+dx*pitch)*w/r,f)
   vy=mix(vy,(dx+dy*pitch)*w/r*ry/rx,f)
  }
  for(const [sx,sy,r] of stars){
   const dx=x-sx,dy=y-sy,d=hypot(dx,dy)+.00001,q=d/r
   if(q>1.65)continue
   const f=ease(1.65,.76,q), spin=.49*ease(.04,.76,q)*(sx===1160?.55:1)
   vx=mix(vx,-dy/d*spin,f);vy=mix(vy,dx/d*spin,f)
  }
  const tree=ease(linear(leftEdge,y)-26,linear(leftEdge,y)+7,x)*ease(linear(rightEdge,y)+25,linear(rightEdge,y)-2,x)*ease(34,91,y)
  const mask=(1-tree)*ease(-1,31,linear(horizon,x)-y)
  const p=2*((y/8)*gw+x/8)
  field[p]=vx*mask;field[p+1]=vy*mask
 }
}
// Compress the spaces between lights more than the orbs themselves.
function mapCell(u,v){
 let x=22+1230*u,y=11+988*v
 let sx=0,sy=0
 for(const [cx,cy,r] of stars){
   const d=((x-cx)**2+(y-cy)**2)/(r*r)
   if(d>5)continue
   const w=exp(-.39*d)
   sy+=(y-cy)*.37*w;sx-=(x-cx)*.14*w
 }
 const mid=exp(-(((x-623)/298)**2+((y-340)/190)**2))
 return [x+sx-(x-623)*.12*mid,y+sy+(y-340)*.15*mid]
}
