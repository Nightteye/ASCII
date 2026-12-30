function answer(time, part) {
  const notes = part ? harmony : lead
  let voice = 0
  for (const [on, off, ...hits] of notes) {
    const breath = ease(on-.08,on+.06,time)
    const release = 1-ease(off-.12,off+.16,time)
    let strength = .38
    for (const hit of hits)
      strength += .61 * bell((time-hit)/.14)
    voice += breath * release * strength
  }
  return Math.min(1, voice)
}

function separate(time) {
  const split = ease(1.2, 3.2, time)
  const high = answer(time, 1)
  const low = answer(time, 0)
  return {split, high, low}
}

function reflection(time) {
  const crest = ease(4.5, 8.6, time)
  const moonrise = ease(6.8, 14, time)
  const crossing = ease(14, 20, time)
  return {crest, moonrise, crossing}
}

function drive(time) {
  const beat = time * 85 / 60
  const speed = 11 * 85 / 60
  const start = Math.max(0, time-16)
  const miles = start * ease(0, 7, start)
  return (miles-6.95) * speed
}

function bends(z) {
  const s = Math.max(0, z-61)
  const turn = 14 * sin(s/33) - 8 * sin(s/18)
  return turn * ease(0, 46, s)
}

function home(time) {
  const lift = ease(38.1, 41.6, time)
  const turn = ease(41.2, 44.75, time)
  const merge = ease(41.7, 47.18, time)
  return {lift, turn, merge}
}

