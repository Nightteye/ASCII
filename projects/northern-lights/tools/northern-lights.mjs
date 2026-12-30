import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {chromium} from 'playwright'
import {encode} from '../songs/northern-lights/Export.mjs'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const [mode='stills',...times]=process.argv.slice(2)
const out='renders/northern-lights/',path=out+'Northern Lights.html'
fs.mkdirSync(out+'checks',{recursive:true})
const read=name=>fs.readFileSync('songs/northern-lights/'+name,'utf8').replaceAll('\r','')
const src={Aurora:read('Aurora.glsl'),Vertex:read('Rays.vert'),Rays:read('Rays.frag'),Sky:read('Light.glsl')+read('Sky.frag'),Lake:read('Light.glsl')+read('Lake.frag'),Print:read('Print.frag')}
const html='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Northern Lights | @worldsinwaveforms</title><style>*{margin:0}body{background:#010409;display:grid;place-items:center;min-height:100dvh}canvas{width:min(100vw,83.333333dvh);height:auto;cursor:pointer}</style><canvas width="1080" height="1296" tabindex="0" role="button" aria-label="Northern Lights. Click or Space to pause. Arrow keys seek."></canvas><script>const src='+JSON.stringify(src)+'\n'+['Type.js','Winter.js','Snow.js','Guests.js','Player.js'].map(read).join('\n')+'</script></html>'
fs.writeFileSync(path,html)
if(mode==='html')process.exit()
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH,args:['--enable-webgl','--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1080,height:1296}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 p.on('console',m=>{if(m.type()==='error'){console.error(m.text());errors.push(m.text())}})
 const url=pathToFileURL(path).href
 await p.goto(url+'?t=0')
 if(errors.length||!await p.evaluate(()=>window.__ready))throw Error('Initialization failed')
  if (await p.evaluate(() => gl.getError())) throw Error('WebGL rendering failed')
 if(['movie','test','proof'].includes(mode))await encode(p,read,out,mode)
 else for(const t of times.length?times:[0,5,10,15,20]){
  if(mode==='verify')await p.goto(url+'?t='+Math.round(t*1000))
  else await p.evaluate(t=>render(t),Number(t))
  const file=out+'checks/t'+t+'.png'
  await p.screenshot({path:file})
  execFileSync('ffmpeg',['-v','error','-y','-i',file,'-vf','scale=450:540:flags=lanczos',file+'.small.png'])
 }
 if(errors.length)throw Error(errors.join('\n'))
}finally{await browser.close()}
