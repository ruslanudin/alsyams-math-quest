'use client';
import { useEffect, useRef, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import * as G from '@/lib/gfx.ts';
import { PESAN, SANDI_MIN, kenali, masukGoogle, type Galat } from '@/lib/awan.ts';
import type { Pemain } from '@/lib/kunci.ts';
import { EMAIL_ADA } from '@/lib/sesi.ts';
import { Svg } from '../Gambar.tsx';
import { LogoAlsyams } from '../Logo.tsx';

export type Hal = 'daftar' | 'kode' | 'izin' | 'pindah' | 'anak' | 'masuk' | 'lupa' | 'akun' | 'siap';
export const emailBenar = (x: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x.trim());
export const sandiSalah = (x: string) => (x.length < SANDI_MIN ? (x ? 'Baru ' + x.length + ' karakter. ' : '') + 'Kata sandi perlu minimal ' + SANDI_MIN + ' karakter.' : '');
export const kodeBersih = (x: string) => x.replace(/\D/g, '').slice(0, 10);
export const ketAnak = (p: Pick<Pemain, 'kelas' | 'xp'>) => 'Kelas ' + p.kelas + ' · ' + p.xp.toLocaleString('id-ID') + ' XP';
export const namaAnak = (p: { nama: string }) => p.nama || 'Tanpa nama';

/** Menjalankan satu tindakan ke akun: tombol dikunci selama menunggu, dan galatnya diterjemahkan. */
export function useKerja() {
  const [sibuk, setSibuk] = useState(false), [galat, setGalat] = useState<Galat | null>(null), hidup = useRef(true), jalan = useRef(false);
  useEffect(() => { hidup.current = true; return () => { hidup.current = false; }; }, []);
  const kerja = async (f: () => Promise<unknown>) => {
    if (jalan.current) return;
    jalan.current = true; setSibuk(true); setGalat(null);
    try { await f(); } catch (e) { if (hidup.current) setGalat(kenali(e)); }
    jalan.current = false; if (hidup.current) setSibuk(false);
  };
  return { sibuk, galat, setGalat, kerja };
}
/** Judul menerima fokus saat halaman berganti, supaya pembaca layar tahu halamannya sudah pindah. */
export function Judul({ children }: { children: ReactNode }) {
  const r = useRef<HTMLHeadingElement>(null);
  useEffect(() => { r.current?.focus({ preventScroll: true }); }, []);
  return <h1 ref={r} tabIndex={-1}>{children}</h1>;
}
export function Bingkai({ rona, gambar, kata, kembali, langkah, children }: { rona: string; gambar: { src: string }; kata: string; kembali?: () => void; langkah?: number; children: ReactNode }) {
  return (
    <div className={'ak rona-' + rona}>
      <div className="ak-sisi">
        <div className="ak-atas">
          {kembali ? <button className="ibtn" onClick={kembali} aria-label="Kembali"><Svg html={G.icon('back')} /></button> : null}
          <LogoAlsyams lebar={164} />
        </div>
        <img src={gambar.src} alt="" />
        <p className="ak-kata">{kata}</p>
      </div>
      <main className="ak-isi"><div>
        {langkah ? <div className="dots ak-dots" role="img" aria-label={'Langkah ' + langkah + ' dari 4'}>{[1, 2, 3, 4].map((k) => <i key={k} className={k < langkah ? 'ok' : k === langkah ? 'cur' : ''} />)}</div> : null}
        {children}
      </div></main>
    </div>
  );
}
export function KotakGalat({ galat, children }: { galat: Galat | null; children?: ReactNode }) {
  return galat ? <div className="ak-galat" role="alert">{PESAN[galat]}{children ? <> {children}</> : null}</div> : null;
}
export function Isian({ id, label, ket, salah, sandi, ...x }: { id: string; label: string; ket?: string; salah?: string; sandi?: boolean } & InputHTMLAttributes<HTMLInputElement>) {
  const [lihat, setLihat] = useState(false);
  return (
    <div className="ak-f">
      <label htmlFor={id}>{label}</label>
      <div className={'ak-wadah' + (salah ? ' salah' : '')}>
        <input id={id} {...x} type={sandi && !lihat ? 'password' : sandi ? 'text' : x.type} autoCapitalize="none" autoCorrect="off" spellCheck={false} aria-invalid={salah ? true : undefined} aria-describedby={ket || salah ? id + '-k' : undefined} />
        {sandi ? <button type="button" onClick={() => setLihat(!lihat)} aria-pressed={lihat} aria-label="Lihat kata sandi">{lihat ? 'Tutup' : 'Lihat'}</button> : null}
      </div>
      {salah ? <p id={id + '-k'} className="ak-salah" role="alert">{salah}</p> : ket ? <p id={id + '-k'} className="small muted">{ket}</p> : null}
    </div>
  );
}
export function IsianKode({ nilai, isi, salah, ket }: { nilai: string; isi: (x: string) => void; salah?: string; ket: string }) {
  return (
    <div className="ak-f">
      <label htmlFor="kode">Kode dari email</label>
      <input id="kode" className={'ak-kode' + (salah ? ' salah' : '')} name="one-time-code" inputMode="numeric" autoComplete="one-time-code" value={nilai} onChange={(e) => isi(kodeBersih(e.target.value))} aria-invalid={salah ? true : undefined} aria-describedby="kode-k" />
      <p id="kode-k" className={salah ? 'ak-salah' : 'small muted'} role={salah ? 'alert' : undefined}>{salah || ket}</p>
    </div>
  );
}
/** Kode baru saja dikirim saat halaman ini dibuka, jadi hitungan mundurnya langsung berjalan. Supabase menolak kiriman ulang sebelum 60 detik. */
export function KirimUlang({ kirim }: { kirim: () => Promise<void> }) {
  const [d, setD] = useState(60);
  useEffect(() => { if (!d) return; const t = setTimeout(() => setD(d - 1), 1000); return () => clearTimeout(t); }, [d]);
  return <button type="button" className="link" disabled={d > 0} onClick={() => { setD(60); void kirim(); }}>{d ? 'Kirim ulang dalam ' + d + ' detik' : 'Kirim ulang kode'}</button>;
}
/** Google menolak masuk dari browser di dalam aplikasi lain, misalnya tautan yang dibuka dari Instagram. */
const dalamAplikasi = () => /Instagram|FBAN|FBAV|FB_IAB|Line\/|TikTok|musical_ly|; wv\)/.test(navigator.userAgent);
export function Google({ tujuan = 'masuk', atau = false }: { tujuan?: 'masuk' | 'hapus'; atau?: boolean }) {
  const { sibuk, galat, kerja } = useKerja();
  return (
    <>
      {dalamAplikasi()
        ? <p className="ak-contoh">Untuk masuk dengan Google, buka halaman ini di Chrome atau Safari lewat menu aplikasi yang sedang Anda pakai.</p>
        : <button type="button" className="btn alt wide" disabled={sibuk} onClick={() => kerja(() => masukGoogle(tujuan))}>{sibuk ? 'Membuka Google…' : 'Lanjut dengan Google'}</button>}
      <KotakGalat galat={galat} />
      {atau && EMAIL_ADA ? <p className="ak-atau"><span>atau dengan email</span></p> : null}
    </>
  );
}
export function Dialog({ judul, tutup, children }: { judul: string; tutup: () => void; children: ReactNode }) {
  const r = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = r.current; if (d && !d.open) { try { d.showModal(); } catch { d.setAttribute('open', ''); } } }, []);
  return <dialog ref={r} className="ak-dialog" aria-label={judul} onCancel={(e) => { e.preventDefault(); tutup(); }}><h2>{judul}</h2>{children}</dialog>;
}
export const Ava = ({ nama, i }: { nama: string; i: number }) => <span className={'ava w' + (i % 5)} aria-hidden="true">{(nama || 'P').slice(0, 1).toUpperCase()}</span>;
