const study=new URLSearchParams(location.search).has('study')
const head='precision highp float;\nuniform float time, seconds;\n'
const common=head+src.Breeze+'\n'
const background=link(full,common+`
uniform sampler2D wood,bark;
out vec4 colour;
void main(){
 vec2 p=gl_FragCoord.xy/vec2(1080,1296);
 vec3 c=texture(wood,p).rgb;
 float shaft=throughLeaves(p);
 float meadow=smoothstep(.49,.59,p.y);
 float glitter=.79+.09*sin(40.*p.x+5.*p.y+sin(time))+.08*sin(79.*p.y+1.3*sin(time*2.));
 c*=vec3(.96,.99,.98)*(.82+.32*meadow);
 float arch=sunbeam(p.y-.25,.16)*sunbeam(p.x-.564,.27);
 c+=vec3(.142,.104,.06)*arch;
 float flicker=sin(96.*(p.x+.76*p.y)+.95*sin(3.*time));
 shaft*=.98+.027*flicker;
 c+=vec3(1.,.78,.46)*shaft*(.46+1.05*p.y)*(1.-meadow*.75)*glitter;
 c+=vec3(.63,.55,.29)*shaft*meadow*c.g;
 vec4 tree=texture(bark,p);
 c=c*(1.-tree.a)+tree.rgb;
 // Scattered sunlight travels down the same opening as the direct rays.
 float haze=sunbeam(p.x+.76*p.y-.81,.235);
 c+=vec3(.045,.033,.018)*haze*(.42+.58*shaft)*(1.-tree.a);
 c+=tree.a*vec3(.12,.093,.05)*sunbeam(p.y-.17,.14)*sunbeam(p.x-.64,.18);
 colour=vec4(c,1.);
}`)
const branches=link(common+src.Tree,head+'in vec3 colour;out vec4 col;void main(){col=vec4(colour,1.);}')
const lake=link(full,common+src.Lake)
const printPass=link(full,src.Print)
const [forest,bank,bark]=build()
const random=Uint8Array.from({length:256*256},()=>rng()*256)
texture(2,256,256,gl.R8,gl.RED,gl.UNSIGNED_BYTE,random,gl.LINEAR,gl.REPEAT)
function layer(slot,data){
 const tex=texture(slot,1080,1296,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,null,gl.LINEAR)
 if(data){
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true)
  gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,data)
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)
 }
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 gl.generateMipmap(gl.TEXTURE_2D)
 return tex
}
layer(6,bark);layer(0,forest);layer(3,bank)
const garden=target(layer(1,null))
const cells=target(texture(4,180,144,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,null))
texture(5,312,9,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,alphabet())
const mesh=gl.createVertexArray()
gl.bindVertexArray(mesh)
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW)
const count=verts.length/8
verts.length=0
for(let i=0;i<3;i++){
 gl.enableVertexAttribArray(i)
 gl.vertexAttribPointer(i,i===0?2:3,gl.FLOAT,false,32,[0,8,20][i])
}
gl.bindVertexArray(null)
// PETALS MODULE
function render(t,exporting=false){
 t=(t%25+25)%25
 const a=tau*t/25
 function pass(s,fb,w,h,n=3){
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,w,h)
  gl.useProgram(s.p);gl.uniform1f(s.time,a);gl.uniform1f(gl.getUniformLocation(s.p,"seconds"),t)
  gl.drawArrays(gl.TRIANGLES,0,n)
 }
 pass(background,garden,1080,1296)
 gl.bindVertexArray(mesh)
 pass(branches,garden,1080,1296,count)
 gl.bindVertexArray(null)
 gl.activeTexture(gl.TEXTURE1)
 gl.generateMipmap(gl.TEXTURE_2D)
 if(!study){fall(t);animateLife(t)}
 pass(lake,cells,180,144)
 if(!exporting)pass(printPass,null,1080,1296)
}
const query=new URLSearchParams(location.search).get('t')
const button=document.querySelector('button')
const underwater=surface(),canopy=surface()
layer(7,null);layer(8,null)
const contact=gl.getUniformLocation(lake.p,'drops[0]')
planShower()
let seconds=Number(query)/1000,raf,paused=true
function tick(){
 seconds=score.currentTime;render(seconds)
 if(!paused)raf=requestAnimationFrame(tick)
}
function pause(){
 paused=true;score.pause();cancelAnimationFrame(raf)
 button.textContent='Resume';button.hidden=false
}
async function toggle(){
 if(!paused){pause();return}
 if(seconds>=24.99)seconds=0
 score.currentTime=seconds
 try{await score.play();paused=false;button.hidden=true;tick()}
 catch{button.textContent='Play golden hour';button.hidden=false}
}
score.onended=()=>{pause();seconds=0;render(0);button.textContent='Replay golden hour'}
button.onclick=toggle;canvas.onclick=toggle
window.onkeydown=e=>{
 if([' ','Enter'].includes(e.key)){e.preventDefault();toggle()}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();pause()
  seconds=Math.max(0,Math.min(24.983,seconds+(e.key==='ArrowRight'?.25:-.25)))
  render(seconds)
 }
}
button.hidden=query!==null
render(seconds)
window.__ready=true

