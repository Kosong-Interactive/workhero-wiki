import { useEffect, useState, type FormEvent } from 'react'
import { isOpen, isSignedIn, signIn } from '../npc-login'
import Player, { type Build } from './Player'

const creator: Build = {
  folder: '/npc-creator-html/',
  title: 'Comfinette NPC Creator',
  turn: 'The NPC Creator works in landscape only',
  turnHint: 'to open it.',
  mouse: 'The NPC Creator works best with a mouse and keyboard.',
  open: 'Got it',
  downloading: 'Downloading the NPC Creator...',
  starting: 'Opening the wardrobe...',
  failed: 'Could not load the NPC Creator',
}

export default function NpcCreator() {
  const [inside, setInside] = useState(isSignedIn)
  const [checking, setChecking] = useState(false)
  const [problem, setProblem] = useState('')

  useEffect(() => {
    const title = document.title
    document.title = creator.title
    return () => { document.title = title }
  }, [])

  async function enter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setChecking(true)
    setProblem('')
    try {
      if (await signIn(String(form.get('username')), String(form.get('password')))) setInside(true)
      else setProblem('Wrong username or password.')
    } catch {
      setProblem('This browser could not check the password. Try another one.')
    } finally {
      setChecking(false)
    }
  }

  if (inside) return <Player build={creator} version={null} />
  return <main className="player">
    <div className="loading">
      <section>
        <img src="/comfinette-logo.webp" width="1200" height="314" alt="Comfinette" />
        <h1>NPC Creator</h1>
        {isOpen ? <>
          <p>Make a character and send it to us. It may walk into the game.</p>
          <form className="login" onSubmit={enter}>
            <label>Username<input name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} required /></label>
            <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
            <p className="problem" role="alert">{problem}</p>
            <button className="button" type="submit" disabled={checking}>{checking ? 'Checking...' : 'Open'}</button>
          </form>
        </> : <p>The creator is not open yet.</p>}
      </section>
    </div>
  </main>
}
