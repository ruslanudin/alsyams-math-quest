/* Nama sumbu untuk semua diagram: apa yang dibaca ke kanan, dan apa yang dibaca ke atas.
   Setiap diagram wajib membawa nama kedua sumbunya, jadi anak tidak perlu menebak arti angkanya. */

/** Nama sumbu mendatar (x) dan sumbu tegak (y), lengkap dengan satuannya. */
export interface Sumbu { x: string; y: string }

const KIRI = 20, BAWAH = 20;
const aman = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
/** Mata panah di ujung sumbu. */
export const ujung = (x: number, y: number, arah: 'atas' | 'kanan', u = 5): string =>
  '<path d="M' + x + ' ' + y + (arah === 'atas' ? ' l' + -u + ' ' + 2 * u + ' h' + 2 * u : ' l' + -2 * u + ' ' + -u + ' v' + 2 * u) + 'z" fill="var(--ink)"/>';
/** Melebarkan gambar ke kiri dan ke bawah, lalu menulis nama kedua sumbu di sana. */
export function bersumbu(svg: string, s: Sumbu): string {
  const m = /viewBox="0 0 ([\d.]+) ([\d.]+)" width="[\d.]+"( role="img" aria-label="[^"]*)"/.exec(svg);
  if (!m) return svg;
  const W = Number(m[1]), H = Number(m[2]), t = (at: string, isi: string) => '<text ' + at + ' text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--sea)">' + aman(isi) + '</text>';
  const buka = 'viewBox="0 0 ' + (W + KIRI) + ' ' + (H + BAWAH) + '" width="' + (W + KIRI) + '"' + m[3] + ', sumbu mendatar ' + aman(s.x) + ', sumbu tegak ' + aman(s.y) + '"';
  return svg.replace(m[0], buka).replace(/^(<svg[^>]*>)/, '$1<g transform="translate(' + KIRI + ' 0)">')
    .replace(/<\/svg>$/, t('class="sumbux" x="' + (W / 2 + 14) + '" y="' + (H + 11) + '"', s.x) + t('class="sumbuy" x="-7" y="' + H / 2 + '" transform="rotate(-90 -7 ' + H / 2 + ')"', s.y) + '</g></svg>');
}
/** Huruf x dan y beserta mata panah untuk bidang koordinat. (kanan, oy) ujung sumbu x, (ox, atas) ujung sumbu y. */
export const namaXY = (kanan: number, oy: number, ox: number, atas: number): string => {
  const t = (x: number, y: number, h: string) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="16" font-weight="800" font-style="italic" fill="var(--sea)">' + h + '</text>';
  return ujung(kanan, oy, 'kanan') + ujung(ox, atas, 'atas') + t(kanan - 3, oy - 10, 'x') + t(ox + 14, atas + 10, 'y');
};
