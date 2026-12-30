// The coordinates below describe bends in a single filament, from root to tip.
// The tip hesitates below the reflection, is pulled away, then finally reaches it.
function catmull(a,b,c,d,u){
 return b+.5*u*((c-a)+u*((2*a-5*b+4*c-d)+u*(3*(b-c)+d-a)))
}
function at(points,t){
 let k=clamp(t)*(points.length-1),i=floor(k),u=k-i
 return [0,1].map(j=>catmull(points[max(i-1,0)][j],points[i][j],points[min(i+1,points.length-1)][j],points[min(i+2,points.length-1)][j],u))
}
function fronds(t,cam,a){
 const enter=ease(.86,.998,a.zoom),fade=enter*ease(40.65,39.55,t)
 if(fade<.01)return
 const {d}=cam
 ctx.globalAlpha=fade
 for(let side of [1,-1]){
  for(let j=0;j<27;j++){
   const k=hash(200+j+side*87),g=hash(451+j)
   const x=side>0?0:1080
   const root=x+side*(k*244-52-d*(460+300*g))
   const base=1007+g*205+d*630
   const h=(200+hash(j+97)*396)*(1+d*1.4)*(1-.64*k)
   const tilt=side*(66*hash(167+j)-17)+18*sin(t*.87+j)+7*sin(t*1.8+g)
   if(base-h>1117||(root-x)*side< -220)continue
   for(let i=0;i<h;i+=4.2){
    const u=i/h,X=root+tilt*u*u,Y=base-i
    mark(X,Y,abs(tilt)*u>22?tilt>0?'/':'\\':'|',.4+u*.46,7,.93)
    if(j%4===1&&u>.83&&u<.974){
     mark(X,Y,'#',.82,1,1)
     mark(X-4,Y,'%',.55,4,.88)
    }
    if(j%3&&u>.21&&u<.84){
     const sign=j%2?1:-1,v=(u-.21)/.63
     const wid=sin(v*PI)
     for(let l=0;l<wid*14;l+=4.4)mark(X+sign*(v*67+l),Y,sign>0?'/':'\\',.32+l*.026+v*.21,7,.78)
    }
   }
  }
 }
 ctx.globalAlpha=1
}
function filament(t,cam,a){
 fronds(t,cam,a)
 if(t<.46||t>40.86)return
 const {reach,slip,catchUp}=thread(t),{pull,bass}=current(t)
 const blend=ease(1.5,3.57,t),show=ease(.46,1.34,t)
 const end=ease(39.33,40.86,t)
 const hold=ease(36.1,39.33,t)
 const X=cam.x,Y=cam.y+94*cam.scale
 const lastPull=ease(37.7,39.33,t)
 const tipX=lerp(lerp(175,X-55,reach)-183*slip,X-41*(1-lastPull),catchUp)
 const tipY=lerp(lerp(833,Y+103,reach)+109*slip,Y+82*(1-lastPull),catchUp)
 const wave=sin(t*.89)*42+5*pull
 const loop=ease(12.8,17.8,t)*ease(24.8,18,t)
 const bow=ease(26,31,t)*ease(37,32,t)
 const wind=ease(3.4,7.8,t)
 const span=tipX+135
 const knots=[
   [-135,820+wave*1.5],
   [-135+span*.22,888+wave],
   [-135+span*.41+loop*210,925+wave*.75-140*loop],
   [-135+span*.55+loop*105,866-wave-153*loop+bow*77],
   [-135+span*.68-loop*180,807-wave+166*loop+bow*96],
   [-135+span*.81-loop*91,tipY+62+wave*.68+69*bow],
   [tipX,tipY]
 ]
 const hair=[[141,135],[181,148],[216,149],[245,142],[266,129],[284,108],[298,81]]
 const speed=1.42+.12*sin(t*.61)
 const count=179
 for(let n=0;n<=count;n++){
  const u=n/count, q=lerp(u,1,end),b=at(hair,u*show)
  const [xx,yy]=at(knots,q)
  const loose=(1-hold*q)*(1-end)
  const gapX=lerp(-100,a.portX-4.2*a.mag,u)
  const gapY=lerp(30,a.portY+3.7*a.mag,u)-sin(u*PI)*128
  const tx=lerp(gapX,xx,wind)+loose*(8*cos(13*u-t*speed)+5*sin(21*u+t*.72))
  const ty=lerp(gapY,yy,wind)+loose*(10*sin(14*u-t*1.22)+6*pull)
  const hx=a.fx+(b[0]-a.cx0)*a.mag,hy=a.fy+(b[1]-a.cy0)*a.mag
  const x=lerp(hx,tx,blend),y=lerp(hy,ty,blend)
  const glyph='~:+x=~*%#+:=x-'[n%14]
  const crest=bell((u-((t*.41)%1.27-.12))/.092)
  const fade=show*(1-end)*(.85+.13*sin(u*7-t*1.5)+.07*pull)
  if(x< -14||x>1094||y>1122||y< -12)continue
  const h=.66+.24*u+.15*crest+.062*bass
  ctx.globalAlpha=clamp(fade*1.37)
  if(blend>.32){
   ctx.globalAlpha*=ease(.32,.62,blend)
   const echo=14+6*sin(u*12+t*2)+4*noise(n/9+t)
   if(y>cam.y){
    mark(x+sin(u*29+t)*7,y+echo,'~',.34+.13*noise(n*.2+t),1,.77)
    if(n%3===0)mark(x+8*cos(u*21-t),y+echo*1.76,'-',.23,1,.74)
   }
   mark(x,y+3,'x',.39,2,1.13)
   mark(x,y-3,':',.52,4,1.04)
  }
  ctx.globalAlpha=clamp(fade*1.37)
  mark(x,y,glyph,lerp(.28,h,blend),blend<.44?4:2,.94+.18*crest)
  if(n===count){
   // A wake forms under the moving tip. Its last crest meets the larger impact wave.
   const touch=ease(6.3,8.2,t)*ease(39.46,38.95,t)
   if(touch>0){
    for(let j=0;j<3;j++){
     const life=(t*.72+j/3)%1,r=12+life*89
     ctx.globalAlpha=touch*sin(life*PI)*.86
     for(let k=0;k<63;k++){
      const angle=k*.1
      const h=hash(k+88*j)
      if(h<.22)continue
      const X=x+cos(angle)*r-life*43,Y=y+sin(angle)*r*.244+6+2*h
      mark(X,Y,k%3?'-':'~',.38+.39*h,j===1?1:0,.79)
     }
    }
    ctx.globalAlpha=clamp(fade*1.37)
   }
   mark(x,y,'@',1,2,1.12)
   if(t>2)for(let i=1;i<=4;i++){
    for(let sign of [-1,1]){
     mark(x+i*sign*6,y,'-',.87-.15*i,2,.93)
     mark(x,y+i*sign*6,'|',.85-.15*i,2,.78)
    }
   }
  }
 }
 ctx.globalAlpha=1
}
