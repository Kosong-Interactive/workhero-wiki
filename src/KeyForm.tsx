import { FormEvent, useState } from 'react'
import { unlock } from './demoKey'

/** Asks for the demo key. `onCancel` leaves without one, `onUnlock` runs after the right one. */
export default function KeyForm({ onCancel, onUnlock }: { onCancel: () => void; onUnlock?: () => void }) {
  const [key, setKey] = useState('')
  const [wrong, setWrong] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (await unlock(key)) onUnlock?.()
    else setWrong(true)
  }

  return <form className="key" onSubmit={submit}>
    <h2 id="key-title">Enter your demo key</h2>
    <label htmlFor="demo-key">You need a key to play the demo.</label>
    <input id="demo-key" value={key} onChange={event => { setKey(event.target.value); setWrong(false) }} placeholder="COMFI-XXXX-XXXX" required autoFocus
      autoComplete="off" autoCapitalize="characters" spellCheck={false} aria-invalid={wrong} aria-describedby="key-error" />
    <p id="key-error" className="key-error" role="alert">{wrong && 'That key is not right. Check it and try again.'}</p>
    <div className="key-buttons">
      <button className="button plain" type="button" onClick={onCancel}>Back</button>
      <button className="button" type="submit">Play</button>
    </div>
  </form>
}
