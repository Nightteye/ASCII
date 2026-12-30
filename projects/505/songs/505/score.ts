export const score = {
  title: '505', artist: 'ARCTIC MONKEYS', seed: 505,
  colors: ['#ff365b','#ff7036','#ffce39','#fff1ce','#70e9db','#84baff','#ee5588'],
  cues: [[0,'surface'],[180,'approach'],[380,'ripple'],[636,'braid'],[844,'orbit'],
    [1066,'echo'],[1240,'orbit'],[1424,'echo'],[1580,'release'],[1740,'braid'],[1876,'returnPath'],
    [2060,'surface'],[2280,'release']] as const
}
export function ease(n:number) {
  const u = Math.min(1, Math.max(0,n))
  return u*u*(3-2*u)
}

export function surface(t:number, high:number) {
  const glow = .88 + .12 * high
  const window = ease((t - 4) / 1.7)
  const close = ease((t - 34.2) / 2.5)
  return { glow, open: window - close }
}

export function approach(t:number) {
  const u = Math.min(t/6, 1)
  const depth = 640 * (1 - u*u)
  const drift = Math.sin(u * Math.PI)**2
  const x = 130 * ease(u) - drift * 27
  return { x, depth, u }
}

export function ripple(t:number, bass:number) {
  const phase = t * 1.16
  const swell = .17 + bass * .19
  const arc = Math.sin(phase) * swell
  return { phase, arc }
}

export function braid(t:number) {
  const dive = ease((t - 6) / 6)
  const lift = ease((t - 27) / 7)
  const twist = dive - lift
  return twist * Math.PI
}

export function orbit(t:number) {
  const turn = ease((t - 13) / 13)
  const yaw = 1.57 * turn - .82
  const radius = 610 - 146 * turn
  return { yaw, radius }
}

export function echo(t:number, bass:number) {
  const rise = ease((t - 9) / 4)
  const fall = ease((t - 26.33) / 5)
  const pulse = .91 + .035 * bass
  return (rise - fall) * pulse
}

export function release(t:number) {
  const decay = ease((t - 26.33) / 7)
  const fade = ease((t - 39.2) / 3.2)
  return { decay, fade }
}

export function returnPath(t:number) {
  const u = Math.max(0,(t - 34) / 8.5)
  const travel = 1 - (1-u)**3
  const depth = 640 * travel
  return { depth, travel }
}

