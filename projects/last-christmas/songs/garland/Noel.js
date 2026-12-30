function pendulum(t) {
  const swing = sin(t * 2.1) * .085
  const x = 540 + 626 * sin(swing)
  const y = 92 + 626 * cos(swing)
  return { x, y, swing }
}

function unravel(u, radius) {
  const lag = .19 * radius
  const turn = ease(lag, 1, u)
  const curl = sin(turn * Math.PI)
  return { turn, curl }
}

function descent(t) {
  const turn = ease(7, 11, t)
  const pitch = (1 - turn) * tau / 4
  const radius = 389 + 76 * ease(4.5, 7.6, t)
  const range = mix(860 * 86 / radius, 56, turn)
  return { turn, pitch, range }
}

function glide(t) {
  const turn = ease(0, 10, t)
  const drift = 1.6 * sin(t * .31) * ease(22, 12, t)
  const x = -1.4 + 1.4 * turn + drift
  const z = 4 * t
  return { x, z }
}

function lift(t) {
  const shore = ease(2, 10, t)
  const climb = ease(15, 26, t)
  const height = 3.24 - 1.7 * shore + 14 * climb
  const horizon = 656 + 42 * ease(-1, 4, t)
  return { height, horizon }
}

function approach(u) {
  const move = 1 - (1 - u) ** 1.75
  const close = ease(0, 1, u)
  return .64 * move + .36 * close
}

function relay(t, index) {
  const lead = release(t) + 5 * tip(t)
  const tail = ease(13.7, 18.5, t) - 1 + ease(15.5, 29, t)
  return mix(lead, tail, index)
}

function release(t) {
  const u = sat((t - 13.2) / 4.4)
  return u * u * (2 - u)
}

function ribbon(level) {
  const angle = .58 + level * tau * 6.65
  const radius = 338 * (1 - level) ** .78
  const depth = cos(angle)
  return { angle, radius, depth }
}

function tip(time) {
  const travel = sat((time - 17.6) / 13.4)
  return travel * (.52 + 1.96 * travel - 1.48 * travel * travel)
}

function lanterns(t, level) {
  const head = tip(t + 16.52)
  const light = ease(level, level + .035, head)
  return light * (.84 + .16 * ease(13.2, 14.9, t))
}

function crown(t) {
  const arrival = ease(14.8, 16.8, t)
  const spin = ease(17, 23, t) * .43
  return { arrival, spin }
}

function homeward(u) {
  const lens = ease(0, 1, u)
  const zoom = 10 ** (lens + .30 * lens * (1 - lens))
  const depth = 1 - 1 / zoom
  const background = 1 / (1 - .77 * depth)
  return { lens, zoom, background }
}
