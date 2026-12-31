/* Alamat aplikasi. Alamat lama tetap hidup sebagai pengantar: ia memindahkan kemajuan anak ke alamat baru (lihat pindah.ts). */
export const RUMAH_BARU = 'math.alsyams.id';
export const RUMAH_LAMA = 'alsyams-math-quest.vercel.app';
/** Berkas kecil di alamat baru yang dibaca alamat lama, untuk memastikan alamat baru sudah menyala. */
export const BERKAS_TANDA = '/alamat.txt';
export const ISI_TANDA = 'alsyams-math-quest';
/** Kepala tautan yang membawa kemajuan. Bagian setelah # tidak pernah dikirim ke server. */
export const KEPALA = '#pindah=';

const diRumahBaru = () => typeof location !== 'undefined' && location.hostname === RUMAH_BARU;
/** Alamat yang dikirim ke keluarga: alamat baru kalau aplikasi dibuka dari sana, selain itu alamat lama, yang akan mengantar ke alamat baru. */
export const alamatSitus = () => 'https://' + (diRumahBaru() ? RUMAH_BARU : RUMAH_LAMA);
