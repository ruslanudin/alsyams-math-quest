/* Semua percakapan dengan Supabase: masuk, izin orang tua, anak, dan kemajuan. Tidak menyentuh penyimpanan perangkat (lihat sinkron.ts). */
import type { Session } from '@supabase/supabase-js';
import type { Profil, State } from './store.ts';
import { supabase } from './supabase.ts';

/** Versi teks izin yang dilihat orang tua. Naikkan bila isi izinnya berubah, supaya tercatat izin mana yang diberikan. */
export const VERSI_IZIN = '2026-12-29';
export const SANDI_MIN = 10, ANAK_MAKS = 10;

export type Galat = 'luring' | 'sesi' | 'salah' | 'belum' | 'batas' | 'email' | 'emailTim' | 'sandiLemah' | 'sandiSama' | 'kode' | 'tutup' | 'izin' | 'batasAnak' | 'masukLagi' | 'lain';
export const PESAN: Record<Galat, string> = {
  luring: 'Tidak ada internet. Anak tetap bisa bermain di perangkat ini. Coba lagi setelah tersambung.',
  sesi: 'Masa masuknya sudah habis. Masuk sekali lagi untuk melanjutkan.',
  salah: 'Email atau kata sandi belum cocok. Periksa lagi, atau buat kata sandi baru.',
  belum: 'Email ini belum dikonfirmasi.',
  batas: 'Sudah terlalu banyak percobaan. Tunggu beberapa menit, lalu coba lagi.',
  email: 'Alamat email ini belum bisa dipakai. Periksa lagi penulisannya.',
  emailTim: 'Pengiriman email belum siap. Untuk sementara, masuk dengan Google.',
  sandiLemah: 'Kata sandi ini terlalu mudah ditebak. Pakai kalimat pendek yang lain.',
  sandiSama: 'Kata sandi ini sama dengan yang lama. Pakai yang lain.',
  kode: 'Kode ini tidak cocok atau sudah tidak berlaku. Pakai kode dari email yang paling baru, atau minta kode lagi.',
  tutup: 'Pendaftaran sedang ditutup. Anak tetap bisa bermain tanpa akun.',
  izin: 'Data anak belum bisa disimpan karena izin orang tua belum diberikan.',
  batasAnak: 'Satu akun bisa menyimpan sampai ' + ANAK_MAKS + ' anak.',
  masukLagi: 'Untuk keamanan, masuk sekali lagi sebelum menghapus akun.',
  lain: 'Ada yang tidak berjalan di sisi kami. Coba lagi sebentar lagi. Kemajuan di perangkat ini tetap aman.',
};
export class GalatAkun extends Error { kode: Galat; constructor(kode: Galat, asli?: unknown) { super(kode, { cause: asli }); this.kode = kode; } }

const DARI_KODE: Record<string, Galat> = {
  invalid_credentials: 'salah', email_not_confirmed: 'belum', over_request_rate_limit: 'batas', over_email_send_rate_limit: 'batas',
  email_address_invalid: 'email', validation_failed: 'email', email_address_not_authorized: 'emailTim', weak_password: 'sandiLemah', same_password: 'sandiSama',
  otp_expired: 'kode', otp_disabled: 'tutup', signup_disabled: 'tutup', email_provider_disabled: 'tutup', provider_disabled: 'tutup',
  session_expired: 'sesi', session_not_found: 'sesi', refresh_token_not_found: 'sesi', refresh_token_already_used: 'sesi', no_authorization: 'sesi', bad_jwt: 'sesi', user_not_found: 'sesi',
  PGRST301: 'sesi', PGRST303: 'sesi', '42501': 'izin',
};
/** Menerjemahkan galat Supabase, PostgREST, atau jaringan menjadi satu dari pesan di atas. */
export function kenali(e: unknown): Galat {
  if (e instanceof GalatAkun) return e.kode;
  const x = (e ?? {}) as { code?: unknown; status?: unknown; name?: unknown; message?: unknown }, pesan = String(x.message ?? '');
  if (/perlu_masuk_lagi/.test(pesan)) return 'masukLagi';
  if (/batas_anak/.test(pesan)) return 'batasAnak';
  if (/belum_masuk/.test(pesan) || x.name === 'AuthSessionMissingError') return 'sesi';
  const k = DARI_KODE[String(x.code ?? '')];
  if (k) return k;
  if (x.status === 429) return 'batas';
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return 'luring';
  if ((x.name === 'AuthRetryableFetchError' && !x.status) || /failed to fetch|load failed|networkerror|fetch failed|network request failed/i.test(pesan)) return 'luring';
  return 'lain';
}
function lempar(e: unknown): never { throw new GalatAkun(kenali(e), e); }
/** Menjalankan satu permintaan dan melempar GalatAkun bila gagal. */
async function minta<R extends { data: unknown; error: unknown }>(f: (sb: Awaited<ReturnType<typeof supabase>>) => PromiseLike<R>): Promise<Extract<R, { error: null }>['data']> {
  let r: R;
  try { r = await f(await supabase()); } catch (e) { return lempar(e); }
  if (r.error) lempar(r.error);
  return r.data as Extract<R, { error: null }>['data'];
}

// ---------- masuk dan keluar ----------
/** Mendaftar. `masuk` berisi sesi hanya bila konfirmasi email dimatikan di Supabase. Email yang sudah terdaftar sengaja tidak dibedakan. */
export const daftar = async (email: string, password: string) => ({ masuk: (await minta((sb) => sb.auth.signUp({ email, password }))).session });
export const konfirmasi = (email: string, token: string) => minta((sb) => sb.auth.verifyOtp({ email, token, type: 'email' }));
export const kirimUlang = (email: string) => minta((sb) => sb.auth.resend({ type: 'signup', email }));
export const masuk = (email: string, password: string) => minta((sb) => sb.auth.signInWithPassword({ email, password }));
export const lupaSandi = (email: string) => minta((sb) => sb.auth.resetPasswordForEmail(email));
export const konfirmasiLupa = (email: string, token: string) => minta((sb) => sb.auth.verifyOtp({ email, token, type: 'recovery' }));
/** Mengganti kata sandi, lalu mengeluarkan akun ini dari semua perangkat lain. */
export async function gantiSandi(password: string) {
  await minta((sb) => sb.auth.updateUser({ password }));
  try { await (await supabase()).auth.signOut({ scope: 'others' }); } catch { /* sandi sudah terganti; perangkat lain keluar sendiri saat kuncinya habis */ }
}
/** Membuka halaman Google. Setelah memilih akun, orang tua kembali ke `/?akun=<tujuan>`. */
export const masukGoogle = (tujuan: 'masuk' | 'hapus') => minta((sb) => sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + '/?akun=' + tujuan, queryParams: { prompt: 'select_account' } } }));
/** Kunci masuk yang tersimpan di perangkat ini, atau null. Saat baru kembali dari Google, penukarannya ditunggu dulu. */
export const sesiKini = async (): Promise<Session | null> => (await minta((sb) => sb.auth.getSession())).session;
export async function keluar() { try { await (await supabase()).auth.signOut({ scope: 'local' }); } catch { /* tetap keluar dari sisi perangkat */ } }
export const caraMasuk = (s: Session): 'email' | 'google' => ((s.user.identities?.some((i) => i.provider === 'email') ?? s.user.app_metadata.provider !== 'google') ? 'email' : 'google');

// ---------- izin ----------
export const ambilIzin = async (): Promise<string | null> => ((await minta((sb) => sb.from('izin').select('diberi').is('dicabut', null).maybeSingle())) as { diberi: string } | null)?.diberi ?? null;
export async function beriIzin(): Promise<string> {
  try { await minta((sb) => sb.from('izin').insert({ versi: VERSI_IZIN })); }
  catch (e) { if (((e as GalatAkun).cause as { code?: string } | undefined)?.code !== '23505') throw e; /* sudah diizinkan dari perangkat lain */ }
  return (await ambilIzin()) ?? new Date().toISOString();
}
export const cabutIzin = () => minta((sb) => sb.rpc('cabut_izin'));
export const hapusAkun = () => minta((sb) => sb.rpc('hapus_akun'));

// ---------- anak dan kemajuan ----------
export interface BarisAnak { id: string; nama_panggilan: string; kelas: number; mode: string; minat: string | null }
const kolom = (p: Profil) => ({ nama_panggilan: p.nama.slice(0, 20), kelas: p.kelas, mode: p.mode, minat: p.minat || null });
export const ambilAnak = async () => (await minta((sb) => sb.from('anak').select('id,nama_panggilan,kelas,mode,minat').order('dibuat'))) as BarisAnak[];
export const tambahAnak = (id: string, p: Profil) => minta((sb) => sb.from('anak').insert({ id, ...kolom(p) }));
export const ubahAnak = (id: string, p: Profil) => minta((sb) => sb.from('anak').update(kolom(p)).eq('id', id));
export const hapusAnak = (id: string) => minta((sb) => sb.from('anak').delete().eq('id', id));

/** Yang dikirim: seluruh kemajuan, tanpa penanda yang hanya berarti di perangkat itu. */
export const isiKirim = (S: State): Omit<State, 'id' | 'anakId'> => { const { id: _i, anakId: _a, ...D } = S; return D; };
export interface Kemajuan { data: State; versi: number }
export async function ambilKemajuan(anakId: string): Promise<Kemajuan | null> {
  const r = (await minta((sb) => sb.from('kemajuan').select('data,versi').eq('anak_id', anakId).maybeSingle())) as Kemajuan | null;
  return r && r.data && typeof r.data === 'object' ? r : null;
}
/** Menyimpan bila belum ada perangkat lain yang menyimpan sejak `versi` dibaca. Salah berarti perlu dibaca dan digabung lagi. */
export async function kirimKemajuan(anakId: string, S: State, versi: number | null): Promise<boolean> {
  const data = isiKirim(S);
  if (versi === null) {
    try { await minta((sb) => sb.from('kemajuan').insert({ anak_id: anakId, data })); return true; }
    catch (e) { if (((e as GalatAkun).cause as { code?: string } | undefined)?.code === '23505') return false; throw e; }
  }
  const r = (await minta((sb) => sb.from('kemajuan').update({ data, versi: versi + 1 }).eq('anak_id', anakId).eq('versi', versi).select('versi'))) as unknown[] | null;
  return !!r?.length;
}
