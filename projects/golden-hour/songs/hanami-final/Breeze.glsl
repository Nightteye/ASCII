float squall(float x, float delay) {
  float t = seconds - 12.6 - delay + 0.63 * (x - 0.54);
  float rise = smoothstep(-1.32, 0.07, t);
  float release = 1.0 - smoothstep(0.18, 3.86, t);
  float echo = exp(-1.35 * (t - 4.2) * (t - 4.2));
  return rise * release - 0.12 * echo;
}

float breeze(float x, float phase) {
  float wave = 2.0 * time - x * 4.7;
  float gust = sin(wave + 0.6 * sin(time + phase));
  float wake = sin(5.0 * time - 9.0 * x - phase);
  float front = squall(x, 0.12 * phase);
  return gust * 0.72 + wake * 0.28 - 0.78 * front;
}

vec2 bend(float length, float phase, float x) {
  float wind = breeze(x, phase);
  float sway = wind * length;
  float lift = sway * wind * 0.06;
  return vec2(sway, -lift);
}

float sunbeam(float x, float size) {
  float u = x / size;
  return exp(-u * u);
}

float canopyGap(vec2 p) {
  float drift = sin(time * 2.0 - p.x * 3.1 + 0.4 * p.y);
  float slant = p.x + 0.76 * p.y;
  return slant - 0.817 - drift * 0.009;
}

float throughLeaves(vec2 p) {
  float gap = canopyGap(p);
  float width = (0.029 + p.y * 0.072) * 1.07;
  float light = sunbeam(gap, width);
  light += 0.47 * sunbeam(gap - 0.113, width * 0.52);
  light += 0.72 * sunbeam(gap + 0.218, width * 0.74);
  return light;
}

float capillary(vec2 p, float speed) {
  float crest = p.y + sin(p.x * 1.6 + time);
  float wave = crest + time * speed;
  return sin(wave) * cos(0.75 * p.x - time);
}

vec2 reflection(vec2 p, float depth) {
  float waves = capillary(p * vec2(23, 368), 7.0);
  float swell = capillary(p * vec2(11, 126), -4.0);
  float tilt = 0.003 + 0.016 * depth;
  float dy = (waves + 0.71 * swell) * tilt;
  float front = squall(p.x, 0.6 + depth);
  float gust = capillary(p * vec2(38, 418), 14.0);
  dy += 0.005 * front * gust;
  return vec2(dy * 0.41 - 0.002 * front, dy);
}

float ripple(vec2 d, float age) {
  float radius = length(d * vec2(1.0, 3.6));
  float wave = radius - age * 0.107;
  float rim = sunbeam(wave, 0.024);
  float fade = exp(-1.0 * age);
  return rim * fade * sin(141.0 * wave);
}

