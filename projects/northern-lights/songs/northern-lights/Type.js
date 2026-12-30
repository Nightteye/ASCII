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
 const units=['shore','sky','grainMap','bank','field','letters','rays','stars','mirror']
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
 const faces=[
  [' .:!isXH#'," ',:;luR@",' .-~+=ox%',' .~:+=oO8',' .:/*xA#W',' .\\+*vuM@'],
  [" 'i:jrqOD"," .,;!uf6B"," .:-=sean"," '~-cvo0S"," .~^+YA89"," '^\\xsr&N"],
  [" ':;ilvP8"," .!|tcsh0"," ,~=r<>CB"," .:-~u3mg"," ':~/xX#8"," .:*+zRK%"],
  [" ,!l|tqSW"," .:vicxB&"," ,-~=vw2U"," .~;rc0d#"," .:;yAO%M"," ,+*oYKWB"]
 ]
 const atlas=new Uint8Array(2048*12*4)
 faces.forEach((sets,channel)=>{
 // Each family has 8 transitions with five intermediate ink levels.
 // Keep the strokes intact through most of the interval.
 if(sets.some(row=>row.length!==9)) throw Error('Glyph ramp length')
 const extra='.,+*/|~()505-=\\^'
 const glyphs=sets.join('')+extra
 const c=document.createElement('canvas')
 c.width=glyphs.length*32;c.height=48
 const ctx=c.getContext('2d')
 ctx.scale(4,4);ctx.font='bold 12.5px Consolas, monospace'
 ctx.textAlign='center';ctx.fillStyle='white'
 for(let i=0;i<glyphs.length;i++){
   const m=ctx.measureText(glyphs[i])
   ctx.fillText(glyphs[i],i*8+4,6+(i>=54?0:[-.86,.89,-.33,.34][channel])+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)*.5)
 }
 const src=ctx.getImageData(0,0,c.width,48).data
 const mask=new Float32Array(glyphs.length*96)
 for(let i=0;i<glyphs.length;i++){
  let sum=0
  for(let n=0;n<96;n++){
   let a=0
   for(let j=0;j<4;j++) for(let k=0;k<4;k++)
    a+=src[4*((4*Math.floor(n/8)+j)*c.width+32*i+4*(n%8)+k)+3]
   mask[i*96+n]=a/16
   sum+=a/16
  }
  if(!sum)continue
  // Give snow caps and the brightest edges a slight penumbra.
  const target=i>=54?0:[0,12,26,39,57,74,94,116,144][i%9]
  const raw=mask.slice(i*96,i*96+96)
  let l=.4,h=4
  for(let pass=0;pass<10;pass++){
   const gain=(l+h)*.5
   let ink=0
   for(let n=0;n<96;n++){
    let glow=0
    for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++)
      if(n%8+u>=0&&n%8+u<8)glow+=raw[n+u+8*v]||0
    ink+=mask[i*96+n]=Math.min(255,(target?gain:1.7)*(raw[n]+glow*(target?.040:.053)))
   }
   if(ink>target*96)h=gain
   else l=gain
  }
 }
 for(let g=0;g<256;g++){
   const a=g>=240?54+g-240:Math.floor(g/40)*9+Math.floor(g%40/5)
   const f=[0,.045,.26,.74,.955][g%5]
   for(let n=0;n<96;n++){
    const v=mask[96*a+n],b=g>=240?v:mask[96*(a+1)+n]
    atlas[(2048*Math.floor(n/8)+8*g+n%8)*4+channel]=Math.round(v+(b-v)*f)
   }
 }
 })
 return atlas
}
