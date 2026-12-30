// Each letter spans four independently lit samples. Only the type size changes.
// The advancing edges, landmark positions, and the trajectories retain their fine grid.
const typeWeight=.435
const faces='.:+xovX*O0#%8@i/~=|'
const tw=box*2,th=line*2,area=tw*th
const screenType=new Float32Array(width*height),coverage=new Float32Array(ramp.length)
let typeReady=false
function makeLetters(){
 const out=new Uint8Array(area*faces.length)
 const z=4,ctx=surface(tw*z,th*z)
 ctx.fillStyle='white';ctx.font='bold 76px Consolas,monospace';ctx.textAlign='center'
 for(let k=0;k<faces.length;k++){
  const ch=faces[k],m=ctx.measureText(ch)
  ctx.clearRect(0,0,tw*z,th*z)
  ctx.fillText(ch,tw*z*.5,th*z*.5+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)*.5)
  const bitmap=ctx.getImageData(0,0,tw*z,th*z).data
  for(let j=0;j<th;j++)for(let i=0;i<tw;i++){
   let a=0
   for(let v=0;v<z;v++)for(let u=0;u<z;u++)a+=bitmap[((j*z+v)*tw*z+i*z+u)*4+3]
   out[area*k+j*tw+i]=round(min(255,1.15*a/(z*z)))
  }
 }
 return out
}
const groups=['.:i+','x+o:i','ox+X*~','xXO0o+','0O#8%*','@#8%O0']
function composeLetters(assets,amount){
 if(!typeReady){
  const {masks,letters}=assets,means=new Float32Array(faces.length)
  for(let i=0;i<masks.length;i++)coverage[floor(i/(box*line))]+=masks[i]/(box*line*255)
  for(let i=0;i<letters.length;i++)means[floor(i/area)]+=letters[i]/(area*255)
  for(let y=0;y<rows;y+=2)for(let x=0;x<cols;x+=2){
   const cell=y*cols+x,c=cells[cell]
   const base=(cell*(steps+1)+steps/2)*3
   const tone=(tracks[base]*.22+tracks[base+1]*.65+tracks[base+2]*.13)/255
   const seed=hash(cell,652),noise=hash(cell,376)
   const key=clamp(tone*1.18+.22*(seed-.5))
   const set=groups[floor(key*5.999)]
   const letter=faces.indexOf(set[floor(noise*set.length)])
   const gain=(.64+.60*hash(cell,138))*(1-.12*c.town-.11*c.wood)
   const offset=cell%cols*box+y*line*width
   for(let j=0;j<th;j++)for(let i=0;i<tw;i++){
    const v=letters[letter*area+j*tw+i]/255
    screenType[offset+j*width+i]=(v-means[letter])*gain
   }
  }
  typeReady=true
 }
 letterAmount=amount
}
let letterAmount=0
function printLetter(cell,pos,frac,held,masks,r,g,b,dr,dg,db){
 const slot=pos/(box*line),avg=mix(coverage[slot],coverage[slot+1],frac)
 const red=r+dr*avg,green=g+dg*avg,blue=b+db*avg
 const lum=red*.23+green*.65+blue*.12
 const amount=letterAmount*(1.16-.36*ease(55,165,lum)-.22*ease(155,225,lum))
 const strength=(.9*lum+17)*amount
 const sr=red*amount*.47+strength*.53
 const sg=green*amount*.47+strength*.53
 const sb=blue*amount*.47+strength*.53
 const original=.22+.1*(1-ease(60,180,lum))
 let pixel=(floor(cell/cols)*line)*width+(cell%cols)*box,m=pos
 for(let j=0;j<line;j++,pixel+=width-box)for(let p=0;p<box;p++,pixel++,m++){
  const a=(mix(masks[m],masks[m+box*line],frac)/255-avg)*original
  const stroke=screenType[pixel]
  const R=min(255,max(0,red+dr*a+sr*stroke))*held
  const G=min(255,max(0,green+dg*a+sg*stroke))*held
  const B=min(255,max(0,blue+db*a+sb*stroke))*held
  paper[pixel]=0xff000000|(B<<16)|(G<<8)|R
 }
}
