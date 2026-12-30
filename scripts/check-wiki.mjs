import assert from 'node:assert/strict'
import { createHash, pbkdf2Sync, webcrypto } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { createServer as createHttpServer } from 'node:http'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom/server.js'
import { createServer } from 'vite'

globalThis.crypto ??= webcrypto // Node 18 has none
const root = fileURLToPath(new URL('../', import.meta.url))
const read = file => readFileSync(resolve(root, file), 'utf8')
const oldGame = /work\s?hero(?!-html)/i
const server = await createServer({ root, server: { middlewareMode: true, hmr: { server: createHttpServer() } }, appType: 'custom' })
try {
  const { default: App } = await server.ssrLoadModule('/src/App.tsx')
  const page = location => renderToStaticMarkup(createElement(StaticRouter, { location }, createElement(App)))

  const home = page('/')
  assert.equal((home.match(/href="\/play"/g) ?? []).length, 1, 'Home has exactly one Play link')
  assert.match(home, /<h1>.*alt="Comfinette"/)
  assert.match(home, /This is a demo/)
  assert.doesNotMatch(home, /\bfree\b/i, 'the page says demo, not free (user, 2026-12-26)')
  assert.doesNotMatch(home, oldGame)

  assert.match(home, /href="\/play"[^>]*>Play on browser</)
  const download = home.match(/<a [^>]*>Download game</)[0]
  assert.match(download, /href="https:\/\/drive\.google\.com\/drive\/folders\//)
  assert.match(download, /target="_blank"/)
  assert.doesNotMatch(home + page('/play'), /<input|<dialog/, 'the game asks for the demo key, not the site (user, 2026-12-28)')
  const site = JSON.parse(read('public/site.webmanifest'))
  assert.deepEqual([site.start_url, site.display, site.orientation], ['/play', 'standalone', 'landscape'], 'an app saved earlier still opens the game in landscape')

  const { default: Play } = await server.ssrLoadModule('/src/pages/Play.tsx')
  const play = renderToStaticMarkup(createElement(Play, { version: null }))
  assert.match(play, /src="\/workhero-html\/index\.html"/)
  assert.match(play, /<progress/)
  assert.doesNotMatch(play, oldGame)
  assert.match(renderToStaticMarkup(createElement(Play, { version: '0.0.1' })), /src="\/workhero-html\/index\.html\?v=0\.0\.1"/)

  const html = read('index.html')
  for (const [name, text] of [['index.html', html], ['site.webmanifest', read('public/site.webmanifest')]]) {
    assert.doesNotMatch(text, oldGame, `${name} names the old game`)
  }
  const files = [...(html + read('src/index.css') + read('public/site.webmanifest') + home + play).matchAll(/(?:%SITE_URL%|["'(])(\/[\w./-]+\.(?:png|jpg|webp|ttf|webmanifest))/g)].map(m => m[1])
  assert.ok(files.length > 8)
  for (const file of files) assert.ok(existsSync(resolve(root, 'public' + file)), `Missing file: ${file}`)

  // The NPC Creator (user, 2026-12-30): behind one shared login, linked from nowhere.
  const door = page('/npc-creator')
  assert.match(door, /<h1>NPC Creator<\/h1>/)
  assert.doesNotMatch(door, /<iframe/, 'nothing is downloaded before the login')
  assert.doesNotMatch(home + play, /npc-creator/, 'only people with the link find it')
  const login = JSON.parse(read('src/npc-login.json'))
  assert.deepEqual(Object.keys(login).sort(), ['hash', 'rounds', 'salt'], 'never a username or password in this public repo')
  assert.match(login.hash, /^([0-9a-f]{64})?$/)
  assert.equal(login.rounds, 600000)
  assert.equal(/<form/.test(door), login.hash !== '')
  const salt = '00112233445566778899aabbccddeeff'
  const { hashOf } = await server.ssrLoadModule('/src/npc-login.ts')
  assert.equal(await hashOf(' Tester ', 'only-for-this-test', salt, 1000), pbkdf2Sync(JSON.stringify(['tester', 'only-for-this-test']), Buffer.from(salt, 'hex'), 1000, 32, 'sha256').toString('hex'))

  function checkBuild(folder) {
    const html = read(`public/${folder}/index.html`)
    const build = resolve(root, `public/${folder}/Build`)
    const data = JSON.parse(html.match(/^\}\)\((\{.*\})\);$/m)[1])
    const whole = createHash('sha256')
    for (const part of data.parts) {
      const bytes = readFileSync(resolve(build, part.name))
      assert.equal(bytes.length, part.bytes, part.name)
      whole.update(bytes)
    }
    assert.equal(`"${whole.digest('hex')}"`, data.etag, 'the data parts join to the file Unity built')
    assert.equal(data.parts.reduce((sum, part) => sum + part.bytes, 0), data.bytes)
    for (const name of readdirSync(build)) assert.ok(statSync(resolve(build, name)).size < 100 * 1024 * 1024, `${name} is over GitHub's 100 MB`)
    return html
  }
  const game = checkBuild('workhero-html')
  assert.doesNotMatch(game.match(/<title>(.*?)<\/title>/)[1], oldGame, 'the copied build still has the old title: sync a Comfinette build')
  const manifest = JSON.parse(read('public/workhero-html/manifest.json'))
  assert.equal(manifest.name, 'Comfinette', 'the copied build still installs under the old name')
  const creator = checkBuild('npc-creator-html')
  assert.match(creator, /<title>Comfinette NPC Creator<\/title>/)
  assert.match(creator, /name="robots" content="noindex"/)
  console.log('Passed: Home, Play, NPC Creator, their files and the copied builds.')
} finally {
  await server.close()
}
