// Clock and choreography for the artwork and code panel.
function opening(t) {
  const lid = ease(0, .52, t) * ease(44, 43.29, t)
  const glint = ease(.22, 1.1, t)
  const dive = ease(1.1, 7.8, t)
  return { lid, glint, dive }
}
function passage(t) {
  const home = ease(39.64, 43.57, t)
  const zoom = opening(t).dive * (1 - home)
  const scale = Math.exp(zoom * 4.14)
  return { home, zoom, scale }
}
function distance(t) {
  const drift = ease(4, 40, t)
  const lean = Math.sin(drift * Math.PI)
  const focus = ease(23, 39, t)
  return { drift, lean, focus }
}
function thread(t) {
  const reach = ease(10, 31, t)
  const slip = ease(26, 28.8, t)
  const catchUp = ease(29, 39.33, t)
  return { reach, slip, catchUp }
}
function water(t, depth) {
  const wind = Math.sin(2.3 * t + depth * 41)
  const swell = Math.sin(t + depth * 19)
  const wave = wind + swell * .6
  return wave * depth
}
function ripple(t, radius) {
  const age = t - 39.33
  const front = radius - 295 * age
  const crest = Math.cos(front * .062)
  const strength = bell(front / 97)
  return crest * strength * ease(0, .17, age)
}
function current(t) {
  const beat = 126.75 * t / 60
  const bass = envelope[Math.floor(t * 60)] || 0
  const pull = Math.sin(beat * Math.PI) * bass
  return { beat, bass, pull }
}
function returnHome(t) {
  const ripple = ease(39.33, 40.6, t)
  const iris = ease(40.3, 42.7, t)
  const close = ease(43.29, 44, t)
  return { ripple, iris, close }
}
