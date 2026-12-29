'use client';
/* Pintu masuk akun orang tua: daftar, konfirmasi email, masuk, lupa kata sandi, dan izin data anak. */
import { useState, type ReactNode } from 'react';
import * as A from '@/lib/awan.ts';
import { EMAIL_ADA } from '@/lib/sesi.ts';
import kapal from '@/gambar/kapal.webp';
import pelabuhan from '@/gambar/pelabuhan.webp';
import suar from '@/gambar/suar.webp';
import kapten from '@/gambar/kapten.webp';
import kapten2 from '@/gambar/kapten2.webp';
import { Bingkai, Google, Isian, IsianKode, Judul, KirimUlang, KotakGalat, emailBenar, sandiSalah, useKerja, type Hal } from './Bagian.tsx';

interface Umum { ke: (h: Hal) => void; tutup: () => void; email: string; setEmail: (x: string) => void; toast: (m: string) => void; /** Dipanggil begitu sesi masuk sudah ada. */ sudahMasuk: () => Promise<void> }
const EMAIL_KURANG = 'Alamat email belum lengkap. Contoh: nama@example.com';
const Kaki = ({ children, tutup }: { children: ReactNode; tutup: () => void }) => <div className="ak-kaki"><span>{children}</span><button type="button" className="link" onClick={tutup}>Main tanpa akun</button></div>;

export function Daftar({ ke, tutup, email, setEmail, sudahMasuk }: Umum) {
  const { sibuk, galat, kerja } = useKerja(), [sandi, setSandi] = useState(''), [periksa, setPeriksa] = useState(false);
  const eSalah = periksa && !emailBenar(email) ? EMAIL_KURANG : '', sSalah = periksa ? sandiSalah(sandi) : '';
  return (
    <Bingkai rona="daftar" gambar={kapal} kata="Ganti HP? Peta dan bintangnya tetap ada." kembali={tutup} langkah={1}>
      <Judul>Buat akun orang tua</Judul>
      <p>Satu akun untuk semua anak di rumah, supaya kemajuan mereka tidak hilang saat ganti perangkat.</p>
      <Google atau />
      {EMAIL_ADA ? (
        <form noValidate onSubmit={(e) => {
          e.preventDefault(); setPeriksa(true);
          if (!emailBenar(email) || sandiSalah(sandi)) return;
          void kerja(async () => { const { masuk } = await A.daftar(email.trim(), sandi); if (masuk) await sudahMasuk(); else ke('kode'); });
        }}>
          <KotakGalat galat={galat} />
          <Isian id="d-email" name="email" type="email" autoComplete="email" label="Email" value={email} onChange={(e) => setEmail(e.target.value)} salah={eSalah} />
          <Isian id="d-sandi" name="new-password" sandi autoComplete="new-password" label="Kata sandi" value={sandi} onChange={(e) => setSandi(e.target.value)} ket={'Minimal ' + A.SANDI_MIN + ' karakter. Kalimat pendek lebih mudah diingat.'} salah={sSalah} />
          <button className="btn wide" disabled={sibuk}>{sibuk ? 'Membuat akun…' : 'Buat akun'}</button>
        </form>) : null}
      <p className="small muted">Akun ini untuk orang tua atau wali. Baca <a href="/privasi" target="_blank" rel="noopener">cara kami menjaga data</a>.</p>
      <Kaki tutup={tutup}>Sudah punya akun? <button className="link" onClick={() => ke('masuk')}>Masuk</button></Kaki>
    </Bingkai>
  );
}

export function Kode({ ke, email, sudahMasuk, toast }: Umum) {
  const { sibuk, galat, setGalat, kerja } = useKerja(), [kode, setKode] = useState(''), [periksa, setPeriksa] = useState(false);
  const pendek = periksa && kode.length < 6 ? 'Kodenya minimal 6 angka.' : '';
  return (
    <Bingkai rona="kode" gambar={kapten} kata="Kodenya sudah berlayar ke email Anda." kembali={() => ke('daftar')} langkah={2}>
      <Judul>Periksa email Anda</Judul>
      <p>Kami mengirim kode ke <b className="ak-email">{email}</b>.</p>
      <form noValidate onSubmit={(e) => { e.preventDefault(); setPeriksa(true); if (kode.length < 6) return; void kerja(async () => { await A.konfirmasi(email.trim(), kode); await sudahMasuk(); }); }}>
        <KotakGalat galat={galat === 'kode' ? null : galat} />
        <IsianKode nilai={kode} isi={(x) => { setKode(x); if (galat === 'kode') setGalat(null); }} salah={pendek || (galat === 'kode' ? A.PESAN.kode : '')} ket="Cukup ketik kodenya di sini. Kode berlaku paling lama 1 jam." />
        <button className="btn wide" disabled={sibuk}>{sibuk ? 'Memeriksa kode…' : 'Konfirmasi email'}</button>
      </form>
      <div className="ak-kaki"><KirimUlang kirim={() => kerja(async () => { await A.kirimUlang(email.trim()); toast('Kode baru sudah dikirim.'); })} /><button className="link" onClick={() => ke('daftar')}>Ganti email</button></div>
      <p className="small muted">Belum ada email setelah beberapa menit? Lihat folder spam. Kalau email ini pernah didaftarkan, <button className="link ak-kecil" onClick={() => ke('masuk')}>coba masuk</button>.</p>
    </Bingkai>
  );
}

export function Masuk({ ke, tutup, email, setEmail, sudahMasuk, batal }: Umum & { /** Kembali dari Google tanpa memilih akun. */ batal?: string }) {
  const { sibuk, galat, kerja } = useKerja(), [sandi, setSandi] = useState(''), [periksa, setPeriksa] = useState(false);
  return (
    <Bingkai rona="masuk" gambar={pelabuhan} kata="Muat lagi petualangan yang sudah tersimpan." kembali={tutup}>
      <Judul>Masuk</Judul>
      <p>Untuk orang tua. Setelah masuk, anak tinggal memilih namanya.</p>
      {batal ? <div className="ak-galat" role="alert">{batal}</div> : null}
      <Google atau />
      {EMAIL_ADA ? (
        <form noValidate onSubmit={(e) => { e.preventDefault(); setPeriksa(true); if (!emailBenar(email) || !sandi) return; void kerja(async () => { await A.masuk(email.trim(), sandi); await sudahMasuk(); }); }}>
          <KotakGalat galat={galat}>{galat === 'belum' ? <button type="button" className="link" onClick={() => { void A.kirimUlang(email.trim()).catch(() => {}); ke('kode'); }}>Kirim dan masukkan kode</button> : null}</KotakGalat>
          <Isian id="m-email" name="email" type="email" autoComplete="username" label="Email" value={email} onChange={(e) => setEmail(e.target.value)} salah={periksa && !emailBenar(email) ? EMAIL_KURANG : ''} />
          <Isian id="m-sandi" name="current-password" sandi autoComplete="current-password" label="Kata sandi" value={sandi} onChange={(e) => setSandi(e.target.value)} salah={periksa && !sandi ? 'Isi kata sandinya dulu.' : ''} />
          <button type="button" className="link ak-lupa" onClick={() => ke('lupa')}>Lupa kata sandi?</button>
          <button className="btn wide" disabled={sibuk}>{sibuk ? 'Memeriksa…' : 'Masuk'}</button>
        </form>) : null}
      <Kaki tutup={tutup}>Belum punya akun? <button className="link" onClick={() => ke('daftar')}>Buat akun</button></Kaki>
    </Bingkai>
  );
}

export function Lupa({ kembali, email, setEmail, sudahMasuk, toast }: Umum & { kembali: () => void }) {
  const { sibuk, galat, setGalat, kerja } = useKerja(), [t, setT] = useState(1), [kode, setKode] = useState(''), [sandi, setSandi] = useState(''), [periksa, setPeriksa] = useState(false), [cocok, setCocok] = useState(false);
  const maju = (n: number) => { setPeriksa(false); setGalat(null); setT(n); };
  return (
    <Bingkai rona="lupa" gambar={suar} kata="Tenang, jalannya masih terlihat." kembali={() => (t === 2 ? maju(1) : kembali())}>
      {t === 1 ? <>
        <Judul key="1">Buat kata sandi baru</Judul>
        <p>Kami kirim kode ke email Anda untuk membuat kata sandi baru.</p>
        <form noValidate onSubmit={(e) => { e.preventDefault(); setPeriksa(true); if (!emailBenar(email)) return; void kerja(async () => { await A.lupaSandi(email.trim()); setCocok(false); setKode(''); maju(2); }); }}>
          <KotakGalat galat={galat} />
          <Isian id="l-email" name="email" type="email" autoComplete="username" label="Email" value={email} onChange={(e) => setEmail(e.target.value)} salah={periksa && !emailBenar(email) ? EMAIL_KURANG : ''} />
          <button className="btn wide" disabled={sibuk}>{sibuk ? 'Mengirim…' : 'Kirim kode'}</button>
        </form>
        <p className="small muted">Kalau dulu mendaftar dengan Google, pilih "Lanjut dengan Google" di halaman Masuk. Tidak ada kata sandi yang perlu dibuat.</p>
      </> : <>
        <Judul key="2">Masukkan kode dan kata sandi</Judul>
        <p>Kalau <b className="ak-email">{email}</b> punya akun, kodenya sudah dikirim ke sana.</p>
        <form noValidate onSubmit={(e) => {
          e.preventDefault(); setPeriksa(true);
          if ((!cocok && kode.length < 6) || sandiSalah(sandi)) return;
          // Kode hanya berlaku sekali. Kalau sandinya ditolak setelah kode diterima, percobaan berikutnya langsung ke sandi.
          void kerja(async () => { if (!cocok) { await A.konfirmasiLupa(email.trim(), kode); setCocok(true); } await A.gantiSandi(sandi); toast('Kata sandi sudah diganti.'); await sudahMasuk(); });
        }}>
          <KotakGalat galat={galat === 'kode' ? null : galat} />
          {cocok ? <p className="small muted">Kodenya sudah cocok. Tinggal kata sandinya.</p> : <IsianKode nilai={kode} isi={(x) => { setKode(x); if (galat === 'kode') setGalat(null); }} salah={periksa && kode.length < 6 ? 'Kodenya minimal 6 angka.' : galat === 'kode' ? A.PESAN.kode : ''} ket="Kode berlaku paling lama 1 jam." />}
          <Isian id="l-sandi" name="new-password" sandi autoComplete="new-password" label="Kata sandi baru" value={sandi} onChange={(e) => setSandi(e.target.value)} ket={'Minimal ' + A.SANDI_MIN + ' karakter. Perangkat lain perlu masuk lagi setelah ini.'} salah={periksa ? sandiSalah(sandi) : ''} />
          <button className="btn wide" disabled={sibuk}>{sibuk ? 'Menyimpan…' : 'Simpan kata sandi'}</button>
        </form>
        {cocok ? null : <div className="ak-kaki"><KirimUlang kirim={() => kerja(async () => { await A.lupaSandi(email.trim()); toast('Kode baru sudah dikirim.'); })} /></div>}
      </>}
    </Bingkai>
  );
}

const DATA: [string, string][] = [
  ['Yang disimpan', 'Nama panggilan, kelas, jalur, kesukaan, serta hasil dan lama belajar anak.'],
  ['Untuk apa', 'Melanjutkan belajar di perangkat lain dan membuat rapor untuk Anda.'],
  ['Tidak diminta', 'Nama lengkap, tanggal lahir, sekolah, foto, dan lokasi anak.'],
  ['Berapa lama', 'Sampai Anda menghapus profil anak atau akunnya.'],
  ['Hak Anda', 'Melihat, mengunduh, memperbaiki, dan menghapus data, atau mencabut izin kapan saja di halaman Akun orang tua.'],
];
export function Izin({ setuju, tolak }: { setuju: () => Promise<void>; tolak: () => void }) {
  const { sibuk, galat, kerja } = useKerja(), [ya, setYa] = useState(false), [minta, setMinta] = useState(false);
  return (
    <Bingkai rona="izin" gambar={kapten2} kata="Anda yang memegang kemudinya." langkah={3}>
      <Judul>Izin untuk data anak</Judul>
      <p>Data anak baru disimpan di akun setelah Anda mengizinkannya.</p>
      <dl className="ak-data">{DATA.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
      <form onSubmit={(e) => { e.preventDefault(); if (ya) void kerja(setuju); else setMinta(true); }}>
        <KotakGalat galat={galat} />
        <label className={'ak-centang' + (minta && !ya ? ' salah' : '')} htmlFor="izin"><input type="checkbox" id="izin" checked={ya} onChange={(e) => setYa(e.target.checked)} /><span>Saya orang tua atau wali, dan saya mengizinkan data di atas disimpan.</span></label>
        {minta && !ya ? <p className="ak-salah" role="alert">Centang kotak ini dulu, atau pilih "Tidak sekarang".</p> : null}
        <button className="btn wide" disabled={sibuk}>{sibuk ? 'Mencatat izin…' : 'Izinkan dan lanjutkan'}</button>
      </form>
      <div className="ak-kaki"><button className="link" onClick={tolak}>Tidak sekarang</button><a className="link" href="/privasi" target="_blank" rel="noopener">Selengkapnya tentang data</a></div>
      <p className="small muted">Kalau tidak diizinkan, kemajuan anak tetap di perangkat ini saja.</p>
    </Bingkai>
  );
}
