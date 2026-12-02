import { Link } from 'react-router-dom'
import { GAME_PLAYABLE, PLAY_URL } from '../config'
import { useLang } from '../i18n'

export default function Play() {
  const { tr } = useLang()
  return <>
    <h1>{tr('Play WorkHero', 'Main WorkHero')}</h1>
    <p className="lead">{tr('Choose where you want to play. Your next release starts here.', 'Pilih tempat bermainmu. Release berikutnya dimulai di sini.')}</p>
    <div className="card-grid play-platforms">
      <section className="shop-card play-platform" aria-labelledby="browser-title">
        <div className="platform-symbol" aria-hidden="true">
          <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="26" height="18" rx="3" /><path d="M11 28h10M16 23v5M13 10l7 4-7 4z" /></svg>
        </div>
        <span className="badge">Unity WebGL</span>
        <h2 id="browser-title">{tr('Play in your browser', 'Main di browser')}</h2>
        <p>{tr('Play WorkHero right here. No download needed.', 'Main WorkHero langsung di sini. Tidak perlu download.')}</p>
        {GAME_PLAYABLE ? <Link className="play-btn" to={PLAY_URL}>{tr('Play now', 'Main sekarang')} <span aria-hidden="true">▶</span></Link>
          : <button className="play-btn" type="button" disabled>{tr('Under development', 'Dalam pengembangan')}</button>}
        <small className="muted">{tr('Play inside this website.', 'Main langsung di website ini.')}</small>
      </section>
      <section className="shop-card play-platform" aria-labelledby="steam-title">
        <div className="platform-symbol" aria-hidden="true">
          <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="6" width="26" height="16" rx="3" /><path d="M12 27h8M16 22v5" /><circle cx="20" cy="14" r="3" /><path d="M17.5 15.5L9 19" /></svg>
        </div>
        <span className="badge">PC · Steam</span>
        <h2 id="steam-title">{tr('Coming to Steam', 'Segera di Steam')}</h2>
        <p>{tr('The full game is headed for Steam on PC.', 'Game lengkapnya akan hadir di Steam untuk PC.')}</p>
        <button className="play-btn" type="button" disabled aria-describedby="steam-note">Steam</button>
        <small id="steam-note" className="muted">{tr('Coming soon', 'Segera hadir')}</small>
      </section>
    </div>
  </>
}
