/* Nama tempat di peta. Jalur Indonesia menjelajahi pulau, Jalur Dunia menjelajahi benua, dan Jalur Gabungan memakai keduanya bergantian.
   Nama dan pasangannya cukup diganti di sini. Nomor pulau, level, dan kemajuan pemain tidak ikut berubah.
   Gambarnya: src/gambar/peta/i<nomor>.webp untuk pulau dan b<nomor>.webp untuk benua (lihat gambarPeta.ts). */
import type { Mode } from './jalur.ts';

export interface Tempat { pulau: string; benua: string; /** Topik utamanya, singkat. */ topik: string }
export const TEMPAT: Tempat[] = [
  { pulau: 'Papua', benua: 'Asia', topik: 'Berhitung' },
  { pulau: 'Sumatra', benua: 'Afrika', topik: 'Kali dan bagi' },
  { pulau: 'Bali', benua: 'Amerika Utara', topik: 'Pecahan' },
  { pulau: 'Maluku', benua: 'Amerika Selatan', topik: 'Bilangan bulat' },
  { pulau: 'Jawa', benua: 'Australia', topik: 'Fungsi' },
  { pulau: 'Kalimantan', benua: 'Eropa', topik: 'Pythagoras' },
];
/** Tempat untuk SMA yang masih dibangun. Namanya sama di ketiga jalur. */
export const TEMPAT_NANTI = ['Samudra Eksponen', 'Pelabuhan Model', 'Puncak Kalkulus'];

/** Nama tempat nomor `no` (mulai dari 1) di jalur yang dipilih anak. */
export function namaTempat(no: number, mode: Mode = 'nasional'): string {
  const t = TEMPAT[no - 1];
  if (!t) return TEMPAT_NANTI[no - 1 - TEMPAT.length] ?? '';
  return mode === 'dunia' ? t.benua : mode === 'padu' ? t.pulau + ' dan ' + t.benua : t.pulau;
}
