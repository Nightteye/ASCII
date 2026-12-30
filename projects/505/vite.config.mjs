import {defineConfig} from 'vite'
import fs from 'node:fs'
import {excerpts} from './tools/cues.mjs'
import {score} from './songs/505/score.ts'
const alternate = process.env.TAKE === 'ice'
const take=alternate ? {
  ...score,
  colors:['#0b66fa','#7dbaff','#d7f8ff','#3be8fb','#8267ff','#ffffff','#2f67fb'],
  cues:score.cues.map(([frame,name])=>[frame===180?130:frame,name])
}:score
export default defineConfig({
  // Do not index thousands of frame files or reload the preview during export.
  server:{watch:{ignored:['**/renders/**','**/media/**']}},
  optimizeDeps:{entries:['index.html']},
  define:{__TAKE__:JSON.stringify(take)},
  plugins:[{
    name:'source-excerpts',
    resolveId(id){if(id==='virtual:excerpts')return '\0'+id},
    load(id){
      if(id!=='\0virtual:excerpts')return
      const path='songs/505/score.ts'
      this.addWatchFile(process.cwd()+'/'+path)
      return 'export default '+JSON.stringify(excerpts(fs.readFileSync(path,'utf8'),take.cues))
    }
  }]
})

