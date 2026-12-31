/* Alsyams Math Quest: level lanjutan Benteng Pecahan. Desimal sampai perseribuan dan hitungannya, ciri habis dibagi 3 sampai 9,
   persen dari jumlah, zona waktu, isi dan volume, lingkaran dengan jangka, dan diagram garis. Bentuk soalnya sama dengan zona lain.
   Desimal dihitung sebagai bilangan bulat perseribuan, supaya tidak ada galat pembulatan. */
import type { Sumbu } from './sumbu.ts';
import { pick, ri, shuffle, susun, susunP } from './acak.ts';
import type { Calon, InfoNode, Nilai, NodeId, Pilihan, Soal, Visual } from './engine.ts';
import { fmtN } from './pulau2.ts';

export type VisualP3b =
  /** Bilangan desimal dalam tabel nilai tempat: satuan sampai perseribuan. */
  | { type: 'tempatDes'; ns: string[]; sorot?: number; puluhan?: boolean }
  | { type: 'susunDes'; a: string; b: string; op: '+' | '−' }
  /** n kelompok, masing-masing berisi `isi`. */
  | { type: 'grupDes'; n: number; isi: string; total?: string }
  | { type: 'jumlahAngka'; n: number; ekor?: number }
  | { type: 'zonaWaktu'; zona: { nama: string; jam: string | null }[]; selisih: number }
  | { type: 'balokIsi'; p: number; l: number; t: number; isi?: boolean }
  | { type: 'garisLingkaran'; unsur: UnsurLingkaran; label?: string }
  | { type: 'lingkaranJajar'; n: number; label?: string }
  | { type: 'diagramGaris'; judul: string; sumbu: Sumbu; satuan: string; x: string[]; y: number[]; step: number; maks: number; sorot?: number[] };
/** Huruf pertama dibesarkan. */
const besar1 = (s: string) => s[0].toUpperCase() + s.slice(1);
export type UnsurLingkaran = 'jari' | 'diameter' | 'tali' | 'keliling';

/** Tulisan desimal dari bilangan perseribuan: 1250 menjadi "1,25". */
export const dm = (x: number): string => { const u = Math.floor(x / 1000), s = String(x % 1000).padStart(3, '0').replace(/0+$/, ''); return fmtN(u) + (s ? ',' + s : ''); };
/** Pilihan desimal: pengecoh dalam perseribuan, tidak ada yang senilai dengan jawaban atau satu sama lain. */
function pilihD(ans: number, cands: ({ x: number; why: string } | null)[], step: number, post = ''): Pilihan[] {
  const L: Calon[] = [], ada = new Set([ans]);
  for (const c of [...cands, ...[1, -1, 2, -2, 3].map((k) => ({ x: ans + k * step, why: 'Belum tepat. Periksa lagi letak komanya, lalu hitung pelan-pelan.' }))]) if (c && c.x > 0 && Number.isInteger(c.x) && !ada.has(c.x)) { ada.add(c.x); L.push({ v: dm(c.x), label: dm(c.x) + post, why: c.why }); }
  return susunP({ v: dm(ans), label: dm(ans) + post, why: null }, L);
}

// ---------- Desimal sampai perseribuan ----------
const TEMPAT = ['satuan', 'persepuluhan', 'perseratusan', 'perseribuan'];
function genTempat(): Soal {
  const r = Math.random();
  if (r < 0.28) {
    const d = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), i = ri(1, 3), x = d[0] * 1000 + d[1] * 100 + d[2] * 10 + d[3], N = ['', ' persepuluh', ' perseratus', ' perseribu'], C = (k: number, why: string | null): Calon => ({ v: k ? d[i] + N[k] : d[i] + ' satuan', label: k ? d[i] + N[k] : d[i] + ' satuan', why });
    return {
      node: 'b3t', kind: 'nilaiDes', prompt: 'Pada bilangan ' + dm(x) + ', angka ' + d[i] + ' bernilai berapa?', visual: null, answer: d[i] + N[i],
      choices: susunP(C(i, null), [0, 1, 2, 3].filter((k) => k !== i).map((k) => C(k, 'Itu tempat ' + TEMPAT[k] + '. Hitung tempatnya mulai dari koma.'))),
      hints: ['Kita mencari nilai angka ' + d[i] + ' menurut tempatnya.', 'Di kanan koma ada tiga tempat. Yang pertama adalah persepuluhan.', 'Lihat tabel nilai tempat. Cari angka ' + d[i] + '.', 'Angka ' + d[i] + ' ada di tempat ke-' + i + ' sesudah koma. Setiap tempat nilainya sepersepuluh dari tempat di kirinya.', 'Contoh: pada 0,248 angka 4 bernilai 4 perseratus, yaitu 0,04. Sekarang coba soalmu.'],
      hintVisual: { type: 'tempatDes', ns: [dm(x)] },
    };
  }
  if (r < 0.56) {
    const besar = Math.random() < 0.6, a = ri(3, 9), S = new Set<number>([a * 100, (a - 1) * 100 + ri(1, 9) * 10 + (Math.random() < 0.5 ? ri(1, 9) : 0), (a - 2) * 100 + ri(11, 99), a * 10 + ri(1, 9)]);
    if (S.size < 4) return genTempat();
    const L = [...S], ans = besar ? Math.max(...L) : Math.min(...L), u = ri(0, 4) * 1000, t = (x: number) => dm(u + x);
    return {
      node: 'b3t', kind: 'bandingDes3', prompt: 'Mana yang paling ' + (besar ? 'besar' : 'kecil') + '?', visual: null, answer: t(ans),
      choices: susunP({ v: t(ans), label: t(ans), why: null }, L.filter((x) => x !== ans).map((x) => ({ v: t(x), label: t(x), why: besar ? (t(x).length > t(ans).length ? 'Angkanya lebih banyak, tetapi persepuluhannya lebih kecil. Bandingkan dari kiri.' : 'Persepuluhannya lebih kecil. Bandingkan dari kiri.') : 'Ada yang persepuluhannya lebih kecil lagi. Bandingkan dari kiri.' }))),
      hints: ['Banyaknya angka di belakang koma tidak menentukan besarnya.', 'Bandingkan angka persepuluhan dulu, yaitu angka pertama sesudah koma.', 'Lihat semuanya di tabel nilai tempat.', 'Boleh menambahkan nol di belakang supaya angkanya sama banyak, lalu bandingkan dari kiri.', 'Contoh: 0,7 lebih besar dari 0,69 karena 0,70 lebih besar dari 0,69. Sekarang coba soalmu.'],
      hintVisual: { type: 'tempatDes', ns: L.map(t) },
    };
  }
  if (r < 0.8) {
    const k = pick([1, 1, 2, 0]), b = [1000, 100, 10][k], b2 = b / 10; let x; do { x = ri(1, 9) * 1000 + ri(1, 99) * 10 + (k === 2 ? ri(1, 9) : 0); if (k === 0) x = Math.floor(x / 100) * 100 + (Math.random() < 0.5 ? ri(1, 9) * 10 : 0); } while (x % b === 0);
    const lo = Math.floor(x / b) * b, hi = lo + b, ans = x - lo >= b / 2 ? hi : lo, lain = ans === hi ? lo : hi, nm = ['satuan', 'persepuluhan', 'perseratusan'][k];
    return {
      node: 'b3t', kind: 'bulatDes', prompt: 'Bulatkan ' + dm(x) + ' ke ' + nm + ' terdekat.', visual: null, answer: dm(ans),
      choices: pilihD(ans, [{ x: lain, why: 'Lihat angka sesudahnya, yaitu ' + Math.floor((x % b) / b2) + '. Kurang dari 5 berarti tetap, 5 atau lebih berarti naik.' }, { x: ans + b, why: 'Naiknya kelebihan satu ' + nm + '.' }, { x: lo + b2 * Math.round((x % b) / b2) !== ans ? lo + b2 * Math.round((x % b) / b2) : 0, why: 'Angkanya masih terlalu panjang. Berhenti di ' + nm + '.' }, { x: k ? Math.round(x / 1000) * 1000 : ans * 10, why: k ? 'Itu dibulatkan ke satuan. Yang diminta ' + nm + '.' : 'Komanya bergeser. Nilainya jadi jauh berbeda.' }], b),
      hints: ['Kita mencari bilangan dengan ' + (k ? k + ' angka di belakang koma' : 'tanpa koma') + ' yang paling dekat dengan ' + dm(x) + '.', dm(x) + ' ada di antara ' + dm(lo) + ' dan ' + dm(hi) + '.', 'Lihat tabel nilai tempat. Tempat ' + nm + ' kuberi warna.', 'Lihat satu angka di kanan tempat yang berwarna. Kalau 5 atau lebih, bulatkan ke atas.', 'Contoh: 7,38 ke persepuluhan terdekat menjadi 7,4 karena angka sesudahnya 8. Sekarang coba soalmu.'],
      hintVisual: { type: 'tempatDes', ns: [dm(x)], sorot: k },
    };
  }
  const a = ri(1, 9), b = pick([0, ri(1, 9)]), c = ri(1, 9), d = b === 0 ? pick([0, 0, ri(1, 9)]) : pick([0, ri(1, 9)]), x = a * 1000 + b * 100 + c * 10 + d, suku = [String(a), b ? '0,' + b : '', '0,0' + c, d ? '0,00' + d : ''].filter(Boolean);
  return {
    node: 'b3t', kind: 'gabungDes', prompt: suku.join(' + ') + ' = ?', visual: null, answer: dm(x),
    choices: pilihD(x, [b === 0 ? { x: a * 1000 + c * 100 + d * 10, why: 'Tidak ada persepuluhan, jadi tempatnya diisi 0. Jangan dirapatkan.' } : { x: a * 1000 + c * 100 + b * 10 + d, why: 'Persepuluhan dan perseratusannya tertukar.' }, { x: x * 10, why: 'Komanya bergeser satu tempat.' }, { x: a * 1000 + (b + c + d) * 100, why: 'Angkanya dijumlahkan begitu saja. Setiap angka punya tempat sendiri.' }, { x: a * 1000 + b * 100 + c, why: 'Angka ' + c + ' ada di tempat perseratusan, bukan perseribuan.' }], 100),
    hints: ['Setiap suku mengisi satu tempat.', 'Tulis satuannya, lalu koma, lalu isi persepuluhan, perseratusan, dan perseribuan.', 'Lihat tabel ini. Isi setiap suku di tempatnya.', 'Tempat yang tidak disebut diisi angka 0, supaya angka lain tidak bergeser.', 'Contoh: 7 + 0,3 + 0,002 = 7,302. Perseratusannya 0. Sekarang coba soalmu.'],
    hintVisual: { type: 'tempatDes', ns: suku.map((s) => s) },
  };
}

// ---------- Tambah dan kurang desimal ----------
function genTambahDes(): Soal {
  const r = Math.random(), koma = 'Yang harus lurus adalah komanya, bukan angka paling kanannya.';
  if (r < 0.55) {
    const plus = Math.random() < 0.5; let a, b; do { a = ri(12, 89) * 100; b = ri(101, 589) * 10; if (b % 100 === 0) b += 30; if (Math.random() < 0.3) [a, b] = [b, a]; } while (!plus && a - b < 400);
    const ans = plus ? a + b : a - b, ra = a % 100 ? a / 10 : a / 100, rb = b % 100 ? b / 10 : b / 100, rapat = Math.abs(plus ? ra + rb : ra - rb) * 10;
    return {
      node: 'b3d', kind: plus ? 'tambahDes' : 'kurangDes', prompt: dm(a) + (plus ? ' + ' : ' − ') + dm(b) + ' = ?', visual: null, answer: dm(ans),
      choices: pilihD(ans, [{ x: rapat, why: 'Angkanya dirapatkan ke kanan. ' + koma }, { x: plus ? ans - 1000 : ans + 1000, why: plus ? 'Simpanan ke satuannya terlupa.' : 'Satuannya sudah dipinjam, jadi berkurang satu.' }, { x: plus ? Math.abs(a - b) : a + b, why: plus ? 'Itu kalau dikurangi. Tanda + berarti ditambah.' : 'Itu kalau ditambah. Tanda − berarti dikurangi.' }, { x: ans + 100, why: 'Persepuluhannya kelebihan satu.' }], 10),
      hints: ['Desimal ' + (plus ? 'ditambah' : 'dikurangi') + ' seperti bilangan biasa, asalkan tempatnya lurus.', 'Tulis bersusun. Luruskan komanya.', 'Lihat susunan ini. Tempat yang kosong diisi 0.', 'Mulai dari tempat paling kanan. ' + (plus ? 'Kalau jumlahnya 10 atau lebih, simpan satu ke kiri.' : 'Kalau tidak cukup, pinjam satu dari tempat di kirinya.'), plus ? 'Contoh: 2,5 + 1,38 = 2,50 + 1,38 = 3,88. Sekarang coba soalmu.' : 'Contoh: 2,5 − 1,38 = 2,50 − 1,38 = 1,12. Sekarang coba soalmu.'],
      hintVisual: { type: 'susunDes', a: dm(a), b: dm(b), op: plus ? '+' : '−' },
    };
  }
  if (r < 0.8) {
    const T = pick([1000, 1000, 10000]), a = T === 1000 ? ri(11, 98) * 10 : ri(11, 98) * 100; if (a % (T / 10) === 0) return genTambahDes();
    const ans = T - a, st = T / 100;
    return {
      node: 'b3d', kind: 'genapkanDes', prompt: dm(a) + ' + __ = ' + dm(T), say: dm(a) + ' ditambah berapa supaya menjadi ' + dm(T) + '?', visual: null, answer: dm(ans),
      choices: pilihD(ans, [{ x: ans + st * 10, why: dm(a) + ' + ' + dm(ans + st * 10) + ' = ' + dm(T + st * 10) + '. Kelebihan, karena simpanannya belum dihitung.' }, { x: ans - st * 10, why: dm(a) + ' + ' + dm(ans - st * 10) + ' = ' + dm(T - st * 10) + '. Masih kurang.' }, { x: a, why: 'Itu bilangan yang sudah ada. Kita mencari pasangannya.' }, { x: T + a, why: 'Itu kalau ditambahkan. Kita mencari yang kurang.' }], st),
      hints: ['Kita mencari pasangan ' + dm(a) + ' supaya genap ' + dm(T) + '.', T === 1000 ? '1 sama dengan 100 perseratus.' : '10 sama dengan 100 persepuluh.', T === 1000 ? 'Lihat kotak seratus. Satu petak bernilai 0,01.' : 'Lihat kotak seratus. Satu petak bernilai 0,1.', 'Ada ' + a / st + ' petak yang terisi. Berapa petak yang kosong?', 'Contoh: 0,28 berpasangan dengan 0,72 karena 28 + 72 = 100. Sekarang coba soalmu.'],
      hintVisual: { type: 'seratus', isi: a / st },
    };
  }
  const [benda, sat] = pick([['pita', 'm'], ['tepung', 'kg'], ['susu', 'liter'], ['tali', 'm']]), a = ri(3, 9) * 1000, b = ri(11, 29) * 100 + (Math.random() < 0.6 ? ri(1, 9) * 10 : 0), ans = a - b;
  return {
    node: 'b3d', kind: 'ceritaDes', prompt: 'Ada ' + dm(a) + ' ' + sat + ' ' + benda + '. Dipakai ' + dm(b) + ' ' + sat + '. Berapa ' + sat + ' sisanya?', visual: null, answer: dm(ans),
    choices: pilihD(ans, [{ x: ans + 1000, why: 'Satuannya sudah dipinjam, jadi berkurang satu.' }, { x: a + b, why: 'Itu kalau ditambah. Dipakai berarti berkurang.' }, { x: Math.abs(a / 1000 - (b % 100 ? b / 10 : b / 100)) * (b % 100 ? 10 : 100), why: 'Angkanya dirapatkan ke kanan. ' + koma }, { x: ans + 100, why: 'Persepuluhannya kelebihan satu. Periksa pinjamannya.' }], 10, ' ' + sat),
    hints: ['Dipakai berarti berkurang.', 'Tulis ' + dm(a) + ' sebagai ' + dm(a) + ',00 supaya tempatnya lengkap.', 'Lihat susunan ini. Komanya lurus.', 'Pinjam dari satuannya dulu, karena di belakang koma belum ada apa-apa.', 'Contoh: 2 − 0,45 = 2,00 − 0,45 = 1,55. Sekarang coba soalmu.'],
    hintVisual: { type: 'susunDes', a: dm(a), b: dm(b), op: '−' },
  };
}

// ---------- Kali dan bagi desimal ----------
function genKaliDes(): Soal {
  const r = Math.random();
  if (r < 0.4) {
    const kali = Math.random() < 0.55, k = pick([1, 2, 3]), P = 10 ** k, x = kali ? pick([ri(11, 99) * 10, ri(101, 999), ri(12, 99) * 100]) : pick([ri(2, 99) * 10 ** ri(k, 3), ri(11, 99) * 100 * (k < 3 ? 1 : 10)]), y = kali ? x * P : x / P;
    if (!Number.isInteger(y) || y > 999000 || y < 1 || y === 1000 || y === k * 1000) return genKaliDes();
    return {
      node: 'b3k', kind: kali ? 'kaliSepuluh' : 'bagiSepuluh', prompt: dm(x) + (kali ? ' × ' : ' : ') + fmtN(P) + ' = ?', visual: null, answer: dm(y),
      choices: pilihD(y, [{ x: kali ? x / P : x * P, why: kali ? 'Itu dibagi. Dikali ' + fmtN(P) + ' membuat nilainya lebih besar.' : 'Itu dikali. Dibagi ' + fmtN(P) + ' membuat nilainya lebih kecil.' }, { x: kali ? y / 10 : y * 10, why: k === 1 ? 'Itu bilangan awalnya. Angkanya belum dipindahkan.' : 'Geserannya kurang satu tempat. Hitung nol pada ' + fmtN(P) + '.' }, { x: kali ? y * 10 : y / 10, why: 'Geserannya kelebihan satu tempat. Hitung nol pada ' + fmtN(P) + '.' }, { x: kali ? y * 100 : y / 100, why: 'Geserannya kelebihan dua tempat. Hitung nol pada ' + fmtN(P) + '.' }], Math.max(1, 10 ** Math.floor(Math.log10(y) - 1))),
      hints: ['Mengali atau membagi dengan ' + fmtN(P) + ' hanya memindahkan angkanya ke tempat lain.', (kali ? 'Dikali 10 berarti setiap angka pindah satu tempat ke kiri.' : 'Dibagi 10 berarti setiap angka pindah satu tempat ke kanan.') + ' Kalau ' + fmtN(P) + ', pindah berapa tempat?', 'Lihat tabel nilai tempat. Pindahkan semua angkanya.', fmtN(P) + ' punya ' + k + ' nol, jadi angkanya pindah ' + k + ' tempat ke ' + (kali ? 'kiri.' : 'kanan.'), kali ? 'Contoh: 0,07 × 100 = 7. Angka 7 pindah dua tempat ke kiri. Sekarang coba soalmu.' : 'Contoh: 7 : 100 = 0,07. Angka 7 pindah dua tempat ke kanan. Sekarang coba soalmu.'],
      hintVisual: { type: 'tempatDes', ns: [dm(x)], puluhan: true },
    };
  }
  const dua = Math.random() < 0.35, sat = dua ? 10 : 100, k = ri(2, 9);
  if (r < 0.72) {
    const m = dua ? ri(11, 39) : pick([ri(2, 9), ri(11, 35)]); if (m % 10 === 0) return genKaliDes();
    const x = m * sat, ans = x * k;
    return {
      node: 'b3k', kind: 'kaliDes', prompt: dm(x) + ' × ' + k + ' = ?', visual: null, answer: dm(ans),
      choices: pilihD(ans, [{ x: m * k * 1000, why: 'Komanya hilang. ' + dm(x) + ' berarti ' + m + (dua ? ' perseratus.' : ' persepuluh.') }, { x: ans / 10, why: 'Komanya terlalu ke kiri. Taksir dulu: ' + dm(x) + ' × ' + k + ' kira-kira berapa?' }, ...shuffle([{ x: x + k * 1000, why: 'Itu penjumlahan. Soalnya perkalian.' }, { x: ans + x, why: 'Kelebihan satu kelompok berisi ' + dm(x) + '.' }, { x: ans * 10, why: 'Komanya terlalu ke kanan.' }])], sat),
      hints: [dm(x) + ' × ' + k + ' berarti ' + k + ' kelompok berisi ' + dm(x) + '.', dm(x) + ' sama dengan ' + m + (dua ? ' perseratus.' : ' persepuluh.') + ' Kalikan ' + m + ' dengan ' + k + ' dulu.', 'Lihat kelompok-kelompok ini.', m + ' × ' + k + ' = ' + m * k + '. Hasil itu masih ' + (dua ? 'perseratusan' : 'persepuluhan') + '. Taruh komanya.', dua ? 'Contoh: 0,13 × 3. 13 × 3 = 39 perseratus, yaitu 0,39. Sekarang coba soalmu.' : 'Contoh: 0,9 × 10. 9 × 10 = 90 persepuluh, yaitu 9. Sekarang coba soalmu.'],
      hintVisual: { type: 'grupDes', n: k, isi: dm(x) },
    };
  }
  const q = dua ? ri(3, 24) : ri(2, 19), m = q * k; if (q % 10 === 0 || m % 10 === 0) return genKaliDes();
  const x = m * sat, ans = q * sat;
  return {
    node: 'b3k', kind: 'bagiDes', prompt: dm(x) + ' : ' + k + ' = ?', visual: null, answer: dm(ans),
    choices: pilihD(ans, [{ x: q * 1000, why: 'Komanya hilang. Yang dibagi ' + m + (dua ? ' perseratus' : ' persepuluh') + ', bukan ' + m + '.' }, { x: ans * 10, why: 'Komanya terlalu ke kanan. Periksa: ' + dm(ans * 10) + ' × ' + k + ' = ' + dm(ans * 10 * k) + '.' }, { x: ans / 10, why: 'Komanya terlalu ke kiri. Periksa dengan mengalikan kembali.' }, { x: x - k * 1000, why: 'Itu pengurangan. Soalnya pembagian.' }, { x: ans + sat, why: 'Periksa: ' + dm(ans + sat) + ' × ' + k + ' = ' + dm((ans + sat) * k) + '. Kelebihan.' }], sat),
    hints: [dm(x) + ' dibagi sama banyak menjadi ' + k + ' bagian.', dm(x) + ' sama dengan ' + m + (dua ? ' perseratus.' : ' persepuluh.') + ' Bagi ' + m + ' dengan ' + k + ' dulu.', 'Lihat model batang. Setiap bagian sama besar.', m + ' : ' + k + ' = ' + q + '. Hasil itu masih ' + (dua ? 'perseratusan' : 'persepuluhan') + '. Taruh komanya.', dua ? 'Contoh: 0,26 : 2. 26 : 2 = 13 perseratus, yaitu 0,13. Sekarang coba soalmu.' : 'Contoh: 6,3 : 3. 63 : 3 = 21 persepuluh, yaitu 2,1. Sekarang coba soalmu.'],
    hintVisual: { type: 'grupDes', n: k, isi: '?', total: dm(x) },
  };
}

// ---------- Ciri habis dibagi 3, 4, 6, 8, 9 ----------
export const jumlahAngka = (n: number) => String(n).split('').reduce((s, x) => s + Number(x), 0);
const CIRI3: Record<number, string> = { 3: 'jumlah angkanya habis dibagi 3', 4: 'dua angka terakhirnya habis dibagi 4', 6: 'genap dan jumlah angkanya habis dibagi 3', 8: 'tiga angka terakhirnya habis dibagi 8', 9: 'jumlah angkanya habis dibagi 9' };
function sebab(n: number, d: number): string {
  if (d === 4) return 'Dua angka terakhirnya ' + String(n % 100).padStart(2, '0') + ', ' + (n % 4 ? 'tidak ' : '') + 'habis dibagi 4.';
  if (d === 8) return 'Tiga angka terakhirnya ' + String(n % 1000).padStart(3, '0') + ', ' + (n % 8 ? 'tidak ' : '') + 'habis dibagi 8.';
  if (d === 6 && n % 2) return 'Angka terakhirnya ' + (n % 10) + ', jadi ganjil. Kelipatan 6 selalu genap.';
  const k = d === 9 ? 9 : 3; return 'Jumlah angkanya ' + String(n).split('').join(' + ') + ' = ' + jumlahAngka(n) + ', ' + (jumlahAngka(n) % k ? 'tidak ' : '') + 'habis dibagi ' + k + '.';
}
function genHabis3(): Soal {
  const r = Math.random(), d = pick([3, 3, 4, 6, 9, 9, 8]), lo = d === 8 ? 1000 : 101, hi = d === 8 ? 1999 : 999;
  const cari = (habis: boolean) => { for (;;) { let n = ri(lo, hi); if (habis) n -= n % d; else if (d === 9 && Math.random() < 0.5) n -= n % 3; else if (d === 6 && Math.random() < 0.7) n -= n % pick([2, 3]); else if ((d === 4 || d === 8) && Math.random() < 0.6) n -= n % 2; if ((n % d === 0) === habis && n >= lo) return n; } };
  const bantu = (n: number): Visual => ({ type: 'jumlahAngka', n, ekor: d === 4 ? 2 : d === 8 ? 3 : undefined });
  const contoh = d === 4 ? 'Contoh: 5.032 habis dibagi 4 karena 32 habis dibagi 4.' : d === 8 ? 'Contoh: 5.040 habis dibagi 8 karena 040, yaitu 40, habis dibagi 8.' : d === 6 ? 'Contoh: 5.022 genap dan 5 + 0 + 2 + 2 = 9 habis dibagi 3. Jadi 5.022 habis dibagi 6.' : d === 9 ? 'Contoh: 5.022 habis dibagi 9 karena 5 + 0 + 2 + 2 = 9.' : 'Contoh: 5.021 bersisa kalau dibagi 3 karena 5 + 0 + 2 + 1 = 8.';
  if (r < 0.45) {
    const ans = cari(true), S = new Set<number>(); while (S.size < 3) S.add(cari(false));
    return {
      node: 'b3h', kind: 'habisMana3', prompt: 'Mana yang habis dibagi ' + d + '?', visual: null, answer: ans,
      choices: susun(ans, [...S].map((v) => ({ v, why: sebab(v, d) })), 4, { fmt: (v) => fmtN(v as number) }),
      hints: ['Ada ciri yang bisa diperiksa tanpa membagi.', 'Bilangan yang habis dibagi ' + d + ': ' + CIRI3[d] + '.', 'Lihat cara memeriksa bilangan ini.', d === 4 || d === 8 ? 'Tutup angka di depannya. Periksa ' + (d === 4 ? 'dua' : 'tiga') + ' angka terakhir setiap pilihan.' : d === 6 ? 'Coret dulu yang ganjil. Lalu jumlahkan angka pada bilangan yang tersisa.' : 'Jumlahkan angka-angka setiap pilihan, lalu lihat mana yang habis dibagi ' + d + '.', contoh + ' Sekarang coba soalmu.'],
      hintVisual: bantu([...S][0]),
    };
  }
  if (r < 0.72) {
    const ya = Math.random() < 0.5, n = cari(ya);
    return {
      node: 'b3h', kind: 'apakahHabis3', prompt: 'Apakah ' + fmtN(n) + ' habis dibagi ' + d + '?', visual: null, answer: ya ? 'ya' : 'tidak',
      choices: [{ v: 'ya', label: 'Ya, habis', why: ya ? null : sebab(n, d) }, { v: 'tidak', label: 'Tidak, ada sisanya', why: ya ? sebab(n, d) : null }],
      hints: ['Ada ciri yang bisa diperiksa tanpa membagi.', 'Bilangan yang habis dibagi ' + d + ': ' + CIRI3[d] + '.', 'Lihat bilangannya dipecah.', d === 4 || d === 8 ? 'Periksa bagian yang berwarna saja.' : d === 6 ? 'Periksa dua syarat: genap, dan jumlah angkanya habis dibagi 3.' : 'Hitung jumlah angkanya, lalu bagi dengan ' + d + '.', contoh + ' Sekarang coba soalmu.'],
      hintVisual: bantu(n),
    };
  }
  for (;;) {
    const a = ri(1, 9), c = ri(0, 9), ans = (9 - ((a + c) % 9)) % 9; if (ans === 0) continue;
    const kiri = Math.random() < 0.5, p = kiri ? a + '□' + c : a + '' + c + '□';
    return {
      node: 'b3h', kind: 'angkaHilang3', prompt: 'Bilangan ' + p + ' habis dibagi 9. Angka berapa di kotak?', visual: null, answer: ans,
      choices: susun(ans, [...new Set([(ans + 3) % 9, (ans + 6) % 9, ans + 1, ans - 1, 9])].filter((v) => v > 0 && v <= 9 && v !== ans).map((v) => ({ v, why: 'Jumlah angkanya menjadi ' + a + ' + ' + c + ' + ' + v + ' = ' + (a + c + v) + (((a + c + v) % 3) ? ', tidak habis dibagi 9.' : ', habis dibagi 3 tetapi tidak habis dibagi 9.') })), 4, { max: 9 }),
      hints: ['Bilangan yang habis dibagi 9: jumlah angkanya juga habis dibagi 9.', 'Jumlahkan dulu dua angka yang sudah ada.', 'Lihat contoh menjumlahkan angka pada bilangan lain.', 'Jumlahnya sekarang ' + (a + c) + '. Kelipatan 9 berikutnya adalah ' + Math.ceil((a + c) / 9) * 9 + '. Berapa kurangnya?', 'Contoh: 7□0 habis dibagi 9 kalau kotaknya 2, karena 7 + 2 + 0 = 9. Sekarang coba soalmu.'],
      hintVisual: { type: 'jumlahAngka', n: pick([495, 738, 864]) },
    };
  }
}

// ---------- Persen dari jumlah ----------
const rp = (v: Nilai) => 'Rp' + fmtN(v as number);
function genPersen(): Soal {
  const r = Math.random();
  if (r < 0.4) {
    const p = pick([10, 20, 25, 50, 75, 5, 30, 40, 60, 90, 15]), N = pick([40, 60, 80, 120, 160, 200, 240, 300, 400]), ans = (N * p) / 100; if (!Number.isInteger(ans)) return genPersen();
    return {
      node: 'b3s', kind: 'persenDari', prompt: p + '% dari ' + N + ' adalah berapa?', visual: null, answer: ans,
      choices: susun(ans, [{ v: p, why: 'Itu angka persennya. ' + p + '% berarti ' + p + ' dari setiap 100, dan di sini ada ' + N + '.' }, { v: N - ans, why: 'Itu sisanya, yaitu ' + (100 - p) + '% dari ' + N + '.' }, { v: N - p, why: 'Persen tidak boleh langsung dikurangkan. Hitung dulu ' + p + '% dari ' + N + '.' }, { v: p === 10 ? N / 5 : N / 10, why: 'Itu ' + (p === 10 ? 20 : 10) + '% dari ' + N + '.' }, { v: ans * 10, why: 'Kelebihan satu nol. 100% dari ' + N + ' saja hanya ' + N + '.' }].filter((c) => c.v !== ans)),
      hints: [p + '% berarti ' + p + ' per seratus dari ' + N + '.', 'Mulai dari yang mudah: 10% berarti dibagi 10, 50% berarti setengahnya, 25% berarti seperempatnya.', 'Lihat kotak seratus. Yang berwarna ' + p + ' dari 100 petak.', p === 25 || p === 75 ? 'Bagi ' + N + ' menjadi 4 bagian sama banyak.' + (p === 75 ? ' Ambil 3 bagian.' : ' Ambil 1 bagian.') : p === 50 ? 'Bagi ' + N + ' menjadi 2 bagian sama banyak.' : p === 10 ? 'Bagi ' + N + ' menjadi 10 bagian sama banyak, lalu ambil 1 bagian.' : '10% dari ' + N + ' = ' + N / 10 + '. Pakai itu untuk mencari ' + p + '%.', 'Contoh: 30% dari 50. 10%-nya 5, jadi 30%-nya 15. Sekarang coba soalmu.'],
      hintVisual: { type: 'persen', n: p, per: 100 },
    };
  }
  if (r < 0.7) {
    const d = pick([4, 5, 10, 20, 25, 40, 50, 200]), p = pick([5, 10, 15, 20, 25, 30, 35, 40, 45, 60, 70, 75, 80]), n = (d * p) / 100; if (!Number.isInteger(n) || n < 1) return genPersen();
    const [siapa, apa] = pick([['anak', 'naik sepeda'], ['buah', 'sudah matang'], ['kursi', 'terisi'], ['soal', 'dijawab benar']]);
    return {
      node: 'b3s', kind: 'kePersen', prompt: n + ' dari ' + d + ' ' + siapa + ' ' + apa + '. Berapa persennya?', visual: null, answer: p,
      choices: susun(p, [{ v: n, why: n + ' dari ' + d + ', bukan ' + n + ' dari 100. Ubah dulu menjadi per seratus.' }, { v: 100 - p, why: 'Itu persen yang lainnya, yaitu ' + (d - n) + ' dari ' + d + '.' }, { v: d, why: 'Itu banyak semuanya.' }, { v: p === 50 ? 25 : p > 50 ? p - 10 : p + 10, why: 'Periksa: ' + (p > 50 ? p - 10 : p + 10) + ' per 100 tidak sama dengan ' + n + ' per ' + d + '.' }, { v: d - n, why: 'Itu selisihnya, bukan persennya.' }].filter((c) => c.v !== p && c.v <= 100), 4, { max: 100, fmt: (v) => v + '%' }),
      hints: ['Persen berarti per seratus.', 'Tulis sebagai pecahan: ' + n + '/' + d + '. Ubah penyebutnya menjadi 100.', 'Lihat tabel ini. Kedua barisnya senilai.', n === 1 ? 'Bagi 100 dengan ' + d + ' untuk mencari pengalinya. Pembilangnya dikali bilangan itu juga.' : d <= 100 ? d + ' × ' + 100 / d + ' = 100. Kalikan ' + n + ' dengan bilangan yang sama.' : d + ' : ' + d / 100 + ' = 100. Bagi ' + n + ' dengan bilangan yang sama.', 'Contoh: 11 dari 20. 11 × 5 = 55 dan 20 × 5 = 100, jadi 55%. Sekarang coba soalmu.'],
      hintVisual: { type: 'tabelDua', judul: 'Ubah menjadi per seratus', baris: [{ label: 'Bagian', ns: [n, null] }, { label: 'Semuanya', ns: [d, 100] }] },
    };
  }
  const p = pick([10, 20, 25, 50, 30, 5]), H = pick([20, 40, 60, 80, 100, 120, 200]) * 1000, pot = (H * p) / 100, bayar = Math.random() < 0.5, ans = bayar ? H - pot : pot, x = pick(['tas', 'sepatu', 'buku cerita', 'jaket']);
  return {
    node: 'b3s', kind: bayar ? 'hargaDiskon' : 'potongan', prompt: 'Harga ' + x + ' ' + rp(H) + ', diskon ' + p + '%. Berapa ' + (bayar ? 'yang harus dibayar' : 'potongan harganya') + '?', visual: null, answer: ans,
    choices: susun(ans, [{ v: bayar ? pot : H - pot, why: bayar ? 'Itu potongannya. Yang ditanya harga setelah dipotong.' : 'Itu harga setelah dipotong. Yang ditanya potongannya.' }, { v: bayar ? H - p * 1000 : p * 1000, why: p + '% bukan ' + rp(p * 1000) + '. Hitung ' + p + ' per seratus dari ' + rp(H) + '.' }, { v: bayar ? H + pot : pot * 2, why: bayar ? 'Diskon mengurangi harga, bukan menambah.' : 'Itu potongan untuk ' + 2 * p + '%.' }, { v: bayar ? H - pot / 2 : pot / 2, why: 'Potongannya baru separuhnya. Hitung lagi ' + p + '% dari ' + rp(H) + '.' }, { v: H, why: 'Itu harga sebelum diskon.' }].filter((c) => c.v !== ans && c.v > 0), 4, { fmt: rp }),
    hints: ['Diskon ' + p + '% berarti harganya dipotong ' + p + ' dari setiap 100.', 'Hitung dulu ' + p + '% dari ' + rp(H) + '.', bayar ? (p >= 20 ? 'Lihat model batang. Harga awal terdiri dari potongan dan yang dibayar.' : 'Lihat kotak seratus. Yang berwarna dipotong, sisanya dibayar.') : 'Lihat kotak seratus. Yang berwarna adalah potongannya.', (p === 10 ? 'Bagi harganya menjadi 10 bagian sama besar. Satu bagian adalah potongannya.' : '10% dari ' + rp(H) + ' yaitu ' + rp(H / 10) + '. Pakai itu untuk mencari ' + p + '%.') + (bayar ? ' Lalu kurangkan dari harga awal.' : ''), 'Contoh: topi Rp30.000 diskon 40%. Potongannya Rp12.000, jadi yang dibayar Rp18.000. Sekarang coba soalmu.'],
    hintVisual: bayar && p >= 20 ? { type: 'model', total: H, bagian: [pot, null] } : { type: 'persen', n: p, per: 100 },
  };
}

// ---------- Zona waktu dan jam desimal ----------
export const KOTA: Record<'WIB' | 'WITA' | 'WIT', string[]> = { WIB: ['Jakarta', 'Medan', 'Surabaya', 'Pontianak', 'Palembang'], WITA: ['Makassar', 'Denpasar', 'Balikpapan', 'Kupang', 'Manado'], WIT: ['Jayapura', 'Ambon', 'Sorong', 'Merauke'] };
const ZW = ['WIB', 'WITA', 'WIT'] as const;
export const jam = (m: number) => { const x = ((m % 1440) + 1440) % 1440; return String(Math.floor(x / 60)).padStart(2, '0') + '.' + String(x % 60).padStart(2, '0'); };
const pilihJam = (ans: number, L: [number, string][]): Pilihan[] => susunP({ v: jam(ans), label: jam(ans), why: null }, [...L, [ans + 30, 'Hitung lagi menitnya.'] as [number, string], [ans - 30, 'Hitung lagi menitnya.'] as [number, string]].filter(([x]) => jam(x) !== jam(ans)).map(([x, why]) => ({ v: jam(x), label: jam(x), why })));
function genZona(): Soal {
  const r = Math.random();
  if (r < 0.4) {
    const i = ri(0, 2), j = pick([0, 1, 2].filter((x) => x !== i)), a = ZW[i], b = ZW[j], m = ri(6, 19) * 60 + pick([0, 10, 15, 20, 30, 45, 50]), s = j - i, ka = pick(KOTA[a]), kb = pick(KOTA[b]);
    return {
      node: 'u3z', kind: 'zonaIndonesia', prompt: 'Di ' + ka + ' pukul ' + jam(m) + ' ' + a + '. Pukul berapa di ' + kb + ' (' + b + ')?', visual: null, answer: jam(m + s * 60),
      choices: pilihJam(m + s * 60, [[m - s * 60, 'Arahnya terbalik. Makin ke timur, jamnya makin dulu.'], [m, 'Zona waktunya berbeda, jadi jamnya tidak sama.'], [m + Math.sign(s) * (Math.abs(s) === 1 ? 2 : 1) * 60, 'Selisih ' + a + ' dan ' + b + ' adalah ' + Math.abs(s) + ' jam.']]),
      hints: ['Indonesia punya tiga zona waktu: WIB, WITA, dan WIT.', 'Dari WIB ke WITA selisihnya 1 jam. Dari WITA ke WIT juga 1 jam. Makin ke timur, jamnya makin dulu.', 'Lihat urutan zona waktunya dari barat ke timur.', 'Dari ' + a + ' ke ' + b + ' bergeser ' + Math.abs(s) + ' zona ke ' + (s > 0 ? 'timur, jadi ditambah.' : 'barat, jadi dikurangi.'), 'Contoh: pukul 05.00 WIB sama dengan pukul 06.00 WITA dan 07.00 WIT. Sekarang coba soalmu.'],
      hintVisual: { type: 'zonaWaktu', zona: ZW.map((z) => ({ nama: z, jam: z === a ? jam(m) : z === b ? '?' : null })), selisih: 1 },
    };
  }
  if (r < 0.58) {
    const [kota, s] = pick<[string, number]>([['Mekah', -4], ['Tokyo', 2], ['Dubai', -3]]), m = ri(8, 18) * 60 + pick([0, 15, 30, 45]);
    return {
      node: 'u3z', kind: 'zonaDunia', prompt: 'Waktu ' + kota + ' ' + Math.abs(s) + ' jam lebih ' + (s > 0 ? 'cepat' : 'lambat') + ' daripada WIB. Di Bandung pukul ' + jam(m) + '. Pukul berapa di ' + kota + '?', visual: null, answer: jam(m + s * 60),
      choices: pilihJam(m + s * 60, [[m - s * 60, s > 0 ? 'Lebih cepat berarti jamnya ditambah.' : 'Lebih lambat berarti jamnya dikurangi.'], [m, 'Jamnya berbeda ' + Math.abs(s) + ' jam.'], [m + (s + Math.sign(s)) * 60, 'Selisihnya kelebihan satu jam.']]),
      hints: ['Lebih ' + (s > 0 ? 'cepat berarti di sana jamnya sudah lebih maju.' : 'lambat berarti di sana jamnya masih tertinggal.'), (s > 0 ? 'Tambahkan ' : 'Kurangkan ') + Math.abs(s) + ' jam. Menitnya tidak berubah.', 'Lihat kedua jam ini.', 'Hitung per satu jam dari ' + jam(m) + ' sebanyak ' + Math.abs(s) + ' kali.', 'Contoh: kota yang 5 jam lebih lambat menunjukkan pukul 02.10 saat di sini pukul 07.10. Sekarang coba soalmu.'],
      hintVisual: { type: 'zonaWaktu', zona: [{ nama: 'Bandung', jam: jam(m) }, { nama: kota, jam: '?' }], selisih: s },
    };
  }
  if (r < 0.76) {
    const timur = Math.random() < 0.6, m = ri(6, 14) * 60 + pick([0, 10, 15, 20, 30]), lama = ri(1, 3) * 60 + pick([0, 10, 20, 30, 40]), z = pick([1, 2]), a = timur ? 'WIB' : ZW[z], b = timur ? ZW[z] : 'WIB', s = timur ? z : -z, ans = m + lama + s * 60;
    return {
      node: 'u3z', kind: 'tibaZona', prompt: 'Pesawat berangkat dari ' + pick(KOTA[a]) + ' pukul ' + jam(m) + ' ' + a + ' dan terbang ' + Math.floor(lama / 60) + ' jam' + (lama % 60 ? ' ' + (lama % 60) + ' menit' : '') + '. Pukul berapa ' + b + ' pesawat tiba di ' + pick(KOTA[b]) + '?', visual: null, answer: jam(ans),
      choices: pilihJam(ans, [[m + lama, 'Itu masih waktu ' + a + '. Ubah ke ' + b + '.'], [m + lama - s * 60, 'Pergeseran zonanya terbalik. Makin ke timur, jamnya makin dulu.'], [m + s * 60, 'Lama terbangnya belum dihitung.']]),
      hints: ['Ada dua langkah: hitung lama terbang, lalu ubah zona waktunya.', 'Tambahkan dulu lama terbangnya ke jam berangkat. Hasilnya masih dalam ' + a + '.', 'Lihat zona waktunya.', 'Saat tiba, jam di ' + a + ' menunjukkan ' + jam(m + lama) + '. Dari ' + a + ' ke ' + b + ' berbeda ' + z + ' jam.', 'Contoh: berangkat 05.00 WIB dan terbang 1 jam. Tiba pukul 06.00 WIB, atau 07.00 WITA. Sekarang coba soalmu.'],
      hintVisual: { type: 'zonaWaktu', zona: ZW.map((q) => ({ nama: q, jam: q === a ? jam(m + lama) : q === b ? '?' : null })), selisih: 1 },
    };
  }
  const x = pick([500, 1500, 2500, 250, 750, 1250, 1750, 2250, 100, 200, 1200, 400]), ans = (x * 60) / 1000, u = Math.floor(x / 1000), dsk = dm(x).split(',')[1];
  if (Math.random() < 0.6) return {
    node: 'u3z', kind: 'jamKeMenitDes', prompt: dm(x) + ' jam sama dengan berapa menit?', visual: null, answer: ans,
    choices: susun(ans, [{ v: u * 60 + Number(dsk), why: 'Angka di belakang koma bukan menit. ' + dm(x % 1000) + ' jam berarti ' + dm(x % 1000) + ' × 60 menit.' }, { v: x / 10, why: '1 jam ada 60 menit, bukan 100 menit.' }, u ? { v: u * 60, why: 'Bagian di belakang komanya belum dihitung.' } : { v: 60, why: 'Itu satu jam penuh.' }, { v: ans + 15, why: 'Hitung lagi ' + dm(x % 1000) + ' × 60.' }].filter((c) => c.v !== ans), 4, { fmt: (v) => v + ' menit' }),
    hints: ['1 jam ada 60 menit.', 'Pisahkan jam yang utuh dan bagian di belakang komanya.', ans === 15 ? 'Lihat model batang. Satu jam dibagi menjadi 4 bagian sama besar.' : 'Lihat model batang. Satu jam dibagi menjadi 4 bagian, masing-masing 15 menit.', (u ? u + ' jam = ' + u * 60 + ' menit. ' : '') + 'Hitung ' + dm(x % 1000) + ' dari 60 menit.', 'Contoh: 3,5 jam = 3 jam ditambah setengah jam, yaitu 180 + 30 = 210 menit. Sekarang coba soalmu.'],
    hintVisual: { type: 'model', total: 60, bagian: [15, 15, 15, 15] },
  };
  return {
    node: 'u3z', kind: 'menitKeJamDes', prompt: ans + ' menit sama dengan berapa jam?', visual: null, answer: dm(x),
    choices: pilihD(x, [{ x: ans * 10, why: '1 jam ada 60 menit, bukan 100 menit.' }, { x: u * 1000 + ((ans % 60) * 10), why: 'Sisa menitnya tidak langsung menjadi angka desimal. Bagi dulu dengan 60.' }, { x: ans * 100, why: '1 jam ada 60 menit, bukan 10 menit.' }, { x: x + 250, why: 'Kelebihan seperempat jam.' }], 250, ' jam'),
    hints: ['1 jam ada 60 menit.', 'Bandingkan ' + ans + ' menit dengan 60 menit.', 'Lihat model batang. Satu jam dibagi menjadi 4 bagian, masing-masing 15 menit.', (u ? 'Ada ' + u + ' jam penuh, sisanya ' + (ans % 60) + ' menit. ' : '') + 'Hitung ' + (ans % 60) + ' : 60.', 'Contoh: 210 menit = 180 menit dan 30 menit, yaitu 3,5 jam. Sekarang coba soalmu.'],
    hintVisual: { type: 'model', total: 60, bagian: [15, 15, 15, 15] },
  };
}

// ---------- Isi dan volume ----------
const BALOK: [number, number, number][] = [[20, 10, 10], [20, 20, 10], [25, 20, 10], [30, 20, 10], [50, 20, 10], [40, 25, 10], [20, 10, 25], [50, 30, 20], [40, 30, 20], [30, 20, 15], [50, 40, 25], [40, 25, 30]];
function genIsi(): Soal {
  const r = Math.random();
  if (r < 0.3) {
    const [p, l, t] = pick(BALOK), v = p * l * t, ans = v / 1000, w = pick(['Akuarium', 'Bak', 'Kotak plastik']);
    return {
      node: 'u3v', kind: 'isiBalok', prompt: w + ' berbentuk balok, bagian dalamnya ' + p + ' cm × ' + l + ' cm × ' + t + ' cm. Berapa liter air yang muat?', visual: { type: 'balokIsi', p, l, t }, answer: ans,
      choices: susun(ans, [{ v, why: 'Itu volumenya dalam cm³. 1.000 cm³ sama dengan 1 liter.' }, { v: v / 100, why: '1 liter = 1.000 cm³, bukan 100 cm³.' }, { v: p + l + t, why: 'Panjang, lebar, dan tinggi dikalikan, bukan dijumlahkan.' }, { v: (p * l) / 100, why: 'Itu baru dari alasnya. Tingginya belum dikalikan.' }, { v: ans * 2, why: 'Dua kali terlalu banyak. Hitung lagi ' + p + ' × ' + l + ' × ' + t + '.' }].filter((c) => c.v !== ans), 4, { fmt: (x) => fmtN(x as number) + ' liter' }),
      hints: ['Hitung volume bagian dalamnya dulu, lalu ubah ke liter.', 'Volume balok = panjang × lebar × tinggi. Satuannya cm³.', 'Lihat balok ini terisi air.', p + ' × ' + l + ' × ' + t + ' = ' + fmtN(v) + ' cm³. Setiap 1.000 cm³ memuat 1 liter.', 'Contoh: 100 cm × 20 cm × 10 cm = 20.000 cm³, yaitu 20 liter. Sekarang coba soalmu.'],
      hintVisual: { type: 'balokIsi', p, l, t, isi: true },
    };
  }
  if (r < 0.52) {
    const kubik = Math.random() < 0.5, besar = Math.random() < 0.5, n = besar ? ri(2, 9) : ri(5, 95) * 10, ans = besar ? n * 1000 : n, dari = besar ? (kubik ? n + ' liter' : n + ' liter') : kubik ? n + ' ml' : n + ' cm³', ke = kubik || besar ? 'cm³' : 'ml';
    return {
      node: 'u3v', kind: 'mlKubik', prompt: 'Air sebanyak ' + dari + ' volumenya berapa ' + ke + '?', visual: null, answer: ans,
      choices: susun(ans, besar ? [{ v: n * 100, why: '1 liter = 1.000 cm³, bukan 100 cm³.' }, { v: n, why: 'Itu angka liternya. 1 cm³ jauh lebih kecil dari 1 liter.' }, { v: n * 10, why: '1 liter = 1.000 cm³, bukan 10 cm³.' }] : [{ v: n * 1000, why: '1 cm³ = 1 ml, bukan 1 liter.' }, { v: n * 10, why: '1 cm³ tepat 1 ml, jadi angkanya tidak berubah.' }, { v: n / 10, why: '1 cm³ tepat 1 ml, jadi angkanya tidak berubah.' }], 4, { fmt: (x) => fmtN(x as number) + ' ' + ke }),
      hints: ['Ada hubungan yang mudah diingat antara ml dan cm³.', 'Kubus kecil 1 cm × 1 cm × 1 cm memuat tepat 1 ml air.', 'Lihat kubus 10 cm ini. Isinya 1.000 kubus kecil, yaitu 1 liter.', besar ? 'Setiap liter sama dengan 1.000 cm³. Di sini ada ' + n + ' liter.' : 'Jadi banyaknya ml dan banyaknya cm³ selalu sama.', besar ? 'Contoh: 12 liter = 12.000 cm³. Sekarang coba soalmu.' : 'Contoh: 7 cm³ air sama dengan 7 ml. Sekarang coba soalmu.'],
      hintVisual: { type: 'balokIsi', p: 10, l: 10, t: 10, isi: true },
    };
  }
  if (r < 0.78) {
    const a = ri(4, 12) * 50, b = ri(1, 8) * 50 + pick([0, 0, 20, 30]), x = pick(['batu', 'kentang', 'mainan', 'kunci besi']), naik = a + b > 1000 ? 1000 : a + b, ans = naik - a; if (ans < 40) return genIsi();
    return {
      node: 'u3v', kind: 'volumeBatu', prompt: 'Gelas ukur berisi ' + a + ' ml air. Setelah ' + x + ' dimasukkan sampai tenggelam, air naik ke ' + fmtN(naik) + ' ml. Berapa cm³ volume ' + x + ' itu?', visual: null, answer: ans,
      choices: susun(ans, [{ v: naik, why: 'Itu volume air dan ' + x + ' bersama-sama.' }, { v: a, why: 'Itu volume airnya saja, sebelum ' + x + ' masuk.' }, { v: a + naik, why: 'Keduanya tidak dijumlahkan. Lihat berapa naiknya.' }, { v: ans + 100, why: 'Kelebihan 100. Hitung lagi kenaikannya.' }].filter((c) => c.v !== ans), 4, { fmt: (v) => fmtN(v as number) + ' cm³' }),
      hints: [besar1(x) + ' mendorong air ke atas.', 'Air tidak bertambah. Jadi kenaikannya berasal dari ruang yang dipakai ' + x + '.', 'Lihat model batang. Bagian yang dicari adalah ' + x + '.', 'Hitung selisih ' + fmtN(naik) + ' dan ' + a + '. Ingat, 1 ml sama dengan 1 cm³.', 'Contoh: air 150 ml naik menjadi 175 ml, jadi bendanya 25 cm³. Sekarang coba soalmu.'],
      hintVisual: { type: 'model', total: naik, bagian: [a, null] },
    };
  }
  const isi = Math.random() < 0.5, K = pick([['Berapa liter jus yang muat di dalam teko?', 'Berapa mililiter obat yang bisa ditampung sendok ini?', 'Berapa liter bensin yang muat di tangki motor?'], ['Berapa liter air yang muat di ember?', 'Berapa mililiter susu yang bisa ditampung gelas?']]), V = ['Berapa cm³ ruang yang ditempati sebuah bata?', 'Berapa cm³ kayu yang dipakai membuat kubus pejal?', 'Berapa cm³ ruang yang dipakai sebuah dadu?'];
  const ans = pick(isi ? K : V), L = shuffle(isi ? V : K).slice(0, 2), lain = 'Berapa cm panjang tepinya?';
  return {
    node: 'u3v', kind: 'bedaIsi', prompt: isi ? 'Pertanyaan mana yang menanyakan kapasitas, yaitu banyaknya yang bisa dimuat?' : 'Pertanyaan mana yang menanyakan volume benda, yaitu ruang yang ditempatinya?', visual: null, answer: ans,
    choices: susunP({ v: ans, label: ans, why: null }, [...L.map((x) => ({ v: x, label: x, why: isi ? 'Itu menanyakan ruang yang ditempati bendanya, bukan isinya.' : 'Itu menanyakan isi yang bisa dimuat, bukan ruang yang ditempati bendanya.' })), { v: lain, label: lain, why: 'Itu menanyakan panjang.' }].slice(0, 3)),
    hints: ['Kapasitas adalah banyaknya yang bisa dimuat sebuah wadah. Volume adalah ruang yang ditempati sebuah benda.', isi ? 'Cari benda yang berongga dan bisa diisi.' : 'Cari benda yang pejal, atau pertanyaan tentang bendanya sendiri.', 'Lihat gambar ini. Bagian yang berwarna biru adalah isinya.', isi ? 'Kata kuncinya "muat" atau "menampung".' : 'Kata kuncinya "ditempati" atau "dipakai".', 'Contoh: termos memuat 1 liter air panas. Itu kapasitasnya. Ruang yang dipakai termos di meja lebih besar. Sekarang coba soalmu.'],
    hintVisual: { type: 'balokIsi', p: 20, l: 10, t: 10, isi: true },
  };
}

// ---------- Lingkaran dan jangka ----------
const NAMA_UNSUR: Record<UnsurLingkaran, [string, string]> = { jari: ['Jari-jari', 'Jari-jari menghubungkan pusat dengan tepi lingkaran.'], diameter: ['Diameter', 'Diameter menghubungkan dua titik di tepi dan melewati pusat.'], tali: ['Tali busur', 'Tali busur menghubungkan dua titik di tepi, tetapi yang ini tidak seperti itu.'], keliling: ['Keliling', 'Keliling adalah garis lengkung yang menjadi tepi lingkaran.'] };
function genJangka(): Soal {
  const r = Math.random(), cm = (v: Nilai) => v + ' cm';
  if (r < 0.24) {
    const u = pick(['jari', 'diameter', 'tali', 'keliling'] as UnsurLingkaran[]);
    return {
      node: 'g3l', kind: 'namaUnsur', prompt: 'Garis merah pada lingkaran ini disebut …', visual: { type: 'garisLingkaran', unsur: u }, answer: NAMA_UNSUR[u][0],
      choices: susunP({ v: NAMA_UNSUR[u][0], label: NAMA_UNSUR[u][0], why: null }, (Object.keys(NAMA_UNSUR) as UnsurLingkaran[]).filter((k) => k !== u).map((k) => ({ v: NAMA_UNSUR[k][0], label: NAMA_UNSUR[k][0], why: k === 'tali' && u === 'diameter' ? 'Garis ini melewati pusat, jadi punya nama yang lebih tepat.' : NAMA_UNSUR[k][1] }))),
      hints: ['Setiap garis pada lingkaran punya nama sendiri.', 'Periksa dari mana garis itu mulai dan di mana berakhir. Apakah melewati pusat?', 'Bandingkan dengan garis pada lingkaran ini. Garisnya dari pusat ke tepi.', u === 'keliling' ? 'Garis merahnya melengkung mengikuti tepi.' : u === 'jari' ? 'Garis merahnya mulai dari titik pusat.' : u === 'diameter' ? 'Kedua ujungnya di tepi, dan garisnya melewati titik pusat.' : 'Kedua ujungnya di tepi, tetapi garisnya tidak melewati titik pusat.', 'Contoh: jeruji sepeda dari poros ke pelek seperti garis dari pusat ke tepi. Sekarang coba soalmu.'],
      hintVisual: { type: 'garisLingkaran', unsur: 'jari', label: 'r' },
    };
  }
  if (r < 0.62) {
    const j = ri(2, 15), ke = pick(['jangka', 'diameter', 'jari']), ans = ke === 'diameter' ? 2 * j : j, x = ke === 'diameter' ? j : 2 * j;
    return {
      node: 'g3l', kind: ke === 'jangka' ? 'bukaJangka' : ke === 'diameter' ? 'jariKeDiameter' : 'diameterKeJari', prompt: ke === 'jangka' ? 'Dina ingin menggambar lingkaran berdiameter ' + x + ' cm. Berapa cm jarak jarum dan pensil pada jangkanya?' : ke === 'diameter' ? 'Jari-jari sebuah lingkaran ' + x + ' cm. Berapa cm diameternya?' : 'Diameter sebuah lingkaran ' + x + ' cm. Berapa cm jari-jarinya?',
      visual: null, answer: ans,
      choices: susun(ans, [{ v: x, why: ke === 'jangka' ? 'Itu diameternya. Jarak jarum ke pensil hanya dari pusat ke tepi.' : ke === 'diameter' ? 'Itu jari-jarinya. Diameter melewati dua jari-jari.' : 'Itu diameternya. Jari-jari hanya dari pusat ke tepi.' }, { v: ke === 'diameter' ? j / 2 : 4 * j, why: ke === 'diameter' ? 'Terbalik. Diameter lebih panjang dari jari-jari.' : 'Terbalik. Jari-jari lebih pendek dari diameter.' }, { v: ke === 'diameter' ? x + 2 : x - 2, why: 'Diameter dua kali jari-jari, bukan selisih 2.' }, { v: ans + 1, why: 'Hampir. Hitung lagi.' }].filter((c) => c.v !== ans), 4, { fmt: cm }),
      hints: [ke === 'jangka' ? 'Jarum jangka menancap di pusat, dan pensilnya berputar di tepi.' : 'Jari-jari dari pusat ke tepi. Diameter dari tepi ke tepi melewati pusat.', 'Satu diameter terdiri dari dua jari-jari yang segaris.', 'Lihat lingkaran ini. Garis merahnya diameter.', ke === 'diameter' ? 'Gandakan jari-jarinya.' : 'Bagi dua diameternya.', 'Contoh: lingkaran berjari-jari 50 cm punya diameter 100 cm. Sekarang coba soalmu.'],
      hintVisual: { type: 'garisLingkaran', unsur: 'diameter', label: ke === 'diameter' ? '?' : x + ' cm' },
    };
  }
  if (r < 0.84) {
    const n = ri(2, 4), j = ri(2, 9), ans = 2 * j * n;
    return {
      node: 'g3l', kind: 'lingkaranJajar', prompt: n + ' lingkaran sama besar berjajar rapat di dalam kotak. Jari-jari setiap lingkaran ' + j + ' cm. Berapa cm panjang kotaknya?', visual: { type: 'lingkaranJajar', n, label: j + ' cm' }, answer: ans,
      choices: susun(ans, [{ v: n * j, why: 'Setiap lingkaran selebar diameternya, yaitu dua jari-jari.' }, { v: 2 * j, why: 'Itu lebar satu lingkaran. Ada ' + n + ' lingkaran.' }, { v: ans + 2 * j, why: 'Kelebihan satu lingkaran.' }, { v: 2 * j + n, why: 'Lebar satu lingkaran dikali ' + n + ', bukan ditambah.' }].filter((c) => c.v !== ans), 4, { fmt: cm }),
      hints: ['Kotaknya tepat selebar semua lingkaran yang berjajar.', 'Cari dulu lebar satu lingkaran. Itu diameternya.', 'Lihat gambar. Garis putus-putus menandai lebar setiap lingkaran.', 'Satu lingkaran selebar 2 × ' + j + ' cm. Ada ' + n + ' lingkaran.', 'Contoh: 5 koin berjari-jari 1 cm berjajar sepanjang 5 × 2 = 10 cm. Sekarang coba soalmu.'],
      hintVisual: { type: 'lingkaranJajar', n, label: '2 × ' + j },
    };
  }
  const j = ri(4, 9), jenis = pick(['dalam', 'pada', 'luar']), d = jenis === 'dalam' ? ri(1, j - 1) : jenis === 'pada' ? j : ri(j + 1, j + 5), L: Record<string, string> = { dalam: 'Di dalam lingkaran', pada: 'Tepat di garis tepi', luar: 'Di luar lingkaran' };
  return {
    node: 'g3l', kind: 'letakTitik', prompt: 'Lingkaran berjari-jari ' + j + ' cm. Sebuah titik berjarak ' + d + ' cm dari pusatnya. Di mana letak titik itu?', visual: null, answer: jenis,
    choices: susunP({ v: jenis, label: L[jenis], why: null }, ['dalam', 'pada', 'luar'].filter((x) => x !== jenis).map((x) => ({ v: x, label: L[x], why: x === 'pada' ? 'Titik di garis tepi berjarak tepat ' + j + ' cm dari pusat.' : x === 'dalam' ? 'Titik di dalam berjarak kurang dari ' + j + ' cm.' : 'Titik di luar berjarak lebih dari ' + j + ' cm.' }))),
    hints: ['Semua titik di garis tepi berjarak sama dari pusat, yaitu sepanjang jari-jari.', 'Bandingkan jarak titik itu dengan jari-jarinya.', 'Lihat lingkaran ini. Garis merahnya jari-jari.', d === j ? 'Jaraknya sama dengan jari-jarinya.' : d + ' cm ' + (d < j ? 'lebih pendek' : 'lebih panjang') + ' dari ' + j + ' cm.', 'Contoh: kambing diikat tali 3 m. Rumput yang jaraknya 4 m tidak terjangkau. Sekarang coba soalmu.'],
    hintVisual: { type: 'garisLingkaran', unsur: 'jari', label: j + ' cm' },
  };
}

// ---------- Diagram garis ----------
const HARI = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'], NAMA_HARI: Record<string, string> = { Sen: 'Senin', Sel: 'Selasa', Rab: 'Rabu', Kam: 'Kamis', Jum: 'Jumat', Sab: 'Sabtu' };
const COCOK = ['Tinggi tanaman kacang setiap minggu', 'Suhu badan setiap jam', 'Berat bayi setiap bulan', 'Banyak air di bak setiap 10 menit'], TAKCOCOK = ['Warna kesukaan siswa', 'Banyak hewan di setiap kandang', 'Jenis kendaraan ke sekolah', 'Olahraga kesukaan guru', 'Banyak buku menurut judulnya'];
function genGaris(): Soal {
  const r = Math.random();
  if (r < 0.2) {
    const ans = pick(COCOK), L = shuffle(TAKCOCOK).slice(0, 3);
    return {
      node: 'd3g', kind: 'cocokGaris', prompt: 'Data mana yang paling cocok disajikan dengan diagram garis?', visual: null, answer: ans,
      choices: susunP({ v: ans, label: ans, why: null }, L.map((x) => ({ v: x, label: x, why: 'Itu kelompok yang terpisah, tidak berubah dari waktu ke waktu. Diagram batang lebih cocok.' }))),
      hints: ['Diagram garis menghubungkan titik demi titik.', 'Garis penghubung itu masuk akal kalau di antara dua titik juga ada nilainya.', 'Lihat contoh diagram garis ini. Apa yang tertulis di sumbu mendatarnya?', 'Cari data yang diukur berulang kali dari waktu ke waktu.', 'Contoh: panjang bayangan tongkat setiap jam cocok memakai diagram garis. Sekarang coba soalmu.'],
      hintVisual: { type: 'diagramGaris', judul: 'Suhu di kaki gunung', sumbu: { x: 'Waktu (pukul)', y: 'Suhu (°C)' }, satuan: '°C', x: ['08', '10', '12', '14'], y: [8, 10, 14, 12], step: 2, maks: 16 },
    };
  }
  const T = pick([{ judul: 'Suhu di puncak gunung', sumbu: { x: 'Waktu (pukul)', y: 'Suhu (°C)' }, satuan: '°C', x: ['06', '08', '10', '12', '14', '16'], step: 2, lo: 2, hi: 18, nm: (s: string) => 'pukul ' + s + '.00', apa: 'suhu di puncak gunung' }, { judul: 'Tinggi tanaman', sumbu: { x: 'Minggu ke-', y: 'Tinggi (cm)' }, satuan: 'cm', x: ['1', '2', '3', '4', '5', '6'], step: 5, lo: 5, hi: 50, nm: (s: string) => 'minggu ke-' + s, apa: 'tinggi tanaman' }, { judul: 'Pengunjung perpustakaan', sumbu: { x: 'Hari', y: 'Banyak pengunjung (orang)' }, satuan: 'orang', x: HARI, step: 10, lo: 10, hi: 90, nm: (s: string) => 'hari ' + NAMA_HARI[s], apa: 'banyak pengunjung perpustakaan' }]);
  const naik = T.satuan === 'cm', y: number[] = []; let v = naik ? T.step : T.step * ri(Math.ceil(T.lo / T.step), Math.floor(T.hi / T.step));
  for (let i = 0; i < 6; i++) { y.push(v); const L = [-3, -2, -1, 0, 1, 2, 3].map((k) => v + k * T.step).filter((z) => z >= T.lo && z <= T.hi && (!naik || (z >= v && z - v <= 2 * T.step))); v = pick(L); }
  const maks = Math.ceil((Math.max(...y) + T.step) / (2 * T.step)) * 2 * T.step, V = (sorot?: number[]): Visual => ({ type: 'diagramGaris', judul: T.judul, sumbu: T.sumbu, satuan: T.satuan, x: T.x, y, step: T.step, maks, sorot }), sat = (z: Nilai) => z + ' ' + T.satuan;
  if (r < 0.48) {
    const i = ri(0, 5), ans = y[i];
    return {
      node: 'd3g', kind: 'bacaGaris', prompt: 'Berapa ' + T.apa + ' pada ' + T.nm(T.x[i]) + '?', visual: V(), answer: ans,
      choices: susun(ans, [i < 5 ? { v: y[i + 1], why: 'Itu nilai pada ' + T.nm(T.x[i + 1]) + '. Telusuri lurus ke atas dari ' + T.x[i] + '.' } : { v: y[i - 1], why: 'Itu nilai pada ' + T.nm(T.x[i - 1]) + '. Telusuri lurus ke atas dari ' + T.x[i] + '.' }, { v: ans + T.step, why: 'Kelebihan satu garis. Telusuri lurus ke kiri dari titiknya.' }, { v: ans - T.step, why: 'Kurang satu garis. Telusuri lurus ke kiri dari titiknya.' }, { v: ans + 2 * T.step, why: 'Kelebihan dua garis. Setiap garis bernilai ' + T.step + '.' }].filter((c) => c.v > 0 && c.v !== ans), 4, { fmt: sat }),
      hints: ['Kita membaca satu titik pada diagram.', 'Cari ' + T.x[i] + ' di sumbu mendatar. Naik lurus sampai bertemu titik.', 'Lihat titik yang kuberi tanda.', 'Dari titik itu, telusuri lurus ke kiri sampai sumbu tegak. Setiap garis bernilai ' + T.step + '.', 'Contoh: titik yang sejajar dengan angka 100 bernilai 100. Sekarang coba soalmu.'],
      hintVisual: V([i]),
    };
  }
  const beda = y.slice(1).map((z, i) => z - y[i]);
  if (r < 0.75) {
    const kand = beda.map((b, i) => [b, i]).filter(([b]) => b !== 0); if (!kand.length) return genGaris();
    const i = pick(kand)[1], ans = Math.abs(beda[i]), kata = beda[i] > 0 ? 'bertambah' : 'berkurang';
    return {
      node: 'd3g', kind: 'selisihGaris', prompt: 'Dari ' + T.nm(T.x[i]) + ' ke ' + T.nm(T.x[i + 1]) + ', ' + T.apa + ' ' + kata + ' berapa?', visual: V(), answer: ans,
      choices: susun(ans, [{ v: y[i + 1], why: 'Itu nilai pada ' + T.nm(T.x[i + 1]) + '. Yang ditanya perubahannya.' }, { v: y[i], why: 'Itu nilai pada ' + T.nm(T.x[i]) + '. Yang ditanya perubahannya.' }, { v: ans / T.step, why: 'Itu banyak garisnya. Setiap garis bernilai ' + T.step + '.' }, { v: ans + T.step, why: 'Kelebihan satu garis.' }, { v: y[i] + y[i + 1], why: 'Keduanya tidak dijumlahkan. Cari selisihnya.' }].filter((c) => c.v !== ans && c.v > 0), 4, { fmt: sat }),
      hints: ['Kita mencari perubahan di antara dua titik.', 'Baca nilai pada kedua waktu itu dulu.', 'Lihat dua titik yang kuberi tanda.', 'Nilainya ' + y[i] + ' lalu ' + y[i + 1] + '. Hitung selisihnya.', 'Contoh: dari 100 ke 130 berarti bertambah 30. Sekarang coba soalmu.'],
      hintVisual: V([i, i + 1]),
    };
  }
  const m = Math.max(...beda), ix = beda.map((b, i) => [b, i]).filter(([b]) => b === m).map(([, i]) => i); if (m <= 0 || ix.length > 1) return genGaris();
  const nama = (i: number) => T.nm(T.x[i]) + ' ke ' + T.nm(T.x[i + 1]), ans = nama(ix[0]);
  return {
    node: 'd3g', kind: 'naikTajam', prompt: 'Kapan ' + T.apa + ' naik paling banyak?', visual: V(), answer: ans,
    choices: susunP({ v: ans, label: besar1(ans), why: null }, shuffle([0, 1, 2, 3, 4].filter((i) => i !== ix[0])).map((i) => ({ v: nama(i), label: besar1(nama(i)), why: beda[i] < 0 ? 'Garisnya turun di sana.' : beda[i] === 0 ? 'Garisnya datar di sana, jadi tidak berubah.' : 'Naik ' + beda[i] + ' ' + T.satuan + '. Ada bagian yang garisnya lebih curam.' }))),
    hints: ['Naik berarti garisnya menanjak dari kiri ke kanan.', 'Makin curam garisnya, makin besar perubahannya.', 'Lihat bagian-bagian garis yang menanjak.', 'Bandingkan tinggi setiap tanjakan. Hitung berapa garis naiknya.', 'Contoh: jalan yang lebih terjal membuatmu lebih cepat sampai ke tempat tinggi. Sekarang coba soalmu.'],
    hintVisual: V(beda.flatMap((b, i) => (b > 0 ? [i, i + 1] : []))),
  };
}

const N = (id: NodeId, zona: InfoNode['zona'], title: string, short: string, gen: () => Soal, cp: string, bisa: string, rumah: string): InfoNode => ({ id, zona, title, short, gen, bonus: true, cp, bisa, rumah });
export const NODES3B: InfoNode[] = [
  N('b3h', 'bilangan3', 'Habis dibagi 3 sampai 9', 'Habis 3', genHabis3, 'Ciri habis dibagi 3, 4, 6, 8, dan 9, pengayaan', 'Memeriksa apakah bilangan habis dibagi 3, 4, 6, 8, atau 9 tanpa membagi', 'Pakai nomor pelat atau nomor rumah. Jumlahkan angkanya dan tebak: habis dibagi 3 atau 9?'),
  N('b3t', 'bilangan3', 'Desimal sampai perseribuan', 'Seribuan', genTempat, 'Nilai tempat, perbandingan, dan pembulatan desimal sampai perseribuan, pengayaan', 'Membaca, membandingkan, dan membulatkan desimal dua dan tiga angka di belakang koma', 'Cari angka desimal di kemasan atau struk bensin. Bulatkan ke satu angka di belakang koma.'),
  N('b3d', 'bilangan3', 'Tambah dan kurang desimal', '+ − desimal', genTambahDes, 'Penjumlahan dan pengurangan desimal, pengayaan', 'Menjumlah dan mengurang desimal dengan meluruskan komanya', 'Timbang dua bahan kue, misalnya 0,25 kg dan 0,5 kg. Hitung berat keduanya, lalu buktikan dengan timbangan.'),
  N('b3k', 'bilangan3', 'Kali dan bagi desimal', '× : desimal', genKaliDes, 'Perkalian dan pembagian desimal dengan bilangan cacah, pengayaan', 'Mengali dan membagi desimal, termasuk dengan 10, 100, dan 1.000', 'Satu botol berisi 0,6 liter. Berapa liter isi 4 botol? Hitung, lalu ukur dengan gelas ukur.'),
  N('b3s', 'bilangan3', 'Persen dari jumlah', 'Persen', genPersen, 'Menghitung persen dari sebuah jumlah, pengayaan', 'Menghitung persen dari jumlah, mengubah perbandingan ke persen, dan menghitung diskon', 'Cari tiga label diskon di brosur. Hitung potongannya mulai dari 10%.'),
  N('u3z', 'ukur3', 'Zona waktu dan jam desimal', 'Zona', genZona, 'Zona waktu dan selang waktu dalam desimal, pengayaan', 'Mengubah waktu antarzona Indonesia dan dunia, dan membaca 1,5 jam sebagai 90 menit', 'Lihat jadwal siaran langsung olahraga. Ubah jam mulainya ke WIB, WITA, dan WIT.'),
  N('u3v', 'ukur3', 'Isi dan volume', 'Isi', genIsi, 'Hubungan mililiter, liter, dan sentimeter kubik, pengayaan', 'Membedakan kapasitas dan volume, dan mengubah cm³ menjadi mililiter dan liter', 'Masukkan batu ke gelas ukur berisi air. Berapa ml airnya naik? Itulah volume batu dalam cm³.'),
  N('g3l', 'geo3', 'Lingkaran dan jangka', 'Jangka', genJangka, 'Unsur lingkaran dan menggambar dengan jangka, pengayaan', 'Memakai jari-jari dan diameter untuk menggambar lingkaran dengan jangka', 'Gambar bunga dari enam lingkaran berjari-jari sama memakai jangka, atau tali dan dua pensil.'),
  N('d3g', 'data3', 'Diagram garis', 'Garis', genGaris, 'Membaca dan memilih diagram garis, pengayaan', 'Membaca nilai dan perubahan pada diagram garis, dan tahu kapan memakainya', 'Catat suhu atau tinggi tanaman setiap hari selama seminggu, lalu gambar diagram garisnya.'),
];
