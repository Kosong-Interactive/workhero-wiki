import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { createServer as createHttpServer } from 'node:http'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom/server.js'
import { createServer } from 'vite'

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

  assert.match(home, /Save to desktop/)
  const site = JSON.parse(read('public/site.webmanifest'))
  assert.deepEqual([site.start_url, site.display, site.orientation], ['/play', 'standalone', 'landscape'], 'the saved app opens the game in landscape')
  const { installSteps } = await server.ssrLoadModule('/src/install.ts')
  const mac = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) '
  assert.match(installSteps(mac + 'Version/18.0 Safari/605.1.15', false).text, /Add to Dock/)
  assert.match(installSteps(mac + 'Version/18.0 Safari/605.1.15', true).text, /Add to Home Screen/, 'an iPad says it is a Mac')
  assert.match(installSteps(mac + 'Chrome/140.0 Safari/537.36', false).text, /Install Comfinette/)
  assert.match(installSteps('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', false).text, /Tap Share/)

  const play = page('/play')
  assert.match(play, /src="\/workhero-html\/index\.html"/)
  assert.match(play, /<progress/)
  assert.doesNotMatch(play, oldGame)
  assert.match(page('/play?v=0.0.1'), /src="\/workhero-html\/index\.html\?v=0\.0\.1"/)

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
