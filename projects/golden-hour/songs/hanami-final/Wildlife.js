// Trajectories in scene pixels with explicit arrival times. Derivatives at
// a knot use both adjacent segments, so the flight continues through it.
const sat=x=>Math.max(0,Math.min(1,x))
function ease(a,b,x){let u=sat((x-a)/(b-a));return u*u*(3-2*u)}
const pulse=(a,b,c,d,x)=>ease(a,b,x)*ease(d,c,x)
function route(keys,t){
 let i=0
 while(i<keys.length-2&&keys[i+1][0]<t)i++
 const a=keys[Math.max(0,i-1)],b=keys[i],c=keys[i+1],d=keys[Math.min(i+2,keys.length-1)]
 const dt=c[0]-b[0],s=sat((t-b[0])/dt),k=s*s*(3-2*s)
 return [1,2].map(j=>b[j]+k*(c[j]-b[j])+dt*s*(1-s)*(
   (1-s)*(c[j]-a[j])/(c[0]-a[0])-s*(d[j]-b[j])/(d[0]-b[0])))
}
function shape(c,fill,coords){
 c.beginPath();c.moveTo(...coords[0])
 for(const p of coords.slice(1)){
  if(p.length===6)c.bezierCurveTo(...p)
  else if(p.length===4)c.quadraticCurveTo(...p)
  else c.lineTo(...p)
 }
 c.closePath();c.fillStyle=fill;c.fill()
}
const shoal=[
 [[-2,-236,1020],[0,-60,1101],[3,154,1097],[5,314,1067],[6,416,1070],[7.7,524,1052],[10,622,1071],[12,695,1120],[14,628,1151],[16,497,1101],[18.8,345,1019],[21,232,962],[23,39,988],[25,-170,1034]],
 [[-2,1032,933],[0,924,981],[3.7,668,1109],[7,410,1154],[9,238,1098],[11.7,103,1009],[14,205,961],[16,344,944],[18,495,973],[21,619,1050],[23,754,1036],[26,1014,978]]
]
// Walk backwards along a flexible midline, inextensible between joints.
function koi(c,t,id){
 const path=shoal[id],head=route(path,t)
 const surface=id?pulse(.4,4,20,24,t):pulse(0,1.9,21,24.8,t)
 if(surface<=0)return
 const dive=id?.36+.64*pulse(1,4,9,13,t)+.5*pulse(14,17,19,23,t):.975-.45*pulse(7.8,10,11,14.9,t)
 const length=id?145:181
 const spine=[head],normal=[],phase=t*4.3+id*2+sin(2.2*t)*.41
 for(let j=0;j<=28;j++){
  const f=j/28,u=t-f*1.18
  const a=route(path,u-.06),b=route(path,u+.06)
  const angle=Math.atan2(b[1]-a[1],b[0]-a[0])+
   (.04+.66*f*f)*sin(phase-5.6*f)
  const x=cos(angle),y=sin(angle)
  normal.push([-y,x])
  spine.push([spine[j][0]-length*x/28,spine[j][1]-length*y/28])
 }
 const pt=(j,r)=>[spine[j][0]+normal[j][0]*r,spine[j][1]+normal[j][1]*r*.81]
 const width=j=>length*.166*pow(Math.max(0,sin(Math.PI*pow(j/23,.68))),.64)*(1-.023*j)
 c.save();c.globalAlpha=surface*dive
 for(const s of [-1,1]){
  const flap=sin(phase-2.6)*5
  shape(c,id?'#f6cb68':'#ffd6a0',[pt(6,s*11),[...pt(6,s*32),...pt(10,s*(41+flap)),...pt(13,s*(38+flap))],[...pt(13,s*25),...pt(11,s*10)]])
  shape(c,'#ffbd64',[pt(19,s*3),[...pt(23,s*6),...pt(26,s*23),...pt(28,s*20)],[...pt(26,s*5),...pt(25,0)],pt(19,0)])
 }
 const body=[]
 for(let j=0;j<23;j++)body.push(pt(j,width(j)))
 for(let j=22;j>=0;j--)body.push(pt(j,-width(j)))
 poly(c,body,id?'#ffb629':'#fff1cf')
 c.save();c.clip()
 for(const [j,w,h,k] of [[4,15,17,-2],[10,16,16,11],[14,11,13,1],[18,8,10,-6]]){
  dot(c,...pt(j,k),w,h,id?'#ffde62':'#ff3810',id*.44-j)
 }
 stroke(c,[pt(7,0),pt(12,-2),pt(17,0)],4,'#fff9c581')
 for(const s of [-1,1])dot(c,...pt(4,s*width(4)*.8),3.3,3.2,'#32251e')
 c.restore();c.restore()
}
const lilyPads=[[56,930,43],[114,913,26],[92,954,29],[885,1037,40],[815,1056,31],[915,1005,19],[775,1100,23]]
function lilies(c,t){
 for(const [x,y,r] of lilyPads){
  c.save();c.translate(x+4*sin(.77*t+r),y+2*cos(1.45*t+r))
  c.scale(1,.43);c.rotate(r+.22*sin(.73*t))
  c.beginPath();c.moveTo(0,0);c.arc(0,0,r,.18,tau-.19);c.closePath()
  const g=c.createLinearGradient(0,-r,0,r)
  g.addColorStop(0,'#9fbd53');g.addColorStop(.62,'#477f43');g.addColorStop(1,'#1d5035')
  c.fillStyle=g;c.fill();c.strokeStyle='#b6db87';c.lineWidth=2.1;c.stroke()
  for(let i=0;i<6;i++)stroke(c,[[0,0],[.88*r*cos(i+.5),.88*r*sin(i+.5)]],1.6,'#c7ec8561')
  c.restore()
 }
}
const flights=[
 [[0,-96,513],[1.7,131,580],[3.1,260,470],[4.5,404,532],[6,314,658],[7,207,708],[8,207,708],[9.8,276,614],[11,182,555],[12.8,-122,410]],
 [[17.9,-91,739],[19.8,175,660],[21.4,320,552],[22.7,508,457],[23.7,161,376],[24.95,-130,292]]
]
function butterfly(c,t,id){
 const path=flights[id]
 if(id===0){
  const x=207,y=727
  stroke(c,[[x-17,y+51],[x-3,y+15],[x,y]],4,'#95bb49')
  for(let j=0;j<5;j++)dot(c,x+12*cos(j*tau/5),y+6*sin(j*tau/5),11,6,j%2?'#ff819d':'#ffebca',.6*j)
  dot(c,x,y-4,6,5,'#ffe872')
 }
 if(t<path[0][0]||t>path.at(-1)[0])return
 const [x,y]=route(path,t)
 const rest=id===0?pulse(6.9,7.13,8.01,8.35,t):0
 const s=1.13
 const motion=1-rest,roll=.33*sin(5*t+id)+.15*sin(3*t)
 const wing=.59+.39*(motion*sin(t*20+1.7*sin(4.2*t))+rest*sin(4*t))
 c.save()
 c.translate(x+motion*(13*sin(4.4*t)+4*sin(7*t)),y+motion*(11*sin(5.51*t)+4*sin(10*t)))
 c.rotate(roll+.32*sin(t*2.7));c.scale(s,s)
 const edge='#73543b',body='#fff5bd'
 for(const k of [-1,1]){
  c.save();c.scale(k*(wing+.082*k*sin(5*t)),1)
  for(let layer=0;layer<2;layer++){
   if(layer)c.scale(.84,.82)
   shape(c,layer?body:edge,[[0,3],[3,-23,57,-44,46,-18],[40,9,22,7,0,3]])
   shape(c,layer?body:edge,[[1,2],[31,-3,42,25,17,24],[6,25,2,14,1,2]])
  }
  dot(c,32,-14,5.2,4,edge)
  dot(c,16,13,5.7,4.3,'#ffc560')
  c.restore()
 }
 dot(c,0,1,3,17,'#3f231c')
 c.restore()
}
