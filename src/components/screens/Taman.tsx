'use client';
import { useState } from 'react';
import * as G from '@/lib/gfx.ts';
import * as P from '@/lib/pulau3.ts';
import { fmtN } from '@/lib/pulau2.ts';
import { cekLencana, today, type KaryaTaman } from '@/lib/store.ts';
import { kembangApi, percik } from '@/lib/perayaan.ts';
import { posterMisi } from '@/lib/seni.ts';
import { Kaki, Kembali, Mentor, Svg, TopBar, useGame } from '../ui.tsx';
import { TINGKAT } from './Level.tsx';

type Tahap = 'intro' | 'rancang' | 'hitung' | 'hasil';
const UANG = new Set(['biayaPagar', 'biayaRumput', 'biayaBibit', 'total', 'sisa']);

/** Misi Taman Sekolah (Pulau 3): merancang petak bunga di denah berpetak, lalu menghitung keliling pagar, luas rumput, bibit, dan biaya. */
export function Taman() {
  const { S, ubah, go, toast, bacakan } = useGame();
  const [tahap, setTahap] = useState<Tahap>('intro');
  const [T, setT] = useState<P.Taman | null>(null);
  const [bunga, setBunga] = useState<P.Sel[]>([]);
  const [langkah, setLangkah] = useState<P.LangkahTaman[]>([]);
  const [li, setLi] = useState(0);
  const [ketik, setKetik] = useState('');
  const [tier, setTier] = useState(0);
  const [pesan, setPesan] = useState('');
  const [karya, setKarya] = useState<KaryaTaman | null>(null);
  const katakan = (t: string) => { setPesan(t); bacakan(t); };

  const mulai = () => {
    const t = P.tamanBaru();
    setT(t); setBunga([]); setTahap('rancang');
    katakan('Ini denah lahan taman, 1 petak = 1 meter. Ketuk petak-petak untuk membuat petak bunga berbentuk persegi panjang seluas ' + t.bungaLuas + ' m².');
  };
  const ketuk = (x: number, y: number) => {
    const ada = bunga.some((c) => c[0] === x && c[1] === y);
    setBunga(ada ? bunga.filter((c) => !(c[0] === x && c[1] === y)) : [...bunga, [x, y]]);
  };
  const cekRancang = () => {
    if (!T) return;
    const h = P.cekBunga(T, bunga);
    if (!h.ok) { setPesan(h.pesan); return; }
    const L = P.langkahTaman(T);
    setLangkah(L); setLi(0); setKetik(''); setTier(0); setTahap('hitung');
    toast(h.pesan);
    katakan(L[0].tanya);
  };
  const L = langkah[li];
  const cek = () => {
    if (!T || !L || ketik === '') return;
    const v = Number(ketik);
    if (v === L.jawab) {
      if (li + 1 < langkah.length) { setLi(li + 1); setKetik(''); setTier(0); percik(); toast('Betul! ' + fmtN(v) + ' ' + L.satuan + '.'); katakan(langkah[li + 1].tanya); return; }
      return selesai();
    }
    const m = L.salah.find((x) => x.v === v);
    setPesan((m?.why ?? 'Belum tepat. Coba hitung sekali lagi.') + (tier < 5 ? ' Mau petunjuk?' : ''));
    setKetik('');
  };
  const petunjuk = () => { if (!L || tier >= 5) return; const t = tier + 1; setTier(t); katakan(L.hints[t - 1]); };
  const selesai = () => {
    if (!T) return;
    const rincian = P.rincianTaman(T), total = rincian.reduce((s, r) => s + r.total, 0);
    const k: KaryaTaman = { tanggal: today(), W: T.W, H: T.H, w: T.w, h: T.h, sel: T.sel, bunga, keliling: 2 * (T.W + T.H), luas: T.sel.length, rincian, total, dana: T.dana, sisa: T.dana - total };
    const pertama = !S.misi3?.selesai;
    let lenc: string[] = [];
    ubah((S2) => {
      S2.misi3 = { selesai: true };
      S2.galeri3 = [k, ...(S2.galeri3 ?? [])].slice(0, 10);
      if (pertama) S2.xp += 50;
      lenc = cekLencana(S2);
    });
    setKarya(k); setTahap('hasil');
    kembangApi(); toast(pertama ? 'Misi selesai! +50 XP' + (lenc.includes('taman') ? ' dan lencana Arsitek Taman' : '') : 'Misi selesai lagi! Denahnya tersimpan di galeri.');
  };

  const kembali = <Kembali ke={() => go('pulau', { pulau: 3 })} judul="Misi Taman Sekolah" kanan={tahap === 'hitung' ? <span className="muted" style={{ marginLeft: 'auto' }}>Langkah {li + 1} dari {langkah.length}</span> : undefined} />;

  if (tahap === 'intro') return (
    <>
      <TopBar />
      <div className="wrap">{kembali}
        <div className="card center" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="babak m3"><Svg html={posterMisi(2)} /></div>
          <h2>Rancang taman sekolah!</h2>
          <p>Sekolah punya lahan kosong berbentuk L. Kamu jadi arsiteknya: buat petak bunga di denah berpetak, lalu hitung panjang pagar, luas rumput, banyak bibit, dan biayanya dengan dana dari sekolah.</p>
          <p className="muted small">Hasil akhirnya: denah taman dan rincian biaya. Di denah, 1 petak = 1 meter.</p>
          <button className="btn wide" onClick={mulai} autoFocus>Mulai merancang</button>
        </div>
      </div>
      <Kaki />
    </>
  );
  if (tahap === 'hasil' && karya) return (
    <>
      <TopBar />
      <div className="wrap">{kembali}
        <HasilTaman k={karya} />
        <div className="row">
          <SalinTaman k={karya} />
          <button className="btn" onClick={() => go('pulau', { pulau: 3 })} autoFocus>Kembali ke peta</button>
        </div>
      </div>
      <Kaki />
    </>
  );
  if (!T) return null;
  const denah = <div className="card vis"><Svg html={G.visual({ type: 'taman', w: T.W, h: T.H, taman: T.sel, bunga, ukuran: true })} /></div>;
  if (tahap === 'rancang') {
    const isi = new Set(T.sel.map((c) => c.join(','))), pilih = new Set(bunga.map((c) => c.join(',')));
    return (
      <>
        <TopBar />
        <div className="wrap">{kembali}
          <div className="card">
            <h3>Petak bunga: {bunga.length} dari {T.bungaLuas} m²</h3>
            <p className="small muted">Ketuk petak hijau untuk menanam bunga. Ketuk lagi untuk membatalkan. Bentuknya harus persegi panjang.</p>
            <div className="kebun" style={{ gridTemplateColumns: 'repeat(' + T.W + ',minmax(0,1fr))', marginTop: 10 }} role="grid" aria-label="Denah taman">
              {Array.from({ length: T.H }, (_, r) => T.H - 1 - r).flatMap((y) => Array.from({ length: T.W }, (_, x) => {
                const k = x + ',' + y, ada = isi.has(k);
                return <button key={k} className={ada ? (pilih.has(k) ? 'on' : '') : 'luar'} disabled={!ada} onClick={() => ketuk(x, y)}
                  aria-label={ada ? 'Petak kolom ' + (x + 1) + ' baris ' + (y + 1) + (pilih.has(k) ? ', bunga' : ', rumput') : 'Bukan taman'} aria-pressed={ada ? pilih.has(k) : undefined} />;
              }))}
            </div>
          </div>
        </div>
        <Mentor pesan={pesan}><button className="btn" onClick={cekRancang}>Sudah</button><button className="btn alt" onClick={() => setBunga([])}>Hapus</button></Mentor>
      </>
    );
  }
  if (!L) return null;
  const sudah = langkah.slice(0, li);
  const pad = (
    <>
      <div className="disp" aria-live="polite">{ketik ? (UANG.has(L.id) ? 'Rp' : '') + fmtN(Number(ketik)) : <span className="muted">?</span>}</div>
      <div className="pad">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => <button key={d} onClick={() => setKetik(ketik.length < 8 ? (ketik === '0' ? String(d) : ketik + d) : ketik)}>{d}</button>)}
        <button onClick={() => setKetik(ketik.slice(0, -1))} aria-label="Hapus">⌫</button>
        <button onClick={() => setKetik(ketik.length < 8 && ketik !== '0' && ketik !== '' ? ketik + '0' : ketik === '' ? '0' : ketik)}>0</button>
        <button className="ok" onClick={cek}>Cek</button>
      </div>
      {UANG.has(L.id) ? <button className="btn alt wide" style={{ marginTop: 8 }} onClick={() => setKetik(ketik && ketik !== '0' && ketik.length <= 5 ? ketik + '000' : ketik)}>+ 000 (ribu)</button> : null}
    </>
  );
  return (
    <>
      <TopBar />
      <div className="wrap">{kembali}
        <div className="card">
          <p style={{ fontSize: 19, fontWeight: 800, lineHeight: 1.3 }}>{L.tanya}</p>
          {sudah.length ? <p className="small muted" style={{ marginTop: 8 }}>Sudah dihitung: {sudah.map((x) => (UANG.has(x.id) ? P.rp(x.jawab) : fmtN(x.jawab) + ' ' + x.satuan)).join(' · ')}</p> : null}
        </div>
        {denah}
        {pad}
      </div>
      <Mentor pesan={pesan} label={tier ? TINGKAT[tier - 1] : undefined}>
        {tier < 5 ? <button className="btn alt" onClick={petunjuk}>Petunjuk {tier + 1} dari 5</button> : <button className="btn alt" disabled>Petunjuk habis</button>}
      </Mentor>
    </>
  );
}

export function HasilTaman({ k }: { k: KaryaTaman }) {
  return (
    <>
      <div className="card vis"><Svg html={G.visual({ type: 'taman', w: k.W, h: k.H, taman: k.sel, bunga: k.bunga, ukuran: true })} /></div>
      <div className="struk">
        <div style={{ textAlign: 'center', fontWeight: 700 }}>RENCANA TAMAN SEKOLAH<br />keliling {k.keliling} m · luas {k.luas} m²</div><hr />
        <table className="daftar" style={{ fontFamily: 'inherit', fontSize: 14 }}>
          <thead><tr><th>Barang</th><th>Jumlah</th><th>Biaya</th></tr></thead>
          <tbody>{k.rincian.map((b) => <tr key={b.nama}><td>{b.nama}<br /><span style={{ fontSize: 12 }}>{b.harga}</span></td><td>{b.jumlah}</td><td>{fmtN(b.total)}</td></tr>)}</tbody>
        </table>
        <hr /><div className="t"><b>Total biaya</b><b>{P.rp(k.total)}</b></div>
        <div className="t"><span>Dana sekolah</span><span>{P.rp(k.dana)}</span></div>
        <div className="t"><span>Sisa dana</span><span>{P.rp(k.sisa)}</span></div>
      </div>
      <p className="small muted">Petak merah muda adalah petak bunga, petak hijau ditanami rumput. 1 petak = 1 meter.</p>
    </>
  );
}

const teksTaman = (k: KaryaTaman) => 'RENCANA TAMAN SEKOLAH\nKeliling pagar ' + k.keliling + ' m, luas taman ' + k.luas + ' m², petak bunga ' + k.bunga.length + ' m²\n' +
  k.rincian.map((b) => b.nama + ': ' + b.jumlah + ', ' + b.harga + ' = ' + P.rp(b.total)).join('\n') + '\nTotal ' + P.rp(k.total) + ', dana ' + P.rp(k.dana) + ', sisa ' + P.rp(k.sisa);

export function SalinTaman({ k }: { k: KaryaTaman }) {
  const { toast } = useGame();
  const salin = () => {
    try { navigator.clipboard.writeText(teksTaman(k)).then(() => toast('Rencana taman tersalin. Tempel di catatan atau pesan.'), () => toast('Tidak bisa menyalin di sini.')); }
    catch { toast('Tidak bisa menyalin di sini.'); }
  };
  return (
    <>
      <button className="btn alt" onClick={salin}><Svg html={G.icon('copy')} /> Salin rencana</button>
      <button className="btn alt" onClick={() => window.print()}>Cetak</button>
    </>
  );
}
