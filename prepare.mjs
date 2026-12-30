import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('.', import.meta.url))
const [project, recording, image] = process.argv.slice(2)
const coverProjects = new Set(['505', 'circe', 'yellow'])
const projects = [...coverProjects, 'kiss-me', 'last-christmas', 'do-i-wanna-know']

if (!projects.includes(project) || !recording) {
  console.error('Usage: node prepare.mjs <project> <recording> [cover.png]')
  console.error('Projects:', projects.join(', '))
  process.exit(1)
}

function input(name, label) {
  if (!name || !statSync(name, { throwIfNoEntry: false })?.isFile()) {
    throw new Error(`Missing ${label} for ${project}. See projects/${project}/README.md`)
  }
  return path.resolve(name)
}

const cwd = path.join(root, 'projects', project)
const audio = input(recording, 'recording')
const cover = coverProjects.has(project) ? input(image, 'PNG cover') : null
const options = { cwd, stdio: 'inherit' }
const run = (...args) => execFileSync(process.execPath, args, options)

switch (project) {
  case '505':
    run('tools/audio.mjs', audio, '150.8', cover)
    break
  case 'yellow':
    run('tools/yellow-loop.mjs', '--prepare', cover, audio)
    break
  case 'kiss-me':
    run('tools/kiss-me-loop.mjs', '--audio', audio)
    break
  case 'last-christmas':
    run('tools/garland.mjs', '--input=' + audio, '--audio-only')
    break
  case 'do-i-wanna-know':
    run('tools/am-home.mjs', '--audio', audio, '--audio-only')
    break
  case 'circe': {
    const dir = path.join(cwd, 'renders', 'circe')
    mkdirSync(dir, { recursive: true })
    copyFileSync(cover, path.join(dir, 'cover.png'))
    execFileSync('ffmpeg', [
      '-v', 'error', '-y', '-ss', process.env.START_SECONDS || '0', '-i', audio,
      '-vn', '-map_metadata', '-1', '-t', '30', '-ar', '48000', '-ac', '2', path.join(dir, 'music.wav')
    ], options)
    break
  }
}
console.log('Prepared', project)
