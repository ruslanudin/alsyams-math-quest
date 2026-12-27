/* Gambar untuk level lanjutan Kota Pythagoras (pulau6b.ts). SVG teks, tanpa DOM. */
import type { BidangBalok, VisualP6b } from './pulau6b.ts';

type T = [number, number];
const f1 = (x: number) => String(Math.round(x * 10) / 10);
const buka = (w: number, h: number, label: string) => '<svg viewBox="0 0 ' + f1(w) + ' ' + f1(h) + '" width="' + f1(w) + '" role="img" aria-label="' + label + '">';
const teks = (x: number, y: number, t: string, size = 13, fill = 'var(--ink)') => '<text x="' + f1(x) + '" y="' + f1(y) + '" text-anchor="middle" font-size="' + size + '" font-weight="800" fill="' + fill + '">' + t + '</text>';
const garis = (a: T, b: T, c: string, w: number, putus = '') => '<line x1="' + f1(a[0]) + '" y1="' + f1(a[1]) + '" x2="' + f1(b[0]) + '" y2="' + f1(b[1]) + '" stroke="' + c + '" stroke-width="' + w + '"' + (putus ? ' stroke-dasharray="' + putus + '"' : '') + ' stroke-linecap="round"/>';
const poli = (p: T[], fill: string, stroke: string, w: number) => '<polygon points="' + p.map((q) => f1(q[0]) + ',' + f1(q[1])).join(' ') + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + w + '" stroke-linejoin="round"/>';
const bulat = (p: T, r: number, fill: string, stroke = 'none', w = 0) => '<circle cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="' + f1(r) + '" fill="' + fill + '"' + (w ? ' stroke="' + stroke + '" stroke-width="' + w + '"' : '') + '/>';
const BIRU = 'rgba(28,163,204,.2)', KUNING = 'rgba(255,194,26,.35)', MERAH = 'var(--coral)', TINTA = 'var(--ink)';
/** Titik pada lingkaran; sudut diukur dari atas, searah jarum jam. */
const putar = (c: T, r: number, d: number): T => [c[0] + r * Math.sin((d * Math.PI) / 180), c[1] - r * Math.cos((d * Math.PI) / 180)];
const busur = (c: T, r: number, a: number, b: number, w: string, tebal: number, putus = '') => { const [x, y] = putar(c, r, a), [u, v] = putar(c, r, b); return '<path d="M' + f1(x) + ' ' + f1(y) + ' A' + f1(r) + ' ' + f1(r) + ' 0 ' + (b - a > 180 ? 1 : 0) + ' 1 ' + f1(u) + ' ' + f1(v) + '" fill="none" stroke="' + w + '" stroke-width="' + tebal + '"' + (putus ? ' stroke-dasharray="' + putus + '"' : '') + ' stroke-linecap="round"/>'; };

function bidangBalok(p: number, l: number, t: number, b: BidangBalok): string {
  const s = 10, P = (x: number, y: number, z: number): T => [6 + x * s + y * s * 0.55, 8 + l * s * 0.45 + (t - z) * s - y * s * 0.45];
  const W = 12 + p * s + l * s * 0.55, H = 16 + t * s + l * s * 0.45, sisi = (a: T[], w = 2) => poli(a, 'none', TINTA, w);
  const B: Record<BidangBalok, T[]> = {
    tengahP: [P(p / 2, 0, 0), P(p / 2, l, 0), P(p / 2, l, t), P(p / 2, 0, t)],
    tengahL: [P(0, l / 2, 0), P(p, l / 2, 0), P(p, l / 2, t), P(0, l / 2, t)],
    tengahT: [P(0, 0, t / 2), P(p, 0, t / 2), P(p, l, t / 2), P(0, l, t / 2)],
    diagonal: [P(0, 0, 0), P(p, l, 0), P(p, l, t), P(0, 0, t)],
    geser: [P(p * 0.22, 0, 0), P(p * 0.22, l, 0), P(p * 0.22, l, t), P(p * 0.22, 0, t)],
    miring: [P(p * 0.8, 0, 0), P(p * 0.8, l, 0), P(p * 0.2, l, t), P(p * 0.2, 0, t)],
  };
  return buka(W, H, 'balok yang dipotong sebuah bidang merah') + [[P(0, l, 0), P(0, 0, 0)], [P(0, l, 0), P(p, l, 0)], [P(0, l, 0), P(0, l, t)]].map(([a, c]) => garis(a, c, 'var(--muted)', 1.4, '4 4')).join('')
    + poli([P(0, 0, 0), P(p, 0, 0), P(p, l, 0), P(p, l, t), P(0, l, t), P(0, 0, t)], BIRU, TINTA, 2) + poli(B[b], 'rgba(224,78,43,.42)', '#e04e2b', 2.4) + sisi([P(0, 0, 0), P(p, 0, 0), P(p, 0, t), P(0, 0, t)]) + garis(P(p, 0, t), P(p, l, t), TINTA, 2) + '</svg>';
}
function alasSimetri(n: number, rotasi = false): string {
  const W = 190, c: T = [95, 92], R = 68;
  if (n === 2) return buka(W, 130, 'persegi panjang dengan dua garis simetri') + poli([[25, 25], [165, 25], [165, 105], [25, 105]], KUNING, TINTA, 2.6) + garis([95, 10], [95, 120], MERAH, 2.6, '7 5') + garis([10, 65], [180, 65], MERAH, 2.6, '7 5') + '</svg>';
  if (n === 0) return buka(W, 184, 'lingkaran dengan beberapa garis tengah') + bulat(c, R, KUNING, TINTA, 2.6) + [0, 30, 60, 90, 120, 150].map((d) => garis(putar(c, R + 12, d), putar(c, R + 12, d + 180), MERAH, 2.2, '7 5')).join('') + '</svg>';
  const awal = n === 4 ? 45 : 0, t = Array.from({ length: n }, (_, i) => putar(c, R, awal + (360 / n) * i));
  let s = buka(W, 184, rotasi ? 'alas bersisi ' + n + ' yang diputar pada pusatnya' : 'alas bersisi ' + n + ' dengan garis simetrinya') + poli(t, KUNING, TINTA, 2.6);
  if (rotasi) {
    const ka = 24, g = ((360 - 60) * Math.PI) / 180, u = putar(c, ka, 300);
    return s + bulat(c, 4, TINTA) + busur(c, ka, 0, 300, '#1ca3cc', 3) + poli([[u[0] + 9 * Math.cos(g), u[1] + 9 * Math.sin(g)], [u[0] + 6 * Math.sin(g), u[1] - 6 * Math.cos(g)], [u[0] - 6 * Math.sin(g), u[1] + 6 * Math.cos(g)]], '#1ca3cc', '#1ca3cc', 1) + bulat(t[0], 6, MERAH, TINTA, 1.6) + '</svg>';
  }
  for (let i = 0; i < n; i++) s += garis(putar(c, R + 13, awal + (180 / n) * i), putar(c, R + 13, awal + 180 + (180 / n) * i), MERAH, 2.2, '7 5');
  return s + '</svg>';
}
function segiLingkaran(n: number, jenis: string, label?: string): string {
  const c: T = [100, 98], R = 76, awal = n === 4 ? 45 : 0, t = Array.from({ length: n }, (_, i) => putar(c, R, awal + (360 / n) * i));
  let s = buka(200, 196, jenis === 'lompat' ? 'enam titik pada lingkaran, tiga di antaranya dihubungkan' : 'segi ' + n + ' beraturan di dalam lingkaran') + bulat(c, R, 'none', 'var(--sea)', 2.4);
  const titik = () => t.map((p) => bulat(p, 4.5, TINTA)).join('');
  if (jenis === 'lompat') return s + poli([t[0], t[2], t[4]], KUNING, TINTA, 3) + titik() + bulat(c, 3, TINTA) + '</svg>';
  s += poli(t, KUNING, TINTA, 2.6);
  if (jenis === 'pusat') {
    const a = awal, b = awal + 360 / n, k = 360 / n < 50 ? 50 : 34, m = putar(c, k, (a + b) / 2);
    return s + garis(c, t[0], MERAH, 3) + garis(c, t[1], MERAH, 3) + busur(c, 20, a, b, MERAH, 2.4) + bulat(c, 3.5, TINTA) + titik() + (label ? teks(m[0], m[1] + 5, label, 13, TINTA) : '') + '</svg>';
  }
  if (jenis === 'jangka') return s + [0, 1, 2].map((i) => garis(t[i], t[i + 3], 'var(--muted)', 1.6, '5 5')).join('') + t.map((_, i) => busur(c, R, 60 * i - 6, 60 * i + 6, '#ff9a1a', 6)).join('') + garis(c, t[1], MERAH, 4) + garis(t[1], t[2], MERAH, 4) + bulat(c, 3.5, TINTA) + titik() + '</svg>';
  // kali: garis sumbu setiap sisi memberi titik baru di tengah busur
  const baru = t.map((_, i) => putar(c, R, awal + (360 / n) * (i + 0.5)));
  return s + baru.map((p) => garis(c, p, MERAH, 2.2, '6 5')).join('') + baru.map((p) => bulat(p, 5, '#ff9a1a', TINTA, 1.4)).join('') + titik() + '</svg>';
}
export function visualP6b(v: VisualP6b): string {
  switch (v.type) {
    case 'bidangBalok': return bidangBalok(v.p, v.l, v.t, v.bidang);
    case 'alasSimetri': return alasSimetri(v.n, v.putar);
    case 'segiLingkaran': return segiLingkaran(v.n, v.jenis, v.label);
  }
  return '';
}
