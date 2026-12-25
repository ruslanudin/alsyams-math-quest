/* Penyimpanan pemain di perangkat ini, dipakai halaman awal tanpa memuat mesin soal.
   Pemain yang sedang bermain ada di KEY; pemain lain disimpan utuh di KEY_LAIN. */
export const KEY = 'alsyams-math-quest-v1';
export const KEY_LAIN = 'alsyams-math-quest-pemain';
/** Kemajuan yang tersimpan sebelum ada pilihan pemain belum punya id. */
export const ID_LAMA = 'utama';

interface Tersimpan { id?: string; profil?: { nama?: string; kelas?: number } | null; xp?: number }
export interface Pemain { id: string; nama: string; kelas: number; xp: number; aktif: boolean }

const baca = <T,>(k: string): T | null => { try { return JSON.parse(localStorage.getItem(k) ?? 'null') as T | null; } catch { return null; } };
const tulis = (k: string, v: unknown): boolean => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const idDari = (S: Tersimpan) => S.id ?? ID_LAMA;
const bacaLain = () => { const L = baca<Record<string, Tersimpan>>(KEY_LAIN); return L && typeof L === 'object' && !Array.isArray(L) ? L : {}; };

/** Semua pemain di perangkat ini, yang sedang bermain lebih dulu. */
export function daftarPemain(): Pemain[] {
  const S = baca<Tersimpan>(KEY), L = bacaLain(), out: Pemain[] = [];
  const tambah = (id: string, P: Tersimpan | null, aktif: boolean) => {
    if (P?.profil && !out.some((x) => x.id === id)) out.push({ id, nama: String(P.profil.nama ?? ''), kelas: Number(P.profil.kelas) || 1, xp: Number(P.xp) || 0, aktif });
  };
  if (S) tambah(idDari(S), S, true);
  for (const [id, P] of Object.entries(L)) tambah(id, P, false);
  return out;
}

/** Menyimpan kemajuan satu pemain. Bila pemain aktif sudah diganti di tab lain, kemajuannya tetap masuk ke tempatnya sendiri. */
export function simpanPemain(S: Tersimpan): boolean {
  const kini = baca<Tersimpan>(KEY);
  if (kini?.profil && idDari(kini) !== idDari(S)) return tulis(KEY_LAIN, { ...bacaLain(), [idDari(S)]: S });
  return tulis(KEY, S);
}

/** Menjadikan `baru` pemain aktif. Pemain sebelumnya disimpan dulu, baru diganti; bila gagal menyimpan, tidak ada yang berubah. */
export function jadikanAktif(baru: Tersimpan): boolean {
  const kini = baca<Tersimpan>(KEY), L = bacaLain();
  if (kini?.profil && idDari(kini) !== idDari(baru) && !tulis(KEY_LAIN, { ...L, [idDari(kini)]: kini })) return false;
  if (!tulis(KEY, baru)) return false;
  const sisa = bacaLain();
  if (sisa[idDari(baru)]) { delete sisa[idDari(baru)]; tulis(KEY_LAIN, sisa); }
  return true;
}

/** Beralih ke pemain yang sudah ada. */
export function pilihPemain(id: string): boolean {
  const kini = baca<Tersimpan>(KEY);
  if (kini?.profil && idDari(kini) === id) return true;
  const P = bacaLain()[id];
  return P ? jadikanAktif({ ...P, id }) : false;
}

/** Menghapus kemajuan pemain aktif saja. Pemain lain tidak tersentuh. */
export function hapusAktif() { try { localStorage.removeItem(KEY); } catch { /* abaikan */ } }
