import { useNavigate } from 'react-router-dom'
import KeyForm from '../KeyForm'

/** The game's address opened without the demo key: nothing of the game is downloaded yet. */
export default function Locked() {
  const navigate = useNavigate()
  return <main className="loading">
    <h1 className="sr-only">Comfinette</h1>
    <section className="key-card"><KeyForm onCancel={() => navigate('/')} /></section>
  </main>
}
