import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { createServer as createHttpServer } from 'node:http'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom/server.js'
import { createServer } from 'vite'

// WorkHero: Idle Management (2026-12-02). The data comes from the game (Unity menu Workhero/Wiki/Export Idle Management Data).
const root = fileURLToPath(new URL('../', import.meta.url))
const wiki = JSON.parse(readFileSync(resolve(root, 'src/data/idle-management.json'), 'utf8'))
const server = await createServer({ root, server: { middlewareMode: true, hmr: { server: createHttpServer() } }, appType: 'custom' })
try {
  assert.equal(wiki.game, 'WorkHero: Idle Management')
  const r = wiki.rules
  assert.equal(r.realSecondsPerGameHour, 60)
  assert.equal(r.fastSpeed, 5)
  assert.equal(r.startingCash, 100)
  assert.deepEqual([r.workDrainPerHour, r.learnDrainPerHour, r.restPerHour, r.idleRestPerHour, r.slowBelow], [10, 5, 20, 10, 10])
  assert.deepEqual([r.demoFameCap, r.demoSkillCap], [10, 5])
  assert.equal(wiki.props.length, 248, 'one entry per Shop listing')
  assert.equal(new Set(wiki.props.map(p => p.id)).size, wiki.props.length)
  assert.equal(wiki.props.filter(p => p.demoLocked).length, 142, '96 picks and everything over 10 Fame')
  assert.ok(wiki.props.filter(p => p.fame > 10).every(p => p.demoLocked), 'over the Fame cap is locked in the demo')
  assert.equal(wiki.jobs.length, 30)
  assert.ok(wiki.jobs.every(j => j.demoLocked === j.requiredLevel > 5))
  assert.equal(wiki.lessons.length, 9)
  assert.equal(wiki.missions.length, 12)
  assert.ok(wiki.missions.every(m => m.cash + m.fame > 0), 'every mission pays something')
  assert.equal(wiki.achievements.length, 10)
  assert.deepEqual(wiki.achievements.filter(a => a.demoLocked).map(a => a.id).sort(), ['master', 'rich', 'scholar', 'workaholic'])
  function checkAssets(value) {
    if (typeof value === 'string' && value.startsWith('/icons/')) {
      assert.ok(existsSync(resolve(root, 'public', value.slice(1))), `Missing asset: ${value}`)
    } else if (Array.isArray(value)) value.forEach(checkAssets)
    else if (value && typeof value === 'object') Object.values(value).forEach(checkAssets)
  }
  checkAssets(wiki)
  assert.ok(wiki.props.every(p => p.icon), 'every Shop item has its picture')

  const { default: App } = await server.ssrLoadModule('/src/App.tsx')
  const { LangProvider } = await server.ssrLoadModule('/src/i18n.tsx')
  const { PLAY_URL, GAME_PLAYABLE } = await server.ssrLoadModule('/src/config.ts')
  const routes = ['/', '/play', '/play/webgl', '/how-to-play', '/learn', '/projects', '/shop', '/missions', '/coworkers']
  for (const lang of ['en', 'id']) {
    globalThis.localStorage = { getItem: () => lang }
    for (const route of routes) {
      const html = renderToStaticMarkup(createElement(StaticRouter, { location: route },
        createElement(LangProvider, null, createElement(App))))
      assert.match(html, /<h1[ >]/, `${lang} ${route}: missing title`)
      assert.doesNotMatch(html, /ECash|Ascend|Promote|Core Stat|Gear &amp; Bag|NaN|Infinity|undefined/, `${lang} ${route}: stale or invalid content`)
      assert.equal((html.match(/href="\/play"/g) ?? []).length, route === '/' ? 2 : route === '/play/webgl' ? 0 : 1, `${lang} ${route}: Play buttons use the platform picker`)
      if (route === '/play/webgl') {
        assert.match(html, /src="\/workhero-html\/index.html"/)
        assert.doesNotMatch(html, /class="topbar"|class="wiki-footer"/)
      }
      if (route === '/play') {
        assert.match(html, /Unity WebGL/)
        if (GAME_PLAYABLE) assert.ok(html.includes(`href="${PLAY_URL}"`), 'WebGL opens the internal game page')
        assert.match(html, /PC · Steam/)
        assert.doesNotMatch(html, /Android|APK/, 'the game targets Steam, not Android (user, 2026-12-02)')
      }
      if (route === '/shop') {
        assert.match(html, /Not available on Demo/)
        assert.equal((html.match(/class="product-card/g) ?? []).length, wiki.props.length, "every item is listed, none hidden")
      }
      if (route === '/coworkers') assert.match(html, /404/)
      if (route === '/how-to-play') assert.match(html, lang === 'en' ? /No time passes while the game is closed/ : /Waktu tidak berjalan saat game ditutup/)
      if (route === '/projects') assert.equal((html.match(/<tr>/g) ?? []).length, 1 + 4 + 1 + wiki.jobs.length, 'late table and every job')
    }
  }
  const versionedGame = renderToStaticMarkup(createElement(StaticRouter, { location: '/play/webgl?v=0.0.1' },
    createElement(LangProvider, null, createElement(App))))
  assert.match(versionedGame, /src="\/workhero-html\/index\.html\?v=0\.0\.1"/)
  delete globalThis.localStorage
  console.log(`Passed: rules, ${wiki.props.length} Shop items, demo locks, assets, and ${routes.length * 2} bilingual route renders.`)
} finally {
  await server.close()
}
