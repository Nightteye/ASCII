// The upper and lower texture halves are neighbouring simulation steps.
vec4 seaAt(sampler2D data,vec2 p){
 vec2 tc=clamp((p+vec2(2.3,.8))*60.+.5,vec2(.5),vec2(215.5,131.5))/vec2(216.,264.);
 return mix(textureLod(data,tc,0.),textureLod(data,tc+vec2(0,.5),0.),ages.x);
}
float level(vec2 p){return seaAt(state,p).g*(255./1800.);}
out vec4 cell;
void main(){
 vec2 uv=gl_FragCoord.xy/vec2(135.,108.);
 vec2 rnd=noise2(floor(gl_FragCoord.xy));
 vec2 dice=noise2(floor(gl_FragCoord.xy)+vec2(77.,119.));
 float clock=time*omega;
 if(uv.y<horizon){cell=dusk(uv,clock,rnd);return;}
 vec2 coast=bed(uv);
 float s=coast.x,z=coast.y;
 // Perturb the sampling position by less than a couple of cells to
 // resolve small channels missed by the depth grid. Keep sand fixed.
 vec2 cut=vec2(12.*s+.7*sin(z*8.),11.*z-.13*time);
 float notch=lace(cut)+.34*noise(cut*2.8);
 vec2 p=coast+vec2(.009*noise(cut*1.9),.034*notch+.004*rnd.x);
 // Looking down slightly: a raised wave hides the base of its rear
 // face. Trace back to the sea surface from the flat-plane intercept.
 float projected=soft(-.69,-.15,z);
 vec2 look=vec2(.69,.68);
 float height=level(p)-128./1800.;
 vec2 shift=look*height*projected*1.36;
 p+=mix(shift,look*(level(p+shift)-128./1800.)*projected*1.36,.53)
    *soft(.015,.31,seaAt(state,p).r);
 vec4 waveState=seaAt(state,p);
 vec4 flowState=seaAt(flow,p);
 float wet=waveState.a;
 float depthWater=waveState.r;
 vec2 current=(flowState.rg*255.-128.)/300.;
 float crossShore=current.y;
 float breakingWave=flowState.b;
 float aerated=waveState.b;
 float distanceUp=soft(.02,.33,z);
 float shallow=1.-soft(.16,.85,depthWater);
 float front=soft(.011,.099,depthWater)*(1.-soft(.109,.58,depthWater));
 float immersion=soft(.014,.093,depthWater);
 float retreat=soft(.008,-.102,crossShore);
 float approach=soft(-.007,.117,crossShore);
 float swash=distanceUp*immersion;
 vec2 ds=vec2(.024,0.),dz=vec2(0.,.018);
 float tilt=(level(p-dz)-level(p+dz))/ .036;
 float bankSlope=(level(p-ds)-level(p+ds))/.048;
 float steep=soft(.038,.239,tilt)*soft(-.67,-.086,z);
 float shadow=soft(-.015,-.152,tilt)*soft(-.69,-.051,z);
 float ridge=max(breakingWave,steep);
 float back=swash*retreat;
 float shoreward=crossShore*swash;
 float lift=swash*(.24*(z-.58)+.34*crossShore);
 float lean=clamp(3.*bankSlope+.23*notch,-1.,1.)*swash;
 float surface=clamp(tilt*3.,-1.,1.)*immersion*soft(-.53,-.02,z);

 // Foam islands stretch into veins under backwash. The tides carry
 // the bubble density. Fine detail drifts with the local current.
 vec2 wash=p-.24*current;
 vec2 eddy=wash*vec2(10.,13.)+vec2(.19*time,-.21*time);
 vec2 curl=noise2(eddy*.83+vec2(.24*time,0.));
 vec2 laceUV=eddy+.85*curl;
 float roll=lace(laceUV)*swash;
 vec2 ledge=noise2(laceUV*vec2(1.35,2.26))*swash;
 float lather=lace(laceUV*1.75)+.21*noise(laceUV*4.1);
 float holes=soft(-.38,.39,lather+.22*roll+.093*rnd.y);
 float thread=bell((lather+.16)/.13);
 float bubbles=soft(.033,.42,aerated)*(.145+.75*holes+.28*thread);
 float spray=breakingWave*(.29+.54*holes+.28*thread+.078*dice.x);
 float laceTip=front*(.42+.64*holes)*(.59+.36*approach);
 float foam=sat(bubbles*.86+.49*spray+laceTip+.23*steep*holes);
 float sea=sat(.14*swash+.37*ridge+.4*soft(.02,.42,aerated)+.167*holes*back+.074*roll-.18*shadow);
 // A draining film reveals the dark bed before the last bubbles vanish.
 float clearFilm=shallow*retreat*(1.-foam);
 float laceEdge=bell((depthWater-.12)/.105)*retreat;
 foam=sat(foam+laceEdge*(.047+.24*thread+.12*holes));
 sea*=1.-.58*clearFilm;
 float bank=.39*(1.-immersion)*(1.-wet);
 float rimSun=sunPath(uv.x-lift-.04,lean+.31*roll,.157)*(.35*front+.61*ridge)*(.5+.63*holes);
 float pools=sunPath(uv.x-.064-.28*(z-.6),notch,.096)*wet*wet*(.29+.57*holes);
 // Short, overlapping facets project progressively closer together offshore.
 float h=uv.y-horizon;
 float q=log(1.+14.*h);
 float far=soft(.32,0.,h);
 float angle=swell(q,uv.x,clock);
 float fine=ripple(uv.x,q,clock);
 vec2 wind=vec2(uv.x*8.-.18*time,q*9.-1.54*time);
 float warp=lace(wind+vec2(roll*.56,surface*.44));
 float facet=sin(angle+.78*warp+.54*surface);
 float comb=pow(max(0.,cos(angle+.68*warp)),7.);
 float hill=soft(-.65,.55,warp+.46*fine+.23*facet);
 float lines=(.32+.68*hill)*(.54*comb+.25*facet+.23*warp+.21*fine);
 // Long troughs occlude small flashes farther out. Breaks in the
 // neighbouring wavelets catch pale sky well outside the sun's disc.
 float shoulder=soft(.36,.1,h)*soft(.015,.053,h);
 float contour=angle+.49*warp+.29*fine;
 float scallop=pow(max(0.,cos(contour)),12.);
 float rolls=shoulder*scallop*soft(-.39,.35,warp+.33*fine);
 float seaLight=.139+.042*far+.268*lines+.031*hill+.033*warp+.209*rolls;
 float lowWave=soft(.055,.56,lines+.27*warp+.17*hill)*far;
 seaLight+=.12*lowWave;
 float aqua=soft(.065,.7,sea+.418*foam);
 float white=soft(.245,.779,foam);
 vec3 deep=mix(vec3(.093,.201,.344),vec3(.298,.525,.61),hill);
 deep=mix(deep,vec3(.728,.536,.507),far*.54);
 vec3 water=mix(deep,vec3(.175,.759,.755),aqua);
 water=mix(water,vec3(.959,.98,1.01),white);
 float weight=sat(.48*sea+.839*foam+.071*foam*rnd.x);
 weight=mix(weight,1.,seaLight*(1.-.62*foam));
 water*=(.875+.1*hill+.09*white+.039*dice.x)*(1.-.51*shadow*(1.-foam));
 // Both the dark side and the small flash belong to the same wave.
 // A rough surface presents many normals within a single character.
 float fan=soft(.01,.51,h);
 float nearField=soft(.08,.245,h);
 float width=.027+.042*nearField+.042*fan;
 float ray=uv.x-.018*fan-.74*lift;
 float bankTilt=.38*surface+.27*roll+.27*lean;
 float image=0., sparks=0., sky=0.;
 for(int j=-2;j<=2;j++){
  float y=uv.y+float(j)/540.;
  float distance=log(1.+14.*(y-horizon));
  vec2 wave=vec2(uv.x*14.5-time*.19,68.*y+6.*distance-1.7*time);
  wave+=vec2(.38*warp,.37*warp+.19*surface+.17*roll);
  vec2 cap=noise2(wave);
  cap=cap*(1.-.54*swash)+.72*ledge;
  vec2 windSea=noise2(wave*vec2(2.49,1.83)+vec2(.37*time,.62*time));
  float windward=.84*cap.x+.54*windSea.x+.4*facet+.24*fine+.21*surface;
  float across=.34*warp+.89*cap.y+.66*windSea.y+bankTilt;
  float spread=width*(.59+.56*hill+.19*foam);
  float path=sunPath(ray,across*1.26,spread*.81);
  float shine=glint(windward,warp,path);
  float openFace=soft(-.84,.51,.83*hill+.86*cap.x+.61*comb+.22*warp-.42);
  image+=shine*openFace/5.;
  sparks+=path*bell((windward+.47*warp-.15)*7.)*openFace/5.;
  sky+=openFace/5.;
 }
 float amber=sunPath(ray,.53*bankTilt+.31*warp,width*1.56);
 float wholeSky=sunPath(ray,.17*warp,.39);
 float peach=amber*(.075+.124*far+.234*sky+.025*lines);
 peach+=wholeSky*(.049+.079*far+.065*sky+.041*lines);
 float fire=(image*.69+.52*sparks)*(1.-.79*foam-.14*ridge);
 fire+=rimSun*(.47+.8*abs(shoreward))+.16*amber*back;
 float radiance=sat(fire+peach-.062*amber*foam);
 float tint=soft(.089,.525,radiance)*(1.-.76*white);
 water=mix(water,gilt(fire+.26*peach),tint);
 water+=vec3(.214,.145,.081)*peach;
 weight=sat(weight+(1.-weight)*radiance);
 float crest=seaAt(flow,p-vec2(0., .036)).b;
 float shadowEdge=soft(.21,.88,crest)*soft(.57,.01,foam)*immersion;
 water*=1.-.54*shadowEdge;
 weight*=1.-.36*shadowEdge;
 // A thin mirror follows the waterline then drains through the sand.
 float striation=lace(vec2(5.*s,10.*z));
 float furrow=z-.04*striation-.03*sin(s*10.);
 float horizonSand=soft(.271,.388,uv.y);
 float beach=soft(1.63,1.028,furrow)*horizonSand;
 float soaked=wetShine(wet,bank);
 float line=bell((furrow-1.09)/.027)*soft(-.36,.35,striation);
 float warmth=sat(.28*wet+.58*exp(-4.1*max(0.,bank))+.143*striation);
 float shell=pow(sat(.5+.5*rnd.y),17.)*soft(-.32,.73,dice.x);
 float paper=.164+.032*rnd.x+.24*shell+.065*striation+.055*line+.122*soaked+.06*bell((furrow-1.018)/.083);
 vec3 sand=mix(vec3(.829,.414,.305),vec3(1.,.706,.442),warmth);
 sand*=sat(.58+.24*striation+.084*rnd.x+.34*warmth+shell*1.42);
 float poolNoise=noise(vec2(8.*s,37.*z));
 // The leading film climbs diagonally. The residual mirror stays higher
 // for a moment, then narrows into streaks oriented down the beach.
 float raySand=uv.x-.057-.274*(z-.62)+.047*bank-.032*poolNoise;
 float mirror=sunPath(raySand,.74*striation+.82*poolNoise+.33*lean,.082);
 float fade=sunPath(raySand,.57*striation,.21);
 float glow=soaked*(mirror*(.23+.157*striation+.127*poolNoise)+.124*fade);
 glow+=.338*pools+.43*rimSun;
 // Small facets on the draining sheet, stretched along the shoreline.
 float veining=noise(vec2(16.*s+striation,63.*z+.55*poolNoise));
 float streak=soft(.32,.77,veining+.36*poolNoise);
 glow+=.61*streak*(pools+.89*mirror*soaked);
 // The wet strip looks back up at the entire sky. A little warm light
 // stays on either side of the narrow track as the returning film thins.
 float runnel=wet*soft(.36,.005,bank+.05*striation+.021*poolNoise);
 float wetSky=(.68*soaked+.32*runnel)*(.85+.24*striation+.13*poolNoise);
 float reflectedSky=bell((uv.x-.433)/.293);
 glow+=wetSky*(.065+.122*reflectedSky);
 paper+=.071*runnel;
 sand=mix(sand,gilt(glow),soft(.04,.47,glow));
 paper+=glow*.87;
 sand*=beach;
 water=mix(water,sand,.56*clearFilm);
 weight=mix(weight,paper,.39*clearFilm);
 vec3 result=mix(sand,water,immersion);
 float ink=mix(paper*beach,weight,immersion);
 // Narrow strands of aerated water move back down the wet face.
 float flecks=noise(vec2(s*26.+time*.24,z*39.+time*4.6)+curl*.58);
 float islands=soft(-.25,.62,flecks+.51*notch+.15*rnd.x);
 float spent=soft(.011,.48,flowState.a)*(.23+.75*islands);
 float trail=spent*(1.-.87*foam)*(1.-.9*approach)*wet;
 result=mix(result,mix(vec3(.54,.735,.773),vec3(1.,.96,.838),mirror),sat(trail*1.58));
 ink+=trail*(1.-ink)*.86;
 cell=vec4(result,ink);
}
