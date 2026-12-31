/* Nama tempat di peta. Jalur Indonesia menjelajahi pulau, Jalur Dunia menjelajahi benua, dan Jalur Gabungan memakai keduanya bergantian.
   Nama dan pasangannya cukup diganti di sini. Nomor pulau, level, dan kemajuan pemain tidak ikut berubah.
   Gambarnya: src/gambar/peta/i<nomor>.webp untuk pulau dan b<nomor>.webp untuk pasangannya (lihat gambarPeta.ts). */
import type { Mode } from './jalur.ts';

export interface Tempat { pulau: string; /** Tujuan di Jalur Dunia: benua, lalu samudra dan antariksa untuk SMA. */ benua: string; /** Topik utamanya, singkat. */ topik: string }
export const TEMPAT: Tempat[] = [
  { pulau: 'Papua', benua: 'Asia', topik: 'Berhitung' },
  { pulau: 'Sumatra', benua: 'Afrika', topik: 'Kali dan bagi' },
  { pulau: 'Bali', benua: 'Amerika Utara', topik: 'Pecahan' },
  { pulau: 'Maluku', benua: 'Amerika Selatan', topik: 'Bilangan bulat' },
  { pulau: 'Jawa', benua: 'Australia', topik: 'Fungsi' },
  { pulau: 'Kalimantan', benua: 'Eropa', topik: 'Pythagoras' },
];
/** Tempat untuk SMA yang masih dibangun. Benua yang dihuni sudah terpakai, jadi Jalur Dunia lanjut ke samudra, Antarktika, dan antariksa. */
export const TEMPAT_NANTI: Tempat[] = [
  { pulau: 'Flores', benua: 'Samudra Pasifik', topik: 'Trigonometri' },
  { pulau: 'Sulawesi', benua: 'Antarktika', topik: 'Statistika' },
  { pulau: 'Lombok', benua: 'Antariksa', topik: 'Turunan' },
];
/** Kesembilan tempat, yang sudah jadi lebih dulu. */
export const SEMUA_TEMPAT: Tempat[] = [...TEMPAT, ...TEMPAT_NANTI];

/** Nama tempat nomor `no` (mulai dari 1) di jalur yang dipilih anak. */
export function namaTempat(no: number, mode: Mode = 'nasional'): string {
  const t = SEMUA_TEMPAT[no - 1];
  if (!t) return '';
  return mode === 'dunia' ? t.benua : mode === 'padu' ? t.pulau + ' dan ' + t.benua : t.pulau;
}
