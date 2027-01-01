'use client';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ComponentType } from 'react';
import { daftarPemain, dengarSimpan, type Pemain } from '@/lib/kunci.ts';
import type { Mode } from '@/lib/jalur.ts';
import { AKUN_ADA, bacaSesi, dengarSesi } from '@/lib/sesi.ts';
import * as A from '@/lib/seni.ts';
import { siapDitekan } from '@/lib/siaga.ts';
import { KEPALA, RUMAH_LAMA } from '@/lib/alamat.ts';
import { Svg } from './Gambar.tsx';
import { Landing, type Tujuan } from './Landing.tsx';
import type { PropsGame } from './Game.tsx';
import type Tantangan from './Tantangan.tsx';
import type SuratOrtu from './Surat.tsx';
import type { PropsAkun } from './akun/Akun.tsx';

/** Halaman awal tampil langsung dari server. Permainan dan mesin soalnya baru diunduh saat dibutuhkan. */
export default function App() {
  const [Game, setGame] = useState<ComponentType<PropsGame> | null>(null);
  const [main, setMain] = useState<Pick<PropsGame, 'mulai' | 'kelas' | 'jalur'> | null>(null);
  const [gagal, setGagal] = useState(false);
  const [pemain, setPemain] = useState<Pemain[]>([]);
  const unduhan = useRef<Promise<void> | null>(null);
  // Akun orang tua. Seluruh bagian ini diam selama Supabase belum diatur.
  const sesi = useSyncExternalStore(dengarSesi, bacaSesi, () => null);
  const [Akun, setAkun] = useState<ComponentType<PropsAkun> | null>(null);
  const [akun, setAkunBuka] = useState<PropsAkun['mulai'] | null>(null);
  const [pesan, setPesan] = useState('');
  // Tautan Tantang Ayah Bunda: ?teka=<tanggal>-<kelas>.
  const [tantang, setTantang] = useState<{ T: typeof Tantangan; kelas: number; tanggal: string } | null>(null);
  // Surat Kapten Syams: ?surat=<kelas>.
  const [surat, setSurat] = useState<{ T: typeof SuratOrtu; kelas: number } | null>(null);
  useEffect(() => {
    const q = new URLSearchParams(location.search), t = q.get('teka'), u = q.get('surat');
    if (u) void Promise.all([import('./Surat.tsx'), import('@/lib/bab.ts')]).then(([m, b]) => { const k = b.bacaSurat(u); if (k) setSurat({ T: m.default, kelas: k }); }, () => { /* tanpa internet: halaman awal saja */ });
    if (t) void Promise.all([import('./Tantangan.tsx'), import('@/lib/bab.ts')]).then(([m, b]) => { const x = b.bacaTantang(t); if (x) setTantang({ T: m.default, ...x }); }, () => { /* tanpa internet: halaman awal saja */ });
  }, []);
  /** Pemain di perangkat ini sebelum orang tua menekan Tambah anak di halaman akun. Yang baru langsung disimpan ke akun. */
  const sebelum = useRef<string[] | null>(null);

  const unduh = useCallback(() => {
    unduhan.current ??= import('./Game.tsx').then((m) => { setGame(() => m.default); }, () => { unduhan.current = null; setGagal(true); });
  }, []);
  const masuk = useCallback((mulai: Tujuan, kelas?: number, jalur?: Mode) => { setGagal(false); unduh(); setMain({ mulai, kelas, jalur }); try { window.scrollTo(0, 0); } catch { /* abaikan */ } }, [unduh]);
  const keluar = useCallback(() => { setPemain(daftarPemain()); setMain(null); try { window.scrollTo(0, 0); } catch { /* abaikan */ } }, []);

  const bukaAkun = useCallback((mulai: PropsAkun['mulai']) => {
    setPesan(''); setMain(null); setAkunBuka(mulai); setGagal(false);
    import('./akun/Akun.tsx').then((m) => setAkun(() => m.default), () => setGagal(true));
    try { window.scrollTo(0, 0); } catch { /* abaikan */ }
  }, []);
  const tutupAkun = useCallback((m?: string) => { setPemain(daftarPemain()); setAkunBuka(null); setPesan(m ?? ''); try { window.scrollTo(0, 0); } catch { /* abaikan */ } }, []);
  useEffect(() => { if (!pesan) return; const t = setTimeout(() => setPesan(''), 4000); return () => clearTimeout(t); }, [pesan]);

  // Kembali dari halaman Google, atau halaman dimuat ulang saat orang tua mengambil kode di emailnya.
  useEffect(() => {
    if (!AKUN_ADA) return;
    const q = new URLSearchParams(location.search).get('akun');
    let kode = '';
    try { kode = sessionStorage.getItem('amq-daftar') ?? ''; } catch { /* abaikan */ }
    if (q) bukaAkun(q === 'hapus' ? 'hapus' : 'google'); else if (kode) bukaAkun('kode');
  }, [bukaAkun]);

  // Menyamakan kemajuan dengan akun: saat halaman awal terbuka, selama bermain, saat permainan ditutup, dan saat internet kembali.
  const masukAkun = AKUN_ADA && !!sesi && !sesi.habis, bermain = !!main;
  useEffect(() => {
    if (!masukAkun) return;
    let hidup = true;
    const pakai = (f: (m: typeof import('@/lib/sinkron.ts')) => unknown) => { void import('@/lib/sinkron.ts').then((m) => { if (hidup) return f(m); }).catch(() => { /* tanpa internet: dicoba lagi nanti */ }); };
    pakai((m) => m.setBermain(bermain));
    if (bermain) dengarSimpan((_, anakId) => { if (anakId) pakai((m) => m.jadwalkan(anakId)); });
    else if (!akun) pakai(async (m) => {
      const lama = sebelum.current;
      sebelum.current = null;
      if (lama && bacaSesi()?.izin) for (const p of daftarPemain()) if (!p.anakId && !lama.includes(p.id)) await m.simpanKeAkun(p.id);
      await m.sinkronSemua().then(() => { if (hidup) setPemain(daftarPemain()); });
    });
    const kirim = () => pakai((m) => m.kirimSekarang()), sembunyi = () => { if (document.visibilityState === 'hidden') kirim(); };
    document.addEventListener('visibilitychange', sembunyi); window.addEventListener('online', kirim);
    return () => { hidup = false; dengarSimpan(null); document.removeEventListener('visibilitychange', sembunyi); window.removeEventListener('online', kirim); };
  }, [masukAkun, bermain, akun]);

  // Alamat lama: antar pengunjung bersama kemajuannya ke alamat baru, asal alamat baru sudah menyala dan belum ada yang bermain.
  const sibuk = useRef(false);
  sibuk.current = !!main || !!akun;
  useEffect(() => {
    if (location.hostname !== RUMAH_LAMA) return;
    void import('@/lib/pindah.ts').then((m) => m.tujuanPindah()).then((t) => { if (t && !sibuk.current) location.replace(t); }).catch(() => { /* tanpa internet: tetap di sini */ });
  }, []);

  useEffect(() => {
    let susul: ReturnType<typeof setTimeout> | undefined;
    const siapkan = () => {
      const P = daftarPemain();
      setPemain(P);
      if (P.length) unduh();
      // Ketukan yang datang sebelum halaman siap dijalankan sekarang, setelah pemainnya terbaca.
      susul = setTimeout(siapDitekan);
    };
    // Alamat baru: buka dulu kemajuan yang dibawa dari alamat lama.
    if (location.hash.startsWith(KEPALA)) void import('@/lib/pindah.ts').then(async (m) => { const n = await m.terimaPindahan(); if (n.length) setPesan(m.sebutKemajuan(n) + ' sudah ikut pindah ke sini.'); }, () => { /* tanpa internet */ }).finally(siapkan);
    else siapkan();
    // Pengunjung baru: mulai mengunduh permainan begitu mereka menyentuh halaman.
    const siap = () => unduh();
    const acara = ['pointerdown', 'pointermove', 'keydown', 'scroll'] as const;
    acara.forEach((a) => window.addEventListener(a, siap, { once: true, passive: true }));
    return () => { clearTimeout(susul); acara.forEach((a) => window.removeEventListener(a, siap)); };
  }, [unduh]);

  const muatLagi = (teks: string, ulang: () => void) => (
    <main className="muat">
      <Svg html={A.syamsi(120)} />
      {gagal
        ? <><p>Halaman ini belum terunduh. Periksa sambungan internet, lalu coba lagi.</p><button className="btn" onClick={ulang}>Coba lagi</button></>
        : <p role="status">{teks}</p>}
    </main>
  );
  if (akun) return Akun ? <Akun key={akun} mulai={akun} tutup={tutupAkun} main={(m) => { sebelum.current = m === 'baru' ? daftarPemain().map((p) => p.id) : null; setAkunBuka(null); masuk(m); }} /> : muatLagi('Menyiapkan akun…', () => bukaAkun(akun));
  const tutupTantang = () => { setTantang(null); setSurat(null); try { history.replaceState(null, '', location.pathname); window.scrollTo(0, 0); } catch { /* abaikan */ } };
  if (tantang && !main) return <tantang.T kelas={tantang.kelas} tanggal={tantang.tanggal} tutup={tutupTantang} mulai={() => { tutupTantang(); masuk(pemain.length ? 'pemain' : 'baru'); }} />;
  if (surat && !main) return <surat.T kelas={surat.kelas} tutup={tutupTantang} />;
  if (!main) return (
    <>
      <Landing pemain={pemain} akun={AKUN_ADA ? { masuk: !!sesi, buka: bukaAkun } : null} onMulai={(m, kelas, jalur) => (m === 'pemain' && sesi && AKUN_ADA ? bukaAkun('anak') : masuk(m, kelas, jalur))} />
      {pesan ? <div className="toast" role="status">{pesan}</div> : null}
    </>
  );
  if (Game) return <Game keluar={keluar} akun={AKUN_ADA ? { masuk: !!sesi, buka: bukaAkun } : null} {...main} />;
  return muatLagi('Menyiapkan balon…', () => masuk(main.mulai, main.kelas, main.jalur));
}
