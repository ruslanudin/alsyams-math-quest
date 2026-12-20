/* Uji Pulau 5 (Gunung Fungsi): setiap kunci jawaban dihitung ulang dari teks soal dan data gambarnya dengan perhitungan sendiri
   (notasi ilmiah dan pangkat, persen dan keuangan, fungsi dan pertidaksamaan diperiksa dengan substitusi, bentuk aljabar dibandingkan nilainya,
   luas dan volume dari ukuran gambar, peluang dari daftar semua hasil), tanpa memakai kunci dari mesin. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/lib/engine.ts';
import * as P from '../src/lib/pulau5.ts';
import * as G from '../src/lib/gfx.ts';
import type { Soal } from '../src/lib/engine.ts';

const fmt = (n: number): string => (n < 0 ? '−' + fmt(-n) : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'));
const numL = (s: string) => num(s.replace(/[^\d,−]/g, ''));
const num = (s: string) => Number(s.replace(/\./g, '').replace('−', '-').replace(',', '.'));
/** Semua bilangan di teks: bulat bertanda, ribuan bertitik, desimal berkoma. */
const angka = (s: string) => (s.match(/−?\d[\d.]*(,\d+)?/g) || []).map((x) => num(x.replace(/\.$/, '')));
const V = (q: Soal) => q.visual as unknown as Record<string, any>;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const dekat = (a: number, b: number) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
const SUPD = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const supT = (n: number) => (n < 0 ? '⁻' : '') + String(Math.abs(n)).split('').map((d) => SUPD[+d]).join('');
const dariSup = (s: string) => Number(s.split('').map((c) => (c === '⁻' ? '-' : SUPD.indexOf(c))).join(''));
/** Nilai label: bulat, desimal berkoma, pecahan, persen, atau notasi ilmiah. */
function nilai(t: string): number {
  let s = String(t).trim().replace(/−/g, '-'), pct = false;
  const m0 = s.match(/^(-?[\d.,]+) × 10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/);
  if (m0) return nilai(m0[1]) * 10 ** dariSup(m0[2]);
  if (s.endsWith('%')) { pct = true; s = s.slice(0, -1); }
  let m: RegExpMatchArray | null, v: number;
  if ((m = s.match(/^(-?)(\d+)\/(\d+)$/))) v = (m[1] ? -1 : 1) * (+m[2] / +m[3]);
  else if (/^-?[\d.]+(,\d+)?$/.test(s)) v = Number(s.replace(/\./g, '').replace(',', '.'));
  else throw new Error('bukan bilangan: ' + t);
  return pct ? v / 100 : v;
}
function cekSederhana(t: string) { const m = t.match(/^−?(\d+)\/(\d+)$/); if (m) assert.equal(gcd(+m[1], +m[2]), 1, 'belum paling sederhana: ' + t); }
/** Notasi ilmiah dari bilangan positif, dihitung sendiri. */
function sciT(x: number): string {
  let e = Math.floor(Math.log10(x)), m = x / 10 ** e;
  if (m >= 9.9999999) { e++; m /= 10; } if (m < 1) { e--; m *= 10; }
  return String(Number(m.toFixed(8))).replace('.', ',') + ' × 10' + supT(e);
}
/** Bentuk aljabar sebagai fungsi; perkalian tersirat (2x, 3(x + 1), x(x − 4)) dan ² didukung. */
function fungsi(e: string, v = 'x'): (x: number) => number {
  let js = e.replace(/−/g, '-').replace(/([a-z])²/g, '($1*$1)').replace(/\./g, '');
  js = js.replace(new RegExp('(\\d)(' + v + '|\\()', 'g'), '$1*$2').replace(new RegExp('(' + v + '|\\))(\\(|' + v + ')', 'g'), '$1*$2').replace(new RegExp('(\\d)(' + v + '|\\()', 'g'), '$1*$2');
  assert.ok(new RegExp('^[\\d\\s+\\-*/()' + v + ']+$').test(js), 'bentuk aneh: ' + e + ' -> ' + js);
  return Function(v, 'return (' + js + ')') as (x: number) => number;
}
const samaF = (a: string, b: string, v = 'x') => { const f = fungsi(a, v), g = fungsi(b, v); return [-3, -1, 0, 2, 5, 7].every((x) => dekat(f(x), g(x))); };
/** ax + b sebagai teks, ditulis sendiri. */
function linT(a: number, b: number, v = 'x'): string {
  const s = a === 0 ? '' : a === 1 ? v : a === -1 ? '−' + v : fmt(a) + v;
  if (!s) return fmt(b);
  return b ? s + (b > 0 ? ' + ' : ' − ') + fmt(Math.abs(b)) : s;
}
const KL = (x: number, y: number) => '(' + fmt(x) + ', ' + fmt(y) + ')';
const pec = (n: number, d: number) => { const g = gcd(n, d); return d / g === 1 ? fmt(n / g) : (n < 0 ? '−' : '') + Math.abs(n / g) + '/' + d / g; };
const cocokPtd = (v: number, t: string, c: number) => (t === '<' ? v < c : t === '>' ? v > c : t === '≤' ? v <= c : v >= c);
const BALIKT: Record<string, string> = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' };
const desT = (x: number) => String(Number(x.toFixed(6))).replace('.', ',');
/** Desimal n/d dengan k angka di belakang koma (dipotong), dengan pembagian bersusun sendiri. */
const bagiBersusun = (n: number, d: number, k: number) => { let s = Math.floor(n / d) + ',', r = n % d; for (let i = 0; i < k; i++) { r *= 10; s += Math.floor(r / d); r %= d; } return s; };
const berulangT = (d: number) => { let x = d; while (x % 2 === 0) x /= 2; while (x % 5 === 0) x /= 5; return x !== 1; };
// Tabel jawaban yang ditulis terpisah dari mesin
const PERB: Record<string, string> = { 'banyak pekerja dan lama pekerjaan selesai': 'berbalik', 'banyak buku yang dibeli dan harga totalnya': 'senilai', 'kecepatan kendaraan dan waktu tempuh': 'berbalik', 'jarak tempuh mobil dan bensin yang dipakai': 'senilai', 'banyak anak yang berbagi kue dan bagian setiap anak': 'berbalik', 'banyak keran yang dibuka dan waktu mengisi bak': 'berbalik', 'banyak kue yang dibuat dan tepung yang diperlukan': 'senilai', 'lama menabung dengan setoran tetap dan jumlah tabungan': 'senilai', 'banyak ayam dan lama persediaan pakan habis': 'berbalik' };
const DADU: Record<string, number[]> = { 'bilangan prima': [2, 3, 5], 'bilangan lebih dari 4': [5, 6], 'kelipatan 3': [3, 6], 'bilangan genap': [2, 4, 6], 'angka 6': [6], 'bilangan kurang dari 5': [1, 2, 3, 4], 'bilangan ganjil': [1, 3, 5], 'faktor dari 6': [1, 2, 3, 6] };
const SEGI: Record<string, number> = { segitiga: 3, 'segi empat': 4, 'segi lima': 5, 'segi enam': 6, 'segi tujuh': 7, 'segi delapan': 8, 'segi sembilan': 9, 'segi sepuluh': 10 };
const ANGIN: Record<string, number> = { utara: 0, 'timur laut': 45, timur: 90, tenggara: 135, selatan: 180, 'barat daya': 225, barat: 270, 'barat laut': 315 };
const HASIL: Record<string, number> = { 'dua dadu dilempar bersamaan': 36, 'satu koin dan satu dadu dilempar bersamaan': 12, 'dua koin dilempar bersamaan': 4, 'tiga koin dilempar bersamaan': 8, 'satu dadu dilempar dan satu jarum putar 4 warna diputar': 24, 'dua jarum putar 3 warna diputar': 9 };
const bear = (d: number) => String(((d % 360) + 360) % 360).padStart(3, '0') + '°';
const rataT = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const jangkT = (xs: number[]) => Math.max(...xs) - Math.min(...xs);
const piT = (p: string) => (p.includes('22/7') ? 22 / 7 : 3.14);
const bulatPi = (x: number) => { assert.ok(Math.abs(x - Math.round(x)) < 1e-6, 'hasil π tidak bulat ' + x); return Math.round(x); };
/** Bagian sebelum "?" berisi persamaan; ambil ruas kiri, tanda, dan ruas kanan. */
const ptd = (s: string) => { const m = s.match(/^(.+) ([<>≤≥]) (−?\d+)$/)!; return { f: fungsi(m[1]), t: m[2], c: num(m[3]) }; };

function hitungUlang(q: Soal): number | string | null {
  const p = q.prompt, v = V(q), lbl = q.choices.map((c) => c.label);
  let m: RegExpMatchArray | null;
  switch (q.kind) {
    // ---------- Bilangan ----------
    case 'keIlmiah': case 'kecilIlmiah': return sciT(num(p.match(/Tulis (\S+) dalam/)![1]));
    case 'dariIlmiah': return Math.round(nilai(p.match(/Tulis (.+) sebagai/)![1]));
    case 'ilmiahTerbesar': case 'ilmiahTerkecil': { const xs = p.split('? ')[1].split(';').map((x) => x.trim()); const vs = xs.map(nilai); const i = vs.indexOf(q.kind === 'ilmiahTerbesar' ? Math.max(...vs) : Math.min(...vs)); return xs[i]; }
    case 'kaliIlmiah': { const t = [...p.matchAll(/\((\d) × 10([⁰¹²³⁴⁵⁶⁷⁸⁹]+)\)/g)]; return sciT(+t[0][1] * +t[1][1] * 10 ** (dariSup(t[0][2]) + dariSup(t[1][2]))); }
    case 'kaliPangkat': case 'bagiPangkat': { m = p.match(/(\(−?\d+\)|\d+)([⁰¹²³⁴⁵⁶⁷⁸⁹]+) [×:] (\(−?\d+\)|\d+)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/)!; assert.equal(m[1], m[3]); return m[1] + supT(dariSup(m[2]) + (q.kind === 'kaliPangkat' ? 1 : -1) * dariSup(m[4])); }
    case 'pangkatNol': { m = p.match(/^(\(−?\d+\)|[\d.]+)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)(?: : (\(−?\d+\)|[\d.]+)([⁰¹²³⁴⁵⁶⁷⁸⁹]+))? = \?$/)!; if (m[3]) assert.ok(m[1] === m[3] && m[2] === m[4]); else assert.equal(m[2], '⁰'); return 1; }
    case 'nilaiPangkat': { m = p.match(/^(\d+)([⁰¹²³⁴⁵⁶⁷⁸⁹]+) ([×:]) (\d+)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/)!; return (+m[1]) ** (dariSup(m[2]) + (m[3] === '×' ? 1 : -1) * dariSup(m[5])); }
    case 'aljabarPangkat': { m = p.match(/(\d*)([a-z])([⁰¹²³⁴⁵⁶⁷⁸⁹]+) × (\d*)([a-z])([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/)!; const k = (+m[1] || 1) * (+m[4] || 1); return (k === 1 ? '' : k) + m[2] + supT(dariSup(m[3]) + dariSup(m[6])); }
    case 'naikPersen': case 'turunPersen': { const [P0, pct] = angka(p); return (P0 * (100 + (q.kind === 'naikPersen' ? pct : -pct))) / 100; }
    case 'persenPerubahan': { const [O, N] = angka(p); return (Math.abs(N - O) * 100) / O; }
    case 'pengaliPersen': { const [pct] = angka(p); return desT((100 + (p.startsWith('Naik') ? pct : -pct)) / 100); }
    case 'diskon': { const [P0, pct] = angka(p); return (P0 * (100 - pct)) / 100; }
    case 'diskonGanda': { const [P0, a, b] = angka(p); return (P0 * (100 - a) * (100 - b)) / 10000; }
    case 'pajak': { const [P0, pct] = angka(p); return (P0 * (100 + pct)) / 100; }
    case 'untungRp': case 'rugiRp': { const [n, beli, hj] = angka(p); assert.equal(n * hj > beli, q.kind === 'untungRp'); return Math.abs(n * hj - beli); }
    case 'persenUntung': case 'persenRugi': { const [b, j] = angka(p); return (Math.abs(j - b) * 100) / b; }
    case 'bungaTunggal': case 'saldoAkhir': { const [M, b, n] = angka(p); const bunga = (M * b * n) / 1200; return q.kind === 'saldoAkhir' ? M + bunga : bunga; }
    case 'anggaran': { const [U, p1, p2] = angka(p); return (U * (100 - p1 - p2)) / 100; }
    case 'cicilan': { const [H, dp, n] = angka(p); return (H * (100 - dp)) / 100 / n; }
    case 'jenisPerbandingan': return PERB[p.match(/antara (.+) termasuk/)![1]];
    case 'balikPekerja': case 'balikKecepatan': case 'balikPakan': { const [a, d, b] = angka(p); return (a * d) / b; }
    case 'apBesar': { const [N, ap] = angka(p); return Number(N.toPrecision(ap)); }
    case 'apKecil': { m = p.match(/Bulatkan 0,(\d+) sampai (\d) angka/)!; const ds = m[1], ap = +m[2], nol = ds.match(/^0*/)![0].length, tempat = nol + ap, q2 = Math.round(Number(ds) / 10 ** (ds.length - tempat)); assert.equal(String(q2).length, ap); return '0,' + String(q2).padStart(tempat, '0'); }
    case 'berulangKePec': { const d = p.match(/berulang (\S+)…/)![1], [n, dd] = String(q.answer).split('/').map(Number); assert.equal(bagiBersusun(n, dd, d.length - 2), d); for (const c of lbl) if (c !== q.answer) { const [a, b] = c.split('/').map(Number); assert.notEqual(bagiBersusun(a, b, d.length - 2), d, 'dua pilihan cocok: ' + p); } return q.answer; }
    case 'pecKeBerulang': { m = p.match(/Ubah (\d+)\/(\d+)/)!; const L = String(q.answer).replace('…', ''); return bagiBersusun(+m[1], +m[2], L.length - 2) + '…'; }
    case 'manaBerulang': { const ok = lbl.filter((c) => { const [a, b] = c.split('/').map(Number); return berulangT(b / gcd(a, b)); }); assert.equal(ok.length, 1); return ok[0]; }
    // ---------- Aljabar ----------
    case 'fungsiAtau': { const n = (v.a as string[]).map((_, i) => (v.pasang as number[][]).filter((x) => x[0] === i).length); return n.every((x) => x === 1) ? 'fungsi' : n.some((x) => x > 1) ? 'ganda' : 'kosong'; }
    case 'rangeFungsi': { const xs = [...new Set((v.pasang as number[][]).map((x) => +v.b[x[1]]))].sort((a, b) => a - b); return '{' + xs.map(fmt).join(', ') + '}'; }
    case 'pasanganBerurutan': { m = p.match(/f\(x\) = (.+) dengan domain \{(.+)\}/)!; const f = fungsi(m[1]); return '{' + m[2].split(', ').map(num).map((x) => KL(x, f(x))).join(', ') + '}'; }
    case 'namaHimpunan': return p.includes('himpunan A') ? 'domain' : 'kodomain';
    case 'nilaiF': { m = p.match(/f\(x\) = (.+)\. Berapa f\((−?\d+)\)/)!; return fungsi(m[1])(num(m[2])); }
    case 'cariX': { m = p.match(/f\(x\) = (.+)\. Jika f\(p\) = (−?\d+)/)!; const f = fungsi(m[1]), a = f(1) - f(0); return (num(m[2]) - f(0)) / a; }
    case 'tabelF': { m = p.match(/f\(x\) = (.+)\. Berapa/)!; const k = (v.baris[1] as string[]).indexOf('?'); return fungsi(m[1])(num(v.baris[0][k])); }
    case 'rumusTabel': { const xs = (v.baris[0] as string[]).slice(1).map(num), ys = (v.baris[1] as string[]).slice(1).map(num), a = ys[1] - ys[0]; ys.forEach((y, i) => assert.equal(y, a * xs[i] + ys[0] - a * xs[0])); return 'f(x) = ' + linT(a, ys[0] - a * xs[0]); }
    case 'potongY': return KL(0, v.garis[0].c);
    case 'gradienGrafik': { const g = v.garis[0]; cekSederhana(String(q.answer).replace('−', '')); assert.ok(dekat(nilai(String(q.answer)), g.p / g.q)); return q.answer; }
    case 'persamaanGrafik': { const g = v.garis[0]; assert.equal(g.q, 1); return 'y = ' + linT(g.p, g.c); }
    case 'gradienRumus': { const f = fungsi(p.match(/y = (.+)\?/)![1]); return fmt(f(1) - f(0)); }
    case 'titikPadaGaris': { const f = fungsi(p.match(/y = (.+)\?/)![1]); const ok = lbl.filter((c) => { const [x, y] = c.slice(1, -1).split(', ').map(num); return f(x) === y; }); assert.equal(ok.length, 1, 'tepat satu titik pada garis'); return ok[0]; }
    case 'jenisTabel': { const ys = (v.baris[1] as string[]).slice(1).map(num), d = ys.slice(1).map((y, i) => y - ys[i]); return new Set(d).size === 1 ? 'linear' : 'tak'; }
    case 'manaLinear': case 'manaTakLinear': { const lin = (c: string) => !/²|ˣ|\/x/.test(c); const ok = lbl.filter((c) => lin(c) === (q.kind === 'manaLinear')); assert.equal(ok.length, 1); return ok[0]; }
    case 'jenisGrafik': return v.garis ? 'linear' : 'tak';
    case 'nilaiKuadrat': { m = p.match(/f\(x\) = (.+)\. Berapa f\((−?\d+)\)/)!; return fungsi(m[1])(num(m[2])); }
    case 'selesaikanPtd': { const { f, t, c } = ptd(p.split(': ')[1]), a = f(1) - f(0), b = f(0); return 'x ' + (a < 0 ? BALIKT[t] : t) + ' ' + fmt((c - b) / a); }
    case 'garisPtd': return 'x ' + v.tanda + ' ' + fmt(v.v);
    case 'bulatTerkecil': case 'bulatTerbesar': { const { f, t, c } = ptd(p.match(/memenuhi (.+) adalah/)![1]); const ok = Array.from({ length: 201 }, (_, i) => i - 100).filter((x) => cocokPtd(f(x), t, c)); return q.kind === 'bulatTerkecil' ? Math.min(...ok) : Math.max(...ok); }
    case 'ceritaPtd': { const [B, k, U] = angka(p); return Math.floor((U - B) / k); }
    case 'ujiPtd': { const { f, t, c } = ptd(p.match(/penyelesaian (.+)\?/)![1]); const ok = q.choices.filter((x) => cocokPtd(f(Number(x.v)), t, c)); assert.equal(ok.length, 1); return ok[0].v; }
    case 'faktorkan': case 'faktorkanX': {
      const soal = p.split(': ')[1], kf = (s: string) => s.match(/^(\d*)(x|a|y)?\(/);
      const vv = (soal.match(/[a-z]/) || ['x'])[0], koef = soal.split(/ [+−] /).map((t) => parseInt(t.replace('−', '')) || 1);
      const g = koef.reduce(gcd), ans = String(q.answer), mm = kf(ans)!;
      assert.ok(samaF(ans, soal, vv), 'jawaban tidak setara: ' + ans + ' vs ' + soal);
      assert.equal(+(mm[1] || 1), g, 'belum sepenuhnya: ' + ans);
      if (q.kind === 'faktorkanX') assert.equal(mm[2], vv);
      for (const c of lbl) if (c !== ans) { const m2 = kf(c); assert.ok(!samaF(c, soal, vv) || +(m2?.[1] || 1) < +(mm[1] || 1) || (q.kind === 'faktorkanX' && !m2?.[2]), 'pengecoh juga benar: ' + c); }
      return null;
    }
    case 'jabarkan': { const soal = p.split(': ')[1]; assert.ok(samaF(String(q.answer), soal)); assert.match(String(q.answer), /^−?\d*x( [+−] \d+)?$/); for (const c of lbl) if (c !== q.answer) assert.ok(!samaF(c, soal), 'pengecoh setara: ' + c); return null; }
    case 'fpbSuku': { m = p.match(/dari (\d+)x(²?) dan (\d+)x/)!; const g = gcd(+m[1], +m[3]); return (g === 1 ? '' : g) + 'x'; }
    case 'rumusCerita': { const [B, k] = angka(p); return 'y = ' + linT(p.includes('berkurang') ? -k : k, B); }
    case 'artiAngka': { m = p.match(/y = ([\d.]+)x \+ ([\d.]+),.*arti ([\d.]+)\?/)!; return m[3] === m[2] ? 'awal' : 'per'; }
    case 'potongGrafik': { const [A, B] = v.garis; return (A.tetap - B.tetap) / (B.per - A.per); }
    // ---------- Pengukuran ----------
    case 'lpPrisma': case 'lpJaring': case 'lpSelimut': { const { a, b, c, t } = v; assert.equal(a * a + b * b, c * c); return (a + b + c) * t + (q.kind === 'lpSelimut' ? 0 : a * b); }
    case 'vPrisma': case 'vPrismaLiter': { assert.equal(v.satuan, q.kind === 'vPrisma' ? 'cm' : 'dm'); return (v.a * v.b * v.t) / 2; }
    case 'vDariAlas': { const [L, t] = angka(p); return L * t; }
    case 'tinggiDariV': { const [Vv, L] = angka(p); return Vv / L; }
    case 'lpTabung': case 'selimutTabung': case 'alasTabung': { const r = v.r ?? v.d / 2, t = v.t, pi = piT(p); return bulatPi(q.kind === 'lpTabung' ? 2 * pi * r * (r + t) : q.kind === 'selimutTabung' ? 2 * pi * r * t : pi * r * r); }
    case 'vTabung': case 'vTabungLiter': { const r = v.r ?? v.d / 2; assert.equal(v.satuan, q.kind === 'vTabung' ? 'cm' : 'dm'); return bulatPi(piT(p) * r * r * v.t); }
    case 'tinggiTabung': { const [Vv, r] = angka(p); return bulatPi(Vv / (piT(p) * r * r)); }
    case 'faktorVolume': return angka(p)[0] ** 3;
    case 'faktorLuas': return angka(p)[0] ** 2;
    case 'nilaiKeliling': { const [K, k] = angka(p); return K * k; }
    case 'nilaiVolume': case 'nilaiLuas': { const [A0, k] = angka(p); return A0 * k ** (q.kind === 'nilaiVolume' ? 3 : 2); }
    case 'milKeKm': return (angka(p)[0] * 8) / 5;
    case 'kmKeMil': return (angka(p)[0] * 5) / 8;
    case 'lebihJauh': { const [mil, km] = angka(p); return mil * 1.6 > km ? 'mil' : mil * 1.6 < km ? 'km' : 'sama'; }
    case 'eulerCari': { const g = (w: string) => { const r = p.match(new RegExp('(\\d+) ' + w)); return r ? +r[1] : null; }; const S = g('sisi'), T = g('titik sudut'), R = g('rusuk'); return S === null ? 2 - T! + R! : T === null ? 2 - S + R! : S + T - 2; }
    case 'eulerBangun': { m = p.match(/banyak (sisi|titik sudut|rusuk) (prisma|limas) (.+)\?/)!; const n = SEGI[m[3]], pr = m[2] === 'prisma'; return m[1] === 'sisi' ? n + (pr ? 2 : 1) : m[1] === 'rusuk' ? (pr ? 3 : 2) * n : pr ? 2 * n : n + 1; }
    case 'eulerCek': { const [S, T, R] = angka(p); return S + T - R === 2 ? 'ya' : 'tidak'; }
    // ---------- Geometri ----------
    case 'faktorSkala': assert.ok(dekat(v.b[0] / v.a[0], v.b[1] / v.a[1])); assert.ok(dekat(nilai(String(q.answer)), v.b[0] / v.a[0])); return q.answer;
    case 'sisiSebangun': { assert.ok(dekat(v.b[0] / v.a[0], v.b[1] / v.a[1])); const L = [...v.la, ...v.lb] as string[], i = L.indexOf('?'); [...v.a, ...v.b].forEach((x: number, k: number) => { if (k !== i) assert.equal(numL(L[k]), x); }); return [...v.a, ...v.b][i]; }
    case 'cekSebangun': { const [a, b, c, d] = angka(p.replace(/ × /g, ' ')); return c * b === d * a ? 'ya' : 'tidak'; }
    case 'bayangan': { const [t1, s1, s2] = angka(p); return (t1 * s2) / s1; }
    case 'bersarang': { const [ad, db, de] = [v.ad, v.db, v.de].map((x: string) => numL(x)); return (de * (ad + db)) / ad; }
    case 'sudutSebangun': case 'sudutKongruen': { m = p.match(/∠A = (\d+)°,? dan ∠B = (\d+)°/)!; const s = [+m[1], +m[2], 180 - +m[1] - +m[2]], nm = q.kind === 'sudutSebangun' ? p.match(/dengan segitiga (\w{3})/)![1] : p.match(/≅ Δ(\w{3})/)![1], t = p.match(/derajat ∠(\w)\?/)![1]; return s[nm.indexOf(t)]; }
    case 'fotoSebangun': { const [w, h, W] = angka(p.replace(/ × /g, ' ')); return (h * W) / w; }
    case 'pasanganSisi': case 'pasanganSudut': { const N = p.match(/≅ Δ(\w{3})/)![1], t = q.kind === 'pasanganSisi' ? p.match(/dengan (\w\w) adalah/)![1] : p.match(/dengan ∠(\w) adalah/)![1]; const map = t.split('').map((c) => N['ABC'.indexOf(c)]).join(''); return q.kind === 'pasanganSisi' ? map : '∠' + map; }
    case 'sisiKongruen': { const N = p.match(/≅ Δ(\w{3})/)![1], [ab, bc, ac] = angka(p.split('dengan')[1]), t = p.match(/panjang (\w\w)\?/)![1]; const k = t.split('').map((c) => N.indexOf(c)).sort().join(''); return { '01': ab, '12': bc, '02': ac }[k]!; }
    case 'syaratKongruen': { const s = v.tampilS.filter(Boolean).length, u = v.tampilU.filter(Boolean).length; if (s === 3) return 'sss'; if (u === 3) return 'tidak'; if (s === 2 && u === 1) { const i = v.tampilU.indexOf(true); assert.ok(v.tampilS[i] && v.tampilS[(i + 2) % 3]); return 'sas'; } assert.ok(s === 1 && u === 2); const j = v.tampilS.indexOf(true); assert.ok(v.tampilU[j] && v.tampilU[(j + 1) % 3]); return 'asa'; }
    case 'sudutLuar': return numL(v.a) + numL(v.b);
    case 'dalamDariLuar': return numL(v.luar) - numL(v.a);
    case 'aljabarSudut': { const ks = [...p.matchAll(/(\d*)x°/g)].map((x) => +(x[1] || 1)); return 180 / ks.reduce((a, b) => a + b, 0); }
    case 'bacaBearing': { const lancip = numL(v.label); const s = v.sudut; assert.equal(v.acuan === 'U' ? Math.min(s, 360 - s) : Math.abs(180 - s), lancip); return bear(s); }
    case 'mataAngin': return bear(ANGIN[p.match(/Arah (.+) sama/)![1]]);
    case 'bearingBalik': return bear(num(p.match(/adalah (\d+)°/)![1]) + 180);
    case 'bayanganTitik': { const [x, y, a, b] = angka(p); return KL(x + a, y + b); }
    case 'cariVektor': return 'T(' + fmt(v.ke[0] - v.dari[0]) + ', ' + fmt(v.ke[1] - v.dari[1]) + ')';
    case 'titikAsal': { const [a, b, x, y] = angka(p); return KL(x - a, y - b); }
    // ---------- Data ----------
    case 'populasi': case 'sampel': { const [N, n] = angka(p); const lab = q.choices.find((c) => c.v === q.answer)!.label; assert.ok(lab.includes(String(q.kind === 'populasi' ? N : n))); assert.ok(N > n); return q.kind === 'populasi' ? 'pop' : 'sampel'; }
    case 'sampelBaik': { const ok = lbl.filter((c) => c.includes('acak')); assert.equal(ok.length, 1); return q.choices.find((c) => c.label === ok[0])!.v; }
    case 'perkiraanPopulasi': { const [n, k, N] = angka(p); return (k * N) / n; }
    case 'sudutSektor': case 'batangKeSudut': { const kat = p.match(/juring (.+)\?/)![1]; const L: string[] = q.kind === 'sudutSektor' ? v.baris[0].slice(1) : v.kategori, f: number[] = q.kind === 'sudutSektor' ? v.baris[1].slice(1).map(Number) : v.seri[0].ns; return (f[L.indexOf(kat)] * 360) / f.reduce((a, b) => a + b, 0); }
    case 'dariSudut': { const N = angka(p)[0], kat = p.match(/memilih (.+)\?/)![1], b = (v.bagian as { label: string; sudut: number }[]); assert.equal(b.reduce((a, x) => a + x.sudut, 0), 360); return (b.find((x) => x.label === kat)!.sudut * N) / 360; }
    case 'persenSudut': return angka(p)[0] / 3.6;
    case 'bandingRata': case 'bandingJangkauan': case 'konsisten': { const A = v.baris[0].slice(1).map(Number), B = v.baris[1].slice(1).map(Number), f = q.kind === 'bandingRata' ? rataT : jangkT, a = f(A), b = f(B); if (q.kind === 'konsisten') return a < b ? 'A' : 'B'; return a > b ? 'A' : a < b ? 'B' : 'sama'; }
    case 'selisihRata': return Math.abs(rataT(v.baris[0].slice(1).map(Number)) - rataT(v.baris[1].slice(1).map(Number)));
    case 'frekRelatif': { m = p.match(/dilempar (\d+) kali .* sebanyak (\d+) kali/)!; const N = +m[1], k = +m[2]; cekSederhana(String(q.answer)); assert.ok(dekat(nilai(String(q.answer)), k / N)); return q.answer; }
    case 'harapanKantong': { const [m1, b, n] = angka(p); return (n * m1) / (m1 + b); }
    case 'harapanDadu': { const n = angka(p)[0], kej = p.match(/muncul (.+)\?/)![1]; return (n * DADU[kej].length) / 6; }
    case 'perkiraanPeluang': { const w = p.match(/warna (\w+)\./)![1], i = (v.baris[0] as string[]).findIndex((x) => x.toLowerCase() === w), f = Number(v.baris[1][i]), N = (v.baris[1] as string[]).slice(1).reduce((a, x) => a + Number(x), 0); cekSederhana(String(q.answer)); assert.ok(dekat(nilai(String(q.answer)), f / N)); return q.answer; }
    case 'banyakHasil': return HASIL[p.match(/jika (.+)\?/)![1]];
    case 'peluangDuaDadu': { const t = p.match(/dadunya (.+)\?/)![1]; let n = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) { const s = a + b; const S = angka(t)[0]; if (t.startsWith('lebih') ? s > S : t.startsWith('kurang') ? s < S : s === S) n++; } return pec(n, 36); }
    case 'peluangKoinDadu': return pec(DADU[p.match(/(?:gambar|angka) dan (.+)\?/)![1]].length, 12);
    case 'peluangKoin': { const k = p.startsWith('Tiga') ? 3 : 2; let n = 0; for (let i = 0; i < 2 ** k; i++) { const g = i.toString(2).split('').filter((c) => c === '1').length; if (p.includes('paling sedikit satu gambar') ? g >= 1 : p.includes('tepat satu gambar') ? g === 1 : g === 0) n++; } return pec(n, 2 ** k); }
    case 'bdTerbesar': case 'bdTerkecil': case 'bdMedian': case 'bdModus': case 'bdJangkauan': case 'bdLebihDari': {
      const xs = (v.batang as number[]).flatMap((b, i) => (v.daun[i] as number[]).map((d) => b * 10 + d)).sort((a, b) => a - b);
      for (const d of v.daun as number[][]) assert.deepEqual(d, [...d].sort((a, b) => a - b), 'daun harus urut');
      if (q.kind === 'bdTerbesar') return xs[xs.length - 1];
      if (q.kind === 'bdTerkecil') return xs[0];
      if (q.kind === 'bdMedian') { assert.equal(xs.length % 2, 1); return xs[(xs.length - 1) / 2]; }
      if (q.kind === 'bdJangkauan') return xs[xs.length - 1] - xs[0];
      if (q.kind === 'bdLebihDari') { const g = angka(p)[0]; return xs.filter((x) => x > g).length; }
      const h = new Map<number, number>(); xs.forEach((x) => h.set(x, (h.get(x) ?? 0) + 1)); const mx = Math.max(...h.values()), mo = [...h].filter(([, c]) => c === mx); assert.equal(mo.length, 1, 'modus harus tunggal'); return mo[0][0];
    }
    case 'komplemenDes': case 'tigaKejadian': { const xs = angka(p); return desT(1 - xs.reduce((a, b) => a + b, 0)); }
    case 'komplemenPec': { m = p.match(/adalah (\d+)\/(\d+)/)!; return pec(+m[2] - +m[1], +m[2]); }
    case 'komplemenPersen': return 100 - angka(p)[0];
  }
  throw new Error('jenis soal belum diuji: ' + q.kind);
}

const ZONA5 = E.zonaPulau(5);
const NODES5 = E.NODES.filter((n) => E.ZONA_BY[n.zona].pulau === 5);
/** Jenis soal yang pilihannya bilangan (notasi ilmiah, pecahan, desimal, persen): nilainya harus berbeda semua. */
const NILAI_KIND = /^(keIlmiah|kecilIlmiah|ilmiahTerbesar|ilmiahTerkecil|kaliIlmiah|pengaliPersen|apKecil|berulangKePec|manaBerulang|gradienGrafik|gradienRumus|faktorSkala|frekRelatif|perkiraanPeluang|peluangDuaDadu|peluangKoinDadu|peluangKoin|komplemenDes|komplemenPec|tigaKejadian)$/;

for (const node of NODES5) {
  test('Pulau 5: kunci, pilihan, petunjuk, gambar: ' + node.title, () => {
    const jenis = new Set<string>();
    for (let i = 0; i < 1500; i++) {
      const q = E.soal(node.id);
      jenis.add(q.kind);
      assert.equal(q.node, node.id);
      let h: number | string | null;
      try { h = hitungUlang(q); } catch (e) { throw new Error(q.kind + ': ' + q.prompt + ' | ' + q.choices.map((c) => c.label).join(' / ') + ' :: ' + (e as Error).message); }
      if (h !== null) assert.equal(q.answer, h, q.kind + ': ' + q.prompt);
      const vs = q.choices.map((c) => c.v);
      assert.equal(new Set(vs).size, vs.length, 'pilihan kembar: ' + q.prompt + ' ' + vs.join('|'));
      assert.equal(new Set(q.choices.map((c) => c.label)).size, vs.length, 'label kembar: ' + q.prompt);
      assert.equal(vs.filter((x) => x === q.answer).length, 1, 'jawaban harus ada tepat satu: ' + q.prompt);
      assert.ok(q.choices.length >= 2 && q.choices.length <= 4, 'banyak pilihan: ' + q.prompt);
      assert.ok(vs.every((x) => typeof x !== 'number' || (Number.isInteger(x) && Math.abs(x) <= 10000000)), 'pilihan di luar jangkauan: ' + q.prompt + ' ' + vs.join('|'));
      if (NILAI_KIND.test(q.kind)) { const nv = q.choices.map((c) => nilai(String(c.v))); assert.equal(new Set(nv.map((x) => x.toPrecision(9))).size, nv.length, 'dua pilihan bernilai sama: ' + q.prompt + ' ' + vs.join('|')); }
      assert.ok(q.choices.every((c) => c.v === q.answer || c.why), 'pengecoh tanpa penjelasan: ' + q.prompt);
      assert.ok(q.choices.every((c) => c.v !== q.answer || c.why == null), 'jawaban benar tidak perlu penjelasan salah');
      assert.equal(q.hints.length, 5);
      assert.match(q.hints[4], /Sekarang coba soalmu\.$/, 'petunjuk 5 harus contoh kembar');
      const semua = q.prompt + (q.say || '') + q.hints.join('') + q.choices.map((c) => c.label + (c.why || '')).join('');
      assert.ok(!/undefined|NaN|\[object|null|Infinity|--|\+ −|− −(?!\()/.test(semua), 'teks rusak: ' + q.prompt + ' | ' + semua.slice(0, 300));
      assert.ok(q.hintVisual, 'gambar bantu wajib ada');
      // Petunjuk 1 sampai 4 tidak membocorkan jawaban.
      const ansLabel = q.choices.find((c) => c.v === q.answer)!.label;
      if (typeof q.answer === 'number') {
        for (const bentuk of new Set([String(q.answer), fmt(q.answer)])) {
          const re = new RegExp('(=|jadi|adalah|sampai di|menjadi|hasilnya)\\s*(Rp)?' + bentuk.replace(/[.\-−]/g, '\\$&') + '(?![\\d.,]*\\d)');
          for (let k = 0; k < 4; k++) assert.ok(!re.test(q.hints[k]), 'petunjuk ' + (k + 1) + ' membocorkan: ' + q.prompt + ' | ' + q.hints[k]);
        }
      } else if (!q.prompt.toLowerCase().includes(ansLabel.toLowerCase())) {
        const ada = (t: string, l: string) => new RegExp('(^|[^\\p{L}\\d/,])' + l.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\p{L}\\d/,])', 'iu').test(t);
        for (let k = 0; k < 4; k++) {
          const sebutSemua = q.choices.some((c) => c.v !== q.answer && ada(q.hints[k], c.label));
          assert.ok(!ada(q.hints[k], ansLabel) || sebutSemua, 'petunjuk ' + (k + 1) + ' menyebut jawaban "' + ansLabel + '": ' + q.prompt + ' | ' + q.hints[k]);
        }
      }
      for (const g of [q.visual, q.hintVisual, ...q.choices.map((c) => c.gambar)]) {
        if (!g) continue;
        const s = G.visual(g);
        assert.ok(s.startsWith('<svg') && s.endsWith('</svg>') && !/undefined|NaN|Infinity/.test(s), 'gambar rusak ' + g.type + ': ' + q.prompt + ' ' + s.slice(0, 200));
        const w = Number(s.match(/viewBox="0 0 ([\d.]+) /)?.[1]);
        assert.ok(w > 0 && w <= 400, 'gambar terlalu lebar untuk ponsel (' + w + '): ' + g.type);
      }
      // Gambar soal tidak boleh menuliskan jawaban yang ditanyakan.
      if (q.kind === 'sisiSebangun') assert.ok([...V(q).la, ...V(q).lb].includes('?'));
      if (q.kind === 'sudutLuar') assert.equal(V(q).luar, '?');
      if (q.kind === 'dalamDariLuar') assert.equal(V(q).b, '?');
      if (q.kind === 'bersarang') assert.equal(V(q).bc, '?');
      if (q.kind === 'tabelF') assert.ok((V(q).baris[1] as string[]).includes('?'));
      if (q.kind === 'bacaBearing') assert.notEqual(V(q).label, q.answer);
    }
    assert.ok(jenis.size >= 2, 'variasi jenis soal terlalu sedikit di ' + node.id);
  });
}

test('Pulau 5: alat bilangan', () => {
  assert.equal(P.sup(-4), '⁻⁴'); assert.equal(P.sci('4,5', 6), '4,5 × 10⁶');
  for (const [t, x] of [['4,5 × 10⁶', 4500000], ['3,2 × 10⁻⁴', 0.00032], ['−3/2', -1.5], ['25%', 0.25]] as [string, number][]) assert.ok(dekat(P.nilaiS(t), x), t);
  assert.equal(P.pecI(3, 2), '3/2'); assert.equal(P.pecI(-4, 2), '−2'); assert.equal(P.pecI(2, -6), '−1/3');
  assert.equal(P.ulang(5, 11, 6), '0,454545'); assert.equal(P.ulang(1, 6, 4), '0,1666');
  assert.equal(P.garisL(-1, 2, 3), 'y = −1/2x + 3'); assert.equal(P.garisL(2, 1, -1), 'y = 2x − 1');
  assert.equal(P.piKali(49, '22/7'), 154); assert.equal(P.piKali(100, '3,14'), 314); assert.equal(P.piKali(3, '3,14'), null);
  assert.equal(P.bearingL(-30), '330°'); assert.equal(P.bearingL(405), '045°');
  for (const n of [3, 4, 5, 6, 8]) for (const j of ['prisma', 'limas'] as const) { const u = P.unsurBangun(j, n); assert.equal(u.S + u.T - u.R, 2); }
  for (const [a, b, c] of P.TRIPEL) assert.equal(a * a + b * b, c * c);
});

test('Pulau 5: setiap zona punya level terdaftar dan syarat bonus yang benar', () => {
  assert.equal(ZONA5.length, 5);
  for (const z of ZONA5) {
    for (const id of [...z.main, ...z.bonus, ...z.seq]) assert.equal(E.NODE[id].zona, z.id, id);
    assert.equal(new Set(z.seq).size, z.main.length + z.bonus.length);
    for (const b of z.bonus) { assert.ok(E.NODE[b].bonus); assert.ok(z.syarat[b] && z.main.includes(z.syarat[b]!)); assert.ok(z.seq.indexOf(b) > z.seq.indexOf(z.syarat[b]!)); }
  }
  assert.equal(E.NODES.length, E.ZONA.reduce((s, z) => s + z.seq.length, 0));
  assert.equal(new Set(E.NODES.map((n) => n.id)).size, E.NODES.length);
  assert.equal(NODES5.filter((n) => !n.bonus).length, 25);
  assert.equal(NODES5.filter((n) => n.bonus).length, 10);
  for (const n of NODES5) { assert.match(n.cam, /Cambridge|Stage/, 'kode Cambridge ' + n.id); assert.match(n.cp, /\S/); assert.match(n.rumah, /\S/); }
  // Judul tidak mengulang judul level Pulau 4.
  const judul4 = new Set(E.NODES.filter((n) => E.ZONA_BY[n.zona].pulau === 4).map((n) => n.title));
  for (const n of NODES5) assert.ok(!judul4.has(n.title), 'judul sama dengan Pulau 4: ' + n.title);
});

test('misi Paket Data Termurah: tabel, rumus, titik impas, rata-rata, dan saran', () => {
  for (let i = 0; i < 3000; i++) {
    const D = P.paketBaru(), A = (x: number) => D.F + D.a * x, B = (x: number) => D.b * x;
    assert.equal(A(D.impas), B(D.impas), 'titik impas');
    assert.ok(Number.isInteger(D.impas) && D.impas >= 3 && D.impas <= 8);
    assert.equal(D.pakai.length, 6); assert.equal(D.pakai.reduce((s, x) => s + x, 0), 6 * D.rata); assert.notEqual(D.rata, D.impas);
    const L = P.langkahPaket(D), J = Object.fromEntries(L.map((l) => [l.id, l.jawab]));
    assert.equal(J.a2, A(2)); assert.equal(J.b2, B(2)); assert.equal(J.a10, A(10)); assert.equal(J.b10, B(10));
    assert.equal(J.rumus, 'A(x) = ' + linT(D.a, D.F));
    assert.equal(J.impas, D.F / (D.b - D.a));
    assert.equal(J.rata, rataT(D.pakai));
    assert.equal(J.pilih, A(D.rata) < B(D.rata) ? 'Paket A' : 'Paket B');
    assert.equal(J.pilih === 'Paket B', D.rata < D.impas, 'di bawah titik impas, Paket B lebih murah');
    assert.equal(J.hemat, Math.abs(A(D.rata) - B(D.rata)));
    const rumus = L.find((l) => l.id === 'rumus')!;
    assert.equal(new Set(rumus.pilihan).size, 4); assert.ok(rumus.pilihan!.includes(J.rumus as string));
    for (const pil of rumus.pilihan!) if (pil !== J.rumus) { const f = fungsi(pil.split(' = ')[1]); assert.ok([1, 2, 5].some((x) => f(x) !== A(x)), 'rumus pengecoh juga benar: ' + pil); }
    for (const l of L) {
      assert.equal(l.hints.length, 5);
      assert.match(l.hints[4], /Sekarang coba soalmu\.$/);
      if (typeof l.jawab === 'number') for (let k = 0; k < 4; k++) assert.ok(!new RegExp('(=|jadi|adalah|menjadi)\\s*(Rp)?(' + l.jawab + '|' + fmt(l.jawab).replace(/\./g, '\\.') + ')(?![\\d.,]*\\d)').test(l.hints[k]), 'petunjuk misi membocorkan: ' + l.tanya + ' | ' + l.hints[k]);
      else for (let k = 0; k < 4; k++) assert.ok(!l.hints[k].includes(String(l.jawab)), 'petunjuk menyebut jawaban: ' + l.hints[k]);
      if (l.pilihan) assert.ok(l.pilihan.includes(String(l.jawab)));
      assert.ok(l.salah.every((s) => s.v !== l.jawab), 'pengecoh sama dengan jawaban: ' + l.id);
      assert.ok(!/undefined|NaN/.test(l.tanya + l.hints.join('')));
      if (typeof l.jawab === 'number') assert.ok(Number.isInteger(l.jawab) && l.jawab >= 0 && String(l.jawab).length <= 7, 'jawaban harus bisa diketik: ' + l.id);
    }
    const surat = P.suratPaket(D);
    assert.match(surat, new RegExp('Paket ' + (J.pilih as string).slice(-1) + ','));
    assert.ok(!/undefined|NaN/.test(surat));
    if (i < 200) { const s = G.visual({ type: 'grafikBiaya', xmaks: 10, ymaks: 70000, ystep: 10000, garis: [{ nama: 'A', tetap: D.F, per: D.a }, { nama: 'B', tetap: 0, per: D.b }], impas: D.impas, tanda: D.rata }); assert.ok(s.startsWith('<svg') && !/NaN|undefined/.test(s)); }
  }
});

test('gerbang Pulau 5: sepuluh soal dari lima zona Pulau 4', () => {
  for (let i = 0; i < 50; i++) {
    const qs = E.soalGerbang(5);
    assert.equal(qs.length, E.GERBANG_SOAL);
    for (const z of E.zonaPulau(4)) assert.equal(qs.filter((q) => z.main.slice(-2).includes(q.node)).length, 2, z.id);
  }
});

test('tes penempatan lima pulau: kelas 8 mulai di Pulau 5', () => {
  const sim = (kelas: number, z: E.ZonaId, fn: (l: number) => boolean) => { const t = E.tesBaru(kelas, z); while (!t.selesai) { E.tesSoal(t); E.tesJawab(t, fn(t.level)); } return { t, h: E.tesHasil(t) }; };
  for (const z of E.ELEMEN) {
    const T = E.tangga(z.id), L4 = E.ZONA.filter((x) => x.elemen === z.id && x.pulau <= 4).reduce((s, x) => s + x.main.length, 0), L3 = E.ZONA.filter((x) => x.elemen === z.id && x.pulau <= 3).reduce((s, x) => s + x.main.length, 0);
    assert.equal(E.ZONA_BY[E.NODE[T[L4]].zona].pulau, 5);
    assert.equal(E.tesBaru(8, z.id).level, L4 + 1, 'kelas 8 mulai di awal Pulau 5');
    assert.equal(E.tesBaru(7, z.id).level, L3 + 1, 'kelas 7 tetap mulai di awal Pulau 4');
    assert.equal(sim(8, z.id, (l) => l <= L4).h.mulai, L4 + 1, z.id + ' kelas 8');
    assert.ok(sim(8, z.id, (l) => l <= L4 - 1).h.mulai <= L4, z.id + ' kelas 8 lemah turun ke Pulau 4');
    for (let i = 0; i < 300; i++) { const r = sim(1 + (i % 8), z.id, () => Math.random() < 0.5); assert.ok(r.t.n <= r.t.maks && r.h.mulai >= 1 && r.h.mulai <= T.length + 1); }
  }
  assert.deepEqual([1, 2, 3, 4, 5].map((k) => E.tesBaru(k, 'geo').level), [1, 2, 5, 6, 9], 'titik mulai kelas 1–5 tidak berubah');
  assert.equal(E.pulauKelas(8), 5); assert.equal(E.PULAU_ISI.length, 5);
  // Kelas 9 belum punya pulau, jadi mulai di awal pulau terakhir yang ada (Pulau 5).
  const L4 = E.ZONA.filter((x) => x.elemen === 'aljabar' && x.pulau <= 4).reduce((s, x) => s + x.main.length, 0);
  assert.equal(E.tesBaru(9, 'aljabar').level, L4 + 1);
});

test('aturan buka Pulau 5: gerbang, tes penempatan, misi, dan lencana', async () => {
  const St = await import('../src/lib/store.ts');
  const S = St.baru();
  S.profil = { nama: 'Uji', kelas: 8, mode: 'gabungan', minat: 'game' };
  for (const z of ZONA5) assert.ok(!St.zonaTerbuka(S, z), z.id + ' tertutup');
  assert.ok(!St.pulauTerbuka(S, 5));
  const L4 = E.ZONA.filter((x) => x.elemen === 'data' && x.pulau <= 4).reduce((s, x) => s + x.main.length, 0);
  S.tes = { mulai: 1, zona: { data: L4 + 1 } };
  assert.ok(St.zonaTerbuka(S, E.ZONA_BY.data5) && !St.zonaTerbuka(S, E.ZONA_BY.geo5));
  assert.ok(St.pulauTerbuka(S, 5) && St.terbuka(S, 'd51') && !St.terbuka(S, 'd52') && !St.terbuka(S, 'd5b'));
  S.nodes.d51 = { bintang: 2, tes: false, main: 1 }; S.nodes.d52 = { bintang: 3, tes: false, main: 1 };
  assert.ok(St.terbuka(S, 'd5b') && St.terbuka(S, 'd53') && !St.terbuka(S, 'd5k'));
  St.catatGerbang(S, 5, 9, true);
  for (const z of ZONA5) assert.ok(St.zonaTerbuka(S, z));
  for (const z of E.zonaPulau(4)) for (const id of z.main) assert.ok(St.kuasai(S, id), id);
  assert.ok(St.cekLencana(S).includes('gerbang5'));
  assert.ok(!St.misiTerbuka(S, 5));
  for (const id of St.SYARAT_MISI[5]) S.nodes[id] = { bintang: 2, tes: false, main: 1 };
  assert.ok(St.misiTerbuka(S, 5));
  for (const z of [1, 2, 3, 4, 5].flatMap((p) => E.zonaPulau(p))) for (const id of z.seq) S.nodes[id] = { bintang: 3, tes: false, main: 1 };
  S.misi.selesai = true; S.misi2 = { selesai: true }; S.misi3 = { selesai: true }; S.misi4 = { selesai: true };
  S.gerbang = { ...S.gerbang, 2: { lulus: true, skor: 9, tanggal: '2026-12-20' }, 3: { lulus: true, skor: 9, tanggal: '2026-12-20' }, 4: { lulus: true, skor: 9, tanggal: '2026-12-20' } };
  assert.equal(St.posisi(S).id, 'misi');
  assert.equal(St.posisi(S).pulau, 5);
  assert.ok(!St.misiSelesai(S, 5));
  S.misi5 = { selesai: true };
  assert.ok(St.misiSelesai(S, 5) && St.misiSelesai(S, 4) && St.misiSelesai(S, 1));
  St.cekLencana(S);
  for (const k of ['bilangan5', 'aljabar5', 'ukur5', 'geo5', 'data5', 'paket', 'pulau5']) assert.ok(S.lencana.includes(k), k);
  assert.equal(St.posisi(S).id, 'gerbang6');
  assert.match(St.posisi(S).nama, /Kota Pythagoras/);
  for (const k of Object.keys(St.LENCANA)) { const s = G.lencana(k, 40); assert.ok(s.startsWith('<svg') && !/NaN|undefined/.test(s), k); }
});
