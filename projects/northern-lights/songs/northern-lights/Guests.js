// Fixed in landscape coordinates. Winter.js grows the bough to this point.
const snowTip={x:207,y:865}
// A small window of moving, hand-set type. The same premultiplied glyphs
// are used in the GPU preview and in the full resolution video.
function createGuests(atlas,ridge){
 const {floor,round,sin,cos,max,min,exp}=Math
 const size=320,ink=new Uint8ClampedArray(size*size*4)
 const smooth=(a,b,t)=>{const s=max(0,min(1,(t-a)/(b-a)));return s*s*(3-2*s)}
 const beat=(a,b,c,d,t)=>smooth(a,b,t)*(1-smooth(c,d,t))
 let left,top,clip
 const foxScale=.68*.8,shipScale=.76*.8
 // Each key names a fur tone and a type in the original alphabet.
 // Ramps 4 and 5 are shared with the snow-covered spruce.
 const palette={
  k:[12,18,28,198], d:[72,40,39,194], b:[156,62,35,197],
  r:[172,80,48,198], o:[212,113,59,199], a:[216,140,85,195],
  h:[227,163,112,190], w:[226,222,202,199], c:[174,183,176,194],
  u:[251,252,248,199], j:[252,138,124,196],
  q:[10,12,19,199], v:[61,47,56,196], y:[255,188,114,197],
  f:[209,231,245,195], g:[136,192,217,189],
  n:[13,17,24,199], x:[255,246,230,242],
  t:[55,97,123,188], m:[102,168,186,192], s:[173,227,237,195],
  i:[210,251,249,196], l:[117,255,217,243], p:[255,185,110,243],
  '/':[203,234,235,244], '>':[203,234,235,254], '-':[174,230,244,252],
  '+':[200,238,255,242], '*':[228,247,255,243], '.':[210,233,255,240]
 }
 // Sample a translated character at fractional positions. Shade its
 // footprint separately to keep stars from showing through the face.
 function type(X,Y,key,alpha=1,shade=.92,variant=0,worldScale=0){
  const [R,G,B,g]=palette[key]
  // Only the fox scales about the ridge. The branch and its snow stay
  // in world coordinates even when the size of the fox changes.
  const fur=clip&&!worldScale
  const scale=worldScale||(fur?foxScale:shipScale)
  const xx=(fur?222+(X-222)*scale:X)-left-3.5*scale
  const yy=(fur?1078+(Y-1078)*scale:Y)-top-5.5*scale
  for(let y=floor(yy);y<=yy+12*scale;y++){
   if(y<0||y>=size)continue
   const sy=(y-yy)/scale,j=Math.ceil(sy),fy=j-sy
   if(j<0||j>12)continue
   for(let x=floor(xx);x<=xx+8*scale;x++){
    if(x<0||x>=size)continue
    const sx=(x-xx)/scale,i=Math.ceil(sx),fx=i-sx
    if(i<0||i>8)continue
    const vis=clip?1-smooth(clip[x]-4,clip[x]+3,y+top):1
    if(!vis)continue
    const u=4*(2048*j+8*g+i)+variant
    const a=j<12?((i<8?atlas[u]*(1-fx):0)+(i?atlas[u-4]*fx:0)):0
    const b=j?((i<8?atlas[u-8192]*(1-fx):0)+(i?atlas[u-8196]*fx:0)):0
    const glyph=(a*(1-fy)+b*fy)/255
    const block=(i===0?1-fx:i===8?fx:1)*(j===0?1-fy:j===12?fy:1)
    const gain=vis*alpha,mask=gain*max(glyph,shade*block)
    if(mask===0)continue
    const k=4*(size*y+x),v=glyph*gain
    ink[k]=ink[k]*(1-mask)+R*v
    ink[k+1]=ink[k+1]*(1-mask)+G*v
    ink[k+2]=ink[k+2]*(1-mask)+B*v
    ink[k+3]=ink[k+3]*(1-mask)+255*mask
   }
  }
 }
 // Fox kit. The rows run from the centre of the face to the cheek.
 // A high forehead and low, wide-set eyes leave room for the muzzle.
 const face=[
  'aaaooor',
  'aoaooooor',
  'aooooooooor',
  'ooooyyaoooor',
  'oooaaaaooooor',
  'aooaaaaooooow',
  'aooaaaooowwww',
  'ywwwawwajjjww',
  'nwwwwwwwwwww',
  'wwwwwwwwwwc',
  'wwwwwwwwwc',
  'wwwwwwcc',
  'ccccc'
 ]
 const ears=['br','roo','raoob','rojjar','rojwwao','rojwwaar','oorwaaro','oroooo']
 const chest=['bboooor','cwwrroorr','wwwcbroor','wwwccbroorb','wwccwbroorbb','wcwcwcbrrrbb','cwwcccbrrrbb','wcwcccbrrrb','cccccbrrrbb','ccccbrrrb','cccbrrrb']
 const edge=ridge.slice(72,72+size)
 function fox(t){
  left=72;top=810
  clip=edge
  const rise=.48*smooth(3.83,4.53,t)+.52*smooth(4.39,5.04,t)
  const retreat=smooth(6.52,7.36,t)
  const flinch=beat(6.07,6.24,6.29,6.65,t)
  const look=beat(4.72,5.26,5.86,6.22,t)
  const tilt=-.086+.28*look-.12*flinch+.1*retreat
  const turn=.25+.67*look-.63*retreat
  const X=190+34*rise-36*retreat+6*look-5*flinch
  const sniff=beat(5.46,5.63,5.66,5.88,t)
  const Y=1272-261*rise+261*retreat+19*flinch-4*look-5*sniff+1.5*sin(5*t)
  const blink=max(beat(4.93,4.99,5.02,5.11,t),beat(6.035,6.095,6.36,6.49,t))
  function pair(rows,baseY,kind){
   for(let j=0;j<rows.length;j++)for(const side of [-1,1]){
    for(let i=side===1&&kind!=='ear'?1:0;i<rows[j].length;i++){
     let x=side*i*7.7,y=(j+baseY)*10.25
     let key=rows[j][i]
     if(kind==='ear'){
      x=side*(76-i*7.6+2.07*j)
      const lean=max(0,1-j/8)*(17*flinch+16*beat(5.30,5.43,5.46,5.71,t)*(side===-1))
      x+=side*lean
      y+=lean*.92+side*3
     }
     if(kind==='chest'){
      type(X+x-6-7*look-y*.16,Y+y,key,.82-.23*(i/11),.98,(j+i)%4)
      continue
     }
     const sx=x+turn*(kind==='ear'?0:4+8*smooth(0,4,j-5))
     const px=X+sx*cos(tilt)-y*sin(tilt),py=Y+y*cos(tilt)+sx*sin(tilt)
     if(key==='o'&&side<0&&(i+2*j)%3===1)key='r'
     if(key==='r'&&side<0&&i>6)key='b'
     if(key==='w'&&side<0&&i>=8)key='c'
     type(px,py,key,1,.98,(i*13+j*31+(side===1?1:0))%4)
    }
   }
  }
  pair(chest,3,'chest')
  pair(ears,-9.6,'ear')
  pair(face,-5,'face')
  function feature(x,y,key,alpha=1,shade=1){
   type(X+x*cos(tilt)-y*sin(tilt),Y+x*sin(tilt)+y*cos(tilt),key,alpha,shade)
  }
  for(const side of [-1,1]){
   const ex=side*40+5*turn,ey=7
   // Round dark eyes. The small reflection stays on the sky side.
   for(const [row,span] of [[-1,1],[0,1.5],[1,1]]){
    for(let col=-span;col<=span;col++){
     feature(ex+col*7,ey+row*8*(1-blink),row===1?'v':'q',1-blink)
    }
   }
   feature(ex-4,ey-5,'u',1-blink,0)
   feature(ex-2,ey-4,'x',1-blink,0)
   feature(ex+5,ey+5,'x',.47*(1-blink),0)
   for(let i=-2;i<=2;i++)feature(ex+6*i,ey-2+1.6*i*i,'q',blink)
   // Short, rounded muzzle with a tiny upturn on either side.
   feature(10*turn+side*4,29,'n')
   for(let i=0;i<=4;i++)feature(10*turn+side*i*5,38+5.4*sin(i*.91),'n',1,.72)
  }
  const cx=222+(X+55*sin(tilt)-222)*foxScale
  const cy=1078+(Y-56*cos(tilt)-1078)*foxScale
  const hit=(t>20.80?t-25:t)-6.035
  if(hit<1.13){
   // Snow gathers over the loop seam. These very same letters shift
   // along the needles, roll around the tip, then separate in flight.
   const load=smooth(-10.18,-3.1,hit)
   const slide=min(1,max(0,(hit+.97)/.42))
   const slip=slide*slide*(2.35-1.35*slide)
   const u=min(1,max(0,1+hit/.55))
   const settle=smooth(0,.065,hit)
   const collapse=smooth(.025,.20,hit)
   const lipX=snowTip.x+6,lipY=snowTip.y-2
   const contactX=222+5*foxScale,contactY=1078-125*foxScale
   const ox=lipX-21*(1-slip)+(contactX-lipX)*(1.5*u-.5*u*u)
   const oy=lipY-11*(1-slip)+(contactY-lipY)*u*u
   const mx=ox+(cx-ox)*settle, my=oy+(cy-oy)*settle
   const cap=['  *ff  ',' *ffgf*','ffgffg*',' gg*g  ']
   for(let j=0;j<cap.length;j++)for(let i=0;i<cap[j].length;i++){
    const glyph=cap[j][i]
    if(glyph===' ')continue
    const dx=(i-3)*(5.5-.94*u+.54*collapse)+1.5*sin(j*5+i)-collapse*3
    const dy=(j-1.6)*(5.5-3*collapse)+1.3*cos(i*2.6)+dx*(.24*(1-u)+tilt*settle)
    const loose=1-smooth(.03+.07*sin(4*i+j),.20,hit)
    const keep=(j<2?.70:.35)*(1-smooth(.34+.08*sin(i+j),.75,hit))
    const weight=smooth(.10*(3-j),.76+.05*(3-j),load)
    type(mx+dx,my+dy,glyph,weight*max(loose,keep),.84,(i+j)%4,.83-.20*collapse)
   }
   // Loose grains fall away while the main body is still on the branch.
   for(let i=0;i<18;i++){
    const age=hit+.79-.017*i
    if(age<=0||age>.59)continue
    const x=snowTip.x+sin(9*i)*8+age*(18+19*sin(i*1.41))
    const y=snowTip.y+5+age*age*(262+88*cos(4*i))
    type(x,y,i%5?'.':'+',.77*beat(0,.08,.35,.59,age),0,0,.8)
   }
   // Powder dragged down in the wake and small fragments at impact.
   for(let i=0;i<118;i++){
    const trail=i<39
    const a=hit-.04-.052*sin(i*8.89)
    if(!trail&&a<0)continue
    const side=i%2?1:-1
    const speed=54+105*(.5+.5*sin(i*21.3))
    const drift=sin(17.3*i)
    const x=trail?ox+drift*15:contactX+side*(5+5*drift+.68*speed*a)
    const y=trail?oy+7*cos(i*3)-25*(.5+.5*drift)*u:
      contactY+4*drift+a*((303+62*drift)*a-47-53*cos(i*7.3))
    const level=trail?beat(-.63,-.38,-.035,.096,hit):
     beat(0,.042,.24+.075*drift,.49+.08*drift,a)
    if(level>0)type(x,y,i%7===0?'*':i%3===1?'+':'.',.87*level,0,0,.68)
   }
  }
  clip=null
 }
 // A shallow saucer banking into a brief hover. Lights travel around
 // the lip as the far half of the rim moves behind the dome.
 const ship=[
  '        ----        ',
  '      /ismmtt>      ',
  '     /smmttttt>     ',
  '   -mssttttttttm-   ',
  ' /ssmmmmmmmmmttttt> ',
  'immtttttttttttttttms',
  '  >mttttttttttttm/  ',
  '     --mssssm--     '
 ]
 function visitor(t){
  const approach=1-smooth(0,1,(19.65-t)/1.55)
  const escape=max(0,(t-19.98)/.82)
  const dash=escape*escape*escape
  const X=1184-394*approach-35*(t-18)-875*dash
  const Y=94+67*approach+5*sin(4*t)-139*dash-11*smooth(19.78,20.23,t)
  const tilt=-.15*(1-approach)+.026*sin(4*t)+.2*smooth(19.85,20.45,t)
  left=floor(X)-160;top=floor(Y)-160
  function put(x,y,key,alpha,shade,variant){
   const xx=X+shipScale*(x*cos(tilt)-y*sin(tilt)),yy=Y+shipScale*(x*sin(tilt)+y*cos(tilt))
   type(xx,yy,key,alpha*.8,shade,variant)
  }
  for(let j=0;j<ship.length;j++)for(let i=0;i<20;i++){
   const k=ship[j][i]
   if(k!==' ')put((i-9.5)*7.8,(j-3.85)*9.35,k,.93,.99,(j+i)%4)
  }
  for(let i=0;i<12;i++){
   const a=t*1.45+i*Math.PI/6
   if(cos(a)>0){
    const level=smooth(0,.26,cos(a))*(.55+.23*cos(a))
    put(69*sin(a),10+6*cos(a),i%3?'l':'p',level,.58,0)
    put(69*sin(a)+1,9+6*cos(a),i%3?'l':'p',level*.68,0,0)
   }
  }
 }
 function draw(t,frame){
  t=(t%25+25)%25
  if(t>7.36&&t<18.1)return null
  ink.fill(0)
  if(t<8||t>20.80)fox(t)
  else visitor(t)
  if(frame)for(let j=max(0,-top);j<min(size,1296-top);j++){
   for(let i=max(0,-left);i<min(size,1080-left);i++){
    const k=(j*size+i)*4
    if(!ink[k+3])continue
    const f=4*((j+top)*1080+i+left),keep=1-ink[k+3]/255
    for(let ch=0;ch<3;ch++)frame[f+ch]=frame[f+ch]*keep+ink[k+ch]
   }
  }
  return {x:left,y:top}
 }
 return {draw,size,ink}
}
