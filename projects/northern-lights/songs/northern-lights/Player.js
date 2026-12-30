const head='precision highp float;\nprecision highp int;\nuniform float time;\n'
const curtain=link(head+src.Aurora+'\n'+src.Vertex,head+src.Rays)
const night=link(full,head+src.Sky),water=link(full,head+src.Lake)
const print=link(full,src.Print)
const [pine,reflection,nearby,constellations,ridge]=winter()
const random=Uint8Array.from({length:256*256},()=>rng()*256)
texture(2,256,256,gl.R8,gl.RED,gl.UNSIGNED_BYTE,random,gl.LINEAR,gl.REPEAT)
function layerTexture(unit,data,fp=false){
 const tex=texture(unit,data?W:540,data?H:648,fp?gl.RGBA16F:gl.RGBA8,gl.RGBA,fp?gl.HALF_FLOAT:gl.UNSIGNED_BYTE,null,gl.LINEAR)
 if(data){
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true)
  gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,data.canvas)
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)
 }
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 gl.generateMipmap(gl.TEXTURE_2D)
 return tex
}
layerTexture(0,pine);layerTexture(3,nearby);texture(7,135,108,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,constellations);layerTexture(8,reflection)
const skyFrame=target(layerTexture(1,null))
const auroraFrame=target(layerTexture(6,null,!!gl.getExtension('EXT_color_buffer_float')))
const cells=target(texture(4,135,108,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,null))
const inkAtlas=alphabet()
const visitors=createGuests(inkAtlas,ridge)
texture(11,visitors.size,visitors.size,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,null)
gl.useProgram(print.p)
gl.uniform1i(gl.getUniformLocation(print.p,'guests'),11)
const guestOrigin=gl.getUniformLocation(print.p,'origin')
texture(5,2048,12,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,inkAtlas)
const snow=createSnow(inkAtlas),impacts=createSnow(null)
const ripples=new Uint8Array(135*108*4)
texture(9,135,108,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,ripples)
gl.useProgram(water.p)
gl.uniform1i(gl.getUniformLocation(water.p,'ripples'),9)
texture(10,W,H,gl.R8,gl.RED,gl.UNSIGNED_BYTE,null)
gl.useProgram(print.p)
gl.uniform1i(gl.getUniformLocation(print.p,'flakes'),10)
function render(t,exporting=false){
 // The exporter adds the same glyphs after expanding the character grid.
 const weather=(exporting?impacts:snow).draw(t,ripples)
 if(!exporting){
  gl.activeTexture(gl.TEXTURE10)
  gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,W,H,gl.RED,gl.UNSIGNED_BYTE,weather)
 }
 gl.activeTexture(gl.TEXTURE9)
 gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,135,108,gl.RGBA,gl.UNSIGNED_BYTE,ripples)
 const phase=2*PI*((t%25+25)%25)/25
 function setup(shader,fb,w,h){
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,w,h)
  gl.useProgram(shader.p);gl.uniform1f(shader.time,phase)
 }
 setup(curtain,auroraFrame,540,648)
 gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)
 gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,phase>2.25&&phase<3.78?8192:6144)
 gl.disable(gl.BLEND)
 gl.activeTexture(gl.TEXTURE6);gl.generateMipmap(gl.TEXTURE_2D)
 setup(night,skyFrame,540,648);gl.drawArrays(gl.TRIANGLES,0,3)
 gl.activeTexture(gl.TEXTURE1);gl.generateMipmap(gl.TEXTURE_2D)
 setup(water,cells,135,108);gl.drawArrays(gl.TRIANGLES,0,3)
 if(!exporting){
  setup(print,null,W,H)
  const pos=visitors.draw(t)
  gl.uniform2i(guestOrigin,pos?pos.x:-512,pos?pos.y:-512)
  if(pos){
   gl.activeTexture(gl.TEXTURE11)
   gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,visitors.size,visitors.size,gl.RGBA,gl.UNSIGNED_BYTE,visitors.ink)
  }
  gl.drawArrays(gl.TRIANGLES,0,3)
 }
}
const query=new URLSearchParams(location.search).get('t')
let seconds=Number(query)/1000,raf,origin,paused=true
function tick(now){
 seconds=((now-origin)/1000+25)%25
 render(seconds)
 if(!paused)raf=requestAnimationFrame(tick)
}
function toggle(){
 paused=!paused
 if(paused)cancelAnimationFrame(raf)
 else{origin=performance.now()-1000*seconds;raf=requestAnimationFrame(tick)}
}
canvas.onclick=toggle
window.onkeydown=e=>{
 if([' ','Enter'].includes(e.key)){e.preventDefault();toggle()}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();if(!paused)toggle()
  seconds=(seconds+25+(e.key==='ArrowRight'?.25:-.25))%25;render(seconds)
 }
}
render(seconds);window.__ready=true
if(query===null&&!matchMedia('(prefers-reduced-motion: reduce)').matches)toggle()
