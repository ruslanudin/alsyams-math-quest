'use client';
import { useState } from 'react';
import * as G from '@/lib/gfx.ts';
import * as P from '@/lib/pulau5.ts';
import { fmtN } from '@/lib/pulau2.ts';
import { cekLencana, today, type KaryaPaket } from '@/lib/store.ts';
import { kembangApi, percik } from '@/lib/perayaan.ts';
import { posterMisi } from '@/lib/seni.ts';
import { Kaki, Kembali, Mentor, Svg, TopBar, useGame } from '../ui.tsx';
import { TINGKAT } from './Level.tsx';

type Tahap = 'intro' | 'hitung' | 'hasil';
const GB = [2, 4, 6, 8, 10];
const Rp = (n: number) => 'Rp' + fmtN(n);
const ymaksPaket = (d: P.PaketData) => Math.ceil(Math.max(d.F + d.a * 10, d.b * 10) / 10000) * 10000;

/** Tabel biaya kedua paket; kolom yang belum dihitung anak ditulis "?". */
function tabelPaket(d: P.PaketData, isi: Set<string>) {
  const sel = (p: 'A' | 'B', x: number) => (isi.has(p + x) ? fmtN(P.biaya(d, x)[p]) : '?');
  return { type: 'tabel5' as const, judul: 'Biaya per bulan (rupiah)', baris: [['GB', ...GB.map(String)], ['Paket A', ...GB.map((x) => sel('A', x))], ['Paket B', ...GB.map((x) => sel('B', x))]] };
}
const grafikPaket = (d: P.PaketData, impas: boolean, tanda: boolean) => ({ type: 'grafikBiaya' as const, xmaks: 10, ymaks: ymaksPaket(d), ystep: 10000, garis: [{ nama: 'A', tetap: d.F, per: d.a }, { nama: 'B', tetap: 0, per: d.b }], impas: impas ? d.impas : null, tanda: tanda ? d.rata : null });

/** Misi Paket Data Termurah (Pulau 5): tabel, rumus, grafik, titik impas, rata-rata pemakaian, dan rekomendasi untuk keluarga. */
export function Paket() {
  const { S, ubah, go, toast, bacakan } = useGame();
  const [tahap, setTahap] = useState<Tahap>('intro');
  const [D, setD] = useState<P.PaketData | null>(null);
  const [langkah, setLangkah] = useState<P.LangkahPaket[]>([]);
  const [li, setLi] = useState(0);
  const [ketik, setKetik] = useState('');
  const [tier, setTier] = useState(0);
  const [pesan, setPesan] = useState('');
  const [karya, setKarya] = useState<KaryaPaket | null>(null);
  const katakan = (t: string) => { setPesan(t); bacakan(t); };

  const mulai = () => {
    const d = P.paketBaru(), L = P.langkahPaket(d);
    setD(d); setLangkah(L); setLi(0); setKetik(''); setTier(0); setTahap('hitung');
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
    if (v === L.jawab) return lanjut(L.satuan === 'rupiah' ? Rp(v) : fmtN(v) + ' ' + L.satuan);
    const m = L.salah.find((x) => x.v === v);
    setPesan((m?.why ?? 'Belum tepat. Coba hitung sekali lagi.') + (tier < 5 ? ' Mau petunjuk?' : ''));
    setKetik('');
  };
  const cekPilih = (a: string) => {
    if (!L) return;
    if (a === L.jawab) return lanjut(a);
    const m = L.salah.find((x) => x.v === a);
    setPesan((m?.why ?? 'Belum tepat.') + (tier < 5 ? ' Mau petunjuk?' : ''));
  };
  const petunjuk = () => { if (!L || tier >= 5) return; const t = tier + 1; setTier(t); katakan(L.hints[t - 1]); };
  const selesai = () => {
    if (!D) return;
    const { A, B } = P.biaya(D, D.rata);
    const k: KaryaPaket = { ...D, tanggal: today(), pilih: A < B ? 'A' : 'B', biayaA: A, biayaB: B, hemat: Math.abs(A - B), surat: P.suratPaket(D) };
    const pertama = !S.misi5?.selesai;
    let lenc: string[] = [];
    ubah((S2) => {
      S2.misi5 = { selesai: true };
      S2.galeri5 = [k, ...(S2.galeri5 ?? [])].slice(0, 10);
      if (pertama) S2.xp += 50;
      lenc = cekLencana(S2);
    });
    setKarya(k); setTahap('hasil');
    kembangApi(); toast(pertama ? 'Rekomendasi selesai! +50 XP' + (lenc.includes('paket') ? ' dan lencana Penasihat Hemat' : '') : 'Rekomendasi baru tersimpan di galeri.');
  };

  const kembali = <Kembali ke={() => go('pulau', { pulau: 5 })} judul="Misi Paket Data Termurah" kanan={tahap === 'hitung' ? <span className="muted" style={{ marginLeft: 'auto' }}>Langkah {li + 1} dari {langkah.length}</span> : undefined} />;

  if (tahap === 'intro') return (
    <>
      <TopBar />
      <div className="wrap">{kembali}
        <div className="card center" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="babak m5"><Svg html={posterMisi(4)} /></div>
          <h2>Pilih paket internet termurah!</h2>
          <p>Keluargamu ingin berlangganan internet. Ada dua paket: Paket A dengan biaya tetap ditambah biaya per GB, dan Paket B yang hanya membayar per GB. Isi tabel, susun rumusnya, baca grafiknya, lalu beri saran paket mana yang paling hemat.</p>
          <p className="muted small">Hasil akhirnya: grafik perbandingan dua paket dan surat rekomendasi satu paragraf untuk keluargamu.</p>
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
        <HasilPaket k={karya} />
        <div className="row">
          <SalinPaket k={karya} />
          <button className="btn" onClick={() => go('pulau', { pulau: 5 })} autoFocus>Kembali ke peta</button>
        </div>
      </div>
      <Kaki />
    </>
  );
  if (!D || !L) return null;
  const ids = langkah.slice(0, li).map((x) => x.id), sudahTabel = ids.includes('b10');
  const isi = new Set<string>([...(ids.includes('a2') ? ['A2'] : []), ...(ids.includes('b2') ? ['B2'] : []), ...(ids.includes('a10') ? ['A10'] : []), ...(sudahTabel ? GB.flatMap((x) => ['A' + x, 'B' + x]) : [])]);
  const tampilGrafik = ['impas', 'pilih', 'hemat'].includes(L.id), tampilPakai = L.id === 'rata';
  const sudah = langkah.slice(0, li);
  return (
    <>
      <TopBar />
      <div className="wrap">{kembali}
        <div className="card">
          <p style={{ fontSize: 19, fontWeight: 800, lineHeight: 1.3 }}>{L.tanya}</p>
          {sudah.length ? <p className="small muted" style={{ marginTop: 8 }}>Sudah dihitung: {sudah.map((x) => (typeof x.jawab === 'number' ? (x.satuan === 'rupiah' ? Rp(x.jawab) : fmtN(x.jawab) + ' ' + x.satuan) : x.jawab)).join(' · ')}</p> : null}
        </div>
        <div className="card vis">
          <Svg html={G.visual(tampilPakai ? { type: 'batangGanda', judul: 'Pemakaian data 6 bulan', sumbu: { x: 'Bulan', y: 'Pemakaian (GB)' }, kategori: P.BULAN6, seri: [{ nama: 'GB', ns: D.pakai }], skala: 2, maks: 14 }
            : tampilGrafik ? grafikPaket(D, L.id !== 'impas', L.id !== 'impas') : tabelPaket(D, isi))} />
        </div>
        {L.pilihan ? (
          <div className="opts" style={{ gridTemplateColumns: L.pilihan.length > 2 ? '1fr' : 'repeat(2,minmax(0,1fr))' }}>
            {L.pilihan.map((a) => <button key={a} className="opt" onClick={() => cekPilih(a)}><b>{a}</b></button>)}
          </div>
        ) : (
          <>
            <div className="disp" aria-live="polite">{ketik ? (L.satuan === 'rupiah' ? Rp(Number(ketik)) : fmtN(Number(ketik))) : <span className="muted">?</span>}</div>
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

export function HasilPaket({ k }: { k: KaryaPaket }) {
  return (
    <>
      <div className="card vis"><Svg html={G.visual(grafikPaket(k, true, true))} /></div>
      <div className="struk">
        <div style={{ textAlign: 'center', fontWeight: 700 }}>SARAN PAKET INTERNET<br />rata-rata pemakaian {k.rata} GB per bulan</div><hr />
        <table className="daftar" style={{ fontFamily: 'inherit', fontSize: 14 }}>
          <thead><tr><th>Paket</th><th>Rumus</th><th>Biaya {k.rata} GB</th></tr></thead>
          <tbody>
            <tr><td>A</td><td>{fmtN(k.a)}x + {fmtN(k.F)}</td><td>{Rp(k.biayaA)}</td></tr>
            <tr><td>B</td><td>{fmtN(k.b)}x</td><td>{Rp(k.biayaB)}</td></tr>
          </tbody>
        </table>
        <hr /><div className="t"><span>Titik impas</span><span>{k.impas} GB</span></div>
        <div className="t"><b>Saran: Paket {k.pilih}</b><b>hemat {Rp(k.hemat)}</b></div>
      </div>
      <div className="card"><h3>Surat untuk keluarga</h3><p style={{ marginTop: 6 }}>{k.surat}</p></div>
      <p className="small muted">Titik merah adalah titik impas, tempat biaya kedua paket sama. Garis hijau putus-putus adalah rata-rata pemakaianmu.</p>
    </>
  );
}

const teksPaket = (k: KaryaPaket) => 'SARAN PAKET INTERNET\nPaket A: ' + Rp(k.F) + ' + ' + Rp(k.a) + ' per GB, rumus A(x) = ' + fmtN(k.a) + 'x + ' + fmtN(k.F) + '\nPaket B: ' + Rp(k.b) + ' per GB, rumus B(x) = ' + fmtN(k.b) + 'x\n' +
  'Titik impas ' + k.impas + ' GB. Rata-rata pemakaian ' + k.rata + ' GB: A ' + Rp(k.biayaA) + ', B ' + Rp(k.biayaB) + '\nSaran: Paket ' + k.pilih + ', hemat ' + Rp(k.hemat) + ' per bulan.\n\n' + k.surat;

export function SalinPaket({ k }: { k: KaryaPaket }) {
  const { toast } = useGame();
  const salin = () => {
    try { navigator.clipboard.writeText(teksPaket(k)).then(() => toast('Surat rekomendasi tersalin. Tempel di catatan atau pesan.'), () => toast('Tidak bisa menyalin di sini.')); }
    catch { toast('Tidak bisa menyalin di sini.'); }
  };
  return (
    <>
      <button className="btn alt" onClick={salin}><Svg html={G.icon('copy')} /> Salin surat</button>
      <button className="btn alt" onClick={() => window.print()}>Cetak</button>
    </>
  );
}
