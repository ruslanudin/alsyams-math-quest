'use client';
import { useEffect, useState } from 'react';
import * as G from '@/lib/gfx.ts';
import * as E from '@/lib/engine.ts';
import type { NodeId } from '@/lib/engine.ts';
import { BAB, KELAS_BAB, kelasLevel, pakaiKode, pesanTantang, saranKelas, selesaiBab, sisaLevel, tamatBab, tekaHari, tekaSelesai } from '@/lib/bab.ts';
import { baruTumbuh, bagian, tahapKampung, tandaiDilihat, warnaLayar, type Elemen } from '@/lib/kampung.ts';
import { gambarBagian, pemandangan } from '@/lib/seniKampung.ts';
import { kembangApi, rayakanBenar } from '@/lib/perayaan.ts';
import { today, type State } from '@/lib/store.ts';
import { ringkasUji } from '@/lib/ujiawal.ts';
import kapten from '@/gambar/kapten.webp';
import { Bintang, Kaki, Kembali, Svg, TopBar, useGame } from '../ui.tsx';
import s from './Bab.module.css';

/** Alamat yang dikirim ke keluarga. */
const SITUS = 'https://alsyams-math-quest.vercel.app';
const URUT: Elemen[] = ['bilangan', 'geo', 'aljabar'];
const kelasKini = (S: State, data: Record<string, unknown>) => { const k = Number(data.kelas ?? S.kelasBab ?? S.profil?.kelas ?? 1); return BAB[k] ? k : 1; };

/** Langitnya dipotong supaya kayu di dermaga, tempat ceritanya berlanjut, selalu terlihat. */
const Pemandangan = () => {
  const { S } = useGame();
  return <Svg className={s.pulau} html={pemandangan(tahapKampung(S), { warna: warnaLayar(S) }).replace('viewBox="0 0 480 560"', 'viewBox="0 140 480 390"')} />;
};

/** Teka-teki harian. Jawaban keliru dibalas petunjuk, dan boleh dicoba sebanyak apa pun. */
function KartuTeka({ kelas }: { kelas: number }) {
  const { S, ubah, toast } = useGame();
  const pesanan = pesanTantang(kelas, SITUS);
  const T = tekaHari(kelas), sudah = tekaSelesai(S, kelas);
  const [isi, setIsi] = useState(''), [pesan, setPesan] = useState('');
  return (
    <form className={'card ' + s.teka} onSubmit={(e) => {
      e.preventDefault();
      if (!isi) return;
      if (Number(isi) !== T.jawab) { setPesan('Belum tepat. ' + T.bantu); return; }
      rayakanBenar(0, e.currentTarget); ubah((x) => { x.teka = { tanggal: today(), kelas }; });
    }}>
      <img src={kapten.src} alt="" width={96} height={96} />
      <h2 className="h3">Teka-teki Kapten hari ini</h2>
      <p>{T.tanya}</p>
      <div aria-live="polite">{sudah ? <p><b>Betul, {T.jawab}!</b> {T.bahas} Besok ada teka-teki baru.</p> : pesan ? <p>{pesan}</p> : null}</div>
      {sudah ? (
        <div className={s.tantang}>
          <p><b>Tantang Ayah Bunda.</b> Kirim teka-teki ini, lalu bandingkan caranya.</p>
          <a className="btn" href={'https://wa.me/?text=' + encodeURIComponent(pesanan)} target="_blank" rel="noopener noreferrer">Kirim lewat WhatsApp</a>
          <button type="button" className="link" onClick={() => { try { navigator.clipboard.writeText(pesanan).then(() => toast('Tantangan tersalin.'), () => toast('Tidak bisa menyalin di sini.')); } catch { toast('Tidak bisa menyalin di sini.'); } }}>Salin saja</button>
        </div>
      ) : (
        <div className={s.isian}>
          <label className="sr" htmlFor="teka">Jawaban teka-teki{T.satuan === 'tepat' ? '' : ' dalam ' + T.satuan}</label>
          <input id="teka" className="field" inputMode="numeric" autoComplete="off" maxLength={6} value={isi} onChange={(e) => setIsi(e.target.value.replace(/\D/g, ''))} />
          <span>{T.satuan}</span>
          <button className="btn alt" type="submit">Jawab</button>
        </div>
      )}
    </form>
  );
}

/** Tumpukan kayu di dermaga, dipotong dekat supaya terlihat jelas. */
const KAYU = gambarBagian('ukur', 0, '#e8481f').replace(/viewBox="[^"]*"/, 'viewBox="-56 -36 112 66"');
/** Lanjutan ceritanya. Tidak ada harga atau tombol beli di layar anak. */
const KartuBab2 = () => (
  <div className={'card ' + s.dua}>
    <Svg html={KAYU} />
    <div><h2 className="h3">Bab 2: Kapal di dermaga</h2><p>Kayu ini akan jadi apa, dan berlayar ke mana?</p><p className="small muted">Bab 2 dibuka oleh orang tua.</p></div>
  </div>
);

export function Bab() {
  const { S, ubah, go, data } = useGame();
  const kelas = kelasKini(S, data), tamat = tamatBab(S, kelas), berikut = BAB[kelas].find((id) => (S.nodes[id]?.bintang ?? 0) < 2);
  const pilih = (k: number) => { ubah((x) => { x.kelasBab = k; }); go('bab', { kelas: k }); };
  useEffect(() => { if (S.kelasBab !== kelas) ubah((x) => { x.kelasBab = kelas; }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <TopBar />
      <div className={'wrap lebar ' + s.bab}>
        <Pemandangan />
        <div className={s.isi}>
          <h1>Bab 1: Kampung berdiri</h1>
          <p>{tamat ? 'Bab 1 kelas ' + kelas + ' sudah selesai. Pilih kelas lain untuk membuat kampungmu makin besar.' : 'Kuasai tiga level untuk mendirikan warung, rumah, dan sawah.'}</p>
          <div className={s.kelas} role="group" aria-label="Pilih kelas">
            {KELAS_BAB.map((k) => { const n = selesaiBab(S, k); return <button key={k} aria-pressed={k === kelas} aria-label={'Kelas ' + k + ', ' + n + ' dari 3 level dikuasai'} onClick={() => pilih(k)}><small>Kelas</small>{k}<span aria-hidden="true">{[1, 2, 3].map((x) => <i key={x} className={x <= n ? s.penuh : ''} />)}</span></button>; })}
          </div>
          <ul className={'card ' + s.level}>
            {BAB[kelas].map((id, i) => {
              const B = bagian(URUT[i])!, b = S.nodes[id]?.bintang ?? 0;
              return (
                <li key={id}>
                  <Svg className={s.gbr} html={gambarBagian(B.id, Math.max(1, tahapKampung(S)[B.id]), warnaLayar(S))} />
                  <div><b>{E.NODE[id].title}</b><span className="small muted">{B.bidang}, untuk {B.nama.toLowerCase()}</span><span className={s.bintang} role="img" aria-label={b + ' dari 3 bintang'}><Bintang n={b} size={20} /></span></div>
                  <button className={'btn' + (id === berikut ? '' : ' alt')} onClick={() => go('level', { node: id })}>{b >= 2 ? 'Ulangi' : 'Main'}<span className="sr"> {E.NODE[id].title}</span></button>
                </li>
              );
            })}
          </ul>
          <KartuTeka key={kelas} kelas={kelas} />
          <KartuBab2 />
          <div className={s.tautan}>
            <button className="link" onClick={() => go(S.hasilUji ? 'tesHasil' : 'tesIntro')}>{S.hasilUji ? 'Hasil uji awal' : S.ujiJalan?.catatan.length ? 'Lanjutkan uji awal' : 'Ikuti uji awal'}</button>
            <button className="link" onClick={() => go('pemain')}>Ganti pemain</button>
          </div>
        </div>
      </div>
      <Kaki />
    </>
  );
}

/** Saat ketiga level satu kelas dikuasai: kampungnya dulu, baru cerita berikutnya. */
export function BabTamat() {
  const { S, ubah, go, data } = useGame();
  const kelas = kelasKini(S, data), banyak = KELAS_BAB.filter((k) => tamatBab(S, k)).length;
  useEffect(() => { kembangApi('besar'); if (baruTumbuh(S).length) ubah(tandaiDilihat); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <TopBar />
      <div className={'wrap lebar ' + s.bab + ' ' + s.tamat}>
        <Pemandangan />
        <div className={s.isi}>
          <h1>Bab 1 kelas {kelas} selesai!</h1>
          <p>{banyak > 1 ? 'Kampungmu makin besar, dari Bab 1 di ' + banyak + ' kelas.' : 'Warung, rumah, dan sawahmu sudah berdiri.'} Semuanya tetap milikmu.</p>
          <KartuTeka kelas={kelas} />
          <KartuBab2 />
          <button className="btn wide" onClick={() => go('bab', { kelas })}>Main Bab 1 kelas lain</button>
          <div className={s.tautan}><button className="link" onClick={() => go('gerbangOrtu')}>Untuk orang tua</button></div>
        </div>
      </div>
      <Kaki />
    </>
  );
}

/** Rapor pembuka: yang terlihat dari uji awal dan Bab 1, satu kegiatan, lalu versi lengkapnya. */
export function OrtuBab() {
  const { S, go, toast, hapusPemain } = useGame();
  const [kode, setKode] = useState(''), [salah, setSalah] = useState(false), [yakin, setYakin] = useState(false);
  if (!S.profil) return null;
  const R = ringkasUji(S), nama = S.profil.nama || 'Anak', kb = saranKelas(S.profil.kelas, R), P = E.PULAU_ISI[E.pulauMain(kb) - 1];
  const bidang = (R?.bidang ?? []).filter((b) => b.dari), kuatkan = (b: (typeof bidang)[number]) => !!b.alasan || b.benar / b.dari < 0.7;
  const lemah = [...bidang].sort((a, b) => a.benar / a.dari - b.benar / b.dari)[0];
  const main = Object.keys(S.nodes).filter((id) => (S.nodes[id as NodeId]?.bintang ?? 0) >= 2) as NodeId[];
  const rumah: NodeId = (lemah && kuatkan(lemah) ? lemah.mulai : null) ?? main.at(-1) ?? BAB[kb][0];
  const buka = (e: React.FormEvent) => { e.preventDefault(); if (pakaiKode(kode)) { toast('Versi lengkap terbuka di perangkat ini.'); go('dunia'); } else setSalah(true); };
  return (
    <>
      <div className={'wrap ' + s.ortu}>
        <Kembali ke={() => go('bab')} judul={'Rapor pembuka ' + nama + ', kelas ' + S.profil.kelas} />
        <div className="card">
          {R && bidang.length ? (
            <>
              <h2 className="h3">Uji awal: {R.benar} dari {R.dari} benar</h2>
              <p>{R.tingkat}. Ini perkiraan dari tes singkat, bukan penilaian resmi.</p>
              <ul className={s.baris}>{bidang.map((b) => <li key={b.id}><span>{b.nama}{kuatkan(b) ? <em>dikuatkan dulu</em> : null}</span><b>{b.benar} dari {b.dari}</b></li>)}</ul>
              <button className="link" onClick={() => go('tesHasil', { dari: 'ortu' })}>Lihat pembahasan setiap soal</button>
            </>
          ) : <><h2 className="h3">Uji awal belum dikerjakan</h2><p>Uji awal menunjukkan apa yang sudah kuat dan apa yang perlu dikuatkan di lima bidang.</p><button className="btn alt" onClick={() => go('tesIntro')}>Kerjakan uji awal</button></>}
        </div>
        {main.length ? <div className="card"><h2 className="h3">Dikuasai di Bab 1</h2><ul className={s.baris}>{main.map((id) => <li key={id}><span>{E.NODE[id].title}</span><b>Kelas {kelasLevel(id)}</b></li>)}</ul></div> : null}
        <div className={'card ' + s.rumah}><h2 className="h3">Coba di rumah: {E.NODE[rumah].title}</h2><p>{E.NODE[rumah].rumah}</p></div>
        <div className="card">
          <h2 className="h3">Rute berikutnya untuk {nama}</h2>
          <p><b>{sisaLevel(S, kb)} level</b> di {P.nama}, dan {P.misi}.</p>
          <h2 className={'h3 ' + s.lengkap}>Versi lengkap untuk satu keluarga</h2>
          <p>Semua pulau dan misi kelas 1 sampai 9, Kantor Detektif, Simulasi TKA, dan rapor setiap minggu. Versi ini sedang disiapkan. Keluarga uji coba bisa membukanya dengan kode undangan.</p>
          <form className={s.kode} onSubmit={buka}>
            <label htmlFor="kode">Kode undangan</label>
            <input id="kode" className="field" autoComplete="off" maxLength={24} value={kode} onChange={(e) => { setKode(e.target.value); setSalah(false); }} />
            <button className="btn" type="submit">Buka versi lengkap</button>
            {salah ? <p role="alert">Kode ini tidak dikenal. Periksa lagi hurufnya.</p> : null}
          </form>
          <button className="btn alt wide" onClick={() => go('bab')}>Nanti saja</button>
          <p className="small muted">Kemajuan {nama} tetap tersimpan. Uji awal, Bab 1 di setiap kelas, dan teka-teki harian tetap gratis.</p>
        </div>
        {yakin ? <div className="card"><p>Hapus semua kemajuan {nama} dari perangkat ini? Ini tidak bisa dibatalkan.</p><div className="row"><button className="btn" onClick={hapusPemain}>Hapus</button><button className="btn alt" onClick={() => setYakin(false)}>Batal</button></div></div>
          : <button className="link" onClick={() => setYakin(true)}>Hapus data pemain ini</button>}
      </div>
      <Kaki />
    </>
  );
}
