import { FormEvent, useState } from 'react'
import { KeyAnswer, unlock } from './demoKey'

const REASONS: Record<Exclude<KeyAnswer, 'ok'>, string> = {
  wrong: 'That key is not right. Check it and try again.',
  used: 'This key is already used on two devices.',
  blocked: 'This key does not work any more.',
  offline: 'The key could not be checked. Check your connection and try again.',
}

/** Asks for the demo key. `onCancel` leaves without one, `onUnlock` runs after the right one. */
export default function KeyForm({ onCancel, onUnlock }: { onCancel: () => void; onUnlock?: () => void }) {
  const [key, setKey] = useState('')
  const [reason, setReason] = useState('')
  const [checking, setChecking] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setChecking(true)
    const answer = await unlock(key)
    setChecking(false)
    if (answer === 'ok') onUnlock?.()
    else setReason(REASONS[answer])
  }

  return <form className="key" onSubmit={submit}>
    <h2 id="key-title">Enter your demo key</h2>
    <label htmlFor="demo-key">You need a key to play the demo. It works on two devices.</label>
    <input id="demo-key" value={key} onChange={event => { setKey(event.target.value); setReason('') }} placeholder="COMFIXXXXXXXX" required autoFocus
      autoComplete="off" autoCapitalize="characters" spellCheck={false} aria-invalid={reason !== ''} aria-describedby="key-error" />
    <p id="key-error" className="key-error" role="alert">{reason}</p>
    <div className="key-buttons">
      <button className="button plain" type="button" onClick={onCancel}>Back</button>
      <button className="button" type="submit" disabled={checking}>{checking ? 'Checking…' : 'Play'}</button>
    </div>
  </form>
}
