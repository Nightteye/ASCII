import fs from 'node:fs'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'
const args=process.argv.slice(2)
const out='renders/garland/',src='songs/garland/'
fs.mkdirSync(out,{recursive:true})
function run(...args) {
  return execFileSync('ffmpeg',['-v','error','-xerror','-y',...args],{maxBuffer:24e6})
}
const audio=args.find(a=>a.startsWith('--input='))?.slice(8)
if(audio)run('-ss','27.95','-t','44.45','-i',audio,'-vn','-map_metadata','-1','-af','afade=t=in:d=0.025,afade=t=out:st=44.22:d=0.23','-c:a','aac','-b:a','320k',out+'noel.m4a')
if(!fs.existsSync(out+'noel.m4a'))throw Error('Prepare local audio with the repository prepare.mjs first.')
if(args.includes('--audio-only'))process.exit(0)
const pcm=run('-i',out+'noel.m4a','-af','lowpass=f=110','-ar','12000','-ac','1','-f','f32le','-')
const samples=new Float32Array(pcm.buffer,pcm.byteOffset,pcm.length/4)
let v=0
const envelope=Array.from({length:2667},(_,n)=>{
 let r=0
 for(let k=n*200;k<n*200+200;k++)r+=(samples[k]||0)**2
 return v=Math.max(v*.8,Math.min(1,Math.sqrt(r/200)*3))
})
const music=fs.readFileSync(out+'noel.m4a').toString('base64')
const read=name=>fs.readFileSync(src+name+'.js','utf8').replaceAll('\r','')
const file=out+'Noel.html'
fs.writeFileSync(file,`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Last Christmas / Wham!</title>
<style>body{margin:0;background:black;display:grid;place-items:center;height:100dvh}canvas{height:min(100dvh,177.77778vw);cursor:pointer;display:block}</style>
<canvas width="1080" height="1920" aria-label="A flight through a snowy village. Click or press Space to play or pause. Arrow keys step by one frame."></canvas>
<audio src="data:audio/mp4;base64,${music}" preload="auto" loop></audio>
<script>const source=${JSON.stringify(read('Noel'))}, envelope=${JSON.stringify(envelope)}
${['Noel','type','valley','panel','village','flight','gifts','passage','square','player'].map(read).join('\n')}
</script></html>`)
const brave='C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe'
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||(fs.existsSync(brave)?brave:undefined),args:['--disable-gpu']})
try{
 async function open(){
  const page=await browser.newPage()
  page.on('pageerror',err=>{throw err})
  await page.goto(pathToFileURL(file).href+'?t=0')
  await page.waitForFunction(()=>window.__ready,null,{timeout:8000})
  return page
 }
 if(args[0]!=='--movie'){
  const page=await open()
  for(const t of args.some(a=>!isNaN(+a))?args.filter(a=>!isNaN(+a)):[0,2,4,6,8,10,12,14,16,18,20,22,24,26,27,28,29,29.9]){
    const img=await page.evaluate(s=>{draw(Math.round(s*60));return canvas.toDataURL().split(',')[1]},+t)
    fs.writeFileSync(out+'still-'+t+'.png',Buffer.from(img,'base64'))
  }
 }else{
  const silent=out+'Noel-instagram.mp4'
  const pages=await Promise.all(Array.from({length:3},open))
  const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','60','-c:v','mjpeg','-i','-',
    '-vf','scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
    '-c:v','libx264','-preset','veryfast','-crf','13','-maxrate','55M','-bufsize','85M',
    '-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-movflags','+faststart',silent],{stdio:['pipe','inherit','inherit']})
  const done=once(ff,'exit')
  const capture=i=>pages[i%3].evaluate(i=>{draw(i);return canvas.toDataURL('image/jpeg',.992).split(',')[1]},i)
  const queue=pages.map((_,i)=>capture(i))
  for(let i=0;i<2667;i++){
    const frame=Buffer.from(await queue.shift(),'base64')
    if(i+3<2667)queue.push(capture(i+3))
    if(!ff.stdin.write(frame))await once(ff.stdin,'drain')
    if(i%300===0)console.log('frame',i)
  }
  ff.stdin.end()
  if((await done)[0])throw Error('Encoding failed')
  run('-i',silent,'-i',out+'noel.m4a','-map','0:v','-map','1:a','-c','copy','-movflags','+faststart',out+'Noel-master.mp4')
 }
}finally{await browser.close()}
























