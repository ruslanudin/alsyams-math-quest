'use client';
import { useEffect, useRef, useState } from 'react';
import * as G from '@/lib/gfx.ts';
import * as E from '@/lib/engine.ts';
import type { NodeId } from '@/lib/engine.ts';
import { BEKAL, balasPotong, balasTebak, pas, potong, type Bekal as Isi, type Pecahan } from '@/lib/bekal.ts';
import { infoPola } from '@/lib/pola.ts';
import { bekalTopik, tandaiRumah } from '@/lib/topik.ts';
import { rayakanBenar } from '@/lib/perayaan.ts';
import { KartuSoal, Mentor, Svg, useGame } from '../ui.tsx';
import s from './Bekal.module.css';

/** Teks dengan pecahan {a/b} yang disusun atas-bawah. */
function Teks({ t }: { t: string }) {
  return <>{t.split(/(\{\d+\/\d+\}[.,?!]?)/).map((x, i) => {
    const m = x.match(/^\{(\d+)\/(\d+)\}(.?)$/);
    return m ? <span key={i} className={s.utuh}><span className={s.pc} role="img" aria-label={m[1] + ' per ' + m[2]}><i>{m[1]}</i><i>{m[2]}</i></span>{m[3]}</span> : x;
  })}</>;
}
/** Kalimat untuk dibacakan. */
const lisan = (t: string) => t.replace(/\{(\d+)\/(\d+)\}/g, '$1 per $2');
const persen = ([a, b]: Pecahan) => (a / b) * 100;
type Langkah = { selesai: (pesan: string) => void; bilang: (pesan: string) => void };

/** Coba dulu: menggergaji jembatan menjadi potongan yang sama besar. */
function Jembatan({ isi, selesai, bilang }: { isi: Isi['coba'] } & Langkah) {
  const [r, setR] = useState(0), [n, setN] = useState(2), [jawab, setJawab] = useState(''), [benar, setBenar] = useState(false);
  const R = isi.ronde[r], [A, B] = R.papan, ok = [pas(n, A), pas(n, B)], semua = ok[0] && ok[1], a = potong(n, A), b = potong(n, B);
  const ganti = (x: number) => { setN(x); setJawab(''); const p = [pas(x, A), pas(x, B)]; bilang(p[0] && p[1] ? 'Pas! Kedua papan berhenti di garis potong. Berapa potongan yang tertutup papan?' : p[0] ? 'Papan jingga sudah pas. Papan biru belum.' : p[1] ? 'Papan biru sudah pas. Papan jingga belum.' : 'Belum ada yang pas. Coba potongan lain.'); };
  const isian = useRef<HTMLFormElement>(null);
  useEffect(() => { if (semua) isian.current?.scrollIntoView({ block: 'nearest' }); }, [semua, r]);
  const periksa = (el: Element) => {
    const salah = balasPotong(n, R.papan, Number(jawab));
    if (salah) { bilang(salah); return; }
    rayakanBenar(0, el); setBenar(true);
    const hasil = '{' + A.join('/') + '} + {' + B.join('/') + '} = {' + a + '/' + n + '} + {' + b + '/' + n + '} = {' + (a + b) + '/' + n + '}.';
    if (r + 1 < isi.ronde.length) bilang('Betul! ' + hasil + ' Sekarang papan yang lebih sulit.'); else selesai(hasil + ' ' + isi.kunci);
  };
  const lanjut = () => { setR(r + 1); setN(2); setJawab(''); setBenar(false); bilang(isi.ronde[r + 1].ajak); };
  const papan = (P: Pecahan, i: number) => (
    <div className={(i ? s.biru : s.jingga) + (ok[i] ? ' ' + s.pas : '')} style={{ width: persen(P) + '%' }}>
      {ok[i] ? <span className={s.iris}>{Array.from({ length: i ? b : a }, (_, k) => <i key={k} />)}</span> : null}
      <b>{ok[i] ? (i ? b : a) + ' potong' : <Teks t={'{' + P.join('/') + '}'} />}</b>
    </div>
  );
  return (
    <div className={'card ' + s.kotak}>
      <p className={s.soal}><Teks t={R.ajak} /></p>
      <div className={s.adegan} role="img" aria-label={'Jembatan dipotong ' + n + ' bagian. Papan jingga ' + (ok[0] ? 'menutup ' + a + ' potongan' : 'belum pas') + ', papan biru ' + (ok[1] ? 'menutup ' + b + ' potongan' : 'belum pas') + '.'}>
        <span className={s.tepi} /><div className={s.celah}>
          <div className={s.papan}>{papan(A, 0)}{papan(B, 1)}</div>
          <div className={s.dasar + (semua ? ' ' + s.cocok : '')}>{Array.from({ length: n }, (_, i) => <i key={i} />)}</div>
        </div><span className={s.tepi} />
      </div>
      <label className={s.gergaji}><span>Gergaji menjadi</span><b>{n} bagian</b>
        <input type="range" min={1} max={isi.maks} value={n} disabled={benar} onChange={(e) => ganti(Number(e.target.value))} aria-valuetext={n + ' bagian'} /></label>
      {semua ? (
        <form ref={isian} className={s.isian} onSubmit={(e) => { e.preventDefault(); if (!benar && jawab) periksa(e.currentTarget); }}>
          <label htmlFor="potongan">Tertutup papan</label>
          <span className={s.besar}><input id="potongan" inputMode="numeric" pattern="[0-9]*" autoComplete="off" maxLength={2} value={jawab} readOnly={benar} onChange={(e) => setJawab(e.target.value.replace(/\D/g, ''))} aria-label={'Banyak potongan yang tertutup papan, dari ' + n} /><i>{n}</i></span>
          {benar ? (r + 1 < isi.ronde.length ? <button type="button" className="btn" onClick={lanjut}>Papan berikutnya</button> : null) : <button className="btn" disabled={!jawab}>Periksa</button>}
        </form>
      ) : null}
    </div>
  );
}

/** Awas jebakan: memberi alasan mengapa sebuah jawaban pasti keliru. */
function Jebakan({ isi, selesai, bilang }: { isi: Isi['jebak'] } & Langkah) {
  const [salah, setSalah] = useState<number[]>([]), [ok, setOk] = useState<number | null>(null);
  const pilih = (i: number, el: Element) => {
    const p = isi.pilih[i];
    if (p.benar) { rayakanBenar(0, el); setOk(i); selesai(p.balas); } else { setSalah([...salah, i]); bilang(p.balas); }
  };
  return (
    <div className={'card ' + s.kotak}>
      <p className={s.soal}><Teks t={isi.kata} /></p>
      <div className={s.batang}>
        {isi.batang.map((b) => (
          <div key={b.nama}><span>{b.nama}</span><div className={s.rel}>{b.isi.map((p, i) => <i key={i} className={b.palsu ? s.palsu : i ? s.biru : s.jingga} style={{ width: persen(p) + '%' }}><Teks t={'{' + p.join('/') + '}'} /></i>)}</div></div>
        ))}
        <small>Panjang rel abu-abu adalah satu jembatan penuh.</small>
      </div>
      <h2 className="h3"><Teks t={isi.tanya} /></h2>
      <div className={s.alasan}>
        {isi.pilih.map((p, i) => <button key={i} className={'ch txt' + (salah.includes(i) ? ' no' : '') + (ok === i ? ' yes' : '')} disabled={ok !== null || salah.includes(i)} onClick={(e) => pilih(i, e.currentTarget)}><Teks t={p.t} /></button>)}
      </div>
      {ok !== null ? <p className={s.trik}><Svg html={G.detektif(64, 'riang')} /><span><b>Trik lolos dari {infoPola(isi.pola)?.nama ?? 'jebakan ini'}</b>{isi.trik}</span></p> : null}
    </div>
  );
}

/** Pakai di rumah: menebak tinggi air, menuangnya, lalu mencobanya dengan gelas sungguhan. */
function Gelas({ isi, selesai, bilang }: { isi: Isi['rumah'] } & Langkah) {
  const [karet, setKaret] = useState(40), [tuang, setTuang] = useState(0), [sibuk, setSibuk] = useState(false);
  const jadi = isi.isi.slice(0, tuang).reduce((x, p) => x + persen(p), 0), habis = tuang === isi.isi.length;
  const mulai = (el: Element) => {
    setSibuk(true); setTuang(1); bilang('Tuangan pertama: ' + '{' + isi.isi[0].join('/') + '} gelas.');
    setTimeout(() => { setTuang(2); setSibuk(false); const b = balasTebak(karet, isi.isi); if (b.tepat) rayakanBenar(0, el); selesai(b.kata + ' ' + isi.hasil); }, 1300);
  };
  return (
    <div className={'card ' + s.kotak}>
      <p className={s.soal}><Teks t={isi.ajak} /></p>
      <div className={s.meja}>
        <div className={s.gelas} role="img" aria-label={'Gelas berisi air ' + jadi + ' persen, karet gelang di ' + karet + ' persen'}>
          <span className={s.air} style={{ height: jadi + '%' }} />
          {tuang ? isi.isi.slice(0, tuang).map((p, i) => <span key={i} className={s.garis} style={{ bottom: isi.isi.slice(0, i).reduce((x, q) => x + persen(q), persen(p) / 2) + '%' }}><Teks t={'+ {' + p.join('/') + '}'} /></span>) : null}
          <span className={s.karet} style={{ bottom: karet + '%' }} />
        </div>
        <input className={s.tegak} type="range" min={4} max={98} value={karet} disabled={sibuk || habis} onChange={(e) => setKaret(Number(e.target.value))} aria-label="Tinggi karet gelang" aria-valuetext={karet + ' persen tinggi gelas'} />
      </div>
      {habis ? (
        <div className={s.rumah}>
          <h2 className="h3">Coba dengan gelas sungguhan</h2>
          <ol>{isi.langkah.map((l, i) => <li key={i}><Teks t={l} /></li>)}</ol>
          <p className="small muted">{isi.ortu}</p>
        </div>
      ) : <button className="btn" disabled={sibuk} onClick={(e) => mulai(e.currentTarget)}>Tuang airnya</button>}
    </div>
  );
}

const NAMA = ['Coba dulu', 'Awas jebakan', 'Pakai di rumah'];

/** Kerangka bekal: judul, tiga bagian, isi, dan Kapten Syams di bawah. */
function Rangka({ node, i, pesan, selesai, onLanjut, children }: { node: NodeId; i: number; pesan: string; selesai: boolean; onLanjut: () => void; children: React.ReactNode }) {
  const { S, ubah, go } = useGame();
  const main = () => { ubah((x) => { x.bekal = { ...(x.bekal ?? {}), [node]: true }; }); go('level', { node, langsung: true }); };
  return (
    <>
      <div className="wrap main">
        <div className="lvtop">
          <button className="ibtn" onClick={() => go('pulau', { zona: E.NODE[node].zona })} aria-label="Kembali ke pulau"><Svg html={G.icon('back')} /></button>
          <h1 className={s.judul}><small className={s.kecil}>Bekal Kapten</small>{E.NODE[node].title}</h1>
          <button className={'link ' + s.lewat} onClick={main}>{S.bekal?.[node] ? 'Ke level' : 'Lewati'}</button>
        </div>
        <ol className={s.tahap} aria-label={'Bagian ' + (i + 1) + ' dari 3'}>{NAMA.map((x, k) => <li key={x} aria-current={k === i ? 'step' : undefined} className={k < i ? s.lewati : ''}>{x}</li>)}</ol>
        {children}
      </div>
      <Mentor2 pesan={pesan} mood={selesai ? 'riang' : undefined}>
        {selesai ? <button className="btn" onClick={i < 2 ? onLanjut : main}>{i < 2 ? NAMA[i + 1] : 'Bekal siap, main level'}</button> : null}
      </Mentor2>
    </>
  );
}

export function Bekal() {
  const { data } = useGame(), node = data.node as NodeId;
  return BEKAL[node] ? <Khusus key={node} node={node} /> : <Umum key={node} node={node} />;
}

/** Bekal yang dirancang khusus dengan alat peraga sendiri. */
function Khusus({ node }: { node: NodeId }) {
  const { bacakan } = useGame(), B = BEKAL[node]!;
  const awal = [B.coba.cerita + ' ' + B.coba.ronde[0].ajak, B.jebak.tanya, 'Tebak dulu dengan karet gelang, baru tuang airnya.'];
  const [i, setI] = useState(0), [selesai, setSelesai] = useState(false), [pesan, setPesan] = useState(B.coba.cerita + ' Bantu dia menghitung panjangnya.');
  const bilang = (t: string) => { setPesan(t); bacakan(lisan(t)); };
  const beres = (t: string) => { bilang(t); setSelesai(true); };
  const alat = { selesai: beres, bilang };
  return (
    <Rangka node={node} i={i} pesan={pesan} selesai={selesai} onLanjut={() => { setI(i + 1); setSelesai(false); bilang(awal[i + 1]); }}>
      {i === 0 ? <Jembatan isi={B.coba} {...alat} /> : i === 1 ? <Jebakan isi={B.jebak} {...alat} /> : <Gelas isi={B.rumah} {...alat} />}
    </Rangka>
  );
}

/** Bekal umum: contoh dan soal bergambar, bisikan jebakan yang harus dibantah, lalu kegiatan rumah. Tidak dinilai. */
function Umum({ node }: { node: NodeId }) {
  const { S, ubah, go, bacakan } = useGame();
  const [B] = useState(() => bekalTopik(node)), J = B.jebak;
  const [i, setI] = useState(0), [selesai, setSelesai] = useState(false), [pesan, setPesan] = useState(B.contoh + ' Coba yang ini. Gambarnya sudah Kapten buka.');
  const [salah, setSalah] = useState<number[]>([]), [ok, setOk] = useState<number | null>(null);
  const bilang = (t: string) => { setPesan(t); bacakan(E.lisan(t)); };
  const jawab = (k: number, el: Element) => {
    const c = B.q.choices[k];
    if (c.v === B.q.answer) { rayakanBenar(0, el); setOk(k); setSelesai(true); bilang('Betul! Sekarang kamu siap mengenali jebakannya.'); } else { setSalah([...salah, k]); bilang(c.why ?? 'Belum tepat. Lihat gambarnya lagi.'); }
  };
  const bantah = (k: number, el: Element) => {
    const a = J!.alasan[k];
    if (a.benar) { rayakanBenar(0, el); setOk(k); setSelesai(true); } else setSalah([...salah, k]);
    bilang(a.balas);
  };
  const lanjut = () => {
    const ke = i === 0 && !J ? 2 : i + 1; setI(ke); setSalah([]); setOk(null); setSelesai(ke === 2);
    bilang(ke === 1 ? 'Awas, ada jebakan yang berbisik. Bantah dengan alasan yang tepat.' : 'Topik ini juga ada di sekitarmu. Coba bersama keluarga, sebelum atau sesudah main.');
  };
  const pola = J?.pola, sudah = S.rumah?.[node];
  return (
    <Rangka node={node} i={i} pesan={pesan} selesai={selesai} onLanjut={lanjut}>
      {i === 0 ? <KartuSoal q={B.q} hintVis salah={salah} benar={ok} kunci={selesai} jenis="Tidak dinilai, coba saja" onJawab={jawab} />
        : i === 1 && J ? (
          <div className={'card ' + s.kotak}>
            <p className={s.soal}>{J.q.prompt.replaceAll('__', '…')}</p>
            {J.q.visual ? <div className="vis"><Svg html={G.visual(J.q.visual)} /></div> : null}
            <div className={s.bisik}><Svg html={G.detektif(56)} /><p><small>Bisikan jebakan</small>{J.bisik.gambar ? <Svg html={G.visual(J.bisik.gambar)} /> : <b>{J.bisik.label}</b>}</p></div>
            <h2 className="h3">Apa yang keliru dari bisikan itu?</h2>
            <div className={s.alasan}>
              {J.alasan.map((a, k) => <button key={k} className={'ch txt' + (salah.includes(k) ? ' no' : '') + (ok === k ? ' yes' : '')} disabled={ok !== null || salah.includes(k)} onClick={(e) => bantah(k, e.currentTarget)}>{a.t}</button>)}
            </div>
            {ok !== null ? <p className={s.trik}><Svg html={G.detektif(64, 'riang')} /><span><b>Trik lolos dari {J.pola.nama}</b>{J.pola.trik}</span></p> : null}
          </div>
        ) : (
          <div className={'card ' + s.kotak}>
            <h2 className="h3">Kegiatan di rumah</h2>
            <p className={s.soal}>{E.NODE[node].rumah}</p>
            <button className={'btn alt ' + s.centang} aria-pressed={!!sudah} onClick={() => ubah((x) => tandaiRumah(x, node))}>{sudah ? <><Svg html={G.icon('check', 20)} />Sudah kami coba</> : 'Tandai sudah dicoba'}</button>
            {pola ? <p className="small muted">Untuk orang tua: kesalahan yang perlu diwaspadai di topik ini adalah {pola.ortu}. <button className="link" onClick={() => go('latihan', { pola: pola.id, node })}>Latih di Kantor Detektif</button></p> : null}
          </div>
        )}
    </Rangka>
  );
}
/** Mentor dengan pecahan tersusun di dalam kalimatnya. */
const Mentor2 = ({ pesan, ...x }: { pesan: string; mood?: string; children?: React.ReactNode }) => <Mentor pesan={<Teks t={pesan} />} {...x} />;
