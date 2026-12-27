/* Gambar untuk level lanjutan Kepulauan Kali-Bagi (pulau2b.ts). SVG teks, tanpa DOM. */
import type { VisualP2b } from './pulau2b.ts';
import { LIPAT } from './pulau2b.ts';

const buka = (w: number, h: number, label: string) => '<svg viewBox="0 0 ' + f1(w) + ' ' + f1(h) + '" width="' + f1(w) + '" role="img" aria-label="' + label + '">';
const f1 = (x: number) => String(Math.round(x * 10) / 10);
const teks = (x: number, y: number, t: string | number, size = 13, fill = 'var(--ink)', anchor = 'middle') => '<text x="' + f1(x) + '" y="' + f1(y) + '" text-anchor="' + anchor + '" font-size="' + size + '" font-weight="800" fill="' + fill + '">' + t + '</text>';
const garis = (x1: number, y1: number, x2: number, y2: number, c: string, w: number, putus = '') => '<line x1="' + f1(x1) + '" y1="' + f1(y1) + '" x2="' + f1(x2) + '" y2="' + f1(y2) + '" stroke="' + c + '" stroke-width="' + w + '"' + (putus ? ' stroke-dasharray="' + putus + '"' : '') + ' stroke-linecap="round"/>';
const titik = (x: number, y: number, r: number, c: string) => '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + r + '" fill="' + c + '"/>';
const JINGGA = '#ff9a1a', BIRU = '#1ca3cc', rb = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

function bagiSisa(n: number, k: number): string {
  const q = Math.floor(n / k), s = n - q * k, per = Math.min(4, k), kol = Math.min(4, q), w = Math.max(64, kol * 15 + 16), h = Math.ceil(q / 4) * 15 + 18, br = Math.ceil(k / per);
  let o = buka(per * (w + 8) + 4, br * (h + 8) + 40, n + ' benda dibagi ke ' + k + ' kotak, ada sisa di luar');
  for (let j = 0; j < k; j++) {
    const x = 6 + (j % per) * (w + 8), y = 4 + Math.floor(j / per) * (h + 8);
    o += '<rect x="' + f1(x) + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10" fill="var(--card)" stroke="var(--sea)" stroke-width="2"/>';
    for (let i = 0; i < q; i++) o += titik(x + w / 2 - (Math.min(4, q) - 1) * 7.5 + (i % 4) * 15, y + 16 + Math.floor(i / 4) * 15, 5.5, JINGGA);
  }
  const y = br * (h + 8) + 20;
  for (let i = 0; i < s; i++) o += titik(16 + i * 17, y, 6.5, 'var(--coral)');
  return o + '</svg>';
}
function larikSisa(n: number, k: number): string {
  const br = Math.ceil(n / k), sp = 22;
  let o = buka(k * sp + 12, br * sp + 10, n + ' benda dalam baris berisi ' + k);
  for (let j = 0; j < br; j++) {
    const penuh = (j + 1) * k <= n;
    o += '<rect x="3" y="' + (4 + j * sp) + '" width="' + (k * sp + 6) + '" height="' + (sp - 3) + '" rx="9" fill="var(--card)" stroke="' + (penuh ? 'var(--sea)' : 'var(--coral)') + '" stroke-width="1.8"' + (penuh ? '' : ' stroke-dasharray="4 4"') + '/>';
    for (let i = 0; i < k && j * k + i < n; i++) o += titik(6 + i * sp + sp / 2, 4 + j * sp + (sp - 3) / 2, 6, penuh ? JINGGA : 'var(--coral)');
  }
  return o + '</svg>';
}
function lompatBalik(a: number, p: number, plus: boolean): string {
  // Tidak berskala: lompatan 100 dan langkah baliknya dilebarkan supaya terbaca.
  const x0 = plus ? 40 : 280, x1 = plus ? 280 : 40, y = 78, b = plus ? a + 100 : a - 100, d = 100 - p, xb = plus ? x1 - 62 : x1 + 62;
  const busur = (u: number, v: number, t: number, c: string) => '<path d="M' + u + ' ' + (y - 7) + ' Q' + (u + v) / 2 + ' ' + (y - t) + ' ' + v + ' ' + (y - 7) + '" fill="none" stroke="' + c + '" stroke-width="3"/>' + titik(v, y - 7, 4.5, c);
  return buka(320, 116, 'garis bilangan dari ' + a + (plus ? ' maju' : ' mundur') + ' 100, lalu balik ' + d) + garis(14, y, 306, y, 'var(--ink)', 3) + busur(x0, x1, 78, 'var(--sea)') + teks(160, 24, (plus ? '+ ' : '− ') + 100, 15, 'var(--sea)')
    + busur(x1, xb, 34, 'var(--coral)') + teks((x1 + xb) / 2, y + 16, (plus ? '− ' : '+ ') + d, 13, 'var(--coral)') + garis(x0, y - 7, x0, y + 7, 'var(--ink)', 2.5) + garis(x1, y - 7, x1, y + 7, 'var(--ink)', 2.5) + garis(xb, y - 7, xb, y + 7, 'var(--coral)', 2.5)
    + teks(x0, y + 28, a, 15) + teks(x1, y + 28, b, 15) + teks(xb, y + 28, '?', 17, 'var(--coral)') + '</svg>';
}
function bagianDari(n: number, d: number, ambil: number): string {
  const per = n / d, kol = Math.min(3, per), w = Math.max(kol * 17 + 12, 34), h = Math.ceil(per / 3) * 17 + 13, br = d > 5 ? Math.ceil(d / 2) : d, rows = Math.ceil(d / br);
  let o = buka(br * (w + 7) + 5, rows * (h + 7) + 5, n + ' benda dibagi ' + d + ' bagian sama banyak, ' + ambil + ' bagian diwarnai');
  for (let j = 0; j < d; j++) {
    const x = 5 + (j % br) * (w + 7), y = 5 + Math.floor(j / br) * (h + 7), on = j < ambil;
    o += '<rect x="' + f1(x) + '" y="' + f1(y) + '" width="' + w + '" height="' + h + '" rx="9" fill="' + (on ? '#ffe9bd' : 'var(--card)') + '" stroke="' + (on ? 'var(--coral)' : 'var(--line)') + '" stroke-width="2.5"/>';
    for (let i = 0; i < per; i++) o += titik(x + w / 2 - (Math.min(3, per) - 1) * 8.5 + (i % 3) * 17, y + 15 + Math.floor(i / 3) * 17, 6.5, on ? JINGGA : BIRU);
  }
  return o + '</svg>';
}
function bagiRoti(p: number, a: number): string {
  const R = 30, per = Math.min(4, p), br = Math.ceil(p / 4);
  let o = buka(per * 72 + 4, br * 70 + 4, p + ' buah masing-masing dipotong ' + a + ', satu potong dari setiap buah diwarnai');
  for (let j = 0; j < p; j++) {
    const cx = 38 + (j % 4) * 72, cy = 36 + Math.floor(j / 4) * 70;
    for (let i = 0; i < a; i++) {
      const A = (2 * Math.PI * i) / a, Z = (2 * Math.PI * (i + 1)) / a;
      o += '<path d="M' + cx + ' ' + cy + ' L' + f1(cx + R * Math.sin(A)) + ' ' + f1(cy - R * Math.cos(A)) + ' A' + R + ' ' + R + ' 0 0 1 ' + f1(cx + R * Math.sin(Z)) + ' ' + f1(cy - R * Math.cos(Z)) + 'Z" fill="' + (i ? 'var(--card)' : JINGGA) + '" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/>';
    }
  }
  return o + '</svg>';
}
function seratus(isi?: number, kel?: number): string {
  const c = kel ? 25 : 20, W = 10 * c + 6;
  let o = buka(W, W, kel ? 'kotak seratus, kelipatan ' + kel + ' diwarnai' : 'kotak seratus, ' + isi + ' petak terisi');
  for (let i = 0; i < 100; i++) {
    const x = 3 + (i % 10) * c, y = 3 + Math.floor(i / 10) * c, on = kel ? (i + 1) % kel === 0 : i < isi!;
    o += '<rect x="' + x + '" y="' + y + '" width="' + (c - 2) + '" height="' + (c - 2) + '" rx="4" fill="' + (on ? (kel ? '#ffc21a' : BIRU) : 'var(--card)') + '" stroke="var(--line)" stroke-width="1"/>';
    if (kel) o += teks(x + (c - 2) / 2, y + 16, i + 1, 11, on ? '#3b2600' : 'var(--muted)');
  }
  return o + '</svg>';
}
function gelasUkur(ml: number, maks: number, step: number, label: number, bantu?: boolean): string {
  const x = 34, w = 92, y1 = 196, t = 168, Y = (v: number) => y1 - (v / maks) * t;
  let o = buka(200, 214, 'gelas ukur sampai ' + rb(maks) + ' mililiter');
  if (ml) o += '<path d="M' + (x + 3) + ' ' + f1(Y(ml)) + ' H' + (x + w - 3) + ' V' + (y1 - 6) + ' q0 6 -6 6 H' + (x + 9) + ' q-6 0 -6 -6z" fill="#86d8ee"/><path d="M' + (x + 3) + ' ' + f1(Y(ml)) + ' H' + (x + w - 3) + '" stroke="#0b7a96" stroke-width="3"/>';
  o += '<path d="M' + (x - 8) + ' 12 H' + (x + w) + ' V' + (y1 - 6) + ' q0 8 -8 8 H' + (x + 8) + ' q-8 0 -8 -8 V22z" fill="none" stroke="var(--ink)" stroke-width="3.5" stroke-linejoin="round"/>';
  for (let v = step; v <= maks; v += step) {
    const b = v % label === 0 || v === maks;
    o += garis(x + w, Y(v), x + w - (b ? 30 : 17), Y(v), 'var(--ink)', b ? 2.6 : 1.7);
    if (b) o += teks(x + w + 8, Y(v) + 5, rb(v) + (v === maks ? ' ml' : ''), 14, 'var(--ink)', 'start');
  }
  if (bantu) o += garis(8, Y(ml), x + w + 4, Y(ml), 'var(--coral)', 2.5, '6 5');
  return o + '</svg>';
}
function lipat(s: keyof typeof LIPAT, g?: [number, number]): string {
  const p = LIPAT[s] as number[][];
  let o = buka(150, 136, 'bangun datar' + (g ? ' dengan garis lipat' : '')) + '<g transform="translate(75 68)"><polygon points="' + p.map((q) => f1(q[0]) + ',' + f1(q[1])).join(' ') + '" fill="#ffd98a" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/>';
  if (g) {
    const a = (g[0] * Math.PI) / 180, dx = Math.sin(a), dy = -Math.cos(a), nx = -dy * g[1], ny = dx * g[1];
    // Potong di tepi gambar supaya garisnya sedikit melewati bangun.
    const t = Math.min(dx ? 70 / Math.abs(dx) : 999, dy ? 64 / Math.abs(dy) : 999);
    o += garis(nx - dx * t, ny - dy * t, nx + dx * t, ny + dy * t, 'var(--coral)', 3.5, '7 6');
  }
  return o + '</g></svg>';
}
function huruf(h: string, g?: string): string {
  return buka(90, 96, 'huruf ' + h) + '<text x="45" y="72" text-anchor="middle" font-size="72" font-weight="800" font-family="Arial, Helvetica, sans-serif" fill="var(--ink)">' + h + '</text>' + (g === 'tegak' ? garis(45, 6, 45, 90, 'var(--coral)', 3.5, '7 6') : g === 'datar' ? garis(5, 46.5, 85, 46.5, 'var(--coral)', 3.5, '7 6') : '') + '</svg>';
}
export function visualP2b(v: VisualP2b): string {
  switch (v.type) {
    case 'bagiSisa': return bagiSisa(v.n, v.k);
    case 'larikSisa': return larikSisa(v.n, v.k);
    case 'lompatBalik': return lompatBalik(v.a, v.p, v.plus);
    case 'bagianDari': return bagianDari(v.n, v.d, v.ambil);
    case 'bagiRoti': return bagiRoti(v.p, v.a);
    case 'seratus': return seratus(v.isi, v.kelipatan);
    case 'gelasUkur': return gelasUkur(v.ml, v.maks, v.step, v.label, v.bantu);
    case 'lipat': return lipat(v.s, v.garis);
    case 'huruf': return huruf(v.h, v.garis);
  }
  return '';
}
