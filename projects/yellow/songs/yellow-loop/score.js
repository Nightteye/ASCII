// Yellow / Parachutes
const {min,max,sin,cos,sqrt,PI,abs,pow,floor,exp,hypot}=Math
const tau=2*PI
const clip=x=>min(1,max(0,x))
const mix=(a,b,t)=>a+(b-a)*t
function ease(a,b,t) {
  const x=clip((t-a)/(b-a))
  return x*x*x*(10+x*(6*x-15))
}

function unwind(beat, radius) {
  const lag = 2.6*(1-radius)
  const drift = ease(2, 11, beat - lag)
  const spin = ease(2, 15, beat)
  return { drift, spin }
}
function galaxy(radius, beat) {
  const pitch = 5.6 + .42*sin(beat*.37)
  const turn = pitch * (1-radius)**1.56
  return turn + beat*.177
}
function incline(beat) {
  const bank = ease(6, 14, beat)
  const level = ease(14, 22, beat)
  return 1 - .6*bank + .46*level
}
function expand(beat) {
  const bloom = ease(3, 15, beat)
  const clear = ease(17, 25, beat)
  return 1 + 1.26*bloom + 1.52*clear
}
function starlight(beat, radius) {
  const delay = radius * 4.8
  const fade = ease(23, 17, beat - delay)
  return fade
}
function flight(beat) {
  const launch = ease(3.5, 14, beat)
  const coast = ease(10, 24, beat)
  const distance = 2.1*launch + 1.7*coast
  return distance + .013*beat
}
function shimmer(phase, air) {
  const flicker = .5 + .5*cos(phase)
  const shine = flicker**7 * (.6 + air)
  return .18 + shine
}

function write(seconds, beat) {
  const word = (seconds-15.67)/.98
  const start = clip(.064 + .936*word)
  const release = ease(28.9, 39.3, beat)
  return { start, release }
}
function pen(beat, u) {
  const sweep = beat*.46 - u*9
  const breath = sin(sweep)*8
  const bow = cos(sweep*.63)*6
  return breath + bow
}
function horizon(beat) {
  const rise = ease(30, 39, beat)
  const ebb = ease(46, 57, beat)
  const level = 1130 - 500*rise + 570*ebb
  return level - 116*ease(30, 34, beat)*ease(38, 34, beat)
}
function swell(x, depth, beat) {
  const wave = sin(7*x + depth*9 - beat*.61)
  const wind = cos(13*x - depth*11 + beat*.47)
  return (wave + .43*wind) * depth
}
function reflection(x, depth) {
  const width = .15 - depth*.093
  const glint = exp(-((x/width)**2))
  return glint
}
function sunset(beat) {
  const climb = ease(31, 41, beat)
  const fall = ease(41, 46, beat)
  return 892 - 483*climb + 213*fall
}
function home(beat) {
  const turn = ease(46, 59, beat)
  const quiet = ease(52.5, 61.5, beat)
  const angle = .406 * turn
  return { turn, quiet, angle }
}
function afterglow(beat) {
  const ring = ease(47, 57, beat)
  const dust = ease(60, 50, beat)
  return { ring, dust }
}
function gather(seconds, u) {
  const pull = ease(12.3+1.98*u, 15.26+1.09*u, seconds)
  const land = 15.67 + .98*(u-.064)/.936
  const settle = ease(land-.35, land, seconds)
  return { pull, settle }
}
function ignition(t) {
  // Use one orbit clock on both sides of the restart.
  const u = clip(t/.94)
  const lead = min(t,0)
  const approach = .37*(exp(3.6*lead)-1) + .224*lead
  const rush = approach + 1-(1-u)**2*(1+.537*u)
  const glide = ease(1, 3.55, t)
  const lift = rush * (1-glide)
  const zoom = 1 + (.28-.16*ease(0,-1,t))*lift
  const spin = -.69*lift
  return { zoom, spin }
}
function tide(beat, u, lane) {
  const delay = 2.45*u + .13*lane
  const launch = 28.9 + delay
  const roll = ease(launch, launch+3.9, beat)
  const join = ease(32+delay, 36+delay, beat)
  return { roll, join }
}

