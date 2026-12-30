precision highp float;
precision highp int;
uniform highp sampler2D letters,field,flakes;
uniform highp sampler2D guests;
uniform ivec2 origin;
out vec4 colour;
void main(){
 ivec2 p=ivec2(gl_FragCoord.x,1296.-gl_FragCoord.y);
 vec4 cell=texelFetch(field,p/ivec2(8,12),0);
 ivec2 uv=p%ivec2(8,12);
 uv.x+=8*int(round(cell.a*255.));
 uint k=uint(p.x/8+p.y/12*135)*2654435769u;
 k=(k^(k>>16u))*2246822519u;
 vec3 scene=cell.rgb*texelFetch(letters,uv,0)[int(k>>30u)];
 ivec2 b=p-origin;
 if(all(greaterThanEqual(b,ivec2(0))) && all(lessThan(b,textureSize(guests,0)))){
   vec4 glyph=texelFetch(guests,b,0);
   scene=scene*(1.-glyph.a)+glyph.rgb;
 }
 float flake=texelFetch(flakes,p,0).r;
 colour=vec4(mix(scene,vec3(218.,239.,255.)/255.,flake),1.);
}
