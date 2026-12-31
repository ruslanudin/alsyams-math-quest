/* Ilustrasi Alsyams Math Quest: maskot Kapten Syams, daftar tempat di peta, perahu pinisi, dan ikon.
   Semua gambar asli milik aplikasi. Berkas ini sengaja tidak mengimpor mesin soal, supaya halaman awal tetap ringan.
   Arah cahaya selalu dari kanan atas. Tidak memakai id SVG, jadi aman dipasang berkali-kali di satu halaman. */

import { TEMPAT, namaTempat } from './tempat.ts';

export function starPts(cx: number, cy: number, r: number): string {
  const p = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r;
    p.push((cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1));
  }
  return p.join(' ');
}
const f1 = (n: number) => n.toFixed(1);

// =====================================================================
// Maskot Kapten Syams: matahari penjelajah dengan ikat kepala
// =====================================================================
export type Mood = 'senyum' | 'wow' | 'riang';
/** Isi gambar Kapten Syams pada kotak 0–120. `polos` tanpa ikat kepala untuk ukuran sangat kecil. */
export function isiSyamsi(mood: Mood = 'senyum'): string {
  let sinar = '';
  for (let i = 0; i < 14; i++) {
    const a = (i * 2 * Math.PI) / 14 - Math.PI / 2, L = i % 2 ? 50 : 57, w = 0.17;
    const p = (r: number, t: number) => f1(60 + r * Math.cos(t)) + ' ' + f1(60 + r * Math.sin(t));
    sinar += '<path d="M' + p(36, a - w) + ' Q' + p(L - 4, a - 0.1) + ' ' + p(L, a) + ' Q' + p(L - 4, a + 0.1) + ' ' + p(36, a + w) + 'Z" fill="' + (i % 2 ? '#ffb21f' : '#ff8a1f') + '"/>';
  }
  const mata = mood === 'riang'
    ? '<path d="M41 60 q6 -8 12 0 M67 60 q6 -8 12 0" stroke="#4a1f06" stroke-width="4" fill="none" stroke-linecap="round"/>'
    : '<ellipse cx="47" cy="59" rx="5" ry="6.4" fill="#4a1f06"/><ellipse cx="73" cy="59" rx="5" ry="6.4" fill="#4a1f06"/><circle cx="49" cy="56.4" r="1.9" fill="#fff"/><circle cx="75" cy="56.4" r="1.9" fill="#fff"/>';
  const mulut = mood === 'wow'
    ? '<ellipse cx="60" cy="75" rx="6" ry="7.5" fill="#7a2408"/><ellipse cx="60" cy="79" rx="3.6" ry="2.8" fill="#ff7f66"/>'
    : '<path d="M48 70 h24 q-1 13 -12 13 t-12 -13z" fill="#7a2408"/><path d="M51 70 h18 v2.6 q-9 2 -18 0z" fill="#fff"/><path d="M54 80 q6 -5 12 0 q-6 5 -12 0z" fill="#ff7f66"/>';
  return sinar +
    '<circle cx="60" cy="60" r="38" fill="#ffc928"/>' +
    '<path d="M26.500 78 A38 38 0 0 0 98 60 A46 46 0 0 1 26.500 78z" fill="#ffad1c"/>' +
    '<circle cx="36.500" cy="70" r="5.600" fill="#ff8d5c" opacity=".6"/><circle cx="83.500" cy="70" r="5.600" fill="#ff8d5c" opacity=".7"/>' +
    mata + mulut +
    // ikat kepala dengan simpul di samping kiri
    '<path d="M24.500 46 L8 39 L13 50 L6 57 L25 53z" fill="#b92f10"/>' +
    '<path d="M23.600 49 Q60 27 96.400 49 A38 38 0 0 0 89 35.500 Q60 13 31 35.500 A38 38 0 0 0 23.600 49z" fill="#e8481f"/>' +
    '<path d="M25.500 45 Q60 23.500 94.500 45" stroke="#ffd98a" stroke-width="1.800" fill="none"/>' +
    [38, 49, 60, 71, 82].map((x, i) => { const y = [32, 27.4, 26, 27.4, 32][i]; return '<path d="M' + x + ' ' + (y - 3.6) + ' l3.400 3.600 l-3.400 3.600 l-3.400 -3.600z" fill="#ffd98a"/>'; }).join('') +
    '<circle cx="24.500" cy="48.500" r="4" fill="#e8481f"/>';
}
/** Tanpa ikat kepala terlalu polos, jadi ukuran kecil pun memakai gambar yang sama. */
export const syamsi = (size: number, mood?: string): string =>
  '<svg width="' + size + '" height="' + size + '" viewBox="0 0 120 120" aria-hidden="true">' + isiSyamsi(mood as Mood) + '</svg>';

// =====================================================================
// Ikon garis
// =====================================================================
export const ICON: Record<string, string> = {
  map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z M9 4v14 M15 6v14" />',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  speak: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  flame: '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 3 3 5 1-2 1-6 1-9z"/>',
  shield: '<path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.500c.8.700 1 1.500 1 2.500h6c0-1 .2-1.800 1-2.500A6 6 0 0 0 12 3z"/>',
  gift: '<rect x="4" y="9" width="16" height="11" rx="1"/><path d="M4 13h16M12 9v11M12 9c-2-5-6-4-5-1 1 2 5 1 5 1zm0 0c2-5 6-4 5-1-1 2-5 1-5 1z"/>',
  game: '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 10v5M4.5 12.5h5"/><circle cx="16" cy="11" r="1"/><circle cx="18" cy="14" r="1"/>',
  shop: '<path d="M3 9l2-5h14l2 5M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM5 13v7h14v-7"/>',
  brush: '<path d="M14 4l6 6-8 8-6-6zM6 12c-3 1-3 5-4 8 3-1 7-1 8-4"/>',
  leaf: '<path d="M5 19C5 9 11 4 20 4c0 9-5 15-15 15zM5 19l8-8"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V5a1 1 0 0 1 1-1h11"/>',
};
export const icon = (k: string, size?: number, stroke?: string): string => '<svg width="' + (size || 22) + '" height="' + (size || 22) + '" viewBox="0 0 24 24" fill="none" stroke="' + (stroke || 'currentColor') + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[k] + '</svg>';

// =====================================================================
// Sembilan pulau
// =====================================================================
export interface InfoPulau { n: string; k: string; jenjang: 'SD' | 'SMP' | 'SMA'; isi: string }
/** Pulau 1 sampai JUMLAH_JADI sudah bisa dimainkan. Pulau setelahnya masih dibangun. */
export const JUMLAH_JADI = 6;
/** Banyak level di pulau yang sudah jadi (dijaga oleh tests/seni.test.ts supaya sama dengan mesin soal). */
export const JUMLAH_LEVEL = 239;
export const PULAU: InfoPulau[] = [
  { n: namaTempat(1), k: 'Kelas 1–2', jenjang: 'SD', isi: 'Bilangan sampai 100, tambah, kurang, dan pola' },
  { n: namaTempat(2), k: 'Kelas 3–4', jenjang: 'SD', isi: 'Perkalian, pembagian, pecahan awal, dan luas' },
  { n: namaTempat(3), k: 'Kelas 5–6', jenjang: 'SD', isi: 'Pecahan, desimal, rasio, dan bangun gabungan' },
  { n: namaTempat(4), k: 'Kelas 7', jenjang: 'SMP', isi: 'Bilangan negatif, aljabar, skala, dan koordinat' },
  { n: namaTempat(5), k: 'Kelas 8', jenjang: 'SMP', isi: 'Fungsi, grafik garis lurus, persen, dan peluang' },
  { n: namaTempat(6), k: 'Kelas 9', jenjang: 'SMP', isi: 'Teorema Pythagoras, bentuk akar, bola, dan dua variabel' },
  { n: namaTempat(7), k: 'Kelas 10', jenjang: 'SMA', isi: 'Eksponen, barisan, dan trigonometri' },
  { n: namaTempat(8), k: 'Kelas 11–12', jenjang: 'SMA', isi: 'Pemodelan, statistika, dan peluang' },
  { n: namaTempat(9), k: 'Kelas 11–12 pilihan', jenjang: 'SMA', isi: 'Limit, turunan, dan integral' },
];

function daratan(rumput = '#58bd68', o: { cx?: number; rx?: number; y?: number } = {}): string {
  const cx = o.cx ?? 120, rx = o.rx ?? 98, y = o.y ?? 140, k = rx / 98;
  const X = (d: number) => f1(cx + d * k), Y = (d: number) => f1(y + d * Math.max(0.6, k));
  return '<ellipse cx="' + cx + '" cy="' + Y(17) + '" rx="' + f1(rx + 14 * k) + '" ry="' + f1(19 * k) + '" fill="#043f55" opacity=".2"/>' +
    '<path d="M' + X(-108) + ' ' + Y(7) + ' q' + f1(10 * k) + ' ' + f1(24 * k) + ' ' + f1(108 * k) + ' ' + f1(24 * k) + ' t' + f1(108 * k) + ' ' + f1(-24 * k) + ' q-6 ' + f1(-12 * k) + ' -' + f1(108 * k) + ' ' + f1(-12 * k) + ' t-' + f1(108 * k) + ' ' + f1(12 * k) + 'z" fill="#fff" opacity=".6"/>' +
    '<path d="M' + X(-98) + ' ' + Y(0) + ' q' + f1(8 * k) + ' ' + f1(23 * k) + ' ' + f1(98 * k) + ' ' + f1(23 * k) + ' t' + f1(98 * k) + ' ' + f1(-23 * k) + 'z" fill="#d6924a"/>' +
    '<path d="M' + X(20) + ' ' + Y(22.5) + ' q' + f1(70 * k) + ' ' + f1(-3 * k) + ' ' + f1(78 * k) + ' ' + f1(-22.5 * k) + ' h' + f1(-60 * k) + 'z" fill="#eab068"/>' +
    '<ellipse cx="' + cx + '" cy="' + y + '" rx="' + rx + '" ry="' + f1(17 * k) + '" fill="#ffe0a0"/>' +
    '<path d="M' + X(-84) + ' ' + Y(-1) + ' q' + f1(12 * k) + ' ' + f1(-18 * k) + ' ' + f1(84 * k) + ' ' + f1(-18 * k) + ' t' + f1(82 * k) + ' ' + f1(17 * k) + ' q' + f1(-20 * k) + ' ' + f1(12 * k) + ' ' + f1(-82 * k) + ' ' + f1(12 * k) + ' t' + f1(-84 * k) + ' ' + f1(-11 * k) + 'z" fill="' + rumput + '"/>';
}
export function palem(x: number, y: number, s = 1, balik = false): string {
  const daun = [[-8, '#2c9a55'], [-52, '#37ad62'], [-100, '#2c9a55'], [-148, '#37ad62'], [-190, '#23834a']] as [number, string][];
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + (balik ? -s : s) + ' ' + s + ')">' +
    '<path d="M-3.500 0 Q0 -26 9 -48 L13.500 -46.500 Q6 -24 4.500 0z" fill="#8a5528"/><path d="M1.500 0 Q4 -26 11.500 -47 L13.500 -46.500 Q6 -24 4.500 0z" fill="#b47940"/>' +
    '<g transform="translate(11 -48)">' + daun.map(([a, c]) => '<path transform="rotate(' + a + ')" d="M0 0 Q14 -11 32 1 Q28 1 26 4 Q24 1 20 4 Q17 0 13 3 Q9 0 0 0z" fill="' + c + '"/>').join('') +
    '<circle cx="-3" cy="3" r="3.200" fill="#7a4720"/><circle cx="3" cy="4" r="3.200" fill="#94592a"/></g></g>';
}
export const pohon = (x: number, y: number, s = 1, c = '#2f9e57', t = '#53bf70') => '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><rect x="-2" y="-9" width="4" height="10" fill="#8a5528"/><circle cy="-18" r="12" fill="' + c + '"/><path d="M2 -30 A12 12 0 0 1 10 -11 A15 15 0 0 0 2 -30z" fill="' + t + '"/></g>';
export const bendera = (x: number, y: number, h: number, c: string) => '<path d="M' + x + ' ' + y + ' v-' + h + '" stroke="#6b4423" stroke-width="2.400" stroke-linecap="round"/><path d="M' + (x + 1) + ' ' + (y - h) + ' q8 -4 17 0 q-3 5 0 10 q-9 -4 -17 0z" fill="' + c + '"/>';
export const awan = (x: number, y: number, s = 1, o = 1) => '<path transform="translate(' + x + ' ' + y + ') scale(' + s + ')" d="M-30 8 a9 9 0 0 1 3 -17 a14 14 0 0 1 26 -5 a11 11 0 0 1 19 5 a9 9 0 0 1 9 17z" fill="#fff" opacity="' + o + '"/>';


// =====================================================================
// Perahu pinisi dengan dua penjelajah cilik
// =====================================================================
export function pinisi(): string {
  const anak = (x: number, y: number, kulit: string, baju: string, kepala: string) => '<g transform="translate(' + x + ' ' + y + ') scale(1.55)"><path d="M-9 26 q0 -17 9 -17 t9 17z" fill="' + baju + '"/>' + kepala + '<circle r="6.800" cy="1" fill="' + kulit + '"/><circle cx="1.500" cy="0" r="1.100" fill="#3b2008"/><circle cx="5" cy="0" r="1.100" fill="#3b2008"/><path d="M1 4 q2.500 2.500 4.500 0" stroke="#7a2408" stroke-width="1.200" fill="none" stroke-linecap="round"/></g>';
  return '<svg viewBox="0 0 420 380" aria-hidden="true">' +
    // tali dan tiang
    '<path d="M150 292 V50 M268 292 V74" stroke="#6d3b18" stroke-width="7" stroke-linecap="round"/><path d="M152 292 V50 M270 292 V74" stroke="#a5672f" stroke-width="2.500"/>' +
    '<path d="M150 54 L36 292 M268 78 L408 262 M150 54 L268 78" stroke="#6d3b18" stroke-width="1.800" fill="none"/>' +
    // layar utama
    '<path d="M156 70 Q242 104 252 242 Q206 258 156 250z" fill="#fff6df"/><path d="M156 70 Q242 104 252 242 Q236 248 218 251 Q214 134 156 70z" fill="#ffe3b0"/><path d="M156 130 Q210 142 232 154 M156 190 Q214 200 247 204" stroke="#e9c78c" stroke-width="2" fill="none"/>' +
    '<path d="M144 78 Q82 150 62 246 Q104 260 144 250z" fill="#fff6df"/><path d="M144 78 Q82 150 62 246 Q74 251 88 253 Q100 150 144 78z" fill="#f3dcae"/>' +
    // layar merah
    '<path d="M274 94 Q342 134 350 240 Q312 254 274 246z" fill="#e8481f"/><path d="M274 94 Q342 134 350 240 Q338 245 324 247 Q322 148 274 94z" fill="#ff6a3c"/><path d="M302 168 l12 5 l-12 26 l-12 -26z" fill="#ffd98a"/>' +
    '<path d="M356 250 L402 262 L290 96 Q344 176 356 250z" fill="#ffbe1f"/><path d="M356 250 L402 262 L352 188 Q356 220 356 250z" fill="#ffd257"/>' +
    '<path d="M150 50 q16 -10 32 -2 q-6 7 0 14 q-16 -7 -32 2z" fill="#e8481f"/>' +
    // awak
    anak(190, 258, '#e0a878', '#7b52c9', '<path d="M-9 4 a9.500 9.500 0 0 1 19 -2 q0 4 -2 7 q-4 7 -14 6 q-4 -5 -3 -11z" fill="#ffbe1f"/>') +
    anak(232, 258, '#c98d5c', '#ffffff', '<path d="M-7.800 0 a8 8 0 0 1 15.800 -1 l5 1 q-2 2.500 -8 1.500z" fill="#e8481f"/>') +
    '<path d="M243 258 l34 -11 l2.500 8 l-34 11z" fill="#7a4720"/><path d="M274 247 l13 -4.500 l3.500 11.500 l-13 4z" fill="#ffbe1f"/>' +
    // lambung
    '<path d="M26 284 Q60 300 210 296 Q330 294 412 256 Q392 330 330 350 H98 Q48 340 26 284z" fill="#8a4a20"/><path d="M412 256 Q392 330 330 350 H236 Q330 330 372 274z" fill="#b2662f"/>' +
    '<path d="M26 284 Q60 300 210 296 Q330 294 412 256 L407 270 Q330 308 210 310 Q70 312 33 299z" fill="#fff6df"/><path d="M40 312 Q120 326 226 323 Q330 318 394 292" stroke="#e8481f" stroke-width="5" fill="none"/>' +
    [110, 160, 210, 260, 310].map((x, i) => '<circle cx="' + x + '" cy="' + [337, 339, 338, 335, 329][i] + '" r="5" fill="#ffd98a"/><circle cx="' + x + '" cy="' + [337, 339, 338, 335, 329][i] + '" r="2.600" fill="#0b4a63"/>').join('') + '</svg>';
}

// =====================================================================
// Poster misi, gelembung, dan hiasan kecil
// =====================================================================
const MISI: string[] = [
  // Warung Mini: struk, koin, dan etalase
  '<path d="M20 60 h160 v90 h-160z" fill="#fff6df"/><path d="M20 96 h160 v8 h-160z" fill="#b86a30"/><path d="M28 104 h144 v46 h-144z" fill="#d98a4a"/>' +
  [0, 1, 2, 3, 4, 5, 6, 7].map((i) => '<path d="M' + (12 + i * 22) + ' 28 h22 v26 a11 11 0 0 1 -22 0z" fill="' + (i % 2 ? '#fff' : '#d9401b') + '"/>').join('') +
  '<rect x="8" y="20" width="184" height="10" rx="4" fill="#8a4a20"/><path d="M62 72 h30 v24 h-30z" fill="#bfe9ee"/><circle cx="70" cy="90" r="5" fill="#ff7aa2"/><circle cx="80" cy="90" r="5" fill="#2f9e57"/><circle cx="75" cy="82" r="5" fill="#ffbe1f"/><rect x="60" y="68" width="34" height="6" rx="2" fill="#1c8ba6"/>' +
  '<path d="M112 62 h42 v62 l-7 -5 l-7 5 l-7 -5 l-7 5 l-7 -5 l-7 5z" fill="#fff" stroke="#e5d3ad" stroke-width="1.5"/><path d="M119 73 h28 M119 82 h16 M141 82 h6 M119 91 h18 M141 91 h6 M119 104 h12" stroke="#7d8f95" stroke-width="2.6" stroke-linecap="round"/><path d="M139 104 h8" stroke="#d9401b" stroke-width="3.6" stroke-linecap="round"/>' +
  [[44, 116], [58, 122], [74, 116]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="10" fill="#f0a000"/><circle cx="' + x + '" cy="' + (y - 2) + '" r="10" fill="#ffc928"/><polygon points="' + starPts(x, y - 2, 5.5) + '" fill="#fff3c4"/>').join(''),
  // Pesta Kelas: diagram batang dan balon
  '<path d="M24 130 h152" stroke="#fff" stroke-width="4" stroke-linecap="round"/>' +
  [[34, 44, '#ffc928'], [70, 76, '#fff'], [106, 32, '#ffc928'], [142, 58, '#fff']].map(([x, h, c]) => '<rect x="' + x + '" y="' + (128 - Number(h)) + '" width="26" height="' + h + '" rx="4" fill="' + c + '"/>').join('') +
  '<path d="M47 82 q-6 -18 2 -30 M155 68 q6 -12 0 -22 M119 94 q8 -26 -2 -42" stroke="#fff" stroke-width="1.6" fill="none"/>' +
  [[49, 34, '#d9401b'], [153, 28, '#1c8ba6'], [115, 32, '#2f9e57']].map(([x, y, c]) => '<path d="M' + (Number(x) - 4) + ' ' + (Number(y) + 22) + ' h8 l-4 -6z" fill="' + c + '"/><ellipse cx="' + x + '" cy="' + y + '" rx="15" ry="18" fill="' + c + '"/><path d="M' + (Number(x) + 5) + ' ' + (Number(y) - 11) + ' q6 5 5 12" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".7"/>').join(''),
  // Taman Sekolah: denah berpetak berbentuk L
  Array.from({ length: 24 }, (_, k) => { const c = k % 6, r = Math.floor(k / 6); if (r < 2 && c > 3) return ''; const bunga = r === 1 || (r === 2 && c < 2); return '<rect x="' + (28 + c * 24) + '" y="' + (26 + r * 24) + '" width="23" height="23" rx="3" fill="' + (bunga ? '#bfe8a8' : '#8fd48a') + '"/>' + (bunga ? [0, 72, 144, 216, 288].map((a) => '<circle cx="' + f1(39.5 + c * 24 + 4.6 * Math.cos((a * Math.PI) / 180)) + '" cy="' + f1(37.5 + r * 24 + 4.6 * Math.sin((a * Math.PI) / 180)) + '" r="3.6" fill="' + (c % 2 ? '#ff7aa2' : '#fff') + '"/>').join('') + '<circle cx="' + (39.5 + c * 24) + '" cy="' + (37.5 + r * 24) + '" r="3" fill="#ffbe1f"/>' : ''); }).join('') +
  '<path d="M28 136 h143 M28 131 v10 M171 131 v10 M14 26 v95 M9 26 h10 M9 121 h10" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M146 14 l30 30 l-7 7 l-30 -30z" fill="#ffc928"/><path d="M139 21 l-5 -12 l12 5z" fill="#fff0c4"/><path d="M176 44 l6 6 a5 5 0 0 1 -7 7 l-6 -6z" fill="#d9401b"/>',
  // Peta Harta Karun: gulungan peta dengan sumbu koordinat
  '<path d="M18 30 q14 -10 28 0 v96 q-14 -10 -28 0z" fill="#d9a55c"/><path d="M182 30 q-14 -10 -28 0 v96 q14 -10 28 0z" fill="#d9a55c"/><path d="M34 26 q66 14 132 0 v98 q-66 14 -132 0z" fill="#ffe9bd"/>' +
  '<path d="M100 36 v92 M44 82 h112" stroke="#8a5528" stroke-width="2.4"/><path d="M62 78 v8 M81 78 v8 M119 78 v8 M138 78 v8 M96 48 h8 M96 65 h8 M96 99 h8 M96 116 h8" stroke="#8a5528" stroke-width="2"/>' +
  '<path d="M62 112 L62 99 L119 99 L119 54 L134 54" stroke="#d9401b" stroke-width="3.4" stroke-dasharray="1 7" stroke-linecap="round" fill="none"/><path d="M130 46 l14 14 M144 46 l-14 14" stroke="#d9401b" stroke-width="5.5" stroke-linecap="round"/><circle cx="62" cy="114" r="5" fill="#1c8ba6"/>' +
  '<path d="M52 60 q8 -12 16 0 q8 -8 12 2 q-16 6 -28 -2z" fill="#7cc487"/>',
  // Paket Data Termurah: ponsel dengan dua garis yang berpotongan
  '<rect x="54" y="8" width="92" height="148" rx="14" fill="#07303f"/><rect x="60" y="16" width="80" height="140" rx="8" fill="#eafafa"/><rect x="88" y="11" width="24" height="3" rx="1.5" fill="#5b7f8b"/>' +
  '<path d="M72 40 v72 h58" stroke="#07303f" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M74 104 L128 46" stroke="#d9401b" stroke-width="4.500" stroke-linecap="round"/><path d="M74 82 L128 64" stroke="#1c8ba6" stroke-width="4.500" stroke-linecap="round"/><circle cx="102" cy="73" r="6.500" fill="#ffc928" stroke="#07303f" stroke-width="2.400"/>' +
  '<path d="M72 126 h34 M72 136 h22" stroke="#9fc3ca" stroke-width="4" stroke-linecap="round"/><path d="M22 60 a28 28 0 0 1 22 -20 M28 74 a16 16 0 0 1 16 -16" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="42" cy="76" r="4.500" fill="#fff"/><path d="M160 104 h24 M160 118 h18" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
  // Tangga Pemadam: truk dengan tangga menuju jendela, dan segitiga siku-siku
  '<path d="M128 10 h54 v132 h-54z" fill="#ffd9a0"/><path d="M123 6 h64 v9 h-64z" fill="#b86a30"/>' + [26, 58, 90].map((y) => '<rect x="136" y="' + y + '" width="15" height="19" rx="2" fill="#07303f"/><rect x="160" y="' + y + '" width="15" height="19" rx="2" fill="#07303f"/>').join('') +
  '<path d="M143 47 q-11 -8 -3 -20 q2 6 6 -1 q3 -5 1 -10 q12 9 8 21 q-3 9 -12 10z" fill="#ff6b3d"/><path d="M144 46 q-6 -5 -1 -12 q3 5 6 0 q4 9 -5 12z" fill="#ffd257"/>' +
  '<path d="M52 112 L126 52" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/><path d="M58 120 L132 60" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/>' + [0, 1, 2, 3, 4, 5, 6].map((i) => '<path d="M' + f1(58 + i * 10.6) + ' ' + f1(107 - i * 8.6) + ' l6 8" stroke="#fff" stroke-width="2.600"/>').join('') +
  '<path d="M60 124 h67" stroke="#ffd257" stroke-width="2.600" stroke-dasharray="5 5"/><path d="M118 124 v-9 h9" stroke="#ffd257" stroke-width="2.400" fill="none"/>' +
  '<rect x="14" y="104" width="76" height="30" rx="5" fill="#d9401b"/><path d="M14 134 v-22 q0 -14 14 -14 h12 v36z" fill="#ff8a5c"/><path d="M19 117 v-4 q0 -9 9 -9 h6 v13z" fill="#bfe9ee"/><path d="M42 119 h46" stroke="#fff" stroke-width="4"/>' +
  [30, 74].map((x) => '<circle cx="' + x + '" cy="135" r="9" fill="#07303f"/><circle cx="' + x + '" cy="135" r="3.600" fill="#fff"/>').join('') + '<path d="M6 145 h188" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>',
];
export const posterMisi = (i: number): string => '<svg viewBox="0 0 200 150" aria-hidden="true">' + MISI[i] + '</svg>';

/** Hiasan kecil di tepi jalur level. */
export const hiasan = (k: number): string => '<svg viewBox="-40 -76 80 84" width="80" height="84" aria-hidden="true"><ellipse cx="2" cy="1" rx="26" ry="5" fill="#07303f" opacity=".1"/>' +
  [palem(-4, 0, 1.15), pohon(-12, 0, 1.2) + pohon(12, 2, 0.95), '<path d="M-24 0 q2 -20 18 -20 q10 0 14 10 q12 0 14 10z" fill="#8fa9b0"/><path d="M-6 -20 q10 0 14 10 q12 0 14 10 h-16 q2 -12 -12 -20z" fill="#b4c8cd"/>', palem(6, 0, 1, true) + pohon(-16, 1, 0.7)][k % 4] + '</svg>';

/** Tepi ombak selebar layar. Warnanya mengikuti `color`. */
export const ombak = (): string => '<svg viewBox="0 0 2880 60" preserveAspectRatio="none" aria-hidden="true"><path fill="currentColor" d="M0 34' + Array.from({ length: 16 }, () => ' q45 -26 90 0 t90 0').join('') + ' V60 H0z"/></svg>';
export { awan as awanSvg };
