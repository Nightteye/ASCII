const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false})
const W=1080,H=1166,mid=583
const cream=8,ice=18
const inks=['#61220c','#963512','#b9500c','#d7650a','#ea8009','#ffa70c','#ffbd16','#ffda47','#ffe483','#fff5ce','#faf5f2',
  '#853924','#db4221','#ff8151','#a2c3cf','#4a96ae','#23677a','#4b5d8a','#dde7ff','#f7ffff','#4199bc','#69c4cf','#fa6420','#ff9a12','#ffbe17','#ffe989','#fff7d8']
const ramp=" .':!-+=*ilvxtcoXuz0pOS8%#WM@&"
const chars=ramp+'~/\\(){}YELLOW<^>|'
function paper(w,h) {
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c.getContext('2d',{willReadFrequently:true})
}
const font=paper(chars.length*24,inks.length*36)
let seed=410
const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const noise=Array.from({length:8192},rand)
const dust=Array.from({length:1140},()=>[rand()*tau,rand(),rand(),rand(),rand()*9])
// The atlas is the only source of visible marks on the stage.
function glyph(x,y,w,h,col,id,alpha=1) {
  if(alpha<=.009)return
  ctx.globalAlpha=clip(alpha)
  ctx.drawImage(font.canvas,id*24,col*36,24,36,x-w*.5,y-h*.5,w,h)
}
function letter(x,y,w,h,col,id,alpha=1) {
  if(x<-w||x>W+w||y<-h||y>H+h)return
  glyph(x,y,w,h,col,id,alpha)
}
function mark(x,y,size,color,ch,power) {
  glyph(x,y,size,size*1.36,color,chars.indexOf(ch),power)
}
function flare(x,y,size,power,angle=0,color=cream) {
  if(power<.015)return
  const r=size*.83
  ctx.save();ctx.translate(x,y);ctx.rotate(angle*.44)
  const unit=min(11,4.5+size*.18)
  if(size>14)for(let ray=0;ray<8;ray++){
    const length=ray%2===1?r*.46:ray%4===0?r:r*.84
    for(let i=1;i<9;i++){
      const d=i*unit*.98
      const a=clip(1.25-d/length)
      if(a<=0)break
      const ch=ray%2===1?'.':i===1?'+':i===2?'*':i%2===0?'.':':'
      mark(cos(PI*ray/4)*d,sin(PI*ray/4)*d,unit*(.63+.42*a),color,ch,power*a)
    }
  }
  mark(0,0,unit*1.7,19,'*',power*1.3)
  ctx.restore()
}
function stars(b,air) {
  const light=ease(3.8,7,b)*afterglow(b).dust
  const flightTime=flight(b)
  const centerX=540+86*sin(b*.29)*ease(28,12,b)
  const centerY=mid+74*cos(b*.42)*ease(25,13,b)
  const turn=.058*b+.39*sin(b*.33)
  for(let i=0;i<dust.length;i++){
    const [a,d,h,jitter,rate]=dust[i]
    const z=(d+10-.17*flightTime)%1
    const angle=a+turn*(.15+jitter*.58)
    const r=(1-z)**.58*835
    const x=centerX+r*cos(angle),y=centerY+r*sin(angle)
    if(x<0||x>W||y<0||y>H)continue
    const f=shimmer(b*(.49+.12*rate)+a,air)
    const alpha=light*clip(4*z)*clip(20*(1-z))*(.33+f*.78)*(.22+.78*h)
    const w=2.6+4.6*jitter+2*f
    letter(x,y,w,w*1.22,h>.7?8:jitter>.4?18:15,h>.93?6:h>.62?8:1,alpha)
    if(jitter>.959 && h>.42)flare(x,y,6+17*f,alpha*.88,angle*.28,h>.65?cream:ice)
  }
  ctx.globalAlpha=1
}

// A single-pen title. The leading star follows arc length rather than
// the control points, so it carries equal speed through the loops.
const hand=`M-160 80 C-45 95 -24 -78 89 -127
 C151 -154 153 -101 121 -24 C59 121 137 83 193 -20
 C227 -89 236 -129 234 -125 C218 -69 169 150 80 190
 C-3 223 6 119 126 78 C164 64 221 58 253 22
 C332 -45 327 -77 286 -54 C241 -27 215 85 279 69
 C350 56 465 -179 414 -166 C382 -158 308 81 366 69
 C446 54 572 -182 514 -166 C480 -158 412 92 472 67
 C512 52 537 -24 575 -47 C619 -75 644 -26 606 34
 C562 107 513 72 541 2 C555 -34 579 -58 597 -55
 C590 -27 638 17 686 -60 C677 -30 637 111 695 56
 C720 30 745 -10 762 -52 C749 -9 722 114 788 47
 C831 1 849 -91 819 -66 C785 -42 849 34 907 -37
 C959 -102 1006 -94 1130 -64`
let script
function prepare() {
  font.font='bold 39px Consolas, monospace';font.textAlign='center';font.textBaseline='middle'
  inks.forEach((color,y)=>{
    font.fillStyle=color
    for(let j=0;j<chars.length;j++)font.fillText(chars[j],24*j+12,36*y+19,23)
  })
  const path=document.createElementNS('http://www.w3.org/2000/svg','path')
  path.setAttribute('d',hand)
  const length=path.getTotalLength()
  script=Array.from({length:1153},(_,i)=>{
    const p=path.getPointAtLength(length*i/1152)
    return [p.x-438,p.y]
  })
  loadCover()
  weave()
  chartWater()
}
// Give each sample of the handwriting one contributor from the galaxy.
const stitches=[]
function weave(){
  for(let j=0;j<7;j++){
    const skip=j===6?2:3
    for(let i=0;i<=1152;i+=skip){
      const seq=i/skip
      const ch=j===6?'@%#W8M#&'[seq%8]:j>2?'x+*X%*'[seq%6]:'+:*.'[seq%4]
      stitches.push({i,j,u:i/1152,size:j===6?8.9:j>2?7.5:7.2,
        symbol:chars.indexOf(ch),opacity:j===6?1:j>2?.95:.87,color:20+j})
    }
  }
  // Starting at the outer tip, walk down one arm, through the core
  // and up the other. Keep neighbours together throughout the turn.
  const order=g=>Math.sign(cos(g.azimuth-.406+g.twist))*-g.radius
  const chain=grains.filter(g=>!g.star&&!g.streak)
    .sort((a,b)=>order(a)-order(b))
  if(chain.length<stitches.length)throw Error('Not enough characters')
  const strokes=stitches.slice().sort((a,b)=>a.i-b.i||b.j-a.j)
  strokes.forEach((dot,i)=>{
    const g=chain[floor((i+.5)*chain.length/strokes.length)]
    g.dot=dot

  })
}

function lettering(b,bass) {
  const scale=(.91+.089*ease(19,26,b)+.014*bass)*(1+.24*ease(28,35,b))
  const tilt=-.115+.048*sin(b*.42)
  const dx=540+19*cos(.6*b), dy=mid-15+17*sin(.42*b)
  const span=7+10*(.5+.5*cos(b*.5))
  function point(i,j) {
    const [x,y]=script[i],u=i/1152
    const ripple=.78+.54*sin(b*.4+x*.007+y*.005)
    const spread=(6-j)*span*ripple*.48
    return [x+spread*sin(b*.37+x*.005),y+pen(b,u)+spread*cos(.006*x-b*.49)]
  }
  return {scale,tilt,dx,dy,point}
}
function title(b,bass,air,seconds) {
  const {start,release}=write(seconds,b)
  if(start<=0||release>=1)return
  const {scale,tilt,dx,dy,point}=lettering(b,bass)
  ctx.save();ctx.translate(dx,dy);ctx.rotate(tilt);ctx.scale(scale,scale)
  const iMax=floor(start*1152)
  const first=0
  for(const dot of stitches){
    if(dot.i<first||dot.i>iMax)continue
    const [x,y]=point(dot.i,dot.j)
    if(b>28.9&&waveLetter(dot,x,y,b,scale,tilt,dx,dy))continue
    glyph(x,y,dot.size,dot.size*1.36,dot.color,dot.symbol,dot.opacity)
  }
  const tip=point(min(1152,iMax+99),6)
  if(tip&&start<1)flare(...tip,44+air*28,1,-.27)
  for(let j=0;j<4;j++){
    const idx=floor(1152*((b*.063+j*.29)%1))
    if(idx>iMax||tide(b,idx/1152,0).roll>.08)continue
    const [x,y]=script[idx]
    flare(x,y+pen(b,idx/1152),18+20*air,shimmer(b*1.65+j*5,air),.2*b)
  }
  ctx.restore()
}
