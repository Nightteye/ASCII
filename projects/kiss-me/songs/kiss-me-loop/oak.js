// Hand inked cedar, oak and rope. Long strokes follow the grain of each board.
const ebony='#110f19',amber='#f4b265',edge='#925334'
function plank(x,y,x2,y2,w,col,light,seed){
  const len=hypot(x2-x,y2-y)
  local(x,y,1,Math.atan2(y2-y,x2-x),()=>{
    const h=w*.5
    fill(0,-h,len,w,grad(0,-h,0,h,light,col,col,'#241621'))
    line(0,-h,len,-h,light,3)
    for(let i=0;i<8;i++){
      const v=R(seed+i*13)*w-h,u=R(seed+i*39)*len
      line(u,v,min(len,u+R(i+seed)*len*.42),v+1,i%2?'#120e1a8f':'#ffd88445',2)
    }
    if(w>=20)for(let n of [10,len-10])oval(n,0,2.5,3,ebony)
  })
}
function limbs(){
  path('M-52 1264 Q150 1156 177 954 C208 771 170 651 128 484 Q107 406 -136 278 L-99 213 Q85 282 150 328 Q112 179 54 91 L134 55 Q208 179 243 241 L254 18 315 12 Q301 146 334 216 Q437 136 488 32 L563 50 Q528 153 437 238 L357 540 C240 765 313 1021 435 1146 L590 1240Z',grad(75,0,349,0,'#27202a','#614034','#48282a','#251925','#0f111d','#453032'))
  path('M261 373 C412 276 477 161 680 173 Q783 178 936 105 L1130 -29 1175 0 Q1083 96 1021 129 L1204 148 Q1088 167 955 167 C790 250 644 197 541 299 Q437 350 286 519Z',grad(0,113,0,315,'#563931','#674036','#301c25','#0d0e18'))
  path('M540 280 Q642 205 729 202 T970 139 M595 211 Q687 184 750 193 M753 177 Q866 155 972 97',null,'#986143',6)
  path('M552 220 Q687 192 574 47 L628 47 Q663 123 687 142 L775 35 812 51 669 202Z','#30202a')
  for(let j=0;j<100;j++){
    const u=R(j+301),x=182+u*115,y=653+R(j+670)*517
    const p=(y-699)/480,dir=(u-.4)*1.9
    const a=x+dir*138*p*p+7*sin(u*23+y*.013)
    const v=R(j)*126+22
    g.beginPath();g.moveTo(a,y);g.quadraticCurveTo(a-8+dir*22*p,y+.54*v,a+dir*47*p,y+v)
    style(null,['#8f5437','#d6884d','#130e19','#321c20','#090c12'][j%5],3+R(j+90)*5)
  }
  for(let i=0;i<5;i++)oval(222,897,4+5*i,14+12*i,null,i%2?edge:'#281b23',4,-.1)
  path('M280 771 Q361 699 447 531 L387 491 Q331 598 241 622Z','#392224')
}
function leaves(x,y,r,key,bright){
  for(let j=0;j<12;j++){
    const a=R(key+j)*tau,d=R(key+j+273)*r
    const X=x+cos(a)*d,Y=y+sin(a)*d*.67
    const w=(.28+.36*R(key+113+j))*r
    oval(X,Y,w,.68*w,grad(X,Y-.71*w,X,Y+.62*w,'#194338','#102b2b','#061421'))
    for(let n=0;n<68;n++){
      const p=key+n*19+j*67,b=R(p)*tau,h=sqrt(R(p+103))*1.25
      const px=X+w*h*cos(b),py=Y+w*h*sin(b)*.68
      const k=R(p+273)
      const v=(Y-py)/w*.36+k*.47+.28*bright
      const c=v>.82?'#b7c879':v>.66?'#689758':v>.53?'#408566':v>.32?'#1d5b49':v>.1?'#103737':'#091c27'
      oval(px,py,2.5+3*k,6+8*k,c,null,1,b+k*1.3)
    }
  }
}
function canopy(){
  for(let i=0;i<22;i++){
    const x=-70+53*i
    leaves(x,50+52*sin(i*1.25)+32*cos(.61*i),76+52*R(105+i),702*i,i%2)
  }
  for(const [x,y,r] of [[36,196,138],[1107,169,133],[1118,297,90],[609,132,71],[961,133,66],[769,109,55],[374,105,65],[134,212,69]])leaves(x,y,r,x,1)
}
function glass(x,y,w,h,slope){
  g.save();g.translate(x,y);g.transform(1,slope,0,1,0,0)
  fill(-10,-8,w+20,h+19,'#170e19')
  fill(0,0,w,h,grad(0,0,w*.2,h,'#e97829','#ffbe45','#fff4ac','#ffaf3a'))
  for(let i=0;i<23;i++)fill(R(i)*w,R(i+32)*h,3,7,'#fff9d67c')
  for(const X of [0,w/2,w])line(X,-4,X,h+7,'#412122',6)
  for(const Y of [0,h*.43,h])line(-4,Y,w+3,Y,'#532421',6)
  plank(-14,h+10,w+14,h+10,14,'#8b3f23','#ffcb77',7)
  g.restore()
}
function roof(){
  const roof='M210 198 L466 156 659 345 383 407Z'
  path(roof,'#15141e','#382737',8)
  g.save();g.clip(new Path2D(roof))
  for(let row=0;row<10;row++){
    const y=177+row*24
    for(let k=0;k<11;k++){
      const i=13*row+k,x=180+row*20+k*32+(row%2)*16
      const Y=y-(x-200-row*20)*.178+R(i)*5
      if((row===6||row===5)&&(k===5||k===6))continue
      const c=['#244454','#263545','#495f61','#323043','#293b40','#365264'][i%6]
      path('M'+x+' '+Y+' l30 -6 21 23 -31 7Z',c,'#101421',3)
      line(x+21,Y+22,x+48,Y+17,i%3?'#759494':'#884b35',3)
      if(R(i+3)>.77)oval(x+26,Y+12,13,5,'#527e45',null,1,-.17)
    }
  }
  g.restore()
  plank(200,200,469,154,16,'#42272a','#d7b074',42)
  plank(381,408,667,344,18,'#3b2224','#bd8451',13)
  plank(215,188,395,414,23,'#773b22','#e9a45d',17)
  plank(42,406,218,186,25,'#86432c','#e4994a',19)
  path('M79 411 L214 224 352 404',null,'#f6b763',5)
}
function cabin(){
  // Two walls converge at the exposed corner post.
  path('M78 365 L216 201 361 397 607 339 609 575 362 631 79 565Z',ebony)
  for(let i=0;i<17;i++){
    const w=min(142,11+i*21)
    const y=222+i*24
    plank(218-w,y,218+w,y+.18*w,23,['#733921','#8c4429','#683525'][i%3],i%4?'#ac5a34':'#d9783d',i)
    if(i<10)plank(365,401+23*i,604,348+23*i,23,i%3?'#542c26':'#3e2526','#925432',i+10)
  }
  for(const [x,y,v] of [[80,369,575],[360,385,628],[607,351,578]])plank(x,y,x,v,16,'#3e2323','#c17d49',x)
  path('M112 575 L116 408 208 422 209 593Z','#1b111c',amber,5)
  path('M117 570 L120 415 179 424 177 575Z','#472328')
  path('M180 424 L203 427 204 592 181 578Z',grad(0,420,0,586,'#5f2c27','#c65a27','#ffbc4f'))
  oval(162,516,6,6,honey)
  glass(246,443,73,85,.15);glass(427,426,109,99,-.21)
  plank(552,392,557,482,26,'#4a302a','#8d6448',67)
  plank(557,487,568,531,22,'#623829','#845637',68)
  for(let i=0;i<6;i++)line(552,406+12*i,566,403+12*i,'#261c26',4)
  oval(216,335,38,40,'#1d1520',rim,8)
  oval(216,335,28,29,'#ffae4f')
  line(216,303,216,367,bark,7);line(186,335,246,335,bark,6)
  roof()
  for(const [x,y,X,Y] of [[72,608,223,798],[587,602,286,854],[637,575,437,626],[391,659,249,788]]){
    plank(x,y,X,Y,24,'#482727','#895336',x)
  }
  path('M29 568 L352 625 640 555 682 574 371 668 16 593Z','#5c3125')
  for(let j=0;j<13;j++){
    const x=21+j*27,y=577+j*5
    line(x,y,x+14,y-17,'#d17b3c',6)
  }
  plank(18,596,376,667,27,'#542c20','#c2773e',29)
  plank(366,667,684,582,28,'#472325','#c37a3f',44)
  // Missing railing slats and one hanging board.
  for(const u of [.05,.24,.54,.69,.86,1]){
    const x=373+u*286,y=648-79*u
    plank(x,y,x+(u===.24?18:-3),y-89,13,'#834528','#d79955',floor(x))
  }
  plank(365,570,456,548,14,'#803d27','#edab53',8)
  plank(508,531,676,489,15,'#633222','#efa34e',9)
  plank(519,534,484,590,13,'#482524','#ab633b',70)
  for(const x of [41,201,271,348]){
    const y=564+x*.2
    plank(x,y,x-4,y-71,14,'#592b1f','#f9a44c',x)
  }
  plank(186,535,354,563,14,'#884424','#ffb859',18)
  glow(490,467,142,'#ff922c4a');glow(194,532,141,'#ff932d37')
  for(let i=0;i<2;i++){
    const x=63+98*i
    path('M'+x+' 585 q-14 159 -8 235 t-25 317',null,'#ae7347',10)
  }
  for(let i=0;i<11;i++){
    const dx=-(i*.96+.195*i*i),y=619+i*46
    plank(51+dx,y,(i===5?104:171)+dx,y+8+(i===5?29:R(i+19)*9),14,'#85432b','#d1925b',i)
    oval(62+dx,y+4,7,9,'#fbbc71')
    if(i!==5)oval(158+dx,y+11,7,9,'#eaa467')
  }
}
const bark='#402431',rim='#b78354'
function etching(){
  const old=g;g=surface(1550,1590);g.translate(235,205)
  g.lineJoin=g.lineCap='round'
  limbs();canopy();cabin()
  // Bind the suspension rope around the branch.
  for(let i=0;i<4;i++)line(771+12*i,158-i*4,787+11*i,213-i*2,'#c6935e',8)
  const result=g.canvas;g=old
  return result
}
const oak=etching()
function tire(t){
  local(807,204,1,swing(t),()=>{
    line(0,-5,0,439,'#815435',12)
    for(let i=0;i<31;i++)line(-4,14*i,5,14*i+7,'#f3cf8e',5)
    for(let i=0;i<4;i++)line(-14,6+i*9,16,6+i*9,honey,6)
    local(0,541,1,-swing(t)*.26,()=>{
      const w=85+7*sin(1.57*t),r=109
      // Layer the far wall, tread and near wall of the rubber.
      for(let j=0;j<6;j++){
        oval(17-j*6,0,w,r,null,j===0?'#678598':'#222536',51)
      }
      for(let j=-12;j<=12;j++){
        const a=j*PI/25,x=(w+19)*cos(a),y=128*sin(a)
        line(x-10,y,x+15,y+3,'#65717c',4)
      }
      oval(-14,0,w,r,null,grad(-76,-135,28,129,'#657e8b','#272e38','#101421','#202333','#12121e'),49)
      oval(-14,0,w-15,r-15,null,'#4b545d',4)
      oval(-14,0,w+21,r+21,null,'#647582',4)
      path('M-117 -9 Q-114 -105 -40 -125',null,'#a89172',6)
      for(let j=0;j<3;j++)line(-13+j*9,-135,-18+j*8,-83,'#d59d65',7)
      for(let j=0;j<4;j++)line(-19,-156+j*9,13,-155+j*9,honey,6)
    })
  })
}
function flower(x,y,s,a,c){
  if(s<.001)return
  local(x,y,s,a,()=>{
    for(let i=0;i<10;i++){
      const p=i*PI/5,r=14+2*sin(4*i)
      oval(r*cos(p),r*sin(p),14,5.6,c,null,1,p)
    }
    oval(0,0,10,10,'#a94319','#ffc14b',4)
    oval(-3,-3,5,5,'#ffeb8b')
  })
}
function hat(t){
  local(550,1114,1.05,-.215,()=>{
    // Ribbons behind the uneven brim.
    local(83,5,1,.08*sin(t*3),()=>{
      path('M0 -12 C34 81 129 70 155 142 L119 125 107 156 Q97 93 6 65Z','#bb3543')
      path('M0 -10 C-19 77 79 85 48 206 L32 164 3 183 C24 123 -55 91 -27 0Z','#922039')
      path('M-10 10 C18 98 112 56 148 137 M-19 18 C-28 98 54 124 22 170',null,'#f26858',6)
    })
    oval(4,14,198,54,'#7a3922','#c48039',8)
    oval(0,0,199,56,grad(-112,-40,122,46,'#bd7935','#f2b758','#fdde8a','#b26b30'),'#ffdf93',7)
    for(let j=0;j<8;j++)oval(0,0,184-10*j,52-4*j,null,'#84451895',2.4)
    path('M-116 0 L-95 -113 Q-83 -152 -4 -146 Q84 -150 98 -112 L114 1 Q0 49 -116 0',grad(-110,-45,100,-49,'#9d5422','#df8736','#ffdc88','#f5b850','#86441f'),'#ffca69',6)
    for(let j=0;j<18;j++){
      const y=-12-6*j,w=110-j*.92
      path('M-'+w+' '+y+' q'+w+' 39 '+2*w+' 0',null,j%2?'#692b1b6a':'#fbe3ab9e',2.7)
    }
    oval(0,-122,89,22,'#efae53','#ffe6a0',5)
    oval(-6,-123,62,12,'#c17c37','#e59d43',5)
    path('M-111 -53 Q0 -14 107 -53 L115 -9 Q10 42 -116 -7Z',grad(-120,-16,118,-30,'#752033','#de3846','#ff8766','#a42735'))
    path('M-113 -51 Q0 -11 108 -49 M-113 -7 Q0 39 111 -8',null,'#ffab68',3)
    for(let j=0;j<13;j++){
      const x=94*sin(j*1.94),y=-38+sin(4*j)*19
      oval(x,y,20,7,j%2?'#2c754d':'#5f893b',null,1,j*1.42)
    }
    for(let j=0;j<3;j++){
      const v=blossom(t,j),x=[-60,60,0][j],y=[-34,-36,-50][j]
      const c=['#ffede6','#ff9db3','#fff5c9'][j]
      flower(x,y,v*(j===2?1.34:1.09),.42*j+.49*v,c)
      flower(x+(j===1?32:-29),y+24,v*.56,.84,c)
    }
  })
}
function camera(t,m){
  const {enter}=m,[x,y]=m.point(702,451)
  const tire=ease(5.69,8.32,t),hat=.73*ease(9.08,10.79,t)+.27*ease(10.91,13.58,t)
  const close=ease(13.9,15.9,t)
  const scale=1.133+.023*sin(t*.74)+.369*tire+.241*hat-.71*close
  const size=mix(.209,scale,enter)
  const cx=481+240*tire-161*hat-20*close,cy=417+115*tire+540*hat-422*close
  const X=mix(x,540+(540-cx)*size,enter),Y=mix(y,577+(581-cy)*size,enter)
  return {X,Y,size}
}
function foreground(t){
  for(let k=0;k<2;k++){
    plank(-110,1059+k*156,1270,1178+k*156,38,'#49212a','#b77949',k)
  }
  for(let x of [-24,551,954]){
    const y=x===551?1035:995+.08*x
    plank(x,y,x-17,1430,55,'#5c3028','#a86e48',x+30)
    oval(x,y,28,8,'#b58057')
  }
  for(let i=0;i<135;i++){
    const x=100+R(19*i)*945
    const h=52+R(i*23)*161,y=1169+75*sin(x*.015)
    const u=x-28*sin(x*.2)-h*.32*breeze(t,x)
    g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x*.55+u*.45,y-.79*h,u,y-h)
    style(null,i%2?'#357449':'#1b443d',4)
    if(i%7===0)flower(u,y-h,.44,i,i%3?'#ffb5a1':'#ffda86')
    else oval(u,y-h,4,15,i%5?'#629552':'#b8c95e',null,1,-.24)
  }
  hat(t)
  for(let i=0;i<612;i++){
    const x=R(i)*1470-180,y=1095+R(i+81)*291+63*sin(x*.013)
    const h=15+R(i+282)*133
    const d=h*(breeze(t,x)+.62*sin(i*7))
    if(abs(x-550)<230&&y-h<1200)continue
    g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x,y-h*.74,x+d,y-h)
    style(null,['#0b2c2b','#245c42','#5d924c','#183b38'][i%4],6)
    if(i%19===0)flower(x+d,y-h,.3+R(i+37)*.39,i,i%3?'#fff3c5':'#ffad7b')
  }
}
function treeScene(t,m){
  const {X,Y,size}=camera(t,m),e=m.enter
  local(X,Y,size,m.angle*(1-e),()=>{
    g.translate(-540,-581)
    fade(ease(.2,.98,e),()=>{
      glow(840,550,668,'#0d5255c5')
      glow(855,766,548,'#257477ab')
      for(let i=0;i<23;i++){
        const x=i*70-170,top=783+173*sin(i*.76)+R(i)*102
        oval(x,top+203,156,239,'#05192188')
        oval(x,top+303,192,225,'#07151c')
      }
    })
    g.drawImage(oak,-235,-205)
    fade(ease(.4,.97,e),()=>{
      // Sunlight catches the inner edge of the tread.
      glow(807-542*sin(swing(t)),752,188,'#487c816b')
    })
    for(let i=0;i<8;i++){
      const x=617+i*72,y=358+95*sin((x-621)*.006)-.31*(x-617)
      if(i<7)line(x,y,x+72,358+95*sin((x+72-621)*.006)-.31*(x+72-617),'#292126',4)
      line(x,y,x,y+13,'#72512f',4)
      glow(x,y+17,53+7*sin(t+i),'#ff93217b')
      oval(x,y+17,6,10,'#fff3ac')
    }
    tire(t)
    fade(ease(.21,.84,e),()=>foreground(t))
    for(let j=0;j<24;j++){
      const x=R(j)*1180,y=R(j+55)*120+53
      for(let k=0;k<8;k++){
        const X=x+14*sin(k*.51+j)+k*1.12*sin(t*1.83+j)
        oval(X,y+k*13,6,15,k%3?'#407744':'#73a34c',null,0,k%2?.8:-.8)
      }
    }
  })
}
