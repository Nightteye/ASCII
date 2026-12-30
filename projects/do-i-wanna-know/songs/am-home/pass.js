function camera(t){
 const z=drive(t),x=bends(z),yaw=(bends(z+15)-bends(z-4))/19
 const {lift}=home(t)
 const horizon=665+49*ease(13,18,t)-112*ease(18,24,t)+12*sin(z/36)+90*lift
 const height=2.47+17*(1-ease(16,22.6,t))+lift*15
 function point(d,offset=0,up=0){
  const scale=675/d
  return [540+scale*(bends(z+d)-x+offset-d*yaw),horizon+(height-up)*scale,scale]
 }
 return {z,x,yaw,horizon,height,point}
}
function stamp(x,y,w,h,l){
 let i0=max(0,Math.round((x-w*.5-3)/6)),i1=min(cols-1,Math.round((x+w*.5-3)/6))
 for(let j=max(0,Math.round((y-h*.5-82)/9));j<=min(rows-1,Math.round((y+h*.5-82)/9));j++)
  for(let i=i0;i<=i1;i++)field[j*cols+i]=l
}
function wire(a,b,w,l){
 let n=Math.ceil(max(abs(b[0]-a[0])/5,abs(b[1]-a[1])/7))
 for(let i=0;i<=n;i++){
  let k=i/(n||1)
  stamp(mix(a[0],b[0],k),mix(a[1],b[1],k),w,w*.52,l)
 }
}
function fir(x,y,h,id,light){
 let w=h*(.13+.092*rand(id))
 if(x+w<0||x-w>1080||h<8)return
 let lo=max(0,Math.ceil((y-h-82)/9)),hi=min(rows-1,floor((y-82)/9))
 for(let j=lo;j<=hi;j++){
  let f=1-(y-82-j*9)/h
  let k=f*(9+rand(id)*7),q=k%1
  let b=w*(.035+f**.78*(.47+.53*q))
  if(f>.9)b=.054*w
  for(let i=max(0,Math.round((x-b-3)/6));i<=min(cols-1,Math.round((x+b-3)/6));i++){
   let v=(i*6+3-x)/b,r=rand(id+floor(k)*251+floor(v*11))
   if(abs(v)>.63+r*.53&&f<.9)continue
   let side=x<540?v:-v
   field[j*cols+i]=light+.035*r+(f<.9&&side>.29&&r>.36?(.24*r+.1*q)*sat(h/140):0)
  }
 }
}
function cableHeight(u){
 return u<0?1.4+11.6*((u+39)/39)**2:u>44?1.4+11.6*((62-u)/18)**2:3.1+9.9*((u-22)/22)**2
}
function route(t,C){
 const {point,z,height,horizon}=C
 const reveal=ease(15.18,19.65,t)
 if(!reveal)return
 const old=reveal<1?field.slice():null
 const water=z<74?field.slice():null
 const mirrored=water?mirrorSpan(t,C):null
 const {lift}=home(t)
 const fog=ease(16,22,t)
 // Recede toward the same vanishing point as the bridge.
 for(let j=0;j<rows;j++){
  let y=82+j*9
  if(y<=horizon)continue
  let d=C.depth?C.depth(y):675*height/(y-horizon),[x,,s]=point(d),Z=d+z
  let w=3.65*s
  for(let i=0;i<cols;i++){
   let a=i*6+3,dx=abs(a-x),p=j*cols+i
   let r=grain(dx/s*2,Z*1.4)
   let v=.14+.12*r+.19*exp(-d/42)*bell(dx/(w*.8))
   if(dx>w){
    if(Z<74){
     // Preserve the moonlit panorama right up to the moving bank.
     const wave=grain(i*.11,j*3.8+t*1.15)
     const sample=clipReflection(mirrored,i,j,t)
     const shadow=1-.59*exp(-(dx-w)/max(12,s*2))
     const glimmer=.067+.16*wave**3
     const lake=shadow*(water[p]*.97+glimmer)+sample*(.59+.85*wave)
     const soil=.09+.28*grain(dx/s*.4,Z*.95)+.24*exp(-(dx-w)/47)
     field[p]=mix(lake,soil,ease(69,74,Z))
     continue
    }else v=.09+.28*grain(dx/s*.4,Z*.95)+.24*exp(-(dx-w)/47)
   }else{
    v*=.58
    // Slanting gaps in the canopy sweep across the surface.
    const forest=ease(70,98,Z)
    const lane=(a-x)/s
    const sun=grain(Z*.31+.24*lane,12+lane*.075)
    const sheen=bell((lane-1.48)/.3)+bell((lane+1.48)/.3)
    v+=forest*(.12*sheen*r+.14*(sun-.55))
    if(dx<max(3,.086*s)&&((Z+220)%5.5<2.65))v=1
    if(abs(dx-w+max(6,.24*s))<max(3,s*.045))v=.79
    if(abs(dx-w+max(10,.4*s))<max(3,s*.024))v=.42
   }
   field[p]=mix(v,.23,ease(70,218,d))
  }
 }
 // Traverse fixed world coordinates from the background forward.
 for(let Z=floor(z+233);Z>z+1.65;Z--){
  let d=Z-z,alpha=1-ease(121,233,d)
  for(let side of [-1,1]){
   if(Z>70){
    for(let row=0;row<3;row++){
     let id=Z*937+side*15+row*97
     if(rand(id)<.26||(side>0&&Z>199&&Z<211&&!row))continue
     let lateral=6.3+row*7+rand(id+487)*6
     let [x,y,s]=point(d,side*lateral,(lateral-6)*.25)
     fir(x,y,s*(3.2+rand(id+8)*11),id,.021+.23*ease(9,151,d))
    }
   }
   if(Z===210&&side===1)milepost(C,d)
   if(d>117)continue
   let edge=side*4.12
   let [x,y,s]=point(d,edge)
   if(Z<75||Z%44<17){
    if(Z%2===0)wire([x,y],point(d,edge,.86),s*.065,.38)
    wire(point(d,edge,.8),point(d+1,edge,.8),s*.073,.76)
    wire(point(d,edge,.57),point(d+1,edge,.57),s*.054,.45)
   }
   if(Z%11===0){
    let a=point(d,edge,1.16)
    wire([x,y],a,s*.086,.62)
    stamp(a[0],a[1],s*.124,s*.135,1.4)
    if(d<28){
     const intensity=(1-ease(7,28,d))*(.44+.5*answer(t,side<0?0:1))
     stamp(a[0],a[1]+s*.23,s*.12,s*.08,.11)
     stamp(a[0],a[1],s*.31,0,.36+intensity)
     stamp(a[0],a[1],s*.14,s*.16,1.24)
    }
   }
   if(Z<-39||Z>61)continue
   // Suspension cables and hangers on the two spans.
   const heightAt=cableHeight
   let h=heightAt(Z),a=point(d,edge,h)
   wire(a,point(d+1,edge,heightAt(Z+1)),s*.081,.94)
   if(Z%4===0&&t>19.6){
    let glow=answer(t-d*.013,side<0?0:1)*ease(19.6,21,t)
    stamp(a[0],a[1],s*.22*glow,s*.24*glow,.94+glow)
   }
   if(Z%3===0&&s>7)wire(a,point(d,edge,.78),0,.38)
   if(Z===0||Z===44){
    let roof=point(d,edge,13.5)
    wire([x,y],roof,s*.57,.38)
    wire([x+side*.19*s,y],[x+side*.19*s,roof[1]],s*.13,.085)
    wire([x-side*.3*s,y],[x-side*.3*s,roof[1]],s*.05,.92)
    if(side===1){
     for(let ht of [8.7,11.6]){
      wire(point(d,-4.12,ht),point(d,4.12,ht),s*.43,.58)
      wire(point(d,-4.12,ht-.24),point(d,4.12,ht-.24),s*.07,.97)
     }
     wire(point(d,-4.12,8.7),point(d,4.12,11.6),s*.18,.39)
     wire(point(d,4.12,8.7),point(d,-4.12,11.6),s*.18,.39)
     if(Z===44)stamp(540,point(d,0,8.7)[1],s*5.5,s*.58,.075)
    }
   }
  }
 }
 if(old)for(let i=0;i<field.length;i++){
  const y=82+floor(i/cols)*9,depth=sat((y-horizon)/470)
  const edge=abs(i%cols-89.5)*6
  const deck=edge<18+depth*132
  const f=deck?ease(15.3+1.68*depth,18.4+1.23*depth,t):ease(17.12,19.65,t)
  field[i]=mix(old[i],field[i],f)
 }
}

// Reflect the same tower, stay and catenary coordinates used on the deck.
// The central span hides most of its own reflection from this angle.
// Displace the cable glints along the sloped wake beside each abutment.
function mirrorSpan(t,C){
 const image=new Float32Array(field.length)
 const {z,point,height,horizon}=C
 for(const side of [-1,1]){
  const sample=(Z,h,offset=0)=>{
   const d=Z-z
   const [x,y,s]=point(d,side*(4.12+offset))
   const fall=h*s*.83
   return [x+side*(fall*3.65/height+fall*.54+1.13*s),y+fall+.29*s]
  }
  function thread(A,B,light,width=1){
   const n=max(1,Math.ceil(max(abs(B[0]-A[0])/3,abs(B[1]-A[1])/4)))
   for(let k=0;k<=n;k++){
    let i=Math.round((mix(A[0],B[0],k/n)-3)/6)
    let j=Math.round((mix(A[1],B[1],k/n)-82)/9)
    if(j<0||j>=rows||i<0||i>=cols)continue
    for(let m=-width;m<=width;m++){
     if(i+m<0||i+m>=cols)continue
     const p=i+m+j*cols
     image[p]=max(image[p],light/(1+1.05*abs(m)))
    }
   }
  }
  for(let Z=Math.ceil(z+4);Z<=74;Z++){
   let s=675/(Z-z)
   thread(sample(Z,.83),sample(Z+1,.83),.54)
   if(Z%4===0)thread(sample(Z,.03),sample(Z,1.12),.49)
   if(Z< -39||Z>=62)continue
   let h=cableHeight(Z)
   thread(sample(Z,h),sample(Z+1,cableHeight(Z+1)),.99)
   if(Z%3===0)thread(sample(Z,.76),sample(Z,h),.44,0)
   if(Z===0||Z===44){
    thread(sample(Z,0),sample(Z,13.5),.8,min(4,Math.ceil(s*.055)))
    for(let ht of [8.7,11.6])thread(sample(Z,ht),sample(Z,ht,-4.12),.7)
   }
  }
 }
 return image
}
function clipReflection(layer,i,j,t){
 const r=grain(i*.066,2.1*j+t*1.24)-.5
 const x=i+Math.round(r*5+sin(j*2.56-t*3.1)*.61)
 if(x<0||x>=cols)return 0
 return layer[x+j*cols]*(.49+.48*grain(i*.18,j*1.7+t*2))
}


