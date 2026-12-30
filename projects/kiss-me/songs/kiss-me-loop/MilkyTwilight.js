// Kiss Me / Sixpence None the Richer
const {PI,sin,cos,min,max,abs,floor,exp,sqrt,hypot}=Math
const tau=2*PI, clip=x=>min(1,max(0,x)), mix=(a,b,t)=>a+(b-a)*t
function ease(a,b,t){
  const x=clip((t-a)/(b-a))
  return x*x*(3-2*x)
}
function unfold(time) {
  const first = ease(-.64, 1.2, time)
  const last = ease(-.33, 1.63, time)
  return .31 + .41*first + .28*last
}
function follow(time) {
  const trail = ease(-.4, 2.76, time)
  const returnTrip = ease(14.4, 17.9, time)
  return trail + .01*returnTrip
}
function treehouse(time) {
  const enter = ease(2.57, 5.18, time)
  const leave = ease(14.8, 17.96, time)
  return enter * (1 - leave)
}
function swing(time) {
  const wind = ease(5.53, 6.45, time)
  const sway = sin((time-5.64)*2.56)
  const rest = ease(8.9, 13.75, time)
  return sway * (.018 + .243*wind - .207*rest)
}
function blossom(time, bud) {
  const accent = [10.48, 11.09, 12.3][bud]
  const open = ease(-.035, .28, time-accent)
  return open + .18*sin(PI*open)
}
function trail(time) {
  const inGrass = ease(17.4, 21.7, time)
  const inAir = ease(28.5, 32.4, time)
  return { inGrass, inAir }
}
function twilight(time) {
  const rise = ease(18.36, 23.8, time)
  const lift = ease(34.3, 39.7, time)
  return 823 - 472*rise + 721*lift
}
function breeze(time, x) {
  const wind = sin(time*1.7 + x*.009)
  const gust = sin(time*2.5 - x*.016)
  return .22 + .12*wind + .09*gust
}
function moonlight(time) {
  const path = ease(20.1, 26.1, time)
  const silver = ease(33.8, 35.8, time)
  return .47 + .31*path + .22*silver
}
function fireflies(time, side) {
  const turn = (time-30.1)*1.32
  const sweep = 354*side*sin(turn)
  const dip = 145*sin(turn*2)
  return [540+sweep, 554+dip+side*54*cos(turn)]
}
function sparkle(time, seed) {
  const rhythm = time*3.4 + seed*61
  const flash = (.5 + .5*cos(rhythm))**6
  return .17 + .83*flash
}
function kiss(time) {
  const first = ease(39.72, 40.76, time)
  const last = ease(40.66, 41.54, time)
  return .54*first + .46*last
}
function home(time) {
  const first = 42.03, last = 43.74
  const flight = (time-first)/(last-first)
  return clip(flight)
}
