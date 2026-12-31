'use client';
import { createContext, useContext, type ReactNode } from 'react';
import * as G from '@/lib/gfx.ts';
import type { Soal } from '@/lib/engine.ts';
import { adaSurat } from '@/lib/bab.ts';
import { rangkaian, type Profil, type State } from '@/lib/store.ts';
import { Svg } from './Gambar.tsx';
import { LogoAlsyams } from './Logo.tsx';

export type Layar =
  | 'sambut' | 'pemain' | 'kenalan' | 'minat' | 'tesIntro' | 'tes' | 'tesHasil'
  | 'dunia' | 'pulau' | 'level' | 'levelAkhir' | 'misi' | 'gerbangOrtu' | 'ortu' | 'gerbang' | 'pesta' | 'taman' | 'harta' | 'paket' | 'pemadam'
  | 'detektif' | 'latihan' | 'kurikulum' | 'kampung' | 'rapor' | 'tka' | 'bekal' | 'bab' | 'babTamat' | 'bab2' | 'ortuBab';

/** Cara membuka halaman akun dari halaman awal dan dari dalam permainan. */
export interface AksesAkun { masuk: boolean; buka: (h: 'daftar' | 'masuk' | 'anak' | 'akun') => void }
export interface Ctx {
  S: State;
  ubah: (fn: (S: State) => void) => void;
  go: (l: Layar, data?: Record<string, unknown>) => void;
  data: Record<string, unknown>;
  toast: (m: string) => void;
  bacakan: (teks: string, paksa?: boolean) => void;
  /** Membuat pemain baru dan menjadikannya aktif. Pemain sebelumnya tetap tersimpan. Salah bila penyimpanan penuh. */
  kenalkan: (profil: Profil) => boolean;
  gantiPemain: (id: string) => boolean;
  /** Menghapus kemajuan pemain aktif, lalu kembali ke halaman awal. */
  hapusPemain: () => void;
  /** Akun orang tua, atau null bila fitur akun belum dinyalakan. */
  akun: AksesAkun | null;
}
export const GameCtx = createContext<Ctx | null>(null);
export const useGame = () => {
  const c = useContext(GameCtx);
  if (!c) throw new Error('useGame di luar GameCtx');
  return c;
};

export { Svg };

export const Bintang = ({ n, size = 16 }: { n: number; size?: number }) => (
  <>{[1, 2, 3].map((i) => <Svg key={i} html={G.star(size, i <= n)} />)}</>
);

export function TopBar() {
  const { S, go } = useGame(), surat = adaSurat(S);
  return (
    <header className="top">
      <div className="top-isi">
        <button className="ibtn" onClick={() => go('dunia')} aria-label="Peta dunia"><Svg html={G.icon('map')} /></button>
        <button className="brand" onClick={() => go('sambut')} aria-label="Alsyams Math Quest, ke halaman awal"><LogoAlsyams lebar={152} /></button>
        <span className="chip" title="XP"><Svg html={G.koin(18)} /><span>{S.xp}</span><span className="sr"> XP</span></span>
        <span className="chip" title="Rangkaian hari"><Svg html={G.icon('flame', 18, 'var(--sun2)')} /><span>{rangkaian(S)}</span><span className="sr"> hari</span></span>
        <button className={'ibtn' + (surat ? ' ada-surat' : '')} onClick={() => go('gerbangOrtu')} aria-label={'Untuk orang tua' + (surat ? ', ada 1 surat' : '')}><Svg html={G.icon('user')} />{surat ? <i aria-hidden="true">1</i> : null}</button>
      </div>
    </header>
  );
}

export const Kaki = () => <footer className="foot">© 2026 alsyamsDev Production</footer>;

export function Kembali({ ke, judul, kanan }: { ke: () => void; judul: string; kanan?: ReactNode }) {
  return (
    <div className="lvtop">
      <button className="ibtn" onClick={ke} aria-label="Kembali"><Svg html={G.icon('back')} /></button>
      <h1>{judul}</h1>
      {kanan}
    </div>
  );
}

export function Mentor({ pesan, label, mood, children }: { pesan: ReactNode; label?: string; mood?: string; children?: ReactNode }) {
  return (
    <div className="mentor"><div className="mentor-isi">
      <Svg className="tokoh" html={G.syamsi(76, mood)} />
      <div className="bubble" aria-live="polite">
        <span className="who">Kapten Syams{label ? ' · ' + label : ''}</span>
        <p>{pesan}</p>
        {children ? <div className="acts">{children}</div> : null}
      </div>
    </div></div>
  );
}

export function Sapa({ children, mood }: { children: ReactNode; mood?: string }) {
  return (
    <div className="sapa">
      <Svg className="tokoh" html={G.syamsi(104, mood)} />
      <div className="bubble"><span className="who">Kapten Syams</span><p>{children}</p></div>
    </div>
  );
}

const EQ = /^[\d\s+−×=?_,.:/%]+$/;
export function KartuSoal({ q, salah = [], benar = null, kunci = false, hintVis = false, pilih, jenis, sisipan, onJawab }: {
  /** Nama jenis soal di atas kartu, dan isi tambahan di antara gambar dan pilihan. */ jenis?: string; sisipan?: ReactNode;
  q: Soal; salah?: number[]; benar?: number | null; kunci?: boolean; hintVis?: boolean; /** Pilihan sementara yang masih bisa diganti (simulasi). */ pilih?: number | null; onJawab: (i: number, el: Element) => void;
}) {
  const { bacakan } = useGame();
  const parts = q.prompt.split('__');
  const kata = q.choices.some((c) => !/^[\d<>=.,%/−]+$/.test(c.label)), panjang = q.choices.some((c) => !c.gambar && c.label.length > 34);
  // Tiga pilihan berdampingan hanya kalau setiap katanya muat di sepertiga layar ponsel.
  const sempit = !panjang && q.choices.length === 3 && q.choices.some((c) => !c.gambar && (c.label.length > 24 || c.label.split(' ').some((k) => k.length > 8))), hitung = EQ.test(q.prompt), n = q.prompt.length;
  return (
    <div className="card q">
      {jenis ? <p className="jenis">{jenis}</p> : null}
      <div className="qtext">
        <button className="say" onClick={() => bacakan(q.say || q.prompt, true)} aria-label="Bacakan soal"><Svg html={G.icon('speak')} /></button>
        <p className={hitung ? (n > 13 ? 'eq panjang' : n > 9 ? 'eq sedang' : 'eq') : n > 90 ? 'cerita' : ''}>
          {parts.map((p, i) => (<span key={i}>{p}{i < parts.length - 1 ? <span style={{ color: 'var(--sea)' }}>…</span> : null}</span>))}
        </p>
      </div>
      {q.visual ? <div className="vis"><Svg html={G.visual(q.visual)} /></div> : null}
      {hintVis && q.hintVisual ? <div className="vis hintvis"><Svg html={G.visual(q.hintVisual)} /></div> : null}
      {sisipan}
      <div className={'choices' + (panjang ? ' c1' : sempit ? ' c1 tengah' : q.choices.length === 3 ? ' c3' : '')}>
        {q.choices.map((c, i) => {
          const no = salah.includes(i);
          const rupa = c.gambar ? ' img' : kata ? ' txt' : '';
          return (
            <button key={i} className={'ch' + rupa + (no ? ' no' : '') + (benar === i ? ' yes' : '') + (pilih === i ? ' pilih' : '')} aria-pressed={pilih === undefined ? undefined : pilih === i} disabled={kunci || no} onClick={(e) => onJawab(i, e.currentTarget)} aria-label={c.gambar ? c.label : undefined}>
              {c.gambar ? <Svg html={G.visual(c.gambar)} /> : c.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
