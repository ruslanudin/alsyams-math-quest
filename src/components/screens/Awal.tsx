'use client';
import { useEffect, useState } from 'react';
import * as G from '@/lib/gfx.ts';
import * as E from '@/lib/engine.ts';
import { cekLencana, today, type Mode } from '@/lib/store.ts';
import { Bintang, KartuSoal, Kaki, Sapa, Svg, Mentor, useGame } from '../ui.tsx';

/** Bingkai layar perkenalan: langit, laut, dan jejak langkah supaya anak tahu sudah sampai mana. */
function Bingkai({ langkah, children }: { langkah: 1 | 2 | 3; children: React.ReactNode }) {
  const { go, data } = useGame();
  return (
    <>
      <div className="wrap awal">
        <div className="lvtop">
          <button className="ibtn" onClick={() => (langkah === 2 ? go('kenalan', data) : go('sambut'))} aria-label="Kembali"><Svg html={G.icon('back')} /></button>
          <div className="dots" role="img" aria-label={'Langkah ' + langkah + ' dari 3'}>{[1, 2, 3].map((k) => <i key={k} className={k < langkah ? 'ok' : k === langkah ? 'cur' : ''} />)}</div>
        </div>
        {children}
      </div>
      <Kaki />
    </>
  );
}

export function Kenalan() {
  const { go, data } = useGame();
  const [nama, setNama] = useState(String(data.nama ?? ''));
  const [kelas, setKelas] = useState<number | null>(data.kelas ? Number(data.kelas) : null);
  const [mode, setMode] = useState<Mode | null>((data.mode as Mode) ?? null);
  const jenjang = [{ j: 'SD', k: [1, 2, 3, 4, 5, 6] }, { j: 'SMP', k: [7, 8] }];
  const kur: [Mode, string, string][] = [['nasional', 'Nasional', 'Kurikulum Merdeka'], ['cambridge', 'Cambridge', 'Stage 1–8'], ['gabungan', 'Gabungan', 'Keduanya']];
  return (
    <Bingkai langkah={1}>
      <h1 className="sr">Kenalan dengan Syamsi</h1>
      <Sapa>Halo, aku Syamsi! Aku akan menemanimu berlayar. Kenalan dulu, yuk.</Sapa>
      <div className="card form">
        <div className="bagian">
          <label htmlFor="nama"><h2 className="h3">Nama panggilanmu</h2></label>
          <input id="nama" className="field" maxLength={20} autoComplete="off" placeholder="Misalnya Dina" value={nama} onChange={(e) => setNama(e.target.value)} />
        </div>
        <div className="bagian">
          <h2 className="h3">Kelas berapa?</h2>
          <div className="kelas">
            {jenjang.map(({ j, k }) => (
              <div key={j} className={'jenjang ' + j} role="group" aria-label={'Jenjang ' + j}><span>{j}</span>
                {k.map((n) => <button key={n} className="opt" aria-pressed={kelas === n} onClick={() => setKelas(n)}><small>Kelas </small>{n}</button>)}
              </div>
            ))}
          </div>
          <p className="muted small" aria-live="polite">{kelas ? 'Pulau untuk kelasmu: ' + E.PULAU_ISI[E.pulauKelas(kelas) - 1].nama + '. Tes singkat nanti bisa menggeser titik mulaimu.' : 'Pulau untuk kelas 9 sampai SMA segera hadir.'}</p>
        </div>
        <div className="bagian">
          <h2 className="h3">Kurikulum</h2>
          <div className="opts tiga">
            {kur.map(([v, t, d]) => <button key={v} className="opt" aria-pressed={mode === v} onClick={() => setMode(v)}>{t}<small>{d}</small></button>)}
          </div>
          <p className="muted small">Kurikulum hanya mengubah level yang wajib. Level bonus Cambridge wajib di pilihan Cambridge dan Gabungan.</p>
        </div>
        <button className="btn wide" disabled={!kelas || !mode} onClick={() => go('minat', { nama: nama.trim().slice(0, 20), kelas, mode })}>Lanjut</button>
        {!kelas || !mode ? <p className="muted small tengah">Pilih kelas dan kurikulum untuk melanjutkan.</p> : null}
      </div>
    </Bingkai>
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
    <Bingkai langkah={2}>
      <h1 className="sr">Pilih kesukaanmu</h1>
      <Sapa>Salam kenal{data.nama ? ', ' + String(data.nama) : ''}! Kamu paling suka yang mana?</Sapa>
      <div className="minat">
        {MINAT.map((m, i) => (
          <button key={m.id} className={'opt m' + (i + 1)} onClick={() => pilih(m.id)}>
            <Svg html={G.icon(m.ic, 44)} />{m.label}
          </button>
        ))}
      </div>
    </Bingkai>
  );
}

export function TesIntro() {
  const { go, ubah } = useGame();
  return (
    <Bingkai langkah={3}>
      <div className="card center tesintro">
        <Svg html={G.syamsi(140)} />
        <h1>Tes kecil dulu, ya</h1>
        <p>Ini bukan ulangan. Jawab sebisanya, supaya aku tahu dari mana kamu mulai di setiap bidang.</p>
        <ul className="bidang">{E.ELEMEN.map((z) => <li key={z.id} className={'z-' + z.id}><Svg html={G.lencana(z.id, 44)} />{z.nama}</li>)}</ul>
        <button className="btn wide" onClick={() => go('tes')} autoFocus>Mulai tes</button>
        <p className="muted small">Biasanya 15 sampai 20 soal, paling banyak 34.</p>
        <button className="link" onClick={() => { ubah((S) => { S.tes = { mulai: 1, lewat: true }; }); go('dunia'); }}>Lewati, mulai dari awal</button>
      </div>
    </Bingkai>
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
      <div className="wrap main">
        <div className="lvtop"><h1>{E.ELEMEN[zi].nama}</h1><div className="dots" role="img" aria-label={'Bidang ' + (zi + 1) + ' dari ' + E.ELEMEN.length}>{E.ELEMEN.map((z, k) => <i key={z.id} className={k < zi ? 'ok' : k === zi ? 'cur' : ''} />)}</div><span className="muted small">Soal {n + 1}</span></div>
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
      <div className="wrap awal">
        <Sapa mood="riang">{semua ? 'Wah, semua level di lima bidang sudah kamu kuasai!' : 'Terima kasih! Setiap bidang punya titik mulainya sendiri, bisa di pulau yang berbeda. Lihat di bawah, ya.'}</Sapa>
        <div className="card">
          <h1 className="h3">Peta kekuatan</h1>
          <div className="list kuat" style={{ marginTop: 10 }}>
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
