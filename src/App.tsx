import { useEffect } from 'react'
import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import PlayButton from './components/PlayButton'
import { useLang } from './i18n'
import Home from './pages/Home'
import Play from './pages/Play'
import WebGLPlay from './pages/WebGLPlay'
import HowToPlay from './pages/HowToPlay'
import Learn from './pages/Learn'
import Projects from './pages/Projects'
import Shop from './pages/Shop'
import Missions from './pages/Missions'
import Coworkers from './pages/Coworkers'

export default function App() {
  const { lang, setLang, tr } = useLang()
  const { pathname, search } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  const links: [string, string][] = [
    ['/', tr('Home', 'Beranda')],
    ['/how-to-play', tr('How to play', 'Cara main')],
    ['/learn', 'Learn'],
    ['/projects', 'Projects'],
    ['/shop', 'Shop & Build'],
    ['/missions', tr('Missions', 'Misi')],
    ['/coworkers', tr('Coworkers', 'Coworker')],
  ]
  if (pathname.replace(/\/+$/, '') === '/play/webgl') {
    const version = new URLSearchParams(search).get('v')
    return <WebGLPlay key={version} version={version} />
  }
  return <>
    <header className="topbar">
      <NavLink to="/" className="brand"><img src="/workhero-title.png" alt="WorkHero" /><span>Wiki</span></NavLink>
      <nav aria-label={tr('Wiki navigation', 'Navigasi wiki')}>{links.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'}>{label}</NavLink>)}</nav>
      <div className="lang" role="group" aria-label={tr('Language', 'Bahasa')}>
        <button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')} aria-pressed={lang === 'en'}>EN</button>
        <button className={lang === 'id' ? 'on' : ''} onClick={() => setLang('id')} aria-pressed={lang === 'id'}>ID</button>
      </div>
      <PlayButton>▶ {tr('Play', 'Main')}</PlayButton>
    </header>
    <main>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/play" element={<Play />} />
        <Route path="/how-to-play" element={<HowToPlay />} />
        <Route path="/learn" element={<Learn />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/missions" element={<Missions />} />
        <Route path="/achievements" element={<Navigate to="/missions" replace />} />
        <Route path="/coworkers" element={<Coworkers />} />
        {/* The Idle RPG wiki's pages are gone (2026-12-02): their old links land on the nearest page of the new game. */}
        {['/mechanics', '/upgrades', '/economy', '/glossary', '/calculator', '/servers', '/effects'].map(path => <Route key={path} path={path} element={<Navigate to="/how-to-play" replace />} />)}
        {['/gear', '/packages', '/offices', '/offices/:id', '/skins', '/skins/:id', '/workplaces', '/workplaces/:id', '/compare'].map(path => <Route key={path} path={path} element={<Navigate to="/" replace />} />)}
        <Route path="/events" element={<Navigate to="/projects" replace />} />
        <Route path="*" element={<><h1>{tr('Page not found', 'Halaman tidak ditemukan')}</h1><NavLink to="/">{tr('Back to Home', 'Kembali ke Beranda')}</NavLink></>} />
      </Routes>
    </main>
    <footer className="wiki-footer"><p>{tr('Prototype mechanics · balance values may change during development.', 'Mekanik prototipe · angka balance bisa berubah selama pengembangan.')}</p></footer>
  </>
}
