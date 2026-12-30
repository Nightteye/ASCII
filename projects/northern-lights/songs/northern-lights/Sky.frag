uniform sampler2D shore,grainMap;
out vec4 colour;
void main(){
 vec2 p=gl_FragCoord.xy/vec2(540,648);
 float air=smoothstep(.285,.715,p.y);
 vec3 night=mix(vec3(.009,.02,.049),vec3(.19,.29,.45),air*air);
 float veil=texture(grainMap,p*.039).r-.5;
 night+=vec3(.015,.027,.052)*veil;
 vec3 glow=textureLod(rays,p,0.).rgb;
 vec3 column=glow*.72+textureLod(rays,p,3.4).rgb*.40+textureLod(rays,p,5.2).rgb*.11;
 float n=p.x+.078*p.y;
 float stria=sin(n*230.+3.*sin(n*42.+time*2.)-time*5.);
 column*=1.+.09*stria;
 night+=vec3(.077,.202,.21)*exp(-pow(abs(p.y-.60)*15.,2.));
 vec3 c=night+1.-exp(-column*vec3(1.49,2.26,2.29));
 c+=vec3(.17,.09,.12)*smoothstep(.56,2.35,column.g);
 vec4 land=textureLod(shore,p,1.05);
 float lit=skyLight(p);
 vec3 ridge=snowLight(land.rgb,lit)*1.36;
 // Keep the warm panes distinct from the blue snow on the roof.
 float amber=smoothstep(.06,.31,land.r-land.b);
 c=c*(1.-land.a)+mix(ridge,land.rgb*1.12,amber);
 colour=vec4(c,1.);
}
