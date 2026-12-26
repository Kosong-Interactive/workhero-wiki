import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { install, installSteps, isPhone, useInstalled } from '../install'

export default function Home() {
  const installed = useInstalled()
  const [phone] = useState(() => typeof window !== 'undefined' && isPhone())
  const steps = useRef<HTMLDialogElement>(null)
  const [help, setHelp] = useState({ text: '', apart: false })
  const label = phone ? 'Add to home screen' : 'Save to desktop'

  async function save() {
    if (await install()) return
    setHelp(installSteps(navigator.userAgent))
    steps.current?.showModal()
  }

  return <main className="home">
    <img className="home-tape" src="/home-tape.webp" width="2640" height="420" alt="" />
    <h1><img src="/comfinette-logo.webp" width="1200" height="267" alt="Comfinette" /></h1>
    <div className="home-menu">
      <p>Start a clothing label from home. Sew clothes, ship orders and open your own store.</p>
      <div className="home-buttons">
        <Link className="button" to="/play">Play the demo</Link>
        {!installed && <button className="button plain" type="button" onClick={save}>{label}</button>}
      </div>
      <small>This is a demo, still in development. Best on a computer with a mouse.</small>
    </div>
    <dialog ref={steps} className="steps" aria-labelledby="steps-title">
      <h2 id="steps-title">{label}</h2>
      <p>{help.text}</p>
      {help.apart && <p>Do this before you start: a game saved in this browser does not move with it.</p>}
      <form method="dialog"><button className="button">OK</button></form>
    </dialog>
  </main>
}
