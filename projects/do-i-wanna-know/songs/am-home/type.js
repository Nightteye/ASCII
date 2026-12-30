const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false})
const W=1080,H=1920,{sin,cos,floor,abs,min,max,exp,sqrt}=Math,tau=Math.PI*2
const sat=x=>max(0,min(1,x)),mix=(a,b,k)=>a+(b-a)*k,bell=x=>exp(-x*x)
function ease(a,b,x){let k=sat((x-a)/(b-a));return k*k*(3-2*k)}
function rand(i){let k=Math.imul(i|0,1597334677);k=Math.imul(k^(k>>>15),2246822519);return ((k^(k>>>13))>>>0)/4294967296}
function noise(x){let i=floor(x);return mix(rand(i),rand(i+1),x-i)-.5}
const lead=[
 [3.98,6.99,4.14,4.38,4.76,5.08,5.44,5.83,6.28],
 [9.62,12.7,9.86,10.05,10.39,10.78,11.08,11.45,11.9],
 [15.27,22.17,15.5,15.87,16.18,16.52,16.88,17.26,17.6,17.98,18.31,18.64,19,19.34,19.72,20.08,20.41,20.82,21.16],
 [22.86,25.64,23.05,23.47,23.98,24.41,24.82],
 [26.72,31.75,26.91,27.28,27.59,27.98,28.26,29.04,29.6,30.14,30.49,30.86],
 [31.93,34.12,32.16,32.36,32.68,33.15],
 [34.99,36.95,35.22,35.48,35.79,36.14],
 [37.33,42.48,37.54,37.9,38.21,38.79,39.36,40.08,40.42,40.79,41.19,41.57,41.91],
 [42.94,44.99,43.15,43.57,43.85,44.24],
 [45.38,48.1,45.64,46.01,46.5,46.93,47.42]]
const harmony=[
 [1.38,3.72,1.53,1.82,2.06,2.42,2.78],
 [6.93,9.47,7.14,7.41,7.81,8.14,8.44],
 [12.57,15.13,12.78,13.11,13.52,13.82,14.11],
 [22.93,25.55,23.12,23.6,24.06,24.54,24.86],
 [27.84,31.68,28.11,28.54,29.25,30.18,30.81],
 [32.07,34.02,32.35,32.74,33.16],
 [35.04,36.83,35.23,35.69,36.08],
 [38.1,42.32,38.4,38.91,39.58,40.18,40.89,41.65],
 [43.07,44.86,43.36,43.93,44.28]]
// Atlas contains only printable ASCII glyphs, in 32 silver tones.
const atlas=document.createElement('canvas')
atlas.width=96*16;atlas.height=32*20
const ink=atlas.getContext('2d')
ink.font='bold 14px Consolas,monospace';ink.textAlign='center'
for(let j=0;j<32;j++){
 let k=j/31
 ink.fillStyle='rgb('+[4+251*k,9+246*k**.87,12+243*k**.80].join(',')+')'
 for(let i=0;i<96;i++)ink.fillText(String.fromCharCode(i+32),i*16+8,j*20+14)
}
function mark(x,y,ch,l,s=1){
 if(l<.024||y>1185||y<76||x<-10||x>1090)return
 ctx.drawImage(atlas,(ch.charCodeAt(0)-32)*16,Math.round(sat(l)*31)*20,16,20,Math.round(x-8*s),Math.round(y-10*s),16*s,20*s)
}
const ramp=" .,:;i!+x%#W@"
function shade(x,y,l,r){
 if(l<.04)return
 mark(x,y,ramp[min(12,floor(l*11+r*2))],l)
}

