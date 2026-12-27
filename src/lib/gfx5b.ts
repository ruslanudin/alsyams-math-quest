/* Gambar untuk level lanjutan Gunung Fungsi (pulau5b.ts). SVG teks, tanpa DOM. */
import type { VisualP5b } from './pulau5b.ts';

const f1 = (x: number) => String(Math.round(x * 10) / 10);
const buka = (w: number, h: number, label: string) => '<svg viewBox="0 0 ' + f1(w) + ' ' + f1(h) + '" width="' + f1(w) + '" role="img" aria-label="' + label + '">';
const teks = (x: number, y: number, t: string | number, size = 13, fill = 'var(--ink)', anchor = 'middle') => '<text x="' + f1(x) + '" y="' + f1(y) + '" text-anchor="' + anchor + '" font-size="' + size + '" font-weight="800" fill="' + fill + '">' + t + '</text>';
const garis = (x1: number, y1: number, x2: number, y2: number, c: string, w: number, putus = '') => '<line x1="' + f1(x1) + '" y1="' + f1(y1) + '" x2="' + f1(x2) + '" y2="' + f1(y2) + '" stroke="' + c + '" stroke-width="' + w + '"' + (putus ? ' stroke-dasharray="' + putus + '"' : '') + ' stroke-linecap="round"/>';
const kotak = (x: number, y: number, w: number, h: number, fill: string, stroke: string, sw = 1.6, r = 4) => '<rect x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + f1(h) + '" rx="' + r + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + sw + '"/>';
const TUA = '#3b2600', MERAH = 'var(--coral)', WARNA = ['#86d8ee', '#ffc21a', '#ffb3a0'];

function neracaDua(a: number, b: number, c: number, d: number): string {
  const W = 316, cx = 158, dasar = 98;
  let s = buka(W, 172, 'timbangan seimbang: ' + a + ' kotak x dan beban ' + b + ' sama dengan ' + c + ' kotak x dan beban ' + d);
  s += '<path d="M' + (cx - 28) + ' 166 h56 l-28 -34z" fill="var(--lock)"/>' + garis(cx, 134, cx, 26, 'var(--ink)', 4) + garis(18, 26, W - 18, 26, 'var(--ink)', 4);
  ([[a, b, 76], [c, d, W - 76]] as number[][]).forEach(([n, k, x]) => {
    s += garis(x - 40, 26, x - 60, dasar, 'var(--ink)', 1.4) + garis(x + 40, 26, x + 60, dasar, 'var(--ink)', 1.4) + '<path d="M' + (x - 68) + ' ' + dasar + ' h136 q-6 15 -22 15 h-92 q-16 0 -22 -15z" fill="var(--sun)" stroke="var(--ink)" stroke-width="2"/>';
    // Paling banyak tiga kotak x per baris, beban di sebelah kanannya.
    const kol = Math.min(3, n), lb = 12 + String(k).length * 10, x0 = x - (kol * 23 + lb) / 2;
    for (let i = 0; i < n; i++) s += kotak(x0 + (i % 3) * 23, dasar - 23 - Math.floor(i / 3) * 23, 21, 21, WARNA[0], TUA, 1.6) + teks(x0 + (i % 3) * 23 + 10.5, dasar - 7.5 - Math.floor(i / 3) * 23, 'x', 14, TUA);
    s += kotak(x0 + kol * 23 + 1, dasar - 27, lb, 25, WARNA[1], TUA, 1.6, 9) + teks(x0 + kol * 23 + 1 + lb / 2, dasar - 9, k, 14, TUA);
  });
  return s + '</svg>';
}
function batangRasio3(bagian: number[], nama: string[], total?: string, satu?: string): string {
  const maks = Math.max(...bagian), lw = Math.max(...nama.map((n) => n.length)) * 7.6 + 12, w = Math.min(34, (306 - lw) / maks), W = Math.max(lw + maks * w + 12, 180);
  let s = buka(W, bagian.length * 38 + (total ? 30 : 8), 'batang rasio ' + bagian.join(' banding ')), y = 4;
  bagian.forEach((n, i) => {
    s += teks(lw - 6, y + 21, nama[i], 13, 'var(--ink)', 'end');
    for (let k = 0; k < n; k++) s += kotak(lw + k * w, y, w, 30, WARNA[i], TUA, 1.8, 3) + (satu ? teks(lw + k * w + w / 2, y + 20, satu, 13, TUA) : '');
    y += 38;
  });
  if (total) s += teks(W / 2, y + 15, 'semuanya ' + total, 14, total === '?' ? MERAH : 'var(--sea)');
  return s + '</svg>';
}
function lukisJangka(jenis: string, label?: string, setengah?: string, sudut = 62): string {
  const busur = (cx: number, cy: number, r: number, a: number, b: number, c: string) => { const p = (d: number) => f1(cx + r * Math.cos((d * Math.PI) / 180)) + ' ' + f1(cy - r * Math.sin((d * Math.PI) / 180)); return '<path d="M' + p(a) + ' A' + f1(r) + ' ' + f1(r) + ' 0 0 0 ' + p(b) + '" fill="none" stroke="' + c + '" stroke-width="2.6" stroke-dasharray="6 5"/>'; };
  const T = (x: number, y: number, n: string, dx: number, dy: number) => '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="4.5" fill="var(--ink)"/>' + teks(x + dx, y + dy, n, 15);
  if (jenis === 'garisBagi') {
    const y = 158, k = sudut, R = 66, h = (k * Math.PI) / 360, x = 26 + Math.max(0, -Math.cos(2 * h)) * 130, P = [x + R * Math.cos((k * Math.PI) / 180), y - R * Math.sin((k * Math.PI) / 180)], Q = [x + R, y], jr = Math.max(58, R * Math.sin(h) + 16), rl = k < 60 ? 96 : 42, tengah = R * Math.cos(h) + Math.sqrt(jr * jr - (R * Math.sin(h)) ** 2), C = [x + tengah * Math.cos(h), y - tengah * Math.sin(h)];
    const arah = (px: number, py: number) => (Math.atan2(py - C[1], C[0] - px) * 180) / Math.PI, a1 = arah(P[0], P[1]), a2 = arah(Q[0], Q[1]);
    return buka(x + 172, 176, 'sudut dengan garis bagi yang dilukis dengan jangka') + garis(x, y, x + 158, y, 'var(--ink)', 3.5) + garis(x, y, x + 148 * Math.cos(2 * h), y - 148 * Math.sin(2 * h), 'var(--ink)', 3.5) + garis(x, y, x + 150 * Math.cos(h), y - 150 * Math.sin(h), MERAH, 3.5)
      + busur(x, y, R, -8, k + 8, '#1ca3cc') + busur(P[0], P[1], jr, a1 - 22, a1 + 22, '#ff9a1a') + busur(Q[0], Q[1], jr, a2 - 22, a2 + 22, '#ff9a1a') + T(P[0], P[1], '', 0, 0) + T(Q[0], Q[1], '', 0, 0) + T(C[0], C[1], '', 0, 0) + (setengah ? teks(x + rl * Math.cos(h / 2), y - rl * Math.sin(h / 2) + 5, setengah, 13, MERAH) + teks(x + rl * Math.cos(1.5 * h), y - rl * Math.sin(1.5 * h) + 5, setengah, 13, MERAH) : '') + '</svg>';
  }
  const A = [46, 96], B = [186, 96], M = 116;
  if (jenis === 'tegak') return buka(232, 178, 'garis tegak lurus dan garis bagi sudut siku-siku') + garis(30, 150, 210, 150, 'var(--ink)', 3.5) + garis(60, 168, 60, 12, 'var(--ink)', 3.5) + garis(60, 150, 178, 32, MERAH, 3.5) + '<path d="M60 134 h16 v16" fill="none" stroke="var(--ink)" stroke-width="2"/>' + busur(60, 150, 70, -6, 96, '#1ca3cc') + busur(130, 150, 62, 62, 104, '#ff9a1a') + busur(60, 80, 62, -14, 28, '#ff9a1a') + '</svg>';
  const R = 88, h = Math.sqrt(R * R - 70 * 70);
  return buka(232, 192, 'garis sumbu AB yang dilukis dengan dua busur berjari-jari sama') + busur(A[0], A[1], R, -58, 58, '#1ca3cc') + busur(B[0], B[1], R, 122, 238, '#ff9a1a') + garis(A[0], A[1], B[0], B[1], 'var(--ink)', 4) + garis(M, 8, M, 184, MERAH, 3.5)
    + '<path d="M116 84 h12 v12" fill="none" stroke="var(--ink)" stroke-width="2"/>' + T(A[0], A[1], 'A', -14, 5) + T(B[0], B[1], 'B', 14, 5) + T(M, A[1], 'M', -13, 20) + T(M, A[1] - h, '', 0, 0) + T(M, A[1] + h, '', 0, 0) + (label ? teks(8, 186, 'AB = ' + label, 14, 'var(--ink)', 'start') : '') + '</svg>';
}
export function visualP5b(v: VisualP5b): string {
  switch (v.type) {
    case 'neracaDua': return neracaDua(v.a, v.b, v.c, v.d);
    case 'batangRasio3': return batangRasio3(v.bagian, v.nama, v.total, v.satu);
    case 'lukisJangka': return lukisJangka(v.jenis, v.label, v.setengah, v.sudut);
  }
  return '';
}
