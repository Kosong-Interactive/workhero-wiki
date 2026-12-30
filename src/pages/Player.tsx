import { useEffect, useRef, useState } from 'react'

const PORTRAIT = '(orientation: portrait)'

/** What differs between the two Unity builds the site shows: the game and the NPC Creator. */
export type Build = { folder: string; title: string; turn: string; turnHint: string; mouse: string; open: string; downloading: string; starting: string; failed: string }

export default function Player({ build: page, version }: { build: Build; version: string | null }) {
  // Without ?v= the browser could keep an old build: the build's own GUID.txt changes every build, so it is the default version.
  const [build, setBuild] = useState<string | null>(version)
  const [buildKnown, setBuildKnown] = useState(version !== null || typeof window === 'undefined')
  const frame = useRef<HTMLIFrameElement>(null)
  const [attempt, setAttempt] = useState(0)
  const [loading, setLoading] = useState(true)
  const [progress, setProgress] = useState(0)
  const [failed, setFailed] = useState(false)
  const [slow, setSlow] = useState(false)
  // A phone or tablet (no hover, a finger as the main pointer) cannot use the room's tools yet: they need a mouse and keyboard.
  const [touchOnly] = useState(() => typeof window !== 'undefined' && window.matchMedia('(hover: none) and (pointer: coarse)').matches)
  const [noticeClosed, setNoticeClosed] = useState(false)

  // Landscape only (user, 2026-12-26). The game is not even downloaded in portrait; once it runs, turning the device covers it and keeps it alive.
  const [portrait, setPortrait] = useState(() => typeof window !== 'undefined' && window.matchMedia(PORTRAIT).matches)
  const [started, setStarted] = useState(!portrait)
  useEffect(() => {
    const query = window.matchMedia(PORTRAIT)
    function turn() { setPortrait(query.matches); if (!query.matches) setStarted(true) }
    turn()
    query.addEventListener('change', turn)
    return () => query.removeEventListener('change', turn)
  }, [])

  useEffect(() => {
    if (version !== null) return
    let cancelled = false
    fetch(page.folder + 'GUID.txt', { cache: 'no-store' })
      .then(r => (r.ok ? r.text() : ''))
      .then(text => { if (!cancelled) setBuild(/^[\w-]{1,64}$/.test(text.trim()) ? text.trim() : null) })
      .catch(() => {})
      .finally(() => { if (!cancelled) setBuildKnown(true) })
    return () => { cancelled = true }
  }, [page.folder, version])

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
    const timer = started ? window.setTimeout(() => setSlow(true), 15000) : undefined
    return () => { window.removeEventListener('message', receive); window.clearTimeout(timer) }
  }, [attempt, started])

  function retry() {
    setProgress(0); setFailed(false); setSlow(false); setLoading(true)
    setAttempt(value => value + 1)
  }

  const gameUrl = page.folder + 'index.html' + (build ? '?' + new URLSearchParams({ v: build }) : '')
  return <main className="player">
    <h1 className="sr-only">{page.title}</h1>
    {portrait && <div className="turn" role="alert">
      <svg viewBox="0 0 64 64" fill="none" stroke="#2b2530" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="4" y="6" width="26" height="44" rx="5" fill="#fff8e7" /><rect x="22" y="34" width="38" height="24" rx="5" fill="#f6b93b" /><path d="M38 10c9 0 14 5 14 14M46 19l6 6 6-6" />
      </svg>
      <h2>{page.turn}</h2>
      <p>{touchOnly ? 'Turn your device sideways' : 'Make the window wider'} {page.turnHint}</p>
    </div>}
    {touchOnly && !noticeClosed && <div className="notice" role="note">
      <p>{page.mouse}</p>
      <button type="button" onClick={() => setNoticeClosed(true)}>{page.open}</button>
    </div>}
    <div className="stage" aria-busy={loading}>
      {buildKnown && started && <iframe key={attempt} ref={frame} src={gameUrl} title={page.title} allow="autoplay; fullscreen" allowFullScreen />}
      {loading && <div className="loading">
        <section>
          <img src="/comfinette-logo.webp" width="1200" height="314" alt="" />
          {failed ? <>
            <h2 role="alert">{page.failed}</h2>
            <p>Check your connection and try again.</p>
            <button className="button" type="button" onClick={retry}>Try again</button>
          </> : <>
            <progress max="1" value={progress} aria-label="Game loading progress" />
            <strong>{Math.floor(progress * 100)}%</strong>
            <p role="status">{progress >= .9 ? page.starting : page.downloading}</p>
            {slow && <small>The first load can take longer. Keep this page open.</small>}
          </>}
        </section>
      </div>}
    </div>
  </main>
}
