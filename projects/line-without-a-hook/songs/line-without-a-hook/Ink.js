const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d',{alpha:false})
const {min,max,round,floor,sin,cos,exp,abs,sqrt,pow,hypot,PI}=Math
const clamp=x=>max(0,min(1,x)), lerp=(a,b,k)=>a+(b-a)*k,bell=x=>exp(-x*x)
function ease(a,b,x){let k=clamp((x-a)/(b-a));return k*k*(3-2*k)}
function hash(k){k=Math.imul(k^(k>>>16),0x7feb352d);k=Math.imul(k^(k>>>15),0x846ca68b);return ((k^(k>>>16))>>>0)/4294967296}
function noise(x){const i=floor(x);return lerp(hash(i),hash(i+1),ease(0,1,x-i))-.5}
function grain(x,y){let j=floor(y);return lerp(noise(x+512*j),noise(x+512*(j+1)),ease(0,1,y-j))}
function fb(x,y){return grain(x,y)+.48*grain(x*2.26,y*2.26)+.24*grain(x*5,y*5)+.13*grain(x*11,y*11)}
const atlas=document.createElement('canvas'), ink=atlas.getContext('2d')
const colors=[
 [[5,10,21],[79,127,161],[209,231,248]],
 [[10,9,23],[172,101,107],[255,218,178]],
 [[66,15,12],[255,121,50],[255,252,197]],
 [[17,16,22],[25,20,29],[24,19,25]],
 [[75,39,37],[152,81,56],[231,160,126]],
 [[171,82,88],[220,130,131],[242,193,188]],
 [[8,10,21],[102,91,127],[236,199,200]],
 [[10,15,22],[78,139,143],[179,229,217]]
]
atlas.width=96*14;atlas.height=16*32*colors.length
ink.font='bold 12px Consolas, monospace';ink.textAlign='center'
for(let p=0;p<colors.length;p++)for(let j=0;j<32;j++){
 const v=j/31,k=v<.5?0:1
 ink.fillStyle='rgb('+colors[p][k].map((a,c)=>round(lerp(a,colors[p][k+1][c],2*v-k))).join(',')+')'
 for(let i=0;i<95;i++)ink.fillText(String.fromCharCode(i+32),i*14+7,(32*p+j)*16+12)
}
function mark(x,y,ch,l=1,p=0,s=.8){
 if(x< -14||x>1094||y< -15||y>1125||l<.016||!ch||ch===' ')return
 ctx.drawImage(atlas,(ch.charCodeAt(0)-32)*14,(p*32+round(clamp(l)*31))*16,14,16,round(x-s*7),round(y-s*8),14*s,16*s)
}
const shades="..,:;i+txoX%#M8@",lines="..,-~:;=x+*%#8@"
function tone(x,y,v,p,j,ramp=shades,s=.84){
 mark(x,y,ramp[min(ramp.length-1,max(0,floor(v*(ramp.length-1)+j*1.8)))],.19+.94*v,p,s)
}
const img=Uint8Array.from(atob(trace),a=>a.charCodeAt(0))
function sample(x,y){
 let i=floor(x),j=floor(y),a=x-i,b=y-j,o=(i+640*j)*3
 return o>=0&&o<img.length-1924?lerp(lerp(img[o],img[o+3],a),lerp(img[o+1920],img[o+1923],a),b):255
}
const score=source.split('\n'),pages=[[0,'opening','passage'],[6,'passage','distance'],[11,'distance','thread'],[19,'thread','water'],[29,'water','current'],[36,'current','ripple'],[39.33,'ripple','returnHome'],[42.5,'opening','passage']]
function panel(t){
 function text(v,x,y,color='#d7d6e1',b=false,s=20){
  ctx.font=(b?'bold ':'')+s+'px Consolas, monospace';ctx.fillStyle=color;ctx.fillText(v,x,y)
 }
 const beat=floor(t*126.75/60),[at,...names]=pages.findLast(k=>k[0]<=t)
 ctx.fillStyle='#000';ctx.fillRect(0,0,1080,76)
 text('bar '+(1+floor(beat/4))+'   beat '+(beat%4+1),72,51)
 text('Line Without a Hook  /  Ricky Montgomery',551,51)
 ctx.fillStyle='#060b12';ctx.fillRect(0,1186,1080,54)
 text('@worldsinwaveforms',439,1221,'#b4bbc6',false,19)
 ctx.fillStyle='#090c11';ctx.fillRect(0,1240,1080,680)
 text('LooseEnds.js',82,1275,'#dbb7a5')
 let y=1307
 const active=floor((t-at)*126.75/60)%8
 for(let n=0;n<2;n++){
  const a=score.findIndex(s=>s.startsWith('function '+names[n]+'(')),b=score.indexOf('}',a)
  for(let i=a;i<=b;i++){
   const on=active===n*4+i-a-1&&i>a&&i<b
   if(on){ctx.fillStyle='#27202a';ctx.fillRect(0,y-20,1080,27);text('>',58,y,'#ffd59c')}
   text(String(i+1).padStart(3),83,y,'#75788c')
   text(score[i],138,y,on?'#fff8e5':'#cdd3e1',on)
   y+=27
  }
  y+=27
 }
}
