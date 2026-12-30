const assets=typeset()
prepare(painting,reference)
const screen=document.querySelector('canvas'),ctx=screen.getContext('2d',{alpha:false})
function draw(seconds){
 const t=(seconds%duration+duration)%duration
 ctx.putImageData(new ImageData(printFrame(t,painting,assets),width,height),0,0)
 ctx.putImageData(new ImageData(writeCode(t,assets),width,paperHeight),0,height)
}
const query=new URLSearchParams(location.search).get('t')
const still=matchMedia('(prefers-reduced-motion: reduce)').matches
let seconds=query!==null?Number(query)/1000:still?14.5:0
draw(seconds)
if(query===null){
 let paused=still,start=performance.now(),timer
 function tick(now){
  seconds=((now-start)/1000+duration)%duration
  draw(seconds)
  timer=requestAnimationFrame(tick)
 }
 function toggle(){
  paused=!paused
  if(paused)cancelAnimationFrame(timer)
  else{start=performance.now()-seconds*1000;timer=requestAnimationFrame(tick)}
 }
 screen.onclick=toggle
 window.onkeydown=e=>{
  if(e.key===' '||e.key==='Enter'){e.preventDefault();toggle()}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   if(!paused)toggle()
   seconds=(seconds+duration+(e.key==='ArrowLeft'?-1:1))%duration
   draw(seconds)
  }
 }
 if(!paused)timer=requestAnimationFrame(tick)
}
window.__ready=true
