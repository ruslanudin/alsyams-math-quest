'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { TARGET_DETIK, baru, capaiTarget, muat, simpan, today, type State } from '@/lib/store.ts';
import { ucap } from '@/lib/suara.ts';
import { GameCtx, type Layar } from './ui.tsx';
import { Kenalan, Minat, Sambut, TesHasil, TesIntro, TesPenempatan } from './screens/Awal.tsx';
import { Dunia, Pulau } from './screens/Peta.tsx';
import { Level, LevelAkhir } from './screens/Level.tsx';
import { Misi } from './screens/Misi.tsx';
import { GerbangOrtu, Ortu } from './screens/Ortu.tsx';
import { Gerbang } from './screens/Gerbang.tsx';
import { Pesta } from './screens/Pesta.tsx';
import { Taman } from './screens/Taman.tsx';
import { Harta } from './screens/Harta.tsx';
import { Paket } from './screens/Paket.tsx';

const LAYAR: Record<Layar, () => React.ReactNode> = {
  sambut: Sambut, kenalan: Kenalan, minat: Minat, tesIntro: TesIntro, tes: TesPenempatan, tesHasil: TesHasil,
  dunia: Dunia, pulau: Pulau, level: Level, levelAkhir: LevelAkhir, misi: Misi, gerbangOrtu: GerbangOrtu, ortu: Ortu, gerbang: Gerbang, pesta: Pesta, taman: Taman, harta: Harta, paket: Paket,
};
const AKTIF: Layar[] = ['level', 'misi', 'tes', 'gerbang', 'pesta', 'taman', 'harta', 'paket'];

export default function Game() {
  const [S, setS] = useState<State>(baru);
  const ref = useRef<State>(S);
  const [siap, setSiap] = useState(false);
  const [nav, setNav] = useState<{ layar: Layar; data: Record<string, unknown>; k: number }>({ layar: 'sambut', data: {}, k: 0 });
  const navRef = useRef(nav);
  navRef.current = nav;
  const [pesan, setPesan] = useState<string | null>(null);
  const lastInput = useRef(Date.now());

  // Kemajuan dimuat setelah halaman tampil, karena localStorage hanya ada di browser.
  useEffect(() => {
    const awal = muat();
    ref.current = awal; setS(awal);
    setNav({ layar: awal.profil ? (awal.tes ? 'dunia' : 'tesIntro') : 'sambut', data: {}, k: 1 });
    setSiap(true);
  }, []);

  /** Ubah keadaan secara langsung (sinkron), simpan, lalu tampilkan ulang. */
  const ubah = useCallback((fn: (S: State) => void) => {
    const next = structuredClone(ref.current);
    fn(next);
    ref.current = next;
    simpan(next);
    setS(next);
  }, []);
  const go = useCallback((layar: Layar, data: Record<string, unknown> = {}) => {
    setNav((n) => ({ layar, data, k: n.k + 1 }));
    try { window.scrollTo(0, 0); } catch { /* abaikan */ }
  }, []);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const toast = useCallback((m: string) => {
    setPesan(m);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setPesan(null), 2800);
  }, []);
  const bacakan = useCallback((teks: string, paksa = false) => {
    if (!ucap(teks, ref.current.set.bacakan, paksa) && paksa) toast('Perangkat ini belum bisa membacakan soal.');
  }, [toast]);

  // Waktu belajar aktif dan rangkaian hari
  useEffect(() => {
    const tandai = () => { lastInput.current = Date.now(); };
    document.addEventListener('pointerdown', tandai);
    document.addEventListener('keydown', tandai);
    const id = setInterval(() => {
      const aktif = AKTIF.includes(navRef.current.layar) && document.visibilityState === 'visible' && Date.now() - lastInput.current < 60000;
      if (!aktif) return;
      const t = today();
      const S2 = ref.current;
      S2.waktu[t] = (S2.waktu[t] || 0) + 1;
      if (S2.waktu[t] >= TARGET_DETIK && S2.streak.last !== t) {
        ubah((x) => { x.waktu[t] = S2.waktu[t]; capaiTarget(x, t).forEach((m) => toast(m)); });
      } else if (S2.waktu[t] % 15 === 0) simpan(S2);
    }, 1000);
    return () => { clearInterval(id); document.removeEventListener('pointerdown', tandai); document.removeEventListener('keydown', tandai); };
  }, [ubah, toast]);

  if (!siap) return <main id="app"><p style={{ padding: 24 }}>Memuat Alsyams Math Quest…</p></main>;
  const Layar = LAYAR[nav.layar];
  return (
    <GameCtx.Provider value={{ S, ubah, go, data: nav.data, toast, bacakan }}>
      <main id="app" key={nav.k}><Layar /></main>
      {pesan ? <div className="toast" role="status">{pesan}</div> : null}
    </GameCtx.Provider>
  );
}
