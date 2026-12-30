import { chromium } from 'playwright'
import { build,preview } from 'vite'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
const args=process.argv.slice(2)
const stills=args.includes('--stills'), test=args.includes('--test')
const weight=args.includes('--bold')?2.5:1.5
const first=test?270:0, count=test?180:JSON.parse(fs.readFileSync('public/session/music.json')).frames
const out='renders/'+(stills?'stills':test?'test-v2':'505-cut')+(weight>2?'-bold':'')+(process.env.TAKE==='ice'?'-ice':'')
fs.mkdirSync(out,{recursive:true})
await build({configLoader:'native',logLevel:'error'})
const server=await preview({configLoader:'native',preview:{host:'127.0.0.1'},logLevel:'error'})
const brave='C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe'
const executablePath=process.env.BROWSER_PATH||(fs.existsSync(brave)?brave:undefined)
let browser
try{
  browser=await chromium.launch({executablePath,args:['--enable-gpu']})
  const page=await browser.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1})
  let error
  page.on('pageerror',e=>{error=e;console.error(e)})
  page.on('console',m=>{if(m.type()==='error'){console.log(m.text());error=Error(m.text())}})
  await page.goto(server.resolvedUrls.local[0]+'?export&weight='+weight)
  await page.waitForFunction(()=>!!window.capture,null,{timeout:15000})
  const gpu=await page.evaluate(()=>{
    const g=document.createElement('canvas').getContext('webgl2')
    return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
  })
  const hash=createHash('sha256')
  for(const file of fs.readdirSync('dist',{recursive:true}).sort())if(fs.statSync('dist/'+file).isFile())hash.update(fs.readFileSync('dist/'+file))
  const id=hash.update(browser.version()+gpu+weight).digest('hex')
  const dir=out+'/'+id.slice(0,16)
  fs.mkdirSync(dir,{recursive:true})
  const frames=stills?[0,105,155,175,195,240,293,350,414,485,550,610,706,790,870,960,1020,1080,1150,1240].map(i=>i*2):Array.from({length:count},(_,i)=>i+first)
  const meta={id,gpu,weight,first,count,browser:browser.version(),...JSON.parse(fs.readFileSync('dist/session/music.json'))}
  const cache=dir+'/checksums.json'
  const checks=fs.existsSync(cache)?JSON.parse(fs.readFileSync(cache)):{}
  const digest=data=>createHash('sha256').update(data).digest('hex')
  fs.writeFileSync(out+'/manifest.json',JSON.stringify(meta))
  console.log(gpu,dir)
  const start=Date.now()
  for(const f of frames){
    const file=dir+'/'+String(f).padStart(4,'0')+'.png'
    if(!stills&&checks[f]&&fs.existsSync(file)&&digest(fs.readFileSync(file))===checks[f])continue
    if(error)throw error
    try{
      const buf=Buffer.from(await page.evaluate(i=>window.capture(i),f),'base64')
      if(buf.readUInt32BE(16)!==1080||buf.readUInt32BE(20)!==1920||buf.length<1000||error)throw error||Error('Invalid PNG')
      fs.writeFileSync(file+'.part',buf)
      fs.renameSync(file+'.part',file)
      checks[f]=digest(buf)
      fs.writeFileSync(cache+'.part',JSON.stringify(checks))
      fs.renameSync(cache+'.part',cache)
    }catch(e){console.error('Failed on frame',f);throw e}
    if(stills||f%120===0){
      const elapsed=(Date.now()-start)/1000
      const remaining=elapsed*(count+first-f-1)/(f-first+1)
      console.log('Saved frame',f,Math.round(elapsed)+'s elapsed',stills?'':Math.round(remaining)+'s left')
    }
  }
  if(stills)execFileSync('ffmpeg',['-v','error','-y','-f','image2','-framerate','1','-i',dir+'/%04d.png','-frames:v','1',out+'/first.png'])
}finally{
  await browser?.close()
  await server.close()
}
if(!stills)execFileSync(process.execPath,['tools/encode.mjs',out],{stdio:'inherit'})
