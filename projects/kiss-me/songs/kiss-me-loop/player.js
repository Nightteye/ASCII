function panel(b) {
  const c=ctx
  function text(s,x,y,color,weight=false,size=20) {
    c.fillStyle=color;c.font=(weight?'bold ':'')+size+'px Consolas, monospace';c.fillText(s,x,y)
  }
  c.fillStyle='#07070c';c.fillRect(0,1240,W,680)

  text('MilkyTwilight.js',84,1273,'#b4b4c5')
  let y=1301,prev
  const count=b>=73?0:max(0,b-1)
  if(b>=73)b=0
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
  text('Kiss Me   /   Sixpence None the Richer',566,51,'#dadbe5',false,21)
}

const score=source.split('\n')
const pages=[[0,'unfold','follow'],[5,'follow','treehouse'],[9,'treehouse','swing'],[16,'swing','blossom'],[22,'blossom','trail'],[27,'trail','twilight'],[33,'twilight','breeze'],[40,'breeze','moonlight'],[46,'moonlight','fireflies'],[51,'fireflies','sparkle'],[58,'sparkle','kiss'],[65,'kiss','home']]
function draw(i){
  const t=i/60,phase=t>42?max(-.66,t-44.4):t
  const m=mapPose(phase),f=trail(t).inGrass,a=home(t)
  g.setTransform(.5,0,0,.5,0,0)
  g.lineCap=g.lineJoin='round'
  fill(0,0,W,H,'black')
  if(t<20.5||a>0){
    fade(1,()=>{
      paperMap(phase,m)
      fade(ease(19.82,17.64,phase),()=>treeScene(phase,m))
    })
  }
  if(t>17.4&&t<40)fade(f,()=>field(t))
  print(a>0&&a<1?a:0)
  ctx.save();ctx.beginPath();ctx.rect(0,78,W,H);ctx.clip();ctx.translate(0,78)
  const wrap=ease(41,43.2,t)
  stardust(t,(1-wrap)*(.65-.38*m.enter))
  if(wrap>0)stardust(t-44.4,.65*wrap)
  treeLight(phase,m)
  if(t>17.4&&a<1)dance(t,envelope[i])
  if(t<32.4||a===1)routeLight(phase,m,t<32.4?1:ease(-.66,-.28,phase))
  ctx.restore()
  panel(max(0,(t-.265)/.6))
}
const song=document.querySelector('audio')
const params=new URLSearchParams(location.search)
const index=t=>max(0,min(envelope.length-1,Math.round(t*60)||0))
let prev=index(+params.get('t'))
draw(prev)
window.__ready=true
if(!params.has('t')){
  function tick(){
    const i=index(song.currentTime)
    if(i!==prev){draw(i);prev=i}
    if(!song.paused)requestAnimationFrame(tick)
  }
  song.onplay=tick
  song.onseeked=()=>{if(song.paused)tick()}
  canvas.onclick=()=>song.paused?song.play():song.pause()
  window.onkeydown=e=>{
    if(e.code==='Space'){e.preventDefault();canvas.click()}
    if(e.key.startsWith('Arrow')){
      e.preventDefault();song.pause()
      song.currentTime=index(song.currentTime+(e.key==='ArrowLeft'?-1:1)/60)/60
    }
  }
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)song.play().catch(()=>{})
}
