'use client';
import { AWAN, BALON, adaBenua, gambarTempat } from '@/lib/gambarPeta.ts';
import type { Mode } from '@/lib/jalur.ts';
import * as A from '@/lib/seni.ts';
import { TEMPAT, namaTempat } from '@/lib/tempat.ts';
import { Svg } from './Gambar.tsx';
import s from './Peta3D.module.css';

export type StatusPulau = 'kini' | 'buka' | 'kunci' | 'segera';
const LABEL: Record<StatusPulau, string> = { kini: 'Kamu di sini', buka: 'Terbuka', kunci: 'Terkunci', segera: 'Segera hadir' };

// Letak pusat pulau: peta HP berkelok ke bawah, peta laptop tiga lajur seperti rute berlayar bolak-balik.
const HP = { w: 360, h: 1980, x: (i: number) => (i % 2 ? 250 : 110), y: (i: number) => 92 + i * 214 };
const LP = { w: 1120, h: 1325, x: (i: number) => { const b = Math.floor(i / 3), k = i % 3; return 190 + (b % 2 ? 2 - k : k) * 370; }, y: (i: number) => 185 + Math.floor(i / 3) * 435 + (i % 3 === 1 ? 34 : 0) };
const no9 = A.PULAU.map((_, i) => i);
/** Jalur terbang dari pulau i-1 ke pulau i. */
const ruasHp = (i: number) => {
  const x0 = HP.x(i - 1), y0 = HP.y(i - 1) + 20, x = HP.x(i), y = HP.y(i) + 20;
  return 'M' + x0 + ' ' + y0 + ' C' + (x0 + (x - x0) * 0.95) + ' ' + (y0 + 4) + ' ' + (x + (x - x0) * 0.1) + ' ' + (y - 140) + ' ' + x + ' ' + y;
};
const ruasLp = (i: number) => {
  const x0 = LP.x(i - 1), y0 = LP.y(i - 1) + 50, x = LP.x(i), y = LP.y(i) + 50;
  if (x === x0) { const k = x0 > 560 ? 170 : -170; return 'M' + x0 + ' ' + y0 + ' C' + (x0 + k) + ' ' + (y0 + 40) + ' ' + (x + k) + ' ' + (y - 60) + ' ' + x + ' ' + y; }
  return 'M' + x0 + ' ' + y0 + ' C' + (x0 + (x - x0) * 0.4) + ' ' + (y0 + 60) + ' ' + (x0 + (x - x0) * 0.6) + ' ' + (y + 60) + ' ' + x + ' ' + y;
};
const Rute = ({ w, h, ruas, kelas, kini }: { w: number; h: number; ruas: (i: number) => string; kelas: string; kini: number }) => (
  <svg className={s.rute + ' ' + kelas} viewBox={'0 0 ' + w + ' ' + h} aria-hidden="true">
    {no9.slice(1).map((i) => <path key={i} d={ruas(i)} className={i < kini ? s.sudah : undefined} />)}
  </svg>
);

/** Letak satu tempat di peta HP (--x, --y) dan peta laptop (--X, --Y). */
const letak = (i: number) => ({ '--x': (HP.x(i) / HP.w) * 100 + '%', '--y': (HP.y(i) / HP.h) * 100 + '%', '--X': (LP.x(i) / LP.w) * 100 + '%', '--Y': (LP.y(i) / LP.h) * 100 + '%', '--n': i }) as React.CSSProperties;

/** Peta sembilan tempat 3D. Tempat yang belum terbuka masih gelap, dan menyala saat Kapten Syams sampai di sana. `kini` adalah tempat balonnya sekarang. */
export function PetaPulau({ mode, status, kini, onPilih, onKunci }: {
  mode: Mode; status: (no: number) => StatusPulau; kini: number; onPilih: (no: number, gambar: HTMLElement | null) => void; onKunci: (no: number) => void;
}) {
  return (
    <ol className={s.peta} aria-label={'Rute ' + (mode === 'dunia' ? 'benua' : mode === 'padu' ? 'pulau dan benua' : 'pulau')}>
      {no9.map((i) => {
        const no = i + 1, P = A.PULAU[i], nama = namaTempat(no, mode), dua = mode === 'padu' && adaBenua(no), st = status(no), bisa = st === 'kini' || st === 'buka';
        return (
          <li key={no} className={s.pl + ' ' + s[st] + (dua ? ' ' + s.dua : '')} style={letak(i)}>
            <button data-act={bisa ? 'island' : 'locked'} data-arg={i} aria-label={nama + ', ' + P.k + ', ' + LABEL[st].toLowerCase()}
              onClick={(e) => (bisa ? onPilih(no, e.currentTarget.querySelector('img')) : onKunci(no))}>
              <span className={s.gbr}>
                <img src={gambarTempat(no, mode)} alt="" width={476} height={482} loading={i < 3 || Math.abs(no - kini) < 2 ? 'eager' : 'lazy'} />
                {dua ? <img className={s.benua} src={gambarTempat(no, 'dunia')} alt="" width={476} height={482} loading={i < 3 || Math.abs(no - kini) < 2 ? 'eager' : 'lazy'} /> : null}
                {st === 'segera' ? <><img className={s.awan1} src={AWAN} alt="" width={300} height={116} loading="lazy" /><img className={s.awan2} src={AWAN} alt="" width={300} height={116} loading="lazy" /></> : null}
              </span>
              <span className={s.plat}>
                <b>{no}. {nama}</b>
                <span className={s.kls}>{P.k}{TEMPAT[i] ? ' · ' + TEMPAT[i].topik : ''}</span>
                <span className={s.rinci}>{P.isi}</span>
                <span className={s.cap}>{bisa ? null : <Svg html={A.icon(st === 'kunci' ? 'lock' : 'clock', 13)} />}{LABEL[st]}</span>
              </span>
            </button>
          </li>
        );
      })}
      <li aria-hidden="true" className={[s.pl, s.udara, kini % 2 ? '' : s.kanan, mode === 'padu' ? s.dua : ''].join(' ')} data-no={kini} style={letak(kini - 1)}><img className={s.balon} src={BALON} alt="" width={225} height={300} /></li>
      <li aria-hidden="true" className={s.lapis}><Rute w={HP.w} h={HP.h} ruas={ruasHp} kelas={s.hp} kini={kini} /><Rute w={LP.w} h={LP.h} ruas={ruasLp} kelas={s.lp} kini={kini} /></li>
    </ol>
  );
}
