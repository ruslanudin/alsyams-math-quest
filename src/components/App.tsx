'use client';
import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react';
import { daftarPemain, type Pemain } from '@/lib/kunci.ts';
import * as A from '@/lib/seni.ts';
import { Svg } from './Gambar.tsx';
import { Landing, type Tujuan } from './Landing.tsx';
import type { PropsGame } from './Game.tsx';

/** Halaman awal tampil langsung dari server. Permainan dan mesin soalnya baru diunduh saat dibutuhkan. */
export default function App() {
  const [Game, setGame] = useState<ComponentType<PropsGame> | null>(null);
  const [main, setMain] = useState<Pick<PropsGame, 'mulai' | 'kelas'> | null>(null);
  const [gagal, setGagal] = useState(false);
  const [pemain, setPemain] = useState<Pemain[]>([]);
  const unduhan = useRef<Promise<void> | null>(null);

  const unduh = useCallback(() => {
    unduhan.current ??= import('./Game.tsx').then((m) => { setGame(() => m.default); }, () => { unduhan.current = null; setGagal(true); });
  }, []);
  const masuk = useCallback((mulai: Tujuan, kelas?: number) => { setGagal(false); unduh(); setMain({ mulai, kelas }); try { window.scrollTo(0, 0); } catch { /* abaikan */ } }, [unduh]);
  const keluar = useCallback(() => { setPemain(daftarPemain()); setMain(null); try { window.scrollTo(0, 0); } catch { /* abaikan */ } }, []);

  useEffect(() => {
    const P = daftarPemain();
    setPemain(P);
    if (P.length) unduh();
    // Pengunjung baru: mulai mengunduh permainan begitu mereka menyentuh halaman.
    const siap = () => unduh();
    const acara = ['pointerdown', 'pointermove', 'keydown', 'scroll'] as const;
    acara.forEach((a) => window.addEventListener(a, siap, { once: true, passive: true }));
    return () => acara.forEach((a) => window.removeEventListener(a, siap));
  }, [unduh]);

  if (!main) return <Landing onMulai={masuk} pemain={pemain} />;
  if (Game) return <Game keluar={keluar} {...main} />;
  return (
    <main className="muat">
      <Svg html={A.syamsi(120)} />
      {gagal
        ? <><p>Permainan belum terunduh. Periksa sambungan internet, lalu coba lagi.</p><button className="btn" onClick={() => masuk(main.mulai, main.kelas)}>Coba lagi</button></>
        : <p role="status">Menyiapkan kapal…</p>}
    </main>
  );
}
