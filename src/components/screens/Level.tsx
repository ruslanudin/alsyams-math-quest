'use client';
import { useEffect, useRef, useState } from 'react';
import * as G from '@/lib/gfx.ts';
import * as E from '@/lib/engine.ts';
import type { HasilSoal, NodeId, Soal } from '@/lib/engine.ts';
import { LENCANA, SOAL_PER_LEVEL, cekLencana, misiTerbuka, terbuka } from '@/lib/store.ts';
import { infoPola, kasusAktif } from '@/lib/pola.ts';
import { BEKAL } from '@/lib/bekal.ts';
import { catatJawaban, catatKuasai } from '@/lib/rapor.ts';
import { kembangApi, rayakanBenar } from '@/lib/perayaan.ts';
import { bagian, tahapKampung, warnaLayar, type Elemen } from '@/lib/kampung.ts';
import { gambarBagian } from '@/lib/seniKampung.ts';
import { Bintang, KartuSoal, Kaki, Mentor, Svg, useGame } from '../ui.tsx';

const PUJI = ['Hebat!', 'Tepat sekali!', 'Keren!', 'Mantap!', 'Pintar!', 'Betul!'];
const AWAL = 'Coba dulu dengan caramu. Kalau buntu, ada lima petunjuk untukmu.';
export const TINGKAT = ['Baca ulang', 'Pertanyaan pancingan', 'Ganti cara melihat', 'Langkah pertama bersama', 'Contoh kembar'];

export function Level() {
  const { S, ubah, go, data, bacakan } = useGame();
  const node = data.node as NodeId;
  const N = E.NODE[node];
  const prompts = useRef(new Set<string>());
  const kasus = useRef<string | null>(null);
  const buat = (): Soal => {
    let q: Soal, coba = 0;
    const kunciSoal = (x: Soal) => x.prompt + JSON.stringify(x.visual);
    do { q = E.soal(node); coba++; } while (prompts.current.has(kunciSoal(q)) && coba < 15);
    prompts.current.add(kunciSoal(q));
    return q;
  };
  const [q, setQ] = useState<Soal>(buat);
  const [i, setI] = useState(0);
  const [hasil, setHasil] = useState<HasilSoal[]>([]);
  const [cur, setCur] = useState<HasilSoal>({ pertamaBenar: null, petunjuk: 0, selesai: false });
  const [salah, setSalah] = useState<number[]>([]);
  const [benar, setBenar] = useState<number | null>(null);
  const [tier, setTier] = useState(0);
  const [pesan, setPesan] = useState(AWAL);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { bacakan(q.say || q.prompt); }, [q]);

  const jawab = (idx: number, el: Element) => {
    if (cur.selesai || salah.includes(idx)) return;
    const c = q.choices[idx];
    if (cur.pertamaBenar === null) ubah((S2) => { kasus.current = catatJawaban(S2, q, idx) ?? kasus.current; });
    if (c.v === q.answer) {
      const h: HasilSoal = { ...cur, pertamaBenar: cur.pertamaBenar ?? true, selesai: true };
      h.xp = E.xpSoal(h);
      setCur(h); setBenar(idx);
      let runtun = 0;
      if (h.pertamaBenar) for (const x of [...hasil, h].reverse()) { if (!x.pertamaBenar) break; runtun++; }
      rayakanBenar(runtun, el);
      const beruntun = runtun >= 3 ? ' ' + runtun + ' benar beruntun!' : '';
      const p = PUJI[Math.floor(Math.random() * PUJI.length)] + beruntun + ' +' + h.xp + ' XP' + (salah.length ? '. Kamu tidak menyerah, itu penting.' : '');
      setPesan(p);
      bacakan(p.replace(/\+\d+ XP/, ''));
      ubah((S2) => {
        const st = S2.stat[node] ?? { soal: 0, pertama: 0, bantu: 0 };
        st.soal++; if (h.pertamaBenar) st.pertama++; if (h.petunjuk >= 4) st.bantu++;
        S2.stat[node] = st;
      });
    } else {
      setCur({ ...cur, pertamaBenar: false });
      setSalah([...salah, idx]);
      setPesan((c.why ?? 'Belum tepat.') + (tier < 5 ? ' Mau petunjuk?' : ''));
    }
  };
  const petunjuk = () => {
    if (tier >= 5 || cur.selesai) return;
    const t = tier + 1;
    setTier(t); setCur({ ...cur, petunjuk: Math.max(cur.petunjuk, t) });
    setPesan(q.hints[t - 1]); bacakan(q.hints[t - 1]);
  };
  const lanjut = () => {
    const semua = [...hasil, cur];
    if (i + 1 < SOAL_PER_LEVEL) {
      setHasil(semua); setI(i + 1); setQ(buat());
      setCur({ pertamaBenar: null, petunjuk: 0, selesai: false }); setSalah([]); setBenar(null); setTier(0);
      setPesan(AWAL);
      return;
    }
    const b = E.bintang(semua), xp = semua.reduce((s, h) => s + (h.xp || 0), 0);
    const hitungBuka = (S2: typeof S) => E.NODES.filter((n) => terbuka(S2, n.id)).length + (misiTerbuka(S2, 1) ? 1 : 0) + (misiTerbuka(S2, 2) ? 1 : 0);
    const sebelum = hitungBuka(S);
    const bidang = E.ZONA_BY[N.zona].elemen as Elemen, tahapLama = tahapKampung(S)[bidang];
    let lenc: string[] = [], sesudah = sebelum, tahap = tahapLama;
    ubah((S2) => {
      const n = S2.nodes[node] ?? { bintang: 0, tes: false, main: 0 };
      if (b >= 2 && n.bintang < 2) catatKuasai(S2, node);
      n.bintang = Math.max(n.bintang, b); n.main++;
      S2.nodes[node] = n; S2.xp += xp;
      lenc = cekLencana(S2);
      sesudah = hitungBuka(S2);
      tahap = tahapKampung(S2)[bidang];
    });
    go('levelAkhir', { node, b, xp, lenc, buka: sesudah > sebelum, benar: semua.filter((h) => h.pertamaBenar).length, kasus: kasus.current, tumbuh: tahap > tahapLama ? bidang : undefined });
  };

  return (
    <>
      <div className="wrap main">
        <div className="lvtop">
          <button className="ibtn" onClick={() => go('pulau', { zona: N.zona })} aria-label="Kembali ke pulau"><Svg html={G.icon('back')} /></button>
          <h1>{N.title}</h1>
          {BEKAL[node] ? <button className="chip tekan" onClick={() => go('bekal', { node })}>Bekal</button> : null}
          <div className="dots" role="img" aria-label={'Soal ' + (i + 1) + ' dari ' + SOAL_PER_LEVEL}>
            {Array.from({ length: SOAL_PER_LEVEL }, (_, k) => {
              const h = hasil[k];
              return <i key={k} className={h ? (h.pertamaBenar && h.petunjuk < 3 ? 'ok' : 'help') : k === i ? 'cur' : ''} />;
            })}
          </div>
        </div>
        <KartuSoal key={i} q={q} salah={salah} benar={benar} kunci={cur.selesai} hintVis={tier >= 3} onJawab={jawab} />
      </div>
      <Mentor pesan={pesan} mood={cur.selesai ? 'riang' : undefined} label={tier && !cur.selesai ? TINGKAT[tier - 1] : undefined}>
        {cur.selesai
          ? <button className="btn" onClick={lanjut} autoFocus>{i + 1 >= SOAL_PER_LEVEL ? 'Lihat hasil' : 'Soal berikutnya'}</button>
          : tier < 5 ? <button className="btn alt" onClick={petunjuk}>Petunjuk {tier + 1} dari 5</button> : <button className="btn alt" disabled>Petunjuk habis</button>}
      </Mentor>
    </>
  );
}

export function LevelAkhir() {
  const { S, go, data } = useGame();
  const jebak = typeof data.kasus === 'string' && kasusAktif(S, data.kasus) ? infoPola(data.kasus) : undefined;
  const tumbuh = bagian(String(data.tumbuh ?? ''));
  const node = data.node as NodeId, b = Number(data.b), lenc = (data.lenc as string[]) ?? [];
  useEffect(() => { if (b >= 2) kembangApi(b === 3 ? 'besar' : 'kecil'); }, [b]);
  const pesan = b === 3 ? 'Luar biasa! Kamu menjawab sendiri tanpa banyak bantuan.'
    : b === 2 ? 'Bagus! Level ini sudah kamu kuasai. Coba lagi untuk bintang ketiga: jawab tanpa petunjuk 4 dan 5.'
      : 'Kamu sudah menyelesaikan level ini. Butuh 4 dari 5 soal benar di percobaan pertama untuk membuka level berikutnya. Ayo coba lagi!';
  return (
    <>
      <div className="wrap center rayakan" data-b={b}>
        <Svg html={G.syamsi(150, b >= 2 ? 'riang' : 'senyum')} />
        <h2>{E.NODE[node].title}</h2>
        <div className="big-stars"><Bintang n={b} size={64} /></div>
        <p style={{ fontSize: 20, fontWeight: 800 }}>{String(data.benar)} dari {SOAL_PER_LEVEL} benar di percobaan pertama</p>
        <p className="chip"><Svg html={G.koin(18)} />+{String(data.xp)} XP</p>
        <p>{pesan}</p>
        {data.buka ? <p className="chip" style={{ background: 'var(--ok)', color: 'var(--onok)' }}>Tempat baru terbuka di peta!</p> : null}
        {lenc.map((k) => (
          <div key={k} className="badge"><Svg html={G.lencana(k, 48)} /><div>Lencana baru:<br />{LENCANA[k].nama}</div></div>
        ))}
        {tumbuh ? (
          <div className="badge temuan"><Svg className="gbrtumbuh" html={gambarBagian(tumbuh.id, tahapKampung(S)[tumbuh.id], warnaLayar(S))} /><div>Kampungmu tumbuh: {tumbuh.tahap[tahapKampung(S)[tumbuh.id]]}<span className="small">Dari level {tumbuh.bidang} yang kamu kuasai.</span></div><button className="kecil" onClick={() => go('kampung', { bagian: tumbuh.id })}>Lihat</button></div>
        ) : null}
        {jebak ? (
          <div className="badge temuan"><Svg html={G.detektif(64)} /><div>Kapten Syams menemukan {jebak.nama}<span className="small">Jebakan ini sudah beberapa kali menipumu.</span></div><button className="kecil" onClick={() => go('latihan', { pola: jebak.id })}>Selidiki</button></div>
        ) : null}
        <div className="row" style={{ justifyContent: 'center' }}>
          <button className="btn alt" onClick={() => go('level', { node })}>Main lagi</button>
          <button className="btn" onClick={() => go('pulau', { zona: E.NODE[node].zona })} autoFocus>Ke peta pulau</button>
        </div>
      </div>
      <Kaki />
    </>
  );
}
