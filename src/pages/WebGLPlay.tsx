import { useEffect, useRef, useState } from 'react'
import { useLang } from '../i18n'

interface InstallPrompt extends Event { prompt(): Promise<void> }

export default function WebGLPlay({ version }: { version: string | null }) {
  const gamePath = '/workhero-html/index.html'
  // Without ?v= the game would ask for its files with the fixed product version and the browser would keep an old build: the build's own GUID.txt changes every build, so it is the default version.
  const [build, setBuild] = useState<string | null>(version)
  const [buildKnown, setBuildKnown] = useState(version !== null || typeof window === 'undefined')
  useEffect(() => {
    if (version !== null) return
    let cancelled = false
    fetch('/workhero-html/GUID.txt', { cache: 'no-store' })
      .then(r => (r.ok ? r.text() : ''))
      .then(text => { if (!cancelled) setBuild(text.trim() || null) })
      .catch(() => {})
      .finally(() => { if (!cancelled) setBuildKnown(true) })
    return () => { cancelled = true }
  }, [version])
  const gameUrl = build ? gamePath + '?' + new URLSearchParams({ v: build }) : gamePath
  const { tr } = useLang()
  const frame = useRef<HTMLIFrameElement>(null)
  const [attempt, setAttempt] = useState(0)
  const [loading, setLoading] = useState(true)
  const [progress, setProgress] = useState(0)
  const [failed, setFailed] = useState(false)
  const [slow, setSlow] = useState(false)
  const [installPrompt, setInstallPrompt] = useState<InstallPrompt | null>(null)
  // A phone or tablet (no hover, a finger as the main pointer) cannot use the room's tools yet: they need a mouse and keyboard.
  const [touchOnly] = useState(() => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(hover: none) and (pointer: coarse)').matches)
  const [noticeClosed, setNoticeClosed] = useState(false)
  // A browser offers to install only the top page, never an iframe: while the game plays here the page points at the game's own manifest, so
  // the install prompt installs the game (opening /workhero-html full screen) instead of the wiki.
  useEffect(() => {
    const link = document.querySelector<HTMLLinkElement>('link[rel="manifest"]')
    if (!link) return
    const wiki = link.getAttribute('href')
    link.setAttribute('href', '/workhero-html/manifest.json')
    return () => { if (wiki) link.setAttribute('href', wiki) }
  }, [])
  // Chrome and Edge hand over their install prompt as an event; keep it so the page can offer "Install as app" (desktop).
  useEffect(() => {
    function offer(event: Event) { event.preventDefault(); setInstallPrompt(event as InstallPrompt) }
    function installed() { setInstallPrompt(null) }
    window.addEventListener('beforeinstallprompt', offer)
    window.addEventListener('appinstalled', installed)
    return () => { window.removeEventListener('beforeinstallprompt', offer); window.removeEventListener('appinstalled', installed) }
  }, [])
  async function install() {
    if (!installPrompt) return
    await installPrompt.prompt()
    setInstallPrompt(null)
  }
  useEffect(() => {
    function receive(event: MessageEvent) {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return
      const data = event.data
      if (!data || data.type !== 'workhero-load') return
      if (data.status === 'ready') setLoading(false)
      else if (data.status === 'error') setFailed(true)
      else if (data.status === 'loading' && typeof data.progress === 'number' && Number.isFinite(data.progress)) {
        setProgress(value => Math.max(value, Math.min(1, Math.max(0, data.progress))))
      }
    }
    window.addEventListener('message', receive)
    const timer = window.setTimeout(() => setSlow(true), 15000)
    return () => { window.removeEventListener('message', receive); window.clearTimeout(timer) }
  }, [attempt])
  function retry() {
    setProgress(0); setFailed(false); setSlow(false); setLoading(true)
    setAttempt(value => value + 1)
  }
  return <div className="webgl-player">
    <h1 className="webgl-sr-only">WorkHero</h1>
    {touchOnly && !noticeClosed && <div className="webgl-notice" role="note">
      <p>{tr('WorkHero can only be played in a desktop browser for now. On a phone or tablet, building and placing items does not work yet, because it needs a mouse and keyboard.', 'WorkHero saat ini hanya bisa dimainkan di browser desktop. Di HP atau tablet, membangun dan menaruh item belum bisa dipakai karena butuh mouse dan keyboard.')}</p>
      <button type="button" onClick={() => setNoticeClosed(true)}>{tr('Play anyway', 'Tetap main')}</button>
    </div>}
    <div className="webgl-stage" aria-busy={loading}>
    {buildKnown && <iframe key={attempt} ref={frame} className="webgl-frame" src={gameUrl} title={tr('Play WorkHero', 'Main WorkHero')}
      allow="autoplay; fullscreen" allowFullScreen />}
    {loading && <div className="webgl-loading">
      <section className="shop-card webgl-loading-card">
        <img src="/workhero-title.png" alt="WorkHero" />
        {failed ? <>
          <h2 role="alert">{tr('Could not load the game', 'Game gagal dimuat')}</h2>
          <p>{tr('Check your connection and try again.', 'Periksa koneksimu lalu coba lagi.')}</p>
          <button className="play-btn" type="button" onClick={retry}>{tr('Try again', 'Coba lagi')}</button>
        </> : <>
          <progress max="1" value={progress} aria-label={tr('Game loading progress', 'Progres memuat game')} />
          <strong>{Math.floor(progress * 100)}%</strong>
          <p role="status">{progress >= .9 ? tr('Starting the game…', 'Menyiapkan game…') : tr('Downloading game files…', 'Mengunduh file game…')}</p>
          {slow && <small>{tr('The first load can take longer. Keep this page open.', 'Loading pertama bisa lebih lama. Tetap buka halaman ini.')}</small>}
        </>}
        {installPrompt && <button className="play-btn" type="button" onClick={install}>{tr('Install as app', 'Install sebagai aplikasi')}</button>}
      </section>
    </div>}
    </div>
  </div>
}
