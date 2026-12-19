/* Gambar SVG Alsyams Math Quest. Setiap fungsi mengembalikan string SVG dari data milik aplikasi sendiri
   (bukan masukan pengguna), lalu dipasang lewat komponen <Svg>. */
import type { Visual } from './engine.ts';

/* Gambar SVG untuk Alsyams Math Quest. Semua fungsi mengembalikan string SVG. */
export const esc = (s: unknown): string => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } as Record<string, string>)[c]);

export function starPts(cx: number, cy: number, r: number): string {
  const p = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r;
    p.push((cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1));
  }
  return p.join(' ');
}
export const star = (size: number, on: boolean): string =>
  '<svg width="' + size + '" height="' + size + '" viewBox="0 0 20 20" aria-hidden="true"><polygon points="' + starPts(10, 10.5, 9.5) +
  '" fill="' + (on ? '#ffc21a' : 'var(--line)') + '" stroke="' + (on ? '#e58a00' : 'none') + '" stroke-width="1.2" stroke-linejoin="round"/></svg>';

// Maskot Syamsi: matahari kecil yang ramah
export function syamsi(size: number, mood?: string): string {
  let rays = '';
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    rays += '<path d="M' + (50 + 33 * Math.cos(a - 0.13)).toFixed(1) + ' ' + (50 + 33 * Math.sin(a - 0.13)).toFixed(1) + ' L' + (50 + 47 * Math.cos(a)).toFixed(1) + ' ' + (50 + 47 * Math.sin(a)).toFixed(1) + ' L' + (50 + 33 * Math.cos(a + 0.13)).toFixed(1) + ' ' + (50 + 33 * Math.sin(a + 0.13)).toFixed(1) + 'Z" fill="#ff9a1a"/>';
  }
  const mouth = mood === 'wow' ? '<ellipse cx="50" cy="62" rx="6" ry="7" fill="#7a2e00"/>' : '<path d="M38 58 Q50 72 62 58" stroke="#7a2e00" stroke-width="4" fill="#fff" stroke-linecap="round"/>';
  return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 100 100" aria-hidden="true">' + rays +
    '<circle cx="50" cy="50" r="31" fill="#ffc21a"/><path d="M27 42 A25 25 0 0 1 60 22" stroke="#ffe27a" stroke-width="5" fill="none" stroke-linecap="round"/>' +
    '<circle cx="40" cy="46" r="4.5" fill="#3b2200"/><circle cx="60" cy="46" r="4.5" fill="#3b2200"/><circle cx="41.5" cy="44.5" r="1.4" fill="#fff"/><circle cx="61.5" cy="44.5" r="1.4" fill="#fff"/>' +
    '<circle cx="33" cy="56" r="4" fill="#ff8a5c" opacity=".6"/><circle cx="67" cy="56" r="4" fill="#ff8a5c" opacity=".6"/>' + mouth + '</svg>';
}

// Dua bingkai sepuluh (ten frame)
function frames(n: number, label10?: boolean): string {
  const c = 30, gap = 18, w = 5 * c, h = 2 * c;
  let s = '<svg viewBox="-4 -26 ' + (2 * w + gap + 8) + ' ' + (h + 34) + '" width="' + (2 * w + gap + 8) + '" role="img" aria-label="bintang dalam dua kotak sepuluh">';
  for (let f = 0; f < 2; f++) {
    const ox = f * (w + gap);
    s += '<rect x="' + ox + '" y="0" width="' + w + '" height="' + h + '" rx="8" fill="var(--card)" stroke="var(--sea)" stroke-width="3"/>';
    for (let i = 1; i < 5; i++) s += '<line x1="' + (ox + i * c) + '" y1="0" x2="' + (ox + i * c) + '" y2="' + h + '" stroke="var(--line)" stroke-width="2"/>';
    s += '<line x1="' + ox + '" y1="' + c + '" x2="' + (ox + w) + '" y2="' + c + '" stroke="var(--line)" stroke-width="2"/>';
    for (let i = 0; i < 10; i++) {
      const k = f * 10 + i;
      if (k >= n) break;
      const x = ox + (i % 5) * c + c / 2, y = Math.floor(i / 5) * c + c / 2;
      s += '<polygon points="' + starPts(x, y, 11) + '" fill="#ffc21a" stroke="#e58a00" stroke-width="1.5" stroke-linejoin="round"/>';
    }
    if (label10 && n >= 10 * (f + 1)) s += '<text x="' + (ox + w / 2) + '" y="-8" text-anchor="middle" font-size="16" font-weight="800" fill="var(--coral)">10</text>';
  }
  return s + '</svg>';
}

// Balok puluhan (batang) dan satuan (kotak kecil)
function blocks(t: number, s: number, label?: boolean, small?: boolean): string {
  const u = small ? 9 : 12, rodW = u + 4, gap = small ? 5 : 7;
  const rodsW = t * (rodW + gap);
  const cols = s > 5 ? 2 : 1;
  const w = rodsW + (s ? 16 + cols * (u + 6) : 0), h = 10 * u + (label ? 22 : 4);
  let g = '<svg viewBox="-2 ' + (label ? -20 : -2) + ' ' + (w + 4) + ' ' + h + '" width="' + (w + 4) + '" role="img" aria-label="' + t + ' batang puluhan dan ' + s + ' kotak satuan">';
  for (let i = 0; i < t; i++) {
    const x = i * (rodW + gap);
    g += '<rect x="' + x + '" y="0" width="' + rodW + '" height="' + 10 * u + '" rx="3" fill="#1ca3cc" stroke="#0b6f8c" stroke-width="1.5"/>';
    for (let k = 1; k < 10; k++) g += '<line x1="' + x + '" y1="' + k * u + '" x2="' + (x + rodW) + '" y2="' + k * u + '" stroke="#0b6f8c" stroke-width="1"/>';
    if (label) g += '<text x="' + (x + rodW / 2) + '" y="-6" text-anchor="middle" font-size="13" font-weight="800" fill="var(--coral)">10</text>';
  }
  for (let i = 0; i < s; i++) {
    const col = Math.floor(i / 5), row = i % 5;
    const x = rodsW + 16 + col * (u + 6), y = 10 * u - (row + 1) * (u + 4) + 4;
    g += '<rect x="' + x + '" y="' + y + '" width="' + u + '" height="' + u + '" rx="2" fill="#ff9a1a" stroke="#b85f00" stroke-width="1.5"/>';
  }
  return g + '</svg>';
}
function blocks2(a: number, b: number): string {
  const one = (n: number) => '<div style="display:flex;flex-direction:column;align-items:center;gap:4px"><b class="num" style="font-size:24px">' + n + '</b>' + blocks(Math.floor(n / 10), n % 10, false, true) + '</div>';
  return '<div style="display:flex;gap:18px;flex-wrap:wrap;justify-content:center;align-items:flex-end">' + one(a) + one(b) + '</div>';
}
function digits(n: number): string {
  const d = String(n).split('');
  const box = (x: number, v: string, lbl: string, col: string) => '<rect x="' + x + '" y="0" width="80" height="80" rx="14" fill="var(--card)" stroke="' + col + '" stroke-width="4"/><text x="' + (x + 40) + '" y="58" text-anchor="middle" font-size="50" font-weight="800" fill="var(--ink)" font-family="Baloo 2, sans-serif">' + v + '</text><text x="' + (x + 40) + '" y="104" text-anchor="middle" font-size="15" font-weight="700" fill="var(--muted)">' + lbl + '</text>';
  return '<svg viewBox="-3 -3 186 116" width="186" role="img" aria-label="bilangan ' + n + '">' + box(0, d[0], 'puluhan', '#1ca3cc') + box(100, d[1], 'satuan', '#ff9a1a') + '</svg>';
}
// Garis bilangan; ask = titik yang diganti tanda tanya
function line(lo: number, hi: number, mark?: number, ask?: number): string {
  const n = hi - lo, sp = 30, w = n * sp + 40;
  let s = '<svg viewBox="0 0 ' + w + ' 70" width="' + w + '" role="img" aria-label="garis bilangan dari ' + lo + ' sampai ' + hi + '"><line x1="8" y1="30" x2="' + (w - 8) + '" y2="30" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/>';
  for (let i = 0; i <= n; i++) {
    const v = lo + i, x = 20 + i * sp;
    const isM = v === mark, isA = v === ask;
    s += '<line x1="' + x + '" y1="22" x2="' + x + '" y2="38" stroke="var(--ink)" stroke-width="' + (v % 10 === 0 ? 3 : 2) + '"/>';
    if (isM) s += '<circle cx="' + x + '" cy="30" r="9" fill="var(--coral)"/>';
    s += '<text x="' + x + '" y="60" text-anchor="middle" font-size="' + (isM || isA ? 19 : 17) + '" font-weight="' + (isM || isA ? 800 : 600) + '" fill="' + (isM ? 'var(--coral)' : isA ? 'var(--sea)' : 'var(--ink)') + '">' + (isA ? '?' : v) + '</text>';
  }
  return s + '</svg>';
}
function jumps(seq: number[], step: number): string {
  const pts = seq.concat([seq[3] + step]);
  const sp = 60, w = 4 * sp + 40;
  let s = '<svg viewBox="0 0 ' + w + ' 90" width="' + w + '" role="img" aria-label="lompatan pola bilangan"><line x1="8" y1="54" x2="' + (w - 8) + '" y2="54" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/>';
  pts.forEach((v, i) => {
    const x = 20 + i * sp;
    s += '<line x1="' + x + '" y1="46" x2="' + x + '" y2="62" stroke="var(--ink)" stroke-width="2"/><text x="' + x + '" y="82" text-anchor="middle" font-size="16" font-weight="800" fill="' + (i === 4 ? 'var(--sea)' : 'var(--ink)') + '">' + (i === 4 ? '?' : v) + '</text>';
    if (i) s += '<path d="M' + (x - sp + 4) + ' 46 Q' + (x - sp / 2) + ' 8 ' + (x - 4) + ' 46" fill="none" stroke="var(--coral)" stroke-width="3" stroke-dasharray="' + (i === 4 ? '5 5' : '0') + '"/><text x="' + (x - sp / 2) + '" y="20" text-anchor="middle" font-size="14" font-weight="800" fill="var(--coral)">+' + (i === 4 ? '?' : step) + '</text>';
  });
  return s + '</svg>';
}
export function visual(v: Visual | null | undefined): string {
  if (!v) return '';
  switch (v.type) {
    case 'frames': return frames(v.n, v.label10);
    case 'blocks': return blocks(v.t, v.s, v.label);
    case 'blocks2': return blocks2(v.a, v.b);
    case 'digits': return digits(v.n);
    case 'line': return line(v.lo, v.hi, v.mark, v.ask);
    case 'jumps': return jumps(v.seq, v.step);
  }
  return '';
}

// Barang warung
const ITEM: Record<string, string> = {
  permen: '<ellipse cx="30" cy="30" rx="12" ry="10" fill="#ff5c8a"/><path d="M18 30 L6 22 L6 38Z M42 30 L54 22 L54 38Z" fill="#ff8fb0"/><path d="M24 24 Q30 30 24 36 M32 22 Q38 30 32 38" stroke="#fff" stroke-width="2.5" fill="none"/>',
  kue: '<path d="M12 34 h36 l-4 14 h-28z" fill="#c7782f"/><path d="M12 34 q18 -26 36 0z" fill="#ffd9a0"/><circle cx="30" cy="16" r="5" fill="#e0263b"/><path d="M14 34 q4 4 8 0 q4 4 8 0 q4 4 8 0 q4 4 8 0" stroke="#fff" stroke-width="3" fill="none"/>',
  jus: '<rect x="18" y="16" width="24" height="34" rx="4" fill="#ff9a1a"/><rect x="18" y="16" width="24" height="9" rx="3" fill="#ffd166"/><path d="M34 16 L38 4 L44 4" stroke="#1ca3cc" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="30" cy="36" r="6" fill="#ffe27a"/>',
  pensil: '<g transform="rotate(-35 30 30)"><rect x="8" y="24" width="34" height="12" fill="#ffc21a"/><rect x="8" y="24" width="34" height="4" fill="#ffe27a"/><path d="M42 24 L54 30 L42 36Z" fill="#f0c99a"/><path d="M50 28 L54 30 L50 32Z" fill="#333"/><rect x="2" y="24" width="7" height="12" rx="2" fill="#ff7aa2"/></g>',
};
export const item = (id: string, size: number): string => '<svg width="' + size + '" height="' + size + '" viewBox="0 0 60 60" aria-hidden="true">' + ITEM[id] + '</svg>';
export const koin = (size: number): string => '<svg width="' + size + '" height="' + size + '" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#ffc21a" stroke="#e58a00" stroke-width="1.5"/><polygon points="' + starPts(10, 10.5, 5) + '" fill="#fff6c9"/></svg>';

// Warung untuk layar misi
export const warung = (w: number): string => '<svg viewBox="0 0 220 140" width="' + w + '" aria-hidden="true"><ellipse cx="110" cy="132" rx="100" ry="8" fill="rgba(0,0,0,.12)"/><rect x="30" y="58" width="160" height="72" rx="6" fill="#c7782f"/><rect x="30" y="58" width="160" height="10" fill="#9a5a20"/><rect x="44" y="76" width="132" height="40" rx="4" fill="#ffe1a0"/>' +
  [0, 1, 2, 3, 4, 5, 6].map((i) => '<path d="M' + (20 + i * 26) + ' 58 q13 16 26 0 L' + (46 + i * 26) + ' 30 L' + (20 + i * 26) + ' 30Z" fill="' + (i % 2 ? '#fff' : '#e04e2b') + '"/>').join('') +
  '<rect x="16" y="20" width="188" height="12" rx="4" fill="#e04e2b"/><text x="110" y="100" text-anchor="middle" font-size="17" font-weight="800" fill="#7a3d0f" font-family="Baloo 2,sans-serif">WARUNG MINI</text>' +
  '<g transform="translate(52 78) scale(.45)">' + ITEM.permen + '</g><g transform="translate(140 78) scale(.45)">' + ITEM.jus + '</g></svg>';

// Ikon kecil (garis)
export const ICON: Record<string, string> = {
  map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z M9 4v14 M15 6v14" />',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  speak: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  flame: '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 3 3 5 1-2 1-6 1-9z"/>',
  shield: '<path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  gift: '<rect x="4" y="9" width="16" height="11" rx="1"/><path d="M4 13h16M12 9v11M12 9c-2-5-6-4-5-1 1 2 5 1 5 1zm0 0c2-5 6-4 5-1-1 2-5 1-5 1z"/>',
  game: '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 10v5M4.5 12.5h5"/><circle cx="16" cy="11" r="1"/><circle cx="18" cy="14" r="1"/>',
  shop: '<path d="M3 9l2-5h14l2 5M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM5 13v7h14v-7"/>',
  brush: '<path d="M14 4l6 6-8 8-6-6zM6 12c-3 1-3 5-4 8 3-1 7-1 8-4"/>',
  leaf: '<path d="M5 19C5 9 11 4 20 4c0 9-5 15-15 15zM5 19l8-8"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V5a1 1 0 0 1 1-1h11"/>',
};
export const icon = (k: string, size?: number, stroke?: string): string => '<svg width="' + (size || 22) + '" height="' + (size || 22) + '" viewBox="0 0 24 24" fill="none" stroke="' + (stroke || 'currentColor') + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[k] + '</svg>';

// Lencana
export function lencana(kind: string, size: number): string {
  const col = ({ langkah: ['#1ca3cc', '#0b6f8c'], bilangan: ['#35a457', '#1f7d3e'], warung: ['#e04e2b', '#a83418'] } as Record<string, string[]>)[kind];
  const inner = ({ langkah: '<text x="30" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#fff" font-family="Baloo 2,sans-serif">1</text>', bilangan: '<text x="30" y="37" text-anchor="middle" font-size="16" font-weight="800" fill="#fff" font-family="Baloo 2,sans-serif">123</text>', warung: '<g transform="translate(14 12) scale(.55)">' + ITEM.kue + '</g>' } as Record<string, string>)[kind];
  return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 60 60" aria-hidden="true"><path d="M30 3l7 5 9 0 3 8 7 6-3 8 3 9-7 6-3 8-9 0-7 5-7-5-9 0-3-8-7-6 3-9-3-8 7-6 3-8 9 0z" fill="' + col[0] + '" stroke="' + col[1] + '" stroke-width="2"/><circle cx="30" cy="30" r="15" fill="' + col[1] + '"/>' + inner + '</svg>';
}

// Peta dunia: 9 pulau di laut
export const PULAU = [
  { n: 'Pulau Hitung', k: 'Kelas 1–2', x: 92, y: 560 },
  { n: 'Kepulauan Kali-Bagi', k: 'Kelas 3–4', x: 258, y: 500 },
  { n: 'Benteng Pecahan', k: 'Kelas 5–6', x: 100, y: 436 },
  { n: 'Lembah Bilangan Bulat', k: 'Kelas 7', x: 256, y: 372 },
  { n: 'Gunung Fungsi', k: 'Kelas 8', x: 100, y: 308 },
  { n: 'Kota Pythagoras', k: 'Kelas 9', x: 256, y: 244 },
  { n: 'Samudra Eksponen', k: 'Kelas 10', x: 100, y: 180 },
  { n: 'Pelabuhan Model', k: 'Kelas 11–12', x: 256, y: 118 },
  { n: 'Puncak Kalkulus', k: 'Kelas 11–12 pilihan', x: 150, y: 52 },
];
export function peta(info?: { pin?: boolean }): string {
  let path = 'M' + PULAU[0].x + ' ' + PULAU[0].y;
  for (let i = 1; i < PULAU.length; i++) {
    const a = PULAU[i - 1], b = PULAU[i];
    path += ' Q' + ((a.x + b.x) / 2 + (i % 2 ? 40 : -40)) + ' ' + ((a.y + b.y) / 2) + ' ' + b.x + ' ' + b.y;
  }
  let s = '<svg viewBox="0 0 360 620" role="img" aria-label="Peta dunia dengan 9 pulau">';
  // ombak
  for (let i = 0; i < 14; i++) {
    const x = (i * 97) % 330 + 10, y = (i * 53) % 600 + 10;
    s += '<path d="M' + x + ' ' + y + ' q6 -5 12 0 q6 5 12 0" stroke="rgba(255,255,255,.45)" stroke-width="2" fill="none"/>';
  }
  s += '<path d="' + path + '" fill="none" stroke="#fff7d6" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round" opacity=".9"/>';
  PULAU.forEach((p, i) => {
    const open = i === 0;
    const sand = open ? '#ffe1a0' : 'var(--lock2)', sand2 = open ? '#f4c46a' : 'var(--lock)', hill = open ? '#35a457' : 'var(--lock)';
    const label = esc(p.n);
    s += '<g class="isl" data-act="' + (open ? 'island' : 'locked') + '" data-arg="' + i + '" tabindex="0" role="button" aria-label="' + label + ', ' + esc(p.k) + (open ? '' : ', terkunci') + '" transform="translate(' + p.x + ' ' + p.y + ')">';
    s += '<ellipse cx="0" cy="8" rx="52" ry="20" fill="rgba(5,60,80,.25)"/><ellipse class="ring" cx="0" cy="0" rx="48" ry="20" fill="' + sand + '" stroke="' + sand2 + '" stroke-width="3"/>';
    if (i === 8) s += '<path d="M-30 2 L-6 -40 L6 -26 L16 -46 L34 2Z" fill="' + hill + '"/><path d="M10 -38 L16 -46 L22 -36Z" fill="#fff"/>';
    else if (i === 4) s += '<path d="M-28 2 L0 -34 L28 2Z" fill="' + hill + '"/>';
    else if (i === 2) s += '<rect x="-20" y="-26" width="40" height="26" fill="' + (open ? '#c7782f' : 'var(--lock)') + '"/><path d="M-20 -26 v-6 h8 v6 h8 v-6 h8 v6 h8 v-6 h8 v6" fill="' + (open ? '#c7782f' : 'var(--lock)') + '"/>';
    else if (i === 5) s += '<rect x="-24" y="-24" width="12" height="24" fill="var(--lock)"/><rect x="-8" y="-36" width="14" height="36" fill="var(--lock)"/><rect x="10" y="-18" width="12" height="18" fill="var(--lock)"/>';
    else s += '<path d="M-36 2 Q-10 -30 20 2Z" fill="' + hill + '"/>';
    if (open) {
      s += '<path d="M24 0 Q22 -22 28 -34" stroke="#8a5a2b" stroke-width="4" fill="none"/><path d="M28 -34 q-14 -4 -20 4 M28 -34 q12 -6 20 2 M28 -34 q-4 -12 -14 -14 M28 -34 q8 -10 16 -8" stroke="#1f7d3e" stroke-width="5" fill="none" stroke-linecap="round"/>';
      s += '<rect x="-14" y="-12" width="22" height="14" fill="#c7782f"/><path d="M-17 -12 L-3 -22 L11 -12Z" fill="#e04e2b"/>';
      if (info && info.pin) s += '<g class="pin"><path d="M-4 -46 c0 -12 18 -12 18 0 c0 8 -9 16 -9 16 c0 0 -9 -8 -9 -16z" fill="#e04e2b" stroke="#fff" stroke-width="2"/><circle cx="5" cy="-46" r="4" fill="#fff"/></g>';
    } else {
      s += '<g transform="translate(26 -26)"><circle r="13" fill="#fff"/><g transform="translate(-9 -9) scale(.75)" stroke="var(--lock)" fill="none" stroke-width="2.6" stroke-linecap="round">' + ICON.lock + '</g></g>';
    }
    s += '<text class="lbl" x="0" y="40" text-anchor="middle">' + (i + 1) + '. ' + label + '</text><text class="lbl k" x="0" y="55" text-anchor="middle">' + esc(p.k) + '</text></g>';
  });
  return s + '</svg>';
}

