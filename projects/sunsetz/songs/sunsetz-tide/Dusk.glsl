// Keep a clear strip of warm sky under the full disc.
const vec2 sun=vec2(.351,.190);
float shimmer(vec2 p){
 vec2 q=vec2(13.*p.x-.47*time,101.*p.y+.10*time);
 return .76*noise(q)+.24*sin(154.*p.y-time*1.81);
}
float sunDisc(vec2 uv);
vec4 dusk(vec2 uv,float a,vec2 salt){
 float dx=uv.x-sun.x, h=horizon-uv.y;
 float low=soft(.154,.267,sun.y);
 float air=shimmer(uv);
 float wind=uv.x-time*.0052;
 float fog=lace(vec2(wind*3.5,uv.y*33.+.019*time));
 float cirrus=lace(vec2(wind*11.,uv.y*86.+.028*time));
 float d=length(vec2(dx,1.2*(uv.y-min(sun.y,horizon))));
 float core=0.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)
  core+=sunDisc(uv+vec2(float(x)/405.,float(y)/324.))/9.;
 float heart=bell(d/.061);
 float halo=bell(d/.147);
 float horizonGlow=bell((h+.009*fog)/.071);
 float burn=bell(dx/.265)*horizonGlow;
 float rose=bell(dx/.51)*bell((h+.009*fog)/.169);
 float high=bell(dx/.64)*bell((h-.097)/.198);
 float threads=0.;
 for(int i=0;i<5;i++){
  vec4 c=vec4(.048,.166,.209,.009);
  if(i==1)c=vec4(.56,.136,.183,.009);
  if(i==2)c=vec4(.716,.16,.137,.006);
  if(i==3)c=vec4(.807,.211,.249,.011);
  if(i==4)c=vec4(.174,.208,.196,.006);
  float p=(uv.y-c.y-.009*cirrus-.01*fog)/c.w;
  float extent=soft(1.,.18,abs((wind-c.x)/c.z));
  float cloud=extent*soft(-.52,.44,cirrus+.4*fog);
  threads+=(bell(p)-.61*bell(p+1.3))*cloud;
 }
 float haze=.171*high+.191*rose+.137*horizonGlow+.155*burn;
 float intensity=haze+.31*halo+.26*heart+.39*threads;
 intensity+=.099*rose*fog+.054*cirrus+.025*salt.x;
 intensity+=.018*heart*air;
 float heat=sat(.59*rose+.34*horizonGlow+.33*halo+.27*threads);
 vec3 sky=mix(vec3(.29,.234,.44),vec3(1.,.435,.315),soft(.04,.69,heat));
 sky=mix(sky,vec3(1.,.69,.314),sat(.61*halo+.47*burn+.29*heart));
 sky=mix(sky,vec3(1.,.905,.512),sat(1.32*heart));
 sky*=soft(-.07,.37,intensity)*(.96+.065*fog);
 float veil=.086*low*bell((h-.033+.004*fog)/.006)*(.69+.39*cirrus);
 vec3 solar=mix(vec3(1.,.997,.873),vec3(1.,.718,.346),low*.64+veil);
 float limb=core*(1.-veil);
 vec3 colour=mix(sky,solar,limb);
 float lamp=bell(d/.065);
 float hazeInk=.755+.185*lamp+.066*burn*low+.018*air+.051*threads;
 float ink=mix(min(intensity,hazeInk-.14*burn*soft(.029,.004,h)),1.+.012*air,limb);
 return vec4(colour,ink);
}
