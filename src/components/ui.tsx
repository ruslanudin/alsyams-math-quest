'use client';
import { createContext, useContext, type ReactNode } from 'react';
import * as G from '@/lib/gfx.ts';
import type { Soal } from '@/lib/engine.ts';
import { rangkaian, type State } from '@/lib/store.ts';

export type Layar =
  | 'sambut' | 'kenalan' | 'minat' | 'tesIntro' | 'tes' | 'tesHasil'
  | 'dunia' | 'pulau' | 'level' | 'levelAkhir' | 'misi' | 'gerbangOrtu' | 'ortu' | 'gerbang' | 'pesta' | 'taman' | 'harta' | 'paket';

export interface Ctx {
  S: State;
  ubah: (fn: (S: State) => void) => void;
  go: (l: Layar, data?: Record<string, unknown>) => void;
  data: Record<string, unknown>;
  toast: (m: string) => void;
  bacakan: (teks: string, paksa?: boolean) => void;
}
export const GameCtx = createContext<Ctx | null>(null);
export const useGame = () => {
  const c = useContext(GameCtx);
  if (!c) throw new Error('useGame di luar GameCtx');
  return c;
};

/** Memasang string SVG dari src/lib/gfx.ts (gambar milik aplikasi, bukan masukan pengguna). */
export function Svg({ html, className, style }: { html: string; className?: string; style?: React.CSSProperties }) {
  return <span className={className} style={{ display: 'inline-flex', ...style }} dangerouslySetInnerHTML={{ __html: html }} />;
}

export const Bintang = ({ n, size = 16 }: { n: number; size?: number }) => (
  <>{[1, 2, 3].map((i) => <Svg key={i} html={G.star(size, i <= n)} />)}</>
);

export function TopBar() {
  const { S, go } = useGame();
  return (
    <header className="top">
      <button className="ibtn" onClick={() => go('dunia')} aria-label="Peta dunia"><Svg html={G.icon('map')} /></button>
      <div className="brand"><Svg html={G.syamsi(28)} /><span>Alsyams Math Quest</span></div>
      <span className="chip" title="XP"><Svg html={G.koin(18)} /><span>{S.xp}</span><span className="sr"> XP</span></span>
      <span className="chip" title="Rangkaian hari"><Svg html={G.icon('flame', 18, '#ffe27a')} /><span>{rangkaian(S)}</span><span className="sr"> hari</span></span>
      <button className="ibtn" onClick={() => go('gerbangOrtu')} aria-label="Untuk orang tua"><Svg html={G.icon('user')} /></button>
    </header>
  );
}

export const Kaki = () => <footer className="foot">© 2026 alsyamsDev Production · Prototipe Pulau 1–5</footer>;

export function Kembali({ ke, judul, kanan }: { ke: () => void; judul: string; kanan?: ReactNode }) {
  return (
    <div className="lvtop">
      <button className="ibtn" style={{ background: 'var(--card)' }} onClick={ke} aria-label="Kembali"><Svg html={G.icon('back')} /></button>
      <h3>{judul}</h3>
      {kanan}
    </div>
  );
}

export function Mentor({ pesan, label, mood, children }: { pesan: string; label?: string; mood?: string; children?: ReactNode }) {
  return (
    <div className="mentor">
      <Svg html={G.syamsi(56, mood)} />
      <div className="bubble" aria-live="polite">
        <span className="who">Syamsi{label ? ' · ' + label : ''}</span>
        <br />
        {pesan}
        {children ? <div className="acts">{children}</div> : null}
      </div>
    </div>
  );
}

export function Sapa({ children, mood }: { children: ReactNode; mood?: string }) {
  return (
    <div className="row" style={{ flexWrap: 'nowrap' }}>
      <Svg html={G.syamsi(72, mood)} />
      <div className="bubble"><span className="who">Syamsi</span><br />{children}</div>
    </div>
  );
}

const EQ = /^[\d\s+−×=?_,.:/%]+$/;
export function KartuSoal({ q, salah = [], benar = null, kunci = false, hintVis = false, onJawab }: {
  q: Soal; salah?: number[]; benar?: number | null; kunci?: boolean; hintVis?: boolean; onJawab: (i: number) => void;
}) {
  const { bacakan } = useGame();
  const parts = q.prompt.split('__');
  const kata = q.choices.some((c) => !/^[\d<>=.,%/−]+$/.test(c.label));
  return (
    <div className="card q">
      <div className="qtext">
        <p className={EQ.test(q.prompt) ? (q.prompt.length > 16 ? 'eq panjang' : 'eq') : ''}>
          {parts.map((p, i) => (<span key={i}>{p}{i < parts.length - 1 ? <span style={{ color: 'var(--sea)' }}>…</span> : null}</span>))}
        </p>
        <button className="say" onClick={() => bacakan(q.say || q.prompt, true)} aria-label="Bacakan soal"><Svg html={G.icon('speak')} /></button>
      </div>
      {q.visual ? <div className="vis"><Svg html={G.visual(q.visual)} /></div> : null}
      {hintVis && q.hintVisual ? <div className="vis hintvis"><Svg html={G.visual(q.hintVisual)} /></div> : null}
      <div className={'choices' + (q.choices.length === 3 ? ' c3' : '')}>
        {q.choices.map((c, i) => {
          const no = salah.includes(i);
          const jenis = c.gambar ? ' img' : kata ? ' txt' : '';
          return (
            <button key={i} className={'ch' + jenis + (no ? ' no' : '') + (benar === i ? ' yes' : '')} disabled={kunci || no} onClick={() => onJawab(i)} aria-label={c.gambar ? c.label : undefined}>
              {c.gambar ? <Svg html={G.visual(c.gambar)} /> : c.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
