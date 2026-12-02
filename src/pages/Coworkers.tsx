import { wiki } from '../data'
import { useLang } from '../i18n'
import Icon from '../components/Icon'

/** The game's Coworkers button opens a "404" page for now (user, 2026-12-02); the wiki says the same and what is planned. */
export default function Coworkers() {
  const { tr } = useLang()
  return <>
    <h1><Icon src={wiki.icons.coworker} size={36} /> {tr('Coworkers', 'Coworker')}</h1>
    <div className="callout" style={{ textAlign: 'center' }}>
      <p className="big-404">404</p>
      <p><b>{tr('Coworkers are not in the game yet', 'Coworker belum ada di game')}</b></p>
      <p className="muted">{tr('The Coworkers button sits under Learn. In the demo it opens a page that says "Coworker not available on demo".', 'Tombol Coworker ada di bawah Learn. Di demo, tombol ini membuka halaman bertuliskan "Coworker not available on demo".')}</p>
    </div>
    <h2>{tr('Planned for the next phase', 'Rencana fase berikutnya')}</h2>
    <ul className="bullets">
      <li>{tr('Hire a freelancer, an AI subscription or a pair programmer.', 'Rekrut freelancer, langganan AI atau pair programmer.')}</li>
      <li>{tr('Hiring hands you their desk, chair and laptop to place in your room.', 'Merekrut memberimu meja, kursi dan laptop mereka untuk ditaruh di ruangan.')}</li>
      <li>{tr('Coworkers level up to a cap with Fame and a Learn time; a coworker learns on their own.', 'Coworker naik level sampai batas dengan Fame dan waktu Learn; coworker belajar sendiri.')}</li>
    </ul>
    <p className="muted">{tr('Plans may change before coworkers ship.', 'Rencana bisa berubah sebelum coworker dirilis.')}</p>
  </>
}
