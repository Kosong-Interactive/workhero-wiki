import { Link } from 'react-router-dom'
import { wiki } from '../data'
import { useLang } from '../i18n'
import PlayButton from '../components/PlayButton'
import Icon from '../components/Icon'
import Currency from '../components/Currency'

export default function Home() {
  const { tr } = useLang()
  const r = wiki.rules
  const links: [string, string, string, string, string, string][] = [
    ['/how-to-play', 'How to play', 'Cara main', wiki.icons.job, 'The daily loop, Energy, Mood, Productivity, time and keys.', 'Alur harian, Energy, Mood, Productivity, waktu dan tombol.'],
    ['/learn', 'Learn', 'Learn', wiki.icons.learn, 'Lessons that turn study hours into EXP and skill levels.', 'Lesson yang mengubah jam belajar menjadi EXP dan level skill.'],
    ['/projects', 'Projects', 'Projects', wiki.icons.projects, 'Jobs to accept, work on at the desk and deliver on time.', 'Job yang diterima, dikerjakan di meja dan diantar tepat waktu.'],
    ['/shop', 'Shop & Inventory', 'Shop & Inventory', wiki.icons.shop, `${wiki.props.length} items to buy, place, store or sell.`, `${wiki.props.length} item untuk dibeli, ditaruh, disimpan atau dijual.`],
    ['/missions', 'Missions & Achievements', 'Misi & Achievement', wiki.icons.missions, 'Goals that pay Cash and Fame, and long milestones.', 'Target yang memberi Cash dan Fame, serta pencapaian jangka panjang.'],
    ['/coworkers', 'Coworkers', 'Coworker', wiki.icons.coworker, 'Hiring help: the next phase of the game.', 'Merekrut rekan kerja: fase berikutnya dari game.'],
  ]
  return (
    <>
      <div className="hero-intro">
        <div>
          <h1>{tr('Learn. Work. Grow your room.', 'Belajar. Kerja. Kembangkan ruanganmu.')}</h1>
          <p className="lead">{tr('WorkHero: Idle Management is a cozy idle game about a developer at home. Study to level your skills, take on jobs, deliver them at your desk, and spend what you earn on a room you build yourself.', 'WorkHero: Idle Management adalah game idle yang santai tentang seorang developer di rumah. Belajar untuk menaikkan skill, ambil job, kerjakan di meja, lalu belanjakan hasilnya untuk ruangan yang kamu bangun sendiri.')}</p>
          <PlayButton big>▶ {tr('Play WorkHero', 'Main WorkHero')}</PlayButton>
        </div>
        <img className="hero-art" src="/og-image.jpg" alt={tr('WorkHero developer at a home desk', 'Developer WorkHero di meja rumah')} />
      </div>
      <div className="flow">{tr('Learn → skill level → Projects → work at the desk → Cash, EXP and Fame → Shop → a better room', 'Learn → level skill → Projects → kerja di meja → Cash, EXP dan Fame → Shop → ruangan yang lebih baik')}</div>
      <section>
        <h2>{tr('Your first day', 'Hari pertamamu')}</h2>
        <ol className="bullets">
          <li>{tr('The room starts empty with your character in it. The Inventory opens by itself: place the starting desk, chair and laptop from your storage.', 'Ruangan dimulai kosong dengan karaktermu. Inventory terbuka sendiri: taruh meja, kursi dan laptop awal dari storage.')}</li>
          <li>{tr('Open Projects and accept a job you have the level for. It goes into the job slot.', 'Buka Projects dan terima job yang levelnya cukup. Job masuk ke slot job.')}</li>
          <li>{tr('Right-click the laptop or the chair and choose Work. The job only moves while your character works at the desk.', 'Klik kanan laptop atau kursi lalu pilih Work. Job hanya berjalan saat karaktermu bekerja di meja.')}</li>
          <li>{tr('Finish before the deadline for full pay. Rest on a seat when Energy runs low.', 'Selesaikan sebelum deadline untuk bayaran penuh. Istirahat di kursi saat Energy menipis.')}</li>
        </ol>
        <p className="muted">{tr('A new game starts with', 'Game baru dimulai dengan')} <Currency kind="cash" value={r.startingCash} /> {tr('and no Fame. There is no reset.', 'dan tanpa Fame. Tidak ada reset.')}</p>
      </section>
      <div className="card-grid shop guide-grid">
        {links.map(([to, en, id, icon, desc, descId]) => (
          <Link className="shop-card guide-card" to={to} key={to}><Icon src={icon} size={40} /><h3>{tr(en, id)}</h3><p>{tr(desc, descId)}</p></Link>
        ))}
      </div>
    </>
  )
}
