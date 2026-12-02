import { useState } from 'react'
import { wiki, hoursText } from '../data'
import { useLang } from '../i18n'
import Icon from '../components/Icon'
import Currency from '../components/Currency'
import DemoTag from '../components/DemoTag'

export default function Projects() {
  const { tr, lang } = useLang()
  const r = wiki.rules
  const [skill, setSkill] = useState('')
  const jobs = wiki.jobs.filter(j => !skill || j.skill === skill).slice().sort((a, b) => a.requiredLevel - b.requiredLevel)
  return <>
    <h1>Projects</h1>
    <p className="lead">{tr('Jobs from the Projects board. Accept one into the job slot; it moves only while your character works at a desk, at your skill level × (1 + Productivity / 100) per game hour.', 'Job dari papan Projects. Terima satu ke slot job; job hanya berjalan saat karaktermu bekerja di meja, dengan kecepatan level skill × (1 + Productivity / 100) per jam game.')}</p>
    <ul className="bullets">
      <li>{tr('The board shows a few jobs per skill near your level and is drawn again when a skill levels up. A job above your skill level is locked.', 'Papan menampilkan beberapa job per skill di sekitar levelmu dan diacak ulang saat skill naik level. Job di atas level skillmu terkunci.')}</li>
      <li>{tr(`Pay: Cash (scaled by Fame, up to x${r.maxFameMultiplier}), EXP for the job's skill, and Fame. Working drains ${r.workDrainPerHour} Energy an hour.`, `Bayaran: Cash (dikali Fame, sampai x${r.maxFameMultiplier}), EXP untuk skill job itu, dan Fame. Kerja menguras ${r.workDrainPerHour} Energy per jam.`)}</li>
      <li>{tr('The card shows the time left ("Remaining 1 day 6 hours"), red when a third is left, and "Late" after the deadline.', 'Kartu menampilkan sisa waktu ("Remaining 1 day 6 hours"), merah saat tinggal sepertiga, dan "Late" setelah deadline.')}</li>
    </ul>
    <h2>{tr('Late jobs', 'Job terlambat')}</h2>
    <div className="table-wrap"><table><thead><tr><th>{tr('Delivered', 'Diantar')}</th><th>Cash</th><th>EXP</th><th>Fame</th></tr></thead><tbody>
      <tr><td>{tr('On time', 'Tepat waktu')}</td><td>{tr('Full', 'Penuh')}</td><td>{tr('Full', 'Penuh')}</td><td>{tr('Full', 'Penuh')}</td></tr>
      <tr><td>{tr(`Up to ${r.lateHalvedUntilHours} hours late`, `Telat sampai ${r.lateHalvedUntilHours} jam`)}</td><td>{tr('Half', 'Setengah')}</td><td>{tr('Half', 'Setengah')}</td><td>{tr('Full', 'Penuh')}</td></tr>
      <tr><td>{tr(`Up to ${r.lateFameCostUntilHours} hours late`, `Telat sampai ${r.lateFameCostUntilHours} jam`)}</td><td>{tr('Half', 'Setengah')}</td><td>{tr('Half', 'Setengah')}</td><td>{tr('Loses half the job’s Fame', 'Kehilangan setengah Fame job')}</td></tr>
      <tr><td>{tr(`More than ${r.lateFameCostUntilHours} hours late`, `Telat lebih dari ${r.lateFameCostUntilHours} jam`)}</td><td>{tr('None', 'Tidak ada')}</td><td>{tr('Half', 'Setengah')}</td><td>{tr('Loses the job’s Fame', 'Kehilangan Fame job')}</td></tr>
    </tbody></table></div>
    <p className="muted">{tr('Abandoning a job pays nothing; past the deadline it costs Fame the same way. Fame never goes below 0.', 'Membatalkan job tidak memberi apa-apa; setelah deadline, Fame berkurang dengan cara yang sama. Fame tidak pernah di bawah 0.')}</p>
    <h2>{tr(`All ${wiki.jobs.length} jobs`, `Semua ${wiki.jobs.length} job`)}</h2>
    <div className="filters"><label className="field">Skill<select value={skill} onChange={e => setSkill(e.target.value)}>
      <option value="">{tr('All skills', 'Semua skill')}</option><option>Developer</option><option>Designer</option><option>Video Editor</option>
    </select></label></div>
    <div className="table-wrap"><table><thead><tr><th>Job</th><th>Skill</th><th>{tr('Level', 'Level')}</th><th>{tr('Time', 'Waktu')}</th><th>{tr('Pay (at 0 Fame)', 'Bayaran (0 Fame)')}</th><th>EXP</th><th>Fame</th></tr></thead><tbody>
      {jobs.map(j => <tr key={j.id}>
        <td><Icon src={j.icon} size={24} /> <b>{j.title}</b><br /><small className="muted">{j.company} · {j.summary}</small>{j.demoLocked && <><br /><DemoTag /></>}</td>
        <td>{j.skill}</td><td>{j.requiredLevel} <small className="muted">({j.level})</small></td><td>{hoursText(j.hours, lang === 'id')}</td>
        <td><Currency kind="cash" value={j.cash} /></td><td>+{j.exp}</td><td>+{j.fame}</td>
      </tr>)}
    </tbody></table></div>
  </>
}
