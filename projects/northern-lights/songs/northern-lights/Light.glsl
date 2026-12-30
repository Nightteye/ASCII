uniform sampler2D rays;
// Read neighbouring rays at different altitudes. The same light that
// moves across the sky reaches exposed snow, with a broader footprint.
float skyLight(vec2 p){
 float u=.09+.80*p.x+.12*(.63-p.y);
 float low=textureLod(rays,vec2(u,.486),5.6).g;
 float high=textureLod(rays,vec2(u-.083,.31),6.1).g;
 return 1.-exp(-1.8*low-1.25*high);
}
vec3 snowLight(vec3 albedo,float light){
 float snow=smoothstep(.065,.56,albedo.b)*smoothstep(-.045,.105,albedo.b-albedo.r);
 return albedo*(1.+snow*light*vec3(-.13,.46,.09));
}
