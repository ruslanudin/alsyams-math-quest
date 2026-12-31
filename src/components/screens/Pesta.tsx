'use client';
import { useState } from 'react';
import * as G from '@/lib/gfx.ts';
import * as P from '@/lib/pulau2.ts';
import { cekLencana, today, type KaryaPesta } from '@/lib/store.ts';
import { kembangApi, percik } from '@/lib/perayaan.ts';
import { posterMisi } from '@/lib/seni.ts';
import { Kaki, Kembali, Mentor, Svg, TopBar, useGame } from '../ui.tsx';
import { TINGKAT } from './Level.tsx';

type Tahap = 'intro' | 'survei' | 'favorit' | 'hitung' | 'hasil';
const JUDUL = 'Camilan favorit kelas 3';

/** Misi Pesta Kelas (Pulau 2): diagram batang camilan favorit 24 anak, lalu daftar belanja dengan perkalian, pembagian, meter, dan uang kas. */
export function Pesta() {
  const { S, ubah, go, toast, bacakan } = useGame();
  const [tahap, setTahap] = useState<Tahap>('intro');
  const [M, setM] = useState<P.Pesta | null>(null);
  const [tinggi, setTinggi] = useState<Record<string, number>>({});
  const [salahFav, setSalahFav] = useState<string[]>([]);
  const [li, setLi] = useState(0);
  const [ketik, setKetik] = useState('');
  const [tier, setTier] = useState(0);
  const [pesan, setPesan] = useState('');
  const [karya, setKarya] = useState<KaryaPesta | null>(null);
  const katakan = (t: string) => { setPesan(t); bacakan(t); };

  const mulai = () => {
    const m = P.pestaBaru();
    setM(m); setTinggi(Object.fromEntries(P.CAMILAN.map((c) => [c.id, 0]))); setTahap('survei');
    katakan('Ini hasil pilihan 24 anak, dicatat dengan turus. Buat diagram batangnya: atur tinggi setiap batang.');
  };
  const cekDiagram = () => {
    if (!M) return;
    const beda = P.CAMILAN.filter((c) => tinggi[c.id] !== M.suara[c.id]);
    if (beda.length) { setPesan('Batang ' + beda[0].nama.toLowerCase() + ' belum sesuai turusnya. Hitung turusnya lagi: satu ikat berisi 5.'); return; }
    setTahap('favorit'); katakan('Diagram batangmu sudah benar! Camilan apa yang paling banyak dipilih?');
  };
  const pilihFav = (id: string) => {
    if (!M) return;
    if (id !== M.favorit) { setSalahFav([...salahFav, id]); setPesan('Belum tepat. Camilan yang paling banyak dipilih punya batang paling tinggi.'); return; }
    percik(); toast('Betul! ' + P.namaCamilan(id) + ' jadi camilan pesta.');
    setLi(0); setKetik(''); setTier(0); setTahap('hitung'); katakan(M.langkah[0].tanya);
  };
  const L = M?.langkah[li];
  const cek = () => {
    if (!M || !L || ketik === '') return;
    const v = Number(ketik);
    if (v === L.jawab) {
      if (li + 1 < M.langkah.length) { setLi(li + 1); setKetik(''); setTier(0); percik(); toast('Betul! ' + v + ' ' + L.satuan + '.'); katakan(M.langkah[li + 1].tanya); return; }
      return selesai();
    }
    const m = L.salah.find((x) => x.v === v);
    setPesan((m?.why ?? 'Belum tepat. Coba hitung sekali lagi.') + (tier < 5 ? ' Mau petunjuk?' : ''));
    setKetik('');
  };
  const petunjuk = () => { if (!L || tier >= 5) return; const t = tier + 1; setTier(t); katakan(L.hints[t - 1]); };
  const selesai = () => {
    if (!M) return;
    const belanja = P.daftarBelanja(M), total = belanja.reduce((s, b) => s + b.total, 0);
    const k: KaryaPesta = { tanggal: today(), suara: M.suara, favorit: M.favorit, belanja, total, kas: M.kas, sisa: M.kas - total };
    const pertama = !S.misi2?.selesai;
    let lenc: string[] = [];
    ubah((S2) => {
      S2.misi2 = { selesai: true };
      S2.galeri2 = [k, ...(S2.galeri2 ?? [])].slice(0, 10);
      if (pertama) S2.xp += 50;
      lenc = cekLencana(S2);
    });
    setKarya(k); setTahap('hasil');
    kembangApi(); toast(pertama ? 'Misi selesai! +50 XP' + (lenc.includes('pesta') ? ' dan lencana Panitia Pesta' : '') : 'Misi selesai lagi! Hasilnya tersimpan di galeri.');
  };

  const kembali = <Kembali ke={() => go('pulau', { pulau: 2 })} judul="Misi Pesta Kelas" kanan={tahap === 'hitung' && M ? <span className="muted" style={{ marginLeft: 'auto' }}>Langkah {li + 1} dari {M.langkah.length}</span> : undefined} />;
  const pad = (
    <>
      <div className="disp" aria-live="polite">{ketik || <span className="muted">?</span>}</div>
      <div className="pad">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => <button key={d} onClick={() => setKetik(ketik.length < 3 ? (ketik === '0' ? String(d) : ketik + d) : ketik)}>{d}</button>)}
        <button onClick={() => setKetik(ketik.slice(0, -1))} aria-label="Hapus">⌫</button>
        <button onClick={() => setKetik(ketik.length < 3 && ketik !== '0' ? ketik + '0' : ketik)}>0</button>
        <button className="ok" onClick={cek}>Cek</button>
      </div>
    </>
  );

  if (tahap === 'intro') return (
    <>
      <TopBar />
      <div className="wrap">{kembali}
        <div className="card center" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="babak m2"><Svg html={posterMisi(1)} /></div>
          <h2>Pesta kelas untuk 24 anak!</h2>
          <p>Kelas 3 akan mengadakan pesta akhir semester, dan kamu jadi panitianya. Tugasmu: membuat diagram batang camilan favorit, lalu menyusun daftar belanja camilan, jus, dan pita hias dengan uang kas kelas.</p>
          <p className="muted small">Hasil akhirnya: diagram batang camilan favorit dan daftar belanja untuk 24 anak. Uangnya koin bintang.</p>
          <button className="btn wide" onClick={mulai} autoFocus>Mulai jadi panitia</button>
        </div>
      </div>
      <Kaki />
    </>
  );
  if (tahap === 'hasil' && karya) return (
    <>
      <TopBar />
      <div className="wrap">{kembali}
        <HasilPesta k={karya} />
        <div className="row">
          <SalinPesta k={karya} />
          <button className="btn" onClick={() => go('pulau', { pulau: 2 })} autoFocus>Kembali ke peta</button>
        </div>
      </div>
      <Kaki />
    </>
  );
  if (!M) return null;
  const diagram = (data: Record<string, number>) => <div className="card vis"><Svg html={G.visual({ type: 'batang', judul: JUDUL, sumbu: { x: 'Camilan', y: 'Banyak anak' }, baris: P.CAMILAN.map((c) => ({ label: c.id, n: data[c.id] })), maks: 12 })} /></div>;
  if (tahap === 'survei') return (
    <>
      <TopBar />
      <div className="wrap">{kembali}
        <div className="card">
          <h3>Pilihan 24 anak</h3>
          <div className="vote" style={{ marginTop: 8 }}>
            {P.CAMILAN.map((c) => [<b key={c.id + 'n'}>{c.nama}</b>, <Svg key={c.id + 't'} html={G.visual({ type: 'turus1', n: M.suara[c.id] })} />])}
          </div>
        </div>
        {diagram(tinggi)}
        <div className="bars">
          {P.CAMILAN.map((c) => (
            <div key={c.id} className="brow">
              <b>{c.nama}</b><span className="val">{tinggi[c.id]}</span>
              <button onClick={() => setTinggi({ ...tinggi, [c.id]: Math.max(0, tinggi[c.id] - 1) })} aria-label={'Turunkan batang ' + c.nama}>−</button>
              <button onClick={() => setTinggi({ ...tinggi, [c.id]: Math.min(12, tinggi[c.id] + 1) })} aria-label={'Tinggikan batang ' + c.nama}>+</button>
            </div>
          ))}
        </div>
      </div>
      <Mentor pesan={pesan}><button className="btn" onClick={cekDiagram}>Sudah</button></Mentor>
    </>
  );
  if (tahap === 'favorit') return (
    <>
      <TopBar />
      <div className="wrap">{kembali}
        {diagram(M.suara)}
        <div className="card">
          <h3>Camilan apa yang paling banyak dipilih?</h3>
          <div className="opts" style={{ marginTop: 10, gridTemplateColumns: 'repeat(2,minmax(0,1fr))' }}>
            {P.CAMILAN.map((c) => <button key={c.id} className="opt" disabled={salahFav.includes(c.id)} style={salahFav.includes(c.id) ? { opacity: 0.45 } : undefined} onClick={() => pilihFav(c.id)}>{c.nama}</button>)}
          </div>
        </div>
      </div>
      <Mentor pesan={pesan} />
    </>
  );
  // tahap hitung
  if (!L) return null;
  const sudah = M.langkah.slice(0, li);
  return (
    <>
      <TopBar />
      <div className="wrap">{kembali}
        <div className="card">
          <p style={{ fontSize: 20, fontWeight: 800, lineHeight: 1.3 }}>{L.tanya}</p>
          {sudah.length ? <p className="small muted" style={{ marginTop: 8 }}>Sudah dihitung: {sudah.map((x) => x.jawab + ' ' + x.satuan).join(' · ')}</p> : null}
        </div>
        {L.id === 'selisih' ? diagram(M.suara) : null}
        {tier >= 3 && L.hv ? <div className="card vis"><Svg html={G.visual(L.hv)} /></div> : null}
        {pad}
      </div>
      <Mentor pesan={pesan} label={tier ? TINGKAT[tier - 1] : undefined}>
        {tier < 5 ? <button className="btn alt" onClick={petunjuk}>Petunjuk {tier + 1} dari 5</button> : <button className="btn alt" disabled>Petunjuk habis</button>}
      </Mentor>
    </>
  );
}

export function HasilPesta({ k }: { k: KaryaPesta }) {
  return (
    <>
      <div className="card vis"><Svg html={G.visual({ type: 'batang', judul: JUDUL, sumbu: { x: 'Camilan', y: 'Banyak anak' }, baris: P.CAMILAN.map((c) => ({ label: c.id, n: k.suara[c.id] })), maks: 12 })} /></div>
      <div className="struk">
        <div style={{ textAlign: 'center', fontWeight: 700 }}>DAFTAR BELANJA PESTA KELAS<br />untuk {P.MURID} anak</div><hr />
        <table className="daftar" style={{ fontFamily: 'inherit', fontSize: 14 }}>
          <thead><tr><th>Barang</th><th>Jumlah</th><th>Koin</th></tr></thead>
          <tbody>{k.belanja.map((b) => <tr key={b.nama}><td>{b.nama}<br /><span style={{ fontSize: 12 }}>{b.harga}</span></td><td>{b.jumlah}</td><td>{b.total}</td></tr>)}</tbody>
        </table>
        <hr /><div className="t"><b>Total belanja</b><b>{k.total}</b></div>
        <div className="t"><span>Uang kas</span><span>{k.kas}</span></div>
        <div className="t"><span>Sisa kas</span><span>{k.sisa}</span></div>
        <hr /><div style={{ textAlign: 'center' }}>Camilan favorit: {P.namaCamilan(k.favorit)}</div>
      </div>
      <p className="small muted">Semua harga dalam koin bintang.</p>
    </>
  );
}

const teksPesta = (k: KaryaPesta) => 'DIAGRAM CAMILAN FAVORIT (' + P.MURID + ' anak)\n' + P.CAMILAN.map((c) => c.nama + ': ' + k.suara[c.id] + ' anak').join('\n') +
  '\n\nDAFTAR BELANJA PESTA KELAS\n' + k.belanja.map((b) => b.nama + ': ' + b.jumlah + ', ' + b.harga + ' = ' + b.total + ' koin').join('\n') + '\nTotal ' + k.total + ' koin, uang kas ' + k.kas + ', sisa ' + k.sisa + ' koin';

export function SalinPesta({ k }: { k: KaryaPesta }) {
  const { toast } = useGame();
  const salin = () => {
    try { navigator.clipboard.writeText(teksPesta(k)).then(() => toast('Daftar belanja tersalin. Tempel di catatan atau pesan.'), () => toast('Tidak bisa menyalin di sini.')); }
    catch { toast('Tidak bisa menyalin di sini.'); }
  };
  return (
    <>
      <button className="btn alt" onClick={salin}><Svg html={G.icon('copy')} /> Salin daftar</button>
      <button className="btn alt" onClick={() => window.print()}>Cetak</button>
    </>
  );
}
