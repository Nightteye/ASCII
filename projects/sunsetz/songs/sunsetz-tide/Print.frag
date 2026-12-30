precision highp float;
precision highp int;
uniform sampler2D letters;
uniform sampler2D field;
out vec4 colour;
const vec2 size=vec2(8.,12.);
float glyph(float i,vec2 p,bool water,float setId){
 if(water&&i==1.)i=11.;
 if(water&&i==4.)i=12.;
 return texelFetch(letters,ivec2(p+vec2((i+setId*13.)*size.x,0.)),0).a;
}
void main(){
 vec2 xy=vec2(gl_FragCoord.x,1296.-gl_FragCoord.y);
 vec2 at=floor(xy/size),p=mod(xy,size);
 vec4 swatch=texelFetch(field,ivec2(at),0);
 float t=swatch.a*10.;
 float slot=floor(t);
 bool water=swatch.b>swatch.r;
 uint k=uint(at.x+135.*at.y)*2654435769u;
 k=(k^(k>>16u))*2246822519u;
 float setId=float(k>>30u);
 float ink=mix(glyph(slot,p,water,setId),glyph(min(10.,slot+1.),p,water,setId),smoothstep(.02,.98,fract(t)));
 colour=vec4(swatch.rgb*ink,1.);
}
