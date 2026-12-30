import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import FFT from 'fft.js'
const [input='media/505.mp3', hit='150.8',cover]=process.argv.slice(2)
const start=Math.round(Number(hit)*48000)-288000
if(!Number.isSafeInteger(start)||start<0) throw Error('Specify a hit time of at least six seconds')
const dir='public/session/'
fs.mkdirSync(dir,{recursive:true})
// Align the last vocal phrase to the final downbeat, then retain the real guitar decay.
const duration=42.5, fps=60, frames=duration*fps, samples=duration*48000
const join=27.13, skip=61.78, cross=.88
const sample=t=>Math.round(t*48000)
const raw=execFileSync('ffmpeg',['-v','error','-i',input,'-filter_complex',
  '[0:a]aresample=48000,asplit[a][b];'+
  '[a]atrim=start_sample='+start+':end_sample='+(start+sample(join))+
  ',asetpts=PTS-STARTPTS,afade=t=in:d=0.25[a1];'+
  '[b]atrim=start_sample='+(start+sample(join+skip-cross))+':end_sample='+(start+sample(skip)+samples)+
  ',asetpts=PTS-STARTPTS[b1];'+
  '[a1][b1]acrossfade=ns='+sample(cross)+':c1=qsin:c2=qsin,afade=t=out:st=40.4:d=2.05:curve=hsin',
  '-ac','2','-f','s16le','-'],{maxBuffer:12e6})
if(raw.length!==samples*4)throw Error('Need the full 505 recording including the guitar outro')
execFileSync('ffmpeg',['-v','error','-y','-f','s16le','-ar','48000','-ac','2','-i','-',dir+'clip.wav'],{input:raw})
if(cover)fs.copyFileSync(cover,dir+'cover.png')
const n=2048, fft=new FFT(n),out=fft.createComplexArray()
const band=[], glint=[], attacks=[]
let prev=new Float32Array(n/2)
for(let i=0;i<samples;i+=512){
  const a=Array.from({length:n},(_,k)=>{
    const j=(i+k-1024)*4
    if(j<0||j>=raw.length)return 0
    return (raw.readInt16LE(j)+raw.readInt16LE(j+2))/65536*(.5-.5*Math.cos(2*Math.PI*k/n))
  })
  fft.realTransform(out,a)
  let low=0,high=0,flux=0
  for(let k=1;k<n/2;k++){
    const v=Math.hypot(out[2*k],out[2*k+1])
    if(k<=7)low+=v
    if(k>150&&k<450)high+=v
    flux+=Math.max(0,v-prev[k])
    prev[k]=v
  }
  band.push(low); glint.push(high); attacks.push(flux)
}
function envelope(values){
  const scale=[...values].sort((a,b)=>a-b)[Math.floor(values.length*.97)]||1
  let smoothed=0
  const env=values.map(v=>smoothed+=.22*(Math.min(1,v/scale)-smoothed))
  return Array.from({length:frames},(_,i)=>{
    const x=i*800/512, left=Math.floor(x), fraction=x-left
    return +(env[left]*(1-fraction)+env[left+1]*fraction).toFixed(5)
  })
}
const peaks=attacks.map((v,i)=>({v,i})).sort((a,b)=>b.v-a.v)
const beats=[]
for(const {i} of peaks)if(i>20&&beats.every(t=>Math.abs(t-i*512/48000)>.28)&&beats.length<24)beats.push(i*512/48000)
beats.sort((a,b)=>a-b)
fs.writeFileSync(dir+'music.json',JSON.stringify({start,fps,frames,duration,join,skip,cross,hit:Number(hit),bass:envelope(band),high:envelope(glint),beats}))
console.log('Clip start',start/48000,'s. Suggested accents:',beats.map(x=>x.toFixed(3)).join(' '))


