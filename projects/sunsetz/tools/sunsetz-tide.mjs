import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {chromium} from 'playwright'
import {encode} from '../songs/sunsetz-tide/Export.mjs'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const [mode='stills',...times]=process.argv.slice(2)
const out='renders/sunsetz-tide/',path=out+'Sunsetz.html'
fs.mkdirSync(out+'checks',{recursive:true})
const read=name=>fs.readFileSync('songs/sunsetz-tide/'+name,'utf8')
const src={current:read('Current.glsl')+'\n',ocean:[read('Dusk.glsl'),read('Sunlight.glsl'),read('Ocean.frag')].join('\n'),print:read('Print.frag')}
const song=process.env.SUNSETZ_FLAC
if (!song || !fs.existsSync(song)) throw Error("Set the recording environment variable to a local audio file.")
const sound=out+'checks/Sunsetz.m4a'
if(!fs.existsSync(sound)&&fs.existsSync(song)){
 execFileSync('ffmpeg',['-v','error','-xerror','-y','-ss','49.08','-i',song,'-map','0:a:0','-t','19.1','-map_metadata','-1','-af','volume=-2dB,afade=t=in:st=0:d=0.23,afade=t=out:st=17.48:d=1.62:curve=qsin','-c:a','aac','-b:a','288k','-movflags','+faststart',sound])
}
const clip=fs.existsSync(sound)?fs.readFileSync(sound).toString('base64'):''
const html='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Sunsetz | @worldsinwaveforms</title><style>*{margin:0}body{background:black;display:grid;place-items:center;min-height:100dvh}canvas{width:min(100vw,83.333333dvh);height:auto;cursor:pointer}button{position:fixed;bottom:4%;left:50%;transform:translateX(-50%);font:14px Consolas,monospace;background:#0a0b10e6;border:1px solid #664d43;color:#ffe3ca;padding:12px 20px;cursor:pointer;border-radius:3px}</style><canvas width="1080" height="1296" tabindex="0" role="button" aria-label="Sunsetz. Click or Space to play or pause the ocean. Arrow keys step through it."></canvas><button hidden>Play Sunsetz</button><script>const clip="'+clip+'";const src='+JSON.stringify(src)+'\n'+read('Breakers.js')+'\n'+read('sunsetz.js')+'</script></html>'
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
 if(mode==='movie'||mode==='proof'){await open(url+'?t=0');await encode(p,read,out,mode)}
 else{
  await open(url+'?t=0')
  for(let t of times.length?times:[0,1,3,5.4,6.4,9,11,13]){
   if(mode==='verify')await open(url+'?t='+Math.round(t*1000))
   else await p.evaluate(t=>render(t),Number(t))
   await p.screenshot({path:out+'checks/'+(mode==='verify'?'v':'t')+t+'.png'})
  }
  console.log(await p.evaluate(()=>[gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),gl.getError()]))
 }
 if(errors.length)throw Error(errors.join('\n'))
}finally{await browser.close()}
if(mode==='movie'&&clip)for(const cut of ['Art','Reel']){
 const name='Sunsetz - '+cut+'.mp4'
 execFileSync('ffmpeg',['-v','error','-xerror','-y','-i',out+'checks/'+name,'-i',sound,'-map','0:v:0','-map','1:a:0','-c','copy','-movflags','+faststart',out+name])
}


