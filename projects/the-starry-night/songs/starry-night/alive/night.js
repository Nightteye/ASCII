function firstMark(t, birth, travel) {
  const age = (t - birth) / travel
  const ink = ease(0, 0.22, age)
  const settle = ease(0.63, 1, age)
  return { age, ink, settle }
}

function gather(angle, distance, age) {
  const loose = (1 - age) ** 2
  const turn = angle - 2.8 * loose
  const radius = distance + 124 * loose
  return { turn, radius }
}

function dusk(t, height) {
  const sun = cos(t * TAU / duration)
  const ember = exp(-height * height * 28)
  return ember * (0.5 + 0.5 * sun) ** 3
}

function light(t, delay) {
  const kindle = ease(delay, delay + 2.4, t)
  const rest = ease(18.4, 22, t)
  return kindle * (1 - rest)
}

function current(t, phase, turns) {
  const time = t / duration
  const drift = sin(time * TAU + phase)
  return time * turns + 0.14 * drift
}

function brush(stroke, offset) {
  const u = stroke + offset
  const age = u - floor(u)
  const weight = sin(PI * age) ** 2
  return { age, weight }
}

function spiral(t, radius, speed) {
  const core = 0.81 + radius * radius * 0.70
  const gust = 0.22 * sin(t * 1.14 - radius)
  const age = t - 6
  return (age * speed + gust) / sqrt(core)
}

function hill(t, ridge) {
  const air = sin(t * TAU / duration - ridge)
  const mist = 0.5 + 0.5 * air
  return mist * mist
}

function windowLight(t, delay, phase) {
  const warm = light(t, delay)
  const flame = sin(phase + t * 2.6)
  return warm * (0.95 + 0.05 * flame)
}

function cypress(t, height) {
  const wind = TAU * t / duration
  const lean = sin(2 * wind - height)
  const gust = sin(5 * wind - height * 3)
  return height ** 2 * (5 * lean + gust)
}

function moonlight(t, distance) {
  const wave = TAU * t / duration
  const glow = cos(wave * 3 - distance)
  return 0.88 + 0.12 * glow
}

function release(t, last) {
  const age = ease(last - 1.3, last, t)
  const lift = age * age * 112
  const ink = 1 - ease(0.25, 1, age)
  return { lift, ink }
}

function afterglow(t, x) {
  const edge = 18.4 + x * 1.3
  return 1 - ease(edge, 22, t)
}
