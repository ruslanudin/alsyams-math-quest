/* Gambar SVG untuk Pulau 4 (Lembah Bilangan Bulat). Dipanggil dari gfx.ts lewat visualP4.
   Semua gambar milik aplikasi; teks dari mesin soal di-escape. Lebar gambar paling banyak sekitar 350, supaya terbaca di layar ponsel. */
import type { Titik } from './pulau2.ts';
import { fmtN } from './pulau2.ts';
import type { VisualP4 } from './pulau4.ts';
import { bersumbu, namaXY, ujung } from './sumbu.ts';

const esc = (s: unknown): string => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } as Record<string, string>)[c]);
const r1 = (x: number) => Math.round(x * 10) / 10;
const buka = (w: number, h: number, label: string) => '<svg viewBox="0 0 ' + r1(w) + ' ' + r1(h) + '" width="' + r1(w) + '" role="img" aria-label="' + esc(label) + '">';
const teks = (x: number, y: number, t: string | number, o: { size?: number; w?: number; fill?: string; anchor?: string } = {}) =>
  '<text x="' + r1(x) + '" y="' + r1(y) + '" text-anchor="' + (o.anchor || 'middle') + '" font-size="' + (o.size || 14) + '" font-weight="' + (o.w || 700) + '" fill="' + (o.fill || 'var(--ink)') + '">' + esc(t) + '</text>';
const garis = (x1: number, y1: number, x2: number, y2: number, st = 'var(--ink)', w = 2, extra = '') => '<line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '" stroke="' + st + '" stroke-width="' + w + '"' + extra + '/>';
const kotak = (x: number, y: number, w: number, h: number, fill: string, st = 'var(--ink)', sw = 1.5, rx = 0, extra = '') => '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="' + rx + '" fill="' + fill + '" stroke="' + st + '" stroke-width="' + sw + '"' + extra + '/>';
const pts = (p: Titik[]) => p.map((q) => r1(q[0]) + ',' + r1(q[1])).join(' ');
const PUTUS = ' stroke-dasharray="5 4"';
const TERANG = 'rgba(28,163,204,.18)';
const rad = (d: number) => (d * Math.PI) / 180;
const Z = (n: number) => fmtN(n);
/** Busur sudut dari arah a0 ke a1 (derajat, berlawanan jarum jam, y ke atas) di pusat (cx, cy). */
function busurSudut(cx: number, cy: number, r: number, a0: number, a1: number, warna: string, w = 2.4): string {
  const p = (d: number) => [cx + r * Math.cos(rad(d)), cy - r * Math.sin(rad(d))];
  const [x0, y0] = p(a0), [x1, y1] = p(a1), besar = ((a1 - a0) % 360 + 360) % 360 > 180 ? 1 : 0;
  return '<path d="M' + r1(x0) + ' ' + r1(y0) + ' A' + r + ' ' + r + ' 0 ' + besar + ' 0 ' + r1(x1) + ' ' + r1(y1) + '" fill="none" stroke="' + warna + '" stroke-width="' + w + '"/>';
}
const panahKepala = (x: number, y: number, sudut: number, warna: string, u = 8) => {
  const a = rad(sudut), b1 = a + 2.6, b2 = a - 2.6;
  return '<path d="M' + r1(x) + ' ' + r1(y) + ' L' + r1(x + u * Math.cos(b1)) + ' ' + r1(y + u * Math.sin(b1)) + ' L' + r1(x + u * Math.cos(b2)) + ' ' + r1(y + u * Math.sin(b2)) + 'z" fill="' + warna + '"/>';
};

// ---------- garis bilangan bulat ----------
/** Angka desimal untuk garis bilangan berskala: dzL(57938, 3) = "57,938". */
function dzL(n: number, dp: number): string {
  if (!dp) return Z(n);
  const s = n < 0 ? '−' : '', a = Math.abs(Math.round(n)), p = 10 ** dp, b = Math.floor(a / p), r = String(a % p).padStart(dp, '0').replace(/0+$/, '');
  return s + fmtN(b) + (r ? ',' + r : '');
}
function garisZ(v: Extract<VisualP4, { type: 'garisZ' }>): string {
  const { lo, hi } = v, per = v.per ?? 1, dp = Math.round(Math.log10(per)), L = (t: number) => dzL(t, dp);
  const W = 316, x0 = 22, n = hi - lo, sp = (W - 44) / n, lompatAda = !!v.lompat?.length, y = lompatAda ? 92 : 70;
  const X = (t: number) => x0 + (t - lo) * sp;
  const kecil = n <= 40 ? 1 : n <= 100 ? 5 : 10, labelStep = v.semua && n <= 24 ? 1 : n <= 12 ? 1 : n <= 40 ? 5 : n <= 100 ? 10 : 25;
  const titik = [...(v.titik ?? [])].sort((a, b) => a.v - b.v);
  // Label titik: di bawah garis; bila berdekatan, berselang-seling dua baris.
  const baris: number[] = [];
  titik.forEach((t, i) => { baris.push(i && X(t.v) - X(titik[i - 1].v) < 30 && baris[i - 1] === 0 ? 1 : 0); });
  const H = y + (baris.some((b) => b) ? 52 : 38);
  let s = buka(W, H, 'garis bilangan dari ' + L(lo) + ' sampai ' + L(hi)) + garis(x0 - 12, y, W - 10, y, 'var(--ink)', 3);
  s += '<path d="M' + (W - 5) + ' ' + y + ' l-9 -5 v10z" fill="var(--ink)"/><path d="M' + (x0 - 17) + ' ' + y + ' l9 -5 v10z" fill="var(--ink)"/>';
  const dekatTitik = (x: number) => titik.some((t) => Math.abs(X(t.v) - x) < 16);
  for (let t = Math.ceil(lo / kecil) * kecil; t <= hi; t += kecil) {
    const besar = v.hanya ? v.hanya.includes(t) : t % labelStep === 0 || t === 0, x = X(t);
    s += garis(x, y - (besar ? 11 : 6), x, y + (besar ? 11 : 6), t === 0 ? 'var(--coral)' : 'var(--ink)', besar ? 2.2 : 1.3);
    if (besar && !dekatTitik(x)) s += teks(x, y + 27, L(t), { size: labelStep === 1 && n > 14 ? 10.5 : 13, w: 800, fill: t === 0 ? 'var(--coral)' : 'var(--ink)' });
  }
  titik.forEach((t, i) => {
    const x = X(t.v);
    s += '<circle cx="' + r1(x) + '" cy="' + y + '" r="6" fill="var(--sea)" stroke="var(--ink)" stroke-width="1.5"/>' + teks(x, y + 27 + baris[i] * 15, t.label ?? L(t.v), { size: 13, w: 800, fill: 'var(--sea)' });
    if (t.n) s += teks(Math.max(24, Math.min(W - 24, x)), y - 16 - (i % 2) * 12, t.n, { size: 11, w: 800, fill: 'var(--sea)' });
  });
  for (const l of v.lompat ?? []) {
    const a = X(l.dari), b = X(l.ke), tinggi = Math.min(60, 18 + Math.abs(b - a) * 0.35), m = (a + b) / 2;
    s += '<path d="M' + r1(a) + ' ' + (y - 8) + ' Q' + r1(m) + ' ' + r1(y - 8 - tinggi * 2) + ' ' + r1(b) + ' ' + (y - 8) + '" fill="none" stroke="var(--coral)" stroke-width="2.6"/>';
    s += panahKepala(b, y - 8, b > a ? 120 : 60, 'var(--coral)', 9) + teks(m, y - 12 - tinggi, l.label, { size: 13, w: 800, fill: 'var(--coral)' });
  }
  if (v.panah != null) { const x = X(v.panah); s += '<path d="M' + r1(x) + ' ' + (y - 6) + ' l-8 -14 h16 z" fill="var(--coral)"/>' + garis(x, y - 18, x, y - 46, 'var(--coral)', 3); }
  return s + '</svg>';
}

// ---------- peta berskala ----------
function skalaPeta(v: Extract<VisualP4, { type: 'skalaPeta' }>): string {
  const W = 316, H = v.ukur ? 170 : 120, cm = Math.min(26, 250 / v.cm), xa = (W - v.cm * cm) / 2, xb = xa + v.cm * cm, y = 56;
  let s = buka(W, H, 'peta ' + v.a + ' ke ' + v.b + (v.skala ? ', skala ' + v.skala : '')) + kotak(2, 2, W - 4, 96, 'rgba(53,164,87,.14)', 'var(--line)', 1.2, 10);
  s += '<path d="M' + r1(xa) + ' ' + y + ' C' + r1(xa + 40) + ' ' + (y - 30) + ' ' + r1(xb - 40) + ' ' + (y + 30) + ' ' + r1(xb) + ' ' + y + '" fill="none" stroke="#c7a06a" stroke-width="5" opacity=".6"/>';
  s += garis(xa, y, xb, y, 'var(--coral)', 2.4, PUTUS);
  for (const [x, n] of [[xa, v.a], [xb, v.b]] as [number, string][]) { const half = n.length * 3.6 + 4, tx = Math.max(half + 4, Math.min(W - half - 4, x)); s += '<circle cx="' + r1(x) + '" cy="' + y + '" r="8" fill="var(--coral)" stroke="#fff" stroke-width="2"/>' + teks(tx, y - 16, n, { size: 12, w: 800 }); }
  if (v.skala) { const t = 'Skala ' + v.skala, bw = t.length * 6.6 + 14; s += kotak(W - bw - 8, 74, bw, 20, 'var(--card)', 'var(--line)', 1, 6) + teks(W - 8 - bw / 2, 88, t, { size: 11, w: 800 }); }
  if (v.ukur) {
    const yr = 112;
    s += kotak(xa - 8, yr, v.cm * cm + 16, 34, '#ffe9a8', '#c98a00', 1.5, 4);
    for (let k = 0; k <= v.cm; k++) { const x = xa + k * cm; s += garis(x, yr, x, yr + 12, '#7a5400', 1.6) + teks(x, yr + 26, k, { size: v.cm > 12 ? 9 : 11, w: 800, fill: '#7a5400' }); }
    s += teks(xb + 18, yr + 26, 'cm', { size: 11, w: 800, fill: '#7a5400', anchor: 'start' });
  }
  return s + '</svg>';
}

// ---------- timbangan persamaan ----------
function neraca4(a: number, b: number, c: number, huruf: string): string {
  const W = 316, H = 170, cx = 158;
  let s = buka(W, H, 'timbangan seimbang: ' + a + ' kotak ' + huruf + (b ? ' dan beban ' + b : '') + ' sama dengan beban ' + c);
  s += '<path d="M' + (cx - 30) + ' 160 h60 l-30 -36z" fill="var(--lock)"/>' + garis(cx, 126, cx, 52, 'var(--ink)', 4) + garis(18, 52, W - 18, 52, 'var(--ink)', 4);
  for (const x of [70, W - 70]) s += garis(x - 40, 52, x - 50, 92, 'var(--ink)', 1.5) + garis(x + 40, 52, x + 50, 92, 'var(--ink)', 1.5) + '<path d="M' + (x - 58) + ' 92 h116 q-6 14 -20 14 h-76 q-14 0 -20 -14z" fill="var(--card)" stroke="var(--ink)" stroke-width="2"/>';
  const kiri: string[] = [...Array(Math.min(a, 6)).fill(huruf)];
  const lebar = (t: string) => (t === huruf ? 22 : 14 + String(t).length * 9);
  const isi = (xs: string[], x: number) => {
    const tot = xs.reduce((w, t) => w + lebar(t) + 4, -4);
    let px = x - tot / 2, o = '';
    for (const t of xs) { const w = lebar(t), kotakX = t === huruf; o += kotak(px, 66, w, 24, kotakX ? 'var(--sea)' : '#ffc21a', 'var(--ink)', 1.4, kotakX ? 4 : 10) + teks(px + w / 2, 83, t, { size: 13, w: 800, fill: kotakX ? '#fff' : '#5a3d00' }); px += w + 4; }
    return o;
  };
  if (b) kiri.push(String(b));
  s += isi(kiri, 70) + isi([String(c)], W - 70);
  if (a > 6) s += teks(70, 124, a + ' kotak ' + huruf, { size: 11, w: 800, fill: 'var(--muted)' });
  return s + '</svg>';
}

// ---------- mesin fungsi ----------
function mesin(langkah: string[], masuk: string, keluar: string): string {
  const kot = [masuk, ...langkah, keluar], w = kot.map((t) => Math.max(38, 16 + t.length * 9)), gap = 22;
  const W = Math.max(200, w.reduce((a, b) => a + b + gap, -gap) + 12), H = 74;
  let s = buka(W, H, 'mesin: ' + masuk + ' ' + langkah.join(' lalu ') + ' menghasilkan ' + keluar), x = 6;
  kot.forEach((t, i) => {
    const ujung = i === 0 || i === kot.length - 1, tanya = t.includes('?');
    s += kotak(x, 20, w[i], 36, ujung ? (tanya ? 'var(--card)' : TERANG) : '#8a5cd6', ujung ? (tanya ? 'var(--coral)' : 'var(--sea)') : '#5b3a99', 2, ujung ? 18 : 6) + teks(x + w[i] / 2, 44, t, { size: 15, w: 800, fill: ujung ? (tanya ? 'var(--coral)' : 'var(--ink)') : '#fff' });
    if (i < kot.length - 1) s += garis(x + w[i] + 2, 38, x + w[i] + gap - 6, 38, 'var(--ink)', 2) + '<path d="M' + r1(x + w[i] + gap - 2) + ' 38 l-7 -4 v8z" fill="var(--ink)"/>';
    x += w[i] + gap;
  });
  return s + teks(6, 13, 'masuk', { size: 10, w: 800, fill: 'var(--muted)', anchor: 'start' }) + teks(W - 6, 13, 'keluar', { size: 10, w: 800, fill: 'var(--muted)', anchor: 'end' }) + '</svg>';
}

// ---------- lingkaran ----------
function unsurLingkaran(sorot: string | null, r?: string, d?: string, gulung?: boolean): string {
  if (gulung) {
    // Keliling dibentangkan: sedikit lebih dari tiga kali diameter.
    const W = 316, H = 170, R = 30, cx = 52, cy = 46, dd = 2 * R, y = 132, x0 = 16, warna = ['#1ca3cc', '#ff9a1a', '#35a457'];
    let s = buka(W, H, 'keliling lingkaran dibentangkan menjadi garis lurus, sedikit lebih dari tiga kali diameter') + '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="' + TERANG + '" stroke="var(--coral)" stroke-width="3"/>' + garis(cx - R, cy, cx + R, cy, 'var(--sea)', 3) + teks(cx, cy - 6, d ? 'd = ' + d : 'd', { size: 11, w: 800, fill: 'var(--sea)' });
    for (let i = 0; i < 3; i++) s += garis(x0 + i * dd + 1, y, x0 + (i + 1) * dd - 1, y, warna[i], 6) + teks(x0 + i * dd + R, y + 20, 'd', { size: 13, w: 800, fill: warna[i] });
    s += garis(x0 + 3 * dd, y, x0 + Math.PI * dd, y, 'var(--muted)', 6) + teks(x0 + Math.PI * dd + 4, y + 5, 'sedikit lagi', { size: 11, w: 800, fill: 'var(--muted)', anchor: 'start' });
    s += '<path d="M' + x0 + ' ' + (y - 14) + ' h' + r1(Math.PI * dd) + '" stroke="var(--coral)" stroke-width="2" fill="none"/>' + garis(x0, y - 20, x0, y - 8, 'var(--coral)', 2) + garis(x0 + Math.PI * dd, y - 20, x0 + Math.PI * dd, y - 8, 'var(--coral)', 2) + teks(x0 + (Math.PI * dd) / 2, y - 22, 'keliling', { size: 12, w: 800, fill: 'var(--coral)' });
    s += '<path d="M' + (cx + 14) + ' ' + (cy + R + 6) + ' q20 30 50 44" fill="none" stroke="var(--muted)" stroke-width="1.5"' + PUTUS + '/>';
    return s + '</svg>';
  }
  const W = 300, H = 220, cx = 140, cy = 110, R = 84, M = 'var(--coral)';
  const P = (a: number, rr = R) => [cx + rr * Math.cos(rad(a)), cy - rr * Math.sin(rad(a))];
  let s = buka(W, H, 'lingkaran' + (sorot ? ' dengan bagian yang diberi warna' : '')) + '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="' + TERANG + '" stroke="var(--ink)" stroke-width="3"/>';
  if (sorot === 'jari') { const [x, y] = P(-30); s += garis(cx, cy, x, y, M, 4); if (r && r !== 'P') s += teks((cx + x) / 2 + 6, (cy + y) / 2 - 8, r, { size: 14, w: 800, fill: M }); }
  if (sorot === 'diameter') {
    const [x1, y1] = P(200), [x2, y2] = P(20);
    s += garis(x1, y1, x2, y2, M, 4);
    if (d) s += teks(cx - 20, cy + 26, d, { size: 14, w: 800, fill: M });
    if (r && r !== 'P') { const [x, y] = P(110); s += garis(cx, cy, x, y, 'var(--sea)', 3, PUTUS) + teks((cx + x) / 2 + 22, (cy + y) / 2, r, { size: 13, w: 800, fill: 'var(--sea)' }); }
  }
  if (sorot === 'tali') { const [x1, y1] = P(150), [x2, y2] = P(40); s += garis(x1, y1, x2, y2, M, 4); }
  if (sorot === 'singgung') { const [x, y] = P(-50), tx = Math.sin(rad(-50)), ty = Math.cos(rad(-50)); s += garis(x - 90 * tx, y - 90 * ty, x + 90 * tx, y + 90 * ty, M, 4) + '<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="4" fill="' + M + '"/>'; }
  if (sorot === 'busur') { s += busurSudut(cx, cy, R, 20, 110, M, 6); if (r && r !== 'P') { const [x, y] = P(-40); s += garis(cx, cy, x, y, 'var(--sea)', 3) + teks((cx + x) / 2 + 8, (cy + y) / 2 - 6, r, { size: 13, w: 800, fill: 'var(--sea)' }); } if (d) { const [x1, y1] = P(200), [x2, y2] = P(20); s += garis(x1, y1, x2, y2, 'var(--sea)', 2.5, PUTUS) + teks(cx, cy + 24, 'd = ' + d, { size: 13, w: 800, fill: 'var(--sea)' }); } }
  s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (sorot === 'pusat' ? 7 : 4) + '" fill="' + (sorot === 'pusat' ? M : 'var(--ink)') + '"/>';
  if (r === 'P') s += teks(cx - 12, cy - 8, 'P', { size: 15, w: 800 });
  return s + '</svg>';
}

// ---------- sudut ----------
function sudutTitik(besar: number[], label: string[], lurus?: boolean): string {
  const W = 300, H = lurus ? 170 : 230, cx = 150, cy = lurus ? 140 : 115, R = lurus ? 120 : 100;
  const total = besar.reduce((a, b) => a + b, 0), mulai = lurus ? 0 : 10;
  let s = buka(W, H, (lurus ? 'sudut pada garis lurus: ' : 'sudut mengelilingi titik: ') + label.join(', '));
  if (lurus) s += garis(cx - R - 10, cy, cx + R + 10, cy, 'var(--ink)', 3);
  let a = mulai;
  const warna = ['#1ca3cc', '#ff9a1a', '#35a457', '#8a5cd6', '#e0478a'];
  besar.forEach((b, i) => {
    if (!lurus || i > 0) s += garis(cx, cy, cx + R * Math.cos(rad(a)), cy - R * Math.sin(rad(a)), 'var(--ink)', 3);
    const rr = 28 + (i % 2) * 10, tanya = label[i].includes('?');
    s += busurSudut(cx, cy, rr, a, a + b, tanya ? 'var(--coral)' : warna[i % warna.length], 2.6);
    const m = a + b / 2, jauh = b < 40 ? 72 : 56;
    s += teks(cx + jauh * Math.cos(rad(m)), cy - jauh * Math.sin(rad(m)) + 5, label[i], { size: 14, w: 800, fill: tanya ? 'var(--coral)' : warna[i % warna.length] });
    a += b;
  });
  if (!lurus && Math.abs(total - 360) > 0.5) s += '';
  return s + '<circle cx="' + cx + '" cy="' + cy + '" r="4" fill="var(--ink)"/></svg>';
}
function sejajar(a: number, tanda: { pos: number; label: string; tanya?: boolean }[], nomor?: boolean): string {
  const W = 316, H = 230, yA = 72, yB = 162, xA = 186, dx = (yB - yA) / Math.tan(rad(a)), xB = xA - dx;
  let s = buka(W, H, 'dua garis sejajar dipotong satu garis');
  s += garis(10, yA, W - 10, yA, 'var(--ink)', 3) + garis(10, yB, W - 10, yB, 'var(--ink)', 3);
  for (const [x, y] of [[W - 40, yA], [W - 40, yB]]) s += '<path d="M' + x + ' ' + (y - 6) + ' l8 6 l-8 6" fill="none" stroke="var(--sea)" stroke-width="2.4"/>';
  const ext = 56 / Math.sin(rad(a));
  s += garis(xA + Math.cos(rad(a)) * ext, yA - Math.sin(rad(a)) * ext, xB - Math.cos(rad(a)) * ext, yB + Math.sin(rad(a)) * ext, 'var(--ink)', 3);
  const sektor = (pos: number): [number, number, number, number] => {
    const [cx, cy] = pos < 4 ? [xA, yA] : [xB, yB], k = pos % 4;
    return k === 0 ? [cx, cy, a, 180] : k === 1 ? [cx, cy, 0, a] : k === 2 ? [cx, cy, 180, 180 + a] : [cx, cy, 180 + a, 360];
  };
  const tulis = (pos: number, t: string, warna: string, size: number, rr: number) => { const [cx, cy, a0, a1] = sektor(pos), m = (a0 + a1) / 2; return teks(cx + rr * Math.cos(rad(m)), cy - rr * Math.sin(rad(m)) + size * 0.36, t, { size, w: 800, fill: warna }); };
  if (nomor) for (let p = 0; p < 8; p++) if (!tanda.some((t) => t.pos === p)) s += tulis(p, String(p + 1), 'var(--muted)', 11, 24);
  for (const t of tanda) {
    const [cx, cy, a0, a1] = sektor(t.pos), warna = t.tanya ? 'var(--coral)' : 'var(--sea)';
    s += busurSudut(cx, cy, 18, a0, a1, warna, 2.6) + tulis(t.pos, t.label, warna, 14, a1 - a0 < 50 ? 44 : 34);
  }
  return s + '</svg>';
}
function skalakan(titik: Titik[], W: number, H: number, pad: number, dasar?: Titik[]): { f: (q: Titik) => Titik } {
  const ref = dasar ?? titik, xs = ref.map((q) => q[0]), ys = ref.map((q) => q[1]);
  const w = Math.max(...xs) - Math.min(...xs) || 1, h = Math.max(...ys) - Math.min(...ys) || 1, k = Math.min((W - 2 * pad) / w, (H - 2 * pad) / h);
  const ox = (W - w * k) / 2, oy = (H - h * k) / 2;
  return { f: (q) => [ox + (q[0] - Math.min(...xs)) * k, oy + (Math.max(...ys) - q[1]) * k] };
}
function labelSudut(p: Titik[], i: number, l: string | null): string {
  if (!l) return '';
  const n = p.length, a = p[i], b = p[(i + 1) % n], c = p[(i + n - 1) % n];
  const u = (q: Titik) => { const L = Math.hypot(q[0] - a[0], q[1] - a[1]); return [(q[0] - a[0]) / L, (q[1] - a[1]) / L]; };
  const ub = u(b), uc = u(c), r = 20, A = [a[0] + ub[0] * r, a[1] + ub[1] * r], C = [a[0] + uc[0] * r, a[1] + uc[1] * r];
  const sapu = ub[0] * uc[1] - ub[1] * uc[0] > 0 ? 1 : 0, warna = l === '?' ? 'var(--coral)' : 'var(--sea)';
  const m = [ub[0] + uc[0], ub[1] + uc[1]], L = Math.hypot(m[0], m[1]) || 1;
  return '<path d="M' + r1(A[0]) + ' ' + r1(A[1]) + ' A' + r + ' ' + r + ' 0 0 ' + sapu + ' ' + r1(C[0]) + ' ' + r1(C[1]) + '" fill="none" stroke="' + warna + '" stroke-width="2.4"/>' + teks(a[0] + (m[0] / L) * 42, a[1] + (m[1] / L) * 42 + 5, l, { size: 14, w: 800, fill: warna });
}
function sudutSegi(titik: Titik[], label: (string | null)[]): string {
  const W = 310, H = 230, { f } = skalakan(titik, W, H, 34), p = titik.map(f);
  let s = buka(W, H, 'segi banyak dengan sudut-sudutnya') + '<polygon points="' + pts(p) + '" fill="rgba(28,163,204,.15)" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/>';
  p.forEach((_, i) => { s += labelSudut(p, i, label[i]); });
  return s + '</svg>';
}

// ---------- bidang Kartesius dengan bangun ----------
function sumbu(maks: number, c: number, x0: number): { s: string; X: (x: number) => number; Y: (y: number) => number; W: number } {
  const n = maks * 2, W = x0 * 2 + n * c, ox = x0 + maks * c, oy = x0 + maks * c;
  let s = '';
  for (let i = 0; i <= n; i++) { const p = x0 + i * c; s += garis(p, x0, p, x0 + n * c, 'var(--line)', 1) + garis(x0, p, x0 + n * c, p, 'var(--line)', 1); }
  s += garis(x0 - 6, oy, x0 + n * c + 6, oy, 'var(--ink)', 2.2) + garis(ox, x0 - 6, ox, x0 + n * c + 6, 'var(--ink)', 2.2);
  for (let v = -maks; v <= maks; v++) if (v) s += teks(ox + v * c, oy + 13, Z(v), { size: 9, w: 800, fill: 'var(--muted)' }) + teks(ox - 5, oy - v * c + 3.5, Z(v), { size: 9, w: 800, fill: 'var(--muted)', anchor: 'end' });
  s += namaXY(x0 + n * c + 14, oy, ox, x0 - 14);
  return { s, X: (x) => ox + x * c, Y: (y) => oy - y * c, W };
}
function koordBangun(v: Extract<VisualP4, { type: 'koordBangun' }>): string {
  const c = 24, x0 = 26, ax = sumbu(v.maks, c, x0);
  let s = buka(ax.W, ax.W, 'bidang koordinat dengan bangun') + ax.s;
  if (v.cermin === 'x') s += garis(x0 - 6, ax.Y(0), ax.W - x0 + 6, ax.Y(0), '#e04e2b', 3.5);
  if (v.cermin === 'y') s += garis(ax.X(0), x0 - 6, ax.X(0), ax.W - x0 + 6, '#e04e2b', 3.5);
  for (const g of v.bantu ?? []) s += garis(ax.X(g.dari[0]), ax.Y(g.dari[1]), ax.X(g.ke[0]), ax.Y(g.ke[1]), 'var(--coral)', 2.4, PUTUS);
  if (v.putar) {
    const r = 3 * c, a1 = v.putar === 180 ? 180 : 90, ox = ax.X(0), oy = ax.Y(0), arahJam = v.putar === -90;
    const ex = ox + r * Math.cos(rad(arahJam ? -a1 + 45 : a1 + 45)), ey = oy - r * Math.sin(rad(arahJam ? -a1 + 45 : a1 + 45));
    s += '<path d="M' + r1(ox + r * Math.cos(rad(45))) + ' ' + r1(oy - r * Math.sin(rad(45))) + ' A' + r + ' ' + r + ' 0 0 ' + (arahJam ? 1 : 0) + ' ' + r1(ex) + ' ' + r1(ey) + '" fill="none" stroke="#e04e2b" stroke-width="2.6"/>';
    const tg = arahJam ? -a1 + 45 - 90 : a1 + 45 + 90;
    s += panahKepala(ex, ey, -tg + 180, '#e04e2b', 10) + teks(ox + (r + 14) * Math.cos(rad(45)), oy - (r + 14) * Math.sin(rad(45)), v.putar === 180 ? '180°' : '90°', { size: 12, w: 800, fill: '#e04e2b' });
  }
  for (const b of v.bangun) {
    const p = b.titik.map(([x, y]) => [ax.X(x), ax.Y(y)] as Titik), warna = b.hasil ? '#ff9a1a' : '#1ca3cc';
    s += b.garis ? '<polyline points="' + pts(p) + '" fill="none" stroke="' + warna + '" stroke-width="3" stroke-linejoin="round"/>' : '<polygon points="' + pts(p) + '" fill="' + warna + '" fill-opacity=".35" stroke="' + warna + '" stroke-width="2.6" stroke-linejoin="round"/>';
    const cx = p.reduce((t, q) => t + q[0], 0) / p.length, cy = p.reduce((t, q) => t + q[1], 0) / p.length;
    p.forEach((q, i) => {
      s += '<circle cx="' + r1(q[0]) + '" cy="' + r1(q[1]) + '" r="3.5" fill="' + warna + '"/>';
      if (b.label?.[i]) { const dx = q[0] - cx, dy = q[1] - cy, L = Math.hypot(dx, dy) || 1; s += teks(q[0] + (dx / L) * 12, q[1] + (dy / L) * 12 + 4, b.label[i], { size: 12, w: 800, fill: b.hasil ? '#b85f00' : '#0b6f8c' }); }
    });
  }
  if (v.pusat) s += '<circle cx="' + ax.X(v.pusat[0]) + '" cy="' + ax.Y(v.pusat[1]) + '" r="5" fill="#e04e2b" stroke="#fff" stroke-width="1.5"/>' + teks(ax.X(v.pusat[0]) - 9, ax.Y(v.pusat[1]) + 15, 'O', { size: 12, w: 800, fill: '#e04e2b' });
  return s + '</svg>';
}
function kongruen(v: Extract<VisualP4, { type: 'kongruen' }>): string {
  const W = 320, H = 200, half = 160;
  let s = buka(W, H, 'segitiga ' + v.na.join('') + ' dan segitiga ' + v.nb.join(''));
  const gambar = (t: Titik[], nama: string[], sisi: (string | null)[] | null, ox: number, warna: string) => {
    const { f } = skalakan(t, half, H, 28), p = t.map((q) => { const [x, y] = f(q); return [x + ox, y] as Titik; });
    let o = '<polygon points="' + pts(p) + '" fill="' + warna + '" fill-opacity=".25" stroke="var(--ink)" stroke-width="2.6" stroke-linejoin="round"/>';
    const cx = p.reduce((a, q) => a + q[0], 0) / 3, cy = p.reduce((a, q) => a + q[1], 0) / 3;
    p.forEach((q, i) => {
      const dx = q[0] - cx, dy = q[1] - cy, L = Math.hypot(dx, dy) || 1;
      o += teks(q[0] + (dx / L) * 13, q[1] + (dy / L) * 13 + 5, nama[i], { size: 14, w: 800, fill: warna });
      const lb = sisi?.[i];
      if (lb) { const b = p[(i + 1) % 3], mx = (q[0] + b[0]) / 2, my = (q[1] + b[1]) / 2, ex = mx - cx, ey = my - cy, E = Math.hypot(ex, ey) || 1; o += teks(mx + (ex / E) * 16, my + (ey / E) * 16 + 4, lb, { size: 12, w: 800 }); }
    });
    return o;
  };
  return s + gambar(v.a, v.na, v.sisiA, 0, '#1ca3cc') + gambar(v.b, v.nb, null, half, '#ff9a1a') + '</svg>';
}

// ---------- balok dan persegi panjang berukuran ----------
function balokUkur(p: number, l: number, t: number, satuan: string, label?: boolean): string {
  if (!t) {
    const kiri = 16 + (fmtN(l) + ' ' + satuan).length * 8, k = Math.min((300 - kiri) / p, 140 / l), w = p * k, h = l * k, W = w + kiri + 14, H = h + 56, x0 = kiri, y0 = 10;
    let s = buka(W, H, 'persegi panjang ' + p + ' ' + satuan + ' kali ' + l + ' ' + satuan) + kotak(x0, y0, w, h, TERANG, 'var(--ink)', 2.6);
    if ((satuan === 'cm' || satuan === 'mm') && p <= 12 && l <= 12) for (let i = 1; i < p; i++) s += garis(x0 + i * k, y0, x0 + i * k, y0 + h, 'var(--line)', 1);
    if ((satuan === 'cm' || satuan === 'mm') && p <= 12 && l <= 12) for (let j = 1; j < l; j++) s += garis(x0, y0 + j * k, x0 + w, y0 + j * k, 'var(--line)', 1);
    if (label) s += teks(x0 + w / 2, y0 + h + 24, fmtN(p) + ' ' + satuan, { size: 14, w: 800 }) + teks(x0 - 8, y0 + h / 2 + 5, fmtN(l) + ' ' + satuan, { size: 14, w: 800, anchor: 'end' });
    return s + '</svg>';
  }
  const dxr = 0.55, dyr = 0.38, k = Math.min(170 / (p + l * dxr), 130 / (t + l * dyr)), a = p * k, b = l * k * dxr, c = l * k * dyr, h = t * k;
  const x0 = label ? 16 + (fmtN(t) + ' ' + satuan).length * 7.6 : 10, y0 = 14 + c, W = x0 + a + b + 70, H = y0 + h + 34;
  let s = buka(W, H, 'balok ' + p + ' × ' + l + ' × ' + t + ' ' + satuan);
  s += '<path d="M' + r1(x0) + ' ' + r1(y0) + ' l' + r1(b) + ' ' + r1(-c) + ' h' + r1(a) + ' l' + r1(-b) + ' ' + r1(c) + 'z" fill="#9fe0f2" stroke="var(--ink)" stroke-width="2"/>';
  s += '<path d="M' + r1(x0 + a) + ' ' + r1(y0) + ' l' + r1(b) + ' ' + r1(-c) + ' v' + r1(h) + ' l' + r1(-b) + ' ' + r1(c) + 'z" fill="#1083a6" stroke="var(--ink)" stroke-width="2"/>';
  s += kotak(x0, y0, a, h, '#1ca3cc', 'var(--ink)', 2);
  if (label) {
    s += teks(x0 + a / 2, y0 + h + 22, fmtN(p) + ' ' + satuan, { size: 13, w: 800 });
    s += teks(x0 + a + b / 2 + 12, y0 + h - c / 2 + 14, fmtN(l) + ' ' + satuan, { size: 13, w: 800, anchor: 'start' });
    s += teks(x0 - 6, y0 + h / 2 + 5, fmtN(t) + ' ' + satuan, { size: 13, w: 800, anchor: 'end' });
  }
  return s + '</svg>';
}

// ---------- data ----------
function batangGanda(v: Extract<VisualP4, { type: 'batangGanda' }>): string {
  const W = 316, x0 = 38, top = 40, ch = 170, H = top + ch + 24, n = v.kategori.length, gw = (W - x0 - 10) / n, bw = Math.min(22, gw / 2 - 6);
  const warna = ['#1ca3cc', '#ff9a1a'], Y = (val: number) => top + ch - (val / v.maks) * ch;
  let s = buka(W, H, 'diagram batang ganda ' + v.judul) + teks(W / 2, 14, v.judul, { size: 12.5, w: 800 });
  v.seri.forEach((sr, i) => { s += kotak(x0 + 14 + i * 80, 20, 12, 10, warna[i], 'none', 0, 2) + teks(x0 + 30 + i * 80, 29, sr.nama, { size: 11, w: 800, anchor: 'start' }); });
  for (let val = 0; val <= v.maks; val += v.skala) s += garis(x0, Y(val), W - 8, Y(val), 'var(--line)', val ? 1 : 2) + teks(x0 - 6, Y(val) + 4, val, { size: 11, w: 800, anchor: 'end' });
  v.kategori.forEach((k, j) => {
    const gx = x0 + j * gw + gw / 2;
    v.seri.forEach((sr, i) => { const x = gx - bw - 2 + i * (bw + 4); s += kotak(x, Y(sr.ns[j]), bw, (sr.ns[j] / v.maks) * ch, warna[i], 'var(--ink)', 1); });
    s += teks(gx, top + ch + 18, k, { size: 11, w: 800 });
  });
  return bersumbu(s + garis(x0, top - 2, x0, top + ch, 'var(--ink)', 2.2) + garis(x0, top + ch, W - 8, top + ch, 'var(--ink)', 2.2) + ujung(x0, top - 10, 'atas') + '</svg>', v.sumbu);
}
function pencar(v: Extract<VisualP4, { type: 'pencar' }>): string {
  const W = 320, x0 = 34, top = 34, cw = 270, ch = 190, H = top + ch + 24;
  const X = (x: number) => x0 + (x / v.xmaks) * cw, Y = (y: number) => top + ch - (y / v.ymaks) * ch;
  let s = buka(W, H, 'diagram pencar ' + v.judul) + teks(W / 2, 14, v.judul, { size: 12.5, w: 800 });
  for (let y = 0; y <= v.ymaks; y += v.ystep) s += garis(x0, Y(y), x0 + cw, Y(y), 'var(--line)', y ? 1 : 2) + (y % (2 * v.ystep) === 0 || v.ymaks / v.ystep <= 6 ? teks(x0 - 6, Y(y) + 4, y, { size: 11, w: 800, anchor: 'end' }) : '');
  for (let x = 0; x <= v.xmaks; x += v.xstep) s += garis(X(x), top, X(x), top + ch, 'var(--line)', x ? 0.8 : 2) + teks(X(x), top + ch + 15, x, { size: 11, w: 800 });
  s += garis(x0, top - 2, x0, top + ch, 'var(--ink)', 2.2) + garis(x0, top + ch, x0 + cw + 2, top + ch, 'var(--ink)', 2.2) + ujung(x0, top - 10, 'atas') + ujung(x0 + cw + 12, top + ch, 'kanan');
  if (v.garisY != null) s += garis(x0, Y(v.garisY), x0 + cw, Y(v.garisY), 'var(--coral)', 2.4, PUTUS);
  for (const [x, y] of v.titik) s += '<circle cx="' + r1(X(x)) + '" cy="' + r1(Y(y)) + '" r="5.5" fill="#8a5cd6" stroke="#fff" stroke-width="1.5"/>';
  return bersumbu(s + '</svg>', { x: v.sx, y: v.sy });
}
function skalaPeluang(titik: { label: string; p: number }[]): string {
  const W = 316, x0 = 24, lw = W - 48, y = 62, H = 104, X = (p: number) => x0 + p * lw;
  let s = buka(W, H, 'skala peluang dari 0 sampai 1') + '<defs><linearGradient id="gp4" x1="0" x2="1"><stop offset="0" stop-color="#e04e2b"/><stop offset=".5" stop-color="#ffc21a"/><stop offset="1" stop-color="#35a457"/></linearGradient></defs>';
  s += '<rect x="' + x0 + '" y="' + (y - 5) + '" width="' + lw + '" height="10" rx="5" fill="url(#gp4)"/>';
  [[0, '0'], [0.25, '¼'], [0.5, '½'], [0.75, '¾'], [1, '1']].forEach(([p, t]) => { s += garis(X(p as number), y - 10, X(p as number), y + 10, 'var(--ink)', 2) + teks(X(p as number), y + 26, t as string, { size: 13, w: 800 }); });
  s += teks(x0, y + 40, 'mustahil', { size: 10, w: 800, fill: 'var(--muted)', anchor: 'start' }) + teks(x0 + lw, y + 40, 'pasti', { size: 10, w: 800, fill: 'var(--muted)', anchor: 'end' });
  titik.forEach((t, i) => { const x = X(t.p), half = t.label.length * 3.6 + 3; s += '<path d="M' + r1(x) + ' ' + (y - 8) + ' l-7 -12 h14z" fill="var(--sea)"/>' + teks(Math.min(W - half - 2, Math.max(half + 2, x)), y - 26 - (i % 2) * 14, t.label, { size: 12, w: 800, fill: 'var(--sea)' }); });
  return s + '</svg>';
}

// ---------- peta harta karun ----------
const IKON: Record<string, string> = {
  Dermaga: '<rect x="-9" y="-4" width="18" height="8" fill="#8b5a2b" stroke="#4a2e12" stroke-width="1.2"/><path d="M-7 4 v6 M0 4 v6 M7 4 v6" stroke="#4a2e12" stroke-width="2"/>',
  'Pohon Kelapa': '<path d="M0 10 Q-2 0 0 -6" stroke="#8b5a2b" stroke-width="3" fill="none"/><path d="M0 -6 q-10 -2 -13 4 M0 -6 q10 -2 13 4 M0 -6 q-6 -8 -12 -6 M0 -6 q6 -8 12 -6" stroke="#2f8a3e" stroke-width="3" fill="none" stroke-linecap="round"/>',
  'Batu Besar': '<path d="M-11 8 q-2 -12 8 -15 q10 0 13 10 q0 6 -4 5z" fill="#8d9aa5" stroke="#4f5d68" stroke-width="1.5"/>',
};
/** Ukuran peta harta, supaya layar misi bisa menaruh tombol tepat di titik potong garis. */
export function ukuranPetaHarta(maks: number, skala: boolean) {
  const c = 26, x0 = 28, W = x0 * 2 + maks * 2 * c;
  return { W, H: W + (skala ? 22 : 0), X: (x: number) => x0 + (maks + x) * c, Y: (y: number) => x0 + (maks - y) * c };
}
function petaHarta(v: Extract<VisualP4, { type: 'petaHarta' }>): string {
  const c = 26, x0 = 28, ax = sumbu(v.maks, c, x0), H = ukuranPetaHarta(v.maks, !!v.skala).H;
  let s = buka(ax.W, H, 'peta harta karun pada bidang koordinat') + kotak(x0, x0, v.maks * 2 * c, v.maks * 2 * c, 'rgba(255,214,140,.35)', 'none', 0) + ax.s;
  if (v.rute && v.rute.length > 1) {
    const p = v.rute.map(([x, y]) => [ax.X(x), ax.Y(y)] as Titik);
    s += '<polyline points="' + pts(p) + '" fill="none" stroke="var(--coral)" stroke-width="3.2"' + PUTUS + ' stroke-linejoin="round"/>';
    for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], m: Titik = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], sud = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI; s += panahKepala(m[0], m[1], sud + 180, 'var(--coral)', 10); }
  }
  for (const t of v.tempat) s += '<g transform="translate(' + ax.X(t.x) + ' ' + ax.Y(t.y) + ')">' + (IKON[t.n] ?? '<circle r="6" fill="var(--sea)"/>') + '</g>' + kotak(ax.X(t.x) - t.n.length * 3.4 - 3, ax.Y(t.y) + 12, t.n.length * 6.8 + 6, 15, 'var(--card)', 'none', 0, 4, ' fill-opacity=".85"') + teks(ax.X(t.x), ax.Y(t.y) + 23.5, t.n, { size: 10.5, w: 800 });
  if (v.harta) s += '<g transform="translate(' + ax.X(v.harta[0]) + ' ' + ax.Y(v.harta[1]) + ')"><path d="M-9 -9 L9 9 M9 -9 L-9 9" stroke="#e04e2b" stroke-width="4.5" stroke-linecap="round"/></g>';
  s += '<g transform="translate(' + (ax.W - 22) + ' 22)"><circle r="14" fill="var(--card)" stroke="var(--ink)" stroke-width="1.5"/><path d="M0 -11 l5 11 h-10z" fill="var(--coral)"/><path d="M0 11 l5 -11 h-10z" fill="var(--muted)"/></g>' + teks(ax.W - 22, 50, 'U', { size: 11, w: 800 });
  if (v.skala) s += teks(ax.W / 2, H - 6, 'Skala ' + v.skala + ' · 1 petak = 1 cm', { size: 12, w: 800 });
  return s + '</svg>';
}


// ---------- model batang, suku aljabar, kartu ----------
function modelBatang(total: string, isi: { label: string; isi?: boolean; kelompok?: number }[], nama?: string[]): string {
  const W = 316, x0 = 8, lebar = W - 16, n = isi.length, H = nama ? 118 : 100;
  const warna = ['#ffe0b2', '#c8ecd5', '#d9cdf3'];
  let s = buka(W, H, 'model batang dengan total ' + total) + kotak(x0, 8, lebar, 34, TERANG, 'var(--sea)', 2.5, 6) + teks(W / 2, 31, total, { size: 17, w: 800 });
  // kotak bernilai diketahui sedikit lebih lebar supaya angkanya muat
  const bobot = isi.map((k) => (k.isi ? Math.max(1, Math.min(2.2, k.label.length / 4)) : 1)), tot = bobot.reduce((a, b) => a + b, 0);
  let x = x0;
  isi.forEach((k, i) => {
    const w = (bobot[i] / tot) * lebar, tanya = !k.isi;
    s += kotak(x + 1, 52, w - 2, 34, tanya ? 'var(--card)' : warna[(k.kelompok ?? 0) % 3], tanya ? 'var(--coral)' : 'var(--ink)', 2, 6) + teks(x + w / 2, 75, k.label, { size: w < 40 ? 12 : 15, w: 800, fill: tanya ? 'var(--coral)' : 'var(--ink)' });
    x += w;
  });
  if (nama) {
    // nama kelompok di bawah, satu label per kelompok berurutan
    let xs = x0;
    const grup: { n: number; x0: number; x1: number }[] = [];
    isi.forEach((k, i) => { const w = (bobot[i] / tot) * lebar, g = k.kelompok ?? 0; if (grup.length && grup[grup.length - 1].n === g) grup[grup.length - 1].x1 = xs + w; else grup.push({ n: g, x0: xs, x1: xs + w }); xs += w; });
    for (const g of grup) {
      const t = nama[g.n] ?? '', ew = t.length * 6.8, cx = Math.max(4 + ew / 2, Math.min(W - 4 - ew / 2, (g.x0 + g.x1) / 2));
      s += garis(g.x0 + 3, 92, g.x1 - 3, 92, 'var(--muted)', 1.5) + teks(cx, 108, t, { size: 12, w: 800, fill: 'var(--muted)' });
    }
  }
  return s + '</svg>';
}
function suku(sk: string[], kelompok?: number[]): string {
  const warna = [['#d4effa', '#1ca3cc'], ['#ffe0b2', '#ff9a1a'], ['#d9cdf3', '#8a5cd6']], w = sk.map((t) => 22 + t.length * 13), gap = 8;
  const W = Math.max(160, w.reduce((a, b) => a + b + gap, 8)), H = 66;
  let s = buka(W, H, 'suku-suku: ' + sk.join(', ')), x = 6;
  sk.forEach((t, i) => { const [f, st] = warna[(kelompok?.[i] ?? i) % 3]; s += kotak(x, 10, w[i], 42, f, st, 2.2, 10) + teks(x + w[i] / 2, 39, t, { size: 21, w: 800 }); x += w[i] + gap; });
  return s + '</svg>';
}
function kartu(judul: string | undefined, ks: { atas: string; bawah?: string }[]): string {
  const W = 316, n = ks.length, per = n <= 3 ? n : 2, kw = (W - 8 - (per - 1) * 8) / per, top = judul ? 24 : 4, maks = Math.floor((kw - 12) / 6.3);
  const bungkus = (t: string): string[] => {
    if (t.length <= maks) return [t];
    const kata = t.split(' '); let a = '';
    while (kata.length && (a + ' ' + kata[0]).trim().length <= Math.max(maks, Math.ceil(t.length / 2))) a = (a + ' ' + kata.shift()).trim();
    return [a, kata.join(' ')];
  };
  const baris = ks.map((k) => (k.bawah ? bungkus(k.bawah) : [])), dua = baris.some((b) => b.length > 1), kh = dua ? 72 : 58, H = top + Math.ceil(n / per) * (kh + 8);
  let s = buka(W, H, (judul ? judul + ': ' : '') + ks.map((k) => k.atas + (k.bawah ? ' ' + k.bawah : '')).join('; '));
  if (judul) s += teks(W / 2, 16, judul, { size: 12.5, w: 800 });
  ks.forEach((k, i) => {
    const x = 4 + (i % per) * (kw + 8), y = top + Math.floor(i / per) * (kh + 8);
    s += kotak(x, y, kw, kh, i % 2 ? 'var(--card)' : TERANG, 'var(--sea)', 1.6, 10) + teks(x + kw / 2, y + (k.bawah ? 24 : 34), k.atas, { size: k.atas.length > 16 ? 11 : 13, w: 800 });
    baris[i].forEach((b, j) => { s += teks(x + kw / 2, y + 44 + j * 14, b, { size: 11.5, w: 700, fill: 'var(--muted)' }); });
  });
  return s + '</svg>';
}
function ikonDiagram(): string {
  const W = 316, H = 118, kw = 70;
  let s = buka(W, H, 'empat jenis diagram: garis, lingkaran, batang, pencar');
  const nama = ['Garis', 'Lingkaran', 'Batang', 'Pencar'];
  nama.forEach((nm, i) => {
    const x = 6 + i * (kw + 7), y = 6;
    s += kotak(x, y, kw, 72, 'var(--card)', 'var(--line)', 1.4, 8);
    if (i === 0) s += '<polyline points="' + pts([[x + 10, y + 58], [x + 24, y + 40], [x + 38, y + 46], [x + 52, y + 22], [x + 62, y + 28]]) + '" fill="none" stroke="#1ca3cc" stroke-width="3"/>';
    if (i === 1) s += '<circle cx="' + (x + 35) + '" cy="' + (y + 38) + '" r="24" fill="#ff9a1a"/><path d="M' + (x + 35) + ' ' + (y + 38) + ' v-24 a24 24 0 0 1 22 30z" fill="#1ca3cc"/>';
    if (i === 2) [26, 44, 16, 36].forEach((h, k) => { s += kotak(x + 10 + k * 14, y + 62 - h, 10, h, '#35a457', 'none', 0); });
    if (i === 3) [[14, 52], [22, 44], [30, 46], [38, 32], [46, 34], [56, 20], [26, 30], [50, 50]].forEach(([a, b]) => { s += '<circle cx="' + (x + a) + '" cy="' + (y + b) + '" r="3.5" fill="#8a5cd6"/>'; });
    s += teks(x + kw / 2, y + 94, 'Diagram', { size: 10.5, w: 800, fill: 'var(--muted)' }) + teks(x + kw / 2, y + 106, nm.toLowerCase(), { size: 11, w: 800 });
  });
  return s + '</svg>';
}
function pie4(judul: string, bagian: { label: string; persen: number }[]): string {
  const W = 316, cx = 84, cy = 110, R = 78, H = 200, warna = ['#1ca3cc', '#ff9a1a', '#35a457', '#8a5cd6', '#e0478a'];
  let s = buka(W, H, 'diagram lingkaran ' + judul + ': ' + bagian.map((b) => b.label + ' ' + b.persen + '%').join(', ')) + teks(W / 2, 16, judul, { size: 12.5, w: 800 }), a = 0;
  bagian.forEach((b, i) => {
    const a1 = a + (2 * Math.PI * b.persen) / 100, besar = a1 - a > Math.PI ? 1 : 0;
    const p = (t: number) => [cx + R * Math.sin(t), cy - R * Math.cos(t)];
    const [x0, y0] = p(a), [x1, y1] = p(a1);
    s += '<path d="M' + cx + ' ' + cy + ' L' + r1(x0) + ' ' + r1(y0) + ' A' + R + ' ' + R + ' 0 ' + besar + ' 1 ' + r1(x1) + ' ' + r1(y1) + 'z" fill="' + warna[i % 5] + '" stroke="#fff" stroke-width="2.5"/>';
    s += kotak(176, 44 + i * 34, 14, 14, warna[i % 5], 'none', 0, 3) + teks(196, 56 + i * 34, b.label, { size: 12, w: 800, anchor: 'start' }) + teks(196, 70 + i * 34, b.persen + '%', { size: 11, w: 800, anchor: 'start', fill: 'var(--muted)' });
    a = a1;
  });
  return s + '</svg>';
}
function jaringBalok(p: number, l: number, t: number, satuan: string): string {
  // Jaring-jaring: kolom tengah atas, depan, bawah, belakang (lebar p); kiri dan kanan di samping depan (lebar l).
  const kolom = l + p + l, tinggi = l + t + l + t, k = Math.min(296 / kolom, 300 / tinggi), W = kolom * k + 16, H = tinggi * k + 12;
  const x0 = 8 + l * k, y = [6, 6 + l * k, 6 + (l + t) * k, 6 + (2 * l + t) * k];
  const muka: [number, number, number, number, string, string][] = [
    [x0, y[0], p, l, p + ' × ' + l, '#c8ecd5'], [x0, y[1], p, t, p + ' × ' + t, '#d4effa'], [x0, y[2], p, l, p + ' × ' + l, '#c8ecd5'], [x0, y[3], p, t, p + ' × ' + t, '#d4effa'],
    [8, y[1], l, t, l + ' × ' + t, '#ffe0b2'], [x0 + p * k, y[1], l, t, l + ' × ' + t, '#ffe0b2'],
  ];
  let s = buka(W, H, 'jaring-jaring balok ' + p + ' × ' + l + ' × ' + t + ' ' + satuan);
  for (const [x, yy, w, h, lb, f] of muka) s += kotak(x, yy, w * k, h * k, f, 'var(--ink)', 1.6) + teks(x + (w * k) / 2, yy + (h * k) / 2 + 5, lb, { size: Math.min(13, (w * k) / 4), w: 800 });
  return s + '</svg>';
}
function segiGaris(titik: Titik[], mode: 'jari' | 'diagonal' | 'luar'): string {
  const W = 220, H = 200, { f } = skalakan(titik, W, H, mode === 'luar' ? 40 : 26), p = titik.map(f), n = p.length;
  const cx = p.reduce((a, q) => a + q[0], 0) / n, cy = p.reduce((a, q) => a + q[1], 0) / n;
  let s = buka(W, H, mode === 'jari' ? 'segi banyak dengan garis dari pusat ke setiap titik sudut' : mode === 'diagonal' ? 'segi banyak yang dibagi menjadi segitiga dari satu titik sudut' : 'segi banyak dengan sisi-sisi yang diperpanjang');
  s += '<polygon points="' + pts(p) + '" fill="rgba(28,163,204,.15)" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/>';
  if (mode === 'jari') for (const q of p) s += garis(cx, cy, q[0], q[1], 'var(--coral)', 1.8, PUTUS);
  if (mode === 'diagonal') for (let i = 2; i < n - 1; i++) s += garis(p[0][0], p[0][1], p[i][0], p[i][1], 'var(--coral)', 2.2);
  if (mode === 'luar') p.forEach((a, i) => {
    const b = p[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
    s += garis(b[0], b[1], b[0] + ux * 30, b[1] + uy * 30, 'var(--coral)', 2, PUTUS);
  });
  return s + '<circle cx="' + r1(cx) + '" cy="' + r1(cy) + '" r="' + (mode === 'jari' ? 3.5 : 0) + '" fill="var(--coral)"/></svg>';
}

export function visualP4(v: VisualP4): string {
  switch (v.type) {
    case 'garisZ': return garisZ(v);
    case 'skalaPeta': return skalaPeta(v);
    case 'neraca4': return neraca4(v.a, v.b, v.c, v.huruf);
    case 'mesin': return mesin(v.langkah, v.masuk, v.keluar);
    case 'unsurLingkaran': return unsurLingkaran(v.sorot, v.r, v.d, v.gulung);
    case 'sudutTitik': return sudutTitik(v.besar, v.label, v.lurus);
    case 'sejajar': return sejajar(v.a, v.tanda, v.nomor);
    case 'sudutSegi': return sudutSegi(v.titik, v.label);
    case 'koordBangun': return koordBangun(v);
    case 'kongruen': return kongruen(v);
    case 'balokUkur': return balokUkur(v.p, v.l, v.t, v.satuan, v.label);
    case 'batangGanda': return batangGanda(v);
    case 'pencar': return pencar(v);
    case 'skalaPeluang': return skalaPeluang(v.titik);
    case 'petaHarta': return petaHarta(v);
    case 'modelBatang': return modelBatang(v.total, v.kotak, v.nama);
    case 'suku': return suku(v.suku, v.kelompok);
    case 'segiGaris': return segiGaris(v.titik, v.mode);
    case 'kartu': return kartu(v.judul, v.kartu);
    case 'ikonDiagram': return ikonDiagram();
    case 'pie4': return pie4(v.judul, v.bagian);
    case 'jaringBalok': return jaringBalok(v.p, v.l, v.t, v.satuan);
  }
  return '';
}
