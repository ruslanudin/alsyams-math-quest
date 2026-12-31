/* Tiga jalur belajar. Jalur Indonesia mengikuti kurikulum nasional: level wajib.
   Jalur Dunia mengikuti urutan belajar yang dipakai di banyak negara. Dasarnya sama dengan materi sekolah, jadi isinya level wajib, lalu level tambahan.
   Jalur Gabungan menyatukan Jalur Indonesia dan Jalur Dunia secara berselang-seling, dan setiap topik cukup sekali (lihat gabungan.ts).
   Nama jalur cukup diganti di sini. Berkas ini kecil supaya halaman awal bisa memakainya tanpa mesin soal. */
/** 'padu' adalah Jalur Gabungan. Kata 'gabungan' tidak dipakai karena dulu berarti pilihan yang sekarang bernama Jalur Dunia. */
export type Mode = 'nasional' | 'padu' | 'dunia';
export const JALUR_INDONESIA = 'Jalur Indonesia';
export const JALUR_DUNIA = 'Jalur Dunia';
export const JALUR_GABUNGAN = 'Jalur Gabungan';
/** Urutan jalur di semua tempat: Indonesia, Dunia, lalu Gabungan. Dengan penjelasan singkatnya. */
export const PILIH_JALUR: [Mode, string][] = [
  ['nasional', 'Kurikulum nasional, sesuai pelajaran di sekolah'],
  ['dunia', 'Materi yang dipelajari anak di banyak negara, dari dasar sampai topik lanjutan'],
  ['padu', 'Jalur Indonesia dan Jalur Dunia sekaligus, dan topik yang sama cukup sekali'],
];
export const namaJalur = (m: Mode) => (m === 'nasional' ? JALUR_INDONESIA : m === 'padu' ? JALUR_GABUNGAN : JALUR_DUNIA);
/** Dulu ada tiga pilihan, dan dua di antaranya sama-sama mewajibkan level tambahan. Keduanya sekarang Jalur Dunia. */
export const rapikanMode = (m: unknown): Mode => (m === 'nasional' || m === 'padu' ? m : 'dunia');
