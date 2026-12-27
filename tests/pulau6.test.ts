/* Uji Pulau 6 (Kota Pythagoras): setiap kunci jawaban dihitung ulang dari teks soal dan data gambarnya dengan perhitungan sendiri
   (akar dan pangkat sebagai bilangan, SPLDV diperiksa dengan substitusi, bentuk aljabar dibandingkan nilainya, luas dan volume dari ukuran,
   transformasi dari rumus koordinat, peluang dari daftar semua hasil), tanpa memakai kunci dari mesin. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NODES6B } from '../src/lib/pulau6b.ts';
import * as E from '../src/lib/engine.ts';
import * as P from '../src/lib/pulau6.ts';
import * as G from '../src/lib/gfx.ts';
import type { Soal } from '../src/lib/engine.ts';

const fmt = (n: number): string => (n < 0 ? '−' + fmt(-n) : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'));
const num = (s: string) => Number(s.replace(/\./g, '').replace('−', '-').replace(',', '.'));
const angka = (s: string) => (s.match(/−?\d[\d.]*(,\d+)?/g) || []).map((x) => num(x.replace(/\.$/, '')));
const V = (q: Soal) => q.visual as unknown as Record<string, any>;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const dekat = (a: number, b: number) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
const SUPD = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const supT = (n: number) => (n < 0 ? '⁻' : '') + String(Math.abs(n)).split('').map((d) => SUPD[+d]).join('');
const dariSup = (s: string) => Number(s.split('').map((c) => (c === '⁻' ? '-' : SUPD.indexOf(c))).join(''));
const SP = '[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+';
/** Nilai label: bulat, desimal, pecahan, persen, notasi ilmiah, akar, pangkat, kelipatan π. */
function nilai(t: string): number {
  const s = String(t).trim(); let m: RegExpMatchArray | null;
  if ((m = s.match(new RegExp('^(−?[\\d.,]+) × 10(' + SP + ')$')))) return num(m[1]) * 10 ** dariSup(m[2]);
  if ((m = s.match(/^(−?)(\d*)√(\d+)$/))) return (m[1] ? -1 : 1) * +(m[2] || 1) * Math.sqrt(+m[3]);
  if ((m = s.match(new RegExp('^(−?)(\\d+)(' + SP + ')$')))) return (m[1] ? -1 : 1) * (+m[2]) ** dariSup(m[3]);
  if ((m = s.match(/^([\d.]+)π$/))) return num(m[1]) * Math.PI;
  if (s === 'π') return Math.PI;
  if ((m = s.match(/^(−?)(\d+)\/(\d+)$/))) return (m[1] ? -1 : 1) * (+m[2] / +m[3]);
  if (/^−?[\d.]+(,\d+)?$/.test(s)) return num(s);
  throw new Error('bukan bilangan: ' + t);
}
const pec = (n: number, d: number) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return d / g === 1 ? fmt(n / g) : (n < 0 ? '−' : '') + Math.abs(n / g) + '/' + d / g; };
const desT = (x: number) => { const [a, b] = String(Number(x.toFixed(7))).split('.'); return fmt(Number(a)) + (b ? ',' + b : ''); };
/** Notasi ilmiah dari bilangan positif, dihitung sendiri. */
function sciT(x: number): string {
  let e = Math.floor(Math.log10(x) + 1e-12), m = x / 10 ** e;
  if (m >= 9.9999999) { e++; m /= 10; } if (m < 0.9999999) { e--; m *= 10; }
  return String(Number(m.toFixed(6))).replace('.', ',') + ' × 10' + supT(e);
}
/** Akar N dalam bentuk paling sederhana. */
function akarT(N: number): string { let k = 1; for (let i = 2; i * i <= N; i++) if (N % (i * i) === 0) k = i; const n = N / (k * k); return n === 1 ? fmt(k) : (k === 1 ? '' : k) + '√' + n; }
/** Bentuk aljabar sebagai fungsi; perkalian tersirat didukung. */
function fungsi(e: string, v = 'x'): (x: number, y?: number) => number {
  let js = e.replace(/−/g, '-').replace(/\./g, '').replace(/²/g, '**2');
  for (let i = 0; i < 3; i++) js = js.replace(/(\d)([a-z(])/g, '$1*$2').replace(/([a-z)])\(/g, '$1*(').replace(/\)([a-z])/g, ')*$1').replace(/([a-z])([a-z])/g, '$1*$2');
  js = js.replace(/-([a-z])\*\*2/g, '-($1**2)');
  assert.ok(/^[\d\sa-z+\-*/().]+$/.test(js), 'bentuk aneh: ' + e + ' -> ' + js);
  return Function(v, 'y', 'return (' + js + ')') as (x: number) => number;
}
const samaF = (a: string, b: string, v = 'x') => { const f = fungsi(a, v), g = fungsi(b, v); return [-3, -1, 0.5, 2, 5, 7].every((x) => dekat(f(x), g(x))); };
/** "2x − 3y = 7" menjadi pemeriksa (x, y). */
const persm = (s: string) => { const [l, r] = s.split(' = '), f = fungsi(l), g = fungsi(r); return (x: number, y: number) => dekat(f(x, y), g(x, y)); };
const KL = (x: number, y: number) => '(' + fmt(x) + ', ' + fmt(y) + ')';
const titik = (s: string): [number, number][] => [...s.matchAll(/\((−?\d+), (−?\d+)\)/g)].map((m) => [num(m[1]), num(m[2])]);
const vek = (s: string): [number, number][] => [...s.matchAll(/T\((−?\d+), (−?\d+)\)/g)].map((m) => [num(m[1]), num(m[2])]);
const piT = (p: string) => (p.includes('22/7') ? 22 / 7 : 3.14);
const bulatB = (x: number) => { assert.ok(Math.abs(x - Math.round(x)) < 1e-5, 'hasil tidak bulat ' + x); return Math.round(x); };
const DADU: Record<string, number[]> = { 'bilangan prima': [2, 3, 5], 'bilangan lebih dari 4': [5, 6], 'kelipatan 3': [3, 6], 'bilangan genap': [2, 4, 6], 'angka 6': [6], 'bilangan kurang dari 5': [1, 2, 3, 4], 'bilangan ganjil': [1, 3, 5], 'faktor dari 6': [1, 2, 3, 6] };
const irasT = (t: string) => { if (t === 'π') return true; const m = t.match(/^√(\d+)$/); return !!m && Math.round(Math.sqrt(+m[1])) ** 2 !== +m[1]; };
const rata = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const med = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const modus = (xs: number[]) => { const h = new Map<number, number>(); xs.forEach((x) => h.set(x, (h.get(x) ?? 0) + 1)); const mx = Math.max(...h.values()), m = [...h].filter(([, c]) => c === mx); assert.equal(m.length, 1, 'modus tunggal'); return m[0][0]; };
const hyp = (a: number, b: number) => Math.sqrt(a * a + b * b);
/** Transformasi dari kalimatnya, ditulis terpisah dari mesin. */
function trans(k: string): (p: number[]) => number[] {
  if (k.startsWith('digeser')) { const [[a, b]] = vek(k); return ([x, y]) => [x + a, y + b]; }
  if (k.includes('sumbu x')) return ([x, y]) => [x, -y];
  if (k.includes('sumbu y')) return ([x, y]) => [-x, y];
  if (k.includes('y = x')) return ([x, y]) => [y, x];
  if (k.includes('180°')) return ([x, y]) => [-x, -y];
  if (k.includes('90° berlawanan')) return ([x, y]) => [-y, x];
  if (k.includes('90° searah')) return ([x, y]) => [y, -x];
  throw new Error('transformasi tidak dikenal: ' + k);
}
function cermin(n: string): (p: number[]) => number[] {
  if (n === 'sumbu x') return ([x, y]) => [x, -y];
  if (n === 'sumbu y') return ([x, y]) => [-x, y];
  const s = n.replace('garis ', '');
  if (s === 'y = x') return ([x, y]) => [y, x];
  if (s === 'y = −x') return ([x, y]) => [-y, -x];
  const m = s.match(/^([xy]) = (−?\d+)$/)!, k = num(m[2]);
  return m[1] === 'x' ? ([x, y]) => [2 * k - x, y] : ([x, y]) => [x, 2 * k - y];
}
const satu = <T,>(xs: T[], ket: string): T => { assert.equal(xs.length, 1, 'harus tepat satu pilihan benar: ' + ket); return xs[0]; };
const BEBAS: [RegExp, string][] = [[/koin dilempar dua kali/, 'bebas'], [/tidak dikembalikan/, 'terikat'], [/dimakan/, 'terikat'], [/diambil, dikembalikan/, 'bebas'], [/dadu dilempar dan sebuah koin/, 'bebas'], [/Dua siswa/, 'terikat'], [/disisihkan/, 'terikat'], [/Roda putar yang sama/, 'bebas']];
const COCOK: Record<string, string> = { 'tebal sehelai rambut': 'mikrometer', 'ukuran sebuah virus': 'nanometer', 'isi sebuah waduk': 'megaliter', 'massa sebuah kapal feri': 'ton', 'massa zat aktif dalam satu tablet obat': 'miligram', 'jarak antarkota': 'kilometer' };
const DASAR: Record<string, number> = { nanometer: 1e-9, mikrometer: 1e-6, milimeter: 1e-3, meter: 1, kilometer: 1e3, mikrogram: 1e-6, miligram: 1e-3, gram: 1, kilogram: 1e3, ton: 1e6, liter: 1, kiloliter: 1e3, megaliter: 1e6, kilowatt: 1e3, megawatt: 1e6 };
const SEGI: Record<string, number> = { segitiga: 3, 'segi empat': 4, 'segi lima': 5, 'segi enam': 6, 'segi tujuh': 7, 'segi delapan': 8, 'segi sembilan': 9, 'segi sepuluh': 10, 'segi sebelas': 11, 'segi dua belas': 12 };
const segiN = (s: string) => SEGI[s] ?? Number(s.replace('segi-', ''));
const ISI: Record<string, string> = { 'limas segi empat': 'satu persegi dan empat segitiga', 'limas segitiga': 'empat segitiga', 'prisma segitiga': 'dua segitiga dan tiga persegi panjang', tabung: 'dua lingkaran dan satu persegi panjang', kerucut: 'satu lingkaran dan satu juring', kubus: 'enam persegi' };
const sistemPilih = (q: Soal, p1: string, p2: string) => { const a = persm(p1), b = persm(p2); return satu(q.choices.filter((c) => { const [[x, y]] = titik(c.label); return a(x, y) && b(x, y); }).map((c) => c.label), q.prompt); };
/** Penyelesaian bulat dua persamaan, dicari dengan mencoba semua pasangan. */
function cariSistem(p1: string, p2: string, lo = -40, hi = 80): [number, number] { const a = persm(p1), b = persm(p2), o: [number, number][] = []; for (let x = lo; x <= hi; x++) for (let y = lo; y <= hi; y++) if (a(x, y) && b(x, y)) o.push([x, y]); return satu(o, p1 + ' & ' + p2); }

function hitungUlang(q: Soal): number | string | null {
  const p = q.prompt, v = V(q), lbl = q.choices.map((c) => c.label), A = angka(p);
  let m: RegExpMatchArray | null;
  switch (q.kind) {
    // ---------- Bilangan ----------
    case 'jenisBil': return irasT(p.match(/Apakah (\S+) bilangan/)![1]) ? 'irasional' : 'rasional';
    case 'manaIrasional': return satu(lbl.filter(irasT), p + lbl);
    case 'manaRasional': return satu(lbl.filter((l) => !irasT(l)), p + lbl);
    case 'akarPecahan': { m = p.match(/√\((\d+)\/(\d+)\)/)!; const a = Math.sqrt(+m[1]), b = Math.sqrt(+m[2]); assert.ok(Number.isInteger(a) && Number.isInteger(b)); return pec(a, b); }
    case 'akarDesimal': return desT(Math.sqrt(num(p.match(/√([\d,]+)/)![1])));
    case 'sederhanaAkar': return akarT(+p.match(/√(\d+)/)![1]);
    case 'kaliAkar': { m = p.match(/^(\d*)√(\d+) × (\d*)√(\d+)/)!; const k = +(m[1] || 1) * +(m[3] || 1); return akarT(k * k * +m[2] * +m[4]); }
    case 'jumlahAkar': { m = p.match(/^(\d*)√(\d+) ([+−]) (\d*)√(\d+)/)!; assert.equal(m[2], m[5]); const c = +(m[1] || 1) + (m[3] === '+' ? 1 : -1) * +(m[4] || 1); assert.ok(c > 0); return akarT(c * c * +m[2]); }
    case 'kuadratAkar': { m = p.match(/^\((\d*)√(\d+)\)²/)!; return (+m[1]) ** 2 * +m[2]; }
    case 'gabungAkar': { m = p.match(/√(\d+) \+ √(\d+)/)!; const x = nilai(String(q.answer)); assert.ok(dekat(x, Math.sqrt(+m[1]) + Math.sqrt(+m[2]))); return akarT(Math.round(x * x)); }
    case 'nilaiNeg': { m = p.match(new RegExp('^(\\d+)(' + SP + ')'))!; return pec(1, (+m[1]) ** -dariSup(m[2])); }
    case 'tulisNeg': { m = p.match(new RegExp('1/(\\d+)(' + SP + ')'))!; return m[1] + supT(-dariSup(m[2])); }
    case 'kaliNeg': case 'bagiNeg': { m = p.match(new RegExp('(\\d+)(' + SP + ') [×:] (\\d+)(' + SP + ')'))!; assert.equal(m[1], m[3]); return m[1] + supT(dariSup(m[2]) + (q.kind === 'kaliNeg' ? 1 : -1) * dariSup(m[4])); }
    case 'pangkatPangkat': { m = p.match(new RegExp('\\((\\d+)(' + SP + ')\\)(' + SP + ')'))!; return m[1] + supT(dariSup(m[2]) * dariSup(m[3])); }
    case 'pecahanNeg': { m = p.match(new RegExp('\\((\\d+)/(\\d+)\\)(' + SP + ')'))!; const n = -dariSup(m[3]); return pec((+m[2]) ** n, (+m[1]) ** n); }
    case 'antaraBulat': { const N = +p.match(/√(\d+)/)![1]; let k = 0; while ((k + 1) ** 2 <= N) k++; assert.ok(k * k < N); return k + ' dan ' + (k + 1); }
    case 'antaraKubik': { const N = +p.match(/³√(\d+)/)![1]; let k = 0; while ((k + 1) ** 3 <= N) k++; assert.ok(k ** 3 < N); return k + ' dan ' + (k + 1); }
    case 'bulatTerdekat': return Math.round(Math.sqrt(A[0]));
    case 'akarTerbesar': case 'akarTerkecil': { const xs = p.split('? ')[1].split(';').map((x) => x.trim()), vs = xs.map(nilai); return xs[vs.indexOf(q.kind === 'akarTerbesar' ? Math.max(...vs) : Math.min(...vs))]; }
    case 'satuDesimal': return desT(Math.round(Math.sqrt(A[0]) * 10) / 10);
    case 'bagiIlmiah': { const t = [...p.matchAll(new RegExp('\\((\\d) × 10(' + SP + ')\\)', 'g'))]; return sciT((+t[0][1] / +t[1][1]) * 10 ** (dariSup(t[0][2]) - dariSup(t[1][2]))); }
    case 'tambahIlmiah': case 'kurangIlmiah': { const t = [...p.matchAll(new RegExp('(\\d) × 10(' + SP + ')', 'g'))].map((x) => +x[1] * 10 ** dariSup(x[2])); return sciT(q.kind === 'tambahIlmiah' ? t[0] + t[1] : t[0] - t[1]); }
    case 'kali10neg': case 'bagi10neg': { m = p.match(new RegExp('^([\\d.,]+) [×:] 10(' + SP + ')'))!; return desT(q.kind === 'kali10neg' ? num(m[1]) * 10 ** dariSup(m[2]) : num(m[1]) / 10 ** dariSup(m[2])); }
    case 'ceritaIlmiah': { const t = [...p.matchAll(new RegExp('(\\d) × 10(' + SP + ')', 'g'))].map((x) => +x[1] * 10 ** dariSup(x[2])); return sciT(t[0] * t[1]); }
    case 'majemukNaik': case 'majemukTurun': { let [x, pct, n] = A; for (let i = 0; i < n; i++) x += ((q.kind === 'majemukNaik' ? 1 : -1) * x * pct) / 100; return bulatB(x); }
    case 'duaPersen': { let x = 100; for (const t of p.matchAll(/(dinaikkan|diturunkan) (\d+)%/g)) x *= 1 + ((t[1] === 'dinaikkan' ? 1 : -1) * +t[2]) / 100; return (x > 100 ? 'naik ' : 'turun ') + bulatB(Math.abs(x - 100)) + '%'; }
    case 'batasAtas': case 'batasBawah': case 'intervalBatas': case 'mungkinUkuran': {
      const st = p.includes('satu angka') ? 0.1 : p.includes('ke 10 ') ? 10 : 1, x = num(p.match(/menjadi ([\d.,]+) /)![1]), lo = x - st / 2, hi = x + st / 2;
      if (q.kind === 'mungkinUkuran') return satu(lbl.filter((l) => num(l) >= lo && num(l) < hi), p + lbl);
      return q.kind === 'batasAtas' ? desT(hi) : q.kind === 'batasBawah' ? desT(lo) : desT(lo) + ' ≤ x < ' + desT(hi);
    }
    // ---------- Aljabar ----------
    case 'ujiPasangan': { const f = persm(p.match(/memenuhi (.+)\?/)![1]); return satu(lbl.filter((l) => { const [[x, y]] = titik(l); return f(x, y); }), p + lbl); }
    case 'cariYdariX': case 'cariXdariY': { m = p.match(/persamaan (.+), jika ([xy]) = (−?\d+)/)!; const f = persm(m[1]), k = num(m[3]), o: number[] = []; for (let t = -60; t <= 60; t++) if (m[2] === 'x' ? f(k, t) : f(t, k)) o.push(t); return satu(o, p); }
    case 'modelPLDV': { m = p.match(/Harga (\d+) .+ dan (\d+) .+ adalah Rp([\d.]*\d)/)!; return m[1] + 'x + ' + m[2] + 'y = ' + m[3]; }
    case 'bentukY': { const f = persm(p.match(/Ubah (.+) menjadi/)![1]); return satu(lbl.filter((l) => { const g = fungsi(l.replace('y = ', '')); return [0, 1, 3].every((x) => f(x, g(x))); }), p + lbl); }
    case 'eliminasiX': case 'eliminasiY': case 'substitusiX': case 'substitusiY': { m = p.match(/Diketahui (.+) dan (.+)\. Berapa/)!; const [x, y] = cariSistem(m[1], m[2]); return q.kind.endsWith('X') ? x : y; }
    case 'pasanganSistem': { m = p.match(/kedua persamaan (.+) dan (.+)\?/)!; return sistemPilih(q, m[1], m[2]); }
    case 'langkahEliminasi': { m = p.match(/menghilangkan ([xy]) dari (.+) dan (.+), kedua/)!; const k = (s: string) => { const f = fungsi(s.split(' = ')[0]); return m![1] === 'x' ? f(1, 0) : f(0, 1); }; const a = k(m[2]), b = k(m[3]); assert.equal(Math.abs(a), Math.abs(b)); return a + b === 0 ? 'jumlah' : 'kurang'; }
    case 'titikPotong': { const [g, h] = v.garis; return satu(lbl.filter((l) => { const [[x, y]] = titik(l); return g.a * x + g.b * y === g.c && h.a * x + h.b * y === h.c; }), p); }
    case 'banyakPenyelesaian': { m = p.match(/sistem (.+) dan (.+)\?/)!; const k = (s: string) => { const [l, r] = s.split(' = '), f = fungsi(l); return [f(1, 0), f(0, 1), num(r)]; }; const [a, b, c] = k(m[1]), [d, e, f] = k(m[2]); return a * e !== b * d ? 'satu' : a * f === c * d && b * f === c * e ? 'banyak' : 'nol'; }
    case 'potongSumbuX': case 'potongSumbuY': { const f = persm(p.match(/grafik (.+) memotong/)![1]), sx = q.kind === 'potongSumbuX'; for (let t = -40; t <= 40; t++) if (sx ? f(t, 0) : f(0, t)) return sx ? KL(t, 0) : KL(0, t); return null; }
    case 'hargaSPLDV': { const ns = [...p.matchAll(/membeli (\d+) .+? dan (\d+) .+? seharga Rp([\d.]+)/g)].map((x) => [+x[1], +x[2], num(x[3])]), [[a, b, c], [d, e, f]] = ns, D = a * e - b * d, x = (c * e - b * f) / D, y = (a * f - c * d) / D, n = p.match(/harga satu (.+)\?/)![1]; assert.ok(x > 0 && y > 0); return p.match(/membeli \d+ (.+?) dan/)![1] === n ? x : y; }
    case 'kakiSPLDV': { const K: Record<string, number> = { ayam: 2, kambing: 4, 'sepeda motor': 2, mobil: 4, becak: 3 }; m = p.match(/(\d+) (?:ekor|kendaraan), yaitu (.+) dan (.+)\. Jumlah .+ (\d+)\. Berapa banyak (.+)\?/)!; const N = +m[1], F = +m[4]; for (let y = 0; y <= N; y++) if ((N - y) * K[m[2]] + y * K[m[3]] === F) return m[5] === m[3] ? y : N - y; return null; }
    case 'tiketSPLDV': { const [N, T, hd, ha] = A; for (let d = 0; d <= N; d++) if (d * hd + (N - d) * ha === T) return p.includes('tiket dewasa yang') ? d : N - d; return null; }
    case 'jumlahSelisih': { const [J, s] = A; return p.includes('lebih besar') ? (J + s) / 2 : (J - s) / 2; }
    case 'kaliBinomial': case 'kuadratBinomial': case 'selisihKuadrat': { const s = p.match(/Jabarkan (.+)\.$/)![1]; for (const l of lbl) assert.match(l, /^x²( [+−] \d*x)?( [+−] \d+)?$/); return satu(lbl.filter((l) => samaF(l, s)), p + lbl); }
    case 'sukuTengah': { m = p.match(/\? (.+) = x² \+ …x ([+−] \d+)$/)!; const f = fungsi(m[1]), c = num(m[2].replace(' ', '').replace('+', '')); return f(1) - 1 - c; }
    case 'hitungCepat': return A[0] * A[1];
    case 'sederhanaPecA': case 'bagiSuku': { const s = p.match(/Sederhanakan (.+)\.$/)![1], ok = lbl.filter((l) => samaF(l, s)); assert.equal(ok.length, q.kind === 'sederhanaPecA' && ok.length > 1 ? ok.length : 1); const a = String(q.answer), t = a.match(/^(\d*)x\/(\d+)$/); assert.ok(ok.includes(a)); if (t) assert.equal(gcd(+(t[1] || 1), +t[2]), 1); for (const l of ok) if (l !== a) assert.fail('dua pilihan setara: ' + p + ' ' + l); return null; }
    case 'jumlahPecA': case 'kurangPecA': return satu(lbl.filter((l) => samaF(l, p.split(' = ')[0])), p + lbl);
    case 'xPenyebut': { m = p.match(/memenuhi (\d+)\/(.+) = (\d+)\?/)!; const o: number[] = []; for (let x = 1; x < 100; x++) if (+m[1] / fungsi(m[2])(x) === +m[3]) o.push(x); return satu(o, p); }
    case 'sukuKuadrat': { m = p.match(/adalah (n².*)\. Berapa suku ke-(\d+)/)!; return fungsi(m[1], 'n')(+m[2]); }
    case 'rumusKuadrat': { const xs = angka(p.split('barisan ')[1]); return satu(lbl.filter((l) => xs.every((x, i) => fungsi(l, 'n')(i + 1) === x)), p + lbl); }
    case 'berikutKuadrat': { const xs = angka(p.split('? ')[1]), d = xs.slice(1).map((x, i) => x - xs[i]); assert.ok(d[1] - d[0] === d[2] - d[1]); return xs[3] + d[2] + d[1] - d[0]; }
    case 'jenisBarisan': { const xs = angka(p), d = xs.slice(1).map((x, i) => x - xs[i]); return new Set(d).size === 1 ? 'linear' : 'kuadrat'; }
    case 'tabelKuadrat': { const f = fungsi(p.match(/y = (.+?)\. Bil/)![1]), k = v.baris[1].indexOf('?'); return f(num(v.baris[0][k])); }
    case 'titikTerendah': { const f = fungsi(p.match(/y = (.+)\?/)![1]); return KL(0, f(0)); }
    case 'cocokKurva': return satu(lbl.filter((l) => [-2, 0, 1, 3].every((x) => fungsi(l.replace('y = ', ''))(x) === x * x + v.a)), p + lbl);
    case 'titikKurva': { const f = fungsi(p.match(/y = (.+)\?/)![1]); return satu(lbl.filter((l) => { const [[x, y]] = titik(l); return f(x) === y; }), p + lbl); }
    // ---------- Pengukuran ----------
    case 'luasLingkaranR': return bulatB(piT(p) * A[0] ** 2);
    case 'luasLingkaranD': return bulatB((piT(p) * A[0] ** 2) / 4);
    case 'bagianJuring': return pec(A[0], 360);
    case 'panjangBusur': case 'luasJuring': { const r = num(v.r.replace(' cm', '')), s = v.sudut; return bulatB((q.kind === 'panjangBusur' ? 2 * piT(p) * r : piT(p) * r * r) * (s / 360)); }
    case 'vLimas': { const s = angka(v.s)[0], t = angka(v.t)[0]; return (s * s * t) / 3; }
    case 'lpLimas': { const [s, h] = A; return s * s + 4 * 0.5 * s * h; }
    case 'lpLimasTinggi': { const [s, t] = A; return s * s + 2 * s * bulatB(hyp(s / 2, t)); }
    case 'limasKePrisma': return A[0] * 3;
    case 'prismaKeLimas': return A[0] / 3;
    case 'tinggiLimas': return (3 * A[0]) / A[1];
    case 'vKerucut': return bulatB((piT(p) * angka(v.r)[0] ** 2 * angka(v.t)[0]) / 3);
    case 'garisPelukis': return bulatB(hyp(A[0], A[1]));
    case 'tinggiKerucut': return bulatB(Math.sqrt(A[1] ** 2 - A[0] ** 2));
    case 'lpKerucut': { const r = angka(v.r)[0], s = angka(v.s)[0]; return bulatB(piT(p) * (r * r + r * s)); }
    case 'selimutKerucut': return bulatB(piT(p) * angka(v.r)[0] * angka(v.s)[0]);
    case 'vBolaPi': case 'vSetengahBola': { let r = angka(v.r)[0]; if (v.r.startsWith('d')) r /= 2; return fmt(((q.kind === 'vBolaPi' ? 4 : 2) * r ** 3) / 3) + 'π'; }
    case 'vBola': return bulatB((4 * piT(p) * angka(v.r)[0] ** 3) / 3);
    case 'lpBola': { let r = angka(v.r)[0]; if (v.r.startsWith('d')) r /= 2; return bulatB(4 * piT(p) * r * r); }
    case 'lpSetengahBola': { const r = A[0]; return fmt(2 * r * r + r * r) + 'π'; }
    case 'rDariLp': return Math.sqrt(A[0] / 4);
    case 'vBalokLimas': { const s = angka(v.bawah)[0], a = angka(v.t1)[0], b = angka(v.t2)[0]; return s * s * a + (s * s * b) / 3; }
    case 'vTabungKerucut': { const r = angka(v.bawah)[0], a = angka(v.t1)[0], b = angka(v.t2)[0]; return bulatB(piT(p) * r * r * a + (piT(p) * r * r * b) / 3); }
    case 'vTabungBola': { const r = angka(v.bawah)[0], a = angka(v.t1)[0]; return fmt(r * r * a + (2 * r ** 3) / 3) + 'π'; }
    case 'lpKubusLimas': { const [s, h] = A; return 5 * s * s + 4 * (s * h) / 2; }
    case 'luasArsir': return bulatB(v.p ** 2 - piT(p) * (v.p / 2) ** 2);
    case 'luasAtap': return bulatB(v.p * v.l + (piT(p) * (v.p / 2) ** 2) / 2);
    case 'kelilingStadion': { const [P0, d] = A; assert.ok(v.p === P0 && v.l === d); return bulatB(2 * P0 + piT(p) * d); }
    case 'luasStadion': { assert.ok(v.p === A[0] && v.l === A[1]); return bulatB(A[0] * A[1] + piT(p) * (A[1] / 2) ** 2); }
    case 'keSatuanKecil': case 'keSatuanBesar': { m = p.match(/^([\d.]+) (\w+) = … (\w+)/)!; return bulatB((num(m[1]) * DASAR[m[2]]) / DASAR[m[3]]); }
    case 'artiAwalan': return '10' + supT(({ giga: 9, mega: 6, kilo: 3, mili: -3, mikro: -6, nano: -9 } as Record<string, number>)[p.match(/"(\w+)"/)![1]]);
    case 'satuanCocok': return COCOK[p.match(/cocok untuk (.+)\?/)![1]];
    // ---------- Geometri ----------
    case 'sisiMiring': return bulatB(hyp(angka(v.la)[0], angka(v.lb)[0]));
    case 'sisiSiku': { const c = angka(v.lc)[0], a = angka(v.la === '?' ? v.lb : v.la)[0]; return bulatB(Math.sqrt(c * c - a * a)); }
    case 'luasPersegiMiring': return angka(v.la)[0] + angka(v.lb)[0];
    case 'luasPersegiSiku': return angka(v.lc)[0] - angka(v.lb)[0];
    case 'rumusPitago': return v.lc + '² = ' + [v.la, v.lb].sort().map((x: string) => x + '²').join(' + ');
    case 'miringAkar': return akarT(A[0] ** 2 + A[1] ** 2);
    case 'tanggaTinggi': return bulatB(Math.sqrt(A[0] ** 2 - A[1] ** 2));
    case 'tanggaPanjang': return bulatB(hyp(A[0], A[1]));
    case 'diagonalPP': return bulatB(hyp(A[0], A[1]));
    case 'lebarPP': return bulatB(Math.sqrt(A[1] ** 2 - A[0] ** 2));
    case 'jarakRute': return bulatB(hyp(A[0], A[1]));
    case 'cekSiku': { const [a, b, c] = [...A].sort((x, y) => x - y); assert.ok(a + b > c, 'bukan segitiga'); const d = a * a + b * b - c * c; return d === 0 ? 'siku' : d > 0 ? 'lancip' : 'tumpul'; }
    case 'diagonalRuang': return bulatB(Math.sqrt(A[0] ** 2 + A[1] ** 2 + A[2] ** 2));
    case 'jarakBulat': { const [[a, b], [c, d]] = titik(p); return bulatB(hyp(c - a, d - b)); }
    case 'jarakAkar': { const [[a, b], [c, d]] = titik(p); return akarT((c - a) ** 2 + (d - b) ** 2); }
    case 'titikTengah': { const [[a, b], [c, d]] = titik(p); return KL((a + c) / 2, (b + d) / 2); }
    case 'kelilingKoord': { const t = titik(p); return bulatB([0, 1, 2].reduce((s, i) => s + hyp(t[i][0] - t[(i + 1) % 3][0], t[i][1] - t[(i + 1) % 3][1]), 0)); }
    case 'cerminLurus': case 'cerminDiagonal': { const r = cermin(p.match(/terhadap (garis .+?)\. Di/)![1])(titik(p)[0]); return KL(r[0], r[1]); }
    case 'duaTranslasi': { const [a, b] = vek(p); return 'T(' + fmt(a[0] + b[0]) + ', ' + fmt(a[1] + b[1]) + ')'; }
    case 'cariCermin': { const [a, b] = titik(p); return satu(lbl.filter((l) => { const r = cermin(l)(a); return r[0] === b[0] && r[1] === b[1]; }), p + lbl); }
    case 'rotasiO': case 'rotasiPusat': { const t = titik(p), [x, y] = t[0], [a, b] = t[1], r = trans(p)([x - a, y - b]); return KL(r[0] + a, r[1] + b); }
    case 'dilatasiO': { const [x, y] = titik(p)[0], k = nilai(p.match(/skala (\S+)\. Di/)![1]); return KL(x * k, y * k); }
    case 'cariSkala': { const t = titik(p), a = t[1], b = t[2], k = b[0] / a[0]; assert.equal(k * a[1], b[1]); return pec(b[0], a[0]); }
    case 'namaJaring': return v.jenis;
    case 'isiJaring': return ISI[p.match(/Jaring-jaring (.+) terdiri/)![1]];
    case 'sudutSelimut': return bulatB((360 * A[0]) / A[1]);
    case 'lebarSelimut': return bulatB(2 * piT(p) * A[0]);
    case 'duaTrans': { m = p.match(/^Titik P\([^)]*\) (.+), lalu (.+)\. Di mana/)!; const r = trans(m[2])(trans(m[1])(titik(p)[0])); return KL(r[0], r[1]); }
    case 'namaTrans': { const [T, H] = v.bangun.map((b: any) => b.titik as number[][]); return satu(q.choices.filter((c) => { const f = trans(String(c.v)); return T.every((t: number[], i: number) => { const r = f(t); return r[0] === H[i][0] && r[1] === H[i][1]; }); }), p).v; }
    case 'kongruenTrans': return p.includes('dilatasi') ? 'sebangun' : 'kongruen';
    case 'luarBeraturan': return 360 / segiN(p.match(/sudut luar (.+) beraturan/)![1]);
    case 'nDariLuar': return 360 / A[0];
    case 'nDariDalam': return 360 / (180 - A[0]);
    case 'luarHilang': { const xs = [...p.matchAll(/(\d+)°/g)].map((x) => +x[1]); assert.equal(xs.length + 1, segiN(p.match(/luar sebuah (.+) besarnya/)![1])); return 360 - xs.reduce((a, b) => a + b, 0); }
    // ---------- Data ----------
    case 'rataBaru': { const [n, M, x] = A; return bulatB((n * M + x) / (n + 1)); }
    case 'nilaiPerlu': { const [n, M, T] = A; return (n + 1) * T - n * M; }
    case 'keluarkanData': { const [n, M, x] = A; return bulatB((n * M - x) / (n - 1)); }
    case 'geserSemua': { const [x, k] = A, kali = p.includes('dikali'); return kali ? x * k : p.startsWith('Jangkauan') ? x : x + k; }
    case 'palingBerubah': case 'tidakBerubah': case 'medianBaru': {
      const xs = angka(p.match(/Data: (.+?)\. Lalu/)![1]), b = num(p.match(/yaitu (\d+)/)![1]), ys = [...xs, b]; assert.deepEqual([v.data, v.baru], [xs, b]);
      if (q.kind === 'medianBaru') return med(ys);
      const u: [string, number][] = [['rata', Math.abs(rata(ys) - rata(xs))], ['median', Math.abs(med(ys) - med(xs))], ['modus', Math.abs(modus(ys) - modus(xs))]];
      if (q.kind === 'tidakBerubah') return satu(u.filter((x) => x[1] < 1e-9), p)[0];
      const mx = Math.max(...u.map((x) => x[1])); return satu(u.filter((x) => x[1] > mx - 0.2), p)[0];
    }
    case 'ukuranWakil': { const [k, g, bos] = A, xs = [...Array(k).fill(g), bos]; assert.ok(med(xs) === g && rata(xs) > g + 1); return 'median'; }
    case 'rataTabel': case 'medianTabel': { const xs = v.baris[0].slice(1).map(Number), f = v.baris[1].slice(1).map(Number), all = xs.flatMap((x: number, i: number) => Array(f[i]).fill(x)); return q.kind === 'rataTabel' ? bulatB(rata(all)) : med(all); }
    case 'rataKelompok': case 'kelasModus': { const K = v.baris[0].slice(1) as string[], f = v.baris[1].slice(1).map(Number); if (q.kind === 'kelasModus') { const mx = Math.max(...f); return satu(K.filter((_, i) => f[i] === mx), p); } const t = K.map((k) => rata(angka(k))); return bulatB(rata(t.flatMap((x, i) => Array(f[i]).fill(x)))); }
    case 'harapanPutar': { const w = p.match(/berhenti di (\w+)\?/)![1], b = v.bagian as { n: string; k: number }[], N = b.reduce((a, x) => a + x.k, 0); assert.equal(N, A[0]); return bulatB((num(p.match(/diputar ([\d.]+) kali/)![1]) * b.find((x) => x.n === w)!.k) / N); }
    case 'harapanDuaDadu': { const [n, S] = A; let k = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b === S) k++; return bulatB((n * k) / 36); }
    case 'selisihHarapan': { m = p.match(/dilempar (\d+) kali dan muncul (.+) sebanyak (\d+) kali/)!; return bulatB(Math.abs((+m[1] * DADU[m[2]].length) / 6 - +m[3])); }
    case 'harapanDesimal': { const [pr, n] = A, t = p.split('diharapkan ')[1], baik = p.includes('retak adalah') ? t.startsWith('tidak') : p.includes('tidak tumbuh adalah') ? t.startsWith('tumbuh') : t.startsWith('tidak'); return bulatB(n * (baik ? 1 - pr : pr)); }
    case 'selisihDiagram': return v.ns[1] - v.ns[0];
    case 'kaliTampak': return bulatB((v.ns[1] - v.dasar) / (v.ns[0] - v.dasar));
    case 'cacatDiagram': return v.dasar > 0 ? 'potong' : v.tak ? 'takRata' : 'baik';
    case 'atauKantong': { const isi = Object.fromEntries([...p.matchAll(/(\d+) kelereng (\w+)/g)].map((x) => [x[2], +x[1]])), t = p.match(/terambil (\w+) atau (\w+)\?/)!, N = Object.values(isi).reduce((a, b) => a + b, 0); assert.equal(Object.keys(isi).length, 3); return pec(isi[t[1]] + isi[t[2]], N); }
    case 'peluangHilang': { const xs = v.baris[1].slice(1, 4).map(num); return desT(1 - xs.reduce((a: number, b: number) => a + b, 0)); }
    case 'cekLepas': { const t = [...p.matchAll(/"muncul (.+?)"/g)].map((x) => DADU[x[1]]); return t[0].some((x) => t[1].includes(x)) ? 'bersama' : 'lepas'; }
    case 'pohonKali': { const [a, b] = A, isi: string[] = [...Array(a).fill('merah'), ...Array(b).fill('biru')], t = p.match(/terambil (.+)\?/)![1], w = t === 'merah lalu biru' ? ['merah', 'biru'] : [t.split(' ')[0], t.split(' ')[0]]; let k = 0; for (const x of isi) for (const y of isi) if (x === w[0] && y === w[1]) k++; return pec(k, isi.length ** 2); }
    case 'duaBebas': { m = p.match(/roda dengan (\d) warna .+ muncul (.+) dan roda/)!; return pec(DADU[m[2]].length, 6 * +m[1]); }
    case 'bebasAtauTidak': return satu(BEBAS.filter(([r]) => r.test(p)), p)[1];
  }
  throw new Error('jenis soal belum diuji: ' + q.kind);
}

const ZONA6 = E.zonaPulau(6);
const NODES6 = E.NODES.filter((n) => E.ZONA_BY[n.zona].pulau === 6 && !NODES6B.includes(n));
/** Jenis soal yang pilihannya bilangan bukan bulat: nilainya harus berbeda semua. */
const bilanganSemua = (q: Soal) => { try { return q.choices.map((c) => nilai(String(c.v))); } catch { return null; } };

for (const node of NODES6) {
  test('Pulau 6: kunci, pilihan, petunjuk, gambar: ' + node.title, () => {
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
      if (typeof q.answer !== 'number') { const nv = bilanganSemua(q); if (nv) assert.equal(new Set(nv.map((x) => x.toPrecision(9))).size, nv.length, 'dua pilihan bernilai sama: ' + q.prompt + ' ' + vs.join('|')); }
      assert.ok(q.choices.every((c) => c.v === q.answer || c.why), 'pengecoh tanpa penjelasan: ' + q.prompt);
      assert.ok(q.choices.every((c) => c.v !== q.answer || c.why == null), 'jawaban benar tidak perlu penjelasan salah');
      assert.equal(q.hints.length, 5);
      assert.match(q.hints[4], /Sekarang coba soalmu\.$/, 'petunjuk 5 harus contoh kembar');
      const semua = [q.prompt, q.say || '', ...q.hints, ...q.choices.flatMap((c) => [c.label, c.why || ''])].join('\n');
      assert.ok(!/undefined|NaN|\[object|null|Infinity|--|\+ −|− −(?!\()|,\d*\.\d/.test(semua), 'teks rusak: ' + q.prompt + ' | ' + semua.slice(0, 400));
      assert.ok(q.hintVisual, 'gambar bantu wajib ada');
      // Petunjuk 1 sampai 4 tidak membocorkan jawaban.
      const ansLabel = q.choices.find((c) => c.v === q.answer)!.label;
      if (typeof q.answer === 'number') {
        for (const bentuk of new Set([String(q.answer), fmt(q.answer)])) {
          const re = new RegExp('(=|jadi|adalah|sampai di|menjadi|hasilnya)\\s*(Rp)?' + bentuk.replace(/[.\-−]/g, '\\$&') + '(?![\\d.,]*\\d|²|³| ×| \\+| −|/|x|°|π)');
          for (let k = 0; k < 4; k++) assert.ok(!re.test(q.hints[k]), 'petunjuk ' + (k + 1) + ' membocorkan: ' + q.kind + ' ' + q.prompt + ' | ' + q.hints[k]);
        }
      } else if (!q.prompt.toLowerCase().includes(ansLabel.toLowerCase())) {
        const ada = (t: string, l: string) => new RegExp('(^|[^\\p{L}\\d/,])' + l.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\p{L}\\d/,])', 'iu').test(t);
        for (let k = 0; k < 4; k++) {
          const sebutSemua = q.choices.some((c) => c.v !== q.answer && ada(q.hints[k], c.label));
          assert.ok(!ada(q.hints[k], ansLabel) || sebutSemua || /^(sukuTengah|satuDesimal)$/.test(q.kind), 'petunjuk ' + (k + 1) + ' menyebut jawaban "' + ansLabel + '": ' + q.kind + ' ' + q.prompt + ' | ' + q.hints[k]);
        }
      }
      // Contoh kembar tidak boleh sama dengan soalnya.
      if (typeof q.answer === 'string' && /[²√×]/.test(q.answer) && q.answer.length > 3) assert.ok(!q.hints[4].includes(' ' + q.answer + '.'), 'contoh sama dengan soal: ' + q.prompt);
      for (const g of [q.visual, q.hintVisual, ...q.choices.map((c) => c.gambar)]) {
        if (!g) continue;
        const s = G.visual(g);
        assert.ok(s.startsWith('<svg') && s.endsWith('</svg>') && !/undefined|NaN|Infinity/.test(s), 'gambar rusak ' + g.type + ': ' + q.prompt + ' ' + s.slice(0, 200));
        const w = Number(s.match(/viewBox="0 0 ([\d.]+) /)?.[1]);
        assert.ok(w > 0 && w <= 400, 'gambar terlalu lebar untuk ponsel (' + w + '): ' + g.type);
      }
    }
    assert.ok(jenis.size >= 2, 'variasi jenis soal terlalu sedikit di ' + node.id);
  });
}

test('Pulau 6: alat bilangan dan bentuk aljabar', () => {
  assert.deepEqual(P.sederhanaAkar(72), [6, 2]); assert.deepEqual(P.sederhanaAkar(16), [4, 1]); assert.deepEqual(P.sederhanaAkar(30), [1, 30]);
  assert.equal(P.akarL(6, 2), '6√2'); assert.equal(P.akarL(1, 5), '√5'); assert.equal(P.akarL(4, 1), '4');
  assert.equal(P.poli(1, 8, 15), 'x² + 8x + 15'); assert.equal(P.poli(1, -1, -6), 'x² − x − 6'); assert.equal(P.poli(1, 0, -9), 'x² − 9');
  assert.equal(P.ruas2(2, -3), '2x − 3y'); assert.equal(P.ruas2(-1, 1), '−x + y'); assert.equal(P.pecA(6, 9), '2x/3'); assert.equal(P.pecA(4, 4), 'x');
  assert.equal(P.piBulat(49, '22/7'), 154); assert.equal(P.piBulat(3, '3,14'), null);
  assert.ok(P.irasional('√50') && !P.irasional('√49') && P.irasional('π') && !P.irasional('0,333…'));
  for (const [a, b, c] of P.TRIPEL6) assert.equal(a * a + b * b, c * c);
  for (const [a, b, c, d] of P.BALOK_DIAG) assert.equal(a * a + b * b + c * c, d * d);
  assert.equal(P.jenisSegitiga(5, 3, 4), 'siku'); assert.equal(P.jenisSegitiga(4, 5, 6), 'lancip'); assert.equal(P.jenisSegitiga(4, 5, 8), 'tumpul');
});

test('Pulau 6: setiap zona punya level terdaftar dan syarat bonus yang benar', () => {
  assert.equal(ZONA6.length, 5);
  for (const z of ZONA6) {
    for (const id of [...z.main, ...z.bonus, ...z.seq]) assert.equal(E.NODE[id].zona, z.id, id);
    assert.equal(new Set(z.seq).size, z.main.length + z.bonus.length);
    for (const b of z.bonus) { assert.ok(E.NODE[b].bonus); assert.ok(z.syarat[b] && z.main.includes(z.syarat[b]!)); assert.ok(z.seq.indexOf(b) > z.seq.indexOf(z.syarat[b]!)); }
  }
  assert.equal(E.NODES.length, E.ZONA.reduce((s, z) => s + z.seq.length, 0));
  assert.equal(new Set(E.NODES.map((n) => n.id)).size, E.NODES.length);
  assert.equal(NODES6.filter((n) => !n.bonus).length, 26);
  assert.equal(NODES6.filter((n) => n.bonus).length, 11);
  for (const n of NODES6) { assert.match(n.cp, /\S/); assert.match(n.rumah, /\S/); }
  const lama = new Set(E.NODES.filter((n) => [4, 5].includes(E.ZONA_BY[n.zona].pulau)).map((n) => n.title));
  for (const n of NODES6) assert.ok(!lama.has(n.title), 'judul sama dengan pulau sebelumnya: ' + n.title);
});

test('misi Tangga Pemadam: jarak, tangga, jangkauan, air, dan laporan', () => {
  const cukup = new Set<string>();
  for (let i = 0; i < 3000; i++) {
    const D = P.pemadamBaru(), L = P.langkahPemadam(D), J = Object.fromEntries(L.map((l) => [l.id, l.jawab]));
    assert.equal(L.length, 9);
    assert.equal(J.vA, D.hA - D.bak);
    assert.equal(J.LA, bulatB(hyp(D.d, D.hA - D.bak))); assert.equal(J.LB, bulatB(hyp(D.d, D.hB - D.bak)));
    assert.ok(D.hA < D.hB);
    const pil = L.find((l) => l.id === 'tangga')!.pilihan!, ok = pil.map((x) => parseInt(x)).filter((x) => x >= Math.max(D.LA, D.LB) + 1);
    assert.equal(J.tangga, Math.min(...ok) + ' m'); assert.equal(new Set(pil).size, 4);
    assert.equal(J.capai, bulatB(Math.sqrt(D.L2 ** 2 - D.d2 ** 2)) + D.bak);
    assert.equal(J.volume, bulatB((22 / 7) * 49 * D.p));
    assert.equal(J.tahan, (J.volume as number) / D.debit);
    assert.equal(J.evakuasi, D.orang * D.per);
    assert.equal(J.cukup, D.tahan > D.orang * D.per ? 'Cukup' : 'Tidak cukup'); assert.notEqual(D.tahan, D.orang * D.per); cukup.add(J.cukup as string);
    for (const l of L) {
      assert.equal(l.hints.length, 5);
      assert.match(l.hints[4], /Sekarang coba soalmu\.$/);
      if (typeof l.jawab === 'number') { for (let k = 0; k < 4; k++) assert.ok(!new RegExp('(=|jadi|adalah|menjadi)\\s*(' + l.jawab + '|' + fmt(l.jawab).replace(/\./g, '\\.') + ')(?![\\d.,]*\\d)').test(l.hints[k]), 'petunjuk misi membocorkan: ' + l.tanya + ' | ' + l.hints[k]); assert.ok(Number.isInteger(l.jawab) && l.jawab >= 0 && String(l.jawab).length <= 7); }
      else for (let k = 0; k < 4; k++) assert.ok(!l.hints[k].includes(String(l.jawab)), 'petunjuk menyebut jawaban: ' + l.hints[k]);
      if (l.pilihan) { assert.ok(l.pilihan.includes(String(l.jawab))); for (const x of l.pilihan) if (x !== l.jawab) assert.ok(l.salah.some((s) => s.v === x), 'pilihan tanpa penjelasan: ' + x); }
      assert.ok(l.salah.every((s) => s.v !== l.jawab));
      assert.ok(!/undefined|NaN/.test(l.tanya + l.hints.join('')));
    }
    const lap = P.laporanPemadam(D);
    assert.ok(lap.includes('tangga ' + D.tangga + ' m') && !/undefined|NaN/.test(lap)); assert.equal(/tidak cukup/.test(lap), J.cukup === 'Tidak cukup');
    if (i < 200) for (const g of [{ LA: null, LB: undefined }, { LA: D.LA, LB: D.LB }]) { const s = G.visual({ type: 'pemadam6', d: D.d, bak: D.bak, hA: D.hA, hB: D.hB, ...g }); assert.ok(s.startsWith('<svg') && !/NaN|undefined/.test(s)); }
  }
  assert.equal(cukup.size, 2);
});

test('gerbang Pulau 6: sepuluh soal dari lima zona Pulau 5', () => {
  for (let i = 0; i < 50; i++) {
    const qs = E.soalGerbang(6);
    assert.equal(qs.length, E.GERBANG_SOAL);
    for (const z of E.zonaPulau(5)) assert.equal(qs.filter((q) => z.main.slice(-2).includes(q.node)).length, 2, z.id);
  }
});

test('tes penempatan enam pulau: kelas 9 mulai di Pulau 6 dan berlabel Fase D', () => {
  assert.equal(E.pulauKelas(9), 6); assert.equal(E.pulauMain(9), 6); assert.equal(E.faseKelas(9), 'Fase D'); assert.equal(E.PULAU_ISI.length, 6);
  assert.match(E.PULAU_ISI[5].fase, /^Fase D/); assert.equal(E.PULAU_ISI[5].kelas, 'Kelas 9');
  const sim = (kelas: number, z: E.ZonaId, fn: (l: number) => boolean) => { const t = E.tesBaru(kelas, z); while (!t.selesai) { E.tesSoal(t); E.tesJawab(t, fn(t.level)); } return { t, h: E.tesHasil(t) }; };
  for (const z of E.ELEMEN) {
    const T = E.tangga(z.id), L5 = E.awalBidang(z.id, 6) - 1;
    assert.equal(E.ZONA_BY[E.NODE[T[L5]].zona].pulau, 6);
    assert.equal(E.tesBaru(9, z.id).level, L5 + 1, 'kelas 9 mulai di awal Pulau 6');
    assert.equal(sim(9, z.id, (l) => l <= L5).h.mulai, L5 + 1);
    assert.ok(sim(9, z.id, (l) => l <= L5 - 1).h.mulai <= L5);
    for (let i = 0; i < 300; i++) { const r = sim(1 + (i % 9), z.id, () => Math.random() < 0.5); assert.ok(r.t.n <= r.t.maks && r.h.mulai >= 1 && r.h.mulai <= T.length + 1); }
  }
});

test('aturan buka Pulau 6: gerbang, tes penempatan, misi, dan lencana', async () => {
  const St = await import('../src/lib/store.ts');
  const S = St.baru();
  S.profil = { nama: 'Uji', kelas: 9, mode: 'dunia', minat: 'game' };
  for (const z of ZONA6) assert.ok(!St.zonaTerbuka(S, z), z.id + ' tertutup');
  S.tes = { mulai: 1, zona: { geo: E.awalBidang('geo', 6) } };
  assert.ok(St.zonaTerbuka(S, E.ZONA_BY.geo6) && !St.zonaTerbuka(S, E.ZONA_BY.data6));
  assert.ok(St.pulauTerbuka(S, 6) && St.terbuka(S, 'g61') && !St.terbuka(S, 'g62'));
  St.catatGerbang(S, 6, 9, true);
  for (const z of ZONA6) assert.ok(St.zonaTerbuka(S, z));
  for (const z of E.zonaPulau(5)) for (const id of z.main) assert.ok(St.kuasai(S, id), id);
  assert.ok(St.cekLencana(S).includes('gerbang6'));
  assert.ok(!St.misiTerbuka(S, 6));
  for (const id of St.SYARAT_MISI[6]) S.nodes[id] = { bintang: 2, tes: false, main: 1 };
  assert.ok(St.misiTerbuka(S, 6));
  for (const z of ZONA6) for (const id of z.seq) S.nodes[id] = { bintang: 3, tes: false, main: 1 };
  assert.deepEqual([St.posisi(S).id, St.posisi(S).pulau], ['misi', 6]);
  S.misi6 = { selesai: true };
  St.cekLencana(S);
  for (const k of ['bilangan6', 'aljabar6', 'ukur6', 'geo6', 'data6', 'pemadam', 'pulau6']) assert.ok(S.lencana.includes(k), k);
  assert.equal(St.posisi(S).id, 'gerbang7');
  assert.match(St.posisi(S).nama, /Samudra Eksponen/);
  for (const k of Object.keys(St.LENCANA)) { const s = G.lencana(k, 40); assert.ok(s.startsWith('<svg') && !/NaN|undefined/.test(s), k); }
});
