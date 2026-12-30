const period=14
function rand(i){
 i=Math.imul(i^(i>>>16),0x7feb352d)
 i=Math.imul(i^(i>>>15),0x846ca68b)
 return ((i^(i>>>16))>>>0)/4294967296
}
function grain(x){
 const i=Math.floor(x),t=x-i
 return 2*(rand(i)+(rand(i+1)-rand(i))*t*t*(3-2*t))-1
}
// Depth, two face velocities, aeration
// and the wet mark on exposed beach evolve on a sloping bed, in beach
// coordinates (alongshore, shoreward). Positive flow travels up the sand.
const nx=216, ny=132, dx=1/60, s0=-2.3, z0=-.8, hz=25
function breakers(){
 const N=nx*ny, dt=.01, C=dt/dx, gravity=1.95
 const field=()=>new Float32Array(N)
 const bed=field(), h=field(), u=field(), v=field(), fx=field(), fy=field()
 const froth=field(), fresh=field(), film=field(), boil=field(), foam=field(), next=field(), lag=field(), strength=field()
 const {sin,exp,sqrt,abs,min,max}=Math
 const frames=[], gauss=x=>exp(-x*x)
 for(let i=0;i<nx;i++){
  const s=s0+dx*i
  lag[i]=.47*s+.183*sin(4.2*s+.7)+.085*grain(4*s+31)+.047*grain(9*s)
  strength[i]=1+.22*sin(5*s+.93)+.125*grain(4.2*s)
  const c=.644+.108*sin(5.7*s+.26)+.057*grain(7*s+1)+.021*grain(15*s)
  for(let j=0;j<ny;j++){
   const k=j*nx+i,z=z0+dx*j
   // A low sandbar refracts incoming waves. Shallow channels on the
   // beach drain faster than the shoulders between them.
   const bar=.021*gauss((z-.075-.109*sin(5*s))/.123)
   const gulley=.0024*grain(18*s+z*2)+.001*grain(32*s+z*3)+.0017*sin(s*19+z*11)
   bed[k]=(z-c)*.112+bar+gulley+.004*grain(z*4+s*1.9)
   h[k]=max(0,-bed[k])
  }
 }
 // Each pulse crosses the offshore boundary before entering the shoal.
 const pulses=[[-6,.027,.47],[-3.2,.036,.52],[-.93,.016,.25],[1.1,.027,.41],[3.69,.051,.56],[6.81,.021,.35],[9.24,.039,.47],[11.53,.028,.41],[13.91,.043,.51]]
 for(let step=-640;step<=1400;step++){
  const time=step*dt
  for(let i=0;i<nx;i++){
   let eta=-.012
   for(let p=0;p<pulses.length;p++){
    const [start,amp,width]=pulses[p]
    const phase=(time-start-lag[i]-.123*sin(i*.062+p*2.3))/width
    if(abs(phase)<3)eta+=amp*strength[i]*gauss(phase)
   }
   // The outgoing characteristic lets the return current leave.
   const still=-bed[i],c=sqrt(gravity/still)
   const outgoing=v[i+nx]-c*(h[i+nx]+bed[i+nx])
   h[i]=still+eta-.49*outgoing/c
   v[i]=c*eta+.49*outgoing
   fy[i]=h[i]*v[i]
  }
  // Staggered face pressure gradient with a dry-bed limiter.
  for(let j=1;j<ny-1;j++)for(let i=0,k=j*nx;i<nx;i++,k++){
   let a=h[k],b=i<nx-1?h[k+1]:0,d=h[k+nx]
   if(a+b+d===0){u[k]=v[k]=fx[k]=fy[k]=0; continue}
   const level=a+bed[k]
   let x=0,y=0
   if(i<nx-1 && (b>0||level>bed[k+1])&&(a>0||b+bed[k+1]>bed[k])){
    x=u[k]-C*gravity*(b+bed[k+1]-level)
    x*=1-.0012-.00032/(.003+a+b)
   }
   if((d>0||level>bed[k+nx])&&(a>0||d+bed[k+nx]>bed[k])){
    y=v[k]-C*gravity*(d+bed[k+nx]-level)
    y*=1-.00048-.000072/(.004+a+d)
   }
   x=u[k]=min(.34,max(-.34,x))
   y=v[k]=min(.42,max(-.42,y))
   fx[k]=x*(x>0?a:b)
   fy[k]=y*(y>0?a:d)
  }
  for(let k=nx;k<N-nx;k++){
   const up=k-nx, down=k+nx
   const amount=h[k]=max(0,h[k]+C*(fx[k-1]+fy[up]-fx[k]-fy[k])-(bed[k] > .002 ? .000014 : 0))
   film[k]=amount>.0016?1:film[k]*.9952
   // The last floating bubbles travel with the returning film across
   // the bar. Deposit only on the thin leading surface, then let them
   // drift back with the outgoing current and drain along the slope.
   const flowY=.5*(v[up]+v[k])
   const skin=min(1,max(0,1-amount*57))
   const tilt=min(.19,max(.014,(bed[down]-bed[up])/(2*dx)))
   const slip=skin*tilt*min(1,max(0,1-18*flowY))
   const du=.5*C*(u[k]+u[k-1])
   const dv=C*(flowY-slip)
   const adv=froth[k]*(1-abs(du)-abs(dv))+abs(du)*froth[du>0?k-1:k+1]+abs(dv)*froth[dv>0?up:down]
   const tip=min(1,amount*650)*max(0,1-amount*118)*max(0,min(1,flowY*13))
   fresh[k]=max(adv*(.977+.018*film[k]),tip)
   if(amount<.00008){next[k]=boil[k]=0; continue}
   const x=.5*C*(u[k-1]+u[k]),y=.5*C*(v[up]+v[k])
   const drift=foam[k]*(1-abs(x)-abs(y))+abs(x)*foam[x>0?k-1:k+1]+abs(y)*foam[y>0?up:down]
   const converge=v[up]-v[k]+.52*(u[k-1]-u[k])
   const churn=max(0,converge-.007)*max(0,1-amount*9)
   boil[k]=min(1,.915*boil[k]+churn*3.8)
   next[k]=min(1,drift*.9905+churn*.54)
  }
  foam.set(next)
  froth.set(fresh)
  if(step>=0&&step%4===0){
   const a=new Uint8Array(4*N),b=new Uint8Array(4*N)
   for(let k=0;k<N;k++){
    a[4*k]=min(255,h[k]*8000+.5)
    a[4*k+1]=min(255,max(0,128.5+1800*(bed[k]+h[k])))
    a[4*k+2]=255*foam[k]
    a[4*k+3]=255*film[k]
    b[4*k]=128.5+u[k]*300
    b[4*k+1]=128.5+v[k]*300
    b[4*k+2]=255*boil[k]
    b[4*k+3]=255*froth[k]
   }
   frames.push([a,b])
  }
 }
 return frames
}
