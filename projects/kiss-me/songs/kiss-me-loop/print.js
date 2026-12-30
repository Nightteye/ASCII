const W=1080,H=1162,canvas=document.querySelector('canvas')
const ctx=canvas.getContext('2d',{alpha:false})
function surface(w,h,read=false){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c.getContext('2d',{willReadFrequently:read})
}
const film=surface(W/2,H/2,true)
let g=film,seed=12904
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const noise=Float32Array.from({length:40000},rand)
const R=i=>noise[(i+4000000)%40000]
function local(x,y,s,ang,fn){
  g.save();g.translate(x,y);g.rotate(ang);g.scale(s,s);fn();g.restore()
}
function fade(v,fn){
  if(v<=.001)return
  g.save();g.globalAlpha*=clip(v);fn();g.restore()
}
function fill(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function style(c,l,w){
  if(c){g.fillStyle=c;g.fill()}
  if(l){g.strokeStyle=l;g.lineWidth=w;g.stroke()}
}
function path(d,c,l,w=5){
  const p=new Path2D(d)
  if(c){g.fillStyle=c;g.fill(p)}
  if(l){g.strokeStyle=l;g.lineWidth=w;g.stroke(p)}
}
function line(x,y,X,Y,c,w=5){
  g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);style(null,c,w)
}
function oval(x,y,w,h,c,l=null,b=5,angle=0){
  g.beginPath();g.ellipse(x,y,w,h,angle,0,tau);style(c,l,b)
}
function grad(x,y,X,Y,...colors){
  const v=g.createLinearGradient(x,y,X,Y)
  colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c));return v
}
function glow(x,y,r,c){
  const v=g.createRadialGradient(x,y,0,x,y,r)
  v.addColorStop(0,c);v.addColorStop(1,c.slice(0,7)+'00')
  fill(x-r,y-r,2*r,2*r,v)
}
function sample(d,n){
  const p=document.createElementNS('http://www.w3.org/2000/svg','path')
  p.setAttribute('d',d)
  const l=p.getTotalLength()
  return Array.from({length:n},(_,i)=>{
    const {x,y}=p.getPointAtLength(i*l/(n-1))
    return [x,y]
  })
}
// Each cell is inked through a single 5 x 7 ASCII mask.
// The source buffers only choose the character and ink color.
const ramp="..,:;~-/+iexonuzav*rkX0#@%WM8"
const masks=Array.from(ramp,ch=>{
  const a=surface(15,21)
  a.fillStyle='white';a.font='bold 24px Consolas, monospace'
  a.fillText(ch,1,17,14)
  const small=surface(5,7)
  small.imageSmoothingQuality='high';small.drawImage(a.canvas,0,0,5,7)
  const bits=small.getImageData(0,0,5,7).data,ink=[]
  for(let i=0;i<35;i++)if(bits[4*i+3]>12)ink.push(floor(i/5)*4320+4*(i%5),min(1,bits[4*i+3]/169))
  return ink
})
const frame=ctx.createImageData(W,H),pixels=frame.data,clear=new Uint32Array(pixels.buffer)
function print(transfer){
  clear.fill(0xff000000)
  const src=film.getImageData(0,0,540,581).data
  for(let row=0;row<166;row++){
    for(let col=0;col<216;col++){
      const cell=row*216+col
      const i=4*(floor(3.5*row+1.2)*540+floor(2.5*col+.8))
      let r=src[i]+src[i+4]+src[i+2160]+src[i+2164]
      let b=src[i+2]+src[i+6]+src[i+2162]+src[i+2166]
      let v=src[i+1]+src[i+5]+src[i+2161]+src[i+2165]
      const tone=max(r,b,v)*.25
      if(tone<10)continue
      if(transfer)destination(cell,col,row)
      const grain=noise[cell]
      const id=min(ramp.length-1,floor(tone*.092+grain*6))
      const mask=masks[id],strength=(.8+grain*.27)*(.344+13/(tone+22))
      const pos=row*30240+col*20
      for(let j=0;j<mask.length;j+=2){
        const at=pos+mask[j],a=mask[j+1]*strength
        pixels[at]=r*a;pixels[at+1]=v*a;pixels[at+2]=b*a
      }
    }
  }
  if(transfer){
    settle(transfer)
    for(const q of flightCells){
      const x=q.x-2.5,y=q.y-3.5
      if(q.cover===1)continue
      for(let j=0;j<7;j++)for(let k=0;k<5;k++){
        const i=(y+j)*4320+4*(x+k)
        pixels[i]*=q.cover;pixels[i+1]*=q.cover;pixels[i+2]*=q.cover
      }
    }
  }
  ctx.putImageData(frame,0,78)
}
// Independent moving type for the dotted trails and airborne pollen.
const palette=['#fffce6','#fff099','#ffbc45','#fd732d','#ffafaa','#ff7298','#affae2','#68bc9b','#37837d','#bccceb','#ffffff','#acd6ff','#7a89bc','#60438d','#ffe0ad']
const symbols=".,:*+x~o%#WM@X/-=;'!|^<>v\\"
const atlas=surface(symbols.length*20,palette.length*28)
atlas.font='bold 26px Consolas, monospace';atlas.textAlign='center'
palette.forEach((c,i)=>{
  atlas.fillStyle=c
  for(let j=0;j<symbols.length;j++)atlas.fillText(symbols[j],j*20+10,i*28+22)
})
function dot(x,y,w,c,ch,a=1){
  if(a<=.018||x<0||x>1080||y<0||y>1162)return
  ctx.globalAlpha=clip(a)
  ctx.drawImage(atlas.canvas,symbols.indexOf(ch)*20,c*28,20,28,x-w*.5,y-w*.7,w,w*1.4)
}
function sparkleAt(x,y,r,c,a,angle=0){
  if(a<.01)return
  for(let k=0;k<8;k++){
    const u=k*PI/4+angle,rad=r*(k%2?.42:k%4?.8:1)
    for(let j=6;j<rad;j+=6)dot(x+j*cos(u),y+j*sin(u),11-6*j/rad,c,j<10?'+':j<20?'*':'.',a*(1-j/rad))
  }
  dot(x,y,17,10,'*',a)
}
function halo(x,y,r,c,a,s=0){
  for(let i=0;i<90;i++){
    const d=R(i+s)**1.65,l=R(i+s+391)*tau
    dot(x+r*d*cos(l),y+r*d*sin(l),7+3*R(i+7),c,i%4?'.':'+',a*(1-d))
  }
}
const motes=Array.from({length:630},()=>[rand()*W,rand()*H,rand(),rand()*tau])
function stardust(t,a){
  for(const [x,y,k,p] of motes){
    const v=sparkle(t,k)
    const X=x+11*sin(t*.52+p),Y=y+17*cos(.34*t+p)
    dot(X,Y,5+6*k,k>.8?1:9,k>.94?'*':k>.65?'+':'.',a*v)
    if(k>.979)sparkleAt(X,Y,13+14*k,0,a*v)
  }
}
