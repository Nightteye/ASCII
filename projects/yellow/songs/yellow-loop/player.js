const score=source.split('\n')
const pages=[
 [0,'unwind','ignition'],[5,'galaxy','incline'],[10,'incline','expand'],
 [15,'expand','gather'],[20,'write','gather'],[23,'write','pen'],
 [27,'pen','shimmer'],[30,'horizon','tide'],[33,'horizon','swell'],
 [36,'swell','reflection'],[39,'reflection','sunset'],
 [42,'sunset','home'],[46,'home','afterglow']
]
function panel(b) {
  const c=ctx
  function text(s,x,y,color,weight=false,size=20) {
    c.fillStyle=color;c.font=(weight?'bold ':'')+size+'px Consolas, monospace';c.fillText(s,x,y)
  }
  c.fillStyle='#07070c';c.fillRect(0,1240,W,680)

  text('score.js',84,1273,'#b4b4c5')
  let y=1301,prev
  const count=b
  if(b>=51)b=0
  const [start,...names]=pages.findLast(([n])=>n<=b)
  for(const name of names){
    const first=score.findIndex(line=>line.startsWith('function '+name+'('))
    const last=score.indexOf('}',first)
    const index=floor(b-start)
    if(prev!==undefined){
      if(first>prev+1)text('...',136,y,'#7d7d92')
      y+=27
    }
    prev=last
    for(let j=first;j<=last;j++){
      const active=j===first+1+index%(last-first-1) && name===names[floor((b-start)/3)%2]
      if(active){
        c.fillStyle='#1c1d2a';c.fillRect(0,y-20,W,27)
        text('>',59,y,'#f5e7bc')
      }
      text(String(j+1).padStart(3),82,y,'#6c6e83')
      text(score[j],138,y,active?'#fffcef':'#cdd0df',active)
      y+=27
    }
  }
  c.fillStyle='#000';c.fillRect(0,0,W,76)
  text('bar '+(floor(count/4)+1)+'   beat '+(floor(count)%4+1),72,51,'#dadbe5',false,21)
  text('Yellow   /   Coldplay',766,51,'#dadbe5',false,21)
}
function draw(i) {
  const t=i/60
  let k=0
  while(k<beats.length-2&&t>=beats[k+1])k++
  const b=k+clip((t-beats[k])/(beats[k+1]-beats[k]))
  // Let the title linger, then fit the ocean and return to the next phrase.
  const scene=b<=29?b:b+13.25*((b-29)/22)**1.4
  stage(scene,...bands[i],t)
  panel(b>=51.83?0:b)
}
const song=document.querySelector('audio')
const art=new Image()
art.src=coverUrl
async function ready() {
  await Promise.all([art.decode(),document.fonts.ready])
  prepare()
  const params=new URLSearchParams(location.search)
  const index=t=>max(0,min(bands.length-1,Math.round(t*60)||0))
  const frozen=params.has('t')
  let prev=index(+params.get('t'))
  draw(prev)
  window.capture=i=>{draw(i);return canvas.toDataURL('image/jpeg',.992).split(',')[1]}
  window.__ready=true
  if(frozen)return
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  function tick() {
    const i=index(song.currentTime)
    if(i!==prev){draw(i);prev=i}
    if(!song.paused)requestAnimationFrame(tick)
  }
  song.onplay=tick
  song.onseeked=()=>{if(song.paused)tick()}
  song.loop=true
  const toggle=()=>song.paused?song.play():song.pause()
  canvas.onclick=toggle
  window.onkeydown=e=>{
    if(e.code==='Space'){e.preventDefault();toggle()}
    if(e.key.startsWith('Arrow')){
      e.preventDefault();song.pause()
      song.currentTime=index(song.currentTime+(e.key==='ArrowLeft'?-1:1)/60)/60
    }
  }
  if(!reduced.matches)song.play().catch(()=>{})
}
ready()

