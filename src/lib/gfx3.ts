/* Gambar SVG untuk Pulau 3 (Benteng Pecahan). Dipanggil dari gfx.ts lewat visualP3.
   Semua gambar milik aplikasi; teks dari mesin soal di-escape. Lebar gambar paling banyak sekitar 320, supaya terbaca di layar ponsel. */
import type { Titik } from './pulau2.ts';
import { fmtN } from './pulau2.ts';
import type { Sel, VisualP3 } from './pulau3.ts';
import { KOLOM, RUANG3, des, jamT, pec } from './pulau3.ts';
import { bersumbu, namaXY, ujung, type Sumbu } from './sumbu.ts';

const esc = (s: unknown): string => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } as Record<string, string>)[c]);
const r1 = (x: number) => Math.round(x * 10) / 10;
const buka = (w: number, h: number, label: string) => '<svg viewBox="0 0 ' + r1(w) + ' ' + r1(h) + '" width="' + r1(w) + '" role="img" aria-label="' + esc(label) + '">';
const teks = (x: number, y: number, t: string | number, o: { size?: number; w?: number; fill?: string; anchor?: string } = {}) =>
  '<text x="' + r1(x) + '" y="' + r1(y) + '" text-anchor="' + (o.anchor || 'middle') + '" font-size="' + (o.size || 14) + '" font-weight="' + (o.w || 700) + '" fill="' + (o.fill || 'var(--ink)') + '">' + esc(t) + '</text>';
const garis = (x1: number, y1: number, x2: number, y2: number, st = 'var(--ink)', w = 2, extra = '') => '<line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '" stroke="' + st + '" stroke-width="' + w + '"' + extra + '/>';
const kotak = (x: number, y: number, w: number, h: number, fill: string, st = 'var(--ink)', sw = 1.5, rx = 0, extra = '') => '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="' + rx + '" fill="' + fill + '" stroke="' + st + '" stroke-width="' + sw + '"' + extra + '/>';
const pts = (p: Titik[]) => p.map((q) => r1(q[0]) + ',' + r1(q[1])).join(' ');
const PUTUS = ' stroke-dasharray="5 4"';
const WARNA = ['#1ca3cc', '#ff9a1a', '#35a457', '#8a5cd6', '#e0478a', '#ffc21a'];
const WHEX: Record<string, string> = { merah: '#e04e2b', biru: '#1ca3cc', kuning: '#ffc21a', hijau: '#35a457', ungu: '#8a5cd6', abu: '#9db7c0' };
const TERANG = 'rgba(28,163,204,.18)';

// ---------- Bilangan ----------
const KOLOM6 = [['ratus', 'ribuan'], ['puluh', 'ribuan'], ['ribuan', ''], ['ratusan', ''], ['puluhan', ''], ['satuan', '']];
function nilaiTempat3(ns: (number | null)[], sorot?: number): string {
  const cw = 50, x0 = 6, W = x0 * 2 + 6 * cw, rh = 40, H = 34 + ns.length * rh + 6;
  let s = buka(W, H, 'tabel nilai tempat enam kolom');
  for (let i = 0; i < 6; i++) {
    const x = x0 + i * cw;
    s += kotak(x, 2, cw, H - 6, i === sorot ? 'rgba(255,154,26,.25)' : i % 2 ? 'var(--card)' : TERANG, 'var(--line)', 1.2);
    s += teks(x + cw / 2, 15, KOLOM6[i][0], { size: 10, w: 800, fill: 'var(--muted)' }) + (KOLOM6[i][1] ? teks(x + cw / 2, 27, KOLOM6[i][1], { size: 10, w: 800, fill: 'var(--muted)' }) : '');
  }
  ns.forEach((n, j) => {
    const y = 34 + j * rh + 28, d = n == null ? null : String(n).padStart(6, ' ').split('');
    for (let i = 0; i < 6; i++) s += teks(x0 + i * cw + cw / 2, y, d ? (d[i] === ' ' ? '' : d[i]) : '?', { size: 24, w: 800, fill: d ? 'var(--ink)' : 'var(--sea)' });
  });
  return s + '</svg>';
}
function susun5(a: number, b: number, op: string): string {
  const da = String(a).split(''), db = String(b).split(''), n = Math.max(da.length, db.length, 5), cw = 44, x0 = 40, W = x0 + n * cw + 10, H = 186;
  const nama = ['PRb', 'Rb', 'R', 'P', 'S'], warna = ['rgba(224,71,138,.14)', 'rgba(138,92,214,.16)', 'rgba(53,164,87,.16)', 'rgba(255,154,26,.18)', 'rgba(28,163,204,.16)'];
  let s = buka(W, H, 'susun ' + a + ' ' + op + ' ' + b);
  for (let i = 0; i < n; i++) {
    const x = x0 + i * cw, t = 5 - n + i;
    s += kotak(x + 2, 22, cw - 4, H - 26, warna[Math.max(0, t)], 'none', 0, 8) + teks(x + cw / 2, 15, nama[Math.max(0, t)], { size: 11, w: 800, fill: 'var(--muted)' });
    if (i < n - 1) s += kotak(x + cw / 2 - 8, 26, 16, 16, 'var(--card)', 'var(--sea)', 1.4, 4);
  }
  const baris = (d: string[], y: number) => d.forEach((c, i) => { s += teks(x0 + (n - d.length + i) * cw + cw / 2, y, c, { size: 30, w: 800 }); });
  baris(da, 78); baris(db, 118);
  s += teks(20, 118, op, { size: 30, w: 800 }) + garis(8, 130, W - 6, 130, 'var(--ink)', 3);
  for (let i = 0; i < n; i++) s += kotak(x0 + i * cw + 5, 138, cw - 10, 38, 'none', 'var(--sea)', 2, 6) + teks(x0 + i * cw + cw / 2, 164, '?', { size: 18, w: 800, fill: 'var(--sea)' });
  return s + '</svg>';
}
const WARNA_UANG: Record<number, string> = { 100000: '#e04e2b', 50000: '#1ca3cc', 20000: '#35a457', 10000: '#8a5cd6', 5000: '#b8742f', 2000: '#6c8790', 1000: '#2f9e8f' };
function lembar(uang: number[], judul?: string): string {
  const per = 3, bw = 94, bh = 46, gap = 8, rows = Math.ceil(uang.length / per), top = judul ? 22 : 6, W = (judul ? per : Math.min(per, uang.length)) * (bw + gap) + 6, H = top + rows * (bh + gap) + 4;
  let s = buka(W, H, 'uang: ' + uang.map((u) => 'Rp' + fmtN(u)).join(', '));
  if (judul) s += teks(W / 2, 15, judul, { size: 12, w: 800, fill: 'var(--muted)' });
  uang.forEach((u, i) => {
    const x = 4 + (i % per) * (bw + gap), y = top + Math.floor(i / per) * (bh + gap);
    if (u < 1000) {
      s += '<circle cx="' + (x + bw / 2) + '" cy="' + (y + bh / 2) + '" r="21" fill="#ffc21a" stroke="#c98a00" stroke-width="2.5"/>' + teks(x + bw / 2, y + bh / 2 + 5, u, { size: 14, w: 800, fill: '#5a3d00' });
    } else {
      const c = WARNA_UANG[u] ?? '#6c8790';
      s += kotak(x, y, bw, bh, c, 'rgba(0,0,0,.35)', 1.5, 6) + kotak(x + 5, y + 5, bw - 10, bh - 10, 'none', 'rgba(255,255,255,.55)', 1.2, 4) + teks(x + bw / 2, y + bh / 2 + 6, 'Rp' + fmtN(u), { size: u >= 10000 ? 15 : 16, w: 800, fill: '#fff' });
    }
  });
  return s + '</svg>';
}
function kelipatan(baris: { label: string; ns: number[] }[]): string {
  const W = 316;
  let y = 4, s = '';
  for (const b of baris) {
    s += teks(6, y + 14, b.label, { size: 12.5, w: 800, anchor: 'start', fill: 'var(--muted)' });
    y += 20;
    let x = 6;
    for (const n of b.ns) {
      const t = fmtN(n), w = 14 + t.length * 8.5;
      if (x + w > W - 4) { x = 6; y += 30; }
      s += kotak(x, y, w, 26, 'var(--card)', 'var(--sea)', 1.6, 8) + teks(x + w / 2, y + 18, t, { size: 14, w: 800 });
      x += w + 6;
    }
    y += 36;
  }
  return buka(W, y, baris.map((b) => b.label).join('; ')) + s + '</svg>';
}
function pecahanCampur(bar: { n: number; d: number; label?: string }[]): string {
  const W = 300, bh = 26, x0 = 8, lebar = W - 16;
  let y = 4, s = '';
  bar.forEach((b, j) => {
    if (b.label) { s += teks(x0, y + 12, b.label, { size: 12, w: 800, anchor: 'start', fill: 'var(--muted)' }); y += 16; }
    const utuh = Math.max(1, Math.ceil(b.n / b.d)), w = lebar / b.d;
    for (let k = 0; k < utuh; k++) {
      for (let i = 0; i < b.d; i++) s += kotak(x0 + i * w, y, w, bh, k * b.d + i < b.n ? WARNA[j % 2] : 'var(--card)', 'var(--ink)', b.d > 16 ? 1 : 1.6);
      s += kotak(x0, y, lebar, bh, 'none', 'var(--ink)', 2.4, 0);
      y += bh + 5;
    }
    y += 6;
  });
  return buka(W, y, bar.map((b) => b.n + ' per ' + b.d).join('; ')) + s + '</svg>';
}
function garisDes(lo: number, hi: number, panah?: number, label?: boolean, titik?: number[]): string {
  const W = 316, x0 = 18, lebar = W - 36, n = hi - lo, sp = lebar / n, y = 62, H = 92;
  const X = (v: number) => x0 + (v - lo) * sp;
  let s = buka(W, H, 'garis bilangan desimal dari ' + des(lo) + ' sampai ' + des(hi)) + garis(x0 - 8, y, W - 10, y, 'var(--ink)', 3);
  for (let v = lo; v <= hi; v++) {
    const besar = v % 10 === 0, x = X(v);
    s += garis(x, y - (besar ? 12 : 7), x, y + (besar ? 12 : 7), 'var(--ink)', besar ? 2.4 : 1.4);
    if (besar) s += teks(x, y + 28, des(v).replace(/,0$/, ''), { size: 15, w: 800 });
    else if (label && n <= 20) s += teks(x, y - (v % 2 ? 14 : 24), des(v), { size: 8.5, w: 700, fill: 'var(--muted)' });
  }
  (titik ?? []).forEach((t, i) => { s += '<circle cx="' + r1(X(t)) + '" cy="' + y + '" r="6" fill="' + WARNA[i % WARNA.length] + '" stroke="var(--ink)" stroke-width="1.5"/>'; if (n > 20 || !label) s += teks(X(t), y - 14 - (i % 2) * 11, des(t), { size: 11, w: 800, fill: WARNA[i % WARNA.length] }); });
  if (panah != null) { const x = X(panah); s += '<path d="M' + r1(x) + ' ' + (y - 6) + ' l-8 -14 h16 z" fill="var(--coral)"/>' + garis(x, y - 18, x, 6, 'var(--coral)', 3); }
  return s + '</svg>';
}
function ekspresi(token: string[], sorot?: number[]): string {
  const lebar = token.map((t) => (/^[()]$/.test(t) ? 12 : 12 + t.length * 13));
  const W = Math.max(160, lebar.reduce((s, w) => s + w + 6, 10)), H = 62;
  let s = buka(W, H, 'urutan operasi: ' + token.join(' ')), x = 8;
  if (sorot?.length) {
    const a = sorot[0], b = sorot[sorot.length - 1], xa = 8 + lebar.slice(0, a).reduce((t, w) => t + w + 6, 0), xb = 8 + lebar.slice(0, b + 1).reduce((t, w) => t + w + 6, 0) - 6;
    s += kotak(xa - 3, 8, xb - xa + 6, 42, 'rgba(255,154,26,.25)', 'var(--sun2)', 2.2, 10) + teks((xa + xb) / 2, 60, 'dulu', { size: 10, w: 800, fill: 'var(--sun2)' });
  }
  token.forEach((t, i) => { s += teks(x + lebar[i] / 2, 38, t, { size: 24, w: 800 }); x += lebar[i] + 6; });
  return s + '</svg>';
}
function polaKali(ns: (number | null)[], label?: string[]): string {
  const bw = ns.map((n) => Math.max(40, 14 + (n == null ? 1 : fmtN(n).length) * 10)), gap = 26;
  const W = bw.reduce((s, w) => s + w + gap, 8) - gap + 8, H = label ? 82 : 58;
  let s = buka(W, H, 'pola bilangan: ' + ns.map((n) => (n == null ? '?' : fmtN(n))).join(', ')), x = 8;
  const y = label ? 30 : 8;
  ns.forEach((n, i) => {
    s += kotak(x, y, bw[i], 40, n == null ? 'var(--card)' : TERANG, n == null ? 'var(--coral)' : 'var(--sea)', 2, 10) + teks(x + bw[i] / 2, y + 27, n == null ? '?' : fmtN(n), { size: 17, w: 800, fill: n == null ? 'var(--coral)' : 'var(--ink)' });
    if (i < ns.length - 1) {
      const xa = x + bw[i] + 3, xb = x + bw[i] + gap - 3;
      s += garis(xa, y + 20, xb - 4, y + 20, 'var(--coral)', 2.2) + '<path d="M' + r1(xb) + ' ' + (y + 20) + ' l-6 -4 v8z" fill="var(--coral)"/>';
      if (label?.[i]) s += teks(x + bw[i] + gap / 2, y - 8 - (i % 2) * 12, label[i], { size: 10.5, w: 800, fill: 'var(--coral)' });
    }
    x += bw[i] + gap;
  });
  return s + '</svg>';
}
function rasio(grup: { warna: string; n: number }[], kelompok?: number, campur?: boolean): string {
  const r = 8, d = 2 * r + 3, W = 316;
  const semua = grup.flatMap((g) => Array(g.n).fill(g.warna) as string[]);
  let s = '', y = 6;
  if (!kelompok) {
    for (const g of grup) {
      let x = 8;
      s += teks(x, y + 13, g.warna === 'abu' ? '' : g.warna, { size: 12, w: 800, anchor: 'start', fill: 'var(--muted)' });
      y += 18;
      for (let i = 0; i < g.n; i++) { if (x + d > W) { x = 8; y += d; } s += '<circle cx="' + (x + r) + '" cy="' + (y + r) + '" r="' + r + '" fill="' + (WHEX[g.warna] ?? WARNA[0]) + '" stroke="rgba(0,0,0,.35)" stroke-width="1.2"/>'; x += d; }
      y += d + 8;
    }
    return buka(W, y, grup.map((g) => g.n + ' ' + g.warna).join(', ')) + s + '</svg>';
  }
  const isi: string[][] = Array.from({ length: kelompok }, () => []);
  if (campur && grup.every((g) => g.n % kelompok === 0)) grup.forEach((g) => isi.forEach((k) => { for (let i = 0; i < g.n / kelompok; i++) k.push(g.warna); }));
  else { const per = Math.ceil(semua.length / kelompok); semua.forEach((w, i) => isi[Math.min(kelompok - 1, Math.floor(i / per))].push(w)); }
  const maks = Math.max(...isi.map((k) => k.length)), kol = Math.min(5, maks), gw = kol * d + 10, gh = Math.ceil(maks / kol) * d + 10;
  let x = 6;
  isi.forEach((k) => {
    if (x + gw > W) { x = 6; y += gh + 8; }
    s += kotak(x, y, gw, gh, 'none', 'var(--sea)', 1.8, 8, PUTUS);
    k.forEach((w, i) => { s += '<circle cx="' + (x + 5 + (i % kol) * d + r) + '" cy="' + (y + 5 + Math.floor(i / kol) * d + r) + '" r="' + r + '" fill="' + (WHEX[w] ?? WARNA[0]) + '" stroke="rgba(0,0,0,.35)" stroke-width="1.2"/>'; });
    x += gw + 8;
  });
  y += gh + 6;
  return buka(W, y, semua.length + ' benda dalam ' + kelompok + ' kelompok') + s + '</svg>';
}
function tabelDua(judul: string, baris: { label: string; ns: (number | null)[] }[]): string {
  const n = Math.max(...baris.map((b) => b.ns.length)), lw = 92, cw = Math.min(64, Math.floor((310 - lw) / n)), W = lw + n * cw + 8, rh = 34, H = 26 + baris.length * rh + 6;
  let s = buka(W, H, 'tabel ' + judul) + teks(W / 2, 17, judul, { size: 12.5, w: 800 });
  baris.forEach((b, j) => {
    const y = 26 + j * rh;
    s += kotak(4, y, lw, rh, TERANG, 'var(--line)', 1.3) + teks(4 + lw / 2, y + 22, b.label, { size: b.label.length > 11 ? 10.5 : 12.5, w: 800 });
    b.ns.forEach((v, i) => { s += kotak(4 + lw + i * cw, y, cw, rh, 'var(--card)', 'var(--line)', 1.3) + teks(4 + lw + i * cw + cw / 2, y + 23, v == null ? '?' : fmtN(v), { size: v != null && fmtN(v).length > 6 ? 11.5 : 15, w: 800, fill: v == null ? 'var(--coral)' : 'var(--ink)' }); });
  });
  return s + '</svg>';
}
// ---------- Pengukuran ----------
let klipNo = 0;
function bangunUkur(v: Extract<VisualP3, { type: 'bangunUkur' }>): string {
  const W = 300, H = 210, pad = 44;
  const semua = [...v.titik, ...(v.tinggi ? [v.tinggi.dari, v.tinggi.ke] : [])];
  const xs = semua.map((q) => q[0]), ys = semua.map((q) => q[1]);
  const lx = Math.max(...xs) - Math.min(...xs) || 1, ly = Math.max(...ys) - Math.min(...ys) || 1, k = Math.min((W - 2 * pad) / lx, (H - 2 * pad) / ly);
  const ox = (W - lx * k) / 2, oy = (H - ly * k) / 2;
  const f = (q: Titik): Titik => [ox + (q[0] - Math.min(...xs)) * k, oy + (Math.max(...ys) - q[1]) * k];
  const p = v.titik.map(f), cx = p.reduce((s, q) => s + q[0], 0) / p.length, cy = p.reduce((s, q) => s + q[1], 0) / p.length;
  let s = buka(W, H, 'bangun datar dengan ukuran sisi');
  const id = 'kp' + ++klipNo;
  s += '<polygon points="' + pts(p) + '" fill="rgba(53,164,87,.18)" stroke="none"/>';
  if (v.petak) {
    s += '<clipPath id="' + id + '"><polygon points="' + pts(p) + '"/></clipPath><g clip-path="url(#' + id + ')">';
    for (let x = Math.min(...xs); x <= Math.max(...xs); x++) { const a = f([x, Math.min(...ys)]), b = f([x, Math.max(...ys)]); s += garis(a[0], a[1], b[0], b[1], 'var(--line)', 1.2); }
    for (let y = Math.min(...ys); y <= Math.max(...ys); y++) { const a = f([Math.min(...xs), y]), b = f([Math.max(...xs), y]); s += garis(a[0], a[1], b[0], b[1], 'var(--line)', 1.2); }
    s += '</g>';
  }
  s += '<polygon points="' + pts(p) + '" fill="none" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/>';
  (v.potong ?? []).forEach((pl) => { s += '<polyline points="' + pts(pl.map(f)) + '" fill="none" stroke="var(--coral)" stroke-width="2.4"' + PUTUS + '/>'; });
  if (v.tinggi) {
    const a = f(v.tinggi.dari), b = f(v.tinggi.ke);
    s += garis(a[0], a[1], b[0], b[1], 'var(--sea)', 2.4, PUTUS) + kotak(b[0], b[1] - 9, 9, 9, 'none', 'var(--sea)', 1.6);
    s += teks(a[0] + (a[0] > W - 60 ? -8 : 8), (a[1] + b[1]) / 2 + 5, v.tinggi.label, { size: 13.5, w: 800, fill: 'var(--sea)', anchor: a[0] > W - 60 ? 'end' : 'start' });
  }
  p.forEach((a, i) => {
    const l = v.label[i];
    if (!l) return;
    const b = p[(i + 1) % p.length], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    let nx = -(b[1] - a[1]), ny = b[0] - a[0];
    const L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L;
    if ((mx + nx - cx) * nx + (my + ny - cy) * ny < 0 && Math.hypot(mx - cx, my - cy) > 1) { nx = -nx; ny = -ny; }
    const samping = Math.abs(nx) > 0.75, tx = mx + nx * (samping ? 7 : 16), ty = my + ny * (samping ? 7 : 16) + 5;
    s += teks(tx, ty, l, { size: 13.5, w: 800, fill: l === '?' ? 'var(--coral)' : 'var(--ink)', anchor: samping ? (nx > 0 ? 'start' : 'end') : 'middle' });
  });
  return s + '</svg>';
}
function garisWaktu(mulai: number, selesai: number | null, bantu?: boolean): string {
  const W = 316, x0 = 34, x1 = W - 34, y = 66, H = bantu ? 124 : 104;
  const akhir = selesai ?? mulai + 90, X = (m: number) => x0 + ((m - mulai) / (akhir - mulai || 1)) * (x1 - x0);
  let s = buka(W, H, 'garis waktu dari ' + jamT(mulai) + (selesai == null ? '' : ' sampai ' + jamT(selesai))) + garis(x0, y, x1, y, 'var(--ink)', 3);
  const tanda = (m: number, t: string, warna: string) => garis(X(m), y - 10, X(m), y + 10, warna, 2.6) + teks(X(m), y + 30, t, { size: 14, w: 800, fill: warna });
  s += tanda(mulai, jamT(mulai), 'var(--sea)') + (selesai == null ? garis(x1, y - 10, x1, y + 10, 'var(--coral)', 2.6) + teks(x1, y + 30, '?', { size: 16, w: 800, fill: 'var(--coral)' }) : tanda(selesai, jamT(selesai), 'var(--coral)'));
  if (!bantu) s += teks(x0 - 8, 18, 'mulai', { size: 11, w: 800, fill: 'var(--muted)', anchor: 'start' }) + teks(x1 + 8, 18, 'selesai', { size: 11, w: 800, fill: 'var(--muted)', anchor: 'end' });
  if (bantu && selesai != null) {
    const titik = [mulai];
    for (let m = Math.ceil((mulai + 1) / 60) * 60; m < selesai; m += 60) titik.push(m);
    titik.push(selesai);
    titik.forEach((m, i) => {
      if (i && i < titik.length - 1) s += garis(X(m), y - 7, X(m), y + 7, 'var(--ink)', 2) + teks(X(m), y + 46, jamT(m), { size: 10.5, w: 800, fill: 'var(--muted)' });
      if (i) {
        const a = X(titik[i - 1]), b = X(m), lb = m - titik[i - 1];
        s += '<path d="M' + r1(a + 2) + ' ' + (y - 6) + ' Q' + r1((a + b) / 2) + ' ' + (y - 40) + ' ' + r1(b - 2) + ' ' + (y - 6) + '" fill="none" stroke="var(--coral)" stroke-width="2.2"/>' + teks((a + b) / 2, y - 30 + (i % 2 ? 0 : -8), lb + ' mnt', { size: 10.5, w: 800, fill: 'var(--coral)' });
      }
    });
  }
  return s + '</svg>';
}
const rad = (d: number) => (d * Math.PI) / 180;
function busur(sudut: number, tanpaSkala?: boolean): string {
  const W = 300, H = 168, cx = 150, cy = 150, R = 128;
  const P = (d: number, r: number): Titik => [cx + r * Math.cos(rad(d)), cy - r * Math.sin(rad(d))];
  let s = buka(W, H, tanpaSkala ? 'sebuah sudut' : 'busur derajat mengukur sudut');
  if (!tanpaSkala) {
    s += '<path d="M' + (cx - R) + ' ' + cy + ' A' + R + ' ' + R + ' 0 0 1 ' + (cx + R) + ' ' + cy + ' Z" fill="rgba(255,225,160,.45)" stroke="var(--ink)" stroke-width="2"/>';
    for (let d = 0; d <= 180; d += 5) {
      const [a, b] = [P(d, R), P(d, R - (d % 10 ? 7 : 13))];
      s += garis(a[0], a[1], b[0], b[1], 'var(--ink)', d % 10 ? 1 : 1.6);
      if (d % 20 === 0) { const t = P(d, R - 24), u = P(d, R - 40); s += teks(t[0], t[1] + 4, d, { size: 10, w: 800 }) + teks(u[0], u[1] + 4, 180 - d, { size: 9, w: 700, fill: 'var(--muted)' }); }
    }
  }
  const a = P(0, R + 8), b = P(sudut, R + 8), arc = P(sudut, 30);
  s += garis(cx, cy, a[0], a[1], 'var(--sea)', 3.4) + garis(cx, cy, b[0], b[1], 'var(--coral)', 3.4);
  s += '<path d="M' + (cx + 30) + ' ' + cy + ' A30 30 0 0 0 ' + r1(arc[0]) + ' ' + r1(arc[1]) + '" fill="none" stroke="var(--coral)" stroke-width="2.4"/>';
  return s + '<circle cx="' + cx + '" cy="' + cy + '" r="4" fill="var(--ink)"/></svg>';
}
function sudutPotong(arah: number[], tahu: number, tanya: number | undefined, nilai: number, bantu?: boolean): string {
  const W = 300, H = 220, cx = 150, cy = 110, R = 100;
  const P = (d: number, r: number): Titik => [cx + r * Math.cos(rad(d)), cy - r * Math.sin(rad(d))];
  const d0 = arah[0], x = arah[1] - arah[0];
  const awal = [d0, d0 + x, d0 + 180, d0 + 180 + x], besar = [x, 180 - x, x, 180 - x];
  let s = buka(W, H, 'dua garis berpotongan');
  for (const d of arah) { const a = P(d, R), b = P(d + 180, R); s += garis(a[0], a[1], b[0], b[1], 'var(--ink)', 3); }
  const busurR = (k: number, r: number, warna: string, t: string) => {
    const a = P(awal[k], r), b = P(awal[k] + besar[k], r), m = P(awal[k] + besar[k] / 2, r + 20);
    return '<path d="M' + r1(a[0]) + ' ' + r1(a[1]) + ' A' + r + ' ' + r + ' 0 0 0 ' + r1(b[0]) + ' ' + r1(b[1]) + '" fill="none" stroke="' + warna + '" stroke-width="2.6"/>' + teks(m[0], m[1] + 5, t, { size: 15, w: 800, fill: warna });
  };
  s += busurR(tahu, 30, 'var(--sea)', nilai + '°');
  if (tanya != null) s += busurR(tanya, 34, 'var(--coral)', '?');
  if (bantu && tanya != null && tanya !== 2) {
    const k = tanya === 1 ? 0 : 3, a0 = awal[k], a = P(a0, 62), b = P(a0 + 180, 62), m = P(a0 + 90, 76);
    s += '<path d="M' + r1(a[0]) + ' ' + r1(a[1]) + ' A62 62 0 0 0 ' + r1(b[0]) + ' ' + r1(b[1]) + '" fill="none" stroke="var(--sun2)" stroke-width="2"' + PUTUS + '/>' + teks(m[0], m[1] + 4, '180°', { size: 12, w: 800, fill: 'var(--sun2)' });
  }
  return s + '<circle cx="' + cx + '" cy="' + cy + '" r="4" fill="var(--ink)"/></svg>';
}
function segitigaSudut(titik: Titik[], label: (string | null)[]): string {
  const W = 300, H = 200, pad = 30, xs = titik.map((q) => q[0]), ys = titik.map((q) => q[1]);
  const k = Math.min((W - 2 * pad) / (Math.max(...xs) - Math.min(...xs) || 1), (H - 2 * pad) / (Math.max(...ys) - Math.min(...ys) || 1));
  const ox = (W - (Math.max(...xs) - Math.min(...xs)) * k) / 2, oy = (H - (Math.max(...ys) - Math.min(...ys)) * k) / 2;
  const p = titik.map((q) => [ox + (q[0] - Math.min(...xs)) * k, oy + (Math.max(...ys) - q[1]) * k]);
  let s = buka(W, H, 'segitiga dengan sudut') + '<polygon points="' + pts(p) + '" fill="rgba(28,163,204,.15)" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/>';
  p.forEach((a, i) => {
    const l = label[i];
    const b = p[(i + 1) % 3], c = p[(i + 2) % 3];
    const ub = [(b[0] - a[0]) / Math.hypot(b[0] - a[0], b[1] - a[1]), (b[1] - a[1]) / Math.hypot(b[0] - a[0], b[1] - a[1])], uc = [(c[0] - a[0]) / Math.hypot(c[0] - a[0], c[1] - a[1]), (c[1] - a[1]) / Math.hypot(c[0] - a[0], c[1] - a[1])];
    const r = 22, A = [a[0] + ub[0] * r, a[1] + ub[1] * r], C = [a[0] + uc[0] * r, a[1] + uc[1] * r];
    const sapu = ub[0] * uc[1] - ub[1] * uc[0] > 0 ? 1 : 0;
    if (l === '90°') s += '<polyline points="' + pts([[a[0] + ub[0] * 14, a[1] + ub[1] * 14], [a[0] + (ub[0] + uc[0]) * 14, a[1] + (ub[1] + uc[1]) * 14], [a[0] + uc[0] * 14, a[1] + uc[1] * 14]]) + '" fill="none" stroke="var(--sea)" stroke-width="2"/>';
    else s += '<path d="M' + r1(A[0]) + ' ' + r1(A[1]) + ' A' + r + ' ' + r + ' 0 0 ' + sapu + ' ' + r1(C[0]) + ' ' + r1(C[1]) + '" fill="none" stroke="' + (l === '?' ? 'var(--coral)' : 'var(--sea)') + '" stroke-width="2.4"/>';
    if (l) { const m = [ub[0] + uc[0], ub[1] + uc[1]], L = Math.hypot(m[0], m[1]) || 1; s += teks(a[0] + (m[0] / L) * 44, a[1] + (m[1] / L) * 44 + 5, l, { size: 14, w: 800, fill: l === '?' ? 'var(--coral)' : 'var(--sea)' }); }
  });
  return s + '</svg>';
}
// ---------- Geometri ----------
function kubusIso(x: number, y: number, a: number, warna = '#1ca3cc'): string {
  const dx = a * 0.5, dy = a * 0.35;
  return '<path d="M' + r1(x) + ' ' + r1(y) + ' l' + r1(dx) + ' ' + r1(-dy) + ' h' + r1(a) + ' l' + r1(-dx) + ' ' + r1(dy) + 'z" fill="#9fe0f2" stroke="#0b6f8c" stroke-width="1.2"/>' +
    '<path d="M' + r1(x + a) + ' ' + r1(y) + ' l' + r1(dx) + ' ' + r1(-dy) + ' v' + r1(a) + ' l' + r1(-dx) + ' ' + r1(dy) + 'z" fill="#1083a6" stroke="#0b6f8c" stroke-width="1.2"/>' +
    '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(a) + '" height="' + r1(a) + '" fill="' + warna + '" stroke="#0b6f8c" stroke-width="1.2"/>';
}
function iso3(peta: number[][]): string {
  const l = peta.length, p = peta[0].length, mx = Math.max(...peta.flat(), 1);
  const a = Math.min(34, 240 / (p + l * 0.5), 200 / (mx + l * 0.35)), dx = a * 0.5, dy = a * 0.35;
  const W = p * a + l * dx + 16, H = mx * a + l * dy + 16;
  let s = buka(W, H, 'bangun dari kubus-kubus kecil');
  for (let z = l - 1; z >= 0; z--) for (let x = 0; x < p; x++) for (let k = 0; k < peta[z][x]; k++) s += kubusIso(8 + x * a + z * dx, H - 8 - (k + 1) * a - z * dy, a);
  return s + '</svg>';
}
function denah(peta: number[][]): string {
  const l = peta.length, p = peta[0].length, c = Math.min(40, 220 / Math.max(p, l)), titik = peta.flat().every((h) => h === 1);
  const W = p * c + 70, H = l * c + 30;
  let s = buka(W, H, 'denah dari atas dengan tinggi setiap tumpukan');
  for (let z = 0; z < l; z++) for (let x = 0; x < p; x++) {
    const X = 8 + x * c, Y = 6 + (l - 1 - z) * c, h = peta[z][x];
    s += kotak(X, Y, c, c, h ? 'rgba(28,163,204,.25)' : 'var(--card)', 'var(--ink)', 1.6);
    s += titik ? '<circle cx="' + r1(X + c / 2) + '" cy="' + r1(Y + c / 2) + '" r="' + r1(c / 4) + '" fill="var(--sea)"/>' : teks(X + c / 2, Y + c / 2 + 7, h, { size: Math.min(20, c * 0.55), w: 800 });
  }
  if (!titik) s += teks(8 + (p * c) / 2, l * c + 24, 'depan', { size: 12, w: 800, fill: 'var(--muted)' }) + teks(p * c + 14, 6 + (l * c) / 2, 'kanan', { size: 12, w: 800, fill: 'var(--muted)', anchor: 'start' });
  return s + '</svg>';
}
function tampak(sel: Sel[], w: number, h: number): string {
  const c = 22, W = w * c + 8, H = h * c + 8;
  let s = buka(W, H, 'gambar tampak, ' + sel.length + ' kotak');
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) s += kotak(4 + x * c, 4 + (h - 1 - y) * c, c, c, 'none', 'var(--line)', 1);
  for (const [x, y] of sel) s += kotak(4 + x * c, 4 + (h - 1 - y) * c, c, c, '#1ca3cc', 'var(--ink)', 1.6);
  return s + '</svg>';
}
const SINGKAT: Record<string, string[]> = { Perpustakaan: ['Perpus', 'takaan'], Puskesmas: ['Pusk', 'esmas'], 'Rumah Dina': ['Rumah', 'Dina'], Lapangan: ['Lapa', 'ngan'], Sekolah: ['Sekolah'], Masjid: ['Masjid'], Pasar: ['Pasar'], Taman: ['Taman'] };
function petaPetak(tempat: { n: string; x: number; y: number }[], jejak?: Sel[]): string {
  const c = 46, x0 = 22, y0 = 22, W = x0 + 6 * c + 26, H = y0 + 6 * c + 6;
  let s = buka(W, H, 'peta berpetak, kolom A sampai F, baris 1 sampai 6');
  for (let i = 0; i < 6; i++) s += teks(x0 + i * c + c / 2, 16, KOLOM[i], { size: 13, w: 800 }) + teks(11, y0 + i * c + c / 2 + 5, i + 1, { size: 13, w: 800 });
  for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) s += kotak(x0 + x * c, y0 + y * c, c, c, (x + y) % 2 ? 'var(--card)' : 'rgba(53,164,87,.08)', 'var(--line)', 1.2);
  (jejak ?? []).forEach(([x, y], i) => { s += kotak(x0 + x * c + 2, y0 + y * c + 2, c - 4, c - 4, 'rgba(224,78,43,.18)', 'var(--coral)', 1.8, 6) + (i ? teks(x0 + x * c + c - 8, y0 + y * c + 12, i, { size: 9, w: 800, fill: 'var(--coral)' }) : ''); });
  tempat.forEach((t, i) => {
    const X = x0 + t.x * c, Y = y0 + t.y * c, baris = SINGKAT[t.n] ?? [t.n];
    s += kotak(X + 4, Y + 6, c - 8, c - 12, WARNA[i % WARNA.length], 'rgba(0,0,0,.3)', 1.2, 6);
    baris.forEach((b, k) => { s += teks(X + c / 2, Y + c / 2 + 3 + (k - (baris.length - 1) / 2) * 11, b, { size: b.length > 6 ? 8 : 9, w: 800, fill: '#fff' }); });
  });
  s += '<path d="M' + (W - 12) + ' ' + (y0 + 2) + ' l6 12 h-12z" fill="var(--coral)"/>' + teks(W - 12, y0 + 28, 'U', { size: 12, w: 800, fill: 'var(--coral)' }) + teks(W - 12, y0 + 42, 'utara', { size: 8, w: 800, fill: 'var(--coral)' });
  return s + '</svg>';
}
const RUANG_GAMBAR: Record<string, { v: Titik[]; e: [number, number, boolean][] }> = {
  kubus: { v: [[20, 115], [90, 115], [90, 45], [20, 45], [55, 90], [125, 90], [125, 20], [55, 20]], e: [[0, 1, false], [1, 2, false], [2, 3, false], [3, 0, false], [5, 6, false], [6, 7, false], [1, 5, false], [2, 6, false], [3, 7, false], [0, 4, true], [4, 5, true], [4, 7, true]] },
  balok: { v: [[12, 115], [112, 115], [112, 65], [12, 65], [52, 90], [152, 90], [152, 40], [52, 40]], e: [[0, 1, false], [1, 2, false], [2, 3, false], [3, 0, false], [5, 6, false], [6, 7, false], [1, 5, false], [2, 6, false], [3, 7, false], [0, 4, true], [4, 5, true], [4, 7, true]] },
  prisma: { v: [[20, 115], [90, 115], [55, 55], [65, 90], [135, 90], [100, 30]], e: [[0, 1, false], [1, 2, false], [2, 0, false], [1, 4, false], [2, 5, false], [4, 5, false], [0, 3, true], [3, 4, true], [3, 5, true]] },
  limas4: { v: [[20, 115], [100, 115], [135, 88], [55, 88], [78, 18]], e: [[0, 1, false], [1, 2, false], [0, 4, false], [1, 4, false], [2, 4, false], [0, 3, true], [3, 2, true], [3, 4, true]] },
  limas3: { v: [[20, 115], [115, 115], [72, 88], [68, 18]], e: [[0, 1, false], [0, 3, false], [1, 3, false], [0, 2, true], [2, 1, true], [2, 3, true]] },
};
function ruang3(b: string): string {
  const g = RUANG_GAMBAR[b];
  let s = buka(162, 128, RUANG3[b]?.nama ?? 'bangun ruang');
  const depan: Record<string, number[]> = { kubus: [0, 1, 2, 3], balok: [0, 1, 2, 3], prisma: [0, 1, 2], limas4: [0, 1, 4], limas3: [0, 1, 3] };
  s += '<polygon points="' + pts(depan[b].map((i) => g.v[i])) + '" fill="rgba(28,163,204,.2)"/>';
  for (const [i, j, h] of g.e) s += garis(g.v[i][0], g.v[i][1], g.v[j][0], g.v[j][1], h ? 'var(--muted)' : 'var(--ink)', h ? 1.8 : 2.6, h ? PUTUS : ' stroke-linecap="round"');
  for (const q of g.v) s += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="3.2" fill="var(--coral)"/>';
  return s + '</svg>';
}
function koord4(titik: { n: string; x: number; y: number }[], maks: number): string {
  const c = 24, n = maks * 2, x0 = 30, W = x0 * 2 + n * c, H = W, ox = x0 + maks * c, oy = x0 + maks * c;
  let s = buka(W, H, 'bidang koordinat empat kuadran');
  for (let i = 0; i <= n; i++) { const p = x0 + i * c; s += garis(p, x0, p, x0 + n * c, 'var(--line)', 1) + garis(x0, p, x0 + n * c, p, 'var(--line)', 1); }
  s += garis(x0 - 6, oy, x0 + n * c + 6, oy, 'var(--ink)', 2.4) + garis(ox, x0 - 6, ox, x0 + n * c + 6, 'var(--ink)', 2.4);
  for (let v = -maks; v <= maks; v++) if (v) s += teks(ox + v * c, oy + 14, fmtN(v), { size: 9.5, w: 800, fill: 'var(--muted)' }) + teks(ox - 6, oy - v * c + 4, fmtN(v), { size: 9.5, w: 800, fill: 'var(--muted)', anchor: 'end' });
  s += namaXY(x0 + n * c + 15, oy, ox, x0 - 15);
  if (!titik.length || titik.every((t) => t.n === '?')) [['I', 1, 1], ['II', -1, 1], ['III', -1, -1], ['IV', 1, -1]].forEach(([k, sx, sy]) => { s += teks(ox + (sx as number) * maks * c * 0.6, oy - (sy as number) * maks * c * 0.6 + 8, k as string, { size: 22, w: 800, fill: 'rgba(28,163,204,.45)' }); });
  for (const t of titik) {
    const X = ox + t.x * c, Y = oy - t.y * c;
    s += '<circle cx="' + X + '" cy="' + Y + '" r="5.5" fill="var(--coral)" stroke="#fff" stroke-width="1.5"/>' + teks(X + (t.x < 0 ? -10 : 10), Y - 7, t.n, { size: 14, w: 800, fill: 'var(--coral)', anchor: t.x < 0 ? 'end' : 'start' });
  }
  return s + '</svg>';
}
function transGrid(v: Extract<VisualP3, { type: 'transGrid' }>): string {
  const c = v.hasil ? 18 : 28, W = v.w * c + 8, H = v.h * c + 8, Y = (y: number) => 4 + (v.h - 1 - y) * c;
  let s = buka(W, H, 'kertas berpetak dengan bangun');
  for (let x = 0; x <= v.w; x++) s += garis(4 + x * c, 4, 4 + x * c, 4 + v.h * c, 'var(--line)', 1);
  for (let y = 0; y <= v.h; y++) s += garis(4, 4 + y * c, 4 + v.w * c, 4 + y * c, 'var(--line)', 1);
  for (const [x, y] of v.asal) s += kotak(4 + x * c, Y(y), c, c, v.hasil ? 'rgba(28,163,204,.35)' : '#1ca3cc', 'var(--ink)', 1.4);
  for (const [x, y] of v.hasil ?? []) s += kotak(4 + x * c, Y(y), c, c, '#ff9a1a', 'var(--ink)', 1.6);
  if (v.cermin?.x != null) s += garis(4 + v.cermin.x * c, 2, 4 + v.cermin.x * c, H - 2, '#e04e2b', 3);
  if (v.cermin?.y != null) s += garis(2, 4 + (v.h - v.cermin.y) * c, W - 2, 4 + (v.h - v.cermin.y) * c, '#e04e2b', 3);
  if (v.pusat) s += '<circle cx="' + (4 + v.pusat[0] * c) + '" cy="' + (4 + (v.h - v.pusat[1]) * c) + '" r="' + (c > 20 ? 6 : 4.5) + '" fill="#e04e2b" stroke="#fff" stroke-width="1.5"/>';
  return s + '</svg>';
}
// ---------- Data ----------
function dataMentah(judul: string, nilai: (number | string)[], urut?: boolean): string {
  const W = 316, cw = 40, per = 7, rows = Math.ceil(nilai.length / per), H = 26 + rows * 36 + 4;
  let s = buka(W, H, judul + ': ' + nilai.join(', ')) + teks(W / 2, 16, judul, { size: 12.5, w: 800 });
  const x0 = (W - Math.min(nilai.length, per) * (cw + 3) + 3) / 2;
  nilai.forEach((n, i) => {
    const x = x0 + (i % per) * (cw + 3), y = 24 + Math.floor(i / per) * 36;
    s += kotak(x, y, cw, 30, urut ? TERANG : 'var(--card)', 'var(--sea)', 1.5, 8) + teks(x + cw / 2, y + 21, n, { size: 15, w: 800 });
  });
  return s + '</svg>';
}
function batang3(judul: string, baris: { label: string; n: number }[], skala: number, maks: number, sumbu: Sumbu, bantu?: boolean): string {
  const garisN = maks / skala, ch = Math.min(22, 176 / garisN), x0 = 40, bw = baris.length > 4 ? 38 : 46, gap = baris.length > 4 ? 14 : 18;
  const W = x0 + baris.length * (bw + gap) + 8, y0 = 34 + garisN * ch, H = y0 + 24;
  const Y = (v: number) => y0 - (v / skala) * ch;
  let s = buka(W, H, 'diagram batang ' + judul + ', skala ' + skala) + teks(W / 2, 15, judul, { size: 12.5, w: 800 });
  for (let i = 0; i <= garisN; i++) {
    s += garis(x0, Y(i * skala), W - 4, Y(i * skala), i ? 'var(--line)' : 'var(--ink)', i ? 1.1 : 2.2) + teks(x0 - 6, Y(i * skala) + 4, fmtN(i * skala), { size: 11, w: 800, anchor: 'end' });
    if (i < garisN) s += garis(x0, Y((i + 0.5) * skala), W - 4, Y((i + 0.5) * skala), 'var(--line)', 0.8, ' stroke-dasharray="2 4"');
  }
  baris.forEach((b, i) => {
    const x = x0 + gap / 2 + i * (bw + gap);
    s += kotak(x, Y(b.n), bw, y0 - Y(b.n), WARNA[i % WARNA.length], 'var(--ink)', 1.5, 2);
    if (bantu) s += garis(x0, Y(b.n), x, Y(b.n), 'var(--coral)', 1.6, ' stroke-dasharray="4 3"');
    s += teks(x + bw / 2, y0 + 15, b.label, { size: b.label.length > 7 ? 8.5 : 10.5, w: 800 });
  });
  return bersumbu(s + garis(x0, y0, x0, 28, 'var(--ink)', 2.2) + ujung(x0, 19, 'atas') + '</svg>', sumbu);
}
function sektorPath(cx: number, cy: number, r: number, a0: number, a1: number): string {
  const p0 = [cx + r * Math.sin(a0), cy - r * Math.cos(a0)], p1 = [cx + r * Math.sin(a1), cy - r * Math.cos(a1)];
  return 'M' + cx + ' ' + cy + ' L' + r1(p0[0]) + ' ' + r1(p0[1]) + ' A' + r + ' ' + r + ' 0 ' + (a1 - a0 > Math.PI ? 1 : 0) + ' 1 ' + r1(p1[0]) + ' ' + r1(p1[1]) + ' Z';
}
function putar3(sektor: string[]): string {
  const W = 230, H = 220, cx = 115, cy = 112, R = 96, n = sektor.length;
  let s = buka(W, H, 'piringan putar dengan ' + n + ' bagian sama besar');
  sektor.forEach((w, i) => {
    const a0 = (2 * Math.PI * i) / n, a1 = (2 * Math.PI * (i + 1)) / n, m = (a0 + a1) / 2;
    s += '<path d="' + sektorPath(cx, cy, R, a0, a1) + '" fill="' + (WHEX[w] ?? '#999') + '" stroke="#fff" stroke-width="2.5"/>' + teks(cx + R * 0.72 * Math.sin(m), cy - R * 0.72 * Math.cos(m) + 5, i + 1, { size: 13, w: 800, fill: '#fff' });
  });
  s += '<path d="M' + cx + ' ' + (cy - 58) + ' l-7 18 h14z" fill="var(--ink)"/>' + garis(cx, cy, cx, cy - 44, 'var(--ink)', 4) + '<circle cx="' + cx + '" cy="' + cy + '" r="8" fill="var(--ink)"/>';
  return s + '</svg>';
}
const PIP: Record<number, number[][]> = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] };
function dadu(sisi: number[]): string {
  const c = 64, W = 3 * (c + 12) + 8, H = Math.ceil(sisi.length / 3) * (c + 12) + 6;
  let s = buka(W, H, 'mata dadu ' + sisi.join(', '));
  sisi.forEach((n, i) => {
    const x = 6 + (i % 3) * (c + 12), y = 4 + Math.floor(i / 3) * (c + 12);
    s += kotak(x, y, c, c, '#fff', 'var(--ink)', 2.2, 12);
    for (const [a, b] of PIP[n] ?? []) s += '<circle cx="' + (x + 14 + a * 18) + '" cy="' + (y + 14 + b * 18) + '" r="6" fill="#0e2c37"/>';
  });
  return s + '</svg>';
}
function lingkaran(judul: string, bagian: { label: string; n: number }[], bantu?: boolean): string {
  const total = bagian.reduce((s, b) => s + b.n, 0), W = 316, cx = 96, cy = 112, R = 86, H = 210;
  let s = buka(W, H, 'diagram lingkaran ' + judul) + teks(W / 2, 16, judul, { size: 12.5, w: 800 }), a = 0;
  bagian.forEach((b, i) => {
    const a1 = a + (2 * Math.PI * b.n) / total, m = (a + a1) / 2;
    s += '<path d="' + sektorPath(cx, cy, R, a, a1) + '" fill="' + WARNA[i % WARNA.length] + '" stroke="#fff" stroke-width="2.5"/>';
    if (bantu) s += teks(cx + R * 0.6 * Math.sin(m), cy - R * 0.6 * Math.cos(m) + 5, pec(b.n, total), { size: 13, w: 800, fill: '#fff' });
    s += kotak(198, 50 + i * 30, 16, 16, WARNA[i % WARNA.length], 'none', 0, 3) + teks(220, 63 + i * 30, b.label, { size: 12, w: 800, anchor: 'start' });
    a = a1;
  });
  return s + '</svg>';
}
function taman(w: number, h: number, sel: Sel[], bunga?: Sel[], ukuran?: boolean): string {
  const c = Math.min(30, 250 / w), x0 = ukuran ? 30 : 8, W = x0 + w * c + (ukuran ? 34 : 8), H = h * c + (ukuran ? 40 : 14);
  const isi = new Set(sel.map((q) => q.join(','))), bng = new Set((bunga ?? []).map((q) => q.join(',')));
  const Y = (y: number) => 6 + (h - 1 - y) * c;
  let s = buka(W, H, 'denah taman di kertas berpetak, satu petak satu meter');
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = x + ',' + y;
    s += kotak(x0 + x * c, Y(y), c, c, bng.has(k) ? '#f48fb8' : isi.has(k) ? 'rgba(53,164,87,.55)' : 'var(--card)', 'var(--line)', 1);
  }
  if (ukuran) {
    const W0 = w, lebarAtas = Math.max(...sel.filter((q) => q[1] === h - 1).map((q) => q[0])) + 1;
    const tinggiKanan = Math.max(...sel.filter((q) => q[0] === w - 1).map((q) => q[1])) + 1;
    s += teks(x0 + (W0 * c) / 2, h * c + 26, W0 + ' m', { size: 13, w: 800 }) + teks(x0 - 6, 6 + (h * c) / 2 + 4, h + ' m', { size: 13, w: 800, anchor: 'end' });
    s += teks(x0 + (lebarAtas * c) / 2, Y(h - 1) + c / 2 + 5, lebarAtas + ' m', { size: 12, w: 800, fill: 'var(--ink)' });
    s += teks(x0 + w * c + 4, Y(0) + c - (tinggiKanan * c) / 2 + 4, tinggiKanan + ' m', { size: 12, w: 800, anchor: 'start' });
    let d = '';
    const tepi: [number, number][] = [[0, 0], [w, 0], [w, tinggiKanan], [lebarAtas, tinggiKanan], [lebarAtas, h], [0, h]];
    tepi.forEach(([x, y], i) => { d += (i ? 'L' : 'M') + r1(x0 + x * c) + ' ' + r1(6 + (h - y) * c) + ' '; });
    s += '<path d="' + d + 'Z" fill="none" stroke="var(--ink)" stroke-width="3"/>';
  }
  return s + '</svg>';
}

export function visualP3(v: VisualP3): string {
  switch (v.type) {
    case 'nilaiTempat3': return nilaiTempat3(v.ns, v.sorot);
    case 'susun5': return susun5(v.a, v.b, v.op);
    case 'lembar': return lembar(v.uang, v.judul);
    case 'kelipatan': return kelipatan(v.baris);
    case 'pecahanCampur': return pecahanCampur(v.bar);
    case 'garisDes': return garisDes(v.lo, v.hi, v.panah, v.label, v.titik);
    case 'ekspresi': return ekspresi(v.token, v.sorot);
    case 'polaKali': return polaKali(v.ns, v.label);
    case 'rasio': return rasio(v.grup, v.kelompok, v.campur);
    case 'tabelDua': return tabelDua(v.judul, v.baris);
    case 'bangunUkur': return bangunUkur(v);
    case 'garisWaktu': return garisWaktu(v.mulai, v.selesai, v.bantu);
    case 'busur': return busur(v.sudut, v.tanpaSkala);
    case 'sudutPotong': return sudutPotong(v.arah, v.tahu, v.tanya, v.nilai, v.bantu);
    case 'segitigaSudut': return segitigaSudut(v.titik, v.label);
    case 'iso3': return iso3(v.peta);
    case 'denah': return denah(v.peta);
    case 'tampak': return tampak(v.sel, v.w, v.h);
    case 'petaPetak': return petaPetak(v.tempat, v.jejak);
    case 'ruang3': return ruang3(v.b);
    case 'koord4': return koord4(v.titik, v.maks);
    case 'transGrid': return transGrid(v);
    case 'dataMentah': return dataMentah(v.judul, v.nilai, v.urut);
    case 'batang3': return batang3(v.judul, v.baris, v.skala, v.maks, v.sumbu, v.bantu);
    case 'putar3': return putar3(v.sektor);
    case 'dadu': return dadu(v.sisi);
    case 'lingkaran': return lingkaran(v.judul, v.bagian, v.bantu);
    case 'taman': return taman(v.w, v.h, v.taman, v.bunga, v.ukuran);
  }
  return '';
}
