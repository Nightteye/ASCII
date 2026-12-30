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
 const units=['wood','garden','grainMap','bank','field','letters','bark','swimmers','life']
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
 const ramp=[' .:;+xoO0W@-=',' .,~;vcae&8-=',' .:!irsSX8#~=',' .:+*ucOhB%-='].join('')
 const pitch=6*ramp.length
 const c=document.createElement('canvas')
 c.width=pitch*4;c.height=36
 const ctx=c.getContext('2d',{willReadFrequently:true})
 ctx.scale(4,4);ctx.fillStyle='white';ctx.font='bold 9.6px Consolas, monospace';ctx.textAlign='center'
 for(let i=0;i<ramp.length;i++){
  const m=ctx.measureText(ramp[i])
  ctx.fillText(ramp[i],6*i+3,4.5+[0,.78,-.74,.32][Math.floor(i/13)]+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)
 }
 const source=ctx.getImageData(0,0,c.width,c.height).data
 const pixels=new Uint8Array(pitch*9*4)
 for(let y=0;y<9;y++)for(let x=0;x<pitch;x++){
  let sum=0
  for(let j=0;j<4;j++)for(let i=0;i<4;i++)sum+=source[((4*y+j)*pitch*4+4*x+i)*4+3]
  pixels[(y*pitch+x)*4+3]=Math.min(255,Math.round(sum/14))
 }
 // Diffuse only the light from actual strokes. Preserve black gaps.
 // Aim for rising average ink coverage even where 0 is heavier than 8.
 const targetInk=[0,16,34,49,69,87,104,117,135,158,183,35,72]
 const spread=new Float32Array(pitch*9)
 const soft=pixels.slice()
 for(let y=0;y<9;y++)for(let x=0;x<pitch;x++){
  const k=4*(pitch*y+x)+3
  let v=0
  for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
   if(x%6+i<0||x%6+i>=6||y+j<0||y+j>=9)continue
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
   for(let n=0;n<54;n++){
    const at=Math.floor(n/6)*pitch+i*6+n%6, k=4*at+3
    soft[k]=Math.min(255,Math.round(gain*(.77*pixels[k]+.37*spread[at])))
    value+=soft[k]
   }
   if(value<54*targetInk[i%13])lo=gain
   else hi=gain
  }
 }
 return soft
}
