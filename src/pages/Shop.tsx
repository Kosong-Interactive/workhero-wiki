import { useMemo, useState } from 'react'
import { wiki } from '../data'
import { useLang } from '../i18n'
import Icon from '../components/Icon'
import Currency from '../components/Currency'

export default function Shop() {
  const { tr } = useLang()
  const groups = useMemo(() => [...new Set(wiki.props.map(p => p.group))], [])
  const [group, setGroup] = useState('')
  const [query, setQuery] = useState('')
  const [demoOnly, setDemoOnly] = useState(false)
  const q = query.trim().toLowerCase()
  const shown = wiki.props.filter(p => (!group || p.group === group) && (!q || (p.name + ' ' + p.category).toLowerCase().includes(q)) && (!demoOnly || !p.demoLocked))
  const categories = [...new Set(shown.map(p => p.group + ' / ' + p.category))]
  const locked = wiki.props.filter(p => p.demoLocked).length
  return <>
    <h1>{tr('Shop & Build', 'Shop & Build')}</h1>
    <p className="lead">{tr(`${wiki.props.length} items, bought with Cash and placed in your room from the Inventory (key I). Some need Fame first (Fame is a requirement, not spent).`, `${wiki.props.length} item, dibeli dengan Cash dan ditaruh di ruanganmu lewat Inventory (tombol I). Sebagian butuh Fame dulu (Fame hanya syarat, tidak terpakai).`)}</p>
    <h2>{tr('Inventory', 'Inventory')}</h2>
    <ul className="bullets">
      <li>{tr(`The room is ${wiki.rules.roomMetres} × ${wiki.rules.roomMetres} m, a floor grid of ${wiki.rules.roomTiles} × ${wiki.rules.roomTiles} tiles of 0.5 m, plus wall spots and small props that sit on desks and shelves. A piece shows green where it fits and red where it does not.`, `Ruangan berukuran ${wiki.rules.roomMetres} × ${wiki.rules.roomMetres} m, grid lantai ${wiki.rules.roomTiles} × ${wiki.rules.roomTiles} tile 0,5 m, ditambah spot dinding dan prop kecil yang diletakkan di meja dan rak. Prop berwarna hijau di tempat yang muat dan merah di tempat yang tidak.`)}</li>
      <li>{tr('A placed prop can be moved, turned, stored in your inventory or sold for half its price. Mood comes from every prop in the room; Productivity from what your character works with (a computer and what is connected to it).', 'Prop yang sudah ditaruh bisa dipindah, diputar, disimpan di inventory atau dijual setengah harga. Mood datang dari semua prop di ruangan; Productivity dari yang dipakai karakter untuk bekerja (komputer dan yang tersambung).')}</li>
      <li>{tr('The starting desk, chair and laptop can be moved and stored but not sold. A second copy you buy can be sold.', 'Meja, kursi dan laptop awal bisa dipindah dan disimpan tetapi tidak bisa dijual. Salinan kedua yang kamu beli bisa dijual.')}</li>
      <li>{tr('The Inventory (backpack button, key I) is where bought and stored props wait and are placed. Walls, windows and doors are a separate menu, Build (hammer button, key B): see How to play.', 'Inventory (tombol tas, tombol I) adalah tempat prop yang dibeli dan disimpan menunggu untuk ditaruh. Dinding, jendela dan pintu ada di menu terpisah, Build (tombol palu, tombol B): lihat Cara main.')}</li>
      <li>{tr('A desktop computer works once its CPU is linked to a monitor and a keyboard; a laptop works on its own.', 'Komputer desktop bisa dipakai setelah CPU-nya tersambung ke monitor dan keyboard; laptop bisa langsung dipakai.')}</li>
    </ul>
    <h2>{tr('Catalog', 'Katalog')}</h2>
    <p className="muted">{tr(`One entry per item; "colours" shows how many colour versions it comes in. ${locked} entries are locked in the demo build.`, `Satu entri per item; "warna" menunjukkan jumlah versi warnanya. ${locked} entri terkunci di versi demo.`)}</p>
    <div className="filters">
      <label className="field">{tr('Group', 'Grup')}<select value={group} onChange={e => setGroup(e.target.value)}><option value="">{tr('All groups', 'Semua grup')}</option>{groups.map(g => <option key={g}>{g}</option>)}</select></label>
      <label className="field">{tr('Search', 'Cari')}<input value={query} onChange={e => setQuery(e.target.value)} placeholder={tr('Name or category', 'Nama atau kategori')} /></label>
      <label className="field"><span><input type="checkbox" checked={demoOnly} onChange={e => setDemoOnly(e.target.checked)} /> {tr('Only what the demo sells', 'Hanya yang dijual di demo')}</span></label>
    </div>
    {shown.length === 0 && <p>{tr('No items match.', 'Tidak ada item yang cocok.')}</p>}
    {categories.map(cat => <section key={cat}>
      <h3>{cat}</h3>
      <div className="product-grid">{shown.filter(p => p.group + ' / ' + p.category === cat).map(p => <article key={p.id} className={'product-card' + (p.demoLocked ? ' locked' : '')}>
        <div className="product-image">
          <Icon src={p.icon} size={120} alt={p.name} />
          {p.demoLocked && <span className="product-ribbon">Not available on Demo</span>}
          {p.starter && <span className="product-tag">{tr('Starting item', 'Item awal')}</span>}
        </div>
        <div className="product-body">
          <h3 className="product-name" title={p.name}>{p.name}</h3>
          <div className="product-price"><Currency kind="cash" value={p.price} /></div>
          <div className="product-chips">
            {p.fame > 0 && <span className="chip fame">★ {tr('Needs', 'Butuh')} {p.fame} Fame</span>}
            {p.productivity > 0 && <span className="chip productivity">+{p.productivity} Productivity</span>}
            {p.mood > 0 && <span className="chip mood">+{p.mood} Mood</span>}
          </div>
          {p.colours > 1 && <div className="product-colours">{p.colours} {tr('colours', 'warna')}</div>}
        </div>
      </article>)}</div>
    </section>)}
  </>
}
