const {sin,cos,PI,max,min,abs,exp,pow,sqrt}=Math
const tau = 2 * PI
function awaken(t) {
  const lift = ease(.36, 1.72, t)
  const blink = pulse(t, 6.24, .125)
  const close = ease(24.36, 25.04, t)
  return lift * (1 - blink) * (1 - close)
}
function thread(t, bass) {
  const curl = sin(t * 1.42)
  const flow = .6 + .4 * curl
  const tension = .84 + .16 * bass
  return flow * tension
}
function iris(t) {
  const enter = ease(11.26, 14.19, t)
  const leave = ease(18.92, 21.06, t)
  const aperture = enter - leave
  return aperture
}
function eclipse(t) {
  const moon = ease(15.28, 16.23, t)
  const sun = ease(16.51, 17.24, t)
  const crescent = moon - sun
  return [moon, sun, crescent]
}
function refrain(t, bass) {
  const call = ease(19.02, 21.24, t)
  const breath = ease(24.4, 25.04, t)
  const echo = (call - breath) * bass
  return echo
}
function dissolve(t) {
  const hush = ease(24.87, 25.13, t)
  const returnLight = ease(25.55, 25.81, t)
  const end = ease(28.73, 29.98, t)
  return (1 - .93 * (hush - returnLight)) * (1 - end)
}
function ease(a,b,t){
 const u=min(1,max(0,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
function pulse(t,x,w){return exp(-(((t-x)/w)**2))}
const canvas=document.querySelector('canvas'),c=canvas.getContext('2d',{alpha:false})
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,2)
const gl=new T.WebGLRenderer({preserveDrawingBuffer:true})
const samples=2
gl.setSize(samples*1080,samples*1260)
let lines,shader
function atlas(){
 const a=document.createElement('canvas');a.width=512;a.height=48
 const g=a.getContext('2d');g.font='bold 38px Consolas';g.textAlign='center';g.fillStyle='white'
 Array.from('.:;!|/+x*%S80#@M').forEach((s,i)=>g.fillText(s,16+i*32,35))
 const tex=new T.CanvasTexture(a);tex.anisotropy=4;return tex
}
// Measure the distance from each sample to the nearest ink stroke.
function engraving(){
 const a=document.createElement('canvas');a.width=a.height=640
 const g=a.getContext('2d');g.drawImage(art,0,0)
 const rgba=g.getImageData(0,0,640,640).data
 const d=new Float32Array(640*640).fill(200)
 for(let i=641;i<d.length-641;i++){
  const l=rgba[4*i]
  if((l>42&&l<232)||abs(l-rgba[4*i+4])>25||abs(l-rgba[4*i+2560])>25)d[i]=0
 }
 for(const dir of [1,-1]){
  for(let j=641;j<d.length-641;j++){
   const i=dir===1?j:d.length-1-j
   d[i]=min(d[i],d[i-dir]+1,d[i-640*dir]+1,d[i-639*dir]+1.414,d[i-641*dir]+1.414)
  }
 }
 for(let j=0;j<d.length;j++)rgba[4*j+1]=min(255,d[j]*4)
 const tex=new T.DataTexture(new Uint8Array(rgba.buffer),640,640)
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipMapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true
 return tex
}
const frag=`
precision highp float;
const float ss=${samples.toFixed(1)};
uniform sampler2D ink,font;
uniform float t,bass,air,lid,flow,openEye,echo,fade,scale,roll,yaw,pupilR;
uniform vec2 origin,pan;
uniform vec3 phases;
const vec3 paper=vec3(1.,.968,.89), gold=vec3(1.,.65,.23), ruby=vec3(1.,.087,.091);
const float pi=3.14159265;
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float sat(float x){return clamp(x,0.,1.);}
float stroke(float d,float w){return 1.-smoothstep(w-.56,w+.56,abs(d));}
float grid(float u){
 float w=max(fwidth(u)*ss,.00001);
 return stroke((fract(u+.5)-.5)/w,.55)*(1.-smoothstep(.16,.42,w));
}
float letter(vec2 g,float id){
 vec2 size=vec2(16.,1.);
 vec2 dx=dFdx(g),dy=dFdy(g);
 vec2 uv=(fract(g)+vec2(floor(sat(id)*15.99),0.))/size;
 uv.y=1.-uv.y;
 return textureGrad(font,uv,dx/size,dy/size).a*(1.-smoothstep(.16,.34,ss*max(length(dx),length(dy))));
}
float hash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
// A continuous field on the sphere keeps the surface attached as it rotates.
float noise3(vec3 v){
 vec3 b=floor(v),f=fract(v);
 f=f*f*(3.-2.*f);
 vec2 s=b.xy+vec2(37.,59.)*b.z;
 vec2 u=mix(vec2(hash(s),hash(s+vec2(1.,0.))),
            vec2(hash(s+vec2(0.,1.)),hash(s+1.)),f.y);
 s+=vec2(37.,59.);
 vec2 w=mix(vec2(hash(s),hash(s+vec2(1.,0.))),
            vec2(hash(s+vec2(0.,1.)),hash(s+1.)),f.y);
 vec2 n=mix(u,w,f.z);
 return mix(n.x,n.y,f.x);
}
vec3 photosphere(vec3 p,vec2 ll,float limb){
 float dt=t-17.18;
 float spin=.34*dt;
 p.xz=rot(-spin)*p.xz;
 ll.x+=spin/pi;
 // Eddies of different sizes bend the contours and their underlying type.
 vec3 curl=sin(5.6*p.zxy+2.8*p.yzx+vec3(.47,-.36,.61)*dt);
 vec3 uv=4.8*p+curl*.76;
 float swirl=noise3(uv);
 vec3 fine=uv*2.4+1.7*swirl+.48*sin(9.*p.zxy-dt);
 float fuel=.55*swirl+.27*noise3(fine)+.13*noise3(fine*2.52)+.05*noise3(fine*6.);
 float heat=smoothstep(.19,.81,fuel);
 float bright=pow(heat,3.);
 float contour=grid(7.*fuel+.65*swirl-.22*dt);
 vec2 cells=ll*vec2(108.,72.)+.5*curl.xy;
 float type=letter(cells,.2+.71*heat+.075*limb);
 float net=max(grid(ll.x*18.),grid(ll.y*13.));
 vec3 ember=mix(vec3(.68,.042,.013),vec3(1.,.34,.04),smoothstep(.12,.65,heat));
 ember=mix(ember,vec3(1.,.91,.54),smoothstep(.57,.99,heat));
 vec3 body=ember*(.10+.19*heat+.15*bright+type*(.89+.22*heat));
 body+=mix(ruby,gold,heat)*(.075*net+contour*(.14+.2*heat));
 body+=vec3(1.,.56,.15)*limb*(.19+type*.4+bright*.75);
 return body;
}
vec3 corona(vec2 q,float r){
 float h=max(0.,r-1.);
 float dt=t-17.18;
 vec2 n=q/max(.001,r);
 float gust=noise3(vec3(4.9*n,.7*dt));
 vec2 w=rot(h*(gust*1.9-.7)+.015*sin(dt*3.) )*n;
 float wisp=noise3(vec3(29.*w,2.*h-dt*.81));
 float hairs=noise3(vec3(103.*w,7.*h-dt*1.3));
 float plume=pow(.28*gust+.38*wisp+.34*hairs,2.);
 float reach=5.3+10.*(1.-gust)-3.8*plume;
 float burst=exp(-pow(abs(t-17.17)*5.,2.));
 vec3 glow=vec3(1.,.23,.035)*exp(-h*reach)*(.16+plume*1.35+.12*bass);
 glow+=vec3(1.,.58,.16)*exp(-h*33.)*(.17+hairs*.45+wisp*.31);
 glow+=vec3(1.,.21,.06)*.091*exp(-h*3.3);
 return glow*(1.+burst*.95+.18*air);
}
vec3 sphere(vec2 v,float radius){
 vec2 q=rot(roll-.32)*v/radius;
 float r=length(q),dist=(r-1.)*radius;
 float z=sqrt(max(0.,1.-dot(q,q)));
 vec3 p=vec3(q,z);
 p.yz=rot(.28+.15*sin((t-14.)*1.4))*p.yz;
 vec2 ll=vec2(atan(p.x,p.z),asin(clamp(p.y,-.9999,.9999)))/pi;
 float moon=phases.x,sun=phases.y,crescent=phases.z;
 vec2 shadow=vec2(2.22-1.89*moon-2.61*sun,-.135+.195*sun);
 float lunar=(length(q-shadow)-.995)*radius;
 float visible=smoothstep(-1.,1.,lunar);
 float edge=stroke(dist,1.16);
 float rim=exp(-abs(dist)*.064);
 float day=smoothstep(.055,.17,sun);
 vec3 ice=vec3(.84,.9,1.);
 vec3 color=vec3(0.);
 if(r<1.02){
   float a=ll.x*pi+.68*(t-14.)+1.41,b=ll.y*pi;
   vec2 map=vec2(a,b)/pi;
   float light=sat(dot(vec3(q,z),normalize(vec3(-.75,-.4,.68))));
   float terrain=sin(6.*a+2.*sin(9.*b))+sin(10.*b+cos(4.*a))+cos(14.*a+3.*b)*.53+sin(33.*b+7.*a)*.28;
   float land=smoothstep(.03,.34,terrain);
   float lat=max(grid(map.x*12.),grid(map.y*9.));
   float glyph=letter(map*vec2(94.,62.),.18+.39*light+.37*land);
   vec3 earth=paper*(.035+lat*.46+glyph*(.25+.7*land)+.075*land)*(.45+.69*light);
   earth+=gold*.15*pow(r,5.);
   float rock=.63*noise3(p*7.)+.37*noise3(p*23.);
   vec3 silver=ice*(.105+.12*lat+.14*rock+letter(ll*vec2(116.,78.),.21+.7*rock)*(.61+.55*rock));
   silver+=ice*.5*rim;
   vec3 planet=mix(earth,silver,smoothstep(.14,.9,moon));
   if(sun>0.)planet=mix(planet,photosphere(p,ll,pow(1.-z,1.49)),day);
   color=planet*(1.-smoothstep(-.9,.9,dist))*visible;
 }
 vec3 edgeInk=mix(mix(paper,ice,moon),vec3(1.,.87,.46),day);
 color+=edgeInk*(edge+.12*rim)*visible;
 color+=ice*(.24*stroke(lunar,.77)+.13*exp(-abs(lunar)*.12))*crescent*(1.-smoothstep(-1.,1.,dist));
 color+=mix(gold,ice,moon)*.12*exp(-abs(dist)*.032)*(1.-day)*visible;
 if(sun>0.){
   float ringLight=smoothstep(.01,.16,sun);
   float ignition=exp(-pow(abs(t-16.73)*8.,2.));
   float facing=smoothstep(-.02,.18,dot(q,-shadow));
   float hot=smoothstep(-.06,.04,r-1.)*max(facing,day*.3);
   float penumbra=smoothstep(-.09,.05,lunar/radius);
   color+=corona(q,r)*smoothstep(-.012,.004,r-1.)*ringLight*(.24+.76*penumbra);
   color+=vec3(1.,.58,.18)*(rim*.58+edge*.57)*day*visible;
   color+=vec3(1.,.62,.24)*exp(-abs(dist)*.023)*hot*ringLight*.38;
   float bead=length((q-vec2(.91,.415))*vec2(.7,1.4));
   color+=vec3(1.,.86,.62)*ignition*(2.9*exp(-bead*18.)+.38*exp(-bead*4.));
 }
 return color;
}
void main(){
 vec2 pix=gl_FragCoord.xy/ss;
 pix.y=1260.-pix.y;
 vec2 s=pix-vec2(540.,581.)-pan;
 vec2 p=rot(roll)*s/scale+origin;
 vec2 eye=vec2(275.,271.);
 vec2 f=(p-vec2(321.,278.))/vec2(83.,117.);
 float face=exp(-dot(f,f));
 float hair=smoothstep(94.,185.,length(p-vec2(316.,283.)));
 p.x+=yaw*(face-.63)*32.+hair*(4.+flow*5.)*sin(p.y*.029+t*1.87);
 p.y+=3.8*hair*cos(p.x*.03+t*1.32);
 vec2 uv=p/640.;
 vec2 raw=texture2D(ink,uv).rg;
 float d=raw.g*63.75;
 float fill=raw.r;
 float theta=atan(p.y-282.,p.x-320.);
 float outer=length(p-vec2(320.,282.));
 float a=theta+t*.68;
 float wave=sin(outer*.065-4.4*t+theta*2.);
 vec2 cell=(p+vec2(0.,1.9*sin(p.x*.033+t)))/vec2(2.98,4.4);
 float id=.23+.38*fill+.15*wave+.18*cos(t*1.71+p.y*.04);
 float glyph=mix(letter(cell,id),letter(cell*3.,id),smoothstep(5.,9.,scale));
 glyph=mix(glyph,letter(cell*9.,id),smoothstep(16.,28.,scale));
 float wipe=length((p-vec2(274.,270.))/vec2(28.,15.));
 float gleam=pow(.5+.5*cos(a*3.+outer*.018),8.);
 float strokeLight=exp(-d*1.72)*(.16+.84*fill);
 float hatch=grid((d+.86*sin(a*4.+outer*.027)-t*3.)/4.5)*smoothstep(1.3,4.,d)*exp(-d*.099);
 vec3 silk=mix(paper,ruby,.88*gleam);
 vec3 color=silk*(strokeLight*.45+glyph*exp(-d*.17)*.53);
 color+=paper*(fill*(.042+.9*glyph)+strokeLight*.44);
 color+=mix(gold,ruby,.8)*hatch*(.48+echo*.66);
 color+=mix(ruby,gold,.46)*.56*gleam*exp(-d*.32);
 float ring=length(p-vec2(320.,285.));
 float crown=ring-225.-2.2*sin(t*.83);
 float arc=atan(p.x-320.,p.y-285.);
 float linework=stroke(crown*scale,.65)+stroke((crown-14.)*scale,.57);
 linework+=grid(arc*80./pi+t*.76)*step(0.,crown)*step(crown,5.+4.*pow(abs(cos(arc*8.)),20.));
 color+=gold*linework*.51*smoothstep(4.,17.,d)*(1.-smoothstep(3.,6.,scale));
 color*=smoothstep(.76,1.04,wipe);
 // The crease, lash and tear line share the same pair of corners.
 vec2 v=p-eye;
 float u=clamp((v.x+23.)/44.,0.,1.);
 float arcL=pow(max(0.,4.*u*(1.-u)),.88);
 float seam=-1.6+3.3*u;
 float lower=seam+arcL*(5.25+1.9*lid+.7*sin(u*6.28));
 float upper=seam+arcL*(5.25-15.3*lid-1.7*lid*cos(u*pi)+.7*sin(u*6.28));
 float side=max(-23.-v.x,v.x-21.);
 float border=max(max(upper-v.y,v.y-lower),side);
 float aa=max(.018,.85/scale);
 float opening=1.-smoothstep(-aa,aa,border);
 float clean=1.-smoothstep(.80,1.06,length((v-vec2(-1.,.2))/vec2(26.,13.3)));
 color*=1.-clean;
 float gaze=(1.-smoothstep(6.,9.6,t)+smoothstep(21.,22.6,t))*(1.23*sin(2.*t)+.46*cos(t*4.));
 vec2 center=vec2(-.7+gaze,-1.1);
 vec2 irisPos=v-center;
 float rho=length(irisPos);
 float irisR=10.82;
 float limb=rho/irisR;
 float angle=atan(irisPos.y,irisPos.x);
 float pupil=rho/pupilR;
 float rel=sat((rho-pupilR)/(irisR-pupilR));
 float rimShade=smoothstep(0.,5.2,v.y-upper)*smoothstep(0.,3.,lower-v.y);
 vec2 cloth=vec2(v.x,v.y+.12*v.x*v.x/5.);
 vec2 letters=cloth*vec2(.93,.61);
 float scr=mix(letter(letters,.32+rimShade*.44),letter(letters*3.,.32+rimShade*.44),smoothstep(10.,18.,scale));
 scr=mix(scr,letter(letters*6.,.32+rimShade*.44),smoothstep(32.,56.,scale));
 float enamel=(.25+.72*scr)*(.32+.68*rimShade)*(.38+.62*arcL);
 vec3 white=paper*enamel;
 // Curved fibres grow from the pupil to the outer rim.
 float twist=angle+.068*sin(5.*angle+rel*3.)+.024*sin(angle*14.-rel*6.)+.045*sin(t+angle)*rel;
 float rayA=sin(twist*67.+1.4*sin(34.*angle)+rel*4.);
 float rayB=sin(113.*twist+2.7*cos(11.*angle-rel*7.));
 float rayC=cos(181.*angle+sin(24.*angle)*3.+rel*5.);
 float fibre=pow(sat(.5+.5*rayA),6.)*.56+pow(sat(.5+.5*rayB),4.)*.33+.12*rayC;
 float collar=.38+.065*sin(angle*17.)+.028*sin(angle*31.-t);
 float corona=exp(-abs(rel-collar)*36.);
 float glint=sat(.55+.5*sin(angle-.44));
 vec3 pigment=mix(vec3(.65,.055,.031),vec3(1.,.74,.39),.18+.7*glint);
 vec3 irisColor=pigment*(.18+fibre+.22*scr+.46*corona)*(.39+.61*rimShade);
 irisColor*=smoothstep(0.,.1,rel)*(1.-smoothstep(.74,.98,rel));
 irisColor+=gold*.57*exp(-abs(pupil-1.055)*21.);
 irisColor+=paper*.39*stroke((rho-irisR+.21)*scale,.76);
 vec3 interior=mix(white,irisColor,1.-smoothstep(irisR-aa,irisR+aa,rho));
 float world=smoothstep(.03,.89,openEye);
 vec2 space=rot(-roll)*irisPos*scale;
 float radius=pupilR*scale;
 float pin=length((irisPos+vec2(3.2,3.9))*vec2(.78,1.15));
 float shine=1.-smoothstep(.65,1.03,pin);
 shine+=.75*(1.-smoothstep(.19,.45,length(irisPos+vec2(1.55,2.98))));
 float sparkle=exp(-pin*1.3);
 interior*=1.-smoothstep(.035,.94,openEye)*.97;
 interior*=smoothstep(-1.,1.,(rho-pupilR)*scale);
 interior+=paper*(shine+sparkle*.22)*(1.-world);
 color=mix(color,interior,opening);
 float lashW=(.12+.15*(1.-lid)+.46*arcL*(1.32-u))*max(1.,2.2/scale);
 float lineY=v.y-upper;
 float lash=1.-smoothstep(lashW-aa,lashW+aa,abs(lineY+lashW*.48));
 float tear=stroke((v.y-lower)*scale,.54+.071*scale);
 float crease=stroke((v.y-upper+3.55*arcL)*scale,.56+.074*scale);
 float reach=1.-smoothstep(-.28,.42,side);
 color+=paper*reach*(lash*.93+lid*arcL*(.68*tear+.32*crease))*(1.-world);
 float tail=clamp((-v.x-22.9)/6.,0.,1.);
 float wing=stroke((v.y+1.62+2.15*pow(tail,1.7))*scale,.52+.24*scale*(1.-tail))*(1.-tail);
 color+=paper*wing*lid*step(.0001,tail);
 float lashes=0.;
 for(int j=0;j<7;j++){
  float k=float(j)/7.;
  float at=.038+.32*k;
  float h=pow(4.*at*(1.-at),.88);
  float y0=-1.6+3.3*at+h*(5.25-15.3*lid-1.7*lid*cos(at*pi)+.7*sin(at*6.28))-.52;
  float x0=44.*at-23.;
  float a=clamp((x0-v.x)/(4.4-2.4*k),0.,1.);
  float yy=y0-(1.6+1.6*k)*a*a+.3*a;
  lashes+=stroke((v.y-yy)*scale,.52+scale*.09*(1.-a))*(1.-a)*step(.001,a);
 }
 color+=paper*lashes*.75*lid*(1.-world);
 if(world>0.){
   vec2 sky=(rot(roll*.33)*(s+pan*.68)+vec2(18.*t,-9.*t))/vec2(9.,12.);
   float stars=hash(floor(sky));
   float kind=hash(floor(sky)+vec2(44.,29.));
   float density=smoothstep(.966,1.,stars)*smoothstep(radius,radius+125.,length(space));
   color+=paper*letter(sky,.47*kind)*density*(.39+.14*sin(t*2.+kind*39.))*world;
   color+=sphere(space,radius)*world;
 }
 gl_FragColor=vec4(color*fade,1.);
}`

function setup(src){
 lines=src.split('\n')
 const uniforms={ink:{value:engraving()},font:{value:atlas()}}
 for(let key of ['t','bass','air','lid','flow','openEye','echo','fade','scale','roll','yaw','origin','pan','phases','pupilR'])uniforms[key]={value:0}
 shader=new T.ShaderMaterial({uniforms,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:frag})
 scene.add(new T.Mesh(new T.PlaneGeometry(2,2),shader))
 const gc=gl.getContext()
 console.log(gc.getParameter(gc.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL))
}
// Seconds, magnification, aim on the cover, bank, relief, screen offset.
// Keep the optical axis on the pupil through the whole astronomical passage.
const path=[
 [0,     5.66,298,274,-.094, .42,   0,  0],
 [1.36,  3.62,306,284,-.035,-.29,   0, -5],
 [3.12,  2.09,319,311, .025,-.64,  -6, -3],
 [4.21,  2.02,324,310, .047,-.33,  -9,  3],
 [6.22,  2.64,342,275, .076, .62,   4, 16],
 [7.32,  2.72,330,262, .03,  .76,  11, 18],
 [8.96,  3.84,303,267,-.063, .11,  15, 27],
 [10.48,  10.8,278,270,-.126,-.18,  16, 12],
 [11.52,  22.7,274.3,269.9,-.087,0, -7, -5],
 [12.4,   36.8,274.3,269.9,-.013,0,-31,-12],
 [13.53,  61.4,274.3,269.9, .087,0,-53, -1],
 [14.44,  78.6,274.3,269.9, .151,0,-36, 20],
 [15.3,   87.8,274.3,269.9, .124,0,  9, 32],
 [16.28,  80.4,274.3,269.9,-.039,0, 52,  5],
 [17.1,   68.4,274.3,269.9,-.168,0, 23,-23],
 [17.84,  71.9,274.3,269.9,-.205,0,-15,-17],
 [18.86,  86.5,274.3,269.9,-.098,0,-42, 13],
 [19.43,  76.6,274.3,269.9, .042,0,-22, 26],
 [20.41,  35.8,274.3,269.9, .141,0, 19,  4],
 [21.25,  12.6,274.3,269.9, .076,0, 33,-17],
 [22.23,  4.72,294,278,-.033,-.42, 20,-13],
 [23.32,  2.09,317,305,-.078,-.60,  5, -5],
 [24.01,  2.18,315,302,-.052,-.40, -7,  4],
 [25.41,  3.73,302,268, .043, .19,-16, 19],
 [26.43,  3.12,313,282, .056, .36, -9, 12],
 [28.67,  2.06,320,310,-.006, .05,  0,  0],
 [30,    1.954,320,313,-.021,-.02,  0,  0]
]
// Monotone cubic tangents prevent overshoot at lens reversals. Interpolate
// log magnification so a zoom covers equal fractions of the frame per second.
const keys=path.map(([time,size,...rest])=>[time,Math.log(size),...rest])
function slope(i,k){
 const secant=j=>(keys[j+1][k]-keys[j][k])/(keys[j+1][0]-keys[j][0])
 if(!i)return secant(0)
 if(i===keys.length-1)return secant(i-1)
 const a=secant(i-1),b=secant(i)
 return a*b<=0?0:2*a*b/(a+b)
}
function shot(t){
 const next=keys.findIndex(([at])=>at>t)
 const i=next<0?keys.length-2:max(0,next-1)
 const a=keys[i],b=keys[i+1],dt=b[0]-a[0],u=(t-a[0])/dt
 function at(k){
   return a[k]+(b[k]-a[k])*u*u*(3-2*u)
     +dt*u*(1-u)*((1-u)*slope(i,k)-u*slope(i+1,k))
 }
 return {origin:new T.Vector2(at(2),at(3)),scale:exp(at(1)),roll:at(4),yaw:at(5),pan:new T.Vector2(at(6),at(7))}
}
function filaments(t,fade,bass){
 const swing=ease(1.05,3.2,t)-ease(7.35,9.7,t)+ease(21.23,23.82,t)-ease(23.85,24.74,t)+ease(25.2,27.8,t)
 if(swing<=0)return
 c.save();c.translate(540,581)
 c.globalCompositeOperation='lighter'
 for(let i=0;i<36;i++){
  let u=i/35,side=i%2?1:-1
  c.beginPath()
  for(let j=0;j<=232;j++){
    let a=tau*j/232
    let k=a+t*.62+u*.94
    let radius=512+32*sin(k*3+u*1.57)+37*side*cos(k*2+t*.51)+u*61+bass*5
    let x=cos(a)*radius,y=sin(a)*radius,z=sin(k*3.0+u*2)*.21
    const tilt=.47*side*sin(t*.83+u)
    let Y=y*cos(tilt)-z*radius*sin(tilt),Z=y*sin(tilt)+z*radius*cos(tilt)
    const r=side*(t*.39+u*.22)
    const X=x*cos(r)-Y*sin(r),H=Y*cos(r)+x*sin(r)
    const perspective=1700/(1700-Z)
    c.lineTo(X*perspective,H*perspective)
  }
  c.strokeStyle=i%9===0?'#ffdca1':side>0?'#f72521':'#f07440'
  c.globalAlpha=(i%9===0?.36:.15)*swing*fade
  c.lineWidth=i%9===0?1.28:.82;c.stroke()
 }
 c.restore()
}
// Same rotation as the photosphere in the shader. A loop's two ends remain
// on the rotating surface even as its arch rises beyond the limb.
function solarFrame(t,roll){
 const tilt=.28+.15*sin(1.4*(t-14))
 return new T.Quaternion().setFromEuler(new T.Euler(tilt,.34*(t-17.18),roll-.32,'YXZ'))
}
const regions=[
 // Bearing, height, span, peak, duration, inclination
 [-.71,.345,.41,17.52,1.13,.2],
 [2.83,.215,.34,17.78,.97,-.7],
 [-2.10,.15,.23,17.33,.92,-.5],
 [1.13,.28,.32,18.55,1.05,-.25],
 [-2.65,.32,.43,18.85,1.19,.61],
 [.02,.14,.19,18.91,.94,.52]
].map(([bearing,height,span,peak,width,tilt])=>({
 bearing,height,span,peak,width,tilt,frame:solarFrame(peak,shot(peak).roll)
}))
function prominences(t,roll,radius,light){
 const camera=solarFrame(t,roll).invert()
 const v=new T.Vector3()
 for(const {bearing,height,span,peak,width,tilt,frame} of regions){
   const dt=(t-peak)/width
   const bloom=exp(-2.3*dt*dt)
   if(bloom<.015)continue
   const q=camera.clone().multiply(frame)
   for(let j=0;j<10;j++){
     const k=j/9
     const alpha=light*bloom*(j===3||j===8?.9:.51)
     const loft=height*(.3+.7*bloom)*(.52+.53*k)
     c.beginPath()
     let pen=false
     for(let l=0;l<=86;l++){
       const u=PI*l/86,s=sin(u),d=cos(u)
       const h=1+loft*s*(1+.105*sin(u*5-3*dt+k*3))
       const angle=bearing+span*(d*(.33+.26*k)+s*(.09+tilt*k*.35))+.13*dt*s
       const phi=.044+.11*d*tilt+.12*s*sin(u*3+2*k-dt)
       v.set(cos(angle)*cos(phi),sin(angle)*cos(phi),sin(phi)).multiplyScalar(h).applyQuaternion(q)
       if(v.z<0 && v.x*v.x+v.y*v.y<1){pen=false;continue}
       if(pen)c.lineTo(v.x*radius,v.y*radius)
       else c.moveTo(v.x*radius,v.y*radius)
       pen=true
     }
     c.strokeStyle='#ff430b';c.lineWidth=5.6;c.globalAlpha=.13*alpha;c.stroke()
     c.strokeStyle=j===3||j===8?'#ffe399':'#ff7527'
     c.lineWidth=j===3?1.66:1.08;c.globalAlpha=alpha;c.stroke()
   }
 }
}
function skyArt({t,roll,scale,pan,openEye,pupilR,phases}){
 const radius=scale*pupilR,space=ease(.41,.97,openEye)
 c.save()
 c.globalCompositeOperation='lighter'
 c.translate(540+pan.x,581+pan.y)
 // The engraved ephemeris passes behind the planet. Leave open space for
 // the corona instead of letting lines terminate against its edge.
 c.save()
 c.beginPath()
 c.rect(-1000,-1000,2000,2000)
 c.arc(0,0,radius+.5,0,tau,true)
 c.clip('evenodd')
 const opacity=space*(1-.83*phases.y)*(1-.56*phases.z)
 for(let dir of [-1,1]){
   c.save()
   c.rotate(-roll+dir*(.41+.13*(t-15)))
   for(let k=0;k<9;k++){
     const a=(622+radius*.51+k*9),b=a*(.245+k*.023+.067*sin(.81*t+dir))
     c.beginPath()
     c.ellipse(0,0,a,b,0,0,tau)
     c.strokeStyle=k===0?'#ffd694':dir===1?'#de985b':'#cd6541'
     c.globalAlpha=opacity*(k===0?.51:.21)
     c.lineWidth=k===0?1.44:.92
     c.stroke()
   }
   c.restore()
 }
 c.restore()
 const light=space*ease(16.91,17.19,t)
 if(light>0)prominences(t,roll,radius,light)
 c.restore()
}
// Seven columns by nine rows. Each lit cell is a single printed character.
// The narrower I and punctuation keep short words optically centred.
const typeface={
 A:'1c3663637f7f636363', B:'7e6363637e6363637e', C:'3e636060606060633e',
 D:'7c666363636363667c', E:'7f6060607e6060607f', F:'7f6060607e60606060',
 G:'3e636060676363633e', H:'636363637f63636363', I:'0f060606060606060f',
 J:'1f030303030363633e', K:'63666c7870786c6663', L:'60606060606060607f',
 M:'63777f6b6b63636363', N:'6373737b6b6f676763', O:'3e636363636363633e',
 P:'7e6363637e60606060', Q:'3e63636363636b663b', R:'7e6363637e786c6663',
 S:'3e6360603e0303633e', T:'7f7f0c0c0c0c0c0c0c', U:'63636363636363633e',
 V:'636363636336361c08', W:'636363636b6b7f7763', X:'6363361c081c366363',
 Y:'6363361c0c0c0c0c0c', Z:'7f03060c183060607f', '?':'3e6303060c0c000c0c',
 ',':'000000000000030306'
}
function typeset(text){
 const marks=[]
 let x=0
 for(const ch of text){
   const rows=typeface[ch].match(/../g).map(v=>parseInt(v,16))
   const n=ch==='I'?4:ch===','?3:7
   for(let j=0;j<9;j++)for(let k=0;k<n;k++){
     if(!(rows[j] & (1<<(n-k-1))))continue
     const seed=(x*19+j*13+k*7+ch.charCodeAt(0))%11
     marks.push({x:x+k+.5,y:j-4,symbol:'#M8#H%#@X#H'[seed],seed})
   }
   x+=n+1
 }
 return {text,width:x-1,marks}
}
// Word onsets in the original-speed excerpt. A breath is left after COMMAND,
// END and CIRCE. Keep the line anchored while each new word lands.
const captions=[
 [1.88,'YOUR COMMAND',-.076,.31],
 [2.97,'YOU MAKE A',2.21,2.50,2.78],
 [3.75,'SAVAGE',2.98],
 [5.28,'OF EVERY MAN',3.76,3.97,4.45],
 [6.26,'WAS IT ALL',5.29,5.57,5.86],
 [7.20,'A LIE?',6.27,6.49],
 [8.00,'WAS IT ALL',7.21,7.48,7.73],
 [8.93,'PRETEND?',8.01],
 [9.49,'OH, IT',8.94,9.32],
 [10.10,'SHOULD HAVE',9.50,9.78],
 [11.33,'BEEN US',10.11,10.68],
 [12.12,'UNTIL THE',11.34,11.84],
 [13.70,'END',12.13],
 [15.13,'WE HAD THE',14.22,14.57,14.85],
 [15.91,'WORLD',15.14],
 [16.50,'THE MOON',15.92,16.10],
 [17.10,'AND THE',16.51,16.79],
 [17.75,'SUN',17.11],
 [18.47,'I FELL',17.76,18.04],
 [19.70,'IN YOUR ARMS',18.48,18.68,18.98],
 [20.26,'WHEN I',19.71,19.98],
 [20.86,'SHOULD HAVE',20.27,20.57],
 [21.54,'RUN',20.87],
 [22.21,'OH, MY',21.55,21.84],
 [22.98,'DARLING',22.22],
 [24.99,'CIRCE',22.99],
 [26.55,'WHAT HAVE YOU',25.52,25.97,26.25],
 [28.93,'DONE?',26.56]
].map(([end,text,...cues])=>{
 const words=text.split(' ').map(typeset)
 if(words.length!==cues.length)throw Error('Missing vocal cue in '+text)
 const width=words.reduce((w,word)=>w+word.width+5,-5)
 const pitch=min(13.35,876/width)
 let x=540-width*pitch/2
 words.forEach(word=>{
   word.center=x+word.width*pitch/2
   x+=(word.width+5)*pitch
 })
 return {words,cues,end,pitch}
})
function lyrics(t){
 const line=captions.find(({end,cues})=>t>=cues[0]-.034 && t<end-.025)
 if(!line)return
 const {words,cues,pitch,end}=line
 const out=ease(end-(end-cues[0]>1.5?.142:.075),end-.025,t)
 for(const [i,word] of words.entries()){
   const dt=t-cues[i]
   if(dt<-.034){
     c.save()
     c.translate(word.center,1155)
     c.scale(pitch/10,pitch/10)
     c.fillStyle='#d9c4a5'
     c.globalAlpha=.42*(1-ease(-.104,-.034,dt))*(1-out)
     for(const {x,y} of word.marks)c.fillRect((x-word.width/2)*10-2,12*y-2,4,4)
     c.restore()
     continue
   }
   const on=ease(-.034,.012,dt)
   const hit=ease(-.034,.075,dt)-ease(.075,.205,dt)
   const active=1-ease((cues[i+1]??end)-.01,(cues[i+1]??end)+.083,t)
   const size=pitch*(.81+.19*on+.052*hit-.036*out)/10
   const settle=1-ease(-.035,.061,dt)
   c.save()
   c.translate(word.center,1155+15*settle-4*hit+4*out)
   c.scale(size,size)
   c.textAlign='center'
   c.font='bold 16px Consolas, monospace'
   const ink=c.createLinearGradient(0,-55,0,55)
   const a=active*(1-.7*hit)
   ink.addColorStop(0,'rgb(255,'+(247-25*a)+','+(224-69*a)+')')
   ink.addColorStop(.56,'rgb(255,'+(242-70*a)+','+(222-142*a)+')')
   ink.addColorStop(1,'rgb('+(227+28*a)+','+(215-107*a)+','+(200-152*a)+')')
   c.fillStyle=ink
   const opacity=(1-out)*on
   for(const {x,y,symbol,seed} of word.marks){
     const px=(x-word.width/2)*10,py=12*y+settle*(seed-5)*2.9
     c.globalAlpha=.2*opacity
     c.fillRect(px-4.65,py-5.65,9.3,11.3)
     c.globalAlpha=opacity
     c.fillText(settle>.32 && seed<5?'=/+*:'.charAt(seed):symbol,px,py+5.05)
   }
   c.restore()
 }
}
function panel(t){
 const stamp=(s,x,y,color,size=24)=>{c.fillStyle=color;c.font=size+'px Consolas';c.fillText(s,x,y)}
 c.fillStyle='#060607';c.fillRect(0,1260,1080,660)
 c.fillStyle='#393333';c.fillRect(0,1260,1080,1)
 stamp('circe-original.js',72,1315,'#ffbb8f',26)
 stamp('Zak Azoury  /  Circe',710,1315,'#efe9de',24)
 const index=t<3.1?2:t<8.86?8:t<14.3?14:t<18.55?20:t<23.88?26:32
 const page=index===32?26:index
 let y=1374
 for(let i=page;i<page+12;i++){
  const line=lines[i]
  if(i===page+6)y+=24
  let active=i===index+1+floorBeat(t)%(index===14?3:4)
  if(active){
   c.fillStyle='#231819';c.fillRect(0,y-24,1080,33)
   stamp('›',38,y,'#ff6847',28)
  }
  stamp(String(i+1).padStart(2),75,y,'#736d72')
  let x=133
  for(const token of line.split(/(function|return|const|\b(?:ease|pulse|sin|cos)\b|[.\d]+)/)){
   stamp(token,x,y,active?'#fffaf1':/^(function|const|return)$/.test(token)?'#d59280':/^[.\d]/.test(token)?'#eeb987':'#c4c5d2')
   x+=c.measureText(token).width
  }
  y+=31
 }
 c.fillStyle='#030303';c.fillRect(0,0,1080,68)
 stamp('002   /   worldsinwaveforms',70,45,'#c3bab1',22)
 stamp('0:'+String(Math.floor(t)).padStart(2,'0'),952,45,'#d8d2cc',22)
}
function floorBeat(t){return Math.floor((t+.08)*2.33)}
function exposure(t,bass,air){
 const openEye=iris(t),fade=dissolve(t),st=shot(t)
 const pupilR=3.96+(.28*sin(t*2.1)+.069*bass)*(1-openEye)
 return {...st,t,bass,air,pupilR,lid:awaken(t),flow:thread(t,bass),openEye,echo:refrain(t,bass),fade,phases:new T.Vector3(...eclipse(t))}
}
function renderArt(params,weight){
 for(const key in params)shader.uniforms[key].value=params[key]
 gl.render(scene,camera)
 c.globalAlpha=weight
 c.drawImage(gl.domElement,0,0,1080,1260)
 c.globalAlpha=1
}
function draw(i,bass,air){
 const t=i/60,params=exposure(t,bass,air)
 const {openEye,fade}=params
 // Brief shutter on the fast travel. Keep type and source at native resolution.
 const shutter=.12/60*(ease(7.64,9.8,t)-ease(12.6,14.19,t)+ease(18.92,19.95,t)-ease(22.24,23.62,t))
 if(shutter>0){
   renderArt(exposure(t-shutter,bass,air),1)
   renderArt(exposure(t+shutter,bass,air),.5)
   renderArt(params,.5)
 }else renderArt(params,1)
 c.save();c.beginPath();c.rect(0,68,1080,1192);c.clip()
 filaments(t,fade,bass)
 if(openEye>.35)skyArt(params)
 c.restore()
 const veil=c.createLinearGradient(0,957,0,1100)
 veil.addColorStop(0,'#00000000');veil.addColorStop(.82,'#020202e9');veil.addColorStop(1,'#020202')
 c.fillStyle=veil;c.fillRect(0,957,1080,303)
 lyrics(t);panel(t)
 if(t>28.73){c.fillStyle='rgba(0,0,0,'+(1-fade)+')';c.fillRect(0,0,1080,1920)}
 return canvas.toDataURL('image/jpeg',.987).split(',')[1]
}



