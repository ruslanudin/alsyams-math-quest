/* Alsyams Math Quest: mesin soal Pulau 4, Lembah Bilangan Bulat (kelas 7, Kurikulum Merdeka fase D bagian awal,
   Cambridge Lower Secondary Stage 7). Lima zona sesuai elemen CP: Bilangan, Aljabar, Pengukuran, Geometri, Analisis Data dan Peluang,
   ditambah level bonus Cambridge dan misi Peta Harta Karun. Polanya sama dengan Pulau 1 sampai 3: kunci, pengecoh dengan penjelasan,
   lima tingkat petunjuk (petunjuk 1 sampai 4 tidak menyebut jawaban), dan gambar bantu. Tanpa DOM, supaya bisa diuji dengan Node. */
import { pick, ri, shuffle, susun as susunA, susunP as susunPA } from './acak.ts';
import type { Calon as CalonE, InfoNode, Nilai, Pilihan, Soal, Visual } from './engine.ts';
import { fmtN, type Titik } from './pulau2.ts';
import { fpb, pec } from './pulau3.ts';

type Calon = Omit<CalonE, 'v'> & { v: Nilai | null };
const bersih = (cs: (Calon | null)[]): CalonE[] => cs.filter((c): c is CalonE => c != null && c.v != null);
const susunP = (jawab: CalonE, cands: (Calon | null)[], n = 4) => susunPA(jawab, bersih(cands), n);

export type VisualP4 =
  | { type: 'garisZ'; lo: number; hi: number; titik?: { v: number; n?: string; label?: string }[]; panah?: number; lompat?: { dari: number; ke: number; label: string }[]; semua?: boolean; per?: number; hanya?: number[] }
  | { type: 'skalaPeta'; a: string; b: string; cm: number; skala: string | null; ukur?: boolean }
  | { type: 'neraca4'; a: number; b: number; c: number; huruf: string }
  | { type: 'mesin'; langkah: string[]; masuk: string; keluar: string }
  | { type: 'unsurLingkaran'; sorot: string | null; r?: string; d?: string; gulung?: boolean }
  | { type: 'sudutTitik'; besar: number[]; label: string[]; lurus?: boolean }
  | { type: 'sejajar'; a: number; tanda: { pos: number; label: string; tanya?: boolean }[]; nomor?: boolean }
  | { type: 'sudutSegi'; titik: Titik[]; label: (string | null)[] }
  | { type: 'koordBangun'; maks: number; bangun: { titik: Titik[]; label?: string[]; hasil?: boolean; garis?: boolean }[]; cermin?: 'x' | 'y'; pusat?: Titik; bantu?: { dari: Titik; ke: Titik }[]; putar?: 90 | -90 | 180 }
  | { type: 'modelBatang'; total: string; kotak: { label: string; isi?: boolean; kelompok?: number }[]; nama?: string[] }
  | { type: 'suku'; suku: string[]; kelompok?: number[] }
  | { type: 'segiGaris'; titik: Titik[]; mode: 'jari' | 'diagonal' | 'luar' }
  | { type: 'kartu'; judul?: string; kartu: { atas: string; bawah?: string }[] }
  | { type: 'ikonDiagram' }
  | { type: 'pie4'; judul: string; bagian: { label: string; persen: number }[] }
  | { type: 'jaringBalok'; p: number; l: number; t: number; satuan: string }
  | { type: 'kongruen'; a: Titik[]; b: Titik[]; na: string[]; nb: string[]; sisiA: (string | null)[]; sudutA?: (string | null)[] }
  | { type: 'balokUkur'; p: number; l: number; t: number; satuan: string; label?: boolean }
  | { type: 'batangGanda'; judul: string; kategori: string[]; seri: { nama: string; ns: number[] }[]; skala: number; maks: number }
  | { type: 'pencar'; judul: string; sx: string; sy: string; titik: Titik[]; xmaks: number; ymaks: number; xstep: number; ystep: number; garisY?: number }
  | { type: 'skalaPeluang'; titik: { label: string; p: number }[] }
  | { type: 'petaHarta'; maks: number; tempat: { n: string; x: number; y: number }[]; rute?: Titik[]; harta?: Titik | null; skala?: string };

// ---------- alat bantu ----------
/** Bilangan bulat dengan tanda minus yang benar (−) dan titik ribuan. */
export const Z = (n: number) => fmtN(n);
/** Bilangan negatif ditulis dalam kurung, misalnya (−3), supaya dua tanda tidak berdempetan. */
export const par = (n: number) => (n < 0 ? '(' + Z(n) + ')' : Z(n));
const besar1 = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const contohLain = (s: string) => s + ' Sekarang coba soalmu.';
const PANGKAT: Record<number, string> = { 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶' };
/** Desimal dari bilangan bulat per 10^dp: dz(-25, 1) = "−2,5". */
export function dz(n: number, dp: number): string {
  const s = n < 0 ? '−' : '', a = Math.abs(n), p = 10 ** dp, b = Math.floor(a / p), r = a % p;
  return s + fmtN(b) + (dp ? ',' + String(r).padStart(dp, '0') : '');
}
/** Desimal tanpa nol di belakang: dzT(250, 2) = "2,5". */
export const dzT = (n: number, dp: number) => { let t = dz(n, dp); if (t.includes(',')) t = t.replace(/0+$/, '').replace(/,$/, ''); return t; };
/** Pecahan bertanda dalam bentuk paling sederhana: "−3/4", "1/2", "2". */
export const pecZ = (n: number, d: number) => (n * d < 0 ? '−' : '') + pec(Math.abs(n), Math.abs(d));
/** Nilai sebuah label: bilangan bulat, desimal berkoma, pecahan, pecahan campuran, atau persen. NaN bila bukan bilangan. */
export function nilaiQ(t: string): number {
  let s = t.trim().replace(/−/g, '-'), pct = false;
  if (s.endsWith('%')) { pct = true; s = s.slice(0, -1).trim(); }
  let v: number, m: RegExpMatchArray | null;
  if ((m = s.match(/^(-?)(\d+) (\d+)\/(\d+)$/))) v = (m[1] ? -1 : 1) * (+m[2] + +m[3] / +m[4]);
  else if ((m = s.match(/^(-?)(\d+)\/(\d+)$/))) v = (m[1] ? -1 : 1) * (+m[2] / +m[3]);
  else if (/^-?\d{1,3}(\.\d{3})*(,\d+)?$/.test(s) || /^-?\d+(,\d+)?$/.test(s)) v = Number(s.replace(/\./g, '').replace(',', '.'));
  else return NaN;
  return pct ? v / 100 : v;
}
/** Bilangan bulat sebagai pilihan (boleh negatif). */
function susunZ(answer: number, cands: (Calon | null)[], n = 4): Pilihan[] {
  return susunA(answer, bersih(cands), n, { min: -10000000, max: 10000000, fmt: (v) => fmtN(Number(v)) });
}
/** Pilihan berupa label. Label bilangan (pecahan, desimal, persen) dibandingkan nilainya, supaya tidak ada dua pilihan yang sama-sama benar. */
function susunQ(jawab: string, cands: ({ v: string | null; why: string } | null)[], k = 4): Pilihan[] {
  const out: CalonE[] = [], lbl = new Set([jawab]), v0 = nilaiQ(jawab), vals = Number.isFinite(v0) ? [v0] : [];
  for (const c of cands) {
    if (!c || c.v == null || out.length >= k - 1 || lbl.has(c.v)) continue;
    const x = nilaiQ(c.v);
    if (Number.isFinite(x)) { if (vals.some((y) => Math.abs(y - x) < 1e-9)) continue; vals.push(x); }
    lbl.add(c.v); out.push({ v: c.v, why: c.why });
  }
  return susunPA({ v: jawab, why: null }, out, k);
}
const nonNol = (a: number, b: number) => { let x = 0; while (!x) x = ri(a, b); return x; };
/** Garis bilangan yang memuat semua titik, dengan sedikit ruang di kedua ujung. */
function rentang(...vs: number[]): { lo: number; hi: number } {
  let lo = Math.min(0, ...vs) - 1, hi = Math.max(0, ...vs) + 1;
  while (hi - lo < 10) { lo--; if (hi - lo < 10) hi++; }
  return { lo, hi };
}

// =====================================================================
// Zona Bilangan
// =====================================================================
// B41: bilangan bulat, membandingkan dan mengurutkan
function genB41(): Soal {
  const r = Math.random();
  if (r < 0.3) {
    let a = 0, b = 0;
    do { a = ri(-15, 15); b = ri(-15, 15); } while (a === b || (a >= 0 && b >= 0));
    const ans = a > b ? '>' : '<', g = rentang(a, b);
    return {
      node: 'b41', kind: 'tandaZ', prompt: 'Pilih tanda yang tepat: ' + Z(a) + ' __ ' + Z(b), visual: null, answer: ans,
      choices: [{ v: '<', label: '<', why: ans === '<' ? null : Z(a) + ' tidak lebih kecil. Pada garis bilangan, yang lebih kanan lebih besar.' },
        { v: '>', label: '>', why: ans === '>' ? null : Z(a) + ' tidak lebih besar. Bilangan negatif yang angkanya besar justru jauh di kiri.' },
        { v: '=', label: '=', why: 'Kedua bilangan berbeda, jadi tidak sama.' }],
      hints: ['Bayangkan kedua bilangan pada garis bilangan.', 'Bilangan yang letaknya lebih ke kanan lebih besar. Semua bilangan negatif ada di kiri nol.', 'Lihat garis bilangan dengan kedua titik.', 'Cari ' + Z(a) + ' dan ' + Z(b) + ' pada garis. Mana yang lebih ke kanan?', contohLain('Contoh: −7 ada di kiri −2, jadi −7 < −2.')],
      hintVisual: { type: 'garisZ', ...g, titik: [{ v: a }, { v: b }] },
    };
  }
  if (r < 0.6) {
    const ns = new Set<number>();
    while (ns.size < 4) ns.add(ri(-20, 20));
    const arr = [...ns];
    if (arr.filter((x) => x < 0).length < 2) return genB41();
    const kecil = Math.random() < 0.5, ans = kecil ? Math.min(...arr) : Math.max(...arr), g = rentang(...arr);
    return {
      node: 'b41', kind: kecil ? 'terkecilZ' : 'terbesarZ', prompt: 'Mana bilangan yang paling ' + (kecil ? 'kecil' : 'besar') + '? ' + arr.map(Z).join(';  '), visual: null, answer: ans,
      choices: susunZ(ans, arr.filter((x) => x !== ans).map((x) => ({ v: x, why: kecil ? (x < 0 ? 'Di antara bilangan negatif, yang angkanya lebih besar justru lebih kecil. Bandingkan lagi.' : 'Bilangan positif lebih besar dari semua bilangan negatif.') : (x < 0 ? 'Bilangan negatif lebih kecil dari nol.' : 'Ada bilangan lain yang letaknya lebih ke kanan.') }))),
      hints: ['Bilangan yang paling ' + (kecil ? 'kecil ada paling kiri' : 'besar ada paling kanan') + ' pada garis bilangan.', kecil ? 'Lihat bilangan negatif dulu. Makin jauh dari nol ke kiri, makin kecil.' : 'Lihat bilangan positif dulu. Kalau tidak ada, cari bilangan negatif yang paling dekat ke nol.', 'Lihat garis bilangan dengan keempat titik.', 'Letakkan keempat bilangan pada garis, lalu lihat yang paling ' + (kecil ? 'kiri' : 'kanan') + '.', contohLain('Contoh: dari −3, 5, −9, 0, yang paling kecil −9 dan yang paling besar 5.')],
      hintVisual: { type: 'garisZ', ...g, titik: arr.map((v) => ({ v })) },
    };
  }
  if (r < 0.8) {
    const ns = new Set<number>();
    while (ns.size < 4) ns.add(ri(-12, 12));
    const arr = [...ns], naik = [...arr].sort((a, b) => a - b);
    if (arr.filter((x) => x < 0).length < 2) return genB41();
    const ans = naik.map(Z).join(', ');
    const mutlak = [...arr].sort((a, b) => Math.abs(a) - Math.abs(b) || a - b).map(Z).join(', ');
    const turun = [...naik].reverse().map(Z).join(', ');
    const neg = naik.filter((x) => x < 0), negSalah = [...[...neg].reverse(), ...naik.filter((x) => x >= 0)].map(Z).join(', ');
    return {
      node: 'b41', kind: 'urutZ', prompt: 'Urutkan dari yang terkecil: ' + arr.map(Z).join(';  '), visual: null, answer: ans,
      choices: susunP({ v: ans, why: null }, [{ v: negSalah, why: 'Bilangan negatif terbalik. −8 lebih kecil dari −2, jadi −8 lebih dulu.' }, { v: mutlak, why: 'Itu diurutkan menurut angkanya tanpa memperhatikan tanda negatif.' }, { v: turun, why: 'Itu dari yang terbesar. Soal meminta dari yang terkecil.' }]),
      hints: ['Urutan dari terkecil sama dengan urutan dari kiri ke kanan pada garis bilangan.', 'Bilangan negatif ada di depan. Di antara bilangan negatif, yang paling jauh dari nol paling kecil.', 'Lihat garis bilangan dengan keempat titik.', 'Mulai dari bilangan negatif yang angkanya paling besar, lalu lanjutkan ke kanan.', contohLain('Contoh: 4, −6, 0, −1 diurutkan menjadi −6, −1, 0, 4.')],
      hintVisual: { type: 'garisZ', ...rentang(...arr), titik: arr.map((v) => ({ v })) },
    };
  }
  const v = nonNol(-14, 9), g = rentang(v), lo = Math.floor(g.lo / 5) * 5, hi = Math.max(lo + 15, Math.ceil(g.hi / 5) * 5);
  return {
    node: 'b41', kind: 'panahZ', prompt: 'Bilangan berapa yang ditunjuk panah?', visual: { type: 'garisZ', lo, hi, panah: v }, answer: v,
    choices: susunZ(v, [{ v: -v, why: 'Lihat tandanya: di kiri nol bilangannya negatif, di kanan nol positif.' }, { v: v + 1, why: 'Hitung ulang garis-garis kecilnya satu per satu.' }, { v: v - 1, why: 'Hitung ulang garis-garis kecilnya satu per satu.' }, { v: v < 0 ? v + 10 : v - 10, why: 'Setiap garis kecil bernilai 1, bukan 5.' }]),
    hints: ['Setiap garis kecil bernilai 1.', 'Cari bilangan berlabel yang paling dekat dengan panah.', 'Lihat garis bilangan dengan semua angkanya.', 'Dari bilangan berlabel terdekat, hitung berapa langkah ke panah, dan ke arah mana.', contohLain('Contoh: panah 2 langkah di kiri −5 menunjuk −7.')],
    hintVisual: { type: 'garisZ', lo, hi, panah: v, semua: true },
  };
}

// B42: tambah dan kurang bilangan bulat
const TEMPAT_SUHU = ['Puncak Jaya', 'kota Moskwa', 'kota Tokyo', 'kutub selatan', 'kota Seoul', 'lemari pendingin'];
function genB42(): Soal {
  const r = Math.random();
  if (r < 0.35) {
    let a = 0, b = 0;
    do { a = nonNol(-15, 15); b = nonNol(-15, 15); } while (a > 0 && b > 0);
    const ans = a + b;
    return {
      node: 'b42', kind: 'tambahZ', prompt: Z(a) + ' + ' + par(b) + ' = ?', visual: null, answer: ans,
      choices: susunZ(ans, [{ v: a - b, why: 'Menambah bilangan ' + (b < 0 ? 'negatif berarti melangkah ke kiri' : 'positif berarti melangkah ke kanan') + '.' }, { v: -ans, why: 'Tandanya terbalik. Lihat ke mana langkahmu berakhir.' }, { v: Math.abs(a) + Math.abs(b), why: 'Tanda negatifnya tidak boleh diabaikan.' }, { v: -(Math.abs(a) + Math.abs(b)), why: 'Kedua bilangan tidak sama-sama negatif.' }]),
      hints: ['Menambah bilangan positif berarti melangkah ke kanan. Menambah bilangan negatif berarti melangkah ke kiri.', 'Mulai dari ' + Z(a) + '. Ke arah mana langkahnya, dan berapa langkah?', 'Lihat garis bilangan: mulai di titik pertama, lalu melompat.', 'Dari ' + Z(a) + ', melangkah ' + Math.abs(b) + ' ke ' + (b > 0 ? 'kanan' : 'kiri') + '.', contohLain('Contoh: −4 + 6. Dari −4 melangkah 6 ke kanan, sampai di 2.')],
      hintVisual: { type: 'garisZ', ...rentang(a, ans), titik: [{ v: a, n: 'mulai' }], lompat: [{ dari: a, ke: ans, label: (b > 0 ? '+' : '') + Z(b) }] },
    };
  }
  if (r < 0.7) {
    const a = nonNol(-12, 12), b = nonNol(-12, 12), ans = a - b;
    if (b > 0 && a > b) return genB42();
    return {
      node: 'b42', kind: 'kurangZ', prompt: Z(a) + ' − ' + par(b) + ' = ?', visual: null, answer: ans,
      choices: susunZ(ans, [{ v: a + b, why: b < 0 ? 'Mengurangi bilangan negatif sama dengan menambah lawannya, jadi langkahnya ke kanan.' : 'Itu penjumlahan. Mengurangi bilangan positif berarti melangkah ke kiri.' }, { v: b - a, why: 'Urutannya tertukar. Mulai dari bilangan pertama.' }, { v: -ans, why: 'Tandanya terbalik.' }, { v: -Math.abs(a) - Math.abs(b), why: 'Perhatikan tanda bilangan yang dikurangkan.' }]),
      hints: ['Mengurangi sama dengan menambah lawannya: a − b = a + (lawan b).', 'Lawan dari ' + Z(b) + ' adalah ' + Z(-b) + '. Ubah soalnya menjadi penjumlahan.', 'Lihat garis bilangan: mulai di titik pertama, lalu melompat.', 'Soalnya sama dengan ' + Z(a) + ' + ' + par(-b) + '. Dari ' + Z(a) + ', melangkah ' + Math.abs(b) + ' ke ' + (b < 0 ? 'kanan' : 'kiri') + '.', contohLain('Contoh: 3 − (−5) = 3 + 5 = 8.')],
      hintVisual: { type: 'garisZ', ...rentang(a, ans), titik: [{ v: a, n: 'mulai' }], lompat: [{ dari: a, ke: ans, label: (b < 0 ? '+' : '−') + Math.abs(b) }] },
    };
  }
  if (r < 0.85) {
    const t = ri(-12, 4), naik = Math.random() < 0.5, k = ri(3, 12), ans = naik ? t + k : t - k, tempat = pick(TEMPAT_SUHU);
    return {
      node: 'b42', kind: 'suhuZ', prompt: 'Suhu di ' + tempat + ' pada pagi hari ' + Z(t) + ' °C. Beberapa jam kemudian suhunya ' + (naik ? 'naik' : 'turun') + ' ' + k + ' °C. Berapa °C suhunya sekarang?', visual: null, answer: ans,
      choices: susunZ(ans, [{ v: naik ? t - k : t + k, why: (naik ? 'Naik' : 'Turun') + ' berarti ' + (naik ? 'ditambah' : 'dikurangi') + '.' }, { v: -ans, why: 'Tandanya terbalik. Periksa apakah suhunya di atas atau di bawah nol.' }, { v: naik ? Math.abs(t) + k : -(Math.abs(t) + k), why: 'Tanda suhu pagi tidak boleh diabaikan.' }, { v: k, why: 'Itu besar perubahannya, bukan suhunya sekarang.' }]),
      hints: ['Suhu di bawah nol ditulis negatif.', (naik ? 'Naik' : 'Turun') + ' ' + k + ' derajat berarti ' + (naik ? 'ditambah' : 'dikurangi') + ' ' + k + '.', 'Lihat garis bilangan suhu.', 'Hitung ' + Z(t) + (naik ? ' + ' : ' − ') + k + '.', contohLain('Contoh: suhu −5 °C naik 8 °C menjadi 3 °C.')],
      hintVisual: { type: 'garisZ', ...rentang(t, ans), titik: [{ v: t, n: 'pagi' }], lompat: [{ dari: t, ke: ans, label: (naik ? '+' : '−') + k }] },
    };
  }
  const a = ri(15, 35), b = ri(-15, -2), ans = a - b;
  return {
    node: 'b42', kind: 'selisihSuhu', prompt: 'Suhu di Jakarta ' + a + ' °C dan di ' + pick(['kota Moskwa', 'kota Oslo', 'kota Toronto']) + ' ' + Z(b) + ' °C. Berapa derajat selisih suhu kedua kota?', visual: null, answer: ans,
    choices: susunZ(ans, [{ v: a + b, why: 'Selisih = suhu tinggi − suhu rendah = ' + a + ' − ' + par(b) + '. Mengurangi negatif berarti menambah.' }, { v: Math.abs(b), why: 'Itu suhu kota yang dingin saja.' }, { v: a, why: 'Itu suhu Jakarta saja.' }]),
    hints: ['Selisih adalah jarak antara kedua suhu pada garis bilangan.', 'Hitung dari ' + Z(b) + ' sampai 0, lalu dari 0 sampai ' + a + '.', 'Lihat garis bilangan dengan kedua suhu.', 'Selisihnya ' + a + ' − ' + par(b) + ', atau ' + Math.abs(b) + ' derajat ditambah ' + a + ' derajat.', contohLain('Contoh: 30 °C dan −4 °C berselisih 34 derajat.')],
    hintVisual: { type: 'garisZ', ...rentang(b, a > 20 ? 20 : a), titik: [{ v: b }, { v: 0 }] },
  };
}

// B43: kali dan bagi bilangan bulat
function genB43(): Soal {
  const r = Math.random();
  if (r < 0.35) {
    let a = 0, b = 0;
    do { a = nonNol(-12, 12); b = nonNol(-12, 12); } while ((a > 0 && b > 0) || Math.abs(a) < 2 || Math.abs(b) < 2);
    const ans = a * b;
    return {
      node: 'b43', kind: 'kaliZ', prompt: par(a) + ' × ' + par(b) + ' = ?', visual: null, answer: ans,
      choices: susunZ(ans, [{ v: -ans, why: 'Tandanya salah. Negatif × negatif = positif, negatif × positif = negatif.' }, { v: a + b, why: 'Itu penjumlahan, bukan perkalian.' }, { v: ans + (ans > 0 ? a : -a), why: 'Periksa lagi hasil kalinya.' }]),
      hints: ['Kalikan angkanya dulu tanpa tanda, lalu tentukan tandanya.', 'Tanda sama (+ dan +, atau − dan −) hasilnya positif. Tanda berbeda hasilnya negatif.', 'Lihat aturan tanda pada kartu.', 'Angkanya ' + Math.abs(a) + ' × ' + Math.abs(b) + '. Tandanya ' + (a < 0 && b < 0 ? 'sama' : 'berbeda') + '.', contohLain('Contoh: (−6) × (−4) = 24 dan (−6) × 4 = −24.')],
      hintVisual: { type: 'kartu', judul: 'Aturan tanda', kartu: [{ atas: '(+) × (+)', bawah: 'hasilnya positif' }, { atas: '(−) × (−)', bawah: 'hasilnya positif' }, { atas: '(+) × (−)', bawah: 'hasilnya negatif' }, { atas: '(−) × (+)', bawah: 'hasilnya negatif' }] },
    };
  }
  if (r < 0.7) {
    let q = 0, b = 0;
    do { q = nonNol(-12, 12); b = nonNol(-9, 9); } while ((q > 0 && b > 0) || Math.abs(b) < 2 || Math.abs(q) < 2);
    const a = q * b;
    return {
      node: 'b43', kind: 'bagiZ', prompt: Z(a) + ' : ' + par(b) + ' = ?', visual: null, answer: q,
      choices: susunZ(q, [{ v: -q, why: 'Tandanya salah. Pembagian memakai aturan tanda yang sama dengan perkalian.' }, { v: a - b, why: 'Itu pengurangan, bukan pembagian.' }, { v: q + (q > 0 ? 1 : -1), why: 'Periksa: bilangan itu dikali ' + par(b) + ' harus menjadi ' + Z(a) + '.' }]),
      hints: ['Bagi angkanya dulu tanpa tanda, lalu tentukan tandanya.', 'Tanda sama hasilnya positif, tanda berbeda hasilnya negatif.', 'Cari bilangan yang jika dikali ' + par(b) + ' menjadi ' + Z(a) + '.', 'Angkanya ' + Math.abs(a) + ' : ' + Math.abs(b) + '. Tandanya ' + ((a < 0) === (b < 0) ? 'sama' : 'berbeda') + '.', contohLain('Contoh: (−36) : 4 = −9 karena (−9) × 4 = −36.')],
      hintVisual: { type: 'kartu', judul: 'Aturan tanda', kartu: [{ atas: '(+) : (+)', bawah: 'hasilnya positif' }, { atas: '(−) : (−)', bawah: 'hasilnya positif' }, { atas: '(+) : (−)', bawah: 'hasilnya negatif' }, { atas: '(−) : (+)', bawah: 'hasilnya negatif' }] },
    };
  }
  if (r < 0.85) {
    const n = ri(3, 4), fs = Array.from({ length: n }, () => nonNol(-6, 6) || 2), neg = fs.filter((x) => x < 0).length;
    if (!neg) return genB43();
    const ans = neg % 2 ? 'negatif' : 'positif';
    return {
      node: 'b43', kind: 'tandaHasil', prompt: 'Tanpa menghitung, apakah hasil ' + fs.map(par).join(' × ') + ' positif atau negatif?', visual: null, answer: ans,
      choices: [{ v: 'positif', label: 'Positif', why: ans === 'positif' ? null : 'Hitung banyak faktor negatif. Banyaknya ganjil.' }, { v: 'negatif', label: 'Negatif', why: ans === 'negatif' ? null : 'Hitung banyak faktor negatif. Banyaknya genap.' }, { v: 'nol', label: 'Nol', why: 'Tidak ada faktor nol, jadi hasilnya bukan nol.' }],
      hints: ['Tandanya hanya bergantung pada banyak faktor negatif.', 'Setiap dua faktor negatif menghasilkan positif.', 'Kelompokkan faktor negatif berpasangan.', 'Ada ' + neg + ' faktor negatif. Banyaknya genap atau ganjil?', contohLain('Contoh: (−2) × 3 × (−1) punya dua faktor negatif, jadi hasilnya positif.')],
      hintVisual: { type: 'kartu', judul: 'Faktor negatif', kartu: fs.map((x) => ({ atas: par(x), bawah: x < 0 ? 'negatif' : 'positif' })) },
    };
  }
  const k = ri(2, 5), j = ri(3, 8), ans = -k * j;
  return {
    node: 'b43', kind: 'ceritaKaliZ', prompt: 'Suhu ruang pendingin turun ' + k + ' °C setiap jam. Berapa °C perubahan suhunya setelah ' + j + ' jam? (Turun ditulis negatif.)', visual: null, answer: ans,
    choices: susunZ(ans, [{ v: -ans, why: 'Suhunya turun, jadi perubahannya negatif.' }, { v: -(k + j), why: 'Itu penjumlahan. Setiap jam turun ' + k + ', jadi kalikan.' }, { v: ans + k, why: 'Hitung lagi untuk ' + j + ' jam.' }]),
    hints: ['Perubahan setiap jam ditulis ' + Z(-k) + ' °C.', 'Perubahan selama beberapa jam = perubahan per jam × banyak jam.', 'Lihat garis bilangan: lompat ke kiri ' + k + ' langkah berulang kali.', 'Hitung ' + par(-k) + ' × ' + j + '.', contohLain('Contoh: turun 3 °C per jam selama 4 jam, perubahannya (−3) × 4 = −12 °C.')],
    hintVisual: { type: 'garisZ', ...rentang(0, ans), titik: [{ v: 0 }], lompat: [{ dari: 0, ke: -k, label: '−' + k }] },
  };
}

// B44: bilangan rasional (pecahan, desimal, persen, termasuk negatif)
const PEC_DES: [number, number][] = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 8], [3, 8], [5, 8], [7, 8], [1, 20], [3, 20], [7, 20], [9, 20], [1, 25], [6, 25], [12, 25], [3, 10], [7, 10], [9, 10], [11, 20], [17, 20]];
/** Desimal dari n/d (penyebut 2, 4, 5, 8, 10, 20, 25), dalam per seribu. */
const perSeribu = (n: number, d: number) => (n * 1000) / d;
function genB44(): Soal {
  const r = Math.random();
  if (r < 0.35) {
    const [n, d] = pick(PEC_DES), neg = Math.random() < 0.35, s = neg ? -1 : 1, ke = Math.random() < 0.5 ? 'desimal' : 'persen';
    const m = s * perSeribu(n, d), lbl = pecZ(s * n, d);
    const ans = ke === 'desimal' ? dzT(m, 3) : dzT(m, 1) + '%';
    const salah = ke === 'desimal'
      ? [{ v: (neg ? '−' : '') + '0,' + n + d, why: 'Pecahan bukan angka pembilang dan penyebut yang ditulis berdampingan. Bagi pembilang dengan penyebut.' }, { v: dzT(-m, 3), why: 'Tandanya harus tetap sama.' }, { v: dzT(s * Math.round((d * 1000) / n), 3), why: 'Itu penyebut dibagi pembilang. Pembilang yang dibagi penyebut.' }, { v: dzT(m * 10, 3), why: 'Letak komanya bergeser.' }]
      : [{ v: dzT(m, 3) + '%', why: 'Persen berarti per seratus. Kalikan desimalnya dengan 100.' }, { v: dzT(-m, 1) + '%', why: 'Tandanya harus tetap sama.' }, { v: (neg ? '−' : '') + n + d + '%', why: 'Pecahan bukan angka pembilang dan penyebut yang ditulis berdampingan.' }, { v: dzT(m * 10, 1) + '%', why: 'Hitung ulang: pecahan × 100%.' }];
    return {
      node: 'b44', kind: ke === 'desimal' ? 'pecKeDes' : 'pecKePersen', prompt: 'Tulis ' + lbl + ' sebagai ' + ke + '.', visual: null, answer: ans,
      choices: susunQ(ans, salah),
      hints: ['Pecahan berarti pembilang dibagi penyebut.', ke === 'desimal' ? 'Ubah dulu menjadi pecahan berpenyebut 10, 100, atau 1.000.' : 'Ubah dulu menjadi pecahan berpenyebut 100. Persen berarti per seratus.', 'Lihat garis bilangan dari −1 sampai 1.', d === 8 ? 'Kalikan pembilang dan penyebut dengan 125, supaya penyebutnya 1.000.' : 'Kalikan pembilang dan penyebut dengan ' + (100 / d >= 1 && 100 % d === 0 ? 100 / d : 1000 / d) + ', supaya penyebutnya ' + (100 % d === 0 ? 100 : 1000) + '.', contohLain('Contoh: −3/4 = −75/100 = −0,75 = −75%.')],
      hintVisual: { type: 'garisZ', lo: -1, hi: 1, titik: [{ v: 0 }] },
    };
  }
  if (r < 0.65) {
    // bandingkan pecahan negatif dengan desimal negatif
    const [n, d] = pick(PEC_DES.concat([[1, 3], [2, 3], [1, 6], [5, 6]])), s = Math.random() < 0.6 ? -1 : 1, x = (s * n) / d;
    let y = 0;
    do { y = (s * ri(1, 9)) / 10; } while (Math.random() < 0.8 && Math.abs(x - y) < 1e-9);
    const ans = Math.abs(x - y) < 1e-9 ? '=' : x > y ? '>' : '<', ky = dzT(Math.round(y * 10), 1);
    return {
      node: 'b44', kind: 'bandingRasional', prompt: 'Pilih tanda yang tepat: ' + pecZ(s * n, d) + ' __ ' + ky, visual: null, answer: ans,
      choices: [{ v: '<', label: '<', why: ans === '<' ? null : 'Ubah pecahannya menjadi desimal dulu, lalu bandingkan letaknya pada garis bilangan.' }, { v: '>', label: '>', why: ans === '>' ? null : s < 0 ? 'Untuk bilangan negatif, yang angkanya lebih besar justru lebih kecil.' : 'Ubah pecahannya menjadi desimal dulu.' }, { v: '=', label: '=', why: ans === '=' ? null : 'Nilainya berbeda. Ubah pecahannya menjadi desimal.' }],
      hints: ['Samakan bentuknya: ubah pecahan menjadi desimal.', 'Bagi pembilang dengan penyebut. Jangan lupa tandanya.', 'Lihat garis bilangan dari −1 sampai 1.', pecZ(s * n, d) + ' kira-kira ' + dzT(Math.round(x * 100), 2).replace(/^-/, '−') + '. Bandingkan dengan ' + ky + '.', contohLain('Contoh: −2/5 = −0,4 dan −0,4 > −0,7, jadi −2/5 > −0,7.')],
      hintVisual: { type: 'garisZ', lo: -1, hi: 1, titik: [{ v: 0 }] },
    };
  }
  const a = nonNol(-60, 60), b = nonNol(-60, 60), tambah = Math.random() < 0.5, ans = tambah ? a + b : a - b;
  if ((a > 0 && (tambah ? b > 0 : b < 0)) || ans === 0) return genB44();
  const L = (x: number) => dzT(x, 1), op = tambah ? ' + ' : ' − ', bL = b < 0 ? '(' + L(b) + ')' : L(b);
  return {
    node: 'b44', kind: tambah ? 'tambahDesZ' : 'kurangDesZ', prompt: L(a) + op + bL + ' = ?', visual: null, answer: L(ans),
    choices: susunQ(L(ans), [{ v: L(tambah ? a - b : a + b), why: tambah ? 'Menambah bilangan negatif berarti melangkah ke kiri.' : 'Mengurangi bilangan negatif sama dengan menambah lawannya.' }, { v: L(-ans), why: 'Tandanya terbalik.' }, { v: L(Math.abs(a) + Math.abs(b)), why: 'Tanda negatifnya tidak boleh diabaikan.' }, { v: L(ans + 10), why: 'Periksa satuannya dan persepuluhannya.' }]),
    hints: ['Aturan tanda untuk desimal sama dengan bilangan bulat.', tambah ? 'Menambah bilangan negatif berarti mengurangi.' : 'Mengurangi sama dengan menambah lawannya.', 'Bayangkan dalam persepuluhan: ' + L(a) + ' = ' + Z(a) + ' persepuluhan.', 'Hitung dengan persepuluhan: ' + Z(a) + (tambah ? ' + ' : ' − ') + par(b) + ', lalu bagi 10.', contohLain('Contoh: −2,5 + 4,1 = 1,6, karena −25 + 41 = 16 persepuluhan.')],
    hintVisual: { type: 'garisZ', ...rentang(Math.round(a / 10), Math.round(ans / 10)), titik: [{ v: 0 }] },
  };
}

// B45: pangkat dan akar
const sup = (n: number) => PANGKAT[n] ?? '^' + n;
function genB45(): Soal {
  const r = Math.random();
  if (r < 0.4) {
    let a = 0, e = 0;
    do { a = ri(2, 10); e = pick([2, 2, 3, 3, 4]); } while (a ** e > 10000);
    const neg = a <= 6 && e <= 3 && Math.random() < 0.4, basis = neg ? -a : a, ans = basis ** e;
    const tulis = (neg ? '(' + Z(basis) + ')' : String(a)) + sup(e);
    return {
      node: 'b45', kind: neg ? 'pangkatNeg' : 'pangkat', prompt: tulis + ' = ?', visual: null, answer: ans,
      choices: susunZ(ans, [{ v: basis * e, why: 'Pangkat bukan dikali pangkatnya. ' + tulis + ' berarti ' + Z(basis) + ' dikali dirinya sendiri ' + e + ' kali.' }, { v: -ans, why: 'Periksa tandanya: ' + (e % 2 ? 'pangkat ganjil dari bilangan negatif tetap negatif.' : 'pangkat genap selalu positif.') }, { v: basis ** (e - 1), why: 'Faktornya kurang satu. Hitung ada ' + e + ' faktor.' }, { v: basis ** (e + 1), why: 'Faktornya lebih satu.' }]),
      hints: ['Pangkat menunjukkan berapa kali bilangan dikalikan dengan dirinya sendiri.', tulis + ' = ' + Array(e).fill(par(basis)).join(' × ') + '.', 'Kalikan berpasangan, dari kiri.', 'Hitung ' + par(basis) + ' × ' + par(basis) + ' dulu' + (e > 2 ? ', lalu kalikan lagi dengan ' + par(basis) : '') + '.', contohLain('Contoh: (−2)³ = (−2) × (−2) × (−2) = −8.')],
      hintVisual: { type: 'mesin', langkah: Array(e - 1).fill('× ' + par(basis)), masuk: Z(basis), keluar: '?' },
    };
  }
  if (r < 0.7) {
    const kubik = Math.random() < 0.35, k = kubik ? ri(2, 10) : ri(2, 20), n = kubik ? k ** 3 : k * k;
    const tanda = kubik ? '∛' : '√';
    return {
      node: 'b45', kind: kubik ? 'akarPangkat3' : 'akarKuadrat', prompt: tanda + fmtN(n) + ' = ?', visual: null, answer: k,
      choices: susunZ(k, [{ v: kubik ? Math.round(n / 3) : n / 2, why: 'Akar bukan ' + (kubik ? 'sepertiga' : 'setengah') + ' bilangannya.' }, { v: k + 1, why: 'Periksa: ' + (k + 1) + (kubik ? '³' : '²') + ' = ' + fmtN((k + 1) ** (kubik ? 3 : 2)) + '.' }, { v: k - 1, why: 'Periksa: ' + (k - 1) + (kubik ? '³' : '²') + ' = ' + fmtN((k - 1) ** (kubik ? 3 : 2)) + '.' }, { v: kubik ? k * k : n, why: 'Itu bukan akarnya.' }]),
      hints: [kubik ? 'Akar pangkat tiga dari n adalah bilangan yang dipangkatkan tiga hasilnya n.' : 'Akar kuadrat dari n adalah bilangan positif yang dikuadratkan hasilnya n.', 'Coba tebak bilangannya, lalu periksa dengan ' + (kubik ? 'memangkatkan tiga' : 'mengkuadratkan') + '.', 'Lihat angka satuannya: ' + (kubik ? 'satuan bilangan kubik menunjukkan satuan akarnya.' : 'angka satuan ' + fmtN(n) + ' hanya cocok dengan beberapa angka satuan akar.'), 'Akarnya di antara ' + (Math.floor(k / 5) * 5 || 1) + ' dan ' + (Math.floor(k / 5) * 5 + 5) + '.', contohLain(kubik ? 'Contoh: ∛125 = 5 karena 5 × 5 × 5 = 125.' : 'Contoh: √196 = 14 karena 14 × 14 = 196.')],
      hintVisual: { type: 'mesin', langkah: kubik ? ['× ?', '× ?'] : ['× ?'], masuk: '?', keluar: fmtN(n) },
    };
  }
  let n = 0;
  do { n = ri(3, 150); } while (Number.isInteger(Math.sqrt(n)));
  const a = Math.floor(Math.sqrt(n)), L = (x: number) => x + ' dan ' + (x + 1), ans = L(a);
  return {
    node: 'b45', kind: 'akarAntara', prompt: '√' + n + ' terletak di antara dua bilangan bulat berurutan yang mana?', visual: null, answer: ans,
    choices: susunP({ v: ans, why: null }, [{ v: L(a + 1), why: (a + 1) + '² = ' + (a + 1) ** 2 + ', sudah lebih dari ' + n + '.' }, { v: a > 1 ? L(a - 1) : null, why: a + '² = ' + a * a + ', masih kurang dari ' + n + '.' }, { v: Math.floor(n / 2) !== a ? L(Math.floor(n / 2)) : null, why: 'Akar bukan setengah bilangannya.' }, { v: L(a + 2), why: 'Terlalu besar. Kuadratkan bilangan-bilangannya.' }]),
    hints: ['Cari dua bilangan kuadrat yang mengapit ' + n + '.', 'Tuliskan bilangan kuadrat: 1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144, ...', 'Letakkan ' + n + ' di antara dua bilangan kuadrat berurutan.', 'Bilangan kuadrat terbesar yang masih kurang dari ' + n + ' adalah kuadrat dari bilangan berapa?', contohLain('Contoh: 40 ada di antara 36 dan 49, jadi √40 di antara 6 dan 7.')],
    hintVisual: { type: 'garisZ', lo: 0, hi: Math.min(150, (a + 2) ** 2), titik: [{ v: a * a, n: a + '²' }, { v: (a + 1) ** 2, n: (a + 1) + '²' }] },
  };
}

// B46: rasio
const rasioL = (a: number, b: number) => fmtN(a) + ' : ' + fmtN(b);
function genB46(): Soal {
  const r = Math.random();
  if (r < 0.35) {
    let p = 0, q = 0;
    do { p = ri(1, 9); q = ri(1, 9); } while (p === q || fpb(p, q) !== 1);
    const k = ri(2, 9), a = p * k, b = q * k, ans = rasioL(p, q), sama = (x: number, y: number) => x * q === y * p;
    const cands = [[q, p, 'Urutannya tertukar. Urutan rasio mengikuti urutan dalam soal.'], [a - b > 0 ? a - b : b - a, 1, 'Rasio membandingkan dengan pembagian, bukan dengan selisih.'], [p + 1, q + 1, 'Kedua bagian harus dibagi dengan bilangan yang sama.'], [a / fpb(a, b) * 2, b / fpb(a, b) * 3, 'Kedua bagian harus dibagi dengan bilangan yang sama.']] as [number, number, string][];
    const g = { grup: [{ warna: 'merah', n: a }, { warna: 'biru', n: b }] };
    return {
      node: 'b46', kind: 'sederhanaRasio', prompt: 'Di kotak ada ' + a + ' kelereng merah dan ' + b + ' kelereng biru. Sederhanakan rasio merah : biru.', visual: a + b <= 40 ? { type: 'rasio', ...g } : null, answer: ans,
      choices: susunP({ v: ans, why: null }, cands.filter(([x, y]) => !sama(x, y)).map(([x, y, w]) => ({ v: rasioL(x, y), why: w }))),
      hints: ['Rasio disederhanakan seperti pecahan: bagi kedua bagian dengan bilangan yang sama.', 'Cari FPB dari ' + a + ' dan ' + b + '.', a + b <= 40 ? 'Lihat kelerengnya dalam kelompok-kelompok yang sama.' : 'Tulis rasionya sebagai pecahan ' + a + '/' + b + '.', 'FPB-nya ' + k + '. Bagi ' + a + ' dan ' + b + ' dengan ' + k + '.', contohLain('Contoh: 12 : 18. FPB-nya 6, jadi rasionya 2 : 3.')],
      hintVisual: a + b <= 40 ? { type: 'rasio', ...g, kelompok: k, campur: true } : { type: 'mesin', langkah: [': ' + k], masuk: rasioL(a, b), keluar: '?' },
    };
  }
  if (r < 0.65) {
    const SAT: [string, string, number][] = [['cm', 'm', 100], ['g', 'kg', 1000], ['menit', 'jam', 60], ['mL', 'L', 1000]];
    const [kecil, besarS, f] = pick(SAT);
    let p = 0, q = 0;
    do { p = ri(1, 9); q = ri(1, 9); } while (fpb(p, q) !== 1 || p === q);
    // a (satuan kecil) : b (satuan besar), b bilangan bulat
    const b = ri(1, 4), a = (b * f * p) / q;
    if (!Number.isInteger(a) || a >= 10000) return genB46();
    const ans = rasioL(p, q), g = fpb(a, b);
    const salah = [[a / g, b / g, 'Satuannya harus disamakan dulu. Ubah ' + b + ' ' + besarS + ' menjadi ' + kecil + '.'], [q, p, 'Urutannya tertukar.'], [p * 10, q, 'Periksa: 1 ' + besarS + ' = ' + f + ' ' + kecil + '.']] as [number, number, string][];
    return {
      node: 'b46', kind: 'rasioSatuan', prompt: 'Sederhanakan rasio ' + fmtN(a) + ' ' + kecil + ' : ' + b + ' ' + besarS + '.', visual: null, answer: ans,
      choices: susunP({ v: ans, why: null }, salah.filter(([x, y]) => x * q !== y * p).map(([x, y, w]) => ({ v: rasioL(x, y), why: w }))),
      hints: ['Rasio dua besaran hanya bisa disederhanakan kalau satuannya sama.', '1 ' + besarS + ' = ' + f + ' ' + kecil + '.', 'Tulis keduanya dalam ' + kecil + ', lalu sederhanakan seperti pecahan.', b + ' ' + besarS + ' = ' + fmtN(b * f) + ' ' + kecil + '. Sederhanakan ' + fmtN(a) + ' : ' + fmtN(b * f) + '.', contohLain('Contoh: 50 cm : 2 m = 50 cm : 200 cm = 1 : 4.')],
      hintVisual: { type: 'mesin', langkah: ['× ' + fmtN(f)], masuk: b + ' ' + besarS, keluar: '? ' + kecil },
    };
  }
  let p = 0, q = 0;
  do { p = ri(1, 7); q = ri(1, 7); } while (fpb(p, q) !== 1 || p === q);
  const k = pick([2000, 3000, 4000, 5000, 6000, 10000, 15000]), T = (p + q) * k, nama = shuffle(['Ani', 'Budi', 'Citra', 'Dodi', 'Eka', 'Fajar']).slice(0, 2), siapa = ri(0, 1), ans = (siapa ? q : p) * k;
  return {
    node: 'b46', kind: 'bagiRasio', prompt: 'Uang Rp' + fmtN(T) + ' dibagi untuk ' + nama[0] + ' dan ' + nama[1] + ' dengan rasio ' + p + ' : ' + q + '. Berapa rupiah bagian ' + nama[siapa] + '?', visual: null, answer: ans,
    choices: susunZ(ans, [{ v: (siapa ? p : q) * k, why: 'Itu bagian ' + nama[1 - siapa] + '.' }, { v: T / 2, why: 'Rasionya tidak 1 : 1, jadi tidak dibagi sama rata.' }, { v: Number.isInteger(T / (siapa ? q : p)) ? T / (siapa ? q : p) : null, why: 'Bagi dulu dengan jumlah bagian, yaitu ' + (p + q) + '.' }, { v: k, why: 'Itu nilai satu bagian saja.' }]),
    hints: ['Rasio ' + p + ' : ' + q + ' berarti uangnya dibagi menjadi ' + p + ' + ' + q + ' bagian yang sama besar.', 'Cari nilai satu bagian: total dibagi banyak bagian.', 'Lihat model batang dengan ' + (p + q) + ' kotak sama besar.', 'Satu bagian = ' + fmtN(T) + ' : ' + (p + q) + '. ' + nama[siapa] + ' mendapat ' + (siapa ? q : p) + ' bagian.', contohLain('Contoh: Rp45.000 dengan rasio 2 : 3. Satu bagian Rp9.000, jadi bagian kedua 3 × 9.000 = Rp27.000.')],
    hintVisual: { type: 'modelBatang', total: 'Rp' + fmtN(T), kotak: Array.from({ length: p + q }, (_, i) => ({ label: '?', kelompok: i < p ? 0 : 1 })), nama: [nama[0] + ' (' + p + ' bagian)', nama[1] + ' (' + q + ' bagian)'] },
  };
}

// B47: skala
const SKALA = [1000, 2000, 5000, 10000, 20000, 25000, 50000, 100000, 200000, 250000, 500000];
const TEMPAT_PETA = [['Rumah', 'Sekolah'], ['Pasar', 'Masjid'], ['Desa Sukamaju', 'Pantai'], ['Stasiun', 'Museum'], ['Kota A', 'Kota B'], ['Puskesmas', 'Perpustakaan']];
export const skalaL = (S: number) => '1 : ' + fmtN(S);
function genB47(): Soal {
  const r = Math.random(), [a, b] = pick(TEMPAT_PETA);
  if (r < 0.4) {
    const S = pick(SKALA), c = ri(2, 12), cm = c * S;
    const km = cm % 100000 === 0 && S >= 50000, m = cm / 100;
    if (!km && (!Number.isInteger(m) || m > 100000)) return genB47();
    const ans = km ? cm / 100000 : m, sat = km ? 'km' : 'm';
    return {
      node: 'b47', kind: 'petaKeAsli', prompt: 'Skala peta ' + skalaL(S) + '. Jarak ' + a + ' ke ' + b + ' di peta ' + c + ' cm. Berapa ' + sat + ' jarak sebenarnya?', visual: { type: 'skalaPeta', a, b, cm: c, skala: skalaL(S), ukur: true }, answer: ans,
      choices: susunZ(ans, [{ v: cm <= 10000000 ? cm : null, why: 'Itu masih dalam cm. Ubah ke ' + sat + '.' }, { v: km ? ans * 10 : m / 10, why: 'Periksa: 1 ' + sat + ' = ' + (km ? '100.000' : '100') + ' cm.' }, { v: km ? ans * 100 : m * 10, why: 'Periksa: 1 ' + sat + ' = ' + (km ? '100.000' : '100') + ' cm.' }, { v: Number.isInteger(S / c) ? S / c : null, why: 'Jarak di peta dikalikan dengan skala, bukan skala dibagi jarak.' }]),
      hints: ['Skala ' + skalaL(S) + ' berarti 1 cm di peta = ' + fmtN(S) + ' cm sebenarnya.', 'Jarak sebenarnya = jarak di peta × ' + fmtN(S) + '.', 'Lihat peta dengan penggarisnya.', 'Hitung ' + c + ' × ' + fmtN(S) + ' cm, lalu ubah ke ' + sat + ' dengan membagi ' + (km ? '100.000' : '100') + '.', contohLain('Contoh: skala 1 : 50.000 dan jarak di peta 4 cm. Jarak sebenarnya 200.000 cm = 2 km.')],
      hintVisual: { type: 'skalaPeta', a, b, cm: c, skala: '1 cm : ' + fmtN(S) + ' cm', ukur: true },
    };
  }
  if (r < 0.75) {
    const S = pick(SKALA.filter((s) => s >= 5000)), c = ri(2, 15), cm = c * S, km = cm % 100000 === 0 && S >= 50000, nyata = km ? cm / 100000 : cm / 100;
    if (!Number.isInteger(nyata)) return genB47();
    const sat = km ? 'km' : 'm';
    return {
      node: 'b47', kind: 'asliKePeta', prompt: 'Jarak sebenarnya ' + a + ' ke ' + b + ' adalah ' + fmtN(nyata) + ' ' + sat + '. Skala peta ' + skalaL(S) + '. Berapa cm jaraknya di peta?', visual: { type: 'skalaPeta', a, b, cm: c, skala: skalaL(S) }, answer: c,
      choices: susunZ(c, [{ v: c * 10, why: 'Ubah dulu ' + sat + ' ke cm dengan benar: 1 ' + sat + ' = ' + (km ? '100.000' : '100') + ' cm.' }, { v: c * 100 <= 100000 ? c * 100 : null, why: 'Ubah dulu ' + sat + ' ke cm dengan benar.' }, { v: nyata !== c ? nyata : null, why: 'Itu jarak sebenarnya. Bagi dengan ' + fmtN(S) + ' setelah diubah ke cm.' }, { v: c + 1, why: 'Hitung ulang pembagiannya.' }]),
      hints: ['Jarak di peta = jarak sebenarnya : ' + fmtN(S) + ', dengan satuan cm.', 'Ubah jarak sebenarnya ke cm dulu.', 'Lihat peta dengan skalanya.', fmtN(nyata) + ' ' + sat + ' = ' + fmtN(cm) + ' cm. Bagi dengan ' + fmtN(S) + '.', contohLain('Contoh: 3 km dengan skala 1 : 100.000. 3 km = 300.000 cm, dibagi 100.000 jadi 3 cm.')],
      hintVisual: { type: 'skalaPeta', a, b, cm: c, skala: '1 cm : ' + fmtN(S) + ' cm', ukur: true },
    };
  }
  const S = pick(SKALA.filter((s) => s >= 2000)), c = ri(2, 8), cm = c * S, km = cm % 100000 === 0, nyata = km ? cm / 100000 : cm / 100;
  if (!Number.isInteger(nyata)) return genB47();
  const sat = km ? 'km' : 'm', ans = skalaL(S);
  return {
    node: 'b47', kind: 'cariSkala', prompt: 'Di peta, jarak ' + a + ' ke ' + b + ' ' + c + ' cm. Jarak sebenarnya ' + fmtN(nyata) + ' ' + sat + '. Berapa skala peta itu?', visual: { type: 'skalaPeta', a, b, cm: c, skala: null, ukur: true }, answer: ans,
    choices: susunP({ v: ans, why: null }, [{ v: Number.isInteger(nyata / c) ? skalaL(nyata / c) : null, why: 'Satuannya harus sama. Ubah ' + sat + ' ke cm dulu.' }, { v: skalaL(S * 10), why: 'Periksa: 1 ' + sat + ' = ' + (km ? '100.000' : '100') + ' cm.' }, { v: S % 10 === 0 ? skalaL(S / 10) : null, why: 'Periksa: 1 ' + sat + ' = ' + (km ? '100.000' : '100') + ' cm.' }, { v: skalaL(cm), why: 'Bagi dulu dengan jarak di peta, supaya ruas kiri menjadi 1.' }]),
    hints: ['Skala = jarak di peta : jarak sebenarnya, dengan satuan yang sama.', 'Ubah jarak sebenarnya ke cm.', 'Lihat peta dengan penggarisnya.', fmtN(nyata) + ' ' + sat + ' = ' + fmtN(cm) + ' cm. Tulis ' + c + ' : ' + fmtN(cm) + ', lalu bagi kedua ruas dengan ' + c + '.', contohLain('Contoh: 5 cm di peta untuk 1 km. 1 km = 100.000 cm, jadi 5 : 100.000 = 1 : 20.000.')],
    hintVisual: { type: 'skalaPeta', a, b, cm: c, skala: null, ukur: true },
  };
}

// B48: laju dan perbandingan senilai
function genB48(): Soal {
  const r = Math.random();
  if (r < 0.4) {
    const v = pick([4, 5, 12, 15, 20, 40, 45, 50, 60, 80]), t = ri(2, 5), d = v * t, tanya = pick(['v', 'd', 't']);
    const ken = v <= 5 ? 'Dina berjalan kaki' : v <= 20 ? 'Raka bersepeda' : 'Sebuah bus berjalan';
    if (tanya === 'v') return {
      node: 'b48', kind: 'kecepatan', prompt: ken + ' sejauh ' + d + ' km dalam ' + t + ' jam dengan laju tetap. Berapa km per jam lajunya?', visual: { type: 'tabelDua', judul: 'Perjalanan', baris: [{ label: 'Waktu (jam)', ns: [1, t] }, { label: 'Jarak (km)', ns: [null, d] }] }, answer: v,
      choices: susunZ(v, [{ v: d * t, why: 'Laju = jarak : waktu, bukan jarak × waktu.' }, { v: d - t, why: 'Laju = jarak : waktu.' }, { v: d + t, why: 'Laju = jarak : waktu.' }]),
      hints: ['Laju adalah jarak yang ditempuh dalam 1 jam.', 'Laju = jarak : waktu.', 'Lihat tabel: berapa km untuk 1 jam?', 'Hitung ' + d + ' : ' + t + '.', contohLain('Contoh: 150 km dalam 3 jam berarti 50 km per jam.')],
      hintVisual: { type: 'tabelDua', judul: 'Perjalanan', baris: [{ label: 'Waktu (jam)', ns: [1, t] }, { label: 'Jarak (km)', ns: [null, d] }] },
    };
    if (tanya === 'd') return {
      node: 'b48', kind: 'jarakLaju', prompt: ken + ' dengan laju ' + v + ' km per jam selama ' + t + ' jam. Berapa km jaraknya?', visual: null, answer: d,
      choices: susunZ(d, [{ v: v + t, why: 'Jarak = laju × waktu.' }, { v: Number.isInteger(v / t) ? v / t : null, why: 'Jarak = laju × waktu, bukan laju : waktu.' }, { v: v * (t + 1), why: 'Periksa lamanya.' }]),
      hints: ['Laju ' + v + ' km per jam berarti setiap jam menempuh ' + v + ' km.', 'Jarak = laju × waktu.', 'Isi tabel: 1 jam, 2 jam, 3 jam, ...', 'Hitung ' + v + ' × ' + t + '.', contohLain('Contoh: 40 km per jam selama 3 jam menempuh 120 km.')],
      hintVisual: { type: 'tabelDua', judul: 'Perjalanan', baris: [{ label: 'Waktu (jam)', ns: [1, 2, t] }, { label: 'Jarak (km)', ns: [v, 2 * v, null] }] },
    };
    return {
      node: 'b48', kind: 'waktuLaju', prompt: ken + ' sejauh ' + d + ' km dengan laju ' + v + ' km per jam. Berapa jam waktunya?', visual: null, answer: t,
      choices: susunZ(t, [{ v: d * v <= 100000 ? d * v : null, why: 'Waktu = jarak : laju.' }, { v: d - v > 0 ? d - v : null, why: 'Waktu = jarak : laju.' }, { v: t + 1, why: 'Periksa: laju × waktu harus sama dengan jarak.' }]),
      hints: ['Setiap jam menempuh ' + v + ' km.', 'Waktu = jarak : laju.', 'Isi tabel jarak untuk 1 jam, 2 jam, 3 jam, sampai ' + d + ' km.', 'Hitung ' + d + ' : ' + v + '.', contohLain('Contoh: 180 km dengan laju 60 km per jam butuh 3 jam.')],
      hintVisual: { type: 'tabelDua', judul: 'Perjalanan', baris: [{ label: 'Waktu (jam)', ns: [1, 2, null] }, { label: 'Jarak (km)', ns: [v, 2 * v, d] }] },
    };
  }
  if (r < 0.75) {
    const BRG: [string, string, number[]][] = [['beras', 'kg', [12000, 13000, 14000, 15000]], ['minyak goreng', 'liter', [16000, 18000, 20000]], ['telur', 'kg', [26000, 28000, 30000]], ['gula', 'kg', [15000, 17000, 18000]]];
    const [nama, sat, hs] = pick(BRG), h = pick(hs), q1 = ri(2, 5);
    let q2 = 0;
    do { q2 = ri(2, 9); } while (q2 === q1);
    const P1 = q1 * h, ans = q2 * h;
    return {
      node: 'b48', kind: 'hargaSatuan', prompt: 'Harga ' + q1 + ' ' + sat + ' ' + nama + ' Rp' + fmtN(P1) + '. Berapa rupiah harga ' + q2 + ' ' + sat + '?', visual: null, answer: ans,
      choices: susunZ(ans, [{ v: P1 * q2, why: 'Itu harga ' + q2 + ' kali harga ' + q1 + ' ' + sat + '. Cari harga 1 ' + sat + ' dulu.' }, { v: h, why: 'Itu harga 1 ' + sat + '.' }, { v: P1 + (q2 - q1) * 1000, why: 'Cari harga 1 ' + sat + ', lalu kalikan.' }, { v: ans + h, why: 'Periksa banyaknya.' }]),
      hints: ['Cari dulu harga 1 ' + sat + '.', 'Harga 1 ' + sat + ' = ' + fmtN(P1) + ' : ' + q1 + '.', 'Susun tabel: banyak ' + sat + ' dan harganya.', 'Harga 1 ' + sat + ' sudah ketemu? Kalikan dengan ' + q2 + '.', contohLain('Contoh: 3 kg Rp39.000, jadi 1 kg Rp13.000 dan 5 kg Rp65.000.')],
      hintVisual: { type: 'tabelDua', judul: 'Harga ' + nama, baris: [{ label: 'Banyak (' + sat + ')', ns: [q1, 1, q2] }, { label: 'Harga (Rp)', ns: [P1, null, null] }] },
    };
  }
  const v = pick([5, 6, 8, 10, 12, 15, 20, 25]), t = ri(3, 12), V = v * t, tanya = Math.random() < 0.5;
  return {
    node: 'b48', kind: tanya ? 'waktuDebit' : 'volumeDebit', prompt: tanya ? 'Keran mengalirkan air ' + v + ' liter per menit. Berapa menit untuk mengisi bak ' + V + ' liter?' : 'Keran mengalirkan air ' + v + ' liter per menit. Berapa liter air setelah ' + t + ' menit?', visual: null, answer: tanya ? t : V,
    choices: tanya ? susunZ(t, [{ v: V - v, why: 'Waktu = volume : laju aliran.' }, { v: V * v <= 100000 ? V * v : null, why: 'Waktu = volume : laju aliran, bukan dikali.' }, { v: t + 2, why: 'Periksa: ' + v + ' × waktu harus ' + V + '.' }])
      : susunZ(V, [{ v: v + t, why: 'Volume = laju aliran × waktu.' }, { v: V + v, why: 'Periksa lamanya.' }, { v: V - v, why: 'Periksa lamanya.' }]),
    hints: ['Laju ' + v + ' liter per menit: setiap menit ' + v + ' liter.', tanya ? 'Waktu = volume : laju.' : 'Volume = laju × waktu.', 'Isi tabel menit dan liter.', tanya ? 'Hitung ' + V + ' : ' + v + '.' : 'Hitung ' + v + ' × ' + t + '.', contohLain(tanya ? 'Contoh: 60 liter dengan 12 liter per menit butuh 5 menit.' : 'Contoh: 12 liter per menit selama 5 menit, 60 liter.')],
    hintVisual: { type: 'tabelDua', judul: 'Aliran air', baris: [{ label: 'Waktu (menit)', ns: [1, 2, tanya ? null : t] }, { label: 'Air (liter)', ns: [v, 2 * v, tanya ? V : null] }] },
  };
}

// Bonus Cambridge: urutan operasi dengan bilangan bulat dan pangkat (7Ni.02)
function genB4O(): Soal {
  const t = ri(0, 3);
  let token: string[] = [], ans = 0, kiri = 0, sorot: number[] = [], dulu = '';
  if (t === 0) { // a + b × c
    const a = nonNol(-12, 12), b = nonNol(-6, 6), c = nonNol(-6, 6);
    token = [Z(a), '+', par(b), '×', par(c)]; ans = a + b * c; kiri = (a + b) * c; sorot = [2, 4]; dulu = par(b) + ' × ' + par(c);
  } else if (t === 1) { // a² × b − c
    const a = nonNol(-5, 5), b = ri(2, 4), c = nonNol(-9, 9);
    token = [par(a) + '²', '×', String(b), '−', par(c)]; ans = a * a * b - c; kiri = (a * b) ** 2 - c; sorot = [0, 0]; dulu = par(a) + '²';
  } else if (t === 2) { // a : (b + c) − d
    const s = nonNol(-6, 6), q = nonNol(-8, 8), a = q * s, b = nonNol(-9, 9), c = s - b, d = nonNol(-6, 6);
    if (!c) return genB4O();
    token = [Z(a), ':', '(', Z(b), '+', par(c), ')', '−', par(d)]; ans = q - d; kiri = Number.isInteger(a / b) ? a / b + c - d : a + b + c - d; sorot = [2, 6]; dulu = '(' + Z(b) + ' + ' + par(c) + ')';
  } else { // (a − b) × c + d²
    const a = nonNol(-9, 9), b = nonNol(-9, 9), c = nonNol(-5, 5), d = ri(2, 5);
    token = ['(', Z(a), '−', par(b), ')', '×', par(c), '+', d + '²']; ans = (a - b) * c + d * d; kiri = ((a - b) * c + d) ** 2; sorot = [0, 4]; dulu = '(' + Z(a) + ' − ' + par(b) + ')';
  }
  if (Math.abs(ans) > 300 || kiri === ans) return genB4O();
  const e = token.join(' ').replace(/\( /g, '(').replace(/ \)/g, ')');
  return {
    node: 'b4o', kind: 'urutanOp' + t, prompt: e + ' = ?', visual: { type: 'ekspresi', token }, answer: ans,
    choices: susunZ(ans, [{ v: Math.abs(kiri) <= 100000 ? kiri : null, why: 'Itu dikerjakan berurutan dari kiri. Kerjakan kurung, pangkat, lalu kali dan bagi lebih dulu.' }, { v: -ans, why: 'Periksa tanda setiap langkah.' }, { v: ans + 2, why: 'Periksa lagi setiap langkah.' }]),
    hints: ['Urutannya: kurung, pangkat, kali dan bagi dari kiri, lalu tambah dan kurang dari kiri.', 'Bagian mana yang dikerjakan paling dulu?', 'Lihat bagian yang disorot: kerjakan itu dulu.', 'Hitung ' + dulu + ' dulu, lalu lanjutkan sesuai urutan.', contohLain('Contoh: −3 + 4 × (−2) = −3 + (−8) = −11.')],
    hintVisual: { type: 'ekspresi', token, sorot },
  };
}

// Bonus Cambridge: kali dan bagi dengan 10, 100, 1.000 dan pembulatan desimal (7Np.01, 7Np.02)
function genB4P(): Soal {
  if (Math.random() < 0.5) {
    const dp = ri(1, 3), n = ri(11, 9999), x = n, p = pick([10, 100, 1000]), kali = Math.random() < 0.5, geser = Math.log10(p);
    // x / 10^dp dikali atau dibagi p
    const hasilDp = kali ? dp - geser : dp + geser;
    const L = (m: number, d: number) => (d >= 0 ? dzT(m, d) : fmtN(m * 10 ** -d));
    const ans = L(x, hasilDp), sal1 = L(x, kali ? dp + geser : dp - geser), sal2 = L(x, kali ? dp - geser + 1 : dp + geser - 1), sal3 = L(x, kali ? dp - geser - 1 : dp + geser + 1);
    return {
      node: 'b4p', kind: kali ? 'kaliPangkat10' : 'bagiPangkat10', prompt: dzT(x, dp) + (kali ? ' × ' : ' : ') + fmtN(p) + ' = ?', visual: null, answer: ans,
      choices: susunQ(ans, [{ v: sal1, why: kali ? 'Mengalikan membuat bilangan lebih besar: koma bergeser ke kanan.' : 'Membagi membuat bilangan lebih kecil: koma bergeser ke kiri.' }, { v: sal2, why: fmtN(p) + ' punya ' + geser + ' angka nol, jadi koma bergeser ' + geser + ' tempat.' }, { v: sal3, why: fmtN(p) + ' punya ' + geser + ' angka nol, jadi koma bergeser ' + geser + ' tempat.' }]),
      hints: ['Mengalikan dengan 10, 100, 1.000 menggeser angka ke kiri tabel nilai tempat (koma seolah ke kanan). Membagi kebalikannya.', fmtN(p) + ' punya ' + geser + ' angka nol.', 'Bayangkan tabel nilai tempat: setiap angka berpindah ' + geser + ' kolom.', 'Geser koma ' + geser + ' tempat ke ' + (kali ? 'kanan' : 'kiri') + '. Tambahkan nol bila perlu.', contohLain('Contoh: 3,47 × 100 = 347 dan 3,47 : 100 = 0,0347.')],
      hintVisual: { type: 'mesin', langkah: [(kali ? '× ' : ': ') + fmtN(p)], masuk: dzT(x, dp), keluar: '?' },
    };
  }
  let n = 0;
  do { n = ri(1001, 99999); } while (n % 10 === 0);
  const ke = pick([1, 2]), buang = 3 - ke, f = 10 ** buang, bulat = Math.round(n / f), turunkan = Math.floor(n / f);
  const ans = dz(bulat, ke), lain = Math.round(n / (f / 10));
  return {
    node: 'b4p', kind: 'bulatkanDes', prompt: 'Bulatkan ' + dz(n, 3) + ' sampai ' + ke + ' tempat desimal.', visual: null, answer: ans,
    choices: susunQ(ans, [{ v: bulat !== turunkan ? dz(turunkan, ke) : dz(turunkan + 1, ke), why: bulat !== turunkan ? 'Angka sesudahnya 5 atau lebih, jadi dibulatkan ke atas.' : 'Angka sesudahnya kurang dari 5, jadi dibulatkan ke bawah.' }, { v: dz(lain, ke + 1), why: 'Itu ' + (ke + 1) + ' tempat desimal.' }, { v: ke === 2 ? dz(Math.round(n / 100), 1) : dz(Math.round(n / 1000), 0), why: 'Itu ' + (ke - 1) + ' tempat desimal.' }]),
    hints: [ke + ' tempat desimal berarti ' + ke + ' angka di belakang koma.', 'Lihat angka di tempat ke-' + (ke + 1) + ' sesudah koma.', 'Kalau angka itu 5 atau lebih, angka di depannya naik satu. Kalau kurang dari 5, tetap.', 'Angka di tempat ke-' + (ke + 1) + ' adalah ' + String(n).padStart(4, '0').slice(-3)[ke] + '.', contohLain('Contoh: 3,476 sampai 2 tempat desimal menjadi 3,48 karena angka 6 ≥ 5.')],
    hintVisual: { type: 'garisZ', lo: Math.floor(n / 1000), hi: Math.floor(n / 1000) + 10, titik: [{ v: Math.floor(n / 1000) }] },
  };
}

// =====================================================================
// Zona Aljabar
// =====================================================================
/** Bentuk linear ax + b sebagai teks: lin(2, −3) = "2x − 3", lin(−1, 0) = "−x". */
export function lin(a: number, b: number, v = 'x'): string {
  const suku = a === 0 ? '' : a === 1 ? v : a === -1 ? '−' + v : Z(a) + v;
  if (!suku) return Z(b);
  if (!b) return suku;
  return suku + (b > 0 ? ' + ' : ' − ') + fmtN(Math.abs(b));
}
const HURUF = ['x', 'y', 'n', 'p', 'a', 'm'];
/** Suku berikutnya dalam bentuk aljabar: "+ 3x", "− y", "+ 7". */
const sukuL = (k: number, v: string, awal = false) => { const ang = Math.abs(k) === 1 && v ? '' : fmtN(Math.abs(k)); return (k < 0 ? (awal ? '−' : ' − ') : awal ? '' : ' + ') + ang + v; };

// A41: bentuk aljabar (koefisien, konstanta, nilai)
function genA41(): Soal {
  const r = Math.random();
  if (r < 0.5) {
    const [u, w] = shuffle(HURUF.slice(0, 4)).slice(0, 2);
    let k1 = 0, k2 = 0, c = 0;
    do { k1 = nonNol(-9, 9); k2 = nonNol(-9, 9); c = nonNol(-12, 12); } while (new Set([Math.abs(k1), Math.abs(k2), Math.abs(c)]).size < 3 || Math.abs(k1) === 1 || Math.abs(k2) === 1);
    const e = sukuL(k1, u, true) + sukuL(k2, w) + sukuL(c, ''), tanya = pick(['k1', 'k2', 'c']);
    const ans = tanya === 'k1' ? k1 : tanya === 'k2' ? k2 : c, apa = tanya === 'c' ? 'konstanta' : 'koefisien ' + (tanya === 'k1' ? u : w);
    return {
      node: 'a41', kind: tanya === 'c' ? 'konstanta' : 'koefisien', prompt: 'Pada bentuk aljabar ' + e + ', berapa ' + apa + '?', visual: { type: 'ekspresi', token: e.split(' ') }, answer: ans,
      choices: susunZ(ans, [{ v: -ans, why: 'Tanda di depan suku ikut menjadi bagian ' + (tanya === 'c' ? 'konstanta' : 'koefisien') + '.' }, ...[k1, k2, c].filter((x) => x !== ans).map((x) => ({ v: x, why: tanya === 'c' ? 'Konstanta adalah suku tanpa huruf.' : 'Koefisien ' + (tanya === 'k1' ? u : w) + ' adalah angka yang menempel pada ' + (tanya === 'k1' ? u : w) + '.' }))]),
      hints: ['Koefisien adalah angka di depan huruf. Konstanta adalah suku yang tidak punya huruf.', 'Tanda + atau − di depan suku ikut dibawa.', 'Lihat bentuk aljabarnya suku demi suku.', 'Cari suku ' + (tanya === 'c' ? 'yang tanpa huruf' : 'yang mengandung ' + (tanya === 'k1' ? u : w)) + ', lengkap dengan tanda di depannya.', contohLain('Contoh: pada 4a − 7b + 2, koefisien b adalah −7 dan konstantanya 2.')],
      hintVisual: { type: 'ekspresi', token: e.split(' '), sorot: [0, 1] },
    };
  }
  const v = pick(HURUF), x = nonNol(-6, 6);
  if (Math.random() < 0.6) {
    const a = nonNol(-8, 8), b = nonNol(-12, 12), ans = a * x + b, e = lin(a, b, v);
    return {
      node: 'a41', kind: 'substitusi', prompt: 'Berapa nilai ' + e + ' untuk ' + v + ' = ' + Z(x) + '?', visual: null, answer: ans,
      choices: susunZ(ans, [{ v: a * -x + b, why: 'Tanda ' + v + ' terbalik. Ganti ' + v + ' dengan ' + par(x) + ' lengkap dengan tandanya.' }, { v: a + x + b, why: a === 1 || a === -1 ? 'Periksa tandanya.' : Z(a) + v + ' berarti ' + Z(a) + ' × ' + v + ', bukan ' + Z(a) + ' + ' + v + '.' }, { v: a * x - b, why: 'Tanda konstantanya terbalik.' }, { v: Number(String(a) + String(Math.abs(x))) * (x < 0 ? -1 : 1) + b, why: Z(a) + v + ' berarti perkalian, bukan angka yang ditulis berdampingan.' }]),
      hints: ['Ganti setiap ' + v + ' dengan ' + par(x) + '.', Z(a) + v + ' berarti ' + Z(a) + ' × ' + v + '.', 'Tulis ulang: ' + (a === 1 ? '' : a === -1 ? '−' : Z(a) + ' × ') + par(x) + (b > 0 ? ' + ' : ' − ') + Math.abs(b) + '.', 'Kalikan dulu, baru ' + (b > 0 ? 'tambahkan ' : 'kurangkan ') + Math.abs(b) + '.', contohLain('Contoh: 3a − 4 untuk a = −2 adalah 3 × (−2) − 4 = −10.')],
      hintVisual: { type: 'mesin', langkah: [(a === -1 ? '× (−1)' : '× ' + par(a)), (b > 0 ? '+ ' : '− ') + Math.abs(b)], masuk: Z(x), keluar: '?' },
    };
  }
  const k = nonNol(-9, 9), ans = x * x + k;
  return {
    node: 'a41', kind: 'substitusiKuadrat', prompt: 'Berapa nilai ' + v + '² ' + (k > 0 ? '+ ' : '− ') + Math.abs(k) + ' untuk ' + v + ' = ' + Z(x) + '?', visual: null, answer: ans,
    choices: susunZ(ans, [{ v: -x * x + k, why: 'Kuadrat bilangan negatif selalu positif: ' + par(x) + '² = ' + par(x) + ' × ' + par(x) + '.' }, { v: 2 * x + k, why: v + '² berarti ' + v + ' × ' + v + ', bukan 2 × ' + v + '.' }, { v: x * x - k, why: 'Tanda konstantanya terbalik.' }]),
    hints: ['Ganti ' + v + ' dengan ' + par(x) + '.', v + '² = ' + v + ' × ' + v + '.', 'Hitung ' + par(x) + ' × ' + par(x) + ' dulu.', 'Negatif dikali negatif hasilnya positif. Lalu ' + (k > 0 ? 'tambahkan ' : 'kurangkan ') + Math.abs(k) + '.', contohLain('Contoh: x² + 5 untuk x = −3 adalah 9 + 5 = 14.')],
    hintVisual: { type: 'mesin', langkah: ['× ' + par(x), (k > 0 ? '+ ' : '− ') + Math.abs(k)], masuk: Z(x), keluar: '?' },
  };
}

// A42: menyederhanakan bentuk aljabar
function genA42(): Soal {
  const r = Math.random(), v = pick(HURUF);
  const L = (a: number, b: number) => lin(a, b, v);
  const pilih = (ans: [number, number], cs: [number, number, string][]) => susunP({ v: L(...ans), why: null }, cs.filter(([a, b]) => !(a === ans[0] && b === ans[1])).map(([a, b, w]) => ({ v: L(a, b), why: w })));
  if (r < 0.4) {
    let a1 = 0, b1 = 0, a2 = 0, b2 = 0;
    do { a1 = nonNol(-6, 8); b1 = nonNol(-9, 9); a2 = nonNol(-6, 6); b2 = nonNol(-9, 9); } while (a1 + a2 === 0 || b1 + b2 === 0 || a1 < 0 && a2 < 0);
    const e = sukuL(a1, v, true) + sukuL(b1, '') + sukuL(a2, v) + sukuL(b2, ''), ans: [number, number] = [a1 + a2, b1 + b2];
    return {
      node: 'a42', kind: 'sukuSejenis', prompt: 'Sederhanakan: ' + e, visual: null, answer: L(...ans),
      choices: pilih(ans, [[a1 - a2, b1 + b2, 'Tanda di depan suku ' + v + ' kedua ikut dibawa.'], [a1 + a2, b1 - b2, 'Tanda di depan konstanta kedua ikut dibawa.'], [a1 + a2 + b1 + b2, 0, 'Suku ' + v + ' dan konstanta bukan suku sejenis, jadi tidak boleh dijumlahkan.'], [a1 + a2, b1 + b2 + 2, 'Periksa lagi penjumlahan konstantanya.']]),
      hints: ['Suku sejenis punya huruf yang sama. Konstanta hanya dijumlahkan dengan konstanta.', 'Kelompokkan suku-suku ' + v + ', lalu kelompokkan konstanta.', 'Tandai suku ' + v + ' dengan satu warna dan konstanta dengan warna lain.', 'Suku ' + v + ': ' + sukuL(a1, v, true) + sukuL(a2, v) + '. Konstanta: ' + sukuL(b1, '', true) + sukuL(b2, '') + '.', contohLain('Contoh: 3x + 5 − x + 2 = 2x + 7.')],
      hintVisual: { type: 'ekspresi', token: e.split(' '), sorot: [0, 0] },
    };
  }
  if (r < 0.75) {
    const k = nonNol(-5, 6), p = nonNol(-5, 6), q = nonNol(-9, 9);
    if (Math.abs(k) === 1) return genA42();
    const e = Z(k) + '(' + lin(p, q, v) + ')', ans: [number, number] = [k * p, k * q];
    return {
      node: 'a42', kind: 'distributif', prompt: 'Jabarkan: ' + e, visual: null, answer: L(...ans),
      choices: pilih(ans, [[k * p, q, 'Konstanta di dalam kurung juga dikalikan dengan ' + Z(k) + '.'], [k * p, -k * q, 'Periksa tanda hasil kali ' + Z(k) + ' × ' + par(q) + '.'], [k + p, k * q, 'Suku ' + v + ' dikalikan, bukan dijumlahkan dengan ' + Z(k) + '.'], [-k * p, k * q, 'Periksa tanda hasil kali ' + Z(k) + ' × ' + lin(p, 0, v) + '.']]),
      hints: ['Hukum distributif: k(a + b) = k × a + k × b.', 'Kalikan ' + Z(k) + ' dengan setiap suku di dalam kurung.', 'Bayangkan persegi panjang dengan lebar ' + Z(k) + ' dan panjang yang terbagi dua bagian.', 'Hitung ' + Z(k) + ' × ' + lin(p, 0, v) + ', lalu ' + Z(k) + ' × ' + par(q) + '.', contohLain('Contoh: 3(2x − 4) = 6x − 12.')],
      hintVisual: { type: 'ekspresi', token: [Z(k), '×', '(' + lin(p, q, v) + ')'] },
    };
  }
  const a = ri(2, 9), b = nonNol(-9, 9), c = ri(1, 8), d = nonNol(-9, 9);
  if (a === c || b === d) return genA42();
  const e = lin(a, b, v) + ' − (' + lin(c, d, v) + ')', ans: [number, number] = [a - c, b - d];
  return {
    node: 'a42', kind: 'kurangKurung', prompt: 'Sederhanakan: ' + e, visual: null, answer: L(...ans),
    choices: pilih(ans, [[a - c, b + d, 'Tanda minus di depan kurung mengubah tanda semua suku di dalamnya, termasuk konstanta.'], [a + c, b - d, 'Suku ' + v + ' di dalam kurung juga ikut dikurangkan.'], [a + c, b + d, 'Itu penjumlahan. Tanda minus di depan kurung berlaku untuk semua suku.'], [a - c - 1, b - d, 'Periksa lagi suku ' + v + '-nya.']]),
    hints: ['Tanda minus di depan kurung berarti dikali −1.', 'Buka kurung: setiap suku di dalam kurung berubah tanda.', 'Tulis ulang tanpa kurung dulu.', 'Tanpa kurung: ' + lin(a, b, v) + sukuL(-c, v) + sukuL(-d, '') + '. Kumpulkan suku sejenis.', contohLain('Contoh: 5x + 3 − (2x − 4) = 5x + 3 − 2x + 4 = 3x + 7.')],
    hintVisual: { type: 'ekspresi', token: e.split(' '), sorot: [e.split(' ').indexOf('−', 2), e.split(' ').length - 1] },
  };
}

// A43: kalimat ke bentuk aljabar dan rumus sederhana
const KALIMAT: { k: string; benar: string; salah: [string, string][] }[] = [
  { k: 'tiga lebihnya dari dua kali n', benar: '2n + 3', salah: [['2(n + 3)', 'Dua kali n dulu, baru ditambah 3.'], ['3n + 2', 'Angkanya tertukar.'], ['n + 5', '"Dua kali n" berarti 2 × n.']] },
  { k: 'lima kurangnya dari n', benar: 'n − 5', salah: [['5 − n', '"Lima kurangnya dari n" berarti n dikurangi 5.'], ['n + 5', 'Kurangnya berarti dikurangi.'], ['5n', 'Tidak ada perkalian di kalimat ini.']] },
  { k: 'dua kali jumlah n dan 7', benar: '2(n + 7)', salah: [['2n + 7', 'Yang dikali dua adalah jumlahnya, jadi n + 7 perlu kurung.'], ['n + 14', 'n juga ikut dikali dua.'], ['2n · 7', 'Jumlah berarti ditambah.']] },
  { k: 'n dibagi 4, lalu dikurangi 1', benar: 'n/4 − 1', salah: [['(n − 1)/4', 'Bagi dulu, baru dikurangi.'], ['4n − 1', 'Dibagi, bukan dikali.'], ['n − 4/1', 'Urutannya: n dibagi 4.']] },
  { k: 'kuadrat dari n, ditambah 6', benar: 'n² + 6', salah: [['2n + 6', 'Kuadrat berarti n × n, bukan 2 × n.'], ['(n + 6)²', 'Kuadratkan n dulu, baru ditambah 6.'], ['6n²', 'Ditambah, bukan dikali.']] },
  { k: 'selisih 10 dan tiga kali n (10 dikurangi)', benar: '10 − 3n', salah: [['3n − 10', 'Yang dikurangi adalah 10.'], ['3(10 − n)', 'Hanya n yang dikali tiga.'], ['10 − n + 3', 'Tiga kali n berarti 3 × n.']] },
  { k: 'setengah dari n, ditambah 8', benar: 'n/2 + 8', salah: [['(n + 8)/2', 'Setengah dari n dulu, baru ditambah 8.'], ['2n + 8', 'Setengah berarti dibagi 2.'], ['n/8 + 2', 'Angkanya tertukar.']] },
];
function genA43(): Soal {
  const r = Math.random();
  if (r < 0.4) {
    const K = pick(KALIMAT), v = pick(['n', 'x', 'y', 'p']), g = (s: string) => s.replace(/(?<![a-z])n(?![a-z])/gi, v);
    return {
      node: 'a43', kind: 'kalimatAljabar', prompt: 'Tulis dalam bentuk aljabar: ' + g(K.k) + '.', visual: null, answer: g(K.benar),
      choices: susunP({ v: g(K.benar), why: null }, K.salah.map(([s, w]) => ({ v: g(s), why: g(w) }))),
      hints: ['Ubah setiap bagian kalimat menjadi lambang: "kali" ×, "jumlah" +, "kurangnya" −, "dibagi" :.', 'Perhatikan urutannya: bagian mana yang dikerjakan lebih dulu?', 'Bayangkan mesin: ' + v + ' masuk, lalu diproses langkah demi langkah.', 'Kalau sesuatu dikerjakan pada hasil penjumlahan, pakai kurung.', contohLain('Contoh: "empat lebihnya dari tiga kali n" ditulis 3n + 4.')],
      hintVisual: { type: 'mesin', langkah: ['?', '?'], masuk: v, keluar: '?' },
    };
  }
  if (r < 0.7) {
    const tetap = pick([3000, 5000, 8000, 10000]), per = pick([2000, 3000, 4000, 5000]), j = ri(2, 8), ans = tetap + per * j;
    return {
      node: 'a43', kind: 'rumusSewa', prompt: 'Biaya sewa sepeda dihitung dengan rumus B = ' + fmtN(tetap) + ' + ' + fmtN(per) + 'j, dengan j lama sewa dalam jam. Berapa rupiah biaya sewa ' + j + ' jam?', visual: null, answer: ans,
      choices: susunZ(ans, [{ v: (tetap + per) * j, why: 'Biaya tetap ' + fmtN(tetap) + ' hanya dibayar sekali, tidak dikali ' + j + '.' }, { v: per * j, why: 'Biaya tetap ' + fmtN(tetap) + ' belum ditambahkan.' }, { v: tetap + per + j, why: fmtN(per) + 'j berarti ' + fmtN(per) + ' × j.' }]),
      hints: ['Ganti j dengan ' + j + ' di rumusnya.', fmtN(per) + 'j berarti ' + fmtN(per) + ' × j.', 'Kerjakan perkalian dulu, lalu penjumlahan.', 'Hitung ' + fmtN(per) + ' × ' + j + ', lalu tambahkan ' + fmtN(tetap) + '.', contohLain('Contoh: B = 5.000 + 3.000j untuk 4 jam: 5.000 + 12.000 = Rp17.000.')],
      hintVisual: { type: 'mesin', langkah: ['× ' + fmtN(per), '+ ' + fmtN(tetap)], masuk: String(j), keluar: 'B' },
    };
  }
  const C = pick([-40, -30, -20, -10, -5, 0, 5, 10, 15, 20, 25, 30, 35, 40, 100]), ans = (9 * C) / 5 + 32;
  return {
    node: 'a43', kind: 'rumusSuhu', prompt: 'Rumus mengubah suhu Celsius ke Fahrenheit: F = 9C/5 + 32. Berapa °F untuk ' + Z(C) + ' °C?', visual: null, answer: ans,
    choices: susunZ(ans, [{ v: (9 * C) / 5, why: 'Jangan lupa ditambah 32.' }, { v: Number.isInteger((9 * (C + 32)) / 5) ? (9 * (C + 32)) / 5 : null, why: 'Kalikan dengan 9/5 dulu, baru ditambah 32.' }, { v: C + 32, why: 'C dikali 9/5 dulu.' }, { v: (-9 * C) / 5 + 32, why: 'Periksa tanda C.' }]),
    hints: ['Ganti C dengan ' + par(C) + '.', '9C/5 berarti C dikali 9 lalu dibagi 5.', 'Kerjakan perkalian dan pembagian dulu, lalu penjumlahan.', 'Hitung ' + par(C) + ' × 9 : 5, lalu tambahkan 32.', contohLain('Contoh: 20 °C = 9 × 20 : 5 + 32 = 36 + 32 = 68 °F.')],
    hintVisual: { type: 'mesin', langkah: ['× 9', ': 5', '+ 32'], masuk: Z(C), keluar: 'F' },
  };
}

// A44: persamaan linear satu variabel, satu langkah
function genA44(): Soal {
  const v = pick(HURUF), x = nonNol(-12, 12), jenis = ri(0, 3);
  let e = '', salah: Calon[] = [], h4 = '', vis: Visual;
  if (jenis === 0) {
    const a = nonNol(-12, 12), b = x + a;
    e = v + (a > 0 ? ' + ' : ' − ') + Math.abs(a) + ' = ' + Z(b);
    salah = [{ v: b + a, why: 'Untuk menghilangkan ' + (a > 0 ? '+ ' : '− ') + Math.abs(a) + ', lakukan kebalikannya pada kedua ruas.' }, { v: -x, why: 'Tandanya terbalik. Periksa dengan memasukkan jawabanmu.' }, { v: b, why: 'Itu ruas kanan. ' + v + ' masih perlu dicari.' }];
    h4 = (a > 0 ? 'Kurangkan ' : 'Tambahkan ') + Math.abs(a) + ' pada kedua ruas: ' + v + ' = ' + Z(b) + (a > 0 ? ' − ' : ' + ') + Math.abs(a) + '.';
    vis = x > 0 && a > 0 ? { type: 'neraca4', a: 1, b: a, c: b, huruf: v } : { type: 'ekspresi', token: e.split(' ') };
  } else if (jenis === 1) {
    const a = ri(2, 9) * (Math.random() < 0.4 ? -1 : 1), b = a * x;
    e = Z(a) + v + ' = ' + Z(b);
    salah = [{ v: b - a, why: Z(a) + v + ' berarti ' + Z(a) + ' × ' + v + '. Kebalikan perkalian adalah pembagian.' }, { v: -x, why: 'Tandanya terbalik. Bagi dengan ' + par(a) + ' lengkap dengan tandanya.' }, { v: Math.abs(b * a) <= 1000 ? b * a : null, why: 'Bagi, bukan kalikan.' }];
    h4 = 'Bagi kedua ruas dengan ' + par(a) + ': ' + v + ' = ' + Z(b) + ' : ' + par(a) + '.';
    vis = x > 0 && a > 0 && b <= 60 ? { type: 'neraca4', a, b: 0, c: b, huruf: v } : { type: 'ekspresi', token: e.split(' ') };
  } else if (jenis === 2) {
    const a = ri(2, 6), b = x;
    const xx = b * a;
    e = v + ' : ' + a + ' = ' + Z(b);
    salah = [{ v: b, why: 'Itu hasil baginya. ' + v + ' adalah bilangan yang dibagi.' }, { v: -xx, why: 'Tandanya terbalik.' }, { v: Number.isInteger(b / a) ? b / a : b + a, why: 'Kebalikan pembagian adalah perkalian.' }];
    h4 = 'Kalikan kedua ruas dengan ' + a + ': ' + v + ' = ' + Z(b) + ' × ' + a + '.';
    vis = { type: 'ekspresi', token: e.split(' ') };
    return mk(xx);
  } else {
    let a = 0;
    do { a = nonNol(-9, 15); } while (a === x);
    const b = a - x;
    e = Z(a) + ' − ' + v + ' = ' + Z(b);
    salah = [{ v: a + b, why: 'Pindahkan dengan hati-hati: ' + v + ' = ' + Z(a) + ' − ' + par(b) + '.' }, { v: -x, why: 'Tandanya terbalik. Periksa dengan memasukkan jawabanmu.' }, { v: b - a, why: 'Itu nilai −' + v + '. Kalikan dengan −1.' }];
    h4 = 'Tambahkan ' + v + ' pada kedua ruas, lalu kurangkan ' + par(b) + ': ' + v + ' = ' + Z(a) + ' − ' + par(b) + '.';
    vis = { type: 'ekspresi', token: e.split(' ') };
  }
  return mk(x);
  function mk(ans: number): Soal {
    return {
      node: 'a44', kind: ['plsvTambah', 'plsvKali', 'plsvBagi', 'plsvKurang'][jenis], prompt: 'Tentukan nilai ' + v + ': ' + e, visual: vis.type === 'neraca4' ? vis : null, answer: ans,
      choices: susunZ(ans, salah),
      hints: ['Persamaan seperti timbangan seimbang: apa yang dilakukan di ruas kiri juga dilakukan di ruas kanan.', 'Lakukan operasi kebalikan supaya ' + v + ' sendirian.', 'Lihat persamaannya: operasi apa yang menempel pada ' + v + '?', h4, contohLain('Contoh: x − 7 = −3. Tambahkan 7 pada kedua ruas: x = 4.')],
      hintVisual: vis,
    };
  }
}

// A45: persamaan linear dua langkah dan soal cerita
function genA45(): Soal {
  const r = Math.random(), v = pick(HURUF);
  if (r < 0.55) {
    const x = nonNol(-10, 10), a = ri(2, 7) * (Math.random() < 0.3 ? -1 : 1), b = nonNol(-15, 15), c = a * x + b;
    const e = lin(a, b, v) + ' = ' + Z(c);
    return {
      node: 'a45', kind: 'plsv2', prompt: 'Tentukan nilai ' + v + ': ' + e, visual: a > 0 && b > 0 && x > 0 && c <= 60 ? { type: 'neraca4', a, b, c, huruf: v } : null, answer: x,
      choices: susunZ(x, [{ v: Number.isInteger((c + b) / a) ? (c + b) / a : null, why: 'Untuk menghilangkan ' + (b > 0 ? '+ ' : '− ') + Math.abs(b) + ', lakukan kebalikannya: ' + (b > 0 ? 'kurangkan' : 'tambahkan') + '.' }, { v: -x, why: 'Tandanya terbalik. Periksa dengan memasukkan jawabanmu.' }, { v: c - b, why: 'Itu nilai ' + Z(a) + v + '. Masih perlu dibagi ' + par(a) + '.' }, { v: Math.abs((c - b) * a) <= 1000 ? (c - b) * a : null, why: 'Bagi dengan ' + par(a) + ', bukan dikali.' }]),
      hints: ['Ada dua langkah: hilangkan konstanta dulu, lalu hilangkan koefisien.', (b > 0 ? 'Kurangkan ' : 'Tambahkan ') + Math.abs(b) + ' pada kedua ruas.', a > 0 && b > 0 && x > 0 && c <= 60 ? 'Lihat timbangan: ambil beban satuan yang sama dari kedua sisi.' : 'Tulis langkah demi langkah, satu baris satu langkah.', 'Setelah langkah pertama: ' + Z(a) + v + ' = ' + Z(c - b) + '. Lalu bagi kedua ruas dengan ' + par(a) + '.', contohLain('Contoh: 3x + 5 = −7. Kurangkan 5: 3x = −12. Bagi 3: x = −4.')],
      hintVisual: a > 0 && b > 0 && x > 0 && c <= 60 ? { type: 'neraca4', a, b, c, huruf: v } : { type: 'ekspresi', token: e.split(' '), sorot: [e.split(' ').length - 4, e.split(' ').length - 3] },
    };
  }
  if (r < 0.8) {
    const n = ri(2, 6), x = pick([2500, 3000, 3500, 4000, 4500, 5000, 6000, 7500]), T = pick([5000, 8000, 10000, 12000, 15000]), P = n * x + T;
    return {
      node: 'a45', kind: 'ceritaBuku', prompt: 'Rina membeli ' + n + ' buku yang harganya sama dan sebuah tas seharga Rp' + fmtN(T) + '. Ia membayar Rp' + fmtN(P) + '. Berapa rupiah harga satu buku?', visual: null, answer: x,
      choices: susunZ(x, [{ v: Number.isInteger(P / n) ? P / n : null, why: 'Harga tas dikurangkan dulu.' }, { v: P - T, why: 'Itu harga ' + n + ' buku. Bagi dengan ' + n + '.' }, { v: Number.isInteger((P + T) / n) ? (P + T) / n : null, why: 'Harga tas dikurangkan, bukan ditambahkan.' }]),
      hints: ['Misalkan harga satu buku b rupiah.', 'Tulis persamaannya: ' + n + 'b + ' + fmtN(T) + ' = ' + fmtN(P) + '.', 'Lihat model batang: total terdiri dari ' + n + ' bagian buku dan satu bagian tas.', 'Kurangkan ' + fmtN(T) + ' dari kedua ruas, lalu bagi dengan ' + n + '.', contohLain('Contoh: 3b + 10.000 = 28.000. Jadi 3b = 18.000 dan b = 6.000.')],
      hintVisual: { type: 'modelBatang', total: 'Rp' + fmtN(P), kotak: [...Array.from({ length: n }, () => ({ label: 'b', kelompok: 0 })), { label: 'Rp' + fmtN(T), isi: true, kelompok: 1 }], nama: [n + ' buku', 'tas'] },
    };
  }
  const u = ri(6, 14), k = ri(2, 4), t = ri(1, 9), A = k * u + t;
  return {
    node: 'a45', kind: 'ceritaUmur', prompt: 'Umur ayah ' + k + ' kali umur Rani ditambah ' + t + ' tahun. Umur ayah ' + A + ' tahun. Berapa tahun umur Rani?', visual: null, answer: u,
    choices: susunZ(u, [{ v: Number.isInteger(A / k) ? A / k : null, why: 'Kurangkan ' + t + ' dulu, baru dibagi ' + k + '.' }, { v: A - t, why: 'Itu ' + k + ' kali umur Rani.' }, { v: Number.isInteger((A + t) / k) ? (A + t) / k : null, why: t + ' dikurangkan, bukan ditambahkan.' }]),
    hints: ['Misalkan umur Rani r tahun.', 'Tulis persamaannya: ' + k + 'r + ' + t + ' = ' + A + '.', 'Kerjakan mundur: kebalikan dari "tambah ' + t + '" lalu kebalikan dari "kali ' + k + '".', 'Kurangkan ' + t + ' dari ' + A + ', lalu bagi dengan ' + k + '.', contohLain('Contoh: 3r + 4 = 40. Jadi 3r = 36 dan r = 12.')],
    hintVisual: { type: 'mesin', langkah: ['× ' + k, '+ ' + t], masuk: 'r', keluar: String(A) },
  };
}

// Bonus Cambridge: barisan dan rumus suku ke-n (7As.01, 7As.02)
function genA4N(): Soal {
  const r = Math.random();
  if (r < 0.4) {
    const bentuk = pick(['kali', 'tambah', 'kurang']), a = ri(2, 9);
    const f = (n: number) => (bentuk === 'kali' ? a * n : bentuk === 'tambah' ? n + a : n - a);
    const L = (b: string, k: number) => (b === 'kali' ? k + 'n' : b === 'tambah' ? 'n + ' + k : 'n − ' + k);
    const ans = L(bentuk, a), ns = [1, 2, 3, 4].map(f), beda = ns[1] - ns[0];
    const salah: { v: string | null; why: string }[] = bentuk === 'kali'
      ? [{ v: 'n + ' + a, why: 'Sukunya naik ' + a + ' setiap langkah, jadi berhubungan dengan ' + a + ' × n.' }, { v: (a + 1) + 'n', why: 'Periksa suku pertama: n = 1.' }, { v: a > 2 ? (a - 1) + 'n' : 'n − 1', why: 'Periksa suku pertama: n = 1.' }]
      : [{ v: (ns[0]) + 'n', why: 'Barisannya naik 1 setiap langkah, bukan ' + ns[0] + '.' }, { v: L(bentuk === 'tambah' ? 'kurang' : 'tambah', a), why: 'Periksa suku pertama: n = 1.' }, { v: L(bentuk, a + 1), why: 'Periksa suku pertama: n = 1.' }, { v: 'n + 1', why: 'Itu selisih antarsuku. Cari hubungan suku dengan n.' }];
    return {
      node: 'a4n', kind: 'rumusSukuN', prompt: 'Barisan: ' + ns.map(Z).join(', ') + ', ... Rumus suku ke-n yang tepat?', visual: { type: 'tabelDua', judul: 'Barisan', baris: [{ label: 'n', ns: [1, 2, 3, 4] }, { label: 'Suku ke-n', ns }] }, answer: ans,
      choices: susunQ(ans, salah),
      hints: ['Rumus suku ke-n menghubungkan urutan n dengan sukunya.', 'Selisih antarsuku ' + beda + '. Kalau selisihnya 1, rumusnya n ditambah atau dikurangi sesuatu.', 'Lihat tabel: n di atas, suku di bawah.', 'Coba setiap pilihan dengan n = 1 dan n = 2, lalu bandingkan dengan tabel.', contohLain('Contoh: 5, 10, 15, 20 rumusnya 5n, dan 4, 5, 6, 7 rumusnya n + 3.')],
      hintVisual: { type: 'tabelDua', judul: 'Barisan', baris: [{ label: 'n', ns: [1, 2, 3, 4] }, { label: 'Suku ke-n', ns }] },
    };
  }
  if (r < 0.7) {
    const bentuk = pick(['kali', 'tambah', 'kurang']), a = ri(2, 9), k = ri(10, 60);
    const ans = bentuk === 'kali' ? a * k : bentuk === 'tambah' ? k + a : k - a, rumus = bentuk === 'kali' ? a + 'n' : bentuk === 'tambah' ? 'n + ' + a : 'n − ' + a;
    return {
      node: 'a4n', kind: 'sukuKeK', prompt: 'Rumus suku ke-n sebuah barisan adalah ' + rumus + '. Berapa suku ke-' + k + '?', visual: null, answer: ans,
      choices: susunZ(ans, [{ v: bentuk === 'kali' ? k + a : a * k, why: bentuk === 'kali' ? a + 'n berarti ' + a + ' × n.' : 'Rumusnya ' + rumus + ', bukan perkalian.' }, { v: bentuk === 'tambah' ? k - a : k + a, why: 'Periksa tanda di rumusnya.' }, { v: ans + (bentuk === 'kali' ? a : 1), why: 'Ganti n dengan ' + k + ', bukan ' + (k + 1) + '.' }]),
      hints: ['Suku ke-' + k + ' berarti n = ' + k + '.', 'Ganti n di rumus dengan ' + k + '.', 'Tulis tabel kecil untuk n bernilai 1, 2, dan 3, lalu periksa rumusnya.', 'Hitung ' + (bentuk === 'kali' ? a + ' × ' + k : k + (bentuk === 'tambah' ? ' + ' : ' − ') + a) + '.', contohLain('Contoh: rumus 6n, suku ke-20 adalah 6 × 20 = 120.')],
      hintVisual: { type: 'tabelDua', judul: 'Rumus ' + rumus, baris: [{ label: 'n', ns: [1, 2, 3, k] }, { label: 'Suku', ns: [...[1, 2, 3].map((n) => (bentuk === 'kali' ? a * n : bentuk === 'tambah' ? n + a : n - a)), null] }] },
    };
  }
  const awal = ri(-5, 12), d = nonNol(-6, 6), ns = [0, 1, 2, 3].map((i) => awal + i * d);
  if (!ns.some((x) => x < 0) || Math.abs(d) < 2) return genA4N();
  const ans = awal + 4 * d;
  return {
    node: 'a4n', kind: 'barisanZ', prompt: 'Lanjutkan barisan: ' + ns.map(Z).join(', ') + ', ...', visual: { type: 'polaKali', ns: [...ns, null] }, answer: ans,
    choices: susunZ(ans, [{ v: ns[3] - d, why: 'Barisannya ' + (d > 0 ? 'naik' : 'turun') + ', jadi suku berikutnya ' + (d > 0 ? 'lebih besar' : 'lebih kecil') + '.' }, { v: -ans, why: 'Periksa tandanya.' }, { v: ns[3] + d + (d > 0 ? 1 : -1), why: 'Selisih antarsuku tetap ' + Z(Math.abs(d)) + '.' }]),
    hints: ['Cari aturan dari satu suku ke suku berikutnya.', 'Hitung selisih dua suku yang berdampingan, lengkap dengan tandanya.', 'Lihat panah-panah di antara kotak.', 'Setiap langkah ' + (d > 0 ? 'ditambah ' : 'dikurangi ') + Math.abs(d) + '. Lanjutkan dari ' + Z(ns[3]) + '.', contohLain('Contoh: 7, 4, 1, −2, −5, ... aturannya dikurangi 3, jadi berikutnya −8.')],
    hintVisual: { type: 'polaKali', ns: [...ns, null], label: ns.map(() => (d > 0 ? '+' : '−') + Math.abs(d)) },
  };
}

// Bonus Cambridge: fungsi sebagai mesin masukan dan keluaran (7As.03)
function genA4F(): Soal {
  const a = ri(2, 6), b = nonNol(-9, 9), urut = Math.random() < 0.5; // true: kali dulu lalu tambah
  const L1 = '× ' + a, L2 = (b > 0 ? '+ ' : '− ') + Math.abs(b), langkah = urut ? [L1, L2] : [L2, L1];
  const f = (x: number) => (urut ? a * x + b : (x + b) * a);
  if (Math.random() < 0.5) {
    const x = nonNol(-8, 8), ans = f(x);
    return {
      node: 'a4f', kind: 'keluaranFungsi', prompt: 'Mesin fungsi: masukan ' + Z(x) + '. Berapa keluarannya?', visual: { type: 'mesin', langkah, masuk: Z(x), keluar: '?' }, answer: ans,
      choices: susunZ(ans, [{ v: urut ? (x + b) * a : a * x + b, why: 'Urutan langkahnya terbalik. Ikuti mesin dari kiri.' }, { v: -ans, why: 'Periksa tanda di setiap langkah.' }, { v: urut ? a * x - b : (x - b) * a, why: 'Periksa tanda langkah ' + L2 + '.' }]),
      hints: ['Masukan melewati setiap langkah mesin dari kiri ke kanan.', 'Langkah pertama: ' + langkah[0] + '.', 'Tulis hasil setiap langkah di bawah kotaknya.', 'Hitung ' + Z(x) + ' ' + langkah[0] + ' dulu, lalu ' + langkah[1] + '.', contohLain('Contoh: mesin × 3 lalu − 2. Masukan −4 menjadi −12, lalu −14.')],
      hintVisual: { type: 'mesin', langkah, masuk: Z(x), keluar: '?' },
    };
  }
  const x = nonNol(-8, 8), y = f(x);
  const balik = (o: string) => (o.startsWith('×') ? ': ' + a : (b > 0 ? '− ' : '+ ') + Math.abs(b));
  return {
    node: 'a4f', kind: 'masukanFungsi', prompt: 'Mesin fungsi menghasilkan keluaran ' + Z(y) + '. Berapa masukannya?', visual: { type: 'mesin', langkah, masuk: '?', keluar: Z(y) }, answer: x,
    choices: susunZ(x, [{ v: f(y) <= 100000 && f(y) >= -100000 ? f(y) : null, why: 'Itu memasukkan ' + Z(y) + ' ke mesin. Kerjakan mundur dengan operasi kebalikan.' }, { v: Number.isInteger(urut ? y / a - b : (y - b) / a) ? (urut ? y / a - b : (y - b) / a) : null, why: 'Kerjakan mundur dari langkah terakhir, bukan dari langkah pertama.' }, { v: -x, why: 'Periksa tanda di setiap langkah.' }]),
    hints: ['Kerjakan mundur: mulai dari keluaran.', 'Pakai operasi kebalikan: kebalikan × adalah :, kebalikan + adalah −.', 'Gambar mesin terbalik: ' + balik(langkah[1]) + ' lalu ' + balik(langkah[0]) + '.', 'Mulai dari ' + Z(y) + ', kerjakan ' + balik(langkah[1]) + ' dulu.', contohLain('Contoh: mesin × 3 lalu − 2, keluaran 13. Mundur: 13 + 2 = 15, lalu 15 : 3 = 5.')],
    hintVisual: { type: 'mesin', langkah: [balik(langkah[1]), balik(langkah[0])], masuk: Z(y), keluar: '?' },
  };
}

// =====================================================================
// Zona Pengukuran
// =====================================================================
export const UNSUR: Record<string, { nama: string; ciri: string }> = {
  jari: { nama: 'Jari-jari', ciri: 'Ruas garis dari titik pusat ke satu titik pada lingkaran.' },
  diameter: { nama: 'Diameter', ciri: 'Ruas garis yang melewati titik pusat dan menghubungkan dua titik pada lingkaran.' },
  tali: { nama: 'Tali busur', ciri: 'Ruas garis yang menghubungkan dua titik pada lingkaran tanpa melewati titik pusat.' },
  singgung: { nama: 'Garis singgung', ciri: 'Garis di luar lingkaran yang menyentuh lingkaran di tepat satu titik.' },
  busur: { nama: 'Busur', ciri: 'Bagian dari keliling lingkaran yang melengkung.' },
  pusat: { nama: 'Titik pusat', ciri: 'Titik di tengah, jaraknya sama ke semua titik pada lingkaran.' },
};
// U41: unsur-unsur lingkaran
function genU41(): Soal {
  if (Math.random() < 0.55) {
    const s = pick(Object.keys(UNSUR)), contoh = pick(Object.keys(UNSUR).filter((k) => k !== s));
    const lain = shuffle(Object.keys(UNSUR).filter((k) => k !== s)).slice(0, 3);
    const des: Record<string, string> = {
      jari: 'Garis merah berawal di titik pusat dan berakhir di lingkaran.', diameter: 'Garis merah melewati titik pusat dan kedua ujungnya ada di lingkaran.',
      tali: 'Kedua ujung garis merah ada di lingkaran, tetapi garisnya tidak melewati titik pusat.', singgung: 'Garis merah hanya menyentuh lingkaran di satu titik.',
      busur: 'Bagian merah melengkung mengikuti lingkaran.', pusat: 'Bagian merah berupa titik, bukan garis.' };
    return {
      node: 'u41', kind: 'namaUnsur', prompt: 'Bagian lingkaran yang berwarna merah disebut apa?', visual: { type: 'unsurLingkaran', sorot: s }, answer: s,
      choices: susunP({ v: s, label: UNSUR[s].nama, why: null }, lain.map((k) => ({ v: k, label: UNSUR[k].nama, why: UNSUR[k].nama + ': ' + UNSUR[k].ciri.charAt(0).toLowerCase() + UNSUR[k].ciri.slice(1) }))),
      hints: ['Perhatikan bagian yang berwarna merah.', 'Apakah bagian itu garis lurus, lengkung, atau sebuah titik? Apakah melewati tengah lingkaran?', 'Lihat gambar dengan titik tengah lingkaran yang ditandai P.', des[s], contohLain('Contoh: ' + UNSUR[contoh].nama.toLowerCase() + ' adalah ' + UNSUR[contoh].ciri.charAt(0).toLowerCase() + UNSUR[contoh].ciri.slice(1))],
      hintVisual: { type: 'unsurLingkaran', sorot: s === 'pusat' ? 'pusat' : s, r: s === 'pusat' ? undefined : 'P' },
    };
  }
  const keD = Math.random() < 0.5, x = ri(3, 60), ans = keD ? 2 * x : x;
  const tahu = keD ? x : 2 * x;
  return {
    node: 'u41', kind: keD ? 'jariKeDiameter' : 'diameterKeJari', prompt: (keD ? 'Jari-jari' : 'Diameter') + ' sebuah roda ' + tahu + ' cm. Berapa cm ' + (keD ? 'diameternya' : 'jari-jarinya') + '?', visual: { type: 'unsurLingkaran', sorot: keD ? 'jari' : 'diameter', r: keD ? tahu + ' cm' : undefined, d: keD ? undefined : tahu + ' cm' }, answer: ans,
    choices: susunZ(ans, [{ v: keD ? x / 2 === Math.floor(x / 2) ? x / 2 : null : 4 * x, why: 'Diameter = 2 × jari-jari, dan jari-jari = diameter : 2.' }, { v: tahu, why: 'Itu ukuran yang sudah diketahui.' }, { v: keD ? x + 2 : x + 1, why: 'Diameter tepat dua kali jari-jari.' }]),
    hints: ['Diameter melewati titik pusat, dari tepi ke tepi.', 'Satu diameter terdiri dari dua jari-jari.', 'Lihat gambar: jari-jari dari pusat ke tepi, diameter dari tepi ke tepi.', keD ? 'Kalikan ' + tahu + ' dengan 2.' : 'Bagi ' + tahu + ' dengan 2.', contohLain('Contoh: jari-jari 7 cm, diameternya 14 cm.')],
    hintVisual: { type: 'unsurLingkaran', sorot: 'diameter', d: keD ? '?' : tahu + ' cm', r: keD ? tahu + ' cm' : '?' },
  };
}

// U42: keliling lingkaran
function genU42(): Soal {
  const r = Math.random();
  if (r < 0.35) {
    const pakai7 = Math.random() < 0.65;
    const d = pakai7 ? 7 * ri(1, 10) : pick([50, 100, 150, 200, 250, 300]), K = pakai7 ? (22 * d) / 7 : (314 * d) / 100, pi = pakai7 ? '22/7' : '3,14';
    return {
      node: 'u42', kind: 'kelilingD', prompt: 'Diameter sebuah lingkaran ' + d + ' cm. Dengan π = ' + pi + ', berapa cm kelilingnya?', visual: { type: 'unsurLingkaran', sorot: 'diameter', d: d + ' cm' }, answer: K,
      choices: susunZ(K, [{ v: K * 2, why: 'Keliling = π × diameter. Diameter tidak dikali 2 lagi.' }, { v: Number.isInteger(K / 2) ? K / 2 : null, why: 'Keliling = π × diameter, atau 2 × π × jari-jari.' }, { v: pakai7 ? (22 * d * d) / 28 : null, why: 'Itu rumus luas, bukan keliling.' }, { v: 3 * d, why: 'π sedikit lebih dari 3. Pakai π = ' + pi + '.' }]),
      hints: ['Keliling lingkaran = π × diameter.', 'π kira-kira 3,14 atau 22/7.', 'Lihat lingkaran: kelilingnya sedikit lebih dari 3 kali diameternya.', pakai7 ? 'Hitung 22/7 × ' + d + ': bagi ' + d + ' dengan 7 dulu, lalu kalikan 22.' : 'Hitung 3,14 × ' + d + '.', contohLain('Contoh: diameter 14 cm, keliling 22/7 × 14 = 44 cm.')],
      hintVisual: { type: 'unsurLingkaran', sorot: 'diameter', d: d + ' cm', gulung: true },
    };
  }
  if (r < 0.6) {
    const j = 7 * ri(1, 6), K = (44 * j) / 7;
    return {
      node: 'u42', kind: 'kelilingR', prompt: 'Jari-jari sebuah lingkaran ' + j + ' cm. Dengan π = 22/7, berapa cm kelilingnya?', visual: { type: 'unsurLingkaran', sorot: 'jari', r: j + ' cm' }, answer: K,
      choices: susunZ(K, [{ v: (22 * j) / 7, why: 'Itu π × jari-jari. Keliling = 2 × π × jari-jari.' }, { v: (22 * j * j) / 7, why: 'Itu luasnya, bukan keliling.' }, { v: 2 * j, why: 'Itu diameternya.' }]),
      hints: ['Keliling = 2 × π × jari-jari, atau π × diameter.', 'Cari diameter dulu: 2 × jari-jari.', 'Lihat lingkaran dengan jari-jarinya.', 'Diameternya ' + 2 * j + ' cm. Hitung 22/7 × ' + 2 * j + '.', contohLain('Contoh: jari-jari 21 cm, diameter 42 cm, keliling 22/7 × 42 = 132 cm.')],
      hintVisual: { type: 'unsurLingkaran', sorot: 'diameter', r: j + ' cm', d: '?' },
    };
  }
  if (r < 0.8) {
    const j = pick([14, 21, 28, 35, 42]), K = (44 * j) / 7;
    let n = 0;
    do { n = ri(5, 50); } while ((K * n) % 100 !== 0);
    const ans = (K * n) / 100;
    return {
      node: 'u42', kind: 'putaranRoda', prompt: 'Roda sepeda berjari-jari ' + j + ' cm berputar ' + n + ' kali. Berapa meter jarak yang ditempuh? (π = 22/7)', visual: { type: 'unsurLingkaran', sorot: 'jari', r: j + ' cm' }, answer: ans,
      choices: susunZ(ans, [{ v: K * n, why: 'Itu dalam cm. Ubah ke meter: bagi 100.' }, { v: (22 * j * n) / 700, why: 'Satu putaran = keliling = 2 × π × jari-jari.' }, { v: Number.isInteger(ans / 10) ? ans / 10 : ans + 10, why: 'Periksa perubahan cm ke m: 1 m = 100 cm.' }]),
      hints: ['Satu kali berputar, roda menempuh satu keliling.', 'Hitung keliling roda dulu.', 'Bayangkan roda menggelinding satu putaran: jejaknya sepanjang kelilingnya.', 'Keliling = 2 × 22/7 × ' + j + ' cm. Kalikan dengan ' + n + ', lalu ubah ke meter.', contohLain('Contoh: jari-jari 35 cm, keliling 220 cm. 10 putaran = 2.200 cm = 22 m.')],
      hintVisual: { type: 'unsurLingkaran', sorot: 'busur', r: j + ' cm' },
    };
  }
  const d = 7 * ri(2, 14), K = (22 * d) / 7, tanyaR = Math.random() < 0.4 && d % 2 === 0, ans = tanyaR ? d / 2 : d;
  return {
    node: 'u42', kind: 'dariKeliling', prompt: 'Keliling sebuah taman berbentuk lingkaran ' + K + ' m. Dengan π = 22/7, berapa meter ' + (tanyaR ? 'jari-jarinya' : 'diameternya') + '?', visual: null, answer: ans,
    choices: susunZ(ans, [{ v: tanyaR ? d : d / 2 === Math.floor(d / 2) ? d / 2 : d * 2, why: 'Diameter = 2 × jari-jari.' }, { v: Math.round(K / 3), why: 'Bagi dengan π = 22/7 tepat, bukan dengan 3.' }, { v: K * 7 / 11 === Math.floor(K * 7 / 11) && K * 7 / 11 !== ans ? (K * 7) / 11 : null, why: 'Periksa pembagian dengan 22/7: kalikan 7 lalu bagi 22.' }]),
    hints: ['Keliling = π × diameter, jadi diameter = keliling : π.', 'Membagi dengan 22/7 sama dengan mengalikan dengan 7/22.', 'Lihat lingkaran: kelilingnya sekitar 3 kali diameter.', 'Hitung ' + K + ' × 7 : 22' + (tanyaR ? ', lalu bagi 2 untuk jari-jari.' : '.'), contohLain('Contoh: keliling 88 m. Diameter = 88 × 7 : 22 = 28 m.')],
    hintVisual: { type: 'unsurLingkaran', sorot: 'busur', d: '?' },
  };
}

// U43: sudut berpelurus, bertolak belakang, dan sudut sekitar titik
function genU43(): Soal {
  const r = Math.random();
  if (r < 0.4) {
    const x = pick([25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 100, 105, 110, 115, 120, 125, 130, 135, 140, 145, 150]), d0 = pick([0, 10, 15, 20]), tanya = pick([1, 2, 3]);
    const ans = tanya === 2 ? x : 180 - x;
    return {
      node: 'u43', kind: tanya === 2 ? 'tolakBelakang' : 'pelurus', prompt: 'Dua garis lurus berpotongan. Berapa derajat sudut yang bertanda tanya?', visual: { type: 'sudutPotong', arah: [d0, d0 + x], tahu: 0, tanya, nilai: x }, answer: ans,
      choices: susunZ(ans, [{ v: tanya === 2 ? 180 - x : x, why: tanya === 2 ? 'Sudut bertolak belakang besarnya sama, bukan berpelurus.' : 'Sudut ini bersebelahan dengan ' + x + '° pada garis lurus, jadi jumlahnya 180°.' }, { v: 360 - x, why: 'Sudut pada satu garis lurus berjumlah 180°, bukan 360°.' }, { v: x < 90 ? 90 - x : x - 90, why: 'Garis lurus membentuk 180°, bukan 90°.' }]),
      hints: ['Sudut-sudut pada satu sisi garis lurus berjumlah 180°.', 'Sudut yang berhadapan (bertolak belakang) besarnya sama.', 'Lihat garis bantu setengah lingkaran 180°.', tanya === 2 ? 'Sudut bertanda tanya berhadapan dengan sudut ' + x + '°.' : 'Sudut bertanda tanya dan ' + x + '° berdampingan pada satu garis lurus.', contohLain('Contoh: sudut 65°. Sudut di sebelahnya 115°, sudut di seberangnya 65°.')],
      hintVisual: { type: 'sudutPotong', arah: [d0, d0 + x], tahu: 0, tanya, nilai: x, bantu: true },
    };
  }
  if (r < 0.7) {
    const n = ri(3, 4), lurus = n === 3 && Math.random() < 0.4, total = lurus ? 180 : 360;
    let bs: number[] = [];
    do { bs = Array.from({ length: n - 1 }, () => 5 * ri(4, lurus ? 14 : 22)); } while (total - bs.reduce((s, b) => s + b, 0) < 20);
    const ans = total - bs.reduce((s, b) => s + b, 0), i = ri(0, n - 1), besar = [...bs.slice(0, i), ans, ...bs.slice(i)];
    return {
      node: 'u43', kind: lurus ? 'pelurusTiga' : 'sekitarTitik', prompt: lurus ? 'Tiga sudut berdampingan pada garis lurus. Berapa derajat sudut yang bertanda tanya?' : 'Beberapa sudut mengelilingi satu titik. Berapa derajat sudut yang bertanda tanya?', visual: { type: 'sudutTitik', besar, label: besar.map((b, k) => (k === i ? '?' : b + '°')), lurus }, answer: ans,
      choices: susunZ(ans, [{ v: lurus ? 360 - (180 - ans) : 180 - (360 - ans) > 0 ? 180 - (360 - ans) : null, why: lurus ? 'Pada garis lurus jumlahnya 180°, bukan 360°.' : 'Sudut mengelilingi titik berjumlah 360°, bukan 180°.' }, { v: bs.reduce((s, b) => s + b, 0), why: 'Itu jumlah sudut yang diketahui. Kurangkan dari ' + total + '°.' }, { v: ans + 10, why: 'Periksa penjumlahan sudut-sudutnya.' }]),
      hints: [lurus ? 'Sudut-sudut pada garis lurus berjumlah 180°.' : 'Sudut-sudut yang mengelilingi satu titik berjumlah 360°.', 'Jumlahkan dulu sudut yang diketahui.', 'Lihat gambar: semua sudut bersama-sama membentuk ' + (lurus ? 'setengah putaran.' : 'satu putaran penuh.'), 'Sudut yang diketahui berjumlah ' + bs.reduce((s, b) => s + b, 0) + '°. Kurangkan dari ' + total + '°.', contohLain(lurus ? 'Contoh: 50° dan 70° pada garis lurus, sudut ketiga 180 − 120 = 60°.' : 'Contoh: 100°, 80°, dan 95° mengelilingi titik, sudut keempat 360 − 275 = 85°.')],
      hintVisual: { type: 'sudutTitik', besar, label: besar.map((b, k) => (k === i ? '?' : b + '°')), lurus },
    };
  }
  let a = 0, b = 0;
  do { a = ri(1, 5); b = ri(1, 5); } while (180 % (a + b) !== 0 || a === b);
  const x = 180 / (a + b), tanyaSudut = Math.random() < 0.5, ans = tanyaSudut ? Math.max(a, b) * x : x;
  const la = (a === 1 ? '' : a) + 'x°', lb = (b === 1 ? '' : b) + 'x°';
  return {
    node: 'u43', kind: tanyaSudut ? 'pelurusAljabarSudut' : 'pelurusAljabar', prompt: 'Sudut ' + la + ' dan ' + lb + ' berdampingan pada garis lurus. Berapa ' + (tanyaSudut ? 'derajat sudut yang lebih besar' : 'nilai x') + '?', visual: { type: 'sudutTitik', besar: [a * x, b * x], label: [la, lb], lurus: true }, answer: ans,
    choices: susunZ(ans, [{ v: tanyaSudut ? x : Math.max(a, b) * x, why: tanyaSudut ? 'Itu nilai x. Sudutnya ' + Math.max(a, b) + ' × x.' : 'Itu besar sudutnya. Yang ditanya nilai x.' }, { v: 360 / (a + b) === Math.floor(360 / (a + b)) ? (tanyaSudut ? (Math.max(a, b) * 360) / (a + b) : 360 / (a + b)) : null, why: 'Sudut pada garis lurus berjumlah 180°, bukan 360°.' }, { v: tanyaSudut ? Math.min(a, b) * x : 180 - (a + b), why: tanyaSudut ? 'Itu sudut yang lebih kecil.' : 'Jumlah ' + la + ' dan ' + lb + ' adalah ' + (a + b) + 'x, bukan ' + (a + b) + ' + x.' }]),
    hints: ['Sudut-sudut pada garis lurus berjumlah 180°.', 'Tulis persamaannya: ' + la.replace('°', '') + ' + ' + lb.replace('°', '') + ' = 180.', 'Kumpulkan suku x: ' + (a + b) + 'x = 180.', 'Bagi 180 dengan ' + (a + b) + (tanyaSudut ? ', lalu kalikan dengan ' + Math.max(a, b) + '.' : '.'), contohLain('Contoh: 2x° dan 3x° pada garis lurus. 5x = 180, jadi x = 36 dan sudutnya 72° dan 108°.')],
    hintVisual: { type: 'sudutTitik', besar: [a * x, b * x], label: [la, lb], lurus: true },
  };
}

// U44: sudut pada dua garis sejajar yang dipotong garis lain
/** Posisi sudut 0 sampai 7: di perpotongan atas (0 kiri atas, 1 kanan atas, 2 kiri bawah, 3 kanan bawah) lalu perpotongan bawah (4 sampai 7).
    Garis potong naik ke kanan dengan sudut lancip a: posisi 1, 2, 5, 6 bernilai a; posisi 0, 3, 4, 7 bernilai 180 − a. */
export const sudutSejajar = (a: number, pos: number) => ([1, 2, 5, 6].includes(pos) ? a : 180 - a);
export const HUBUNGAN: Record<string, [number, number][]> = {
  sehadap: [[0, 4], [1, 5], [2, 6], [3, 7]],
  'dalam berseberangan': [[2, 5], [3, 4]],
  'luar berseberangan': [[0, 7], [1, 6]],
  'dalam sepihak': [[2, 4], [3, 5]],
  'bertolak belakang': [[0, 3], [1, 2], [4, 7], [5, 6]],
};
export const namaHubungan = (p: number, q: number) => Object.entries(HUBUNGAN).find(([, ps]) => ps.some(([a, b]) => (a === p && b === q) || (a === q && b === p)))?.[0] ?? null;
function genU44(): Soal {
  const a = 5 * ri(8, 15);
  const semua = Object.values(HUBUNGAN).flat();
  const [p, q] = shuffle(pick(semua));
  if (Math.random() < 0.55) {
    const ans = sudutSejajar(a, q), nilai = sudutSejajar(a, p), nm = namaHubungan(p, q)!;
    return {
      node: 'u44', kind: 'sejajarHitung', prompt: 'Dua garis sejajar dipotong sebuah garis. Sudut ' + (p + 1) + ' besarnya ' + nilai + '°. Berapa derajat sudut ' + (q + 1) + '?', visual: { type: 'sejajar', a, tanda: [{ pos: p, label: nilai + '°' }, { pos: q, label: '?', tanya: true }] }, answer: ans,
      choices: susunZ(ans, [{ v: 180 - ans, why: ans === nilai ? 'Kedua sudut ini sama besar (' + nm + '), bukan berjumlah 180°.' : 'Kedua sudut ini ' + nm + ', jumlahnya 180°.' }, { v: 360 - nilai, why: 'Sudut di satu titik potong pada garis lurus berjumlah 180°.' }, { v: Math.abs(90 - nilai), why: 'Tidak ada sudut siku-siku di gambar ini.' }]),
      hints: ['Pada dua garis sejajar, sudut sehadap, dalam berseberangan, dan luar berseberangan sama besar. Sudut dalam sepihak berjumlah 180°.', 'Cari hubungan sudut ' + (p + 1) + ' dan sudut ' + (q + 1) + ': apakah posisinya sama, berseberangan, atau sepihak?', 'Lihat gambar: semua sudut lancip sama besar, semua sudut tumpul sama besar.', 'Sudut ' + (q + 1) + ' itu lancip atau tumpul? Bandingkan dengan sudut ' + (p + 1) + '.', contohLain('Contoh: sudut lancip 70°, maka setiap sudut tumpul di gambar 110°.')],
      hintVisual: { type: 'sejajar', a, tanda: [{ pos: p, label: nilai + '°' }, { pos: q, label: '?', tanya: true }], nomor: true },
    };
  }
  const ans = namaHubungan(p, q)!;
  const des: Record<string, string> = { sehadap: 'Keduanya menempati posisi yang sama di dua titik potong yang berbeda.', 'dalam berseberangan': 'Keduanya di antara dua garis sejajar, di sisi yang berlawanan dari garis potong.', 'luar berseberangan': 'Keduanya di luar dua garis sejajar, di sisi yang berlawanan dari garis potong.', 'dalam sepihak': 'Keduanya di antara dua garis sejajar, di sisi yang sama dari garis potong.', 'bertolak belakang': 'Keduanya di titik potong yang sama dan saling berhadapan.' };
  const lain = shuffle(Object.keys(HUBUNGAN).filter((k) => k !== ans)).slice(0, 3);
  return {
    node: 'u44', kind: 'namaHubungan', prompt: 'Sudut ' + (p + 1) + ' dan sudut ' + (q + 1) + ' disebut pasangan sudut apa?', visual: { type: 'sejajar', a, tanda: [{ pos: p, label: String(p + 1) }, { pos: q, label: String(q + 1), tanya: true }] }, answer: ans,
    choices: susunP({ v: ans, label: besar1(ans), why: null }, lain.map((k) => ({ v: k, label: besar1(k), why: besar1(k) + ': ' + des[k].charAt(0).toLowerCase() + des[k].slice(1) }))),
    hints: ['Periksa dua hal: apakah kedua sudut di titik potong yang sama, dan di mana letaknya.', 'Dalam berarti di antara dua garis sejajar. Luar berarti di luar keduanya.', 'Lihat gambar dengan semua nomor sudut.', des[ans], contohLain('Contoh: sudut kiri atas di titik potong atas dan sudut kiri atas di titik potong bawah disebut sehadap.')],
    hintVisual: { type: 'sejajar', a, tanda: [{ pos: p, label: String(p + 1) }, { pos: q, label: String(q + 1), tanya: true }], nomor: true },
  };
}

// U45: satuan luas
/** f: banyak satuan kecil dalam satu satuan besar. kali: dari satuan besar ke kecil (dikali f). */
const KONVERSI_LUAS: { dari: string; ke: string; f: number; kali: boolean; maks: number }[] = [
  { dari: 'm²', ke: 'cm²', f: 10000, kali: true, maks: 50 }, { dari: 'cm²', ke: 'm²', f: 10000, kali: false, maks: 50 },
  { dari: 'ha', ke: 'm²', f: 10000, kali: true, maks: 60 }, { dari: 'm²', ke: 'ha', f: 10000, kali: false, maks: 60 },
  { dari: 'cm²', ke: 'mm²', f: 100, kali: true, maks: 900 }, { dari: 'mm²', ke: 'cm²', f: 100, kali: false, maks: 900 }, { dari: 'km²', ke: 'ha', f: 100, kali: true, maks: 90 },
];
function genU45(): Soal {
  const r = Math.random();
  if (r < 0.55) {
    const K = pick(KONVERSI_LUAS), besarKe = K.kali, base = ri(2, K.maks), dari = besarKe ? base : base * K.f, ans = besarKe ? base * K.f : base;
    const linF = Math.sqrt(K.f);
    return {
      node: 'u45', kind: 'konversiLuas', prompt: fmtN(dari) + ' ' + K.dari + ' = ... ' + K.ke, visual: null, answer: ans,
      choices: susunZ(ans, [{ v: besarKe ? base * linF : dari / linF, why: 'Itu aturan satuan panjang. Untuk satuan luas, faktornya dikuadratkan: ' + fmtN(linF) + ' × ' + fmtN(linF) + '.' }, { v: besarKe ? (Number.isInteger(base / K.f) ? base / K.f : null) : dari * K.f <= 10000000 ? dari * K.f : null, why: 'Arahnya terbalik. Dari satuan ' + (besarKe ? 'besar ke kecil, angkanya bertambah.' : 'kecil ke besar, angkanya berkurang.') }, { v: besarKe ? base * K.f * 10 : base * 10, why: 'Periksa banyak angka nolnya.' }]),
      hints: ['Ingat satuan panjangnya dulu: 1 m sama dengan 100 cm, 1 cm sama dengan 10 mm, dan 1 hm sama dengan 100 m.', 'Satuan luas adalah satuan panjang dikuadratkan: 1 m² sama dengan 100 cm × 100 cm.', 'Bayangkan persegi 1 ' + (K.dari.includes('ha') || K.ke.includes('ha') ? 'ha = 100 m × 100 m' : 'm × 1 m') + ' yang dibagi menjadi petak-petak kecil.', '1 ' + (besarKe ? K.dari : K.ke) + ' sama dengan ' + fmtN(K.f) + ' ' + (besarKe ? K.ke : K.dari) + '. ' + (besarKe ? 'Kalikan.' : 'Bagi.'), contohLain('Contoh: 3 m² = 3 × 10.000 cm² = 30.000 cm².')],
      hintVisual: { type: 'balokUkur', p: 10, l: 10, t: 0, satuan: K.ke.includes('mm') || K.dari.includes('mm') ? 'mm' : 'cm', label: true },
    };
  }
  if (r < 0.8) {
    const s = pick([20, 25, 40, 50]), p = ri(2, 8), l = ri(2, 6), n = ((p * 100) / s) * ((l * 100) / s);
    if ((p * 100) % s || (l * 100) % s) return genU45();
    return {
      node: 'u45', kind: 'ubin', prompt: 'Lantai kamar ' + p + ' m × ' + l + ' m ditutup ubin persegi ' + s + ' cm × ' + s + ' cm. Berapa ubin yang diperlukan?', visual: { type: 'balokUkur', p, l, t: 0, satuan: 'm', label: true }, answer: n,
      choices: susunZ(n, [{ v: Number.isInteger((p * l * 100) / s) ? (p * l * 100) / s : null, why: 'Satuan luas: 1 m² = 10.000 cm². Ubah luas lantai ke cm² dulu.' }, { v: Number.isInteger((p * l * 10000) / s) ? (p * l * 10000) / s : null, why: 'Bagi dengan luas satu ubin, yaitu ' + s + ' × ' + s + ' cm².' }, { v: ((p * 100) / s + (l * 100) / s) * 2, why: 'Itu banyak ubin di tepi lantai saja.' }]),
      hints: ['Banyak ubin = luas lantai : luas satu ubin, dengan satuan yang sama.', 'Ubah panjang dan lebar lantai ke cm.', 'Bayangkan berapa ubin sejajar sepanjang ' + p + ' m dan berapa sepanjang ' + l + ' m.', 'Sepanjang ' + p + ' m ada ' + (p * 100) / s + ' ubin, sepanjang ' + l + ' m ada ' + (l * 100) / s + ' ubin. Kalikan.', contohLain('Contoh: lantai 4 m × 3 m dengan ubin 20 cm: 20 × 15 = 300 ubin.')],
      hintVisual: { type: 'balokUkur', p, l, t: 0, satuan: 'm', label: true },
    };
  }
  const ha = ri(1, 9), p = pick([100, 125, 200, 250, 400, 500]), l = (ha * 10000) / p;
  if (!Number.isInteger(l)) return genU45();
  return {
    node: 'u45', kind: 'hektare', prompt: 'Sawah berbentuk persegi panjang ' + p + ' m × ' + l + ' m. Berapa hektare luasnya?', visual: { type: 'balokUkur', p, l, t: 0, satuan: 'm', label: true }, answer: ha,
    choices: susunZ(ha, [{ v: ha * 10000, why: 'Itu dalam m². Ubah ke hektare: 1 ha = 10.000 m².' }, { v: ha * 100, why: '1 ha = 10.000 m², bukan 100 m².' }, { v: ha * 10 <= 1000 ? ha * 10 : null, why: 'Periksa: 1 ha = 10.000 m².' }]),
    hints: ['Hitung luasnya dalam m² dulu.', 'Luas persegi panjang = panjang × lebar.', '1 ha adalah persegi 100 m × 100 m, yaitu 10.000 m².', 'Luasnya ' + fmtN(p * l) + ' m². Bagi dengan 10.000.', contohLain('Contoh: 250 m × 80 m = 20.000 m² = 2 ha.')],
    hintVisual: { type: 'balokUkur', p: 100, l: 100, t: 0, satuan: 'm', label: true },
  };
}

// Bonus Cambridge: volume kubus dan balok (7Gg.07)
function genU4V(): Soal {
  const r = Math.random();
  if (r < 0.35) {
    const p = ri(2, 5), l = ri(2, 3), t = ri(2, 4), ans = p * l * t;
    return {
      node: 'u4v', kind: 'volKubusSatuan', prompt: 'Balok ini tersusun dari kubus satuan tanpa rongga. Berapa banyak kubus satuannya?', visual: { type: 'kubus', p, l, t }, answer: ans,
      choices: susunZ(ans, [{ v: p * l + l * t + p * t, why: 'Kubus yang tersembunyi di dalam juga dihitung.' }, { v: p * t + (l - 1) * t + (p - 1) * (l - 1), why: 'Itu kubus yang terlihat saja.' }, { v: p + l + t, why: 'Volume = panjang × lebar × tinggi.' }]),
      hints: ['Hitung per lapisan.', 'Satu lapisan berisi panjang × lebar kubus.', 'Lihat balok yang dipisah per lapisan.', 'Satu lapisan ' + p + ' × ' + l + ' kubus, dan ada ' + t + ' lapisan.', contohLain('Contoh: 4 × 3 kubus per lapisan, 2 lapisan: 24 kubus.')],
      hintVisual: { type: 'kubus', p, l, t, bantu: true },
    };
  }
  if (r < 0.75) {
    const p = ri(3, 15), l = ri(2, 10), t = ri(2, 12), ans = p * l * t;
    return {
      node: 'u4v', kind: 'volBalok', prompt: 'Sebuah kotak berbentuk balok berukuran ' + p + ' cm × ' + l + ' cm × ' + t + ' cm. Berapa cm³ volumenya?', visual: { type: 'balokUkur', p, l, t, satuan: 'cm', label: true }, answer: ans,
      choices: susunZ(ans, [{ v: 2 * (p * l + p * t + l * t), why: 'Itu luas permukaannya. Volume = p × l × t.' }, { v: p * l, why: 'Itu luas alasnya. Kalikan juga dengan tingginya.' }, { v: p + l + t, why: 'Volume = panjang × lebar × tinggi, bukan dijumlah.' }]),
      hints: ['Volume adalah banyak kubus satuan 1 cm³ yang muat di dalam balok.', 'Volume balok = panjang × lebar × tinggi.', 'Lihat balok dengan ukurannya.', 'Hitung ' + p + ' × ' + l + ' dulu, lalu kalikan ' + t + '.', contohLain('Contoh: 5 cm × 4 cm × 3 cm = 60 cm³.')],
      hintVisual: { type: 'balokUkur', p, l, t, satuan: 'cm', label: true },
    };
  }
  const s = ri(2, 12), V = s ** 3;
  return {
    node: 'u4v', kind: 'rusukKubus', prompt: 'Volume sebuah kubus ' + fmtN(V) + ' cm³. Berapa cm panjang rusuknya?', visual: { type: 'balokUkur', p: s, l: s, t: s, satuan: 'cm' }, answer: s,
    choices: susunZ(s, [{ v: Number.isInteger(V / 3) ? V / 3 : null, why: 'Rusuk bukan volume dibagi 3. Cari bilangan yang dipangkatkan tiga hasilnya ' + fmtN(V) + '.' }, { v: Number.isInteger(V / 6) ? V / 6 : null, why: 'Kubus punya 6 sisi, tetapi itu untuk luas permukaan.' }, { v: s + 1, why: 'Periksa: ' + (s + 1) + '³ = ' + fmtN((s + 1) ** 3) + '.' }]),
    hints: ['Volume kubus = rusuk × rusuk × rusuk.', 'Cari bilangan yang dipangkatkan tiga hasilnya ' + fmtN(V) + '.', 'Tulis bilangan kubik: 8, 27, 64, 125, 216, 343, 512, 729, 1.000, ...', 'Rusuknya ∛' + fmtN(V) + '. Coba tebak, lalu periksa.', contohLain('Contoh: volume 343 cm³, rusuknya 7 cm karena 7 × 7 × 7 = 343.')],
    hintVisual: { type: 'mesin', langkah: ['× ?', '× ?'], masuk: '?', keluar: fmtN(V) },
  };
}

// Bonus Cambridge: luas permukaan kubus dan balok (7Gg.09)
function genU4S(): Soal {
  if (Math.random() < 0.6) {
    const p = ri(3, 12), l = ri(2, 10), t = ri(2, 10), ans = 2 * (p * l + p * t + l * t);
    if (p === l && l === t) return genU4S();
    return {
      node: 'u4s', kind: 'lpBalok', prompt: 'Kotak tertutup berbentuk balok ' + p + ' cm × ' + l + ' cm × ' + t + ' cm akan dibungkus kertas tanpa tumpang tindih. Berapa cm² kertas yang diperlukan?', visual: { type: 'balokUkur', p, l, t, satuan: 'cm', label: true }, answer: ans,
      choices: susunZ(ans, [{ v: p * l * t, why: 'Itu volumenya. Luas permukaan = jumlah luas keenam sisi.' }, { v: p * l + p * t + l * t, why: 'Setiap sisi punya pasangan yang sama besar, jadi dikali 2.' }, { v: 6 * p * l, why: 'Sisi-sisi balok tidak semuanya sama besar.' }]),
      hints: ['Luas permukaan adalah jumlah luas semua sisi.', 'Balok punya 3 pasang sisi: atas-bawah, depan-belakang, kiri-kanan.', 'Bayangkan jaring-jaring balok yang dibuka.', 'Hitung ' + p + ' × ' + l + ', ' + p + ' × ' + t + ', dan ' + l + ' × ' + t + '. Jumlahkan, lalu kalikan 2.', contohLain('Contoh: balok 5 × 4 × 3: 2 × (20 + 15 + 12) = 94 cm².')],
      hintVisual: { type: 'jaringBalok', p, l, t, satuan: 'cm' },
    };
  }
  const s = ri(2, 15), ans = 6 * s * s;
  return {
    node: 'u4s', kind: 'lpKubus', prompt: 'Rusuk sebuah kubus ' + s + ' cm. Berapa cm² luas permukaannya?', visual: { type: 'balokUkur', p: s, l: s, t: s, satuan: 'cm', label: true }, answer: ans,
    choices: susunZ(ans, [{ v: s ** 3, why: 'Itu volumenya.' }, { v: 4 * s * s, why: 'Kubus punya 6 sisi, bukan 4.' }, { v: 6 * s, why: 'Luas satu sisi = rusuk × rusuk.' }]),
    hints: ['Kubus punya 6 sisi berbentuk persegi yang sama besar.', 'Luas satu sisi = rusuk × rusuk.', 'Bayangkan jaring-jaring kubus: 6 persegi.', 'Satu sisi ' + s + ' × ' + s + ' cm². Kalikan dengan 6.', contohLain('Contoh: rusuk 5 cm, luas permukaan 6 × 25 = 150 cm².')],
    hintVisual: { type: 'jaringBalok', p: s, l: s, t: s, satuan: 'cm' },
  };
}

// =====================================================================
// Zona Geometri
// =====================================================================
export const NAMA_SEGI: Record<number, string> = { 3: 'segitiga', 4: 'segi empat', 5: 'segi lima', 6: 'segi enam', 7: 'segi tujuh', 8: 'segi delapan', 9: 'segi sembilan', 10: 'segi sepuluh', 11: 'segi sebelas', 12: 'segi dua belas' };
/** Titik sudut segi-n beraturan, satu sisi mendatar di bawah. */
export function segiBeraturan(n: number, R = 10): Titik[] {
  const mulai = -Math.PI / 2 - Math.PI / n;
  return Array.from({ length: n }, (_, i) => { const t = mulai + (2 * Math.PI * i) / n; return [Math.round(R * Math.cos(t) * 1000) / 1000, Math.round(R * Math.sin(t) * 1000) / 1000]; });
}
// G41: segi banyak beraturan
function genG41(): Soal {
  const r = Math.random();
  if (r < 0.35) {
    const n = pick([5, 6, 7, 8, 9, 10, 12]), ans = NAMA_SEGI[n];
    const lain = shuffle([5, 6, 7, 8, 9, 10, 12].filter((k) => k !== n)).sort((a, b) => Math.abs(a - n) - Math.abs(b - n)).slice(0, 3);
    return {
      node: 'g41', kind: 'namaSegi', prompt: 'Bangun datar beraturan ini disebut apa?', visual: { type: 'poligon', titik: segiBeraturan(n), tandai: true }, answer: n,
      choices: susunP({ v: n, label: besar1(ans) + ' beraturan', why: null }, lain.map((k) => ({ v: k, label: besar1(NAMA_SEGI[k]) + ' beraturan', why: besar1(NAMA_SEGI[k]) + ' punya ' + k + ' sisi. Hitung sisinya lagi.' }))),
      hints: ['Nama segi banyak ditentukan oleh banyak sisinya.', 'Hitung sisinya satu per satu. Beri tanda pada sisi yang sudah dihitung.', 'Lihat gambar: setiap sisi diberi garis kecil yang sama, tanda sisinya sama panjang.', 'Mulai dari sisi bawah, lalu berputar searah jarum jam.', contohLain('Contoh: bangun dengan 8 sisi sama panjang dan 8 sudut sama besar disebut segi delapan beraturan.')],
      hintVisual: { type: 'poligon', titik: segiBeraturan(n), tandai: true },
    };
  }
  if (r < 0.65) {
    const n = pick([3, 4, 5, 6, 8, 9, 10]), lipat = Math.random() < 0.5, ans = n;
    return {
      node: 'g41', kind: lipat ? 'simetriLipatSegi' : 'simetriPutarSegi', prompt: (lipat ? 'Berapa banyak sumbu simetri lipat ' : 'Berapa tingkat simetri putar ') + NAMA_SEGI[n] + ' beraturan?', visual: { type: 'poligon', titik: segiBeraturan(n), tandai: true }, answer: ans,
      choices: susunZ(ans, [{ v: Number.isInteger(n / 2) ? n / 2 : n + 1, why: 'Pada segi banyak beraturan, ' + (lipat ? 'setiap titik sudut dilalui sumbu simetri.' : 'bangun kembali ke posisinya setiap diputar 360° : n.') }, { v: 2 * n, why: 'Periksa lagi: setiap sumbu terhitung sekali.' }, { v: n - 1, why: 'Hitung lagi semuanya.' }]),
      hints: [lipat ? 'Sumbu simetri lipat membagi bangun menjadi dua bagian yang sama persis bila dilipat.' : 'Tingkat simetri putar adalah berapa kali bangun menempati posisinya sendiri dalam satu putaran penuh.', 'Segi banyak beraturan punya sisi sama panjang dan sudut sama besar.', 'Lihat bangunnya. Tarik garis dari setiap titik sudut ke tengah.', lipat ? 'Pada segi banyak beraturan, banyak sumbu simetri sama dengan banyak sisinya.' : 'Pada segi banyak beraturan, tingkat simetri putar sama dengan banyak sisinya.', contohLain('Contoh: persegi punya 4 sumbu simetri dan simetri putar tingkat 4.')],
      hintVisual: { type: 'poligon', titik: segiBeraturan(n), tandai: true },
    };
  }
  const n = pick([3, 4, 5, 6, 8, 9, 10, 12]), ans = 360 / n;
  return {
    node: 'g41', kind: 'sudutLuar', prompt: 'Berapa derajat besar satu sudut luar ' + NAMA_SEGI[n] + ' beraturan?', visual: { type: 'poligon', titik: segiBeraturan(n), tandai: true }, answer: ans,
    choices: susunZ(ans, [{ v: 180 - ans, why: 'Itu sudut dalamnya. Sudut luar = 180° − sudut dalam.' }, { v: Number.isInteger(180 / n) ? 180 / n : null, why: 'Jumlah semua sudut luar segi banyak adalah 360°, bukan 180°.' }, { v: (n - 2) * 180, why: 'Itu jumlah sudut dalamnya.' }]),
    hints: ['Sudut luar dibentuk oleh satu sisi dan perpanjangan sisi di sebelahnya.', 'Jika kamu berjalan mengelilingi segi banyak, kamu berbelok satu putaran penuh: semua sudut luar berjumlah 360°.', 'Lihat bangunnya: ada ' + n + ' sudut luar yang sama besar.', 'Bagi 360° dengan ' + n + '.', contohLain('Contoh: segi lima beraturan, sudut luarnya 360° : 5 = 72°.')],
    hintVisual: { type: 'segiGaris', titik: segiBeraturan(n), mode: 'luar' },
  };
}

/** Segi banyak cembung dengan sudut dalam tertentu (dalam derajat, urut berlawanan jarum jam). Null bila gagal. */
export function segiDariSudut(sudut: number[]): Titik[] | null {
  const n = sudut.length;
  for (let coba = 0; coba < 60; coba++) {
    const L = Array.from({ length: n - 2 }, () => 3 + Math.random() * 5);
    let arah = 0;
    const u: Titik[] = [];
    for (let i = 0; i < n; i++) { u.push([Math.cos((arah * Math.PI) / 180), Math.sin((arah * Math.PI) / 180)]); arah += 180 - sudut[(i + 1) % n]; }
    // Selesaikan dua panjang terakhir supaya bangun tertutup.
    let sx = 0, sy = 0;
    for (let i = 0; i < n - 2; i++) { sx += L[i] * u[i][0]; sy += L[i] * u[i][1]; }
    const [a, b] = [u[n - 2], u[n - 1]], det = a[0] * b[1] - a[1] * b[0];
    if (Math.abs(det) < 1e-6) continue;
    const p = (-sx * b[1] + sy * b[0]) / det, q = (-a[0] * sy + a[1] * sx) / det;
    if (p < 2 || q < 2 || p > 12 || q > 12) continue;
    const all = [...L, p, q], titik: Titik[] = [[0, 0]];
    for (let i = 0; i < n - 1; i++) titik.push([titik[i][0] + all[i] * u[i][0], titik[i][1] + all[i] * u[i][1]]);
    // titik[i+1] berada di ujung sisi i; sudut di titik[k] adalah sudut[k]
    return titik.map((t) => [Math.round(t[0] * 100) / 100, Math.round(t[1] * 100) / 100]);
  }
  return null;
}
// G42: jumlah sudut segiempat dan segi banyak
function genG42(): Soal {
  const r = Math.random();
  if (r < 0.45) {
    const n = Math.random() < 0.7 ? 4 : 5, total = (n - 2) * 180;
    let sd: number[] = [];
    for (;;) {
      sd = Array.from({ length: n - 1 }, () => 5 * ri(n === 4 ? 12 : 18, n === 4 ? 30 : 32));
      const sisa = total - sd.reduce((s, x) => s + x, 0);
      if (sisa >= 50 && sisa <= 170) { sd.push(sisa); break; }
    }
    sd = shuffle(sd);
    const i = ri(0, n - 1), ans = sd[i], titik = segiDariSudut(sd);
    if (!titik) return genG42();
    const label = sd.map((x, k) => (k === i ? '?' : x + '°'));
    return {
      node: 'g42', kind: n === 4 ? 'sudutSegiempat' : 'sudutSegilima', prompt: 'Berapa derajat sudut yang bertanda tanya pada ' + (n === 4 ? 'segi empat' : 'segi lima') + ' ini?', visual: { type: 'sudutSegi', titik, label }, answer: ans,
      choices: susunZ(ans, [{ v: (n === 4 ? 180 : 360) - (total - ans) > 0 ? (n === 4 ? 180 : 360) - (total - ans) : null, why: 'Jumlah sudut ' + (n === 4 ? 'segi empat 360°' : 'segi lima 540°') + '.' }, { v: total - ans, why: 'Itu jumlah sudut yang diketahui. Kurangkan dari ' + total + '°.' }, { v: ans + 10, why: 'Periksa penjumlahan sudut-sudutnya.' }, { v: ans - 20, why: 'Periksa penjumlahan sudut-sudutnya.' }]),
      hints: ['Jumlah sudut dalam ' + (n === 4 ? 'segi empat 360°.' : 'segi lima 540°.'), n === 4 ? 'Segi empat bisa dibagi menjadi 2 segitiga, masing-masing 180°.' : 'Segi lima bisa dibagi menjadi 3 segitiga, masing-masing 180°.', 'Lihat bangunnya dengan semua sudut yang diketahui.', 'Sudut yang diketahui berjumlah ' + (total - ans) + '°. Kurangkan dari ' + total + '°.', contohLain('Contoh: segi empat dengan sudut 90°, 85°, dan 100°. Sudut keempat 360 − 275 = 85°.')],
      hintVisual: { type: 'sudutSegi', titik, label },
    };
  }
  if (r < 0.75) {
    const n = ri(5, 12), ans = (n - 2) * 180;
    return {
      node: 'g42', kind: 'jumlahSudutSegi', prompt: 'Berapa derajat jumlah semua sudut dalam ' + (NAMA_SEGI[n] ?? 'segi ' + n) + '?', visual: { type: 'poligon', titik: segiBeraturan(n) }, answer: ans,
      choices: susunZ(ans, [{ v: n * 180, why: 'Segi-' + n + ' bisa dibagi menjadi ' + (n - 2) + ' segitiga dari satu titik sudut, bukan ' + n + '.' }, { v: 360, why: '360° hanya untuk segi empat.' }, { v: (n - 1) * 180, why: 'Dari satu titik sudut, terbentuk ' + (n - 2) + ' segitiga.' }]),
      hints: ['Bagi segi banyak menjadi segitiga dengan menarik diagonal dari satu titik sudut.', 'Setiap segitiga punya jumlah sudut 180°.', 'Lihat segi banyak dan tarik diagonal dari satu titik sudut.', 'Segi-' + n + ' terbagi menjadi ' + (n - 2) + ' segitiga.', contohLain('Contoh: segi enam terbagi menjadi 4 segitiga, jadi jumlah sudutnya 4 × 180 = 720°.')],
      hintVisual: { type: 'segiGaris', titik: segiBeraturan(n), mode: 'diagonal' },
    };
  }
  const n = pick([5, 6, 8, 9, 10, 12]), ans = ((n - 2) * 180) / n;
  return {
    node: 'g42', kind: 'sudutDalamBeraturan', prompt: 'Berapa derajat satu sudut dalam ' + NAMA_SEGI[n] + ' beraturan?', visual: { type: 'poligon', titik: segiBeraturan(n), tandai: true }, answer: ans,
    choices: susunZ(ans, [{ v: 360 / n, why: 'Itu sudut luarnya. Sudut dalam = 180° − sudut luar.' }, { v: (n - 2) * 180, why: 'Itu jumlah semua sudut dalamnya. Bagi dengan ' + n + '.' }, { v: Number.isInteger((n * 180) / n) ? 180 - Math.round(180 / n) : null, why: 'Periksa: jumlah sudut dalam segi-' + n + ' adalah ' + (n - 2) + ' × 180°.' }]),
    hints: ['Semua sudut dalam segi banyak beraturan sama besar.', 'Hitung jumlah semua sudut dalamnya dulu: (n − 2) × 180°.', 'Lihat bangunnya: ada ' + n + ' sudut yang sama besar.', 'Jumlahnya ' + (n - 2) * 180 + '°. Bagi dengan ' + n + '.', contohLain('Contoh: segi enam beraturan. Jumlah sudut 720°, satu sudut 120°.')],
    hintVisual: { type: 'segiGaris', titik: segiBeraturan(n), mode: 'diagonal' },
  };
}

// G43: bidang Kartesius dan jarak dua titik
const HURUF_TITIK = ['A', 'B', 'C', 'D', 'P', 'Q', 'R', 'S'];
export const koordL = (x: number, y: number) => '(' + Z(x) + ', ' + Z(y) + ')';
function genG43(): Soal {
  const r = Math.random();
  if (r < 0.35) {
    const titik: { n: string; x: number; y: number }[] = [], pakai = new Set<string>();
    for (const n of shuffle(HURUF_TITIK).slice(0, 3)) {
      let x = 0, y = 0;
      do { x = nonNol(-6, 6); y = nonNol(-6, 6); } while (pakai.has(x + ',' + y) || pakai.has(y + ',' + x));
      pakai.add(x + ',' + y); titik.push({ n, x, y });
    }
    const t = titik[0], ans = koordL(t.x, t.y);
    return {
      node: 'g43', kind: 'koordTitik', prompt: 'Berapa koordinat titik ' + t.n + '?', visual: { type: 'koord4', titik, maks: 6 }, answer: ans,
      choices: susunP({ v: ans, why: null }, [{ v: koordL(t.y, t.x), why: 'Urutannya tertukar. Tulis x (mendatar) dulu, baru y (tegak).' }, { v: koordL(-t.x, t.y), why: 'Tanda x salah. Di kiri sumbu y, x negatif.' }, { v: koordL(t.x, -t.y), why: 'Tanda y salah. Di bawah sumbu x, y negatif.' }, { v: koordL(-t.x, -t.y), why: 'Kedua tandanya salah.' }]),
      hints: ['Koordinat ditulis (x, y): mendatar dulu, lalu tegak.', 'Ke kanan dari titik asal x positif, ke kiri negatif. Ke atas y positif, ke bawah negatif.', 'Lihat bidang Kartesius dengan angka di kedua sumbu.', 'Dari titik ' + t.n + ', tarik garis tegak ke sumbu x dan garis mendatar ke sumbu y.', contohLain('Contoh: 4 satuan ke kiri dan 3 satuan ke bawah dari titik asal ditulis (−4, −3).')],
      hintVisual: { type: 'koord4', titik: [t], maks: 6 },
    };
  }
  if (r < 0.7) {
    const tegak = Math.random() < 0.5, c = nonNol(-5, 5);
    let a = 0, b = 0;
    do { a = ri(-6, 6); b = ri(-6, 6); } while (Math.abs(a - b) < 3 || (a > 0 && b > 0) || (a < 0 && b < 0));
    const A = tegak ? [c, a] : [a, c], B = tegak ? [c, b] : [b, c], ans = Math.abs(a - b);
    return {
      node: 'g43', kind: 'jarakSejajar', prompt: 'Berapa satuan jarak titik A' + koordL(A[0], A[1]) + ' ke titik B' + koordL(B[0], B[1]) + '?', visual: { type: 'koord4', titik: [{ n: 'A', x: A[0], y: A[1] }, { n: 'B', x: B[0], y: B[1] }], maks: 6 }, answer: ans,
      choices: susunZ(ans, [{ v: Math.abs(Math.abs(a) - Math.abs(b)) !== ans ? Math.abs(Math.abs(a) - Math.abs(b)) : null, why: 'Titik-titiknya ada di sisi yang berbeda dari sumbu, jadi jaraknya dijumlah: ' + Math.abs(a) + ' + ' + Math.abs(b) + '.' }, { v: Math.abs(a - b) + Math.abs(c), why: 'Koordinat yang sama tidak ikut dihitung. Hitung selisih koordinat yang berbeda saja.' }, { v: ans + 1, why: 'Hitung langkahnya, bukan banyak titik pada garis.' }]),
      hints: ['Kedua titik punya koordinat ' + (tegak ? 'x' : 'y') + ' yang sama, jadi segaris ' + (tegak ? 'tegak' : 'mendatar') + '.', 'Jaraknya adalah selisih koordinat ' + (tegak ? 'y' : 'x') + '.', 'Lihat kedua titik di bidang Kartesius dan hitung langkah di antaranya.', 'Hitung ' + Z(Math.max(a, b)) + ' − ' + par(Math.min(a, b)) + '.', contohLain('Contoh: A(−3, 2) dan B(4, 2) berjarak 4 − (−3) = 7 satuan.')],
      hintVisual: { type: 'koord4', titik: [{ n: 'A', x: A[0], y: A[1] }, { n: 'B', x: B[0], y: B[1] }], maks: 6 },
    };
  }
  const x = ri(-4, 4), y = ri(-4, 4), dx = nonNol(-5, 5), dy = nonNol(-5, 5), nx = x + dx, ny = y + dy;
  if (Math.abs(nx) > 6 || Math.abs(ny) > 6) return genG43();
  const arahX = (dx > 0 ? 'kanan' : 'kiri'), arahY = (dy > 0 ? 'atas' : 'bawah'), ans = koordL(nx, ny);
  return {
    node: 'g43', kind: 'geserTitik', prompt: 'Dari titik ' + koordL(x, y) + ', bergerak ' + Math.abs(dx) + ' satuan ke ' + arahX + ' dan ' + Math.abs(dy) + ' satuan ke ' + arahY + '. Di koordinat berapa sekarang?', visual: { type: 'koord4', titik: [{ n: 'P', x, y }], maks: 6 }, answer: ans,
    choices: susunP({ v: ans, why: null }, [{ v: koordL(x - dx, y + dy), why: 'Ke ' + arahX + ' berarti x ' + (dx > 0 ? 'bertambah' : 'berkurang') + '.' }, { v: koordL(x + dx, y - dy), why: 'Ke ' + arahY + ' berarti y ' + (dy > 0 ? 'bertambah' : 'berkurang') + '.' }, { v: koordL(x + dy, y + dx), why: 'Gerak ke kanan-kiri mengubah x, gerak ke atas-bawah mengubah y.' }, { v: koordL(dx, dy), why: 'Mulai dari titik ' + koordL(x, y) + ', bukan dari titik asal.' }]),
    hints: ['Gerak ke kanan atau kiri mengubah x. Gerak ke atas atau bawah mengubah y.', 'Ke kanan dan ke atas berarti ditambah. Ke kiri dan ke bawah berarti dikurangi.', 'Lihat titik P di bidang Kartesius, lalu melangkah.', 'x baru = ' + Z(x) + (dx > 0 ? ' + ' : ' − ') + Math.abs(dx) + ', y baru = ' + Z(y) + (dy > 0 ? ' + ' : ' − ') + Math.abs(dy) + '.', contohLain('Contoh: dari (−2, 3) bergerak 5 ke kanan dan 4 ke bawah, sampai di (3, −1).')],
    hintVisual: { type: 'koord4', titik: [{ n: 'P', x, y }], maks: 6 },
  };
}

// G44: simetri lipat, simetri putar, dan kekongruenan
export const BANGUN_SIMETRI: Record<string, { nama: string; titik: Titik[]; lipat: number; putar: number }> = {
  persegi: { nama: 'persegi', titik: [[0, 0], [4, 0], [4, 4], [0, 4]], lipat: 4, putar: 4 },
  persegiPanjang: { nama: 'persegi panjang', titik: [[0, 0], [6, 0], [6, 3], [0, 3]], lipat: 2, putar: 2 },
  belahKetupat: { nama: 'belah ketupat', titik: [[0, 3], [2.5, 0], [5, 3], [2.5, 6]], lipat: 2, putar: 2 },
  jajarGenjang: { nama: 'jajar genjang', titik: [[0, 0], [5, 0], [7, 3], [2, 3]], lipat: 0, putar: 2 },
  layang: { nama: 'layang-layang', titik: [[0, 4], [2.5, 0], [5, 4], [2.5, 6]], lipat: 1, putar: 1 },
  trapesium: { nama: 'trapesium sama kaki', titik: [[0, 0], [7, 0], [5, 3], [2, 3]], lipat: 1, putar: 1 },
  segitigaSS: { nama: 'segitiga sama sisi', titik: [[0, 0], [6, 0], [3, 5.196]], lipat: 3, putar: 3 },
  segitigaSK: { nama: 'segitiga sama kaki', titik: [[0, 0], [4, 0], [2, 6]], lipat: 1, putar: 1 },
};
function genG44(): Soal {
  const r = Math.random();
  if (r < 0.5) {
    const k = pick(Object.keys(BANGUN_SIMETRI)), B = BANGUN_SIMETRI[k], lipat = Math.random() < 0.5, ans = lipat ? B.lipat : B.putar;
    return {
      node: 'g44', kind: lipat ? 'simetriLipat' : 'simetriPutar', prompt: (lipat ? 'Berapa banyak sumbu simetri lipat ' : 'Berapa tingkat simetri putar ') + B.nama + '?', visual: { type: 'poligon', titik: B.titik, tandai: true }, answer: ans,
      choices: susunZ(ans, [{ v: lipat ? B.putar : B.lipat, why: lipat ? 'Itu tingkat simetri putarnya. Sumbu simetri adalah garis lipatan.' : 'Itu banyak sumbu simetrinya. Simetri putar dihitung dengan memutar.' }, { v: B.titik.length, why: 'Banyak sisi tidak selalu sama dengan ' + (lipat ? 'banyak sumbu simetri.' : 'tingkat simetri putar.') + ' Periksa bangunnya.' }, { v: ans + 1, why: 'Coba lipat atau putar bangun di kepalamu satu per satu.' }, { v: ans === 0 ? 2 : ans - 1, why: 'Coba lipat atau putar bangun di kepalamu satu per satu.' }]),
      hints: [lipat ? 'Sumbu simetri lipat: garis yang membagi bangun menjadi dua bagian yang tepat saling menutupi bila dilipat.' : 'Simetri putar: berapa kali bangun menempati bingkainya sendiri dalam satu putaran penuh. Setiap bangun paling sedikit tingkat 1.', lipat ? 'Coba garis tegak, garis mendatar, dan garis diagonal.' : 'Putar bangun seperempat putaran, setengah putaran, dan seterusnya.', 'Lihat bangunnya. Tanda garis kecil menunjukkan sisi yang sama panjang.', lipat ? 'Periksa setiap garis: apakah kedua belahan tepat sama setelah dilipat?' : 'Hitung berapa posisi yang terlihat sama persis selama satu putaran.', contohLain('Contoh: persegi panjang punya 2 sumbu simetri dan simetri putar tingkat 2.')],
      hintVisual: { type: 'poligon', titik: B.titik, tandai: true },
    };
  }
  // Segitiga kongruen: ABC dan PQR dengan A↔P, B↔Q, C↔R.
  const [a, b, c] = pick([[6, 8, 10], [5, 7, 9], [7, 9, 11], [5, 6, 8], [8, 10, 13], [6, 9, 12], [9, 12, 15]]);
  const A: Titik = [0, 0], B: Titik = [c, 0], cx = (b * b + c * c - a * a) / (2 * c), C: Titik = [cx, Math.sqrt(b * b - cx * cx)];
  // PQR: ABC yang dicerminkan dan diputar
  const putar = (t: Titik): Titik => [-t[1] + 14, -t[0] + 12];
  const P = putar(A), Q = putar(B), R = putar(C);
  const sisi = [['AB', 'PQ', c], ['BC', 'QR', a], ['CA', 'RP', b]] as [string, string, number][];
  const [, tanya, ans] = pick(sisi);
  return {
    node: 'g44', kind: 'kongruen', prompt: 'Segitiga ABC kongruen dengan segitiga PQR (A bersesuaian dengan P, B dengan Q, C dengan R). Berapa cm panjang ' + tanya + '?', visual: { type: 'kongruen', a: [A, B, C], b: [P, Q, R], na: ['A', 'B', 'C'], nb: ['P', 'Q', 'R'], sisiA: [c + ' cm', a + ' cm', b + ' cm'] }, answer: ans,
    choices: susunZ(ans, sisi.filter(([, , x]) => x !== ans).map(([s1, , x]) => ({ v: x, why: s1 + ' bersesuaian dengan sisi lain. Cocokkan huruf demi huruf.' })).concat([{ v: ans + 2, why: 'Bangun yang kongruen punya sisi bersesuaian yang sama panjang.' }])),
    hints: ['Bangun yang kongruen sama bentuk dan sama ukuran, walaupun letaknya diputar atau dibalik.', 'Sisi yang bersesuaian sama panjang.', 'Cocokkan huruf: A dengan P, B dengan Q, C dengan R.', tanya + ' bersesuaian dengan sisi ' + sisi.find((s) => s[1] === tanya)![0] + ' di segitiga ABC.', contohLain('Contoh: jika ABC kongruen dengan PQR dan BC = 9 cm, maka QR = 9 cm.')],
    hintVisual: { type: 'kongruen', a: [A, B, C], b: [P, Q, R], na: ['A', 'B', 'C'], nb: ['P', 'Q', 'R'], sisiA: [c + ' cm', a + ' cm', b + ' cm'] },
  };
}

// Bonus Cambridge: refleksi dan rotasi pada bidang koordinat (7Gp.04, 7Gp.05)
export const cerminSumbu = (t: Titik, sumbu: 'x' | 'y'): Titik => (sumbu === 'x' ? [t[0], -t[1]] : [-t[0], t[1]]);
export const putarO = (t: Titik, derajat: 90 | 180 | -90): Titik => (derajat === 180 ? [-t[0], -t[1]] : derajat === 90 ? [-t[1], t[0]] : [t[1], -t[0]]);
/** Segitiga dengan titik sudut di kuadran I (koordinat 1 sampai maks), tidak terlalu gepeng. */
function segitigaAcak(maks = 5, minLuas = 3): Titik[] {
  for (;;) {
    const t: Titik[] = [[ri(1, maks), ri(1, maks)], [ri(1, maks), ri(1, maks)], [ri(1, maks), ri(1, maks)]];
    const luas2 = Math.abs((t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (t[1][1] - t[0][1]));
    if (luas2 >= minLuas) return t;
  }
}
function genG4R(): Soal {
  const kuadran = pick([[1, 1], [-1, 1], [-1, -1], [1, -1]]), segi = segitigaAcak(5).map(([x, y]) => [x * kuadran[0], y * kuadran[1]] as Titik);
  const i = ri(0, 2), t = segi[i], nama = ['A', 'B', 'C'][i];
  if (Math.random() < 0.5) {
    const sumbu = pick(['x', 'y'] as const), hasil = segi.map((p) => cerminSumbu(p, sumbu)), h = hasil[i], ans = koordL(h[0], h[1]);
    return {
      node: 'g4r', kind: 'refleksiSumbu', prompt: 'Segitiga ABC dicerminkan terhadap sumbu ' + sumbu + '. Titik ' + nama + koordL(t[0], t[1]) + ' menjadi ' + nama + "'. Berapa koordinat " + nama + "'?", visual: { type: 'koordBangun', maks: 6, bangun: [{ titik: segi, label: ['A', 'B', 'C'] }], cermin: sumbu }, answer: ans,
      choices: susunP({ v: ans, why: null }, [{ v: koordL(...(cerminSumbu(t, sumbu === 'x' ? 'y' : 'x') as [number, number])), why: 'Itu pencerminan terhadap sumbu ' + (sumbu === 'x' ? 'y' : 'x') + '.' }, { v: koordL(-t[0], -t[1]), why: 'Itu putaran setengah lingkaran. Pada pencerminan, hanya satu koordinat yang berubah tanda.' }, { v: koordL(t[1], t[0]), why: 'Pencerminan terhadap sumbu tidak menukar x dan y.' }, { v: koordL(t[0], t[1]), why: 'Titiknya harus pindah ke seberang cermin.' }]),
      hints: ['Pencerminan membalik bangun ke seberang garis cermin dengan jarak yang sama.', 'Terhadap sumbu x, titik pindah ke atas-bawah. Terhadap sumbu y, titik pindah ke kiri-kanan.', 'Lihat garis putus-putus dari titik ' + nama + ' ke garis cermin. Bayangannya sejauh itu lagi di seberang garis cermin.', 'Terhadap sumbu ' + sumbu + ', koordinat ' + (sumbu === 'x' ? 'x tetap dan y berubah tanda.' : 'y tetap dan x berubah tanda.'), contohLain('Contoh: (3, −2) dicerminkan terhadap sumbu x menjadi (3, 2).')],
      hintVisual: { type: 'koordBangun', maks: 6, bangun: [{ titik: segi, label: ['A', 'B', 'C'] }], cermin: sumbu, bantu: [{ dari: t, ke: sumbu === 'x' ? [t[0], 0] : [0, t[1]] }] },
    };
  }
  const deg = pick([90, 180, -90] as const), hasil = segi.map((p) => putarO(p, deg)), h = hasil[i], ans = koordL(h[0], h[1]);
  const kata = deg === 180 ? '180°' : '90° ' + (deg === 90 ? 'berlawanan arah jarum jam' : 'searah jarum jam');
  const lain = ([90, 180, -90] as const).filter((d) => d !== deg).map((d) => putarO(t, d));
  return {
    node: 'g4r', kind: 'rotasiO', prompt: 'Segitiga ABC diputar ' + kata + ' dengan pusat titik asal O. Titik ' + nama + koordL(t[0], t[1]) + ' menjadi ' + nama + "'. Berapa koordinat " + nama + "'?", visual: { type: 'koordBangun', maks: 6, bangun: [{ titik: segi, label: ['A', 'B', 'C'] }], pusat: [0, 0] }, answer: ans,
    choices: susunP({ v: ans, why: null }, [...lain.map((p) => ({ v: koordL(p[0], p[1]), why: 'Itu putaran dengan arah atau besar yang lain. Periksa arah putarnya.' })), { v: koordL(t[0], -t[1]), why: 'Itu pencerminan, bukan putaran.' }, { v: koordL(t[1], t[0]), why: 'Pada putaran 90°, x dan y bertukar dan salah satunya berganti tanda.' }]),
    hints: ['Putaran memindahkan setiap titik mengelilingi pusat dengan jarak yang tetap.', deg === 180 ? 'Putaran 180° membawa titik ke seberang pusat.' : 'Putaran 90° membawa titik ke kuadran sebelahnya: ' + (deg === 90 ? 'berlawanan arah jarum jam.' : 'searah jarum jam.'), 'Lihat garis putus-putus dari O ke titik ' + nama + ' dan panahnya. Bayangkan garis itu ikut berputar.', deg === 180 ? 'Pada putaran 180°, kedua koordinat berganti tanda.' : 'Pada putaran 90°, x dan y bertukar tempat, lalu salah satunya berganti tanda. Periksa kuadrannya.', contohLain('Contoh: (2, 3) diputar 90° berlawanan arah jarum jam menjadi (−3, 2).')],
    hintVisual: { type: 'koordBangun', maks: 6, bangun: [{ titik: segi, label: ['A', 'B', 'C'] }], pusat: [0, 0], bantu: [{ dari: [0, 0], ke: t }], putar: deg },
  };
}

// Bonus Cambridge: dilatasi dengan faktor skala bilangan bulat positif (7Gp.06)
function genG4D(): Soal {
  if (Math.random() < 0.5) {
    const k = pick([2, 3]), segi = segitigaAcak(Math.floor(6 / k), k === 3 ? 1 : 2).map(([x, y]) => [x, y] as Titik), i = ri(0, 2), t = segi[i], nama = ['A', 'B', 'C'][i];
    const hasil = segi.map(([x, y]) => [k * x, k * y] as Titik), ans = koordL(k * t[0], k * t[1]);
    return {
      node: 'g4d', kind: 'dilatasiTitik', prompt: 'Segitiga ABC diperbesar dengan faktor skala ' + k + ' dan pusat titik asal O. Titik ' + nama + koordL(t[0], t[1]) + ' menjadi ' + nama + "'. Berapa koordinat " + nama + "'?", visual: { type: 'koordBangun', maks: 6, bangun: [{ titik: segi, label: ['A', 'B', 'C'] }], pusat: [0, 0] }, answer: ans,
      choices: susunP({ v: ans, why: null }, [{ v: koordL(t[0] + k, t[1] + k), why: 'Faktor skala berarti dikali, bukan ditambah.' }, { v: koordL(k * t[0], t[1]), why: 'Kedua koordinat dikali ' + k + '.' }, { v: koordL(t[0], k * t[1]), why: 'Kedua koordinat dikali ' + k + '.' }, { v: koordL(k * t[1], k * t[0]), why: 'Urutan x dan y tidak berubah.' }]),
      hints: ['Diperbesar dengan pusat O berarti jarak setiap titik ke O menjadi ' + k + ' kali.', 'Kalikan kedua koordinat dengan faktor skala.', 'Lihat garis putus-putus dari O ke titik ' + nama + '. Bayangannya ada pada garis yang sama, ' + k + ' kali lebih jauh dari O.', 'Hitung (' + k + ' × ' + par(t[0]) + ', ' + k + ' × ' + par(t[1]) + ').', contohLain('Contoh: (2, 1) diperbesar faktor skala 3 dari O menjadi (6, 3).')],
      hintVisual: { type: 'koordBangun', maks: 6, bangun: [{ titik: segi, label: ['A', 'B', 'C'] }], pusat: [0, 0], bantu: [{ dari: [0, 0], ke: t }] },
    };
  }
  const p = ri(2, 6), l = ri(1, 4), k = ri(2, 4);
  if (p === l) return genG4D();
  const tanyaK = Math.random() < 0.4, ans = tanyaK ? k : k * p;
  return {
    node: 'g4d', kind: tanyaK ? 'faktorSkala' : 'sisiDilatasi', prompt: tanyaK ? 'Persegi panjang ' + p + ' cm × ' + l + ' cm diperbesar menjadi ' + k * p + ' cm × ' + k * l + ' cm. Berapa faktor skalanya?' : 'Persegi panjang ' + p + ' cm × ' + l + ' cm diperbesar dengan faktor skala ' + k + '. Berapa cm panjangnya sekarang?', visual: { type: 'balokUkur', p, l, t: 0, satuan: 'cm', label: true }, answer: ans,
    choices: susunZ(ans, tanyaK ? [{ v: k * p - p, why: 'Faktor skala adalah hasil bagi, bukan selisih.' }, { v: k * k, why: 'Itu perbandingan luasnya.' }, { v: k + 1, why: 'Bagi panjang baru dengan panjang lama.' }] : [{ v: p + k, why: 'Faktor skala berarti dikali, bukan ditambah.' }, { v: k * k * p, why: 'Panjang sisi dikali faktor skala, bukan kuadratnya.' }, { v: k * l, why: 'Itu lebarnya yang baru.' }]),
    hints: ['Pada pembesaran, setiap panjang sisi dikali faktor skala yang sama.', tanyaK ? 'Faktor skala = panjang baru : panjang lama.' : 'Panjang baru = panjang lama × faktor skala.', 'Bayangkan persegi panjang lama dan barunya berdampingan.', tanyaK ? 'Hitung ' + k * p + ' : ' + p + '.' : 'Hitung ' + p + ' × ' + k + '.', contohLain('Contoh: sisi 3 cm diperbesar faktor skala 4 menjadi 12 cm.')],
    hintVisual: { type: 'balokUkur', p, l, t: 0, satuan: 'cm', label: true },
  };
}

// =====================================================================
// Zona Analisis Data dan Peluang
// =====================================================================
const DATA_JENIS: Record<string, string[]> = {
  kategori: ['warna kesukaan siswa', 'jenis kendaraan ke sekolah', 'golongan darah', 'merek sepatu', 'ekstrakurikuler yang diikuti', 'nama provinsi asal'],
  diskrit: ['banyak saudara kandung', 'banyak buku yang dibaca sebulan', 'banyak gol dalam satu pertandingan', 'banyak hewan peliharaan', 'banyak pesan yang diterima sehari'],
  kontinu: ['tinggi badan siswa', 'berat tas sekolah', 'waktu lari 100 meter', 'suhu badan', 'panjang jengkal tangan'],
};
const JENIS_L: Record<string, string> = { kategori: 'Data kategori (bukan angka)', diskrit: 'Data diskrit (dihitung)', kontinu: 'Data kontinu (diukur)' };
const PERTANYAAN_STAT = ['Berapa jam biasanya siswa kelas 7 tidur setiap malam?', 'Olahraga apa yang paling disukai siswa di sekolahku?', 'Berapa banyak buku yang dibaca siswa kelas 7 dalam sebulan?', 'Berapa menit siswa di kelasku menempuh perjalanan ke sekolah?', 'Berapa uang jajan harian siswa di kelasku?'];
const PERTANYAAN_BUKAN = ['Berapa tinggi badan Dina hari ini?', 'Jam berapa sekolah dimulai setiap hari?', 'Berapa banyak hari dalam satu minggu?', 'Siapa nama kepala sekolahku?', 'Berapa harga satu pensil di koperasi hari ini?', 'Kapan ulang tahun sekolahku?'];
const SAMPEL = [
  { tujuan: 'makanan kesukaan siswa di sekolah yang punya 600 siswa', baik: 'Menanyai 60 siswa yang dipilih acak dari semua kelas', salah: [['Menanyai 5 teman sebangku', 'Sampelnya terlalu kecil dan hanya dari satu kelas.'], ['Menanyai 60 siswa yang sedang antre di kedai bakso', 'Siswa yang antre bakso cenderung menyukai bakso, jadi hasilnya berat sebelah.'], ['Menanyai 60 siswa kelas 9 saja', 'Kelas lain tidak terwakili.']] },
  { tujuan: 'lama waktu belajar di rumah siswa kelas 7', baik: 'Menanyai 40 siswa kelas 7 yang dipilih acak dari setiap rombel', salah: [['Menanyai anggota klub sains saja', 'Anggota klub sains mungkin belajar lebih lama, jadi tidak mewakili.'], ['Menanyai 3 siswa yang duduk di depan', 'Sampelnya terlalu kecil.'], ['Menanyai siswa kelas 9 yang akan ujian', 'Yang diteliti siswa kelas 7.']] },
  { tujuan: 'olahraga yang paling disukai warga satu desa', baik: 'Menanyai 100 warga yang dipilih acak dari setiap RT', salah: [['Menanyai pemain di lapangan sepak bola', 'Pemain sepak bola tentu menyukai sepak bola, jadi berat sebelah.'], ['Menanyai keluargamu saja', 'Sampelnya terlalu kecil dan tidak acak.'], ['Menanyai 100 anak di satu sekolah', 'Orang dewasa tidak terwakili.']] },
];
function genD41(): Soal {
  const r = Math.random();
  if (r < 0.4) {
    const ans = pick(Object.keys(DATA_JENIS)), item = pick(DATA_JENIS[ans]);
    const ciri: Record<string, string> = { kategori: 'Data kategori berupa nama atau jenis, bukan angka.', diskrit: 'Data diskrit didapat dengan menghitung, hasilnya bilangan cacah.', kontinu: 'Data kontinu didapat dengan mengukur, bisa bernilai desimal.' };
    return {
      node: 'd41', kind: 'jenisData', prompt: 'Data tentang "' + item + '" termasuk jenis data apa?', visual: null, answer: ans,
      choices: Object.keys(JENIS_L).map((k) => ({ v: k, label: JENIS_L[k], why: k === ans ? null : ciri[k] })),
      hints: ['Tanyakan: apakah datanya berupa angka? Kalau angka, didapat dengan menghitung atau mengukur?', 'Data hasil menghitung hanya bisa bilangan cacah. Data hasil mengukur bisa ada komanya.', 'Lihat ciri ketiga jenis data pada kartu.', 'Coba jawab sendiri: ' + item + ' kamu berapa atau apa?', contohLain('Contoh: "banyak adik" dihitung (diskrit), "lama tidur" diukur (kontinu), "buah kesukaan" berupa nama (kategori).')],
      hintVisual: { type: 'kartu', judul: 'Tiga jenis data', kartu: [{ atas: 'Kategori', bawah: 'berupa nama' }, { atas: 'Diskrit', bawah: 'dihitung' }, { atas: 'Kontinu', bawah: 'diukur' }] },
    };
  }
  if (r < 0.7) {
    const ans = pick(PERTANYAAN_STAT), lain = shuffle(PERTANYAAN_BUKAN).slice(0, 3);
    return {
      node: 'd41', kind: 'pertanyaanStatistik', prompt: 'Mana yang merupakan pertanyaan statistik?', visual: null, answer: ans,
      choices: susunP({ v: ans, why: null }, lain.map((q) => ({ v: q, why: 'Pertanyaan ini hanya punya satu jawaban pasti, jadi tidak perlu mengumpulkan banyak data.' }))),
      hints: ['Pertanyaan statistik dijawab dengan mengumpulkan banyak data yang jawabannya bisa berbeda-beda.', 'Cari pertanyaan tentang sekelompok orang, bukan satu orang atau satu fakta.', 'Bayangkan menanyakan setiap pertanyaan ke beberapa teman: apakah jawabannya bisa beragam?', 'Pertanyaan yang jawabannya pasti sama untuk semua orang bukan pertanyaan statistik.', contohLain('Contoh: "Berapa tinggi badan siswa kelas 7?" pertanyaan statistik, "Berapa tinggi pintu kelas?" bukan.')],
      hintVisual: { type: 'kartu', judul: 'Tanyakan ke beberapa teman', kartu: [{ atas: 'Jawaban beragam', bawah: 'pertanyaan statistik' }, { atas: 'Jawaban pasti satu', bawah: 'bukan pertanyaan statistik' }] },
    };
  }
  const S = pick(SAMPEL);
  return {
    node: 'd41', kind: 'sampel', prompt: 'Kamu ingin mengetahui ' + S.tujuan + '. Cara mengumpulkan data mana yang paling baik?', visual: null, answer: S.baik,
    choices: susunP({ v: S.baik, why: null }, S.salah.map(([v, w]) => ({ v, why: w }))),
    hints: ['Sampel yang baik cukup besar dan mewakili semua kelompok.', 'Hindari sampel yang berat sebelah, misalnya hanya orang yang sudah pasti menyukai sesuatu.', 'Bayangkan siapa saja yang tidak ikut ditanya pada setiap cara.', 'Cari cara yang memilih orang secara acak dari semua bagian.', contohLain('Contoh: untuk mengetahui lagu kesukaan satu sekolah, tanya siswa acak dari semua kelas, bukan anggota paduan suara saja.')],
    hintVisual: { type: 'kartu', judul: 'Sampel yang baik', kartu: [{ atas: 'Dipilih acak', bawah: 'tidak berat sebelah' }, { atas: 'Cukup banyak', bawah: 'dari semua kelompok' }] },
  };
}

// D42: rata-rata, median, modus, jangkauan
function genD42(): Soal {
  const r = Math.random();
  if (r < 0.5) {
    const n = ri(5, 7), suhu = Math.random() < 0.5;
    let xs: number[] = [];
    for (;;) {
      xs = Array.from({ length: n }, () => (suhu ? ri(-8, 9) : ri(40, 95)));
      const s = xs.reduce((a, b) => a + b, 0);
      if (s % n === 0 && (!suhu || xs.some((x) => x < 0)) && new Set(xs).size >= n - 1) break;
    }
    const tanya = pick(['mean', 'median', 'jangkauan']), urut = [...xs].sort((a, b) => a - b);
    const mean = xs.reduce((a, b) => a + b, 0) / n, med = n % 2 ? urut[(n - 1) / 2] : (urut[n / 2 - 1] + urut[n / 2]) / 2, jang = urut[n - 1] - urut[0];
    if (!Number.isInteger(med) || (tanya !== 'mean' && med === mean && tanya === 'median')) return genD42();
    const ans = tanya === 'mean' ? mean : tanya === 'median' ? med : jang, judul = suhu ? 'Suhu terendah (°C) di ' + n + ' kota' : 'Nilai ulangan ' + n + ' siswa';
    const nama = tanya === 'mean' ? 'rata-ratanya (mean)' : tanya === 'median' ? 'mediannya' : 'jangkauannya';
    return {
      node: 'd42', kind: tanya + 'Data', prompt: judul + ': ' + xs.map(Z).join(', ') + '. Berapa ' + nama + '?', visual: { type: 'dataMentah', judul, nilai: xs.map(Z) }, answer: ans,
      choices: susunZ(ans, [{ v: tanya === 'mean' ? med : mean, why: tanya === 'mean' ? 'Itu median (nilai tengah). Mean = jumlah semua data : banyak data.' : 'Itu rata-rata (mean).' }, { v: tanya === 'jangkauan' ? urut[n - 1] - Math.abs(urut[0]) : xs[Math.floor(n / 2)], why: tanya === 'jangkauan' ? 'Tanda negatif tidak boleh diabaikan: terbesar − terkecil.' : 'Urutkan datanya dulu.' }, { v: tanya === 'mean' ? xs.reduce((a, b) => a + b, 0) : jang, why: tanya === 'mean' ? 'Itu jumlahnya. Bagi dengan banyak data.' : 'Itu jangkauan, bukan ' + nama + '.' }, { v: tanya === 'jangkauan' ? urut[n - 1] : null, why: 'Itu data terbesar. Kurangkan data terkecil.' }]),
      hints: [tanya === 'mean' ? 'Mean = jumlah semua data : banyak data.' : tanya === 'median' ? 'Median adalah nilai tengah setelah data diurutkan.' : 'Jangkauan = data terbesar − data terkecil.', tanya === 'mean' ? 'Jumlahkan bilangan negatif dengan hati-hati.' : 'Urutkan datanya dari yang terkecil.', 'Lihat datanya yang sudah diurutkan.', tanya === 'mean' ? 'Jumlah datanya ' + Z(xs.reduce((a, b) => a + b, 0)) + '. Bagi dengan ' + n + '.' : tanya === 'median' ? (n % 2 ? 'Ada ' + n + ' data, jadi median adalah data ke-' + (n + 1) / 2 + '.' : 'Ada ' + n + ' data genap, jadi median adalah rata-rata data ke-' + n / 2 + ' dan ke-' + (n / 2 + 1) + '.') : 'Hitung ' + Z(urut[n - 1]) + ' − ' + par(urut[0]) + '.', contohLain('Contoh: −3, 5, 1, −1, 3. Urut: −3, −1, 1, 3, 5. Mean 1, median 1, jangkauan 8.')],
      hintVisual: { type: 'dataMentah', judul: judul + ' (urut)', nilai: urut.map(Z), urut: true },
    };
  }
  if (r < 0.8) {
    const nilai = [6, 7, 8, 9, 10];
    let f: number[] = [];
    for (;;) { f = nilai.map(() => ri(1, 8)); const N = f.reduce((a, b) => a + b, 0), s = f.reduce((a, b, i) => a + b * nilai[i], 0); if (s % N === 0 && new Set(f).size === 5) break; }
    const N = f.reduce((a, b) => a + b, 0), mean = f.reduce((a, b, i) => a + b * nilai[i], 0) / N, modus = nilai[f.indexOf(Math.max(...f))], tanya = pick(['mean', 'modus', 'N']);
    const ans = tanya === 'mean' ? mean : tanya === 'modus' ? modus : N;
    const tabel = { type: 'tabelDua' as const, judul: 'Nilai ulangan kelas 7A', baris: [{ label: 'Nilai', ns: nilai }, { label: 'Frekuensi', ns: f }] };
    return {
      node: 'd42', kind: tanya + 'Frekuensi', prompt: tanya === 'mean' ? 'Berapa rata-rata nilai ulangan pada tabel?' : tanya === 'modus' ? 'Berapa modus nilai ulangan pada tabel?' : 'Berapa banyak siswa yang ikut ulangan?', visual: tabel, answer: ans,
      choices: susunZ(ans, tanya === 'mean' ? [{ v: modus !== mean ? modus : null, why: 'Itu modus. Rata-rata = jumlah (nilai × frekuensi) : banyak siswa.' }, { v: 8, why: 'Itu nilai tengah tabel. Perhatikan frekuensinya.' }, { v: Math.round(nilai.reduce((a, b) => a + b, 0) / 5) + 1, why: 'Setiap nilai dikali frekuensinya dulu.' }] : tanya === 'modus' ? [{ v: Math.max(...f), why: 'Itu frekuensinya. Modus adalah nilainya.' }, ...nilai.filter((x) => x !== modus).map((x) => ({ v: x, why: 'Modus adalah nilai dengan frekuensi terbesar.' }))] : [{ v: 5, why: 'Itu banyak nilai yang berbeda. Jumlahkan frekuensinya.' }, { v: nilai.reduce((a, b) => a + b, 0), why: 'Itu jumlah nilainya. Jumlahkan frekuensinya.' }, { v: N + 1, why: 'Hitung lagi penjumlahan frekuensinya.' }]),
      hints: ['Frekuensi menunjukkan berapa siswa yang mendapat nilai itu.', tanya === 'mean' ? 'Kalikan setiap nilai dengan frekuensinya, lalu jumlahkan.' : tanya === 'modus' ? 'Modus adalah nilai yang paling sering muncul.' : 'Setiap siswa tercatat di salah satu frekuensi.', 'Lihat tabel baris demi baris.', tanya === 'mean' ? 'Jumlah (nilai × frekuensi) dibagi jumlah frekuensi, yaitu ' + N + '.' : tanya === 'modus' ? 'Cari frekuensi terbesar, lalu lihat nilainya.' : 'Jumlahkan semua angka di baris frekuensi.', contohLain('Contoh: nilai 7, 8, 9 dengan frekuensi 2, 5, 3. Banyak siswa 10, modus 8, rata-rata (14 + 40 + 27) : 10 = 8,1.')],
      hintVisual: tabel,
    };
  }
  const n = ri(4, 6), m = ri(60, 85), xs = Array.from({ length: n - 1 }, () => ri(m - 15, m + 15)), hilang = m * n - xs.reduce((a, b) => a + b, 0);
  if (hilang < 0 || hilang > 100) return genD42();
  return {
    node: 'd42', kind: 'nilaiHilang', prompt: 'Rata-rata nilai ' + n + ' siswa adalah ' + m + '. Nilai ' + (n - 1) + ' siswa: ' + xs.join(', ') + '. Berapa nilai siswa terakhir?', visual: { type: 'dataMentah', judul: 'Nilai ' + (n - 1) + ' siswa', nilai: [...xs, '?'] }, answer: hilang,
    choices: susunZ(hilang, [{ v: m, why: 'Nilai terakhir tidak harus sama dengan rata-ratanya.' }, { v: Math.round(xs.reduce((a, b) => a + b, 0) / (n - 1)), why: 'Itu rata-rata ' + (n - 1) + ' siswa. Cari jumlah total dulu.' }, { v: m * (n - 1) - xs.reduce((a, b) => a + b, 0) > 0 ? m * (n - 1) - xs.reduce((a, b) => a + b, 0) : null, why: 'Jumlah total = rata-rata × ' + n + ' siswa, bukan ' + (n - 1) + '.' }]),
    hints: ['Jumlah semua nilai = rata-rata × banyak siswa.', 'Hitung ' + m + ' × ' + n + '.', 'Bandingkan jumlah total dengan jumlah nilai yang sudah diketahui.', 'Jumlah total ' + m * n + '. Kurangkan jumlah ' + (n - 1) + ' nilai yang diketahui.', contohLain('Contoh: rata-rata 5 nilai adalah 7, jadi jumlahnya 35. Jika 4 nilai berjumlah 28, nilai kelima 7.')],
    hintVisual: { type: 'modelBatang', total: m + ' × ' + n, kotak: [...xs.map((x) => ({ label: String(x), isi: true })), { label: '?' }] },
  };
}

// D43: diagram batang ganda dan diagram lingkaran
const KONTEKS_PIE = [{ judul: 'Cara ke sekolah', label: ['Jalan kaki', 'Sepeda', 'Motor', 'Bus'] }, { judul: 'Ekstrakurikuler', label: ['Pramuka', 'Futsal', 'Paduan suara', 'Robotik'] }, { judul: 'Buah kesukaan', label: ['Mangga', 'Pisang', 'Jeruk', 'Apel'] }];
function genD43(): Soal {
  const r = Math.random();
  if (r < 0.4) {
    const K = pick(KONTEKS_PIE), pola = pick([[25, 25, 40, 10], [50, 20, 15, 15], [30, 30, 25, 15], [20, 35, 25, 20], [45, 25, 20, 10], [40, 30, 20, 10]]), N = pick([40, 60, 80, 120, 200]);
    const i = ri(0, 3), ans = (pola[i] * N) / 100, label = K.label.map((l, k) => l + ' ' + pola[k] + '%');
    if (!Number.isInteger(ans)) return genD43();
    return {
      node: 'd43', kind: 'lingkaranBanyak', prompt: 'Diagram lingkaran ini menunjukkan pilihan ' + N + ' siswa. Berapa siswa yang memilih ' + K.label[i].toLowerCase() + '?', visual: { type: 'lingkaran', judul: K.judul, bagian: label.map((l, k) => ({ label: l, n: pola[k] })) }, answer: ans,
      choices: susunZ(ans, [{ v: pola[i], why: 'Itu persennya. Hitung ' + pola[i] + '% dari ' + N + ' siswa.' }, { v: Math.round((pola[i] * 360) / 100), why: 'Itu besar sudutnya dalam derajat.' }, { v: ans + N / 20, why: 'Periksa perhitungan persennya.' }]),
      hints: ['Seluruh lingkaran mewakili semua ' + N + ' siswa, yaitu 100%.', pola[i] + '% berarti ' + pola[i] + ' dari setiap 100.', 'Lihat diagram: berapa bagian lingkaran yang dipakai ' + K.label[i].toLowerCase() + '?', 'Hitung ' + pola[i] + '/100 × ' + N + '.', contohLain('Contoh: 25% dari 40 siswa = 10 siswa.')],
      hintVisual: { type: 'lingkaran', judul: K.judul, bagian: label.map((l, k) => ({ label: l, n: pola[k] })) },
    };
  }
  if (r < 0.75) {
    const kat = shuffle(['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat']).slice(0, 4), skala = pick([2, 5]), maks = skala * 8;
    const A = kat.map(() => skala * ri(1, 8)), B = kat.map(() => skala * ri(1, 8)), i = ri(0, 3), selisih = Math.random() < 0.5;
    if (A[i] === B[i]) return genD43();
    const ans = selisih ? Math.abs(A[i] - B[i]) : A.reduce((a, b) => a + b, 0);
    const vis = { type: 'batangGanda' as const, judul: 'Buku yang dipinjam', kategori: kat, seri: [{ nama: '7A', ns: A }, { nama: '7B', ns: B }], skala, maks };
    return {
      node: 'd43', kind: selisih ? 'batangGandaSelisih' : 'batangGandaJumlah', prompt: selisih ? 'Berapa selisih buku yang dipinjam kelas 7A dan 7B pada hari ' + kat[i] + '?' : 'Berapa jumlah buku yang dipinjam kelas 7A selama empat hari itu?', visual: vis, answer: ans,
      choices: susunZ(ans, selisih ? [{ v: A[i] + B[i], why: 'Itu jumlahnya. Selisih = yang besar − yang kecil.' }, { v: Math.max(A[i], B[i]), why: 'Itu batang yang lebih tinggi saja.' }, { v: Math.abs(A[i] - B[i]) / skala, why: 'Setiap garis bernilai ' + skala + ', bukan 1.' }] : [{ v: A.reduce((a, b) => a + b, 0) + B.reduce((a, b) => a + b, 0), why: 'Itu jumlah kedua kelas. Yang ditanya kelas 7A saja.' }, { v: B.reduce((a, b) => a + b, 0), why: 'Itu kelas 7B.' }, { v: A.reduce((a, b) => a + b, 0) / skala, why: 'Setiap garis bernilai ' + skala + ', bukan 1.' }]),
      hints: ['Diagram batang ganda membandingkan dua kelompok pada setiap kategori.', 'Lihat keterangan warna: batang mana yang 7A dan mana yang 7B?', 'Baca tinggi batang dengan menarik garis ke sumbu tegak. Setiap garis bernilai ' + skala + '.', selisih ? 'Baca kedua batang pada hari ' + kat[i] + ', lalu kurangkan.' : 'Baca keempat batang 7A, lalu jumlahkan.', contohLain('Contoh: Senin 7A meminjam 12 buku dan 7B 8 buku, selisihnya 4 buku.')],
      hintVisual: vis,
    };
  }
  const PILIH: [string, string][] = [['perubahan suhu badan pasien setiap jam', 'garis'], ['bagian uang saku yang dipakai untuk setiap kebutuhan', 'lingkaran'], ['banyak siswa di setiap kelas', 'batang'], ['hubungan tinggi badan dan panjang lengan siswa', 'pencar'], ['pertumbuhan tinggi tanaman setiap minggu', 'garis'], ['persentase pilihan menu kantin', 'lingkaran'], ['hubungan lama belajar dan nilai ulangan', 'pencar'], ['banyak pengunjung perpustakaan setiap hari', 'batang']];
  const [hal, ans] = pick(PILIH);
  const nama: Record<string, string> = { garis: 'Diagram garis', lingkaran: 'Diagram lingkaran', batang: 'Diagram batang', pencar: 'Diagram pencar' };
  const guna: Record<string, string> = { garis: 'Diagram garis cocok untuk perubahan dari waktu ke waktu.', lingkaran: 'Diagram lingkaran cocok untuk bagian dari keseluruhan.', batang: 'Diagram batang cocok untuk membandingkan banyak di setiap kategori.', pencar: 'Diagram pencar cocok untuk melihat hubungan dua data angka.' };
  return {
    node: 'd43', kind: 'pilihDiagram', prompt: 'Diagram apa yang paling cocok untuk menyajikan ' + hal + '?', visual: null, answer: ans,
    choices: Object.keys(nama).map((k) => ({ v: k, label: nama[k], why: k === ans ? null : guna[k] })),
    hints: ['Setiap diagram punya kegunaan sendiri.', 'Tanyakan: apakah datanya berubah dari waktu ke waktu, bagian dari keseluruhan, perbandingan kategori, atau hubungan dua besaran?', 'Bayangkan bentuk datanya di tabel: berapa kolom angkanya?', 'Data ini tentang ' + hal + '. Mana dari empat pertanyaan tadi yang cocok?', contohLain('Contoh: banyak penjualan setiap bulan selama setahun cocok dengan diagram garis.')],
    hintVisual: { type: 'ikonDiagram' },
  };
}

// D44: skala peluang 0 sampai 1
const KEJADIAN_KATA: [string, string][] = [['mendapat angka 7 saat melempar satu dadu biasa', 'mustahil'], ['mendapat bilangan kurang dari 7 saat melempar satu dadu biasa', 'pasti'], ['koin mendarat dengan sisi gambar di atas', 'sama'], ['mendapat angka 6 saat melempar satu dadu', 'kecil'], ['mendapat bilangan lebih dari 1 saat melempar satu dadu', 'besar'], ['mengambil kelereng merah dari kantong berisi 9 merah dan 1 biru', 'besar'], ['mengambil kelereng biru dari kantong berisi 9 merah dan 1 biru', 'kecil'], ['besok matahari terbit dari barat', 'mustahil'], ['mendapat bilangan genap saat melempar satu dadu', 'sama']];
const KATA_PELUANG: Record<string, string> = { mustahil: 'Mustahil (0)', kecil: 'Kecil kemungkinannya', sama: 'Sama mungkin (1/2)', besar: 'Besar kemungkinannya', pasti: 'Pasti (1)' };
function genD44(): Soal {
  const r = Math.random();
  if (r < 0.35) {
    const [kej, ans] = pick(KEJADIAN_KATA), lain = shuffle(Object.keys(KATA_PELUANG).filter((k) => k !== ans)).slice(0, 3);
    const des: Record<string, string> = { mustahil: 'Mustahil berarti tidak mungkin terjadi sama sekali.', kecil: 'Kecil kemungkinannya berarti bisa terjadi tetapi jarang.', sama: 'Sama mungkin berarti peluang terjadi dan tidak terjadi sama besar.', besar: 'Besar kemungkinannya berarti sering terjadi tetapi tidak pasti.', pasti: 'Pasti berarti selalu terjadi.' };
    return {
      node: 'd44', kind: 'kataPeluang', prompt: 'Bagaimana peluang kejadian ini: ' + kej + '?', visual: { type: 'skalaPeluang', titik: [] }, answer: ans,
      choices: susunP({ v: ans, label: KATA_PELUANG[ans], why: null }, lain.map((k) => ({ v: k, label: KATA_PELUANG[k], why: des[k] }))),
      hints: ['Peluang ada di antara 0 (mustahil) dan 1 (pasti).', 'Hitung berapa hasil yang cocok dan berapa semua hasil yang mungkin.', 'Lihat skala peluang dari 0 sampai 1.', 'Apakah kejadian ini bisa terjadi? Kalau bisa, apakah selalu, lebih sering, sama, atau lebih jarang daripada tidak terjadi?', contohLain('Contoh: mendapat angka 1 atau 2 pada dadu punya peluang 2/6, jadi kecil kemungkinannya.')],
      hintVisual: { type: 'skalaPeluang', titik: [{ label: 'mustahil', p: 0 }, { label: '1/2', p: 0.5 }, { label: 'pasti', p: 1 }] },
    };
  }
  if (r < 0.7) {
    const bentuk = pick(['desimal', 'persen', 'pecahan']), p = pick([1, 2, 3, 4, 6, 7, 8, 9]) * 10 + pick([0, 5]);
    if (p >= 100 || p === 50) return genD44();
    const L = (x: number) => (bentuk === 'desimal' ? dzT(x, 2) : bentuk === 'persen' ? x + '%' : pec(x, 100));
    const [kej, tidak] = pick([['besok hujan', 'besok tidak hujan'], ['tim kita menang', 'tim kita tidak menang'], ['bus datang tepat waktu', 'bus tidak datang tepat waktu'], ['benih kacang tumbuh', 'benih kacang tidak tumbuh']]), ans = L(100 - p);
    return {
      node: 'd44', kind: 'komplemen', prompt: 'Peluang ' + kej + ' adalah ' + L(p) + '. Berapa peluang ' + tidak + '?', visual: { type: 'skalaPeluang', titik: [{ label: L(p), p: p / 100 }] }, answer: ans,
      choices: susunQ(ans, [{ v: L(p), why: 'Itu peluang kejadiannya. Peluang tidak terjadi = 1 − peluang terjadi.' }, { v: bentuk === 'persen' ? 100 + p + '%' : bentuk === 'desimal' ? dzT(100 + p, 2) : pec(100 + p, 100), why: 'Peluang tidak pernah lebih dari 1.' }, { v: L(Math.abs(50 - p)), why: 'Peluang tidak terjadi = 1 − peluang terjadi, bukan selisih dengan setengah.' }, { v: L((100 - p + 10) % 100 || 5), why: 'Hitung lagi: kedua peluang berjumlah 1.' }]),
      hints: ['Suatu kejadian pasti terjadi atau tidak terjadi.', 'Peluang terjadi + peluang tidak terjadi = 1' + (bentuk === 'persen' ? ', atau 100%.' : '.'), 'Lihat skala peluang: jarak dari titik ke angka 1.', 'Hitung ' + (bentuk === 'persen' ? '100% − ' + p + '%' : '1 − ' + L(p)) + '.', contohLain('Contoh: peluang hujan 0,3, jadi peluang tidak hujan 0,7.')],
      hintVisual: { type: 'skalaPeluang', titik: [{ label: L(p), p: p / 100 }, { label: '1', p: 1 }] },
    };
  }
  const [n, d] = pick([[1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 2], [1, 10], [3, 10], [7, 10], [1, 20], [9, 20]]), keP = Math.random() < 0.5;
  const persen = (n * 100) / d, ans = keP ? persen + '%' : dzT(persen, 2);
  return {
    node: 'd44', kind: 'bentukPeluang', prompt: 'Peluang suatu kejadian ' + n + '/' + d + '. Tulis sebagai ' + (keP ? 'persen' : 'desimal') + '.', visual: { type: 'skalaPeluang', titik: [{ label: n + '/' + d, p: n / d }] }, answer: ans,
    choices: susunQ(ans, keP ? [{ v: n + '' + d + '%', why: 'Pecahan bukan angka pembilang dan penyebut yang ditulis berdampingan.' }, { v: dzT(persen, 2) + '%', why: 'Persen = desimal × 100.' }, { v: persen * 10 > 100 ? null : persen * 10 + '%', why: 'Peluang tidak lebih dari 100%.' }, { v: (100 - persen) + '%', why: 'Itu peluang tidak terjadi.' }] : [{ v: '0,' + n + d, why: 'Pecahan bukan angka pembilang dan penyebut yang ditulis berdampingan.' }, { v: dzT(persen, 1), why: 'Periksa letak komanya.' }, { v: dzT(100 - persen, 2), why: 'Itu peluang tidak terjadi.' }]),
    hints: ['Pecahan, desimal, dan persen bisa menyatakan peluang yang sama.', 'Ubah pecahannya menjadi per seratus.', 'Lihat letak peluangnya pada skala 0 sampai 1.', 'Kalikan pembilang dan penyebut supaya penyebutnya 100.', contohLain('Contoh: 3/4 = 75/100 = 0,75 = 75%.')],
    hintVisual: { type: 'skalaPeluang', titik: [{ label: n + '/' + d, p: n / d }, { label: '1/2', p: 0.5 }] },
  };
}

// D45: peluang teoretis
const WARNA_K = ['merah', 'biru', 'kuning', 'hijau'];
export const KEJADIAN_DADU: [string, (x: number) => boolean][] = [['bilangan prima', (x) => [2, 3, 5].includes(x)], ['bilangan lebih dari 4', (x) => x > 4], ['kelipatan 3', (x) => x % 3 === 0], ['bilangan genap', (x) => x % 2 === 0], ['angka 6', (x) => x === 6], ['bilangan kurang dari 5', (x) => x < 5], ['bilangan ganjil', (x) => x % 2 === 1], ['faktor dari 6', (x) => 6 % x === 0]];
function genD45(): Soal {
  const r = Math.random();
  if (r < 0.45) {
    const k = ri(2, 3), warna = shuffle(WARNA_K).slice(0, k), isi: Record<string, number> = {};
    warna.forEach((w) => { isi[w] = ri(1, 8); });
    const N = Object.values(isi).reduce((a, b) => a + b, 0), w = pick(warna), n = isi[w], ans = pec(n, N);
    if (n === N) return genD45();
    return {
      node: 'd45', kind: 'peluangKantong', prompt: 'Satu kelereng diambil acak dari kantong. Berapa peluang terambil kelereng ' + w + '? (Tulis dalam bentuk paling sederhana.)', visual: { type: 'kantong', isi }, answer: ans,
      choices: susunQ(ans, [{ v: N - n ? pec(n, N - n) : null, why: 'Pembandingnya semua kelereng, bukan kelereng warna lain saja.' }, { v: pec(1, k), why: 'Banyak setiap warna berbeda, jadi peluangnya bukan 1 dibagi banyak warna.' }, { v: pec(N - n, N), why: 'Itu peluang tidak terambil ' + w + '.' }, { v: pec(n, N + 1), why: 'Hitung lagi semua kelerengnya.' }]),
      hints: ['Peluang = banyak hasil yang diinginkan : banyak semua hasil yang mungkin.', 'Hitung kelereng ' + w + ' dan semua kelereng.', 'Lihat kantong dengan banyak setiap warna.', 'Ada ' + n + ' kelereng ' + w + ' dari ' + N + ' kelereng. Sederhanakan pecahannya.', contohLain('Contoh: 3 merah dan 5 biru. Peluang merah 3/8.')],
      hintVisual: { type: 'kantong', isi },
    };
  }
  if (r < 0.8) {
    const [nama, f] = pick(KEJADIAN_DADU), n = [1, 2, 3, 4, 5, 6].filter(f).length, ans = pec(n, 6);
    return {
      node: 'd45', kind: 'peluangDadu', prompt: 'Sebuah dadu dilempar sekali. Berapa peluang mendapat ' + nama + '?', visual: { type: 'dadu', sisi: [1, 2, 3, 4, 5, 6] }, answer: ans,
      choices: susunQ(ans, [{ v: pec(n, 6 - n || 1), why: 'Pembandingnya semua mata dadu (6), bukan mata dadu yang tidak cocok.' }, { v: pec(1, 6), why: 'Ada ' + (n > 1 ? 'lebih dari satu' : 'satu') + ' mata dadu yang cocok. Hitung semuanya.' }, { v: pec(6 - n, 6), why: 'Itu peluang tidak mendapat ' + nama + '.' }, { v: pec(n + 1, 6), why: 'Periksa lagi mata dadu yang cocok.' }]),
      hints: ['Dadu punya 6 hasil yang sama mungkin: 1, 2, 3, 4, 5, 6.', 'Tuliskan mata dadu yang termasuk ' + nama + '.', 'Lihat keenam mata dadu dan tandai yang cocok.', 'Ada berapa mata dadu yang cocok? Bandingkan dengan 6, lalu sederhanakan.', contohLain('Contoh: kelipatan 2 pada dadu adalah 2, 4, 6, jadi peluangnya 3/6 = 1/2.')],
      hintVisual: { type: 'dadu', sisi: [1, 2, 3, 4, 5, 6] },
    };
  }
  const n = pick([4, 5, 6, 8, 10]), warna = shuffle(WARNA_K).slice(0, 3), ks = [0, 0, 0];
  for (let i = 0; i < n; i++) ks[ri(0, 2)]++;
  if (ks.some((x) => !x)) return genD45();
  const sektor = shuffle(warna.flatMap((w, i) => Array(ks[i]).fill(w) as string[])), i = ri(0, 2), ans = pec(ks[i], n);
  return {
    node: 'd45', kind: 'peluangPutar', prompt: 'Jarum piringan diputar. Berapa peluang berhenti di warna ' + warna[i] + '?', visual: { type: 'putar3', sektor }, answer: ans,
    choices: susunQ(ans, [{ v: pec(1, 3), why: 'Banyak bagian setiap warna berbeda. Hitung bagian ' + warna[i] + '.' }, { v: n - ks[i] ? pec(ks[i], n - ks[i]) : null, why: 'Pembandingnya semua bagian (' + n + '), bukan bagian warna lain.' }, { v: pec(n - ks[i], n), why: 'Itu peluang tidak berhenti di ' + warna[i] + '.' }]),
    hints: ['Semua bagian piringan sama besar, jadi setiap bagian sama mungkin.', 'Hitung bagian ' + warna[i] + ' dan semua bagian.', 'Lihat piringan dengan nomor setiap bagian.', 'Peluang = banyak bagian ' + warna[i] + ' : ' + n + '. Sederhanakan.', contohLain('Contoh: 2 dari 8 bagian merah, peluangnya 2/8 = 1/4.')],
    hintVisual: { type: 'putar3', sektor },
  };
}

// Bonus Cambridge: diagram pencar (7Ss.03, 7Ss.05)
/** Koefisien korelasi Pearson. */
export function korelasi(t: Titik[]): number {
  const n = t.length, mx = t.reduce((s, p) => s + p[0], 0) / n, my = t.reduce((s, p) => s + p[1], 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (const [x, y] of t) { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; syy += (y - my) ** 2; }
  return sxx && syy ? sxy / Math.sqrt(sxx * syy) : 0;
}
const PASANGAN = [{ judul: 'Lama belajar dan nilai ulangan', sx: 'Lama belajar (jam)', sy: 'Nilai', arah: 1 }, { judul: 'Jarak rumah dan lama perjalanan', sx: 'Jarak (km)', sy: 'Waktu (menit)', arah: 1 }, { judul: 'Lama main gim dan nilai ulangan', sx: 'Main gim (jam)', sy: 'Nilai', arah: -1 }, { judul: 'Umur mobil dan harga jualnya', sx: 'Umur (tahun)', sy: 'Harga (juta)', arah: -1 }, { judul: 'Nomor absen dan nilai ulangan', sx: 'Nomor absen', sy: 'Nilai', arah: 0 }];
function genD4P(): Soal {
  const r = Math.random(), P = r < 0.45 ? pick(PASANGAN) : pick(PASANGAN.filter((x) => x.sy === 'Nilai')), xmaks = 10, ymaks = 100;
  const titik: Titik[] = [], pakaiX = new Set<number>();
  for (let i = 0; i < 9; i++) {
    let x = 0;
    do { x = ri(1, 10); } while (pakaiX.has(x) && pakaiX.size < 10);
    pakaiX.add(x);
    const dasar = P.arah === 1 ? 15 + 7 * x : P.arah === -1 ? 90 - 7 * x : ri(20, 90);
    titik.push([x, Math.max(10, Math.min(100, 10 * Math.round((dasar + ri(-10, 10)) / 10)))]);
  }
  // Arah hubungan harus jelas: koefisien korelasi kuat untuk hubungan positif atau negatif, lemah untuk tidak ada hubungan.
  const k = korelasi(titik);
  if ((P.arah === 0 && Math.abs(k) > 0.3) || (P.arah !== 0 && k * P.arah < 0.75)) return genD4P();
  const vis = { type: 'pencar' as const, judul: P.judul, sx: P.sx, sy: P.sy, titik, xmaks, ymaks, xstep: 1, ystep: 10 };
  if (r < 0.45) {
    const ans = P.arah === 1 ? 'positif' : P.arah === -1 ? 'negatif' : 'tidak';
    const L: Record<string, string> = { positif: 'Hubungan positif', negatif: 'Hubungan negatif', tidak: 'Tidak ada hubungan' };
    const why: Record<string, string> = { positif: 'Hubungan positif: makin ke kanan, titik-titik makin naik.', negatif: 'Hubungan negatif: makin ke kanan, titik-titik makin turun.', tidak: 'Tidak ada hubungan: titik-titik menyebar tanpa arah.' };
    return {
      node: 'd4p', kind: 'hubunganPencar', prompt: 'Hubungan apa yang ditunjukkan diagram pencar ini?', visual: vis, answer: ans,
      choices: Object.keys(L).map((k) => ({ v: k, label: L[k], why: k === ans ? null : why[k] })),
      hints: ['Diagram pencar menunjukkan hubungan dua data angka.', 'Lihat arah titik-titik dari kiri ke kanan.', 'Bayangkan garis lurus yang paling dekat dengan semua titik.', 'Apakah garis bayanganmu naik, turun, atau tidak punya arah yang jelas?', contohLain('Contoh: makin tinggi suhu, makin banyak es krim terjual. Titiknya naik ke kanan: hubungan positif.')],
      hintVisual: vis,
    };
  }
  const garisY = pick([50, 60, 70]), ans = titik.filter((t) => t[1] > garisY).length;
  if (ans === 0 || ans === titik.length) return genD4P();
  return {
    node: 'd4p', kind: 'hitungPencar', prompt: 'Diagram pencar menunjukkan data 9 siswa. Berapa siswa yang nilainya lebih dari ' + garisY + '?', visual: vis, answer: ans,
    choices: susunZ(ans, [{ v: titik.filter((t) => t[1] >= garisY).length !== ans ? titik.filter((t) => t[1] >= garisY).length : null, why: 'Lebih dari ' + garisY + ' tidak termasuk yang tepat ' + garisY + '.' }, { v: titik.length - ans, why: 'Itu yang tidak lebih dari ' + garisY + '.' }, { v: ans + 1, why: 'Hitung titik-titiknya lagi satu per satu.' }]),
    hints: ['Setiap titik mewakili satu siswa.', 'Baca nilai tegak setiap titik pada sumbu ' + P.sy + '.', 'Lihat garis bantu pada ' + garisY + ': hitung titik di atasnya.', 'Titik yang tepat berada pada garis tidak ikut dihitung.', contohLain('Contoh: kalau 4 titik berada di atas garis 60, ada 4 siswa yang nilainya lebih dari 60.')],
    hintVisual: { ...vis, garisY },
  };
}

// Bonus Cambridge: peluang eksperimen (7Sp.05)
function genD4E(): Soal {
  if (Math.random() < 0.5) {
    const N = pick([20, 40, 50, 60, 80, 100]), [a, b] = pick([[1, 4], [2, 5], [3, 10], [3, 5], [1, 5], [3, 4], [7, 10], [1, 10]]), n = (N * a) / b;
    if (!Number.isInteger(n)) return genD4E();
    const benda = pick(['Paku payung dilempar', 'Tutup botol dilempar', 'Gelas plastik dijatuhkan']), hasil = pick(['mendarat terbalik', 'mendarat dengan sisi atas di atas', 'mendarat miring']), ans = pec(n, N);
    return {
      node: 'd4e', kind: 'peluangEksperimen', prompt: benda + ' ' + N + ' kali dan ' + hasil + ' ' + n + ' kali. Berapa peluang eksperimen ' + hasil + '? (Bentuk paling sederhana.)', visual: { type: 'tabelDua', judul: 'Hasil percobaan', baris: [{ label: 'Percobaan', ns: [N] }, { label: 'Kejadian', ns: [n] }] }, answer: ans,
      choices: susunQ(ans, [{ v: pec(n, N - n), why: 'Pembandingnya semua percobaan, bukan percobaan yang tidak ' + hasil + '.' }, { v: pec(1, 2), why: 'Benda ini tidak harus sama mungkin. Pakai hasil percobaan.' }, { v: pec(N - n, N), why: 'Itu peluang tidak ' + hasil + '.' }]),
      hints: ['Peluang eksperimen = banyak kejadian : banyak percobaan.', 'Banyak percobaan ' + N + '.', 'Lihat tabel hasil percobaan.', 'Tulis ' + n + '/' + N + ', lalu sederhanakan.', contohLain('Contoh: 50 lemparan dan 20 kali terbalik, peluang eksperimennya 20/50 = 2/5.')],
      hintVisual: { type: 'tabelDua', judul: 'Hasil percobaan', baris: [{ label: 'Percobaan', ns: [N] }, { label: 'Kejadian', ns: [n] }] },
    };
  }
  const N = pick([20, 40, 50]), n = pick([2, 4, 5, 10, 8, 15].filter((x) => x < N)), M = pick([100, 200, 300, 400, 500]), ans = (n * M) / N;
  if (!Number.isInteger(ans)) return genD4E();
  return {
    node: 'd4e', kind: 'prediksi', prompt: 'Dari ' + N + ' kali putaran, jarum berhenti di warna merah ' + n + ' kali. Berdasarkan percobaan itu, kira-kira berapa kali jarum berhenti di merah dalam ' + M + ' putaran?', visual: { type: 'tabelDua', judul: 'Putaran', baris: [{ label: 'Putaran', ns: [N, M] }, { label: 'Merah', ns: [n, null] }] }, answer: ans,
    choices: susunZ(ans, [{ v: n + (M - N), why: 'Perkiraannya berbanding senilai, jadi dikali, bukan ditambah selisihnya.' }, { v: n, why: 'Itu hasil ' + N + ' putaran saja.' }, { v: Number.isInteger(M / n) ? M / n : null, why: 'Kalikan peluang eksperimen dengan banyak putaran.' }]),
    hints: ['Peluang eksperimen merah = ' + n + '/' + N + '.', 'Perkiraan = peluang eksperimen × banyak putaran.', 'Lihat tabel: ' + M + ' putaran itu berapa kali ' + N + ' putaran?', M + ' adalah ' + M / N + ' kali ' + N + '. Kalikan ' + n + ' dengan ' + M / N + '.', contohLain('Contoh: 10 dari 40 putaran merah. Dalam 200 putaran kira-kira 50 kali merah.')],
    hintVisual: { type: 'tabelDua', judul: 'Putaran', baris: [{ label: 'Putaran', ns: [N, M] }, { label: 'Merah', ns: [n, null] }] },
  };
}

// =====================================================================
// Daftar level Pulau 4
// =====================================================================
export const NODES4: InfoNode[] = [
  // ---------- Bilangan ----------
  { id: 'b41', zona: 'bilangan4', title: 'Bilangan bulat', short: 'Bulat', gen: genB41,
    cp: 'CP fase D Bilangan: membaca, menulis, dan membandingkan bilangan bulat', cam: 'Cambridge 7Ni.01: integers (kode tidak dicek untuk membandingkan)',
    rumah: 'Baca suhu di ramalan cuaca kota-kota dunia, lalu urutkan dari yang paling dingin.' },
  { id: 'b42', zona: 'bilangan4', title: 'Tambah dan kurang bilangan bulat', short: '+ − bulat', gen: genB42,
    cp: 'CP fase D Bilangan: operasi hitung bilangan bulat', cam: 'Cambridge 7Ni.01: estimate, add and subtract integers',
    rumah: 'Main lift: mulai di lantai −2 (basemen), naik 5 lantai, turun 4 lantai. Di lantai berapa sekarang?' },
  { id: 'b43', zona: 'bilangan4', title: 'Kali dan bagi bilangan bulat', short: '× : bulat', gen: genB43,
    cp: 'CP fase D Bilangan: operasi hitung bilangan bulat', cam: 'Cambridge 7Ni.03: multiply and divide integers, including negative integers',
    rumah: 'Catat utang dan tabungan sebagai bilangan negatif dan positif, lalu hitung perubahan setelah beberapa minggu.' },
  { id: 'b44', zona: 'bilangan4', title: 'Bilangan rasional', short: 'Rasional', gen: genB44,
    cp: 'CP fase D Bilangan: membaca, menulis, dan membandingkan bilangan rasional dan desimal', cam: 'Cambridge 7Nf.01 (equivalence), 7Nf.06 (compare and order), 7Nf.07 (positive and negative decimals)',
    rumah: 'Cari tulisan diskon di toko, lalu ubah persennya menjadi pecahan dan desimal.' },
  { id: 'b45', zona: 'bilangan4', title: 'Pangkat dan akar', short: 'Pangkat', gen: genB45,
    cp: 'CP fase D Bilangan: bilangan berpangkat bulat positif, akar kuadrat dan akar pangkat tiga', cam: 'Cambridge 7Ni.06: squares and square roots, cubes and cube roots',
    rumah: 'Susun ubin persegi: 3 × 3, 4 × 4, 5 × 5. Berapa ubin untuk persegi berukuran 12 × 12?' },
  { id: 'b46', zona: 'bilangan4', title: 'Rasio', short: 'Rasio', gen: genB46,
    cp: 'CP fase D Bilangan: menggunakan rasio', cam: 'Cambridge 7Nf.10 (simplify ratios) dan 7Nf.11 (divide an amount in a ratio)',
    rumah: 'Bagi 30 kelereng untuk dua orang dengan rasio 2 : 3, lalu periksa jumlahnya.' },
  { id: 'b47', zona: 'bilangan4', title: 'Skala peta', short: 'Skala', gen: genB47,
    cp: 'CP fase D Bilangan: menyelesaikan masalah yang berkaitan dengan skala', cam: 'Cambridge 7Gp.01: use knowledge of scaling to interpret maps and plans',
    rumah: 'Ukur jarak dua kota di atlas dengan penggaris, lalu hitung jarak sebenarnya dari skalanya.' },
  { id: 'b48', zona: 'bilangan4', title: 'Laju dan harga satuan', short: 'Laju', gen: genB48,
    cp: 'CP fase D Bilangan: menyelesaikan masalah laju dan perbandingan senilai', cam: 'Cambridge 7Nf.09: unitary method for direct proportion',
    rumah: 'Bandingkan harga per kilogram dua ukuran kemasan beras di toko.' },
  { id: 'b4o', zona: 'bilangan4', title: 'Urutan operasi bilangan bulat', short: 'Urutan', gen: genB4O, bonus: true,
    cp: 'Urutan operasi dengan bilangan bulat dan pangkat', cam: 'Cambridge 7Ni.02: order of operations with brackets and positive indices',
    rumah: 'Tulis −3 + 4 × (−2) di kertas. Hitung bersama dan bahas mengapa hasilnya bukan −2.' },
  { id: 'b4p', zona: 'bilangan4', title: 'Pangkat 10 dan pembulatan', short: 'Desimal', gen: genB4P, bonus: true,
    cp: 'Perkalian dengan 10, 100, 1.000 dan pembulatan desimal', cam: 'Cambridge 7Np.01 (multiply and divide by powers of 10) dan 7Np.02 (round to decimal places)',
    rumah: 'Bulatkan harga bensin per liter ke ribuan terdekat dan ke satu tempat desimal.' },
  // ---------- Aljabar ----------
  { id: 'a41', zona: 'aljabar4', title: 'Bentuk aljabar', short: 'Bentuk', gen: genA41,
    cp: 'CP fase D Aljabar: menggunakan variabel untuk menyatakan nilai yang belum diketahui', cam: 'Cambridge 7Ae.01 (letters represent unknowns) dan 7Ae.02 (laws of arithmetic with algebraic terms)',
    rumah: 'Tulis harga n buku sebagai 4.000n, lalu hitung untuk n = 3 dan n = 5.' },
  { id: 'a42', zona: 'aljabar4', title: 'Menyederhanakan bentuk aljabar', short: 'Sederhana', gen: genA42,
    cp: 'CP fase D Aljabar: menyederhanakan bentuk aljabar', cam: 'Cambridge 7Ae.03: collect like terms and apply the distributive law with a constant',
    rumah: 'Kelompokkan belanjaan: 3 apel + 2 jeruk + 1 apel. Tulis sebagai 4a + 2j.' },
  { id: 'a43', zona: 'aljabar4', title: 'Kalimat dan rumus', short: 'Rumus', gen: genA43,
    cp: 'CP fase D Aljabar: menyatakan situasi ke dalam bentuk aljabar dan memakai rumus sederhana', cam: 'Cambridge 7Ae.04 (word description to expression) dan 7Ae.05 (single-operation formula)',
    rumah: 'Buat rumus biaya parkir: Rp2.000 jam pertama dan Rp1.000 setiap jam berikutnya.' },
  { id: 'a44', zona: 'aljabar4', title: 'Persamaan satu langkah', short: 'PLSV 1', gen: genA44,
    cp: 'CP fase D Aljabar: menyelesaikan persamaan linear satu variabel', cam: 'Cambridge 7Ae.06: one-step linear equations',
    rumah: 'Main tebak bilangan: "Bilanganku dikurangi 7 hasilnya −3. Bilangan apa?"' },
  { id: 'a45', zona: 'aljabar4', title: 'Persamaan dua langkah', short: 'PLSV 2', gen: genA45,
    cp: 'CP fase D Aljabar: menyelesaikan persamaan linear satu variabel', cam: 'Cambridge 7Ae.06: equations (persamaan dua langkah lebih dalam di Stage 8, kode tidak dicek)',
    rumah: 'Susun soal belanja: 3 buku dan satu tas Rp10.000 seharga Rp28.000. Berapa harga satu buku?' },
  { id: 'a4n', zona: 'aljabar4', title: 'Barisan dan suku ke-n', short: 'Suku ke-n', gen: genA4N, bonus: true,
    cp: 'Pola bilangan dan rumus suku ke-n', cam: 'Cambridge 7As.01 (term-to-term rules, integer sequences) dan 7As.02 (nth term n ± a, a × n)',
    rumah: 'Susun meja: 1 meja untuk 4 orang, 2 meja berjajar untuk 6 orang. Cari pola dan suku ke-10.' },
  { id: 'a4f', zona: 'aljabar4', title: 'Mesin fungsi', short: 'Fungsi', gen: genA4F, bonus: true,
    cp: 'Fungsi sebagai aturan masukan dan keluaran', cam: 'Cambridge 7As.03: generate outputs from a function and find inputs using inverse operations',
    rumah: 'Main mesin: satu orang memberi aturan rahasia "× 2 lalu + 3", yang lain menebak aturannya dari masukan dan keluaran.' },
  // ---------- Pengukuran ----------
  { id: 'u41', zona: 'ukur4', title: 'Unsur lingkaran', short: 'Lingkaran', gen: genU41,
    cp: 'CP fase D Pengukuran: unsur-unsur lingkaran', cam: 'Cambridge 7Gg.03: centre, radius, diameter, circumference, chord, tangent',
    rumah: 'Cari benda bundar di rumah (piring, jam dinding) dan tunjukkan pusat, jari-jari, dan diameternya.' },
  { id: 'u42', zona: 'ukur4', title: 'Keliling lingkaran', short: 'Keliling', gen: genU42,
    cp: 'CP fase D Pengukuran: menentukan keliling lingkaran', cam: 'Cambridge 8Gg.02: circumference of a circle (Stage 8; di sini diajarkan di kelas 7 sesuai cetak biru)',
    rumah: 'Lilitkan benang pada kaleng susu, ukur panjangnya, lalu bagi dengan diameternya. Hasilnya mendekati π.' },
  { id: 'u43', zona: 'ukur4', title: 'Sudut pada garis dan titik', short: 'Sudut', gen: genU43,
    cp: 'CP fase D Pengukuran: mengukur sudut dan menerapkan sifat garis dan sudut', cam: 'Cambridge 7Gg.12 (angles around a point) dan 7Gg.13 (intersecting lines)',
    rumah: 'Gunting kertas berbentuk lingkaran, lipat menjadi beberapa sudut, lalu ukur dan jumlahkan.' },
  { id: 'u44', zona: 'ukur4', title: 'Sudut pada garis sejajar', short: 'Sejajar', gen: genU44,
    cp: 'CP fase D Pengukuran: hubungan sudut pada garis sejajar yang dipotong garis lain', cam: 'Cambridge 7Gg.13: parallel lines and transversals',
    rumah: 'Cari garis sejajar di jalan, rel, atau jendela, lalu tunjukkan pasangan sudut sehadap.' },
  { id: 'u45', zona: 'ukur4', title: 'Satuan luas', short: 'Satuan', gen: genU45,
    cp: 'CP fase D Pengukuran: mengukur dengan satuan baku dan mengubah satuan', cam: 'Cambridge 7Gg.04: convert between metric units of area (ha, m², cm², mm²)',
    rumah: 'Ukur lantai kamar dan satu ubin, lalu hitung banyak ubinnya. Periksa dengan menghitung langsung.' },
  { id: 'u4v', zona: 'ukur4', title: 'Volume kubus dan balok', short: 'Volume', gen: genU4V, bonus: true,
    cp: 'Volume kubus dan balok (fase D bagian tengah, dikenalkan lebih awal)', cam: 'Cambridge 7Gg.07: volume of cubes and cuboids',
    rumah: 'Ukur kardus susu dan hitung volumenya, lalu bandingkan dengan isi yang tertulis.' },
  { id: 'u4s', zona: 'ukur4', title: 'Luas permukaan kubus dan balok', short: 'Permukaan', gen: genU4S, bonus: true,
    cp: 'Luas permukaan kubus dan balok (fase D bagian tengah, dikenalkan lebih awal)', cam: 'Cambridge 7Gg.09: surface area of cubes and cuboids',
    rumah: 'Buka kardus bekas menjadi jaring-jaring, ukur setiap sisinya, dan hitung luas kertasnya.' },
  // ---------- Geometri ----------
  { id: 'g41', zona: 'geo4', title: 'Segi banyak beraturan', short: 'Segi banyak', gen: genG41,
    cp: 'CP fase D Geometri: sifat-sifat segi banyak', cam: 'Cambridge 7Gg.01: regular polygons and their properties',
    rumah: 'Cari segi banyak di sekitar: rambu (segi delapan), sarang lebah (segi enam), lalu hitung sumbu simetrinya.' },
  { id: 'g42', zona: 'geo4', title: 'Sudut dalam segi banyak', short: 'Sudut segi', gen: genG42,
    cp: 'CP fase D Geometri: hubungan antarsudut pada bangun datar', cam: 'Cambridge 7Gg.11: angles in a quadrilateral sum to 360°',
    rumah: 'Gunting segi empat dari kertas, sobek keempat sudutnya, lalu susun mengelilingi satu titik.' },
  { id: 'g43', zona: 'geo4', title: 'Bidang Kartesius', short: 'Kartesius', gen: genG43,
    cp: 'CP fase D Geometri: menentukan posisi pada bidang Kartesius', cam: 'Cambridge 7Gp.02: distance between two coordinates sharing an x or y value',
    rumah: 'Gambar sumbu x dan y di kertas berpetak, lalu main kapal selam dengan koordinat negatif.' },
  { id: 'g44', zona: 'geo4', title: 'Simetri dan kekongruenan', short: 'Kongruen', gen: genG44,
    cp: 'CP fase D Geometri: kekongruenan bangun datar', cam: 'Cambridge 7Gg.02 (congruent shapes) dan 7Gg.10 (reflective and rotational symmetry)',
    rumah: 'Gunting dua segitiga yang sama, lalu balik dan putar satu untuk menutupi yang lain.' },
  { id: 'g4r', zona: 'geo4', title: 'Cermin dan putar di koordinat', short: 'Cermin', gen: genG4R, bonus: true,
    cp: 'Refleksi dan rotasi pada bidang Kartesius (fase D bagian akhir, dikenalkan lebih awal)', cam: 'Cambridge 7Gp.04 (reflect in the x- or y-axis) dan 7Gp.05 (rotate 90° and 180°)',
    rumah: 'Gambar segitiga di kuadran I, lalu gambar bayangannya bila dicerminkan terhadap sumbu x dan sumbu y.' },
  { id: 'g4d', zona: 'geo4', title: 'Dilatasi', short: 'Dilatasi', gen: genG4D, bonus: true,
    cp: 'Dilatasi (fase D bagian akhir, dikenalkan lebih awal)', cam: 'Cambridge 7Gp.06: enlarge 2D shapes by a positive integer scale factor',
    rumah: 'Perbesar gambar persegi panjang di kertas berpetak dengan faktor skala 2 dan 3, lalu bandingkan.' },
  // ---------- Data ----------
  { id: 'd41', zona: 'data4', title: 'Pertanyaan dan pengumpulan data', short: 'Kumpul data', gen: genD41,
    cp: 'CP fase D Analisis Data: merumuskan pertanyaan dan mengumpulkan data', cam: 'Cambridge 7Ss.01 (data collection and sampling methods) dan 7Ss.02 (sample size)',
    rumah: 'Susun satu pertanyaan survei untuk keluarga besar, lalu tentukan siapa saja yang akan ditanya.' },
  { id: 'd42', zona: 'data4', title: 'Mean, median, modus, jangkauan', short: 'Pemusatan', gen: genD42,
    cp: 'CP fase D Analisis Data: menentukan rata-rata, median, modus, dan jangkauan', cam: 'Cambridge 7Ss.04: mode, median, mean and range for large data sets',
    rumah: 'Catat suhu terendah selama seminggu dari ramalan cuaca, lalu hitung rata-rata dan jangkauannya.' },
  { id: 'd43', zona: 'data4', title: 'Diagram batang dan lingkaran', short: 'Diagram', gen: genD43,
    cp: 'CP fase D Analisis Data: menyajikan dan menafsirkan data dengan diagram batang dan diagram lingkaran', cam: 'Cambridge 7Ss.03: dual bar charts, pie charts, choosing a representation',
    rumah: 'Gambar diagram lingkaran pengeluaran uang saku seminggu.' },
  { id: 'd44', zona: 'data4', title: 'Skala peluang 0 sampai 1', short: 'Skala 0–1', gen: genD44,
    cp: 'CP fase D Peluang: memahami peluang kejadian sederhana', cam: 'Cambridge 7Sp.01 (likelihood language) dan 7Sp.02 (probabilities from 0 to 1 as fractions, decimals, percentages)',
    rumah: 'Tempel kertas bergaris 0 sampai 1 di dinding, lalu letakkan kartu kejadian sehari-hari pada garis itu.' },
  { id: 'd45', zona: 'data4', title: 'Peluang teoretis', short: 'Peluang', gen: genD45,
    cp: 'CP fase D Peluang: menentukan peluang teoretis', cam: 'Cambridge 7Sp.03 (equally likely outcomes) dan 7Sp.04 (theoretical probability)',
    rumah: 'Masukkan kancing berwarna ke kantong, hitung peluang setiap warna, lalu coba ambil 20 kali.' },
  { id: 'd4p', zona: 'data4', title: 'Diagram pencar', short: 'Pencar', gen: genD4P, bonus: true,
    cp: 'Hubungan dua data dengan diagram pencar (dikenalkan lebih awal)', cam: 'Cambridge 7Ss.03 (scatter graphs) dan 7Ss.05 (interpret data)',
    rumah: 'Catat lama tidur dan rasa segar (skala 1 sampai 10) selama seminggu, lalu gambar diagram pencarnya.' },
  { id: 'd4e', zona: 'data4', title: 'Peluang eksperimen', short: 'Eksperimen', gen: genD4E, bonus: true,
    cp: 'Peluang empiris (fase D bagian tengah, dikenalkan lebih awal)', cam: 'Cambridge 7Sp.05: chance experiments and experimental probabilities',
    rumah: 'Lempar tutup botol 50 kali, catat berapa kali terbalik, lalu hitung peluang eksperimennya.' },
];

// =====================================================================
// Misi Peta Harta Karun: peta berskala dengan arah dan jarak sebenarnya
// =====================================================================
export const ARAH = ['Utara', 'Timur', 'Selatan', 'Barat'];
export const arahDari = (a: Titik, b: Titik) => (b[0] > a[0] ? 'Timur' : b[0] < a[0] ? 'Barat' : b[1] > a[1] ? 'Utara' : 'Selatan');
export interface Harta { maks: number; S: number; perPetak: number; tempat: { n: string; x: number; y: number }[]; harta: Titik; laju: number }
export interface LangkahHarta { id: string; tanya: string; jawab: number | string; satuan: string; hints: string[]; salah: Calon[]; pilihan?: string[] }
export interface RuteHarta { dari: string; ke: string; arah: string; petak: number; meter: number }
const MAKS_PETA = 5;
export function hartaBaru(): Harta {
  for (;;) {
    const x0 = ri(-5, -1), x1 = ri(1, 5), y0 = ri(-5, -1), y1 = ri(1, 5), kiri = Math.random() < 0.5;
    const D: Titik = kiri ? [x0, y0] : [x1, y0], K: Titik = kiri ? [x1, y0] : [x0, y0], B: Titik = [K[0], y1];
    let x2 = 0;
    do { x2 = ri(-5, 5); } while (Math.abs(x2 - B[0]) < 2 || x2 === D[0]);
    const H: Titik = [x2, y1];
    if (Math.abs(K[0] - D[0]) < 3 || Math.abs(B[1] - K[1]) < 3) continue;
    const S = pick([2000, 5000, 10000]), perPetak = S / 100;
    const petak = Math.abs(K[0] - D[0]) + Math.abs(B[1] - K[1]) + Math.abs(H[0] - B[0]), total = petak * perPetak;
    const laju = shuffle([40, 50, 60, 80, 100]).find((v) => total % v === 0 && total / v >= 3);
    if (!laju) continue;
    const tempat = [{ n: 'Dermaga', x: D[0], y: D[1] }, { n: 'Pohon Kelapa', x: K[0], y: K[1] }, { n: 'Batu Besar', x: B[0], y: B[1] }];
    return { maks: MAKS_PETA, S, perPetak, tempat, harta: H, laju };
  }
}
/** Memeriksa titik yang diketuk anak sebagai letak harta. */
export function cekHarta(H: Harta, x: number, y: number): { ok: boolean; pesan: string } {
  const [hx, hy] = H.harta;
  if (x === hx && y === hy) return { ok: true, pesan: 'Tepat! Harta ada di ' + koordL(hx, hy) + '.' };
  if (x === hy && y === hx) return { ok: false, pesan: 'Itu titik ' + koordL(x, y) + '. Urutannya tertukar: x (mendatar) dulu, baru y (tegak).' };
  if (x === -hx && y === hy) return { ok: false, pesan: 'Itu titik ' + koordL(x, y) + '. Periksa tanda x: negatif berarti di kiri sumbu y.' };
  if (x === hx && y === -hy) return { ok: false, pesan: 'Itu titik ' + koordL(x, y) + '. Periksa tanda y: negatif berarti di bawah sumbu x.' };
  return { ok: false, pesan: 'Itu titik ' + koordL(x, y) + '. Mulai dari titik asal (0, 0): melangkah sesuai x dulu, lalu sesuai y.' };
}
export function ruteHarta(H: Harta): RuteHarta[] {
  const [D, K, B] = H.tempat.map((t) => [t.x, t.y] as Titik), titik: [string, Titik][] = [['Dermaga', D], ['Pohon Kelapa', K], ['Batu Besar', B], ['Harta', H.harta]];
  return titik.slice(1).map(([n, p], i) => { const [m, q] = titik[i], petak = Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]); return { dari: m, ke: n, arah: arahDari(q, p), petak, meter: petak * H.perPetak }; });
}
export function langkahHarta(H: Harta): LangkahHarta[] {
  const R = ruteHarta(H), total = R.reduce((s, r) => s + r.meter, 0), [r1, r2, r3] = R, pp = H.perPetak;
  const ex = (s: string) => contohLain(s);
  const arahHint = (r: RuteHarta): string[] => ['Di peta, utara ke atas, timur ke kanan, selatan ke bawah, dan barat ke kiri.', 'Lihat posisi ' + r.ke + ' dibandingkan ' + r.dari + '.', 'Lihat mata angin di pojok peta.', 'Dari ' + r.dari + ', apakah ' + r.ke + ' ada di atas, kanan, bawah, atau kiri?', ex('Contoh: dari (−3, 2) ke (4, 2), x bertambah, jadi bergerak ke kanan, yaitu ke timur.')];
  const arahSalah = (r: RuteHarta): Calon[] => ARAH.filter((a) => a !== r.arah).map((a) => ({ v: a, why: a + ' berarti ke ' + ({ Utara: 'atas', Timur: 'kanan', Selatan: 'bawah', Barat: 'kiri' } as Record<string, string>)[a] + ' di peta. Periksa posisi ' + r.ke + '.' }));
  const meterHint = (r: RuteHarta): string[] => ['Skala ' + skalaL(H.S) + ' berarti 1 cm di peta = ' + fmtN(H.S) + ' cm sebenarnya. Di peta ini 1 petak = 1 cm.', 'Jadi 1 petak = ' + fmtN(H.S) + ' cm = ' + pp + ' m sebenarnya.', 'Hitung dulu berapa petak dari ' + r.dari + ' ke ' + r.ke + '.', 'Ada ' + r.petak + ' petak. Kalikan dengan ' + pp + ' m.', ex('Contoh: 6 petak dengan 1 petak = 50 m, jaraknya 300 m.')];
  const meterSalah = (r: RuteHarta): Calon[] => [{ v: r.petak, why: 'Itu jaraknya di peta (petak). Ubah ke meter dengan skala.' }, { v: r.petak * H.S, why: 'Itu dalam cm. Ubah ke meter: bagi 100.' }, { v: (r.petak + 1) * pp, why: 'Hitung langkah petaknya, bukan banyak titik pada garis.' }];
  return [
    { id: 'petak1', tanya: 'Rute dimulai dari Dermaga ke Pohon Kelapa. Berapa petak jaraknya di peta?', jawab: r1.petak, satuan: 'petak',
      hints: ['Jarak dua titik dengan y yang sama adalah selisih koordinat x-nya.', 'Dermaga di ' + koordL(H.tempat[0].x, H.tempat[0].y) + ' dan Pohon Kelapa di ' + koordL(H.tempat[1].x, H.tempat[1].y) + '.', 'Hitung langkah di peta dari Dermaga ke Pohon Kelapa.', 'Hitung ' + Z(Math.max(H.tempat[0].x, H.tempat[1].x)) + ' − ' + par(Math.min(H.tempat[0].x, H.tempat[1].x)) + '.', ex('Contoh: dari (−3, −2) ke (4, −2) jaraknya 4 − (−3) = 7 petak.')],
      salah: [{ v: Math.abs(Math.abs(H.tempat[0].x) - Math.abs(H.tempat[1].x)), why: 'Kedua titik ada di sisi yang berbeda dari sumbu y, jadi jaraknya dijumlah.' }, { v: r1.petak + 1, why: 'Hitung langkahnya, bukan banyak titik.' }] },
    { id: 'arah1', tanya: 'Ke arah mana dari Dermaga ke Pohon Kelapa?', jawab: r1.arah, satuan: '', pilihan: ARAH, hints: arahHint(r1), salah: arahSalah(r1) },
    { id: 'meter1', tanya: 'Skala peta ' + skalaL(H.S) + ' dan 1 petak = 1 cm. Berapa meter jarak sebenarnya dari Dermaga ke Pohon Kelapa?', jawab: r1.meter, satuan: 'm', hints: meterHint(r1), salah: meterSalah(r1) },
    { id: 'arah2', tanya: 'Dari Pohon Kelapa ke Batu Besar, ke arah mana?', jawab: r2.arah, satuan: '', pilihan: ARAH, hints: arahHint(r2), salah: arahSalah(r2) },
    { id: 'meter2', tanya: 'Berapa meter jarak sebenarnya dari Pohon Kelapa ke Batu Besar?', jawab: r2.meter, satuan: 'm', hints: meterHint(r2), salah: meterSalah(r2) },
    { id: 'arah3', tanya: 'Dari Batu Besar ke Harta, ke arah mana?', jawab: r3.arah, satuan: '', pilihan: ARAH, hints: arahHint(r3), salah: arahSalah(r3) },
    { id: 'meter3', tanya: 'Berapa meter jarak sebenarnya dari Batu Besar ke Harta?', jawab: r3.meter, satuan: 'm', hints: meterHint(r3), salah: meterSalah(r3) },
    { id: 'total', tanya: 'Berapa meter panjang seluruh rute dari Dermaga sampai Harta?', jawab: total, satuan: 'm',
      hints: ['Jumlahkan ketiga bagian rute.', 'Bagian rutenya ' + r1.meter + ' m, ' + r2.meter + ' m, dan ' + r3.meter + ' m.', 'Bisa juga: jumlahkan semua petak, lalu kalikan ' + pp + ' m.', 'Jumlahkan ' + r1.meter + ' + ' + r2.meter + ' dulu, lalu tambahkan ' + r3.meter + '.', ex('Contoh: 350 m + 300 m + 150 m = 800 m.')],
      salah: [{ v: R.reduce((s, r) => s + r.petak, 0), why: 'Itu jumlah petaknya. Ubah ke meter.' }, { v: r1.meter + r2.meter, why: 'Bagian ketiga belum dijumlahkan.' }] },
    { id: 'waktu', tanya: 'Kamu berjalan dengan laju ' + H.laju + ' m per menit. Berapa menit waktu yang diperlukan untuk seluruh rute?', jawab: total / H.laju, satuan: 'menit',
      hints: ['Laju ' + H.laju + ' m per menit: setiap menit berjalan ' + H.laju + ' m.', 'Waktu = jarak : laju.', 'Isi tabel: 1 menit ' + H.laju + ' m, 2 menit ' + 2 * H.laju + ' m, dan seterusnya.', 'Hitung ' + fmtN(total) + ' : ' + H.laju + '.', ex('Contoh: 800 m dengan laju 50 m per menit butuh 16 menit.')],
      salah: [{ v: total - H.laju, why: 'Waktu = jarak : laju, bukan dikurangi.' }, { v: total * H.laju <= 10000000 ? total * H.laju : null, why: 'Waktu = jarak : laju, bukan dikali.' }] },
  ];
}
