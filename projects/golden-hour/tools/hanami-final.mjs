import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {chromium} from 'playwright'
import {encode} from '../songs/hanami-final/Export.mjs'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const [mode='stills',...times]=process.argv.slice(2)
const out='renders/hanami-final/',path=out+'Golden Hour.html'
fs.mkdirSync(out+'checks',{recursive:true})
const read=name=>fs.readFileSync('songs/hanami-final/'+name,'utf8')
const src=Object.fromEntries(['Breeze.glsl','Lake.frag','Tree.vert','Print.frag'].map(f=>[f.split('.')[0],read(f)]))
const audio=out+'checks/score.m4a'
const song=process.env.GOLDEN_HOUR_FLAC
if (!song || !fs.existsSync(song)) throw Error("Set the recording environment variable to a local audio file.")
// Original source at 44.1 kHz. Strings swell at 166.45 s, 756 frames into the cut.
execFileSync('ffmpeg',['-v','error','-xerror','-y','-ss','153.85','-i',song,'-map','0:a:0','-t','25','-map_metadata','-1','-af','volume=-3dB,afade=t=in:d=0.27:curve=qsin,afade=t=out:st=23.5:d=1.5:curve=qsin','-c:a','aac','-b:a','320k','-movflags','+faststart',audio])
const clip=fs.readFileSync(audio).toString('base64')
const html='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Golden Hour | @worldsinwaveforms</title><style>*{margin:0}body{background:black;display:grid;place-items:center;min-height:100dvh}canvas{width:min(100vw,83.333333dvh);height:auto;cursor:pointer}button{position:fixed;bottom:4%;left:50%;transform:translateX(-50%);font:14px Consolas,monospace;background:#0a0b10e6;border:1px solid #664d43;color:#ffe3ca;padding:12px 20px;cursor:pointer;border-radius:3px}</style><canvas width="1080" height="1296" tabindex="0" role="button" aria-label="Cherry Blossom Garden. Click or Space to play or pause the garden. Arrow keys step through it."></canvas><button>Play golden hour</button><script>const score=new Audio("data:audio/mp4;base64,'+clip+'");const src='+JSON.stringify(src)+'\n'+['Type.js','Garden.js','Landscape.js','Wildlife.js','Shower.js','Player.js'].map(read).join('\n').replace('// PETALS MODULE',read('Petals.js'))+'</script></html>'
fs.writeFileSync(path,html)
if(mode==='html')process.exit()
const brave='C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe'
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||(fs.existsSync(brave)?brave:undefined),args:['--enable-webgl','--enable-unsafe-swiftshader']})
const p=await browser.newPage({viewport:{width:1080,height:1296}})
const errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
p.on('console',msg=>{if(msg.type()==='error'){console.error(msg.text());errors.push(msg.text())}})
const url=pathToFileURL(path).href
async function open(url){
 await p.goto(url)
 if(errors.length||!(await p.evaluate(()=>window.__ready)))throw Error('Player initialization failed')
}
try{
 if(mode==='movie'||mode==='proof'||mode==='test'){await open(url+'?t=0');await encode(p,read,out,mode)}
 else{
  await open(url+'?t=0'+(mode==='study'?'&study':''))
  for(let t of times.length?times:[0,1,3,5.4,6.4,9,11,13]){
   if(mode==='verify')await open(url+'?t='+Math.round(t*1000))
   else await p.evaluate(t=>render(t),Number(t))
   const file=out+'checks/'+(mode==='verify'?'v':'t')+t+'.png'; await p.screenshot({path:file});execFileSync('ffmpeg',['-v','error','-y','-i',file,'-vf','scale=450:540:flags=lanczos',file+'.small.png'])
  }
  console.log(await p.evaluate(()=>[gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),gl.getError()]))
 }
 if(errors.length)throw Error(errors.join('\n'))
}finally{await browser.close()}
if(mode==='movie'){
 for(const cut of ['Art','Reel']){
  const name='Golden Hour - '+cut+'.mp4'
  execFileSync('ffmpeg',['-v','error','-xerror','-y','-i',out+'checks/Visual-'+cut+'.mp4','-i',audio,'-map','0:v','-map','1:a','-c','copy','-movflags','+faststart',out+'checks/'+name])
  fs.renameSync(out+'checks/'+name,out+name)
 }
}
