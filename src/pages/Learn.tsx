import { wiki, hoursText } from '../data'
import { useLang } from '../i18n'
import Icon from '../components/Icon'
import Currency from '../components/Currency'
import DemoTag from '../components/DemoTag'

const SKILLS = ['Developer', 'Designer', 'Video Editor']

export default function Learn() {
  const { tr, lang } = useLang()
  const skillIcon: Record<string, string> = { Developer: wiki.icons.developer, Designer: wiki.icons.designer, 'Video Editor': wiki.icons.videoEditor }
  return <>
    <h1>Learn</h1>
    <p className="lead">{tr('Lessons turn study hours into EXP. Start one on the Learn tab: it goes into the lesson slot, and its hours count only while your character studies (right-click a laptop or chair, Learn >).', 'Lesson mengubah jam belajar menjadi EXP. Mulai dari tab Learn: lesson masuk ke slot lesson, dan jamnya hanya dihitung saat karaktermu belajar (klik kanan laptop atau kursi, Learn >).')}</p>
    <ul className="bullets">
      <li>{tr('Three kinds per skill: an online course, a tutorial video and a podcast. A bigger lesson pays more EXP and needs more Fame.', 'Tiga jenis per skill: kursus online, video tutorial dan podcast. Lesson yang lebih besar memberi EXP lebih banyak dan butuh Fame lebih banyak.')}</li>
      <li>{tr('Fame is only a requirement: starting a lesson does not spend it.', 'Fame hanya syarat: memulai lesson tidak menghabiskannya.')}</li>
      <li>{tr(`Studying drains ${wiki.rules.learnDrainPerHour} Energy an hour. Abandoning a lesson loses the study done and pays nothing.`, `Belajar menguras ${wiki.rules.learnDrainPerHour} Energy per jam. Membatalkan lesson menghilangkan jam belajar dan tidak memberi apa-apa.`)}</li>
    </ul>
    {SKILLS.map(skill => <section key={skill}>
      <h2><Icon src={skillIcon[skill]} size={28} /> {skill}</h2>
      <div className="table-wrap"><table><thead><tr><th>{tr('Lesson', 'Lesson')}</th><th>{tr('Kind', 'Jenis')}</th><th>{tr('Study time', 'Waktu belajar')}</th><th>EXP</th><th>{tr('Fame needed', 'Fame dibutuhkan')}</th></tr></thead><tbody>
        {wiki.lessons.filter(l => l.skill === skill).map(l => <tr key={l.id}>
          <td><Icon src={l.icon} size={24} /> <b>{l.title}</b><br /><small className="muted">{l.source} · {l.summary}</small>{l.demoLocked && <><br /><DemoTag /></>}</td>
          <td>{l.kind}</td><td>{hoursText(l.hours, lang === 'id')}</td><td>+{l.exp}</td><td>{l.fame > 0 ? <Currency kind="fame" value={l.fame} /> : tr('None', 'Tidak ada')}</td>
        </tr>)}
      </tbody></table></div>
    </section>)}
  </>
}
