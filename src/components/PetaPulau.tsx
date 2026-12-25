'use client';
import * as A from '@/lib/seni.ts';
import { Svg } from './Gambar.tsx';

export type StatusPulau = 'kini' | 'buka' | 'kunci' | 'segera';
const LABEL: Record<StatusPulau, string> = { kini: 'Kamu di sini', buka: 'Terbuka', kunci: 'Terkunci', segera: 'Segera hadir' };

// Letak pulau: peta HP berkelok ke bawah, peta laptop tiga lajur seperti rute berlayar bolak-balik.
const HP = { w: 360, h: 1290, x: (i: number) => (i % 2 ? 262 : 98), y: (i: number) => 74 + i * 137 };
const LP = { w: 1120, h: 1060, x: (i: number) => { const b = Math.floor(i / 3), k = i % 3; return 186 + (b % 2 ? 2 - k : k) * 374; }, y: (i: number) => 132 + Math.floor(i / 3) * 360 + (i % 3 === 1 ? 26 : 0) };
const no9 = A.PULAU.map((_, i) => i);
const ruteHp = no9.slice(1).reduce((s, i) => {
  const x0 = HP.x(i - 1), y0 = HP.y(i - 1) + 14, x = HP.x(i), y = HP.y(i) + 14;
  return s + ' C' + (x0 + (x - x0) * 0.75) + ' ' + (y0 + 8) + ' ' + (x - (x - x0) * 0.05) + ' ' + (y - 80) + ' ' + x + ' ' + y;
}, 'M' + HP.x(0) + ' ' + (HP.y(0) + 14));
const ruteLp = no9.slice(1).reduce((s, i) => {
  const x0 = LP.x(i - 1), y0 = LP.y(i - 1) + 34, x = LP.x(i), y = LP.y(i) + 34;
  if (x === x0) { const k = x0 > 560 ? 150 : -150; return s + ' C' + (x0 + k) + ' ' + (y0 + 40) + ' ' + (x + k) + ' ' + (y - 40) + ' ' + x + ' ' + y; }
  return s + ' C' + (x0 + (x - x0) * 0.4) + ' ' + (y0 + 46) + ' ' + (x0 + (x - x0) * 0.6) + ' ' + (y + 46) + ' ' + x + ' ' + y;
}, 'M' + LP.x(0) + ' ' + (LP.y(0) + 34));
const rute = (w: number, h: number, d: string, kelas: string) => (
  <svg className={'rute ' + kelas} viewBox={'0 0 ' + w + ' ' + h} aria-hidden="true"><path d={d} /></svg>
);

/** Peta sembilan pulau. Tanpa `onPilih` peta hanya untuk dilihat, seperti di halaman awal. */
export function PetaPulau({ status, onPilih, onKunci, rincian }: {
  status: (no: number) => StatusPulau; onPilih?: (no: number) => void; onKunci?: (no: number) => void; rincian?: boolean;
}) {
  return (
    <ol className="peta" aria-label="Rute sembilan pulau">
      {no9.map((i) => {
        const no = i + 1, P = A.PULAU[i], st = status(no);
        const gaya = { '--x': (HP.x(i) / HP.w) * 100 + '%', '--y': (HP.y(i) / HP.h) * 100 + '%', '--X': (LP.x(i) / LP.w) * 100 + '%', '--Y': (LP.y(i) / LP.h) * 100 + '%' } as React.CSSProperties;
        const isi = (
          <>
            <Svg className="gbr" html={A.pulau(no, { kabut: st === 'segera' })} />
            <span className="plat">
              <b>{no}. {P.n}</b>
              <span className="kls">{P.k}</span>
              {rincian ? <span className="rinci">{P.isi}</span> : null}
              {!rincian || st === 'segera' ? <span className={'cap ' + st}>{st === 'kunci' || st === 'segera' ? <Svg html={A.icon(st === 'kunci' ? 'lock' : 'clock', 13)} /> : null}{LABEL[st]}</span> : null}
            </span>
          </>
        );
        return (
          <li key={no} className={'pl ' + st} style={gaya}>
            {st === 'kini' ? <Svg className="kapal" html={A.pinisi()} /> : null}
            {onPilih ? (
              <button data-act={st === 'kini' || st === 'buka' ? 'island' : 'locked'} data-arg={i}
                aria-label={P.n + ', ' + P.k + ', ' + LABEL[st].toLowerCase()}
                onClick={() => (st === 'kini' || st === 'buka' ? onPilih(no) : onKunci?.(no))}>{isi}</button>
            ) : <div>{isi}</div>}
          </li>
        );
      })}
      <li aria-hidden="true" className="lapis">{rute(HP.w, HP.h, ruteHp, 'hp')}{rute(LP.w, LP.h, ruteLp, 'lp')}</li>
    </ol>
  );
}
