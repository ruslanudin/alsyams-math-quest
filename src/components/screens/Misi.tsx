'use client';
import { useState } from 'react';
import * as G from '@/lib/gfx.ts';
import * as E from '@/lib/engine.ts';
import type { Calon, Harga, Hari, Visual } from '@/lib/engine.ts';
import { cekLencana, today, type Karya } from '@/lib/store.ts';
import { kembangApi, percik } from '@/lib/perayaan.ts';
import { posterMisi } from '@/lib/seni.ts';
import { Kaki, Kembali, Mentor, Svg, TopBar, useGame } from '../ui.tsx';
import { TINGKAT } from './Level.tsx';

const namaBarang = (id: string) => E.BARANG.find((b) => b.id === id)?.nama ?? id;

type Tahap = 'intro' | 'menu' | 'jual' | 'ringkas' | 'hasil';
type Fase = 'total' | 'kembali' | 'turus' | 'jumlah';

export function Misi() {
  const { S, ubah, go, toast, bacakan } = useGame();
  const [tahap, setTahap] = useState<Tahap>('intro');
  const [harga, setHarga] = useState<Harga>({});
  const [M, setM] = useState<Hari | null>(null);
  const [p, setP] = useState(0);
  const [fase, setFase] = useState<Fase>('total');
  const [ketik, setKetik] = useState('');
  const [tier, setTier] = useState(0);
  const [pesan, setPesan] = useState('');
  const [turus, setTurus] = useState<Record<string, number>>({});
  const [terlarisOK, setTerlarisOK] = useState(false);
  const [salahLaris, setSalahLaris] = useState<string[]>([]);
  const [karya, setKarya] = useState<Karya | null>(null);
  const [soal, setSoal] = useState<{ answer: number; hints: string[] | null; mist: Calon[]; hv: Visual | null }>({ answer: 0, hints: null, mist: [], hv: null });

  const katakan = (t: string) => { setPesan(t); bacakan(t); };
  function tanya(f: Fase, hari: Hari, idx: number) {
    setFase(f); setKetik(''); setTier(0);
    const pb = hari.daftar[idx];
    if (f === 'total') {
      const t = E.petunjukTotal(pb, harga);
      setSoal({ answer: pb.total, hints: t.hints, mist: t.mistakes, hv: { type: 'line', ...E.jendela(Math.max(t.a, t.b), pb.total), mark: Math.max(t.a, t.b) } });
      katakan(pb.nama + ' ingin membeli ini. Berapa koin semuanya?');
    } else if (f === 'kembali') {
      const t = E.petunjukKembali(pb);
      setSoal({ answer: pb.kembali, hints: t.hints, mist: t.mistakes, hv: t.hintVisual });
      katakan(pb.nama + ' membayar ' + pb.bayar + ' koin. Berapa kembaliannya?');
    } else if (f === 'turus') {
      setSoal({ answer: 0, hints: null, mist: [], hv: null });
      katakan('Betul! Sekarang catat penjualannya dengan turus.');
    } else {
      setSoal({ answer: Object.values(hari.hitung).reduce((a, b) => a + b, 0), hints: null, mist: [], hv: null });
      katakan('Berapa barang yang terjual semuanya hari ini? Hitung semua turus.');
    }
  }
  const buka = () => {
    const hari = E.pembeliHari(harga);
    setM(hari); setP(0);
    setTurus(Object.fromEntries(E.BARANG.map((b) => [b.id, 0])));
    setTahap('jual'); tanya('total', hari, 0);
  };
  const cek = () => {
    if (ketik === '' || !M) return;
    const v = Number(ketik);
    if (v === soal.answer) {
      if (fase === 'jumlah') return selesai();
      if (fase === 'total') { percik(); toast('Betul! Totalnya ' + v + ' koin.'); return tanya('kembali', M, p); }
      if (fase === 'kembali') return tanya('turus', M, p);
    }
    const m = soal.mist.find((x) => x.v === v);
    setPesan((m?.why ?? 'Belum tepat. Coba hitung sekali lagi.') + (soal.hints && tier < 5 ? ' Mau petunjuk?' : ''));
    setKetik('');
  };
  const cekTurus = () => {
    if (!M) return;
    const harus: Record<string, number> = {};
    for (let k = 0; k <= p; k++) for (const it of M.daftar[k].items) harus[it.id] = (harus[it.id] || 0) + it.n;
    const ok = E.BARANG.every((b) => (harus[b.id] || 0) === turus[b.id]);
    if (!ok) {
      const kurang = E.BARANG.some((b) => turus[b.id] < (harus[b.id] || 0));
      setPesan(kurang ? 'Lihat lagi daftar belanja ' + M.daftar[p].nama + '. Apakah semua barangnya sudah diberi turus?' : 'Sepertinya ada turus yang berlebih. Satu barang, satu turus.');
      return;
    }
    if (p < 2) { percik(); toast('Tercatat! Pembeli berikutnya datang.'); setP(p + 1); return tanya('total', M, p + 1); }
    setTahap('ringkas'); setTerlarisOK(false); setSalahLaris([]); setTier(0);
    setSoal({ answer: 0, hints: null, mist: [], hv: null });
    katakan('Warung tutup! Lihat piktogramnya. Barang apa yang paling laris?');
  };
  const pilihLaris = (id: string) => {
    if (!M) return;
    if (id === M.terlaris) { setTerlarisOK(true); tanya('jumlah', M, p); }
    else { setSalahLaris([...salahLaris, id]); setPesan('Belum tepat. Barang terlaris punya baris gambar paling panjang.'); }
  };
  const selesai = () => {
    if (!M) return;
    const k: Karya = { tanggal: today(), harga, daftar: M.daftar, terlaris: M.terlaris };
    const pertama = !S.misi.selesai;
    let lenc: string[] = [];
    ubah((S2) => {
      S2.misi.selesai = true;
      S2.galeri = [k, ...S2.galeri].slice(0, 10);
      if (pertama) S2.xp += 50;
      lenc = cekLencana(S2);
    });
    setKarya(k); setTahap('hasil');
    kembangApi(); toast(pertama ? 'Misi selesai! +50 XP' + (lenc.includes('warung') ? ' dan lencana Pemilik Warung' : '') : 'Misi selesai lagi! Karyamu tersimpan di galeri.');
  };
  const petunjuk = () => {
    if (!soal.hints || tier >= 5) return;
    const t = tier + 1; setTier(t); katakan(soal.hints[t - 1]);
  };

  const kembali = <Kembali ke={() => go('pulau', { pulau: 1 })} judul="Misi Warung Mini" kanan={tahap === 'jual' ? <span className="muted" style={{ marginLeft: 'auto' }}>Pembeli {p + 1} dari 3</span> : undefined} />;
  const tombolPetunjuk = soal.hints ? (tier < 5 ? <button className="btn alt" onClick={petunjuk}>Petunjuk {tier + 1} dari 5</button> : <button className="btn alt" disabled>Petunjuk habis</button>) : null;
  const mentor = (extra?: React.ReactNode) => <Mentor pesan={pesan} label={tier ? TINGKAT[tier - 1] : undefined}>{extra}{tombolPetunjuk}</Mentor>;
  const pad = (
    <>
      <div className="disp" aria-live="polite">{ketik || <span className="muted">?</span>}</div>
      <div className="pad">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => <button key={d} onClick={() => setKetik(ketik.length < 2 ? (ketik + d === '00' ? '0' : ketik + d) : ketik)}>{d}</button>)}
        <button onClick={() => setKetik(ketik.slice(0, -1))} aria-label="Hapus">⌫</button>
        <button onClick={() => setKetik(ketik.length < 2 && ketik !== '0' ? ketik + '0' : ketik)}>0</button>
        <button className="ok" onClick={cek}>Cek</button>
      </div>
    </>
  );

  if (tahap === 'intro') return (
    <>
      <TopBar />
      <div className="wrap">{kembali}
        <div className="card center" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="babak m1"><Svg html={posterMisi(0)} /></div>
          <h2>Buka warung di desa pulau!</h2>
          <p>Kamu jadi pemilik warung. Uangnya koin bintang. Tugasmu: menyusun menu, melayani 3 pembeli, menghitung kembalian, dan mencatat penjualan.</p>
          <p className="muted small">Hasil akhirnya: menu bergambar dan 3 struk belanja.</p>
          <button className="btn wide" onClick={() => setTahap('menu')} autoFocus>Susun menu</button>
        </div>
      </div>
      <Kaki />
    </>
  );
  if (tahap === 'menu') return (
    <>
      <TopBar />
      <div className="wrap">{kembali}
        <p>Pilih harga untuk setiap barang. Harga dalam koin bintang.</p>
        <div className="shelf">
          {E.BARANG.map((b) => (
            <div key={b.id} className="item">
              <Svg html={G.item(b.id, 64)} /><b>{b.nama}</b>
              <div className="prices">{b.harga.map((h) => (
                <button key={h} className="price" aria-pressed={harga[b.id] === h} aria-label={b.nama + ' ' + h + ' koin'} onClick={() => setHarga({ ...harga, [b.id]: h })}>{h}</button>
              ))}</div>
            </div>
          ))}
        </div>
        <button className="btn wide" disabled={!E.BARANG.every((b) => harga[b.id])} onClick={buka}>Buka warung</button>
      </div>
      <Kaki />
    </>
  );
  if (tahap === 'hasil' && karya) return (
    <>
      <TopBar />
      <div className="wrap">{kembali}
        <HasilMisi k={karya} />
        <div className="row">
          <SalinStruk k={karya} />
          <button className="btn" onClick={() => go('pulau', { pulau: 1 })} autoFocus>Kembali ke peta</button>
        </div>
      </div>
      <Kaki />
    </>
  );
  if (!M) return null;
  const pb = M.daftar[p];
  if (tahap === 'ringkas') return (
    <>
      <TopBar />
      <div className="wrap">{kembali}
        <div className="card">
          <h3>Piktogram penjualan hari ini</h3>
          <p className="small muted">Satu gambar sama dengan satu barang terjual.</p>
          <div className="picto" style={{ marginTop: 10 }}>
            {E.BARANG.map((b) => <div key={b.id}><span>{b.nama}</span>{Array.from({ length: turus[b.id] }, (_, k) => <Svg key={k} html={G.item(b.id, 34)} />)}</div>)}
          </div>
        </div>
        {!terlarisOK ? (
          <div className="card">
            <h3>Barang apa yang paling laris?</h3>
            <div className="opts" style={{ marginTop: 10, gridTemplateColumns: 'repeat(2,minmax(0,1fr))' }}>
              {E.BARANG.map((b) => <button key={b.id} className="opt" disabled={salahLaris.includes(b.id)} style={salahLaris.includes(b.id) ? { opacity: 0.45 } : undefined} onClick={() => pilihLaris(b.id)}>{b.nama}</button>)}
            </div>
          </div>
        ) : pad}
      </div>
      {mentor()}
    </>
  );
  // tahap jual
  return (
    <>
      <TopBar />
      <div className="wrap">{kembali}
        <div className="card">
          <div className="buyer"><Svg html={G.icon('user', 30)} /><h3>{pb.nama}</h3>
            {fase !== 'total' ? <span className="chip" style={{ marginLeft: 'auto', background: 'var(--kotak)' }}><Svg html={G.koin(18)} /> bayar {pb.bayar}</span> : null}
          </div>
          <div className="list" style={{ marginTop: 8 }}>
            {pb.items.map((it) => (
              <div key={it.id}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Svg html={G.item(it.id, 30)} />{it.n} {namaBarang(it.id)}</span>
                <span>{fase === 'total' ? harga[it.id] + ' koin' + (it.n > 1 ? ' per buah' : '') : harga[it.id] * it.n + ' koin'}</span>
              </div>
            ))}
            {fase !== 'total' ? <div><b>Total</b><b>{pb.total} koin</b></div> : null}
          </div>
        </div>
        {fase === 'turus' ? (
          <div className="card">
            <h3>Catat dengan turus</h3>
            <p className="small muted">Tambahkan satu turus untuk setiap barang yang dibeli {pb.nama}.</p>
            <div className="tally" style={{ marginTop: 10 }}>
              {E.BARANG.map((b) => (
                <div key={b.id} className="trow">
                  <Svg html={G.item(b.id, 40)} />
                  <div><b>{b.nama}</b><br /><Turus n={turus[b.id]} /></div>
                  <button onClick={() => setTurus({ ...turus, [b.id]: Math.max(0, turus[b.id] - 1) })} aria-label={'Kurangi turus ' + b.nama}>−</button>
                  <button onClick={() => setTurus({ ...turus, [b.id]: turus[b.id] + 1 })} aria-label={'Tambah turus ' + b.nama}>+</button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            {tier >= 3 && soal.hv ? <div className="card vis"><Svg html={G.visual(soal.hv)} /></div> : null}
            {pad}
          </>
        )}
      </div>
      {fase === 'turus' ? mentor(<button className="btn" onClick={cekTurus}>Sudah</button>) : mentor()}
    </>
  );
}

function Turus({ n }: { n: number }) {
  if (!n) return <span className="muted small">belum ada</span>;
  const w = Math.ceil(n / 5) * 40;
  const lines: React.ReactNode[] = [];
  for (let g = 0; g * 5 < n; g++) {
    const k = Math.min(5, n - g * 5), ox = g * 40 + 4;
    for (let i = 0; i < Math.min(k, 4); i++) lines.push(<line key={g + '-' + i} x1={ox + i * 7} y1={3} x2={ox + i * 7} y2={23} stroke="var(--ink)" strokeWidth={3} strokeLinecap="round" />);
    if (k === 5) lines.push(<line key={g + '-x'} x1={ox - 3} y1={20} x2={ox + 24} y2={6} stroke="var(--coral)" strokeWidth={3} strokeLinecap="round" />);
  }
  return <svg height={26} width={w} viewBox={'0 0 ' + w + ' 26'} aria-label={n + ' turus'}>{lines}</svg>;
}

export function HasilMisi({ k }: { k: Karya }) {
  return (
    <>
      <div className="card">
        <h3>Menu Warung Mini</h3>
        <div className="shelf" style={{ marginTop: 10 }}>
          {E.BARANG.map((b) => (
            <div key={b.id} className="item"><Svg html={G.item(b.id, 54)} /><b>{b.nama}</b>
              <span className="chip" style={{ background: 'var(--kotak)' }}><Svg html={G.koin(16)} /> {k.harga[b.id]} koin</span></div>
          ))}
        </div>
      </div>
      <div className="grid2">
        {k.daftar.map((pb, i) => (
          <div key={i} className="struk">
            <div style={{ textAlign: 'center', fontWeight: 700 }}>WARUNG MINI<br />Struk {i + 1} · {pb.nama}</div><hr />
            {pb.items.map((it) => <div key={it.id} className="t"><span>{it.n} {namaBarang(it.id)} × {k.harga[it.id]}</span><span>{it.n * k.harga[it.id]}</span></div>)}
            <hr /><div className="t"><b>Total</b><b>{pb.total}</b></div>
            <div className="t"><span>Bayar</span><span>{pb.bayar}</span></div>
            <div className="t"><span>Kembali</span><span>{pb.kembali}</span></div>
            <hr /><div style={{ textAlign: 'center' }}>Terima kasih!</div>
          </div>
        ))}
      </div>
      <p className="small muted">Barang terlaris: {namaBarang(k.terlaris)}. Semua angka dalam koin bintang.</p>
    </>
  );
}

const strukTeks = (k: Karya) => 'MENU WARUNG MINI\n' + E.BARANG.map((b) => b.nama + ': ' + k.harga[b.id] + ' koin').join('\n') + '\n\n' +
  k.daftar.map((pb, i) => 'Struk ' + (i + 1) + ' (' + pb.nama + ')\n' + pb.items.map((it) => it.n + ' ' + namaBarang(it.id) + ' x ' + k.harga[it.id] + ' = ' + it.n * k.harga[it.id]).join('\n') + '\nTotal ' + pb.total + ', bayar ' + pb.bayar + ', kembali ' + pb.kembali).join('\n\n');

export function SalinStruk({ k }: { k: Karya }) {
  const { toast } = useGame();
  const salin = () => {
    try { navigator.clipboard.writeText(strukTeks(k)).then(() => toast('Struk tersalin. Tempel di catatan atau pesan.'), () => toast('Tidak bisa menyalin di sini.')); }
    catch { toast('Tidak bisa menyalin di sini.'); }
  };
  return (
    <>
      <button className="btn alt" onClick={salin}><Svg html={G.icon('copy')} /> Salin struk</button>
      <button className="btn alt" onClick={() => window.print()}>Cetak</button>
    </>
  );
}
