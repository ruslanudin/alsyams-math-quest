'use client';
import { useState, type ReactNode } from 'react';
import * as G from '@/lib/gfx.ts';
import * as E from '@/lib/engine.ts';
import { HARI, TARGET_DETIK, parseDay, today, pulauDi } from '@/lib/store.ts';
import { buatRapor, daftarMinggu, mingguAwal, rentang, ringkas, teksRapor } from '@/lib/rapor.ts';
import { Kaki, Kembali, Svg, TopBar, useGame } from '../ui.tsx';
import { LogoAlsyams } from '../Logo.tsx';

/** Kartu di laporan orang tua. */
export function KartuRapor() {
  const { S, go } = useGame();
  const m = mingguAwal(S), r = buatRapor(S, m);
  return (
    <div className="card kartu-rapor">
      <div>
        <h2 className="h3">Rapor mingguan</h2>
        <p className="small muted">{rentang(r.mulai)}</p>
        <p>{ringkas(S.profil?.nama || 'Anak', r)}</p>
      </div>
      <button className="btn" onClick={() => go('rapor', { minggu: m })}>Buka rapor</button>
    </div>
  );
}

const Bagian = ({ judul, children, kelas = '' }: { judul: string; children: ReactNode; kelas?: string }) => <section className={'butir ' + kelas}><h2>{judul}</h2>{children}</section>;

export function Rapor() {
  const { S, go, data, toast } = useGame();
  const [minggu, setMinggu] = useState(() => String(data.minggu ?? mingguAwal(S)));
  if (!S.profil) return null;
  const nama = S.profil.nama || 'Anak', daftar = daftarMinggu(S), i = Math.max(0, daftar.indexOf(minggu)), r = buatRapor(S, daftar[i]);
  const mx = Math.max(TARGET_DETIK, ...r.hari.map((d) => S.waktu[d] || 0)), kini = today();
  const salin = () => {
    try { navigator.clipboard.writeText(teksRapor(nama, r)).then(() => toast('Ringkasan tersalin. Tempel di catatan atau pesan.'), () => toast('Tidak bisa menyalin di sini.')); }
    catch { toast('Tidak bisa menyalin di sini.'); }
  };
  return (
    <>
      <TopBar />
      <div className="wrap">
        <Kembali ke={() => go('ortu')} judul="Rapor mingguan" />
        <div className="pekan" role="group" aria-label="Pilih minggu">
          <button className="ibtn" disabled={i >= daftar.length - 1} onClick={() => setMinggu(daftar[i + 1])} aria-label="Minggu sebelumnya"><Svg html={G.icon('back')} /></button>
          <span aria-live="polite">{i === 0 ? 'Minggu ini' : rentang(r.mulai)}</span>
          <button className="ibtn balik" disabled={i === 0} onClick={() => setMinggu(daftar[i - 1])} aria-label="Minggu sesudahnya"><Svg html={G.icon('back')} /></button>
        </div>
        <article className="lembar">
          <header>
            <div><LogoAlsyams lebar={150} className="kop" /><h1>{nama}</h1><p>Kelas {S.profil.kelas}, {rentang(r.mulai)}</p></div>
          </header>
          <p className="ringkas">{ringkas(nama, r)}</p>
          {r.kosong ? null : (
            <div className="hariku" role="img" aria-label={'Menit belajar per hari: ' + r.hari.map((d) => HARI[parseDay(d).getDay()] + ' ' + Math.round((S.waktu[d] || 0) / 60)).join(', ')}>
              {r.hari.map((d) => { const v = S.waktu[d] || 0; return <div key={d}><b>{d > kini ? '' : Math.round(v / 60)}</b><i style={{ height: Math.max(3, Math.round((v / mx) * 64)) }} className={v >= TARGET_DETIK ? 'cukup' : ''} /><span>{HARI[parseDay(d).getDay()]}</span></div>; })}
            </div>
          )}
          {r.kosong ? null : <p className="kecilket">Angka di atas batang adalah menit belajar.{r.menitLalu ? ' Minggu sebelumnya ' + r.menitLalu + ' menit.' : ''}{r.cakupan ? ' Materi minggu ini: ' + r.cakupan + '.' : ''}</p>}
          {r.tanpaCatatan ? <p className="kecilket">Catatan per soal belum ada untuk minggu ini. Rapor mulai mencatatnya sejak fitur ini dipasang.</p> : null}

          <section className="sepuluh">
            <h2>10 menit di rumah: {r.kegiatan.judul}</h2>
            <p className="kecilket">{r.kegiatan.alasan}</p>
            <ol>
              <li><b>2 menit</b><span>Tanyakan level mana yang paling seru minggu ini, dan biarkan {S.profil.nama || 'anak'} bercerita.</span></li>
              <li><b>6 menit</b><span>{r.kegiatan.inti}</span></li>
              <li><b>2 menit</b><span>Tukar peran. Minta {S.profil.nama || 'anak'} menjelaskan caranya kepada Anda.</span></li>
            </ol>
            <p>Yang bisa Anda katakan: “{r.kegiatan.kata}”</p>
          </section>

          {r.soal ? (
            <div className="duakolom">
              <Bagian judul="Yang kuat">
                {r.kuat.length ? <ul>{r.kuat.map((k) => <li key={k.id}><b>{E.NODE[k.id].title}</b> {k.benar} dari {k.soal} benar di percobaan pertama</li>)}</ul> : <p>Belum cukup soal untuk menyebut kekuatan tertentu. Butuh minimal 5 soal di satu level.</p>}
              </Bagian>
              <Bagian judul="Kesalahan yang berulang">
                {r.ulang.length ? <ul>{r.ulang.map((u) => <li key={u.pola.id}><b>{u.pola.nama}</b> Sering {u.pola.ortu}, {u.kali} kali minggu ini</li>)}</ul> : <p>Tidak ada kesalahan yang sama sampai 3 kali minggu ini.</p>}
                {r.ditangkap.length ? <p>Sudah diatasi lewat latihan: {r.ditangkap.map((p) => p.nama).join(', ')}.</p> : null}
              </Bagian>
              {r.temani.length ? <Bagian judul="Masih dipelajari"><ul>{r.temani.map((k) => <li key={k.id}><b>{E.NODE[k.id].title}</b> {k.benar} dari {k.soal} benar di percobaan pertama</li>)}</ul></Bagian> : null}
              <Bagian judul="Baru dicapai">
                {r.baru.length || r.misi.length || r.gerbang.length || r.simulasi.length ? <ul>
                  {r.baru.slice(0, 5).map((id) => <li key={id}><b>{E.NODE[id].title}</b></li>)}
                  {r.baru.length > 5 ? <li>dan {r.baru.length - 5} level lain</li> : null}
                  {r.misi.map((m) => <li key={m}><b>{m}</b> misi selesai</li>)}
                  {r.gerbang.map((g) => <li key={g.no}><b>Gerbang ke {pulauDi(S, g.no).nama}</b> {g.lulus ? 'lulus' : 'dicoba'}, skor {g.skor} dari {E.GERBANG_SOAL}</li>)}
                  {r.simulasi.map((x, k) => <li key={k}><b>Simulasi TKA {x.jenjang}</b> {x.penuh} dari {x.dari} soal benar</li>)}
                </ul> : <p>Belum ada level baru minggu ini. Mengulang level lama juga latihan yang baik.</p>}
              </Bagian>
            </div>
          ) : null}
          <p>Berikutnya di peta: <b>{r.berikut}</b>.</p>
          <div className="catatanku"><h2>Catatan orang tua</h2><i /><i /><i /></div>
          <footer>Rapor ini dihitung di perangkat ini dari jawaban pertama di setiap soal. Isinya catatan latihan, bukan nilai atau penilaian resmi.</footer>
        </article>
        <div className="row aksirapor">
          <button className="btn" onClick={() => window.print()}>Cetak atau simpan PDF</button>
          <button className="btn alt" onClick={salin}><Svg html={G.icon('copy')} /> Salin ringkasan</button>
        </div>
        <p className="small muted">Rapor tidak dikirim ke mana pun. Catatannya tersimpan paling lama 10 minggu di browser ini. Buka lagi setiap akhir pekan untuk membaca minggu yang baru.</p>
      </div>
      <Kaki />
    </>
  );
}
