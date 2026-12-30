precision highp float;
precision highp int;
uniform sampler2D state;
uniform sampler2D flow;
uniform sampler2D grainMap;
uniform vec2 ages;
uniform float time;

const float omega=6.28318530718/14.;
float sat(float a){return clamp(a,0.,1.);}
float bell(float a){return exp(-a*a);}
float soft(float a,float b,float x){return smoothstep(0.,1.,(x-a)/(b-a));}
vec2 noise2(vec2 p){
 vec2 f=fract(p);
 return textureLod(grainMap,(floor(p)+f*f*(3.-2.*f)+.5)/256.,0.).rg*2.-1.;
}
float noise(vec2 p){return noise2(p).r;}
float lace(vec2 p){
 mat2 rot=mat2(1.79,1.26,-1.26,1.79);
 return noise(p)*.6+noise(rot*p)*.29+noise(rot*rot*p)*.15;
}

const vec2 normal=vec2(.778,.6282818);
const vec2 tangent=vec2(-.6282818,.778);
const float horizon=27./108.;
vec2 bed(vec2 uv){
 float scale=max(.16,(uv.y-horizon)/.43);
 vec2 p=vec2(.47+(uv.x-.47)/scale,(.36+(1.-1./scale)/1.105)/.628);
 return vec2(dot(p,tangent),dot(p,normal));
}
