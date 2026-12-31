/* Alsyams Math Quest: level lanjutan Kepulauan Kali-Bagi. Membulatkan, sisa pembagian, hitung cepat, ciri habis dibagi,
   pecahan dari kumpulan, mililiter dan liter, dan sumbu simetri. Bentuk soalnya sama dengan zona lain. */
import { pick, ri, shuffle, susun, susunP } from './acak.ts';
import type { Calon, InfoNode, Nilai, NodeId, Soal, Visual } from './engine.ts';
import { fmtN, type Titik } from './pulau2.ts';

export type VisualP2b =
  /** n benda dalam k kelompok sama banyak, sisanya di luar. */
  | { type: 'bagiSisa'; n: number; k: number }
  /** n benda dalam baris berisi k. Baris terakhir boleh tidak penuh. */
  | { type: 'larikSisa'; n: number; k: number }
  /** Lompat 100 dari a, lalu balik sedikit supaya menjadi p. */
  | { type: 'lompatBalik'; a: number; p: number; plus: boolean }
  /** n benda dalam d kelompok sama banyak, `ambil` kelompok diwarnai. */
  | { type: 'bagianDari'; n: number; d: number; ambil: number }
  /** p roti, masing-masing dipotong a. Satu potong dari setiap roti diwarnai. */
  | { type: 'bagiRoti'; p: number; a: number }
  /** Kotak seratus: `isi` petak berwarna, atau semua kelipatan `kelipatan` diwarnai. */
  | { type: 'seratus'; isi?: number; kelipatan?: number }
  | { type: 'gelasUkur'; ml: number; maks: number; step: number; label: number; bantu?: boolean }
  /** Garis lipat: [sudut dari tegak searah jarum jam, geser dari pusat]. */
  | { type: 'lipat'; s: BangunLipat; garis?: Garis }
  | { type: 'huruf'; h: string; garis?: 'tegak' | 'datar' };
export type Garis = [number, number];

const N1 = (v: Nilai) => (typeof v === 'number' ? fmtN(v) : String(v));
const besar1 = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// ---------- Membulatkan ----------
const NAMA_BASIS: Record<number, string> = { 10: 'puluhan', 100: 'ratusan', 1000: 'ribuan' };
export const bulat = (n: number, b: number) => Math.floor((n + b / 2) / b) * b;
function genBulat(): Soal {
  const r = Math.random();
  if (r < 0.52) {
    const b = pick([10, 10, 100, 100, 1000]), lo = (b === 10 ? ri(1, 98) : b === 100 ? ri(1, 94) : ri(1, 8)) * b, tengah = Math.random() < 0.15;
    const langkah = b === 10 ? 1 : b / 10, geser = tengah ? b / 2 : b === 10 ? ri(1, 9) : ri(1, 9) * langkah + (b === 100 ? ri(0, 9) : ri(0, 9) * 10), n = lo + geser, hi = lo + b, ans = bulat(n, b), lain = ans === lo ? hi : lo, b2 = b === 10 ? 100 : b / 10;
    return {
      node: 'b2r', kind: 'bulatkan', prompt: 'Bulatkan ' + fmtN(n) + ' ke ' + NAMA_BASIS[b] + ' terdekat.', visual: null, answer: ans,
      choices: susun(ans, [
        { v: lain, why: geser === b / 2 ? fmtN(n) + ' tepat di tengah. Kesepakatannya, yang di tengah dibulatkan ke atas.' : 'Ukur jaraknya. Dari ' + fmtN(n) + ' ke ' + fmtN(lain) + ' masih ' + fmtN(Math.abs(lain - n)) + '. Ada ' + NAMA_BASIS[b] + ' yang lebih dekat.' },
        n % b2 && bulat(n, b2) !== lain ? { v: bulat(n, b2), why: 'Itu dibulatkan ke ' + NAMA_BASIS[b2] + '. Yang diminta ' + NAMA_BASIS[b] + '.' } : null,
        { v: ans === lo ? lo - b : hi + b, why: 'Terlalu jauh. ' + fmtN(n) + ' ada di antara ' + fmtN(lo) + ' dan ' + fmtN(hi) + '.' },
        { v: ans === lo ? hi + b : lo - b, why: 'Terlalu jauh. ' + fmtN(n) + ' ada di antara ' + fmtN(lo) + ' dan ' + fmtN(hi) + '.' },
      ], 4, { max: 11000, fmt: N1 }),
      hints: ['Kita mencari bilangan ' + NAMA_BASIS[b] + ' yang paling dekat dengan ' + fmtN(n) + '.', fmtN(n) + ' ada di antara ' + fmtN(lo) + ' dan ' + fmtN(hi) + '. Mana yang lebih dekat?', 'Lihat garis bilangan. Panah menunjuk ' + fmtN(n) + '.',
        'Dari ' + fmtN(n) + ' mundur ke ' + fmtN(lo) + ' berjarak ' + fmtN(geser) + '. Maju ke ' + fmtN(hi) + ' berjarak ' + fmtN(b - geser) + '.' + (geser === b / 2 ? ' Jaraknya sama, jadi pakai kesepakatan: bulatkan ke atas.' : ''),
        'Contoh: 263 ke puluhan terdekat menjadi 260, dan ke ratusan terdekat menjadi 300. Sekarang coba soalmu.'],
      hintVisual: { type: 'garisN', lo, hi, step: b / 10, label: b, panah: n },
    };
  }
  if (r < 0.74) {
    const b = pick([10, 100]), T = ri(2, 9) * b, h = b / 2, ans = pick([T - h + ri(0, h - 1), T + ri(1, h - 1)]);
    const luar = shuffle([T - h - 1, T + h, T + h + ri(1, h - 1), T - h - ri(2, h - 1)]);
    return {
      node: 'b2r', kind: 'mungkinAsal', prompt: 'Sebuah bilangan dibulatkan ke ' + NAMA_BASIS[b] + ' terdekat menjadi ' + fmtN(T) + '. Mana yang mungkin bilangan awalnya?', visual: null, answer: ans,
      choices: susun(ans, luar.map((v) => ({ v, why: fmtN(v) + ' lebih dekat ke ' + fmtN(bulat(v, b)) + (v === T + h ? ', karena yang tepat di tengah dibulatkan ke atas.' : '.') })), 4, { fmt: N1 }),
      hints: ['Kita bekerja mundur: hasil pembulatannya sudah diketahui.', 'Bulatkan setiap pilihan ke ' + NAMA_BASIS[b] + ' terdekat, lalu lihat mana yang cocok.', 'Lihat garis bilangan di sekitar ' + fmtN(T) + '. Bilangan yang dekat dengannya ada di sekitar titik itu.',
        (ans === T - h ? 'Bilangan yang tepat di tengah dibulatkan ke atas. Bilangan mana yang tepat di tengah antara ' + fmtN(T - b) + ' dan ' + fmtN(T) + '?' : 'Bilangan awalnya paling kecil ' + fmtN(T - h) + ' dan harus kurang dari ' + fmtN(T + h) + '.'), 'Contoh: 48, 51, dan 54 semuanya dibulatkan ke puluhan terdekat menjadi 50. Sekarang coba soalmu.'],
      hintVisual: { type: 'garisN', lo: T - b, hi: T + b, step: b / 10, label: b, tanda: [T] },
    };
  }
  if (r < 0.88) {
    const a = ri(1, 5), c = ri(1, 9 - a), x = a * 100 + pick([-1, 1]) * ri(1, 19), y = c * 100 + pick([-1, 1]) * ri(1, 19), ans = (a + c) * 100;
    return {
      node: 'b2r', kind: 'taksirTambah', prompt: 'Hasil ' + x + ' + ' + y + ' paling dekat dengan …', visual: null, answer: ans,
      choices: susun(ans, [{ v: ans + 100, why: 'Terlalu banyak. Bulatkan dulu setiap bilangan ke ratusan terdekat.' }, { v: ans - 100, why: 'Terlalu sedikit. Bulatkan dulu setiap bilangan ke ratusan terdekat.' }, { v: Math.abs(a - c) * 100, why: 'Itu kalau dikurangi. Tanda + berarti digabung.' }, { v: (a + c) * 10, why: 'Nolnya kurang satu. ' + a + ' ratusan ditambah ' + c + ' ratusan.' }].filter((z) => z.v > 0), 4, { fmt: N1 }),
      hints: ['Kita tidak perlu hasil yang tepat, cukup kira-kiranya.', 'Bulatkan ' + x + ' ke ratusan terdekat. Lakukan juga pada ' + y + '.', 'Lihat model batang. Bilangannya sudah dibulatkan.', x + ' dekat dengan ' + a * 100 + ', dan ' + y + ' dekat dengan ' + c * 100 + '. Gabungkan keduanya.', 'Contoh: 197 + 612 kira-kira 200 + 600, yaitu 800. Sekarang coba soalmu.'],
      hintVisual: { type: 'model', total: null, bagian: [a * 100, c * 100] },
    };
  }
  const t = ri(2, 6), k = ri(3, 9), x = t * 10 + pick([-1, 1]), ans = t * 10 * k;
  return {
    node: 'b2r', kind: 'taksirKali', prompt: 'Hasil ' + x + ' × ' + k + ' paling dekat dengan …', visual: null, answer: ans,
    choices: susun(ans, [{ v: t * k, why: 'Nolnya hilang. ' + t * 10 + ' adalah ' + t + ' puluhan, bukan ' + t + '.' }, { v: t * 10 + k, why: 'Itu kalau dijumlahkan. Tanda × berarti ' + k + ' kelompok.' }, { v: ans + 100, why: 'Terlalu banyak. Bulatkan ' + x + ' ke puluhan terdekat dulu.' }, { v: ans - 50, why: 'Terlalu sedikit. Bulatkan ' + x + ' ke puluhan terdekat dulu.' }].filter((z) => z.v > 0), 4, { fmt: N1 }),
    hints: ['Kita mencari hasil kira-kira, jadi bilangannya boleh dibuat lebih mudah.', 'Bulatkan ' + x + ' ke puluhan terdekat.', 'Lihat garis bilangan. ' + x + ' dekat dengan puluhan yang mana?', 'Hitung ' + t + ' × ' + k + ' dulu, lalu ingat bahwa yang dikalikan adalah puluhan.', 'Contoh: 71 × 2 kira-kira 70 × 2, yaitu 140. Sekarang coba soalmu.'],
    hintVisual: { type: 'garisN', lo: (t - 1) * 10, hi: (t + 1) * 10, step: 1, label: 10, panah: x },
  };
}

// ---------- Pembagian dengan sisa ----------
function genSisa(): Soal {
  const r = Math.random(), k = ri(3, 8), q = ri(2, k > 6 ? 5 : 7), s = ri(1, k - 1), n = k * q + s, x = pick(['kelereng', 'permen', 'stiker', 'jeruk', 'kancing']);
  const bantu: Visual = { type: 'bagiSisa', n, k }, uji = 'Contoh: 17 : 5. Lima kali 3 sama dengan 15, dan 17 lebih 2 dari 15. Jadi hasilnya 3 sisa 2. Sekarang coba soalmu.';
  if (r < 0.28) return {
    node: 'b2s', kind: 'sisaBagi', prompt: n + ' ' + x + ' dibagikan sama banyak ke ' + k + ' kotak. Berapa ' + x + ' yang tersisa?', visual: null, answer: s,
    choices: susun(s, [{ v: q, why: 'Itu isi setiap kotak. Yang ditanya sisanya.' }, { v: s + k, why: 'Sisanya masih cukup untuk mengisi setiap kotak satu lagi.' }, { v: k - s, why: 'Itu banyaknya yang kurang supaya setiap kotak bertambah satu.' }, { v: 0, why: 'Tidak habis. Hitung ' + k + ' × ' + q + ', lalu bandingkan dengan ' + n + '.' }]),
    hints: ['Sisa adalah ' + x + ' yang tidak cukup lagi untuk dibagi rata.', 'Cari hasil kali ' + k + ' yang paling dekat dengan ' + n + ' tetapi tidak melebihinya.', 'Lihat gambar. Yang berwarna merah tidak masuk kotak.', k + ' × ' + q + ' = ' + k * q + '. Berapa lagi sampai ' + n + '?', uji], hintVisual: bantu,
  };
  if (r < 0.5) {
    const L = (a: number, b: number) => a + ' sisa ' + b, ans = L(q, s);
    return {
      node: 'b2s', kind: 'tulisSisa', prompt: n + ' : ' + k + ' = ?', say: n + ' dibagi ' + k + ' sama dengan berapa, sisa berapa?', visual: null, answer: ans,
      choices: susunP({ v: ans, label: ans, why: null }, [
        { v: L(q - 1, s + k), why: 'Sisanya ' + (s + k) + ', masih cukup untuk satu kelompok berisi ' + k + ' lagi.' }, s !== q ? { v: L(s, q), why: 'Terbalik. Hasil baginya ditulis dulu, baru sisanya.' } : null,
        { v: L(q + 1, s), why: k + ' × ' + (q + 1) + ' = ' + k * (q + 1) + ', sudah lebih dari ' + n + '.' }, { v: L(q, s === 1 ? 2 : s - 1), why: 'Hasil baginya tepat. Hitung lagi selisih ' + n + ' dan ' + k * q + '.' }, { v: L(q, 0), why: k + ' × ' + q + ' = ' + k * q + ', belum sampai ' + n + '.' },
      ].map((c) => c && { ...c, label: c.v })),
      hints: ['Kita mencari berapa kelompok berisi ' + k + ' yang ada di dalam ' + n + '.', 'Sebut kelipatan ' + k + ' sampai hampir ' + n + '.', 'Lihat pembagiannya. Hitung isi satu kotak dan yang di luar.', 'Kelipatan yang terdekat adalah ' + k * q + '. Berapa kali ' + k + ' itu, dan berapa selisihnya dari ' + n + '?', uji], hintVisual: bantu,
    };
  }
  if (r < 0.78) {
    const [orang, wadah] = pick([['anak', 'mobil'], ['tamu', 'meja'], ['telur', 'wadah'], ['buku', 'kardus']]), ans = q + 1;
    return {
      node: 'b2s', kind: 'keAtas', prompt: 'Satu ' + wadah + ' muat ' + k + ' ' + orang + '. Ada ' + n + ' ' + orang + '. Paling sedikit berapa ' + wadah + ' supaya semuanya muat?', visual: null, answer: ans,
      choices: susun(ans, [{ v: q, why: q + ' ' + wadah + ' baru muat ' + k * q + ' ' + orang + '. Masih ada yang belum kebagian tempat.' }, { v: q + 2, why: 'Kelebihan satu ' + wadah + '. ' + besar1(wadah) + ' terakhir kosong.' }, { v: s, why: 'Itu banyaknya ' + orang + ' yang tersisa, bukan banyaknya ' + wadah + '.' }, { v: k, why: 'Itu muatan satu ' + wadah + '.' }]),
      hints: ['Semua ' + orang + ' harus kebagian tempat, termasuk sisanya.', 'Hitung dulu ' + n + ' : ' + k + '. Apakah ada sisa?', 'Lihat gambar. Setiap baris berisi ' + k + ' ' + orang + '. Baris terakhir tidak penuh.', q + ' ' + wadah + ' penuh berisi ' + k * q + ' ' + orang + '. Sisanya ' + s + ' ' + orang + '. Mereka duduk atau disimpan di mana?', 'Contoh: 11 anak, satu perahu muat 5 anak. Dua perahu baru muat 10 anak, jadi perlu 3 perahu. Sekarang coba soalmu.'],
      hintVisual: { type: 'larikSisa', n, k },
    };
  }
  const [alat, jadi] = pick([['manik', 'gelang'], ['roda', 'gerobak'], ['kelopak', 'bunga kertas'], ['paku', 'rak']]);
  return {
    node: 'b2s', kind: 'keBawah', prompt: 'Satu ' + jadi + ' memerlukan ' + k + ' ' + alat + '. Ada ' + n + ' ' + alat + '. Paling banyak berapa ' + jadi + ' yang bisa jadi?', visual: null, answer: q,
    choices: susun(q, [{ v: q + 1, why: besar1(jadi) + ' terakhir kekurangan ' + alat + '. Sisanya hanya ' + s + '.' }, { v: s, why: 'Itu sisa ' + alat + 'nya. Yang ditanya banyaknya ' + jadi + '.' }, { v: n - k, why: 'Itu ' + alat + ' yang tersisa setelah satu ' + jadi + ' jadi.' }, { v: k, why: 'Itu keperluan satu ' + jadi + '.' }]),
    hints: ['Satu ' + jadi + ' baru jadi kalau ' + alat + 'nya lengkap.', 'Hitung dulu ' + n + ' : ' + k + '. Apakah ada sisa?', 'Lihat gambar. Satu baris penuh cukup untuk satu ' + jadi + '.', 'Baris yang penuh memakai ' + k * q + ' ' + alat + '. Sisanya ' + s + ', kurang dari ' + k + '. Bisakah dibuat satu lagi?', 'Contoh: satu mainan perlu 4 roda dan ada 11 roda. Jadi 2 mainan, dan 3 roda tersisa. Sekarang coba soalmu.'],
    hintVisual: { type: 'larikSisa', n, k },
  };
}

// ---------- Hitung cepat ----------
function genCepat(): Soal {
  const r = Math.random();
  if (r < 0.28) {
    const ribu = Math.random() < 0.35, T = ribu ? 1000 : 100, st = ribu ? 10 : 1, a = (ri(1, 8) * 10 + ri(1, 9)) * st, ans = T - a;
    return {
      node: 'b2c', kind: 'genapkan', prompt: a + ' + __ = ' + fmtN(T), say: a + ' ditambah berapa supaya menjadi ' + fmtN(T) + '?', visual: null, answer: ans,
      choices: susun(ans, [{ v: ans + 10 * st, why: a + ' + ' + (ans + 10 * st) + ' = ' + fmtN(T + 10 * st) + '. Satu ' + (ribu ? 'ratusan' : 'puluhan') + ' sudah terbentuk dari ' + (ribu ? 'puluhannya' : 'satuannya') + '.' }, { v: ans - 10 * st, why: a + ' + ' + (ans - 10 * st) + ' = ' + fmtN(T - 10 * st) + '. Masih kurang.' }, { v: a, why: a + ' + ' + a + ' = ' + fmtN(2 * a) + ', bukan ' + fmtN(T) + '.' }, { v: ans + st, why: 'Kelebihan ' + st + '. Periksa angka ' + (ribu ? 'puluhannya' : 'satuannya') + '.' }].filter((c) => c.v > 0 && c.v !== ans)),
      hints: ['Kita mencari pasangan ' + a + ' supaya genap ' + fmtN(T) + '.', 'Maju dulu dari ' + a + ' ke ' + (ribu ? 'ratusan' : 'puluhan') + ' berikutnya.', ribu ? 'Lihat garis bilangan. Ada dua lompatan.' : 'Lihat kotak seratus. Hitung petak yang masih kosong.',
        'Dari ' + a + ' ke ' + Math.ceil(a / (10 * st)) * 10 * st + ' maju ' + (Math.ceil(a / (10 * st)) * 10 * st - a) + '. Dari sana ke ' + fmtN(T) + ' maju ' + (T - Math.ceil(a / (10 * st)) * 10 * st) + ' lagi.', 'Contoh: 28 maju 2 menjadi 30, lalu maju 70 menjadi 100. Jadi pasangannya 72. Sekarang coba soalmu.'],
      hintVisual: ribu ? { type: 'garisN', lo: 0, hi: 1000, step: 100, label: 500, tanda: [a, Math.ceil(a / 100) * 100, 1000] } : { type: 'seratus', isi: a },
    };
  }
  if (r < 0.54) {
    const plus = Math.random() < 0.6, d = pick([1, 1, 2]), p = 100 - d, a = plus ? ri(120, 880) : ri(220, 980), ans = plus ? a + p : a - p;
    return {
      node: 'b2c', kind: 'hampirRatus', prompt: a + (plus ? ' + ' : ' − ') + p + ' = ?', visual: null, answer: ans,
      choices: susun(ans, [{ v: plus ? a + 100 : a - 100, why: 'Itu kalau ' + (plus ? 'ditambah' : 'dikurangi') + ' 100. Padahal ' + p + ' kurang ' + d + ' dari 100.' }, { v: plus ? a + 100 + d : a - 100 - d, why: plus ? 'Kamu sudah menambah kebanyakan, jadi ' + d + ' harus diambil lagi, bukan ditambah.' : 'Kamu sudah mengurangi kebanyakan, jadi ' + d + ' harus dikembalikan, bukan dikurangi lagi.' }, { v: plus ? ans - 10 : ans + 10, why: 'Selisih 10. Coba lewat 100 dulu, lalu perbaiki.' }, { v: plus ? a - p : a + p, why: plus ? 'Tanda + berarti ditambah.' : 'Tanda − berarti dikurangi.' }], 4, { fmt: N1 }),
      hints: [p + ' hampir 100. Itu bisa dimanfaatkan.', (plus ? 'Tambah' : 'Kurangi') + ' 100 dulu, karena lebih mudah.', 'Lihat garis bilangan. Lompat 100, lalu balik sedikit.', 'Setelah ' + (plus ? 'ditambah' : 'dikurangi') + ' 100 menjadi ' + fmtN(plus ? a + 100 : a - 100) + '. Kelebihannya ' + d + '. Perbaiki.', plus ? 'Contoh: 57 + 99. Hitung 57 + 100 = 157, lalu ambil 1, jadi 156. Sekarang coba soalmu.' : 'Contoh: 157 − 99. Hitung 157 − 100 = 57, lalu kembalikan 1, jadi 58. Sekarang coba soalmu.'],
      hintVisual: { type: 'lompatBalik', a, p, plus },
    };
  }
  if (r < 0.76) {
    const [x, y] = pick([[2, 5], [2, 5], [4, 5], [2, 50], [4, 25]]), z = ri(3, 9) + (Math.random() < 0.4 ? 4 : 0);
    if (z === x || z === y) return genCepat();
    const ans = x * y * z, [a, b, c] = Math.random() < 0.5 ? [x, z, y] : [y, z, x];
    return {
      node: 'b2c', kind: 'urutKali', prompt: a + ' × ' + b + ' × ' + c + ' = ?', visual: null, answer: ans,
      choices: susun(ans, [{ v: x * y, why: 'Itu baru ' + x + ' × ' + y + '. Masih harus dikali ' + z + '.' }, { v: a * b, why: 'Itu baru dua bilangan pertama. Masih harus dikali ' + c + '.' }, { v: x + y + z, why: 'Itu penjumlahan. Soalnya perkalian.' }, { v: x * y + z, why: z + ' juga dikalikan, bukan ditambahkan.' }, { v: ans + x * y, why: 'Kelebihan satu kelompok berisi ' + x * y + '.' }], 4, { fmt: N1 }),
      hints: ['Pada perkalian, urutannya boleh ditukar. Hasilnya tetap.', 'Cari dua bilangan yang hasil kalinya puluhan atau ratusan bulat.', 'Lihat kelompok ini. Setiap kelompok berisi ' + x + ' × ' + y + '.', 'Kalikan ' + x + ' dan ' + y + ' dulu, hasilnya ' + x * y + '. Lalu kalikan dengan ' + z + '.', 'Contoh: 5 × 17 × 2. Kalikan 5 × 2 = 10 dulu, lalu 10 × 17 = 170. Sekarang coba soalmu.'],
      hintVisual: { type: 'model', total: null, bagian: Array.from({ length: Math.min(z, 9) }, () => x * y) },
    };
  }
  const a = ri(3, 9), u = ri(1, 9), b = 10 + u, ans = a * b;
  if (Math.random() < 0.4 && u !== a) return {
    node: 'b2c', kind: 'pecahKali', prompt: a + ' × ' + b + ' sama dengan ' + a + ' × 10 ditambah ' + a + ' × __', visual: null, answer: u,
    choices: susun(u, [{ v: b, why: b + ' sudah dipecah menjadi 10 dan sisanya. Yang ditulis hanya sisanya.' }, { v: 10, why: '10 sudah dipakai. Berapa lagi supaya menjadi ' + b + '?' }, { v: a, why: 'Itu banyaknya kelompok. Yang dipecah adalah ' + b + '.' }, { v: a * u, why: 'Itu hasil kalinya. Yang ditanya bilangan pengalinya.' }]),
    hints: ['Bilangan ' + b + ' dipecah menjadi dua bagian supaya mudah dikali.', 'Bagian pertamanya 10. Berapa bagian keduanya?', 'Lihat susunan titik yang dipotong menjadi dua.', b + ' − 10 menghasilkan bagian yang kedua.', 'Contoh: 2 × 13 sama dengan 2 × 10 ditambah 2 × 3. Sekarang coba soalmu.'],
    hintVisual: { type: 'larik', r: a, k: b, potong: 10 },
  };
  return {
    node: 'b2c', kind: 'kaliBelasan', prompt: a + ' × ' + b + ' = ?', visual: null, answer: ans,
    choices: susun(ans, [{ v: a * 10, why: 'Itu baru ' + a + ' × 10. Masih ada ' + a + ' × ' + u + '.' }, { v: a * 10 + u, why: u + ' juga harus dikali ' + a + '.' }, { v: a + b, why: 'Itu penjumlahan. Soalnya perkalian.' }, { v: ans - a, why: 'Kurang satu kelompok berisi ' + a + '.' }]),
    hints: ['Pecah ' + b + ' menjadi 10 dan ' + u + '.', 'Kalikan ' + a + ' dengan setiap bagiannya, lalu gabungkan.', 'Lihat susunan titik. Bagian kirinya ' + a + ' × 10.', a + ' × 10 = ' + a * 10 + ' dan ' + a + ' × ' + u + ' = ' + a * u + '. Gabungkan.', 'Contoh: 2 × 13 sama dengan 20 + 6, yaitu 26. Sekarang coba soalmu.'],
    hintVisual: { type: 'larik', r: a, k: b, potong: 10 },
  };
}

// ---------- Ciri habis dibagi ----------
const CIRI: Record<number, string> = { 2: 'angka terakhirnya 0, 2, 4, 6, atau 8', 5: 'angka terakhirnya 0 atau 5', 10: 'angka terakhirnya 0', 25: 'dua angka terakhirnya 00, 25, 50, atau 75', 50: 'dua angka terakhirnya 00 atau 50', 100: 'dua angka terakhirnya 00' };
const ekor = (n: number, d: number) => (d < 25 ? 'Angka terakhirnya ' + (n % 10) : 'Dua angka terakhirnya ' + String(n % 100).padStart(2, '0'));
function genHabis(): Soal {
  const r = Math.random(), d = pick([2, 5, 5, 10, 25, 50, 100]), acak = () => (d < 25 ? ri(21, 999) : ri(201, 4999)), cari = (habis: boolean) => { let n; do { n = acak(); if (habis) n -= n % d; else if (Math.random() < 0.5 && d >= 10) n -= n % (d === 10 ? 5 : d === 25 ? 10 : 25); } while ((n % d === 0) !== habis || n < 20); return n; };
  const bantu: Visual = d <= 25 ? { type: 'seratus', kelipatan: d } : { type: 'garisN', lo: 0, hi: 500, step: d, label: 100 };
  if (r < 0.42) {
    const ans = cari(true), S = new Set<number>(); while (S.size < 3) S.add(cari(false));
    return {
      node: 'b2h', kind: 'habisMana', prompt: 'Mana yang habis dibagi ' + d + '?', visual: null, answer: ans,
      choices: susun(ans, [...S].map((v) => ({ v, why: ekor(v, d) + '. Bilangan yang habis dibagi ' + d + ' ' + CIRI[d] + '.' })), 4, { fmt: N1 }),
      hints: ['Habis dibagi ' + d + ' berarti tidak ada sisa.', 'Kita tidak perlu membagi. Cukup lihat ' + (d < 25 ? 'angka terakhirnya.' : 'dua angka terakhirnya.'), 'Lihat kelipatan ' + d + ' ini. Apa yang sama pada ' + (d < 25 ? 'angka terakhirnya' : 'dua angka terakhirnya') + '?', 'Bilangan yang habis dibagi ' + d + ' ' + CIRI[d] + '. Periksa satu per satu.', d < 25 ? 'Contoh: 7.340 habis dibagi 2, 5, dan 10 karena angka terakhirnya 0. Sekarang coba soalmu.' : 'Contoh: 7.300 habis dibagi 25, 50, dan 100 karena dua angka terakhirnya 00. Sekarang coba soalmu.'],
      hintVisual: bantu,
    };
  }
  if (r < 0.62) {
    const ya = Math.random() < 0.5, n = cari(ya);
    return {
      node: 'b2h', kind: 'apakahHabis', prompt: 'Apakah ' + fmtN(n) + ' habis dibagi ' + d + '?', visual: null, answer: ya ? 'ya' : 'tidak',
      choices: [{ v: 'ya', label: 'Ya, habis', why: ya ? null : ekor(n, d) + '. Bilangan yang habis dibagi ' + d + ' ' + CIRI[d] + '.' }, { v: 'tidak', label: 'Tidak, ada sisanya', why: ya ? ekor(n, d) + '. Itu ciri kelipatan ' + d + '.' : null }],
      hints: ['Habis dibagi ' + d + ' berarti ' + fmtN(n) + ' adalah kelipatan ' + d + '.', 'Tidak perlu membagi. Lihat ' + (d < 25 ? 'angka terakhirnya.' : 'dua angka terakhirnya.'), 'Lihat kelipatan ' + d + ' ini. Bandingkan ' + (d < 25 ? 'angka terakhirnya' : 'dua angka terakhirnya') + ' dengan ' + fmtN(n) + '.', 'Kelipatan ' + d + ' ' + CIRI[d] + '.', d < 25 ? 'Contoh: 81 tidak habis dibagi 2, 5, atau 10 karena angka terakhirnya 1. Sekarang coba soalmu.' : 'Contoh: 810 tidak habis dibagi 25, 50, atau 100 karena dua angka terakhirnya 10. Sekarang coba soalmu.'],
      hintVisual: bantu,
    };
  }
  if (r < 0.8) {
    const p = ri(1, 9), q = ri(1, 9), jenis = pick(['5ganjil', '5genap', '5ganjil', '100']), ans = jenis === '5ganjil' ? 5 : 0;
    if (jenis === '100') return {
      node: 'b2h', kind: 'angkaHilang', prompt: 'Bilangan ' + p + '.' + q + '□0 habis dibagi 100. Angka berapa di kotak?', say: 'Bilangan empat angka ini habis dibagi 100. Angka berapa di kotak?', visual: null, answer: 0,
      choices: susun(0, [{ v: 5, why: p + '.' + q + '50 habis dibagi 50, tetapi dibagi 100 masih bersisa 50.' }, { v: 1, why: p + '.' + q + '10 habis dibagi 10, tetapi dibagi 100 masih bersisa 10.' }, { v: 2, why: 'Dua angka terakhirnya 20, jadi dibagi 100 masih bersisa.' }]),
      hints: ['Kelipatan 100 selalu punya ciri yang sama.', 'Tulis beberapa kelipatan 100: 100, 200, 300. Perhatikan dua angka terakhirnya.', 'Lihat garis bilangan kelipatan 100.', 'Angka paling kanannya sudah tepat. Angka puluhannya juga tidak boleh meninggalkan sisa.', 'Contoh: 4.300 habis dibagi 100, tetapi 4.310 bersisa 10. Sekarang coba soalmu.'],
      hintVisual: { type: 'garisN', lo: 0, hi: 500, step: 100, label: 100 },
    };
    return {
      node: 'b2h', kind: 'angkaHilang', prompt: 'Bilangan ' + p + q + '□ habis dibagi 5 dan ' + (ans ? 'ganjil' : 'genap') + '. Angka berapa di kotak?', visual: null, answer: ans,
      choices: susun(ans, [{ v: 5 - ans, why: 'Memang habis dibagi 5, tetapi bilangannya menjadi ' + (ans ? 'genap.' : 'ganjil.') }, { v: ans ? 1 : 2, why: 'Angka terakhir ' + (ans ? 1 : 2) + ' membuat bilangannya bersisa kalau dibagi 5.' }, { v: ans ? 3 : 8, why: 'Angka terakhir ' + (ans ? 3 : 8) + ' membuat bilangannya bersisa kalau dibagi 5.' }]),
      hints: ['Ada dua syarat yang harus dipenuhi sekaligus.', 'Pakai syarat pertama dulu: kelipatan 5. Angka terakhirnya hanya punya dua kemungkinan.', 'Lihat kelipatan 5 yang diwarnai. Ada dua kolom.', 'Dari dua kemungkinan itu, pilih yang membuat bilangannya ' + (ans ? 'ganjil.' : 'genap.'), 'Contoh: 235 dan 230 sama-sama habis dibagi 5. Yang satu ganjil, yang satu genap. Sekarang coba soalmu.'],
      hintVisual: { type: 'seratus', kelipatan: 5 },
    };
  }
  const L: Record<string, string> = { genap: 'Selalu genap', ganjil: 'Selalu ganjil', kadang: 'Kadang ganjil, kadang genap' };
  const [a, op, b, ans, c1, c2] = pick<[string, string, string, string, string, string]>([['Ganjil', '+', 'ganjil', 'genap', '3 + 5 = 8', '7 + 1 = 8'], ['Ganjil', '+', 'genap', 'ganjil', '3 + 4 = 7', '5 + 2 = 7'], ['Genap', '+', 'genap', 'genap', '4 + 6 = 10', '2 + 8 = 10'], ['Ganjil', '×', 'ganjil', 'ganjil', '3 × 5 = 15', '7 × 3 = 21'], ['Ganjil', '×', 'genap', 'genap', '3 × 4 = 12', '5 × 2 = 10'], ['Genap', '−', 'ganjil', 'ganjil', '8 − 3 = 5', '10 − 1 = 9']]);
  return {
    node: 'b2h', kind: 'ganjilGenapHasil', prompt: a + ' ' + op + ' ' + b + ', hasilnya …', visual: null, answer: ans,
    choices: susunP({ v: ans, label: L[ans], why: null }, ['genap', 'ganjil', 'kadang'].filter((x) => x !== ans).map((x) => ({ v: x, label: L[x], why: x === 'kadang' ? 'Coba beberapa pasang bilangan. ' + c1 + ' dan ' + c2 + '. Jenis hasilnya sama terus.' : 'Coba dengan bilangan: ' + c1 + '.' }))),
    hints: ['Kita mencari aturan yang berlaku untuk semua bilangan, bukan satu contoh saja.', 'Pilih sendiri dua bilangan kecil yang cocok, lalu hitung. Coba lagi dengan pasangan lain.', 'Ingat gambar ini. Bilangan ganjil selalu punya satu titik yang sendirian.', op === '×' ? 'Bayangkan perkalian sebagai kelompok. Apakah titik yang sendirian bisa dipasangkan semua?' : 'Apa yang terjadi pada titik yang sendirian saat kedua bilangan itu ' + (op === '+' ? 'digabung?' : 'dikurangkan?'), 'Contoh aturan lain: genap × genap. 2 × 4 = 8 dan 6 × 2 = 12, keduanya habis dibagi 2. Sekarang coba soalmu.'],
    hintVisual: { type: 'pasangan', n: 7 },
  };
}

// ---------- Pecahan dari kumpulan ----------
const fpb = (a: number, b: number): number => (b ? fpb(b, a % b) : a);
function genBagian(): Soal {
  const r = Math.random(), x = pick(['jeruk', 'kelereng', 'stiker', 'permen', 'kue']);
  if (r < 0.48) {
    const d = pick([2, 3, 4, 5, 6, 8, 10]), n = d === 2 ? 1 : Math.random() < 0.35 ? 1 : ri(2, d - 1), satu = ri(2, d > 6 ? 4 : 6), N = d * satu, ans = satu * n;
    return {
      node: 'b2q', kind: 'bagianDari', prompt: n + '/' + d + ' dari ' + N + ' ' + x + ' adalah berapa ' + x + '?', visual: null, answer: ans,
      choices: susun(ans, [
        n > 1 ? { v: satu, why: 'Itu baru 1/' + d + '. Yang diambil ' + n + ' bagian.' } : null, { v: N - ans, why: 'Itu sisanya, bukan ' + n + '/' + d + '-nya.' }, { v: N - d, why: N + ' dibagi ' + d + ' bagian, bukan dikurangi ' + d + '.' },
        { v: ans + satu, why: 'Kelebihan satu bagian. Ambil ' + n + ' dari ' + d + ' bagian.' }, { v: d, why: 'Itu banyak bagiannya. Hitung isi bagian yang diambil.' },
      ].filter((c) => !c || c.v !== ans)),
      hints: [n + '/' + d + ' dari ' + N + ' berarti dibagi ' + d + ' sama banyak, lalu diambil ' + n + ' bagian.', 'Hitung dulu ' + N + ' : ' + d + '. Itu isi satu bagian.', 'Lihat pembagiannya. Bagian yang diambil kuberi warna.', n > 1 ? 'Satu bagian berisi ' + satu + '. Yang diambil ' + n + ' bagian.' : 'Yang diambil hanya satu bagian. Hitung isinya.', 'Contoh: 2/3 dari 27. Satu bagian 27 : 3 = 9, jadi dua bagian 18. Sekarang coba soalmu.'],
      hintVisual: { type: 'bagianDari', n: N, d, ambil: n },
    };
  }
  if (r < 0.78) {
    let a, p; do { a = ri(3, 8); p = ri(2, a - 1); } while (fpb(a, p) > 1);
    const L = (n: number, d: number) => n + '/' + d, ans = L(p, a), k = pick(['roti', 'pizza', 'cokelat']), C = (v: string, why: string): Calon => ({ v, label: v + ' ' + k, why });
    return {
      node: 'b2q', kind: 'bagiRoti', prompt: p + ' ' + k + ' dibagi rata untuk ' + a + ' anak. Setiap anak mendapat berapa bagian?', visual: null, answer: ans,
      choices: susunP({ v: ans, label: ans + ' ' + k, why: null }, [C(L(a, p), 'Terbalik. ' + a + ' anak berbagi ' + p + ' ' + k + ', jadi setiap anak mendapat kurang dari satu.'), C(L(1, a), 'Itu bagian dari satu ' + k + ' saja. Ada ' + p + ' ' + k + '.'), p + 1 < a ? C(L(p, a + 1), 'Anaknya ada ' + a + ', bukan ' + (a + 1) + '.') : C(L(1, p), 'Itu kalau satu ' + k + ' dibagi untuk ' + p + ' anak.'), C(L(a - 1, a + 1), 'Hitung lagi banyak ' + k + ' dan banyak anaknya.')].filter((c) => { const [m, n] = c.v!.toString().split('/').map(Number); return m * a !== n * p; })),
      hints: ['Kita membagi ' + p + ' ' + k + ' sama banyak untuk ' + a + ' anak.', 'Potong setiap ' + k + ' menjadi ' + a + ' bagian yang sama besar.', 'Lihat potongan untuk satu anak. Ia mendapat satu potong dari setiap ' + k + '.', 'Satu potong besarnya seper' + SEPER[a] + '. Ada berapa potong untuk setiap anak?', 'Contoh: 2 semangka untuk 9 anak. Setiap anak mendapat 2 potong sepersembilan, yaitu 2/9 semangka. Sekarang coba soalmu.'],
      hintVisual: { type: 'bagiRoti', p, a },
    };
  }
  const d = pick([2, 3, 4, 5, 6, 8]), q = ri(3, 9), ans = q * d;
  return {
    node: 'b2q', kind: 'cariUtuh', prompt: '1/' + d + ' dari ' + x + ' Dina ada ' + q + ' butir. Berapa butir semua ' + x + ' Dina?', visual: null, answer: ans,
    choices: susun(ans, [{ v: q + d, why: 'Ada ' + d + ' bagian yang isinya ' + q + '. Dikalikan, bukan dijumlahkan.' }, { v: q * (d - 1), why: 'Itu bagian yang lainnya saja. Bagian yang ' + q + ' juga dihitung.' }, { v: ans + q, why: 'Kelebihan satu bagian. Semuanya ada ' + d + ' bagian.' }, { v: q, why: 'Itu baru satu bagian.' }].filter((c) => c.v !== ans)),
    hints: ['Yang diketahui baru satu dari ' + d + ' bagian.', 'Semua bagiannya sama banyak. Kalau satu bagian ' + q + ', bagian lainnya berapa?', 'Lihat model batang. Setiap kotak berisi sama banyak.', 'Ada ' + d + ' kotak, dan setiap kotak berisi ' + q + '. Gabungkan semuanya.', 'Contoh: 1/7 dari sekarung bola ada 10 bola. Semuanya 7 × 10 = 70 bola. Sekarang coba soalmu.'],
    hintVisual: { type: 'model', total: null, bagian: Array.from({ length: d }, () => q) },
  };
}
const SEPER = ['', '', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan'];

// ---------- Mililiter dan liter ----------
/** [benda, isi yang masuk akal dalam ml, pengecoh dalam ml]. */
export const ISI: [string, number, number[]][] = [
  ['satu sendok teh', 5, [500, 5000, 50000]], ['satu gelas minum', 200, [2, 20000, 200000]], ['satu botol minum', 600, [6, 60000, 600000]], ['satu ember', 10000, [10, 100, 100000]],
  ['satu galon air', 19000, [19, 190, 190000]], ['satu bak mandi', 200000, [20, 200, 2000]], ['satu kotak susu kecil', 125, [1, 12000, 125000]],
];
const ml = (v: number) => (v >= 1000 ? fmtN(v / 1000) + ' liter' : v + ' ml');
function genLiter(): Soal {
  const r = Math.random();
  if (r < 0.32) {
    const [maks, step, label] = pick([[1000, 100, 200], [1000, 100, 500], [500, 50, 100], [1000, 50, 200], [200, 20, 100]]), i = ri(2, maks / step - 1), ans = i * step, lab = Math.floor(ans / label) * label;
    return {
      node: 'u2m', kind: 'bacaUkur', prompt: 'Berapa mililiter air di gelas ukur ini?', visual: { type: 'gelasUkur', ml: ans, maks, step, label }, answer: ans,
      choices: susun(ans, [{ v: ans + step, why: 'Kelebihan satu garis. Lihat permukaan airnya lurus dari samping.' }, { v: ans - step, why: 'Kurang satu garis. Lihat permukaan airnya lurus dari samping.' }, lab && lab !== ans ? { v: lab + (ans - lab) / step, why: 'Satu garis kecil bukan 1 ml. Dari ' + lab + ' ke ' + (lab + label) + ' ada ' + label / step + ' loncatan.' } : null, { v: i, why: 'Itu nomor garisnya. Cari dulu nilai satu garis.' }], 4, { max: maks, fmt: (v) => fmtN(v as number) + ' ml' }),
      hints: ['Kita membaca tinggi air pada garis-garis gelas ukur.', 'Cari dulu nilai satu garis kecil. Lihat dua bilangan yang tertulis berdekatan.', 'Lihat garis bantu di permukaan air.', (ans === label ? 'Permukaan airnya tepat di garis yang ada bilangannya. Baca bilangan itu.' : 'Dari 0 ke ' + label + ' ada ' + label / step + ' loncatan, jadi setiap loncatan bernilai ' + step + ' ml.'), 'Contoh: kalau setiap garis bernilai 25 ml dan air ada di garis ke-3, isinya 75 ml. Sekarang coba soalmu.'],
      hintVisual: { type: 'gelasUkur', ml: ans, maks, step, label, bantu: true },
    };
  }
  if (r < 0.58) {
    const c = pick([0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) * 100 + (Math.random() < 0.25 ? 50 : 0), a = ri(c ? 1 : 2, 9), ke = c === 0 && Math.random() < 0.5;
    if (ke) return {
      node: 'u2m', kind: 'mlKeLiter', prompt: fmtN(a * 1000) + ' ml sama dengan berapa liter?', visual: null, answer: a,
      choices: susun(a, [{ v: a * 10, why: '1 liter = 1.000 ml, bukan 100 ml.' }, { v: a * 100, why: '1 liter = 1.000 ml, bukan 10 ml.' }, { v: a * 1000, why: 'Itu angka mililiternya. Satu liter jauh lebih banyak dari satu mililiter.' }], 4, { fmt: (v) => fmtN(v as number) + ' liter' }),
      hints: ['Liter dan mililiter sama-sama mengukur isi. Mililiter jauh lebih kecil.', '1 liter = 1.000 ml.', 'Lihat gelas ukur ini. Penuh berarti 1.000 ml, yaitu 1 liter.', 'Ada berapa kelompok 1.000 di dalam ' + fmtN(a * 1000) + '?', 'Contoh: 12.000 ml berisi 12 kelompok 1.000 ml, yaitu 12 liter. Sekarang coba soalmu.'],
      hintVisual: { type: 'gelasUkur', ml: 1000, maks: 1000, step: 100, label: 500, bantu: true },
    };
    const ans = a * 1000 + c;
    return {
      node: 'u2m', kind: 'literKeMl', prompt: a + ' liter' + (c ? ' ' + c + ' ml' : '') + ' sama dengan berapa mililiter?', visual: null, answer: ans,
      choices: susun(ans, [{ v: a * 100 + c, why: '1 liter = 1.000 ml, bukan 100 ml.' }, c ? { v: a + c, why: a + ' liter harus diubah dulu menjadi mililiter.' } : { v: a * 10, why: '1 liter = 1.000 ml, bukan 10 ml.' }, c ? { v: a * 1000, why: 'Jangan lupa ' + c + ' ml yang lainnya.' } : { v: a * 1000 + 100, why: 'Kelebihan 100 ml. 1 liter tepat 1.000 ml.' }, { v: ans + 1000, why: 'Kelebihan satu liter.' }].filter((z) => z.v !== ans), 4, { fmt: (v) => fmtN(v as number) + ' ml' }),
      hints: ['Kita mengubah liter menjadi mililiter, satuan yang lebih kecil.', '1 liter = 1.000 ml.', 'Lihat gelas ukur ini. Penuh berarti 1.000 ml, yaitu 1 liter.', 'Hitung ' + a + ' × 1.000 dulu.' + (c ? ' Lalu tambahkan ' + c + '.' : ''), 'Contoh: 12 liter 30 ml sama dengan 12.000 + 30, yaitu 12.030 ml. Sekarang coba soalmu.'],
      hintVisual: { type: 'gelasUkur', ml: 1000, maks: 1000, step: 100, label: 500, bantu: true },
    };
  }
  if (r < 0.76) {
    const [benda, v, lain] = pick(ISI);
    return {
      node: 'u2m', kind: 'kiraIsi', prompt: 'Isi ' + benda + ' kira-kira …', visual: null, answer: v,
      choices: susunP({ v, label: ml(v), why: null }, lain.map((x) => ({ v: x, label: ml(x), why: x > v ? 'Terlalu banyak. Bandingkan dengan botol air 1 liter.' : 'Terlalu sedikit. Satu sendok teh saja 5 ml.' }))),
      hints: ['Bayangkan bendanya, lalu bayangkan mengisinya dengan air.', (v === 5 ? 'Ingat dua patokan: satu gelas minum sekitar 200 ml, dan satu botol besar air sekitar 1 liter. Berapa banyak sendok teh untuk mengisi satu gelas?' : 'Ingat dua patokan: satu sendok teh sekitar 5 ml, dan satu botol besar air sekitar 1 liter.'), 'Lihat gelas ukur 1 liter ini. Apakah ' + benda + ' memuat lebih banyak atau lebih sedikit?', 'Coret pilihan yang jelas tidak masuk akal, lalu bandingkan yang tersisa.', 'Contoh: satu kaleng minuman kira-kira 330 ml, bukan 330 liter. Sekarang coba soalmu.'],
      hintVisual: { type: 'gelasUkur', ml: 1000, maks: 1000, step: 100, label: 500 },
    };
  }
  const L = ri(1, 2), g = pick([100, 200, 250, 500]);
  if (Math.random() < 0.5) {
    const ans = (L * 1000) / g;
    return {
      node: 'u2m', kind: 'berapaGelas', prompt: 'Ada ' + L + ' liter sirop. Satu gelas berisi ' + g + ' ml. Berapa gelas yang bisa diisi penuh?', visual: null, answer: ans,
      choices: susun(ans, [{ v: ans * 2, why: 'Terlalu banyak. ' + ans * 2 + ' gelas memerlukan ' + fmtN(ans * 2 * g) + ' ml.' }, { v: ans - 1, why: 'Masih ada sirop untuk satu gelas lagi.' }, { v: ans + 1, why: 'Siropnya tidak cukup. ' + (ans + 1) + ' gelas memerlukan ' + fmtN((ans + 1) * g) + ' ml.' }, { v: L * 1000 - g, why: 'Itu sirop yang tersisa setelah satu gelas, dalam ml.' }]),
      hints: ['Samakan dulu satuannya.', L + ' liter = ' + fmtN(L * 1000) + ' ml.', 'Lihat garis bilangan. Setiap lompatan satu gelas.', 'Hitung maju per ' + g + ' sampai ' + fmtN(L * 1000) + '. Ada berapa lompatan?', 'Contoh: 3 liter untuk gelas 300 ml. 3.000 : 300 = 10 gelas. Sekarang coba soalmu.'],
      hintVisual: { type: 'garisN', lo: 0, hi: L * 1000, step: g, label: L === 2 && g === 100 ? 500 : g < 250 ? 200 : g },
    };
  }
  const k = ri(1, Math.min(4, (L * 1000) / g - 1)), ans = L * 1000 - k * g;
  if (ans === k * g) return genLiter();
  return {
    node: 'u2m', kind: 'sisaCair', prompt: 'Sebuah botol berisi ' + L + ' liter air. Dituang ke ' + k + ' gelas, masing-masing ' + g + ' ml. Berapa mililiter air yang tersisa di botol?', visual: null, answer: ans,
    choices: susun(ans, [{ v: k * g, why: 'Itu air yang dituang. Yang ditanya sisanya.' }, { v: L * 1000 - g, why: k > 1 ? 'Itu baru satu gelas. Ada ' + k + ' gelas.' : 'Belum tepat.' }, { v: ans + 100, why: 'Hitung lagi ' + fmtN(L * 1000) + ' dikurangi ' + fmtN(k * g) + '.' }, { v: ans - 100, why: 'Hitung lagi ' + fmtN(L * 1000) + ' dikurangi ' + fmtN(k * g) + '.' }, { v: ans + 50, why: 'Hitung lagi ' + fmtN(L * 1000) + ' dikurangi ' + fmtN(k * g) + '.' }].filter((c) => c.v > 0 && c.v !== ans), 4, { fmt: (v) => fmtN(v as number) + ' ml' }),
    hints: ['Samakan dulu satuannya: semuanya dalam mililiter.', L + ' liter = ' + fmtN(L * 1000) + ' ml. Lalu hitung air yang dituang.', 'Lihat model batang. Semua airnya di atas, yang dituang di bawah.', 'Yang dituang ' + k + ' × ' + g + ' = ' + fmtN(k * g) + ' ml. Kurangkan dari ' + fmtN(L * 1000) + '.', 'Contoh: 3 liter dituang 2 gelas 300 ml. Sisanya 3.000 − 600 = 2.400 ml. Sekarang coba soalmu.'],
    hintVisual: { type: 'model', total: L * 1000, bagian: [k * g, null] },
  };
}

// ---------- Sumbu simetri ----------
const segi = (n: number, r = 50): Titik[] => Array.from({ length: n }, (_, i) => [r * Math.sin((2 * Math.PI * i) / n), -r * Math.cos((2 * Math.PI * i) / n)]);
/** Bangun berpusat di (0, 0), sumbu y ke bawah. */
export const LIPAT = {
  persegi: [[-42, -42], [42, -42], [42, 42], [-42, 42]], persegiPanjang: [[-58, -34], [58, -34], [58, 34], [-58, 34]], segitigaSama: segi(3), samaKaki: [[0, -52], [28, 46], [-28, 46]], belahKetupat: [[0, -54], [34, 0], [0, 54], [-34, 0]],
  jajarGenjang: [[-34, -32], [58, -32], [34, 32], [-58, 32]], segiLima: segi(5), segiEnam: segi(6), trapesium: [[-28, -32], [28, -32], [56, 32], [-56, 32]], layang: [[0, -52], [32, -20], [0, 54], [-32, -20]], sikuMiring: [[-44, -40], [-44, 40], [50, 40]],
} satisfies Record<string, Titik[]>;
export type BangunLipat = keyof typeof LIPAT;
const NAMA_LIPAT: Record<BangunLipat, string> = { persegi: 'persegi', persegiPanjang: 'persegi panjang', segitigaSama: 'segitiga sama sisi', samaKaki: 'segitiga sama kaki', belahKetupat: 'belah ketupat', jajarGenjang: 'jajar genjang', segiLima: 'segi lima beraturan', segiEnam: 'segi enam beraturan', trapesium: 'trapesium sama kaki', layang: 'layang-layang', sikuMiring: 'segitiga siku-siku' };
/** Garis lipat yang tepat untuk setiap bangun: sudut dari arah tegak, searah jarum jam. */
export const SUMBU: Record<BangunLipat, number[]> = { persegi: [0, 45, 90, 135], persegiPanjang: [0, 90], segitigaSama: [0, 60, 120], samaKaki: [0], belahKetupat: [0, 90], jajarGenjang: [], segiLima: [0, 36, 72, 108, 144], segiEnam: [0, 30, 60, 90, 120, 150], trapesium: [0], layang: [0], sikuMiring: [] };
export const HURUF: Record<'tegak' | 'datar' | 'dua' | 'tanpa', string[]> = { tegak: ['A', 'M', 'T', 'U', 'V', 'W', 'Y'], datar: ['B', 'C', 'D', 'E', 'K'], dua: ['H', 'I', 'O', 'X'], tanpa: ['F', 'G', 'J', 'L', 'N', 'P', 'R', 'S', 'Z'] };
function genLipat(): Soal {
  const r = Math.random();
  if (r < 0.42) {
    const s = pick(['persegi', 'persegiPanjang', 'segitigaSama', 'samaKaki', 'belahKetupat', 'jajarGenjang', 'segiLima', 'segiEnam', 'trapesium', 'layang', 'persegiPanjang', 'jajarGenjang'] as BangunLipat[]), ans = SUMBU[s].length, sisi = LIPAT[s].length, nm = NAMA_LIPAT[s];
    return {
      node: 'g2s', kind: 'banyakSumbu', prompt: 'Berapa sumbu simetri ' + nm + ' ini?', visual: { type: 'lipat', s }, answer: ans,
      choices: susun(ans, [
        { v: sisi, why: 'Itu banyak sisinya. Coba lipat gambarnya, lalu lihat apakah tepat bertumpuk.' }, ans > 1 ? { v: 1, why: 'Ada lagi. Coba lipat dari arah lain.' } : { v: 2, why: ans ? 'Hanya satu lipatan yang tepat bertumpuk.' : 'Coba lipat sungguhan. Tidak ada lipatan yang tepat bertumpuk.' },
        { v: 0, why: 'Coba lipat menjadi kiri dan kanan. Apakah tepat bertumpuk?' }, { v: ans + 2, why: 'Terlalu banyak. Ada garis lipat yang kedua sisinya tidak bertumpuk.' }, { v: ans - 1, why: 'Kurang satu. Coba semua arah: tegak, mendatar, dan miring.' },
      ].filter((c) => c.v !== ans && c.v >= 0)),
      hints: ['Sumbu simetri adalah garis lipat yang membuat kedua sisi tepat bertumpuk.', 'Bayangkan bangun ini dari kertas. Coba lipat tegak, mendatar, lalu miring.', ans ? 'Lihat satu garis lipat ini. Kedua sisinya bertumpuk. Apakah ada garis lain?' : 'Lihat garis lipat ini. Kalau dilipat, apakah kedua sisinya bertumpuk?', 'Gunting bangun yang sama dari kertas, lalu lipat dari setiap arah. Hitung hanya lipatan yang pas.', 'Contoh: gambar hati hanya punya satu garis lipat yang pas, yaitu yang tegak. Sekarang coba soalmu.'],
      hintVisual: { type: 'lipat', s, garis: [ans ? SUMBU[s][0] : pick([61, 0]), 0] },
    };
  }
  if (r < 0.72) {
    const s = pick(['persegiPanjang', 'samaKaki', 'belahKetupat', 'trapesium', 'layang', 'segitigaSama'] as BangunLipat[]), T: Garis = [pick(SUMBU[s]), 0], P = LIPAT[s];
    const diag = (a: Titik, b: Titik) => Math.round((Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180) / Math.PI + 180) % 180;
    const G = (g: Garis): Visual => ({ type: 'lipat', s, garis: g }), salah: Record<string, [Garis, string][]> = {
      persegiPanjang: [[[diag(P[0], P[2]), 0], 'miring'], [[0, 20], 'geser'], [[90, 12], 'geserDatar']], samaKaki: [[[90, 0], 'datar'], [[0, 10], 'geser'], [[60, 0], 'miring']], belahKetupat: [[[45, 0], 'miring'], [[0, 13], 'geser'], [[90, 16], 'geserDatar']],
      trapesium: [[[90, 0], 'datar'], [[0, 16], 'geser'], [[60, 0], 'miring']], layang: [[[90, -20], 'datar'], [[0, 11], 'geser'], [[45, 0], 'miring']], segitigaSama: [[[90, 0], 'datar'], [[0, 12], 'geser'], [[30, 0], 'miring']],
    };
    const W: Record<string, string> = { miring: 'Kedua potongannya mungkin sama besar, tetapi saat dilipat sudutnya tidak bertumpuk.', datar: 'Bagian atas dan bawahnya berbeda bentuk, jadi tidak bertumpuk.', geser: 'Garisnya tidak di tengah, jadi satu sisi lebih lebar.', geserDatar: 'Garisnya tidak di tengah, jadi satu sisi lebih tinggi.' };
    return {
      node: 'g2s', kind: 'garisTepat', prompt: 'Garis mana yang menjadi sumbu simetri ' + NAMA_LIPAT[s] + '?', visual: null, answer: 'tepat',
      choices: susunP({ v: 'tepat', label: 'Garis lipat 1', why: null, gambar: G(T) }, shuffle(salah[s]).map(([g, k], i) => ({ v: k, label: 'Garis lipat ' + (i + 2), why: W[k], gambar: G(g) }))).map((c, i) => ({ ...c, label: 'Garis lipat ' + (i + 1) })),
      hints: ['Bayangkan setiap garis sebagai garis lipat.', 'Setelah dilipat, kedua sisi harus tepat bertumpuk, termasuk sudut-sudutnya.', 'Lihat bangunnya tanpa garis. Di mana kamu akan melipatnya?', 'Coret garis yang tidak di tengah. Lalu periksa apakah sudutnya bertemu sudut.', 'Contoh: huruf A dilipat tegak di tengah. Kaki kiri bertemu kaki kanan. Sekarang coba soalmu.'],
      hintVisual: { type: 'lipat', s },
    };
  }
  const arah = pick(['tegak', 'datar'] as const), kata = arah === 'tegak' ? 'tegak' : 'mendatar', ans = pick(arah === 'tegak' ? HURUF.tegak : HURUF.datar), lain = arah === 'tegak' ? HURUF.datar : HURUF.tegak;
  return {
    node: 'g2s', kind: 'hurufSumbu', prompt: 'Huruf mana yang punya sumbu simetri ' + kata + '?', visual: null, answer: ans,
    choices: susunP({ v: ans, label: ans, why: null, gambar: { type: 'huruf', h: ans } }, [...shuffle(lain).slice(0, 1), ...shuffle(HURUF.tanpa).slice(0, 2)].map((h) => ({ v: h, label: h, why: lain.includes(h) ? 'Huruf ' + h + ' bertumpuk kalau dilipat ' + (arah === 'tegak' ? 'mendatar, bukan tegak.' : 'tegak, bukan mendatar.') : 'Huruf ' + h + ' tidak punya garis lipat yang pas.', gambar: { type: 'huruf', h } }))),
    hints: ['Sumbu simetri ' + kata + (arah === 'tegak' ? ' memisahkan kiri dan kanan.' : ' memisahkan atas dan bawah.'), arah === 'tegak' ? 'Tutup separuh kanan setiap huruf. Apakah separuh kirinya seperti bayangan cermin?' : 'Tutup separuh bawah setiap huruf. Apakah separuh atasnya seperti bayangan cermin?', 'Lihat huruf O. Garis lipat ' + kata + '-nya seperti ini.', 'Coret huruf yang ' + (arah === 'tegak' ? 'kiri dan kanannya' : 'atas dan bawahnya') + ' berbeda.', 'Contoh: huruf H punya keduanya, sumbu tegak dan sumbu mendatar. Sekarang coba soalmu.'],
    hintVisual: { type: 'huruf', h: 'O', garis: arah },
  };
}

const N = (id: NodeId, zona: InfoNode['zona'], title: string, short: string, gen: () => Soal, cp: string, bisa: string, rumah: string): InfoNode => ({ id, zona, title, short, gen, bonus: true, cp, bisa, rumah });
export const NODES2B: InfoNode[] = [
  N('b2r', 'bilangan2', 'Membulatkan', 'Bulatkan', genBulat, 'Membulatkan ke puluhan, ratusan, dan ribuan terdekat, pengayaan', 'Membulatkan bilangan dan memakainya untuk memperkirakan hasil hitungan', 'Sebelum ke kasir, bulatkan harga setiap barang ke ribuan terdekat dan taksir jumlahnya. Bandingkan dengan struk.'),
  N('b2c', 'bilangan2', 'Hitung cepat', 'Cepat', genCepat, 'Sifat operasi hitung untuk berhitung di kepala, pengayaan', 'Memilih jalan pintas yang benar: menggenapkan, menukar urutan, dan memecah bilangan', 'Saat belanja, cari jalan pintas untuk 3 barang seharga 1.990. Minta anak menjelaskan caranya.'),
  N('b2s', 'bilangan2', 'Pembagian dengan sisa', 'Sisa', genSisa, 'Pembagian dengan sisa dan artinya dalam cerita, pengayaan', 'Membagi dengan sisa, lalu memutuskan apakah sisanya perlu satu wadah lagi', 'Bagikan 17 kerupuk untuk semua anggota keluarga. Berapa sisanya, dan apa yang sebaiknya dilakukan dengan sisanya?'),
  N('b2h', 'bilangan2', 'Ciri habis dibagi', 'Habis', genHabis, 'Ciri habis dibagi 2, 5, 10, 25, 50, dan 100, pengayaan', 'Mengenali bilangan yang habis dibagi tanpa menghitung, dan aturan ganjil genap', 'Lihat pelat nomor kendaraan. Siapa yang paling cepat menemukan bilangan yang habis dibagi 5?'),
  N('b2q', 'bilangan2', 'Pecahan dari kumpulan', 'Bagian', genBagian, 'Pecahan sebagai pembagian dan pecahan dari sekumpulan benda, pengayaan', 'Menghitung 3/4 dari sekumpulan benda, dan membagi beberapa roti untuk banyak anak', 'Ambil 12 kancing. Minta anak menunjukkan 1/3, 2/3, dan 3/4-nya dengan membuat kelompok.'),
  N('u2m', 'ukur2', 'Mililiter dan liter', 'Liter', genLiter, 'Mengukur isi dengan mililiter dan liter, pengayaan', 'Membaca gelas ukur, mengubah liter menjadi mililiter, dan memperkirakan isi wadah', 'Isi botol 600 ml memakai gelas. Taksir dulu berapa gelas, lalu buktikan dengan air.'),
  N('g2s', 'geo2', 'Sumbu simetri', 'Lipat', genLipat, 'Sumbu simetri bangun datar, pengayaan', 'Menemukan semua garis lipat yang membuat kedua sisi tepat bertumpuk', 'Gunting persegi, persegi panjang, dan jajar genjang dari kertas. Lipat untuk mencari semua sumbu simetrinya.'),
];
