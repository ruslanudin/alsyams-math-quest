/* Catatan kecil di perangkat tentang akun orang tua yang sedang masuk. Dipakai halaman awal tanpa memuat Supabase.
   Kunci masuk yang sebenarnya disimpan sendiri oleh Supabase; di sini hanya yang perlu ditampilkan. */
export const KEY_AKUN = 'alsyams-math-quest-akun';
/** Akun baru muncul di aplikasi setelah alamat dan kunci Supabase diisi di Vercel. */
export const AKUN_ADA = !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
/** Daftar dengan email perlu pengirim email sendiri di Supabase, jadi dinyalakan terpisah. Tanpa ini hanya Google yang tampil. */
export const EMAIL_ADA = process.env.NEXT_PUBLIC_AKUN_EMAIL === '1';

export interface AnakAkun { id: string; nama: string; kelas: number }
export interface Sesi {
  uid: string; email: string; cara: 'email' | 'google';
  /** Kapan izin data anak diberikan, atau null bila belum atau sudah dicabut. */
  izin: string | null;
  anak: AnakAkun[];
  /** Anak yang kemajuannya belum terkirim ke akun. */
  tunggu: string[];
  /** Masa masuknya habis, jadi orang tua perlu masuk lagi. */
  habis?: boolean;
}
const pendengar = new Set<() => void>();
export const dengarSesi = (f: () => void) => { pendengar.add(f); return () => { pendengar.delete(f); }; };
let teks: string | null | undefined, simpanan: Sesi | null = null;
/** Hasilnya objek yang sama selama isinya tidak berubah, supaya aman untuk useSyncExternalStore. */
export function bacaSesi(): Sesi | null {
  let t: string | null = null;
  try { t = localStorage.getItem(KEY_AKUN); } catch { /* penyimpanan tidak tersedia */ }
  if (t === teks) return simpanan;
  teks = t; simpanan = null;
  try { const x = JSON.parse(t ?? 'null') as Sesi | null; if (x?.uid && Array.isArray(x.anak)) simpanan = { ...x, tunggu: Array.isArray(x.tunggu) ? x.tunggu : [] }; } catch { /* isi rusak: anggap belum masuk */ }
  return simpanan;
}
export function tulisSesi(S: Sesi | null) {
  try { if (S) localStorage.setItem(KEY_AKUN, JSON.stringify(S)); else localStorage.removeItem(KEY_AKUN); } catch { /* abaikan */ }
  pendengar.forEach((f) => f());
}
export const ubahSesi = (x: Partial<Sesi>) => { const S = bacaSesi(); if (S) tulisSesi({ ...S, ...x }); };
