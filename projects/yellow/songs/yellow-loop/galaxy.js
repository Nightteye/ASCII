// Keep the identity and resting position of each printed cover character.
// Compress the disc's angular distribution into two broad stellar arms.
// The two opposite midpoints are fixed, so neither side has a seam.
const grains=[]
function thread(dx,dy,ink,id,a) {
  const radius=hypot(dx,dy)/151
  const azimuth=Math.atan2(dy,dx)
  const index=grains.length
  const seed=noise[index&8191], drift=noise[(index+1803)&8191]
  const twist=2.35*radius*radius
  const base=azimuth-.406+twist
  const offset=Math.atan2(sin(base*2),cos(base*2))*.5
  const width=.082+.095*(1-radius)+.038*sin(9*radius+PI*(cos(base)<0))
  // A smooth angle map stays attached across the poles even at full compression.
  const wave=Math.atan2(width*sin(offset),cos(offset))
  const star=seed>.94
  const streak=seed<.11
  const bend=star?offset*.82:streak?.34+.51*radius:0
  const branch=wave-offset+bend
  const spread=(drift-.5)*(star?.18:streak?.07:.034)
  grains.push({radius,azimuth,twist,branch,spread,ink,id,a,star,seed,drift,streak})
}

// Split the sleeve in empty space above the globe to keep the album name still.
function openingSleeve(zoom,spin){
  const w=side,left=-w*cx0/640,top=-w*cy0/640
  const band=1440/4
  ctx.save()
  ctx.rotate(spin);ctx.scale(zoom,zoom)
  ctx.drawImage(sleeve.canvas,0,band,1440,1440-band,left,top+w/4,w,w*.75)
  ctx.restore()
  ctx.globalCompositeOperation='lighter'
  ctx.drawImage(sleeve.canvas,0,0,1440,band,left,top,w,w/4)
}

// The equator catches light. A point sweeps past the viewer and around
// the back of the globe, pulling a trail of characters into orbit.
function orbitSpark(t,bass,air){
  const {zoom,spin}=ignition(t)
  t+=.075*ease(.68,0,t)
  if(t<=0||t>=3.75)return
  const strength=clip(t*13)*ease(3.75,2.05,t)
  const fan=ease(.04,1.18,t)
  const tail=ease(1.85,3.75,t)
  const fall=ease(0,1.4,t)
  const head=PI-.36-5.56*t+.46*t*t
  const width=253+222*fan
  const height=122*fan
  ctx.save()
  ctx.translate(540,mid);ctx.rotate(.406+spin-.14*fan)
  ctx.globalCompositeOperation='lighter'
  for(let lane=0;lane<7;lane++){
    const density=lane===0?315:216
    const tone=[9,8,7,5,4,15,18][lane]
    for(let i=0;i<density;i++){
      const q=i/density
      const seed=noise[i+534*lane],drift=noise[4500+i+380*lane]
      const behind=q*tau+.036*lane
      if(behind>5.56*t-.46*t*t+.06)break
      const a=head+behind
      const scatter=(drift-.5)*(lane*4.8+tail*193)
      const spread=fan*(lane%2?-1:1)*lane*9+scatter+tail*245
      const r=width+spread
      const x=cos(a)*r,y=sin(a)*(height+.45*spread)+scatter
      if(sin(a)<0&&hypot(x,y)<251*zoom)continue
      const alpha=strength*(1-.89*q)*(.76+.56*seed)*(lane===0?1:.62)*(.26+.74*ease(.16,1,t)+.61*ease(.075,0,q))
      const size=(lane===0?10:6+5*seed)+3*air
      const alphabet=lane===0?'*+x8#%':'.:+*x.'
      mark(x,y,size,tone,alphabet[i%6],alpha)
      if(i===0&&lane===0)flare(x,y,87+32*bass,1.75*strength,-spin)
      if(lane===1&&i%41===5)flare(x,y,18+29*seed,alpha*fall,.27)
    }
  }
  ctx.restore()
}

function galaxyStage(beat,bass,air,seconds) {
  // Brake the spin as the arms are drawn taut.
  const t=clip((beat-16)/5)
  const b=min(beat,16)+5*(t-t*t*.5)
  const scriptPose=seconds>11.6?lettering(beat,bass):null
  const {start}=write(seconds,beat)
  const {zoom,spin:turn}=ignition(seconds)
  const active=ease(1.4,3.8,b)
  if(active<1) {
    ctx.save()
    ctx.globalAlpha=1-active
    ctx.translate(540,mid)
    openingSleeve(zoom,turn)
    ctx.restore()
  }
  if(active===0)return
  const bank=incline(b)
  const tilt=turn-.53*ease(3,13,b)+.86*ease(13,24,b)
  const scale=zoom*expand(b)
  const disperse=ease(12.15,16.54,seconds)
  const cx=540+32*sin(.34*b)*ease(3,12,b)
  const cy=mid+52*cos(.4*b)*ease(3,12,b)
  const lit=ease(4.8,12,b)
  const colorShift=ease(6.2,12.7,b)
  ctx.save()
  ctx.translate(cx,cy);ctx.rotate(tilt)
  ctx.globalCompositeOperation='lighter'
  const c=cos(tilt),s=sin(tilt)
  for(const grain of grains){
    const {radius:r,azimuth,twist,branch,spread,ink,id,a,star,seed,drift,streak}=grain
    const dot=grain.dot
    if(dot&&start>0&&dot.u<=start)continue
    const alpha=active*(dot?1:starlight(beat,r)*(1-disperse))
    if(alpha<.004)continue
    const {drift:f,spin}=unwind(b,r)
    const arc=azimuth+f*branch+spin*(galaxy(r,b)-.406+twist)
    const radius=(r+f*spread)*249*scale*(1-f*.31*(1-r))
    const radial=radius+(dot?0:disperse*(540+220*(drift-.5)))
    const x=radial*cos(arc),y=radial*sin(arc)*bank+f*(drift-.5)*(.95-bank)*52
    if(!dot&&(abs(x*c-y*s)>558||abs(x*s+y*c)>mid+18))continue
    const flicker=sin(8*seed+b*(.72+drift)+r*6)
    const glint=.58+.39*flicker+.22*air
    const nucleus=1-ease(.03,.56,r)
    const chroma=streak? (drift>.45?14:15):star?(drift>.57?18:9):r>.82?(seed>.53?4:5):r>.43?(seed>.59?6:7):seed>.42?9:8
    const col=seed<colorShift?chroma:ink
    const size=5.22+f*(1.7+2.9*drift+1.4*r-3*nucleus)
    const opacity=alpha*mix(a*1.48,(.39+.47*seed+.23*glint+.14*bass)*(star?.92:streak?.83:.88),f)
    const symbol=f>seed?(star?8:streak?5+floor(6*seed):3+floor(22*noise[(id*281+floor(seed*491))&8191])):id
    const ch=dot&&seconds>10.65+drift*.94?dot.symbol:symbol
    if(dot&&scriptPose){
      const {u,i,j}=dot
      const {pull,settle}=gather(seconds,u)
      if(pull>0){
        const {scale,tilt:slant,dx,dy,point}=scriptPose
        const [px,py]=point(i,j)
        const phase=u*tau+.19*(seconds-15.3)
        const width=(6-j)*5+14
        const mx=-554+1108*u+360*sin(phase)+width*(seed-.5)
        const my=111-222*u-284*sin(phase)-23*sin(2*phase)+width*cos(phase*2)+45*(drift-.5)
        const ax=mix(mx,px,settle)*scale,ay=mix(my,py,settle)*scale
        const destX=dx-cx+cos(slant)*ax-sin(slant)*ay
        const destY=dy-cy+sin(slant)*ax+cos(slant)*ay
        const tx=mix(x,c*destX+s*destY,pull),ty=mix(y,c*destY-s*destX,pull)
        const w=mix(size,dot.size*scale,pull)
        const tint=settle>.12+.76*seed?dot.color:col
        ctx.save()
        ctx.translate(tx,ty);ctx.rotate((slant-tilt)*pull)
        glyph(0,0,w,w*mix(1.44,1.36,pull),tint,ch,mix(opacity,dot.opacity,settle))
        ctx.restore()
        continue
      }
    }
    glyph(x,y,size,size*1.44,col,ch,opacity)
    if(star&&drift>.926&&f>.4)flare(x,y,8+14*glint,alpha*glint*f,-tilt,drift>.967?ice:cream)
  }
  // The central star dims as the two arms uncoil.
  const core=lit*ease(20.4,17,beat)
  flare(0,0,56+16*bass,core,.32-tilt)
  ctx.restore()
}
