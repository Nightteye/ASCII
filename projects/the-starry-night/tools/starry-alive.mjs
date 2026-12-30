import {execFileSync,spawn} from 'node:child_process'
import {once} from 'node:events'
import {fileURLToPath,pathToFileURL} from 'node:url'
import fs from 'node:fs'
import {chromium} from 'playwright'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const type=process.argv.includes('--type')
const dir='songs/starry-night/alive/',out='renders/starry-night/'+(type?'alive-type/':'alive/')
const [mode='stills',...args]=process.argv.slice(2).filter(x=>x!=='--type')
fs.mkdirSync(out+'checks',{recursive:true})
const source=fs.readFileSync(dir+'night.js','utf8').replaceAll('\r','')
const modules=['night','field','press','flight','paper','lettering'].map(f=>fs.readFileSync(dir+f+'.js','utf8')).join('\n')
const runtime='const source='+JSON.stringify(source)+';\nconst largerType='+type+';\n'+modules
const raw=(file,filter)=>execFileSync('ffmpeg',['-v','error','-i',dir+file,'-filter_threads','2','-vf',filter,'-f','rawvideo','-pix_fmt','rgb24','pipe:1'],{maxBuffer:8e6})
const paint=raw('../nocturne/full.jpg','format=gbrp,gblur=sigma=2.35:steps=3')
const ref=raw('../reference.png','format=gbrp,gblur=sigma=2:steps=3')
const movie=out+(type?'The Starry Night - Alive Type.mp4':'The Starry Night - Alive.mp4')
const html=out+'Alive.html'
fs.writeFileSync(html,'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>The Starry Night · Alive</title>'+
 '<style>body{margin:0;display:grid;place-items:center;height:100dvh;background:#020509}canvas{width:min(100vw,56.25dvh);height:auto;cursor:pointer}</style>'+
 '<canvas width="1080" height="1920" role="button" tabindex="0" aria-label="The Starry Night. Press Space or click to pause or resume. Use arrow keys to step."></canvas><script>'+
 runtime+'\nconst painting=Uint8Array.from(atob("'+paint.toString('base64')+'"),x=>x.charCodeAt(0));\n'+
 'const reference=Uint8Array.from(atob("'+ref.toString('base64')+'"),x=>x.charCodeAt(0));\n'+fs.readFileSync(dir+'watch.js','utf8')+'</script></html>')
if(mode==='html')process.exit()
const brave='C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe'
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||(fs.existsSync(brave)?brave:undefined),args:['--disable-gpu']})
const assets={}
try{
 const p=await browser.newPage({viewport:{width:1080,height:1920}})
 p.on('pageerror',err=>{throw err})
 const url=pathToFileURL(html).href
 await p.goto(url+'?t=0')
 await p.waitForFunction(()=>window.__ready)
 if(mode==='verify'){
  for(const time of [0,.75,3.2,8.25,14.5]){
   await p.goto(url+'?t='+roundTime(time))
   await p.waitForFunction(()=>window.__ready)
   await p.screenshot({path:out+'checks/browser-'+time+'.png'})
  }
 }else{
  for(const id of ['editor','footer','masks','glyphs','letters']){
   assets[id]=Buffer.from(await p.evaluate(id=>{
    let binary='',bytes=assets[id]
    for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192))
    return btoa(binary)
   },id),'base64')
  }
 }
}finally{await browser.close()}
function roundTime(t){return Math.round(1000*t)}
if(mode==='verify')process.exit()
const draw=new Function('paint','ref','assets',runtime+'\nprepare(paint,ref);return (t,weight)=>[printFrame(t,paint,assets,weight),writeCode(t,assets)]')(paint,ref,assets)
const frame=Buffer.alloc(1080*1920*4)
function grab(t,weight){
 const [scene,code]=draw(t,weight)
 frame.set(scene);frame.set(code,scene.byteLength)
 return frame
}
const input=['-v','error','-xerror','-y','-f','rawvideo','-pixel_format','rgba','-video_size','1080x1920','-framerate','60','-i','pipe:0','-an']
if(mode==='proofs'){
 for(const t of args.length?args.map(Number):[14.5]){
  for(const weight of [0,.36,undefined,.62]){
   execFileSync('ffmpeg',[...input,'-vf','crop=1080:1296:0:0,scale=480:576:flags=lanczos','-frames:v','1',out+'checks/proof-'+t+'-'+(weight??'final')+'.png'],{input:grab(t,weight)})
  }
 }
}else if(mode==='stills'){
 for(const t of args.length?args.map(Number):[0,.4,.8,1.5,2.5,4,6,8,10,14,19,21]){
  execFileSync('ffmpeg',[...input,'-frames:v','1',out+'checks/n'+t+'.png'],{input:grab(t)})
 }
}else if(mode==='movie'){
 const enc=spawn('ffmpeg',[...input,'-filter_threads','2','-vf','scale=out_color_matrix=bt709:flags=lanczos+accurate_rnd,format=yuv420p','-c:v','libx264','-threads','5','-crf','14','-preset','veryfast','-profile:v','high','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',out+'checks/partial.mp4'],{stdio:['pipe','ignore','inherit']})
 const end=once(enc,'exit')
 for(let i=0;i<1320;i++){
  if(!enc.stdin.write(grab(i/60)))await once(enc.stdin,'drain')
  if(i%60===0)console.log(i,Date.now())
 }
 enc.stdin.end()
 if((await end)[0])throw Error('FFmpeg failed')
 fs.renameSync(out+'checks/partial.mp4',movie)
}
