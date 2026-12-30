import {world} from './world'
import {release,ease} from '../songs/505/score'
const score=__TAKE__
import cues from 'virtual:excerpts'
const params=new URLSearchParams(location.search)
const full=params.has('export')
const width=full?1080:720
const canvas=document.querySelector('canvas')!
canvas.width=width; canvas.height=width*16/9
const ctx=canvas.getContext('2d',{alpha:false})!
ctx.scale(width/1080,width/1080)
ctx.imageSmoothingQuality="high"
const music=await fetch('/session/music.json').then(r=>r.json())
const total=music.frames, fps=music.fps
const render=await world(width,Number(params.get('weight')??1.5))
function text(s:string,x:number,y:number,size:number,color:string,bold=false){
  ctx.font=(bold?'bold ':'')+size+'px Consolas, monospace'
  ctx.fillStyle=color
  ctx.fillText(s,x,y)
}

// Keep neighbouring functions in view. Only the active row changes on a beat.
const pages = [
  ['surface','approach'], ['ripple','braid'],
  ['orbit','echo'], ['echo','release'], ['braid','returnPath'],
  ['surface','release']
]
function codePanel(f:number){
  const cue=cues.filter(c=>c.f<=f).at(-1)!
  const page=pages[f<380?0:f<844?1:f<1580?2:f<1740?3:f<2060?4:5]
  const step=cue.name==='approach'?(f<264?0:f<320?1:f<360?2:3):
    Math.floor((f-cue.f)/(f<1580?25.6:48))%cue.statements.length
  const line=cue.first+cue.statements[step]
  ctx.fillStyle='#07070c';ctx.fillRect(0,1242,1080,678)
  ctx.fillStyle='#2b2b39';ctx.fillRect(0,1242,1080,1)
  text('score.ts',84,1273,20,'#b4b4c5')
  let y=1301,prev=-1
  for(const name of page){
    const section=cues.find(c=>c.name===name)!
    if(prev!==-1){
      if(section.first>prev+1)text('...',136,y,20,'#7d7d92')
      y+=27
    }
    prev=section.first+section.code.length
    section.code.forEach((source,i)=>{
      const row=section.first+i,active=row===line
      if(active){
        ctx.fillStyle='#1c1d2a';ctx.fillRect(0,y-20,1080,27)
        text('>',59,y,20,'#f5e7bc')
      }
      text(String(row+1).padStart(3),82,y,20,'#6c6e83')
      ctx.save()
      if(active){ctx.shadowColor='#fef2bf99';ctx.shadowBlur=7}
      text(source,138,y,20,active?'#fffcef':'#cdd0df',active)
      ctx.restore()
      y+=27
    })
  }
  const n=Math.floor((f/fps-6)/.427)+16
  ctx.save()
  ctx.shadowColor='#000';ctx.shadowBlur=6
  ctx.fillStyle='#000';ctx.fillRect(0,0,1080,76)
  text(f<1580?'bar '+Math.floor(1+n/4)+'   beat '+(n%4+1):'guitar outro',72,51,21,'#dadbe5')
  text('505   /   Arctic Monkeys',731,51,21,'#dadbe5')

  ctx.restore()
}
function art(t:number,bass:number,high:number){
  const img=render(t,bass,high)
  ctx.drawImage(img,0,0,1080,1280)
  ctx.save()
  ctx.globalCompositeOperation='screen'
  ctx.filter='blur('+Math.round(width*.009)+'px)'
  ctx.globalAlpha=.13
  ctx.drawImage(img,0,0,1080,1280)
  ctx.restore()
}
function draw(f:number){
  const t=f/fps
  const high=music.high[f%total],bass=music.bass[f%total]
  ctx.save()
  ctx.beginPath();ctx.rect(0,0,1080,1280);ctx.clip()
  art(t,bass,high)
  if(t>5.88&&t<6.25){
    ctx.fillStyle='rgba(255,225,170,'+(.14*ease((t-5.88)/.12)*(1-ease((t-6)*4)))+')'
    ctx.fillRect(0,0,1080,1280)
  }
  ctx.restore()
  codePanel(f)
  const {fade}=release(t)
  if(fade>0){ctx.fillStyle="rgba(0,0,0,"+fade+")";ctx.fillRect(0,0,1080,1920)}
}
await document.fonts.ready
const audio=document.querySelector('audio')!
const button=document.querySelector('button')!
const slider=document.querySelector('input')!
const output=document.querySelector('output')!
const loop=document.querySelector('select')!
let last=-1
function show(f:number){
  if(last===f)return
  draw(f);last=f;slider.value=String(f);output.value=(f/fps).toFixed(2)+'s'
}
function tick(){
  if(audio.paused)return
  if((end<total&&audio.currentTime>=end/fps)||audio.currentTime<start/fps-.001)audio.currentTime=start/fps
  show(Math.min(total-1,Math.floor(audio.currentTime*fps)))
  requestAnimationFrame(tick)
}
let start=0,end=total
audio.onended=()=>{audio.currentTime=0;show(0)}
loop.onchange=()=>{
  const [a,b]=loop.value.split(',').map(Number)
  start=a;end=b
  slider.min=String(a);slider.max=String(b-1)
  audio.currentTime=a/fps;show(a)
}
window.onkeydown=e=>{
  if(e.target===loop||e.target===slider)return
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault()
    audio.pause()
    const frame=Math.min(end-1,Math.max(start,last+(e.key==='ArrowLeft'?-1:1)))
    audio.currentTime=frame/fps;show(frame)
  }
}
button.onclick=()=>audio.paused?void audio.play():audio.pause()
audio.onplay=()=>{button.textContent='Pause';tick()}
audio.onpause=()=>{button.textContent='Play'}
slider.oninput=()=>{audio.pause();audio.currentTime=+slider.value/fps;show(+slider.value)}
show(Math.max(0,Math.min(total-1,Math.round(Number(params.get('t'))*fps))))
Object.assign(window,{capture:(frame:number)=>{
  draw(frame)
  return canvas.toDataURL('image/png').split(',')[1]
}})

