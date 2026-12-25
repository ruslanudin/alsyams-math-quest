/* Alsyams Math Quest: mesin soal Pulau 5, Gunung Fungsi (kelas 8, Kurikulum Merdeka fase D bagian tengah,
   Cambridge Lower Secondary Stage 8). Lima zona sesuai elemen CP: Bilangan, Aljabar, Pengukuran, Geometri, Analisis Data dan Peluang,
   ditambah level bonus Cambridge dan misi Paket Data Termurah. Polanya sama dengan Pulau 1 sampai 4: kunci, pengecoh dengan penjelasan,
   lima tingkat petunjuk (petunjuk 1 sampai 4 tidak menyebut jawaban), dan gambar bantu. Tanpa DOM, supaya bisa diuji dengan Node. */
import { pick, ri, shuffle, susun as susunA, susunP as susunPA } from './acak.ts';
import type { Calon as CalonE, InfoNode, Nilai, Pilihan, Soal } from './engine.ts';
import { fmtN, type Titik } from './pulau2.ts';
import { fpb } from './pulau3.ts';
import { KEJADIAN_DADU, Z, dz, dzT, koordL, lin, nilaiQ, par, pecZ } from './pulau4.ts';

type Calon = Omit<CalonE, 'v'> & { v: Nilai | null };
const bersih = (cs: (Calon | null)[]): CalonE[] => cs.filter((c): c is CalonE => c != null && c.v != null);
const susunP = (jawab: CalonE, cands: (Calon | null)[], n = 4) => susunPA(jawab, bersih(cands), n);

export type VisualP5 =
  | { type: 'batangPersen'; awal: string; persen: number; naik: boolean; akhir?: string }
  | { type: 'panah'; a: string[]; b: string[]; pasang: [number, number][]; na?: string; nb?: string }
  | { type: 'tabel5'; judul?: string; baris: string[][] }
  | { type: 'grafik5'; maks: number; garis?: { p: number; q: number; c: number }[]; kurva?: Titik[]; titik?: { x: number; y: number; n?: string }[] }
  | { type: 'grafikBiaya'; xmaks: number; ymaks: number; ystep: number; garis: { nama: string; tetap: number; per: number }[]; impas?: number | null; tanda?: number | null }
  | { type: 'garisPtd'; lo: number; hi: number; v: number; tanda: string }
  | { type: 'prisma'; a: number; b: number; c: number; t: number; satuan: string }
  | { type: 'jaringPrisma'; a: number; b: number; c: number; t: number; satuan: string }
  | { type: 'tabung'; r: number | null; d: number | null; t: number; satuan: string; jaring?: boolean }
  | { type: 'skalaKotak'; k: number; mode: 'panjang' | 'luas' | 'volume' }
  | { type: 'garisGanda'; atas: string; bawah: string; pasang: [string, string][] }
  | { type: 'bangunN'; jenis: 'prisma' | 'limas'; n: number }
  | { type: 'sebangun'; bentuk: 'pp' | 'segitiga'; a: [number, number]; b: [number, number]; la: [string, string]; lb: [string, string] }
  | { type: 'bayangan'; t1: string; s1: string; t2: string; s2: string }
  | { type: 'bersarang'; ad: string; db: string; de: string; bc: string }
  | { type: 'kongruen5'; s: number[]; u: number[]; tampilS: boolean[]; tampilU: boolean[] }
  | { type: 'segitigaLuar'; a: string; b: string; c: string | null; luar: string }
  | { type: 'bearing'; sudut: number; acuan: 'U' | 'S'; label: string }
  | { type: 'vektorGrid'; maks: number; dari: Titik; ke: Titik; nd: string; nk: string }
  | { type: 'populasi'; n: number; pilih: number[] }
  | { type: 'pieSudut'; judul: string; bagian: { label: string; sudut: number }[] }
  | { type: 'batangDaun'; judul: string; batang: number[]; daun: number[][] }
  | { type: 'gridDadu'; baris: string[]; kolom: string[]; isi: string[][] };

// ---------- alat bantu ----------
const contohLain = (s: string) => s + ' Sekarang coba soalmu.';
const SUPD = '⁰¹²³⁴⁵⁶⁷⁸⁹';
/** Pangkat sebagai huruf atas: sup(−4) = "⁻⁴". */
export const sup = (n: number) => (n < 0 ? '⁻' : '') + String(Math.abs(n)).split('').map((d) => SUPD[+d]).join('');
/** Notasi ilmiah: sci("4,5", 6) = "4,5 × 10⁶". */
export const sci = (m: string, e: number) => m + ' × 10' + sup(e);
/** Nilai label: bilangan, pecahan, persen, atau notasi ilmiah. NaN bila bukan bilangan. */
export function nilaiS(t: string): number {
  const m = t.match(/^(−?[\d.,]+) × 10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/);
  if (m) {
    const e = Number(m[2].split('').map((c) => (c === '⁻' ? '-' : SUPD.indexOf(c))).join(''));
    return nilaiQ(m[1]) * 10 ** e;
  }
  return nilaiQ(t);
}
const nonNol = (a: number, b: number) => { let x = 0; while (!x) x = ri(a, b); return x; };
/** Bilangan bulat sebagai pilihan (boleh negatif). */
function susunZ(answer: number, cands: (Calon | null)[], n = 4, fmt: (v: number) => string = (v) => fmtN(v)): Pilihan[] {
  return susunA(answer, bersih(cands), n, { min: -10000000, max: 10000000, fmt: (v) => fmt(Number(v)) });
}
/** Bilangan cacah dengan label rupiah. */
const susunRp = (answer: number, cands: (Calon | null)[]) => susunA(answer, bersih(cands), 4, { min: 0, max: 10000000, fmt: (v) => 'Rp' + fmtN(Number(v)) });
/** Persen sebagai pilihan. */
const susunPersen = (answer: number, cands: (Calon | null)[]) => susunA(answer, bersih(cands), 4, { min: 0, max: 1000, fmt: (v) => v + '%' });
/** Pilihan berupa label; label bilangan dibandingkan nilainya, supaya tidak ada dua pilihan yang sama-sama benar. */
function susunS(jawab: string, cands: ({ v: string | null; why: string } | null)[], k = 4): Pilihan[] {
  const out: CalonE[] = [], lbl = new Set([jawab]), v0 = nilaiS(jawab), vals = Number.isFinite(v0) ? [v0] : [];
  for (const c of cands) {
    if (!c || c.v == null || out.length >= k - 1 || lbl.has(c.v)) continue;
    const x = nilaiS(c.v);
    if (Number.isFinite(x)) { if (vals.some((y) => Math.abs(y - x) <= 1e-9 * Math.max(1, Math.abs(x)))) continue; vals.push(x); }
    lbl.add(c.v); out.push({ v: c.v, why: c.why });
  }
  return susunPA({ v: jawab, why: null }, out, k);
}
const bulat = (x: number) => Number.isInteger(x) && Math.abs(x) <= 10000000;
const ifInt = (x: number) => (bulat(x) ? x : null);
const Rp = (n: number) => 'Rp' + fmtN(n);
/** Pecahan biasa paling sederhana tanpa pecahan campuran: pecI(3, 2) = "3/2", pecI(−4, 2) = "−2". */
export function pecI(n: number, d: number): string {
  if (d < 0) { n = -n; d = -d; }
  const g = fpb(Math.abs(n), d) || 1;
  n /= g; d /= g;
  return d === 1 ? Z(n) : (n < 0 ? '−' : '') + Math.abs(n) + '/' + d;
}
/** Desimal dari bilangan bulat per 10^dp, nol di belakang dibuang: des(25, 2) = "0,25". */
const des = (n: number, dp: number) => dzT(n, dp);
/** Bilangan desimal kecil dari M × 10^e (M bulat, e negatif): kecil(32, −5) = "0,00032". */
function kecilL(M: number, e: number): string {
  const s = String(M), dp = -e;
  return s.length > dp ? s.slice(0, s.length - dp) + ',' + s.slice(s.length - dp) : '0,' + '0'.repeat(dp - s.length) + s;
}

// =====================================================================
// Zona Bilangan
// =====================================================================
// B51: notasi ilmiah (bilangan besar dan kecil)
/** Mantisa acak dengan dp angka di belakang koma, angka terakhir bukan nol. */
function mantisa(dp: number): number { let M = 0; do { M = ri(10 ** dp, 10 ** (dp + 1) - 1); } while (dp > 0 && M % 10 === 0); return M; }
function genB51(): Soal {
  const r = Math.random();
  const kartuGeser = (asal: string, m: string, arah: string) => ({ type: 'kartu' as const, judul: 'Geser koma', kartu: [{ atas: asal, bawah: 'bilangan asal' }, { atas: m + ' × 10…', bawah: 'pangkat = banyak geseran ke ' + arah }] });
  if (r < 0.22) {
    const dp = ri(1, 2), M = mantisa(dp), e = ri(Math.max(3, dp), 9), val = M * 10 ** (e - dp), m = des(M, dp), ans = sci(m, e);
    return {
      node: 'b51', kind: 'keIlmiah', prompt: 'Tulis ' + fmtN(val) + ' dalam notasi ilmiah.', visual: null, answer: ans,
      choices: susunS(ans, [{ v: sci(m, e - 1), why: 'Pangkatnya kurang satu. Hitung lagi berapa tempat koma bergeser ke kiri.' }, { v: sci(m, e + 1), why: 'Pangkatnya kelebihan satu. Hitung lagi berapa tempat koma bergeser.' }, { v: sci(String(M), e), why: 'Angka di depan harus paling kecil 1 dan kurang dari 10.' }, { v: sci(m, -e), why: 'Bilangan besar ditulis dengan pangkat positif.' }]),
      hints: ['Notasi ilmiah ditulis a × 10ⁿ, dengan a paling kecil 1 dan kurang dari 10.', 'Letakkan koma sesudah angka pertama, sehingga angka depannya ' + m + '.', 'Lihat kartu: hitung berapa tempat koma bergeser.', 'Hitung banyak angka sesudah angka pertama pada ' + fmtN(val) + '.', contohLain('Contoh: 3.700.000 = 3,7 × 10⁶, karena koma bergeser 6 tempat ke kiri.')],
      hintVisual: kartuGeser(fmtN(val), m, 'kiri'),
    };
  }
  if (r < 0.42) {
    const dp = ri(0, 2), M = mantisa(dp), e = ri(-6, -2), val = kecilL(M, e - dp), m = des(M, dp), ans = sci(m, e);
    return {
      node: 'b51', kind: 'kecilIlmiah', prompt: 'Tulis ' + val + ' dalam notasi ilmiah.', visual: null, answer: ans,
      choices: susunS(ans, [{ v: sci(m, e + 1), why: 'Hitung lagi geseran komanya sampai sesudah angka pertama yang bukan nol.' }, { v: sci(m, e - 1), why: 'Pangkatnya kelebihan satu. Hitung lagi geseran komanya.' }, { v: sci(m, -e), why: 'Bilangan yang kurang dari 1 ditulis dengan pangkat negatif.' }]),
      hints: ['Bilangan yang kurang dari 1 ditulis dengan pangkat negatif.', 'Geser koma ke kanan sampai sesudah angka pertama yang bukan nol, sehingga angka depannya ' + m + '.', 'Lihat kartu: hitung berapa tempat koma bergeser ke kanan.', 'Hitung geseran koma dari ' + val + ' sampai menjadi ' + m + '.', contohLain('Contoh: 0,0045 = 4,5 × 10⁻³, karena koma bergeser 3 tempat ke kanan.')],
      hintVisual: kartuGeser(val, m, 'kanan'),
    };
  }
  if (r < 0.62) {
    const dp = ri(0, 2), M = mantisa(dp), e = ri(Math.max(2, dp), 6), val = M * 10 ** (e - dp), m = des(M, dp);
    return {
      node: 'b51', kind: 'dariIlmiah', prompt: 'Tulis ' + sci(m, e) + ' sebagai bilangan biasa.', visual: null, answer: val,
      choices: susunZ(val, [{ v: ifInt(val / 10), why: 'Koma bergeser ' + e + ' tempat ke kanan. Hitung lagi.' }, { v: ifInt(val * 10), why: 'Koma bergeser ' + e + ' tempat ke kanan, tidak lebih.' }, { v: dp ? M * 10 ** e : null, why: 'Angka ' + m + ' sudah punya angka di belakang koma. Koma digeser ' + e + ' tempat, bukan ditambah ' + e + ' nol.' }]),
      hints: ['10' + sup(e) + ' berarti dikali 1 dengan ' + e + ' nol di belakangnya.', 'Mengali dengan 10' + sup(e) + ' menggeser koma ' + e + ' tempat ke kanan.', 'Lihat kartu: tulis ' + m + ', lalu geser komanya.', 'Geser koma pada ' + m + ' sebanyak ' + e + ' tempat ke kanan, isi tempat kosong dengan nol.', contohLain('Contoh: 2,05 × 10⁴ = 20.500.')],
      hintVisual: { type: 'kartu', judul: 'Geser koma ke kanan', kartu: [{ atas: m, bawah: 'angka depan' }, { atas: '× 10' + sup(e), bawah: 'geser ' + e + ' tempat' }] },
    };
  }
  if (r < 0.82) {
    const besar = Math.random() < 0.5, e0 = ri(3, 7), vals: { m: number; e: number }[] = [];
    while (vals.length < 4) {
      const v = { m: ri(11, 98) / 10, e: e0 + ri(0, 2) };
      if (Math.round(v.m * 10) % 10 === 0 || vals.some((w) => Math.abs(w.m * 10 ** w.e - v.m * 10 ** v.e) < 1e-6)) continue;
      vals.push(v);
    }
    const nilai = (v: { m: number; e: number }) => v.m * 10 ** v.e;
    const urut = [...vals].sort((a, b) => nilai(a) - nilai(b)), j = besar ? urut[3] : urut[0];
    if (new Set(vals.map((v) => v.e)).size < 2) return genB51();
    const L = (v: { m: number; e: number }) => sci(des(Math.round(v.m * 10), 1), v.e), ans = L(j);
    const mMaks = vals.reduce((a, b) => (b.m > a.m ? b : a));
    return {
      node: 'b51', kind: besar ? 'ilmiahTerbesar' : 'ilmiahTerkecil', prompt: 'Mana bilangan yang paling ' + (besar ? 'besar' : 'kecil') + '? ' + shuffle(vals).map(L).join(';  '), visual: null, answer: ans,
      choices: susunS(ans, vals.filter((v) => v !== j).map((v) => ({ v: L(v), why: v === mMaks && besar ? 'Angka depannya besar, tetapi pangkatnya lebih kecil. Bandingkan pangkat 10 dulu.' : 'Bandingkan pangkat 10 dulu. Kalau pangkatnya sama, baru bandingkan angka depannya.' }))),
      hints: ['Pada notasi ilmiah, pangkat 10 menentukan besar bilangan lebih dulu.', 'Cari bilangan dengan pangkat ' + (besar ? 'terbesar' : 'terkecil') + '. Kalau ada yang sama, bandingkan angka depannya.', 'Lihat kartu: bilangan dikelompokkan menurut pangkatnya.', 'Kelompokkan menurut pangkat 10, lalu bandingkan angka depan di kelompok ' + (besar ? 'berpangkat terbesar' : 'berpangkat terkecil') + '.', contohLain('Contoh: 9,9 × 10⁴ lebih kecil dari 1,2 × 10⁵, karena 10⁴ lebih kecil dari 10⁵.')],
      hintVisual: { type: 'kartu', judul: 'Kelompok pangkat', kartu: [...new Set(vals.map((v) => v.e))].sort((a, b) => a - b).map((e) => ({ atas: '× 10' + sup(e), bawah: vals.filter((v) => v.e === e).length + ' bilangan' })) },
    };
  }
  const a = ri(2, 9), b = ri(2, 9), e1 = ri(2, 6), e2 = ri(2, 6), p = a * b;
  const m = p >= 10 ? des(p, 1) : String(p), eAns = e1 + e2 + (p >= 10 ? 1 : 0), ans = sci(m, eAns);
  return {
    node: 'b51', kind: 'kaliIlmiah', prompt: '(' + sci(String(a), e1) + ') × (' + sci(String(b), e2) + ') = ?', visual: null, answer: ans,
    choices: susunS(ans, [{ v: sci(m, p >= 10 ? e1 * e2 + 1 : e1 * e2), why: 'Pangkat 10 dijumlahkan, bukan dikali: 10ᵃ × 10ᵇ = 10ᵃ⁺ᵇ.' }, { v: a + b < 10 ? sci(String(a + b), e1 + e2) : null, why: 'Angka depannya dikali, bukan dijumlah.' }, { v: p >= 10 ? sci(m, e1 + e2) : sci(m, e1 + e2 + 1), why: p >= 10 ? 'Hasil kali angka depan lebih dari 10. Saat koma digeser satu tempat, pangkatnya bertambah satu.' : 'Hitung lagi jumlah pangkatnya.' }, { v: sci(m, eAns - 1), why: 'Hitung lagi pangkatnya.' }, { v: sci(m, eAns + 1), why: 'Hitung lagi pangkatnya.' }]),
    hints: ['Kalikan angka depan dengan angka depan, dan pangkat 10 dengan pangkat 10.', '10' + sup(e1) + ' × 10' + sup(e2) + ': pangkatnya dijumlahkan.', 'Lihat kartu: dua bagian dihitung terpisah.', 'Hitung ' + a + ' × ' + b + ' dan ' + e1 + ' + ' + e2 + '. Kalau hasil kali lebih dari 10, ubah lagi ke notasi ilmiah.', contohLain('Contoh: (4 × 10³) × (5 × 10²) = 20 × 10⁵ = 2 × 10⁶.')],
    hintVisual: { type: 'kartu', judul: 'Kali terpisah', kartu: [{ atas: a + ' × ' + b, bawah: 'angka depan' }, { atas: '10' + sup(e1) + ' × 10' + sup(e2), bawah: 'pangkat dijumlah' }] },
  };
}

// B52: sifat-sifat pangkat (kali, bagi, pangkat nol)
const pokokL = (a: number) => (a < 0 ? '(' + Z(a) + ')' : Z(a));
function genB52(): Soal {
  const r = Math.random();
  if (r < 0.25) {
    const a = pick([2, 3, 5, 7, 10, -2, -3]), m = ri(2, 9), n = ri(2, 9), B = pokokL(a), ans = B + sup(m + n);
    return {
      node: 'b52', kind: 'kaliPangkat', prompt: 'Sederhanakan ' + B + sup(m) + ' × ' + B + sup(n) + '.', visual: null, answer: ans,
      choices: susunP({ v: ans, why: null }, [{ v: B + sup(m * n), why: 'Pangkatnya dijumlahkan, bukan dikali.' }, { v: pokokL(a * a) + sup(m + n), why: 'Bilangan pokoknya tetap ' + B + ', tidak ikut dikali.' }, { v: m !== n ? B + sup(Math.abs(m - n)) : B + sup(m + n + 1), why: m !== n ? 'Pada perkalian, pangkatnya dijumlahkan, bukan dikurangi.' : 'Hitung lagi jumlah pangkatnya.' }]),
      hints: ['Pada perkalian bilangan berpokok sama, pangkatnya dijumlahkan.', B + sup(m) + ' berarti ' + m + ' faktor ' + B + '. Ditambah ' + n + ' faktor lagi.', 'Lihat kartu: hitung semua faktornya.', 'Hitung ' + m + ' + ' + n + ', bilangan pokoknya tetap ' + B + '.', contohLain('Contoh: 4³ × 4⁵ = 4⁸.')],
      hintVisual: { type: 'kartu', judul: 'Banyak faktor', kartu: [{ atas: B + sup(m), bawah: m + ' faktor ' + B }, { atas: B + sup(n), bawah: n + ' faktor ' + B }] },
    };
  }
  if (r < 0.45) {
    const a = pick([2, 3, 5, 6, 10, -4]), n = ri(2, 6), m = n + ri(1, 7), B = pokokL(a), ans = B + sup(m - n);
    return {
      node: 'b52', kind: 'bagiPangkat', prompt: 'Sederhanakan ' + B + sup(m) + ' : ' + B + sup(n) + '.', visual: null, answer: ans,
      choices: susunP({ v: ans, why: null }, [{ v: B + sup(m + n), why: 'Pada pembagian, pangkatnya dikurangi, bukan dijumlah.' }, { v: m % n === 0 && m / n !== m - n ? B + sup(m / n) : B + sup(m - n + 1), why: m % n === 0 && m / n !== m - n ? 'Pangkatnya dikurangi, bukan dibagi.' : 'Hitung lagi selisih pangkatnya.' }, { v: '1' + sup(m - n), why: 'Bilangan pokoknya tetap ' + B + ', tidak ikut dibagi.' }]),
      hints: ['Pada pembagian bilangan berpokok sama, pangkatnya dikurangi.', 'Ada ' + m + ' faktor ' + B + ' dibagi ' + n + ' faktor ' + B + '. Faktor yang sama saling habis.', 'Lihat kartu: coret faktor yang sama di atas dan di bawah.', 'Hitung ' + m + ' − ' + n + ', bilangan pokoknya tetap ' + B + '.', contohLain('Contoh: 7⁹ : 7⁴ = 7⁵.')],
      hintVisual: { type: 'kartu', judul: 'Coret faktor yang sama', kartu: [{ atas: B + sup(m), bawah: m + ' faktor di atas' }, { atas: B + sup(n), bawah: n + ' faktor di bawah' }] },
    };
  }
  if (r < 0.6) {
    const a = pick([7, 25, 1000, -4, -9, 3]), B = pokokL(a), bentuk = Math.random() < 0.5, m = ri(3, 8);
    const prompt = bentuk ? B + '⁰ = ?' : B + sup(m) + ' : ' + B + sup(m) + ' = ?';
    return {
      node: 'b52', kind: 'pangkatNol', prompt, visual: null, answer: 1,
      choices: susunZ(1, [{ v: 0, why: 'Pangkat nol tidak membuat hasilnya nol.' }, { v: bentuk ? a : m - m === 0 ? a : null, why: 'Bilangan pangkat nol bukan bilangan itu sendiri.' }, { v: -1, why: 'Hasil pangkat nol dari bilangan bukan nol selalu sama.' }, { v: bentuk ? null : a ** 2 <= 10000 ? a * a : null, why: 'Pembagian bilangan yang sama tidak menghasilkan kuadratnya.' }]),
      hints: ['Bilangan dibagi dirinya sendiri hasilnya selalu sama, asalkan bukan nol.', bentuk ? 'Ingat: ' + B + '⁵ : ' + B + '⁵ = ' + B + '⁰, karena 5 − 5 = 0.' : 'Pangkatnya dikurangi: ' + m + ' − ' + m + ' = 0.', 'Lihat kartu: pola pangkat yang makin kecil.', 'Pola: setiap pangkat turun satu, hasilnya dibagi ' + B + '. Lanjutkan sampai pangkat nol.', contohLain('Contoh: 12⁰ juga bernilai sama dengan 5⁰.')],
      hintVisual: { type: 'kartu', judul: 'Pola pangkat 2', kartu: [{ atas: '2³', bawah: 'bernilai 8' }, { atas: '2²', bawah: 'bernilai 4' }, { atas: '2¹', bawah: 'bernilai 2' }, { atas: '2⁰', bawah: 'bernilai ?' }] },
    };
  }
  if (r < 0.8) {
    const a = pick([2, 3, 10]), kali = Math.random() < 0.6, maksE = a === 2 ? 14 : a === 3 ? 9 : 6;
    let m = 0, n = 0, e = 0;
    do { m = ri(2, maksE); n = ri(1, maksE - 1); e = kali ? m + n : m - n; } while (e < 1 || e > maksE || (!kali && m <= n));
    const ans = a ** e;
    return {
      node: 'b52', kind: 'nilaiPangkat', prompt: a + sup(m) + (kali ? ' × ' : ' : ') + a + sup(n) + ' = ?', visual: null, answer: ans,
      choices: susunZ(ans, [{ v: kali && a ** (m * n) <= 10000000 ? a ** (m * n) : !kali && m % n === 0 ? a ** (m / n) : null, why: kali ? 'Pangkatnya dijumlahkan, bukan dikali.' : 'Pangkatnya dikurangi, bukan dibagi.' }, { v: a * e, why: a + sup(e) + ' berarti ' + a + ' dikali sendiri ' + e + ' kali, bukan ' + a + ' × ' + e + '.' }, { v: a ** (e + 1) <= 10000000 ? a ** (e + 1) : null, why: 'Hitung lagi pangkatnya.' }, { v: a ** (e - 1), why: 'Hitung lagi pangkatnya.' }]),
      hints: ['Sederhanakan dulu dengan sifat pangkat, baru hitung nilainya.', kali ? 'Pada perkalian, pangkatnya dijumlahkan.' : 'Pada pembagian, pangkatnya dikurangi.', 'Lihat kartu: daftar pangkat ' + a + '.', 'Pangkat barunya ' + m + (kali ? ' + ' : ' − ') + n + '. Hitung ' + a + ' pangkat itu.', contohLain('Contoh: 2⁷ : 2⁴ = 2³ = 8.')],
      hintVisual: { type: 'kartu', judul: 'Pangkat ' + a, kartu: [1, 2, 3, 4].map((k) => ({ atas: a + sup(k), bawah: 'bernilai ' + fmtN(a ** k) })) },
    };
  }
  const v = pick(['x', 'y', 'a', 'p']), m = ri(2, 6), n = ri(2, 6), koef = Math.random() < 0.5;
  const k1 = koef ? ri(2, 6) : 1, k2 = koef ? ri(2, 5) : 1, K = (k: number) => (k === 1 ? '' : String(k));
  const ans = K(k1 * k2) + v + sup(m + n);
  return {
    node: 'b52', kind: 'aljabarPangkat', prompt: 'Sederhanakan ' + K(k1) + v + sup(m) + ' × ' + K(k2) + v + sup(n) + '.', visual: null, answer: ans,
    choices: susunP({ v: ans, why: null }, [{ v: K(k1 * k2) + v + sup(m * n), why: 'Pangkatnya dijumlahkan, bukan dikali.' }, { v: koef ? K(k1 + k2) + v + sup(m + n) : '2' + v + sup(m + n), why: koef ? 'Koefisiennya dikali, bukan dijumlah.' : 'Tidak ada angka 2 di depan. Yang dijumlahkan hanya pangkatnya.' }, { v: K(k1 * k2) + v + sup(m + n + 1), why: 'Hitung lagi jumlah pangkatnya.' }, { v: koef ? K(k1 * k2) + v + sup(Math.max(m, n)) : v + sup(m * n + 1), why: 'Pangkat kedua suku dijumlahkan.' }]),
    hints: ['Kalikan angka dengan angka, lalu huruf berpangkat dengan huruf berpangkat.', v + sup(m) + ' × ' + v + sup(n) + ': pangkatnya dijumlahkan.', 'Lihat kartu: angka dan huruf dihitung terpisah.', (koef ? 'Hitung ' + k1 + ' × ' + k2 + ' dan ' : 'Hitung ') + m + ' + ' + n + '.', contohLain('Contoh: 3a² × 4a⁵ = 12a⁷.')],
    hintVisual: { type: 'kartu', judul: 'Hitung terpisah', kartu: [{ atas: koef ? k1 + ' × ' + k2 : 'tanpa angka', bawah: 'koefisien' }, { atas: v + sup(m) + ' × ' + v + sup(n), bawah: 'pangkat dijumlah' }] },
  };
}

// B53: persentase perubahan (naik, turun, persen perubahan)
const KONTEKS_NAIK = [
  { s: 'Harga sebuah tas', u: 'rupiah', rp: true, k: 'rupiah harga barunya' },
  { s: 'Tarif ojek ke sekolah', u: 'rupiah', rp: true, k: 'rupiah tarif barunya' },
  { s: 'Pengunjung museum bulan lalu', u: 'orang', rp: false, k: 'orang pengunjung bulan ini' },
  { s: 'Hasil panen padi tahun lalu', u: 'kg', rp: false, k: 'kg hasil panen tahun ini' },
  { s: 'Siswa yang ikut lomba tahun lalu', u: 'orang', rp: false, k: 'orang siswa yang ikut tahun ini' },
];
function genB53(): Soal {
  const r = Math.random();
  if (r < 0.45) {
    const K = pick(KONTEKS_NAIK), naik = Math.random() < 0.55, pct = pick([5, 10, 12, 15, 20, 25, 30, 40, 50]);
    const P = K.rp ? ri(2, 60) * 1000 : ri(4, 60) * 100, d = (P * pct) / 100, ans = naik ? P + d : P - d;
    const kataU = K.rp ? Rp(P) : fmtN(P) + ' ' + K.u;
    const prompt = K.s + ' ' + kataU + ', lalu ' + (naik ? (K.rp ? 'naik' : 'bertambah') : K.rp ? 'turun' : 'berkurang') + ' ' + pct + '%. Berapa ' + K.k + '?';
    const L = K.rp ? (v: number) => Rp(v) : (v: number) => fmtN(v);
    return {
      node: 'b53', kind: naik ? 'naikPersen' : 'turunPersen', prompt, visual: null, answer: ans,
      choices: susunZ(ans, [{ v: d, why: 'Itu besar perubahannya saja. ' + (naik ? 'Tambahkan' : 'Kurangkan') + ' pada nilai awal.' }, { v: naik ? P - d : P + d, why: (naik ? 'Naik' : 'Turun') + ' berarti ' + (naik ? 'ditambah' : 'dikurangi') + '.' }, { v: naik ? P + pct : P - pct, why: 'Persen tidak boleh langsung ditambahkan. Hitung dulu ' + pct + '% dari nilai awal.' }, { v: ifInt(naik ? P + 2 * d : P - 2 * d), why: 'Hitung lagi ' + pct + '% dari nilai awal.' }], 4, L),
      hints: [pct + '% berarti ' + pct + ' per 100 dari nilai awal.', 'Hitung dulu besar perubahannya: ' + pct + '% × ' + fmtN(P) + '.', 'Lihat batang: 100% adalah nilai awal.', naik ? 'Nilai akhir = 100% + ' + pct + '% dari nilai awal.' : 'Nilai akhir = 100% − ' + pct + '% dari nilai awal.', contohLain('Contoh: 40.000 naik 15%. 15% × 40.000 = 6.000, jadi 46.000.')],
      hintVisual: { type: 'batangPersen', awal: L(P), persen: pct, naik },
    };
  }
  if (r < 0.8) {
    const naik = Math.random() < 0.55, pct = pick([5, 10, 15, 20, 25, 30, 40, 50, 75].filter((x) => naik || x < 75)), O = ri(2, 30) * 20, N = naik ? O + (O * pct) / 100 : O - (O * pct) / 100;
    const ctx = pick([['Tinggi tanaman', 'cm'], ['Berat badan anak kucing', 'gram'], ['Jumlah anggota klub', 'orang'], ['Tabungan Dina', 'ribu rupiah']]);
    return {
      node: 'b53', kind: 'persenPerubahan', prompt: ctx[0] + ' berubah dari ' + fmtN(O) + ' ' + ctx[1] + ' menjadi ' + fmtN(N) + ' ' + ctx[1] + '. Berapa persen ' + (naik ? 'kenaikannya' : 'penurunannya') + '?', visual: null, answer: pct,
      choices: susunPersen(pct, [{ v: ifInt((Math.abs(N - O) * 100) / N), why: 'Persen perubahan dibandingkan dengan nilai awal, bukan nilai akhir.' }, { v: Math.abs(N - O), why: 'Itu selisihnya. Ubah menjadi persen dari nilai awal.' }, { v: ifInt((N * 100) / O), why: 'Itu nilai akhir dibanding nilai awal. Kurangi dengan 100% dulu.' }]),
      hints: ['Persen perubahan = selisih : nilai awal × 100%.', 'Hitung selisih ' + fmtN(N) + ' dan ' + fmtN(O) + ' dulu.', 'Lihat batang: nilai awal sama dengan 100%.', 'Bagi selisihnya dengan ' + fmtN(O) + ', lalu kalikan 100%.', contohLain('Contoh: dari 80 menjadi 100, selisihnya 20. 20 : 80 = 0,25 = 25%.')],
      hintVisual: { type: 'batangPersen', awal: fmtN(O) + ' ' + ctx[1], persen: 0, naik, akhir: fmtN(N) + ' ' + ctx[1] },
    };
  }
  const naik = Math.random() < 0.5, pct = pick([5, 10, 15, 20, 25, 30, 40, 60]), ans = des(naik ? 100 + pct : 100 - pct, 2);
  return {
    node: 'b53', kind: 'pengaliPersen', prompt: (naik ? 'Naik ' : 'Turun ') + pct + '% sama dengan nilai awal dikali …', visual: null, answer: ans,
    choices: susunS(ans, [{ v: des(pct, 2), why: 'Itu hanya bagian perubahannya. Nilai awalnya (100%) juga harus ikut.' }, { v: des(naik ? 100 - pct : 100 + pct, 2), why: naik ? 'Itu untuk turun ' + pct + '%.' : 'Itu untuk naik ' + pct + '%.' }, { v: String(pct), why: 'Persen harus diubah ke desimal dulu: bagi 100.' }, { v: pct === 5 ? (naik ? '1,5' : '0,5') : naik || pct < 50 ? des(naik ? 100 + 2 * pct : 100 - 2 * pct, 2) : null, why: pct === 5 ? '5% = 0,05, bukan 0,5.' : 'Ubah ' + pct + '% ke desimal dengan teliti.' }]),
    hints: ['Nilai awal sama dengan 100%.', naik ? 'Setelah naik, nilainya 100% + ' + pct + '%.' : 'Setelah turun, nilainya 100% − ' + pct + '%.', 'Lihat batang: panjang batang akhir dibanding batang awal.', 'Hitung persen akhirnya, lalu ubah ke desimal dengan membagi 100.', contohLain('Contoh: turun 15% berarti tersisa 85%, yaitu dikali 0,85.')],
    hintVisual: { type: 'batangPersen', awal: '100%', persen: pct, naik },
  };
}

// B54: literasi finansial, diskon, pajak, untung dan rugi
const BARANG_DISKON = ['Sepatu', 'Jaket', 'Tas sekolah', 'Sepeda', 'Kipas angin', 'Helm'];
function genB54(): Soal {
  const r = Math.random();
  if (r < 0.25) {
    const P = ri(5, 60) * 5000, pct = pick([10, 15, 20, 25, 30, 40, 50]), ans = (P * (100 - pct)) / 100, b = pick(BARANG_DISKON);
    return {
      node: 'b54', kind: 'diskon', prompt: b + ' seharga ' + Rp(P) + ' mendapat diskon ' + pct + '%. Berapa rupiah yang harus dibayar?', visual: null, answer: ans,
      choices: susunRp(ans, [{ v: (P * pct) / 100, why: 'Itu besar diskonnya. Kurangkan dari harga awal.' }, { v: P - pct, why: 'Diskon ' + pct + '% bukan dikurangi ' + pct + ' rupiah. Hitung ' + pct + '% dari harga.' }, { v: P + (P * pct) / 100, why: 'Diskon mengurangi harga, bukan menambah.' }]),
      hints: ['Diskon adalah potongan harga.', 'Hitung besar potongannya: ' + pct + '% × ' + Rp(P) + '.', 'Lihat batang: bagian yang dipotong.', 'Harga bayar = ' + (100 - pct) + '% dari ' + Rp(P) + '.', contohLain('Contoh: Rp80.000 diskon 25%. Potongannya Rp20.000, jadi bayar Rp60.000.')],
      hintVisual: { type: 'batangPersen', awal: Rp(P), persen: pct, naik: false },
    };
  }
  if (r < 0.42) {
    const P = ri(2, 30) * 20000, d1 = pick([10, 20, 25, 30, 50]), d2 = pick([10, 20]), ans = (P * (100 - d1) * (100 - d2)) / 10000;
    return {
      node: 'b54', kind: 'diskonGanda', prompt: 'Harga jaket ' + Rp(P) + '. Toko memberi diskon ' + d1 + '%, lalu diskon tambahan ' + d2 + '% dari harga setelah diskon pertama. Berapa rupiah harga akhirnya?', visual: null, answer: ans,
      choices: susunRp(ans, [{ v: (P * (100 - d1 - d2)) / 100, why: 'Diskon kedua dihitung dari harga setelah diskon pertama, jadi tidak boleh langsung dijumlah.' }, { v: (P * (100 - d1)) / 100, why: 'Itu baru diskon pertama. Diskon kedua belum dihitung.' }, { v: (P * (100 - d2)) / 100, why: 'Diskon pertama belum dihitung.' }]),
      hints: ['Kerjakan diskon satu per satu.', 'Hitung harga setelah diskon ' + d1 + '% dulu.', 'Lihat batang: diskon kedua memotong batang yang sudah lebih pendek.', 'Dari harga setelah diskon pertama, potong lagi ' + d2 + '%.', contohLain('Contoh: Rp100.000 diskon 20% menjadi Rp80.000, lalu diskon 10% lagi menjadi Rp72.000.')],
      hintVisual: { type: 'batangPersen', awal: Rp(P), persen: d1, naik: false },
    };
  }
  if (r < 0.58) {
    const P = ri(4, 40) * 10000, pct = pick([5, 10]), ans = (P * (100 + pct)) / 100, tempat = pick(['Makan di restoran', 'Menginap di penginapan', 'Memesan katering']);
    return {
      node: 'b54', kind: 'pajak', prompt: tempat + ' seharga ' + Rp(P) + ' ditambah pajak ' + pct + '%. Berapa rupiah yang harus dibayar?', visual: null, answer: ans,
      choices: susunRp(ans, [{ v: (P * pct) / 100, why: 'Itu besar pajaknya saja. Tambahkan pada harga.' }, { v: (P * (100 - pct)) / 100, why: 'Pajak menambah harga, bukan mengurangi.' }, { v: P + pct, why: 'Pajak ' + pct + '% bukan ' + pct + ' rupiah. Hitung ' + pct + '% dari harga.' }]),
      hints: ['Pajak ditambahkan pada harga.', 'Hitung besar pajaknya: ' + pct + '% × ' + Rp(P) + '.', 'Lihat batang: bagian tambahan di ujung.', 'Yang dibayar = ' + (100 + pct) + '% dari ' + Rp(P) + '.', contohLain('Contoh: Rp200.000 dengan pajak 10%. Pajaknya Rp20.000, jadi bayar Rp220.000.')],
      hintVisual: { type: 'batangPersen', awal: Rp(P), persen: pct, naik: true },
    };
  }
  if (r < 0.8) {
    const n = pick([10, 20, 25, 40, 50]), hb = ri(6, 20) * 1000, untung = Math.random() < 0.6, hj = untung ? hb + pick([1000, 2000, 3000, 500]) : hb - pick([500, 1000, 2000]);
    const beli = n * hb, jual = n * hj, ans = Math.abs(jual - beli), buah = pick(['jeruk', 'mangga', 'salak', 'tomat']);
    return {
      node: 'b54', kind: untung ? 'untungRp' : 'rugiRp', prompt: 'Pedagang membeli ' + n + ' kg ' + buah + ' seharga ' + Rp(beli) + ', lalu menjual semuanya ' + Rp(hj) + ' per kg. Berapa rupiah ' + (untung ? 'keuntungannya' : 'kerugiannya') + '?', visual: null, answer: ans,
      choices: susunRp(ans, [{ v: jual, why: 'Itu hasil penjualannya. Kurangi dengan modal.' }, { v: Math.abs(hj - beli / n), why: 'Itu ' + (untung ? 'keuntungan' : 'kerugian') + ' untuk 1 kg saja.' }, { v: Math.abs(hj * n - beli) + hj, why: 'Hitung lagi hasil penjualan ' + n + ' kg.' }]),
      hints: ['Modal = harga beli. Hasil penjualan = harga jual × banyak barang.', 'Hitung hasil penjualan: ' + n + ' × ' + Rp(hj) + '.', 'Lihat kartu: modal dan hasil penjualan.', 'Bandingkan hasil penjualan dengan ' + Rp(beli) + '. Selisihnya ' + (untung ? 'untung' : 'rugi') + '.', contohLain('Contoh: modal Rp100.000, terjual Rp130.000. Untungnya Rp30.000.')],
      hintVisual: { type: 'kartu', judul: 'Untung atau rugi', kartu: [{ atas: 'Modal', bawah: Rp(beli) }, { atas: 'Penjualan', bawah: n + ' × ' + Rp(hj) }] },
    };
  }
  const untung = Math.random() < 0.6, pct = pick(untung ? [10, 20, 25, 40, 50] : [10, 20, 25]), beli = ri(2, 40) * 5000, jual = (beli * (100 + (untung ? pct : -pct))) / 100;
  return {
    node: 'b54', kind: untung ? 'persenUntung' : 'persenRugi', prompt: 'Rina membeli barang bekas seharga ' + Rp(beli) + ' dan menjualnya ' + Rp(jual) + '. Berapa persen ' + (untung ? 'untungnya' : 'ruginya') + '?', visual: null, answer: pct,
    choices: susunPersen(pct, [{ v: ifInt((Math.abs(jual - beli) * 100) / jual), why: 'Persen untung atau rugi dibandingkan dengan harga beli, bukan harga jual.' }, { v: ifInt(Math.abs(jual - beli) / 1000), why: 'Itu selisihnya dalam ribuan rupiah, belum persen.' }, { v: ifInt((jual * 100) / beli), why: 'Itu harga jual dibanding harga beli. Kurangi 100% dulu.' }]),
    hints: ['Persen untung atau rugi = selisih : harga beli × 100%.', 'Hitung selisih harga jual dan harga beli.', 'Lihat batang: harga beli sama dengan 100%.', 'Bagi selisihnya dengan ' + Rp(beli) + ', lalu kalikan 100%.', contohLain('Contoh: beli Rp40.000, jual Rp50.000. Untung Rp10.000 : Rp40.000 = 25%.')],
    hintVisual: { type: 'batangPersen', awal: Rp(beli), persen: 0, naik: untung, akhir: Rp(jual) },
  };
}

// B55: literasi finansial, bunga tabungan, anggaran, cicilan
function genB55(): Soal {
  const r = Math.random();
  if (r < 0.45) {
    let M = 0, b = 0, n = 0;
    do { M = ri(2, 10) * 500000; b = pick([3, 4, 5, 6, 8, 9, 10, 12]); n = pick([3, 4, 6, 8, 9, 10, 12, 18, 24]); } while ((M * b * n) % 1200 !== 0 || M + (M * b * n) / 1200 > 10000000);
    const bunga = (M * b * n) / 1200, saldo = Math.random() < 0.45;
    const ans = saldo ? M + bunga : bunga;
    return {
      node: 'b55', kind: saldo ? 'saldoAkhir' : 'bungaTunggal', prompt: 'Kamu menabung ' + Rp(M) + ' di bank dengan bunga tunggal ' + b + '% per tahun. Berapa rupiah ' + (saldo ? 'saldo tabunganmu' : 'bunga yang kamu dapat') + ' setelah ' + n + ' bulan?', visual: null, answer: ans,
      choices: susunRp(ans, [{ v: saldo ? M + (M * b) / 100 : (M * b) / 100, why: 'Bunga ' + b + '% itu untuk satu tahun penuh (12 bulan). Hitung untuk ' + n + ' bulan.' }, { v: saldo ? bunga : M + bunga, why: saldo ? 'Itu bunganya saja. Saldo = tabungan awal + bunga.' : 'Itu saldo akhirnya. Yang ditanya bunganya saja.' }, { v: saldo ? M + (M * b * n) / 100 : (M * b * n) / 100, why: 'Bunga per tahun harus dibagi 12 dulu untuk mendapat bunga per bulan.' }]),
      hints: ['Bunga tunggal: bunga per tahun = ' + b + '% × tabungan awal.', 'Bunga per bulan = bunga per tahun : 12.', 'Lihat kartu: tabungan, bunga setahun, dan lama menabung.', 'Kalikan bunga per bulan dengan ' + n + (saldo ? ', lalu tambahkan pada ' + Rp(M) + '.' : '.'), contohLain('Contoh: Rp1.200.000 bunga 5% per tahun. Setahun Rp60.000, sebulan Rp5.000, 6 bulan Rp30.000.')],
      hintVisual: { type: 'kartu', judul: 'Bunga tunggal', kartu: [{ atas: Rp(M), bawah: 'tabungan awal' }, { atas: b + '% per tahun', bawah: '12 bulan' }, { atas: n + ' bulan', bawah: 'lama menabung' }] },
    };
  }
  if (r < 0.72) {
    const U = ri(4, 20) * 50000, p1 = pick([30, 35, 40, 45, 50]), p2 = pick([10, 15, 20, 25, 30]), sisa = 100 - p1 - p2, ans = (U * sisa) / 100;
    return {
      node: 'b55', kind: 'anggaran', prompt: 'Uang saku Rara ' + Rp(U) + ' sebulan: ' + p1 + '% untuk makan, ' + p2 + '% untuk transportasi, dan sisanya ditabung. Berapa rupiah yang ditabung setiap bulan?', visual: null, answer: ans,
      choices: susunRp(ans, [{ v: (U * (p1 + p2)) / 100, why: 'Itu uang untuk makan dan transportasi. Yang ditabung adalah sisanya.' }, { v: (U * p2) / 100, why: 'Itu uang transportasi.' }, { v: U - p1 - p2, why: 'Persen tidak boleh langsung dikurangkan dari rupiah. Hitung persen sisanya dulu.' }]),
      hints: ['Seluruh uang saku = 100%.', 'Persen yang ditabung = 100% − ' + p1 + '% − ' + p2 + '%.', 'Lihat diagram: bagian makan, transportasi, dan tabungan.', 'Hitung persen tabungan, lalu kalikan dengan ' + Rp(U) + '.', contohLain('Contoh: uang Rp500.000, makan 50%, transportasi 30%. Tabungan 20% = Rp100.000.')],
      hintVisual: { type: 'pie4', judul: 'Uang saku Rara', bagian: [{ label: 'Makan', persen: p1 }, { label: 'Transportasi', persen: p2 }, { label: 'Ditabung', persen: sisa }] },
    };
  }
  let H = 0, dp = 0, n = 0, c = 0;
  do { n = pick([3, 4, 5, 6, 10, 12]); dp = pick([10, 20, 25, 30, 40]); c = ri(1, 20) * 25000; H = (c * n * 100) / (100 - dp); } while (!Number.isInteger(H) || H % 1000 !== 0 || H > 9000000);
  const barang = pick(['ponsel', 'laptop', 'sepeda listrik', 'lemari es']);
  return {
    node: 'b55', kind: 'cicilan', prompt: 'Harga ' + barang + ' ' + Rp(H) + '. Uang muka ' + dp + '%, sisanya dicicil ' + n + ' kali sama besar tanpa bunga. Berapa rupiah setiap cicilan?', visual: null, answer: c,
    choices: susunRp(c, [{ v: ifInt(H / n), why: 'Uang muka belum dikurangi. Yang dicicil hanya sisanya.' }, { v: ifInt((H * dp) / 100 / n), why: 'Itu uang muka dibagi ' + n + '. Yang dicicil adalah sisanya.' }, { v: ifInt((H * (100 - dp)) / 100), why: 'Itu seluruh sisa harga. Bagi ' + n + ' kali.' }]),
    hints: ['Uang muka dibayar di awal. Sisanya dibagi rata.', 'Sisa yang dicicil = ' + (100 - dp) + '% dari ' + Rp(H) + '.', 'Lihat batang: uang muka dan sisa harga.', 'Hitung sisa harganya, lalu bagi ' + n + '.', contohLain('Contoh: harga Rp1.000.000, uang muka 20%. Sisa Rp800.000 dicicil 4 kali, jadi Rp200.000 sekali.')],
    hintVisual: { type: 'batangPersen', awal: Rp(H), persen: dp, naik: false },
  };
}

// B56: perbandingan berbalik nilai
const JENIS_PERB: [string, 'senilai' | 'berbalik'][] = [
  ['banyak pekerja dan lama pekerjaan selesai', 'berbalik'], ['banyak buku yang dibeli dan harga totalnya', 'senilai'], ['kecepatan kendaraan dan waktu tempuh', 'berbalik'],
  ['jarak tempuh mobil dan bensin yang dipakai', 'senilai'], ['banyak anak yang berbagi kue dan bagian setiap anak', 'berbalik'], ['banyak keran yang dibuka dan waktu mengisi bak', 'berbalik'],
  ['banyak kue yang dibuat dan tepung yang diperlukan', 'senilai'], ['lama menabung dengan setoran tetap dan jumlah tabungan', 'senilai'], ['banyak ayam dan lama persediaan pakan habis', 'berbalik'],
];
const LABEL_PERB = { senilai: 'Senilai: yang satu naik, yang lain ikut naik', berbalik: 'Berbalik nilai: yang satu naik, yang lain turun' };
function genB56(): Soal {
  if (Math.random() < 0.25) {
    const [teks, j] = pick(JENIS_PERB), lain = j === 'senilai' ? 'berbalik' : 'senilai';
    return {
      node: 'b56', kind: 'jenisPerbandingan', prompt: 'Hubungan antara ' + teks + ' termasuk perbandingan apa?', visual: null, answer: j,
      choices: [{ v: j, label: LABEL_PERB[j], why: null }, { v: lain, label: LABEL_PERB[lain], why: j === 'berbalik' ? 'Bayangkan nilai pertama dibuat dua kali lipat. Apakah nilai kedua ikut dua kali lipat, atau justru menjadi setengahnya?' : 'Kalau nilai pertama dua kali lipat, nilai kedua juga dua kali lipat.' }].sort(() => Math.random() - 0.5),
      hints: ['Bayangkan nilai pertama dibuat dua kali lipat.', 'Apa yang terjadi pada nilai kedua: ikut dua kali lipat, atau menjadi setengahnya?', 'Lihat kartu: dua cara nilai berubah bersama.', 'Pikirkan contoh nyata dengan bilangan kecil untuk ' + teks + '.', contohLain('Contoh: 2 orang mengecat pagar 6 hari, 4 orang cukup 3 hari. Itu berbalik nilai.')],
      hintVisual: { type: 'kartu', judul: 'Dua jenis perbandingan', kartu: [{ atas: '× 2 dan × 2', bawah: 'hasil bagi tetap' }, { atas: '× 2 dan : 2', bawah: 'hasil kali tetap' }] },
    };
  }
  const ctx = pick(['pekerja', 'kecepatan', 'pakan']);
  let a = 0, d = 0, b = 0;
  do {
    if (ctx === 'kecepatan') { a = pick([40, 50, 60, 70, 80, 90]); d = ri(2, 6); b = pick([30, 40, 45, 50, 60, 72, 75, 80, 90, 100, 120]); }
    else { a = ri(2, 12) * (ctx === 'pakan' ? 5 : 1); d = ri(4, 30); b = ri(2, 15) * (ctx === 'pakan' ? 5 : 1); }
  } while (a === b || (a * d) % b !== 0);
  const ans = (a * d) / b;
  const prompt = ctx === 'pekerja' ? 'Sebanyak ' + a + ' pekerja dapat menyelesaikan pagar dalam ' + d + ' hari. Jika dikerjakan ' + b + ' pekerja dengan kecepatan kerja yang sama, berapa hari pagar selesai?'
    : ctx === 'kecepatan' ? 'Dengan kecepatan ' + a + ' km per jam, perjalanan ke kota memakan waktu ' + d + ' jam. Berapa jam jika kecepatannya ' + b + ' km per jam?'
    : 'Persediaan pakan cukup untuk ' + a + ' ekor ayam selama ' + d + ' hari. Jika ayamnya ' + b + ' ekor, berapa hari pakan itu cukup?';
  const [n1, n2] = ctx === 'pekerja' ? ['pekerja', 'hari'] : ctx === 'kecepatan' ? ['km per jam', 'jam'] : ['ekor', 'hari'];
  return {
    node: 'b56', kind: 'balik' + ctx[0].toUpperCase() + ctx.slice(1), prompt, visual: null, answer: ans,
    choices: susunZ(ans, [{ v: ifInt((d * b) / a), why: 'Itu dihitung seperti perbandingan senilai. Di sini, jika yang satu bertambah, yang lain berkurang.' }, { v: a * d, why: 'Itu baru hasil kali ' + a + ' × ' + d + '. Bagi dengan ' + b + '.' }, { v: d + a - b > 0 ? d + a - b : null, why: 'Perubahannya dengan dikali dan dibagi, bukan ditambah atau dikurangi.' }]),
    hints: ['Jika ' + n1 + ' bertambah, ' + n2 + ' berkurang. Ini perbandingan berbalik nilai.', 'Pada perbandingan berbalik nilai, hasil kali kedua besaran selalu tetap.', 'Lihat kartu: hasil kali ' + a + ' × ' + d + ' tetap.', 'Hitung ' + a + ' × ' + d + ', lalu bagi dengan ' + b + '.', contohLain('Contoh: 4 orang 9 hari. 4 × 9 = 36, jadi 6 orang butuh 36 : 6 = 6 hari.')],
    hintVisual: { type: 'kartu', judul: 'Hasil kali tetap', kartu: [{ atas: a + ' ' + n1, bawah: d + ' ' + n2 }, { atas: b + ' ' + n1, bawah: '? ' + n2 }] },
  };
}

// Bonus Cambridge: pembulatan angka penting (8Np.02)
function genB5S(): Soal {
  if (Math.random() < 0.55) {
    let N = 0, ap = 0, ans = 0;
    do { N = ri(10000, 9999999); ap = ri(1, 3); const k = String(N).length - ap; ans = Math.round(N / 10 ** k) * 10 ** k; } while (ans === N || String(ans).length > String(N).length);
    const k = String(N).length - ap, bawah = Math.floor(N / 10 ** k) * 10 ** k;
    return {
      node: 'b5s', kind: 'apBesar', prompt: 'Bulatkan ' + fmtN(N) + ' sampai ' + ap + ' angka penting.', visual: null, answer: ans,
      choices: susunZ(ans, [{ v: bawah !== ans ? bawah : null, why: 'Angka sesudahnya 5 atau lebih, jadi angka terakhir dibulatkan ke atas.' }, { v: Math.round(N / 10 ** k), why: 'Nilai tempatnya harus tetap. Ganti angka yang dibuang dengan nol.' }, { v: Math.round(N / 10 ** (k - 1)) * 10 ** (k - 1), why: 'Itu ' + (ap + 1) + ' angka penting.' }, { v: ap > 1 ? Math.round(N / 10 ** (k + 1)) * 10 ** (k + 1) : null, why: 'Itu ' + (ap - 1) + ' angka penting.' }]),
      hints: ['Angka penting dihitung dari angka pertama yang bukan nol.', 'Ambil ' + ap + ' angka pertama, lalu lihat angka sesudahnya.', 'Lihat kartu: angka yang disimpan dan angka penentu.', 'Angka penentunya ' + String(N)[ap] + '. Kalau 5 atau lebih, bulatkan ke atas. Ganti sisanya dengan nol.', contohLain('Contoh: 38.472 sampai 2 angka penting menjadi 38.000.')],
      hintVisual: { type: 'kartu', judul: 'Angka penting', kartu: [{ atas: String(N).slice(0, ap), bawah: 'disimpan' }, { atas: String(N)[ap], bawah: 'angka penentu' }] },
    };
  }
  let D = 0, M = 0, ap = 0, p = 0, q = 0;
  do { D = ri(3, 6); M = ri(10, 10 ** (D - 1) - 1); ap = ri(1, 2); p = D - String(M).length + 1; const tempat = p + ap - 1; q = Math.round(M / 10 ** (D - tempat)); if (String(q).length > ap || tempat >= D) q = -1; } while (q < 0 || M % 10 === 0);
  const tempat = p + ap - 1, x = kecilL(M, -D), ans = dz(q, tempat);
  const potong = Math.floor(M / 10 ** (D - tempat)), dpSalah = Math.round(M / 10 ** (D - ap));
  return {
    node: 'b5s', kind: 'apKecil', prompt: 'Bulatkan ' + x + ' sampai ' + ap + ' angka penting.', visual: null, answer: ans,
    choices: susunS(ans, [{ v: potong !== q ? dz(potong, tempat) : null, why: 'Angka sesudahnya 5 atau lebih, jadi dibulatkan ke atas.' }, { v: dpSalah ? dz(dpSalah, ap) : null, why: 'Itu ' + ap + ' tempat desimal. Angka nol di depan tidak termasuk angka penting.' }, { v: tempat + 1 <= D ? dz(Math.round(M / 10 ** (D - tempat - 1)), tempat + 1) : null, why: 'Itu ' + (ap + 1) + ' angka penting.' }, { v: dz(q + 1, tempat), why: 'Periksa lagi angka penentunya.' }, { v: q > 1 ? dz(q - 1, tempat) : null, why: 'Periksa lagi angka penentunya.' }]),
    hints: ['Angka nol di depan, sebelum angka pertama yang bukan nol, tidak dihitung.', 'Mulai menghitung dari angka pertama yang bukan nol pada ' + x + '.', 'Lihat kartu: angka nol depan dan angka penting.', 'Simpan ' + ap + ' angka penting, lalu lihat angka sesudahnya untuk membulatkan.', contohLain('Contoh: 0,004627 sampai 2 angka penting menjadi 0,0046.')],
    hintVisual: { type: 'kartu', judul: 'Angka penting', kartu: [{ atas: '0,' + '0'.repeat(p - 1), bawah: 'nol depan, tidak dihitung' }, { atas: String(M).slice(0, ap), bawah: 'angka penting pertama' }] },
  };
}

// Bonus Cambridge: desimal berulang dan pecahan (8Nf.01)
/** Desimal n/d sampai k angka di belakang koma (dipotong): ulang(1, 3, 6) = "0,333333". */
export function ulang(n: number, d: number, k: number): string {
  let s = Math.floor(n / d) + ',', r = n % d;
  for (let i = 0; i < k; i++) { r *= 10; s += Math.floor(r / d); r %= d; }
  return s;
}
const BERULANG: [number, number][] = [[1, 3], [2, 3], [1, 6], [5, 6], [1, 9], [2, 9], [4, 9], [5, 9], [7, 9], [1, 11], [2, 11], [3, 11], [5, 11], [1, 7], [2, 7], [1, 12], [5, 12], [7, 12]];
const TERBATAS: [number, number][] = [[1, 4], [3, 8], [2, 5], [7, 20], [3, 4], [5, 8], [9, 25], [1, 8]];
const ulangL = (n: number, d: number) => ulang(n, d, d === 7 ? 12 : d === 11 ? 6 : 4) + '…';
function genB5D(): Soal {
  const r = Math.random();
  if (r < 0.4) {
    const [n, d] = pick(BERULANG), ans = n + '/' + d, lbl = ulangL(n, d), dua = ulang(n, d, 2).slice(2);
    const lain = shuffle(BERULANG.filter(([a, b]) => a !== n || b !== d)).sort((x, y) => Math.abs(x[0] / x[1] - n / d) - Math.abs(y[0] / y[1] - n / d));
    return {
      node: 'b5d', kind: 'berulangKePec', prompt: 'Desimal berulang ' + lbl + ' sama dengan pecahan …', visual: null, answer: ans,
      choices: susunS(ans, [{ v: pecI(+dua, 100), why: 'Itu ' + ulang(n, d, 2) + ' saja. Desimal berulang tidak pernah berhenti.' }, ...lain.slice(0, 3).map(([a, b]) => ({ v: a + '/' + b, why: 'Bagi ' + a + ' dengan ' + b + ': hasilnya ' + ulangL(a, b) + ', bukan ' + lbl + '.' }))]),
      hints: ['Ubah setiap pilihan menjadi desimal dengan membagi pembilang dengan penyebut.', 'Desimal berulang terjadi bila penyebut punya faktor prima selain 2 dan 5.', 'Lihat kartu: angka yang berulang.', 'Bagi pembilang dengan penyebut sampai pola angka ' + lbl.slice(2, 4) + ' muncul lagi.', contohLain('Contoh: 0,454545… = 5/11, karena 5 : 11 = 0,4545…')],
      hintVisual: { type: 'kartu', judul: 'Pola berulang', kartu: [{ atas: lbl, bawah: 'tidak berhenti' }, { atas: 'pembilang : penyebut', bawah: 'cara memeriksa' }] },
    };
  }
  if (r < 0.75) {
    const [n, d] = pick(BERULANG), ans = ulangL(n, d);
    const salah = shuffle(BERULANG.filter(([a, b]) => a / b !== n / d)).slice(0, 2).map(([a, b]) => ({ v: ulangL(a, b), why: 'Itu desimal dari ' + a + '/' + b + '.' }));
    return {
      node: 'b5d', kind: 'pecKeBerulang', prompt: 'Ubah ' + n + '/' + d + ' menjadi desimal.', visual: null, answer: ans,
      choices: susunP({ v: ans, why: null }, [{ v: '0,' + n + d, why: 'Pecahan bukan pembilang dan penyebut yang ditulis berdampingan. Bagi pembilang dengan penyebut.' }, ...salah]),
      hints: ['Pecahan berarti pembilang dibagi penyebut.', 'Bagi ' + n + ' dengan ' + d + ' dengan cara bersusun.', 'Lihat kartu: tulis sisa setiap langkah.', 'Kalau sisa pembagian muncul lagi, angka hasilnya mulai berulang.', contohLain('Contoh: 2/3 = 2 : 3 = 0,666…')],
      hintVisual: { type: 'kartu', judul: 'Pembagian bersusun', kartu: [{ atas: n + ' : ' + d, bawah: 'mulai dari 0,' }, { atas: 'sisa muncul lagi', bawah: 'angka berulang' }] },
    };
  }
  const [n, d] = pick(BERULANG), ans = n + '/' + d;
  return {
    node: 'b5d', kind: 'manaBerulang', prompt: 'Pecahan mana yang hasil desimalnya berulang (tidak berhenti)?', visual: null, answer: ans,
    choices: susunS(ans, shuffle(TERBATAS).slice(0, 3).map(([a, b]) => ({ v: a + '/' + b, why: a + '/' + b + ' = ' + des((a * 1000) / b, 3) + ', desimalnya berhenti.' }))),
    hints: ['Desimal berhenti bila penyebut (dalam bentuk paling sederhana) hanya punya faktor prima 2 dan 5.', 'Faktorkan setiap penyebut.', 'Lihat kartu: penyebut 2, 4, 5, 8, 10, 20, 25 selalu menghasilkan desimal berhenti.', 'Cari penyebut yang punya faktor 3, 7, atau 11.', contohLain('Contoh: 1/6 berulang karena 6 = 2 × 3, sedangkan 3/20 berhenti karena 20 = 2 × 2 × 5.')],
    hintVisual: { type: 'kartu', judul: 'Faktor penyebut', kartu: [{ atas: 'hanya 2 dan 5', bawah: 'desimal berhenti' }, { atas: 'ada faktor lain', bawah: 'desimal berulang' }] },
  };
}

// =====================================================================
// Zona Aljabar
// =====================================================================
/** Himpunan sebagai teks: {1, 2, 3}. */
export const himL = (xs: (number | string)[]) => '{' + xs.map((x) => (typeof x === 'number' ? Z(x) : x)).join(', ') + '}';
const LABEL_FUNGSI = { fungsi: 'Ya, ini fungsi', ganda: 'Bukan, ada anggota A dengan dua pasangan', kosong: 'Bukan, ada anggota A tanpa pasangan' };
const NAMA_A = [['Dina', 'Raka', 'Sari', 'Bima'], ['Ayah', 'Ibu', 'Kakak', 'Adik'], ['Ani', 'Budi', 'Citra', 'Dodi']];
// A51: relasi dan fungsi (diagram panah, domain, kodomain, range, pasangan berurutan)
function genA51(): Soal {
  const r = Math.random();
  if (r < 0.3) {
    const mode = pick(['fungsi', 'fungsi', 'ganda', 'kosong'] as const), A = pick(NAMA_A).slice(0, ri(3, 4)), B = pick([['Merah', 'Biru', 'Hijau'], ['Bakso', 'Soto', 'Nasi goreng', 'Mi ayam'], ['Futsal', 'Pramuka', 'Tari']]);
    const pasang: [number, number][] = A.map((_, i) => [i, ri(0, B.length - 1)]);
    const k = ri(0, A.length - 1);
    if (mode === 'ganda') { let j = 0; do { j = ri(0, B.length - 1); } while (j === pasang[k][1]); pasang.push([k, j]); }
    if (mode === 'kosong') pasang.splice(k, 1);
    return {
      node: 'a51', kind: 'fungsiAtau', prompt: 'Relasi "suka" dari himpunan A ke himpunan B digambar dengan diagram panah. Apakah relasi ini fungsi?', visual: { type: 'panah', a: A, b: B, pasang, na: 'A', nb: 'B' }, answer: mode,
      choices: (['fungsi', 'ganda', 'kosong'] as const).map((m) => ({ v: m, label: LABEL_FUNGSI[m], why: m === mode ? null : m === 'fungsi' ? 'Periksa lagi setiap anggota A: harus punya tepat satu panah.' : m === 'ganda' ? 'Tidak ada anggota A yang punya dua panah.' : 'Semua anggota A punya panah.' })),
      hints: ['Fungsi: setiap anggota A punya tepat satu pasangan di B.', 'Periksa anggota A satu per satu dan hitung panah yang keluar.', 'Lihat diagram: anggota B boleh mendapat banyak panah.', 'Apakah ada anggota A dengan nol panah atau dua panah?', contohLain('Contoh: kalau Rudi punya panah ke Merah dan ke Biru, relasinya bukan fungsi.')],
      hintVisual: { type: 'panah', a: A, b: B, pasang, na: 'A', nb: 'B' },
    };
  }
  if (r < 0.55) {
    const A = shuffle([1, 2, 3, 4, 5, 6]).slice(0, ri(3, 4)).sort((x, y) => x - y), a = ri(1, 3), b = ri(-1, 3), f = (x: number) => a * x + b;
    const img = [...new Set(A.map(f))].sort((x, y) => x - y), Bset = new Set(img);
    while (Bset.size < img.length + 2) Bset.add(ri(Math.max(0, Math.min(...img) - 2), Math.max(...img) + 2));
    const B = [...Bset].sort((x, y) => x - y), lebih = B.filter((x) => !img.includes(x));
    return {
      node: 'a51', kind: 'rangeFungsi', prompt: 'Diagram panah menunjukkan fungsi dari A ke B. Apa daerah hasil (range) fungsi ini?', visual: { type: 'panah', a: A.map(String), b: B.map(String), pasang: A.map((x, i) => [i, B.indexOf(f(x))] as [number, number]), na: 'A', nb: 'B' }, answer: himL(img),
      choices: susunP({ v: himL(img), why: null }, [{ v: himL(B), why: 'Itu daerah kawan (kodomain), yaitu seluruh anggota B.' }, { v: himL(A), why: 'Itu daerah asal (domain).' }, { v: himL([...img, lebih[0]].sort((x, y) => x - y)), why: lebih[0] + ' tidak mendapat panah, jadi tidak termasuk daerah hasil.' }]),
      hints: ['Daerah hasil adalah anggota B yang mendapat panah.', 'Anggota B yang tidak mendapat panah tidak termasuk daerah hasil.', 'Lihat diagram: ikuti setiap panah sampai ujungnya.', 'Tulis semua ujung panah, setiap bilangan cukup satu kali, urut dari yang terkecil.', contohLain('Contoh: kalau panah menuju 4, 6, dan 6, daerah hasilnya {4, 6}.')],
      hintVisual: { type: 'panah', a: A.map(String), b: B.map(String), pasang: A.map((x, i) => [i, B.indexOf(f(x))] as [number, number]), na: 'A', nb: 'B' },
    };
  }
  if (r < 0.8) {
    const D = shuffle([-2, -1, 0, 1, 2, 3, 4]).slice(0, 3).sort((x, y) => x - y), a = nonNol(-3, 3), b = nonNol(-5, 5), f = (x: number) => a * x + b;
    const L = (fn: (x: number) => [number, number]) => '{' + D.map((x) => koordL(...fn(x))).join(', ') + '}', ans = L((x) => [x, f(x)]);
    return {
      node: 'a51', kind: 'pasanganBerurutan', prompt: 'Fungsi f(x) = ' + lin(a, b) + ' dengan domain ' + himL(D) + '. Himpunan pasangan berurutannya adalah …', visual: null, answer: ans,
      choices: susunP({ v: ans, why: null }, [{ v: L((x) => [f(x), x]), why: 'Urutannya tertukar. Pasangan berurutan ditulis (x, f(x)).' }, { v: L((x) => [x, a * x]), why: 'Suku ' + (b > 0 ? '+ ' : '− ') + Math.abs(b) + ' belum dihitung.' }, { v: L((x) => [x, a * x - b]), why: 'Periksa tanda suku tetapnya.' }]),
      hints: ['Pasangan berurutan ditulis (x, f(x)).', 'Masukkan setiap anggota domain ke rumus f(x) = ' + lin(a, b) + '.', 'Lihat tabel: isi baris f(x) untuk setiap x.', 'Hitung f(' + Z(D[0]) + '), f(' + Z(D[1]) + '), dan f(' + Z(D[2]) + ').', contohLain('Contoh: f(x) = 2x + 1 dengan domain {0, 1} menjadi {(0, 1), (1, 3)}.')],
      hintVisual: { type: 'tabel5', baris: [['x', ...D.map(Z)], ['f(x)', '?', '?', '?']] },
    };
  }
  const A = pick(NAMA_A).slice(0, 3), B = ['7', '8', '9'], tanya = Math.random() < 0.5 ? 'A' : 'B', ans = tanya === 'A' ? 'domain' : 'kodomain';
  const pasang: [number, number][] = A.map((_, i) => [i, ri(0, 2)]);
  return {
    node: 'a51', kind: 'namaHimpunan', prompt: 'Pada fungsi dari A ke B ini, himpunan ' + tanya + ' disebut …', visual: { type: 'panah', a: A, b: B, pasang, na: 'A', nb: 'B' }, answer: ans,
    choices: [{ v: 'domain', label: 'Domain (daerah asal)', why: ans === 'domain' ? null : 'Panah berangkat dari A, jadi A adalah daerah asal.' }, { v: 'kodomain', label: 'Kodomain (daerah kawan)', why: ans === 'kodomain' ? null : 'Panah berangkat dari A. A tempat asal, bukan tempat tujuan.' }, { v: 'range', label: 'Range (daerah hasil)', why: 'Daerah hasil hanya anggota B yang mendapat panah, bukan seluruh himpunan.' }],
    hints: ['Fungsi memetakan anggota himpunan asal ke himpunan tujuan.', 'Panah berangkat dari himpunan asal dan menuju himpunan tujuan.', 'Lihat diagram: dari mana panah berangkat?', 'Himpunan ' + tanya + (tanya === 'A' ? ' adalah tempat panah berangkat.' : ' adalah seluruh himpunan tempat panah menuju, termasuk yang tidak terkena panah.'), contohLain('Contoh: fungsi dari P ke Q, maka Q seluruhnya disebut daerah kawan.')],
    hintVisual: { type: 'panah', a: A, b: B, pasang, na: 'A', nb: 'B' },
  };
}

// A52: nilai fungsi, tabel fungsi, dan rumus dari tabel
function genA52(): Soal {
  const r = Math.random();
  const a = nonNol(-5, 5), b = nonNol(-9, 9), f = (x: number) => a * x + b, rumus = 'f(x) = ' + lin(a, b);
  if (r < 0.3) {
    const x = nonNol(-6, 6), ans = f(x);
    return {
      node: 'a52', kind: 'nilaiF', prompt: 'Diketahui ' + rumus + '. Berapa f(' + Z(x) + ')?', visual: null, answer: ans,
      choices: susunZ(ans, [{ v: f(-x), why: 'Periksa tanda ' + Z(x) + ' saat dimasukkan ke rumus.' }, { v: a * x - b, why: 'Periksa tanda suku tetapnya.' }, { v: a + x + b, why: lin(a, 0) + ' berarti ' + a + ' dikali x, bukan ditambah.' }, { v: -ans, why: 'Tandanya terbalik.' }]),
      hints: ['f(' + Z(x) + ') berarti x diganti ' + Z(x) + '.', 'Tulis ' + Z(a) + ' × ' + par(x) + (b > 0 ? ' + ' : ' − ') + Math.abs(b) + '.', 'Lihat mesin: masukan melewati setiap langkah.', 'Hitung perkaliannya dulu, lalu ' + (b > 0 ? 'tambah ' : 'kurangi ') + Math.abs(b) + '.', contohLain('Contoh: f(x) = 3x − 4, f(−2) = 3 × (−2) − 4 = −10.')],
      hintVisual: { type: 'mesin', langkah: ['× ' + Z(a), (b > 0 ? '+ ' : '− ') + Math.abs(b)], masuk: Z(x), keluar: '?' },
    };
  }
  if (r < 0.55) {
    const p = nonNol(-7, 7), y = f(p);
    return {
      node: 'a52', kind: 'cariX', prompt: 'Diketahui ' + rumus + '. Jika f(p) = ' + Z(y) + ', berapa nilai p?', visual: null, answer: p,
      choices: susunZ(p, [{ v: Math.abs(f(y)) <= 100000 ? f(y) : null, why: 'Itu f(' + Z(y) + '). Yang dicari masukannya, bukan keluarannya.' }, { v: y - b, why: 'Itu baru ' + Z(a) + 'p. Bagi lagi dengan ' + Z(a) + '.' }, { v: ifInt((y + b) / a), why: 'Periksa tanda saat memindahkan ' + Z(b) + '.' }, { v: -p, why: 'Periksa tanda hasil pembagiannya.' }]),
      hints: ['Tulis persamaan dengan ' + lin(a, b, 'p') + ' di ruas kiri dan ' + Z(y) + ' di ruas kanan.', 'Kerjakan mundur dengan operasi kebalikan.', 'Lihat mesin terbalik: mulai dari keluaran.', (b > 0 ? 'Kurangi ' : 'Tambah ') + Math.abs(b) + ' dari kedua ruas, lalu bagi dengan ' + Z(a) + '.', contohLain('Contoh: 2p + 5 = 17, maka 2p = 12 dan p = 6.')],
      hintVisual: { type: 'mesin', langkah: [(b > 0 ? '− ' : '+ ') + Math.abs(b), ': ' + Z(a)], masuk: Z(y), keluar: '?' },
    };
  }
  if (r < 0.8) {
    const x0 = ri(-3, 1), xs = [0, 1, 2, 3].map((i) => x0 + i), k = ri(1, 3), ans = f(xs[k]);
    return {
      node: 'a52', kind: 'tabelF', prompt: 'Lengkapi tabel fungsi ' + rumus + '. Berapa nilai pada kotak bertanda tanya?', visual: { type: 'tabel5', baris: [['x', ...xs.map(Z)], ['f(x)', ...xs.map((x, i) => (i === k ? '?' : Z(f(x))))]] }, answer: ans,
      choices: susunZ(ans, [{ v: f(xs[k]) + a, why: 'Itu nilai untuk x sesudahnya.' }, { v: f(xs[k]) - a, why: 'Itu nilai untuk x sebelumnya.' }, { v: a * xs[k] - b, why: 'Periksa tanda suku tetapnya.' }, { v: xs[k] + b, why: 'x harus dikali ' + Z(a) + ' dulu.' }]),
      hints: ['Masukkan nilai x di atas kotak itu ke rumus.', 'Lihat nilai x di atas kotak bertanda tanya, yaitu ' + Z(xs[k]) + '.', 'Lihat tabel: setiap x bertambah 1, f(x) berubah ' + Z(a) + '.', 'Hitung ' + Z(a) + ' × ' + par(xs[k]) + (b > 0 ? ' + ' : ' − ') + Math.abs(b) + '.', contohLain('Contoh: f(x) = −2x + 1, untuk x = 3 nilainya −5.')],
      hintVisual: { type: 'tabel5', baris: [['x', ...xs.map(Z)], ['f(x)', ...xs.map((x, i) => (i === k ? '?' : Z(f(x))))], ['perubahan', '', ...xs.slice(1).map(() => (a > 0 ? '+' : '') + Z(a))]] },
    };
  }
  const x0 = ri(0, 2), xs = [0, 1, 2, 3].map((i) => x0 + i), a2 = nonNol(-4, 5), b2 = nonNol(-6, 8), g = (x: number) => a2 * x + b2, ans = 'f(x) = ' + lin(a2, b2);
  const cocokPertama = g(xs[0]) - xs[0];
  return {
    node: 'a52', kind: 'rumusTabel', prompt: 'Tabel ini menunjukkan sebuah fungsi linear. Rumus fungsinya adalah …', visual: { type: 'tabel5', baris: [['x', ...xs.map(Z)], ['f(x)', ...xs.map((x) => Z(g(x)))]] }, answer: ans,
    choices: susunP({ v: ans, why: null }, [{ v: a2 !== 1 ? 'f(x) = ' + lin(1, cocokPertama) : null, why: 'Rumus itu hanya cocok untuk x = ' + xs[0] + '. Periksa semua kolom.' }, { v: 'f(x) = ' + lin(a2, g(xs[0])), why: 'Itu memakai nilai f(' + xs[0] + ') sebagai suku tetap. Suku tetap adalah nilai f(0).' }, { v: 'f(x) = ' + lin(b2, a2), why: 'Koefisien x dan suku tetapnya tertukar.' }, { v: 'f(x) = ' + lin(-a2, b2), why: 'Periksa tanda perubahannya: f(x) ' + (a2 > 0 ? 'naik' : 'turun') + ' setiap x bertambah 1.' }, { v: 'f(x) = ' + lin(a2, b2 + 1), why: 'Masukkan satu nilai x dari tabel: hasilnya tidak cocok.' }]),
    hints: ['Fungsi linear: f(x) = ax + b.', 'a adalah perubahan f(x) setiap x bertambah 1.', 'Lihat tabel: hitung selisih nilai f(x) yang berdampingan.', 'Sesudah mendapat a, cari b dengan memasukkan satu pasangan x dan f(x).', contohLain('Contoh: x = 1, 2, 3 dan f(x) = 5, 8, 11. Naik 3, jadi a = 3, lalu 3 × 1 + b = 5, b = 2.')],
    hintVisual: { type: 'tabel5', baris: [['x', ...xs.map(Z)], ['f(x)', ...xs.map((x) => Z(g(x)))], ['selisih', '', '?', '?', '?']] },
  };
}

// A53: grafik fungsi linear, gradien, dan titik potong sumbu y
/** y = mx + c dengan m = p/q sebagai teks. */
export function garisL(p: number, q: number, c: number): string {
  const sk = q === 1 ? lin(p, c) : (p < 0 ? '−' : '') + Math.abs(p) + '/' + q + 'x' + (c ? (c > 0 ? ' + ' : ' − ') + Math.abs(c) : '');
  return 'y = ' + sk;
}
function genA53(): Soal {
  const r = Math.random(), M = 6;
  let p = 0, q = 1, c = 0;
  do { q = Math.random() < 0.3 ? 2 : 1; p = q === 2 ? pick([-1, 1, -3, 3]) : nonNol(-3, 3); c = ri(-4, 4); } while (q === 1 && Math.abs(p) > 3);
  const vis = { type: 'grafik5' as const, maks: M, garis: [{ p, q, c }] };
  if (r < 0.2) {
    const cc = c || 2, v2 = { ...vis, garis: [{ p, q, c: cc }] }, ans = koordL(0, cc), xi = (-cc * q) / p;
    return {
      node: 'a53', kind: 'potongY', prompt: 'Di titik mana garis ini memotong sumbu y?', visual: v2, answer: ans,
      choices: susunP({ v: ans, why: null }, [{ v: koordL(cc, 0), why: 'Itu titik di sumbu x. Pada sumbu y, nilai x selalu 0.' }, { v: koordL(0, -cc), why: 'Periksa apakah titik potongnya di atas atau di bawah titik asal.' }, { v: Number.isInteger(xi) && xi !== 0 ? koordL(xi, 0) : koordL(0, cc + 1), why: Number.isInteger(xi) && xi !== 0 ? 'Itu titik potong dengan sumbu x.' : 'Hitung lagi petak di sumbu y.' }]),
      hints: ['Sumbu y adalah garis tegak di tengah.', 'Setiap titik di sumbu y punya x = 0.', 'Lihat grafik: ikuti garis sampai menyentuh sumbu tegak.', 'Baca nilai y tempat garis menyentuh sumbu y, lalu tulis sebagai (0, y).', contohLain('Contoh: garis y = 2x − 3 memotong sumbu y di (0, −3).')],
      hintVisual: v2,
    };
  }
  if (r < 0.45) {
    const ans = pecI(p, q);
    return {
      node: 'a53', kind: 'gradienGrafik', prompt: 'Berapa gradien (kemiringan) garis ini?', visual: vis, answer: ans,
      choices: susunS(ans, [{ v: pecI(-p, q), why: p > 0 ? 'Garis naik dari kiri ke kanan, jadi gradiennya positif.' : 'Garis turun dari kiri ke kanan, jadi gradiennya negatif.' }, { v: pecI(q, p), why: 'Itu kebalikannya. Gradien = perubahan y : perubahan x.' }, { v: c !== 0 ? Z(c) : null, why: 'Itu titik potong sumbu y, bukan gradien.' }, { v: pecI(2 * p, q), why: 'Hitung lagi naik atau turunnya setiap 1 langkah ke kanan.' }]),
      hints: ['Gradien = perubahan y : perubahan x.', 'Pilih dua titik di garis yang tepat di titik potong garis petak.', 'Lihat grafik: dari satu titik, melangkah ke kanan lalu naik atau turun.', 'Hitung berapa petak naik atau turun setiap ' + (q === 1 ? 'satu' : 'dua') + ' petak ke kanan.', contohLain('Contoh: tiap 2 petak ke kanan garis turun 1 petak, gradiennya −1/2.')],
      hintVisual: { ...vis, titik: [{ x: 0, y: c }, Math.abs(c + p) <= M ? { x: q, y: c + p } : { x: -q, y: c - p }] },
    };
  }
  if (r < 0.65) {
    const pp = q === 1 ? p : p > 0 ? 1 : -1, cc = c || -1, v2 = { ...vis, garis: [{ p: pp, q: 1, c: cc }] }, ans = garisL(pp, 1, cc);
    return {
      node: 'a53', kind: 'persamaanGrafik', prompt: 'Persamaan garis ini adalah …', visual: v2, answer: ans,
      choices: susunP({ v: ans, why: null }, [{ v: garisL(pp, 1, -cc), why: 'Periksa titik potong sumbu y: di atas atau di bawah titik asal?' }, { v: garisL(-pp, 1, cc), why: 'Periksa arah garis: naik atau turun dari kiri ke kanan?' }, { v: cc !== pp && Math.abs(cc) <= 3 ? garisL(cc, 1, pp) : garisL(pp * 2, 1, cc), why: cc !== pp && Math.abs(cc) <= 3 ? 'Gradien dan titik potongnya tertukar.' : 'Hitung lagi gradiennya.' }]),
      hints: ['Persamaan garis lurus: y = mx + c.', 'm adalah gradien, c adalah titik potong dengan sumbu y.', 'Lihat grafik: baca titik potong sumbu y, lalu hitung naik atau turun setiap 1 langkah ke kanan.', 'Cari c dari titik potong sumbu y, lalu m dari perubahan y untuk 1 langkah ke kanan.', contohLain('Contoh: garis memotong sumbu y di (0, 4) dan turun 2 setiap 1 langkah ke kanan: y = −2x + 4.')],
      hintVisual: { ...v2, titik: [{ x: 0, y: cc }, Math.abs(cc + pp) <= M ? { x: 1, y: cc + pp } : { x: -1, y: cc - pp }] },
    };
  }
  if (r < 0.83) {
    const pp = nonNol(-6, 6), cc = nonNol(-9, 9), ans = Z(pp);
    return {
      node: 'a53', kind: 'gradienRumus', prompt: 'Berapa gradien garis ' + garisL(pp, 1, cc) + '?', visual: null, answer: ans,
      choices: susunS(ans, [{ v: Z(cc), why: 'Itu titik potong sumbu y.' }, { v: Z(-pp), why: 'Tanda gradiennya ikut koefisien x.' }, { v: pecI(1, pp), why: 'Itu kebalikannya.' }, { v: Z(2 * pp), why: 'Gradien adalah koefisien x apa adanya.' }]),
      hints: ['Pada y = mx + c, gradiennya m.', 'm adalah bilangan yang dikali dengan x.', 'Lihat kartu: bagian-bagian persamaan garis.', 'Lihat koefisien x pada ' + garisL(pp, 1, cc) + ', termasuk tandanya.', contohLain('Contoh: y = −4x + 7 punya gradien −4.')],
      hintVisual: { type: 'kartu', judul: 'y = mx + c', kartu: [{ atas: 'm', bawah: 'gradien, dikali x' }, { atas: 'c', bawah: 'titik potong sumbu y' }] },
    };
  }
  const pp = nonNol(-3, 3), cc = ri(-5, 5), x = nonNol(-3, 3), y = pp * x + cc, ans = koordL(x, y), on = (t: number[]) => t[1] === pp * t[0] + cc;
  const cands = [[y, x], [x, y + 1], [x + 1, y], [-x, y]].filter((t) => !on(t)).map((t) => ({ v: koordL(t[0], t[1]), why: 'Masukkan x = ' + Z(t[0]) + ' ke persamaan: y harus ' + Z(pp * t[0] + cc) + ', bukan ' + Z(t[1]) + '.' }));
  return {
    node: 'a53', kind: 'titikPadaGaris', prompt: 'Titik mana yang terletak pada garis ' + garisL(pp, 1, cc) + '?', visual: null, answer: ans,
    choices: susunP({ v: ans, why: null }, cands),
    hints: ['Titik (x, y) ada di garis bila nilai x dan y-nya memenuhi persamaan.', 'Untuk setiap pilihan, masukkan x ke persamaan.', 'Lihat grafik garisnya.', 'Bandingkan y hasil hitungan dengan y pada pilihan.', contohLain('Contoh: (2, 5) ada di y = 3x − 1, karena 3 × 2 − 1 = 5.')],
    hintVisual: { type: 'grafik5', maks: M, garis: [{ p: pp, q: 1, c: cc }] },
  };
}

// A54: fungsi linear dan tak linear
const LABEL_JENIS = { linear: 'Linear: perubahannya selalu sama', tak: 'Tak linear: perubahannya berubah-ubah' };
export const kuadL = (A: number, B: number, v = 'x') => (A === 1 ? '' : A === -1 ? '−' : Z(A)) + v + '²' + (B ? (B > 0 ? ' + ' : ' − ') + Math.abs(B) : '');
function genA54(): Soal {
  const r = Math.random();
  if (r < 0.3) {
    const x0 = ri(0, 1), xs = [0, 1, 2, 3, 4].map((i) => x0 + i), jenis = pick(['linear', 'tak', 'tak'] as const);
    const a = nonNol(-4, 5), b = ri(-5, 5), k = ri(1, 3), f = jenis === 'linear' ? (x: number) => a * x + b : pick([(x: number) => x * x + b, (x: number) => k * 2 ** x, (x: number) => x * x - 2 * x]);
    const ys = xs.map(f), selisih = ys.slice(1).map((y, i) => y - ys[i]), ans = new Set(selisih).size === 1 ? 'linear' : 'tak';
    return {
      node: 'a54', kind: 'jenisTabel', prompt: 'Apakah fungsi pada tabel ini linear?', visual: { type: 'tabel5', baris: [['x', ...xs.map(Z)], ['y', ...ys.map(Z)]] }, answer: ans,
      choices: (['linear', 'tak'] as const).map((j) => ({ v: j, label: LABEL_JENIS[j], why: j === ans ? null : j === 'linear' ? 'Hitung selisih y berturut-turut. Selisihnya tidak selalu sama.' : 'Selisih y berturut-turut selalu sama.' })),
      hints: ['Pada fungsi linear, setiap x bertambah 1, y berubah sama besar.', 'Hitung selisih dua nilai y yang berdampingan.', 'Lihat tabel: baris selisih diisi satu per satu.', 'Bandingkan semua selisihnya. Semuanya sama atau tidak?', contohLain('Contoh: y = 1, 4, 9, 16 punya selisih 3, 5, 7. Selisihnya berubah.')],
      hintVisual: { type: 'tabel5', baris: [['x', ...xs.map(Z)], ['y', ...ys.map(Z)], ['selisih', '', '?', '?', '?', '?']] },
    };
  }
  if (r < 0.55) {
    const cariLinear = Math.random() < 0.6, a = nonNol(-5, 5), b = nonNol(-6, 6);
    const lin1 = 'y = ' + lin(a, b), tak = shuffle(['y = ' + kuadL(1, b), 'y = ' + Z(Math.abs(a) + 1) + '/x', 'y = 2ˣ', 'y = ' + kuadL(-2, 3)]);
    const linLain = shuffle(['y = ' + lin(-a, b + 1), 'y = ' + lin(Math.abs(b), -Math.abs(a)), 'y = ' + lin(a + 7, 0)]);
    const ans = cariLinear ? lin1 : tak[0];
    const salah = cariLinear ? tak.slice(0, 3).map((t) => ({ v: t, why: t.includes('²') ? 'Ada x², grafiknya melengkung.' : t.includes('/x') ? 'x ada di penyebut, grafiknya melengkung.' : 'x menjadi pangkat, grafiknya melengkung.' }))
      : linLain.map((t) => ({ v: t, why: 'Ini berbentuk y = mx + c, jadi linear.' }));
    return {
      node: 'a54', kind: cariLinear ? 'manaLinear' : 'manaTakLinear', prompt: 'Fungsi mana yang ' + (cariLinear ? 'linear' : 'tidak linear') + '?', visual: null, answer: ans,
      choices: susunP({ v: ans, why: null }, salah),
      hints: ['Fungsi linear berbentuk y = mx + c, grafiknya garis lurus.', 'x pada fungsi linear hanya berpangkat 1, tidak di penyebut, dan tidak menjadi pangkat.', 'Lihat kartu: ciri fungsi tak linear.', 'Periksa setiap pilihan: apakah ada x², x di penyebut, atau x sebagai pangkat?', contohLain('Contoh: y = 5 − 2x linear, sedangkan y = x² − 2 tidak linear.')],
      hintVisual: { type: 'kartu', judul: 'Ciri tak linear', kartu: [{ atas: 'x²', bawah: 'kuadrat' }, { atas: 'a/x', bawah: 'x di penyebut' }, { atas: '2ˣ', bawah: 'x sebagai pangkat' }] },
    };
  }
  if (r < 0.75) {
    const lurus = Math.random() < 0.45, jenis = pick(['parabola', 'eksponen', 'parabolaTerbalik'] as const);
    const kurva: Titik[] = [];
    if (!lurus) for (let x = -6; x <= 6; x += 0.25) { const y = jenis === 'parabola' ? x * x / 3 - 4 : jenis === 'eksponen' ? 2 ** x / 4 - 2 : 4 - x * x / 2; if (Math.abs(y) <= 6.5) kurva.push([x, Math.round(y * 100) / 100]); }
    const vis = lurus ? { type: 'grafik5' as const, maks: 6, garis: [{ p: nonNol(-2, 2), q: 1, c: ri(-3, 3) }] } : { type: 'grafik5' as const, maks: 6, kurva };
    const ans = lurus ? 'linear' : 'tak';
    return {
      node: 'a54', kind: 'jenisGrafik', prompt: 'Apakah grafik ini menunjukkan fungsi linear?', visual: vis, answer: ans,
      choices: [{ v: 'linear', label: 'Linear: grafiknya garis lurus', why: ans === 'linear' ? null : 'Grafiknya melengkung.' }, { v: 'tak', label: 'Tak linear: grafiknya melengkung', why: ans === 'tak' ? null : 'Grafiknya tidak melengkung.' }],
      hints: ['Grafik fungsi linear selalu berupa garis lurus.', 'Taruh penggaris di sepanjang grafik. Apakah semua titiknya menempel?', 'Lihat grafik dengan teliti dari kiri ke kanan.', 'Periksa kemiringannya: tetap sama sepanjang grafik atau berubah?', contohLain('Contoh: grafik y = x² seperti huruf U, jadi tidak linear.')],
      hintVisual: vis,
    };
  }
  const A = pick([1, 1, 2, -1]), B = nonNol(-6, 6), x = nonNol(-4, 4), ans = A * x * x + B;
  return {
    node: 'a54', kind: 'nilaiKuadrat', prompt: 'Diketahui f(x) = ' + kuadL(A, B) + '. Berapa f(' + Z(x) + ')?', visual: null, answer: ans,
    choices: susunZ(ans, [{ v: x < 0 ? -A * x * x + B : null, why: '(' + Z(x) + ')² = ' + Z(x * x) + ', hasilnya positif.' }, { v: A * 2 * x + B, why: 'x² berarti x × x, bukan 2 × x.' }, { v: A * x * x - B, why: 'Periksa tanda suku tetapnya.' }, { v: (A * x) ** 2 + B !== ans ? (A * x) ** 2 + B : null, why: 'Kuadratkan x dulu, baru kalikan dengan ' + Z(A) + '.' }]),
    hints: ['Ganti x dengan ' + Z(x) + '.', 'Hitung pangkatnya lebih dulu: ' + par(x) + '² berarti ' + par(x) + ' × ' + par(x) + '.', 'Lihat mesin: kuadrat dulu, lalu kali, lalu tambah.', 'Hitung ' + par(x) + '²' + (A !== 1 ? ', kalikan ' + Z(A) : '') + ', lalu ' + (B > 0 ? 'tambah ' : 'kurangi ') + Math.abs(B) + '.', contohLain('Contoh: f(x) = x² − 5, f(−3) = 9 − 5 = 4.')],
    hintVisual: { type: 'mesin', langkah: ['kuadrat', ...(A !== 1 ? ['× ' + Z(A)] : []), (B > 0 ? '+ ' : '− ') + Math.abs(B)], masuk: Z(x), keluar: '?' },
  };
}

// A55: pertidaksamaan linear satu variabel
const BALIK: Record<string, string> = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' };
const KETAT: Record<string, string> = { '<': '≤', '≤': '<', '>': '≥', '≥': '>' };
export const memenuhi = (v: number, t: string, c: number) => (t === '<' ? v < c : t === '>' ? v > c : t === '≤' ? v <= c : v >= c);
function genA55(): Soal {
  const r = Math.random(), T = pick(['<', '>', '≤', '≥']);
  if (r < 0.3) {
    let a = 0; do { a = nonNol(-5, 5); } while (Math.abs(a) < 2);
    const x0 = ri(-6, 8), b = nonNol(-9, 9), c = a * x0 + b, tA = a < 0 ? BALIK[T] : T, ans = 'x ' + tA + ' ' + Z(x0);
    return {
      node: 'a55', kind: 'selesaikanPtd', prompt: 'Selesaikan: ' + lin(a, b) + ' ' + T + ' ' + Z(c), visual: null, answer: ans,
      choices: susunP({ v: ans, why: null }, [{ v: 'x ' + BALIK[tA] + ' ' + Z(x0), why: a < 0 ? 'Saat kedua ruas dibagi bilangan negatif, tanda pertidaksamaan harus dibalik.' : 'Dibagi bilangan positif, tandanya tidak dibalik.' }, { v: x0 ? 'x ' + tA + ' ' + Z(-x0) : 'x ' + tA + ' ' + Z(1), why: 'Periksa tanda bilangannya saat membagi.' }, { v: 'x ' + KETAT[tA] + ' ' + Z(x0), why: 'Tanda "' + tA + '" tidak boleh berubah menjadi "' + KETAT[tA] + '".' }, { v: Number.isInteger((c + b) / a) && (c + b) / a !== x0 ? 'x ' + tA + ' ' + Z((c + b) / a) : null, why: 'Periksa operasi kebalikan untuk ' + Z(b) + '.' }]),
      hints: ['Selesaikan seperti persamaan, tetapi perhatikan tandanya.', (b > 0 ? 'Kurangi ' : 'Tambah ') + Math.abs(b) + ' pada kedua ruas, lalu bagi dengan ' + Z(a) + '.', 'Lihat kartu: kapan tanda pertidaksamaan dibalik.', a < 0 ? 'Kamu membagi dengan bilangan negatif. Apa yang terjadi pada tandanya?' : 'Kamu membagi dengan bilangan positif. Tandanya tetap.', contohLain('Contoh: −3x + 2 ≥ 11, maka −3x ≥ 9, jadi x ≤ −3.')],
      hintVisual: { type: 'kartu', judul: 'Tanda pertidaksamaan', kartu: [{ atas: 'tambah, kurang', bawah: 'tanda tetap' }, { atas: 'kali, bagi positif', bawah: 'tanda tetap' }, { atas: 'kali, bagi negatif', bawah: 'tanda dibalik' }] },
    };
  }
  if (r < 0.5) {
    const v = ri(-5, 5), lo = Math.max(-10, v - 6), hi = lo + 12, ans = 'x ' + T + ' ' + Z(v);
    return {
      node: 'a55', kind: 'garisPtd', prompt: 'Pertidaksamaan mana yang ditunjukkan garis bilangan ini?', visual: { type: 'garisPtd', lo, hi, v, tanda: T }, answer: ans,
      choices: susunP({ v: ans, why: null }, ['<', '>', '≤', '≥'].filter((t) => t !== T).map((t) => ({ v: 'x ' + t + ' ' + Z(v), why: KETAT[T] === t ? (T === '<' || T === '>' ? 'Bulatannya kosong, jadi ' + Z(v) + ' tidak ikut.' : 'Bulatannya penuh, jadi ' + Z(v) + ' ikut.') : 'Lihat arah panahnya: ke kiri berarti lebih kecil, ke kanan berarti lebih besar.' }))),
      hints: ['Bulatan penuh berarti bilangan itu ikut. Bulatan kosong berarti tidak ikut.', 'Panah ke kanan berarti lebih besar, panah ke kiri berarti lebih kecil.', 'Lihat garis bilangan: bulatannya dan arah panahnya.', 'Periksa dua hal di titik ' + Z(v) + ': bulatan penuh atau kosong, lalu arah panah.', contohLain('Contoh: bulatan kosong di 3 dengan panah ke kiri berarti x < 3.')],
      hintVisual: { type: 'garisPtd', lo, hi, v, tanda: T },
    };
  }
  if (r < 0.7) {
    const terkecil = Math.random() < 0.5, t = terkecil ? pick(['>', '≥']) : pick(['<', '≤']), a = ri(2, 5), b = nonNol(-9, 9), c = ri(-15, 25), batas = (c - b) / a;
    const ans = (terkecil ? (t === '>' ? Math.floor(batas) + 1 : Math.ceil(batas)) : t === '<' ? Math.ceil(batas) - 1 : Math.floor(batas)) || 0;
    return {
      node: 'a55', kind: terkecil ? 'bulatTerkecil' : 'bulatTerbesar', prompt: 'Bilangan bulat ' + (terkecil ? 'terkecil' : 'terbesar') + ' yang memenuhi ' + lin(a, b) + ' ' + t + ' ' + Z(c) + ' adalah …', visual: null, answer: ans,
      choices: susunZ(ans, [{ v: terkecil ? ans - 1 : ans + 1, why: 'Masukkan bilangan itu ke pertidaksamaan: hasilnya tidak memenuhi.' }, { v: terkecil ? ans + 1 : ans - 1, why: 'Bilangan itu memenuhi, tetapi ada bilangan bulat yang lebih ' + (terkecil ? 'kecil' : 'besar') + ' yang juga memenuhi.' }, { v: ifInt(c - b) !== null && c - b !== ans ? c - b : null, why: 'Bagi juga dengan ' + a + '.' }]),
      hints: ['Selesaikan pertidaksamaannya dulu sampai x sendirian.', (b > 0 ? 'Kurangi ' : 'Tambah ') + Math.abs(b) + ', lalu bagi dengan ' + a + '.', 'Lihat garis bilangan: batasnya bisa berupa pecahan.', 'Cari bilangan bulat ' + (terkecil ? 'pertama di sebelah kanan' : 'terakhir di sebelah kiri') + ' batas itu, lalu periksa tanda ' + t + '.', contohLain('Contoh: 2x + 1 > 8, maka x > 3,5. Bilangan bulat terkecilnya 4.')],
      hintVisual: { type: 'kartu', judul: 'Selesaikan dulu', kartu: [{ atas: lin(a, b) + ' ' + t + ' ' + Z(c), bawah: 'soal' }, { atas: 'x ' + t + ' …', bawah: 'batasnya boleh pecahan' }] },
    };
  }
  if (r < 0.85) {
    const B = pick([3000, 4000, 5000, 6000]), p = pick([1500, 2000, 2500, 3000]), U = ri(4, 12) * 5000;
    if (U <= B + p) return genA55();
    const ans = Math.floor((U - B) / p), kend = pick(['ojek', 'becak motor', 'taksi daring']);
    return {
      node: 'a55', kind: 'ceritaPtd', prompt: 'Tarif ' + kend + ' ' + Rp(B) + ' ditambah ' + Rp(p) + ' per km. Uangmu ' + Rp(U) + '. Paling jauh berapa km (bilangan bulat) yang bisa kamu tempuh?', visual: null, answer: ans,
      choices: susunZ(ans, [{ v: Math.floor(U / p) !== ans ? Math.floor(U / p) : null, why: 'Biaya awal ' + Rp(B) + ' belum dihitung.' }, { v: Math.ceil((U - B) / p) !== ans ? Math.ceil((U - B) / p) : ans + 1, why: 'Dengan jarak itu, biayanya lebih dari ' + Rp(U) + '.' }, { v: ans - 1, why: 'Masih cukup uang untuk 1 km lagi.' }]),
      hints: ['Biaya untuk x km: ' + Rp(B) + ' + ' + Rp(p) + ' × x.', 'Biayanya harus kurang dari atau sama dengan ' + Rp(U) + '.', 'Lihat kartu: tulis pertidaksamaannya.', 'Selesaikan ' + fmtN(B) + ' + ' + fmtN(p) + 'x ≤ ' + fmtN(U) + ', lalu ambil bilangan bulat terbesar.', contohLain('Contoh: Rp4.000 + Rp3.000x ≤ Rp20.000, maka x ≤ 5,33, jadi paling jauh 5 km.')],
      hintVisual: { type: 'kartu', judul: 'Pertidaksamaan biaya', kartu: [{ atas: fmtN(B) + ' + ' + fmtN(p) + 'x', bawah: 'biaya x km' }, { atas: '≤ ' + fmtN(U), bawah: 'uang yang ada' }] },
    };
  }
  let a = 0; do { a = nonNol(-4, 4); } while (Math.abs(a) < 1);
  const b = nonNol(-8, 8), c = ri(-10, 10), cands = shuffle(Array.from({ length: 21 }, (_, i) => i - 10));
  const ok = cands.filter((v) => memenuhi(a * v + b, T, c)), tidak = cands.filter((v) => !memenuhi(a * v + b, T, c));
  if (!ok.length || tidak.length < 3) return genA55();
  const ans = ok[0];
  return {
    node: 'a55', kind: 'ujiPtd', prompt: 'Nilai x manakah yang memenuhi ' + lin(a, b) + ' ' + T + ' ' + Z(c) + '?', visual: null, answer: ans,
    choices: susunZ(ans, tidak.slice(0, 3).map((v) => ({ v, why: 'Untuk x = ' + Z(v) + ', ruas kiri bernilai ' + Z(a * v + b) + ', dan itu tidak ' + T + ' ' + Z(c) + '.' }))),
    bahas: 'Untuk x = ' + Z(ans) + ', ruas kiri bernilai ' + Z(a * ans + b) + ', dan ' + Z(a * ans + b) + ' ' + T + ' ' + Z(c) + ' itu benar. Pertidaksamaan punya banyak penyelesaian, dan di pilihan ini hanya ' + Z(ans) + ' yang memenuhi.',
    hints: ['Pertidaksamaan punya banyak penyelesaian. Kita cukup mencari satu pilihan yang membuatnya benar.', 'Masukkan setiap pilihan ke ruas kiri, lalu bandingkan dengan ' + Z(c) + '.', 'Lihat kartu: cek satu per satu.', 'Hitung ' + lin(a, b) + ' untuk setiap pilihan.', contohLain('Contoh: x = 4 memenuhi 2x − 1 > 5, karena 2 × 4 − 1 = 7 dan 7 > 5.')],
    hintVisual: { type: 'kartu', judul: 'Cek pilihan', kartu: [{ atas: lin(a, b), bawah: 'ruas kiri' }, { atas: T + ' ' + Z(c), bawah: 'syaratnya' }] },
  };
}

// Bonus Cambridge: menjabarkan dan memfaktorkan (8Ae.03)
function genA5F(): Soal {
  const r = Math.random();
  if (r < 0.35) {
    let g = 0, p = 0, q = 0;
    do { g = ri(2, 9); p = ri(1, 7); q = nonNol(-9, 9); } while (fpb(p, Math.abs(q)) !== 1);
    const ans = g + '(' + lin(p, q) + ')', h = [2, 3].find((d) => g % d === 0 && d < g);
    return {
      node: 'a5f', kind: 'faktorkan', prompt: 'Faktorkan sepenuhnya: ' + lin(g * p, g * q), visual: null, answer: ans,
      choices: susunP({ v: ans, why: null }, [{ v: h ? h + '(' + lin((g * p) / h, (g * q) / h) + ')' : null, why: 'Masih bisa difaktorkan lagi. Pakai FPB dari kedua koefisien.' }, { v: g + '(' + lin(p, g * q) + ')', why: 'Kedua suku harus dibagi ' + g + '.' }, { v: g + '(' + lin(p, -q) + ')', why: 'Periksa tanda suku kedua.' }, { v: g * p + '(' + lin(1, g * q) + ')', why: 'Jabarkan lagi: hasilnya tidak sama dengan soal.' }]),
      hints: ['Memfaktorkan berarti menulis sebagai perkalian.', 'Cari FPB dari ' + g * p + ' dan ' + Math.abs(g * q) + '.', 'Lihat kartu: bagi setiap suku dengan FPB.', 'Tulis FPB di depan kurung, lalu isi kurung dengan hasil bagi setiap suku.', contohLain('Contoh: 12x − 18 = 6(2x − 3).')],
      hintVisual: { type: 'kartu', judul: 'Bagi dengan FPB', kartu: [{ atas: Z(g * p) + 'x', bawah: 'suku pertama' }, { atas: Z(g * q), bawah: 'suku kedua' }] },
    };
  }
  if (r < 0.65) {
    let k = 0; do { k = nonNol(-6, 6); } while (Math.abs(k) < 2);
    const p = ri(1, 6), q = nonNol(-9, 9), ans = lin(k * p, k * q);
    return {
      node: 'a5f', kind: 'jabarkan', prompt: 'Jabarkan: ' + Z(k) + '(' + lin(p, q) + ')', visual: null, answer: ans,
      choices: susunP({ v: ans, why: null }, [{ v: lin(k * p, q), why: 'Suku kedua juga harus dikali ' + k + '.' }, { v: lin(k * p, -k * q), why: 'Periksa tanda: ' + par(k) + ' × ' + par(q) + '.' }, { v: lin(k + p, k + q), why: 'Itu dijumlah. Setiap suku dikali ' + k + '.' }, { v: lin(-k * p, k * q), why: 'Periksa tanda suku pertama.' }]),
      hints: ['Kalikan bilangan di luar kurung dengan setiap suku di dalam kurung.', 'Ada dua suku di dalam kurung: ' + lin(p, 0) + ' dan ' + Z(q) + '.', 'Lihat kartu: dua perkalian.', 'Hitung ' + par(k) + ' × ' + lin(p, 0) + ' dan ' + par(k) + ' × ' + par(q) + '.', contohLain('Contoh: −3(2x − 5) = −6x + 15.')],
      hintVisual: { type: 'kartu', judul: 'Kali setiap suku', kartu: [{ atas: par(k) + ' × ' + lin(p, 0), bawah: 'suku pertama' }, { atas: par(k) + ' × ' + par(q), bawah: 'suku kedua' }] },
    };
  }
  if (r < 0.85) {
    const v = pick(['x', 'a', 'y']), g = ri(1, 5), q = nonNol(-9, 9);
    const soal = (g === 1 ? '' : g) + v + '² ' + (g * q > 0 ? '+ ' : '− ') + Math.abs(g * q) + v, luar = (g === 1 ? '' : g) + v;
    const ans = luar + '(' + v + (q > 0 ? ' + ' : ' − ') + Math.abs(q) + ')';
    return {
      node: 'a5f', kind: 'faktorkanX', prompt: 'Faktorkan sepenuhnya: ' + soal, visual: null, answer: ans,
      choices: susunP({ v: ans, why: null }, [{ v: g > 1 ? g + '(' + v + '² ' + (q > 0 ? '+ ' : '− ') + (Math.abs(q) === 1 ? '' : Math.abs(q)) + v + ')' : null, why: v + ' juga faktor persekutuan. Keluarkan juga.' }, { v: v + '(' + (g === 1 ? '' : g) + v + (g * q > 0 ? ' + ' : ' − ') + Math.abs(g * q) + ')', why: g > 1 ? g + ' juga faktor persekutuan. Keluarkan juga.' : 'Jabarkan lagi: hasilnya tidak sama dengan soal.' }, { v: luar + '(' + v + (q > 0 ? ' + ' : ' − ') + Math.abs(g * q) + ')', why: 'Suku kedua juga harus dibagi ' + luar + '.' }, { v: luar + '(' + v + (q > 0 ? ' − ' : ' + ') + Math.abs(q) + ')', why: 'Periksa tandanya.' }, { v: luar + '(' + v + '² ' + (q > 0 ? '+ ' : '− ') + Math.abs(q) + ')', why: 'Jabarkan lagi: ' + v + ' × ' + v + '² = ' + v + '³, padahal soalnya ' + v + '².' }].filter((c) => c.v !== ans)),
      hints: ['Cari faktor yang ada di kedua suku, termasuk hurufnya.', v + '² = ' + v + ' × ' + v + ', jadi ' + v + ' ada di kedua suku.', 'Lihat kartu: angka dan huruf persekutuan.', 'FPB-nya gabungan FPB angka dan huruf ' + v + '. Bagi setiap suku dengannya.', contohLain('Contoh: 3x² − 12x = 3x(x − 4).')],
      hintVisual: { type: 'kartu', judul: 'Faktor persekutuan', kartu: [{ atas: (g === 1 ? '' : g + ' × ') + v + ' × ' + v, bawah: 'suku pertama' }, { atas: Math.abs(g * q) + ' × ' + v, bawah: 'suku kedua' }] },
    };
  }
  const a = pick([4, 6, 8, 9, 10, 12, 15, 18]), b = pick([6, 8, 9, 12, 15, 20, 24, 30]), g = fpb(a, b), duaX = Math.random() < 0.5, ans = (g === 1 ? '' : String(g)) + 'x';
  if (g === 1 || a === b) return genA5F();
  return {
    node: 'a5f', kind: 'fpbSuku', prompt: 'FPB dari ' + a + 'x' + (duaX ? '²' : '') + ' dan ' + b + 'x adalah …', visual: null, answer: ans,
    choices: susunP({ v: ans, why: null }, [{ v: String(g), why: 'Huruf x juga ada di kedua suku, jadi ikut di FPB.' }, { v: g + 'x²', why: 'Suku ' + b + 'x hanya punya satu x.' }, { v: (a * b) / g + 'x' + (duaX ? '²' : ''), why: 'Itu kelipatan persekutuan, bukan faktor persekutuan terbesar.' }, { v: (g / (g % 2 === 0 ? 2 : g % 3 === 0 ? 3 : g)) + 'x', why: 'Masih ada faktor persekutuan yang lebih besar.' }].filter((c) => c.v !== ans && c.v !== '1x')),
    hints: ['FPB suku aljabar: FPB angkanya dikali huruf yang ada di kedua suku.', 'Cari FPB dari ' + a + ' dan ' + b + '.', 'Lihat kartu: uraikan setiap suku.', 'Huruf x ada di kedua suku. Paling sedikit berapa x yang dimiliki keduanya?', contohLain('Contoh: FPB dari 6x² dan 9x adalah 3x.')],
    hintVisual: { type: 'kartu', judul: 'Uraikan', kartu: [{ atas: a + ' × x' + (duaX ? ' × x' : ''), bawah: 'suku pertama' }, { atas: b + ' × x', bawah: 'suku kedua' }] },
  };
}

// Bonus Cambridge: rumus y = mx + c dari situasi dan grafik dengan beberapa garis (8As.04, 8As.07)
const CERITA_LIN = [
  { k: 'Tarif taksi: biaya buka pintu {B} lalu {P} per km.', x: 'km', B: [6000, 7000, 8000, 10000], P: [3000, 4000, 4500, 5000], turun: false },
  { k: 'Sewa sepeda: biaya awal {B} lalu {P} per jam.', x: 'jam', B: [5000, 10000, 15000], P: [3000, 5000, 8000], turun: false },
  { k: 'Langganan air minum isi ulang: biaya kartu anggota {B} lalu {P} per galon.', x: 'galon', B: [10000, 15000, 20000], P: [5000, 6000, 7000], turun: false },
  { k: 'Saldo kartu transportasi {B}, berkurang {P} setiap perjalanan.', x: 'perjalanan', B: [50000, 75000, 100000], P: [3500, 4000, 5000], turun: true },
];
function genA5M(): Soal {
  const r = Math.random();
  if (r < 0.4) {
    const c = pick(CERITA_LIN), B = pick(c.B), P = pick(c.P), m = c.turun ? -P : P, ans = 'y = ' + lin(m, B);
    return {
      node: 'a5m', kind: 'rumusCerita', prompt: c.k.replace('{B}', Rp(B)).replace('{P}', Rp(P)) + ' Rumus ' + (c.turun ? 'saldo' : 'biaya') + ' y (rupiah) untuk x ' + c.x + ' adalah …', visual: null, answer: ans,
      choices: susunP({ v: ans, why: null }, [{ v: 'y = ' + lin(c.turun ? -B : B, P), why: 'Angka yang dikali x adalah perubahan setiap ' + c.x + ', yaitu ' + Rp(P) + '.' }, { v: 'y = ' + lin(c.turun ? B - P : B + P, 0), why: 'Biaya awal hanya sekali, tidak ikut dikali x.' }, { v: 'y = ' + lin(-m, B), why: c.turun ? 'Saldo berkurang, jadi gradiennya negatif.' : 'Biaya bertambah, jadi gradiennya positif.' }]),
      hints: ['Bentuknya y = mx + c.', 'c adalah nilai awal saat x = 0. m adalah perubahan setiap ' + c.x + '.', 'Lihat kartu: nilai awal dan perubahan.', c.turun ? 'Nilai awalnya ' + Rp(B) + ', dan berkurang berarti m negatif.' : 'Nilai awalnya ' + Rp(B) + ', dan bertambah ' + Rp(P) + ' setiap ' + c.x + '.', contohLain('Contoh: parkir Rp3.000 lalu Rp2.000 per jam: y = 2.000x + 3.000.')],
      hintVisual: { type: 'kartu', judul: 'y = mx + c', kartu: [{ atas: 'c', bawah: 'nilai awal, x = 0' }, { atas: 'm', bawah: 'perubahan per ' + c.x }] },
    };
  }
  if (r < 0.65) {
    const B = pick([10000, 15000, 20000]), P = pick([3000, 4000, 5000]), tanyaB = Math.random() < 0.5, ans = tanyaB ? 'awal' : 'per';
    return {
      node: 'a5m', kind: 'artiAngka', prompt: 'Biaya sewa sepeda dirumuskan y = ' + lin(P, B) + ', dengan x lama sewa dalam jam. Apa arti ' + fmtN(tanyaB ? B : P) + '?', visual: null, answer: ans,
      choices: [{ v: 'awal', label: 'Biaya awal yang dibayar sekali', why: tanyaB ? null : 'Angka itu dikali x, jadi bertambah setiap jam.' }, { v: 'per', label: 'Biaya tambahan setiap jam', why: tanyaB ? 'Angka itu tidak dikali x, jadi tidak bergantung pada lama sewa.' : null }, { v: 'total', label: 'Biaya total sewa', why: 'Biaya total adalah y.' }, { v: 'lama', label: 'Lama sewa dalam jam', why: 'Lama sewa adalah x.' }],
      hints: ['Pada y = mx + c, m dikali x dan c berdiri sendiri.', 'Bilangan yang dikali x berubah menurut lama sewa.', 'Lihat kartu: bagian-bagian rumus.', 'Apakah ' + fmtN(tanyaB ? B : P) + ' ditulis di depan x atau berdiri sendiri?', contohLain('Contoh: pada y = 2.500x + 4.000 untuk parkir, 4.000 adalah biaya masuk.')],
      hintVisual: { type: 'kartu', judul: 'y = mx + c', kartu: [{ atas: 'mx', bawah: 'bergantung pada x' }, { atas: 'c', bawah: 'tetap, tidak bergantung x' }] },
    };
  }
  let F = 0, a = 0, b = 0;
  do { F = pick([12000, 15000, 18000, 20000, 24000, 30000]); a = pick([1000, 2000, 3000]); b = pick([4000, 5000, 6000, 7000]); } while (F % (b - a) !== 0 || F / (b - a) < 3 || F / (b - a) > 8);
  const ans = F / (b - a), ymaks = Math.ceil((b * 10) / 10000) * 10000;
  return {
    node: 'a5m', kind: 'potongGrafik', prompt: 'Grafik ini menunjukkan biaya dua paket internet. Paket A: biaya tetap ' + Rp(F) + ' ditambah ' + Rp(a) + ' per GB. Paket B: ' + Rp(b) + ' per GB. Pada pemakaian berapa GB biaya kedua paket sama?', visual: { type: 'grafikBiaya', xmaks: 10, ymaks, ystep: 10000, garis: [{ nama: 'A', tetap: F, per: a }, { nama: 'B', tetap: 0, per: b }] }, answer: ans,
    choices: susunZ(ans, [{ v: ans + 1, why: 'Hitung biaya kedua paket pada GB itu: tidak sama.' }, { v: ans - 1, why: 'Hitung biaya kedua paket pada GB itu: tidak sama.' }, { v: ifInt(F / b), why: 'Biaya per GB Paket A juga harus ikut dihitung.' }]),
    hints: ['Biaya sama terjadi di titik potong kedua garis.', 'Tulis persamaannya: ' + fmtN(F) + ' + ' + fmtN(a) + 'x = ' + fmtN(b) + 'x.', 'Lihat grafik: dari titik potong, tarik garis lurus ke bawah.', 'Kurangi ' + fmtN(a) + 'x dari kedua ruas, lalu bagi.', contohLain('Contoh: 10.000 + 1.000x = 3.000x, jadi 2.000x = 10.000 dan x = 5.')],
    hintVisual: { type: 'grafikBiaya', xmaks: 10, ymaks, ystep: 10000, garis: [{ nama: 'A', tetap: F, per: a }, { nama: 'B', tetap: 0, per: b }] },
  };
}

// =====================================================================
// Zona Pengukuran
// =====================================================================
export const TRIPEL: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20]];
// U51: luas permukaan prisma segitiga
function genU51(): Soal {
  const [a, b, c] = pick(TRIPEL), t = ri(5, 20), alas = (a * b) / 2, keliling = a + b + c, sat = 'cm', r = Math.random();
  const vis = { type: 'prisma' as const, a, b, c, t, satuan: sat }, jaring = { type: 'jaringPrisma' as const, a, b, c, t, satuan: sat };
  if (r < 0.6) {
    const net = r < 0.3, ans = 2 * alas + keliling * t;
    return {
      node: 'u51', kind: net ? 'lpJaring' : 'lpPrisma', prompt: net ? 'Ini jaring-jaring prisma beralas segitiga siku-siku. Berapa cm² luas permukaan prismanya?' : 'Prisma tegak beralas segitiga siku-siku. Berapa cm² luas permukaannya?', visual: net ? jaring : vis, answer: ans,
      choices: susunZ(ans, [{ v: keliling * t, why: 'Itu baru sisi tegaknya. Dua segitiga alas dan tutup belum dihitung.' }, { v: alas + keliling * t, why: 'Prisma punya dua segitiga: alas dan tutup.' }, { v: a * b * 2 + keliling * t, why: 'Luas segitiga = ½ × alas × tinggi, bukan alas × tinggi.' }, { v: alas * t, why: 'Itu volumenya, bukan luas permukaannya.' }]),
      hints: ['Luas permukaan = jumlah luas semua sisi prisma.', 'Ada 2 segitiga (alas dan tutup) dan 3 persegi panjang (sisi tegak).', 'Lihat jaring-jaringnya: setiap sisi diberi ukuran.', 'Hitung 2 × (½ × ' + a + ' × ' + b + ') lalu tambahkan (' + a + ' + ' + b + ' + ' + c + ') × ' + t + '.', contohLain('Contoh: segitiga 3, 4, 5 cm dan panjang prisma 10 cm: 2 × 6 + 12 × 10 = 132 cm².')],
      hintVisual: jaring,
    };
  }
  const ans = keliling * t;
  return {
    node: 'u51', kind: 'lpSelimut', prompt: 'Berapa cm² luas seluruh sisi tegak (tiga persegi panjang) prisma ini?', visual: vis, answer: ans,
    choices: susunZ(ans, [{ v: (a + b) * t, why: 'Sisi miring ' + c + ' cm juga membentuk satu persegi panjang.' }, { v: ans + 2 * alas, why: 'Itu luas permukaan seluruhnya. Yang ditanya hanya sisi tegaknya.' }, { v: alas * t, why: 'Itu volumenya.' }, { v: keliling + t, why: 'Luas persegi panjang = panjang × lebar, bukan dijumlah.' }]),
    hints: ['Sisi tegak prisma segitiga ada tiga, semuanya persegi panjang.', 'Panjang setiap persegi panjang sama dengan panjang prisma, ' + t + ' cm.', 'Lihat jaring-jaring: tiga persegi panjang berjajar.', 'Lebar ketiganya ' + a + ', ' + b + ', dan ' + c + ' cm. Jumlahkan lebarnya, lalu kalikan ' + t + '.', contohLain('Contoh: segitiga 6, 8, 10 cm dan panjang 5 cm: (6 + 8 + 10) × 5 = 120 cm².')],
    hintVisual: jaring,
  };
}

// U52: volume prisma
function genU52(): Soal {
  const r = Math.random();
  if (r < 0.45) {
    const [a, b, c] = pick(TRIPEL), dm = Math.random() < 0.3, t = ri(4, 20), V = (a * b * t) / 2, sat = dm ? 'dm' : 'cm';
    return {
      node: 'u52', kind: dm ? 'vPrismaLiter' : 'vPrisma', prompt: dm ? 'Bak air berbentuk prisma tegak beralas segitiga siku-siku. Berapa liter isinya bila penuh? (1 dm³ = 1 liter)' : 'Berapa cm³ volume prisma tegak beralas segitiga siku-siku ini?', visual: { type: 'prisma', a, b, c, t, satuan: sat }, answer: V,
      choices: susunZ(V, [{ v: a * b * t, why: 'Luas alas segitiga = ½ × ' + a + ' × ' + b + '. Jangan lupa ½-nya.' }, { v: (a + b + c) * t, why: 'Itu luas sisi tegak, bukan volume.' }, { v: (b * c * t) / 2, why: 'Alas dan tinggi segitiga siku-siku adalah kedua sisi siku-sikunya, ' + a + ' dan ' + b + '.' }, { v: (a * b) / 2 + t, why: 'Luas alas dikali tinggi prisma, bukan ditambah.' }]),
      hints: ['Volume prisma = luas alas × tinggi prisma.', 'Alasnya segitiga siku-siku dengan sisi siku-siku ' + a + ' dan ' + b + ' ' + sat + '.', 'Lihat gambar: segitiga di depan adalah alasnya, panjang ke belakang adalah tinggi prisma.', 'Hitung ½ × ' + a + ' × ' + b + ', lalu kalikan ' + t + '.', contohLain('Contoh: alas segitiga siku-siku 6 dan 8, tinggi prisma 10: 24 × 10 = 240.')],
      hintVisual: { type: 'prisma', a, b, c, t, satuan: sat },
    };
  }
  if (r < 0.75) {
    const L = ri(6, 60), t = ri(3, 25), V = L * t;
    return {
      node: 'u52', kind: 'vDariAlas', prompt: 'Luas alas sebuah prisma ' + L + ' cm² dan tingginya ' + t + ' cm. Berapa cm³ volumenya?', visual: null, answer: V,
      choices: susunZ(V, [{ v: L + t, why: 'Luas alas dikali tinggi, bukan ditambah.' }, { v: ifInt(V / 2), why: 'Volume prisma tidak dikali ½. Rumus ½ hanya untuk luas segitiga.' }, { v: ifInt(V / 3), why: 'Dibagi 3 itu untuk limas, bukan prisma.' }, { v: 2 * V, why: 'Volume prisma = luas alas × tinggi, tidak dikali 2.' }]),
      hints: ['Volume prisma = luas alas × tinggi.', 'Luas alasnya sudah diketahui.', 'Lihat kartu: tumpukan lapisan alas setinggi prisma.', 'Kalikan ' + L + ' dengan ' + t + '.', contohLain('Contoh: luas alas 15 cm² dan tinggi 8 cm, volumenya 120 cm³.')],
      hintVisual: { type: 'kartu', judul: 'Volume prisma', kartu: [{ atas: L + ' cm²', bawah: 'satu lapis alas' }, { atas: t + ' lapis', bawah: 'tinggi ' + t + ' cm' }] },
    };
  }
  const L = ri(6, 50), t = ri(3, 25), V = L * t;
  return {
    node: 'u52', kind: 'tinggiDariV', prompt: 'Volume sebuah prisma ' + fmtN(V) + ' cm³ dan luas alasnya ' + L + ' cm². Berapa cm tingginya?', visual: null, answer: t,
    choices: susunZ(t, [{ v: V - L, why: 'Tinggi = volume : luas alas, bukan dikurangi.' }, { v: V * L <= 10000000 ? V * L : null, why: 'Tinggi = volume : luas alas, bukan dikali.' }, { v: ifInt(V / (2 * L)), why: 'Volume prisma tidak memakai ½.' }, { v: t + 1, why: 'Periksa: luas alas × tinggi harus ' + fmtN(V) + '.' }]),
    hints: ['Volume = luas alas × tinggi.', 'Tinggi adalah bilangan yang dikali ' + L + ' menjadi ' + fmtN(V) + '.', 'Lihat kartu: berapa lapis alas yang menyusun prisma?', 'Hitung ' + fmtN(V) + ' : ' + L + '.', contohLain('Contoh: volume 360 cm³ dan luas alas 24 cm², tingginya 15 cm.')],
    hintVisual: { type: 'kartu', judul: 'Tinggi prisma', kartu: [{ atas: fmtN(V) + ' cm³', bawah: 'volume' }, { atas: L + ' cm²', bawah: 'satu lapis alas' }] },
  };
}

// U53 dan U54: tabung (π = 22/7 atau 3,14)
/** π × X sebagai bilangan bulat, atau null bila tidak bulat. */
export function piKali(X: number, pi: string): number | null {
  if (pi === '22/7') return X % 7 === 0 ? (22 * X) / 7 : null;
  return (314 * X) % 100 === 0 ? (314 * X) / 100 : null;
}
function ukuranTabung(cek: (r: number, t: number, pi: string) => boolean, rs22 = [7, 14, 21], rs314 = [5, 10, 20]): { r: number; t: number; pi: string } {
  for (;;) {
    const pi = Math.random() < 0.6 ? '22/7' : '3,14', r = pick(pi === '22/7' ? rs22 : rs314), t = ri(3, 30);
    if (cek(r, t, pi)) return { r, t, pi };
  }
}
function genU53(): Soal {
  const kind = pick(['lpTabung', 'lpTabung', 'selimutTabung', 'alasTabung']), pakaiD = Math.random() < 0.4;
  const rumus = (r: number, t: number) => (kind === 'lpTabung' ? 2 * r * (r + t) : kind === 'selimutTabung' ? 2 * r * t : r * r);
  const { r, t, pi } = ukuranTabung((r, t, pi) => piKali(rumus(r, t), pi) !== null), d = 2 * r, P = (X: number) => piKali(X, pi);
  const ans = P(rumus(r, t))!, vis = { type: 'tabung' as const, r: pakaiD ? null : r, d: pakaiD ? d : null, t, satuan: 'cm' };
  const nama = kind === 'lpTabung' ? 'luas permukaan' : kind === 'selimutTabung' ? 'luas selimut' : 'luas alas';
  const cands: Calon[] = kind === 'lpTabung'
    ? [{ v: P(r * r + 2 * r * t), why: 'Tabung punya dua lingkaran: alas dan tutup.' }, { v: P(2 * r * t), why: 'Itu baru selimutnya.' }, { v: pakaiD ? P(2 * d * (d + t)) : P(r * (r + t)), why: pakaiD ? 'Jari-jari adalah setengah diameter.' : 'Rumusnya 2 × π × r × (r + t).' }]
    : kind === 'selimutTabung'
    ? [{ v: P(r * t), why: 'Panjang selimut sama dengan keliling lingkaran, 2 × π × r.' }, { v: P(2 * r * (r + t)), why: 'Itu luas permukaan seluruhnya. Yang ditanya selimutnya saja.' }, { v: pakaiD ? P(2 * d * t) : P(2 * r * r), why: pakaiD ? 'Jari-jari adalah setengah diameter.' : 'Lebar selimut adalah tinggi tabung, ' + t + ' cm.' }]
    : [{ v: P(2 * r), why: 'Itu keliling lingkaran, bukan luasnya.' }, { v: P(2 * r * r), why: 'Alas tabung hanya satu lingkaran.' }, { v: pakaiD ? P(d * d) : r * r, why: pakaiD ? 'Jari-jari adalah setengah diameter.' : 'Jangan lupa dikali π.' }];
  return {
    node: 'u53', kind, prompt: 'Berapa cm² ' + nama + ' tabung ini? Gunakan π = ' + pi + '.', visual: vis, answer: ans,
    choices: susunZ(ans, cands),
    hints: [kind === 'alasTabung' ? 'Alas tabung berbentuk lingkaran: luas = π × r × r.' : 'Jaring-jaring tabung: dua lingkaran dan satu persegi panjang (selimut).', pakaiD ? 'Diameternya ' + d + ' cm, jadi jari-jarinya setengahnya.' : 'Jari-jarinya ' + r + ' cm dan tingginya ' + t + ' cm.', 'Lihat jaring-jaring tabung: panjang selimut sama dengan keliling lingkaran.', kind === 'lpTabung' ? 'Hitung 2 × ' + pi + ' × r × (r + ' + t + ').' : kind === 'selimutTabung' ? 'Hitung 2 × ' + pi + ' × r × ' + t + '.' : 'Hitung ' + pi + ' × r × r.', contohLain('Contoh: r = 7 cm, t = 10 cm, π = 22/7: luas permukaan = 2 × 22/7 × 7 × 17 = 748 cm².')],
    hintVisual: { ...vis, jaring: true },
  };
}
function genU54(): Soal {
  const r0 = Math.random();
  if (r0 < 0.6) {
    const liter = Math.random() < 0.35, pakaiD = !liter && Math.random() < 0.35;
    const { r, t, pi } = ukuranTabung((r, t, pi) => piKali(r * r * t, pi) !== null && (pi === '22/7' ? r <= 14 : true) && piKali(r * r * t, pi)! <= 10000000, [7, 14], [5, 10]);
    const P = (X: number) => piKali(X, pi), ans = P(r * r * t)!, sat = liter ? 'dm' : 'cm', d = 2 * r;
    return {
      node: 'u54', kind: liter ? 'vTabungLiter' : 'vTabung', prompt: liter ? 'Tangki air berbentuk tabung. Berapa liter isinya bila penuh? Gunakan π = ' + pi + ' dan 1 dm³ = 1 liter.' : 'Berapa cm³ volume tabung ini? Gunakan π = ' + pi + '.', visual: { type: 'tabung', r: pakaiD ? null : r, d: pakaiD ? d : null, t, satuan: sat }, answer: ans,
      choices: susunZ(ans, [{ v: P(2 * r * t), why: 'Itu luas selimut. Volume = π × r × r × t.' }, { v: P(r * t), why: 'Jari-jarinya dikuadratkan: r × r.' }, { v: r * r * t, why: 'Jangan lupa dikali π.' }, { v: pakaiD ? P(d * d * t) : P(2 * r * r * t), why: pakaiD ? 'Jari-jari adalah setengah diameter.' : 'Volume tabung tidak dikali 2.' }]),
      hints: ['Volume tabung = luas alas × tinggi = π × r × r × t.', pakaiD ? 'Diameternya ' + d + ' cm, jadi jari-jarinya setengahnya.' : 'Jari-jarinya ' + r + ' ' + sat + ' dan tingginya ' + t + ' ' + sat + '.', 'Lihat gambar: alas lingkaran ditumpuk setinggi tabung.', 'Hitung ' + pi + ' × r × r dulu, lalu kalikan ' + t + '.', contohLain('Contoh: r = 7, t = 5, π = 22/7: 22/7 × 7 × 7 × 5 = 770.')],
      hintVisual: { type: 'tabung', r: pakaiD ? null : r, d: pakaiD ? d : null, t, satuan: sat },
    };
  }
  const { r, t, pi } = ukuranTabung((r, t, pi) => piKali(r * r * t, pi) !== null && piKali(r * r, pi) !== null, [7, 14], [10, 20]);
  const V = piKali(r * r * t, pi)!, alas = piKali(r * r, pi)!;
  return {
    node: 'u54', kind: 'tinggiTabung', prompt: 'Volume tabung ' + fmtN(V) + ' cm³ dan jari-jarinya ' + r + ' cm. Berapa cm tingginya? Gunakan π = ' + pi + '.', visual: null, answer: t,
    choices: susunZ(t, [{ v: ifInt(V / (r * r)), why: 'Luas alas harus dikali π dulu.' }, { v: ifInt(V / alas / 2), why: 'Tinggi = volume : luas alas, tidak dibagi 2.' }, { v: ifInt(V / (piKali(2 * r, pi) ?? 0.5)), why: 'Itu volume dibagi keliling alas. Bagi dengan luas alas.' }, { v: t + 1, why: 'Periksa: luas alas × tinggi harus ' + fmtN(V) + '.' }]),
    hints: ['Volume = luas alas × tinggi.', 'Hitung dulu luas alas: ' + pi + ' × ' + r + ' × ' + r + '.', 'Lihat kartu: volume dan luas alas.', 'Bagi ' + fmtN(V) + ' dengan luas alas.', contohLain('Contoh: volume 1.540 cm³, r = 7 cm. Luas alas 154 cm², jadi tinggi 10 cm.')],
    hintVisual: { type: 'kartu', judul: 'Tinggi tabung', kartu: [{ atas: fmtN(V) + ' cm³', bawah: 'volume' }, { atas: pi + ' × ' + r + ' × ' + r, bawah: 'luas alas' }] },
  };
}

// U55: perubahan ukuran secara proporsional (panjang, luas, volume)
const BANGUN_SKALA = [{ n: 'kubus', bag: 'rusuknya' }, { n: 'balok', bag: 'panjang, lebar, dan tingginya' }, { n: 'tabung', bag: 'jari-jari dan tingginya' }, { n: 'prisma', bag: 'semua ukurannya' }];
const DATAR_SKALA = [{ n: 'persegi', bag: 'sisinya' }, { n: 'persegi panjang', bag: 'panjang dan lebarnya' }, { n: 'lingkaran', bag: 'jari-jarinya' }, { n: 'segitiga', bag: 'semua sisinya' }];
function genU55(): Soal {
  const k = pick([2, 3, 4, 5]), r = Math.random();
  if (r < 0.3) {
    const B = pick(BANGUN_SKALA), ans = k ** 3;
    return {
      node: 'u55', kind: 'faktorVolume', prompt: 'Semua ukuran sebuah ' + B.n + ' (' + B.bag + ') dibuat ' + k + ' kali lebih besar. Volumenya menjadi berapa kali?', visual: null, answer: ans,
      choices: susunZ(ans, [{ v: k, why: 'Volume punya tiga ukuran yang semuanya dikali ' + k + '.' }, { v: k * k, why: 'Itu untuk luas (dua ukuran). Volume punya tiga ukuran.' }, { v: 3 * k, why: 'Faktornya dikali dengan dirinya sendiri, bukan dikali 3.' }]),
      hints: ['Volume dihitung dari tiga ukuran yang saling dikali.', 'Setiap ukuran dikali ' + k + '.', 'Lihat gambar: kubus besar tersusun dari kubus-kubus kecil.', 'Hitung ' + k + ' × ' + k + ' × ' + k + '.', contohLain('Contoh: rusuk dibuat 2 kali, volumenya menjadi 2 × 2 × 2 = 8 kali.')],
      hintVisual: { type: 'skalaKotak', k, mode: 'volume' },
    };
  }
  if (r < 0.55) {
    const B = pick(DATAR_SKALA), ans = k * k;
    return {
      node: 'u55', kind: 'faktorLuas', prompt: 'Semua ukuran sebuah ' + B.n + ' (' + B.bag + ') dibuat ' + k + ' kali lebih besar. Luasnya menjadi berapa kali?', visual: null, answer: ans,
      choices: susunZ(ans, [{ v: k, why: 'Luas punya dua ukuran yang sama-sama dikali ' + k + '.' }, { v: k ** 3, why: 'Itu untuk volume (tiga ukuran). Luas punya dua ukuran.' }, { v: 2 * k, why: 'Faktornya dikali dengan dirinya sendiri, bukan dikali 2.' }]),
      hints: ['Luas dihitung dari dua ukuran yang saling dikali.', 'Kedua ukuran dikali ' + k + '.', 'Lihat gambar: persegi besar tersusun dari persegi-persegi kecil.', 'Hitung ' + k + ' × ' + k + '.', contohLain('Contoh: sisi dibuat 3 kali, luasnya menjadi 9 kali.')],
      hintVisual: { type: 'skalaKotak', k, mode: 'luas' },
    };
  }
  if (r < 0.7) {
    const B = pick(DATAR_SKALA.filter((b) => b.n !== 'lingkaran')), K0 = ri(8, 40), ans = K0 * k;
    return {
      node: 'u55', kind: 'nilaiKeliling', prompt: 'Keliling sebuah ' + B.n + ' ' + K0 + ' cm. Semua sisinya dibuat ' + k + ' kali lebih panjang. Berapa cm kelilingnya sekarang?', visual: null, answer: ans,
      choices: susunZ(ans, [{ v: K0 * k * k, why: 'Keliling hanya satu ukuran panjang, jadi cukup dikali ' + k + '.' }, { v: K0 + k, why: 'Kelilingnya dikali ' + k + ', bukan ditambah.' }, { v: K0 * k ** 3 <= 100000 ? K0 * k ** 3 : null, why: 'Itu aturan untuk volume.' }]),
      hints: ['Keliling adalah ukuran panjang.', 'Setiap sisi dikali ' + k + ', jadi jumlah sisinya juga dikali ' + k + '.', 'Lihat gambar: garis tepi bangun yang diperbesar.', 'Hitung ' + K0 + ' × ' + k + '.', contohLain('Contoh: keliling 12 cm, semua sisi dibuat 4 kali, kelilingnya 48 cm.')],
      hintVisual: { type: 'skalaKotak', k, mode: 'panjang' },
    };
  }
  const vol = Math.random() < 0.55, k2 = pick([2, 3]), A0 = ri(3, 30), ans = A0 * (vol ? k2 ** 3 : k2 ** 2), B = vol ? pick(BANGUN_SKALA) : pick(DATAR_SKALA);
  return {
    node: 'u55', kind: vol ? 'nilaiVolume' : 'nilaiLuas', prompt: (vol ? 'Volume' : 'Luas') + ' sebuah ' + B.n + ' ' + A0 + (vol ? ' cm³' : ' cm²') + '. Semua ukurannya dibuat ' + k2 + ' kali lebih besar. Berapa ' + (vol ? 'cm³ volumenya' : 'cm² luasnya') + ' sekarang?', visual: null, answer: ans,
    choices: susunZ(ans, [{ v: A0 * k2, why: (vol ? 'Volume' : 'Luas') + ' tidak hanya dikali ' + k2 + '.' }, { v: A0 * (vol ? k2 ** 2 : k2 ** 3), why: vol ? 'Volume punya tiga ukuran, bukan dua.' : 'Luas punya dua ukuran, bukan tiga.' }, { v: A0 + k2, why: 'Ukurannya dikali, bukan ditambah.' }]),
    hints: [vol ? 'Volume memakai tiga ukuran.' : 'Luas memakai dua ukuran.', 'Setiap ukuran dikali ' + k2 + '. Cari dulu ' + (vol ? 'volume' : 'luas') + 'nya menjadi berapa kali.', 'Lihat gambar: bangun besar tersusun dari bangun kecil.', 'Kalikan ' + A0 + ' dengan ' + k2 + (vol ? ' × ' + k2 + ' × ' + k2 : ' × ' + k2) + '.', contohLain('Contoh: volume 5 cm³, ukuran dibuat 2 kali, volumenya 5 × 8 = 40 cm³.')],
    hintVisual: { type: 'skalaKotak', k: k2, mode: vol ? 'volume' : 'luas' },
  };
}

// Bonus Cambridge: mil dan kilometer (8Gg.03)
const PASANG_MIL: [string, string][] = [['0', '0'], ['8', '5'], ['16', '10'], ['24', '15'], ['32', '20']];
function genU5M(): Soal {
  const r = Math.random(), vis = { type: 'garisGanda' as const, atas: 'km', bawah: 'mil', pasang: PASANG_MIL };
  if (r < 0.4) {
    const m = ri(2, 30) * 5, ans = (m * 8) / 5;
    return {
      node: 'u5m', kind: 'milKeKm', prompt: 'Jarak dua kota ' + m + ' mil. Kira-kira berapa km? (5 mil kira-kira 8 km)', visual: null, answer: ans,
      choices: susunZ(ans, [{ v: ifInt((m * 5) / 8), why: 'Itu mengubah km ke mil. 1 mil lebih panjang dari 1 km, jadi bilangan km-nya lebih besar.' }, { v: m * 8, why: 'Bagi juga dengan 5: setiap 5 mil = 8 km.' }, { v: m + 3, why: 'Ubah dengan perbandingan 5 : 8, bukan ditambah.' }]),
      hints: ['5 mil kira-kira 8 km.', 'Hitung ada berapa kelompok 5 mil dalam ' + m + ' mil.', 'Lihat garis ganda: km di atas, mil di bawah.', 'Bagi ' + m + ' dengan 5, lalu kalikan 8.', contohLain('Contoh: 15 mil = 3 kelompok 5 mil = 3 × 8 km = 24 km.')],
      hintVisual: vis,
    };
  }
  if (r < 0.75) {
    const km = ri(2, 30) * 8, ans = (km * 5) / 8;
    return {
      node: 'u5m', kind: 'kmKeMil', prompt: 'Jarak lari maraton sekolah ' + km + ' km. Kira-kira berapa mil? (5 mil kira-kira 8 km)', visual: null, answer: ans,
      choices: susunZ(ans, [{ v: ifInt((km * 8) / 5), why: 'Itu mengubah mil ke km. Bilangan mil harus lebih kecil dari bilangan km.' }, { v: km / 8, why: 'Kalikan juga dengan 5: setiap 8 km = 5 mil.' }, { v: km - 3, why: 'Ubah dengan perbandingan 8 : 5, bukan dikurangi.' }]),
      hints: ['8 km kira-kira 5 mil.', 'Hitung ada berapa kelompok 8 km dalam ' + km + ' km.', 'Lihat garis ganda: km di atas, mil di bawah.', 'Bagi ' + km + ' dengan 8, lalu kalikan 5.', contohLain('Contoh: 40 km = 5 kelompok 8 km = 5 × 5 mil = 25 mil.')],
      hintVisual: vis,
    };
  }
  const m = ri(2, 12) * 5, kmSama = (m * 8) / 5, jenis = pick(['mil', 'km', 'sama'] as const), km = jenis === 'sama' ? kmSama : jenis === 'mil' ? kmSama - pick([4, 8, 10]) : kmSama + pick([4, 8, 10]);
  const L = { mil: m + ' mil', km: km + ' km', sama: 'Sama jauh' };
  return {
    node: 'u5m', kind: 'lebihJauh', prompt: 'Mana yang lebih jauh: ' + m + ' mil atau ' + km + ' km? (5 mil kira-kira 8 km)', visual: null, answer: jenis,
    choices: (['mil', 'km', 'sama'] as const).map((j) => ({ v: j, label: L[j], why: j === jenis ? null : 'Ubah dulu ke satuan yang sama. ' + m + ' mil kira-kira ' + kmSama + ' km.' })),
    hints: ['Bandingkan jarak dalam satuan yang sama.', 'Ubah jarak dalam mil ke km: setiap 5 mil kira-kira 8 km.', 'Lihat garis ganda: pasangan km dan mil.', 'Hitung ' + m + ' : 5 × 8, lalu bandingkan dengan jarak yang dalam km.', contohLain('Contoh: 10 mil kira-kira 16 km, jadi 10 mil lebih jauh dari 15 km.')],
    hintVisual: vis,
  };
}

// Bonus Cambridge: rumus Euler untuk bangun ruang sisi datar (8Gg.05)
export const unsurBangun = (jenis: 'prisma' | 'limas', n: number) => (jenis === 'prisma' ? { S: n + 2, T: 2 * n, R: 3 * n } : { S: n + 1, T: n + 1, R: 2 * n });
const NAMA_N: Record<number, string> = { 3: 'segitiga', 4: 'segi empat', 5: 'segi lima', 6: 'segi enam', 7: 'segi tujuh', 8: 'segi delapan', 9: 'segi sembilan', 10: 'segi sepuluh' };
function genU5E(): Soal {
  const r = Math.random(), jenis = pick(['prisma', 'limas'] as const), n = ri(3, 10), U = unsurBangun(jenis, n), nama = jenis + ' ' + NAMA_N[n];
  if (r < 0.35) {
    const tanya = pick(['S', 'T', 'R'] as const), kata = { S: 'sisi', T: 'titik sudut', R: 'rusuk' }, ada = (['S', 'T', 'R'] as const).filter((x) => x !== tanya);
    const ans = U[tanya];
    return {
      node: 'u5e', kind: 'eulerCari', prompt: 'Sebuah bangun ruang sisi datar punya ' + ada.map((x) => U[x] + ' ' + kata[x]).join(' dan ') + '. Berapa banyak ' + kata[tanya] + 'nya?', visual: null, answer: ans,
      choices: susunZ(ans, [{ v: tanya === 'R' ? U.S + U.T + 2 : U.R + 2 - (tanya === 'S' ? U.T : U.S) + 4, why: 'Periksa rumus Euler: sisi + titik sudut − rusuk = 2.' }, { v: tanya === 'R' ? U.S + U.T : U.R - (tanya === 'S' ? U.T : U.S), why: 'Hasil sisi + titik sudut − rusuk harus 2, bukan 0.' }, { v: ans + 1, why: 'Masukkan ke rumus: hasilnya tidak 2.' }]),
      hints: ['Rumus Euler: sisi + titik sudut − rusuk = 2.', 'Masukkan bilangan yang diketahui ke rumus.', 'Lihat kartu: contoh kubus.', tanya === 'R' ? 'Rusuk = sisi + titik sudut − 2.' : 'Pindahkan bilangan yang diketahui, sehingga yang dicari sendirian.', contohLain('Contoh: kubus punya 6 sisi dan 8 titik sudut, jadi rusuknya 6 + 8 − 2 = 12.')],
      hintVisual: { type: 'kartu', judul: 'Rumus Euler pada kubus', kartu: [{ atas: '6 sisi', bawah: 'S' }, { atas: '8 titik sudut', bawah: 'T' }, { atas: '12 rusuk', bawah: 'S + T − R = 2' }] },
    };
  }
  if (r < 0.7) {
    const tanya = pick(['S', 'T', 'R'] as const), kata = { S: 'sisi', T: 'titik sudut', R: 'rusuk' }, ans = U[tanya];
    return {
      node: 'u5e', kind: 'eulerBangun', prompt: 'Berapa banyak ' + kata[tanya] + ' ' + nama + '?', visual: { type: 'bangunN', jenis, n }, answer: ans,
      choices: susunZ(ans, (['S', 'T', 'R'] as const).filter((x) => x !== tanya).map((x) => ({ v: U[x], why: 'Itu banyak ' + kata[x] + 'nya.' })).concat([{ v: jenis === 'prisma' ? (tanya === 'R' ? 2 * n : 3 * n) : tanya === 'R' ? n : 2 * n, why: 'Hitung lagi dengan melihat alas, tutup, dan bagian tegaknya.' }])),
      hints: [jenis === 'prisma' ? 'Prisma punya alas dan tutup berbentuk ' + NAMA_N[n] + ' yang sama.' : 'Limas punya satu alas ' + NAMA_N[n] + ' dan satu titik puncak.', 'Alasnya punya ' + n + ' sisi tepi dan ' + n + ' titik sudut.', 'Lihat gambar: hitung bagian alas dulu, lalu bagian lainnya.', tanya === 'S' ? (jenis === 'prisma' ? 'Sisi tegaknya sebanyak sisi alas, ditambah alas dan tutup.' : 'Sisi tegaknya sebanyak sisi alas, ditambah alasnya.') : tanya === 'T' ? (jenis === 'prisma' ? 'Titik sudut ada di alas dan di tutup.' : 'Titik sudut ada di alas, ditambah puncaknya.') : jenis === 'prisma' ? 'Rusuk ada di alas, di tutup, dan rusuk tegak.' : 'Rusuk ada di alas dan rusuk yang menuju puncak.', contohLain('Contoh: limas segi empat punya 5 sisi, 5 titik sudut, dan 8 rusuk.')],
      hintVisual: { type: 'bangunN', jenis, n },
    };
  }
  const benar = Math.random() < 0.5, R = benar ? U.R : U.R + pick([-2, -1, 1, 2]), ans = benar ? 'ya' : 'tidak';
  return {
    node: 'u5e', kind: 'eulerCek', prompt: 'Mungkinkah ada bangun ruang sisi datar dengan ' + U.S + ' sisi, ' + U.T + ' titik sudut, dan ' + R + ' rusuk?', visual: null, answer: ans,
    choices: [{ v: 'ya', label: 'Mungkin, rumus Euler terpenuhi', why: benar ? null : 'Hitung sisi + titik sudut − rusuk: hasilnya bukan 2.' }, { v: 'tidak', label: 'Tidak mungkin, rumus Euler tidak terpenuhi', why: benar ? 'Hitung sisi + titik sudut − rusuk: hasilnya 2.' : null }],
    hints: ['Rumus Euler: sisi + titik sudut − rusuk = 2.', 'Masukkan ketiga bilangan ke rumus.', 'Lihat kartu: contoh kubus.', 'Hitung ' + U.S + ' + ' + U.T + ' − ' + R + ', lalu bandingkan dengan 2.', contohLain('Contoh: 5 sisi, 6 titik sudut, 9 rusuk: 5 + 6 − 9 = 2, jadi mungkin (prisma segitiga).')],
    hintVisual: { type: 'kartu', judul: 'Rumus Euler pada kubus', kartu: [{ atas: '6 + 8 − 12', bawah: 'kubus' }, { atas: '= 2', bawah: 'selalu 2' }] },
  };
}

// =====================================================================
// Zona Geometri
// =====================================================================
const FAKTOR: [number, number][] = [[2, 1], [3, 1], [4, 1], [3, 2], [5, 2]];
const faktorL = (p: number, q: number) => des((10 * p) / q, 1);
// G51: bangun datar yang sebangun
function genG51(): Soal {
  const r = Math.random(), bentuk = Math.random() < 0.6 ? 'pp' as const : 'segitiga' as const;
  const nm = bentuk === 'pp' ? 'persegi panjang' : 'segitiga siku-siku';
  if (r < 0.65) {
    const [p, q] = pick(FAKTOR); let w = 0, h = 0;
    do { w = q * ri(1, 4); h = q * ri(1, 5); } while (w === h);
    const W = (w * p) / q, H = (h * p) / q;
    if (r < 0.3) {
      const ans = faktorL(p, q), vis = { type: 'sebangun' as const, bentuk, a: [w, h] as [number, number], b: [W, H] as [number, number], la: [w + ' cm', h + ' cm'] as [string, string], lb: [W + ' cm', H + ' cm'] as [string, string] };
      return {
        node: 'g51', kind: 'faktorSkala', prompt: 'Kedua ' + nm + ' ini sebangun. Berapa faktor skala dari yang kecil ke yang besar?', visual: vis, answer: ans,
        choices: susunS(ans, [{ v: pecI(q, p), why: 'Itu dari yang besar ke yang kecil. Bagi ukuran besar dengan ukuran kecil.' }, { v: String(W - w), why: 'Itu selisih panjangnya. Faktor skala adalah hasil bagi, bukan selisih.' }, { v: des((100 * p * p) / (q * q), 2), why: 'Itu perbandingan luasnya.' }]),
        hints: ['Faktor skala = ukuran bayangan : ukuran asal.', 'Pasangkan sisi yang bersesuaian: sisi bawah dengan sisi bawah, sisi tegak dengan sisi tegak.', 'Lihat gambar: sisi yang bersesuaian berwarna sama.', 'Bagi sisi bawah bangun besar dengan sisi bawah bangun kecil, lalu periksa dengan sisi tegaknya.', contohLain('Contoh: sisi 4 cm menjadi 10 cm, faktor skalanya 10 : 4 = 2,5.')],
        hintVisual: vis,
      };
    }
    const tanyaBesar = Math.random() < 0.6, la: [string, string] = [w + ' cm', tanyaBesar ? h + ' cm' : '?'], lb: [string, string] = [W + ' cm', tanyaBesar ? '?' : H + ' cm'];
    const ans = tanyaBesar ? H : h, vis = { type: 'sebangun' as const, bentuk, a: [w, h] as [number, number], b: [W, H] as [number, number], la, lb };
    return {
      node: 'g51', kind: 'sisiSebangun', prompt: 'Kedua ' + nm + ' ini sebangun. Berapa cm panjang sisi yang bertanda tanya?', visual: vis, answer: ans,
      choices: susunZ(ans, [{ v: tanyaBesar ? h + (W - w) : H - (W - w), why: 'Bangun yang sebangun diperbesar dengan dikali, bukan ditambah.' }, { v: tanyaBesar ? ifInt((h * w) / W) : ifInt((H * W) / w), why: 'Perbandingannya terbalik. Bangun ' + (tanyaBesar ? 'besar' : 'kecil') + ' sisinya harus lebih ' + (tanyaBesar ? 'panjang' : 'pendek') + '.' }, { v: tanyaBesar ? W : w, why: 'Itu sisi yang lain. Pasangkan sisi yang bersesuaian.' }]),
      hints: ['Pada bangun yang sebangun, semua sisi dikali dengan faktor skala yang sama.', 'Cari faktor skala dari sisi yang ukurannya diketahui di kedua bangun: ' + w + ' cm dan ' + W + ' cm.', 'Lihat gambar: sisi yang bersesuaian berwarna sama.', tanyaBesar ? 'Kalikan ' + h + ' cm dengan faktor skala ' + W + ' : ' + w + '.' : 'Bagi ' + H + ' cm dengan faktor skala ' + W + ' : ' + w + '.', contohLain('Contoh: 3 cm menjadi 6 cm, jadi sisi 5 cm menjadi 10 cm.')],
      hintVisual: vis,
    };
  }
  const ya = Math.random() < 0.5; let a = 0, b = 0;
  do { a = ri(2, 6); b = ri(2, 8); } while (a === b);
  const [p, q] = pick(FAKTOR.filter(([x, y]) => (a * x) % y === 0 && (b * x) % y === 0)), s = ri(1, 4);
  const c = ya ? (a * p) / q : a + s, d = ya ? (b * p) / q : b + s, ans = ya ? 'ya' : 'tidak';
  return {
    node: 'g51', kind: 'cekSebangun', prompt: 'Persegi panjang ' + a + ' cm × ' + b + ' cm dan ' + c + ' cm × ' + d + ' cm. Apakah keduanya sebangun?', visual: { type: 'sebangun', bentuk: 'pp', a: [a, b], b: [c, d], la: [a + ' cm', b + ' cm'], lb: [c + ' cm', d + ' cm'] }, answer: ans,
    choices: [{ v: 'ya', label: 'Sebangun', why: ya ? null : 'Bandingkan ' + c + ' : ' + a + ' dan ' + d + ' : ' + b + '. Hasilnya berbeda.' }, { v: 'tidak', label: 'Tidak sebangun', why: ya ? 'Bandingkan ' + c + ' : ' + a + ' dan ' + d + ' : ' + b + '. Hasilnya sama.' : null }],
    hints: ['Dua persegi panjang serupa bentuknya bila panjang dan lebarnya dikali dengan bilangan yang sama.', 'Bandingkan panjang dengan panjang, lebar dengan lebar.', 'Lihat gambar: apakah yang besar seperti yang kecil diperbesar?', 'Hitung ' + c + ' : ' + a + ' dan ' + d + ' : ' + b + '. Sama atau tidak?', contohLain('Contoh: 2 × 3 dan 4 × 5 tidak serupa, karena 4 : 2 = 2 tetapi 5 : 3 bukan 2.')],
    hintVisual: { type: 'sebangun', bentuk: 'pp', a: [a, b], b: [c, d], la: [a + ' cm', b + ' cm'], lb: [c + ' cm', d + ' cm'] },
  };
}

// G52: segitiga sebangun dalam masalah sehari-hari
const BAYANG: [number, number][] = [[2, 3], [1, 2], [3, 4], [2, 5], [3, 2], [4, 3], [1, 3], [2, 1]];
function genG52(): Soal {
  const r = Math.random();
  if (r < 0.3) {
    const [t1, s1] = pick(BAYANG), m = ri(2, 8), s2 = s1 * m, t2 = t1 * m, benda = pick(['pohon', 'tiang bendera', 'gedung sekolah', 'menara air']);
    const vis = { type: 'bayangan' as const, t1: t1 + ' m', s1: s1 + ' m', t2: '?', s2: s2 + ' m' };
    return {
      node: 'g52', kind: 'bayangan', prompt: 'Tongkat setinggi ' + t1 + ' m punya bayangan ' + s1 + ' m. Pada saat yang sama, bayangan ' + benda + ' ' + s2 + ' m. Berapa meter tinggi ' + benda + '?', visual: vis, answer: t2,
      choices: susunZ(t2, [{ v: ifInt((s2 * s1) / t1), why: 'Perbandingannya terbalik. Tinggi dibanding bayangan harus sama untuk keduanya.' }, { v: s2 - (s1 - t1) > 0 ? s2 - (s1 - t1) : null, why: 'Segitiga sebangun memakai perkalian, bukan selisih.' }, { v: s2, why: 'Itu panjang bayangannya.' }]),
      hints: ['Sinar matahari membentuk dua segitiga sebangun.', 'Tinggi : bayangan sama untuk tongkat dan untuk ' + benda + '.', 'Lihat gambar: dua segitiga siku-siku dengan sudut yang sama.', 'Bayangan ' + benda + ' ' + m + ' kali bayangan tongkat. Tingginya juga ' + m + ' kali.', contohLain('Contoh: tongkat 1 m bayangan 2 m, bayangan pohon 10 m, maka tinggi pohon 5 m.')],
      hintVisual: vis,
    };
  }
  if (r < 0.55) {
    let p = 0, q = 0, x = 0;
    do { p = ri(2, 6); q = ri(1, 6); x = ri(2, 12); } while ((x * (p + q)) % p !== 0);
    const ans = (x * (p + q)) / p, vis = { type: 'bersarang' as const, ad: p + ' cm', db: q + ' cm', de: x + ' cm', bc: '?' };
    return {
      node: 'g52', kind: 'bersarang', prompt: 'Pada gambar, DE sejajar BC. Berapa cm panjang BC?', visual: vis, answer: ans,
      choices: susunZ(ans, [{ v: ifInt((x * q) / p), why: 'Bandingkan AD dengan AB (seluruh sisi), bukan dengan DB.' }, { v: x + q, why: 'Segitiga sebangun memakai perkalian, bukan penjumlahan.' }, { v: ifInt((x * (p + q)) / q), why: 'Perbandingannya AB : AD, bukan AB : DB.' }]),
      hints: ['Segitiga ADE sebangun dengan segitiga ABC.', 'AB adalah AD ditambah DB, yaitu ' + p + ' cm ditambah ' + q + ' cm.', 'Lihat gambar: segitiga kecil di dalam segitiga besar.', 'BC : DE = AB : AD. Hitung ' + x + ' × AB : ' + p + '.', contohLain('Contoh: AD = 4, DB = 2, DE = 6. AB = 6, jadi BC = 6 × 6 : 4 = 9.')],
      hintVisual: vis,
    };
  }
  if (r < 0.75) {
    const a = ri(35, 80), b = ri(35, 80), c = 180 - a - b;
    if (c < 20) return genG52();
    const [P, Q, R] = pick([['P', 'Q', 'R'], ['K', 'L', 'M'], ['D', 'E', 'F']]), k = ri(0, 2), ans = [a, b, c][k];
    return {
      node: 'g52', kind: 'sudutSebangun', prompt: 'Segitiga ABC sebangun dengan segitiga ' + P + Q + R + ', dengan A bersesuaian dengan ' + P + ', B dengan ' + Q + ', dan C dengan ' + R + '. Jika ∠A = ' + a + '° dan ∠B = ' + b + '°, berapa derajat ∠' + [P, Q, R][k] + '?', visual: null, answer: ans,
      choices: susunZ(ans, [a, b, c].filter((x, i) => i !== k).map((x) => ({ v: x, why: 'Itu besar sudut pasangan yang lain.' })).concat([{ v: 180 - ans, why: 'Sudut yang bersesuaian sama besar, tidak dikurangkan dari 180°.' }])),
      hints: ['Pada segitiga sebangun, sudut-sudut yang bersesuaian sama besar.', '∠' + [P, Q, R][k] + ' bersesuaian dengan ∠' + 'ABC'[k] + '.', 'Lihat kartu: pasangan sudut.', k === 2 ? 'Hitung dulu ∠C = 180° − ∠A − ∠B.' : 'Cari besar ∠' + 'ABC'[k] + ' pada soal.', contohLain('Contoh: ∠A = 40°, ∠B = 70°, maka ∠C = 70°, dan sudut pasangan C juga 70°.')],
      hintVisual: { type: 'kartu', judul: 'Pasangan sudut', kartu: [{ atas: '∠A dan ∠' + P }, { atas: '∠B dan ∠' + Q }, { atas: '∠C dan ∠' + R }] },
    };
  }
  let w = 0, h = 0, W = 0;
  do { w = ri(2, 6); h = w + ri(1, 5); W = w * ri(2, 4) + (Math.random() < 0.3 ? w / 2 : 0); } while ((h * W) % w !== 0 || !Number.isInteger(W));
  const H = (h * W) / w;
  return {
    node: 'g52', kind: 'fotoSebangun', prompt: 'Foto berukuran ' + w + ' cm × ' + h + ' cm diperbesar sebangun sehingga lebarnya ' + W + ' cm. Berapa cm panjangnya?', visual: null, answer: H,
    choices: susunZ(H, [{ v: h + (W - w), why: 'Perbesaran sebangun memakai perkalian, bukan penjumlahan.' }, { v: ifInt((W * w) / h), why: 'Perbandingannya terbalik.' }, { v: W, why: 'Itu lebarnya.' }]),
    hints: ['Foto yang sebangun diperbesar dengan faktor yang sama.', 'Faktor skalanya ' + W + ' : ' + w + '.', 'Lihat gambar: foto kecil dan foto besar.', 'Kalikan ' + h + ' cm dengan faktor skala itu.', contohLain('Contoh: foto 4 × 6 diperbesar, lebarnya 10. Faktornya 2,5, jadi panjangnya 15.')],
    hintVisual: { type: 'sebangun', bentuk: 'pp', a: [w, h], b: [W, H], la: [w + ' cm', h + ' cm'], lb: [W + ' cm', '?'] },
  };
}

// G53: segitiga kongruen
const NAMA_SEG = ['PQR', 'KLM', 'DEF', 'XYZ'];
const TEMPLAT_SEG = [{ s: [8, 7, 5], u: [60, 38, 82] }, { s: [10, 8, 6], u: [53, 37, 90] }, { s: [9, 7, 6], u: [51, 41, 88] }];
export const LABEL_SYARAT: Record<string, string> = { sss: 'Sisi-sisi-sisi', sas: 'Sisi-sudut-sisi', asa: 'Sudut-sisi-sudut', tidak: 'Belum tentu kongruen' };
function genG53(): Soal {
  const r = Math.random(), N2 = pick(NAMA_SEG), perm = shuffle([0, 1, 2]), S2 = perm.map((i) => N2[i]).join('');
  const tulis = 'ΔABC ≅ Δ' + S2;
  if (r < 0.3) {
    const sudut = Math.random() < 0.4, i = ri(0, 2);
    if (sudut) {
      const ans = '∠' + S2[i];
      return {
        node: 'g53', kind: 'pasanganSudut', prompt: 'Diketahui ' + tulis + '. Sudut yang sama besar dengan ∠' + 'ABC'[i] + ' adalah …', visual: null, answer: ans,
        choices: susunP({ v: ans, why: null }, [0, 1, 2].filter((k) => k !== i).map((k) => ({ v: '∠' + S2[k], why: '∠' + S2[k] + ' bersesuaian dengan ∠' + 'ABC'[k] + '.' }))),
        hints: ['Urutan huruf pada tanda ≅ menunjukkan pasangannya.', 'Huruf pertama berpasangan dengan huruf pertama, dan seterusnya.', 'Lihat kartu: tulis kedua nama segitiga berjajar.', '∠' + 'ABC'[i] + ' ada di urutan ke-' + (i + 1) + '. Cari huruf urutan yang sama pada segitiga kedua.', contohLain('Contoh: ΔABC ≅ ΔRPQ, maka ∠B = ∠P.')],
        hintVisual: { type: 'kartu', judul: 'Urutan huruf', kartu: [{ atas: 'A B C', bawah: 'segitiga pertama' }, { atas: S2.split('').join(' '), bawah: 'segitiga kedua' }] },
      };
    }
    const [x, y] = [[0, 1], [1, 2], [0, 2]][i], ans = S2[x] + S2[y];
    return {
      node: 'g53', kind: 'pasanganSisi', prompt: 'Diketahui ' + tulis + '. Sisi yang sama panjang dengan ' + 'ABC'[x] + 'ABC'[y] + ' adalah …', visual: null, answer: ans,
      choices: susunP({ v: ans, why: null }, [[0, 1], [1, 2], [0, 2]].filter((_, k) => k !== i).map(([m, n]) => ({ v: S2[m] + S2[n], why: S2[m] + S2[n] + ' bersesuaian dengan ' + 'ABC'[m] + 'ABC'[n] + '.' }))),
      hints: ['Urutan huruf pada tanda ≅ menunjukkan pasangannya.', 'Huruf pertama berpasangan dengan huruf pertama, dan seterusnya.', 'Lihat kartu: tulis kedua nama segitiga berjajar.', 'Cari pasangan ' + 'ABC'[x] + ' dan pasangan ' + 'ABC'[y] + ' di segitiga kedua.', contohLain('Contoh: ΔABC ≅ ΔRPQ, maka AC = RQ.')],
      hintVisual: { type: 'kartu', judul: 'Urutan huruf', kartu: [{ atas: 'A B C', bawah: 'segitiga pertama' }, { atas: S2.split('').join(' '), bawah: 'segitiga kedua' }] },
    };
  }
  if (r < 0.55) {
    const a = ri(30, 80), b = ri(30, 80), c = 180 - a - b;
    if (c < 20) return genG53();
    const k = ri(0, 2), ans = [a, b, c][k];
    return {
      node: 'g53', kind: 'sudutKongruen', prompt: 'Diketahui ' + tulis + ', ∠A = ' + a + '°, dan ∠B = ' + b + '°. Berapa derajat ∠' + S2[k] + '?', visual: null, answer: ans,
      choices: susunZ(ans, [a, b, c].filter((_, i) => i !== k).map((x) => ({ v: x, why: 'Itu sudut yang bersesuaian dengan sudut lain. Lihat urutan hurufnya.' })).concat([{ v: 180 - ans, why: 'Sudut yang bersesuaian sama besar.' }])),
      hints: ['Pada segitiga kongruen, sudut yang bersesuaian sama besar.', 'Huruf ' + S2[k] + ' ada di urutan ke-' + (k + 1) + ', jadi berpasangan dengan huruf urutan yang sama pada ABC.', 'Lihat kartu: pasangan huruf.', k === 2 ? 'Hitung dulu ∠C = 180° − ∠A − ∠B.' : 'Cari besar sudut pasangannya pada soal.', contohLain('Contoh: ΔABC ≅ ΔQRP, ∠A = 50°, ∠B = 60°, maka ∠P = ∠C = 70°.')],
      hintVisual: { type: 'kartu', judul: 'Pasangan huruf', kartu: [{ atas: 'A B C', bawah: 'segitiga pertama' }, { atas: S2.split('').join(' '), bawah: 'segitiga kedua' }] },
    };
  }
  if (r < 0.75) {
    const ss = shuffle([4, 5, 6, 7, 8, 9, 10, 11, 12]).slice(0, 3), pas = [[0, 1], [1, 2], [0, 2]], k = ri(0, 2), [x, y] = pas[k], ans = ss[k];
    return {
      node: 'g53', kind: 'sisiKongruen', prompt: 'Diketahui ' + tulis + ' dengan AB = ' + ss[0] + ' cm, BC = ' + ss[1] + ' cm, dan AC = ' + ss[2] + ' cm. Berapa cm panjang ' + S2[x] + S2[y] + '?', visual: null, answer: ans,
      choices: susunZ(ans, ss.filter((_, i) => i !== k).map((v) => ({ v, why: 'Itu panjang sisi lain. Pasangkan huruf sesuai urutannya.' })).concat([{ v: ss[0] + ss[1] + ss[2], why: 'Itu kelilingnya.' }])),
      hints: ['Pada segitiga kongruen, sisi yang bersesuaian sama panjang.', S2[x] + ' berpasangan dengan ' + 'ABC'[x] + ', dan ' + S2[y] + ' dengan ' + 'ABC'[y] + '.', 'Lihat kartu: pasangan huruf.', 'Cari panjang sisi ' + 'ABC'[x] + 'ABC'[y] + ' pada soal.', contohLain('Contoh: ΔABC ≅ ΔRPQ dengan BC = 9 cm, maka PQ = 9 cm.')],
      hintVisual: { type: 'kartu', judul: 'Pasangan huruf', kartu: [{ atas: 'A B C', bawah: 'segitiga pertama' }, { atas: S2.split('').join(' '), bawah: 'segitiga kedua' }] },
    };
  }
  const T = pick(TEMPLAT_SEG), jenis = pick(['sss', 'sas', 'asa', 'tidak'] as const), v = ri(0, 2);
  // sisi i menghubungkan titik i dan i+1: AB (0), BC (1), CA (2). Titik v diapit sisi v−1 dan v.
  const tampilS = [false, false, false], tampilU = [false, false, false];
  if (jenis === 'sss') tampilS.fill(true);
  else if (jenis === 'sas') { tampilS[v] = true; tampilS[(v + 2) % 3] = true; tampilU[v] = true; }
  else if (jenis === 'asa') { tampilU[v] = true; tampilU[(v + 1) % 3] = true; tampilS[v] = true; }
  else tampilU.fill(true);
  const vis = { type: 'kongruen5' as const, s: T.s, u: T.u, tampilS, tampilU };
  return {
    node: 'g53', kind: 'syaratKongruen', prompt: 'Ukuran yang sama pada kedua segitiga ditunjukkan di gambar. Syarat kongruen mana yang dipakai?', visual: vis, answer: jenis,
    choices: (['sss', 'sas', 'asa', 'tidak'] as const).map((j) => ({ v: j, label: LABEL_SYARAT[j], why: j === jenis ? null : j === 'tidak' ? 'Ukuran yang diketahui sudah cukup untuk memastikan kongruen.' : j === 'sss' ? 'Tidak ketiga sisinya diketahui.' : j === 'sas' ? 'Periksa: apakah sudutnya diapit oleh dua sisi yang diketahui?' : 'Periksa: apakah sisinya diapit oleh dua sudut yang diketahui?' })),
    hints: ['Syarat kongruen: tiga sisi, dua sisi dan sudut apitnya, atau dua sudut dan sisi apitnya.', 'Hitung berapa sisi dan berapa sudut yang diketahui.', 'Lihat gambar: perhatikan letak sudut di antara sisi, atau sisi di antara sudut.', 'Tiga sudut saja tidak cukup, karena segitiga bisa sama bentuk tetapi beda ukuran.', contohLain('Contoh: diketahui AB, AC, dan ∠A. ∠A diapit AB dan AC, jadi syaratnya sisi-sudut-sisi.')],
    hintVisual: vis,
  };
}

// G54: sudut dalam dan sudut luar segitiga
const KOEF_SUDUT: [number, number, number][] = [[1, 2, 3], [1, 1, 2], [2, 3, 4], [1, 3, 5], [2, 3, 5], [3, 4, 5], [1, 4, 7], [4, 5, 6], [1, 2, 6], [2, 2, 5]];
const kx = (k: number) => (k === 1 ? '' : k) + 'x°';
function genG54(): Soal {
  const r = Math.random(), a = ri(25, 85), b = ri(25, 85), c = 180 - a - b;
  if (c < 15 && r < 0.7) return genG54();
  if (r < 0.4) {
    const ans = a + b, vis = { type: 'segitigaLuar' as const, a: a + '°', b: b + '°', c: null, luar: '?' };
    return {
      node: 'g54', kind: 'sudutLuar', prompt: 'Berapa derajat sudut luar yang bertanda tanya?', visual: vis, answer: ans,
      choices: susunZ(ans, [{ v: c, why: 'Itu sudut dalam di titik itu. Sudut luar adalah pelurusnya.' }, { v: 360 - a - b, why: 'Sudut luar dan sudut dalam di sebelahnya berjumlah 180°, bukan 360°.' }, { v: Math.abs(a - b), why: 'Sudut luar sama dengan jumlah dua sudut dalam yang tidak bersebelahan.' }]),
      hints: ['Sudut luar dan sudut dalam di sebelahnya membentuk garis lurus, jumlahnya 180°.', 'Sudut luar segitiga sama dengan jumlah dua sudut dalam yang jauh darinya.', 'Lihat gambar: dua sudut yang diketahui ada di titik lain.', 'Jumlahkan ' + a + '° dan ' + b + '°.', contohLain('Contoh: dua sudut dalam 50° dan 70°, sudut luar di titik ketiga 120°.')],
      hintVisual: vis,
    };
  }
  if (r < 0.7) {
    const e = a + b, vis = { type: 'segitigaLuar' as const, a: a + '°', b: '?', c: null, luar: e + '°' };
    return {
      node: 'g54', kind: 'dalamDariLuar', prompt: 'Berapa derajat sudut dalam yang bertanda tanya?', visual: vis, answer: b,
      choices: susunZ(b, [{ v: e + a, why: 'Sudut luar = jumlah dua sudut dalam yang jauh, jadi sudut yang dicari = sudut luar − ' + a + '°.' }, { v: 180 - e, why: 'Itu sudut dalam yang bersebelahan dengan sudut luar.' }, { v: 180 - a, why: 'Sudut luar ' + e + '° juga harus dipakai.' }]),
      hints: ['Sudut luar segitiga sama dengan jumlah dua sudut dalam yang jauh darinya.', 'Sudut luar ' + e + '° sama dengan ' + a + '° ditambah sudut yang dicari.', 'Lihat gambar: sudut yang dicari dan ' + a + '° adalah dua sudut yang jauh dari sudut luar.', 'Kurangi ' + e + '° dengan ' + a + '°.', contohLain('Contoh: sudut luar 130° dan satu sudut jauh 55°, sudut lainnya 75°.')],
      hintVisual: vis,
    };
  }
  const K = shuffle(pick(KOEF_SUDUT)), jum = K[0] + K[1] + K[2], ans = 180 / jum;
  return {
    node: 'g54', kind: 'aljabarSudut', prompt: 'Besar sudut-sudut sebuah segitiga adalah ' + kx(K[0]) + ', ' + kx(K[1]) + ', dan ' + kx(K[2]) + '. Berapa nilai x?', visual: null, answer: ans,
    choices: susunZ(ans, [{ v: ifInt(360 / jum), why: 'Jumlah sudut dalam segitiga 180°, bukan 360°.' }, { v: 180 - jum, why: 'Koefisien x dijumlah lalu dipakai untuk membagi 180, bukan mengurangi.' }, { v: Math.max(...K) * ans, why: 'Itu besar sudut terbesar. Yang ditanya nilai x.' }]),
    hints: ['Jumlah sudut dalam segitiga 180°.', 'Tulis persamaannya: ' + kx(K[0]) + ' + ' + kx(K[1]) + ' + ' + kx(K[2]) + ' = 180°.', 'Lihat kartu: kumpulkan suku x.', 'Jumlahkan koefisien x, lalu bagi 180 dengan hasilnya.', contohLain('Contoh: x° + 2x° + 3x° = 180°, maka 6x = 180 dan x = 30.')],
    hintVisual: { type: 'kartu', judul: 'Jumlah sudut 180°', kartu: [{ atas: kx(K[0]) }, { atas: kx(K[1]) }, { atas: kx(K[2]) }] },
  };
}

// Bonus Cambridge: arah tiga angka (bearing) (8Gp.01)
export const bearingL = (d: number) => String(((d % 360) + 360) % 360).padStart(3, '0') + '°';
const MATA_ANGIN: [string, number][] = [['utara', 0], ['timur laut', 45], ['timur', 90], ['tenggara', 135], ['selatan', 180], ['barat daya', 225], ['barat', 270], ['barat laut', 315]];
function genG5B(): Soal {
  const r = Math.random();
  if (r < 0.45) {
    let th = 0; do { th = ri(2, 70) * 5; } while (th % 90 === 0);
    const acuan = th > 90 && th < 270 ? 'S' as const : 'U' as const, lancip = acuan === 'U' ? (th < 90 ? th : 360 - th) : Math.abs(180 - th), ans = bearingL(th);
    const vis = { type: 'bearing' as const, sudut: th, acuan, label: lancip + '°' };
    return {
      node: 'g5b', kind: 'bacaBearing', prompt: 'Berapa arah tiga angka (bearing) titik B dari titik A?', visual: vis, answer: ans,
      choices: susunP({ v: ans, why: null }, [{ v: bearingL(lancip), why: 'Bearing selalu diukur dari arah utara searah jarum jam, sampai ke garis AB.' }, { v: bearingL(360 - th), why: 'Itu diukur berlawanan arah jarum jam. Bearing searah jarum jam.' }, { v: bearingL(th + 180), why: 'Itu bearing A dari B (arah sebaliknya).' }, { v: bearingL(90 - th), why: 'Bearing diukur dari utara, bukan dari timur.' }].filter((c) => c.v !== ans)),
      hints: ['Bearing diukur dari arah utara, berputar searah jarum jam, dan ditulis dengan tiga angka.', 'Sudut ' + lancip + '° pada gambar diukur dari garis ' + (acuan === 'U' ? 'utara' : 'selatan') + '.', 'Lihat gambar: bayangkan jarum jam berputar dari utara sampai ke garis AB.', acuan === 'U' ? (th < 90 ? 'Garis AB condong ke timur dari utara.' : 'Garis AB condong ke barat dari utara. Hitung 360° dikurangi sudutnya.') : th < 180 ? 'Dari utara ke selatan sudah 180°. Garis AB ada sebelum selatan.' : 'Dari utara ke selatan sudah 180°, lalu tambah sudutnya.', contohLain('Contoh: B di barat laut dengan sudut 30° dari utara, bearingnya 330°.')],
      hintVisual: vis,
    };
  }
  if (r < 0.7) {
    const [nm, d] = pick(MATA_ANGIN), ans = bearingL(d);
    return {
      node: 'g5b', kind: 'mataAngin', prompt: 'Arah ' + nm + ' sama dengan bearing …', visual: null, answer: ans,
      choices: susunP({ v: ans, why: null }, shuffle(MATA_ANGIN.filter(([n]) => n !== nm)).slice(0, 3).map(([n, x]) => ({ v: bearingL(x), why: 'Itu arah ' + n + '.' }))),
      hints: ['Utara = 000°, lalu berputar searah jarum jam.', 'Setiap seperempat putaran searah jarum jam bertambah 90°.', 'Lihat mawar angin: arah di antaranya berada di tengah-tengah.', 'Cari dua arah utama yang mengapit ' + nm + ', lalu ambil tengahnya.', contohLain('Contoh: arah di antara utara dan timur adalah 045°.')],
      hintVisual: { type: 'bearing', sudut: 0, acuan: 'U', label: '' },
    };
  }
  let th = 0; do { th = ri(1, 71) * 5; } while (th % 180 === 0);
  const ans = bearingL(th + 180);
  return {
    node: 'g5b', kind: 'bearingBalik', prompt: 'Bearing kapal B dari pelabuhan A adalah ' + bearingL(th) + '. Berapa bearing A dari B?', visual: null, answer: ans,
    choices: susunP({ v: ans, why: null }, [{ v: bearingL(360 - th), why: 'Arah sebaliknya berbeda 180°, bukan dicerminkan.' }, { v: bearingL(th + 90), why: 'Arah sebaliknya berbeda 180°, bukan 90°.' }, { v: bearingL(th), why: 'Itu bearing B dari A. Dari B, arahnya berbalik.' }].filter((c) => c.v !== ans)),
    hints: ['Arah dari B ke A berlawanan dengan arah dari A ke B.', 'Arah yang berlawanan berbeda 180°.', 'Lihat gambar: garis utara juga digambar di titik B.', th < 180 ? 'Tambahkan 180° pada ' + bearingL(th) + '.' : 'Kurangi ' + bearingL(th) + ' dengan 180°.', contohLain('Contoh: bearing B dari A 060°, maka bearing A dari B 240°.')],
    hintVisual: { type: 'bearing', sudut: th, acuan: 'U', label: bearingL(th) },
  };
}

// Bonus Cambridge: translasi dengan vektor (8Gp.03)
export const vekL = (a: number, b: number) => 'T(' + Z(a) + ', ' + Z(b) + ')';
function genG5V(): Soal {
  const r = Math.random(), M = 6;
  let x = 0, y = 0, a = 0, b = 0;
  do { x = ri(-5, 5); y = ri(-5, 5); a = nonNol(-6, 6); b = nonNol(-6, 6); } while (Math.abs(x + a) > 5 || Math.abs(y + b) > 5 || a === b);
  if (r < 0.4) {
    const ans = koordL(x + a, y + b);
    return {
      node: 'g5v', kind: 'bayanganTitik', prompt: 'Titik P' + koordL(x, y) + ' ditranslasi oleh vektor ' + vekL(a, b) + '. Di mana bayangannya, P′?', visual: null, answer: ans,
      choices: susunP({ v: ans, why: null }, [{ v: koordL(x - a, y - b), why: 'Translasi menambahkan vektor, bukan mengurangi.' }, { v: koordL(x + b, y + a), why: 'Komponen pertama vektor menggeser x, komponen kedua menggeser y.' }, { v: koordL(a, b), why: 'Itu vektornya. Tambahkan pada titik P.' }, { v: koordL(x + a, y - b), why: 'Periksa tanda komponen kedua.' }].filter((c) => c.v !== ans)),
      hints: ['Translasi menggeser setiap titik dengan jarak dan arah yang sama.', 'Komponen pertama ' + Z(a) + ' menggeser ke ' + (a > 0 ? 'kanan' : 'kiri') + ', komponen kedua ' + Z(b) + ' menggeser ke ' + (b > 0 ? 'atas' : 'bawah') + '.', 'Lihat bidang koordinat: mulai dari P lalu melangkah.', 'Hitung ' + Z(x) + ' + ' + par(a) + ' dan ' + Z(y) + ' + ' + par(b) + '.', contohLain('Contoh: (1, 4) ditranslasi T(3, −2) menjadi (4, 2).')],
      hintVisual: { type: 'vektorGrid', maks: M, dari: [x, y], ke: [x, y], nd: 'P', nk: '' },
    };
  }
  if (r < 0.75) {
    const ans = vekL(a, b), vis = { type: 'vektorGrid' as const, maks: M, dari: [x, y], ke: [x + a, y + b], nd: 'P', nk: 'P′' };
    return {
      node: 'g5v', kind: 'cariVektor', prompt: 'Titik P dipindah ke P′. Vektor translasinya adalah …', visual: vis, answer: ans,
      choices: susunP({ v: ans, why: null }, [{ v: vekL(-a, -b), why: 'Itu dari P′ ke P. Vektor dihitung dari titik asal ke bayangan.' }, { v: vekL(b, a), why: 'Komponen pertama adalah geseran mendatar.' }, { v: vekL(a, -b), why: 'Periksa arah tegaknya: naik positif, turun negatif.' }]),
      hints: ['Vektor T(a, b): a geseran mendatar, b geseran tegak.', 'Ke kanan dan ke atas positif, ke kiri dan ke bawah negatif.', 'Lihat bidang koordinat: hitung petak dari P ke P′.', 'Hitung selisih x dan selisih y dari P ke P′.', contohLain('Contoh: dari (−1, 2) ke (3, −1), geserannya T(4, −3).')],
      hintVisual: vis,
    };
  }
  const ans = koordL(x, y);
  return {
    node: 'g5v', kind: 'titikAsal', prompt: 'Bayangan titik Q oleh vektor ' + vekL(a, b) + ' adalah Q′' + koordL(x + a, y + b) + '. Koordinat Q adalah …', visual: null, answer: ans,
    choices: susunP({ v: ans, why: null }, [{ v: koordL(x + 2 * a, y + 2 * b), why: 'Itu menggeser Q′ lagi. Untuk mencari Q, kerjakan mundur.' }, { v: koordL(x + a - b, y + b - a), why: 'Kurangi komponen pertama dari x, komponen kedua dari y.' }, { v: koordL(-x, -y), why: 'Periksa tandanya.' }, { v: koordL(x + a, y + b), why: 'Itu Q′ sendiri. Cari titik asalnya.' }].filter((c) => c.v !== ans)),
    hints: ['Q′ = Q + vektor, jadi Q = Q′ − vektor.', 'Kerjakan mundur: geser ke arah sebaliknya.', 'Lihat bidang koordinat: mulai dari Q′.', 'Hitung ' + Z(x + a) + ' − ' + par(a) + ' dan ' + Z(y + b) + ' − ' + par(b) + '.', contohLain('Contoh: Q′(5, 1) oleh T(2, −3), maka Q = (3, 4).')],
    hintVisual: { type: 'vektorGrid', maks: M, dari: [x + a, y + b], ke: [x + a, y + b], nd: 'Q′', nk: '' },
  };
}

// =====================================================================
// Zona Analisis Data dan Peluang
// =====================================================================
const SURVEI = [
  { siapa: 'Kepala sekolah', pop: 'siswa SMP Harapan', topik: 'menu kantin favorit' },
  { siapa: 'Ketua OSIS', pop: 'siswa SMP Nusantara', topik: 'ekstrakurikuler yang paling diminati' },
  { siapa: 'Petugas puskesmas', pop: 'warga Desa Sukamaju', topik: 'lama tidur warga setiap malam' },
  { siapa: 'Pengelola perpustakaan', pop: 'anggota perpustakaan kota', topik: 'jenis buku yang paling sering dipinjam' },
];
// D51: populasi dan sampel
function genD51(): Soal {
  const r = Math.random(), S = pick(SURVEI), N = ri(4, 12) * 100, n = ri(3, 10) * 10;
  if (r < 0.35) {
    const tanyaPop = Math.random() < 0.5, ans = tanyaPop ? 'pop' : 'sampel';
    return {
      node: 'd51', kind: tanyaPop ? 'populasi' : 'sampel', prompt: S.siapa + ' ingin tahu ' + S.topik + ' dari ' + N + ' ' + S.pop + '. Ia bertanya kepada ' + n + ' orang yang dipilih acak. Apa ' + (tanyaPop ? 'populasinya' : 'sampelnya') + '?', visual: null, answer: ans,
      choices: [{ v: 'pop', label: 'Semua ' + N + ' ' + S.pop, why: tanyaPop ? null : 'Itu populasinya, yaitu seluruh kelompok yang ingin diketahui.' }, { v: 'sampel', label: n + ' orang yang dipilih acak', why: tanyaPop ? 'Itu sampelnya, hanya sebagian yang ditanya.' : null }, { v: 'topik', label: S.topik.charAt(0).toUpperCase() + S.topik.slice(1), why: 'Itu hal yang ingin diketahui, bukan kelompok orangnya.' }, { v: 'siapa', label: S.siapa, why: 'Itu orang yang melakukan survei.' }],
      hints: ['Populasi adalah seluruh kelompok yang ingin diketahui.', 'Sampel adalah sebagian kecil dari populasi yang benar-benar ditanya.', 'Lihat gambar: titik berwarna adalah anggota yang ditanya.', 'Siapa saja yang ingin diketahui pendapatnya, dan siapa yang benar-benar ditanya?', contohLain('Contoh: ingin tahu tinggi 300 siswa, mengukur 30 siswa. Populasinya 300 siswa, sampelnya 30 siswa.')],
      hintVisual: { type: 'populasi', n: 100, pilih: shuffle(Array.from({ length: 100 }, (_, i) => i)).slice(0, 10) },
    };
  }
  if (r < 0.65) {
    const pilihan = shuffle([
      { v: 'acak', label: 'Memilih acak 5 orang dari setiap kelas', why: null },
      { v: 'klub', label: 'Bertanya kepada semua anggota satu klub', why: 'Anggota satu klub punya minat yang mirip, jadi tidak mewakili semua.' },
      { v: 'teman', label: 'Bertanya kepada teman sebangku saja', why: 'Terlalu sedikit dan hanya satu kelompok.' },
      { v: 'pagi', label: 'Bertanya kepada yang datang paling pagi', why: 'Yang datang pagi belum tentu mewakili semua siswa.' },
    ]);
    return {
      node: 'd51', kind: 'sampelBaik', prompt: 'OSIS ingin tahu ' + pick(['olahraga favorit', 'jam belajar di rumah', 'jajanan kesukaan']) + ' seluruh siswa sekolah. Cara mengambil sampel mana yang paling mewakili?', visual: null, answer: 'acak',
      choices: pilihan,
      hints: ['Sampel yang baik mewakili seluruh populasi.', 'Setiap anggota populasi sebaiknya punya peluang yang sama untuk terpilih.', 'Lihat gambar: titik berwarna tersebar di seluruh populasi, tidak berkumpul di satu tempat.', 'Cari cara yang memilih dari semua kelompok, tanpa memilih orang tertentu.', contohLain('Contoh: mengundi nomor absen dari seluruh kelas lebih baik daripada bertanya pada satu kelas saja.')],
      hintVisual: { type: 'populasi', n: 100, pilih: [3, 17, 22, 38, 41, 56, 63, 79, 84, 95] },
    };
  }
  let k = 0, N2 = 0, n2 = 0;
  do { n2 = pick([20, 25, 40, 50, 60, 80, 100]); k = ri(3, n2 - 3); N2 = ri(3, 15) * 100; } while ((k * N2) % n2 !== 0);
  const ans = (k * N2) / n2, hal = pick(['suka basket', 'membawa bekal', 'bersepeda ke sekolah', 'punya hewan peliharaan']);
  return {
    node: 'd51', kind: 'perkiraanPopulasi', prompt: 'Dari ' + n2 + ' siswa yang dipilih acak, ' + k + ' siswa ' + hal + '. Perkirakan banyak siswa yang ' + hal + ' dari ' + fmtN(N2) + ' siswa sekolah itu.', visual: null, answer: ans,
    choices: susunZ(ans, [{ v: k, why: 'Itu hanya di sampel. Perkirakan untuk seluruh sekolah.' }, { v: ifInt(((n2 - k) * N2) / n2), why: 'Itu perkiraan siswa yang tidak ' + hal + '.' }, { v: N2 - (n2 - k), why: 'Pakai perbandingan, bukan pengurangan.' }]),
    hints: ['Anggap perbandingan di sampel sama dengan di seluruh sekolah.', 'Di sampel, ' + k + ' dari ' + n2 + ' siswa ' + hal + '.', 'Lihat kartu: pecahan di sampel dipakai untuk seluruh sekolah.', 'Hitung ' + k + '/' + n2 + ' × ' + fmtN(N2) + '.', contohLain('Contoh: 6 dari 30 sampel suka catur, sekolah 600 siswa: 6/30 × 600 = 120 siswa.')],
    hintVisual: { type: 'kartu', judul: 'Dari sampel ke populasi', kartu: [{ atas: k + ' dari ' + n2, bawah: 'di sampel' }, { atas: '? dari ' + fmtN(N2), bawah: 'di seluruh sekolah' }] },
  };
}

// D52: menyusun diagram lingkaran dari data (sudut juring)
const KAT_PIE = [{ judul: 'Ekstrakurikuler pilihan', label: ['Futsal', 'Pramuka', 'Tari', 'Robotik'] }, { judul: 'Cara ke sekolah', label: ['Jalan kaki', 'Sepeda', 'Motor', 'Bus'] }, { judul: 'Buah kesukaan', label: ['Mangga', 'Pisang', 'Jeruk', 'Apel'] }];
const TOTAL_PIE = [36, 40, 45, 60, 72, 90, 120, 180];
function bagiAcak(T: number, k: number, min: number): number[] {
  for (;;) { const xs = Array.from({ length: k - 1 }, () => ri(min, Math.floor(T / 2))); const s = T - xs.reduce((a, b) => a + b, 0); if (s >= min && new Set([...xs, s]).size === k) return shuffle([...xs, s]); }
}
function genD52(): Soal {
  const r = Math.random(), K = pick(KAT_PIE), T = pick(TOTAL_PIE), f = bagiAcak(T, 4, Math.max(2, Math.ceil(T / 12))), u = 360 / T, k = ri(0, 3);
  if (r < 0.5) {
    const batang = r < 0.2, ans = f[k] * u;
    const vis = batang ? { type: 'batangGanda' as const, judul: K.judul + ' (' + T + ' siswa)', kategori: K.label, seri: [{ nama: 'Siswa', ns: f }], skala: T <= 60 ? 2 : T <= 120 ? 5 : 10, maks: Math.ceil(Math.max(...f) / (T <= 60 ? 2 : T <= 120 ? 5 : 10)) * (T <= 60 ? 2 : T <= 120 ? 5 : 10) }
      : { type: 'tabel5' as const, judul: K.judul, baris: [['Pilihan', ...K.label], ['Banyak siswa', ...f.map(String)]] };
    return {
      node: 'd52', kind: batang ? 'batangKeSudut' : 'sudutSektor', prompt: 'Data ini akan dibuat diagram lingkaran. Berapa derajat sudut juring ' + K.label[k] + '?', visual: vis, answer: ans,
      choices: susunZ(ans, [{ v: f[k], why: 'Itu banyak siswanya. Ubah menjadi bagian dari 360°.' }, { v: ifInt((f[k] * 100) / T), why: 'Itu persennya. Sudut juring adalah bagian dari 360°.' }, { v: f[(k + 1) % 4] * u, why: 'Itu sudut juring ' + K.label[(k + 1) % 4] + '.' }, { v: ifInt((f[k] * 180) / T), why: 'Satu lingkaran penuh 360°, bukan 180°.' }]),
      hints: ['Satu lingkaran penuh = 360° untuk seluruh data.', 'Jumlah seluruh siswa ' + T + ', jadi satu siswa mendapat 360° : ' + T + '.', 'Lihat diagram: setiap juring sebanding dengan banyak siswanya.', 'Hitung ' + f[k] + '/' + T + ' × 360°.', contohLain('Contoh: 9 dari 36 siswa memilih futsal, sudutnya 9/36 × 360° = 90°.')],
      hintVisual: { type: 'kartu', judul: 'Sudut per siswa', kartu: [{ atas: '360°', bawah: 'untuk ' + T + ' siswa' }, { atas: f[k] + ' siswa', bawah: K.label[k] }] },
    };
  }
  if (r < 0.8) {
    const ans = f[k], vis = { type: 'pieSudut' as const, judul: K.judul, bagian: K.label.map((l, i) => ({ label: l, sudut: f[i] * u })) };
    return {
      node: 'd52', kind: 'dariSudut', prompt: 'Diagram lingkaran ini menunjukkan pilihan ' + T + ' siswa. Berapa siswa yang memilih ' + K.label[k] + '?', visual: vis, answer: ans,
      choices: susunZ(ans, [{ v: f[k] * u, why: 'Itu besar sudutnya. Ubah menjadi banyak siswa.' }, { v: ifInt((f[k] * u * 100) / 360), why: 'Itu persennya.' }, { v: f[(k + 2) % 4], why: 'Itu banyak siswa ' + K.label[(k + 2) % 4] + '.' }]),
      hints: ['Seluruh lingkaran 360° mewakili ' + T + ' siswa.', 'Bagian siswa = sudut juring : 360°.', 'Lihat diagram: baca sudut juring ' + K.label[k] + '.', 'Hitung sudut juring : 360 × ' + T + '.', contohLain('Contoh: juring 120° dari 90 siswa: 120/360 × 90 = 30 siswa.')],
      hintVisual: vis,
    };
  }
  const p = pick([5, 10, 15, 20, 25, 30, 40, 50, 75]), sud = (p * 36) / 10;
  return {
    node: 'd52', kind: 'persenSudut', prompt: 'Juring ' + sud + '° pada diagram lingkaran mewakili berapa persen data?', visual: null, answer: p,
    choices: susunPersen(p, [{ v: ifInt(sud / 2), why: '100% sama dengan 360°, bukan 200°.' }, { v: sud, why: 'Sudut tidak sama dengan persen. Bandingkan dengan 360°.' }, { v: ifInt((sud * 100) / 180), why: 'Satu lingkaran penuh 360°, bukan 180°.' }]),
    hints: ['Satu lingkaran penuh 360° = 100%.', '1% sama dengan 3,6°.', 'Lihat kartu: lingkaran penuh dan juringnya.', 'Hitung ' + sud + ' : 360 × 100%.', contohLain('Contoh: juring 90° = 90/360 = 1/4 = 25%.')],
    hintVisual: { type: 'kartu', judul: 'Sudut dan persen', kartu: [{ atas: '360°', bawah: '100%' }, { atas: sud + '°', bawah: '? %' }] },
  };
}

// D53: membandingkan dua kelompok data (rata-rata dan jangkauan)
/** Daftar n bilangan bulat dalam [lo, hi] dengan rata-rata bulat. */
function dataRata(n: number, lo: number, hi: number): number[] {
  for (;;) { const xs = Array.from({ length: n }, () => ri(lo, hi)); if (xs.reduce((a, b) => a + b, 0) % n === 0) return xs; }
}
const rata = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const jangk = (xs: number[]) => Math.max(...xs) - Math.min(...xs);
function genD53(): Soal {
  const r = Math.random(), lari = r >= 0.75;
  const [nA, nB] = lari ? pick([['Rani', 'Bima'], ['Sinta', 'Doni'], ['Lala', 'Yoga']]) : pick([['8A', '8B'], ['8C', '8D'], ['8E', '8F']]);
  const lo = lari ? 13 : 60, hi = lari ? 19 : 95, A = dataRata(6, lo, hi), B = dataRata(6, lo, hi);
  const vis = { type: 'tabel5' as const, judul: lari ? 'Waktu lari 100 m (detik)' : 'Nilai ulangan', baris: [[nA, ...A.map(String)], [nB, ...B.map(String)]] };
  if (r < 0.3) {
    const mA = rata(A), mB = rata(B), ans = mA > mB ? 'A' : mA < mB ? 'B' : 'sama';
    return {
      node: 'd53', kind: 'bandingRata', prompt: 'Kelompok mana yang rata-rata nilainya lebih tinggi?', visual: vis, answer: ans,
      choices: [{ v: 'A', label: nA, why: ans === 'A' ? null : 'Hitung lagi rata-rata ' + nA + ': jumlah nilai dibagi 6.' }, { v: 'B', label: nB, why: ans === 'B' ? null : 'Hitung lagi rata-rata ' + nB + ': jumlah nilai dibagi 6.' }, { v: 'sama', label: 'Rata-ratanya sama', why: ans === 'sama' ? null : 'Rata-rata kedua kelompok berbeda.' }],
      hints: ['Rata-rata = jumlah semua nilai : banyak nilai.', 'Hitung jumlah nilai setiap kelompok, lalu bagi 6.', 'Lihat tabel: jumlahkan setiap baris.', 'Bandingkan kedua rata-rata yang kamu dapat.', contohLain('Contoh: 70, 80, 90 rata-ratanya 80, sedangkan 75, 85, 86 rata-ratanya 82.')],
      hintVisual: { type: 'tabel5', judul: vis.judul, baris: [[nA, ...A.map(String), 'jumlah: ?'], [nB, ...B.map(String), 'jumlah: ?']] },
    };
  }
  if (r < 0.55) {
    const jA = jangk(A), jB = jangk(B), ans = jA > jB ? 'A' : jA < jB ? 'B' : 'sama';
    return {
      node: 'd53', kind: 'bandingJangkauan', prompt: 'Data kelompok mana yang lebih menyebar (jangkauannya lebih besar)?', visual: vis, answer: ans,
      choices: [{ v: 'A', label: nA, why: ans === 'A' ? null : 'Hitung lagi jangkauan ' + nA + ': nilai terbesar dikurangi nilai terkecil.' }, { v: 'B', label: nB, why: ans === 'B' ? null : 'Hitung lagi jangkauan ' + nB + ': nilai terbesar dikurangi nilai terkecil.' }, { v: 'sama', label: 'Jangkauannya sama', why: ans === 'sama' ? null : 'Jangkauan kedua kelompok berbeda.' }],
      hints: ['Jangkauan = nilai terbesar − nilai terkecil.', 'Cari nilai terbesar dan terkecil di setiap baris.', 'Lihat tabel: tandai nilai terbesar dan terkecil.', 'Bandingkan jangkauan kedua kelompok.', contohLain('Contoh: 60 sampai 90 jangkauannya 30, lebih menyebar daripada 72 sampai 84 (jangkauan 12).')],
      hintVisual: vis,
    };
  }
  if (r < 0.75) {
    const d = Math.abs(rata(A) - rata(B));
    if (!d) return genD53();
    return {
      node: 'd53', kind: 'selisihRata', prompt: 'Berapa selisih rata-rata nilai kedua kelompok?', visual: vis, answer: d,
      choices: susunZ(d, [{ v: Math.abs(A.reduce((a, b) => a + b, 0) - B.reduce((a, b) => a + b, 0)), why: 'Itu selisih jumlahnya. Bagi dulu dengan banyak data.' }, { v: Math.abs(jangk(A) - jangk(B)) !== d ? Math.abs(jangk(A) - jangk(B)) : null, why: 'Itu selisih jangkauannya.' }, { v: Math.abs(A[0] - B[0]), why: 'Bandingkan rata-ratanya, bukan nilai pertama saja.' }]),
      hints: ['Hitung rata-rata setiap kelompok dulu.', 'Rata-rata = jumlah : 6.', 'Lihat tabel: jumlahkan setiap baris.', 'Kurangkan rata-rata yang besar dengan yang kecil.', contohLain('Contoh: rata-rata 78 dan 72, selisihnya 6.')],
      hintVisual: vis,
    };
  }
  const jA = jangk(A), jB = jangk(B);
  if (jA === jB) return genD53();
  const ans = jA < jB ? 'A' : 'B';
  return {
    node: 'd53', kind: 'konsisten', prompt: 'Pelatih memilih pelari yang waktunya paling konsisten (jangkauan waktunya paling kecil). Siapa yang dipilih?', visual: vis, answer: ans,
    choices: [{ v: 'A', label: nA, why: ans === 'A' ? null : 'Waktu ' + nA + ' lebih menyebar.' }, { v: 'B', label: nB, why: ans === 'B' ? null : 'Waktu ' + nB + ' lebih menyebar.' }],
    hints: ['Konsisten berarti waktunya tidak jauh berbeda dari lari ke lari.', 'Ukur dengan jangkauan: waktu terlama − waktu tercepat.', 'Lihat tabel: tandai waktu terbesar dan terkecil di setiap baris.', 'Hitung jangkauan kedua pelari, lalu pilih yang lebih kecil.', contohLain('Contoh: waktu 15 sampai 16 detik lebih konsisten daripada 13 sampai 18 detik.')],
    hintVisual: vis,
  };
}

// D54: frekuensi relatif dan frekuensi harapan
const DADU_KJ = KEJADIAN_DADU;
function genD54(): Soal {
  const r = Math.random();
  if (r < 0.3) {
    const [benda, hasil] = pick([['Sebuah paku payung', 'jatuh dengan ujung ke atas'], ['Sebuah tutup botol', 'jatuh terbalik'], ['Sebuah dadu', 'muncul angka 6'], ['Sebuah koin', 'muncul gambar']]);
    let N = 0, k = 0;
    do { N = pick([20, 30, 40, 50, 60, 80, 100, 120]); k = ri(Math.ceil(N / 8), Math.floor(benda === 'Sebuah dadu' ? N / 4 : (N * 7) / 10)); } while (fpb(k, N) === 1 && Math.random() < 0.5);
    const ans = pecI(k, N);
    return {
      node: 'd54', kind: 'frekRelatif', prompt: benda + ' dilempar ' + N + ' kali dan ' + hasil + ' sebanyak ' + k + ' kali. Berapa frekuensi relatifnya?', visual: null, answer: ans,
      choices: susunS(ans, [{ v: pecI(k, N - k), why: 'Bandingkan dengan seluruh lemparan, bukan dengan lemparan sisanya.' }, { v: pecI(N - k, N), why: 'Itu untuk hasil sebaliknya.' }, { v: N !== 100 ? pecI(k, 100) : pecI(k, 50), why: 'Bandingkan dengan ' + N + ' lemparan.' }, { v: pecI(k + 1, N), why: 'Hitung lagi banyak kejadiannya.' }]),
      hints: ['Frekuensi relatif = banyak kejadian : banyak percobaan.', 'Kejadiannya terjadi ' + k + ' kali dari ' + N + ' lemparan.', 'Lihat kartu: pecahan dari hasil percobaan.', 'Tulis ' + k + '/' + N + ', lalu sederhanakan.', contohLain('Contoh: 12 kali dari 40 lemparan, frekuensi relatifnya 12/40 = 3/10.')],
      hintVisual: { type: 'kartu', judul: 'Frekuensi relatif', kartu: [{ atas: String(k), bawah: 'kejadian' }, { atas: String(N), bawah: 'percobaan' }] },
    };
  }
  if (r < 0.55) {
    let m = 0, b = 0, n = 0;
    do { m = ri(1, 6); b = ri(1, 7); n = pick([20, 30, 40, 50, 60, 80, 100]); } while ((n * m) % (m + b) !== 0);
    const ans = (n * m) / (m + b);
    return {
      node: 'd54', kind: 'harapanKantong', prompt: 'Kantong berisi ' + m + ' kelereng merah dan ' + b + ' kelereng biru. Satu kelereng diambil lalu dikembalikan, sebanyak ' + n + ' kali. Berapa kali harapan terambil merah?', visual: null, answer: ans,
      choices: susunZ(ans, [{ v: ifInt((n * b) / (m + b)), why: 'Itu harapan terambil biru.' }, { v: ifInt((n * m) / b), why: 'Peluangnya merah dibanding semua kelereng, bukan dibanding biru.' }, { v: m, why: 'Itu banyak kelereng merah di kantong.' }]),
      hints: ['Frekuensi harapan = peluang × banyak percobaan.', 'Peluang merah = banyak merah : banyak semua kelereng.', 'Lihat kartu: isi kantong.', 'Hitung ' + m + '/' + (m + b) + ' × ' + n + '.', contohLain('Contoh: 2 merah dan 3 biru, diambil 50 kali: 2/5 × 50 = 20 kali.')],
      hintVisual: { type: 'kartu', judul: 'Isi kantong', kartu: [{ atas: m + ' merah' }, { atas: b + ' biru' }] },
    };
  }
  if (r < 0.75) {
    const [kej, f] = pick(DADU_KJ), cocok = [1, 2, 3, 4, 5, 6].filter(f).length, n = pick([30, 60, 90, 120, 180, 300]), ans = (n * cocok) / 6;
    return {
      node: 'd54', kind: 'harapanDadu', prompt: 'Sebuah dadu dilempar ' + n + ' kali. Berapa kali harapan muncul ' + kej + '?', visual: null, answer: ans,
      choices: susunZ(ans, [{ v: n / 6, why: 'Ada ' + cocok + ' mata dadu yang cocok, bukan satu.' }, { v: ifInt((n * (6 - cocok)) / 6), why: 'Itu harapan untuk yang tidak cocok.' }, { v: cocok, why: 'Itu banyak mata dadu yang cocok.' }]),
      hints: ['Frekuensi harapan = peluang × banyak percobaan.', 'Tulis mata dadu yang termasuk ' + kej + '.', 'Lihat kartu: enam mata dadu.', 'Peluangnya banyak mata yang cocok : 6. Kalikan dengan ' + n + '.', contohLain('Contoh: dadu dilempar 60 kali, harapan muncul angka 1 atau 2 adalah 2/6 × 60 = 20 kali.')],
      hintVisual: { type: 'kartu', judul: 'Mata dadu', kartu: [1, 2, 3, 4, 5, 6].map((x) => ({ atas: String(x) })) },
    };
  }
  const warna = ['Merah', 'Biru', 'Kuning', 'Hijau'], N = pick([40, 50, 60, 80, 100]), f = bagiAcak(N, 4, 4), k = ri(0, 3), ans = pecI(f[k], N);
  return {
    node: 'd54', kind: 'perkiraanPeluang', prompt: 'Jarum putar diputar ' + N + ' kali. Dari tabel hasil, perkirakan peluang jarum berhenti di warna ' + warna[k].toLowerCase() + '.', visual: { type: 'tabel5', judul: 'Hasil putaran', baris: [['Warna', ...warna], ['Banyak', ...f.map(String)]] }, answer: ans,
    choices: susunS(ans, [{ v: '1/4', why: 'Itu peluang teoretis bila semua bagian sama besar. Soal meminta perkiraan dari percobaan.' }, { v: pecI(f[k], 100) !== ans ? pecI(f[k], 100) : null, why: 'Bandingkan dengan ' + N + ' putaran.' }, { v: pecI(N - f[k], N), why: 'Itu untuk selain warna ' + warna[k].toLowerCase() + '.' }, { v: pecI(f[(k + 1) % 4], N), why: 'Itu untuk warna ' + warna[(k + 1) % 4].toLowerCase() + '.' }]),
    hints: ['Peluang dari percobaan = frekuensi relatif.', 'Frekuensi relatif = banyak kejadian : banyak percobaan.', 'Lihat tabel: cari baris banyak untuk warna itu.', 'Tulis sebagai pecahan dari ' + N + ', lalu sederhanakan.', contohLain('Contoh: biru 15 kali dari 60 putaran, perkiraan peluangnya 15/60 = 1/4.')],
    hintVisual: { type: 'tabel5', judul: 'Hasil putaran', baris: [['Warna', ...warna], ['Banyak', ...f.map(String)]] },
  };
}

// D55: ruang sampel dan peluang kejadian majemuk
const PERCOBAAN: [string, number, number][] = [['dua dadu dilempar bersamaan', 36, 12], ['satu koin dan satu dadu dilempar bersamaan', 12, 8], ['dua koin dilempar bersamaan', 4, 2], ['tiga koin dilempar bersamaan', 8, 6], ['satu dadu dilempar dan satu jarum putar 4 warna diputar', 24, 10], ['dua jarum putar 3 warna diputar', 9, 6]];
const gridDua = () => ({ type: 'gridDadu' as const, baris: ['1', '2', '3', '4', '5', '6'], kolom: ['1', '2', '3', '4', '5', '6'], isi: [1, 2, 3, 4, 5, 6].map((a) => [1, 2, 3, 4, 5, 6].map((b) => String(a + b))) });
function genD55(): Soal {
  const r = Math.random();
  if (r < 0.25) {
    const [teks, ans, jumlah] = pick(PERCOBAAN);
    return {
      node: 'd55', kind: 'banyakHasil', prompt: 'Berapa banyak hasil yang mungkin jika ' + teks + '?', visual: null, answer: ans,
      choices: susunZ(ans, [{ v: jumlah, why: jumlah === 2 ? 'Setiap koin punya 2 hasil, tetapi pasangan hasilnya lebih banyak.' : 'Banyak hasilnya dikali, bukan dijumlah.' }, { v: ans * 2, why: 'Hitung lagi dengan tabel: baris × kolom.' }, { v: ans / 2, why: 'Hitung lagi dengan tabel: baris × kolom.' }]),
      hints: ['Buat tabel atau diagram pohon untuk mendaftar semua hasil.', 'Setiap hasil benda pertama dipasangkan dengan setiap hasil benda kedua.', 'Lihat tabel: banyak kotak = banyak baris × banyak kolom.', 'Kalikan banyak hasil setiap benda.', contohLain('Contoh: koin (2 hasil) dan jarum putar 5 warna: 2 × 5 = 10 hasil.')],
      hintVisual: teks.startsWith('dua dadu') ? gridDua() : { type: 'gridDadu', baris: ['G', 'A'], kolom: ['G', 'A'], isi: [['GG', 'GA'], ['AG', 'AA']] },
    };
  }
  if (r < 0.55) {
    const jenis = pick(['sama', 'lebih', 'kurang'] as const), S = jenis === 'sama' ? ri(3, 11) : jenis === 'lebih' ? ri(6, 10) : ri(4, 8);
    const cocok = (x: number) => (jenis === 'sama' ? x === S : jenis === 'lebih' ? x > S : x < S);
    let n = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (cocok(a + b)) n++;
    const ans = pecI(n, 36), kata = jenis === 'sama' ? S : (jenis === 'lebih' ? 'lebih dari ' : 'kurang dari ') + S;
    return {
      node: 'd55', kind: 'peluangDuaDadu', prompt: 'Dua dadu dilempar bersamaan. Berapa peluang jumlah mata dadunya ' + kata + '?', visual: null, answer: ans,
      choices: susunS(ans, [{ v: n <= 12 ? pecI(n, 12) : null, why: 'Ada 36 hasil yang mungkin, bukan 12.' }, { v: pecI(36 - n, 36), why: 'Itu peluang kejadian sebaliknya.' }, { v: pecI(1, 11), why: 'Jumlah 2 sampai 12 tidak sama mungkin. Hitung dengan tabel 6 × 6.' }, { v: pecI(n + 1, 36), why: 'Hitung lagi kotak yang cocok di tabel.' }]),
      hints: ['Ada 6 × 6 = 36 hasil yang sama mungkin.', 'Buat tabel jumlah: baris dadu pertama, kolom dadu kedua.', 'Lihat tabel: tandai kotak yang jumlahnya ' + kata + '.', 'Hitung kotak yang ditandai, lalu tulis sebagai pecahan dari 36 dan sederhanakan.', contohLain('Contoh: jumlah 4 muncul di (1, 3), (2, 2), (3, 1), jadi peluangnya 3/36 = 1/12.')],
      hintVisual: gridDua(),
    };
  }
  if (r < 0.8) {
    const sisi = pick(['gambar', 'angka']), [kej, f] = pick(DADU_KJ), n = [1, 2, 3, 4, 5, 6].filter(f).length, ans = pecI(n, 12);
    return {
      node: 'd55', kind: 'peluangKoinDadu', prompt: 'Satu koin dan satu dadu dilempar bersamaan. Berapa peluang muncul sisi ' + sisi + ' dan ' + kej + '?', visual: null, answer: ans,
      choices: susunS(ans, [{ v: pecI(n, 6), why: 'Itu peluang dadunya saja. Koinnya juga harus ' + sisi + '.' }, { v: pecI(n + 1, 8), why: 'Peluang kejadian majemuk dikali, bukan dijumlah.' }, { v: pecI(n + 6, 12), why: 'Kata "dan" berarti kedua hal harus terjadi bersamaan.' }]),
      hints: ['Ada 2 × 6 = 12 hasil yang mungkin.', 'Tulis hasil berpasangan: (' + sisi.charAt(0).toUpperCase() + ', 1), (' + sisi.charAt(0).toUpperCase() + ', 2), dan seterusnya.', 'Lihat tabel: baris koin, kolom dadu.', 'Hitung pasangan dengan sisi ' + sisi + ' dan mata dadu ' + kej + ', lalu bagi 12.', contohLain('Contoh: peluang gambar dan angka 5 adalah 1/12.')],
      hintVisual: { type: 'gridDadu', baris: ['G', 'A'], kolom: ['1', '2', '3', '4', '5', '6'], isi: ['G', 'A'].map((s) => [1, 2, 3, 4, 5, 6].map((d) => s + d)) },
    };
  }
  const tiga = Math.random() < 0.4, k = tiga ? 3 : 2, jenis = pick(['minSatu', 'tepatSatu', 'semuaAngka'] as const), total = 2 ** k;
  const n = jenis === 'minSatu' ? total - 1 : jenis === 'tepatSatu' ? k : 1, ans = pecI(n, total);
  const kata = jenis === 'minSatu' ? 'paling sedikit satu gambar' : jenis === 'tepatSatu' ? 'tepat satu gambar' : 'semuanya angka';
  return {
    node: 'd55', kind: 'peluangKoin', prompt: (tiga ? 'Tiga' : 'Dua') + ' koin dilempar bersamaan. Berapa peluang muncul ' + kata + '?', visual: null, answer: ans,
    choices: susunS(ans, [{ v: pecI(n, k + 1), why: 'Hasil seperti "dua gambar, satu angka" tidak sama mungkin. Daftar semua ' + total + ' hasil.' }, { v: pecI(total - n, total), why: 'Itu peluang kejadian sebaliknya.' }, { v: jenis === 'minSatu' ? '1/2' : pecI(n + 1, total), why: 'Hitung lagi hasil yang cocok dari daftar.' }]),
    hints: ['Daftar semua hasil: setiap koin bisa gambar (G) atau angka (A).', 'Ada ' + total + ' hasil yang sama mungkin.', 'Lihat tabel: semua pasangan hasil.', 'Hitung hasil yang ' + kata + ', lalu bagi ' + total + '.', contohLain('Contoh: dua koin, peluang dua gambar adalah 1/4, karena hanya GG dari GG, GA, AG, AA.')],
    hintVisual: tiga ? { type: 'gridDadu', baris: ['GG', 'GA', 'AG', 'AA'], kolom: ['G', 'A'], isi: ['GG', 'GA', 'AG', 'AA'].map((s) => ['G', 'A'].map((t) => s + t)) } : { type: 'gridDadu', baris: ['G', 'A'], kolom: ['G', 'A'], isi: [['GG', 'GA'], ['AG', 'AA']] },
  };
}

// Bonus Cambridge: diagram batang-daun (8Ss.03)
function dataBD(): number[] {
  for (;;) {
    const n = pick([9, 11, 13, 15]), xs = Array.from({ length: n }, () => ri(12, 58)).sort((a, b) => a - b);
    const hit = new Map<number, number>(); xs.forEach((x) => hit.set(x, (hit.get(x) ?? 0) + 1));
    const maks = Math.max(...hit.values());
    if (maks >= 2 && [...hit.values()].filter((v) => v === maks).length === 1) return xs;
  }
}
function genD5B(): Soal {
  const xs = dataBD(), batang = [...new Set(xs.map((x) => Math.floor(x / 10)))], lo = Math.min(...batang), hi = Math.max(...batang);
  const stems = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i), daun = stems.map((s) => xs.filter((x) => Math.floor(x / 10) === s).map((x) => x % 10));
  const judul = pick(['Nilai kuis 8B', 'Tinggi tanaman (cm)', 'Berat tas siswa (ons)']), vis = { type: 'batangDaun' as const, judul, batang: stems, daun };
  const r = Math.random(), n = xs.length;
  const hit = new Map<number, number>(); xs.forEach((x) => hit.set(x, (hit.get(x) ?? 0) + 1));
  const modus = [...hit.entries()].sort((a, b) => b[1] - a[1])[0][0], med = xs[(n - 1) / 2];
  const umum = ['Batang adalah angka puluhan, daun adalah angka satuan.', 'Kunci: 2 | 5 berarti 25.'];
  if (r < 0.25) {
    const besar = Math.random() < 0.5, ans = besar ? xs[n - 1] : xs[0];
    return {
      node: 'd5b', kind: besar ? 'bdTerbesar' : 'bdTerkecil', prompt: 'Berapa nilai ' + (besar ? 'terbesar' : 'terkecil') + ' pada diagram batang-daun ini?', visual: vis, answer: ans,
      choices: susunZ(ans, [{ v: besar ? xs[n - 2] !== ans ? xs[n - 2] : null : xs[1] !== ans ? xs[1] : null, why: 'Ada nilai yang lebih ' + (besar ? 'besar' : 'kecil') + '.' }, { v: besar ? hi * 10 + Math.max(...daun.flat()) : lo * 10 + Math.min(...daun.flat()), why: 'Daun itu bukan milik batang ' + (besar ? 'terakhir' : 'pertama') + '.' }, { v: ans % 10, why: 'Itu daunnya saja. Gabungkan dengan batangnya.' }]),
      hints: umum.concat(['Lihat diagram: daun di setiap baris sudah urut.', 'Lihat baris ' + (besar ? 'paling bawah, daun paling kanan.' : 'paling atas, daun paling kiri.'), contohLain('Contoh: baris terakhir 5 | 1 4 8, nilai terbesarnya 58.')]),
      hintVisual: vis,
    };
  }
  if (r < 0.5) {
    return {
      node: 'd5b', kind: 'bdMedian', prompt: 'Berapa median data pada diagram batang-daun ini?', visual: vis, answer: med,
      choices: susunZ(med, [{ v: Math.round(rata(xs)) !== med ? Math.round(rata(xs)) : null, why: 'Itu kira-kira rata-ratanya. Median adalah nilai tengah.' }, { v: modus !== med ? modus : null, why: 'Itu modusnya.' }, { v: xs[(n + 1) / 2] !== med ? xs[(n + 1) / 2] : null, why: 'Hitung lagi posisi tengahnya.' }, { v: Math.round((xs[0] + xs[n - 1]) / 2) !== med ? Math.round((xs[0] + xs[n - 1]) / 2) : null, why: 'Median bukan titik tengah antara terkecil dan terbesar.' }]),
      hints: umum.concat(['Lihat diagram: datanya sudah urut dari kiri atas.', 'Ada ' + n + ' data. Median ada di urutan ke-' + (n + 1) / 2 + '.', contohLain('Contoh: 9 data, median adalah data ke-5.')]),
      hintVisual: vis,
    };
  }
  if (r < 0.7) {
    return {
      node: 'd5b', kind: 'bdModus', prompt: 'Berapa modus data pada diagram batang-daun ini?', visual: vis, answer: modus,
      choices: susunZ(modus, [{ v: med !== modus ? med : null, why: 'Itu mediannya.' }, { v: modus % 10, why: 'Itu daunnya saja. Gabungkan dengan batangnya.' }, { v: (daun.reduce((a, d, i) => (d.length > daun[a].length ? i : a), 0) + lo) * 10, why: 'Baris dengan daun terbanyak bukan modus. Modus adalah nilai yang paling sering muncul.' }]),
      hints: umum.concat(['Lihat diagram: cari daun yang sama berdampingan di satu baris.', 'Nilai yang paling sering muncul adalah modus.', contohLain('Contoh: 3 | 2 5 5 5 7 berarti 35 muncul tiga kali.')]),
      hintVisual: vis,
    };
  }
  if (r < 0.85) {
    const ans = xs[n - 1] - xs[0];
    return {
      node: 'd5b', kind: 'bdJangkauan', prompt: 'Berapa jangkauan data pada diagram batang-daun ini?', visual: vis, answer: ans,
      choices: susunZ(ans, [{ v: xs[n - 1], why: 'Itu nilai terbesarnya. Kurangi dengan nilai terkecil.' }, { v: (hi - lo) * 10, why: 'Pakai nilai terbesar dan terkecil, bukan batangnya saja.' }, { v: xs[n - 1] + xs[0], why: 'Jangkauan adalah selisih, bukan jumlah.' }]),
      hints: umum.concat(['Lihat diagram: nilai terkecil di kiri atas, terbesar di kanan bawah.', 'Jangkauan = nilai terbesar − nilai terkecil.', contohLain('Contoh: data dari 14 sampai 57, jangkauannya 43.')]),
      hintVisual: vis,
    };
  }
  const g = ri(25, 45), ans = xs.filter((x) => x > g).length;
  return {
    node: 'd5b', kind: 'bdLebihDari', prompt: 'Berapa banyak data yang lebih dari ' + g + '?', visual: vis, answer: ans,
    choices: susunZ(ans, [{ v: xs.filter((x) => x >= g).length !== ans ? xs.filter((x) => x >= g).length : null, why: 'Lebih dari ' + g + ' tidak termasuk ' + g + ' sendiri.' }, { v: n - ans, why: 'Itu banyak data yang tidak lebih dari ' + g + '.' }, { v: daun.filter((_, i) => stems[i] * 10 > g).flat().length !== ans ? daun.filter((_, i) => stems[i] * 10 > g).flat().length : null, why: 'Periksa juga daun di baris batang ' + Math.floor(g / 10) + '.' }]),
    hints: umum.concat(['Lihat diagram: mulai dari baris batang ' + Math.floor(g / 10) + '.', 'Hitung daun yang nilainya lebih dari ' + g + ', lalu semua daun di baris sesudahnya.', contohLain('Contoh: lebih dari 30 berarti mulai 31 ke atas.')]),
    hintVisual: vis,
  };
}

// Bonus Cambridge: kejadian komplemen (8Sp.01)
function genD5K(): Soal {
  const r = Math.random();
  if (r < 0.3) {
    const p = ri(5, 95), q = 100 - p, ans = des(q, 2), [hal, tidak] = pick([['besok hujan', 'besok tidak hujan'], ['bus datang tepat waktu', 'bus tidak datang tepat waktu'], ['tim sekolah menang', 'tim sekolah tidak menang'], ['lampu lalu lintas hijau saat tiba', 'lampu lalu lintas tidak hijau saat tiba']]);
    return {
      node: 'd5k', kind: 'komplemenDes', prompt: 'Peluang ' + hal + ' adalah ' + des(p, 2) + '. Berapa peluang ' + tidak + '?', visual: null, answer: ans,
      choices: susunS(ans, [{ v: des(p, 2), why: 'Itu peluang kejadiannya sendiri.' }, { v: des((10 - Math.floor(p / 10)) * 10 + ((10 - (p % 10)) % 10), 2), why: 'Hitung lagi 1 dikurangi ' + des(p, 2) + ': kurangkan dengan teliti, termasuk meminjam.' }, { v: des(100 + p, 2), why: 'Peluang tidak mungkin lebih dari 1.' }, { v: des(q >= 50 ? q - 10 : q + 10, 2), why: 'Hitung lagi 1 dikurangi ' + des(p, 2) + '.' }]),
      hints: ['Peluang suatu kejadian dan peluang tidak terjadinya berjumlah 1.', 'Peluang tidak terjadi = 1 − peluang terjadi.', 'Lihat garis peluang 0 sampai 1.', 'Hitung 1 − ' + des(p, 2) + ', atau 1,00 − ' + dz(p, 2) + '.', contohLain('Contoh: peluang hujan 0,3, peluang tidak hujan 0,7.')],
      hintVisual: { type: 'kartu', judul: 'Jumlahnya 1', kartu: [{ atas: des(p, 2), bawah: 'terjadi' }, { atas: '?', bawah: 'tidak terjadi' }] },
    };
  }
  if (r < 0.55) {
    let a = 0, b = 0; do { b = pick([5, 6, 7, 8, 9, 10, 12]); a = ri(1, b - 1); } while (fpb(a, b) !== 1);
    const ans = pecI(b - a, b), w = pick(['merah', 'bergambar', 'berangka genap']);
    return {
      node: 'd5k', kind: 'komplemenPec', prompt: 'Peluang terambil kartu ' + w + ' adalah ' + a + '/' + b + '. Berapa peluang terambil kartu yang bukan ' + w + '?', visual: null, answer: ans,
      choices: susunS(ans, [{ v: a + '/' + b, why: 'Itu peluang kejadiannya sendiri.' }, { v: pecI(b, b - a), why: 'Peluang tidak mungkin lebih dari 1.' }, { v: pecI(b - a, b + a), why: 'Peluang bukan ' + w + ' = 1 − ' + a + '/' + b + '.' }]),
      hints: ['Peluang kejadian dan peluang bukan kejadian itu berjumlah 1.', 'Tulis 1 sebagai ' + b + '/' + b + '.', 'Lihat kartu: dua bagian yang jumlahnya 1.', 'Hitung ' + b + '/' + b + ' − ' + a + '/' + b + '.', contohLain('Contoh: peluang 3/8, maka peluang bukan kejadian itu 5/8.')],
      hintVisual: { type: 'kartu', judul: 'Jumlahnya 1', kartu: [{ atas: a + '/' + b, bawah: w }, { atas: '?', bawah: 'bukan ' + w }] },
    };
  }
  if (r < 0.75) {
    const p = ri(1, 19) * 5, ans = 100 - p;
    return {
      node: 'd5k', kind: 'komplemenPersen', prompt: 'Peluang sebuah undian berhadiah adalah ' + p + '%. Berapa persen peluang tidak berhadiah?', visual: null, answer: ans,
      choices: susunPersen(ans, [{ v: p, why: 'Itu peluang berhadiah.' }, { v: ans !== 50 ? 50 : 40, why: 'Peluang tidak selalu 50%. Hitung 100% − ' + p + '%.' }, { v: 100 + p, why: 'Peluang tidak mungkin lebih dari 100%.' }]),
      hints: ['Peluang terjadi dan tidak terjadi berjumlah 100%.', 'Peluang tidak terjadi = 100% − peluang terjadi.', 'Lihat kartu: dua bagian yang jumlahnya 100%.', 'Hitung 100 − ' + p + '.', contohLain('Contoh: peluang menang 15%, peluang tidak menang 85%.')],
      hintVisual: { type: 'kartu', judul: 'Jumlahnya 100%', kartu: [{ atas: p + '%', bawah: 'berhadiah' }, { atas: '?', bawah: 'tidak berhadiah' }] },
    };
  }
  let p1 = 0, p2 = 0; do { p1 = ri(1, 18) * 5; p2 = ri(1, 18) * 5; } while (p1 + p2 >= 95 || p1 === p2);
  const ans = des(100 - p1 - p2, 2);
  return {
    node: 'd5k', kind: 'tigaKejadian', prompt: 'Kantong hanya berisi kelereng merah, biru, dan kuning. Peluang terambil merah ' + des(p1, 2) + ' dan peluang terambil biru ' + des(p2, 2) + '. Berapa peluang terambil kuning?', visual: null, answer: ans,
    choices: susunS(ans, [{ v: des(p1 + p2, 2), why: 'Itu peluang merah atau biru. Kuning adalah sisanya.' }, { v: des(100 - p1, 2), why: 'Peluang biru juga harus dikurangkan.' }, { v: des(Math.abs(p1 - p2), 2), why: 'Ketiga peluang berjumlah 1.' }, { v: des(100 - p2, 2), why: 'Peluang merah juga harus dikurangkan.' }]),
    hints: ['Peluang semua kemungkinan yang ada berjumlah 1.', 'Hanya ada tiga warna, jadi merah + biru + kuning = 1.', 'Lihat kartu: tiga bagian yang jumlahnya 1.', 'Hitung 1 − ' + des(p1, 2) + ' − ' + des(p2, 2) + '.', contohLain('Contoh: merah 0,2 dan biru 0,45, maka kuning 0,35.')],
    hintVisual: { type: 'kartu', judul: 'Jumlahnya 1', kartu: [{ atas: des(p1, 2), bawah: 'merah' }, { atas: des(p2, 2), bawah: 'biru' }, { atas: '?', bawah: 'kuning' }] },
  };
}

// =====================================================================
// Daftar level Pulau 5
// =====================================================================
export const NODES5: InfoNode[] = [
  // ---------- Bilangan ----------
  { id: 'b51', zona: 'bilangan5', title: 'Notasi ilmiah', short: 'Ilmiah', gen: genB51,
    cp: 'CP fase D Bilangan: membaca, menulis, dan membandingkan bilangan dalam notasi ilmiah', cam: 'Cambridge 8Ni.05 (indeks) dan 8Np.01 (nilai tempat); notasi ilmiah penuh ada di Stage 9 (kode tidak dicek)',
    rumah: 'Cari jarak Bumi ke Matahari atau jumlah penduduk Indonesia, lalu tulis dalam notasi ilmiah.' },
  { id: 'b52', zona: 'bilangan5', title: 'Sifat-sifat pangkat', short: 'Pangkat', gen: genB52,
    cp: 'CP fase D Bilangan: bilangan berpangkat bulat dan sifat-sifatnya', cam: 'Cambridge 8Ni.05 (index laws for multiplying and dividing, zero index) dan 8Ae.02 (squares and cubes in algebra)',
    rumah: 'Lipat selembar kertas berkali-kali. Berapa lapis setelah 5 lipatan? Tulis sebagai pangkat 2.' },
  { id: 'b53', zona: 'bilangan5', title: 'Persen naik dan turun', short: 'Persen', gen: genB53,
    cp: 'CP fase D Bilangan: menyelesaikan masalah persentase, termasuk dalam konteks keuangan', cam: 'Cambridge 8Nf.05: percentage increase and decrease, absolute change',
    rumah: 'Catat harga cabai atau telur di pasar selama dua minggu, lalu hitung persen kenaikan atau penurunannya.' },
  { id: 'b54', zona: 'bilangan5', title: 'Diskon, pajak, untung, rugi', short: 'Belanja', gen: genB54,
    cp: 'CP fase D Bilangan: literasi finansial (diskon, pajak, untung dan rugi)', cam: 'Cambridge 8Nf.05: percentages in context (literasi finansial lebih luas di CP)',
    rumah: 'Bandingkan dua toko: satu diskon 30%, satu diskon 20% lalu 10%. Mana yang lebih murah?' },
  { id: 'b55', zona: 'bilangan5', title: 'Bunga, anggaran, cicilan', short: 'Keuangan', gen: genB55,
    cp: 'CP fase D Bilangan: literasi finansial (bunga tunggal, anggaran, cicilan)', cam: 'Cambridge 8Nf.05: percentages in context (kode tidak dicek untuk bunga tunggal)',
    rumah: 'Susun anggaran uang saku sebulan bersama orang tua, lalu tentukan persen untuk ditabung.' },
  { id: 'b56', zona: 'bilangan5', title: 'Perbandingan berbalik nilai', short: 'Berbalik', gen: genB56,
    cp: 'CP fase D Bilangan: proporsi dan laju perubahan', cam: 'Cambridge 8Nf.09: ratio and direct proportion (berbalik nilai tidak ada di Stage 8)',
    rumah: 'Hitung berapa hari sekantong beras habis bila dimakan 4 orang, lalu bila dimakan 6 orang.' },
  { id: 'b5s', zona: 'bilangan5', title: 'Angka penting', short: 'Ang. penting', gen: genB5S, bonus: true,
    cp: 'Pembulatan dan estimasi (fase D)', cam: 'Cambridge 8Np.02: round numbers to a given number of significant figures',
    rumah: 'Bulatkan jumlah penonton sepak bola di berita sampai 2 angka penting.' },
  { id: 'b5d', zona: 'bilangan5', title: 'Desimal berulang', short: 'Berulang', gen: genB5D, bonus: true,
    cp: 'Bilangan rasional dan desimal', cam: 'Cambridge 8Nf.01: fractions that are equivalent to recurring decimals',
    rumah: 'Hitung 1 : 3, 1 : 7, dan 1 : 11 dengan kalkulator. Angka mana yang berulang?' },
  // ---------- Aljabar ----------
  { id: 'a51', zona: 'aljabar5', title: 'Relasi dan fungsi', short: 'Fungsi', gen: genA51,
    cp: 'CP fase D Aljabar: relasi dan fungsi (domain, kodomain, range) dengan diagram, tabel, dan pasangan berurutan', cam: 'Cambridge 8As.03: functions with inputs and outputs (domain dan range lebih luas di CP)',
    rumah: 'Gambar diagram panah "anggota keluarga ke warna kesukaan". Apakah itu fungsi?' },
  { id: 'a52', zona: 'aljabar5', title: 'Nilai dan tabel fungsi', short: 'Nilai f(x)', gen: genA52,
    cp: 'CP fase D Aljabar: menyajikan fungsi dengan rumus dan tabel', cam: 'Cambridge 8As.03 (outputs and inputs) dan 8As.05 (table of values)',
    rumah: 'Buat tabel biaya parkir f(x) = 2.000x + 3.000 untuk x = 1 sampai 5 jam.' },
  { id: 'a53', zona: 'aljabar5', title: 'Grafik garis lurus', short: 'Gradien', gen: genA53,
    cp: 'CP fase D Aljabar: menyajikan fungsi linear dalam grafik', cam: 'Cambridge 8As.05 (plot y = mx + c) dan 8As.06 (gradient and y-intercept)',
    rumah: 'Ukur tinggi air di gelas setiap kali ditambah satu sendok air, lalu gambar grafiknya.' },
  { id: 'a54', zona: 'aljabar5', title: 'Linear dan tak linear', short: 'Tak linear', gen: genA54,
    cp: 'CP fase D Aljabar: membedakan fungsi linear dan fungsi tak linear', cam: 'Cambridge 8As.07: interpret graphs (fungsi tak linear lebih dalam di Stage 9, kode tidak dicek)',
    rumah: 'Bandingkan tabungan yang bertambah Rp5.000 setiap minggu dengan tabungan yang berlipat dua setiap minggu.' },
  { id: 'a55', zona: 'aljabar5', title: 'Pertidaksamaan linear', short: 'Ptd. linear', gen: genA55,
    cp: 'CP fase D Aljabar: menyelesaikan pertidaksamaan linear satu variabel', cam: 'Cambridge 8Ae.07: represent intervals with letters and inequality symbols',
    rumah: 'Uangmu Rp50.000. Satu buku Rp12.000. Tulis pertidaksamaan banyak buku yang bisa dibeli.' },
  { id: 'a5f', zona: 'aljabar5', title: 'Menjabarkan dan memfaktorkan', short: 'Faktor', gen: genA5F, bonus: true,
    cp: 'Bentuk aljabar yang setara', cam: 'Cambridge 8Ae.03: expand a single term over brackets and factorise by taking out the HCF',
    rumah: 'Tulis keliling persegi panjang 2p + 2l sebagai 2(p + l). Periksa dengan bilangan.' },
  { id: 'a5m', zona: 'aljabar5', title: 'Rumus y = mx + c', short: 'mx + c', gen: genA5M, bonus: true,
    cp: 'Fungsi linear dalam situasi nyata', cam: 'Cambridge 8As.04 (linear functions y = mx + c from words) dan 8As.07 (meaning of intersections)',
    rumah: 'Buat rumus biaya les: Rp50.000 pendaftaran dan Rp75.000 per bulan, lalu gambar grafiknya.' },
  // ---------- Pengukuran ----------
  { id: 'u51', zona: 'ukur5', title: 'Luas permukaan prisma', short: 'L. prisma', gen: genU51,
    cp: 'CP fase D Pengukuran: luas permukaan prisma', cam: 'Cambridge 8Gg.08: surface area of triangular prisms',
    rumah: 'Buka kotak cokelat berbentuk prisma segitiga menjadi jaring-jaring, lalu hitung luas kartonnya.' },
  { id: 'u52', zona: 'ukur5', title: 'Volume prisma', short: 'V. prisma', gen: genU52,
    cp: 'CP fase D Pengukuran: volume prisma', cam: 'Cambridge 8Gg.06: volume of a triangular prism',
    rumah: 'Ukur tenda berbentuk prisma di buku atau foto, lalu perkirakan volume udaranya.' },
  { id: 'u53', zona: 'ukur5', title: 'Luas permukaan tabung', short: 'L. tabung', gen: genU53,
    cp: 'CP fase D Pengukuran: luas permukaan tabung', cam: 'Tabung ada di Cambridge Stage 9 (9Gg), di sini mengikuti CP kelas 8 (kode tidak dicek)',
    rumah: 'Ukur kaleng susu, lalu hitung luas kertas labelnya (selimut tabung).' },
  { id: 'u54', zona: 'ukur5', title: 'Volume tabung', short: 'V. tabung', gen: genU54,
    cp: 'CP fase D Pengukuran: volume tabung', cam: 'Tabung ada di Cambridge Stage 9 (9Gg), di sini mengikuti CP kelas 8 (kode tidak dicek)',
    rumah: 'Ukur gelas berbentuk tabung, hitung volumenya, lalu periksa dengan gelas ukur.' },
  { id: 'u55', zona: 'ukur5', title: 'Diperbesar, berubah berapa?', short: 'Skala ukur', gen: genU55,
    cp: 'CP fase D Pengukuran: pengaruh perubahan ukuran secara proporsional terhadap panjang, luas, dan volume', cam: 'Cambridge 8Gp.06 (enlargement) dan 8Nf.09 (proportion)',
    rumah: 'Susun kubus kecil (misalnya gula batu) menjadi kubus 2 × 2 × 2 dan 3 × 3 × 3. Berapa banyak yang dipakai?' },
  { id: 'u5m', zona: 'ukur5', title: 'Mil dan kilometer', short: 'Mil-km', gen: genU5M, bonus: true,
    cp: 'Konversi satuan panjang', cam: 'Cambridge 8Gg.03: miles and kilometres, 5 miles is about 8 km',
    rumah: 'Cari jarak lari maraton dalam mil, lalu ubah ke km.' },
  { id: 'u5e', zona: 'ukur5', title: 'Rumus Euler', short: 'Euler', gen: genU5E, bonus: true,
    cp: 'Unsur-unsur bangun ruang sisi datar', cam: 'Cambridge 8Gg.05: Euler’s formula for faces, edges, and vertices',
    rumah: 'Buat kerangka prisma dari sedotan dan lilin mainan. Hitung sisi, titik sudut, dan rusuknya.' },
  // ---------- Geometri ----------
  { id: 'g51', zona: 'geo5', title: 'Bangun yang sebangun', short: 'Sebangun', gen: genG51,
    cp: 'CP fase D Geometri: kesebangunan bangun datar', cam: 'Cambridge 8Gp.06: enlargement and scale factor',
    rumah: 'Bandingkan foto ukuran 3R dan 4R. Apakah keduanya sebangun?' },
  { id: 'g52', zona: 'geo5', title: 'Segitiga sebangun', short: 'Seg. sebangun', gen: genG52,
    cp: 'CP fase D Geometri: kesebangunan segitiga dan penerapannya', cam: 'Cambridge 8Gp.06 (scale factor); segitiga sebangun lebih dalam di Stage 9 (kode tidak dicek)',
    rumah: 'Ukur tinggi tiang bendera sekolah dengan bayangan tongkat pada siang hari.' },
  { id: 'g53', zona: 'geo5', title: 'Segitiga kongruen', short: 'Kongruen', gen: genG53,
    cp: 'CP fase D Geometri: kekongruenan segitiga', cam: 'Cambridge 8Gp.03 (translated image is congruent); syarat kongruen sesuai CP (kode tidak dicek)',
    rumah: 'Gunting dua segitiga dengan tiga sisi sama. Apakah selalu bisa ditumpuk tepat?' },
  { id: 'g54', zona: 'geo5', title: 'Sudut luar segitiga', short: 'Sudut luar', gen: genG54,
    cp: 'CP fase D Geometri: jumlah sudut segitiga dan hubungan antarsudut', cam: 'Cambridge 8Gg.10: exterior angle of a triangle equals the sum of the two interior opposite angles',
    rumah: 'Gambar segitiga, perpanjang satu sisinya, lalu ukur sudut luarnya dengan busur.' },
  { id: 'g5b', zona: 'geo5', title: 'Arah tiga angka (bearing)', short: 'Bearing', gen: genG5B, bonus: true,
    cp: 'Arah dan posisi', cam: 'Cambridge 8Gp.01: use bearings (angles measured clockwise from north)',
    rumah: 'Pakai aplikasi kompas di ponsel. Berapa bearing masjid atau sekolah dari rumahmu?' },
  { id: 'g5v', zona: 'geo5', title: 'Translasi dengan vektor', short: 'Vektor', gen: genG5V, bonus: true,
    cp: 'Translasi pada bidang Kartesius', cam: 'Cambridge 8Gp.03: translate points and shapes using vectors',
    rumah: 'Gambar sebuah perahu di kertas berpetak, lalu geser dengan T(4, −2).' },
  // ---------- Data ----------
  { id: 'd51', zona: 'data5', title: 'Populasi dan sampel', short: 'Sampel', gen: genD51,
    cp: 'CP fase D Analisis Data: mengambil sampel yang mewakili populasi', cam: 'Cambridge 8Ss.01 (sampling methods) dan 8Ss.02 (advantages and disadvantages of sampling methods)',
    rumah: 'Tanyakan makanan favorit pada 10 orang yang dipilih acak di keluarga besar, lalu bandingkan dengan semua anggota.' },
  { id: 'd52', zona: 'data5', title: 'Membuat diagram lingkaran', short: 'Juring', gen: genD52,
    cp: 'CP fase D Analisis Data: menyajikan data dengan diagram batang dan diagram lingkaran', cam: 'Cambridge 8Ss.03: choose and draw representations, including pie charts',
    rumah: 'Catat cara teman sekelas berangkat sekolah, lalu gambar diagram lingkarannya dengan busur.' },
  { id: 'd53', zona: 'data5', title: 'Membandingkan dua data', short: 'Banding', gen: genD53,
    cp: 'CP fase D Analisis Data: menafsirkan rata-rata, median, modus, dan jangkauan', cam: 'Cambridge 8Ss.04: compare two distributions using centre and spread',
    rumah: 'Catat waktu tidur dua anggota keluarga selama seminggu. Siapa yang lebih teratur?' },
  { id: 'd54', zona: 'data5', title: 'Frekuensi relatif dan harapan', short: 'Frek. relatif', gen: genD54,
    cp: 'CP fase D Peluang: frekuensi relatif dan frekuensi harapan', cam: 'Cambridge 8Sp.04: experimental and theoretical probabilities',
    rumah: 'Lempar tutup botol 50 kali, hitung frekuensi relatifnya, lalu perkirakan hasil 200 lemparan.' },
  { id: 'd55', zona: 'data5', title: 'Ruang sampel majemuk', short: 'Majemuk', gen: genD55,
    cp: 'CP fase D Peluang: ruang sampel dan peluang kejadian', cam: 'Cambridge 8Sp.02 (outcomes of combined events) dan 8Sp.03 (theoretical probabilities of combined events)',
    rumah: 'Buat tabel 6 × 6 jumlah dua dadu. Jumlah berapa yang paling sering muncul?' },
  { id: 'd5b', zona: 'data5', title: 'Diagram batang-daun', short: 'Batang-daun', gen: genD5B, bonus: true,
    cp: 'Penyajian data numerik', cam: 'Cambridge 8Ss.03: represent data, termasuk diagram batang-daun (kode tidak dicek)',
    rumah: 'Catat nilai kuis teman sekelas, lalu susun diagram batang-daunnya.' },
  { id: 'd5k', zona: 'data5', title: 'Peluang komplemen', short: 'Komplemen', gen: genD5K, bonus: true,
    cp: 'Peluang kejadian dan komplemennya', cam: 'Cambridge 8Sp.01: complementary events have probabilities that sum to 1',
    rumah: 'Ramalan cuaca: peluang hujan 70%. Berapa peluang tidak hujan?' },
];

// =====================================================================
// Misi Paket Data Termurah: tabel, rumus, grafik, titik impas, dan rekomendasi
// =====================================================================
export interface PaketData { F: number; a: number; b: number; impas: number; pakai: number[]; rata: number }
export interface LangkahPaket { id: string; tanya: string; jawab: number | string; satuan: string; hints: string[]; salah: Calon[]; pilihan?: string[] }
export const BULAN6 = ['Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
export const biaya = (P: PaketData, x: number) => ({ A: P.F + P.a * x, B: P.b * x });
export function paketBaru(): PaketData {
  for (;;) {
    const F = pick([12000, 15000, 18000, 20000, 24000, 30000]), a = pick([1000, 2000, 3000]), b = pick([4000, 5000, 6000]);
    if (F % (b - a) !== 0) continue;
    const impas = F / (b - a);
    if (impas < 3 || impas > 8) continue;
    const pakai = Array.from({ length: 6 }, () => ri(1, 14)), jum = pakai.reduce((s, x) => s + x, 0);
    if (jum % 6 !== 0) continue;
    const rata = jum / 6;
    if (rata === impas || rata < 2 || rata > 12) continue;
    return { F, a, b, impas, pakai, rata };
  }
}
export function langkahPaket(P: PaketData): LangkahPaket[] {
  const { F, a, b, impas, pakai, rata } = P, ex = (s: string) => contohLain(s), A = (x: number) => F + a * x, B = (x: number) => b * x;
  const pilihA = A(rata) < B(rata), hemat = Math.abs(A(rata) - B(rata));
  const rumusA = 'A(x) = ' + lin(a, F);
  return [
    { id: 'a2', tanya: 'Paket A: biaya tetap ' + Rp(F) + ' per bulan ditambah ' + Rp(a) + ' per GB. Berapa rupiah biaya Paket A untuk 2 GB?', jawab: A(2), satuan: 'rupiah',
      hints: ['Biaya tetap dibayar walaupun tidak memakai data.', 'Untuk 2 GB ada biaya tetap ditambah 2 kali biaya per GB.', 'Lihat tabel: baris Paket A.', 'Hitung ' + fmtN(F) + ' + 2 × ' + fmtN(a) + '.', ex('Contoh: biaya tetap Rp10.000 dan Rp3.000 per GB, untuk 2 GB biayanya Rp16.000.')], salah: [{ v: 2 * a, why: 'Biaya tetap ' + Rp(F) + ' belum dihitung.' }, { v: 2 * (F + a), why: 'Biaya tetap hanya sekali, tidak dikali 2.' }, { v: F + a, why: 'Itu untuk 1 GB.' }] },
    { id: 'b2', tanya: 'Paket B: ' + Rp(b) + ' per GB tanpa biaya tetap. Berapa rupiah biaya Paket B untuk 2 GB?', jawab: B(2), satuan: 'rupiah',
      hints: ['Paket B hanya membayar sesuai pemakaian.', 'Setiap GB harganya ' + Rp(b) + '.', 'Lihat tabel: baris Paket B.', 'Hitung 2 × ' + fmtN(b) + '.', ex('Contoh: Rp4.000 per GB, untuk 3 GB biayanya Rp12.000.')], salah: [{ v: b, why: 'Itu untuk 1 GB.' }, { v: b + 2, why: 'Kalikan, bukan tambahkan.' }] },
    { id: 'a10', tanya: 'Berapa rupiah biaya Paket A untuk 10 GB?', jawab: A(10), satuan: 'rupiah',
      hints: ['Biaya Paket A = biaya tetap + biaya per GB × banyak GB.', 'Biaya tetap ' + Rp(F) + ', biaya per GB ' + Rp(a) + '.', 'Lihat tabel: kolom 10 GB.', 'Hitung ' + fmtN(F) + ' + 10 × ' + fmtN(a) + '.', ex('Contoh: Rp10.000 + 10 × Rp3.000 = Rp40.000.')], salah: [{ v: 10 * a, why: 'Biaya tetap belum dihitung.' }, { v: 10 * (F + a), why: 'Biaya tetap hanya sekali, tidak dikali 10.' }] },
    { id: 'b10', tanya: 'Berapa rupiah biaya Paket B untuk 10 GB?', jawab: B(10), satuan: 'rupiah',
      hints: ['Paket B: biaya per GB × banyak GB.', 'Setiap GB ' + Rp(b) + '.', 'Lihat tabel: kolom 10 GB.', 'Hitung 10 × ' + fmtN(b) + '.', ex('Contoh: 10 × Rp4.000 = Rp40.000.')], salah: [{ v: b + 10, why: 'Kalikan, bukan tambahkan.' }, { v: B(2) * 2, why: 'Itu untuk 4 GB.' }] },
    { id: 'rumus', tanya: 'Rumus biaya Paket A untuk x GB adalah …', jawab: rumusA, satuan: '', pilihan: shuffle([rumusA, 'A(x) = ' + lin(F, a), 'A(x) = ' + lin(F + a, 0), 'A(x) = ' + lin(a, 0)]),
      hints: ['Rumus fungsi linear: A(x) = mx + c.', 'c adalah biaya tetap, m adalah biaya per GB.', 'Lihat tabel: setiap GB bertambah, biaya bertambah sama besar.', 'Biaya per GB dikali x, biaya tetap ditambahkan.', ex('Contoh: Rp10.000 tetap dan Rp3.000 per GB: A(x) = 3.000x + 10.000.')],
      salah: [{ v: 'A(x) = ' + lin(F, a), why: 'Biaya tetap tidak dikali x. Yang dikali x adalah biaya per GB.' }, { v: 'A(x) = ' + lin(F + a, 0), why: 'Biaya tetap dibayar sekali, tidak ikut dikali x.' }, { v: 'A(x) = ' + lin(a, 0), why: 'Biaya tetap belum masuk ke rumus.' }] },
    { id: 'impas', tanya: 'Lihat grafik. Pada pemakaian berapa GB biaya kedua paket sama?', jawab: impas, satuan: 'GB',
      hints: ['Biaya sama terjadi di titik potong kedua garis.', 'Tulis persamaannya: ' + fmtN(F) + ' + ' + fmtN(a) + 'x = ' + fmtN(b) + 'x.', 'Lihat grafik: dari titik potong, tarik garis lurus ke bawah.', 'Kurangi ' + fmtN(a) + 'x dari kedua ruas, lalu bagi ' + fmtN(F) + ' dengan ' + fmtN(b - a) + '.', ex('Contoh: 10.000 + 1.000x = 3.000x, maka 2.000x = 10.000 dan x = 5.')],
      salah: [{ v: impas + 1, why: 'Pada GB itu biaya kedua paket tidak sama. Lihat lagi titik potongnya.' }, { v: impas - 1, why: 'Pada GB itu biaya kedua paket tidak sama. Lihat lagi titik potongnya.' }, { v: F / 1000, why: 'Itu biaya tetap dalam ribuan rupiah, bukan GB.' }] },
    { id: 'rata', tanya: 'Pemakaian data keluargamu 6 bulan terakhir: ' + pakai.join(', ') + ' GB. Berapa GB rata-ratanya per bulan?', jawab: rata, satuan: 'GB',
      hints: ['Rata-rata = jumlah semua data : banyak data.', 'Ada 6 bulan.', 'Lihat diagram batang pemakaian 6 bulan.', 'Jumlahkan ' + pakai.join(' + ') + ', lalu bagi 6.', ex('Contoh: 4, 6, 8 GB rata-ratanya 18 : 3 = 6 GB.')],
      salah: [{ v: pakai.reduce((s, x) => s + x, 0), why: 'Itu jumlahnya. Bagi 6.' }, { v: Math.max(...pakai), why: 'Itu pemakaian terbesar.' }] },
    { id: 'pilih', tanya: 'Untuk pemakaian ' + rata + ' GB per bulan, paket mana yang lebih murah?', jawab: pilihA ? 'Paket A' : 'Paket B', satuan: '', pilihan: ['Paket A', 'Paket B'],
      hints: ['Bandingkan biaya kedua paket untuk ' + rata + ' GB.', rata < impas ? 'Pemakaianmu di bawah titik impas ' + impas + ' GB.' : 'Pemakaianmu di atas titik impas ' + impas + ' GB.', 'Lihat grafik: garis mana yang lebih rendah di ' + rata + ' GB?', 'Hitung A(' + rata + ') dan B(' + rata + '), lalu bandingkan.', ex('Contoh: di bawah titik impas, paket tanpa biaya tetap biasanya lebih murah.')],
      salah: [{ v: pilihA ? 'Paket B' : 'Paket A', why: 'Hitung biaya kedua paket untuk ' + rata + ' GB: paket itu lebih mahal.' }] },
    { id: 'hemat', tanya: 'Berapa rupiah hemat setiap bulan dengan memilih paket yang lebih murah?', jawab: hemat, satuan: 'rupiah',
      hints: ['Hemat = biaya paket mahal − biaya paket murah.', 'Hitung biaya kedua paket untuk ' + rata + ' GB.', 'Lihat grafik: jarak tegak antara kedua garis di ' + rata + ' GB.', 'Hitung ' + fmtN(F) + ' + ' + rata + ' × ' + fmtN(a) + ' dan ' + rata + ' × ' + fmtN(b) + ', lalu kurangkan.', ex('Contoh: biaya Rp26.000 dan Rp20.000, hematnya Rp6.000.')],
      salah: [{ v: Math.min(A(rata), B(rata)), why: 'Itu biaya paket yang murah. Hemat adalah selisihnya.' }, { v: Math.max(A(rata), B(rata)), why: 'Itu biaya paket yang mahal. Hemat adalah selisihnya.' }] },
  ].map((l) => ({ ...l, salah: l.salah.filter((x) => x.v !== l.jawab) }));
}
/** Surat rekomendasi satu paragraf untuk keluarga. */
export function suratPaket(P: PaketData): string {
  const { A, B } = biaya(P, P.rata), murah = A < B ? 'A' : 'B';
  return 'Untuk keluarga, rata-rata pemakaian data kita ' + P.rata + ' GB per bulan. Paket A (' + Rp(P.F) + ' ditambah ' + Rp(P.a) + ' per GB) menjadi ' + Rp(A) +
    ', sedangkan Paket B (' + Rp(P.b) + ' per GB) menjadi ' + Rp(B) + '. Kedua paket sama mahal pada ' + P.impas + ' GB. Di bawah ' + P.impas + ' GB Paket B lebih murah, di atasnya Paket A lebih murah. Jadi aku menyarankan Paket ' + murah +
    ', karena hemat ' + Rp(Math.abs(A - B)) + ' setiap bulan. Kalau pemakaian kita naik melewati ' + P.impas + ' GB, sebaiknya kita pindah paket.';
}
