import { wiki } from '../data'
import { useLang } from '../i18n'
import Icon from '../components/Icon'
import Currency from '../components/Currency'
import DemoTag from '../components/DemoTag'

export default function Missions() {
  const { tr } = useLang()
  const cash = wiki.missions.reduce((a, m) => a + m.cash, 0)
  const fame = wiki.missions.reduce((a, m) => a + m.fame, 0)
  return <>
    <h1>{tr('Missions & Achievements', 'Misi & Achievement')}</h1>
    <h2><Icon src={wiki.icons.missions} size={28} /> {tr('Missions', 'Misi')}</h2>
    <p>{tr(`${wiki.missions.length} goals, each claimed once from the Missions panel (key M) once it is done. Together they pay`, `${wiki.missions.length} target, masing-masing diklaim sekali dari panel Missions (tombol M) setelah selesai. Totalnya memberi`)} <Currency kind="cash" value={cash} /> {tr('and', 'dan')} <Currency kind="fame" value={fame} />. {tr('Productivity and Mood count the best the room has shown, so standing up does not lose them.', 'Productivity dan Mood dihitung dari nilai terbaik yang pernah dicapai ruangan, jadi berdiri tidak menghilangkannya.')}</p>
    <div className="table-wrap"><table><thead><tr><th>{tr('Mission', 'Misi')}</th><th>{tr('Goal', 'Target')}</th><th>{tr('Reward', 'Hadiah')}</th></tr></thead><tbody>
      {wiki.missions.map(m => <tr key={m.id}><td><b>{m.title}</b><br /><small className="muted">{m.description}</small></td><td>{m.goal.toLocaleString('en-US')}</td>
        <td>{m.cash > 0 && <Currency kind="cash" value={m.cash} />} {m.fame > 0 && <Currency kind="fame" value={m.fame} />}</td></tr>)}
    </tbody></table></div>
    <h2><Icon src={wiki.icons.achievements} size={28} /> Achievements</h2>
    <p>{tr(`${wiki.achievements.length} long milestones (key A). They unlock by themselves, pay nothing and stay unlocked even if the number drops again.`, `${wiki.achievements.length} pencapaian jangka panjang (tombol A). Terbuka sendiri, tidak memberi hadiah dan tetap terbuka walau angkanya turun lagi.`)}</p>
    <div className="table-wrap"><table><thead><tr><th>Achievement</th><th>{tr('Goal', 'Target')}</th></tr></thead><tbody>
      {wiki.achievements.map(a => <tr key={a.id}><td><b>{a.title}</b><br /><small className="muted">{a.description}</small>{a.demoLocked && <><br /><DemoTag /></>}</td><td>{a.goal.toLocaleString('en-US')}</td></tr>)}
    </tbody></table></div>
  </>
}
