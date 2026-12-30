import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
const root=path.dirname(fileURLToPath(import.meta.url))
const license=fs.readFileSync(path.join(root,'LICENSE.txt'))
let checked=0
function walk(dir) {
  for(const e of fs.readdirSync(dir,{withFileTypes:true})) {
    if(['node_modules','renders','dist','media','.git','session'].includes(e.name)) continue
    const file=path.join(dir,e.name)
    if(e.isDirectory()) walk(file)
    else if(/\.(mjs|js)$/.test(file)) {
      // Syntax check scripts without executing them.
      execFileSync(process.execPath,['--check',file],{stdio:'pipe'})
      checked++
    }
  }
}
walk(root)
for(const e of fs.readdirSync(path.join(root,'projects'),{withFileTypes:true})) {
  if(e.isDirectory()&&!fs.readFileSync(path.join(root,'projects',e.name,'LICENSE.txt')).equals(license))
    throw Error('License differs for '+e.name)
}
console.log('Checked '+checked+' JavaScript files and all project licenses.')
