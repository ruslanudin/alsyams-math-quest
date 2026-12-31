'use client';
import { useEffect, useRef, useState } from 'react';
import { DUNIA, JUMLAH_JEBAKAN, JUMLAH_TAMBAHAN, JUMLAH_TANTANGAN, KASUS, MISI_AWAL, RUAS_DUNIA, RUAS_GABUNGAN, RUAS_MERDEKA, SOAL_AWAL } from '@/lib/awal.ts';
import { PILIH_JALUR, namaJalur, type Mode } from '@/lib/jalur.ts';
import type { Pemain } from '@/lib/kunci.ts';
import { rayakanBenar } from '@/lib/perayaan.ts';
import { JUMLAH_JADI, JUMLAH_LEVEL, PULAU } from '@/lib/seni.ts';
import { namaTempat } from '@/lib/tempat.ts';
import papua from '@/gambar/papua.webp';
import papuaK from '@/gambar/papua-k.webp';
import sumatra from '@/gambar/sumatra.webp';
import sumatraK from '@/gambar/sumatra-k.webp';
import bali from '@/gambar/bali.webp';
import baliK from '@/gambar/bali-k.webp';
import maluku from '@/gambar/maluku.webp';
import malukuK from '@/gambar/maluku-k.webp';
import jawa from '@/gambar/jawa.webp';
import jawaK from '@/gambar/jawa-k.webp';
import kalimantan from '@/gambar/kalimantan.webp';
import kalimantanK from '@/gambar/kalimantan-k.webp';
import i7 from '@/gambar/peta/i7.webp';
import i8 from '@/gambar/peta/i8.webp';
import i9 from '@/gambar/peta/i9.webp';
import balon from '@/gambar/balon.webp';
import b1 from '@/gambar/peta/b1.webp';
import b2 from '@/gambar/peta/b2.webp';
import b3 from '@/gambar/peta/b3.webp';
import b4 from '@/gambar/peta/b4.webp';
import b5 from '@/gambar/peta/b5.webp';
import b6 from '@/gambar/peta/b6.webp';
import b7 from '@/gambar/peta/b7.webp';
import b8 from '@/gambar/peta/b8.webp';
import b9 from '@/gambar/peta/b9.webp';
import kaptenRiang from '@/gambar/kapten.webp';
import kaptenSenyum from '@/gambar/kapten2.webp';
import kaptenKecil from '@/gambar/kapten-kecil.webp';
import mWarung from '@/gambar/m_warung.webp';
import mPesta from '@/gambar/m_pesta.webp';
import mTaman from '@/gambar/m_taman.webp';
import mHarta from '@/gambar/m_harta.webp';
import mPaket from '@/gambar/m_paket.webp';
import mPemadam from '@/gambar/m_pemadam.webp';
import type { AksesAkun } from './ui.tsx';
import { LogoAlsyams } from './Logo.tsx';
import s from './Landing.module.css';

const BESAR = { papua, sumatra, bali, maluku, jawa, kalimantan };
const KECIL = [papuaK, sumatraK, baliK, malukuK, jawaK, kalimantanK, i7, i8, i9], BENUA = [b1, b2, b3, b4, b5, b6, b7, b8, b9];
const MISI = { warung: mWarung, pesta: mPesta, taman: mTaman, harta: mHarta, paket: mPaket, pemadam: mPemadam };
const KELAS = Object.keys(SOAL_AWAL).map(Number);
const kls = (...x: (string | false | undefined)[]) => x.filter(Boolean).join(' ');

/** Teks dengan pecahan {a/b} yang disusun atas-bawah. */
function Teks({ t }: { t: string }) {
  return <>{t.split(/(\{\d+\/\d+\})/).map((x, i) => {
    const m = x.match(/^\{(\d+)\/(\d+)\}$/);
    return m ? <span key={i} className={s.pc} role="img" aria-label={m[1] + ' per ' + m[2]}><i>{m[1]}</i><i>{m[2]}</i></span> : x;
  })}</>;
}

/** Layar pertama: pilih kelas, lalu jawab satu soal dari gambar pulaunya. */
function Soal({ kelas, contoh, ajakan, onLanjut }: { kelas: number; /** Kelasnya belum dipilih, jadi soal ini hanya contoh. */ contoh: boolean; ajakan: string; onLanjut: () => void }) {
  const Q = SOAL_AWAL[kelas], [salah, setSalah] = useState<string[]>([]), [selesai, setSelesai] = useState(false), [pesan, setPesan] = useState('');
  const pilih = (j: { t: string; alasan?: string }, el: Element) => {
    if (selesai) return;
    if (j.alasan) { setSalah([...salah, j.t]); setPesan(j.alasan); return; }
    rayakanBenar(0, el); setSelesai(true); setPesan('Betul! ' + Q.benar);
  };
  return (
    <div className={s.soal}>
      {contoh ? <small className={s.contoh}>Contoh soal kelas {kelas}</small> : null}
      <p className={s.tanya}><Teks t={Q.tanya} /></p>
      <div className={s.jwb}>
        {Q.jawab.map((j) => {
          const no = salah.includes(j.t), ya = selesai && !j.alasan;
          return <button key={j.t} className={kls(no && s.no, ya && s.ya)} disabled={no || selesai} onClick={(e) => pilih(j, e.currentTarget)}><Teks t={j.t} /></button>;
        })}
      </div>
      <div className={s.kata}>
        <img src={(selesai ? kaptenRiang : kaptenSenyum).src} alt="Kapten Syams" width={72} height={72} />
        <p aria-live="polite"><Teks t={pesan || 'Lihat gambarnya, lalu pilih jawabanmu.'} /></p>
      </div>
      {selesai ? <button className={kls(s.tbl, s.lanjut)} onClick={onLanjut}><span className={s.potong}>{ajakan}</span></button> : null}
    </div>
  );
}

function Detektif() {
  const [i, setI] = useState(0), K = KASUS[i];
  return (
    <section className={s.detektif} id="detektif">
      <div className={kls(s.isi, s.dua)}>
        <div className={s.jdl}>
          <h2>Bukan cuma tahu salah, tapi tahu sebabnya</h2>
          <p>Detektif Kesalahan mengenali {JUMLAH_JEBAKAN} jenis jebakan. Kalau satu jebakan berulang, ia menyiapkan latihan khusus untuk itu. Coba buka satu kasus.</p>
          <div className={s.kasus} role="group" aria-label="Pilih kasus">
            {KASUS.map((k, n) => <button key={k.nama} aria-pressed={n === i} onClick={() => setI(n)}><Teks t={k.jawaban} /></button>)}
          </div>
        </div>
        <div className={s.berkas} aria-live="polite">
          <small>Jawaban anak</small>
          <p className={s.jw}><Teks t={K.jawaban} /> <em>keliru</em></p>
          {K.batang ? <div className={s.batang}>{K.batang.map(([t, n, isi], b) => (
            <div key={t}><b><Teks t={t} /></b><span>{Array.from({ length: n }, (_, x) => <i key={x} className={x < isi ? (b ? s.biru : s.jingga) : ''} />)}</span></div>
          ))}</div> : null}
          {K.titik ? <div className={s.titik}>{K.titik[0].map((n, b) => (
            <span key={b} className={s.grup}>{b === 1 ? <b>+</b> : null}<span>{Array.from({ length: n }, (_, x) => <i key={x} className={b ? s.biru : s.jingga} />)}</span></span>
          ))}<b>= {K.titik[1]}</b></div> : null}
          <h3>{K.nama}</h3>
          <p><Teks t={K.tipu} /></p>
          <p className={s.trik}><b>Cara menghindar.</b> {K.hindari}</p>
        </div>
      </div>
    </section>
  );
}

/** Isi setiap jalur di halaman awal: banyak levelnya, tempat yang dijelajahi, dan ruas di bawah petanya. */
const SEKOLAH = JUMLAH_LEVEL - JUMLAH_TAMBAHAN;
const JALUR: Record<Mode, { level: string; tempat: string; ruas: [string, number, number][]; warna: string; akhiran: string }> = {
  nasional: { level: SEKOLAH + ' level', tempat: JUMLAH_JADI + ' pulau', ruas: RUAS_MERDEKA, warna: s.m, akhiran: '' },
  dunia: { level: JUMLAH_LEVEL + ' level', tempat: JUMLAH_JADI + ' benua', ruas: RUAS_DUNIA, warna: s.c, akhiran: ' lanjutan' },
  padu: { level: SEKOLAH + ' level sekolah + ' + JUMLAH_TANTANGAN + ' tantangan dunia', tempat: JUMLAH_JADI + ' pulau dan ' + JUMLAH_JADI + ' benua', ruas: RUAS_GABUNGAN, warna: s.p, akhiran: ' dunia' },
};
/** Dua gambar kecil di kartu jalur, supaya bedanya terlihat sebelum dibaca. */
const CONTOH: Record<Mode, [{ src: string }, { src: string }]> = { nasional: [sumatraK, kalimantanK], dunia: [b2, b3], padu: [baliK, b1] };

/** Pilihan tiga jalur. Peta di bawahnya mengikuti jalur yang dipilih: pulau, benua, atau keduanya. */
function Jalur({ jalur, onPilih, onMulai }: { jalur: Mode; onPilih: (m: Mode) => void; /** Kosong kalau perangkat ini sudah punya pemain, karena jalurnya sudah dipilih. */ onMulai?: () => void }) {
  const ref = useRef<HTMLDivElement>(null), J = JALUR[jalur];
  const geser = (d: number) => ref.current?.scrollBy({ left: d * 580, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  return (
    <section className={s.rute} id="jalur">
      <div className={kls(s.isi, s.jdl)}>
        <h2 id="jdljalur">Tiga jalur, pilih yang cocok</h2>
        <div className={s.jalur3} role="group" aria-labelledby="jdljalur">
          {PILIH_JALUR.map(([m, d]) => (
            <button key={m} className={kls(s.kartu, JALUR[m].warna)} aria-pressed={m === jalur} onClick={() => onPilih(m)}>
              <span className={s.duagbr}>{CONTOH[m].map((g) => <img key={g.src} src={g.src} alt="" loading="lazy" width={240} height={240} />)}</span>
              <span className={s.isikartu}><b>{namaJalur(m)}</b><span>{d}.</span><small>{JALUR[m].level}, {JALUR[m].tempat}</small></span>
            </button>
          ))}
        </div>
      </div>
      <div className={kls(s.isi, s.jdlrute)}>
        <h3 aria-live="polite">Rute {namaJalur(jalur)}</h3>
        <div className={s.panah}><button onClick={() => geser(-1)} aria-label="Tempat sebelumnya">←</button><button onClick={() => geser(1)} aria-label="Tempat berikutnya">→</button></div>
      </div>
      <div className={s.geser} ref={ref} tabIndex={0} role="group" aria-label={'Rute ' + namaJalur(jalur) + ', sembilan tempat'}>
        <div className={s.rel}>
          {PULAU.map((p, i) => {
            const nanti = i >= JUMLAH_JADI;
            return (
              <article key={p.n} className={kls(s.kp, nanti && s.nanti)} style={{ gridColumn: i + 1 }}>
                <span className={s.gbrkp}>
                  <img src={(jalur === 'dunia' ? BENUA : KECIL)[i].src} alt="" loading="lazy" width={272} height={272} />
                  {jalur === 'padu' ? <img className={s.benua} src={BENUA[i].src} alt="" loading="lazy" width={476} height={482} /> : null}
                </span>
                <h3>{namaTempat(i + 1, jalur)}</h3><p className={s.kl}>{p.k}{nanti ? ', segera' : ''}</p><p>{p.isi}</p>
              </article>
            );
          })}
          {J.ruas.map(([t, a, n]) => <div key={jalur + a} className={kls(s.ruas, J.warna, a > JUMLAH_JADI && s.nanti)} style={{ gridColumn: a + ' / span ' + n }}>{t}{a > JUMLAH_JADI ? '' : J.akhiran}</div>)}
        </div>
      </div>
      <div className={kls(s.isi, s.kakirute)}>
        {onMulai ? <button className={kls(s.tbl, s.kuning)} onClick={onMulai}>Mulai di {namaJalur(jalur)}</button> : null}
        <p>Tempatnya disusun menurut topik matematika, bukan letaknya di peta.</p>
      </div>
    </section>
  );
}

const MENIT: [string, number][] = [['Sen', 12], ['Sel', 10], ['Rab', 0], ['Kam', 15], ['Jum', 8], ['Sab', 0], ['Min', 11]];
const PERLU_AKUN = 'Tidak. Anak langsung bermain, dan kemajuannya disimpan di browser perangkat itu. Kalau ingin kemajuannya ikut saat ganti perangkat, orang tua bisa membuat akun.';
const TANYA: [string, string][] = [
  ['Apakah anak perlu akun?', 'Tidak. Anak langsung bermain, dan kemajuannya disimpan di browser perangkat itu. Karena itu, kemajuan belum ikut berpindah ke perangkat lain.'],
  ['Apa yang gratis?', 'Uji awal lengkap dengan pembahasannya, Bab 1 di kelas yang dipilih anak, dan satu teka-teki setiap hari. Bab berikutnya, kelas lain, dan semua misi ada di versi lengkap, yang sedang disiapkan.'],
  ['Mulai dari pulau mana?', 'Uji awal menentukan titik mulai anak di setiap bidang. Hasilnya bisa dibuka lagi, lengkap dengan pembahasannya.'],
  ['Jalur mana yang cocok untuk anak?', 'Jalur Indonesia cocok untuk mengikuti pelajaran di sekolah. Jalur Dunia untuk materi yang dipelajari anak di banyak negara. Jalur Gabungan memuat keduanya, dan topik yang sama cukup sekali. Bab 1 bisa dicoba gratis di semua jalur.'],
  ['Bagaimana untuk kelas 10 sampai 12?', 'Belum bisa dimainkan. Flores, Sulawesi, dan Lombok sudah ada di peta untuk SMA, dan levelnya masih dibangun.'],
  ['Apakah ini produk resmi Kurikulum Merdeka?', 'Bukan. Aplikasinya dibuat mandiri dengan acuan Capaian Pembelajaran Kurikulum Merdeka. Semua soal, gambar, dan penjelasannya dibuat khusus untuk aplikasi ini.'],
  ['Perangkat apa yang dipakai?', 'HP, tablet, atau laptop dengan browser. Tidak ada yang perlu dipasang.'],
];

const BAGIAN: [string, string][] = [['#jalur', 'Jalur'], ['#detektif', 'Detektif'], ['#misi', 'Misi'], ['#orangtua', 'Orang tua']];
/** Menu di layar HP. Memakai <details>, jadi tetap terbuka walaupun skripnya belum selesai diunduh. */
function Menu({ akun }: { akun: AksesAkun | null }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const tutup = () => { if (ref.current) ref.current.open = false; };
  useEffect(() => {
    const luar = (e: Event) => { if (!ref.current?.contains(e.target as Node)) tutup(); };
    document.addEventListener('pointerdown', luar);
    return () => document.removeEventListener('pointerdown', luar);
  }, []);
  return (
    <details className={s.menu} ref={ref}>
      <summary aria-label="Menu"><i /><i /><i /></summary>
      <nav aria-label="Menu" onClick={tutup}>
        {BAGIAN.map(([h, t]) => <a key={h} href={h}>{t}</a>)}
        {akun ? <button onClick={() => akun.buka(akun.masuk ? 'anak' : 'masuk')}>{akun.masuk ? 'Akun orang tua' : 'Masuk'}</button> : null}
      </nav>
    </details>
  );
}

export type Tujuan = 'lanjut' | 'pemain' | 'baru';
export function Landing({ onMulai, pemain, akun }: { onMulai: (m: Tujuan, kelas?: number, jalur?: Mode) => void; pemain: Pemain[]; akun: AksesAkun | null }) {
  const aktif = pemain.find((p) => p.aktif), ada = pemain.length > 0;
  // Kelas pilihan pengunjung, atau kelas pemain yang aktif. Selama belum ada, soal kelas 5 tampil sebagai contoh saja.
  const [pilihan, setPilihan] = useState<number | null>(null);
  const terpilih = pilihan ?? (aktif && SOAL_AWAL[aktif.kelas] ? aktif.kelas : null), kelas = terpilih ?? 5;
  const Q = SOAL_AWAL[kelas], P = PULAU[Q.pulau - 1], W = DUNIA[Q.pulau - 1], gbr = BESAR[W.g];
  // Jalur yang ditekan pengunjung ikut ke layar kenalan. Selama belum ada yang ditekan, petanya menampilkan Jalur Indonesia.
  const [jalur, setJalur] = useState<Mode | null>(null);
  const mulai = (k: number | null, j = jalur) => onMulai(aktif ? 'lanjut' : ada ? 'pemain' : 'baru', k ?? undefined, j ?? undefined);
  const ajakan = aktif ? (aktif.nama ? 'Lanjut sebagai ' + aktif.nama : 'Lanjutkan petualangan') : ada ? 'Pilih pemain' : 'Mulai petualangan';
  const siap = useRef(new Set<string>());
  const siapkan = (k: number) => { const u = BESAR[DUNIA[SOAL_AWAL[k].pulau - 1].g].src; if (!siap.current.has(u)) { siap.current.add(u); new Image().src = u; } };
  // Gambar pulau yang sedang tampil hanya beranimasi saat pulaunya berganti, bukan saat halaman pertama dibuka.
  const [ganti, setGanti] = useState(false), lama = useRef(Q.pulau);
  useEffect(() => { if (lama.current !== Q.pulau) { lama.current = Q.pulau; setGanti(true); } }, [Q.pulau]);
  return (
    <div className={s.awal}>
      <header className={s.kepala}>
        <span className={s.merek}><LogoAlsyams lebar={176} /></span>
        <nav aria-label="Bagian halaman">{BAGIAN.map(([h, t]) => <a key={h} href={h}>{t}</a>)}</nav>
        {akun ? <button className={s.masuk} onClick={() => akun.buka(akun.masuk ? 'anak' : 'masuk')}>{akun.masuk ? 'Akun' : 'Masuk'}</button> : null}
        <button className={kls(s.tbl, s.mini)} onClick={() => mulai(pilihan)}>{ada ? 'Lanjut main' : 'Mulai main'}</button>
        <Menu akun={akun} />
      </header>
      <main>
        <section className={s.hero}>
          <div className={s.isi}>
            <div>
              <h1>Matematika kelas <span className={s.utuh}>{terpilih ?? '1–9'},</span> langsung dimainkan</h1>
              {ada ? (
                <div className={s.aksi}>
                  <button className={s.tbl} onClick={() => mulai(null)}><span className={s.potong}>{ajakan}</span></button>
                  <button className={kls(s.tbl, s.kedua)} onClick={() => onMulai(aktif ? 'pemain' : 'baru', undefined, jalur ?? undefined)}>{aktif ? 'Ganti pemain' : 'Pemain baru'}</button>
                  {akun && !akun.masuk ? <p className={s.ajak}>Kemajuan {aktif?.nama || 'anak'} baru ada di perangkat ini. <button onClick={() => akun.buka('daftar')}>Simpan ke akun</button></p> : null}
                </div>
              ) : <p className={s.sub}>Pilih kelas anak, lalu jawab satu soal yang ada di pulaunya. Uji awal dan Bab 1 di kelasnya gratis, tanpa akun.</p>}
              <div className={s.pilih}>
                <p id="lblkelas">{ada ? 'Coba soal dari kelas lain' : 'Anak kelas berapa?'}</p>
                <div className={s.kelas} role="group" aria-labelledby="lblkelas">
                  {KELAS.map((k) => <button key={k} aria-label={'Soal kelas ' + k} aria-pressed={k === terpilih} onPointerEnter={() => siapkan(k)} onClick={() => setPilihan(k)}>{k}</button>)}
                </div>
              </div>
            </div>
            <figure className={s.pulau}>
              <img key={W.g} className={ganti ? s.ganti : undefined} onAnimationEnd={() => setGanti(false)} src={gbr.src} srcSet={KECIL[Q.pulau - 1].src + ' 544w, ' + gbr.src + ' 1000w'} sizes="(max-width: 760px) 430px, 640px" width={1000} height={1000} fetchPriority="high" alt={Q.alt} />
              <figcaption><b>{P.n}</b><span>{P.k}</span></figcaption>
            </figure>
            <Soal key={kelas} kelas={kelas} contoh={terpilih === null} ajakan={ada || !terpilih ? ajakan : 'Main Bab 1 kelas ' + terpilih} onLanjut={() => mulai(terpilih)} />
          </div>
        </section>

        <Jalur jalur={jalur ?? 'nasional'} onPilih={setJalur} onMulai={ada ? undefined : () => mulai(pilihan, jalur ?? 'nasional')} />

        <section className={s.angka}>
          <div className={s.isi}>
            <p><b>{JUMLAH_LEVEL}</b>level permainan</p>
            <p><b>{JUMLAH_JADI * 2}</b>pulau dan benua</p>
            <p><b>{MISI_AWAL.length}</b>misi proyek</p>
            <p><b>3</b>jalur belajar</p>
          </div>
        </section>

        <Detektif />

        <section className={s.misi} id="misi">
          <div className={s.isi}>
            <div className={s.jdl}><h2>Di setiap pulau ada misi nyata</h2><p>Yang dipelajari dipakai untuk membuat sesuatu, dan hasilnya tersimpan di galeri anak.</p></div>
            <ul>{MISI_AWAL.map((m) => (
              <li key={m.g} style={{ background: m.w }}><img src={MISI[m.g].src} alt="" loading="lazy" width={640} height={640} /><div><h3>{m.n}</h3><p>{m.t}</p></div></li>
            ))}</ul>
          </div>
        </section>

        <section className={s.ortu} id="orangtua">
          <div className={kls(s.isi, s.dua)}>
            <div className={s.jdl}>
              <h2>Satu lembar setiap minggu untuk orang tua</h2>
              <p>Anda melihat apa yang sudah kuat, jebakan mana yang berulang, dan satu kegiatan 10 menit untuk dicoba di rumah. Bisa dicetak atau disimpan sebagai PDF.</p>
              <dl>
                <div><dt>Kampung Nusantara</dt><dd>Desa kecil yang tumbuh dari level yang benar-benar dikuasai anak.</dd></div>
                <div><dt>Simulasi TKA</dt><dd>Latihan buatan sendiri untuk SD dan SMP, lengkap dengan pembahasan.</dd></div>
                <div><dt>Beberapa pemain</dt><dd>Kakak dan adik punya peta masing-masing di satu perangkat.</dd></div>
              </dl>
            </div>
            <figure>
              <div className={s.lembar}>
                <div className={s.lkepala}><h3>Rapor minggu ini</h3><span>Dina, kelas 5</span></div>
                <div className={s.mnt}>{MENIT.map(([d, m]) => <div key={d} className={m ? undefined : s.kosong}>{m || ''}<i style={{ height: (m / 15) * 88 }} />{d}</div>)}</div>
                <p className={s.tot}><b>{MENIT.reduce((a, [, m]) => a + m, 0)} menit</b> belajar dalam {MENIT.filter(([, m]) => m).length} hari</p>
                <div className={kls(s.brs, s.kuat)}><b>Sudah kuat</b><p>Pecahan senilai, 9 dari 10 soal benar di percobaan pertama</p></div>
                <div className={kls(s.brs, s.ulang)}><b>Berulang</b><p>Jebakan Jumlah Penyebut, 3 kali</p></div>
                <div className={s.keg}><img src={kaptenKecil.src} alt="" loading="lazy" width={52} height={52} /><p><b>10 menit di rumah.</b> <Teks t="Lipat kertas jadi 2 dan jadi 4. Tunjukkan bahwa {1/2} + {1/4} bukan {2/6}, dengan menempelkan potongannya." /></p></div>
              </div>
              <figcaption>Contoh tampilan, bukan data anak sungguhan.</figcaption>
            </figure>
          </div>
        </section>

        <section className={s.tanyajwb}>
          <div className={s.isi}>
            <h2>Yang sering ditanyakan orang tua</h2>
            <div>{TANYA.map(([q, a], i) => <details key={q} open={i === 0}><summary>{q}</summary><p>{akun && i === 0 ? PERLU_AKUN : a}</p></details>)}</div>
          </div>
        </section>

        <section className={s.tutup}>
          <div className={s.isi}>
            <div><h2>Balonnya sudah siap terbang</h2><button className={kls(s.tbl, s.besar)} onClick={() => mulai(pilihan)}><span className={s.potong}>{ajakan}</span></button></div>
            <img src={balon.src} alt="Kapten Syams si matahari menjadi balon udara dengan keranjang bambu" loading="lazy" width={800} height={800} />
          </div>
        </section>
      </main>
      <footer className={s.kaki}><div className={s.isi}>
        <LogoAlsyams lebar={168} />
        <p>Materi disusun dengan acuan Capaian Pembelajaran Kurikulum Merdeka. Aplikasi ini dibuat mandiri dan bukan produk resmi pemerintah.</p>
        <p>© 2026 alsyamsDev Production{akun ? <> · <a href="/privasi">Data dan privasi</a></> : null}</p>
      </div></footer>
    </div>
  );
}
