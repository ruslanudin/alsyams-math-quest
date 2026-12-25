'use client';
import { useState } from 'react';
import type { Pemain } from '@/lib/kunci.ts';
import { rayakanBenar } from '@/lib/perayaan.ts';
import * as A from '@/lib/seni.ts';
import { Svg } from './Gambar.tsx';
import { PetaPulau } from './PetaPulau.tsx';

const MISI = [
  { n: 'Warung Mini', p: 'Pulau 1', t: 'Menyusun harga, melayani tiga pembeli, dan menghitung kembalian.' },
  { n: 'Pesta Kelas', p: 'Pulau 2', t: 'Mengolah hasil survei camilan, lalu belanja sesuai uang kas.' },
  { n: 'Taman Sekolah', p: 'Pulau 3', t: 'Merancang taman, menghitung luas, keliling, dan biayanya.' },
  { n: 'Peta Harta Karun', p: 'Pulau 4', t: 'Membaca koordinat dan skala untuk menemukan harta.' },
  { n: 'Paket Data Termurah', p: 'Pulau 5', t: 'Membandingkan dua grafik, lalu memberi saran ke keluarga.' },
  { n: 'Tangga Pemadam', p: 'Pulau 6', t: 'Menghitung jarak ke jendela, memilih tangga, dan memeriksa isi tangki.' },
];

interface Contoh { tab: string; pulau: string; tanya: string; pilihan: [string, string?][]; benar: number; petunjuk: string[]; gambar: string }
const mangga = (x: number, y: number, c: string) => '<g transform="translate(' + x + ' ' + y + ')"><path d="M-9 1 q0 -11 10 -11 q10 1 9 12 q-2 9 -10 9 q-9 -1 -9 -10z" fill="' + c + '"/><path d="M2 -10 q1 -6 8 -6 q-1 6 -8 6z" fill="#2f9e57"/></g>';
export const CONTOH: Contoh[] = [
  {
    tab: 'Kelas 1–2', pulau: 'Pulau Hitung', tanya: 'Ada 8 mangga di keranjang. Kapten Syams memetik 5 lagi. Berapa mangga sekarang?',
    pilihan: [['12', 'Hampir! Coba hitung maju lima langkah dari 8: 9, 10, 11, …'], ['13'], ['3', 'Itu kalau mangganya diambil. Memetik lagi berarti bertambah.'], ['14', 'Lebih satu. Coba hitung maju lima langkah dari 8.']], benar: 1,
    petunjuk: ['Baca lagi pelan-pelan. Mangganya bertambah atau berkurang?', 'Ambil 2 dari 5 mangga baru supaya 8 menjadi 10. Sisa berapa yang belum dihitung?'],
    gambar: '<svg viewBox="0 0 320 92" role="img" aria-label="8 mangga kuning dan 5 mangga jingga">' + Array.from({ length: 8 }, (_, i) => mangga(24 + (i % 4) * 34, 26 + Math.floor(i / 4) * 40, '#ffb81f')).join('') + '<path d="M170 34 v24 M158 46 h24" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/>' + Array.from({ length: 5 }, (_, i) => mangga(216 + (i % 3) * 34, 26 + Math.floor(i / 3) * 40, '#f27b2c')).join('') + '</svg>',
  },
  {
    tab: 'Kelas 5–6', pulau: 'Benteng Pecahan', tanya: 'Kebun benteng punya 20 petak. Tiga perempatnya ditanami jagung. Berapa petak jagungnya?',
    pilihan: [['5', 'Itu baru satu perempatnya. Yang ditanami tiga perempat.'], ['12', 'Belum tepat. Bagi dulu 20 petak menjadi 4 bagian sama besar.'], ['15'], ['17', 'Belum tepat. Tiga perempat artinya 3 dari 4 bagian, bukan dikurangi 3.']], benar: 2,
    petunjuk: ['Kalau kebun dibagi 4 bagian sama besar, satu bagian berisi berapa petak?', 'Lihat gambarnya: satu lajur adalah satu perempat. Ambil tiga lajur.'],
    gambar: '<svg viewBox="0 0 320 132" role="img" aria-label="Kebun 20 petak yang terbagi menjadi 4 lajur, tiap lajur 5 petak">' + Array.from({ length: 20 }, (_, i) => { const l = Math.floor(i / 5); return '<rect x="' + (58 + l * 53) + '" y="' + (6 + (i % 5) * 24.5) + '" width="44" height="21" rx="5" fill="' + (l < 3 ? '#ffc928' : '#cfe6d3') + '"/>' + (l < 3 ? '<path d="M' + (80 + l * 53) + ' ' + (24 + (i % 5) * 24.5) + ' v-14 m0 9 q-7 -1 -8 -7 m8 7 q7 -1 8 -7" stroke="#2f7d3e" stroke-width="2.200" fill="none" stroke-linecap="round"/>' : ''); }).join('') + '</svg>',
  },
  {
    tab: 'Kelas 8', pulau: 'Gunung Fungsi', tanya: 'Ongkos ojek laut dihitung dengan f(x) = 3x + 5, dalam ribu rupiah, untuk x kilometer. Berapa ongkos 4 kilometer?',
    pilihan: [['Rp12.000', 'Itu baru 3 × 4. Masih ada ongkos awal 5.'], ['Rp17.000'], ['Rp27.000', 'Kerjakan perkaliannya dulu: 3 × 4, baru ditambah 5.'], ['Rp15.000', 'Itu 3 × 5. Ganti x dengan 4, bukan dengan 5.']], benar: 1,
    petunjuk: ['Di rumus itu, x adalah jarak. Berapa nilai x di soal ini?', 'Naik dari 4 pada sumbu datar sampai menyentuh garis, lalu baca ke kiri.'],
    gambar: '<svg viewBox="0 0 320 150" role="img" aria-label="Grafik garis lurus ongkos ojek laut, mulai dari 5 saat x sama dengan 0">' + [0, 1, 2, 3, 4, 5].map((x) => '<path d="M' + (70 + x * 38) + ' 12 v112" stroke="var(--line)" stroke-width="1.500"/><text x="' + (70 + x * 38) + '" y="142" text-anchor="middle" font-size="13" font-weight="700" fill="var(--muted)">' + x + '</text>').join('') + [0, 5, 10, 15, 20].map((y) => '<path d="M70 ' + (124 - y * 5.4) + ' h200" stroke="var(--line)" stroke-width="1.500"/><text x="60" y="' + (128.5 - y * 5.4) + '" text-anchor="end" font-size="13" font-weight="700" fill="var(--muted)">' + y + '</text>').join('') + '<path d="M70 97 L260 16" stroke="#d9401b" stroke-width="5" stroke-linecap="round"/><circle cx="70" cy="97" r="6" fill="#ffc928" stroke="#07303f" stroke-width="2"/></svg>',
  },
];

function CobaSoal() {
  const [k, setK] = useState(0);
  const [salah, setSalah] = useState<number[]>([]);
  const [selesai, setSelesai] = useState(false);
  const [tier, setTier] = useState(0);
  const [pesan, setPesan] = useState('');
  const C = CONTOH[k];
  const ganti = (i: number) => { setK(i); setSalah([]); setSelesai(false); setTier(0); setPesan(''); };
  const jawab = (i: number, el: Element) => {
    if (selesai || salah.includes(i)) return;
    if (i === C.benar) { rayakanBenar(0, el); setSelesai(true); setPesan(salah.length ? 'Betul! Kamu tidak menyerah, itu yang penting.' : 'Betul! Jawaban pertama langsung tepat.'); }
    else { setSalah([...salah, i]); setPesan(C.pilihan[i][1] ?? 'Belum tepat. Coba lagi, ya.'); }
  };
  return (
    <div className="coba">
      <div className="segmen" role="group" aria-label="Pilih contoh soal menurut kelas">
        {CONTOH.map((c, i) => <button key={c.tab} aria-pressed={i === k} onClick={() => ganti(i)}>{c.tab}</button>)}
      </div>
      <div className="card q">
        <span className="asal">{C.pulau}</span>
        <p className="tanya">{C.tanya}</p>
        <Svg className="ilus" html={C.gambar} />
        <div className="choices">
          {C.pilihan.map(([t], i) => {
            const no = salah.includes(i), ya = selesai && i === C.benar;
            return <button key={t} className={'ch' + (t.length > 3 ? ' txt' : '') + (no ? ' no' : '') + (ya ? ' yes' : '')} disabled={no || (selesai && !ya)} onClick={(e) => jawab(i, e.currentTarget)}>{t}</button>;
          })}
        </div>
        <div className="bantu">
          <Svg html={A.syamsi(64, selesai ? 'riang' : undefined)} />
          <div className="bubble"><span aria-live="polite">{pesan || 'Pilih jawabanmu. Kalau buntu, minta petunjuk.'}</span>
            {!selesai && tier < C.petunjuk.length ? <button className="kecil" onClick={() => { setPesan(C.petunjuk[tier]); setTier(tier + 1); }}><Svg html={A.icon('bulb', 16)} /> Petunjuk</button> : null}
          </div>
        </div>
      </div>
    </div>
  );
}

export function Landing({ onMulai, pemain }: { onMulai: (m: 'lanjut' | 'pemain' | 'baru') => void; pemain: Pemain[] }) {
  const aktif = pemain.find((p) => p.aktif), ada = pemain.length > 0;
  const ajakan = aktif ? (aktif.nama ? 'Lanjut sebagai ' + aktif.nama : 'Lanjutkan petualangan') : ada ? 'Pilih pemain' : 'Mulai petualangan';
  const mulai = () => onMulai(aktif ? 'lanjut' : ada ? 'pemain' : 'baru');
  return (
    <div className="landing">
      <main>
      <div className="hero2">
        <div className="langit" aria-hidden="true">
          <i className="sinar" />
          <Svg className="aw a1" html={'<svg viewBox="-40 -30 80 44">' + A.awanSvg(0, 0) + '</svg>'} />
          <Svg className="aw a2" html={'<svg viewBox="-40 -30 80 44">' + A.awanSvg(0, 0) + '</svg>'} />
          <Svg className="aw a3" html={'<svg viewBox="-40 -30 80 44">' + A.awanSvg(0, 0) + '</svg>'} />
          <svg className="burung" viewBox="0 0 120 40"><path d="M4 20 q8 -10 14 0 q6 -10 14 0 M60 10 q6 -8 11 0 q5 -8 11 0 M88 32 q5 -7 9 0 q4 -7 9 0" stroke="#07303f" strokeWidth="2.6" fill="none" strokeLinecap="round" /></svg>
          <Svg className="surya" html={A.syamsi(420)} />
          <Svg className="jauh j1" html={A.pulau(9)} />
          <Svg className="jauh j2" html={A.pulau(3)} />
          <Svg className="jauh j3" html={A.pulau(5)} />
          <div className="laut">
            <Svg className="ob o1" html={A.ombak()} />
            <i className="kilau" />
          </div>
          <Svg className="perahu" html={A.pinisi()} />
          <Svg className="ob o2" html={A.ombak()} />
          <Svg className="ob o3" html={A.ombak()} />
        </div>
        <header className="kepala">
          <span className="merek"><Svg html={A.syamsi(44)} />Alsyams Math Quest</span>
          <nav aria-label="Bagian halaman"><a href="#rute">Rute</a><a href="#coba">Coba soal</a><a href="#misi">Misi</a><a href="#orangtua">Orang tua</a></nav>
        </header>
        <div className="kata">
          <h1>Belajar matematika <span>sambil berlayar</span></h1>
          <p>Dari berhitung di kelas 1 sampai kalkulus di SMA. Kelas 1–9 sudah bisa dimainkan, tanpa akun.</p>
          <div className="aksi">
            <button className="btn besar" onClick={mulai}><span className="potong">{ajakan}</span> <Svg html={A.icon('next', 22)} /></button>
            {ada
              ? <button className="btn alt besar ganti" onClick={() => onMulai(aktif ? 'pemain' : 'baru')}>{aktif ? 'Ganti pemain' : 'Pemain baru'}</button>
              : <a className="btn alt besar" href="#coba">Coba satu soal</a>}
          </div>
        </div>
      </div>

        <section id="rute" className="pita samudra">
          <div className="isi">
            <div className="jdl"><h2>Satu rute, dari kelas 1 sampai SMA</h2>
              <p>Tes singkat di awal menentukan pulau pertamamu. Kuasai lima zonanya, lewati gerbang, lalu berlayar ke pulau berikutnya. Sekarang ada {A.JUMLAH_LEVEL} level di {A.JUMLAH_JADI} pulau.</p></div>
            <PetaPulau rincian status={(no) => (no <= A.JUMLAH_JADI ? 'buka' : 'segera')} />
          </div>
          <Svg className="ob tepi" html={A.ombak()} />
        </section>

        <section id="coba" className="pita pasir">
          <div className="isi dua">
            <div className="jdl">
              <h2>Coba satu soal dulu</h2>
              <p>Salah menjawab bukan akhir. Kapten Syams menjelaskan letak kelirunya, lalu memberi petunjuk selangkah demi selangkah, bukan langsung jawabannya.</p>
              <ol className="tangga" aria-label="Lima tingkat petunjuk Kapten Syams">
                {['Baca ulang', 'Pertanyaan pancingan', 'Ganti cara melihat', 'Langkah pertama bersama', 'Contoh kembar'].map((t) => <li key={t}>{t}</li>)}
              </ol>
            </div>
            <CobaSoal />
          </div>
        </section>

        <section id="misi" className="pita putih">
          <div className="isi">
            <div className="jdl"><h2>Di setiap pulau ada misi nyata</h2><p>Yang sudah dipelajari dipakai untuk membuat sesuatu, dan hasilnya tersimpan di galeri.</p></div>
            <ul className="poster" tabIndex={0} aria-label="Enam misi proyek">
              {MISI.map((m, i) => <li key={m.n} className={'m' + (i + 1)}><Svg html={A.posterMisi(i)} /><div><span>{m.p}</span><h3>{m.n}</h3><p>{m.t}</p></div></li>)}
            </ul>
          </div>
        </section>

        <section id="orangtua" className="pita dalam">
          <div className="isi dua">
            <div className="jdl">
              <h2>Anak bermain, Anda tahu perkembangannya</h2>
              <p>Bagian orang tua menunjukkan keterampilan yang sudah dikuasai, yang masih sulit, dan satu kegiatan singkat untuk dicoba di rumah.</p>
              <dl className="fakta">
                <div><dt>Kurikulum Merdeka</dt><dd>Zona mengikuti elemen Capaian Pembelajaran, fase A sampai D.</dd></div>
                <div><dt>Cambridge</dt><dd>Acuan Primary Stage 1–6 dan Lower Secondary Stage 7–9, dengan level bonus.</dd></div>
                <div><dt>Waktu belajar</dt><dd>Target harian 10 menit, supaya jadi kebiasaan.</dd></div>
                <div><dt>Penyimpanan</dt><dd>Kemajuan tersimpan di browser perangkat ini. Tidak perlu akun.</dd></div>
              </dl>
            </div>
            <figure className="lapor">
              <div className="card">
                <h3>Laporan Dina</h3>
                {[['Bilangan', 83, '#2f9e57'], ['Aljabar', 67, '#7b52c9'], ['Pengukuran', 40, '#f08a00'], ['Geometri', 75, '#0b7d99'], ['Data dan Peluang', 50, '#d13d7f']].map(([z, p, w]) => (
                  <div key={z as string} className="brs"><span>{z}</span><b>{p}%</b><i><i style={{ width: p + '%', background: w as string }} /></i></div>
                ))}
                <div className="saran"><Svg html={A.syamsi(48)} /><p><b>Masih sulit: Luas dengan petak.</b> Di rumah, coba hitung ubin lantai kamar bersama-sama.</p></div>
              </div>
              <figcaption>Contoh tampilan laporan, bukan data anak sungguhan.</figcaption>
            </figure>
          </div>
        </section>

        <section className="pita tutup">
          <div className="isi">
            <h2>Kapalnya sudah siap</h2>
            <button className="btn besar" onClick={mulai}><span className="potong">{ajakan}</span> <Svg html={A.icon('next', 22)} /></button>
          </div>
          <Svg className="pulang" html={A.pinisi()} />
          <Svg className="ob" html={A.ombak()} />
        </section>
      </main>
      <footer className="kaki2">
        <div className="isi">
          <span className="merek"><Svg html={A.syamsi(36)} />Alsyams Math Quest</span>
          <p>Materi disusun dengan acuan Capaian Pembelajaran Kurikulum Merdeka dan kerangka Cambridge. Aplikasi ini dibuat mandiri dan bukan produk resmi keduanya.</p>
          <p>© 2026 alsyamsDev Production</p>
        </div>
      </footer>
    </div>
  );
}
