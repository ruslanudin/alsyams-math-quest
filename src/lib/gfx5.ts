/* Gambar SVG untuk Pulau 5 (Gunung Fungsi). Dipanggil dari gfx.ts lewat visualP5.
   Semua gambar milik aplikasi; teks dari mesin soal di-escape. Lebar gambar paling banyak sekitar 340, supaya terbaca di layar ponsel. */
import type { Titik } from './pulau2.ts';
import { fmtN } from './pulau2.ts';
import type { VisualP5 } from './pulau5.ts';
import { bersumbu, namaXY, ujung } from './sumbu.ts';

const esc = (s: unknown): string => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } as Record<string, string>)[c]);
const r1 = (x: number) => Math.round(x * 10) / 10;
const buka = (w: number, h: number, label: string) => '<svg viewBox="0 0 ' + r1(w) + ' ' + r1(h) + '" width="' + r1(w) + '" role="img" aria-label="' + esc(label) + '">';
const teks = (x: number, y: number, t: string | number, o: { size?: number; w?: number; fill?: string; anchor?: string } = {}) =>
  '<text x="' + r1(x) + '" y="' + r1(y) + '" text-anchor="' + (o.anchor || 'middle') + '" font-size="' + (o.size || 14) + '" font-weight="' + (o.w || 700) + '" fill="' + (o.fill || 'var(--ink)') + '">' + esc(t) + '</text>';
const garis = (x1: number, y1: number, x2: number, y2: number, st = 'var(--ink)', w = 2, extra = '') => '<line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '" stroke="' + st + '" stroke-width="' + w + '"' + extra + '/>';
const kotak = (x: number, y: number, w: number, h: number, fill: string, st = 'var(--ink)', sw = 1.5, rx = 0, extra = '') => '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="' + rx + '" fill="' + fill + '" stroke="' + st + '" stroke-width="' + sw + '"' + extra + '/>';
const pts = (p: Titik[]) => p.map((q) => r1(q[0]) + ',' + r1(q[1])).join(' ');
const bulat = (x: number, y: number, r: number, fill: string, st = 'var(--ink)', sw = 1.5) => '<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r + '" fill="' + fill + '" stroke="' + st + '" stroke-width="' + sw + '"/>';
const PUTUS = ' stroke-dasharray="5 4"';
const TERANG = 'rgba(28,163,204,.18)';
const BIRU = '#1ca3cc', JINGGA = '#ff9a1a', HIJAU = '#35a457', UNGU = '#8a5cd6', MERAH = '#e04e2b';
const rad = (d: number) => (d * Math.PI) / 180;
const Z = (n: number) => fmtN(n);
const panahKepala = (x: number, y: number, sudut: number, warna: string, u = 8) => {
  const a = rad(sudut), b1 = a + 2.6, b2 = a - 2.6;
  return '<path d="M' + r1(x) + ' ' + r1(y) + ' L' + r1(x + u * Math.cos(b1)) + ' ' + r1(y + u * Math.sin(b1)) + ' L' + r1(x + u * Math.cos(b2)) + ' ' + r1(y + u * Math.sin(b2)) + 'z" fill="' + warna + '"/>';
};
const panah = (x1: number, y1: number, x2: number, y2: number, warna: string, w = 2) => garis(x1, y1, x2, y2, warna, w) + panahKepala(x2, y2, (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI, warna);
/** Busur sudut di layar (y ke bawah) dari arah a0 ke a1 derajat (0 = kanan, berlawanan jarum jam). */
function busur(cx: number, cy: number, r: number, a0: number, a1: number, warna: string, w = 2.4): string {
  const p = (d: number) => [cx + r * Math.cos(rad(d)), cy - r * Math.sin(rad(d))];
  const [x0, y0] = p(a0), [x1, y1] = p(a1), besar = ((a1 - a0) % 360 + 360) % 360 > 180 ? 1 : 0;
  return '<path d="M' + r1(x0) + ' ' + r1(y0) + ' A' + r + ' ' + r + ' 0 ' + besar + ' 0 ' + r1(x1) + ' ' + r1(y1) + '" fill="none" stroke="' + warna + '" stroke-width="' + w + '"/>';
}
const arahDeg = (a: Titik, b: Titik) => (Math.atan2(-(b[1] - a[1]), b[0] - a[0]) * 180) / Math.PI;
/** Label sudut di titik p, di antara arah ke q1 dan q2. */
function labelSudut(p: Titik, q1: Titik, q2: Titik, label: string, warna: string, r = 22): string {
  let a0 = arahDeg(p, q1), a1 = arahDeg(p, q2);
  if (((a1 - a0) % 360 + 360) % 360 > 180) [a0, a1] = [a1, a0];
  const tengah = a0 + (((a1 - a0) % 360 + 360) % 360) / 2;
  return busur(p[0], p[1], r, a0, a1, warna) + teks(p[0] + (r + 15) * Math.cos(rad(tengah)), p[1] - (r + 15) * Math.sin(rad(tengah)) + 4, label, { size: 12.5, w: 800, fill: warna });
}
function labelSisi(a: Titik, b: Titik, pusat: Titik, label: string, warna = 'var(--ink)'): string {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = mx - pusat[0], dy = my - pusat[1], L = Math.hypot(dx, dy) || 1;
  return teks(mx + (dx / L) * 16, my + (dy / L) * 16 + 4, label, { size: 12.5, w: 800, fill: warna });
}

// ---------- batang persen ----------
function batangPersen(v: Extract<VisualP5, { type: 'batangPersen' }>): string {
  const W = 316, x0 = 16, L = 200, y = 30, h = 32, p = v.persen;
  let s = buka(W, v.akhir ? 128 : 96, 'batang persen ' + v.awal) + kotak(x0, y, L, h, BIRU, 'var(--ink)', 1.6, 4) + teks(x0 + L / 2, y + 21, '100%', { size: 14, w: 800, fill: '#fff' }) + teks(x0 + L / 2, y - 8, v.awal, { size: 12, w: 800 });
  if (p && v.naik) { const w = Math.min(110, (L * p) / 100); s += kotak(x0 + L, y, w, h, HIJAU, 'var(--ink)', 1.6, 4) + teks(x0 + L + w / 2, y + 21, '+' + p + '%', { size: 12, w: 800, fill: '#fff' }); }
  if (p && !v.naik) { const w = (L * p) / 100; s += kotak(x0 + L - w, y, w, h, 'rgba(224,78,43,.55)', MERAH, 1.6, 4, PUTUS) + teks(x0 + L - w / 2, y + h + 18, '−' + p + '%', { size: 12, w: 800, fill: MERAH }); }
  if (v.akhir) { const y2 = y + h + 30, w2 = v.naik ? L * 1.25 : L * 0.75; s += kotak(x0, y2, w2, h, JINGGA, 'var(--ink)', 1.6, 4) + teks(x0 + w2 / 2, y2 + 21, v.akhir, { size: 12, w: 800, fill: '#fff' }) + teks(x0 + w2 + 6, y2 + 21, '? %', { size: 13, w: 800, anchor: 'start' }); }
  return s + '</svg>';
}

// ---------- diagram panah ----------
function panahRelasi(v: Extract<VisualP5, { type: 'panah' }>): string {
  const n = Math.max(v.a.length, v.b.length), W = 316, top = 30, gap = 34, H = top + n * gap + 18, xa = 76, xb = 240;
  const ya = (i: number) => top + 14 + (i + (n - v.a.length) / 2) * gap, yb = (i: number) => top + 14 + (i + (n - v.b.length) / 2) * gap;
  let s = buka(W, H, 'diagram panah dari ' + (v.na ?? 'A') + ' ke ' + (v.nb ?? 'B'));
  s += '<ellipse cx="' + xa + '" cy="' + r1(top + (n * gap) / 2) + '" rx="62" ry="' + r1((n * gap) / 2 + 8) + '" fill="' + TERANG + '" stroke="' + BIRU + '" stroke-width="2"/>';
  s += '<ellipse cx="' + xb + '" cy="' + r1(top + (n * gap) / 2) + '" rx="62" ry="' + r1((n * gap) / 2 + 8) + '" fill="rgba(255,154,26,.15)" stroke="' + JINGGA + '" stroke-width="2"/>';
  s += teks(xa, 16, v.na ?? 'A', { size: 14, w: 800, fill: BIRU }) + teks(xb, 16, v.nb ?? 'B', { size: 14, w: 800, fill: '#b85f00' });
  for (const [i, j] of v.pasang) s += panah(xa + 40, ya(i) - 4, xb - 40, yb(j) - 4, UNGU, 1.8);
  v.a.forEach((t, i) => { s += teks(xa, ya(i), t, { size: 13, w: 800 }); });
  v.b.forEach((t, i) => { s += teks(xb, yb(i), t, { size: 13, w: 800 }); });
  return s + '</svg>';
}

// ---------- tabel ----------
function tabel5(v: Extract<VisualP5, { type: 'tabel5' }>): string {
  const cols = Math.max(...v.baris.map((b) => b.length)), size = cols > 6 ? 11.5 : 13, cw = size * 0.62;
  const lebar = Array.from({ length: cols }, (_, j) => Math.max(...v.baris.map((b) => String(b[j] ?? '').length)) * cw + 14);
  const total = lebar.reduce((a, b) => a + b, 0), k = total > 336 ? 336 / total : 1, ws = lebar.map((w) => w * k), W = Math.max(...[ws.reduce((a, b) => a + b, 0) + 4, 120]);
  const top = v.judul ? 24 : 4, rh = 30, H = top + v.baris.length * rh + 4;
  let s = buka(W, H, (v.judul ? v.judul + ': ' : '') + v.baris.map((b) => b.join(' ')).join('; '));
  if (v.judul) s += teks(W / 2, 16, v.judul, { size: 12.5, w: 800 });
  v.baris.forEach((b, i) => {
    let x = 2;
    for (let j = 0; j < cols; j++) {
      const t = b[j] ?? '', kepala = j === 0;
      s += kotak(x, top + i * rh, ws[j], rh, kepala ? TERANG : t === '?' ? 'rgba(255,194,26,.35)' : 'var(--card)', 'var(--sea)', 1.2);
      s += teks(x + ws[j] / 2, top + i * rh + 20, t, { size: t.length * cw * k > ws[j] - 4 ? size - 2 : size, w: kepala || t === '?' ? 800 : 700 });
      x += ws[j];
    }
  });
  return s + '</svg>';
}

// ---------- bidang Kartesius dengan grafik ----------
function grafik5(v: Extract<VisualP5, { type: 'grafik5' }>): string {
  const M = v.maks, c = 22, x0 = 26, n = 2 * M, W = x0 * 2 + n * c, ox = x0 + M * c, oy = ox, X = (x: number) => ox + x * c, Y = (y: number) => oy - y * c;
  let s = buka(W, W, 'grafik pada bidang Kartesius');
  for (let i = 0; i <= n; i++) { const p = x0 + i * c; s += garis(p, x0, p, x0 + n * c, 'var(--line)', 1) + garis(x0, p, x0 + n * c, p, 'var(--line)', 1); }
  s += garis(x0 - 6, oy, x0 + n * c + 6, oy, 'var(--ink)', 2.2) + garis(ox, x0 - 6, ox, x0 + n * c + 6, 'var(--ink)', 2.2);
  for (let t = -M; t <= M; t += 2) if (t) s += teks(X(t), oy + 14, Z(t), { size: 10, w: 800, fill: 'var(--muted)' }) + teks(ox - 5, Y(t) + 4, Z(t), { size: 10, w: 800, fill: 'var(--muted)', anchor: 'end' });
  s += namaXY(x0 + n * c + 14, oy, ox, x0 - 14);
  s += '<clipPath id="kotakGrafik"><rect x="' + x0 + '" y="' + x0 + '" width="' + n * c + '" height="' + n * c + '"/></clipPath>';
  for (const g of v.garis ?? []) { const f = (x: number) => (g.p / g.q) * x + g.c; s += '<g clip-path="url(#kotakGrafik)">' + garis(X(-M - 1), Y(f(-M - 1)), X(M + 1), Y(f(M + 1)), BIRU, 3) + '</g>'; }
  if (v.kurva?.length) s += '<g clip-path="url(#kotakGrafik)"><polyline points="' + pts(v.kurva.map(([x, y]) => [X(x), Y(y)])) + '" fill="none" stroke="' + BIRU + '" stroke-width="3" stroke-linejoin="round"/></g>';
  for (const t of v.titik ?? []) if (Math.abs(t.x) <= M && Math.abs(t.y) <= M) s += bulat(X(t.x), Y(t.y), 5, MERAH, '#fff', 1.5) + (t.n ? teks(X(t.x) + 8, Y(t.y) - 8, t.n, { size: 12, w: 800, fill: MERAH, anchor: 'start' }) : '');
  return s + '</svg>';
}
const ribu = (n: number) => (n >= 1000 ? Z(n / 1000) + ' rb' : Z(n));
export function ukuranGrafikBiaya() { return { W: 324, x0: 50, top: 22, cw: 254, ch: 200 }; }
function grafikBiaya(v: Extract<VisualP5, { type: 'grafikBiaya' }>): string {
  const { W, x0, top, cw, ch } = ukuranGrafikBiaya(), H = top + ch + 24, X = (x: number) => x0 + (x / v.xmaks) * cw, Y = (y: number) => top + ch - (y / v.ymaks) * ch;
  const warna = [BIRU, JINGGA, UNGU];
  let s = buka(W, H, 'grafik biaya: ' + v.garis.map((g) => g.nama).join(' dan '));
  for (let y = 0; y <= v.ymaks; y += v.ystep) s += garis(x0, Y(y), x0 + cw, Y(y), 'var(--line)', y ? 1 : 2) + teks(x0 - 5, Y(y) + 4, ribu(y), { size: 11, w: 800, anchor: 'end' });
  for (let x = 0; x <= v.xmaks; x++) s += garis(X(x), top, X(x), top + ch, 'var(--line)', x ? 0.8 : 2) + teks(X(x), top + ch + 15, x, { size: 11, w: 800 });
  s += garis(x0, top - 2, x0, top + ch, 'var(--ink)', 2.2) + garis(x0, top + ch, x0 + cw + 4, top + ch, 'var(--ink)', 2.2) + ujung(x0, top - 10, 'atas') + ujung(x0 + cw + 14, top + ch, 'kanan');
  s += '<clipPath id="kotakBiaya"><rect x="' + x0 + '" y="' + top + '" width="' + cw + '" height="' + ch + '"/></clipPath>';
  v.garis.forEach((g, i) => {
    const y0 = g.tetap, y1 = g.tetap + g.per * v.xmaks, xl = 1.5, yl = Y(g.tetap + g.per * xl), atas = i === 0;
    s += '<g clip-path="url(#kotakBiaya)">' + garis(X(0), Y(y0), X(v.xmaks), Y(y1), warna[i], 3.2) + '</g>';
    s += kotak(X(xl) - 15, yl + (atas ? -26 : 8), 30, 16, warna[i], 'none', 0, 4) + teks(X(xl), yl + (atas ? -14 : 20), g.nama, { size: 11.5, w: 800, fill: '#fff' });
  });
  if (v.impas != null && v.garis.length >= 2) { const g = v.garis[0], yi = g.tetap + g.per * v.impas; s += garis(X(v.impas), Y(yi), X(v.impas), top + ch, MERAH, 2, PUTUS) + bulat(X(v.impas), Y(yi), 6, MERAH, '#fff', 2); }
  if (v.tanda != null) s += garis(X(v.tanda), top, X(v.tanda), top + ch, HIJAU, 2.4, PUTUS) + teks(X(v.tanda), top - 6, 'pemakaianmu', { size: 10.5, w: 800, fill: HIJAU });
  return bersumbu(s + '</svg>', { x: 'Pemakaian (GB)', y: 'Biaya (rupiah)' });
}

// ---------- garis bilangan pertidaksamaan ----------
function garisPtd(v: Extract<VisualP5, { type: 'garisPtd' }>): string {
  const W = 316, x0 = 22, n = v.hi - v.lo, sp = (W - 44) / n, y = 50, X = (t: number) => x0 + (t - v.lo) * sp, kanan = v.tanda === '>' || v.tanda === '≥', penuh = v.tanda === '≤' || v.tanda === '≥';
  let s = buka(W, 86, 'garis bilangan pertidaksamaan') + garis(x0 - 12, y, W - 10, y, 'var(--ink)', 2.5);
  for (let t = v.lo; t <= v.hi; t++) s += garis(X(t), y - 7, X(t), y + 7, 'var(--ink)', 1.6) + teks(X(t), y + 26, Z(t), { size: n > 14 ? 10 : 12, w: 800, fill: t === 0 ? MERAH : 'var(--ink)' });
  const ujung = kanan ? W - 12 : x0 - 10;
  s += garis(X(v.v), y - 16, ujung, y - 16, UNGU, 5) + panahKepala(ujung, y - 16, kanan ? 0 : 180, UNGU, 11);
  s += bulat(X(v.v), y - 16, 7, penuh ? UNGU : 'var(--card)', UNGU, 3);
  return s + '</svg>';
}

// ---------- prisma segitiga ----------
function prisma(v: Extract<VisualP5, { type: 'prisma' }>): string {
  const k = Math.min(150 / (v.a + 0.55 * v.t), 120 / (v.b + 0.4 * v.t)), a = v.a * k, b = v.b * k, dx = 0.55 * v.t * k, dy = 0.4 * v.t * k;
  const x0 = 44, y0 = 18 + dy + b, W = x0 + a + dx + 62, H = y0 + 34;
  const A: Titik = [x0, y0], B: Titik = [x0 + a, y0], C: Titik = [x0, y0 - b], sh = (p: Titik): Titik => [p[0] + dx, p[1] - dy];
  let s = buka(W, H, 'prisma segitiga siku-siku ' + v.a + ', ' + v.b + ', ' + v.c + ' ' + v.satuan + ', panjang ' + v.t + ' ' + v.satuan);
  s += '<polygon points="' + pts([B, sh(B), sh(C), C]) + '" fill="#9fe0f2" stroke="var(--ink)" stroke-width="2"/>';
  s += garis(A[0], A[1], sh(A)[0], sh(A)[1], 'var(--ink)', 1.5, PUTUS) + garis(sh(A)[0], sh(A)[1], sh(B)[0], sh(B)[1], 'var(--ink)', 1.5, PUTUS) + garis(sh(A)[0], sh(A)[1], sh(C)[0], sh(C)[1], 'var(--ink)', 1.5, PUTUS);
  s += '<polygon points="' + pts([A, B, C]) + '" fill="' + BIRU + '" fill-opacity=".85" stroke="var(--ink)" stroke-width="2"/>';
  s += kotak(A[0], A[1] - 10, 10, 10, 'none', '#fff', 1.5);
  s += teks(A[0] + a / 2, A[1] + 20, v.a + ' ' + v.satuan, { size: 13, w: 800 }) + teks(A[0] - 6, A[1] - b / 2 + 4, v.b + ' ' + v.satuan, { size: 13, w: 800, anchor: 'end' });
  s += teks((B[0] + C[0]) / 2 + 4, (B[1] + C[1]) / 2 - 2, v.c + ' ' + v.satuan, { size: 12, w: 800, fill: '#07303f' }).replace('<text ', '<text stroke="#d8f3fa" stroke-width="4" stroke-linejoin="round" paint-order="stroke" ');
  s += teks((B[0] + sh(B)[0]) / 2 + 10, (B[1] + sh(B)[1]) / 2 + 12, v.t + ' ' + v.satuan, { size: 13, w: 800, anchor: 'start', fill: '#b85f00' });
  return s + '</svg>';
}
function jaringPrisma(v: Extract<VisualP5, { type: 'jaringPrisma' }>): string {
  const k = Math.min(270 / (v.a + v.b + v.c), 210 / (v.t + 2 * v.b)), a = v.a * k, b = v.b * k, c = v.c * k, t = v.t * k;
  const x0 = 42, y0 = 10 + b, W = x0 + a + b + c + 12, H = y0 + t + b + 24;
  let s = buka(W, H, 'jaring-jaring prisma segitiga');
  [[a, v.a], [b, v.b], [c, v.c]].reduce((x, [w, lbl], i) => { s += kotak(x, y0, w, t, i % 2 ? '#9fe0f2' : TERANG, 'var(--ink)', 1.8) + teks(x + w / 2, y0 + t / 2 + 5, lbl + ' × ' + v.t, { size: w > 60 ? 12 : 10, w: 800 }); return x + w; }, x0);
  s += '<polygon points="' + pts([[x0, y0], [x0 + a, y0], [x0, y0 - b]]) + '" fill="' + JINGGA + '" fill-opacity=".6" stroke="var(--ink)" stroke-width="1.8"/>';
  s += '<polygon points="' + pts([[x0, y0 + t], [x0 + a, y0 + t], [x0, y0 + t + b]]) + '" fill="' + JINGGA + '" fill-opacity=".6" stroke="var(--ink)" stroke-width="1.8"/>';
  s += teks(x0 - 5, y0 + t / 2 + 5, v.t + ' ' + v.satuan, { size: 12, w: 800, anchor: 'end' }) + teks(x0 - 5, y0 - b / 2 + 4, String(v.b), { size: 12, w: 800, anchor: 'end' }) + teks(x0 + a / 2, y0 + t + b + 18, 'alas dan tutup: segitiga ' + v.a + ', ' + v.b + ', ' + v.c, { size: 11, w: 800, anchor: 'start', fill: '#b85f00' });
  return s + '</svg>';
}

// ---------- tabung ----------
function tabung(v: Extract<VisualP5, { type: 'tabung' }>): string {
  const r = v.r ?? (v.d ?? 2) / 2, ukur = v.r != null ? 'r = ' + v.r + ' ' + v.satuan : 'd = ' + v.d + ' ' + v.satuan;
  if (v.jaring) {
    const W = 316, R = 30, L = 200, T = Math.min(110, Math.max(50, (v.t / r) * R)), x0 = 70, y0 = 12 + 2 * R, H = y0 + T + 2 * R + 14;
    let s = buka(W, H, 'jaring-jaring tabung') + kotak(x0, y0, L, T, '#9fe0f2', 'var(--ink)', 2);
    s += bulat(x0 + 40, y0 - R, R, BIRU, 'var(--ink)', 2) + bulat(x0 + 40, y0 + T + R, R, BIRU, 'var(--ink)', 2) + garis(x0 + 40, y0 - R, x0 + 40 + R, y0 - R, '#fff', 2) + teks(x0 + 40 + R / 2, y0 - R - 5, 'r', { size: 12, w: 800, fill: '#fff' });
    s += teks(x0 + L / 2 + 20, y0 + T / 2 + 5, 'panjang = keliling = 2 × π × r', { size: 11, w: 800 }) + teks(x0 - 6, y0 + T / 2 + 5, 't = ' + v.t, { size: 12, w: 800, anchor: 'end' });
    s += teks(x0 + 140, y0 - R + 4, ukur, { size: 12, w: 800, anchor: 'start' });
    return s + '</svg>';
  }
  const k = Math.min(70 / r, 150 / v.t, 7), R = Math.max(26, r * k), T = Math.max(60, Math.min(170, v.t * k)), e = R * 0.32, cx = 120, top = 16 + e, W = 300, H = top + T + e + 16;
  let s = buka(W, H, 'tabung ' + ukur + ', tinggi ' + v.t + ' ' + v.satuan);
  s += '<path d="M' + (cx - R) + ' ' + r1(top) + ' v' + r1(T) + ' a' + r1(R) + ' ' + r1(e) + ' 0 0 0 ' + r1(2 * R) + ' 0 v' + r1(-T) + '" fill="' + BIRU + '" stroke="var(--ink)" stroke-width="2"/>';
  s += '<ellipse cx="' + cx + '" cy="' + r1(top) + '" rx="' + r1(R) + '" ry="' + r1(e) + '" fill="#9fe0f2" stroke="var(--ink)" stroke-width="2"/>';
  s += '<path d="M' + (cx - R) + ' ' + r1(top + T) + ' a' + r1(R) + ' ' + r1(e) + ' 0 0 1 ' + r1(2 * R) + ' 0" fill="none" stroke="var(--ink)" stroke-width="1.4"' + PUTUS + '/>';
  if (v.r != null) s += garis(cx, top, cx + R, top, MERAH, 2.4) + bulat(cx, top, 3, MERAH, MERAH, 1);
  else s += garis(cx - R, top, cx + R, top, MERAH, 2.4);
  s += teks(cx + R + 10, top + 4, ukur, { size: 13, w: 800, anchor: 'start', fill: MERAH }) + garis(cx + R + 12, top + 14, cx + R + 12, top + T, 'var(--ink)', 1.4) + teks(cx + R + 18, top + T / 2 + 8, 't = ' + v.t + ' ' + v.satuan, { size: 13, w: 800, anchor: 'start' });
  return s + '</svg>';
}

// ---------- skala panjang, luas, volume ----------
function skalaKotak(v: Extract<VisualP5, { type: 'skalaKotak' }>): string {
  const k = v.k, W = 316, sel = Math.min(26, 150 / k), x1 = 150;
  if (v.mode === 'panjang') {
    let s = buka(W, 80, 'garis diperbesar ' + k + ' kali') + garis(16, 30, 16 + 40, 30, BIRU, 6) + teks(36, 52, 'asal', { size: 11, w: 800 });
    for (let i = 0; i < k; i++) s += garis(80 + i * 44, 30, 80 + i * 44 + 40, 30, JINGGA, 6);
    return s + teks(80 + (k * 44) / 2, 52, k + ' kali lebih panjang', { size: 11, w: 800 }) + '</svg>';
  }
  const H = k * sel + 60 + (v.mode === 'volume' ? 30 : 0), y0 = v.mode === 'volume' ? 40 : 14;
  let s = buka(W, H, v.mode === 'luas' ? 'persegi diperbesar ' + k + ' kali' : 'kubus diperbesar ' + k + ' kali');
  s += kotak(20, y0, sel, sel, BIRU, 'var(--ink)', 1.5) + teks(20 + sel / 2, y0 + sel + 16, 'asal', { size: 11, w: 800 });
  if (v.mode === 'volume') {
    const d = sel * 0.5;
    s += '<path d="M20 ' + y0 + ' l' + d + ' ' + -d + ' h' + sel + ' l' + -d + ' ' + d + 'z M' + (20 + sel) + ' ' + y0 + ' l' + d + ' ' + -d + ' v' + sel + ' l' + -d + ' ' + d + 'z" fill="#9fe0f2" stroke="var(--ink)" stroke-width="1.2"/>';
    const D = k * d;
    for (let i = 0; i <= k; i++) {
      s += garis(x1 + i * sel, y0, x1 + i * sel + D, y0 - D, 'var(--ink)', 1) + garis(x1 + i * d, y0 - i * d, x1 + i * d + k * sel, y0 - i * d, 'var(--ink)', 1);
      s += garis(x1 + k * sel + i * d, y0 - i * d, x1 + k * sel + i * d, y0 - i * d + k * sel, 'var(--ink)', 1) + garis(x1 + k * sel, y0 + i * sel, x1 + k * sel + D, y0 + i * sel - D, 'var(--ink)', 1);
    }
    s = s.replace(/(<\/svg>)?$/, '') + '<path d="M' + x1 + ' ' + y0 + ' l' + D + ' ' + -D + ' h' + k * sel + ' l' + -D + ' ' + D + 'z" fill="#9fe0f2" fill-opacity=".5"/><path d="M' + (x1 + k * sel) + ' ' + y0 + ' l' + D + ' ' + -D + ' v' + k * sel + ' l' + -D + ' ' + D + 'z" fill="#1083a6" fill-opacity=".45"/>';
  }
  for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) s += kotak(x1 + i * sel, y0 + j * sel, sel, sel, JINGGA, 'var(--ink)', 1);
  s += teks(x1 + (k * sel) / 2, y0 + k * sel + 18, 'semua ukuran × ' + k + (v.mode === 'volume' ? ', ' + k + ' lapis ke belakang' : ''), { size: 11, w: 800 });
  return s + '</svg>';
}

// ---------- garis bilangan ganda ----------
function garisGanda(v: Extract<VisualP5, { type: 'garisGanda' }>): string {
  const W = 316, x0 = 50, L = 250, n = v.pasang.length - 1, ya = 36, yb = 76;
  let s = buka(W, 106, 'garis bilangan ganda ' + v.atas + ' dan ' + v.bawah) + garis(x0, ya, x0 + L, ya, BIRU, 3) + garis(x0, yb, x0 + L, yb, JINGGA, 3);
  s += teks(x0 - 8, ya + 5, v.atas, { size: 13, w: 800, anchor: 'end', fill: BIRU }) + teks(x0 - 8, yb + 5, v.bawah, { size: 13, w: 800, anchor: 'end', fill: '#b85f00' });
  v.pasang.forEach(([a, b], i) => { const x = x0 + (i / n) * L; s += garis(x, ya - 6, x, yb + 6, 'var(--line)', 1, PUTUS) + teks(x, ya - 10, a, { size: 12, w: 800 }) + teks(x, yb + 22, b, { size: 12, w: 800 }); });
  return s + '</svg>';
}

// ---------- prisma dan limas segi-n ----------
function bangunN(v: Extract<VisualP5, { type: 'bangunN' }>): string {
  const W = 260, cx = 130, R = 78, e = 0.32, h = 120, yb = 170, H = yb + R * e + 14, n = v.n;
  const dasar: Titik[] = Array.from({ length: n }, (_, i) => { const t = (2 * Math.PI * i) / n + Math.PI / 2 + 0.3; return [cx + R * Math.cos(t), yb + R * e * Math.sin(t)]; });
  const depan = (i: number) => Math.sin((2 * Math.PI * (i + 0.5)) / n + Math.PI / 2 + 0.3) > -0.05;
  let s = buka(W, H, v.jenis + ' alas segi ' + n);
  const sisi = (p: Titik[], i: number) => [p[i], p[(i + 1) % n]] as [Titik, Titik];
  for (let i = 0; i < n; i++) { const [p, q] = sisi(dasar, i); s += garis(p[0], p[1], q[0], q[1], 'var(--ink)', depan(i) ? 2.2 : 1.3, depan(i) ? '' : PUTUS); }
  if (v.jenis === 'prisma') {
    const atas = dasar.map(([x, y]) => [x, y - h] as Titik);
    s += '<polygon points="' + pts(atas) + '" fill="' + TERANG + '" stroke="var(--ink)" stroke-width="2.2"/>';
    dasar.forEach((p, i) => { const tampak = depan(i) || depan((i + n - 1) % n); s += garis(p[0], p[1], p[0], p[1] - h, 'var(--ink)', tampak ? 2.2 : 1.3, tampak ? '' : PUTUS); });
    [...dasar, ...atas].forEach((p) => { s += bulat(p[0], p[1], 3.5, MERAH, MERAH, 1); });
  } else {
    const P: Titik = [cx, yb - h - 20];
    dasar.forEach((p, i) => { const tampak = depan(i) || depan((i + n - 1) % n); s += garis(p[0], p[1], P[0], P[1], 'var(--ink)', tampak ? 2.2 : 1.3, tampak ? '' : PUTUS); });
    [...dasar, P].forEach((p) => { s += bulat(p[0], p[1], 3.5, MERAH, MERAH, 1); });
  }
  return s + '</svg>';
}

// ---------- bangun sebangun ----------
function sebangun(v: Extract<VisualP5, { type: 'sebangun' }>): string {
  const k = Math.min(110 / Math.max(v.b[0], v.a[0] + 1), 150 / Math.max(v.b[1], v.a[1]), 22), W = 316, gap = 56, base = 20 + Math.max(v.a[1], v.b[1]) * k;
  const x1 = 46, x2 = x1 + v.a[0] * k + gap, H = base + 30, warnaW = BIRU, warnaH = JINGGA;
  let s = buka(W, H, 'dua ' + (v.bentuk === 'pp' ? 'persegi panjang' : 'segitiga siku-siku'));
  const satu = (x: number, [w, h]: [number, number], [lw, lh]: [string, string]) => {
    const pw = w * k, ph = h * k;
    let t = v.bentuk === 'pp' ? kotak(x, base - ph, pw, ph, TERANG, 'var(--ink)', 2) : '<polygon points="' + pts([[x, base], [x + pw, base], [x, base - ph]]) + '" fill="' + TERANG + '" stroke="var(--ink)" stroke-width="2"/>' + kotak(x, base - 9, 9, 9, 'none', 'var(--ink)', 1.2);
    t += garis(x, base, x + pw, base, warnaW, 4) + garis(x, base, x, base - ph, warnaH, 4);
    t += teks(x + pw / 2, base + 20, lw, { size: 13, w: 800, fill: '#0b6f8c' }) + teks(x - 6, base - ph / 2 + 4, lh, { size: 13, w: 800, fill: '#b85f00', anchor: 'end' });
    return t;
  };
  s += satu(x1, v.a, v.la) + satu(x2, v.b, v.lb);
  return s.replace('viewBox="0 0 316', 'viewBox="0 0 ' + r1(Math.max(W, x2 + v.b[0] * k + 8))).replace('width="316"', 'width="' + r1(Math.max(W, x2 + v.b[0] * k + 8)) + '"') + '</svg>';
}
function bayangan(v: Extract<VisualP5, { type: 'bayangan' }>): string {
  const W = 316, base = 150;
  let s = buka(W, 180, 'tongkat dan bayangannya, ' + v.t2 + ' dan bayangannya') + garis(8, base, W - 8, base, 'var(--ink)', 2);
  const seg = (x: number, t: number, b: number, lt: string, lb: string, pohon: boolean) => {
    let r = '<polygon points="' + pts([[x, base], [x + b, base], [x, base - t]]) + '" fill="rgba(255,194,26,.25)" stroke="none"/>';
    r += garis(x, base - t, x + b, base, JINGGA, 1.6, PUTUS) + garis(x, base, x + b, base, '#555', 6);
    r += pohon ? garis(x, base, x, base - t, '#7a5400', 6) + bulat(x, base - t, 14, HIJAU, '#1f7d3e', 2) : garis(x, base, x, base - t, '#7a5400', 4);
    return r + teks(x - 8, base - t / 2 + 4, lt, { size: 13, w: 800, anchor: 'end' }) + teks(x + b / 2, base + 20, lb, { size: 13, w: 800 });
  };
  s += seg(46, 40, 56, v.t1, v.s1, false) + seg(170, 110, 130, v.t2, v.s2, true);
  return s + '</svg>';
}
function bersarang(v: Extract<VisualP5, { type: 'bersarang' }>): string {
  const A: Titik = [150, 16], B: Titik = [30, 196], C: Titik = [290, 196], t = 0.58, D: Titik = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t], E: Titik = [A[0] + (C[0] - A[0]) * t, A[1] + (C[1] - A[1]) * t];
  let s = buka(316, 226, 'segitiga ABC dengan DE sejajar BC') + '<polygon points="' + pts([A, B, C]) + '" fill="' + TERANG + '" stroke="var(--ink)" stroke-width="2.2"/>';
  s += '<polygon points="' + pts([A, D, E]) + '" fill="rgba(255,154,26,.3)" stroke="none"/>' + garis(D[0], D[1], E[0], E[1], JINGGA, 3) + garis(B[0], B[1], C[0], C[1], BIRU, 3);
  const L = (p: Titik, n: string, dx: number, dy: number) => teks(p[0] + dx, p[1] + dy, n, { size: 14, w: 800 });
  s += L(A, 'A', 0, -2) + L(B, 'B', -10, 16) + L(C, 'C', 10, 16) + L(D, 'D', -14, 4) + L(E, 'E', 14, 4);
  s += teks((A[0] + D[0]) / 2 - 12, (A[1] + D[1]) / 2 + 4, v.ad, { size: 12.5, w: 800, anchor: 'end' }) + teks((D[0] + B[0]) / 2 - 12, (D[1] + B[1]) / 2 + 4, v.db, { size: 12.5, w: 800, anchor: 'end' });
  s += teks((D[0] + E[0]) / 2, D[1] - 7, v.de, { size: 12.5, w: 800, fill: '#b85f00' }) + teks((B[0] + C[0]) / 2, B[1] + 20, v.bc, { size: 13, w: 800, fill: '#0b6f8c' });
  return s + '</svg>';
}

// ---------- segitiga kongruen ----------
function kongruen5(v: Extract<VisualP5, { type: 'kongruen5' }>): string {
  const [ab, , ca] = v.s, uA = v.u[0], k = 118 / Math.max(ab, ca * Math.cos(rad(uA)) + 1);
  const T1: Titik[] = [[0, 0], [ab * k, 0], [ca * k * Math.cos(rad(uA)), -ca * k * Math.sin(rad(uA))]];
  const hMax = Math.max(...T1.map((p) => -p[1])), base = 26 + hMax, W = 330;
  const t1 = T1.map(([x, y]) => [x + 22, y + base] as Titik), t2 = T1.map(([x, y]) => [W - 22 - x, y + base] as Titik);
  let s = buka(W, base + 34, 'dua segitiga dengan ukuran yang sama');
  for (const [t, nm] of [[t1, 'ABC'], [t2, 'KLM']] as [Titik[], string][]) {
    const pusat: Titik = [(t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3];
    s += '<polygon points="' + pts(t) + '" fill="' + TERANG + '" stroke="var(--ink)" stroke-width="2"/>';
    for (let i = 0; i < 3; i++) {
      const p = t[i], q = t[(i + 1) % 3];
      if (v.tampilS[i]) s += garis(p[0], p[1], q[0], q[1], JINGGA, 4) + labelSisi(p, q, pusat, v.s[i] + ' cm', '#b85f00');
      if (v.tampilU[i]) s += labelSudut(p, t[(i + 1) % 3], t[(i + 2) % 3], v.u[i] + '°', UNGU, 18);
      const dx = p[0] - pusat[0], dy = p[1] - pusat[1], L = Math.hypot(dx, dy);
      s += teks(p[0] + (dx / L) * 13, p[1] + (dy / L) * 13 + 5, nm[i], { size: 13, w: 800, fill: 'var(--muted)' });
    }
  }
  return s + '</svg>';
}

// ---------- sudut luar segitiga ----------
function segitigaLuar(v: Extract<VisualP5, { type: 'segitigaLuar' }>): string {
  const A: Titik = [30, 160], B: Titik = [118, 34], C: Titik = [220, 160], D: Titik = [310, 160];
  let s = buka(316, 190, 'segitiga dengan sudut luar') + '<polygon points="' + pts([A, B, C]) + '" fill="' + TERANG + '" stroke="var(--ink)" stroke-width="2.2"/>' + garis(C[0], C[1], D[0], D[1], 'var(--ink)', 2.2, PUTUS);
  s += labelSudut(A, C, B, v.a, BIRU) + labelSudut(B, A, C, v.b, BIRU);
  if (v.c) s += labelSudut(C, B, A, v.c, BIRU);
  s += labelSudut(C, D, B, v.luar, MERAH, 26);
  return s + teks(A[0] - 8, A[1] + 18, 'A', { size: 13, w: 800, fill: 'var(--muted)' }) + teks(B[0], B[1] - 8, 'B', { size: 13, w: 800, fill: 'var(--muted)' }) + teks(C[0], C[1] + 20, 'C', { size: 13, w: 800, fill: 'var(--muted)' }) + '</svg>';
}

// ---------- arah tiga angka (bearing) ----------
function bearing(v: Extract<VisualP5, { type: 'bearing' }>): string {
  const W = 300, cx = 150, cy = 130, R = 100;
  let s = buka(W, 262, v.label ? 'arah dari A ke B' : 'mata angin');
  const ujung = (d: number, r: number): Titik => [cx + r * Math.sin(rad(d)), cy - r * Math.cos(rad(d))];
  if (!v.label) {
    const nama = ['U', 'TL', 'T', 'Tg', 'S', 'BD', 'B', 'BL'];
    nama.forEach((n, i) => { const [x, y] = ujung(i * 45, R - 10), [tx, ty] = ujung(i * 45, R + 8); s += garis(cx, cy, x, y, i % 2 ? 'var(--muted)' : 'var(--ink)', i % 2 ? 1.5 : 2.5) + teks(tx, ty + 5, n, { size: 13, w: 800, fill: i ? 'var(--ink)' : MERAH }); });
    return s + bulat(cx, cy, 4, 'var(--ink)') + '</svg>';
  }
  s += panah(cx, cy, cx, cy - R, MERAH, 2.2) + teks(cx, cy - R - 8, 'U', { size: 14, w: 800, fill: MERAH });
  if (v.acuan === 'S') s += garis(cx, cy, cx, cy + R, 'var(--muted)', 1.6, PUTUS) + teks(cx, cy + R + 16, 'S', { size: 13, w: 800, fill: 'var(--muted)' });
  const Bp = ujung(v.sudut, R - 10);
  s += garis(cx, cy, Bp[0], Bp[1], BIRU, 3) + bulat(Bp[0], Bp[1], 5, BIRU) + teks(Bp[0] + (Bp[0] > cx ? 12 : -12), Bp[1] + 4, 'B', { size: 14, w: 800, fill: BIRU });
  const acuanDeg = v.acuan === 'U' ? 0 : 180, sel = ((v.sudut - acuanDeg + 540) % 360) - 180, a0 = 90 - acuanDeg, a1 = 90 - (acuanDeg + sel);
  s += busur(cx, cy, 40, Math.min(a0, a1), Math.max(a0, a1), UNGU, 2.6);
  const tengah = acuanDeg + sel / 2, [lx, ly] = ujung(tengah, 58);
  s += teks(lx, ly + 5, v.label, { size: 13, w: 800, fill: UNGU }) + bulat(cx, cy, 4, 'var(--ink)') + teks(cx - 12, cy + 16, 'A', { size: 14, w: 800 });
  return s + '</svg>';
}

// ---------- translasi ----------
function vektorGrid(v: Extract<VisualP5, { type: 'vektorGrid' }>): string {
  const M = v.maks, c = 22, x0 = 26, n = 2 * M, W = x0 * 2 + n * c, ox = x0 + M * c, X = (x: number) => ox + x * c, Y = (y: number) => ox - y * c;
  let s = buka(W, W, 'bidang koordinat dengan titik ' + v.nd);
  for (let i = 0; i <= n; i++) { const p = x0 + i * c; s += garis(p, x0, p, x0 + n * c, 'var(--line)', 1) + garis(x0, p, x0 + n * c, p, 'var(--line)', 1); }
  s += garis(x0 - 6, ox, x0 + n * c + 6, ox, 'var(--ink)', 2.2) + garis(ox, x0 - 6, ox, x0 + n * c + 6, 'var(--ink)', 2.2);
  for (let t = -M; t <= M; t += 2) if (t) s += teks(X(t), ox + 14, Z(t), { size: 10, w: 800, fill: 'var(--muted)' }) + teks(ox - 5, Y(t) + 4, Z(t), { size: 10, w: 800, fill: 'var(--muted)', anchor: 'end' });
  const [a, b] = v.dari, [p, q] = v.ke;
  if (a !== p || b !== q) s += panah(X(a), Y(b), X(p), Y(q), UNGU, 2.6) + bulat(X(p), Y(q), 5.5, JINGGA, '#fff', 1.5) + teks(X(p) + 9, Y(q) - 9, v.nk, { size: 13, w: 800, fill: '#b85f00', anchor: 'start' });
  s += bulat(X(a), Y(b), 5.5, BIRU, '#fff', 1.5) + teks(X(a) + 9, Y(b) - 9, v.nd, { size: 13, w: 800, fill: '#0b6f8c', anchor: 'start' });
  return s + '</svg>';
}

// ---------- data ----------
function populasi(v: Extract<VisualP5, { type: 'populasi' }>): string {
  const W = 316, per = 10, g = 26, x0 = 30, y0 = 18, pilih = new Set(v.pilih), rows = Math.ceil(v.n / per);
  let s = buka(W, y0 + rows * g + 24, 'populasi ' + v.n + ' orang dengan ' + v.pilih.length + ' orang sampel');
  for (let i = 0; i < v.n; i++) s += bulat(x0 + (i % per) * g, y0 + Math.floor(i / per) * g, 8, pilih.has(i) ? JINGGA : TERANG, pilih.has(i) ? '#b85f00' : BIRU, 1.4);
  s += bulat(x0, y0 + rows * g + 4, 6, JINGGA, '#b85f00', 1.4) + teks(x0 + 12, y0 + rows * g + 9, 'sampel', { size: 11, w: 800, anchor: 'start' }) + bulat(x0 + 90, y0 + rows * g + 4, 6, TERANG, BIRU, 1.4) + teks(x0 + 102, y0 + rows * g + 9, 'anggota populasi lain', { size: 11, w: 800, anchor: 'start' });
  return s + '</svg>';
}
function pieSudut(v: Extract<VisualP5, { type: 'pieSudut' }>): string {
  const W = 316, cx = 86, cy = 112, R = 80, warna = [BIRU, JINGGA, HIJAU, UNGU, '#e0478a'];
  let s = buka(W, 204, 'diagram lingkaran ' + v.judul + ': ' + v.bagian.map((b) => b.label + ' ' + b.sudut + ' derajat').join(', ')) + teks(W / 2, 16, v.judul, { size: 12.5, w: 800 }), a = 0;
  v.bagian.forEach((b, i) => {
    const a1 = a + rad(b.sudut), besar = b.sudut > 180 ? 1 : 0, p = (t: number, r = R) => [cx + r * Math.sin(t), cy - r * Math.cos(t)];
    const [x0, y0] = p(a), [x1, y1] = p(a1), [lx, ly] = p((a + a1) / 2, R * 0.62);
    s += '<path d="M' + cx + ' ' + cy + ' L' + r1(x0) + ' ' + r1(y0) + ' A' + R + ' ' + R + ' 0 ' + besar + ' 1 ' + r1(x1) + ' ' + r1(y1) + 'z" fill="' + warna[i % 5] + '" stroke="#fff" stroke-width="2.5"/>';
    if (b.sudut >= 25) s += teks(lx, ly + 4, b.sudut + '°', { size: 11.5, w: 800, fill: '#fff' });
    s += kotak(184, 44 + i * 34, 14, 14, warna[i % 5], 'none', 0, 3) + teks(204, 56 + i * 34, b.label, { size: 12, w: 800, anchor: 'start' }) + teks(204, 70 + i * 34, b.sudut + '°', { size: 11, w: 800, anchor: 'start', fill: 'var(--muted)' });
    a = a1;
  });
  return s + '</svg>';
}
function batangDaun(v: Extract<VisualP5, { type: 'batangDaun' }>): string {
  const W = 300, rh = 28, top = 50, x0 = 70, H = top + v.batang.length * rh + 34;
  let s = buka(W, H, 'diagram batang-daun ' + v.judul) + teks(W / 2, 16, v.judul, { size: 12.5, w: 800 });
  s += teks(x0 - 14, 40, 'Batang', { size: 12, w: 800, anchor: 'end', fill: 'var(--muted)' }) + teks(x0 + 12, 40, 'Daun', { size: 12, w: 800, anchor: 'start', fill: 'var(--muted)' }) + garis(x0, 26, x0, top + v.batang.length * rh - 6, 'var(--ink)', 2.4);
  v.batang.forEach((b, i) => {
    const y = top + i * rh + 12;
    s += teks(x0 - 14, y, b, { size: 15, w: 800, anchor: 'end' });
    v.daun[i].forEach((d, j) => { s += teks(x0 + 16 + j * 19, y, d, { size: 15, w: 700, anchor: 'start' }); });
  });
  return s + teks(W / 2, H - 10, 'Kunci: 2 | 5 artinya 25', { size: 11.5, w: 800, fill: 'var(--muted)' }) + '</svg>';
}
function gridDadu(v: Extract<VisualP5, { type: 'gridDadu' }>): string {
  const nk = v.kolom.length, nb = v.baris.length, cw = Math.min(42, 290 / (nk + 1)), rh = 30, W = (nk + 1) * cw + 4, H = (nb + 1) * rh + 4;
  let s = buka(W, H, 'tabel semua hasil yang mungkin');
  s += kotak(2, 2, cw, rh, TERANG, 'var(--sea)', 1.2);
  v.kolom.forEach((k, j) => { s += kotak(2 + (j + 1) * cw, 2, cw, rh, TERANG, 'var(--sea)', 1.2) + teks(2 + (j + 1.5) * cw, 22, k, { size: 13, w: 800 }); });
  v.baris.forEach((b, i) => {
    s += kotak(2, 2 + (i + 1) * rh, cw, rh, TERANG, 'var(--sea)', 1.2) + teks(2 + cw / 2, 22 + (i + 1) * rh, b, { size: 13, w: 800 });
    v.isi[i].forEach((t, j) => { s += kotak(2 + (j + 1) * cw, 2 + (i + 1) * rh, cw, rh, 'var(--card)', 'var(--sea)', 1) + teks(2 + (j + 1.5) * cw, 22 + (i + 1) * rh, t, { size: t.length > 3 ? 10 : 12.5, w: 700 }); });
  });
  return s + '</svg>';
}

export function visualP5(v: VisualP5): string {
  switch (v.type) {
    case 'batangPersen': return batangPersen(v);
    case 'panah': return panahRelasi(v);
    case 'tabel5': return tabel5(v);
    case 'grafik5': return grafik5(v);
    case 'grafikBiaya': return grafikBiaya(v);
    case 'garisPtd': return garisPtd(v);
    case 'prisma': return prisma(v);
    case 'jaringPrisma': return jaringPrisma(v);
    case 'tabung': return tabung(v);
    case 'skalaKotak': return skalaKotak(v);
    case 'garisGanda': return garisGanda(v);
    case 'bangunN': return bangunN(v);
    case 'sebangun': return sebangun(v);
    case 'bayangan': return bayangan(v);
    case 'bersarang': return bersarang(v);
    case 'kongruen5': return kongruen5(v);
    case 'segitigaLuar': return segitigaLuar(v);
    case 'bearing': return bearing(v);
    case 'vektorGrid': return vektorGrid(v);
    case 'populasi': return populasi(v);
    case 'pieSudut': return pieSudut(v);
    case 'batangDaun': return batangDaun(v);
    case 'gridDadu': return gridDadu(v);
  }
  return '';
}
