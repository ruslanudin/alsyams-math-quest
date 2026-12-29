/* Menjaga kemajuan di perangkat dan di akun tetap sama. Perangkat selalu menjadi tempat bermain; akun adalah salinannya.
   Saat permainan terbuka, isi perangkat tidak diubah dari sini, karena permainan memegang salinannya sendiri. */
import * as A from './awan.ts';
import { gabung, tetap } from './gabung.ts';
import { bacaPemain, buangPemain, daftarPemain, tulisPemain, type Pemain } from './kunci.ts';
import { bacaSesi, tulisSesi, ubahSesi, type AnakAkun, type Sesi } from './sesi.ts';
import { baru, perbaikiLama, type Profil, type State } from './store.ts';

const TUNDA = 15000;
let bermain = false;
/** Diberi tahu saat permainan dibuka dan ditutup. */
export const setBermain = (b: boolean) => { bermain = b; };

const pemainDari = (anakId: string) => daftarPemain().find((p) => p.anakId === anakId);
const rapi = (data: State): State => perbaikiLama({ ...baru(), ...data });
const tandai = (anakId: string, tunggu: boolean) => { const S = bacaSesi(); if (S && S.tunggu.includes(anakId) !== tunggu) tulisSesi({ ...S, tunggu: tunggu ? [...S.tunggu, anakId] : S.tunggu.filter((x) => x !== anakId) }); };
const ringkas = (id: string, p: { nama?: string; kelas?: number }): AnakAkun => ({ id, nama: p.nama ?? '', kelas: p.kelas ?? 1 });
/** UUID v4. `crypto.randomUUID` belum ada di browser lama. */
export const nomorBaru = (): string => crypto.randomUUID?.() ?? '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (Number(c) ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (Number(c) / 4)))).toString(16));

// Satu anak hanya disinkronkan satu kali dalam satu waktu.
const jalan = new Map<string, Promise<void>>();
/** Mengirim kemajuan satu anak, digabung dulu dengan yang ada di akun. */
export function sinkronAnak(anakId: string): Promise<void> {
  const kini = (jalan.get(anakId) ?? Promise.resolve()).catch(() => {}).then(() => sekali(anakId));
  jalan.set(anakId, kini);
  const lepas = () => { if (jalan.get(anakId) === kini) jalan.delete(anakId); };
  kini.then(lepas, lepas);
  return kini;
}
async function sekali(anakId: string) {
  const sesi = bacaSesi(), P = pemainDari(anakId);
  if (!sesi?.izin || !P || !sesi.anak.some((a) => a.id === anakId)) return;
  tandai(anakId, true);
  for (let i = 0; i < 4; i++) {
    const awan = await A.ambilKemajuan(anakId), S = bacaPemain<State>(P.id);
    if (!S?.profil) return;
    const H = awan ? gabung(S, rapi(awan.data)) : S;
    if (awan && tetap(A.isiKirim(H)) === tetap(A.isiKirim(awan.data))) { /* akun sudah sama */ }
    else if (!await A.kirimKemajuan(anakId, H, awan?.versi ?? null)) continue;
    if (bacaSesi()?.uid !== sesi.uid) return;
    const p = H.profil!, lama = bacaSesi()!.anak.find((a) => a.id === anakId);
    if (!lama || lama.nama !== p.nama || lama.kelas !== p.kelas) { await A.ubahAnak(anakId, p); const K = bacaSesi(); if (K) tulisSesi({ ...K, anak: K.anak.map((a) => (a.id === anakId ? ringkas(anakId, p) : a)) }); }
    // Selama menunggu jaringan, anak mungkin sudah bermain lagi, jadi yang ditulis digabung dengan isi perangkat yang paling baru.
    const kini = bacaPemain<State>(P.id);
    if (!bermain && kini) tulisPemain({ ...gabung(kini, H), id: P.id, anakId });
    if (!kini || kini.diubah === S.diubah) tandai(anakId, false);
    return;
  }
  throw new A.GalatAkun('lain');
}

/** Mengambil keadaan akun: izin, daftar anak, dan kemajuan anak yang belum ada di perangkat ini. */
export async function muatAkun(): Promise<Sesi> {
  const s = await A.sesiKini();
  if (!s) { if (bacaSesi()) ubahSesi({ habis: true }); throw new A.GalatAkun('sesi'); }
  const [izin, anak] = await Promise.all([A.ambilIzin(), A.ambilAnak()]), lama = bacaSesi();
  const S: Sesi = { uid: s.user.id, email: s.user.email ?? '', cara: A.caraMasuk(s), izin, anak: anak.map((a) => ringkas(a.id, { nama: a.nama_panggilan, kelas: a.kelas })), tunggu: lama?.uid === s.user.id ? lama.tunggu.filter((x) => anak.some((a) => a.id === x)) : [] };
  tulisSesi(S);
  for (const a of anak) if (!pemainDari(a.id)) {
    const k = await A.ambilKemajuan(a.id);
    // Orang tua bisa saja menekan tombol dua kali, jadi diperiksa lagi sebelum ditulis.
    if (pemainDari(a.id) || bacaSesi()?.uid !== S.uid) continue;
    const D = k ? rapi(k.data) : baru();
    D.profil ??= { nama: a.nama_panggilan, kelas: a.kelas, mode: a.mode as Profil['mode'], minat: a.minat ?? '' };
    tulisPemain({ ...D, id: 'a-' + a.id, anakId: a.id });
  }
  return bacaSesi() ?? S;
}
/** Memuat akun lalu menyamakan semua anak. Kegagalan satu anak tidak menghentikan yang lain; mengembalikan anak yang gagal. */
export async function sinkronSemua(): Promise<string[]> {
  const S = await muatAkun(), gagal: string[] = [];
  if (S.izin) await Promise.all(S.anak.map((a) => sinkronAnak(a.id).catch(() => { gagal.push(a.id); })));
  return gagal;
}

/** Pemain di perangkat ini yang belum disimpan di akun yang sedang masuk. */
export const belumDiAkun = (S: Sesi | null = bacaSesi()): Pemain[] => daftarPemain().filter((p) => !p.anakId || !S?.anak.some((a) => a.id === p.anakId));
/** Anak di akun yang mungkin orang yang sama: nama panggilan dan kelasnya sama, dan belum terhubung ke pemain lain di perangkat ini. */
export const kembaran = (p: Pemain, S: Sesi | null = bacaSesi()): AnakAkun | undefined => S?.anak.find((a) => a.nama.trim().toLowerCase() === p.nama.trim().toLowerCase() && !!p.nama.trim() && a.kelas === p.kelas && (!pemainDari(a.id) || pemainDari(a.id)!.id === 'a-' + a.id));

/** Menyimpan satu pemain ke akun: sebagai anak baru, atau digabung ke anak yang sudah ada. */
export async function simpanKeAkun(idPemain: string, gabungKe?: string): Promise<void> {
  const S = bacaPemain<State>(idPemain), sesi = bacaSesi();
  if (!S?.profil || !sesi) return;
  let anakId = gabungKe;
  if (anakId) {
    // Salinan yang diunduh otomatis dari akun dilebur ke pemain ini, supaya anak yang sama tidak tampil dua kali.
    const salinan = pemainDari(anakId);
    if (salinan && salinan.id !== idPemain) { const L = bacaPemain<State>(salinan.id); if (!tulisPemain({ ...(L ? gabung(S, L) : S), id: idPemain, anakId })) throw new A.GalatAkun('lain'); buangPemain(salinan.id); }
    else tulisPemain({ ...S, id: idPemain, anakId });
  } else {
    anakId = nomorBaru();
    await A.tambahAnak(anakId, S.profil);
    const K = bacaSesi();
    if (K) tulisSesi({ ...K, anak: [...K.anak, ringkas(anakId, S.profil)], tunggu: [...K.tunggu, anakId] });
    if (!tulisPemain({ ...(bacaPemain<State>(idPemain) ?? S), id: idPemain, anakId })) throw new A.GalatAkun('lain');
  }
  await sinkronAnak(anakId);
}
/** Mengubah nama panggilan atau kelas anak, di perangkat dan di akun. */
export async function ubahProfil(anakId: string, x: { nama: string; kelas: number }) {
  const P = pemainDari(anakId), S = P && bacaPemain<State>(P.id);
  if (!P || !S?.profil) return;
  const p = { ...S.profil, ...x };
  await A.ubahAnak(anakId, p);
  tulisPemain({ ...S, profil: p, diubah: Date.now(), id: P.id });
  const K = bacaSesi(); if (K) tulisSesi({ ...K, anak: K.anak.map((a) => (a.id === anakId ? ringkas(anakId, p) : a)) });
  await sinkronAnak(anakId);
}
/** Melepas pemain di perangkat dari akun. Kemajuannya tetap ada di perangkat. */
const lepas = (id: string) => { const S = bacaPemain<State>(id); if (S?.anakId) { const { anakId: _, ...T } = S; tulisPemain({ ...T, id }); } };
export async function hapusDariAkun(anakId: string) {
  await A.hapusAnak(anakId);
  const P = pemainDari(anakId), K = bacaSesi();
  if (K) tulisSesi({ ...K, anak: K.anak.filter((a) => a.id !== anakId), tunggu: K.tunggu.filter((x) => x !== anakId) });
  if (P) lepas(P.id);
}
export async function cabut() {
  await A.cabutIzin();
  const K = bacaSesi();
  for (const p of daftarPemain()) if (p.anakId && K?.anak.some((a) => a.id === p.anakId)) lepas(p.id);
  ubahSesi({ izin: null, anak: [], tunggu: [] });
}
/** Keluar dari akun. `bersih`: hapus juga kemajuan anak di akun ini dari perangkat. */
export async function keluarAkun(bersih: boolean) {
  const S = bacaSesi();
  hentikan();
  await A.keluar();
  if (bersih && S) for (const p of daftarPemain()) if (p.anakId && S.anak.some((a) => a.id === p.anakId)) buangPemain(p.id);
  tulisSesi(null);
}
export async function hapusSemua() {
  await A.hapusAkun();
  const S = bacaSesi();
  hentikan();
  for (const p of daftarPemain()) if (p.anakId && S?.anak.some((a) => a.id === p.anakId)) lepas(p.id);
  await A.keluar();
  tulisSesi(null);
}

// ---------- kirim otomatis selama bermain ----------
const jadwal = new Map<string, ReturnType<typeof setTimeout>>();
const hentikan = () => { jadwal.forEach(clearTimeout); jadwal.clear(); };
const kirimDiam = (anakId: string) => sinkronAnak(anakId).catch((e) => { if (A.kenali(e) === 'sesi') ubahSesi({ habis: true }); });
/** Kemajuan berubah: tandai belum terkirim, lalu kirim paling cepat 15 detik lagi supaya tidak mengirim setiap jawaban. */
export function jadwalkan(anakId: string) {
  const S = bacaSesi();
  if (!S?.izin || S.habis || !S.anak.some((a) => a.id === anakId)) return;
  tandai(anakId, true);
  if (!jadwal.has(anakId)) jadwal.set(anakId, setTimeout(() => { jadwal.delete(anakId); void kirimDiam(anakId); }, TUNDA));
}
/** Kirim sekarang juga: saat layar ditutup, permainan selesai, atau internet kembali. */
export async function kirimSekarang() {
  hentikan();
  const S = bacaSesi();
  if (S?.izin && !S.habis) await Promise.all(S.tunggu.map(kirimDiam));
}
