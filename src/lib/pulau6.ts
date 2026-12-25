/* Alsyams Math Quest: mesin soal Pulau 6, Kota Pythagoras (kelas 9, Kurikulum Merdeka fase D bagian akhir,
   Cambridge Lower Secondary Stage 9). Lima zona sesuai elemen CP: Bilangan, Aljabar, Pengukuran, Geometri, Analisis Data dan Peluang,
   ditambah level bonus Cambridge dan misi Tangga Pemadam. Polanya sama dengan Pulau 1 sampai 5: kunci, pengecoh dengan penjelasan,
   lima tingkat petunjuk (petunjuk 1 sampai 4 tidak menyebut jawaban), dan gambar bantu. Tanpa DOM, supaya bisa diuji dengan Node. */
import { pick, ri, shuffle, susun as susunA, susunP as susunPA } from './acak.ts';
import type { Calon as CalonE, InfoNode, Nilai, NodeId, Pilihan, Soal, Visual } from './engine.ts';
import { fmtN, type Titik } from './pulau2.ts';
import { fpb, kpk } from './pulau3.ts';
import { KEJADIAN_DADU, NAMA_SEGI, Z, dzT, koordL, lin, putarO } from './pulau4.ts';
import { garisL, nilaiS, pecI, sci, sup, vekL } from './pulau5.ts';

type Calon = Omit<CalonE, 'v'> & { v: Nilai | null };
type CalonS = { v: string | null; why: string } | null;

export type Bangun6 = 'limas' | 'limas3' | 'prisma3' | 'tabung' | 'kerucut' | 'kubus';
export type Ruas6 = { dari: Titik; ke: Titik; putus?: boolean; label?: string; warna?: number };
export type VisualP6 =
  | { type: 'garisAkar'; lo: number; hi: number; N: number; pangkat?: 2 | 3 }
  | { type: 'pitago'; a: number; b: number; la: string; lb: string; lc: string; persegi?: boolean }
  | { type: 'tangga6'; d: number; t: number; ld: string; lt: string; ll: string }
  | { type: 'pp6'; p: number; l: number; lp: string; ll: string; ld: string }
  | { type: 'rute6'; dx: number; dy: number; lx: string; ly: string; ld: string }
  | { type: 'balok6'; p: number; l: number; t: number; ld: string; lalas?: string }
  | { type: 'kartesius6'; maks: number; garis?: { a: number; b: number; c: number; label?: string }[]; titik?: { x: number; y: number; n?: string; hasil?: boolean }[]; ruas?: Ruas6[]; bangun?: { titik: Titik[]; hasil?: boolean }[] }
  | { type: 'juring6'; sudut: number; r: string; label?: string; sorot?: 'busur' | 'juring' }
  | { type: 'limas6'; s: string; t: string | null; m: string | null; rasio: number; bantu?: boolean }
  | { type: 'kerucut6'; r: string; t: string | null; s: string | null; rasio: number; bantu?: boolean }
  | { type: 'bola6'; r: string; setengah?: boolean }
  | { type: 'gabung6'; jenis: 'tabungKerucut' | 'tabungBola' | 'balokLimas'; bawah: string; t1: string; t2: string | null; m?: string | null; rasio1: number; rasio2: number }
  | { type: 'datar6'; jenis: 'atap' | 'arsir' | 'stadion'; p: number; l: number; satuan: string }
  | { type: 'jaring6'; jenis: Bangun6; r?: string; s?: string; sudut?: string }
  | { type: 'luasModel'; a: string; b: string; isi?: string[] }
  | { type: 'kuadratTitik'; n: number; a: number }
  | { type: 'kurva6'; a: number; titik?: { x: number; y: number }[]; puncak?: boolean }
  | { type: 'titikData'; judul: string; data: number[]; baru?: number; rata?: number }
  | { type: 'batangSumbu'; judul: string; kategori: string[]; ns: number[]; dasar: number; langkah: number; maks: number; tak?: boolean }
  | { type: 'pohon6'; tahap1: { n: string; p: string }[]; tahap2: { n: string; p: string }[] }
  | { type: 'juringWarna'; bagian: { n: string; k: number }[] }
  | { type: 'pemadam6'; d: number; bak: number; hA: number; hB: number; LA?: number | null; LB?: number | null; ld?: string };

// ---------- alat bantu ----------
const contohLain = (s: string) => s + ' Sekarang coba soalmu.';
const bersih = (cs: (Calon | null)[]): CalonE[] => cs.filter((c): c is CalonE => c != null && c.v != null);
const susunP = (jawab: CalonE, cands: (Calon | null)[], n = 4) => susunPA(jawab, bersih(cands), n);
const nonNol = (a: number, b: number) => { let x = 0; while (!x) x = ri(a, b); return x; };
const Rp = (n: number) => 'Rp' + fmtN(n);
const bulat = (x: number) => Number.isInteger(x) && Math.abs(x) <= 10000000;
const ifInt = (x: number) => (bulat(x) ? x : null);
const des = (n: number, dp: number) => dzT(n, dp);
const SUPD = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const dariSup = (s: string) => Number(s.split('').map((c) => (c === '⁻' ? '-' : SUPD.indexOf(c))).join(''));
/** Bentuk akar: akarL(6, 2) = "6√2", akarL(1, 5) = "√5", akarL(4, 1) = "4". */
export const akarL = (k: number, n: number) => (n === 1 ? Z(k) : (k === 1 ? '' : k === -1 ? '−' : Z(k)) + '√' + n);
/** Menyederhanakan √N menjadi k√n dengan n tanpa faktor kuadrat. */
export function sederhanaAkar(N: number): [number, number] {
  let k = 1, n = N;
  for (let f = 2; f * f <= n; f++) while (n % (f * f) === 0) { n /= f * f; k *= f; }
  return [k, n];
}
const akarN = (N: number) => akarL(...sederhanaAkar(N));
const kuadratSempurna = (n: number) => Number.isInteger(Math.sqrt(n));
/** Nilai label Pulau 6: bilangan biasa, bentuk akar, bilangan berpangkat, dan kelipatan π. NaN bila bukan bilangan. */
export function nilai6(t: string): number {
  let m: RegExpMatchArray | null;
  if ((m = t.match(/^(−?)(\d*)√(\d+)$/))) return (m[1] ? -1 : 1) * (m[2] ? +m[2] : 1) * Math.sqrt(+m[3]);
  if ((m = t.match(/^(−?)(\d+)([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/))) return (m[1] ? -1 : 1) * (+m[2]) ** dariSup(m[3]);
  if (t === 'π') return Math.PI;
  if ((m = t.match(/^([\d.]+)π$/))) return nilaiS(m[1]) * Math.PI;
  return nilaiS(t.replace(/^(naik|turun) /, (_, w) => (w === 'turun' ? '−' : '')));
}
function susunZ(answer: number, cands: (Calon | null)[], n = 4, fmt: (v: number) => string = (v) => fmtN(v)): Pilihan[] {
  return susunA(answer, bersih(cands), n, { min: -10000000, max: 10000000, fmt: (v) => fmt(Number(v)) });
}
/** Bilangan cacah (ukuran, banyak benda): pilihan pengisi tidak pernah nol atau negatif. */
function susunN(answer: number, cands: (Calon | null)[], fmt: (v: number) => string = (v) => fmtN(v)): Pilihan[] {
  return susunA(answer, bersih(cands), 4, { min: answer > 1 ? 1 : 0, max: 10000000, fmt: (v) => fmt(Number(v)) });
}
/** Pilihan berupa label; label bilangan dibandingkan nilainya, supaya tidak ada dua pilihan yang sama-sama benar. */
function susunS(jawab: string, cands: CalonS[], k = 4): Pilihan[] {
  const out: CalonE[] = [], lbl = new Set([jawab]), v0 = nilai6(jawab), vals = Number.isFinite(v0) ? [v0] : [];
  for (const c of cands) {
    if (!c || c.v == null || out.length >= k - 1 || lbl.has(c.v)) continue;
    const x = nilai6(c.v);
    if (Number.isFinite(x)) { if (vals.some((y) => Math.abs(y - x) <= 1e-9 * Math.max(1, Math.abs(x)))) continue; vals.push(x); }
    lbl.add(c.v); out.push({ v: c.v, why: c.why });
  }
  return susunPA({ v: jawab, why: null }, out, k);
}
/** Pilihan tetap (kata) dengan penjelasan untuk setiap pilihan yang salah. */
const pilihKata = (ans: string, daftar: { v: string; label: string; why: string }[]): Pilihan[] => daftar.map((d) => ({ v: d.v, label: d.label, why: d.v === ans ? null : d.why }));
const kartu = (judul: string, ...k: [string, string?][]): Visual => ({ type: 'kartu', judul, kartu: k.map(([atas, bawah]) => (bawah ? { atas, bawah } : { atas })) });
/** Menyusun satu soal: h berisi petunjuk 1 sampai 4 dan contoh kembar. */
function S6(node: NodeId, kind: string, prompt: string, visual: Visual | null, answer: Nilai, choices: Pilihan[], h: [string, string, string, string, string], hintVisual: Visual): Soal {
  return { node, kind, prompt, visual, answer, choices, hints: [h[0], h[1], h[2], h[3], contohLain(h[4])], hintVisual };
}
/** X × π sebagai bilangan bulat, atau null. pi ditulis "22/7" atau "3,14". */
export function piBulat(X: number, pi: string): number | null {
  const v = pi === '22/7' ? (X * 22) / 7 : (X * 314) / 100, b = Math.round(v);
  return Math.abs(v - b) < 1e-7 && b > 0 && b <= 10000000 ? b : null;
}
export const TRIPEL6: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25], [20, 21, 29], [10, 24, 26], [12, 35, 37], [18, 24, 30]];
const tripel = (maks = 100): [number, number, number] => { const [a, b, c] = pick(TRIPEL6.filter((t) => t[2] <= maks)); return Math.random() < 0.5 ? [a, b, c] : [b, a, c]; };

// =====================================================================
// Zona Bilangan
// =====================================================================
// B61: bilangan rasional dan irasional
/** Benar bila label adalah bilangan irasional. */
export const irasional = (t: string) => { const m = t.match(/√(\d+)$/); return t.includes('π') || (!!m && !kuadratSempurna(+m[1])); };
function labelRasional(): { v: string; why: string } {
  const j = ri(1, 5);
  if (j === 1) { const k = ri(2, 15); return { v: '√' + k * k, why: 'Akar itu tepat sama dengan ' + k + ', jadi rasional.' }; }
  if (j === 2) { const d = pick([3, 7, 9, 11, 13]); let n = 0; do n = ri(1, 20); while (n % d === 0); return { v: pecI(n, d), why: 'Bilangan itu sudah berbentuk pecahan a/b, jadi rasional.' }; }
  if (j === 3) { const p = pick(['0,333…', '0,121212…', '0,777…', '0,454545…', '1,666…']); return { v: p, why: 'Desimal yang angkanya berulang teratur bisa ditulis sebagai pecahan, jadi rasional.' }; }
  if (j === 4) { const n = ri(11, 99) * 10 + ri(1, 9); return { v: des(n, 2), why: 'Desimal yang berhenti bisa ditulis sebagai pecahan, jadi rasional.' }; }
  return { v: '−' + ri(2, 30), why: 'Bilangan bulat bisa ditulis sebagai pecahan dengan penyebut 1, jadi rasional.' };
}
function labelIrasional(): { v: string; why: string } {
  if (Math.random() < 0.15) return { v: 'π', why: 'Desimal π tidak berhenti dan tidak berulang, jadi irasional.' };
  let n = 0; do n = ri(2, 120); while (kuadratSempurna(n));
  return { v: '√' + n, why: n + ' bukan bilangan kuadrat, jadi akarnya irasional.' };
}
function genB61(): Soal {
  const r = Math.random();
  const kartuJenis = kartu('Dua jenis bilangan', ['a/b', 'rasional: bisa ditulis sebagai pecahan'], ['√2, π', 'irasional: desimalnya tidak berhenti dan tidak berulang']);
  if (r < 0.35) {
    const L = Math.random() < 0.5 ? labelIrasional() : labelRasional(), ans = irasional(L.v) ? 'irasional' : 'rasional';
    return S6('b61', 'jenisBil', 'Apakah ' + L.v + ' bilangan rasional atau irasional?', null, ans,
      pilihKata(ans, [{ v: 'rasional', label: 'Rasional', why: L.why }, { v: 'irasional', label: 'Irasional', why: L.why }]),
      ['Bilangan rasional bisa ditulis sebagai pecahan a/b. Bilangan irasional tidak bisa.', 'Desimal yang berhenti atau berulang teratur adalah bilangan rasional.', 'Lihat kartu: ciri kedua jenis bilangan.', L.v.includes('√') ? 'Periksa: apakah bilangan di bawah tanda akar adalah bilangan kuadrat seperti 4, 9, 16, 25?' : 'Bisakah ' + L.v + ' ditulis tepat sebagai pecahan? Kalau bisa, rasional. Kalau tidak, irasional.', 'Contoh: √36 = 6 rasional, sedangkan √6 = 2,449… irasional.'], kartuJenis);
  }
  if (r < 0.7) {
    const cariIr = Math.random() < 0.6, benar = cariIr ? labelIrasional() : labelRasional(), salah: { v: string; why: string }[] = [];
    while (salah.length < 3) { const c = cariIr ? labelRasional() : labelIrasional(); if (!salah.some((s) => s.v === c.v)) salah.push(c); }
    return S6('b61', cariIr ? 'manaIrasional' : 'manaRasional', 'Manakah yang merupakan bilangan ' + (cariIr ? 'irasional' : 'rasional') + '?', null, benar.v, susunS(benar.v, salah),
      ['Periksa setiap pilihan: bisakah ditulis sebagai pecahan a/b?', 'Akar dari bilangan kuadrat adalah bilangan bulat. Akar dari bilangan lain irasional.', 'Lihat kartu: ciri kedua jenis bilangan.', cariIr ? 'Coret bilangan bulat, pecahan, desimal yang berhenti, desimal yang berulang, dan akar dari bilangan kuadrat.' : 'Coret π dan akar dari bilangan yang bukan bilangan kuadrat.', 'Contoh: di antara √25, 0,8, 2/9, dan √11, yang irasional hanya √11.'], kartuJenis);
  }
  if (r < 0.87) {
    let a = 0, b = 0; do { a = ri(1, 9); b = ri(2, 10); } while (a === b || fpb(a, b) !== 1);
    const ans = pecI(a, b);
    return S6('b61', 'akarPecahan', '√(' + a * a + '/' + b * b + ') = ?', null, ans,
      susunS(ans, [{ v: pecI(a * a, b), why: 'Penyebutnya sudah diakarkan, tetapi pembilangnya belum.' }, { v: pecI(a, b * b), why: 'Penyebutnya juga harus diakarkan.' }, { v: pecI(b, a), why: 'Pembilang dan penyebutnya terbalik.' }, { v: pecI(a * a, 2 * b * b), why: 'Akar kuadrat bukan dibagi 2.' }]),
      ['Akar sebuah pecahan = akar pembilang per akar penyebut.', 'Cari bilangan yang kalau dikuadratkan hasilnya ' + a * a + ', lalu ' + b * b + '.', 'Lihat kartu: pembilang dan penyebut diakarkan terpisah.', 'Hitung √' + a * a + ' dan √' + b * b + ', lalu tulis sebagai pecahan.', 'Contoh: √(9/16) = 3/4, karena 3/4 × 3/4 = 9/16. Hasilnya rasional.'],
      kartu('Akarkan terpisah', ['√' + a * a, 'pembilang'], ['√' + b * b, 'penyebut']));
  }
  const k = pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 15]), N = des(k * k, 2), ans = des(k, 1);
  return S6('b61', 'akarDesimal', '√' + N + ' = ?', null, ans,
    susunS(ans, [{ v: des(k, 2), why: 'Kuadratkan untuk memeriksa: ' + des(k, 2) + ' × ' + des(k, 2) + ' jauh lebih kecil dari ' + N + '.' }, { v: String(k), why: 'Kuadratkan untuk memeriksa: ' + k + ' × ' + k + ' = ' + k * k + ', bukan ' + N + '.' }, { v: des(k * k * 5, 3), why: 'Akar kuadrat bukan dibagi 2.' }]),
    ['Akar kuadrat dari ' + N + ' adalah bilangan yang kuadratnya ' + N + '.', 'Tulis ' + N + ' sebagai pecahan per 100.', 'Lihat kartu: akar pembilang dan akar penyebut.', 'Hitung √' + k * k + ' dan √100, lalu bagi.', 'Contoh: √0,49 = √(49/100) = 7/10 = 0,7.'],
    kartu(N + ' = ' + k * k + '/100', ['√' + k * k, 'pembilang'], ['√100', 'penyebut']));
}

// B62: bentuk akar
const FAKTOR_AKAR = [2, 3, 5, 6, 7, 10];
function genB62(): Soal {
  const r = Math.random();
  if (r < 0.32) {
    const n = pick(FAKTOR_AKAR), k = ri(2, n > 5 ? 5 : 8), N = k * k * n, ans = akarL(k, n);
    return S6('b62', 'sederhanaAkar', 'Sederhanakan √' + N + '.', null, ans,
      susunS(ans, [{ v: akarL(k * k, n), why: '√' + k * k + ' harus diakarkan dulu sebelum keluar dari tanda akar.' }, { v: akarL(n, k), why: 'Yang keluar dari tanda akar adalah akar dari bilangan kuadratnya.' }, { v: akarL(k, N / k), why: 'Setelah ' + k + ' keluar, bilangan di bawah akar harus dibagi ' + k * k + '.' }, { v: akarL(k + 1, n), why: 'Kuadratkan untuk memeriksa: hasilnya harus ' + N + '.' }]),
      ['Cari faktor ' + N + ' yang merupakan bilangan kuadrat (4, 9, 16, 25, …) dan sebesar mungkin.', 'Akar dari hasil kali = hasil kali akarnya: √(a × b) = √a × √b.', 'Lihat kartu: ' + N + ' dipecah menjadi dua faktor.', N + ' = ' + k * k + ' × ' + n + '. Akarkan ' + k * k + ', dan biarkan ' + n + ' di bawah tanda akar.', 'Contoh: √507 = √(169 × 3) = 13√3.'],
      kartu(N + ' = ' + k * k + ' × ' + n, ['√' + k * k, 'bilangan kuadrat'], ['√' + n, 'tetap di dalam akar']));
  }
  if (r < 0.55) {
    let p = 0, q = 0, a = 1, b = 1;
    do { p = pick([2, 3, 5, 6, 7, 8, 10, 12]); q = pick([2, 3, 5, 6, 7, 8, 10, 12]); a = Math.random() < 0.5 ? 1 : ri(2, 4); b = a === 1 ? 1 : ri(2, 4); } while (p === q);
    const [k, n] = sederhanaAkar(p * q), ans = akarL(a * b * k, n), A = akarL(a, p), B = akarL(b, q);
    return S6('b62', 'kaliAkar', A + ' × ' + B + ' = ?', null, ans,
      susunS(ans, [{ v: akarL(a * b, p + q), why: 'Bilangan di bawah akar dikali, bukan dijumlah.' }, { v: a > 1 ? akarL((a + b) * k, n) : akarL(p * q, 1), why: a > 1 ? 'Bilangan di depan akar juga dikali, bukan dijumlah.' : 'Itu hasil kali ' + p + ' dan ' + q + '. Hasilnya masih harus diakarkan.' }, { v: akarL(a * b * k + 1, n), why: 'Hitung lagi hasil kalinya.' }, { v: akarL(a * b * k, n + 1), why: 'Hitung lagi bilangan di bawah tanda akar.' }]),
      ['Kalikan bilangan di luar dengan yang di luar, dan yang di bawah akar dengan yang di bawah akar.', '√a × √b = √(a × b).', 'Lihat kartu: dua bagian dihitung terpisah.', 'Hitung ' + (a > 1 ? a + ' × ' + b + ' dan ' : '') + '√(' + p + ' × ' + q + '), lalu sederhanakan kalau bisa.', 'Contoh: 2√11 × 5√22 = 10√242 = 10 × 11√2 = 110√2.'],
      kartu('Kali terpisah', [a + ' × ' + b, 'di luar akar'], ['√(' + p + ' × ' + q + ')', 'di dalam akar']));
  }
  if (r < 0.75) {
    const n = pick(FAKTOR_AKAR); let a = 0, b = 0; do { a = ri(2, 9); b = ri(1, 8); } while (a === b);
    const plus = Math.random() < 0.6 || a < b, c = plus ? a + b : a - b, ans = akarL(c, n);
    return S6('b62', 'jumlahAkar', akarL(a, n) + (plus ? ' + ' : ' − ') + akarL(b, n) + ' = ?', null, ans,
      susunS(ans, [{ v: plus ? akarL(a + b, 2 * n) : akarL(a - b, 1), why: plus ? 'Bilangan di bawah akar tetap ' + n + ', tidak ikut dijumlah.' : 'Akar ' + n + ' tidak hilang. Yang dikurangi hanya bilangan di depannya.' }, { v: akarL(a * b, n), why: 'Bilangan di depan akar ' + (plus ? 'dijumlah' : 'dikurangi') + ', bukan dikali.' }, { v: akarL(plus ? Math.abs(a - b) : a + b, n), why: 'Perhatikan tanda operasinya.' }, { v: akarL(c + 1, n), why: 'Hitung lagi bilangan di depan akar.' }]),
      ['√' + n + ' diperlakukan seperti benda yang sejenis, sama seperti x.', 'Bayangkan ' + a + 'x ' + (plus ? '+' : '−') + ' ' + (b === 1 ? '' : b) + 'x.', 'Lihat kartu: yang dihitung hanya bilangan di depan akar.', 'Hitung ' + a + (plus ? ' + ' : ' − ') + b + ', lalu tulis √' + n + ' di belakangnya.', 'Contoh: 7√11 − 2√11 = 5√11.'],
      kartu('Suku sejenis', [a + ' kali', 'akar ' + n], [b + ' kali', 'akar ' + n]));
  }
  if (r < 0.88) {
    const n = pick([2, 3, 5, 6, 7]), a = ri(2, 6), ans = a * a * n;
    return S6('b62', 'kuadratAkar', '(' + akarL(a, n) + ')² = ?', null, ans,
      susunN(ans, [{ v: a * n, why: 'Bilangan ' + a + ' di depan akar juga harus dikuadratkan.' }, { v: a * a * n * n, why: '(√' + n + ')² = ' + n + ', bukan ' + n + '².' }, { v: 2 * a * n, why: 'Kuadrat berarti dikali dirinya sendiri, bukan dikali 2.' }]),
      ['Kuadrat berarti dikali dengan dirinya sendiri.', '(' + akarL(a, n) + ')² = ' + a + '² × (√' + n + ')².', 'Lihat kartu: dua bagian dikuadratkan terpisah.', 'Hitung ' + a + '², lalu kalikan ' + n + '.', 'Contoh: (3√11)² = 9 × 11 = 99.'],
      kartu('Kuadratkan terpisah', [a + '²', 'di luar akar'], ['(√' + n + ')²', 'kembali menjadi ' + n]));
  }
  const n = pick([2, 3, 5]); let a = 0, b = 0; do { a = ri(2, 5); b = ri(2, 6); } while (a === b);
  const A = a * a * n, B = b * b * n, ans = akarL(a + b, n);
  return S6('b62', 'gabungAkar', '√' + A + ' + √' + B + ' = ?', null, ans,
    susunS(ans, [{ v: '√' + (A + B), why: 'Akar tidak boleh dijumlahkan di bawah satu tanda akar: √9 + √16 = 7, bukan √25.' }, { v: akarL(a + b, 2 * n), why: 'Bilangan di bawah akar tetap ' + n + '.' }, { v: akarL(a * b, n), why: 'Bilangan di depan akar dijumlah, bukan dikali.' }, { v: akarL(a * a + b * b, n), why: 'Akarkan bilangan kuadratnya dulu sebelum menjumlahkan.' }]),
    ['Sederhanakan setiap akar dulu.', A + ' = ' + a * a + ' × ' + n + ' dan ' + B + ' = ' + b * b + ' × ' + n + '.', 'Lihat kartu: kedua akar punya bagian √' + n + ' yang sama.', 'Tulis keduanya sebagai kelipatan √' + n + ', lalu jumlahkan bilangan di depannya.', 'Contoh: √28 + √63 = 2√7 + 3√7 = 5√7.'],
    kartu('Sederhanakan dulu', ['√' + A, '√(' + a * a + ' × ' + n + ')'], ['√' + B, '√(' + b * b + ' × ' + n + ')']));
}

// B63: pangkat bulat negatif dan pangkat dari pangkat
function genB63(): Soal {
  const r = Math.random(), polaNeg = (a: number): Visual => kartu('Pola pangkat ' + a, [a + '²', 'bernilai ' + a * a], [a + '¹', 'bernilai ' + a], [a + '⁰', 'bernilai 1'], [a + '⁻¹', 'dibagi ' + a + ' lagi']);
  if (r < 0.28) {
    const a = pick([2, 3, 4, 5, 10]), n = ri(1, a === 2 ? 5 : a === 3 ? 4 : 3), v = a ** n, ans = pecI(1, v);
    return S6('b63', 'nilaiNeg', a + sup(-n) + ' = ?', null, ans,
      susunS(ans, [{ v: '−' + v, why: 'Pangkat negatif tidak membuat hasilnya negatif.' }, { v: String(v), why: 'Itu ' + a + sup(n) + '. Pangkat negatif berarti kebalikannya.' }, { v: pecI(1, a * n), why: a + sup(n) + ' berarti ' + a + ' dikali sendiri ' + n + ' kali, bukan ' + a + ' × ' + n + '.' }, { v: pecI(-1, v), why: 'Pangkat negatif tidak membuat hasilnya negatif.' }]),
      ['Pangkat negatif berarti kebalikan: satu dibagi bilangan berpangkat positif.', 'Setiap pangkat turun satu, hasilnya dibagi ' + a + '.', 'Lihat kartu: teruskan polanya ke pangkat negatif.', 'Hitung ' + a + sup(n) + ', lalu tulis kebalikannya.', 'Contoh: 6⁻² = 1/6² = 1/36.'], polaNeg(a));
  }
  if (r < 0.42) {
    const a = pick([2, 3, 5, 6, 7, 10]); let n = 0; do n = ri(2, 6); while (n === a);
    const ans = a + sup(-n);
    return S6('b63', 'tulisNeg', 'Tulis 1/' + a + sup(n) + ' sebagai bilangan berpangkat negatif.', null, ans,
      susunS(ans, [{ v: a + sup(n), why: 'Itu bilangan aslinya, belum kebalikannya.' }, { v: '−' + a + sup(n), why: 'Tanda negatif ada di pangkat, bukan di depan bilangan.' }, { v: n + sup(-a), why: 'Bilangan pokoknya tetap ' + a + ', pangkatnya ' + n + '.' }, { v: a + sup(-n - 1), why: 'Pangkatnya sama dengan pangkat di penyebut, hanya tandanya yang berubah.' }]),
      ['Satu dibagi bilangan berpangkat bisa ditulis tanpa pecahan dengan pangkat negatif.', 'Bilangan pokoknya tetap ' + a + '.', 'Lihat kartu: pola pangkat yang turun terus.', 'Pangkat di penyebut adalah ' + n + '. Pindahkan ke atas dan ubah tandanya.', 'Contoh: 1/4³ = 4⁻³.'], polaNeg(a));
  }
  if (r < 0.65) {
    const a = pick([2, 3, 5, 7, 10]), kali = Math.random() < 0.55; let m = 0, n = 0, e = 0;
    do { m = ri(-6, 8); n = ri(-7, -1); e = kali ? m + n : m - n; } while (!m || !e || Math.abs(e) > 12 || m === n);
    const ans = a + sup(e);
    return S6('b63', kali ? 'kaliNeg' : 'bagiNeg', 'Sederhanakan ' + a + sup(m) + (kali ? ' × ' : ' : ') + a + sup(n) + '.', null, ans,
      susunS(ans, [{ v: a + sup(kali ? m - n : m + n), why: kali ? 'Pada perkalian, pangkatnya dijumlah: ' + Z(m) + ' ditambah ' + Z(n) + '.' : 'Pada pembagian, pangkatnya dikurangi. Mengurangi bilangan negatif sama dengan menambah.' }, { v: Math.abs(m * n) < 40 ? a + sup(m * n) : null, why: 'Pangkatnya ' + (kali ? 'dijumlah' : 'dikurangi') + ', bukan dikali.' }, { v: a + sup(-e), why: 'Perhatikan tanda pangkatnya.' }, { v: a + sup(e + 1), why: 'Hitung lagi pangkatnya.' }]),
      ['Sifat pangkat tetap berlaku untuk pangkat negatif.', kali ? 'Pada perkalian bilangan berpokok sama, pangkatnya dijumlah.' : 'Pada pembagian bilangan berpokok sama, pangkatnya dikurangi.', 'Lihat kartu: kedua pangkat dan operasinya.', 'Hitung ' + Z(m) + (kali ? ' + (' : ' − (') + Z(n) + '), bilangan pokoknya tetap ' + a + '.', kali ? 'Contoh: 6⁴ × 6⁻⁷ = 6⁻³.' : 'Contoh: 6⁴ : 6⁻³ = 6⁷.'],
      kartu(kali ? 'Pangkat dijumlah' : 'Pangkat dikurangi', [Z(m), 'pangkat pertama'], [Z(n), 'pangkat kedua']));
  }
  if (r < 0.83) {
    const a = pick([2, 3, 5, 7, 10]); let m = 0, n = 0; do { m = nonNol(-4, 5); n = ri(2, 5); } while (Math.abs(m) === 1 || m + n === m * n || !(m + n));
    const ans = a + sup(m * n);
    return S6('b63', 'pangkatPangkat', 'Sederhanakan (' + a + sup(m) + ')' + sup(n) + '.', null, ans,
      susunS(ans, [{ v: a + sup(m + n), why: 'Pangkat dari pangkat: pangkatnya dikali, bukan dijumlah.' }, { v: a * n + sup(m), why: 'Bilangan pokoknya tetap ' + a + '.' }, { v: a + sup(-m * n), why: 'Perhatikan tanda pangkatnya.' }, { v: a + sup(m * n + m), why: 'Hitung lagi: ada ' + n + ' kelompok, setiap kelompok berpangkat ' + Z(m) + '.' }]),
      ['(' + a + sup(m) + ')' + sup(n) + ' berarti ' + a + sup(m) + ' dikali dirinya sendiri sebanyak ' + n + ' kali.', 'Pangkatnya dijumlah berulang, jadi sama dengan dikali.', 'Lihat kartu: ' + n + ' kelompok yang sama.', 'Hitung ' + n + ' × ' + (m < 0 ? '(' + Z(m) + ')' : m) + ', bilangan pokoknya tetap ' + a + '.', 'Contoh: (4³)⁵ = 4¹⁵.'],
      kartu('Pangkat dari pangkat', [a + sup(m), 'satu kelompok'], [n + ' kali', 'banyak kelompok']));
  }
  let a = 0, b = 0; do { a = ri(1, 7); b = ri(2, 7); } while (a === b || fpb(a, b) !== 1);
  const n = Math.max(a, b) <= 4 ? ri(1, 3) : ri(1, 2), ans = pecI(b ** n, a ** n);
  return S6('b63', 'pecahanNeg', '(' + a + '/' + b + ')' + sup(-n) + ' = ?', null, ans,
    susunS(ans, [{ v: pecI(a ** n, b ** n), why: 'Pangkat negatif membalik pecahannya. Itu untuk pangkat positif.' }, { v: pecI(-(a ** n), b ** n), why: 'Pangkat negatif tidak membuat hasilnya negatif.' }, { v: pecI(-(b ** n), a ** n), why: 'Pecahannya sudah terbalik, tetapi hasilnya tidak menjadi negatif.' }, { v: n > 1 ? pecI(b * n, a * n + 1) : pecI(b + 1, a), why: 'Balik pecahannya, lalu pangkatkan pembilang dan penyebut.' }]),
    ['Pangkat negatif berarti kebalikan.', 'Kebalikan dari sebuah pecahan: pembilang dan penyebutnya ditukar.', 'Lihat kartu: balik dulu, baru pangkatkan.', 'Tukar ' + a + ' dan ' + b + ', lalu pangkatkan keduanya dengan ' + n + '.', 'Contoh: (2/9)⁻² = (9/2)² = 81/4.'],
    kartu('Dua langkah', ['balik', 'tukar pembilang dan penyebut'], ['pangkat ' + n, 'untuk keduanya']));
}

// B64: memperkirakan nilai akar
function genB64(): Soal {
  const r = Math.random();
  if (r < 0.55) {
    const k = ri(2, 14); let N = 0; do N = ri(k * k + 1, (k + 1) ** 2 - 1); while (kuadratSempurna(N));
    const vis: Visual = { type: 'garisAkar', lo: k, hi: k + 1, N };
    if (r < 0.28) {
      const L = (x: number) => x + ' dan ' + (x + 1), ans = L(k);
      return S6('b64', 'antaraBulat', '√' + N + ' terletak di antara dua bilangan bulat berurutan, yaitu …', null, ans,
        susunS(ans, [{ v: L(k + 1), why: (k + 1) + '² = ' + (k + 1) ** 2 + ' sudah lebih dari ' + N + '.' }, { v: L(k - 1), why: k + '² = ' + k * k + ' masih kurang dari ' + N + '.' }, { v: L(Math.floor(N / 2)) !== ans ? L(Math.floor(N / 2)) : L(k + 2), why: 'Akar kuadrat bukan setengahnya. Cari bilangan yang kuadratnya mendekati ' + N + '.' }]),
        ['Cari dua bilangan kuadrat yang mengapit ' + N + '.', 'Daftar bilangan kuadrat: 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144, 169, 196, 225.', 'Lihat garis bilangan: ' + N + ' ada di antara ' + k * k + ' dan ' + (k + 1) ** 2 + '.', 'Akarkan ' + k * k + ' dan ' + (k + 1) ** 2 + '.', 'Contoh: 40 ada di antara 36 dan 49, jadi √40 ada di antara 6 dan 7.'], vis);
    }
    const ans = Math.round(Math.sqrt(N)), lain = ans === k ? k + 1 : k;
    return S6('b64', 'bulatTerdekat', 'Bilangan bulat yang paling dekat dengan √' + N + ' adalah …', null, ans,
      susunN(ans, [{ v: lain, why: lain + '² = ' + lain * lain + ' lebih jauh dari ' + N + ' dibanding pilihan yang lain.' }, { v: Math.round(N / 2), why: 'Akar kuadrat bukan setengahnya.' }, { v: ans > lain ? ans + 1 : ans - 1, why: 'Kuadratkan untuk memeriksa: hasilnya terlalu jauh dari ' + N + '.' }]),
      ['Cari bilangan kuadrat yang paling dekat dengan ' + N + '.', N + ' ada di antara ' + k * k + ' dan ' + (k + 1) ** 2 + '.', 'Lihat garis bilangan: ' + N + ' lebih dekat ke ujung yang mana?', 'Bandingkan jaraknya: ' + N + ' − ' + k * k + ' dan ' + (k + 1) ** 2 + ' − ' + N + '. Akarkan bilangan kuadrat yang lebih dekat.', 'Contoh: 60 lebih dekat ke 64 daripada ke 49, jadi √60 paling dekat dengan 8.'], vis);
  }
  if (r < 0.75) {
    const besar = Math.random() < 0.5, xs: { L: string; q: number }[] = [];
    while (xs.length < 4) {
      const j = ri(1, 3); let c: { L: string; q: number };
      if (j === 1) { const n = ri(20, 90); c = { L: '√' + n, q: n }; }
      else if (j === 2) { const a = ri(2, 4), n = pick([2, 3, 5, 6, 7]); c = { L: akarL(a, n), q: a * a * n }; }
      else { const a = ri(5, 9); c = { L: String(a), q: a * a }; }
      if (c.q >= 18 && c.q <= 95 && !(c.L[0] === '√' && kuadratSempurna(c.q)) && xs.every((x) => Math.abs(x.q - c.q) >= 3)) xs.push(c);
    }
    const j = xs.reduce((a, b) => ((besar ? b.q > a.q : b.q < a.q) ? b : a));
    return S6('b64', besar ? 'akarTerbesar' : 'akarTerkecil', 'Mana yang nilainya paling ' + (besar ? 'besar' : 'kecil') + '? ' + xs.map((x) => x.L).join(';  '), null, j.L,
      susunS(j.L, xs.filter((x) => x !== j).map((x) => ({ v: x.L, why: 'Kuadratnya ' + x.q + '. Ada pilihan yang kuadratnya lebih ' + (besar ? 'besar' : 'kecil') + '.' }))),
      ['Bilangan positif bisa dibandingkan lewat kuadratnya.', 'Kuadrat dari √n adalah n. Kuadrat dari a√n adalah a² × n.', 'Lihat kartu: cara mengubah setiap bentuk menjadi kuadratnya.', 'Kuadratkan keempat bilangan, lalu cari yang paling ' + (besar ? 'besar' : 'kecil') + '.', 'Contoh: 3√2, 5, dan √20 kuadratnya 18, 25, dan 20, jadi 5 paling besar.'],
      kartu('Bandingkan kuadratnya', ['√n', 'kuadratnya n'], ['a√n', 'kuadratnya a² × n']));
  }
  if (r < 0.87) {
    const k = ri(1, 6); const N = ri(k ** 3 + 1, (k + 1) ** 3 - 1), L = (x: number) => x + ' dan ' + (x + 1), ans = L(k);
    return S6('b64', 'antaraKubik', 'Akar pangkat tiga dari ' + N + ' (ditulis ³√' + N + ') terletak di antara dua bilangan bulat berurutan, yaitu …', null, ans,
      susunS(ans, [{ v: L(k + 1), why: (k + 1) + '³ = ' + (k + 1) ** 3 + ' sudah lebih dari ' + N + '.' }, { v: k > 1 ? L(k - 1) : L(k + 2), why: k > 1 ? k + '³ = ' + k ** 3 + ' masih kurang dari ' + N + '.' : 'Pangkatkan tiga untuk memeriksa: hasilnya terlalu besar.' }, { v: L(Math.floor(Math.sqrt(N))) !== ans ? L(Math.floor(Math.sqrt(N))) : L(k + 3), why: 'Itu untuk akar kuadrat. Yang ditanya akar pangkat tiga.' }]),
      ['Cari dua bilangan kubik yang mengapit ' + N + '.', 'Bilangan kubik: 1, 8, 27, 64, 125, 216, 343.', 'Lihat garis bilangan: ' + N + ' ada di antara ' + k ** 3 + ' dan ' + (k + 1) ** 3 + '.', 'Cari bilangan yang pangkat tiganya ' + k ** 3 + ' dan ' + (k + 1) ** 3 + '.', 'Contoh: 50 ada di antara 27 dan 64, jadi ³√50 ada di antara 3 dan 4.'],
      { type: 'garisAkar', lo: k, hi: k + 1, N, pangkat: 3 });
  }
  let N = 0, b = 0;
  for (;;) { // b = persepuluhan terdekat, dan kuadrat terdekat menunjuk ke bilangan yang sama
    N = ri(3, 98); if (kuadratSempurna(N)) continue;
    const s = Math.sqrt(N) * 10, lo = Math.floor(s), dLo = N * 100 - lo * lo, dHi = (lo + 1) ** 2 - N * 100;
    b = Math.round(s); if (Math.abs(s - lo - 0.5) > 0.15 && (dLo < dHi) === (b === lo) && b % 10) break;
  }
  const s = Math.floor(Math.sqrt(N) * 10), ans = des(b, 1), T = (x: number) => des(x, 1) + '² = ' + des(x * x, 2);
  return S6('b64', 'satuDesimal', 'Berapa nilai √' + N + ' dibulatkan sampai satu angka di belakang koma?', null, ans,
    susunS(ans, [{ v: des(b === s ? s + 1 : s, 1), why: 'Kuadratnya ' + des((b === s ? s + 1 : s) ** 2, 2) + ', lebih jauh dari ' + N + '.' }, { v: des(b + 3, 1), why: 'Kuadratnya ' + des((b + 3) ** 2, 2) + ', terlalu besar.' }, { v: des(b - 3, 1), why: 'Kuadratnya ' + des((b - 3) ** 2, 2) + ', terlalu kecil.' }, { v: des(N * 5, 1), why: 'Akar kuadrat bukan setengahnya.' }]),
    ['Tentukan dulu √' + N + ' ada di antara dua bilangan bulat mana.', 'Coba bilangan satu desimal, kuadratkan, lalu bandingkan dengan ' + N + '.', 'Lihat kartu: dua percobaan yang mengapit ' + N + '.', 'Dari kedua percobaan di kartu, pilih yang kuadratnya lebih dekat ke ' + N + '.', 'Contoh: 4,1² = 16,81 dan 4,2² = 17,64, jadi √17 dibulatkan menjadi 4,1.'],
    kartu('Percobaan', [T(s), s * s < N * 100 ? 'kurang dari ' + N : ''], [T(s + 1), 'lebih dari ' + N]));
}

// B65: operasi dengan notasi ilmiah
function genB65(): Soal {
  const r = Math.random();
  if (r < 0.28) {
    let a = 0, b = 0; do { b = ri(2, 8); a = ri(1, 9) * (Math.random() < 0.5 ? b : 1); } while (a > 9 || a === b || (a * 10) % b !== 0);
    const e1 = ri(4, 9); let e2 = 0; do e2 = nonNol(-4, 6); while (e1 - e2 > 12 || e1 === e2);
    const kecil = a < b, m = kecil ? des((a * 100) / b, 1) : des((a * 10) / b, 1), e = e1 - e2 - (kecil ? 1 : 0), ans = sci(m, e);
    return S6('b65', 'bagiIlmiah', '(' + sci(String(a), e1) + ') : (' + sci(String(b), e2) + ') = ?', null, ans,
      susunS(ans, [{ v: sci(m, e1 + e2), why: 'Pada pembagian, pangkat 10 dikurangi, bukan dijumlah.' }, { v: kecil ? sci(m, e + 1) : sci(m, e + 2), why: kecil ? 'Hasil bagi angka depannya kurang dari 1. Saat koma digeser ke kanan satu tempat, pangkatnya berkurang satu.' : 'Hitung lagi selisih pangkatnya.' }, { v: a * b < 10 ? sci(String(a * b), e) : sci(des(a * b, 1), e), why: 'Angka depannya dibagi, bukan dikali.' }, { v: sci(m, e - 1), why: 'Hitung lagi selisih pangkatnya.' }]),
      ['Bagi angka depan dengan angka depan, dan pangkat 10 dengan pangkat 10.', 'Pada pembagian, pangkat 10 dikurangi.', 'Lihat kartu: dua bagian dihitung terpisah.', 'Hitung ' + a + ' : ' + b + ' dan ' + e1 + ' − ' + (e2 < 0 ? '(' + Z(e2) + ')' : e2) + '. Kalau angka depannya kurang dari 1, ubah lagi ke notasi ilmiah.', 'Contoh: (6 × 10²²) : (3 × 10²) = 2 × 10²⁰.'],
      kartu('Bagi terpisah', [a + ' : ' + b, 'angka depan'], ['10' + sup(e1) + ' : 10' + sup(e2), 'pangkat dikurangi']));
  }
  if (r < 0.52) {
    const plus = Math.random() < 0.7, e = ri(3, 8), a = ri(plus ? 1 : 3, 8), b = ri(1, 9), M = plus ? a * 10 + b : a * 10 - b, ans = sci(des(M, 1), e);
    return S6('b65', plus ? 'tambahIlmiah' : 'kurangIlmiah', sci(String(a), e) + (plus ? ' + ' : ' − ') + sci(String(b), e - 1) + ' = ?', null, ans,
      susunS(ans, [{ v: plus && a + b < 10 ? sci(String(a + b), e) : !plus && a > b ? sci(String(a - b), e) : sci(des(M, 1), e + 1), why: 'Pangkat 10-nya berbeda, jadi samakan dulu sebelum menghitung angka depan.' }, { v: sci(des(M, 1), 2 * e - 1), why: 'Pangkat 10 tidak dijumlah pada ' + (plus ? 'penjumlahan' : 'pengurangan') + '.' }, { v: sci(des(M, 1), e - 1), why: 'Periksa pangkat 10 yang dipakai setelah disamakan.' }, { v: sci(des(plus ? a * 10 - b : a * 10 + b, 1), e), why: 'Perhatikan tanda operasinya.' }]),
      ['Untuk ' + (plus ? 'menambah' : 'mengurangi') + ', pangkat 10 kedua bilangan harus sama dulu.', 'Ubah ' + sci(String(b), e - 1) + ' menjadi … × 10' + sup(e) + '.', 'Lihat kartu: kedua bilangan dengan pangkat yang sama.', 'Hitung ' + a + (plus ? ' + ' : ' − ') + des(b, 1) + ', pangkat 10-nya tetap ' + e + '.', 'Contoh: 5 × 10¹⁶ + 2 × 10¹⁵ = 5 × 10¹⁶ + 0,2 × 10¹⁶ = 5,2 × 10¹⁶.'],
      kartu('Samakan pangkatnya', [String(a), '× 10' + sup(e)], [des(b, 1), '× 10' + sup(e)]));
  }
  if (r < 0.75) {
    const n = ri(1, 3), kali = Math.random() < 0.6, M = ri(12, 989), dp = ri(0, 1); if (M % 10 === 0) return genB65();
    const awal = des(M, dp), ans = kali ? des(M, dp + n) : dp >= n ? des(M, dp - n) : fmtN(M * 10 ** (n - dp));
    const balik = kali ? (dp >= n ? des(M, dp - n) : fmtN(M * 10 ** (n - dp))) : des(M, dp + n);
    return S6('b65', kali ? 'kali10neg' : 'bagi10neg', awal + (kali ? ' × ' : ' : ') + '10' + sup(-n) + ' = ?', null, ans,
      susunS(ans, [{ v: balik, why: kali ? 'Mengali dengan 10' + sup(-n) + ' membuat bilangan lebih kecil, bukan lebih besar.' : 'Membagi dengan 10' + sup(-n) + ' sama dengan mengali dengan 10' + sup(n) + ', jadi hasilnya lebih besar.' }, { v: '−' + ans, why: 'Pangkat negatif tidak membuat hasilnya negatif.' }, { v: kali ? des(M, dp + n + 1) : fmtN(M * 10 ** (n + 1 - dp)), why: 'Koma bergeser ' + n + ' tempat. Hitung lagi.' }]),
      ['10' + sup(-n) + ' = 1/' + fmtN(10 ** n) + '.', kali ? 'Mengali dengan 1/' + fmtN(10 ** n) + ' sama dengan membagi ' + fmtN(10 ** n) + '.' : 'Membagi dengan 1/' + fmtN(10 ** n) + ' sama dengan mengali ' + fmtN(10 ** n) + '.', 'Lihat kartu: arah geseran koma.', 'Geser koma pada ' + awal + ' sebanyak ' + n + ' tempat ke ' + (kali ? 'kiri' : 'kanan') + '.', kali ? 'Contoh: 36 × 10⁻² = 0,36.' : 'Contoh: 3,6 : 10⁻² = 360.'],
      kartu('Geser koma', [awal, 'bilangan asal'], [n + ' tempat', 'ke ' + (kali ? 'kiri' : 'kanan')]));
  }
  const K = pick([
    { t: (m: string, n: string) => 'Cahaya menempuh ' + m + ' meter setiap detik. Berapa meter yang ditempuh dalam ' + n + ' detik?', a: 3, e1: 8 },
    { t: (m: string, n: string) => 'Tebal satu lembar kertas ' + m + ' meter. Berapa meter tebal tumpukan ' + n + ' lembar kertas itu?', a: ri(1, 2), e1: -4 },
    { t: (m: string, n: string) => 'Massa satu butir beras kira-kira ' + m + ' gram. Berapa gram massa ' + n + ' butir beras?', a: ri(2, 3), e1: -2 },
    { t: (m: string, n: string) => 'Sebuah komputer melakukan ' + m + ' hitungan setiap detik. Berapa hitungan dalam ' + n + ' detik?', a: ri(2, 5), e1: 9 },
  ]);
  const b = ri(2, 9), e2 = K.e1 < 0 ? ri(5, 7) : ri(2, 4), p = K.a * b, m = p >= 10 ? des(p, 1) : String(p), e = K.e1 + e2 + (p >= 10 ? 1 : 0), ans = sci(m, e);
  return S6('b65', 'ceritaIlmiah', K.t(sci(String(K.a), K.e1), sci(String(b), e2)), null, ans,
    susunS(ans, [{ v: sci(m, p >= 10 ? e - 1 : e + 1), why: p >= 10 ? 'Hasil kali angka depan ' + p + ' harus diubah dulu supaya kurang dari 10.' : 'Hitung lagi jumlah pangkatnya.' }, { v: K.a + b < 10 ? sci(String(K.a + b), K.e1 + e2) : sci(m, e + 2), why: K.a + b < 10 ? 'Angka depannya dikali, bukan dijumlah.' : 'Hitung lagi jumlah pangkatnya.' }, { v: sci(m, K.e1 * e2), why: 'Pangkat 10 dijumlah, bukan dikali.' }, { v: sci(m, e - 2), why: 'Hitung lagi jumlah pangkatnya.' }]),
    ['Jumlah seluruhnya = nilai satu bagian × banyaknya.', 'Kalikan angka depannya, dan jumlahkan pangkat 10-nya.', 'Lihat kartu: dua bagian dihitung terpisah.', 'Hitung ' + K.a + ' × ' + b + ' dan ' + Z(K.e1) + ' + ' + e2 + '. Pastikan angka depannya kurang dari 10.', 'Contoh: (4 × 10⁻³) × (6 × 10⁵) = 24 × 10² = 2,4 × 10³.'],
    kartu('Kali terpisah', [K.a + ' × ' + b, 'angka depan'], ['10' + sup(K.e1) + ' × 10' + sup(e2), 'pangkat dijumlah']));
}

// Bonus Cambridge: persen majemuk (9Nf.05)
function genB6M(): Soal {
  const r = Math.random();
  if (r < 0.7) {
    const naik = Math.random() < 0.55, p = pick([5, 10, 20]), n = ri(2, 3), P = ri(2, 40) * (p === 5 ? 80000 : 100000), q = naik ? 100 + p : 100 - p;
    const ans = (P * q ** n) / 100 ** n;
    if (!bulat(ans)) return genB6M();
    const per = 'tahun', prompt = naik ? 'Tabungan ' + Rp(P) + ' mendapat bunga majemuk ' + p + '% per tahun. Berapa rupiah saldonya setelah ' + n + ' tahun?' : 'Harga sebuah laptop bekas ' + Rp(P) + ' dan turun ' + p + '% setiap tahun dari harga tahun sebelumnya. Berapa rupiah harganya setelah ' + n + ' tahun?';
    return S6('b6m', naik ? 'majemukNaik' : 'majemukTurun', prompt, null, ans,
      susunN(ans, [{ v: ifInt((P * (naik ? 100 + p * n : 100 - p * n)) / 100), why: 'Persennya dihitung dari nilai tahun sebelumnya, bukan selalu dari nilai awal.' }, { v: ifInt((P * q) / 100), why: 'Itu baru satu ' + per + '. Ulangi sampai ' + n + ' ' + per + '.' }, { v: ifInt((P * q ** (n + 1)) / 100 ** (n + 1)), why: 'Itu untuk ' + (n + 1) + ' ' + per + '.' }, { v: ifInt((P * q ** (n - 1)) / 100 ** (n - 1)), why: 'Hitung lagi banyak tahunnya.' }], Rp),
      ['Majemuk berarti persen dihitung dari nilai yang terbaru, setiap tahun.', (naik ? 'Naik ' : 'Turun ') + p + '% sama dengan dikali ' + des(q, 2) + '.', 'Lihat kartu: nilai awal dikali berulang.', 'Hitung ' + Rp(P) + ' × ' + Array(n).fill(des(q, 2)).join(' × ') + '.', 'Contoh: Rp100.000 naik 10% majemuk selama 2 tahun: 100.000 × 1,1 × 1,1 = Rp121.000.'],
      kartu('Dikali berulang', [Rp(P), 'nilai awal'], ['× ' + des(q, 2), 'setiap tahun'], [n + ' kali', 'banyak tahun']));
  }
  let a = 0, b = 0; do { a = pick([10, 20, 30, 40, 50, -10, -20, -30, -50]); b = pick([10, 20, 30, 50, -10, -20, -50]); } while (a === -b && a < 0);
  const T = ((100 + a) * (100 + b)) / 100 - 100;
  if (!T || !Number.isInteger(T)) return genB6M();
  const L = (x: number) => (x > 0 ? 'naik ' : 'turun ') + Math.abs(x) + '%', ans = L(T), W = (x: number) => (x > 0 ? 'dinaikkan ' : 'diturunkan ') + Math.abs(x) + '%';
  return S6('b6m', 'duaPersen', 'Sebuah harga ' + W(a) + ', lalu harga barunya ' + W(b) + '. Dibanding harga awal, seluruhnya …', null, ans,
    susunS(ans, [{ v: a + b ? L(a + b) : 'tidak berubah', why: 'Persen kedua dihitung dari harga yang baru, jadi tidak boleh langsung dijumlah.' }, { v: L(-T), why: 'Bandingkan lagi harga akhir dengan harga awal.' }, { v: L(T > 0 ? T + 10 : T - 10), why: 'Coba dengan harga awal 100, lalu hitung satu per satu.' }]),
    ['Misalkan harga awalnya 100.', 'Hitung harga setelah perubahan pertama dulu.', 'Lihat kartu: dua pengali berurutan.', 'Hitung 100 × ' + des(100 + a, 2) + ' × ' + des(100 + b, 2) + ', lalu bandingkan dengan 100.', 'Contoh: naik 50% lalu turun 50%: 100 → 150 → 75, jadi seluruhnya turun 25%.'],
    kartu('Dua pengali', ['× ' + des(100 + a, 2), 'perubahan pertama'], ['× ' + des(100 + b, 2), 'perubahan kedua']));
}

// Bonus Cambridge: batas atas dan batas bawah (9Np.02)
function genB6B(): Soal {
  const r = Math.random();
  const J = pick([{ ke: 'cm terdekat', u: 'cm', st: 100, benda: 'Panjang pita' }, { ke: 'kg terdekat', u: 'kg', st: 100, benda: 'Massa karung beras' }, { ke: '10 orang terdekat', u: 'orang', st: 1000, benda: 'Banyak penonton' }, { ke: 'satu angka di belakang koma', u: 'm', st: 10, benda: 'Tinggi pohon' }, { ke: '10 m terdekat', u: 'm', st: 1000, benda: 'Panjang jalan setapak' }]);
  // semua nilai dalam perseratus
  const v = ri(3, J.st === 1000 ? 60 : 95) * J.st, lo = v - J.st / 2, hi = v + J.st / 2, L = (x: number) => (x % 100 === 0 ? fmtN(x / 100) : des(x, 2));
  const soal = J.benda + ' dibulatkan ke ' + J.ke + ' menjadi ' + L(v) + ' ' + J.u + '.';
  const hv: Visual = kartu('Setengah langkah ke kiri dan kanan', [L(J.st), 'satu langkah pembulatan'], [L(J.st / 2), 'setengah langkah'], [L(v), 'hasil pembulatan']);
  if (r < 0.5 && J.u !== 'orang') {
    const atas = Math.random() < 0.5, ans = L(atas ? hi : lo);
    return S6('b6b', atas ? 'batasAtas' : 'batasBawah', soal + ' Berapa batas ' + (atas ? 'atas' : 'bawah') + ' ukuran sebenarnya?', null, ans,
      susunS(ans, [{ v: L(atas ? lo : hi), why: 'Itu batas ' + (atas ? 'bawah' : 'atas') + '.' }, { v: L(atas ? v + J.st : v - J.st), why: 'Batasnya setengah langkah dari hasil pembulatan, bukan satu langkah penuh.' }, { v: L(v), why: 'Itu hasil pembulatannya, bukan batasnya.' }]),
      ['Bilangan yang dibulatkan bisa sedikit lebih kecil atau lebih besar dari hasilnya.', 'Jarak batas dari hasil pembulatan adalah setengah langkah pembulatan.', 'Lihat kartu: besar langkah dan setengahnya.', 'Hitung ' + L(v) + (atas ? ' + ' : ' − ') + L(J.st / 2) + '.', 'Contoh: 12 cm dibulatkan ke cm terdekat, batasnya 11,5 cm dan 12,5 cm.'], hv);
  }
  if (r < 0.75 && J.u !== 'orang') {
    const I = (a: number, t1: string, t2: string, b: number) => L(a) + ' ' + t1 + ' x ' + t2 + ' ' + L(b), ans = I(lo, '≤', '<', hi);
    return S6('b6b', 'intervalBatas', soal + ' Jika x adalah ukuran sebenarnya, maka …', null, ans,
      susunP({ v: ans, why: null }, [{ v: I(lo, '<', '≤', hi), why: L(lo) + ' dibulatkan ke atas menjadi ' + L(v) + ', jadi batas bawahnya ikut. Batas atasnya tidak ikut.' }, { v: I(v - J.st, '≤', '<', v + J.st), why: 'Batasnya setengah langkah, bukan satu langkah penuh.' }, { v: I(v, '≤', '<', hi), why: 'Ukuran sebenarnya bisa juga lebih kecil dari ' + L(v) + '.' }]),
      ['Cari batas bawah dan batas atasnya dulu.', 'Setengah langkah pembulatan adalah ' + L(J.st / 2) + '.', 'Lihat kartu: besar langkah dan setengahnya.', 'Bilangan yang tepat di batas bawah dibulatkan ke atas, jadi ikut (≤). Yang tepat di batas atas dibulatkan ke bilangan berikutnya, jadi tidak ikut (<).', 'Contoh: 7 kg dibulatkan ke kg terdekat: 6,5 ≤ x < 7,5.'], hv);
  }
  const st = J.st / 100, w = v / 100;
  if (st < 1) return genB6B();
  const dl = st === 10 ? [-4, -3, 1, 2, 3, 4] : [-0.4, -0.3, 0.2, 0.3, 0.4], x = w + pick(dl), F = (y: number) => des(Math.round(y * 10), 1), ans = F(x);
  return S6('b6b', 'mungkinUkuran', soal + ' Nilai manakah yang mungkin menjadi ukuran sebenarnya?', null, ans,
    susunS(ans, [{ v: F(w + st * 0.6), why: 'Itu dibulatkan menjadi ' + L(v + J.st) + '.' }, { v: F(w - st * 0.6), why: 'Itu dibulatkan menjadi ' + L(v - J.st) + '.' }, { v: F(w + st * 0.9), why: 'Itu dibulatkan menjadi ' + L(v + J.st) + '.' }]),
    ['Bulatkan setiap pilihan ke ' + J.ke + '.', 'Pilihan yang benar harus kembali menjadi ' + L(v) + ' setelah dibulatkan.', 'Lihat kartu: jaraknya paling jauh setengah langkah.', 'Cari bilangan di antara ' + L(lo) + ' dan ' + L(hi) + '.', 'Contoh: 20 orang (puluhan terdekat) bisa berasal dari 17 orang, tetapi tidak dari 26 orang.'], hv);
}

// =====================================================================
// Zona Aljabar
// =====================================================================
const suku = (k: number, v: string) => (k === 1 ? '' : k === -1 ? '−' : Z(k)) + v;
/** Ruas kiri persamaan dua variabel: ruas2(2, −3) = "2x − 3y". */
export const ruas2 = (a: number, b: number, x = 'x', y = 'y') => suku(a, x) + (b > 0 ? ' + ' : ' − ') + suku(Math.abs(b), y);
const pers = (a: number, b: number, c: number) => ruas2(a, b) + ' = ' + Z(c);
/** Bentuk kuadrat: poli(1, 8, 15) = "x² + 8x + 15". */
export function poli(A: number, B: number, C: number): string {
  let s = A ? suku(A, 'x²') : '';
  for (const [k, v] of [[B, 'x'], [C, '']] as [number, string][]) {
    if (!k) continue;
    const t = v ? suku(Math.abs(k), v) : fmtN(Math.abs(k));
    s += s ? (k > 0 ? ' + ' : ' − ') + t : (k < 0 ? '−' : '') + t;
  }
  return s || '0';
}
const kurungX = (a: number) => '(x ' + (a < 0 ? '−' : '+') + ' ' + Math.abs(a) + ')';
const kaliT = (a: number, b: number) => Z(a) + ' × ' + (b < 0 ? '(' + Z(b) + ')' : Z(b));

// A61: persamaan linear dua variabel
const BELANJA2: [string, string, number[], number[]][] = [['buku', 'pensil', [4, 5, 6, 7], [2, 3]], ['roti', 'susu', [3, 4, 5], [6, 7, 8]], ['tiket dewasa', 'tiket anak', [15, 20, 25], [8, 10, 12]], ['kg jeruk', 'kg apel', [12, 14, 16], [25, 28, 30]], ['mangkuk bakso', 'gelas es teh', [12, 15, 18], [3, 4, 5]]];
function genA61(): Soal {
  const r = Math.random();
  if (r < 0.3) {
    const a = ri(1, 5), b = nonNol(-4, 5), x = ri(-3, 6), y = ri(-3, 6), c = a * x + b * y, ans = koordL(x, y);
    const calon: Titik[] = [[y, x], [x, y + 1], [x + 1, y], [-x, y], [x, -y], [x + 2, y - 1], [x - 1, y + 2]];
    const salah = calon.filter(([p, q]) => a * p + b * q !== c).map(([p, q]) => ({ v: koordL(p, q), why: 'Masukkan x = ' + Z(p) + ' dan y = ' + Z(q) + ': ruas kiri bernilai ' + Z(a * p + b * q) + ', bukan ' + Z(c) + '.' }));
    return S6('a61', 'ujiPasangan', 'Pasangan (x, y) manakah yang memenuhi ' + pers(a, b, c) + '?', null, ans, susunS(ans, salah),
      ['Pasangan (x, y) memenuhi persamaan kalau ruas kiri sama dengan ruas kanan.', 'Bilangan pertama adalah x, bilangan kedua adalah y.', 'Lihat kartu: ruas kiri dan nilai yang harus dicapai.', 'Masukkan setiap pasangan ke ' + ruas2(a, b) + ', lalu cari yang hasilnya ' + Z(c) + '.', 'Contoh: (3, 1) memenuhi 2x + 5y = 11, karena 6 + 5 = 11.'],
      kartu('Cek setiap pasangan', [ruas2(a, b), 'ruas kiri'], [Z(c), 'harus sama dengan ini']));
  }
  if (r < 0.55) {
    const a = ri(2, 6), b = nonNol(-4, 5), x = nonNol(-3, 6), y = nonNol(-4, 7), c = a * x + b * y, cariY = Math.random() < 0.6;
    const ans = cariY ? y : x, tahu = cariY ? x : y, nT = cariY ? 'x' : 'y', nC = cariY ? 'y' : 'x', kT = cariY ? a : b, kC = cariY ? b : a, sisa = c - kT * tahu;
    return S6('a61', cariY ? 'cariYdariX' : 'cariXdariY', 'Pada persamaan ' + pers(a, b, c) + ', jika ' + nT + ' = ' + Z(tahu) + ', berapa nilai ' + nC + '?', null, ans,
      susunZ(ans, [{ v: ifInt((c + kT * tahu) / kC), why: 'Pindahkan ' + Z(kT * tahu) + ' ke ruas kanan dengan tanda yang benar.' }, { v: sisa, why: 'Itu nilai ' + suku(kC, nC) + '. Bagi dengan ' + Z(kC) + ' dulu.' }, { v: -ans, why: 'Perhatikan tanda positif dan negatifnya.' }, { v: ans + 1, why: 'Masukkan lagi ke persamaan untuk memeriksa.' }]),
      ['Ganti ' + nT + ' dengan ' + Z(tahu) + ', sehingga tinggal satu variabel.', 'Hitung ' + kaliT(kT, tahu) + ' dulu.', 'Lihat kartu: persamaan setelah ' + nT + ' diganti.', 'Kurangkan ' + Z(kT * tahu) + ' dari kedua ruas, lalu bagi dengan ' + Z(kC) + '.', 'Contoh: 3x + 2y = 16 dengan x = 4: 12 + 2y = 16, 2y = 4, jadi y = 2.'],
      kartu('Setelah ' + nT + ' diganti', [Z(kT * tahu), 'nilai ' + suku(kT, nT)], [suku(kC, nC), 'yang dicari'], [Z(c), 'jumlah keduanya']));
  }
  if (r < 0.78) {
    const [n1, n2, h1, h2] = pick(BELANJA2); let p = 0, q = 0; do { p = ri(2, 6); q = ri(2, 6); } while (p === q);
    const T = (p * pick(h1) + q * pick(h2)) * 1000, E = (a: number, b: number) => ruas2(a, b) + ' = ' + fmtN(T), ans = E(p, q);
    return S6('a61', 'modelPLDV', 'Harga ' + p + ' ' + n1 + ' dan ' + q + ' ' + n2 + ' adalah ' + Rp(T) + '. Misalkan x harga satu ' + n1 + ' dan y harga satu ' + n2 + '. Persamaan yang tepat adalah …', null, ans,
      susunP({ v: ans, why: null }, [{ v: E(q, p), why: 'Tertukar: ' + p + ' adalah banyak ' + n1 + ', jadi menjadi koefisien x.' }, { v: (p + q) + 'xy = ' + fmtN(T), why: 'Harga dua barang berbeda dijumlah, bukan digabung menjadi satu suku.' }, { v: E(1, 1), why: 'Banyak barangnya belum masuk ke persamaan.' }]),
      ['Harga semua ' + n1 + ' = banyaknya × harga satuannya.', 'Harga ' + p + ' ' + n1 + ' ditulis ' + p + 'x.', 'Lihat kartu: dua bagian yang dijumlahkan.', 'Tulis harga ' + n1 + ' ditambah harga ' + n2 + ', sama dengan ' + fmtN(T) + '.', 'Contoh: 7 pulpen dan 8 map seharga Rp50.000 ditulis 7x + 8y = 50.000.'],
      kartu('Jumlah dua bagian', [p + ' ' + n1, 'x rupiah per satuan'], [q + ' ' + n2, 'y rupiah per satuan']));
  }
  const b = ri(1, 5), m = nonNol(-4, 4), k = nonNol(-6, 8), a = -m * b, c = k * b, Y = (g: number, h: number) => 'y = ' + lin(g, h), ans = Y(m, k);
  return S6('a61', 'bentukY', 'Ubah ' + pers(a, b, c) + ' menjadi bentuk y = …', null, ans,
    susunP({ v: ans, why: null }, [{ v: Y(-m, k), why: 'Suku x berpindah ruas, jadi tandanya berubah.' }, { v: b > 1 ? Y(-a, c) : Y(m, -k), why: b > 1 ? 'Kedua ruas masih harus dibagi ' + b + '.' : 'Bilangan ' + Z(c) + ' sudah di ruas kanan, jadi tandanya tetap.' }, { v: b > 1 ? Y(m, c) : Y(k, m), why: b > 1 ? 'Semua suku dibagi ' + b + ', termasuk ' + Z(c) + '.' : 'Koefisien x dan konstantanya tertukar.' }, { v: Y(-m, -k), why: 'Perhatikan tanda setiap suku saat berpindah ruas.' }]),
    ['Sisakan suku y sendirian di ruas kiri.', (a > 0 ? 'Kurangkan ' : 'Tambahkan ') + suku(Math.abs(a), 'x') + ' pada kedua ruas.', 'Lihat kartu: langkah-langkahnya.', b > 1 ? 'Setelah itu bagi setiap suku dengan ' + b + '.' : 'Tulis suku x dulu, baru bilangannya.', 'Contoh: 6x + 2y = 10 menjadi 2y = −6x + 10, lalu y = −3x + 5.'],
    kartu('Langkahnya', ['1', 'pindahkan suku x'], ['2', b > 1 ? 'bagi semua suku dengan ' + b : 'tulis y = …']));
}

// A62: menyelesaikan SPLDV dengan substitusi dan eliminasi
/** SPLDV a·x + b·y = c, d·x + e·y = f dengan penyelesaian bulat tunggal. */
function sistem(): { a: number; b: number; c: number; d: number; e: number; f: number; x: number; y: number } {
  for (;;) {
    const a = ri(1, 4), b = nonNol(-3, 4), d = ri(1, 4), e = nonNol(-3, 4), x = nonNol(-3, 7), y = nonNol(-3, 7);
    if (a * e === b * d || x === y || (a === d && b === e)) continue;
    // Eliminasi satu atau dua langkah saja: salah satu variabel berkoefisien sama, berlawanan, atau kelipatan.
    if (![a / d, d / a, Math.abs(b / e), Math.abs(e / b)].some(Number.isInteger)) continue;
    return { a, b, c: a * x + b * y, d, e, f: d * x + e * y, x, y };
  }
}
const kartuSistem = (p1: string, p2: string, ket = 'persamaan'): Visual => kartu('Sistem persamaan', [p1, ket + ' 1'], [p2, ket + ' 2']);
function genA62(): Soal {
  const r = Math.random();
  if (r < 0.4) {
    const s = sistem(), cariX = Math.random() < 0.5, ans = cariX ? s.x : s.y, p1 = pers(s.a, s.b, s.c), p2 = pers(s.d, s.e, s.f), n = cariX ? 'x' : 'y', o = cariX ? 'y' : 'x';
    const k1 = cariX ? s.b : s.a, k2 = cariX ? s.e : s.d, K = kpk(Math.abs(k1), Math.abs(k2)), m1 = K / Math.abs(k1), m2 = K / Math.abs(k2), jumlah = k1 * k2 < 0;
    const kali = m1 > 1 && m2 > 1 ? 'Kalikan persamaan pertama dengan ' + m1 + ' dan persamaan kedua dengan ' + m2 + ', ' : m1 > 1 ? 'Kalikan persamaan pertama dengan ' + m1 + ', ' : m2 > 1 ? 'Kalikan persamaan kedua dengan ' + m2 + ', ' : 'Koefisien ' + o + ' sudah sama besar, ';
    return S6('a62', cariX ? 'eliminasiX' : 'eliminasiY', 'Diketahui ' + p1 + ' dan ' + p2 + '. Berapa nilai ' + n + '?', kartuSistem(p1, p2), ans,
      susunZ(ans, [{ v: cariX ? s.y : s.x, why: 'Itu nilai ' + o + '. Yang ditanya ' + n + '.' }, { v: -ans, why: 'Perhatikan tanda saat menjumlahkan atau mengurangkan kedua persamaan.' }, { v: ans + 1, why: 'Masukkan ke kedua persamaan: tidak keduanya benar.' }, { v: ans - 1, why: 'Masukkan ke kedua persamaan: tidak keduanya benar.' }]),
      ['Hilangkan ' + o + ' dulu, supaya tinggal ' + n + '.', 'Samakan besar koefisien ' + o + ' di kedua persamaan.', 'Lihat kartu: bandingkan koefisien ' + o + ' pada kedua persamaan.', kali + 'lalu ' + (jumlah ? 'jumlahkan' : 'kurangkan') + ' keduanya.', 'Contoh: x + y = 7 dan x − y = 3. Jumlahkan: 2x = 10, jadi x = 5 dan y = 2.'],
      kartuSistem(p1, p2));
  }
  if (r < 0.65) {
    const m = nonNol(-2, 4), k = nonNol(-5, 6), x = nonNol(-2, 6), y = m * x + k, a = ri(1, 4), b = ri(1, 3), c = a * x + b * y;
    if (!y || x === y || a + b * m === 0) return genA62();
    const cariX = Math.random() < 0.6, ans = cariX ? x : y, p1 = 'y = ' + lin(m, k), p2 = pers(a, b, c);
    if (ans === c) return genA62();
    return S6('a62', cariX ? 'substitusiX' : 'substitusiY', 'Diketahui ' + p1 + ' dan ' + p2 + '. Berapa nilai ' + (cariX ? 'x' : 'y') + '?', kartuSistem(p1, p2), ans,
      susunZ(ans, [{ v: cariX ? y : x, why: 'Itu nilai ' + (cariX ? 'y' : 'x') + '. Baca lagi yang ditanya.' }, { v: cariX ? ifInt((c + b * k) / (a + b * m)) : -y, why: 'Perhatikan tanda ' + Z(k) + ' saat berpindah ruas.' }, { v: ans + 2, why: 'Masukkan ke kedua persamaan: tidak keduanya benar.' }, { v: ans - 1, why: 'Masukkan ke kedua persamaan: tidak keduanya benar.' }]),
      ['Persamaan pertama sudah berbentuk y = …, jadi y bisa langsung diganti.', 'Ganti y pada persamaan kedua dengan ' + (m < 0 || k !== 0 ? '(' + lin(m, k) + ')' : lin(m, k)) + '.', 'Lihat kartu: y di persamaan kedua sama dengan ruas kanan persamaan pertama.', 'Selesaikan ' + suku(a, 'x') + ' + ' + (b === 1 ? '' : b) + '(' + lin(m, k) + ') = ' + Z(c) + ' untuk mencari x' + (cariX ? '.' : ', lalu hitung y dari persamaan pertama.'), 'Contoh: y = x + 2 dan 2x + y = 11: 2x + x + 2 = 11, 3x = 9, jadi x = 3 dan y = 5.'],
      kartuSistem(p1, p2));
  }
  if (r < 0.85) {
    const s = sistem(), p1 = pers(s.a, s.b, s.c), p2 = pers(s.d, s.e, s.f), ans = koordL(s.x, s.y);
    // Pengecoh memenuhi satu persamaan saja, atau tertukar urutannya.
    const calon: Titik[] = [[s.x + s.b, s.y - s.a], [s.x - s.e, s.y + s.d], [s.y, s.x], [s.x, -s.y], [s.x + 1, s.y]];
    const cek = (p: number, q: number) => [s.a * p + s.b * q === s.c, s.d * p + s.e * q === s.f];
    return S6('a62', 'pasanganSistem', 'Pasangan (x, y) manakah yang memenuhi kedua persamaan ' + p1 + ' dan ' + p2 + '?', null, ans,
      susunS(ans, calon.filter(([p, q]) => !cek(p, q).every(Boolean)).map(([p, q]) => { const [u, v] = cek(p, q); return { v: koordL(p, q), why: u ? 'Itu hanya memenuhi persamaan pertama. Persamaan kedua tidak.' : v ? 'Itu hanya memenuhi persamaan kedua. Persamaan pertama tidak.' : 'Itu tidak memenuhi kedua persamaan. Periksa urutan x dan y serta tandanya.' }; })),
      ['Penyelesaian sistem harus membuat kedua persamaan benar.', 'Masukkan x dan y dari setiap pilihan ke persamaan pertama, lalu ke persamaan kedua.', 'Lihat kartu: dua syarat yang harus dipenuhi bersama.', 'Coret pasangan yang gagal di salah satu persamaan.', 'Contoh: (4, 1) memenuhi x + y = 5 dan x − y = 3, karena 4 + 1 = 5 dan 4 − 1 = 3.'],
      kartuSistem(p1, p2, 'syarat'));
  }
  const hx = Math.random() < 0.5, sama = Math.random() < 0.5, k = ri(2, 5), a = hx ? k : ri(1, 4), b = hx ? nonNol(-4, 4) : k; let d = hx ? k : ri(1, 5), e = hx ? nonNol(-4, 4) : k;
  if (!sama) { if (hx) return genA62(); e = -k; }
  if (hx ? b === e : a === d) return genA62();
  const x = ri(1, 6), y = ri(1, 6), p1 = pers(a, b, a * x + b * y), p2 = pers(d, e, d * x + e * y), h = hx ? 'x' : 'y', ans = sama ? 'kurang' : 'jumlah';
  return S6('a62', 'langkahEliminasi', 'Untuk menghilangkan ' + h + ' dari ' + p1 + ' dan ' + p2 + ', kedua persamaan sebaiknya …', null, ans,
    pilihKata(ans, [{ v: 'jumlah', label: 'Dijumlahkan', why: 'Kalau dijumlahkan, suku ' + h + ' menjadi ' + suku(2 * k, h) + ', tidak hilang.' }, { v: 'kurang', label: 'Dikurangkan', why: 'Kalau dikurangkan, suku ' + h + ' menjadi ' + suku(2 * k, h) + ', tidak hilang.' }]),
    ['Kita ingin suku ' + h + ' menjadi nol.', 'Bandingkan koefisien ' + h + ' di kedua persamaan, termasuk tandanya.', 'Lihat kartu: kedua suku ' + h + '.', 'Kalau tandanya berlawanan, jumlahnya nol. Kalau sama persis, selisihnya nol.', 'Contoh: 4y dan −4y hilang kalau dijumlahkan. 4y dan 4y hilang kalau dikurangkan.'],
    kartu('Suku ' + h, [suku(k, h), 'persamaan 1'], [suku(sama ? k : -k, h), 'persamaan 2']));
}

// A63: SPLDV dengan grafik
function genA63(): Soal {
  const r = Math.random();
  if (r < 0.45) {
    for (;;) {
      const x = nonNol(-4, 4), y = nonNol(-4, 4), m1 = nonNol(-2, 2), m2 = nonNol(-2, 2), c1 = y - m1 * x, c2 = y - m2 * x;
      if (m1 === m2 || x === y || Math.abs(c1) > 6 || Math.abs(c2) > 6 || c1 === c2) continue;
      const g = [{ a: -m1, b: 1, c: c1 }, { a: -m2, b: 1, c: c2 }], ans = koordL(x, y);
      return S6('a63', 'titikPotong', 'Kedua garis adalah grafik dua persamaan. Pasangan (x, y) manakah yang memenuhi kedua persamaan?', { type: 'kartesius6', maks: 6, garis: g }, ans,
        susunS(ans, [{ v: koordL(y, x), why: 'Urutannya tertukar. Tulis x dulu (mendatar), baru y (tegak).' }, { v: koordL(0, c1), why: 'Itu titik potong satu garis dengan sumbu y, bukan titik potong kedua garis.' }, { v: koordL(-x, y), why: 'Perhatikan: titiknya di kanan atau di kiri sumbu y?' }, { v: koordL(x, -y), why: 'Perhatikan: titiknya di atas atau di bawah sumbu x?' }]),
        ['Setiap titik di sebuah garis memenuhi persamaan garis itu.', 'Titik yang memenuhi kedua persamaan harus ada di kedua garis.', 'Lihat titik merah: di situlah kedua garis berpotongan.', 'Baca x dari sumbu mendatar, lalu y dari sumbu tegak.', 'Contoh: kalau kedua garis berpotongan di (5, 2), penyelesaiannya x = 5 dan y = 2.'],
        { type: 'kartesius6', maks: 6, garis: g, titik: [{ x, y }] });
    }
  }
  if (r < 0.75) {
    const jenis = pick(['satu', 'nol', 'banyak']), a = ri(1, 4), b = nonNol(-3, 4), c = nonNol(-6, 9), k = ri(2, 4);
    let d = a * k, e = b * k, f = c * k;
    if (jenis === 'nol') f += pick([-3, -1, 1, 2, 5]);
    if (jenis === 'satu') { d = ri(1, 5); e = nonNol(-4, 5); f = nonNol(-8, 9); if (a * e === b * d) return genA63(); }
    if (!f) return genA63();
    const p1 = pers(a, b, c), p2 = pers(d, e, f);
    return S6('a63', 'banyakPenyelesaian', 'Berapa banyak penyelesaian sistem ' + p1 + ' dan ' + p2 + '?', null, jenis,
      pilihKata(jenis, [{ v: 'satu', label: 'Tepat satu', why: 'Kemiringan kedua garisnya sama, jadi garisnya tidak berpotongan di satu titik saja.' }, { v: 'nol', label: 'Tidak ada', why: jenis === 'satu' ? 'Kemiringan kedua garisnya berbeda, jadi pasti berpotongan.' : 'Persamaan kedua adalah kelipatan persamaan pertama, jadi garisnya berimpit.' }, { v: 'banyak', label: 'Tak hingga banyaknya', why: jenis === 'satu' ? 'Persamaan kedua bukan kelipatan persamaan pertama.' : 'Ruas kirinya kelipatan, tetapi ruas kanannya bukan. Garisnya sejajar.' }]),
      ['Bayangkan setiap persamaan sebagai garis.', 'Dua garis bisa berpotongan di satu titik, sejajar, atau berimpit.', 'Lihat kartu: apakah koefisien persamaan kedua kelipatan dari persamaan pertama?', 'Bandingkan ' + d + ' : ' + a + ', ' + Z(e) + ' : ' + Z(b) + ', dan ' + Z(f) + ' : ' + Z(c) + '.', 'Contoh: x + y = 3 dan 2x + 2y = 6 berimpit. x + y = 3 dan 2x + 2y = 10 sejajar.'],
      kartu('Bandingkan koefisiennya', [p1, 'persamaan 1'], [p2, 'persamaan 2']));
  }
  let a = 0, b = 0, px = 0, py = 0;
  do { px = nonNol(-6, 6); py = nonNol(-6, 6); const K = kpk(Math.abs(px), Math.abs(py)); a = K / px; b = K / py; } while (px === py || Math.abs(px) === Math.abs(py) || Math.abs(a) > 6 || Math.abs(b) > 6);
  if (a < 0) { a = -a; b = -b; }
  const c = a * px, sbX = Math.random() < 0.5, ans = sbX ? koordL(px, 0) : koordL(0, py), g = [{ a, b, c }];
  return S6('a63', sbX ? 'potongSumbuX' : 'potongSumbuY', 'Di titik mana grafik ' + pers(a, b, c) + ' memotong sumbu ' + (sbX ? 'x' : 'y') + '?', null, ans,
    susunS(ans, [{ v: sbX ? koordL(0, py) : koordL(px, 0), why: 'Itu titik potong dengan sumbu ' + (sbX ? 'y' : 'x') + '.' }, { v: sbX ? koordL(0, px) : koordL(py, 0), why: 'Di sumbu ' + (sbX ? 'x, nilai y' : 'y, nilai x') + ' yang nol.' }, { v: sbX ? koordL(-px, 0) : koordL(0, -py), why: 'Perhatikan tandanya.' }]),
    ['Semua titik di sumbu ' + (sbX ? 'x mempunyai y' : 'y mempunyai x') + ' bernilai 0.', 'Ganti ' + (sbX ? 'y' : 'x') + ' dengan 0 pada persamaan.', 'Lihat grafiknya: garis memotong sumbu ' + (sbX ? 'mendatar' : 'tegak') + '.', 'Selesaikan ' + suku(sbX ? a : b, sbX ? 'x' : 'y') + ' = ' + Z(c) + '.', 'Contoh: 3x + 5y = 15 memotong sumbu x di (5, 0) dan sumbu y di (0, 3).'],
    { type: 'kartesius6', maks: 6, garis: g });
}

// A64: soal cerita SPLDV
function genA64(): Soal {
  const r = Math.random();
  if (r < 0.4) {
    const [n1, n2, h1, h2] = pick(BELANJA2), H1 = pick(h1) * 1000, H2 = pick(h2) * 1000; let a = 0, b = 0, d = 0, e = 0;
    do { a = ri(1, 4); b = ri(1, 4); d = ri(1, 5); e = ri(1, 5); } while (a * e === b * d || !(a === d || b === e) || (a === d && b === e));
    const cari1 = b === e, ans = cari1 ? H1 : H2, lain = cari1 ? H2 : H1, n = cari1 ? n1 : n2, [o1, o2] = shuffle(['Dimas', 'Rani', 'Putri', 'Bayu', 'Sari']);
    const T1 = a * H1 + b * H2, T2 = d * H1 + e * H2, sel = cari1 ? Math.abs(a - d) : Math.abs(b - e);
    return S6('a64', 'hargaSPLDV', o1 + ' membeli ' + a + ' ' + n1 + ' dan ' + b + ' ' + n2 + ' seharga ' + Rp(T1) + '. ' + o2 + ' membeli ' + d + ' ' + n1 + ' dan ' + e + ' ' + n2 + ' seharga ' + Rp(T2) + '. Berapa rupiah harga satu ' + n + '?', null, ans,
      susunN(ans, [{ v: lain, why: 'Itu harga satu ' + (cari1 ? n2 : n1) + '.' }, { v: sel > 1 ? Math.abs(T1 - T2) : ans + 1000, why: sel > 1 ? 'Itu harga ' + sel + ' ' + n + '. Bagi ' + sel + '.' : 'Periksa lagi dengan memasukkannya ke kedua belanjaan.' }, { v: ifInt(T1 / (a + b)), why: 'Harga kedua barang berbeda, jadi tidak bisa dibagi rata.' }], Rp),
      ['Bandingkan kedua belanjaan. Apa yang sama banyaknya?', 'Banyak ' + (cari1 ? n2 : n1) + ' sama, jadi selisih harganya hanya berasal dari ' + n + '.', 'Lihat kartu: dua persamaan dari dua belanjaan.', 'Kurangkan kedua harga, lalu bagi dengan selisih banyak ' + n + '.', 'Contoh: 2 kopi + 3 kue = Rp31.000 dan 2 kopi + 5 kue = Rp41.000. Selisihnya 2 kue = Rp10.000, jadi satu kue Rp5.000.'],
      kartu('Dua belanjaan', [ruas2(a, b), fmtN(T1)], [ruas2(d, e), fmtN(T2)]));
  }
  if (r < 0.65) {
    const K = pick([{ a: 'ayam', b: 'kambing', ka: 2, kb: 4, w: 'kandang berisi', u: 'ekor', s: 'kakinya' }, { a: 'sepeda motor', b: 'mobil', ka: 2, kb: 4, w: 'tempat parkir berisi', u: 'kendaraan', s: 'rodanya' }, { a: 'becak', b: 'mobil', ka: 3, kb: 4, w: 'bengkel berisi', u: 'kendaraan', s: 'rodanya' }]);
    let p = 0, q = 0; do { p = ri(4, 25); q = ri(3, 20); } while (p === q);
    const N = p + q, F = K.ka * p + K.kb * q, cariB = Math.random() < 0.6, ans = cariB ? q : p, n = cariB ? K.b : K.a;
    return S6('a64', 'kakiSPLDV', 'Sebuah ' + K.w + ' ' + N + ' ' + K.u + ', yaitu ' + K.a + ' dan ' + K.b + '. Jumlah ' + K.s + ' ' + F + '. Berapa banyak ' + n + '?', null, ans,
      susunN(ans, [{ v: cariB ? p : q, why: 'Itu banyak ' + (cariB ? K.a : K.b) + '.' }, { v: ifInt(F / (cariB ? K.kb : K.ka)), why: 'Tidak semuanya ' + n + '. Pakai kedua informasi.' }, { v: ifInt(N / 2), why: 'Belum tentu sama banyak. Periksa jumlah ' + K.s + '.' }, { v: F - K.ka * N !== ans ? F - K.ka * N : null, why: 'Itu kelebihan ' + K.s + ', belum dibagi.' }]),
      ['Misalkan x banyak ' + K.a + ' dan y banyak ' + K.b + '.', 'Ada dua persamaan: satu untuk banyaknya, satu untuk ' + K.s + '.', 'Lihat kartu: kedua persamaannya.', 'Kalikan persamaan pertama dengan ' + (cariB ? K.ka : K.kb) + ', lalu cari selisihnya dengan persamaan kedua.', 'Contoh: 10 ekor ayam dan kambing dengan 26 kaki. Kalau semua ayam, kakinya 20. Kelebihan 6 kaki berarti ada 3 kambing.'],
      kartu('Dua persamaan', ['x + y = ' + N, 'banyaknya'], [K.ka + 'x + ' + K.kb + 'y = ' + F, 'jumlah ' + K.s]));
  }
  if (r < 0.85) {
    const hd = pick([10, 12, 15, 20, 25]) * 1000, ha = pick([5, 6, 8]) * 1000; let d = 0, a = 0; do { d = ri(10, 60); a = ri(10, 70); } while (d === a);
    const N = d + a, T = d * hd + a * ha, cariD = Math.random() < 0.5, ans = cariD ? d : a, acara = pick(['pentas seni', 'pertandingan futsal', 'museum', 'taman kota']);
    return S6('a64', 'tiketSPLDV', 'Tiket ' + acara + ' terjual ' + N + ' lembar dan terkumpul ' + Rp(T) + '. Tiket dewasa ' + Rp(hd) + ' dan tiket anak ' + Rp(ha) + '. Berapa lembar tiket ' + (cariD ? 'dewasa' : 'anak') + ' yang terjual?', null, ans,
      susunN(ans, [{ v: cariD ? a : d, why: 'Itu banyak tiket ' + (cariD ? 'anak' : 'dewasa') + '.' }, { v: ifInt(N / 2), why: 'Belum tentu sama banyak. Periksa jumlah uangnya.' }, { v: ifInt(T / (cariD ? hd : ha)), why: 'Tidak semua uang berasal dari tiket ' + (cariD ? 'dewasa' : 'anak') + '.' }, { v: ans + 5, why: 'Periksa dengan menghitung jumlah uangnya lagi.' }]),
      ['Misalkan x banyak tiket dewasa dan y banyak tiket anak.', 'Persamaan pertama tentang banyak tiket, persamaan kedua tentang uangnya.', 'Lihat kartu: kedua persamaannya.', 'Kalikan persamaan pertama dengan ' + fmtN(cariD ? ha : hd) + ', lalu cari selisihnya dengan persamaan kedua.', 'Contoh: 10 tiket seharga Rp80.000, dewasa Rp10.000 dan anak Rp5.000. Kalau semua anak Rp50.000. Kelebihan Rp30.000 berarti 6 tiket dewasa.'],
      kartu('Dua persamaan', ['x + y = ' + N, 'banyak tiket'], [fmtN(hd) + 'x + ' + fmtN(ha) + 'y', '= ' + fmtN(T)]));
  }
  const b = ri(5, 40), s = ri(2, 20), J = 2 * b + s, bsr = Math.random() < 0.5, ans = bsr ? b + s : b;
  if (ans === s) return genA64();
  return S6('a64', 'jumlahSelisih', 'Jumlah dua bilangan ' + J + ' dan selisihnya ' + s + '. Berapa bilangan yang lebih ' + (bsr ? 'besar' : 'kecil') + '?', null, ans,
    susunN(ans, [{ v: bsr ? b : b + s, why: 'Itu bilangan yang lebih ' + (bsr ? 'kecil' : 'besar') + '.' }, { v: J - s, why: 'Itu dua kali bilangan yang lebih kecil. Bagi 2.' }, { v: J + s, why: 'Itu dua kali bilangan yang lebih besar. Bagi 2.' }, { v: ifInt(J / 2), why: 'Kedua bilangan tidak sama besar.' }]),
    ['Misalkan bilangan besar x dan bilangan kecil y.', 'Persamaannya x + y = ' + J + ' dan x − y = ' + s + '.', 'Lihat kartu: suku y berlawanan tanda.', bsr ? 'Jumlahkan kedua persamaan, lalu bagi 2.' : 'Kurangkan kedua persamaan, lalu bagi 2.', 'Contoh: jumlah 20 dan selisih 6. Dua kali bilangan besar = 26, jadi bilangannya 13 dan 7.'],
    kartu('Dua persamaan', ['x + y = ' + J, 'jumlah'], ['x − y = ' + s, 'selisih']));
}

// A65: mengalikan dua bentuk aljabar
function genA65(): Soal {
  const r = Math.random();
  if (r < 0.4) {
    let a = 0, b = 0; do { a = nonNol(-7, 8); b = nonNol(-7, 8); } while (a === b || a + b === 0);
    const s = a + b, p = a * b, ans = poli(1, s, p);
    return S6('a65', 'kaliBinomial', 'Jabarkan ' + kurungX(a) + kurungX(b) + '.', null, ans,
      susunP({ v: ans, why: null }, [{ v: poli(1, 0, p), why: 'Dua suku tengahnya hilang: ' + suku(b, 'x') + ' dan ' + suku(a, 'x') + ' juga harus dihitung.' }, { v: poli(1, p, s) !== ans ? poli(1, p, s) : null, why: 'Koefisien x adalah jumlah kedua bilangan, dan konstantanya hasil kali.' }, { v: poli(1, -s, p), why: 'Perhatikan tanda suku tengahnya.' }, { v: poli(1, s, -p), why: 'Perhatikan tanda hasil kali ' + kaliT(a, b) + '.' }]),
      ['Setiap suku di kurung pertama dikali setiap suku di kurung kedua.', 'Ada empat hasil kali. Dua di antaranya sejenis dan bisa dijumlahkan.', 'Lihat model luas: empat kotak.', 'Koefisien x berasal dari ' + Z(a) + ' + ' + (b < 0 ? '(' + Z(b) + ')' : b) + ', dan konstantanya dari ' + kaliT(a, b) + '.', 'Contoh: (x + 2)(x + 9) = x² + 9x + 2x + 18 = x² + 11x + 18.'],
      { type: 'luasModel', a: Z(a), b: Z(b) });
  }
  if (r < 0.6) {
    const a = nonNol(-9, 9), ans = poli(1, 2 * a, a * a);
    if (Math.abs(a) === 1) return genA65();
    return S6('a65', 'kuadratBinomial', 'Jabarkan ' + kurungX(a) + '².', null, ans,
      susunP({ v: ans, why: null }, [{ v: poli(1, 0, a * a), why: 'Kuadrat dari jumlah bukan jumlah kuadratnya. Suku tengahnya hilang.' }, { v: poli(1, a, a * a), why: 'Suku tengahnya muncul dua kali: ' + suku(a, 'x') + ' dan ' + suku(a, 'x') + '.' }, { v: poli(1, 2 * a, 2 * a), why: 'Konstantanya ' + Math.abs(a) + ' dikuadratkan, bukan dikali 2.' }, { v: poli(1, -2 * a, a * a), why: 'Perhatikan tanda suku tengahnya.' }]),
      ['Tulis sebagai ' + kurungX(a) + kurungX(a) + '.', 'Kalikan setiap suku dengan setiap suku.', 'Lihat model luas: dua kotak tengahnya sama.', 'Jumlahkan kedua suku tengah yang sama, lalu tambahkan ' + Math.abs(a) + '².', 'Contoh: (x + 10)² = x² + 20x + 100.'],
      { type: 'luasModel', a: Z(a), b: Z(a) });
  }
  if (r < 0.75) {
    const a = ri(2, 12), tukar = Math.random() < 0.5, ans = poli(1, 0, -a * a);
    return S6('a65', 'selisihKuadrat', 'Jabarkan ' + kurungX(tukar ? -a : a) + kurungX(tukar ? a : -a) + '.', null, ans,
      susunP({ v: ans, why: null }, [{ v: poli(1, 0, a * a), why: 'Tanda ' + kaliT(a, -a) + ' negatif.' }, { v: poli(1, 2 * a, -a * a), why: 'Kedua suku tengahnya berlawanan tanda, jadi saling menghilangkan.' }, { v: poli(1, 0, -2 * a), why: 'Konstantanya hasil kali ' + a + ' dan ' + a + ', bukan jumlahnya.' }]),
      ['Kalikan setiap suku dengan setiap suku.', 'Perhatikan dua suku tengahnya: tandanya berlawanan.', 'Lihat model luas: dua kotak tengahnya saling menghilangkan.', 'Yang tersisa hanya x × x dan ' + kaliT(a, -a) + '.', 'Contoh: (x + 20)(x − 20) = x² − 400.'],
      { type: 'luasModel', a: Z(a), b: Z(-a) });
  }
  if (r < 0.88) {
    let a = 0, b = 0; do { a = nonNol(-6, 9); b = nonNol(-6, 9); } while (a + b <= 1 || a === b);
    const s = a + b, p = a * b;
    return S6('a65', 'sukuTengah', 'Bilangan berapa yang tepat untuk mengisi titik-titik? ' + kurungX(a) + kurungX(b) + ' = x² + …x' + (p > 0 ? ' + ' : ' − ') + Math.abs(p), null, s,
      susunZ(s, [{ v: p, why: 'Itu hasil kalinya, yaitu konstantanya.' }, { v: Math.abs(a - b) !== s ? Math.abs(a - b) : null, why: 'Perhatikan tanda ' + Z(a) + ' dan ' + Z(b) + '.' }, { v: s + 1, why: 'Hitung lagi jumlah kedua bilangan.' }]),
      ['Suku x berasal dari dua hasil kali.', 'x × ' + (b < 0 ? '(' + Z(b) + ')' : b) + ' dan ' + kaliT(a, 1).replace(' × 1', '') + ' × x.', 'Lihat model luas: dua kotak yang berisi x.', 'Jumlahkan ' + Z(a) + ' dan ' + Z(b) + '.', 'Contoh: (x + 4)(x − 1) = x² + 3x − 4, karena 4 + (−1) = 3.'],
      { type: 'luasModel', a: Z(a), b: Z(b) });
  }
  const P = pick([20, 30, 40, 50, 60, 100]), d = ri(1, 3), ans = P * P - d * d;
  return S6('a65', 'hitungCepat', 'Hitung dengan cara cepat: ' + (P + d) + ' × ' + (P - d) + ' = ?', null, ans,
    susunN(ans, [{ v: P * P, why: 'Itu ' + P + ' × ' + P + '. Masih harus dikurangi.' }, { v: P * P + d * d, why: 'Kuadrat ' + d + ' dikurangkan, bukan ditambahkan.' }, { v: P * P - d, why: d === 1 ? 'Hitung lagi.' : d + ' harus dikuadratkan dulu.' }, { v: P * P - 2 * d, why: 'Kurangi dengan ' + d + ' × ' + d + ', bukan 2 × ' + d + '.' }]),
    ['Tulis kedua bilangan dengan ' + P + ' sebagai titik tengah.', (P + d) + ' = ' + P + ' + ' + d + ' dan ' + (P - d) + ' = ' + P + ' − ' + d + '.', 'Lihat kartu: selisih dua kuadrat.', 'Hitung ' + P + '² − ' + d + '².', 'Contoh: 72 × 68 = 70² − 2² = 4.900 − 4 = 4.896.'],
    kartu('(a + b)(a − b) = a² − b²', [String(P), 'a'], [String(d), 'b']));
}

// Bonus Cambridge: pecahan aljabar (9Ae.02, 9Ae.05)
/** Pecahan aljabar paling sederhana: pecA(6, 9) = "2x/3". */
export function pecA(n: number, d: number, v = 'x'): string { const g = fpb(Math.abs(n), Math.abs(d)); n /= g; d /= g; return suku(n, v) + (d === 1 ? '' : '/' + d); }
function genA6P(): Soal {
  const r = Math.random();
  if (r < 0.25) {
    const g = ri(2, 6), a = ri(1, 5), b = ri(2, 7); if (fpb(a, b) !== 1) return genA6P();
    const ans = pecA(a, b);
    return S6('a6p', 'sederhanaPecA', 'Sederhanakan ' + suku(a * g, 'x') + '/' + b * g + '.', null, ans,
      susunP({ v: ans, why: null }, [{ v: pecA(b, a), why: 'Pembilang dan penyebutnya terbalik.' }, { v: a * g - g > 0 && b * g - g > 0 && pecA(a * g - g, b * g - g) !== ans ? pecA(a * g - g, b * g - g) : pecA(a + 1, b), why: 'Bagi pembilang dan penyebut dengan bilangan yang sama, jangan dikurangi.' }, { v: suku(a, 'x') + '/' + b * g, why: 'Penyebutnya juga harus dibagi ' + g + '.' }]),
      ['Pecahan aljabar disederhanakan seperti pecahan biasa.', 'Cari FPB dari ' + a * g + ' dan ' + b * g + '.', 'Lihat kartu: pembilang dan penyebut.', 'Bagi ' + a * g + ' dan ' + b * g + ' dengan ' + g + '. Huruf x tetap di pembilang.', 'Contoh: 10x/15 = 2x/3.'],
      kartu('Bagi dengan ' + g, [suku(a * g, 'x'), 'pembilang'], [String(b * g), 'penyebut']));
  }
  if (r < 0.45) {
    const k = ri(2, 6), a = ri(1, 4), b = ri(1, 9), ans = lin(a, b);
    return S6('a6p', 'bagiSuku', 'Sederhanakan (' + lin(a * k, b * k) + ')/' + k + '.', null, ans,
      susunP({ v: ans, why: null }, [{ v: lin(a, b * k), why: 'Kedua suku di pembilang harus dibagi ' + k + '.' }, { v: lin(a * k, b), why: 'Kedua suku di pembilang harus dibagi ' + k + '.' }, { v: lin(a + b, 0), why: suku(a, 'x') + ' dan ' + b + ' bukan suku sejenis, jadi tidak bisa digabung.' }]),
      ['Garis pecahan berarti semua yang di atas dibagi ' + k + '.', 'Bagi suku satu per satu.', 'Lihat kartu: dua suku di pembilang.', 'Hitung ' + a * k + 'x : ' + k + ', lalu ' + b * k + ' : ' + k + '.', 'Contoh: (6x + 14)/2 = 3x + 7.'],
      kartu('Bagi setiap suku', [a * k + 'x', 'dibagi ' + k], [String(b * k), 'dibagi ' + k]));
  }
  if (r < 0.75) {
    let a = 0, b = 0; do { a = ri(2, 6); b = ri(2, 8); } while (a === b);
    const plus = Math.random() < 0.65 || a > b, K = kpk(a, b), n = plus ? K / a + K / b : K / a - K / b, ans = pecA(n, K);
    return S6('a6p', plus ? 'jumlahPecA' : 'kurangPecA', 'x/' + a + (plus ? ' + ' : ' − ') + 'x/' + b + ' = ?', null, ans,
      susunP({ v: ans, why: null }, [{ v: plus ? '2x/' + (a + b) : 'x/' + (a + b), why: 'Penyebut tidak boleh langsung dijumlah. Samakan dulu penyebutnya.' }, { v: 'x/' + a * b, why: 'Setelah penyebutnya disamakan, pembilangnya juga berubah.' }, { v: pecA(n + 1, K), why: 'Hitung lagi pembilangnya setelah penyebut disamakan.' }, { v: pecA(plus ? Math.abs(K / a - K / b) : K / a + K / b, K), why: 'Perhatikan tanda operasinya.' }].filter((c) => c.v !== ans)),
      ['Samakan penyebutnya dulu, seperti pada pecahan biasa.', 'KPK dari ' + a + ' dan ' + b + ' adalah ' + K + '.', 'Lihat kartu: kedua pecahan dengan penyebut ' + K + '.', (plus ? 'Jumlahkan ' : 'Kurangkan ') + 'pembilangnya, lalu sederhanakan kalau bisa.', 'Contoh: x/2 + x/5 = 5x/10 + 2x/10 = 7x/10.'],
      kartu('Penyebut ' + K, [suku(K / a, 'x') + '/' + K, 'dari x/' + a], [suku(K / b, 'x') + '/' + K, 'dari x/' + b]));
  }
  const x = ri(2, 9), h = ri(2, 9), tambah = Math.random() < 0.5 ? ri(1, 5) : 0, N = (x + tambah) * h, kiri = N + '/' + (tambah ? '(x + ' + tambah + ')' : 'x');
  if (x === h) return genA6P();
  return S6('a6p', 'xPenyebut', 'Berapa nilai x yang memenuhi ' + kiri + ' = ' + h + '?', null, x,
    susunZ(x, [{ v: N * h, why: 'Penyebutnya dicari dengan membagi, bukan mengali.' }, { v: tambah ? x + tambah : N - h, why: tambah ? 'Itu nilai x + ' + tambah + '. Kurangi ' + tambah + ' dulu.' : 'Gunakan pembagian, bukan pengurangan.' }, { v: x + 1, why: 'Masukkan ke persamaan untuk memeriksa.' }]),
    ['Garis pecahan berarti pembagian: ' + N + ' dibagi sesuatu hasilnya ' + h + '.', 'Kalikan kedua ruas dengan penyebutnya.', 'Lihat kartu: ' + N + ' dibagi berapa?', 'Hitung ' + N + ' : ' + h + (tambah ? ', lalu kurangi ' + tambah : '') + '.', 'Contoh: 30/(x + 1) = 5, maka x + 1 = 6 dan x = 5.'],
    kartu('Cari penyebutnya', [String(N), 'pembilang'], [String(h), 'hasil bagi']));
}

// Bonus Cambridge: barisan kuadrat (9As.01, 9As.02)
const rumusN = (a: number) => 'n²' + (a ? (a > 0 ? ' + ' : ' − ') + Math.abs(a) : '');
function genA6K(): Soal {
  const r = Math.random(), a = ri(-1, 9), U = (n: number) => n * n + a, titik = (n: number): Visual => (a >= 0 ? { type: 'kuadratTitik', n, a } : kartu('Barisan bilangan kuadrat', ['1, 4, 9, 16', 'n²'], [String(Math.abs(a)), 'dikurangkan']));
  if (r < 0.3) {
    const n = ri(4, 12), ans = U(n);
    return S6('a6k', 'sukuKuadrat', 'Rumus suku ke-n sebuah barisan adalah ' + rumusN(a) + '. Berapa suku ke-' + n + '?', null, ans,
      susunZ(ans, [{ v: 2 * n + a, why: 'n² berarti ' + n + ' × ' + n + ', bukan 2 × ' + n + '.' }, { v: (n + a) ** 2 !== ans ? (n + a) ** 2 : null, why: 'Kuadratkan n dulu, baru ' + (a < 0 ? 'kurangi' : 'tambah') + '.' }, { v: n * n !== ans ? n * n : n * n + n, why: a ? Z(a) + ' belum dihitung.' : 'Hitung lagi ' + n + ' × ' + n + '.' }]),
      ['Ganti n dengan ' + n + '.', 'n² berarti n × n.', 'Lihat gambar: bentuk persegi dengan tambahan.', 'Hitung ' + n + ' × ' + n + (a ? ', lalu ' + (a < 0 ? 'kurangi ' : 'tambah ') + Math.abs(a) : '') + '.', 'Contoh: pada n² + 20, suku ke-3 adalah 9 + 20 = 29.'], titik(3));
  }
  const s4 = [1, 2, 3, 4].map(U), deret = s4.map(Z).join(', ');
  if (r < 0.6) {
    const ans = rumusN(a), lin2 = '3n' + (U(1) - 3 ? (U(1) - 3 > 0 ? ' + ' : ' − ') + Math.abs(U(1) - 3) : '');
    return S6('a6k', 'rumusKuadrat', 'Manakah rumus suku ke-n untuk barisan ' + deret + ', …?', null, ans,
      susunP({ v: ans, why: null }, [{ v: lin2, why: 'Itu cocok untuk dua suku pertama saja. Suku ketiganya tidak cocok.' }, { v: rumusN(a + 1), why: 'Coba n = 1: hasilnya bukan ' + Z(U(1)) + '.' }, { v: a ? '2n' + (U(1) - 2 ? (U(1) - 2 > 0 ? ' + ' : ' − ') + Math.abs(U(1) - 2) : '') : '2n', why: 'Coba n = 2: hasilnya bukan ' + Z(U(2)) + '.' }]),
      ['Cari selisih antarsuku. Kalau tidak tetap, barisannya bukan linear.', 'Bandingkan dengan barisan kuadrat 1, 4, 9, 16.', 'Lihat gambar: setiap suku berbentuk persegi dengan tambahan yang sama.', 'Kurangkan 1, 4, 9, 16 dari setiap suku. Sisanya selalu sama.', 'Contoh: 21, 24, 29, 36 adalah 1 + 20, 4 + 20, 9 + 20, 16 + 20, jadi rumusnya n² + 20.'], titik(3));
  }
  if (r < 0.8) {
    const ans = U(5), d = U(4) - U(3);
    return S6('a6k', 'berikutKuadrat', 'Berapa bilangan berikutnya? ' + deret + ', …', null, ans,
      susunZ(ans, [{ v: U(4) + d, why: 'Selisihnya tidak tetap. Selisih berikutnya bertambah 2.' }, { v: U(4) + d + 1, why: 'Selisihnya 3, 5, 7. Selisih berikutnya bukan 8.' }, { v: U(4) + d + 3, why: 'Selisihnya bertambah 2 setiap kali.' }]),
      ['Cari selisih antarsuku dulu.', 'Selisihnya 3, 5, 7. Apa pola selisihnya?', 'Lihat gambar: persegi yang makin besar.', 'Selisih berikutnya dua lebih besar dari 7. Tambahkan ke ' + U(4) + '.', 'Contoh: 11, 14, 19, 26, lalu 26 + 9 = 35.'], titik(4));
  }
  const kuad = Math.random() < 0.5, b = ri(2, 7), c = ri(-4, 9), xs = kuad ? s4.concat(U(5)) : [1, 2, 3, 4, 5].map((n) => b * n + c), ans = kuad ? 'kuadrat' : 'linear';
  return S6('a6k', 'jenisBarisan', 'Apakah barisan ' + xs.map(Z).join(', ') + ', … linear atau kuadrat?', null, ans,
    pilihKata(ans, [{ v: 'linear', label: 'Linear', why: 'Selisih antarsukunya tidak tetap.' }, { v: 'kuadrat', label: 'Kuadrat', why: 'Selisih antarsukunya selalu ' + b + ', jadi linear.' }]),
    ['Hitung selisih setiap dua suku yang berdekatan.', 'Barisan linear mempunyai selisih yang tetap.', 'Lihat kartu: ciri kedua jenis barisan.', 'Kalau selisihnya berubah, tetapi bertambah dengan jumlah yang sama setiap kali, barisannya kuadrat.', 'Contoh: 5, 9, 13, 17 linear (selisih 4). 3, 6, 11, 18 kuadrat (selisih 3, 5, 7).'],
    kartu('Lihat selisihnya', ['tetap', 'barisan linear'], ['bertambah tetap', 'barisan kuadrat']));
}

// Bonus Cambridge: grafik kuadrat y = x² ± a (9As.05)
const rumusY = (a: number) => 'y = ' + poli(1, 0, a);
function genA6G(): Soal {
  const r = Math.random(), a = ri(-6, 5), Y = (x: number) => x * x + a;
  if (r < 0.25) {
    const xs = [-3, -2, -1, 0, 1, 2, 3], x = pick([-3, -2, -1, 2, 3]), ans = Y(x);
    return S6('a6g', 'tabelKuadrat', 'Tabel untuk ' + rumusY(a) + '. Bilangan berapa yang mengisi tanda tanya?', { type: 'tabel5', baris: [['x', ...xs.map(Z)], ['y', ...xs.map((t) => (t === x ? '?' : Math.abs(t) === Math.abs(x) ? '' : Z(Y(t))))]] }, ans,
      susunZ(ans, [{ v: x < 0 ? -x * x + a : 2 * x + a, why: x < 0 ? 'Kuadrat bilangan negatif hasilnya positif.' : 'x² berarti x × x, bukan 2 × x.' }, { v: 2 * Math.abs(x) + a !== ans ? 2 * Math.abs(x) + a : null, why: 'x² berarti x × x, bukan 2 × x.' }, { v: a ? x * x : x * x + 1, why: a ? 'Jangan lupa ' + Z(a) + '.' : 'Hitung lagi ' + kaliT(x, x) + '.' }]),
      ['Ganti x dengan ' + Z(x) + '.', 'Hitung kuadratnya dulu: ' + kaliT(x, x).replace(/^−(\d+)/, '(−$1)') + '.', 'Lihat grafiknya: kiri dan kanan sumbu y sama tinggi.', a ? 'Setelah dikuadratkan, ' + (a < 0 ? 'kurangi ' : 'tambah ') + Math.abs(a) + '.' : 'Kuadrat bilangan negatif selalu positif.', 'Contoh: pada y = x² + 7 dengan x = −4: 16 + 7 = 23.'], { type: 'kurva6', a });
  }
  if (r < 0.5) {
    if (!a) return genA6G();
    const ans = koordL(0, a);
    return S6('a6g', 'titikTerendah', 'Di mana titik terendah grafik ' + rumusY(a) + '?', null, ans,
      susunS(ans, [{ v: koordL(a, 0), why: 'Bilangan ' + Z(a) + ' menggeser grafik ke atas atau ke bawah, bukan ke samping.' }, { v: koordL(0, -a), why: 'Perhatikan tanda ' + Z(a) + '.' }, { v: koordL(0, 0), why: 'Itu untuk y = x². Grafik ini sudah digeser.' }]),
      ['x² paling kecil saat x = 0.', 'Hitung y saat x = 0.', 'Lihat grafiknya: titik paling bawah ada di sumbu y.', 'Ganti x dengan 0 pada ' + rumusY(a) + '.', 'Contoh: titik terendah y = x² + 9 adalah (0, 9).'], { type: 'kurva6', a });
  }
  if (r < 0.78) {
    const ans = rumusY(a);
    return S6('a6g', 'cocokKurva', 'Manakah rumus untuk grafik ini?', { type: 'kurva6', a }, ans,
      susunP({ v: ans, why: null }, [{ v: a ? rumusY(-a) : rumusY(1), why: 'Lihat titik terendahnya: tidak di situ.' }, { v: 'y = ' + lin(1, a), why: 'Itu garis lurus, bukan kurva.' }, { v: rumusY(a + 2), why: 'Titik terendahnya akan lebih tinggi dari gambar ini.' }, { v: rumusY(a - 2), why: 'Titik terendahnya akan lebih rendah dari gambar ini.' }]),
      ['Grafik berbentuk mangkuk berasal dari x².', 'Titik terendahnya menunjukkan bilangan yang ditambahkan pada x².', 'Lihat titik merah di grafik: berapa nilai y di situ?', 'Tulis y = x², lalu tambahkan nilai y titik terendahnya.', 'Contoh: titik terendah (0, 8) berarti y = x² + 8.'], { type: 'kurva6', a, puncak: true });
  }
  const x = nonNol(-4, 4), y = Y(x), ans = koordL(x, y), calon: Titik[] = [[x, x < 0 ? -x * x + a : 2 * x + a], [y, x], [x, y + 2], [x, y - 1], [x + 1, y]];
  return S6('a6g', 'titikKurva', 'Titik manakah yang terletak pada grafik ' + rumusY(a) + '?', null, ans,
    susunS(ans, calon.filter(([p, q]) => q !== Y(p)).map(([p, q]) => ({ v: koordL(p, q), why: 'Untuk x = ' + Z(p) + ', nilai y seharusnya ' + Z(Y(p)) + ', bukan ' + Z(q) + '.' }))),
    ['Titik terletak pada grafik kalau koordinatnya memenuhi rumus.', 'Bilangan pertama adalah x, bilangan kedua adalah y.', 'Lihat bentuk grafiknya.', 'Kuadratkan x setiap titik' + (a ? ', lalu ' + (a < 0 ? 'kurangi ' : 'tambah ') + Math.abs(a) : '') + '. Cocokkan dengan y-nya.', 'Contoh: (−5, 26) terletak pada y = x² + 1, karena 25 + 1 = 26.'], { type: 'kurva6', a });
}

// =====================================================================
// Zona Pengukuran
// =====================================================================
const PI2 = ['22/7', '3,14'];
/** Mengulang acakan sampai semua besaran X × π bulat. */
function cariPi<T>(buat: (pi: string) => T | null): T { for (;;) { const t = buat(pick(PI2)); if (t) return t; } }
const SUDUT_JURING = [30, 36, 45, 60, 72, 90, 120, 135, 144, 180, 216, 240, 270];

// U61: luas lingkaran, panjang busur, luas juring
function genU61(): Soal {
  const r0 = Math.random();
  if (r0 < 0.28) {
    const o = cariPi((pi) => { const r = pick([5, 7, 10, 14, 20, 21, 28, 30]), L = piBulat(r * r, pi); return L ? { r, pi, L } : null; }), d = Math.random() < 0.4, B = (x: number) => piBulat(x, o.pi);
    const benda = pick(['taman berbentuk lingkaran', 'meja berbentuk lingkaran', 'kolam berbentuk lingkaran']), u = benda.startsWith('meja') ? 'dm' : 'm';
    return S6('u61', d ? 'luasLingkaranD' : 'luasLingkaranR', 'Sebuah ' + benda + (d ? ' berdiameter ' + 2 * o.r : ' berjari-jari ' + o.r) + ' ' + u + '. Berapa ' + u + '² luasnya? Gunakan π = ' + o.pi + '.', { type: 'juring6', sudut: 360, r: d ? 'd = ' + 2 * o.r + ' ' + u : 'r = ' + o.r + ' ' + u }, o.L,
      susunN(o.L, [{ v: B(2 * o.r), why: 'Itu kelilingnya. Luas = π × r × r.' }, { v: d ? B(4 * o.r * o.r) : o.r * o.r, why: d ? 'Jari-jari adalah setengah diameter.' : 'Jangan lupa dikali π.' }, { v: B(o.r), why: 'Jari-jarinya dikuadratkan: r × r.' }]),
      ['Luas lingkaran = π × r × r.', d ? 'Jari-jari adalah setengah dari ' + 2 * o.r + '.' : 'Jari-jarinya ' + o.r + ' ' + u + '.', 'Lihat gambar: jari-jari dari pusat ke tepi.', 'Hitung r × r dulu, lalu kalikan ' + o.pi + '.', 'Contoh: r = 7 dan π = 22/7: luas = 22/7 × 49 = 154.'], { type: 'juring6', sudut: 360, r: 'r' });
  }
  if (r0 < 0.45) {
    const s = pick(SUDUT_JURING), ans = pecI(s, 360);
    return S6('u61', 'bagianJuring', 'Sudut pusat sebuah juring ' + s + '°. Berapa bagian juring itu dari seluruh lingkaran?', { type: 'juring6', sudut: s, r: '', label: s + '°' }, ans,
      susunS(ans, [{ v: pecI(s, 180), why: 'Satu lingkaran penuh 360°, bukan 180°.' }, { v: pecI(360 - s, 360) !== ans ? pecI(360 - s, 360) : pecI(1, 3), why: 'Itu bagian sisanya.' }, { v: pecI(s, 100), why: 'Bandingkan dengan 360, bukan 100.' }, { v: pecI(s + 30, 360), why: 'Sederhanakan ' + s + '/360 dengan teliti.' }]),
      ['Satu lingkaran penuh besarnya 360°.', 'Bagian juring = sudut pusat : 360.', 'Lihat gambar: bagian yang berwarna.', 'Sederhanakan ' + s + '/360.', 'Contoh: sudut 20° berarti 20/360 = 1/18 lingkaran.'], { type: 'juring6', sudut: s, r: '', label: s + '°' });
  }
  const busur = r0 < 0.72;
  const o = cariPi((pi) => { const r = pick(busur ? [6, 7, 9, 10, 12, 14, 15, 18, 20, 21, 28, 30] : [6, 7, 10, 12, 14, 20, 21, 30]), s = pick(SUDUT_JURING.filter((x) => x !== 180)), X = busur ? (2 * r * s) / 360 : (r * r * s) / 360, v = piBulat(X, pi); return v ? { r, s, pi, v } : null; });
  const { r, s, pi, v } = o, B = (x: number) => piBulat(x, pi), vis: Visual = { type: 'juring6', sudut: s, r: r + ' cm', label: s + '°', sorot: busur ? 'busur' : 'juring' };
  return S6('u61', busur ? 'panjangBusur' : 'luasJuring', busur ? 'Berapa cm panjang busur di depan sudut ' + s + '°? Gunakan π = ' + pi + '.' : 'Berapa cm² luas juring yang berwarna? Gunakan π = ' + pi + '.', vis, v,
    susunN(v, [{ v: busur ? B(2 * r) : B(r * r), why: 'Itu untuk lingkaran penuh. Ambil bagiannya saja.' }, { v: busur ? B((r * r * s) / 360) : B((2 * r * s) / 360), why: busur ? 'Itu luas juringnya. Busur adalah bagian dari keliling.' : 'Itu panjang busurnya. Juring adalah bagian dari luas.' }, { v: B(((busur ? 2 * r : r * r) * (360 - s)) / 360), why: 'Itu bagian yang satunya lagi.' }, { v: B(((busur ? r : r * r * 2) * s) / 360), why: busur ? 'Keliling lingkaran = 2 × π × r.' : 'Luas lingkaran = π × r × r.' }]),
    [busur ? 'Busur adalah sebagian dari keliling lingkaran.' : 'Juring adalah sebagian dari luas lingkaran.', 'Bagiannya ' + s + '/360, sesuai sudut pusatnya.', 'Lihat gambar: bagian yang diberi warna.', 'Hitung ' + s + '/360 × ' + (busur ? '2 × ' + pi + ' × ' + r : pi + ' × ' + r + ' × ' + r) + '.', busur ? 'Contoh: r = 7 cm, sudut 90°, π = 22/7: 1/4 × 44 = 11 cm.' : 'Contoh: r = 14 cm, sudut 90°, π = 22/7: 1/4 × 616 = 154 cm².'], vis);
}

// U62: limas
function genU62(): Soal {
  const r = Math.random();
  if (r < 0.35) {
    const s = ri(3, 15), t = ri(4, 18); if ((s * s * t) % 3) return genU62();
    const ans = (s * s * t) / 3, vis: Visual = { type: 'limas6', s: s + ' cm', t: t + ' cm', m: null, rasio: t / s };
    return S6('u62', 'vLimas', 'Alas limas ini persegi. Berapa cm³ volumenya?', vis, ans,
      susunN(ans, [{ v: s * s * t, why: 'Itu volume prisma. Volume limas sepertiganya.' }, { v: ifInt((s * s * t) / 2), why: 'Dibagi 3, bukan 2.' }, { v: ifInt((4 * s * t) / 3), why: 'Luas alas persegi = sisi × sisi, bukan kelilingnya.' }, { v: ifInt((s * t) / 3), why: 'Luas alasnya ' + s + ' × ' + s + '.' }]),
      ['Volume limas = 1/3 × luas alas × tinggi.', 'Alasnya persegi dengan sisi ' + s + ' cm.', 'Lihat gambar: tinggi limas tegak lurus alas.', 'Hitung ' + s + ' × ' + s + ' × ' + t + ', lalu bagi 3.', 'Contoh: sisi alas 6 cm dan tinggi 5 cm: 1/3 × 36 × 5 = 60 cm³.'], vis);
  }
  if (r < 0.7) {
    const [h, t, m] = pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 9, 15], [7, 24, 25]]), s = 2 * h, pyth = Math.random() < 0.5, ans = s * s + 2 * s * m;
    const vis: Visual = { type: 'limas6', s: s + ' cm', t: pyth ? t + ' cm' : null, m: pyth ? null : m + ' cm', rasio: t / s, bantu: pyth };
    return S6('u62', pyth ? 'lpLimasTinggi' : 'lpLimas', pyth ? 'Limas ini beralas persegi dengan sisi ' + s + ' cm dan tingginya ' + t + ' cm. Berapa cm² luas permukaannya?' : 'Limas ini beralas persegi dengan sisi ' + s + ' cm. Tinggi setiap segitiga tegaknya ' + m + ' cm. Berapa cm² luas permukaannya?', vis, ans,
      susunN(ans, [{ v: 2 * s * m, why: 'Itu baru empat segitiganya. Alasnya belum dihitung.' }, { v: pyth ? s * s + 2 * s * t : s * s + 4 * s * m, why: pyth ? 'Tinggi segitiga tegak bukan tinggi limas. Cari dulu dengan teorema Pythagoras.' : 'Luas segitiga = setengah × alas × tinggi.' }, { v: (s * s * t) / 3, why: 'Itu volumenya, bukan luas permukaannya.' }, { v: s * s + (s * m) / 2, why: 'Segitiga tegaknya ada empat.' }]),
      ['Luas permukaan limas = luas alas + luas keempat segitiga tegak.', pyth ? 'Cari dulu tinggi segitiga tegaknya dengan segitiga siku-siku: ' + h + ' (setengah sisi alas) dan ' + t + ' (tinggi limas).' : 'Luas satu segitiga tegak = 1/2 × ' + s + ' × ' + m + '.', 'Lihat gambar: alas persegi dan empat segitiga yang sama.', pyth ? 'Tinggi segitiga tegak = √(' + h * h + ' + ' + t * t + '). Setelah itu hitung ' + s + ' × ' + s + ' + 4 × luas segitiga.' : 'Hitung ' + s + ' × ' + s + ' + 4 × 1/2 × ' + s + ' × ' + m + '.', 'Contoh: sisi alas 4 cm, tinggi segitiga tegak 6 cm: 16 + 4 × 12 = 64 cm².'],
      { type: 'limas6', s: s + ' cm', t: t + ' cm', m: pyth ? '?' : m + ' cm', rasio: t / s, bantu: true });
  }
  if (r < 0.85) {
    const V = ri(5, 60) * 3, kePrisma = Math.random() < 0.4, ans = kePrisma ? V * 3 : V / 3;
    return S6('u62', kePrisma ? 'limasKePrisma' : 'prismaKeLimas', kePrisma ? 'Volume sebuah limas ' + V + ' cm³. Berapa cm³ volume prisma yang luas alas dan tingginya sama dengan limas itu?' : 'Volume sebuah prisma ' + V + ' cm³. Berapa cm³ volume limas yang luas alas dan tingginya sama dengan prisma itu?', null, ans,
      susunN(ans, [{ v: kePrisma ? V / 3 : V * 3, why: 'Terbalik. Limas lebih kecil dari prisma.' }, { v: ifInt(kePrisma ? V * 2 : V / 2), why: 'Perbandingannya 1 banding 3, bukan 1 banding 2.' }, { v: V, why: 'Bentuknya berbeda, jadi volumenya tidak sama.' }]),
      ['Bandingkan rumus volume limas dan prisma.', 'Volume prisma = luas alas × tinggi. Volume limas = 1/3 × luas alas × tinggi.', 'Lihat kartu: tiga limas mengisi satu prisma.', kePrisma ? 'Kalikan ' + V + ' dengan 3.' : 'Bagi ' + V + ' dengan 3.', 'Contoh: prisma 600 cm³, limas dengan alas dan tinggi sama 200 cm³.'], kartu('Alas dan tinggi sama', ['3 limas', 'isinya sama dengan'], ['1 prisma']));
  }
  const L = pick([12, 15, 16, 20, 24, 25, 30, 36, 40, 48]), t = ri(3, 15); if ((L * t) % 3) return genU62();
  const V = (L * t) / 3;
  return S6('u62', 'tinggiLimas', 'Volume limas ' + V + ' cm³ dan luas alasnya ' + L + ' cm². Berapa cm tingginya?', null, t,
    susunN(t, [{ v: ifInt(V / L), why: 'Rumusnya punya 1/3, jadi volumenya dikali 3 dulu.' }, { v: ifInt(V / (3 * L)), why: 'Volumenya dikali 3, bukan dibagi 3.' }, { v: V - L > 0 ? V - L : null, why: 'Tinggi dicari dengan membagi, bukan mengurangi.' }, { v: t + 3, why: 'Periksa dengan rumus volume limas.' }]),
    ['Volume limas = 1/3 × luas alas × tinggi.', 'Luas alas × tinggi = 3 × volume.', 'Lihat kartu: tiga kali volume, lalu dibagi luas alas.', 'Hitung 3 × ' + V + ', lalu bagi ' + L + '.', 'Contoh: volume 40 cm³ dan luas alas 10 cm²: 120 : 10 = 12 cm.'], kartu('Balik rumusnya', ['3 × ' + V, 'luas alas × tinggi'], [String(L), 'luas alas']));
}

// U63: kerucut
const KERUCUT3: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [7, 24, 25], [10, 24, 26], [14, 48, 50], [21, 28, 35], [15, 20, 25], [20, 21, 29], [30, 40, 50], [12, 9, 15], [12, 16, 20]];
function genU63(): Soal {
  const r0 = Math.random();
  if (r0 < 0.35) {
    const o = cariPi((pi) => { const r = pick([3, 6, 7, 10, 14, 15, 20, 21]), t = ri(4, 30), v = piBulat((r * r * t) / 3, pi); return v && t / r < 4 && t / r > 0.5 ? { r, t, pi, v } : null; });
    const { r, t, pi, v } = o, B = (x: number) => piBulat(x, pi), vis: Visual = { type: 'kerucut6', r: r + ' cm', t: t + ' cm', s: null, rasio: t / r };
    return S6('u63', 'vKerucut', 'Berapa cm³ volume kerucut ini? Gunakan π = ' + pi + '.', vis, v,
      susunN(v, [{ v: B(r * r * t), why: 'Itu volume tabung. Volume kerucut sepertiganya.' }, { v: ifInt((r * r * t) / 3), why: 'Jangan lupa dikali π.' }, { v: B((2 * r * t) / 3), why: 'Alasnya lingkaran: luasnya π × r × r.' }, { v: B((r * r * t) / 2), why: 'Dibagi 3, bukan 2.' }]),
      ['Volume kerucut = 1/3 × luas alas × tinggi.', 'Alasnya lingkaran dengan jari-jari ' + r + ' cm.', 'Lihat gambar: tinggi kerucut tegak lurus alas.', 'Hitung 1/3 × ' + pi + ' × ' + r + ' × ' + r + ' × ' + t + '.', 'Contoh: r = 7 cm, t = 12 cm, π = 22/7: 1/3 × 22/7 × 49 × 12 = 616 cm³.'], vis);
  }
  const [r, t, s] = pick(KERUCUT3);
  if (r0 < 0.6) {
    const cariS = Math.random() < 0.65, ans = cariS ? s : t, vis: Visual = { type: 'kerucut6', r: r + ' cm', t: cariS ? t + ' cm' : '?', s: cariS ? '?' : s + ' cm', rasio: t / r, bantu: true };
    return S6('u63', cariS ? 'garisPelukis' : 'tinggiKerucut', 'Jari-jari alas kerucut ' + r + ' cm dan ' + (cariS ? 'tingginya ' + t : 'garis pelukisnya ' + s) + ' cm. Berapa cm ' + (cariS ? 'garis pelukisnya' : 'tingginya') + '?', vis, ans,
      susunN(ans, [{ v: cariS ? r + t : s - r, why: 'Sisi segitiga siku-siku tidak dihitung dengan ' + (cariS ? 'dijumlah' : 'dikurangi') + ' biasa. Pakai kuadratnya.' }, { v: cariS ? r * r + t * t : s * s - r * r, why: 'Itu kuadratnya. Akarkan dulu.' }, { v: ans + 1, why: 'Kuadratkan untuk memeriksa.' }, { v: cariS ? Math.abs(t - r) : s + r, why: 'Pakai teorema Pythagoras.' }]),
      ['Jari-jari, tinggi, dan garis pelukis membentuk segitiga siku-siku.', 'Garis pelukis adalah sisi miringnya.', 'Lihat gambar: segitiga siku-siku di dalam kerucut.', cariS ? 'Hitung √(' + r * r + ' + ' + t * t + ').' : 'Hitung √(' + s * s + ' − ' + r * r + ').', 'Contoh: r = 11 dan t = 60: √(121 + 3.600) = √3.721 = 61.'], vis);
  }
  const lp = Math.random() < 0.55;
  const o = cariPi((pi) => { const [r, , s] = pick(KERUCUT3), v = piBulat(lp ? r * (r + s) : r * s, pi); return v ? { r, s, pi, v } : null; });
  const B = (x: number) => piBulat(x, o.pi), T3 = KERUCUT3.find((k) => k[0] === o.r && k[2] === o.s)!, vis: Visual = { type: 'kerucut6', r: o.r + ' cm', t: null, s: o.s + ' cm', rasio: T3[1] / o.r };
  return S6('u63', lp ? 'lpKerucut' : 'selimutKerucut', 'Berapa cm² luas ' + (lp ? 'permukaan' : 'selimut') + ' kerucut ini? Gunakan π = ' + o.pi + '.', vis, o.v,
    susunN(o.v, [{ v: lp ? B(o.r * o.s) : B(o.r * (o.r + o.s)), why: lp ? 'Itu baru selimutnya. Alasnya belum dihitung.' : 'Itu dengan alasnya. Yang ditanya selimutnya saja.' }, { v: lp ? B(2 * o.r * (o.r + o.s)) : B(2 * o.r * o.s), why: lp ? 'Rumus itu untuk tabung.' : 'Luas selimut kerucut = π × r × s, tanpa dikali 2.' }, { v: B(o.r * o.r), why: 'Itu luas alasnya saja.' }, { v: lp ? o.r * (o.r + o.s) : o.r * o.s, why: 'Jangan lupa dikali π.' }]),
    ['Jaring-jaring kerucut terdiri atas satu lingkaran dan satu juring.', 'Luas alas = π × r × r. Luas selimut = π × r × s, dengan s garis pelukis.', 'Lihat jaring-jaringnya.', lp ? 'Hitung ' + o.pi + ' × ' + o.r + ' × (' + o.r + ' + ' + o.s + ').' : 'Hitung ' + o.pi + ' × ' + o.r + ' × ' + o.s + '.', 'Contoh: r = 7 cm, s = 10 cm, π = 22/7: selimut 220 cm², alas 154 cm², seluruhnya 374 cm².'],
    { type: 'jaring6', jenis: 'kerucut', r: o.r + ' cm', s: o.s + ' cm' });
}

// U64: bola
const piL = (n: number) => fmtN(n) + 'π';
function genU64(): Soal {
  const r0 = Math.random();
  if (r0 < 0.3) {
    const r = pick([3, 6, 9, 12, 15]), ans = piL((4 * r ** 3) / 3), d = Math.random() < 0.35;
    return S6('u64', 'vBolaPi', 'Berapa cm³ volume bola ini? Tulis jawabanmu dalam π.', { type: 'bola6', r: d ? 'd = ' + 2 * r + ' cm' : 'r = ' + r + ' cm' }, ans,
      susunS(ans, [{ v: piL(4 * r * r), why: 'Itu luas permukaannya. Volume memakai r × r × r.' }, { v: piL(r ** 3), why: 'Jangan lupa dikali 4/3.' }, { v: piL(4 * r ** 3), why: 'Jangan lupa dibagi 3.' }, { v: d ? piL((4 * (2 * r) ** 3) / 3) : piL((4 * r * r) / 3), why: d ? 'Jari-jari adalah setengah diameter.' : 'Pangkatnya 3, bukan 2.' }]),
      ['Volume bola = 4/3 × π × r³.', d ? 'Jari-jari adalah setengah dari ' + 2 * r + ' cm.' : 'r³ berarti ' + r + ' × ' + r + ' × ' + r + '.', 'Lihat gambar: jari-jari dari pusat ke permukaan bola.', 'Hitung 4 × r³, lalu bagi 3. Tulis π di belakangnya.', 'Contoh: r = 30 cm: 4/3 × 27.000 × π = 36.000π cm³.'], { type: 'bola6', r: d ? 'd = ' + 2 * r + ' cm' : 'r = ' + r + ' cm' });
  }
  if (r0 < 0.45) {
    const o = cariPi((pi) => { const r = pick([15, 21, 30, 42]), v = piBulat((4 * r ** 3) / 3, pi); return v ? { r, pi, v } : null; }), B = (x: number) => piBulat(x, o.pi), r = o.r;
    return S6('u64', 'vBola', 'Berapa cm³ volume bola ini? Gunakan π = ' + o.pi + '.', { type: 'bola6', r: 'r = ' + r + ' cm' }, o.v,
      susunN(o.v, [{ v: B(4 * r * r), why: 'Itu luas permukaannya. Volume memakai r × r × r.' }, { v: B(r ** 3), why: 'Jangan lupa dikali 4/3.' }, { v: B((2 * r ** 3) / 3), why: 'Itu volume setengah bola.' }]),
      ['Volume bola = 4/3 × π × r³.', 'Jari-jarinya ' + r + ' cm.', 'Lihat gambar: jari-jari dari pusat ke permukaan bola.', 'Hitung 4/3 × ' + o.pi + ' × ' + r + ' × ' + r + ' × ' + r + '. Bagi dulu yang bisa dibagi.', 'Contoh: r = 30 cm, π = 3,14: 4/3 × 3,14 × 27.000 = 113.040 cm³.'], { type: 'bola6', r: 'r = ' + r + ' cm' });
  }
  if (r0 < 0.7) {
    const o = cariPi((pi) => { const r = pick([5, 7, 10, 14, 15, 20, 21, 25]), v = piBulat(4 * r * r, pi); return v ? { r, pi, v } : null; }), B = (x: number) => piBulat(x, o.pi), r = o.r, d = Math.random() < 0.35, vis: Visual = { type: 'bola6', r: d ? 'd = ' + 2 * r + ' cm' : 'r = ' + r + ' cm' };
    return S6('u64', 'lpBola', 'Berapa cm² luas permukaan bola ini? Gunakan π = ' + o.pi + '.', vis, o.v,
      susunN(o.v, [{ v: B(r * r), why: 'Itu luas satu lingkaran. Luas permukaan bola empat kalinya.' }, { v: B(2 * r * r), why: 'Dikali 4, bukan 2.' }, { v: d ? B(16 * r * r) : B(4 * r), why: d ? 'Jari-jari adalah setengah diameter.' : 'Jari-jarinya dikuadratkan.' }, { v: 4 * r * r, why: 'Jangan lupa dikali π.' }]),
      ['Luas permukaan bola = 4 × π × r × r.', 'Luasnya sama dengan empat lingkaran yang jari-jarinya sama.', 'Lihat gambar: jari-jari dari pusat ke permukaan bola.', d ? 'Jari-jarinya setengah dari ' + 2 * r + '. Kuadratkan, kalikan 4, lalu kalikan ' + o.pi + '.' : 'Hitung 4 × ' + o.pi + ' × ' + r + ' × ' + r + '.', 'Contoh: r = 35 cm, π = 22/7: 4 × 22/7 × 1.225 = 15.400 cm².'], vis);
  }
  if (r0 < 0.88) {
    const vol = Math.random() < 0.5, r = pick(vol ? [3, 6, 9, 12] : [2, 3, 4, 5, 6, 10]), ans = piL(vol ? (2 * r ** 3) / 3 : 3 * r * r);
    return S6('u64', vol ? 'vSetengahBola' : 'lpSetengahBola', vol ? 'Mangkuk berbentuk setengah bola dengan jari-jari ' + r + ' cm. Berapa cm³ volumenya? Tulis dalam π.' : 'Sebuah benda padat berbentuk setengah bola dengan jari-jari ' + r + ' cm. Berapa cm² luas permukaan seluruhnya, termasuk alasnya yang datar? Tulis dalam π.', { type: 'bola6', r: 'r = ' + r + ' cm', setengah: true }, ans,
      susunS(ans, vol ? [{ v: piL((4 * r ** 3) / 3), why: 'Itu bola penuh. Mangkuknya setengah.' }, { v: piL(2 * r * r), why: 'Volume memakai r × r × r.' }, { v: piL(r ** 3 / 3), why: 'Setengah dari 4/3 adalah 2/3.' }] : [{ v: piL(2 * r * r), why: 'Alas datarnya belum dihitung.' }, { v: piL(4 * r * r), why: 'Itu bola penuh.' }, { v: piL(5 * r * r), why: 'Bagian lengkungnya setengah dari 4 × π × r × r.' }]),
      vol ? ['Volume setengah bola adalah setengah dari 4/3 × π × r³.', 'Setengah dari 4/3 adalah 2/3.', 'Lihat gambar: setengah bola.', 'Hitung 2/3 × ' + r + ' × ' + r + ' × ' + r + ', lalu tulis π di belakangnya.', 'Contoh: r = 30 cm: 2/3 × 27.000 × π = 18.000π cm³.'] : ['Ada dua bagian: lengkungnya dan alas datarnya.', 'Bagian lengkung = setengah luas bola. Alasnya satu lingkaran.', 'Lihat gambar: bagian lengkung dan alas.', 'Jumlahkan 2 × π × r × r dan π × r × r, dengan r = ' + r + '.', 'Contoh: r = 20 cm: 800π + 400π = 1.200π cm².'],
      { type: 'bola6', r: 'r = ' + r + ' cm', setengah: true });
  }
  const r = ri(2, 10), L = 4 * r * r;
  return S6('u64', 'rDariLp', 'Luas permukaan sebuah bola ' + piL(L) + ' cm². Berapa cm jari-jarinya?', { type: 'bola6', r: 'r = ?' }, r,
    susunN(r, [{ v: r * r, why: 'Itu r × r. Akarkan dulu.' }, { v: 2 * r, why: 'Itu diameternya.' }, { v: L / 4 !== r * r ? L / 4 : L / 2, why: 'Bagi 4, lalu akarkan.' }, { v: r + 1, why: 'Periksa dengan rumus 4 × π × r × r.' }]),
    ['Luas permukaan bola = 4 × π × r × r.', 'Bagi kedua ruas dengan π, jadi 4 × r × r = ' + fmtN(L) + '.', 'Lihat kartu: balik rumusnya.', 'Hitung ' + fmtN(L) + ' : 4, lalu akarkan.', 'Contoh: luas 900π cm²: 900 : 4 = 225, jadi r = 15 cm.'], kartu('Balik rumusnya', [fmtN(L) + ' : 4', 'menjadi r × r'], ['√', 'menjadi r']));
}

// U65: bangun ruang gabungan
function genU65(): Soal {
  const r0 = Math.random();
  if (r0 < 0.3) {
    const s = ri(3, 12), t1 = ri(3, 14), t2 = ri(1, 4) * 3, ans = s * s * (t1 + t2 / 3), vis: Visual = { type: 'gabung6', jenis: 'balokLimas', bawah: s + ' m', t1: t1 + ' m', t2: t2 + ' m', rasio1: t1 / s, rasio2: t2 / s };
    return S6('u65', 'vBalokLimas', 'Menara ini berupa balok dengan alas persegi dan atap limas. Berapa m³ volumenya?', vis, ans,
      susunN(ans, [{ v: s * s * (t1 + t2), why: 'Volume limas dikali 1/3 dulu.' }, { v: s * s * t1, why: 'Itu baru baloknya. Atapnya belum dihitung.' }, { v: ifInt((s * s * (t1 + t2)) / 3), why: 'Hanya bagian limas yang dikali 1/3.' }]),
      ['Hitung kedua bangun terpisah, lalu jumlahkan.', 'Volume balok = ' + s + ' × ' + s + ' × ' + t1 + '. Volume limas = 1/3 × ' + s + ' × ' + s + ' × ' + t2 + '.', 'Lihat gambar: balok di bawah, limas di atas.', 'Hitung volume balok, hitung volume limas, lalu jumlahkan keduanya.', 'Contoh: alas 2 m × 2 m, balok 5 m, limas 3 m: 20 + 4 = 24 m³.'], vis);
  }
  if (r0 < 0.6) {
    const o = cariPi((pi) => { const r = pick([3, 7, 10, 14]), t1 = ri(5, 20), t2 = ri(2, 6) * 3, v = piBulat(r * r * (t1 + t2 / 3), pi); return v && piBulat(r * r * t1, pi) && t1 / r < 4 ? { r, t1, t2, pi, v } : null; }), { r, t1, t2, pi, v } = o, B = (x: number) => piBulat(x, pi);
    const vis: Visual = { type: 'gabung6', jenis: 'tabungKerucut', bawah: 'r = ' + r + ' cm', t1: t1 + ' cm', t2: t2 + ' cm', rasio1: t1 / (2 * r), rasio2: t2 / (2 * r) };
    return S6('u65', 'vTabungKerucut', 'Benda ini berupa tabung dengan kerucut di atasnya. Berapa cm³ volumenya? Gunakan π = ' + pi + '.', vis, v,
      susunN(v, [{ v: B(r * r * (t1 + t2)), why: 'Volume kerucut dikali 1/3 dulu.' }, { v: B(r * r * t1), why: 'Itu baru tabungnya. Kerucutnya belum dihitung.' }, { v: B((r * r * t2) / 3), why: 'Itu baru kerucutnya. Tabungnya belum dihitung.' }]),
      ['Hitung kedua bangun terpisah, lalu jumlahkan.', 'Luas alas keduanya sama: ' + pi + ' × ' + r + ' × ' + r + '.', 'Lihat gambar: tabung di bawah, kerucut di atas.', 'Hitung luas alas × ' + t1 + ', lalu luas alas × ' + t2 + ' : 3. Jumlahkan keduanya.', 'Contoh: r = 7 cm, tabung 10 cm, kerucut 6 cm, π = 22/7: 1.540 + 308 = 1.848 cm³.'], vis);
  }
  if (r0 < 0.8) {
    const r = pick([3, 6, 9]), t = ri(4, 20), ans = piL(r * r * t + (2 * r ** 3) / 3), vis: Visual = { type: 'gabung6', jenis: 'tabungBola', bawah: 'r = ' + r + ' cm', t1: t + ' cm', t2: null, rasio1: t / (2 * r), rasio2: 0.5 };
    return S6('u65', 'vTabungBola', 'Benda ini berupa tabung dengan setengah bola di atasnya. Berapa cm³ volumenya? Tulis dalam π.', vis, ans,
      susunS(ans, [{ v: piL(r * r * t + (4 * r ** 3) / 3), why: 'Di atasnya hanya setengah bola, bukan bola penuh.' }, { v: piL(r * r * t), why: 'Itu baru tabungnya. Setengah bolanya belum dihitung.' }, { v: piL(r * r * t + 2 * r * r), why: 'Itu memakai luas permukaan setengah bola. Volume setengah bola = 2/3 × π × r³.' }, { v: piL(r * r * (t + r)), why: 'Bagian atasnya bukan tabung, jadi volumenya lebih kecil.' }]),
      ['Hitung kedua bangun terpisah, lalu jumlahkan.', 'Volume tabung = π × r × r × t. Volume setengah bola = 2/3 × π × r³.', 'Lihat gambar: jari-jari tabung dan setengah bola sama.', 'Hitung ' + r + ' × ' + r + ' × ' + t + ', lalu tambahkan 2/3 × ' + r + '³. Tulis π di belakangnya.', 'Contoh: r = 30 cm, t = 10 cm: 9.000π + 18.000π = 27.000π cm³.'], vis);
  }
  const [h, t2, m] = pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10]]), s = 2 * h, ans = 5 * s * s + 2 * s * m, vis: Visual = { type: 'gabung6', jenis: 'balokLimas', bawah: s + ' cm', t1: s + ' cm', t2: null, m: m + ' cm', rasio1: 1, rasio2: t2 / s };
  return S6('u65', 'lpKubusLimas', 'Sebuah limas ditempel di atas kubus. Rusuk kubus ' + s + ' cm dan tinggi setiap segitiga tegak limas ' + m + ' cm. Berapa cm² luas permukaan benda gabungan itu, termasuk alasnya?', vis, ans,
    susunN(ans, [{ v: 6 * s * s + 2 * s * m, why: 'Sisi atas kubus tertutup limas, jadi tidak ikut dihitung.' }, { v: 7 * s * s + 2 * s * m, why: 'Bidang yang menempel tidak termasuk permukaan luar.' }, { v: 5 * s * s, why: 'Keempat segitiga atapnya belum dihitung.' }, { v: 5 * s * s + 4 * s * m, why: 'Luas segitiga = setengah × alas × tinggi.' }]),
    ['Hitung hanya bidang yang terlihat dari luar.', 'Kubusnya menyumbang 5 persegi, karena sisi atasnya tertutup.', 'Lihat gambar: 5 persegi dan 4 segitiga.', 'Hitung 5 × ' + s + ' × ' + s + ' + 4 × 1/2 × ' + s + ' × ' + m + '.', 'Contoh: rusuk 2 cm, tinggi segitiga 3 cm: 5 × 4 + 4 × 3 = 32 cm².'], vis);
}

// Bonus Cambridge: luas dan keliling bangun datar gabungan (9Gg.03)
function genU6G(): Soal {
  const j = pick(['atap', 'arsir', 'stadionK', 'stadionL']);
  const o = cariPi((pi) => {
    if (j === 'arsir') { const d = pick([10, 14, 20, 28, 40, 42]), L = piBulat((d * d) / 4, pi); return L ? { p: d, l: d, pi, L } : null; }
    const l = pick([10, 14, 20, 28]), p = j === 'atap' ? l : ri(1, 6) * 5 + l, X = j === 'atap' ? (l * l) / 8 : j === 'stadionK' ? l : (l * l) / 4, L = piBulat(X, pi);
    return L ? { p: j === 'atap' ? ri(5, 25) : p, l, pi, L } : null;
  });
  const { p, l, pi, L } = o, B = (x: number) => piBulat(x, pi);
  if (j === 'arsir') {
    const ans = l * l - L, vis: Visual = { type: 'datar6', jenis: 'arsir', p: l, l, satuan: 'cm' };
    return S6('u6g', 'luasArsir', 'Sebuah lingkaran tepat menyentuh keempat sisi persegi. Berapa cm² luas bagian yang diarsir, yaitu di luar lingkaran? Gunakan π = ' + pi + '.', vis, ans,
      susunN(ans, [{ v: L, why: 'Itu luas lingkarannya. Kurangkan dari luas persegi.' }, { v: l * l, why: 'Itu luas persegi seluruhnya.' }, { v: B(l * l) ? Math.abs(l * l - B(l * l)!) : null, why: 'Jari-jari lingkaran adalah setengah sisi persegi.' }, { v: l * l + L, why: 'Dikurangi, bukan dijumlah.' }]),
      ['Luas arsir = luas persegi − luas lingkaran.', 'Diameter lingkaran sama dengan sisi persegi, ' + l + ' cm.', 'Lihat gambar: empat pojok yang diarsir.', 'Hitung ' + l + ' × ' + l + ' − ' + pi + ' × ' + l / 2 + ' × ' + l / 2 + '.', 'Contoh: sisi 2 cm, π = 3,14: 4 − 3,14 = 0,86 cm².'], vis);
  }
  if (j === 'atap') {
    const ans = l * p + L, vis: Visual = { type: 'datar6', jenis: 'atap', p: l, l: p, satuan: 'cm' };
    return S6('u6g', 'luasAtap', 'Bangun ini terdiri atas persegi panjang dan setengah lingkaran di atasnya. Berapa cm² luasnya? Gunakan π = ' + pi + '.', vis, ans,
      susunN(ans, [{ v: l * p + 2 * L, why: 'Di atasnya setengah lingkaran, bukan lingkaran penuh.' }, { v: l * p, why: 'Setengah lingkarannya belum dihitung.' }, { v: l * p + 4 * L, why: 'Jari-jarinya setengah dari ' + l + ' cm.' }, { v: L, why: 'Persegi panjangnya belum dihitung.' }]),
      ['Bagi bangun menjadi dua bagian, lalu jumlahkan luasnya.', 'Diameter setengah lingkaran ' + l + ' cm, jadi jari-jarinya ' + l / 2 + ' cm.', 'Lihat gambar: persegi panjang ' + l + ' cm × ' + p + ' cm dan setengah lingkaran.', 'Hitung ' + l + ' × ' + p + ' + 1/2 × ' + pi + ' × ' + l / 2 + ' × ' + l / 2 + '.', 'Contoh: persegi panjang 28 cm × 10 cm dengan setengah lingkaran, π = 22/7: 280 + 308 = 588 cm².'], vis);
  }
  const vis: Visual = { type: 'datar6', jenis: 'stadion', p: p - l > 0 ? p : l + 10, l, satuan: 'm' }, P = (vis as { p: number }).p;
  if (j === 'stadionK') {
    const ans = 2 * P + L;
    return S6('u6g', 'kelilingStadion', 'Lintasan ini terdiri atas dua sisi lurus sepanjang ' + P + ' m dan dua setengah lingkaran berdiameter ' + l + ' m. Berapa m kelilingnya? Gunakan π = ' + pi + '.', vis, ans,
      susunN(ans, [{ v: 2 * P + 2 * l + L, why: 'Garis tengah lingkaran tidak ikut keliling, hanya tepi luarnya.' }, { v: P + L, why: 'Sisi lurusnya ada dua.' }, { v: 2 * P + 2 * L, why: 'Dua setengah lingkaran membentuk satu lingkaran penuh, bukan dua.' }, { v: 2 * P, why: 'Kedua ujung lengkungnya belum dihitung.' }]),
      ['Keliling adalah panjang tepi luarnya saja.', 'Dua setengah lingkaran sama dengan satu lingkaran penuh.', 'Lihat gambar: dua garis lurus dan dua lengkungan.', 'Hitung 2 × ' + P + ' + ' + pi + ' × ' + l + '.', 'Contoh: sisi lurus 50 m, diameter 35 m, π = 22/7: 100 + 110 = 210 m.'], vis);
  }
  const ans = P * l + L;
  return S6('u6g', 'luasStadion', 'Lapangan ini terdiri atas persegi panjang ' + P + ' m × ' + l + ' m dan setengah lingkaran di kedua ujungnya. Berapa m² luasnya? Gunakan π = ' + pi + '.', vis, ans,
    susunN(ans, [{ v: P * l + 2 * L, why: 'Dua setengah lingkaran membentuk satu lingkaran penuh, bukan dua.' }, { v: P * l, why: 'Kedua ujungnya belum dihitung.' }, { v: P * l + 4 * L, why: 'Jari-jarinya setengah dari ' + l + ' m.' }, { v: L, why: 'Persegi panjangnya belum dihitung.' }]),
    ['Bagi bangun menjadi persegi panjang dan dua setengah lingkaran.', 'Dua setengah lingkaran sama dengan satu lingkaran penuh, jari-jarinya ' + l / 2 + ' m.', 'Lihat gambar: bagian tengah dan kedua ujungnya.', 'Hitung ' + P + ' × ' + l + ' + ' + pi + ' × ' + l / 2 + ' × ' + l / 2 + '.', 'Contoh: 10 m × 14 m dengan π = 22/7: 140 + 154 = 294 m².'], vis);
}

// Bonus Cambridge: satuan sangat besar dan sangat kecil (9Gg.02)
export const SATUAN6: { besar: string; kecil: string; k: number }[] = [
  { besar: 'kilometer', kecil: 'meter', k: 1000 }, { besar: 'milimeter', kecil: 'mikrometer', k: 1000 }, { besar: 'mikrometer', kecil: 'nanometer', k: 1000 }, { besar: 'gram', kecil: 'miligram', k: 1000 }, { besar: 'miligram', kecil: 'mikrogram', k: 1000 },
  { besar: 'ton', kecil: 'kilogram', k: 1000 }, { besar: 'megaliter', kecil: 'liter', k: 1000000 }, { besar: 'megaliter', kecil: 'kiloliter', k: 1000 }, { besar: 'meter', kecil: 'mikrometer', k: 1000000 }, { besar: 'megawatt', kecil: 'kilowatt', k: 1000 },
];
export const AWALAN6: [string, number][] = [['giga', 9], ['mega', 6], ['kilo', 3], ['mili', -3], ['mikro', -6], ['nano', -9]];
export const COCOK6: { q: string; ans: string; salah: string[] }[] = [
  { q: 'tebal sehelai rambut', ans: 'mikrometer', salah: ['meter', 'kilometer', 'kilogram'] }, { q: 'ukuran sebuah virus', ans: 'nanometer', salah: ['sentimeter', 'meter', 'kilometer'] }, { q: 'isi sebuah waduk', ans: 'megaliter', salah: ['mililiter', 'mikroliter', 'gram'] },
  { q: 'massa sebuah kapal feri', ans: 'ton', salah: ['gram', 'miligram', 'mikrogram'] }, { q: 'massa zat aktif dalam satu tablet obat', ans: 'miligram', salah: ['kilogram', 'ton', 'liter'] }, { q: 'jarak antarkota', ans: 'kilometer', salah: ['milimeter', 'mikrometer', 'nanometer'] },
];
function genU6S(): Soal {
  const r = Math.random(), tangga6 = kartu('Awalan satuan', ['giga', '10⁹'], ['mega', '10⁶'], ['mili', '10⁻³'], ['mikro', '10⁻⁶'], ['nano', '10⁻⁹']);
  if (r < 0.6) {
    const S = pick(SATUAN6), keKecil = Math.random() < 0.5, n = S.k > 1000 ? ri(2, 9) : ri(2, 75), dari = keKecil ? S.besar : S.kecil, ke = keKecil ? S.kecil : S.besar, asal = keKecil ? n : n * S.k, ans = keKecil ? n * S.k : n;
    return S6('u6s', keKecil ? 'keSatuanKecil' : 'keSatuanBesar', fmtN(asal) + ' ' + dari + ' = … ' + ke, null, ans,
      susunN(ans, [{ v: ifInt(keKecil ? (n * S.k) / 10 : n * 10), why: '1 ' + S.besar + ' = ' + fmtN(S.k) + ' ' + S.kecil + '.' }, { v: ifInt(keKecil ? n * S.k * 10 : n * 100), why: '1 ' + S.besar + ' = ' + fmtN(S.k) + ' ' + S.kecil + '. Hitung lagi banyak nolnya.' }, { v: ifInt(asal * (keKecil ? 100 : S.k)), why: keKecil ? 'Periksa lagi pengalinya.' : 'Ke satuan yang lebih besar, bilangannya mengecil. Jadi dibagi, bukan dikali.' }]),
      ['Tentukan dulu satuan mana yang lebih besar.', '1 ' + S.besar + ' = ' + fmtN(S.k) + ' ' + S.kecil + '.', 'Lihat kartu: besar kedua satuan.', keKecil ? 'Kalikan ' + n + ' dengan ' + fmtN(S.k) + '.' : 'Bagi ' + fmtN(asal) + ' dengan ' + fmtN(S.k) + '.', 'Contoh: 3 hektometer = 300 meter, dan 300 meter = 3 hektometer.'], kartu('Dua satuan', ['1 ' + S.besar, 'lebih besar'], [fmtN(S.k) + ' ' + S.kecil, 'sama dengan itu']));
  }
  if (r < 0.8) {
    const [a, e] = pick(AWALAN6), ans = '10' + sup(e);
    return S6('u6s', 'artiAwalan', 'Awalan "' + a + '" pada satuan berarti dikali …', null, ans,
      susunS(ans, [{ v: '10' + sup(-e), why: e > 0 ? 'Awalan ' + a + ' membuat satuan lebih besar, jadi pangkatnya positif.' : 'Awalan ' + a + ' membuat satuan lebih kecil, jadi pangkatnya negatif.' }, ...AWALAN6.filter((x) => x[0] !== a && x[1] !== -e).map(([b, f]) => ({ v: '10' + sup(f), why: 'Itu arti awalan ' + b + '.' })).slice(0, 2)]),
      ['Awalan memberi tahu berapa kali lebih besar atau lebih kecil dari satuan dasarnya.', e > 0 ? 'Awalan ini untuk ukuran yang sangat besar.' : 'Awalan ini untuk ukuran yang sangat kecil.', 'Lihat kartu: setiap langkah berarti dikali atau dibagi 1.000.', e > 0 ? 'Urutan awalan dari kecil: kilo, mega, giga. Setiap langkah dikali 1.000.' : 'Urutan awalan makin kecil: mili, mikro, nano. Setiap langkah dibagi 1.000.', 'Contoh: awalan senti berarti dikali 10⁻², dan desi berarti dikali 10⁻¹.'], kartu('Tangga awalan', [e > 0 ? 'kilo, mega, giga' : 'mili, mikro, nano', 'dari yang paling dekat dengan satuan dasar'], [e > 0 ? '× 1.000' : ': 1.000', 'setiap langkah']));
  }
  const C = pick(COCOK6);
  return S6('u6s', 'satuanCocok', 'Satuan manakah yang paling cocok untuk ' + C.q + '?', null, C.ans,
    susunP({ v: C.ans, label: C.ans, why: null }, C.salah.map((v) => ({ v, label: v, why: 'Bayangkan satu ' + v + '. Ukurannya tidak sesuai untuk ' + C.q + '.' }))),
    ['Tentukan dulu yang diukur: panjang, isi, atau massa.', 'Pilih satuan yang membuat angkanya tidak terlalu besar dan tidak terlalu kecil.', 'Lihat kartu: arti setiap awalan.', 'Coret satuan yang jauh lebih besar atau jauh lebih kecil dari bendanya.', 'Contoh: tinggi gunung cocok dengan meter, bukan milimeter.'], tangga6);
}

// =====================================================================
// Zona Geometri
// =====================================================================
const pit = (a: number, b: number, la: string, lb: string, lc: string, persegi = false): Visual => ({ type: 'pitago', a, b, la, lb, lc, ...(persegi ? { persegi } : {}) });
// G61: teorema Pythagoras
function genG61(): Soal {
  const r = Math.random();
  if (r < 0.32) {
    const [a, b, c] = tripel(), vis = pit(a, b, a + ' cm', b + ' cm', '?');
    return S6('g61', 'sisiMiring', 'Berapa cm panjang sisi miring segitiga siku-siku ini?', vis, c,
      susunN(c, [{ v: a + b, why: 'Yang dijumlahkan kuadratnya, bukan panjang sisinya.' }, { v: a * a + b * b, why: 'Itu kuadrat sisi miringnya. Akarkan dulu.' }, { v: Math.abs(a - b), why: 'Sisi miring adalah sisi terpanjang.' }, { v: c + 1, why: 'Kuadratkan untuk memeriksa.' }]),
      ['Pada segitiga siku-siku: kuadrat sisi miring = jumlah kuadrat kedua sisi siku-sikunya.', 'Sisi miring ada di depan sudut siku-siku.', 'Lihat gambar: luas persegi di sisi miring sama dengan jumlah luas dua persegi lainnya.', 'Hitung ' + a + '² + ' + b + '², lalu akarkan.', 'Contoh: sisi siku-siku 11 dan 60: 121 + 3.600 = 3.721, akarnya 61.'], pit(a, b, a + '²', b + '²', '?', true));
  }
  if (r < 0.62) {
    const [a, b, c] = tripel(), cariA = Math.random() < 0.5, ans = cariA ? a : b, tahu = cariA ? b : a;
    return S6('g61', 'sisiSiku', 'Berapa cm panjang sisi yang bertanda tanya?', pit(a, b, cariA ? '?' : a + ' cm', cariA ? b + ' cm' : '?', c + ' cm'), ans,
      susunN(ans, [{ v: c - tahu, why: 'Yang dikurangkan kuadratnya, bukan panjang sisinya.' }, { v: c * c - tahu * tahu, why: 'Itu kuadrat sisinya. Akarkan dulu.' }, { v: c + tahu, why: 'Sisi siku-siku lebih pendek dari sisi miring ' + c + ' cm.' }, { v: ans + 1, why: 'Kuadratkan untuk memeriksa.' }]),
      ['Sisi miringnya ' + c + ' cm, di depan sudut siku-siku.', 'Kuadrat sisi siku-siku = kuadrat sisi miring dikurangi kuadrat sisi siku-siku yang lain.', 'Lihat gambar: tiga persegi pada ketiga sisi.', 'Hitung ' + c + '² − ' + tahu + '², lalu akarkan.', 'Contoh: sisi miring 61 dan satu sisi 11: 3.721 − 121 = 3.600, akarnya 60.'], pit(a, b, cariA ? '?' : a + '²', cariA ? b + '²' : '?', c + '²', true));
  }
  if (r < 0.78) {
    const A = ri(5, 60), B = ri(5, 60), C = A + B, m = Math.random() < 0.5, ans = m ? C : A; if (A === B) return genG61();
    const vis = pit(Math.sqrt(A), Math.sqrt(B), m ? 'luas ' + A : '?', 'luas ' + B, m ? '?' : 'luas ' + C, true);
    return S6('g61', m ? 'luasPersegiMiring' : 'luasPersegiSiku', 'Persegi digambar pada setiap sisi segitiga siku-siku. Berapa cm² luas persegi yang bertanda tanya?', vis, ans,
      susunN(ans, [{ v: m ? Math.abs(A - B) : C + B, why: m ? 'Persegi pada sisi miring adalah yang terbesar, jadi dijumlahkan.' : 'Persegi pada sisi siku-siku lebih kecil dari persegi pada sisi miring.' }, { v: m ? 2 * C : B, why: 'Pakai hubungan ketiga luas persegi.' }, { v: ans + 10, why: 'Hitung lagi dengan teliti.' }]),
      ['Luas persegi pada sisi miring = jumlah luas dua persegi pada sisi siku-siku.', 'Persegi yang terbesar ada pada sisi miring.', 'Lihat gambar: persegi mana yang ditanya?', m ? 'Jumlahkan ' + A + ' dan ' + B + '.' : 'Kurangkan ' + B + ' dari ' + C + '.', 'Contoh: luas 70 dan 80 pada sisi siku-siku, maka pada sisi miring 150.'], vis);
  }
  if (r < 0.88) {
    const [p, q, s] = shuffle(['p', 'q', 'r']), L = (a: string, b: string, c: string) => a + '² = ' + b + '² + ' + c + '²', ans = L(p, ...([q, s].sort() as [string, string]));
    const vis = pit(3, 4.4, q, s, p);
    return S6('g61', 'rumusPitago', 'Manakah hubungan yang benar untuk segitiga siku-siku ini?', vis, ans,
      susunP({ v: ans, why: null }, [{ v: L(q, ...([p, s].sort() as [string, string])), why: 'Yang berdiri sendiri harus sisi miringnya, yaitu ' + p + '.' }, { v: L(s, ...([p, q].sort() as [string, string])), why: 'Yang berdiri sendiri harus sisi miringnya, yaitu ' + p + '.' }, { v: p + ' = ' + [q, s].sort().join(' + '), why: 'Yang dijumlahkan kuadratnya, bukan panjang sisinya.' }]),
      ['Cari sudut siku-sikunya dulu, yaitu yang bertanda kotak kecil.', 'Sisi miring ada di depan sudut siku-siku.', 'Lihat gambar: sisi mana yang paling panjang?', 'Kuadrat sisi miring sama dengan jumlah kuadrat dua sisi lainnya.', 'Contoh: kalau sisi miringnya k, maka k² = l² + m².'], vis);
  }
  let a = 0, b = 0; do { a = ri(1, 9); b = ri(1, 9); } while (kuadratSempurna(a * a + b * b));
  const N = a * a + b * b, ans = akarN(N);
  return S6('g61', 'miringAkar', 'Sisi siku-siku sebuah segitiga ' + a + ' cm dan ' + b + ' cm. Berapa cm sisi miringnya? Tulis dalam bentuk akar.', pit(a, b, a + ' cm', b + ' cm', '?'), ans,
    susunS(ans, [{ v: akarN(a + b), why: 'Kuadratkan dulu kedua sisinya sebelum dijumlahkan.' }, { v: String(N), why: 'Itu kuadratnya. Belum diakarkan.' }, { v: String(a + b), why: 'Yang dijumlahkan kuadratnya, bukan panjang sisinya.' }, { v: a !== b ? akarN(Math.abs(a * a - b * b)) : akarN(N + 1), why: 'Untuk sisi miring, kuadratnya dijumlah.' }]),
    ['Kuadrat sisi miring = jumlah kuadrat kedua sisi siku-siku.', 'Hitung ' + a + '² dan ' + b + '² dulu.', 'Lihat gambar: sisi miring di depan sudut siku-siku.', 'Akarkan ' + a * a + ' + ' + b * b + ', lalu sederhanakan kalau ada faktor kuadrat.', 'Contoh: sisi 10 dan 20: √(100 + 400) = √500 = 10√5.'], pit(a, b, a + ' cm', b + ' cm', '?'));
}

// G62: memakai Pythagoras dan kebalikannya
/** Jenis segitiga dari ketiga sisinya menurut kebalikan teorema Pythagoras. */
export function jenisSegitiga(a: number, b: number, c: number): 'siku' | 'lancip' | 'tumpul' { const [x, y, z] = [a, b, c].sort((p, q) => p - q), d = x * x + y * y - z * z; return d === 0 ? 'siku' : d > 0 ? 'lancip' : 'tumpul'; }
export const BALOK_DIAG: [number, number, number, number][] = [[1, 2, 2, 3], [2, 3, 6, 7], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11], [1, 4, 8, 9], [3, 4, 12, 13], [2, 5, 14, 15], [2, 10, 11, 15], [8, 9, 12, 17], [4, 8, 19, 21], [2, 4, 4, 6], [4, 6, 12, 14]];
function genG62(): Soal {
  const r = Math.random();
  if (r < 0.2) {
    const [d, t, L] = pick([[3, 4, 5], [5, 12, 13], [7, 24, 25], [6, 8, 10], [8, 15, 17], [9, 12, 15], [15, 20, 25]]), sat = L > 15 ? 'dm' : 'm', cari = pick(['t', 'L']), ans = cari === 't' ? t : L;
    const vis: Visual = { type: 'tangga6', d, t, ld: d + ' ' + sat, lt: cari === 't' ? '?' : t + ' ' + sat, ll: cari === 'L' ? '?' : L + ' ' + sat };
    return S6('g62', cari === 't' ? 'tanggaTinggi' : 'tanggaPanjang', cari === 't' ? 'Tangga sepanjang ' + L + ' ' + sat + ' bersandar di dinding. Kakinya ' + d + ' ' + sat + ' dari dinding. Berapa ' + sat + ' tinggi dinding yang dicapai ujung tangga?' : 'Kaki tangga ' + d + ' ' + sat + ' dari dinding dan ujungnya mencapai tinggi ' + t + ' ' + sat + '. Berapa ' + sat + ' panjang tangga itu?', vis, ans,
      susunN(ans, [{ v: cari === 't' ? L - d : d + t, why: 'Pakai kuadrat sisinya, bukan panjang sisinya langsung.' }, { v: cari === 't' ? L + d : t - d > 0 ? t - d : null, why: cari === 't' ? 'Tinggi yang dicapai pasti kurang dari panjang tangga.' : 'Tangga adalah sisi miring, jadi paling panjang.' }, { v: ans + 1, why: 'Kuadratkan untuk memeriksa.' }, { v: ans - 1, why: 'Kuadratkan untuk memeriksa.' }]),
      ['Dinding, lantai, dan tangga membentuk segitiga siku-siku.', 'Tangga adalah sisi miringnya.', 'Lihat gambar: sudut siku-siku ada di kaki dinding.', cari === 't' ? 'Hitung √(' + L * L + ' − ' + d * d + ').' : 'Hitung √(' + d * d + ' + ' + t * t + ').', 'Contoh: tangga 61 dm dengan kaki 11 dm dari dinding mencapai √(3.721 − 121) = 60 dm.'], vis);
  }
  if (r < 0.38) {
    const [p, l, d] = tripel().sort((x, y) => y - x), P = l, Q = d, D = p, cariD = Math.random() < 0.6, ans = cariD ? D : Q; // D terpanjang
    const b = pick([['Lapangan', 'm'], ['Layar televisi', 'inci'], ['Bingkai foto', 'cm'], ['Pintu gerbang', 'dm']]), vis: Visual = { type: 'pp6', p: P, l: Q, lp: P + ' ' + b[1], ll: cariD ? Q + ' ' + b[1] : '?', ld: cariD ? '?' : D + ' ' + b[1] };
    return S6('g62', cariD ? 'diagonalPP' : 'lebarPP', cariD ? b[0] + ' berbentuk persegi panjang berukuran ' + P + ' ' + b[1] + ' × ' + Q + ' ' + b[1] + '. Berapa ' + b[1] + ' panjang diagonalnya?' : b[0] + ' berbentuk persegi panjang dengan panjang ' + P + ' ' + b[1] + ' dan diagonal ' + D + ' ' + b[1] + '. Berapa ' + b[1] + ' lebarnya?', vis, ans,
      susunN(ans, [{ v: cariD ? P + Q : D - P, why: 'Pakai kuadrat sisinya, bukan panjang sisinya langsung.' }, { v: cariD ? 2 * (P + Q) : D + P, why: cariD ? 'Itu kelilingnya.' : 'Lebar pasti lebih pendek dari diagonal.' }, { v: ans + 1, why: 'Kuadratkan untuk memeriksa.' }, { v: ans + 2, why: 'Kuadratkan untuk memeriksa.' }]),
      ['Diagonal membagi persegi panjang menjadi dua segitiga siku-siku.', 'Diagonal adalah sisi miring segitiga itu.', 'Lihat gambar: segitiga di dalam persegi panjang.', cariD ? 'Hitung √(' + P * P + ' + ' + Q * Q + ').' : 'Hitung √(' + D * D + ' − ' + P * P + ').', 'Contoh: ukuran 60 cm × 11 cm: √(3.600 + 121) = 61 cm.'], vis);
  }
  if (r < 0.55) {
    const [x, y, z] = tripel(30), a1 = pick(['timur', 'barat']), a2 = pick(['utara', 'selatan']), b = pick(['Sebuah kapal berlayar', 'Seorang pesepeda menempuh']), vis: Visual = { type: 'rute6', dx: a1 === 'timur' ? x : -x, dy: a2 === 'utara' ? y : -y, lx: x + ' km', ly: y + ' km', ld: '?' };
    return S6('g62', 'jarakRute', b + ' ' + x + ' km ke ' + a1 + ', lalu ' + y + ' km ke ' + a2 + '. Berapa km jarak lurus dari titik awal ke titik akhir?', vis, z,
      susunN(z, [{ v: x + y, why: 'Itu jarak yang ditempuh. Jarak lurusnya lebih pendek.' }, { v: Math.abs(x - y), why: 'Arahnya tegak lurus, jadi pakai teorema Pythagoras.' }, { v: z + 1, why: 'Kuadratkan untuk memeriksa.' }, { v: x * x + y * y, why: 'Itu kuadratnya. Akarkan dulu.' }]),
      ['Gambar rutenya. Kedua arahnya tegak lurus.', 'Jarak lurus adalah sisi miring segitiga siku-siku.', 'Lihat gambar: garis putus-putus dari awal ke akhir.', 'Hitung √(' + x * x + ' + ' + y * y + ').', 'Contoh: 11 km ke barat lalu 60 km ke utara: jarak lurusnya 61 km.'], vis);
  }
  if (r < 0.82) {
    const mode = pick(['siku', 'siku', 'lancip', 'tumpul']); let [a, b, c] = tripel(41);
    if (mode !== 'siku') { c += pick(mode === 'lancip' ? [-1, -2] : [1, 2]); if (a + b <= c || jenisSegitiga(a, b, c) !== mode || c <= Math.max(a, b)) return genG62(); }
    const sisi = shuffle([a, b, c]), ans = jenisSegitiga(a, b, c), [x, y] = [Math.min(a, b), Math.max(a, b)], j = x * x + y * y;
    const w = 'Bandingkan ' + fmtN(j) + ' dengan ' + fmtN(c * c) + ', kuadrat sisi terpanjang.';
    return S6('g62', 'cekSiku', 'Sebuah segitiga mempunyai sisi ' + sisi[0] + ' cm, ' + sisi[1] + ' cm, dan ' + sisi[2] + ' cm. Segitiga apakah itu?', null, ans,
      pilihKata(ans, [{ v: 'siku', label: 'Siku-siku', why: w + ' Keduanya tidak sama.' }, { v: 'lancip', label: 'Lancip', why: w + (ans === 'siku' ? ' Keduanya sama.' : ' Sisi terpanjangnya terlalu panjang.') }, { v: 'tumpul', label: 'Tumpul', why: w + (ans === 'siku' ? ' Keduanya sama.' : ' Sisi terpanjangnya kurang panjang.') }]),
      ['Cari dulu sisi terpanjangnya: ' + c + ' cm.', 'Hitung jumlah kuadrat dua sisi yang lebih pendek.', 'Lihat kartu: tiga kemungkinan hasilnya.', 'Bandingkan ' + x + '² + ' + y + '² dengan ' + c + '², lalu cocokkan dengan kartu.', 'Contoh: 4, 5, 6: 16 + 25 = 41 lebih dari 36, jadi lancip. Kalau sama, siku-siku. Kalau kurang, tumpul.'],
      kartu('Jumlah kuadrat dua sisi pendek', ['sama dengan', 'siku-siku'], ['lebih dari', 'lancip'], ['kurang dari', 'tumpul']));
  }
  const B = pick(BALOK_DIAG), [p, l, t] = shuffle(B.slice(0, 3)), D = B[3];
  return S6('g62', 'diagonalRuang', 'Sebuah kotak berukuran ' + p + ' cm × ' + l + ' cm × ' + t + ' cm. Berapa cm panjang tongkat terpanjang yang bisa masuk, dari pojok bawah ke pojok atas di seberangnya?', { type: 'balok6', p, l, t, ld: '?' }, D,
    susunN(D, [{ v: p + l + t, why: 'Pakai kuadrat sisinya, bukan panjang sisinya langsung.' }, { v: p * p + l * l + t * t, why: 'Itu kuadratnya. Akarkan dulu.' }, { v: D + 1, why: 'Kuadratkan untuk memeriksa.' }, { v: Math.max(p, l, t), why: 'Diagonal ruang lebih panjang dari semua rusuknya.' }]),
    ['Pakai teorema Pythagoras dua kali.', 'Pertama, cari kuadrat diagonal alasnya: ' + p + '² + ' + l + '².', 'Lihat gambar: diagonal alas dan tinggi kotak membentuk segitiga siku-siku.', 'Kuadrat diagonal ruang = ' + p + '² + ' + l + '² + ' + t + '². Akarkan jumlahnya.', 'Contoh: 6 × 10 × 15: 36 + 100 + 225 = 361, akarnya 19.'], { type: 'balok6', p, l, t, ld: '?', lalas: 'diagonal alas' });
}

// G63: jarak dua titik pada bidang Kartesius
function genG63(): Soal {
  const r = Math.random();
  const dua = (A: Titik, B: Titik, bantu: boolean): Visual => ({ type: 'kartesius6', maks: 7, titik: [{ x: A[0], y: A[1], n: 'A' }, { x: B[0], y: B[1], n: 'B' }], ruas: [{ dari: A, ke: B }, ...(bantu ? [{ dari: A, ke: [B[0], A[1]], putus: true, label: String(Math.abs(B[0] - A[0])), warna: 1 }, { dari: [B[0], A[1]], ke: B, putus: true, label: String(Math.abs(B[1] - A[1])), warna: 1 }] : [])] });
  const pasang = (dx: number, dy: number): [Titik, Titik] | null => { const A = [ri(-6, 6), ri(-6, 6)], B = [A[0] + dx, A[1] + dy]; return B.every((v) => Math.abs(v) <= 6) ? [A, B] : null; };
  if (r < 0.45) {
    const [a, b, c] = pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13]]), P = pasang(a * pick([-1, 1]), b * pick([-1, 1]));
    if (!P) return genG63();
    const [A, B] = P, tampil = Math.random() < 0.5;
    return S6('g63', 'jarakBulat', 'Berapa satuan jarak titik A' + koordL(A[0], A[1]) + ' ke B' + koordL(B[0], B[1]) + '?', tampil ? dua(A, B, false) : null, c,
      susunN(c, [{ v: a + b, why: 'Itu jarak lewat garis petak. Jarak lurusnya lebih pendek.' }, { v: a * a + b * b, why: 'Itu kuadratnya. Akarkan dulu.' }, { v: Math.abs(a - b), why: 'Pakai kuadrat selisihnya, lalu jumlahkan.' }, { v: c + 1, why: 'Kuadratkan untuk memeriksa.' }]),
      ['Buat segitiga siku-siku dengan garis mendatar dan garis tegak.', 'Panjang mendatar = selisih x, panjang tegak = selisih y.', 'Lihat gambar: kedua sisi siku-sikunya sudah diberi panjang.', 'Hitung √(' + a + '² + ' + b + '²).', 'Contoh: (0, 0) ke (11, 60): √(121 + 3.600) = 61.'], dua(A, B, true));
  }
  if (r < 0.72) {
    const dx = nonNol(-7, 7), dy = nonNol(-7, 7), N = dx * dx + dy * dy, P = pasang(dx, dy);
    if (!P || kuadratSempurna(N) || Math.abs(dx) < 2 || Math.abs(dy) < 2) return genG63();
    const [A, B] = P, a = Math.abs(dx), b = Math.abs(dy), ans = akarN(N);
    return S6('g63', 'jarakAkar', 'Berapa satuan jarak titik A' + koordL(A[0], A[1]) + ' ke B' + koordL(B[0], B[1]) + '? Tulis dalam bentuk akar.', Math.random() < 0.5 ? dua(A, B, false) : null, ans,
      susunS(ans, [{ v: akarN(a + b), why: 'Kuadratkan dulu kedua selisihnya.' }, { v: String(a + b), why: 'Itu jarak lewat garis petak.' }, { v: String(N), why: 'Itu kuadratnya. Belum diakarkan.' }, { v: a !== b ? akarN(Math.abs(a * a - b * b)) : akarN(N + 1), why: 'Kuadrat selisihnya dijumlah, bukan dikurangi.' }]),
      ['Buat segitiga siku-siku dengan garis mendatar dan garis tegak.', 'Hitung selisih x dan selisih y, tanpa tanda negatif.', 'Lihat gambar: kedua sisi siku-sikunya sudah diberi panjang.', 'Akarkan ' + a + '² + ' + b + '², lalu sederhanakan kalau ada faktor kuadrat.', 'Contoh: (1, 2) ke (11, 22): √(100 + 400) = √500 = 10√5.'], dua(A, B, true));
  }
  if (r < 0.87) {
    const x1 = ri(-6, 6), y1 = ri(-6, 6), x2 = x1 + 2 * nonNol(-4, 4), y2 = y1 + 2 * nonNol(-4, 4);
    if (Math.abs(x2) > 6 || Math.abs(y2) > 6) return genG63();
    const A = [x1, y1], B = [x2, y2], M = [(x1 + x2) / 2, (y1 + y2) / 2], ans = koordL(M[0], M[1]);
    return S6('g63', 'titikTengah', 'Titik A' + koordL(x1, y1) + ' dan B' + koordL(x2, y2) + '. Di mana titik tengah ruas garis AB?', dua(A, B, false), ans,
      susunS(ans, [{ v: koordL(x1 + x2, y1 + y2), why: 'Jumlahnya masih harus dibagi 2.' }, { v: koordL((x2 - x1) / 2, (y2 - y1) / 2), why: 'Itu setengah selisihnya. Titik tengah memakai setengah jumlahnya.' }, { v: koordL(M[1], M[0]), why: 'Urutan x dan y-nya tertukar.' }, { v: koordL(M[0] + 1, M[1]), why: 'Periksa: jaraknya ke A dan ke B harus sama.' }]),
      ['Titik tengah berjarak sama ke A dan ke B.', 'x titik tengah ada di tengah-tengah kedua nilai x. Begitu juga y.', 'Lihat gambar: cari titik di tengah ruas garis.', 'Hitung (' + Z(x1) + ' + ' + (x2 < 0 ? '(' + Z(x2) + ')' : x2) + ') : 2 dan (' + Z(y1) + ' + ' + (y2 < 0 ? '(' + Z(y2) + ')' : y2) + ') : 2.', 'Contoh: titik tengah (10, 12) dan (20, 30) adalah (15, 21).'], dua(A, B, false));
  }
  const [a, b, c] = pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10]]), x0 = ri(-6, 6 - a), y0 = ri(-6, 6 - b), T = [[x0, y0], [x0 + a, y0], [x0, y0 + b]], ans = a + b + c;
  return S6('g63', 'kelilingKoord', 'Berapa satuan keliling segitiga dengan titik sudut ' + T.map((t) => koordL(t[0], t[1])).join(', ') + '?', { type: 'kartesius6', maks: 7, bangun: [{ titik: T }] }, ans,
    susunN(ans, [{ v: a + b, why: 'Sisi miringnya belum dihitung.' }, { v: 2 * (a + b), why: 'Sisi miring lebih pendek dari jumlah kedua sisi yang lain.' }, { v: (a * b) / 2, why: 'Itu luasnya.' }, { v: ans + 1, why: 'Hitung lagi sisi miringnya.' }]),
    ['Keliling adalah jumlah ketiga sisinya.', 'Dua sisinya mendatar dan tegak, jadi panjangnya bisa dihitung dari selisih koordinat.', 'Lihat gambar: segitiganya siku-siku.', 'Sisi mendatar ' + a + ', sisi tegak ' + b + '. Cari sisi miringnya, lalu jumlahkan ketiganya.', 'Contoh: sisi siku-siku 11 dan 60, sisi miring 61, kelilingnya 132.'], { type: 'kartesius6', maks: 7, bangun: [{ titik: T }] });
}

// G64: refleksi dan translasi
type Garis6 = { n: string; f: (t: Titik) => Titik; g: { a: number; b: number; c: number } };
export function cerminGaris(jenis: 'x' | 'y' | 'xy' | '-xy', k = 0): Garis6 {
  if (jenis === 'x') return { n: 'x = ' + Z(k), f: ([x, y]) => [2 * k - x, y], g: { a: 1, b: 0, c: k } };
  if (jenis === 'y') return { n: 'y = ' + Z(k), f: ([x, y]) => [x, 2 * k - y], g: { a: 0, b: 1, c: k } };
  if (jenis === 'xy') return { n: 'y = x', f: ([x, y]) => [y, x], g: { a: 1, b: -1, c: 0 } };
  return { n: 'y = −x', f: ([x, y]) => [-y, -x], g: { a: 1, b: 1, c: 0 } };
}
const samaT = (a: Titik, b: Titik) => a[0] === b[0] && a[1] === b[1];
const dalam = (t: Titik, m = 7) => Math.abs(t[0]) <= m && Math.abs(t[1]) <= m;
function titikBeda(m = 6): Titik { let x = 0, y = 0; do { x = nonNol(-m, m); y = nonNol(-m, m); } while (Math.abs(x) === Math.abs(y)); return [x, y]; }
const L2 = (t: Titik) => koordL(t[0], t[1]);
function genG64(): Soal {
  const r = Math.random(), P = titikBeda();
  if (r < 0.62) {
    const j = r < 0.36 ? pick(['x', 'y'] as const) : pick(['xy', '-xy'] as const), k = nonNol(-3, 4), G = cerminGaris(j, k), Q = G.f(P);
    if (!dalam(Q) || samaT(P, Q)) return genG64();
    const ans = L2(Q), lurus = j === 'x' || j === 'y', vis: Visual = { type: 'kartesius6', maks: 7, garis: [{ ...G.g, label: G.n }], titik: [{ x: P[0], y: P[1], n: 'P' }] };
    const salah: CalonS[] = lurus
      ? [{ v: L2(j === 'x' ? [-P[0], P[1]] : [P[0], -P[1]]), why: 'Itu pencerminan terhadap sumbu ' + (j === 'x' ? 'y' : 'x') + ', bukan terhadap garis ' + G.n + '.' }, { v: L2(cerminGaris(j === 'x' ? 'y' : 'x', k).f(P)), why: 'Garis ' + G.n + ' itu ' + (j === 'x' ? 'tegak, jadi y-nya tetap.' : 'mendatar, jadi x-nya tetap.') }, { v: L2(j === 'x' ? [k, P[1]] : [P[0], k]), why: 'Itu titik di cerminnya. Bayangan ada di seberang cermin dengan jarak yang sama.' }, { v: L2([-P[0], -P[1]]), why: 'Itu putaran 180°, bukan pencerminan.' }]
      : [{ v: L2(cerminGaris(j === 'xy' ? '-xy' : 'xy').f(P)), why: 'Itu cermin terhadap garis ' + (j === 'xy' ? 'y = −x' : 'y = x') + '.' }, { v: L2([-P[0], P[1]]), why: 'Itu cermin terhadap sumbu y.' }, { v: L2([P[0], -P[1]]), why: 'Itu cermin terhadap sumbu x.' }, { v: L2([-P[0], -P[1]]), why: 'Itu putaran 180°.' }];
    return S6('g64', lurus ? 'cerminLurus' : 'cerminDiagonal', 'Titik P' + L2(P) + ' dicerminkan terhadap garis ' + G.n + '. Di mana bayangannya?', vis, ans, susunS(ans, salah.filter((c) => c!.v !== L2(P))),
      ['Bayangan berjarak sama dari cermin, di sisi seberangnya.', lurus ? 'Garis ' + G.n + (j === 'x' ? ' tegak, jadi nilai y tidak berubah.' : ' mendatar, jadi nilai x tidak berubah.') : j === 'xy' ? 'Terhadap garis y = x, nilai x dan y bertukar tempat.' : 'Terhadap garis y = −x, nilai x dan y bertukar tempat dan berubah tanda.', 'Lihat gambar: garis cermin dan titik P.', lurus ? 'Jarak P ke cermin ' + Math.abs((j === 'x' ? P[0] : P[1]) - k) + ' satuan. Lanjutkan sejauh itu di seberang cermin.' : 'Mulai dari ' + (j === 'xy' ? 'P' + L2(P) + ', lalu tukar x dan y.' : 'P' + L2(P) + ', tukar x dan y, lalu ubah tanda keduanya.'),
        lurus ? 'Contoh: (20, 13) dicerminkan terhadap x = 15 menjadi (10, 13), karena jaraknya 5 di kedua sisi.' : 'Contoh: (10, 13) terhadap y = x menjadi (13, 10), dan terhadap y = −x menjadi (−13, −10).'], vis);
  }
  if (r < 0.82) {
    const [a, b, c, d] = [nonNol(-6, 6), nonNol(-6, 6), nonNol(-6, 6), nonNol(-6, 6)];
    if (!(a + c) && !(b + d)) return genG64();
    const ans = vekL(a + c, b + d);
    return S6('g64', 'duaTranslasi', 'Sebuah bangun digeser dengan ' + vekL(a, b) + ', lalu digeser lagi dengan ' + vekL(c, d) + '. Satu translasi yang hasilnya sama adalah …', null, ans,
      susunP({ v: ans, why: null }, [{ v: vekL(a - c, b - d), why: 'Kedua geseran dijumlah, bukan dikurangi.' }, { v: vekL(b + d, a + c), why: 'Urutannya tertukar. Geseran mendatar ditulis lebih dulu.' }, { v: vekL(a * c, b * d), why: 'Kedua geseran dijumlah, bukan dikali.' }, { v: vekL(a + c + 1, b + d), why: 'Hitung lagi geseran mendatarnya.' }]),
      ['Translasi T(a, b): geser a satuan mendatar dan b satuan tegak.', 'Geseran mendatar digabung dengan geseran mendatar, tegak dengan tegak.', 'Lihat kartu: dua geseran berurutan.', 'Hitung ' + Z(a) + ' + ' + (c < 0 ? '(' + Z(c) + ')' : c) + ' dan ' + Z(b) + ' + ' + (d < 0 ? '(' + Z(d) + ')' : d) + '.', 'Contoh: T(10, 20) lalu T(5, −8) sama dengan T(15, 12).'],
      kartu('Gabungkan geserannya', [vekL(a, b), 'geseran pertama'], [vekL(c, d), 'geseran kedua']));
  }
  const semua = [cerminGaris('x', 0), cerminGaris('y', 0), cerminGaris('x', nonNol(-3, 3)), cerminGaris('y', nonNol(-3, 3)), cerminGaris('xy'), cerminGaris('-xy')], G = pick(semua), Q = G.f(P);
  if (!dalam(Q) || samaT(P, Q)) return genG64();
  const nm = (g: Garis6) => (g.n === 'x = 0' ? 'sumbu y' : g.n === 'y = 0' ? 'sumbu x' : 'garis ' + g.n), ans = nm(G);
  const lain = semua.filter((g) => nm(g) !== ans && !samaT(g.f(P), Q)).map((g) => ({ v: nm(g), why: 'Terhadap ' + nm(g) + ', bayangan A menjadi ' + L2(g.f(P)) + '.' }));
  const vis: Visual = { type: 'kartesius6', maks: 7, titik: [{ x: P[0], y: P[1], n: 'A' }, { x: Q[0], y: Q[1], n: 'A′', hasil: true }] };
  return S6('g64', 'cariCermin', 'Titik A' + L2(P) + ' dicerminkan dan bayangannya A′' + L2(Q) + '. Di mana cerminnya?', vis, ans, susunP({ v: ans, label: ans, why: null }, shuffle(lain).map((c) => ({ ...c, label: c.v }))),
    ['Cermin selalu tepat di tengah antara titik dan bayangannya.', 'Bandingkan x dengan x dan y dengan y. Mana yang tetap, mana yang berubah?', 'Lihat gambar: posisi A dan A′.', 'Cari titik tengah A dan A′. Cermin melewati titik itu dan tegak lurus dengan ruas AA′.', 'Contoh: (12, 15) menjadi (−12, 15): nilai x berlawanan dan y tetap, jadi titik tengahnya ada di garis tegak x = 0.'],
    { type: 'kartesius6', maks: 7, titik: [{ x: P[0], y: P[1], n: 'A' }, { x: Q[0], y: Q[1], n: 'A′', hasil: true }], ruas: [{ dari: P, ke: Q, putus: true }] });
}

// G65: rotasi dan dilatasi
const ROT: Record<string, { n: string; f: (t: Titik) => Titik; k: string }> = {
  '90': { n: '90° berlawanan arah jarum jam', f: (t) => putarO(t, 90), k: 'tukar x dan y, lalu ubah tanda bilangan yang di depan' },
  '-90': { n: '90° searah jarum jam', f: (t) => putarO(t, -90), k: 'tukar x dan y, lalu ubah tanda bilangan yang di belakang' },
  '180': { n: '180°', f: (t) => putarO(t, 180), k: 'ubah tanda x dan y' },
};
function genG65(): Soal {
  const r = Math.random(), P = titikBeda();
  if (r < 0.45) {
    const j = pick(['90', '-90', '180']), R = ROT[j], Q = R.f(P), ans = L2(Q), vis: Visual = { type: 'kartesius6', maks: 7, titik: [{ x: P[0], y: P[1], n: 'P' }, { x: 0, y: 0, n: 'O' }] };
    return S6('g65', 'rotasiO', 'Titik P' + L2(P) + ' diputar ' + R.n + ' dengan pusat O(0, 0). Di mana bayangannya?', vis, ans,
      susunS(ans, Object.entries(ROT).filter(([k]) => k !== j).map(([, o]) => ({ v: L2(o.f(P)), why: 'Itu untuk putaran ' + o.n + '.' })).concat([{ v: L2([P[1], P[0]]), why: 'Itu pencerminan terhadap y = x, bukan putaran.' }])),
      ['Jarak ke pusat O tetap sama setelah diputar.', j === '180' ? 'Putaran 180° membawa titik ke seberang pusat.' : 'Putaran 90° menukar jarak mendatar dan jarak tegak.', 'Lihat gambar: garis dari O ke P diputar.', 'Untuk putaran ini: ' + R.k + '.', j === '180' ? 'Contoh: (10, −13) diputar 180° menjadi (−10, 13).' : j === '90' ? 'Contoh: (10, 13) diputar 90° berlawanan arah jarum jam menjadi (−13, 10).' : 'Contoh: (10, 13) diputar 90° searah jarum jam menjadi (13, −10).'],
      { type: 'kartesius6', maks: 7, titik: [{ x: P[0], y: P[1], n: 'P' }, { x: 0, y: 0, n: 'O' }], ruas: [{ dari: [0, 0], ke: P }] });
  }
  if (r < 0.7) {
    const k = pick([2, 3, -1, -2, 0.5]), K = k === 0.5 ? '1/2' : Z(k); let A: Titik = [0, 0]; do { A = [nonNol(-6, 6), nonNol(-6, 6)]; } while ((k === 0.5 && A.some((v) => v % 2)) || A[0] === A[1]);
    const Q = A.map((v) => v * k), ans = L2(Q);
    return S6('g65', 'dilatasiO', 'Titik A' + L2(A) + ' didilatasi dengan pusat O(0, 0) dan faktor skala ' + K + '. Di mana bayangannya?', null, ans,
      susunS(ans, [{ v: Number.isInteger(k) ? L2([A[0] + k, A[1] + k]) : L2(A.map((v) => v * 2)), why: Number.isInteger(k) ? 'Dilatasi mengalikan koordinat, bukan menambah.' : 'Faktor 1/2 memperkecil, bukan memperbesar.' }, { v: L2([Q[0], A[1]]), why: 'Kedua koordinat harus dikali ' + K + '.' }, { v: L2(Q.map((v) => -v)), why: 'Perhatikan tanda faktor skalanya.' }, { v: L2([A[0], Q[1]]), why: 'Kedua koordinat harus dikali ' + K + '.' }]),
      ['Dilatasi mengubah jarak dari pusat sesuai faktor skala.', 'Kalau pusatnya O(0, 0), kedua koordinat dikali faktor skala.', 'Lihat gambar: garis dari O melewati A.', 'Kalikan ' + Z(A[0]) + ' dan ' + Z(A[1]) + ' dengan ' + K + '.' + (k < 0 ? ' Faktor negatif membawa titik ke seberang pusat.' : ''), 'Contoh: (10, −5) dengan faktor skala 4 menjadi (40, −20).'],
      { type: 'kartesius6', maks: 7, titik: [{ x: A[0], y: A[1], n: 'A' }, { x: 0, y: 0, n: 'O' }], ruas: [{ dari: [0, 0], ke: A }] });
  }
  if (r < 0.85) {
    const k = pick([2, 3, 4, -1, -2, -3, 0.5, 1.5]), S = (v: number) => (Number.isInteger(v) ? Z(v) : pecI(v * 2, 2)); let A: Titik = [0, 0]; do { A = [nonNol(-6, 6), nonNol(-6, 6)]; } while (A.some((v) => !Number.isInteger(v * k)) || Math.abs(A[0]) === Math.abs(A[1]));
    const Q = A.map((v) => v * k), ans = S(k);
    return S6('g65', 'cariSkala', 'Dilatasi dengan pusat O(0, 0) membawa A' + L2(A) + ' ke A′' + L2(Q) + '. Berapa faktor skalanya?', null, ans,
      susunS(ans, [{ v: S(-k), why: 'Perhatikan tandanya: apakah bayangannya searah atau di seberang pusat?' }, { v: k === 0.5 ? '2' : k === 1.5 ? pecI(2, 3) : pecI(1, k), why: 'Terbalik. Faktor skala = bayangan : asal.' }, { v: Z(Q[0] - A[0]), why: 'Faktor skala dicari dengan membagi, bukan mengurangi.' }, { v: S(k + 1), why: 'Kalikan lagi untuk memeriksa.' }].filter((c) => c.v !== '0')),
      ['Faktor skala = koordinat bayangan : koordinat asal.', 'Pakai nilai x saja dulu, lalu periksa dengan nilai y.', 'Lihat kartu: bandingkan bayangan dengan asalnya.', 'Hitung ' + Z(Q[0]) + ' : ' + (A[0] < 0 ? '(' + Z(A[0]) + ')' : A[0]) + ', lalu periksa dengan ' + Z(Q[1]) + ' : ' + (A[1] < 0 ? '(' + Z(A[1]) + ')' : A[1]) + '.', 'Contoh: (2, −1) menjadi (10, −5), faktor skalanya 5.'],
      kartu('Bayangan dan asal', [Z(Q[0]) + ' dan ' + Z(A[0]), 'nilai x'], [Z(Q[1]) + ' dan ' + Z(A[1]), 'nilai y']));
  }
  const C: Titik = [nonNol(-2, 2), nonNol(-2, 2)], j = pick(['90', '-90', '180']), R = ROT[j], d: Titik = [P[0] - C[0], P[1] - C[1]], e = R.f(d), Q = [e[0] + C[0], e[1] + C[1]], ans = L2(Q);
  if (!d[0] || !d[1] || !dalam(Q) || Math.abs(d[0]) === Math.abs(d[1])) return genG65();
  const vis = (b: boolean): Visual => ({ type: 'kartesius6', maks: 7, titik: [{ x: P[0], y: P[1], n: 'P' }, { x: C[0], y: C[1], n: 'C' }], ...(b ? { ruas: [{ dari: C, ke: P }] } : {}) });
  return S6('g65', 'rotasiPusat', 'Titik P' + L2(P) + ' diputar ' + R.n + ' dengan pusat C' + L2(C) + '. Di mana bayangannya?', vis(false), ans,
    susunS(ans, [{ v: L2(R.f(P)), why: 'Itu kalau pusatnya O(0, 0). Pusatnya di sini C' + L2(C) + '.' }, { v: L2(e), why: 'Itu posisi terhadap C. Kembalikan ke koordinat biasa.' }, ...Object.entries(ROT).filter(([k]) => k !== j).map(([, o]) => { const f = o.f(d); return { v: L2([f[0] + C[0], f[1] + C[1]]), why: 'Itu untuk putaran ' + o.n + '.' }; })]),
    ['Hitung posisi P terhadap pusat C dulu.', 'Dari C ke P: ' + Z(d[0]) + ' mendatar dan ' + Z(d[1]) + ' tegak.', 'Lihat gambar: garis dari C ke P diputar.', 'Putar geseran itu: ' + R.k + '. Setelah itu tambahkan koordinat C.', 'Contoh: P(15, 12) diputar 180° dengan pusat C(10, 10): geserannya (5, 2) menjadi (−5, −2), jadi bayangannya (5, 8).'], vis(true));
}

// G66: jaring-jaring bangun ruang
export const JARING6: Record<Bangun6, { nama: string; isi: string }> = {
  limas: { nama: 'Limas segi empat', isi: 'satu persegi dan empat segitiga' }, limas3: { nama: 'Limas segitiga', isi: 'empat segitiga' }, prisma3: { nama: 'Prisma segitiga', isi: 'dua segitiga dan tiga persegi panjang' },
  tabung: { nama: 'Tabung', isi: 'dua lingkaran dan satu persegi panjang' }, kerucut: { nama: 'Kerucut', isi: 'satu lingkaran dan satu juring' }, kubus: { nama: 'Kubus', isi: 'enam persegi' },
};
const BANGUN6 = Object.keys(JARING6) as Bangun6[];
function genG66(): Soal {
  const r = Math.random();
  if (r < 0.35) {
    const b = pick(BANGUN6), salah = shuffle(BANGUN6.filter((x) => x !== b)).slice(0, 3);
    return S6('g66', 'namaJaring', 'Jaring-jaring ini membentuk bangun ruang apa?', { type: 'jaring6', jenis: b }, b,
      susunP({ v: b, label: JARING6[b].nama, why: null }, salah.map((x) => ({ v: x, label: JARING6[x].nama, why: JARING6[x].nama + ' terdiri atas ' + JARING6[x].isi + '.' }))),
      ['Hitung banyak dan bentuk setiap bidangnya.', 'Bidang alas menentukan nama bangunnya. Sisi tegaknya segitiga, persegi panjang, atau melengkung?', 'Lihat lagi jaring-jaringnya dan bayangkan dilipat.', 'Apakah sisi tegaknya bertemu di satu puncak, atau ada alas dan tutup yang sama? Setelah itu lihat bentuk alasnya.', 'Contoh: satu segi lima dengan lima segitiga dilipat menjadi limas segi lima.'], { type: 'jaring6', jenis: b });
  }
  if (r < 0.62) {
    const b = pick(BANGUN6), ans = JARING6[b].isi;
    return S6('g66', 'isiJaring', 'Jaring-jaring ' + JARING6[b].nama.toLowerCase() + ' terdiri atas …', null, ans,
      susunP({ v: ans, label: ans, why: null }, shuffle(BANGUN6.filter((x) => x !== b)).slice(0, 3).map((x) => ({ v: JARING6[x].isi, label: JARING6[x].isi, why: 'Itu jaring-jaring ' + JARING6[x].nama.toLowerCase() + '.' }))),
      ['Bayangkan bangunnya dibuka dan dibentangkan.', 'Hitung alasnya dulu. Apakah bangun ini punya tutup?', 'Lihat kartu: tiga pertanyaan untuk memeriksa.', 'Tentukan bentuk alas, ada tidaknya tutup, lalu bentuk dan banyak sisi tegaknya.', 'Contoh: jaring-jaring limas segi enam terdiri atas satu segi enam dan enam segitiga.'],
      kartu('Periksa satu per satu', ['Alas', 'bentuknya apa?'], ['Tutup', 'ada atau tidak?'], ['Sisi tegak', 'bentuk dan banyaknya?']));
  }
  let rr = 0, s = 0; do { rr = ri(2, 12); s = ri(5, 30); } while (rr >= s || (360 * rr) % s || (360 * rr) / s > 300);
  if (r < 0.85) {
    const ans = (360 * rr) / s, vis: Visual = { type: 'jaring6', jenis: 'kerucut', r: rr + ' cm', s: s + ' cm', sudut: '?' };
    return S6('g66', 'sudutSelimut', 'Jari-jari alas kerucut ' + rr + ' cm dan garis pelukisnya ' + s + ' cm. Berapa derajat sudut juring pada jaring-jaringnya?', vis, ans,
      susunN(ans, [{ v: ifInt((180 * rr) / s), why: 'Satu putaran penuh 360°, bukan 180°.' }, { v: 360 - ans, why: 'Itu bagian yang terbuka.' }, { v: ifInt((360 * s) / rr), why: 'Terbalik. Bagiannya r dibanding s.' }, { v: ans + 30, why: 'Hitung lagi ' + rr + '/' + s + ' × 360.' }]),
      ['Panjang busur juring sama dengan keliling lingkaran alas.', 'Jari-jari juring adalah garis pelukis ' + s + ' cm.', 'Lihat jaring-jaringnya: busur juring menempel pada tepi alas.', 'Bagian juringnya ' + rr + '/' + s + ' dari lingkaran penuh. Kalikan dengan 360.', 'Contoh: r = 5 cm dan s = 45 cm: 5/45 × 360° = 40°.'], vis);
  }
  const o = cariPi((pi) => { const q = pick([5, 7, 10, 14, 15, 20, 21]), v = piBulat(2 * q, pi); return v ? { q, pi, v } : null; }), t = ri(5, 30), B = (x: number) => piBulat(x, o.pi);
  return S6('g66', 'lebarSelimut', 'Selimut tabung berjari-jari ' + o.q + ' cm dan tinggi ' + t + ' cm dibuka menjadi persegi panjang. Satu sisinya sama dengan tinggi tabung. Berapa cm sisi yang satunya lagi? Gunakan π = ' + o.pi + '.', { type: 'jaring6', jenis: 'tabung' }, o.v,
    susunN(o.v, [{ v: B(o.q), why: 'Itu setengah kelilingnya. Keliling = 2 × π × r.' }, { v: 2 * o.q, why: 'Itu diameternya. Selimut mengelilingi seluruh lingkaran.' }, { v: B(o.q * o.q), why: 'Itu luas alasnya.' }]),
    ['Sisi selimut itu melingkari alas tabung satu putaran penuh.', 'Panjangnya sama dengan keliling lingkaran alas.', 'Lihat jaring-jaringnya: sisi atas persegi panjang menempel pada lingkaran.', 'Hitung 2 × ' + o.pi + ' × ' + o.q + '.', 'Contoh: r = 35 cm, π = 22/7: 2 × 22/7 × 35 = 220 cm.'], { type: 'jaring6', jenis: 'tabung' });
}

// Bonus Cambridge: gabungan transformasi (9Gp.03, 9Gp.04, 9Gp.05)
type Trans = { n: string; f: (t: Titik) => Titik };
const daftarTrans = (): Trans[] => { const a = nonNol(-4, 4), b = nonNol(-4, 4); return [{ n: 'dicerminkan terhadap sumbu x', f: ([x, y]) => [x, -y] }, { n: 'dicerminkan terhadap sumbu y', f: ([x, y]) => [-x, y] }, { n: 'dicerminkan terhadap garis y = x', f: ([x, y]) => [y, x] }, { n: 'diputar 180° dengan pusat O', f: ([x, y]) => [-x, -y] }, { n: 'diputar 90° berlawanan arah jarum jam dengan pusat O', f: ([x, y]) => [-y, x] }, { n: 'digeser dengan ' + vekL(a, b), f: ([x, y]) => [x + a, y + b] }]; };
function genG6T(): Soal {
  const r = Math.random(), P = titikBeda(5);
  if (r < 0.45) {
    const [A, B] = shuffle(daftarTrans()).slice(0, 2), t1 = A.f(P), Q = B.f(t1), ans = L2(Q);
    if (samaT(P, Q) || samaT(t1, Q)) return genG6T();
    return S6('g6t', 'duaTrans', 'Titik P' + L2(P) + ' ' + A.n + ', lalu ' + B.n + '. Di mana bayangan akhirnya?', null, ans,
      susunS(ans, [{ v: L2(t1), why: 'Itu baru setelah langkah pertama.' }, { v: L2(A.f(B.f(P))), why: 'Urutannya terbalik. Kerjakan langkah pertama dulu.' }, { v: L2(B.f(P)), why: 'Langkah pertama belum dikerjakan.' }, { v: L2([-Q[0], Q[1]]), why: 'Periksa tanda nilai x.' }, { v: L2([Q[0], -Q[1]]), why: 'Periksa tanda nilai y.' }]),
      ['Kerjakan satu per satu, sesuai urutannya.', 'Langkah pertama: P ' + A.n + '.', 'Lihat kartu: dua langkah berurutan.', 'Setelah langkah pertama titiknya di ' + L2(t1) + '. Lanjutkan dengan langkah kedua.', 'Contoh: (10, 13) dicerminkan terhadap sumbu x menjadi (10, −13), lalu digeser T(5, 5) menjadi (15, −8).'],
      kartu('Dua langkah', ['1', A.n], ['2', B.n]));
  }
  if (r < 0.75) {
    const D = daftarTrans(), A = pick(D), S: Titik[] = [[1, 1], [4, 1], [1, 3]], g: Titik = [ri(0, 2), ri(0, 2)], T = S.map(([x, y]) => [x + g[0], y + g[1]] as Titik), H = T.map(A.f);
    if (!H.every((t) => dalam(t, 6))) return genG6T();
    const besar = (s: string) => s[0].toUpperCase() + s.slice(1), lain = shuffle(D.filter((d) => d !== A && !d.f(T[0]).every((v, i) => v === H[0][i]))).slice(0, 3);
    if (lain.length < 3) return genG6T();
    const vis: Visual = { type: 'kartesius6', maks: 6, bangun: [{ titik: T }, { titik: H, hasil: true }] };
    return S6('g6t', 'namaTrans', 'Segitiga biru dipindahkan menjadi segitiga jingga. Apa yang dilakukan pada segitiga biru?', vis, A.n,
      susunP({ v: A.n, label: besar(A.n), why: null }, lain.map((d) => ({ v: d.n, label: besar(d.n), why: 'Kalau ' + d.n + ', titik ' + L2(T[0]) + ' pindah ke ' + L2(d.f(T[0])) + '. Itu tidak cocok dengan gambar.' }))),
      ['Perhatikan arah hadap segitiganya: tetap, terbalik, atau berputar?', 'Kalau arahnya tetap, bangun hanya digeser. Kalau seperti bayangan cermin, itu pencerminan.', 'Pilih satu titik sudut, misalnya sudut siku-sikunya, dan bandingkan koordinatnya.', 'Sudut siku-siku segitiga biru ada di ' + L2(T[0]) + ', dan pada segitiga jingga ada di ' + L2(H[0]) + '. Coba setiap pilihan pada titik itu.', 'Contoh: (10, 13) menjadi (10, −13) berarti nilai y berubah tanda, jadi cerminnya sumbu x.'], vis);
  }
  const dil = Math.random() < 0.5, A = pick(['dicerminkan', 'diputar 90°', 'digeser']), k = pick([2, 3]), urut = dil ? shuffle([A, 'didilatasi dengan faktor skala ' + k]) : shuffle(['dicerminkan', 'diputar 90°', 'digeser']).slice(0, 2), ans = dil ? 'sebangun' : 'kongruen';
  const bb = pick(['Segitiga', 'Persegi panjang', 'Trapesium']);
  return S6('g6t', 'kongruenTrans', bb + ' ' + urut[0] + ', lalu ' + urut[1] + '. Bagaimana bayangan akhirnya dibanding bangun asal?', null, ans,
    pilihKata(ans, [{ v: 'kongruen', label: 'Sama bentuk dan sama ukuran (kongruen)', why: 'Dilatasi dengan faktor skala ' + k + ' mengubah ukurannya.' }, { v: 'sebangun', label: 'Sama bentuk, tetapi berbeda ukuran', why: 'Pencerminan, putaran, dan geseran tidak mengubah ukuran.' }]),
    ['Periksa setiap langkah: apakah ukurannya berubah?', 'Pencerminan, putaran, dan geseran hanya memindahkan bangun.', 'Lihat kartu: transformasi mana yang mengubah ukuran?', 'Kalau ada dilatasi dengan faktor selain 1 atau −1, panjang sisinya berubah.', 'Contoh: diputar lalu digeser, panjang semua sisinya tetap.'],
    kartu('Apa yang berubah?', ['cermin, putar, geser', 'letaknya saja'], ['dilatasi', 'letak dan ukurannya']));
}

// Bonus Cambridge: sudut luar segi banyak (9Gg.07, 9Gg.08)
const SEGI_BAGI = [3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36];
const segiL = (n: number) => NAMA_SEGI[n] ?? 'segi-' + n;
function genG6L(): Soal {
  const r = Math.random(), n = pick(SEGI_BAGI), L = 360 / n;
  const titikN = (m: number): Titik[] => Array.from({ length: m }, (_, i) => [10 * Math.cos((2 * Math.PI * i) / m - Math.PI / 2), 10 * Math.sin((2 * Math.PI * i) / m - Math.PI / 2)]);
  const vis: Visual = { type: 'segiGaris', titik: titikN(Math.min(n, 8)), mode: 'luar' };
  if (r < 0.28) return S6('g6l', 'luarBeraturan', 'Berapa derajat besar setiap sudut luar ' + segiL(n) + ' beraturan?', null, L,
    susunN(L, [{ v: 180 - L, why: 'Itu sudut dalamnya.' }, { v: ifInt(180 / n), why: 'Jumlah semua sudut luar 360°, bukan 180°.' }, { v: (n - 2) * 180, why: 'Itu jumlah semua sudut dalamnya.' }]),
    ['Jumlah semua sudut luar segi banyak apa pun selalu 360°.', 'Pada segi banyak beraturan, semua sudut luarnya sama besar.', 'Lihat gambar: berjalan mengelilingi bangun berarti berputar satu putaran penuh.', 'Bagi 360 dengan ' + n + '.', 'Contoh: segi-40 beraturan: 360° : 40 = 9°.'], vis);
  if (r < 0.52) return S6('g6l', 'nDariLuar', 'Setiap sudut luar sebuah segi banyak beraturan besarnya ' + L + '°. Berapa banyak sisinya?', null, n,
    susunN(n, [{ v: ifInt(180 / L), why: 'Jumlah semua sudut luar 360°, bukan 180°.' }, { v: n + 2, why: 'Kalikan lagi: hasilnya harus 360°.' }, { v: n - 1, why: 'Kalikan lagi: hasilnya harus 360°.' }]),
    ['Jumlah semua sudut luar selalu 360°.', 'Banyak sudut luar sama dengan banyak sisi.', 'Lihat gambar: satu sudut luar di setiap titik sudut.', 'Bagi 360 dengan ' + L + '.', 'Contoh: sudut luar 9°: 360 : 9 = 40 sisi.'], vis);
  if (r < 0.74) return S6('g6l', 'nDariDalam', 'Setiap sudut dalam sebuah segi banyak beraturan besarnya ' + (180 - L) + '°. Berapa banyak sisinya?', null, n,
    susunN(n, [{ v: ifInt(360 / (180 - L)), why: 'Yang dibagi 360 adalah sudut luar, bukan sudut dalam.' }, { v: n + 1, why: 'Periksa dengan menghitung sudut luarnya.' }, { v: n - 1, why: 'Periksa dengan menghitung sudut luarnya.' }, { v: n + 3, why: 'Periksa dengan menghitung sudut luarnya.' }]),
    ['Sudut dalam dan sudut luar di satu titik berjumlah 180°.', 'Cari sudut luarnya dulu: 180° − ' + (180 - L) + '°.', 'Lihat gambar: sudut luar di samping sudut dalam.', 'Bagi 360 dengan sudut luar yang kamu dapat.', 'Contoh: sudut dalam 171°, sudut luar 9°, jadi 40 sisi.'], vis);
  const m = ri(4, 6); let xs: number[] = []; do { xs = Array.from({ length: m - 1 }, () => ri(8, 22) * 5); } while (360 - xs.reduce((a, b) => a + b, 0) < 30 || 360 - xs.reduce((a, b) => a + b, 0) > 120);
  const jm = xs.reduce((a, b) => a + b, 0), ans = 360 - jm;
  return S6('g6l', 'luarHilang', 'Sudut-sudut luar sebuah ' + segiL(m) + ' besarnya ' + xs.map((x) => x + '°').join(', ') + ', dan satu lagi belum diketahui. Berapa derajat sudut luar itu?', null, ans,
    susunN(ans, [{ v: jm, why: 'Itu jumlah sudut yang sudah diketahui.' }, { v: Math.abs((m - 2) * 180 - jm), why: 'Jumlah sudut luar selalu 360°. Rumus itu untuk sudut dalam.' }, { v: ans + 10, why: 'Hitung lagi jumlahnya.' }, { v: 180 - ans, why: 'Itu sudut dalam di titik yang sama.' }]),
    ['Jumlah semua sudut luar segi banyak apa pun selalu 360°.', 'Jumlahkan dulu sudut yang sudah diketahui.', 'Lihat gambar: satu sudut luar di setiap titik sudut.', 'Kurangkan ' + jm + ' dari 360.', 'Contoh: sudut luar segitiga 100° dan 130°, yang ketiga 360° − 230° = 130°.'], { type: 'segiGaris', titik: titikN(m), mode: 'luar' });
}

// =====================================================================
// Zona Analisis Data dan Peluang
// =====================================================================
const jumlah = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const median = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b), m = s.length; return m % 2 ? s[(m - 1) / 2] : (s[m / 2 - 1] + s[m / 2]) / 2; };
export function modusTunggal(xs: number[]): number | null { const h = new Map<number, number>(); xs.forEach((x) => h.set(x, (h.get(x) ?? 0) + 1)); const mx = Math.max(...h.values()), m = [...h].filter(([, c]) => c === mx); return mx > 1 && m.length === 1 ? m[0][0] : null; }
// D61: rata-rata yang berubah
function genD61(): Soal {
  const r = Math.random();
  if (r < 0.32) {
    const n = pick([3, 4, 5, 7, 9]), M = ri(60, 85), B = M + nonNol(-4, 4); let x = B * (n + 1) - M * n;
    if (x > 100 || x < 30 || x === M) return genD61();
    const ans = B, siapa = pick(['Rani', 'Bayu', 'Sari']);
    return S6('d61', 'rataBaru', 'Rata-rata ' + n + ' nilai ulangan ' + siapa + ' ' + M + '. Nilai ulangan berikutnya ' + x + '. Berapa rata-rata semua nilainya sekarang?', null, ans,
      susunN(ans, [{ v: ifInt((M + x) / 2), why: 'Nilai baru hanya satu dari ' + (n + 1) + ' nilai, jadi tidak dirata-rata berdua dengan ' + M + '.' }, { v: ifInt((M * n + x) / n), why: 'Sekarang ada ' + (n + 1) + ' nilai, bukan ' + n + '.' }, { v: x, why: 'Itu nilai barunya, bukan rata-ratanya.' }, { v: M, why: 'Rata-ratanya berubah karena ada nilai baru.' }]),
      ['Rata-rata = jumlah semua nilai : banyak nilai.', 'Jumlah ' + n + ' nilai pertama = ' + n + ' × ' + M + '.', 'Lihat kartu: jumlah lama ditambah nilai baru.', 'Hitung (' + n * M + ' + ' + x + ') : ' + (n + 1) + '.', 'Contoh: rata-rata 2 nilai 90, lalu ditambah nilai 60: (180 + 60) : 3 = 80.'],
      kartu('Hitung jumlahnya', [n + ' × ' + M, 'jumlah lama'], ['+ ' + x, 'nilai baru'], [': ' + (n + 1), 'banyak nilai']));
  }
  if (r < 0.6) {
    const n = pick([3, 4, 5, 6]), M = ri(65, 85), T = M + ri(1, 4), x = T * (n + 1) - M * n; if (x > 100) return genD61();
    return S6('d61', 'nilaiPerlu', 'Rata-rata ' + n + ' nilai ulanganmu ' + M + '. Berapa nilai ulangan berikutnya supaya rata-rata seluruhnya menjadi ' + T + '?', null, x,
      susunN(x, [{ v: 2 * T - M, why: 'Itu hanya untuk dua nilai. Nilai lamamu ada ' + n + '.' }, { v: T, why: 'Kalau nilainya ' + T + ', rata-ratanya naik, tetapi belum sampai ' + T + '.' }, { v: x + 1, why: 'Hitung lagi jumlah yang diperlukan.' }, { v: x - 2, why: 'Hitung lagi jumlah yang diperlukan.' }]),
      ['Hitung jumlah nilai yang diperlukan, lalu bandingkan dengan jumlah yang sudah ada.', 'Jumlah yang diperlukan = ' + (n + 1) + ' × ' + T + '. Jumlah yang sudah ada = ' + n + ' × ' + M + '.', 'Lihat kartu: dua jumlah yang dibandingkan.', 'Hitung ' + (n + 1) * T + ' − ' + n * M + '.', 'Contoh: rata-rata 2 nilai 50, ingin 60 dengan nilai ketiga: 180 − 100 = 80.'],
      kartu('Dua jumlah', [(n + 1) + ' × ' + T, 'jumlah yang diperlukan'], [n + ' × ' + M, 'jumlah yang sudah ada']));
  }
  if (r < 0.8) {
    const n = pick([4, 5, 6]), B = ri(20, 60), M = B + nonNol(-6, 6), x = M * n - B * (n - 1); if (x < 5 || x > 120 || x === M || x === B) return genD61();
    const K = pick([['tinggi tanaman', 'cm'], ['berat karung', 'kg'], ['umur anggota klub', 'tahun']]);
    return S6('d61', 'keluarkanData', 'Rata-rata ' + n + ' data ' + K[0] + ' ' + M + ' ' + K[1] + '. Data ' + x + ' ' + K[1] + ' dikeluarkan. Berapa ' + K[1] + ' rata-rata data yang tersisa?', null, B,
      susunN(B, [{ v: ifInt((M * n - x) / n), why: 'Data yang tersisa ' + (n - 1) + ', bukan ' + n + '.' }, { v: Math.abs(M - x), why: 'Kurangkan dari jumlahnya, bukan dari rata-ratanya.' }, { v: M, why: 'Rata-ratanya berubah karena ada data yang keluar.' }, { v: B + 2, why: 'Hitung lagi jumlah data yang tersisa.' }]),
      ['Hitung jumlah semua data dulu.', 'Jumlah semua data = ' + n + ' × ' + M + '.', 'Lihat kartu: jumlah lama dikurangi data yang keluar.', 'Hitung (' + n * M + ' − ' + x + ') : ' + (n - 1) + '.', 'Contoh: rata-rata 3 data 80, data 100 dikeluarkan: (240 − 100) : 2 = 70.'],
      kartu('Hitung jumlahnya', [n + ' × ' + M, 'jumlah semua'], ['− ' + x, 'data yang keluar'], [': ' + (n - 1), 'banyak data tersisa']));
  }
  const k = ri(2, 10), kali = Math.random() < 0.4, ukur = pick(['rata-rata', 'median', 'jangkauan']), v = ukur === 'jangkauan' ? ri(10, 40) : ri(55, 80), ans = kali ? v * 2 : ukur === 'jangkauan' ? v : v + k;
  return S6('d61', 'geserSemua', (ukur === 'rata-rata' ? 'Rata-rata' : ukur === 'median' ? 'Median' : 'Jangkauan') + ' sekelompok data ' + v + '. Setiap data ' + (kali ? 'dikali 2' : 'ditambah ' + k) + '. Berapa ' + ukur + ' data yang baru?', null, ans,
    susunN(ans, [{ v: kali ? v : ukur === 'jangkauan' ? v + k : v, why: kali ? 'Semua data berubah, jadi ukurannya ikut berubah.' : ukur === 'jangkauan' ? 'Data terbesar dan terkecil sama-sama bertambah, jadi selisihnya tetap.' : 'Semua data naik ' + k + ', jadi ' + ukur + ' ikut naik.' }, { v: kali ? v + 2 : ukur === 'jangkauan' ? v + 2 * k : v * k <= 999 ? v * k : null, why: kali ? 'Setiap data dikali, bukan ditambah.' : 'Setiap data ditambah ' + k + ' satu kali saja.' }, { v: kali ? v * 4 : v - k > 0 ? v - k : null, why: 'Coba dengan data sederhana, misalnya 1, 2, 3.' }]),
    ['Coba dengan data kecil dulu, misalnya 1, 2, 3.', ukur === 'jangkauan' ? 'Jangkauan adalah selisih data terbesar dan terkecil.' : 'Bayangkan semua titik data bergeser bersama.', 'Lihat gambar: semua data bergerak bersama.', kali ? 'Kalau setiap data dikali 2, apa yang terjadi pada ' + ukur + '?' : ukur === 'jangkauan' ? 'Data terbesar dan terkecil bergeser sama jauh. Apakah selisihnya berubah?' : 'Tengah data ikut bergeser sejauh ' + k + '.', 'Contoh: data 1, 2, 3 (rata-rata 2, jangkauan 2) ditambah 10 menjadi 11, 12, 13 (rata-rata 12, jangkauan 2).'],
    { type: 'titikData', judul: 'Contoh data', data: [1, 2, 2, 3, 5] });
}

// D62: pencilan dan ukuran pemusatan
function dataPencilan(): { xs: number[]; baru: number } {
  for (;;) {
    const c = ri(4, 7), n = pick([6, 8]), xs = Array.from({ length: n }, () => c + ri(-2, 2)).sort((a, b) => a - b), baru = c + ri(9, 13);
    const mo = modusTunggal(xs), sm = [...xs, baru];
    if (mo === null || modusTunggal(sm) !== mo) continue;
    if (Math.abs(jumlah(sm) / sm.length - jumlah(xs) / n) - Math.abs(median(sm) - median(xs)) < 0.5) continue;
    return { xs, baru };
  }
}
function genD62(): Soal {
  const r = Math.random(), { xs, baru } = dataPencilan(), sm = [...xs, baru], n = sm.length;
  const K = pick([['Lama belajar 1 hari (jam)', 'jam belajar'], ['Banyak buku yang dibaca', 'buku'], ['Uang jajan (ribu rupiah)', 'ribu rupiah']]), vis: Visual = { type: 'titikData', judul: K[0], data: xs, baru };
  const R0 = jumlah(xs) / xs.length, R1 = jumlah(sm) / n, m0 = median(xs), m1 = median(sm);
  const opsi = [{ v: 'rata', label: 'Rata-rata' }, { v: 'median', label: 'Median' }, { v: 'modus', label: 'Modus' }];
  if (r < 0.4) {
    return S6('d62', 'palingBerubah', 'Data: ' + xs.join(', ') + '. Lalu ditambah satu data yang jauh lebih besar, yaitu ' + baru + '. Ukuran manakah yang paling banyak berubah?', vis, 'rata',
      opsi.map((o) => ({ ...o, why: o.v === 'rata' ? null : o.v === 'median' ? 'Median hanya berubah dari ' + des(m0 * 10, 1) + ' menjadi ' + des(m1 * 10, 1) + '.' : 'Nilai yang paling sering muncul tetap ' + modusTunggal(xs) + '.' })),
      ['Data yang jauh dari data lain disebut pencilan.', 'Ukuran mana yang memakai nilai semua data dalam hitungannya?', 'Lihat gambar: satu titik jauh di kanan.', 'Rata-rata menjumlahkan semua data. Median hanya melihat urutan tengah. Modus hanya melihat yang paling sering. Bandingkan pengaruhnya.', 'Contoh: 2, 3, 3, 4 ditambah 48: rata-rata dari 3 menjadi 12, median dan modus tetap 3.'], vis);
  }
  if (r < 0.7) {
    return S6('d62', 'medianBaru', 'Data: ' + xs.join(', ') + '. Lalu ditambah satu data lagi, yaitu ' + baru + '. Berapa median data yang baru?', vis, m1,
      susunN(m1, [{ v: Math.round(R1) !== m1 ? Math.round(R1) : Math.round(R1) + 1, why: 'Itu kira-kira rata-ratanya. Median adalah data yang di tengah.' }, { v: baru, why: 'Itu data barunya.' }, { v: sm[(n - 1) / 2 + 1] !== m1 ? sm[(n - 1) / 2 + 1] : m1 + 2, why: 'Hitung lagi posisi tengahnya.' }, { v: m1 - 1, why: 'Hitung lagi posisi tengahnya.' }]),
      ['Median adalah data yang di tengah setelah diurutkan.', 'Sekarang ada ' + n + ' data.', 'Lihat gambar: data sudah urut dari kiri ke kanan.', 'Cari data ke-' + (n + 1) / 2 + ' dari kiri.', 'Contoh: 21, 22, 24, 24 ditambah 90 menjadi 21, 22, 24, 24, 90, mediannya 24.'], vis);
  }
  if (r < 0.85) {
    const tetap = m0 === m1 ? null : 'modus'; if (!tetap || Math.abs(R0 - R1) < 0.5) return genD62();
    return S6('d62', 'tidakBerubah', 'Data: ' + xs.join(', ') + '. Lalu ditambah satu data yang jauh lebih besar, yaitu ' + baru + '. Ukuran manakah yang tidak berubah?', vis, 'modus',
      opsi.map((o) => ({ ...o, why: o.v === 'modus' ? null : o.v === 'median' ? 'Median berubah dari ' + des(m0 * 10, 1) + ' menjadi ' + des(m1 * 10, 1) + '.' : 'Rata-rata ikut naik karena jumlah datanya bertambah besar.' })),
      ['Hitung setiap ukuran sebelum dan sesudah data baru masuk.', 'Rata-rata memakai jumlah semua data. Median memakai posisi tengah. Modus memakai data yang paling sering muncul.', 'Lihat gambar: satu titik jauh di kanan.', 'Banyak data bertambah satu, jadi posisi tengahnya bergeser. Bagaimana dengan kedua ukuran lainnya?', 'Contoh: 1, 1, 3, 5 ditambah 40: rata-rata dan median berubah, modus tetap 1.'], vis);
  }
  const g = ri(3, 4), k = ri(4, 6), bos = pick([20, 25, 30]);
  return S6('d62', 'ukuranWakil', 'Di sebuah toko, ' + k + ' pegawai bergaji Rp' + g + ' juta sebulan dan pemiliknya berpenghasilan Rp' + bos + ' juta. Ukuran manakah yang lebih menggambarkan penghasilan orang pada umumnya di toko itu?', null, 'median',
    pilihKata('median', [{ v: 'rata', label: 'Rata-rata', why: 'Rata-ratanya tertarik ke atas oleh satu penghasilan yang sangat besar.' }, { v: 'median', label: 'Median', why: '' }]),
    ['Bandingkan rata-rata dan median dengan penghasilan kebanyakan orang di toko itu.', 'Satu nilai yang sangat besar membuat jumlahnya ikut besar.', 'Lihat kartu: penghasilan semua orang.', 'Hitung kedua ukuran. Mana yang sama dengan penghasilan kebanyakan orang?', 'Contoh: 2, 2, 2, 2, 42: rata-rata 10 dan median 2. Kebanyakan orang mendapat 2.'],
    kartu('Penghasilan (juta rupiah)', [Array(k).fill(g).join(', '), 'pegawai'], [String(bos), 'pemilik']));
}

// D63: rata-rata dan median dari tabel frekuensi
function genD63(): Soal {
  const r = Math.random();
  if (r < 0.75) {
    const v0 = ri(1, 6), k = pick([4, 5]), xs = Array.from({ length: k }, (_, i) => v0 + i), f = xs.map(() => ri(1, 8)), N = jumlah(f), T = jumlah(xs.map((x, i) => x * f[i]));
    const K = pick(['Banyak saudara', 'Banyak buku dibaca', 'Nilai kuis', 'Banyak gol']), vis: Visual = { type: 'tabel5', baris: [[K, ...xs.map(String)], ['Frekuensi', ...f.map(String)]] };
    if (r < 0.4) {
      if (T % N || N < 8) return genD63();
      const ans = T / N;
      return S6('d63', 'rataTabel', 'Tabel ini menunjukkan data satu kelas. Berapa rata-ratanya?', vis, ans,
        susunN(ans, [{ v: ifInt(jumlah(xs) / k) ?? Math.floor(jumlah(xs) / k), why: 'Setiap nilai muncul beberapa kali, jadi harus dikali frekuensinya.' }, { v: ifInt(T / k), why: 'Dibagi banyak data, yaitu jumlah frekuensinya, bukan banyak kolom.' }, { v: ifInt(N / k), why: 'Itu rata-rata frekuensinya, bukan datanya.' }, { v: T, why: 'Itu jumlah semua datanya. Bagi dengan banyak data.' }]),
        ['Kalikan setiap nilai dengan frekuensinya, lalu jumlahkan.', 'Banyak data adalah jumlah semua frekuensi: ' + f.join(' + ') + '.', 'Lihat tabel: baris bawah menunjukkan berapa kali setiap nilai muncul.', 'Jumlah datanya ' + xs.map((x, i) => x + ' × ' + f[i]).join(' + ') + '. Bagi dengan ' + N + '.', 'Contoh: nilai 10 muncul 3 kali dan nilai 20 muncul 2 kali: (30 + 40) : 5 = 14.'], vis);
    }
    if (N % 2 === 0) return genD63();
    const semua = xs.flatMap((x, i) => Array(f[i]).fill(x) as number[]), ans = median(semua); if (ans === N) return genD63();
    const mo = xs[f.indexOf(Math.max(...f))];
    return S6('d63', 'medianTabel', 'Tabel ini menunjukkan data satu kelas. Berapa mediannya?', vis, ans,
      susunN(ans, [{ v: k % 2 ? xs[(k - 1) / 2] : xs[k / 2], why: 'Itu nilai di kolom tengah. Frekuensinya harus diperhitungkan.' }, { v: mo, why: 'Itu modusnya, yaitu nilai yang paling sering muncul.' }, { v: median(f), why: 'Itu median frekuensinya. Yang dicari median datanya.' }, { v: ans + 1, why: 'Hitung lagi posisi tengahnya.' }]),
      ['Median adalah data yang di tengah setelah semua data diurutkan.', 'Banyak datanya ' + f.join(' + ') + ' = ' + N + '. Data tengahnya data ke-' + (N + 1) / 2 + '.', 'Lihat tabel: jumlahkan frekuensi dari kiri.', 'Jumlahkan frekuensi dari kiri sampai mencapai ' + (N + 1) / 2 + '. Nilai di kolom itulah mediannya.', 'Contoh: nilai 10 (4 kali), 20 (2 kali), 30 (1 kali): ada 7 data, data ke-4 adalah 10.'], vis);
  }
  const lebar = 10, a0 = pick([40, 50, 10, 0]), kls = [0, 1, 2, 3].map((i) => a0 + i * lebar), f = kls.map(() => ri(2, 9)), N = jumlah(f), tg = kls.map((a) => a + 5), T = jumlah(tg.map((t, i) => t * f[i]));
  const L = (a: number) => a + '≤x<' + (a + lebar), vis: Visual = { type: 'tabel5', baris: [['Nilai x', ...kls.map(L)], ['Frekuensi', ...f.map(String)]] };
  if (Math.random() < 0.5) {
    if (T % N) return genD63();
    const ans = T / N;
    return S6('d63', 'rataKelompok', 'Perkirakan rata-rata data berkelompok ini dengan memakai titik tengah setiap kelas.', vis, ans,
      susunN(ans, [{ v: ifInt(jumlah(kls.map((x, i) => x * f[i])) / N), why: 'Itu memakai batas bawah kelas. Pakai titik tengahnya.' }, { v: jumlah(tg) / 4, why: 'Setiap titik tengah harus dikali frekuensinya.' }, { v: ans + 5, why: 'Itu memakai batas atas kelas. Pakai titik tengahnya.' }]),
      ['Titik tengah kelas ' + L(kls[0]) + ' adalah ' + tg[0] + '.', 'Kalikan setiap titik tengah dengan frekuensinya.', 'Lihat tabel: titik tengahnya ' + tg.join(', ') + '.', 'Jumlahkan ' + tg.map((x, i) => x + ' × ' + f[i]).join(' + ') + ', lalu bagi ' + N + '.', 'Contoh: kelas 100–120 (3 data) dan 120–140 (1 data): (110 × 3 + 130) : 4 = 115.'], { type: 'tabel5', baris: [['Titik tengah', ...tg.map(String)], ['Frekuensi', ...f.map(String)]] });
  }
  const mx = Math.max(...f); if (f.filter((x) => x === mx).length > 1) return genD63();
  const ans = L(kls[f.indexOf(mx)]);
  return S6('d63', 'kelasModus', 'Kelas manakah yang menjadi kelas modus?', vis, ans,
    susunP({ v: ans, label: ans, why: null }, kls.filter((a) => L(a) !== ans).map((a) => ({ v: L(a), label: L(a), why: 'Frekuensinya ' + f[kls.indexOf(a)] + '. Ada kelas yang frekuensinya lebih besar.' }))),
    ['Modus berarti yang paling sering muncul.', 'Pada data berkelompok, kita mencari kelasnya, bukan satu nilai.', 'Lihat baris frekuensi.', 'Cari frekuensi terbesar, lalu lihat kelas di atasnya.', 'Contoh: frekuensi 3, 8, 5 untuk kelas pertama, kedua, dan ketiga: kelas modusnya kelas kedua.'], vis);
}

// D64: frekuensi harapan dan hasil percobaan
function genD64(): Soal {
  const r = Math.random();
  if (r < 0.32) {
    const ws = shuffle(['merah', 'biru', 'kuning', 'hijau']).slice(0, 3), N = pick([5, 6, 8, 10]); let ks: number[] = []; do { ks = [ri(1, 4), ri(1, 4), 0]; ks[2] = N - ks[0] - ks[1]; } while (ks[2] < 1 || ks[0] === ks[1]);
    const n = N * ri(5, 30), ans = (n * ks[0]) / N, vis: Visual = { type: 'juringWarna', bagian: ws.map((w, i) => ({ n: w, k: ks[i] })) };
    return S6('d64', 'harapanPutar', 'Roda putar ini punya ' + N + ' bagian sama besar: ' + ws.map((w, i) => ks[i] + ' ' + w).join(', ') + '. Kalau diputar ' + n + ' kali, berapa kali harapan berhenti di ' + ws[0] + '?', vis, ans,
      susunN(ans, [{ v: (n * ks[1]) / N, why: 'Itu harapan untuk ' + ws[1] + '.' }, { v: ifInt(n / 3), why: 'Bagian setiap warna tidak sama besar.' }, { v: n / N, why: 'Itu harapan untuk satu bagian. Bagian ' + ws[0] + ' ada ' + ks[0] + '.' }, { v: ks[0], why: 'Itu banyak bagiannya, bukan banyak putarannya.' }]),
      ['Frekuensi harapan = peluang × banyak percobaan.', 'Peluang ' + ws[0] + ' = banyak bagian ' + ws[0] + ' : semua bagian.', 'Lihat roda putarnya.', 'Hitung ' + ks[0] + '/' + N + ' × ' + n + '.', 'Contoh: 2 dari 7 bagian berwarna ungu, diputar 70 kali: 2/7 × 70 = 20 kali.'], vis);
  }
  if (r < 0.55) {
    const S = ri(3, 11), b = 6 - Math.abs(S - 7), n = 36 * ri(1, 6), ans = (n * b) / 36;
    const isi = [1, 2, 3, 4, 5, 6].map((a) => [1, 2, 3, 4, 5, 6].map((c) => String(a + c))), vis: Visual = { type: 'gridDadu', baris: ['1', '2', '3', '4', '5', '6'], kolom: ['1', '2', '3', '4', '5', '6'], isi };
    return S6('d64', 'harapanDuaDadu', 'Dua dadu dilempar bersamaan ' + n + ' kali. Berapa kali harapan muncul jumlah ' + S + '?', null, ans,
      susunN(ans, [{ v: ifInt(n / 11), why: 'Jumlah 2 sampai 12 tidak sama mungkinnya.' }, { v: n / 36, why: 'Itu untuk satu hasil saja. Jumlah ' + S + ' bisa muncul dari ' + b + ' hasil.' }, { v: n / 6, why: 'Hitung dulu berapa hasil yang jumlahnya ' + S + '.' }, { v: b, why: 'Itu banyak hasil di tabel, belum dikali banyak lemparan.' }]),
      ['Dua dadu punya 36 hasil yang sama mungkin.', 'Hitung berapa hasil yang jumlahnya ' + S + '.', 'Lihat tabel: cari semua kotak bertuliskan ' + S + '.', 'Peluangnya ' + b + '/36. Kalikan dengan ' + n + '.', 'Contoh: jumlah 2 hanya dari (1, 1). Dalam 360 lemparan harapannya 10 kali.'], vis);
  }
  if (r < 0.78) {
    const [nama, uji] = pick(KEJADIAN_DADU), b = [1, 2, 3, 4, 5, 6].filter(uji).length, n = 6 * ri(8, 40), H = (n * b) / 6, d = nonNol(-12, 14), hasil = H + d;
    if (hasil < 3 || d === 0) return genD64();
    return S6('d64', 'selisihHarapan', 'Sebuah dadu dilempar ' + n + ' kali dan muncul ' + nama + ' sebanyak ' + hasil + ' kali. Berapa selisih hasil itu dengan frekuensi harapannya?', null, Math.abs(d),
      susunN(Math.abs(d), [{ v: H, why: 'Itu frekuensi harapannya. Bandingkan dengan ' + hasil + '.' }, { v: n - hasil, why: 'Itu banyak lemparan yang tidak muncul ' + nama + '.' }, { v: Math.abs(n / 6 - hasil) !== Math.abs(d) ? Math.abs(n / 6 - hasil) : null, why: 'Hasil yang cocok ada ' + b + ' dari 6 angka.' }, { v: Math.abs(d) + 2, why: 'Hitung lagi frekuensi harapannya.' }]),
      ['Hitung frekuensi harapannya dulu.', 'Angka dadu yang cocok ada ' + b + ' dari 6.', 'Lihat kartu: hasil percobaan dan peluangnya.', 'Hitung ' + b + '/6 × ' + n + ', lalu cari selisihnya dengan ' + hasil + '.', 'Contoh: harapan angka 6 dalam 600 lemparan adalah 100 kali. Kalau muncul 93 kali, selisihnya 7.'], kartu('Bandingkan', [String(hasil), 'hasil percobaan'], [b + '/6 dari ' + n, 'frekuensi harapan']));
  }
  const p = pick([1, 2, 3, 4, 5, 8]), n = pick([200, 300, 400, 500, 1000, 1500, 2000]), rusak = Math.random() < 0.6, ans = (n * (rusak ? p : 100 - p)) / 100, b = pick(['lampu', 'baterai', 'telur', 'bibit cabai']), k = b === 'telur' ? 'retak' : b === 'bibit cabai' ? 'tidak tumbuh' : 'rusak', bk = b === 'telur' ? 'tidak retak' : b === 'bibit cabai' ? 'tumbuh' : 'tidak rusak';
  return S6('d64', 'harapanDesimal', 'Peluang sebuah ' + b + ' ' + k + ' adalah ' + des(p, 2) + '. Dari ' + fmtN(n) + ' ' + b + ', berapa banyak yang diharapkan ' + (rusak ? k : bk) + '?', null, ans,
    susunN(ans, [{ v: (n * (rusak ? 100 - p : p)) / 100, why: 'Itu untuk yang ' + (rusak ? bk : k) + '.' }, { v: ifInt((n * p) / 10), why: des(p, 2) + ' = ' + p + '/100, bukan ' + p + '/10.' }, { v: p, why: 'Itu untuk 100 ' + b + '. Di sini ada ' + fmtN(n) + '.' }]),
    ['Banyak yang diharapkan = peluang × banyak benda.', des(p, 2) + ' berarti ' + p + ' dari setiap 100.', 'Lihat kartu: peluang kedua kejadian berjumlah 1.', rusak ? 'Hitung ' + des(p, 2) + ' × ' + fmtN(n) + '.' : 'Peluang ' + bk + ' = 1 − ' + des(p, 2) + '. Kalikan dengan ' + fmtN(n) + '.', 'Contoh: peluang 0,07 dari 600 benda: 0,07 × 600 = 42.'], kartu('Jumlahnya 1', [des(p, 2), k], ['1 − ' + des(p, 2), bk]));
}

// D65: diagram yang menyesatkan
function genD65(): Soal {
  const r = Math.random(), dasar = pick([50, 80, 100, 200]), langkah = pick([2, 5, 10]), kat = pick([['Merek A', 'Merek B'], ['Toko A', 'Toko B'], ['Tim A', 'Tim B']]), judul = pick(['Penjualan (unit)', 'Banyak pendukung', 'Pengunjung (orang)']);
  if (r < 0.62) {
    const a = ri(1, 3), k = ri(2, Math.floor(6 / a) >= 2 ? Math.min(4, Math.floor(6 / a)) : 2), b = a * k, A = dasar + a * langkah, B = dasar + b * langkah, vis: Visual = { type: 'batangSumbu', judul, kategori: kat, ns: [A, B], dasar, langkah, maks: dasar + 6 * langkah };
    if (r < 0.32) {
      const ans = B - A;
      return S6('d65', 'selisihDiagram', 'Berapa selisih sebenarnya antara ' + kat[1] + ' dan ' + kat[0] + '?', vis, ans,
        susunN(ans, [{ v: B, why: 'Itu nilai ' + kat[1] + ', bukan selisihnya.' }, { v: A, why: 'Itu nilai ' + kat[0] + ', bukan selisihnya.' }, { v: b - a !== ans ? b - a : null, why: 'Setiap garis pada sumbu bernilai ' + langkah + '.' }, { v: ans + langkah, why: 'Baca lagi tinggi kedua batang pada sumbu tegak.' }]),
        ['Baca nilai setiap batang dari sumbu tegaknya.', 'Perhatikan angka paling bawah pada sumbu: bukan 0.', 'Lihat garis bantu di belakang batang. Setiap garis bernilai ' + langkah + '.', 'Tentukan nilai ' + kat[1] + ' dan ' + kat[0] + ', lalu kurangkan.', 'Contoh: sumbu mulai dari 300, batang mencapai 304 dan 310. Selisihnya 6.'], vis);
    }
    return S6('d65', 'kaliTampak', 'Pada gambar, batang ' + kat[1] + ' tampak berapa kali lebih tinggi dari batang ' + kat[0] + '?', vis, k,
      susunN(k, [{ v: k + 1, why: 'Hitung tinggi batang dari dasarnya: berapa kotak masing-masing?' }, { v: k + 2, why: 'Hitung tinggi batang dari dasarnya: berapa kotak masing-masing?' }, { v: B - A, why: 'Itu selisih nilainya. Yang ditanya perbandingan tinggi gambarnya.' }]),
      ['Yang dibandingkan tinggi gambar batangnya, bukan nilainya.', 'Hitung tinggi setiap batang dalam kotak, mulai dari dasar gambar.', 'Lihat garis bantu di belakang batang.', 'Batang ' + kat[0] + ' setinggi ' + a + ' kotak dan batang ' + kat[1] + ' setinggi ' + b + ' kotak. Bagi keduanya.', 'Contoh: nilai 302 dan 310 dengan sumbu mulai dari 300 tampak seperti 1 banding 5, padahal nilainya hampir sama.'], vis);
  }
  const mode = pick(['potong', 'takRata', 'baik']), a = ri(2, 4), b = a + ri(1, 2);
  const vis: Visual = mode === 'potong' ? { type: 'batangSumbu', judul, kategori: kat, ns: [dasar + a * langkah, dasar + b * langkah], dasar, langkah, maks: dasar + 6 * langkah }
    : mode === 'takRata' ? { type: 'batangSumbu', judul, kategori: kat, ns: [a * 10, b * 10], dasar: 0, langkah: 10, maks: 60, tak: true } : { type: 'batangSumbu', judul, kategori: kat, ns: [a * 10, b * 10], dasar: 0, langkah: 10, maks: 60 };
  return S6('d65', 'cacatDiagram', 'Periksa diagram ini. Manakah pernyataan yang benar?', vis, mode,
    pilihKata(mode, [{ v: 'potong', label: 'Sumbu tegaknya tidak dimulai dari 0', why: 'Lihat angka paling bawah pada sumbu tegak: angkanya 0.' }, { v: 'takRata', label: 'Jarak antarangka di sumbu tegaknya tidak sama', why: 'Angka pada sumbu tegaknya naik dengan jarak yang sama.' }, { v: 'baik', label: 'Sumbu tegaknya sudah benar', why: mode === 'potong' ? 'Lihat angka paling bawah pada sumbu tegak: bukan 0.' : 'Bandingkan jarak antargaris dengan kenaikan angkanya.' }]),
    ['Periksa sumbu tegaknya sebelum membandingkan tinggi batang.', 'Pertama, lihat angka paling bawah. Apakah 0?', 'Kedua, lihat angka-angkanya. Apakah naik dengan jumlah yang sama di setiap garis?', 'Kalau kedua pemeriksaan itu lolos, diagramnya jujur.', 'Contoh: sumbu 0, 10, 20, 50, 100 dengan jarak garis yang sama membuat perbedaan besar tampak kecil.'], vis);
}

// Bonus Cambridge: kejadian saling lepas (9Sp.01)
function genD6L(): Soal {
  const r = Math.random();
  if (r < 0.4) {
    const ws = shuffle(['merah', 'biru', 'kuning', 'hijau']).slice(0, 3), ks = [ri(1, 6), ri(1, 6), ri(1, 6)], N = jumlah(ks), ans = pecI(ks[0] + ks[1], N);
    return S6('d6l', 'atauKantong', 'Kantong berisi ' + ws.map((w, i) => ks[i] + ' kelereng ' + w).join(', ').replace(/, ([^,]*)$/, ', dan $1') + '. Satu kelereng diambil acak. Berapa peluang terambil ' + ws[0] + ' atau ' + ws[1] + '?', null, ans,
      susunS(ans, [{ v: pecI(ks[2], N), why: 'Itu peluang terambil ' + ws[2] + '.' }, { v: pecI(ks[0] * ks[1], N * N), why: 'Untuk "atau" pada kejadian yang tidak bisa bersamaan, peluangnya dijumlah.' }, { v: pecI(ks[0], N), why: 'Itu baru ' + ws[0] + '. Tambahkan peluang ' + ws[1] + '.' }, { v: pecI(ks[1], N), why: 'Itu baru ' + ws[1] + '. Tambahkan peluang ' + ws[0] + '.' }, { v: pecI(ks[0] + ks[1], ks[2] + ks[0] + ks[1] + 1), why: 'Hitung lagi banyak semua kelereng.' }]),
      ['Satu kelereng tidak mungkin berwarna dua sekaligus, jadi peluangnya bisa dijumlah.', 'Banyak semua kelereng ' + ks.join(' + ') + '.', 'Lihat kartu: isi kantong.', 'Jumlahkan ' + ks[0] + ' dan ' + ks[1] + ', lalu bagi dengan ' + N + ' dan sederhanakan.', 'Contoh: 2 ungu, 3 putih, 8 hitam: peluang ungu atau putih 5/13.'], kartu('Isi kantong', ...ws.map((w, i): [string, string] => [String(ks[i]), w])));
  }
  if (r < 0.65) {
    let ps: number[] = []; do { ps = [ri(2, 8) * 5, ri(2, 8) * 5, ri(1, 7) * 5]; } while (jumlah(ps) > 90 || ps.includes(100 - jumlah(ps)));
    const x = 100 - jumlah(ps), ans = des(x, 2), vis: Visual = { type: 'tabel5', baris: [['Hasil', 'A', 'B', 'C', 'D'], ['Peluang', ...ps.map((p) => des(p, 2)), '?']] };
    return S6('d6l', 'peluangHilang', 'Hanya salah satu dari hasil A, B, C, atau D yang bisa terjadi. Berapa peluang D?', vis, ans,
      susunS(ans, [{ v: des(jumlah(ps), 2), why: 'Itu jumlah peluang A, B, dan C. D adalah sisanya.' }, { v: '0,25', why: 'Peluang keempatnya tidak sama besar.' }, { v: des(100 - ps[0] - ps[1], 2), why: 'Peluang C juga harus dikurangkan.' }, { v: des(x + 10, 2), why: 'Hitung lagi: semuanya harus berjumlah 1.' }]),
      ['Peluang semua hasil yang mungkin berjumlah 1.', 'Jumlahkan dulu peluang A, B, dan C.', 'Lihat tabel: hanya satu yang belum diketahui.', 'Hitung 1 − (' + ps.map((p) => des(p, 2)).join(' + ') + ').', 'Contoh: 0,12, 0,34, dan 0,43 berjumlah 0,89, jadi sisanya 0,11.'], vis);
  }
  const [a, b] = shuffle(KEJADIAN_DADU).slice(0, 2), D = [1, 2, 3, 4, 5, 6], A = D.filter(a[1]), B = D.filter(b[1]), iris = A.filter((x) => B.includes(x)), ans = iris.length ? 'bersama' : 'lepas';
  if (iris.length && Math.random() < 0.55) return genD6L();
  return S6('d6l', 'cekLepas', 'Satu dadu dilempar sekali. Bisakah "muncul ' + a[0] + '" dan "muncul ' + b[0] + '" terjadi bersamaan?', null, ans,
    pilihKata(ans, [{ v: 'lepas', label: 'Tidak bisa, keduanya saling lepas', why: iris.length ? 'Angka ' + iris.join(' dan ') + ' memenuhi keduanya.' : '' }, { v: 'bersama', label: 'Bisa, keduanya tidak saling lepas', why: 'Tidak ada angka dadu yang memenuhi keduanya.' }]),
    ['Dua kejadian saling lepas kalau tidak bisa terjadi bersamaan.', 'Tulis angka dadu untuk setiap kejadian.', 'Lihat kartu: angka untuk kedua kejadian.', 'Periksa: adakah angka yang masuk ke kedua daftar?', 'Contoh: "muncul 1" dan "muncul 6" saling lepas. "Muncul 2" dan "muncul angka genap" tidak, karena 2 memenuhi keduanya.'],
    kartu('Dua daftar', [A.join(', '), a[0]], [B.join(', '), b[0]]));
}

// Bonus Cambridge: kejadian saling bebas dan diagram pohon (9Sp.02, 9Sp.03)
function genD6B(): Soal {
  const r = Math.random();
  if (r < 0.42) {
    const m = ri(1, 4), b = ri(1, 4), N = m + b; if (m === b && N === 2) return genD6B();
    const mode = pick(['mm', 'bb', 'mb']), ans = mode === 'mm' ? pecI(m * m, N * N) : mode === 'bb' ? pecI(b * b, N * N) : pecI(m * b, N * N), k = mode === 'mm' ? 'merah dua kali' : mode === 'bb' ? 'biru dua kali' : 'merah lalu biru', p1 = mode === 'bb' ? b : m, p2 = mode === 'mm' ? m : b;
    const vis: Visual = { type: 'pohon6', tahap1: [{ n: 'merah', p: m + '/' + N }, { n: 'biru', p: b + '/' + N }], tahap2: [{ n: 'merah', p: m + '/' + N }, { n: 'biru', p: b + '/' + N }] };
    return S6('d6b', 'pohonKali', 'Kantong berisi ' + m + ' kelereng merah dan ' + b + ' biru. Satu kelereng diambil, dikembalikan, lalu diambil lagi. Berapa peluang terambil ' + k + '?', vis, ans,
      susunS(ans, [{ v: pecI(p1 + p2, 2 * N), why: 'Untuk "lalu", peluangnya dikali, bukan dijumlah atau dirata-rata.' }, { v: pecI(p1, N), why: 'Itu untuk satu kali pengambilan saja.' }, { v: pecI(p1 * p2, N), why: 'Penyebutnya juga harus dikali: ' + N + ' × ' + N + '.' }, { v: pecI(N * N - p1 * p2, N * N), why: 'Itu peluang kejadian sebaliknya.' }]),
      ['Kelerengnya dikembalikan, jadi pengambilan kedua tidak terpengaruh yang pertama.', 'Ikuti cabang diagram pohon sesuai urutannya.', 'Lihat diagram pohon: peluang ditulis di setiap cabang.', 'Kalikan peluang di kedua cabang: ' + p1 + '/' + N + ' × ' + p2 + '/' + N + '.', 'Contoh: 3 ungu dan 7 putih, dikembalikan: peluang ungu dua kali 3/10 × 3/10 = 9/100.'], vis);
  }
  if (r < 0.65) {
    const [nama, uji] = pick(KEJADIAN_DADU), b = [1, 2, 3, 4, 5, 6].filter(uji).length, k = pick([2, 3, 4, 5]), w = pick(['ungu', 'putih', 'hitam']), ans = pecI(b, 6 * k);
    return S6('d6b', 'duaBebas', 'Sebuah dadu dilempar dan roda dengan ' + k + ' warna sama besar diputar. Berapa peluang muncul ' + nama + ' dan roda berhenti di ' + w + '?', null, ans,
      susunS(ans, [{ v: pecI(b * k + 6, 6 * k), why: 'Untuk "dan", peluangnya dikali, bukan dijumlah.' }, { v: pecI(b, 6), why: 'Itu peluang dadunya saja.' }, { v: pecI(1, k), why: 'Itu peluang rodanya saja.' }, { v: pecI(b, 6 + k), why: 'Banyak semua hasil ' + 6 + ' × ' + k + ', bukan 6 + ' + k + '.' }]),
      ['Dadu dan roda tidak saling memengaruhi, jadi peluangnya dikali.', 'Peluang ' + nama + ' = ' + b + '/6.', 'Lihat kartu: dua peluang terpisah.', 'Hitung ' + b + '/6 × 1/' + k + ', lalu sederhanakan.', 'Contoh: peluang 2/6 dan 1/7: 2/6 × 1/7 = 2/42 = 1/21.'], kartu('Dua peluang', [b + '/6', 'dadu'], ['1/' + k, 'roda']));
  }
  const C = pick([
    { t: 'Sebuah koin dilempar dua kali', b: true, w: 'Hasil lemparan pertama tidak mengubah peluang lemparan kedua.' }, { t: 'Satu kartu diambil dari tumpukan, tidak dikembalikan, lalu satu kartu diambil lagi', b: false, w: 'Setelah satu kartu keluar, isi tumpukan berubah.' },
    { t: 'Satu permen diambil dan dimakan, lalu satu permen diambil lagi dari kantong yang sama', b: false, w: 'Isi kantong berubah setelah permen pertama dimakan.' }, { t: 'Satu kelereng diambil, dikembalikan, lalu diambil satu lagi', b: true, w: 'Kelereng dikembalikan, jadi isi kantongnya sama.' },
    { t: 'Sebuah dadu dilempar dan sebuah koin dilempar', b: true, w: 'Dadu tidak memengaruhi koin.' }, { t: 'Dua siswa dipilih acak satu per satu dari kelas yang sama untuk menjadi ketua dan wakil', b: false, w: 'Siswa yang sudah terpilih tidak bisa dipilih lagi.' },
    { t: 'Nama pemenang pertama diundi, disisihkan, lalu nama pemenang kedua diundi', b: false, w: 'Nama pertama sudah disisihkan, jadi isi undiannya berubah.' }, { t: 'Roda putar yang sama diputar dua kali', b: true, w: 'Putaran pertama tidak mengubah roda.' },
  ]), ans = C.b ? 'bebas' : 'terikat';
  return S6('d6b', 'bebasAtauTidak', C.t + '. Apakah hasil pertama memengaruhi peluang hasil kedua?', null, ans,
    pilihKata(ans, [{ v: 'bebas', label: 'Tidak, kedua kejadian saling bebas', why: C.w }, { v: 'terikat', label: 'Ya, kedua kejadian saling memengaruhi', why: C.w }]),
    ['Bayangkan kejadian pertama sudah terjadi. Apakah keadaan untuk kejadian kedua berubah?', 'Periksa: apakah benda yang diambil dikembalikan?', 'Lihat kartu: dua keadaan yang berbeda.', 'Kalau semua kemungkinan pada kejadian kedua masih sama seperti semula, keduanya saling bebas.', 'Contoh: mengambil kaus kaki satu per satu tanpa dikembalikan saling memengaruhi, karena isi lacinya berkurang.'],
    kartu('Lihat keadaan kedua', ['sama seperti semula', 'tidak ada pengaruh'], ['berubah', 'ada pengaruh']));
}

// =====================================================================
// Daftar level Pulau 6
// =====================================================================
export const NODES6: InfoNode[] = [
  // ---------- Bilangan ----------
  { id: 'b61', zona: 'bilangan6', title: 'Rasional dan irasional', short: 'Irasional', gen: genB61,
    cp: 'CP fase D Bilangan: membaca, menulis, dan membandingkan bilangan rasional dan irasional', cam: 'Cambridge 9Ni.01: difference between rational and irrational numbers',
    rumah: 'Hitung keliling piring dibagi diameternya dengan kalkulator. Mengapa hasilnya mendekati π, tetapi tidak pernah tepat?' },
  { id: 'b62', zona: 'bilangan6', title: 'Bentuk akar', short: 'Akar', gen: genB62,
    cp: 'CP fase D Bilangan: bilangan bentuk akar dan operasinya', cam: 'Cambridge 9Ni.04 (surds, estimasi); menyederhanakan bentuk akar mengikuti CP dan lebih dalam di IGCSE',
    rumah: 'Gambar persegi 1 cm × 1 cm dan ukur diagonalnya. Berapa kali lebih panjang diagonal persegi 3 cm × 3 cm?' },
  { id: 'b63', zona: 'bilangan6', title: 'Pangkat negatif', short: 'Pangkat −', gen: genB63,
    cp: 'CP fase D Bilangan: bilangan berpangkat bulat, termasuk pangkat negatif', cam: 'Cambridge 9Ni.02: positive, negative and zero indices, index laws',
    rumah: 'Lipat dua selembar kertas terus-menerus. Tulis luas setiap lipatan sebagai pangkat 2 yang negatif.' },
  { id: 'b64', zona: 'bilangan6', title: 'Memperkirakan nilai akar', short: 'Kira akar', gen: genB64,
    cp: 'CP fase D Bilangan: estimasi dan membandingkan bilangan irasional', cam: 'Cambridge 9Ni.04: use knowledge of square and cube roots to estimate surds',
    rumah: 'Ukur luas lantai kamar yang hampir persegi, lalu perkirakan panjang sisinya tanpa kalkulator.' },
  { id: 'b65', zona: 'bilangan6', title: 'Hitungan notasi ilmiah', short: 'Op. ilmiah', gen: genB65,
    cp: 'CP fase D Bilangan: operasi dengan notasi ilmiah', cam: 'Cambridge 9Ni.03 (standard form) dan 9Np.01 (multiply and divide by powers of 10)',
    rumah: 'Cari jarak Bumi ke Matahari, lalu hitung berapa detik cahaya menempuhnya.' },
  { id: 'b6m', zona: 'bilangan6', title: 'Persen majemuk', short: 'Majemuk', gen: genB6M, bonus: true,
    cp: 'Literasi finansial (persen berulang)', cam: 'Cambridge 9Nf.05: understand compound percentages',
    rumah: 'Bandingkan tabungan yang naik 10% setahun selama 3 tahun dengan tabungan yang langsung naik 30%.' },
  { id: 'b6b', zona: 'bilangan6', title: 'Batas atas dan batas bawah', short: 'Batas', gen: genB6B, bonus: true,
    cp: 'Pembulatan dan ketelitian pengukuran', cam: 'Cambridge 9Np.02: upper and lower limits of rounded numbers',
    rumah: 'Ukur meja sampai cm terdekat. Berapa panjang terkecil yang mungkin?' },
  // ---------- Aljabar ----------
  { id: 'a61', zona: 'aljabar6', title: 'Persamaan dua variabel', short: 'PLDV', gen: genA61,
    cp: 'CP fase D Aljabar: persamaan linear dua variabel', cam: 'Cambridge 9As.04 (ax + by = c dari kalimat) dan 9Ae.04 (rearranging formulae)',
    rumah: 'Tulis persamaan untuk belanja 2 roti dan 3 susu. Coba beberapa pasangan harga yang cocok.' },
  { id: 'a62', zona: 'aljabar6', title: 'Substitusi dan eliminasi', short: 'SPLDV', gen: genA62,
    cp: 'CP fase D Aljabar: menyelesaikan sistem persamaan linear dua variabel dengan beberapa cara', cam: 'Cambridge 9Ae.06: solve simultaneous linear equations algebraically',
    rumah: 'Buat teka-teki: jumlah dua bilangan dan selisihnya. Minta keluarga menebak kedua bilangan itu.' },
  { id: 'a63', zona: 'aljabar6', title: 'SPLDV pada grafik', short: 'Titik potong', gen: genA63,
    cp: 'CP fase D Aljabar: menyelesaikan sistem persamaan linear dua variabel dengan grafik', cam: 'Cambridge 9Ae.06 (point of intersection) dan 9As.05 (graphs of ax + by = c)',
    rumah: 'Gambar dua garis di kertas berpetak dan baca titik potongnya. Periksa dengan hitungan.' },
  { id: 'a64', zona: 'aljabar6', title: 'Soal cerita SPLDV', short: 'Cerita', gen: genA64,
    cp: 'CP fase D Aljabar: menyelesaikan masalah dengan sistem persamaan linear dua variabel', cam: 'Cambridge 9Ae.06: simultaneous equations in context',
    rumah: 'Kumpulkan dua struk belanja dengan dua barang yang sama, lalu cari harga satuannya.' },
  { id: 'a65', zona: 'aljabar6', title: 'Mengalikan dua kurung', short: '( )( )', gen: genA65,
    cp: 'CP fase D Aljabar: bentuk aljabar yang ekuivalen dengan sifat distributif', cam: 'Cambridge 9Ae.02: expand the product of two algebraic expressions',
    rumah: 'Hitung 31 × 29 di luar kepala dengan (30 + 1)(30 − 1).' },
  { id: 'a6p', zona: 'aljabar6', title: 'Pecahan aljabar', short: 'Pec. aljabar', gen: genA6P, bonus: true,
    cp: 'Bentuk aljabar yang ekuivalen', cam: 'Cambridge 9Ae.02 (simplify algebraic fractions) dan 9Ae.05 (unknown in the denominator)',
    rumah: 'Periksa x/2 + x/3 = 5x/6 dengan mengganti x dengan 6, lalu dengan 12.' },
  { id: 'a6k', zona: 'aljabar6', title: 'Barisan kuadrat', short: 'n² ± a', gen: genA6K, bonus: true,
    cp: 'Pola bilangan dan generalisasinya', cam: 'Cambridge 9As.01 (quadratic sequences) dan 9As.02 (nth term n² ± a)',
    rumah: 'Susun kancing menjadi persegi 1, 4, 9, 16. Berapa kancing yang ditambahkan setiap kali?' },
  { id: 'a6g', zona: 'aljabar6', title: 'Grafik kuadrat', short: 'y = x² ± a', gen: genA6G, bonus: true,
    cp: 'Fungsi tak linear dan grafiknya', cam: 'Cambridge 9As.05: plot graphs of quadratic functions y = x² ± a',
    rumah: 'Amati lengkungan air mancur atau lemparan bola. Di mana titik puncaknya?' },
  // ---------- Pengukuran ----------
  { id: 'u61', zona: 'ukur6', title: 'Busur dan juring', short: 'Juring', gen: genU61,
    cp: 'CP fase D Pengukuran: luas lingkaran, panjang busur, dan luas juring', cam: 'Cambridge 9Gg.01 (area and circumference of a circle); busur dan juring mengikuti CP dan lebih dalam di IGCSE',
    rumah: 'Ukur jari-jari piza atau martabak, lalu hitung luas satu potongnya.' },
  { id: 'u62', zona: 'ukur6', title: 'Limas', short: 'Limas', gen: genU62,
    cp: 'CP fase D Pengukuran: luas permukaan dan volume limas', cam: 'Cambridge 9Gg.05 (surface area of pyramids); volume limas mengikuti CP dan ada di IGCSE',
    rumah: 'Buat limas dan prisma kertas dengan alas dan tinggi sama. Isi dengan beras: berapa limas untuk mengisi satu prisma?' },
  { id: 'u63', zona: 'ukur6', title: 'Kerucut', short: 'Kerucut', gen: genU63,
    cp: 'CP fase D Pengukuran: luas permukaan dan volume kerucut', cam: 'Kerucut mengikuti CP kelas 9; di Cambridge ada di IGCSE 0580 (kode tidak dicek)',
    rumah: 'Ukur jari-jari dan tinggi topi ulang tahun atau tumpeng kecil, lalu hitung volumenya.' },
  { id: 'u64', zona: 'ukur6', title: 'Bola', short: 'Bola', gen: genU64,
    cp: 'CP fase D Pengukuran: luas permukaan dan volume bola', cam: 'Bola mengikuti CP kelas 9; di Cambridge ada di IGCSE 0580 (kode tidak dicek)',
    rumah: 'Ukur keliling bola dengan tali, cari jari-jarinya, lalu hitung volumenya.' },
  { id: 'u65', zona: 'ukur6', title: 'Bangun ruang gabungan', short: 'Gabungan', gen: genU65,
    cp: 'CP fase D Pengukuran: menyelesaikan masalah luas permukaan dan volume bangun ruang', cam: 'Cambridge 9Gg.04 dan 9Gg.05: volume and surface area in context; kerucut dan bola mengikuti CP',
    rumah: 'Cari benda di rumah yang tersusun dari dua bangun ruang, misalnya pensil atau menara masjid.' },
  { id: 'u6g', zona: 'ukur6', title: 'Bangun datar dengan lengkungan', short: 'Lengkung', gen: genU6G, bonus: true,
    cp: 'Luas dan keliling bangun datar gabungan', cam: 'Cambridge 9Gg.03: areas of compound 2D shapes made from rectangles, triangles and circles',
    rumah: 'Gambar rencana lapangan lari di kertas, lalu hitung keliling dan luasnya.' },
  { id: 'u6s', zona: 'ukur6', title: 'Satuan mega sampai nano', short: 'Mega-nano', gen: genU6S, bonus: true,
    cp: 'Satuan baku dan konversinya', cam: 'Cambridge 9Gg.02: very small and very large units of length, capacity and mass',
    rumah: 'Baca label obat atau vitamin. Mana yang memakai miligram, mana yang mikrogram?' },
  // ---------- Geometri ----------
  { id: 'g61', zona: 'geo6', title: 'Teorema Pythagoras', short: 'Pythagoras', gen: genG61,
    cp: 'CP fase D Geometri: menunjukkan kebenaran teorema Pythagoras dan menggunakannya', cam: 'Cambridge 9Gg.10: know and use Pythagoras’ theorem',
    rumah: 'Bentuk segitiga dari tali dengan simpul 3, 4, dan 5 jarak yang sama. Periksa sudut siku-sikunya dengan buku.' },
  { id: 'g62', zona: 'geo6', title: 'Pythagoras di sekitar kita', short: 'Terapan', gen: genG62,
    cp: 'CP fase D Geometri: menyelesaikan masalah dengan teorema Pythagoras', cam: 'Cambridge 9Gg.10: Pythagoras’ theorem in context',
    rumah: 'Ukur panjang dan lebar layar televisi, hitung diagonalnya, lalu cocokkan dengan ukuran inci di kotaknya.' },
  { id: 'g63', zona: 'geo6', title: 'Jarak dua titik', short: 'Jarak', gen: genG63,
    cp: 'CP fase D Geometri: jarak antara dua titik pada bidang koordinat Kartesius', cam: 'Cambridge 9Gg.10 (Pythagoras) dan 9Gp.02 (points on a line segment)',
    rumah: 'Letakkan kertas berpetak di atas peta. Hitung jarak lurus dari rumah ke sekolah.' },
  { id: 'g64', zona: 'geo6', title: 'Refleksi dan translasi', short: 'Refleksi', gen: genG64,
    cp: 'CP fase D Geometri: refleksi dan translasi titik, garis, dan bangun datar pada bidang Kartesius', cam: 'Cambridge 9Gp.03 dan 9Gp.04: reflections and translations',
    rumah: 'Berdiri di depan cermin dan mundur satu langkah. Ke mana bayanganmu bergerak?' },
  { id: 'g65', zona: 'geo6', title: 'Rotasi dan dilatasi', short: 'Rotasi', gen: genG65,
    cp: 'CP fase D Geometri: rotasi dan dilatasi titik, garis, dan bangun datar pada bidang Kartesius', cam: 'Cambridge 9Gp.03 (rotations) dan 9Gp.06 (enlargement); faktor skala negatif dan pecahan mengikuti CP',
    rumah: 'Pasang paku payung di sudut kertas dan putar kertasnya 90°. Amati letak setiap titik.' },
  { id: 'g66', zona: 'geo6', title: 'Jaring-jaring limas, kerucut, tabung', short: 'Jaring', gen: genG66,
    cp: 'CP fase D Geometri: membuat jaring-jaring prisma, tabung, limas, dan kerucut', cam: 'Cambridge 9Gg.05: surface area from nets; jaring-jaring kerucut mengikuti CP',
    rumah: 'Buka bungkus topi ulang tahun atau kaleng kertas menjadi jaring-jaring, lalu rakit lagi.' },
  { id: 'g6t', zona: 'geo6', title: 'Gabungan transformasi', short: 'Gab. trans.', gen: genG6T, bonus: true,
    cp: 'Transformasi pada bidang Kartesius', cam: 'Cambridge 9Gp.03, 9Gp.04, dan 9Gp.05: combinations of transformations and congruence',
    rumah: 'Amati motif batik atau ubin. Transformasi apa yang membuat motifnya berulang?' },
  { id: 'g6l', zona: 'geo6', title: 'Sudut luar segi banyak', short: 'Luar 360°', gen: genG6L, bonus: true,
    cp: 'Hubungan antarsudut', cam: 'Cambridge 9Gg.07 (interior angles) dan 9Gg.08 (exterior angles sum to 360°)',
    rumah: 'Gambar segi lima di lantai dengan kapur dan berjalan mengelilinginya. Berapa derajat kamu berputar seluruhnya?' },
  // ---------- Data ----------
  { id: 'd61', zona: 'data6', title: 'Rata-rata yang berubah', short: 'Rata² baru', gen: genD61,
    cp: 'CP fase D Analisis Data: menyelidiki pengaruh perubahan data terhadap ukuran pemusatan', cam: 'Cambridge 9Ss.04: use mode, median, mean and range',
    rumah: 'Hitung rata-rata nilai ulanganmu. Berapa nilai berikutnya supaya rata-ratanya naik 1?' },
  { id: 'd62', zona: 'data6', title: 'Data pencilan', short: 'Pencilan', gen: genD62,
    cp: 'CP fase D Analisis Data: menyelidiki pengaruh perubahan data terhadap rata-rata, median, dan modus', cam: 'Cambridge 9Ss.04 dan 9Ss.05: compare distributions and interpret data',
    rumah: 'Catat waktu perjalanan ke sekolah selama seminggu. Apa yang terjadi pada rata-ratanya kalau sekali kena macet?' },
  { id: 'd63', zona: 'data6', title: 'Rata-rata dari tabel frekuensi', short: 'Tabel frek.', gen: genD63,
    cp: 'CP fase D Analisis Data: menentukan dan menafsirkan rata-rata, median, dan modus', cam: 'Cambridge 9Ss.04: averages from frequency tables, including grouped data',
    rumah: 'Tanya 15 teman berapa saudara mereka, buat tabel frekuensi, lalu hitung rata-ratanya.' },
  { id: 'd64', zona: 'data6', title: 'Frekuensi harapan', short: 'Harapan', gen: genD64,
    cp: 'CP fase D Peluang: frekuensi relatif dan frekuensi harapan', cam: 'Cambridge 9Sp.04: calculate expected frequencies and compare with observed outcomes',
    rumah: 'Lempar dadu 60 kali. Bandingkan banyak angka 6 yang muncul dengan harapannya.' },
  { id: 'd65', zona: 'data6', title: 'Diagram yang menyesatkan', short: 'Cek diagram', gen: genD65,
    cp: 'CP fase D Analisis Data: menafsirkan data dan membuat kesimpulan yang benar', cam: 'Cambridge 9Ss.05: identify wrong or misleading information',
    rumah: 'Cari diagram batang di berita atau iklan. Apakah sumbu tegaknya mulai dari 0?' },
  { id: 'd6l', zona: 'data6', title: 'Kejadian saling lepas', short: 'Saling lepas', gen: genD6L, bonus: true,
    cp: 'Peluang kejadian', cam: 'Cambridge 9Sp.01: probabilities of mutually exclusive events sum to 1',
    rumah: 'Sebutkan dua kejadian pada lemparan dadu yang tidak mungkin terjadi bersamaan.' },
  { id: 'd6b', zona: 'data6', title: 'Kejadian saling bebas', short: 'Saling bebas', gen: genD6B, bonus: true,
    cp: 'Peluang kejadian majemuk', cam: 'Cambridge 9Sp.02 (independent and dependent events) dan 9Sp.03 (combined events)',
    rumah: 'Gambar diagram pohon untuk melempar koin dua kali. Berapa peluang gambar dua kali?' },
];

// =====================================================================
// Misi Tangga Pemadam: teorema Pythagoras, volume tangki, dan laporan regu
// =====================================================================
/** Ukuran dalam meter. d: jarak kaki tangga ke gedung; bak: tinggi pangkal tangga di atas tanah; hA, hB: tinggi jendela dari tanah;
    d2, L2: truk kedua. tangki: tabung berdiameter 14 dm sepanjang p dm; debit liter per menit; orang × per = menit evakuasi. */
export interface PemadamData { d: number; bak: number; hA: number; hB: number; LA: number; LB: number; tangga: number; d2: number; L2: number; capai: number; p: number; volume: number; debit: number; tahan: number; orang: number; per: number }
export interface LangkahPemadam { id: string; tanya: string; jawab: number | string; satuan: string; hints: string[]; salah: Calon[]; pilihan?: string[] }
const POSISI_TRUK: [number, [number, number][]][] = [[12, [[5, 13], [9, 15], [16, 20]]], [8, [[6, 10], [15, 17]]], [15, [[8, 17], [20, 25]]], [20, [[15, 25], [21, 29]]]];
export const TANGGA_REGU = [16, 18, 20, 22, 24, 28, 32];
export function pemadamBaru(): PemadamData {
  for (;;) {
    const [d, js] = pick(POSISI_TRUK), i = ri(0, js.length - 2), j = ri(i + 1, js.length - 1), bak = pick([2, 3]), [vA, LA] = js[i], [vB, LB] = js[j];
    const tangga = TANGGA_REGU.find((t) => t >= LB + 1)!, [d2, v2, L2] = pick([[7, 24, 25], [10, 24, 26], [15, 20, 25], [9, 12, 15], [16, 12, 20], [18, 24, 30]] as [number, number, number][]);
    if (d2 === d || v2 === vB || v2 === vA) continue;
    const p = pick([20, 25, 30, 40]), volume = 154 * p, debit = pick([154, 175, 220, 275, 280, 308, 330, 350, 385, 420, 440, 560]);
    if (volume % debit) continue;
    const tahan = volume / debit, orang = ri(4, 9), per = pick([2, 3]);
    if (tahan < 8 || tahan > 24 || orang * per === tahan || Math.abs(orang * per - tahan) > 8) continue;
    return { d, bak, hA: vA + bak, hB: vB + bak, LA, LB, tangga, d2, L2, capai: v2 + bak, p, volume, debit, tahan, orang, per };
  }
}
export const cukupAir = (D: PemadamData) => D.tahan > D.orang * D.per;
export function langkahPemadam(D: PemadamData): LangkahPemadam[] {
  const { d, bak, hA, hB, LA, LB, tangga, d2, L2, capai, p, volume, debit, tahan, orang, per } = D, ex = contohLain, vA = hA - bak, vB = hB - bak, v2 = capai - bak, cukup = cukupAir(D);
  const it = TANGGA_REGU.indexOf(tangga), mulai = Math.max(0, Math.min(it - 1, TANGGA_REGU.length - 4)), pil = TANGGA_REGU.slice(mulai, mulai + 4);
  return [
    { id: 'vA', tanya: 'Jendela A tingginya ' + hA + ' m dari tanah. Pangkal tangga ada di atas truk, ' + bak + ' m dari tanah. Berapa meter jendela A lebih tinggi dari pangkal tangga?', jawab: vA, satuan: 'm',
      hints: ['Bandingkan dua ketinggian yang sama-sama diukur dari tanah.', 'Pangkal tangga sudah berada ' + bak + ' m di atas tanah.', 'Lihat sketsa: garis putus-putus mendatar setinggi pangkal tangga.', 'Hitung ' + hA + ' − ' + bak + '.', ex('Contoh: jendela 40 m dan pangkal tangga 4 m, bedanya 36 m.')], salah: [{ v: hA, why: 'Tinggi truknya belum dikurangkan.' }, { v: hA + bak, why: 'Dikurangi, bukan ditambah. Truk membuat tangga mulai lebih tinggi.' }] },
    { id: 'LA', tanya: 'Truk berada ' + d + ' m dari gedung. Berapa meter jarak lurus dari pangkal tangga ke jendela A?', jawab: LA, satuan: 'm',
      hints: ['Jarak mendatar, beda tinggi, dan tangga membentuk segitiga siku-siku.', 'Tangga adalah sisi miringnya.', 'Lihat sketsa: sisi mendatarnya ' + d + ' m dan sisi tegaknya ' + vA + ' m.', 'Hitung √(' + d * d + ' + ' + vA * vA + ').', ex('Contoh: mendatar 11 m dan tegak 60 m: √(121 + 3.600) = 61 m.')], salah: [{ v: d + vA, why: 'Yang dijumlahkan kuadratnya, bukan panjang sisinya.' }, { v: d * d + vA * vA, why: 'Itu kuadratnya. Akarkan dulu.' }] },
    { id: 'LB', tanya: 'Jendela B tingginya ' + hB + ' m dari tanah. Dari truk yang sama, berapa meter jarak lurus dari pangkal tangga ke jendela B?', jawab: LB, satuan: 'm',
      hints: ['Caranya sama seperti jendela A, dalam dua langkah.', 'Cari dulu beda tinggi jendela B dan pangkal tangga: ' + hB + ' − ' + bak + '.', 'Lihat sketsa: sisi mendatarnya tetap ' + d + ' m.', 'Hitung √(' + d * d + ' + ' + vB * vB + ').', ex('Contoh: tinggi 63 m, pangkal tangga 3 m, mendatar 11 m: √(121 + 3.600) = 61 m.')], salah: [{ v: d + vB, why: 'Yang dijumlahkan kuadratnya, bukan panjang sisinya.' }, { v: d * d + vB * vB, why: 'Itu kuadratnya. Akarkan dulu.' }, { v: vB, why: 'Itu beda tingginya. Lanjutkan dengan teorema Pythagoras.' }] },
    { id: 'tangga', tanya: 'Regu ini punya aturan: tangga harus paling sedikit 1 m lebih panjang dari jarak ke jendela. Pilih satu tangga terpendek yang cukup untuk jendela A dan B.', jawab: tangga + ' m', satuan: '', pilihan: pil.map((x) => x + ' m'),
      hints: ['Satu tangga dipakai untuk kedua jendela, jadi pakai jarak yang lebih jauh.', 'Jarak yang lebih jauh ' + LB + ' m. Tambahkan 1 m.', 'Lihat sketsa: tangga ke jendela B lebih panjang.', 'Cari tangga terpendek yang panjangnya paling sedikit ' + LB + ' + 1 meter.', ex('Contoh: jarak terjauh 34 m, jadi perlu paling sedikit 35 m. Dari 32 m, 36 m, dan 40 m, pilih 36 m.')],
      salah: pil.filter((x) => x !== tangga).map((x) => ({ v: x + ' m', why: x < LB + 1 ? 'Tangga itu terlalu pendek untuk jendela B menurut aturan regu.' : 'Tangga itu cukup, tetapi ada yang lebih pendek dan masih cukup.' })) },
    { id: 'capai', tanya: 'Truk kedua membawa tangga ' + L2 + ' m dan berhenti ' + d2 + ' m dari gedung. Pangkal tangganya juga ' + bak + ' m dari tanah. Berapa meter tinggi titik di dinding yang dicapai ujung tangga, diukur dari tanah?', jawab: capai, satuan: 'm',
      hints: ['Sekarang tangganya diketahui dan tingginya dicari.', 'Tangga ' + L2 + ' m adalah sisi miring, dan ' + d2 + ' m adalah sisi mendatarnya.', 'Lihat sketsa: ada dua bagian tinggi, yaitu di atas pangkal tangga dan tinggi truk.', 'Hitung √(' + L2 * L2 + ' − ' + d2 * d2 + '), lalu tambahkan ' + bak + '.', ex('Contoh: tangga 61 m, jarak 11 m, pangkal 3 m: √(3.721 − 121) = 60, lalu 60 + 3 = 63 m.')], salah: [{ v: v2, why: 'Tinggi pangkal tangga ' + bak + ' m belum ditambahkan.' }, { v: L2 - d2 + bak, why: 'Yang dikurangkan kuadratnya, bukan panjang sisinya.' }, { v: L2 + bak, why: 'Tangganya miring, jadi tingginya kurang dari panjang tangga.' }] },
    { id: 'volume', tanya: 'Tangki air truk berbentuk tabung, diameter alasnya 14 dm dan panjangnya ' + p + ' dm. Berapa liter isinya bila penuh? Gunakan π = 22/7 dan 1 dm³ = 1 liter.', jawab: volume, satuan: 'liter',
      hints: ['Volume tabung = π × r × r × panjang.', 'Jari-jarinya setengah dari 14 dm.', 'Lihat gambar tangki: alasnya lingkaran.', 'Hitung 22/7 × 7 × 7 × ' + p + '.', ex('Contoh: jari-jari 7 dm, panjang 10 dm: 22/7 × 49 × 10 = 1.540 liter.')], salah: [{ v: 4 * volume, why: 'Jari-jari adalah setengah diameter.' }, { v: 44 * p, why: 'Itu luas selimutnya. Volume memakai r × r.' }, { v: 49 * p, why: 'Jangan lupa dikali π.' }] },
    { id: 'tahan', tanya: 'Air disemprotkan ' + debit + ' liter setiap menit. Berapa menit air di tangki penuh akan habis?', jawab: tahan, satuan: 'menit',
      hints: ['Waktu = isi tangki : air yang keluar setiap menit.', 'Isi tangkinya ' + fmtN(volume) + ' liter.', 'Lihat gambar tangki dan isinya.', 'Hitung ' + fmtN(volume) + ' : ' + debit + '.', ex('Contoh: 1.200 liter dengan 100 liter per menit habis dalam 12 menit.')], salah: [{ v: volume - debit, why: 'Dibagi, bukan dikurangi.' }] },
    { id: 'evakuasi', tanya: 'Ada ' + orang + ' orang yang turun satu per satu lewat tangga. Setiap orang perlu ' + per + ' menit. Berapa menit sampai semuanya turun?', jawab: orang * per, satuan: 'menit',
      hints: ['Mereka turun bergantian, jadi waktunya dijumlah.', 'Ada ' + orang + ' orang, masing-masing ' + per + ' menit.', 'Bayangkan garis waktu dengan ' + orang + ' bagian yang sama panjang.', 'Kalikan ' + orang + ' dengan ' + per + '.', ex('Contoh: 10 orang, masing-masing 4 menit: 40 menit.')], salah: [{ v: orang + per, why: 'Dikali, bukan ditambah.' }, { v: per, why: 'Itu untuk satu orang.' }] },
    { id: 'cukup', tanya: 'Air satu tangki harus cukup sampai semua orang turun. Apakah airnya cukup?', jawab: cukup ? 'Cukup' : 'Tidak cukup', satuan: '', pilihan: ['Cukup', 'Tidak cukup'],
      hints: ['Bandingkan dua waktu: lama air bertahan dan lama semua orang turun.', 'Air bertahan ' + tahan + ' menit.', 'Semua orang turun dalam ' + orang * per + ' menit.', 'Mana yang habis lebih dulu: airnya atau antreannya?', ex('Contoh: air bertahan 30 menit dan evakuasi 24 menit, jadi airnya masih ada saat semua sudah turun.')], salah: [{ v: cukup ? 'Tidak cukup' : 'Cukup', why: 'Bandingkan lagi ' + tahan + ' menit dan ' + orang * per + ' menit.' }] },
  ].map((l) => ({ ...l, salah: l.salah.filter((x) => x.v !== l.jawab) }));
}
/** Laporan regu satu paragraf. */
export function laporanPemadam(D: PemadamData): string {
  const W = D.orang * D.per;
  return 'Truk kami berhenti ' + D.d + ' m dari gedung, dengan pangkal tangga ' + D.bak + ' m di atas tanah. Dengan teorema Pythagoras, jarak ke jendela A (' + D.hA + ' m) adalah ' + D.LA + ' m dan ke jendela B (' + D.hB + ' m) adalah ' + D.LB +
    ' m. Karena tangga harus paling sedikit 1 m lebih panjang, kami memakai tangga ' + D.tangga + ' m. Truk kedua dengan tangga ' + D.L2 + ' m, ' + D.d2 + ' m dari gedung, bisa mencapai tinggi ' + D.capai + ' m. Tangki penuh berisi ' + fmtN(D.volume) + ' liter dan habis dalam ' + D.tahan +
    ' menit, sedangkan ' + D.orang + ' orang turun dalam ' + W + ' menit. ' + (cukupAir(D) ? 'Jadi air satu tangki cukup, dengan sisa waktu ' + (D.tahan - W) + ' menit.' : 'Jadi air satu tangki tidak cukup. Kami meminta truk tangki tambahan untuk ' + (W - D.tahan) + ' menit terakhir.');
}
