uniform sampler2D sky,shore,bank,mirror,grainMap,stars,ripples;
out vec4 colour;
const float horizon=76./108.;
float noiseAt(vec2 p){return textureLod(grainMap,p/256.,0.).r-.5;}
// The drift closes after one lap. Its ragged upper boundary follows
// broad waves of air, independently of the ripples below.
vec3 mist(vec3 c,vec2 p){
 if(p.y<.648||p.y>.745)return c;
 float angle=6.2831853*p.x-time;
 vec2 scroll=vec2(cos(angle),sin(angle));
 float wisps=noiseAt(scroll*1.38+vec2(3.1,13.*p.y));
 float curls=noiseAt(scroll*4.3+vec2(14.,32.*p.y));
 float y=p.y-.704-.016*wisps-.006*curls;
 float band=exp(-pow(abs(y)/(.010+.006*wisps),2.));
 float upper=exp(-pow(abs(y+.012+.004*curls)/.012,2.));
 float openLake=smoothstep(.32,.46,p.x)*(1.-smoothstep(.82,.98,p.x));
 float amount=openLake*(.335*band+.14*upper)*(.88+1.35*wisps+.48*curls);
 float nearWindow=exp(-pow(abs(p.x-.73)*18.,2.));
 vec3 vapour=vec3(.50,.71,.79)+skyLight(p)*vec3(.02,.17,.08);
 return mix(c,vapour,amount*(1.-nearWindow*.74));
}
vec3 reflection(vec2 p,vec2 ring){
 float d=clamp((p.y-horizon)*3.375,0.,1.);
 float z=1./(.29+d);
 vec2 v=vec2(12.*(p.x-.5)*z,42.*log(.29+d));
 vec2 wind=vec2(sin(time),cos(time));
 float a=noiseAt(v*vec2(.42,1.02)+wind*.87);
 float b=noiseAt(v*vec2(1.13,1.91)+vec2(sin(2.*time),cos(2.*time))*.83);
 float swell=sin(v.y*1.08+sin(v.x*.62+time)+4.*time);
 float wave=.49*a+.39*b+.123*swell;
 float hit=ring.x-ring.y;
 vec2 slope=vec2(.046*b,.146*wave+.05*hit)*(.08+d);
 vec2 q=vec2(p.x,2.*horizon-p.y)+slope;
 vec3 light=textureLod(sky,q,1.7+.73*d).rgb;
 vec4 m=textureLod(mirror,p+vec2(slope.x,-slope.y),2.45+.33*d);
 light=snowLight(m.rgb,skyLight(p))+light*(1.-m.a);
 // Steeper facets lose sight of the small window between wave crests.
 float reflectedHeat=smoothstep(.05,.38,m.r-m.b);
 light*=1.-reflectedHeat*.52*smoothstep(-.19,.15,-wave);
 vec3 c=light*(.88-.085*d)*(.96+wave*.71+hit*.54);
 c+=vec3(.012,.035,.064)*(.57+d+wave);
 c+=vec3(.18,.28,.31)*smoothstep(.23,.48,wave)*(.54+d);
 // A few grazing wave facets stretch the glint beneath the two panes.
 float off=p.x-788./1080.+slope.x+.006*b+.013*d*a;
 float window=exp(-pow(abs(off)/(.007+.036*d),2.));
 float glint=smoothstep(-.11,.25,wave+.18*b);
 c+=vec3(1.,.55,.18)*window*glint*.70*exp(-d*5.5);
 c+=ring.x*vec3(.66,.82,.86);
 return c;
}
void main(){
 vec2 p=gl_FragCoord.xy/vec2(135,108);
 ivec2 id=ivec2(gl_FragCoord.xy);
 vec3 wet=texelFetch(ripples,id,0).rgb;
 bool lake=p.y>horizon;
 vec3 c=lake?reflection(p,wet.gb):textureLod(sky,p,1.27).rgb;
 vec4 ground=textureLod(shore,p,2.44);
 if(lake)c=ground.rgb+c*(1.-ground.a);
 c=mist(c,p);
 vec4 tree=textureLod(bank,p,2.39);
 c=c*(1.-tree.a)+snowLight(tree.rgb,skyLight(p))*vec3(1.50,1.53,1.57);
 float solid=max(tree.a,ground.a);
 // Restrict loaded snow to the boughs so the sky behind stays clear.
 float cap=wet.r*smoothstep(.12,.69,solid);
 c=mix(c,vec3(.75,.88,.99)+skyLight(p)*vec3(.02,.12,.02),cap*.84);
 float choice=texelFetch(grainMap,id,0).r;
 float v=max(c.r,max(c.g,c.b));
 float slope=solid>.4?1.14:1.09;
 vec3 ink=c/max(.001,v)*min(1.,slope*pow(v,.63));
 float w=smoothstep(.075,.89,v)*.35+.65*pow(v,.42);
 w*=.86+.25*texelFetch(grainMap,id+ivec2(65,55),0).r;
 float variant=step(.49,choice);
 float family=solid>.4?4.+variant:(lake?2.+variant:variant);
 if(!lake&&solid<.4)w*=smoothstep(.028,.15,v);
 float letter=family*40.+clamp(round(40.*w),0.,39.);
 if(!lake&&solid<.4){
   float star=texelFetch(stars,id,0).r;
   if(star>0.&&v<.57+.48*star){
     float flash=.91+.085*sin(6.*time+choice*133.)+.055*sin(9.*time+p.x*82.);
     vec3 point=mix(vec3(.47,.64,.91),vec3(1.,1.,.92),choice)*(.68+.73*star)*flash;
     float show=smoothstep(.0,.19,.57+.48*star-v);
     if(show>.15){
       letter=star>.92?243.:(star>.37?242.:240.);
       ink=mix(ink,point,show);
     }
   }
 }
 if(lake&&solid<.4&&wet.g>.17){letter=252.;ink+=vec3(.20,.25,.3)*wet.g;}
 // Keep the roof readable across the four rows of the gable.
 if(id.y>=69&&id.y<=72&&id.x>=93&&id.x<=103){
   int roof=id.y-69;
   int along=id.x-98;
   if(along==0&&roof==0){
     ink=vec3(.76,.91,.98);
     letter=255.;
   }else if(abs(along)==roof+1){
     letter=along<0?244.:254.;
     ink=vec3(.75,.88,.95)+vec3(.0,.08,.015)*skyLight(p);
   }else if(abs(along)<=roof&&roof>0){
     ink*=.52;
   }
 }
 colour=vec4(ink,letter/255.);
}
