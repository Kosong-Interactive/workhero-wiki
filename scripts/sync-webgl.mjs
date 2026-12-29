import { createHash } from 'node:crypto'
import { cp, readFile, readdir, rm, mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { brotliDecompressSync } from 'node:zlib'

const root = fileURLToPath(new URL('../', import.meta.url))
const source = path.resolve(process.argv[2] ?? path.join(root, '../_build/comfinette-html'))
const destination = path.join(root, 'public/workhero-html')
if (source === destination || source.startsWith(destination + path.sep)) throw new Error('Source must be outside the published build folder')
const html = await readFile(path.join(source, 'index.html'), 'utf8')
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
await rm(destination, { recursive: true, force: true })
await mkdir(destination, { recursive: true })
await cp(source, destination, { recursive: true, filter: file => path.basename(file) !== dataName })
for (const part of parts) await writeFile(path.join(destination, 'Build', part.name), part.bytes)
await writeFile(path.join(destination, 'index.html'), html.replace(firstScript, () => `<script id="data-parts">\n${joiner}    </script>\n    ${firstScript}`))
console.log(`Copied WebGL build to public/workhero-html, the data file in ${parts.length} parts`)
