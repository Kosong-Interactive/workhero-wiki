import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { checkAgain, useUnlocked } from './demoKey'
import Home from './pages/Home'
import Locked from './pages/Locked'
import Play from './pages/Play'

export default function App() {
  const { search } = useLocation()
  const unlocked = useUnlocked()
  useEffect(() => { void checkAgain() }, [])
  const version = new URLSearchParams(search).get('v')
  return <Routes>
    <Route path="/" element={<Home />} />
    <Route path="/play" element={unlocked ? <Play key={version} version={version} /> : <Locked />} />
    {/* The address the game had on the old site. */}
    <Route path="/play/webgl" element={<Navigate to={'/play' + search} replace />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
}
