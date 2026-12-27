/* Gambar untuk level lanjutan Lembah Bilangan Bulat (pulau4b.ts). SVG teks, tanpa DOM. */
import type { VisualP4b } from './pulau4b.ts';

const f1 = (x: number) => String(Math.round(x * 10) / 10);
const buka = (w: number, h: number, label: string) => '<svg viewBox="0 0 ' + f1(w) + ' ' + f1(h) + '" width="' + f1(w) + '" role="img" aria-label="' + label + '">';
const teks = (x: number, y: number, t: string | number, size = 13, fill = 'var(--ink)', anchor = 'middle') => '<text x="' + f1(x) + '" y="' + f1(y) + '" text-anchor="' + anchor + '" font-size="' + size + '" font-weight="800" fill="' + fill + '">' + t + '</text>';
const garis = (x1: number, y1: number, x2: number, y2: number, c: string, w: number, putus = '') => '<line x1="' + f1(x1) + '" y1="' + f1(y1) + '" x2="' + f1(x2) + '" y2="' + f1(y2) + '" stroke="' + c + '" stroke-width="' + w + '"' + (putus ? ' stroke-dasharray="' + putus + '"' : '') + ' stroke-linecap="round"/>';
const kotak = (x: number, y: number, w: number, h: number, fill: string, stroke: string, sw = 1.6, r = 0) => '<rect x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + f1(h) + '" rx="' + r + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + sw + '"/>';
const KUNING = '#ffe9bd', TUA = '#3b2600', BIRU = '#86d8ee', JINGGA = '#ff9a1a', MERAH = 'var(--coral)';

function luasPecahan(a: number, b: number, c: number, d: number): string {
  const W = 190, H = 150, X = 46, Y = 30, cw = W / b, rh = H / d;
  let s = buka(X + W + 10, Y + H + 10, 'persegi dibagi ' + b + ' kolom dan ' + d + ' baris, ' + a + ' kolom dan ' + c + ' baris diarsir');
  for (let i = 0; i < b; i++) for (let j = 0; j < d; j++) s += kotak(X + i * cw, Y + j * rh, cw, rh, i < a && j < c ? JINGGA : i < a ? BIRU : j < c ? KUNING : 'var(--card)', 'var(--ink)', 1.4);
  s += garis(X, Y - 8, X + a * cw, Y - 8, 'var(--sea)', 4) + teks(X + (a * cw) / 2, Y - 14, a + '/' + b, 14, 'var(--sea)') + garis(X - 9, Y, X - 9, Y + c * rh, MERAH, 4) + teks(X - 28, Y + (c * rh) / 2 + 5, c + '/' + d, 14, MERAH);
  return s + '</svg>';
}
function duaPita(a: number, b: number, c: number, d: number): string {
  const fpb = (x: number, y: number): number => (y ? fpb(y, x % y) : x), L = (b * d) / fpb(b, d), W = 250, x0 = 44, w = W / L;
  let s = buka(x0 + W + 8, 116, 'pita ' + a + '/' + b + ' dan pita ' + c + '/' + d + ', satu utuh dibagi ' + L + ' bagian');
  ([[a, b, BIRU, 'var(--sea)'], [c, d, KUNING, MERAH]] as [number, number, string, string][]).forEach(([n, m, isi, tepi], j) => {
    const y = 8 + j * 50, k = (n * L) / m;
    s += teks(x0 - 24, y + 23, n + '/' + m, 14, tepi);
    for (let i = 0; i < L; i++) s += kotak(x0 + i * w, y, w, 34, i < k ? isi : 'var(--card)', 'var(--line)', 1);
    s += kotak(x0, y, W, 34, 'none', 'var(--ink)', 2) + kotak(x0, y, k * w, 34, 'none', tepi, 3);
  });
  return s + teks(x0 + W / 2, 111, 'satu utuh = ' + L + ' bagian kecil', 12, 'var(--muted)') + '</svg>';
}
function langkahHitung(b: string[]): string {
  const n = Math.max(...b.map((x) => x.length)), W = Math.max(200, Math.min(316, n * 10 + 44)), sz = Math.min(18, (W - 36) / (n * 0.56));
  let s = buka(W, b.length * 38 + 4, 'langkah hitung: ' + b.join('; '));
  b.forEach((t, i) => { s += kotak(4, 4 + i * 38, W - 8, 32, i ? 'var(--card)' : KUNING, i ? 'var(--line)' : 'var(--sea)', i ? 1.5 : 2.2, 10) + teks(W / 2, 26 + i * 38, t, Math.round(sz * 10) / 10, i ? 'var(--ink)' : TUA); });
  return s + '</svg>';
}
function petakPecah(kiri: string, atas: string[], isi: string[]): string {
  const w1 = 196, w2 = 84, x = 36, y = 28, kurang = atas[1].startsWith('−');
  return buka(x + w1 + w2 + 8, 106, 'persegi panjang dipecah menjadi ' + isi.join(' dan ')) + kotak(x, y, w1, 70, KUNING, 'var(--sea)', 2.4) + kotak(x + w1, y, w2, 70, kurang ? 'var(--card)' : BIRU, kurang ? MERAH : 'var(--sea)', 2.4)
    + teks(x - 17, y + 40, kiri, 17) + teks(x + w1 / 2, 19, atas[0], 16) + teks(x + w1 + w2 / 2, 19, atas[1], 16, kurang ? MERAH : 'var(--sea)') + teks(x + w1 / 2, y + 41, isi[0], 18, TUA) + teks(x + w1 + w2 / 2, y + 41, isi[1], isi[1].length > 7 ? 13 : 16, kurang ? MERAH : TUA) + '</svg>';
}
function busurPotong(ab: number, ra: number, rb: number, label: string[]): string {
  // C dicari dari jarak ke A dan ke B, jadi gambarnya berskala.
  const cx = (ab * ab + ra * ra - rb * rb) / (2 * ab), cy = Math.sqrt(Math.max(0.01, ra * ra - cx * cx)), kiri = Math.min(0, cx) - 1.2, kanan = Math.max(ab, cx) + 1.2, k = Math.min(24, 230 / (kanan - kiri), 130 / (cy + 1)), X = (x: number) => 12 + (x - kiri) * k, Y0 = 26 + (cy + 0.6) * k, Y = (y: number) => Y0 - y * k, W = (kanan - kiri) * k + 24;
  const busur = (px: number, r: number, c: string) => { const t = Math.atan2(cy, cx - px), p = [t - 0.32, t + 0.32].map((z) => f1(X(px + r * Math.cos(z))) + ' ' + f1(Y(r * Math.sin(z)))); return '<path d="M' + p[1] + ' A' + f1(r * k) + ' ' + f1(r * k) + ' 0 0 1 ' + p[0] + '" fill="none" stroke="' + c + '" stroke-width="3" stroke-dasharray="6 5"/>'; };
  const t = (x: number, y: number, n: string, dy: number) => '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="4.5" fill="var(--ink)"/>' + teks(x, y + dy, n, 15);
  return buka(W, Y0 + 30, 'garis AB dan dua busur jangka yang berpotongan di C') + garis(X(0), Y0, X(cx), Y(cy), 'var(--sea)', 3) + garis(X(ab), Y0, X(cx), Y(cy), 'var(--sea)', 3) + garis(X(0), Y0, X(ab), Y0, 'var(--ink)', 4) + busur(0, ra, MERAH) + busur(ab, rb, JINGGA)
    + t(X(0), Y0, 'A', 21) + t(X(ab), Y0, 'B', 21) + t(X(cx), Y(cy), 'C', -13) + (label[0] ? teks((X(0) + X(cx)) / 2 - 14, (Y0 + Y(cy)) / 2 - 2, label[0], 17, MERAH) : '') + (label[1] ? teks((X(ab) + X(cx)) / 2 + 14, (Y0 + Y(cy)) / 2 - 2, label[1], 17, MERAH) : '') + (label[2] ? teks((X(0) + X(ab)) / 2, Y0 + 21, label[2], 14) : '') + '</svg>';
}
function duaKaki(p: number, sA: number, sB: number, tA: number, tB: number, tutup?: boolean): string {
  const r = (d: number) => (d * Math.PI) / 180, D: [number, number] = [tA * Math.cos(r(sA)), tA * Math.sin(r(sA))], C: [number, number] = [p - tB * Math.cos(r(sB)), tB * Math.sin(r(sB))];
  const lo = Math.min(0, D[0]), hi = Math.max(p, C[0]), t = Math.max(C[1], D[1]), k = Math.min(20, 230 / (hi - lo), 130 / t), X = (x: number) => 48 + (x - lo) * k, Y0 = 18 + t * k, Y = (y: number) => Y0 - y * k;
  const L = (x1: number, y1: number, x2: number, y2: number, c: string, w: number, pt = '') => garis(X(x1), Y(y1), X(x2), Y(y2), c, w, pt);
  return buka((hi - lo) * k + 96, Y0 + 30, 'garis AB ' + p + ' cm dengan garis ' + tA + ' cm dari A dan ' + tB + ' cm dari B') + L(D[0], D[1], C[0], C[1], tutup ? 'var(--ink)' : MERAH, 3, tutup ? '' : '7 6') + L(0, 0, p, 0, 'var(--ink)', 4) + L(0, 0, D[0], D[1], 'var(--sea)', 4) + L(p, 0, C[0], C[1], 'var(--sea)', 4)
    + teks(X(0) - 5, Y0 + 19, 'A', 14) + teks(X(p) + 5, Y0 + 19, 'B', 14) + teks(X(p / 2), Y0 + 20, p + ' cm', 14) + teks(X(D[0] / 2) - 9, Y(D[1] / 2) - 1, tA + ' cm', 13, 'var(--sea)', 'end') + teks(X((p + C[0]) / 2) + 9, Y(C[1] / 2) + 6, tB + ' cm', 13, 'var(--sea)', 'start') + '</svg>';
}
export function visualP4b(v: VisualP4b): string {
  switch (v.type) {
    case 'luasPecahan': return luasPecahan(v.a, v.b, v.c, v.d);
    case 'duaPita': return duaPita(v.a, v.b, v.c, v.d);
    case 'langkahHitung': return langkahHitung(v.baris);
    case 'petakPecah': return petakPecah(v.kiri, v.atas, v.isi);
    case 'busurPotong': return busurPotong(v.ab, v.ra, v.rb, v.label);
    case 'duaKaki': return duaKaki(v.p, v.sA, v.sB, v.tA, v.tB, v.tutup);
  }
  return '';
}
