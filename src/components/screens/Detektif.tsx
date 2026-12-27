'use client';
import { useEffect, useMemo, useState } from 'react';
import * as G from '@/lib/gfx.ts';
import * as E from '@/lib/engine.ts';
import type { HasilSoal, NodeId, Soal } from '@/lib/engine.ts';
import { SOAL_LATIHAN, contohPola, daftarKasus, infoPola, latihanPola, polaDari, selesaiLatihan, tertangkap } from '@/lib/pola.ts';
import { catatJawaban } from '@/lib/rapor.ts';
import { kembangApi, rayakanBenar } from '@/lib/perayaan.ts';
import { Kaki, KartuSoal, Kembali, Mentor, Svg, TopBar, useGame } from '../ui.tsx';
import { TINGKAT } from './Level.tsx';

const tgl = (s: string) => { const [, m, d] = s.split('-').map(Number); return d + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][m - 1]; };

/** Kantor Detektif: jebakan yang sedang sering menipu, dan yang sudah ditangkap. */
export function Detektif() {
  const { S, go } = useGame();
  const kasus = daftarKasus(S), beres = tertangkap(S);
  return (
    <>
      <TopBar />
      <div className="wrap">
        <Kembali ke={() => go('dunia')} judul="Kantor Detektif" />
        <div className="card kantor">
          <Svg className="tokoh" html={G.detektif(132, kasus.length ? 'senyum' : 'riang')} />
          <div>
            <h2>{kasus.length ? (kasus.length === 1 ? 'Ada 1 kasus' : 'Ada ' + kasus.length + ' kasus') : 'Semua aman!'}</h2>
            <p>{kasus.length ? 'Jebakan ini beberapa kali menipumu. Bukan kamu yang salah, jebakannya memang licik. Yuk kita tangkap!'
              : 'Belum ada jebakan yang sering menipumu. Kalau jebakan yang sama menipu tiga kali, kasusnya muncul di sini.'}</p>
          </div>
        </div>
        {kasus.slice(0, 3).map((k) => (
          <article key={k.pola.id} className={'card kasus z-' + k.pola.bidang}>
            <div className="kasus-atas">
              <h3>{k.pola.nama}</h3>
              <span className="jejak" role="img" aria-label={'Menipu ' + k.kena + ' kali dari ' + k.dari + ' kesempatan'}>
                {Array.from({ length: k.dari }, (_, i) => <i key={i} className={i < k.kena ? 'kena' : ''} />)}
              </span>
            </div>
            <p>{k.pola.tipu}</p>
            <p className="small muted">Menipu {k.kena} kali dari {k.dari} kesempatan terakhir, terakhir di {E.NODE[k.nodes[0]].title}.{k.muncul ? ' Pernah tertangkap, tapi muncul lagi.' : ''}</p>
            <button className="btn" onClick={() => go('latihan', { pola: k.pola.id })}>Selidiki</button>
          </article>
        ))}
        {kasus.length > 3 ? <p className="muted small tengah">{kasus.length - 3} kasus lain menunggu. Satu per satu saja, tidak perlu buru-buru.</p> : null}
        {beres.length ? (
          <div className="card">
            <h2 className="h3">Jebakan yang sudah kamu tangkap</h2>
            <ul className="tangkapan">{beres.map((b) => <li key={b.pola.id}><Svg html={G.icon('check', 20, 'var(--ok)')} /><span><b>{b.pola.nama}</b><small>{b.pola.trik}</small></span><time dateTime={b.tanggal}>{tgl(b.tanggal)}</time></li>)}</ul>
          </div>
        ) : null}
      </div>
      <Kaki />
    </>
  );
}

const isi = (c: E.Pilihan) => (c.gambar ? <span className="jgambar" role="img" aria-label={c.label}><Svg html={G.visual(c.gambar)} /></span> : <b>{c.label}</b>);

/** Latihan untuk satu jebakan: lihat buktinya, pelajari triknya, lalu lima soal yang semuanya memuat jebakan itu. */
export function Latihan() {
  const { S, ubah, go, data, bacakan } = useGame();
  const id = String(data.pola ?? ''), P = infoPola(id), dari = data.node as NodeId | undefined;
  const [bukti] = useState(() => (P ? contohPola(S, id, dari) : null));
  const [soal, setSoal] = useState<Soal[]>([]);
  const [tahap, setTahap] = useState<'bukti' | 'main' | 'akhir'>('bukti');
  const [i, setI] = useState(0);
  const [hasil, setHasil] = useState<HasilSoal[]>([]);
  const [cur, setCur] = useState<HasilSoal>({ pertamaBenar: null, petunjuk: 0, selesai: false });
  const [salah, setSalah] = useState<number[]>([]);
  const [benar, setBenar] = useState<number | null>(null);
  const [tier, setTier] = useState(0);
  const [pesan, setPesan] = useState('');
  const [tangkap, setTangkap] = useState(false);
  const q = soal[i], n = useMemo(() => hasil.filter((h) => h.pertamaBenar).length, [hasil]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (tahap === 'main' && q) bacakan(q.say || q.prompt); }, [tahap, i]);
  if (!P || !bukti) return (
    <><TopBar /><div className="wrap"><Kembali ke={() => go('detektif')} judul="Kantor Detektif" /><p className="card">Kasus ini belum punya soal latihan. Kembali lagi setelah bermain beberapa level.</p></div><Kaki /></>
  );
  const AWAL = 'Awas, ada jebakan di setiap soal. Ingat triknya!';
  const bersih = () => { setCur({ pertamaBenar: null, petunjuk: 0, selesai: false }); setSalah([]); setBenar(null); setTier(0); setPesan(AWAL); };
  const mulai = () => { setSoal(latihanPola(S, id, dari)); setI(0); setHasil([]); bersih(); setTahap('main'); };
  const jawab = (idx: number, el: Element) => {
    if (cur.selesai || salah.includes(idx)) return;
    const c = q.choices[idx];
    if (cur.pertamaBenar === null) ubah((S2) => { catatJawaban(S2, q, idx); });
    if (c.v === q.answer) {
      const h: HasilSoal = { ...cur, pertamaBenar: cur.pertamaBenar ?? true, selesai: true };
      h.xp = E.xpSoal(h);
      setCur(h); setBenar(idx);
      let runtun = 0;
      if (h.pertamaBenar) for (const x of [...hasil, h].reverse()) { if (!x.pertamaBenar) break; runtun++; }
      rayakanBenar(runtun, el);
      setPesan(h.pertamaBenar ? 'Jebakannya tidak mempan! +' + h.xp + ' XP' : 'Betul. Sekarang kamu tahu cara lolosnya. +' + h.xp + ' XP');
    } else {
      const sama = polaDari(q.node, c.why) === id;
      setCur({ ...cur, pertamaBenar: false }); setSalah([...salah, idx]);
      setPesan(sama ? 'Itu dia jebakannya! ' + P.trik : c.why ?? 'Belum tepat.');
    }
  };
  const petunjuk = () => { const t = tier + 1; setTier(t); setCur({ ...cur, petunjuk: Math.max(cur.petunjuk, t) }); setPesan(q.hints[t - 1]); bacakan(q.hints[t - 1]); };
  const lanjut = () => {
    const semua = [...hasil, cur];
    setHasil(semua);
    if (i + 1 < soal.length) { setI(i + 1); bersih(); return; }
    let dapat = false;
    ubah((S2) => { S2.xp += semua.reduce((s, h) => s + (h.xp || 0), 0); dapat = selesaiLatihan(S2, id, semua.filter((h) => h.pertamaBenar).length, semua.length); });
    if (dapat) kembangApi('besar');
    setTangkap(dapat); setTahap('akhir');
  };

  if (tahap === 'bukti') return (
    <>
      <TopBar />
      <div className="wrap">
        <Kembali ke={() => go('detektif')} judul={P.nama} />
        <div className={'card bukti z-' + P.bidang}>
          <h2 className="h3">Begini cara jebakannya bekerja</h2>
          <p>{P.tipu}</p>
          <div className="contoh">
            <p className="tanya">{bukti.q.prompt.replaceAll('__', '…')}</p>
            {bukti.q.visual ? <div className="vis"><Svg html={G.visual(bukti.q.visual)} /></div> : null}
            <div className="banding">
              <div className="no"><small>Jawaban jebakan</small>{isi(bukti.jebak)}<p>{bukti.jebak.why}</p></div>
              <div className="ok"><small>Jawaban yang benar</small>{isi(bukti.benar)}</div>
            </div>
          </div>
        </div>
        <div className="card trik"><Svg html={G.detektif(92, 'riang')} /><div><h2 className="h3">Triknya</h2><p>{P.trik}</p></div></div>
        <button className="btn wide" onClick={mulai}>Tangkap jebakannya</button>
        <p className="muted small tengah">{SOAL_LATIHAN} soal, semuanya memuat jebakan ini. Benar 4 berarti tertangkap.</p>
      </div>
      <Kaki />
    </>
  );
  if (tahap === 'akhir') return (
    <>
      <TopBar />
      <div className="wrap center rayakan" data-b={tangkap ? 3 : 1}>
        <Svg html={G.detektif(170, tangkap ? 'riang' : 'senyum')} />
        <h2>{tangkap ? 'Jebakan tertangkap!' : 'Jebakan ini masih licin'}</h2>
        <div className="skor" aria-label={n + ' dari ' + hasil.length + ' benar'}>{hasil.map((h, k) => <i key={k} className={h.pertamaBenar ? 'ok' : 'no'} />)}</div>
        <p style={{ fontSize: 20, fontWeight: 800 }}>{n} dari {hasil.length} benar di percobaan pertama</p>
        <p>{tangkap ? P.nama + ' tidak bisa menipumu lagi. Kalau ia muncul lagi, kita tangkap lagi.' : 'Tidak apa-apa, jebakan yang bagus memang susah ditangkap. Ingat triknya: ' + P.trik}</p>
        <div className="row" style={{ justifyContent: 'center' }}>
          {tangkap ? <><button className="btn alt" onClick={() => go('detektif')}>Kantor Detektif</button><button className="btn" onClick={() => go('dunia')} autoFocus>Ke peta</button></>
            : <><button className="btn alt" onClick={() => go('dunia')}>Nanti saja</button><button className="btn" onClick={mulai} autoFocus>Coba lagi</button></>}
        </div>
      </div>
      <Kaki />
    </>
  );
  return (
    <>
      <div className="wrap main">
        <div className="lvtop">
          <button className="ibtn" onClick={() => go('detektif')} aria-label="Berhenti dulu"><Svg html={G.icon('back')} /></button>
          <h1>{P.nama}</h1>
          <div className="dots" role="img" aria-label={'Soal ' + (i + 1) + ' dari ' + soal.length}>
            {soal.map((_, k) => { const h = hasil[k]; return <i key={k} className={h ? (h.pertamaBenar ? 'ok' : 'help') : k === i ? 'cur' : ''} />; })}
          </div>
        </div>
        <KartuSoal key={i} q={q} salah={salah} benar={benar} kunci={cur.selesai} hintVis={tier >= 3} onJawab={jawab} />
      </div>
      <Mentor pesan={pesan} mood={cur.selesai ? 'riang' : undefined} label={tier && !cur.selesai ? TINGKAT[tier - 1] : undefined}>
        {cur.selesai
          ? <button className="btn" onClick={lanjut} autoFocus>{i + 1 >= soal.length ? 'Lihat hasil' : 'Soal berikutnya'}</button>
          : tier < 5 ? <button className="btn alt" onClick={petunjuk}>Petunjuk {tier + 1} dari 5</button> : <button className="btn alt" disabled>Petunjuk habis</button>}
      </Mentor>
    </>
  );
}
