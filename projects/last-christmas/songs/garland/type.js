const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false})
const W=1080,H=1920,{sin,cos,floor,abs,min,max,exp,sqrt}=Math,tau=Math.PI*2
const sat=x=>max(0,min(1,x)),mix=(a,b,k)=>a+(b-a)*k,bell=x=>exp(-x*x)
function ease(a,b,x){let k=sat((x-a)/(b-a));return k*k*(3-2*k)}
function rand(i){let k=Math.imul(i|0,1597334677);k=Math.imul(k^(k>>>15),2246822519);return ((k^(k>>>13))>>>0)/4294967296}
function noise(x){let i=floor(x);return mix(rand(i),rand(i+1),x-i)-.5}
const palette=[[190,222,255],[255,183,78],[255,66,74],[99,206,177],[255,246,199],[124,153,222]]
const atlas=document.createElement('canvas')
atlas.width=96*16;atlas.height=32*20*palette.length
const ink=atlas.getContext('2d')
ink.font='bold 14px Consolas,monospace';ink.textAlign='center'
for(let [c,rgb] of palette.entries())for(let j=0;j<32;j++){
 let k=j/31
 ink.fillStyle='rgb('+rgb.map((v,i)=>floor(v*k**(1.07-i*.13))).join(',')+')'
 for(let i=0;i<95;i++)ink.fillText(String.fromCharCode(i+32),i*16+8,(c*32+j)*20+14)
}
let tag=0,trackX=0,trackY=0,trackScale=1
const tags=new Uint8Array(216*138)
let capture=null
function mark(x,y,ch,l,c=0,s=.8){
 if(capture){if(l>.045&&x>=0&&x<1080&&y>=76&&y<1184)capture.push({x,y,ch,l:min(1,l)*(1),c,s,tag});return}
 x=540+(x-540)*trackScale+trackX
 y=630+(y-630)*trackScale+trackY
 if(l<.045||y>1183||y<76||x<-14||x>1094)return
 ctx.drawImage(atlas,(ch.charCodeAt(0)-32)*16,(c*32+Math.round(sat(l)*31))*20,16,20,Math.round(x-8*s),Math.round(y-10*s),16*s,20*s)
}
const score=source.split('\n')
const pages=[[0,'pendulum','unravel'],[8,'unravel','descent'],[19,'glide','lift'],[28,'glide','approach'],[33,'approach','relay'],[46,'ribbon','tip'],[50,'ribbon','lanterns'],[60,'lanterns','crown'],[64,'lanterns','crown'],[66,'homeward','pendulum']]
const C=216,R=138,L=C*R,lum=new Float32Array(L),hue=new Uint8Array(L),symbol=new Uint8Array(L)
const ramp=" .,:;!ix+o%#W@"
function set(i,j,v,c=0,ch=''){
 let p=i+C*j
 tags[p]=tag;lum[p]=v;hue[p]=c;symbol[p]=ch?ch.charCodeAt(0):0
}
function area(x1,y1,x2,y2,fn){
 for(let j=max(0,Math.ceil((y1-80)/8));j<min(R,(y2-80)/8);j++)
 for(let i=max(0,Math.ceil((x1-2.5)/5));i<min(C,(x2-2.5)/5);i++)
 fn(i*5+2.5,j*8+80,i,j)
}
function bulb(x,y,r,c,power=1){
 if(power<.02)return
 area(x-r*4,y-r*4,x+r*4,y+r*4,(X,Y,i,j)=>{
 let d=((X-x)**2+(Y-y)**2)/r**2
 let b=power*(.5*exp(-d*.22)+1.2*exp(-d))
 let k=j*C+i
 if(b>.045)set(i,j,max(lum[k],b),d<.7?4:c,d<.7?'@':b>.5?'*':'')
 })
}
function display(){
 for(let p=0;p<L;p++){
 let v=lum[p]
 if(v<.068)continue
 let ch=symbol[p]?String.fromCharCode(symbol[p]):ramp[min(13,floor(v*12+rand(p)*1.7))]
 tag=tags[p]
 if(ch!==' ')mark(2.5+p%C*5,80+floor(p/C)*8,ch,.12+v*1.1,hue[p],.79)
 }
 tag=0
}
