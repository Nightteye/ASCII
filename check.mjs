import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('.', import.meta.url))
const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n')
const licence = read(path.join(root, 'LICENSE.txt'))
const gallery = read(path.join(root, 'README.md'))
const skip = new Set(['node_modules', 'renders', 'dist', 'media', '.git', 'session'])
let scripts = 0
let projects = 0

function checkLinks(file) {
  const links = read(file).matchAll(/(?:\]\(|(?:href|src)=")([^)"\s]+)/g)
  for (const [, link] of links) {
    if (/^(https?:|#)/.test(link)) continue
    const target = path.resolve(path.dirname(file), decodeURIComponent(link.split('#')[0]))
    if (!statSync(target, { throwIfNoEntry: false })) {
      throw Error(`Broken link in ${path.relative(root, file)}: ${link}`)
    }
  }
}

function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (skip.has(entry.name)) continue
    const file = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(file)
    else if (/\.m?js$/.test(file)) {
      execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' })
      scripts++
    } else if (entry.name === 'README.md') checkLinks(file)
  }
}

walk(root)
execFileSync(process.execPath, [
  fileURLToPath(new URL('../bin/tsc', import.meta.resolve('typescript'))),
  '-p', path.join(root, 'projects/505'), '--noEmit'
], { stdio: 'inherit' })

for (const entry of readdirSync(path.join(root, 'projects'), { withFileTypes: true })) {
  if (!entry.isDirectory()) continue
  const dir = path.join(root, 'projects', entry.name)
  if (read(path.join(dir, 'LICENSE.txt')) !== licence) throw Error('Licence differs for ' + entry.name)
  for (const name of ['preview.gif', 'preview.mp4']) {
    if (!gallery.includes(`projects/${entry.name}/${name}`)) throw Error('Missing gallery link for ' + entry.name)
    if (!statSync(path.join(dir, name)).size) throw Error('Empty ' + name + ' for ' + entry.name)
  }
  projects++
}
console.log(`Checked ${scripts} JS files, the TypeScript project and links and licences for ${projects} reels.`)
