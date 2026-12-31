'use client';
import { useEffect, useState } from 'react';
import * as G from '@/lib/gfx.ts';
import * as E from '@/lib/engine.ts';
import type { HasilSoal, Soal } from '@/lib/engine.ts';
import { catatGerbang, cekLencana, gerbangLulus, lencanaDi, pulauDi } from '@/lib/store.ts';
import { catatJawaban } from '@/lib/rapor.ts';
import { kembangApi, rayakanBenar } from '@/lib/perayaan.ts';
import { Kaki, KartuSoal, Kembali, Mentor, Svg, TopBar, useGame } from '../ui.tsx';
import { TINGKAT } from './Level.tsx';

/** Gerbang pulau: 10 soal campuran dari lima zona pulau sebelumnya. Boleh dicoba kapan saja (lompat maju). */
export function Gerbang() {
  const { S, ubah, go, data, bacakan } = useGame();
  const ke = Number(data.pulau) || 2;
  const tujuan = pulauDi(S, ke), asal = pulauDi(S, ke - 1);
  const [tahap, setTahap] = useState<'intro' | 'main' | 'akhir'>('intro');
  const [soal, setSoal] = useState<Soal[]>([]);
  const [i, setI] = useState(0);
  const [hasil, setHasil] = useState<HasilSoal[]>([]);
  const [cur, setCur] = useState<HasilSoal>({ pertamaBenar: null, petunjuk: 0, selesai: false });
  const [salah, setSalah] = useState<number[]>([]);
  const [benar, setBenar] = useState<number | null>(null);
  const [tier, setTier] = useState(0);
  const [pesan, setPesan] = useState('');
  const [lenc, setLenc] = useState<string[]>([]);
  const q = soal[i];
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (tahap === 'main' && q) bacakan(q.say || q.prompt); }, [tahap, i]);

  const mulai = () => {
    setSoal(E.soalGerbang(ke)); setI(0); setHasil([]); setCur({ pertamaBenar: null, petunjuk: 0, selesai: false });
    setSalah([]); setBenar(null); setTier(0); setPesan('Soal campuran dari lima zona. Petunjuk boleh dipakai sampai tingkat 3.'); setTahap('main');
  };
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
      const beruntun = runtun >= 3 ? ' ' + runtun + ' benar beruntun!' : '';
      setPesan(h.pertamaBenar ? 'Tepat!' + beruntun + ' +' + h.xp + ' XP' : 'Betul, walau bukan di percobaan pertama. +' + h.xp + ' XP');
    } else {
      setCur({ ...cur, pertamaBenar: false });
      setSalah([...salah, idx]);
      setPesan((c.why ?? 'Belum tepat.') + ' Coba lagi.');
    }
  };
  const petunjuk = () => {
    if (tier >= E.GERBANG_PETUNJUK || cur.selesai) return;
    const t = tier + 1;
    setTier(t); setCur({ ...cur, petunjuk: Math.max(cur.petunjuk, t) });
    setPesan(q.hints[t - 1]); bacakan(q.hints[t - 1]);
  };
  const lanjut = () => {
    const semua = [...hasil, cur];
    if (i + 1 < soal.length) {
      setHasil(semua); setI(i + 1); setCur({ pertamaBenar: null, petunjuk: 0, selesai: false }); setSalah([]); setBenar(null); setTier(0);
      setPesan('Soal campuran dari lima zona. Petunjuk boleh dipakai sampai tingkat 3.');
      return;
    }
    const lulus = E.lulusGerbang(semua), skor = semua.filter((h) => h.pertamaBenar && h.petunjuk < 4).length;
    let baru: string[] = [];
    ubah((S2) => {
      catatGerbang(S2, ke, skor, lulus);
      S2.xp += semua.reduce((s, h) => s + (h.xp || 0), 0);
      if (lulus) S2.pulau = ke;
      baru = cekLencana(S2);
    });
    if (lulus) kembangApi();
    setHasil(semua); setLenc(baru); setTahap('akhir');
  };

  if (tahap === 'intro') return (
    <>
      <TopBar />
      <div className="wrap">
        <Kembali ke={() => go('pulau', { pulau: ke - 1 })} judul={'Gerbang ke ' + tujuan.nama} />
        <div className="card center" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Svg html={G.lencana('gerbang' + ke, 110)} />
          <h2>Tantangan Gerbang</h2>
          <p>Ada {E.GERBANG_SOAL} soal campuran dari kelima zona {asal.nama}. Jawab benar minimal {E.GERBANG_LULUS} soal di percobaan pertama untuk membuka {tujuan.nama}.</p>
          <p className="muted small">Petunjuk boleh dipakai sampai tingkat 3. Kamu boleh mencoba gerbang kapan saja. Kalau lulus lebih awal, level-level {asal.nama} yang belum dikerjakan ikut ditandai dikuasai.</p>
          {S.gerbang?.[ke] ? <p className="chip" style={{ background: 'var(--kotak)', alignSelf: 'center' }}>Skor terbaikmu: {S.gerbang[ke]!.skor} dari {E.GERBANG_SOAL}{gerbangLulus(S, ke) ? ' · sudah lulus' : ''}</p> : null}
          <button className="btn wide" onClick={mulai} autoFocus>{gerbangLulus(S, ke) ? 'Coba lagi' : 'Mulai tantangan'}</button>
        </div>
      </div>
      <Kaki />
    </>
  );
  if (tahap === 'akhir') {
    const semua = hasil, skor = semua.filter((h) => h.pertamaBenar && h.petunjuk < 4).length, lulus = E.lulusGerbang(semua);
    const lemah = E.zonaPulau(ke - 1).filter((z) => soal.some((s, k) => z.main.includes(s.node) && !(semua[k].pertamaBenar && semua[k].petunjuk < 4)));
    return (
      <>
        <TopBar />
        <div className="wrap center rayakan" data-b={lulus ? 3 : 1}>
          <Svg html={lulus ? G.lencana('gerbang' + ke, 150) : G.syamsi(140)} />
          <h2>{lulus ? 'Gerbang terbuka!' : 'Hampir!'}</h2>
          <div className="skor" aria-label={skor + ' dari ' + E.GERBANG_SOAL + ' benar'}>{semua.map((h, k) => <i key={k} className={h.pertamaBenar && h.petunjuk < 4 ? 'ok' : 'no'} />)}</div>
          <p style={{ fontSize: 20, fontWeight: 800 }}>{skor} dari {E.GERBANG_SOAL} benar di percobaan pertama</p>
          {lulus ? <p>Selamat datang di {tujuan.nama}! Lima zona baru dan misi {tujuan.misi.replace('Misi ', '')} menunggumu.</p>
            : <p>Butuh {E.GERBANG_LULUS} soal benar. {lemah.length ? 'Latih lagi zona ' + lemah.map((z) => z.nama).join(', ') + ' di ' + asal.nama + ', lalu coba gerbang lagi.' : 'Coba lagi, ya.'}</p>}
          {lenc.map((key) => <div key={key} className="badge"><Svg html={G.lencana(key, 48)} /><div>Lencana baru:<br />{lencanaDi(S, key).nama}</div></div>)}
          <div className="row" style={{ justifyContent: 'center' }}>
            {lulus ? <button className="btn" onClick={() => go('pulau', { pulau: ke })} autoFocus>Ke {tujuan.nama}</button>
              : <><button className="btn alt" onClick={() => go('pulau', { pulau: ke - 1 })}>Ke {asal.nama}</button><button className="btn" onClick={mulai} autoFocus>Coba lagi</button></>}
          </div>
        </div>
        <Kaki />
      </>
    );
  }
  if (!q) return null;
  return (
    <>
      <div className="wrap main">
        <div className="lvtop">
          <button className="ibtn" onClick={() => go('pulau', { pulau: ke - 1 })} aria-label="Keluar dari gerbang"><Svg html={G.icon('back')} /></button>
          <h1>Gerbang · {E.ZONA_BY[E.NODE[q.node].zona].nama}</h1>
          <div className="dots" role="img" aria-label={'Soal ' + (i + 1) + ' dari ' + soal.length}>
            {soal.map((_, k) => { const h = hasil[k]; return <i key={k} className={h ? (h.pertamaBenar && h.petunjuk < 4 ? 'ok' : 'help') : k === i ? 'cur' : ''} />; })}
          </div>
        </div>
        <KartuSoal key={i} q={q} salah={salah} benar={benar} kunci={cur.selesai} hintVis={tier >= 3} onJawab={jawab} />
      </div>
      <Mentor pesan={pesan} mood={cur.selesai ? 'riang' : undefined} label={tier && !cur.selesai ? TINGKAT[tier - 1] : undefined}>
        {cur.selesai
          ? <button className="btn" onClick={lanjut} autoFocus>{i + 1 >= soal.length ? 'Lihat hasil' : 'Soal berikutnya'}</button>
          : tier < E.GERBANG_PETUNJUK ? <button className="btn alt" onClick={petunjuk}>Petunjuk {tier + 1} dari {E.GERBANG_PETUNJUK}</button> : <button className="btn alt" disabled>Petunjuk gerbang habis</button>}
      </Mentor>
    </>
  );
}
