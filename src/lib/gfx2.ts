/* Gambar SVG untuk Pulau 2 (Kepulauan Kali-Bagi). Dipanggil dari gfx.ts lewat visualP2.
   Semua gambar milik aplikasi; teks dari mesin soal di-escape. */
import type { Titik, VisualP2 } from './pulau2.ts';
import { CAMILAN, JARING_BANGUN, fmtN, tumbuhN } from './pulau2.ts';
import { bersumbu, ujung, type Sumbu } from './sumbu.ts';

export interface Alat { benda: (id: string, x: number, y: number, size: number) => string; starPts: (cx: number, cy: number, r: number) => string }

const esc = (s: unknown): string => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } as Record<string, string>)[c]);
const buka = (w: number, h: number, label: string) => '<svg viewBox="0 0 ' + r1(w) + ' ' + r1(h) + '" width="' + r1(w) + '" role="img" aria-label="' + esc(label) + '">';
const r1 = (x: number) => Math.round(x * 10) / 10;
const teks = (x: number, y: number, t: string | number, o: { size?: number; w?: number; fill?: string; anchor?: string } = {}) =>
  '<text x="' + r1(x) + '" y="' + r1(y) + '" text-anchor="' + (o.anchor || 'middle') + '" font-size="' + (o.size || 14) + '" font-weight="' + (o.w || 700) + '" fill="' + (o.fill || 'var(--ink)') + '">' + esc(t) + '</text>';
const garis = (x1: number, y1: number, x2: number, y2: number, st = 'var(--ink)', w = 2, extra = '') => '<line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '" stroke="' + st + '" stroke-width="' + w + '"' + extra + '/>';
const kotakS = (x: number, y: number, w: number, h: number, fill: string, st = 'var(--ink)', sw = 1.5, rx = 0) => '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="' + rx + '" fill="' + fill + '" stroke="' + st + '" stroke-width="' + sw + '"/>';
const pts = (p: Titik[]) => p.map((q) => r1(q[0]) + ',' + r1(q[1])).join(' ');
const WARNA = ['#1ca3cc', '#ff9a1a', '#35a457', '#8a5cd6', '#e0478a', '#ffc21a'];
const WHEX: Record<string, string> = { merah: '#e04e2b', biru: '#1ca3cc', kuning: '#ffc21a', hijau: '#35a457', ungu: '#8a5cd6' };

// ---------- Bilangan ----------
function blokRibu(r: number, h: number, p: number, s: number, label?: boolean): string {
  const kub = (x: number, y: number) => '<g transform="translate(' + x + ' ' + y + ')"><path d="M0 10 L10 0 L40 0 L30 10Z" fill="#9fe0f2" stroke="#0b6f8c" stroke-width="1.5"/><path d="M30 10 L40 0 L40 30 L30 40Z" fill="#1083a6" stroke="#0b6f8c" stroke-width="1.5"/><rect x="0" y="10" width="30" height="30" fill="#1ca3cc" stroke="#0b6f8c" stroke-width="1.5"/>' +
    [10, 20].map((k) => garis(k, 10, k, 40, 'rgba(255,255,255,.5)', 1) + garis(0, 10 + k, 30, 10 + k, 'rgba(255,255,255,.5)', 1)).join('') + '</g>';
  const pelat = (x: number, y: number) => '<g transform="translate(' + x + ' ' + y + ')"><rect width="30" height="30" fill="#ff9a1a" stroke="#b85f00" stroke-width="1.5"/>' + [3, 6, 9, 12, 15, 18, 21, 24, 27].map((k) => garis(k, 0, k, 30, 'rgba(255,255,255,.45)', 0.8) + garis(0, k, 30, k, 'rgba(255,255,255,.45)', 0.8)).join('') + '</g>';
  const batang = (x: number, y: number) => '<g transform="translate(' + x + ' ' + y + ')"><rect width="6" height="30" fill="#35a457" stroke="#1f7d3e" stroke-width="1.2"/>' + [3, 6, 9, 12, 15, 18, 21, 24, 27].map((k) => garis(0, k, 6, k, 'rgba(255,255,255,.5)', 0.8)).join('') + '</g>';
  const satu = (x: number, y: number) => '<rect x="' + x + '" y="' + y + '" width="7" height="7" fill="#e04e2b" stroke="#a83418" stroke-width="1"/>';
  const grup: { n: number; w: number; h: number; per: number; gb: (x: number, y: number) => string; nama: string }[] = [
    { n: r, w: 44, h: 44, per: 3, gb: kub, nama: '1.000' }, { n: h, w: 34, h: 34, per: 3, gb: pelat, nama: '100' }, { n: p, w: 9, h: 34, per: 9, gb: batang, nama: '10' }, { n: s, w: 10, h: 10, per: 3, gb: satu, nama: '1' },
  ];
  let x = 6, s0 = '';
  const H = 3 * 44 + (label ? 26 : 8);
  for (const g of grup) {
    if (!g.n) continue;
    const kol = Math.min(g.per, g.n), baris = Math.ceil(g.n / g.per);
    for (let i = 0; i < g.n; i++) s0 += g.gb(x + (i % g.per) * g.w, 4 + Math.floor(i / g.per) * g.h);
    const lebar = kol * g.w;
    if (label) s0 += teks(x + lebar / 2, H - 6, 'nilai ' + g.nama, { size: 11, w: 800, fill: 'var(--coral)' });
    void baris;
    x += Math.max(lebar, label ? 54 : 0) + 16;
  }
  return buka(Math.max(x, 60), H, 'balok: ' + r + ' kubus seribu, ' + h + ' pelat seratus, ' + p + ' batang sepuluh, ' + s + ' kubus satuan') + s0 + '</svg>';
}
function tabelNilai(ns: (number | null)[], sorot?: number): string {
  const kol = ['Ribuan', 'Ratusan', 'Puluhan', 'Satuan'], cw = 72, rh = 40, W = kol.length * cw + 8, H = 30 + ns.length * rh + 4;
  let s = buka(W, H, 'tabel nilai tempat');
  if (sorot != null && sorot >= 0) s += kotakS(4 + sorot * cw, 4, cw, H - 8, 'rgba(255,194,26,.35)', 'var(--sun2)', 2.5, 6);
  kol.forEach((k, i) => { s += teks(4 + i * cw + cw / 2, 22, k, { size: 12.5, w: 800, fill: 'var(--muted)' }); });
  ns.forEach((n, j) => {
    const y = 30 + j * rh, d = n == null ? null : String(n).padStart(4, ' ').split('');
    for (let i = 0; i < 4; i++) {
      s += kotakS(4 + i * cw + 6, y + 3, cw - 12, rh - 8, 'var(--card)', 'var(--line)', 2, 6);
      if (d && d[i] !== ' ') s += teks(4 + i * cw + cw / 2, y + rh - 12, d[i], { size: 22, w: 800 });
    }
  });
  return s + '</svg>';
}
function garisN(v: Extract<VisualP2, { type: 'garisN' }>): string {
  // Lebar dibatasi agar angka tetap terbaca di layar ponsel (gambar diperkecil ke lebar kartu).
  const n = Math.round((v.hi - v.lo) / v.step), W = Math.max(300, Math.min(360, n * 26)), x0 = 18, x1 = W - 18, sp = (x1 - x0) / n;
  const X = (val: number) => x0 + ((val - v.lo) / (v.hi - v.lo)) * (x1 - x0);
  let tiap = v.label;
  while ((tiap / v.step) * sp < 30 && tiap < v.hi - v.lo) tiap += v.label;
  const atas = v.tanda && v.tanda.length > 1 ? 40 : v.panah != null ? 34 : 12, y = atas + 12, H = y + 44;
  let s = buka(W, H, 'garis bilangan dari ' + fmtN(v.lo) + ' sampai ' + fmtN(v.hi));
  s += garis(x0 - 8, y, x1 + 8, y, 'var(--ink)', 3);
  for (let i = 0; i <= n; i++) {
    const val = v.lo + i * v.step, x = x0 + i * sp, besar = Math.abs(((val - v.lo) / v.label) % 1) < 1e-9 || i === 0 || i === n;
    const tulis = Math.abs(((val - v.lo) / tiap) % 1) < 1e-9 || i === 0 || (i === n && ((v.hi - v.lo) % tiap === 0 || (n - Math.floor((v.hi - v.lo) / tiap) * (tiap / v.step)) * sp >= 30));
    s += garis(x, y - (besar ? 9 : 5), x, y + (besar ? 9 : 5), val === 0 && v.lo < 0 ? 'var(--coral)' : 'var(--ink)', besar ? 2.5 : 1.5);
    if (besar && tulis) s += teks(x, y + 26, fmtN(val), { size: 13, w: 800 });
    if (v.satuan === 'loncatan' && i > 0 && sp >= 14) s += teks(x - sp / 2, y - 8, i, { size: 10, w: 800, fill: 'var(--coral)' });
  }
  if (v.tanda) {
    const tt = v.tanda.slice(), jarak = tt.length > 1 ? Math.min(...tt.slice(1).map((t, i) => Math.abs(X(t) - X(tt[i])))) : 99;
    tt.forEach((t, i) => {
      s += '<circle cx="' + r1(X(t)) + '" cy="' + y + '" r="6" fill="var(--sea)" stroke="#fff" stroke-width="2"/>';
      if (tt.length <= 12 && jarak >= 24) s += teks(X(t), y - 12 - (tt.length > 1 ? 14 : 0), fmtN(t), { size: 12.5, w: 800, fill: 'var(--sea)' });
      if (i > 0) { const a = X(tt[i - 1]), b = X(t), m = (a + b) / 2; s += '<path d="M' + r1(a) + ' ' + (y - 6) + ' Q' + r1(m) + ' ' + (y - 34) + ' ' + r1(b) + ' ' + (y - 6) + '" fill="none" stroke="var(--coral)" stroke-width="2"/>'; }
    });
  }
  if (v.panah != null) { const x = X(v.panah); s += '<path d="M' + r1(x) + ' ' + (y - 6) + ' l-8 -14 h6 v-14 h4 v14 h6z" fill="var(--coral)"/>'; }
  return s + '</svg>';
}
function bersusun(a: number, b: number, op: string, kolom?: boolean): string {
  const da = String(a).split(''), db = String(b).split(''), n = Math.max(da.length, db.length, 3), cw = 42, x0 = 50, W = x0 + n * cw + 16, H = kolom ? 200 : 176;
  let s = buka(W, H, 'susun ' + a + ' ' + op + ' ' + b);
  const y0 = kolom ? 30 : 8, warna = ['rgba(138,92,214,.16)', 'rgba(53,164,87,.16)', 'rgba(255,154,26,.18)', 'rgba(28,163,204,.16)'];
  const nama = ['Rb', 'R', 'P', 'S'];
  for (let i = 0; i < n; i++) {
    const x = x0 + i * cw, tempat = 4 - n + i;
    if (kolom) { s += kotakS(x + 2, y0 - 4, cw - 4, 176 - 8, warna[tempat], 'none', 0, 8); s += teks(x + cw / 2, 20, nama[tempat], { size: 12, w: 800, fill: 'var(--muted)' }); }
    if (kolom && i < n - 1) s += kotakS(x + cw / 2 - 9, y0, 18, 18, 'var(--card)', 'var(--sea)', 1.5, 4);
  }
  const baris = (d: string[], y: number) => d.forEach((c, i) => { s += teks(x0 + (n - d.length + i) * cw + cw / 2, y, c, { size: 32, w: 800 }); });
  baris(da, y0 + 60); baris(db, y0 + 102);
  s += teks(24, y0 + 102, op, { size: 32, w: 800 }) + garis(14, y0 + 116, W - 8, y0 + 116, 'var(--ink)', 3);
  for (let i = 0; i < n; i++) s += kotakS(x0 + i * cw + 5, y0 + 124, cw - 10, 38, 'none', 'var(--sea)', 2, 6) + teks(x0 + i * cw + cw / 2, y0 + 151, '?', { size: 18, w: 800, fill: 'var(--sea)' });
  return s + '</svg>';
}
function larik(r: number, k: number, potong?: number): string {
  const sp = Math.min(24, 340 / k), W = k * sp + 16, H = r * sp + 16 + (potong ? 16 : 0);
  let s = buka(W, H, r + ' baris, setiap baris ' + k);
  for (let i = 0; i < r; i++) for (let j = 0; j < k; j++) s += '<circle cx="' + r1(8 + j * sp + sp / 2) + '" cy="' + r1(8 + i * sp + sp / 2) + '" r="' + r1(sp * 0.36) + '" fill="' + (potong && j >= potong ? '#ff9a1a' : '#1ca3cc') + '"/>';
  if (potong && potong < k) {
    const x = 8 + potong * sp;
    s += garis(x, 2, x, 8 + r * sp + 4, 'var(--coral)', 2.5, ' stroke-dasharray="5 4"') + teks(8 + (potong * sp) / 2, H - 4, r + ' × ' + potong, { size: 12, w: 800, fill: '#0b6f8c' }) + teks(x + ((k - potong) * sp) / 2, H - 4, r + ' × ' + (k - potong), { size: 12, w: 800, fill: '#b85f00' });
  }
  return s + '</svg>';
}
function bagi(n: number, k: number, isi?: number): string {
  const per = Math.min(k, 5), rows = Math.ceil(k / per), pw = 66, W = Math.max(per * (pw + 8) + 8, 220);
  const q = n / k, tumpuk = isi ? 0 : Math.ceil(n / 15) * 14 + 10, H = tumpuk + rows * (pw + 10) + 8;
  let s = buka(W, H, n + ' benda dibagi ke ' + k + ' kelompok');
  if (!isi) for (let i = 0; i < n; i++) s += '<circle cx="' + r1(14 + (i % 15) * 14) + '" cy="' + r1(12 + Math.floor(i / 15) * 14) + '" r="5.5" fill="#ff9a1a" stroke="#b85f00" stroke-width="1"/>';
  for (let j = 0; j < k; j++) {
    const x = 8 + (j % per) * (pw + 8), y = tumpuk + Math.floor(j / per) * (pw + 10);
    s += '<ellipse cx="' + (x + pw / 2) + '" cy="' + (y + pw / 2) + '" rx="' + pw / 2 + '" ry="' + (pw / 2 - 4) + '" fill="var(--card)" stroke="var(--line)" stroke-width="3"/>';
    if (isi) for (let i = 0; i < q; i++) s += '<circle cx="' + r1(x + 14 + (i % 4) * 12) + '" cy="' + r1(y + 18 + Math.floor(i / 4) * 12) + '" r="5" fill="#ff9a1a" stroke="#b85f00" stroke-width="1"/>';
  }
  return s + '</svg>';
}
function pecahan(bar: { n: number; d: number }[]): string {
  const W = 320, bh = 34, H = bar.length * (bh + 14) + 6;
  let s = buka(W, H, bar.map((b) => b.n + ' dari ' + b.d + ' bagian').join('; '));
  bar.forEach((b, j) => {
    const y = 6 + j * (bh + 14), w = (W - 12) / b.d;
    for (let i = 0; i < b.d; i++) {
      s += kotakS(6 + i * w, y, w, bh, i < b.n ? WARNA[j % 2] : 'var(--card)', 'var(--ink)', 2);
      if (b.n === 0 && w >= 16) s += teks(6 + i * w + w / 2, y + bh / 2 + 5, i + 1, { size: 12, w: 800, fill: 'var(--muted)' });
    }
  });
  return s + '</svg>';
}
function persen(n: number, per: number): string {
  if (per === 10) {
    const W = 300, s0 = buka(W, 70, n + ' dari 10 bagian diwarnai');
    let s = s0;
    for (let i = 0; i < 10; i++) s += kotakS(6 + i * 28.8, 8, 28.8, 46, i < n ? '#35a457' : 'var(--card)', 'var(--ink)', 1.8);
    for (let i = 0; i < 10; i++) s += teks(6 + i * 28.8 + 14.4, 68, i + 1, { size: 10, w: 700, fill: 'var(--muted)' });
    return s + '</svg>';
  }
  const c = 18, W = 10 * c + 34;
  let s = buka(W, 10 * c + 12, n + ' dari 100 kotak diwarnai');
  for (let i = 0; i < 100; i++) s += kotakS(6 + (i % 10) * c, 6 + Math.floor(i / 10) * c, c, c, i < n ? '#35a457' : 'var(--card)', 'var(--line)', 1);
  for (let j = 1; j <= 10; j++) s += teks(6 + 10 * c + 16, 6 + j * c - 5, j * 10, { size: 9, w: 700, fill: 'var(--muted)' });
  return s + kotakS(6, 6, 10 * c, 10 * c, 'none', 'var(--ink)', 2) + '</svg>';
}
function termo(suhu: number, lo: number, hi: number, bantu?: boolean): string {
  const n = hi - lo, sp = 15, y0 = 14, yb = y0 + n * sp, W = 150, H = yb + 46, cx = 60;
  const Y = (t: number) => yb - (t - lo) * sp;
  let s = buka(W, H, 'termometer');
  s += kotakS(cx - 9, y0 - 8, 18, yb - y0 + 16, 'var(--card)', 'var(--ink)', 2.5, 9) + '<circle cx="' + cx + '" cy="' + (yb + 20) + '" r="15" fill="#e04e2b" stroke="var(--ink)" stroke-width="2.5"/>';
  s += '<rect x="' + (cx - 4.5) + '" y="' + r1(Y(suhu)) + '" width="9" height="' + r1(yb + 10 - Y(suhu)) + '" fill="#e04e2b"/>';
  for (let t = lo; t <= hi; t++) {
    const y = Y(t), besar = t % 5 === 0;
    s += garis(cx + 10, y, cx + (besar ? 24 : 17), y, t === 0 ? 'var(--coral)' : 'var(--ink)', besar ? 2.2 : 1.4);
    const tulis = bantu ? t === suhu || t === 0 || (t % 2 === 0 && Math.abs(t - suhu) !== 1) : besar;
    if (tulis) s += teks(cx + 30, y + 4, fmtN(t), { size: 12, w: t === suhu || besar ? 800 : 700, anchor: 'start', fill: t === 0 ? 'var(--coral)' : 'var(--ink)' });
  }
  return s + teks(cx - 26, 22, '°C', { size: 13, w: 800 }) + '</svg>';
}
function model(total: number | null, bagian: (number | null)[]): string {
  const W = 320, x0 = 8, lebar = W - 16;
  const dikenal = bagian.filter((b): b is number => b != null).reduce((s, b) => s + b, 0);
  const tot = total ?? (bagian.every((b) => b != null) ? dikenal : dikenal * 1.5);
  const kosong = bagian.filter((b) => b == null).length, sisa = Math.max(tot - dikenal, tot * 0.25);
  const ws = bagian.map((b) => (b == null ? sisa / kosong : b) / (dikenal + (kosong ? sisa : 0)) * lebar);
  let s = buka(W, 104, 'model batang');
  s += kotakS(x0, 8, lebar, 34, 'rgba(28,163,204,.18)', 'var(--sea)', 2.5, 6) + teks(W / 2, 31, total == null ? '?' : fmtN(total), { size: 18, w: 800, fill: total == null ? 'var(--coral)' : 'var(--ink)' });
  let x = x0;
  bagian.forEach((b, i) => {
    s += kotakS(x, 58, ws[i], 34, b == null ? 'var(--card)' : WARNA[i % 2] === '#1ca3cc' ? 'rgba(255,154,26,.35)' : 'rgba(53,164,87,.3)', b == null ? 'var(--coral)' : 'var(--ink)', 2.5, 6) + teks(x + ws[i] / 2, 81, b == null ? '?' : fmtN(b), { size: ws[i] < 30 ? 12 : 18, w: 800, fill: b == null ? 'var(--coral)' : 'var(--ink)' });
    x += ws[i];
  });
  return s + '</svg>';
}
// ---------- Aljabar ----------
function tumbuh(a: number, b: number, tahap: number[], bantu?: boolean): string {
  const d = 13, lebar = (k: number) => Math.max(58, Math.max(a, b) * d + 12), tinggi = Math.max(...tahap.map((k) => k)) * d + 10;
  const W = tahap.reduce((s, k) => s + lebar(k) + 20, 10), H = tinggi + 44 + (bantu ? 14 : 0);
  let s = buka(W, H, 'pola lingkaran tahap ' + tahap.join(', ')), x = 10;
  tahap.forEach((k) => {
    for (let j = 0; j < k; j++) {
      const isi = j === 0 ? a : b, y = tinggi - j * d;
      for (let i = 0; i < isi; i++) s += '<circle cx="' + r1(x + 6 + i * d + d / 2) + '" cy="' + r1(y) + '" r="5.2" fill="' + (j === 0 || !bantu ? '#1ca3cc' : WARNA[1 + (j % 3)]) + '"/>';
    }
    s += teks(x + lebar(k) / 2, tinggi + 26, 'Tahap ' + k, { size: 12.5, w: 800 });
    if (bantu) s += teks(x + lebar(k) / 2, tinggi + 42, tumbuhN(a, b, k) + ' lingkaran', { size: 11, w: 800, fill: 'var(--coral)' });
    x += lebar(k) + 20;
    if (k !== tahap[tahap.length - 1]) s += garis(x - 12, 6, x - 12, tinggi + 10, 'var(--line)', 2);
  });
  return s + '</svg>';
}
function persegiTitik(tahap: number[], bantu?: boolean): string {
  const d = 12, mx = Math.max(...tahap), kol = (k: number) => Math.max(k * d, 50) + 16, W = tahap.reduce((s, k) => s + kol(k), 10), H = mx * d + 34;
  let s = buka(W, H, 'persegi titik tahap ' + tahap.join(', ')), x = 14;
  tahap.forEach((k) => {
    for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) s += '<circle cx="' + r1(x + j * d + d / 2) + '" cy="' + r1(mx * d - (k - 1 - i) * d - d / 2 + 4) + '" r="4.3" fill="' + (bantu && (i === k - 1 || j === k - 1) ? '#ff9a1a' : '#8a5cd6') + '"/>';
    s += teks(x + (kol(k) - 16) / 2, H - 6, bantu ? k + ' × ' + k : 'Tahap ' + k, { size: 12, w: 800 });
    x += kol(k);
  });
  return s + '</svg>';
}
// ---------- Pengukuran ----------
const WARNA_BENDA: Record<string, string[]> = { pensil: ['#ffc21a', '#c98a00'], krayon: ['#e04e2b', '#a83418'], pita: ['#e0478a', '#9c2a5e'], sedotan: ['#1ca3cc', '#0b6f8c'], penghapus: ['#f4f7fb', '#6c8790'] };
function bendaPanjang(id: string, x: number, y: number, L: number): string {
  const [c, g] = WARNA_BENDA[id] || ['#999', '#555'];
  if (id === 'pensil' || id === 'krayon') {
    const ujung = Math.min(16, L * 0.3);
    return '<path d="M' + r1(x) + ' ' + (y - 8) + ' h' + r1(L - ujung) + ' l' + r1(ujung) + ' 8 l' + r1(-ujung) + ' 8 h' + r1(-(L - ujung)) + 'z" fill="' + c + '" stroke="' + g + '" stroke-width="1.5"/>' + (id === 'pensil' ? '<rect x="' + r1(x) + '" y="' + (y - 8) + '" width="8" height="16" fill="#ff8fa3" stroke="' + g + '" stroke-width="1.5"/>' : '');
  }
  if (id === 'pita') return '<path d="M' + r1(x) + ' ' + (y - 6) + ' h' + r1(L) + ' v12 h' + r1(-L) + 'z" fill="' + c + '" stroke="' + g + '" stroke-width="1.5"/>';
  if (id === 'sedotan') return '<rect x="' + r1(x) + '" y="' + (y - 4) + '" width="' + r1(L) + '" height="8" rx="3" fill="' + c + '" stroke="' + g + '" stroke-width="1.5"/>';
  return '<rect x="' + r1(x) + '" y="' + (y - 9) + '" width="' + r1(L) + '" height="18" rx="4" fill="' + c + '" stroke="' + g + '" stroke-width="1.5"/><rect x="' + r1(x + L * 0.55) + '" y="' + (y - 9) + '" width="' + r1(L * 0.45) + '" height="18" rx="4" fill="#1ca3cc" stroke="' + g + '" stroke-width="1.5"/>';
}
function penggaris(benda: { id: string; dari: number; ke: number }[], maks: number, bantu?: boolean): string {
  const sp = 22, x0 = 14, W = maks * sp + 48, yr = benda.length * 30 + 10, H = yr + 50;
  let s = buka(W, H, 'penggaris dalam sentimeter');
  benda.forEach((b, i) => {
    const y = 18 + i * 30;
    s += bendaPanjang(b.id, x0 + b.dari * sp, y, (b.ke - b.dari) * sp) + teks(x0 + b.ke * sp + 6, y + 5, b.id, { size: 11, w: 800, anchor: 'start', fill: 'var(--muted)' });
    if (bantu) for (const t of [b.dari, b.ke]) s += garis(x0 + t * sp, y, x0 + t * sp, yr + 4, 'var(--coral)', 1.5, ' stroke-dasharray="4 3"');
  });
  s += kotakS(4, yr, W - 8, 40, '#ffe9a8', '#c98a00', 2, 4);
  for (let i = 0; i <= maks * 2; i++) {
    const x = x0 + (i * sp) / 2, besar = i % 2 === 0;
    s += garis(x, yr, x, yr + (besar ? 14 : 8), '#3b2600', besar ? 1.8 : 1);
    if (besar) s += teks(x, yr + 30, i / 2, { size: 12, w: 800, fill: '#3b2600' });
  }
  return s + teks(W - 10, yr + 30, 'cm', { size: 11, w: 800, fill: '#3b2600', anchor: 'end' }) + '</svg>';
}
function meteran(cm: number, bantu?: boolean): string {
  const m = Math.ceil(cm / 100) || 1, sp = Math.min(120, 330 / m), W = m * sp + 30, H = 76, rapat = m > 4;
  let s = buka(W, H, 'pita meter ' + cm + ' sentimeter');
  s += kotakS(10, 20, (cm / 100) * sp, 22, '#ffe9a8', '#c98a00', 2, 3);
  for (let i = 0; i <= m * 10; i++) {
    const x = 10 + (i * sp) / 10, besar = i % 10 === 0;
    if (i * 10 > cm + 0.1 && !besar) continue;
    if (rapat && !besar && i % 5 !== 0) continue;
    s += garis(x, 20, x, 20 + (besar ? 22 : 8), '#3b2600', besar ? 2 : 1);
    if (besar) s += teks(x, 58, i === 0 ? '0' : bantu ? fmtN(i * 10) + (rapat ? '' : ' cm') : i / 10 + ' m', { size: 11.5, w: 800 });
    if (m === 1 && !besar && i % 5 === 0) s += teks(x, 58, i * 10, { size: 10, w: 700, fill: 'var(--muted)' });
  }
  if (bantu && rapat) s += teks(W - 4, 74, 'cm', { size: 10, w: 800, anchor: 'end' });
  if (bantu && m > 1) for (let i = 0; i < m; i++) if ((i + 1) * 100 <= cm) s += teks(10 + i * sp + sp / 2, 14, rapat ? '1 m' : '1 m = 100 cm', { size: 10.5, w: 800, fill: 'var(--coral)' });
  if (bantu && m === 1) s += teks(10 + sp / 2, 14, '1 m = 100 cm', { size: 11, w: 800, fill: 'var(--coral)' });
  return s + '</svg>';
}
function dial(g: number, maks: number, benda: string, alat: Alat, bantu?: boolean): string {
  const W = 220, cx = 110, cy = 150, R = 78;
  let s = buka(W, 240, 'timbangan jarum');
  s += '<rect x="52" y="44" width="116" height="10" rx="4" fill="#9db7c0"/>' + alat.benda(benda, 110, 26, 42);
  s += kotakS(28, 62, 164, 170, '#e04e2b', '#a83418', 2, 20) + '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="#fff" stroke="var(--ink)" stroke-width="3"/>';
  const lang = maks / 50;
  for (let i = 0; i < lang; i++) {
    const a = (i / lang) * 2 * Math.PI - Math.PI / 2, besar = i % 2 === 0;
    s += garis(cx + (R - (besar ? 14 : 8)) * Math.cos(a), cy + (R - (besar ? 14 : 8)) * Math.sin(a), cx + (R - 2) * Math.cos(a), cy + (R - 2) * Math.sin(a), '#222', besar ? 2.4 : 1.4);
    if (besar) s += teks(cx + (R - 26) * Math.cos(a), cy + (R - 26) * Math.sin(a) + 4, i * 50, { size: 10.5, w: 800, fill: '#222' });
    else if (bantu) s += teks(cx + (R - 22) * Math.cos(a), cy + (R - 22) * Math.sin(a) + 3, i * 50, { size: 7.5, w: 700, fill: '#e04e2b' });
  }
  const a = (g / maks) * 2 * Math.PI - Math.PI / 2;
  s += garis(cx, cy, cx + (R - 12) * Math.cos(a), cy + (R - 12) * Math.sin(a), '#e04e2b', 3.5, ' stroke-linecap="round"') + '<circle cx="' + cx + '" cy="' + cy + '" r="5" fill="#222"/>' + teks(cx, cy + 28, 'gram', { size: 10, w: 800, fill: '#222' });
  return s + '</svg>';
}
const BUAH_BESAR: Record<string, string> = { semangka: '#35a457', pepaya: '#ff9a1a', nanas: '#ffc21a', labu: '#ff9a1a', gula: '#f4f7fb' };
function neracaG(benda: string, beban: number[]): string {
  const W = 330;
  let s = buka(W, 194, 'timbangan seimbang: ' + benda + ' dan anak timbangan ' + beban.map((b) => (b >= 1000 ? b / 1000 + ' kg' : b + ' g')).join(', '));
  s += garis(40, 70, W - 40, 70, 'var(--ink)', 5) + '<path d="M' + (W / 2 - 16) + ' 160 L' + W / 2 + ' 70 L' + (W / 2 + 16) + ' 160Z" fill="var(--ink)"/>';
  s += '<path d="M30 110 h110 l-10 12 h-90z" fill="var(--sand)" stroke="var(--sand2)" stroke-width="2"/><path d="M' + (W - 140) + ' 110 h110 l-10 12 h-90z" fill="var(--sand)" stroke="var(--sand2)" stroke-width="2"/>';
  s += garis(85, 70, 85, 110, 'var(--muted)', 2) + garis(W - 85, 70, W - 85, 110, 'var(--muted)', 2);
  const c = BUAH_BESAR[benda] || '#35a457';
  s += benda === 'gula' ? kotakS(60, 64, 50, 46, '#f4f7fb', '#6c8790', 2, 6) + teks(85, 92, 'gula', { size: 11, w: 800 }) : '<ellipse cx="85" cy="90" rx="' + (benda === 'nanas' ? 18 : 30) + '" ry="20" fill="' + c + '" stroke="rgba(0,0,0,.3)" stroke-width="2"/>' + teks(85, 95, benda, { size: 10.5, w: 800, fill: '#fff' });
  // Anak timbangan dijajarkan di piring kanan; tulisannya di bawah piring agar tetap terbaca.
  const ws = beban.map((b) => (b >= 1000 ? 30 : b >= 500 ? 26 : b >= 200 ? 22 : b >= 100 ? 19 : 16)), muat = 104, f = Math.min(1, muat / (ws.reduce((a, b) => a + b, 0) + 3 * (ws.length - 1)));
  let x = W - 136;
  beban.forEach((b, i) => {
    const w = ws[i] * f, h = w * 0.95;
    s += '<path d="M' + r1(x + 2) + ' 110 l2.5 ' + r1(-h) + ' h' + r1(w - 9) + ' l2.5 ' + r1(h) + 'z" fill="#8d9aa5" stroke="#5f6b75" stroke-width="1.5"/>';
    x += w + 3 * f;
  });
  const tulisan = beban.map((b) => (b >= 1000 ? b / 1000 + ' kg' : b + ' g')).join(' + ');
  s += teks(W / 2, 186, 'Anak timbangan: ' + tulisan, { size: tulisan.length > 26 ? 11 : 12.5, w: 800 });
  return s + '</svg>';
}
function petak(bangun: { sel: number[][]; setengah?: number[][]; label?: string }[], bantu?: boolean): string {
  const c = 26;
  const ukuran = bangun.map((b) => { const all = [...b.sel, ...(b.setengah || [])]; return { w: Math.max(...all.map((q) => q[0])) + 1, h: Math.max(...all.map((q) => q[1])) + 1 }; });
  const W = ukuran.reduce((s, u) => s + (u.w + 1) * c + 14, 10), H = Math.max(...ukuran.map((u) => u.h + 1)) * c + (bangun.some((b) => b.label) ? 26 : 10);
  let s = buka(W, H, 'bangun pada kertas berpetak'), x0 = 10;
  bangun.forEach((b, k) => {
    const u = ukuran[k], y0 = b.label ? 24 : 6;
    for (let i = 0; i <= u.w + 1; i++) s += garis(x0 + i * c, y0, x0 + i * c, y0 + (u.h + 1) * c, 'var(--line)', 1);
    for (let j = 0; j <= u.h + 1; j++) s += garis(x0, y0 + j * c, x0 + (u.w + 1) * c, y0 + j * c, 'var(--line)', 1);
    const off = c / 2;
    let no = 0;
    b.sel.slice().sort((p, q) => p[1] - q[1] || p[0] - q[0]).forEach(([x, y]) => {
      s += kotakS(x0 + off + x * c, y0 + off + y * c, c, c, WARNA[k % 2 ? 1 : 0], 'var(--ink)', 1.5);
      if (bantu) s += teks(x0 + off + x * c + c / 2, y0 + off + y * c + c / 2 + 4, ++no, { size: 10.5, w: 800, fill: '#fff' });
    });
    (b.setengah || []).forEach(([x, y, o]) => {
      const X = x0 + off + x * c, Y = y0 + off + y * c;
      const tri: Titik[] = o === 0 ? [[X, Y + c], [X + c, Y + c], [X + c, Y]] : o === 1 ? [[X, Y + c], [X + c, Y + c], [X, Y]] : [[X, Y], [X, Y + c], [X + c, Y + c]];
      s += '<polygon points="' + pts(tri) + '" fill="' + WARNA[k % 2 ? 1 : 0] + '" stroke="var(--ink)" stroke-width="1.5" opacity=".85"/>';
      if (bantu) s += teks(X + c * (o === 1 ? 0.33 : 0.67), Y + c * 0.8, '½', { size: 10, w: 800, fill: '#fff' });
    });
    if (b.label) s += teks(x0 + ((u.w + 1) * c) / 2, 17, 'Bangun ' + b.label, { size: 13, w: 800 });
    x0 += (u.w + 1) * c + 14;
  });
  return s + '</svg>';
}
function kubusIso(x: number, y: number, a: number, warna = '#1ca3cc'): string {
  const dx = a * 0.5, dy = a * 0.35;
  return '<path d="M' + r1(x) + ' ' + r1(y) + ' l' + r1(dx) + ' ' + r1(-dy) + ' h' + r1(a) + ' l' + r1(-dx) + ' ' + r1(dy) + 'z" fill="#9fe0f2" stroke="#0b6f8c" stroke-width="1.2"/>' +
    '<path d="M' + r1(x + a) + ' ' + r1(y) + ' l' + r1(dx) + ' ' + r1(-dy) + ' v' + r1(a) + ' l' + r1(-dx) + ' ' + r1(dy) + 'z" fill="#1083a6" stroke="#0b6f8c" stroke-width="1.2"/>' +
    '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(a) + '" height="' + r1(a) + '" fill="' + warna + '" stroke="#0b6f8c" stroke-width="1.2"/>';
}
function kubus(p: number, l: number, t: number, bantu?: boolean): string {
  const a = 26, dx = a * 0.5, dy = a * 0.35, celah = bantu ? 16 : 0;
  const W = p * a + l * dx + 20 + (bantu ? 70 : 0), H = t * a + l * dy + (t - 1) * celah + 20;
  let s = buka(W, H, 'balok dari kubus ' + p + ' × ' + l + ' × ' + t);
  for (let k = t - 1; k >= 0; k--) {
    const naik = (t - 1 - k) * celah;
    for (let j = l - 1; j >= 0; j--) for (let i = 0; i < p; i++) {
      const x = 10 + i * a + j * dx, y = H - 10 - (k + 1) * a - j * dy - (k * celah) + 0 * naik;
      s += kubusIso(x, y, a);
    }
    if (bantu) s += teks(p * a + l * dx + 24, H - 10 - k * (a + celah) - a / 2 - (l * dy) / 2 + 4, 'lapisan ' + (t - k), { size: 11, w: 800, anchor: 'start', fill: 'var(--coral)' });
  }
  return s + '</svg>';
}
function menara(grup: { h: number[]; label?: string }[], bantu?: boolean): string {
  const a = 24, mx = Math.max(...grup.flatMap((g) => g.h));
  const W = grup.reduce((s, g) => s + g.h.length * (a + 4) + 30, 10), H = mx * a + 30 + (grup.some((g) => g.label) ? 22 : 0) + (bantu ? 16 : 0);
  let s = buka(W, H, 'menara kubus'), x = 14;
  const dasar = H - 16 - (bantu ? 16 : 0);
  grup.forEach((g) => {
    if (g.label) s += teks(x + (g.h.length * (a + 4)) / 2, 16, 'Bangunan ' + g.label, { size: 12.5, w: 800 });
    g.h.forEach((h, i) => {
      for (let k = 0; k < h; k++) s += kubusIso(x + i * (a + 4), dasar - (k + 1) * a, a - 4, WARNA[(i + (g.label === 'B' ? 1 : 0)) % 4]);
      if (bantu) s += teks(x + i * (a + 4) + a / 2 - 2, H - 6, h, { size: 12, w: 800, fill: 'var(--coral)' });
    });
    s += garis(x - 6, dasar, x + g.h.length * (a + 4) + 4, dasar, 'var(--ink)', 2);
    x += g.h.length * (a + 4) + 30;
  });
  return s + '</svg>';
}
// ---------- Geometri ----------
const jarak = (p: Titik, q: Titik) => Math.hypot(p[0] - q[0], p[1] - q[1]);
/** Skalakan titik ke kotak gambar (y dibalik supaya ke atas). */
function skala(titik: Titik[], kotakW: number, kotakH: number, pad: number, semua?: Titik[]): { p: Titik[]; f: (q: Titik) => Titik; k: number } {
  const ref = semua || titik, xs = ref.map((q) => q[0]), ys = ref.map((q) => q[1]);
  const w = Math.max(...xs) - Math.min(...xs) || 1, h = Math.max(...ys) - Math.min(...ys) || 1, k = Math.min((kotakW - 2 * pad) / w, (kotakH - 2 * pad) / h);
  const ox = pad + (kotakW - 2 * pad - w * k) / 2, oy = pad + (kotakH - 2 * pad - h * k) / 2;
  const f = (q: Titik): Titik => [ox + (q[0] - Math.min(...xs)) * k, oy + (Math.max(...ys) - q[1]) * k];
  return { p: titik.map(f), f, k };
}
function poligonSvg(titik: Titik[], tandai?: boolean, warna?: string, ukuran = 190): string {
  const { p } = skala(titik, ukuran, ukuran * 0.85, 26), n = p.length;
  let s = buka(ukuran, ukuran * 0.85, 'bangun datar dengan ' + n + ' sisi');
  s += '<polygon points="' + pts(p) + '" fill="rgba(28,163,204,.2)" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/>';
  const L = titik.map((q, i) => jarak(q, titik[(i + 1) % n]));
  if (tandai) {
    // sisi sama panjang
    const grup: number[] = L.map(() => 0);
    let g = 0;
    L.forEach((x, i) => { if (grup[i]) return; const sama = L.map((y, j) => (Math.abs(x - y) / x < 0.01 ? j : -1)).filter((j) => j >= 0); if (sama.length > 1) { g++; sama.forEach((j) => { grup[j] = g; }); } });
    p.forEach((a, i) => {
      if (!grup[i]) return;
      const b = p[(i + 1) % n], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, ln = jarak(a, b), ux = (b[0] - a[0]) / ln, uy = (b[1] - a[1]) / ln;
      for (let t = 0; t < grup[i]; t++) { const o = (t - (grup[i] - 1) / 2) * 5; s += garis(mx + ux * o - uy * 7, my + uy * o + ux * 7, mx + ux * o + uy * 7, my + uy * o - ux * 7, 'var(--coral)', 2.4); }
    });
    // sudut siku-siku
    p.forEach((b, i) => {
      const a = p[(i + n - 1) % n], c = p[(i + 1) % n], v = [a[0] - b[0], a[1] - b[1]], w = [c[0] - b[0], c[1] - b[1]];
      const cos = (v[0] * w[0] + v[1] * w[1]) / (Math.hypot(v[0], v[1]) * Math.hypot(w[0], w[1]));
      if (Math.abs(cos) < 0.01) { const k = 11, va = [(v[0] / Math.hypot(v[0], v[1])) * k, (v[1] / Math.hypot(v[0], v[1])) * k], wa = [(w[0] / Math.hypot(w[0], w[1])) * k, (w[1] / Math.hypot(w[0], w[1])) * k]; s += '<path d="M' + r1(b[0] + va[0]) + ' ' + r1(b[1] + va[1]) + ' l' + r1(wa[0]) + ' ' + r1(wa[1]) + ' l' + r1(-va[0]) + ' ' + r1(-va[1]) + '" fill="none" stroke="var(--coral)" stroke-width="2"/>'; }
    });
    // sisi sejajar (segiempat)
    if (n === 4) {
      let pasang = 0;
      for (const [i, j] of [[0, 2], [1, 3]]) {
        const a = p[i], b = p[(i + 1) % 4], c = p[j], d = p[(j + 1) % 4], cr = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]);
        if (Math.abs(cr) / (jarak(a, b) * jarak(c, d)) < 0.01) {
          pasang++;
          for (const [u, v] of [[a, b], [c, d]]) {
            const mx = (u[0] + v[0]) / 2, my = (u[1] + v[1]) / 2, ln = jarak(u, v), ux = (v[0] - u[0]) / ln, uy = (v[1] - u[1]) / ln, sgn = u === a ? 1 : -1;
            for (let t = 0; t < pasang; t++) { const o = 12 + t * 6; s += '<path d="M' + r1(mx + sgn * ux * o - uy * 0 - sgn * ux * 6 - uy * 5) + ' ' + r1(my + sgn * uy * o - sgn * uy * 6 + ux * 5) + ' L' + r1(mx + sgn * ux * o) + ' ' + r1(my + sgn * uy * o) + ' L' + r1(mx + sgn * ux * o - sgn * ux * 6 + uy * 5) + ' ' + r1(my + sgn * uy * o - sgn * uy * 6 - ux * 5) + '" fill="none" stroke="#1f7d3e" stroke-width="2.2"/>'; }
          }
        }
      }
    }
  }
  if (warna === 'ukur') {
    const mn = Math.min(...L);
    p.forEach((a, i) => {
      const b = p[(i + 1) % n], cx = p.reduce((q, x) => q + x[0], 0) / n, cy = p.reduce((q, x) => q + x[1], 0) / n, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, d = Math.hypot(mx - cx, my - cy) || 1;
      s += teks(mx + ((mx - cx) / d) * 16, my + ((my - cy) / d) * 16 + 4, String(Math.round((L[i] / mn) * 30) / 10).replace('.', ',') + ' cm', { size: 10.5, w: 800, fill: '#0b6f8c' });
    });
  }
  if (warna === 'nomor') p.forEach((a, i) => { s += '<circle cx="' + r1(a[0]) + '" cy="' + r1(a[1]) + '" r="9" fill="var(--sun)"/>' + teks(a[0], a[1] + 4, i + 1, { size: 10.5, w: 800, fill: '#3b2600' }); });
  return s + '</svg>';
}
function tutup(luar: Titik[], keping: Titik[], isi?: Titik[][]): string {
  // Bangun dan potongan memakai skala yang sama, agar anak bisa membandingkan ukurannya.
  const W = 330, H = 170, bx = (t: Titik[]) => { const xs = t.map((q) => q[0]), ys = t.map((q) => q[1]); return { x: Math.min(...xs), y: Math.max(...ys), w: Math.max(...xs) - Math.min(...xs) || 1, h: Math.max(...ys) - Math.min(...ys) || 1 }; };
  const L = bx(luar), Q = bx(keping), k = Math.min((210 - 28) / L.w, (H - 28) / L.h, 84 / Q.w, (H - 40) / Q.h);
  const lx = 14 + (182 - L.w * k) / 2, ly = 14 + (H - 28 - L.h * k) / 2, f = (q: Titik): Titik => [lx + (q[0] - L.x) * k, ly + (L.y - q[1]) * k];
  let s = buka(W, H, 'bangun dan potongan untuk menutupnya');
  s += '<polygon points="' + pts(luar.map(f)) + '" fill="var(--card)" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/>';
  (isi || []).forEach((q, i) => { s += '<polygon points="' + pts(q.map(f)) + '" fill="' + WARNA[i % 3] + '" opacity=".75" stroke="var(--ink)" stroke-width="1.5"/>'; });
  const ox = 230 + (94 - Q.w * k) / 2, oy = (H - 22 - Q.h * k) / 2;
  s += '<polygon points="' + pts(keping.map((q) => [ox + (q[0] - Q.x) * k, oy + (Q.y - q[1]) * k])) + '" fill="' + WARNA[1] + '" stroke="var(--ink)" stroke-width="2"/>' + teks(277, H - 6, 'potongan', { size: 11.5, w: 800, fill: 'var(--muted)' });
  return s + garis(220, 10, 220, H - 10, 'var(--line)', 2, ' stroke-dasharray="4 4"') + '</svg>';
}
function keping(bagian: Titik[][], pisah?: boolean): string {
  const semua = bagian.flat(), cx = semua.reduce((s, q) => s + q[0], 0) / semua.length, cy = semua.reduce((s, q) => s + q[1], 0) / semua.length;
  const geser = bagian.map((b) => { const bx = b.reduce((s, q) => s + q[0], 0) / b.length - cx, by = b.reduce((s, q) => s + q[1], 0) / b.length - cy, d = Math.hypot(bx, by) || 1; return pisah ? [(bx / d) * 0.32, (by / d) * 0.32] : [0, 0]; });
  const dipindah = bagian.map((b, i) => b.map((q) => [q[0] + geser[i][0], q[1] + geser[i][1]] as Titik));
  const { f } = skala(dipindah.flat(), 260, 170, 18, dipindah.flat());
  let s = buka(260, 170, pisah ? 'potongan-potongan yang akan digabung' : 'bangun dengan garis potong');
  dipindah.forEach((b, i) => { s += '<polygon points="' + pts(b.map(f)) + '" fill="' + WARNA[i % 3] + '" fill-opacity=".55" stroke="var(--ink)" stroke-width="2.4"' + (pisah ? '' : ' stroke-dasharray="7 5"') + ' stroke-linejoin="round"/>'; });
  if (!pisah) {
    // garis luar: sisi yang hanya dimiliki satu potongan
    const k = (a: Titik, b: Titik) => [a, b].map((q) => q[0].toFixed(3) + ',' + q[1].toFixed(3)).sort().join('|');
    const hit = new Map<string, [Titik, Titik]>(), cnt = new Map<string, number>();
    bagian.forEach((b) => b.forEach((q, i) => { const r = b[(i + 1) % b.length], key = k(q, r); cnt.set(key, (cnt.get(key) || 0) + 1); hit.set(key, [q, r]); }));
    for (const [key, [a, b]] of hit) if (cnt.get(key) === 1) { const A = f(a), B = f(b); s += garis(A[0], A[1], B[0], B[1], 'var(--ink)', 3.2, ' stroke-linecap="round"'); }
  } else {
    dipindah.forEach((b, i) => {
      const bx = b.reduce((s2, q) => s2 + q[0], 0) / b.length, by = b.reduce((s2, q) => s2 + q[1], 0) / b.length, A = f([bx, by]), B = f([bx - geser[i][0] * 0.9, by - geser[i][1] * 0.9]);
      if (Math.hypot(geser[i][0], geser[i][1]) > 0) s += garis(A[0], A[1], B[0], B[1], 'var(--coral)', 2.4) + '<circle cx="' + r1(B[0]) + '" cy="' + r1(B[1]) + '" r="3.5" fill="var(--coral)"/>';
    });
  }
  return s + '</svg>';
}
function jam24(h: number, m: number, bantu?: boolean): string {
  const R = 72, c = 92, W = 184;
  let s = buka(W, 222, 'jam analog, waktu ' + (h < 11 ? 'pagi' : h < 15 ? 'siang' : h < 18 ? 'sore' : 'malam'));
  s += '<circle cx="' + c + '" cy="' + c + '" r="' + R + '" fill="var(--card)" stroke="var(--ink)" stroke-width="4"/>';
  for (let i = 1; i <= 12; i++) {
    const a = (i * Math.PI) / 6 - Math.PI / 2;
    s += teks(c + (R - 16) * Math.cos(a), c + (R - 16) * Math.sin(a) + 6, i, { size: 15, w: 800 });
    if (bantu) s += teks(c + (R - 34) * Math.cos(a), c + (R - 34) * Math.sin(a) + 4, i + 12 === 24 ? '00' : i + 12, { size: 9.5, w: 800, fill: '#8a5cd6' }) + teks(c + (R + 12) * Math.cos(a), c + (R + 12) * Math.sin(a) + 4, String((i % 12) * 5).padStart(2, '0'), { size: 9.5, w: 800, fill: 'var(--coral)' });
  }
  const aj = (((h % 12) + m / 60) * Math.PI) / 6 - Math.PI / 2, am = (m * Math.PI) / 30 - Math.PI / 2;
  s += garis(c, c, c + 34 * Math.cos(aj), c + 34 * Math.sin(aj), 'var(--ink)', 7, ' stroke-linecap="round"') + garis(c, c, c + 54 * Math.cos(am), c + 54 * Math.sin(am), 'var(--coral)', 4, ' stroke-linecap="round"') + '<circle cx="' + c + '" cy="' + c + '" r="5" fill="var(--ink)"/>';
  const malam = h >= 18 || h < 5, bag = h < 4 ? 'dini hari' : h < 11 ? 'pagi' : h < 15 ? 'siang' : h < 18 ? 'sore' : 'malam';
  s += malam ? '<path d="M60 206 a12 12 0 1 0 12 -14 a9 9 0 1 1 -12 14z" fill="#ffc21a"/>' : '<circle cx="66" cy="200" r="9" fill="#ffc21a"/>' + [0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const a = (k * Math.PI) / 4; return garis(66 + 12 * Math.cos(a), 200 + 12 * Math.sin(a), 66 + 16 * Math.cos(a), 200 + 16 * Math.sin(a), '#ff9a1a', 2); }).join('');
  return s + teks(88, 205, bag, { size: 14, w: 800, anchor: 'start' }) + '</svg>';
}
function jaring(sel: number[][]): string {
  const c = 22, w = Math.max(...sel.map((q) => q[0])) + 1, h = Math.max(...sel.map((q) => q[1])) + 1;
  let s = buka(w * c + 8, h * c + 8, 'enam persegi tersambung');
  sel.forEach(([x, y]) => { s += kotakS(4 + x * c, 4 + y * c, c, c, '#9fe0f2', 'var(--ink)', 1.8); });
  return s + '</svg>';
}
function jaringBangun(b: string): string {
  const c = 30;
  let s = buka(200, 150, 'jaring-jaring ' + (JARING_BANGUN[b]?.nama ?? ''));
  const ps = (x: number, y: number, w: number, h: number, f = '#9fe0f2') => kotakS(x, y, w, h, f, 'var(--ink)', 1.8);
  const tri = (a: Titik, b2: Titik, c2: Titik) => '<polygon points="' + pts([a, b2, c2]) + '" fill="#ffd27a" stroke="var(--ink)" stroke-width="1.8"/>';
  if (b === 'kubus') { [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]].forEach(([x, y]) => { s += ps(40 + x * c, 30 + y * c, c, c); }); }
  else if (b === 'balok') { s += ps(70, 6, 60, 30) + ps(70, 36, 60, 30) + ps(70, 66, 60, 30) + ps(70, 96, 60, 30) + ps(40, 36, 30, 30, '#ffd27a') + ps(130, 36, 30, 30, '#ffd27a'); }
  else if (b === 'prisma') { const h = 26; s += ps(40, 40, 40, 60) + ps(80, 40, 40, 60) + ps(120, 40, 40, 60) + tri([80, 40], [120, 40], [100, 40 - h * 1.33]) + tri([80, 100], [120, 100], [100, 100 + h * 1.33]); }
  else { s += ps(75, 50, 50, 50) + tri([75, 50], [125, 50], [100, 10]) + tri([75, 100], [125, 100], [100, 140]) + tri([75, 50], [75, 100], [35, 75]) + tri([125, 50], [125, 100], [165, 75]); }
  return s + '</svg>';
}
function koord(titik: { n: string; x: number; y: number }[], maks: number, bantu?: boolean): string {
  const c = Math.min(30, 230 / maks), x0 = 30, W = x0 + maks * c + 22, H = maks * c + 46, y0 = H - 24;
  let s = buka(W, H, 'bidang koordinat');
  for (let i = 0; i <= maks; i++) {
    s += garis(x0 + i * c, y0, x0 + i * c, y0 - maks * c, 'var(--line)', 1) + garis(x0, y0 - i * c, x0 + maks * c, y0 - i * c, 'var(--line)', 1);
    s += teks(x0 + i * c, y0 + 16, i, { size: 11, w: 800 }) + (i ? teks(x0 - 10, y0 - i * c + 4, i, { size: 11, w: 800 }) : '');
  }
  s += garis(x0, y0, x0 + maks * c + 8, y0, 'var(--ink)', 2.5) + garis(x0, y0, x0, y0 - maks * c - 8, 'var(--ink)', 2.5) + ujung(x0 + maks * c + 18, y0, 'kanan') + ujung(x0, y0 - maks * c - 18, 'atas');
  titik.forEach((p) => {
    const X = x0 + p.x * c, Y = y0 - p.y * c;
    if (bantu) s += garis(X, Y, X, y0, 'var(--coral)', 1.6, ' stroke-dasharray="4 3"') + garis(X, Y, x0, Y, 'var(--coral)', 1.6, ' stroke-dasharray="4 3"');
    s += '<circle cx="' + r1(X) + '" cy="' + r1(Y) + '" r="6" fill="var(--sea)" stroke="#fff" stroke-width="2"/>' + teks(X + 10, Y - 8, p.n, { size: 13, w: 800, anchor: 'start', fill: 'var(--sea)' });
  });
  return bersumbu(s + '</svg>', { x: 'ke kanan (mendatar)', y: 'ke atas (tegak)' });
}
// ---------- Data ----------
function tabel(judul: string, kolom: string[], baris: { label: string; n: number }[]): string {
  const W = 260, rh = 30, H = 34 + (baris.length + 1) * rh + 6;
  let s = buka(W, H, 'tabel ' + judul) + teks(W / 2, 20, judul, { size: 13, w: 800 });
  const y0 = 30;
  s += kotakS(6, y0, W - 12, rh, 'rgba(28,163,204,.18)', 'var(--line)', 1.5) + teks(70, y0 + 20, kolom[0], { size: 12.5, w: 800 }) + teks(190, y0 + 20, kolom[1], { size: 12.5, w: 800 });
  baris.forEach((b, i) => {
    const y = y0 + (i + 1) * rh;
    s += kotakS(6, y, W - 12, rh, i % 2 ? 'var(--kotak)' : 'var(--card)', 'var(--line)', 1.5) + teks(70, y + 20, b.label.charAt(0).toUpperCase() + b.label.slice(1), { size: 13 }) + teks(190, y + 20, b.n, { size: 14, w: 800 });
  });
  return s + garis(130, y0, 130, y0 + (baris.length + 1) * rh, 'var(--line)', 1.5) + '</svg>';
}
function pikto2(baris: { id: string; n: number }[], kunci: number, alat: Alat, bantu?: boolean): string {
  const iw = 30, mx = Math.max(...baris.map((b) => b.n / kunci), 1), W = 86 + mx * iw + 14, rh = bantu ? 48 : 40, H = baris.length * rh + 36;
  let s = buka(W, H, 'piktogram buah kesukaan, satu gambar untuk ' + kunci + ' anak');
  baris.forEach((b, i) => {
    const y = 4 + i * rh;
    s += teks(6, y + 24, b.id, { size: 13.5, w: 800, anchor: 'start' }) + garis(80, y, 80, y + rh, 'var(--line)', 1.5);
    for (let k = 0; k < b.n / kunci; k++) {
      s += alat.benda(b.id, 86 + k * iw + iw / 2, y + 19, 27);
      if (bantu) s += teks(86 + k * iw + iw / 2, y + 44, (k + 1) * kunci, { size: 10, w: 800, fill: 'var(--coral)' });
    }
  });
  return s + kotakS(4, H - 28, 150, 24, 'var(--kotak)', 'var(--line)', 1, 6) + alat.benda(baris[0]?.id ?? 'apel', 20, H - 16, 18) + teks(34, H - 11, '= ' + kunci + ' anak', { size: 12.5, w: 800, anchor: 'start' }) + '</svg>';
}
function batang(judul: string, baris: { label: string; n: number | null }[], maks: number, sumbu: Sumbu, bantu?: boolean): string {
  const bw = 40, gap = 16, x0 = 34, ch = 14, W = x0 + baris.length * (bw + gap) + 10, y0 = 32 + maks * ch, H = y0 + 24;
  let s = buka(W, H, 'diagram batang ' + judul) + teks(W / 2, 16, judul, { size: 12.5, w: 800 });
  for (let i = 0; i <= maks; i++) {
    const y = y0 - i * ch;
    s += garis(x0, y, W - 6, y, i ? 'var(--line)' : 'var(--ink)', i ? 1 : 2.2) + teks(x0 - 8, y + 4, i, { size: 11, w: 800, anchor: 'end' });
  }
  baris.forEach((b, i) => {
    const x = x0 + gap / 2 + i * (bw + gap);
    if (b.n == null) s += kotakS(x, y0 - 4 * ch, bw, 4 * ch, 'none', 'var(--coral)', 2, 3).replace('/>', ' stroke-dasharray="5 4"/>') + teks(x + bw / 2, y0 - 2 * ch + 6, '?', { size: 18, w: 800, fill: 'var(--coral)' });
    else {
      s += kotakS(x, y0 - b.n * ch, bw, b.n * ch, WARNA[i % WARNA.length], 'var(--ink)', 1.5, 2);
      if (bantu) s += garis(x0, y0 - b.n * ch, x, y0 - b.n * ch, 'var(--coral)', 1.6, ' stroke-dasharray="4 3"');
    }
    s += teks(x + bw / 2, y0 + 16, (sumbu.x === 'Camilan' && CAMILAN.find((c) => c.id === b.label)?.nama) || b.label, { size: b.label.length > 7 ? 9.5 : 11, w: 800 });
  });
  return bersumbu(s + garis(x0, y0, x0, 20, 'var(--ink)', 2.2) + ujung(x0, 14, 'atas') + '</svg>', sumbu);
}
function dotplot(judul: string, lo: number, nilai: number[], satuan: string, sumbu: Sumbu): string {
  const cw = 46, d = 16, mx = Math.max(...nilai, 1), W = nilai.length * cw + 30, y0 = 26 + mx * d + 8, H = y0 + 26;
  let s = buka(W, H, 'diagram titik ' + judul) + teks(W / 2, 16, judul, { size: 12.5, w: 800 });
  s += garis(10, y0, W - 10, y0, 'var(--ink)', 2.5);
  nilai.forEach((n, i) => {
    const x = 22 + i * cw + cw / 2 - 8;
    s += garis(x, y0 - 4, x, y0 + 4, 'var(--ink)', 2) + teks(x, y0 + 20, lo + i, { size: 13, w: 800 });
    for (let k = 0; k < n; k++) s += '<circle cx="' + x + '" cy="' + (y0 - 10 - k * d) + '" r="6.5" fill="var(--sea)"/>' + (satuan === 'nomor' ? teks(x, y0 - 6 - k * d, k + 1, { size: 9, w: 800, fill: '#fff' }) : '');
  });
  return bersumbu(s + '</svg>', sumbu);
}
function kantong(isi: Record<string, number>): string {
  const daftar = Object.entries(isi).flatMap(([w, n]) => Array.from({ length: n }, () => w)), W = 260, H = 160;
  let s = buka(W, H, 'kantong berisi ' + Object.entries(isi).map(([w, n]) => n + ' kelereng ' + w).join(', '));
  s += '<path d="M40 40 Q30 150 80 150 H160 Q210 150 200 40 Q120 60 40 40Z" fill="#c7782f" stroke="#7a4a1a" stroke-width="3"/><path d="M40 40 Q120 24 200 40" fill="none" stroke="#7a4a1a" stroke-width="3"/>';
  const urut = daftar.map((w, i) => ({ w, i })).sort((a, b) => ((a.i * 7) % 11) - ((b.i * 7) % 11));
  urut.forEach((m, k) => { s += '<circle cx="' + (66 + (k % 6) * 22) + '" cy="' + (128 - Math.floor(k / 6) * 20) + '" r="9" fill="' + (WHEX[m.w] || '#999') + '" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/>'; });
  Object.entries(isi).forEach(([w, n], i) => { s += '<circle cx="222" cy="' + (30 + i * 22) + '" r="7" fill="' + (WHEX[w] || '#999') + '"/>' + teks(234, 34 + i * 22, n, { size: 13, w: 800, anchor: 'start' }); });
  return s + '</svg>';
}

export function visualP2(v: VisualP2, alat: Alat): string {
  switch (v.type) {
    case 'blokRibu': return blokRibu(v.r, v.h, v.p, v.s, v.label);
    case 'tabelNilai': return tabelNilai(v.ns, v.sorot);
    case 'garisN': return garisN(v);
    case 'bersusun': return bersusun(v.a, v.b, v.op, v.kolom);
    case 'larik': return larik(v.r, v.k, v.potong);
    case 'bagi': return bagi(v.n, v.k, v.isi);
    case 'pecahan': return pecahan(v.bar);
    case 'persen': return persen(v.n, v.per);
    case 'termo': return termo(v.suhu, v.lo, v.hi, v.bantu);
    case 'model': return model(v.total, v.bagian);
    case 'tumbuh': return tumbuh(v.a, v.b, v.tahap, v.bantu);
    case 'persegiTitik': return persegiTitik(v.tahap, v.bantu);
    case 'penggaris': return penggaris(v.benda, v.maks, v.bantu);
    case 'meteran': return meteran(v.cm, v.bantu);
    case 'dial': return dial(v.g, v.maks, v.benda, alat, v.bantu);
    case 'neracaG': return neracaG(v.benda, v.beban);
    case 'petak': return petak(v.bangun, v.bantu);
    case 'kubus': return kubus(v.p, v.l, v.t, v.bantu);
    case 'menara': return menara(v.grup, v.bantu);
    case 'poligon': return poligonSvg(v.titik, v.tandai, v.warna);
    case 'tutup': return tutup(v.luar, v.keping, v.isi);
    case 'keping': return keping(v.bagian, v.pisah);
    case 'jam24': return jam24(v.h, v.m, v.bantu);
    case 'jaring': return jaring(v.sel);
    case 'jaringBangun': return jaringBangun(v.b);
    case 'koord': return koord(v.titik, v.maks, v.bantu);
    case 'tabel': return tabel(v.judul, v.kolom, v.baris);
    case 'pikto2': return pikto2(v.baris, v.kunci, alat, v.bantu);
    case 'batang': return batang(v.judul, v.baris, v.maks, v.sumbu, v.bantu);
    case 'dotplot': return dotplot(v.judul, v.lo, v.nilai, v.satuan, v.sumbu);
    case 'kantong': return kantong(v.isi);
  }
  return '';
}
