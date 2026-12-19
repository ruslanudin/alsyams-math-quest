'use client';
import { useEffect, useState } from 'react';
import * as G from '@/lib/gfx.ts';
import * as E from '@/lib/engine.ts';
import { MAIN, today, type Mode } from '@/lib/store.ts';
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
          <div className="opts">{opsi(kelas, 1, setKelas, 'Kelas 1')}{opsi(kelas, 2, setKelas, 'Kelas 2')}</div>
          <p className="muted small">Prototipe ini baru berisi Pulau 1 untuk kelas 1 dan 2. Pulau untuk kelas 3 sampai 12 menyusul.</p>
          <h3>Kurikulum</h3>
          <div className="opts">
            {opsi<Mode>(mode, 'nasional', setMode, 'Nasional', 'Kurikulum Merdeka')}
            {opsi<Mode>(mode, 'cambridge', setMode, 'Cambridge', 'Primary Stage 1–2')}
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
        <p>Ini bukan ulangan. Jawab sebisanya, supaya aku tahu dari mana kamu mulai. Paling banyak 12 soal.</p>
        <button className="btn wide" onClick={() => go('tes')} autoFocus>Mulai tes</button>
        <button className="link" onClick={() => { ubah((S) => { S.tes = { mulai: 1, lewat: true }; }); go('dunia'); }}>Lewati, mulai dari awal</button>
      </div>
      <Kaki />
    </>
  );
}

export function TesPenempatan() {
  const { S, ubah, go, bacakan } = useGame();
  const [tes] = useState(() => E.tesBaru(S.profil?.kelas ?? 1));
  const [q, setQ] = useState(() => E.soal(MAIN[tes.level - 1]));
  const [pilih, setPilih] = useState<number | null>(null);
  const [dijawab, setDijawab] = useState(false);
  const [pesan, setPesan] = useState('');
  const [n, setN] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { bacakan(q.say || q.prompt); }, [q]);

  const jawab = (i: number) => {
    if (dijawab) return;
    const benar = q.choices[i].v === q.answer;
    setDijawab(true); setPilih(benar ? i : null);
    setPesan(benar ? 'Bagus!' : 'Tidak apa-apa. Kita lanjut, ya.');
    E.tesJawab(tes, benar);
  };
  const lanjut = () => {
    if (!tes.selesai) {
      const s = E.soal(MAIN[tes.level - 1]);
      setQ(s); setDijawab(false); setPilih(null); setPesan(''); setN(n + 1);
      return;
    }
    const h = E.tesHasil(tes);
    ubah((S2) => {
      for (let k = 0; k < h.lulusSampai; k++) {
        const id = MAIN[k];
        S2.nodes[id] = { ...(S2.nodes[id] ?? { bintang: 0, main: 0 }), tes: true };
      }
      S2.tes = { mulai: h.mulai, tanggal: today() };
    });
    go('tesHasil', { lulusSampai: h.lulusSampai });
  };
  return (
    <>
      <TopBar />
      <div className="wrap">
        <div className="lvtop"><h3>Tes penempatan</h3><span className="muted" style={{ marginLeft: 'auto' }}>Soal {n + 1}</span></div>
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
  const lulus = Number(data.lulusSampai ?? 0);
  const kuat = Math.round((lulus / 6) * 3);
  return (
    <>
      <div className="wrap">
        <Sapa mood="wow">{lulus >= 6 ? 'Wah, semua level Bilangan sudah kamu kuasai! Misi Warung Mini sudah terbuka.' : 'Terima kasih! Kamu mulai dari ' + E.NODE[MAIN[lulus]].title + '.'}</Sapa>
        <div className="card">
          <h3>Peta kekuatan</h3>
          <div className="list" style={{ marginTop: 10 }}>
            <div><span>Bilangan</span><span style={{ display: 'flex', gap: 2 }}><Bintang n={kuat} size={18} /></span></div>
            {['Aljabar', 'Pengukuran', 'Geometri', 'Data dan Peluang'].map((z) => <div key={z}><span>{z}</span><span className="muted small">belum dites</span></div>)}
          </div>
        </div>
        <div className="card">
          <h3>Zona Bilangan</h3>
          {MAIN.map((id, i) => (
            <div key={id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0' }}>
              {i < lulus ? <Svg html={G.icon('check', 22, 'var(--ok)')} /> : <span style={{ width: 22 }} />}
              <span style={{ flex: 1, fontWeight: i === lulus ? 800 : 600 }}>{E.NODE[id].title}</span>
              {i === lulus ? <span className="chip" style={{ background: 'var(--sun)', color: '#3b2600' }}>Mulai di sini</span> : null}
            </div>
          ))}
        </div>
        <button className="btn wide" onClick={() => go('dunia')} autoFocus>Lihat peta petualangan</button>
      </div>
      <Kaki />
    </>
  );
}
