'use client';
import { useState } from 'react';
import * as G from '@/lib/gfx.ts';
import * as E from '@/lib/engine.ts';
import type { NodeId } from '@/lib/engine.ts';
import { FASE, LETAK, jumlahJenis, majuFase, majuStage, namaStage, type Maju } from '@/lib/kurikulum.ts';
import { kuasai, posisi, posisiZona, terbuka, zonaTerbuka, type State } from '@/lib/store.ts';
import { Bintang, Kaki, Kembali, Svg, TopBar, useGame } from '../ui.tsx';

const FASE_KOLOM: [string, number][] = [['A', 1], ['B', 1], ['C', 1], ['D', 3]];
const kelasPendek = (p: number) => E.PULAU_ISI[p - 1].kelas.replace('Kelas ', '');

const Ruas = ({ jalur, nama, m, lebar = 1, kini }: { jalur: 'mer' | 'cbr'; nama: string; m: Maju; lebar?: number; kini: boolean }) => (
  <div className={'ruas ' + jalur + (kini ? ' kini' : '')} style={{ gridColumn: 'span ' + lebar }}>
    <span>{nama}</span><div className="rel" role="img" aria-label={nama + ', ' + m.jadi + ' dari ' + m.dari + ' level dikuasai'}><i style={{ width: m.persen + '%' }} /></div><small>{m.persen}%</small>
  </div>
);

/** Dua rel kemajuan yang disejajarkan menurut kelas. Dipakai juga di laporan orang tua. */
export function DuaRel({ S, pilih, onPilih }: { S: State; pilih?: number; onPilih?: (p: number) => void }) {
  return (
    <div className="duarel">
      {onPilih ? (
        <div className="kelas-baris" role="group" aria-label="Pilih kelas">
          {E.PULAU_ISI.map((p) => <button key={p.no} aria-pressed={p.no === pilih} aria-label={p.kelas + ', ' + p.nama} onClick={() => onPilih(p.no)}><small>Kelas</small>{kelasPendek(p.no)}</button>)}
        </div>
      ) : null}
      <p className="relnama mer">Kurikulum Merdeka</p>
      <div className="relbaris">{FASE_KOLOM.map(([f, n]) => <Ruas key={f} jalur="mer" nama={'Fase ' + f} m={majuFase(S, f)} lebar={n} kini={!!pilih && FASE[pilih] === f} />)}</div>
      <p className="relnama cbr">Cambridge</p>
      <div className="relbaris">{E.PULAU_ISI.map((p) => <Ruas key={p.no} jalur="cbr" nama={namaStage(p.no).replace('Stage ', 'St. ')} m={majuStage(S, p.no)} kini={p.no === pilih} />)}</div>
    </div>
  );
}

const KET = { sama: 'Ada di kedua jalur', nas: 'Wajib di Merdeka', cam: 'Tambahan dari Cambridge' } as const;

export function Kurikulum() {
  const { S, go, data } = useGame();
  const [pulau, setPulau] = useState(() => Number(data.pulau) || Math.min(posisi(S).pulau, E.PULAU_ISI.length));
  const [elemen, setElemen] = useState<string>(() => String(data.elemen ?? 'bilangan'));
  const [lihat, setLihat] = useState<NodeId | null>(null);
  const zs = E.zonaPulau(pulau), zona = zs.find((z) => z.elemen === elemen) ?? zs[0];
  const P = E.PULAU_ISI[pulau - 1], f = majuFase(S, FASE[pulau]), s = majuStage(S, pulau), n = jumlahJenis(zona.seq);
  const kini = zonaTerbuka(S, zona) ? posisiZona(S, zona) : null;
  const mode = S.profil?.mode ?? 'gabungan';
  return (
    <>
      <TopBar />
      <div className="wrap">
        <Kembali ke={() => (data.dari === 'ortu' ? go('ortu') : data.dari === 'pulau' ? go('pulau', { pulau }) : go('dunia'))} judul="Peta dua kurikulum" />
        <div className="card">
          <p className="pengantar">Satu petualangan, dua jalur. Setiap level yang kamu kuasai memajukan jalur yang memuatnya.</p>
          <DuaRel S={S} pilih={pulau} onPilih={(p) => { setPulau(p); setLihat(null); }} />
        </div>
        <div className="pasangan">
          <div className="card mer"><small>Merdeka<br />Fase {FASE[pulau]}</small><b>{f.jadi}<span> dari {f.dari} level</span></b></div>
          <div className="card cbr"><small>Cambridge<br />{namaStage(pulau)}</small><b>{s.jadi}<span> dari {s.dari} level</span></b></div>
        </div>
        <div className="zones" role="group" aria-label={'Bidang di ' + P.nama}>
          {zs.map((z) => (
            <button key={z.id} aria-pressed={z.id === zona.id} className={'zone z-' + z.elemen + (z.id === zona.id ? ' on' : '')} onClick={() => { setElemen(z.elemen); setLihat(null); }}>
              <Svg html={G.lencana(z.elemen, 34)} /><span>{z.nama}</span>
            </button>
          ))}
        </div>
        <section className="card trayek" aria-label={zona.nama + ' di ' + P.nama}>
          <h2 className="h3">{zona.nama}, {P.kelas.toLowerCase()}</h2>
          <ul className="legenda">
            <li><i className="stasiun sama" />{n.sama} di kedua jalur</li>
            {n.nas ? <li><i className="stasiun nas" />{n.nas} hanya Merdeka</li> : null}
            {n.cam ? <li><i className="stasiun cam" />{n.cam} tambahan Cambridge</li> : null}
          </ul>
          <ol className="rute2">
            {zona.seq.map((id) => {
              const L = LETAK[id], N = E.NODE[id], ok = kuasai(S, id), bk = terbuka(S, id), on = lihat === id;
              return (
                <li key={id} className={(ok ? 'jadi' : '') + (id === kini ? ' now' : '')}>
                  <button aria-expanded={on} onClick={() => setLihat(on ? null : id)}>
                    <i className={'stasiun ' + L.jenis} aria-hidden="true">{ok ? <Svg html={G.icon('check', 16, 'currentColor')} /> : null}</i>
                    <span className="isi">
                      <b>{N.title}</b>
                      <span className="sr"> {KET[L.jenis]}{ok ? ', sudah dikuasai' : ''}.</span>
                      <span className="tempat"><span className={'mer' + (L.fase ? '' : ' samar')}>{L.ketNas}</span><span className={'cbr' + (L.jenis === 'nas' ? ' samar' : '')}>{L.ketCam}</span>{id === kini ? <em>Kamu di sini</em> : null}</span>
                    </span>
                  </button>
                  {on ? (
                    <div className="duajalur">
                      <div className="mer"><small>Kurikulum Merdeka</small><p>{N.cp}</p></div>
                      <div className="cbr"><small>Cambridge</small><p>{N.cam.replace(/^Cambridge /, "")}</p></div>
                      {bk ? <button className="btn" onClick={() => go('level', { node: id })}>{ok ? 'Main lagi' : 'Mainkan'}{ok ? <Bintang n={S.nodes[id]?.bintang ?? 0} size={18} /> : null}</button>
                        : <p className="small muted">Level ini masih terkunci. {zonaTerbuka(S, zona) ? 'Kuasai level sebelumnya dulu.' : 'Zonanya terbuka setelah Gerbang Pulau ' + pulau + '.'}</p>}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ol>
        </section>
        <p className="small muted">Jalur pilihanmu: {mode === 'gabungan' ? 'gabungan, level tambahan Cambridge ikut dihitung' : mode === 'cambridge' ? 'Cambridge, level tambahannya ikut dihitung' : 'nasional, level tambahan Cambridge boleh dilewati'}. Orang tua bisa mengubahnya di laporan.</p>
        <p className="small muted">Peta ini disusun alsyamsDev dari dokumen kedua kurikulum, bukan peta resmi. Alsyams Math Quest tidak terhubung dengan Kemendikdasmen atau Cambridge.</p>
      </div>
      <Kaki />
    </>
  );
}
