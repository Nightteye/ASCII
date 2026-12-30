// The path uses the very same longitudinal coordinate as the map trail.
function hillside(t){
  return 655+176*ease(24.7,32.2,t)+536*ease(34.5,39.8,t)
}
function road(u,t){
  const z=1-clip(u),y=hillside(t)+555*z**1.55
  const x=540+z**.72*226*sin(11*z-2.9+.9*sin(.43*t))
  return [x,y]
}
function cloudNoise(x,y){
  const X=floor(x),Y=floor(y),u=ease(0,1,x-X),v=ease(0,1,y-Y)
  const i=X+Y*131
  return mix(mix(R(i),R(i+1),u),mix(R(i+131),R(i+132),u),v)
}
function lunarPlate(){
  const a=surface(500,500),data=a.createImageData(500,500)
  for(let y=0;y<500;y++)for(let x=0;x<500;x++){
    const r=hypot(x-250,y-250)/248
    if(r>1)continue
    let n=0
    for(let j=0;j<7;j++){
      const s=84*.53**j
      n+=(cloudNoise(x/s,y/s)-.48)*.64**j
    }
    const maria=ease(-.28,.22,n-.12)
    const l=clip(.63+.27*maria+.33*n+.2*(.5-x/500)+.25*ease(.89,1,r))
    const i=(x+500*y)*4
    data.data[i]=254*l;data.data[i+1]=220*l+31;data.data[i+2]=185*l+68;data.data[i+3]=255
  }
  a.putImageData(data,0,0)
  return a.canvas
}
const moon=lunarPlate()
function lunar(t){
  return [560+52*sin(t*.29),twilight(t),138+54*ease(21,29,t)+66*ease(32,36,t)]
}
function hills(t,h){
  const drift=55*ease(22,30,t)
  for(let j=0;j<4;j++){
    const altitude=x=>{
      const a=x+drift*(j+1)
      return h-208+63*j+58*cos(a*.008+j*2)+30*sin(.013*a+j*12)
        +61*sin(.006*x-1.5)+12*cloudNoise(a*.04,j)
    }
    const color=['#643358','#342449','#17223a','#091b26'][j]
    g.beginPath()
    for(let x=-5;x<1093;x+=6)g.lineTo(x,altitude(x))
    g.lineTo(1100,1460);g.lineTo(-20,1460)
    style(grad(0,h-265+j*69,0,h+44+j*69,color,'#030612'),['#c97873','#805684','#537498','#318879'][j],4)
    if(j<2)continue
    for(let i=0;i<158;i++){
      const x=R(i+184*j)*1250-12-drift*j
      const y=altitude(x),r=(15+R(i+9)*71)*(abs(x-540)/540+.1)
      g.beginPath();g.moveTo(x-r*.28,y+6);g.lineTo(x,y-r);g.lineTo(x+r*.26,y+6)
      style(color)
    }
  }
}
function barley(x,y,h,t,v,k){
  const d=breeze(t,x)+sin(k*426)*.21
  const a=-h*d,X=x+a,Y=y-h
  const l=k%5,cream=l===1?'#ffe491':l===2?'#d09b54':'#b5cb77'
  g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+.13*a,y-h*.63,X,Y)
  style(null,v>.65?'#96b65c':'#4a8764',2.7+v*2.4)
  for(let j=0;j<3;j++){
    const z=.32+j*.17,x0=x+a*z*z,y0=y-h*z
    const s=(j%2?1:-1)*(.08+.14*R(k+22))
    g.beginPath();g.moveTo(x0,y0)
    g.quadraticCurveTo(x0+s*h*.42,y0-.26*h,x0+s*h,y0-.23*h)
    g.quadraticCurveTo(x0+s*h*.5,y0-.18*h,x0,y0)
    style(['#276545','#539258','#16635a'][j])
  }
  local(X,Y,h*.0062,-d*1.48,()=>{
    line(0,2,0,-49,'#fff2ad',2)
    for(let i=0;i<6;i++){
      const s=i%2?1:-1
      oval(4*s,-4-i*6,3.65,8.5,cream,null,0,s*.58)
      line(5*s,-i*6,10*s,-i*6-21,cream,1.6)
    }
  })
}
function meadow(t,h){
  if(h>1320)return
  const move=.058*(t-19)+.265*ease(22,30,t)
  const bank=x=>-((x-540)**2)*.000236*(1+.28*sin(x*.01+t*.3))
  g.beginPath();g.moveTo(0,1600)
  for(let x=0;x<=1080;x+=8)g.lineTo(x,h+bank(x))
  g.lineTo(1080,1600)
  style(grad(0,h-69,0,h+490,'#162638','#275447','#092d28','#010811'))
  for(let j=0;j<26;j++){
    g.beginPath()
    for(let x=0;x<1090;x+=11)g.lineTo(x,h+bank(x)*(1-j/26)+j*6+5*sin(j*.75+x*.012))
    style(null,j%3?'#6c99494d':'#08252095',3)
  }
  for(let j=0;j<60;j++){
    const u=1-j/59,[x,y]=road(u,t)
    const w=11+113*(1-u)**1.6
    oval(x,y,w,8+j*.28,grad(x-w,y,x+w,y,'#476947','#987641','#4a643e'))
  }
  for(let i=0;i<1760;i++){
    const k=i%2?-1:1,v=i/1760,[x,y]=road(1-v,t)
    const X=x+k*(14+112*v**1.6+R(i+90)*785)
    if(X<0||X>1080)continue
    const Y=y+11+bank(X)*(1-v)**2,H=9+v**2*(33+R(i+132)*123)
    const a=breeze(t,X)+.34*sin(i),c=['#16423c','#307756','#618450','#173c38','#052529','#084334','#97aa53'][i%7]
    line(X,Y,X-H*a,Y-H,c,3+v*6)
    if(i%11===0)oval(X-H*a,Y-H,3+v*4,5+11*v,i%3?'#e9a453':'#fff6aa',null,2,-a)
  }
  for(let j=0;j<95;j++){
    const k=j*19,v=(R(k)+move+1)%1
    const s=j%2?-1:1
    const x=540+s*(84+355*R(k+17)+v*176)
    const y=h+20+790*v**1.38+bank(x)*(1-v)**2
    if(x>1130||x< -50)continue
    fade(ease(1,.885,v),()=>barley(x,y,(47+v**1.65*(160+202*R(k+60)))*ease(0,.15,v)+1,t,v,k))
  }
  fill(0,1028,W,160,grad(0,1028,0,1162,'#00000000','#000000'))
}
function field(t){
  const h=hillside(t),[x,y,r]=lunar(t)
  const lift=ease(35.8,39.5,t)
  fade(1-lift,()=>{
    fill(0,0,W,1440,grad(0,h-671,0,h+44,'#010006','#06081a','#2b193d','#b6505b','#ffc267'))
    glow(x,y,r*2.08,'#dba4a57e')
    g.drawImage(moon,x-r,y-r,2*r,2*r)
    for(let i=0;i<12;i++){
      const X=((R(i+122)*1810+12*t)%1810)-360,Y=h-271+R(i+224)*162
      oval(X,Y,41+R(i)*259,3+R(i+441)*8,'#ef9c9055')
    }
    hills(t,h);meadow(t,h)
  })
}
