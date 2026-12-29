'use client';
import { useState } from 'react';
import * as G from '@/lib/gfx.ts';
import { daftarPemain } from '@/lib/kunci.ts';
import { Kaki, Svg, useGame } from '../ui.tsx';

/** Siapa yang bermain? Setiap pemain punya kemajuan sendiri di perangkat ini. */
export function PilihPemain() {
  const { go, gantiPemain, toast, akun } = useGame();
  const [P] = useState(daftarPemain);
  return (
    <>
      <div className="wrap awal">
        <div className="lvtop"><button className="ibtn" onClick={() => go('sambut')} aria-label="Kembali"><Svg html={G.icon('back')} /></button></div>
        <h1 className="tengah">Siapa yang bermain?</h1>
        <ul className="pemain">
          {P.map((p, i) => (
            <li key={p.id}><button onClick={() => { if (!gantiPemain(p.id)) toast('Pemain ini belum bisa dibuka. Penyimpanan perangkat mungkin penuh.'); }}>
              <span className={'ava w' + (i % 5)} aria-hidden="true">{(p.nama || 'P').slice(0, 1).toUpperCase()}</span>
              <b>{p.nama || 'Tanpa nama'}</b><small>Kelas {p.kelas} · {p.xp} XP</small>
            </button></li>
          ))}
          <li><button className="tambah" onClick={() => go('kenalan')}><span className="ava" aria-hidden="true">+</span><b>Pemain baru</b><small>Mulai dari perkenalan</small></button></li>
        </ul>
        <p className="muted small tengah">Kemajuan setiap pemain disimpan terpisah di perangkat ini. Menambah pemain baru tidak menghapus yang lain.</p>
        {akun && !akun.masuk ? <p className="tengah"><button className="link" onClick={() => akun.buka('daftar')}>Simpan kemajuan ke akun orang tua</button></p> : null}
      </div>
      <Kaki />
    </>
  );
}
