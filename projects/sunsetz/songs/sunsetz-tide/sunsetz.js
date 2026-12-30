const canvas=document.querySelector('canvas')
const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true,depth:false})
if(!gl)throw Error('This player requires WebGL2.')
const full='void main(){gl_Position=vec4(vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.),0.,1.);}'
function compile(type,src){
 const sh=gl.createShader(type)
 gl.shaderSource(sh,'#version 300 es\n'+src)
 gl.compileShader(sh)
 if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
 return sh
}
function link(vertex,fragment){
 const p=gl.createProgram()
 gl.attachShader(p,compile(gl.VERTEX_SHADER,vertex))
 gl.attachShader(p,compile(gl.FRAGMENT_SHADER,fragment))
 gl.linkProgram(p)
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
 gl.useProgram(p)
 const units=['state','flow','grainMap',,'field','letters']
 units.forEach((name,i)=>gl.uniform1i(gl.getUniformLocation(p,name),i))
 return {p,age:gl.getUniformLocation(p,'ages'),time:gl.getUniformLocation(p,'time')}
}
function texture(unit,w,h,internal,format,type,data,filter=gl.NEAREST,wrap=gl.CLAMP_TO_EDGE){
 const tex=gl.createTexture()
 gl.activeTexture(gl.TEXTURE0+unit)
 gl.bindTexture(gl.TEXTURE_2D,tex)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filter)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filter)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrap)
 gl.texImage2D(gl.TEXTURE_2D,0,internal,w,h,0,format,type,data)
 return tex
}
function target(tex){
 const fb=gl.createFramebuffer()
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0)
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Cannot attach surface')
 return fb
}
function alphabet(){
 // Four related sets share ink weights. Stable per-cell placement breaks
 // up long runs of identical punctuation without flickering on playback.
 const ramp=[' .:+*xoO08@-=',' .,~;vCae&8-+',' .:+/rsSX8@~x',' .:+=ucOhB8-+'].join('')
 const pitch=8*ramp.length
 const c=document.createElement('canvas')
 c.width=pitch*4;c.height=48
 const ctx=c.getContext('2d',{willReadFrequently:true})
 ctx.scale(4,4);ctx.fillStyle='white';ctx.font='bold 13px Consolas, monospace';ctx.textAlign='center'
 for(let i=0;i<ramp.length;i++){
  const m=ctx.measureText(ramp[i])
  ctx.fillText(ramp[i],8*i+4,6+[0,.62,-.63,.32][Math.floor(i/13)]+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)
 }
 const source=ctx.getImageData(0,0,c.width,c.height).data
 const pixels=new Uint8Array(pitch*12*4)
 for(let y=0;y<12;y++)for(let x=0;x<pitch;x++){
  let sum=0
  for(let j=0;j<4;j++)for(let i=0;i<4;i++)sum+=source[((4*y+j)*pitch*4+4*x+i)*4+3]
  pixels[(y*pitch+x)*4+3]=Math.min(255,Math.round(sum/14))
 }
 // Diffuse only the light from actual strokes. Preserve black gaps.
 // Aim for rising average ink coverage even where 0 is heavier than 8.
 const targetInk=[0,17,32,48,65,79,94,108,127,153,187,19,58]
 const spread=new Float32Array(pitch*12)
 const soft=pixels.slice()
 for(let y=0;y<12;y++)for(let x=0;x<pitch;x++){
  const k=4*(pitch*y+x)+3
  let v=0
  for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
   if((x&7)+i<0||(x&7)+i>=8||y+j<0||y+j>=12)continue
   v+=pixels[k+4*(j*pitch+i)]*Math.exp(-.443*(j*j+i*i))
  }
  spread[pitch*y+x]=v/7.09
 }
 // Calibrate once per font. The only light source is ink inside the cell.
 for(let i=1;i<ramp.length;i++){
  let lo=0,hi=3
  for(let j=0;j<11;j++){
   const gain=(lo+hi)/2
   let value=0
   for(let n=0;n<96;n++){
    const at=(n>>3)*pitch+i*8+(n&7), k=4*at+3
    soft[k]=Math.min(255,Math.round(gain*(.71*pixels[k]+.42*spread[at])))
    value+=soft[k]
   }
   if(value<96*targetInk[i%13])lo=gain
   else hi=gain
  }
 }
 return soft
}
const shade=link(full,src.current+src.ocean)
const printPass=link(full,src.print)
const waves=breakers()
for(let unit=0;unit<2;unit++)texture(unit,nx,2*ny,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,null,gl.LINEAR)
let cachedIndex=-1
texture(2,256,256,gl.RG8,gl.RG,gl.UNSIGNED_BYTE,Uint8Array.from({length:256*256*2},(_,i)=>255*rand(i+5)),gl.LINEAR,gl.REPEAT)
const cells=target(texture(4,135,108,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,null))
texture(5,416,12,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,alphabet())
gl.disable(gl.DITHER)
const lengthSec=19.1
function render(seconds){
 const t=Math.max(0,Math.min(lengthSec,seconds))*period/lengthSec
 const index=Math.min(waves.length-2,Math.floor(t*hz))
 if(index!==cachedIndex){
  for(let unit=0;unit<2;unit++){
   gl.activeTexture(gl.TEXTURE0+unit)
   for(let i=0;i<=1;i++)
    gl.texSubImage2D(gl.TEXTURE_2D,0,0,ny*i,nx,ny,gl.RGBA,gl.UNSIGNED_BYTE,waves[index+i][unit])
  }
  cachedIndex=index
 }
 const pass=(s,fb,w,h)=>{
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
  gl.viewport(0,0,w,h)
  gl.useProgram(s.p)
  gl.uniform2f(s.age,t*hz-index,0.)
  gl.uniform1f(s.time,t)
 }
 pass(shade,cells,135,108)
 gl.drawArrays(gl.TRIANGLES,0,3)
 pass(printPass,null,1080,1296)
 gl.drawArrays(gl.TRIANGLES,0,3)
}
const query=new URLSearchParams(location.search).get('t')
const music=query===null&&clip?new Audio('data:audio/mp4;base64,'+clip):null
const control=document.querySelector('button')
let paused=!!music||query!==null||matchMedia('(prefers-reduced-motion:reduce)').matches
let seconds=query===null?0:Number(query)/1000,last,raf
function tick(now){
 if(music)seconds=Math.min(lengthSec,music.currentTime)
 else if(last!==undefined)seconds=Math.min(lengthSec,seconds+(now-last)/1000)
 last=now
 render(seconds)
 if(seconds>=lengthSec||music?.ended){paused=true;control.textContent='Replay Sunsetz';control.hidden=false;return}
 raf=requestAnimationFrame(tick)
}
function toggle(){
 paused=!paused
 if(paused){
  cancelAnimationFrame(raf);music?.pause()
  control.textContent='Resume';control.hidden=false
 }else{
  if(seconds>=lengthSec||music?.ended)seconds=0
  if(music){
   music.currentTime=seconds
   music.play().catch(()=>{if(!paused)toggle();control.textContent='Play Sunsetz'})
  }
  control.hidden=true;last=undefined;raf=requestAnimationFrame(tick)
 }
}
if(query===null){
 control.hidden=!paused
 control.onclick=toggle
 canvas.onclick=toggle
 window.onkeydown=e=>{
  if([' ','Enter'].includes(e.key)){e.preventDefault();toggle()}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   if(!paused)toggle()
   seconds=Math.max(0,Math.min(lengthSec,seconds+(e.key==='ArrowRight'?.25:-.25)))
   if(music)music.currentTime=seconds
   render(seconds)
  }
 }
}
render(seconds)
if(!paused)raf=requestAnimationFrame(tick)
window.__ready=true
