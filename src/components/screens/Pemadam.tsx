'use client';
import { useState } from 'react';
import * as G from '@/lib/gfx.ts';
import * as P from '@/lib/pulau6.ts';
import { fmtN } from '@/lib/pulau2.ts';
import { cekLencana, today, type KaryaPemadam } from '@/lib/store.ts';
import { kembangApi, percik } from '@/lib/perayaan.ts';
import { posterMisi } from '@/lib/seni.ts';
import { namaTempat } from '@/lib/tempat.ts';
import { Kaki, Kembali, Mentor, Svg, TopBar, useGame } from '../ui.tsx';
import { TINGKAT } from './Level.tsx';

type Tahap = 'intro' | 'hitung' | 'hasil';

/** Sketsa gedung dan truk. `undefined`: tangganya belum digambar; `null`: digambar dengan panjang "?". */
const sketsa = (d: P.PemadamData, LA?: number | null, LB?: number | null) => ({ type: 'pemadam6' as const, d: d.d, bak: d.bak, hA: d.hA, hB: d.hB, LA, LB });
/** Gambar untuk satu langkah: sketsa tumbuh sesuai yang sudah dihitung, truk kedua dan tangki punya gambar sendiri. */
function gambarLangkah(d: P.PemadamData, id: string) {
  if (id === 'vA') return sketsa(d);
  if (id === 'LA') return sketsa(d, null);
  if (id === 'LB') return sketsa(d, d.LA, null);
  if (id === 'capai') return { type: 'tangga6' as const, d: d.d2, t: d.capai - d.bak, ld: d.d2 + ' m', lt: '?', ll: d.L2 + ' m' };
  if (id === 'volume' || id === 'tahan') return { type: 'tabung' as const, r: null, d: 14, t: d.p, satuan: 'dm' };
  return sketsa(d, d.LA, d.LB);
}
const tulis = (l: P.LangkahPemadam) => (typeof l.jawab === 'number' ? fmtN(l.jawab) + ' ' + l.satuan : l.jawab);

/** Misi Tangga Pemadam (Pulau 6): jarak ke jendela, tangga yang cukup, tinggi yang dicapai, isi tangki, dan laporan regu. */
export function Pemadam() {
  const { S, ubah, go, toast, bacakan } = useGame();
  const [tahap, setTahap] = useState<Tahap>('intro');
  const [D, setD] = useState<P.PemadamData | null>(null);
  const [langkah, setLangkah] = useState<P.LangkahPemadam[]>([]);
  const [li, setLi] = useState(0);
  const [ketik, setKetik] = useState('');
  const [tier, setTier] = useState(0);
  const [pesan, setPesan] = useState('');
  const [karya, setKarya] = useState<KaryaPemadam | null>(null);
  const katakan = (t: string) => { setPesan(t); bacakan(t); };

  const mulai = () => {
    const d = P.pemadamBaru(), L = P.langkahPemadam(d);
    setD(d); setLangkah(L); setLi(0); setKetik(''); setTier(0); setTahap('hitung');
    katakan(L[0].tanya);
  };
  const L = langkah[li];
  const lanjut = () => {
    if (li + 1 < langkah.length) { setLi(li + 1); setKetik(''); setTier(0); percik(); toast('Betul! ' + tulis(L) + '.'); katakan(langkah[li + 1].tanya); return; }
    selesai();
  };
  const periksa = (a: number | string) => {
    if (!L) return;
    if (a === L.jawab) return lanjut();
    const m = L.salah.find((x) => x.v === a);
    setPesan((m?.why ?? 'Belum tepat. Coba hitung sekali lagi.') + (tier < 5 ? ' Mau petunjuk?' : ''));
    setKetik('');
  };
  const petunjuk = () => { if (!L || tier >= 5) return; const t = tier + 1; setTier(t); katakan(L.hints[t - 1]); };
  const selesai = () => {
    if (!D) return;
    const k: KaryaPemadam = { ...D, tanggal: today(), laporan: P.laporanPemadam(D) };
    const pertama = !S.misi6?.selesai;
    let lenc: string[] = [];
    ubah((S2) => {
      S2.misi6 = { selesai: true };
      S2.galeri6 = [k, ...(S2.galeri6 ?? [])].slice(0, 10);
      if (pertama) S2.xp += 50;
      lenc = cekLencana(S2);
    });
    setKarya(k); setTahap('hasil');
    kembangApi(); toast(pertama ? 'Laporan regu selesai! +50 XP' + (lenc.includes('pemadam') ? ' dan lencana Komandan Regu' : '') : 'Laporan baru tersimpan di galeri.');
  };

  const kembali = <Kembali ke={() => go('pulau', { pulau: 6 })} judul="Misi Tangga Pemadam" kanan={tahap === 'hitung' ? <span className="muted" style={{ marginLeft: 'auto' }}>Langkah {li + 1} dari {langkah.length}</span> : undefined} />;

  if (tahap === 'intro') return (
    <>
      <TopBar />
      <div className="wrap">{kembali}
        <div className="card center" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="babak m6"><Svg html={posterMisi(5)} /></div>
          <h2>Pimpin regu pemadam di {namaTempat(6, S.profil?.mode)}!</h2>
          <p>Ada api di sebuah gedung, dan orang di jendela A dan B menunggu dijemput. Hitung jarak dari truk ke setiap jendela, pilih tangga yang cukup panjang, lalu periksa apakah air di tangki cukup sampai semua orang turun.</p>
          <p className="muted small">Hasil akhirnya: sketsa posisi truk dan tangga, serta laporan regu satu paragraf. Angka di misi ini hanya untuk latihan matematika. Kalau ada kebakaran sungguhan, menjauhlah dan panggil petugas.</p>
          <button className="btn wide" onClick={mulai} autoFocus>Mulai</button>
        </div>
      </div>
      <Kaki />
    </>
  );
  if (tahap === 'hasil' && karya) return (
    <>
      <TopBar />
      <div className="wrap">{kembali}
        <HasilPemadam k={karya} />
        <div className="row">
          <SalinPemadam k={karya} />
          <button className="btn" onClick={() => go('pulau', { pulau: 6 })} autoFocus>Kembali ke peta</button>
        </div>
      </div>
      <Kaki />
    </>
  );
  if (!D || !L) return null;
  const sudah = langkah.slice(0, li);
  return (
    <>
      <TopBar />
      <div className="wrap">{kembali}
        <div className="card">
          <p style={{ fontSize: 19, fontWeight: 800, lineHeight: 1.3 }}>{L.tanya}</p>
          {sudah.length ? <p className="small muted" style={{ marginTop: 8 }}>Sudah dihitung: {sudah.map(tulis).join(' · ')}</p> : null}
        </div>
        <div className="card vis"><Svg html={G.visual(gambarLangkah(D, L.id))} /></div>
        {L.pilihan ? (
          <div className="opts" style={{ gridTemplateColumns: 'repeat(2,minmax(0,1fr))' }}>
            {L.pilihan.map((a) => <button key={a} className="opt" onClick={() => periksa(a)}><b>{a}</b></button>)}
          </div>
        ) : (
          <>
            <div className="disp" aria-live="polite">{ketik ? fmtN(Number(ketik)) + ' ' + L.satuan : <span className="muted">?</span>}</div>
            <div className="pad">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => <button key={d} onClick={() => setKetik(ketik.length < 7 ? (ketik === '0' ? String(d) : ketik + d) : ketik)}>{d}</button>)}
              <button onClick={() => setKetik(ketik.slice(0, -1))} aria-label="Hapus">⌫</button>
              <button onClick={() => setKetik(ketik.length < 7 && ketik !== '0' ? ketik + '0' : ketik)}>0</button>
              <button className="ok" onClick={() => { if (ketik !== '') periksa(Number(ketik)); }}>Cek</button>
            </div>
          </>
        )}
      </div>
      <Mentor pesan={pesan} label={tier ? TINGKAT[tier - 1] : undefined}>
        {tier < 5 ? <button className="btn alt" onClick={petunjuk}>Petunjuk {tier + 1} dari 5</button> : <button className="btn alt" disabled>Petunjuk habis</button>}
      </Mentor>
    </>
  );
}

export function HasilPemadam({ k }: { k: KaryaPemadam }) {
  const { S } = useGame();
  const cukup = P.cukupAir(k), turun = k.orang * k.per;
  return (
    <>
      <div className="card vis"><Svg html={G.visual(sketsa(k, k.LA, k.LB))} /></div>
      <div className="struk">
        <div style={{ textAlign: 'center', fontWeight: 700 }}>LAPORAN REGU PEMADAM<br />{namaTempat(6, S.profil?.mode)}</div><hr />
        <table className="daftar" style={{ fontFamily: 'inherit', fontSize: 14 }}>
          <thead><tr><th>Jendela</th><th>Tinggi</th><th>Jarak</th></tr></thead>
          <tbody>
            <tr><td>A</td><td>{k.hA} m</td><td>{k.LA} m</td></tr>
            <tr><td>B</td><td>{k.hB} m</td><td>{k.LB} m</td></tr>
          </tbody>
        </table>
        <hr />
        <div className="t"><span>Tangga yang dipakai</span><span>{k.tangga} m</span></div>
        <div className="t"><span>Truk kedua mencapai</span><span>{k.capai} m</span></div>
        <div className="t"><span>Isi tangki</span><span>{fmtN(k.volume)} liter</span></div>
        <div className="t"><span>Air bertahan</span><span>{k.tahan} menit</span></div>
        <div className="t"><span>{k.orang} orang turun</span><span>{turun} menit</span></div>
        <hr /><div className="t"><b>Air satu tangki</b><b>{cukup ? 'cukup' : 'tidak cukup'}</b></div>
      </div>
      <div className="card"><h3>Laporan regu</h3><p style={{ marginTop: 6 }}>{k.laporan}</p></div>
    </>
  );
}

const teksPemadam = (k: KaryaPemadam, kota: string) => 'LAPORAN REGU PEMADAM, ' + kota.toUpperCase() + '\nJendela A: tinggi ' + k.hA + ' m, jarak ' + k.LA + ' m\nJendela B: tinggi ' + k.hB + ' m, jarak ' + k.LB + ' m\nTangga: ' + k.tangga + ' m. Truk kedua mencapai ' + k.capai + ' m\n' +
  'Isi tangki ' + fmtN(k.volume) + ' liter, bertahan ' + k.tahan + ' menit. Evakuasi ' + k.orang * k.per + ' menit\n\n' + k.laporan;

export function SalinPemadam({ k }: { k: KaryaPemadam }) {
  const { S, toast } = useGame();
  const salin = () => {
    try { navigator.clipboard.writeText(teksPemadam(k, namaTempat(6, S.profil?.mode))).then(() => toast('Laporan regu tersalin. Tempel di catatan atau pesan.'), () => toast('Tidak bisa menyalin di sini.')); }
    catch { toast('Tidak bisa menyalin di sini.'); }
  };
  return (
    <>
      <button className="btn alt" onClick={salin}><Svg html={G.icon('copy')} /> Salin laporan</button>
      <button className="btn alt" onClick={() => window.print()}>Cetak</button>
    </>
  );
}
