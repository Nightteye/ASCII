layout(location=0) in vec2 pos;
layout(location=1) in vec3 motion;
layout(location=2) in vec3 blossom;
out vec3 colour;
void main(){
 vec2 p=pos+bend(motion.x,motion.y,motion.z);
 vec2 uv=p/vec2(1080,1296);
 float glow=throughLeaves(uv);
 float canopy=.5+.28*sin(22.*uv.x+16.*uv.y+.5*sin(time*2.))+.22*sin(38.*uv.y-12.*uv.x);
 float lit=clamp(.49*canopy+.65*glow+.39*uv.y+.36*blossom.g,0.,1.);
 colour=blossom*mix(vec3(.54,.49,.68),vec3(1.16,1.13,1.06),lit)
       +glow*vec3(.10,.061,.034);
 gl_Position=vec4(p/vec2(540,648)-1.,0.,1.);
}
