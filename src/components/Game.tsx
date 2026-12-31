'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { hapusAktif, jadikanAktif, pilihPemain } from '@/lib/kunci.ts';
import { TARGET_DETIK, baru, capaiTarget, muat, simpan, today, type Profil, type State } from '@/lib/store.ts';
import type { Mode } from '@/lib/jalur.ts';
import { polaDariUji } from '@/lib/pola.ts';
import { ucap } from '@/lib/suara.ts';
import { BEKAL } from '@/lib/bekal.ts';
import type { NodeId } from '@/lib/engine.ts';
import { berkasPeta } from '@/lib/gambarPeta.ts';
import { levelBuka, pemainBab, terbatas } from '@/lib/bab.ts';
import { pasangLuring, statusLuring } from '@/lib/luring.ts';
import { GameCtx, type AksesAkun, type Layar } from './ui.tsx';
import { Kenalan, Minat, TesIntro } from './screens/Awal.tsx';
import { TesHasil, TesPenempatan } from './screens/Uji.tsx';
import { PilihPemain } from './screens/Pemain.tsx';
import { Dunia, Pulau } from './screens/Peta.tsx';
import { Level, LevelAkhir } from './screens/Level.tsx';
import { Misi } from './screens/Misi.tsx';
import { GerbangOrtu, Ortu } from './screens/Ortu.tsx';
import { Gerbang } from './screens/Gerbang.tsx';
import { Pesta } from './screens/Pesta.tsx';
import { Taman } from './screens/Taman.tsx';
import { Harta } from './screens/Harta.tsx';
import { Paket } from './screens/Paket.tsx';
import { Pemadam } from './screens/Pemadam.tsx';
import { Detektif, Latihan } from './screens/Detektif.tsx';
import { Kurikulum } from './screens/Kurikulum.tsx';
import { Bekal } from './screens/Bekal.tsx';
import { Kampung } from './screens/Kampung.tsx';
import { Rapor } from './screens/Rapor.tsx';
import { Tka } from './screens/Tka.tsx';
import { Bab, Bab2, BabTamat, OrtuBab } from './screens/Bab.tsx';

const LAYAR: Record<Exclude<Layar, 'sambut'>, () => React.ReactNode> = {
  pemain: PilihPemain, kenalan: Kenalan, minat: Minat, tesIntro: TesIntro, tes: TesPenempatan, tesHasil: TesHasil,
  dunia: Dunia, pulau: Pulau, level: Level, levelAkhir: LevelAkhir, misi: Misi, gerbangOrtu: GerbangOrtu, ortu: Ortu, gerbang: Gerbang, pesta: Pesta, taman: Taman, harta: Harta, paket: Paket, pemadam: Pemadam,
  detektif: Detektif, latihan: Latihan, kurikulum: Kurikulum, kampung: Kampung, rapor: Rapor, tka: Tka, bekal: Bekal, bab: Bab, babTamat: BabTamat, bab2: Bab2, ortuBab: OrtuBab,
};
const AKTIF: Layar[] = ['level', 'misi', 'tes', 'gerbang', 'pesta', 'taman', 'harta', 'paket', 'pemadam', 'latihan', 'tka', 'bekal'];
/** Layar yang tetap terbuka di Bab 1. Layar lain kembali ke Bab 1, dan laporan orang tua diganti rapor pembuka. */
const GRATIS: Layar[] = ['pemain', 'kenalan', 'minat', 'tesIntro', 'tes', 'tesHasil', 'gerbangOrtu', 'bab', 'babTamat', 'bab2', 'ortuBab'];
const arahkan = (S: State, l: Layar, data: Record<string, unknown>): Layar => {
  if (!terbatas(S)) return l;
  if (l === 'ortu') return 'ortuBab';
  return GRATIS.includes(l) || ((l === 'level' || l === 'levelAkhir' || l === 'bekal') && levelBuka(S, data.node)) ? l : 'bab';
};

export interface PropsGame {
  /** Kembali ke halaman awal. */
  keluar: () => void;
  /** Tujuan dari halaman awal: melanjutkan pemain aktif, memilih pemain, atau berkenalan sebagai pemain baru. */
  mulai: 'lanjut' | 'pemain' | 'baru';
  /** Kelas yang sudah dipilih di halaman awal, supaya pemain baru tidak memilih dua kali. */
  kelas?: number;
  /** Jalur yang sudah dipilih di halaman awal. Hanya untuk pemain baru, pemain lama tetap di jalurnya. */
  jalur?: Mode;
  akun: AksesAkun | null;
}
type LayarGame = Exclude<Layar, 'sambut'>;
/** Layar pertama seorang pemain: uji yang belum tuntas, hasil uji yang belum sempat dilihat, atau peta. */
const layarAwal = (S: State): LayarGame => (!S.profil ? 'kenalan' : !S.tes ? 'tesIntro' : S.hasilUji && !S.hasilUji.dilihat ? 'tesHasil' : arahkan(S, 'dunia', {}) as LayarGame);

/** Membuka pemain aktif. Catatan jebakan pemain lama diisi dari uji awalnya. */
const buka = (): State => { const S = muat(); polaDariUji(S); return S; };

export default function Game({ keluar, mulai, kelas, jalur, akun }: PropsGame) {
  // Komponen ini hanya dimuat di browser (lihat App.tsx), jadi kemajuan bisa langsung dibaca dari localStorage.
  const [S, setS] = useState<State>(buka);
  const ref = useRef<State>(S);
  const [nav, setNav] = useState<{ layar: LayarGame; data: Record<string, unknown>; k: number }>(() => ({ layar: mulai === 'pemain' ? 'pemain' : mulai === 'baru' ? 'kenalan' : layarAwal(S), data: mulai === 'baru' ? { ...(kelas && { kelas }), ...(jalur && { mode: jalur }) } : {}, k: 0 }));
  const navRef = useRef(nav);
  navRef.current = nav;
  const [pesan, setPesan] = useState<string | null>(null);
  const lastInput = useRef(Date.now());

  /** Ubah keadaan secara langsung (sinkron), simpan, lalu tampilkan ulang. */
  const ubah = useCallback((fn: (S: State) => void) => {
    const next = structuredClone(ref.current);
    fn(next);
    ref.current = next;
    simpan(next);
    setS(next);
  }, []);
  const go = useCallback((layar: Layar, data: Record<string, unknown> = {}) => {
    if (layar === 'sambut') { keluar(); return; }
    layar = arahkan(ref.current, layar, data);
    // Bekal Kapten muncul sekali, sebelum level yang baru pertama kali dimainkan.
    const id = data.node as NodeId, S0 = ref.current;
    if (layar === 'level' && BEKAL[id] && !data.langsung && !S0.bekal?.[id] && !S0.nodes[id]) layar = 'bekal';
    setNav((n) => ({ layar: layar as LayarGame, data, k: n.k + 1 }));
    try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch { /* abaikan */ }
  }, [keluar]);
  /** Mengganti seluruh keadaan dengan pemain lain. Kemajuan pemain sekarang disimpan dulu. */
  const pakai = useCallback((ganti: () => boolean) => {
    simpan(ref.current);
    if (!ganti()) return false;
    ref.current = buka();
    setS(ref.current);
    return true;
  }, []);
  const kenalkan = useCallback((profil: Profil) => {
    const P = pemainBab(profil);
    P.set.bacakan = profil.kelas === 1;
    return pakai(() => jadikanAktif(P));
  }, [pakai]);
  const gantiPemain = useCallback((id: string) => {
    if (!pakai(() => pilihPemain(id))) return false;
    go(layarAwal(ref.current));
    return true;
  }, [pakai, go]);
  const hapusPemain = useCallback(() => { hapusAktif(); ref.current = baru(); setS(ref.current); keluar(); }, [keluar]);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const toast = useCallback((m: string) => {
    setPesan(m);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setPesan(null), 2800);
  }, []);
  const bacakan = useCallback((teks: string, paksa = false) => {
    if (!ucap(teks, ref.current.set.bacakan, paksa) && paksa) toast('Perangkat ini belum bisa membacakan soal.');
  }, [toast]);

  // Mode offline: berkas permainan disimpan di perangkat setelah semuanya terunduh.
  const mode = S.profil?.mode;
  useEffect(() => { void pasangLuring(berkasPeta(mode)); }, [mode]);
  useEffect(() => {
    const putus = () => { if (statusLuring() === 'siap') toast('Internet terputus. Kamu tetap bisa bermain.'); };
    window.addEventListener('offline', putus);
    return () => window.removeEventListener('offline', putus);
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
    return () => { if (ref.current.profil) simpan(ref.current); clearInterval(id); document.removeEventListener('pointerdown', tandai); document.removeEventListener('keydown', tandai); };
  }, [ubah, toast]);

  const Layar = LAYAR[nav.layar];
  return (
    <GameCtx.Provider value={{ S, ubah, go, data: nav.data, toast, bacakan, kenalkan, gantiPemain, hapusPemain, akun }}>
      <main id="app" className={'ly-' + nav.layar} key={nav.k}><Layar /></main>
      {pesan ? <div className="toast" role="status">{pesan}</div> : null}
    </GameCtx.Provider>
  );
}
