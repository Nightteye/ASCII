// Arc length sampling keeps the nib moving evenly along the handwritten title.
const penTracks=[
  'M23 -44 C-8 -84 105 -180 211 -157 C253 -148 251 -110 224 -65 L137 81 C105 140 39 162 63 117 Q80 89 129 84',
  'M381 -153 C409 -200 354 -213 316 -160 C270 -94 265 -42 188 -25 C152 -18 166 -52 206 -29 C254 -2 208 138 303 57',
  'M300 10 Q308 -3 326 -22 C274 84 293 97 365 6 C418 -59 393 -52 365 -24 C346 -4 408 42 345 60 C324 67 354 78 411 5 C470 -63 442 -43 428 -24 C406 4 475 29 407 58 C389 67 426 78 485 18',
  'M342 -66 l-4 9',
  'M463 13 C516 -15 582 -178 629 -157 C649 -147 579 -28 544 60 C581 -17 690 -194 701 -132 C705 -107 634 18 629 47 C657 -10 790 -202 790 -125 C790 -93 629 164 794 31',
  'M783 38 C884 -8 844 -64 797 1 C755 65 815 93 889 33 C959 -21 997 -50 1062 -43',
  'M419 140 C546 52 747 177 911 96 Q982 61 1016 82'
]
const script=penTracks.flatMap((d,i)=>sample(d,[550,628,509,12,780,314,390][i]))
const sparks=Array.from({length:1220},(_,i)=>[rand(),rand(),rand(),rand(),rand()])
function galaxy(t,opacity){
  if(opacity<=0)return
  const tilt=.33+.17*sin(t*.32)
  const horizon=440+55*sin(t*.77)+225*ease(32,36,t)
  for(let i=0;i<sparks.length;i++){
    const [p,q,r,n,k]=sparks[i],x=p*1150-33+18*sin(2*n+t*.62)
    const y=horizon+(x-540)*tilt+(q+r+n-1.5)*255+60*sin(.003*x+t*.4)
    const v=sparkle(t,k)*opacity*1.38
    dot(x,y,4+7*r,r>.91?0:k>.53?11:12,k>.97?'*':n>.6?'+':'.',v)
    if(i%58===0)sparkleAt(x,y,18+28*r,11,v)
  }
}
function lightHead(x,y,k,a,size,turn=0){
  const c=k===1?1:4
  halo(x,y,size*1.3,c,.86*a,k===1?31:112)
  sparkleAt(x,y,size,c,a,turn)
  dot(x,y,16,c,'@',a);dot(x,y,12,10,'#',a)
}
function treeLight(t,m){
  if(t<2.53||t>17.8)return
  const {X,Y,size}=camera(t,m)
  function track(q){
    const a=swing(q),r=ease(5.51,7.35,q),h=ease(9.53,10.51,q)
    const s=539+108*sin(3.3*q)
    const arm=115*cos(3.3*q)
    let x=mix(456+107*cos(q*3.3),807+arm*cos(a)-s*sin(a),r)
    let y=mix(524+142*sin(q*3.3),204+arm*sin(a)+s*cos(a),r)-198*sin(r*PI)
    const bud=ease(10.46,11.02,q),bud2=ease(11.2,12.21,q)
    x=mix(x,482+127*bud-69*bud2,h)
    y=mix(y,1090-bud*25-bud2*5,h)-123*sin(h*PI)-66*sin(PI*bud)-91*sin(PI*bud2)
    const rise=ease(13.98,17.62,q)
    x+=rise*86+sin(PI*rise)*363
    y-=rise*203+186*sin(rise*PI*2)
    return [X+size*(x-540),Y+size*(y-581)]
  }
  const a=ease(3.14,4.29,t)*ease(17.88,16.55,t)
  for(let i=1;i<134;i++){
    const u=i/134,[x,y]=track(t-.84*u)
    dot(x+u*36*sin(i),y+u*37*cos(i*6.6),10,1+i%2,i%3?'.':'*',a*(1-u))
  }
  lightHead(...track(t),1,a,34,.21*t)
  for(let j=0;j<32;j++){
    const [p,q,r,v]=sparks[j]
    const x=1030*p+68*cos(t*.84+q*8),y=397+671*q+56*sin(t+r*8)
    const f=a*sparkle(t,r)
    dot(x,y,9+7*v,1,'*',f)
    if(j%3===0)halo(x,y,26,2,f*.55,j*31)
  }
}
function firefly(t,k){
  const first=ease(28.7,31.6,t+.35*k)
  const [x,y]=fireflies(t,k)
  const [px,py]=road(.52+.28*sin(t*.63+k),t)
  const [mx,my,r]=lunar(t)
  const orbit=ease(32.8,35.4,t),up=ease(35.61,38.7,t)
  const a=2.16*(t-33.45)+(k===1?0:PI)
  const X=mix(x,mix(mx,540,up)+(r+84+68*up)*cos(a),orbit)
  const Y=mix(y,mix(my,548,up)+(r+62)*sin(a),orbit)
  return [mix(px+36*k+33*sin(t*5+k),X,first),mix(py+31*cos(t*2+k),Y,first)]
}
function silk(t,power,opacity){
  const open=ease(26.2,30.5,t)
  if(open<=0||opacity<=0)return
  const scriptTime=kiss(t)
  const titleLift=ease(39.68,40.19,t)
  const close=home(t)
  const last=script.length-1
  const traces=[1,-1].map(k=>Array.from({length:301},(_,j)=>firefly(t-2.74*j/300,k)))
  function hand(i){
    const [x,y]=script[i],u=i/last
    return [540+(x-540)*.96+7*sin(t*2+u*3),578+y-(x-540)*.121+8*sin(t*2.1+x*.005)]
  }
  for(let j=0;j<script.length;j++){
    const u=j/last
    const k=j%2
    const dist=1-u,idx=floor(dist*300)
    const [X,Y]=traces[k][idx]
    const age=(.65+.35*cos(u*14+t*2))
    const p=clip(scriptTime*1.065-u)
    const pen=ease(0,.058,p)
    const grain=R(j+726)
    const fiber=j%5
    const off=((fiber-2)*(6+25*dist)+(grain-.5)*(6+32*dist))*age
    const [hx,hy]=hand(j)
    const flight=ease(38.43,40.33,t-.64*dist)
    const nib=hand(min(450,floor(last*scriptTime)))
    const curl=sin(PI*flight)*141
    const tx=mix(X+off*sin(t*2+u*13),nib[0]+off*.17,flight)+curl*sin(11*u+t)
    const ty=mix(Y+off*cos(t*2+u*13),nib[1]+off*.19,flight)+curl*cos(11*u+t)
    const tail=2.5*sin(t*1.8+hx*.009)
    let x=mix(tx,hx+tail,pen),y=mix(ty,hy+tail,pen)
    if(close>0){
      flyHome(j,x,y,pen*(2.2+2*sin(PI*u*16)**2),t,power)
      continue
    }
    const vis=mix((.36+.74*u)*ease(1,.76,flight)*(.53+.49*grain),1,pen)
    const col=k?4:1
    const a=vis*opacity*open
    const width=pen*(2.2+2*sin(PI*u*16)**2)
    if(pen>.1||j%3!==1)dot(x,y,7.6+power,k?4:0,pen>.5?'WM#%X'[j%5]:'*+.:x'[fiber],a)
    if(pen>.05){
      dot(x-width,y+4,7,k?5:2,'+',a*.83)
      dot(x+width,y-3,7,0,'*',a*.95)
    }
    if(j%3===0){
      const radius=R(j+645)*(16+36*(1-pen))
      dot(x+radius*sin(j*6.1+t),y+radius*cos(j*.62+t),9,col,'.',a*.86)
    }
  }
  for(let j=0;j<2;j++){
    const [x,y]=traces[j][0]
    const drift=ease(38.43,40.33,t),nib=hand(floor(last*scriptTime))
    const curl=sin(PI*drift)*141
    lightHead(mix(x,nib[0],drift)+curl*sin(11+t),mix(y,nib[1],drift)+curl*cos(7+t),
      j?-1:1,open*opacity*(1-titleLift),42+29*power,t*.4)
  }
  if(t>39.65&&scriptTime<1)lightHead(...hand(floor(last*scriptTime)),1,opacity,51,t*.24)
}
function dance(t,power){
  const opacity=1-home(t)
  if(opacity<=0)return
  const [mx,my,r]=lunar(t)
  const light=moonlight(t)
  galaxy(t,ease(19.6,23.7,t)*opacity)
  if(t<38){
    const show=ease(21.2,24,t)*ease(37.9,36,t)
    const pathlight=ease(19.2,21.8,t)*ease(34,30.2,t)
    for(let i=0;i<380;i++){
      const [p,q,n,s,k]=sparks[i]
      const u=(p+.07*t)%1,[x,y]=road(u,t)
      dot(x+(q-.5)*(29+125*(1-u)),y+15*sin(t*3+s*tau),8+5*k,1,i%3?'.':'*',pathlight*sparkle(t,n))
    }
    for(let j=0;j<7;j++){
      const a=-.43*t+tau*j/7,v=sparkle(t*.82,j*.39)
      const f=ease(33.6,35.5,t)
      sparkleAt(mx+r*cos(a),my+r*sin(a),24+56*v*f,11,show*(.34+.66*f)*v,a*.23)
    }
    if(t>34){
      const q=ease(34.35,36.68,t)
      const x=mx-r*cos(q*PI),y=my-r*sin(q*PI)
      lightHead(x,y,1,show*sin(q*PI),65+42*power,t*.31)
    }
  }
  const lift=ease(28.2,33.8,t)
  for(let i=0;i<224;i++){
    const [p,q,n,s,k]=sparks[i]
    const x=p*1080+44*sin(2*t*s+i)+42*cos(t*1.67+i)
    const y=843+287*q-(156+541*n)*lift+54*cos(t*1.31+s*tau)
    const a=ease(19+4*s,24+4*s,t)*sparkle(t*.87,i)*ease(40,37.6,t)*light*1.38
    const c=k>.82?4:i%3?1:2
    dot(x,y,9+7*n,c,n>.45?'*':'+',a)
    if(n>.69&&a>.16){
      halo(x,y,21+15*n,c,.54*a,i*31)
      dot(x,y,7,10,'#',a)
    }
  }
  silk(t,power,opacity)
}
