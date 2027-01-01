/* Pindah alamat. Kemajuan anak tersimpan di browser per alamat, jadi alamat baru tidak bisa membacanya sendiri.
   Alamat lama membungkus kemajuan semua pemain di belakang tanda # lalu membuka alamat baru. Bagian itu tidak dikirim ke server.
   Data di alamat lama tidak dihapus, dan pemindahan yang sama boleh terulang: yang sudah pernah dipindahkan dilewati. */
import { BERKAS_TANDA, ISI_TANDA, KEPALA, RUMAH_BARU, RUMAH_LAMA } from './alamat.ts';
import { bacaPemain, daftarPemain, jadikanAktif, tulisPemain, type Tersimpan } from './kunci.ts';

const KEY_KODE = 'alsyams-math-quest-kode';
/** Pemain yang sudah pernah dipindahkan ke alamat ini, dengan waktu perubahan terakhirnya di alamat lama. */
export const KEY_PINDAH = 'alsyams-math-quest-pindah';
/** Chrome menolak alamat di atas 2 MB. Lebih dari ini kemajuan tetap di alamat lama. */
const BATAS = 1_500_000;

type Isi = Tersimpan & { diubah?: number };
export interface Bungkusan { v: 1; aktif: string | null; pemain: (Isi & { id: string })[]; kode?: string }

// ---------- alamat lama: membungkus ----------
export function kemas(): Bungkusan | null {
  const D = daftarPemain();
  let kode: string | undefined;
  try { kode = localStorage.getItem(KEY_KODE) ?? undefined; } catch { /* penyimpanan tidak tersedia */ }
  if (!D.length && !kode) return null;
  return { v: 1, aktif: D.find((p) => p.aktif)?.id ?? null, pemain: D.flatMap((p) => { const S = bacaPemain<Isi>(p.id); return S ? [{ ...S, id: p.id }] : []; }), ...(kode ? { kode } : {}) };
}
const keTeks = (b: Uint8Array) => { let t = ''; for (let i = 0; i < b.length; i += 8192) t += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(t).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const dariTeks = (t: string) => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const alir = async (b: Uint8Array, arus: CompressionStream | DecompressionStream) => new Uint8Array(await new Response(new Blob([b as BlobPart]).stream().pipeThrough(arus as unknown as ReadableWritablePair<Uint8Array, Uint8Array>)).arrayBuffer());
/** Huruf pertama menyebut bentuknya: g dipadatkan, p apa adanya untuk browser yang belum bisa memadatkan. */
export async function sandikan(x: Bungkusan): Promise<string> {
  const b = new TextEncoder().encode(JSON.stringify(x));
  return typeof CompressionStream === 'undefined' ? 'p' + keTeks(b) : 'g' + keTeks(await alir(b, new CompressionStream('gzip')));
}
export async function bacaSandi(t: string): Promise<Bungkusan | null> {
  try {
    const b = dariTeks(t.slice(1)), asli = t[0] === 'g' ? await alir(b, new DecompressionStream('gzip')) : t[0] === 'p' ? b : null;
    return asli && rapikan(JSON.parse(new TextDecoder().decode(asli)));
  } catch { return null; }
}
/** Hanya menerima bentuk yang dikenal, karena siapa pun bisa menulis tautan. */
function rapikan(x: Bungkusan | null): Bungkusan | null {
  if (x?.v !== 1 || !Array.isArray(x.pemain)) return null;
  const sah = (P: Isi) => !!P && typeof P === 'object' && /^[\w-]{1,40}$/.test(String(P.id ?? '')) && typeof P.profil?.nama === 'string' && P.profil.nama.length <= 60 && Number(P.profil.kelas) >= 1 && Number(P.profil.kelas) <= 12;
  const pemain = x.pemain.filter(sah).slice(0, 30), kode = typeof x.kode === 'string' && /^[A-Z0-9]{4,20}$/.test(x.kode) ? x.kode : undefined;
  return { v: 1, aktif: pemain.some((p) => p.id === x.aktif) ? x.aktif : null, pemain, ...(kode ? { kode } : {}) };
}

/** Memastikan alamat baru sudah menyala dan memang aplikasi ini, bukan halaman parkir penjual domain. */
async function rumahBaruMenyala(): Promise<boolean> {
  const batal = new AbortController(), t = setTimeout(() => batal.abort(), 5000);
  try {
    const r = await fetch('https://' + RUMAH_BARU + BERKAS_TANDA, { cache: 'no-store', credentials: 'omit', signal: batal.signal });
    return r.ok && (await r.text()).trim() === ISI_TANDA;
  } catch { return false; } finally { clearTimeout(t); }
}
/** Tujuan di alamat baru, atau null kalau pengunjung sebaiknya tetap di sini. Surat dan tantangan di belakang ? ikut terbawa. */
export async function tujuanPindah(L: Pick<Location, 'hostname' | 'pathname' | 'search' | 'hash'> = location): Promise<string | null> {
  // Tautan masuk akun harus selesai di alamat yang memintanya.
  if (L.hostname !== RUMAH_LAMA || /[?&](code|akun|error)=/.test(L.search) || L.hash.includes('access_token=') || !(await rumahBaruMenyala())) return null;
  const K = kemas(), muatan = K ? KEPALA + await sandikan(K) : '';
  return muatan.length > BATAS ? null : 'https://' + RUMAH_BARU + L.pathname + L.search + muatan;
}

// ---------- alamat baru: membuka ----------
/** "Kemajuan Umar dan Aisyah". Anak boleh bermain tanpa nama, jadi kalau ada yang kosong, pemainnya cukup dihitung. */
export const sebutKemajuan = (nama: string[]): string => {
  const N = nama.map((n) => n.trim());
  if (N.every(Boolean)) return 'Kemajuan ' + N.join(', ').replace(/, ([^,]*)$/, N.length > 2 ? ', dan $1' : ' dan $1');
  return N.length > 1 ? 'Kemajuan ' + N.length + ' pemain' : 'Kemajuanmu';
};
const bacaCatatan = (): Record<string, number> => { try { const x = JSON.parse(localStorage.getItem(KEY_PINDAH) ?? '{}'); return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; } catch { return {}; } };
/** Memasukkan pemain dari alamat lama dan mengembalikan namanya. Kemajuan yang lebih baru di alamat ini tidak pernah ditimpa,
    dan pemain yang sudah dihapus di alamat ini tidak muncul lagi. */
export function bongkar(x: Bungkusan): string[] {
  const C = bacaCatatan(), masuk: string[] = [], adaAktif = daftarPemain().some((p) => p.aktif);
  for (const P of x.pemain) {
    const lama = Number(P.diubah) || 0, sini = bacaPemain<Isi>(P.id);
    if (P.id in C && lama <= C[P.id]) continue;
    // Sudah dimainkan lagi di sini sejak dipindahkan: yang di sini dipakai.
    if (sini && (Number(sini.diubah) || 0) > (C[P.id] ?? lama)) { C[P.id] = lama; continue; }
    if (!(!adaAktif && P.id === x.aktif ? jadikanAktif(P) : tulisPemain(P))) continue;
    C[P.id] = lama; masuk.push(String(P.profil?.nama ?? ''));
  }
  try { localStorage.setItem(KEY_PINDAH, JSON.stringify(C)); if (x.kode && !localStorage.getItem(KEY_KODE)) localStorage.setItem(KEY_KODE, x.kode); } catch { /* penyimpanan penuh: data di alamat lama tetap ada */ }
  return masuk;
}
/** Dipanggil sekali saat halaman dibuka dengan muatan pindahan. Muatannya langsung dihapus dari alamat. */
export async function terimaPindahan(tanya: (pesan: string) => boolean = (p) => window.confirm(p)): Promise<string[]> {
  const t = location.hash.slice(KEPALA.length);
  history.replaceState(null, '', location.pathname + location.search);
  const x = await bacaSandi(t);
  if (!x) return [];
  // Tautan yang tidak datang dari alamat lama ditanyakan dulu.
  const dariLama = document.referrer.startsWith('https://' + RUMAH_LAMA + '/');
  if (!dariLama && x.pemain.length && !tanya(sebutKemajuan(x.pemain.map((p) => String(p.profil?.nama ?? ''))) + ' dari alamat lama ditemukan. Pindahkan ke sini?')) return [];
  return bongkar(x);
}
