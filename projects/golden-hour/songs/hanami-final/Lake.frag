uniform sampler2D garden, bank, grainMap, swimmers, life;
uniform vec4 drops[24];
uniform vec4 petals[18],spins[18],rings[9];
out vec4 colour;
float noise(vec2 p){return textureLod(grainMap,p/256.,0.).r-.5;}
vec3 sampleGarden(vec2 p){return textureLod(garden,p,1.55).rgb;}
float shore(float x){return .607+.11*x*x+.011*sin(8.*x);}
vec3 water(vec2 p,float z){
 float d=p.y-z;
 vec2 w=reflection(p,d*2.43);
 float r=0.;
 for(int i=0;i<9;i++){
  vec4 hit=rings[i];
  if(hit.w>0.)r+=hit.w*ripple(p-hit.xy,hit.z);
 }
 for(int i=0;i<24;i++){
  vec4 hit=drops[i];
  if(hit.w>0.)r+=hit.w*ripple(p-hit.xy,hit.z);
 }
 vec2 drift=vec2(cos(time),sin(time));
 float grain=noise(p*vec2(19,187)+drift.yx);
 w.y+=grain*(.011+.146*d)+.034*r;
 w.x+=.011*r;
 vec2 uv=vec2(p.x,z-1.29*d)+w;
 vec3 mirror=sampleGarden(uv);
 float crest=noise(p*vec2(16,172)+drift)+6.8*w.y;
 vec3 c=mirror*vec3(.63,.62,.71)+vec3(.035,.139,.123);
 vec2 current=p*vec2(33.,109.)+drift;
 float web=sin(current.y+sin(current.x+time))+sin(current.x*.67+cos(current.y*.44+time));
 float caustic=smoothstep(1.49,1.99,web);
 c+=vec3(.039,.071,.046)*caustic;
 vec4 fish=textureLod(swimmers,p+vec2(w.x*.32,w.y*.122),1.48);
 float veil=1.-.18*mirror.g-.11*crest;
 vec3 bed=c;
 c+=vec3(.051,.15,.13)*crest;
 float path=sunbeam(p.x-.309,.178);
 float sun=throughLeaves(uv);
 c+=vec3(1.,.93,.69)*path*smoothstep(.25,.61,crest)*.91;
 c+=vec3(.81,.85,.67)*smoothstep(.22,.46,noise(p*vec2(35,184)+drift))*sun;
 float fleck=noise(p*vec2(79.,287.)+drift*1.6+vec2(9.,18.)*w);
 c+=smoothstep(.257,.46,fleck)*(path+.18)*vec3(1.,1.,.84)*1.23;
 c*=1.+min(r,0.)*.88;
 c+=vec3(.98,.92,.81)*max(0.,r);
 float depthMask=clamp(1.-.25*fish.a,0.,1.);
 c=bed*(1.-fish.a*veil)+fish.rgb*vec3(1.34,1.13,.95)*veil*(.96+.18*caustic)+(c-bed)*depthMask;
 // The stone occludes both the sky reflection and the moving caustics.
 vec2 rock=(p-vec2(.624,.756))/vec2(.051,.027);
 rock.x+=.21*rock.y;
 float edge=length(rock*vec2(1.,1.6))+.21*grain;
 c*=1.-.82*(1.-smoothstep(.73,1.22,edge));
 if(rock.y<.04&&length(rock)+.12*noise(p*31.)<1.){
  c=vec3(.17,.16,.18)+vec3(.61,.53,.47)*smoothstep(.23,.55,-rock.y-.31*rock.x);
 }
 return c;
}
vec3 pigment(vec2 p){
 float z=shore(p.x);
 vec3 c=p.y>z?water(p,z):sampleGarden(p);
 float fringe=max(0.,1.-abs(p.y-z)*14.);
 float meadow=smoothstep(.81,.93,p.y);
 float movement=breeze(p.x,p.y)*(fringe*max(0.,z-p.y)*.17+meadow*.006);
 movement+=.009*meadow*squall(p.x,.73);
 vec4 front=textureLod(bank,p+vec2(movement,0.),1.27);
 float spot=throughLeaves(p)+.28*sunbeam(p.x-.73,.19);
 front.rgb*=1.+spot*vec3(.46,.34,.28);
 return c*(1.-front.a)+front.rgb;
}
void main(){
 vec2 cell=vec2(180.,144.),p=gl_FragCoord.xy/cell;
 vec3 c=vec3(0.);
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)c+=pigment(p+vec2(i,j)*.31/cell)/9.;
 for(int i=0;i<18;i++){
  vec4 a=petals[i];
  vec2 q=p*vec2(1080,1296)-a.xy;
  if(a.w<=0.||dot(q,q)>720.)continue;
  vec4 b=spins[i];
  vec2 u=mat2(b.x,-b.y,b.y,b.x)*q;
  u.y+=.025*u.x*u.x;
  float size=length(u/vec2(a.z,a.z*.62*b.z+1.6));
  float amount=a.w*(1.-smoothstep(.35,1.4,size));
  float lit=throughLeaves(p)+.34*b.w;
  vec3 petal=mix(vec3(1.,.41,.62),vec3(1.34,1.14,1.),min(lit,1.));
  c=mix(c,petal,amount);
  c+=vec3(.32,.14,.13)*sunbeam(size,.9)*a.w;
 }
 if(p.y<.596){
  vec2 grid=p*vec2(13.,16.);
  vec2 id=floor(grid);
  float phase=textureLod(grainMap,(id+.5)/256.,0.).r*65.;
  vec2 loc=vec2(.5)+.39*vec2(sin(phase+time),cos(phase*8.+2.*time));
  vec2 dist=fract(grid)-loc;
  float dust=exp(-dot(dist,dist)*130.)*max(0.,sin(phase*7.+time));
  c+=dust*vec3(1.,.89,.56)*(.075+.79*throughLeaves(p));
 }
 vec4 living=textureLod(life,p,1.65);
 c=c*(1.-living.a)+living.rgb;
 c=mix(c,vec3(dot(c,vec3(.29,.58,.13))),.085);
 c=clamp(c,0.,1.);
 float v=max(c.r,max(c.g,c.b));
 float power=clamp(pow(v,.795)*1.018,0.,1.);
 vec3 ink=c/max(v,.001);
 colour=vec4(ink*(.22+.78*pow(v,.38)),power);
}
