const ink='#100e18',honey='#ffd488',ivory='#fff3ca'
const route=sample('M174 762 Q254 589 338 675 C430 767 522 691 460 622 C341 511 476 448 559 539 C627 622 709 601 718 523',601)
const stream=sample('M382 222 Q291 315 361 388 T315 562 Q180 605 260 688 T167 910',241)
function compass(x,y){
  local(x,y,1,.11,()=>{
    for(const r of [80,93])oval(0,0,r,r,null,ink,r===93?5:3)
    for(let i=0;i<32;i++)local(0,0,1,i*PI/16,()=>{
      line(0,74,0,86,ink,3)
      if(i%4)return
      const l=i%8?63:115
      path('M-15 0 L0 -'+l+' L14 0Z',ink)
      path('M0 -'+(l-17)+' L10 -5 H0Z',ivory)
    })
    oval(0,0,12,12,ink,'#d9813a',5)
  })
}
function chart(){
  const page=surface(1080,1162),old=g;g=page
  g.lineCap='round';g.lineJoin='round'
  fill(0,0,1080,1162,grad(20,230,490,1050,'#9e673c','#ffdf9b','#d2a363','#f0cc8a','#976340'))
  for(let j=0;j<42;j++){
    g.beginPath()
    for(let i=0;i<117;i++){
      const x=i*10,y=155+j*20+23*sin(j*.37+x*.012)+11*sin(x*.026+j*.19)+46*cos(x*.006+j*.21)
      g.lineTo(x,y)
    }
    style(null,'#6b3c237c',3)
  }
  for(let i=0;i<5000;i++){
    const x=rand()*1080,y=rand()*1162
    fill(x,y,rand()*9,rand()*5,i%2?'#58371837':'#fff7ce33')
  }
  for(let j=0;j<3;j++){
    g.beginPath()
    for(const [x,y] of stream)g.lineTo(x,y)
    style(null,['#483423','#6bb2aa','#174052'][j],[48,36,16][j])
  }
  for(let i=0;i<31;i++){
    const x=370+rand()*584,y=235+rand()*124,h=32+rand()*65
    local(x,y,h/80,0,()=>{
      path('M-59 25 L-16 -29 0 -61 58 24 Q18 10 -59 25','#9e7040',ink,6)
      path('M-48 15 L-18 -22 0 -53 -14 -9 -9 2Z',ivory)
      for(let i=0;i<5;i++)line(4+i*8,-37+i*12,-9+i*8,-15+i*12,ink,3)
    })
  }
  for(let i=0;i<44;i++){
    const x=i<20?570+rand()*190:98+rand()*109,y=i<20?677+rand()*184:372+rand()*190
    local(x,y,.45+.55*rand(),0,()=>{
      path('M0 -52 L-19 -17 H-10 L-26 7 H24 L10 -17 H17Z','#143c34')
      line(0,-4,0,25,ink,6)
    })
  }
  compass(834,725)
  for(let x=116;x<960;x+=20){
    fill(x,263,12,6,ink);fill(x,892,12,6,ink)
  }
  for(let x of [141,940])line(x,270,x,885,ink,4)
  path('M146 792 l54 -54 M150 739 l52 50',null,'#92301a',14)
  g=old
  return page.canvas
}
const parchment=chart()
function mapPose(t){
  const f=unfold(t),enter=treehouse(t)
  const expand=1+3.44*enter+.78*ease(17.7,21,t)
  const angle=-.125*(1-enter)+.17*ease(16.1,19.9,t)
  const x=540-162*expand*enter,y=570+103*expand*enter+38*(1-f)
  function point(X,Y){
    const d=(X-108)/216
    const fold=(1-2*abs((d%2)-1))*(37+49*(1-f))
    const dx=(X-540)*f*expand,dy=(Y-577+fold)*expand
    return [x+dx*cos(angle)-dy*sin(angle),y+dx*sin(angle)+dy*cos(angle)]
  }
  return {f,enter,expand,angle,x,y,point}
}
function paperMap(t,m){
  const {f,expand,angle,x,y,enter}=m
  const shade=(1-ease(3.1,4.6,t)+ease(15.5,17.8,t))*ease(20.4,17.7,t)
  if(shade<=.002)return
  local(x,y,expand,angle,()=>{
    for(let j=0;j<4;j++){
      const side=j%2?-1:1,fold=side*(37+49*(1-f))
      const x0=108+216*j
      g.save()
      g.transform(f,2*fold/216,0,1,-540*f,-577-fold-x0*2*fold/216)
      g.beginPath();g.rect(x0-1,240,218,675);g.clip()
      g.drawImage(parchment,0,0)
      fill(x0-1,240,218,675,grad(x0,0,x0+216,0,...(side===1?['#ffefbb15','#3e14224b']:['#47152195','#290f1625'])))
      line(x0,243,x0,911,side===1?'#fff4c9':'#4c2a20',6)
      for(let yy of [241,912])line(x0,yy,x0+216,yy,'#ffffce',7)
      g.restore()
    }
  })
  fill(0,0,W,H,'rgba(0,0,0,'+(1-shade)+')')
  // A punched trail in the paper leaves room for the gold thread.
  fade(shade,()=>{
    for(let i=0;i<601;i+=16){
      const [x,y]=m.point(...route[i])
      oval(x,y,8*expand,8*expand,'#3b1b19')
    }
  })
}
function routeLight(t,m,a){
  const progress=follow(t),end=floor(600*clip(progress))
  const carry=trail(t).inGrass,lift=trail(t).inAir
  const visible=a*(1-ease(3.14,4.45,t)+ease(15.4,17.66,t))*(1-lift)
  if(visible<=.002)return
  for(let i=0;i<=end;i+=2){
    const u=i/600,[X,Y]=m.point(...route[i])
    const [px,py]=road(u,t)
    const x=mix(X,px,carry),y=mix(Y,py,carry)
    const burn=1-ease(0,.14,progress-u)
    if(i%16<8){
      dot(x,y,14+carry*3,i%16===4?10:1,'#',visible*(.72+burn))
      dot(x,y+6,11,2,'*',visible)
    }
    if(i%48===0)sparkleAt(x,y,15+burn*22,1,visible*(.32+burn))
  }
  const [x,y]=m.point(...route[end])
  if(t<3.7){
    halo(x,y,112,1,visible);sparkleAt(x,y,82,0,visible,.25*sin(t*4));dot(x,y,23,10,'@',visible)
    for(let j=0;j<90;j++){
      const [xx,yy]=m.point(...route[max(0,end-floor(R(j)*100))])
      dot(xx+(R(j+99)-.5)*80,yy+(R(j+231)-.5)*80,10,0,'+',visible*(1-R(j)))
    }
  }
}
