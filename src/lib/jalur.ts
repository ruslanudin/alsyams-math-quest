/* Dua jalur belajar. Jalur Merdeka berisi level wajib. Jalur Dunia berisi semua level itu ditambah level tambahan.
   Nama jalur cukup diganti di sini. Berkas ini kecil supaya halaman awal bisa memakainya tanpa mesin soal. */
export type Mode = 'nasional' | 'dunia';
export const JALUR_MERDEKA = 'Jalur Merdeka';
export const JALUR_DUNIA = 'Jalur Dunia';
export const namaJalur = (m: Mode) => (m === 'nasional' ? JALUR_MERDEKA : JALUR_DUNIA);
/** Dulu ada tiga pilihan, dan dua di antaranya sama-sama mewajibkan level tambahan. Keduanya sekarang Jalur Dunia. */
export const rapikanMode = (m: unknown): Mode => (m === 'nasional' ? 'nasional' : 'dunia');
