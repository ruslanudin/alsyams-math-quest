'use client';
/* Akun orang tua. Hanya diunduh saat orang tua membukanya (lihat App.tsx). */
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import * as A from '@/lib/awan.ts';
import { pilihPemain } from '@/lib/kunci.ts';
import { bacaSesi, dengarSesi, ubahSesi } from '@/lib/sesi.ts';
import { belumDiAkun, kembaran, muatAkun, sinkronSemua } from '@/lib/sinkron.ts';
import * as S from '@/lib/seni.ts';
import { Svg } from '../Gambar.tsx';
import type { Hal } from './Bagian.tsx';
import { Daftar, Izin, Kode, Lupa, Masuk } from './Pintu.tsx';
import { AkunOrtu, Pindah, PilihAnak } from './Rumah.tsx';
import './akun.css';

/** Pendaftaran yang menunggu kode. Bertahan bila browser memuat ulang halaman saat orang tua membuka aplikasi emailnya. */
const KEY_TUNGGU = 'amq-daftar';
export const bacaTunggu = (): string => { try { return sessionStorage.getItem(KEY_TUNGGU) ?? ''; } catch { return ''; } };
const tulisTunggu = (e: string) => { try { if (e) sessionStorage.setItem(KEY_TUNGGU, e); else sessionStorage.removeItem(KEY_TUNGGU); } catch { /* abaikan */ } };

export interface PropsAkun {
  /** Halaman pertama. 'google' dan 'hapus': baru kembali dari halaman Google. */
  mulai: 'daftar' | 'masuk' | 'anak' | 'akun' | 'kode' | 'google' | 'hapus';
  tutup: (pesan?: string) => void;
  main: (m: 'lanjut' | 'baru') => void;
}
export default function Akun({ mulai, tutup, main }: PropsAkun) {
  const sesi = useSyncExternalStore(dengarSesi, bacaSesi, () => null), dariGoogle = mulai === 'google' || mulai === 'hapus';
  const [hal, setHal] = useState<Hal>(dariGoogle ? 'siap' : (mulai as Hal)), [k, setK] = useState(0), [email, setEmail] = useState(() => bacaTunggu() || bacaSesi()?.email || '');
  const [pesan, setPesan] = useState(''), [batal, setBatal] = useState(''), [luring, setLuring] = useState(false), t = useRef<ReturnType<typeof setTimeout>>(undefined);
  const hapusDulu = useRef(mulai === 'hapus');
  const toast = useCallback((m: string) => { setPesan(m); clearTimeout(t.current); t.current = setTimeout(() => setPesan(''), 3200); }, []);
  const ke = useCallback((h: Hal) => { setHal(h); setK((x) => x + 1); try { window.scrollTo(0, 0); } catch { /* abaikan */ } }, []);
  /** Sesi masuk sudah ada: baca keadaan akun, lalu tentukan halaman berikutnya. */
  const sudahMasuk = useCallback(async () => {
    const X = await muatAkun(), luar = belumDiAkun(X);
    tulisTunggu('');
    ke(!X.izin ? 'izin' : luar.some((p) => kembaran(p, X)) || (!X.anak.length && luar.length) ? 'pindah' : 'anak');
  }, [ke]);

  useEffect(() => {
    if (!dariGoogle) return;
    const q = new URLSearchParams(location.search), g = q.get('error_code') || q.get('error');
    // Alamatnya baru dirapikan setelah klien Supabase membaca kode dari Google.
    const rapikan = () => history.replaceState(null, '', location.pathname);
    if (g) { rapikan(); setBatal(g === 'access_denied' ? 'Masuk dengan Google dibatalkan.' : g === 'signup_disabled' ? A.PESAN.tutup : 'Masuk dengan Google belum berhasil. Coba sekali lagi.'); ke('masuk'); return; }
    let hidup = true;
    void (async () => {
      try { await A.sesiKini(); rapikan(); await sudahMasuk(); if (hidup && mulai === 'hapus') ke('akun'); }
      catch (e) { rapikan(); if (hidup) { const x = A.kenali(e); setBatal(x === 'sesi' ? 'Masuk dengan Google belum berhasil. Coba sekali lagi.' : A.PESAN[x]); ke('masuk'); } }
    })();
    return () => { hidup = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Setiap kali daftar anak atau halaman akun dibuka, samakan dengan akun di latar belakang.
  useEffect(() => {
    if (hal !== 'anak' && hal !== 'akun') return;
    let hidup = true;
    sinkronSemua().then((g) => { if (hidup) setLuring(g.length > 0); }, (e) => { if (hidup && A.kenali(e) !== 'sesi') setLuring(true); });
    return () => { hidup = false; };
  }, [hal, k]);

  const U = { ke, tutup: () => tutup(), email, setEmail, toast, sudahMasuk };
  const layar = () => {
    if (hal === 'siap') return <main className="muat"><Svg html={S.syamsi(120)} /><p role="status">Menyiapkan akun…</p></main>;
    if (hal === 'daftar') return <Daftar {...U} ke={(h) => { if (h === 'kode') tulisTunggu(email.trim()); ke(h); }} />;
    if (hal === 'kode') return <Kode {...U} ke={(h) => { tulisTunggu(''); ke(h); }} />;
    if (hal === 'lupa') return <Lupa {...U} kembali={() => ke(sesi && !sesi.habis ? 'akun' : 'masuk')} />;
    if (hal === 'masuk' || !sesi) return <Masuk {...U} ke={(h) => { setBatal(''); if (h === 'kode') tulisTunggu(email.trim()); ke(h); }} batal={batal} />;
    const R = { ke, tutup: () => tutup(), toast, sesi };
    if (hal === 'izin') return <Izin setuju={async () => { ubahSesi({ izin: await A.beriIzin() }); ke(belumDiAkun().length || !bacaSesi()?.anak.length ? 'pindah' : 'anak'); }} tolak={() => { toast('Akun sudah siap. Data anak tetap di perangkat ini saja.'); ke('anak'); }} />;
    if (hal === 'pindah') return <Pindah {...R} tambah={() => main('baru')} />;
    if (hal === 'akun') return <AkunOrtu {...R} luring={luring} hapusDulu={hapusDulu.current} selesai={(m) => tutup(m)} dibuka={() => { hapusDulu.current = false; }} />;
    return <PilihAnak {...R} luring={luring} main={(id) => { if (pilihPemain(id)) main('lanjut'); else toast('Pemain ini belum bisa dibuka. Penyimpanan perangkat mungkin penuh.'); }} tambah={() => main('baru')} />;
  };
  return <><div key={hal + k}>{layar()}</div>{pesan ? <div className="toast" role="status">{pesan}</div> : null}</>;
}
