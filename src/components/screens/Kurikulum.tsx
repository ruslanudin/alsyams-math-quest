'use client';
import { useState } from 'react';
import * as G from '@/lib/gfx.ts';
import * as E from '@/lib/engine.ts';
import type { NodeId } from '@/lib/engine.ts';
import { KEMBAR } from '@/lib/gabungan.ts';
import { JALUR_DUNIA, JALUR_GABUNGAN, JALUR_INDONESIA, namaJalur } from '@/lib/jalur.ts';
import { FASE, LETAK, jumlahJenis, majuDunia, majuFase, majuGabungan, type Maju } from '@/lib/kurikulum.ts';
import { kuasai, posisi, posisiZona, terbuka, zonaTerbuka, pulauDi, type State } from '@/lib/store.ts';
import { Bintang, Kaki, Kembali, Svg, TopBar, useGame } from '../ui.tsx';

const FASE_KOLOM: [string, number][] = [['A', 1], ['B', 1], ['C', 1], ['D', 3]];
const kelasPendek = (p: number) => E.PULAU_ISI[p - 1].kelas.replace('Kelas ', '');

const Ruas = ({ jalur, nama, m, lebar = 1, kini }: { jalur: 'mer' | 'gab' | 'dun'; nama: string; m: Maju; lebar?: number; kini: boolean }) => (
  <div className={'ruas ' + jalur + (kini ? ' kini' : '')} style={{ gridColumn: 'span ' + lebar }}>
    <span>{nama}</span><div className="rel" role="img" aria-label={nama + ', ' + m.jadi + ' dari ' + m.dari + ' level dikuasai'}><i style={{ width: m.persen + '%' }} /></div><small>{m.persen}%</small>
  </div>
);

/** Rel kemajuan setiap jalur yang disejajarkan menurut kelas. Dipakai juga di laporan orang tua. */
export function DuaRel({ S, pilih, onPilih, gabungan = true }: { S: State; pilih?: number; onPilih?: (p: number) => void; gabungan?: boolean }) {
  return (
    <div className="duarel">
      {onPilih ? (
        <div className="kelas-baris" role="group" aria-label="Pilih kelas">
          {E.PULAU_ISI.map((p) => <button key={p.no} aria-pressed={p.no === pilih} aria-label={p.kelas + ', ' + pulauDi(S, p.no).nama} onClick={() => onPilih(p.no)}><small>Kelas</small>{kelasPendek(p.no)}</button>)}
        </div>
      ) : null}
      <p className="relnama mer">{JALUR_INDONESIA}</p>
      <div className="relbaris">{FASE_KOLOM.map(([f, n]) => <Ruas key={f} jalur="mer" nama={'Fase ' + f} m={majuFase(S, f)} lebar={n} kini={!!pilih && FASE[pilih] === f} />)}</div>
      <p className="relnama dun">{JALUR_DUNIA}</p>
      <div className="relbaris">{E.PULAU_ISI.map((p) => <Ruas key={p.no} jalur="dun" nama={'Kl. ' + kelasPendek(p.no)} m={majuDunia(S, p.no)} kini={p.no === pilih} />)}</div>
      {gabungan ? <><p className="relnama">{JALUR_GABUNGAN}</p>
        <div className="relbaris">{E.PULAU_ISI.map((p) => <Ruas key={p.no} jalur="gab" nama={'Kl. ' + kelasPendek(p.no)} m={majuGabungan(S, p.no)} kini={p.no === pilih} />)}</div></> : null}
    </div>
  );
}

const KET = { sama: 'Ada di semua jalur', plus: 'Tambahan ' + JALUR_DUNIA } as const;

export function Kurikulum() {
  const { S, go, data } = useGame();
  const [pulau, setPulau] = useState(() => Number(data.pulau) || Math.min(posisi(S).pulau, E.PULAU_ISI.length));
  const [elemen, setElemen] = useState<string>(() => String(data.elemen ?? 'bilangan'));
  const [lihat, setLihat] = useState<NodeId | null>(null);
  const zs = E.zonaPulau(pulau), zona = zs.find((z) => z.elemen === elemen) ?? zs[0];
  const P = pulauDi(S, pulau), f = majuFase(S, FASE[pulau]), s = majuDunia(S, pulau), n = jumlahJenis(zona.seq);
  const kini = zonaTerbuka(S, zona) ? posisiZona(S, zona) : null;
  const mode = S.profil?.mode ?? 'dunia', padu = mode === 'padu', sekolah = majuGabungan(S, pulau, 'sama'), tantang = majuGabungan(S, pulau, 'plus');
  const lagi = zona.seq.filter((id) => KEMBAR[id]).length;
  const nanti = (id: NodeId) => { const k = padu ? KEMBAR[id] : undefined; return k ? E.PULAU_ISI[E.ZONA_BY[E.NODE[k].zona].pulau - 1].kelas.toLowerCase() : null; };
  return (
    <>
      <TopBar />
      <div className="wrap">
        <Kembali ke={() => (data.dari === 'ortu' ? go('ortu') : data.dari === 'pulau' ? go('pulau', { pulau }) : go('dunia'))} judul="Peta jalur belajar" />
        <div className="card">
          <p className="pengantar">{padu ? <>Di {JALUR_GABUNGAN}, setiap topik sekolah langsung diteruskan ke tantangan dunianya. Topik yang datang dua kali cukup sekali.</> : <>{JALUR_INDONESIA} dan {JALUR_DUNIA} punya dasar yang sama. {JALUR_DUNIA} lalu melangkah lebih jauh dengan topik lanjutan.</>}</p>
          <DuaRel S={S} pilih={pulau} onPilih={(p) => { setPulau(p); setLihat(null); }} />
        </div>
        {padu ? (
          <div className="pasangan">
            <div className="card mer"><small>Materi sekolah<br />{P.kelas}</small><b>{sekolah.jadi}<span> dari {sekolah.dari} level</span></b></div>
            <div className="card dun"><small>Tantangan dunia<br />{P.kelas}</small><b>{tantang.jadi}<span> dari {tantang.dari} level</span></b></div>
          </div>
        ) : (
          <div className="pasangan">
            <div className="card mer"><small>{JALUR_INDONESIA}<br />Fase {FASE[pulau]}</small><b>{f.jadi}<span> dari {f.dari} level</span></b></div>
            <div className="card dun"><small>{JALUR_DUNIA}<br />{P.kelas}</small><b>{s.jadi}<span> dari {s.dari} level</span></b></div>
          </div>
        )}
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
            <li><i className="stasiun sama" />{n.sama} di semua jalur</li>
            {padu ? <><li><i className="stasiun plus" />{n.plus - lagi} tantangan dunia</li>{lagi ? <li>{lagi} topik datang lagi nanti</li> : null}</> : n.plus ? <li><i className="stasiun plus" />{n.plus} tambahan {JALUR_DUNIA}</li> : null}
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
                      <span className="tempat"><span className={'mer' + (L.fase ? '' : ' samar')}>{L.ketNas}</span><span className="dun">{L.fase ? JALUR_DUNIA : nanti(id) ? 'Topiknya datang lagi di ' + nanti(id) : padu ? 'Tantangan dunia' : KET.plus}</span>{id === kini ? <em>Kamu di sini</em> : null}</span>
                    </span>
                  </button>
                  {on ? (
                    <div className="duajalur">
                      <div className="mer"><small>Materi sekolah</small><p>{N.cp}</p></div>
                      <div className="dun"><small>Yang dilatih</small><p>{N.bisa}</p></div>
                      {bk ? <button className="btn" onClick={() => go('level', { node: id })}>{ok ? 'Main lagi' : 'Mainkan'}{ok ? <Bintang n={S.nodes[id]?.bintang ?? 0} size={18} /> : null}</button>
                        : <p className="small muted">Level ini masih terkunci. {zonaTerbuka(S, zona) ? 'Kuasai level sebelumnya dulu.' : 'Zonanya terbuka setelah Gerbang ke ' + P.nama + '.'}</p>}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ol>
        </section>
        <p className="small muted">Jalur pilihanmu: {namaJalur(mode)}, {padu ? 'tantangan dunia ikut dihitung, kecuali yang topiknya datang lagi' : mode === 'dunia' ? 'level tambahan ikut dihitung' : 'level tambahan boleh dilewati'}. Orang tua bisa mengubahnya di laporan.</p>
        <p className="small muted">Peta ini disusun alsyamsDev dengan acuan Capaian Pembelajaran, bukan peta resmi. Alsyams Math Quest tidak terhubung dengan Kemendikdasmen.</p>
      </div>
      <Kaki />
    </>
  );
}
