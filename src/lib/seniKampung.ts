/* Gambar Kampung Nusantara. Semua digambar sendiri untuk aplikasi ini, satu gambar untuk setiap tahap.
   Setiap bagian digambar pada titik tumpunya sendiri (0,0 di tengah bawah), lalu ditaruh di pulau. Tanpa id SVG. */
import { awan, bendera, palem, pohon, starPts } from './seni.ts';
import type { Elemen, Tahap } from './kampung.ts';

const g = (x: number, y: number, isi: string, s = 1) => '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + isi + '</g>';
const kali = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('');
const patok = (x: number) => '<path d="M' + x + ' 2 v-13" stroke="#8a5528" stroke-width="4" stroke-linecap="round"/>';
const lahan = (lebar: number) => '<ellipse rx="' + lebar + '" ry="9" fill="#e3b873"/>' + patok(-lebar + 8) + patok(lebar - 8) + '<path d="M' + (8 - lebar) + ' -9 Q0 -2 ' + (lebar - 8) + ' -9" stroke="#fff6df" stroke-width="2" fill="none" stroke-dasharray="6 5"/>';
const bayang = (rx: number, x = 0) => '<ellipse cx="' + x + '" cy="2" rx="' + rx + '" ry="7" fill="#0b4a3a" opacity=".16"/>';
const tenda = (x: number, y: number, n: number, l: number) => kali(n, (i) => '<path d="M' + (x + i * l) + ' ' + y + ' h' + l + ' v9 a' + l / 2 + ' ' + l / 2 + ' 0 0 1 ' + -l + ' 0z" fill="' + (i % 2 ? '#fff' : '#e8481f') + '"/>');
const buah = (x: number, y: number) => '<path d="M' + (x - 9) + ' ' + y + ' h18 l-3 7 h-12z" fill="#b47940"/><circle cx="' + (x - 5) + '" cy="' + (y - 2) + '" r="4" fill="#ffbe1f"/><circle cx="' + (x + 1) + '" cy="' + (y - 3) + '" r="4" fill="#e8481f"/><circle cx="' + (x + 6) + '" cy="' + (y - 2) + '" r="4" fill="#ff8a3d"/>';
const jendela = (x: number, y: number, w = 13, h = 13) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="2" fill="#2a9db5"/><path d="M' + (x + w / 2) + ' ' + y + ' v' + h + ' M' + x + ' ' + (y + h / 2) + ' h' + w + '" stroke="#fff" stroke-width="1.6"/>';
const lampu = (x1: number, x2: number, y: number) => '<path d="M' + x1 + ' ' + y + ' Q' + (x1 + x2) / 2 + ' ' + (y + 16) + ' ' + x2 + ' ' + y + '" stroke="#6b4423" stroke-width="1.5" fill="none"/>' + [0.2, 0.4, 0.6, 0.8].map((t) => '<circle cx="' + (x1 + (x2 - x1) * t).toFixed(1) + '" cy="' + (y + 32 * t * (1 - t) + 4).toFixed(1) + '" r="4" fill="#ffd257"/>').join('');

function warung(t: number): string {
  if (t === 0) return lahan(46);
  const tikar = '<path d="M-44 4 L-30 -10 H36 L46 4z" fill="#d9a55c"/><path d="M-37 -3 H41 M-22 4 L-14 -10 M0 4 V-10 M22 4 L16 -10" stroke="#b47940" stroke-width="1.500"/>';
  if (t === 1) return bayang(48) + tikar + buah(-16, -8) + buah(14, -7);
  const meja = '<rect x="-38" y="-24" width="76" height="8" rx="2" fill="#d98a4a"/><path d="M-32 -16 v18 M32 -16 v18" stroke="#8a5528" stroke-width="5"/>';
  if (t === 2) return bayang(50) + '<path d="M-40 2 V-62 M40 2 V-62" stroke="#8a5528" stroke-width="5" stroke-linecap="round"/>' + meja + buah(-18, -31) + buah(14, -31) + '<path d="M-48 -62 h96 l-7 -15 h-82z" fill="#d9401b"/>' + tenda(-48, -62, 8, 12);
  const dinding = '<rect x="-46" y="-56" width="92" height="58" fill="#ffd590"/><rect x="14" y="-56" width="32" height="58" fill="#ffe6b5"/><rect x="-38" y="-44" width="48" height="30" fill="#7a3d18"/>' +
    '<path d="M-36 -30 h44" stroke="#b86a30" stroke-width="3"/>' + kali(5, (i) => '<rect x="' + (-34 + i * 8.6) + '" y="-40" width="6" height="9" rx="1.500" fill="' + ['#e8481f', '#ffbe1f', '#2f9e57', '#7b52c9', '#1c8ba6'][i] + '"/>') +
    '<rect x="-42" y="-16" width="56" height="18" rx="2" fill="#b86a30"/><path d="M-42 -7 h56" stroke="#8a4a20" stroke-width="1.500"/><rect x="21" y="-34" width="18" height="36" rx="2" fill="#a8622e"/><circle cx="35" cy="-15" r="1.800" fill="#ffd257"/>';
  const atapRumbia = '<path d="M-56 -54 L-34 -84 H34 L56 -54z" fill="#c79a52"/><path d="M34 -84 L56 -54 H26 L14 -84z" fill="#dfb56c"/><path d="M-46 -62 h92 M-40 -71 h80" stroke="#a87b38" stroke-width="1.500" stroke-dasharray="5 4"/>';
  const atapGenting = '<path d="M-56 -54 L-34 -86 H34 L56 -54z" fill="#a8371a"/><path d="M34 -86 L56 -54 H26 L14 -86z" fill="#d9532c"/><path d="M-49 -64 h98 M-42 -74 h84" stroke="#7d2610" stroke-width="1.600" opacity=".6"/><rect x="-38" y="-91" width="76" height="6" rx="3" fill="#7d2610"/>';
  if (t === 3) return bayang(58) + dinding + tenda(-43, -52, 5, 11) + atapRumbia;
  if (t === 4) return bayang(58) + dinding + tenda(-43, -52, 5, 11) + atapGenting + jendela(22, -51, 16, 12);
  const gerobak = g(-76, 0, '<rect x="-17" y="-26" width="34" height="19" rx="2" fill="#1c8ba6"/><rect x="-13" y="-41" width="26" height="15" fill="#dff4f6"/><circle cx="-5" cy="-31" r="4" fill="#ffbe1f"/><circle cx="5" cy="-31" r="4" fill="#ff8a3d"/>' + tenda(-18, -48, 4, 9) + '<circle cx="-10" cy="-3" r="6" fill="#5a3516"/><circle cx="10" cy="-3" r="6" fill="#5a3516"/><circle cx="-10" cy="-3" r="2" fill="#ffd98a"/><circle cx="10" cy="-3" r="2" fill="#ffd98a"/>');
  if (t === 5) return bayang(62) + bayang(20, -76) + dinding + tenda(-43, -52, 5, 11) + atapGenting + jendela(22, -51, 16, 12) + gerobak + lampu(-86, -46, -66);
  const lantai2 = '<rect x="-34" y="-96" width="68" height="40" fill="#fff0cc"/><rect x="12" y="-96" width="22" height="40" fill="#ffe6b5"/>' + jendela(-25, -88, 14, 16) + jendela(-3, -88, 14, 16) + jendela(17, -88, 12, 16) + '<path d="M-38 -60 h76" stroke="#8a5528" stroke-width="4"/>' +
    '<path d="M-46 -94 L-26 -122 H26 L46 -94z" fill="#a8371a"/><path d="M26 -122 L46 -94 H20 L10 -122z" fill="#d9532c"/><rect x="-30" y="-127" width="60" height="6" rx="3" fill="#7d2610"/>';
  return bayang(66) + bayang(20, -76) + lantai2 + dinding + tenda(-43, -52, 5, 11) + '<path d="M-52 -54 h104 v-6 h-104z" fill="#a8371a"/>' + gerobak + lampu(-86, -46, -66) +
    '<rect x="-34" y="-74" width="68" height="15" rx="4" fill="#07303f"/><text x="0" y="-63" text-anchor="middle" font-size="8" font-weight="800" fill="#ffd257">TOKO KAMPUNG</text>' + bendera(30, -126, 16, '#ffbe1f');
}

function kapal(t: number, warna: string): string {
  const air = '<path d="M-70 9 q12 -7 24 0 t24 0 t24 0 t24 0 t24 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".75"/>';
  if (t === 0) return '<g transform="translate(0 -4)">' + kali(3, (i) => '<rect x="' + (-40 + i * 4) + '" y="' + (-2 - i * 8) + '" width="' + (80 - i * 8) + '" height="8" rx="4" fill="' + ['#8a5528', '#a5672f', '#b47940'][i] + '"/><circle cx="' + (36 - i * 4) + '" cy="' + (2 - i * 8) + '" r="3" fill="#ffd98a"/>') + '</g>' + air;
  const sampan = '<path d="M-52 -14 Q0 4 54 -18 Q44 8 22 10 H-26 Q-44 6 -52 -14z" fill="#8a4a20"/><path d="M54 -18 Q44 8 22 10 H4 Q36 2 54 -18z" fill="#b2662f"/><path d="M-50 -10 Q0 7 51 -13" stroke="#fff6df" stroke-width="3" fill="none"/>';
  if (t === 1) return sampan + '<path d="M-8 -20 L30 14" stroke="#d9a55c" stroke-width="4" stroke-linecap="round"/><ellipse cx="33" cy="17" rx="9" ry="4" transform="rotate(40 33 17)" fill="#d9a55c"/>' + air;
  if (t === 2) return '<path d="M0 -4 V-78" stroke="#6d3b18" stroke-width="5" stroke-linecap="round"/><path d="M4 -74 Q38 -48 38 -20 Q20 -14 4 -16z" fill="' + warna + '"/><path d="M4 -74 Q38 -48 38 -20 Q32 -17 26 -16 Q28 -48 4 -74z" fill="#fff" opacity=".22"/>' + sampan + air;
  const lambung = '<path d="M-86 -26 Q-60 -14 0 -16 Q64 -18 92 -36 Q82 4 52 12 H-52 Q-76 6 -86 -26z" fill="#8a4a20"/><path d="M92 -36 Q82 4 52 12 H16 Q60 0 76 -28z" fill="#b2662f"/><path d="M-86 -26 Q-60 -14 0 -16 Q64 -18 92 -36 L89 -28 Q60 -9 0 -8 Q-60 -6 -83 -18z" fill="#fff6df"/>';
  const garis = '<path d="M-78 -8 Q-30 1 10 0 Q58 -2 84 -16" stroke="' + warna + '" stroke-width="4" fill="none"/>' + [-40, -16, 8, 32].map((x) => '<circle cx="' + x + '" cy="4" r="3" fill="#ffd98a"/>').join('');
  const tiang1 = '<path d="M-22 -14 V-128" stroke="#6d3b18" stroke-width="5.500" stroke-linecap="round"/>', tiang2 = '<path d="M34 -16 V-112" stroke="#6d3b18" stroke-width="5" stroke-linecap="round"/>';
  const utama = '<path d="M-18 -120 Q22 -92 27 -34 Q4 -26 -18 -28z" fill="#fff6df"/><path d="M-18 -120 Q22 -92 27 -34 Q18 -31 9 -30 Q8 -86 -18 -120z" fill="#ffe3b0"/>';
  const belakang = '<path d="M-26 -118 Q-58 -80 -68 -36 Q-46 -28 -26 -32z" fill="#fff6df"/><path d="M-26 -118 Q-58 -80 -68 -36 Q-62 -34 -55 -32 Q-50 -80 -26 -118z" fill="#f3dcae"/>';
  const depan = '<path d="M38 -104 Q70 -84 74 -38 Q56 -30 38 -33z" fill="' + warna + '"/><path d="M38 -104 Q70 -84 74 -38 Q68 -34 61 -33 Q60 -78 38 -104z" fill="#fff" opacity=".22"/><path d="M53 -66 l6 3 l-6 13 l-6 -13z" fill="#ffd98a"/>';
  if (t === 3) return tiang1 + utama + lambung + air;
  if (t === 4) return tiang1 + tiang2 + utama + depan + lambung + air;
  const jib = '<path d="M34 -110 L102 -46" stroke="#6d3b18" stroke-width="1.600"/><path d="M78 -37 L100 -44 L46 -98 Q72 -68 78 -37z" fill="#ffbe1f"/><path d="M92 -36 L112 -46" stroke="#6d3b18" stroke-width="4" stroke-linecap="round"/>';
  const penuh = '<path d="M-22 -126 L34 -110" stroke="#6d3b18" stroke-width="1.600"/>' + tiang1 + tiang2 + belakang + utama + depan + jib + lambung + garis;
  if (t === 5) return penuh + air;
  return penuh + '<path d="M-22 -128 q12 -8 24 -1 q-5 5 0 11 q-12 -6 -24 1z" fill="' + warna + '"/><path d="M34 -112 q9 -6 18 -1 q-4 4 0 9 q-9 -5 -18 0z" fill="#ffbe1f"/>' +
    '<rect x="-74" y="-41" width="40" height="19" rx="3" fill="#b86a30"/><path d="M-79 -40 h50 l-6 -9 h-38z" fill="#a8371a"/>' + [-67, -55, -43].map((x) => '<rect x="' + x + '" y="-36" width="7" height="8" rx="1.500" fill="#ffd257"/>').join('') + lampu(-22, 34, -126) + '<polygon points="' + starPts(82, -14, 6) + '" fill="#ffd257"/>' + air;
}

function rumah(t: number): string {
  if (t === 0) return '<ellipse rx="56" ry="10" fill="#e3b873"/>' + [[-40, -2], [-14, 4], [14, 4], [40, -2]].map(([x, y]) => '<path d="M' + (x - 8) + ' ' + y + ' q8 -13 16 0 q-8 6 -16 0z" fill="#8fa3a8"/>').join('');
  const kaki = [-46, -16, 16, 46].map((x) => '<path d="M' + x + ' 3 V-22" stroke="#6b4423" stroke-width="6"/><ellipse cx="' + x + '" cy="4" rx="6" ry="3" fill="#8fa3a8"/>').join('') + '<rect x="-56" y="-28" width="112" height="8" rx="2" fill="#a5672f"/>';
  if (t === 1) return bayang(58) + kaki + '<path d="M-48 -28 V-70 M48 -28 V-70 M-48 -70 H48 M-48 -70 L0 -98 L48 -70" stroke="#b47940" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>';
  const bambu = '<rect x="-48" y="-70" width="96" height="42" fill="#e8c47c"/><rect x="14" y="-70" width="34" height="42" fill="#f3d798"/><path d="M-48 -60 h96 M-48 -49 h96 M-48 -38 h96" stroke="#c79a52" stroke-width="1.600"/>' + kali(9, (i) => '<path d="M' + (-38 + i * 10) + ' -70 v42" stroke="#c79a52" stroke-width="1.200"/>');
  const rumbia = '<path d="M-62 -66 L-28 -104 H28 L62 -66z" fill="#c79a52"/><path d="M28 -104 L62 -66 H24 L10 -104z" fill="#dfb56c"/><path d="M-52 -77 h104 M-42 -89 h84" stroke="#a87b38" stroke-width="1.600" stroke-dasharray="6 4"/>';
  if (t === 2) return bayang(60) + kaki + bambu + rumbia + '<rect x="-9" y="-58" width="18" height="30" fill="#7a4720"/>';
  const papan = '<rect x="-50" y="-70" width="100" height="42" fill="#b86a30"/><rect x="16" y="-70" width="34" height="42" fill="#d08443"/><path d="M-50 -56 h100 M-50 -42 h100" stroke="#8a4a20" stroke-width="1.400"/>' + jendela(-40, -61, 16, 17) + jendela(24, -61, 16, 17) + '<rect x="-10" y="-62" width="20" height="34" rx="2" fill="#6b3513"/><circle cx="6" cy="-45" r="1.800" fill="#ffd257"/>';
  const tangga = '<path d="M-11 -24 L-17 6 M11 -24 L17 6" stroke="#8a5528" stroke-width="4" stroke-linecap="round"/><path d="M-12 -17 H12 M-14 -8 H14 M-16 1 H16" stroke="#d9a55c" stroke-width="4"/>';
  if (t === 3) return bayang(62) + kaki + papan + tangga + rumbia;
  const gonjong = '<path d="M-78 -112 Q-58 -70 0 -84 Q58 -70 78 -112 Q74 -78 60 -64 H-60 Q-74 -78 -78 -112z" fill="#7a3d18"/><path d="M78 -112 Q74 -78 60 -64 H22 Q56 -76 78 -112z" fill="#a5562a"/><path d="M-44 -126 Q-34 -92 0 -96 Q34 -92 44 -126 Q44 -92 32 -80 H-32 Q-44 -92 -44 -126z" fill="#8f4a20"/><path d="M44 -126 Q44 -92 32 -80 H12 Q36 -92 44 -126z" fill="#bd6a35"/>' +
    [[-78, -112], [78, -112], [-44, -126], [44, -126]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="3" fill="#ffd257"/>').join('');
  if (t === 4) return bayang(66) + kaki + papan + tangga + gonjong;
  const balai = g(88, 4, bayang(26) + '<path d="M-20 0 V-30 M20 0 V-30" stroke="#6b4423" stroke-width="4"/><rect x="-25" y="-12" width="50" height="6" rx="2" fill="#a5672f"/><path d="M-31 -28 L0 -56 L31 -28z" fill="#7a3d18"/><path d="M0 -56 L31 -28 H9z" fill="#a5562a"/><circle cy="-56" r="3" fill="#ffd257"/>');
  if (t === 5) return bayang(66) + kaki + papan + tangga + gonjong + balai;
  const ukir = kali(10, (i) => '<path d="M' + (-50 + i * 10) + ' -30 l5 -6 l5 6z" fill="' + (i % 2 ? '#ffd257' : '#e8481f') + '"/>') + kali(10, (i) => '<path d="M' + (-45 + i * 10) + ' -70 l4 4 l-4 4 l-4 -4z" fill="' + ['#ffd257', '#2fb4cb', '#7cc487'][i % 3] + '"/>');
  return bayang(66) + kaki + papan + ukir + tangga + gonjong + balai + bendera(-64, 4, 44, '#ffbe1f') + bendera(-52, 7, 36, '#e8481f') + lampu(-46, 46, -22);
}

/** Bukit dengan teras sawah. Teras terbawah dibuat lebih dulu. */
function sawah(t: number): string {
  const bukit = '<path d="M-86 4 Q-70 -84 -6 -96 Q58 -88 88 4z" fill="#46ab60"/><path d="M-6 -96 Q58 -88 88 4 H48 Q46 -60 -6 -96z" fill="#5cc077"/>';
  const T: [number, number, number][] = [[-4, 0, 76], [-6, -24, 61], [-8, -48, 45], [-8, -70, 29]];
  const n = Math.min(4, t), kuning = t === 6;
  const teras = T.slice(0, n).map(([y0, y, w], i) => {
    const x = y0;
    return '<path d="M' + (x - w) + ' ' + y + ' Q' + x + ' ' + (y + 15) + ' ' + (x + w) + ' ' + y + ' v-7 Q' + x + ' ' + (y + 7) + ' ' + (x - w) + ' ' + (y - 7) + 'z" fill="#a5743c"/>' +
      '<path d="M' + (x - w) + ' ' + (y - 7) + ' Q' + x + ' ' + (y + 8) + ' ' + (x + w) + ' ' + (y - 7) + ' Q' + x + ' ' + (y - 22) + ' ' + (x - w) + ' ' + (y - 7) + 'z" fill="' + (kuning ? '#f2c230' : i % 2 ? '#8ddc6a' : '#6fcf57') + '"/>' +
      kali(Math.floor(w / 7), (k) => { const dx = -w + 12 + k * ((2 * w - 24) / Math.max(1, Math.floor(w / 7) - 1)), dy = 6 * (1 - (dx / w) ** 2); return '<path d="M' + (x + dx).toFixed(1) + ' ' + (y - 6 + dy).toFixed(1) + ' v-7 m-3 3 l3 4 l3 -4" stroke="' + (kuning ? '#b8860b' : '#2c8f45') + '" stroke-width="1.700" fill="none" stroke-linecap="round"/>'; }) +
      (t >= 4 ? '<path d="M' + (x - w + 8) + ' ' + (y - 3) + ' Q' + x + ' ' + (y + 11) + ' ' + (x + w - 8) + ' ' + (y - 3) + '" stroke="#9fe6f0" stroke-width="2.600" fill="none" stroke-linecap="round"/>' : '');
  }).join('');
  const saung = g(44, -26, '<path d="M-12 0 V-18 M12 0 V-18" stroke="#6b4423" stroke-width="3"/><rect x="-15" y="-7" width="30" height="4" fill="#a5672f"/><path d="M-20 -17 L0 -34 L20 -17z" fill="#c79a52"/><path d="M0 -34 L20 -17 H6z" fill="#dfb56c"/>');
  const orang = g(-46, -24, '<path d="M0 0 V-24 M-11 -16 H11" stroke="#8a5528" stroke-width="3" stroke-linecap="round"/><path d="M-7 -18 h14 l2 12 h-18z" fill="#e8481f"/><circle cy="-24" r="5" fill="#ffd98a"/><path d="M-10 -26 L0 -36 L10 -26z" fill="#c79a52"/>');
  return bayang(88) + bukit + (t === 0 ? pohon(-30, -44, 0.7) + pohon(26, -36, 0.85) + pohon(-2, -76, 0.6) : teras) + (t >= 5 ? saung + orang : '') +
    (kuning ? '<path d="M-60 -92 q5 -5 9 0 q4 -5 9 0 M-38 -106 q4 -4 7 0 q3 -4 7 0" stroke="#07303f" stroke-width="2" fill="none" stroke-linecap="round"/>' : '');
}

function mercusuar(t: number): string {
  const karang = '<path d="M-46 6 Q-44 -18 -22 -20 Q-10 -32 10 -24 Q36 -24 44 6 Q0 16 -46 6z" fill="#7f99a1"/><path d="M10 -24 Q36 -24 44 6 Q34 10 20 11 Q28 -8 10 -24z" fill="#a3b9bf"/><path d="M-54 10 q12 -7 24 0 t24 0 t24 0 t24 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".75"/>';
  if (t === 0) return karang;
  if (t === 1) return karang + '<path d="M-14 -22 L-10 -56 M14 -24 L10 -56 M-13 -38 L12 -46" stroke="#8a5528" stroke-width="4" stroke-linecap="round"/><rect x="-18" y="-62" width="36" height="7" rx="2" fill="#a5672f"/>' + bendera(0, -62, 24, '#ffbe1f');
  const h = [0, 0, 40, 68, 96, 96, 96][t], l = 15, a = 15 - h * 0.055;
  const badan = '<path d="M' + -l + ' -22 L' + -a + ' ' + (-22 - h) + ' H' + a + ' L' + l + ' -22z" fill="#fff"/><path d="M' + a * 0.3 + ' ' + (-22 - h) + ' H' + a + ' L' + l + ' -22 H' + l * 0.3 + 'z" fill="#dfeef0"/>' +
    kali(Math.floor(h / 28), (i) => { const y1 = -30 - i * 28, w1 = l - (-y1 - 22) * 0.055, w2 = w1 - 0.8; return '<path d="M' + -w1 + ' ' + y1 + ' H' + w1 + ' L' + w2 + ' ' + (y1 - 14) + ' H' + -w2 + 'z" fill="#e8481f"/>'; }) + '<rect x="-5" y="-35" width="10" height="14" rx="5" fill="#6b3513"/>';
  const atas = -22 - h;
  if (t < 4) return karang + badan + '<rect x="' + (-a - 4) + '" y="' + (atas - 6) + '" width="' + (2 * a + 8) + '" height="7" rx="2" fill="#a5672f"/><path d="M' + (-a - 2) + ' ' + (atas - 6) + ' v-9 M' + (a + 2) + ' ' + (atas - 6) + ' v-9 M' + (-a - 2) + ' ' + (atas - 14) + ' H' + (a + 2) + '" stroke="#6b4423" stroke-width="2.500" stroke-linecap="round"/>';
  const lampuAtas = '<rect x="-14" y="' + (atas - 5) + '" width="28" height="6" rx="2" fill="#07303f"/><rect x="-9" y="' + (atas - 23) + '" width="18" height="18" fill="#ffe27a"/><path d="M0 ' + (atas - 23) + ' v18" stroke="#07303f" stroke-width="1.600"/><path d="M-13 ' + (atas - 22) + ' h26 L0 ' + (atas - 38) + 'z" fill="#a8371a"/>';
  const sinar = '<path d="M-9 ' + (atas - 18) + ' L-150 ' + (atas - 44) + ' V' + (atas + 6) + ' L-9 ' + (atas - 9) + 'z" fill="#ffe27a" opacity=".38"/>';
  const cuaca = g(30, -14, '<path d="M0 0 V-34" stroke="#4b5f68" stroke-width="3"/><path d="M-13 -34 H13 M0 -34 V-40" stroke="#4b5f68" stroke-width="2.500"/><circle cx="-13" cy="-34" r="4.500" fill="#e8481f"/><circle cx="13" cy="-34" r="4.500" fill="#e8481f"/><path d="M0 -42 l14 4 l-14 4z" fill="#ffbe1f"/>');
  return (t === 6 ? sinar : '') + karang + badan + lampuAtas + (t >= 5 ? cuaca : '') +
    (t === 6 ? g(-32, -12, '<path d="M0 0 L-7 -15 M0 0 L7 -15 M0 0 V-16" stroke="#6b4423" stroke-width="2.500"/><path d="M-12 -14 L10 -30 l5 7 L-8 -8z" fill="#7b52c9"/><path d="M10 -31 l6 9" stroke="#ffd257" stroke-width="3"/>') + '<path d="M' + [[-118, -104], [-96, -118], [-74, -108], [-70, -128], [-52, -138]].map((p) => p.join(' ')).join(' L') + '" stroke="#fff" stroke-width="1.300" fill="none" opacity=".8"/>' + [[-118, -104], [-96, -118], [-74, -108], [-70, -128], [-52, -138]].map(([x, y]) => '<polygon points="' + starPts(x, y, 6) + '" fill="#fff3b8"/>').join('') : '');
}

const GAMBAR: Record<Elemen, (t: number, warna: string) => string> = { bilangan: warung, ukur: kapal, geo: rumah, aljabar: sawah, data: mercusuar };
/** Letak setiap bagian di pemandangan 480 × 560: titik tumpu, skala, dan kotak tekannya dalam persen (kiri, atas, lebar, tinggi). */
export const LETAK_KAMPUNG: Record<Elemen, { x: number; y: number; s: number; kotak: [number, number, number, number] }> = {
  aljabar: { x: 128, y: 262, s: 1, kotak: [7, 26, 40, 22] },
  data: { x: 402, y: 250, s: 1, kotak: [71, 15, 27, 32] },
  geo: { x: 258, y: 330, s: 0.94, kotak: [37, 37, 40, 23] },
  bilangan: { x: 134, y: 414, s: 1, kotak: [7, 51, 36, 25] },
  ukur: { x: 336, y: 506, s: 1.05, kotak: [48, 66, 47, 28] },
};

const warga = (x: number, y: number, baju: string, kulit: string, kepala: string, s = 1) => g(x, y, '<ellipse cy="1" rx="8" ry="3" fill="#0b4a3a" opacity=".18"/><path d="M-7 0 q0 -17 7 -17 t7 17z" fill="' + baju + '"/><circle cy="-21" r="6" fill="' + kulit + '"/>' + kepala + '<circle cx="-2" cy="-20.500" r=".9" fill="#3b2008"/><circle cx="2.500" cy="-20.500" r=".9" fill="#3b2008"/>', s);
const kerudung = (c: string) => '<path d="M-7 -14 a7.500 8 0 1 1 14 0 q-2 -3 -2.500 -7 a5 5 0 0 0 -9 0 q-.5 4 -2.500 7z" fill="' + c + '"/>', peci = '<path d="M-6 -23 q0 -6 6 -6 t6 6z" fill="#07303f"/>', caping = '<path d="M-11 -23 L0 -32 L11 -23z" fill="#dfb56c"/>', rambut = '<path d="M-6 -21 a6 6.500 0 0 1 12 0 q-3 -4 -12 0z" fill="#3b2008"/>';
/** Warga bertambah seiring kampung tumbuh. */
const WARGA = [
  warga(88, 432, '#7b52c9', '#e0a878', kerudung('#ffbe1f')), warga(236, 446, '#1c8ba6', '#c98d5c', peci), warga(206, 344, '#e8481f', '#d99a68', kerudung('#fff')),
  warga(196, 276, '#ffbe1f', '#c98d5c', caping), warga(352, 268, '#2f9e57', '#f0c49a', rambut), warga(216, 402, '#ff8a3d', '#d99a68', rambut, 0.8),
  warga(234, 406, '#2fb4cb', '#e0a878', kerudung('#e8481f'), 0.8), warga(302, 386, '#7cc487', '#c98d5c', caping), warga(170, 446, '#d9401b', '#e0a878', peci, 0.9), warga(330, 350, '#7b52c9', '#d99a68', rambut, 0.85),
];

const HIAS: string[] = [
  // Gerobak kue
  g(58, 372, bayang(16) + '<rect x="-14" y="-22" width="28" height="15" rx="2" fill="#ff8a3d"/><path d="M-17 -34 h34 l-4 -8 h-26z" fill="#7b52c9"/><path d="M-13 -22 v-12 M13 -22 v-12" stroke="#6b4423" stroke-width="2"/><circle cx="-7" cy="-3" r="5" fill="#5a3516"/><circle cx="7" cy="-3" r="5" fill="#5a3516"/>'),
  // Umbul-umbul
  '<path d="M196 392 V330" stroke="#6b4423" stroke-width="3" stroke-linecap="round"/><path d="M197 330 q14 10 5 26 q12 12 -5 28z" fill="#ffbe1f"/><path d="M197 344 q8 5 3 12 q6 6 -3 14z" fill="#e8481f"/>',
  // Taman bunga
  g(318, 392, bayang(24) + '<ellipse rx="24" ry="8" fill="#3f9e55"/>' + [[-15, -3, '#ff7aa2'], [-7, 2, '#ffbe1f'], [0, -4, '#7b52c9'], [8, 2, '#ff7aa2'], [15, -2, '#ffbe1f']].map(([x, y, c]) => '<path d="M' + x + ' ' + y + ' v-7" stroke="#2c8f45" stroke-width="2"/><circle cx="' + x + '" cy="' + (Number(y) - 10) + '" r="4.500" fill="' + c + '"/><circle cx="' + x + '" cy="' + (Number(y) - 10) + '" r="1.700" fill="#fff6df"/>').join('')),
  // Peti harta
  g(256, 440, bayang(16) + '<rect x="-15" y="-13" width="30" height="14" rx="2" fill="#a5562a"/><path d="M-15 -13 a15 10 0 0 1 30 0z" fill="#c9773f"/><path d="M-15 -13 h30" stroke="#ffd257" stroke-width="3"/><rect x="-3" y="-15" width="6" height="8" rx="1" fill="#ffd257"/>'),
  // Menara sinyal
  '<path d="M340 330 L347 262 L354 330 M342 312 h10 M344 294 h7 M345 278 h4" stroke="#4b5f68" stroke-width="2.600" fill="none" stroke-linecap="round"/><path d="M339 258 a10 10 0 0 0 0 -13 M355 258 a10 10 0 0 1 0 -13 M333 263 a18 18 0 0 0 0 -23 M361 263 a18 18 0 0 1 0 -23" stroke="#e8481f" stroke-width="2.400" fill="none" stroke-linecap="round"/><circle cx="347" cy="252" r="3.500" fill="#e8481f"/>',
  // Pos pemadam
  g(186, 470, bayang(24) + '<path d="M-22 -22 h26 v18 h-26z" fill="#d9401b"/><path d="M4 -18 h12 l6 8 v6 h-18z" fill="#e8481f"/><path d="M8 -15 h7 l4 6 h-11z" fill="#bfe9ee"/><path d="M-24 -26 L8 -33" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/><circle cx="-13" cy="-3" r="5" fill="#07303f"/><circle cx="12" cy="-3" r="5" fill="#07303f"/>'),
];

/** Satu bagian saja, untuk kartu dan akhir level. */
const KOTAK: Record<Elemen, string> = { bilangan: '-100 -146 172 162', ukur: '-96 -150 218 176', geo: '-88 -136 208 152', aljabar: '-96 -112 192 126', data: '-82 -172 140 192' };
export const gambarBagian = (id: Elemen, t: number, warna: string): string => '<svg viewBox="' + KOTAK[id] + '" aria-hidden="true">' + GAMBAR[id](t, warna) + '</svg>';

/** Seluruh pemandangan kampung. */
export function pemandangan(t: Tahap, o: { warna: string; hias?: boolean[]; baru?: Elemen[] }): string {
  const jumlah = Object.values(t).reduce((a, b) => a + b, 0);
  const di = (id: Elemen) => { const L = LETAK_KAMPUNG[id]; return '<g class="kbagian' + (o.baru?.includes(id) ? ' tumbuh' : '') + '">' + g(L.x, L.y, GAMBAR[id](t[id], o.warna), L.s) + '</g>'; };
  const lebar = jumlah >= 20 ? 1 : jumlah >= 8 ? 0.97 : 0.94;
  return '<svg viewBox="0 0 480 560" aria-hidden="true" preserveAspectRatio="xMidYMid slice">' +
    '<rect width="480" height="560" fill="#2bb1c6"/><path d="M0 0 h480 v210 h-480z" fill="#9be3ea"/><path d="M0 120 h480 v90 h-480z" fill="#c9f1ee"/><path d="M0 170 h480 v40 h-480z" fill="#fff0c8" opacity=".7"/>' +
    '<circle cx="230" cy="92" r="60" fill="#fff3b8" opacity=".5"/><circle cx="230" cy="92" r="38" fill="#ffd257"/>' +
    '<path d="M150 210 Q206 130 236 126 h26 Q296 132 350 210z" fill="#7fc3c4"/><path d="M262 126 Q296 132 350 210 H296 Q284 156 250 126z" fill="#98d3d1"/>' +
    awan(70, 60, 1.2, 0.95) + awan(330, 44, 0.9, 0.85) + awan(420, 104, 0.7, 0.7) + awan(152, 126, 0.55, 0.7) +
    '<path d="M0 208 h480 v352 h-480z" fill="#1fa3ba"/><path d="M0 208 h480 v26 h-480z" fill="#5cc7d2" opacity=".55"/>' +
    [[24, 260], [430, 330], [18, 500], [440, 420], [260, 540], [60, 536]].map(([x, y]) => '<path d="M' + x + ' ' + y + ' q8 -5 16 0 t16 0" stroke="#fff" stroke-width="2.600" fill="none" stroke-linecap="round" opacity=".5"/>').join('') +
    // daratan
    '<g transform="translate(214 0) scale(' + lebar + ' 1) translate(-214 0)"><path d="M10 330 Q14 236 130 228 Q300 214 392 282 Q424 340 372 408 Q316 462 196 484 Q60 484 26 410 Q8 376 10 330z" fill="#0b6f8c" opacity=".28" transform="translate(0 14)"/>' +
    '<path d="M10 330 Q14 236 130 228 Q300 214 392 282 Q424 340 372 408 Q316 462 196 484 Q60 484 26 410 Q8 376 10 330z" fill="#ffe0a0"/><path d="M28 326 Q34 246 136 240 Q290 228 372 288 Q396 338 350 392 Q300 438 194 458 Q78 458 44 400 Q26 372 28 326z" fill="' + (jumlah >= 15 ? '#5cc068' : jumlah >= 5 ? '#7cc870' : '#a3d07c') + '"/></g>' +
    (jumlah >= 2 ? '<path d="M150 424 Q206 412 240 344 M206 396 Q262 420 300 446 M250 336 Q300 306 340 288 M214 372 Q180 320 172 274" stroke="#f0cf8c" stroke-width="9" fill="none" stroke-linecap="round"/>' : '') +
    // dermaga
    '<path d="M286 442 L330 474" stroke="#8a5528" stroke-width="13"/><path d="M286 440 L330 472" stroke="#c9904f" stroke-width="10" stroke-dasharray="5 2"/>' +
    di('aljabar') + di('data') + (o.hias?.[4] ? HIAS[4] : '') + di('geo') + (jumlah >= 3 ? palem(38, 340, 1.05, true) : '') + (jumlah >= 9 ? palem(372, 372, 0.95) : '') + (jumlah >= 14 ? pohon(222, 268, 0.9) + pohon(200, 262, 0.7) : '') +
    (o.hias?.[0] ? HIAS[0] : '') + (o.hias?.[1] ? HIAS[1] : '') + (o.hias?.[2] ? HIAS[2] : '') + di('bilangan') + (jumlah >= 18 ? palem(48, 452, 0.85, true) : '') +
    WARGA.slice(0, Math.min(WARGA.length, jumlah === 0 ? 0 : 1 + Math.floor(jumlah / 3))).join('') + (o.hias?.[3] ? HIAS[3] : '') + (o.hias?.[5] ? HIAS[5] : '') + di('ukur') + '</svg>';
}
