float sunDisc(vec2 uv) {
  vec2 ray = uv - sun;
  float low = soft(.19, .27, sun.y);
  ray.y *= 1.2 + .19 * low;
  float haze = (.0014 + .0025*low) * shimmer(uv);
  return soft(.046, .026, length(ray) + haze);
}

float swell(float q, float x, float phase) {
  float wind = sin(9.*x + 4.*q - phase);
  return 15.*q - 7.*phase + 2.*x + .74*wind;
}

float ripple(float x, float q, float phase) {
  float a = 27.*q - 11.*phase - 8.*x;
  float b = 42.*q - 16.*phase + 15.*x;
  return .59*sin(a) + .41*sin(b + sin(a));
}

float sunPath(float x, float slope, float spread) {
  float offset = (x - sun.x) / spread;
  return bell(offset + .7*slope);
}

float glint(float tilt, float chop, float light) {
  float slope = tilt + .58*chop;
  float shine = bell(2.55*(slope - .12));
  return light*(.027 + 1.21*shine);
}

float wetShine(float film, float distanceUp) {
  float pool = exp(-3.94*max(0., distanceUp));
  return film * (.34 + .66*pool);
}

vec3 gilt(float power) {
  vec3 honey = vec3(1., .482, .232);
  vec3 pearl = vec3(1., .971, .788);
  return mix(honey, pearl, soft(.03, .91, power));
}
