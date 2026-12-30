// The string swell at 166.45 s lands on frame 756 after the 153.85 s cut.
const accent=756/60
const burst=[]
function planShower(){
 // A few loose clusters drift from the existing hanging sprays.
 const anchors=[[169,313],[280,221],[508,165],[672,387],[715,520],[884,225],[1000,407]]
 for(let i=0;i<58;i++){
  const [a,b]=anchors[i%anchors.length]
  const x=a+bell()*57,y=b+bell()*71
  const near=i%12===3
  const left=range(104,332)
  const start=accent+(i===3||i===4?0:pow(rng(),1.4)*2.36+.46*(1-x/1080))
  const hitY=near?1430:range(Math.max(891,waterline(x-left)+34),1154)
  burst.push({x,y,left,start,hitY,flight:range(5.6,8.6),
   radius:near?range(16,22):range(6,12),phase:range(0,tau),
   sway:range(10,34),turn:range(2.9,5.1),near})
 }
}
function printFlake(c,x,y,r,angle,fold,light,alpha){
 if(x< -35||x>1115||y>1330||alpha<=.002)return
 c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r*fold);c.globalAlpha=alpha
 shape(c,light>.63?'#ff9bb5':light>.29?'#fff3df':'#ff93bc',
 [[-1,0],[-.38,-.67,.62,-.84,1,-.23],[.78,0],[1,.21],[.48,.83,-.42,.49,-1,0]])
 if(r>12){
  shape(c,'#ffe7dd',[[-.92,0],[-.28,-.41,.49,-.62,.92,-.23],[.71,-.12],[-.36,.05]])
 }
 c.restore()
}
function scatter(c,t){
 for(const q of burst){
  const elapsed=t-q.start
  if(elapsed<0||elapsed>q.flight+4.5)continue
  const {x,y,radius:r,phase,turn,flight,near}=q
  const u=sat(elapsed/flight),a=Math.max(0,elapsed-flight),k=sin(u*Math.PI)
  const phi=phase+elapsed*turn+.57*sin(elapsed*3.5)
  const drive=1-pow(1-u,near?2.75:2.98)
  const curl=k*q.sway
  const dx=(x-q.left*drive)+curl*(sin(3.08*elapsed+phase)+.38*cos(phi))
  const dy=y+(q.hitY-y)*u-65*k*(1-u)+curl*(.54*sin(phi*.72)+.33*cos(3.2*elapsed))
  const px=dx-16*a+9*sin(a*2.27),py=dy+1.7*a+4*sin(a*3.1)
  const lit=exp(-(((px/1080+.76*py/1296-.817)/.133)**2))
  let spin=phi*.64+.26*sin(phase+elapsed)
  let fold=.34+.68*abs(cos(phi))
  if(a>0){
   spin=Math.atan2(sin(spin),cos(spin))*exp(-9*a)+.24*sin(a+phase)*(1-exp(-8*a))
   fold=.47
  }
  const opacity=ease(-.035,.24,elapsed)*ease(24.87,23.48,t)*ease(4.4,1.53,a)
  printFlake(c,px,py,r*(.98+.24*u),spin,fold,lit,opacity*(near?.94:.85))
 }
}
function eddies(c,t){
 for(let i=0;i<11;i++){
  const a=i*12.52+t*(i%2?.27:-.34)
  const x=[669,143,839][i%3]+cos(a+i)*((i*19)%61+12)
  const y=[988,956,1091][i%3]+sin(a+i)*((i*29)%35+5)
  printFlake(c,x,y,4.2+i%5,.2+.37*sin(a),.55,.46,.79)
 }
}
function animateLife(t){
 // Glyph colour input, separate surfaces for depth and reflected occlusion.
 const fish=underwater,air=canopy
 fish.clearRect(0,0,1080,1296);air.clearRect(0,0,1080,1296)
 koi(fish,t,1);koi(fish,t,0)
 lilies(air,t);eddies(air,t)
 for(let i=0;i<flights.length;i++)butterfly(air,t,i)
 scatter(air,t)
 for(const [slot,c] of [[7,fish],[8,air]]){
  gl.activeTexture(gl.TEXTURE0+slot)
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true)
  gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,c.canvas)
  gl.generateMipmap(gl.TEXTURE_2D)
 }
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)
 const drops=[[.39,.818,t-5.71,.54],[.23,.854,t-9.14,.42]]
 for(let i=0;i<burst.length;i++){
  const q=burst[i],age=t-q.start-q.flight
  if(age>0&&age<2.35&&!q.near&&q.x>q.left&&i%7===0)drops.push([(q.x-q.left)/1080,q.hitY/1296,age,.39])
 }
 const values=new Float32Array(24*4)
 drops.slice(0,24).forEach(([x,y,a,z],i)=>values.set([x,y,a,z*pulse(0,.09,1.64,2.35,a)],i*4))
 gl.useProgram(lake.p);gl.uniform4fv(contact,values)
}
