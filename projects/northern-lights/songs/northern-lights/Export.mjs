import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
// The GPU provides the exact field and font masks. Expand them with the
// same sampling rules as Print.frag to avoid sending GB of RGBA over IPC.
function makePrinter(alpha){
 const masks=new Uint8Array(4*256*96)
 for(let u=0;u<4;u++)for(let i=0;i<256;i++)for(let j=0;j<96;j++)
  masks[(256*u+i)*96+j]=alpha[4*(2048*Math.floor(j/8)+8*i+j%8)+u]
 return (pixels,frame)=>{
  for(let j=0;j<108;j++)for(let i=0;i<135;i++){
   const id=4*(i+j*135),r=pixels[id],g=pixels[id+1],b=pixels[id+2]
   const k=Math.imul(id/4,2654435769),u=Math.imul(k^(k>>>16),2246822519)>>>30
   let idx=(256*u+pixels[id+3])*96
   for(let y=0;y<12;y++){
    let p=4*((j*12+y)*1080+i*8)
    for(let x=0;x<8;x++,p+=4){
     const a=masks[idx++]/255
     frame[p]=r*a;frame[p+1]=g*a;frame[p+2]=b*a;frame[p+3]=255
    }
   }
  }
 }
}
export async function encode(p,read,out,mode){
 const code=read('Editor.js'),source=read('Aurora.glsl')
 const edit=new Function('source',code+'\nreturn writeCode')(source)
 await p.addScriptTag({content:'const source='+JSON.stringify(source)+';\n'+code+'\nwindow.fonts=typeset()'})
 const assets={}
 for(const name of ['footer','editor','alphabet']){
  assets[name]=Buffer.from(await p.evaluate(n=>{
   const a=n==='alphabet'?alphabet():window.fonts[n]
   let s=''
   for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192))
   return btoa(s)
  },name),'base64')
 }
 const paint=makePrinter(assets.alphabet)
 const ridge=await p.evaluate(()=>Array.from(ridge))
 const visitors=new Function(read('Guests.js')+'\nreturn createGuests')()(assets.alphabet,ridge)
 const snow=new Function(read('Snow.js')+'\nreturn createSnow')()(assets.alphabet)
 const frame=new Uint8ClampedArray(1080*1920*4)
 const still=mode==='proof'
 const test=mode==='test'
 const from=0,end=test?144:1500
 const base=['-v','error','-xerror','-y','-f','rawvideo','-pixel_format','rgba','-video_size','1080x1920','-framerate','60','-i','pipe:0','-an']
 const settings=['-c:v','libx264','-threads','4','-crf','9','-preset','veryfast','-x264-params','colorprim=bt709:transfer=bt709:colormatrix=bt709:keyint=1500:scenecut=0:ipratio=1.08:aq-mode=1:aq-strength=0.64:psy=0:mbtree=0','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart']
 const movie=['-filter_complex_threads','2','-filter_complex','[0:v]scale=out_color_matrix=bt709:flags=lanczos+accurate_rnd,format=yuv420p,setsar=1,split=2[top][all];[top]crop=1080:1296:0:0[art]','-map','[art]',...settings,out+'checks/art.mp4','-map','[all]',...settings,out+'checks/reel.mp4']
 const enc=spawn('ffmpeg',[...base,...(still?['-frames:v','1',out+'checks/proof.png']:movie)],{stdio:['pipe','ignore','inherit']})
 const done=once(enc,'exit')
 const batch=still?1:6, bytes=135*108*4
 try{
  for(let start=from;start<(still?1:end);start+=batch){
   const rgb=Buffer.from(await p.evaluate(({start,batch,bytes})=>{
    let s=''
    const a=new Uint8Array(bytes)
    for(let n=start;n<start+batch;n++){
     render(n/60,true)
     gl.bindFramebuffer(gl.FRAMEBUFFER,cells)
     gl.readPixels(0,0,135,108,gl.RGBA,gl.UNSIGNED_BYTE,a)
     if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL readback failed')
     for(let i=0;i<bytes;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192))
    }
    return btoa(s)
   },{start,batch,bytes}),'base64')
   if(rgb.length!==bytes*batch)throw Error('Incomplete light field')
   for(let n=0;n<batch;n++){
    paint(rgb.subarray(n*bytes,(n+1)*bytes),frame)
    visitors.draw((start+n)/60,frame)
    snow.draw((start+n)/60,null,frame)
    frame.set(edit((start+n)/60,assets),1080*1296*4)
    if(!enc.stdin.write(frame))await once(enc.stdin,'drain')
   }
   if((start+batch)%120===0)console.log(start+batch,'/ 1500')
  }
  enc.stdin.end()
  if((await done)[0])throw Error('Export failed')
  if(!still)for(const [base,name] of [['art','Art'],['reel','Reel']])fs.renameSync(out+'checks/'+base+'.mp4',out+(test?'checks/test-':'Northern Lights - ')+name+'.mp4')
 }finally{if(enc.exitCode===null)enc.kill()}
}
