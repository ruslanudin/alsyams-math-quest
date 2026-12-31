'use client';
import { useState, useSyncExternalStore } from 'react';
import * as E from '@/lib/engine.ts';
import type { NodeId } from '@/lib/engine.ts';
import { HARI, TARGET_DETIK, addDays, cekLencana, kuasai, parseDay, pelindungAda, persenZona, posisi, posisiZona, pulauTerbuka, rangkaian, today, pulauDi } from '@/lib/store.ts';
import { PILIH_JALUR, namaJalur, type Mode } from '@/lib/jalur.ts';
import { ringkasUji } from '@/lib/ujiawal.ts';
import { daftarKasus, tertangkap } from '@/lib/pola.ts';
import { daftarRumah } from '@/lib/topik.ts';
import { gambarTempat } from '@/lib/gambarPeta.ts';
import { dengarLuring, statusLuring } from '@/lib/luring.ts';
import { Kaki, Kembali, Svg, TopBar, useGame } from '../ui.tsx';
import { labelMinat } from './Awal.tsx';
import { KartuTka } from './Tka.tsx';
import { KartuRapor } from './Rapor.tsx';
import { majuGabungan } from '@/lib/kurikulum.ts';
import { DuaRel } from './Kurikulum.tsx';
import { HasilMisi, SalinStruk } from './Misi.tsx';
import { HasilPesta, SalinPesta } from './Pesta.tsx';
import { HasilTaman, SalinTaman } from './Taman.tsx';
import { HasilHarta, SalinHarta } from './Harta.tsx';
import { HasilPaket, SalinPaket } from './Paket.tsx';
import { HasilPemadam, SalinPemadam } from './Pemadam.tsx';

export function GerbangOrtu() {
  const { S, go } = useGame();
  const [[a, b]] = useState(() => [6 + Math.floor(Math.random() * 4), 6 + Math.floor(Math.random() * 4)]);
  const [isi, setIsi] = useState('');
  const [salah, setSalah] = useState(false);
  return (
    <>
      <div className="wrap">
        <Kembali ke={() => go(S.profil ? 'pulau' : 'sambut')} judul="Untuk orang tua" />
        <form className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
          onSubmit={(e) => { e.preventDefault(); if (Number(isi) === a * b) go('ortu'); else setSalah(true); }}>
          <label htmlFor="kunciOrtu">Bagian ini untuk orang tua dan guru. Berapa {a} × {b}?</label>
          <input id="kunciOrtu" className="field" inputMode="numeric" autoComplete="off" autoFocus value={isi} onChange={(e) => setIsi(e.target.value)} />
          {salah ? <p style={{ color: 'var(--salah)', fontWeight: 700 }}>Jawaban belum tepat.</p> : null}
          <button className="btn" type="submit">Masuk</button>
        </form>
      </div>
      <Kaki />
    </>
  );
}

const LURING = {
  siap: 'Siap. Permainan ini bisa dibuka di perangkat ini walaupun tidak ada internet.',
  belum: 'Belum siap. Biarkan permainan terbuka sebentar saat ada internet, lalu periksa lagi di sini.',
  tidakBisa: 'Belum tersedia di browser atau halaman ini.',
};
function KartuLuring() {
  const s = useSyncExternalStore(dengarLuring, statusLuring, statusLuring);
  return (
    <div className="card">
      <h2 className="h3">Main tanpa internet</h2>
      <p>{LURING[s]}</p>
      <p className="small muted" style={{ marginTop: 6 }}>Supaya mudah dibuka, tambahkan ke layar utama lewat menu browser. Kemajuan tetap tersimpan di perangkat ini, dan pembaruan terpasang saat internet kembali.</p>
    </div>
  );
}

export function Ortu() {
  const { S, ubah, go, hapusPemain, akun } = useGame();
  const [hapus, setHapus] = useState(false);
  if (!S.profil) return null;
  const pos = posisi(S);
  const days = Array.from({ length: 7 }, (_, k) => addDays(today(), k - 6));
  const mx = Math.max(TARGET_DETIK, ...days.map((d) => S.waktu[d] || 0));
  const minggu = days.reduce((s, d) => s + (S.waktu[d] || 0), 0);
  const sulit = (Object.entries(S.stat) as [NodeId, { soal: number; pertama: number; bantu: number }][])
    .filter(([, s]) => s.soal >= 3).map(([id, s]) => ({ id, acc: s.pertama / s.soal, s }))
    .filter((x) => x.acc < 0.8).sort((x, y) => x.acc - y.acc).slice(0, 3);
  const rumah = daftarRumah(S), uji = ringkasUji(S), kasus = daftarKasus(S), beres = tertangkap(S);
  const pulauIni = pulauDi(S, pos.pulau);
  const persenPulau = (p: number) => {
    const zs = E.zonaPulau(p);
    const t = zs.reduce((x, z) => x + E.wajibZona(z).length, 0), k = zs.reduce((x, z) => x + E.wajibZona(z).filter((id) => kuasai(S, id)).length, 0);
    return Math.round((k / t) * 100);
  };
  const utama = E.ZONA.flatMap(E.wajibZona), semuaLevel = utama.length, dikuasai = utama.filter((id) => kuasai(S, id)).length;
  const bintang = Object.values(S.nodes).reduce((x, n) => x + (n?.bintang ?? 0), 0);
  const gerbang = E.PULAU_ISI.slice(1).map((p) => ({ no: p.no, g: S.gerbang?.[p.no] }));
  return (
    <>
      <TopBar />
      <div className="wrap">
        <h1>Laporan {S.profil.nama || 'anak'}</h1>
        <KartuRapor />
        <KartuTka />
        <dl className="angka">
          <div><dt>Level utama dikuasai</dt><dd>{dikuasai}<small> dari {semuaLevel}</small></dd></div>
          <div><dt>Belajar 7 hari terakhir</dt><dd>{Math.round(minggu / 60)}<small> menit</small></dd></div>
          <div><dt>Rangkaian</dt><dd>{rangkaian(S)}<small> hari</small></dd></div>
          <div><dt>Bintang</dt><dd>{bintang}</dd></div>
        </dl>
        <div className="grid2">
          <div className="card posisi"><img src={gambarTempat(pulauIni.no, S.profil?.mode)} alt="" width={476} height={482} /><div><p className="muted small">Posisi di peta</p><p className="num">{pos.nama.startsWith(pulauIni.nama + ' · ') ? <>{pulauIni.nama}<small>{pos.nama.slice(pulauIni.nama.length + 3)}</small></> : <>{pulauIni.nama}<small>{pos.nama}</small></>}</p></div></div>
          <div className="card"><h2 className="h3">Kemajuan per {S.profil.mode === 'dunia' ? 'benua' : 'pulau'}</h2>
            {E.PULAU_ISI.map((p) => (
              <div key={p.no} style={{ marginTop: 6 }}>
                <span className="small" style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}><span>{pulauDi(S, p.no).nama}</span><span>{persenPulau(p.no)}%</span></span>
                <div className="bar"><i style={{ width: persenPulau(p.no) + '%', background: 'var(--leaf)' }} /></div>
              </div>
            ))}
            {gerbang.map(({ no, g }) => <p key={no} className="small muted" style={{ marginTop: 6 }}>Gerbang ke {pulauDi(S, no).nama}: {g ? (g.lulus ? 'lulus' : 'belum lulus') + ', skor terbaik ' + g.skor + '/' + E.GERBANG_SOAL : 'belum dicoba'}</p>)}</div>
        </div>
        <div className="card">
          <h2 className="h3">Hasil uji awal</h2>
          {uji ? (
            <>
              <p className="num" style={{ margin: '8px 0 4px', fontSize: 26, fontWeight: 800 }}>{uji.tingkat}</p>
              <p className="muted small">{uji.dari ? uji.benar + ' dari ' + uji.dari + ' soal benar. ' : ''}Tingkat kelas adalah perkiraan, bukan penilaian resmi.</p>
              <ul className="ujiringkas">{uji.bidang.map((b) => <li key={b.id}><span>{b.nama}</span><span>{b.dari ? b.benar + ' dari ' + b.dari + ' benar' : b.tingkat}</span></li>)}</ul>
              <button className="btn alt" onClick={() => go('tesHasil', { dari: 'ortu' })}>{uji.rinci ? 'Lihat rincian dan pembahasan' : 'Lihat rincian'}</button>
            </>
          ) : (
            <>
              <p className="muted">{S.ujiJalan?.catatan.length ? 'Uji awal belum selesai. Jawaban sejauh ini tersimpan.' : 'Uji awal belum dikerjakan.'}</p>
              <button className="btn alt" style={{ marginTop: 10 }} onClick={() => go('tesIntro')}>{S.ujiJalan?.catatan.length ? 'Lanjutkan uji awal' : 'Ikuti uji awal'}</button>
            </>
          )}
        </div>
        <div className="card">
          <h2 className="h3">Kemajuan per zona</h2>
          <div className="list zonas" style={{ marginTop: 10 }}>
            {E.ZONA.filter((z) => pulauTerbuka(S, z.pulau)).sort((x, y) => y.pulau - x.pulau).map((z) => {
              const id = posisiZona(S, z);
              return (
                <div key={z.id} style={{ flexDirection: 'column', alignItems: 'stretch', gap: 4 }}>
                  <span style={{ display: 'flex', justifyContent: 'space-between' }}><span>{z.nama}{z.pulau > 1 ? ' · ' + pulauDi(S, z.pulau).nama : ''}</span><span>{persenZona(S, z)}%</span></span>
                  <div className="bar" style={{ height: 10, flex: 'none' }}><i style={{ width: persenZona(S, z) + '%', background: 'var(--leaf)' }} /></div>
                  <span className="small muted" style={{ fontWeight: 600 }}>{id ? 'Sekarang: ' + E.NODE[id].title : 'Selesai'}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="card">
          <h2 className="h3">Waktu belajar 7 hari terakhir</h2>
          <p className="muted small">{Math.round(minggu / 60)} menit minggu ini · target 10 menit per hari · rangkaian {rangkaian(S)} hari · pelindung {pelindungAda(S) ? 'tersedia' : 'terpakai'}</p>
          <div className="days" style={{ marginTop: 10 }}>
            {days.map((d) => {
              const v = S.waktu[d] || 0;
              return <div key={d}><span>{Math.round(v / 60)}</span><i style={{ height: Math.round((v / mx) * 80) + '%', background: v >= TARGET_DETIK ? 'var(--leaf)' : undefined }} /><span>{HARI[parseDay(d).getDay()]}</span></div>;
            })}
          </div>
        </div>
        <div className="card">
          <h2 className="h3">Pola kesalahan yang berulang</h2>
          {kasus.length ? kasus.slice(0, 4).map((k) => (
            <div key={k.pola.id} className="polaortu">
              <b>Sering {k.pola.ortu}.</b>
              <p className="small muted">{k.kena} dari {k.dari} kesempatan terakhir. Terlihat di {k.nodes.slice(0, 2).map((n) => E.NODE[n].title).join(' dan ')}.</p>
              <p className="small">Di rumah, sekitar 10 menit: {k.pola.rumah}</p>
            </div>
          )) : <p className="muted">Belum ada pola yang jelas. Sebuah pola baru ditulis di sini setelah kesalahan yang sama muncul minimal 3 kali.</p>}
          {beres.length ? <p className="small" style={{ marginTop: 10 }}>Sudah diatasi lewat latihan: {beres.slice(0, 5).map((b) => b.pola.nama).join(', ')}.</p> : null}
          <p className="small muted" style={{ marginTop: 10 }}>Dibaca dari jawaban pertama anak di setiap soal, jadi ini dugaan, bukan penilaian resmi. Kalau anak sering menebak, polanya bisa kurang tepat. Catatannya hanya ada di perangkat ini.</p>
        </div>
        <div className="card">
          <h2 className="h3">Keterampilan yang sedang sulit</h2>
          {sulit.length ? sulit.map((x) => (
            <div key={x.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--line)' }}>
              <b>{E.NODE[x.id].title}</b> · {Math.round(x.acc * 100)}% benar di percobaan pertama ({x.s.soal} soal)
              <p className="small">Di rumah: {E.NODE[x.id].rumah}</p>
            </div>
          )) : <p className="muted">Belum ada. Bagian ini terisi setelah anak mengerjakan minimal 3 soal di satu level dan benarnya di bawah 80 persen.</p>}
        </div>
        <div className="card">
          <h2 className="h3">Kegiatan rumah yang sudah dicoba</h2>
          {rumah.length ? <><p>{rumah.length} kegiatan. Yang terbaru:</p><ul className="ujiringkas">{rumah.slice(0, 5).map((r) => <li key={r.id}><span>{E.NODE[r.id].title}</span><span>{parseDay(r.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</span></li>)}</ul></>
            : <p className="muted">Belum ada. Setiap level punya satu kegiatan rumah di Bekal Kapten dan di halaman hasil level. Tandai di sana setelah dicoba bersama.</p>}
        </div>
        <div className="card">
          <h2 className="h3">Galeri hasil misi</h2>
          {S.galeri.length ? <><HasilMisi k={S.galeri[0]} /><div className="row" style={{ marginTop: 10 }}><SalinStruk k={S.galeri[0]} /></div></>
            : <p className="muted">Menu dan struk Warung Mini muncul di sini setelah Misi Warung Mini selesai.</p>}
          <div style={{ marginTop: 14 }}>
            {S.galeri2?.length ? <><HasilPesta k={S.galeri2[0]} /><div className="row" style={{ marginTop: 10 }}><SalinPesta k={S.galeri2[0]} /></div></>
              : <p className="muted">Diagram survei dan daftar belanja Pesta Kelas muncul di sini setelah Misi Pesta Kelas selesai.</p>}
          </div>
          <div style={{ marginTop: 14 }}>
            {S.galeri3?.length ? <><HasilTaman k={S.galeri3[0]} /><div className="row" style={{ marginTop: 10 }}><SalinTaman k={S.galeri3[0]} /></div></>
              : <p className="muted">Denah dan rincian biaya Taman Sekolah muncul di sini setelah Misi Taman Sekolah selesai.</p>}
          </div>
          <div style={{ marginTop: 14 }}>
            {S.galeri4?.length ? <><HasilHarta k={S.galeri4[0]} /><div className="row" style={{ marginTop: 10 }}><SalinHarta k={S.galeri4[0]} /></div></>
              : <p className="muted">Peta berskala dan rencana perjalanan Peta Harta Karun muncul di sini setelah misinya selesai.</p>}
          </div>
          <div style={{ marginTop: 14 }}>
            {S.galeri5?.length ? <><HasilPaket k={S.galeri5[0]} /><div className="row" style={{ marginTop: 10 }}><SalinPaket k={S.galeri5[0]} /></div></>
              : <p className="muted">Grafik perbandingan dan surat rekomendasi Paket Data Termurah muncul di sini setelah misinya selesai.</p>}
          </div>
          <div style={{ marginTop: 14 }}>
            {S.galeri6?.length ? <><HasilPemadam k={S.galeri6[0]} /><div className="row" style={{ marginTop: 10 }}><SalinPemadam k={S.galeri6[0]} /></div></>
              : <p className="muted">Sketsa tangga dan laporan regu Tangga Pemadam muncul di sini setelah misinya selesai.</p>}
          </div>
        </div>
        <div className="card">
          <h2 className="h3">Kemajuan di setiap jalur</h2>
          <p className="small muted" style={{ margin: '4px 0 12px' }}>Persentase level di aplikasi ini yang sudah dikuasai, bukan nilai rapor atau penilaian resmi. Kl. adalah kelas.</p>
          <DuaRel S={S} gabungan={S.profil.mode === 'padu'} />
          {S.profil.mode === 'padu' ? <p style={{ marginTop: 12 }}>Di {pulauIni.nama}: <b>{majuGabungan(S, pulauIni.no, 'sama').jadi} dari {majuGabungan(S, pulauIni.no, 'sama').dari}</b> materi sekolah dan <b>{majuGabungan(S, pulauIni.no, 'plus').jadi} dari {majuGabungan(S, pulauIni.no, 'plus').dari}</b> tantangan dunia sudah dikuasai.</p> : null}
          <button className="btn alt" style={{ margin: '14px 0' }} onClick={() => go('kurikulum', { dari: 'ortu' })}>Buka peta jalur</button>
          <details className="lipat"><summary>Lihat {E.ZONA.reduce((x, z) => x + z.seq.length, 0)} level dan yang dilatih di setiap level</summary><div className="scroll">
            <table className="stack">
              <thead><tr><th>Level</th><th>Kurikulum Merdeka</th><th>Yang dilatih</th></tr></thead>
              <tbody>{E.ZONA.map((z) => [
                <tr key={z.id}><th colSpan={3} className="zrow">{pulauDi(S, z.pulau).nama} · {z.nama}</th></tr>,
                ...z.seq.map((id) => { const n = E.NODE[id]; return <tr key={n.id}><td data-l="Level">{n.title}{n.bonus ? ' (tambahan)' : ''}</td><td data-l="Kurikulum Merdeka">{n.cp}</td><td data-l="Yang dilatih">{n.bisa}</td></tr>; }),
              ])}</tbody>
            </table>
          </div></details>
          <p className="small muted" style={{ marginTop: 8 }}>Minat anak: {labelMinat(S.profil.minat)}. Jalur: {namaJalur(S.profil.mode)}.</p>
        </div>
        {akun ? (
          <div className="card">
            <h2 className="h3">Akun orang tua</h2>
            <p>{akun.masuk ? 'Atur anak, izin data, dan cara masuk.' : 'Buat akun supaya kemajuan tidak hilang saat ganti perangkat.'}</p>
            <button className="btn alt" style={{ marginTop: 10 }} onClick={() => akun.buka(akun.masuk ? 'akun' : 'daftar')}>{akun.masuk ? 'Kelola akun' : 'Buat akun'}</button>
          </div>
        ) : null}
        <KartuLuring />
        <div className="card">
          <h2 className="h3">Pengaturan</h2>
          <label htmlFor="setMode" className="switch"><span>Jalur belajar</span>
            <select id="setMode" className="field" style={{ width: 'auto', minHeight: 44 }} value={S.profil.mode}
              onChange={(e) => ubah((S2) => { if (S2.profil) S2.profil.mode = e.target.value as Mode; cekLencana(S2); })}>
              {PILIH_JALUR.map(([v]) => <option key={v} value={v}>{namaJalur(v)}</option>)}
            </select>
          </label>
          <p className="small muted">{PILIH_JALUR.find(([v]) => v === S.profil!.mode)?.[1]}. Kemajuan tidak hilang saat jalur diganti.</p>
          <label className="switch" htmlFor="setBaca"><span>Bacakan soal otomatis</span>
            <input type="checkbox" id="setBaca" checked={S.set.bacakan} onChange={(e) => ubah((S2) => { S2.set.bacakan = e.target.checked; })} /></label>
          <label className="switch" htmlFor="setUji"><span>Mode uji coba: buka semua level dan misi</span>
            <input type="checkbox" id="setUji" checked={S.set.ujiBuka} onChange={(e) => ubah((S2) => { S2.set.ujiBuka = e.target.checked; })} /></label>
          {hapus ? (
            <div className="row" style={{ marginTop: 10 }}>
              <span style={{ fontWeight: 800, color: 'var(--salah)' }}>Hapus semua kemajuan {S.profil.nama || 'pemain ini'}? Ini tidak bisa dibatalkan.</span>
              <button className="btn alt" onClick={() => setHapus(false)}>Batal</button>
              <button className="btn" onClick={hapusPemain}>Ya, hapus</button>
            </div>
          ) : <button className="link" style={{ paddingLeft: 0 }} onClick={() => setHapus(true)}>Hapus kemajuan {S.profil.nama || 'pemain ini'}</button>}
          <p className="small muted" style={{ marginTop: 6 }}>{akun?.masuk && S.anakId ? 'Kemajuan ini juga tersimpan di akun, jadi akan dimuat lagi walaupun dihapus di sini. Untuk menghapusnya, buka Kelola akun.' : 'Kemajuan tersimpan di browser perangkat ini saja. Pemain lain tidak ikut terhapus.'}</p>
        </div>
        <button className="btn wide" onClick={() => go('pulau', { pulau: pos.pulau })}>Kembali ke {pulauIni.nama}</button>
      </div>
      <Kaki />
    </>
  );
}

