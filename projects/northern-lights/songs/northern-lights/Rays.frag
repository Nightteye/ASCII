in vec3 local;
in float power;
out vec4 colour;
void main(){
 float y=local.y,z=max(0.,y)/local.z;
 float shaft=exp(-local.x*local.x)*power;
 float base=smoothstep(-.012,.007,y);
 vec3 hue=mix(vec3(.31,1.,.40),vec3(.009,.74,.455),smoothstep(0.,.36,z));
 hue=mix(hue,vec3(.34,.27,.84),smoothstep(.35,1.08,z));
 // A fine violet fringe, strongest high on the more active folds.
 float rim=smoothstep(.32,.90,z)*(1.-smoothstep(1.02,1.60,z));
 float ion= .53+.47*sin(time*3.+local.z*23.);
 hue+=vec3(.56,.025,.81)*rim*(.42+.58*ion);
 float core=exp(-3700.*y*y);
 vec3 emission=hue*(base*exp(-2.03*z)+1.01*core);
 colour=vec4(shaft*emission,0.);
}
