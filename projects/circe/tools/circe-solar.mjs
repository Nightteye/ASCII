import {fileURLToPath} from 'node:url'
import fs from 'node:fs'
import {spawn,execFileSync} from 'node:child_process'
import {chromium} from 'playwright'
import {once} from 'node:events'
const dir='renders/circe-solar/'
fs.mkdirSync(dir,{recursive:true})
const raw=execFileSync('ffmpeg',['-v','error','-i','renders/circe/music.wav','-ac','1','-f','f32le','-'],{maxBuffer:10e6})
const pcm=new Float32Array(raw.buffer,raw.byteOffset,raw.length/4)
let lo=0, bass=0, air=0
const bands=Array.from({length:1800},(_,i)=>{
 let low=0,hi=0
 for(let j=i*800;j<i*800+800;j++){
   lo+=.017*(pcm[j]-lo)
   low+=lo*lo
   hi+=(pcm[j]-(pcm[j-1]||0))**2
 }
 bass+=.24*(Math.min(1,Math.sqrt(low/21))-bass)
 air+=.18*(Math.min(1,Math.sqrt(hi/1.8))-air)
 return [bass,air]
})
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH,args:['--enable-gpu']})
try{
const p=await browser.newPage()
p.on('pageerror',console.error)
const code=fs.readFileSync('tools/circe-original.js','utf8')
await p.route('http://localhost:7854/**',route=>{
 const name=new URL(route.request().url()).pathname.slice(1)
 if(['three.module.js','three.core.js'].includes(name))return route.fulfill({path:fileURLToPath(new URL(name,import.meta.resolve('three'))),contentType:'text/javascript'})
 return route.fulfill({body:'<canvas width="1080" height="1920"></canvas>',contentType:'text/html'})
})
await p.goto('http://localhost:7854/')
await p.evaluate(async()=>{window.T=await import('/three.module.js')})
let logCount=0;p.on("console",m=>{if(logCount++<4)console.log(m.text().slice(0,500))})
await p.addScriptTag({content:code})
await p.evaluate(async ([img,src])=>{window.art=new Image();art.src=img;await art.decode();setup(src)},['data:image/png;base64,'+fs.readFileSync('renders/circe/cover.png').toString('base64'),code])
const frame=async i=>Buffer.from(await p.evaluate(args=>draw(...args),[i,...bands[i]]),'base64')
if(!process.argv.includes('--movie')){
 fs.mkdirSync(dir+'work/',{recursive:true})
 for(const i of process.argv.slice(2).map(Number))fs.writeFileSync(dir+'work/'+i+'.jpg',await frame(i))
}else{
 const enc=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','60','-c:v','mjpeg','-i','-','-vf','scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','fast','-crf','14','-maxrate','50M','-bufsize','75M','-threads','8','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-movflags','+faststart',dir+'002-Circe-silent.mp4'],{stdio:['pipe','inherit','inherit']})
 const done=once(enc,'exit')
 for(let i=0;i<1800;i++){
   if(!enc.stdin.write(await frame(i)))await once(enc.stdin,'drain')
   if(i%120===0)console.log(i,new Date().toISOString())
 }
 enc.stdin.end()
 if((await done)[0])throw Error('encode failed')
 // Reuse the original-speed cut's encoded audio including its fade.
 execFileSync('ffmpeg',['-v','error','-y','-i',dir+'002-Circe-silent.mp4','-i','renders/circe/music.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','320k','-movflags','+faststart',dir+'002-Circe.mp4'])
}
}finally{await browser.close()}






