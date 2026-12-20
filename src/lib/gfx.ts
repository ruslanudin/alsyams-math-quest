/* Gambar SVG Alsyams Math Quest. Setiap fungsi mengembalikan string SVG dari data milik aplikasi sendiri
   (bukan masukan pengguna), lalu dipasang lewat komponen <Svg>. */
import type { Visual, VisualZona, Tok, Pita, BarisUkur, Timbang } from './engine.ts';
import { FIGUR, GABUNG, SIMETRI } from './engine.ts';
import type { VisualP2 } from './pulau2.ts';
import { visualP2 } from './gfx2.ts';
import { visualP3 } from './gfx3.ts';
import type { VisualP3 } from './pulau3.ts';
import { visualP4 } from './gfx4.ts';
import type { VisualP4 } from './pulau4.ts';
import { visualP5 } from './gfx5.ts';
import type { VisualP5 } from './pulau5.ts';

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
  return visualZona(v as VisualZona) || visualP2(v as VisualP2, { benda, starPts }) || visualP3(v as VisualP3) || visualP4(v as VisualP4) || visualP5(v as VisualP5);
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
  const ke = /^(bilangan|aljabar|ukur|geo|data)([2345])$/.exec(kind)?.[2];
  const dua = !!ke;
  const dasar = dua ? kind.slice(0, -1) : kind;
  const col = ({ langkah: ['#1ca3cc', '#0b6f8c'], bilangan: ['#35a457', '#1f7d3e'], warung: ['#e04e2b', '#a83418'], aljabar: ['#8a5cd6', '#5b3a99'], ukur: ['#ff9a1a', '#b85f00'], geo: ['#1ca3cc', '#0b5a72'], data: ['#e0478a', '#9c2a5e'], pulau: ['#ffc21a', '#c98a00'], pulau2: ['#ffc21a', '#a86f00'], pesta: ['#e0478a', '#9c2a5e'], gerbang2: ['#8d9aa5', '#4f5d68'], gerbang3: ['#7a6a5a', '#4a3d30'], pulau3: ['#ffc21a', '#8a5a00'], taman: ['#35a457', '#1f7d3e'], gerbang4: ['#3f7fa8', '#1d4a66'], pulau4: ['#ffc21a', '#6f4a00'], harta: ['#c98a00', '#7a5400'], gerbang5: ['#5f7f5a', '#33502e'], pulau5: ['#ffc21a', '#5a3d00'], paket: ['#1ca3cc', '#0b5a72'] } as Record<string, string[]>)[dasar] || ['#9db7c0', '#6c8790'];
  const t = (x: string, fs = 16) => '<text x="30" y="' + (30 + fs * 0.36) + '" text-anchor="middle" font-size="' + fs + '" font-weight="800" fill="#fff" font-family="Baloo 2,sans-serif">' + x + '</text>';
  const inner = ({
    langkah: t('1', 22), bilangan: t(ke === '5' ? '%' : ke === '4' ? '±' : ke === '3' ? '½' : dua ? '×÷' : '123', dua ? 18 : 16), warung: '<g transform="translate(14 12) scale(.55)">' + ITEM.kue + '</g>',
    aljabar: '<circle cx="22" cy="30" r="5" fill="#fff"/><path d="M30 25 l5 10 h-10z" fill="#fff"/><circle cx="40" cy="30" r="5" fill="#fff"/>',
    ukur: '<rect x="17" y="25" width="26" height="10" rx="2" fill="#fff"/><path d="M22 25 v4 M27 25 v6 M32 25 v4 M37 25 v6" stroke="' + col[1] + '" stroke-width="1.5"/>',
    geo: '<path d="M30 19 l11 20 h-22z" fill="#fff"/>',
    data: '<rect x="20" y="30" width="5" height="9" fill="#fff"/><rect x="28" y="23" width="5" height="16" fill="#fff"/><rect x="36" y="27" width="5" height="12" fill="#fff"/>',
    pulau: '<polygon points="' + starPts(30, 31, 11) + '" fill="#fff"/>',
    pulau2: '<polygon points="' + starPts(24, 31, 8) + '" fill="#fff"/><polygon points="' + starPts(37, 31, 8) + '" fill="#fff"/>',
    pesta: '<ellipse cx="25" cy="27" rx="6" ry="8" fill="#fff"/><ellipse cx="36" cy="25" rx="6" ry="8" fill="#ffe27a"/><path d="M25 35 q2 4 -1 8 M36 33 q-2 5 1 9" stroke="#fff" stroke-width="1.5" fill="none"/>',
    gerbang2: '<path d="M19 41 v-12 a11 11 0 0 1 22 0 v12" fill="none" stroke="#fff" stroke-width="4"/><path d="M26 41 v-9 a4 4 0 0 1 8 0 v9" fill="#fff"/>',
    gerbang3: '<path d="M17 41 v-16 h4 v-4 h4 v4 h10 v-4 h4 v4 h4 v16z" fill="#fff"/><path d="M26 41 v-8 a4 4 0 0 1 8 0 v8" fill="' + col[1] + '"/>',
    pulau3: '<polygon points="' + starPts(20, 32, 7) + '" fill="#fff"/><polygon points="' + starPts(30, 26, 7) + '" fill="#fff"/><polygon points="' + starPts(40, 32, 7) + '" fill="#fff"/>',
    gerbang4: '<path d="M15 41 l8 -16 l7 8 l7 -12 l8 20z" fill="#fff"/><path d="M26 41 v-6 a4 4 0 0 1 8 0 v6" fill="' + col[1] + '"/>',
    pulau4: '<polygon points="' + starPts(19, 33, 6.5) + '" fill="#fff"/><polygon points="' + starPts(26, 25, 6.5) + '" fill="#fff"/><polygon points="' + starPts(34, 25, 6.5) + '" fill="#fff"/><polygon points="' + starPts(41, 33, 6.5) + '" fill="#fff"/>',
    gerbang5: '<path d="M13 41 l11 -20 l6 8 l5 -6 l12 18z" fill="#fff"/><path d="M24 21 l3 5 h-6z" fill="' + col[1] + '"/>',
    pulau5: '<polygon points="' + starPts(17, 34, 6) + '" fill="#fff"/><polygon points="' + starPts(24, 25, 6) + '" fill="#fff"/><polygon points="' + starPts(30, 33, 6) + '" fill="#fff"/><polygon points="' + starPts(36, 25, 6) + '" fill="#fff"/><polygon points="' + starPts(43, 34, 6) + '" fill="#fff"/>',
    paket: '<path d="M17 40 L43 20" stroke="#fff" stroke-width="3"/><path d="M17 30 L43 38" stroke="#ffe27a" stroke-width="3"/><circle cx="33" cy="33" r="3.5" fill="#fff"/>',
    harta: '<rect x="18" y="28" width="24" height="13" rx="2" fill="#fff"/><path d="M18 28 q12 -12 24 0z" fill="#ffe27a"/><rect x="28" y="30" width="4" height="5" fill="' + col[1] + '"/>',
    taman: '<rect x="17" y="34" width="26" height="6" rx="2" fill="#fff"/><path d="M24 34 v-8 M30 34 v-11 M36 34 v-8" stroke="#fff" stroke-width="2"/><circle cx="24" cy="24" r="4" fill="#f48fb8"/><circle cx="30" cy="21" r="4" fill="#ffe27a"/><circle cx="36" cy="24" r="4" fill="#f48fb8"/>',
  } as Record<string, string>)[dasar] || '';
  const tanda2 = dua ? '<circle cx="47" cy="13" r="9" fill="#fff" stroke="' + col[1] + '" stroke-width="2"/><text x="47" y="17.5" text-anchor="middle" font-size="12" font-weight="800" fill="' + col[1] + '" font-family="Baloo 2,sans-serif">' + ke + '</text>' : '';
  return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 60 60" aria-hidden="true"><path d="M30 3l7 5 9 0 3 8 7 6-3 8 3 9-7 6-3 8-9 0-7 5-7-5-9 0-3-8-7-6 3-9-3-8 7-6 3-8 9 0z" fill="' + col[0] + '" stroke="' + col[1] + '" stroke-width="2"/><circle cx="30" cy="30" r="15" fill="' + col[1] + '"/>' + inner + tanda2 + '</svg>';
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
/** Peta dunia. `buka` berisi nomor pulau yang terbuka (mulai 1), `pinDi` nomor pulau tempat penanda posisi. */
export function peta(info?: { pin?: boolean; buka?: number[]; pinDi?: number }): string {
  const buka = info?.buka ?? [1], pinDi = info?.pinDi ?? buka[buka.length - 1];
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
    const open = buka.includes(i + 1);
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
      if (info && info.pin && pinDi === i + 1) s += '<g class="pin"><path d="M-4 -46 c0 -12 18 -12 18 0 c0 8 -9 16 -9 16 c0 0 -9 -8 -9 -16z" fill="#e04e2b" stroke="#fff" stroke-width="2"/><circle cx="5" cy="-46" r="4" fill="#fff"/></g>';
    } else {
      s += '<g transform="translate(26 -26)"><circle r="13" fill="#fff"/><g transform="translate(-9 -9) scale(.75)" stroke="var(--lock)" fill="none" stroke-width="2.6" stroke-linecap="round">' + ICON.lock + '</g></g>';
    }
    s += '<text class="lbl" x="0" y="40" text-anchor="middle">' + (i + 1) + '. ' + label + '</text><text class="lbl k" x="0" y="55" text-anchor="middle">' + esc(p.k) + '</text></g>';
  });
  return s + '</svg>';
}

// =====================================================================
// Gambar untuk zona Aljabar, Pengukuran, Geometri, Data dan Peluang
// =====================================================================
export const WARNA_HEX: Record<string, string> = { merah: '#e04e2b', biru: '#1ca3cc', kuning: '#ffc21a', hijau: '#35a457', ungu: '#8a5cd6', abu: '#9db7c0' };
const gelap = (c: string): string => ({ '#e04e2b': '#a83418', '#1ca3cc': '#0b6f8c', '#ffc21a': '#c98a00', '#35a457': '#1f7d3e', '#8a5cd6': '#5b3a99', '#9db7c0': '#6c8790' } as Record<string, string>)[c] || '#333';
const svgBuka = (w: number, h: number, label: string, x0 = 0, y0 = 0) => '<svg viewBox="' + x0 + ' ' + y0 + ' ' + w + ' ' + h + '" width="' + w + '" role="img" aria-label="' + esc(label) + '">';
const teks = (x: number, y: number, t: string | number, o: { size?: number; w?: number; fill?: string; anchor?: string } = {}) =>
  '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.anchor || 'middle') + '" font-size="' + (o.size || 14) + '" font-weight="' + (o.w || 700) + '" fill="' + (o.fill || 'var(--ink)') + '">' + esc(t) + '</text>';
const pts = (p: number[][]) => p.map((q) => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ');

// --- bentuk berwarna dan gerakan (pola) ---
function bentukDi(s: string, cx: number, cy: number, r: number, fill: string): string {
  const st = ' fill="' + fill + '" stroke="' + gelap(fill) + '" stroke-width="2.5" stroke-linejoin="round"';
  if (s === 'lingkaran') return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r * 0.92 + '"' + st + '/>';
  if (s === 'segitiga') return '<polygon points="' + pts([[cx, cy - r], [cx + r, cy + r * 0.8], [cx - r, cy + r * 0.8]]) + '"' + st + '/>';
  if (s === 'persegi') return '<rect x="' + (cx - r * 0.85) + '" y="' + (cy - r * 0.85) + '" width="' + r * 1.7 + '" height="' + r * 1.7 + '" rx="3"' + st + '/>';
  if (s === 'bintang') return '<polygon points="' + starPts(cx, cy + 1, r * 1.05) + '"' + st + '/>';
  return '';
}
const IKON_GERAK: Record<string, string> = {
  tepuk: '<path d="M29 54 q-14 -2 -16 -16 l-2 -20 q0 -4 4 -4 q3 0 3 4 v-6 q0 -4 4 -4 q3 0 3 4 v14 z" fill="#ffd2a6" stroke="#b5703a" stroke-width="2"/><path d="M31 54 q14 -2 16 -16 l2 -20 q0 -4 -4 -4 q-3 0 -3 4 v-6 q0 -4 -4 -4 q-3 0 -3 4 v14 z" fill="#ffc08a" stroke="#b5703a" stroke-width="2"/><path d="M30 4 v-0 M18 6 l3 4 M42 6 l-3 4 M30 2 v5" stroke="var(--coral)" stroke-width="3" stroke-linecap="round"/>',
  hentak: '<path d="M14 6 h14 v24 l16 6 q4 2 4 6 v6 h-34z" fill="#1ca3cc" stroke="#0b6f8c" stroke-width="2"/><path d="M12 50 h40 M10 56 l-4 2 M54 56 l4 2" stroke="var(--coral)" stroke-width="3" stroke-linecap="round"/>',
  jentik: '<path d="M18 52 q-6 -12 0 -22 l4 -18 q2 -4 5 -1 l1 16 l8 -4 q4 -1 4 3 l-2 10 q-2 14 -14 18z" fill="#ffd2a6" stroke="#b5703a" stroke-width="2"/><path d="M44 12 l3 -6 M50 18 l6 -2 M48 26 l6 1" stroke="var(--coral)" stroke-width="3" stroke-linecap="round"/>',
  lompat: '<circle cx="30" cy="10" r="6" fill="#ffd2a6" stroke="#b5703a" stroke-width="2"/><path d="M30 16 v18 M30 22 l-12 -8 M30 22 l12 -8 M30 34 l-10 10 M30 34 l10 10" stroke="#1ca3cc" stroke-width="5" stroke-linecap="round"/><path d="M14 56 h32" stroke="var(--coral)" stroke-width="3" stroke-linecap="round" stroke-dasharray="4 4"/>',
};
function tokDi(t: Tok, x: number, y: number, size: number): string {
  if (!t.c) return '<g transform="translate(' + (x - size / 2) + ' ' + (y - size / 2) + ') scale(' + size / 60 + ')">' + (IKON_GERAK[t.s] || '') + '</g>';
  return bentukDi(t.s, x, y, size * 0.42, WARNA_HEX[t.c] || '#999');
}
function tokSvg(t: Tok): string {
  return '<svg viewBox="0 0 60 60" width="56" height="56" role="img" aria-label="' + esc(t.c ? t.s + ' ' + t.c : t.s) + '">' + tokDi(t, 30, 30, 50) + '</svg>';
}
function pola(seq: (Tok | null)[], unit?: number, nomor?: boolean): string {
  const sp = 52, w = seq.length * sp + 8, h = nomor ? 84 : 66;
  let s = svgBuka(w, h, 'pola berisi ' + seq.length + ' benda');
  seq.forEach((t, i) => {
    const x = 4 + i * sp + sp / 2;
    if (t) s += tokDi(t, x, 32, 44);
    else s += '<rect x="' + (x - 22) + '" y="10" width="44" height="44" rx="10" fill="none" stroke="var(--sea)" stroke-width="3" stroke-dasharray="6 5"/>' + teks(x, 42, '?', { size: 28, w: 800, fill: 'var(--sea)' });
    if (unit && i % unit === unit - 1 && i < seq.length - 1) s += '<line x1="' + (x + sp / 2) + '" y1="4" x2="' + (x + sp / 2) + '" y2="60" stroke="var(--coral)" stroke-width="3" stroke-dasharray="4 4"/>';
    if (nomor) s += teks(x, 78, i + 1, { size: 13, fill: 'var(--muted)' });
  });
  return s + '</svg>';
}

// --- timbangan sama dengan ---
function titik(n: number | null, x: number, y: number, warna: string): { s: string; w: number } {
  if (n == null) return { s: '<rect x="' + x + '" y="' + (y - 30) + '" width="34" height="34" rx="8" fill="var(--card)" stroke="var(--sea)" stroke-width="3" stroke-dasharray="5 4"/>' + teks(x + 17, y - 6, '?', { size: 22, w: 800, fill: 'var(--sea)' }), w: 40 };
  const kol = Math.min(5, n), bar = Math.ceil(n / 5);
  let s = '';
  for (let i = 0; i < n; i++) s += '<circle cx="' + (x + 6 + (i % 5) * 11) + '" cy="' + (y - 6 - Math.floor(i / 5) * 11) + '" r="4.6" fill="' + warna + '"/>';
  void bar;
  return { s, w: kol * 11 + 6 };
}
function neraca(kiri: (number | null)[], kanan: (number | null)[], tanya?: boolean): string {
  const W = 340;
  const sisi = (arr: (number | null)[], cx: number) => {
    const warna = ['#1ca3cc', '#ff9a1a', '#35a457'];
    const parts = arr.map((n, i) => titik(n, 0, 0, warna[i % 3]));
    const total = parts.reduce((a, p) => a + p.w, 0) + (parts.length - 1) * 16;
    let x = cx - total / 2, s = '';
    parts.forEach((p, i) => {
      s += '<g transform="translate(' + x + ' 92)">' + p.s + '</g>';
      x += p.w;
      if (i < parts.length - 1) { s += teks(x + 8, 88, '+', { size: 18, w: 800 }); x += 16; }
    });
    const label = arr.map((n) => (n == null ? '?' : n)).join(' + ');
    return s + '<path d="M' + (cx - 72) + ' 98 h144 l-12 14 h-120z" fill="var(--sand)" stroke="var(--sand2)" stroke-width="2"/>' + teks(cx, 132, label, { size: 16, w: 800 });
  };
  let s = svgBuka(W, 140, 'timbangan: ' + kiri.map((n) => n ?? '?').join(' + ') + ' dan ' + kanan.map((n) => n ?? '?').join(' + '), 0, 0);
  s += '<line x1="40" y1="40" x2="' + (W - 40) + '" y2="40" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/><path d="M' + (W / 2 - 16) + ' 64 L' + W / 2 + ' 40 L' + (W / 2 + 16) + ' 64Z" fill="var(--ink)"/>';
  s += '<line x1="' + 90 + '" y1="40" x2="90" y2="98" stroke="var(--muted)" stroke-width="2"/><line x1="' + (W - 90) + '" y1="40" x2="' + (W - 90) + '" y2="98" stroke="var(--muted)" stroke-width="2"/>';
  s += '<circle cx="' + W / 2 + '" cy="24" r="15" fill="' + (tanya ? 'var(--sun)' : 'var(--sea)') + '"/>' + teks(W / 2, 31, tanya ? '?' : '=', { size: 20, w: 800, fill: tanya ? '#3b2600' : '#fff' });
  return s + sisi(kiri, 90) + sisi(kanan, W - 90) + '</svg>';
}

// --- kelompok sama banyak ---
function kelompok(g: number, n: number, bantu?: boolean): string {
  const per = 5, bw = g === 10 ? 64 : g === 5 ? 64 : 34, bh = g === 10 ? 34 : 22;
  const cols = Math.min(per, n), rows = Math.ceil(n / per);
  const W = cols * (bw + 10) + 6, H = rows * (bh + (bantu ? 30 : 14)) + 6;
  let s = svgBuka(W, H, n + ' kelompok, masing-masing ' + g);
  for (let k = 0; k < n; k++) {
    const x = 4 + (k % per) * (bw + 10), y = 4 + Math.floor(k / per) * (bh + (bantu ? 30 : 14));
    s += '<rect x="' + x + '" y="' + y + '" width="' + bw + '" height="' + bh + '" rx="8" fill="var(--card)" stroke="var(--sea)" stroke-width="2"/>';
    for (let i = 0; i < g; i++) s += '<circle cx="' + (x + 9 + (i % 5) * 11.5) + '" cy="' + (y + 11 + Math.floor(i / 5) * 12) + '" r="4.5" fill="#ff9a1a"/>';
    if (bantu) s += teks(x + bw / 2, y + bh + 18, k < n - 1 ? g * (k + 1) : '?', { size: 14, w: 800, fill: k < n - 1 ? 'var(--coral)' : 'var(--sea)' });
  }
  return s + '</svg>';
}

// --- pita dan menara ---
function pita(ps: Pita[], tegak?: boolean, grid?: boolean, bantu?: boolean): string {
  const U = tegak ? 16 : 22;
  const maxU = Math.max(...ps.map((p) => p.dari + p.p)) + 1;
  if (tegak) {
    const W = ps.length * 60 + 20, H = maxU * U + 30;
    let s = svgBuka(W, H, ps.length + ' menara');
    if (grid) for (let k = 0; k <= maxU; k++) s += '<line x1="6" y1="' + (H - 20 - k * U) + '" x2="' + (W - 6) + '" y2="' + (H - 20 - k * U) + '" stroke="var(--line)" stroke-width="1"/>';
    s += '<line x1="4" y1="' + (H - 20) + '" x2="' + (W - 4) + '" y2="' + (H - 20) + '" stroke="var(--ink)" stroke-width="3"/>';
    ps.forEach((p, i) => {
      const x = 20 + i * 60, top = H - 20 - (p.dari + p.p) * U;
      for (let k = 0; k < p.p; k++) s += '<rect x="' + x + '" y="' + (H - 20 - (p.dari + k + 1) * U) + '" width="36" height="' + U + '" fill="' + WARNA_HEX[p.c] + '" stroke="' + gelap(WARNA_HEX[p.c]) + '" stroke-width="1.5"/>';
      if (bantu) s += '<line x1="2" y1="' + top + '" x2="' + (W - 2) + '" y2="' + top + '" stroke="' + gelap(WARNA_HEX[p.c]) + '" stroke-width="2" stroke-dasharray="5 4"/>';
      s += teks(x + 18, H - 4, p.c, { size: 12, fill: 'var(--muted)' });
    });
    return s + '</svg>';
  }
  const lab = 56, W = lab + maxU * U + 10, H = ps.length * 40 + 12;
  let s = svgBuka(W, H, ps.length + ' pita');
  if (grid) for (let k = 0; k <= maxU; k++) s += '<line x1="' + (lab + k * U) + '" y1="4" x2="' + (lab + k * U) + '" y2="' + (H - 4) + '" stroke="var(--line)" stroke-width="1"/>';
  if (!ps.some((p) => p.dari)) s += '<line x1="' + lab + '" y1="2" x2="' + lab + '" y2="' + (H - 2) + '" stroke="var(--ink)" stroke-width="3"/>';
  ps.forEach((p, i) => {
    const y = 10 + i * 40, x = lab + p.dari * U, w = p.p * U, c = WARNA_HEX[p.c];
    s += teks(4, y + 19, p.c, { size: 13, anchor: 'start', fill: 'var(--muted)' });
    s += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="24" rx="5" fill="' + c + '" stroke="' + gelap(c) + '" stroke-width="2"/>';
    if (grid) for (let k = 1; k < p.p; k++) s += '<line x1="' + (x + k * U) + '" y1="' + y + '" x2="' + (x + k * U) + '" y2="' + (y + 24) + '" stroke="' + gelap(c) + '" stroke-width="1" opacity=".5"/>';
    if (bantu) s += '<line x1="' + (x + w) + '" y1="2" x2="' + (x + w) + '" y2="' + (H - 2) + '" stroke="' + gelap(c) + '" stroke-width="2" stroke-dasharray="5 4"/>';
  });
  return s + '</svg>';
}

// --- benda sehari-hari ---
export const BENDA: Record<string, string> = {
  apel: '<circle cx="30" cy="34" r="17" fill="#e0263b"/><path d="M30 18 q2 -8 8 -10" stroke="#7a4a1a" stroke-width="3" fill="none"/><path d="M32 14 q8 -6 14 0 q-8 4 -14 0z" fill="#35a457"/><ellipse cx="23" cy="28" rx="4" ry="6" fill="#fff" opacity=".35"/>',
  buku: '<rect x="12" y="14" width="36" height="34" rx="3" fill="#1ca3cc" stroke="#0b6f8c" stroke-width="2"/><rect x="16" y="14" width="4" height="34" fill="#0b6f8c"/><rect x="24" y="22" width="18" height="6" rx="2" fill="#fff"/>',
  bola: '<circle cx="30" cy="32" r="18" fill="#ff9a1a" stroke="#b85f00" stroke-width="2"/><path d="M12 32 h36 M30 14 q-10 18 0 36 M30 14 q10 18 0 36" stroke="#b85f00" stroke-width="2" fill="none"/>',
  pensil: ITEM.pensil,
  semangka: '<path d="M6 30 a24 24 0 0 0 48 0z" fill="#35a457"/><path d="M10 30 a20 20 0 0 0 40 0z" fill="#ff5c6c"/><circle cx="22" cy="38" r="1.8" fill="#222"/><circle cx="30" cy="42" r="1.8" fill="#222"/><circle cx="38" cy="38" r="1.8" fill="#222"/>',
  batu: '<path d="M10 42 q-2 -14 10 -20 q10 -8 22 -2 q12 6 8 22 z" fill="#8d9aa5" stroke="#5f6b75" stroke-width="2"/><path d="M22 30 q6 -4 12 0" stroke="#5f6b75" stroke-width="2" fill="none"/>',
  bulu: '<path d="M14 50 q8 -30 34 -40 q-4 26 -34 40z" fill="#f4f7fb" stroke="#9db7c0" stroke-width="2"/><path d="M14 50 l26 -30" stroke="#9db7c0" stroke-width="2"/>',
  gelas: '<path d="M18 12 h24 l-3 38 h-18z" fill="#dff4fb" stroke="#1ca3cc" stroke-width="2"/><path d="M20 28 h20 l-2 22 h-16z" fill="#86d8ee"/>',
  jeruk: '<circle cx="30" cy="33" r="17" fill="#ff9a1a"/><path d="M30 16 v-4" stroke="#7a4a1a" stroke-width="3"/><path d="M30 14 q8 -4 12 2 q-8 2 -12 -2z" fill="#35a457"/><circle cx="24" cy="28" r="2" fill="#fff" opacity=".4"/>',
  pisang: '<path d="M10 22 q8 26 40 22 q4 -2 2 -6 q-26 4 -34 -18 q-4 -2 -8 2z" fill="#ffd23f" stroke="#c98a00" stroke-width="2"/><path d="M10 22 l-2 -4" stroke="#7a4a1a" stroke-width="3"/>',
  anggur: [[24, 22], [36, 22], [18, 33], [30, 33], [42, 33], [24, 44], [36, 44], [30, 54]].map(([x, y]) => '<circle cx="' + x + '" cy="' + (y - 4) + '" r="7" fill="#8a5cd6" stroke="#5b3a99" stroke-width="1.5"/>').join('') + '<path d="M30 12 v-6" stroke="#35a457" stroke-width="3"/>',
};
const benda = (id: string, x: number, y: number, size: number) => '<g transform="translate(' + (x - size / 2) + ' ' + (y - size / 2) + ') scale(' + size / 60 + ')">' + (BENDA[id] || '') + '</g>';

function timbangan(ts: Timbang[], panah?: boolean): string {
  const one = 180, W = ts.length * one, H = 160;
  let s = svgBuka(W, H, ts.map((t) => 'timbangan ' + t.kiri + ' dan ' + t.kanan + ', sisi ' + t.turun + ' turun').join('; '));
  ts.forEach((t, i) => {
    const cx = i * one + one / 2, d = t.turun === 'kiri' ? 1 : -1, tilt = 16;
    const yl = 50 + d * tilt, yr = 50 - d * tilt;
    s += '<path d="M' + (cx - 16) + ' 150 L' + cx + ' 52 L' + (cx + 16) + ' 150Z" fill="var(--muted)"/>';
    s += '<line x1="' + (cx - 66) + '" y1="' + yl + '" x2="' + (cx + 66) + '" y2="' + yr + '" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/>';
    for (const [sx, sy, id] of [[cx - 62, yl, t.kiri], [cx + 62, yr, t.kanan]] as [number, number, string][]) {
      s += '<path d="M' + sx + ' ' + sy + ' L' + (sx - 24) + ' ' + (sy + 48) + ' M' + sx + ' ' + sy + ' L' + (sx + 24) + ' ' + (sy + 48) + '" stroke="var(--muted)" stroke-width="1.5"/>';
      s += benda(id, sx, sy + 28, 44);
      s += '<path d="M' + (sx - 28) + ' ' + (sy + 48) + ' h56 q-4 12 -28 12 q-24 0 -28 -12z" fill="var(--sand)" stroke="var(--sand2)" stroke-width="2"/>';
    }
    if (panah) {
      const sx = t.turun === 'kiri' ? cx - 62 : cx + 62, sy = t.turun === 'kiri' ? yl : yr;
      s += '<path d="M' + sx + ' ' + (sy + 64) + ' v16 m-8 -8 l8 8 l8 -8" stroke="var(--coral)" stroke-width="4" fill="none" stroke-linecap="round"/>';
    }
    if (ts.length > 1) s += teks(cx, 16, 'Timbangan ' + (i + 1), { size: 13, fill: 'var(--muted)' });
  });
  return s + '</svg>';
}

function gelasVis(isi: number[], bantu?: boolean): string {
  const W = isi.length * 90 + 10, H = 150;
  let s = svgBuka(W, H, isi.length + ' gelas berisi air');
  isi.forEach((v, i) => {
    const x = 20 + i * 90, top = 20, bot = 120, air = bot - ((bot - top) * v) / 10;
    s += '<rect x="' + (x + 2) + '" y="' + air + '" width="56" height="' + (bot - air) + '" fill="#86d8ee"/>';
    s += '<path d="M' + x + ' ' + top + ' v' + (bot - top) + ' h60 v-' + (bot - top) + '" fill="none" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/>';
    if (bantu) s += '<line x1="4" y1="' + air + '" x2="' + (W - 4) + '" y2="' + air + '" stroke="#0b6f8c" stroke-width="2" stroke-dasharray="5 4"/>';
    s += teks(x + 30, 142, 'Gelas ' + 'ABC'[i], { size: 14, w: 800 });
  });
  return s + '</svg>';
}

// --- mengukur dengan satuan tidak baku ---
function bendaPanjang(id: string, x: number, y: number, L: number): string {
  if (id === 'pensil') return '<rect x="' + x + '" y="' + (y - 9) + '" width="' + (L - 18) + '" height="18" fill="#ffc21a" stroke="#c98a00" stroke-width="1.5"/><rect x="' + x + '" y="' + (y - 9) + '" width="10" height="18" fill="#ff7aa2"/><path d="M' + (x + L - 18) + ' ' + (y - 9) + ' L' + (x + L) + ' ' + y + ' L' + (x + L - 18) + ' ' + (y + 9) + 'Z" fill="#f0c99a"/><path d="M' + (x + L - 5) + ' ' + (y - 2.5) + ' L' + (x + L) + ' ' + y + ' L' + (x + L - 5) + ' ' + (y + 2.5) + 'Z" fill="#333"/>';
  if (id === 'krayon') return '<rect x="' + x + '" y="' + (y - 9) + '" width="' + (L - 14) + '" height="18" rx="3" fill="#e04e2b" stroke="#a83418" stroke-width="1.5"/><rect x="' + (x + 8) + '" y="' + (y - 9) + '" width="' + Math.max(4, L - 40) + '" height="18" fill="#ffe1a0" opacity=".7"/><path d="M' + (x + L - 14) + ' ' + (y - 7) + ' L' + (x + L) + ' ' + y + ' L' + (x + L - 14) + ' ' + (y + 7) + 'Z" fill="#e04e2b"/>';
  if (id === 'sendok') return '<rect x="' + x + '" y="' + (y - 4) + '" width="' + (L - 26) + '" height="8" rx="4" fill="#9db7c0" stroke="#6c8790" stroke-width="1.5"/><ellipse cx="' + (x + L - 14) + '" cy="' + y + '" rx="14" ry="10" fill="#c5d8de" stroke="#6c8790" stroke-width="1.5"/>';
  return '<path d="M' + x + ' ' + (y - 9) + ' h' + L + ' l-6 9 l6 9 h-' + L + 'z" fill="#8a5cd6" stroke="#5b3a99" stroke-width="1.5"/>';
}
function unitUkur(sat: string, x: number, y: number, w: number): string {
  if (sat === 'klip') return '<path d="M' + (x + 3) + ' ' + (y + 4) + ' h' + (w - 8) + ' a4 4 0 0 1 0 8 h-' + (w - 12) + ' a2.5 2.5 0 0 1 0 -5 h' + (w - 14) + '" fill="none" stroke="#5f6b75" stroke-width="2"/>';
  return '<rect x="' + (x + 1) + '" y="' + (y + 1) + '" width="' + (w - 2) + '" height="' + Math.min(w - 2, 18) + '" rx="2" fill="#ff9a1a" stroke="#b85f00" stroke-width="1.5"/>';
}
function ukur(baris: BarisUkur[], satuan: string, tampil: string, nomor?: boolean): string {
  const U = 22;
  const W = Math.max(...baris.map((b) => b.p * (b.u || 1) * U)) + 20, H = baris.length * 62 + (nomor ? 12 : 4);
  let s = svgBuka(W, H, baris.map((b) => b.benda).join(' dan ') + ' diukur dengan ' + satuan);
  s += '<line x1="10" y1="2" x2="10" y2="' + (H - 2) + '" stroke="var(--line)" stroke-width="2" stroke-dasharray="4 4"/>';
  baris.forEach((b, i) => {
    const u = (b.u || 1) * U, L = b.p * u, y = 18 + i * 62, x = 10;
    s += bendaPanjang(b.benda, x, y, L);
    const yU = y + 16;
    if (tampil === 'semua') for (let k = 0; k < b.p; k++) { s += unitUkur(satuan, x + k * u, yU, u); if (nomor && k < 3) s += teks(x + k * u + u / 2, yU + 34, k + 1, { size: 12, w: 800, fill: 'var(--coral)' }); }
    else if (tampil === 'satu') s += unitUkur(satuan, x, yU, u);
    else for (let k = 0; k <= b.p; k++) s += '<line x1="' + (x + k * u) + '" y1="' + yU + '" x2="' + (x + k * u) + '" y2="' + (yU + 10) + '" stroke="var(--coral)" stroke-width="2"/>';
  });
  return s + '</svg>';
}

// --- waktu ---
function waktuVis(): string {
  const n = ['detik', 'menit', 'jam', 'hari', 'minggu', 'bulan', 'tahun'], bw = 52, W = n.length * bw + 10;
  let s = svgBuka(W, 64, 'urutan satuan waktu dari detik sampai tahun');
  n.forEach((t, i) => { s += '<rect x="' + (5 + i * bw) + '" y="4" width="' + (bw - 4) + '" height="30" rx="8" fill="var(--card)" stroke="var(--sea)" stroke-width="2"/>' + teks(5 + i * bw + (bw - 4) / 2, 24, t, { size: 11.5, w: 800 }); });
  return s + '<path d="M10 50 H' + (W - 14) + ' m-8 -6 l8 6 l-8 6" stroke="var(--coral)" stroke-width="3" fill="none" stroke-linecap="round"/>' + teks(W / 2, 46, 'makin lama', { size: 12, fill: 'var(--coral)' }) + '</svg>';
}
function hariVis(dari: number, ke: number): string {
  const n = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'], bw = 46, W = n.length * bw + 6;
  let s = svgBuka(W, 44, 'deretan hari dalam seminggu');
  n.forEach((t, i) => {
    const on = i === dari, q = i === ke;
    s += '<rect x="' + (3 + i * bw) + '" y="4" width="' + (bw - 4) + '" height="36" rx="8" fill="' + (on ? 'var(--coral)' : 'var(--card)') + '" stroke="' + (q ? 'var(--sea)' : 'var(--line)') + '" stroke-width="' + (q ? 3 : 2) + '"' + (q ? ' stroke-dasharray="5 4"' : '') + '/>';
    s += teks(3 + i * bw + (bw - 4) / 2, 28, q ? '?' : t, { size: q ? 20 : 14, w: 800, fill: on ? '#fff' : q ? 'var(--sea)' : 'var(--ink)' });
  });
  return s + '</svg>';
}
function jam(h: number, m: number, bantu?: boolean): string {
  const R = 70, c = 90, W = 180;
  let s = svgBuka(W, W, 'jam analog');
  s += '<circle cx="' + c + '" cy="' + c + '" r="' + R + '" fill="var(--card)" stroke="var(--ink)" stroke-width="4"/>';
  for (let i = 1; i <= 12; i++) {
    const a = (i * Math.PI) / 6 - Math.PI / 2;
    s += teks(c + (R - 16) * Math.cos(a), c + (R - 16) * Math.sin(a) + 6, i, { size: 16, w: 800 });
    s += '<line x1="' + (c + (R - 4) * Math.cos(a)) + '" y1="' + (c + (R - 4) * Math.sin(a)) + '" x2="' + (c + R * Math.cos(a)) + '" y2="' + (c + R * Math.sin(a)) + '" stroke="var(--ink)" stroke-width="2"/>';
    if (bantu) s += teks(c + (R + 12) * Math.cos(a), c + (R + 12) * Math.sin(a) + 4, String((i % 12) * 5).padStart(2, '0'), { size: 11, w: 800, fill: 'var(--coral)' });
  }
  const aj = (((h % 12) + m / 60) * Math.PI) / 6 - Math.PI / 2, am = (m * Math.PI) / 30 - Math.PI / 2;
  s += '<line x1="' + c + '" y1="' + c + '" x2="' + (c + 36 * Math.cos(aj)) + '" y2="' + (c + 36 * Math.sin(aj)) + '" stroke="var(--ink)" stroke-width="7" stroke-linecap="round"/>';
  s += '<line x1="' + c + '" y1="' + c + '" x2="' + (c + 56 * Math.cos(am)) + '" y2="' + (c + 56 * Math.sin(am)) + '" stroke="var(--coral)" stroke-width="4" stroke-linecap="round"/>';
  return s + '<circle cx="' + c + '" cy="' + c + '" r="5" fill="var(--ink)"/></svg>';
}

// --- uang (gambar sederhana, bukan tiruan desain uang asli) ---
const WARNA_UANG: Record<number, string> = { 1000: '#c5ccd3', 2000: '#8d9aa5', 5000: '#b07a3b', 10000: '#7a4fa0' };
function satuUang(v: number, x: number, y: number): string {
  const lbl = rupiahG(v);
  if (v === 1000) return '<circle cx="' + (x + 22) + '" cy="' + (y + 20) + '" r="20" fill="' + WARNA_UANG[v] + '" stroke="#6c8790" stroke-width="2"/>' + teks(x + 22, y + 24, lbl, { size: 9.5, w: 800, fill: '#223' });
  return '<rect x="' + x + '" y="' + y + '" width="72" height="40" rx="4" fill="' + WARNA_UANG[v] + '" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/><rect x="' + (x + 4) + '" y="' + (y + 4) + '" width="64" height="32" rx="3" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1"/>' + teks(x + 36, y + 25, lbl, { size: 12, w: 800, fill: '#fff' });
}
const rupiahG = (n: number) => 'Rp' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
function uang(kiri: number[], kanan?: number[]): string {
  const lebar = (v: number) => (v === 1000 ? 46 : 78);
  if (!kanan) {
    let x = 6, s = '';
    kiri.forEach((v) => { s += satuUang(v, x, 6); x += lebar(v); });
    return svgBuka(x + 4, 52, 'uang: ' + kiri.map(rupiahG).join(', ')) + s + '</svg>';
  }
  const grup = (arr: number[], x0: number) => { let s = ''; arr.forEach((v, i) => { s += satuUang(v, x0 + (i % 2) * 78, 26 + Math.floor(i / 2) * 46); }); return s; };
  const H = 26 + Math.ceil(Math.max(kiri.length, kanan.length) / 2) * 46 + 4;
  return svgBuka(330, H, 'uang kiri ' + kiri.map(rupiahG).join(', ') + '; uang kanan ' + kanan.map(rupiahG).join(', ')) +
    teks(80, 17, 'Uang kiri', { size: 14, w: 800 }) + teks(250, 17, 'Uang kanan', { size: 14, w: 800 }) +
    '<line x1="165" y1="4" x2="165" y2="' + (H - 2) + '" stroke="var(--line)" stroke-width="3" stroke-dasharray="5 5"/>' + grup(kiri, 4) + grup(kanan, 172) + '</svg>';
}

// --- bangun datar dan ruang ---
export function titikBangun(s: string): number[][] {
  const reg = (n: number, r: number) => Array.from({ length: n }, (_, k) => [r * Math.cos(-Math.PI / 2 + (2 * Math.PI * k) / n), r * Math.sin(-Math.PI / 2 + (2 * Math.PI * k) / n)]);
  if (s === 'segitiga') return [[0, -1], [0.95, 0.75], [-0.95, 0.75]];
  if (s === 'persegi') return [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]];
  if (s === 'persegiPanjang') return [[-1, -0.55], [1, -0.55], [1, 0.55], [-1, 0.55]];
  if (s === 'segiLima') return reg(5, 0.95);
  if (s === 'segiEnam') return reg(6, 0.95);
  return [];
}
function bangun(s: string, rot: number, c: string, tandai?: boolean): string {
  const R = 54, cx = 70, cy = 70, fill = WARNA_HEX[c] || '#9db7c0';
  let o = svgBuka(140, 140, s);
  if (s === 'lingkaran') return o + '<circle cx="70" cy="70" r="' + R * 0.92 + '" fill="' + fill + '" stroke="' + gelap(fill) + '" stroke-width="3"/></svg>';
  const a = (rot * Math.PI) / 180;
  const p = titikBangun(s).map(([x, y]) => [cx + R * (x * Math.cos(a) - y * Math.sin(a)), cy + R * (x * Math.sin(a) + y * Math.cos(a))]);
  o += '<polygon points="' + pts(p) + '" fill="' + fill + '" stroke="' + gelap(fill) + '" stroke-width="3" stroke-linejoin="round"/>';
  if (tandai) o += '<line x1="' + p[0][0] + '" y1="' + p[0][1] + '" x2="' + p[1][0] + '" y2="' + p[1][1] + '" stroke="var(--coral)" stroke-width="7" stroke-linecap="round"/><circle cx="' + p[0][0] + '" cy="' + p[0][1] + '" r="6" fill="var(--coral)"/>';
  return o + '</svg>';
}
function ruang(s: string, c: string): string {
  const f = WARNA_HEX[c] || '#9db7c0', g = gelap(f);
  let o = svgBuka(140, 140, 'bangun ruang ' + s);
  const sisi = (d: string, fill: string, op = 1) => '<path d="' + d + '" fill="' + fill + '" opacity="' + op + '" stroke="' + g + '" stroke-width="2.5" stroke-linejoin="round"/>';
  if (s === 'kubus') o += sisi('M30 50 h60 v60 h-60z', f) + sisi('M30 50 l20 -20 h60 l-20 20z', f, 0.75) + sisi('M90 50 l20 -20 v60 l-20 20z', g, 0.85);
  else if (s === 'balok') o += sisi('M14 62 h86 v46 h-86z', f) + sisi('M14 62 l20 -20 h86 l-20 20z', f, 0.75) + sisi('M100 62 l20 -20 v46 l-20 20z', g, 0.85);
  else if (s === 'bola') o += '<circle cx="70" cy="72" r="50" fill="' + f + '" stroke="' + g + '" stroke-width="2.5"/><ellipse cx="70" cy="72" rx="50" ry="14" fill="none" stroke="' + g + '" stroke-width="2" stroke-dasharray="5 4"/><ellipse cx="52" cy="50" rx="12" ry="8" fill="#fff" opacity=".45"/>';
  else if (s === 'kerucut') o += sisi('M70 14 L118 108 A48 13 0 0 1 22 108 Z', f) + '<ellipse cx="70" cy="108" rx="48" ry="13" fill="' + g + '" opacity=".5" stroke="' + g + '" stroke-width="2.5"/>';
  else if (s === 'tabung') o += sisi('M28 34 v76 a42 12 0 0 0 84 0 v-76', f) + '<ellipse cx="70" cy="34" rx="42" ry="12" fill="' + f + '" stroke="' + g + '" stroke-width="2.5" opacity=".8"/>';
  return o + '</svg>';
}
function benda3(id: string): string {
  let o = svgBuka(140, 140, id);
  if (id === 'dadu') {
    o += '<path d="M30 50 h60 v60 h-60z" fill="#fff" stroke="#555" stroke-width="2.5"/><path d="M30 50 l20 -20 h60 l-20 20z" fill="#eee" stroke="#555" stroke-width="2.5"/><path d="M90 50 l20 -20 v60 l-20 20z" fill="#ddd" stroke="#555" stroke-width="2.5"/>';
    for (const [x, y] of [[44, 64], [60, 80], [76, 96]]) o += '<circle cx="' + x + '" cy="' + y + '" r="5" fill="#e0263b"/>';
    o += '<circle cx="70" cy="40" r="4" fill="#222"/><circle cx="100" cy="70" r="4" fill="#222"/><circle cx="100" cy="88" r="4" fill="#222"/>';
  } else if (id === 'kotakSusu') {
    o += '<path d="M40 40 h44 v84 h-44z" fill="#fff" stroke="#1ca3cc" stroke-width="2.5"/><path d="M84 40 l16 -12 v84 l-16 12z" fill="#dff4fb" stroke="#1ca3cc" stroke-width="2.5"/><path d="M40 40 l16 -12 h44 l-16 12z" fill="#eaf8fc" stroke="#1ca3cc" stroke-width="2.5"/><rect x="46" y="70" width="32" height="24" rx="4" fill="#1ca3cc"/>' + teks(62, 87, 'SUSU', { size: 10, w: 800, fill: '#fff' });
  } else if (id === 'bolaSepak') {
    o += '<circle cx="70" cy="72" r="50" fill="#fff" stroke="#333" stroke-width="2.5"/><polygon points="' + pts([[70, 54], [87, 66], [80, 86], [60, 86], [53, 66]]) + '" fill="#333"/><path d="M70 54 v-30 M87 66 l28 -10 M80 86 l16 24 M60 86 l-16 24 M53 66 l-28 -10" stroke="#333" stroke-width="2"/>';
  } else if (id === 'topiUltah') {
    o += '<path d="M70 18 L112 116 A42 11 0 0 1 28 116 Z" fill="#ff7aa2" stroke="#c4416a" stroke-width="2.5"/><path d="M52 62 l38 18 M42 88 l54 22 M62 40 l20 10" stroke="#ffc21a" stroke-width="6"/><circle cx="70" cy="16" r="9" fill="#ffc21a"/>';
  } else {
    o += '<path d="M34 30 v84 a36 10 0 0 0 72 0 v-84" fill="#c5ccd3" stroke="#5f6b75" stroke-width="2.5"/><rect x="34" y="52" width="72" height="40" fill="#e04e2b"/><ellipse cx="70" cy="30" rx="36" ry="10" fill="#e3e8ec" stroke="#5f6b75" stroke-width="2.5"/>' + teks(70, 77, 'SARDEN', { size: 11, w: 800, fill: '#fff' });
  }
  return o + '</svg>';
}
function datarRuang(datar: string, r: string): string {
  const a = bangun(datar, 0, 'abu').replace(/<svg[^>]*>/, '').replace('</svg>', ''), b = ruang(r, 'abu').replace(/<svg[^>]*>/, '').replace('</svg>', '');
  return svgBuka(300, 166, 'contoh bangun datar dan bangun ruang') + '<g>' + a + '</g><g transform="translate(160 0)">' + b + '</g>' + teks(70, 160, 'bangun datar', { size: 14, w: 800 }) + teks(230, 160, 'bangun ruang', { size: 14, w: 800 }) + '</svg>';
}

// --- menyusun dan mengurai ---
const WARNA_POTONG = ['#ffc21a', '#1ca3cc', '#35a457', '#ff9a1a', '#8a5cd6', '#e04e2b'];
function potong(f: string, tandai?: string): string {
  const F = FIGUR[f], S = 40;
  let o = svgBuka(180, 180, 'bangun ' + F.luar + ' yang dipotong-potong', -10, -10);
  F.potong.forEach((p, i) => {
    const fill = tandai === 'semua' ? WARNA_POTONG[i % 6] : tandai === 'satu' && i === 0 ? 'var(--coral)' : 'var(--sand)';
    o += '<polygon points="' + pts(p.map(([x, y]) => [x * S, y * S])) + '" fill="' + fill + '" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/>';
  });
  return o + '</svg>';
}
function gabung(g: string, satukan?: boolean): string {
  const G = GABUNG[g], S = g === 'empat_persegi' ? 50 : g.startsWith('dua_segitiga_pp') || g === 'dua_persegi_pp' ? 34 : 46;
  const pusat = (p: number[][]) => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
  const all = G.bagian.flat(), cx = all.reduce((s, q) => s + q[0], 0) / all.length, cy = all.reduce((s, q) => s + q[1], 0) / all.length;
  let o = svgBuka(240, 190, 'potongan ' + G.nama + (satukan ? ' setelah digabung' : ' yang akan digabung'), -60, -50);
  G.bagian.forEach((p, i) => {
    const [px, py] = pusat(p);
    const k = satukan ? 0 : 0.9;
    const dx = (px - cx) * k * S, dy = (py - cy) * k * S;
    o += '<g transform="translate(' + dx.toFixed(1) + ' ' + dy.toFixed(1) + ')"><polygon points="' + pts(p.map(([x, y]) => [x * S, y * S])) + '" fill="' + (satukan ? '#ffc21a' : WARNA_POTONG[i % 6]) + '" stroke="' + (satukan ? '#ffc21a' : 'var(--ink)') + '" stroke-width="3" stroke-linejoin="round"/></g>';
    if (!satukan) {
      const ax = px * S + dx, ay = py * S + dy, bx = px * S + dx * 0.35, by = py * S + dy * 0.35;
      if (Math.hypot(dx, dy) > 4) o += '<path d="M' + (ax + (bx - ax) * 0.4).toFixed(1) + ' ' + (ay + (by - ay) * 0.4).toFixed(1) + ' L' + bx.toFixed(1) + ' ' + by.toFixed(1) + '" stroke="var(--coral)" stroke-width="3" marker-end="url(#ujung)"/>';
    }
  });
  if (satukan) G.bagian.forEach((p) => { o += '<polygon points="' + pts(p.map(([x, y]) => [x * S, y * S])) + '" fill="none" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="4 4"/>'; });
  return o.replace('">', '"><defs><marker id="ujung" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="var(--coral)"/></marker></defs>') + '</svg>';
}

// --- posisi benda di rak ---
function rak(atas: string[], bawah?: string[], arah?: boolean): string {
  const n = atas.length, cw = 62, W = n * cw + 20, baris = bawah ? 2 : 1, H = baris * 70 + 16 + (arah ? 26 : 0);
  let o = svgBuka(W, H, 'rak berisi ' + atas.join(', ') + (bawah ? '; baris bawah ' + bawah.join(', ') : ''));
  o += '<rect x="4" y="4" width="' + (W - 8) + '" height="' + (baris * 70 + 8) + '" rx="6" fill="none" stroke="#9a5a20" stroke-width="6"/>';
  for (let r = 0; r < baris; r++) {
    const y = 8 + r * 70;
    if (r) o += '<line x1="4" y1="' + y + '" x2="' + (W - 4) + '" y2="' + y + '" stroke="#9a5a20" stroke-width="5"/>';
    (r ? bawah! : atas).forEach((id, i) => { o += benda(id, 10 + i * cw + cw / 2, y + 36, 50); });
  }
  if (bawah) for (let i = 1; i < n; i++) o += '<line x1="' + (10 + i * cw) + '" y1="8" x2="' + (10 + i * cw) + '" y2="' + (baris * 70 + 8) + '" stroke="#c7782f" stroke-width="2" stroke-dasharray="4 4"/>';
  if (arah) o += teks(12, H - 6, '← KIRI', { size: 13, w: 800, anchor: 'start', fill: 'var(--coral)' }) + teks(W - 12, H - 6, 'KANAN →', { size: 13, w: 800, anchor: 'end', fill: 'var(--coral)' });
  return o + '</svg>';
}

// --- simetri ---
function simetri(f: string, garis?: string, lipat?: boolean): string {
  const F = SIMETRI[f], S = 28, p = F.titik.map(([x, y]) => [x * S, y * S]);
  const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
  const mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2;
  let o = svgBuka(4 * S + 32, 5 * S + 32, F.nama, -16, -16);
  for (let i = 0; i <= 4; i++) o += '<line x1="' + i * S + '" y1="0" x2="' + i * S + '" y2="' + 5 * S + '" stroke="var(--line)" stroke-width="1"/>';
  for (let j = 0; j <= 5; j++) o += '<line x1="0" y1="' + j * S + '" x2="' + 4 * S + '" y2="' + j * S + '" stroke="var(--line)" stroke-width="1"/>';
  o += '<polygon points="' + pts(p) + '" fill="#86d8ee" stroke="#0b6f8c" stroke-width="3" stroke-linejoin="round"/>';
  if (garis && lipat) {
    const r = p.map(([x, y]) => (garis === 'v' ? [2 * mx - x, y] : [x, 2 * my - y]));
    o += '<polygon points="' + pts(r) + '" fill="none" stroke="var(--coral)" stroke-width="2.5" stroke-dasharray="3 3"/>';
  }
  if (garis) o += garis === 'v' ? '<line x1="' + mx + '" y1="-12" x2="' + mx + '" y2="' + (5 * S + 12) + '" stroke="var(--ink)" stroke-width="3" stroke-dasharray="7 5"/>' : '<line x1="-12" y1="' + my + '" x2="' + (4 * S + 12) + '" y2="' + my + '" stroke="var(--ink)" stroke-width="3" stroke-dasharray="7 5"/>';
  return o + '</svg>';
}

// --- data ---
function sebar(items: Tok[], kelompok?: 'c' | 's'): string {
  if (kelompok) {
    const kunci = Array.from(new Set(items.map((t) => t[kelompok])));
    const kol = kunci.map((k) => items.filter((t) => t[kelompok] === k));
    const tinggi = Math.max(...kol.map((c) => c.length));
    const W = kunci.length * 64 + 8, H = tinggi * 40 + 34;
    let o = svgBuka(W, H, 'benda dikelompokkan menurut ' + (kelompok === 'c' ? 'warna' : 'bentuk'));
    kol.forEach((c, i) => {
      c.forEach((t, j) => { o += tokDi(t, 36 + i * 64, H - 44 - j * 40, 34); });
      o += teks(36 + i * 64, H - 8, kunci[i], { size: 12.5, w: 800, fill: 'var(--muted)' });
    });
    return o + '</svg>';
  }
  const cols = 4, cw = 70, rh = 56, W = cols * cw + 10, H = Math.ceil(items.length / cols) * rh + 10;
  let o = svgBuka(W, H, items.length + ' benda bercampur');
  items.forEach((t, i) => {
    const jx = ((i * 37) % 17) - 8, jy = ((i * 53) % 13) - 6;
    o += tokDi(t, 5 + (i % cols) * cw + cw / 2 + jx, 5 + Math.floor(i / cols) * rh + rh / 2 + jy, 40);
  });
  return o + '</svg>';
}
function turusDi(n: number, x: number, y: number, bantu?: boolean): string {
  let s = '';
  for (let g = 0; g * 5 < n; g++) {
    const k = Math.min(5, n - g * 5), ox = x + g * 44;
    for (let i = 0; i < Math.min(k, 4); i++) s += '<line x1="' + (ox + i * 8) + '" y1="' + y + '" x2="' + (ox + i * 8) + '" y2="' + (y + 24) + '" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/>';
    if (k === 5) {
      s += '<line x1="' + (ox - 4) + '" y1="' + (y + 21) + '" x2="' + (ox + 28) + '" y2="' + (y + 4) + '" stroke="var(--coral)" stroke-width="3" stroke-linecap="round"/>';
      if (bantu) s += teks(ox + 12, y - 4, '5', { size: 12, w: 800, fill: 'var(--coral)' });
    }
  }
  return s;
}
function turusTabel(baris: { label: string; n: number }[], bantu?: boolean): string {
  const W = 110 + 3 * 44 + 10, rh = 44, H = baris.length * rh + 30;
  let o = svgBuka(W, H, 'tabel turus buah kesukaan');
  o += teks(10, 18, 'Buah', { size: 13, w: 800, anchor: 'start', fill: 'var(--muted)' }) + teks(116, 18, 'Turus', { size: 13, w: 800, anchor: 'start', fill: 'var(--muted)' });
  baris.forEach((b, i) => {
    const y = 26 + i * rh;
    o += '<line x1="4" y1="' + y + '" x2="' + (W - 4) + '" y2="' + y + '" stroke="var(--line)" stroke-width="1.5"/>';
    o += benda(b.label, 22, y + rh / 2, 30) + teks(42, y + rh / 2 + 5, b.label, { size: 14, w: 800, anchor: 'start' });
    o += turusDi(b.n, 120, y + 10, bantu);
  });
  return o + '<line x1="106" y1="26" x2="106" y2="' + (H - 2) + '" stroke="var(--line)" stroke-width="1.5"/></svg>';
}
function turus1(n: number): string {
  const W = Math.ceil(n / 5) * 44 + 8;
  return svgBuka(W, 32, n + ' turus', -6, -4) + turusDi(n, 0, 2) + '</svg>';
}
function pikto(baris: { id: string; n: number }[], bantu?: boolean): string {
  const iw = 30, W = 92 + 9 * iw + 6, rh = 44, H = baris.length * rh + 30;
  let o = svgBuka(W, H, 'piktogram buah kesukaan');
  baris.forEach((b, i) => {
    const y = 4 + i * rh;
    o += teks(6, y + 26, b.id, { size: 14, w: 800, anchor: 'start' }) + '<line x1="86" y1="' + y + '" x2="86" y2="' + (y + rh) + '" stroke="var(--line)" stroke-width="1.5"/>';
    for (let k = 0; k < b.n; k++) {
      o += benda(b.id, 92 + k * iw + iw / 2, y + 20, 28);
      if (bantu && k < 3) o += teks(92 + k * iw + iw / 2, y + 42, k + 1, { size: 10, w: 800, fill: 'var(--coral)' });
    }
  });
  return o + benda(baris[0].id, 18, H - 12, 18) + teks(30, H - 7, '= 1 anak', { size: 12, anchor: 'start', fill: 'var(--muted)' }) + '</svg>';
}
function koinDi(h: string, x: number, y: number): string {
  const isi = h === 'G' ? '<polygon points="' + starPts(x, y + 1, 9) + '" fill="#fff6c9"/>' : teks(x, y + 5, '100', { size: 10, w: 800, fill: '#7a4a00' });
  return '<circle cx="' + x + '" cy="' + y + '" r="16" fill="#ffc21a" stroke="#c98a00" stroke-width="2.5"/>' + isi;
}
function koinVis(hasil: string[], bantu?: boolean): string {
  if (hasil.length === 2 && bantu === undefined) {
    return svgBuka(200, 70, 'koin dengan sisi gambar dan sisi angka') + koinDi('G', 50, 28) + koinDi('A', 150, 28) + teks(50, 64, 'sisi gambar', { size: 12, w: 800 }) + teks(150, 64, 'sisi angka', { size: 12, w: 800 }) + '</svg>';
  }
  if (bantu) {
    const g = hasil.filter((x) => x === 'G').length, a = hasil.length - g, W = 70 + Math.max(g, a) * 38;
    let o = svgBuka(W, 100, 'hasil lemparan dikelompokkan: gambar di atas, angka di bawah') + teks(6, 32, 'gambar', { size: 12, w: 800, anchor: 'start' }) + teks(6, 78, 'angka', { size: 12, w: 800, anchor: 'start' });
    for (let i = 0; i < g; i++) o += koinDi('G', 76 + i * 38, 26);
    for (let i = 0; i < a; i++) o += koinDi('A', 76 + i * 38, 72);
    return o + '</svg>';
  }
  const W = Math.min(hasil.length, 6) * 40 + 8, H = Math.ceil(hasil.length / 6) * 44 + 6;
  let o = svgBuka(W, H, 'hasil ' + hasil.length + ' lemparan koin');
  hasil.forEach((h, i) => { o += koinDi(h, 24 + (i % 6) * 40, 22 + Math.floor(i / 6) * 44); });
  return o + '</svg>';
}
function putar(warna: string[]): string {
  const c = 70, R = 56;
  return svgBuka(140, 140, 'putaran dua warna: ' + warna.join(' dan ')) +
    '<path d="M' + c + ' ' + c + ' L' + c + ' ' + (c - R) + ' A' + R + ' ' + R + ' 0 0 1 ' + c + ' ' + (c + R) + 'Z" fill="' + WARNA_HEX[warna[0]] + '"/>' +
    '<path d="M' + c + ' ' + c + ' L' + c + ' ' + (c + R) + ' A' + R + ' ' + R + ' 0 0 1 ' + c + ' ' + (c - R) + 'Z" fill="' + WARNA_HEX[warna[1]] + '"/>' +
    '<circle cx="' + c + '" cy="' + c + '" r="' + R + '" fill="none" stroke="var(--ink)" stroke-width="3"/><path d="M' + c + ' ' + c + ' L' + (c + 30) + ' ' + (c - 30) + '" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/><circle cx="' + c + '" cy="' + c + '" r="6" fill="var(--ink)"/></svg>';
}

export function visualZona(v: VisualZona): string {
  switch (v.type) {
    case 'pola': return pola(v.seq, v.unit, v.nomor);
    case 'tok': return tokSvg(v.t);
    case 'neraca': return neraca(v.kiri, v.kanan, v.tanya);
    case 'kelompok': return kelompok(v.g, v.n, v.bantu);
    case 'pita': return pita(v.pita, v.tegak, v.grid, v.bantu);
    case 'timbangan': return timbangan(v.t, v.panah);
    case 'gelas': return gelasVis(v.isi, v.bantu);
    case 'ukur': return ukur(v.baris, v.satuan, v.tampil, v.nomor);
    case 'waktu': return waktuVis();
    case 'hari': return hariVis(v.dari, v.ke);
    case 'jam': return jam(v.h, v.m, v.bantu);
    case 'uang': return uang(v.kiri, v.kanan);
    case 'bangun': return bangun(v.s, v.rot, v.c, v.tandai);
    case 'ruang': return ruang(v.s, v.c);
    case 'benda3': return benda3(v.id);
    case 'datarRuang': return datarRuang(v.datar, v.ruang);
    case 'potong': return potong(v.f, v.tandai);
    case 'gabung': return gabung(v.g, v.satukan);
    case 'rak': return rak(v.atas, v.bawah, v.arah);
    case 'simetri': return simetri(v.f, v.garis, v.lipat);
    case 'sebar': return sebar(v.items, v.kelompok);
    case 'turus': return turusTabel(v.baris, v.bantu);
    case 'turus1': return turus1(v.n);
    case 'pikto': return pikto(v.baris, v.bantu);
    case 'koin': return koinVis(v.hasil, v.bantu);
    case 'putar': return putar(v.warna);
  }
  return '';
}
