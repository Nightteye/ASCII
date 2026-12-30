// A fixed correspondence between printed lake cells and points on the span.
// Freeze only the selected glints. The water around them keeps moving.
const takeoff=13.55
const threads=[]
const waterChars=" .,:;+itxX%8#MW@"
function waterGlyph(n,v){
 const a=rand(n+531)
 if(v>.68&&a>.75)return '&'
 return waterChars[min(15,floor(v*14+1.75*a))]
}
function weave(){
 const C=camera(takeoff)
 field.fill(0)
 vista(takeoff,C)
 for(const side of [-1,1]){
  const drops=[],dest=[]
  for(let n=0;n<field.length;n++){
   const x=3+6*(n%cols),y=82+9*floor(n/cols),v=field[n]
   let r=(x-526)*side
   if(y<C.horizon+11||r<=0||r>436||v<.128)continue
   drops.push({n,x,y,v,ch:waterGlyph(n,v),score:v+.09*rand(n)})
  }
  // Two parallel seams of light travel from the far shore to the foreground.
  for(let j=0;j<73;j++){
   let u=j/72
   for(const rail of [3.65,4.12])
    dest.push({kind:'rail',u,height:rail===4.12?.8:0,offset:rail,
     start:13.62+u*1.61+(rail===4.12?.26:0),duration:1.49,l:.84})
  }
  for(let z of [44,0]){
   for(let j=0;j<=18;j++){
    let u=j/18
    dest.push({kind:'tower',z,height:13.5*u,offset:4.12,
     start:14.05+.98*u+(z?0:.38),duration:1.59,l:.94})
   }
   for(let height of [8.7,11.6])for(let j=1;j<=6;j++)
    dest.push({kind:'beam',z,height,offset:4.12*(1-j/6),
     start:15.04+.046*j+(z?0:.38),duration:1.56,l:.92})
  }
  for(let z=-39;z<62;z++){
   const height=cableHeight(z)
   dest.push({kind:'cable',z,height,offset:4.12,start:15.1+.018*min(abs(z),abs(z-44)),duration:1.94,l:.81})
   if(z%4===0)for(let h=1;h<height;h+=1.8)
    dest.push({kind:'stay',z,height:h,offset:4.12,start:15.94+.48*(1-h/height),duration:1.72,l:.48})
  }
  drops.sort((a,b)=>b.score-a.score)
  drops.length=min(drops.length,dest.length)
  // Order by destination and source height so the two currents stay legible.
  drops.sort((a,b)=>a.y-b.y)
  const guess=camera(17.4)
  dest.sort((a,b)=>landing(a,side,guess)[1]-landing(b,side,guess)[1])
  for(let j=0;j<drops.length;j++){
   const d=drops[j],goal=dest[floor(j*dest.length/drops.length)]
   threads.push({...d,...goal,side,start:goal.start+.14*rand(d.n)})
  }
 }
 field.fill(0)
}
function landing(g,side,C){
 const d=g.kind==='rail'?675*C.height/mix(675*C.height/169,1185-C.horizon,g.u):g.z-C.z
 return C.point(max(.1,d),side*g.offset,g.height)
}
function liftWater(t,C){
 if(t<takeoff||t>=19.65)return
 for(const g of threads){
  const k=ease(g.start,g.start+g.duration,t)

  let [x,y]=landing(g,g.side,C)
  const v=4*k*(1-k),u=(g.y-C.horizon)/500
  const curl=(g.kind==='rail'?26:55)+u*26
  x=mix(g.x,x,k)+g.side*v*(curl+8*sin(g.y*.04+t*3))
  y=mix(g.y,y,k)-v*(24+38*u)
  let l=mix(.15+1.16*g.v,g.l*(g.kind==='rail'?1:.7),k)+.23*v
  if(behindHull(t,C,x,y))continue
  mark(x,y,g.ch,l*(1-ease(max(17.45,g.start+g.duration),19.65,t)),.88)
 }
}

// A thin pine belt below the rock faces, with clusters of small lights at the waterline.
const shorePines=new Float32Array(N),windows=new Float32Array(N)
for(let i=0;i<N;i++){
 const x=i*2-660
 const ground=536-76*(1-bell((x-537)/353))+8*noise(x/62)+5*noise(x/21)
 let h=0
 for(let k=-3;k<=3;k++)h=max(h,(1-abs(k)/4)*(5+rand(i+k+167)*24))
 shorePines[i]=ground-h
 let light=0
 for(let [centre,w] of [[151,48],[308,36],[737,19],[855,57],[989,29]]){
  let lamp=rand(floor((i+3)/3)*114)
  light=max(light,bell((x-centre)/w)*(lamp>.66?.65+.35*lamp:0))
 }
 windows[i]=light
}
function shoreline(x,y,l,t,reflected){
 let i=max(1,min(N-2,Math.round((x+660)*.5))),val=l
 const cover=ease(7.6,10.4,t)*(1-ease(23.3,28,t))
 if(!cover)return l
 const bank=536-76*(1-bell((x-537)/353))+8*noise(x/62)+5*noise(x/21)
 if(y>shorePines[i]&&y<550){
  const depth=ease(bank,550,y)
  val=.034+.095*depth+.063*grain(x*.11,y*.046)+.05*rand(i)
 }
 let h=542+5*noise(x/35)
 let lit=(windows[i-1]+windows[i]*2+windows[i+1])*.25
 val+=lit*(reflected?.54:.99)*bell((y-h)/5.8)
 if(reflected)val+=lit*.49*exp(-abs(y-h)/36)*grain(x/23,y/9-t)
 if(y>541&&y<548)val+=.12*grain(x/33,97)
 return mix(l,val,cover)
}
function wake(t,C){
 if(t<9.45||t>19.55)return
 // Perspective compresses the reflected rings toward the far shore.
 for(let [start,x,z] of [[9.62,265,180],[12.58,812,258],[14.11,455,325],[15.35,605,240],[16.42,536,119]]){
  let age=t-start
  if(age<0||age>3.05)continue
  const r=127*(1-exp(-age*.94))
  for(let j=0;j<3;j++){
   let R=r-j*17
   if(R<2)continue
   for(let k=0;k<76;k++){
    let a=k*tau/76,seed=rand(k+j*634)
    if(seed<.24)continue
    let X=x+R*cos(a),Y=C.horizon+z+R*.147*sin(a)
    let l=.61*ease(0,.27,age)*(1-ease(.53,3.05,age))*(1-j*.16)*(.56+.44*seed)
    if(k%2&&abs(cos(a))>.66)continue
    if(behindHull(t,C,X,Y))continue
    mark(X,Y,k%4?'-':'.',l,.87)
   }
  }
 }
}
// Two falling stars answer one another in the open sky between the pines.
function starfall(t){
 for(let [start,x,y,dx,dy,p] of [[26.79,125,107,354,154,0],[28.06,923,100,-286,128,1]]){
  let age=t-start
  if(age<0||age>1.42)continue
  for(let i=0;i<31;i++){
   let u=(age-i*.013)/1.02
   if(u<0||u>1)continue
   let light=ease(0,.11,u)*(1-ease(.62,1,u))*(1-i/31)**1.6
   let X=x+dx*u,Y=y+dy*(.7*u+.3*u*u)
   mark(X,Y,i===0?'*':i<5?'+':'.',light*(1+.4*answer(t,p)),i===0?1.67:1)
   if(!i){mark(X,Y-10,'|',light*.73);mark(X,Y+10,'|',light*.73)}
  }
 }
}
// A small route marker on the last long curve. Draw at its own depth.
function milepost(C,d){
 const [x,y,s]=C.point(d,5.44,3.43)
 if(x>1350||x<0||d>55)return
 let k=s*.217
 wire([x,y],[x,y+3.43*s],.11*s,.61)
 stamp(x,y,k*15,k*9,.085)
 for(let a of [-1,1]){
  stamp(x,y+a*4.5*k,15*k,.035*s,.53)
  stamp(x+a*7.5*k,y,.03*s,9*k,.58)
 }
}
// Sub-cell lettering keeps the digits legible when the post is still distant.
function routeDigits(C){
 const d=210-C.z
 if(d<1.65||d>34)return
 const [x,y,s]=C.point(d,5.44,3.43)
 if(x>1350)return
 const k=s*.217,light=1-ease(21,34,d)
 const mask=['11101110111','10001010100','11101010111','00101010001','11101110111']
 for(let j=0;j<5;j++)for(let i=0;i<11;i++)if(mask[j][i]==='1'){
  const count=Math.max(1,Math.round(k/7))
  for(let a=0;a<count;a++)for(let b=0;b<count;b++)
   mark(x+(i-5+(a+.5)/count-.5)*k,y+(j-2+(b+.5)/count-.5)*k,'#',light,max(.55,k/count/8))
 }
}

