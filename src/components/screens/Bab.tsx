'use client';
import { useEffect, useState } from 'react';
import * as G from '@/lib/gfx.ts';
import * as E from '@/lib/engine.ts';
import type { NodeId } from '@/lib/engine.ts';
import { BAB, BAB2, KELAS_BAB, babJelas, babLanjut, statusTeropong, teropong, SITUS, adaSurat, gantiKelasGratis, kelasGratis, kelasLevel, kelasTetap, levelBuka, pakaiKode, pesanSurat, pesanTantang, saranKelas, sisaLevel, tamatBab, tekaHari, tekaSelesai, terbatas } from '@/lib/bab.ts';
import { baruTumbuh, bagian, tahapKampung, tandaiDilihat, warnaLayar, type Elemen } from '@/lib/kampung.ts';
import { gambarBagian, pemandangan } from '@/lib/seniKampung.ts';
import { kembangApi, rayakanBenar } from '@/lib/perayaan.ts';
import { misiTerbuka, parseDay, today } from '@/lib/store.ts';
import { ringkasUji } from '@/lib/ujiawal.ts';
import { BINTANG, MISI3D, PULAU3D } from '@/lib/gambarPeta.ts';
import kapten from '@/gambar/kapten.webp';
import { Amplop, IsiSurat, Kontak } from '../Surat.tsx';
import { Bintang, Kaki, Kembali, Svg, TopBar, useGame } from '../ui.tsx';
import s from './Bab.module.css';

const URUT: Elemen[] = ['bilangan', 'geo', 'aljabar'];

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

/** Kapal dan mercusuar yang belum dibangun, ditampilkan sebagai bayangan. */
const BAYANG = { ukur: gambarBagian('ukur', 5, '#e8481f'), data: gambarBagian('data', 4, '#e8481f') };
const Terkunci = () => <span className={s.kunci}><Svg html={G.icon('lock', 16)} />Terkunci</span>;

/** Piagam untuk anak yang sudah meresmikan kampungnya. Hanya tampil di perangkat ini. */
function Piagam() {
  const { S } = useGame(), K = S.kampung;
  if (!K?.nama) return null;
  return (
    <figure className={s.piagam}>
      <Pemandangan />
      <figcaption>
        <span>Piagam Pendiri</span>
        <b>Kampung {K.nama}</b>
        <p>Didirikan oleh {S.profil?.nama || 'juru hitungnya'}, yang menguasai {BAB[kelasGratis(S)].map((id) => E.NODE[id].title).join(', ').replace(/, ([^,]*)$/, ', dan $1')}.</p>
        <small>{parseDay(K.resmi ?? today()).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</small>
        <img src={kapten.src} alt="Segel Kapten Syams" width={96} height={96} />
      </figcaption>
    </figure>
  );
}

/** Peresmian: anak memberi nama kampungnya sendiri. Boleh dilewati. */
function Resmikan() {
  const { ubah } = useGame(), [nama, setNama] = useState('');
  return (
    <form className={'card ' + s.resmi} onSubmit={(e) => { e.preventDefault(); const n = nama.trim().replace(/^kampung\s+/i, ''); if (!n) return; ubah((x) => { x.kampung = { ...x.kampung, nama: n, resmi: today() }; }); kembangApi('besar'); }}>
      <label htmlFor="namaKampung"><h2 className="h3">Kamu pendirinya. Apa nama kampung ini?</h2></label>
      <input id="namaKampung" className="field" maxLength={20} autoComplete="off" placeholder="Misalnya Pelangi" value={nama} onChange={(e) => setNama(e.target.value)} />
      <button className="btn wide" type="submit" disabled={!nama.trim()}>Resmikan kampungku</button>
    </form>
  );
}

/** Gambar satu bab. Yang belum diteropong tertutup kabut. */
function GambarBab({ no, kelas, jelas }: { no: number; kelas: number; jelas: boolean }) {
  const { S } = useGame(), p = E.pulauMain(kelas), foto = no === 3 ? MISI3D[p - 1] : no === 5 ? (p < 6 ? PULAU3D[p] : BINTANG) : null;
  return (
    <span className={s.gbrbab + (jelas ? '' : ' ' + s.kabut) + (no === 2 && jelas && terbatas(S) ? ' ' + s.bayang : '')} data-no={no} aria-hidden="true">
      {no === 2 ? <Svg html={BAYANG.ukur} /> : no === 4 ? <Svg html={G.detektif(150)} /> : <img src={foto!} alt="" loading="lazy" />}
    </span>
  );
}

const PESAN_TEROPONG = {
  siap: 'Teropongmu siap. Pilih satu gambar untuk dilihat jelas.',
  teka: 'Jawab teka-teki hari ini untuk meminjam Teropong Kapten.',
  besok: 'Satu gambar sudah kamu lihat hari ini. Besok teropongnya bisa dipinjam lagi.',
  habis: 'Semua bab sudah kamu lihat. Tinggal dibuka bersama Ayah Bunda.',
};
/** Bab 2 sampai 5: samar dan terkunci, tetapi bisa diteropong satu per hari. */
function Rute() {
  const { S, ubah, go } = useGame(), kelas = kelasGratis(S), st = statusTeropong(S);
  const buka = (no: number) => { if (st === 'siap' && !babJelas(S, no)) { ubah((x) => { teropong(x, no); }); kembangApi('kecil'); } else go('bab2', { bab: no }); };
  return (
    <section className={s.rute} aria-labelledby="rutebab">
      <h2 className="h3" id="rutebab">Setelah Bab 1</h2>
      <p className={st === 'siap' ? s.siap : ''} aria-live="polite">{PESAN_TEROPONG[st]}</p>
      <div>
        {babLanjut(kelas).map((b) => {
          const jelas = babJelas(S, b.no);
          return (
            <button key={b.no} onClick={() => buka(b.no)} aria-label={'Bab ' + b.no + ': ' + b.judul + (jelas ? ', terkunci' : st === 'siap' ? ', lihat dengan teropong' : ', masih samar')}>
              <GambarBab no={b.no} kelas={kelas} jelas={jelas} />
              <b>Bab {b.no}</b><span>{b.judul}</span>
              <Svg className={s.gembok} html={G.icon('lock', 18)} />
            </button>
          );
        })}
      </div>
    </section>
  );
}

/** Surat bersegel yang diantar anak. Pesannya tidak memuat nama, harga, atau suruhan membeli. */
function KartuSurat() {
  const { S, ubah, go, toast } = useGame(), kelas = kelasGratis(S), pesan = pesanSurat(kelas, SITUS);
  const antar = () => ubah((x) => { if (x.surat !== 'dibaca') x.surat = 'diantar'; });
  return (
    <div className={'card ' + s.surat}>
      <Amplop />
      <h2 className="h3">{S.surat === 'dibaca' ? 'Suratnya sudah dibaca' : S.surat ? 'Suratnya sedang diantar' : 'Kapten menitipkan surat'}</h2>
      <p>{S.surat === 'dibaca' ? 'Ayah Bunda sudah tahu apa saja yang kamu kuasai.' : (S.kampung?.nama ? 'Di dalamnya ada piagam Kampung ' + S.kampung.nama + ' dan cara membuka Bab 2.' : 'Isinya tentang kehebatanmu di Bab 1, dan cara membuka Bab 2.') + ' Segelnya hanya boleh dibuka Ayah Bunda.'}</p>
      <a className="btn wide" href={'https://wa.me/?text=' + encodeURIComponent(pesan)} target="_blank" rel="noopener noreferrer" onClick={antar}>Antar lewat WhatsApp</a>
      <button className="btn alt wide" onClick={() => { antar(); go('gerbangOrtu'); }}>Ayah Bunda ada di sini</button>
      <button className="link" onClick={() => { antar(); try { navigator.clipboard.writeText(pesan).then(() => toast('Suratnya tersalin.'), () => toast('Tidak bisa menyalin di sini.')); } catch { toast('Tidak bisa menyalin di sini.'); } }}>Salin saja</button>
    </div>
  );
}

export function Bab() {
  const { S, go } = useGame();
  const kelas = kelasGratis(S), tamat = tamatBab(S, kelas), berikut = BAB[kelas].find((id) => (S.nodes[id]?.bintang ?? 0) < 2);
  const tolong = berikut ? bagian(URUT[BAB[kelas].indexOf(berikut)]) : undefined;
  return (
    <>
      <TopBar />
      <div className={'wrap lebar ' + s.bab}>
        <Pemandangan />
        <div className={s.isi}>
          <h1>{S.kampung?.nama ? 'Kampung ' + S.kampung.nama : 'Bab 1: Kampung berdiri'}</h1>
          <p>{tamat ? 'Bab 1 kelas ' + kelas + ' sudah selesai. Kampungmu siap menyambut kapal.' : 'Kelas ' + kelas + '. Kuasai tiga level untuk mendirikan warung, rumah, dan sawah.'}</p>
          {tolong ? <p className={s.kata}><b>{tolong.warga}</b>{tolong.cerita[0]}</p> : null}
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
          {tamat ? <button className="btn wide" onClick={() => go('bab2')}>Lihat Bab 2</button> : null}
          <KartuTeka kelas={kelas} />
          <Rute />
          <div className={s.lain}>
            <h2 className="h3">Kelas lain</h2>
            <div className={s.kelas} role="group" aria-label="Kelas lain, terkunci">
              {KELAS_BAB.filter((k) => k !== kelas).map((k) => <button key={k} aria-label={'Kelas ' + k + ', terkunci'} onClick={() => go('bab2', { kelas: k })}><small>Kelas</small>{k}<Svg html={G.icon('lock', 16)} /></button>)}
            </div>
          </div>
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

/** Saat ketiga level dikuasai: kampungnya dulu, lalu pintu ke Bab 2. */
export function BabTamat() {
  const { S, ubah, go } = useGame(), kelas = kelasGratis(S), punyaNama = !!S.kampung?.nama;
  useEffect(() => { kembangApi('besar'); if (baruTumbuh(S).length) ubah(tandaiDilihat); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <TopBar />
      <div className={'wrap lebar ' + s.bab + ' ' + s.tamat}>
        {punyaNama ? <Piagam /> : <Pemandangan />}
        <div className={s.isi}>
          <h1>{punyaNama ? 'Kampung ' + S.kampung!.nama + ' resmi berdiri!' : 'Bab 1 kelas ' + kelas + ' selesai!'}</h1>
          <p>{punyaNama ? 'Bu Sari, Mak Upik, dan Pak Wayan berterima kasih. Tanpa hitunganmu, pulau ini masih kosong.' : 'Warung, rumah, dan sawahmu sudah berdiri. Semuanya tetap milikmu.'}</p>
          {punyaNama ? null : <Resmikan />}
          <p className={s.kata}><b>Pak Baso di dermaga</b>Kayunya sudah ada, tapi belum ada yang mengukur. Mau jadi juru ukurku?</p>
          <button className={'btn wide' + (punyaNama ? '' : ' alt')} onClick={() => go('bab2')}>Lanjut ke Bab 2</button>
          <div className={s.tautan}><button className="link" onClick={() => go('bab')}>Kembali ke Bab 1</button></div>
        </div>
      </div>
      <Kaki />
    </>
  );
}

/** Bab 2, atau Bab 1 kelas lain bila `data.kelas` diisi. Terkunci di versi gratis, dan langsung bisa dimainkan di versi lengkap. */
export function Bab2() {
  const { S, go, data } = useGame();
  const punya = kelasGratis(S), kunci = terbatas(S), tamat = tamatBab(S, punya), lain = Number(data.kelas), kelas = BAB[lain] && lain !== punya ? lain : 0;
  const L = babLanjut(punya).find((b) => b.no === Number(data.bab)) ?? babLanjut(punya)[0], dua = !kelas && L.no === 2, jelas = babJelas(S, L.no);
  const P = E.PULAU_ISI[E.pulauMain(punya) - 1], misi = E.pulauMain(punya);
  const isi: { id: NodeId; gbr: string; ket: string; bayang: boolean }[] = kelas
    ? BAB[kelas].map((id, i) => ({ id, gbr: gambarBagian(URUT[i], 2, '#e8481f'), ket: bagian(URUT[i])!.bidang, bayang: false }))
    : BAB2[punya].map((id, i) => ({ id, gbr: i ? BAYANG.data : BAYANG.ukur, ket: i ? 'Data, untuk mercusuar' : 'Pengukuran, untuk kapal', bayang: kunci }));
  return (
    <>
      <TopBar />
      <div className={'wrap ' + s.bab2}>
        <Kembali ke={() => go('bab')} judul={kelas ? 'Bab 1 kelas ' + kelas : 'Bab ' + L.no + ': ' + L.judul} />
        {kelas ? null : !dua || !jelas ? <div className={s.besar}><GambarBab no={L.no} kelas={punya} jelas={jelas} /></div> : <div className={s.rancang + (kunci ? ' ' + s.bayang : '')} aria-hidden="true"><Svg html={BAYANG.ukur} /><Svg html={BAYANG.data} /></div>}
        {kunci ? <Terkunci /> : null}
        <p>{kelas ? (kunci ? 'Kelas ' + kelas + ' ikut terbuka kalau Ayah Bunda membuka versi lengkap.' : 'Kelas ini sudah terbuka.')
          : !jelas ? 'Gambarnya masih tertutup kabut. ' + (tamat ? PESAN_TEROPONG[statusTeropong(S)] : 'Teka-teki harian meminjamkan teropong untuk melihatnya.')
            : (kunci ? '' : 'Sudah terbuka! ') + L.ajak}</p>
        {kelas || (dua && jelas) ? <ul className={'card ' + s.level}>
          {isi.map(({ id, gbr, ket, bayang }) => {
            const buka = !kunci || (!!kelas && levelBuka(S, id));
            return (
              <li key={id}>
                <Svg className={s.gbr + (bayang ? ' ' + s.bayang : '')} html={gbr} />
                <div><b>{E.NODE[id].title}</b><span className="small muted">{ket}</span></div>
                {buka ? <button className="btn" onClick={() => go('level', { node: id })}>Main<span className="sr"> {E.NODE[id].title}</span></button> : <Svg className={s.gembok} html={G.icon('lock', 22)} />}
              </li>
            );
          })}
          {kelas ? null : <li className={s.misi}><div><b>{P.misi}</b><span className="small muted">{kunci || !misiTerbuka(S, misi) ? 'Proyek di ujung ' + P.nama : 'Sudah terbuka di peta ' + P.nama}</span></div>{kunci ? <Svg className={s.gembok} html={G.icon('lock', 22)} /> : null}</li>}
        </ul> : null}
        {!kunci ? <button className="btn wide" onClick={() => go(L.no === 4 && !kelas ? 'detektif' : 'dunia')}>{L.no === 4 && !kelas ? 'Masuk ke Kantor Detektif' : 'Buka peta petualangan'}</button>
          : tamat ? <KartuSurat />
            : <div className={'card ' + s.dulu}><p>Selesaikan dulu Bab 1 di kelasmu. Setelah itu, Kapten punya surat untuk Ayah Bunda.</p><button className="btn wide" onClick={() => go('bab')}>Lanjut Bab 1 kelas {punya}</button></div>}
      </div>
      <Kaki />
    </>
  );
}

/** Rapor pembuka: yang terlihat dari uji awal dan Bab 1, satu kegiatan, lalu versi lengkapnya. */
export function OrtuBab() {
  const { S, ubah, go, toast, hapusPemain } = useGame();
  const [surat] = useState(() => adaSurat(S) || S.surat === 'dibaca');
  useEffect(() => { if (adaSurat(S)) ubah((x) => { x.surat = 'dibaca'; }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [kode, setKode] = useState(''), [salah, setSalah] = useState(false), [yakin, setYakin] = useState(false);
  if (!S.profil) return null;
  const R = ringkasUji(S), nama = S.profil.nama || 'Anak', kb = kelasTetap(S) ? kelasGratis(S) : saranKelas(S.profil.kelas, R), P = E.PULAU_ISI[E.pulauMain(kb) - 1];
  const bidang = (R?.bidang ?? []).filter((b) => b.dari), kuatkan = (b: (typeof bidang)[number]) => !!b.alasan || b.benar / b.dari < 0.7;
  const lemah = [...bidang].sort((a, b) => a.benar / a.dari - b.benar / b.dari)[0];
  const main = Object.keys(S.nodes).filter((id) => (S.nodes[id as NodeId]?.bintang ?? 0) >= 2) as NodeId[];
  const rumah: NodeId = (lemah && kuatkan(lemah) ? lemah.mulai : null) ?? main.at(-1) ?? BAB[kb][0], tetap = kelasTetap(S);
  const buka = (e: React.FormEvent) => { e.preventDefault(); if (pakaiKode(kode)) { toast('Versi lengkap terbuka di perangkat ini.'); go('bab2'); } else setSalah(true); };
  return (
    <>
      <div className={'wrap ' + s.ortu}>
        <Kembali ke={() => go('bab')} judul={'Rapor pembuka ' + nama + ', kelas ' + S.profil.kelas} />
        {surat ? <Piagam /> : null}
        {surat ? <IsiSurat kelas={kelasGratis(S)} nama={nama} /> : null}
        <div className="card">
          {R && bidang.length ? (
            <>
              <h2 className="h3">Uji awal: {R.benar} dari {R.dari} benar</h2>
              <p>{R.tingkat}. Ini perkiraan dari tes singkat, bukan penilaian resmi.</p>
              <ul className={s.baris}>{bidang.map((b) => <li key={b.id}><span>{b.nama}{kuatkan(b) ? <em>dikuatkan dulu</em> : null}</span><b>{b.benar} dari {b.dari}</b></li>)}</ul>
              <button className="link" onClick={() => go('tesHasil', { dari: 'ortu' })}>Lihat pembahasan setiap soal</button>
            </>
          ) : <><h2 className="h3">Uji awal belum dikerjakan</h2><p>Uji awal menunjukkan apa yang sudah kuat dan apa yang perlu dikuatkan di lima bidang.</p><button className={'btn alt ' + s.jarak} onClick={() => go('tesIntro')}>Kerjakan uji awal</button></>}
        </div>
        {!surat && main.length ? <div className="card"><h2 className="h3">Dikuasai di Bab 1</h2><ul className={s.baris}>{main.map((id) => <li key={id}><span>{E.NODE[id].title}</span><b>Kelas {kelasLevel(id)}</b></li>)}</ul></div> : null}
        {surat ? null : <div className={'card ' + s.rumah}><h2 className="h3">Coba di rumah: {E.NODE[rumah].title}</h2><p>{E.NODE[rumah].rumah}</p></div>}
        <div className="card">
          <h2 className="h3">Rute berikutnya untuk {nama}</h2>
          <p><b>{sisaLevel(S, kb)} level</b> di {P.nama}, dan {P.misi}.</p>
          <h2 className={'h3 ' + s.lengkap}>Versi lengkap untuk satu keluarga</h2>
          <ul className={s.daftarbab}>{babLanjut(kelasGratis(S)).map((b) => <li key={b.no}><b>Bab {b.no}: {b.judul}.</b> {b.isi}</li>)}</ul>
          <p>Ditambah semua pulau dan misi kelas 1 sampai 9, Kantor Detektif, Simulasi TKA, dan rapor setiap minggu. Versi ini sedang disiapkan. Keluarga uji coba bisa membukanya dengan kode undangan. Belum punya kodenya? Minta lewat WhatsApp atau Instagram di bawah.</p>
          <form className={s.kode} onSubmit={buka}>
            <label htmlFor="kode">Kode undangan</label>
            <input id="kode" className="field" autoComplete="off" maxLength={24} value={kode} onChange={(e) => { setKode(e.target.value); setSalah(false); }} />
            <button className="btn alt" type="submit">Buka versi lengkap</button>
            {salah ? <p role="alert">Kode ini tidak dikenal. Periksa lagi hurufnya.</p> : null}
          </form>
          <Kontak kelas={S.profil.kelas} />
          <button className="btn alt wide" onClick={() => go('bab')}>Nanti saja</button>
          <p className="small muted">Kemajuan {nama} tetap tersimpan. Uji awal, Bab 1 kelas {kelasGratis(S)}, dan teka-teki harian tetap gratis.</p>
        </div>
        {tetap ? null : (
          <div className="card">
            <label htmlFor="kelasGratis"><h2 className="h3">Kelas untuk Bab 1 gratis</h2></label>
            <p>Bisa diganti sampai level pertamanya selesai.</p>
            <select id="kelasGratis" className="field" value={kelasGratis(S)} onChange={(e) => { const k = Number(e.target.value); ubah((x) => { gantiKelasGratis(x, k); }); }}>{KELAS_BAB.map((k) => <option key={k} value={k}>Kelas {k}</option>)}</select>
          </div>
        )}
        {yakin ? <div className="card"><p>Hapus semua kemajuan {nama} dari perangkat ini? Ini tidak bisa dibatalkan.</p><div className="row"><button className="btn" onClick={hapusPemain}>Hapus</button><button className="btn alt" onClick={() => setYakin(false)}>Batal</button></div></div>
          : <button className="link" onClick={() => setYakin(true)}>Hapus data pemain ini</button>}
      </div>
      <Kaki />
    </>
  );
}
