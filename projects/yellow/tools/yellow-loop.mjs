import fs from 'node:fs'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'
const out='renders/yellow-loop/',src='songs/yellow-loop/'
const args=process.argv.slice(2),count=2158
const run=(...a)=>execFileSync('ffmpeg',['-v','error','-y',...a],{maxBuffer:20e6})
fs.mkdirSync(out+'work',{recursive:true})
if(args.includes('--prepare')){
  const j=args.indexOf('--prepare')
  if(args[j+1]!==out+'cover.png')fs.copyFileSync(args[j+1],out+'cover.png')
  const input=args[j+2]
  // 52 beats. The first 140 ms continue directly from the last sample.
  // Blend on the instrumental pickup, before the vocal entrance.
  const raw=run('-xerror','-ss','29.120','-t','43','-i',input,'-vn',
    '-ar','48000','-ac','2','-f','f32le','-')
  const stereo=new Float32Array(raw.buffer,raw.byteOffset,raw.length/4)
  const start=5*48000-129  // near a stereo zero crossing
  const samples=count*800, loop=new Float32Array(samples*2)
  for(let i=0;i<samples;i++){
    const u=Math.min(1,Math.max(0,(i-6720)/11040))
    const a=u*u*(3-2*u)*Math.PI/2
    for(let c=0;c<2;c++){
      const j=(start+i)*2+c
      const tail=u<1?stereo[j+samples*2]*Math.cos(a):0
      loop[i*2+c]=.92*(tail+stereo[j]*Math.sin(a))
    }
  }
  fs.writeFileSync(out+'work/loop.f32',Buffer.from(loop.buffer))
  run('-f','f32le','-ar','48000','-ac','2','-i',out+'work/loop.f32',
    '-c:a','pcm_s24le',out+'cut.wav')
  // Retain the original audio envelope in the unedited middle scenes.
  run('-xerror','-ss','34.120','-t',String(count/60),'-i',input,'-vn',
    '-ar','48000','-c:a','pcm_s24le',out+'work/motion.wav')
  run('-i',out+'cut.wav','-c:a','aac','-b:a','320k','-movie_timescale','48000',out+'yellow.m4a')
}
const buf=run('-i',out+'work/motion.wav','-ac','1','-f','f32le','-')
const pcm=new Float32Array(buf.buffer,buf.byteOffset,buf.length/4)
let bass=0,treble=0,lo=0
const bands=Array.from({length:count},(_,i)=>{
  let a=0,b=0
  for(let j=i*800;j<(i+1)*800;j++){
    lo+=.023*(pcm[j]-lo)
    a+=lo*lo;b+=(pcm[j]-(pcm[j-1]||0))**2
  }
  bass+=.25*(Math.min(1,Math.sqrt(a/31))-bass)
  treble+=.25*(Math.min(1,Math.sqrt(b/1.5))-treble)
  return [+bass.toFixed(4),+treble.toFixed(4)]
})
// Ease the spectral envelopes across the wrap for the leading spark.
for(let i=0;i<10;i++){
  const f=i/10
  bands[i]=bands[i].map((v,j)=>v*f+bands[count-1][j]*(1-f))
}
// Count from the first downbeat of the first verse.
const beats=Array.from({length:53},(_,i)=>+(.089+i*.6915).toFixed(5))
const read=f=>fs.readFileSync(src+f+'.js','utf8').replaceAll('\r','')
const data=f=>fs.readFileSync(out+f).toString('base64')
const file=out+'Yellow.html'
fs.writeFileSync(file,`<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Yellow • ASCII</title>
<style>body{margin:0;background:black;display:grid;place-items:center;height:100dvh}canvas{height:min(100dvh,177.77778vw);cursor:pointer;display:block}</style>
<canvas width="1080" height="1920" aria-label="Yellow in animated ASCII. Press Space or click to play or pause. Arrow keys step through frames."></canvas>
<audio loop preload="auto" src="data:audio/mp4;base64,${data('yellow.m4a')}"></audio>
<script>
const source=${JSON.stringify(read('score'))}
const coverUrl="data:image/png;base64,${data('cover.png')}"
const beats=${JSON.stringify(beats)},bands=${JSON.stringify(bands)}
${['score','sky','galaxy','ocean','player'].map(read).join('\n')}
</script></html>`)
if(args.includes('--prepare'))process.exit(0)
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH,args:['--disable-gpu']})
try{
 const page=await browser.newPage({viewport:{width:1080,height:1920}})
 let err
 page.on('pageerror',e=>{console.error(e);err=e})
 page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,200))})
 const url=pathToFileURL(file).href
 const open=async t=>{
   await page.goto(url+'?t='+t)
   await page.waitForFunction(()=>window.__ready,null,{timeout:6000})
   if(err)throw err
 }
 if(!args.includes('--movie')) {
   const times=args.length?args:[0,.08,.38,.92,1.64,2.2,4,7.5,13,15.85,17.5,21,22.15,22.8,23.5,24.33,26,31,35.48]
   await open(times[0])
   for(const t of times){
     if(t!==times[0])await page.evaluate(t=>draw(Math.min(bands.length-1,Math.round(t*60))),Number(t))
     await page.screenshot({path:out+'work/'+t+'.png'})
   }
   await page.emulateMedia({reducedMotion:'reduce'})
   await page.goto(url)
   await page.waitForFunction(()=>window.__ready)
   if(!await page.evaluate(()=>document.querySelector('audio').paused))throw Error('reduced motion')
   await page.keyboard.press('Space')
   await page.waitForFunction(()=>document.querySelector('audio').currentTime>.1)
   await page.keyboard.press('Space')
   if(err)throw err
   console.log('Player OK')
 } else {
   await open(0)
   // Independent pages let the next poses render while the encoder drains.
   const pages=[page]
   for(let j=1;j<3;j++){
     const worker=await browser.newPage({viewport:{width:1080,height:1920}})
     worker.on('pageerror',e=>{err=e})
     await worker.goto(url+'?t=0')
     await worker.waitForFunction(()=>window.__ready)
     pages.push(worker)
   }
   const silent=out+'yellow-instagram.mp4'
   const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','60','-c:v','mjpeg','-i','-',
     '-vf','scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
     '-c:v','libx264','-crf','14','-preset','fast','-maxrate','56M','-bufsize','90M',
     '-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-movflags','+faststart',silent],{stdio:['pipe','inherit','inherit']})
   const done=once(ff,'exit')
   const capture=i=>pages[i%pages.length].evaluate(i=>window.capture(i),i)
   const pending=pages.map((_,i)=>capture(i))
   for(let i=0;i<count;i++){
     const jpeg=Buffer.from(await pending.shift(),'base64')
     if(err)throw err
     if(i+pages.length<count)pending.push(capture(i+pages.length))
     if(!ff.stdin.write(jpeg))await once(ff.stdin,'drain')
     if(i%120===0)console.log(i,new Date().toISOString())
   }
   ff.stdin.end()
   if((await done)[0])throw Error('Video encode failed')
   run('-i',silent,'-i',out+'yellow.m4a','-map','0:v','-map','1:a','-c','copy','-movie_timescale','48000','-movflags','+faststart',out+'yellow-master.mp4')
 }
}finally{await browser.close()}



