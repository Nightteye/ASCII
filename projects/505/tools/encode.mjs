import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const out=process.argv[2]
const {id,first,count,join,fps}=JSON.parse(fs.readFileSync(out+'/manifest.json'))
if(join!==JSON.parse(fs.readFileSync('public/session/music.json')).join) {
 console.log('Session changed during capture. Keeping intermediate frames without encoding an outdated mix.')
 process.exit(0)
}
const frames=out+'/'+id.slice(0,16)
const run=(...args)=>execFileSync('ffmpeg',['-v','error','-xerror','-y',...args],{stdio:'inherit'})
const silent=out+'/505-instagram.mp4',master=out+'/505-master.mp4'
run('-framerate',String(fps),'-start_number',String(first),'-i',frames+'/%04d.png','-frames:v',String(count),
  '-vf','scale=in_range=full:out_range=limited:out_color_matrix=bt709,format=yuv420p',
  '-c:v','libx264','-preset','fast','-crf','15','-maxrate','48M','-bufsize','80M','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',silent)
run('-i',silent,'-i','public/session/clip.wav','-map','0:v','-map','1:a','-c:v','copy',
  '-af','atrim=start_sample='+first*(48000/fps)+':end_sample='+(first+count)*(48000/fps)+',asetpts=PTS-STARTPTS',
  '-c:a','aac','-b:a','256k','-movflags','+faststart',master)
function verify(file,audio){
 const {streams}=JSON.parse(execFileSync('ffprobe',['-v','error','-of','json','-show_streams',file]))
 const [v,a]=streams
 if(v.width!==1080||v.height!==1920||v.r_frame_rate!==fps+'/1'||+v.nb_frames!==count||
   !!a!==audio||a&&(a.sample_rate!=='48000'||Math.abs(+a.duration-count/fps)>1/fps))throw Error('Stream check failed '+file)
 return execFileSync('ffmpeg',['-v','error','-i',file,'-map','0:v','-f','framemd5','-'])
}
if(!verify(silent,false).equals(verify(master,true)))throw Error('Video streams differ')
console.log('Verified',count,'matching frames with timestamps. Files in',out)


