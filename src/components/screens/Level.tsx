'use client';
import { useEffect, useRef, useState } from 'react';
import * as G from '@/lib/gfx.ts';
import * as E from '@/lib/engine.ts';
import type { HasilSoal, NodeId } from '@/lib/engine.ts';
import { SOAL_PER_LEVEL, cekLencana, kuasai, misiTerbuka, terbuka, lencanaDi } from '@/lib/store.ts';
import { tantangan } from '@/lib/gabungan.ts';
import { infoPola, kasusAktif } from '@/lib/pola.ts';
import { kelasGratis, kelasLevel, tamatBab, terbatas } from '@/lib/bab.ts';
import { misiTopik, polaLevel, tandaiRumah } from '@/lib/topik.ts';
import { catatHasil, catatJawaban, catatKuasai } from '@/lib/rapor.ts';
import { NAMA_CARA, kartu, namaKartu, periksaIsi, type Kartu } from '@/lib/ragam.ts';
import { kembangApi, rayakanBenar } from '@/lib/perayaan.ts';
import { bagian, tahapKampung, warnaLayar, type Elemen } from '@/lib/kampung.ts';
import { gambarBagian } from '@/lib/seniKampung.ts';
import { Bintang, KartuSoal, Kaki, Mentor, Svg, useGame } from '../ui.tsx';
import { KartuIsi, KartuTahap, Teman } from '../Ragam.tsx';
import sb from './Bekal.module.css';

const PUJI = ['Hebat!', 'Tepat sekali!', 'Keren!', 'Mantap!', 'Pintar!', 'Betul!'];
const AWAL = 'Coba dulu dengan caramu. Kalau buntu, ada petunjuk untukmu.';
export const TINGKAT = ['Baca ulang', 'Pertanyaan pancingan', 'Ganti cara melihat', 'Langkah pertama bersama', 'Contoh kembar'];

export function Level() {
  const { S, ubah, go, data, bacakan } = useGame();
  const node = data.node as NodeId;
  const N = E.NODE[node];
  const ada = useRef(new Set<string>());
  const kasus = useRef<string | null>(null);
  const [i, setI] = useState(0);
  const [k, setK] = useState<Kartu>(() => kartu(node, 0, ada.current));
  const [hasil, setHasil] = useState<HasilSoal[]>([]);
  const [cur, setCur] = useState<HasilSoal>({ pertamaBenar: null, petunjuk: 0, selesai: false });
  const [salah, setSalah] = useState<number[]>([]);
  const [meleset, setMeleset] = useState(0);
  const [benar, setBenar] = useState<number | null>(null);
  const [tier, setTier] = useState(0);
  const [langkah, setLangkah] = useState(0);
  const [pesan, setPesan] = useState(AWAL);
  const petunjukSoal = k.cara === 'tahap' ? [k.t.langkah[langkah].bantu] : k.q.hints;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { bacakan(k.cara === 'tahap' ? E.lisan(k.t.cerita + ' ' + k.t.langkah[0].tanya) : k.q.say || k.q.prompt); }, [k]);

  const tepat = (el: Element, tambahan = '', dibuka = false) => {
    const h: HasilSoal = { ...cur, petunjuk: dibuka ? 5 : cur.petunjuk, pertamaBenar: cur.pertamaBenar ?? true, selesai: true };
    h.xp = E.xpSoal(h);
    setCur(h);
    let runtun = 0;
    if (h.pertamaBenar) for (const x of [...hasil, h].reverse()) { if (!x.pertamaBenar) break; runtun++; }
    rayakanBenar(runtun, el);
    const beruntun = runtun >= 3 ? ' ' + runtun + ' benar beruntun!' : '';
    const p = PUJI[Math.floor(Math.random() * PUJI.length)] + beruntun + ' +' + h.xp + ' XP' + (meleset ? '. Kamu tidak menyerah, itu penting.' : '') + (tambahan ? (meleset ? ' ' : '. ') + tambahan : '');
    setPesan(p);
    bacakan(p.replace(/\+\d+ XP/, ''));
    ubah((S2) => {
      const st = S2.stat[node] ?? { soal: 0, pertama: 0, bantu: 0 };
      st.soal++; if (h.pertamaBenar) st.pertama++; if (h.petunjuk >= 4) st.bantu++;
      S2.stat[node] = st;
    });
  };
  const keliru = (kata: string) => {
    setCur({ ...cur, pertamaBenar: false });
    setMeleset(meleset + 1);
    setPesan(kata + (tier < petunjukSoal.length ? ' Mau petunjuk?' : ''));
  };
  /** Dicatat sekali per soal, dari jawaban pertama. `idx` menunjuk pilihan mesin soal, jadi jebakannya bisa dikenali. */
  const catat = (ok: boolean, idx = -1) => {
    if (cur.pertamaBenar !== null) return;
    ubah((S2) => {
      if (k.cara !== 'tahap' && idx >= 0 && (k.cara === 'pilih' || k.cara === 'isi')) kasus.current = catatJawaban(S2, k.q, idx) ?? kasus.current;
      else catatHasil(S2, node, ok);
    });
  };
  const jawab = (idx: number, el: Element) => {
    if (k.cara === 'tahap' || cur.selesai || salah.includes(idx)) return;
    const c = k.q.choices[idx], ok = c.v === k.q.answer;
    catat(ok, idx);
    if (ok) { setBenar(idx); tepat(el, k.cara === 'periksa' || k.cerita ? k.q.bahas : ''); }
    else { setSalah([...salah, idx]); keliru(c.why ?? 'Belum tepat.'); }
  };
  const kirim = (teks: string, el: Element): boolean => {
    if (k.cara !== 'isi' || cur.selesai) return false;
    const h = periksaIsi(k.q, teks);
    if (!h) { setPesan('Tulisannya belum lengkap. Periksa lagi angkanya.'); return false; }
    if (h.lunak) { setPesan(h.pesan); return false; }
    catat(h.benar, h.idx);
    if (h.benar) { setBenar(h.idx); tepat(el, k.cerita ? k.q.bahas : ''); return true; }
    if (h.idx >= 0 && !salah.includes(h.idx)) setSalah([...salah, h.idx]);
    keliru(h.pesan);
    return false;
  };
  const lihatPilihan = () => { if (k.cara === 'isi') { setK({ ...k, cara: 'pilih' }); setPesan('Ini pilihannya. Coret yang tidak mungkin dulu.'); } };
  const petunjuk = () => {
    if (tier >= petunjukSoal.length || cur.selesai) return;
    const t = tier + 1, h = petunjukSoal[t - 1];
    setTier(t); setCur({ ...cur, petunjuk: Math.max(cur.petunjuk, k.cara === 'tahap' || k.cara === 'alasan' ? Math.min(t, 2) : t) });
    setPesan(h); bacakan(E.lisan(h));
  };
  const lanjut = () => {
    const semua = [...hasil, cur];
    if (i + 1 < SOAL_PER_LEVEL) {
      setHasil(semua); setI(i + 1); setK(kartu(node, i + 1, ada.current));
      setCur({ pertamaBenar: null, petunjuk: 0, selesai: false }); setSalah([]); setMeleset(0); setBenar(null); setTier(0); setLangkah(0);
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
          <button className="ibtn" onClick={() => (terbatas(S) ? go('bab') : go('pulau', { zona: N.zona }))} aria-label={terbatas(S) ? 'Kembali ke Bab 1' : 'Kembali ke peta'}><Svg html={G.icon('back')} /></button>
          <h1>{N.title}</h1>
          <button className="chip tekan polos" onClick={() => go('bekal', { node })}>Bekal</button>
          <div className="dots" role="img" aria-label={'Soal ' + (i + 1) + ' dari ' + SOAL_PER_LEVEL}>
            {Array.from({ length: SOAL_PER_LEVEL }, (_, k) => {
              const h = hasil[k];
              return <i key={k} className={h ? (h.pertamaBenar && h.petunjuk < 3 ? 'ok' : 'help') : k === i ? 'cur' : ''} />;
            })}
          </div>
        </div>
        {k.cara === 'tahap' ? (
          <KartuTahap key={i} t={k.t} ke={langkah} selesai={cur.selesai} jenis={NAMA_CARA.tahap}
            onSalah={(p) => { catat(false); keliru(p); }}
            onLangkah={(p) => { setLangkah(langkah + 1); setTier(0); setPesan(p); bacakan(E.lisan(k.t.langkah[langkah + 1].tanya)); }}
            onBuka={() => { catat(false); setCur({ ...cur, pertamaBenar: false, petunjuk: 5 }); }}
            onSelesai={(el, dibuka) => { catat(true); tepat(el, k.t.akhir, dibuka); }} />
        ) : k.cara === 'isi' ? (
          <KartuIsi key={i} q={k.q} selesai={cur.selesai} hintVis={tier >= 3} jenis={namaKartu(k)!} onKirim={kirim} />
        ) : (
          <KartuSoal key={i} q={k.q} salah={salah} benar={benar} kunci={cur.selesai} hintVis={tier >= 3} jenis={namaKartu(k)} sisipan={k.teman ? <Teman {...k.teman} singkat={k.q.choices.length === 2} /> : undefined} onJawab={jawab} />
        )}
      </div>
      <Mentor pesan={pesan} mood={cur.selesai ? 'riang' : undefined} label={tier && !cur.selesai ? (petunjukSoal.length === 5 ? TINGKAT[tier - 1] : 'Petunjuk') : undefined}>
        {cur.selesai
          ? <button className="btn" onClick={lanjut} autoFocus>{i + 1 >= SOAL_PER_LEVEL ? 'Lihat hasil' : 'Soal berikutnya'}</button>
          : (
            <>
              {tier < petunjukSoal.length ? <button className="btn alt" onClick={petunjuk}>{petunjukSoal.length > 1 ? <>Petunjuk {tier + 1} dari {petunjukSoal.length}</> : 'Petunjuk'}</button> : k.cara === 'tahap' ? null : <button className="btn alt" disabled>Petunjuk habis</button>}
              {k.cara === 'isi' && meleset >= 2 ? <button className="btn alt" onClick={lihatPilihan}>Lihat pilihan</button> : null}
            </>
          )}
      </Mentor>
    </>
  );
}

/** Topik yang sama di tempat lain: bekal, jebakan, misi pulau, dan rumah. */
function TopikLanjut({ node, bekal }: { node: NodeId; bekal: boolean }) {
  const { S, ubah, go } = useGame();
  const [pola] = useState(() => polaLevel(node)), misi = misiTopik(node), buka = misi && misiTerbuka(S, misi.pulau), sudah = S.rumah?.[node], bab = terbatas(S);
  return (
    <section className={'card ' + sb.lanjutan}>
      <h2 className="h3">Topik ini berlanjut</h2>
      {bekal ? <div><span><b>Bekal Kapten</b>Contoh bergambar yang tidak dinilai.</span><button className="kecil" onClick={() => go('bekal', { node })}>Buka</button></div> : null}
      {pola && !bab ? <div><span><b>{pola.nama}</b>Jebakan yang sering bersembunyi di topik ini.</span><button className="kecil" onClick={() => go('latihan', { pola: pola.id, node })}>Tangkap</button></div> : null}
      {misi && !bab ? <div><span><b>{misi.nama}</b>Di misi ini kamu memakainya untuk {misi.untuk}.{buka ? '' : ' Misinya belum terbuka.'}</span>{buka ? <button className="kecil" onClick={() => go(LAYAR_MISI[misi.pulau - 1])}>Mainkan</button> : null}</div> : null}
      <div><span><b>Di rumah</b>{E.NODE[node].rumah}</span><button className="kecil" aria-pressed={!!sudah} onClick={() => ubah((x) => tandaiRumah(x, node))}>{sudah ? 'Sudah dicoba' : 'Tandai'}</button></div>
    </section>
  );
}
const LAYAR_MISI = ['misi', 'pesta', 'taman', 'harta', 'paket', 'pemadam'] as const;

export function LevelAkhir() {
  const { S, go, data } = useGame();
  const jebak = typeof data.kasus === 'string' && kasusAktif(S, data.kasus) ? infoPola(data.kasus) : undefined;
  const tumbuh = bagian(String(data.tumbuh ?? ''));
  const node = data.node as NodeId, b = Number(data.b), lenc = (data.lenc as string[]) ?? [];
  const bab = terbatas(S), tamat = bab && kelasLevel(node) === kelasGratis(S) && tamatBab(S, kelasGratis(S));
  // Jalur Gabungan: tantangan dunia untuk topik yang baru dikuasai ditawarkan saat itu juga.
  const Z = E.ZONA_BY[E.NODE[node].zona], dasar = Z.syarat[node] ?? node;
  const tantang = S.profil?.mode === 'padu' && !bab && b >= 2 ? tantangan(Z).find((id) => id !== node && Z.syarat[id] === dasar && !kuasai(S, id)) : undefined;
  useEffect(() => { if (b >= 2) kembangApi(b === 3 ? 'besar' : 'kecil'); }, [b]);
  const pesan = b === 3 ? 'Luar biasa! Kamu menjawab sendiri tanpa banyak bantuan.'
    : b === 2 ? 'Bagus! Level ini sudah kamu kuasai. Coba lagi untuk bintang ketiga: jawab tanpa petunjuk 4 dan 5.'
      : 'Kamu sudah menyelesaikan level ini. Butuh 4 dari 5 soal benar di percobaan pertama untuk ' + (bab ? 'menguasainya' : 'membuka level berikutnya') + '. Ayo coba lagi!';
  return (
    <>
      <div className="wrap center rayakan" data-b={b}>
        <Svg html={G.syamsi(150, b >= 2 ? 'riang' : 'senyum')} />
        <h2>{E.NODE[node].title}</h2>
        <div className="big-stars"><Bintang n={b} size={64} /></div>
        <p style={{ fontSize: 20, fontWeight: 800 }}>{String(data.benar)} dari {SOAL_PER_LEVEL} benar di percobaan pertama</p>
        <p className="chip"><Svg html={G.koin(18)} />+{String(data.xp)} XP</p>
        <p>{pesan}</p>
        {data.buka && !bab ? <p className="chip" style={{ background: 'var(--ok)', color: 'var(--onok)' }}>Tempat baru terbuka di peta!</p> : null}
        {lenc.map((k) => (
          <div key={k} className="badge"><Svg html={G.lencana(k, 48)} /><div>Lencana baru:<br />{lencanaDi(S, k).nama}</div></div>
        ))}
        {tumbuh ? (
          <div className="badge temuan"><Svg className="gbrtumbuh" html={gambarBagian(tumbuh.id, tahapKampung(S)[tumbuh.id], warnaLayar(S))} /><div>Kampungmu tumbuh: {tumbuh.tahap[tahapKampung(S)[tumbuh.id]]}<span className="small">{bab ? <><b>{tumbuh.warga}:</b> {tumbuh.cerita[tahapKampung(S)[tumbuh.id]]}</> : <>Dari level {tumbuh.bidang} yang kamu kuasai.</>}</span></div><button className="kecil" onClick={() => (bab ? go(tamat ? 'babTamat' : 'bab') : go('kampung', { bagian: tumbuh.id }))}>Lihat</button></div>
        ) : null}
        {jebak && !bab ? (
          <div className="badge temuan"><Svg html={G.detektif(64)} /><div>Kapten Syams menemukan {jebak.nama}<span className="small">Jebakan ini sudah beberapa kali menipumu.</span></div><button className="kecil" onClick={() => go('latihan', { pola: jebak.id })}>Selidiki</button></div>
        ) : null}
        {tantang ? (
          <div className="badge temuan"><Svg html={G.icon('next', 40)} /><div>Tantangan dunia: {E.NODE[tantang].title}<span className="small">{E.NODE[tantang].bisa}.</span></div><button className="btn" onClick={() => go('level', { node: tantang })} autoFocus>Lanjut</button></div>
        ) : null}
        <div className="row" style={{ justifyContent: 'center' }}>
          <button className="btn alt" onClick={() => go('level', { node })}>Main lagi</button>
          {bab ? <button className="btn" onClick={() => go(tamat ? 'babTamat' : 'bab')} autoFocus>{tamat ? 'Lihat kampungmu' : 'Lanjut Bab 1'}</button>
            : <button className={tantang ? 'btn alt' : 'btn'} onClick={() => go('pulau', { zona: E.NODE[node].zona })} autoFocus={!tantang}>Kembali ke peta</button>}
        </div>
        <TopikLanjut node={node} bekal={b < 3} />
      </div>
      <Kaki />
    </>
  );
}
