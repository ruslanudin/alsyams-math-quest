'use client';
import { useEffect, useRef, useState } from 'react';
import { pulauDi } from '@/lib/store.ts';
import * as G from '@/lib/gfx.ts';
import * as E from '@/lib/engine.ts';
import { catatPola } from '@/lib/pola.ts';
import { kembangApi, rayakanBenar } from '@/lib/perayaan.ts';
import { batasUji, benarkah, jawabUji, mulaiUji, ringkasUji, runtunUji, terapkanUji, type CatatanUji, type UjiAwal } from '@/lib/ujiawal.ts';
import { gantiKelasGratis, kelasGratis, kelasTetap, saranKelas, terbatas } from '@/lib/bab.ts';
import { KartuSoal, Kaki, Mentor, Svg, useGame } from '../ui.tsx';

export function TesPenempatan() {
  const { S, ubah, go, bacakan } = useGame();
  const [u, setU] = useState<UjiAwal>(() => (S.ujiJalan && !S.ujiJalan.selesai ? S.ujiJalan : mulaiUji(S.profil?.kelas ?? 1)));
  const [berikut, setBerikut] = useState<UjiAwal | null>(null);
  const [pilih, setPilih] = useState<number | null>(null);
  const [pesan, setPesan] = useState('');
  useEffect(() => { bacakan(u.q.say || u.q.prompt); }, [u.q, bacakan]);

  const kini = berikut ?? u, dikerjakan = kini.catatan.length, batas = batasUji(kini);
  const jawab = (i: number, el: Element) => {
    if (berikut) return;
    const n = jawabUji(u, i), benar = u.q.choices[i].v === u.q.answer, runtun = runtunUji(n.catatan);
    setBerikut(n); setPilih(benar ? i : null);
    // Disimpan saat ini juga, supaya jawaban dan hasil tidak hilang kalau halaman ditutup.
    ubah((S2) => { catatPola(S2, u.q, i); if (n.selesai) terapkanUji(S2, n); else S2.ujiJalan = n; });
    if (benar) rayakanBenar(runtun, el);
    const hemat = batasUji(u) - batasUji(n);
    setPesan((benar ? (runtun >= 3 ? 'Wah, ' + runtun + ' benar beruntun!' : 'Bagus!') : 'Tidak apa-apa. Kita lanjut, ya.')
      + (n.selesai ? ' Semua bidang selesai. Yuk, lihat hasilmu.'
        : n.zi > u.zi ? ' Bidang ' + E.ELEMEN[u.zi].nama + ' selesai' + (hemat > 0 ? ' lebih cepat, jadi soalnya berkurang ' + hemat : '') + '. Berikutnya ' + E.ELEMEN[n.zi].nama + '.' : ''));
  };
  const lanjut = () => {
    if (!berikut) return;
    if (berikut.selesai) { go('tesHasil'); return; }
    setU(berikut); setBerikut(null); setPilih(null); setPesan('');
  };
  return (
    <>
      <div className="wrap main">
        <div className="ujiatas">
          <button className="ibtn" onClick={() => go(S.tes ? 'dunia' : 'tesIntro')} aria-label="Berhenti dulu, jawaban tersimpan"><Svg html={G.icon('back')} /></button>
          <h1>{E.ELEMEN[u.zi].nama}<small>Bidang {u.zi + 1} dari {E.ELEMEN.length}</small></h1>
          <p className="ujijumlah" aria-live="polite"><b>{dikerjakan}</b> soal dikerjakan<small>{kini.selesai ? 'semuanya selesai' : 'dari paling banyak ' + batas}</small></p>
          <div className="ujibar" role="progressbar" aria-label="Kemajuan uji awal" aria-valuemin={0} aria-valuemax={batas} aria-valuenow={dikerjakan}>
            {E.ELEMEN.map((z, k) => <i key={z.id}><b style={{ width: (k < kini.zi || kini.selesai ? 100 : k === kini.zi ? Math.round((kini.tes.n / kini.tes.maks) * 100) : 0) + '%' }} /></i>)}
          </div>
        </div>
        <KartuSoal key={u.catatan.length} q={u.q} kunci={!!berikut} benar={pilih} onJawab={jawab} />
      </div>
      <Mentor pesan={pesan || 'Pilih jawaban yang menurutmu benar.'} mood={pilih !== null ? 'riang' : undefined}>
        {berikut ? <button className="btn" onClick={lanjut} autoFocus>{berikut.selesai ? 'Lihat hasil' : 'Lanjut'}</button> : null}
      </Mentor>
    </>
  );
}

const Jawab = ({ c }: { c?: E.Pilihan }) => (!c ? null : c.gambar ? <span className="jgambar" role="img" aria-label={c.label}><Svg html={G.visual(c.gambar)} /></span> : <b>{c.label}</b>);

/** Satu soal di pembahasan. Gambarnya baru dibuat saat dibuka. */
function Bahasan({ c, no }: { c: CatatanUji; no: number }) {
  const [buka, setBuka] = useState(false);
  const ok = benarkah(c), dipilih = c.q.choices[c.i], kunci = c.q.choices.find((x) => x.v === c.q.answer);
  return (
    <li>
      <details onToggle={(e) => setBuka(e.currentTarget.open)}>
        <summary><span className={'tanda ' + (ok ? 'ok' : 'no')}><Svg html={G.icon(ok ? 'check' : 'x', 18)} /></span><span><span className="sr">{ok ? 'Benar. ' : 'Belum tepat. '}</span>{no}. {c.q.prompt.replaceAll('__', '…')}</span></summary>
        {buka ? (
          <div className="isi">
            <p className="small muted">{E.NODE[c.q.node].title}</p>
            {c.q.visual ? <div className="vis"><Svg html={G.visual(c.q.visual)} /></div> : null}
            {ok ? null : <p>Jawabanmu: <Jawab c={dipilih} /></p>}
            <p>Jawaban yang benar: <Jawab c={kunci} /></p>
            {!ok && dipilih?.why ? <p>{dipilih.why}</p> : null}
            <p>{c.q.bahas ?? c.q.hints[3]}</p>
            <p className="muted small">{c.q.hints[4]?.replace(' Sekarang coba soalmu.', '')}</p>
          </div>
        ) : null}
      </details>
    </li>
  );
}

export function TesHasil() {
  const { S, ubah, go, data } = useGame();
  const R = ringkasUji(S);
  const [saring, setSaring] = useState(false);
  const pertama = useRef(!!S.hasilUji && !S.hasilUji.dilihat);
  useEffect(() => {
    if (!pertama.current) return;
    pertama.current = false;
    kembangApi('besar');
    ubah((S2) => { if (S2.hasilUji) S2.hasilUji.dilihat = true; });
  }, [ubah]);
  if (!R) return null;
  const dariOrtu = data.dari === 'ortu', s = R.saran, salah = R.dari - R.benar, bab = terbatas(S), kini = kelasGratis(S), kb = kelasTetap(S) ? kini : saranKelas(R.kelas, R);
  const keBab = (k: number) => { ubah((x) => { gantiKelasGratis(x, k); }); go('bab'); };
  return (
    <>
      <div className="wrap awal hasiluji">
        <div className="lvtop"><button className="ibtn" onClick={() => go(dariOrtu ? 'ortu' : 'dunia')} aria-label={dariOrtu ? 'Kembali ke laporan' : 'Ke peta'}><Svg html={G.icon('back')} /></button><h1>Hasil uji awal{S.profil?.nama ? ' ' + S.profil.nama : ''}</h1></div>
        <div className="card pialang">
          <Svg html={G.syamsi(112, 'riang')} />
          <div><p className="muted small">Perkiraan tingkat</p><p className="num">{R.tingkat}</p><p>{R.banding}</p></div>
        </div>
        {R.rinci ? (
          <dl className="angka tiga">
            <div><dt>Soal dikerjakan</dt><dd>{R.dari}</dd></div>
            <div><dt>Benar</dt><dd>{R.benar}</dd></div>
            <div><dt>Belum tepat</dt><dd>{salah}</dd></div>
          </dl>
        ) : null}
        {bab ? (
          <div className="card titikmulai">
            <h2 className="h3">Saran mulai: Bab 1 kelas {kb}</h2>
            <p>Tiga level untuk mendirikan warung, rumah, dan sawah di kampungmu.</p>
            {kb !== R.kelas && !kelasTetap(S) ? <p>Bab 1 gratis untuk satu kelas, jadi pilih yang paling pas untukmu.</p> : null}
            <button className="btn" onClick={() => keBab(kb)}>Mulai Bab 1 kelas {kb} <Svg html={G.icon('next', 20)} /></button>
            {kb !== R.kelas && !kelasTetap(S) ? <button className="link" onClick={() => keBab(R.kelas)}>Tetap di kelas {R.kelas}</button> : null}
          </div>
        ) : s?.mulai ? (
          <div className="card titikmulai">
            <h2 className="h3">Saran mulai: {pulauDi(S, s.pulau).nama}</h2>
            <p>Mulai dari <b>{E.NODE[s.mulai].title}</b> di bidang {s.nama}.</p>
            <button className="btn" onClick={() => (R.saranBuka ? go('level', { node: s.mulai }) : go('pulau', { zona: E.NODE[s.mulai!].zona }))}>Mulai dari sini <Svg html={G.icon('next', 20)} /></button>
          </div>
        ) : null}
        <div className="card">
          <h2 className="h3">Hasil setiap bidang</h2>
          <ul className="perbidang">
            {R.bidang.map((b) => (
              <li key={b.id}>
                <Svg html={G.lencana(b.id, 44)} />
                <div>
                  <p className="baris"><b>{b.nama}</b>{b.dari ? <span>{b.benar} dari {b.dari} benar</span> : null}</p>
                  <div className="bar" role="img" aria-label={b.lulus + ' dari ' + b.tangga + ' level dikuasai'}><i style={{ width: Math.round((b.lulus / b.tangga) * 100) + '%', background: 'var(--leaf)' }} /></div>
                  <p className="small muted">{b.tingkat}. {b.mulai ? 'Mulai dari ' + E.NODE[b.mulai].title + ' di ' + pulauDi(S, b.pulau).nama + '.' : 'Semua level sudah dikuasai.'}</p>
                  {b.alasan ? <p className="small alasan">{b.alasan}</p> : null}
                </div>
              </li>
            ))}
          </ul>
          <p className="small muted">Tingkat kelas adalah perkiraan dari tes singkat, bukan penilaian resmi.</p>
        </div>
        {R.rinci ? (
          <div className="card">
            <h2 className="h3">Pembahasan soal</h2>
            {salah > 0 && R.benar > 0 ? (
              <div className="segmen" role="group" aria-label="Saring soal">
                <button aria-pressed={!saring} onClick={() => setSaring(false)}>Semua ({R.dari})</button>
                <button aria-pressed={saring} onClick={() => setSaring(true)}>Belum tepat ({salah})</button>
              </div>
            ) : null}
            {R.bidang.map((b) => {
              const isi = R.catatan.map((c, k) => ({ c, no: k + 1 })).filter((x) => x.c.zona === b.id && (!saring || !benarkah(x.c)));
              return isi.length ? <section key={b.id}><h3>{b.nama}</h3><ul className="bahas">{isi.map((x) => <Bahasan key={x.no} {...x} />)}</ul></section> : null;
            })}
          </div>
        ) : <p className="card muted">Uji ini dikerjakan sebelum rincian soal disimpan. Ulangi uji awal kalau ingin melihat pembahasannya.</p>}
        <button className="btn wide" onClick={() => go(dariOrtu ? 'ortu' : 'dunia')}>{dariOrtu ? 'Kembali ke laporan' : bab ? 'Ke Bab 1' : 'Lihat peta petualangan'}</button>
        <button className="link" onClick={() => go('tesIntro')}>Ulangi uji awal</button>
      </div>
      <Kaki />
    </>
  );
}
