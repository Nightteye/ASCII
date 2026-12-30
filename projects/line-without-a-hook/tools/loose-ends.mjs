import fs from 'node:fs'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'
const src='songs/line-without-a-hook/',out='renders/line-without-a-hook/'
fs.mkdirSync(out,{recursive:true})
const args=process.argv.slice(2),frames=2640
const ff=(...a)=>execFileSync('ffmpeg',['-v','error','-y',...a],{maxBuffer:48e6})
if(args[0]==='--prepare'){
 const [,music,art]=args.splice(0,3)
 ff('-ss','136.56','-i',music,'-vn','-filter_complex','atrim=duration=44.08,asetpts=PTS-STARTPTS,asplit[a][b];[a]atrim=start=44,asetpts=PTS-STARTPTS[tail];[b]atrim=end=44,asetpts=PTS-STARTPTS[body];[tail][body]acrossfade=d=0.08:c1=tri:c2=tri,volume=-2dB','-ar','48000','-b:a','320k','-map_metadata','-1',out+'master-audio.m4a')
 const raw=ff('-i',art,'-vf','scale=640:640','-pix_fmt','rgb24','-f','rawvideo','-')
 fs.writeFileSync(out+'trace.rgb',raw)
}
const buf=ff('-i',out+'master-audio.m4a','-ac','1','-af','volume=2dB,lowpass=f=125','-ar','12000','-f','f32le','-')
let level=0
const env=Array.from({length:frames},(_,n)=>{
 let a=0
 for(let i=0;i<200;i++)a+=buf.readFloatLE((n*200+i)*4)**2
 return +(level=Math.max(.84*level,Math.min(1,4*Math.sqrt(a/200)))).toFixed(4)
})
const read=n=>fs.readFileSync(src+n+'.js','utf8').replaceAll('\r','')
const html=out+'LooseEnds.html'
fs.writeFileSync(html,`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Line Without a Hook | Loose Ends</title>
<style>body{margin:0;background:#000;height:100dvh;display:grid;place-items:center}canvas{height:min(100dvh,177.77778vw);cursor:pointer}</style>
<canvas width="1080" height="1920" aria-label="A line travels across a lake to a window reflected on the water. Click to play or pause."></canvas>
<audio preload="auto" loop src="data:audio/mp4;base64,${fs.readFileSync(out+'master-audio.m4a').toString('base64')}"></audio>
<script>const source=${JSON.stringify(read('LooseEnds'))},envelope=${JSON.stringify(env)},trace='${fs.readFileSync(out+'trace.rgb').toString('base64')}'
${['LooseEnds','Ink','Shore','Lake','Filament','Player'].map(read).join('\n')}
</script></html>`)
const brave='C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe'
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||(fs.existsSync(brave)?brave:undefined),args:['--disable-gpu','--disable-background-timer-throttling']})
try{
 async function open(){
  const page=await browser.newPage()
  page.on('pageerror',e=>{throw e})
  await page.goto(pathToFileURL(html).href)
  await page.waitForFunction(()=>window.__ready)
  return page
 }
 if(args[0]!=='--movie'){
  const page=await open()
  for(const s of args.length?args:[0,1,3,4,5,6,9,14,21,27,32,38,39.33,39.7,40,40.6,41,42,43,43.98]){
   const img=await page.evaluate(t=>{draw(Math.round(60*t));return canvas.toDataURL().split(',')[1]},+s)
   fs.writeFileSync(out+'still-'+s+'.png',Buffer.from(img,'base64'))
  }
 }else{
  const pages=await Promise.all(Array.from({length:4},open))
  const enc=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','60','-c:v','mjpeg','-i','-','-i',out+'master-audio.m4a','-map','0:v','-map','1:a','-vf','scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p','-c:v','h264_nvenc','-preset','p6','-tune','hq','-rc','vbr','-cq','14','-b:v','0','-maxrate','65M','-bufsize','100M','-bf','3','-g','120','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-c:a','copy','-movflags','+faststart',out+'008-Line-Without-a-Hook.mp4'],{stdio:['pipe','inherit','inherit']})
  const done=once(enc,'exit')
  const capture=i=>pages[i%pages.length].evaluate(i=>{draw(i);return canvas.toDataURL('image/jpeg',.995).split(',')[1]},i)
  const q=pages.map((_,i)=>capture(i))
  for(let i=0;i<frames;i++){
   const data=Buffer.from(await q.shift(),'base64')
   if(i+pages.length<frames)q.push(capture(i+pages.length))
   if(!enc.stdin.write(data))await once(enc.stdin,'drain')
   if(i%240===0)console.log(i,Date.now())
  }
  enc.stdin.end()
  if((await done)[0])throw Error('Encoding failed')
 }
}finally{await browser.close()}

