const sleeve=paper(1440,1440), orb=paper(960,960)
const cx0=319,cy0=323,side=1054
function loadCover() {
  const src=paper(640,640)
  src.drawImage(art,0,0,640,640)
  const data=src.getImageData(0,0,640,640).data
  const stamp=(c,x,y,w,h,color,k,opacity)=>{
    c.globalAlpha=clip(opacity)
    c.drawImage(font.canvas,k*24,color*36,24,36,x-w/2,y-h/2,w,h)
  }
  sleeve.fillStyle='#000';sleeve.fillRect(0,0,1440,1440)
  for(let j=0;j<160;j++){
    const y=j*4+2
    for(let i=0;i<240;i++){
      const x=i*640/240+640/480
      const q=4*(floor(y)*640+floor(x))
      const sample=k=>(data[q+k]*2+data[q+k+4]+data[q+k-4]+data[q+k-2560]+data[q+k+2560])/6
      const r=sample(0),g=sample(1),bl=sample(2)
      const l=(r*.2126+g*.7152+bl*.0722)/255
      if(l<.018)continue
      const title=y<140
      const id=floor((ramp.length-1)*clip((title?.51:.24)+l*(title?.93:1.24)))
      const ink=title?10:min(7,floor(g/29)+1)
      const a=title?.32+1.9*l:clip(.14+1.39*r/255)
      stamp(sleeve,x*2.25,y*2.25,7.16,10.56,ink,id,a)
      const dx=x-cx0,dy=y-cy0
      if(dx*dx+dy*dy<151*151){
        thread(dx,dy,ink,id,a)
        const seam=abs(dy-dx*.43)<3.5
        stamp(orb,480+dx*3.12,480+dy*3.12,9.73,14.35,seam?5:ink,seam?24:id,seam?.94:a)
      }
    }
  }
  // Strengthen only the printed pixels without adding a filled surface.
  for(const surface of [sleeve,orb]){
    surface.save()
    surface.globalCompositeOperation='lighter'
    surface.globalAlpha=.5
    surface.drawImage(surface.canvas,0,0)
    surface.restore()
  }
}
function jacket(scale) {
  const w=side*scale
  ctx.drawImage(sleeve.canvas,-w*cx0/640,-w*cy0/640,w,w)
}

// Stars pull into loose elliptical tracks as the lettering takes over.
function orbits(b,bass,air) {
  const alpha=ease(14,24,b)*ease(40,32,b)
  if(alpha<.001)return
  ctx.save();ctx.translate(540,mid)
  const colors=[15,4,8,14,12,6]
  for(let k=0;k<6;k++){
    const a=-.37+.11*k+.26*sin(b*.26+.61*k)
    const r=590+51*k+74*sin(.32*b+k*.66)
    const h=267+32*k+42*cos(.38*b+k*.5)
    ctx.save();ctx.rotate(a);ctx.translate(0,7*cos(b*.8+k))
    const offset=b*.13+.71*k
    for(let j=0;j<278;j++){
      const u=tau*j/278+offset
      const x=r*cos(u),y=h*sin(u)
      const strength=(.58+.42*cos(4*u+.45*b+k))*(.52+.48*cos(tau*j/278))
      const size=3+6*noise[j+288*k]+3*bass
      ctx.globalAlpha=clip(alpha*strength*.85)
      ctx.drawImage(font.canvas,(j%6+3)*24,colors[k]*36,24,36,x,y,size,size*1.53)
    }
    const x=cos(offset)*r,y=sin(offset)*h
    flare(x,y,26+air*25,alpha,-a-.1,k%2?ice:cream)
    for(let j=1;j<88;j++){
      const u=offset-.014*j
      mark(r*cos(u),h*sin(u),7,colors[k],j%4===0?'*':'.',alpha*(1-j/88))
    }
    ctx.restore()
  }
  ctx.restore()
}
// Sort neighbouring points along each coloured stroke into neighbouring
// columns on several wave fronts. Each ocean cell has just one owner.
const owners=Array.from({length:64},()=>[])
function chartWater(){
  for(let lane=0;lane<7;lane++){
    const strand=stitches.filter(dot=>dot.j===6-lane)
    const cells=[]
    for(let row=3+6*lane;row<=7+6*lane;row++){
      const pitch=4.1+8.22*((row+.45)/63)**1.87
      for(let j=0;j*pitch<1086;j++){
        const x=j*pitch-12
        if(x>=6)cells.push({x,row,j})
      }
    }
    cells.sort((a,b)=>a.x-b.x)
    if(cells.length<strand.length)throw Error('Ocean row too short')
    strand.forEach((dot,i)=>{
      const cell=cells[floor((i+.5)*cells.length/strand.length)]
      owners[cell.row][cell.j]=dot
    })
  }
}

// Called in pen coordinates. Invert the lettering transform so the same
// mark can settle precisely into the moving sea, even on a tilted stroke.
function waveLetter(dot,x,y,b,scale,tilt,dx,dy){
  const lane=6-dot.j,u=dot.u
  const {roll,join}=tide(b,u,lane)
  if(roll<=0)return false
  if(join>=1)return true
  const phase=2.08*tau*u-.82*(b-32)+lane*.095
  const wave=94*sin(phase)+23*sin(phase*2+.54)
  // Split the dense white nib into three rows of spray as it crests.
  const crest=lane===0?(dot.i/2%3-1)*7:((dot.i/3)%2-.5)*6
  const spray=crest+(noise[dot.i+719*lane]-.5)*(lane+4)
  const surf=650+lane*25+wave+113*ease(30,34,b)+spray
  const drift=540+1092*(u-.5)-50*cos(phase)
  const at=join>0?dot.cell:null
  const wx=at?mix(drift,at.x,join):drift
  const wy=at?mix(surf,at.y,join):surf
  const vx=wx-dx,vy=wy-dy
  const px=mix(x,(cos(tilt)*vx+sin(tilt)*vy)/scale,roll)
  const py=mix(y,(cos(tilt)*vy-sin(tilt)*vx)/scale,roll)
  const width=dot.size*mix(scale,lane===0?.74:.92,roll)
  const ink=dot.opacity*(1-.26*roll*(lane/6))
  ctx.save();ctx.translate(px,py);ctx.rotate(-tilt*roll);ctx.scale(1/scale,1/scale)
  if(!at){
    glyph(0,0,width,width*1.36,dot.color,dot.symbol,ink)
  }else{
    const w=mix(width,at.w,join),h=mix(width*1.36,at.h,join)
    const blend=ease(.36,1,join)
    glyph(0,0,w,h,dot.color,dot.symbol,ink*(1-blend))
    glyph(0,0,w,h,at.col,at.id,at.alpha*blend)
  }
  ctx.restore()
  return true
}
function sea(b,bass,air,level,sunX) {
  const disappear=ease(57,50,b)
  const light=ease(31.4,35.5,b)*disappear
  if(light<.0001)return
  ctx.save()
  ctx.fillStyle='#000';ctx.globalAlpha=light;ctx.fillRect(0,level,W,H)
  const wash=x=>ease(31.8+x*.0025,34.55+x*.0025,b)
  for(let j=0;j<180;j++)mark(6*j,level,6,9,j%3?'.':'+',light*.65*wash(6*j))
  const time=(b-29)*.72
  const amplitude=36+24*bass+11*sin(.26*b)
  // A strip of glyphs follows each wave front. Distant crests compress
  // at the horizon. Wind crosses the swell at a different rate.
  for(let row=0;row<64;row++){
    const d=(row+.45)/63
    const z=d**1.87
    const base=level+z*794
    const h=5.3+18*z
    const pitch=4.1+8.22*z
    const shift=4.6*sin(b+z*16)
    const wind=sin(z*28-time*.76)
    const foam=clip(.58+.4*wind+.23*sin(row*2.86-time))
    const glimmer=sin(38*d+.59*b)*.042+sin(d*81-b*.86)*.048
    for(let x=-12+shift,j=0;x<W+18;x+=pitch,j++){
      const u=x/1080-.5
      const v=swell(u+.11,z,b)
      const y=base+amplitude*v+sin(u*33.4-z*54+b*.92)*z*10
      const owner=b>32&&b<39.3?owners[row][j]:null
      if(!owner&&y>H+30)continue
      const p=noise[(j+151*row)&8191]
      const chop=.49+.26*sin(69*u+row*7.13+time)+.25*sin(183*u-1.24*time+row)
      const spread=(x-sunX)/1080+z*glimmer+chop*.09-.045
      const shine=reflection(spread,z)*(.31+chop*.91+.32*air)
      const ripple=.32+.68*(.5+.5*sin(v*5+row*.16+b*.68))
      const power=.14+.33*p+.19*foam+.15*ripple
      const id=shine>.55?7+floor(17*chop):chop>.54?29+(row%3):3+floor(chop*11)
      const col=shine>.76?9:shine>.44?7:shine>.25?5:shine>.15?3:foam*ripple>.47?14:foam>.28?15:17
      const alpha=light*wash(x)*clip(.21*power+shine+.64*foam*ripple*(p*.6+.4))
      if(owner&&tide(b,owner.u,6-owner.j).join<1){
        owner.cell={x,y,w:pitch*1.27,h,col,id,alpha}
      }else letter(x,y,pitch*1.27,h,col,id,alpha)
      if(row%6===2)mark(x,y-4,pitch,row%12===2?ice:6,'~',light*wash(x)*(.1+.41*foam))
    }
  }
  ctx.restore()
}
function sun(b,bass,air,pose) {
  const {turn,quiet,angle}=home(b)
  const {ring}=afterglow(b)
  const light=ease(32.3,36.8,b)
  const level=horizon(b)
  const x=540+(1-turn)*133*sin((b-39)*.284)
  const y=mix(sunset(b),mid,turn)+105*ease(37.35,33,b)
  const {zoom,spin}=pose
  const r=mix(128+99*ease(31,42,b)+8*bass,side*151/640,turn)*zoom
  ctx.save()
  ctx.globalAlpha=1
  const halo=light*(1-quiet)
  for(let j=0;j<4;j++){
    const radius=r+12+j*16
    const a=b*.23*(j%2===0?1:-1)+j*1.62
    for(let k=0;k<184;k++){
      const u=k/184, angle=a+u*(2.93+j*.62)
      mark(x+cos(angle)*radius,y+sin(angle)*radius,7,j===0?8:4,k%5?' .:.'[k%4]:'+',halo*(1-.15*j)*(1-.6*u))
    }
    if(j<3)flare(x+cos(a)*radius,y+sin(a)*radius,16+17*air,halo*.89,.37)
  }
  ctx.save()
  ctx.translate(x,y)
  ctx.globalAlpha=light
  ctx.fillStyle='#000';ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.fill()
  ctx.rotate((b-56)*.051*(1-quiet)+spin)
  const size=r*960/(151*3.12)
  ctx.drawImage(orb.canvas,-size/2,-size/2,size,size)
  ctx.restore()
  if(b<57)sea(b,bass,air,level,x)
  // The final orbit collapses back onto the equator.
  if(b>44) {
    ctx.save();ctx.translate(x,y);ctx.rotate(angle+spin)
    const shrink=ease(44,56,b)
    const span=820*(1-shrink)+r
    const arc=(1-shrink)*103
    for(let j=0;j<=139;j++){
      const t=j/139
      mark(span*(1-2*t),arc*2*t*(1-t),7.7,j%3?6:9,'+*x:'[j%4],ring*(1-quiet))
    }
    const u=ease(50,59,b)
    flare(span*(1-2*u),arc*2*u*(1-u),42,ring*(1-quiet),-.35)
    ctx.restore()
  }
  ctx.restore()
}
function stage(b,bass,air,seconds) {
  ctx.save()
  ctx.translate(0,76);ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip()
  ctx.imageSmoothingQuality='low'
  ctx.fillStyle='#000';ctx.fillRect(0,0,W,H)
  if(b>3.8&&b<61)stars(b,air)
  if(seconds<16.66)galaxyStage(b,bass,air,seconds)
  if(seconds<3.75)orbitSpark(seconds,bass,air)
  if(b>14&&b<41)orbits(b,bass,air)
  const wrap=seconds-bands.length/60
  const drift=ease(52.5,59,b)
  const approach=ignition(wrap)
  const pose={zoom:mix(1,approach.zoom,drift),spin:approach.spin*drift}
  if(b>30&&b<61.5)sun(b,bass,air,pose)
  if(b>=16&&b<39.3)title(b,bass,air,seconds)
  if(b>52.5) {
    ctx.save()
    ctx.globalAlpha=home(b).quiet
    ctx.translate(540,mid);openingSleeve(pose.zoom,pose.spin)
    ctx.restore()
    orbitSpark(wrap,bass,air)
  }
  ctx.restore()
}
