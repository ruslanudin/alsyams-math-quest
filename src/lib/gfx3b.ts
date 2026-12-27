/* Gambar untuk level lanjutan Benteng Pecahan (pulau3b.ts). SVG teks, tanpa DOM. */
import type { VisualP3b } from './pulau3b.ts';
import { bersumbu, ujung } from './sumbu.ts';

const f1 = (x: number) => String(Math.round(x * 10) / 10);
const buka = (w: number, h: number, label: string) => '<svg viewBox="0 0 ' + f1(w) + ' ' + f1(h) + '" width="' + f1(w) + '" role="img" aria-label="' + label + '">';
const teks = (x: number, y: number, t: string | number, size = 13, fill = 'var(--ink)', anchor = 'middle') => '<text x="' + f1(x) + '" y="' + f1(y) + '" text-anchor="' + anchor + '" font-size="' + size + '" font-weight="800" fill="' + fill + '">' + t + '</text>';
const garis = (x1: number, y1: number, x2: number, y2: number, c: string, w: number, putus = '') => '<line x1="' + f1(x1) + '" y1="' + f1(y1) + '" x2="' + f1(x2) + '" y2="' + f1(y2) + '" stroke="' + c + '" stroke-width="' + w + '"' + (putus ? ' stroke-dasharray="' + putus + '"' : '') + ' stroke-linecap="round"/>';
const kotak = (x: number, y: number, w: number, h: number, fill: string, stroke: string, sw = 1.6, r = 6) => '<rect x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + f1(h) + '" rx="' + r + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + sw + '"/>';
const KUNING = '#ffe9bd', TUA = '#3b2600', AIR = '#86d8ee', MERAH = 'var(--coral)', panah = (x: number, y: number, c: string) => '<path d="M' + f1(x) + ' ' + f1(y) + ' l-8 -5 v10z" fill="' + c + '"/>';
const pisah = (s: string): [string, string] => { const [a, b = ''] = s.replace(/\./g, '').split(','); return [a, b]; };

function tempatDes(ns: string[], sorot?: number, puluhan?: boolean): string {
  const kiri = puluhan ? ['ratusan', 'puluhan', 'satuan'] : ['satuan'], K = [...kiri, 'per-10', 'per-100', 'per-1.000'], cw = puluhan ? 46 : 62, rh = 34, u = kiri.length, W = K.length * cw + 8;
  let s = buka(W, 34 + ns.length * rh, 'tabel nilai tempat untuk ' + ns.join(' dan '));
  K.forEach((k, i) => { s += teks(4 + i * cw + cw / 2, 17, k, puluhan ? 10 : 12.5, i === u - 1 + (sorot ?? -9) ? MERAH : 'var(--muted)'); });
  ns.forEach((n, j) => {
    const [a, b] = pisah(n), y = 26 + j * rh;
    K.forEach((_, i) => {
      const t = i < u ? a[a.length - u + i] ?? '' : b[i - u] ?? '', on = sorot != null && i === u - 1 + sorot;
      s += kotak(4 + i * cw, y, cw, rh, on ? KUNING : 'var(--card)', on ? MERAH : 'var(--line)', on ? 2.4 : 1.3, 0) + (t ? teks(4 + i * cw + cw / 2, y + 24, t, 19, on ? TUA : 'var(--ink)') : '');
    });
    if (b) s += teks(4 + u * cw, y + 27, ',', 26, MERAH);
  });
  return s + '</svg>';
}
function susunDes(a: string, b: string, op: string): string {
  const [a1, a2] = pisah(a), [b1, b2] = pisah(b), u = Math.max(a1.length, b1.length), d = Math.max(a2.length, b2.length), c = 32, x0 = 40, xk = x0 + u * c, W = xk + 16 + d * c + 10;
  let s = buka(W, 128, a + ' ' + op + ' ' + b + ' ditulis bersusun dengan koma lurus') + '<rect x="' + (xk + 1) + '" y="6" width="14" height="112" rx="7" fill="' + KUNING + '"/>';
  [[a1, a2], [b1, b2]].forEach(([p, q], j) => {
    const y = 34 + j * 36;
    for (let i = 0; i < u; i++) { const t = p[p.length - u + i]; if (t) s += teks(x0 + i * c + c / 2, y, t, 24); }
    s += teks(xk + 8, y, ',', 26, '#c0341d');
    for (let i = 0; i < d; i++) s += teks(xk + 16 + i * c + c / 2, y, q[i] ?? '0', 24, q[i] ? 'var(--ink)' : MERAH);
  });
  s += teks(18, 70, op, 24, MERAH) + garis(8, 82, W - 8, 82, 'var(--ink)', 2.6) + teks(xk + 8, 112, ',', 26, '#c0341d');
  return s + '</svg>';
}
function grupDes(n: number, isi: string, total?: string): string {
  const w = Math.min(70, 308 / n), W = n * w + 12, tanya = (t: string) => (t === '?' ? MERAH : 'var(--ink)');
  let s = buka(W, 92, n + ' bagian sama besar, setiap bagian ' + isi) + teks(W / 2, 20, total ?? '?', 19, tanya(total ?? '?')) + '<path d="M6 40 V34 Q6 28 12 28 H' + f1(W - 12) + ' Q' + f1(W - 6) + ' 28 ' + f1(W - 6) + ' 34 V40" fill="none" stroke="var(--sea)" stroke-width="2.4"/>';
  for (let i = 0; i < n; i++) s += kotak(6 + i * w, 44, w, 42, isi === '?' ? 'var(--card)' : KUNING, 'var(--sea)', 2, 5) + teks(6 + i * w + w / 2, 71, isi, w < 40 ? 13 : 16, isi === '?' ? MERAH : TUA);
  return s + '</svg>';
}
function jumlahAngka(n: number, ekor?: number): string {
  const L = String(n).split(''), sp = ekor ? 46 : 62, W = L.length * sp + (ekor ? 8 : 40);
  let s = buka(W, ekor ? 84 : 58, 'angka ' + L.join(', ') + (ekor ? ', ' + ekor + ' angka terakhir diberi warna' : ' dijumlahkan'));
  L.forEach((a, i) => {
    const on = !ekor || i >= L.length - ekor, x = 4 + i * sp;
    s += kotak(x, 6, 40, 44, on ? KUNING : 'var(--card)', on ? MERAH : 'var(--line)', on ? 2.4 : 1.5, 9) + teks(x + 20, 37, a, 24, on ? TUA : 'var(--muted)');
    if (!ekor) s += i < L.length - 1 ? teks(x + 51, 36, '+', 20, MERAH) : teks(x + 60, 36, '= ?', 20, MERAH);
  });
  if (ekor) s += teks(4 + (L.length - ekor / 2) * sp - 3, 74, 'periksa ini', 13, MERAH);
  return s + '</svg>';
}
function zonaWaktu(zona: { nama: string; jam: string | null }[], selisih: number): string {
  const w = 82, g = zona.length > 2 ? 32 : 78, W = zona.length * w + (zona.length - 1) * g + 8;
  let s = buka(W, 92, 'zona waktu ' + zona.map((z) => z.nama).join(', ') + ', selisih ' + Math.abs(selisih) + ' jam');
  zona.forEach((z, i) => {
    const x = 4 + i * (w + g), t = z.jam === '?';
    s += kotak(x, 24, w, 62, z.jam && !t ? KUNING : 'var(--card)', t ? MERAH : z.jam ? 'var(--sea)' : 'var(--line)', 2.2, 11) + teks(x + w / 2, 45, z.nama, 14, z.jam && !t ? TUA : 'var(--ink)') + teks(x + w / 2, 73, z.jam ?? '…', 21, t ? MERAH : z.jam ? TUA : 'var(--muted)');
    if (i < zona.length - 1) s += garis(x + w + 4, 55, x + w + g - 11, 55, 'var(--sea)', 2.6) + panah(x + w + g - 3, 55, 'var(--sea)') + teks(x + w + g / 2, 17, (selisih > 0 ? '+ ' : '− ') + Math.abs(selisih) + ' jam', 13, 'var(--sea)');
  });
  return s + '</svg>';
}
function balokIsi(p: number, l: number, t: number, isi?: boolean): string {
  const k = Math.min(170 / p, 84 / l, 120 / t, 9), w = p * k, d = l * k * 0.45, h = t * k, x = 12, y = 14 + d, W = Math.max(x + w + d + 62, 150), H = y + h + 28;
  const poli = (P: number[][], f: string, o = 1) => '<polygon points="' + P.map((q) => f1(q[0]) + ',' + f1(q[1])).join(' ') + '" fill="' + f + '" fill-opacity="' + o + '"/>', G = (a: number, b: number, c: number, e: number, pt = '') => garis(a, b, c, e, 'var(--ink)', pt ? 1.6 : 2.8, pt);
  let s = buka(W, H, 'balok ' + p + ' cm kali ' + l + ' cm kali ' + t + ' cm' + (isi ? ' terisi air' : ''));
  if (isi) s += poli([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], AIR) + poli([[x + w, y], [x + w + d, y - d], [x + w + d, y - d + h], [x + w, y + h]], '#4db9d8') + poli([[x, y], [x + d, y - d], [x + w + d, y - d], [x + w, y]], '#c3eefa');
  s += G(x + d, y - d, x + d, y - d + h, '4 5') + G(x + d, y - d + h, x + w + d, y - d + h, '4 5') + G(x, y + h, x + d, y - d + h, '4 5');
  s += G(x, y, x + w, y) + G(x, y, x, y + h) + G(x, y + h, x + w, y + h) + G(x + w, y, x + w, y + h) + G(x, y, x + d, y - d) + G(x + d, y - d, x + w + d, y - d) + G(x + w, y, x + w + d, y - d) + G(x + w + d, y - d, x + w + d, y - d + h) + G(x + w, y + h, x + w + d, y - d + h);
  return s + teks(x + w / 2, y + h + 19, p + ' cm', 14) + teks(x + w + d / 2 + 7, y + h - d / 2 + 15, l + ' cm', 14, 'var(--ink)', 'start') + teks(x + w + d + 7, y - d + h / 2 + 5, t + ' cm', 14, 'var(--ink)', 'start') + '</svg>';
}
function unsurLingkaran(u: string, label?: string): string {
  const c = 84, R = 68, X = (a: number) => c + R * Math.cos((a * Math.PI) / 180), Y = (a: number) => c - R * Math.sin((a * Math.PI) / 180);
  const s = buka(168, 168, 'lingkaran dengan satu garis merah') + '<circle cx="84" cy="84" r="68" fill="var(--card)" stroke="' + (u === 'keliling' ? MERAH : 'var(--ink)') + '" stroke-width="' + (u === 'keliling' ? 6 : 3) + '"/>';
  const L = u === 'jari' ? garis(c, c, X(20), Y(20), MERAH, 5) : u === 'diameter' ? garis(X(200), Y(200), X(20), Y(20), MERAH, 5) : u === 'tali' ? garis(X(160), Y(160), X(55), Y(55), MERAH, 5) : '';
  return s + L + '<circle cx="84" cy="84" r="5" fill="var(--ink)"/>' + teks(c - 2, c + 24, 'pusat', 12, 'var(--muted)') + (label ? teks(u === 'jari' ? 108 : 78, u === 'jari' ? 62 : 64, label, 16, MERAH) : '') + '</svg>';
}
function lingkaranJajar(n: number, label?: string): string {
  const R = n > 3 ? 36 : 42, W = 2 * R * n + 16, dia = !!label?.startsWith('2'), y = 12 + R;
  let s = buka(W, 2 * R + 48, n + ' lingkaran sama besar berjajar rapat dalam kotak') + '<rect x="8" y="12" width="' + 2 * R * n + '" height="' + 2 * R + '" fill="' + KUNING + '" stroke="var(--ink)" stroke-width="3"/>';
  for (let i = 0; i < n; i++) s += '<circle cx="' + (8 + R + 2 * R * i) + '" cy="' + y + '" r="' + R + '" fill="#fff" stroke="#1ca3cc" stroke-width="3"/><circle cx="' + (8 + R + 2 * R * i) + '" cy="' + y + '" r="3.5" fill="' + TUA + '"/>' + (dia && i ? garis(8 + 2 * R * i, 6, 8 + 2 * R * i, 18 + 2 * R, MERAH, 2, '5 5') : '');
  for (let i = 0; i < (dia ? n : 1); i++) s += garis(dia ? 10 + 2 * R * i : 8 + R, y, 6 + 2 * R * (i + 1), y, '#c0341d', 3.5) + teks(8 + R * (dia ? 1 : 1.5) + 2 * R * i, y - 9, label ?? '', dia ? 14 : 12.5, '#c0341d');
  return s + garis(10, 2 * R + 28, W - 10, 2 * R + 28, 'var(--ink)', 2) + garis(9, 2 * R + 22, 9, 2 * R + 34, 'var(--ink)', 2) + garis(W - 9, 2 * R + 22, W - 9, 2 * R + 34, 'var(--ink)', 2) + '<rect x="' + (W / 2 - 14) + '" y="' + (2 * R + 18) + '" width="28" height="20" fill="var(--card)"/>' + teks(W / 2, 2 * R + 34, '?', 18, MERAH) + '</svg>';
}
function diagramGaris(v: Extract<VisualP3b, { type: 'diagramGaris' }>): string {
  const n = v.maks / v.step, rh = Math.max(15, Math.min(24, 180 / n)), x0 = 44, W = 326, y0 = 36, H0 = n * rh, dx = (W - x0 - 14) / v.x.length, X = (i: number) => x0 + dx * (i + 0.5), Y = (z: number) => y0 + H0 - (z / v.step) * rh;
  let s = buka(W, y0 + H0 + 26, 'diagram garis ' + v.judul) + teks(W / 2, 16, v.judul, 14);
  for (let i = 0; i <= n; i++) s += garis(x0, y0 + H0 - i * rh, W - 8, y0 + H0 - i * rh, i ? 'var(--line)' : 'var(--ink)', i ? 1.2 : 2.4) + teks(x0 - 8, y0 + H0 - i * rh + 4.5, i * v.step, 12, 'var(--ink)', 'end');
  s += garis(x0, y0 - 6, x0, y0 + H0, 'var(--ink)', 2.4) + ujung(x0, y0 - 15, 'atas') + ujung(W, y0 + H0, 'kanan') + v.x.map((t, i) => garis(X(i), y0 + H0, X(i), y0 + H0 + 5, 'var(--ink)', 2) + teks(X(i), y0 + H0 + 21, t, 13)).join('');
  for (const i of new Set(v.sorot ?? [])) s += garis(X(i), y0 + H0, X(i), Y(v.y[i]), MERAH, 2, '5 5');
  s += '<polyline points="' + v.y.map((z, i) => f1(X(i)) + ',' + f1(Y(z))).join(' ') + '" fill="none" stroke="#1ca3cc" stroke-width="3.5" stroke-linejoin="round"/>';
  v.y.forEach((z, i) => { const on = v.sorot?.includes(i); s += '<circle cx="' + f1(X(i)) + '" cy="' + f1(Y(z)) + '" r="' + (on ? 8 : 5.5) + '" fill="' + (on ? '#ff6b4a' : '#0b7a96') + '" stroke="var(--card)" stroke-width="2"/>'; });
  return bersumbu(s + '</svg>', v.sumbu);
}
export function visualP3b(v: VisualP3b): string {
  switch (v.type) {
    case 'tempatDes': return tempatDes(v.ns, v.sorot, v.puluhan);
    case 'susunDes': return susunDes(v.a, v.b, v.op);
    case 'grupDes': return grupDes(v.n, v.isi, v.total);
    case 'jumlahAngka': return jumlahAngka(v.n, v.ekor);
    case 'zonaWaktu': return zonaWaktu(v.zona, v.selisih);
    case 'balokIsi': return balokIsi(v.p, v.l, v.t, v.isi);
    case 'garisLingkaran': return unsurLingkaran(v.unsur, v.label);
    case 'lingkaranJajar': return lingkaranJajar(v.n, v.label);
    case 'diagramGaris': return diagramGaris(v);
  }
  return '';
}
