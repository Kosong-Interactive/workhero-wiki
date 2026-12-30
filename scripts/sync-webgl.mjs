import { createHash } from 'node:crypto'
import { cp, readFile, readdir, rm, mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { brotliDecompressSync } from 'node:zlib'

const root = fileURLToPath(new URL('../', import.meta.url))
const creator = process.argv.includes('--npc-creator')
const given = process.argv.slice(2).find(value => !value.startsWith('--'))
const source = path.resolve(given ?? path.join(root, creator ? '../_build/npc-creator-html' : '../_build/comfinette-html'))
const published = creator ? 'public/npc-creator-html' : 'public/workhero-html'
const destination = path.join(root, published)
if (source === destination || source.startsWith(destination + path.sep)) throw new Error('Source must be outside the published build folder')
let html = await readFile(path.join(source, 'index.html'), 'utf8')
if (html.includes('{{{')) throw new Error('Use the generated build, not the Unity template')
if (!html.includes("type: 'workhero-load'") || !html.includes("reportLoading('ready', 1)")) throw new Error('Build lacks the loading progress bridge; update the Responsive template/output before syncing')
if (!html.includes('rel="manifest"')) throw new Error('Build lacks the web app manifest link; update the Responsive template before syncing')
const manifest = JSON.parse(await readFile(path.join(source, 'manifest.json'), 'utf8'))
for (const icon of manifest.icons ?? []) await readFile(path.join(source, icon.src))
const files = await readdir(path.join(source, 'Build'))
const framework = files.find(name => name.endsWith('.framework.js.unityweb'))
if (!framework) throw new Error('Expected the Brotli/fallback framework')
const code = brotliDecompressSync(await readFile(path.join(source, 'Build', framework))).toString()
if (!code.includes('workhero-browser-input-guard')) throw new Error('Build lacks the runtime iPhone keyboard guard')
// GitHub refuses files over 100 MB: the data file goes out in parts, joined again in the page by join-data-parts.js.
const PART_BYTES = 40 * 1024 * 1024
const dataName = files.find(name => name.endsWith('.data.unityweb'))
if (!dataName) throw new Error('Expected the data file')
const firstScript = '<script>'
if (html.split(firstScript).length !== 2) throw new Error('Expected one inline script in index.html; the joiner goes in front of it')
const data = await readFile(path.join(source, 'Build', dataName))
const hash = createHash('sha256').update(data).digest('hex')
const parts = []
for (let start = 0; start < data.length; start += PART_BYTES) {
  const bytes = data.subarray(start, start + PART_BYTES)
  parts.push({ name: dataName.replace('.data.unityweb', `.data-${hash.slice(0, 8)}-${parts.length + 1}.unityweb`), bytes })
}
const listing = { name: dataName, bytes: data.length, etag: `"${hash}"`, parts: parts.map(part => ({ name: part.name, bytes: part.bytes.length })) }
const joiner = (await readFile(path.join(root, 'scripts/join-data-parts.js'), 'utf8')).replace('__DATA__', () => JSON.stringify(listing))
// The creator shares the game's template but is not the game: its own title, no app to install, nothing for search engines.
if (creator) {
  html = html.replace(/<title>.*?<\/title>/, '<title>Comfinette NPC Creator</title>\n    <meta name="robots" content="noindex">').replace(/^.*(rel="manifest"|-web-app-).*\n/gm, '')
  if (html.includes('manifest.json') || !html.includes('noindex')) throw new Error('Could not make the page of the creator; the Responsive template changed')
}
await rm(destination, { recursive: true, force: true })
await mkdir(destination, { recursive: true })
await cp(source, destination, { recursive: true, filter: file => path.basename(file) !== dataName && !(creator && path.basename(file) === 'manifest.json') })
for (const part of parts) await writeFile(path.join(destination, 'Build', part.name), part.bytes)
await writeFile(path.join(destination, 'index.html'), html.replace(firstScript, () => `<script id="data-parts">\n${joiner}    </script>\n    ${firstScript}`))
console.log(`Copied WebGL build to ${published}, the data file in ${parts.length} parts`)
