import assert from 'node:assert/strict'
import { webcrypto } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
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

  assert.doesNotMatch(home, /desktop/i, 'no "Save to desktop" (user, 2026-12-27)')
  assert.match(home, /<dialog[^>]*>.*Enter your demo key/)
  const site = JSON.parse(read('public/site.webmanifest'))
  assert.deepEqual([site.start_url, site.display, site.orientation], ['/play', 'standalone', 'landscape'], 'an app saved earlier still opens the game in landscape')
  const locked = page('/play')
  assert.match(locked, /Enter your demo key/)
  assert.doesNotMatch(locked, /<iframe/, 'the game waits for the key')
  const { DEMO_KEY_HASH, hashKey, unlock } = await server.ssrLoadModule('/src/demoKey.ts')
  assert.match(DEMO_KEY_HASH, /^[0-9a-f]{64}$/)
  assert.equal(await hashKey(' comfi-ab2c de3f '), await hashKey('COMFI-AB2C-DE3F'), 'capitals, spaces and dashes do not matter')
  assert.equal(await unlock('COMFI-AB2C-DE3F'), false)
  if (process.env.DEMO_KEY) assert.equal(await hashKey(process.env.DEMO_KEY), DEMO_KEY_HASH, 'DEMO_KEY is not the key the site wants')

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

  const game = read('public/workhero-html/index.html')
  assert.doesNotMatch(game.match(/<title>(.*?)<\/title>/)[1], oldGame, 'the copied build still has the old title: sync a Comfinette build')
  const manifest = JSON.parse(read('public/workhero-html/manifest.json'))
  assert.equal(manifest.name, 'Comfinette', 'the copied build still installs under the old name')
  console.log('Passed: Home, Play, their files and the copied build.')
} finally {
  await server.close()
}
