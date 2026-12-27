/* Gambar untuk level lanjutan Pulau Hitung (pulau1b.ts). SVG teks, tanpa DOM. */
import type { VisualP1b } from './pulau1b.ts';

type Benda = (id: string, x: number, y: number, size: number) => string;
const buka = (w: number, h: number, label: string) => '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" role="img" aria-label="' + label + '">';
const teks = (x: number, y: number, t: string | number, size = 14, fill = 'var(--ink)', w = 700) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + size + '" font-weight="' + w + '" fill="' + fill + '">' + t + '</text>';
const f1 = (x: number) => x.toFixed(1);
const ISI = '#ff9a1a', GARIS = 'var(--ink)';
/** Titik pada lingkaran, sudut dihitung dari atas searah jarum jam. */
const P = (cx: number, cy: number, r: number, der: number): [number, number] => [cx + r * Math.sin((der * Math.PI) / 180), cy - r * Math.cos((der * Math.PI) / 180)];

function bagi(b: string, n: number, arsir: number, rata: boolean): string {
  const nama = (b === 'kotak' ? 'persegi panjang' : 'lingkaran') + ' dibagi ' + n + (rata ? ' sama besar' : ' tidak sama besar') + (arsir ? ', ' + arsir + ' bagian diwarnai' : '');
  let s = buka(150, 130, nama);
  if (b === 'kotak') {
    const X = 10, Y = 20, W = 130, H = 90;
    // Batas potongan mendatar. Empat bagian yang rata disusun dua baris supaya tidak selalu berupa batang.
    if (rata && n === 4) for (let i = 0; i < 4; i++) s += '<rect x="' + (X + (i % 2) * (W / 2)) + '" y="' + (Y + Math.floor(i / 2) * (H / 2)) + '" width="' + W / 2 + '" height="' + H / 2 + '" fill="' + (i < arsir ? ISI : 'var(--card)') + '" stroke="' + GARIS + '" stroke-width="2.5"/>';
    else {
      const batas = rata ? Array.from({ length: n + 1 }, (_, i) => i / n) : n === 2 ? [0, 0.28, 1] : [0, 0.12, 0.4, 0.62, 1];
      for (let i = 0; i < n; i++) s += '<rect x="' + f1(X + batas[i] * W) + '" y="' + Y + '" width="' + f1((batas[i + 1] - batas[i]) * W) + '" height="' + H + '" fill="' + (i < arsir ? ISI : 'var(--card)') + '" stroke="' + GARIS + '" stroke-width="2.5"/>';
    }
    return s + '</svg>';
  }
  const cx = 75, cy = 65, R = 56;
  if (!rata) {
    // Potongan lurus sejajar: jarak garisnya tidak membagi luas sama besar.
    const xs = n === 2 ? [-24] : [-34, -4, 16], c = (x: number) => Math.sqrt(R * R - x * x);
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="var(--card)"/>';
    if (arsir) s += '<path d="M' + f1(cx + xs[0]) + ' ' + f1(cy - c(xs[0])) + ' A' + R + ' ' + R + ' 0 0 0 ' + f1(cx + xs[0]) + ' ' + f1(cy + c(xs[0])) + 'Z" fill="' + ISI + '"/>';
    for (const x of xs) s += '<path d="M' + f1(cx + x) + ' ' + f1(cy - c(x)) + ' V' + f1(cy + c(x)) + '" stroke="' + GARIS + '" stroke-width="2.5"/>';
  } else for (let i = 0; i < n; i++) {
    const a = P(cx, cy, R, (360 / n) * i), z = P(cx, cy, R, (360 / n) * (i + 1));
    s += '<path d="M' + cx + ' ' + cy + ' L' + f1(a[0]) + ' ' + f1(a[1]) + ' A' + R + ' ' + R + ' 0 0 1 ' + f1(z[0]) + ' ' + f1(z[1]) + 'Z" fill="' + (i < arsir ? ISI : 'var(--card)') + '" stroke="' + GARIS + '" stroke-width="2.5"/>';
  }
  return s + '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="none" stroke="' + GARIS + '" stroke-width="2.5"/></svg>';
}
const titik = (x: number, y: number, r = 8, c = ISI) => '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + r + '" fill="' + c + '"/>';
function bagiKumpulan(n: number, d: number, pisah?: boolean): string {
  if (!pisah) {
    const kol = Math.min(10, n), W = kol * 26 + 10, H = Math.ceil(n / 10) * 26 + 10;
    let s = buka(W, H, n + ' benda');
    for (let i = 0; i < n; i++) s += titik(18 + (i % 10) * 26, 18 + Math.floor(i / 10) * 26);
    return s + '</svg>';
  }
  const per = n / d, kol = Math.min(d === 2 ? 5 : 3, per), bar = Math.ceil(per / kol), w = kol * 20 + 14, h = bar * 20 + 14;
  let s = buka(d * (w + 10) + 2, h + 6, n + ' benda dibagi ' + d + ' kelompok sama banyak');
  for (let k = 0; k < d; k++) {
    const x = 5 + k * (w + 10);
    s += '<rect x="' + x + '" y="3" width="' + w + '" height="' + h + '" rx="10" fill="' + (k ? 'var(--card)' : '#ffe9bd') + '" stroke="var(--sea)" stroke-width="2.5"/>';
    for (let i = 0; i < per; i++) s += titik(x + 17 + (i % kol) * 20, 20 + Math.floor(i / kol) * 20, 7);
  }
  return s + '</svg>';
}
function pasangan(n: number): string {
  const k = Math.ceil(n / 2), sp = Math.min(40, 320 / k), r = Math.min(9, sp * 0.3), W = k * sp + 10;
  let s = buka(W, 74, n + ' titik disusun berpasangan');
  for (let i = 0; i < k; i++) {
    const x = 5 + i * sp + sp / 2, sendiri = i === k - 1 && n % 2 === 1;
    s += '<rect x="' + f1(x - sp / 2 + 3) + '" y="6" width="' + f1(sp - 6) + '" height="62" rx="' + f1(Math.min(12, sp / 2 - 3)) + '" fill="none" stroke="' + (sendiri ? 'var(--coral)' : 'var(--sea)') + '" stroke-width="2"' + (sendiri ? ' stroke-dasharray="4 4"' : '') + '/>';
    s += titik(x, 22, r, sendiri ? 'var(--coral)' : '#1ca3cc') + (sendiri ? '' : titik(x, 52, r, '#1ca3cc'));
  }
  return s + '</svg>';
}
const BAJU = ['#e04e2b', '#1ca3cc', '#ffc21a', '#35a457', '#8a5cd6', '#e0478a', '#ff9a1a', '#0b6f8c', '#7bbf3a', '#c7782f'], KULIT = ['#f2c79a', '#d99e6a', '#b97b4b'];
function antre(nama: string[], nomor?: boolean, sorot?: number): string {
  const sp = 38, x0 = 52, W = x0 + nama.length * sp + 4, H = nomor ? 104 : 86;
  let s = buka(W, H, nama[0] ? 'antrean dari depan: ' + nama.join(', ') : 'antrean ' + nama.length + ' anak');
  // Loket di kiri menandai bagian depan antrean.
  if (nama[0] && nomor) s += ''; else s += '<path d="M4 66 v-44 h34 v44z" fill="#ffe27a" stroke="#c98a00" stroke-width="2"/><path d="M1 24 h40 l-5 -12 h-30z" fill="#e04e2b"/>' + teks(21, 48, 'Loket', 10, '#3b2600', 800);
  nama.forEach((nm, i) => {
    const x = x0 + i * sp + sp / 2 - 4, pucat = sorot !== undefined && i !== sorot;
    s += '<g' + (pucat ? ' opacity=".45"' : '') + '><path d="M' + (x - 13) + ' 66 q0 -25 13 -25 q13 0 13 25z" fill="' + BAJU[(nm ? nm.charCodeAt(0) : i) % 10] + '"/><circle cx="' + x + '" cy="29" r="11" fill="' + KULIT[(nm ? nm.charCodeAt(0) : i) % 3] + '"/><path d="M' + (x - 11) + ' 28 q0 -13 11 -13 q11 0 11 13 q-11 -8 -22 0z" fill="#3b2417"/></g>';
    if (nm) s += teks(x, 81, nm, 12, 'var(--ink)', 800);
    if (nomor) s += teks(x, 100, 'ke-' + (i + 1), 12, 'var(--sea)', 800);
  });
  return s + '</svg>';
}
/** Titik tersebar di petak yang digeser sedikit, jadi tidak pernah bertumpuk. */
function taksir(n: number, benih: number, bantu?: boolean): string {
  let g = benih; const acak = () => (g = (g * 1103515245 + 12345) % 2147483648) / 2147483648;
  const kol = 12, bar = 8, sp = 27, W = kol * sp + 6, H = bar * sp + 6, petak = Array.from({ length: kol * bar }, (_, i) => i);
  for (let i = petak.length - 1; i > 0; i--) { const j = Math.floor(acak() * (i + 1)); [petak[i], petak[j]] = [petak[j], petak[i]]; }
  // Jumlah kolom mengikuti banyak titik supaya kerapatannya kira-kira sama.
  const pakai = petak.slice(0, n).map((i): [number, number] => [3 + (i % kol) * sp + sp / 2 + (acak() - 0.5) * 9, 3 + Math.floor(i / kol) * sp + sp / 2 + (acak() - 0.5) * 9]);
  let s = buka(W, H, 'banyak titik tersebar') + '<rect x="1" y="1" width="' + (W - 2) + '" height="' + (H - 2) + '" rx="14" fill="var(--card)" stroke="var(--line)" stroke-width="2"/>';
  if (bantu) {
    // Sepuluh titik paling dekat dengan pojok kiri atas.
    const p10 = [...pakai].sort((a, b) => a[0] ** 2 + a[1] ** 2 - b[0] ** 2 - b[1] ** 2).slice(0, 10), jauh = Math.max(...p10.map(([x, y]) => Math.hypot(x, y))) + 9;
    s += '<path d="M' + f1(Math.min(W - 2, jauh)) + ' 2 A' + f1(jauh) + ' ' + f1(jauh) + ' 0 0 1 2 ' + f1(Math.min(H - 2, jauh)) + '" fill="none" stroke="var(--coral)" stroke-width="3" stroke-dasharray="6 5"/>';
    for (const [x, y] of pakai) s += titik(x, y, 6, p10.some((q) => q[0] === x && q[1] === y) ? ISI : '#1ca3cc');
    return s + '</svg>';
  }
  for (const [x, y] of pakai) s += titik(x, y, 6, '#1ca3cc');
  return s + '</svg>';
}
function kalender(bulan: string, hari1: number, n: number, kolom?: number, baris?: boolean): string {
  const sp = 44, W = 7 * sp + 8, rows = Math.ceil((hari1 + n) / 7), rh = 28, H = 62 + rows * rh;
  let s = buka(W, H, 'kalender bulan ' + bulan + ', tanggal 1 hari ' + ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'][hari1] + ', sampai tanggal ' + n);
  s += '<rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="12" fill="var(--card)" stroke="var(--line)" stroke-width="2"/><path d="M2 30 v-16 a12 12 0 0 1 12 -12 h' + (W - 28) + ' a12 12 0 0 1 12 12 v16z" fill="#0b7a96"/>' + teks(W / 2, 22, bulan, 16, '#fff', 800);
  if (kolom !== undefined) s += '<rect x="' + (4 + kolom * sp + 2) + '" y="34" width="' + (sp - 4) + '" height="' + (H - 42) + '" rx="8" fill="#ffc21a" opacity=".45"/>';
  if (baris) s += '<rect x="6" y="' + (58 + rh) + '" width="' + (W - 12) + '" height="' + (rh - 2) + '" rx="8" fill="#ffc21a" opacity=".45"/>';
  ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].forEach((h, i) => { s += teks(4 + i * sp + sp / 2, 50, h, 13, i === 6 ? 'var(--coral)' : 'var(--ink)', 800); });
  for (let t = 1; t <= n; t++) { const p = hari1 + t - 1; s += teks(4 + (p % 7) * sp + sp / 2, 77 + Math.floor(p / 7) * rh, t, 16, p % 7 === 6 ? 'var(--coral)' : 'var(--ink)'); }
  return s + '</svg>';
}
const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
function bulanVis(dari: number, ke: number): string {
  let s = buka(250, 250, 'dua belas bulan melingkar');
  BLN.forEach((b, i) => {
    const [x, y] = P(125, 125, 98, i * 30), d = i === dari, k = i === ke;
    s += '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="22" fill="' + (d ? '#ffc21a' : 'var(--card)') + '" stroke="' + (k ? 'var(--coral)' : 'var(--sea)') + '" stroke-width="' + (k ? 3 : 2) + '"' + (k ? ' stroke-dasharray="5 4"' : '') + '/>' + teks(+f1(x), y + 5, k ? '?' : b, k ? 18 : 13, d ? '#3b2600' : k ? 'var(--coral)' : 'var(--ink)', 800);
  });
  const [ax, ay] = P(125, 125, 58, -20), [bx, by] = P(125, 125, 58, 60);
  return s + '<path d="M' + f1(ax) + ' ' + f1(ay) + ' A58 58 0 0 1 ' + f1(bx) + ' ' + f1(by) + '" fill="none" stroke="var(--muted)" stroke-width="3"/>' + kepala(bx, by, 60 + 90, 'var(--muted)', 8) + '</svg>';
}
/** Mata panah di (x, y), menghadap `der` derajat dari atas searah jarum jam. */
function kepala(x: number, y: number, der: number, c: string, r = 9): string {
  return '<path d="M0 ' + -r + ' L' + r * 0.8 + ' ' + r * 0.7 + ' L' + -r * 0.8 + ' ' + r * 0.7 + 'Z" fill="' + c + '" transform="translate(' + f1(x) + ' ' + f1(y) + ') rotate(' + f1(der) + ')"/>';
}
/** Garis lengkung putaran sejauh `besar` perempat, jari-jari r, dengan mata panah di ujungnya. */
function lengkung(cx: number, cy: number, r: number, dari: number, besar: number, arah: number): string {
  const a0 = dari * 90, jauh = besar * 90 - (besar === 4 ? 14 : 8), a1 = a0 + arah * jauh, n = Math.max(6, Math.round(jauh / 15)), p: string[] = [];
  for (let i = 0; i <= n; i++) { const [x, y] = P(cx, cy, r, a0 + (arah * jauh * i) / n); p.push(f1(x) + ',' + f1(y)); }
  const [x, y] = P(cx, cy, r, a1);
  return '<polyline points="' + p.join(' ') + '" fill="none" stroke="var(--coral)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' + kepala(x, y, a1 + arah * 90, 'var(--coral)', 10);
}
const jarum = (cx: number, cy: number, r: number, arah: number, c: string, o = 1) => { const [x, y] = P(cx, cy, r - 12, arah * 90); return '<g opacity="' + o + '"><path d="M' + cx + ' ' + cy + ' L' + f1(x) + ' ' + f1(y) + '" stroke="' + c + '" stroke-width="7" stroke-linecap="round"/>' + kepala(x, y, arah * 90, c, 13) + '</g>'; };
function putaran(dari: number, besar: number, arah: number, bagian?: boolean): string {
  const c = 90, R = 78, akhir = (dari + arah * besar + 8) % 4;
  let s = buka(180, 180, 'panah berputar mengikuti garis lengkung') + '<circle cx="90" cy="90" r="' + R + '" fill="var(--card)" stroke="var(--line)" stroke-width="3"/>';
  if (bagian) s += '<path d="M12 90 H168 M90 12 V168" stroke="var(--muted)" stroke-width="2" stroke-dasharray="5 5"/>';
  s += jarum(c, c, R, dari, '#1ca3cc', besar === 4 ? 1 : 0.35);
  if (besar !== 4) s += jarum(c, c, R, akhir, '#1ca3cc');
  return s + lengkung(c, c, 40, dari, besar, arah) + '<circle cx="90" cy="90" r="7" fill="var(--ink)"/></svg>';
}
function gambarBenda(id: string, x: number, y: number, benda: Benda): string {
  const T: Record<string, string> = {
    pohon: '<path d="M-4 22 v-14 h8 v14z" fill="#8a5426"/><circle cx="0" cy="-6" r="17" fill="#35a457"/><circle cx="-10" cy="3" r="9" fill="#35a457"/><circle cx="10" cy="3" r="9" fill="#35a457"/>',
    rumah: '<path d="M-17 20 v-20 h34 v20z" fill="#ffe27a" stroke="#c98a00" stroke-width="1.5"/><path d="M-22 2 L0 -20 L22 2z" fill="#e04e2b"/><path d="M-5 20 v-12 h10 v12z" fill="#8a5426"/>',
    sepeda: '<g fill="none" stroke="#0b6f8c" stroke-width="3"><circle cx="-13" cy="10" r="9"/><circle cx="13" cy="10" r="9"/><path d="M-13 10 L-4 -6 H9 L13 10 M-4 -6 L2 10 L9 -6 M9 -6 L7 -13 H13 M-8 -9 H0" stroke="#e04e2b" stroke-linejoin="round"/></g>',
    bola: '<circle cx="0" cy="2" r="17" fill="#fff" stroke="#07303f" stroke-width="2"/><path d="M0 -6 l8 6 l-3 9 h-10 l-3 -9z" fill="#07303f"/><path d="M0 -6 v-8 M8 0 l8 -3 M5 9 l5 7 M-5 9 l-5 7 M-8 0 l-8 -3" stroke="#07303f" stroke-width="2"/>',
    kucing: '<path d="M-15 -14 l4 14 h22 l4 -14 l-9 6 h-12z" fill="#ff9a1a"/><circle cx="0" cy="5" r="15" fill="#ff9a1a"/><circle cx="-6" cy="3" r="2.4" fill="#07303f"/><circle cx="6" cy="3" r="2.4" fill="#07303f"/><path d="M-4 10 q4 4 8 0 M-14 7 h-7 M14 7 h7" stroke="#07303f" stroke-width="1.8" fill="none"/>',
    payung: '<path d="M-20 0 a20 20 0 0 1 40 0z" fill="#8a5cd6"/><path d="M-7 0 a7 20 0 0 1 14 0z" fill="#b795ee"/><path d="M0 0 v16 q0 6 6 5" stroke="#5b3a99" stroke-width="3" fill="none"/>',
  };
  return T[id] ? '<g transform="translate(' + x + ' ' + y + ')">' + T[id] + '</g>' : benda(id, x, y, 44);
}
function sekitar(bendaKu: string[], hadap: number, benda: Benda, besar?: number, arah?: number): string {
  const W = 260, c = W / 2, L = [[c, 34], [W - 40, c], [c, W - 40], [40, c]];
  let s = buka(W, W, 'Raka di tengah menghadap ' + bendaKu[hadap] + '. Di atas ' + bendaKu[0] + ', di kanan ' + bendaKu[1] + ', di bawah ' + bendaKu[2] + ', di kiri ' + bendaKu[3]);
  s += '<circle cx="' + c + '" cy="' + c + '" r="58" fill="var(--card)" stroke="var(--line)" stroke-width="2"/>';
  bendaKu.forEach((b, i) => { s += gambarBenda(b, L[i][0], L[i][1] - 4, benda) + teks(L[i][0], L[i][1] + 32, b, 13, 'var(--ink)', 800); });
  if (besar && arah) s += lengkung(c, c, 47, hadap, besar, arah);
  // Raka dilihat dari atas: bahu, kepala, dan topi yang lidahnya menunjuk arah hadap.
  return s + '<g transform="rotate(' + hadap * 90 + ' ' + c + ' ' + c + ')"><ellipse cx="' + c + '" cy="' + (c + 2) + '" rx="24" ry="12" fill="#1ca3cc"/><circle cx="' + c + '" cy="' + c + '" r="13" fill="#e04e2b"/><path d="M' + (c - 10) + ' ' + (c - 9) + ' q10 -15 20 0z" fill="#a83418"/><path d="M' + c + ' ' + (c - 40) + ' l7 11 h-14z" fill="var(--sea)"/></g></svg>';
}
function sudut1(der: number, siku?: boolean): string {
  const cx = der > 90 ? 100 : 36, cy = 104, R = 84, [x, y] = P(cx, cy, R * (der > 90 ? 0.95 : 1), 90 - der), kn = der > 90 ? 64 : 84;
  let s = buka(180, 122, 'dua garis membentuk sudut');
  const [ax, ay] = P(cx, cy, 26, 90 - der);
  s += '<path d="M' + cx + ' ' + cy + ' L' + (cx + 26) + ' ' + cy + ' A26 26 0 0 0 ' + f1(ax) + ' ' + f1(ay) + 'Z" fill="#ffc21a" opacity=".8"/>';
  if (siku) s += '<path d="M' + (cx + 20) + ' ' + cy + ' v-20 h-20" fill="none" stroke="var(--coral)" stroke-width="3"/>';
  return s + '<path d="M' + (cx + kn) + ' ' + cy + ' L' + cx + ' ' + cy + ' L' + f1(x) + ' ' + f1(y) + '" fill="none" stroke="var(--ink)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}
export function visualP1b(v: VisualP1b, benda: Benda): string {
  switch (v.type) {
    case 'bagiBentuk': return bagi(v.b, v.n, v.arsir, v.rata);
    case 'bagiKumpulan': return bagiKumpulan(v.n, v.d, v.bagi);
    case 'pasangan': return pasangan(v.n);
    case 'antre': return antre(v.nama, v.nomor, v.sorot);
    case 'taksir': return taksir(v.n, v.benih, v.bantu);
    case 'kalender': return kalender(v.bulan, v.hari1, v.n, v.kolom, v.baris);
    case 'bulan': return bulanVis(v.dari, v.ke);
    case 'putaran': return putaran(v.dari, v.besar, v.arah, v.bagi);
    case 'sekitar': return sekitar(v.benda, v.hadap, benda, v.besar, v.arah);
    case 'sudut1': return sudut1(v.derajat, v.siku);
  }
  return '';
}
