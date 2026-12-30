const song=document.querySelector('audio'),param=new URLSearchParams(location.search)
const reduce=matchMedia('(prefers-reduced-motion: reduce)');let last=-1
function tick(){
 let n=Math.min(2666,Math.floor(song.currentTime*60))
 if(!reduce.matches&&last!==n){draw(n);last=n}
 if(!reduce.matches&&!song.paused)requestAnimationFrame(tick)
}
function toggle(){if(song.paused)song.play();else song.pause()}
song.onplay=tick;song.onseeked=()=>{if(song.paused)tick()}
canvas.onclick=toggle
onkeydown=e=>{if(e.code==='Space'){e.preventDefault();toggle()}
 if(e.key.startsWith('Arrow')){song.pause();song.currentTime+=e.key==='ArrowLeft'?-1/60:1/60}}
draw(Math.round(Number(param.get('t'))*.06))
window.__ready=true

