'use client';
/* Kartu soal yang diisi sendiri: isian angka, soal bertahap, dan jawaban teman yang diperiksa. */
import { useEffect, useRef, useState } from 'react';
import * as G from '@/lib/gfx.ts';
import { lisan, type Soal } from '@/lib/engine.ts';
import { baca, petunjukNilai, tombolIsi, urai } from '@/lib/ragam.ts';
import { tulis, type Tahap } from '@/lib/tahap.ts';
import { Svg, useGame } from './ui.tsx';

/** "−1234,5" menjadi "−1.234,5". */
const titik = (t: string) => t.replace(/^(−?)(\d+)/, (_, m, a) => m + a.replace(/\B(?=(\d{3})+(?!\d))/g, '.'));

/** Tombol angka di layar. Papan ketik laptop juga bisa dipakai. */
function Papan({ khusus, pre = '', post = '', kunci, label, onCek }: { khusus: string[]; pre?: string; post?: string; kunci?: string | null; label: string; onCek: (teks: string, el: Element) => boolean }) {
  const [isi, setIsi] = useState(''), [salah, setSalah] = useState(false);
  const cek = useRef<HTMLButtonElement>(null);
  const tekan = (t: string) => {
    if (kunci) return;
    // Setelah jawaban salah, angka pertama yang ditekan memulai jawaban baru. Hapus tetap menyunting yang lama.
    setSalah(false);
    if (salah && t !== '⌫') return setIsi(/[,/]/.test(t) ? '' : t);
    if (t === '⌫') return setIsi(isi.slice(0, -1));
    if (t === '−') return setIsi(isi.startsWith('−') ? isi.slice(1) : '−' + isi);
    if ((t === ',' || t === '/') && (!/\d$/.test(isi) || /[,/]/.test(isi))) return;
    if (isi.replace(/\D/g, '').length >= 10 && /\d/.test(t)) return;
    setIsi(/^−?0$/.test(isi) && /\d/.test(t) ? isi.replace('0', t) : isi + t);
  };
  const kirim = () => { if (isi && !kunci && cek.current) setSalah(!onCek(titik(isi), cek.current)); };
  const aksi = useRef({ tekan, kirim });
  useEffect(() => { aksi.current = { tekan, kirim }; });
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = /^\d$/.test(e.key) ? e.key : e.key === 'Backspace' ? '⌫' : e.key === '-' ? '−' : e.key === ',' || e.key === '.' ? ',' : e.key === '/' ? '/' : '';
      if (t && (/[\d⌫]/.test(t) || khusus.includes(t))) { e.preventDefault(); aksi.current.tekan(t); }
      else if (e.key === 'Enter' && (e.target as Element).tagName !== 'BUTTON') { e.preventDefault(); aksi.current.kirim(); }
    };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, [khusus]);
  return (
    <div className="isian">
      <div className={'tampil' + (kunci ? ' ok' : '')} role="status" aria-label={label + ': ' + (kunci ?? (titik(isi) || 'kosong'))}>
        {pre ? <span>{pre}</span> : null}<b>{kunci ?? (titik(isi) || <i>?</i>)}</b>{post ? <span>{post}</span> : null}
      </div>
      {kunci ? null : (
        <div className="papan">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d) => <button type="button" key={d} onClick={() => tekan(String(d))}>{d}</button>)}
          {khusus.map((t) => <button type="button" key={t} onClick={() => tekan(t)} aria-label={({ '−': 'Minus', ',': 'Koma', '/': 'Garis pecahan' } as Record<string, string>)[t]}>{t}</button>)}
          <button type="button" onClick={() => tekan('⌫')} aria-label="Hapus">⌫</button>
          <button type="button" ref={cek} className="ok" style={{ gridColumn: 'span ' + (4 - khusus.length) }} disabled={!isi} onClick={kirim}>Cek</button>
        </div>
      )}
    </div>
  );
}

const Baca = ({ teks }: { teks: string }) => {
  const { bacakan } = useGame();
  return <button className="say" onClick={() => bacakan(teks, true)} aria-label="Bacakan soal"><Svg html={G.icon('speak')} /></button>;
};
const EQ = /^[\d\s+−×=?_,.:/%()]+$/;

export function KartuIsi({ q, selesai, hintVis, jenis, onKirim }: { q: Soal; selesai: boolean; hintVis: boolean; jenis: string; onKirim: (teks: string, el: Element) => boolean }) {
  const a = urai(q.choices.find((c) => c.v === q.answer)!.label)!, [khusus] = useState(() => tombolIsi(q)), bagian = q.prompt.split('__');
  return (
    <div className="card q">
      <p className="jenis">{jenis}</p>
      <div className="qtext">
        <Baca teks={q.say || q.prompt} />
        <p className={EQ.test(q.prompt) ? (q.prompt.length > 12 ? 'eq panjang' : 'eq') : q.prompt.length > 90 ? 'cerita' : ''}>
          {bagian.map((p, i) => <span key={i}>{p}{i < bagian.length - 1 ? <span style={{ color: 'var(--sea)' }}>…</span> : null}</span>)}
        </p>
      </div>
      {q.visual ? <div className="vis"><Svg html={G.visual(q.visual)} /></div> : null}
      {hintVis && q.hintVisual ? <div className="vis hintvis"><Svg html={G.visual(q.hintVisual)} /></div> : null}
      <Papan khusus={khusus} pre={a.pre} post={a.post} kunci={selesai ? a.isi : null} label="Jawabanmu" onCek={onKirim} />
    </div>
  );
}

export function KartuTahap({ t, ke, selesai, jenis, onSalah, onLangkah, onBuka, onSelesai }: {
  t: Tahap; ke: number; selesai: boolean; jenis: string; onSalah: (pesan: string) => void; onLangkah: (pesan: string) => void; onBuka: () => void; onSelesai: (el: Element, dibuka: boolean) => void;
}) {
  const [gagal, setGagal] = useState(0), kini = useRef<HTMLLIElement>(null);
  useEffect(() => { if (ke) kini.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, [ke]);
  const L = t.langkah[ke], akhir = ke === t.langkah.length - 1;
  const maju = (el: Element, kata: string, dibuka = false) => { setGagal(0); if (akhir) onSelesai(el, dibuka); else onLangkah(kata + ' Sekarang langkah ' + (ke + 2) + '.'); };
  const cek = (teks: string, el: Element) => {
    const x = baca(teks), v = x ? x.n / x.d : NaN;
    if (!x) return false;
    if (Math.abs(v - L.jawab) < 1e-9) { maju(el, 'Tepat, ' + (L.pre ?? '') + tulis(L.jawab) + (L.post ?? '') + '.'); return true; }
    setGagal(gagal + 1);
    onSalah(L.salah.find(([s]) => Math.abs(s - v) < 1e-9)?.[1] ?? petunjukNilai(v, L.jawab));
    return false;
  };
  const khusus = t.langkah.some((l) => l.jawab % 1 !== 0) ? [','] : [];
  return (
    <div className="card q">
      <p className="jenis">{jenis} · {t.langkah.length} langkah</p>
      <div className="qtext"><Baca teks={lisan(t.cerita + ' ' + L.tanya)} /><p className="cerita">{t.cerita}</p></div>
      <ol className="tahap">
        {t.langkah.map((l, i) => {
          const beres = i < ke || selesai;
          return (
            <li key={i} ref={i === ke ? kini : undefined} className={beres ? 'beres' : i === ke ? 'kini' : ''} aria-current={i === ke && !selesai ? 'step' : undefined}>
              <span>{i > ke && !selesai ? 'Langkah ' + (i + 1) : l.tanya}</span>
              {beres ? <b>{l.pre}{tulis(l.jawab)}{l.post}</b> : i === ke ? (
                <>
                  <Papan key={i} khusus={khusus} pre={l.pre} post={l.post} label={l.tanya} onCek={cek} />
                  {gagal >= 3 ? <button type="button" className="link" onClick={(e) => { onBuka(); maju(e.currentTarget, 'Langkah ini ' + (l.pre ?? '') + tulis(l.jawab) + (l.post ?? '') + '. ' + l.bantu, true); }}>Tunjukkan langkah ini</button> : null}
                </>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** Jawaban teman yang harus dinilai. */
export const Teman = ({ nama, label, singkat }: { nama: string; label: string; benar: boolean; singkat: boolean }) => (
  <div className="teman"><p><span aria-hidden="true">{nama[0]}</span>{nama} menjawab <b>{label}</b></p><p>{singkat ? 'Benar atau keliru?' : `Balasan mana yang tepat untuk ${nama}?`}</p></div>
);
