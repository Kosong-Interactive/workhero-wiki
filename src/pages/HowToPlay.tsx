import { Link } from 'react-router-dom'
import { wiki } from '../data'
import { useLang } from '../i18n'
import Icon from '../components/Icon'

export default function HowToPlay() {
  const { tr } = useLang()
  const r = wiki.rules
  const keys: [string, string, string][] = [
    ['Space', 'Pause', 'Pause'], ['1 / 2 / 3', 'Normal speed / fast speed (x' + r.fastSpeed + ') / faster speed (x10)', 'Kecepatan normal / cepat (x' + r.fastSpeed + ') / lebih cepat (x10)'],
    ['B', 'Build: walls, windows and doors', 'Build: dinding, jendela dan pintu'], ['I', 'Inventory: place, move and store props', 'Inventory: taruh, pindah dan simpan prop'], ['S', 'Shop', 'Shop'], ['P', 'Projects', 'Projects'], ['L', 'Learn', 'Learn'],
    ['J', 'The job slot', 'Slot job'], ['T', 'The lesson slot', 'Slot lesson'], ['M', 'Missions', 'Misi'], ['A', 'Achievements', 'Achievement'],
    ['R', 'Turn the wall piece (Build)', 'Putar potongan dinding (Build)'], ['W', 'Walls: auto up and down / always low', 'Dinding: naik-turun otomatis / selalu rendah'], ['O', 'Settings', 'Settings'], ['+ / -', 'Zoom', 'Zoom'], ['Esc', 'Close the open panel', 'Tutup panel yang terbuka'],
  ]
  return <>
    <h1>{tr('How to play', 'Cara main')}</h1>
    <p className="lead">{tr('An idle game with decisions: you choose what to learn, which job to take, what to buy and where to put it, and where your character sits and what they do.', 'Game idle dengan keputusan: kamu memilih apa yang dipelajari, job yang diambil, barang yang dibeli dan tempatnya, serta di mana karaktermu duduk dan apa yang dikerjakan.')}</p>
    <div className="flow">{tr('Learn → EXP → skill level → better jobs → Cash, EXP and Fame → props → Mood and Productivity', 'Learn → EXP → level skill → job lebih baik → Cash, EXP dan Fame → prop → Mood dan Productivity')}</div>

    <h2>{tr('Telling your character what to do', 'Memberi perintah ke karakter')}</h2>
    <p>{tr('Right-click the room: Walk here, Rest, Work > and Learn > on a computer or chair, and Stand up. Work moves the job in the job slot; Learn counts study hours for the lesson in the lesson slot. Nothing moves while the character does something else.', 'Klik kanan ruangan: Walk here, Rest, Work > dan Learn > di komputer atau kursi, serta Stand up. Work menjalankan job di slot job; Learn menghitung jam belajar untuk lesson di slot lesson. Tidak ada yang berjalan saat karakter melakukan hal lain.')}</p>

    <h2>{tr('Building walls', 'Membangun dinding')}</h2>
    <p>{tr('Build and the Inventory are two separate menus. The Inventory (backpack button, key I) is where you place, move and store the props you bought in the Shop. Build (hammer button, key B) is for the room itself: walls, windows and doors.', 'Build dan Inventory adalah dua menu terpisah. Inventory (tombol tas, tombol I) adalah tempat menaruh, memindah dan menyimpan prop yang dibeli di Shop. Build (tombol palu, tombol B) untuk ruangannya sendiri: dinding, jendela dan pintu.')}</p>
    <p>{tr('Press B (the hammer button) to build walls, windows and doors in the room. The card has three tabs (Walls, Windows, Doors) with several styles and colours each; a wall piece is 2.5 m long and costs Cash (about 25 for a wall, 30 for a window, 40 for a door; brick and wide windows cost a little more). Click or drag on the floor to build a run of pieces, and press R to turn the piece in 45° steps. The piece shows as a ghost, green where it fits and red where it does not (a prop in the way, outside the room, or not enough Cash). Built walls block walking and props.', 'Tekan B (tombol palu) untuk membangun dinding, jendela dan pintu di ruangan. Kartunya punya tiga tab (Walls, Windows, Doors) dengan beberapa gaya dan warna; satu potongan dinding panjangnya 2,5 m dan harganya Cash (sekitar 25 untuk dinding, 30 jendela, 40 pintu; bata dan jendela lebar sedikit lebih mahal). Klik atau drag di lantai untuk membangun deretan potongan, dan tekan R untuk memutarnya per 45°. Potongan tampil sebagai ghost, hijau kalau muat dan merah kalau tidak (ada prop, di luar ruangan, atau Cash kurang). Dinding yang dibangun menghalangi jalan dan prop.')}</p>
    <ul>
      <li>{tr('Window and Door tools turn a plain wall piece you built into a window or door. A door is two tiles wide: your character needs one to reach a desk behind a wall, and nothing warns you if you forget.', 'Alat Window dan Door mengubah potongan dinding polos yang kamu bangun menjadi jendela atau pintu. Pintu selebar dua tile: karakter butuh pintu untuk mencapai meja di balik dinding, dan tidak ada peringatan kalau kamu lupa.')}</li>
      <li>{tr('Grab picks a built wall, window or door up (it is outlined as a box) and puts it down somewhere else for free, keeping its style. Right click or Esc puts it back.', 'Grab mengambil dinding, jendela atau pintu yang sudah dibangun (diberi outline kotak) dan menaruhnya di tempat lain gratis, dengan gaya yang sama. Klik kanan atau Esc mengembalikannya.')}</li>
      <li>{tr('Bulldoze removes a piece and refunds half its price.', 'Bulldoze menghapus potongan dan mengembalikan setengah harganya.')}</li>
      <li>{tr('Walls between the camera and your character drop to a low height as the character walks into the room, so you can always see them; while the Build card is open every wall stays full height. Hold the right mouse button and drag left or right to turn the view. Two round buttons under the skill card choose how walls behave: Auto (as above) or Always low; the W key switches between them.', 'Dinding yang berada di antara kamera dan karakter turun jadi rendah saat karakter masuk ke ruangan, jadi karakter selalu terlihat; selama kartu Build terbuka semua dinding tetap penuh. Tahan klik kanan dan geser kiri atau kanan untuk memutar tampilan. Dua tombol bulat di bawah kartu skill memilih perilaku dinding: Auto (seperti di atas) atau Selalu rendah; tombol W berpindah di antara keduanya.')}</li>
    </ul>

    <h2>{tr('Stats', 'Stat')}</h2>
    <div className="table-wrap"><table><thead><tr><th>Stat</th><th>{tr('Comes from', 'Berasal dari')}</th><th>{tr('Does', 'Fungsi')}</th></tr></thead><tbody>
      <tr><td>{tr('Skill level', 'Level skill')}</td><td>{tr('EXP from lessons and jobs', 'EXP dari lesson dan job')}</td><td>{tr(`Three skills (Developer, Designer, Video Editor), level 1 to ${r.skillMaxLevel}. The level is your work speed and decides which jobs you can take. Each level needs ${r.expPerLevelStep} EXP more than the last.`, `Tiga skill (Developer, Designer, Video Editor), level 1 sampai ${r.skillMaxLevel}. Level adalah kecepatan kerjamu dan menentukan job yang bisa diambil. Tiap level butuh ${r.expPerLevelStep} EXP lebih banyak dari sebelumnya.`)}</td></tr>
      <tr><td>Energy (0–100)</td><td>{tr('Rest', 'Istirahat')}</td><td>{tr(`Work drains ${r.workDrainPerHour} an hour, study ${r.learnDrainPerHour}. Sitting relaxed on any seat restores ${r.restPerHour} an hour, standing or walking ${r.idleRestPerHour}. Below ${r.slowBelow} work goes at half speed (and stays half speed at 0) and your character moves with a bad back. Nothing locks.`, `Kerja menguras ${r.workDrainPerHour} per jam, belajar ${r.learnDrainPerHour}. Duduk santai di kursi mana pun memulihkan ${r.restPerHour} per jam, berdiri atau jalan ${r.idleRestPerHour}. Di bawah ${r.slowBelow} kerja jadi setengah kecepatan (tetap setengah di 0) dan karaktermu bergerak dengan sakit punggung. Tidak ada yang terkunci.`)}</td></tr>
      <tr><td>Mood</td><td>{tr('The props standing in the room your character is in: walls and doors divide the floor into rooms, and each room counts only its own props', 'Prop yang ada di ruangan tempat karakter berada: dinding dan pintu membagi lantai jadi beberapa ruangan, dan tiap ruangan hanya menghitung propnya sendiri')}</td><td>{tr('Slows the Energy drain: a Mood of 100 halves it. The bar stops at 100, the total does not.', 'Memperlambat pengurasan Energy: Mood 100 membuatnya setengah. Bar berhenti di 100, totalnya tidak.')}</td></tr>
      <tr><td>Productivity</td><td>{tr('The props your character works with', 'Prop yang dipakai karakter untuk bekerja')}</td><td>{tr(`Raises work speed: progress per hour = skill level × (1 + Productivity / 100), up to double at ${r.maxProductivity}.`, `Menaikkan kecepatan kerja: progres per jam = level skill × (1 + Productivity / 100), sampai dua kali lipat di ${r.maxProductivity}.`)}</td></tr>
      <tr><td>Fame</td><td>{tr('Finished jobs and missions', 'Job selesai dan misi')}</td><td>{tr(`Raises job pay (x1 at 0 Fame, +1 per ${r.famePerStep} Fame, up to x${r.maxFameMultiplier}) and opens bigger lessons and some props.`, `Menaikkan bayaran job (x1 di 0 Fame, +1 tiap ${r.famePerStep} Fame, sampai x${r.maxFameMultiplier}) dan membuka lesson lebih besar serta beberapa prop.`)}</td></tr>
    </tbody></table></div>

    <h2>{tr('Time', 'Waktu')}</h2>
    <p>{tr(`One game hour is ${r.realSecondsPerGameHour} real seconds. The HUD has Pause, x1, x${r.fastSpeed} and x10 (keys 1, 2 and 3). Pause stops the whole room; Build and the Inventory still work while paused. No time passes while the game is closed: you come back to the same hour, with the same job and lesson.`, `Satu jam di game sama dengan ${r.realSecondsPerGameHour} detik nyata. HUD punya Pause, x1, x${r.fastSpeed} dan x10 (tombol 1, 2 dan 3). Pause menghentikan seluruh ruangan; Build dan Inventory tetap bisa dipakai saat pause. Waktu tidak berjalan saat game ditutup: kamu kembali ke jam yang sama, dengan job dan lesson yang sama.`)}</p>

    <h2>{tr('Saves and profiles', 'Save dan profil')}</h2>
    <p>{tr('Three profile slots. Continue picks a profile; New Game starts in a free slot, or replaces a used one after you type its name. The game saves by itself. Settings has Back to title.', 'Tiga slot profil. Continue memilih profil; New Game mulai di slot kosong, atau mengganti slot terpakai setelah kamu mengetik namanya. Game menyimpan sendiri. Settings punya Back to title.')}</p>

    <h2>{tr('Keys', 'Tombol keyboard')}</h2>
    <p className="muted">{tr('Every HUD button names itself and its key on hover.', 'Setiap tombol HUD menampilkan nama dan tombolnya saat di-hover.')}</p>
    <div className="table-wrap"><table><thead><tr><th>{tr('Key', 'Tombol')}</th><th>{tr('Does', 'Fungsi')}</th></tr></thead><tbody>
      {keys.map(([key, en, id]) => <tr key={key}><td><b>{key}</b></td><td>{tr(en, id)}</td></tr>)}
    </tbody></table></div>

    <h2>{tr('The demo', 'Versi demo')}</h2>
    <p>{tr(`The demo build shows everything but locks some of it with the label "Not available on Demo": props that need more than ${r.demoFameCap} Fame and a hand-picked set of others, jobs above level ${r.demoSkillCap}, lessons over the Fame cap, four achievements and the Coworkers page. Each skill stops at level ${r.demoSkillCap} in the demo; its EXP keeps counting.`, `Versi demo menampilkan semuanya tetapi mengunci sebagian dengan label "Not available on Demo": prop yang butuh lebih dari ${r.demoFameCap} Fame dan sejumlah prop pilihan lain, job di atas level ${r.demoSkillCap}, lesson di atas batas Fame, empat achievement dan halaman Coworker. Setiap skill berhenti di level ${r.demoSkillCap} di demo; EXP-nya tetap terhitung.`)}</p>
    <p><Icon src={wiki.icons.shop} size={20} /> <Link to="/shop">{tr('See the Shop →', 'Lihat Shop →')}</Link></p>
  </>
}
