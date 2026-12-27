/* Alsyams Math Quest: level lanjutan Kota Pythagoras. Pecahan dan desimal negatif, mengubah rumus, membagi ruas garis, simetri bangun ruang,
   dan melukis segi beraturan. Bentuk soalnya sama dengan zona lain. */
import { pick, ri, shuffle, susun, susunP } from './acak.ts';
import type { InfoNode, NodeId, Soal, Visual } from './engine.ts';
import { fpb, kpk } from './pulau3.ts';
import { Z, dzT, par, pecZ, susunQ } from './pulau4.ts';
import { bagi, kali, minus, murni, plus, type Q } from './pulau4b.ts';

export type BidangBalok = 'tengahP' | 'tengahL' | 'tengahT' | 'diagonal' | 'geser' | 'miring';
export type VisualP6b =
  | { type: 'bidangBalok'; p: number; l: number; t: number; bidang: BidangBalok }
  /** Alas segi-n beraturan dengan garis simetrinya. */
  | { type: 'alasSimetri'; n: number; putar?: boolean }
  | { type: 'segiLingkaran'; n: number; jenis: 'pusat' | 'jangka' | 'lompat' | 'kali'; label?: string };

const akhir = (s: string) => 'Contoh: ' + s + ' Sekarang coba soalmu.';
const L = (baris: string[]): Visual => ({ type: 'langkahHitung', baris });

// ---------- Pecahan dan desimal negatif ----------
const kurung = (s: string) => (s.startsWith('−') ? '(' + s + ')' : s), pq = (q: Q) => pecZ(q[0], q[1]), sama = (a: Q, b: Q) => a[0] * b[1] === b[0] * a[1];
function genNegatif(): Soal {
  const r = Math.random();
  if (r < 0.3) {
    const tambah = Math.random() < 0.5, tanda = (q: Q, neg: boolean): Q => (neg ? [-q[0], q[1]] : q), s1 = Math.random() < 0.6, s2 = !s1 || Math.random() < 0.5, x = tanda(murni(2, 8), s1), y = tanda(murni(2, 8), s2), ans = tambah ? plus(x, y) : minus(x, y), k = kpk(x[1], y[1]);
    if (!ans[0] || k > 24 || x[1] === y[1] || sama(ans, x) || sama(ans, y)) return genNegatif();
    const e = pq(x) + (tambah ? ' + ' : ' − ') + kurung(pq(y)), a = (x[0] * k) / x[1], b = (y[0] * k) / y[1], lawan = tambah ? minus(x, y) : plus(x, y), asal: Q = [Math.abs(x[0]) + Math.abs(y[0]), x[1] + y[1]];
    return {
      node: 'b6n', kind: tambah ? 'tambahNeg' : 'kurangNeg', prompt: e + ' = ?', visual: null, answer: pq(ans),
      choices: susunQ(pq(ans), [{ v: pq([-ans[0], ans[1]]), why: 'Besarnya sudah tepat, tandanya terbalik. Bayangkan letaknya di garis bilangan.' }, lawan[0] ? { v: pq(lawan), why: tambah ? 'Menambah bilangan negatif berarti bergerak ke kiri. Periksa lagi arahnya.' : 'Mengurangi bilangan negatif sama dengan menambah lawannya. Periksa lagi arahnya.' } : null, { v: pq(asal), why: 'Pembilang dan penyebutnya tidak boleh langsung dijumlahkan.' }, { v: pq(plus(ans, [1, k])), why: 'Hampir. Hitung lagi pembilangnya.' }, { v: pq(plus(ans, [-1, k])), why: 'Hampir. Hitung lagi pembilangnya.' }]),
      hints: ['Samakan penyebutnya dulu, lalu hitung pembilangnya seperti bilangan bulat.', !tambah && y[0] < 0 ? 'Mengurangi bilangan negatif sama dengan menambah lawannya.' : tambah && y[0] < 0 ? 'Menambah bilangan negatif sama dengan mengurangi.' : 'Tanda negatif ikut pada pembilangnya.', 'Lihat langkah-langkah ini.', 'Pembilangnya dihitung: ' + Z(a) + (tambah ? ' + ' : ' − ') + par(b) + '. Penyebutnya tetap ' + k + '.', akhir('−1/2 + 1/10 = −5/10 + 1/10 = −4/10 = −2/5.')],
      hintVisual: L([e, '= ' + Z(a) + '/' + k + (tambah ? ' + ' : ' − ') + kurung(Z(b) + '/' + k)]),
    };
  }
  if (r < 0.55) {
    const kaliKah = Math.random() < 0.5, x0 = murni(2, 9), y0 = murni(2, 6), t = pick([[1, -1], [-1, 1], [-1, -1]]), x: Q = [t[0] * x0[0], x0[1]], y: Q = [t[1] * y0[0], y0[1]], mut = kaliKah ? kali(x0, y0) : bagi(x0, y0), tn = t[0] * t[1], ans: Q = [tn * mut[0], mut[1]], g = fpb(mut[0], mut[1]);
    if (mut[1] / g > 30 || sama(ans, x) || sama(ans, y) || sama(mut, [1, 1])) return genNegatif();
    const op = kaliKah ? ' × ' : ' : ', e = pq(x) + op + kurung(pq(y)), keliru = kaliKah ? bagi(x0, y0) : kali(x0, y0);
    return {
      node: 'b6n', kind: kaliKah ? 'kaliNeg' : 'bagiNeg', prompt: e + ' = ?', visual: null, answer: pq(ans),
      choices: susunQ(pq(ans), [{ v: pq([-ans[0], ans[1]]), why: tn < 0 ? 'Tandanya terbalik. Kedua tandanya berbeda, jadi hasilnya negatif.' : 'Tandanya terbalik. Kedua bilangannya negatif, jadi hasilnya positif.' }, { v: pq([tn * keliru[0], keliru[1]]), why: kaliKah ? 'Pecahan kedua dibalik. Itu cara membagi.' : 'Pembaginya belum dibalik. Itu hasil perkalian.' }, { v: pq([-tn * keliru[0], keliru[1]]), why: 'Tanda dan cara hitungnya perlu diperiksa lagi.' }, { v: pq([tn * (mut[0] / g + 1), mut[1] / g]), why: 'Hampir. Hitung lagi pembilangnya.' }]),
      hints: ['Tentukan tandanya dulu, baru hitung besarnya.', 'Tanda sama menghasilkan positif. Tanda berbeda menghasilkan negatif.', 'Lihat langkah-langkah ini.', (tn < 0 ? 'Hasilnya negatif. ' : 'Hasilnya positif. ') + (kaliKah ? 'Kalikan pembilang dengan pembilang, penyebut dengan penyebut.' : 'Balik pembaginya, lalu kalikan.'), akhir(kaliKah ? '−1/7 × 3/10 = −3/70.' : '−1/7 : 1/2 = −1/7 × 2 = −2/7.')],
      hintVisual: L([e, 'tanda: ' + (t[0] < 0 ? 'negatif' : 'positif') + op + (t[1] < 0 ? 'negatif' : 'positif'), 'besar: ' + pq(x0) + (kaliKah ? ' × ' + pq(y0) : ' × ' + y0[1] + '/' + y0[0])]),
    };
  }
  if (r < 0.78) {
    const kaliKah = Math.random() < 0.55, a = ri(2, 12), b = ri(2, 9), t = pick([[1, -1], [-1, 1], [-1, -1]]), tn = t[0] * t[1]; if (a % 10 === 0) return genNegatif();
    // kali: a/10 × b/10. bagi: (a·b)/10 : b/10 = a.
    const x = kaliKah ? dzT(t[0] * a, 1) : dzT(t[0] * a * b, 1), y = dzT(t[1] * b, 1), ans = kaliKah ? dzT(tn * a * b, 2) : Z(tn * a), e = x + (kaliKah ? ' × ' : ' : ') + kurung(y); if (ans === x || ans === y || (!kaliKah && a === b) || (!kaliKah && (a * b) % 10 === 0)) return genNegatif();
    const geser = (dp: number) => (kaliKah ? dzT(tn * a * b, dp) : dzT(tn * a * (dp === 1 ? 10 : 1), dp === 1 ? 0 : 1));
    return {
      node: 'b6n', kind: kaliKah ? 'kaliDesNeg' : 'bagiDesNeg', prompt: e + ' = ?', visual: null, answer: ans,
      choices: susunQ(ans, [{ v: kaliKah ? dzT(-tn * a * b, 2) : Z(-tn * a), why: tn < 0 ? 'Tandanya terbalik. Kedua tandanya berbeda, jadi hasilnya negatif.' : 'Tandanya terbalik. Kedua bilangannya negatif, jadi hasilnya positif.' }, { v: geser(1), why: kaliKah ? 'Letak komanya keliru. Persepuluh × persepuluh = perseratus.' : 'Letak komanya keliru. Kalikan kedua bilangan dengan 10 dulu.' }, { v: kaliKah ? dzT(tn * a * b, 3) : geser(2), why: kaliKah ? 'Letak komanya keliru. Persepuluh × persepuluh = perseratus.' : 'Letak komanya keliru. Kalikan kedua bilangan dengan 10 dulu.' }, { v: kaliKah ? dzT(tn * (a + b), 1) : Z(tn * (a + 1)), why: kaliKah ? 'Itu hasil penjumlahan. Soalnya perkalian.' : 'Hampir. Periksa dengan perkalian.' }]),
      hints: ['Tentukan tandanya dulu, baru hitung besarnya.', 'Tanda sama menghasilkan positif. Tanda berbeda menghasilkan negatif.', 'Lihat langkah-langkah ini.', (tn < 0 ? 'Hasilnya negatif. ' : 'Hasilnya positif. ') + (kaliKah ? 'Hitung ' + a + ' × ' + b + ', lalu letakkan komanya dua tempat dari kanan.' : 'Hitung ' + a * b + ' : ' + b + '.'), akhir(kaliKah ? '−1,5 × 0,3 = −0,45.' : '−4,5 : 0,3 = −45 : 3 = −15.')],
      hintVisual: L([e, 'tanda: ' + (t[0] < 0 ? 'negatif' : 'positif') + (kaliKah ? ' × ' : ' : ') + (t[1] < 0 ? 'negatif' : 'positif'), 'besar: ' + (kaliKah ? a + '/10 × ' + b + '/10' : a * b + ' : ' + b)]),
    };
  }
  if (r < 0.88) {
    const n = ri(3, 4), T = Array.from({ length: n }, () => (Math.random() < 0.6 ? -1 : 1)), neg = T.filter((x) => x < 0).length; if (neg < 2) return genNegatif();
    const nol = Math.random() < 0.12, F = T.map((x) => { const q = murni(2, 9); return kurung(Math.random() < 0.5 ? pq([x * q[0], q[1]]) : dzT(x * ri(1, 9), 1)); }), e = (F[0].startsWith('(') ? F[0].slice(1, -1) : F[0]) + ' × ' + F.slice(1).join(' × ') + (nol ? ' × 0' : ''), ans = nol ? 'Nol' : neg % 2 ? 'Negatif' : 'Positif';
    return {
      node: 'b6n', kind: 'tandaHasil', prompt: 'Tanpa menghitung, apa tanda hasil ' + e + '?', visual: null, answer: ans,
      choices: susunP({ v: ans, label: ans, why: null }, [['Negatif', nol ? 'Ada faktor 0, jadi hasilnya bukan negatif.' : 'Faktor negatifnya ada ' + neg + ', banyaknya genap.'], ['Positif', nol ? 'Ada faktor 0, jadi hasilnya bukan positif.' : 'Faktor negatifnya ada ' + neg + ', banyaknya ganjil.'], ['Nol', 'Tidak ada faktor 0 di sini.'], ['Tidak bisa ditentukan', 'Bisa. Cukup perhatikan tanda setiap faktornya.']].filter(([v]) => v !== ans).map(([v, why]) => ({ v, label: v, why }))),
      hints: ['Besarnya tidak perlu dihitung. Perhatikan tandanya saja.', 'Setiap dua faktor bertanda − saling menghapus.', 'Lihat cara memasangkan tanda ini.', nol ? 'Periksa faktor paling belakang. Apa akibatnya?' : 'Ada ' + neg + ' faktor bertanda −. Apakah semuanya mendapat pasangan?', akhir('(−1/2) × (−3) × (−5) punya tiga tanda −. Satu tidak berpasangan, jadi tandanya −.')],
      hintVisual: L(['(−) × (−) = (+)', '(+) × (−) = (−)']),
    };
  }
  const awal = -ri(2, 9) * 5, ubah = ri(1, 6) * 5 + pick([0, 0, 5]), jam = ri(2, 5), naik = Math.random() < 0.5, akh = awal + (naik ? 1 : -1) * ubah * jam; if (ubah % 10 === 0 || akh === 0 || akh === ubah * jam || akh > 200) return genNegatif();
  const A = dzT(akh, 1), C = ' °C'; if ([String(jam), dzT(ubah, 1), dzT(ubah * jam, 1)].includes(A)) return genNegatif();
  return {
    node: 'b6n', kind: 'suhuDes', prompt: 'Suhu ruang pendingin ' + dzT(awal, 1) + ' °C. Setiap jam suhunya ' + (naik ? 'naik ' : 'turun ') + dzT(ubah, 1) + ' °C. Berapa suhunya setelah ' + jam + ' jam?', visual: null, answer: A,
    choices: susunQ(A, [{ v: dzT(awal + (naik ? -1 : 1) * ubah * jam, 1), why: naik ? 'Suhunya naik, jadi bergerak ke arah positif.' : 'Suhunya turun, jadi bergerak ke arah negatif.' }, { v: dzT(-akh, 1), why: 'Besarnya sudah tepat, tandanya terbalik.' }, { v: dzT(awal + (naik ? 1 : -1) * ubah, 1), why: 'Itu suhu setelah 1 jam. Masih ada jam berikutnya.' }, { v: dzT((naik ? 1 : -1) * ubah * jam, 1), why: 'Itu besar perubahannya. Mulainya bukan dari 0.' }]).map((c) => ({ ...c, label: c.label + C })),
    hints: ['Hitung dulu perubahan seluruhnya selama ' + jam + ' jam.', 'Perubahannya ' + jam + ' × ' + dzT(ubah, 1) + '.', 'Lihat langkah-langkah ini.', 'Mulai dari ' + dzT(awal, 1) + ', lalu ' + (naik ? 'tambahkan ' : 'kurangi ') + jam + ' × ' + dzT(ubah, 1) + '.', akhir('mulai dari −10 °C, naik 0,5 °C per jam selama 4 jam. −10 + 2 = −8 °C.')],
    hintVisual: L([dzT(awal, 1) + (naik ? ' + ' : ' − ') + jam + ' × ' + dzT(ubah, 1), '= ' + dzT(awal, 1) + (naik ? ' + ' : ' − ') + dzT(ubah * jam, 1)]),
  };
}

// ---------- Mengubah rumus ----------
type Rumus = { r: string; cari: string; jawab: string; salah: [string, string][]; langkah: string[]; kata: string; ganti?: string };
const RUMUS: (() => Rumus)[] = [
  () => { const [a, b, c] = shuffle(['p', 'l', 't']); return { r: 'V = p × l × t', cari: a, jawab: 'V : (' + b + ' × ' + c + ')', salah: [['V : ' + b + ' × ' + c, 'Tanpa kurung, hasilnya dikali lagi dengan ' + c + '.'], ['V − ' + b + ' − ' + c, 'Kebalikan dari dikali adalah dibagi, bukan dikurangi.'], ['V × ' + b + ' × ' + c, 'Kebalikan dari dikali adalah dibagi.']], langkah: ['V = ' + a + ' × (' + b + ' × ' + c + ')', 'bagi kedua sisi dengan (' + b + ' × ' + c + ')'], kata: a + ' dikalikan dengan ' + b + ' dan ' + c + '. Lakukan kebalikannya.' }; },
  () => { const [a, b] = shuffle(['p', 'l']); return { r: 'K = 2 × (p + l)', cari: a, jawab: 'K : 2 − ' + b, salah: [['K − 2 × ' + b, 'Itu masih 2 × ' + a + '. Bagi lagi dengan 2.'], ['(K − ' + b + ') : 2', 'Bagi dengan 2 dulu, baru kurangi.'], ['K : 2 + ' + b, 'Kebalikan dari ditambah adalah dikurangi.']], langkah: ['K = 2 × (p + l)', 'K : 2 = p + l'], kata: 'Bagi dengan 2 dulu. Yang tersisa adalah p + l.' }; },
  () => ({ r: 'L = s²', cari: 's', jawab: '√L', salah: [['L : 2', 'Kuadrat berarti dikali dirinya sendiri, bukan dikali 2.'], ['L²', 'Kebalikan dari kuadrat adalah akar kuadrat.'], ['2 × L', 'Kebalikan dari kuadrat adalah akar kuadrat.']], langkah: ['L = s × s', 'kebalikan kuadrat adalah akar'], kata: 's dikuadratkan. Apa kebalikan dari kuadrat?' }),
  () => ({ r: 'V = s³', cari: 's', jawab: '³√V', salah: [['V : 3', 'Pangkat tiga berarti dipakai tiga kali dalam perkalian, bukan dikali 3.'], ['√V', 'Itu kebalikan dari kuadrat. Di sini pangkatnya tiga.'], ['V³', 'Kebalikan dari pangkat tiga adalah akar pangkat tiga.']], langkah: ['V = s × s × s', 'kebalikan pangkat tiga adalah akar pangkat tiga'], kata: 's dipangkatkan tiga. Apa kebalikannya?' }),
  () => ({ r: 'v = u + a × t', cari: 'a', jawab: '(v − u) : t', salah: [['v − u : t', 'Tanpa kurung, hanya u yang dibagi t.'], ['(v + u) : t', 'Kebalikan dari ditambah u adalah dikurangi u.'], ['t : (v − u)', 'Terbalik. Yang dibagi adalah v − u.']], langkah: ['v = u + a × t', 'v − u = a × t'], kata: 'Kurangi u dulu. Yang tersisa adalah a × t.' }),
  () => ({ r: 'v = u + a × t', cari: 'u', jawab: 'v − a × t', salah: [['v + a × t', 'Kebalikan dari ditambah adalah dikurangi.'], ['(v − a) × t', 'a dan t dikalikan dulu, baru dikurangkan.'], ['v : (a × t)', 'a × t ditambahkan, jadi kebalikannya dikurangi, bukan dibagi.']], langkah: ['v = u + (a × t)', 'pindahkan a × t dengan kebalikannya'], kata: 'a × t ditambahkan pada u. Lakukan kebalikannya.' }),
  () => ({ r: 'L = π × r²', cari: 'r', jawab: '√(L : π)', salah: [['√L : π', 'Bagi dengan π dulu, baru diakarkan.'], ['L : (2 × π)', 'Kuadrat dibatalkan dengan akar, bukan dengan dibagi 2.'], ['(L : π)²', 'Kebalikan dari kuadrat adalah akar kuadrat.']], langkah: ['L = π × r²', 'L : π = r²'], kata: 'Bagi dengan π dulu. Yang tersisa adalah r².' }),
  () => { const c = ri(2, 9); return { r: 'y = x² + ' + c, cari: 'x', jawab: '√(y − ' + c + ')', salah: [['√y − ' + c, 'Kurangi ' + c + ' dulu, baru diakarkan.'], ['√(y + ' + c + ')', 'Kebalikan dari ditambah ' + c + ' adalah dikurangi ' + c + '.'], ['(y − ' + c + ') : 2', 'Kuadrat dibatalkan dengan akar, bukan dengan dibagi 2.']], langkah: ['y = x² + ' + c, 'y − ' + c + ' = x²'], kata: 'Kurangi ' + c + ' dulu. Yang tersisa adalah x².' }; },
  () => { const c = ri(2, 9); return { r: 'y = ' + c + ' × x²', cari: 'x', jawab: '√(y : ' + c + ')', salah: [['√y : ' + c, 'Bagi dengan ' + c + ' dulu, baru diakarkan.'], ['y : ' + 2 * c, 'Kuadrat dibatalkan dengan akar, bukan dengan dibagi 2.'], ['√(y × ' + c + ')', 'Kebalikan dari dikali ' + c + ' adalah dibagi ' + c + '.']], langkah: ['y = ' + c + ' × x²', 'y : ' + c + ' = x²'], kata: 'Bagi dengan ' + c + ' dulu. Yang tersisa adalah x².' }; },
  () => { const [a, b] = shuffle(['a', 't']); return { r: 'L = a × t : 2', cari: a, jawab: '2 × L : ' + b, salah: [['L : 2 × ' + b, 'Kebalikan dari dibagi 2 adalah dikali 2. Lalu bagi dengan ' + b + '.'], ['2 × ' + b + ' : L', 'Terbalik. Yang dibagi adalah 2 × L.'], ['L × ' + b + ' : 2', 'Itu rumus semula. Lakukan kebalikannya.']], langkah: ['L = a × t : 2', '2 × L = a × t'], kata: 'Kalikan dengan 2 dulu. Yang tersisa adalah a × t.' }; },
  () => { const [a, b] = shuffle(['a', 'b']); return { r: 'c² = a² + b²', cari: a, jawab: '√(c² − ' + b + '²)', salah: [['c − ' + b, 'Akar dari selisih kuadrat tidak sama dengan selisihnya. Coba 5, 4, dan 3.'], ['√(c² + ' + b + '²)', 'Kebalikan dari ditambah ' + b + '² adalah dikurangi ' + b + '².'], ['c² − ' + b + '²', 'Itu masih ' + a + '². Akarkan sekali lagi.']], langkah: ['c² = a² + b²', 'c² − ' + b + '² = ' + a + '²'], kata: 'Kurangi ' + b + '² dulu. Yang tersisa adalah ' + a + '².' }; },
  () => ({ r: 'F = 1,8 × C + 32', cari: 'C', jawab: '(F − 32) : 1,8', salah: [['F : 1,8 − 32', 'Kurangi 32 dulu, karena 32 ditambahkan paling akhir.'], ['(F + 32) : 1,8', 'Kebalikan dari ditambah 32 adalah dikurangi 32.'], ['1,8 × (F − 32)', 'Kebalikan dari dikali 1,8 adalah dibagi 1,8.']], langkah: ['F = 1,8 × C + 32', 'F − 32 = 1,8 × C'], kata: '32 ditambahkan paling akhir, jadi dibatalkan paling dulu.' }),
];
function genRumus(): Soal {
  const r = Math.random();
  if (r < 0.48) {
    const R = pick(RUMUS)(), ans = R.cari + ' = ' + R.jawab, pos = R.jawab.includes('√') && R.r.includes('²');
    return {
      node: 'a6u', kind: 'ubahRumus', prompt: 'Dari rumus ' + R.r + ', manakah rumus untuk ' + R.cari + (pos ? ' yang positif' : '') + '?', visual: null, answer: ans,
      choices: susunP({ v: ans, label: ans, why: null }, R.salah.map(([v, why]) => ({ v: R.cari + ' = ' + v, label: R.cari + ' = ' + v, why }))),
      hints: ['Buat ' + R.cari + ' sendirian di satu sisi. Lakukan hal yang sama pada kedua sisi.', 'Batalkan operasinya dari yang dikerjakan paling akhir.', 'Lihat langkah-langkah ini.', R.kata, akhir('m = 4 × k² + 1. m − 1 = 4 × k², (m − 1) : 4 = k², jadi k = √((m − 1) : 4).')],
      hintVisual: L(R.langkah),
    };
  }
  if (r < 0.72) {
    const x = ri(2, 12), jenis = pick(['kali', 'tambah', 'kurang', 'tiga']), k = ri(2, 6), c = ri(1, 20);
    if (jenis === 'tiga') {
      const y = x ** 3; if (x > 6) return genRumus();
      return {
        node: 'a6u', kind: 'pakaiPangkatTiga', prompt: 'Pada rumus y = x³, berapa nilai x kalau y = ' + Z(y) + '?', visual: null, answer: x,
        choices: susun(x, [y % 3 === 0 ? { v: y / 3, why: 'Kebalikan dari pangkat tiga bukan dibagi 3.' } : { v: x + 3, why: 'Periksa: pangkatkan tiga bilangan itu.' }, { v: x * 3, why: 'Periksa: pangkatkan tiga bilangan itu. Hasilnya terlalu besar.' }, { v: x + 1, why: 'Hampir. ' + (x + 1) + '³ = ' + Z((x + 1) ** 3) + '.' }, { v: x - 1, why: 'Hampir. ' + (x - 1) + '³ = ' + Z((x - 1) ** 3) + '.' }]),
        hints: ['Kebalikan dari pangkat tiga adalah akar pangkat tiga.', 'Bilangan berapa yang dipakai tiga kali dalam perkalian supaya menjadi ' + Z(y) + '?', 'Lihat langkah-langkah ini.', 'Coba 2 × 2 × 2 dulu, lalu naikkan bilangannya sedikit demi sedikit.', akhir('x³ = 1.000. 10 × 10 × 10 = 1.000, jadi x = 10.')],
        hintVisual: L([Z(y) + ' = x × x × x', 'cari bilangan yang kembar tiga']),
      };
    }
    const kaliKah = jenis === 'kali', y = kaliKah ? k * x * x : jenis === 'tambah' ? x * x + c : x * x - c; if (y <= 1 || y === x) return genRumus();
    const rumus = kaliKah ? 'y = ' + k + ' × x²' : 'y = x² ' + (jenis === 'tambah' ? '+ ' : '− ') + c, balik = kaliKah ? ' : ' + k : jenis === 'tambah' ? ' − ' + c : ' + ' + c, akarY = Math.sqrt(y);
    return {
      node: 'a6u', kind: 'pakaiKuadrat', prompt: 'Pada rumus ' + rumus + ', berapa nilai x yang positif kalau y = ' + Z(y) + '?', visual: null, answer: x,
      choices: susun(x, [{ v: x * x, why: 'Itu x². Akarkan sekali lagi.' }, x % 2 === 0 ? { v: (x * x) / 2, why: 'Kebalikan dari kuadrat adalah akar, bukan dibagi 2.' } : null, Number.isInteger(akarY) ? { v: akarY, why: (kaliKah ? 'Bagi dengan ' + k : jenis === 'tambah' ? 'Kurangi ' + c : 'Tambahkan ' + c) + ' dulu, baru diakarkan.' } : null, { v: x + 1, why: 'Hampir. Masukkan ke rumusnya untuk memeriksa.' }, { v: x - 1, why: 'Hampir. Masukkan ke rumusnya untuk memeriksa.' }]),
      hints: ['Ganti y dengan ' + Z(y) + ', lalu kerjakan mundur.', kaliKah ? 'x² dikali ' + k + '. Batalkan perkalian itu dulu.' : c + (jenis === 'tambah' ? ' ditambahkan' : ' dikurangkan') + ' paling akhir. Batalkan itu dulu.', 'Lihat langkah-langkah ini.', 'Hitung ' + Z(y) + balik + '. Lalu cari bilangan yang kuadratnya sebesar itu.', akhir('y = 2 × x² dengan y = 800. 800 : 2 = 400, dan √400 = 20.')],
      hintVisual: L([Z(y) + ' = ' + rumus.slice(4), Z(y) + balik + ' = x²']),
    };
  }
  if (r < 0.88) {
    const c = ri(2, 9), k = pick([2, 3, 4, 5, 6].filter((z) => z !== c)), T = pick<[string, string, [string, string][]]>([
      ['y = ' + k + ' × x² + ' + c, 'Kurangi kedua sisi dengan ' + c, [['Bagi kedua sisi dengan ' + k, 'Boleh, tetapi ' + c + ' ikut terbagi dan rumusnya jadi rumit.'], ['Akarkan kedua sisi', 'Akar dari sebuah jumlah tidak bisa dipisah. Sendirikan x² dulu.'], ['Tambah kedua sisi dengan ' + c, 'Angka ' + c + ' malah menjadi ' + 2 * c + '.']]],
      ['y = (x + ' + c + ')²', 'Akarkan kedua sisi', [['Kurangi kedua sisi dengan ' + c, c + ' ada di dalam kurung yang dikuadratkan. Buka kuadratnya dulu.'], ['Bagi kedua sisi dengan 2', 'Kebalikan dari kuadrat bukan dibagi 2.'], ['Kuadratkan kedua sisi', 'Pangkatnya malah bertambah.']]],
      ['y = (x − ' + c + ') : ' + k, 'Kalikan kedua sisi dengan ' + k, [['Tambah kedua sisi dengan ' + c, c + ' masih ikut dibagi ' + k + '. Batalkan pembagiannya dulu.'], ['Bagi kedua sisi dengan ' + k, 'Kebalikan dari dibagi adalah dikali.'], ['Kurangi kedua sisi dengan ' + c, 'Kebalikan dari dikurangi adalah ditambah, dan itu bukan yang pertama.']]],
      ['y = √x − ' + c, 'Tambah kedua sisi dengan ' + c, [['Kuadratkan kedua sisi', 'Sendirikan √x dulu, baru dikuadratkan.'], ['Akarkan kedua sisi', 'Akarnya malah bertambah.'], ['Kurangi kedua sisi dengan ' + c, 'Angka ' + c + ' malah menjadi ' + 2 * c + '.']]],
    ]);
    return {
      node: 'a6u', kind: 'langkahRumus', prompt: 'Rumus ' + T[0] + ' akan diubah menjadi x = …. Langkah pertama mana yang paling tepat?', visual: null, answer: T[1],
      choices: susunP({ v: T[1], label: T[1], why: null }, T[2].map(([v, why]) => ({ v, label: v, why }))),
      hints: ['Bayangkan menghitung y dari x. Operasi apa yang dikerjakan paling akhir?', 'Yang dikerjakan paling akhir dibatalkan paling dulu, seperti melepas sepatu sebelum kaus kaki.', 'Lihat langkah-langkah ini.', 'Sebutkan operasi terakhirnya, lalu cari kebalikannya.', akhir('y = 7 × x − 1. Yang terakhir adalah dikurangi 1, jadi langkah pertamanya menambah 1.')],
      hintVisual: L(['urutan menghitung y: awal → akhir', 'urutan mencari x: akhir → awal']),
    };
  }
  const t = ri(2, 9), jatuh = Math.random() < 0.5, y = 5 * t * t;
  if (jatuh) return {
    node: 'a6u', kind: 'waktuJatuh', prompt: 'Benda yang jatuh menempuh kira-kira h = 5 × t² meter dalam t detik. Sebuah kelapa jatuh dari ketinggian ' + Z(y) + ' m. Berapa detik sampai ke tanah?', visual: null, answer: t,
    choices: susun(t, [{ v: t * t, why: 'Itu t². Akarkan sekali lagi.' }, { v: y / 5 - t, why: 'Setelah dibagi 5, hasilnya diakarkan, bukan dikurangi.' }, { v: t + 1, why: 'Hampir. Masukkan ke rumusnya untuk memeriksa.' }, { v: t - 1, why: 'Hampir. Masukkan ke rumusnya untuk memeriksa.' }], 4, { fmt: (v) => v + ' detik' }),
    hints: ['Ganti h dengan ' + Z(y) + ', lalu kerjakan mundur.', 't² dikali 5. Batalkan perkalian itu dulu.', 'Lihat langkah-langkah ini.', 'Hitung ' + Z(y) + ' : 5. Lalu cari bilangan yang kuadratnya sebesar itu.', akhir('h = 500. 500 : 5 = 100, dan √100 = 10 detik.')],
    hintVisual: L([Z(y) + ' = 5 × t²', Z(y) + ' : 5 = t²']),
  };
  const s = ri(3, 12), L6 = 6 * s * s;
  return {
    node: 'a6u', kind: 'rusukKubus', prompt: 'Luas permukaan kubus L = 6 × s². Sebuah kotak kado berbentuk kubus dibungkus tepat dengan ' + Z(L6) + ' cm² kertas. Berapa cm rusuknya?', visual: null, answer: s,
    choices: susun(s, [{ v: s * s, why: 'Itu s², luas satu sisinya. Akarkan sekali lagi.' }, { v: (s * s) / 2, why: 'Kebalikan dari kuadrat adalah akar, bukan dibagi 2.' }, { v: s + 1, why: 'Hampir. Masukkan ke rumusnya untuk memeriksa.' }, { v: s - 1, why: 'Hampir. Masukkan ke rumusnya untuk memeriksa.' }], 4, { fmt: (v) => v + ' cm' }),
    hints: ['Ganti L dengan ' + Z(L6) + ', lalu kerjakan mundur.', 'Kubus punya 6 sisi yang sama luas.', 'Lihat langkah-langkah ini.', 'Hitung ' + Z(L6) + ' : 6 untuk luas satu sisi. Lalu akarkan.', akhir('L = 2.400. 2.400 : 6 = 400, dan √400 = 20 cm.')],
    hintVisual: L([Z(L6) + ' = 6 × s²', Z(L6) + ' : 6 = s²']),
  };
}

// ---------- Membagi ruas garis ----------
const T2 = (p: number[]) => '(' + Z(p[0]) + ', ' + Z(p[1]) + ')';
function genRuas(): Soal {
  const r = Math.random(), titikP = (ans: number[], c: [number[], string][]) => susunP({ v: T2(ans), label: T2(ans), why: null }, [...c, [[ans[0] + 1, ans[1]], 'Hampir. Hitung lagi bilangan pertamanya.'], [[ans[0], ans[1] - 1], 'Hampir. Hitung lagi bilangan keduanya.'], [[ans[0] - 1, ans[1] + 1], 'Belum tepat. Hitung langkah mendatar dan tegaknya sendiri-sendiri.']].map((x) => ({ v: T2(x[0] as number[]), label: T2(x[0] as number[]), why: x[1] as string })));
  if (r < 0.62) {
    const m = ri(1, 4), n = ri(1, 4), d = [pick([-3, -2, -1, 1, 2, 3]), pick([-2, -1, 0, 1, 2])], A = [ri(-6, 6), ri(-6, 6)], S = m + n, B = [A[0] + S * d[0], A[1] + S * d[1]], P = [A[0] + m * d[0], A[1] + m * d[1]]; if (m === n || fpb(m, n) > 1 || B.some((x) => Math.abs(x) > 6) || S > 5 || (!P[0] && !P[1])) return genRuas();
    const P2 = [A[0] + n * d[0], A[1] + n * d[1]], ruas = [{ dari: A as [number, number], ke: B as [number, number] }], ujung = [{ x: A[0], y: A[1], n: 'A' }, { x: B[0], y: B[1], n: 'B' }], gb = (p = false): Visual => ({ type: 'kartesius6', maks: 6, ruas, titik: [...ujung, ...(p ? [{ x: P[0], y: P[1], n: 'P', hasil: true }] : [])] });
    if (r < 0.42) return {
      node: 'g6r', kind: 'titikRasio', prompt: 'Titik P membagi ruas AB dengan rasio AP : PB = ' + m + ' : ' + n + '. Di mana letak P?', visual: gb(), answer: T2(P),
      choices: titikP(P, [[P2, 'Itu untuk rasio ' + n + ' : ' + m + '. Mulai menghitung dari A.'], [[m * d[0], m * d[1]], 'Itu besar langkahnya. Tambahkan pada letak A.'], [[P[1], P[0]], 'Bilangan pertama untuk arah mendatar, bilangan kedua untuk arah tegak.']]),
      hints: ['Bagi AB menjadi ' + S + ' bagian yang sama panjang.', 'P terletak ' + m + ' bagian dari A.', 'Lihat langkah-langkah ini.', 'Satu bagian: mendatar ' + Z(d[0]) + ', tegak ' + Z(d[1]) + '. Lakukan ' + m + ' kali mulai dari A.', akhir('A(0, 0), B(10, 20), rasio 1 : 4. Satu bagian (2, 4), jadi P(2, 4).')],
      hintVisual: L(['mendatar: ' + Z(B[0] - A[0]) + ' : ' + S, 'tegak: ' + Z(B[1] - A[1]) + ' : ' + S, 'mulai dari A' + T2(A)]),
    };
    const R = (a: number, b: number) => a + ' : ' + b;
    return {
      node: 'g6r', kind: 'rasioTitik', prompt: 'Titik P terletak pada ruas AB. Berapa rasio AP : PB?', visual: gb(true), answer: R(m, n),
      choices: susunP({ v: R(m, n), label: R(m, n), why: null }, [[R(n, m), 'Terbalik. AP disebut lebih dulu.'], [R(m, S), 'Pembandingnya PB, bukan seluruh AB.'], [R(n, S), 'Itu PB dibanding seluruh AB.'], ['1 : 1', 'P bukan titik tengah AB.'], [R(S, n), 'Itu seluruh AB dibanding PB.']].map(([v, why]) => ({ v, label: v, why }))),
      hints: ['Hitung langkah mendatar dari A ke P dan dari P ke B.', 'Bandingkan keduanya, lalu sederhanakan.', 'Lihat langkah-langkah ini.', 'A ke P: ' + Math.abs(m * d[0]) + ' langkah mendatar. P ke B: ' + Math.abs(n * d[0]) + ' langkah.', akhir('A ke P 10 langkah, P ke B 70 langkah. Rasionya 10 : 70 = 1 : 7.')],
      hintVisual: L(['A' + T2(A) + ' ke P' + T2(P), 'P' + T2(P) + ' ke B' + T2(B)]),
    };
  }
  const A = [ri(-9, 9), ri(-9, 9)], d = [pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]), pick([-6, -5, -4, -3, -2, 1, 2, 3, 4, 5])], M = [A[0] + d[0], A[1] + d[1]], B = [M[0] + d[0], M[1] + d[1]];
  if (r < 0.82) return {
    node: 'g6r', kind: 'titikTengahAB', prompt: 'Di mana titik tengah ruas dari A' + T2(A) + ' ke B' + T2(B) + '?', visual: null, answer: T2(M),
    choices: titikP(M, [[[A[0] + B[0], A[1] + B[1]], 'Itu jumlahnya. Bagi lagi dengan 2.'], [d, 'Itu setengah jaraknya. Tambahkan pada letak A.'], [[B[0] - A[0], B[1] - A[1]], 'Itu selisihnya. Yang dicari letak titik tengahnya.']]),
    hints: ['Titik tengah berjarak sama dari A dan B.', 'Cari rata-rata bilangan pertama, lalu rata-rata bilangan kedua.', 'Lihat langkah-langkah ini.', 'Hitung (' + Z(A[0]) + ' + ' + par(B[0]) + ') : 2 dan (' + Z(A[1]) + ' + ' + par(B[1]) + ') : 2.', akhir('(0, 10) dan (40, 30). Tengahnya (20, 20).')],
    hintVisual: L(['pertama: (' + Z(A[0]) + ' + ' + par(B[0]) + ') : 2', 'kedua: (' + Z(A[1]) + ' + ' + par(B[1]) + ') : 2']),
  };
  return {
    node: 'g6r', kind: 'ujungLain', prompt: 'M' + T2(M) + ' adalah titik tengah ruas AB. Titik A ada di ' + T2(A) + '. Di mana titik B?', visual: null, answer: T2(B),
    choices: titikP(B, [[[A[0] - d[0], A[1] - d[1]], 'Arahnya terbalik. B ada di seberang M, bukan di belakang A.'], [d, 'Itu langkah dari A ke M. Lanjutkan langkah yang sama dari M.'], [[M[0] + A[0], M[1] + A[1]], 'Letaknya tidak dijumlahkan. Hitung langkah dari A ke M dulu.']]),
    hints: ['Langkah dari A ke M sama dengan langkah dari M ke B.', 'Dari A ke M: mendatar ' + Z(d[0]) + ', tegak ' + Z(d[1]) + '.', 'Lihat langkah-langkah ini.', 'Mulai dari M' + T2(M) + ', lalu ulangi langkah yang sama.', akhir('A(0, 0) dan M(20, 30). Langkahnya (20, 30), jadi B(40, 60).')],
    hintVisual: L(['A' + T2(A) + ' ke M' + T2(M), 'ulangi langkah itu dari M']),
  };
}

// ---------- Simetri bangun ruang ----------
const SEGI: Record<number, string> = { 3: 'segitiga sama sisi', 4: 'persegi', 5: 'segi lima beraturan', 6: 'segi enam beraturan', 7: 'segi tujuh beraturan', 8: 'segi delapan beraturan', 9: 'segi sembilan beraturan', 10: 'segi sepuluh beraturan', 12: 'segi dua belas beraturan' };
const SIMETRIS: BidangBalok[] = ['tengahP', 'tengahL', 'tengahT'];
const W_BIDANG: Record<string, string> = { diagonal: 'Kedua bagiannya sama besar, tetapi tidak saling mencerminkan. Alasnya bukan persegi.', geser: 'Kedua bagiannya tidak sama besar.', miring: 'Bidangnya miring. Kedua bagiannya tidak saling mencerminkan.' };
function genSimetri(): Soal {
  const r = Math.random();
  if (r < 0.3) {
    const prisma = Math.random() < 0.5, n = prisma ? pick([3, 5, 6, 7, 8]) : pick([4, 5, 6, 7, 8]), ans = prisma ? n + 1 : n;
    return {
      node: 'g6s', kind: prisma ? 'bidangPrisma' : 'bidangLimas', prompt: prisma ? 'Sebuah prisma tegak beralas ' + SEGI[n] + '. Berapa banyak bidang simetrinya?' : 'Sebuah limas tegak beralas ' + SEGI[n] + '. Berapa banyak bidang simetrinya?', visual: null, answer: ans,
      choices: susun(ans, [prisma ? { v: n, why: 'Masih ada satu lagi: bidang mendatar yang memotong prisma tepat di tengah tingginya.' } : { v: n + 1, why: 'Limas tidak punya bidang simetri mendatar, karena puncaknya hanya di satu ujung.' }, { v: 2 * n, why: 'Garis simetri alasnya ada ' + n + ', bukan ' + 2 * n + '.' }, { v: n + 2, why: 'Itu banyak sisi prismanya. Hitung bidang simetrinya.' }, { v: 1, why: 'Masih ada yang lain. Mulai dari garis simetri alasnya.' }].filter((c) => prisma || c.v !== n + 2)),
      hints: ['Bidang simetri membelah bangun menjadi dua bagian yang saling mencerminkan.', 'Setiap garis simetri alas menjadi satu bidang simetri tegak.', 'Lihat garis simetri alasnya.', prisma ? 'Hitung garis simetri alasnya. Lalu pikirkan: apakah prisma juga bisa dipotong mendatar tepat di tengah?' : 'Hitung garis simetri alasnya. Lalu pikirkan: apakah limas bisa dipotong mendatar menjadi dua bagian kembar?', akhir(prisma ? 'prisma beralas segi sepuluh beraturan punya 10 bidang tegak dan 1 mendatar, jadi 11.' : 'limas beralas segi sepuluh beraturan punya 10 bidang tegak, dan tidak ada yang mendatar.')],
      hintVisual: { type: 'alasSimetri', n },
    };
  }
  if (r < 0.55) {
    const bukan = Math.random() < 0.4, p = ri(8, 10), l = ri(4, 6), t = ri(4, 6); if (l === t) return genSimetri();
    const G = (b: BidangBalok): Visual => ({ type: 'bidangBalok', p, l, t, bidang: b }), salah: BidangBalok[] = ['diagonal', 'geser', 'miring'], ans = bukan ? pick(salah) : pick(SIMETRIS), lain = bukan ? SIMETRIS : salah;
    // Labelnya mengikuti urutan setelah diacak, supaya nomor tidak membocorkan kunci.
    const pil = susunP({ v: ans, label: ans, why: null, gambar: G(ans) }, lain.map((b) => ({ v: b, label: b, why: bukan ? 'Bidang ini membelah balok menjadi dua bagian yang saling mencerminkan.' : W_BIDANG[b], gambar: G(b) }))).map((c, i) => ({ ...c, label: 'Gambar ' + (i + 1) }));
    return {
      node: 'g6s', kind: bukan ? 'bukanBidang' : 'pilihBidang', prompt: bukan ? 'Balok ini panjang, lebar, dan tingginya berbeda. Bidang mana yang bukan bidang simetrinya?' : 'Balok ini panjang, lebar, dan tingginya berbeda. Bidang mana yang merupakan bidang simetrinya?', visual: null, answer: ans, choices: pil,
      hints: ['Bayangkan bidang itu sebagai cermin.', 'Bagian di depan cermin harus bertumpuk tepat dengan bayangannya.', 'Lihat garis simetri persegi panjang. Hanya yang lewat tengah sisi, bukan diagonalnya.', 'Cari bidang yang sejajar dengan salah satu sisi dan lewat tepat di tengah.' + (bukan ? ' Yang ditanya kebalikannya.' : ''), akhir('memotong sepotong tahu tepat di tengah panjangnya memberi dua bagian yang saling mencerminkan.')],
      hintVisual: { type: 'alasSimetri', n: 2 },
    };
  }
  if (r < 0.8) {
    const n = pick([3, 4, 5, 6, 8, 9, 10, 12]), sudut = Math.random() < 0.45, limas = Math.random() < 0.5, ans = sudut ? 360 / n : n, b = (limas ? 'limas tegak' : 'prisma tegak') + ' beralas ' + SEGI[n], sumbu = limas ? 'garis dari puncak ke pusat alas' : 'garis yang menghubungkan pusat kedua alasnya'; if (sudut && 360 / n === n) return genSimetri();
    return {
      node: 'g6s', kind: sudut ? 'sudutPutar' : 'tingkatPutar', prompt: 'Sebuah ' + b + ' diputar mengelilingi ' + sumbu + (sudut ? '. Berapa derajat putaran terkecil supaya tampak sama seperti semula?' : '. Dalam satu putaran penuh, berapa kali ia tampak sama seperti semula?'), visual: null, answer: ans,
      choices: susun(ans, sudut ? [{ v: 180 / n, why: 'Satu putaran penuh 360°, bukan 180°.' }, { v: 180 - 360 / n, why: 'Itu sudut dalam alasnya, bukan sudut putarnya.' }, { v: 360, why: 'Itu satu putaran penuh. Sebelumnya bangun ini sudah tampak sama.' }, { v: 720 / n, why: 'Ada putaran yang lebih kecil dari itu.' }] : [{ v: 2 * n, why: 'Sisi alasnya ada ' + n + '. Setiap sisi mendapat satu giliran.' }, { v: 1, why: 'Bangun ini sudah tampak sama sebelum putarannya penuh.' }, { v: n + 1, why: 'Putaran penuh dan posisi awal dihitung satu kali saja.' }, { v: n - 1, why: 'Posisi setelah satu putaran penuh juga dihitung.' }], 4, sudut ? { max: 360, fmt: (v) => String(v).replace('.', ',') + '°' } : { fmt: (v) => v + ' kali' }),
      hints: ['Perhatikan alasnya saja. Alas itu ikut berputar.', 'Alasnya punya ' + n + ' sisi yang sama panjang.', 'Lihat alasnya dari atas.', sudut ? 'Bagi 360° sama rata untuk ' + n + ' sisi.' : 'Setiap kali sebuah sisi menempati tempat sisi sebelahnya, bangunnya tampak sama.', akhir(sudut ? 'alas segi dua puluh beraturan: 360 : 20 = 18°.' : 'alas segi dua puluh beraturan tampak sama 20 kali.')],
      hintVisual: { type: 'alasSimetri', n, putar: true },
    };
  }
  const T = pick<[string, string, [string, string][], number]>([
    ['Berapa banyak bidang simetri sebuah tabung?', 'Tak terhingga', [['1', 'Itu hanya bidang mendatarnya. Bidang tegak lewat pusat alas juga bisa.'], ['2', 'Alasnya lingkaran. Berapa garis tengah yang bisa ditarik?'], ['Tidak ada', 'Potong tepat lewat pusat kedua alasnya. Kedua bagiannya kembar.']], 0],
    ['Berapa banyak bidang simetri sebuah kerucut tegak?', 'Tak terhingga', [['1', 'Coba putar bidangnya sedikit. Kedua bagiannya tetap kembar.'], ['2', 'Alasnya lingkaran. Berapa garis tengah yang bisa ditarik?'], ['Tidak ada', 'Potong lewat puncak dan pusat alasnya. Kedua bagiannya kembar.']], 0],
    ['Balok dengan panjang, lebar, dan tinggi berbeda punya berapa bidang simetri?', '3', [['6', 'Bidang diagonalnya tidak termasuk, karena sisinya bukan persegi.'], ['9', 'Itu untuk kubus. Pada balok ini bidang diagonalnya tidak termasuk.'], ['1', 'Bisa dipotong di tengah panjang, tengah lebar, dan tengah tinggi.']], 2],
    ['Kubus punya berapa bidang simetri?', '9', [['3', 'Itu yang sejajar sisi. Masih ada bidang diagonal, karena semua sisinya persegi.'], ['6', 'Itu bidang diagonalnya. Masih ada yang sejajar sisi.'], ['12', 'Itu banyak rusuknya. Hitung bidang simetrinya.']], 4],
    ['Bidang yang memotong bola lewat pusatnya selalu …', 'membelah bola menjadi dua bagian yang saling mencerminkan', [['membelah bola menjadi dua bagian yang berbeda', 'Lewat pusat, kedua bagiannya selalu sama.'], ['hanya simetris kalau bidangnya tegak', 'Bola tampak sama dari segala arah.'], ['hanya simetris kalau bidangnya mendatar', 'Bola tampak sama dari segala arah.']], 0],
  ]);
  return {
    node: 'g6s', kind: 'simetriRuang', prompt: T[0], visual: null, answer: T[1],
    choices: susunP({ v: T[1], label: T[1], why: null }, T[2].map(([v, why]) => ({ v, label: v, why }))),
    hints: ['Bidang simetri membelah bangun menjadi dua bagian yang saling mencerminkan.', 'Coba bayangkan memotong bangunnya dari berbagai arah.', T[3] ? 'Lihat garis simetri salah satu sisinya.' : 'Lihat garis tengah lingkaran ini. Bisakah ditambah lagi?', T[3] ? 'Hitung bidang yang sejajar sisi dulu. Lalu periksa apakah bidang diagonalnya juga berhasil.' : 'Putar bidangnya sedikit. Apakah kedua bagiannya masih kembar?', akhir('limas beralas segi sepuluh beraturan punya 10 bidang simetri.')],
    hintVisual: { type: 'alasSimetri', n: T[3] },
  };
}

// ---------- Melukis segi beraturan ----------
const NAMA: Record<number, string> = { 3: 'segitiga sama sisi', 4: 'persegi', 5: 'segi lima', 6: 'segi enam', 8: 'segi delapan', 9: 'segi sembilan', 10: 'segi sepuluh', 12: 'segi dua belas' };
function genSegi(): Soal {
  const r = Math.random();
  if (r < 0.4) {
    const n = pick([3, 4, 5, 6, 8, 9, 10, 12]), balik = r < 0.17, ans = balik ? n : 360 / n, nm = NAMA[n] + (n > 4 ? ' beraturan' : '');
    return {
      node: 'g6j', kind: balik ? 'banyakSisi' : 'sudutPusat', prompt: balik ? 'Sebuah segi beraturan dilukis di dalam lingkaran. Sudut pusat antara dua titik sudut yang bersebelahan ' + 360 / n + '°. Berapa banyak sisinya?' : 'Kamu akan melukis ' + nm + ' di dalam lingkaran. Berapa derajat sudut pusat antara dua titik sudut yang bersebelahan?', visual: null, answer: ans,
      choices: susun(ans, balik ? [{ v: 180 / (360 / n), why: 'Satu putaran penuh 360°, bukan 180°.' }, { v: 2 * n, why: 'Itu kalau sudut pusatnya setengahnya.' }, { v: n + 2, why: 'Periksa: ' + (n + 2) + ' × ' + 360 / n + ' lebih dari 360.' }, { v: n - 1, why: 'Periksa: ' + (n - 1) + ' × ' + 360 / n + ' kurang dari 360.' }] : [{ v: 180 - 360 / n, why: 'Itu sudut dalam bangunnya. Yang ditanya sudut di pusat lingkaran.' }, { v: 180 / n, why: 'Satu putaran penuh 360°, bukan 180°.' }, { v: 720 / n, why: 'Itu dua kali sudut yang diperlukan.' }, { v: 360 / n + 10, why: 'Periksa: kalikan dengan ' + n + '. Hasilnya harus 360.' }], 4, balik ? {} : { max: 360, fmt: (v) => v + '°' }),
      hints: ['Satu putaran penuh di pusat lingkaran 360°.', balik ? 'Berapa kali ' + 360 / n + '° muat dalam satu putaran penuh?' : 'Titik sudutnya membagi putaran itu menjadi ' + n + ' bagian sama besar.', balik ? 'Lihat satu bagian ini. Berapa bagian yang mengisi seluruh lingkaran?' : 'Lihat satu bagian ini.', balik ? 'Hitung 360 : ' + 360 / n + '.' : 'Hitung 360 : ' + n + '.', akhir(balik ? 'sudut pusat 18°. 360 : 18 = 20 sisi.' : 'segi dua puluh beraturan. 360 : 20 = 18°.')],
      hintVisual: { type: 'segiLingkaran', n, jenis: 'pusat', label: balik ? 360 / n + '°' : '?' },
    };
  }
  if (r < 0.62) {
    const R = ri(3, 15), jenis = pick(['sisi', 'keliling', 'balik']), ans = jenis === 'sisi' ? R : jenis === 'keliling' ? 6 * R : R, c = (v: number, why: string) => ({ v, why });
    return {
      node: 'g6j', kind: jenis === 'sisi' ? 'sisiSegiEnam' : jenis === 'keliling' ? 'kelilingSegiEnam' : 'jariSegiEnam', prompt: jenis === 'balik' ? 'Segi enam beraturan dengan keliling ' + 6 * R + ' cm dilukis di dalam lingkaran. Berapa cm jangkanya dibuka untuk melukis lingkaran itu?' : 'Lingkaran dilukis dengan bukaan jangka ' + R + ' cm. Dengan bukaan yang sama, kelilingnya ditandai berturut-turut sampai menjadi segi enam. Berapa cm ' + (jenis === 'sisi' ? 'panjang satu sisinya?' : 'keliling segi enamnya?'), visual: null, answer: ans,
      choices: susun(ans, jenis === 'keliling' ? [c(3 * R, 'Segi enam punya 6 sisi, bukan 3.'), c(12 * R, 'Sisinya sama dengan jari-jari, bukan dengan garis tengah.'), c(R, 'Itu panjang satu sisinya.'), c(5 * R, 'Kurang satu sisi.')] : jenis === 'sisi' ? [c(2 * R, 'Itu garis tengah lingkarannya.'), c(6 * R, 'Itu keliling segi enamnya.'), c(R + 1, 'Bukaan jangkanya tidak berubah, jadi panjangnya juga tidak.'), c(R - 1, 'Bukaan jangkanya tidak berubah, jadi panjangnya juga tidak.')] : [c(2 * R, 'Itu garis tengah lingkarannya. Bukaan jangka adalah jari-jarinya.'), c(3 * R, 'Itu setengah kelilingnya.'), c(6 * R, 'Itu kelilingnya. Bagi menjadi 6 sisi.'), c(R + 1, 'Periksa: kalikan dengan 6.')], 4, { fmt: (v) => v + ' cm' }),
      hints: ['Bukaan jangka sama dengan jari-jari lingkaran.', 'Enam segitiga di dalamnya semuanya sama sisi.', 'Lihat lukisan ini. Sisi segi enam sama panjang dengan jari-jarinya.', jenis === 'keliling' ? 'Ada 6 sisi yang masing-masing sama dengan jari-jarinya.' : jenis === 'sisi' ? 'Jarak dua tanda yang bersebelahan sama dengan bukaan jangkanya.' : 'Hitung ' + 6 * R + ' : 6 untuk satu sisi. Lalu bandingkan dengan jari-jarinya.', akhir('jari-jari 20 cm. Sisinya 20 cm dan kelilingnya 120 cm.')],
      hintVisual: { type: 'segiLingkaran', n: 6, jenis: 'jangka' },
    };
  }
  if (r < 0.8) {
    const P: [number, number][] = [[45, 30], [60, 45], [90, 60], [90, 45], [90, 30], [60, 15], [45, 15]], [a, b] = pick(P), S = a + b, lbl = ([x, y]: [number, number]) => x + '° dan ' + y + '°', lain = shuffle(P.filter(([x, y]) => x + y !== S)).slice(0, 3);
    return {
      node: 'g6j', kind: 'gabungSudut', prompt: 'Sudut ' + S + '° bisa dilukis dengan menyambung dua sudut. Yang mana?', visual: null, answer: lbl([a, b]),
      choices: susunP({ v: lbl([a, b]), label: lbl([a, b]), why: null }, lain.map(([x, y]) => ({ v: lbl([x, y]), label: lbl([x, y]), why: 'Itu ' + (x + y) + '°.' }))),
      hints: ['Dua sudut yang disambung besarnya dijumlahkan.', 'Sudut 60° dari segitiga sama sisi, 90° dari garis tegak lurus. Yang lain dari garis bagi.', 'Lihat langkah-langkah ini.', 'Jumlahkan setiap pilihan. Cari yang jumlahnya ' + S + '.', akhir('sudut 165° = 120° + 45°.')],
      hintVisual: L(['60° : 2 = 30°, lalu 30° : 2 = 15°', '90° : 2 = 45°']),
    };
  }
  const T = pick<[string, string, [string, string][], number, 'pusat' | 'jangka' | 'lompat' | 'kali']>([
    ['Enam titik ditandai sama jauh di lingkaran. Titik ke-1, ke-3, dan ke-5 dihubungkan. Bangun apa yang terbentuk?', 'Segitiga sama sisi', [['Segitiga siku-siku', 'Jarak antartitiknya sama, jadi ketiga sisinya sama panjang.'], ['Segi enam beraturan', 'Itu kalau keenam titiknya dihubungkan.'], ['Persegi', 'Titik yang dihubungkan hanya tiga.']], 6, 'lompat'],
    ['Dua garis tengah lingkaran dilukis saling tegak lurus. Keempat ujungnya dihubungkan. Bangun apa yang terbentuk?', 'Persegi', [['Persegi panjang yang bukan persegi', 'Kedua diagonalnya tegak lurus dan sama panjang, jadi semua sisinya sama.'], ['Segi delapan beraturan', 'Ujungnya baru empat.'], ['Segitiga sama sisi', 'Ujungnya ada empat, bukan tiga.']], 4, 'pusat'],
    ['Persegi sudah dilukis di dalam lingkaran. Bagaimana cara tercepat menjadikannya segi delapan beraturan?', 'Lukis garis sumbu setiap sisi sampai memotong lingkaran', [['Tandai lingkaran dengan bukaan jangka sebesar jari-jari', 'Itu menghasilkan segi enam.'], ['Bagi setiap sisi persegi menjadi dua, lalu hubungkan titik tengahnya', 'Titik tengahnya tidak terletak pada lingkaran, dan hasilnya persegi lagi.'], ['Lukis persegi lain yang lebih besar', 'Titik sudut barunya harus ada di lingkaran yang sama.']], 4, 'kali'],
    ['Mengapa bukaan jangka sebesar jari-jari selalu tepat menghasilkan segi enam?', 'Di dalamnya terbentuk enam segitiga sama sisi', [['Karena keliling lingkaran tepat 6 kali jari-jari', 'Kelilingnya kira-kira 6,28 kali jari-jari. Yang tepat 6 kali adalah keliling segi enamnya.'], ['Karena jangka hanya bisa menandai enam kali', 'Dengan bukaan lain, banyak tandanya berbeda.'], ['Hanya kebetulan untuk lingkaran kecil', 'Berlaku untuk lingkaran sebesar apa pun.']], 6, 'jangka'],
    ['Dari segi enam beraturan di dalam lingkaran, bangun apa yang mudah dilukis dengan membagi dua setiap busurnya?', 'Segi dua belas beraturan', [['Segi delapan beraturan', 'Enam busur dibagi dua menjadi dua belas busur.'], ['Segi sembilan beraturan', 'Setiap busur menjadi dua, jadi banyaknya berlipat dua.'], ['Segi tujuh beraturan', 'Semua busur dibagi, bukan hanya satu.']], 6, 'kali'],
    ['Apa langkah pertama melukis segi enam beraturan dengan jangka?', 'Lukis lingkaran', [['Ukur enam sudut dengan busur derajat', 'Dengan jangka, sudutnya tidak perlu diukur.'], ['Gambar enam garis sembarang', 'Sisi-sisinya harus sama panjang. Mulai dari bangun yang semua titiknya berjarak sama dari pusat.'], ['Lukis persegi', 'Persegi membagi putaran menjadi empat, bukan enam.']], 6, 'jangka'],
  ]);
  return {
    node: 'g6j', kind: 'caraSegi', prompt: T[0], visual: null, answer: T[1],
    choices: susunP({ v: T[1], label: T[1], why: null }, shuffle(T[2]).map(([v, why]) => ({ v, label: v, why }))),
    hints: ['Ambil jangka dan kertas. Coba lukis dulu.', 'Semua titik sudut segi beraturan berjarak sama dari pusat lingkarannya.', 'Lihat lukisan ini.', 'Hitung banyak titik yang ada pada lingkaran, lalu lihat jaraknya satu sama lain.', akhir('garis bagi membelah sebuah busur menjadi dua busur yang sama panjang.')],
    hintVisual: { type: 'segiLingkaran', n: T[3], jenis: T[4] },
  };
}

const N = (id: NodeId, zona: InfoNode['zona'], title: string, short: string, gen: () => Soal, cp: string, bisa: string, rumah: string): InfoNode => ({ id, zona, title, short, gen, bonus: true, cp, bisa, rumah });
export const NODES6B: InfoNode[] = [
  N('b6n', 'bilangan6', 'Pecahan dan desimal negatif', '−1/2', genNegatif, 'Operasi pecahan dan desimal bertanda, pengayaan', 'Menjumlahkan, mengurangi, mengali, dan membagi pecahan dan desimal negatif', 'Cari suhu di dalam pembeku kulkas. Berapa suhunya kalau naik 0,5 °C setiap jam selama 3 jam?'),
  N('a6u', 'aljabar6', 'Mengubah rumus', 'Ubah rumus', genRumus, 'Mengubah subjek rumus, termasuk kuadrat dan akar, pengayaan', 'Mengubah rumus supaya besaran yang dicari berdiri sendiri, juga kalau ada kuadrat', 'Ukur luas sebuah ubin persegi, lalu cari panjang sisinya dari luas itu. Cocokkan dengan penggaris.'),
  N('g6r', 'geo6', 'Membagi ruas garis', 'Bagi ruas', genRuas, 'Titik yang membagi ruas garis pada bidang Kartesius, pengayaan', 'Mencari titik tengah dan titik yang membagi ruas garis dengan rasio tertentu', 'Buka peta di ponsel. Cari tempat tepat di tengah antara rumah dan sekolah.'),
  N('g6s', 'geo6', 'Simetri bangun ruang', 'Simetri 3D', genSimetri, 'Simetri cermin dan putar bangun ruang, pengayaan', 'Mencari bidang simetri dan simetri putar prisma, limas, dan bangun ruang lain', 'Potong tahu atau agar-agar berbentuk balok dengan tiga cara yang membuat kedua bagiannya saling mencerminkan.'),
  N('g6j', 'geo6', 'Melukis segi beraturan', 'Segi jangka', genSegi, 'Melukis segi banyak beraturan di dalam lingkaran, pengayaan', 'Melukis segi enam, persegi, dan segi delapan dengan jangka, dan menghitung sudut pusatnya', 'Lukis bunga enam kelopak dengan jangka. Bukaannya tidak boleh diubah dari awal sampai akhir.'),
];
