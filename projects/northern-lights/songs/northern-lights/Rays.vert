// A travelling wave along the existing curtain, with one trailing wisp.
// The wave peaks at different times on each side of the fold.
vec2 arc(vec2 a,vec2 b,vec2 c,vec2 d,float u){
  vec2 j=mix(a,b,u),k=mix(b,c,u),l=mix(c,d,u);
  return mix(mix(j,k,u),mix(k,l,u),u);
}
out vec3 local;
out float power;
void main(){
  int row=gl_InstanceID/2048;
  float s=float(gl_InstanceID%2048)/2048.*1.26-.08;
  float z=float(row)*.21;
  float kink=fold(s+z);
  float h=heightAt(s+z);
  float w=.0115;
  float light=1.;
  float sec=time*3.97887358;
  float dt=sec-12.;
  float meet=bell(dt-.72*(s-.32),.96);
  vec2 p;
  if(row==0){
    p=curtain(s);
    p+=vec2(.013,.006)*kink;
    w+=.017*bell(s-.59,.13);
    light=(1.18+.39*bell(s-.24,.20)+.38*bell(s-.85,.12));
    light*=1.-smoothstep(.89,1.21,s);
    if(s>.18 && s<.58){
      // Top edge rolls into a shallow dip, then the loop drifts downstream.
      float q=(s-.18)/.40;
      vec2 a=vec2(.17,.122),b=vec2(.461,.244),c=vec2(.602,.248),d=vec2(.355,.402);
      vec2 bend;
      if(q<.26) bend=arc(a,vec2(.29,.158),vec2(.39,.111),b,q/.26);
      else if(q<.54) bend=arc(b,vec2(.531,.145),vec2(.607,.178),c,(q-.26)/.28);
      else bend=arc(c,vec2(.592,.309),vec2(.45,.399),d,(q-.54)/.46);
      bend+=vec2(.009,.006)*kink+vec2(-.045,.017)*dt;
      float lift=meet*smoothstep(.0,.21,q)*(1.-smoothstep(.74,1.,q));
      p=mix(p,bend,lift);
      w+=.003*lift;
      light*=1.-.41*lift;
    }
  }else if(row==1){
    p=stream(s);
    p.y+=.007*fold(.65*s+.31)+.018*sin(10.*s+time);
    p.x+=.008*kink;
    h*=.53;
    light=.08+.66*(1.-smoothstep(.37,.69,s));
    light+=.43*bell(s-.61,.17);
    w=.013;
  }else if(row==2){
    p=vec2(.396+.79*s+.042*sin(6.6*s-2.*time),-.12+.34*s);
    p.x+=breeze(s+.5)*.66;
    p+=vec2(.013,.005)*kink;
    h*=1.43;
    light=.16;
    w=.021;
  }else{
    float q=(s+.08)/1.26;
    float sway=bell(dt+.12,.89);
    vec2 a=vec2(.428,.185),b=vec2(.35,.122);
    vec2 c=vec2(.211,.225),d=vec2(.474,.376);
    vec2 trail=arc(a,b,c,d,q);
    vec2 drift=vec2(.33-.32*q,.175+.26*q+.05*kink);
    p=mix(drift,trail,sway)+vec2(-.078,.017)*dt+vec2(.008,.005)*kink;
    light=.225*sway*sway*(.57+.46*sin(q*3.14));
    light*=smoothstep(.0,.16,q)*(1.-smoothstep(.81,1.,q));
    h=.119+.05*sin(5.*q+time);
    w=.014+.004*kink;
  }
  float stripe=striation(s+z);
  float wide=(gl_VertexID%2==0?-1.:1.)*2.4;
  float rise=gl_VertexID<2?-.048:.68;
  vec2 v=fieldLine(p,rise)+vec2(wide*w,0.);
  gl_Position=vec4(v*2.-1.,0.,1.);
  local=vec3(wide,rise,h*(.77+.34*stripe));
  float norm=row==0?1.-.74*exp(-pow(abs((s-.52)*5.1),4.)):1.;
  power=norm*light*current(s+z)*stripe*.00062/(1.772*w);
}
