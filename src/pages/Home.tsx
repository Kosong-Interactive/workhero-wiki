import { MouseEvent, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useUnlocked } from '../demoKey'
import KeyForm from '../KeyForm'

export default function Home() {
  const unlocked = useUnlocked()
  const navigate = useNavigate()
  const asking = useRef<HTMLDialogElement>(null)

  function play(event: MouseEvent) {
    if (unlocked) return
    event.preventDefault()
    asking.current?.showModal()
  }

  return <main className="home">
    <img className="home-tape" src="/home-tape.webp" width="2640" height="420" alt="" />
    <h1><img src="/comfinette-logo.webp" width="1200" height="314" alt="Comfinette" /></h1>
    <div className="home-menu">
      <p>Start a clothing label from home. Sew clothes, ship orders and open your own store.</p>
      <Link className="button" to="/play" onClick={play}>Play the demo</Link>
      <small>This is a demo, still in development. Best on a computer with a mouse.</small>
    </div>
    <dialog ref={asking} className="key-card" aria-labelledby="key-title">
      <KeyForm onCancel={() => asking.current?.close()} onUnlock={() => navigate('/play')} />
    </dialog>
  </main>
}
