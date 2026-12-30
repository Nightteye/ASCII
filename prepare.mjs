import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
const root=path.dirname(fileURLToPath(import.meta.url));
const [id,audioArg,coverArg]=process.argv.slice(2);
const ids=['505','circe','yellow','kiss-me','last-christmas','line-without-a-hook','do-i-wanna-know'];
if(!ids.includes(id)||!audioArg){console.error('Usage: node prepare.mjs <project> <local-audio> [local-cover.png]');console.error('Projects:',ids.join(', '));process.exit(1)}
const audio=path.resolve(audioArg),cover=coverArg?path.resolve(coverArg):null;
if(!fs.existsSync(audio))throw Error('Audio file not found');
if(['505','circe','yellow','line-without-a-hook'].includes(id)&&(!cover||!fs.existsSync(cover)))throw Error('A local PNG cover is required');
const cwd=path.join(root,'projects',id);
const run=(cmd,args)=>execFileSync(cmd,args,{cwd,stdio:'inherit'});
const node=(...args)=>run(process.execPath,args);
switch(id){
case '505':node('tools/audio.mjs',audio,'150.8',cover);break;
case 'yellow':node('tools/yellow-loop.mjs','--prepare',cover,audio);break;
case 'kiss-me':node('tools/kiss-me-loop.mjs','--audio',audio);break;
case 'last-christmas':node('tools/garland.mjs','--input='+audio,'--audio-only');break;
case 'line-without-a-hook':node('tools/loose-ends.mjs','--prepare',audio,cover);break;
case 'do-i-wanna-know':node('tools/am-home.mjs','--audio',audio);break;
case 'circe':{const dir=path.join(cwd,'renders','circe');fs.mkdirSync(dir,{recursive:true});fs.copyFileSync(cover,path.join(dir,'cover.png'));run('ffmpeg',['-v','error','-y','-ss',process.env.START_SECONDS||'0','-i',audio,'-vn','-map_metadata','-1','-t','30','-ar','48000','-ac','2',path.join(dir,'music.wav')]);break;}
}
console.log('Prepared',id);
