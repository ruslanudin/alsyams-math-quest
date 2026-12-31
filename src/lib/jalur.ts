/* Tiga jalur belajar. Jalur Indonesia berisi level wajib. Jalur Dunia berisi semua level itu ditambah level tambahan.
   Jalur Gabungan menyelang-nyeling keduanya, dan setiap topik cukup sekali (lihat gabungan.ts).
   Nama jalur cukup diganti di sini. Berkas ini kecil supaya halaman awal bisa memakainya tanpa mesin soal. */
/** 'padu' adalah Jalur Gabungan. Kata 'gabungan' tidak dipakai karena dulu berarti pilihan yang sekarang bernama Jalur Dunia. */
export type Mode = 'nasional' | 'padu' | 'dunia';
export const JALUR_INDONESIA = 'Jalur Indonesia';
export const JALUR_GABUNGAN = 'Jalur Gabungan';
export const JALUR_DUNIA = 'Jalur Dunia';
/** Urutan di pilihan jalur, dengan penjelasan singkatnya. */
export const PILIH_JALUR: [Mode, string][] = [
  ['nasional', 'Materi sekolah sesuai kurikulum nasional'],
  ['padu', 'Materi sekolah, dan setiap topik langsung diteruskan ke tantangan dunianya'],
  ['dunia', 'Materi sekolah dulu, lalu semua topik lanjutan, termasuk topik kelas di atasnya'],
];
export const namaJalur = (m: Mode) => (m === 'nasional' ? JALUR_INDONESIA : m === 'padu' ? JALUR_GABUNGAN : JALUR_DUNIA);
/** Dulu ada tiga pilihan, dan dua di antaranya sama-sama mewajibkan level tambahan. Keduanya sekarang Jalur Dunia. */
export const rapikanMode = (m: unknown): Mode => (m === 'nasional' || m === 'padu' ? m : 'dunia');
