'use client';
import { useState } from 'react';
import * as G from '@/lib/gfx.ts';
import * as E from '@/lib/engine.ts';
import { namaJalur, type Mode } from '@/lib/jalur.ts';
import { lewatiUji } from '@/lib/store.ts';
import { terbatas } from '@/lib/bab.ts';
import { batasUji } from '@/lib/ujiawal.ts';
import { Kaki, Sapa, Svg, useGame } from '../ui.tsx';

/** Bingkai layar perkenalan: langit, laut, dan jejak langkah supaya anak tahu sudah sampai mana. */
function Bingkai({ langkah, children }: { langkah: 1 | 2 | 3; children: React.ReactNode }) {
  const { go, data } = useGame();
  return (
    <>
      <div className="wrap awal">
        <div className="lvtop">
          <button className="ibtn" onClick={() => (langkah === 2 ? go('kenalan', data) : go('sambut'))} aria-label="Kembali"><Svg html={G.icon('back')} /></button>
          <div className="dots" role="img" aria-label={'Langkah ' + langkah + ' dari 3'}>{[1, 2, 3].map((k) => <i key={k} className={k < langkah ? 'ok' : k === langkah ? 'cur' : ''} />)}</div>
        </div>
        {children}
      </div>
      <Kaki />
    </>
  );
}

export function Kenalan() {
  const { go, data } = useGame();
  const [nama, setNama] = useState(String(data.nama ?? ''));
  const [kelas, setKelas] = useState<number | null>(data.kelas ? Number(data.kelas) : null);
  const [mode, setMode] = useState<Mode | null>((data.mode as Mode) ?? null);
  const jenjang = [{ j: 'SD', k: [1, 2, 3, 4, 5, 6] }, { j: 'SMP', k: [7, 8, 9] }];
  const jalur: [Mode, string][] = [['nasional', 'Materi wajib Kurikulum Merdeka'], ['dunia', 'Materi wajib ditambah topik lanjutan']];
  return (
    <Bingkai langkah={1}>
      <h1 className="sr">Kenalan dengan Kapten Syams</h1>
      <Sapa>Selamat datang di kapal. Aku Kapten Syams, teman berlayarmu. Siapa namamu?</Sapa>
      <div className="card form">
        <div className="bagian">
          <label htmlFor="nama"><h2 className="h3">Nama panggilanmu</h2></label>
          <input id="nama" className="field" maxLength={20} autoComplete="off" placeholder="Misalnya Dina" value={nama} onChange={(e) => setNama(e.target.value)} />
        </div>
        <div className="bagian">
          <h2 className="h3">Kelas berapa?</h2>
          <div className="kelas">
            {jenjang.map(({ j, k }) => (
              <div key={j} className={'jenjang ' + j} role="group" aria-label={'Jenjang ' + j}><span>{j}</span>
                {k.map((n) => <button key={n} className="opt" aria-pressed={kelas === n} onClick={() => setKelas(n)}><small>Kelas </small>{n}</button>)}
              </div>
            ))}
          </div>
          <p className="muted small" aria-live="polite">{kelas ? 'Pulau untuk kelasmu: ' + E.PULAU_ISI[E.pulauKelas(kelas) - 1].nama + '. Tes singkat nanti bisa menggeser titik mulaimu.' : 'Pulau untuk SMA segera hadir.'}</p>
        </div>
        <div className="bagian">
          <h2 className="h3">Pilih jalur</h2>
          <div className="opts">
            {jalur.map(([v, d]) => <button key={v} className="opt" aria-pressed={mode === v} onClick={() => setMode(v)}>{namaJalur(v)}<small>{d}</small></button>)}
          </div>
          <p className="muted small">Jalur hanya mengubah level yang wajib. Orang tua bisa menggantinya kapan saja.</p>
        </div>
        <button className="btn wide" disabled={!kelas || !mode} onClick={() => go('minat', { nama: nama.trim().slice(0, 20), kelas, mode })}>Lanjut</button>
        {!kelas || !mode ? <p className="muted small tengah">Pilih kelas dan jalur untuk melanjutkan.</p> : null}
      </div>
    </Bingkai>
  );
}

const MINAT = [
  { id: 'game', label: 'Membuat game', ic: 'game' },
  { id: 'usaha', label: 'Berjualan', ic: 'shop' },
  { id: 'seni', label: 'Menggambar', ic: 'brush' },
  { id: 'sains', label: 'Meneliti alam', ic: 'leaf' },
];
export const labelMinat = (id: string) => MINAT.find((m) => m.id === id)?.label ?? 'belum dipilih';

export function Minat() {
  const { kenalkan, go, data, toast } = useGame();
  const pilih = (id: string) => {
    if (kenalkan({ nama: String(data.nama ?? ''), kelas: Number(data.kelas), mode: data.mode as Mode, minat: id })) go('tesIntro');
    else toast('Penyimpanan di perangkat ini penuh atau dimatikan, jadi pemain baru belum bisa dibuat.');
  };
  return (
    <Bingkai langkah={2}>
      <h1 className="sr">Pilih kesukaanmu</h1>
      <Sapa>Salam kenal{data.nama ? ', ' + String(data.nama) : ''}! Kamu paling suka yang mana?</Sapa>
      <div className="minat">
        {MINAT.map((m, i) => (
          <button key={m.id} className={'opt m' + (i + 1)} onClick={() => pilih(m.id)}>
            <Svg html={G.icon(m.ic, 44)} />{m.label}
          </button>
        ))}
      </div>
    </Bingkai>
  );
}

export function TesIntro() {
  const { S, go, ubah } = useGame();
  const J = S.ujiJalan, sudah = J?.catatan.length ?? 0, ulang = !!S.tes, pernah = !!S.tes && !S.tes.lewat;
  return (
    <Bingkai langkah={3}>
      <div className="card center tesintro">
        <Svg html={G.syamsi(140)} />
        <h1>{sudah ? 'Lanjutkan uji awalmu' : pernah ? 'Uji awal sekali lagi' : 'Uji awal dulu, ya'}</h1>
        <p>{sudah ? 'Kamu sudah mengerjakan ' + sudah + ' soal. Jawabanmu tersimpan, jadi tinggal meneruskan.'
          : ulang ? 'Kemajuanmu tetap aman. Hasilnya dipakai untuk memperbarui titik mulaimu.'
            : 'Ini bukan ulangan. Jawab sebisanya, supaya aku tahu dari mana kamu mulai di setiap bidang.'}</p>
        <ul className="bidang">{E.ELEMEN.map((z) => <li key={z.id} className={'z-' + z.id}><Svg html={G.lencana(z.id, 44)} />{z.nama}</li>)}</ul>
        <button className="btn wide" onClick={() => go('tes')} autoFocus>{sudah ? 'Lanjutkan uji' : 'Mulai tes'}</button>
        <p className="muted small">{J ? 'Tersisa paling banyak ' + (batasUji(J) - sudah) + ' soal.' : 'Biasanya 15 sampai 25 soal, paling banyak 34.'}</p>
        {sudah ? <button className="link" onClick={() => { ubah((S2) => { delete S2.ujiJalan; }); go('tes'); }}>Ulangi dari soal pertama</button> : null}
        {ulang ? <button className="link" onClick={() => go('dunia')}>Kembali ke peta</button>
          : <button className="link" onClick={() => { ubah(lewatiUji); go('dunia'); }}>Lewati, langsung ke {terbatas(S) ? 'Bab 1' : E.PULAU_ISI[E.pulauMain(S.profil?.kelas ?? 1) - 1].nama}</button>}
      </div>
    </Bingkai>
  );
}
