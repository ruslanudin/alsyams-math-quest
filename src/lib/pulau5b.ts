/* Alsyams Math Quest: level lanjutan Gunung Fungsi. Persamaan dengan x di kedua sisi, dikali dan dibagi 0,1 dan 0,01, operasi campuran pecahan,
   rasio tiga bagian, luas trapesium, dan melukis dengan jangka. Bentuk soalnya sama dengan zona lain. */
import { pick, ri, shuffle, susun, susunP } from './acak.ts';
import type { InfoNode, Nilai, NodeId, Soal, Visual } from './engine.ts';
import { fmtN, type Titik } from './pulau2.ts';
import { fpb, kpk, pec } from './pulau3.ts';
import { dm } from './pulau3b.ts';
import { Z, lin, susunQ, susunZ } from './pulau4.ts';
import { bagi, kali, kec, minus, murni, pilihQ, plus, type Q } from './pulau4b.ts';

export type VisualP5b =
  /** Timbangan dengan kotak x di kedua sisi: ax + b = cx + d. */
  | { type: 'neracaDua'; a: number; b: number; c: number; d: number }
  | { type: 'batangRasio3'; bagian: number[]; nama: string[]; total?: string; satu?: string }
  | { type: 'lukisJangka'; jenis: 'sumbu' | 'garisBagi' | 'tegak'; label?: string; setengah?: string; sudut?: number };

const rp = (v: Nilai) => 'Rp' + fmtN(v as number);

// ---------- x di kedua sisi ----------
function genDuaSisi(): Soal {
  const r = Math.random();
  if (r < 0.42) {
    const x = pick([ri(1, 9), ri(1, 9), ri(-6, -1)]), c = ri(1, 5), a = c + ri(1, 5), b = pick([ri(1, 15), ri(-12, -1)]), d = (a - c) * x + b, tukar = Math.random() < 0.4;
    if (d === 0 || d === x || Math.abs(d) > 45) return genDuaSisi();
    const L = lin(a, b), R = lin(c, d), e = tukar ? R + ' = ' + L : L + ' = ' + R, sel = a - c;
    return {
      node: 'a5p', kind: 'duaSisi', prompt: 'Tentukan nilai x: ' + e, visual: null, answer: x,
      choices: susunZ(x, [(d - b) % (a + c) === 0 ? { v: (d - b) / (a + c), why: 'Suku x dijumlahkan. Pindahkan ' + (c === 1 ? 'x' : c + 'x') + ' dengan mengurangi kedua sisi.' } : { v: x + 1, why: 'Periksa: masukkan ke kedua sisi. Hasilnya tidak sama.' }, (d + b) % sel === 0 ? { v: (d + b) / sel, why: 'Tanda ' + Z(b) + ' keliru saat dipindahkan. Lakukan kebalikannya pada kedua sisi.' } : { v: x - 1, why: 'Periksa: masukkan ke kedua sisi. Hasilnya tidak sama.' }, { v: d - b, why: 'Itu nilai ' + (sel === 1 ? 'x' : sel + 'x') + '. ' + (sel === 1 ? 'Periksa lagi.' : 'Bagi lagi dengan ' + sel + '.') }, { v: -x, why: 'Tandanya terbalik. Masukkan ke kedua sisi untuk memeriksa.' }, { v: x + 2, why: 'Periksa: masukkan ke kedua sisi. Hasilnya tidak sama.' }]),
      hints: ['Kedua sisi seimbang. Apa pun yang dilakukan di satu sisi, lakukan juga di sisi lain.', 'Kumpulkan suku x di satu sisi dulu. Kurangi kedua sisi dengan suku x yang lebih kecil.', b > 0 && d > 0 && a <= 6 ? 'Lihat timbangan ini. Ambil kotak x yang sama banyak dari kedua sisi.' : 'Lihat langkah-langkah ini.', 'Setelah dikurangi ' + (c === 1 ? 'x' : c + 'x') + ', tersisa ' + lin(sel, b) + ' = ' + Z(d) + '.', 'Contoh: 9x + 1 = 7x + 25. Kurangi 7x: 2x + 1 = 25. Lalu 2x = 24, jadi x = 12. Sekarang coba soalmu.'],
      hintVisual: b > 0 && d > 0 && a <= 6 ? { type: 'neracaDua', a, b, c, d } : { type: 'langkahHitung', baris: [L + ' = ' + R, lin(sel, b) + ' = ' + Z(d)] },
    };
  }
  if (r < 0.62) {
    const x = ri(1, 9), k = ri(2, 5), m = pick([ri(1, 6), ri(-5, -1)]), c = pick([1, 2, 3, 6, 7].filter((z) => z !== k)), d = k * (x + m) - c * x; if (d === 0 || d === x || Math.abs(d) > 40) return genDuaSisi();
    const kur = k + '(' + lin(1, m) + ')', e = kur + ' = ' + lin(c, d), salah = (d - m) / (k - c);
    return {
      node: 'a5p', kind: 'duaSisiKurung', prompt: 'Tentukan nilai x: ' + e, visual: null, answer: x,
      choices: susunZ(x, [Number.isInteger(salah) ? { v: salah, why: 'Kurungnya belum dibuka penuh. ' + k + ' juga harus dikali ' + Z(m) + '.' } : null, { v: -x, why: 'Tandanya terbalik. Masukkan ke kedua sisi untuk memeriksa.' }, { v: x + 1, why: 'Periksa: masukkan ke kedua sisi. Hasilnya tidak sama.' }, { v: x - 1, why: 'Periksa: masukkan ke kedua sisi. Hasilnya tidak sama.' }, { v: x + 3, why: 'Periksa: masukkan ke kedua sisi. Hasilnya tidak sama.' }]),
      hints: ['Buka kurungnya dulu.', kur + ' berarti ' + k + ' kelompok berisi ' + lin(1, m) + '. Kedua suku di dalam kurung ikut dikali.', 'Lihat langkah-langkah ini.', 'Setelah kurung dibuka, menjadi ' + lin(k, k * m) + ' = ' + lin(c, d) + '. Kumpulkan suku x di satu sisi.', 'Contoh: 2(x + 5) = x + 21. 2x + 10 = x + 21, jadi x = 11. Sekarang coba soalmu.'],
      hintVisual: { type: 'langkahHitung', baris: [e, lin(k, k * m) + ' = ' + lin(c, d)] },
    };
  }
  if (r < 0.8) {
    const c = ri(2, 5), a = c + ri(2, 4), b = ri(2, 9), d = b + (a - c) * ri(2, 6), ans = 'Kurangi kedua sisi dengan ' + c + 'x';
    return {
      node: 'a5p', kind: 'langkahDuaSisi', prompt: 'Pada ' + lin(a, b) + ' = ' + lin(c, d) + ', langkah mana yang membuat x hanya ada di satu sisi?', visual: null, answer: ans,
      choices: susunP({ v: ans, label: ans, why: null }, [['Kurangi kedua sisi dengan ' + b, 'Boleh dilakukan, tetapi x masih ada di kedua sisi.'], ['Tambah kedua sisi dengan ' + c + 'x', 'Suku x di kanan menjadi ' + 2 * c + 'x, tidak hilang.'], ['Bagi sisi kiri dengan ' + a, 'Hanya satu sisi yang berubah, jadi tidak seimbang lagi.']].map(([v, why]) => ({ v, label: v, why }))),
      hints: ['Yang dilakukan harus sama untuk kedua sisi.', 'Cari langkah yang menghabiskan suku x di salah satu sisi.', 'Lihat timbangan ini. Apa yang bisa diambil dari kedua sisi sama banyak?', 'Suku x yang lebih sedikit ada di sisi kanan. Bagaimana menghabiskannya?', 'Contoh: pada 9x + 1 = 7x + 25, ambil 7x dari kedua sisi. Sekarang coba soalmu.'],
      hintVisual: { type: 'neracaDua', a, b, c, d },
    };
  }
  const n = ri(3, 12), p1 = ri(1, 4), p2 = p1 + ri(1, 3), s = (p2 - p1) * n, t2 = ri(1, 6), t1 = t2 + s, [apa, sat] = pick([['Sewa sepeda', 'jam'], ['Parkir', 'jam'], ['Warnet', 'jam'], ['Kursus', 'pertemuan']]);
  return {
    node: 'a5p', kind: 'biayaSama', prompt: apa + ' A: biaya awal ' + rp(t1 * 1000) + ' ditambah ' + rp(p1 * 1000) + ' per ' + sat + '. ' + apa + ' B: biaya awal ' + rp(t2 * 1000) + ' ditambah ' + rp(p2 * 1000) + ' per ' + sat + '. Setelah berapa ' + sat + ' biayanya sama?', visual: null, answer: n,
    choices: susun(n, [{ v: s, why: 'Itu selisih biaya awal dalam ribuan. Bagi dengan selisih biaya per ' + sat + '.' }, { v: Math.round((t1 + t2) / (p1 + p2)), why: 'Biayanya dijumlahkan. Yang dipakai selisihnya.' }, { v: n + 1, why: 'Setelah ' + (n + 1) + ' ' + sat + ', B sudah lebih mahal.' }, { v: n - 1, why: 'Setelah ' + (n - 1) + ' ' + sat + ', A masih lebih mahal.' }].filter((c) => c.v !== n && c.v > 0)),
    hints: ['Tulis biaya A dan biaya B dengan x sebagai banyak ' + sat + '.', 'Biaya sama berarti kedua bentuk itu dihubungkan dengan tanda =.', 'Lihat langkah-langkah ini. Semuanya dalam ribuan.', 'Selisih biaya awalnya ' + rp(s * 1000) + ', dan setiap ' + sat + ' B mengejar ' + rp((p2 - p1) * 1000) + '.', 'Contoh: 30 + x = 2 + 3x. 28 = 2x, jadi x = 14. Sekarang coba soalmu.'],
    hintVisual: { type: 'langkahHitung', baris: [lin(p1, t1) + ' = ' + lin(p2, t2), Z(t1) + ' = ' + lin(p2 - p1, t2)] },
  };
}

// ---------- Dikali dan dibagi 0,1 dan 0,01 ----------
function genSepersepuluh(): Soal {
  const r = Math.random(), k = pick([1, 2]), P = 10 ** k, K = dm(1000 / P);
  if (r < 0.6) {
    const kaliKah = Math.random() < 0.5, x = kaliKah ? pick([ri(2, 99) * 1000, ri(11, 99) * 100, ri(101, 999) * 1000]) : pick([ri(2, 99) * 1000, ri(11, 99) * 100, ri(11, 99) * 10]), y = kaliKah ? x / P : x * P; if (!Number.isInteger(y) || y > 9_000_000 || x === 1000 || y === 1000) return genSepersepuluh();
    return {
      node: 'b5k', kind: kaliKah ? 'kaliKecil' : 'bagiKecil', prompt: dm(x) + (kaliKah ? ' × ' : ' : ') + K + ' = ?', visual: null, answer: dm(y),
      choices: susunQ(dm(y), [{ x: kaliKah ? x * P : x / P, why: kaliKah ? 'Dikali ' + K + ' berarti mengambil sebagian kecil, jadi hasilnya mengecil.' : K + ' muat berkali-kali di dalam ' + dm(x) + ', jadi hasilnya membesar.' }, { x: kaliKah ? (k === 1 ? y / 10 : y * 10) : k === 1 ? y * 10 : y / 10, why: K + ' sama dengan 1/' + P + ', bukan 1/' + (k === 1 ? 100 : 10) + '.' }, { x: kaliKah ? x - 1000 / P : x + 1000 / P, why: kaliKah ? 'Itu hasil pengurangan. Soalnya perkalian.' : 'Itu hasil penjumlahan. Soalnya pembagian.' }, { x: kaliKah ? y / 100 : y * 100, why: 'Gesernya kebanyakan. Ingat, ' + K + ' = 1/' + P + '.' }, { x: y * 2, why: 'Belum tepat. Hitung lagi letak komanya.' }].map((c) => (c.x > 0 && Number.isInteger(c.x) ? { v: dm(c.x), why: c.why } : null))),
      hints: [K + ' sama dengan 1/' + P + '.', kaliKah ? 'Mengambil 1/' + P + ' dari sesuatu sama dengan membaginya dengan ' + P + '.' : 'Berapa kali ' + K + ' muat di dalam 1? Ada ' + P + ' kali.', 'Lihat langkah-langkah ini.', (kaliKah ? 'Hitung ' + dm(x) + ' : ' : 'Hitung ' + dm(x) + ' × ') + P + '.', kaliKah ? 'Contoh: 450 × 0,1 = 450 : 10 = 45. Sekarang coba soalmu.' : 'Contoh: 45 : 0,1 = 45 × 10 = 450. Sekarang coba soalmu.'],
      hintVisual: { type: 'langkahHitung', baris: [dm(x) + (kaliKah ? ' × ' : ' : ') + K, '= ' + dm(x) + (kaliKah ? ' × ' : ' : ') + '1/' + P, '= ' + dm(x) + (kaliKah ? ' : ' : ' × ') + P] },
    };
  }
  if (r < 0.78) {
    const kaliKah = Math.random() < 0.5, L = (o: string, n: string) => 'Di' + (o === '×' ? 'kali ' : 'bagi ') + n, ans = L(kaliKah ? ':' : '×', String(P)), lain = k === 1 ? 100 : 10;
    return {
      node: 'b5k', kind: 'samaArti', prompt: L(kaliKah ? '×' : ':', K) + ' sama artinya dengan …', visual: null, answer: ans,
      choices: susunP({ v: ans, label: ans, why: null }, [[L(kaliKah ? '×' : ':', String(P)), kaliKah ? 'Dikali ' + P + ' membuat hasilnya membesar. Dikali ' + K + ' membuatnya mengecil.' : 'Dibagi ' + P + ' membuat hasilnya mengecil. Dibagi ' + K + ' membuatnya membesar.'], [L(kaliKah ? ':' : '×', String(lain)), K + ' sama dengan 1/' + P + ', bukan 1/' + lain + '.'], [L(kaliKah ? ':' : '×', K), 'Itu kebalikannya. Coba dengan bilangan 5.']].map(([v, why]) => ({ v, label: v, why }))),
      hints: ['Coba dengan bilangan yang mudah, misalnya 5.', kaliKah ? '5 × ' + K + ' berarti 1/' + P + ' dari 5.' : '5 : ' + K + ' menanyakan berapa kali ' + K + ' muat di dalam 5.', 'Lihat langkah-langkah ini.', kaliKah ? 'Mengambil 1/' + P + ' sama dengan membagi menjadi berapa bagian?' : 'Di dalam 1 ada berapa kali ' + K + '?', kaliKah ? 'Contoh: dikali 0,5 sama artinya dengan dibagi 2. Sekarang coba soalmu.' : 'Contoh: dibagi 0,5 sama artinya dengan dikali 2. Sekarang coba soalmu.'],
      hintVisual: { type: 'langkahHitung', baris: ['5' + (kaliKah ? ' × ' : ' : ') + K, '= 5' + (kaliKah ? ' × ' : ' : ') + '1/' + P] },
    };
  }
  const x = pick([ri(2, 99) * 1000, ri(11, 99) * 100]), kaliKah = Math.random() < 0.5, y = kaliKah ? x / P : x * P; if (!Number.isInteger(y)) return genSepersepuluh();
  const lain = k === 1 ? '0,01' : '0,1';
  return {
    node: 'b5k', kind: 'cariPengali', prompt: dm(x) + (kaliKah ? ' × __ = ' : ' : __ = ') + dm(y), say: dm(x) + (kaliKah ? ' dikali berapa' : ' dibagi berapa') + ' supaya hasilnya ' + dm(y) + '?', visual: null, answer: K,
    choices: susunQ(K, [{ v: lain, why: 'Gesernya ' + (k === 1 ? 'dua' : 'satu') + ' tempat. Yang terjadi di sini ' + k + ' tempat.' }, { v: String(P), why: kaliKah ? 'Dikali ' + P + ' membuat bilangannya membesar.' : 'Dibagi ' + P + ' membuat bilangannya mengecil.' }, { v: String(k === 1 ? 100 : 10), why: 'Arahnya terbalik dan banyak tempatnya juga keliru.' }]),
    hints: ['Bandingkan ' + dm(x) + ' dengan ' + dm(y) + '. Membesar atau mengecil?', 'Hitung berapa tempat angkanya bergeser.', 'Lihat kedua bilangan ini di tabel nilai tempat.', 'Angkanya bergeser ' + k + ' tempat ke ' + (kaliKah ? 'kanan. Pengalinya kurang dari 1.' : 'kiri. Pembaginya kurang dari 1.'), 'Contoh: 34 × 0,001 = 0,034 karena angkanya bergeser tiga tempat. Sekarang coba soalmu.'],
    hintVisual: { type: 'tempatDes', ns: [dm(x), dm(y)].filter((z) => Number(z.replace(/\./g, '').replace(',', '.')) < 1000), puluhan: true },
  };
}

// ---------- Operasi campuran pecahan ----------
function genPecCampur(): Soal {
  const r = Math.random(), C = (q: Q) => pec(q[0], q[1]), campur = (maks: number): Q => { const f = murni(2, 6); return plus([ri(1, maks), 1], f); };
  if (r < 0.55) {
    const kaliKah = r < 0.3, x = campur(3), y = Math.random() < 0.5 ? campur(2) : murni(2, 6), ans = kaliKah ? kali(x, y) : bagi(x, y), g = fpb(ans[0], ans[1]); if (ans[1] === g || ans[1] / g > 30 || kec(ans) > 15 || x[0] === y[0] && x[1] === y[1]) return genPecCampur();
    const op = kaliKah ? ' × ' : ' : ', ux = Math.floor(kec(x)), uy = Math.floor(kec(y)), fx: Q = [x[0] - ux * x[1], x[1]], fy: Q = [y[0] - uy * y[1], y[1]], bi = (q: Q) => q[0] / fpb(q[0], q[1]) + '/' + q[1] / fpb(q[0], q[1]);
    return {
      node: 'b5t', kind: kaliKah ? 'kaliCampur' : 'bagiCampur', prompt: C(x) + op + C(y) + ' = ?', visual: null, answer: C(ans),
      choices: pilihQ(ans, [kaliKah ? [uy ? plus([ux * uy, 1], kali(fx, fy)) : plus([ux, 1], kali(fx, fy)), 'Bagian utuh dan bagian pecahannya dihitung sendiri-sendiri. Ubah dulu menjadi pecahan biasa.'] : [kali(x, y), 'Pembaginya belum dibalik. Itu hasil perkalian.'], [kaliKah ? bagi(x, y) : bagi(y, x), kaliKah ? 'Pecahan kedua dibalik. Itu cara membagi.' : 'Yang dibalik pecahan pertama. Yang dibalik seharusnya pembaginya.'], [plus(x, y), 'Itu hasil penjumlahan.']]),
      hints: ['Pecahan campuran perlu diubah dulu menjadi pecahan biasa.', 'Hitung ada berapa bagian per ' + x[1] + ' di dalam ' + C(x) + '.', 'Lihat langkah-langkah ini.', 'Bentuknya menjadi ' + bi(x) + op + bi(y) + '.' + (kaliKah ? ' Kalikan pembilang dengan pembilang, penyebut dengan penyebut.' : ' Balik pembaginya, lalu kalikan.'), kaliKah ? 'Contoh: 1 1/8 × 1 1/9 = 9/8 × 10/9 = 10/8 = 1 1/4. Sekarang coba soalmu.' : 'Contoh: 1 1/8 : 3/4 = 9/8 × 4/3 = 3/2 = 1 1/2. Sekarang coba soalmu.'],
      hintVisual: { type: 'langkahHitung', baris: [C(x) + op + C(y), '= ' + bi(x) + op + bi(y)] },
    };
  }
  if (r < 0.75) {
    const x = murni(2, 9), kub = Math.random() < 0.3 && x[1] <= 5, ans: Q = kub ? [x[0] ** 3, x[1] ** 3] : [x[0] ** 2, x[1] ** 2], e = kub ? 3 : 2;
    return {
      node: 'b5t', kind: 'pangkatPec', prompt: '(' + C(x) + ')' + (kub ? '³' : '²') + ' = ?', visual: null, answer: C(ans),
      choices: pilihQ(ans, [[[x[0] * e, x[1] * e], 'Pembilang dan penyebut dikali ' + e + '. Nilainya malah tidak berubah.'], [[x[0] * e, x[1]], 'Pangkat ' + e + ' bukan dikali ' + e + '. Kalikan pecahannya dengan dirinya sendiri.'], [[x[0] ** e, x[1]], 'Penyebutnya juga dipangkatkan.'], [[x[0], x[1] ** e], 'Pembilangnya juga dipangkatkan.']].map(([q, w]) => (w === 'Pembilangnya juga dipangkatkan.' && x[0] === 1 ? null : [q, w] as [Q, string]))),
      hints: ['Pangkat ' + e + ' berarti dikalikan dengan dirinya sendiri, ' + e + ' kali dipakai.', 'Tulis panjangnya: ' + Array(e).fill(C(x)).join(' × ') + '.', kub ? 'Lihat langkah-langkah ini.' : 'Lihat persegi ini. Kolom dan barisnya sama-sama menunjukkan ' + C(x) + '.', 'Kalikan semua pembilangnya, lalu kalikan semua penyebutnya.', 'Contoh: (1/11)² = 1/11 × 1/11 = 1/121. Sekarang coba soalmu.'],
      hintVisual: kub ? { type: 'langkahHitung', baris: ['(' + C(x) + ')³', '= ' + [C(x), C(x), C(x)].join(' × ')] } : { type: 'luasPecahan', a: x[0], b: x[1], c: x[0], d: x[1] },
    };
  }
  const x = murni(2, 6), y = murni(2, 6), z = murni(2, 6), kurung = Math.random() < 0.4, jml = plus(x, y), yz = kali(y, z), ans = kurung ? kali(jml, z) : plus(x, yz), kiri = kurung ? plus(x, yz) : kali(jml, z), g = fpb(ans[0], ans[1]); if (ans[1] / g > 40 || kpk(x[1], y[1]) > 30 || [x, y, z, jml, yz].some((q) => q[0] * ans[1] === ans[0] * q[1])) return genPecCampur();
  const e = kurung ? '(' + C(x) + ' + ' + C(y) + ') × ' + C(z) : C(x) + ' + ' + C(y) + ' × ' + C(z);
  return {
    node: 'b5t', kind: 'urutPec', prompt: e + ' = ?', visual: null, answer: C(ans),
    choices: pilihQ(ans, [[kiri, kurung ? 'Yang di dalam kurung dikerjakan dulu.' : 'Kalikan dulu, baru tambahkan. Tidak ada kurung di sini.'], [kurung ? kali([x[0] + y[0], x[1] + y[1]], z) : [x[0] + yz[0], x[1] + yz[1]], 'Pembilang dan penyebutnya tidak boleh langsung dijumlahkan.'], [plus(plus(x, y), z), 'Tanda × dibaca sebagai +.']]),
    hints: ['Tentukan dulu bagian mana yang dikerjakan lebih awal.', kurung ? 'Kurung dikerjakan sebelum perkalian.' : 'Perkalian dikerjakan sebelum penjumlahan.', 'Lihat langkah-langkah ini.', kurung ? 'Isi kurungnya ' + C(jml) + '. Kalikan dengan ' + C(z) + '.' : C(y) + ' × ' + C(z) + ' = ' + C(yz) + '. Tambahkan ' + C(x) + '.', kurung ? 'Contoh: (1/7 + 2/7) × 1/2 = 3/7 × 1/2 = 3/14. Sekarang coba soalmu.' : 'Contoh: 1/7 + 1/7 × 1/2 = 2/14 + 1/14 = 3/14. Sekarang coba soalmu.'],
    hintVisual: { type: 'langkahHitung', baris: kurung ? [e, '= ' + C(jml) + ' × ' + C(z)] : [e, '= ' + C(x) + ' + ' + C(yz)] },
  };
}

// ---------- Rasio tiga bagian ----------
const TIGA: [string, string[], string][] = [['Uang hadiah', ['Ani', 'Budi', 'Citra'], 'rupiah'], ['Kelereng', ['Raka', 'Sinta', 'Tono'], 'butir'], ['Hasil panen', ['Pak Ali', 'Bu Rina', 'Pak Joko'], 'kg']];
function rasio3(): number[] { for (;;) { const p = [ri(1, 6), ri(1, 6), ri(1, 7)]; if (new Set(p).size === 3 && fpb(fpb(p[0], p[1]), p[2]) === 1) return p; } }
function genRasio3(): Soal {
  const r = Math.random(), p = rasio3(), S = p[0] + p[1] + p[2], R = p.join(' : ');
  if (r < 0.26) {
    const k = ri(2, 9), v = p.map((x) => x * k), L = (a: number[]) => a.join(' : '), k2 = [2, 3, 5, 7].find((z) => k % z === 0 && k !== z);
    return {
      node: 'b5r', kind: 'sederhanaTiga', prompt: 'Apa bentuk paling sederhana dari rasio ' + v.join('\u00a0:\u00a0') + '?', visual: null, answer: R,
      choices: susunP({ v: R, label: R, why: null }, [k2 ? { v: L(v.map((x) => x / k2)), label: L(v.map((x) => x / k2)), why: 'Masih bisa dibagi lagi.' } : { v: L(v.map((x) => x - k)), label: L(v.map((x) => x - k)), why: 'Semua dikurangi ' + k + '. Rasio disederhanakan dengan membagi.' }, { v: L([p[1], p[0], p[2]]), label: L([p[1], p[0], p[2]]), why: 'Urutannya tertukar.' }, { v: L([p[0], p[1], p[2] + 1]), label: L([p[0], p[1], p[2] + 1]), why: 'Bagian ketiganya keliru. ' + v[2] + ' dibagi dengan bilangan yang sama.' }, { v: L([p[0], p[1], v[2]]), label: L([p[0], p[1], v[2]]), why: 'Ketiganya harus dibagi, bukan dua saja.' }]),
      hints: ['Ketiga bilangannya dibagi dengan bilangan yang sama.', 'Cari faktor terbesar yang membagi habis ' + v.join(', ') + '.', 'Lihat batang rasionya.', 'Coba bagi dengan ' + (k2 ?? k) + (k2 ? ', lalu periksa apakah masih bisa dibagi lagi.' : ' untuk ketiganya.'), 'Contoh: 11 : 22 : 88 = 1 : 2 : 8. Sekarang coba soalmu.'],
      hintVisual: { type: 'batangRasio3', bagian: p, nama: v.map(String), satu: '?' },
    };
  }
  const [apa, N, sat] = pick(TIGA), k = sat === 'rupiah' ? ri(2, 20) * 1000 : ri(2, 12), i = ri(0, 2), F = (x: Nilai) => (sat === 'rupiah' ? rp(x) : fmtN(x as number) + ' ' + sat), nm = (j: number) => N[j], bar = (total?: string): Visual => ({ type: 'batangRasio3', bagian: p, nama: N, total }), siapa = N.join(', ').replace(/, ([^,]*)$/, ', dan $1');
  if (r < 0.58) return {
    node: 'b5r', kind: 'bagiTiga', prompt: apa + ' ' + F(S * k) + ' dibagi untuk ' + siapa + ' dengan rasio ' + R + '. Berapa bagian ' + nm(i) + '?', visual: null, answer: p[i] * k,
    choices: susun(p[i] * k, [{ v: p[(i + 1) % 3] * k, why: 'Itu bagian ' + nm((i + 1) % 3) + '.' }, { v: k, why: 'Itu nilai satu bagian. ' + nm(i) + ' mendapat ' + p[i] + ' bagian.' }, { v: (S * k) / 3, why: 'Itu kalau dibagi rata. Rasionya tidak sama.' }, { v: p[(i + 2) % 3] * k, why: 'Itu bagian ' + nm((i + 2) % 3) + '.' }, { v: (S - p[i]) * k, why: 'Itu bagian dua orang yang lain.' }].filter((c) => c.v !== p[i] * k), 4, { fmt: F }),
    hints: ['Jumlahkan dulu semua bagian pada rasionya.', 'Semuanya ada ' + S + ' bagian yang sama besar.', 'Lihat batang rasionya. Setiap kotak sama besar.', 'Satu bagian = ' + F(S * k) + ' : ' + S + '. Lalu kalikan dengan bagian ' + nm(i) + '.', 'Contoh: 100 dibagi 1 : 1 : 8. Satu bagian 10, jadi hasilnya 10, 10, dan 80. Sekarang coba soalmu.'],
    hintVisual: bar(F(S * k)),
  };
  const j = pick([0, 1, 2].filter((x) => x !== i));
  if (r < 0.82) {
    const semua = Math.random() < 0.5, ans = semua ? S * k : p[j] * k;
    return {
      node: 'b5r', kind: semua ? 'totalDariSatu' : 'lainDariSatu', prompt: apa + ' dibagi untuk ' + siapa + ' dengan rasio ' + R + '. ' + nm(i) + ' mendapat ' + F(p[i] * k) + '. Berapa ' + (semua ? 'jumlah semuanya' : 'bagian ' + nm(j)) + '?', visual: null, answer: ans,
      choices: susun(ans, [{ v: k, why: 'Itu baru nilai satu bagian.' }, { v: semua ? (S - p[i]) * k : S * k, why: semua ? 'Bagian ' + nm(i) + ' juga ikut dihitung.' : 'Itu jumlah semuanya.' }, { v: p[i] * k * (semua ? S : p[j]), why: F(p[i] * k) + ' adalah ' + p[i] + ' bagian, bukan satu bagian. Bagi dulu.' }, { v: ans + k, why: 'Kelebihan satu bagian.' }, { v: ans + 2 * k, why: 'Kelebihan dua bagian.' }].filter((c) => c.v !== ans), 4, { fmt: F }),
      hints: ['Mulai dari yang diketahui, yaitu bagian ' + nm(i) + '.', F(p[i] * k) + ' sama dengan ' + p[i] + ' bagian.', 'Lihat batang rasionya. Setiap kotak sama besar.', 'Bagi ' + F(p[i] * k) + ' dengan ' + p[i] + ' untuk mencari satu bagian. Lalu kalikan dengan ' + (semua ? S : p[j]) + '.', 'Contoh: rasio 1 : 2 : 7 dan bagian kedua 100. Satu bagian 50, jadi semuanya 500. Sekarang coba soalmu.'],
      hintVisual: bar(semua ? '?' : undefined),
    };
  }
  const [b, c] = p[i] > p[j] ? [i, j] : [j, i], sel = p[b] - p[c], ans = S * k;
  return {
    node: 'b5r', kind: 'dariSelisih', prompt: apa + ' dibagi untuk ' + siapa + ' dengan rasio ' + R + '. ' + nm(b) + ' mendapat ' + F(sel * k) + ' lebih banyak dari ' + nm(c) + '. Berapa jumlah semuanya?', visual: null, answer: ans,
    choices: susun(ans, [{ v: sel * k * S, why: 'Selisih itu ' + sel + ' bagian, bukan satu bagian. Bagi dulu.' }, { v: k, why: 'Itu baru nilai satu bagian.' }, { v: (p[b] + p[c]) * k, why: 'Itu jumlah bagian ' + nm(b) + ' dan ' + nm(c) + ' saja.' }, { v: ans + k, why: 'Kelebihan satu bagian.' }, { v: ans - k, why: 'Kurang satu bagian.' }].filter((x) => x.v !== ans), 4, { fmt: F }),
    hints: ['Cari dulu selisih itu setara dengan berapa bagian.', nm(b) + ' punya ' + p[b] + ' bagian, ' + nm(c) + ' punya ' + p[c] + ' bagian.', 'Lihat batang rasionya. Bandingkan kotak ' + nm(b) + ' dan ' + nm(c) + '.', 'Selisihnya ' + sel + ' bagian = ' + F(sel * k) + '. Semuanya ada ' + S + ' bagian.', 'Contoh: rasio 1 : 3 : 6 dan selisih bagian pertama dan kedua 40. Satu bagian 20, jadi semuanya 200. Sekarang coba soalmu.'],
    hintVisual: bar('?'),
  };
}

// ---------- Luas trapesium ----------
const trap = (a: number, b: number, t: number, x: number): Titik[] => [[0, 0], [b, 0], [x + a, t], [x, t]];
function genTrapesium(): Soal {
  const r = Math.random(); let a, b, t; do { a = ri(3, 12); b = ri(a + 2, a + 9); t = ri(3, 10); } while (((a + b) * t) % 2);
  const luas = ((a + b) * t) / 2, x = pick([0, Math.floor((b - a) / 2), ri(0, b - a)]), sat = pick(['cm', 'm']), S2 = sat + '²', gb = (la: string | null, lb: string | null, lt: string): Visual => ({ type: 'bangunUkur', titik: trap(a, b, t, x), label: [lb, null, la, null], tinggi: { dari: [x, t], ke: [x, 0], label: lt } });
  const L = (v: number) => v + ' ' + sat;
  if (r < 0.38) return {
    node: 'u5t', kind: 'luasTrap', prompt: 'Berapa luas trapesium ini (dalam ' + S2 + ')?', visual: gb(L(a), L(b), L(t)), answer: luas,
    choices: susun(luas, [{ v: (a + b) * t, why: 'Belum dibagi 2. Dua trapesium kembar membentuk satu jajar genjang.' }, { v: a * t, why: 'Itu hanya memakai sisi sejajar yang pendek.' }, { v: b * t, why: 'Itu luas persegi panjang yang memuat trapesium ini.' }, { v: a + b + t, why: 'Ukurannya dijumlahkan. Luas memerlukan perkalian.' }]),
    hints: ['Trapesium punya dua sisi sejajar yang panjangnya berbeda.', 'Jumlahkan kedua sisi sejajarnya dulu.', 'Lihat dua trapesium kembar yang disambung. Bentuknya menjadi jajar genjang.', 'Jajar genjang itu alasnya ' + a + ' + ' + b + ' dan tingginya ' + t + '. Trapesiumnya setengahnya.', 'Contoh: sisi sejajar 20 dan 30, tinggi 4. Luasnya (20 + 30) × 4 : 2 = 100. Sekarang coba soalmu.'],
    hintVisual: { type: 'bangunUkur', titik: [[0, 0], [b + a, 0], [x + a + b, t], [x, t]], label: [a + ' + ' + b, null, null, null], tinggi: { dari: [x, t], ke: [x, 0], label: String(t) }, potong: [[[b, 0], [x + a, t]]] },
  };
  if (r < 0.6) {
    const cariT = Math.random() < 0.55, ans = cariT ? t : a;
    return {
      node: 'u5t', kind: cariT ? 'tinggiTrap' : 'sisiTrap', prompt: cariT ? 'Luas trapesium ini ' + luas + ' ' + S2 + '. Berapa ' + sat + ' tingginya?' : 'Luas trapesium ini ' + luas + ' ' + S2 + '. Berapa ' + sat + ' panjang sisi sejajar yang atas?', visual: cariT ? gb(L(a), L(b), '?') : gb('?', L(b), L(t)), answer: ans,
      choices: susun(ans, cariT ? [{ v: luas / (a + b), why: 'Luasnya belum dikali 2 dulu.' }, { v: Math.round(luas / b), why: 'Pakai jumlah kedua sisi sejajar, bukan yang bawah saja.' }, { v: t + 1, why: 'Periksa: masukkan kembali ke rumus luas.' }, { v: t * 2, why: 'Kelipatan duanya terpakai dua kali.' }] : [{ v: a + b, why: 'Itu jumlah kedua sisi sejajar. Kurangi dengan sisi yang bawah.' }, { v: Math.round(luas / t), why: 'Itu setengah dari jumlah kedua sisi sejajar.' }, { v: a + 1, why: 'Periksa: masukkan kembali ke rumus luas.' }, { v: a - 1, why: 'Periksa: masukkan kembali ke rumus luas.' }]),
      hints: ['Pakai rumus luas trapesium, lalu kerjakan mundur.', 'Kalikan luasnya dengan 2 dulu, supaya menjadi luas jajar genjang.', 'Lihat langkah-langkah ini.', cariT ? '2 × ' + luas + ' = ' + 2 * luas + '. Bagi dengan ' + a + ' + ' + b + '.' : '2 × ' + luas + ' : ' + t + ' memberi jumlah kedua sisi sejajar. Kurangi dengan ' + b + '.', cariT ? 'Contoh: luas 100, sisi sejajar 3 dan 7. Tingginya 200 : 10 = 20. Sekarang coba soalmu.' : 'Contoh: luas 100, tinggi 4, sisi bawah 30. 200 : 4 = 50, jadi sisi atasnya 20. Sekarang coba soalmu.'],
      hintVisual: { type: 'langkahHitung', baris: cariT ? ['luas = (' + a + ' + ' + b + ') × tinggi : 2', '2 × ' + luas + ' = ' + (a + b) + ' × tinggi'] : ['luas = (atas + ' + b + ') × ' + t + ' : 2', '2 × ' + luas + ' = (atas + ' + b + ') × ' + t] },
    };
  }
  if (r < 0.82) {
    const h = ri(2, 8), ans = luas + b * h, xx = Math.floor((b - a) / 2);
    return {
      node: 'u5t', kind: 'luasGabungTrap', prompt: 'Bangun ini terdiri dari persegi panjang dan trapesium. Berapa luasnya (dalam ' + S2 + ')?', visual: { type: 'bangunUkur', titik: [[0, 0], [b, 0], [b, h], [xx + a, h + t], [xx, h + t], [0, h]], label: [L(b), L(h), null, L(a), null, null], tinggi: { dari: [xx + a / 2, h + t], ke: [xx + a / 2, h], label: L(t) }, potong: [[[0, h], [b, h]]] }, answer: ans,
      choices: susun(ans, [{ v: luas, why: 'Itu luas trapesiumnya saja.' }, { v: b * h, why: 'Itu luas persegi panjangnya saja.' }, { v: b * (h + t), why: 'Bagian atasnya menyempit, jadi bukan persegi panjang.' }, { v: b * h + (a + b) * t, why: 'Luas trapesiumnya belum dibagi 2.' }]),
      hints: ['Potong bangunnya menjadi dua bagian yang kamu kenal.', 'Garis putus-putus memisahkan persegi panjang dan trapesium.', 'Lihat langkah-langkah ini.', 'Persegi panjang ' + b + ' × ' + h + '. Trapesium (' + a + ' + ' + b + ') × ' + t + ' : 2. Jumlahkan keduanya.', 'Contoh: persegi panjang 20 × 5 dan trapesium (10 + 20) × 2 : 2. Luasnya 100 + 30 = 130. Sekarang coba soalmu.'],
      hintVisual: { type: 'langkahHitung', baris: ['persegi panjang: ' + b + ' × ' + h, 'trapesium: (' + a + ' + ' + b + ') × ' + t + ' : 2', 'jumlahkan keduanya'] },
    };
  }
  const harga = ri(2, 9) * 1000, [apa, unt] = pick([['Taman', 'rumput'], ['Atap', 'cat'], ['Kebun', 'pupuk']]);
  return {
    node: 'u5t', kind: 'biayaTrap', prompt: apa + ' berbentuk trapesium. Sisi sejajarnya ' + a + ' m dan ' + b + ' m, jaraknya ' + t + ' m. Biaya ' + unt + ' ' + rp(harga) + ' per m². Berapa biaya seluruhnya?', visual: null, answer: luas * harga,
    choices: susun(luas * harga, [{ v: 2 * luas * harga, why: 'Luasnya belum dibagi 2.' }, { v: (a + b) * harga, why: 'Jarak kedua sisi sejajar belum dikalikan.' }, { v: luas * harga + harga, why: 'Kelebihan 1 m².' }, { v: b * t * harga, why: 'Itu luas persegi panjang ' + b + ' × ' + t + '. Trapesiumnya lebih kecil.' }], 4, { fmt: rp, max: 100_000_000 }),
    hints: ['Hitung luasnya dulu, baru biayanya.', 'Jarak dua sisi sejajar adalah tinggi trapesium.', 'Lihat trapesiumnya.', 'Luasnya (' + a + ' + ' + b + ') × ' + t + ' : 2. Kalikan hasilnya dengan ' + rp(harga) + '.', 'Contoh: luas 100 m² dengan biaya Rp500 per m² memerlukan Rp50.000. Sekarang coba soalmu.'],
    hintVisual: { type: 'bangunUkur', titik: trap(a, b, t, x), label: [b + ' m', null, a + ' m', null], tinggi: { dari: [x, t], ke: [x, 0], label: t + ' m' } },
  };
}

// ---------- Melukis dengan jangka ----------
function genLukis(): Soal {
  const r = Math.random();
  if (r < 0.3) {
    const setengah = Math.random() < 0.5, a = ri(16, 72), ans = setengah ? a : 2 * a;
    return {
      node: 'g5j', kind: setengah ? 'bagiSudut' : 'sudutPenuh', prompt: setengah ? 'Sudut ' + 2 * a + '° dibagi dua sama besar dengan jangka. Berapa derajat setiap bagiannya?' : 'Garis bagi sebuah sudut membentuk sudut ' + a + '° dengan salah satu kakinya. Berapa derajat sudut semula?', visual: null, answer: ans,
      choices: susun(ans, [{ v: setengah ? 2 * a : a, why: setengah ? 'Itu sudut semula. Garis bagi membelahnya menjadi dua.' : 'Itu baru setengahnya. Garis bagi membelah sudut menjadi dua bagian sama besar.' }, { v: setengah ? 180 - 2 * a : 180 - a, why: 'Itu pelurusnya. Garis bagi tidak berhubungan dengan 180°.' }, { v: setengah ? 90 - a : 90 + a, why: 'Garis bagi tidak berhubungan dengan sudut siku-siku.' }, { v: ans + 10, why: 'Hampir. Hitung lagi.' }].filter((c) => c.v > 0 && c.v !== ans), 4, { max: 360, fmt: (v) => v + '°' }),
      hints: ['Garis bagi membelah sudut menjadi dua bagian yang sama besar.', setengah ? 'Sudut semula ' + 2 * a + '°. Setiap bagian setengahnya.' : 'Ada dua bagian yang masing-masing ' + a + '°.', 'Lihat lukisan garis bagi ini.', setengah ? 'Bagi ' + 2 * a + ' dengan 2.' : 'Kalikan ' + a + ' dengan 2.', 'Contoh: garis bagi sudut 20° membentuk dua sudut 10°. Sekarang coba soalmu.'],
      hintVisual: { type: 'lukisJangka', jenis: 'garisBagi', setengah: setengah ? '?' : a + '°', sudut: 2 * a },
    };
  }
  if (r < 0.58) {
    const jarak = Math.random() < 0.5, d = ri(6, 24) * 2, m = ri(5, 25), ans = jarak ? m : d / 2;
    return {
      node: 'g5j', kind: jarak ? 'jarakSama' : 'titikTengah', prompt: jarak ? 'Titik P terletak pada garis sumbu AB. Jarak P ke A ' + m + ' cm. Berapa cm jarak P ke B?' : 'Garis sumbu AB memotong AB di M. Panjang AB ' + d + ' cm. Berapa cm panjang AM?', visual: null, answer: ans,
      choices: susun(ans, jarak ? [{ v: 2 * m, why: 'Itu jarak A ke P ditambah P ke B. Yang ditanya P ke B saja.' }, { v: m - 1, why: 'Setiap titik pada garis sumbu berjarak tepat sama ke A dan B.' }, { v: m + 2, why: 'Setiap titik pada garis sumbu berjarak tepat sama ke A dan B.' }, m % 2 === 0 ? { v: m / 2, why: 'Tidak perlu dibagi dua. Jaraknya sama.' } : null] : [{ v: d, why: 'Itu panjang AB. M ada tepat di tengahnya.' }, { v: 2 * d, why: 'AM lebih pendek dari AB.' }, d % 4 === 0 ? { v: d / 4, why: 'Dibagi dua sekali saja, bukan dua kali.' } : { v: d / 2 - 1, why: 'M ada tepat di tengah AB.' }], 4, { fmt: (v) => v + ' cm' }),
      hints: ['Garis sumbu AB memotong AB tepat di tengah dan tegak lurus.', 'Setiap titik pada garis sumbu berjarak sama ke A dan ke B.', 'Lihat lukisan garis sumbu ini.', jarak ? 'Bandingkan segitiga di kiri dan di kanan garis sumbu. Keduanya kembar.' : 'M membagi ' + d + ' cm menjadi dua bagian sama panjang.', jarak ? 'Contoh: kalau P berjarak 40 cm dari A, jaraknya ke B juga 40 cm. Sekarang coba soalmu.' : 'Contoh: AB 100 cm, jadi AM 50 cm. Sekarang coba soalmu.'],
      hintVisual: { type: 'lukisJangka', jenis: 'sumbu', label: jarak ? undefined : d + ' cm' },
    };
  }
  const T = pick<[string, string, [string, string][], 'sumbu' | 'garisBagi' | 'tegak']>([
    ['Sebuah sumur akan digali pada jarak yang sama dari dua rumah. Di mana letaknya?', 'Pada garis sumbu antara kedua rumah', [['Pada garis yang menghubungkan kedua rumah, di mana saja', 'Hanya titik tengahnya yang berjarak sama.'], ['Pada lingkaran yang berpusat di salah satu rumah', 'Itu jarak yang tetap dari satu rumah saja.'], ['Di belakang salah satu rumah', 'Jaraknya ke rumah lain lebih jauh.']], 'sumbu'],
    ['Seekor kucing berjalan sehingga jaraknya ke dua pagar yang bertemu di sudut selalu sama. Jalurnya adalah …', 'Garis bagi sudut kedua pagar', [['Garis sejajar salah satu pagar', 'Jaraknya tetap ke satu pagar, tetapi berubah ke pagar lain.'], ['Lingkaran berpusat di sudut', 'Jaraknya tetap ke titik sudut, bukan ke kedua pagar.'], ['Garis tegak lurus salah satu pagar', 'Makin jauh dari pagar itu, jaraknya tidak sama lagi.']], 'garisBagi'],
    ['Untuk melukis garis sumbu AB, seberapa lebar jangkanya dibuka?', 'Lebih dari setengah panjang AB', [['Kurang dari setengah panjang AB', 'Kedua busurnya tidak akan berpotongan.'], ['Tepat setengah panjang AB', 'Kedua busurnya hanya bersinggungan di satu titik.'], ['Berbeda untuk A dan B', 'Bukaannya harus sama, supaya jaraknya ke A dan B sama.']], 'sumbu'],
    ['Saat melukis garis bagi sudut, busur pertama dibuat dengan pusat di mana?', 'Di titik sudutnya', [['Di ujung salah satu kaki sudut', 'Busur pertama harus memotong kedua kaki pada jarak yang sama.'], ['Di tengah daerah sudut', 'Letak tengahnya belum diketahui. Itu yang dicari.'], ['Di mana saja', 'Kedua titik potongnya harus berjarak sama dari titik sudut.']], 'garisBagi'],
    ['Sudut 45° bisa dilukis tanpa busur derajat. Bagaimana caranya?', 'Lukis sudut 90°, lalu buat garis baginya', [['Lukis segitiga sama sisi', 'Itu menghasilkan sudut 60°.'], ['Lukis garis sumbu dua kali di tempat yang sama', 'Garisnya berimpit, jadi tidak ada sudut baru.'], ['Bagi dua sudut 60°', 'Hasilnya 30°.']], 'tegak'],
    ['Sudut 30° bisa dilukis dengan jangka. Mulai dari bangun apa?', 'Segitiga sama sisi, lalu salah satu sudutnya dibagi dua', [['Persegi, lalu salah satu sudutnya dibagi dua', 'Hasilnya 45°.'], ['Segitiga siku-siku sama kaki', 'Sudutnya 45° dan 90°.'], ['Lingkaran, lalu dibagi dua', 'Hasilnya setengah lingkaran, bukan sudut 30°.']], 'garisBagi'],
    ['Garis sumbu AB dan ruas AB membentuk sudut berapa?', '90°', [['45°', 'Itu setengahnya. Garis sumbu tegak lurus terhadap ruasnya.'], ['60°', 'Itu sudut segitiga sama sisi.'], ['180°', 'Itu sudut lurus. Kedua garisnya akan berimpit.']], 'sumbu'],
  ]);
  return {
    node: 'g5j', kind: 'caraLukis', prompt: T[0], visual: null, answer: T[1],
    choices: susunP({ v: T[1], label: T[1], why: null }, shuffle(T[2]).map(([v, why]) => ({ v, label: v, why }))),
    hints: ['Pikirkan jarak apa yang harus sama.', 'Garis sumbu: sama jauh dari dua titik. Garis bagi: sama jauh dari dua garis.', 'Lihat lukisan ini.', 'Coba lukis di kertas dengan jangka, lalu cocokkan dengan setiap pilihan.', 'Contoh: semua titik yang berjarak 3 cm dari satu titik membentuk lingkaran. Sekarang coba soalmu.'],
    hintVisual: { type: 'lukisJangka', jenis: T[3] },
  };
}

const N = (id: NodeId, zona: InfoNode['zona'], title: string, short: string, gen: () => Soal, cp: string, bisa: string, rumah: string): InfoNode => ({ id, zona, title, short, gen, bonus: true, cp, bisa, rumah });
export const NODES5B: InfoNode[] = [
  N('b5k', 'bilangan5', 'Dikali 0,1 dan dibagi 0,1', '× 0,1', genSepersepuluh, 'Perkalian dan pembagian dengan 0,1 dan 0,01, pengayaan', 'Menjelaskan mengapa dikali 0,1 mengecilkan dan dibagi 0,1 membesarkan', 'Berapa gelas 0,1 liter yang bisa diisi dari 2 liter air? Tebak dulu, lalu buktikan.'),
  N('b5t', 'bilangan5', 'Operasi campuran pecahan', 'Pecahan', genPecCampur, 'Operasi campuran pecahan, pecahan campuran, dan pangkat pecahan, pengayaan', 'Mengali dan membagi pecahan campuran, memangkatkan pecahan, dan memakai urutan hitung', 'Sebuah resep memakai 1 1/2 cangkir gula. Berapa yang diperlukan untuk 2 1/2 resep?'),
  N('b5r', 'bilangan5', 'Rasio tiga bagian', 'Rasio 3', genRasio3, 'Rasio dengan tiga bagian, pengayaan', 'Membagi jumlah menurut rasio tiga bagian, dan mencari semuanya dari satu bagian', 'Campur sirop, susu, dan air dengan rasio 1 : 2 : 5. Hitung takarannya untuk 800 ml.'),
  N('a5p', 'aljabar5', 'x di kedua sisi', 'x = x', genDuaSisi, 'Persamaan linear dengan variabel di kedua sisi, pengayaan', 'Menyelesaikan persamaan yang memuat x di kedua sisi, juga dengan kurung', 'Bandingkan dua tarif parkir atau paket internet. Kapan biayanya sama?'),
  N('u5t', 'ukur5', 'Luas trapesium', 'Trapesium', genTrapesium, 'Luas trapesium dan bangun gabungan, pengayaan', 'Menghitung luas trapesium, mencari ukuran yang hilang, dan memotong bangun gabungan', 'Gunting dua trapesium kembar dari kertas. Sambungkan menjadi jajar genjang, lalu ukur luasnya.'),
  N('g5j', 'geo5', 'Melukis dengan jangka', 'Jangka', genLukis, 'Melukis garis sumbu dan garis bagi sudut, pengayaan', 'Memakai garis sumbu dan garis bagi untuk mencari tempat yang berjarak sama', 'Tandai dua titik di kertas. Lukis garis sumbunya dengan jangka, lalu ukur jarak tiga titik di garis itu ke keduanya.'),
];
