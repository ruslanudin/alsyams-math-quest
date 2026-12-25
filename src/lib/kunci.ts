/* Kunci penyimpanan dan pembacaan ringan, dipakai halaman awal tanpa memuat mesin soal. */
export const KEY = 'alsyams-math-quest-v1';
/** Nama pemain yang sudah pernah berkenalan di perangkat ini, atau null. Nama boleh kosong. */
export function pemainTersimpan(): string | null {
  try {
    const S = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    return S?.profil ? String(S.profil.nama ?? '') : null;
  } catch { return null; }
}
/** Dijalankan sebelum halaman digambar, supaya pemain lama tidak melihat halaman awal berkedip. */
export const SKRIP_AWAL = 'try{if(/"profil":\\{/.test(localStorage.getItem("' + KEY + '")||""))document.documentElement.dataset.pemain="1"}catch(e){}';
