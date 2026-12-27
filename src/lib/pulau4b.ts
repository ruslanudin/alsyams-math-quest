/* Alsyams Math Quest: level lanjutan Lembah Bilangan Bulat. Pecahan campuran, kali dan bagi antarpecahan, kali dan bagi antardesimal,
   hitung cerdas dengan sifat operasi, dan menggambar bangun dengan penggaris, busur, dan jangka. Bentuk soalnya sama dengan zona lain. */
import { pick, ri, shuffle, susun, susunP } from './acak.ts';
import type { InfoNode, NodeId, Soal } from './engine.ts';
import { fmtN } from './pulau2.ts';
import { fpb, kpk, pec } from './pulau3.ts';
import { dm } from './pulau3b.ts';
import { susunQ } from './pulau4.ts';

export type VisualP4b =
  /** Persegi satuan dengan b kolom dan d baris: a kolom dan c baris diarsir. */
  | { type: 'luasPecahan'; a: number; b: number; c: number; d: number }
  /** Pita pertama a/b, pita kedua c/d, sama-sama dipotong menjadi bagian kecil yang sama besar. */
  | { type: 'duaPita'; a: number; b: number; c: number; d: number }
  | { type: 'langkahHitung'; baris: string[] }
  | { type: 'petakPecah'; kiri: string; atas: string[]; isi: string[] }
  | { type: 'busurPotong'; ab: number; ra: number; rb: number; label: [string, string, string] }
  | { type: 'duaKaki'; p: number; sA: number; sB: number; tA: number; tB: number; tutup?: boolean };

export type Q = [number, number];
const px = (q: Q) => pec(q[0], q[1]);
export const kali = (x: Q, y: Q): Q => [x[0] * y[0], x[1] * y[1]], bagi = (x: Q, y: Q): Q => [x[0] * y[1], x[1] * y[0]];
export const plus = (x: Q, y: Q): Q => [x[0] * y[1] + y[0] * x[1], x[1] * y[1]], minus = (x: Q, y: Q): Q => [x[0] * y[1] - y[0] * x[1], x[1] * y[1]];
export const kec = (x: Q) => x[0] / x[1];
/** Pecahan murni paling sederhana dengan penyebut lo sampai hi. */
export function murni(lo: number, hi: number): Q { for (;;) { const d = ri(lo, hi), n = ri(1, d - 1); if (fpb(n, d) === 1) return [n, d]; } }
export const pilihQ = (ans: Q, L: ([Q, string] | null)[], pos = '') => {
  const isi: ([Q, string] | null)[] = [...L, [plus(ans, [1, ans[1]]), 'Hampir. Hitung lagi pembilangnya.'], [[ans[0], ans[1] + 1], 'Hampir. Hitung lagi penyebutnya.'], [plus(ans, [1, 1]), 'Kelebihan satu utuh.']];
  return susunQ(px(ans), isi.map((c) => (c && c[0][0] > 0 ? { v: px(c[0]), why: c[1] } : null))).map((c) => (pos ? { ...c, label: c.label + pos } : c));
};

// ---------- Tambah dan kurang pecahan campuran ----------
function genCampur(): Soal {
  const r = Math.random();
  let x: Q, y: Q, w1: number, w2: number, f1: Q, f2: Q, L: number;
  do { f1 = murni(2, 8); f2 = murni(2, 8); L = kpk(f1[1], f2[1]); w1 = ri(1, 5); w2 = ri(1, 3); x = plus([w1, 1], f1); y = plus([w2, 1], f2); } while (f1[1] === f2[1] || L > 24);
  const camp = (w: number, f: Q) => w + ' ' + f[0] + '/' + f[1], a1 = (f1[0] * L) / f1[1], a2 = (f2[0] * L) / f2[1];
  if (r < 0.3) {
    const jauh = (f: Q) => Math.abs(kec(f) - 0.5); if (jauh(f1) < 0.15 || jauh(f2) < 0.15) return genCampur();
    const ans = Math.round(kec(x)) + Math.round(kec(y)), asli = kec(plus(x, y)); if (Math.abs(asli - ans) > 0.45) return genCampur();
    return {
      node: 'b4c', kind: 'taksirCampur', prompt: 'Tanpa menghitung lengkap, hasil ' + camp(w1, f1) + ' + ' + camp(w2, f2) + ' paling dekat dengan bilangan bulat mana?', visual: null, answer: ans,
      choices: susun(ans, [{ v: w1 + w2, why: 'Itu hanya bagian utuhnya. Bagian pecahannya belum dilihat.' }, { v: ans + 1, why: 'Terlalu besar. Lihat apakah setiap pecahannya lebih dekat ke 0 atau ke 1.' }, { v: ans - 1, why: 'Terlalu kecil. Lihat apakah setiap pecahannya lebih dekat ke 0 atau ke 1.' }, { v: ans + 2, why: 'Terlalu besar. Bulatkan setiap bilangan dulu.' }].filter((c) => c.v !== ans)),
      hints: ['Kita tidak perlu hasil yang tepat, cukup bilangan bulat terdekat.', 'Bulatkan setiap bilangan ke bilangan bulat terdekat.', 'Lihat batang pecahannya. Mana yang hampir penuh, mana yang hampir kosong?', camp(w1, f1) + ' dekat dengan ' + Math.round(kec(x)) + ', dan ' + camp(w2, f2) + ' dekat dengan ' + Math.round(kec(y)) + '. Jumlahkan keduanya.', 'Contoh: 7 9/10 + 6 1/10 dekat dengan 8 + 6 = 14. Sekarang coba soalmu.'],
      hintVisual: { type: 'pecahanCampur', bar: [{ n: f1[0], d: f1[1], label: f1.join('/') }, { n: f2[0], d: f2[1], label: f2.join('/') }] },
    };
  }
  const tambah = r < 0.62; if (!tambah && kec(x) - kec(y) < 0.2) return genCampur();
  const ans = tambah ? plus(x, y) : minus(x, y), op = tambah ? ' + ' : ' − ', W = tambah ? w1 + w2 : w1 - w2, langkah = [camp(w1, f1) + op + camp(w2, f2), w1 + ' ' + a1 + '/' + L + op + w2 + ' ' + a2 + '/' + L, !tambah && a1 < a2 ? (w1 - 1 ? w1 - 1 + ' ' : '') + (a1 + L) + '/' + L + ' − ' + w2 + ' ' + a2 + '/' + L : 'utuh ' + w1 + op + w2 + ', bagian ' + a1 + op + a2];
  const cerita = Math.random() < 0.35, [bahan, sat] = pick([['tepung', 'kg'], ['kain', 'm'], ['cat', 'liter']]);
  return {
    node: 'b4c', kind: (tambah ? 'tambahCampur' : 'kurangCampur') + (cerita ? 'Cerita' : ''),
    prompt: cerita ? (tambah ? 'Ibu punya ' + camp(w1, f1) + ' ' + sat + ' ' + bahan + ', lalu membeli ' + camp(w2, f2) + ' ' + sat + ' lagi. Berapa ' + sat + ' semuanya?' : 'Ada ' + camp(w1, f1) + ' ' + sat + ' ' + bahan + '. Dipakai ' + camp(w2, f2) + ' ' + sat + '. Berapa ' + sat + ' sisanya?') : camp(w1, f1) + op + camp(w2, f2) + ' = ?', visual: null, answer: px(ans),
    choices: pilihQ(ans, [[plus([Math.max(W, 0), 1], tambah ? [f1[0] + f2[0], f1[1] + f2[1]] : [Math.max(1, Math.abs(f1[0] - f2[0])), Math.max(2, Math.abs(f1[1] - f2[1]))]), 'Pembilang dan penyebutnya tidak boleh langsung ' + (tambah ? 'dijumlahkan' : 'dikurangkan') + '. Samakan penyebutnya dulu.'],
      tambah ? (a1 + a2 >= L ? [minus(ans, [1, 1]), 'Bagian pecahannya sudah lebih dari satu utuh. Satu utuh itu belum ditambahkan.'] : [plus(ans, [1, 1]), 'Kelebihan satu utuh. Jumlah bagian pecahannya belum sampai satu.']) : (a1 < a2 ? [plus(ans, [1, 1]), 'Satu utuhnya sudah dipecah untuk meminjam, jadi berkurang satu.'] : [plus([Math.max(W, 0), 1], [a1 + a2, L]), 'Bagian pecahannya dijumlahkan. Tanda − berarti dikurangi.']),
      a1 < a2 && !tambah ? [plus([W, 1], [a2 - a1, L]), 'Pecahan yang kecil dikurangi yang besar dibalik. Pinjam satu utuh dulu.'] : [tambah ? minus(ans, [1, L]) : plus(ans, [1, L]), 'Hampir. Hitung lagi pembilang setelah penyebutnya disamakan.'], [tambah ? minus(x, y)[0] > 0 ? minus(x, y) : [1, 2] : plus(x, y), tambah ? 'Itu kalau dikurangi.' : 'Itu kalau ditambah.']]),
    hints: ['Setiap bilangan punya bagian utuh dan bagian pecahan.', 'Samakan dulu penyebut bagian pecahannya. Kelipatan bersama ' + f1[1] + ' dan ' + f2[1] + ' yang terkecil berapa?', 'Lihat langkah-langkah ini.', tambah ? 'Pakai penyebut ' + L + ': pembilangnya ' + a1 + ' dan ' + a2 + '. Kalau jumlahnya ' + L + ' atau lebih, jadikan satu utuh.' : 'Pakai penyebut ' + L + ': pembilangnya ' + a1 + ' dan ' + a2 + '. ' + (a1 < a2 ? 'Karena tidak cukup, pecah satu utuh menjadi ' + L + ' bagian.' : 'Kurangi utuhnya, lalu kurangi pecahannya.'), tambah ? 'Contoh: 7 1/2 + 6 1/3 = 7 3/6 + 6 2/6 = 13 5/6. Sekarang coba soalmu.' : 'Contoh: 9 1/3 − 1 1/2 = 8 8/6 − 1 3/6 = 7 5/6. Sekarang coba soalmu.'],
    hintVisual: { type: 'langkahHitung', baris: langkah },
  };
}

// ---------- Kali dan bagi pecahan dengan pecahan ----------
function genPecPec(): Soal {
  const r = Math.random();
  if (r < 0.36) {
    const x = murni(2, 7), y = murni(2, 6), ans = kali(x, y), a = x.join('/'), b = y.join('/'), cerita = r < 0.14, [t, s1, s2] = pick([['kebun', 'ditanami sayur', 'cabai'], ['halaman koran', 'berisi berita', 'berita olahraga'], ['dinding', 'dicat', 'dicat biru']]);
    if (x[0] === y[1] && y[0] === x[1]) return genPecPec();
    return {
      node: 'b4f', kind: cerita ? 'bagianDariBagian' : 'kaliPec2', prompt: cerita ? a + ' ' + t + ' ' + s1 + '. Dari bagian itu, ' + b + '-nya ' + s2 + '. Berapa bagian ' + t + ' yang ' + s2 + '?' : a + ' × ' + b + ' = ?', visual: null, answer: px(ans),
      choices: pilihQ(ans, [[[x[0] + y[0], x[1] + y[1]], 'Pembilang dan penyebutnya dijumlahkan. Pada perkalian, keduanya dikalikan.'], [bagi(x, y), 'Pecahan kedua dibalik. Itu cara membagi, bukan mengali.'], [[x[0] * y[0], x[1] + y[1]], 'Pembilangnya sudah dikalikan, penyebutnya juga harus dikalikan.'], [plus(x, y), 'Itu hasil penjumlahan. Soalnya perkalian.']]),
      hints: [a + ' × ' + b + ' berarti ' + b + ' bagian dari ' + a + '.', 'Karena ' + b + ' kurang dari satu, hasilnya lebih kecil dari ' + a + '.', 'Lihat persegi ini. Kolomnya menunjukkan ' + a + ', barisnya menunjukkan ' + b + '. Bagian yang diarsir dua kali adalah hasilnya.', 'Seluruh persegi terbagi menjadi ' + x[1] + ' × ' + y[1] + ' petak. Yang diarsir dua kali ' + x[0] + ' × ' + y[0] + ' petak. Sederhanakan kalau bisa.', 'Contoh: 2/9 × 1/8 = 2/72 = 1/36. Sekarang coba soalmu.'],
      hintVisual: { type: 'luasPecahan', a: x[0], b: x[1], c: y[0], d: y[1] },
    };
  }
  if (r < 0.64) {
    const x = murni(2, 6), y = murni(2, 6), ans = bagi(x, y), a = x.join('/'), b = y.join('/'), L = kpk(x[1], y[1]); if (px(x) === px(y) || L > 24) return genPecPec();
    return {
      node: 'b4f', kind: 'bagiPec2', prompt: a + ' : ' + b + ' = ?', visual: null, answer: px(ans),
      choices: pilihQ(ans, [[kali(x, y), 'Itu hasil perkalian. Untuk membagi, balik dulu pecahan kedua.'], [[ans[1], ans[0]], 'Yang dibalik pecahan pertama. Yang dibalik seharusnya pembaginya.'], [minus(x, y), 'Itu hasil pengurangan. Soalnya pembagian.'], [[x[0] + y[1], x[1] + y[0]], 'Setelah dibalik, pecahannya dikalikan, bukan dijumlahkan.']]),
      hints: [a + ' : ' + b + ' menanyakan: berapa kali ' + b + ' muat di dalam ' + a + '?', 'Ubah keduanya ke penyebut yang sama, atau kalikan dengan kebalikan pembaginya.', 'Lihat dua pita ini. Keduanya dipotong menjadi bagian yang sama besar.', 'Kebalikan dari ' + b + ' adalah ' + y[1] + '/' + y[0] + '. Hitung ' + a + ' × ' + y[1] + '/' + y[0] + '.', 'Contoh: 2/9 : 5/7 = 2/9 × 7/5 = 14/45. Sekarang coba soalmu.'],
      hintVisual: { type: 'duaPita', a: x[0], b: x[1], c: y[0], d: y[1] },
    };
  }
  if (r < 0.82) {
    const d = pick([6, 8, 10, 12, 16, 20]), n = ri(2, 12), tot: Q = [n, d]; if (fpb(n, d) === 1 || n % d === 0) return genPecPec();
    const [apa, sat, jadi] = pick([['Pita', 'm', 'potongan'], ['Madu', 'liter', 'botol kecil'], ['Kacang', 'kg', 'bungkus']]);
    return {
      node: 'b4f', kind: 'muatBerapa', prompt: apa + ' sebanyak ' + px(tot) + ' ' + sat + ' dibagi ke dalam ' + jadi + ' berisi 1/' + d + ' ' + sat + '. Ada berapa ' + jadi + '?', visual: null, answer: n,
      choices: susun(n, [{ v: tot[0] / fpb(n, d), why: 'Itu pembilangnya. Hitung berapa kali 1/' + d + ' muat di dalam ' + px(tot) + '.' }, { v: d, why: 'Itu banyak bagian dalam 1 ' + sat + '. Yang ada ' + px(tot) + ' ' + sat + '.' }, { v: n + 1, why: n + 1 + ' ' + jadi + ' memerlukan ' + px([n + 1, d]) + ' ' + sat + '. Kelebihan.' }, { v: d - n, why: 'Itu sisanya menuju 1 ' + sat + '.' }].filter((c) => c.v !== n && c.v > 0)),
      hints: ['Kita menghitung berapa kali 1/' + d + ' muat di dalam ' + px(tot) + '.', 'Dalam 1 ' + sat + ' ada ' + d + ' bagian berisi 1/' + d + ' ' + sat + '.', 'Lihat dua pita ini. Pita bawah adalah satu isi.', 'Ubah ' + px(tot) + ' menjadi pecahan berpenyebut ' + d + '. Pembilangnya menunjukkan jawabannya.', 'Contoh: 3/5 kg dibagi ke bungkus berisi 1/25 kg. 3/5 = 15/25, jadi 15 bungkus. Sekarang coba soalmu.'],
      hintVisual: { type: 'duaPita', a: n / fpb(n, d), b: d / fpb(n, d), c: 1, d },
    };
  }
  const x = murni(3, 9), bagiKah = Math.random() < 0.5, atas = Math.random() < 0.5, m = murni(3, 9), y: Q = atas ? [m[1], m[0]] : m, a = x.join('/'), b = y.join('/'), besar = bagiKah ? !atas : atas, ans = besar ? 'besar' : 'kecil', op = bagiKah ? ' : ' : ' × ';
  const L: Record<string, string> = { besar: 'Lebih besar dari ' + a, kecil: 'Lebih kecil dari ' + a, sama: 'Sama dengan ' + a };
  return {
    node: 'b4f', kind: 'besarHasil', prompt: 'Tanpa menghitung, ' + a + op + b + ' itu …', visual: null, answer: ans,
    choices: susunP({ v: ans, label: L[ans], why: null }, ['besar', 'kecil', 'sama'].filter((k) => k !== ans).map((k) => ({ v: k, label: L[k], why: k === 'sama' ? 'Hasilnya sama hanya kalau dikali atau dibagi 1.' : bagiKah ? (atas ? 'Pembaginya lebih dari satu, jadi muatnya lebih sedikit.' : 'Pembaginya kurang dari satu, jadi muatnya lebih banyak.') : (atas ? 'Pengalinya lebih dari satu, jadi hasilnya bertambah.' : 'Pengalinya kurang dari satu, jadi yang diambil hanya sebagian.') }))),
    hints: ['Bandingkan ' + b + ' dengan 1 dulu.', bagiKah ? 'Membagi menanyakan berapa kali ' + b + ' muat.' : 'Mengali dengan ' + b + ' berarti mengambil ' + b + ' bagian dari ' + a + '.', 'Lihat kedua pita ini. Pita bawah menunjukkan ' + b + '.', b + (atas ? ' lebih dari satu.' : ' kurang dari satu.') + ' Apa akibatnya pada hasil ' + (bagiKah ? 'pembagian?' : 'perkalian?'), bagiKah ? 'Contoh: 10 : 1/2 = 20 karena setengah muat 20 kali di dalam 10. Sekarang coba soalmu.' : 'Contoh: 10 × 1/2 = 5 karena hanya diambil setengahnya. Sekarang coba soalmu.'],
    hintVisual: { type: 'pecahanCampur', bar: [{ n: x[0], d: x[1], label: a }, { n: y[0], d: y[1], label: b }] },
  };
}

// ---------- Kali dan bagi desimal dengan desimal ----------
/** a per 10^p sebagai perseribuan. */
const per = (a: number, p: number) => a * 10 ** (3 - p);
const pilihD = (ans: number, L: ({ x: number; why: string } | null)[]) => susunQ(dm(ans), [...L, { x: ans * 10, why: 'Komanya terlalu ke kanan. Taksir dulu hasilnya.' }, { x: ans / 10, why: 'Komanya terlalu ke kiri. Taksir dulu hasilnya.' }, { x: ans * 100, why: 'Komanya terlalu ke kanan. Taksir dulu hasilnya.' }, { x: ans * 1000, why: 'Komanya hilang. Taksir dulu hasilnya.' }].map((c) => (c && c.x > 0 && Number.isInteger(c.x) ? { v: dm(c.x), why: c.why } : null)));
function genDesDes(): Soal {
  const r = Math.random();
  if (r < 0.34) {
    const p = 1, q = pick([1, 1, 2]), a = pick([ri(2, 9), ri(11, 29)]), b = ri(2, 9), A = per(a, p), B = per(b, q), ans = per(a * b, p + q); if ((a * b) % 10 === 0) return genDesDes();
    return {
      node: 'b4d', kind: 'kaliDes2', prompt: dm(A) + ' × ' + dm(B) + ' = ?', visual: null, answer: dm(ans),
      choices: pilihD(ans, [{ x: per(a * b, Math.max(p, q)), why: 'Letak komanya disalin dari salah satu bilangan. Hitung angka di belakang koma pada keduanya.' }, { x: ans / 10, why: 'Komanya terlalu ke kiri. Taksir dulu hasilnya.' }, { x: A + B, why: 'Itu hasil penjumlahan. Soalnya perkalian.' }]),
      hints: ['Hitung dulu tanpa koma, lalu tentukan letak komanya.', dm(A) + ' berarti ' + a + ' persepuluh. ' + dm(B) + ' berarti ' + b + (q === 1 ? ' persepuluh.' : ' perseratus.'), 'Lihat langkah-langkah ini.', a + ' × ' + b + ' = ' + a * b + '. Ada ' + (p + q) + ' angka di belakang koma pada kedua bilangan bersama-sama.', 'Contoh: 0,7 × 1,1. 7 × 11 = 77, dua angka di belakang koma, jadi 0,77. Sekarang coba soalmu.'],
      hintVisual: { type: 'langkahHitung', baris: [dm(A) + ' × ' + dm(B), '= ' + a + '/10 × ' + b + (q === 1 ? '/10' : '/100'), '= ' + a * b + '/' + fmtN(10 ** (p + q))] },
    };
  }
  if (r < 0.66) {
    const q = pick([1, 1, 2]), b = ri(2, 9), h = pick([ri(2, 12), ri(12, 25)]), n = b * h, tambahan = Math.random() < 0.35 ? 1 : 0, A = per(n, q + tambahan), B = per(b, q), ans = 1000 * h / 10 ** tambahan; if (n % 10 === 0 || !Number.isInteger(A) || h % 10 === 0 || h === b) return genDesDes();
    const P = 10 ** q;
    return {
      node: 'b4d', kind: 'bagiDes2', prompt: dm(A) + ' : ' + dm(B) + ' = ?', visual: null, answer: dm(ans),
      choices: pilihD(ans, [{ x: ans / 10, why: 'Komanya terlalu ke kiri. Periksa: ' + dm(B) + ' muat berapa kali di dalam ' + dm(A) + '?' }, { x: ans * 10, why: 'Komanya terlalu ke kanan. Periksa dengan mengalikan kembali.' }, { x: A - B, why: 'Itu hasil pengurangan. Soalnya pembagian.' }, { x: ans + 1000, why: 'Periksa dengan mengalikan kembali dengan ' + dm(B) + '. Hasilnya kelebihan.' }]),
      hints: [dm(A) + ' : ' + dm(B) + ' menanyakan: berapa kali ' + dm(B) + ' muat di dalam ' + dm(A) + '?', 'Membagi lebih mudah kalau pembaginya bilangan bulat.', 'Lihat langkah-langkah ini. Kedua bilangan dikali dengan bilangan yang sama.', 'Kalikan keduanya dengan ' + P + '. Soalnya menjadi ' + dm(A * P) + ' : ' + b + '.', 'Contoh: 8,8 : 0,8 = 88 : 8 = 11. Sekarang coba soalmu.'],
      hintVisual: { type: 'langkahHitung', baris: [dm(A) + ' : ' + dm(B), 'keduanya × ' + P, '= ' + dm(A * P) + ' : ' + b] },
    };
  }
  if (r < 0.84) {
    const a = ri(12, 49), b = ri(12, 39), h = a * b, p = ri(0, 2), q = ri(p === 0 ? 1 : 0, p === 2 ? 1 : 2); if (a % 10 === 0 || b % 10 === 0 || a === b || h % 10 === 0) return genDesDes();
    const A = per(a, p), B = per(b, q), ans = per(h, p + q);
    return {
      node: 'b4d', kind: 'pakaiFakta', prompt: 'Diketahui ' + a + ' × ' + b + ' = ' + fmtN(h) + '. Berapa ' + dm(A) + ' × ' + dm(B) + '?', visual: null, answer: dm(ans),
      choices: pilihD(ans, [{ x: per(h, Math.max(0, p + q - 1)), why: 'Kurang satu angka di belakang koma. Hitung pada kedua bilangan.' }, p + q < 3 ? { x: per(h, p + q + 1), why: 'Kelebihan satu angka di belakang koma. Hitung pada kedua bilangan.' } : null, { x: h * 1000, why: 'Itu hasil tanpa koma. Bilangannya sudah berubah.' }]),
      hints: ['Angkanya sama, hanya letak komanya yang berubah.', 'Bandingkan ' + dm(A) + ' dengan ' + a + ', dan ' + dm(B) + ' dengan ' + b + '.', 'Lihat langkah-langkah ini.', 'Hitung semua angka di belakang koma pada kedua bilangan. Ada ' + (p + q) + '.', 'Contoh: 11 × 13 = 143, jadi 1,1 × 1,3 = 1,43. Sekarang coba soalmu.'],
      hintVisual: { type: 'langkahHitung', baris: [a + ' × ' + b + ' = ' + fmtN(h), dm(A) + ' × ' + dm(B), 'hasil di atas dibagi ' + fmtN(10 ** (p + q))] },
    };
  }
  const besar = Math.random() < 0.5, isi = pick([2, 3, 4, 5, 6, 8]), n = isi * ri(3, 9), A = n * 100, B = isi * 100, ans = n / isi, [apa, sat, w] = pick([['Minyak', 'liter', 'botol'], ['Beras', 'kg', 'kantong'], ['Kawat', 'm', 'potong']]);
  if (besar) return {
    node: 'b4d', kind: 'berapaWadah', prompt: apa + ' sebanyak ' + dm(A) + ' ' + sat + ' dibagi ke ' + w + ' berisi ' + dm(B) + ' ' + sat + '. Ada berapa ' + w + '?', visual: null, answer: ans,
    choices: susun(ans, [{ v: ans * 10, why: 'Komanya terlalu ke kanan. ' + ans * 10 + ' ' + w + ' memerlukan ' + dm(ans * 10 * B) + ' ' + sat + '.' }, { v: n - isi, why: 'Itu pengurangan. Kita mencari berapa kali ' + dm(B) + ' muat.' }, { v: ans + 1, why: ans + 1 + ' ' + w + ' memerlukan ' + dm((ans + 1) * B) + ' ' + sat + '. Kelebihan.' }, { v: ans - 1, why: 'Masih ada sisa yang cukup untuk satu ' + w + ' lagi.' }]),
    hints: ['Kita mencari berapa kali ' + dm(B) + ' muat di dalam ' + dm(A) + '.', 'Ini pembagian: ' + dm(A) + ' : ' + dm(B) + '.', 'Lihat langkah-langkah ini.', 'Kalikan keduanya dengan 10. Soalnya menjadi ' + n + ' : ' + isi + '.', 'Contoh: 7,7 kg dibagi ke kantong 0,7 kg menjadi 77 : 7 = 11 kantong. Sekarang coba soalmu.'],
    hintVisual: { type: 'langkahHitung', baris: [dm(A) + ' : ' + dm(B), 'keduanya × 10', '= ' + n + ' : ' + isi] },
  };
  const a = ri(12, 39), b = ri(3, 9), hasil = a * b * 10; if ((a * b) % 10 === 0) return genDesDes();
  return {
    node: 'b4d', kind: 'luasDes', prompt: 'Papan berukuran ' + dm(a * 100) + ' m × ' + dm(b * 100) + ' m. Berapa m² luasnya?', visual: null, answer: dm(hasil),
    choices: pilihD(hasil, [{ x: 2 * (a + b) * 100, why: 'Itu kelilingnya. Luas = panjang × lebar.' }, { x: hasil * 10, why: 'Komanya terlalu ke kanan. Persepuluh kali persepuluh menjadi perseratus.' }, { x: (a + b) * 100, why: 'Panjang dan lebar dijumlahkan. Luas memakai perkalian.' }]),
    hints: ['Luas persegi panjang = panjang × lebar.', 'Lebarnya kurang dari 1 m, jadi luasnya lebih kecil dari ' + dm(a * 100) + ' m².', 'Lihat langkah-langkah ini.', a + ' × ' + b + ' = ' + a * b + '. Hasil itu masih perseratusan.', 'Contoh: 1,1 m × 0,5 m = 0,55 m². Sekarang coba soalmu.'],
    hintVisual: { type: 'langkahHitung', baris: [dm(a * 100) + ' × ' + dm(b * 100), '= ' + a + '/10 × ' + b + '/10', '= ' + a * b + '/100'] },
  };
}

// ---------- Hitung cerdas ----------
function genCerdas(): Soal {
  const r = Math.random();
  if (r < 0.24) {
    const [a, b] = pick([[25, 4], [5, 20], [50, 2], [125, 8], [5, 2], [20, 5]]), m = ri(13, 48), ans = a * b * m; if (m % 10 === 0) return genCerdas();
    return {
      node: 'b4e', kind: 'pasanganKali', prompt: a + ' × ' + m + ' × ' + b + ' = ?', visual: null, answer: ans,
      choices: susun(ans, [{ v: ans / 10, why: 'Kurang satu nol. Hitung lagi ' + a + ' × ' + b + '.' }, { v: a * b + m, why: 'Ketiganya dikalikan, tidak ada yang dijumlahkan.' }, { v: ans * 10, why: 'Kelebihan satu nol. Hitung lagi ' + a + ' × ' + b + '.' }, { v: a * m + b, why: 'Bilangan terakhir juga dikalikan, bukan ditambahkan.' }], 4, { fmt: (v) => fmtN(v as number) }),
      hints: ['Pada perkalian, urutannya boleh ditukar.', 'Cari dua bilangan yang hasil kalinya bulat seperti 10, 100, atau 1.000.', 'Lihat pasangan ini.', 'Pasangkan ' + a + ' dan ' + b + ' dulu, hasilnya ' + fmtN(a * b) + '. Lalu kalikan dengan ' + m + '.', 'Contoh: 2 × 61 × 50 = 100 × 61 = 6.100. Sekarang coba soalmu.'],
      hintVisual: { type: 'langkahHitung', baris: [a + ' × ' + m + ' × ' + b, '= ' + a + ' × ' + b + ' × ' + m, '= ' + fmtN(a * b) + ' × ' + m] },
    };
  }
  if (r < 0.46) {
    const m = ri(3, 24), t = pick([99, 98, 101, 102, 199, 201]), dekat = Math.round(t / 100) * 100, s = t - dekat, ans = m * t; if (m % 10 === 0) return genCerdas();
    return {
      node: 'b4e', kind: 'hampirSeratus', prompt: m + ' × ' + t + ' = ?', visual: null, answer: ans,
      choices: susun(ans, [{ v: m * dekat + (s > 0 ? 1 : -1) * Math.abs(s), why: 'Yang ' + (s > 0 ? 'ditambahkan' : 'dikurangkan') + ' harus ' + m + ' × ' + Math.abs(s) + ', karena ada ' + m + ' kelompok.' }, { v: m * dekat - m * s, why: t + (s > 0 ? ' lebih dari ' : ' kurang dari ') + dekat + '. Jadi hasilnya ' + (s > 0 ? 'ditambah' : 'dikurangi') + '.' }, { v: m * dekat, why: 'Itu ' + m + ' × ' + dekat + '. Selisihnya belum dihitung.' }, { v: ans + 10, why: 'Hampir. Hitung lagi selisihnya.' }], 4, { fmt: (v) => fmtN(v as number) }),
      hints: [t + ' dekat sekali dengan ' + dekat + '.', 'Hitung dulu ' + m + ' × ' + dekat + ', lalu perbaiki selisihnya.', 'Lihat persegi panjang yang dipecah ini.', m + ' × ' + dekat + ' = ' + fmtN(m * dekat) + '. ' + (s > 0 ? 'Tambahkan ' : 'Kurangkan ') + m + ' × ' + Math.abs(s) + '.', s > 0 ? 'Contoh: 31 × 101 = 3.100 + 31 = 3.131. Sekarang coba soalmu.' : 'Contoh: 31 × 99 = 3.100 − 31 = 3.069. Sekarang coba soalmu.'],
      hintVisual: { type: 'petakPecah', kiri: String(m), atas: [String(dekat), (s > 0 ? '+ ' : '− ') + Math.abs(s)], isi: [m + ' × ' + dekat, m + ' × ' + Math.abs(s)] },
    };
  }
  if (r < 0.68) {
    const k = ri(6, 48), S = pick([10, 20, 50, 100]), a = ri(2, S - 2), kurang = Math.random() < 0.4, x = kurang ? S + a : a, y = kurang ? a : S - a, ans = k * S; if (k % 10 === 0 || x === y) return genCerdas();
    return {
      node: 'b4e', kind: 'faktorSama', prompt: k + ' × ' + x + (kurang ? ' − ' : ' + ') + k + ' × ' + y + ' = ?', visual: null, answer: ans,
      choices: susun(ans, [{ v: k * k * S <= 500000 ? k * k * S : 0, why: k + ' dikeluarkan satu kali saja, tidak dikalikan dua kali.' }, { v: 2 * k * S, why: k + ' tidak dijumlahkan. Ada ' + x + ' kelompok dan ' + y + ' kelompok yang isinya sama.' }, { v: ans / 10, why: 'Kurang satu nol. Hitung lagi ' + x + (kurang ? ' − ' : ' + ') + y + '.' }, { v: k * (kurang ? x + y : Math.abs(x - y)), why: 'Banyak kelompoknya ' + (kurang ? 'dikurangi, bukan ditambah.' : 'ditambah, bukan dikurangi.') }, { v: ans + k, why: 'Kelebihan satu kelompok berisi ' + k + '.' }].filter((c) => c.v), 4, { fmt: (v) => fmtN(v as number) }),
      hints: ['Kedua perkalian memakai bilangan yang sama, yaitu ' + k + '.', 'Bayangkan ' + x + ' kelompok berisi ' + k + ', lalu ' + (kurang ? 'diambil ' : 'ditambah ') + y + ' kelompok berisi ' + k + '.', 'Lihat langkah-langkah ini.', 'Jadi ada ' + x + (kurang ? ' − ' : ' + ') + y + ' kelompok. Hitung itu dulu.', 'Contoh: 61 × 7 + 61 × 3 = 61 × 10 = 610. Sekarang coba soalmu.'],
      hintVisual: { type: 'langkahHitung', baris: [k + ' × ' + x + (kurang ? ' − ' : ' + ') + k + ' × ' + y, '= ' + k + ' × (' + x + (kurang ? ' − ' : ' + ') + y + ')'] },
    };
  }
  if (r < 0.86) {
    const a = pick([15, 25, 35, 45, 55, 65, 75]), b = pick([12, 14, 16, 18, 22, 24, 26, 28]), E = (x: number, y: number) => x + ' × ' + y;
    return {
      node: 'b4e', kind: 'samaDengan', prompt: 'Mana yang hasilnya sama dengan ' + E(a, b) + ', tetapi lebih mudah dihitung?', visual: null, answer: E(a * 2, b / 2),
      choices: susunP({ v: E(a * 2, b / 2), label: E(a * 2, b / 2), why: null }, [{ v: E(a * 2, b), label: E(a * 2, b), why: 'Kalau satu digandakan, yang lain harus dibagi dua.' }, { v: E(a + 5, b - 5), label: E(a + 5, b - 5), why: 'Memindahkan 5 hanya boleh pada penjumlahan, tidak pada perkalian.' }, { v: E(a * 2, b * 2), label: E(a * 2, b * 2), why: 'Keduanya digandakan, jadi hasilnya empat kali lipat.' }]),
      hints: ['Hasil kali tetap sama kalau satu bilangan dikali dan yang lain dibagi dengan bilangan yang sama.', 'Bilangan mana yang menjadi bulat kalau digandakan?', 'Lihat langkah-langkah ini untuk soal lain.', 'Gandakan ' + a + '. Lalu apa yang harus terjadi pada ' + b + '?', 'Contoh: 5 × 64 = 10 × 32 = 320. Sekarang coba soalmu.'],
      hintVisual: { type: 'langkahHitung', baris: ['85 × 6', '= 170 × 3', '= 510'] },
    };
  }
  const h = ri(3, 48), [d, m, S] = pick([[25, 4, 100], [5, 2, 10], [50, 2, 100]]), n = h * d; if (h % 10 === 0) return genCerdas();
  return {
    node: 'b4e', kind: 'bagiCerdas', prompt: fmtN(n) + ' : ' + d + ' = ?', visual: null, answer: h,
    choices: susun(h, [{ v: h * m, why: 'Yang dibagi sudah dikali ' + m + ', tetapi pembaginya belum. Keduanya harus dikali ' + m + '.' }, { v: h * 10, why: 'Kelebihan satu nol. Periksa dengan mengalikan kembali dengan ' + d + '.' }, { v: h + 1, why: 'Periksa: ' + (h + 1) + ' × ' + d + ' = ' + fmtN((h + 1) * d) + '. Kelebihan.' }, { v: h - 1, why: 'Periksa: ' + (h - 1) + ' × ' + d + ' = ' + fmtN((h - 1) * d) + '. Masih kurang.' }], 4, { fmt: (v) => fmtN(v as number) }),
    hints: ['Membagi dengan 10 atau 100 lebih mudah daripada membagi dengan ' + d + '.', d + ' × ' + m + ' = ' + S + '. Kalau pembaginya dikali ' + m + ', yang dibagi juga dikali ' + m + '.', 'Lihat langkah-langkah ini.', 'Soalnya menjadi ' + fmtN(n * m) + ' : ' + S + '.', 'Contoh: 1.525 : 25 = 6.100 : 100 = 61. Sekarang coba soalmu.'],
    hintVisual: { type: 'langkahHitung', baris: [fmtN(n) + ' : ' + d, 'keduanya × ' + m, '= ' + fmtN(n * m) + ' : ' + S] },
  };
}

// ---------- Menggambar bangun ----------
const bisa = (s: number[]) => { const [a, b, c] = [...s].sort((x, y) => x - y); return a + b > c; };
function tiga(ya: boolean): number[] { for (;;) { const s = [ri(2, 9), ri(2, 9), ri(3, 14)]; if (bisa(s) === ya && (ya || s[2] - s[0] - s[1] < 4)) return shuffle(s); } }
const BANGUN: Record<string, string> = { persegi: 'Persegi', panjang: 'Persegi panjang', jajar: 'Jajar genjang', belah: 'Belah ketupat', trapesium: 'Trapesium' };
const CIRI: Record<string, string> = { persegi: 'Persegi perlu empat sudut 90° dan empat sisi sama panjang.', panjang: 'Persegi panjang perlu empat sudut 90° dan sisi berhadapan sama panjang.', jajar: 'Jajar genjang perlu dua pasang sisi sejajar.', belah: 'Belah ketupat perlu empat sisi sama panjang.', trapesium: 'Trapesium hanya punya sepasang sisi sejajar.' };
function genGambar(): Soal {
  const r = Math.random(), S = (s: number[]) => s.map((x) => x + '\u00a0cm').join(', ');
  if (r < 0.22) {
    const ans = tiga(true), L = [tiga(false), tiga(false), tiga(false)], sama = Math.random() < 0.5;
    const benar = sama ? ans : tiga(false), lain = sama ? L : [tiga(true), tiga(true), tiga(true)], kunci = [...benar].sort((a, b) => a - b).join('-');
    if (new Set([benar, ...lain].map((s) => [...s].sort((a, b) => a - b).join('-'))).size < 4) return genGambar();
    return {
      node: 'g4b', kind: sama ? 'sisiBisa' : 'sisiTakBisa', prompt: 'Ukuran mana yang ' + (sama ? 'bisa' : 'tidak bisa') + ' dibuat menjadi segitiga?', visual: null, answer: kunci,
      choices: susunP({ v: kunci, label: S(benar), why: null }, lain.map((s) => { const [a, b, c] = [...s].sort((x, y) => x - y); return { v: a + '-' + b + '-' + c, label: S(s), why: a + ' + ' + b + ' = ' + (a + b) + (sama ? ', tidak lebih panjang dari ' + c + '. Kedua sisi pendeknya tidak bertemu.' : ', lebih panjang dari ' + c + '. Kedua sisi pendeknya bertemu.') }; })),
      hints: ['Bayangkan tiga batang lidi. Kapan ujung-ujungnya bisa bertemu?', 'Letakkan sisi terpanjang sebagai alas. Dua sisi lainnya berputar dari kedua ujungnya.', 'Lihat dua busur dari jangka ini. Busurnya harus berpotongan.', 'Jumlahkan dua sisi yang pendek, lalu bandingkan dengan sisi terpanjang. Jumlahnya harus lebih besar.', 'Contoh: 20 cm, 21 cm, 40 cm bisa karena 20 + 21 lebih dari 40. Sekarang coba soalmu.'],
      hintVisual: { type: 'busurPotong', ab: 9, ra: 6, rb: 5, label: ['', '', ''] },
    };
  }
  if (r < 0.5) {
    const jenis = pick(['persegi', 'panjang', 'jajar', 'belah', 'trapesium']), p = ri(4, 9), siku = jenis === 'persegi' || jenis === 'panjang', A = siku ? 90 : pick([50, 60, 65, 70, 75]), B = 180 - A;
    let t = jenis === 'persegi' || jenis === 'belah' ? p : ri(2, 8), tB = t; if (jenis === 'panjang' || jenis === 'jajar') while (t === p) tB = t = ri(2, 8); if (jenis === 'trapesium') { tB = t + ri(1, 3); }
    const sA = jenis === 'trapesium' ? pick([90, A]) : A, sB = jenis === 'trapesium' ? 180 - sA : B;
    return {
      node: 'g4b', kind: 'jadiBangun', prompt: 'Gambar garis AB ' + p + ' cm. Di A buat sudut ' + sA + '° dan tarik garis ' + t + ' cm. Di B buat sudut ' + sB + '° dan tarik garis ' + tB + ' cm. Hubungkan kedua ujungnya. Bangun apa yang terbentuk?', visual: null, answer: BANGUN[jenis],
      choices: susunP({ v: BANGUN[jenis], label: BANGUN[jenis], why: null }, shuffle(Object.keys(BANGUN).filter((k) => k !== jenis)).filter((k) => !(jenis === 'persegi') || k !== 'panjang').map((k) => ({ v: BANGUN[k], label: BANGUN[k], why: jenis === 'belah' && k === 'jajar' ? 'Keempat sisinya sama panjang, jadi ada nama yang lebih tepat.' : jenis === 'panjang' && k === 'jajar' ? 'Semua sudutnya 90°, jadi ada nama yang lebih tepat.' : jenis === 'persegi' && (k === 'jajar' || k === 'belah') ? 'Semua sudutnya 90° dan sisinya sama, jadi ada nama yang lebih tepat.' : CIRI[k] }))),
      hints: ['Gambar langkahnya satu per satu di kertas.', 'Dua garis dari A dan B itu sejajar, karena ' + sA + '° + ' + sB + '° = 180°.', 'Lihat gambar yang belum selesai ini.', (sA === 90 ? 'Sudutnya siku-siku. ' : 'Sudutnya bukan 90°. ') + (t === tB ? 'Kedua garis itu sama panjang' + (t === p ? ', dan sama juga dengan AB.' : ', tetapi berbeda dari AB.') : 'Kedua garis itu tidak sama panjang, jadi garis penutupnya miring.'), 'Contoh: layang-layang dibuat dari dua pasang sisi berdampingan yang sama panjang. Sekarang coba soalmu.'],
      hintVisual: { type: 'duaKaki', p, sA, sB, tA: t, tB },
    };
  }
  if (r < 0.72) {
    let ab, ra, rb; do { ab = ri(4, 9); ra = ri(3, 9); rb = ri(3, 9); } while (!bisa([ab, ra, rb]) || ra === rb || ab === ra || ab === rb);
    const sisi = pick(['AC', 'BC']), ans = sisi === 'AC' ? ra : rb;
    return {
      node: 'g4b', kind: 'busurJangka', prompt: 'Garis AB ' + ab + ' cm. Dari A dibuat busur berjari-jari ' + ra + ' cm, dari B busur berjari-jari ' + rb + ' cm. Keduanya bertemu di C. Berapa cm panjang ' + sisi + '?', visual: null, answer: ans,
      choices: susun(ans, [{ v: sisi === 'AC' ? rb : ra, why: 'Itu jari-jari busur dari ' + (sisi === 'AC' ? 'B' : 'A') + '. ' + sisi + ' berujung di ' + sisi[0] + '.' }, { v: ab, why: 'Itu panjang AB.' }, { v: ra + rb, why: 'Kedua jari-jari tidak dijumlahkan. ' + sisi + ' hanya satu garis.' }, { v: ans + 1, why: 'Hampir. Baca lagi jari-jari busurnya.' }], 4, { fmt: (v) => v + ' cm' }),
      hints: ['Semua titik pada busur berjarak sama dari pusatnya.', 'C terletak pada busur dari A dan juga pada busur dari B.', 'Lihat segitiga yang terbentuk ini.', sisi + ' menghubungkan ' + sisi[0] + ' dengan C. C ada pada busur yang berpusat di ' + sisi[0] + '.', 'Contoh: titik pada lingkaran berpusat P dan berjari-jari 20 cm selalu berjarak 20 cm dari P. Sekarang coba soalmu.'],
      hintVisual: { type: 'busurPotong', ab, ra, rb, label: ['?', '?', ab + ' cm'] },
    };
  }
  const T = pick<[string, string, [string, string][]]>([
    ['Kamu tahu panjang ketiga sisi segitiga. Alat apa yang paling tepat untuk menggambarnya?', 'Penggaris dan jangka', [['Penggaris dan busur derajat', 'Busur derajat untuk sudut, dan sudutnya belum diketahui.'], ['Busur derajat saja', 'Panjang sisinya harus diukur, dan busur derajat tidak mengukur panjang.'], ['Penggaris saja', 'Letak titik ketiga sulit ditebak tanpa busur dari kedua ujung.']]],
    ['Kamu tahu satu sisi segitiga dan dua sudut di ujungnya. Alat apa yang paling tepat?', 'Penggaris dan busur derajat', [['Penggaris dan jangka', 'Jangka untuk jarak yang sama. Di sini yang diketahui besar sudut.'], ['Jangka saja', 'Panjang sisi dan besar sudutnya harus diukur.'], ['Penggaris saja', 'Penggaris tidak bisa mengukur besar sudut.']]],
    ['Bagaimana memeriksa dua garis yang kamu gambar benar-benar sejajar?', 'Jaraknya sama di dua tempat yang berjauhan', [['Panjangnya sama', 'Dua garis sama panjang bisa saja berpotongan.'], ['Keduanya mendatar di buku', 'Garis sejajar boleh miring. Yang penting jaraknya tetap.'], ['Keduanya tidak berpotongan di kertas', 'Bisa jadi keduanya berpotongan di luar kertas.']]],
    ['Garis yang tegak lurus terhadap garis lain membentuk sudut berapa?', '90°', [['45°', 'Itu setengah dari sudut tegak lurus.'], ['180°', 'Itu sudut lurus, jadi kedua garisnya berimpit.'], ['60°', 'Itu sudut pada segitiga sama sisi.']]],
    ['Segitiga sama sisi 6 cm digambar dengan jangka. Berapa bukaan jangkanya?', '6 cm', [['3 cm', 'Dengan 3 cm, kedua busur hanya bersinggungan di tengah alas.'], ['12 cm', 'Sisinya akan menjadi 12 cm, bukan 6 cm.'], ['Berapa saja', 'Bukaan jangka menentukan panjang sisinya.']]],
    ['Langkah pertama menggambar segitiga bersisi 7 cm, 5 cm, dan 4 cm dengan jangka adalah …', 'Menggambar garis 7 cm dengan penggaris', [['Menggambar lingkaran di tengah kertas', 'Busur baru bisa dibuat setelah kedua pusatnya ada.'], ['Mengukur sudut dengan busur derajat', 'Sudutnya tidak diketahui.'], ['Menggambar titik puncaknya', 'Titik puncak ditemukan dari pertemuan dua busur.']]],
  ]);
  return {
    node: 'g4b', kind: 'caraGambar', prompt: T[0], visual: null, answer: T[1],
    choices: susunP({ v: T[1], label: T[1], why: null }, T[2].map(([v, why]) => ({ v, label: v, why }))),
    hints: ['Pikirkan apa yang diketahui, dan apa yang harus diukur.', 'Penggaris mengukur panjang, busur derajat mengukur sudut, jangka menjaga jarak tetap sama.', 'Lihat gambar segitiga yang dibuat dengan jangka ini.', 'Coba kerjakan langkahnya di kertas, lalu lihat pilihan mana yang cocok.', 'Contoh: menggambar lingkaran memakai jangka karena semua titik di tepinya berjarak sama dari pusat. Sekarang coba soalmu.'],
    hintVisual: { type: 'busurPotong', ab: 8, ra: 7, rb: 5, label: ['', '', ''] },
  };
}

const N = (id: NodeId, zona: InfoNode['zona'], title: string, short: string, gen: () => Soal, cp: string, bisaApa: string, rumah: string): InfoNode => ({ id, zona, title, short, gen, bonus: true, cp, bisa: bisaApa, rumah });
export const NODES4B: InfoNode[] = [
  N('b4e', 'bilangan4', 'Hitung cerdas', 'Cerdas', genCerdas, 'Memakai sifat operasi untuk berhitung dengan ringkas, pengayaan', 'Menukar urutan, mengelompokkan, dan memecah bilangan supaya hitungannya ringan', 'Hitung harga 6 barang seharga Rp9.900 di kepala. Ceritakan caramu.'),
  N('b4c', 'bilangan4', 'Pecahan campuran', 'Campuran', genCampur, 'Penjumlahan dan pengurangan pecahan campuran, pengayaan', 'Menaksir, menjumlah, dan mengurang pecahan campuran', 'Gabungkan dua resep yang memakai takaran seperti 1 1/2 dan 2 1/4 cangkir. Berapa cangkir semuanya?'),
  N('b4f', 'bilangan4', 'Pecahan kali dan bagi pecahan', 'Pec × pec', genPecPec, 'Perkalian dan pembagian pecahan dengan pecahan, pengayaan', 'Mengali dan membagi pecahan dengan pecahan, dan meramalkan hasilnya lebih besar atau lebih kecil', 'Lipat kertas menjadi 3 bagian, lalu lipat arah lain menjadi 4. Tunjukkan 2/3 dari 3/4.'),
  N('b4d', 'bilangan4', 'Desimal kali dan bagi desimal', 'Des × des', genDesDes, 'Perkalian dan pembagian desimal dengan desimal, pengayaan', 'Mengali dan membagi desimal dengan desimal lewat taksiran dan nilai tempat', 'Ukur panjang dan lebar meja dalam meter, misalnya 1,2 m dan 0,6 m. Hitung luasnya.'),
  N('g4b', 'geo4', 'Menggambar bangun', 'Gambar', genGambar, 'Menggambar segitiga dan segiempat dengan alat, pengayaan', 'Memilih alat dan langkah untuk menggambar segitiga dan segiempat dengan tepat', 'Gambar segitiga bersisi 6 cm, 7 cm, dan 8 cm dengan jangka. Ukur lagi ketiga sisinya.'),
];
