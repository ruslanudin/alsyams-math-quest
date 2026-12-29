'use client';
/* Di dalam akun: menyimpan kemajuan dari perangkat, memilih anak, dan mengatur akun. */
import { useEffect, useState } from 'react';
import * as G from '@/lib/gfx.ts';
import * as A from '@/lib/awan.ts';
import { daftarPemain } from '@/lib/kunci.ts';
import type { AnakAkun, Sesi } from '@/lib/sesi.ts';
import { belumDiAkun, cabut, hapusDariAkun, hapusSemua, kembaran, keluarAkun, simpanKeAkun, ubahProfil } from '@/lib/sinkron.ts';
import harta from '@/gambar/m_harta.webp';
import { Svg } from '../Gambar.tsx';
import { Ava, Bingkai, Dialog, Google, Isian, Judul, KotakGalat, ketAnak, namaAnak, useKerja, type Hal } from './Bagian.tsx';

interface Umum { ke: (h: Hal) => void; tutup: () => void; toast: (m: string) => void; sesi: Sesi }
const Kaki = () => <footer className="foot">© 2026 alsyamsDev Production</footer>;

export function Pindah({ ke, tutup, toast, sesi, tambah }: Umum & { tambah: () => void }) {
  // Daftarnya dikunci saat halaman dibuka, supaya baris yang sudah tersimpan tetap terlihat.
  const [P] = useState(() => belumDiAkun(sesi).filter((p) => !p.id.startsWith('a-')).map((p) => ({ ...p, kembar: kembaran(p, sesi) })));
  const [pilih, setPilih] = useState(() => P.map((p) => p.id)), [pisah, setPisah] = useState<string[]>([]), [beres, setBeres] = useState<string[]>([]), [gagal, setGagal] = useState(false);
  const { sibuk, galat, kerja } = useKerja(), sisa = pilih.filter((x) => !beres.includes(x));
  const simpan = () => kerja(async () => {
    setGagal(false);
    try { for (const p of P) if (sisa.includes(p.id)) { await simpanKeAkun(p.id, p.kembar && !pisah.includes(p.id) ? p.kembar.id : undefined); setBeres((b) => [...b, p.id]); } }
    catch (e) { setGagal(true); throw e; }
    toast(pilih.length + ' anak sudah tersimpan di akun.'); ke('anak');
  });
  if (!P.length) return (
    <Bingkai rona="pindah" gambar={harta} kata="Harta pertamanya menunggu." langkah={4}>
      <Judul>Akun Anda siap</Judul>
      <p>Belum ada kemajuan di perangkat ini. Kalau anak pernah bermain di HP lain, masuk ke akun ini di HP itu untuk menyimpannya.</p>
      <button className="btn wide" onClick={tambah}>Tambah anak pertama</button>
      <div className="ak-kaki"><button className="link" onClick={tutup}>Ke halaman awal</button></div>
    </Bingkai>
  );
  return (
    <Bingkai rona="pindah" gambar={harta} kata="Semua bintang dan lencana ikut disimpan." langkah={4}>
      <Judul>Simpan kemajuan di perangkat ini?</Judul>
      <p>Pilih anak yang kemajuannya ingin disimpan di akun. Kemajuan di perangkat ini tidak dihapus.</p>
      <KotakGalat galat={galat}>{galat && galat !== 'batasAnak' ? 'Kemajuan di perangkat ini tetap aman.' : null}</KotakGalat>
      <ul className="ak-anak" aria-live="polite">{P.map((a, i) => {
        const on = pilih.includes(a.id), ok = beres.includes(a.id), kunci = sibuk || ok;
        return (
          <li key={a.id}>
            <label htmlFor={'p-' + a.id}><Ava nama={a.nama} i={i} /><span><b>{namaAnak(a)}</b><small>{ketAnak(a)}</small></span>
              {ok || (on && (sibuk || gagal)) ? <em className={ok ? 'ok' : ''}>{ok ? 'Tersimpan' : sibuk ? 'Menyimpan…' : 'Belum tersimpan'}</em> : <input type="checkbox" id={'p-' + a.id} disabled={kunci} checked={on} onChange={() => setPilih(on ? pilih.filter((x) => x !== a.id) : [...pilih, a.id])} />}
            </label>
            {a.kembar && on && !ok ? (
              <fieldset disabled={sibuk}><legend>Di akun sudah ada {a.kembar.nama}, kelas {a.kembar.kelas}. Apakah ini anak yang sama?</legend>
                <label htmlFor={'g1-' + a.id}><input type="radio" id={'g1-' + a.id} name={'g-' + a.id} checked={!pisah.includes(a.id)} onChange={() => setPisah(pisah.filter((x) => x !== a.id))} />Ya, gabungkan dan ambil hasil terbaik di tiap level</label>
                <label htmlFor={'g2-' + a.id}><input type="radio" id={'g2-' + a.id} name={'g-' + a.id} checked={pisah.includes(a.id)} onChange={() => setPisah([...pisah, a.id])} />Bukan, simpan sebagai anak lain</label>
              </fieldset>) : null}
          </li>);
      })}</ul>
      <button className="btn wide" disabled={sibuk || !sisa.length} onClick={simpan}>{sibuk ? 'Menyimpan…' : gagal ? 'Coba lagi' : sisa.length ? 'Simpan ' + sisa.length + ' anak ke akun' : 'Pilih dulu anaknya'}</button>
      <div className="ak-kaki"><button className="link" disabled={sibuk} onClick={() => ke('anak')}>Nanti saja</button></div>
    </Bingkai>
  );
}

export function PilihAnak({ ke, tutup, sesi, luring, main, tambah }: Umum & { luring: boolean; main: (id: string) => void; tambah: () => void }) {
  const [gerbang, setGerbang] = useState(false), P = daftarPemain(), diAkun = (id?: string) => !!id && sesi.anak.some((a) => a.id === id), luar = P.filter((p) => !diAkun(p.anakId));
  return (
    <div className="ak-penuh ly-pemain">
      <main className="wrap awal">
        <div className="lvtop"><button className="ibtn" onClick={tutup} aria-label="Kembali ke halaman awal"><Svg html={G.icon('back')} /></button>
          <button className="btn alt ak-mini" onClick={() => setGerbang(true)}>Akun orang tua</button></div>
        <div className="tengah"><Judul>{P.length ? 'Siapa yang bermain?' : 'Belum ada anak di akun ini'}</Judul></div>
        {sesi.habis ? <p className="ak-pita" role="status">Masa masuknya sudah habis, jadi kemajuan belum dikirim ke akun. <button className="link" onClick={() => ke('masuk')}>Masuk lagi</button></p>
          : luring ? <p className="ak-pita" role="status">Akun belum bisa dihubungi. Anak tetap bisa bermain, dan kemajuannya dikirim setelah tersambung.</p> : null}
        <ul className="pemain">
          {P.map((a, i) => <li key={a.id}><button onClick={() => main(a.id)}><Ava nama={a.nama} i={i} /><b>{namaAnak(a)}</b><small>{ketAnak(a)}</small><small className={'ak-status' + (diAkun(a.anakId) && !sesi.tunggu.includes(a.anakId!) ? ' ok' : '')}>{!diAkun(a.anakId) ? 'Hanya di perangkat ini' : sesi.tunggu.includes(a.anakId!) ? 'Menunggu dikirim' : 'Tersimpan di akun'}</small></button></li>)}
          <li><button className="tambah" onClick={tambah}><span className="ava" aria-hidden="true">+</span><b>Tambah anak</b><small>Nama panggilan dan kelas saja</small></button></li>
        </ul>
        {luar.length && !sesi.habis ? <p className="tengah"><button className="link" onClick={() => ke(sesi.izin ? 'pindah' : 'izin')}>Simpan kemajuan {luar.map(namaAnak).join(' dan ')} ke akun</button></p> : null}
      </main>
      <Kaki />
      {gerbang ? <Gerbang lolos={() => ke('akun')} tutup={() => setGerbang(false)} /> : null}
    </div>
  );
}
function Gerbang({ lolos, tutup }: { lolos: () => void; tutup: () => void }) {
  const [[a, b]] = useState(() => [6 + Math.floor(Math.random() * 4), 6 + Math.floor(Math.random() * 4)]), [isi, setIsi] = useState(''), [salah, setSalah] = useState(false);
  return (
    <Dialog judul="Bagian ini untuk orang tua" tutup={tutup}>
      <form onSubmit={(e) => { e.preventDefault(); if (Number(isi) === a * b) lolos(); else setSalah(true); }}>
        <label htmlFor="gerbang-ot">Berapa {a} × {b}?</label>
        <input id="gerbang-ot" className="field" inputMode="numeric" autoComplete="off" value={isi} onChange={(e) => { setIsi(e.target.value); setSalah(false); }} />
        {salah ? <p className="ak-salah" role="alert">Jawaban belum tepat.</p> : null}
        <button className="btn wide">Buka</button>
      </form>
      <button className="link" onClick={tutup}>Batal</button>
    </Dialog>
  );
}

/** Data satu anak di akun, sebagai berkas JSON. */
async function unduh(a: AnakAkun) {
  const k = await A.ambilKemajuan(a.id);
  const isi = new Blob([JSON.stringify({ aplikasi: 'Alsyams Math Quest', diunduh: new Date().toISOString(), anak: a, kemajuan: k?.data ?? null }, null, 2)], { type: 'application/json' });
  const u = URL.createObjectURL(isi), t = document.createElement('a');
  t.href = u; t.download = 'data-' + (a.nama.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'anak') + '.json'; t.click();
  setTimeout(() => URL.revokeObjectURL(u), 10000);
}
const tanggal = (t: string) => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
type Buka = { j: 'keluar' | 'hapus' | 'izin' } | { j: 'ubah' | 'lepas'; a: AnakAkun } | null;

export function AkunOrtu({ ke, toast, sesi, luring, selesai, hapusDulu, dibuka }: Umum & { luring: boolean; /** Setelah keluar atau akun dihapus. */ selesai: (pesan: string) => void; /** Baru masuk lagi dengan Google untuk menghapus akun. */ hapusDulu: boolean; dibuka: () => void }) {
  const [d, setD] = useState<Buka>(hapusDulu ? { j: 'hapus' } : null), xp = new Map(daftarPemain().map((p) => [p.anakId, p.xp])), tutup = () => setD(null), kerja = useKerja();
  useEffect(dibuka, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="ak-penuh">
      <main className="wrap ak-akun">
        <div className="lvtop"><button className="ibtn" onClick={() => ke('anak')} aria-label="Kembali"><Svg html={G.icon('back')} /></button><Judul>Akun orang tua</Judul></div>
        {sesi.habis ? <p className="ak-pita" role="status">Masa masuknya sudah habis. <button className="link" onClick={() => ke('masuk')}>Masuk lagi</button></p> : luring ? <p className="ak-pita" role="status">Akun belum bisa dihubungi. Perubahan bisa dilakukan setelah tersambung.</p> : null}
        <KotakGalat galat={kerja.galat} />
        <section className="card"><h2 className="h3">Cara masuk</h2>
          <p><b className="ak-email">{sesi.email}</b></p><p className="small muted">{sesi.cara === 'google' ? 'Masuk dengan Google' : 'Masuk dengan email dan kata sandi'}</p>
          {sesi.cara === 'google' ? null : <button className="link ak-rapat" onClick={() => ke('lupa')}>Ganti kata sandi</button>}</section>
        <section className="card"><h2 className="h3">Anak di akun ini</h2>
          {sesi.anak.length ? <ul className="ak-anak">{sesi.anak.map((a, i) => (
            <li key={a.id}><div className="ak-baris"><Ava nama={a.nama} i={i} /><span><b>{namaAnak(a)}</b><small>{ketAnak({ kelas: a.kelas, xp: xp.get(a.id) ?? 0 })}</small><small className={'ak-status' + (sesi.tunggu.includes(a.id) ? '' : ' ok')}>{sesi.tunggu.includes(a.id) ? 'Menunggu dikirim' : 'Tersimpan di akun'}</small></span></div>
              <div className="ak-tombol"><button className="link" onClick={() => setD({ j: 'ubah', a })}>Ubah</button><button className="link" disabled={kerja.sibuk} onClick={() => kerja.kerja(() => unduh(a))}>Unduh data</button><button className="link" onClick={() => setD({ j: 'lepas', a })}>Hapus dari akun</button></div></li>))}</ul>
            : <p className="muted">Belum ada. Kemajuan anak masih di perangkat saja.</p>}</section>
        <section className="card"><h2 className="h3">Izin data anak</h2>
          {sesi.izin ? <><p>Diizinkan oleh Anda pada {tanggal(sesi.izin)}.</p><button className="link ak-rapat" onClick={() => setD({ j: 'izin' })}>Cabut izin</button></>
            : <><p>Belum diizinkan, jadi data anak tidak disimpan di akun.</p><button className="link ak-rapat" onClick={() => ke('izin')}>Baca dan beri izin</button></>}
          <a className="link ak-rapat" href="/privasi" target="_blank" rel="noopener">Cara kami menjaga data</a></section>
        <button className="btn alt wide" onClick={() => setD({ j: 'keluar' })}>Keluar dari akun</button>
        <button className="link ak-bahaya" onClick={() => setD({ j: 'hapus' })}>Hapus akun selamanya</button>
      </main>
      <Kaki />
      {d?.j === 'keluar' ? <Keluar sesi={sesi} tutup={tutup} selesai={selesai} /> : null}
      {d?.j === 'hapus' ? <Hapus sesi={sesi} tutup={tutup} selesai={selesai} /> : null}
      {d?.j === 'ubah' ? <Ubah a={d.a} tutup={tutup} toast={toast} /> : null}
      {d?.j === 'izin' ? <Tanya judul="Cabut izin data anak?" ya="Ya, cabut izin" tutup={tutup} kerja={async () => { await cabut(); toast('Izin sudah dicabut dan data anak dihapus dari akun.'); }}>Data semua anak dihapus dari akun. Mereka tetap bisa bermain dengan kemajuan yang ada di perangkat ini.</Tanya> : null}
      {d?.j === 'lepas' ? <Tanya judul={'Hapus ' + namaAnak(d.a) + ' dari akun?'} ya="Ya, hapus" tutup={tutup} kerja={async () => { await hapusDariAkun(d.a.id); toast(namaAnak(d.a) + ' sudah dihapus dari akun.'); }}>Kemajuan {namaAnak(d.a)} di akun akan dihapus dan tidak bisa dikembalikan. Kemajuan di perangkat ini tidak ikut terhapus.</Tanya> : null}
    </div>
  );
}
function Tanya({ judul, ya, tutup, kerja: f, children }: { judul: string; ya: string; tutup: () => void; kerja: () => Promise<void>; children: React.ReactNode }) {
  const { sibuk, galat, kerja } = useKerja();
  return (
    <Dialog judul={judul} tutup={tutup}><p>{children}</p><KotakGalat galat={galat} />
      <button className="btn wide" disabled={sibuk} onClick={() => kerja(async () => { await f(); tutup(); })}>{sibuk ? 'Sebentar…' : ya}</button><button className="link" disabled={sibuk} onClick={tutup}>Batal</button>
    </Dialog>
  );
}
function Keluar({ sesi, tutup, selesai }: { sesi: Sesi; tutup: () => void; selesai: (m: string) => void }) {
  const [bersih, setBersih] = useState(false), { sibuk, kerja } = useKerja(), belum = sesi.tunggu.length > 0;
  return (
    <Dialog judul="Keluar dari akun?" tutup={tutup}>
      <p>{belum ? 'Ada kemajuan yang belum terkirim ke akun. Sebaiknya tunggu sampai semuanya tersimpan.' : sesi.anak.length ? 'Kemajuan yang tersimpan di akun tetap aman.' : 'Kemajuan anak hanya ada di perangkat ini.'}</p>
      {sesi.anak.length ? <label className="ak-centang" htmlFor="bersih"><input type="checkbox" id="bersih" disabled={belum} checked={bersih && !belum} onChange={(e) => setBersih(e.target.checked)} /><span>Hapus juga kemajuan anak dari perangkat ini. Pilih ini kalau perangkatnya pinjaman.{belum ? ' Baru bisa dipilih setelah semuanya tersimpan.' : ''}</span></label> : null}
      <button className="btn wide" disabled={sibuk} onClick={() => kerja(async () => { await keluarAkun(bersih && !belum); selesai('Anda sudah keluar dari akun.'); })}>Keluar</button><button className="link" onClick={tutup}>Batal</button>
    </Dialog>
  );
}
function Hapus({ sesi, tutup, selesai }: { sesi: Sesi; tutup: () => void; selesai: (m: string) => void }) {
  const [sandi, setSandi] = useState(''), [periksa, setPeriksa] = useState(false), { sibuk, galat, kerja } = useKerja(), email = sesi.cara === 'email';
  return (
    <Dialog judul="Hapus akun selamanya?" tutup={tutup}>
      <p>Email Anda dan semua kemajuan anak di akun akan dihapus dan tidak bisa dikembalikan. Kemajuan yang ada di perangkat ini tetap tinggal di sini.</p>
      <form noValidate onSubmit={(e) => { e.preventDefault(); setPeriksa(true); if (email && !sandi) return; void kerja(async () => { if (email) await A.masuk(sesi.email, sandi); await hapusSemua(); selesai('Akun Anda sudah dihapus.'); }); }}>
        <KotakGalat galat={galat} />
        {email ? <Isian id="h-sandi" name="current-password" sandi autoComplete="current-password" label="Kata sandi Anda" value={sandi} onChange={(e) => setSandi(e.target.value)} salah={periksa && !sandi ? 'Isi kata sandinya dulu.' : ''} /> : null}
        {galat === 'masukLagi' ? <Google tujuan="hapus" /> : <button className="btn wide" disabled={sibuk}>{sibuk ? 'Menghapus…' : 'Ya, hapus akun'}</button>}
      </form>
      <button className="link" onClick={tutup}>Batal</button>
    </Dialog>
  );
}
function Ubah({ a, tutup, toast }: { a: AnakAkun; tutup: () => void; toast: (m: string) => void }) {
  const [nama, setNama] = useState(a.nama), [kelas, setKelas] = useState(a.kelas), { sibuk, galat, kerja } = useKerja();
  return (
    <Dialog judul="Ubah data anak" tutup={tutup}>
      <form onSubmit={(e) => { e.preventDefault(); void kerja(async () => { await ubahProfil(a.id, { nama: nama.trim().slice(0, 20), kelas }); toast('Data anak sudah diperbarui.'); tutup(); }); }}>
        <KotakGalat galat={galat} />
        <Isian id="u-nama" label="Nama panggilan" maxLength={20} autoComplete="off" value={nama} onChange={(e) => setNama(e.target.value)} />
        <div className="ak-f"><label htmlFor="u-kelas">Kelas</label><select id="u-kelas" className="field" value={kelas} onChange={(e) => setKelas(Number(e.target.value))}>{[1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => <option key={k} value={k}>Kelas {k}</option>)}</select></div>
        <button className="btn wide" disabled={sibuk}>{sibuk ? 'Menyimpan…' : 'Simpan'}</button>
      </form>
      <button className="link" onClick={tutup}>Batal</button>
    </Dialog>
  );
}
