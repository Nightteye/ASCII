// Geometry in portrait film coordinates. Every floret belongs to a twig.
let seed=71381
const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const range=(a,b)=>a+(b-a)*rng(), bell=()=>rng()+rng()+rng()-1.5
const tau=2*Math.PI,{sin,cos,sqrt,abs,exp,pow}=Math
const mix3=(a,b,t)=>a.map((c,i)=>c+(b[i]-c)*t)
const rgb=c=>'rgb('+c.join(',')+')'
const verts=[]
function point(x,y,m,c){verts.push(x,y,...m,c[0]/255,c[1]/255,c[2]/255)}
function petal(x,y,m,c,r,a,w){
 const u=cos(a)*r,v=sin(a)*r
 point(x-u,y-v,m,c);point(x+v*w,y-u*w,m,c);point(x+u,y+v,m,c)
 point(x-u,y-v,m,c);point(x-v*w,y+u*w,m,c);point(x+u,y+v,m,c)
}
function line(a,b,c,r){
 for(const [p,k] of [[a,-1],[a,1],[b,-1],[b,-1],[b,1],[a,1]])point(p[0]+r*k,p[1],p[2],c)
}
function spray(x,y,length,lean,weight,tint){
 const phase=range(-.7,.7),bow=range(-.12,.12),curl=range(-.05,.05)
 function branch(f){
  const u=x+f*lean+length*(bow*sin(f*3.14)+curl*sin(f*6.28))
  const v=y+length*f
  return [u,v,[length*(.025+.118*f*f),phase+f*.81,x/1080+.09*f]]
 }
 for(let k=0;k<20;k++)line(branch(k/20),branch((k+1)/20),[152,91,79],1.6-k*.044)
 let gap=range(3,31)
 while(gap<length){
  const f=gap/length,[u,v,m]=branch(f)
  const w=weight*(1.2-.57*f)*range(.72,1.32)
  const side=rng()<.5?-1:1
  const a=u+side*w*range(4,23),b=v-range(-9,12)*w
  line([u,v,m],[a,b,m],[190,113,105],1)
  const exposure=tint+.14*bell()+.24*sin(f*9+phase)+.1*f
  const n=range(2,6)*w
  for(let i=0;i<n;i++){
   const px=a+bell()*16*w,py=b+bell()*14*w
   const h=exposure+.32*bell()+(b-py)*.009
   const shade=h<.5?mix3([56,19,52],[225,106,155],Math.max(0,h*2)):mix3([225,106,155],[255,242,229],Math.min(1,h*2-1))
   const r=range(3.5,10)*w
   petal(px,py,m,shade,r,range(-1,1),range(.52,1.1))
   if(i%2===0)petal(px+2,py-.43*r,m,mix3(shade,[255,245,232],.73),r*.76,range(-1.8,0),.7)
  }
  gap+=range(10,31)*weight*(f>.8?1.53:1)
 }
}
function train(x,y,n,length,lean,spread,w,light){
 for(let k=0;k<n;k++){
  const a=bell()
  spray(x+spread*a,y+range(-36,40),length*range(.57,1.14)*(1-.25*abs(a)),lean+range(-42,42),w*range(.59,1.07),light+range(-.25,.18))
 }
}
function surface(){
 const c=document.createElement('canvas')
 c.width=1080;c.height=1296
 return c.getContext('2d')
}
function build(){
 const far=surface(),near=surface()
 far.fillStyle='#122c22';far.fillRect(0,0,1080,1296)
 const tree=surface()
 if(study)train(690,34,17,592,-45,126,1.17,.72)
 else{
  woods(far);cherry(tree)
  banks(near,false);banks(near,true)
  for(const a of [
   [37,90,19,449,11,112,1.21,.63],
   [119,118,14,324,-16,79,1,.84],
   [183,163,9,590,-58,58,.95,.86],
   [250,123,12,259,-52,69,.89,.73],
   [317,192,6,318,-42,51,.77,.85],
   [396,176,8,174,-21,51,.98,.69],
   [493,174,5,176,-47,53,.91,.67],
   [585,201,8,159,-21,41,.93,.79],
   [680,242,10,225,-43,48,1,.65],
   [729,420,8,388,-66,74,1.06,.84],
   [785,324,5,191,11,33,.87,.45],
   [1078,173,27,533,-19,113,1.17,.65],
   [972,287,11,276,-36,52,.98,.72],
   [1022,455,9,263,-29,55,.9,.68]
  ])train(...a)
  for(let i=0;i<35;i++){
   const x=i*34
   train(x,-44,7,range(130,315)*(x>410&&x<700?.58:1),range(-52,26),60,1.4,range(.18,.64))
  }
  for(const a of [[155,98,12,159,10,94,1.32,.83],[343,109,8,82,-16,73,1.25,.59],[793,137,7,153,-34,76,1.04,.44],[956,123,12,291,-52,63,1.3,.67]])train(...a)
  // Sparse terminal racemes catch the light beyond the heavy canopy.
  for(const [x,y,len,drift] of [[200,215,420,-15],[272,217,303,-31],[348,187,245,-55],[525,201,168,-23],[664,392,333,-88],[690,405,290,-53],[796,422,245,-14],[994,441,284,17],[1020,386,262,-69],[59,293,360,-21]]){
   let prev
   const phase=range(-1,1)
   for(let i=0;i<39;i++){
    const f=i/38
    const m=[len*(.013+.112*f*f),phase+f*.75,x/1080+f*.1]
    const a=x+drift*f+12*sin(f*4.6+phase),b=y+len*f
    if(prev)line(prev,[a,b,m],[244,160,138],1.16)
    prev=[a,b,m]
    if(i%3!==0&&rng()<.89)continue
    const sign=rng()<.5?1:-1
    for(let j=0;j<range(2,5);j++){
     const u=a+sign*range(0,13),v=b+range(-6,7)
     petal(u,v,m,[255,136,170],range(5,9),phase,.77)
     petal(u-3,v-2,m,[255,238,216],range(4,7),phase-.6,.86)
    }
   }
  }
 }
 return [far.canvas,near.canvas,tree.canvas]
}
