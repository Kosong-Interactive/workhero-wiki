import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Home from './pages/Home'
import Play from './pages/Play'

export default function App() {
  const { search } = useLocation()
  const version = new URLSearchParams(search).get('v')
  return <Routes>
    <Route path="/" element={<Home />} />
    <Route path="/play" element={<Play key={version} version={version} />} />
    {/* The address the game had on the old site. */}
    <Route path="/play/webgl" element={<Navigate to={'/play' + search} replace />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
}
