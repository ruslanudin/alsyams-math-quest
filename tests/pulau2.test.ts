/* Uji Pulau 2 (Kepulauan Kali-Bagi): setiap kunci jawaban dihitung ulang dari teks soal dan data gambarnya,
   dengan perhitungan sendiri (geometri dihitung dari titik sudut, jaring-jaring dilipat ulang), tanpa memakai kunci dari mesin. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NODES2B } from '../src/lib/pulau2b.ts';
import * as E from '../src/lib/engine.ts';
import * as P from '../src/lib/pulau2.ts';
import * as G from '../src/lib/gfx.ts';
import type { Soal } from '../src/lib/engine.ts';

type T = number[];
const fmt = (n: number): string => (n < 0 ? '−' + fmt(-n) : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'));
const num = (s: string) => Number(s.replace(/\./g, '').replace('−', '-'));
const angka = (s: string) => (s.match(/−?\d[\d.]*/g) || []).map((x) => num(x.replace(/\.$/, '')));
const V = (q: Soal) => q.visual as unknown as Record<string, any>;
const gb = (c: { gambar?: unknown }) => c.gambar as unknown as Record<string, any>;

// ---------- geometri ----------
const jarak = (p: T, q: T) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const sisi = (p: T[]) => p.map((a, i) => jarak(a, p[(i + 1) % p.length]));
const samaP = (a: number, b: number) => Math.abs(a - b) / Math.max(a, b) < 0.01;
const sudut = (p: T[], i: number) => { const n = p.length, a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n]; const v = [a[0] - b[0], a[1] - b[1]], w = [c[0] - b[0], c[1] - b[1]]; return (Math.acos((v[0] * w[0] + v[1] * w[1]) / (Math.hypot(v[0], v[1]) * Math.hypot(w[0], w[1]))) * 180) / Math.PI; };
const siku = (p: T[]) => p.filter((_, i) => Math.abs(sudut(p, i) - 90) < 0.5).length;
function sejajar(p: T[]): number {
  let k = 0;
  for (const [i, j] of [[0, 2], [1, 3]]) {
    const a = p[i], b = p[(i + 1) % 4], c = p[j], d = p[(j + 1) % 4];
    if (Math.abs((b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0])) / (jarak(a, b) * jarak(c, d)) < 0.01) k++;
  }
  return k;
}
function jenisSegitiga(p: T[]): string {
  const L = sisi(p), sama = [[0, 1], [1, 2], [0, 2]].filter(([i, j]) => samaP(L[i], L[j])).length;
  return sama === 3 ? 'samaSisi' : sama === 1 ? 'samaKaki' : 'sembarang';
}
function jenisSegiempat(p: T[]): string {
  const L = sisi(p), semua = L.every((x) => samaP(x, L[0])), s4 = siku(p) === 4, par = sejajar(p);
  if (semua && s4) return 'persegi';
  if (semua) return 'belahKetupat';
  if (s4) return 'persegiPanjang';
  if (par === 2) return 'jajarGenjang';
  if (par === 1) return 'trapesium';
  if ((samaP(L[0], L[1]) && samaP(L[2], L[3])) || (samaP(L[1], L[2]) && samaP(L[3], L[0]))) return 'layangLayang';
  return 'segiempat';
}
const luas = (p: T[]) => Math.abs(p.reduce((s, a, i) => s + a[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * a[1], 0)) / 2;
function selubung(ps: T[]): T[] {
  const u = [...new Map(ps.map((q) => [q[0].toFixed(6) + ',' + q[1].toFixed(6), q])).values()].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o: T, a: T, b: T) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: T[] = [], hi: T[] = [];
  for (const q of u) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 1e-9) lo.pop(); lo.push(q); }
  for (const q of u.slice().reverse()) { while (hi.length >= 2 && cr(hi[hi.length - 2], hi[hi.length - 1], q) <= 1e-9) hi.pop(); hi.push(q); }
  return lo.slice(0, -1).concat(hi.slice(0, -1));
}
function jenisBangun(p: T[]): string {
  const h = selubung(p);
  if (h.length === 3) return 'segitiga';
  if (h.length === 6) return 'segiEnam';
  if (h.length === 4) return jenisSegiempat(h);
  return 'lain' + h.length;
}
function beraturan(p: T[]): boolean { const L = sisi(p); const a = p.map((_, i) => sudut(p, i)); return L.every((x) => samaP(x, L[0])) && a.every((x) => Math.abs(x - a[0]) < 0.5); }
// Lipat jaring-jaring dengan vektor normal 3D (cara berbeda dari mesin).
function jaringKubus(sel: number[][]): boolean {
  if (sel.length !== 6) return false;
  const k = (x: number, y: number) => x + ',' + y, ada = new Set(sel.map((c) => k(c[0], c[1])));
  type O = { n: number[]; ex: number[]; ey: number[] };
  const rot = (o: O, dx: number, dy: number): O => {
    if (dx === 1) return { n: o.ex, ex: o.n.map((x) => -x), ey: o.ey };
    if (dx === -1) return { n: o.ex.map((x) => -x), ex: o.n, ey: o.ey };
    if (dy === 1) return { n: o.ey, ex: o.ex, ey: o.n.map((x) => -x) };
    return { n: o.ey.map((x) => -x), ex: o.ex, ey: o.n };
  };
  const st = new Map<string, O>([[k(sel[0][0], sel[0][1]), { n: [0, 0, -1], ex: [1, 0, 0], ey: [0, 1, 0] }]]), q = [sel[0]];
  while (q.length) { const [x, y] = q.shift()!; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const kk = k(x + dx, y + dy); if (ada.has(kk) && !st.has(kk)) { st.set(kk, rot(st.get(k(x, y))!, dx, dy)); q.push([x + dx, y + dy]); } } }
  return st.size === 6 && new Set([...st.values()].map((o) => o.n.join())).size === 6;
}

const KIRA: Record<string, string> = { 'Panjang pensil baru': 'cm', 'Tinggi pintu kelas': 'm', 'Panjang buku tulis': 'cm', 'Panjang ruang kelas': 'm', 'Lebar penghapus': 'cm', 'Tinggi pohon kelapa': 'm', 'Panjang jari kelingking': 'cm', 'Panjang kolam renang': 'm', 'Panjang sendok makan': 'cm', 'Panjang bus': 'm',
  'Seekor kucing': 'kg', 'Sebuah apel': 'g', 'Sebuah semangka': 'kg', 'Sebutir telur': 'g', 'Sekarung beras': 'kg', 'Sebuah pensil': 'g', 'Sebuah sepeda anak': 'kg', 'Sebuah buku tulis': 'g' };
const SAT: Record<string, number> = { satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9 };
function bacaKata(t: string): number {
  let total = 0, n = 0;
  for (const w of t.split(' ')) {
    if (w in SAT) n = SAT[w];
    else if (w === 'sepuluh') total += 10; else if (w === 'sebelas') total += 11;
    else if (w === 'belas') { total += n + 10; n = 0; } else if (w === 'puluh') { total += n * 10; n = 0; }
    else if (w === 'seratus') total += 100; else if (w === 'ratus') { total += n * 100; n = 0; }
    else if (w === 'seribu') total += 1000; else if (w === 'ribu') { total = (total + n) * 1000; n = 0; }
    else throw new Error('kata tak dikenal ' + w);
  }
  return total + n;
}
const pecahanNilai = (s: string) => { const [a, b] = s.split('/').map(Number); return a / b; };
const desimalNilai = (s: string) => Number(s.replace(',', '.'));
const BAGIAN = (h: number) => (h < 4 ? 'dini hari' : h < 11 ? 'pagi' : h < 15 ? 'siang' : h < 18 ? 'sore' : 'malam');
const satuDari = (q: Soal, f: (c: Soal['choices'][number]) => boolean) => { const c = q.choices.filter(f); assert.equal(c.length, 1, 'harus tepat satu yang cocok: ' + q.prompt + ' ' + q.choices.map((x) => x.label).join('|')); return c[0].v; };
const labelDi = (p: string, baris: { label: string }[]) => baris.filter((b) => new RegExp('\\b' + b.label + '\\b', 'i').test(p)).sort((a, b) => p.search(new RegExp('\\b' + a.label + '\\b', 'i')) - p.search(new RegExp('\\b' + b.label + '\\b', 'i')));

function hitungUlang(q: Soal): number | string {
  const p = q.prompt, v = V(q);
  let m: RegExpMatchArray | null;
  switch (q.kind) {
    // ---------- Bilangan ----------
    case 'bacaBlok': return v.r * 1000 + v.h * 100 + v.p * 10 + v.s;
    case 'nilaiAngka': { m = p.match(/bilangan ([\d.]+), angka (\d)/)!; const d = m[1].replace(/\./g, ''); return +m[2] * 10 ** (d.length - 1 - d.indexOf(m[2])); }
    case 'bentukPanjang': return angka(p.replace(' = ?', '')).reduce((a, b) => a + b, 0);
    case 'kataBilangan': return bacaKata(p.match(/"(.+)"/)![1]);
    case 'tandaB': { const [a, b] = angka(p); return a > b ? '>' : a < b ? '<' : '='; }
    case 'terbesar': return Math.max(...q.choices.map((c) => c.v as number));
    case 'terkecil': return Math.min(...q.choices.map((c) => c.v as number));
    case 'urutan': { const naik = /paling kecil/.test(p); return (v.ns as number[]).slice().sort((a, b) => (naik ? a - b : b - a)).map(fmt).join(', '); }
    case 'garis': assert.ok(Math.abs(((v.panah - v.lo) / v.step) % 1) < 1e-9); return v.panah;
    case 'tambahSusun': case 'ceritaTambah': { const [a, b] = angka(p); return a + b; }
    case 'kurangSusun': case 'ceritaKurang': { const [a, b] = angka(p); return a - b; }
    case 'kaliFakta': { const [a, b] = angka(p); return a * b; }
    case 'kaliCerita': m = p.match(/(\d+) baris\. Setiap baris ada (\d+)/)!; return +m[1] * +m[2];
    case 'kalimatKali': { const r = v.r, k = v.k; return satuDari(q, (c) => { const [a, b] = c.label.split(/ [×+] /).map(Number); return c.label.includes('×') && a * b === r * k && a === r; }) as string; }
    case 'bagiFakta': { const [a, b] = angka(p); return a / b; }
    case 'bagiCerita': m = p.match(/^(\d+) \S+ dibagi sama banyak kepada (\d+) anak/)!; return +m[1] / +m[2];
    case 'bagiKelompok': m = p.match(/Ada (\d+) kue\. Setiap kotak berisi (\d+)/)!; return +m[1] / +m[2];
    case 'kaliKosong': m = p.match(/^(\d+) × __ = (\d+)$/)!; return +m[2] / +m[1];
    case 'faktor': { const n = angka(p)[0]; return satuDari(q, (c) => n % (c.v as number) === 0) as number; }
    case 'bukanFaktor': { const n = angka(p)[0]; return satuDari(q, (c) => n % (c.v as number) !== 0) as number; }
    case 'kelipatan': { const k = angka(p)[0]; return satuDari(q, (c) => (c.v as number) % k === 0) as number; }
    case 'kelipatanLanjut': { const s = angka(p.split(':')[1]); return s[s.length - 1] + (s[1] - s[0]); }
    case 'bacaPecahan': return v.bar[0].n + '/' + v.bar[0].d;
    case 'bandingSatuan': case 'bandingSama': { m = p.match(/lebih (besar|kecil): (\d+\/\d+) atau (\d+\/\d+)/)!; const a = pecahanNilai(m[2]), b = pecahanNilai(m[3]); return (a > b) === (m[1] === 'besar') ? m[2] : m[3]; }
    case 'senilaiAtas': { m = p.match(/^(\d+)\/(\d+) = __\/(\d+)$/)!; return (+m[1] * +m[3]) / +m[2]; }
    case 'senilaiBawah': { m = p.match(/^(\d+)\/(\d+) = (\d+)\/__$/)!; return (+m[3] * +m[2]) / +m[1]; }
    case 'pilihSenilai': { const t = pecahanNilai(p.match(/dengan (\d+\/\d+)/)![1]); return satuDari(q, (c) => Math.abs(pecahanNilai(c.v as string) - t) < 1e-9) as string; }
    case 'persenGrid': return v.n;
    case 'pecahanKeDesimal': { const t = pecahanNilai(p.split(' ')[0]); return satuDari(q, (c) => Math.abs(desimalNilai(c.v as string) - t) < 1e-9) as string; }
    case 'desimalKePecahan': { const t = desimalNilai(p.split(' ')[0]); return satuDari(q, (c) => Math.abs(pecahanNilai(c.v as string) - t) < 1e-9) as string; }
    case 'pecahanKePersen': return Math.round(pecahanNilai(p.split(' ')[0]) * 100);
    case 'termo': return v.suhu;
    case 'hitungMundur': { const s = angka(p); return s[3] + (s[3] - s[2]); }
    case 'suhuTurun': m = p.match(/gunung (\d+) °C\. .*turun (\d+) derajat/)!; return +m[1] - +m[2];
    case 'lebihDingin': case 'lebihHangat': { const [a, b] = angka(p); return q.kind === 'lebihDingin' ? Math.min(a, b) : Math.max(a, b); }
    // ---------- Aljabar ----------
    case 'tambahKanan': m = p.match(/^(\d+) \+ __ = (\d+)$/)!; return +m[2] - +m[1];
    case 'tambahKiri': m = p.match(/^__ \+ (\d+) = (\d+)$/)!; return +m[2] - +m[1];
    case 'samaKiri': m = p.match(/^(\d+) = (\d+) \+ __$/)!; return +m[1] - +m[2];
    case 'kurangKiri': m = p.match(/^__ − (\d+) = (\d+)$/)!; return +m[1] + +m[2];
    case 'kurangKanan': m = p.match(/^(\d+) − __ = (\d+)$/)!; return +m[1] - +m[2];
    case 'ceritaMisteri': m = p.match(/memberikan (\d+) .* sisanya (\d+)\./)!; return +m[1] + +m[2];
    case 'aturanPola': { const s = angka(p); const d = s[1] - s[0]; assert.ok(s.every((x, i) => i === 0 || x - s[i - 1] === d)); return (d > 0 ? 'tambah ' : 'kurang ') + Math.abs(d); }
    case 'polaNaik': case 'polaTurun': case 'polaTengah': {
      const t = p.split(', '), i = t.indexOf('__'), ns = t.map((x) => (x === '__' ? NaN : +x));
      const j = ns.findIndex((x, k) => !isNaN(x) && !isNaN(ns[k + 1])), d = ns[j + 1] - ns[j];
      return i > 0 && !isNaN(ns[i - 1]) ? ns[i - 1] + d : ns[i + 1] - d;
    }
    case 'tumbuhTambah': return v.b;
    case 'tumbuhNext': case 'tumbuhJauh': { const k = +p.match(/tahap (\d+)/)![1]; return v.a + v.b * (k - 1); }
    case 'tumbuhTahap': { const N = +p.match(/ada (\d+) lingkaran/)![1]; return (N - v.a) / v.b + 1; }
    case 'persegiNext': { const k = +p.match(/tahap (\d+)/)![1]; return k * k; }
    case 'barisPersegi': { const s = angka(p); return (Math.sqrt(s[s.length - 1]) + 1) ** 2; }
    case 'manaPersegi': return satuDari(q, (c) => Number.isInteger(Math.sqrt(c.v as number))) as number;
    // ---------- Pengukuran ----------
    case 'penggaris0': case 'penggarisGeser': return v.benda[0].ke - v.benda[0].dari;
    case 'bedaPanjang': { const [a, b] = v.benda; assert.ok(p.indexOf(a.id) < p.indexOf(b.id)); return (a.ke - a.dari) - (b.ke - b.dari); }
    case 'kiraPanjang': case 'kiraBerat': return KIRA[p.match(/^(.+?) (?:beratnya )?kira-kira/)![1]];
    case 'mKeCm': return angka(p)[0] * 100;
    case 'campurKeCm': { const [a, b] = angka(p); return a * 100 + b; }
    case 'cmKeM': return angka(p)[0] / 100;
    case 'bandingCmM': {
      m = p.match(/lebih (panjang|pendek): (.+) atau (.+)\?$/)!;
      const cmDari = (s: string) => { const mm = s.match(/(?:(\d+) m)? ?(?:(\d+) cm)?/)!; return (+(mm[1] || 0)) * 100 + +(mm[2] || 0); };
      const a = cmDari(m[2]), b = cmDari(m[3]); return (a > b) === (m[1] === 'panjang') ? m[2] : m[3];
    }
    case 'bacaDial': return v.g;
    case 'kgKeG': return angka(p)[0] * 1000;
    case 'campurKeG': { const [a, b] = angka(p); return a * 1000 + b; }
    case 'anakTimbangan': return (v.beban as number[]).reduce((a, b) => a + b, 0);
    case 'hitungPetak': case 'luasPersegiPanjang': return v.bangun[0].sel.length;
    case 'petakSetengah': return v.bangun[0].sel.length + v.bangun[0].setengah.length / 2;
    case 'bandingLuas': { const [a, b] = v.bangun.map((x: { sel: unknown[] }) => x.sel.length); return a > b ? 'A' : a < b ? 'B' : 'sama'; }
    case 'hitungBalok': return v.p * v.l * v.t;
    case 'menara': return (v.grup[0].h as number[]).reduce((a, b) => a + b, 0);
    case 'bandingMenara': { const [a, b] = v.grup.map((g: { h: number[] }) => g.h.reduce((x, y) => x + y, 0)); return a > b ? 'A' : a < b ? 'B' : 'sama'; }
    case 'ke24': { m = p.match(/Pukul (\d+)\.(\d+) (pagi|siang|sore|malam|dini hari)/)!; let h = +m[1]; if ((m[3] === 'siang' && h < 11) || m[3] === 'sore' || m[3] === 'malam') h += 12; return String(h).padStart(2, '0') + '.' + m[2]; }
    case 'ke12': { m = p.match(/Pukul (\d+)\.(\d+)/)!; const h = +m[1]; return ((h + 11) % 12 + 1) + '.' + m[2] + ' ' + BAGIAN(h); }
    case 'bacaJam24': assert.ok(p.includes('waktu ' + BAGIAN(v.h) + ' hari')); return String(v.h).padStart(2, '0') + '.' + String(v.m).padStart(2, '0');
    case 'lamaWaktu': { const t = p.match(/(\d+)\.(\d+) dan tiba pukul (\d+)\.(\d+)/)!; const d = (+t[3] * 60 + +t[4]) - (+t[1] * 60 + +t[2]); return (Math.floor(d / 60) ? Math.floor(d / 60) + ' jam' + (d % 60 ? ' ' : '') : '') + (d % 60 ? (d % 60) + ' menit' : ''); }
    // ---------- Geometri ----------
    case 'jenisSisi': return jenisSegitiga(v.titik);
    case 'adaSiku': return satuDari(q, (c) => siku(gb(c).titik) === 1) as string;
    case 'cariJenis': { const nama = p.match(/^Mana segitiga (.+)\?$/)![1]; const kunci = Object.keys(P.NAMA_BANGUN2).find((k) => P.NAMA_BANGUN2[k].toLowerCase() === nama)!; return satuDari(q, (c) => jenisSegitiga(gb(c).titik) === kunci) as string; }
    case 'sisiSama': { const j = jenisSegitiga(v.titik); return j === 'samaSisi' ? 3 : j === 'samaKaki' ? 2 : 0; }
    case 'namaSegiempat': return jenisSegiempat(v.titik);
    case 'ciriSegiempat': {
      const ciri = p.replace('Mana segiempat yang ', '').replace(/\?$/, '');
      const uji: Record<string, (t: T[]) => boolean> = {
        'keempat sisinya sama panjang dan keempat sudutnya siku-siku': (t) => sisi(t).every((x) => samaP(x, sisi(t)[0])) && siku(t) === 4,
        'keempat sudutnya siku-siku, tetapi sisinya tidak semua sama panjang': (t) => siku(t) === 4 && !sisi(t).every((x) => samaP(x, sisi(t)[0])),
        'keempat sisinya sama panjang, tetapi sudutnya tidak siku-siku': (t) => sisi(t).every((x) => samaP(x, sisi(t)[0])) && siku(t) === 0,
        'punya dua pasang sisi sejajar, tidak punya sudut siku-siku, dan sisinya tidak semua sama panjang': (t) => sejajar(t) === 2 && siku(t) === 0 && !sisi(t).every((x) => samaP(x, sisi(t)[0])),
        'punya tepat satu pasang sisi sejajar': (t) => sejajar(t) === 1,
        'punya dua pasang sisi berdekatan yang sama panjang dan tidak punya sisi sejajar': (t) => { const L = sisi(t); return sejajar(t) === 0 && ((samaP(L[0], L[1]) && samaP(L[2], L[3])) || (samaP(L[1], L[2]) && samaP(L[3], L[0]))); },
      };
      assert.ok(uji[ciri], 'ciri tak dikenal: ' + ciri);
      return satuDari(q, (c) => uji[ciri](gb(c).titik)) as string;
    }
    case 'pasangSejajar': return sejajar(v.titik);
    case 'namaSegiBanyak': case 'hitungSudut': return v.titik.length;
    case 'beraturan': return beraturan(v.titik) ? 'ya' : 'tidak';
    case 'cariBeraturan': return satuDari(q, (c) => beraturan(gb(c).titik)) as string;
    case 'berapaPerlu': { const r = luas(v.luar) / luas(v.keping); assert.ok(Math.abs(r - Math.round(r)) < 1e-9); return Math.round(r); }
    case 'gabungJadi': { const h = selubung(v.bagian.flat()); assert.ok(Math.abs(luas(h) - v.bagian.reduce((s: number, b: T[]) => s + luas(b), 0)) < 1e-9, 'gabungan harus tanpa celah'); return jenisBangun(v.bagian.flat()); }
    case 'urai': { const j = (v.bagian as T[][]).map((b) => jenisBangun(b)); assert.equal(new Set(j).size, 1, 'potongan harus sebentuk'); return j[0]; }
    case 'jaringKubus': return satuDari(q, (c) => jaringKubus(gb(c).sel)) as string;
    case 'jaringBangun': { const s = P.JARING_BANGUN[v.b].sisi, h = (k: string) => s.filter((x) => x === k).length; return h('segitiga') === 4 ? 'limas' : h('segitiga') === 2 ? 'prisma' : h('persegi') === 6 ? 'kubus' : 'balok'; }
    case 'bacaKoord': { const [x, y] = angka(p); return v.titik.find((t: { x: number; y: number }) => t.x === x && t.y === y).n; }
    case 'tulisKoord': { const n = p.match(/titik (\w)\?/)![1]; const t = v.titik.find((u: { n: string }) => u.n === n); return '(' + t.x + ', ' + t.y + ')'; }
    case 'geserKoord': { const [x, y, d] = angka(p); return /kanan/.test(p) ? '(' + (x + d) + ', ' + y + ')' : '(' + x + ', ' + (y + d) + ')'; }
    // ---------- Data ----------
    case 'bacaTabel': case 'bacaBatang': return labelDi(p, v.baris).map((b) => (b as unknown as { n: number }).n)[0];
    case 'palingTabel': case 'palingBatang': { const ns = v.baris.map((b: { n: number }) => b.n), t = /banyak/.test(p) ? Math.max(...ns) : Math.min(...ns); assert.equal(ns.filter((x: number) => x === t).length, 1); return v.baris.find((b: { n: number }) => b.n === t).label; }
    case 'bedaTabel': case 'bedaBatang': { const [a, b] = labelDi(p, v.baris) as unknown as { n: number }[]; return a.n - b.n; }
    case 'totalTabel': case 'totalBatang': return v.baris.reduce((s: number, b: { n: number }) => s + b.n, 0);
    case 'bacaPikto2': return v.baris.find((b: { id: string }) => p.endsWith('suka ' + b.id + '?')).n;
    case 'gambarPikto2': return angka(p)[0] / v.kunci;
    case 'selisihPikto2': { m = p.match(/suka (\w+) daripada (\w+)\?$/)!; const n = (id: string) => v.baris.find((b: { id: string }) => b.id === id).n; return n(m[1]) - n(m[2]); }
    case 'tabelKeBatang': case 'turusKeBatang': return satuDari(q, (c) => JSON.stringify(gb(c).baris) === JSON.stringify(v.baris)) as string;
    case 'batangKeTabel': return (v.baris as { label: string; n: number }[]).map((b) => b.label.charAt(0).toUpperCase() + b.label.slice(1) + ' ' + b.n).join(', ');
    case 'bacaDot': return v.nilai[angka(p)[0] - v.lo];
    case 'modusDot': { const mx = Math.max(...v.nilai); assert.equal(v.nilai.filter((x: number) => x === mx).length, 1); return v.lo + v.nilai.indexOf(mx); }
    case 'totalDot': return v.nilai.reduce((a: number, b: number) => a + b, 0);
    case 'kataPeluang': { const w = p.match(/kelereng (\w+) itu/)![1], n = v.isi[w] || 0, tot = Object.values(v.isi as Record<string, number>).reduce((a, b) => a + b, 0); return n === 0 ? 'mustahil' : n === tot ? 'pasti' : 'mungkin'; }
    case 'lebihMungkin': { const e = Object.entries(v.isi as Record<string, number>).sort((a, b) => b[1] - a[1]); return /lebih mungkin/.test(p) ? e[0][0] : e[e.length - 1][0]; }
  }
  throw new Error('jenis soal tidak dikenal: ' + q.kind);
}

const YA_TIDAK = new Set(['ya', 'tidak', 'benar', 'salah']);
const ZONA2 = E.zonaPulau(2);
const NODES2 = E.NODES.filter((n) => E.ZONA_BY[n.zona].pulau === 2 && !NODES2B.includes(n));

for (const node of NODES2) {
  test('Pulau 2: kunci, pilihan, petunjuk, gambar: ' + node.title, () => {
    const jenis = new Set<string>();
    for (let i = 0; i < 1500; i++) {
      const q = E.soal(node.id);
      jenis.add(q.kind);
      assert.equal(q.node, node.id);
      assert.equal(q.answer, hitungUlang(q), q.kind + ': ' + q.prompt);
      const vs = q.choices.map((c) => c.v);
      assert.equal(new Set(vs).size, vs.length, 'pilihan kembar: ' + q.prompt + ' ' + vs.join('|'));
      assert.equal(new Set(q.choices.map((c) => c.label)).size, vs.length, 'label kembar: ' + q.prompt + ' ' + q.choices.map((c) => c.label).join('|'));
      assert.equal(vs.filter((x) => x === q.answer).length, 1, 'jawaban harus ada tepat satu: ' + q.prompt);
      assert.ok(q.choices.length >= 2 && q.choices.length <= 4, 'banyak pilihan: ' + q.prompt);
      assert.ok(vs.every((x) => typeof x !== 'number' || (Number.isInteger(x) && x <= 10000 && (x >= 0 || node.id === 'b2n'))), 'pilihan di luar jangkauan: ' + q.prompt + ' ' + vs.join('|'));
      assert.ok(q.choices.every((c) => c.v === q.answer || c.why), 'pengecoh tanpa penjelasan: ' + q.prompt);
      assert.ok(q.choices.every((c) => c.v !== q.answer || c.why == null), 'jawaban benar tidak perlu penjelasan salah');
      assert.equal(q.hints.length, 5);
      const semua = q.prompt + (q.say || '') + q.hints.join('') + q.choices.map((c) => c.label + (c.why || '')).join('');
      assert.ok(!/undefined|NaN|\[object|null/.test(semua), 'teks rusak: ' + q.prompt + ' | ' + semua.slice(0, 400));
      assert.ok(q.hintVisual, 'gambar bantu wajib ada');
      // Petunjuk 1 sampai 4 tidak membocorkan jawaban.
      const ansLabel = q.choices.find((c) => c.v === q.answer)!.label;
      if (typeof q.answer === 'number') {
        for (const bentuk of new Set([String(q.answer), fmt(q.answer)])) {
          const re = new RegExp('(=|jadi|adalah|sampai di|menjadi|hasilnya)\\s*' + bentuk.replace(/[.\-−]/g, '\\$&') + '(?![\\d.]*\\d)');
          for (let k = 0; k < 4; k++) assert.ok(!re.test(q.hints[k]), 'petunjuk ' + (k + 1) + ' membocorkan: ' + q.prompt + ' | ' + q.hints[k]);
        }
      } else if (!YA_TIDAK.has(String(q.answer)) && !q.prompt.toLowerCase().includes(ansLabel.toLowerCase())) {
        // Bocor bila petunjuk menyebut label jawaban tanpa menyebut satu pun pilihan lain (jawaban disorot sendirian).
        const ada = (t: string, l: string) => new RegExp('(^|[^\\p{L}])' + l.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\p{L}\\d])', 'iu').test(t);
        for (let k = 0; k < 4; k++) {
          const sebutSemua = q.choices.some((c) => c.v !== q.answer && ada(q.hints[k], c.label));
          assert.ok(!ada(q.hints[k], ansLabel) || sebutSemua, 'petunjuk ' + (k + 1) + ' menyebut jawaban "' + ansLabel + '": ' + q.prompt + ' | ' + q.hints[k]);
        }
      }
      for (const g of [q.visual, q.hintVisual, ...q.choices.map((c) => c.gambar)]) {
        if (!g) continue;
        const s = G.visual(g);
        assert.ok(s.startsWith('<svg') && s.endsWith('</svg>') && !/undefined|NaN|Infinity/.test(s), 'gambar rusak ' + g.type + ': ' + q.prompt + ' ' + s.slice(0, 200));
      }
    }
    assert.ok(jenis.size >= 2, 'variasi jenis soal terlalu sedikit di ' + node.id);
  });
}

test('Pulau 2: data menyusun, menggabung, dan mengurai cocok dengan perhitungan', () => {
  for (const t of P.TUTUP) {
    const L = luas(t.luar), K = luas(P.KEPING2[t.keping].titik);
    assert.ok(Math.abs(L / K - t.isi.length) < 1e-9, t.nama + ' / ' + t.keping);
    assert.ok(Math.abs(t.isi.reduce((s, b) => s + luas(b), 0) - L) < 1e-9, 'isi menutup penuh ' + t.nama);
    for (const b of t.isi) assert.ok(Math.abs(luas(b) - K) < 1e-9, 'setiap isi sebesar potongan');
  }
  for (const g of P.GABUNG2) assert.equal(jenisBangun(g.bagian.flat()), g.jadi);
  for (const u of P.URAI) for (const b of u.bagian) assert.equal(jenisBangun(b), u.jadi);
  for (const j of P.SEGIEMPAT) for (let i = 0; i < 20; i++) assert.equal(jenisSegiempat(P.titikSegiempat(j)), j, j);
  for (const j of ['samaSisi', 'samaKaki', 'sembarang']) for (let i = 0; i < 50; i++) assert.equal(jenisSegitiga(P.titikSegitiga(j)), j, j);
  // Lipatan mesin dan lipatan uji harus sepakat pada banyak heksomino acak.
  let sah = 0;
  for (let i = 0; i < 3000; i++) {
    const sel = [[0, 0]];
    while (sel.length < 6) { const [x, y] = sel[Math.floor(Math.random() * sel.length)], [dx, dy] = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(Math.random() * 4)]; if (!sel.some((c) => c[0] === x + dx && c[1] === y + dy)) sel.push([x + dx, y + dy]); }
    assert.equal(P.lipatKubus(sel), jaringKubus(sel), JSON.stringify(sel));
    if (jaringKubus(sel)) sah++;
  }
  assert.ok(sah > 50);
  assert.ok(jaringKubus([[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]]) && !jaringKubus([[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]]));
});

test('Pulau 2: kata bilangan sampai 10.000', () => {
  const cek: Record<number, string> = { 1000: 'seribu', 1001: 'seribu satu', 1011: 'seribu sebelas', 2047: 'dua ribu empat puluh tujuh', 5030: 'lima ribu tiga puluh', 9999: 'sembilan ribu sembilan ratus sembilan puluh sembilan', 10000: 'sepuluh ribu', 3115: 'tiga ribu seratus lima belas' };
  for (const [n, w] of Object.entries(cek)) { assert.equal(P.katab(+n), w); assert.equal(bacaKata(w), +n); }
});

test('Pulau 2: setiap zona punya level terdaftar dan syarat bonus yang benar', () => {
  assert.equal(ZONA2.length, 5);
  for (const z of ZONA2) {
    for (const id of [...z.main, ...z.bonus, ...z.seq]) assert.equal(E.NODE[id].zona, z.id, id);
    assert.equal(new Set(z.seq).size, z.main.length + z.bonus.length);
    for (const b of z.bonus) { assert.ok(E.NODE[b].bonus); assert.ok(z.syarat[b] && z.main.includes(z.syarat[b]!)); assert.ok(z.seq.indexOf(b) > z.seq.indexOf(z.syarat[b]!)); }
    assert.ok(E.ZONA.some((x) => x.pulau === 1 && x.id === z.elemen), 'elemen ' + z.elemen);
  }
  assert.equal(E.NODES.length, E.ZONA.reduce((s, z) => s + z.seq.length, 0));
});

test('misi Pesta Kelas: angka belanja, suara, dan petunjuk', () => {
  for (let i = 0; i < 3000; i++) {
    const M = P.pestaBaru();
    const ns = Object.values(M.suara);
    assert.equal(ns.reduce((a, b) => a + b, 0), P.MURID);
    assert.equal(M.suara[M.favorit], Math.max(...ns));
    assert.equal(ns.filter((x) => x === Math.max(...ns)).length, 1);
    const L = Object.fromEntries(M.langkah.map((l) => [l.id, l.jawab]));
    assert.equal(L.selisih, M.suara[M.favorit] - M.suara[M.kedua]);
    assert.equal(L.bungkus * M.isiBungkus, P.MURID);
    assert.equal(L.hargaCamilan, L.bungkus * M.hargaBungkus);
    assert.equal(L.pakJus * 6, P.MURID);
    assert.equal(L.hargaJus, L.pakJus * M.hargaPak);
    assert.equal(L.pita * 100, M.potongPita * 50);
    assert.equal(L.hargaPita, L.pita * M.hargaPita);
    assert.equal(L.total, L.hargaCamilan + L.hargaJus + L.hargaPita);
    assert.equal(L.sisa, M.kas - L.total);
    assert.ok(L.sisa > 0 && M.kas % 50 === 0);
    for (const id of ['hargaCamilan', 'hargaJus', 'hargaPita']) assert.ok(L[id] <= 100, 'perkalian sampai 100: ' + id);
    assert.ok(L.total <= 1000);
    const belanja = P.daftarBelanja(M);
    assert.equal(belanja.reduce((s, b) => s + b.total, 0), L.total);
    for (const l of M.langkah) {
      assert.equal(l.hints.length, 5);
      for (let k = 0; k < 4; k++) assert.ok(!new RegExp('(=|jadi|adalah|menjadi)\\s*' + l.jawab + '(\\D|$)').test(l.hints[k]), 'petunjuk misi membocorkan: ' + l.tanya + ' | ' + l.hints[k]);
      assert.ok(l.salah.every((s) => s.v !== l.jawab), 'pengecoh sama dengan jawaban: ' + l.id);
      assert.ok(!/undefined|NaN/.test(l.tanya + l.hints.join('')));
      if (l.hv) { const s = G.visual(l.hv); assert.ok(s.startsWith('<svg') && !/NaN|undefined/.test(s)); }
    }
  }
});

test('gerbang Pulau 2: sepuluh soal dari lima zona Pulau 1', () => {
  for (let i = 0; i < 50; i++) {
    const qs = E.soalGerbang(2);
    assert.equal(qs.length, E.GERBANG_SOAL);
    for (const z of E.zonaPulau(1)) assert.equal(qs.filter((q) => z.main.slice(-2).includes(q.node)).length, 2, z.id);
  }
  const h = (b: number, ptj = 0) => Array.from({ length: 10 }, (_, i) => ({ pertamaBenar: i < b, petunjuk: i === 0 ? ptj : 0, selesai: true }));
  assert.ok(E.lulusGerbang(h(8)));
  assert.ok(!E.lulusGerbang(h(7)));
  assert.ok(!E.lulusGerbang(h(8, 4)), 'petunjuk tingkat 4 tidak dihitung');
});

test('tes penempatan lintas pulau', () => {
  const sim = (kelas: number, z: E.ZonaId, fn: (l: number) => boolean) => { const t = E.tesBaru(kelas, z); while (!t.selesai) { E.tesSoal(t); E.tesJawab(t, fn(t.level)); } return { t, h: E.tesHasil(t) }; };
  for (const z of E.ELEMEN) {
    const T = E.tangga(z.id), L1 = z.main.length;
    assert.equal(T.slice(0, L1 + E.ZONA.find((x) => x.pulau === 2 && x.elemen === z.id)!.main.length).every((id) => E.ZONA_BY[E.NODE[id].zona].pulau <= 2), true);
    // Kelas 3 yang menguasai Pulau 1 tetapi belum Pulau 2 mulai di level pertama Pulau 2.
    assert.equal(sim(3, z.id, (l) => l <= L1).h.mulai, L1 + 1, z.id + ' kelas 3');
    // Kelas 3 yang lemah turun ke Pulau 1.
    assert.ok(sim(3, z.id, (l) => l <= 1).h.mulai <= L1, z.id + ' kelas 3 lemah');
    // Kelas 4 yang menguasai sampai level 2 Pulau 2 mulai di level 3 Pulau 2.
    if (z.id !== 'bilangan') assert.equal(sim(4, z.id, (l) => l <= L1 + 2).h.mulai, L1 + 3, z.id + ' kelas 4');
    for (let i = 0; i < 300; i++) { const r = sim(1 + (i % 4), z.id, () => Math.random() < 0.5); assert.ok(r.t.n <= r.t.maks && r.h.mulai >= 1 && r.h.mulai <= T.length + 1); }
    assert.equal(sim(1, z.id, () => false).h.mulai, 1);
  }
});

test('aturan buka Pulau 2: gerbang, tes penempatan, misi, dan lencana', async () => {
  const St = await import('../src/lib/store.ts');
  const S = St.baru();
  S.profil = { nama: 'Uji', kelas: 3, mode: 'nasional', minat: 'game' };
  for (const z of ZONA2) { assert.ok(!St.zonaTerbuka(S, z), z.id + ' tertutup'); assert.ok(!St.terbuka(S, z.main[0]), z.id + ' level pertama tertutup'); }
  assert.ok(!St.pulauTerbuka(S, 2));
  assert.equal(St.posisi(S).pulau, 1);
  // Tes penempatan menaruh Geometri di Pulau 2.
  S.tes = { mulai: 1, zona: { geo: 5, bilangan: 3 } };
  assert.ok(St.zonaTerbuka(S, E.ZONA_BY.geo2) && !St.zonaTerbuka(S, E.ZONA_BY.bilangan2));
  assert.ok(St.pulauTerbuka(S, 2) && St.terbuka(S, 'g21') && !St.terbuka(S, 'g22'));
  // Gagal gerbang tidak membuka apa-apa.
  St.catatGerbang(S, 2, 6, false);
  assert.ok(!St.zonaTerbuka(S, E.ZONA_BY.bilangan2));
  // Lulus gerbang membuka semua zona dan menandai Pulau 1 dikuasai (lompat maju).
  St.catatGerbang(S, 2, 9, true);
  for (const z of ZONA2) assert.ok(St.zonaTerbuka(S, z));
  for (const z of E.zonaPulau(1)) for (const id of z.main) assert.ok(St.kuasai(S, id), id);
  assert.ok(St.cekLencana(S).includes('gerbang2'));
  assert.equal(S.gerbang?.[2]?.skor, 9);
  St.catatGerbang(S, 2, 5, false);
  assert.ok(St.gerbangLulus(S, 2), 'lulus tetap tercatat');
  assert.ok(!S.misi.selesai, 'misi Pulau 1 belum, tapi tidak menahan anak yang sudah lulus gerbang');
  assert.equal(St.posisi(S).id, 'b21');
  assert.ok(!St.misiTerbuka(S, 2));
  for (const id of St.SYARAT_MISI[2]) S.nodes[id] = { bintang: 2, tes: false, main: 1 };
  assert.ok(St.misiTerbuka(S, 2));
  for (const z of ZONA2) for (const id of z.seq) S.nodes[id] = { bintang: 3, tes: false, main: 1 };
  assert.equal(St.posisi(S).id, 'misi');
  assert.ok(!St.cekLencana(S).includes('pulau2'));
  S.misi2 = { selesai: true };
  const l = St.cekLencana(S);
  for (const k of ['bilangan2', 'aljabar2', 'ukur2', 'geo2', 'data2', 'pesta', 'pulau2']) assert.ok(S.lencana.includes(k), k);
  void l;
  assert.equal(St.posisi(S).id, 'gerbang', 'berikutnya Gerbang ke Benteng Pecahan di peta Pulau 2');
  assert.equal(St.posisi(S).pulau, 2);
});
