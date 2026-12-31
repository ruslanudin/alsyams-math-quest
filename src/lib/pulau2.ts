/* Alsyams Math Quest: mesin soal Pulau 2, Kepulauan Kali-Bagi (kelas 3–4, Kurikulum Merdeka fase B).
   Lima zona sesuai elemen CP: Bilangan, Aljabar, Pengukuran, Geometri, Analisis Data dan Peluang, ditambah level tambahan
   dan misi Pesta Kelas. Polanya sama dengan Pulau 1: kunci, pengecoh dengan penjelasan, lima tingkat petunjuk
   (petunjuk 1 sampai 4 tidak menyebut jawaban), dan gambar bantu. Tanpa DOM, supaya bisa diuji dengan Node. */
import type { Sumbu } from './sumbu.ts';
import { pick, ri, shuffle, susun as susunA, susunP as susunPA } from './acak.ts';
import type { Calon as CalonE, InfoNode, Nilai, NodeId, Pilihan, Soal, Visual } from './engine.ts';

/** Pengecoh boleh berisi v null; yang null dibuang sebelum pilihan disusun. */
type Calon = Omit<CalonE, 'v'> & { v: Nilai | null };
const bersih = (cs: (Calon | null)[]): CalonE[] => cs.filter((c): c is CalonE => c != null && c.v != null);
const susun = (answer: Nilai, cands: (Calon | null)[], n = 4, opts: { max?: number; min?: number; fmt?: (v: Nilai) => string } = {}) => susunA(answer, bersih(cands), n, opts);
const susunP = (jawab: CalonE, cands: (Calon | null)[], n = 4) => susunPA(jawab, bersih(cands), n);

export type Titik = number[];
export type VisualP2 =
  | { type: 'blokRibu'; r: number; h: number; p: number; s: number; label?: boolean }
  | { type: 'tabelNilai'; ns: (number | null)[]; sorot?: number }
  | { type: 'garisN'; lo: number; hi: number; step: number; label: number; tanda?: number[]; panah?: number; satuan?: string }
  | { type: 'bersusun'; a: number; b: number; op: '+' | '−'; kolom?: boolean }
  | { type: 'larik'; r: number; k: number; potong?: number }
  | { type: 'bagi'; n: number; k: number; isi?: number }
  | { type: 'pecahan'; bar: { n: number; d: number }[] }
  | { type: 'persen'; n: number; per: 10 | 100 }
  | { type: 'termo'; suhu: number; lo: number; hi: number; bantu?: boolean }
  | { type: 'model'; total: number | null; bagian: (number | null)[] }
  | { type: 'tumbuh'; a: number; b: number; tahap: number[]; bantu?: boolean }
  | { type: 'persegiTitik'; tahap: number[]; bantu?: boolean }
  | { type: 'penggaris'; benda: { id: string; dari: number; ke: number }[]; maks: number; bantu?: boolean }
  | { type: 'meteran'; cm: number; bantu?: boolean }
  | { type: 'dial'; g: number; maks: number; benda: string; bantu?: boolean }
  | { type: 'neracaG'; benda: string; beban: number[] }
  | { type: 'petak'; bangun: { sel: number[][]; setengah?: number[][]; label?: string }[]; bantu?: boolean }
  | { type: 'kubus'; p: number; l: number; t: number; bantu?: boolean }
  | { type: 'menara'; grup: { h: number[]; label?: string }[]; bantu?: boolean }
  | { type: 'poligon'; titik: Titik[]; tandai?: boolean; warna?: string }
  | { type: 'tutup'; luar: Titik[]; keping: Titik[]; isi?: Titik[][] }
  | { type: 'keping'; bagian: Titik[][]; pisah?: boolean }
  | { type: 'jam24'; h: number; m: number; bantu?: boolean }
  | { type: 'jaring'; sel: number[][] }
  | { type: 'jaringBangun'; b: string }
  | { type: 'koord'; titik: { n: string; x: number; y: number }[]; maks: number; bantu?: boolean }
  | { type: 'tabel'; judul: string; kolom: string[]; baris: { label: string; n: number }[] }
  | { type: 'pikto2'; baris: { id: string; n: number }[]; kunci: number; bantu?: boolean }
  | { type: 'batang'; judul: string; sumbu: Sumbu; baris: { label: string; n: number | null }[]; maks: number; bantu?: boolean }
  | { type: 'dotplot'; judul: string; sumbu: Sumbu; lo: number; nilai: number[]; satuan: string }
  | { type: 'kantong'; isi: Record<string, number> };

// ---------- alat bantu ----------
/** Bilangan gaya Indonesia: 4.735, −3. */
export const fmtN = (n: number): string => (n < 0 ? '−' + fmtN(-n) : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'));
const fmtV = (v: Nilai) => (typeof v === 'number' ? fmtN(v) : String(v));
const besar1 = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const SAT = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan'];
/** Nama bilangan 0 sampai 10.000 dalam Bahasa Indonesia. */
export function katab(n: number): string {
  if (n < 0 || n > 10000 || n !== Math.floor(n)) throw new Error('katab() 0..10000');
  if (n === 0) return 'nol';
  const bag: string[] = [];
  const rb = Math.floor(n / 1000), rt = Math.floor((n % 1000) / 100), ps = n % 100;
  if (rb) bag.push(rb === 1 ? 'seribu' : katab(rb) + ' ribu');
  if (rt) bag.push(rt === 1 ? 'seratus' : SAT[rt] + ' ratus');
  if (ps) {
    if (ps < 10) bag.push(SAT[ps]);
    else if (ps === 10) bag.push('sepuluh');
    else if (ps === 11) bag.push('sebelas');
    else if (ps < 20) bag.push(SAT[ps - 10] + ' belas');
    else bag.push(SAT[Math.floor(ps / 10)] + ' puluh' + (ps % 10 ? ' ' + SAT[ps % 10] : ''));
  }
  return bag.join(' ');
}
const digit = (n: number) => String(n).padStart(4, '0').split('').map(Number);
const NAMA_TEMPAT = ['ribuan', 'ratusan', 'puluhan', 'satuan'];
/** Bilangan 4 angka dengan angka-angka berbeda dan ribuan bukan nol. */
function empatAngka(bolehNol = true): number {
  for (;;) {
    const d = [ri(1, 9), ri(0, 9), ri(0, 9), ri(0, 9)];
    if (new Set(d).size === 4 && (bolehNol || !d.includes(0))) return d[0] * 1000 + d[1] * 100 + d[2] * 10 + d[3];
  }
}
const contohLain = (fn: () => string) => fn() + ' Sekarang coba soalmu.';

// =====================================================================
// Zona Bilangan
// =====================================================================

// B21: mengenal bilangan sampai 10.000
function genB21(): Soal {
  const r = Math.random();
  if (r < 0.3) {
    const R = ri(1, 9), H = ri(0, 9), P = ri(0, 9), S = ri(0, 9);
    const n = R * 1000 + H * 100 + P * 10 + S;
    const tanpaNol = Number([R, H, P, S].filter((x, i) => x || i === 0).join(''));
    return {
      node: 'b21', kind: 'bacaBlok', prompt: 'Bilangan berapa yang ditunjukkan balok-balok ini?', visual: { type: 'blokRibu', r: R, h: H, p: P, s: S }, answer: n,
      choices: susun(n, [
        { v: tanpaNol !== n ? tanpaNol : null, why: 'Tempat yang kosong tetap ditulis 0, supaya angka lain tidak bergeser tempat.' },
        { v: R + H + P + S, why: 'Itu banyak benda yang terlihat. Setiap jenis balok punya nilai berbeda: seribu, seratus, sepuluh, satu.' },
        { v: H * 1000 + R * 100 + P * 10 + S, why: 'Ribuan dan ratusannya tertukar. Balok besar bernilai seribu, pelat bernilai seratus.' },
        { v: n + 100 <= 9999 ? n + 100 : n - 100, why: 'Hampir! Hitung lagi pelat seratusnya.' },
        { v: n + 10, why: 'Hampir! Hitung lagi batang sepuluhnya.' },
      ], 4, { max: 9999, fmt: fmtV }),
      hints: ['Ada empat jenis balok: kubus besar, pelat, batang, dan kubus kecil. Setiap jenis punya nilai sendiri.',
        'Kubus besar bernilai seribu, pelat seratus, batang sepuluh, dan kubus kecil satu. Ada berapa dari setiap jenis?',
        'Lihat nilai yang tertulis di bawah setiap kelompok balok. Tulis banyaknya di tempat ribuan, ratusan, puluhan, dan satuan.',
        'Ada ' + R + ' kubus besar, jadi angka ribuannya ' + R + '. Lanjutkan ke pelat, batang, dan kubus kecil. Jenis yang tidak ada ditulis 0.',
        contohLain(() => 'Contoh: 2 kubus besar, tanpa pelat, 4 batang, dan 7 kubus kecil membentuk 2.047, karena ratusannya kosong ditulis 0.')],
      hintVisual: { type: 'blokRibu', r: R, h: H, p: P, s: S, label: true },
    };
  }
  if (r < 0.55) {
    const n = empatAngka(false), d = digit(n), i = ri(0, 3), x = d[i];
    const nilai = x * 10 ** (3 - i);
    const lain = [0, 1, 2, 3].filter((j) => j !== i).map((j) => x * 10 ** (3 - j));
    return {
      node: 'b21', kind: 'nilaiAngka', prompt: 'Pada bilangan ' + fmtN(n) + ', angka ' + x + ' bernilai berapa?', visual: { type: 'tabelNilai', ns: [n] }, answer: nilai,
      choices: susun(nilai, [
        ...lain.map((v) => ({ v, why: 'Angka ' + x + ' tidak berada di tempat ' + NAMA_TEMPAT[3 - Math.round(Math.log10(v / x))] + '. Lihat posisinya dari kanan.' })),
        { v: x === nilai ? null : x, why: 'Itu angkanya. Nilainya tergantung tempatnya.' },
      ], 4, { max: 9999, fmt: fmtV }),
      hints: ['Nilai angka tergantung tempatnya: ribuan, ratusan, puluhan, atau satuan.', 'Di tempat mana angka ' + x + ' berada? Hitung dari kanan: satuan, puluhan, ratusan, ribuan.',
        'Lihat tabel nilai tempat. Cari kolom tempat angka ' + x + ' berada.', 'Angka ' + x + ' ada di kolom ' + NAMA_TEMPAT[i] + '. ' + (x === 1 ? 'Tulis angka itu, lalu ganti semua angka di kanannya dengan 0.' : 'Satu ' + NAMA_TEMPAT[i].replace('an', '') + ' bernilai ' + fmtN(10 ** (3 - i)) + '. Kalikan dengan ' + x + '.'),
        contohLain(() => 'Contoh: pada 3.582, angka 5 ada di tempat ratusan, jadi nilainya 500.')],
      hintVisual: { type: 'tabelNilai', ns: [n], sorot: i },
    };
  }
  if (r < 0.8) {
    const R = ri(1, 9), H = ri(0, 9), P = ri(0, 9), S = ri(1, 9);
    const n = R * 1000 + H * 100 + P * 10 + S;
    const suku = shuffle([R * 1000, H * 100, P * 10, S].filter((v) => v > 0));
    const tanpaNol = Number([R, H, P, S].filter((x, i) => x || i === 0).join(''));
    return {
      node: 'b21', kind: 'bentukPanjang', prompt: suku.map(fmtN).join(' + ') + ' = ?', visual: null, answer: n,
      choices: susun(n, [
        { v: tanpaNol !== n ? tanpaNol : null, why: 'Tempat yang kosong harus ditulis 0. Coba tulis setiap angka di tempatnya.' },
        { v: suku.reduce((s, v) => s + Number(String(v)[0]), 0), why: 'Angka-angkanya dijumlahkan. Ingat nilai setiap tempat: ribuan, ratusan, puluhan, satuan.' },
        { v: P * 1000 + H * 100 + R * 10 + S, why: 'Urutan tempatnya terbalik. Ribuan ditulis paling kiri.' },
        { v: n + 10 * (P < 9 ? 1 : -1), why: 'Hampir! Lihat lagi angka puluhannya.' },
      ], 4, { max: 9999, fmt: fmtV }),
      hints: ['Bilangan ini ditulis dalam bentuk panjang: ribuan, ratusan, puluhan, dan satuan dijumlahkan.', 'Urutkan dulu dari yang terbesar. Mana ribuannya, ratusannya, puluhannya, satuannya?',
        'Lihat balok-baloknya: setiap suku adalah satu jenis balok.', 'Tulis angka ribuan dulu: ' + R + '. Lalu tulis angka ratusan, puluhan, dan satuan. Tempat yang tidak ada ditulis 0.',
        contohLain(() => 'Contoh: 6.000 + 8 + 40 = 6.048, karena ratusannya tidak ada dan ditulis 0.')],
      hintVisual: { type: 'blokRibu', r: R, h: H, p: P, s: S, label: true },
    };
  }
  const n = ri(1, 9) * 1000 + pick([0, ri(1, 9)]) * 100 + pick([0, ri(1, 9)]) * 10 + ri(0, 9);
  const d = digit(n);
  const tanpaNol = Number(d.filter((x, i) => x || i === 0).join(''));
  return {
    node: 'b21', kind: 'kataBilangan', prompt: 'Tulis dengan angka: "' + katab(n) + '"', say: 'Tulis dengan angka: ' + katab(n), visual: null, answer: n,
    choices: susun(n, [
      { v: tanpaNol !== n ? tanpaNol : null, why: 'Tempat yang tidak disebut tetap ditulis 0.' },
      { v: d[0] * 10000 + d[1] * 100 + d[2] * 10 + d[3] <= 99999 && d[1] ? d[0] * 10000 + d[1] * 100 + d[2] * 10 + d[3] : null, why: 'Terlalu banyak angka. Bilangan ribuan hanya punya empat angka.' },
      { v: n + 1000 <= 9999 ? n + 1000 : n - 1000, why: 'Lihat lagi kata ribunya.' },
      { v: d[0] * 1000 + d[2] * 100 + d[1] * 10 + d[3], why: 'Ratusan dan puluhannya tertukar. Dengarkan lagi kata "ratus" dan "puluh".' },
      { v: n + 1 <= 9999 ? n + 1 : n - 1, why: 'Hampir! Lihat lagi angka satuannya.' },
    ], 4, { max: 9999, fmt: fmtV }),
    hints: ['Pisahkan kalimatnya menjadi bagian: ribu, ratus, puluh, dan sisanya.', 'Berapa ribu? Berapa ratus? Berapa puluh? Berapa satuan?',
      'Lihat tabel nilai tempat. Isi kolom ribuan, ratusan, puluhan, dan satuan satu per satu.', 'Angka ribuannya ' + d[0] + '. Sekarang isi kolom ratusan. Kalau kata "ratus" tidak ada, tulis 0.',
      contohLain(() => 'Contoh: "lima ribu tiga puluh" ditulis 5.030, karena tidak ada ratusan dan tidak ada satuan.')],
    hintVisual: { type: 'tabelNilai', ns: [null] },
  };
}

// B22: membandingkan dan mengurutkan sampai 10.000
function genB22(): Soal {
  const r = Math.random();
  if (r < 0.3) {
    const a = empatAngka();
    let b = a;
    const pola = ri(0, 2);
    if (pola === 0) { const d = digit(a); b = d[0] * 1000 + d[2] * 100 + d[1] * 10 + d[3]; }
    else if (pola === 1) b = a + pick([-1, 1]) * ri(1, 9) * 10;
    else if (pola === 2) b = a + pick([-1, 1]) * ri(1, 9) * 100;
    if (b < 1000 || b > 9999 || Math.random() < 0.12) b = a;
    const ans = a > b ? '>' : a < b ? '<' : '=';
    const i = digit(a).findIndex((x, k) => x !== digit(b)[k]);
    return {
      node: 'b22', kind: 'tandaB', prompt: fmtN(a) + ' __ ' + fmtN(b), say: fmtN(a) + ' titik-titik ' + fmtN(b) + '. Lebih besar, lebih kecil, atau sama?', visual: null, answer: ans,
      choices: [
        { v: '>', label: '>', why: ans === '>' ? null : 'Tanda > artinya bilangan kiri lebih besar. Bandingkan dari angka paling kiri.' },
        { v: '<', label: '<', why: ans === '<' ? null : 'Tanda < artinya bilangan kiri lebih kecil. Bandingkan dari angka paling kiri.' },
        { v: '=', label: '=', why: ans === '=' ? null : 'Tanda = hanya untuk dua bilangan yang persis sama.' },
      ],
      hints: ['Kita membandingkan dua bilangan ribuan. Mulai dari tempat paling kiri.', 'Apakah angka ribuannya sama? Kalau sama, bandingkan ratusan, lalu puluhan, lalu satuan.',
        'Lihat tabel nilai tempat. Kedua bilangan disusun bertumpuk supaya mudah dibandingkan per kolom.',
        i < 0 ? 'Bandingkan setiap kolom satu per satu dari kiri. Apakah ada kolom yang berbeda?' : 'Kolom pertama yang berbeda adalah ' + NAMA_TEMPAT[i] + '. Angka mana yang lebih besar di kolom itu?',
        contohLain(() => 'Contoh: 4.512 dan 4.215. Ribuannya sama-sama 4. Ratusannya 5 dan 2. Karena 5 lebih besar, 4.512 > 4.215.')],
      hintVisual: { type: 'tabelNilai', ns: [a, b], sorot: i < 0 ? undefined : i },
    };
  }
  if (r < 0.55) {
    const besar = Math.random() < 0.5;
    const a = empatAngka(false), d = digit(a);
    const calon = [a, d[0] * 1000 + d[2] * 100 + d[1] * 10 + d[3], d[1] * 1000 + d[0] * 100 + d[2] * 10 + d[3], d[0] * 1000 + d[1] * 100 + d[3] * 10 + d[2], d[3] * 1000 + d[2] * 100 + d[1] * 10 + d[0]];
    const set = shuffle([...new Set(calon)]).slice(0, 4);
    const ans = besar ? Math.max(...set) : Math.min(...set);
    return {
      node: 'b22', kind: besar ? 'terbesar' : 'terkecil', prompt: 'Mana bilangan yang paling ' + (besar ? 'besar' : 'kecil') + '?', visual: null, answer: ans,
      choices: susun(ans, set.filter((x) => x !== ans).map((x) => ({ v: x, why: 'Bandingkan angka ribuannya dulu. Kalau sama, bandingkan ratusannya.' })), 4, { max: 9999, fmt: fmtV }),
      hints: ['Keempat bilangan memakai angka-angka yang sama, tetapi tempatnya berbeda.', 'Lihat angka ribuan setiap bilangan. Mana yang ribuannya paling ' + (besar ? 'besar' : 'kecil') + '?',
        'Bayangkan semua bilangan ditulis bertumpuk di tabel nilai tempat, lalu bandingkan kolom demi kolom dari kiri.', 'Kalau angka ribuannya sama, lanjutkan ke kolom ratusan untuk bilangan-bilangan itu saja.',
        contohLain(() => 'Contoh: dari 3.751, 3.571, 7.531, dan 1.573, yang paling besar 7.531 karena ribuannya 7.')],
      hintVisual: { type: 'tabelNilai', ns: set },
    };
  }
  if (r < 0.78) {
    const naik = Math.random() < 0.6;
    const a = ri(1, 8) * 1000 + ri(0, 9) * 100;
    const ns = shuffle([a, a + ri(1, 4) * 10 + ri(1, 9), a + ri(5, 9) * 10, a + 1000 - ri(1, 9) * 10]).slice(0, 3);
    const urut = ns.slice().sort((x, y) => (naik ? x - y : y - x));
    const lbl = (arr: number[]) => arr.map(fmtN).join(', ');
    const salah1 = [urut[1], urut[0], urut[2]], salah2 = urut.slice().reverse(), salah3 = [urut[0], urut[2], urut[1]];
    return {
      node: 'b22', kind: 'urutan', prompt: 'Urutan mana yang benar, dari yang paling ' + (naik ? 'kecil' : 'besar') + '?', visual: { type: 'tabelNilai', ns }, answer: lbl(urut),
      choices: susunP({ v: lbl(urut), why: null }, [
        { v: lbl(salah2), why: 'Ini urutan dari yang paling ' + (naik ? 'besar' : 'kecil') + '. Soal meminta kebalikannya.' },
        { v: lbl(salah1), why: 'Dua bilangan pertama tertukar. Bandingkan ratusan dan puluhannya.' },
        { v: lbl(salah3), why: 'Dua bilangan terakhir tertukar. Bandingkan dari kolom paling kiri.' },
      ]),
      hints: ['Kita mengurutkan tiga bilangan dari yang paling ' + (naik ? 'kecil' : 'besar') + '.', 'Cari dulu bilangan yang paling ' + (naik ? 'kecil' : 'besar') + '. Bandingkan kolom demi kolom dari kiri.',
        'Lihat tabel nilai tempat. Kolom ribuan dan ratusan mungkin sama, jadi lihat kolom berikutnya.', 'Bilangan pertama dalam urutan adalah yang paling ' + (naik ? 'kecil' : 'besar') + '. Setelah ketemu, bandingkan dua sisanya.',
        contohLain(() => 'Contoh: 2.405, 2.450, 2.045. Dari yang paling kecil: 2.045, 2.405, 2.450.')],
      hintVisual: { type: 'tabelNilai', ns, sorot: digit(ns[0]).findIndex((x, k) => ns.some((y) => digit(y)[k] !== x)) },
    };
  }
  const span = pick([100, 1000, 10000]);
  const lo = span === 10000 ? 0 : ri(span === 100 ? 10 : 1, span === 100 ? 98 : 8) * span, hi = lo + span, kecil = span / 10;
  const k = pick([1, 2, 3, 4, 6, 7, 8, 9]), target = lo + k * kecil;
  return {
    node: 'b22', kind: 'garis', prompt: 'Bilangan berapa yang ditunjuk panah?', visual: { type: 'garisN', lo, hi, step: kecil, label: span, panah: target }, answer: target,
    choices: susun(target, [
      { v: lo + k, why: 'Setiap garis kecil bukan bernilai satu. Dari ' + fmtN(lo) + ' ke ' + fmtN(hi) + ' ada 10 loncatan, jadi cari dulu nilai satu loncatan.' },
      { v: target + kecil, why: 'Hampir! Hitung lagi garis kecilnya dari ' + fmtN(lo) + '.' },
      { v: target - kecil, why: 'Hampir! Hitung lagi garis kecilnya dari ' + fmtN(lo) + '.' },
      { v: lo + k * kecil * 10 <= 10000 ? lo + k * kecil * 10 : null, why: 'Satu loncatan terlalu besar. Dari ' + fmtN(lo) + ' ke ' + fmtN(hi) + ' dibagi menjadi 10 loncatan sama besar.' },
    ], 4, { max: 10000, fmt: fmtV }),
    hints: ['Panah menunjuk sebuah garis kecil di antara ' + fmtN(lo) + ' dan ' + fmtN(hi) + '.', 'Dari ' + fmtN(lo) + ' ke ' + fmtN(hi) + ' ada 10 loncatan sama besar. Berapa nilai satu loncatan?',
      'Lihat nomor loncatan di bawah garis. Panah ada di loncatan ke berapa?', 'Satu loncatan bernilai ' + fmtN(kecil) + '. Mulai dari ' + fmtN(lo) + ', tambahkan ' + fmtN(kecil) + ' untuk setiap loncatan sampai panah.',
      contohLain(() => 'Contoh: dari 2.000 ke 3.000 ada 10 loncatan, jadi satu loncatan bernilai 100. Tiga loncatan sesudah 2.000 adalah 2.300.')],
    hintVisual: { type: 'garisN', lo, hi, step: kecil, label: span, panah: target, satuan: 'loncatan' },
  };
}

// B23: tambah dan kurang sampai 1.000
const tanpaSimpan = (a: number, b: number) => digit(a).reduce((s, x, i) => s * 10 + ((x + digit(b)[i]) % 10), 0);
const kurangTerbalik = (a: number, b: number) => digit(a).reduce((s, x, i) => s * 10 + Math.abs(x - digit(b)[i]), 0);
const TEMPAT_TAMBAH = [
  ['Perpustakaan sekolah punya', 'buku cerita', 'buku pelajaran', 'buku'],
  ['Pak Tani memanen', 'jeruk pada hari Senin', 'jeruk pada hari Selasa', 'jeruk'],
  ['Toko kue membuat', 'kue pagi ini', 'kue sore ini', 'kue'],
  ['Kebun binatang dikunjungi', 'anak hari Sabtu', 'anak hari Minggu', 'anak'],
];
const TEMPAT_KURANG = [
  ['Ada', 'kursi di aula.', 'kursi sudah terisi. Berapa kursi yang masih kosong?'],
  ['Bu Rina membawa', 'lembar kertas.', 'lembar sudah dipakai. Berapa lembar yang tersisa?'],
  ['Sekolah punya', 'buku tulis.', 'buku sudah dibagikan. Berapa buku yang belum dibagikan?'],
  ['Kolam ikan berisi', 'ikan.', 'ikan dipindahkan ke kolam lain. Berapa ikan yang tinggal?'],
];
function petunjukSusun(a: number, b: number, tambah: boolean): string[] {
  const [, , pa, sa] = digit(a), [, , pb, sb] = digit(b);
  if (tambah) {
    const x = sa + sb;
    return ['Kita menjumlahkan bersusun: satuan dengan satuan, puluhan dengan puluhan, ratusan dengan ratusan.',
      'Mulai dari kolom satuan. Kalau hasilnya 10 atau lebih, simpan 1 ke kolom puluhan.',
      'Lihat susunan bersusun berwarna. Setiap kolom diberi warna sendiri.',
      'Kolom satuan: ' + sa + ' + ' + sb + ' = ' + x + '. ' + (x >= 10 ? 'Tulis ' + (x % 10) + ' dan simpan 1 ke puluhan. ' : 'Tulis ' + x + '. ') + 'Lanjutkan ke kolom puluhan dan ratusan.',
      contohLain(() => 'Contoh: 268 + 157. Satuan 8 + 7 = 15, tulis 5 simpan 1. Puluhan 6 + 5 + 1 = 12, tulis 2 simpan 1. Ratusan 2 + 1 + 1 = 4. Hasilnya 425.')];
  }
  return ['Kita mengurangi bersusun: satuan dengan satuan, puluhan dengan puluhan, ratusan dengan ratusan. Bilangan atas dikurangi bilangan bawah.',
    'Mulai dari kolom satuan. Kalau angka atas lebih kecil, pinjam 1 dari kolom di kirinya.',
    'Lihat susunan bersusun berwarna. Setiap kolom diberi warna sendiri.',
    'Kolom satuan: ' + (sa < sb ? sa + ' lebih kecil dari ' + sb + ', jadi pinjam 1 puluhan: ' + (sa + 10) + ' − ' + sb + ' = ' + (sa + 10 - sb) + ', dan puluhan atas berkurang 1' : sa + ' − ' + sb + ' = ' + (sa - sb)) + '. Lanjutkan ke kolom puluhan' + (pa < pb ? ', yang juga perlu meminjam' : '') + '.',
    contohLain(() => 'Contoh: 532 − 178. Satuan 2 kurang dari 8, pinjam: 12 − 8 = 4. Puluhan tinggal 2, kurang dari 7, pinjam: 12 − 7 = 5. Ratusan tinggal 4: 4 − 1 = 3. Hasilnya 354.')];
}
function genB23(): Soal {
  const tambah = Math.random() < 0.5, cerita = Math.random() < 0.3;
  let a: number, b: number;
  if (tambah) {
    do { a = ri(105, 790); b = ri(25, 999 - a); } while (Math.random() < 0.75 && tanpaSimpan(a, b) === a + b);
  } else {
    do { a = ri(210, 999); b = ri(15, a - 100); } while (Math.random() < 0.75 && kurangTerbalik(a, b) === a - b);
  }
  const ans = tambah ? a + b : a - b;
  const mist: Calon[] = tambah ? [
    { v: tanpaSimpan(a, b) !== ans ? tanpaSimpan(a, b) : null, why: 'Ada simpanan yang lupa ditambahkan. Kalau satu kolom hasilnya 10 atau lebih, simpan 1 ke kolom kirinya.' },
    { v: a - b > 0 ? a - b : null, why: 'Itu hasil pengurangan. Soal ini penjumlahan.' },
    { v: ans + 10, why: 'Hampir! Periksa lagi kolom puluhan. Simpanan cukup ditambahkan satu kali.' },
    { v: ans - 10, why: 'Hampir! Periksa lagi kolom puluhan, apakah ada simpanan yang terlewat?' },
    { v: ans + 100, why: 'Hampir! Periksa lagi kolom ratusan.' },
  ] : [
    { v: kurangTerbalik(a, b) !== ans ? kurangTerbalik(a, b) : null, why: 'Di satu kolom, angka bawah dikurangi angka atas. Kalau angka atas lebih kecil, pinjam dari kolom kirinya.' },
    { v: a + b <= 1000 ? a + b : null, why: 'Itu hasil penjumlahan. Soal ini pengurangan.' },
    { v: ans + 10, why: 'Hampir! Setelah meminjam, angka puluhan atas berkurang 1.' },
    { v: ans + 100, why: 'Hampir! Setelah meminjam, angka ratusan atas berkurang 1.' },
    { v: ans - 10, why: 'Hampir! Periksa lagi kolom puluhan.' },
  ];
  let prompt = a + (tambah ? ' + ' : ' − ') + b + ' = ?', kind = tambah ? 'tambahSusun' : 'kurangSusun';
  if (cerita) {
    kind = tambah ? 'ceritaTambah' : 'ceritaKurang';
    if (tambah) { const t = pick(TEMPAT_TAMBAH); prompt = t[0] + ' ' + a + ' ' + t[1] + ' dan ' + b + ' ' + t[2] + '. Berapa ' + t[3] + ' semuanya?'; }
    else { const t = pick(TEMPAT_KURANG); prompt = t[0] + ' ' + a + ' ' + t[1] + ' ' + b + ' ' + t[2]; }
  }
  const h = petunjukSusun(a, b, tambah);
  if (cerita) h[0] = tambah ? 'Kita menggabungkan ' + a + ' dan ' + b + ', jadi kita menjumlahkan.' : 'Dari ' + a + ' diambil ' + b + ', jadi kita mengurangi.';
  return {
    node: 'b23', kind, prompt, visual: cerita ? null : { type: 'bersusun', a, b, op: tambah ? '+' : '−' }, answer: ans,
    choices: susun(ans, mist, 4, { max: 1000 }), hints: h, hintVisual: { type: 'bersusun', a, b, op: tambah ? '+' : '−', kolom: true },
  };
}

// B24: perkalian sampai 100
const BENDA_LARIK = ['kue', 'kursi', 'pot bunga', 'buah apel', 'kotak susu'];
function genB24(): Soal {
  const a = ri(2, 10), b = ri(2, 10), ans = a * b, r = Math.random();
  const balik = ans >= 10 ? Number(String(ans).split('').reverse().join('')) : null;
  const mist: Calon[] = [
    { v: a + b, why: 'Itu hasil penjumlahan. Perkalian artinya ' + b + ' dijumlahkan sebanyak ' + a + ' kali.' },
    { v: a * (b - 1), why: 'Hampir! Kurang satu kelompok ' + a + '. Hitung lagi kelompoknya.' },
    { v: a * (b + 1), why: 'Kelebihan satu kelompok ' + a + '. Hitung lagi kelompoknya.' },
    { v: (a - 1) * b, why: 'Kurang satu baris ' + b + '. Hitung lagi barisnya.' },
    { v: balik !== ans ? balik : null, why: 'Angkanya terbalik. Periksa lagi puluhan dan satuannya.' },
  ];
  const hv: Visual = { type: 'larik', r: a, k: b, potong: b > 5 ? 5 : undefined };
  const h4 = b > 5 ? 'Pecah ' + b + ' menjadi 5 dan ' + (b - 5) + '. Hitung ' + a + ' × 5 dulu, lalu ' + a + ' × ' + (b - 5) + ', kemudian jumlahkan keduanya.'
    : 'Jumlahkan ' + b + ' sebanyak ' + a + ' kali: ' + (a > 2 ? 'mulai dari ' + b + ', lalu ' + (2 * b) + ', lanjutkan.' : 'mulai dari ' + b + ', lalu maju ' + b + ' langkah lagi.');
  if (r < 0.45) {
    return {
      node: 'b24', kind: 'kaliFakta', prompt: a + ' × ' + b + ' = ?', visual: null, answer: ans, choices: susun(ans, mist, 4, { max: 100 }),
      hints: [a + ' × ' + b + ' artinya ' + a + ' kelompok, masing-masing berisi ' + b + '.', 'Kamu bisa menjumlahkan ' + b + ' berulang-ulang sebanyak ' + a + ' kali, atau memakai fakta perkalian yang sudah kamu hafal.',
        'Lihat susunan titik: ' + a + ' baris, setiap baris ' + b + ' titik.', h4,
        contohLain(() => 'Contoh: 6 × 7. Pecah 7 menjadi 5 dan 2: 6 × 5 = 30, 6 × 2 = 12, lalu 30 + 12 = 42.')],
      hintVisual: hv,
    };
  }
  if (r < 0.8) {
    const benda = pick(BENDA_LARIK);
    return {
      node: 'b24', kind: 'kaliCerita', prompt: besar1(benda) + ' disusun ' + a + ' baris. Setiap baris ada ' + b + ' ' + benda + '. Berapa ' + benda + ' semuanya?', visual: { type: 'larik', r: a, k: b }, answer: ans,
      choices: susun(ans, mist, 4, { max: 100 }),
      hints: ['Ada ' + a + ' baris yang isinya sama banyak. Ini soal perkalian.', 'Kalimat perkaliannya: ' + a + ' × ' + b + '. Berapa hasilnya?',
        'Lihat susunannya. Hitung per baris, bukan satu per satu.', h4,
        contohLain(() => 'Contoh: 4 baris, setiap baris 6 kursi. 4 × 6 = 24 kursi.')],
      hintVisual: hv,
    };
  }
  const benar = a + ' × ' + b;
  const salah = [a + ' + ' + b, a + ' × ' + (b + 1), (a + 1) + ' × ' + b, (a - 1) + ' × ' + b]
    .filter((x) => !(x.includes('×') && x.split(' × ').map(Number).reduce((p, q) => p * q, 1) === ans) && !(x.includes('+') && a + b === ans));
  return {
    node: 'b24', kind: 'kalimatKali', prompt: 'Kalimat perkalian mana yang cocok dengan susunan ini?', visual: { type: 'larik', r: a, k: b }, answer: benar,
    choices: susunP({ v: benar, why: null }, salah.map((x) => ({ v: x, why: x.includes('+') ? 'Itu penjumlahan banyak baris dan isi satu baris. Kita perlu banyak baris dikali isi setiap baris.' : 'Hitung lagi banyak baris dan banyak titik di setiap baris.' }))),
    hints: ['Hitung ada berapa baris dan ada berapa titik di setiap baris.', 'Kalimat perkalian: banyak baris × banyak titik di setiap baris.',
      'Lihat susunannya. Setiap baris berisi titik yang sama banyak.', 'Hitung titik di baris pertama dulu. Lalu hitung barisnya dari atas ke bawah.',
      contohLain(() => 'Contoh: 3 baris dengan 7 titik di setiap baris ditulis 3 × 7.')],
    hintVisual: hv,
  };
}

// B25: pembagian sampai 100
const NAMA_ANAK = ['Dina', 'Raka', 'Sinta', 'Bima', 'Ayu', 'Fajar', 'Lala', 'Umar'];
function genB25(): Soal {
  const q = ri(2, 10), d = ri(2, 10), n = q * d, r = Math.random();
  const mist: Calon[] = [
    { v: n - d, why: 'Itu hasil pengurangan. Pembagian artinya membagi sama banyak.' },
    { v: q + 1, why: 'Hampir! Coba periksa dengan perkalian: ' + (q + 1) + ' × ' + d + ' = ' + (q + 1) * d + ', bukan ' + n + '.' },
    { v: q - 1, why: 'Hampir! Coba periksa dengan perkalian: ' + (q - 1) + ' × ' + d + ' = ' + (q - 1) * d + ', bukan ' + n + '.' },
    { v: d !== q ? d : null, why: 'Itu bilangan pembaginya. Kita mencari hasil baginya.' },
  ];
  const ptj = (awal: string, contoh: string): string[] => [awal, 'Pembagian adalah kebalikan perkalian. Bilangan berapa dikali ' + d + ' hasilnya ' + n + '?',
    'Lihat gambar: benda-benda dibagi ke ' + d + ' kelompok sama banyak.', 'Hitung kelipatan ' + d + ': ' + d + ', ' + 2 * d + ', ' + 3 * d + ', dan seterusnya sampai ' + n + '. Hitung ada berapa langkah.', contohLain(() => contoh)];
  if (r < 0.3) return {
    node: 'b25', kind: 'bagiFakta', prompt: n + ' : ' + d + ' = ?', visual: null, answer: q, choices: susun(q, mist, 4, { max: 100 }),
    hints: ptj(n + ' : ' + d + ' artinya ' + n + ' dibagi ke dalam ' + d + ' kelompok sama banyak.', 'Contoh: 56 : 7. Karena 8 × 7 = 56, maka 56 : 7 = 8.'), hintVisual: { type: 'bagi', n, k: d, isi: 1 },
  };
  if (r < 0.55) {
    const benda = pick(['kelereng', 'permen', 'stiker', 'jeruk']);
    return {
      node: 'b25', kind: 'bagiCerita', prompt: n + ' ' + benda + ' dibagi sama banyak kepada ' + d + ' anak. Setiap anak mendapat berapa ' + benda + '?', visual: { type: 'bagi', n, k: d }, answer: q,
      choices: susun(q, mist, 4, { max: 100 }), hints: ptj('Kita membagi ' + n + ' ' + benda + ' ke ' + d + ' anak, sama banyak.', 'Contoh: 24 permen dibagi ke 4 anak. Karena 4 × 6 = 24, setiap anak mendapat 6.'), hintVisual: { type: 'bagi', n, k: d, isi: 1 },
    };
  }
  if (r < 0.8) {
    const m2 = mist.slice(); m2[3] = { v: d !== q ? d : null, why: 'Itu isi satu kotak. Kita mencari banyak kotaknya.' };
    const h = ptj('Setiap kotak berisi ' + d + ' kue. Kita mencari berapa kotak yang terisi penuh.', 'Contoh: 30 kue, setiap kotak berisi 5. Karena 6 × 5 = 30, diperlukan 6 kotak.');
    h[2] = 'Lihat gambar: kue dikelompokkan, ' + d + ' kue di setiap kotak.';
    return {
      node: 'b25', kind: 'bagiKelompok', prompt: 'Ada ' + n + ' kue. Setiap kotak berisi ' + d + ' kue. Berapa kotak yang diperlukan?', visual: null, answer: q,
      choices: susun(q, m2, 4, { max: 100 }), hints: h, hintVisual: { type: 'larik', r: q, k: d },
    };
  }
  return {
    node: 'b25', kind: 'kaliKosong', prompt: d + ' × __ = ' + n, visual: null, answer: q,
    choices: susun(q, [{ v: n - d, why: 'Itu ' + n + ' dikurangi ' + d + '. Kita mencari bilangan yang dikalikan dengan ' + d + '.' }, ...mist.slice(1)], 4, { max: 100 }),
    hints: ['Kotak kosong adalah bilangan yang dikalikan dengan ' + d + ' supaya hasilnya ' + n + '.', 'Ini sama dengan ' + n + ' : ' + d + '. Perkalian dan pembagian saling berkebalikan.',
      'Lihat gambar: ' + n + ' benda dibagi ke ' + d + ' kelompok sama banyak.', 'Hitung kelipatan ' + d + ': ' + d + ', ' + 2 * d + ', ' + 3 * d + ', dan seterusnya sampai ' + n + '. Hitung ada berapa langkah.',
      contohLain(() => 'Contoh: 6 × __ = 42. Karena 6 × 7 = 42, kotaknya diisi 7.')],
    hintVisual: { type: 'bagi', n, k: d, isi: 1 },
  };
}

// B26: faktor dan kelipatan
const BANYAK_FAKTOR = [12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48, 54, 56, 60, 63, 64, 72, 80, 84, 90, 96, 100];
const faktorDari = (n: number) => Array.from({ length: n }, (_, i) => i + 1).filter((x) => n % x === 0);
function genB26(): Soal {
  const r = Math.random();
  if (r < 0.3) {
    const n = pick(BANYAK_FAKTOR), F = faktorDari(n).filter((x) => x > 1 && x < n), ans = pick(F);
    const bukan = shuffle(Array.from({ length: Math.min(n - 1, 15) }, (_, i) => i + 2).filter((x) => n % x !== 0));
    const pasang = F.filter((x) => x !== ans && n / x !== ans && x <= n / x).sort((x, y) => y - x)[0] ?? 1;
    return {
      node: 'b26', kind: 'faktor', prompt: 'Manakah yang merupakan faktor dari ' + n + '?', visual: null, answer: ans,
      choices: susun(ans, bukan.slice(0, 3).map((x) => ({ v: x, why: n + ' : ' + x + ' tidak habis, ada sisanya. Jadi ' + x + ' bukan faktor dari ' + n + '.' })), 4),
      hints: ['Faktor dari ' + n + ' adalah bilangan yang membagi ' + n + ' habis, tanpa sisa.', 'Coba bagi ' + n + ' dengan setiap pilihan. Mana yang habis dibagi?',
        'Lihat susunan titik: ' + n + ' titik bisa disusun menjadi baris-baris yang sama panjang.', 'Untuk setiap pilihan, cari bilangan yang jika dikali pilihan itu hasilnya ' + n + '. Mulai dari pilihan terkecil.',
        contohLain(() => 'Contoh: faktor dari 18 adalah 1, 2, 3, 6, 9, dan 18, karena 18 habis dibagi semua bilangan itu.')],
      hintVisual: { type: 'larik', r: pasang, k: n / pasang },
    };
  }
  if (r < 0.55) {
    const n = pick(BANYAK_FAKTOR.filter((x) => faktorDari(x).length >= 6)), F = shuffle(faktorDari(n).filter((x) => x > 1 && x < n)).slice(0, 3);
    const ans = pick(Array.from({ length: 10 }, (_, i) => i + 3).filter((x) => n % x !== 0 && x < n));
    return {
      node: 'b26', kind: 'bukanFaktor', prompt: 'Manakah yang bukan faktor dari ' + n + '?', visual: null, answer: ans,
      choices: susun(ans, F.map((x) => ({ v: x, why: n + ' : ' + x + ' = ' + n / x + ', habis tanpa sisa. Jadi ' + x + ' adalah faktor dari ' + n + '. Kita mencari yang bukan.' })), 4),
      hints: ['Kita mencari bilangan yang tidak membagi ' + n + ' habis.', 'Bagi ' + n + ' dengan setiap pilihan. Mana yang meninggalkan sisa?',
        'Lihat susunan titik: ' + n + ' titik disusun menjadi baris-baris yang sama panjang.', 'Pasangan faktor saling dikalikan menjadi ' + n + '. Cari pasangan untuk setiap pilihan. Pilihan yang tidak punya pasangan adalah jawabannya.',
        contohLain(() => 'Contoh: dari 2, 3, 5, 6, yang bukan faktor dari 24 adalah 5, karena 24 : 5 bersisa 4.')],
      hintVisual: { type: 'larik', r: Math.min(F[0], n / F[0]), k: Math.max(F[0], n / F[0]) },
    };
  }
  const k = ri(3, 9);
  if (r < 0.8) {
    const ans = k * ri(3, Math.floor(100 / k));
    const calon = [ans - 1, ans + 1, ans + 2, ans - 2, ans + k + 1].filter((x) => x % k !== 0 && x > 0 && x <= 100);
    return {
      node: 'b26', kind: 'kelipatan', prompt: 'Manakah yang merupakan kelipatan ' + k + '?', visual: null, answer: ans,
      choices: susun(ans, calon.map((x) => ({ v: x, why: x + ' : ' + k + ' tidak habis. Kelipatan ' + k + ' selalu habis dibagi ' + k + '.' })), 4, { max: 100 }),
      hints: ['Kelipatan ' + k + ' adalah hasil ' + k + ' × 1, ' + k + ' × 2, ' + k + ' × 3, dan seterusnya.', 'Kelipatan ' + k + ' selalu habis dibagi ' + k + '. Bagi setiap pilihan dengan ' + k + '.',
        'Lihat lompatan ' + k + '-' + k + ' di garis bilangan.', 'Sebut kelipatan ' + k + ' satu per satu: ' + k + ', ' + 2 * k + ', dan seterusnya. Pilihan mana yang kamu lewati?',
        contohLain(() => 'Contoh: kelipatan 4 adalah 4, 8, 12, 16, 20, 24, dan seterusnya. Jadi 24 kelipatan 4, sedangkan 22 bukan.')],
      hintVisual: { type: 'garisN', lo: 0, hi: k * 10, step: k, label: k, tanda: Array.from({ length: 10 }, (_, i) => (i + 1) * k) },
    };
  }
  const m = ri(4, Math.min(6, Math.floor(100 / k) - 1)), seq = Array.from({ length: m }, (_, i) => (i + 1) * k), ans = (m + 1) * k;
  return {
    node: 'b26', kind: 'kelipatanLanjut', prompt: 'Kelipatan ' + k + ': ' + seq.join(', ') + ', __', visual: null, answer: ans,
    choices: susun(ans, [
      { v: seq[m - 1] + 1, why: 'Kelipatan ' + k + ' naik ' + k + ' setiap langkah, bukan 1.' },
      { v: ans + k, why: 'Kelewatan satu langkah. Kita mencari kelipatan sesudah ' + seq[m - 1] + '.' },
      { v: seq[m - 1] + k - 1, why: 'Hampir! Hitung lagi lompatannya.' },
      { v: seq[m - 1] * 2, why: 'Bilangan terakhir dikali 2. Kelipatan bertambah ' + k + ' setiap langkah.' },
    ], 4, { max: 200 }),
    hints: ['Kelipatan ' + k + ' bertambah ' + k + ' setiap langkah.', 'Apa bilangan terakhir? Berapa yang ditambahkan setiap langkah?',
      'Lihat lompatan ' + k + '-' + k + ' di garis bilangan.', 'Tambahkan ' + k + ' ke ' + seq[m - 1] + '.',
      contohLain(() => 'Contoh: kelipatan 6: 6, 12, 18, 24, lalu 30.')],
    hintVisual: { type: 'garisN', lo: 0, hi: k * (m + 2), step: k, label: k, tanda: seq },
  };
}

// B27: pecahan
const pec = (n: number, d: number) => n + '/' + d;
const SENILAI_DASAR = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5]];
function genB27(): Soal {
  const r = Math.random();
  if (r < 0.22) {
    const d = pick([3, 4, 5, 6, 8, 10]), n = ri(1, d - 1);
    return {
      node: 'b27', kind: 'bacaPecahan', prompt: 'Berapa bagian yang diwarnai?', visual: { type: 'pecahan', bar: [{ n, d }] }, answer: pec(n, d),
      choices: susunP({ v: pec(n, d), why: null }, [
        { v: d - n !== n ? pec(d - n, d) : null, why: 'Itu bagian yang tidak diwarnai. Hitung bagian yang berwarna.' },
        { v: d - n !== n ? pec(n, d - n) : null, why: 'Penyebut adalah banyak semua bagian, bukan hanya bagian yang tidak diwarnai.' },
        { v: pec(d, n), why: 'Terbalik. Bagian yang diwarnai ditulis di atas, semua bagian di bawah.' },
        { v: pec(n, d + 1), why: 'Hitung lagi banyak semua bagiannya.' },
        { v: pec(n + 1 < d ? n + 1 : n - 1, d), why: 'Hitung lagi bagian yang diwarnai.' },
      ]),
      hints: ['Pecahan menunjukkan berapa bagian dari semua bagian yang sama besar.', 'Ada berapa bagian semuanya? Ada berapa yang diwarnai?',
        'Lihat nomor di setiap bagian pita.', 'Penyebut (bawah) adalah banyak semua bagian. Pembilang (atas) adalah banyak bagian yang diwarnai. Hitung semua bagiannya dulu.',
        contohLain(() => 'Contoh: pita dibagi 6 bagian sama besar dan 5 bagian diwarnai, jadi pecahannya 5/6.')],
      hintVisual: { type: 'pecahan', bar: [{ n, d }, { n: 0, d }] },
    };
  }
  if (r < 0.44) {
    const satuan = Math.random() < 0.5, besar = Math.random() < 0.6;
    let A: number[], B: number[];
    if (satuan) { const [p, q] = shuffle([2, 3, 4, 5, 6, 8, 10]).slice(0, 2); A = [1, p]; B = [1, q]; }
    else { const d = pick([5, 6, 7, 8, 9, 10]); const [p, q] = shuffle(Array.from({ length: d - 1 }, (_, i) => i + 1)).slice(0, 2); A = [p, d]; B = [q, d]; }
    const nilai = (x: number[]) => x[0] / x[1];
    const ans = (nilai(A) > nilai(B)) === besar ? A : B, lain = ans === A ? B : A;
    return {
      node: 'b27', kind: satuan ? 'bandingSatuan' : 'bandingSama', prompt: 'Mana yang lebih ' + (besar ? 'besar' : 'kecil') + ': ' + pec(A[0], A[1]) + ' atau ' + pec(B[0], B[1]) + '?', visual: null, answer: pec(ans[0], ans[1]),
      choices: susunP({ v: pec(ans[0], ans[1]), why: null }, [{ v: pec(lain[0], lain[1]), why: satuan ? 'Makin besar penyebutnya, makin kecil setiap potongannya. Bayangkan satu kue dibagi ke lebih banyak anak.' : 'Penyebutnya sama, jadi potongannya sama besar. Bandingkan banyak potongannya (pembilang).' }], 2),
      hints: [satuan ? 'Kedua pecahan punya pembilang 1. Bandingkan besar satu potongan.' : 'Kedua pecahan punya penyebut sama: potongannya sama besar.',
        satuan ? 'Kalau satu kue dibagi ke lebih banyak anak, potongannya makin besar atau makin kecil?' : 'Kalau potongannya sama besar, pecahan dengan lebih banyak potongan lebih besar.',
        'Lihat kedua pita: panjangnya sama, bagian berwarnanya berbeda.', satuan ? 'Bandingkan penyebutnya. Penyebut yang lebih besar berarti potongan yang lebih kecil.' : 'Bandingkan pembilangnya: ' + A[0] + ' dan ' + B[0] + '.',
        contohLain(() => satuan ? 'Contoh: 1/3 lebih besar dari 1/8, karena dibagi 3 potongannya lebih besar daripada dibagi 8.' : 'Contoh: 5/9 lebih besar dari 2/9, karena 5 potongan lebih banyak dari 2 potongan yang sama besar.')],
      hintVisual: { type: 'pecahan', bar: [{ n: A[0], d: A[1] }, { n: B[0], d: B[1] }] },
    };
  }
  const [n, d] = pick(SENILAI_DASAR), k = ri(2, d <= 3 ? 4 : 3);
  if (r < 0.75) {
    const atas = Math.random() < 0.55;
    const ans = atas ? n * k : d * k;
    return {
      node: 'b27', kind: atas ? 'senilaiAtas' : 'senilaiBawah', prompt: atas ? pec(n, d) + ' = __/' + d * k : pec(n, d) + ' = ' + n * k + '/__', visual: null, answer: ans,
      choices: susun(ans, [
        { v: atas ? n + (d * k - d) : d + (n * k - n), why: 'Pecahan senilai didapat dengan mengalikan, bukan menambah. Pembilang dan penyebut dikali bilangan yang sama.' },
        { v: atas ? d : n, why: 'Pembilang dan penyebut tertukar. Lihat lagi letak kotaknya.' },
        { v: ans + 1, why: 'Hampir! Kalikan dengan bilangan yang sama seperti bagian lainnya.' },
        { v: ans - 1, why: 'Hampir! Kalikan dengan bilangan yang sama seperti bagian lainnya.' },
        { v: atas ? d * k : null, why: 'Itu penyebutnya. Kita mencari pembilangnya.' },
      ], 4, { max: 100 }),
      hints: ['Pecahan senilai punya nilai sama, walaupun angkanya berbeda.', atas ? 'Penyebut ' + d + ' menjadi ' + d * k + '. Dikali berapa?' : 'Pembilang ' + n + ' menjadi ' + n * k + '. Dikali berapa?',
        'Lihat dua pita sama panjang: pita bawah dipotong lebih kecil.', (atas && n === 1 ? 'Pembilang dan penyebut harus dikali bilangan yang sama. Cari pengalinya dari penyebut, lalu pakai untuk pembilang.' : 'Kalikan bagian yang lain dengan ' + k + ' juga, karena pembilang dan penyebut harus dikali bilangan yang sama.'),
        contohLain(() => 'Contoh: 1/2 = __/6. Penyebut 2 dikali 3 menjadi 6, jadi pembilang 1 juga dikali 3: 1/2 = 3/6.')],
      hintVisual: { type: 'pecahan', bar: [{ n, d }, { n: 0, d: d * k }] },
    };
  }
  const benar = pec(n * k, d * k);
  const salah = [pec(n + k, d + k), pec(n * k, d + k), pec(n + 1, d * k), pec(d, n * k), pec(n * k + 1, d * k)].filter((x) => { const [p, q] = x.split('/').map(Number); return p * d !== q * n; });
  return {
    node: 'b27', kind: 'pilihSenilai', prompt: 'Pecahan mana yang senilai dengan ' + pec(n, d) + '?', visual: { type: 'pecahan', bar: [{ n, d }] }, answer: benar,
    choices: susunP({ v: benar, why: null }, shuffle(salah).map((x) => ({ v: x, why: 'Pembilang dan penyebutnya tidak dikali dengan bilangan yang sama, jadi nilainya berbeda.' }))),
    hints: ['Pecahan senilai didapat dengan mengalikan pembilang dan penyebut dengan bilangan yang sama.', 'Untuk setiap pilihan: penyebut ' + d + ' dikali berapa? Apakah pembilang ' + n + ' juga dikali bilangan itu?',
      'Lihat pita: bagian yang diwarnai harus sama panjang.', 'Periksa pilihan satu per satu. Penyebutnya dibagi ' + d + ', lalu lihat apakah pembilangnya dibagi ' + n + ' memberi hasil yang sama.',
      contohLain(() => 'Contoh: 2/3 senilai dengan 4/6, karena 2 × 2 = 4 dan 3 × 2 = 6.')],
    hintVisual: { type: 'pecahan', bar: [{ n, d }, { n: n * k, d: d * k }] },
  };
}

// B28: pecahan, desimal, dan persen
const desimal = (n: number, per: number) => (per === 10 ? '0,' + n : '0,' + String(n).padStart(2, '0'));
const PERSEN_DASAR = [[1, 2, 50], [1, 4, 25], [3, 4, 75], [1, 10, 10], [3, 10, 30], [7, 10, 70], [1, 5, 20], [2, 5, 40], [4, 5, 80], [9, 10, 90]];
const persenF = (v: Nilai) => v + '%';
function genB28(): Soal {
  const r = Math.random();
  if (r < 0.28) {
    const n = Math.random() < 0.5 ? ri(1, 19) * 5 : ri(1, 99);
    return {
      node: 'b28', kind: 'persenGrid', prompt: 'Berapa persen yang diwarnai?', visual: { type: 'persen', n, per: 100 }, answer: n,
      choices: susun(n, [
        { v: 100 - n, why: 'Itu bagian yang tidak diwarnai. Hitung kotak yang berwarna.' },
        { v: n % 10 === 0 ? null : Math.floor(n / 10), why: 'Itu banyak baris penuh saja. Hitung juga kotak di baris yang belum penuh.' },
        { v: n + 10 <= 100 ? n + 10 : null, why: 'Kelebihan satu baris. Setiap baris berisi 10 kotak.' },
        { v: n - 10 >= 1 ? n - 10 : null, why: 'Kurang satu baris. Setiap baris berisi 10 kotak.' },
        { v: n + 1, why: 'Hampir! Hitung lagi kotak sisanya.' },
      ], 4, { max: 100, fmt: persenF }),
      hints: ['Persen artinya per seratus. Kotak besar dibagi menjadi 100 kotak kecil.', 'Hitung baris penuh dulu (setiap baris 10 kotak), lalu kotak sisanya.',
        'Lihat petak 10 × 10. Setiap baris penuh bernilai 10 persen.', 'Ada ' + Math.floor(n / 10) + ' baris penuh. Tambahkan kotak di baris yang belum penuh.',
        contohLain(() => 'Contoh: 4 baris penuh dan 5 kotak lagi berarti 45 kotak dari 100, yaitu 45%.')],
      hintVisual: { type: 'persen', n, per: 100 },
    };
  }
  if (r < 0.52) {
    const per: 10 | 100 = pick([10, 100] as (10 | 100)[]), n = per === 10 ? ri(1, 9) : pick([ri(11, 99), ri(1, 9)]);
    if (per === 100 && n % 10 === 0) return genB28();
    const benar = desimal(n, per);
    const salah = per === 10 ? [n + ',0', '0,0' + n, '1,' + n, pec(1, n + 1)] : [n < 10 ? '0,' + n : (n / 10).toFixed(1).replace('.', ','), n + ',0', '0,0' + n, '0,' + n + '0'];
    const salahUnik = [...new Set(salah)].filter((x) => x.includes('/') || Math.abs(Number(x.replace(',', '.')) - n / per) > 1e-9);
    return {
      node: 'b28', kind: 'pecahanKeDesimal', prompt: pec(n, per) + ' = ?', say: n + ' per ' + per + ' sama dengan berapa?', visual: null, answer: benar,
      choices: susunP({ v: benar, why: null }, shuffle(salahUnik).map((x) => ({ v: x, why: per === 10 ? 'Persepuluhan ditulis dengan satu angka sesudah koma.' : 'Perseratusan ditulis dengan dua angka sesudah koma.' }))),
      hints: ['Pecahan berpenyebut 10 atau 100 bisa ditulis sebagai desimal, memakai koma.', per === 10 ? 'Persepuluhan menempati satu angka sesudah koma.' : 'Perseratusan menempati dua angka sesudah koma. Kalau pembilangnya satu angka, tambahkan 0 di depannya.',
        'Lihat petak: bagian yang diwarnai adalah ' + pec(n, per) + ' dari seluruhnya.', 'Tidak ada satuan utuh, jadi di depan koma ditulis 0. Lalu tulis pembilangnya sesudah koma' + (per === 100 ? ' dengan dua angka' : '') + '.',
        contohLain(() => per === 10 ? 'Contoh: 3/10 = 0,3.' : 'Contoh: 47/100 = 0,47 dan 6/100 = 0,06.')],
      hintVisual: { type: 'persen', n, per },
    };
  }
  if (r < 0.74) {
    const n = ri(1, 9), benar = pec(n, 10);
    return {
      node: 'b28', kind: 'desimalKePecahan', prompt: '0,' + n + ' = ?', say: 'Nol koma ' + n + ' sama dengan pecahan berapa?', visual: null, answer: benar,
      choices: susunP({ v: benar, why: null }, [
        { v: pec(n, 100), why: 'Satu angka sesudah koma adalah persepuluhan, bukan perseratusan.' },
        { v: n > 1 ? pec(1, n) : pec(10, n + 1), why: 'Angka sesudah koma adalah pembilangnya, dan penyebutnya 10.' },
        { v: pec(n * 10, 10), why: 'Itu sama dengan ' + n + ', bukan 0,' + n + '.' },
      ]),
      hints: ['Angka pertama sesudah koma menunjukkan persepuluhan.', '0,' + n + ' artinya ' + n + ' bagian dari 10 bagian sama besar.',
        'Lihat pita yang dibagi 10 bagian.', 'Pembilangnya angka sesudah koma. Penyebutnya 10, karena hanya ada satu angka sesudah koma.',
        contohLain(() => 'Contoh: 0,9 = 9/10.')],
      hintVisual: { type: 'persen', n, per: 10 },
    };
  }
  const [n, d, ans] = pick(PERSEN_DASAR);
  return {
    node: 'b28', kind: 'pecahanKePersen', prompt: pec(n, d) + ' = __%', say: n + ' per ' + d + ' sama dengan berapa persen?', visual: null, answer: ans,
    choices: susun(ans, [
      { v: d, why: 'Itu penyebutnya. Persen artinya per seratus: ubah dulu penyebutnya menjadi 100.' },
      { v: n * 10 !== ans ? n * 10 : null, why: 'Penyebutnya bukan 10, jadi tidak cukup dikali 10.' },
      { v: 100 - ans, why: 'Itu bagian sisanya. Kita mencari bagian ' + pec(n, d) + '.' },
      { v: n, why: 'Itu pembilangnya. Ubah dulu pecahannya menjadi perseratus.' },
    ], 4, { max: 100, fmt: persenF }),
    hints: ['Persen artinya per seratus. Ubah ' + pec(n, d) + ' menjadi pecahan berpenyebut 100.', 'Penyebut ' + d + ' dikali berapa supaya menjadi 100?',
      'Lihat petak 100 kotak: ' + pec(n, d) + ' bagiannya diwarnai.', (n === 1 ? 'Bagi 100 dengan ' + d + ' untuk mencari pengalinya. Kalikan pembilang dengan bilangan itu juga.' : 'Penyebut ' + d + ' dikali ' + 100 / d + ' menjadi 100. Kalikan pembilang ' + n + ' dengan ' + 100 / d + ' juga.'),
      contohLain(() => 'Contoh: 3/5 = 60/100 = 60%, karena 5 × 20 = 100 dan 3 × 20 = 60.')],
    hintVisual: { type: 'persen', n: ans, per: 100 },
  };
}

// Tambahan: bilangan negatif
const derajat = (v: Nilai) => fmtN(Number(v)) + ' °C';
function genB2N(): Soal {
  const r = Math.random();
  if (r < 0.3) {
    const suhu = Math.random() < 0.8 ? -ri(1, 9) : ri(1, 9);
    return {
      node: 'b2n', kind: 'termo', prompt: 'Berapa suhu yang ditunjukkan termometer ini?', visual: { type: 'termo', suhu, lo: -10, hi: 10 }, answer: suhu,
      choices: susun(suhu, [
        { v: -suhu, why: suhu < 0 ? 'Cairannya di bawah 0, jadi suhunya negatif. Jangan lupa tanda minus.' : 'Cairannya di atas 0, jadi suhunya positif.' },
        { v: suhu - 1, why: 'Hampir! Hitung lagi garisnya dari 0.' },
        { v: suhu + 1, why: 'Hampir! Hitung lagi garisnya dari 0.' },
        { v: suhu - 2, why: 'Hitung lagi garisnya dari 0, satu garis bernilai 1 derajat.' },
      ], 4, { min: -20, max: 20, fmt: derajat }),
      hints: ['Termometer punya angka 0 di tengah. Di bawah 0 adalah suhu negatif.', 'Apakah ujung cairan merah di atas atau di bawah 0? Satu garis kecil bernilai 1 derajat.',
        'Lihat termometer yang diberi nomor setiap garis.', 'Mulai dari 0, hitung garisnya satu per satu sampai ujung cairan merah. Kalau turun dari 0, beri tanda minus.',
        contohLain(() => 'Contoh: kalau ujung cairan 3 garis di bawah 0, suhunya −3 °C, dibaca minus tiga derajat Celsius.')],
      hintVisual: { type: 'termo', suhu, lo: -10, hi: 10, bantu: true },
    };
  }
  if (r < 0.55) {
    const d = pick([1, 2, 3, 5]), s = ri(d, 3 * d), seq = [s, s - d, s - 2 * d, s - 3 * d], ans = s - 4 * d;
    return {
      node: 'b2n', kind: 'hitungMundur', prompt: seq.map(fmtN).join(', ') + ', __', visual: null, answer: ans,
      choices: susun(ans, [
        { v: -ans, why: 'Tandanya terbalik. Kalau terus turun melewati 0, bilangannya negatif.' },
        { v: ans + d, why: 'Itu bilangan terakhir yang sudah tertulis. Lanjutkan satu langkah lagi.' },
        { v: ans - d, why: 'Kelewatan satu langkah.' },
        { v: 0, why: 'Hitungannya tidak berhenti di 0. Terus turun ke bawah 0.' },
        { v: ans + 1, why: 'Hampir! Lompatannya ' + d + ' setiap langkah.' },
      ], 4, { min: -40, max: 40, fmt: fmtV }),
      hints: ['Polanya turun dengan lompatan sama besar.', 'Turun berapa setiap langkah? Apa yang terjadi saat melewati 0?',
        'Lihat garis bilangan: bilangan di kiri 0 adalah bilangan negatif.', 'Dari ' + fmtN(seq[3]) + ', turun ' + d + ' lagi. Pakai garis bilangan untuk melewati 0.',
        contohLain(() => 'Contoh: 4, 2, 0, −2, lalu −4, karena turun 2 setiap langkah.')],
      hintVisual: { type: 'garisN', lo: -12, hi: 12, step: 1, label: 2, tanda: seq },
    };
  }
  if (r < 0.8) {
    const a = ri(1, 6), b = ri(a + 1, a + 8), ans = a - b;
    return {
      node: 'b2n', kind: 'suhuTurun', prompt: 'Suhu siang hari di puncak gunung ' + a + ' °C. Malam hari suhunya turun ' + b + ' derajat. Berapa suhu malam hari?', visual: null, answer: ans,
      choices: susun(ans, [
        { v: b - a, why: 'Suhunya turun melewati 0, jadi hasilnya negatif.' },
        { v: a + b, why: 'Suhunya turun, bukan naik.' },
        { v: ans - 1, why: 'Hampir! Hitung lagi langkah di bawah 0.' },
        { v: ans + 1, why: 'Hampir! Hitung lagi langkah di bawah 0.' },
      ], 4, { min: -20, max: 20, fmt: derajat }),
      hints: ['Suhu turun berarti kita bergerak ke bawah di termometer.', 'Dari ' + a + ' °C, turun berapa sampai 0? Sisanya turun di bawah 0.',
        'Lihat termometer: mulai dari ' + a + ' °C.', 'Turun ' + a + ' derajat dulu sampai 0. Sisa turunnya ' + (b - a) + ' derajat lagi, di bawah 0.',
        contohLain(() => 'Contoh: dari 2 °C turun 5 derajat. Turun 2 sampai 0, lalu 3 lagi, jadi −3 °C.')],
      hintVisual: { type: 'termo', suhu: a, lo: -10, hi: 10, bantu: true },
    };
  }
  const dingin = Math.random() < 0.6;
  const [x, y] = shuffle(Array.from({ length: 12 }, (_, i) => i - 10).filter((v) => v !== 0)).slice(0, 2);
  const ans = dingin ? Math.min(x, y) : Math.max(x, y), lain = ans === x ? y : x;
  return {
    node: 'b2n', kind: dingin ? 'lebihDingin' : 'lebihHangat', prompt: 'Mana yang lebih ' + (dingin ? 'dingin' : 'hangat') + ': ' + derajat(x) + ' atau ' + derajat(y) + '?', visual: null, answer: ans,
    choices: susun(ans, [{ v: lain, why: 'Pada bilangan negatif, angka yang tampak lebih besar justru lebih jauh di bawah 0. Lihat termometer.' }], 2, { min: -20, max: 20, fmt: derajat }),
    hints: ['Suhu yang lebih ' + (dingin ? 'dingin' : 'hangat') + ' letaknya lebih ' + (dingin ? 'bawah' : 'atas') + ' di termometer.', 'Bayangkan kedua suhu di termometer. Mana yang lebih jauh di bawah 0?',
      'Lihat garis bilangan: makin ke kiri, makin kecil dan makin dingin.', 'Bilangan negatif makin kecil kalau angkanya makin jauh dari 0. Bandingkan letak keduanya di garis bilangan.',
      contohLain(() => 'Contoh: −8 °C lebih dingin daripada −2 °C, karena −8 lebih jauh di bawah 0.')],
    hintVisual: { type: 'garisN', lo: -10, hi: 2, step: 1, label: 2, tanda: [x, y] },
  };
}

// =====================================================================
// Zona Aljabar
// =====================================================================
function salahMisteri(ans: number, besar: number, kecil: number): Calon[] {
  return [
    { v: besar + kecil <= 200 ? besar + kecil : null, why: 'Kedua bilangan dijumlahkan. Periksa lagi: apakah kedua sisi tanda = menjadi sama?' },
    { v: ans + 10, why: 'Hampir! Periksa lagi puluhannya. Masukkan jawabanmu ke kalimat untuk mengecek.' },
    { v: ans - 10 >= 0 ? ans - 10 : null, why: 'Hampir! Periksa lagi puluhannya. Masukkan jawabanmu ke kalimat untuk mengecek.' },
    { v: ans + 1, why: 'Hampir! Selisih satu. Cek dengan memasukkan jawabanmu ke kalimat.' },
    { v: ans - 1 >= 0 ? ans - 1 : null, why: 'Hampir! Selisih satu. Cek dengan memasukkan jawabanmu ke kalimat.' },
  ];
}
// A21: nilai yang belum diketahui pada penjumlahan
function genA21(): Soal {
  const a = ri(12, 75), x = ri(6, 100 - a), c = a + x, r = Math.random();
  const kind = r < 0.4 ? 'tambahKanan' : r < 0.75 ? 'tambahKiri' : 'samaKiri';
  const prompt = kind === 'tambahKanan' ? a + ' + __ = ' + c : kind === 'tambahKiri' ? '__ + ' + a + ' = ' + c : c + ' = ' + a + ' + __';
  const m = salahMisteri(x, c, a);
  m.push({ v: c, why: 'Itu hasil penjumlahannya. Kita mencari bilangan yang ditambahkan ke ' + a + '.' });
  return {
    node: 'a21', kind, prompt, visual: { type: 'model', total: c, bagian: kind === 'tambahKiri' ? [null, a] : [a, null] }, answer: x,
    choices: susun(x, m, 4, { max: 200 }),
    hints: ['Kotak kosong adalah bilangan yang belum diketahui. Kedua sisi tanda = harus sama besar.', 'Berapa yang perlu ditambahkan ke ' + a + ' supaya menjadi ' + c + '?',
      'Lihat model batang: seluruh batang ' + c + ', satu bagian ' + a + ', dan bagian lain belum diketahui.', 'Bagian yang belum diketahui = ' + c + ' − ' + a + '. Hitung pengurangannya, atau hitung maju dari ' + a + ' ke ' + c + '.',
      contohLain(() => 'Contoh: 45 + __ = 62. Dari 45 ke 50 ada 5, dari 50 ke 62 ada 12. Jadi 5 + 12 = 17.')],
    hintVisual: { type: 'garisN', lo: Math.floor(a / 10) * 10, hi: Math.ceil(c / 10) * 10 + (c % 10 === 0 ? 0 : 0), step: 1, label: 10, tanda: [a, c] },
  };
}
// A22: nilai yang belum diketahui pada pengurangan
function genA22(): Soal {
  const r = Math.random();
  if (r < 0.65) {
    const kiri = r < 0.33, b = ri(8, 45), c = ri(6, 100 - b), a = b + c;
    const ans = kiri ? a : b;
    const m = kiri ? salahMisteri(ans, b, c) : salahMisteri(ans, a, c);
    if (kiri) m[0] = { v: c - b > 0 ? c - b : b - c, why: 'Kita mencari bilangan awal sebelum dikurangi ' + b + ', jadi hasilnya lebih besar dari ' + c + '.' };
    else m.push({ v: a + c <= 200 ? a + c : null, why: 'Kalau ' + a + ' dikurangi bilangan itu, hasilnya ' + c + '. Jadi bilangannya lebih kecil dari ' + a + '.' });
    return {
      node: 'a22', kind: kiri ? 'kurangKiri' : 'kurangKanan', prompt: kiri ? '__ − ' + b + ' = ' + c : a + ' − __ = ' + c, visual: { type: 'model', total: kiri ? null : a, bagian: kiri ? [b, c] : [null, c] }, answer: ans,
      choices: susun(ans, m, 4, { max: 200 }),
      hints: [kiri ? 'Ada bilangan awal yang dikurangi ' + b + ', sisanya ' + c + '.' : a + ' dikurangi suatu bilangan, sisanya ' + c + '.',
        kiri ? 'Kalau sisanya ' + c + ' dan yang diambil ' + b + ', berapa bilangan awalnya?' : 'Berapa yang diambil dari ' + a + ' supaya tersisa ' + c + '?',
        'Lihat model batang: seluruh batang adalah bilangan awal, dibagi menjadi bagian yang diambil dan sisanya.',
        kiri ? 'Bilangan awal = bagian yang diambil + sisanya: ' + b + ' + ' + c + '. Hitung penjumlahannya.' : 'Bagian yang diambil = ' + a + ' − ' + c + '. Hitung pengurangannya.',
        contohLain(() => kiri ? 'Contoh: __ − 18 = 27. Bilangan awal = 18 + 27 = 45. Cek: 45 − 18 = 27.' : 'Contoh: 80 − __ = 35. Yang diambil = 80 − 35 = 45. Cek: 80 − 45 = 35.')],
      hintVisual: { type: 'model', total: kiri ? null : a, bagian: kiri ? [b, c] : [null, c] },
    };
  }
  const nama = pick(NAMA_ANAK), benda = pick(['kelereng', 'stiker', 'kartu', 'manik-manik']);
  const b = ri(8, 40), c = ri(6, 100 - b), ans = b + c;
  const m = salahMisteri(ans, b, c);
  m[0] = { v: Math.abs(c - b) || null, why: nama + ' sudah memberikan sebagian, jadi mula-mula ' + benda + 'nya lebih banyak dari sisanya.' };
  return {
    node: 'a22', kind: 'ceritaMisteri', prompt: nama + ' punya beberapa ' + benda + '. Ia memberikan ' + b + ' ' + benda + ' kepada temannya. Sekarang sisanya ' + c + '. Berapa ' + benda + ' ' + nama + ' mula-mula?', visual: null, answer: ans,
    choices: susun(ans, m, 4, { max: 200 }),
    hints: ['Kalimatnya: __ − ' + b + ' = ' + c + '. Kotak kosong adalah banyak ' + benda + ' mula-mula.', 'Kalau ' + benda + ' yang diberikan dikembalikan, berapa jumlahnya?',
      'Lihat model batang: seluruh batang adalah ' + benda + ' mula-mula, terdiri dari yang diberikan dan sisanya.', 'Jumlahkan yang diberikan dan sisanya: ' + b + ' + ' + c + '.',
      contohLain(() => 'Contoh: Ayu memberi 15 stiker dan sisanya 38. Mula-mula 15 + 38 = 53 stiker.')],
    hintVisual: { type: 'model', total: null, bagian: [b, c] },
  };
}
// A23: pola bilangan naik dan turun
function genA23(): Soal {
  const naik = Math.random() < 0.55, d = ri(2, 12), r = Math.random();
  const s = naik ? ri(1, 100 - 5 * d) : ri(5 * d + 1, 100);
  const seq = Array.from({ length: 5 }, (_, i) => s + (naik ? 1 : -1) * d * i);
  const aturan = (naik ? 'tambah ' : 'kurang ') + d;
  const garis = { type: 'garisN' as const, lo: Math.floor(Math.min(...seq) / 10) * 10, hi: Math.ceil(Math.max(...seq) / 10) * 10, step: 1, label: 10, tanda: seq.slice(0, 3) };
  if (r < 0.25) {
    const salah = [(naik ? 'kurang ' : 'tambah ') + d, (naik ? 'tambah ' : 'kurang ') + (d + 1), (naik ? 'tambah ' : 'kurang ') + (d - 1 || d + 2), 'kali 2'];
    return {
      node: 'a23', kind: 'aturanPola', prompt: 'Apa aturan pola ' + seq.slice(0, 4).join(', ') + '?', visual: null, answer: aturan,
      choices: susunP({ v: aturan, why: null }, shuffle(salah.slice(0, 3)).map((x) => ({ v: x, why: x === 'kali 2' ? 'Coba cek: bilangan pertama dikali 2 tidak menjadi bilangan kedua.' : 'Cek dengan dua bilangan pertama: ' + seq[0] + ' dan ' + seq[1] + '. Naik atau turun, dan berapa?' }))),
      hints: ['Aturan pola adalah cara mendapatkan bilangan berikutnya dari bilangan sebelumnya.', 'Dari ' + seq[0] + ' ke ' + seq[1] + ', bilangannya naik atau turun? Berapa?',
        'Lihat lompatan di garis bilangan.', 'Hitung selisih ' + seq[0] + ' dan ' + seq[1] + ', lalu cek apakah selisih ' + seq[1] + ' dan ' + seq[2] + ' sama.',
        contohLain(() => 'Contoh: 85, 78, 71, 64. Setiap langkah turun 7, jadi aturannya kurang 7.')],
      hintVisual: garis,
    };
  }
  const tengah = r < 0.5, idx = tengah ? ri(1, 3) : 4, ans = seq[idx];
  const tampil = seq.map((v, i) => (i === idx ? '__' : String(v)));
  return {
    node: 'a23', kind: tengah ? 'polaTengah' : naik ? 'polaNaik' : 'polaTurun', prompt: tampil.join(', '), say: tampil.join(', ').replace('__', 'titik-titik') + '. Bilangan berapa yang hilang?', visual: null, answer: ans,
    choices: susun(ans, [
      { v: naik ? ans + 1 : ans - 1, why: 'Lompatannya bukan 1. Hitung selisih dua bilangan yang berdekatan.' },
      { v: naik ? ans - d + 1 : ans + d - 1, why: 'Hampir! Lompatannya ' + d + '. Hitung lagi.' },
      { v: naik ? ans + d : ans - d, why: 'Kelewatan satu langkah.' },
      { v: naik ? ans - 2 * d : ans + 2 * d, why: 'Pola ' + (naik ? 'naik' : 'turun') + ', jadi bilangan berikutnya lebih ' + (naik ? 'besar' : 'kecil') + '.' },
    ], 4, { max: 200 }),
    hints: ['Cari aturan polanya dulu: naik atau turun, dan berapa setiap langkah?', 'Hitung selisih dua bilangan yang berdekatan dan sudah tertulis.',
      'Lihat lompatan di garis bilangan. Setiap lompatan sama panjang.', 'Aturannya ' + aturan + '. Pakai aturan itu dari bilangan sebelum kotak kosong' + (tengah ? ', lalu cek dengan bilangan sesudahnya' : '') + '.',
      contohLain(() => 'Contoh: 35, 42, 49, 56, lalu 63, karena aturannya tambah 7.')],
    hintVisual: garis,
  };
}
// A24: pola gambar yang berkembang
export const tumbuhN = (a: number, b: number, k: number) => a + b * (k - 1);
function genA24(): Soal {
  const a = ri(1, 4), b = ri(2, 4), r = Math.random();
  const vis: Visual = { type: 'tumbuh', a, b, tahap: [1, 2, 3] }, bantu: Visual = { type: 'tumbuh', a, b, tahap: [1, 2, 3], bantu: true };
  const h0 = 'Lihat bagaimana gambarnya berubah dari tahap 1 ke tahap 2, lalu ke tahap 3.';
  if (r < 0.3) {
    return {
      node: 'a24', kind: 'tumbuhTambah', prompt: 'Setiap tahap, bertambah berapa lingkaran?', visual: vis, answer: b,
      choices: susun(b, [{ v: a !== b ? a : null, why: 'Itu banyak lingkaran di tahap 1. Kita mencari tambahannya setiap tahap.' }, { v: tumbuhN(a, b, 3), why: 'Itu banyak lingkaran di tahap 3.' }, { v: tumbuhN(a, b, 2), why: 'Itu banyak lingkaran di tahap 2.' }, { v: b + 1, why: 'Hitung lagi lingkaran baru di setiap tahap.' }], 4),
      hints: [h0, 'Hitung lingkaran di tahap 1 dan tahap 2. Berapa selisihnya?', 'Lihat warna: lingkaran baru di setiap tahap diberi warna lain.',
        'Tahap 1 punya ' + a + ' lingkaran dan tahap 2 punya ' + tumbuhN(a, b, 2) + ' lingkaran. Hitung selisihnya, lalu cek dengan tahap 3.',
        contohLain(() => 'Contoh: 2, 5, 8 lingkaran. Setiap tahap bertambah 3.')],
      hintVisual: bantu,
    };
  }
  if (r < 0.75) {
    const k = r < 0.5 ? 4 : ri(5, 6), ans = tumbuhN(a, b, k);
    return {
      node: 'a24', kind: k === 4 ? 'tumbuhNext' : 'tumbuhJauh', prompt: 'Berapa lingkaran pada tahap ' + k + '?', visual: vis, answer: ans,
      choices: susun(ans, [
        { v: tumbuhN(a, b, 3) + 1, why: 'Setiap tahap bertambah lebih dari 1. Hitung lagi tambahannya.' },
        { v: tumbuhN(a, b, 3) * 2 !== ans ? tumbuhN(a, b, 3) * 2 : null, why: 'Polanya bukan dikali 2. Lihat berapa yang bertambah setiap tahap.' },
        { v: ans - b, why: 'Itu banyak lingkaran di tahap ' + (k - 1) + '.' },
        { v: ans + b, why: 'Kelewatan satu tahap.' },
        { v: a * k !== ans ? a * k : null, why: 'Tahap 1 dikali ' + k + '? Coba lihat lagi berapa yang bertambah setiap tahap.' },
      ], 4, { max: 100 }),
      hints: [h0, 'Berapa lingkaran yang bertambah setiap tahap? Apakah selalu sama?', 'Lihat warna: lingkaran baru di setiap tahap diberi warna lain.',
        'Tahap 3 punya ' + tumbuhN(a, b, 3) + ' lingkaran. Setiap tahap bertambah ' + b + '. Lanjutkan sampai tahap ' + k + '.',
        contohLain(() => 'Contoh: 1, 4, 7 lingkaran. Bertambah 3 setiap tahap, jadi tahap 4 punya 10 dan tahap 5 punya 13.')],
      hintVisual: bantu,
    };
  }
  const k = ri(4, 7), N = tumbuhN(a, b, k);
  return {
    node: 'a24', kind: 'tumbuhTahap', prompt: 'Pada tahap ke berapa ada ' + N + ' lingkaran?', visual: vis, answer: k,
    choices: susun(k, [{ v: k + 1, why: 'Hitung lagi. Tambahkan ' + b + ' lingkaran untuk setiap tahap.' }, { v: k - 1, why: 'Belum sampai. Tambahkan ' + b + ' lingkaran lagi.' }, { v: Math.round(N / b), why: N + ' dibagi tambahan setiap tahap belum memperhitungkan lingkaran di tahap 1.' }, { v: N, why: 'Itu banyak lingkarannya. Kita mencari nomor tahapnya.' }], 4, { max: 100 }),
    hints: [h0, 'Berapa lingkaran yang bertambah setiap tahap?', 'Lihat warna: lingkaran baru di setiap tahap diberi warna lain.',
      'Mulai dari tahap 3 dengan ' + tumbuhN(a, b, 3) + ' lingkaran. Tambahkan ' + b + ' sambil menghitung tahapnya sampai ' + N + ' lingkaran.',
      contohLain(() => 'Contoh: 2, 4, 6 lingkaran. Tahap 4 punya 8 dan tahap 5 punya 10, jadi 10 lingkaran ada di tahap 5.')],
    hintVisual: bantu,
  };
}
// Tambahan: pola bilangan persegi
function genA2K(): Soal {
  const r = Math.random();
  if (r < 0.35) {
    const k = ri(4, 5), tahap = Array.from({ length: k - 1 }, (_, i) => i + 1), ans = k * k, sebelum = (k - 1) ** 2;
    return {
      node: 'a2k', kind: 'persegiNext', prompt: 'Titik-titik disusun menjadi persegi. Berapa titik pada tahap ' + k + '?', visual: { type: 'persegiTitik', tahap }, answer: ans,
      choices: susun(ans, [
        { v: sebelum + (sebelum - (k - 2) ** 2), why: 'Tambahannya tidak sama setiap tahap. Tahap ' + k + ' adalah persegi ' + k + ' × ' + k + '.' },
        { v: k * 2, why: k + ' × 2 belum tepat. Persegi tahap ' + k + ' punya ' + k + ' baris dan ' + k + ' kolom.' },
        { v: ans + 1, why: 'Hampir! Hitung baris dan kolomnya.' },
        { v: ans - 1, why: 'Hampir! Hitung baris dan kolomnya.' },
        { v: sebelum, why: 'Itu tahap ' + (k - 1) + '.' },
      ], 4, { max: 100 }),
      hints: ['Setiap tahap adalah persegi: banyak baris sama dengan banyak kolom.', 'Tahap 1 adalah 1 × 1, tahap 2 adalah 2 × 2. Tahap ' + k + ' berapa × berapa?',
        'Lihat persegi titik dengan nomor baris dan kolom.', 'Tahap ' + k + ' punya ' + k + ' baris, setiap baris ' + k + ' titik. Kalikan.',
        contohLain(() => 'Contoh: tahap 6 adalah persegi 6 × 6 = 36 titik.')],
      hintVisual: { type: 'persegiTitik', tahap: [...tahap], bantu: true },
    };
  }
  if (r < 0.7) {
    const k0 = ri(1, 5), seq = [k0, k0 + 1, k0 + 2, k0 + 3].map((x) => x * x), ans = (k0 + 4) ** 2;
    return {
      node: 'a2k', kind: 'barisPersegi', prompt: seq.join(', ') + ', __', visual: null, answer: ans,
      choices: susun(ans, [
        { v: seq[3] + (seq[3] - seq[2]), why: 'Selisihnya bertambah 2 setiap langkah, tidak tetap. Ini bilangan persegi.' },
        { v: ans + 1, why: 'Hampir! Bilangan persegi adalah bilangan dikali dirinya sendiri.' },
        { v: (k0 + 4) * 2, why: (k0 + 4) + ' × 2 belum tepat. Bilangan persegi adalah ' + (k0 + 4) + ' × ' + (k0 + 4) + '.' },
        { v: (k0 + 5) ** 2, why: 'Kelewatan satu langkah.' },
      ], 4, { max: 200 }),
      hints: ['Ini bilangan persegi: 1 × 1, 2 × 2, 3 × 3, dan seterusnya.', 'Bilangan ' + seq[0] + ' adalah ' + k0 + ' × ' + k0 + '. Bilangan berikutnya ' + (k0 + 1) + ' × ' + (k0 + 1) + '. Lanjutkan.',
        'Lihat selisihnya: ' + (seq[1] - seq[0]) + ', ' + (seq[2] - seq[1]) + ', ' + (seq[3] - seq[2]) + '. Selisihnya bertambah 2.', 'Bilangan terakhir ' + seq[3] + ' adalah ' + (k0 + 3) + ' × ' + (k0 + 3) + '. Bilangan berikutnya adalah ' + (k0 + 4) + ' × ' + (k0 + 4) + '.',
        contohLain(() => 'Contoh: 16, 25, 36, 49, lalu 64, karena 8 × 8 = 64.')],
      hintVisual: { type: 'persegiTitik', tahap: [k0, k0 + 1, k0 + 2].filter((x) => x <= 6) },
    };
  }
  const k = ri(2, 10), ans = k * k;
  const bukan = shuffle([ans + 1, ans - 1, ans + 2, k * (k + 1), 2 * k * 2 === ans ? ans + 3 : 2 * k * 2].filter((x) => x > 1 && Math.round(Math.sqrt(x)) ** 2 !== x));
  return {
    node: 'a2k', kind: 'manaPersegi', prompt: 'Mana yang merupakan bilangan persegi?', visual: null, answer: ans,
    choices: susun(ans, bukan.map((x) => ({ v: x, why: x + ' tidak bisa disusun menjadi persegi titik yang penuh. Tidak ada bilangan yang dikali dirinya sendiri hasilnya ' + x + '.' })), 4, { max: 200 }),
    hints: ['Bilangan persegi adalah hasil suatu bilangan dikali dirinya sendiri, seperti 3 × 3.', 'Sebut bilangan persegi: 1 × 1, 2 × 2, 3 × 3, dan seterusnya. Mana yang muncul di pilihan?',
      'Lihat persegi-persegi titik: setiap persegi punya baris dan kolom sama banyak.', 'Untuk setiap pilihan, cari bilangan yang dikali dirinya sendiri hasilnya pilihan itu.',
      contohLain(() => 'Contoh: 49 bilangan persegi karena 7 × 7 = 49, tetapi 50 bukan.')],
    hintVisual: { type: 'persegiTitik', tahap: [1, 2, 3, 4] },
  };
}

// =====================================================================
// Zona Pengukuran
// =====================================================================
export const BENDA_PENGGARIS = ['pensil', 'krayon', 'pita', 'sedotan', 'penghapus'];
const cm = (v: Nilai) => fmtN(Number(v)) + ' cm';
export const KIRA_PANJANG: [string, number, string][] = [['Panjang pensil baru', 18, 'cm'], ['Tinggi pintu kelas', 2, 'm'], ['Panjang buku tulis', 21, 'cm'], ['Panjang ruang kelas', 8, 'm'],
  ['Lebar penghapus', 3, 'cm'], ['Tinggi pohon kelapa', 15, 'm'], ['Panjang jari kelingking', 5, 'cm'], ['Panjang kolam renang', 25, 'm'], ['Panjang sendok makan', 16, 'cm'], ['Panjang bus', 12, 'm']];
export const KIRA_BERAT: [string, number, string][] = [['Seekor kucing', 4, 'kg'], ['Sebuah apel', 200, 'g'], ['Sebuah semangka', 3, 'kg'], ['Sebutir telur', 60, 'g'],
  ['Sekarung beras', 25, 'kg'], ['Sebuah pensil', 8, 'g'], ['Sebuah sepeda anak', 10, 'kg'], ['Sebuah buku tulis', 120, 'g']];
function genU21(): Soal {
  const r = Math.random(), id = pick(BENDA_PENGGARIS);
  if (r < 0.3) {
    const L = ri(3, 14);
    return {
      node: 'u21', kind: 'penggaris0', prompt: 'Berapa sentimeter panjang ' + id + ' ini?', visual: { type: 'penggaris', benda: [{ id, dari: 0, ke: L }], maks: 15 }, answer: L,
      choices: susun(L, [{ v: L + 1, why: 'Yang dihitung adalah jarak antar garis, bukan banyak garisnya.' }, { v: L - 1, why: 'Hampir! Lihat lagi angka di ujung ' + id + '.' }, { v: L * 10 <= 150 ? L * 10 : null, why: 'Satuannya sentimeter. Baca angka besar di penggaris.' }, { v: L + 2, why: 'Lihat lagi ujung kanan ' + id + '.' }], 4, { max: 150, fmt: cm }),
      hints: ['Ujung kiri ' + id + ' tepat di angka 0 penggaris.', 'Lihat angka di penggaris tepat di ujung kanan ' + id + '.',
        'Lihat penggaris dengan garis bantu di kedua ujung ' + id + '.', 'Karena dimulai dari 0, panjangnya sama dengan angka di ujung kanan. Telusuri garis bantu kanan ke bawah sampai angka penggaris.',
        contohLain(() => 'Contoh: kalau ujung kanan pensil di angka 9, panjang pensil 9 cm.')],
      hintVisual: { type: 'penggaris', benda: [{ id, dari: 0, ke: L }], maks: 15, bantu: true },
    };
  }
  if (r < 0.55) {
    const s = ri(1, 5), e = ri(s + 3, 15), L = e - s;
    return {
      node: 'u21', kind: 'penggarisGeser', prompt: 'Berapa sentimeter panjang ' + id + ' ini?', visual: { type: 'penggaris', benda: [{ id, dari: s, ke: e }], maks: 15 }, answer: L,
      choices: susun(L, [{ v: e, why: id + ' tidak dimulai dari 0, jadi angka ujung kanan bukan panjangnya.' }, { v: e + s <= 30 ? e + s : null, why: 'Kedua angka ujung dijumlahkan. Panjang adalah selisih kedua ujung.' }, { v: L + 1, why: 'Hampir! Hitung jarak antar garis, bukan banyak garisnya.' }, { v: L - 1, why: 'Hampir! Hitung lagi dari ujung kiri ke ujung kanan.' }], 4, { max: 150, fmt: cm }),
      hints: ['Hati-hati: ujung kiri ' + id + ' tidak di angka 0.', 'Lihat angka di ujung kiri dan di ujung kanan ' + id + '.',
        'Lihat penggaris dengan garis bantu di kedua ujung ' + id + '.', 'Ujung kiri di ' + s + ' dan ujung kanan di ' + e + '. Hitung lompatan sentimeter dari ' + s + ' ke ' + e + ', atau kurangi ' + e + ' − ' + s + '.',
        contohLain(() => 'Contoh: krayon dari angka 3 sampai angka 10 panjangnya 10 − 3 = 7 cm.')],
      hintVisual: { type: 'penggaris', benda: [{ id, dari: s, ke: e }], maks: 15, bantu: true },
    };
  }
  if (r < 0.78) {
    const [x, y] = shuffle(BENDA_PENGGARIS).slice(0, 2), lx = ri(6, 15);
    let ly = ri(2, lx - 2);
    if (ly === lx) ly--;
    const ans = lx - ly;
    return {
      node: 'u21', kind: 'bedaPanjang', prompt: 'Berapa sentimeter ' + x + ' lebih panjang daripada ' + y + '?', visual: { type: 'penggaris', benda: [{ id: x, dari: 0, ke: lx }, { id: y, dari: 0, ke: ly }], maks: 15 }, answer: ans,
      choices: susun(ans, [{ v: lx + ly, why: 'Itu jumlah panjang keduanya. Kita mencari selisihnya.' }, { v: lx, why: 'Itu panjang ' + x + '. Kita mencari kelebihannya dari ' + y + '.' }, { v: ly, why: 'Itu panjang ' + y + '.' }, { v: ans + 1, why: 'Hampir! Hitung lagi selisihnya.' }], 4, { max: 150, fmt: cm }),
      hints: ['Ukur dulu panjang ' + x + ' dan panjang ' + y + '. Keduanya mulai dari 0.', 'Lebih panjang berapa artinya selisih kedua panjang.',
        'Lihat garis bantu di ujung kedua benda.', 'Panjang ' + x + ' ' + lx + ' cm dan ' + y + ' ' + ly + ' cm. Hitung ' + lx + ' − ' + ly + '.',
        contohLain(() => 'Contoh: pita 12 cm dan sedotan 8 cm. Pita lebih panjang 12 − 8 = 4 cm.')],
      hintVisual: { type: 'penggaris', benda: [{ id: x, dari: 0, ke: lx }, { id: y, dari: 0, ke: ly }], maks: 15, bantu: true },
    };
  }
  const [nama, n, sat] = pick(KIRA_PANJANG);
  return {
    node: 'u21', kind: 'kiraPanjang', prompt: nama + ' kira-kira ' + n + ' …', say: nama + ' kira-kira ' + n + ', sentimeter atau meter?', visual: null, answer: sat,
    choices: susunP({ v: sat, label: sat === 'cm' ? 'sentimeter (cm)' : 'meter (m)', why: null }, [sat === 'cm' ? { v: 'm', label: 'meter (m)', why: 'Satu meter kira-kira satu langkah besar orang dewasa. ' + n + ' meter terlalu panjang untuk benda ini.' } : { v: 'cm', label: 'sentimeter (cm)', why: 'Satu sentimeter kira-kira selebar jari kelingking. ' + n + ' sentimeter terlalu pendek untuk benda ini.' }], 2),
    hints: ['Bayangkan benda itu di depanmu. Panjang atau pendek?', 'Satu sentimeter kira-kira selebar jari kelingking. Satu meter kira-kira satu langkah besar orang dewasa.',
      'Lihat pita meter: 1 meter sama dengan 100 sentimeter.', 'Bayangkan ' + n + ' jari kelingking berjajar, lalu bayangkan ' + n + ' langkah besar. Mana yang cocok dengan benda ini?',
      contohLain(() => 'Contoh: panjang penggaris kira-kira 30 cm, sedangkan tinggi tiang bendera kira-kira 7 m.')],
    hintVisual: { type: 'meteran', cm: 100, bantu: true },
  };
}
// U22: hubungan sentimeter dan meter
const fmtMCm = (total: number) => { const m = Math.floor(total / 100), c = total % 100; return (m ? m + ' m' : '') + (m && c ? ' ' : '') + (c ? c + ' cm' : ''); };
function genU22(): Soal {
  const r = Math.random();
  if (r < 0.25) {
    const x = ri(2, 9), ans = 100 * x;
    return {
      node: 'u22', kind: 'mKeCm', prompt: x + ' m = __ cm', say: x + ' meter sama dengan berapa sentimeter?', visual: null, answer: ans,
      choices: susun(ans, [{ v: 10 * x, why: '1 meter sama dengan 100 sentimeter, bukan 10.' }, { v: 1000 * x, why: '1 meter sama dengan 100 sentimeter, bukan 1.000.' }, { v: x, why: 'Satuannya berubah, jadi bilangannya juga berubah. 1 m = 100 cm.' }, { v: ans + 100, why: 'Kelebihan 1 meter.' }], 4, { max: 10000, fmt: fmtV }),
      hints: ['Kita mengubah meter menjadi sentimeter.', 'Ingat: 1 m = 100 cm. Berapa cm untuk ' + x + ' meter?', 'Lihat pita meter: setiap meter berisi 100 sentimeter.', 'Kalikan ' + x + ' dengan 100.', contohLain(() => 'Contoh: 4 m = 400 cm.')],
      hintVisual: { type: 'meteran', cm: ans, bantu: true },
    };
  }
  if (r < 0.55) {
    const x = ri(1, 6), y = Math.random() < 0.3 ? ri(1, 9) : ri(11, 95), ans = 100 * x + y;
    return {
      node: 'u22', kind: 'campurKeCm', prompt: x + ' m ' + y + ' cm = __ cm', say: x + ' meter ' + y + ' sentimeter sama dengan berapa sentimeter?', visual: null, answer: ans,
      choices: susun(ans, [{ v: Number('' + x + y) !== ans ? Number('' + x + y) : null, why: 'Angka meter dan sentimeter tidak bisa langsung disambung. Ubah dulu ' + x + ' m menjadi sentimeter.' }, { v: x + y, why: 'Meter dan sentimeter tidak bisa langsung dijumlahkan. Ubah dulu meternya menjadi sentimeter.' }, { v: 10 * x + y, why: '1 m sama dengan 100 cm, bukan 10 cm.' }, { v: ans + 100, why: 'Kelebihan 1 meter.' }], 4, { max: 10000, fmt: fmtV }),
      hints: ['Ubah meternya dulu menjadi sentimeter, lalu tambahkan sentimeternya.', x + ' m sama dengan berapa cm?', 'Lihat pita meter: bagian meter dan bagian sentimeter.', x + ' m = ' + 100 * x + ' cm. Tambahkan ' + y + ' cm.', contohLain(() => 'Contoh: 2 m 5 cm = 200 cm + 5 cm = 205 cm.')],
      hintVisual: { type: 'meteran', cm: ans, bantu: true },
    };
  }
  if (r < 0.78) {
    const k = ri(2, 9), z = 100 * k;
    return {
      node: 'u22', kind: 'cmKeM', prompt: fmtN(z) + ' cm = __ m', say: z + ' sentimeter sama dengan berapa meter?', visual: null, answer: k,
      choices: susun(k, [{ v: 10 * k, why: 'Setiap 100 cm menjadi 1 meter, bukan setiap 10 cm.' }, { v: z, why: 'Satuannya berubah dari cm ke m, jadi bilangannya juga berubah.' }, { v: k + 1, why: 'Hitung lagi: berapa kali 100 cm?' }], 4, { max: 10000, fmt: fmtV }),
      hints: ['Kita mengubah sentimeter menjadi meter.', 'Setiap 100 cm adalah 1 m. Ada berapa kelompok 100 cm?', 'Lihat pita meter yang ditandai setiap 100 cm.', 'Bagi ' + z + ' dengan 100.', contohLain(() => 'Contoh: 600 cm = 6 m.')],
      hintVisual: { type: 'meteran', cm: z, bantu: true },
    };
  }
  const panjang = Math.random() < 0.6;
  let a: number, b: number;
  do { a = ri(1, 4) * 100 + ri(5, 95); b = ri(100, 499); } while (a === b || Math.abs(a - b) < 8);
  const la = fmtMCm(a), lb = fmtN(b) + ' cm';
  const ans = (a > b) === panjang ? la : lb, lain = ans === la ? lb : la;
  return {
    node: 'u22', kind: 'bandingCmM', prompt: 'Mana yang lebih ' + (panjang ? 'panjang' : 'pendek') + ': ' + la + ' atau ' + lb + '?', visual: null, answer: ans,
    choices: susunP({ v: ans, why: null }, [{ v: lain, why: 'Samakan dulu satuannya. Ubah meter menjadi sentimeter, lalu bandingkan.' }], 2),
    hints: ['Satuannya berbeda: satu memakai meter dan sentimeter, satu hanya sentimeter.', 'Samakan satuannya: ubah ' + la + ' menjadi sentimeter.', 'Lihat pita meter untuk ' + la + '.',
      la + ' sama dengan ' + a + ' cm. Bandingkan dengan ' + b + ' cm.', contohLain(() => 'Contoh: 1 m 20 cm = 120 cm, jadi 150 cm lebih panjang.')],
    hintVisual: { type: 'meteran', cm: a, bantu: true },
  };
}
// U23: gram dan kilogram
const gr = (v: Nilai) => fmtN(Number(v)) + ' g';
const BENDA_DIAL = ['apel', 'jeruk', 'buku', 'pisang', 'anggur'];
function genU23(): Soal {
  const r = Math.random();
  if (r < 0.25) {
    const g = ri(1, 19) * 50, benda = pick(BENDA_DIAL);
    return {
      node: 'u23', kind: 'bacaDial', prompt: 'Berapa gram berat ' + benda + ' ini?', visual: { type: 'dial', g, maks: 1000, benda }, answer: g,
      choices: susun(g, [{ v: g + 50 <= 1000 ? g + 50 : null, why: 'Hampir! Satu garis kecil bernilai 50 gram. Hitung lagi.' }, { v: g - 50 > 0 ? g - 50 : null, why: 'Hampir! Satu garis kecil bernilai 50 gram. Hitung lagi.' }, { v: g + 100 <= 1000 ? g + 100 : null, why: 'Lihat lagi angka terdekat sebelum jarum.' }, { v: g % 100 ? g - 50 + 100 : g - 100, why: 'Lihat lagi angka terdekat sebelum jarum.' }], 4, { max: 1000, fmt: gr }),
      hints: ['Jarum timbangan menunjuk berat ' + benda + '.', 'Angka besar di timbangan naik 100 gram. Garis kecil di tengahnya bernilai berapa?',
        'Lihat timbangan dengan tanda setiap garis.', 'Cari angka besar tepat sebelum jarum. Kalau jarum berada satu garis kecil sesudahnya, tambahkan 50 gram.',
        contohLain(() => 'Contoh: jarum di antara 300 dan 400, tepat di garis tengah. Beratnya 350 g.')],
      hintVisual: { type: 'dial', g, maks: 1000, benda, bantu: true },
    };
  }
  if (r < 0.5) {
    const campur = Math.random() < 0.6, x = ri(campur ? 1 : 2, 8), y = campur ? pick([50, 100, 200, 250, 400, 500, 750]) : 0, ans = 1000 * x + y;
    return {
      node: 'u23', kind: campur ? 'campurKeG' : 'kgKeG', prompt: x + ' kg' + (campur ? ' ' + y + ' g' : '') + ' = __ g', say: x + ' kilogram' + (campur ? ' ' + y + ' gram' : '') + ' sama dengan berapa gram?', visual: null, answer: ans,
      choices: susun(ans, [
        { v: campur ? Number('' + x + y) : 100 * x, why: campur ? 'Angka kg dan g tidak bisa langsung disambung. Ubah dulu ' + x + ' kg menjadi gram.' : '1 kg sama dengan 1.000 g, bukan 100 g.' },
        { v: campur ? 100 * x + y : 10 * x, why: '1 kg sama dengan 1.000 g.' },
        { v: campur ? x + y : x, why: 'Satuannya berubah dari kg ke g, jadi bilangannya juga berubah.' },
        { v: ans + 1000 <= 9999 ? ans + 1000 : ans - 500, why: 'Hitung lagi kilogramnya.' },
      ], 4, { max: 9999, fmt: fmtV }),
      hints: ['Kita mengubah kilogram menjadi gram.', 'Ingat: 1 kg = 1.000 g. Berapa gram untuk ' + x + ' kg?', 'Lihat anak timbangan: setiap 1 kg sama berat dengan 1.000 g.',
        campur ? x + ' kg = ' + fmtN(1000 * x) + ' g. Tambahkan ' + y + ' g.' : 'Kalikan ' + x + ' dengan 1.000, karena setiap kilogram berisi 1.000 gram.', contohLain(() => 'Contoh: 3 kg 250 g = 3.000 g + 250 g = 3.250 g.')],
      hintVisual: { type: 'neracaG', benda: 'semangka', beban: Array.from({ length: x }, () => 1000).concat(y ? [y] : []) },
    };
  }
  if (r < 0.78) {
    const pilihan = [1000, 500, 200, 200, 100, 50];
    let beban: number[];
    do { beban = shuffle(pilihan).slice(0, ri(2, 4)).sort((p, q) => q - p); } while (beban.reduce((s, x) => s + x, 0) > 2000);
    const ans = beban.reduce((s, x) => s + x, 0), benda = pick(['semangka', 'pepaya', 'nanas', 'labu']);
    const tanpa1000 = beban.includes(1000) ? ans - 1000 + 1 : null;
    return {
      node: 'u23', kind: 'anakTimbangan', prompt: 'Timbangan seimbang. Berapa gram berat ' + benda + '?', visual: { type: 'neracaG', benda, beban }, answer: ans,
      choices: susun(ans, [{ v: beban.length, why: 'Itu banyak anak timbangannya. Jumlahkan berat setiap anak timbangan.' }, { v: tanpa1000, why: '1 kg sama dengan 1.000 g, bukan 1 g.' }, { v: ans - beban[beban.length - 1], why: 'Ada anak timbangan yang terlewat.' }, { v: ans + 100, why: 'Hampir! Jumlahkan lagi pelan-pelan.' }], 4, { max: 9999, fmt: gr }),
      hints: ['Timbangan seimbang berarti berat ' + benda + ' sama dengan berat semua anak timbangan.', 'Jumlahkan berat semua anak timbangan di sisi kanan.',
        'Lihat tulisan di setiap anak timbangan.', 'Mulai dari yang terberat: ' + beban.map(gr).join(', ') + '. Jumlahkan satu per satu.',
        contohLain(() => 'Contoh: 500 g + 200 g + 100 g = 800 g.')],
      hintVisual: { type: 'neracaG', benda, beban },
    };
  }
  const [nama, n, sat] = pick(KIRA_BERAT);
  return {
    node: 'u23', kind: 'kiraBerat', prompt: nama + ' beratnya kira-kira ' + n + ' …', say: nama + ' beratnya kira-kira ' + n + ', gram atau kilogram?', visual: null, answer: sat,
    choices: susunP({ v: sat, label: sat === 'g' ? 'gram (g)' : 'kilogram (kg)', why: null }, [sat === 'g' ? { v: 'kg', label: 'kilogram (kg)', why: n + ' kilogram terlalu berat untuk benda ini. 1 kg kira-kira seberat satu kantong gula.' } : { v: 'g', label: 'gram (g)', why: n + ' gram terlalu ringan untuk benda ini. 1 g kira-kira seberat satu klip kertas.' }], 2),
    hints: ['Bayangkan kamu mengangkat benda itu. Ringan atau berat?', '1 gram kira-kira seberat satu klip kertas. 1 kilogram kira-kira seberat satu kantong gula.',
      'Lihat anak timbangan 1 kg dan 1 g.', 'Bayangkan ' + n + ' klip kertas, lalu bayangkan ' + n + ' kantong gula. Mana yang cocok dengan benda ini?',
      contohLain(() => 'Contoh: sebuah jeruk kira-kira 150 g, sedangkan seekor kambing kira-kira 30 kg.')],
    hintVisual: { type: 'neracaG', benda: 'gula', beban: [1000] },
  };
}
// U24: luas dengan petak satuan
/** Bangun acak dari petak-petak yang bersambung, di dalam kotak lebar × tinggi. */
export function bangunPetak(n: number, w = 6, h = 4): number[][] {
  for (;;) {
    const sel = [[ri(0, w - 1), ri(0, h - 1)]];
    const ada = (x: number, y: number) => sel.some((c) => c[0] === x && c[1] === y);
    let coba = 0;
    while (sel.length < n && coba++ < 200) {
      const [x, y] = pick(sel), [dx, dy] = pick([[1, 0], [-1, 0], [0, 1], [0, -1]]);
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < w && ny < h && !ada(nx, ny)) sel.push([nx, ny]);
    }
    if (sel.length === n) return sel;
  }
}
function genU24(): Soal {
  const r = Math.random();
  const ptj = (awal: string, h4: string, contoh: string, hv: Visual): Pick<Soal, 'hints' | 'hintVisual'> => ({
    hints: [awal, 'Satu petak persegi kecil adalah satu satuan luas. Hitung petak yang tertutup bangun.', 'Lihat nomor di setiap petak.', h4, contohLain(() => contoh)], hintVisual: hv,
  });
  if (r < 0.3) {
    const n = ri(5, 14), sel = bangunPetak(n);
    return {
      node: 'u24', kind: 'hitungPetak', prompt: 'Berapa petak luas bangun ini?', visual: { type: 'petak', bangun: [{ sel }] }, answer: n,
      choices: susun(n, [{ v: n + 1, why: 'Hampir! Ada petak yang terhitung dua kali. Tandai petak yang sudah dihitung.' }, { v: n - 1, why: 'Hampir! Ada petak yang terlewat.' }, { v: n + 2, why: 'Hitung lagi satu per satu.' }, { v: n - 2, why: 'Hitung lagi satu per satu.' }], 4, { max: 100 }),
      ...ptj('Luas adalah banyak petak satuan yang menutup bangun.', 'Hitung baris demi baris dari atas. Tulis banyak petak di setiap baris, lalu jumlahkan.', 'Contoh: baris atas 3 petak, baris tengah 4 petak, baris bawah 2 petak. Luasnya 3 + 4 + 2 = 9 petak.', { type: 'petak', bangun: [{ sel }], bantu: true }),
    };
  }
  if (r < 0.55) {
    const p = ri(2, 5), l = ri(2, 3), sel: number[][] = [];
    for (let x = 0; x < p; x++) for (let y = 0; y < l; y++) sel.push([x, y + 1]);
    const k = p >= 4 && Math.random() < 0.5 ? 4 : 2, setengah: number[][] = [];
    for (let i = 0; i < k; i++) setengah.push([i, 0, i % 2]);
    const ans = p * l + setengah.length / 2;
    return {
      node: 'u24', kind: 'petakSetengah', prompt: 'Berapa petak luas bangun ini? Dua setengah petak sama dengan satu petak.', visual: { type: 'petak', bangun: [{ sel, setengah }] }, answer: ans,
      choices: susun(ans, [{ v: p * l + setengah.length, why: 'Setengah petak dihitung sebagai satu petak penuh. Dua setengah petak baru sama dengan satu petak.' }, { v: p * l, why: 'Setengah petaknya belum dihitung.' }, { v: ans + 1, why: 'Hampir! Hitung lagi petak penuhnya.' }], 4, { max: 100 }),
      ...ptj('Bangun ini terdiri dari petak penuh dan setengah petak.', 'Hitung petak penuh dulu. Lalu pasangkan setengah petak: setiap dua setengah menjadi satu petak.', 'Contoh: 6 petak penuh dan 4 setengah petak. 4 setengah petak sama dengan 2 petak, jadi luasnya 8 petak.', { type: 'petak', bangun: [{ sel, setengah }], bantu: true }),
    };
  }
  if (r < 0.78) {
    const na = ri(5, 11), nb = Math.random() < 0.2 ? na : ri(5, 11);
    const A = bangunPetak(na, 4, 4), B = bangunPetak(nb, 4, 4);
    const ans = na > nb ? 'A' : na < nb ? 'B' : 'sama';
    const opsi: CalonE[] = [{ v: 'A', label: 'Bangun A', why: 'Hitung petak kedua bangun, lalu bandingkan.' }, { v: 'B', label: 'Bangun B', why: 'Hitung petak kedua bangun, lalu bandingkan.' }, { v: 'sama', label: 'Sama luas', why: 'Hitung lagi. Bentuknya berbeda, tetapi yang dibandingkan adalah banyak petaknya.' }];
    return {
      node: 'u24', kind: 'bandingLuas', prompt: 'Bangun mana yang lebih luas?', visual: { type: 'petak', bangun: [{ sel: A, label: 'A' }, { sel: B, label: 'B' }] }, answer: ans,
      choices: susunP(opsi.find((o) => o.v === ans)!, opsi.filter((o) => o.v !== ans), 3),
      ...ptj('Bangun yang lebih luas menutup lebih banyak petak.', 'Hitung petak bangun A, lalu hitung petak bangun B. Bandingkan hasilnya.', 'Contoh: bangun A 8 petak dan bangun B 7 petak, jadi A lebih luas walaupun B lebih panjang.', { type: 'petak', bangun: [{ sel: A, label: 'A' }, { sel: B, label: 'B' }], bantu: true }),
    };
  }
  const p = ri(3, 6), l = ri(2, 4), sel: number[][] = [];
  for (let x = 0; x < p; x++) for (let y = 0; y < l; y++) sel.push([x, y]);
  return {
    node: 'u24', kind: 'luasPersegiPanjang', prompt: 'Persegi panjang ini berukuran ' + p + ' petak × ' + l + ' petak. Berapa petak luasnya?', visual: { type: 'petak', bangun: [{ sel }] }, answer: p * l,
    choices: susun(p * l, [{ v: 2 * (p + l), why: 'Itu banyak petak di sekeliling tepinya. Luas adalah semua petak di dalamnya.' }, { v: p + l, why: 'Panjang dan lebar dijumlahkan. Luas adalah banyak semua petak: baris × isi setiap baris.' }, { v: p * l - p, why: 'Kurang satu baris.' }, { v: p * l + l, why: 'Kelebihan satu kolom.' }], 4, { max: 100 }),
    ...ptj('Persegi panjang ini tersusun dari baris-baris petak yang sama panjang.', 'Ada ' + l + ' baris, setiap baris ' + p + ' petak. Hitung ' + l + ' × ' + p + '.', 'Contoh: 5 petak × 3 petak berarti 3 baris berisi 5, jadi 15 petak.', { type: 'petak', bangun: [{ sel }], bantu: true }),
  };
}
// U25: volume dengan kubus satuan
function genU25(): Soal {
  const r = Math.random();
  if (r < 0.45) {
    let p: number, l: number, t: number;
    do { p = ri(2, 4); l = ri(1, 3); t = ri(1, 3); } while (l * t === 1);
    const ans = p * l * t;
    return {
      node: 'u25', kind: 'hitungBalok', prompt: 'Balok ini disusun dari kubus-kubus kecil yang sama. Berapa kubus semuanya?', visual: { type: 'kubus', p, l, t }, answer: ans,
      choices: susun(ans, [{ v: p * l + p * t + l * t !== ans ? p * l + p * t + l * t : null, why: 'Itu kubus yang terlihat di tiga sisi saja. Ada kubus di bagian dalam dan belakang yang tidak terlihat.' }, { v: p * l !== ans ? p * l : null, why: 'Itu baru satu lapisan. Ada ' + t + ' lapisan.' }, { v: p + l + t, why: 'Banyak kubus tidak didapat dengan menjumlahkan panjang, lebar, dan tinggi.' }, { v: p * t !== ans ? p * t : null, why: 'Itu kubus di sisi depan saja. Ada kubus di belakangnya juga.' }, { v: ans + p, why: 'Hitung lagi per lapisan.' }], 4, { max: 100 }),
      hints: ['Volume balok adalah banyak kubus kecil yang menyusunnya, termasuk yang tersembunyi di belakang.', 'Hitung kubus di satu lapisan dulu (lapisan paling atas), lalu hitung ada berapa lapisan.',
        'Lihat balok yang dipisah per lapisan.', 'Satu lapisan berisi ' + p + ' × ' + l + ' kubus. Ada ' + t + ' lapisan yang sama. Kalikan.',
        contohLain(() => 'Contoh: satu lapisan berisi 3 × 2 = 6 kubus, dan ada 3 lapisan. Semuanya 6 × 3 = 18 kubus.')],
      hintVisual: { type: 'kubus', p, l, t, bantu: true },
    };
  }
  if (r < 0.75) {
    const h = Array.from({ length: ri(3, 5) }, () => ri(1, 5)), ans = h.reduce((s, x) => s + x, 0);
    return {
      node: 'u25', kind: 'menara', prompt: 'Bangunan ini disusun dari kubus satuan. Berapa kubus semuanya?', visual: { type: 'menara', grup: [{ h }] }, answer: ans,
      choices: susun(ans, [{ v: h.length, why: 'Itu banyak menaranya. Hitung kubus di setiap menara.' }, { v: Math.max(...h) * h.length !== ans ? Math.max(...h) * h.length : null, why: 'Menaranya tidak sama tinggi. Hitung setiap menara.' }, { v: ans + 1, why: 'Hampir! Hitung lagi satu menara.' }, { v: ans - 1, why: 'Hampir! Ada kubus yang terlewat.' }], 4, { max: 100 }),
      hints: ['Hitung kubus di setiap menara, lalu jumlahkan.', 'Ada ' + h.length + ' menara. Berapa kubus di menara pertama?', 'Lihat angka di bawah setiap menara.',
        'Menara-menaranya berisi ' + h.join(', ') + ' kubus. Jumlahkan semuanya.', contohLain(() => 'Contoh: menara 3, 1, dan 4 kubus. Semuanya 3 + 1 + 4 = 8 kubus.')],
      hintVisual: { type: 'menara', grup: [{ h }], bantu: true },
    };
  }
  const ha = Array.from({ length: ri(2, 4) }, () => ri(1, 5)), hb = Array.from({ length: ri(2, 4) }, () => ri(1, 5));
  const sa = ha.reduce((s, x) => s + x, 0), sb = hb.reduce((s, x) => s + x, 0);
  const ans = sa > sb ? 'A' : sa < sb ? 'B' : 'sama';
  const opsi: CalonE[] = [{ v: 'A', label: 'Bangunan A', why: 'Hitung kubus kedua bangunan, lalu bandingkan.' }, { v: 'B', label: 'Bangunan B', why: 'Hitung kubus kedua bangunan, lalu bandingkan.' }, { v: 'sama', label: 'Sama banyak', why: 'Hitung lagi. Bentuknya berbeda, tetapi yang dibandingkan banyak kubusnya.' }];
  return {
    node: 'u25', kind: 'bandingMenara', prompt: 'Bangunan mana yang volumenya lebih besar?', visual: { type: 'menara', grup: [{ h: ha, label: 'A' }, { h: hb, label: 'B' }] }, answer: ans,
    choices: susunP(opsi.find((o) => o.v === ans)!, opsi.filter((o) => o.v !== ans), 3),
    hints: ['Volume lebih besar berarti memakai lebih banyak kubus.', 'Hitung kubus bangunan A, lalu kubus bangunan B.', 'Lihat angka di bawah setiap menara.',
      'Jumlahkan kubus setiap menara di A, lalu di B. Bangunan yang tinggi belum tentu volumenya lebih besar.', contohLain(() => 'Contoh: A punya menara 5 dan 1 (6 kubus), B punya menara 3, 3, dan 2 (8 kubus). B lebih besar volumenya.')],
    hintVisual: { type: 'menara', grup: [{ h: ha, label: 'A' }, { h: hb, label: 'B' }], bantu: true },
  };
}
// Tambahan: jam 12 dan jam 24
export const BAGIAN_HARI = (h: number) => (h < 4 ? 'dini hari' : h < 11 ? 'pagi' : h < 15 ? 'siang' : h < 18 ? 'sore' : 'malam');
const j24 = (h: number, m: number) => String(h).padStart(2, '0') + '.' + String(m).padStart(2, '0');
const j12 = (h: number, m: number) => ((h + 11) % 12 + 1) + '.' + String(m).padStart(2, '0') + ' ' + BAGIAN_HARI(h);
function genU2J(): Soal {
  const r = Math.random();
  const h = pick([5, 6, 7, 8, 9, 10, 13, 14, 15, 16, 17, 19, 20, 21, 22]), m = pick([0, 5, 10, 15, 20, 30, 40, 45, 50, 55]);
  if (r < 0.35) {
    const benar = j24(h, m), h12 = (h + 11) % 12 + 1;
    const salah = [j24(h12, m), j24((h12 + 12) % 24 === h ? (h12 + 1) % 24 : (h12 + 12) % 24, m), j24(h, (m + 30) % 60), j24((h + 1) % 24, m)].filter((x) => x !== benar);
    return {
      node: 'u2j', kind: 'ke24', prompt: 'Pukul ' + j12(h, m) + ' ditulis dalam sistem 24 jam menjadi …', visual: null, answer: benar,
      choices: susunP({ v: benar, why: null }, [...new Set(salah)].map((x) => ({ v: x, why: h >= 13 ? 'Sesudah pukul 12 siang, jamnya ditambah 12.' : 'Pagi hari, angka jamnya tetap. Sistem 24 jam memakai dua angka.' }))),
      hints: ['Sistem 24 jam menghitung jam dari tengah malam sampai 24.', h >= 13 ? 'Sesudah pukul 12 siang, angka jamnya ditambah 12.' : 'Untuk pagi hari, angka jamnya sama. Tambahkan 0 di depan kalau jamnya satu angka.',
        'Lihat jam dengan lingkaran dalam berisi angka 13 sampai 24.', h >= 13 ? 'Angka jamnya ' + h12 + '. Tambahkan 12, menitnya tetap.' : 'Angka jamnya ' + h12 + ', ditulis dengan dua angka. Menitnya tetap.',
        contohLain(() => 'Contoh: pukul 3.15 sore ditulis 15.15, dan pukul 7.05 pagi ditulis 07.05.')],
      hintVisual: { type: 'jam24', h, m, bantu: true },
    };
  }
  if (r < 0.6) {
    const benar = j12(h, m), h12 = (h + 11) % 12 + 1;
    const lain = (hh: number) => j12(hh, m);
    const salah = [lain((h + 12) % 24 === 0 ? 1 : (h + 12) % 24), lain((h + 2) % 24 || 2), h12 + 2 <= 12 ? String(h12 + 2) + '.' + String(m).padStart(2, '0') + ' ' + BAGIAN_HARI(h) : null, String(h) + '.' + String(m).padStart(2, '0') + ' ' + (BAGIAN_HARI(h) === 'pagi' ? 'malam' : 'pagi')]
      .filter((x): x is string => !!x && x !== benar);
    return {
      node: 'u2j', kind: 'ke12', prompt: 'Pukul ' + j24(h, m) + ' sama dengan pukul …', visual: null, answer: benar,
      choices: susunP({ v: benar, why: null }, [...new Set(salah)].slice(0, 3).map((x) => ({ v: x, why: 'Kalau angka jamnya lebih dari 12, kurangi 12. Lalu tentukan pagi, siang, sore, atau malam.' }))),
      hints: ['Sistem 12 jam memakai angka 1 sampai 12 ditambah keterangan pagi, siang, sore, atau malam.', h > 12 ? 'Angka jamnya ' + h + ', lebih dari 12. Kurangi 12.' : 'Angka jamnya ' + h + ', tidak lebih dari 12, jadi tetap.',
        'Lihat jam dengan lingkaran dalam berisi angka 13 sampai 24.', 'Pukul ' + h + ' termasuk ' + BAGIAN_HARI(h) + ' hari. Tentukan angka jamnya, lalu tulis menitnya.',
        contohLain(() => 'Contoh: pukul 20.45 sama dengan pukul 8.45 malam.')],
      hintVisual: { type: 'jam24', h, m, bantu: true },
    };
  }
  if (r < 0.8) {
    const benar = j24(h, m), h12 = (h + 11) % 12 + 1;
    const salah = [j24(h12, m), j24((h12 + 12) % 24, m), j24(h, (m + 5) % 60), j24(Math.floor((m / 5 + 11) % 12) + 1, h12 * 5 % 60)].filter((x) => x !== benar);
    return {
      node: 'u2j', kind: 'bacaJam24', prompt: 'Jam ini menunjukkan waktu ' + BAGIAN_HARI(h) + ' hari. Dalam sistem 24 jam, pukul berapa?', visual: { type: 'jam24', h, m }, answer: benar,
      choices: susunP({ v: benar, why: null }, [...new Set(salah)].slice(0, 3).map((x) => ({ v: x, why: h >= 13 ? 'Waktunya ' + BAGIAN_HARI(h) + ', jadi angka jamnya ditambah 12.' : 'Baca jarum pendek untuk jam dan jarum panjang untuk menit.' }))),
      hints: ['Baca jamnya dulu: jarum pendek menunjuk jam, jarum panjang menunjuk menit.', 'Jarum panjang di angka ' + (m / 5 || 12) + '. Satu angka bernilai 5 menit.',
        'Lihat jam dengan angka menit di luar dan angka 13 sampai 24 di dalam.', h >= 13 ? 'Karena ' + BAGIAN_HARI(h) + ' hari, angka jamnya ditambah 12.' : 'Karena pagi hari, angka jamnya tetap dan ditulis dengan dua angka.',
        contohLain(() => 'Contoh: jarum pendek dekat 4 dan jarum panjang di 6 pada sore hari adalah pukul 16.30.')],
      hintVisual: { type: 'jam24', h, m, bantu: true },
    };
  }
  const dur = pick([35, 45, 50, 70, 80, 90, 100, 110, 125, 150]), mulai = ri(6 * 12, 15 * 12) * 5, selesai = mulai + dur;
  const fmtD = (x: number) => (Math.floor(x / 60) ? Math.floor(x / 60) + ' jam' + (x % 60 ? ' ' : '') : '') + (x % 60 ? (x % 60) + ' menit' : '');
  const benar = fmtD(dur);
  const salah = [fmtD(dur + 60), fmtD(Math.abs(dur - 40) || 30), fmtD(dur + 10), fmtD(dur - 10)].filter((x) => x !== benar);
  return {
    node: 'u2j', kind: 'lamaWaktu', prompt: 'Kereta berangkat pukul ' + j24(Math.floor(mulai / 60), mulai % 60) + ' dan tiba pukul ' + j24(Math.floor(selesai / 60), selesai % 60) + '. Berapa lama perjalanannya?', visual: null, answer: benar,
    choices: susunP({ v: benar, why: null }, [...new Set(salah)].slice(0, 3).map((x) => ({ v: x, why: 'Satu jam ada 60 menit, bukan 100. Hitung maju dari jam berangkat ke jam tiba.' }))),
    hints: ['Kita mencari lama waktu dari jam berangkat sampai jam tiba.', 'Hitung maju dari jam berangkat: tambah satu jam dulu, lalu menitnya.',
      'Lihat jam yang menunjukkan waktu berangkat.', 'Dari ' + j24(Math.floor(mulai / 60), mulai % 60) + ', hitung maju sampai menit 00 berikutnya, lalu sampai jam tiba. Ingat 1 jam = 60 menit.',
      contohLain(() => 'Contoh: dari 09.40 sampai 10.00 ada 20 menit, dari 10.00 sampai 11.10 ada 1 jam 10 menit. Semuanya 1 jam 30 menit.')],
    hintVisual: { type: 'jam24', h: Math.floor(mulai / 60), m: mulai % 60, bantu: true },
  };
}

// =====================================================================
// Zona Geometri
// =====================================================================
const RT3 = Math.sqrt(3) / 2;
const putarTitik = (pts: Titik[], deg: number): Titik[] => {
  const a = (deg * Math.PI) / 180, cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  return pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
};
const jarak = (p: Titik, q: Titik) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const sudutDi = (pts: Titik[], i: number) => {
  const n = pts.length, a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n];
  const v = [a[0] - b[0], a[1] - b[1]], w = [c[0] - b[0], c[1] - b[1]];
  return (Math.acos((v[0] * w[0] + v[1] * w[1]) / (Math.hypot(v[0], v[1]) * Math.hypot(w[0], w[1]))) * 180) / Math.PI;
};
/** Titik sudut segitiga menurut jenisnya (koordinat bebas, y ke atas). */
export function titikSegitiga(j: string): Titik[] {
  if (j === 'samaSisi') return [[0, 0], [1, 0], [0.5, RT3]];
  if (j === 'samaKaki') { const t = (pick([40, 48, 72, 104, 116]) * Math.PI) / 360; return [[0, 0], [1, 0], [0.5, 0.5 / Math.tan(t)]]; }
  if (j === 'siku') { const b = pick([0.6, 0.75, 1.3, 1.5]); return [[0, 0], [1, 0], [0, b]]; }
  if (j === 'sikuSamaKaki') return [[0, 0], [1, 0], [0, 1]];
  for (;;) {
    const p: Titik[] = [[0, 0], [1, 0], [Math.random() * 1.4 - 0.2, 0.35 + Math.random() * 0.7]];
    const s = [jarak(p[0], p[1]), jarak(p[1], p[2]), jarak(p[2], p[0])].sort((x, y) => x - y);
    const ang = [0, 1, 2].map((i) => sudutDi(p, i));
    if (s[1] / s[0] > 1.15 && s[2] / s[1] > 1.15 && ang.every((x) => x > 22 && Math.abs(x - 90) > 12)) return p;
  }
}
export const SEGIEMPAT = ['persegi', 'persegiPanjang', 'jajarGenjang', 'belahKetupat', 'trapesium', 'layangLayang'];
export function titikSegiempat(j: string): Titik[] {
  switch (j) {
    case 'persegi': return [[0, 0], [1, 0], [1, 1], [0, 1]];
    case 'persegiPanjang': { const w = pick([1.6, 1.8, 2.2]); return [[0, 0], [w, 0], [w, 1], [0, 1]]; }
    case 'jajarGenjang': { const dx = pick([0.4, 0.5, 0.6]); return [[0, 0], [1.4, 0], [1.4 + dx, 0.8], [dx, 0.8]]; }
    case 'belahKetupat': { const a = (pick([55, 62, 70]) * Math.PI) / 180; return [[0, 0], [1, 0], [1 + Math.cos(a), Math.sin(a)], [Math.cos(a), Math.sin(a)]]; }
    case 'trapesium': return pick([[[0, 0], [2, 0], [1.5, 0.9], [0.4, 0.9]], [[0, 0], [2, 0], [1.5, 0.9], [0.5, 0.9]], [[0, 0], [1.8, 0], [1.8, 0.9], [0.6, 0.9]]]);
    default: return [[0, 0], [0.6, 0.5], [0, 1.6], [-0.6, 0.5]];
  }
}
export function titikSegiBanyak(n: number, beraturan: boolean): Titik[] {
  if (beraturan) return Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / n; return [Math.cos(a), Math.sin(a)]; });
  for (;;) {
    const p = Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + (2 * Math.PI * (i + (Math.random() - 0.5) * 0.5)) / n, r = 0.6 + Math.random() * 0.4; return [r * Math.cos(a), r * Math.sin(a)]; });
    const s = p.map((q, i) => jarak(q, p[(i + 1) % n]));
    const ang = p.map((_, i) => sudutDi(p, i));
    if (Math.max(...s) / Math.min(...s) > 1.35 && ang.every((x) => x > 35 && x < 175)) return p;
  }
}
export const NAMA_BANGUN2: Record<string, string> = {
  segitiga: 'Segitiga', persegi: 'Persegi', persegiPanjang: 'Persegi panjang', jajarGenjang: 'Jajargenjang', belahKetupat: 'Belah ketupat',
  trapesium: 'Trapesium', layangLayang: 'Layang-layang', segiEnam: 'Segi enam', samaSisi: 'Sama sisi', samaKaki: 'Sama kaki', sembarang: 'Sembarang',
};
const ROT_ACAK = () => pick([0, 0, 90, 180, 270, 20, 340, 45]);
const poli = (titik: Titik[], tandai = true): Visual => ({ type: 'poligon', titik, tandai });
const opsiGambar = (daftar: { v: string; titik: Titik[]; why: string | null }[]): Pilihan[] => shuffle(daftar).map((d, i) => ({ v: d.v, label: 'Bangun ' + 'ABCD'[i], why: d.why, gambar: poli(d.titik) }));

// G21: ciri segitiga
function genG21(): Soal {
  const r = Math.random();
  const tanda = 'Garis kecil yang sama pada sisi menandai sisi yang sama panjang. Kotak kecil di sudut menandai sudut siku-siku.';
  if (r < 0.35) {
    const j = pick(['samaSisi', 'samaKaki', 'sembarang']), titik = putarTitik(titikSegitiga(j), ROT_ACAK());
    const opsi = ['samaSisi', 'samaKaki', 'sembarang'];
    const why: Record<string, string> = { samaSisi: 'Segitiga sama sisi punya tiga sisi yang sama panjang. Hitung sisi yang bertanda sama.', samaKaki: 'Segitiga sama kaki punya tepat dua sisi yang sama panjang.', sembarang: 'Segitiga sembarang tidak punya sisi yang sama panjang.' };
    return {
      node: 'g21', kind: 'jenisSisi', prompt: 'Menurut panjang sisinya, segitiga ini termasuk segitiga apa?', visual: poli(titik), answer: j,
      choices: susunP({ v: j, label: NAMA_BANGUN2[j], why: null }, opsi.filter((x) => x !== j).map((x) => ({ v: x, label: NAMA_BANGUN2[x], why: why[x] })), 3),
      hints: ['Segitiga dibedakan menurut banyak sisi yang sama panjang.', tanda, 'Lihat segitiga dengan panjang setiap sisi ditulis.',
        'Hitung berapa sisi yang punya tanda sama. Tiga sisi sama berarti sama sisi, dua sisi sama berarti sama kaki, tidak ada yang sama berarti sembarang.',
        contohLain(() => 'Contoh: segitiga dengan dua sisi bertanda satu garis dan satu sisi tanpa tanda adalah segitiga sama kaki.')],
      hintVisual: { type: 'poligon', titik, tandai: true, warna: 'ukur' },
    };
  }
  if (r < 0.6) {
    const siku = putarTitik(titikSegitiga(pick(['siku', 'sikuSamaKaki'])), ROT_ACAK());
    const lain = ['samaSisi', 'samaKaki', 'sembarang'].map((j) => putarTitik(titikSegitiga(j), ROT_ACAK()));
    return {
      node: 'g21', kind: 'adaSiku', prompt: 'Segitiga mana yang punya sudut siku-siku?', visual: null, answer: 'siku',
      choices: opsiGambar([{ v: 'siku', titik: siku, why: null }, ...lain.map((t, i) => ({ v: 'lain' + i, titik: t, why: 'Tidak ada sudut yang berbentuk seperti pojok kertas. Cari tanda kotak kecil di sudut.' }))]),
      hints: ['Sudut siku-siku berbentuk seperti pojok buku atau pojok kertas.', tanda, 'Bandingkan setiap sudut dengan pojok kertas.', 'Cari segitiga yang di salah satu sudutnya ada kotak kecil.',
        contohLain(() => 'Contoh: segitiga yang dibentuk dari separuh kertas persegi panjang yang dipotong miring punya satu sudut siku-siku.')],
      hintVisual: { type: 'poligon', titik: putarTitik(titikSegitiga('siku'), 0), tandai: true },
    };
  }
  if (r < 0.82) {
    const j = pick(['samaSisi', 'samaKaki', 'sembarang']);
    const lainJ = j === 'samaKaki' ? ['sembarang', 'siku', 'sembarang'] : j === 'samaSisi' ? ['samaKaki', 'sembarang', 'siku'] : ['samaSisi', 'samaKaki', 'samaKaki'];
    return {
      node: 'g21', kind: 'cariJenis', prompt: 'Mana segitiga ' + NAMA_BANGUN2[j].toLowerCase() + '?', visual: null, answer: j,
      choices: opsiGambar([{ v: j, titik: putarTitik(titikSegitiga(j), ROT_ACAK()), why: null }, ...lainJ.map((x, i) => ({ v: 'lain' + i, titik: putarTitik(titikSegitiga(x), ROT_ACAK()), why: 'Hitung sisi yang bertanda sama pada segitiga ini.' }))]),
      hints: ['Segitiga ' + NAMA_BANGUN2[j].toLowerCase() + (j === 'samaSisi' ? ' punya tiga sisi sama panjang.' : j === 'samaKaki' ? ' punya tepat dua sisi sama panjang.' : ' tidak punya sisi yang sama panjang.'), tanda,
        'Lihat tanda garis kecil di setiap sisi.', 'Periksa setiap segitiga: hitung sisi yang tandanya sama.',
        contohLain(() => 'Contoh: segitiga dengan ketiga sisinya bertanda satu garis adalah segitiga sama sisi.')],
      hintVisual: { type: 'poligon', titik: titikSegitiga(j === 'samaSisi' ? 'samaKaki' : 'samaSisi'), tandai: true, warna: 'ukur' },
    };
  }
  const j = pick(['samaSisi', 'samaKaki', 'sembarang']), ans = j === 'samaSisi' ? 3 : j === 'samaKaki' ? 2 : 0, titik = putarTitik(titikSegitiga(j), ROT_ACAK());
  return {
    node: 'g21', kind: 'sisiSama', prompt: 'Berapa sisi segitiga ini yang sama panjang?', visual: poli(titik), answer: ans,
    choices: susun(ans, [0, 2, 3, 1].filter((x) => x !== ans).map((x) => ({ v: x, why: x === 1 ? 'Satu sisi saja tidak bisa disebut sama panjang. Bandingkan sisi dengan sisi lain.' : 'Hitung lagi sisi yang bertanda sama.' })), 4),
    hints: ['Sisi yang sama panjang diberi tanda garis kecil yang sama.', tanda, 'Lihat segitiga dengan panjang setiap sisi ditulis.', 'Bandingkan tanda pada ketiga sisi. Hitung sisi yang tandanya sama. Kalau tidak ada yang sama, jawabannya nol.',
      contohLain(() => 'Contoh: segitiga sama kaki punya 2 sisi yang sama panjang.')],
    hintVisual: { type: 'poligon', titik, tandai: true, warna: 'ukur' },
  };
}
// G22: ciri segiempat
export const CIRI_SEGIEMPAT: Record<string, string> = {
  persegi: 'keempat sisinya sama panjang dan keempat sudutnya siku-siku',
  persegiPanjang: 'keempat sudutnya siku-siku, tetapi sisinya tidak semua sama panjang',
  belahKetupat: 'keempat sisinya sama panjang, tetapi sudutnya tidak siku-siku',
  jajarGenjang: 'punya dua pasang sisi sejajar, tidak punya sudut siku-siku, dan sisinya tidak semua sama panjang',
  trapesium: 'punya tepat satu pasang sisi sejajar',
  layangLayang: 'punya dua pasang sisi berdekatan yang sama panjang dan tidak punya sisi sejajar',
};
function genG22(): Soal {
  const r = Math.random(), j = pick(SEGIEMPAT);
  const tanda = 'Tanda garis kecil menunjukkan sisi sama panjang, kotak kecil menunjukkan sudut siku-siku, dan tanda panah menunjukkan sisi sejajar.';
  if (r < 0.4) {
    const titik = putarTitik(titikSegiempat(j), pick([0, 0, 90, 15, 345]));
    const lain = shuffle(SEGIEMPAT.filter((x) => x !== j)).slice(0, 3);
    return {
      node: 'g22', kind: 'namaSegiempat', prompt: 'Apa nama segiempat ini?', visual: poli(titik), answer: j,
      choices: susunP({ v: j, label: NAMA_BANGUN2[j], why: null }, lain.map((x) => ({ v: x, label: NAMA_BANGUN2[x], why: besar1(NAMA_BANGUN2[x].toLowerCase()) + ' ' + CIRI_SEGIEMPAT[x] + '. Cocokkan dengan tanda-tanda pada gambar.' }))),
      hints: ['Segiempat dibedakan dari sisinya (sama panjang atau sejajar) dan sudutnya (siku-siku atau tidak).', tanda, 'Lihat gambar dengan tanda sisi, sudut, dan sisi sejajar.',
        'Jawab tiga pertanyaan: apakah semua sisi sama panjang? Apakah ada sudut siku-siku? Berapa pasang sisi sejajar?',
        contohLain(() => 'Contoh: segiempat dengan empat sisi sama panjang tanpa sudut siku-siku adalah belah ketupat.')],
      hintVisual: { type: 'poligon', titik, tandai: true, warna: 'sejajar' },
    };
  }
  if (r < 0.75) {
    const lain = shuffle(SEGIEMPAT.filter((x) => x !== j)).slice(0, 3);
    return {
      node: 'g22', kind: 'ciriSegiempat', prompt: 'Mana segiempat yang ' + CIRI_SEGIEMPAT[j] + '?', visual: null, answer: j,
      choices: opsiGambar([{ v: j, titik: putarTitik(titikSegiempat(j), pick([0, 90])), why: null }, ...lain.map((x) => ({ v: x, titik: putarTitik(titikSegiempat(x), pick([0, 90])), why: 'Ini ' + NAMA_BANGUN2[x].toLowerCase() + ': ' + CIRI_SEGIEMPAT[x] + '.' }))]),
      hints: ['Baca ciri-cirinya satu per satu, lalu periksa setiap gambar.', tanda, 'Lihat tanda-tanda pada setiap bangun.', 'Coret bangun yang tidak cocok dengan bagian pertama ciri, lalu periksa sisanya dengan bagian berikutnya.',
        contohLain(() => 'Contoh: bangun yang keempat sudutnya siku-siku tetapi sisinya tidak semua sama panjang adalah persegi panjang.')],
      hintVisual: { type: 'poligon', titik: titikSegiempat(j === 'persegi' ? 'belahKetupat' : 'persegi'), tandai: true, warna: 'sejajar' },
    };
  }
  const titik = putarTitik(titikSegiempat(j), pick([0, 90, 30]));
  const ans = j === 'trapesium' ? 1 : j === 'layangLayang' ? 0 : 2;
  return {
    node: 'g22', kind: 'pasangSejajar', prompt: 'Berapa pasang sisi sejajar pada bangun ini?', visual: poli(titik, false), answer: ans,
    choices: susun(ans, [0, 1, 2, 4].filter((x) => x !== ans).map((x) => ({ v: x, why: x === 4 ? 'Segiempat punya 4 sisi, jadi paling banyak 2 pasang sisi sejajar.' : 'Sisi sejajar tidak akan bertemu walaupun diperpanjang. Periksa lagi setiap pasang sisi yang berhadapan.' })), 4),
    hints: ['Dua sisi sejajar tidak akan pernah bertemu, walaupun diperpanjang, seperti rel kereta.', 'Segiempat punya dua pasang sisi berhadapan. Periksa setiap pasang.',
      'Lihat gambar dengan tanda panah pada sisi-sisi yang sejajar.', 'Bayangkan setiap pasang sisi berhadapan diperpanjang. Pasangan yang tidak akan bertemu adalah pasangan sejajar.',
      contohLain(() => 'Contoh: persegi panjang punya 2 pasang sisi sejajar: atas dengan bawah, kiri dengan kanan.')],
    hintVisual: { type: 'poligon', titik, tandai: true, warna: 'sejajar' },
  };
}
// G23: segi banyak
const NAMA_N: Record<number, string> = { 3: 'Segitiga', 4: 'Segi empat', 5: 'Segi lima', 6: 'Segi enam', 7: 'Segi tujuh', 8: 'Segi delapan', 9: 'Segi sembilan' };
function genG23(): Soal {
  const r = Math.random(), n = ri(5, 8);
  const ptj = (awal: string, h4: string, contoh: string, hv: Visual) => ({ hints: [awal, 'Segi banyak diberi nama dari banyak sisinya. Banyak sisi selalu sama dengan banyak titik sudutnya.', 'Lihat bangun dengan nomor di setiap titik sudut.', h4, contohLain(() => contoh)], hintVisual: hv });
  if (r < 0.3) {
    const titik = putarTitik(titikSegiBanyak(n, Math.random() < 0.5), ri(0, 3) * 20);
    return {
      node: 'g23', kind: 'namaSegiBanyak', prompt: 'Apa nama bangun ini?', visual: poli(titik, false), answer: n,
      choices: susun(n, [n - 1, n + 1, n + 2, n - 2].map((x) => ({ v: x, label: NAMA_N[x], why: 'Hitung lagi sisinya satu per satu, beri tanda pada sisi pertama supaya tidak terhitung dua kali.' })), 4, { max: 9, fmt: (v) => NAMA_N[Number(v)] }),
      ...ptj('Nama segi banyak sesuai banyak sisinya: segi lima punya 5 sisi, segi enam punya 6 sisi.', 'Mulai dari titik sudut paling atas, hitung sisinya searah jarum jam sampai kembali ke titik awal.', 'Contoh: bangun dengan 7 sisi disebut segi tujuh.', { type: 'poligon', titik, tandai: false, warna: 'nomor' }),
    };
  }
  if (r < 0.5) {
    const titik = putarTitik(titikSegiBanyak(n, Math.random() < 0.4), ri(0, 3) * 20);
    return {
      node: 'g23', kind: 'hitungSudut', prompt: 'Berapa titik sudut bangun ini?', visual: poli(titik, false), answer: n,
      choices: susun(n, [{ v: n - 1, why: 'Ada titik sudut yang terlewat.' }, { v: n + 1, why: 'Titik awal terhitung dua kali.' }, { v: 2 * n, why: 'Itu sisi dan sudut dijumlahkan. Hitung titik sudutnya saja.' }], 4, { max: 20 }),
      ...ptj('Titik sudut adalah titik tempat dua sisi bertemu.', 'Beri tanda pada satu titik sudut, lalu hitung berkeliling sampai kembali ke tanda itu.', 'Contoh: segi delapan punya 8 titik sudut.', { type: 'poligon', titik, tandai: false, warna: 'nomor' }),
    };
  }
  if (r < 0.75) {
    const ya = Math.random() < 0.5, titik = putarTitik(titikSegiBanyak(n, ya), ri(0, 3) * 20);
    return {
      node: 'g23', kind: 'beraturan', prompt: 'Apakah segi banyak ini beraturan?', visual: poli(titik), answer: ya ? 'ya' : 'tidak',
      choices: susunP({ v: ya ? 'ya' : 'tidak', label: ya ? 'Ya, beraturan' : 'Tidak beraturan', why: null }, [ya ? { v: 'tidak', label: 'Tidak beraturan', why: 'Semua sisinya bertanda sama dan semua sudutnya sama besar, jadi beraturan.' } : { v: 'ya', label: 'Ya, beraturan', why: 'Sisi-sisinya tidak sama panjang. Segi banyak beraturan harus punya semua sisi sama panjang dan semua sudut sama besar.' }], 2),
      ...ptj('Segi banyak beraturan punya semua sisi sama panjang dan semua sudut sama besar.', 'Periksa tanda garis kecil: apakah semua sisi bertanda sama? Lalu bandingkan sudut-sudutnya.', 'Contoh: rambu berbentuk segi delapan beraturan punya 8 sisi sama panjang.', { type: 'poligon', titik, tandai: true, warna: 'ukur' }),
    };
  }
  const reg = putarTitik(titikSegiBanyak(n, true), ri(0, 3) * 20);
  return {
    node: 'g23', kind: 'cariBeraturan', prompt: 'Mana ' + NAMA_N[n].toLowerCase() + ' beraturan?', visual: null, answer: 'reg',
    choices: opsiGambar([{ v: 'reg', titik: reg, why: null }, ...[0, 1, 2].map((i) => ({ v: 'tidak' + i, titik: titikSegiBanyak(n, false), why: 'Sisi-sisinya tidak sama panjang. Bangun beraturan semua sisinya bertanda sama.' }))]),
    ...ptj('Segi banyak beraturan punya semua sisi sama panjang dan semua sudut sama besar.', 'Cari bangun yang semua sisinya bertanda sama dan bentuknya rapi seperti bunga yang simetris.', 'Contoh: sarang lebah berbentuk segi enam beraturan.', { type: 'poligon', titik: titikSegiBanyak(n === 6 ? 5 : 6, true), tandai: true }),
  };
}
// G24: menyusun dan mengurai bangun datar
const SEGI6: Titik[] = [[0, 0], [1, 0], [1.5, RT3], [1, 2 * RT3], [0, 2 * RT3], [-0.5, RT3]];
const PUSAT6: Titik = [0.5, RT3];
const kotak = (x: number, y: number, w = 1, h = 1): Titik[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const TRAP3: Titik[] = [[0, 0], [2, 0], [1.5, RT3], [0.5, RT3]];
const TRI3: Titik[][] = [[[0, 0], [1, 0], [0.5, RT3]], [[1, 0], [1.5, RT3], [0.5, RT3]], [[1, 0], [2, 0], [1.5, RT3]]];
export const KEPING2: Record<string, { nama: string; titik: Titik[] }> = {
  segitiga: { nama: 'segitiga sama sisi', titik: [[0, 0], [1, 0], [0.5, RT3]] },
  belahKetupat: { nama: 'belah ketupat', titik: [[0, 0], [1, 0], [1.5, RT3], [0.5, RT3]] },
  trapesium: { nama: 'trapesium', titik: TRAP3 },
  persegi: { nama: 'persegi kecil', titik: kotak(0, 0) },
  segitigaSiku: { nama: 'segitiga siku-siku', titik: [[0, 0], [1, 0], [0, 1]] },
  persegiPanjang: { nama: 'persegi panjang kecil', titik: kotak(0, 0, 2, 1) },
};
const segitigaKotak = (x: number, y: number): Titik[][] => [[[x, y], [x + 1, y], [x, y + 1]], [[x + 1, y], [x + 1, y + 1], [x, y + 1]]];
export const TUTUP: { nama: string; luar: Titik[]; keping: string; isi: Titik[][] }[] = [
  { nama: 'segi enam', luar: SEGI6, keping: 'segitiga', isi: SEGI6.map((v, i) => [PUSAT6, v, SEGI6[(i + 1) % 6]]) },
  { nama: 'segi enam', luar: SEGI6, keping: 'belahKetupat', isi: [[SEGI6[0], SEGI6[1], SEGI6[2], PUSAT6], [SEGI6[2], SEGI6[3], SEGI6[4], PUSAT6], [SEGI6[4], SEGI6[5], SEGI6[0], PUSAT6]] },
  { nama: 'segi enam', luar: SEGI6, keping: 'trapesium', isi: [[SEGI6[0], SEGI6[1], SEGI6[2], SEGI6[5]], [SEGI6[2], SEGI6[3], SEGI6[4], SEGI6[5]]] },
  { nama: 'trapesium', luar: TRAP3, keping: 'segitiga', isi: TRI3 },
  { nama: 'belah ketupat', luar: KEPING2.belahKetupat.titik, keping: 'segitiga', isi: TRI3.slice(0, 2) },
  { nama: 'persegi', luar: kotak(0, 0, 2, 2), keping: 'persegi', isi: [kotak(0, 0), kotak(1, 0), kotak(0, 1), kotak(1, 1)] },
  { nama: 'persegi panjang', luar: kotak(0, 0, 3, 2), keping: 'persegi', isi: [0, 1, 2].flatMap((x) => [kotak(x, 0), kotak(x, 1)]) },
  { nama: 'persegi', luar: kotak(0, 0, 2, 2), keping: 'segitigaSiku', isi: [...segitigaKotak(0, 0), ...segitigaKotak(1, 0), ...segitigaKotak(0, 1), ...segitigaKotak(1, 1)] },
  { nama: 'persegi panjang', luar: kotak(0, 0, 4, 2), keping: 'persegiPanjang', isi: [kotak(0, 0, 2, 1), kotak(2, 0, 2, 1), kotak(0, 1, 2, 1), kotak(2, 1, 2, 1)] },
  { nama: 'persegi panjang', luar: kotak(0, 0, 2, 1), keping: 'segitigaSiku', isi: [...segitigaKotak(0, 0), ...segitigaKotak(1, 0)] },
];
export const GABUNG2: { bagian: Titik[][]; jadi: string }[] = [
  { bagian: segitigaKotak(0, 0), jadi: 'persegi' },
  { bagian: [[[0, 0], [2, 0], [0, 1]], [[2, 0], [2, 1], [0, 1]]], jadi: 'persegiPanjang' },
  { bagian: [[[0, 0], [1, 0], [1, 2]], [[2, 2], [1, 2], [1, 0]]], jadi: 'jajarGenjang' },
  { bagian: [[[0, 0], [1, 0], [1, 2]], [[1, 0], [2, 0], [1, 2]]], jadi: 'segitiga' },
  { bagian: TRI3.slice(0, 2), jadi: 'belahKetupat' },
  { bagian: TRI3, jadi: 'trapesium' },
  { bagian: [[SEGI6[0], SEGI6[1], SEGI6[2], SEGI6[5]], [SEGI6[2], SEGI6[3], SEGI6[4], SEGI6[5]]], jadi: 'segiEnam' },
  { bagian: [kotak(0, 0), [[1, 0], [2, 0], [1, 1]]], jadi: 'trapesium' },
  { bagian: [kotak(0, 0), kotak(1, 0)], jadi: 'persegiPanjang' },
  { bagian: [[[0, 0], [1, 0], [1, 1]], kotak(1, 0, 2, 1), [[3, 0], [4, 0], [3, 1]]], jadi: 'trapesium' },
  { bagian: [[[0, 0], [1, 0], [1, 1]], kotak(1, 0), kotak(2, 0)], jadi: 'trapesium' },
];
export const URAI: { bagian: Titik[][]; jadi: string }[] = [
  { bagian: [[[0, 0], [1, 0], [1, 1]], [[0, 0], [1, 1], [0, 1]]], jadi: 'segitiga' },
  { bagian: [kotak(0, 0), kotak(1, 0)], jadi: 'persegi' },
  { bagian: [kotak(0, 0, 2, 1), kotak(2, 0, 2, 1)], jadi: 'persegiPanjang' },
  { bagian: [kotak(0, 0), kotak(1, 0), kotak(0, 1), kotak(1, 1)], jadi: 'persegi' },
  { bagian: [[SEGI6[0], SEGI6[1], SEGI6[2], SEGI6[5]], [SEGI6[2], SEGI6[3], SEGI6[4], SEGI6[5]]], jadi: 'trapesium' },
  { bagian: [[SEGI6[0], SEGI6[1], SEGI6[2], PUSAT6], [SEGI6[2], SEGI6[3], SEGI6[4], PUSAT6], [SEGI6[4], SEGI6[5], SEGI6[0], PUSAT6]], jadi: 'belahKetupat' },
  { bagian: TRI3, jadi: 'segitiga' },
  { bagian: [[[0, 0], [2, 0], [3, 1]], [[0, 0], [3, 1], [1, 1]]], jadi: 'segitiga' },
  { bagian: [[[0, 0], [2, 0], [2, 1]], [[0, 0], [2, 1], [0, 1]]], jadi: 'segitiga' },
  { bagian: [kotak(0, 0, 2, 1), kotak(0, 1, 2, 1)], jadi: 'persegiPanjang' },
];
const NAMA_JADI = ['segitiga', 'persegi', 'persegiPanjang', 'jajarGenjang', 'belahKetupat', 'trapesium', 'segiEnam'];
function genG24(): Soal {
  const r = Math.random();
  if (r < 0.4) {
    const t = pick(TUTUP), ans = t.isi.length;
    return {
      node: 'g24', kind: 'berapaPerlu', prompt: 'Berapa ' + KEPING2[t.keping].nama + ' seperti di samping yang diperlukan untuk menutup ' + t.nama + ' ini tanpa celah?', visual: { type: 'tutup', luar: t.luar, keping: KEPING2[t.keping].titik }, answer: ans,
      choices: susun(ans, [{ v: t.luar.length !== ans ? t.luar.length : null, why: 'Itu banyak sisi ' + t.nama + '. Kita menghitung potongan yang menutupnya.' }, { v: ans + 1, why: 'Kelebihan satu potongan. Potongan tidak boleh bertumpuk.' }, { v: ans - 1, why: 'Masih ada celah yang belum tertutup.' }, { v: ans * 2, why: 'Terlalu banyak. Bayangkan potongannya diletakkan satu per satu sampai penuh.' }], 4, { max: 40 }),
      hints: ['Bayangkan potongan-potongan diletakkan di dalam ' + t.nama + ' tanpa celah dan tanpa bertumpuk.', 'Potongan bisa diputar. Berapa potongan yang muat di sepanjang satu sisi?',
        'Lihat ' + t.nama + ' yang sudah diisi beberapa potongan.', 'Lanjutkan memasang potongan dari yang sudah terpasang, sampai ' + t.nama + ' penuh. Hitung semua potongan.',
        contohLain(() => 'Contoh: persegi besar 2 × 2 bisa ditutup 4 persegi kecil.')],
      hintVisual: { type: 'tutup', luar: t.luar, keping: KEPING2[t.keping].titik, isi: t.isi.slice(0, Math.max(1, Math.floor(ans / 2))) },
    };
  }
  if (r < 0.7) {
    const g = pick(GABUNG2), ans = g.jadi;
    return {
      node: 'g24', kind: 'gabungJadi', prompt: 'Potongan-potongan ini digabung tanpa celah seperti arah panah. Jadi bangun apa?', visual: { type: 'keping', bagian: g.bagian, pisah: true }, answer: ans,
      choices: susunP({ v: ans, label: NAMA_BANGUN2[ans], why: null }, shuffle(NAMA_JADI.filter((x) => x !== ans)).slice(0, 3).map((x) => ({ v: x, label: NAMA_BANGUN2[x], why: 'Bayangkan potongannya digeser sampai menempel. Hitung sisi luar dan periksa sudutnya.' }))),
      hints: ['Bayangkan potongan-potongan digeser mengikuti panah sampai menempel.', 'Setelah digabung, garis di tengah hilang. Lihat hanya garis luarnya.',
        'Lihat potongan yang sudah digabung.', 'Hitung sisi luar bangun gabungan, lalu periksa sisi yang sama panjang, sejajar, atau sudut siku-sikunya.',
        contohLain(() => 'Contoh: dua segitiga sama sisi yang digabung menjadi belah ketupat.')],
      hintVisual: { type: 'keping', bagian: g.bagian, pisah: false },
    };
  }
  const u = pick(URAI), ans = u.jadi;
  return {
    node: 'g24', kind: 'urai', prompt: 'Bangun ini dipotong sepanjang garis putus-putus. Potongannya berbentuk apa?', visual: { type: 'keping', bagian: u.bagian, pisah: false }, answer: ans,
    choices: susunP({ v: ans, label: NAMA_BANGUN2[ans], why: null }, shuffle(NAMA_JADI.filter((x) => x !== ans)).slice(0, 3).map((x) => ({ v: x, label: NAMA_BANGUN2[x], why: 'Lihat satu potongan saja. Hitung sisinya dan periksa sudutnya.' }))),
    hints: ['Garis putus-putus adalah garis potongnya. Bayangkan potongannya dipisahkan.', 'Lihat satu potongan saja. Berapa sisinya?',
      'Lihat potongan-potongan yang sudah dipisahkan.', 'Hitung sisi satu potongan, lalu periksa sisi yang sama panjang dan sudut siku-sikunya.',
      contohLain(() => 'Contoh: persegi yang dipotong dari pojok ke pojok menjadi dua segitiga siku-siku.')],
    hintVisual: { type: 'keping', bagian: u.bagian, pisah: true },
  };
}
// Tambahan: jaring-jaring
/** Menggulingkan dadu di atas petak-petak. Jaring-jaring kubus bila keenam muka berbeda. */
export function lipatKubus(sel: number[][]): boolean {
  if (sel.length !== 6) return false;
  type Dadu = { a: number; b: number; u: number; s: number; t: number; w: number };
  const key = (x: number, y: number) => x + ',' + y;
  const ada = new Set(sel.map((c) => key(c[0], c[1])));
  const muka = new Map<string, Dadu>();
  muka.set(key(sel[0][0], sel[0][1]), { a: 0, b: 1, u: 2, s: 3, t: 4, w: 5 });
  const antre = [sel[0]];
  while (antre.length) {
    const [x, y] = antre.shift()!, d = muka.get(key(x, y))!;
    const geser: [number, number, Dadu][] = [
      [1, 0, { a: d.w, b: d.t, u: d.u, s: d.s, t: d.a, w: d.b }],
      [-1, 0, { a: d.t, b: d.w, u: d.u, s: d.s, t: d.b, w: d.a }],
      [0, 1, { a: d.u, b: d.s, u: d.b, s: d.a, t: d.t, w: d.w }],
      [0, -1, { a: d.s, b: d.u, u: d.a, s: d.b, t: d.t, w: d.w }],
    ];
    for (const [dx, dy, nd] of geser) {
      const k = key(x + dx, y + dy);
      if (ada.has(k) && !muka.has(k)) { muka.set(k, nd); antre.push([x + dx, y + dy]); }
    }
  }
  return muka.size === 6 && new Set([...muka.values()].map((d) => d.b)).size === 6;
}
function heksomino(): number[][] {
  for (;;) {
    const sel = [[0, 0]];
    while (sel.length < 6) {
      const [x, y] = pick(sel), [dx, dy] = pick([[1, 0], [-1, 0], [0, 1], [0, -1]]);
      if (!sel.some((c) => c[0] === x + dx && c[1] === y + dy)) sel.push([x + dx, y + dy]);
    }
    const mx = Math.min(...sel.map((c) => c[0])), my = Math.min(...sel.map((c) => c[1]));
    return sel.map((c) => [c[0] - mx, c[1] - my]);
  }
}
const kanon = (sel: number[][]) => sel.map((c) => c.join(',')).sort().join(' ');
export const JARING_BANGUN: Record<string, { nama: string; sisi: string[] }> = {
  kubus: { nama: 'Kubus', sisi: ['persegi', 'persegi', 'persegi', 'persegi', 'persegi', 'persegi'] },
  balok: { nama: 'Balok', sisi: ['persegiPanjang', 'persegiPanjang', 'persegiPanjang', 'persegiPanjang', 'persegi', 'persegi'] },
  prisma: { nama: 'Prisma segitiga', sisi: ['segitiga', 'segitiga', 'persegiPanjang', 'persegiPanjang', 'persegiPanjang'] },
  limas: { nama: 'Limas segiempat', sisi: ['persegi', 'segitiga', 'segitiga', 'segitiga', 'segitiga'] },
};
function genG2J(): Soal {
  if (Math.random() < 0.6) {
    let benar: number[][];
    do { benar = heksomino(); } while (!lipatKubus(benar));
    const salah: number[][][] = [];
    const lihat = new Set([kanon(benar)]);
    while (salah.length < 3) { const h = heksomino(); if (!lipatKubus(h) && !lihat.has(kanon(h))) { lihat.add(kanon(h)); salah.push(h); } }
    const opsi = shuffle([{ v: 'jaring', sel: benar, why: null as string | null }, ...salah.map((s, i) => ({ v: 'bukan' + i, sel: s, why: 'Kalau dilipat, ada dua persegi yang bertumpuk dan satu sisi kubus tetap terbuka.' }))]);
    return {
      node: 'g2j', kind: 'jaringKubus', prompt: 'Mana yang merupakan jaring-jaring kubus?', visual: null, answer: 'jaring',
      choices: opsi.map((o, i) => ({ v: o.v, label: 'Gambar ' + 'ABCD'[i], why: o.why, gambar: { type: 'jaring', sel: o.sel } as Visual })),
      hints: ['Jaring-jaring kubus terdiri dari 6 persegi yang bisa dilipat menjadi kubus tanpa ada yang bertumpuk.', 'Pilih satu persegi sebagai alas. Lipat persegi lain ke atas satu per satu.',
        'Lihat jaring-jaring kubus berbentuk salib, salah satu contoh yang benar.', 'Kalau ada empat persegi berjajar, dua persegi lainnya harus berada di sisi yang berbeda, satu di atas dan satu di bawah deretan itu. Tidak boleh ada lima persegi berjajar.',
        contohLain(() => 'Contoh: bentuk salib (empat persegi berjajar dengan satu persegi di atas dan satu di bawah) adalah jaring-jaring kubus.')],
      hintVisual: { type: 'jaring', sel: [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]] },
    };
  }
  const b = pick(Object.keys(JARING_BANGUN));
  return {
    node: 'g2j', kind: 'jaringBangun', prompt: 'Jaring-jaring ini bisa dilipat menjadi bangun apa?', visual: { type: 'jaringBangun', b }, answer: b,
    choices: susunP({ v: b, label: JARING_BANGUN[b].nama, why: null }, Object.keys(JARING_BANGUN).filter((x) => x !== b).map((x) => ({ v: x, label: JARING_BANGUN[x].nama, why: JARING_BANGUN[x].nama + ' punya ' + JARING_BANGUN[x].sisi.length + ' sisi. Hitung dan lihat bentuk sisi pada jaring-jaringnya.' }))),
    hints: ['Hitung banyak bangun datar pada jaring-jaring, lalu lihat bentuknya.', 'Kubus punya 6 persegi. Balok punya 6 sisi persegi panjang. Prisma segitiga punya 2 segitiga. Limas segiempat punya 4 segitiga.',
      'Bayangkan jaring-jaring dilipat pada garis-garisnya.', 'Hitung segitiga pada jaring-jaring. Kalau tidak ada segitiga, periksa apakah semua sisinya persegi.',
      contohLain(() => 'Contoh: jaring-jaring dengan satu persegi di tengah dan empat segitiga di sekelilingnya menjadi limas segiempat.')],
    hintVisual: { type: 'jaringBangun', b },
  };
}
// Tambahan: koordinat
const kd = (x: number, y: number) => '(' + x + ', ' + y + ')';
function titikKoord(): { n: string; x: number; y: number }[] {
  for (;;) {
    const x = ri(1, 6), y = ri(1, 6);
    if (x === y) continue;
    const t = [{ n: 'A', x, y }, { n: 'B', x: y, y: x }];
    while (t.length < 4) { const p = { n: 'CD'[t.length - 2], x: ri(0, 6), y: ri(0, 6) }; if (!t.some((q) => q.x === p.x && q.y === p.y)) t.push(p); }
    const nama = shuffle(['A', 'B', 'C', 'D']);
    return t.map((p, i) => ({ ...p, n: nama[i] }));
  }
}
function genG2K(): Soal {
  const r = Math.random(), titik = titikKoord(), bantu: Visual = { type: 'koord', titik, maks: 6, bantu: true };
  const ptj = (h4: string): string[] => ['Koordinat ditulis (mendatar, tegak): angka pertama ke kanan, angka kedua ke atas.', 'Mulai dari titik (0, 0) di pojok kiri bawah.', 'Lihat garis bantu dari titik ke sumbu mendatar dan sumbu tegak.', h4,
    contohLain(() => 'Contoh: titik (2, 5) berada 2 langkah ke kanan, lalu 5 langkah ke atas.')];
  if (r < 0.35) {
    const p = titik[0];
    return {
      node: 'g2k', kind: 'bacaKoord', prompt: 'Titik mana yang letaknya di ' + kd(p.x, p.y) + '?', visual: { type: 'koord', titik, maks: 6 }, answer: p.n,
      choices: susunP({ v: p.n, label: 'Titik ' + p.n, why: null }, titik.slice(1).map((q) => ({ v: q.n, label: 'Titik ' + q.n, why: q.x === p.y && q.y === p.x ? 'Urutannya terbalik. Angka pertama ke kanan, angka kedua ke atas.' : 'Titik ini di ' + kd(q.x, q.y) + '. Hitung lagi langkahnya.' }))),
      hints: ptj('Dari (0, 0), melangkah ' + p.x + ' ke kanan, lalu ' + p.y + ' ke atas. Titik apa yang kamu temukan?'), hintVisual: bantu,
    };
  }
  if (r < 0.7) {
    const p = titik[0], benar = kd(p.x, p.y);
    return {
      node: 'g2k', kind: 'tulisKoord', prompt: 'Di mana letak titik ' + p.n + '?', visual: { type: 'koord', titik, maks: 6 }, answer: benar,
      choices: susunP({ v: benar, why: null }, [kd(p.y, p.x), kd(p.x + 1, p.y), kd(p.x, p.y - 1 >= 0 ? p.y - 1 : p.y + 1)].map((x) => ({ v: x, why: x === kd(p.y, p.x) ? 'Urutannya terbalik. Tulis dulu langkah ke kanan, baru langkah ke atas.' : 'Hitung lagi langkahnya dari (0, 0).' }))),
      hints: ptj('Dari titik ' + p.n + ', tarik garis lurus ke bawah sampai sumbu mendatar, lalu ke kiri sampai sumbu tegak. Tulis angka mendatar dulu.'), hintVisual: bantu,
    };
  }
  const p = titik[0], kanan = Math.random() < 0.5, d = ri(1, 3);
  const nx = kanan ? p.x + d : p.x, ny = kanan ? p.y : p.y + d, benar = kd(nx, ny);
  return {
    node: 'g2k', kind: 'geserKoord', prompt: 'Titik ' + p.n + ' di ' + kd(p.x, p.y) + ' digeser ' + d + ' langkah ke ' + (kanan ? 'kanan' : 'atas') + '. Di mana sekarang?', visual: { type: 'koord', titik: [p], maks: 9 }, answer: benar,
    choices: susunP({ v: benar, why: null }, [kanan ? kd(p.x, p.y + d) : kd(p.x + d, p.y), kd(p.x + d, p.y + d), kanan ? kd(p.x + d - 1, p.y) : kd(p.x, p.y + d + 1)].map((x) => ({ v: x, why: 'Geser ke ' + (kanan ? 'kanan mengubah angka pertama' : 'atas mengubah angka kedua') + ' saja.' }))),
    hints: ptj('Geser ke kanan mengubah angka pertama, geser ke atas mengubah angka kedua. Angka yang lain tetap.'), hintVisual: { type: 'koord', titik: [p], maks: 9, bantu: true },
  };
}

// =====================================================================
// Zona Analisis Data dan Peluang
// =====================================================================
export const KONTEKS_TABEL = [
  { judul: 'Pengunjung perpustakaan', kolom: ['Hari', 'Pengunjung'], label: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'], satuan: 'pengunjung', baca: (l: string) => 'Berapa pengunjung perpustakaan pada hari ' + l + '?', paling: (b: boolean) => 'Pada hari apa pengunjung paling ' + (b ? 'banyak' : 'sedikit') + '?', beda: (a: string, b: string) => 'Berapa lebih banyak pengunjung hari ' + a + ' daripada hari ' + b + '?', total: 'Berapa pengunjung semuanya?' },
  { judul: 'Hasil panen kebun sekolah', kolom: ['Sayur', 'Banyak ikat'], label: ['bayam', 'kangkung', 'sawi', 'selada'], satuan: 'ikat', baca: (l: string) => 'Berapa ikat ' + l + ' yang dipanen?', paling: (b: boolean) => 'Sayur apa yang paling ' + (b ? 'banyak' : 'sedikit') + ' dipanen?', beda: (a: string, b: string) => 'Berapa ikat lebih banyak ' + a + ' daripada ' + b + '?', total: 'Berapa ikat sayur yang dipanen semuanya?' },
  { judul: 'Buku yang dibaca bulan ini', kolom: ['Nama', 'Banyak buku'], label: ['Dina', 'Raka', 'Sinta', 'Bima'], satuan: 'buku', baca: (l: string) => 'Berapa buku yang dibaca ' + l + '?', paling: (b: boolean) => 'Siapa yang membaca buku paling ' + (b ? 'banyak' : 'sedikit') + '?', beda: (a: string, b: string) => 'Berapa buku lebih banyak yang dibaca ' + a + ' daripada ' + b + '?', total: 'Berapa buku yang dibaca semuanya?' },
];
/** Data dengan nilai berbeda-beda (supaya paling banyak dan paling sedikit tunggal). */
function dataUnik(label: string[], lo: number, hi: number, maxK = 4): { label: string; n: number }[] {
  const k = Math.min(label.length, maxK), ns = shuffle(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)).slice(0, k);
  return shuffle(label).slice(0, k).map((l, i) => ({ label: l, n: ns[i] }));
}
function soalData(node: NodeId, kindAwal: string, baris: { label: string; n: number }[], K: (typeof KONTEKS_TABEL)[number], vis: Visual, hv: Visual, cara: string): Soal {
  const r = Math.random(), pilihNama = (x: string) => (K.kolom[0] === 'Hari' || K.kolom[0] === 'Nama' ? x : besar1(x));
  const ns = baris.map((b) => b.n);
  if (r < 0.3) {
    const x = pick(baris), lain = baris.find((b) => b !== x)!;
    return {
      node, kind: 'baca' + kindAwal, prompt: K.baca(x.label), visual: vis, answer: x.n,
      choices: susun(x.n, [{ v: lain.n, why: 'Itu untuk ' + lain.label + '. Cari baris ' + x.label + '.' }, { v: ns.reduce((s, v) => s + v, 0), why: 'Itu jumlah semuanya. Kita hanya membaca ' + x.label + '.' }, { v: x.n + 1, why: 'Hampir! ' + cara }, { v: x.n - 1, why: 'Hampir! ' + cara }], 4, { max: 300 }),
      hints: ['Kita membaca satu data saja, yaitu ' + x.label + '.', 'Cari ' + x.label + ' lebih dulu, lalu baca nilainya.', 'Lihat gambar yang diberi garis bantu.', cara + ' Telusuri dari ' + x.label + ' ke angkanya.', contohLain(() => 'Contoh: kalau baris Kamis menunjukkan 12, berarti ada 12 pengunjung pada hari Kamis.')],
      hintVisual: hv,
    };
  }
  if (r < 0.55) {
    const banyak = Math.random() < 0.6, t = banyak ? Math.max(...ns) : Math.min(...ns), ans = baris.find((b) => b.n === t)!.label;
    return {
      node, kind: 'paling' + kindAwal, prompt: K.paling(banyak), visual: vis, answer: ans,
      choices: susunP({ v: ans, label: pilihNama(ans), why: null }, baris.filter((b) => b.label !== ans).map((b) => ({ v: b.label, label: pilihNama(b.label), why: 'Ada yang nilainya lebih ' + (banyak ? 'besar' : 'kecil') + '. Bandingkan semua nilainya.' }))),
      hints: ['Kita mencari yang nilainya paling ' + (banyak ? 'besar' : 'kecil') + '.', 'Bandingkan semua nilai satu per satu.', 'Lihat gambar yang diberi garis bantu.', 'Tulis semua nilainya, lalu cari yang paling ' + (banyak ? 'besar' : 'kecil') + '.', contohLain(() => 'Contoh: dari 12, 7, 15, dan 9, yang paling banyak 15.')],
      hintVisual: hv,
    };
  }
  if (r < 0.8) {
    const urut = baris.slice().sort((p, q) => q.n - p.n), a = urut[0], b = pick(urut.slice(1)), ans = a.n - b.n;
    return {
      node, kind: 'beda' + kindAwal, prompt: K.beda(a.label, b.label), visual: vis, answer: ans,
      choices: susun(ans, [{ v: a.n + b.n, why: 'Kita mencari selisihnya, bukan jumlahnya.' }, { v: a.n, why: 'Itu nilai ' + a.label + '. Kita mencari kelebihannya.' }, { v: b.n, why: 'Itu nilai ' + b.label + '.' }, { v: ans + 1, why: 'Hampir! Hitung lagi selisihnya.' }], 4, { max: 300 }),
      hints: ['Lebih banyak berapa artinya selisih dua data.', 'Baca nilai ' + a.label + ' dan nilai ' + b.label + '.', 'Lihat gambar yang diberi garis bantu.', 'Nilai ' + a.label + ': ' + a.n + '. Nilai ' + b.label + ': ' + b.n + '. Kurangkan yang besar dengan yang kecil.', contohLain(() => 'Contoh: 15 dan 9. Selisihnya 15 − 9 = 6.')],
      hintVisual: hv,
    };
  }
  const ans = ns.reduce((s, v) => s + v, 0);
  return {
    node, kind: 'total' + kindAwal, prompt: K.total, visual: vis, answer: ans,
    choices: susun(ans, [{ v: Math.max(...ns), why: 'Itu nilai terbesar saja. Jumlahkan semuanya.' }, { v: ans - ns[ns.length - 1], why: 'Ada data yang belum ikut dijumlahkan.' }, { v: ans + 10, why: 'Hampir! Jumlahkan lagi pelan-pelan.' }, { v: ans - 1, why: 'Hampir! Jumlahkan lagi pelan-pelan.' }], 4, { max: 300 }),
    hints: ['Semuanya berarti semua data dijumlahkan.', 'Baca setiap nilai, lalu jumlahkan.', 'Lihat gambar yang diberi garis bantu.', 'Nilainya ' + ns.join(', ') + '. Jumlahkan dua dulu, lalu tambahkan yang berikutnya.', contohLain(() => 'Contoh: 12 + 7 + 15 = 34.')],
    hintVisual: hv,
  };
}
// D21: tabel
function genD21(): Soal {
  const K = pick(KONTEKS_TABEL), baris = dataUnik(K.label, 4, 40);
  const vis: Visual = { type: 'tabel', judul: K.judul, kolom: K.kolom, baris };
  return soalData('d21', 'Tabel', baris, K, vis, vis, 'Baca angka di baris yang tepat.');
}
// D22: piktogram dengan kunci
export const BUAH2 = ['apel', 'jeruk', 'pisang', 'anggur'];
function genD22(): Soal {
  const r = Math.random(), kunci = 2;
  const baris = shuffle(BUAH2).slice(0, ri(3, 4)).map((id, i, arr) => ({ id, n: 0, i, arr }));
  const ns = shuffle([2, 4, 6, 8, 10, 12, 14, 16]).slice(0, baris.length);
  const data = baris.map((b, i) => ({ id: b.id, n: ns[i] }));
  const vis: Visual = { type: 'pikto2', baris: data, kunci }, hv: Visual = { type: 'pikto2', baris: data, kunci, bantu: true };
  const kataKunci = 'Lihat kuncinya: satu gambar berarti ' + kunci + ' anak.';
  if (r < 0.4) {
    const x = pick(data);
    return {
      node: 'd22', kind: 'bacaPikto2', prompt: 'Berapa anak yang suka ' + x.id + '?', visual: vis, answer: x.n,
      choices: susun(x.n, [{ v: x.n / kunci, why: 'Itu banyak gambarnya. ' + kataKunci }, { v: x.n + kunci, why: 'Hitung lagi gambarnya.' }, { v: x.n - kunci, why: 'Hitung lagi gambarnya.' }, { v: x.n + 1, why: kataKunci }], 4, { max: 100 }),
      hints: ['Pada piktogram ini, satu gambar tidak berarti satu anak.', kataKunci, 'Lihat angka di bawah setiap gambar: 2, 4, 6, dan seterusnya.', 'Hitung gambar di baris ' + x.id + ', lalu hitung loncat ' + kunci + '-' + kunci + ' untuk setiap gambar.', contohLain(() => 'Contoh: 5 gambar dengan kunci 2 anak berarti 2, 4, 6, 8, 10 anak.')],
      hintVisual: hv,
    };
  }
  if (r < 0.7) {
    const N = pick([2, 4, 6, 8, 10, 12, 14, 16, 18]), id = pick(BUAH2), ans = N / kunci;
    const sisa = data.filter((d) => d.id !== id).slice(0, 3);
    return {
      node: 'd22', kind: 'gambarPikto2', prompt: 'Ada ' + N + ' anak yang suka ' + id + '. Berapa gambar yang perlu digambar di piktogram ini?', visual: { type: 'pikto2', baris: sisa, kunci }, answer: ans,
      choices: susun(ans, [{ v: N, why: 'Satu gambar berarti ' + kunci + ' anak, jadi gambarnya lebih sedikit dari banyak anak.' }, { v: N * kunci <= 100 ? N * kunci : null, why: 'Gambarnya tidak dikali, tetapi dibagi dengan ' + kunci + '.' }, { v: ans + 1, why: 'Hitung lagi: setiap gambar mewakili ' + kunci + ' anak.' }, { v: ans - 1 > 0 ? ans - 1 : null, why: 'Hitung lagi: setiap gambar mewakili ' + kunci + ' anak.' }], 4, { max: 100 }),
      hints: ['Kita menggambar piktogram untuk ' + N + ' anak.', kataKunci, 'Lihat angka di bawah gambar baris lain: setiap gambar menambah ' + kunci + '.', 'Hitung loncat ' + kunci + '-' + kunci + ' sampai ' + N + ' sambil menghitung gambarnya, atau bagi ' + N + ' dengan ' + kunci + '.', contohLain(() => 'Contoh: 12 anak dengan kunci 2 anak berarti 6 gambar.')],
      hintVisual: hv,
    };
  }
  const urut = data.slice().sort((p, q) => q.n - p.n), a = urut[0], b = pick(urut.slice(1)), ans = a.n - b.n;
  return {
    node: 'd22', kind: 'selisihPikto2', prompt: 'Berapa lebih banyak anak yang suka ' + a.id + ' daripada ' + b.id + '?', visual: vis, answer: ans,
    choices: susun(ans, [{ v: ans / kunci, why: 'Itu selisih banyak gambarnya. ' + kataKunci }, { v: a.n + b.n, why: 'Kita mencari selisihnya, bukan jumlahnya.' }, { v: a.n, why: 'Itu banyak anak yang suka ' + a.id + '.' }, { v: ans + kunci, why: 'Hitung lagi gambar yang tidak berpasangan.' }], 4, { max: 100 }),
    hints: ['Kita membandingkan baris ' + a.id + ' dan baris ' + b.id + '.', kataKunci, 'Lihat angka di bawah gambar setiap baris.', 'Hitung gambar ' + a.id + ' yang tidak punya pasangan di baris ' + b.id + ', lalu kalikan dengan ' + kunci + '.', contohLain(() => 'Contoh: 7 gambar dan 4 gambar, selisihnya 3 gambar. Dengan kunci 2, selisihnya 6 anak.')],
    hintVisual: hv,
  };
}
// D23: diagram batang
export const HEWAN = ['kucing', 'ikan', 'burung', 'kelinci', 'ayam'];
const SUMBU_HEWAN: Sumbu = { x: 'Hewan peliharaan', y: 'Banyak murid' }, SUMBU_BUAH: Sumbu = { x: 'Buah', y: 'Banyak anak' };
const KONTEKS_BATANG = { judul: 'Hewan peliharaan murid kelas 3', kolom: ['Hewan', 'Banyak murid'], label: HEWAN, satuan: 'murid', baca: (l: string) => 'Berapa murid yang memelihara ' + l + '?', paling: (b: boolean) => 'Hewan apa yang paling ' + (b ? 'banyak' : 'sedikit') + ' dipelihara?', beda: (a: string, b: string) => 'Berapa murid lebih banyak yang memelihara ' + a + ' daripada ' + b + '?', total: 'Berapa murid yang ditanya semuanya?' };
function genD23(): Soal {
  const baris = dataUnik(HEWAN, 1, 12, ri(3, 5));
  return soalData('d23', 'Batang', baris, KONTEKS_BATANG, { type: 'batang', judul: KONTEKS_BATANG.judul, sumbu: SUMBU_HEWAN, baris, maks: 12 }, { type: 'batang', judul: KONTEKS_BATANG.judul, sumbu: SUMBU_HEWAN, baris, maks: 12, bantu: true }, 'Lihat garis bantu di puncak batang, lalu telusuri ke angka di kiri.');
}
// D24: menyajikan data dalam diagram batang
const ubahData = (b: { label: string; n: number }[], cara: number): { label: string; n: number }[] => {
  const c = b.map((x) => ({ ...x }));
  if (cara === 0) { const t = c[0].n; c[0].n = c[1].n; c[1].n = t; }
  else if (cara === 1) c[c.length - 1].n = c[c.length - 1].n + (c[c.length - 1].n <= 10 ? 2 : -2);
  else if (cara === 2) c.forEach((x) => { x.n = Math.min(12, x.n + 1); });
  else c[1].n = c[1].n > 1 ? c[1].n - 1 : c[1].n + 3;
  return c;
};
const sama = (a: { label: string; n: number }[], b: { label: string; n: number }[]) => a.every((x, i) => x.label === b[i].label && x.n === b[i].n);
function genD24(): Soal {
  const r = Math.random();
  if (r < 0.65) {
    const dariTurus = r < 0.3;
    const label = dariTurus ? shuffle(BUAH2).slice(0, 3) : shuffle(HEWAN).slice(0, ri(3, 4));
    const baris = dataUnik(label, 2, 11);
    const salah: { label: string; n: number }[][] = [];
    for (const c of shuffle([0, 1, 2, 3])) { const u = ubahData(baris, c); if (!sama(u, baris) && !salah.some((s) => sama(s, u))) salah.push(u); if (salah.length === 3) break; }
    const judul = dariTurus ? 'Buah kesukaan' : 'Hewan peliharaan';
    const opsi = shuffle([{ v: 'cocok', data: baris }, ...salah.map((s, i) => ({ v: 'salah' + i, data: s }))]);
    return {
      node: 'd24', kind: dariTurus ? 'turusKeBatang' : 'tabelKeBatang', prompt: 'Diagram batang mana yang cocok dengan ' + (dariTurus ? 'catatan turus' : 'tabel') + ' ini?',
      visual: dariTurus ? { type: 'turus', baris } : { type: 'tabel', judul, kolom: ['Hewan', 'Banyak'], baris }, answer: 'cocok',
      choices: opsi.map((o, i) => ({ v: o.v, label: 'Diagram ' + 'ABCD'[i], why: o.v === 'cocok' ? null : 'Ada batang yang tingginya tidak sama dengan datanya. Periksa setiap batang satu per satu.', gambar: { type: 'batang', judul, sumbu: dariTurus ? SUMBU_BUAH : SUMBU_HEWAN, baris: o.data, maks: 12 } as Visual })),
      hints: ['Setiap batang harus setinggi data' + (dariTurus ? ' turusnya' : ' di tabel') + '.', dariTurus ? 'Hitung turus setiap buah dulu. Satu ikat turus berisi 5.' : 'Baca setiap baris tabel dulu.',
        'Lihat diagram dengan garis bantu.', 'Periksa batang ' + baris[0].label + ' di setiap diagram. Coret diagram yang batangnya salah, lalu periksa batang berikutnya.',
        contohLain(() => 'Contoh: kalau tabel menulis kucing 5, batang kucing harus berhenti tepat di garis 5.')],
      hintVisual: { type: 'batang', judul, sumbu: dariTurus ? SUMBU_BUAH : SUMBU_HEWAN, baris: baris.map((b, i) => ({ label: b.label, n: i === 0 ? b.n : null })), maks: 12, bantu: true },
    };
  }
  const baris = dataUnik(HEWAN, 2, 11, 3);
  const teks = (d: { label: string; n: number }[]) => d.map((x) => besar1(x.label) + ' ' + x.n).join(', ');
  const salah = [ubahData(baris, 0), ubahData(baris, 1), ubahData(baris, 3)].map(teks).filter((t, i, arr) => t !== teks(baris) && arr.indexOf(t) === i);
  return {
    node: 'd24', kind: 'batangKeTabel', prompt: 'Data mana yang cocok dengan diagram batang ini?', visual: { type: 'batang', judul: 'Hewan peliharaan', sumbu: SUMBU_HEWAN, baris, maks: 12 }, answer: teks(baris),
    choices: susunP({ v: teks(baris), why: null }, salah.map((t) => ({ v: t, why: 'Ada data yang tidak sama dengan tinggi batangnya. Baca setiap batang lagi.' }))),
    hints: ['Baca tinggi setiap batang, lalu cocokkan dengan pilihan.', 'Telusuri puncak setiap batang ke angka di sumbu kiri.', 'Lihat diagram dengan garis bantu.', 'Baca batang ' + baris[0].label + ' dulu, lalu coret pilihan yang tidak sesuai.',
      contohLain(() => 'Contoh: batang ikan berhenti di garis 4, jadi datanya ikan 4.')],
    hintVisual: { type: 'batang', judul: 'Hewan peliharaan', sumbu: SUMBU_HEWAN, baris, maks: 12, bantu: true },
  };
}
// Tambahan: diagram titik (dot plot)
function genD2D(): Soal {
  const r = Math.random(), lo = 0;
  let nilai: number[];
  do { nilai = Array.from({ length: 5 }, () => ri(0, 6)); } while (nilai.filter((x) => x === Math.max(...nilai)).length > 1 || nilai.reduce((s, x) => s + x, 0) < 8);
  const vis: Visual = { type: 'dotplot', judul: 'Banyak saudara kandung', sumbu: { x: 'Banyak saudara kandung', y: 'Banyak anak' }, lo, nilai, satuan: 'saudara' };
  const hint3 = 'Lihat diagram titik yang diberi nomor pada setiap titik.';
  if (r < 0.4) {
    const x = ri(0, 4), ans = nilai[x];
    return {
      node: 'd2d', kind: 'bacaDot', prompt: 'Berapa anak yang punya ' + x + ' saudara kandung?', visual: vis, answer: ans,
      choices: susun(ans, [{ v: x !== ans ? x : null, why: 'Itu banyak saudaranya. Kita menghitung titik di atas angka ' + x + '.' }, { v: ans + 1, why: 'Hampir! Hitung lagi titiknya.' }, { v: ans > 0 ? ans - 1 : null, why: 'Hampir! Hitung lagi titiknya.' }, { v: nilai[(x + 1) % 5] !== ans ? nilai[(x + 1) % 5] : null, why: 'Itu kolom di sebelahnya.' }], 4, { max: 50 }),
      hints: ['Setiap titik mewakili satu anak.', 'Cari angka ' + x + ' di garis bawah, lalu hitung titik di atasnya.', hint3, 'Telusuri tumpukan titik di atas angka ' + x + ' dari bawah ke atas.', contohLain(() => 'Contoh: kalau di atas angka 3 ada 4 titik, berarti 4 anak punya 3 saudara.')],
      hintVisual: { ...vis, satuan: 'nomor' },
    };
  }
  if (r < 0.7) {
    const ans = nilai.indexOf(Math.max(...nilai));
    return {
      node: 'd2d', kind: 'modusDot', prompt: 'Banyak saudara kandung berapa yang paling sering?', visual: vis, answer: ans,
      choices: susun(ans, [{ v: Math.max(...nilai) !== ans ? Math.max(...nilai) : null, why: 'Itu banyak anaknya. Kita mencari angka di bawah tumpukan paling tinggi.' }, ...[0, 1, 2, 3, 4].filter((x) => x !== ans).map((x) => ({ v: x, why: 'Tumpukan titik di atas angka ' + x + ' bukan yang paling tinggi.' }))], 4, { max: 10 }),
      hints: ['Yang paling sering adalah tumpukan titik paling tinggi.', 'Bandingkan tinggi setiap tumpukan.', hint3, 'Cari tumpukan tertinggi, lalu baca angka di bawahnya.', contohLain(() => 'Contoh: kalau tumpukan tertinggi ada di atas angka 1, maka 1 saudara paling sering.')],
      hintVisual: { ...vis, satuan: 'nomor' },
    };
  }
  const ans = nilai.reduce((s, x) => s + x, 0);
  return {
    node: 'd2d', kind: 'totalDot', prompt: 'Berapa anak yang ditanya semuanya?', visual: vis, answer: ans,
    choices: susun(ans, [{ v: 5, why: 'Itu banyak pilihan angkanya. Hitung semua titik.' }, { v: nilai.reduce((s, x, i) => s + x * i, 0) !== ans ? nilai.reduce((s, x, i) => s + x * i, 0) : null, why: 'Itu banyak semua saudaranya. Kita menghitung banyak anak, yaitu banyak titik.' }, { v: ans + 1, why: 'Hampir! Hitung lagi titiknya.' }, { v: ans - 1, why: 'Hampir! Ada titik yang terlewat.' }], 4, { max: 100 }),
    hints: ['Setiap titik mewakili satu anak yang ditanya.', 'Hitung titik di setiap kolom, lalu jumlahkan.', hint3, 'Banyak titik di setiap kolom: ' + nilai.join(', ') + '. Jumlahkan semuanya.', contohLain(() => 'Contoh: 2 + 4 + 3 + 1 + 0 = 10 anak.')],
    hintVisual: { ...vis, satuan: 'nomor' },
  };
}
// Tambahan: bahasa peluang
export const WARNA_KELERENG = ['merah', 'biru', 'kuning', 'hijau'];
export function kataPeluang(isi: Record<string, number>, w: string): string {
  const n = isi[w] || 0, total = Object.values(isi).reduce((s, x) => s + x, 0);
  return n === 0 ? 'mustahil' : n === total ? 'pasti' : 'mungkin';
}
function genD2P(): Soal {
  const r = Math.random();
  if (r < 0.65) {
    const jenis = pick(['pasti', 'mungkin', 'mustahil']);
    const warna = shuffle(WARNA_KELERENG);
    const isi: Record<string, number> = {};
    if (jenis === 'pasti') isi[warna[0]] = ri(3, 8);
    else { isi[warna[0]] = ri(1, 5); isi[warna[1]] = ri(1, 5); if (Math.random() < 0.5) isi[warna[2]] = ri(1, 4); }
    const w = jenis === 'mustahil' ? warna[3] : warna[0];
    const ans = kataPeluang(isi, w);
    const why: Record<string, string> = { pasti: 'Pasti berarti tidak ada kemungkinan lain. Apakah semua kelereng berwarna ' + w + '?', mungkin: 'Mungkin berarti bisa terjadi, bisa juga tidak. Apakah ada kelereng ' + w + ' di kantong, dan apakah ada warna lain?', mustahil: 'Mustahil berarti tidak bisa terjadi. Apakah benar tidak ada kelereng ' + w + ' di kantong?' };
    return {
      node: 'd2p', kind: 'kataPeluang', prompt: 'Tanpa melihat, kamu mengambil satu kelereng dari kantong ini. Mendapat kelereng ' + w + ' itu …', visual: { type: 'kantong', isi }, answer: ans,
      choices: ['pasti', 'mungkin', 'mustahil'].map((k) => ({ v: k, label: besar1(k), why: k === ans ? null : why[k] })),
      hints: ['Ada tiga kata: pasti (selalu terjadi), mungkin (bisa terjadi, bisa tidak), dan mustahil (tidak bisa terjadi).', 'Lihat isi kantong. Ada berapa kelereng ' + w + '? Ada warna lain?',
        'Lihat kantong dengan setiap warna dihitung.', 'Kalau semua kelereng berwarna ' + w + ', jawabannya selalu terjadi. Kalau tidak ada sama sekali, tidak bisa terjadi. Kalau ada sebagian, bisa terjadi bisa tidak.',
        contohLain(() => 'Contoh: kantong berisi 3 kelereng biru dan 2 merah. Mendapat kelereng kuning itu mustahil, karena tidak ada kelereng kuning.')],
      hintVisual: { type: 'kantong', isi },
    };
  }
  const [a, b] = shuffle(WARNA_KELERENG).slice(0, 2), na = ri(4, 9), nb = ri(1, na - 2);
  const isi: Record<string, number> = { [a]: na, [b]: nb };
  const lebih = Math.random() < 0.6, ans = lebih ? a : b, lain = ans === a ? b : a;
  return {
    node: 'd2p', kind: 'lebihMungkin', prompt: 'Warna mana yang ' + (lebih ? 'lebih' : 'kurang') + ' mungkin terambil?', visual: { type: 'kantong', isi }, answer: ans,
    choices: susunP({ v: ans, label: besar1(ans), why: null }, [{ v: lain, label: besar1(lain), why: 'Bandingkan banyak kelereng setiap warna. Makin banyak, makin mungkin terambil.' }, { v: 'sama', label: 'Sama saja', why: 'Banyak kelerengnya berbeda, jadi kemungkinannya juga berbeda.' }], 3),
    hints: ['Warna yang kelerengnya lebih banyak lebih mungkin terambil.', 'Hitung kelereng setiap warna.', 'Lihat kantong dengan setiap warna dihitung.', 'Bandingkan banyak kelereng ' + a + ' dan ' + b + '.',
      contohLain(() => 'Contoh: 7 kelereng hijau dan 2 kelereng kuning. Hijau lebih mungkin terambil.')],
    hintVisual: { type: 'kantong', isi },
  };
}

// =====================================================================
// Daftar level Pulau 2
// =====================================================================
export const NODES2: InfoNode[] = [
  { id: 'b21', zona: 'bilangan2', title: 'Bilangan sampai 10.000', short: 'Ribuan', gen: genB21,
    cp: 'CP fase B Bilangan: membaca, menulis, nilai tempat, menyusun dan mengurai bilangan cacah sampai 10.000', bisa: 'Membongkar bilangan empat angka menjadi ribuan, ratusan, puluhan, dan satuan',
    rumah: 'Baca harga barang di struk belanja atau nomor halaman buku tebal, lalu sebut nilai setiap angkanya.' },
  { id: 'b22', zona: 'bilangan2', title: 'Membandingkan dan mengurutkan', short: 'Urutkan', gen: genB22,
    cp: 'CP fase B Bilangan: membandingkan dan mengurutkan bilangan cacah sampai 10.000', bisa: 'Menaruh bilangan sampai 10.000 di garis bilangan dan mengurutkannya',
    rumah: 'Bandingkan harga dua barang yang ribuan rupiah, lalu urutkan tiga harga dari yang termurah.' },
  { id: 'b23', zona: 'bilangan2', title: 'Tambah dan kurang sampai 1.000', short: 'Bersusun', gen: genB23,
    cp: 'CP fase B Bilangan: penjumlahan dan pengurangan bilangan cacah sampai 1.000', bisa: 'Menjumlah dan mengurang sampai 1.000 dengan menyimpan dan meminjam',
    rumah: 'Jumlahkan dua harga belanja dengan cara bersusun di kertas, lalu cek bersama.' },
  { id: 'b24', zona: 'bilangan2', title: 'Perkalian sampai 100', short: 'Kali', gen: genB24,
    cp: 'CP fase B Bilangan: perkalian bilangan cacah sampai 100 dengan benda, gambar, dan simbol', bisa: 'Melihat perkalian sebagai baris dan kolom, lalu mengingat hasilnya',
    rumah: 'Hitung telur di wadah atau ubin lantai berbaris memakai perkalian, bukan satu per satu.' },
  { id: 'b25', zona: 'bilangan2', title: 'Pembagian sampai 100', short: 'Bagi', gen: genB25,
    cp: 'CP fase B Bilangan: pembagian bilangan cacah sampai 100', bisa: 'Membagi rata, membuat kelompok, dan memeriksa hasilnya dengan perkalian',
    rumah: 'Bagi kue atau buah sama banyak untuk anggota keluarga, lalu tuliskan kalimat pembagiannya.' },
  { id: 'b26', zona: 'bilangan2', title: 'Faktor dan kelipatan', short: 'Faktor', gen: genB26,
    cp: 'CP fase B Bilangan: mengenal faktor dan kelipatan', bisa: 'Mencari bilangan yang membagi habis dan bilangan yang muncul saat berhitung lompat',
    rumah: 'Susun 24 kancing menjadi baris-baris sama panjang dengan semua cara yang mungkin.' },
  { id: 'b27', zona: 'bilangan2', title: 'Pecahan dan pecahan senilai', short: 'Pecahan', gen: genB27,
    cp: 'CP fase B Bilangan: membandingkan pecahan satuan dan berpenyebut sama, pecahan senilai', bisa: 'Mengenali dua pecahan yang tampak berbeda tetapi sama besar',
    rumah: 'Potong roti atau martabak menjadi 2, 4, dan 8 bagian, lalu tunjukkan bahwa 1/2 sama dengan 2/4 dan 4/8.' },
  { id: 'b28', zona: 'bilangan2', title: 'Pecahan, desimal, persen', short: 'Persen', gen: genB28,
    cp: 'CP fase B Bilangan: menyatakan pecahan sebagai desimal dan persen', bisa: 'Menuliskan bagian yang sama sebagai pecahan, desimal, dan persen',
    rumah: 'Cari tulisan persen di kemasan atau label diskon, lalu bahas artinya per seratus.' },
  { id: 'b2n', zona: 'bilangan2', title: 'Bilangan negatif', short: 'Negatif', gen: genB2N, bonus: true,
    cp: 'Bilangan bulat negatif (fase D, dikenalkan lebih awal)', bisa: 'Membaca bilangan di bawah nol pada termometer',
    rumah: 'Lihat suhu di lemari pembeku atau ramalan cuaca kota dingin, lalu bandingkan mana yang lebih dingin.' },
  // ---------- Aljabar ----------
  { id: 'a21', zona: 'aljabar2', title: 'Kotak misteri penjumlahan', short: '+ misteri', gen: genA21,
    cp: 'CP fase B Aljabar: nilai yang belum diketahui pada kalimat penjumlahan sampai 100', bisa: 'Menemukan bilangan yang tersembunyi dalam penjumlahan',
    rumah: 'Sembunyikan beberapa kelereng di bawah gelas: "Ada 30 semuanya, yang terlihat 18. Berapa yang tersembunyi?"' },
  { id: 'a22', zona: 'aljabar2', title: 'Kotak misteri pengurangan', short: '− misteri', gen: genA22,
    cp: 'CP fase B Aljabar: nilai yang belum diketahui pada kalimat pengurangan sampai 100', bisa: 'Menemukan bilangan awal atau bilangan yang diambil dalam pengurangan',
    rumah: 'Main tebak uang jajan: "Uangku tinggal 15 ribu setelah membeli buku 20 ribu. Berapa uangku tadi?"' },
  { id: 'a23', zona: 'aljabar2', title: 'Pola bilangan naik dan turun', short: 'Pola', gen: genA23,
    cp: 'CP fase B Aljabar: pola bilangan membesar dan mengecil dengan penjumlahan dan pengurangan sampai 100', bisa: 'Menyebutkan aturan sebuah pola bilangan dan mengisi bagian yang kosong',
    rumah: 'Hitung mundur bergantian dengan lompatan 7 dari 100, lalu tebak aturannya.' },
  { id: 'a24', zona: 'aljabar2', title: 'Pola gambar berkembang', short: 'Tumbuh', gen: genA24,
    cp: 'CP fase B Aljabar: pola gambar atau objek sederhana yang berkembang', bisa: 'Meramalkan gambar tahap berikutnya dari pertambahannya',
    rumah: 'Susun korek api atau stik menjadi pola yang bertambah, lalu tebak berapa stik di tahap berikutnya.' },
  { id: 'a2k', zona: 'aljabar2', title: 'Pola bilangan persegi', short: 'Persegi', gen: genA2K, bonus: true,
    cp: 'Bilangan kuadrat (belum ada di CP fase B, dikenalkan lebih awal)', bisa: 'Melihat 1, 4, 9, 16 sebagai titik-titik yang membentuk persegi',
    rumah: 'Susun koin menjadi persegi 2 × 2, 3 × 3, dan 4 × 4, lalu hitung koinnya.' },
  // ---------- Pengukuran ----------
  { id: 'u21', zona: 'ukur2', title: 'Mengukur dengan penggaris', short: 'Penggaris', gen: genU21,
    cp: 'CP fase B Pengukuran: mengukur panjang benda dengan satuan baku', bisa: 'Mengukur dengan penggaris dan menebak ukuran benda yang masuk akal',
    rumah: 'Ukur pensil, buku, dan sendok dengan penggaris. Tebak dulu sebelum mengukur.' },
  { id: 'u22', zona: 'ukur2', title: 'Sentimeter dan meter', short: 'cm dan m', gen: genU22,
    cp: 'CP fase B Pengukuran: hubungan antarsatuan baku panjang (cm, m)', bisa: 'Menukar sentimeter dan meter sebelum membandingkan',
    rumah: 'Ukur tinggi badan dengan meteran, lalu tulis dalam meter dan sentimeter, juga dalam sentimeter saja.' },
  { id: 'u23', zona: 'ukur2', title: 'Gram dan kilogram', short: 'g dan kg', gen: genU23,
    cp: 'CP fase B Pengukuran: mengukur berat dengan satuan baku, hubungan g dan kg', bisa: 'Membaca timbangan dan menukar gram dengan kilogram',
    rumah: 'Baca berat bersih di kemasan makanan, lalu timbang buah dengan timbangan dapur.' },
  { id: 'u24', zona: 'ukur2', title: 'Luas dengan petak', short: 'Luas', gen: genU24,
    cp: 'CP fase B Pengukuran: mengukur dan mengestimasi luas dengan satuan tidak baku dan satuan baku', bisa: 'Menghitung petak untuk mengetahui luas, termasuk petak yang terpotong',
    rumah: 'Hitung ubin lantai kamar, atau tutup buku dengan kertas memo untuk mengukur luasnya.' },
  { id: 'u25', zona: 'ukur2', title: 'Volume dengan kubus', short: 'Volume', gen: genU25,
    cp: 'CP fase B Pengukuran: mengukur dan mengestimasi volume dengan satuan tidak baku dan satuan baku', bisa: 'Menghitung kubus satuan di dalam balok, juga yang tidak terlihat',
    rumah: 'Susun dadu atau kotak korek menjadi balok, lalu hitung berapa yang dipakai.' },
  { id: 'u2j', zona: 'ukur2', title: 'Jam 12 dan 24', short: 'Jam 24', gen: genU2J, bonus: true,
    cp: 'Sistem 24 jam (belum disebut di CP fase B, dikenalkan lebih awal)', bisa: 'Menulis pukul dalam sistem 12 jam dan 24 jam, lalu menghitung lama perjalanan',
    rumah: 'Baca jadwal kereta atau jadwal salat yang memakai format 24 jam bersama-sama.' },
  // ---------- Geometri ----------
  { id: 'g21', zona: 'geo2', title: 'Ciri segitiga', short: 'Segitiga', gen: genG21,
    cp: 'CP fase B Geometri: mendeskripsikan ciri segitiga', bisa: 'Membedakan segitiga menurut sisi dan sudutnya',
    rumah: 'Lipat kertas persegi menjadi segitiga, lalu bandingkan panjang sisi-sisinya.' },
  { id: 'g22', zona: 'geo2', title: 'Ciri segiempat', short: 'Segiempat', gen: genG22,
    cp: 'CP fase B Geometri: mendeskripsikan ciri segiempat', bisa: 'Membedakan segiempat menurut sisi yang sejajar, sama panjang, dan siku-siku',
    rumah: 'Cari bentuk persegi panjang, belah ketupat, dan trapesium di rumah atau di jalan, misalnya ubin, layang-layang, dan atap.' },
  { id: 'g23', zona: 'geo2', title: 'Segi banyak', short: 'Segi banyak', gen: genG23,
    cp: 'CP fase B Geometri: mendeskripsikan ciri segi banyak', bisa: 'Menamai segi banyak dan memeriksa apakah bentuknya beraturan',
    rumah: 'Amati rambu lalu lintas dan sarang lebah, lalu hitung sisinya.' },
  { id: 'g24', zona: 'geo2', title: 'Menyusun dan mengurai bangun', short: 'Susun', gen: genG24,
    cp: 'CP fase B Geometri: menyusun dan mengurai bangun datar dengan lebih dari satu cara', bisa: 'Menutup sebuah bangun dengan potongan kecil tanpa celah',
    rumah: 'Gunting kertas menjadi segitiga dan persegi, lalu susun menjadi bangun baru dengan beberapa cara.' },
  { id: 'g2j', zona: 'geo2', title: 'Jaring-jaring', short: 'Jaring', gen: genG2J, bonus: true,
    cp: 'Jaring-jaring bangun ruang (fase C, dikenalkan lebih awal)', bisa: 'Membayangkan kertas dilipat menjadi kubus atau bangun ruang lain',
    rumah: 'Buka kardus kemasan di sambungannya, lalu lihat jaring-jaringnya.' },
  { id: 'g2k', zona: 'geo2', title: 'Koordinat', short: 'Koordinat', gen: genG2K, bonus: true,
    cp: 'Koordinat (peta berpetak di fase C, bidang Kartesius di fase D)', bisa: 'Menunjuk letak dengan dua bilangan: ke kanan dulu, lalu ke atas',
    rumah: 'Main tebak letak di kertas berpetak: "harta karun ada di (3, 5)".' },
  // ---------- Data ----------
  { id: 'd21', zona: 'data2', title: 'Membaca tabel', short: 'Tabel', gen: genD21,
    cp: 'CP fase B Data: membaca dan menginterpretasi data dalam tabel', bisa: 'Mencari jawaban di tabel dengan membaca baris dan kolom yang tepat',
    rumah: 'Buat tabel jadwal piket atau tabel uang jajan seminggu, lalu tanyakan isinya.' },
  { id: 'd22', zona: 'data2', title: 'Piktogram dengan kunci', short: 'Piktogram', gen: genD22,
    cp: 'CP fase B Data: diagram gambar dan piktogram', bisa: 'Membaca diagram gambar yang satu gambarnya mewakili beberapa anak',
    rumah: 'Buat piktogram buah kesukaan keluarga, satu gambar untuk dua orang.' },
  { id: 'd23', zona: 'data2', title: 'Diagram batang', short: 'Batang', gen: genD23,
    cp: 'CP fase B Data: diagram batang dengan skala satu satuan', bisa: 'Membaca tinggi batang dan membandingkannya',
    rumah: 'Gambar diagram batang dari hasil bertanya hewan kesukaan teman-teman.' },
  { id: 'd24', zona: 'data2', title: 'Menyajikan data', short: 'Sajikan', gen: genD24,
    cp: 'CP fase B Data: menyajikan data dalam tabel dan diagram batang', bisa: 'Memilih diagram yang cocok dengan data yang sama',
    rumah: 'Ubah catatan turus menjadi diagram batang di kertas berpetak.' },
  { id: 'd2d', zona: 'data2', title: 'Diagram titik', short: 'Titik', gen: genD2D, bonus: true,
    cp: 'Diagram titik (belum ada di CP fase B, dikenalkan lebih awal)', bisa: 'Membaca diagram titik, satu titik untuk satu anak',
    rumah: 'Tanyakan banyak saudara kepada teman, lalu gambar satu titik untuk setiap jawaban.' },
  { id: 'd2p', zona: 'data2', title: 'Kata peluang', short: 'Peluang', gen: genD2P, bonus: true,
    cp: 'Peluang (fase C, dikenalkan lebih awal)', bisa: 'Memakai kata pasti, mungkin, dan mustahil dengan tepat',
    rumah: 'Masukkan kancing berwarna ke kantong, lalu tebak bersama: pasti, mungkin, atau mustahil?' },
];

// =====================================================================
// Misi Pesta Kelas: daftar belanja untuk 24 anak dan diagram batang camilan favorit
// =====================================================================
export const CAMILAN = [{ id: 'keripik', nama: 'Keripik' }, { id: 'roti', nama: 'Roti isi' }, { id: 'pisang', nama: 'Pisang goreng' }, { id: 'puding', nama: 'Puding' }];
export const MURID = 24;
export interface LangkahPesta { id: string; tanya: string; jawab: number; satuan: string; hints: string[]; salah: Calon[]; hv?: Visual }
export interface Pesta { suara: Record<string, number>; favorit: string; kedua: string; langkah: LangkahPesta[]; isiBungkus: number; hargaBungkus: number; hargaPak: number; potongPita: number; hargaPita: number; kas: number }
export interface Belanja { nama: string; jumlah: string; harga: string; total: number }
export const namaCamilan = (id: string) => CAMILAN.find((c) => c.id === id)?.nama ?? id;
export function pestaBaru(): Pesta {
  let suara: Record<string, number>;
  for (;;) {
    const ns = CAMILAN.map(() => 2), sisa = MURID - 8;
    for (let i = 0; i < sisa; i++) ns[ri(0, 3)]++;
    const mx = Math.max(...ns);
    if (ns.filter((x) => x === mx).length === 1 && ns.every((x) => x <= 12)) { suara = Object.fromEntries(CAMILAN.map((c, i) => [c.id, ns[i]])); break; }
  }
  const urut = CAMILAN.map((c) => c.id).sort((a, b) => suara[b] - suara[a]);
  const favorit = urut[0], kedua = urut[1], nf = namaCamilan(favorit).toLowerCase(), n2 = namaCamilan(kedua).toLowerCase();
  const isiBungkus = pick([3, 4, 6, 8]), bungkus = MURID / isiBungkus;
  const hargaBungkus = ri(5, Math.floor(100 / bungkus)), totalCamilan = bungkus * hargaBungkus;
  const hargaPak = ri(10, 25), pak = MURID / 6, totalJus = pak * hargaPak;
  const potongPita = pick([4, 6, 8, 10]), meter = potongPita / 2, hargaPita = ri(5, 12), totalPita = meter * hargaPita;
  const total = totalCamilan + totalJus + totalPita, kas = Math.ceil((total + 20) / 50) * 50;
  const ex = (s: string) => contohLain(() => s);
  const langkah: LangkahPesta[] = [
    { id: 'selisih', tanya: 'Berapa anak lebih banyak memilih ' + nf + ' daripada ' + n2 + '?', jawab: suara[favorit] - suara[kedua], satuan: 'anak',
      hints: ['Bandingkan batang ' + nf + ' dan batang ' + n2 + '.', 'Baca tinggi kedua batang, lalu cari selisihnya.', 'Lihat garis bantu di puncak kedua batang.', 'Kurangkan ' + suara[favorit] + ' dengan ' + suara[kedua] + '.', ex('Contoh: 9 anak dan 6 anak, selisihnya 3 anak.')],
      salah: [{ v: suara[favorit] + suara[kedua], why: 'Itu jumlahnya. Kita mencari selisihnya.' }, { v: suara[favorit], why: 'Itu banyak anak yang memilih ' + nf + '.' }] },
    { id: 'bungkus', tanya: 'Satu bungkus ' + nf + ' berisi ' + isiBungkus + ' potong. Setiap anak mendapat 1 potong. Berapa bungkus untuk ' + MURID + ' anak?', jawab: bungkus, satuan: 'bungkus',
      hints: ['Kita membagi ' + MURID + ' potong ke dalam bungkus berisi ' + isiBungkus + '.', 'Berapa kali ' + isiBungkus + ' supaya menjadi ' + MURID + '?', 'Lihat kelompok-kelompok berisi ' + isiBungkus + '.', 'Hitung loncat ' + isiBungkus + ': ' + isiBungkus + ', ' + 2 * isiBungkus + ', ' + 3 * isiBungkus + ', dan seterusnya sampai ' + MURID + '. Hitung langkahnya.', ex('Contoh: 24 potong, setiap bungkus 4 potong. 24 : 4 = 6 bungkus.')],
      salah: [{ v: MURID - isiBungkus, why: 'Itu pengurangan. Kita membagi ' + MURID + ' menjadi kelompok berisi ' + isiBungkus + '.' }, { v: MURID * isiBungkus, why: 'Terlalu banyak. Bagi, jangan dikali.' }, { v: bungkus + 1, why: 'Kelebihan satu bungkus.' }],
      hv: { type: 'larik', r: bungkus, k: isiBungkus } },
    { id: 'hargaCamilan', tanya: 'Harga satu bungkus ' + nf + ' ' + hargaBungkus + ' koin. Berapa koin untuk ' + bungkus + ' bungkus?', jawab: totalCamilan, satuan: 'koin',
      hints: ['Ada ' + bungkus + ' bungkus dengan harga sama. Ini perkalian.', 'Kalimatnya: ' + bungkus + ' × ' + hargaBungkus + '.', 'Lihat susunan: ' + bungkus + ' baris, setiap baris ' + hargaBungkus + '.', hargaBungkus >= 10 ? 'Pecah ' + hargaBungkus + ' menjadi puluhan dan satuan, kalikan masing-masing dengan ' + bungkus + ', lalu jumlahkan.' : 'Pakai fakta perkalian yang kamu hafal, atau jumlahkan ' + hargaBungkus + ' berulang-ulang.', ex('Contoh: 4 × 13 = 4 × 10 + 4 × 3 = 40 + 12 = 52 koin.')],
      salah: [{ v: bungkus + hargaBungkus, why: 'Itu penjumlahan. Harga ' + bungkus + ' bungkus berarti ' + hargaBungkus + ' dijumlahkan ' + bungkus + ' kali.' }, { v: totalCamilan - hargaBungkus, why: 'Kurang satu bungkus.' }],
      hv: { type: 'model', total: null, bagian: Array.from({ length: bungkus }, () => hargaBungkus) } },
    { id: 'pakJus', tanya: 'Jus kotak dijual per pak. Satu pak berisi 6 kotak. Berapa pak untuk ' + MURID + ' anak?', jawab: pak, satuan: 'pak',
      hints: ['Setiap anak mendapat satu kotak jus.', 'Berapa kali 6 supaya menjadi ' + MURID + '?', 'Lihat kelompok-kelompok berisi 6.', 'Hitung loncat 6 sampai ' + MURID + ': 6, 12, dan seterusnya. Hitung langkahnya.', ex('Contoh: 18 anak perlu 18 : 6 = 3 pak.')],
      salah: [{ v: MURID - 6, why: 'Itu pengurangan. Kita membagi ' + MURID + ' menjadi kelompok berisi 6.' }, { v: 6, why: 'Itu isi satu pak.' }],
      hv: { type: 'bagi', n: MURID, k: pak } },
    { id: 'hargaJus', tanya: 'Harga satu pak jus ' + hargaPak + ' koin. Berapa koin untuk ' + pak + ' pak?', jawab: totalJus, satuan: 'koin',
      hints: ['Ada ' + pak + ' pak dengan harga sama. Ini perkalian.', 'Kalimatnya: ' + pak + ' × ' + hargaPak + '.', 'Jumlahkan ' + hargaPak + ' sebanyak ' + pak + ' kali.', 'Kalikan puluhannya dulu, lalu satuannya, kemudian jumlahkan.', ex('Contoh: 4 × 15 = 40 + 20 = 60 koin.')],
      salah: [{ v: pak + hargaPak, why: 'Itu penjumlahan. Kalikan harga satu pak dengan banyak pak.' }, { v: totalJus - hargaPak, why: 'Kurang satu pak.' }],
      hv: { type: 'model', total: null, bagian: Array.from({ length: pak }, () => hargaPak) } },
    { id: 'pita', tanya: 'Untuk menghias kelas, perlu ' + potongPita + ' potong pita. Setiap potong 50 cm. Berapa meter pita semuanya?', jawab: meter, satuan: 'meter',
      hints: ['Hitung dulu panjang semua pita dalam sentimeter.', potongPita + ' potong, masing-masing 50 cm. Berapa sentimeter semuanya? Lalu ubah ke meter.', 'Lihat pita meter: setiap 100 cm adalah 1 meter.', 'Dua potong 50 cm sama dengan 100 cm atau 1 meter. Ada berapa pasang potongan?', ex('Contoh: 6 potong × 50 cm = 300 cm = 3 meter.')],
      salah: [{ v: potongPita * 50 <= 999 ? potongPita * 50 : null, why: 'Itu dalam sentimeter. Ubah ke meter: 100 cm = 1 m.' }, { v: potongPita, why: 'Itu banyak potongnya. Setiap potong hanya setengah meter.' }],
      hv: { type: 'meteran', cm: potongPita * 50, bantu: true } },
    { id: 'hargaPita', tanya: 'Harga pita ' + hargaPita + ' koin per meter. Berapa koin untuk ' + meter + ' meter?', jawab: totalPita, satuan: 'koin',
      hints: ['Harga per meter dikalikan banyak meter.', 'Kalimatnya: ' + meter + ' × ' + hargaPita + '.', 'Jumlahkan ' + hargaPita + ' sebanyak ' + meter + ' kali.', 'Pakai fakta perkalian yang kamu hafal, atau jumlahkan berulang.', ex('Contoh: 4 meter × 9 koin = 36 koin.')],
      salah: [{ v: meter + hargaPita, why: 'Itu penjumlahan. Kalikan harga per meter dengan banyak meter.' }],
      hv: { type: 'model', total: null, bagian: Array.from({ length: meter }, () => hargaPita) } },
    { id: 'total', tanya: 'Belanjanya: ' + nf + ' ' + totalCamilan + ' koin, jus ' + totalJus + ' koin, pita ' + totalPita + ' koin. Berapa koin semuanya?', jawab: total, satuan: 'koin',
      hints: ['Jumlahkan ketiga harga belanja.', 'Jumlahkan dua dulu, lalu tambahkan yang ketiga.', 'Susun bersusun: satuan dengan satuan, puluhan dengan puluhan.', totalCamilan + ' + ' + totalJus + ' dulu, lalu tambahkan ' + totalPita + '.', ex('Contoh: 48 + 60 + 36 = 108 + 36 = 144 koin.')],
      salah: [{ v: totalCamilan + totalJus, why: 'Pita belum dijumlahkan.' }, { v: total + 10, why: 'Hampir! Periksa simpanan di kolom puluhan.' }, { v: total - 10, why: 'Hampir! Periksa simpanan di kolom puluhan.' }],
      hv: { type: 'bersusun', a: totalCamilan + totalJus, b: totalPita, op: '+', kolom: true } },
    { id: 'sisa', tanya: 'Uang kas kelas ' + kas + ' koin. Belanja ' + total + ' koin. Berapa sisa uang kas?', jawab: kas - total, satuan: 'koin',
      hints: ['Sisa uang adalah uang kas dikurangi belanja.', 'Hitung ' + kas + ' − ' + total + '.', 'Lihat pengurangan bersusun.', 'Hitung maju dari ' + total + ' sampai puluhan berikutnya, lalu sampai ' + kas + '.', ex('Contoh: 200 − 144. Dari 144 ke 150 ada 6, dari 150 ke 200 ada 50. Sisanya 56 koin.')],
      salah: [{ v: kas + total, why: 'Uang kas dipakai untuk belanja, jadi berkurang.' }, { v: total, why: 'Itu uang yang dipakai belanja.' }, { v: kas - total + 10, why: 'Hampir! Periksa peminjaman di kolom puluhan.' }],
      hv: { type: 'bersusun', a: kas, b: total, op: '−', kolom: true } },
  ];
  return { suara, favorit, kedua, langkah, isiBungkus, hargaBungkus, hargaPak, potongPita, hargaPita, kas };
}
export function daftarBelanja(P: Pesta): Belanja[] {
  const bungkus = MURID / P.isiBungkus, pak = MURID / 6, meter = P.potongPita / 2;
  return [
    { nama: namaCamilan(P.favorit) + ' (isi ' + P.isiBungkus + ')', jumlah: bungkus + ' bungkus', harga: P.hargaBungkus + ' koin per bungkus', total: bungkus * P.hargaBungkus },
    { nama: 'Jus kotak (isi 6)', jumlah: pak + ' pak', harga: P.hargaPak + ' koin per pak', total: pak * P.hargaPak },
    { nama: 'Pita hias', jumlah: meter + ' meter', harga: P.hargaPita + ' koin per meter', total: meter * P.hargaPita },
  ];
}
