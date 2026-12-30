// Each seed specifies a release point, water contact and initial spin.
// Distances are in scene pixels. The water receives the same contact event
// as the petal, so the ripple remains behind when the petal drifts away.
const leaves=[
 [221,267,452,1070,4.9,6.7,17],
 [623,404,586,1005,12.6,5.5,13],
 [111,281,216,941,9.1,6,10],
 [776,293,742,1058,17.25,6.6,11],
 [334,198,282,1145,1.12,7.8,12],
 [61,374,149,1112,15.1,6.8,9],
 [565,237,492,904,7.1,5.8,8],
 [278,277,360,1001,10.8,6.2,8],
 [656,450,585,1143,2.9,6.4,10]
]
for(let i=9;i<18;i++){
 const x=range(20,1070)
 leaves.push([x,range(67,270),x+range(-82,149),range(680,831),range(0,25),range(5.9,10),range(5.3,10.6)])
}
const positions=new Float32Array(leaves.length*4)
const spins=new Float32Array(leaves.length*4)
const rings=new Float32Array(9*4)
const fields=['petals','spins','rings'].map(name=>gl.getUniformLocation(lake.p,name+'[0]'))
function fall(t){
 const T=t*tau/25
 for(let i=0;i<leaves.length;i++){
  const [x,y,tx,ty,hit,duration,r]=leaves[i]
  const elapsed=(t-hit+50+duration)%25
  const age=elapsed-duration,u=Math.min(1,elapsed/duration)
  const offset=4*i
  const phase=2.4*i,spin=phase+6.2*elapsed+.85*sin(3*elapsed+i)
  const drift=sin(u*Math.PI),slip=sin(3.7*elapsed+i)
  let a=x+(tx-x)*u+drift*(46*sin(2*T+i)+14*slip+9*sin(spin*.48))
  let b=y+(ty-y)*(u-.043*sin(Math.PI*u))+drift*(12*cos(2.7*elapsed+i)-5*cos(spin))
  let alpha=Math.min(1,elapsed*1.6)
  let angle=.9*sin(elapsed*3.5+phase)+.33*sin(2*T)
  let opening=.32+.68*abs(sin(spin))
  if(i<9)rings.set([tx/1080,ty/1296,age,age<0||age>2.6?0:Math.min(1,age*10,(2.6-age)*2)],offset)
  if(age>=0){
   if(i>=9)alpha=Math.max(0,1-age*2.4)
   else{
    a+=age*11+2.7*sin(age*3);b+=age*3.8
    angle*=exp(-age*9);opening=.48
    alpha=Math.max(0,1-(age-2.4)*.45)
   }
  }
  positions.set([a,b,r,alpha],offset)
  spins.set([cos(angle),sin(angle),opening,i<9?1:.6],offset)
 }
 gl.useProgram(lake.p)
 ;[positions,spins,rings].forEach((data,i)=>gl.uniform4fv(fields[i],data))
}
