/* Alsyams Math Quest: mesin soal Pulau 3, Benteng Pecahan (kelas 5–6, Kurikulum Merdeka fase C).
   Lima zona sesuai elemen CP: Bilangan, Aljabar, Pengukuran, Geometri, Analisis Data dan Peluang, ditambah level tambahan
   dan misi Taman Sekolah. Polanya sama dengan Pulau 1 dan 2: kunci, pengecoh dengan penjelasan, lima tingkat petunjuk
   (petunjuk 1 sampai 4 tidak menyebut jawaban), dan gambar bantu. Tanpa DOM, supaya bisa diuji dengan Node. */
import type { Sumbu } from './sumbu.ts';
import { pick, ri, shuffle, susun as susunA, susunP as susunPA } from './acak.ts';
import type { Calon as CalonE, InfoNode, Nilai, Pilihan, Soal, Visual } from './engine.ts';
import { fmtN, katab, type Titik } from './pulau2.ts';

type Calon = Omit<CalonE, 'v'> & { v: Nilai | null };
const bersih = (cs: (Calon | null)[]): CalonE[] => cs.filter((c): c is CalonE => c != null && c.v != null);
const susun = (answer: Nilai, cands: (Calon | null)[], n = 4, opts: { max?: number; min?: number; fmt?: (v: Nilai) => string } = {}) => susunA(answer, bersih(cands), n, opts);
const susunP = (jawab: CalonE, cands: (Calon | null)[], n = 4) => susunPA(jawab, bersih(cands), n);

export type Sel = number[];
export type VisualP3 =
  | { type: 'nilaiTempat3'; ns: (number | null)[]; sorot?: number }
  | { type: 'susun5'; a: number; b: number; op: '+' | '−' }
  | { type: 'lembar'; uang: number[]; judul?: string }
  | { type: 'kelipatan'; baris: { label: string; ns: number[] }[] }
  | { type: 'pecahanCampur'; bar: { n: number; d: number; label?: string }[] }
  | { type: 'garisDes'; lo: number; hi: number; panah?: number; label?: boolean; titik?: number[] }
  | { type: 'ekspresi'; token: string[]; sorot?: number[] }
  | { type: 'polaKali'; ns: (number | null)[]; label?: string[] }
  | { type: 'rasio'; grup: { warna: string; n: number }[]; kelompok?: number; campur?: boolean }
  | { type: 'tabelDua'; judul: string; baris: { label: string; ns: (number | null)[] }[] }
  | { type: 'bangunUkur'; titik: Titik[]; label: (string | null)[]; tinggi?: { dari: Titik; ke: Titik; label: string }; potong?: Titik[][]; satuan?: string; petak?: boolean }
  | { type: 'garisWaktu'; mulai: number; selesai: number | null; bantu?: boolean }
  | { type: 'busur'; sudut: number; tanpaSkala?: boolean }
  | { type: 'sudutPotong'; arah: number[]; tahu: number; tanya?: number; nilai: number; bantu?: boolean }
  | { type: 'segitigaSudut'; titik: Titik[]; label: (string | null)[] }
  | { type: 'iso3'; peta: number[][] }
  | { type: 'denah'; peta: number[][] }
  | { type: 'tampak'; sel: Sel[]; w: number; h: number }
  | { type: 'petaPetak'; tempat: { n: string; x: number; y: number }[]; jejak?: Sel[] }
  | { type: 'ruang3'; b: string }
  | { type: 'koord4'; titik: { n: string; x: number; y: number }[]; maks: number }
  | { type: 'transGrid'; w: number; h: number; asal: Sel[]; hasil?: Sel[]; cermin?: { x?: number; y?: number }; pusat?: Sel }
  | { type: 'dataMentah'; judul: string; nilai: (number | string)[]; urut?: boolean }
  | { type: 'batang3'; judul: string; sumbu: Sumbu; baris: { label: string; n: number }[]; skala: number; maks: number; bantu?: boolean }
  | { type: 'putar3'; sektor: string[] }
  | { type: 'dadu'; sisi: number[] }
  | { type: 'lingkaran'; judul: string; bagian: { label: string; n: number }[]; bantu?: boolean }
  | { type: 'taman'; w: number; h: number; taman: Sel[]; bunga?: Sel[]; ukuran?: boolean };

// ---------- alat bantu ----------
export const rp = (n: number) => 'Rp' + fmtN(n);
const fmtV = (v: Nilai) => (typeof v === 'number' ? fmtN(v) : String(v));
const fmtRp = (v: Nilai) => rp(Number(v));
const besar1 = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const contohLain = (s: string) => s + ' Sekarang coba soalmu.';
export const fpb = (a: number, b: number): number => (b ? fpb(b, a % b) : a);
export const kpk = (a: number, b: number) => (a / fpb(a, b)) * b;
/** Nama bilangan 0 sampai 1.000.000 dalam Bahasa Indonesia. */
export function katajt(n: number): string {
  if (n < 0 || n > 1000000 || n !== Math.floor(n)) throw new Error('katajt() 0..1000000');
  if (n === 1000000) return 'satu juta';
  const rb = Math.floor(n / 1000), sisa = n % 1000, bag: string[] = [];
  if (rb) bag.push(rb === 1 ? 'seribu' : katab(rb) + ' ribu');
  if (sisa || !rb) bag.push(katab(sisa));
  return bag.join(' ');
}
/** Pecahan dalam bentuk paling sederhana; pecahan biasa lebih dari 1 ditulis sebagai pecahan campuran: "2 1/3". */
export function pec(n: number, d: number): string {
  if (d < 0) { n = -n; d = -d; }
  const g = fpb(Math.abs(n), d) || 1;
  n /= g; d /= g;
  if (n % d === 0) return String(n / d);
  if (n > d) return Math.floor(n / d) + ' ' + (n % d) + '/' + d;
  return n + '/' + d;
}
/** Pecahan apa adanya (tanpa disederhanakan), untuk pengecoh "belum disederhanakan". */
const pecMentah = (n: number, d: number) => n + '/' + d;
/** Desimal satu atau dua angka di belakang koma dari bilangan per sepuluh. */
export const des = (per10: number) => (per10 < 0 ? '−' : '') + Math.floor(Math.abs(per10) / 10) + ',' + (Math.abs(per10) % 10);
/** Susun pilihan pecahan: nilai pengecoh harus berbeda dari jawaban dan satu sama lain. */
function susunPec(an: number, ad: number, cands: { n: number; d: number; why: string; mentah?: boolean }[], k = 4): Pilihan[] {
  const nilai = new Set<number>([an / ad]), lbl = new Set<string>([pec(an, ad)]), out: CalonE[] = [];
  for (const c of cands) {
    if (out.length >= k - 1 || c.d <= 0 || c.n < 0) continue;
    const v = c.n / c.d, l = c.mentah ? pecMentah(c.n, c.d) : pec(c.n, c.d);
    if ([...nilai].some((x) => Math.abs(x - v) < 1e-9) || lbl.has(l)) continue;
    nilai.add(v); lbl.add(l); out.push({ v: l, why: c.why });
  }
  return susunPA({ v: pec(an, ad), why: null }, out, k);
}

/** Nilai pecahan atau desimal dari labelnya, untuk membuang pengecoh yang nilainya sama dengan jawaban. */
export function nilaiLabel(t: string): number {
  if (/,/.test(t)) return Number(t.replace('−', '-').replace(',', '.'));
  const m = t.match(/^(\d+)(?: (\d+)\/(\d+))?$|^(\d+)\/(\d+)$/);
  if (!m) return NaN;
  if (m[4]) return +m[4] / +m[5];
  return +m[1] + (m[2] ? +m[2] / +m[3] : 0);
}
function susunNilai(jawab: string, cands: ({ v: string | null; why: string } | null)[], k = 4): Pilihan[] {
  const out: CalonE[] = [], vals = [nilaiLabel(jawab)], lbl = new Set([jawab]);
  for (const c of cands) {
    if (!c || c.v == null || out.length >= k - 1) continue;
    const x = nilaiLabel(c.v);
    if (!Number.isFinite(x) || lbl.has(c.v) || vals.some((y) => Math.abs(y - x) < 1e-9)) continue;
    vals.push(x); lbl.add(c.v); out.push({ v: c.v, why: c.why });
  }
  return susunPA({ v: jawab, why: null }, out, k);
}

// =====================================================================
// Zona Bilangan
// =====================================================================
const TEMPAT6 = ['ratus ribuan', 'puluh ribuan', 'ribuan', 'ratusan', 'puluhan', 'satuan'];
const digit6 = (n: number) => String(n).padStart(6, '0').split('').map(Number);
function enamAngka(bolehNol = true): number {
  for (;;) {
    const d = [ri(1, 9), ri(0, 9), ri(0, 9), ri(0, 9), ri(0, 9), ri(0, 9)];
    if (new Set(d).size === 6 && (bolehNol || !d.includes(0))) return Number(d.join(''));
  }
}
const tanpaNol6 = (n: number) => Number(digit6(n).filter((x, i) => x || i === 0).join(''));

// B31: bilangan cacah sampai 1.000.000
function genB31(): Soal {
  const r = Math.random();
  if (r < 0.3) {
    const n = enamAngka(false), d = digit6(n), i = ri(0, 5), x = d[i], nilai = x * 10 ** (5 - i);
    const lain = [0, 1, 2, 3, 4, 5].filter((j) => j !== i).sort((a, b) => Math.abs(a - i) - Math.abs(b - i)).map((j) => x * 10 ** (5 - j));
    return {
      node: 'b31', kind: 'nilaiAngka6', prompt: 'Pada bilangan ' + fmtN(n) + ', angka ' + x + ' bernilai berapa?', visual: { type: 'nilaiTempat3', ns: [n] }, answer: nilai,
      choices: susun(nilai, [...lain.map((v) => ({ v, why: 'Angka ' + x + ' tidak berada di tempat itu. Hitung tempatnya dari kanan.' })), { v: x, why: 'Itu angkanya saja. Nilainya tergantung tempatnya.' }], 4, { max: 1000000, fmt: fmtV }),
      hints: ['Nilai sebuah angka tergantung tempatnya.', 'Hitung tempatnya dari kanan: satuan, puluhan, ratusan, ribuan, puluh ribuan, ratus ribuan.',
        'Lihat tabel nilai tempat. Cari kolom tempat angka ' + x + ' berada.', 'Angka ' + x + ' ada di kolom ' + TEMPAT6[i] + '. ' + (x === 1 ? 'Tulis angka itu, lalu ganti semua angka di kanannya dengan 0.' : 'Satu angka di kolom itu bernilai ' + fmtN(10 ** (5 - i)) + '. Kalikan dengan ' + x + '.'),
        contohLain('Contoh: pada 352.814, angka 5 ada di tempat puluh ribuan, jadi nilainya 50.000.')],
      hintVisual: { type: 'nilaiTempat3', ns: [n], sorot: i },
    };
  }
  if (r < 0.55) {
    const d = [ri(1, 9), ...Array.from({ length: 5 }, () => (Math.random() < 0.3 ? 0 : ri(1, 9)))];
    const n = Number(d.join('')), tn = tanpaNol6(n);
    return {
      node: 'b31', kind: 'kataBilangan6', prompt: 'Tulis dengan angka: "' + katajt(n) + '"', say: 'Tulis dengan angka: ' + katajt(n), visual: null, answer: n,
      choices: susun(n, [
        { v: tn !== n ? tn : null, why: 'Tempat yang tidak disebut tetap ditulis 0, supaya angka lain tidak bergeser.' },
        { v: Number(String(d[0]) + String(d[1]) + '0' + d.slice(2).join('')) <= 1000000 && d[1] ? Number(String(d[0]) + String(d[1]) + '0' + d.slice(2).join('')) : null, why: 'Terlalu banyak angka. Bilangan ratus ribuan hanya punya enam angka.' },
        { v: d[0] * 100000 + d[2] * 10000 + d[1] * 1000 + d[3] * 100 + d[4] * 10 + d[5], why: 'Puluh ribuan dan ribuannya tertukar. Dengarkan lagi bagian sebelum kata "ribu".' },
        { v: n + 1000 <= 999999 ? n + 1000 : n - 1000, why: 'Lihat lagi angka ribuannya.' },
        { v: n + 10 <= 999999 ? n + 10 : n - 10, why: 'Hampir! Lihat lagi angka puluhannya.' },
      ], 4, { max: 1000000, fmt: fmtV }),
      hints: ['Pisahkan kalimatnya di kata "ribu": bagian sebelum dan sesudahnya.', 'Bagian sebelum "ribu" mengisi tiga tempat ribuan. Bagian sesudahnya mengisi ratusan, puluhan, dan satuan.',
        'Lihat tabel nilai tempat. Isi keenam kolom satu per satu.', 'Angka paling kiri adalah ' + d[0] + '. Tempat yang tidak disebut ditulis 0.',
        contohLain('Contoh: "dua ratus lima ribu empat puluh" ditulis 205.040.')],
      hintVisual: { type: 'nilaiTempat3', ns: [null] },
    };
  }
  if (r < 0.8) {
    const a = enamAngka();
    let b = a;
    const pola = ri(0, 2), da = digit6(a);
    if (pola === 0) b = Number([da[0], da[2], da[1], da[3], da[4], da[5]].join(''));
    else if (pola === 1) b = a + pick([-1, 1]) * ri(1, 9) * 1000;
    else b = a + pick([-1, 1]) * ri(1, 9) * 10;
    if (b < 100000 || b > 999999 || Math.random() < 0.12) b = a;
    const ans = a > b ? '>' : a < b ? '<' : '=';
    const i = digit6(a).findIndex((x, k) => x !== digit6(b)[k]);
    return {
      node: 'b31', kind: 'tanda6', prompt: fmtN(a) + ' __ ' + fmtN(b), say: fmtN(a) + ' titik-titik ' + fmtN(b) + '. Lebih besar, lebih kecil, atau sama?', visual: null, answer: ans,
      choices: [
        { v: '>', label: '>', why: ans === '>' ? null : 'Tanda > artinya bilangan kiri lebih besar. Bandingkan dari angka paling kiri.' },
        { v: '<', label: '<', why: ans === '<' ? null : 'Tanda < artinya bilangan kiri lebih kecil. Bandingkan dari angka paling kiri.' },
        { v: '=', label: '=', why: ans === '=' ? null : 'Tanda sama dengan hanya untuk dua bilangan yang persis sama.' },
      ],
      hints: ['Kedua bilangan punya enam angka. Bandingkan dari tempat paling kiri.', 'Kalau angka di satu tempat sama, pindah ke tempat di kanannya.',
        'Lihat tabel nilai tempat: kedua bilangan disusun bertumpuk.', i < 0 ? 'Bandingkan setiap kolom dari kiri. Apakah ada kolom yang berbeda?' : 'Kolom pertama yang berbeda adalah ' + TEMPAT6[i] + '. Angka mana yang lebih besar di kolom itu?',
        contohLain('Contoh: 452.130 dan 425.130. Ratus ribuannya sama, puluh ribuannya 5 dan 2, jadi 452.130 lebih besar.')],
      hintVisual: { type: 'nilaiTempat3', ns: [a, b], sorot: i < 0 ? undefined : i },
    };
  }
  const n = ri(1, 9) * 100000 + pick([0, ri(1, 9)]) * 10000 + ri(1, 9) * 1000 + pick([0, ri(1, 9)]) * 100 + ri(0, 9) * 10 + ri(1, 9);
  const d = digit6(n), suku = shuffle(d.map((x, i) => x * 10 ** (5 - i)).filter((v) => v > 0)), tn = tanpaNol6(n);
  return {
    node: 'b31', kind: 'bentukPanjang6', prompt: suku.map(fmtN).join(' + ') + ' = ?', visual: null, answer: n,
    choices: susun(n, [
      { v: tn !== n ? tn : null, why: 'Tempat yang kosong harus ditulis 0.' },
      { v: d.reduce((s, x) => s + x, 0), why: 'Angka-angkanya dijumlahkan. Ingat nilai setiap tempat.' },
      { v: n + 10000 <= 999999 ? n + 10000 : n - 10000, why: 'Lihat lagi angka puluh ribuannya.' },
      { v: d[0] * 100000 + d[2] * 10000 + d[1] * 1000 + d[3] * 100 + d[4] * 10 + d[5], why: 'Dua tempat tertukar. Urutkan suku dari yang terbesar dulu.' },
    ], 4, { max: 1000000, fmt: fmtV }),
    hints: ['Ini bentuk panjang: setiap suku mengisi satu tempat.', 'Urutkan suku dari yang terbesar: ratus ribuan, puluh ribuan, ribuan, dan seterusnya.',
      'Lihat tabel nilai tempat dengan enam kolom.', 'Angka ratus ribuannya ' + d[0] + '. Tulis angka setiap tempat. Tempat yang tidak ada ditulis 0.',
      contohLain('Contoh: 400.000 + 7 + 3.000 + 50 = 403.057.')],
    hintVisual: { type: 'nilaiTempat3', ns: [null] },
  };
}

// B32: operasi hitung sampai 100.000
const tanpaSimpan5 = (a: number, b: number) => { const x = String(a).padStart(5, '0'), y = String(b).padStart(5, '0'); return Number(x.split('').map((c, i) => (Number(c) + Number(y[i])) % 10).join('')); };
const kurangTerbalik5 = (a: number, b: number) => { const x = String(a).padStart(5, '0'), y = String(b).padStart(5, '0'); return Number(x.split('').map((c, i) => Math.abs(Number(c) - Number(y[i]))).join('')); };
function genB32(): Soal {
  const r = Math.random();
  if (r < 0.25) {
    const a = ri(10000, 69999), b = ri(10000, 99999 - a), ans = a + b;
    return {
      node: 'b32', kind: 'tambah5', prompt: fmtN(a) + ' + ' + fmtN(b) + ' = ?', visual: null, answer: ans,
      choices: susun(ans, [
        { v: tanpaSimpan5(a, b) !== ans ? tanpaSimpan5(a, b) : null, why: 'Simpanannya lupa ditambahkan ke kolom di kirinya.' },
        { v: ans + 1000 <= 100000 ? ans + 1000 : null, why: 'Kolom ribuan kelebihan satu. Periksa simpanannya.' },
        { v: ans - 10, why: 'Hampir! Periksa kolom puluhan.' }, { v: ans + 100 <= 100000 ? ans + 100 : null, why: 'Hampir! Periksa kolom ratusan.' },
      ], 4, { max: 100000, fmt: fmtV }),
      hints: ['Jumlahkan bersusun: satuan dengan satuan, puluhan dengan puluhan, dan seterusnya.', 'Mulai dari kolom paling kanan. Kalau hasilnya 10 atau lebih, simpan 1 di kolom kirinya.',
        'Lihat susunan bersusun di bawah ini.', 'Kolom satuan: ' + (a % 10) + ' + ' + (b % 10) + '. Tulis satuannya, lalu lanjutkan ke kolom puluhan.', contohLain('Contoh: 25.708 + 16.495 = 42.203.')],
      hintVisual: { type: 'susun5', a, b, op: '+' },
    };
  }
  if (r < 0.5) {
    const a = ri(30000, 99999), b = ri(10000, a - 1000), ans = a - b;
    return {
      node: 'b32', kind: 'kurang5', prompt: fmtN(a) + ' − ' + fmtN(b) + ' = ?', visual: null, answer: ans,
      choices: susun(ans, [
        { v: kurangTerbalik5(a, b) !== ans ? kurangTerbalik5(a, b) : null, why: 'Angka kecil dikurangi angka besar di kolom yang sama. Pinjam dulu dari kolom kirinya.' },
        { v: ans + 1000, why: 'Kolom ribuan lupa dikurangi 1 setelah dipinjam.' }, { v: ans + 10, why: 'Hampir! Periksa kolom puluhan setelah meminjam.' }, { v: a + b <= 100000 ? a + b : null, why: 'Itu penjumlahan. Soalnya pengurangan.' },
      ], 4, { max: 100000, fmt: fmtV }),
      hints: ['Kurangkan bersusun dari kolom paling kanan.', 'Kalau angka atas lebih kecil dari angka bawah, pinjam 1 dari kolom kirinya (bernilai 10 di kolom ini).',
        'Lihat susunan bersusun di bawah ini.', 'Kolom satuan: ' + (a % 10) + ' − ' + (b % 10) + (a % 10 < b % 10 ? '. Angka atas lebih kecil, jadi pinjam dulu.' : '.'), contohLain('Contoh: 52.304 − 18.526 = 33.778.')],
      hintVisual: { type: 'susun5', a, b, op: '−' },
    };
  }
  if (r < 0.75) {
    let a = 0, b = 0;
    do { a = ri(102, 899); b = ri(12, 99); } while (a * b > 99999 || b % 10 === 0);
    const ans = a * b, t = Math.floor(b / 10), u = b % 10;
    const cerita = Math.random() < 0.4;
    return {
      node: 'b32', kind: cerita ? 'kaliCerita5' : 'kali5', prompt: cerita ? 'Sebuah pabrik membuat ' + fmtN(a) + ' botol setiap hari. Berapa botol dalam ' + b + ' hari?' : fmtN(a) + ' × ' + b + ' = ?', visual: null, answer: ans,
      choices: susun(ans, [
        { v: a * (t + u), why: 'Puluhannya dikalikan seperti satuan. Angka ' + t + ' di ' + b + ' bernilai ' + t * 10 + '.' },
        { v: a + b, why: 'Itu penjumlahan. Soalnya perkalian.' }, { v: ans + a <= 100000 ? ans + a : null, why: 'Kelebihan satu kali ' + fmtN(a) + '.' }, { v: ans - 10, why: 'Hampir! Periksa simpanan di kolom puluhan.' },
      ], 4, { max: 100000, fmt: fmtV }),
      hints: ['Pecah ' + b + ' menjadi puluhan dan satuan: ' + t * 10 + ' dan ' + u + '.', 'Hitung ' + fmtN(a) + ' × ' + u + ' dan ' + fmtN(a) + ' × ' + t * 10 + ', lalu jumlahkan.',
        'Lihat kotak perkalian: setiap bagian dihitung sendiri.', fmtN(a) + ' × ' + u + ' = ' + fmtN(a * u) + '. Sekarang hitung ' + fmtN(a) + ' × ' + t * 10 + ', lalu jumlahkan keduanya.', contohLain('Contoh: 215 × 34 = 215 × 30 + 215 × 4 = 6.450 + 860 = 7.310.')],
      hintVisual: { type: 'tabelDua', judul: 'Kotak perkalian', baris: [{ label: '×', ns: [t * 10, u] }, { label: fmtN(a), ns: [null, null] }] },
    };
  }
  let q = 0, b = 0;
  do { b = Math.random() < 0.6 ? ri(3, 9) : ri(12, 25); q = ri(120, 4000); } while (q * b > 99999 || q * b < 1000);
  const a = q * b;
  return {
    node: 'b32', kind: 'bagi5', prompt: fmtN(a) + ' : ' + b + ' = ?', visual: null, answer: q,
    choices: susun(q, [{ v: q * 10 <= 100000 ? q * 10 : null, why: 'Terlalu besar. Periksa banyak angka hasilnya dengan perkiraan.' }, { v: q % 10 === 0 ? q / 10 : q + 10, why: 'Ada tempat yang terlewat. Periksa setiap langkah pembagian bersusun.' }, { v: q + 1, why: 'Hampir! Kalikan lagi hasilnya dengan ' + b + ' untuk memeriksa.' }, { v: q - 1, why: 'Hampir! Kalikan lagi hasilnya dengan ' + b + ' untuk memeriksa.' }], 4, { max: 100000, fmt: fmtV }),
    hints: ['Pembagian adalah kebalikan perkalian: berapa kali ' + b + ' supaya menjadi ' + fmtN(a) + '?', 'Perkirakan dulu: hitung ' + b + ' × 100 dan ' + b + ' × 1.000, lalu bandingkan dengan ' + fmtN(a) + '. Hasilnya ratusan atau ribuan?',
      'Bagi bersusun dari angka paling kiri, sedikit demi sedikit.', 'Ambil angka-angka depan ' + fmtN(a) + ' yang cukup dibagi ' + b + '. Tulis hasilnya, kalikan, kurangkan, lalu turunkan angka berikutnya.', contohLain('Contoh: 3.648 : 8 = 456, karena 8 × 456 = 3.648.')],
    hintVisual: { type: 'kelipatan', baris: [{ label: b + ' × 10, ' + b + ' × 100, ' + b + ' × 1.000', ns: [10, 100, 1000].map((k) => b * k) }] },
  };
}

// B33: uang
export const BARANG3: [string, number][] = [['buku tulis', 4500], ['pensil', 2500], ['penghapus', 1500], ['penggaris', 3500], ['spidol', 6000], ['map plastik', 2000], ['kotak pensil', 12500], ['buku gambar', 7500]];
function genB33(): Soal {
  const r = Math.random();
  if (r < 0.3) {
    const [a, b] = shuffle(BARANG3).slice(0, 2), na = ri(2, 5), nb = ri(1, 3), ans = na * a[1] + nb * b[1];
    return {
      node: 'b33', kind: 'totalBelanja', prompt: 'Rina membeli ' + na + ' ' + a[0] + ' seharga ' + rp(a[1]) + ' per buah dan ' + nb + ' ' + b[0] + ' seharga ' + rp(b[1]) + ' per buah. Berapa yang harus dibayar?', visual: null, answer: ans,
      choices: susun(ans, [{ v: a[1] + b[1], why: 'Itu harga satu ' + a[0] + ' dan satu ' + b[0] + '. Rina membeli lebih dari satu.' }, { v: na * a[1] + b[1] !== ans ? na * a[1] + b[1] : null, why: b[0] + ' juga dibeli ' + nb + ' buah.' }, { v: (na + nb) * a[1], why: 'Harga ' + b[0] + ' berbeda dengan harga ' + a[0] + '.' }, { v: ans + 500, why: 'Hampir! Hitung lagi.' }], 4, { fmt: fmtRp }),
      hints: ['Hitung harga ' + a[0] + ' dan harga ' + b[0] + ' sendiri-sendiri, lalu jumlahkan.', 'Harga ' + na + ' ' + a[0] + ' adalah ' + na + ' × ' + rp(a[1]) + '.',
        'Lihat tabel belanja.', na + ' × ' + rp(a[1]) + ' = ' + rp(na * a[1]) + '. Sekarang hitung harga ' + b[0] + ', lalu jumlahkan.', contohLain('Contoh: 3 × Rp2.500 + 2 × Rp4.000 = Rp7.500 + Rp8.000 = Rp15.500.')],
      hintVisual: { type: 'tabelDua', judul: 'Banyak barang dan harga satu barang (rupiah)', baris: [{ label: a[0], ns: [na, a[1]] }, { label: b[0], ns: [nb, b[1]] }] },
    };
  }
  if (r < 0.55) {
    const total = ri(12, 95) * 500, bayar = total <= 50000 && Math.random() < 0.6 ? 50000 : 100000, ans = bayar - total;
    return {
      node: 'b33', kind: 'kembalian3', prompt: 'Harga belanjaan ' + rp(total) + '. Ayah membayar dengan uang ' + rp(bayar) + '. Berapa uang kembaliannya?', visual: { type: 'lembar', uang: [bayar] }, answer: ans,
      choices: susun(ans, [{ v: bayar + total, why: 'Kembalian berarti uang yang dibayar dikurangi harga, bukan dijumlahkan.' }, { v: ans + 1000, why: 'Kelebihan seribu. Periksa peminjaman di kolom ribuan.' }, { v: ans - 500 > 0 ? ans - 500 : null, why: 'Hampir! Hitung maju dari harga sampai uang yang dibayar.' }, { v: total, why: 'Itu harga belanjaannya.' }], 4, { fmt: fmtRp }),
      hints: ['Kembalian = uang yang dibayar dikurangi harga belanja.', 'Hitung ' + rp(bayar) + ' − ' + rp(total) + '.',
        'Lihat garis hitung maju dari harga belanja ke uang yang dibayar.', 'Hitung maju dari ' + rp(total) + ' sampai ribuan bulat berikutnya, lalu sampai puluh ribuan, lalu sampai ' + rp(bayar) + '.', contohLain('Contoh: bayar Rp50.000 untuk belanja Rp37.500. Dari 37.500 ke 40.000 ada 2.500, dari 40.000 ke 50.000 ada 10.000. Kembaliannya Rp12.500.')],
      hintVisual: { type: 'polaKali', ns: [total, Math.ceil(total / 10000) * 10000, bayar], label: ['+?', '+?'] },
    };
  }
  if (r < 0.8) {
    const satu = ri(3, 30) * 500, n = ri(3, 12), total = satu * n;
    const benda = pick(['buku', 'botol minum', 'kotak susu', 'bungkus roti', 'pulpen']);
    return {
      node: 'b33', kind: 'hargaSatuan', prompt: n + ' ' + benda + ' harganya ' + rp(total) + '. Berapa harga 1 ' + benda + '?', visual: null, answer: satu,
      choices: susun(satu, [{ v: total - n * 100 > 0 && (total - n) % 500 === 0 ? total - n : null, why: 'Itu pengurangan. Bagi harga semuanya sama rata ke ' + n + ' ' + benda + '.' }, { v: total * n, why: 'Itu perkalian. Harga satu barang lebih murah dari harga semuanya.' }, { v: satu + 500, why: 'Hampir! Periksa dengan perkalian: ' + n + ' × harga satu harus sama dengan ' + rp(total) + '.' }, { v: satu - 500 > 0 ? satu - 500 : null, why: 'Hampir! Periksa dengan perkalian.' }], 4, { fmt: fmtRp, max: 1000000 }),
      hints: ['Harga semuanya dibagi sama rata untuk ' + n + ' ' + benda + '.', 'Hitung ' + rp(total) + ' : ' + n + '.', 'Lihat kelipatan harga untuk ' + n + ' barang.', 'Coba tebak harga satu, kalikan dengan ' + n + ', lalu bandingkan dengan ' + rp(total) + '.', contohLain('Contoh: 4 buku Rp18.000. 18.000 : 4 = 4.500, jadi satu buku Rp4.500.')],
      hintVisual: { type: 'kelipatan', baris: [{ label: 'Harga ' + n + ' barang kalau satu Rp1.000, Rp2.000, Rp5.000', ns: [1000, 2000, 5000].map((k) => n * k) }] },
    };
  }
  const pilihan = [50000, 20000, 10000, 5000, 2000, 1000, 500];
  const uang: number[] = [];
  const k = ri(3, 6);
  for (let i = 0; i < k; i++) uang.push(pick(pilihan));
  uang.sort((a, b) => b - a);
  const ans = uang.reduce((s, x) => s + x, 0);
  return {
    node: 'b33', kind: 'hitungUang', prompt: 'Berapa jumlah uang di dompet ini?', visual: { type: 'lembar', uang }, answer: ans,
    choices: susun(ans, [{ v: uang.length, why: 'Itu banyak lembar atau kepingnya. Jumlahkan nilainya.' }, { v: ans - uang[uang.length - 1], why: 'Ada uang yang belum dihitung.' }, { v: ans + 5000, why: 'Kelebihan. Hitung lagi satu per satu.' }, { v: ans + uang[0], why: 'Ada uang yang terhitung dua kali.' }], 4, { fmt: fmtRp }),
    hints: ['Jumlahkan nilai semua uang, bukan banyaknya.', 'Mulai dari uang yang nilainya paling besar.', 'Lihat nilai yang tertulis di setiap uang.', 'Uang terbesar ' + rp(uang[0]) + '. Tambahkan uang berikutnya satu per satu.', contohLain('Contoh: Rp20.000 + Rp5.000 + Rp2.000 + Rp500 = Rp27.500.')],
    hintVisual: { type: 'lembar', uang, judul: 'Mulai dari yang terbesar' },
  };
}

// B34: KPK dan FPB
const PASANG_KPK = [[4, 6], [6, 8], [6, 9], [8, 12], [4, 10], [10, 15], [9, 12], [6, 10], [12, 18], [5, 6], [3, 8], [8, 10], [15, 20], [12, 16]];
const PASANG_FPB = [[12, 18], [24, 36], [16, 24], [18, 30], [20, 30], [28, 42], [36, 48], [24, 40], [30, 45], [15, 25], [32, 48], [27, 36], [42, 56]];
const kelipatanDari = (a: number, n: number) => Array.from({ length: n }, (_, i) => a * (i + 1));
const faktorDari = (n: number) => Array.from({ length: n }, (_, i) => i + 1).filter((x) => n % x === 0);
function genB34(): Soal {
  const r = Math.random(), cerita = Math.random() < 0.5;
  if (r < 0.5) {
    const [a, b] = shuffle(pick(PASANG_KPK)), ans = kpk(a, b), g = fpb(a, b);
    const [w1, w2] = shuffle(['merah', 'biru', 'kuning', 'hijau']).slice(0, 2);
    const prompt = cerita ? 'Lampu ' + w1 + ' berkedip setiap ' + a + ' detik dan lampu ' + w2 + ' setiap ' + b + ' detik. Keduanya baru saja berkedip bersama. Setelah berapa detik keduanya berkedip bersama lagi?' : 'Berapa KPK dari ' + a + ' dan ' + b + '?';
    return {
      node: 'b34', kind: cerita ? 'ceritaKPK' : 'kpk', prompt, visual: null, answer: ans,
      choices: susun(ans, [{ v: a * b !== ans ? a * b : null, why: 'Itu kelipatan persekutuan, tetapi bukan yang terkecil.' }, { v: g, why: 'Itu faktor persekutuan terbesar (FPB). KPK adalah kelipatan yang sama paling kecil.' }, { v: ans * 2 !== a * b ? ans * 2 : null, why: 'Itu kelipatan persekutuan, tetapi ada yang lebih kecil.' }, { v: a + b, why: 'Itu jumlah kedua bilangan. Bandingkan daftar kelipatannya.' }], 4),
      hints: ['KPK adalah kelipatan persekutuan terkecil: bilangan terkecil yang habis dibagi ' + a + ' dan juga habis dibagi ' + b + '.', 'Tulis kelipatan ' + a + ' dan kelipatan ' + b + ' berderet.',
        'Lihat dua baris kelipatan di bawah ini.', 'Cari bilangan pertama yang muncul di kedua baris.', contohLain('Contoh: kelipatan 4 adalah 4, 8, 12, 16 dan kelipatan 6 adalah 6, 12, 18. KPK 4 dan 6 adalah 12.')],
      hintVisual: { type: 'kelipatan', baris: [{ label: 'Kelipatan ' + a, ns: kelipatanDari(a, Math.min(10, ans / a + 2)) }, { label: 'Kelipatan ' + b, ns: kelipatanDari(b, Math.min(10, ans / b + 2)) }] },
    };
  }
  const [a, b] = pick(PASANG_FPB), ans = fpb(a, b), bersama = faktorDari(ans);
  const [x, y] = shuffle([['apel', 'jeruk'], ['buku', 'pensil'], ['kue', 'permen']])[0];
  const prompt = cerita ? 'Ada ' + a + ' ' + x + ' dan ' + b + ' ' + y + '. Semuanya dimasukkan ke parsel dengan isi sama, sebanyak mungkin parsel, tanpa sisa. Berapa parsel yang dibuat?' : 'Berapa FPB dari ' + a + ' dan ' + b + '?';
  return {
    node: 'b34', kind: cerita ? 'ceritaFPB' : 'fpb', prompt, visual: null, answer: ans,
    choices: susun(ans, [{ v: kpk(a, b) <= 1000 ? kpk(a, b) : null, why: 'Itu KPK. FPB adalah faktor yang sama paling besar.' }, { v: bersama.length > 2 ? bersama[bersama.length - 2] : null, why: 'Itu faktor persekutuan, tetapi ada yang lebih besar.' }, { v: b - a !== ans ? b - a : null, why: 'Itu selisihnya. Bandingkan daftar faktornya.' }, { v: 2, why: '2 memang faktor keduanya, tetapi bukan yang terbesar.' }], 4),
    hints: ['FPB adalah faktor persekutuan terbesar: bilangan terbesar yang membagi habis ' + a + ' dan ' + b + '.', 'Tulis semua faktor ' + a + ' dan semua faktor ' + b + '.',
      'Lihat dua baris faktor di bawah ini.', 'Cari bilangan yang muncul di kedua baris, lalu pilih yang paling besar.', contohLain('Contoh: faktor 12 adalah 1, 2, 3, 4, 6, 12 dan faktor 18 adalah 1, 2, 3, 6, 9, 18. FPB-nya 6.')],
    hintVisual: { type: 'kelipatan', baris: [{ label: 'Faktor ' + a, ns: faktorDari(a) }, { label: 'Faktor ' + b, ns: faktorDari(b) }] },
  };
}

// B35: pecahan dan pecahan campuran
const PENYEBUT = [2, 3, 4, 5, 6, 8, 10, 12];
function genB35(): Soal {
  const r = Math.random();
  if (r < 0.25) {
    const d = pick([2, 3, 4, 5, 6, 8]), w = ri(1, 4), n = ri(1, d - 1), atas = w * d + n;
    if (fpb(n, d) !== 1) return genB35();
    return {
      node: 'b35', kind: 'campurKeBiasa', prompt: 'Ubah ' + w + ' ' + n + '/' + d + ' menjadi pecahan biasa.', visual: { type: 'pecahanCampur', bar: [{ n: atas, d }] }, answer: atas + '/' + d,
      choices: susunNilai(atas + '/' + d, [
        { v: (w + n) + '/' + d, why: 'Bilangan bulatnya ditambahkan langsung ke pembilang. Setiap 1 utuh berisi ' + d + ' bagian.' },
        { v: (w * n + d) + '/' + d, why: 'Yang dikalikan seharusnya bilangan bulat dengan penyebut.' },
        { v: (w * d) + '/' + d, why: 'Bagian ' + n + '/' + d + ' belum ditambahkan.' },
        { v: (atas + d) + '/' + d, why: 'Kelebihan satu utuh.' },
      ]),
      hints: ['Setiap 1 utuh sama dengan ' + d + '/' + d + '.', w + ' utuh berarti ' + w + ' kali ' + d + ' bagian. Lalu tambahkan ' + n + ' bagian.', 'Lihat potongan-potongannya: hitung semua bagian yang berwarna.',
        'Kalikan ' + w + ' dengan ' + d + ', lalu tambahkan ' + n + '. Itu pembilangnya, penyebutnya tetap ' + d + '.', contohLain('Contoh: 2 1/4 = (2 × 4 + 1)/4 = 9/4.')],
      hintVisual: { type: 'pecahanCampur', bar: [{ n: atas, d, label: 'bagian' }] },
    };
  }
  if (r < 0.45) {
    const d = pick([2, 3, 4, 5, 6, 8]), w = ri(1, 4), n = ri(1, d - 1), atas = w * d + n;
    if (fpb(n, d) !== 1) return genB35();
    return {
      node: 'b35', kind: 'biasaKeCampur', prompt: 'Ubah ' + atas + '/' + d + ' menjadi pecahan campuran.', visual: { type: 'pecahanCampur', bar: [{ n: atas, d }] }, answer: pec(atas, d),
      choices: susunNilai(pec(atas, d), [
        { v: (w + 1) + ' ' + n + '/' + d, why: 'Bilangan bulatnya kelebihan satu. Berapa kali ' + d + ' muat di ' + atas + '?' },
        { v: w + ' ' + (d - n) + '/' + d, why: 'Sisanya bukan ' + (d - n) + '. Hitung ' + atas + ' dikurangi ' + w + ' × ' + d + '.' },
        { v: w < d && w !== n ? n + ' ' + w + '/' + d : null, why: 'Bilangan bulat dan sisanya tertukar.' },
        { v: w > 1 ? (w - 1) + ' ' + n + '/' + d : null, why: 'Bilangan bulatnya kurang satu. Berapa kali ' + d + ' muat di ' + atas + '?' },
        { v: n + 1 < d ? w + ' ' + (n + 1) + '/' + d : null, why: 'Hampir! Hitung lagi sisanya.' },
      ]),
      hints: ['Setiap ' + d + ' bagian membentuk 1 utuh.', 'Berapa kali ' + d + ' muat di ' + atas + '? Berapa sisanya?', 'Lihat potongan-potongannya: setiap baris penuh adalah 1 utuh.',
        'Bagi ' + atas + ' dengan ' + d + '. Hasil baginya menjadi bilangan bulat, sisanya menjadi pembilang.', contohLain('Contoh: 11/4. 11 : 4 = 2 sisa 3, jadi 11/4 = 2 3/4.')],
      hintVisual: { type: 'pecahanCampur', bar: [{ n: atas, d, label: 'utuh' }] },
    };
  }
  if (r < 0.65) {
    const k = ri(2, 6), [a, b] = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [5, 6], [3, 8], [5, 8]]), n = a * k, d = b * k;
    if (d > 60) return genB35();
    return {
      node: 'b35', kind: 'sederhana', prompt: 'Apa bentuk paling sederhana dari ' + n + '/' + d + '?', visual: null, answer: pec(n, d),
      choices: susunPec(a, b, [
        { n: n / (k > 2 && k % 2 === 0 ? 2 : 1) === n ? n * 2 : n / 2, d: n / (k > 2 && k % 2 === 0 ? 2 : 1) === n ? d * 2 : d / 2, mentah: true, why: 'Nilainya sama, tetapi belum paling sederhana. Masih bisa dibagi lagi.' },
        { n: b, d: a > 0 ? a : 1, why: 'Pembilang dan penyebutnya terbalik.' },
        { n: a, d: b + 1, why: 'Pembilang dan penyebut harus dibagi dengan bilangan yang sama.' },
        { n: n - 1, d: d - 1, why: 'Mengurangi pembilang dan penyebut mengubah nilai pecahan. Bagilah keduanya dengan FPB.' },
      ]),
      hints: ['Pecahan paling sederhana: pembilang dan penyebut tidak punya faktor persekutuan selain 1.', 'Cari FPB dari ' + n + ' dan ' + d + '.', 'Lihat faktor ' + n + ' dan faktor ' + d + '.',
        'Bagi pembilang dan penyebut dengan FPB-nya.', contohLain('Contoh: 12/18. FPB 12 dan 18 adalah 6, jadi 12/18 = 2/3.')],
      hintVisual: { type: 'kelipatan', baris: [{ label: 'Faktor ' + n, ns: faktorDari(n) }, { label: 'Faktor ' + d, ns: faktorDari(d) }] },
    };
  }
  if (r < 0.85) {
    let a = 0, b = 1, c = 0, d = 1;
    do { b = pick(PENYEBUT); d = pick(PENYEBUT); a = ri(1, b - 1); c = ri(1, d - 1); } while (b === d || fpb(a, b) !== 1 || fpb(c, d) !== 1);
    if (Math.random() < 0.15) { const k = pick([2, 3]); c = a * k; d = b * k; if (d > 12) { c = a; d = b; } }
    const wa = Math.random() < 0.3 ? ri(1, 2) : 0, wc = wa ? wa + pick([0, 0, 1, -1]) : 0;
    const va = wa + a / b, vc = Math.max(0, wc) + c / d, ans = Math.abs(va - vc) < 1e-9 ? '=' : va > vc ? '>' : '<';
    const tulis = (w: number, n: number, dd: number) => (w > 0 ? w + ' ' : '') + n + '/' + dd;
    const kiri = tulis(wa, a, b), kanan = tulis(Math.max(0, wc), c, d), L = kpk(b, d);
    return {
      node: 'b35', kind: 'bandingPec', prompt: kiri + ' __ ' + kanan, say: kiri + ' titik-titik ' + kanan + '. Lebih besar, lebih kecil, atau sama?', visual: { type: 'pecahanCampur', bar: [{ n: Math.round(va * b), d: b }, { n: Math.round(vc * d), d }] }, answer: ans,
      choices: [
        { v: '>', label: '>', why: ans === '>' ? null : 'Tanda > artinya pecahan kiri lebih besar. Samakan dulu penyebutnya.' },
        { v: '<', label: '<', why: ans === '<' ? null : 'Tanda < artinya pecahan kiri lebih kecil. Samakan dulu penyebutnya.' },
        { v: '=', label: '=', why: ans === '=' ? null : 'Tanda sama dengan hanya untuk dua pecahan yang nilainya sama.' },
      ],
      hints: ['Penyebutnya berbeda, jadi potongannya tidak sama besar.', (wa || wc > 0 ? 'Bandingkan bilangan bulatnya dulu. Kalau sama, ' : '') + 'Samakan penyebutnya memakai KPK dari ' + b + ' dan ' + d + '.',
        'Lihat batang pecahan: setiap batang sudah dipotong menjadi ' + L + ' bagian.', 'Ubah kedua pecahan menjadi per ' + L + ', lalu bandingkan pembilangnya.', contohLain('Contoh: 2/3 dan 3/5. Per 15: 10/15 dan 9/15, jadi 2/3 lebih besar.')],
      hintVisual: { type: 'pecahanCampur', bar: [{ n: Math.round(va * L), d: L, label: kiri }, { n: Math.round(vc * L), d: L, label: kanan }] },
    };
  }
  const besar = Math.random() < 0.5;
  const pool = shuffle([[2, 3], [3, 4], [3, 5], [5, 6], [5, 8], [7, 10], [1, 3], [2, 5], [4, 9], [7, 12], [1, 4]]);
  const set: number[][] = [];
  for (const p of pool) if (set.length < 4 && !set.some((q) => Math.abs(q[0] / q[1] - p[0] / p[1]) < 1e-9)) set.push(p);
  const vals = set.map((p) => p[0] / p[1]), t = besar ? Math.max(...vals) : Math.min(...vals), j = vals.indexOf(t);
  return {
    node: 'b35', kind: besar ? 'pecTerbesar' : 'pecTerkecil', prompt: 'Mana pecahan yang paling ' + (besar ? 'besar' : 'kecil') + '?', visual: null, answer: set[j][0] + '/' + set[j][1],
    choices: susunP({ v: set[j][0] + '/' + set[j][1], why: null }, set.filter((_, k) => k !== j).map((p) => ({ v: p[0] + '/' + p[1], why: 'Ubah ke penyebut yang sama atau bandingkan dengan 1/2, lalu periksa lagi.' }))),
    hints: ['Penyebutnya berbeda-beda. Bandingkan nilainya, bukan angka penyebutnya.', 'Bandingkan setiap pecahan dengan 1/2: lebih dari setengah atau kurang?', 'Lihat batang-batang pecahan yang panjangnya sama.', 'Samakan penyebutnya, misalnya menjadi per ' + set.map((p) => p[1]).reduce((x, y) => kpk(x, y)) + ', lalu bandingkan pembilangnya.', contohLain('Contoh: 3/4, 2/3, 5/8. Per 24: 18/24, 16/24, 15/24. Yang terbesar 3/4.')],
    hintVisual: { type: 'pecahanCampur', bar: set.map((p) => ({ n: p[0], d: p[1], label: p[0] + '/' + p[1] })) },
  };
}

// B36: penjumlahan dan pengurangan pecahan
function duaPecahan(): [number, number, number, number] {
  for (;;) {
    const b = pick([2, 3, 4, 5, 6, 8, 10, 12]), d = pick([2, 3, 4, 5, 6, 8, 10, 12]);
    if (b === d || kpk(b, d) > 24) continue;
    const a = ri(1, b - 1), c = ri(1, d - 1);
    if (fpb(a, b) === 1 && fpb(c, d) === 1) return [a, b, c, d];
  }
}
function genB36(): Soal {
  const r = Math.random();
  const [a, b, c, d] = duaPecahan(), L = kpk(b, d);
  if (r < 0.65) {
    const tambah = r < 0.35 || a / b <= c / d;
    let [p, q, s, t] = [a, b, c, d];
    if (!tambah && a / b < c / d) [p, q, s, t] = [c, d, a, b];
    const atas = tambah ? p * (L / q) + s * (L / t) : p * (L / q) - s * (L / t);
    if (atas === 0) return genB36();
    const cerita = Math.random() < 0.35;
    const prompt = cerita
      ? (tambah ? 'Dina minum ' + p + '/' + q + ' liter susu pagi hari dan ' + s + '/' + t + ' liter sore hari. Berapa liter semuanya?' : 'Ibu punya ' + p + '/' + q + ' kg tepung. Ibu memakai ' + s + '/' + t + ' kg untuk kue. Berapa kg sisanya?')
      : p + '/' + q + (tambah ? ' + ' : ' − ') + s + '/' + t + ' = ?';
    return {
      node: 'b36', kind: (tambah ? 'tambahPec' : 'kurangPec') + (cerita ? 'Cerita' : ''), prompt, visual: { type: 'pecahanCampur', bar: [{ n: p, d: q }, { n: s, d: t }] }, answer: pec(atas, L),
      choices: susunPec(atas, L, [
        { n: tambah ? p + s : Math.abs(p - s), d: tambah ? q + t : Math.abs(q - t) || 1, why: 'Pembilang dan penyebut tidak boleh langsung ' + (tambah ? 'dijumlahkan' : 'dikurangkan') + '. Samakan dulu penyebutnya.' },
        { n: tambah ? p + s : Math.abs(p - s), d: L, why: 'Penyebutnya sudah disamakan, tetapi pembilangnya belum diubah. Kalikan pembilang dengan bilangan yang sama.' },
        { n: tambah ? p * t + s * q : p * t - s * q, d: q * t, mentah: true, why: 'Nilainya sudah benar, tetapi belum paling sederhana.' },
        { n: tambah ? atas + 1 : atas + 1, d: L, why: 'Hampir! Periksa lagi pembilangnya.' },
      ]),
      hints: ['Penyebutnya berbeda. Samakan dulu penyebutnya.', 'Penyebut bersama yang paling kecil adalah KPK dari ' + q + ' dan ' + t + '.', 'Lihat batang pecahan yang sudah dipotong menjadi ' + L + ' bagian.',
        'Ubah ' + p + '/' + q + ' dan ' + s + '/' + t + ' menjadi per ' + L + ', ' + (tambah ? 'jumlahkan' : 'kurangkan') + ' pembilangnya, lalu sederhanakan.', contohLain('Contoh: 1/2 + 1/3 = 3/6 + 2/6 = 5/6.')],
      hintVisual: { type: 'pecahanCampur', bar: [{ n: p * (L / q), d: L, label: p + '/' + q }, { n: s * (L / t), d: L, label: s + '/' + t }] },
    };
  }
  // pecahan campuran
  const w1 = ri(1, 3), w2 = ri(1, 2), tambah = Math.random() < 0.55;
  const A = w1 * b + a, C = w2 * d + c;
  if (!tambah && A / b <= C / d) return genB36();
  const atas = tambah ? A * (L / b) + C * (L / d) : A * (L / b) - C * (L / d);
  const kiri = w1 + ' ' + a + '/' + b, kanan = w2 + ' ' + c + '/' + d;
  return {
    node: 'b36', kind: tambah ? 'tambahCampur' : 'kurangCampur', prompt: kiri + (tambah ? ' + ' : ' − ') + kanan + ' = ?', visual: null, answer: pec(atas, L),
    choices: susunPec(atas, L, [
      { n: (tambah ? w1 + w2 : w1 - w2) * (b + d) + (tambah ? a + c : Math.abs(a - c)), d: b + d, why: 'Pembilang dan penyebut tidak boleh langsung ' + (tambah ? 'dijumlahkan' : 'dikurangkan') + '. Samakan dulu penyebutnya.' },
      { n: atas + L, d: L, why: 'Bilangan bulatnya kelebihan satu.' },
      { n: atas - L > 0 ? atas - L : atas + 2 * L, d: L, why: tambah ? 'Pecahannya membentuk satu utuh lagi. Jangan lupa ditambahkan ke bilangan bulat.' : 'Periksa bilangan bulatnya setelah meminjam.' },
      { n: atas + 1, d: L, why: 'Hampir! Periksa lagi pembilangnya.' },
    ]),
    hints: ['Kamu bisa ' + (tambah ? 'menjumlahkan' : 'mengurangkan') + ' bilangan bulat dan pecahannya sendiri-sendiri, atau mengubah semuanya menjadi pecahan biasa.', 'Samakan penyebutnya menjadi ' + L + '.',
      'Lihat potongan-potongannya: setiap batang penuh adalah 1 utuh.', 'Ubah ' + kiri + ' dan ' + kanan + ' menjadi pecahan biasa per ' + L + ', lalu hitung dan ubah lagi ke pecahan campuran.', contohLain('Contoh: 1 1/2 + 2 1/4 = 6/4 + 9/4 = 15/4 = 3 3/4.')],
    hintVisual: { type: 'pecahanCampur', bar: [{ n: A * (L / b), d: L, label: kiri }, { n: C * (L / d), d: L, label: kanan }] },
  };
}

// B37: perkalian dan pembagian pecahan dengan bilangan asli
const BENDA_PECAHAN = ['kelereng', 'permen', 'buku', 'kue', 'bunga'];
function genB37(): Soal {
  const r = Math.random();
  if (r < 0.3) {
    const d = pick([2, 3, 4, 5, 6, 8]), n = ri(1, d - 1), k = ri(2, 9);
    if (fpb(n, d) !== 1) return genB37();
    const balik = Math.random() < 0.4, prompt = balik ? k + ' × ' + n + '/' + d + ' = ?' : n + '/' + d + ' × ' + k + ' = ?';
    return {
      node: 'b37', kind: 'kaliPec', prompt, visual: null, answer: pec(n * k, d),
      choices: susunPec(n * k, d, [
        { n, d: d * k, why: 'Yang dikali bilangan asli hanya pembilangnya. Penyebutnya tetap.' },
        { n: n * k, d: d * k, mentah: true, why: 'Kalau pembilang dan penyebut sama-sama dikali, nilainya tidak berubah.' },
        { n: n + k * d, d, why: 'Itu penjumlahan. Soalnya perkalian.' },
        { n: n * k + d, d, why: 'Kelebihan satu utuh.' },
      ]),
      hints: [k + ' × ' + n + '/' + d + ' artinya ' + n + '/' + d + ' dijumlahkan ' + k + ' kali.', 'Kalikan pembilangnya dengan ' + k + '. Penyebutnya tetap ' + d + '.', 'Lihat ' + k + ' batang yang masing-masing berisi ' + n + '/' + d + '.',
        'Pembilangnya menjadi ' + n + ' × ' + k + '. Kalau pembilang lebih besar dari penyebut, ubah ke pecahan campuran.', contohLain('Contoh: 3/4 × 5 = 15/4 = 3 3/4.')],
      hintVisual: { type: 'pecahanCampur', bar: Array.from({ length: Math.min(k, 6) }, () => ({ n, d })) },
    };
  }
  if (r < 0.6) {
    const d = pick([2, 3, 4, 5, 6, 8, 10]), n = ri(1, d - 1), m = ri(2, 9), total = d * m, ans = n * m;
    if (fpb(n, d) !== 1) return genB37();
    const benda = pick(BENDA_PECAHAN);
    return {
      node: 'b37', kind: 'pecahanDari', prompt: 'Berapa ' + n + '/' + d + ' dari ' + total + ' ' + benda + '?', visual: { type: 'rasio', grup: [{ warna: 'biru', n: total }], kelompok: d }, answer: ans,
      choices: susun(ans, [{ v: total / d, why: 'Itu baru 1/' + d + ' bagian. Kita perlu ' + n + ' bagian.' }, { v: total - ans !== ans ? total - ans : null, why: 'Itu sisanya, bukan ' + n + '/' + d + ' bagian.' }, { v: total * n, why: 'Terlalu besar. Bagi dulu dengan ' + d + '.' }, { v: ans + 1, why: 'Hampir! Hitung lagi.' }], 4),
      hints: ['Bagi ' + total + ' ' + benda + ' ke dalam ' + d + ' kelompok sama besar.', 'Satu kelompok adalah 1/' + d + '. Kita perlu ' + n + ' kelompok.', 'Lihat benda-benda dalam ' + d + ' kelompok sama besar.',
        'Bagi ' + total + ' dengan ' + d + ' untuk mendapat isi satu kelompok, lalu kalikan dengan ' + n + '.', contohLain('Contoh: 3/4 dari 20 = (20 : 4) × 3 = 5 × 3 = 15.')],
      hintVisual: { type: 'rasio', grup: [{ warna: 'biru', n: ans }, { warna: 'abu', n: total - ans }], kelompok: d },
    };
  }
  const d = pick([2, 3, 4, 5, 6]), n = ri(1, d - 1), k = ri(2, 5);
  if (fpb(n, d) !== 1) return genB37();
  const cerita = Math.random() < 0.4;
  const prompt = cerita ? n + '/' + d + ' bagian kue dibagi sama rata untuk ' + k + ' anak. Berapa bagian kue untuk setiap anak?' : n + '/' + d + ' : ' + k + ' = ?';
  return {
    node: 'b37', kind: cerita ? 'bagiPecCerita' : 'bagiPec', prompt, visual: null, answer: pec(n, d * k),
    choices: susunPec(n, d * k, [
      { n: n * k, d, why: 'Itu perkalian. Membagi membuat setiap bagian lebih kecil.' },
      { n, d: d + k, why: 'Penyebutnya dikalikan dengan ' + k + ', bukan ditambah.' },
      { n: d, d: n * k, why: 'Pecahannya terbalik.' },
      { n: n === 1 ? 2 : n - 1, d: d * k, why: 'Pembilangnya tetap ' + n + '. Yang berubah penyebutnya.' },
    ]),
    hints: ['Membagi dengan ' + k + ' berarti memotong setiap bagian menjadi ' + k + ' potong lebih kecil.', 'Hasil bagi ' + n + '/' + d + ' dengan ' + k + ' sama dengan ' + n + '/' + d + ' × 1/' + k + '.',
      'Lihat batang pecahan yang setiap bagiannya dipotong lagi menjadi ' + k + '.', 'Pembilangnya tetap ' + n + '. Kalikan penyebutnya dengan ' + k + ', lalu sederhanakan bila bisa.', contohLain('Contoh: 2/3 : 4 = 2/12 = 1/6.')],
    hintVisual: { type: 'pecahanCampur', bar: [{ n, d, label: n + '/' + d }, { n: n * k, d: d * k, label: 'dipotong ' + k }] },
  };
}

// B38: desimal (satu angka di belakang koma)
const DES_DASAR: [number, number, number][] = [[1, 2, 5], [1, 5, 2], [2, 5, 4], [3, 5, 6], [4, 5, 8], [1, 10, 1], [3, 10, 3], [7, 10, 7], [9, 10, 9]];
function genB38(): Soal {
  const r = Math.random();
  if (r < 0.3) {
    const [n, d, t] = pick(DES_DASAR), w = Math.random() < 0.3 ? ri(1, 3) : 0, ans = des(w * 10 + t);
    const teksP = (w ? w + ' ' : '') + n + '/' + d;
    return {
      node: 'b38', kind: 'pecKeDes', prompt: 'Tulis ' + teksP + ' dalam bentuk desimal.', visual: { type: 'pecahanCampur', bar: [{ n: (w * d + n), d }] }, answer: ans,
      choices: susunNilai(ans, [
        { v: des(w * 10 + (n === t ? (t % 9) + 1 : n)), why: 'Pembilangnya tidak langsung menjadi angka desimal. Ubah dulu penyebutnya menjadi 10.' },
        { v: (w ? w + ',' : '0,') + d, why: 'Penyebutnya tidak ditulis di belakang koma.' },
        { v: des(w * 10 + t) === des((w + 1) * 10 + t) ? null : des((w + 1) * 10 + t), why: 'Bilangan bulatnya kelebihan satu.' },
        { v: (w ? w : 0) + ',0' + t, why: 'Itu per seratus. Pecahan ini per sepuluh.' },
        { v: des(w * 10 + (t % 9) + 1), why: 'Hampir! Ubah dulu penyebutnya menjadi 10.' },
      ]),
      hints: ['Desimal satu angka di belakang koma artinya per sepuluh.', 'Ubah penyebutnya menjadi 10: kalikan pembilang dan penyebut dengan bilangan yang sama.', 'Lihat batang yang dipotong menjadi 10 bagian.',
        n + '/' + d + ' sama dengan berapa per 10? Angka itu ditulis di belakang koma.', contohLain('Contoh: 3/5 = 6/10 = 0,6.')],
      hintVisual: { type: 'pecahanCampur', bar: [{ n: (w * d + n) * (10 / d), d: 10, label: 'per sepuluh' }] },
    };
  }
  if (r < 0.55) {
    const a = ri(5, 49);
    let b = Math.random() < 0.5 ? a + pick([-3, -2, -1, 1, 2, 3]) : (a % 10) * 10 + Math.floor(a / 10);
    if (b < 1 || b > 99 || Math.random() < 0.1) b = a;
    const ans = a > b ? '>' : a < b ? '<' : '=';
    return {
      node: 'b38', kind: 'bandingDes', prompt: des(a) + ' __ ' + des(b), say: des(a) + ' titik-titik ' + des(b) + '. Lebih besar, lebih kecil, atau sama?', visual: null, answer: ans,
      choices: [
        { v: '>', label: '>', why: ans === '>' ? null : 'Tanda > artinya bilangan kiri lebih besar. Bandingkan bilangan bulatnya dulu, lalu angka di belakang koma.' },
        { v: '<', label: '<', why: ans === '<' ? null : 'Tanda < artinya bilangan kiri lebih kecil. Bandingkan bilangan bulatnya dulu, lalu angka di belakang koma.' },
        { v: '=', label: '=', why: ans === '=' ? null : 'Tanda sama dengan hanya untuk dua bilangan yang sama.' },
      ],
      hints: ['Bandingkan bilangan di depan koma dulu.', 'Kalau bilangan di depan koma sama, bandingkan angka persepuluhannya.', 'Lihat kedua bilangan pada garis bilangan.', 'Bilangan di depan koma: ' + Math.floor(a / 10) + ' dan ' + Math.floor(b / 10) + '. Mana yang lebih besar, atau sama?', contohLain('Contoh: 2,7 dan 3,1. Bilangan bulatnya 2 dan 3, jadi 2,7 lebih kecil.')],
      hintVisual: { type: 'garisDes', lo: Math.floor(Math.min(a, b) / 10) * 10, hi: Math.floor(Math.max(a, b) / 10) * 10 + 10, label: true, titik: [a, b] },
    };
  }
  if (r < 0.8) {
    const lo = ri(0, 2) * 10, panah = lo + ri(1, 19);
    if (panah % 10 === 0) return genB38();
    return {
      node: 'b38', kind: 'garisDes', prompt: 'Panah menunjuk bilangan berapa?', visual: { type: 'garisDes', lo, hi: lo + 20, panah }, answer: des(panah),
      choices: susunNilai(des(panah), [
        { v: des(panah + 1), why: 'Hampir! Hitung lagi garis kecilnya. Setiap garis kecil bernilai 0,1.' },
        { v: des(panah - 1), why: 'Hampir! Hitung lagi garis kecilnya dari bilangan bulat terdekat.' },
        { v: String(Math.floor(panah / 10)) + ',' + (10 - (panah % 10)), why: 'Garis kecil dihitung dari bilangan bulat di sebelah kiri panah.' },
        { v: des(panah + 10), why: 'Bilangan bulatnya kelebihan satu.' },
      ]),
      hints: ['Di antara dua bilangan bulat ada 10 garis kecil yang sama jaraknya.', 'Setiap garis kecil bernilai sepersepuluh.', 'Lihat garis bilangan yang diberi angka di setiap garis kecil.', 'Cari bilangan bulat di kiri panah, lalu hitung berapa garis kecil sampai panah.', contohLain('Contoh: panah 3 garis kecil sesudah 1 menunjuk 1,3.')],
      hintVisual: { type: 'garisDes', lo, hi: lo + 20, panah, label: true },
    };
  }
  const besar = Math.random() < 0.5;
  const set = new Set<number>();
  const pusat = ri(5, 25);
  while (set.size < 4) set.add(Math.max(1, pusat + ri(-9, 9)));
  const ns = [...set], t = besar ? Math.max(...ns) : Math.min(...ns);
  return {
    node: 'b38', kind: besar ? 'desTerbesar' : 'desTerkecil', prompt: 'Mana bilangan yang paling ' + (besar ? 'besar' : 'kecil') + '?', visual: null, answer: des(t),
    choices: susunP({ v: des(t), why: null }, ns.filter((x) => x !== t).map((x) => ({ v: des(x), why: 'Bandingkan bilangan di depan koma dulu, lalu angka di belakang koma.' }))),
    hints: ['Bandingkan bilangan di depan koma dulu.', 'Kalau sama, bandingkan angka di belakang koma.', 'Lihat semua bilangan pada garis bilangan.', 'Cari yang bilangan di depan komanya paling ' + (besar ? 'besar' : 'kecil') + '. Kalau ada yang sama, lihat persepuluhannya.', contohLain('Contoh: 1,8, 2,1, 0,9, 2,0. Yang terbesar 2,1.')],
    hintVisual: { type: 'garisDes', lo: Math.floor(Math.min(...ns) / 10) * 10, hi: Math.floor(Math.max(...ns) / 10) * 10 + 10, label: true, titik: ns },
  };
}

// Tambahan: bilangan prima, kuadrat, kubik
export const prima = (n: number) => n > 1 && faktorDari(n).length === 2;
const KOMPOSIT_GANJIL = [9, 15, 21, 25, 27, 33, 35, 39, 45, 49, 51, 55, 57];
function genB3P(): Soal {
  const r = Math.random();
  if (r < 0.4) {
    const p = pick([2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]);
    const lain = shuffle([...KOMPOSIT_GANJIL, 1, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30]).slice(0, 3);
    const alasan = (n: number) => { if (n === 1) return '1 bukan prima, karena faktornya hanya satu.'; const f = faktorDari(n)[1]; return n + ' = ' + f + ' × ' + n / f + ', jadi punya lebih dari dua faktor.'; };
    return {
      node: 'b3p', kind: 'cariPrima', prompt: 'Mana yang bilangan prima?', visual: null, answer: p,
      choices: susun(p, lain.map((n) => ({ v: n, why: alasan(n) })), 4),
      hints: ['Bilangan prima hanya punya dua faktor: 1 dan dirinya sendiri.', 'Untuk setiap pilihan, coba bagi dengan 2, 3, 5, dan 7.', 'Lihat daftar faktor setiap pilihan.', 'Bilangan yang bisa dibagi habis selain oleh 1 dan dirinya sendiri bukan prima. Coret pilihan itu.', contohLain('Contoh: 21 bukan prima karena 21 = 3 × 7, tetapi 23 prima.')],
      hintVisual: { type: 'kelipatan', baris: shuffle([p, ...lain]).map((n) => ({ label: 'Faktor ' + n, ns: faktorDari(n) })) },
    };
  }
  if (r < 0.7) {
    const n = ri(2, 12), ans = n * n;
    return {
      node: 'b3p', kind: 'kuadrat', prompt: n + '² = ?', say: n + ' kuadrat sama dengan berapa?', visual: null, answer: ans,
      choices: susun(ans, [{ v: n * 2, why: 'Pangkat 2 artinya ' + n + ' × ' + n + ', bukan ' + n + ' × 2.' }, { v: n + 2, why: 'Pangkat bukan penjumlahan. ' + n + '² artinya ' + n + ' × ' + n + '.' }, { v: (n + 1) * (n + 1), why: 'Itu kuadrat dari ' + (n + 1) + '.' }, { v: ans - n, why: 'Kurang satu kali ' + n + '.' }], 4),
      hints: [n + '² dibaca ' + n + ' kuadrat, artinya ' + n + ' dikali dirinya sendiri.', 'Hitung ' + n + ' × ' + n + '.', 'Lihat persegi titik berukuran ' + n + ' kali ' + n + '.', 'Ada ' + n + ' baris, setiap baris ' + n + ' titik.', contohLain('Contoh: 6² = 6 × 6 = 36.')],
      hintVisual: n <= 6 ? { type: 'denah', peta: Array.from({ length: n }, () => Array(n).fill(1)) } : { type: 'kelipatan', baris: [{ label: 'Kelipatan ' + n, ns: [1, 2, 3, 4, 5].map((k) => k * n) }] },
    };
  }
  const n = ri(2, 5), ans = n ** 3;
  return {
    node: 'b3p', kind: 'kubik', prompt: n + '³ = ?', say: n + ' pangkat tiga sama dengan berapa?', visual: { type: 'iso3', peta: Array.from({ length: n }, () => Array(n).fill(n)) }, answer: ans,
    choices: susun(ans, [{ v: n * 3, why: 'Pangkat 3 artinya ' + n + ' × ' + n + ' × ' + n + ', bukan ' + n + ' × 3.' }, { v: n * n, why: 'Itu ' + n + '². Pangkat 3 dikali ' + n + ' sekali lagi.' }, { v: ans + n * n <= 1000 ? ans + n * n : null, why: 'Kelebihan satu lapisan.' }, { v: (n + 1) ** 3, why: 'Itu pangkat tiga dari ' + (n + 1) + '.' }], 4),
    hints: [n + '³ artinya ' + n + ' × ' + n + ' × ' + n + '.', 'Hitung dulu ' + n + ' × ' + n + ', lalu kalikan lagi dengan ' + n + '.', 'Lihat kubus besar: setiap lapisan berisi ' + n + ' × ' + n + ' kubus kecil.', 'Satu lapisan berisi ' + n * n + ' kubus. Ada ' + n + ' lapisan.', contohLain('Contoh: 3³ = 3 × 3 × 3 = 27.')],
    hintVisual: { type: 'denah', peta: Array.from({ length: n }, () => Array(n).fill(n)) },
  };
}

// Tambahan: urutan operasi hitung
function genB3O(): Soal {
  const r = Math.random();
  let token: string[] = [], ans = 0, kiri = 0, sorot: number[] = [];
  if (r < 0.35) {
    const a = ri(2, 20), b = ri(2, 9), c = ri(2, 9), op = pick(['+', '−']);
    if (op === '−' && a < b * c) { token = [String(b * c + a), '−', String(b), '×', String(c)]; ans = a; kiri = (b * c + a - b) * c; }
    else { token = [String(a), op, String(b), '×', String(c)]; ans = op === '+' ? a + b * c : a - b * c; kiri = op === '+' ? (a + b) * c : (a - b) * c; }
    sorot = [2, 3, 4];
  } else if (r < 0.6) {
    const b = ri(2, 9), q = ri(2, 9), c = b * q, a = ri(q + 1, 30), op = pick(['+', '−']);
    token = [String(a), op, String(c), ':', String(b)]; ans = op === '+' ? a + q : a - q; kiri = op === '+' ? (a + c) / b : (a - c) / b; sorot = [2, 3, 4];
  } else if (r < 0.85) {
    const a = ri(2, 12), b = ri(2, 12), c = ri(2, 6), op = pick(['+', '−']);
    if (op === '−' && a <= b) return genB3O();
    token = ['(', String(a), op, String(b), ')', '×', String(c)]; ans = (op === '+' ? a + b : a - b) * c; kiri = op === '+' ? a + b * c : a - b * c; sorot = [0, 1, 2, 3, 4];
  } else {
    const a = ri(2, 9), b = ri(2, 9), c = ri(2, 6), q = ri(2, 6), d = c * q;
    if (a * b <= q) return genB3O();
    token = [String(a), '×', String(b), '−', String(d), ':', String(c)]; ans = a * b - q; kiri = (a * b - d) / c; sorot = [4, 5, 6];
  }
  const ekspr = token.join(' ').replace(/\( /g, '(').replace(/ \)/g, ')');
  return {
    node: 'b3o', kind: token.includes('(') ? 'urutanKurung' : token.includes(':') ? 'urutanBagi' : 'urutanKali', prompt: ekspr + ' = ?', visual: null, answer: ans,
    choices: susun(ans, [{ v: Number.isInteger(kiri) && kiri >= 0 ? kiri : null, why: 'Itu dihitung urut dari kiri. Perkalian dan pembagian dikerjakan lebih dulu, kecuali ada tanda kurung.' }, { v: ans + 1, why: 'Hampir! Hitung lagi.' }, { v: ans + 10, why: 'Hampir! Periksa lagi langkah keduanya.' }, { v: ans > 1 ? ans - 1 : null, why: 'Hampir! Hitung lagi.' }], 4),
    hints: ['Urutan mengerjakan: yang di dalam tanda kurung dulu, lalu perkalian dan pembagian, terakhir penjumlahan dan pengurangan.', 'Bagian mana yang harus dihitung paling awal?',
      'Lihat bagian yang disorot: itu dikerjakan lebih dulu.', 'Hitung bagian yang disorot, tulis hasilnya, lalu kerjakan operasi yang tersisa.', contohLain('Contoh: 4 + 3 × 5 = 4 + 15 = 19, sedangkan (4 + 3) × 5 = 7 × 5 = 35.')],
    hintVisual: { type: 'ekspresi', token, sorot },
  };
}

// =====================================================================
// Zona Aljabar
// =====================================================================
// A31: nilai yang belum diketahui (empat operasi, sampai 1.000)
function genA31(): Soal {
  const r = Math.random();
  let prompt = '', ans = 0, cands: Calon[] = [], hv: Visual = { type: 'model', total: null, bagian: [null] }, cara = '';
  if (r < 0.25) {
    const b = ri(120, 600), ans0 = ri(50, 999 - b), c = ans0 + b; ans = ans0;
    prompt = Math.random() < 0.5 ? '__ + ' + b + ' = ' + c : b + ' + __ = ' + c;
    cands = [{ v: c + b <= 1000 ? c + b : null, why: 'Kotak ditambah ' + b + ' menjadi ' + c + ', jadi kotaknya lebih kecil dari ' + c + '.' }, { v: ans + 10, why: 'Hampir! Periksa dengan menjumlahkan lagi.' }, { v: ans - 10 > 0 ? ans - 10 : null, why: 'Hampir! Periksa dengan menjumlahkan lagi.' }];
    hv = { type: 'model', total: c, bagian: [null, b] }; cara = 'Kurangkan ' + b + ' dari ' + c + '.';
  } else if (r < 0.45) {
    const a = ri(300, 999), b = ri(50, a - 50); ans = b;
    prompt = a + ' − __ = ' + (a - b);
    cands = [{ v: a + (a - b) <= 1000 ? a + (a - b) : null, why: 'Kotaknya bagian yang diambil dari ' + a + ', jadi lebih kecil dari ' + a + '.' }, { v: a - b !== b ? a - b : null, why: 'Itu sisanya. Kotak adalah yang diambil.' }, { v: ans + 10, why: 'Hampir! Periksa lagi.' }];
    hv = { type: 'model', total: a, bagian: [a - b, null] }; cara = 'Kurangkan ' + (a - b) + ' dari ' + a + '.';
  } else if (r < 0.7) {
    const k = ri(3, 12), x = ri(6, Math.floor(999 / k)); ans = x;
    prompt = Math.random() < 0.5 ? '__ × ' + k + ' = ' + k * x : k + ' × __ = ' + k * x;
    cands = [{ v: k * x * k <= 1000 ? k * x * k : null, why: 'Kotak dikali ' + k + ', jadi kotaknya lebih kecil. Bagi, jangan dikali.' }, { v: k * x - k, why: 'Itu pengurangan. Kebalikan perkalian adalah pembagian.' }, { v: x + 1, why: 'Hampir! Kalikan lagi untuk memeriksa.' }, { v: x - 1, why: 'Hampir! Kalikan lagi untuk memeriksa.' }];
    hv = { type: 'kelipatan', baris: [{ label: k + ' × 10, × 20, × 50, × 100', ns: [10, 20, 50, 100].map((m) => k * m) }] }; cara = 'Bagi ' + k * x + ' dengan ' + k + '.';
  } else if (r < 0.85) {
    const k = ri(3, 12), q = ri(5, Math.floor(999 / k)); ans = k;
    prompt = k * q + ' : __ = ' + q;
    cands = [{ v: k * q * q <= 1000 ? k * q * q : null, why: 'Bilangan yang dibagi menjadi lebih kecil, jadi pembaginya lebih kecil dari ' + k * q + '.' }, { v: k * q - q, why: 'Itu pengurangan. Cari berapa kali ' + q + ' supaya menjadi ' + k * q + '.' }, { v: k + 1, why: 'Hampir! Kalikan untuk memeriksa.' }, { v: k > 2 ? k - 1 : null, why: 'Hampir! Kalikan untuk memeriksa.' }];
    hv = { type: 'kelipatan', baris: [{ label: q + ' × 2, × 5, × 10', ns: [2, 5, 10].map((m) => q * m) }] }; cara = 'Bagi ' + k * q + ' dengan ' + q + '.';
  } else {
    const k = ri(3, 9), q = ri(12, Math.floor(999 / k)); ans = k * q;
    prompt = '__ : ' + k + ' = ' + q;
    cands = [{ v: Math.floor(q / k) || null, why: 'Kotak dibagi ' + k + ' menjadi ' + q + ', jadi kotaknya lebih besar dari ' + q + '. Kalikan.' }, { v: q + k, why: 'Itu penjumlahan. Kebalikan pembagian adalah perkalian.' }, { v: ans + k <= 1000 ? ans + k : null, why: 'Kelebihan satu kali ' + k + '.' }, { v: ans - k, why: 'Kurang satu kali ' + k + '.' }];
    hv = { type: 'model', total: null, bagian: Array.from({ length: k }, () => q) }; cara = 'Kalikan ' + q + ' dengan ' + k + '.';
  }
  return {
    node: 'a31', kind: /×/.test(prompt) ? 'misteriKali' : /:/.test(prompt) ? 'misteriBagi' : /−/.test(prompt) ? 'misteriKurang' : 'misteriTambah', prompt, say: prompt.replace('__', 'kotak'), visual: null, answer: ans,
    choices: susun(ans, cands, 4, { max: 1000 }),
    hints: ['Kotak adalah bilangan yang belum diketahui. Kalimatnya harus benar setelah kotak diisi.', 'Pakai operasi kebalikannya: tambah dengan kurang, kali dengan bagi.', 'Lihat gambar bantu di bawah ini.', cara + ' Lalu periksa dengan memasukkan hasilnya ke kotak.', contohLain('Contoh: kotak × 8 = 96. Kebalikannya 96 : 8 = 12, dan 12 × 8 memang 96.')],
    hintVisual: hv,
  };
}

// A32: pola bilangan dengan perkalian dan pembagian
function genA32(): Soal {
  const r = Math.random(), kali = Math.random() < 0.6;
  const k = pick([2, 3, 4, 5, 10]);
  let a = kali ? ri(1, 9) : 0;
  let ns: number[];
  if (kali) { ns = [a, a * k, a * k * k, a * k ** 3, a * k ** 4]; if (ns[4] > 100000) return genA32(); }
  else { a = ri(1, 9); ns = [a * k ** 4, a * k ** 3, a * k ** 2, a * k, a]; if (ns[0] > 100000) return genA32(); }
  const aturan = (kali ? 'dikali ' : 'dibagi ') + k;
  if (r < 0.4) {
    const ans = ns[4], tampil = ns.slice(0, 4);
    return {
      node: 'a32', kind: 'lanjutPolaKali', prompt: 'Bilangan berikutnya: ' + tampil.map(fmtN).join(', ') + ', …', visual: { type: 'polaKali', ns: [...tampil, null] }, answer: ans,
      choices: susun(ans, [{ v: ns[3] + (ns[3] - ns[2]), why: 'Polanya bukan ditambah atau dikurangi bilangan tetap. Bandingkan dengan membagi.' }, { v: kali ? ns[3] * (k + 1) : Math.floor(ns[3] / (k + 1)) || null, why: 'Aturannya bukan itu. Cek dua bilangan pertama.' }, { v: kali ? ans + k : ans + 1, why: 'Hampir! Hitung lagi.' }, { v: kali ? ns[3] + k : ns[3] - k, why: 'Pola ini memakai ' + (kali ? 'perkalian' : 'pembagian') + ', bukan ' + (kali ? 'penjumlahan' : 'pengurangan') + '.' }], 4, { max: 1000000, fmt: fmtV }),
      hints: ['Bandingkan setiap bilangan dengan bilangan sebelumnya.', 'Apakah selisihnya tetap? Kalau tidak, coba bagi bilangan kedua dengan yang pertama.', 'Lihat panah di antara bilangan-bilangan pola.', 'Dari ' + fmtN(ns[0]) + ' ke ' + fmtN(ns[1]) + ' ' + (kali ? 'dikali' : 'dibagi') + ' berapa? Terapkan aturan yang sama pada ' + fmtN(ns[3]) + '.', contohLain('Contoh: 3, 6, 12, 24. Setiap bilangan dikali 2, jadi berikutnya 48.')],
      hintVisual: { type: 'polaKali', ns: [...tampil, null], label: [ns[0] + ' → ' + ns[1], '?', '?', '?'] },
    };
  }
  if (r < 0.7) {
    const i = ri(1, 3), ans = ns[i], tampil: (number | null)[] = ns.map((x, j) => (j === i ? null : x));
    return {
      node: 'a32', kind: 'sukuHilang', prompt: 'Bilangan yang hilang: ' + tampil.map((x) => (x == null ? '__' : fmtN(x))).join(', '), visual: { type: 'polaKali', ns: tampil }, answer: ans,
      choices: susun(ans, [{ v: Math.round((ns[i - 1] + ns[i + 1]) / 2) !== ans ? Math.round((ns[i - 1] + ns[i + 1]) / 2) : null, why: 'Itu tengah-tengahnya. Pola ini memakai perkalian atau pembagian, bukan penjumlahan tetap.' }, { v: ans * k <= 1000000 ? ans * k : null, why: 'Kelebihan satu langkah.' }, { v: ans + k, why: 'Hampir! Periksa aturannya.' }, { v: Math.max(1, ans - 1), why: 'Hampir! Periksa aturannya.' }], 4, { max: 1000000, fmt: fmtV }),
      hints: ['Cari dulu aturan polanya dari dua bilangan yang berdampingan.', 'Bagi bilangan yang lebih besar dengan bilangan di sebelahnya.', 'Lihat panah di antara bilangan-bilangan pola.', 'Terapkan aturannya pada bilangan tepat sebelum tempat kosong, lalu periksa dengan bilangan sesudahnya.', contohLain('Contoh: 2, 6, __, 54. Aturannya dikali 3, jadi yang hilang 18.')],
      hintVisual: { type: 'polaKali', ns: tampil },
    };
  }
  const tampil = ns.slice(0, 4);
  const ATURAN = ['dikali 2', 'dikali 3', 'dikali 4', 'dikali 5', 'dikali 10', 'dibagi 2', 'dibagi 3', 'dibagi 4', 'dibagi 5', 'dibagi 10'];
  const tambahLbl = (kali ? 'ditambah ' : 'dikurangi ') + fmtN(Math.abs(ns[1] - ns[0]));
  const lain = shuffle(ATURAN.filter((x) => x !== aturan && x.startsWith(kali ? 'dikali' : 'dibagi')));
  return {
    node: 'a32', kind: 'aturanPola', prompt: 'Apa aturan pola ' + tampil.map(fmtN).join(', ') + '?', visual: null, answer: aturan,
    choices: susunP({ v: aturan, label: besar1(aturan), why: null }, [{ v: tambahLbl, label: besar1(tambahLbl), why: 'Aturan itu hanya cocok untuk dua bilangan pertama. Periksa bilangan ketiga.' }, ...lain.slice(0, 2).map((x) => ({ v: x, label: besar1(x), why: 'Coba terapkan aturan itu pada bilangan pertama. Hasilnya tidak sama dengan bilangan kedua.' }))]),
    hints: ['Aturan pola harus berlaku untuk semua pasangan bilangan yang berdampingan.', 'Hitung selisih dua pasangan pertama. Apakah sama?', 'Lihat pasangan-pasangan bilangan di bawah ini.', 'Bagi ' + fmtN(Math.max(ns[1], ns[0])) + ' dengan ' + fmtN(Math.min(ns[1], ns[0])) + ', lalu periksa pasangan berikutnya.', contohLain('Contoh: 5, 15, 45, 135. 15 : 5 = 3 dan 45 : 15 = 3, jadi aturannya dikali 3.')],
    hintVisual: { type: 'polaKali', ns: tampil, label: [fmtN(ns[0]) + ' → ' + fmtN(ns[1]), fmtN(ns[1]) + ' → ' + fmtN(ns[2]), fmtN(ns[2]) + ' → ' + fmtN(ns[3])] },
  };
}

// A33: rasio
const PASANG_RASIO: [string, string, string][] = [['kelereng merah', 'kelereng biru', 'kelereng'], ['anak laki-laki', 'anak perempuan', 'anak'], ['bunga mawar', 'bunga melati', 'bunga'], ['kucing', 'kelinci', 'hewan']];
const rasioT = (a: number, b: number) => a + ' : ' + b;
function genA33(): Soal {
  const r = Math.random();
  if (r < 0.3) {
    let a = 0, b = 0;
    do { a = ri(2, 9); b = ri(2, 9); } while (a === b || a + b > 16);
    const g = fpb(a, b), ans = rasioT(a / g, b / g);
    return {
      node: 'a33', kind: 'bacaRasio', prompt: 'Berapa rasio kelereng merah terhadap kelereng biru, dalam bentuk paling sederhana?', visual: { type: 'rasio', grup: [{ warna: 'merah', n: a }, { warna: 'biru', n: b }] }, answer: ans,
      choices: susunP({ v: ans, why: null }, [
        { v: rasioT(b / g, a / g), why: 'Urutannya terbalik. Rasio merah terhadap biru: merah ditulis dulu.' },
        { v: rasioT(a / g, (a + b) / g), why: 'Itu merah dibanding semua kelereng. Yang ditanya merah dibanding biru.' },
        { v: g > 1 ? rasioT(a, b) : rasioT(a + 1, b), why: g > 1 ? 'Rasionya benar, tetapi belum paling sederhana.' : 'Hitung lagi kelereng merahnya.' },
        { v: rasioT(a / g, b / g + 1), why: 'Hitung lagi kelereng birunya.' },
      ]),
      hints: ['Rasio membandingkan dua banyaknya benda.', 'Hitung kelereng merah dan kelereng biru. Merah ditulis lebih dulu.', 'Lihat kelereng yang dikelompokkan per warna.', 'Tulis banyak merah : banyak biru, lalu bagi keduanya dengan FPB-nya.', contohLain('Contoh: 6 merah dan 4 biru. Rasionya 6 : 4 = 3 : 2.')],
      hintVisual: { type: 'rasio', grup: [{ warna: 'merah', n: a }, { warna: 'biru', n: b }], kelompok: g > 1 ? g : undefined, campur: g > 1 },
    };
  }
  if (r < 0.5) {
    const [x, y] = pick([[1, 2], [2, 3], [3, 4], [1, 3], [2, 5], [3, 5], [4, 5], [5, 6], [3, 2], [5, 4]]), k = ri(2, 8), ans = rasioT(x, y);
    return {
      node: 'a33', kind: 'sederhanaRasio', prompt: 'Bentuk paling sederhana dari ' + rasioT(x * k, y * k) + ' adalah …', visual: null, answer: ans,
      choices: susunP({ v: ans, why: null }, [{ v: rasioT(y, x), why: 'Urutannya tidak boleh ditukar.' }, { v: k % 2 === 0 && k > 2 ? rasioT(x * 2, y * 2) : rasioT(x + 1, y + 1), why: k % 2 === 0 && k > 2 ? 'Masih bisa dibagi lagi.' : 'Kedua bilangan harus dibagi dengan bilangan yang sama, bukan dikurangi.' }, { v: rasioT(x * k - y * k > 0 ? x * k - y * k : y * k - x * k, y), why: 'Rasio disederhanakan dengan membagi, bukan mengurangi.' }]),
      hints: ['Rasio disederhanakan seperti pecahan: bagi kedua bilangan dengan bilangan yang sama.', 'Cari FPB dari ' + x * k + ' dan ' + y * k + '.', 'Lihat faktor kedua bilangan.', 'Bagi ' + x * k + ' dan ' + y * k + ' dengan FPB-nya.', contohLain('Contoh: 12 : 18. FPB-nya 6, jadi 12 : 18 = 2 : 3.')],
      hintVisual: { type: 'kelipatan', baris: [{ label: 'Faktor ' + x * k, ns: faktorDari(x * k) }, { label: 'Faktor ' + y * k, ns: faktorDari(y * k) }] },
    };
  }
  const [A, B, jenis] = pick(PASANG_RASIO);
  let x = 0, y = 0;
  do { x = ri(1, 5); y = ri(1, 6); } while (x === y || fpb(x, y) !== 1);
  const k = ri(2, 8);
  if (r < 0.75) {
    const ans = y * k;
    return {
      node: 'a33', kind: 'rasioSenilai', prompt: 'Rasio ' + A + ' terhadap ' + B + ' adalah ' + rasioT(x, y) + '. Ada ' + x * k + ' ' + A + '. Berapa ' + B + '?', visual: null, answer: ans,
      choices: susun(ans, [{ v: x * k + (y - x) > 0 ? x * k + (y - x) : null, why: 'Rasio bukan selisih. Setiap ' + x + ' ' + A + ' berpasangan dengan ' + y + ' ' + B + '.' }, { v: x * k * y, why: 'Terlalu besar. Cari dulu ada berapa kelompok ' + x + '.' }, { v: (x + y) * k, why: 'Itu banyak ' + jenis + ' semuanya.' }, { v: y, why: 'Itu bilangan di rasionya. Ada ' + k + ' kelompok.' }], 4),
      hints: ['Rasio ' + rasioT(x, y) + ' artinya setiap ' + x + ' ' + A + ', ada ' + y + ' ' + B + '.', 'Ada berapa kelompok ' + x + ' di ' + x * k + '?', 'Lihat tabel rasio di bawah ini.', 'Bagi ' + x * k + ' dengan ' + x + ' untuk mendapat banyak kelompok. Setiap kelompok punya ' + y + ' ' + B + '.', contohLain('Contoh: rasio 2 : 3 dan ada 12 laki-laki. 12 : 2 = 6 kelompok, jadi perempuan 6 × 3 = 18.')],
      hintVisual: { type: 'tabelDua', judul: 'Tabel rasio', baris: [{ label: A, ns: [x, 2 * x, 3 * x, x * k] }, { label: B, ns: [y, 2 * y, 3 * y, null] }] },
    };
  }
  const total = (x + y) * k, ans = x * k;
  return {
    node: 'a33', kind: 'rasioTotal', prompt: 'Ada ' + total + ' ' + jenis + '. Rasio ' + A + ' terhadap ' + B + ' adalah ' + rasioT(x, y) + '. Berapa ' + A + '?', visual: { type: 'rasio', grup: [{ warna: 'abu', n: total }], kelompok: x + y }, answer: ans,
    choices: susun(ans, [{ v: y * k, why: 'Itu banyak ' + B + '.' }, { v: total % x === 0 && total / x !== ans ? total / x : null, why: 'Total dibagi ' + (x + y) + ' bagian, bukan ' + x + '.' }, { v: k, why: 'Itu isi satu bagian. ' + besar1(A) + ' punya ' + x + ' bagian.' }, { v: ans + 1, why: 'Hampir! Hitung lagi.' }], 4),
    hints: ['Rasio ' + rasioT(x, y) + ' membagi semua ' + jenis + ' ke dalam ' + (x + y) + ' bagian sama besar.', 'Berapa isi satu bagian? Bagi ' + total + ' dengan ' + (x + y) + '.', 'Lihat ' + jenis + ' dalam ' + (x + y) + ' kelompok sama besar.', x === 1 ? besar1(A) + ' mendapat 1 bagian saja. Berapa isi satu bagian itu?' : 'Satu bagian berisi ' + k + '. ' + besar1(A) + ' mendapat ' + x + ' bagian.', contohLain('Contoh: 25 permen dengan rasio 2 : 3. Satu bagian 25 : 5 = 5, jadi bagian 2 = 10 permen.')],
    hintVisual: { type: 'model', total, bagian: [...Array.from({ length: x }, () => null), ...Array.from({ length: y }, () => k)] },
  };
}

// A34: proporsi dan rasio satuan
function genA34(): Soal {
  const r = Math.random();
  if (r < 0.4) {
    const satu = ri(3, 12) * 500, n = ri(2, 6), m = ri(2, 9);
    if (n === m) return genA34();
    const benda = pick(['pensil', 'buku', 'roti', 'botol air', 'bolpoin']), ans = satu * m;
    return {
      node: 'a34', kind: 'hargaProporsi', prompt: n + ' ' + benda + ' harganya ' + rp(satu * n) + '. Berapa harga ' + m + ' ' + benda + '?', visual: null, answer: ans,
      choices: susun(ans, [{ v: satu * n + (m - n) * 1000 > 0 ? satu * n + (m - n) * 1000 : null, why: 'Harga tidak bertambah seribu per barang. Cari dulu harga satu barang.' }, { v: satu, why: 'Itu harga satu barang. Kalikan dengan ' + m + '.' }, { v: satu * n * m, why: 'Terlalu besar. Harga ' + n + ' barang dikali ' + m + ' berarti ' + n * m + ' barang.' }, { v: ans + 500, why: 'Hampir! Hitung lagi.' }], 4, { fmt: fmtRp }),
      hints: ['Cari dulu harga 1 ' + benda + ' (rasio satuan).', 'Harga 1 ' + benda + ' = ' + rp(satu * n) + ' : ' + n + '.', 'Lihat tabel: baris pertama banyak barang, baris kedua harganya.', 'Setelah tahu harga 1 ' + benda + ', kalikan dengan ' + m + '.', contohLain('Contoh: 4 pensil Rp10.000, jadi 1 pensil Rp2.500 dan 6 pensil Rp15.000.')],
      hintVisual: { type: 'tabelDua', judul: 'Banyak dan harga', baris: [{ label: benda, ns: [n, 1, m] }, { label: 'rupiah', ns: [satu * n, null, null] }] },
    };
  }
  if (r < 0.7) {
    const a = ri(2, 4), b = ri(4, 8) * a, k2 = ri(2, 5);
    const satuan = pick([['gelas tepung', 'kue'], ['butir telur', 'roti'], ['sendok gula', 'gelas teh']]);
    const target = b * k2, ans = a * k2;
    return {
      node: 'a34', kind: 'resep', prompt: 'Untuk membuat ' + b + ' ' + satuan[1] + ' perlu ' + a + ' ' + satuan[0] + '. Berapa ' + satuan[0] + ' untuk ' + target + ' ' + satuan[1] + '?', visual: null, answer: ans,
      choices: susun(ans, [{ v: a + (target - b) > 0 && a + (target - b) <= 1000 ? a + (target - b) : null, why: 'Bahan tidak bertambah sebanyak tambahan ' + satuan[1] + '. Lihat berapa kali lipatnya.' }, { v: target, why: 'Itu banyak ' + satuan[1] + '. Yang ditanya banyak ' + satuan[0] + '.' }, { v: k2, why: 'Itu berapa kali lipatnya. Kalikan dengan ' + a + '.' }, { v: ans + a, why: 'Kelebihan satu kali resep.' }], 4),
      hints: ['Kalau banyak ' + satuan[1] + ' menjadi beberapa kali lipat, bahannya juga menjadi sekian kali lipat.', target + ' ' + satuan[1] + ' itu berapa kali ' + b + ' ' + satuan[1] + '?', 'Lihat tabel resep.', target + ' : ' + b + ' = ' + k2 + ' kali lipat. Kalikan ' + a + ' dengan ' + k2 + '.', contohLain('Contoh: 12 kue perlu 3 gelas tepung. 36 kue itu 3 kali lipat, jadi perlu 9 gelas.')],
      hintVisual: { type: 'tabelDua', judul: 'Tabel resep', baris: [{ label: satuan[1], ns: [b, 2 * b, target] }, { label: satuan[0], ns: [a, 2 * a, null] }] },
    };
  }
  const t1 = ri(2, 5), laju = ri(4, 30), t2 = ri(2, 9);
  if (t1 === t2) return genA34();
  const kerja = pick([['Mesin cetak', 'lembar', 'menit'], ['Pak Budi', 'km', 'jam'], ['Keran', 'liter air', 'menit'], ['Penjahit', 'baju', 'hari']]);
  const ans = laju * t2;
  return {
    node: 'a34', kind: 'lajuSatuan', prompt: kerja[0] + ' menghasilkan ' + laju * t1 + ' ' + kerja[1] + ' dalam ' + t1 + ' ' + kerja[2] + '. Berapa ' + kerja[1] + ' dalam ' + t2 + ' ' + kerja[2] + ' dengan kecepatan yang sama?', visual: null, answer: ans,
    choices: susun(ans, [{ v: laju * t1 + (t2 - t1) > 0 ? laju * t1 + (t2 - t1) : null, why: 'Hasilnya tidak bertambah satu per ' + kerja[2] + '. Cari hasil dalam 1 ' + kerja[2] + ' dulu.' }, { v: laju, why: 'Itu hasil dalam 1 ' + kerja[2] + '. Kalikan dengan ' + t2 + '.' }, { v: laju * t1 * t2, why: 'Terlalu besar. Bagi dulu dengan ' + t1 + '.' }, { v: ans + laju, why: 'Kelebihan satu ' + kerja[2] + '.' }], 4),
    hints: ['Cari dulu hasil dalam 1 ' + kerja[2] + '.', 'Bagi ' + laju * t1 + ' dengan ' + t1 + '.', 'Lihat tabel waktu dan hasil.', 'Dalam 1 ' + kerja[2] + ' hasilnya ' + laju + ' ' + kerja[1] + '. Kalikan dengan ' + t2 + '.', contohLain('Contoh: 45 lembar dalam 3 menit, berarti 15 lembar per menit. Dalam 8 menit: 120 lembar.')],
    hintVisual: { type: 'tabelDua', judul: kerja[2] + ' dan ' + kerja[1], baris: [{ label: kerja[2], ns: [t1, 1, t2] }, { label: kerja[1], ns: [laju * t1, null, null] }] },
  };
}

// Tambahan: aturan suku ke-n dan huruf
function genA3N(): Soal {
  const r = Math.random();
  if (r < 0.35) {
    const a = ri(2, 9), b = ri(0, 9), n = ri(6, 25), ans = a * n + b;
    return {
      node: 'a3n', kind: 'rumusSuku', prompt: 'Aturan suatu pola: suku ke-n = ' + a + ' × n' + (b ? ' + ' + b : '') + '. Berapa suku ke-' + n + '?', visual: null, answer: ans,
      choices: susun(ans, [{ v: a + n + b, why: a + ' × n artinya ' + a + ' dikali nomor suku, bukan ditambah.' }, { v: a * (n + b), why: 'Kalikan dulu, baru tambahkan ' + b + '.' }, { v: a * (n - 1) + b, why: 'Nomor sukunya ' + n + ', bukan ' + (n - 1) + '.' }, { v: ans + a, why: 'Kelebihan satu langkah.' }], 4),
      hints: ['Ganti n dengan nomor suku yang ditanya.', 'n = ' + n + '. Hitung ' + a + ' × ' + n + (b ? ', lalu tambahkan ' + b : '') + '.', 'Lihat tabel nomor suku dan nilainya.', 'Kerjakan perkaliannya dulu, baru penjumlahan.', contohLain('Contoh: suku ke-n = 4 × n + 1. Suku ke-10 = 4 × 10 + 1 = 41.')],
      hintVisual: { type: 'tabelDua', judul: 'Nomor suku dan nilai', baris: [{ label: 'n', ns: [1, 2, 3, n] }, { label: 'suku', ns: [a + b, 2 * a + b, 3 * a + b, null] }] },
    };
  }
  if (r < 0.65) {
    const a = ri(1, 9), d = ri(2, 9), n = ri(10, 30), ans = a + d * (n - 1), tampil = [a, a + d, a + 2 * d, a + 3 * d];
    return {
      node: 'a3n', kind: 'sukuJauh', prompt: 'Pola: ' + tampil.join(', ') + ', … Berapa suku ke-' + n + '?', visual: null, answer: ans,
      choices: susun(ans, [{ v: a + d * n, why: 'Dari suku ke-1 ke suku ke-' + n + ' ada ' + (n - 1) + ' langkah, bukan ' + n + '.' }, { v: d * n, why: 'Suku pertamanya ' + a + ', jadi rumusnya bukan hanya ' + d + ' × n.' }, { v: a * n, why: 'Polanya bertambah ' + d + ' setiap langkah.' }, { v: ans + 1, why: 'Hampir! Hitung lagi.' }], 4),
      hints: ['Pola ini bertambah tetap setiap langkah.', 'Bedanya ' + d + '. Dari suku ke-1 ke suku ke-' + n + ' ada berapa langkah?', 'Lihat tabel nomor suku dan nilainya.', 'Suku ke-' + n + ' = ' + a + ' + ' + d + ' × ' + (n - 1) + '.', contohLain('Contoh: 5, 9, 13, 17, … Suku ke-20 = 5 + 4 × 19 = 81.')],
      hintVisual: { type: 'tabelDua', judul: 'Nomor suku dan nilai', baris: [{ label: 'n', ns: [1, 2, 3, 4, n] }, { label: 'suku', ns: [...tampil, null] }] },
    };
  }
  if (r < 0.82) {
    const n = ri(6, 15), ans = n * n;
    return {
      node: 'a3n', kind: 'sukuKuadrat', prompt: 'Pola: 1, 4, 9, 16, 25, … Berapa suku ke-' + n + '?', visual: null, answer: ans,
      choices: susun(ans, [{ v: 2 * n, why: 'Suku ke-n pola ini adalah n × n, bukan n × 2.' }, { v: 25 + (n - 5) * 9, why: 'Selisihnya tidak tetap: 3, 5, 7, 9, dan seterusnya.' }, { v: (n + 1) * (n + 1), why: 'Itu suku ke-' + (n + 1) + '.' }, { v: (n - 1) * (n - 1), why: 'Itu suku ke-' + (n - 1) + '.' }], 4),
      hints: ['Perhatikan hubungan nomor suku dengan nilainya: suku ke-3 adalah 9.', 'Setiap suku adalah bilangan kuadrat: nomor suku dikali dirinya sendiri.', 'Lihat persegi titik yang tumbuh.', 'Hitung ' + n + ' × ' + n + '.', contohLain('Contoh: suku ke-12 pola bilangan kuadrat adalah 12 × 12 = 144.')],
      hintVisual: { type: 'tabelDua', judul: 'Bilangan kuadrat', baris: [{ label: 'n', ns: [1, 2, 3, 4, n] }, { label: 'n × n', ns: [1, 4, 9, 16, null] }] },
    };
  }
  const huruf = pick(['a', 'b', 'p', 'm', 'x']), b = ri(12, 60), ans = ri(5, 80), op = pick(['+', '−']);
  const prompt = op === '+' ? huruf + ' + ' + b + ' = ' + (ans + b) + '. Berapa nilai ' + huruf + '?' : huruf + ' − ' + b + ' = ' + ans + '. Berapa nilai ' + huruf + '?';
  const nilai = op === '+' ? ans : ans + b;
  return {
    node: 'a3n', kind: 'nilaiHuruf', prompt, visual: null, answer: nilai,
    choices: susun(nilai, [{ v: op === '+' ? ans + 2 * b : ans, why: op === '+' ? 'Kebalikan penjumlahan adalah pengurangan.' : 'Itu hasilnya. Huruf adalah bilangan sebelum dikurangi.' }, { v: op === '+' ? ans + b : Math.abs(ans - b), why: op === '+' ? 'Itu hasil penjumlahannya.' : 'Kebalikan pengurangan adalah penjumlahan.' }, { v: nilai + 10, why: 'Hampir! Periksa lagi.' }], 4),
    hints: ['Huruf ' + huruf + ' mewakili bilangan yang belum diketahui, seperti kotak misteri.', 'Pakai operasi kebalikannya.', 'Lihat model batang di bawah ini.', op === '+' ? 'Kurangkan ' + b + ' dari ' + (ans + b) + '.' : 'Tambahkan ' + b + ' ke ' + ans + '.', contohLain('Contoh: a + 15 = 42, jadi a = 42 − 15 = 27.')],
    hintVisual: op === '+' ? { type: 'model', total: ans + b, bagian: [null, b] } : { type: 'model', total: null, bagian: [ans, b] },
  };
}

// =====================================================================
// Zona Pengukuran
// =====================================================================
const cm2 = (s: string) => s + '²';
const persegiP = (p: number, l: number): Titik[] => [[0, 0], [p, 0], [p, l], [0, l]];
/** Segitiga dengan panjang sisi a (alas), b, c dari titik sudut, dihitung dengan rumus kosinus. */
export function segitigaSisi(a: number, b: number, c: number): Titik[] {
  const x = (a * a + c * c - b * b) / (2 * a), y = Math.sqrt(Math.max(0, c * c - x * x));
  return [[0, 0], [a, 0], [x, y]];
}
const SEGITIGA_SISI = [[5, 6, 7], [6, 8, 10], [7, 8, 9], [5, 5, 6], [9, 10, 12], [8, 8, 8], [6, 9, 10], [10, 12, 14], [12, 13, 15], [7, 7, 10], [11, 13, 16]];
function genU31(): Soal {
  const r = Math.random(), sat = pick(['cm', 'm']);
  if (r < 0.3) {
    let p = 0, l = 0;
    do { p = ri(4, 25); l = ri(3, 18); } while (p <= l);
    const ans = 2 * (p + l);
    return {
      node: 'u31', kind: 'kelilingPP', prompt: 'Berapa keliling persegi panjang ini (dalam ' + sat + ')?', visual: { type: 'bangunUkur', titik: persegiP(p, l), label: [p + ' ' + sat, l + ' ' + sat, null, null] }, answer: ans,
      choices: susun(ans, [{ v: p + l, why: 'Itu baru dua sisi. Keliling adalah jumlah keempat sisinya.' }, { v: p * l, why: 'Itu luasnya. Keliling adalah panjang garis tepinya.' }, { v: 2 * p + l, why: 'Lebarnya juga ada dua.' }, { v: ans + 2, why: 'Hampir! Hitung lagi.' }], 4),
      hints: ['Keliling adalah panjang seluruh tepi bangun.', 'Persegi panjang punya dua sisi panjang dan dua sisi lebar yang sama.', 'Lihat semua sisinya sudah diberi ukuran.', 'Jumlahkan ' + p + ' + ' + l + ' + ' + p + ' + ' + l + '.', contohLain('Contoh: persegi panjang 12 cm × 5 cm, kelilingnya 12 + 5 + 12 + 5 = 34 cm.')],
      hintVisual: { type: 'bangunUkur', titik: persegiP(p, l), label: [p + ' ' + sat, l + ' ' + sat, p + ' ' + sat, l + ' ' + sat] },
    };
  }
  if (r < 0.5) {
    const s = ri(3, 25), balik = Math.random() < 0.4, ans = balik ? s : 4 * s;
    return {
      node: 'u31', kind: balik ? 'sisiPersegi' : 'kelilingPersegi', prompt: balik ? 'Keliling sebuah persegi ' + 4 * s + ' ' + sat + '. Berapa panjang sisinya (dalam ' + sat + ')?' : 'Berapa keliling persegi ini (dalam ' + sat + ')?',
      visual: { type: 'bangunUkur', titik: persegiP(s, s), label: [balik ? '?' : s + ' ' + sat, null, null, null] }, answer: ans,
      choices: balik ? susun(ans, [{ v: 2 * s, why: 'Persegi punya empat sisi sama panjang. Bagi dengan 4, bukan 2.' }, { v: 4 * s * 4, why: 'Itu dikali 4. Untuk mencari sisi, bagi dengan 4.' }, { v: 4 * s - 4, why: 'Itu pengurangan. Bagi keliling dengan 4.' }, { v: s + 1, why: 'Hampir! Periksa dengan mengalikan 4.' }], 4)
        : susun(ans, [{ v: s * s, why: 'Itu luasnya. Keliling adalah jumlah keempat sisi.' }, { v: 2 * s, why: 'Persegi punya empat sisi, bukan dua.' }, { v: s + 4, why: 'Keliling adalah sisi dikali 4, bukan ditambah 4.' }, { v: 3 * s, why: 'Masih kurang satu sisi.' }], 4),
      hints: ['Persegi punya empat sisi yang sama panjang.', balik ? 'Keliling persegi sama dengan empat kali panjang sisinya. Untuk mencari sisi, bagi kelilingnya dengan 4.' : 'Keliling = sisi + sisi + sisi + sisi.', 'Lihat keempat sisinya.', balik ? 'Bagi ' + 4 * s + ' dengan 4.' : 'Kalikan ' + s + ' dengan 4.', contohLain(balik ? 'Contoh: keliling 36 cm, sisinya 36 : 4 = 9 cm.' : 'Contoh: sisi 9 cm, kelilingnya 4 × 9 = 36 cm.')],
      hintVisual: { type: 'bangunUkur', titik: persegiP(s, s), label: balik ? ['?', '?', '?', '?'] : [s + ' ' + sat, s + ' ' + sat, s + ' ' + sat, s + ' ' + sat] },
    };
  }
  if (r < 0.75) {
    const [a, b, c] = shuffle(pick(SEGITIGA_SISI)), t = segitigaSisi(a, b, c), k = pick([1, 1, 2]), ans = (a + b + c) * k;
    const lbl = [a * k + ' ' + sat, b * k + ' ' + sat, c * k + ' ' + sat];
    return {
      node: 'u31', kind: 'kelilingSegitiga', prompt: 'Berapa keliling segitiga ini (dalam ' + sat + ')?', visual: { type: 'bangunUkur', titik: t.map((q) => [q[0] * k, q[1] * k]), label: lbl }, answer: ans,
      choices: susun(ans, [{ v: (a + b) * k, why: 'Ada sisi yang belum dijumlahkan.' }, { v: a * k * b * k <= 2000 ? a * k * b * k : null, why: 'Keliling dijumlahkan, bukan dikalikan.' }, { v: ans + 10, why: 'Hampir! Jumlahkan lagi.' }, { v: ans - 1, why: 'Hampir! Jumlahkan lagi.' }], 4),
      hints: ['Keliling segitiga adalah jumlah ketiga sisinya.', 'Ada tiga ukuran sisi. Jumlahkan semuanya.', 'Lihat setiap sisi beserta ukurannya.', 'Jumlahkan ' + a * k + ' + ' + b * k + ', lalu tambahkan ' + c * k + '.', contohLain('Contoh: sisi 5 cm, 6 cm, dan 7 cm. Kelilingnya 18 cm.')],
      hintVisual: { type: 'bangunUkur', titik: t.map((q) => [q[0] * k, q[1] * k]), label: lbl },
    };
  }
  const n = pick([5, 6, 8]), s = ri(3, 15), ans = n * s;
  const sudut = Array.from({ length: n }, (_, i) => [Math.cos(Math.PI / 2 + (2 * Math.PI * i) / n), Math.sin(Math.PI / 2 + (2 * Math.PI * i) / n)]);
  const sk = s / Math.hypot(sudut[1][0] - sudut[0][0], sudut[1][1] - sudut[0][1]);
  const titik = sudut.map((q) => [q[0] * sk, q[1] * sk]);
  const nama = n === 5 ? 'segi lima' : n === 6 ? 'segi enam' : 'segi delapan';
  return {
    node: 'u31', kind: 'kelilingSegiBanyak', prompt: 'Semua sisi ' + nama + ' ini sama panjang. Berapa kelilingnya (dalam ' + sat + ')?', visual: { type: 'bangunUkur', titik, label: [s + ' ' + sat, ...Array(n - 1).fill(null)] }, answer: ans,
    choices: susun(ans, [{ v: 4 * s, why: 'Bangun ini punya ' + n + ' sisi, bukan 4.' }, { v: s * s, why: 'Keliling bukan sisi dikali sisi.' }, { v: (n - 1) * s, why: 'Masih kurang satu sisi.' }, { v: n + s, why: 'Keliling adalah ' + n + ' sisi dijumlahkan, jadi dikali, bukan ditambah.' }], 4),
    hints: ['Hitung dulu ada berapa sisi.', nama + ' punya berapa sisi? Semuanya ' + s + ' ' + sat + '.', 'Lihat setiap sisi diberi tanda.', 'Kalikan banyak sisi dengan ' + s + '.', contohLain('Contoh: segi enam dengan sisi 4 cm, kelilingnya 6 × 4 = 24 cm.')],
    hintVisual: { type: 'bangunUkur', titik, label: Array(n).fill(s + ' ' + sat) },
  };
}
function genU32(): Soal {
  const r = Math.random(), sat = pick(['cm', 'm']);
  if (r < 0.3) {
    let p = 0, l = 0;
    do { p = ri(4, 20); l = ri(2, 15); } while (p <= l);
    const balik = Math.random() < 0.35, ans = balik ? l : p * l;
    return {
      node: 'u32', kind: balik ? 'lebarDariLuas' : 'luasPP', prompt: balik ? 'Luas persegi panjang ' + p * l + ' ' + cm2(sat) + ' dan panjangnya ' + p + ' ' + sat + '. Berapa lebarnya (dalam ' + sat + ')?' : 'Berapa luas persegi panjang ini (dalam ' + cm2(sat) + ')?',
      visual: { type: 'bangunUkur', titik: persegiP(p, l), label: [p + ' ' + sat, balik ? '?' : l + ' ' + sat, null, null], petak: p <= 12 && l <= 8 }, answer: ans,
      choices: balik ? susun(ans, [{ v: p * l - p, why: 'Itu pengurangan. Luas = panjang × lebar, jadi lebar = luas : panjang.' }, { v: p * l * p <= 5000 ? p * l * p : null, why: 'Bagi, jangan dikali.' }, { v: p * l / 2 - p > 0 && Number.isInteger(p * l / 2 - p) ? p * l / 2 - p : null, why: 'Itu cara mencari sisi dari keliling, bukan dari luas.' }, { v: ans + 1, why: 'Hampir! Periksa dengan perkalian.' }], 4)
        : susun(ans, [{ v: 2 * (p + l), why: 'Itu kelilingnya. Luas adalah banyak persegi satuan yang menutupi bangun.' }, { v: p + l, why: 'Luas dikalikan, bukan dijumlahkan.' }, { v: ans + p, why: 'Kelebihan satu baris.' }, { v: ans - l, why: 'Kurang satu kolom.' }], 4),
      hints: ['Luas persegi panjang = panjang × lebar.', balik ? 'Bilangan apa dikali ' + p + ' menjadi ' + p * l + '?' : 'Bayangkan ' + l + ' baris persegi satuan, setiap baris berisi ' + p + '.', 'Lihat persegi satuan di dalam bangun.', balik ? 'Bagi ' + p * l + ' dengan ' + p + '.' : 'Kalikan ' + p + ' dengan ' + l + '.', contohLain(balik ? 'Contoh: luas 48 cm², panjang 8 cm, lebarnya 48 : 8 = 6 cm.' : 'Contoh: 8 cm × 5 cm = 40 cm².')],
      hintVisual: { type: 'bangunUkur', titik: persegiP(p, l), label: [p + ' ' + sat, l + ' ' + sat, null, null], petak: true },
    };
  }
  if (r < 0.45) {
    const s = ri(3, 20), ans = s * s;
    return {
      node: 'u32', kind: 'luasPersegi', prompt: 'Berapa luas persegi ini (dalam ' + cm2(sat) + ')?', visual: { type: 'bangunUkur', titik: persegiP(s, s), label: [s + ' ' + sat, null, null, null] }, answer: ans,
      choices: susun(ans, [{ v: 4 * s, why: 'Itu kelilingnya.' }, { v: 2 * s, why: 'Luas persegi = sisi × sisi, bukan sisi × 2.' }, { v: ans + s, why: 'Kelebihan satu baris.' }, { v: (s + 1) * (s + 1), why: 'Sisinya ' + s + ', bukan ' + (s + 1) + '.' }], 4),
      hints: ['Luas persegi = sisi × sisi.', 'Semua sisi persegi sama panjang: ' + s + ' ' + sat + '.', 'Lihat persegi satuan di dalam bangun.', 'Kalikan ' + s + ' dengan ' + s + '.', contohLain('Contoh: sisi 7 cm, luasnya 7 × 7 = 49 cm².')],
      hintVisual: { type: 'bangunUkur', titik: persegiP(s, s), label: [s + ' ' + sat, s + ' ' + sat, null, null], petak: s <= 12 },
    };
  }
  if (r < 0.8) {
    let a = 0, t = 0;
    do { a = ri(4, 20); t = ri(3, 16); } while ((a * t) % 2);
    const siku = Math.random() < 0.4, x = siku ? 0 : ri(1, a - 1), titik: Titik[] = [[0, 0], [a, 0], [x, t]], ans = (a * t) / 2;
    return {
      node: 'u32', kind: 'luasSegitiga', prompt: 'Berapa luas segitiga ini (dalam ' + cm2(sat) + ')?', visual: { type: 'bangunUkur', titik, label: [a + ' ' + sat, null, null], tinggi: { dari: [x, t], ke: [x, 0], label: t + ' ' + sat } }, answer: ans,
      choices: susun(ans, [{ v: a * t, why: 'Itu luas persegi panjangnya. Segitiga hanya setengahnya.' }, { v: a + t, why: 'Luas dikalikan, bukan dijumlahkan.' }, { v: (a * t) / 4 === Math.floor((a * t) / 4) && (a * t) / 4 ? (a * t) / 4 : null, why: 'Terlalu kecil. Bagi 2 saja, bukan 4.' }, { v: ans + a, why: 'Hampir! Hitung lagi.' }], 4),
      hints: ['Segitiga adalah setengah dari persegi panjang dengan alas dan tinggi yang sama.', 'Luas segitiga = alas × tinggi : 2.', 'Lihat persegi panjang di sekeliling segitiga.', 'Alasnya ' + a + ' dan tingginya ' + t + '. Kalikan, lalu bagi 2.', contohLain('Contoh: alas 10 cm dan tinggi 6 cm. Luasnya 10 × 6 : 2 = 30 cm².')],
      hintVisual: { type: 'bangunUkur', titik, label: [a + ' ' + sat, null, null], tinggi: { dari: [x, t], ke: [x, 0], label: t + ' ' + sat }, potong: [[[0, 0], [a, 0], [a, t], [0, t], [0, 0]]] },
    };
  }
  const a = ri(4, 16), t = ri(3, 10), g = ri(1, 4), titik: Titik[] = [[0, 0], [a, 0], [a + g, t], [g, t]], ans = a * t;
  return {
    node: 'u32', kind: 'luasJajar', prompt: 'Berapa luas jajar genjang ini (dalam ' + cm2(sat) + ')?', visual: { type: 'bangunUkur', titik, label: [a + ' ' + sat, null, null, null], tinggi: { dari: [g, t], ke: [g, 0], label: t + ' ' + sat } }, answer: ans,
    choices: susun(ans, [{ v: ans / 2 === Math.floor(ans / 2) ? ans / 2 : null, why: 'Jajar genjang tidak dibagi 2. Itu rumus segitiga.' }, { v: 2 * (a + t), why: 'Itu bukan luas. Luas = alas × tinggi.' }, { v: a + t, why: 'Luas dikalikan, bukan dijumlahkan.' }, { v: ans + t, why: 'Hampir! Hitung lagi.' }], 4),
    hints: ['Potong segitiga di satu sisi jajar genjang, lalu tempel di sisi lainnya. Jadilah persegi panjang.', 'Luas jajar genjang = alas × tinggi.', 'Lihat potongan yang dipindahkan menjadi persegi panjang.', 'Kalikan alas ' + a + ' dengan tinggi ' + t + '.', contohLain('Contoh: alas 9 cm dan tinggi 4 cm. Luasnya 36 cm².')],
    hintVisual: { type: 'bangunUkur', titik, label: [a + ' ' + sat, null, null, null], tinggi: { dari: [g, t], ke: [g, 0], label: t + ' ' + sat }, potong: [[[a, 0], [a, t]]] },
  };
}
/** Bangun L dari persegi panjang W × H dikurangi pojok kanan atas w × h. Titik berurutan berlawanan arah jarum jam. */
export const bangunL = (W: number, H: number, w: number, h: number): Titik[] => [[0, 0], [W, 0], [W, H - h], [W - w, H - h], [W - w, H], [0, H]];
function genU33(): Soal {
  const r = Math.random(), sat = pick(['cm', 'm']);
  if (r < 0.75) {
    const W = ri(6, 16), H = ri(5, 14), w = ri(2, W - 2), h = ri(2, H - 2), titik = bangunL(W, H, w, h);
    const label = [W + ' ' + sat, (H - h) + ' ' + sat, null, null, (W - w) + ' ' + sat, H + ' ' + sat];
    const luasAns = W * H - w * h, kelAns = 2 * (W + H), keliling = r < 0.35;
    const ans = keliling ? kelAns : luasAns;
    return {
      node: 'u33', kind: keliling ? 'kelilingL' : 'luasL', prompt: 'Berapa ' + (keliling ? 'keliling' : 'luas') + ' bangun gabungan ini (dalam ' + (keliling ? sat : cm2(sat)) + ')?', visual: { type: 'bangunUkur', titik, label }, answer: ans,
      choices: keliling ? susun(ans, [{ v: W + (H - h) + (W - w) + H, why: 'Dua sisi yang tidak diberi ukuran juga harus dijumlahkan. Cari panjangnya dari sisi lain.' }, { v: luasAns, why: 'Itu luasnya.' }, { v: kelAns - 2 * w !== ans ? kelAns - 2 * w : null, why: 'Sisi yang menjorok ke dalam tetap dihitung.' }, { v: ans + 2, why: 'Hampir! Hitung lagi.' }], 4)
        : susun(ans, [{ v: W * H, why: 'Itu luas persegi panjang penuh. Ada bagian pojok yang tidak termasuk.' }, { v: kelAns, why: 'Itu kelilingnya.' }, { v: W * (H - h) + (W - w) * H, why: 'Ada bagian yang terhitung dua kali. Potong bangun menjadi dua persegi panjang yang tidak bertumpuk.' }, { v: ans + w, why: 'Hampir! Hitung lagi.' }], 4),
      hints: keliling ? ['Keliling adalah panjang seluruh tepi, termasuk dua sisi yang tidak diberi ukuran.', 'Cari panjang sisi yang belum diketahui dari selisih sisi yang berhadapan.', 'Lihat semua sisi beserta ukurannya.', 'Sisi tanpa ukuran: ' + W + ' − ' + (W - w) + ' dan ' + H + ' − ' + (H - h) + '. Lalu jumlahkan keenam sisi.', contohLain('Contoh: bangun L 10 × 8 dengan pojok 4 × 3 terpotong. Kelilingnya tetap 10 + 8 + 10 + 8 = 36.')]
        : ['Potong bangun gabungan menjadi dua persegi panjang.', 'Hitung luas setiap persegi panjang, lalu jumlahkan.', 'Lihat garis potong yang membagi bangun.', 'Persegi panjang bawah: ' + W + ' × ' + (H - h) + '. Persegi panjang atas: ' + (W - w) + ' × ' + h + '.', contohLain('Contoh: 10 × 5 = 50 dan 6 × 3 = 18. Luas gabungannya 68.')],
      hintVisual: keliling ? { type: 'bangunUkur', titik, label: [W + ' ' + sat, (H - h) + ' ' + sat, w + ' ' + sat, h + ' ' + sat, (W - w) + ' ' + sat, H + ' ' + sat] } : { type: 'bangunUkur', titik, label, potong: [[[0, H - h], [W - w, H - h]]] },
    };
  }
  let W = 0, H = 0, t = 0;
  do { W = ri(4, 14); H = ri(3, 10); t = ri(2, 8); } while ((W * t) % 2);
  const titik: Titik[] = [[0, 0], [W, 0], [W, H], [W / 2, H + t], [0, H]], ans = W * H + (W * t) / 2;
  return {
    node: 'u33', kind: 'luasRumah', prompt: 'Bangun ini terdiri dari persegi panjang dan segitiga. Berapa luasnya (dalam ' + cm2(sat) + ')?', visual: { type: 'bangunUkur', titik, label: [W + ' ' + sat, H + ' ' + sat, null, null, null], tinggi: { dari: [W / 2, H + t], ke: [W / 2, H], label: t + ' ' + sat } }, answer: ans,
    choices: susun(ans, [{ v: W * H + W * t, why: 'Luas segitiga harus dibagi 2.' }, { v: W * H, why: 'Segitiga di atas belum ditambahkan.' }, { v: W * (H + t), why: 'Itu luas persegi panjang setinggi seluruh bangun. Bagian atasnya segitiga, bukan persegi panjang.' }, { v: ans + W, why: 'Hampir! Hitung lagi.' }], 4),
    hints: ['Hitung luas persegi panjang dan luas segitiga sendiri-sendiri.', 'Luas segitiga = alas × tinggi : 2. Alas segitiga sama dengan panjang persegi panjang.', 'Lihat garis yang memisahkan segitiga dan persegi panjang.', 'Persegi panjang: ' + W + ' × ' + H + '. Segitiga: ' + W + ' × ' + t + ' : 2. Jumlahkan.', contohLain('Contoh: 8 × 5 = 40 dan 8 × 4 : 2 = 16. Luasnya 56.')],
    hintVisual: { type: 'bangunUkur', titik, label: [W + ' ' + sat, H + ' ' + sat, null, null, null], tinggi: { dari: [W / 2, H + t], ke: [W / 2, H], label: t + ' ' + sat }, potong: [[[0, H], [W, H]]] },
  };
}
// U34: durasi waktu
export const jamT = (m: number) => String(Math.floor(m / 60) % 24).padStart(2, '0') + '.' + String(m % 60).padStart(2, '0');
export const lamaT = (m: number) => (Math.floor(m / 60) ? Math.floor(m / 60) + ' jam' : '') + (Math.floor(m / 60) && m % 60 ? ' ' : '') + (m % 60 ? (m % 60) + ' menit' : '');
const KEGIATAN3 = ['Film', 'Pertandingan', 'Les piano', 'Perjalanan kereta', 'Lomba lari', 'Kerja bakti'];
function genU34(): Soal {
  const r = Math.random();
  const mulai = ri(6 * 12, 18 * 12) * 5;
  let lama = ri(5, 40) * 5 + (Math.random() < 0.7 ? 60 : 0);
  if (lama % 60 === 0) lama += 5;
  const selesai = mulai + lama, jamBulat = Math.ceil((mulai + 1) / 60) * 60;
  if (r < 0.4) {
    const keg = pick(KEGIATAN3), ans = lamaT(lama), ms = mulai % 60, ss = selesai % 60;
    const naif = (Math.floor(selesai / 60) - Math.floor(mulai / 60)) * 60 + Math.abs(ss - ms);
    return {
      node: 'u34', kind: 'durasi', prompt: keg + ' mulai pukul ' + jamT(mulai) + ' dan selesai pukul ' + jamT(selesai) + '. Berapa lama?', visual: { type: 'garisWaktu', mulai, selesai }, answer: ans,
      choices: susunP({ v: ans, why: null }, [
        { v: naif !== lama ? lamaT(naif) : null, why: 'Jam dan menit dikurangkan terpisah. Kalau menitnya melewati jam bulat, hitung maju lewat jam itu.' },
        { v: Math.floor(lama / 60) + ' jam ' + ((ss - ms + 100) % 100) + ' menit', why: '1 jam itu 60 menit, bukan 100 menit.' },
        { v: lamaT(lama + 60), why: 'Kelebihan satu jam.' },
        { v: lama > 10 ? lamaT(lama - 10) : lamaT(lama + 10), why: 'Hampir! Hitung lagi menitnya.' },
      ].filter((c) => c.v !== ans && !/^0 jam| 0 menit$|^\s*$/.test(String(c.v)))),
      hints: ['Hitung maju dari waktu mulai ke waktu selesai.', 'Lompat dulu ke jam bulat berikutnya, lalu lompat per jam, lalu sisa menitnya.', 'Lihat garis waktu dengan lompatan-lompatannya.', selesai <= jamBulat ? 'Hitung maju per 5 menit dari ' + jamT(mulai) + ' sampai ' + jamT(selesai) + '.' : 'Dari ' + jamT(mulai) + ' ke ' + jamT(jamBulat) + ' ada ' + (jamBulat - mulai) + ' menit. Lanjutkan sampai ' + jamT(selesai) + '.', contohLain('Contoh: 13.45 sampai 15.20. Ke 14.00 ada 15 menit, ke 15.00 ada 1 jam, ke 15.20 ada 20 menit. Lamanya 1 jam 35 menit.')],
      hintVisual: { type: 'garisWaktu', mulai, selesai, bantu: true },
    };
  }
  if (r < 0.75) {
    const keg = pick(KEGIATAN3), ans = jamT(selesai), naifM = (mulai % 60) + (lama % 60);
    return {
      node: 'u34', kind: 'jamSelesai', prompt: keg + ' mulai pukul ' + jamT(mulai) + ' dan berlangsung ' + lamaT(lama) + '. Pukul berapa selesainya?', visual: { type: 'garisWaktu', mulai, selesai: null }, answer: ans,
      choices: susunP({ v: ans, why: null }, [
        { v: naifM >= 60 ? String(Math.floor(mulai / 60) + Math.floor(lama / 60)).padStart(2, '0') + '.' + String(naifM).padStart(2, '0') : null, why: 'Menit tidak boleh 60 atau lebih. 60 menit menjadi 1 jam.' },
        { v: jamT(selesai + 60), why: 'Kelebihan satu jam.' },
        { v: jamT(selesai - 60 >= 0 ? selesai - 60 : selesai + 120), why: 'Kurang satu jam.' },
        { v: jamT(selesai + 10), why: 'Hampir! Hitung lagi menitnya.' },
      ]),
      hints: ['Tambahkan lama kegiatan ke waktu mulai.', 'Tambahkan jamnya dulu, lalu menitnya. 60 menit = 1 jam.', 'Lihat garis waktu mulai dari ' + jamT(mulai) + '.', 'Setelah ditambah ' + Math.floor(lama / 60) + ' jam: ' + jamT(mulai + Math.floor(lama / 60) * 60) + '. Lanjutkan dengan ' + (lama % 60) + ' menit.', contohLain('Contoh: mulai 08.40, lama 1 jam 35 menit. 08.40 + 1 jam = 09.40, + 20 menit = 10.00, + 15 menit = 10.15.')],
      hintVisual: { type: 'garisWaktu', mulai, selesai, bantu: true },
    };
  }
  const j = ri(1, 4), m = ri(1, 11) * 5, ans = j * 60 + m;
  return {
    node: 'u34', kind: 'jamKeMenit', prompt: j + ' jam ' + m + ' menit = … menit', visual: null, answer: ans,
    choices: susun(ans, [{ v: Number(j + '' + String(m).padStart(2, '0')) !== ans ? Number(j + '' + String(m).padStart(2, '0')) : null, why: 'Angkanya ditulis berdampingan. 1 jam = 60 menit, bukan 100 menit.' }, { v: j * 100 + m !== ans ? j * 100 + m : null, why: '1 jam = 60 menit, bukan 100 menit.' }, { v: j + m, why: 'Jamnya harus diubah ke menit dulu.' }, { v: j * 60, why: m + ' menitnya belum ditambahkan.' }], 4),
    hints: ['1 jam = 60 menit.', 'Ubah ' + j + ' jam menjadi menit, lalu tambahkan ' + m + ' menit.', 'Lihat garis waktu dengan setiap jam bernilai 60 menit.', 'Kalikan ' + j + ' dengan 60, lalu tambahkan ' + m + '.', contohLain('Contoh: 2 jam 15 menit = 120 + 15 = 135 menit.')],
    hintVisual: { type: 'garisWaktu', mulai: 0, selesai: ans, bantu: true },
  };
}
// U35: besar sudut
export const jenisSudut = (x: number) => (x < 90 ? 'lancip' : x === 90 ? 'siku-siku' : x < 180 ? 'tumpul' : 'lurus');
function genU35(): Soal {
  const r = Math.random();
  if (r < 0.35) {
    const x = ri(2, 34) * 5;
    if (x === 90) return genU35();
    return {
      node: 'u35', kind: 'bacaBusur', prompt: 'Berapa besar sudut ini (dalam derajat)?', visual: { type: 'busur', sudut: x }, answer: x,
      choices: susun(x, [{ v: 180 - x, why: 'Itu dibaca dari skala yang salah. Mulai dari 0 pada kaki sudut yang mendatar.' }, { v: x + 10, why: 'Hampir! Satu garis panjang bernilai 10 derajat.' }, { v: x - 10 > 0 ? x - 10 : null, why: 'Hampir! Hitung lagi garis skalanya.' }, { v: x + 5, why: 'Hampir! Lihat garis pendek di antaranya.' }], 4, { max: 180 }),
      hints: ['Busur derajat punya dua deret angka: dari kanan dan dari kiri.', 'Pakai deret angka yang dimulai dari 0 pada kaki sudut yang mendatar.', 'Lihat busur dengan skala yang ditebalkan.', 'Kaki sudut yang mendatar ada di 0 sebelah kanan. Baca angka tempat kaki sudut yang lain memotong busur.', contohLain('Contoh: kalau kaki sudut melewati garis 120 pada deret yang dimulai dari 0 di kanan, besarnya 120 derajat.')],
      hintVisual: { type: 'busur', sudut: x },
    };
  }
  if (r < 0.6) {
    const jenis = pick(['lancip', 'siku-siku', 'tumpul']), x = jenis === 'lancip' ? ri(4, 14) * 5 : jenis === 'tumpul' ? ri(22, 32) * 5 : 90;
    const why: Record<string, string> = { lancip: 'Sudut lancip lebih kecil dari sudut siku-siku (kurang dari 90 derajat).', 'siku-siku': 'Sudut siku-siku tepat 90 derajat, seperti pojok buku.', tumpul: 'Sudut tumpul lebih besar dari siku-siku tetapi kurang dari garis lurus.' };
    return {
      node: 'u35', kind: 'jenisSudut', prompt: 'Sudut ini termasuk jenis apa?', visual: { type: 'busur', sudut: x, tanpaSkala: true }, answer: jenis,
      choices: ['lancip', 'siku-siku', 'tumpul'].map((k) => ({ v: k, label: besar1(k), why: k === jenis ? null : why[k] + ' Bandingkan dengan pojok kertas.' })),
      hints: ['Bandingkan sudut ini dengan pojok kertas atau buku, yang besarnya 90 derajat.', 'Kurang dari pojok kertas, tepat sama, atau lebih besar?', 'Lihat busur derajatnya: garis 90 derajat ada di tengah.', 'Lihat di mana kaki sudut memotong busur: sebelum, tepat di, atau sesudah garis tengah.', contohLain('Contoh: sudut 130 derajat lebih besar dari siku-siku, jadi termasuk sudut tumpul.')],
      hintVisual: { type: 'busur', sudut: x },
    };
  }
  const x = ri(5, 16) * 10 + pick([0, 5]);
  if (x >= 180 || x === 90) return genU35();
  const d0 = ri(0, 17) * 10, arah = [d0, d0 + x];
  const tanya = pick([1, 2, 3]), nilai = tanya === 2 ? x : 180 - x;
  return {
    node: 'u35', kind: 'sudutPotong', prompt: 'Dua garis lurus berpotongan. Salah satu sudutnya ' + x + ' derajat. Berapa besar sudut yang ditandai tanda tanya?', visual: { type: 'sudutPotong', arah, tahu: 0, tanya, nilai: x }, answer: nilai,
    choices: susun(nilai, [{ v: nilai === x ? 180 - x : x, why: nilai === x ? 'Sudut yang bertolak belakang besarnya sama, bukan berpelurus.' : 'Sudut yang bersebelahan pada garis lurus jumlahnya 180 derajat, jadi tidak sama besar.' }, { v: 360 - x, why: 'Satu putaran penuh 360 derajat, tetapi kita hanya melihat sudut di sebelahnya.' }, { v: 90, why: 'Garisnya tidak tegak lurus, jadi sudutnya bukan siku-siku.' }, { v: nilai + 10, why: 'Hampir! Hitung lagi.' }], 4, { max: 360 }),
    hints: ['Sudut-sudut di sepanjang garis lurus jumlahnya 180 derajat.', 'Apakah sudut bertanda tanya bersebelahan dengan sudut ' + x + ' derajat, atau berhadapan (bertolak belakang)?', 'Lihat sudut lurus 180 derajat yang ditandai.', 'Sudut bersebelahan: 180 dikurangi ' + x + '. Sudut bertolak belakang: besarnya sama.', contohLain('Contoh: kalau satu sudut 70 derajat, sudut sebelahnya 110 derajat dan sudut di seberangnya 70 derajat.')],
    hintVisual: { type: 'sudutPotong', arah, tahu: 0, tanya, nilai: x, bantu: true },
  };
}
// Tambahan: sudut dalam segitiga
/** Segitiga dari dua sudut alas (derajat), alas panjang 10. */
export function segitigaSudut(A: number, B: number): Titik[] {
  const a = (A * Math.PI) / 180, b = (B * Math.PI) / 180, x = (10 * Math.tan(b)) / (Math.tan(a) + Math.tan(b));
  const y = Number.isFinite(x * Math.tan(a)) ? x * Math.tan(a) : 0;
  return A === 90 ? [[0, 0], [10, 0], [0, 10 * Math.tan(b)]] : B === 90 ? [[0, 0], [10, 0], [10, 10 * Math.tan(a)]] : [[0, 0], [10, 0], [x, y]];
}
function genU3T(): Soal {
  const r = Math.random();
  let A = 0, B = 0, C = 0;
  if (r < 0.6) { do { A = ri(5, 16) * 5; B = ri(5, 16) * 5; C = 180 - A - B; } while (C < 25 || A === 90 || B === 90); }
  else if (r < 0.8) { A = 90; B = ri(5, 13) * 5; C = 90 - B; }
  else { C = ri(4, 28) * 5; if ((180 - C) % 2) return genU3T(); A = B = (180 - C) / 2; }
  const titik = segitigaSudut(A, B), sama = A === B && r >= 0.8;
  const label = sama ? [null, null, C + '°'] : [A + '°', B + '°', '?'];
  const ans = sama ? A : C;
  return {
    node: 'u3t', kind: sama ? 'sudutSamaKaki' : 'sudutKetiga', prompt: sama ? 'Segitiga ini sama kaki. Sudut puncaknya ' + C + ' derajat. Berapa besar setiap sudut alasnya?' : 'Berapa besar sudut yang ditandai tanda tanya?', visual: { type: 'segitigaSudut', titik, label: sama ? [null, null, C + '°'] : label }, answer: ans,
    choices: susun(ans, sama ? [{ v: 180 - C, why: 'Itu jumlah kedua sudut alas. Bagi 2.' }, { v: C, why: 'Sudut alas tidak sama dengan sudut puncak.' }, { v: (360 - C) / 2 === Math.floor((360 - C) / 2) ? (360 - C) / 2 : null, why: 'Jumlah sudut segitiga 180 derajat, bukan 360.' }, { v: ans + 5, why: 'Hampir! Hitung lagi.' }]
      : [{ v: 360 - A - B, why: 'Jumlah sudut segitiga 180 derajat, bukan 360.' }, { v: A + B, why: 'Itu jumlah dua sudut yang diketahui. Kurangkan dari 180.' }, { v: 90, why: 'Belum tentu siku-siku. Hitung dari jumlah sudut 180 derajat.' }, { v: ans + 10, why: 'Hampir! Hitung lagi.' }], 4, { max: 360 }),
    hints: ['Jumlah ketiga sudut segitiga selalu 180 derajat.', sama ? 'Pada segitiga sama kaki, kedua sudut alasnya sama besar.' : 'Jumlahkan dua sudut yang diketahui.', 'Lihat ketiga sudut yang disusun menjadi garis lurus.', sama ? 'Kurangkan ' + C + ' dari 180, lalu bagi 2.' : 'Kurangkan ' + (A + B) + ' dari 180.', contohLain('Contoh: sudut 50 dan 60 derajat. Sudut ketiganya 180 − 110 = 70 derajat.')],
    hintVisual: { type: 'segitigaSudut', titik, label: sama ? ['?', '?', C + '°'] : label },
  };
}

// =====================================================================
// Zona Geometri
// =====================================================================
/** Peta tinggi kubus: baris 0 paling depan. Tinggi tidak berkurang ke belakang, supaya tidak ada tumpukan yang tersembunyi. */
export function petaKubus(p: number, l: number, maks = 3, bolehKosong = true): number[][] {
  for (;;) {
    const peta: number[][] = [];
    for (let z = 0; z < l; z++) peta.push(Array.from({ length: p }, (_, x) => { const bawah = z ? peta[z - 1][x] : bolehKosong ? 0 : 1; return Math.min(maks, bawah + ri(0, z ? 1 : maks)); }));
    const sum = peta.flat().reduce((s, x) => s + x, 0);
    if (sum >= 3 && peta[l - 1].every((h) => h > 0) && peta.flat().some((h) => h > 1)) return peta;
  }
}
const jumlahPeta = (peta: number[][]) => peta.flat().reduce((s, x) => s + x, 0);
function genG31(): Soal {
  const p = ri(2, 3), l = ri(2, 3), peta = petaKubus(p, l, 3), ans = jumlahPeta(peta);
  const r = Math.random();
  const terlihat = peta.reduce((s, row, z) => s + row.reduce((t, h, x) => t + (z === 0 || x === p - 1 ? h : h ? 1 : 0), 0), 0);
  if (r < 0.6) {
    return {
      node: 'g31', kind: 'hitungKubus', prompt: 'Berapa kubus kecil yang menyusun bangun ini? Tidak ada kubus yang melayang.', visual: { type: 'iso3', peta }, answer: ans,
      choices: susun(ans, [{ v: terlihat !== ans ? terlihat : null, why: 'Ada kubus di bawah atau di belakang yang tidak terlihat. Setiap tumpukan berdiri dari lantai.' }, { v: p * l * 3 !== ans ? p * l * 3 : null, why: 'Tidak semua tumpukan setinggi 3.' }, { v: ans + 1, why: 'Hampir! Hitung tumpukan demi tumpukan.' }, { v: ans - 1, why: 'Ada kubus yang terlewat.' }], 4),
      hints: ['Hitung per tumpukan: berapa kubus di setiap tumpukan dari lantai sampai atas.', 'Mulai dari baris paling depan, lalu baris di belakangnya.', 'Lihat denah dari atas: angka di setiap petak adalah tinggi tumpukannya.', 'Jumlahkan semua angka di denah.', contohLain('Contoh: denah 3, 2, 1 di depan dan 3, 3, 2 di belakang. Jumlahnya 14 kubus.')],
      hintVisual: { type: 'denah', peta },
    };
  }
  const maks = Math.max(...peta.flat()), penuh = p * l * maks, kurang = penuh - ans;
  if (!kurang) return genG31();
  return {
    node: 'g31', kind: 'lengkapiBalok', prompt: 'Berapa kubus kecil lagi yang diperlukan supaya bangun ini menjadi balok ' + p + ' × ' + l + ' × ' + maks + '?', visual: { type: 'iso3', peta }, answer: kurang,
    choices: susun(kurang, [{ v: penuh, why: 'Itu banyak kubus balok penuh. Kurangkan kubus yang sudah ada.' }, { v: ans, why: 'Itu banyak kubus yang sudah ada.' }, { v: kurang + 1, why: 'Hampir! Hitung lagi.' }, { v: kurang > 1 ? kurang - 1 : null, why: 'Hampir! Hitung lagi.' }], 4),
    hints: ['Hitung kubus balok penuh, lalu kurangkan kubus yang sudah ada.', 'Balok penuh ' + p + ' × ' + l + ' × ' + maks + ' berisi berapa kubus?', 'Lihat denah dari atas: angka di setiap petak adalah tinggi tumpukannya.', 'Setiap petak harus setinggi ' + maks + '. Hitung kekurangan setiap petak, lalu jumlahkan.', contohLain('Contoh: balok 2 × 2 × 3 berisi 12 kubus. Kalau sudah ada 9, perlu 3 lagi.')],
    hintVisual: { type: 'denah', peta },
  };
}
/** Tampak depan: kolom x, tinggi = tumpukan tertinggi pada kolom itu. Sel [x, y] dengan y dari bawah. */
export const tampakDepan = (peta: number[][]): Sel[] => { const p = peta[0].length, out: Sel[] = []; for (let x = 0; x < p; x++) { const h = Math.max(...peta.map((row) => row[x])); for (let y = 0; y < h; y++) out.push([x, y]); } return out; };
/** Tampak samping kanan: dilihat dari kanan, baris paling depan tampak di sebelah kanan. */
export const tampakKanan = (peta: number[][]): Sel[] => { const l = peta.length, out: Sel[] = []; for (let z = 0; z < l; z++) { const h = Math.max(...peta[z]); for (let y = 0; y < h; y++) out.push([l - 1 - z, y]); } return out; };
/** Tampak atas: petak yang berisi kubus; baris paling depan di bawah. */
export const tampakAtas = (peta: number[][]): Sel[] => { const out: Sel[] = []; peta.forEach((row, z) => row.forEach((h, x) => { if (h) out.push([x, z]); })); return out; };
const kunciSel = (s: Sel[]) => s.map((c) => c.join(',')).sort().join(';');
const ukuranSel = (s: Sel[]) => ({ w: Math.max(...s.map((c) => c[0])) + 1, h: Math.max(...s.map((c) => c[1])) + 1 });
function genG32(): Soal {
  const p = ri(2, 4), l = ri(2, 3);
  const peta = petaKubus(p, l, 3);
  const arah = pick(['depan', 'atas', 'kanan']);
  const cermin = (s: Sel[]) => { const w = ukuranSel(s).w; return s.map(([x, y]) => [w - 1 - x, y]); };
  const opsi: { v: string; sel: Sel[]; why: string }[] = [
    { v: 'depan', sel: tampakDepan(peta), why: 'Itu tampak depan: dilihat dari depan, setiap kolom setinggi tumpukan tertingginya.' },
    { v: 'atas', sel: tampakAtas(peta), why: 'Itu tampak atas: hanya menunjukkan petak lantai yang berisi kubus.' },
    { v: 'kanan', sel: tampakKanan(peta), why: 'Itu tampak samping kanan.' },
    { v: 'cermin', sel: cermin(arah === 'kanan' ? tampakKanan(peta) : arah === 'depan' ? tampakDepan(peta) : tampakAtas(peta)), why: 'Gambarnya tercermin. Perhatikan sisi kiri dan kanan bangun.' },
    { v: 'kurang', sel: (arah === 'atas' ? tampakAtas(peta) : arah === 'depan' ? tampakDepan(peta) : tampakKanan(peta)).filter((c, i, a) => !(c[1] === Math.max(...a.map((q) => q[1])) && i === a.findIndex((q) => q[1] === c[1]))), why: 'Ada bagian yang hilang. Bandingkan lagi tinggi setiap kolom.' },
  ];
  const benar = opsi.find((o) => o.v === arah)!;
  const dipakai: typeof opsi = [benar];
  for (const o of shuffle(opsi.filter((o) => o.v !== arah))) if (dipakai.length < 4 && o.sel.length && !dipakai.some((d) => kunciSel(d.sel) === kunciSel(o.sel))) dipakai.push(o);
  if (dipakai.length < 3) return genG32();
  const nama: Record<string, string> = { depan: 'tampak depan', atas: 'tampak atas', kanan: 'tampak samping kanan' };
  const W = Math.max(p, l), H = Math.max(3, l);
  const choices: Pilihan[] = shuffle(dipakai).map((o, i) => ({ v: o.v, label: 'Gambar ' + 'ABCD'[i], why: o.v === arah ? null : o.why, gambar: { type: 'tampak', sel: o.sel, w: W, h: H } }));
  return {
    node: 'g32', kind: arah === 'depan' ? 'tampakDepan' : arah === 'atas' ? 'tampakAtas' : 'tampakKanan', prompt: 'Mana gambar ' + nama[arah] + ' bangun ini?', visual: { type: 'iso3', peta }, answer: arah, choices,
    hints: ['Bayangkan kamu melihat bangun itu lurus dari ' + (arah === 'kanan' ? 'samping kanan' : arah) + '.', arah === 'atas' ? 'Dari atas, tinggi tidak terlihat. Yang terlihat hanya petak-petak lantai yang berisi kubus.' : 'Dari ' + (arah === 'kanan' ? 'kanan' : 'depan') + ', tumpukan yang berbaris lurus terlihat sebagai satu kolom setinggi tumpukan tertingginya.',
      'Lihat denah dari atas dengan angka tinggi setiap tumpukan.', arah === 'atas' ? 'Petak dengan angka lebih dari 0 diwarnai. Baris depan ada di bawah.' : arah === 'depan' ? 'Untuk setiap kolom dari kiri ke kanan, cari angka terbesar di denah. Itu tinggi kolom pada tampak depan.' : 'Untuk setiap baris denah, cari angka terbesar. Baris paling depan tampak paling kanan.',
      contohLain('Contoh: kalau kolom paling kiri punya tumpukan 1 di depan dan 3 di belakang, tampak depannya kolom setinggi 3.')],
    hintVisual: { type: 'denah', peta },
  };
}
// G33: lokasi pada peta berpetak
export const KOLOM = 'ABCDEF';
export const TEMPAT3 = ['Sekolah', 'Masjid', 'Pasar', 'Taman', 'Perpustakaan', 'Puskesmas', 'Rumah Dina', 'Lapangan'];
export const namaPetak = (x: number, y: number) => KOLOM[x] + (y + 1);
function genG33(): Soal {
  const tempat: { n: string; x: number; y: number }[] = [];
  const pakai = new Set<string>();
  for (const n of shuffle(TEMPAT3).slice(0, 6)) {
    let x = 0, y = 0;
    do { x = ri(0, 5); y = ri(0, 5); } while (pakai.has(x + ',' + y));
    pakai.add(x + ',' + y); tempat.push({ n, x, y });
  }
  const r = Math.random();
  if (r < 0.35) {
    const t = pick(tempat), ans = namaPetak(t.x, t.y);
    return {
      node: 'g33', kind: 'petakTempat', prompt: 'Di petak mana letak ' + t.n + '?', visual: { type: 'petaPetak', tempat }, answer: ans,
      choices: susunP({ v: ans, why: null }, shuffle([
        { v: KOLOM[t.y] && t.x < 6 && t.y !== t.x ? KOLOM[t.y] + (t.x + 1) : null, why: 'Huruf dan angkanya tertukar. Huruf untuk kolom, angka untuk baris.' },
        { v: namaPetak(t.x, (t.y + 1) % 6), why: 'Barisnya meleset satu. Telusuri baris dari angka di kiri.' },
        { v: namaPetak((t.x + 1) % 6, t.y), why: 'Kolomnya meleset satu. Telusuri kolom dari huruf di atas.' },
        ...tempat.filter((u) => u !== t).map((u) => ({ v: namaPetak(u.x, u.y), why: 'Itu letak ' + u.n + '.' })),
      ])),
      hints: ['Letak petak ditulis dengan huruf kolom lalu angka baris.', 'Cari ' + t.n + ' di peta.', 'Lihat peta dengan kolom dan baris yang ditebalkan.', 'Telusuri ke atas sampai huruf kolom, lalu ke kiri sampai angka baris.', contohLain('Contoh: tempat di kolom C dan baris 4 ditulis C4.')],
      hintVisual: { type: 'petaPetak', tempat, jejak: [[t.x, t.y]] },
    };
  }
  if (r < 0.6) {
    const t = pick(tempat), ans = t.n;
    return {
      node: 'g33', kind: 'tempatDiPetak', prompt: 'Tempat apa yang ada di petak ' + namaPetak(t.x, t.y) + '?', visual: { type: 'petaPetak', tempat }, answer: ans,
      choices: susunP({ v: ans, why: null }, shuffle(tempat.filter((u) => u !== t)).slice(0, 3).map((u) => ({ v: u.n, why: u.n + ' ada di petak ' + namaPetak(u.x, u.y) + '. Huruf untuk kolom, angka untuk baris.' }))),
      hints: ['Huruf menunjukkan kolom, angka menunjukkan baris.', 'Cari kolom ' + KOLOM[t.x] + ' di atas peta.', 'Lihat peta dengan kolom dan baris yang ditebalkan.', 'Telusuri kolom ' + KOLOM[t.x] + ' ke bawah sampai baris ' + (t.y + 1) + '.', contohLain('Contoh: petak B5 ada di kolom B, baris 5.')],
      hintVisual: { type: 'petaPetak', tempat, jejak: [[t.x, t.y]] },
    };
  }
  // berjalan dengan arah mata angin: utara ke atas (nomor baris berkurang), timur ke kanan
  for (let coba = 0; coba < 50; coba++) {
    const a = pick(tempat), b = pick(tempat.filter((u) => u !== a));
    const dx = b.x - a.x, dy = b.y - a.y;
    if (!dx || !dy || Math.abs(dx) > 4 || Math.abs(dy) > 4) continue;
    const ke1 = (dx > 0 ? Math.abs(dx) + ' petak ke timur' : Math.abs(dx) + ' petak ke barat'), ke2 = (dy < 0 ? Math.abs(dy) + ' petak ke utara' : Math.abs(dy) + ' petak ke selatan');
    const salahArah = tempat.find((u) => u.x === a.x - dx && u.y === b.y) || tempat.find((u) => u.x === b.x && u.y === a.y - dy);
    const jejak: Sel[] = [];
    for (let i = 0; i <= Math.abs(dx); i++) jejak.push([a.x + Math.sign(dx) * i, a.y]);
    for (let j = 1; j <= Math.abs(dy); j++) jejak.push([b.x, a.y + Math.sign(dy) * j]);
    return {
      node: 'g33', kind: 'jalanArah', prompt: 'Dari ' + a.n + ', Dina berjalan ' + ke1 + ', lalu ' + ke2 + '. Dina sampai di mana? (Utara ke atas peta.)', visual: { type: 'petaPetak', tempat }, answer: b.n,
      choices: susunP({ v: b.n, why: null }, [salahArah ? { v: salahArah.n, why: 'Arahnya terbalik. Timur ke kanan, barat ke kiri, utara ke atas, selatan ke bawah.' } : null, ...shuffle(tempat.filter((u) => u !== a && u !== b)).map((u) => ({ v: u.n, why: 'Hitung lagi petaknya satu per satu dari ' + a.n + '.' })), { v: a.n, why: 'Dina sudah berpindah dari tempat awal.' }]),
      hints: ['Utara ke atas, selatan ke bawah, timur ke kanan, barat ke kiri.', 'Mulai dari petak ' + a.n + ' di ' + namaPetak(a.x, a.y) + '. Jalan ke samping dulu, lalu ke atas atau ke bawah.', 'Lihat jejak langkah Dina di peta.', 'Setelah langkah pertama, Dina ada di petak ' + namaPetak(b.x, a.y) + '. Lanjutkan langkah kedua.', contohLain('Contoh: dari B2, 3 petak ke timur sampai di E2, lalu 2 petak ke selatan sampai di E4.')],
      hintVisual: { type: 'petaPetak', tempat, jejak },
    };
  }
  return genG33();
}
// G34: membandingkan bangun ruang
export const RUANG3: Record<string, { nama: string; sisi: number; rusuk: number; titik: number; alas: string }> = {
  kubus: { nama: 'Kubus', sisi: 6, rusuk: 12, titik: 8, alas: 'persegi' },
  balok: { nama: 'Balok', sisi: 6, rusuk: 12, titik: 8, alas: 'persegi panjang' },
  prisma: { nama: 'Prisma segitiga', sisi: 5, rusuk: 9, titik: 6, alas: 'segitiga' },
  limas4: { nama: 'Limas segiempat', sisi: 5, rusuk: 8, titik: 5, alas: 'persegi' },
  limas3: { nama: 'Limas segitiga', sisi: 4, rusuk: 6, titik: 4, alas: 'segitiga' },
};
function genG34(): Soal {
  const r = Math.random(), id = pick(Object.keys(RUANG3)), b = RUANG3[id];
  if (r < 0.7) {
    const unsur = pick(['sisi', 'rusuk', 'titik']) as 'sisi' | 'rusuk' | 'titik', ans = b[unsur];
    const kata: Record<string, string> = { sisi: 'sisi (bidang datar)', rusuk: 'rusuk (garis pertemuan dua sisi)', titik: 'titik sudut' };
    const lain = (['sisi', 'rusuk', 'titik'] as const).filter((u) => u !== unsur).map((u) => ({ v: b[u], why: 'Itu banyak ' + kata[u] + '.' }));
    return {
      node: 'g34', kind: 'unsurRuang', prompt: 'Berapa banyak ' + kata[unsur] + ' pada ' + b.nama.toLowerCase() + ' ini?', visual: { type: 'ruang3', b: id }, answer: ans,
      choices: susun(ans, [...lain, { v: ans + 1, why: 'Hampir! Ada yang terhitung dua kali, termasuk yang di belakang.' }, { v: ans - 1, why: 'Ada yang di belakang belum terhitung. Garis putus-putus juga dihitung.' }], 4),
      hints: ['Sisi adalah bidang datar, rusuk adalah garis tempat dua sisi bertemu, titik sudut adalah pojok tempat rusuk bertemu.', 'Garis putus-putus menunjukkan bagian belakang yang tidak terlihat. Itu juga dihitung.', 'Lihat bangun dengan bagian-bagiannya diberi tanda.', unsur === 'sisi' ? 'Hitung alas, tutup (kalau ada), lalu sisi-sisi tegaknya.' : unsur === 'rusuk' ? 'Hitung rusuk di alas, rusuk di atas (kalau ada), lalu rusuk tegaknya.' : 'Hitung pojok di alas, lalu pojok di atas atau puncaknya.', contohLain('Contoh: limas segiempat punya 5 sisi: 1 alas persegi dan 4 sisi segitiga.')],
      hintVisual: { type: 'ruang3', b: id },
    };
  }
  const [unsur, n] = pick([['sisi', 4], ['titik', 4], ['titik', 5], ['titik', 6], ['rusuk', 6], ['rusuk', 8], ['rusuk', 9]] as ['sisi' | 'titik' | 'rusuk', number][]);
  const cocok = Object.keys(RUANG3).filter((k) => RUANG3[k][unsur] === n);
  if (cocok.length !== 1) return genG34();
  const ans = cocok[0], kataU = unsur === 'sisi' ? 'sisi' : unsur === 'rusuk' ? 'rusuk' : 'titik sudut';
  return {
    node: 'g34', kind: 'cariRuang', prompt: 'Bangun ruang mana yang punya tepat ' + n + ' ' + kataU + '?', visual: null, answer: ans,
    choices: susunP({ v: ans, label: RUANG3[ans].nama, why: null, gambar: { type: 'ruang3', b: ans } }, shuffle(Object.keys(RUANG3).filter((k) => k !== ans && RUANG3[k][unsur] !== n && !(k === 'kubus' && ans === 'balok') && !(k === 'balok' && ans === 'kubus'))).map((k) => ({ v: k, label: RUANG3[k].nama, why: RUANG3[k].nama + ' punya ' + RUANG3[k][unsur] + ' ' + kataU + '.', gambar: { type: 'ruang3', b: k } }))),
    hints: [unsur === 'sisi' ? 'Sisi adalah bidang datar yang membatasi bangun ruang.' : unsur === 'rusuk' ? 'Rusuk adalah garis tempat dua sisi bertemu.' : 'Titik sudut adalah pojok tempat rusuk-rusuk bertemu.', 'Hitung ' + kataU + ' setiap bangun, termasuk yang di belakang.', 'Lihat gambar setiap bangun dengan garis putus-putusnya.', 'Bangun beralas segitiga punya lebih sedikit ' + kataU + ' daripada bangun beralas segiempat.', contohLain('Contoh: kubus punya 8 titik sudut: 4 di bawah dan 4 di atas.')],
    hintVisual: { type: 'ruang3', b: ans === 'limas3' ? 'prisma' : 'limas3' },
  };
}
// Tambahan: koordinat empat kuadran
const HURUF4 = ['A', 'B', 'C', 'D', 'P', 'Q', 'R', 'S'];
export const kuadran = (x: number, y: number) => (x > 0 && y > 0 ? 'I' : x < 0 && y > 0 ? 'II' : x < 0 && y < 0 ? 'III' : x > 0 && y < 0 ? 'IV' : 'sumbu');
const fmtK = (x: number, y: number) => '(' + fmtN(x) + ', ' + fmtN(y) + ')';
function genG3K(): Soal {
  const titik: { n: string; x: number; y: number }[] = [];
  const pakai = new Set<string>();
  for (const n of shuffle(HURUF4).slice(0, 4)) {
    let x = 0, y = 0;
    do { x = ri(-5, 5); y = ri(-5, 5); } while (!x || !y || pakai.has(x + ',' + y) || pakai.has(y + ',' + x) || pakai.has(-x + ',' + y));
    pakai.add(x + ',' + y); titik.push({ n, x, y });
  }
  if (new Set(titik.map((t) => kuadran(t.x, t.y))).size < 2) return genG3K();
  const r = Math.random(), t = pick(titik);
  if (r < 0.4) {
    const ans = fmtK(t.x, t.y);
    return {
      node: 'g3k', kind: 'tulisKoord4', prompt: 'Berapa koordinat titik ' + t.n + '?', visual: { type: 'koord4', titik, maks: 5 }, answer: ans,
      choices: susunP({ v: ans, why: null }, [{ v: fmtK(t.y, t.x), why: 'Urutannya tertukar. Tulis x (mendatar) dulu, baru y (tegak).' }, { v: fmtK(-t.x, t.y), why: 'Tanda x-nya salah. Di kiri titik nol, x negatif.' }, { v: fmtK(t.x, -t.y), why: 'Tanda y-nya salah. Di bawah titik nol, y negatif.' }, { v: fmtK(-t.x, -t.y), why: 'Kedua tandanya salah.' }]),
      hints: ['Koordinat ditulis (x, y): langkah mendatar dulu, lalu langkah tegak.', 'Ke kanan dari titik nol, x positif. Ke kiri, x negatif. Ke atas, y positif. Ke bawah, y negatif.', 'Lihat sumbu x dan y beserta angkanya.', 'Dari titik ' + t.n + ', tarik garis lurus ke sumbu x lalu ke sumbu y. Baca kedua angkanya.', contohLain('Contoh: titik 3 langkah ke kiri dan 2 langkah ke atas dari nol ditulis (−3, 2).')],
      hintVisual: { type: 'koord4', titik: [t], maks: 5 },
    };
  }
  if (r < 0.7) {
    return {
      node: 'g3k', kind: 'bacaKoord4', prompt: 'Titik mana yang berada di ' + fmtK(t.x, t.y) + '?', visual: { type: 'koord4', titik, maks: 5 }, answer: t.n,
      choices: susunP({ v: t.n, why: null }, titik.filter((u) => u !== t).map((u) => ({ v: u.n, why: 'Titik ' + u.n + ' ada di ' + fmtK(u.x, u.y) + '. Mulai dari nol: x mendatar dulu, lalu y tegak.' }))),
      hints: ['Mulai dari titik nol (0, 0).', 'Bilangan pertama: langkah ke kanan (positif) atau ke kiri (negatif). Bilangan kedua: ke atas atau ke bawah.', 'Lihat sumbu x dan y beserta angkanya.', 'Melangkah ' + Math.abs(t.x) + ' ke ' + (t.x > 0 ? 'kanan' : 'kiri') + ', lalu ' + Math.abs(t.y) + ' ke ' + (t.y > 0 ? 'atas' : 'bawah') + '.', contohLain('Contoh: (2, −4) berarti 2 langkah ke kanan lalu 4 langkah ke bawah.')],
      hintVisual: { type: 'koord4', titik: [{ n: '?', x: t.x, y: t.y }], maks: 5 },
    };
  }
  const ans = kuadran(t.x, t.y);
  return {
    node: 'g3k', kind: 'kuadran', prompt: 'Titik ' + fmtK(t.x, t.y) + ' berada di kuadran berapa?', visual: { type: 'koord4', titik: [], maks: 5 }, answer: ans,
    choices: ['I', 'II', 'III', 'IV'].map((k) => ({ v: k, label: 'Kuadran ' + k, why: k === ans ? null : 'Kuadran I kanan atas, II kiri atas, III kiri bawah, IV kanan bawah. Lihat tanda x dan y.' })),
    hints: ['Kuadran dinomori berlawanan arah jarum jam, mulai dari kanan atas.', 'Lihat tanda x: positif berarti kanan, negatif berarti kiri. Lihat tanda y: positif berarti atas, negatif berarti bawah.', 'Lihat bidang koordinat dengan keempat kuadrannya.', 'Titik ini ada di ' + (t.x > 0 ? 'kanan' : 'kiri') + ' dan ' + (t.y > 0 ? 'atas' : 'bawah') + ' titik nol.', contohLain('Contoh: (−3, −2) ada di kiri bawah, yaitu kuadran III.')],
    hintVisual: { type: 'koord4', titik: [{ n: '?', x: t.x, y: t.y }], maks: 5 },
  };
}
// Tambahan: transformasi
const BENTUK_SEL: Sel[][] = [[[0, 0], [1, 0], [0, 1]], [[0, 0], [1, 0], [2, 0], [0, 1]], [[0, 0], [1, 0], [1, 1], [1, 2]], [[0, 0], [0, 1], [1, 1], [2, 1]], [[0, 0], [1, 0], [2, 0], [1, 1]], [[0, 0], [1, 0], [1, 1], [2, 1]]];
export const geserSel = (s: Sel[], dx: number, dy: number): Sel[] => s.map(([x, y]) => [x + dx, y + dy]);
export const cerminX = (s: Sel[], gx: number): Sel[] => s.map(([x, y]) => [2 * gx - x - 1, y]);
export const cerminY = (s: Sel[], gy: number): Sel[] => s.map(([x, y]) => [x, 2 * gy - y - 1]);
/** Putar 90° searah jarum jam terhadap titik pojok (px, py); y ke atas. Sel [x, y] menempati kotak [x, x+1] × [y, y+1]. */
export const putarSJ = (s: Sel[], px: number, py: number): Sel[] => s.map(([x, y]) => { const nx = px + (y - py), ny = py - (x - px); return [nx, ny - 1]; });
const dalam = (s: Sel[], w: number, h: number) => s.every(([x, y]) => x >= 0 && y >= 0 && x < w && y < h);
function genG3T(): Soal {
  const w = 10, h = 8, bentuk = pick(BENTUK_SEL), r = Math.random();
  for (let coba = 0; coba < 80; coba++) {
    const ox = ri(1, 4), oy = ri(1, 4), asal = geserSel(bentuk, ox, oy);
    let hasil: Sel[] = [], prompt = '', salah: { sel: Sel[]; why: string }[] = [], kind = '', cermin: { x?: number; y?: number } | undefined, pusat: Sel | undefined;
    if (r < 0.35) {
      const dx = pick([-3, -2, 2, 3, 4]), dy = pick([-2, -1, 1, 2, 3]);
      hasil = geserSel(asal, dx, dy); kind = 'translasi';
      prompt = 'Bangun digeser ' + Math.abs(dx) + ' petak ke ' + (dx > 0 ? 'kanan' : 'kiri') + ' dan ' + Math.abs(dy) + ' petak ke ' + (dy > 0 ? 'atas' : 'bawah') + '. Mana hasilnya?';
      salah = [{ sel: geserSel(asal, dy, dx), why: 'Langkah mendatar dan tegaknya tertukar.' }, { sel: geserSel(asal, -dx, dy), why: 'Arah mendatarnya terbalik.' }, { sel: geserSel(asal, dx, -dy), why: 'Arah tegaknya terbalik.' }, { sel: cerminX(geserSel(asal, dx, dy), ox + dx + 1), why: 'Bangun yang digeser tidak berubah arah hadapnya.' }];
    } else if (r < 0.7) {
      const vertikal = Math.random() < 0.6, g = vertikal ? Math.max(...asal.map((c) => c[0])) + 1 + ri(0, 1) : Math.max(...asal.map((c) => c[1])) + 1 + ri(0, 1);
      hasil = vertikal ? cerminX(asal, g) : cerminY(asal, g); kind = 'refleksi'; cermin = vertikal ? { x: g } : { y: g };
      prompt = 'Bangun dicerminkan terhadap garis merah. Mana hasilnya?';
      const bayang = vertikal ? cerminX(asal, g) : cerminY(asal, g);
      salah = [{ sel: vertikal ? geserSel(asal, 2 * g - 2 * Math.min(...asal.map((c) => c[0])) - (Math.max(...asal.map((c) => c[0])) - Math.min(...asal.map((c) => c[0])) + 1), 0) : geserSel(asal, 0, 2 * g - 2 * Math.min(...asal.map((c) => c[1])) - (Math.max(...asal.map((c) => c[1])) - Math.min(...asal.map((c) => c[1])) + 1)), why: 'Bangunnya hanya digeser. Bayangan cermin harus terbalik arahnya.' },
        { sel: vertikal ? cerminY(bayang, Math.min(...bayang.map((c) => c[1])) + (Math.max(...bayang.map((c) => c[1])) - Math.min(...bayang.map((c) => c[1])) + 1) / 2) : cerminX(bayang, Math.min(...bayang.map((c) => c[0])) + (Math.max(...bayang.map((c) => c[0])) - Math.min(...bayang.map((c) => c[0])) + 1) / 2), why: 'Bangunnya dibalik ke arah yang salah.' },
        { sel: vertikal ? cerminX(asal, g + 1) : cerminY(asal, g + 1), why: 'Jaraknya ke garis cermin harus sama dengan jarak bangun asal.' }];
    } else {
      const px = Math.max(...asal.map((c) => c[0])) + 1, py = Math.min(...asal.map((c) => c[1]));
      hasil = putarSJ(asal, px, py); kind = 'rotasi'; pusat = [px, py];
      prompt = 'Bangun diputar 90 derajat searah jarum jam pada titik merah. Mana hasilnya?';
      const berlawanan = putarSJ(putarSJ(hasil, px, py), px, py);
      salah = [{ sel: berlawanan, why: 'Itu diputar berlawanan arah jarum jam.' }, { sel: putarSJ(hasil, px, py), why: 'Itu diputar setengah putaran (180 derajat).' }, { sel: geserSel(asal, 1, -1), why: 'Bangunnya hanya digeser, belum diputar.' }];
    }
    if (!dalam(asal, w, h) || !dalam(hasil, w, h)) continue;
    const opsi = [{ v: 'benar', sel: hasil, why: '' }, ...salah.map((s, i) => ({ v: 'salah' + i, sel: s.sel.map((c) => c.map(Math.round)) as Sel[], why: s.why }))].filter((o) => dalam(o.sel, w, h));
    const unik: typeof opsi = [];
    for (const o of opsi) if (!unik.some((u) => kunciSel(u.sel) === kunciSel(o.sel)) && kunciSel(o.sel) !== kunciSel(asal)) unik.push(o);
    if (unik[0]?.v !== 'benar' || unik.length < 3) continue;
    const pakai = unik.slice(0, 4);
    const choices: Pilihan[] = shuffle(pakai).map((o, i) => ({ v: o.v, label: 'Gambar ' + 'ABCD'[i], why: o.v === 'benar' ? null : o.why, gambar: { type: 'transGrid', w, h, asal, hasil: o.sel, cermin, pusat } }));
    const hint4 = kind === 'translasi' ? 'Pilih satu pojok bangun. Geser pojok itu sesuai langkahnya, lalu gambar bangun yang sama persis di sana.' : kind === 'refleksi' ? 'Setiap petak pindah ke seberang garis cermin dengan jarak yang sama ke garis.' : 'Bayangkan bangun ditempel di jarum jam yang berputar seperempat putaran ke kanan pada titik merah.';
    return {
      node: 'g3t', kind, prompt, visual: { type: 'transGrid', w, h, asal, cermin, pusat }, answer: 'benar', choices,
      hints: [kind === 'translasi' ? 'Menggeser (translasi) tidak mengubah bentuk maupun arah hadap bangun.' : kind === 'refleksi' ? 'Bayangan cermin terbalik arahnya, tetapi ukurannya sama.' : 'Memutar 90 derajat berarti seperempat putaran.', kind === 'rotasi' ? 'Searah jarum jam berarti ke kanan, seperti jarum jam bergerak.' : 'Perhatikan jarak dan arahnya dengan menghitung petak.', 'Lihat bangun asal di kertas berpetak.', hint4, contohLain('Contoh: pojok yang tadinya di atas, setelah diputar 90 derajat searah jarum jam, pindah ke kanan.')],
      hintVisual: { type: 'transGrid', w, h, asal, cermin, pusat },
    };
  }
  return genG3T();
}

// =====================================================================
// Zona Analisis Data dan Peluang
// =====================================================================
const NAMA3 = ['Ani', 'Budi', 'Citra', 'Dodi', 'Eka', 'Fikri', 'Gita', 'Hana', 'Ilham', 'Joko'];
function genD31(): Soal {
  const r = Math.random();
  const nilai = [6, 7, 8, 9, 10];
  const data = Array.from({ length: ri(14, 20) }, () => pick(nilai));
  const frek = Object.fromEntries(nilai.map((n) => [n, data.filter((x) => x === n).length]));
  if (r < 0.4) {
    const x = pick(nilai.filter((n) => frek[n] > 0)), ans = frek[x];
    return {
      node: 'd31', kind: 'hitungFrek', prompt: 'Ini nilai ulangan matematika satu kelompok. Berapa anak yang mendapat nilai ' + x + '?', visual: { type: 'dataMentah', judul: 'Nilai ulangan', nilai: data }, answer: ans,
      choices: susun(ans, [{ v: x, why: 'Itu nilainya. Yang ditanya banyak anaknya.' }, { v: ans + 1, why: 'Ada yang terhitung dua kali. Coret setiap nilai yang sudah dihitung.' }, { v: ans > 1 ? ans - 1 : null, why: 'Ada yang terlewat. Periksa sekali lagi.' }, { v: data.length, why: 'Itu banyak semua anak.' }], 4),
      hints: ['Frekuensi adalah berapa kali sebuah nilai muncul.', 'Cari setiap angka ' + x + ' di data, lalu hitung.', 'Lihat data yang sudah diurutkan dari kecil ke besar.', 'Data yang diurutkan membuat angka yang sama berkumpul. Hitung kelompok angka ' + x + '.', contohLain('Contoh: di data 7, 8, 8, 9, 8, 10 nilai 8 muncul 3 kali.')],
      hintVisual: { type: 'dataMentah', judul: 'Nilai ulangan (urut)', nilai: data.slice().sort((a, b) => a - b), urut: true },
    };
  }
  const baris = nilai.map((n) => ({ label: String(n), n: frek[n] }));
  const batas = pick([7, 8]);
  if (r < 0.7) {
    const lebih = Math.random() < 0.5, ans = nilai.filter((n) => (lebih ? n > batas : n < batas)).reduce((s, n) => s + frek[n], 0);
    if (!ans) return genD31();
    return {
      node: 'd31', kind: lebih ? 'lebihDari' : 'kurangDari', prompt: 'Berapa anak yang nilainya ' + (lebih ? 'lebih dari ' : 'kurang dari ') + batas + '?', visual: { type: 'tabel', judul: 'Tabel frekuensi nilai', kolom: ['Nilai', 'Banyak anak'], baris }, answer: ans,
      choices: susun(ans, [{ v: nilai.filter((n) => (lebih ? n >= batas : n <= batas)).reduce((s, n) => s + frek[n], 0), why: 'Nilai ' + batas + ' tidak termasuk, karena tidak ' + (lebih ? 'lebih dari' : 'kurang dari') + ' ' + batas + '.' }, { v: nilai.filter((n) => (lebih ? n > batas : n < batas)).length, why: 'Itu banyak jenis nilainya. Jumlahkan banyak anaknya.' }, { v: data.length - ans, why: 'Itu anak yang lainnya.' }, { v: ans + 1, why: 'Hampir! Jumlahkan lagi.' }], 4),
      hints: ['Cari baris-baris nilai yang ' + (lebih ? 'lebih dari ' : 'kurang dari ') + batas + '.', 'Nilai ' + batas + ' sendiri tidak ikut.', 'Lihat tabel frekuensinya.', 'Jumlahkan banyak anak pada nilai ' + nilai.filter((n) => (lebih ? n > batas : n < batas)).join(', ') + '.', contohLain('Contoh: nilai lebih dari 8 adalah 9 dan 10. Kalau ada 4 dan 2 anak, jumlahnya 6.')],
      hintVisual: { type: 'tabel', judul: 'Tabel frekuensi nilai', kolom: ['Nilai', 'Banyak anak'], baris: baris.filter((b) => (lebih ? Number(b.label) > batas : Number(b.label) < batas)) },
    };
  }
  return {
    node: 'd31', kind: 'totalFrek', prompt: 'Berapa anak yang ikut ulangan?', visual: { type: 'tabel', judul: 'Tabel frekuensi nilai', kolom: ['Nilai', 'Banyak anak'], baris }, answer: data.length,
    choices: susun(data.length, [{ v: 5, why: 'Itu banyak jenis nilainya.' }, { v: nilai.reduce((s, n) => s + n * frek[n], 0) <= 1000 ? nilai.reduce((s, n) => s + n * frek[n], 0) : null, why: 'Itu jumlah semua nilai. Yang ditanya banyak anak.' }, { v: data.length + 1, why: 'Hampir! Jumlahkan lagi.' }, { v: data.length - frek[10], why: 'Ada baris yang terlewat.' }], 4),
    hints: ['Setiap anak tercatat di satu baris.', 'Jumlahkan kolom banyak anak.', 'Lihat tabel frekuensinya.', 'Jumlahkan ' + nilai.map((n) => frek[n]).join(' + ') + '.', contohLain('Contoh: 2 + 5 + 6 + 3 + 1 = 17 anak.')],
    hintVisual: { type: 'tabel', judul: 'Tabel frekuensi nilai', kolom: ['Nilai', 'Banyak anak'], baris },
  };
}
const KONTEKS_BATANG3 = [
  { judul: 'Buku dibaca dalam sebulan', sumbu: { x: 'Kelas', y: 'Banyak buku' }, label: ['Kelas 5A', 'Kelas 5B', 'Kelas 5C', 'Kelas 5D'], tanya: (l: string) => 'Berapa buku yang dibaca ' + l + ' dalam sebulan?', beda: (a: string, b: string) => 'Berapa lebih banyak buku yang dibaca ' + a + ' daripada ' + b + '?', total: 'Berapa buku yang dibaca keempat kelas itu seluruhnya?' },
  { judul: 'Botol plastik terkumpul', sumbu: { x: 'Hari', y: 'Banyak botol' }, label: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'], tanya: (l: string) => 'Berapa botol plastik yang terkumpul pada hari ' + l + '?', beda: (a: string, b: string) => 'Berapa lebih banyak botol yang terkumpul pada hari ' + a + ' daripada hari ' + b + '?', total: 'Berapa botol yang terkumpul selama lima hari itu?' },
  { judul: 'Pengunjung perpustakaan', sumbu: { x: 'Bulan', y: 'Banyak pengunjung' }, label: ['Januari', 'Februari', 'Maret', 'April'], tanya: (l: string) => 'Berapa pengunjung perpustakaan pada bulan ' + l + '?', beda: (a: string, b: string) => 'Berapa lebih banyak pengunjung pada bulan ' + a + ' daripada bulan ' + b + '?', total: 'Berapa pengunjung perpustakaan selama empat bulan itu?' },
];
function genD32(): Soal {
  const k = pick(KONTEKS_BATANG3), skala = pick([2, 5, 10]), maks = skala * 8;
  const step = skala === 5 ? 5 : skala / 2;
  let ns: number[];
  do { ns = k.label.map(() => ri(2, Math.floor(maks / step)) * step); } while (new Set(ns).size < ns.length);
  const baris = k.label.map((label, i) => ({ label, n: ns[i] }));
  const r = Math.random(), vis: Visual = { type: 'batang3', judul: k.judul, sumbu: k.sumbu, baris, skala, maks };
  if (r < 0.35) {
    const b = pick(baris), ans = b.n;
    return {
      node: 'd32', kind: 'bacaBatang3', prompt: k.tanya(b.label), visual: vis, answer: ans,
      choices: susun(ans, [{ v: ans / skala === Math.floor(ans / skala) ? ans / skala : null, why: 'Itu banyak kotaknya. Setiap garis bernilai ' + skala + '.' }, { v: ans + skala, why: 'Lewat satu garis. Baca garis tepat di puncak batang.' }, { v: ans - step > 0 ? ans - step : null, why: 'Puncak batangnya tepat di garis atau di tengah dua garis. Baca lagi skalanya.' }, { v: ans + 1, why: 'Hampir! Lihat skalanya.' }], 4),
      hints: ['Lihat dulu skala di sumbu tegak: setiap garis naik berapa?', 'Garis skala naik ' + skala + '. Puncak batang bisa tepat di garis atau di tengah dua garis.', 'Lihat garis bantu dari puncak batang ke sumbu.', 'Telusuri puncak batang ' + b.label + ' ke kiri sampai sumbu tegak.', contohLain('Contoh: skala 10 dan puncak batang di tengah 30 dan 40, nilainya 35.')],
      hintVisual: { ...vis, bantu: true } as Visual,
    };
  }
  if (r < 0.7) {
    const [a, b] = shuffle(baris).slice(0, 2), [x, y] = a.n > b.n ? [a, b] : [b, a], ans = x.n - y.n;
    return {
      node: 'd32', kind: 'bedaBatang3', prompt: k.beda(x.label, y.label), visual: vis, answer: ans,
      choices: susun(ans, [{ v: x.n + y.n, why: 'Itu jumlahnya. Selisih berarti dikurangkan.' }, { v: x.n, why: 'Itu nilai ' + x.label + '.' }, { v: ans / skala === Math.floor(ans / skala) && ans / skala !== ans ? ans / skala : null, why: 'Itu selisih banyak kotaknya. Kalikan dengan skala ' + skala + '.' }, { v: ans + skala, why: 'Hampir! Baca lagi kedua batang.' }], 4),
      hints: ['Baca nilai kedua batang dulu.', 'Selisih = nilai yang besar dikurangi nilai yang kecil.', 'Lihat garis bantu dari puncak batang.', 'Baca ' + x.label + ' dan ' + y.label + ' dengan skala ' + skala + ', lalu kurangkan.', contohLain('Contoh: 45 dan 30. Selisihnya 15.')],
      hintVisual: { ...vis, bantu: true } as Visual,
    };
  }
  const ans = ns.reduce((s, x) => s + x, 0);
  return {
    node: 'd32', kind: 'totalBatang3', prompt: k.total, visual: vis, answer: ans,
    choices: susun(ans, [{ v: ns.reduce((s, x) => s + x, 0) / skala === Math.floor(ans / skala) ? ans / skala : null, why: 'Itu jumlah kotaknya. Setiap garis bernilai ' + skala + '.' }, { v: ans - ns[0], why: 'Ada batang yang belum dijumlahkan.' }, { v: Math.max(...ns), why: 'Itu nilai terbesar saja.' }, { v: ans + skala, why: 'Hampir! Baca lagi setiap batang.' }], 4, { max: 1000 }),
    hints: ['Baca nilai setiap batang, lalu jumlahkan.', 'Perhatikan skalanya: setiap garis bernilai ' + skala + '.', 'Lihat garis bantu dari setiap puncak batang.', 'Tulis nilai setiap batang dari kiri ke kanan, lalu jumlahkan.', contohLain('Contoh: 20 + 35 + 15 + 40 = 110.')],
    hintVisual: { ...vis, bantu: true } as Visual,
  };
}
function genD33(): Soal {
  const nama = shuffle(NAMA3).slice(0, 6), r = Math.random();
  const konteks = pick([{ apa: 'Tinggi tanaman kacang hijau', sat: 'cm', lo: 8, hi: 30 }, { apa: 'Lompat jauh', sat: 'cm', lo: 150, hi: 260 }, { apa: 'Tinggi badan', sat: 'cm', lo: 125, hi: 150 }]);
  let ns: number[];
  do { ns = nama.map(() => ri(konteks.lo, konteks.hi)); } while (new Set(ns).size < 6);
  const baris = nama.map((label, i) => ({ label, n: ns[i] })), vis: Visual = { type: 'tabel', judul: konteks.apa + ' (' + konteks.sat + ')', kolom: ['Nama', konteks.sat], baris };
  if (r < 0.35) {
    const tinggi = Math.random() < 0.5, t = tinggi ? Math.max(...ns) : Math.min(...ns), ans = nama[ns.indexOf(t)];
    const urut = baris.slice().sort((a, b) => a.n - b.n);
    return {
      node: 'd33', kind: tinggi ? 'ukurTerbesar' : 'ukurTerkecil', prompt: 'Siapa yang hasilnya paling ' + (tinggi ? 'besar' : 'kecil') + '?', visual: vis, answer: ans,
      choices: susunP({ v: ans, why: null }, [{ v: tinggi ? urut[0].label : urut[5].label, why: 'Itu yang paling ' + (tinggi ? 'kecil' : 'besar') + '.' }, { v: tinggi ? urut[4].label : urut[1].label, why: 'Hampir! Ada yang lebih ' + (tinggi ? 'besar' : 'kecil') + '.' }, { v: nama[0] !== ans && nama[0] !== urut[0].label && nama[0] !== urut[5].label ? nama[0] : nama[1], why: 'Bandingkan lagi semua hasil.' }]),
      hints: ['Bandingkan semua hasil pengukuran.', 'Urutkan dari yang terkecil ke yang terbesar.', 'Lihat tabel yang sudah diurutkan.', 'Lihat ujung ' + (tinggi ? 'bawah' : 'atas') + ' daftar yang diurutkan dari kecil ke besar.', contohLain('Contoh: 18, 25, 21 cm. Yang terbesar 25 cm.')],
      hintVisual: { type: 'tabel', judul: konteks.apa + ' (urut)', kolom: ['Nama', konteks.sat], baris: urut },
    };
  }
  if (r < 0.7) {
    const ans = Math.max(...ns) - Math.min(...ns);
    return {
      node: 'd33', kind: 'selisihUkur', prompt: 'Berapa ' + konteks.sat + ' selisih hasil terbesar dan terkecil?', visual: vis, answer: ans,
      choices: susun(ans, [{ v: Math.max(...ns) + Math.min(...ns), why: 'Itu jumlahnya. Selisih berarti dikurangkan.' }, { v: Math.max(...ns), why: 'Itu hasil terbesar.' }, { v: Math.abs(ns[0] - ns[5]) !== ans ? Math.abs(ns[0] - ns[5]) : null, why: 'Itu selisih baris pertama dan terakhir. Cari dulu yang terbesar dan terkecil.' }, { v: ans + 1, why: 'Hampir! Hitung lagi.' }], 4),
      hints: ['Cari hasil terbesar dan hasil terkecil.', 'Selisih = terbesar dikurangi terkecil.', 'Lihat tabel yang sudah diurutkan.', 'Kurangkan bilangan di baris terakhir dengan bilangan di baris pertama tabel yang diurutkan.', contohLain('Contoh: terbesar 27 cm dan terkecil 12 cm. Selisihnya 15 cm.')],
      hintVisual: { type: 'tabel', judul: konteks.apa + ' (urut)', kolom: ['Nama', konteks.sat], baris: baris.slice().sort((a, b) => a.n - b.n) },
    };
  }
  const batas = ns.slice().sort((a, b) => a - b)[ri(1, 4)], ans = ns.filter((x) => x >= batas).length;
  return {
    node: 'd33', kind: 'palingSedikit', prompt: 'Berapa anak yang hasilnya ' + batas + ' ' + konteks.sat + ' atau lebih?', visual: vis, answer: ans,
    choices: susun(ans, [{ v: ans - 1 > 0 ? ans - 1 : null, why: 'Hasil yang tepat ' + batas + ' ' + konteks.sat + ' juga ikut dihitung.' }, { v: 6 - ans, why: 'Itu anak yang hasilnya kurang dari ' + batas + '.' }, { v: 6, why: 'Tidak semua anak hasilnya ' + batas + ' atau lebih.' }, { v: ans + 1, why: 'Hampir! Periksa lagi.' }], 4),
    hints: ['"Atau lebih" berarti ' + batas + ' juga ikut.', 'Periksa setiap anak: apakah hasilnya ' + batas + ' atau lebih?', 'Lihat tabel yang sudah diurutkan.', 'Pada tabel yang diurutkan, cari ' + batas + ', lalu hitung baris dari situ sampai bawah.', contohLain('Contoh: hasil 12, 15, 18, 20 dan batasnya 15. Yang 15 atau lebih ada 3 anak.')],
    hintVisual: { type: 'tabel', judul: konteks.apa + ' (urut)', kolom: ['Nama', konteks.sat], baris: baris.slice().sort((a, b) => a.n - b.n) },
  };
}
export const WARNA_PUTAR = ['merah', 'biru', 'kuning', 'hijau'];
function genD34(): Soal {
  const r = Math.random();
  if (r < 0.55) {
    const n = pick([6, 8, 10]), warna = shuffle(WARNA_PUTAR).slice(0, 3), ks = [0, 0, 0];
    for (let i = 0; i < n; i++) ks[ri(0, 2)]++;
    if (ks.some((x) => !x)) return genD34();
    const sektor = shuffle(warna.flatMap((w, i) => Array(ks[i]).fill(w)));
    const [a, b] = shuffle([0, 1, 2]).slice(0, 2), ans = ks[a] > ks[b] ? warna[a] : ks[a] < ks[b] ? warna[b] : 'sama';
    return {
      node: 'd34', kind: 'lebihMungkin3', prompt: 'Jarum diputar. Mana yang lebih mungkin: berhenti di ' + warna[a] + ' atau di ' + warna[b] + '?', visual: { type: 'putar3', sektor }, answer: ans,
      choices: [{ v: warna[a], label: besar1(warna[a]), why: ans === warna[a] ? null : 'Bagian ' + warna[a] + ' tidak lebih banyak dari bagian ' + warna[b] + '.' }, { v: warna[b], label: besar1(warna[b]), why: ans === warna[b] ? null : 'Bagian ' + warna[b] + ' tidak lebih banyak dari bagian ' + warna[a] + '.' }, { v: 'sama', label: 'Sama mungkin', why: ans === 'sama' ? null : 'Banyak bagiannya berbeda, jadi kemungkinannya berbeda.' }],
      hints: ['Semua bagian piringan sama besar.', 'Warna yang punya lebih banyak bagian lebih mungkin.', 'Lihat piringan dengan setiap bagian diberi nomor.', 'Hitung bagian ' + warna[a] + ' dan bagian ' + warna[b] + ', lalu bandingkan.', contohLain('Contoh: 4 bagian merah dan 2 bagian biru. Merah lebih mungkin.')],
      hintVisual: { type: 'putar3', sektor },
    };
  }
  if (r < 0.8) {
    const sisi = [1, 2, 3, 4, 5, 6];
    const KEJADIAN: [string, (x: number) => boolean][] = [['bilangan genap', (x) => x % 2 === 0], ['angka 6', (x) => x === 6], ['bilangan lebih dari 4', (x) => x > 4], ['bilangan kurang dari 3', (x) => x < 3], ['bilangan ganjil', (x) => x % 2 === 1], ['bilangan lebih dari 1', (x) => x > 1], ['angka 1 atau 2', (x) => x <= 2]];
    let a: [string, (x: number) => boolean], b: [string, (x: number) => boolean];
    do { [a, b] = shuffle(KEJADIAN).slice(0, 2); } while (sisi.filter(a[1]).length === sisi.filter(b[1]).length && Math.random() < 0.7);
    const na = sisi.filter(a[1]).length, nb = sisi.filter(b[1]).length, ans = na > nb ? 'a' : na < nb ? 'b' : 'sama';
    return {
      node: 'd34', kind: 'daduMungkin', prompt: 'Sebuah dadu dilempar. Mana yang lebih mungkin: mendapat ' + a[0] + ' atau mendapat ' + b[0] + '?', visual: { type: 'dadu', sisi }, answer: ans,
      choices: [{ v: 'a', label: besar1(a[0]), why: ans === 'a' ? null : 'Hitung mata dadu yang cocok untuk setiap kejadian.' }, { v: 'b', label: besar1(b[0]), why: ans === 'b' ? null : 'Hitung mata dadu yang cocok untuk setiap kejadian.' }, { v: 'sama', label: 'Sama mungkin', why: ans === 'sama' ? null : 'Banyak mata dadu yang cocok berbeda.' }],
      hints: ['Dadu punya 6 mata: 1 sampai 6, dan setiap mata punya kesempatan yang sama untuk muncul.', 'Untuk setiap kejadian, hitung ada berapa mata dadu yang cocok.', 'Lihat keenam mata dadu.', 'Tuliskan mata dadu yang cocok untuk kejadian pertama, lalu untuk kejadian kedua. Bandingkan banyaknya.', contohLain('Contoh: bilangan genap cocok dengan 2, 4, 6 (tiga mata), angka 5 hanya satu mata. Jadi bilangan genap lebih mungkin.')],
      hintVisual: { type: 'dadu', sisi },
    };
  }
  const warna = shuffle(WARNA_PUTAR).slice(0, 3), isi: Record<string, number> = {};
  warna.forEach((w) => { isi[w] = ri(1, 7); });
  const ns = warna.map((w) => isi[w]);
  if (new Set(ns).size < 3) return genD34();
  const palingSedikit = Math.random() < 0.5, t = palingSedikit ? Math.min(...ns) : Math.max(...ns), ans = warna[ns.indexOf(t)];
  return {
    node: 'd34', kind: palingSedikit ? 'kurangMungkin' : 'palingMungkin', prompt: 'Satu kelereng diambil tanpa melihat. Warna apa yang paling ' + (palingSedikit ? 'kecil' : 'besar') + ' kemungkinannya terambil?', visual: { type: 'kantong', isi }, answer: ans,
    choices: susunP({ v: ans, label: besar1(ans), why: null }, warna.filter((w) => w !== ans).map((w) => ({ v: w, label: besar1(w), why: 'Ada ' + isi[w] + ' kelereng ' + w + '. Bandingkan banyak setiap warna.' }))),
    hints: ['Makin banyak kelerengnya, makin besar kemungkinan warna itu terambil.', 'Hitung kelereng setiap warna.', 'Lihat kantong dengan banyak setiap warna.', 'Cari warna yang kelerengnya paling ' + (palingSedikit ? 'sedikit' : 'banyak') + '.', contohLain('Contoh: 5 merah, 2 biru, 3 kuning. Biru paling kecil kemungkinannya.')],
    hintVisual: { type: 'kantong', isi },
  };
}
// Tambahan: rata-rata, median, modus, jangkauan
function genD3M(): Soal {
  const r = Math.random();
  const n = pick([5, 7]);
  let data: number[] = [];
  if (r < 0.3) {
    do { data = Array.from({ length: n }, () => ri(2, 12)); } while (data.reduce((s, x) => s + x, 0) % n !== 0);
    const ans = data.reduce((s, x) => s + x, 0) / n;
    return {
      node: 'd3m', kind: 'rataRata', prompt: 'Banyak buku yang dibaca ' + n + ' anak: ' + data.join(', ') + '. Berapa rata-ratanya?', visual: { type: 'dataMentah', judul: 'Buku dibaca', nilai: data }, answer: ans,
      choices: susun(ans, [{ v: data.reduce((s, x) => s + x, 0), why: 'Itu jumlahnya. Rata-rata = jumlah dibagi banyak data.' }, { v: data.slice().sort((a, b) => a - b)[(n - 1) / 2] !== ans ? data.slice().sort((a, b) => a - b)[(n - 1) / 2] : null, why: 'Itu median (nilai tengah), bukan rata-rata.' }, { v: ans + 1, why: 'Hampir! Periksa jumlahnya.' }, { v: ans > 1 ? ans - 1 : null, why: 'Hampir! Periksa pembagiannya.' }], 4),
      hints: ['Rata-rata = jumlah semua data dibagi banyak data.', 'Jumlahkan ' + n + ' bilangan itu.', 'Lihat datanya satu per satu.', 'Jumlahnya ' + data.reduce((s, x) => s + x, 0) + '. Bagi dengan ' + n + '.', contohLain('Contoh: 4, 6, 8, 2, 5. Jumlahnya 25, dibagi 5 hasilnya 5.')],
      hintVisual: { type: 'dataMentah', judul: 'Buku dibaca', nilai: data },
    };
  }
  if (r < 0.55) {
    do { data = Array.from({ length: n }, () => ri(1, 20)); } while (new Set(data).size < n - 1);
    const urut = data.slice().sort((a, b) => a - b), ans = urut[(n - 1) / 2];
    return {
      node: 'd3m', kind: 'median', prompt: 'Data: ' + data.join(', ') + '. Berapa mediannya?', visual: { type: 'dataMentah', judul: 'Data', nilai: data }, answer: ans,
      choices: susun(ans, [{ v: data[(n - 1) / 2] !== ans ? data[(n - 1) / 2] : null, why: 'Datanya harus diurutkan dulu sebelum mencari nilai tengah.' }, { v: urut[n - 1] - urut[0] !== ans ? urut[n - 1] - urut[0] : null, why: 'Itu jangkauan.' }, { v: urut[(n - 1) / 2 + 1] !== ans ? urut[(n - 1) / 2 + 1] : null, why: 'Itu satu tempat setelah nilai tengah.' }, { v: ans + 1, why: 'Hampir! Hitung lagi posisi tengahnya.' }], 4),
      hints: ['Median adalah nilai tengah setelah data diurutkan.', 'Urutkan data dari yang terkecil.', 'Lihat data yang sudah diurutkan.', 'Ada ' + n + ' data, jadi nilai tengahnya di urutan ke-' + (n + 1) / 2 + '.', contohLain('Contoh: 9, 3, 7, 1, 5 diurutkan menjadi 1, 3, 5, 7, 9. Mediannya 5.')],
      hintVisual: { type: 'dataMentah', judul: 'Data (urut)', nilai: urut, urut: true },
    };
  }
  if (r < 0.8) {
    const m = ri(2, 9);
    do { data = shuffle([m, m, m, ...Array.from({ length: n - 3 }, () => ri(1, 10))]); } while (data.filter((x) => x === m).length <= Math.max(...[...new Set(data)].filter((x) => x !== m).map((x) => data.filter((y) => y === x).length), 0));
    const lain = [...new Set(data)].filter((x) => x !== m);
    return {
      node: 'd3m', kind: 'modus', prompt: 'Ukuran sepatu ' + n + ' anak: ' + data.map((x) => x + 30).join(', ') + '. Berapa modusnya?', visual: { type: 'dataMentah', judul: 'Ukuran sepatu', nilai: data.map((x) => x + 30) }, answer: m + 30,
      choices: susun(m + 30, [{ v: 3, why: 'Itu berapa kali modus muncul. Modus adalah nilainya.' }, ...lain.map((x) => ({ v: x + 30, why: 'Ukuran ' + (x + 30) + ' tidak paling sering muncul.' }))], 4),
      hints: ['Modus adalah nilai yang paling sering muncul.', 'Hitung berapa kali setiap ukuran muncul.', 'Lihat data yang sudah diurutkan: ukuran yang sama berkumpul.', 'Cari kelompok angka yang sama yang paling panjang.', contohLain('Contoh: 34, 35, 35, 36, 35. Ukuran 35 muncul 3 kali, jadi modusnya 35.')],
      hintVisual: { type: 'dataMentah', judul: 'Ukuran sepatu (urut)', nilai: data.map((x) => x + 30).sort((a, b) => a - b), urut: true },
    };
  }
  do { data = Array.from({ length: n }, () => ri(10, 40)); } while (new Set(data).size < n);
  const ans = Math.max(...data) - Math.min(...data);
  return {
    node: 'd3m', kind: 'jangkauan', prompt: 'Suhu siang hari selama ' + n + ' hari (°C): ' + data.join(', ') + '. Berapa jangkauannya?', visual: { type: 'dataMentah', judul: 'Suhu (°C)', nilai: data }, answer: ans,
    choices: susun(ans, [{ v: Math.max(...data), why: 'Itu suhu tertinggi. Jangkauan = tertinggi dikurangi terendah.' }, { v: Math.abs(data[0] - data[n - 1]) !== ans ? Math.abs(data[0] - data[n - 1]) : null, why: 'Itu selisih data pertama dan terakhir. Cari dulu yang tertinggi dan terendah.' }, { v: Math.max(...data) + Math.min(...data), why: 'Jangkauan adalah selisih, bukan jumlah.' }, { v: ans + 1, why: 'Hampir! Hitung lagi.' }], 4),
    hints: ['Jangkauan menunjukkan seberapa jauh data tersebar.', 'Jangkauan = nilai terbesar dikurangi nilai terkecil.', 'Lihat data yang sudah diurutkan.', 'Kurangkan data terakhir dengan data pertama pada daftar yang diurutkan.', contohLain('Contoh: suhu 31, 25, 28, 33. Jangkauannya 33 − 25 = 8.')],
    hintVisual: { type: 'dataMentah', judul: 'Suhu (urut)', nilai: data.slice().sort((a, b) => a - b), urut: true },
  };
}
// Tambahan: diagram lingkaran
const KONTEKS_LINGKARAN = [{ judul: 'Olahraga kesukaan', label: ['Sepak bola', 'Bulu tangkis', 'Renang', 'Basket'] }, { judul: 'Cara ke sekolah', label: ['Jalan kaki', 'Sepeda', 'Motor', 'Bus'] }, { judul: 'Buah kesukaan', label: ['Mangga', 'Pisang', 'Jeruk', 'Apel'] }];
const POLA_LINGKARAN = [[1, 2, 1, 1, 4, 1, 8, 1, 8], [1, 4, 1, 4, 1, 4, 1, 4], [1, 2, 1, 4, 1, 4], [3, 8, 1, 4, 1, 4, 1, 8], [1, 2, 1, 8, 1, 8, 1, 4]];
function genD3L(): Soal {
  const k = pick(KONTEKS_LINGKARAN);
  const pola = pick(POLA_LINGKARAN.filter((p) => p.length === 8 || p.length === 6));
  const frs: [number, number][] = [];
  for (let i = 0; i < pola.length; i += 2) frs.push([pola[i], pola[i + 1]]);
  const N = pick([24, 32, 40, 48]);
  const bagian = frs.map((f, i) => ({ label: k.label[i], n: (N * f[0]) / f[1] }));
  const r = Math.random(), b = pick(bagian), f = frs[bagian.indexOf(b)];
  if (r < 0.55) {
    const ans = b.n;
    return {
      node: 'd3l', kind: 'lingkaranBanyak', prompt: 'Ada ' + N + ' anak yang ditanya. Berapa anak memilih ' + b.label.toLowerCase() + '?', visual: { type: 'lingkaran', judul: k.judul, bagian }, answer: ans,
      choices: susun(ans, [{ v: f[1], why: 'Itu banyak bagian lingkaran. Hitung bagian dari ' + N + ' anak.' }, { v: N / f[1] !== ans ? N / f[1] : null, why: 'Itu 1/' + f[1] + ' bagian. Juringnya ' + f[0] + '/' + f[1] + ' bagian.' }, { v: N - ans, why: 'Itu anak yang tidak memilih ' + b.label.toLowerCase() + '.' }, { v: ans + 2, why: 'Hampir! Hitung lagi.' }], 4),
      hints: ['Seluruh lingkaran mewakili ' + N + ' anak.', 'Juring ' + b.label.toLowerCase() + ' itu berapa bagian dari lingkaran: setengah, seperempat, atau seperdelapan?', 'Lihat lingkaran dengan pecahan setiap juring.', 'Juring itu ' + f[0] + '/' + f[1] + ' lingkaran. Hitung ' + f[0] + '/' + f[1] + ' dari ' + N + '.', contohLain('Contoh: seperempat lingkaran dari 40 anak adalah 40 : 4 = 10 anak.')],
      hintVisual: { type: 'lingkaran', judul: k.judul, bagian, bantu: true },
    };
  }
  const ans = (100 * f[0]) / f[1];
  if (!Number.isInteger(ans)) return genD3L();
  return {
    node: 'd3l', kind: 'lingkaranPersen', prompt: 'Berapa persen anak yang memilih ' + b.label.toLowerCase() + '?', visual: { type: 'lingkaran', judul: k.judul, bagian }, answer: ans,
    choices: susun(ans, [{ v: f[1], why: 'Persen adalah per seratus. Ubah pecahan juringnya menjadi per 100.' }, { v: 100 - ans, why: 'Itu persen yang tidak memilih ' + b.label.toLowerCase() + '.' }, { v: ans === 25 ? 40 : 25, why: 'Bandingkan besar juringnya dengan seperempat lingkaran.' }, { v: ans === 50 ? 75 : 50, why: 'Bandingkan besar juringnya dengan setengah lingkaran.' }], 4, { fmt: (v) => v + '%' }),
    hints: ['Seluruh lingkaran adalah 100%.', 'Setengah lingkaran 50%, seperempat 25%, seperdelapan 12,5%.', 'Lihat lingkaran dengan pecahan setiap juring.', 'Juring itu ' + f[0] + '/' + f[1] + ' lingkaran. Ubah menjadi per seratus.', contohLain('Contoh: 3/8 lingkaran = 3 × 12,5% = 37,5%, dan 1/4 lingkaran = 25%.')],
    hintVisual: { type: 'lingkaran', judul: k.judul, bagian, bantu: true },
  };
}

// =====================================================================
// Daftar level Pulau 3
// =====================================================================
export const NODES3: InfoNode[] = [
  { id: 'b31', zona: 'bilangan3', title: 'Bilangan sampai 1.000.000', short: 'Jutaan', gen: genB31,
    cp: 'CP fase C Bilangan: number sense bilangan cacah sampai 1.000.000', bisa: 'Membaca nilai setiap angka pada bilangan sampai satu juta',
    rumah: 'Baca harga motor atau rumah di iklan, lalu sebut nilai setiap angkanya.' },
  { id: 'b32', zona: 'bilangan3', title: 'Operasi hitung sampai 100.000', short: '4 operasi', gen: genB32,
    cp: 'CP fase C Bilangan: penjumlahan, pengurangan, perkalian, dan pembagian bilangan cacah sampai 100.000', bisa: 'Menghitung keempat operasi pada bilangan besar dan memeriksa kewajaran hasilnya',
    rumah: 'Hitung belanja bulanan keluarga dengan cara bersusun, lalu periksa dengan kalkulator.' },
  { id: 'b33', zona: 'bilangan3', title: 'Uang', short: 'Uang', gen: genB33,
    cp: 'CP fase C Bilangan: menyelesaikan masalah yang berkaitan dengan uang', bisa: 'Menghitung belanja, kembalian, dan harga beberapa barang',
    rumah: 'Biarkan anak menghitung total belanja dan kembalian saat ke warung atau pasar.' },
  { id: 'b34', zona: 'bilangan3', title: 'KPK dan FPB', short: 'KPK FPB', gen: genB34,
    cp: 'CP fase C Bilangan: menyelesaikan masalah yang berkaitan dengan KPK dan FPB', bisa: 'Mencari kapan dua kejadian bertemu lagi, dan cara membagi rata sebanyak mungkin',
    rumah: 'Hitung kapan dua jadwal (misalnya les setiap 3 hari dan renang setiap 4 hari) jatuh di hari yang sama.' },
  { id: 'b35', zona: 'bilangan3', title: 'Pecahan dan pecahan campuran', short: 'Campuran', gen: genB35,
    cp: 'CP fase C Bilangan: membandingkan dan mengurutkan pecahan termasuk pecahan campuran, mengubah bentuk pecahan', bisa: 'Menukar bentuk pecahan dan membandingkan pecahan yang penyebutnya berbeda',
    rumah: 'Potong 2 roti menjadi 4 bagian masing-masing, lalu tulis 7 potong sebagai 7/4 dan 1 3/4.' },
  { id: 'b36', zona: 'bilangan3', title: 'Tambah dan kurang pecahan', short: '+ − pecahan', gen: genB36,
    cp: 'CP fase C Bilangan: penjumlahan dan pengurangan pecahan', bisa: 'Menyamakan ukuran potongan sebelum menjumlah atau mengurang pecahan',
    rumah: 'Pakai gelas takar saat memasak: 1/2 gelas ditambah 1/4 gelas jadi berapa?' },
  { id: 'b37', zona: 'bilangan3', title: 'Kali dan bagi pecahan', short: '× : pecahan', gen: genB37,
    cp: 'CP fase C Bilangan: perkalian dan pembagian pecahan dengan bilangan asli', bisa: 'Mengambil sebagian dari sebuah jumlah, dan membagi pecahan untuk beberapa anak',
    rumah: 'Hitung 3/4 dari 20 kelereng dengan membaginya menjadi 4 kelompok.' },
  { id: 'b38', zona: 'bilangan3', title: 'Desimal', short: 'Desimal', gen: genB38,
    cp: 'CP fase C Bilangan: membandingkan dan mengurutkan bilangan desimal satu angka di belakang koma', bisa: 'Menaruh desimal di garis bilangan dan membandingkannya',
    rumah: 'Baca berat badan atau suhu badan di termometer digital yang memakai koma.' },
  { id: 'b3p', zona: 'bilangan3', title: 'Prima, kuadrat, kubik', short: 'Prima', gen: genB3P, bonus: true,
    cp: 'Bilangan prima, kuadrat, dan kubik (fase D, dikenalkan lebih awal)', bisa: 'Memilah bilangan prima, dan mengenali bilangan kuadrat serta kubik',
    rumah: 'Susun 12 dan 13 kancing menjadi persegi panjang dengan semua cara: mana yang hanya bisa satu baris?' },
  { id: 'b3o', zona: 'bilangan3', title: 'Urutan operasi hitung', short: 'Urutan', gen: genB3O, bonus: true,
    cp: 'Urutan operasi hitung (dikenalkan lebih awal)', bisa: 'Menentukan bagian mana yang dihitung lebih dulu',
    rumah: 'Tulis 4 + 3 × 5 di kertas. Tanya hasilnya, lalu bahas mengapa perkalian dikerjakan dulu.' },
  // ---------- Aljabar ----------
  { id: 'a31', zona: 'aljabar3', title: 'Kotak misteri empat operasi', short: 'Misteri', gen: genA31,
    cp: 'CP fase C Aljabar: menemukan nilai yang belum diketahui dalam kalimat matematika empat operasi sampai 1.000', bisa: 'Membalik operasi untuk menemukan bilangan yang disembunyikan',
    rumah: 'Main tebak bilangan: "Aku memikirkan bilangan, dikali 8 hasilnya 96. Bilangan apa?"' },
  { id: 'a32', zona: 'aljabar3', title: 'Pola kali dan bagi', short: 'Pola × :', gen: genA32,
    cp: 'CP fase C Aljabar: pola bilangan membesar dan mengecil yang melibatkan perkalian dan pembagian', bisa: 'Menemukan pengali atau pembagi di balik sebuah pola',
    rumah: 'Hitung lipatan kertas: dilipat 1 kali jadi 2 lapis, 2 kali jadi 4 lapis. Berapa lapis kalau 5 kali?' },
  { id: 'a33', zona: 'aljabar3', title: 'Rasio', short: 'Rasio', gen: genA33,
    cp: 'CP fase C Aljabar: bernalar secara proporsional dengan rasio', bisa: 'Membandingkan dua jumlah dengan rasio paling sederhana',
    rumah: 'Bandingkan banyak kancing merah dan biru di toples, lalu tulis rasionya dalam bentuk paling sederhana.' },
  { id: 'a34', zona: 'aljabar3', title: 'Proporsi dan rasio satuan', short: 'Proporsi', gen: genA34,
    cp: 'CP fase C Aljabar: menyelesaikan masalah sehari-hari dengan rasio satuan dan proporsi', bisa: 'Mencari nilai satu dulu, lalu nilai banyak',
    rumah: 'Ubah resep kue untuk jumlah orang yang berbeda: kalau 12 kue perlu 3 gelas tepung, 18 kue perlu berapa?' },
  { id: 'a3n', zona: 'aljabar3', title: 'Aturan suku ke-n', short: 'Suku ke-n', gen: genA3N, bonus: true,
    cp: 'Rumus suku dan huruf untuk bilangan (fase D, dikenalkan lebih awal)', bisa: 'Menghitung suku yang jauh tanpa menulis semua suku sebelumnya',
    rumah: 'Susun pagar dari stik: 1 kotak perlu 4 stik, 2 kotak 7 stik. Cari aturan untuk 10 kotak.' },
  // ---------- Pengukuran ----------
  { id: 'u31', zona: 'ukur3', title: 'Keliling bangun datar', short: 'Keliling', gen: genU31,
    cp: 'CP fase C Pengukuran: menentukan keliling segitiga, segiempat, dan segi banyak', bisa: 'Menjumlahkan semua sisi untuk mengetahui jarak mengelilingi bangun',
    rumah: 'Ukur keliling meja atau taman kecil dengan meteran, lalu bandingkan dengan perkiraan.' },
  { id: 'u32', zona: 'ukur3', title: 'Luas bangun datar', short: 'Luas', gen: genU32,
    cp: 'CP fase C Pengukuran: menentukan luas segitiga dan segiempat', bisa: 'Menghitung luas persegi panjang, segitiga, dan jajar genjang',
    rumah: 'Hitung luas lantai kamar dari panjang dan lebarnya, lalu periksa dengan menghitung ubin.' },
  { id: 'u33', zona: 'ukur3', title: 'Bangun gabungan', short: 'Gabungan', gen: genU33,
    cp: 'CP fase C Pengukuran: keliling dan luas bangun datar gabungan', bisa: 'Memotong bangun yang rumit menjadi bangun yang mudah dihitung',
    rumah: 'Gambar denah rumah berbentuk L di kertas berpetak, lalu hitung luasnya dengan memotong menjadi dua persegi panjang.' },
  { id: 'u34', zona: 'ukur3', title: 'Durasi waktu', short: 'Durasi', gen: genU34,
    cp: 'CP fase C Pengukuran: menghitung durasi waktu', bisa: 'Menghitung lama kegiatan yang melewati pergantian jam',
    rumah: 'Catat jam mulai dan selesai acara TV atau perjalanan, lalu hitung lamanya.' },
  { id: 'u35', zona: 'ukur3', title: 'Besar sudut', short: 'Sudut', gen: genU35,
    cp: 'CP fase C Pengukuran: mengukur besar sudut pada bangun datar dan dari dua garis berpotongan', bisa: 'Membaca busur derajat dan menentukan jenis sudut',
    rumah: 'Ukur sudut jarum jam pada beberapa waktu dengan busur derajat.' },
  { id: 'u3t', zona: 'ukur3', title: 'Sudut dalam segitiga', short: 'Δ 180°', gen: genU3T, bonus: true,
    cp: 'Jumlah sudut segitiga (fase D, dikenalkan lebih awal)', bisa: 'Mencari sudut segitiga yang belum diketahui dari dua sudut lain',
    rumah: 'Gunting segitiga dari kertas, sobek ketiga sudutnya, lalu susun berdampingan: jadi garis lurus.' },
  // ---------- Geometri ----------
  { id: 'g31', zona: 'geo3', title: 'Kubus dan balok gabungan', short: 'Kubus', gen: genG31,
    cp: 'CP fase C Geometri: mengkonstruksi dan mengurai bangun ruang (kubus, balok, dan gabungannya)', bisa: 'Menghitung kubus pada susunan, termasuk yang tertutup',
    rumah: 'Susun dadu atau balok mainan menjadi bangunan, lalu hitung kubusnya termasuk yang tersembunyi.' },
  { id: 'g32', zona: 'geo3', title: 'Tampak depan, atas, samping', short: 'Tampak', gen: genG32,
    cp: 'CP fase C Geometri: mengenali visualisasi spasial dari depan, atas, dan samping', bisa: 'Menggambarkan sebuah susunan dari depan, atas, dan samping',
    rumah: 'Lihat tumpukan kotak dari depan, atas, dan samping, lalu gambar ketiganya di kertas berpetak.' },
  { id: 'g33', zona: 'geo3', title: 'Lokasi pada peta berpetak', short: 'Peta', gen: genG33,
    cp: 'CP fase C Geometri: menentukan lokasi pada peta yang menggunakan sistem berpetak', bisa: 'Membaca peta dengan huruf kolom dan angka baris',
    rumah: 'Buat peta lingkungan rumah di kertas berpetak dengan kolom A–F dan baris 1–6, lalu main petunjuk arah.' },
  { id: 'g34', zona: 'geo3', title: 'Membandingkan bangun ruang', short: 'Bangun ruang', gen: genG34,
    cp: 'CP fase C Geometri: membandingkan karakteristik antarbangun ruang', bisa: 'Membandingkan bangun ruang dari sisi, rusuk, dan titik sudutnya',
    rumah: 'Hitung sisi, rusuk, dan titik sudut kardus susu atau tenda mainan.' },
  { id: 'g3k', zona: 'geo3', title: 'Koordinat empat kuadran', short: 'Kuadran', gen: genG3K, bonus: true,
    cp: 'Bidang Kartesius (fase D, dikenalkan lebih awal)', bisa: 'Membaca letak titik di keempat bagian bidang koordinat',
    rumah: 'Gambar sumbu x dan y di kertas berpetak, lalu main tebak titik dengan koordinat negatif.' },
  { id: 'g3t', zona: 'geo3', title: 'Geser, cermin, putar', short: 'Transformasi', gen: genG3T, bonus: true,
    cp: 'Transformasi geometri (fase D, dikenalkan lebih awal)', bisa: 'Meramalkan letak bangun setelah digeser, dicerminkan, atau diputar',
    rumah: 'Geser, cerminkan, dan putar potongan kertas berbentuk L di atas kertas berpetak.' },
  // ---------- Data ----------
  { id: 'd31', zona: 'data3', title: 'Tabel frekuensi', short: 'Frekuensi', gen: genD31,
    cp: 'CP fase C Analisis Data: menyajikan dan menganalisis data dalam tabel frekuensi', bisa: 'Meringkas data yang berantakan ke dalam tabel frekuensi',
    rumah: 'Catat nilai lempar dadu 20 kali, lalu buat tabel frekuensinya.' },
  { id: 'd32', zona: 'data3', title: 'Diagram batang berskala', short: 'Batang', gen: genD32,
    cp: 'CP fase C Analisis Data: menganalisis data dalam diagram batang', bisa: 'Membaca diagram batang yang skalanya bukan satu-satu',
    rumah: 'Gambar diagram batang uang jajan seminggu dengan skala 2.000 rupiah per garis.' },
  { id: 'd33', zona: 'data3', title: 'Data hasil pengukuran', short: 'Ukur data', gen: genD33,
    cp: 'CP fase C Analisis Data: mengurutkan, membandingkan, dan menganalisis data hasil pengukuran', bisa: 'Mengurutkan hasil pengukuran dan mencari selisihnya',
    rumah: 'Ukur tinggi semua anggota keluarga, lalu urutkan dan cari selisih yang tertinggi dan terendah.' },
  { id: 'd34', zona: 'data3', title: 'Lebih mungkin, kurang mungkin', short: 'Peluang', gen: genD34,
    cp: 'CP fase C Peluang: menentukan kejadian dengan kemungkinan lebih besar atau lebih kecil dalam percobaan acak', bisa: 'Membandingkan kemungkinan dua kejadian tanpa harus mencobanya',
    rumah: 'Buat piringan putar dari karton dengan warna tidak sama banyak, lalu tebak dan coba.' },
  { id: 'd3m', zona: 'data3', title: 'Rata-rata, median, modus', short: 'Rata-rata', gen: genD3M, bonus: true,
    cp: 'Ukuran pemusatan data (fase D, dikenalkan lebih awal)', bisa: 'Meringkas data dengan satu bilangan, dan tahu arti setiap ringkasan',
    rumah: 'Catat waktu belajar 5 hari, lalu cari rata-rata dan mediannya.' },
  { id: 'd3l', zona: 'data3', title: 'Diagram lingkaran', short: 'Lingkaran', gen: genD3L, bonus: true,
    cp: 'Diagram lingkaran (fase D, dikenalkan lebih awal)', bisa: 'Membaca bagian lingkaran sebagai persen dan banyak anak',
    rumah: 'Potong pizza atau martabak, lalu bahas berapa persen yang sudah dimakan.' },
];

// =====================================================================
// Misi Taman Sekolah: denah di kertas berpetak dengan keliling, luas, dan biaya
// =====================================================================
export const PETAK_M = 1;
export interface LangkahTaman { id: string; tanya: string; jawab: number; satuan: string; hints: string[]; salah: Calon[]; hv?: Visual }
export interface Taman { W: number; H: number; w: number; h: number; sel: Sel[]; bungaLuas: number; hargaPagar: number; hargaRumput: number; bibitPerM: number; hargaBibit: number; dana: number }
/** Petak-petak taman berbentuk L di kertas berpetak (1 petak = 1 m), baris 0 di bawah. */
export const selTaman = (W: number, H: number, w: number, h: number): Sel[] => {
  const out: Sel[] = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!(x >= W - w && y >= H - h)) out.push([x, y]);
  return out;
};
export function tamanBaru(): Taman {
  const W = ri(7, 10), H = ri(5, 7), w = ri(2, W - 4), h = ri(2, H - 3);
  const sel = selTaman(W, H, w, h);
  const bungaLuas = pick([4, 6, 8].filter((x) => x <= sel.length / 3));
  return { W, H, w, h, sel, bungaLuas, hargaPagar: ri(3, 8) * 5000, hargaRumput: ri(3, 6) * 5000, bibitPerM: pick([3, 4, 5]), hargaBibit: pick([2000, 2500, 3000]), dana: 0 };
}
/** Petak bunga harus persegi panjang penuh di dalam taman dengan luas yang diminta. */
export function cekBunga(T: Taman, pilih: Sel[]): { ok: boolean; pesan: string } {
  if (pilih.length !== T.bungaLuas) return { ok: false, pesan: 'Petak bunga harus seluas ' + T.bungaLuas + ' m², yaitu ' + T.bungaLuas + ' petak. Sekarang ada ' + pilih.length + ' petak.' };
  const di = new Set(T.sel.map((c) => c.join(',')));
  if (!pilih.every((c) => di.has(c.join(',')))) return { ok: false, pesan: 'Ada petak bunga di luar taman.' };
  const xs = pilih.map((c) => c[0]), ys = pilih.map((c) => c[1]);
  const w = Math.max(...xs) - Math.min(...xs) + 1, h = Math.max(...ys) - Math.min(...ys) + 1;
  if (w * h !== pilih.length) return { ok: false, pesan: 'Petak bunga harus berbentuk persegi panjang tanpa lubang.' };
  return { ok: true, pesan: 'Petak bunga ' + w + ' m × ' + h + ' m. Bagus!' };
}
export function langkahTaman(T: Taman): LangkahTaman[] {
  const kel = 2 * (T.W + T.H), luas = T.W * T.H - T.w * T.h, rumput = luas - T.bungaLuas;
  const biayaPagar = kel * T.hargaPagar, biayaRumput = rumput * T.hargaRumput, bibit = T.bungaLuas * T.bibitPerM, biayaBibit = bibit * T.hargaBibit;
  const total = biayaPagar + biayaRumput + biayaBibit;
  T.dana = Math.ceil((total + 50000) / 100000) * 100000;
  const ex = (s: string) => contohLain(s);
  const hvT: Visual = { type: 'taman', w: T.W, h: T.H, taman: T.sel, ukuran: true };
  return [
    { id: 'keliling', tanya: 'Taman akan dipagari di sekelilingnya. Berapa meter panjang pagarnya? (1 petak = 1 m)', jawab: kel, satuan: 'm',
      hints: ['Keliling adalah panjang seluruh tepi taman.', 'Taman berbentuk L punya enam sisi. Hitung petak di setiap sisi.', 'Lihat denah dengan ukuran setiap sisi.', 'Sisi bawah ' + T.W + ' m dan sisi kiri ' + T.H + ' m. Sisi-sisi lain di kanan dan atas jumlahnya sama dengan itu.', ex('Contoh: taman L 8 m × 6 m dengan pojok terpotong, kelilingnya tetap 8 + 6 + 8 + 6 = 28 m.')],
      salah: [{ v: luas, why: 'Itu luasnya. Pagar mengikuti tepi taman.' }, { v: kel - 2 * T.w, why: 'Sisi yang menjorok ke dalam tetap dipagari.' }, { v: T.W + T.H, why: 'Itu baru dua sisi.' }], hv: hvT },
    { id: 'biayaPagar', tanya: 'Harga pagar ' + rp(T.hargaPagar) + ' per meter. Berapa rupiah biaya pagar ' + kel + ' m?', jawab: biayaPagar, satuan: 'rupiah',
      hints: ['Harga per meter dikali banyak meter.', 'Hitung ' + kel + ' × ' + fmtN(T.hargaPagar) + '.', 'Hitung dulu ' + kel + ' × ' + T.hargaPagar / 1000 + ' ribu.', kel + ' × ' + T.hargaPagar / 1000 + ' = ' + kel * (T.hargaPagar / 1000) + '. Jadi berapa ribu rupiah?', ex('Contoh: 28 m × Rp15.000 = 28 × 15 ribu = 420 ribu = Rp420.000.')],
      salah: [{ v: kel + T.hargaPagar, why: 'Itu penjumlahan. Kalikan.' }, { v: kel * (T.hargaPagar / 1000), why: 'Itu dalam ribuan. Tulis dalam rupiah: kalikan 1.000.' }] },
    { id: 'luas', tanya: 'Berapa m² luas seluruh taman?', jawab: luas, satuan: 'm²',
      hints: ['Luas adalah banyak petak di dalam taman.', 'Potong taman menjadi dua persegi panjang, lalu jumlahkan luasnya.', 'Lihat denah dengan ukuran setiap sisi.', 'Persegi panjang bawah ' + T.W + ' × ' + (T.H - T.h) + ', persegi panjang atas ' + (T.W - T.w) + ' × ' + T.h + '.', ex('Contoh: 8 × 4 = 32 dan 5 × 2 = 10, jadi luasnya 42 m².')],
      salah: [{ v: T.W * T.H, why: 'Itu luas persegi panjang penuh. Pojok yang terpotong bukan bagian taman.' }, { v: kel, why: 'Itu kelilingnya.' }], hv: hvT },
    { id: 'rumput', tanya: 'Petak bunga seluas ' + T.bungaLuas + ' m². Sisanya ditanami rumput. Berapa m² rumputnya?', jawab: rumput, satuan: 'm²',
      hints: ['Rumput menutupi taman kecuali petak bunga.', 'Kurangkan luas petak bunga dari luas taman.', 'Lihat denah: petak bunga berwarna merah muda.', 'Hitung ' + luas + ' − ' + T.bungaLuas + '.', ex('Contoh: taman 42 m² dan petak bunga 6 m². Rumputnya 36 m².')],
      salah: [{ v: luas + T.bungaLuas, why: 'Petak bunga dikurangkan, bukan ditambahkan.' }, { v: luas, why: 'Itu luas seluruh taman, termasuk petak bunga.' }] },
    { id: 'biayaRumput', tanya: 'Harga rumput ' + rp(T.hargaRumput) + ' per m². Berapa rupiah biaya rumput ' + rumput + ' m²?', jawab: biayaRumput, satuan: 'rupiah',
      hints: ['Harga per m² dikali luas rumput.', 'Hitung ' + rumput + ' × ' + fmtN(T.hargaRumput) + '.', 'Hitung dulu dalam ribuan: ' + rumput + ' × ' + T.hargaRumput / 1000 + '.', 'Setelah dapat hasilnya dalam ribuan, tulis dalam rupiah dengan tiga angka nol.', ex('Contoh: 36 m² × Rp20.000 = 36 × 20 ribu = 720 ribu = Rp720.000.')],
      salah: [{ v: rumput * (T.hargaRumput / 1000), why: 'Itu dalam ribuan. Tulis dalam rupiah.' }, { v: luas * T.hargaRumput, why: 'Petak bunga tidak ditanami rumput.' }] },
    { id: 'bibit', tanya: 'Setiap m² petak bunga ditanami ' + T.bibitPerM + ' bibit. Berapa bibit untuk ' + T.bungaLuas + ' m²?', jawab: bibit, satuan: 'bibit',
      hints: ['Setiap petak bunga berisi bibit yang sama banyak.', 'Kalikan luas petak bunga dengan ' + T.bibitPerM + '.', 'Lihat petak bunga di denah.', T.bungaLuas + ' petak, setiap petak ' + T.bibitPerM + ' bibit.', ex('Contoh: 6 m², setiap m² 4 bibit, jadi 24 bibit.')],
      salah: [{ v: T.bungaLuas + T.bibitPerM, why: 'Itu penjumlahan. Kalikan.' }] },
    { id: 'biayaBibit', tanya: 'Harga satu bibit ' + rp(T.hargaBibit) + '. Berapa rupiah biaya ' + bibit + ' bibit?', jawab: biayaBibit, satuan: 'rupiah',
      hints: ['Harga satu bibit dikali banyak bibit.', 'Hitung ' + bibit + ' × ' + fmtN(T.hargaBibit) + '.', 'Pecah ' + fmtN(T.hargaBibit) + ' menjadi ribuan dan ratusan.', T.hargaBibit === 2000 ? 'Hitung ' + bibit + ' × 2, lalu kalikan dengan 1.000.' : 'Hitung ' + bibit + ' × 2.000 dan ' + bibit + ' × ' + fmtN(T.hargaBibit - 2000) + ', lalu jumlahkan.', ex('Contoh: 24 × Rp2.500 = 24 × 2.000 + 24 × 500 = 48.000 + 12.000 = Rp60.000.')],
      salah: [{ v: bibit + T.hargaBibit, why: 'Itu penjumlahan. Kalikan.' }] },
    { id: 'total', tanya: 'Biaya pagar ' + rp(biayaPagar) + ', rumput ' + rp(biayaRumput) + ', bibit ' + rp(biayaBibit) + '. Berapa rupiah semuanya?', jawab: total, satuan: 'rupiah',
      hints: ['Jumlahkan ketiga biaya.', 'Jumlahkan dua dulu, lalu tambahkan yang ketiga.', 'Susun bersusun sesuai nilai tempatnya.', fmtN(biayaPagar) + ' + ' + fmtN(biayaRumput) + ' dulu, lalu tambahkan ' + fmtN(biayaBibit) + '.', ex('Contoh: 420.000 + 720.000 + 60.000 = 1.200.000.')],
      salah: [{ v: biayaPagar + biayaRumput, why: 'Biaya bibit belum dijumlahkan.' }] },
    { id: 'sisa', tanya: 'Dana taman dari sekolah ' + rp(T.dana) + '. Berapa rupiah sisa dananya?', jawab: T.dana - total, satuan: 'rupiah',
      hints: ['Sisa dana = dana dikurangi semua biaya.', 'Hitung ' + fmtN(T.dana) + ' − ' + fmtN(total) + '.', 'Hitung maju dari biaya total sampai dana.', 'Dari ' + fmtN(total) + ' hitung maju ke ratus ribuan berikutnya, lalu sampai ' + fmtN(T.dana) + '.', ex('Contoh: dana 1.300.000 dan biaya 1.200.000. Sisanya 100.000.')],
      salah: [{ v: T.dana + total, why: 'Dana dipakai untuk biaya, jadi berkurang.' }, { v: total, why: 'Itu biaya totalnya.' }] },
  ];
}
export interface RincianTaman { nama: string; jumlah: string; harga: string; total: number }
export function rincianTaman(T: Taman): RincianTaman[] {
  const kel = 2 * (T.W + T.H), rumput = T.W * T.H - T.w * T.h - T.bungaLuas, bibit = T.bungaLuas * T.bibitPerM;
  return [
    { nama: 'Pagar', jumlah: kel + ' m', harga: rp(T.hargaPagar) + ' per m', total: kel * T.hargaPagar },
    { nama: 'Rumput', jumlah: rumput + ' m²', harga: rp(T.hargaRumput) + ' per m²', total: rumput * T.hargaRumput },
    { nama: 'Bibit bunga', jumlah: bibit + ' bibit', harga: rp(T.hargaBibit) + ' per bibit', total: bibit * T.hargaBibit },
  ];
}
