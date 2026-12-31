'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import * as G from '@/lib/gfx.ts';
import * as E from '@/lib/engine.ts';
import type { NodeId } from '@/lib/engine.ts';
import { terbuka, pulauDi } from '@/lib/store.ts';
import { NAMA_BENTUK, NAMA_JENJANG, TKA_INFO, banyakSoal, jamMenit, mulaiTka, nilai, ringkasTka, selesaiTka, terisi, type ButirTka, type HasilTka, type JalanTka, type JawabTka, type Jenjang, type Mode } from '@/lib/tka.ts';
import { Kaki, KartuSoal, Kembali, Svg, TopBar, useGame } from '../ui.tsx';

/** Kartu di laporan orang tua. */
export function KartuTka() {
  const { S, go } = useGame();
  const r = S.tka?.riwayat?.[0];
  if ((S.profil?.kelas ?? 1) < 5 && !r) return null;
  return (
    <div className="card kartu-tka">
      <div><h2 className="h3">Simulasi TKA Matematika</h2><p>{r ? 'Terakhir: ' + (r.jenjang === 'sd' ? 'SD' : 'SMP') + ', ' + r.penuh + ' dari ' + r.dari + ' soal benar.' : 'Latihan untuk kelas 6 dan kelas 9, dengan tiga bentuk soal seperti di TKA.'}</p></div>
      <button className="btn alt" onClick={() => go('tka', { dari: 'ortu' })}>Buka simulasi</button>
    </div>
  );
}

export function Tka() {
  const { S } = useGame();
  const [tahap, setTahap] = useState<'awal' | 'jalan' | 'hasil'>('awal');
  if (tahap === 'jalan' && S.tka?.jalan) return <Jalan keluar={() => setTahap('awal')} selesai={() => setTahap('hasil')} />;
  if (tahap === 'hasil' && S.tka?.hasil) return <Hasil H={S.tka.hasil} ulang={() => setTahap('awal')} />;
  return <Awal mulai={() => setTahap('jalan')} hasil={() => setTahap('hasil')} />;
}

function Awal({ mulai, hasil }: { mulai: () => void; hasil: () => void }) {
  const { S, ubah, go, data } = useGame();
  const J = S.tka?.jalan, kelas = S.profil?.kelas ?? 6;
  const [jenjang, setJenjang] = useState<Jenjang>(kelas <= 6 ? 'sd' : 'smp');
  const [mode, setMode] = useState<Mode>('singkat');
  const [waktu, setWaktu] = useState(false);
  const n = banyakSoal(jenjang, mode), menit = Math.round((TKA_INFO.menit * n) / TKA_INFO.soal);
  const baru = () => { ubah((x) => { x.tka = { ...(x.tka ?? {}), jalan: mulaiTka(jenjang, mode, waktu) }; }); mulai(); };
  return (
    <>
      <TopBar />
      <div className="wrap">
        <Kembali ke={() => go(data.dari === 'ortu' ? 'ortu' : 'dunia')} judul="Simulasi TKA Matematika" />
        <p>Berlatih dengan tiga bentuk soal yang dipakai di TKA. Tidak ada petunjuk selama simulasi, tetapi semua pembahasannya terbuka setelah selesai. Soalnya latihan buatan sendiri, bukan soal resmi.</p>
        {J ? (
          <div className="card lanjut-tka">
            <div><h2 className="h3">Simulasi {J.jenjang === 'sd' ? 'SD' : 'SMP'} belum selesai</h2><p>{J.soal.filter((b, i) => terisi(b, J.jawab[i])).length} dari {J.soal.length} soal sudah dijawab{J.sisa !== null ? ', sisa waktu ' + jamMenit(J.sisa) : ''}.</p></div>
            <button className="btn" onClick={mulai}>Lanjutkan</button>
          </div>
        ) : null}
        <div className="card atur">
          <h2 className="h3">{J ? 'Atau mulai yang baru' : 'Atur simulasimu'}</h2>
          <div className="pilihdua" role="group" aria-label="Jenjang">
            {(['sd', 'smp'] as const).map((j) => <button key={j} aria-pressed={jenjang === j} onClick={() => setJenjang(j)}><b>{j === 'sd' ? 'SD' : 'SMP'}</b><span>{j === 'sd' ? 'Untuk kelas 6' : 'Untuk kelas 9'}</span></button>)}
          </div>
          <div className="pilihdua" role="group" aria-label="Panjang simulasi">
            {(['singkat', 'penuh'] as const).map((m) => <button key={m} aria-pressed={mode === m} onClick={() => setMode(m)}><b>{banyakSoal(jenjang, m)} soal</b><span>{m === 'singkat' ? 'Latihan singkat' : 'Simulasi penuh'}</span></button>)}
          </div>
          <label className="switch" htmlFor="pakaiWaktu"><span>Pakai waktu {menit} menit</span><input type="checkbox" id="pakaiWaktu" checked={waktu} onChange={(e) => setWaktu(e.target.checked)} /></label>
          <button className={'btn' + (J ? ' alt' : '')} onClick={baru}>Mulai {n} soal</button>
        </div>
        {S.tka?.hasil ? <button className="btn alt" onClick={hasil}>Lihat hasil terakhir</button> : null}
        <details className="card lipat tentang"><summary>Tentang simulasi ini</summary>
          <p><b>Ini latihan buatan sendiri, bukan soal resmi.</b> Aplikasi ini tidak terhubung dengan Kemendikdasmen atau Pusat Asesmen Pendidikan, dan hasilnya bukan perkiraan nilai TKA.</p>
          <p>Yang diikuti adalah formatnya, dibaca pada {TKA_INFO.dibaca}:</p>
          <ul>
            <li>{TKA_INFO.soal} soal dalam {TKA_INFO.menit} menit untuk Matematika. Lama waktunya dari siaran pers Kemendikdasmen, 7 April 2026. Banyak soalnya dari pemberitaan tentang pengumuman 9 November 2026, karena belum kami temukan di dokumen resminya.</li>
            <li>Tiga bentuk soal: pilihan ganda, pilihan ganda kompleks dengan lebih dari satu jawaban benar, dan pernyataan benar atau salah.</li>
            <li>Materinya mengikuti kerangka di laman Pusat Asesmen Pendidikan. Dasarnya {TKA_INFO.dasar}.</li>
          </ul>
          <p>Pembagian soal per materi kami susun sendiri, karena kerangkanya tidak menyebutkan angka. Aturan TKA bisa berubah, jadi periksa juga pengumuman resmi dari sekolah.</p>
        </details>
      </div>
      <Kaki />
    </>
  );
}

const PERINTAH = { pg: 'Pilih satu jawaban yang benar.', mcma: 'Pilih semua pernyataan yang benar. Jawabannya lebih dari satu.', kategori: 'Tentukan benar atau salah untuk setiap pernyataan.' } as const;

function Butir({ b, j, isi }: { b: ButirTka; j: JawabTka; isi: (j: JawabTka) => void }) {
  const { bacakan } = useGame();
  if (b.f === 'pg') return <KartuSoal q={b.q} pilih={typeof j === 'number' ? j : null} onJawab={(i) => isi(i)} />;
  const xs = (j ?? []) as (number | boolean | null)[];
  return (
    <div className="card q">
      <div className="qtext">
        <button className="say" onClick={() => bacakan(b.teks + ' ' + b.butir.map((p) => p.t).join(' '), true)} aria-label="Bacakan soal"><Svg html={G.icon('speak')} /></button>
        <p className="cerita">{b.teks}</p>
      </div>
      {b.visual ? <div className="vis"><Svg html={G.visual(b.visual)} /></div> : null}
      {b.f === 'mcma' ? (
        <div className="centangan" role="group" aria-label="Pernyataan">
          {b.butir.map((p, i) => { const on = xs.includes(i); return <button key={i} role="checkbox" aria-checked={on} onClick={() => isi(on ? xs.filter((x) => x !== i) as number[] : [...xs, i] as number[])}><i>{on ? <Svg html={G.icon('check', 20)} /> : null}</i><span>{p.t}</span></button>; })}
        </div>
      ) : (
        <ul className="benarsalah">
          {b.butir.map((p, i) => (
            <li key={i}><span id={'p' + i}>{p.t}</span>
              <div role="radiogroup" aria-labelledby={'p' + i}>{[true, false].map((v) => <button key={String(v)} role="radio" aria-checked={xs[i] === v} onClick={() => isi(b.butir.map((_, k) => (k === i ? v : (xs[k] as boolean | null) ?? null)))}>{v ? 'Benar' : 'Salah'}</button>)}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Jalan({ keluar, selesai }: { keluar: () => void; selesai: () => void }) {
  const { S, ubah } = useGame();
  const J = S.tka!.jalan!, n = J.soal.length, b = J.soal[J.i];
  const [sisa, setSisa] = useState(J.sisa);
  const [sembunyi, setSembunyi] = useState(false);
  const [tutup, setTutup] = useState(false);
  const sisaRef = useRef(sisa);
  sisaRef.current = sisa;
  /** Setiap perubahan ikut menyimpan sisa waktu, jadi simulasi bisa dilanjutkan kapan saja. */
  const simpan = useCallback((fn: (j: JalanTka) => void) => ubah((x) => { const j = x.tka?.jalan; if (!j) return; j.sisa = sisaRef.current; fn(j); }), [ubah]);
  const berwaktu = sisa !== null;
  useEffect(() => {
    if (!berwaktu) return;
    const id = setInterval(() => { if (document.visibilityState === 'visible') setSisa((s) => (s === null ? s : Math.max(0, s - 1))); }, 1000);
    return () => { clearInterval(id); };
  }, [berwaktu]);
  useEffect(() => { if (sisa !== null && (sisa % 10 === 0)) simpan(() => {}); }, [sisa, simpan]);
  const ke = (i: number) => { setTutup(false); simpan((j) => { j.i = i; }); try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch { /* abaikan */ } };
  const akhiri = () => { simpan(() => {}); ubah((x) => selesaiTka(x)); try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch { /* abaikan */ } selesai(); };
  const kosong = J.soal.map((x, i) => (terisi(x, J.jawab[i]) ? -1 : i)).filter((i) => i >= 0), ragu = J.ragu.includes(J.i);
  const habis = sisa === 0;
  return (
    <>
      <div className="wrap lebar main">
        <div className="tkaatas">
          <button className="ibtn" onClick={() => { simpan(() => {}); keluar(); }} aria-label="Berhenti dulu, jawaban tersimpan"><Svg html={G.icon('back')} /></button>
          <h1>Soal {J.i + 1}<small>dari {n}</small></h1>
          {berwaktu ? <button className="kecil jamku" onClick={() => setSembunyi(!sembunyi)} aria-label={sembunyi ? 'Tampilkan waktu' : 'Sembunyikan waktu'}>{sembunyi ? 'Tampilkan waktu' : jamMenit(sisa)}</button> : null}
        </div>
        <div className="tkadua">
          <div className="tkakiri">
            {habis ? (
              <div className="card selesaikan" role="alert">
                <h2 className="h3">Waktunya sudah habis</h2>
                <p>{kosong.length ? 'Masih ada ' + kosong.length + ' soal yang belum dijawab.' : 'Semua soal sudah dijawab.'} Kamu boleh melihat hasilnya sekarang, atau meneruskan tanpa waktu.</p>
                <div className="row"><button className="btn" onClick={akhiri}>Lihat hasil</button><button className="btn alt" onClick={() => { sisaRef.current = null; setSisa(null); simpan((j) => { j.habis = true; }); }}>Teruskan tanpa waktu</button></div>
              </div>
            ) : tutup ? (
              <div className="card selesaikan">
                <h2 className="h3">Sudah selesai?</h2>
                <p>{kosong.length ? 'Masih ada ' + kosong.length + ' soal yang belum dijawab.' : 'Semua soal sudah dijawab.'}{J.ragu.length ? ' ' + J.ragu.length + ' soal kamu tandai ragu-ragu.' : ''}</p>
                <div className="row"><button className="btn" onClick={akhiri}>Selesai, lihat hasil</button><button className="btn alt" onClick={() => ke(kosong[0] ?? J.ragu[0] ?? J.i)}>Periksa lagi</button></div>
              </div>
            ) : (
              <>
                <p className="perintah"><b>{NAMA_BENTUK[b.f]}</b> {PERINTAH[b.f]}</p>
                <Butir key={J.i} b={b} j={J.jawab[J.i]} isi={(j) => simpan((x) => { x.jawab[x.i] = j; })} />
                <div className="tkanav">
                  <button className="btn alt" disabled={J.i === 0} onClick={() => ke(J.i - 1)}>Sebelumnya</button>
                  <button className="kecil ragu" aria-pressed={ragu} onClick={() => simpan((x) => { x.ragu = ragu ? x.ragu.filter((k) => k !== x.i) : [...x.ragu, x.i]; })}>Ragu-ragu</button>
                  {J.i + 1 < n ? <button className="btn" onClick={() => ke(J.i + 1)}>Berikutnya</button> : <button className="btn" onClick={() => setTutup(true)}>Selesai</button>}
                </div>
              </>
            )}
          </div>
          <nav className="card nomor" aria-label="Daftar soal">
            <h2 className="h3">Daftar soal</h2>
            <div>{J.soal.map((x, i) => { const ada = terisi(x, J.jawab[i]), r = J.ragu.includes(i); return <button key={i} className={(ada ? 'terjawab' : '') + (r ? ' diragukan' : '')} aria-current={i === J.i} aria-label={'Soal ' + (i + 1) + (ada ? ', sudah dijawab' : ', belum dijawab') + (r ? ', ragu-ragu' : '')} onClick={() => ke(i)}>{i + 1}</button>; })}</div>
            <button className="link" onClick={() => setTutup(true)}>Akhiri simulasi</button>
          </nav>
        </div>
      </div>
    </>
  );
}

const Tanda = ({ ok }: { ok: boolean }) => <span className={'tanda ' + (ok ? 'ok' : 'no')}><Svg html={G.icon(ok ? 'check' : 'x', 18)} /></span>;
function Bahas({ b, j, no }: { b: ButirTka; j: JawabTka; no: number }) {
  const [buka, setBuka] = useState(false);
  const v = nilai(b, j), xs = (Array.isArray(j) ? j : []) as (number | boolean | null)[];
  return (
    <li>
      <details onToggle={(e) => setBuka(e.currentTarget.open)}>
        <summary><Tanda ok={v.penuh} /><span><span className="sr">{v.penuh ? 'Benar. ' : 'Belum tepat. '}</span>{no}. {b.f === 'pg' ? b.q.prompt.replaceAll('__', '…') : b.teks}</span></summary>
        {!buka ? null : b.f === 'pg' ? (
          <div className="isi">
            <p className="small muted">{E.NODE[b.q.node].title}</p>
            {b.q.visual ? <div className="vis"><Svg html={G.visual(b.q.visual)} /></div> : null}
            {v.penuh ? null : <p>Jawabanmu: <b>{typeof j === 'number' ? b.q.choices[j].label : 'belum dijawab'}</b></p>}
            <p>Jawaban yang benar: <b>{b.q.choices.find((c) => c.v === b.q.answer)?.label}</b></p>
            {!v.penuh && typeof j === 'number' && b.q.choices[j].why ? <p>{b.q.choices[j].why}</p> : null}
            <p>{b.q.bahas ?? b.q.hints[3]}</p>
          </div>
        ) : (
          <div className="isi">
            {b.visual ? <div className="vis"><Svg html={G.visual(b.visual)} /></div> : null}
            <ul className="uraian">{b.butir.map((p, i) => {
              const jawab = b.f === 'mcma' ? (xs.length ? xs.includes(i) : null) : (xs[i] as boolean | null | undefined) ?? null;
              return <li key={i}><Tanda ok={jawab === p.b} /><div><b>{p.t}</b><p>Pernyataan ini {p.b ? 'benar' : 'salah'}. {p.s}</p></div></li>;
            })}</ul>
          </div>
        )}
      </details>
    </li>
  );
}

function Hasil({ H, ulang }: { H: HasilTka; ulang: () => void }) {
  const { S, go } = useGame();
  const R = ringkasTka(H), [semua, setSemua] = useState(R.penuh === R.dari), atas = R.penuh / R.dari;
  const pesan = atas >= 0.8 ? 'Hebat, sebagian besar materinya sudah kamu kuasai.' : atas >= 0.5 ? 'Bekalmu sudah banyak. Tinggal beberapa bagian yang perlu dilatih.' : 'Sekarang kamu tahu bagian mana yang perlu dilatih dulu. Itu langkah penting.';
  return (
    <>
      <TopBar />
      <div className="wrap">
        <Kembali ke={ulang} judul="Hasil simulasi" />
        <div className="card hasiltka">
          <Svg html={G.syamsi(92, atas >= 0.5 ? 'riang' : 'senyum')} />
          <div><p className="nilaiku">{R.penuh}<small> dari {R.dari} soal benar</small></p><p>{pesan}</p>
            <p className="small muted">Simulasi {NAMA_JENJANG[H.jenjang]}{H.pakai !== null ? ', selesai dalam ' + Math.max(1, Math.round(H.pakai / 60)) + ' menit' : ''}. Ini catatan latihan, bukan perkiraan nilai TKA.</p></div>
        </div>
        <div className="card">
          <h2 className="h3">Per materi</h2>
          {R.elemen.map((x) => <div key={x.e} className="barismateri"><span>{x.nama}</span><span>{x.penuh} dari {x.dari}</span><div className="bar"><i style={{ width: (x.penuh / x.dari) * 100 + '%', background: 'var(--leaf)' }} /></div></div>)}
          <h2 className="h3" style={{ marginTop: 18 }}>Per bentuk soal</h2>
          {R.bentuk.map((x) => <div key={x.f} className="barismateri"><span>{x.nama}</span><span>{x.penuh} dari {x.dari}</span><div className="bar"><i style={{ width: (x.penuh / x.dari) * 100 + '%', background: 'var(--sea)' }} /></div></div>)}
          <p className="small muted" style={{ marginTop: 12 }}>Soal dengan beberapa pernyataan dihitung benar kalau semua pernyataannya tepat.</p>
        </div>
        {R.latih.length ? (
          <div className="card">
            <h2 className="h3">Latih ini dulu</h2>
            <ul className="latihdulu">{R.latih.map((id: NodeId) => { const P = pulauDi(S, E.ZONA_BY[E.NODE[id].zona].pulau), bisa = terbuka(S, id); return <li key={id}><div><b>{E.NODE[id].title}</b><span className="small muted">{P.nama}</span></div>{bisa ? <button className="kecil" onClick={() => go('level', { node: id })}>Latih</button> : <button className="kecil" onClick={() => go('dunia')}>Buka peta</button>}</li>; })}</ul>
          </div>
        ) : null}
        <div className="card">
          <h2 className="h3">Pembahasan</h2>
          {R.penuh < R.dari ? <label className="switch" htmlFor="semuaBahas"><span>Tampilkan juga yang sudah benar</span><input id="semuaBahas" type="checkbox" checked={semua} onChange={(e) => setSemua(e.target.checked)} /></label> : null}
          <ol className="bahas">{H.soal.map((b, i) => (semua || !nilai(b, H.jawab[i]).penuh ? <Bahas key={i} b={b} j={H.jawab[i]} no={i + 1} /> : null))}</ol>
        </div>
        <button className="btn wide" onClick={ulang}>Simulasi lagi</button>
      </div>
      <Kaki />
    </>
  );
}
