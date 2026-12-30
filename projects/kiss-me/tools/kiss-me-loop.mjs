import fs from 'node:fs'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'
const args=process.argv.slice(2)
const out='renders/kiss-me-loop/',src='songs/kiss-me-loop/'
fs.mkdirSync(out,{recursive:true})
function run(...args) {
  return execFileSync('ffmpeg',['-v','error','-xerror','-y',...args],{maxBuffer:24e6})
}
if(args[0]==='--audio'){
  // Keep the instrumental tail playing through frame zero. The pickup
  // takes over on the downbeat, before the first vocal.
  const n=2664*800, buf=run('-ss','69.729771','-t','45.3','-i',args[1],
    '-vn','-ar','48000','-ac','2','-f','f32le','-')
  const samples=new Float32Array(buf.buffer,buf.byteOffset,buf.length/4)
  for(let i=0;i<n;i++){
    const u=Math.max(0,Math.min(1,(i/48000-.18)/.48))
    const theta=u*u*(3-2*u)*Math.PI/2
    for(let j=2*i;j<=2*i+1;j++){
      const continuation=u<1?samples[j+2*n]*Math.cos(theta):0
      samples[j]=.94*(continuation+samples[j]*Math.sin(theta))
    }
  }
  fs.writeFileSync(out+'loop.f32',buf.subarray(0,n*8))
  run('-f','f32le','-ar','48000','-ac','2','-i',out+'loop.f32',
    '-c:a','aac','-b:a','320k','-movie_timescale','48000',out+'kiss-me.m4a')
  process.exit()
}

const music=fs.readFileSync(out+'kiss-me.m4a').toString('base64')
const pcm=run('-i',out+'kiss-me.m4a','-ac','1','-ar','12000','-f','f32le','-')
const data=new Float32Array(pcm.buffer,pcm.byteOffset,pcm.length/4)
let power=0
const envelope=Array.from({length:2664},(_,i)=>{
  let e=0
  for(let j=i*200;j<i*200+200;j++)e+=data[j]**2
  power+=.23*(Math.min(1,Math.sqrt(e/16))-power)
  return +power.toFixed(3)
})
const read=name=>fs.readFileSync(src+name+'.js','utf8').replaceAll('\r','')
const file=out+'KissMe.html'
fs.writeFileSync(file,`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Kiss Me / Sixpence None the Richer</title>
<style>body{margin:0;background:black;display:grid;place-items:center;height:100dvh}canvas{height:min(100dvh,177.77778vw);cursor:pointer;display:block}</style>
<canvas width="1080" height="1920" aria-label="A folded map leads to a moonlit dance among fireflies. Click or press Space to play or pause. Arrow keys step by one frame."></canvas>
<audio src="data:audio/mp4;base64,${music}" preload="auto" loop></audio>
<script>const source=${JSON.stringify(read('MilkyTwilight'))}, envelope=${JSON.stringify(envelope)}
${['MilkyTwilight','print','map','oak','field','return','dance','player'].map(read).join('\n')}
</script></html>`)
const brave='C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe'
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||(fs.existsSync(brave)?brave:undefined),args:['--disable-gpu']})
try{
 async function open(){
  const page=await browser.newPage()
  page.on('pageerror',err=>console.error(err))
  await page.goto(pathToFileURL(file).href+'?t=0')
  await page.waitForFunction(()=>window.__ready,null,{timeout:8000})
  return page
 }
 if(args[0]!=='--movie'){
  const page=await open()
  for(const t of args.length?args:[0,1.7,3,5,9,13,16,18,20,23,27,31,34,36,39,41,43]){
    const img=await page.evaluate(s=>{draw(Math.round(s*60));return canvas.toDataURL().split(',')[1]},+t)
    fs.writeFileSync(out+'still-'+t+'.png',Buffer.from(img,'base64'))
  }
 }else{
  const silent=out+'kiss-me-instagram.mp4'
  const pages=await Promise.all(Array.from({length:3},open))
  const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','60','-c:v','mjpeg','-i','-',
    '-vf','scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
    '-c:v','libx264','-preset','veryfast','-crf','13','-maxrate','55M','-bufsize','85M',
    '-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-movflags','+faststart',silent],{stdio:['pipe','inherit','inherit']})
  const done=once(ff,'exit')
  const capture=i=>pages[i%3].evaluate(i=>{draw(i);return canvas.toDataURL('image/jpeg',.992).split(',')[1]},i)
  const queue=pages.map((_,i)=>capture(i))
  for(let i=0;i<2664;i++){
    const frame=Buffer.from(await queue.shift(),'base64')
    if(i+3<2664)queue.push(capture(i+3))
    if(!ff.stdin.write(frame))await once(ff.stdin,'drain')
    if(i%300===0)console.log('frame',i)
  }
  ff.stdin.end()
  if((await done)[0])throw Error('Encoding failed')
  run('-i',silent,'-i',out+'kiss-me.m4a','-map','0:v','-map','1:a','-c','copy','-movflags','+faststart',out+'kiss-me-master.mp4')
 }
}finally{await browser.close()}
