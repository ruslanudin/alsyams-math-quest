'use client';
import { useState } from 'react';
import * as G from '@/lib/gfx.ts';
import { ukuranPetaHarta } from '@/lib/gfx4.ts';
import * as P from '@/lib/pulau4.ts';
import { fmtN, type Titik } from '@/lib/pulau2.ts';
import { cekLencana, today, type KaryaHarta } from '@/lib/store.ts';
import { kembangApi, percik } from '@/lib/perayaan.ts';
import { posterMisi } from '@/lib/seni.ts';
import { Kaki, Kembali, Mentor, Svg, TopBar, useGame } from '../ui.tsx';
import { TINGKAT } from './Level.tsx';

type Tahap = 'intro' | 'cari' | 'hitung' | 'hasil';

/** Misi Peta Harta Karun (Pulau 4): menemukan titik harta di bidang Kartesius, lalu menghitung arah, jarak sebenarnya dengan skala, dan waktu tempuh. */
export function Harta() {
  const { S, ubah, go, toast, bacakan } = useGame();
  const [tahap, setTahap] = useState<Tahap>('intro');
  const [H, setH] = useState<P.Harta | null>(null);
  const [ketuk, setKetuk] = useState<Titik | null>(null);
  const [langkah, setLangkah] = useState<P.LangkahHarta[]>([]);
  const [li, setLi] = useState(0);
  const [ketik, setKetik] = useState('');
  const [tier, setTier] = useState(0);
  const [pesan, setPesan] = useState('');
  const [karya, setKarya] = useState<KaryaHarta | null>(null);
  const katakan = (t: string) => { setPesan(t); bacakan(t); };

  const mulai = () => {
    const h = P.hartaBaru();
    setH(h); setKetuk(null); setTahap('cari');
    katakan('Pesan di botol berbunyi: harta terkubur di titik ' + P.koordL(h.harta[0], h.harta[1]) + '. Ketuk titik itu di peta.');
  };
  const pilihTitik = (x: number, y: number) => {
    if (!H) return;
    setKetuk([x, y]);
    const c = P.cekHarta(H, x, y);
    if (!c.ok) { setPesan(c.pesan); return; }
    const L = P.langkahHarta(H);
    setLangkah(L); setLi(0); setKetik(''); setTier(0); setTahap('hitung');
    toast(c.pesan);
    katakan(L[0].tanya);
  };
  const L = langkah[li];
  const lanjut = (benar: string) => {
    if (li + 1 < langkah.length) { setLi(li + 1); setKetik(''); setTier(0); percik(); toast('Betul! ' + benar + '.'); katakan(langkah[li + 1].tanya); return; }
    selesai();
  };
  const cekAngka = () => {
    if (!L || ketik === '') return;
    const v = Number(ketik);
    if (v === L.jawab) return lanjut(fmtN(v) + ' ' + L.satuan);
    const m = L.salah.find((x) => x.v === v);
    setPesan((m?.why ?? 'Belum tepat. Coba hitung sekali lagi.') + (tier < 5 ? ' Mau petunjuk?' : ''));
    setKetik('');
  };
  const cekArah = (a: string) => {
    if (!L) return;
    if (a === L.jawab) return lanjut('Ke ' + a.toLowerCase());
    const m = L.salah.find((x) => x.v === a);
    setPesan((m?.why ?? 'Belum tepat.') + (tier < 5 ? ' Mau petunjuk?' : ''));
  };
  const petunjuk = () => { if (!L || tier >= 5) return; const t = tier + 1; setTier(t); katakan(L.hints[t - 1]); };
  const selesai = () => {
    if (!H) return;
    const rute = P.ruteHarta(H), total = rute.reduce((s, r) => s + r.meter, 0);
    const k: KaryaHarta = { tanggal: today(), maks: H.maks, tempat: H.tempat, harta: H.harta, skala: H.S, rute, total, laju: H.laju, waktu: total / H.laju };
    const pertama = !S.misi4?.selesai;
    let lenc: string[] = [];
    ubah((S2) => {
      S2.misi4 = { selesai: true };
      S2.galeri4 = [k, ...(S2.galeri4 ?? [])].slice(0, 10);
      if (pertama) S2.xp += 50;
      lenc = cekLencana(S2);
    });
    setKarya(k); setTahap('hasil');
    kembangApi(); toast(pertama ? 'Harta ditemukan! +50 XP' + (lenc.includes('harta') ? ' dan lencana Pemburu Harta' : '') : 'Harta ditemukan lagi! Petanya tersimpan di galeri.');
  };

  const kembali = <Kembali ke={() => go('pulau', { pulau: 4 })} judul="Misi Peta Harta Karun" kanan={tahap === 'hitung' ? <span className="muted" style={{ marginLeft: 'auto' }}>Langkah {li + 1} dari {langkah.length}</span> : undefined} />;

  if (tahap === 'intro') return (
    <>
      <TopBar />
      <div className="wrap">{kembali}
        <div className="card center" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="babak m4"><Svg html={posterMisi(3)} /></div>
          <h2>Cari harta karun!</h2>
          <p>Kamu menemukan botol berisi pesan dan peta pulau bergaris koordinat. Temukan titik harta di peta, lalu buat rencana perjalanan: arah setiap bagian rute, jarak sebenarnya menurut skala peta, dan lama berjalan kaki.</p>
          <p className="muted small">Hasil akhirnya: peta berskala dengan rute, arah, dan jarak sebenarnya. Di peta, 1 petak = 1 cm.</p>
          <button className="btn wide" onClick={mulai} autoFocus>Buka peta</button>
        </div>
      </div>
      <Kaki />
    </>
  );
  if (tahap === 'hasil' && karya) return (
    <>
      <TopBar />
      <div className="wrap">{kembali}
        <HasilHarta k={karya} />
        <div className="row">
          <SalinHarta k={karya} />
          <button className="btn" onClick={() => go('pulau', { pulau: 4 })} autoFocus>Kembali ke peta</button>
        </div>
      </div>
      <Kaki />
    </>
  );
  if (!H) return null;
  const [D, K, B] = H.tempat.map((t) => [t.x, t.y] as Titik);
  if (tahap === 'cari') {
    const rentang = Array.from({ length: 2 * H.maks + 1 }, (_, i) => i - H.maks);
    const nama = new Map(H.tempat.map((t) => [t.x + ',' + t.y, t.n])), uk = ukuranPetaHarta(H.maks, true);
    return (
      <>
        <TopBar />
        <div className="wrap">{kembali}
          <div className="card">
            <h3>Harta ada di titik {P.koordL(H.harta[0], H.harta[1])}</h3>
            <p className="small muted">Ketuk titik potong garis di peta. Mulai dari titik asal (0, 0) di tengah.</p>
          </div>
          <div className="card vis">
            <div className="petaketuk" role="group" aria-label="Peta: ketuk titik potong garis">
              <Svg html={G.visual({ type: 'petaHarta', maks: H.maks, tempat: H.tempat, harta: null, skala: P.skalaL(H.S) })} style={{ display: 'block' }} />
              {[...rentang].reverse().flatMap((y) => rentang.map((x) => {
                const k = x + ',' + y, n = nama.get(k), pilih = !!ketuk && ketuk[0] === x && ketuk[1] === y;
                return <button key={k} className={pilih ? 'on' : ''} style={{ left: (uk.X(x) / uk.W) * 100 + '%', top: (uk.Y(y) / uk.H) * 100 + '%' }}
                  onClick={() => pilihTitik(x, y)} aria-label={'Titik ' + P.koordL(x, y) + (n ? ', ' + n : '')} aria-pressed={pilih} />;
              }))}
            </div>
          </div>
        </div>
        <Mentor pesan={pesan} />
      </>
    );
  }
  if (!L) return null;
  const sudah = langkah.slice(0, li);
  const rute: Titik[] = [D, K, B, H.harta];
  return (
    <>
      <TopBar />
      <div className="wrap">{kembali}
        <div className="card">
          <p style={{ fontSize: 19, fontWeight: 800, lineHeight: 1.3 }}>{L.tanya}</p>
          {sudah.length ? <p className="small muted" style={{ marginTop: 8 }}>Sudah dihitung: {sudah.map((x) => (typeof x.jawab === 'number' ? fmtN(x.jawab) + ' ' + x.satuan : x.jawab)).join(' · ')}</p> : null}
        </div>
        <div className="card vis"><Svg html={G.visual({ type: 'petaHarta', maks: H.maks, tempat: H.tempat, harta: H.harta, rute, skala: P.skalaL(H.S) })} /></div>
        {L.pilihan ? (
          <div className="opts" style={{ gridTemplateColumns: 'repeat(2,minmax(0,1fr))' }}>
            {L.pilihan.map((a) => <button key={a} className="opt" onClick={() => cekArah(a)}><b>{a}</b></button>)}
          </div>
        ) : (
          <>
            <div className="disp" aria-live="polite">{ketik ? fmtN(Number(ketik)) : <span className="muted">?</span>}</div>
            <div className="pad">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => <button key={d} onClick={() => setKetik(ketik.length < 7 ? (ketik === '0' ? String(d) : ketik + d) : ketik)}>{d}</button>)}
              <button onClick={() => setKetik(ketik.slice(0, -1))} aria-label="Hapus">⌫</button>
              <button onClick={() => setKetik(ketik.length < 7 && ketik !== '0' && ketik !== '' ? ketik + '0' : ketik === '' ? '0' : ketik)}>0</button>
              <button className="ok" onClick={cekAngka}>Cek</button>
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

export function HasilHarta({ k }: { k: KaryaHarta }) {
  const [D, K, B] = k.tempat.map((t) => [t.x, t.y] as Titik);
  return (
    <>
      <div className="card vis"><Svg html={G.visual({ type: 'petaHarta', maks: k.maks, tempat: k.tempat, harta: k.harta, rute: [D, K, B, k.harta], skala: P.skalaL(k.skala) })} /></div>
      <div className="struk">
        <div style={{ textAlign: 'center', fontWeight: 700 }}>RENCANA BERBURU HARTA<br />skala {P.skalaL(k.skala)} · harta di {P.koordL(k.harta[0], k.harta[1])}</div><hr />
        <table className="daftar" style={{ fontFamily: 'inherit', fontSize: 14 }}>
          <thead><tr><th>Rute</th><th>Arah</th><th>Jarak</th></tr></thead>
          <tbody>{k.rute.map((r) => <tr key={r.ke}><td>{r.dari} ke {r.ke}<br /><span style={{ fontSize: 12 }}>{r.petak} petak di peta</span></td><td>{r.arah}</td><td>{fmtN(r.meter)} m</td></tr>)}</tbody>
        </table>
        <hr /><div className="t"><b>Jarak seluruhnya</b><b>{fmtN(k.total)} m</b></div>
        <div className="t"><span>Laju berjalan</span><span>{k.laju} m per menit</span></div>
        <div className="t"><span>Lama perjalanan</span><span>{k.waktu} menit</span></div>
      </div>
      <p className="small muted">Garis merah putus-putus adalah rute dari Dermaga ke harta. Tanda silang merah adalah letak harta.</p>
    </>
  );
}

const teksHarta = (k: KaryaHarta) => 'RENCANA BERBURU HARTA\nSkala ' + P.skalaL(k.skala) + ' (1 petak = 1 cm), harta di ' + P.koordL(k.harta[0], k.harta[1]) + '\n' +
  k.rute.map((r) => r.dari + ' ke ' + r.ke + ': ' + r.arah.toLowerCase() + ' ' + r.petak + ' petak = ' + fmtN(r.meter) + ' m').join('\n') + '\nJarak seluruhnya ' + fmtN(k.total) + ' m, laju ' + k.laju + ' m per menit, lama ' + k.waktu + ' menit';

export function SalinHarta({ k }: { k: KaryaHarta }) {
  const { toast } = useGame();
  const salin = () => {
    try { navigator.clipboard.writeText(teksHarta(k)).then(() => toast('Rencana perjalanan tersalin. Tempel di catatan atau pesan.'), () => toast('Tidak bisa menyalin di sini.')); }
    catch { toast('Tidak bisa menyalin di sini.'); }
  };
  return (
    <>
      <button className="btn alt" onClick={salin}><Svg html={G.icon('copy')} /> Salin rencana</button>
      <button className="btn alt" onClick={() => window.print()}>Cetak</button>
    </>
  );
}
