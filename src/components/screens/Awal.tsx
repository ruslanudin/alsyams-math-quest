'use client';
import { useEffect, useState } from 'react';
import * as G from '@/lib/gfx.ts';
import * as E from '@/lib/engine.ts';
import { cekLencana, today, type Mode } from '@/lib/store.ts';
import { Bintang, KartuSoal, Kaki, Sapa, Svg, TopBar, Mentor, useGame } from '../ui.tsx';

export function Sambut() {
  const { go } = useGame();
  return (
    <>
      <section className="hero" style={{ flex: 1, justifyContent: 'center', paddingBottom: 28 }}>
        <Svg html={G.syamsi(130)} />
        <h1>Alsyams Math Quest</h1>
        <p style={{ fontSize: 18 }}>Petualangan matematika dari Pulau Hitung sampai Puncak Kalkulus, untuk SD, SMP, dan SMA.</p>
        <div style={{ width: 'min(100%,360px)' }}>
          <Svg html={G.peta({ pin: true }).replace('<svg ', '<svg style="width:100%;height:auto;max-height:42vh" ')} style={{ display: 'block' }} />
        </div>
        <button className="btn wide" style={{ maxWidth: 360 }} onClick={() => go('kenalan')} autoFocus>Mulai petualangan</button>
      </section>
      <Kaki />
    </>
  );
}

export function Kenalan() {
  const { go } = useGame();
  const [nama, setNama] = useState('');
  const [kelas, setKelas] = useState<number | null>(null);
  const [mode, setMode] = useState<Mode | null>(null);
  const opsi = <T,>(cur: T | null, val: T, set: (v: T) => void, label: string, small?: string) => (
    <button className="opt" aria-pressed={cur === val} onClick={() => set(val)}>{label}{small ? <small>{small}</small> : null}</button>
  );
  return (
    <>
      <div className="wrap">
        <Sapa>Halo, aku Syamsi! Aku akan menemanimu berpetualang. Kenalan dulu, yuk.</Sapa>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <label htmlFor="nama"><h3>Nama panggilanmu</h3></label>
          <input id="nama" className="field" maxLength={20} autoComplete="off" placeholder="Misalnya Dina" value={nama} onChange={(e) => setNama(e.target.value)} />
          <h3>Kelas berapa?</h3>
          <div className="opts" style={{ gridTemplateColumns: 'repeat(4,minmax(0,1fr))' }}>{[1, 2, 3, 4, 5, 6, 7, 8].map((k) => <span key={k} style={{ display: 'contents' }}>{opsi(kelas, k, setKelas, 'Kelas ' + k)}</span>)}</div>
          <p className="muted small">Prototipe ini berisi Pulau 1 (kelas 1–2), Pulau 2 (kelas 3–4), Pulau 3 (kelas 5–6), Pulau 4 (kelas 7), dan Pulau 5 (kelas 8). Pulau untuk kelas 9 sampai SMA menyusul.</p>
          <h3>Kurikulum</h3>
          <div className="opts">
            {opsi<Mode>(mode, 'nasional', setMode, 'Nasional', 'Kurikulum Merdeka')}
            {opsi<Mode>(mode, 'cambridge', setMode, 'Cambridge', 'Stage 1–8')}
            {opsi<Mode>(mode, 'gabungan', setMode, 'Gabungan', 'Keduanya')}
          </div>
          <p className="muted small">Mode hanya mengubah level mana yang wajib. Level bonus Cambridge wajib di mode Cambridge dan Gabungan.</p>
        </div>
        <button className="btn wide" disabled={!kelas || !mode} onClick={() => go('minat', { nama: nama.trim().slice(0, 20), kelas, mode })}>Lanjut</button>
      </div>
      <Kaki />
    </>
  );
}

const MINAT = [
  { id: 'game', label: 'Membuat game', ic: 'game' },
  { id: 'usaha', label: 'Berjualan', ic: 'shop' },
  { id: 'seni', label: 'Menggambar', ic: 'brush' },
  { id: 'sains', label: 'Meneliti alam', ic: 'leaf' },
];
export const labelMinat = (id: string) => MINAT.find((m) => m.id === id)?.label ?? 'belum dipilih';

export function Minat() {
  const { ubah, go, data } = useGame();
  const pilih = (id: string) => {
    ubah((S) => {
      S.profil = { nama: String(data.nama ?? ''), kelas: Number(data.kelas), mode: data.mode as Mode, minat: id };
      S.set.bacakan = Number(data.kelas) === 1;
    });
    go('tesIntro');
  };
  return (
    <>
      <div className="wrap">
        <Sapa>Kamu paling suka yang mana? Ceritanya nanti kusesuaikan.</Sapa>
        <div className="opts" style={{ gridTemplateColumns: 'repeat(2,minmax(0,1fr))' }}>
          {MINAT.map((m) => (
            <button key={m.id} className="opt" style={{ minHeight: 120, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, textAlign: 'center' }} onClick={() => pilih(m.id)}>
              <Svg html={G.icon(m.ic, 44)} />{m.label}
            </button>
          ))}
        </div>
      </div>
      <Kaki />
    </>
  );
}

export function TesIntro() {
  const { go, ubah } = useGame();
  return (
    <>
      <div className="wrap center">
        <Svg html={G.syamsi(110)} />
        <h2>Tes kecil dulu, ya</h2>
        <p>Ini bukan ulangan. Ada lima bidang: Bilangan, Aljabar, Pengukuran, Geometri, serta Data dan Peluang. Jawab sebisanya, supaya aku tahu dari mana kamu mulai di setiap bidang.</p>
        <p className="muted small">Paling banyak 34 soal, biasanya sekitar 15 sampai 20.</p>
        <button className="btn wide" onClick={() => go('tes')} autoFocus>Mulai tes</button>
        <button className="link" onClick={() => { ubah((S) => { S.tes = { mulai: 1, lewat: true }; }); go('dunia'); }}>Lewati, mulai dari awal</button>
      </div>
      <Kaki />
    </>
  );
}

export function TesPenempatan() {
  const { S, ubah, go, bacakan } = useGame();
  const kelas = S.profil?.kelas ?? 1;
  const [zi, setZi] = useState(0);
  const [tes, setTes] = useState(() => E.tesBaru(kelas, E.ELEMEN[0].id));
  const [q, setQ] = useState(() => E.tesSoal(tes));
  const [pilih, setPilih] = useState<number | null>(null);
  const [dijawab, setDijawab] = useState(false);
  const [pesan, setPesan] = useState('');
  const [n, setN] = useState(0);
  const [hasil, setHasil] = useState<Partial<Record<E.ZonaId, number>>>({});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { bacakan(q.say || q.prompt); }, [q]);

  const jawab = (i: number) => {
    if (dijawab) return;
    const benar = q.choices[i].v === q.answer;
    setDijawab(true); setPilih(benar ? i : null);
    E.tesJawab(tes, benar);
    const pindah = tes.selesai && zi + 1 < E.ELEMEN.length;
    setPesan((benar ? 'Bagus!' : 'Tidak apa-apa. Kita lanjut, ya.') + (pindah ? ' Berikutnya bidang ' + E.ELEMEN[zi + 1].nama + '.' : ''));
  };
  const lanjut = () => {
    const ulang = () => { setDijawab(false); setPilih(null); setPesan(''); setN(n + 1); };
    if (!tes.selesai) { setQ(E.tesSoal(tes)); ulang(); return; }
    const h = { ...hasil, [tes.zona]: E.tesHasil(tes).lulusSampai };
    setHasil(h);
    if (zi + 1 < E.ELEMEN.length) {
      const t2 = E.tesBaru(kelas, E.ELEMEN[zi + 1].id);
      setZi(zi + 1); setTes(t2); setQ(E.tesSoal(t2)); ulang();
      return;
    }
    ubah((S2) => {
      for (const z of E.ELEMEN) {
        const T = E.tangga(z.id);
        for (let k = 0; k < (h[z.id] ?? 0); k++) S2.nodes[T[k]] = { ...(S2.nodes[T[k]] ?? { bintang: 0, main: 0 }), tes: true };
      }
      S2.tes = { mulai: (h.bilangan ?? 0) + 1, tanggal: today(), zona: Object.fromEntries(E.ELEMEN.map((z) => [z.id, (h[z.id] ?? 0) + 1])) };
      // Buka pulau tertinggi tempat salah satu bidang mulai, dan zona bidang itu.
      const pulauMulai = (z: E.InfoZona) => { const id = E.tangga(z.id)[h[z.id] ?? 0]; return id ? E.ZONA_BY[E.NODE[id].zona].pulau : E.PULAU_ISI.length; };
      const tertinggi = Math.max(...E.ELEMEN.map(pulauMulai));
      if (tertinggi > 1) { const z = E.ELEMEN.find((x) => pulauMulai(x) === tertinggi)!; S2.pulau = tertinggi; S2.zona = E.ZONA.find((x) => x.pulau === tertinggi && x.elemen === z.id)!.id; }
      cekLencana(S2);
    });
    go('tesHasil', { hasil: h });
  };
  return (
    <>
      <TopBar />
      <div className="wrap">
        <div className="lvtop"><h3>Tes penempatan · {E.ELEMEN[zi].nama}</h3><span className="muted" style={{ marginLeft: 'auto' }}>Soal {n + 1}</span></div>
        <KartuSoal key={n} q={q} kunci={dijawab} benar={pilih} onJawab={jawab} />
      </div>
      <Mentor pesan={pesan || 'Pilih jawaban yang menurutmu benar.'}>
        {dijawab ? <button className="btn" onClick={lanjut} autoFocus>Lanjut</button> : null}
      </Mentor>
    </>
  );
}

export function TesHasil() {
  const { go, data } = useGame();
  const hasil = (data.hasil as Partial<Record<E.ZonaId, number>>) ?? {};
  const semua = E.ELEMEN.every((z) => (hasil[z.id] ?? 0) >= E.tangga(z.id).length);
  return (
    <>
      <div className="wrap">
        <Sapa mood="wow">{semua ? 'Wah, semua level di lima bidang sudah kamu kuasai!' : 'Terima kasih! Setiap bidang punya titik mulainya sendiri, bisa di pulau yang berbeda. Lihat di bawah, ya.'}</Sapa>
        <div className="card">
          <h3>Peta kekuatan</h3>
          <div className="list" style={{ marginTop: 10 }}>
            {E.ELEMEN.map((z) => {
              const lulus = hasil[z.id] ?? 0, T = E.tangga(z.id), id = T[lulus];
              const pulau = id ? E.PULAU_ISI[E.ZONA_BY[E.NODE[id].zona].pulau - 1].nama : '';
              return (
                <div key={z.id} style={{ flexDirection: 'column', alignItems: 'stretch', gap: 2 }}>
                  <span style={{ display: 'flex', justifyContent: 'space-between' }}><span>{z.nama}</span><span style={{ display: 'flex', gap: 2 }}><Bintang n={Math.round((lulus / T.length) * 3)} size={18} /></span></span>
                  <span className="small muted" style={{ fontWeight: 600 }}>{id ? 'Mulai dari ' + E.NODE[id].title + ' di ' + pulau : 'Semua level sudah dikuasai'}</span>
                </div>
              );
            })}
          </div>
        </div>
        <button className="btn wide" onClick={() => go('dunia')} autoFocus>Lihat peta petualangan</button>
      </div>
      <Kaki />
    </>
  );
}
