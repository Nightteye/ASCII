precision highp float;
precision highp int;
uniform sampler2D letters;
uniform sampler2D field;
out vec4 colour;
const vec2 size=vec2(6.,9.);
float glyph(float i,vec2 p,bool water,float setId){
 if(water&&i==1.)i=11.;
 if(water&&i==4.)i=12.;
 if(water&&i==3.)i=11.;
 if(water&&i==5.)i=12.;
 return texelFetch(letters,ivec2(p+vec2((i+setId*13.)*size.x,0.)),0).a;
}
void main(){
 vec2 xy=vec2(gl_FragCoord.x,1296.-gl_FragCoord.y);
 vec2 at=floor(xy/size),p=mod(xy,size);
 vec4 swatch=texelFetch(field,ivec2(at),0);
 float t=swatch.a*10.;
 float slot=floor(t);
 float u=at.x/180.;
 bool water=at.y>87.+16.*u*u+1.6*sin(u*8.) && at.y<146.-32.*u*u*u;
 uint k=uint(at.x+180.*at.y)*2654435769u;
 k=(k^(k>>16u))*2246822519u;
 float setId=float(k>>30u);
 float ink=mix(glyph(slot,p,water,setId),glyph(min(10.,slot+1.),p,water,setId),smoothstep(.02,.98,fract(t)));
 colour=vec4(swatch.rgb*ink,1.);
}
