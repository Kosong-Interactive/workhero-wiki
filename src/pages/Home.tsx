import { Link } from 'react-router-dom'

// The desktop builds are put in this folder by hand; it must be shared with anyone who has the link.
const DOWNLOADS = 'https://drive.google.com/drive/folders/1oriAV1oCf4DH8Z6SVepWZS9qcsdYLKsp'

export default function Home() {
  return <main className="home">
    <img className="home-tape" src="/home-tape.webp" width="2640" height="420" alt="" />
    <h1><img src="/comfinette-logo.webp" width="1200" height="314" alt="Comfinette" /></h1>
    <div className="home-menu">
      <p>Start a clothing label from home. Sew clothes, ship orders and open your own store.</p>
      <Link className="button" to="/play">Play on browser</Link>
      <a className="button plain" href={DOWNLOADS} target="_blank" rel="noopener noreferrer">Download game</a>
      <small>This is a demo, still in development. The game asks for your demo key.</small>
    </div>
  </main>
}
