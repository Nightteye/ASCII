function draw(frame){
 const t=frame/60,cam=camera(t)
 ctx.save();ctx.translate(0,76)
 ctx.beginPath();ctx.rect(0,0,1080,1110);ctx.clip()
 const aperture=scenery(t,cam)
 filament(t,cam,aperture)
 ctx.restore()
 panel(t)
}
const audio=document.querySelector('audio')
let last=-1
function loop(){
 const f=Math.min(2639,Math.floor(audio.currentTime*60))
 if(f!==last){draw(f);last=f}
 if(!audio.paused)requestAnimationFrame(loop)
}
canvas.onclick=()=>audio.paused?audio.play():audio.pause()
audio.onplay=loop
audio.onseeked=()=>{if(audio.paused)loop()}
window.onkeydown=e=>{
 if(e.code==='Space'){e.preventDefault();canvas.onclick()}
 if(e.key.startsWith('Arrow')){audio.pause();audio.currentTime=(audio.currentTime+(e.key==='ArrowRight'?1:-1)/60+44)%44}
}
draw(0)
window.__ready=true
