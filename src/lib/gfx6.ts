/* Gambar SVG untuk Pulau 6 (Kota Pythagoras). Dipanggil dari gfx.ts lewat visualP6.
   Semua gambar milik aplikasi; teks dari mesin soal di-escape. Lebar gambar paling banyak sekitar 340, supaya terbaca di layar ponsel. */
import type { Titik } from './pulau2.ts';
import { fmtN } from './pulau2.ts';
import type { VisualP6 } from './pulau6.ts';
import { bersumbu, namaXY, ujung } from './sumbu.ts';

type V<K extends VisualP6['type']> = Extract<VisualP6, { type: K }>;
const esc = (s: unknown): string => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } as Record<string, string>)[c]);
const r1 = (x: number) => Math.round(x * 10) / 10;
const buka = (w: number, h: number, label: string) => '<svg viewBox="0 0 ' + r1(w) + ' ' + r1(h) + '" width="' + r1(w) + '" role="img" aria-label="' + esc(label) + '">';
const teks = (x: number, y: number, t: string | number, o: { size?: number; w?: number; fill?: string; anchor?: string } = {}) =>
  '<text x="' + r1(x) + '" y="' + r1(y) + '" text-anchor="' + (o.anchor || 'middle') + '" font-size="' + (o.size || 13) + '" font-weight="' + (o.w || 800) + '" fill="' + (o.fill || 'var(--ink)') + '">' + esc(t) + '</text>';
/** Teks dengan latar kartu, supaya terbaca di atas gambar. */
const label = (x: number, y: number, t: string, fill = 'var(--ink)', size = 13) => (t ? '<rect x="' + r1(x - t.length * size * 0.3 - 4) + '" y="' + r1(y - size * 0.95) + '" width="' + r1(t.length * size * 0.6 + 8) + '" height="' + r1(size * 1.35) + '" rx="4" fill="var(--card)" opacity=".92"/>' + teks(x, y, t, { size, fill }) : '');
const garis = (x1: number, y1: number, x2: number, y2: number, st = 'var(--ink)', w = 2, extra = '') => '<line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '" stroke="' + st + '" stroke-width="' + w + '"' + extra + '/>';
const kotak = (x: number, y: number, w: number, h: number, fill: string, st = 'var(--ink)', sw = 1.5, rx = 0, extra = '') => '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="' + rx + '" fill="' + fill + '" stroke="' + st + '" stroke-width="' + sw + '"' + extra + '/>';
const pts = (p: Titik[]) => p.map((q) => r1(q[0]) + ',' + r1(q[1])).join(' ');
const poli = (p: Titik[], fill: string, st = 'var(--ink)', sw = 2, extra = '') => '<polygon points="' + pts(p) + '" fill="' + fill + '" stroke="' + st + '" stroke-width="' + sw + '" stroke-linejoin="round"' + extra + '/>';
const bulat = (x: number, y: number, r: number, fill: string, st = 'var(--ink)', sw = 1.5) => '<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(r) + '" fill="' + fill + '" stroke="' + st + '" stroke-width="' + sw + '"/>';
const PUTUS = ' stroke-dasharray="5 4"';
const TERANG = 'rgba(28,163,204,.18)', TERANG_J = 'rgba(255,154,26,.25)', TERANG_H = 'rgba(53,164,87,.22)';
const BIRU = '#1ca3cc', JINGGA = '#ff9a1a', HIJAU = '#35a457', UNGU = 'var(--g-ungu,#7a48cf)', MERAH = '#e04e2b', COKLAT = 'var(--g-coklat,#a85500)', LAUT = 'var(--g-laut,#0b6f8c)';
const WARNA: Record<string, string> = { merah: '#e04e2b', biru: '#1ca3cc', kuning: '#ffc21a', hijau: '#35a457' };
const rad = (d: number) => (d * Math.PI) / 180;
const Z = (n: number) => fmtN(n);
/** Tanda siku-siku di titik p, menghadap ke arah q1 dan q2. */
function siku(p: Titik, q1: Titik, q2: Titik, u = 11): string {
  const f = (q: Titik) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [((q[0] - p[0]) / L) * u, ((q[1] - p[1]) / L) * u]; }, a = f(q1), b = f(q2);
  return '<path d="M' + r1(p[0] + a[0]) + ' ' + r1(p[1] + a[1]) + ' l' + r1(b[0]) + ' ' + r1(b[1]) + ' l' + r1(-a[0]) + ' ' + r1(-a[1]) + '" fill="none" stroke="' + MERAH + '" stroke-width="2"/>';
}

// ---------- garis bilangan dengan akar ----------
function garisAkar(v: V<'garisAkar'>): string {
  const p = v.pangkat ?? 2, W = 316, x0 = 44, x1 = 272, y = 58, a = v.lo ** p, b = v.hi ** p, X = (n: number) => x0 + ((n - a) / (b - a)) * (x1 - x0), ak = p === 3 ? '³√' : '√', xn = X(v.N);
  let s = buka(W, 104, 'garis bilangan dari ' + ak + a + ' sampai ' + ak + b) + garis(x0 - 22, y, x1 + 22, y, 'var(--ink)', 2.5);
  for (const n of [a, b]) s += garis(X(n), y - 9, X(n), y + 9, 'var(--ink)', 2.5) + teks(X(n), y + 28, n, { size: 14 }) + teks(X(n), y - 18, ak + n, { size: 13, fill: 'var(--muted)' });
  const tx = Math.max(x0 + 30, Math.min(x1 - 30, xn));
  return s + bulat(xn, y, 6, MERAH, '#fff', 2) + teks(tx, y - 34, ak + v.N, { size: 14, fill: MERAH }) + garis(tx, y - 30, xn, y - 8, MERAH, 1.2) + teks(tx, y + 28, v.N, { size: 14, fill: MERAH }) + '</svg>';
}

// ---------- segitiga siku-siku dan persegi pada sisinya ----------
function pitago(v: V<'pitago'>): string {
  if (v.persegi) {
    const k = 84 / Math.max(v.a, v.b), a = Math.max(40, v.a * k), b = Math.max(40, v.b * k), W = 330;
    // Siku di C; a mendatar ke kanan, b tegak ke atas. Persegi c berada di sisi miring.
    const kiri = b, C: Titik = [0, 0], A: Titik = [a, 0], B: Titik = [0, -b], D: Titik = [a + b, -a], E: Titik = [b, -a - b];
    const lebar = kiri + a + b, tinggi = 2 * a + b, m = Math.min(1, 300 / lebar, 300 / tinggi), dx = (W - lebar * m) / 2 + kiri * m, dy = 12 + (a + b) * m, T = (p: Titik): Titik => [dx + p[0] * m, dy + p[1] * m], mid = (...p: Titik[]): Titik => T([p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length]);
    const Pa: Titik[] = [C, A, [a, a], [0, a]], Pb: Titik[] = [C, B, [-b, -b], [-b, 0]], Pc: Titik[] = [A, D, E, B];
    let s = buka(W, 24 + tinggi * m, 'segitiga siku-siku dengan persegi pada setiap sisinya');
    s += poli(Pa.map(T), TERANG) + poli(Pb.map(T), TERANG_J) + poli(Pc.map(T), TERANG_H) + poli([C, A, B].map(T), 'var(--card)', 'var(--ink)', 2.6) + siku(T(C), T(A), T(B));
    const L = (p: Titik[], t: string, w: string) => { const [x, y] = mid(...p); return teks(x, y + 5, t, { size: t === '?' ? 20 : 13, fill: t === '?' ? MERAH : w }); };
    return s + L(Pa, v.la, LAUT) + L(Pb, v.lb, COKLAT) + L(Pc, v.lc, 'var(--ok)') + '</svg>';
  }
  const k = Math.min(190 / v.a, 150 / v.b, 60), a = Math.max(46, v.a * k), b = Math.max(46, v.b * k), x0 = 82, y0 = 18 + b, W = Math.max(x0 + a + 40, 240);
  const C: Titik = [x0, y0], A: Titik = [x0 + a, y0], B: Titik = [x0, y0 - b], q = (t: string) => (t === '?' ? MERAH : 'var(--ink)'), n = Math.hypot(a, b);
  let s = buka(W, y0 + 34, 'segitiga siku-siku dengan sisi ' + v.la + ', ' + v.lb + ', dan sisi miring ' + v.lc) + poli([C, A, B], TERANG, 'var(--ink)', 2.6) + siku(C, A, B);
  s += teks(x0 + a / 2, y0 + 22, v.la, { size: 14, fill: q(v.la) }) + teks(x0 - 9, y0 - b / 2 + 5, v.lb, { size: 14, anchor: 'end', fill: q(v.lb) });
  return s + teks(x0 + a / 2 + (b / n) * 12 + 2, y0 - b / 2 - (a / n) * 12, v.lc, { size: 14, anchor: 'start', fill: q(v.lc) }) + '</svg>';
}
function tangga6(v: V<'tangga6'>): string {
  const k = Math.min(150 / v.t, 150 / v.d), d = Math.max(44, v.d * k), t = Math.max(50, v.t * k), x0 = 230, y0 = 24 + t, W = 316, n = Math.hypot(d, t);
  let s = buka(W, y0 + 40, 'tangga bersandar di dinding') + kotak(x0, 8, 26, y0 - 8, '#e7b98a', '#8a5528', 1.5);
  for (let y = 20; y < y0 - 6; y += 16) s += garis(x0, y, x0 + 26, y, '#8a5528', 0.8);
  s += garis(20, y0, W - 20, y0, 'var(--ink)', 2.5);
  const A: Titik = [x0 - d, y0], B: Titik = [x0, y0 - t], nx = (t / n) * 5, ny = (d / n) * 5, ln = (o: number) => garis(A[0] + nx * o, A[1] + ny * o, B[0] + nx * o, B[1] + ny * o, '#7a5400', 3);
  s += ln(-1) + ln(0.6);
  for (let i = 1; i < 9; i++) { const u = i / 9, x = A[0] + d * u, y = A[1] - t * u; s += garis(x - nx, y - ny, x + nx * 0.6, y + ny * 0.6, '#7a5400', 2.2); }
  const q = (l: string) => (l === '?' ? MERAH : 'var(--ink)');
  s += siku([x0, y0], [x0 - 20, y0], [x0, y0 - 20]) + teks(x0 - d / 2, y0 + 22, v.ld, { size: 14, fill: q(v.ld) }) + teks(x0 + 34, y0 - t / 2 + 5, v.lt, { size: 14, anchor: 'start', fill: q(v.lt) });
  return s + teks(x0 - d / 2 - (t / n) * 16, y0 - t / 2 - (d / n) * 12, v.ll, { size: 14, anchor: 'end', fill: q(v.ll) }) + '</svg>';
}
function pp6(v: V<'pp6'>): string {
  const k = Math.min(220 / v.p, 150 / v.l), p = v.p * k, l = Math.max(46, v.l * k), x0 = 78, y0 = 12, W = Math.max(x0 + p + 16, 240), q = (t: string) => (t === '?' ? MERAH : 'var(--ink)');
  let s = buka(W, y0 + l + 32, 'persegi panjang dengan diagonal') + kotak(x0, y0, p, l, TERANG, 'var(--ink)', 2.5) + garis(x0, y0 + l, x0 + p, y0, JINGGA, 3.5) + siku([x0, y0 + l].map((c, i) => (i ? c : c + p)), [x0, y0 + l], [x0 + p, y0]);
  return s + teks(x0 + p / 2, y0 + l + 22, v.lp, { size: 14, fill: q(v.lp) }) + teks(x0 - 8, y0 + l / 2 + 5, v.ll, { size: 14, anchor: 'end', fill: q(v.ll) }) + label(x0 + p / 2, y0 + l / 2 + 5, v.ld, q(v.ld), 14) + '</svg>';
}
function rute6(v: V<'rute6'>): string {
  const ax = Math.abs(v.dx), ay = Math.abs(v.dy), k = Math.min(170 / ax, 150 / ay), w = Math.max(46, ax * k), h = Math.max(46, ay * k), W = 316, sx = Math.sign(v.dx), sy = -Math.sign(v.dy);
  const x0 = W / 2 - (sx * w) / 2 - 14, y0 = sy < 0 ? 24 + h : 24, A: Titik = [x0, y0], B: Titik = [x0 + sx * w, y0], C: Titik = [x0 + sx * w, y0 + sy * h], H = 24 + h + 30;
  let s = buka(W, H, 'rute mendatar lalu tegak lurus') + garis(A[0], A[1], B[0], B[1], BIRU, 4) + garis(B[0], B[1], C[0], C[1], JINGGA, 4) + garis(A[0], A[1], C[0], C[1], MERAH, 2.5, PUTUS) + siku(B, A, C);
  s += bulat(A[0], A[1], 6, HIJAU, '#fff', 2) + bulat(C[0], C[1], 6, MERAH, '#fff', 2) + teks((A[0] + B[0]) / 2, y0 + (sy < 0 ? 20 : -9), v.lx, { size: 13, fill: LAUT }) + teks(B[0] + sx * 9, (B[1] + C[1]) / 2 + 5, v.ly, { size: 13, anchor: sx > 0 ? 'start' : 'end', fill: COKLAT });
  s += label((A[0] + C[0]) / 2, (A[1] + C[1]) / 2 + 5, v.ld, MERAH, 15) + teks(A[0] - sx * 10, A[1] + (sy < 0 ? 16 : -8), 'awal', { size: 11, fill: 'var(--muted)', anchor: sx > 0 ? 'end' : 'start' });
  const cx = W - 22; // penunjuk arah utara
  return s + garis(cx, 40, cx, 16, 'var(--ink)', 2) + '<path d="M' + cx + ' 10 l-5 9 h10z" fill="var(--ink)"/>' + teks(cx, 54, 'U', { size: 11 }) + '</svg>';
}
function balok6(v: V<'balok6'>): string {
  const k = Math.min(150 / (v.p + 0.5 * v.l), 130 / (v.t + 0.4 * v.l)), p = Math.max(40, v.p * k), t = Math.max(30, v.t * k), dx = Math.max(22, 0.5 * v.l * k), dy = Math.max(16, 0.4 * v.l * k), x0 = 60, y0 = 12 + dy + t, W = Math.max(300, x0 + p + dx + 60);
  const A: Titik = [x0, y0], B: Titik = [x0 + p, y0], g = (q: Titik): Titik => [q[0] + dx, q[1] - dy], n = (q: Titik): Titik => [q[0], q[1] - t], C = g(B), D = g(A), G = n(C);
  let s = buka(W, y0 + 30, 'kotak ' + v.p + ' × ' + v.l + ' × ' + v.t) + poli([A, B, C, D], TERANG, 'none', 0);
  for (const [a, b] of [[D, A], [D, C], [D, n(D)]]) s += garis(a[0], a[1], b[0], b[1], 'var(--muted)', 1.5, PUTUS);
  for (const [a, b] of [[A, B], [B, C], [A, n(A)], [B, n(B)], [C, G], [n(A), n(B)], [n(B), G], [G, n(D)], [n(D), n(A)]]) s += garis(a[0], a[1], b[0], b[1], 'var(--ink)', 2.2);
  if (v.lalas) s += garis(A[0], A[1], C[0], C[1], BIRU, 2.4) + siku(C, A, G, 8);
  s += garis(A[0], A[1], G[0], G[1], MERAH, 3.4) + label((A[0] + G[0]) / 2, (A[1] + G[1]) / 2 + 4, v.ld, MERAH, 15);
  return s + teks(x0 + p / 2, y0 + 20, v.p + ' cm') + teks(x0 + p + dx / 2 + 8, y0 - dy / 2 + 14, v.l + ' cm', { anchor: 'start' }) + teks(x0 - 7, y0 - t / 2 + 5, v.t + ' cm', { anchor: 'end' }) + '</svg>';
}

// ---------- bidang Kartesius ----------
function kartesius6(v: V<'kartesius6'>): string {
  const M = v.maks, c = M > 6 ? 20 : 22, x0 = 26, n = 2 * M, W = x0 * 2 + n * c, ox = x0 + M * c, oy = ox, X = (x: number) => ox + x * c, Y = (y: number) => oy - y * c;
  let s = buka(W, W, 'bidang Kartesius');
  for (let i = 0; i <= n; i++) { const p = x0 + i * c; s += garis(p, x0, p, x0 + n * c, 'var(--line)', 1) + garis(x0, p, x0 + n * c, p, 'var(--line)', 1); }
  s += garis(x0 - 6, oy, x0 + n * c + 6, oy, 'var(--ink)', 2.2) + garis(ox, x0 - 6, ox, x0 + n * c + 6, 'var(--ink)', 2.2);
  for (let t = -M + (M % 2); t <= M; t += 2) if (t) s += teks(X(t), oy + 14, Z(t), { size: 10, fill: 'var(--muted)' }) + teks(ox - 5, Y(t) + 4, Z(t), { size: 10, fill: 'var(--muted)', anchor: 'end' });
  s += namaXY(x0 + n * c + 14, oy, ox, x0 - 14);
  for (const b of v.bangun ?? []) s += poli(b.titik.map(([x, y]) => [X(x), Y(y)]), b.hasil ? TERANG_J : TERANG, b.hasil ? JINGGA : BIRU, 2.6) + b.titik.map(([x, y]) => bulat(X(x), Y(y), 3, b.hasil ? JINGGA : BIRU, '#fff', 1)).join('');
  (v.garis ?? []).forEach((g, i) => {
    // a·x + b·y = c, dipotong di tepi kotak
    const w = [BIRU, JINGGA][i % 2], p: Titik[] = [];
    for (const x of [-M, M]) if (g.b) { const y = (g.c - g.a * x) / g.b; if (Math.abs(y) <= M + 1e-9) p.push([x, y]); }
    for (const y of [-M, M]) if (g.a) { const x = (g.c - g.b * y) / g.a; if (Math.abs(x) <= M + 1e-9 && !p.some((q) => Math.abs(q[0] - x) < 1e-6 && Math.abs(q[1] - y) < 1e-6)) p.push([x, y]); }
    if (p.length < 2) return;
    const [A, B] = p, cermin = !!g.label;
    s += garis(X(A[0]), Y(A[1]), X(B[0]), Y(B[1]), cermin ? UNGU : w, 3, cermin ? ' stroke-dasharray="8 5"' : '');
    if (g.label) { const at = !g.b ? [X(B[0]), x0 + n * c + 18] : !g.a ? [(v.titik ?? []).some((t) => t.x < 5 - M && Math.abs(t.y - B[1]) < 3) ? x0 + n * c - 30 : x0 + 30, Y(B[1]) - 8] : [X(g.a * g.b < 0 ? M - 1.4 : -M + 1.4), Y(M - 1.4) - 10]; s += label(at[0], at[1], g.label, UNGU, 12); }
  });
  for (const u of v.ruas ?? []) { const w = u.warna === 1 ? UNGU : JINGGA; s += garis(X(u.dari[0]), Y(u.dari[1]), X(u.ke[0]), Y(u.ke[1]), w, 2.8, u.putus ? PUTUS : ''); if (u.label && u.label !== '0') s += label((X(u.dari[0]) + X(u.ke[0])) / 2, (Y(u.dari[1]) + Y(u.ke[1])) / 2 + 4, u.label, w, 13); }
  for (const t of v.titik ?? []) if (Math.abs(t.x) <= M && Math.abs(t.y) <= M) s += bulat(X(t.x), Y(t.y), 5.5, t.hasil ? JINGGA : MERAH, '#fff', 1.6) + (t.n ? label(X(t.x) + 13, Y(t.y) - 9, t.n, t.hasil ? COKLAT : MERAH, 13) : '');
  return s + '</svg>';
}
function kurva6(v: V<'kurva6'>): string {
  const lo = Math.min(-2, v.a - 1), hi = Math.max(v.a + 9, 6), cx = 30, sy = 210 / (hi - lo), W = 290, ox = W / 2, X = (x: number) => ox + x * cx, Y = (y: number) => 22 + (hi - y) * sy, H = Y(lo) + 12, lkh = hi - lo > 14 ? 2 : 1;
  let s = buka(W, H, 'grafik kuadrat');
  for (let x = -4; x <= 4; x++) s += garis(X(x), Y(hi), X(x), Y(lo), 'var(--line)', 1) + (x ? teks(X(x), Y(0) + 13, Z(x), { size: 10, fill: 'var(--muted)' }) : '');
  for (let y = Math.ceil(lo); y <= hi; y++) if (y % lkh === 0) s += garis(X(-4), Y(y), X(4), Y(y), 'var(--line)', 1) + (y && Math.abs(y) % 2 === 0 ? teks(ox - 5, Y(y) + 4, Z(y), { size: 10, fill: 'var(--muted)', anchor: 'end' }) : '');
  s += garis(X(-4) - 6, Y(0), X(4) + 6, Y(0), 'var(--ink)', 2) + garis(ox, Y(hi) - 6, ox, Y(lo), 'var(--ink)', 2) + namaXY(X(4) + 16, Y(0), ox, Y(hi) - 16);
  const xm = Math.min(4, Math.sqrt(hi - v.a)), p: Titik[] = Array.from({ length: 41 }, (_, i) => { const x = -xm + (2 * xm * i) / 40; return [X(x), Y(x * x + v.a)]; });
  s += '<polyline points="' + pts(p) + '" fill="none" stroke="' + BIRU + '" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/>';
  if (v.puncak) s += bulat(ox, Y(v.a), 5.5, MERAH, '#fff', 1.6);
  return s + '</svg>';
}

// ---------- lingkaran dan juring ----------
function juring6(v: V<'juring6'>): string {
  const R = 78, W = 250, cx = 125, cy = 92, P = (d: number): Titik => [cx + R * Math.cos(rad(d)), cy - R * Math.sin(rad(d))], [x1, y1] = P(v.sudut), besar = v.sudut > 180 ? 1 : 0;
  let s = buka(W, 184, v.sudut === 360 ? 'lingkaran' : 'juring dengan sudut ' + v.sudut + ' derajat') + bulat(cx, cy, R, v.sudut === 360 ? TERANG : 'var(--card)', 'var(--ink)', 2);
  if (v.sudut === 360) {
    const dm = v.r.startsWith('d');
    return s + garis(dm ? cx - R : cx, cy, cx + R, cy, MERAH, 2.8) + bulat(cx, cy, 3.5, 'var(--ink)') + label(dm ? cx : cx + R / 2, cy - 9, v.r, MERAH, 13) + '</svg>';
  }
  s += '<path d="M' + cx + ' ' + cy + ' L' + r1(cx + R) + ' ' + cy + ' A' + R + ' ' + R + ' 0 ' + besar + ' 0 ' + r1(x1) + ' ' + r1(y1) + 'z" fill="' + TERANG_J + '" stroke="' + JINGGA + '" stroke-width="2.4" stroke-linejoin="round"/>';
  if (v.sorot === 'busur') s += '<path d="M' + r1(cx + R) + ' ' + cy + ' A' + R + ' ' + R + ' 0 ' + besar + ' 0 ' + r1(x1) + ' ' + r1(y1) + '" fill="none" stroke="' + MERAH + '" stroke-width="5.5" stroke-linecap="round"/>';
  const a = v.sudut / 2, rl = v.sudut < 50 ? 50 : 34;
  s += bulat(cx, cy, 3, 'var(--ink)') + (v.label ? teks(cx + rl * Math.cos(rad(a)), cy - rl * Math.sin(rad(a)) + 5, v.label, { size: 13, fill: COKLAT }) : '');
  return s + (v.r ? label(cx + R / 2 + 4, cy + 17, v.r, LAUT, 12.5) : '') + '</svg>';
}

// ---------- limas, kerucut, bola ----------
function dasarLimas(cx: number, y: number, w: number): Titik[] { const d = w * 0.34, g = w * 0.32; return [[cx - w / 2 - g / 2, y], [cx + w / 2 - g / 2, y], [cx + w / 2 + g / 2, y - d], [cx - w / 2 + g / 2, y - d]]; }
function badanLimas(b: Titik[], P: Titik): string {
  let s = poli([b[0], b[1], P], BIRU, 'var(--ink)', 2.2, ' fill-opacity=".55"') + poli([b[1], b[2], P], '#1083a6', 'var(--ink)', 2.2, ' fill-opacity=".6"');
  for (const [p, q] of [[b[3], b[0]], [b[3], b[2]], [b[3], P]]) s += garis(p[0], p[1], q[0], q[1], 'var(--ink)', 1.4, PUTUS);
  return s;
}
const rataT = (...p: Titik[]): Titik => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
function limas6(v: V<'limas6'>): string {
  const W = 310, w = 128, h = Math.max(80, Math.min(170, w * v.rasio)), y = 34 + h + 24, cx = 140, b = dasarLimas(cx, y, w), O = rataT(...b), P: Titik = [O[0], O[1] - h];
  let s = buka(W, y + 32, 'limas dengan alas persegi') + badanLimas(b, P) + teks((b[0][0] + b[1][0]) / 2, y + 20, v.s, { size: 13 });
  const M = rataT(b[1], b[2]);
  if (v.t) s += garis(O[0], O[1], P[0], P[1], MERAH, 2.6, PUTUS) + label(O[0] - 26, O[1] - h * 0.32, v.t, MERAH, 12.5);
  if (v.bantu && v.t) s += garis(O[0], O[1], M[0], M[1], MERAH, 2.2, PUTUS) + siku(O, M, P, 9);
  if (v.m) s += garis(M[0], M[1], P[0], P[1], JINGGA, 3) + label((M[0] + P[0]) / 2 + 34, (M[1] + P[1]) / 2, v.m, v.m === '?' ? MERAH : COKLAT, 12.5);
  return s + '</svg>';
}
function kerucut6(v: V<'kerucut6'>): string {
  const h = Math.max(80, Math.min(180, 62 * v.rasio)), R = Math.max(26, Math.min(66, h / v.rasio)), e = R * 0.3, cx = Math.max(130, v.t ? R + 22 + (v.t.length + 4) * 7.8 : 0), W = cx + 170, y = 22 + h, T: Titik = [cx, y - h], q = (t: string) => (t === '?' ? MERAH : 'var(--ink)');
  let s = buka(W, y + e + 32, 'kerucut') + '<path d="M' + r1(cx - R) + ' ' + r1(y) + ' L' + cx + ' ' + r1(T[1]) + ' L' + r1(cx + R) + ' ' + r1(y) + ' A' + r1(R) + ' ' + r1(e) + ' 0 0 1 ' + r1(cx - R) + ' ' + r1(y) + 'z" fill="' + BIRU + '" fill-opacity=".6" stroke="var(--ink)" stroke-width="2.2" stroke-linejoin="round"/>';
  s += '<path d="M' + r1(cx - R) + ' ' + r1(y) + ' A' + r1(R) + ' ' + r1(e) + ' 0 0 1 ' + r1(cx + R) + ' ' + r1(y) + '" fill="none" stroke="var(--ink)" stroke-width="1.4"' + PUTUS + '/>' + garis(cx, y, cx + R, y, MERAH, 2.6) + bulat(cx, y, 3, 'var(--ink)');
  s += teks(cx, y + e + 22, 'r = ' + v.r, { size: 13, fill: MERAH });
  if (v.t) s += garis(cx, y, cx, T[1], MERAH, 2.4, PUTUS) + siku([cx, y], [cx + R, y], T, 9) + garis(cx - R - 12, y, cx - R - 12, T[1], 'var(--muted)', 1.2) + teks(cx - R - 18, y - h / 2 + 4, 't = ' + v.t, { size: 13, anchor: 'end', fill: q(v.t) });
  if (v.s) s += garis(cx + R, y, cx, T[1], JINGGA, 3.2) + teks(cx + R / 2 + 12, y - h / 2, 's = ' + v.s, { size: 13, anchor: 'start', fill: v.s === '?' ? MERAH : COKLAT });
  return s + '</svg>';
}
function bola6(v: V<'bola6'>): string {
  const R = 68, W = 240, cx = 120, dm = v.r.startsWith('d');
  if (v.setengah) {
    const y = 40, e = 16;
    let s = buka(W, 128, 'setengah bola') + '<path d="M' + (cx - R) + ' ' + y + ' A' + R + ' ' + R + ' 0 0 0 ' + (cx + R) + ' ' + y + '" fill="' + BIRU + '" fill-opacity=".6" stroke="var(--ink)" stroke-width="2.2"/><ellipse cx="' + cx + '" cy="' + y + '" rx="' + R + '" ry="' + e + '" fill="#9fe0f2" stroke="var(--ink)" stroke-width="2.2"/>';
    return s + garis(cx, y, cx + R, y, MERAH, 2.6) + bulat(cx, y, 3, '#07303f') + teks(cx, 16, v.r, { size: 13, fill: MERAH }) + '</svg>';
  }
  let s = buka(W, 158, 'bola') + bulat(cx, 78, R, 'rgba(28,163,204,.5)', 'var(--ink)', 2.2) + '<path d="M' + (cx - R) + ' 78 a' + R + ' 20 0 0 0 ' + 2 * R + ' 0" fill="none" stroke="var(--ink)" stroke-width="1.8"/><path d="M' + (cx - R) + ' 78 a' + R + ' 20 0 0 1 ' + 2 * R + ' 0" fill="none" stroke="var(--ink)" stroke-width="1.3"' + PUTUS + '/>';
  return s + garis(dm ? cx - R : cx, 78, cx + R, 78, MERAH, 2.8) + bulat(cx, 78, 3.5, 'var(--ink)') + label(cx + (dm ? 0 : 16), 60, v.r, MERAH, 13) + '</svg>';
}
function gabung6(v: V<'gabung6'>): string {
  const W = 310, cx = 130, w = 100, h1 = Math.max(50, Math.min(140, w * v.rasio1)), h2 = v.jenis === 'tabungBola' ? w / 2 : Math.max(38, Math.min(110, w * v.rasio2)), top = 14 + h2, y = top + h1 + (v.jenis === 'balokLimas' ? 34 : 0);
  if (v.jenis === 'balokLimas') {
    const b = dasarLimas(cx, y, w), a = b.map(([x, z]) => [x, z - h1] as Titik), O = rataT(...a), P: Titik = [O[0], O[1] - h2 - 6];
    let s = buka(W, y + 30, 'balok dengan atap limas') + poli([b[0], b[1], a[1], a[0]], '#ffd9a0', 'var(--ink)', 2.2) + poli([b[1], b[2], a[2], a[1]], '#e7b98a', 'var(--ink)', 2.2) + poli([a[0], a[1], P], MERAH, 'var(--ink)', 2.2, ' fill-opacity=".85"') + poli([a[1], a[2], P], '#a83418', 'var(--ink)', 2.2, ' fill-opacity=".9"');
    s += teks((b[0][0] + b[1][0]) / 2, y + 19, v.bawah) + teks(b[0][0] - 8, y - h1 / 2 + 4, v.t1, { anchor: 'end' });
    if (v.t2) { const xr = b[2][0] + 14; s += garis(xr, O[1], xr, P[1], 'var(--muted)', 1.4) + garis(xr - 4, O[1], xr + 4, O[1], 'var(--muted)', 1.4) + garis(xr - 4, P[1], xr + 4, P[1], 'var(--muted)', 1.4) + teks(xr + 7, (O[1] + P[1]) / 2 + 4, v.t2, { anchor: 'start', fill: MERAH }); }
    if (v.m) { const M = rataT(a[1], a[2]), K = rataT(a[2], P); s += garis(M[0], M[1], P[0], P[1], '#ffc21a', 3) + teks(K[0] + 9, K[1] - 2, v.m, { anchor: 'start', fill: COKLAT }); }
    return s + '</svg>';
  }
  const R = w / 2, e = R * 0.3;
  let s = buka(W, y + e + 32, v.jenis === 'tabungKerucut' ? 'tabung dengan kerucut di atasnya' : 'tabung dengan setengah bola di atasnya');
  s += '<path d="M' + (cx - R) + ' ' + r1(top) + ' v' + r1(h1) + ' a' + R + ' ' + r1(e) + ' 0 0 0 ' + w + ' 0 v' + r1(-h1) + 'z" fill="' + BIRU + '" fill-opacity=".6" stroke="var(--ink)" stroke-width="2.2"/>';
  s += v.jenis === 'tabungKerucut' ? '<path d="M' + (cx - R) + ' ' + r1(top) + ' L' + cx + ' ' + r1(top - h2) + ' L' + (cx + R) + ' ' + r1(top) + ' A' + R + ' ' + r1(e) + ' 0 0 1 ' + (cx - R) + ' ' + r1(top) + 'z" fill="' + JINGGA + '" fill-opacity=".8" stroke="var(--ink)" stroke-width="2.2" stroke-linejoin="round"/>'
    : '<path d="M' + (cx - R) + ' ' + r1(top) + ' A' + R + ' ' + R + ' 0 0 1 ' + (cx + R) + ' ' + r1(top) + ' A' + R + ' ' + r1(e) + ' 0 0 1 ' + (cx - R) + ' ' + r1(top) + 'z" fill="' + JINGGA + '" fill-opacity=".8" stroke="var(--ink)" stroke-width="2.2"/>';
  s += garis(cx, y, cx + R, y, MERAH, 2.6) + bulat(cx, y, 3, 'var(--ink)') + teks(cx, y + e + 22, v.bawah, { fill: MERAH }) + teks(cx - R - 9, top + h1 / 2 + 5, v.t1, { anchor: 'end' });
  if (v.t2) { const xr = cx + R + 14; s += garis(xr, top, xr, top - h2, 'var(--muted)', 1.4) + garis(xr - 4, top, xr + 4, top, 'var(--muted)', 1.4) + garis(xr - 4, top - h2, xr + 4, top - h2, 'var(--muted)', 1.4) + teks(xr + 7, top - h2 / 2 + 4, v.t2, { anchor: 'start', fill: COKLAT }); }
  return s + '</svg>';
}
function datar6(v: V<'datar6'>): string {
  const W = 316, sat = ' ' + v.satuan;
  if (v.jenis === 'arsir') {
    const a = 150, x0 = 78, y0 = 10;
    return buka(W, 196, 'lingkaran di dalam persegi') + kotak(x0, y0, a, a, TERANG_J, 'var(--ink)', 2.4) + bulat(x0 + a / 2, y0 + a / 2, a / 2, 'var(--card)', 'var(--ink)', 2.2) + [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => { const X = x0 + i * a, Y = y0 + j * a, dx = i ? -1 : 1, dy = j ? -1 : 1; return [6, 12, 18].map((d) => garis(X + dx * d, Y + dy * 2, X + dx * 2, Y + dy * d, JINGGA, 1.8)).join(''); }).join('') + teks(x0 + a / 2, y0 + a + 22, v.p + sat, { size: 14 }) + '</svg>';
  }
  if (v.jenis === 'atap') {
    const k = Math.min(150 / v.p, 130 / (v.l + v.p / 2)), p = v.p * k, l = v.l * k, x0 = (W - p) / 2, y0 = 12 + p / 2;
    return buka(W, y0 + l + 32, 'persegi panjang dengan setengah lingkaran di atasnya') + '<path d="M' + r1(x0) + ' ' + r1(y0 + l) + ' V' + r1(y0) + ' A' + r1(p / 2) + ' ' + r1(p / 2) + ' 0 0 1 ' + r1(x0 + p) + ' ' + r1(y0) + ' V' + r1(y0 + l) + 'z" fill="' + TERANG + '" stroke="var(--ink)" stroke-width="2.4"/>' + garis(x0, y0, x0 + p, y0, 'var(--ink)', 1.6, PUTUS) + teks(W / 2, y0 + l + 22, v.p + sat, { size: 14 }) + teks(x0 - 9, y0 + l / 2 + 5, v.l + sat, { size: 14, anchor: 'end' }) + '</svg>';
  }
  const k = Math.min(200 / (v.p + v.l), 110 / v.l), p = v.p * k, l = v.l * k, x0 = (W - p) / 2, y0 = 30;
  return buka(W, y0 + l + 20, 'persegi panjang dengan setengah lingkaran di kedua ujungnya') + '<path d="M' + r1(x0) + ' ' + y0 + ' H' + r1(x0 + p) + ' A' + r1(l / 2) + ' ' + r1(l / 2) + ' 0 0 1 ' + r1(x0 + p) + ' ' + r1(y0 + l) + ' H' + r1(x0) + ' A' + r1(l / 2) + ' ' + r1(l / 2) + ' 0 0 1 ' + r1(x0) + ' ' + y0 + 'z" fill="' + TERANG_H + '" stroke="var(--ink)" stroke-width="2.6"/>' + garis(x0, y0, x0, y0 + l, 'var(--ink)', 1.6, PUTUS) + garis(x0 + p, y0, x0 + p, y0 + l, 'var(--ink)', 1.6, PUTUS) + teks(W / 2, 20, v.p + sat, { size: 14 }) + label(x0 + (p > 90 ? 34 : p / 2), y0 + l / 2 + 5, v.l + sat, COKLAT, 13) + '</svg>';
}

// ---------- jaring-jaring ----------
function jaring6(v: V<'jaring6'>): string {
  const W = 310, cx = 155;
  if (v.jenis === 'kerucut') {
    const ang = (t?: string | null) => Number((t ?? '').replace(/[^\d,]/g, '').replace(',', '.')), skl = ang(v.s) && ang(v.r) ? (360 * ang(v.r)) / ang(v.s) : 216;
    // Sudut juring digambar sesuai ukuran r dan s, dibatasi supaya label tetap muat.
    const sd = Math.max(90, Math.min(290, skl)), R = sd > 230 ? 78 : 92, r = R * (sd / 360), cy = 24 + Math.max(0, -R * Math.cos(rad(sd / 2))), a0 = 270 - sd / 2, a1 = 270 + sd / 2, P = (d: number): Titik => [cx + R * Math.cos(rad(d)), cy - R * Math.sin(rad(d))], p = P(a0), q = P(a1), yb = cy + R + r;
    let s = buka(W, yb + r + 12, 'jaring-jaring kerucut') + '<path d="M' + cx + ' ' + cy + ' L' + r1(p[0]) + ' ' + r1(p[1]) + ' A' + R + ' ' + R + ' 0 ' + (sd > 180 ? 1 : 0) + ' 0 ' + r1(q[0]) + ' ' + r1(q[1]) + 'z" fill="' + TERANG + '" stroke="var(--ink)" stroke-width="2.2" stroke-linejoin="round"/>' + bulat(cx, yb, r, TERANG_J, 'var(--ink)', 2.2);
    if (v.s) { const ux = (p[0] - cx) / R, uy = (p[1] - cy) / R, nx = ux < 0 ? uy : -uy, ny = ux < 0 ? -ux : ux, g = ny < 0 ? 1 : -1; s += teks((cx + p[0]) / 2 + g * nx * 14, (cy + p[1]) / 2 + g * ny * 14 + 4, v.s, { size: 12.5, fill: LAUT, anchor: g * nx < -0.4 ? 'end' : g * nx > 0.4 ? 'start' : 'middle' }); }
    if (v.r) s += garis(cx, yb, cx + r, yb, MERAH, 2.4) + bulat(cx, yb, 3, 'var(--ink)') + (r < 40 ? teks(cx + r + 9, yb + 5, v.r, { size: 12.5, anchor: 'start', fill: MERAH }) : teks(cx + r / 2, yb + 18, v.r, { size: 12.5, fill: MERAH }));
    if (v.sudut) s += '<path d="M' + r1(cx + 26 * Math.cos(rad(a0))) + ' ' + r1(cy - 26 * Math.sin(rad(a0))) + ' A26 26 0 ' + (sd > 180 ? 1 : 0) + ' 0 ' + r1(cx + 26 * Math.cos(rad(a1))) + ' ' + r1(cy - 26 * Math.sin(rad(a1))) + '" fill="none" stroke="' + MERAH + '" stroke-width="2.4"/>' + teks(cx, cy + 46, v.sudut, { size: 17, fill: MERAH });
    return s + '</svg>';
  }
  if (v.jenis === 'tabung') {
    const L = 200, T = 66, R = L / (2 * Math.PI), x0 = 55, y0 = 14 + 2 * R;
    return buka(W, y0 + T + 2 * R + 14, 'jaring-jaring tabung') + kotak(x0, y0, L, T, TERANG, 'var(--ink)', 2.2) + bulat(cx, y0 - R, R, TERANG_J, 'var(--ink)', 2.2) + bulat(cx, y0 + T + R, R, TERANG_J, 'var(--ink)', 2.2) + '</svg>';
  }
  if (v.jenis === 'kubus') {
    const a = 52, x0 = cx - 2 * a, y0 = 12 + a;
    return buka(W, y0 + 2 * a + 14, 'jaring-jaring kubus') + [0, 1, 2, 3].map((i) => kotak(x0 + i * a, y0, a, a, TERANG, 'var(--ink)', 2.2)).join('') + kotak(x0 + a, y0 - a, a, a, TERANG_J, 'var(--ink)', 2.2) + kotak(x0 + a, y0 + a, a, a, TERANG_J, 'var(--ink)', 2.2) + '</svg>';
  }
  if (v.jenis === 'prisma3') {
    const a = 56, t = 90, h = a * 0.866, x0 = cx - 1.5 * a, y0 = 12 + h, x1 = x0 + a;
    return buka(W, y0 + t + h + 14, 'jaring-jaring prisma segitiga') + [0, 1, 2].map((i) => kotak(x0 + i * a, y0, a, t, TERANG, 'var(--ink)', 2.2)).join('') + poli([[x1, y0], [x1 + a, y0], [x1 + a / 2, y0 - h]], TERANG_J, 'var(--ink)', 2.2) + poli([[x1, y0 + t], [x1 + a, y0 + t], [x1 + a / 2, y0 + t + h]], TERANG_J, 'var(--ink)', 2.2) + '</svg>';
  }
  if (v.jenis === 'limas3') {
    const a = 92, h = a * 0.866, y0 = 12 + h, A: Titik = [cx - a / 2, y0], B: Titik = [cx + a / 2, y0], C: Titik = [cx, y0 + h];
    return buka(W, y0 + h + 14, 'jaring-jaring limas segitiga') + poli([A, B, C], TERANG_J, 'var(--ink)', 2.2) + poli([A, B, [cx, y0 - h]], TERANG, 'var(--ink)', 2.2) + poli([A, C, [cx - a, y0 + h]], TERANG, 'var(--ink)', 2.2) + poli([B, C, [cx + a, y0 + h]], TERANG, 'var(--ink)', 2.2) + '</svg>';
  }
  const a = 78, h = 66, y0 = 12 + h, x0 = cx - a / 2;
  return buka(W, y0 + a + h + 14, 'jaring-jaring limas segi empat') + kotak(x0, y0, a, a, TERANG_J, 'var(--ink)', 2.2) + poli([[x0, y0], [x0 + a, y0], [cx, y0 - h]], TERANG, 'var(--ink)', 2.2) + poli([[x0, y0 + a], [x0 + a, y0 + a], [cx, y0 + a + h]], TERANG, 'var(--ink)', 2.2) + poli([[x0, y0], [x0, y0 + a], [x0 - h, y0 + a / 2]], TERANG, 'var(--ink)', 2.2) + poli([[x0 + a, y0], [x0 + a, y0 + a], [x0 + a + h, y0 + a / 2]], TERANG, 'var(--ink)', 2.2) + '</svg>';
}

// ---------- aljabar ----------
function luasModel(v: V<'luasModel'>): string {
  const W = 280, x0 = 62, y0 = 32, a = 116, b = 74, sel = (x: number, y: number, w: number, h: number, f: string, t: string) => kotak(x, y, w, h, f, 'var(--ink)', 2) + teks(x + w / 2, y + h / 2 + 5, t, { size: 13 });
  let s = buka(W, y0 + a + b + 10, 'model luas perkalian dua kurung');
  s += sel(x0, y0, a, a, TERANG, 'x × x') + sel(x0 + a, y0, b, a, TERANG_J, 'x × ' + v.b) + sel(x0, y0 + a, a, b, TERANG_J, v.a + ' × x') + sel(x0 + a, y0 + a, b, b, TERANG_H, v.a + ' × ' + v.b);
  return s + teks(x0 + a / 2, 22, 'x', { size: 15, fill: LAUT }) + teks(x0 + a + b / 2, 22, v.b, { size: 15, fill: COKLAT }) + teks(x0 - 10, y0 + a / 2 + 5, 'x', { size: 15, fill: LAUT, anchor: 'end' }) + teks(x0 - 10, y0 + a + b / 2 + 5, v.a, { size: 15, fill: COKLAT, anchor: 'end' }) + '</svg>';
}
function kuadratTitik(v: V<'kuadratTitik'>): string {
  const g = 13, W = 316, gap = 22, lebar = Array.from({ length: v.n }, (_, i) => Math.max((i + 1) * g, 24, Math.min(v.a, 5) * 9)), total = lebar.reduce((a, b) => a + b, 0) + gap * (v.n - 1), H0 = v.n * g + 12, brs = Math.ceil(v.a / 5);
  let x = (W - total) / 2, s = buka(W, H0 + brs * g + 32, 'pola titik persegi dengan tambahan');
  for (let n = 1; n <= v.n; n++) {
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) s += bulat(x + i * g + 6, H0 - j * g - 6, 4.6, BIRU, LAUT, 1);
    for (let i = 0; i < v.a; i++) s += bulat(x + (i % 5) * 9 + 5, H0 + 10 + Math.floor(i / 5) * g, 3.6, JINGGA, COKLAT, 1);
    s += teks(x + lebar[n - 1] / 2, H0 + brs * g + 24, 'ke-' + n, { size: 11, fill: 'var(--muted)' });
    x += lebar[n - 1] + gap;
  }
  return s + '</svg>';
}

// ---------- data dan peluang ----------
function titikData(v: V<'titikData'>): string {
  const semua = v.baru != null ? [...v.data, v.baru] : v.data, lo = Math.max(0, Math.min(...semua) - 1), hi = Math.max(...semua) + 1, W = 320, x0 = 20, sp = (W - 40) / (hi - lo), X = (n: number) => x0 + (n - lo) * sp, h = new Map<number, number>(), maks = Math.max(...semua.map((a) => semua.filter((b) => b === a).length)), y = 34 + maks * 15;
  let s = buka(W, y + 24, v.judul) + teks(W / 2, 16, v.judul, { size: 12.5 }) + garis(x0 - 8, y, W - 12, y, 'var(--ink)', 2.2);
  const lkh = hi - lo > 14 ? 2 : 1;
  for (let n = lo; n <= hi; n++) s += garis(X(n), y - 3, X(n), y + 4, 'var(--ink)', 1.4) + ((n - lo) % lkh === 0 ? teks(X(n), y + 18, n, { size: 11 }) : '');
  semua.forEach((n, i) => { const k = h.get(n) ?? 0; h.set(n, k + 1); const b = v.baru != null && i === semua.length - 1; s += bulat(X(n), y - 10 - k * 15, 6, b ? MERAH : BIRU, b ? '#a83418' : LAUT, 1.5) + (b ? teks(X(n), y - 24 - k * 15, 'baru', { size: 11, fill: MERAH }) : ''); });
  return bersumbu(s + '</svg>', v.sumbu);
}
const TAK_RATA = [0, 10, 20, 30, 50, 100, 200];
function batangSumbu(v: V<'batangSumbu'>): string {
  const n = 6, W = 316, x0 = 42, y0 = 36, H = 150, sel = H / n, dasarY = y0 + H, lebar = W - x0 - 20, bw = 58, gap = (lebar - bw * v.ns.length) / (v.ns.length + 1), tinggi = (x: number) => ((x - v.dasar) / v.langkah) * sel;
  let s = buka(W, dasarY + 26, v.judul) + teks(W / 2 + 10, 14, v.judul, { size: 12.5 });
  for (let i = 0; i <= n; i++) s += garis(x0, dasarY - i * sel, W - 12, dasarY - i * sel, 'var(--line)', i ? 1 : 2) + teks(x0 - 7, dasarY - i * sel + 4, Z(v.tak ? TAK_RATA[i] : v.dasar + i * v.langkah), { size: 11.5, anchor: 'end' });
  v.ns.forEach((x, i) => { const h = tinggi(x), X = x0 + gap + i * (bw + gap); s += kotak(X, dasarY - h, bw, h, i ? JINGGA : BIRU, 'var(--ink)', 1.6, 2) + teks(X + bw / 2, dasarY + 19, v.kategori[i], { size: 12.5 }); });
  return bersumbu(s + garis(x0, y0 - 4, x0, dasarY, 'var(--ink)', 2) + garis(x0, dasarY, W - 12, dasarY, 'var(--ink)', 2) + ujung(x0, y0 - 12, 'atas') + '</svg>', v.sumbu);
}
function pohon6(v: V<'pohon6'>): string {
  const W = 320, x0 = 18, x1 = 122, x2 = 246, H = 214, y1 = [58, 156], warna = (n: string) => WARNA[n] ?? UNGU;
  let s = buka(W, H, 'diagram pohon dua pengambilan') + teks(x1 - 8, 16, 'pertama', { size: 11.5, fill: 'var(--muted)' }) + teks(x2, 16, 'kedua', { size: 11.5, fill: 'var(--muted)' });
  v.tahap1.forEach((a, i) => {
    s += garis(x0, 107, x1 - 14, y1[i], 'var(--ink)', 2) + label((x0 + x1 - 14) / 2 + 2, (107 + y1[i]) / 2 + (i ? 14 : -6), a.p, 'var(--ink)', 12.5) + bulat(x1 - 6, y1[i], 8, warna(a.n), 'var(--ink)', 1.4) + teks(x1 - 6, y1[i] + 23, a.n, { size: 11 });
    v.tahap2.forEach((b, j) => { const y = y1[i] + (j ? 24 : -24); s += garis(x1 + 6, y1[i], x2 - 10, y, 'var(--ink)', 2) + label((x1 + x2) / 2 + 6, (y1[i] + y) / 2 + (j ? 13 : -4), b.p, 'var(--ink)', 12) + bulat(x2 - 2, y, 7.5, warna(b.n), 'var(--ink)', 1.4) + teks(x2 + 12, y + 4, b.n, { size: 11.5, anchor: 'start' }); });
  });
  return s + bulat(x0, 107, 4, 'var(--ink)') + '</svg>';
}
function juringWarna(v: V<'juringWarna'>): string {
  const N = v.bagian.reduce((a, b) => a + b.k, 0), R = 80, cx = 110, cy = 94, W = 220, urut: string[] = [], sisa = v.bagian.map((b) => ({ ...b }));
  // Bagian diselang-seling supaya warna yang sama tidak selalu berdampingan.
  while (urut.length < N) { sisa.sort((a, b) => b.k - a.k); const p = sisa.find((b) => b.k > 0 && b.n !== urut[urut.length - 1]) ?? sisa.find((b) => b.k > 0)!; p.k--; urut.push(p.n); }
  let s = buka(W, 186, 'roda putar dengan ' + N + ' bagian');
  urut.forEach((w, i) => { const a = (360 * i) / N - 90, b = (360 * (i + 1)) / N - 90, p = (d: number) => r1(cx + R * Math.cos(rad(d))) + ' ' + r1(cy + R * Math.sin(rad(d))); s += '<path d="M' + cx + ' ' + cy + ' L' + p(a) + ' A' + R + ' ' + R + ' 0 0 1 ' + p(b) + 'z" fill="' + (WARNA[w] ?? UNGU) + '" stroke="var(--card)" stroke-width="2.4"/>'; });
  return s + '<path d="M' + cx + ' ' + (cy + 9) + ' L' + (cx - 6) + ' ' + cy + ' L' + cx + ' ' + (cy - 46) + ' L' + (cx + 6) + ' ' + cy + 'z" fill="#07303f" stroke="#fff" stroke-width="1.5"/>' + bulat(cx, cy, 7, '#07303f', '#fff', 1.5) + '</svg>';
}

// ---------- misi Tangga Pemadam ----------
function pemadam6(v: V<'pemadam6'>): string {
  const W = 330, tinggi = Math.max(v.hA, v.hB) + 3, k = Math.min(196 / tinggi, 170 / v.d), tanah = 20 + tinggi * k, gx = 238, X = gx - v.d * k, Y = (h: number) => tanah - h * k, atap = Y(tinggi), py = Y(v.bak);
  let s = buka(W, tanah + 32, 'sketsa truk pemadam, tangga, dan gedung');
  s += kotak(gx, atap, 78, tanah - atap, '#ffd9a0', '#8a5528', 2) + kotak(gx - 3, atap - 6, 84, 7, '#b86a30', '#8a5528', 1);
  const jend = (h: number, n: string, api: boolean) => { const y = Y(h); return kotak(gx + 5, y - 17, 20, 17, '#07303f', '#fff', 1.5, 2) + (api ? '<path d="M' + (gx + 15) + ' ' + r1(y - 28) + ' q9 9 4 16 q-5 4 -9 -1 q-3 -7 5 -15z" fill="#ff6b3d"/>' : '') + teks(gx + 32, y - 3, n + ': ' + Z(h) + ' m', { size: 11, anchor: 'start', fill: '#5a2f10' }) + garis(gx - 5, y, gx + 27, y, '#8a5528', 2.2); };
  s += jend(v.hA, 'A', true) + jend(v.hB, 'B', true) + garis(8, tanah, W - 8, tanah, 'var(--ink)', 2.5);
  // truk: pangkal tangga tepat di X, setinggi bak
  const tb = Math.max(14, v.bak * k);
  s += kotak(X - 46, tanah - tb - 4, 58, tb, MERAH, '#7a2408', 1.6, 3) + '<path d="M' + r1(X - 46) + ' ' + r1(tanah - tb - 4) + ' h-10 q-8 0 -8 9 v' + r1(tb - 9) + ' h18z" fill="#ff8a5c" stroke="#7a2408" stroke-width="1.6"/>' + [X - 50, X - 30, X].map((x) => bulat(x, tanah - 4, 5.5, '#07303f', '#fff', 1.6)).join('');
  const tangga = (h: number, L: number | null | undefined, w: string) => { if (L === undefined) return ''; const y = Y(h); return garis(X, py, gx, y, w, 3.4); };
  // Angka jarak ditulis di sisi luar garisnya: A di bawah, B di atas, supaya tidak saling menutup.
  const angka = (h: number, L: number | null | undefined, w: string, dy: number) => { if (L === undefined) return ''; const y = Y(h), n = Math.hypot(gx - X, py - y); return label((X + gx) / 2 + dy * ((py - y) / n) + (dy < 0 ? -6 : 4), (py + y) / 2 + dy * ((gx - X) / n) + 5, L === null ? '?' : Z(L) + ' m', L === null ? MERAH : w === BIRU ? LAUT : COKLAT, 13); };
  s += garis(X, py, gx, py, 'var(--muted)', 1.6, PUTUS) + siku([gx, py], [X, py], [gx, py - 20], 8) + tangga(v.hA, v.LA, BIRU) + tangga(v.hB, v.LB, JINGGA) + angka(v.hA, v.LA, BIRU, 15) + angka(v.hB, v.LB, JINGGA, -15) + bulat(X, py, 4, '#07303f', '#fff', 1.4);
  s += garis(X, tanah + 10, gx, tanah + 10, 'var(--ink)', 1.4) + garis(X, tanah + 5, X, tanah + 15, 'var(--ink)', 1.4) + garis(gx, tanah + 5, gx, tanah + 15, 'var(--ink)', 1.4) + label((X + gx) / 2, tanah + 26, v.ld ?? Z(v.d) + ' m', 'var(--ink)', 13);
  return s + teks(X - 8, tanah + 26, 'pangkal ' + v.bak + ' m', { size: 11, anchor: 'end', fill: 'var(--muted)' }) + '</svg>';
}

export function visualP6(v: VisualP6): string {
  switch (v.type) {
    case 'garisAkar': return garisAkar(v);
    case 'pitago': return pitago(v);
    case 'tangga6': return tangga6(v);
    case 'pp6': return pp6(v);
    case 'rute6': return rute6(v);
    case 'balok6': return balok6(v);
    case 'kartesius6': return kartesius6(v);
    case 'juring6': return juring6(v);
    case 'limas6': return limas6(v);
    case 'kerucut6': return kerucut6(v);
    case 'bola6': return bola6(v);
    case 'gabung6': return gabung6(v);
    case 'datar6': return datar6(v);
    case 'jaring6': return jaring6(v);
    case 'luasModel': return luasModel(v);
    case 'kuadratTitik': return kuadratTitik(v);
    case 'kurva6': return kurva6(v);
    case 'titikData': return titikData(v);
    case 'batangSumbu': return batangSumbu(v);
    case 'pohon6': return pohon6(v);
    case 'juringWarna': return juringWarna(v);
    case 'pemadam6': return pemadam6(v);
  }
  return '';
}
