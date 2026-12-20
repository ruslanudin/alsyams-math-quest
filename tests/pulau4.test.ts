/* Uji Pulau 4 (Lembah Bilangan Bulat): setiap kunci jawaban dihitung ulang dari teks soal dan data gambarnya dengan perhitungan sendiri
   (bilangan bulat dan rasional, persamaan diperiksa dengan substitusi, bentuk aljabar dibandingkan nilainya, sudut dihitung dari titik sudut,
   peluang dari isi kantong, dadu, dan piringan), tanpa memakai kunci dari mesin. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/lib/engine.ts';
import * as P from '../src/lib/pulau4.ts';
import * as G from '../src/lib/gfx.ts';
import type { Soal } from '../src/lib/engine.ts';

type T = number[];
const fmt = (n: number): string => (n < 0 ? '−' + fmt(-n) : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'));
const num = (s: string) => Number(s.replace(/\./g, '').replace('−', '-').replace(',', '.'));
/** Semua bilangan di teks: bulat bertanda, ribuan bertitik, desimal berkoma. */
const angka = (s: string) => (s.match(/−?\d[\d.]*(,\d+)?/g) || []).map((x) => num(x.replace(/\.$/, '')));
const V = (q: Soal) => q.visual as unknown as Record<string, any>;
const HV = (q: Soal) => q.hintVisual as unknown as Record<string, any>;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const dekat = (a: number, b: number) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
/** Nilai label: bulat, desimal berkoma, pecahan, pecahan campuran, persen. */
function nilai(t: string): number {
  let s = String(t).trim().replace(/−/g, '-'), pct = false;
  if (s.endsWith('%')) { pct = true; s = s.slice(0, -1); }
  let m: RegExpMatchArray | null, v: number;
  if ((m = s.match(/^(-?)(\d+) (\d+)\/(\d+)$/))) v = (m[1] ? -1 : 1) * (+m[2] + +m[3] / +m[4]);
  else if ((m = s.match(/^(-?)(\d+)\/(\d+)$/))) v = (m[1] ? -1 : 1) * (+m[2] / +m[3]);
  else if (/^-?[\d.]+(,\d+)?$/.test(s)) v = Number(s.replace(/\./g, '').replace(',', '.'));
  else throw new Error('bukan bilangan: ' + t);
  return pct ? v / 100 : v;
}
/** Pecahan paling sederhana yang ditulis mesin harus benar-benar paling sederhana. */
function cekSederhana(t: string) { const m = t.match(/^(\d+)\/(\d+)$/); if (m) assert.equal(gcd(+m[1], +m[2]), 1, 'belum paling sederhana: ' + t); }
/** Bentuk aljabar sebagai fungsi: "2(n + 7)", "n/4 − 1", "n² + 6", "3x − 4". */
function fungsi(e: string, v: string): (x: number) => number {
  const js = e.replace(/−/g, '-').replace(/²/g, '**2').replace(/:/g, '/').replace(/·/g, '*')
    .replace(/(\d)\s*\(/g, '$1*(').replace(new RegExp('(\\d)' + v, 'g'), '$1*' + v).replace(/\)\s*\(/g, ')*(');
  assert.ok(new RegExp('^[\\d\\s+\\-*/().' + v + ']+$').test(js), 'bentuk aneh: ' + e + ' -> ' + js);
  return Function(v, 'return (' + js + ')') as (x: number) => number;
}
const samaFungsi = (a: string, b: string, v: string) => { const f = fungsi(a, v), g = fungsi(b, v); return [-3, -1, 0, 2, 5, 7].every((x) => dekat(f(x), g(x))); };
function evalEkspr(e: string): number {
  const js = e.replace(/×/g, '*').replace(/:/g, '/').replace(/−/g, '-').replace(/²/g, '**2');
  assert.ok(/^[\d\s+\-*/()]+$/.test(js), 'ekspresi aneh: ' + e);
  return Function('return (' + js + ')')() as number;
}
const SUP: Record<string, number> = { '²': 2, '³': 3, '⁴': 4 };
const koord = (s: string) => { const m = s.match(/\((−?\d+), (−?\d+)\)/)!; return [num(m[1]), num(m[2])]; };
const KL = (x: number, y: number) => '(' + fmt(x) + ', ' + fmt(y) + ')';
const NAMA_N: Record<string, number> = { 'segi lima': 5, 'segi enam': 6, 'segi tujuh': 7, 'segi delapan': 8, 'segi sembilan': 9, 'segi sepuluh': 10, 'segi sebelas': 11, 'segi dua belas': 12, segitiga: 3, 'segi empat': 4 };
const segiN = (p: string) => { const k = Object.keys(NAMA_N).sort((a, b) => b.length - a.length).find((k) => p.includes(k)); assert.ok(k, 'nama segi tak ada: ' + p); return NAMA_N[k!]; };
/** Sudut dalam di titik i dari koordinat (derajat). */
const sudutDi = (p: T[], i: number) => { const n = p.length, a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n]; const v = [a[0] - b[0], a[1] - b[1]], w = [c[0] - b[0], c[1] - b[1]]; return (Math.acos((v[0] * w[0] + v[1] * w[1]) / (Math.hypot(v[0], v[1]) * Math.hypot(w[0], w[1]))) * 180) / Math.PI; };
// Tabel jawaban yang ditulis terpisah dari mesin
const JENIS_DATA: Record<string, string> = { 'warna kesukaan siswa': 'kategori', 'jenis kendaraan ke sekolah': 'kategori', 'golongan darah': 'kategori', 'merek sepatu': 'kategori', 'ekstrakurikuler yang diikuti': 'kategori', 'nama provinsi asal': 'kategori', 'banyak saudara kandung': 'diskrit', 'banyak buku yang dibaca sebulan': 'diskrit', 'banyak gol dalam satu pertandingan': 'diskrit', 'banyak hewan peliharaan': 'diskrit', 'banyak pesan yang diterima sehari': 'diskrit', 'tinggi badan siswa': 'kontinu', 'berat tas sekolah': 'kontinu', 'waktu lari 100 meter': 'kontinu', 'suhu badan': 'kontinu', 'panjang jengkal tangan': 'kontinu' };
const SIMETRI: Record<string, [number, number]> = { persegi: [4, 4], 'persegi panjang': [2, 2], 'belah ketupat': [2, 2], 'jajar genjang': [0, 2], 'layang-layang': [1, 1], 'trapesium sama kaki': [1, 1], 'segitiga sama sisi': [3, 3], 'segitiga sama kaki': [1, 1] };
const DADU: Record<string, number[]> = { 'bilangan prima': [2, 3, 5], 'bilangan lebih dari 4': [5, 6], 'kelipatan 3': [3, 6], 'bilangan genap': [2, 4, 6], 'angka 6': [6], 'bilangan kurang dari 5': [1, 2, 3, 4], 'bilangan ganjil': [1, 3, 5], 'faktor dari 6': [1, 2, 3, 6] };
const PELUANG_KATA = (p: number) => (p === 0 ? 'mustahil' : p === 1 ? 'pasti' : p === 0.5 ? 'sama' : p < 0.5 ? 'kecil' : 'besar');
const KEJADIAN: Record<string, number> = { 'mendapat angka 7 saat melempar satu dadu biasa': 0, 'mendapat bilangan kurang dari 7 saat melempar satu dadu biasa': 1, 'koin mendarat dengan sisi gambar di atas': 0.5, 'mendapat angka 6 saat melempar satu dadu': 1 / 6, 'mendapat bilangan lebih dari 1 saat melempar satu dadu': 5 / 6, 'mengambil kelereng merah dari kantong berisi 9 merah dan 1 biru': 0.9, 'mengambil kelereng biru dari kantong berisi 9 merah dan 1 biru': 0.1, 'besok matahari terbit dari barat': 0, 'mendapat bilangan genap saat melempar satu dadu': 0.5 };
const DIAGRAM: Record<string, string> = { 'perubahan suhu badan pasien setiap jam': 'garis', 'bagian uang saku yang dipakai untuk setiap kebutuhan': 'lingkaran', 'banyak siswa di setiap kelas': 'batang', 'hubungan tinggi badan dan panjang lengan siswa': 'pencar', 'pertumbuhan tinggi tanaman setiap minggu': 'garis', 'persentase pilihan menu kantin': 'lingkaran', 'hubungan lama belajar dan nilai ulangan': 'pencar', 'banyak pengunjung perpustakaan setiap hari': 'batang' };
const SAT_LUAS: Record<string, number> = { 'mm²': 1, 'cm²': 100, 'm²': 1000000, ha: 10000000000, 'km²': 1000000000000 };
const korelasi = (t: T[]) => { const n = t.length, mx = t.reduce((s, p) => s + p[0], 0) / n, my = t.reduce((s, p) => s + p[1], 0) / n; let a = 0, b = 0, c = 0; for (const [x, y] of t) { a += (x - mx) * (y - my); b += (x - mx) ** 2; c += (y - my) ** 2; } return a / Math.sqrt(b * c); };

/** Untuk soal yang kuncinya diperiksa dengan cara lain (persamaan, bentuk aljabar), kembalikan null setelah memeriksanya. */
function hitungUlang(q: Soal): number | string | null {
  const p = q.prompt, v = V(q);
  let m: RegExpMatchArray | null;
  switch (q.kind) {
    // ---------- Bilangan ----------
    case 'tandaZ': { const [a, b] = p.split(': ')[1].split(' __ ').map(num); return a > b ? '>' : a < b ? '<' : '='; }
    case 'terkecilZ': case 'terbesarZ': { const xs = p.split('? ')[1].split(';').map((x) => num(x.trim())); return q.kind === 'terkecilZ' ? Math.min(...xs) : Math.max(...xs); }
    case 'urutZ': return p.split(': ')[1].split(';').map((x) => num(x.trim())).sort((a, b) => a - b).map(fmt).join(', ');
    case 'panahZ': return v.panah;
    case 'tambahZ': { const [a, b] = angka(p); return a + b; }
    case 'kurangZ': { const [a, b] = angka(p); return a - b; }
    case 'suhuZ': { const [t, k] = angka(p.replace(/beberapa jam/, '')); return p.includes('naik') ? t + k : t - k; }
    case 'selisihSuhu': { const [a, b] = angka(p); return a - b; }
    case 'kaliZ': { const [a, b] = angka(p); return a * b; }
    case 'bagiZ': { const [a, b] = angka(p); assert.ok(a % b === 0); return a / b; }
    case 'tandaHasil': { const fs = angka(p.split('hasil ')[1].split(' positif')[0]); const h = fs.reduce((a, b) => a * b, 1); return h > 0 ? 'positif' : h < 0 ? 'negatif' : 'nol'; }
    case 'ceritaKaliZ': { const [k, j] = angka(p.replace(/\(.*\)/, '')); return -k * j; }
    case 'pecKeDes': case 'pecKePersen': {
      m = p.match(/Tulis (−?)(\d+)\/(\d+) sebagai/)!; const x = (m[1] ? -1 : 1) * (+m[2] / +m[3]), a = String(q.answer);
      assert.ok(dekat(nilai(a), x), 'nilai salah: ' + p + ' ' + a);
      assert.ok(q.kind === 'pecKePersen' ? a.endsWith('%') : /^−?\d+,\d+$|^−?\d+$/.test(a), 'bentuk salah: ' + a);
      return a;
    }
    case 'bandingRasional': { const [a, b] = p.split(': ')[1].split(' __ ').map(nilai); return dekat(a, b) ? '=' : a > b ? '>' : '<'; }
    case 'tambahDesZ': case 'kurangDesZ': {
      const [a, b] = p.replace(' = ?', '').split(q.kind === 'tambahDesZ' ? ' + ' : / − (?=[(\d])/).map((x) => nilai(x.replace(/[()]/g, '')));
      const h = q.kind === 'tambahDesZ' ? a + b : a - b; assert.ok(dekat(nilai(String(q.answer)), Math.round(h * 10) / 10)); return q.answer;
    }
    case 'pangkat': case 'pangkatNeg': { m = p.match(/^\(?(−?\d+)\)?([²³⁴])/)!; return num(m[1]) ** SUP[m[2]]; }
    case 'akarKuadrat': { const n = angka(p)[0]; const r = Math.round(Math.sqrt(n)); assert.equal(r * r, n); return r; }
    case 'akarPangkat3': { const n = angka(p)[0]; const r = Math.round(Math.cbrt(n)); assert.equal(r ** 3, n); return r; }
    case 'akarAntara': { const n = angka(p)[0], a = Math.floor(Math.sqrt(n)); assert.ok(a * a < n && (a + 1) ** 2 > n); return a + ' dan ' + (a + 1); }
    case 'sederhanaRasio': { const [a, b] = angka(p); const g = gcd(a, b); return fmt(a / g) + ' : ' + fmt(b / g); }
    case 'rasioSatuan': {
      m = p.match(/rasio ([\d.]+) (\S+) : (\d+) (\S+)\./)!; const f: Record<string, number> = { 'cm,m': 100, 'g,kg': 1000, 'menit,jam': 60, 'mL,L': 1000 };
      const a = num(m[1]), b = +m[3] * f[m[2] + ',' + m[4]], g = gcd(a, b); return fmt(a / g) + ' : ' + fmt(b / g);
    }
    case 'bagiRasio': { m = p.match(/Rp([\d.]+) dibagi untuk (\w+) dan (\w+) dengan rasio (\d+) : (\d+)\. Berapa rupiah bagian (\w+)\?/)!; const T = num(m[1]), a = +m[4], b = +m[5]; return ((m[6] === m[2] ? a : b) * T) / (a + b); }
    case 'petaKeAsli': { m = p.match(/Skala peta 1 : ([\d.]+)\. .* di peta (\d+) cm\. Berapa (km|m) jarak/)!; return (+m[2] * num(m[1])) / (m[3] === 'km' ? 100000 : 100); }
    case 'asliKePeta': { m = p.match(/adalah ([\d.]+) (km|m)\. Skala peta 1 : ([\d.]+)\./)!; return (num(m[1]) * (m[2] === 'km' ? 100000 : 100)) / num(m[3]); }
    case 'cariSkala': { m = p.match(/di peta, jarak .* (\d+) cm\. Jarak sebenarnya ([\d.]+) (km|m)\./i)!; return '1 : ' + fmt((num(m[2]) * (m[3] === 'km' ? 100000 : 100)) / +m[1]); }
    case 'kecepatan': { const [d, t] = angka(p); return d / t; }
    case 'jarakLaju': { const [vv, t] = angka(p); return vv * t; }
    case 'waktuLaju': { const [d, vv] = angka(p); return d / vv; }
    case 'hargaSatuan': { const [q1, P1, q2] = angka(p); return (P1 / q1) * q2; }
    case 'waktuDebit': { const [vv, V2] = angka(p); return V2 / vv; }
    case 'volumeDebit': { const [vv, t] = angka(p); return vv * t; }
    case 'urutanOp0': case 'urutanOp1': case 'urutanOp2': case 'urutanOp3': return evalEkspr(p.replace(' = ?', ''));
    case 'kaliPangkat10': case 'bagiPangkat10': {
      m = p.match(/^([\d.,]+) ([×:]) ([\d.]+) = \?$/)!; const x = nilai(m[1]), f = num(m[3]), h = m[2] === '×' ? x * f : x / f;
      assert.ok(dekat(nilai(String(q.answer)), h), p + ' -> ' + q.answer); return q.answer;
    }
    case 'bulatkanDes': { m = p.match(/Bulatkan ([\d.,]+) sampai (\d) tempat/)!; const x = Math.round(nilai(m[1]) * 1000), k = +m[2], f = 10 ** (3 - k), r = Math.round(x / f); const s = String(r).padStart(k + 1, '0'); return fmt(Number(s.slice(0, -k))) + ',' + s.slice(-k); }
    // ---------- Aljabar ----------
    case 'koefisien': case 'konstanta': {
      m = p.match(/bentuk aljabar (.+), berapa (koefisien (\w)|konstanta)\?/)!;
      const suku = m[1].replace(/ − /g, ' +−').replace(/ \+ /g, ' +').split(' +').map((s) => s.trim());
      const cari = suku.find((s) => (m![3] ? s.replace(/^−/, '').replace(/^\d+/, '') === m![3] : /^−?\d+$/.test(s)))!;
      const angkaS = cari.replace(m[3] ?? '', ''); return angkaS === '' ? 1 : angkaS === '−' ? -1 : num(angkaS);
    }
    case 'substitusi': case 'substitusiKuadrat': { m = p.match(/nilai (.+) untuk (\w) = (−?\d+)\?/)!; return fungsi(m[1], m[2])(num(m[3])); }
    case 'sukuSejenis': case 'distributif': case 'kurangKurung': {
      const e = p.split(': ')[1], v2 = (e.match(/[a-z]/) || ['x'])[0];
      assert.ok(samaFungsi(e, String(q.answer), v2), 'tidak setara: ' + e + ' vs ' + q.answer);
      for (const c of q.choices) if (c.v !== q.answer) assert.ok(!samaFungsi(e, String(c.v), v2), 'pengecoh setara: ' + e + ' vs ' + c.v);
      return null;
    }
    case 'kalimatAljabar': {
      const v2 = String(q.answer).match(/[a-z]/)![0];
      for (const c of q.choices) if (c.v !== q.answer) assert.ok(!samaFungsi(String(q.answer), String(c.v), v2), 'dua pilihan setara: ' + q.answer + ' vs ' + c.v);
      return null;
    }
    case 'rumusSewa': { m = p.match(/B = ([\d.]+) \+ ([\d.]+)j, .* biaya sewa (\d+) jam/)!; return num(m[1]) + num(m[2]) * +m[3]; }
    case 'rumusSuhu': { const C = angka(p.split('untuk ')[1])[0]; return (9 * C) / 5 + 32; }
    case 'plsvTambah': case 'plsvKali': case 'plsvBagi': case 'plsvKurang': case 'plsv2': {
      m = p.match(/nilai (\w): (.+) = (−?[\d.]+)$/)!; const f = fungsi(m[2], m[1]), kanan = num(m[3]);
      assert.ok(dekat(f(Number(q.answer)), kanan), 'jawaban tidak memenuhi: ' + p + ' x=' + q.answer);
      for (const c of q.choices) if (c.v !== q.answer) assert.ok(!dekat(f(Number(c.v)), kanan), 'pengecoh memenuhi: ' + p + ' ' + c.v);
      return null;
    }
    case 'ceritaBuku': { const [n, T2, P2] = angka(p); return (P2 - T2) / n; }
    case 'ceritaUmur': { const [k, t, A] = angka(p); return (A - t) / k; }
    case 'rumusSukuN': {
      const ns = p.split(': ')[1].split(', ...')[0].split(', ').map(num);
      const ok = (r: string) => ns.every((x, i) => fungsi(r, 'n')(i + 1) === x);
      assert.ok(ok(String(q.answer)), 'rumus tidak cocok: ' + p + ' ' + q.answer);
      for (const c of q.choices) if (c.v !== q.answer) assert.ok(!ok(String(c.v)), 'pengecoh juga cocok: ' + c.v);
      assert.ok(/^\d+n$|^n [+−] \d+$/.test(String(q.answer)), 'bentuk Stage 7: ' + q.answer);
      return null;
    }
    case 'sukuKeK': { m = p.match(/adalah (.+)\. Berapa suku ke-(\d+)\?/)!; return fungsi(m[1], 'n')(+m[2]); }
    case 'barisanZ': { const ns = p.split(': ')[1].split(', ...')[0].split(', ').map(num), d = ns[1] - ns[0]; ns.forEach((x, i) => i && assert.equal(x - ns[i - 1], d)); return ns[ns.length - 1] + d; }
    case 'keluaranFungsi': case 'masukanFungsi': {
      const f = (x: number) => (v.langkah as string[]).reduce((t: number, l: string) => { const [op, b] = [l[0], num(l.slice(2))]; return op === '×' ? t * b : op === '+' ? t + b : t - b; }, x);
      if (q.kind === 'keluaranFungsi') return f(num(v.masuk));
      assert.equal(f(Number(q.answer)), num(v.keluar)); return null;
    }
    // ---------- Pengukuran ----------
    case 'namaUnsur': return v.sorot;
    case 'jariKeDiameter': return 2 * angka(p)[0];
    case 'diameterKeJari': return angka(p)[0] / 2;
    case 'kelilingD': { const [d] = angka(p); return p.includes('22/7') ? (22 * d) / 7 : Math.round(3.14 * d * 1000) / 1000; }
    case 'kelilingR': { const [r] = angka(p); return (2 * 22 * r) / 7; }
    case 'putaranRoda': { const [r, n] = angka(p); return ((2 * 22 * r) / 7) * n / 100; }
    case 'dariKeliling': { const [K] = angka(p), d = (K * 7) / 22; return p.includes('jari-jari') ? d / 2 : d; }
    case 'pelurus': case 'tolakBelakang': { const x = v.nilai; return v.tanya === 2 ? x : 180 - x; }
    case 'sekitarTitik': case 'pelurusTiga': { const tahu = (v.label as string[]).filter((l) => l !== '?').map((l) => parseInt(l)); return (q.kind === 'pelurusTiga' ? 180 : 360) - tahu.reduce((a, b) => a + b, 0); }
    case 'pelurusAljabar': case 'pelurusAljabarSudut': { const k = (v.label as string[]).map((l) => (l.startsWith('x') ? 1 : parseInt(l))), x = 180 / (k[0] + k[1]); return q.kind === 'pelurusAljabar' ? x : Math.max(...k) * x; }
    case 'sejajarHitung': {
      const a = v.a, ukuran = (pos: number) => [180 - a, a, a, 180 - a][pos % 4];
      const [tahu, tanya] = v.tanda as { pos: number; label: string }[];
      assert.equal(parseInt(tahu.label), ukuran(tahu.pos)); return ukuran(tanya.pos);
    }
    case 'namaHubungan': {
      const [s, t] = (v.tanda as { pos: number }[]).map((x) => x.pos), atas = (k: number) => k < 4, kanan = (k: number) => k % 2 === 1, dalam = (k: number) => (atas(k) ? k % 4 >= 2 : k % 4 < 2);
      if (atas(s) === atas(t)) { assert.equal(s % 4 + t % 4, 3, 'satu titik potong harus berhadapan'); return 'bertolak belakang'; }
      if (s % 4 === t % 4) return 'sehadap';
      if (dalam(s) && dalam(t)) return kanan(s) === kanan(t) ? 'dalam sepihak' : 'dalam berseberangan';
      assert.ok(!dalam(s) && !dalam(t) && kanan(s) !== kanan(t)); return 'luar berseberangan';
    }
    case 'konversiLuas': { m = p.match(/^([\d.]+) (\S+) = \.\.\. (\S+)$/)!; return (num(m[1]) * SAT_LUAS[m[2]]) / SAT_LUAS[m[3]]; }
    case 'ubin': { const [pp, l, s] = angka(p); return (pp * 100 * l * 100) / (s * s); }
    case 'hektare': { const [pp, l] = angka(p); return (pp * l) / 10000; }
    case 'volKubusSatuan': return v.p * v.l * v.t;
    case 'volBalok': { const [a, b, c] = angka(p); return a * b * c; }
    case 'rusukKubus': { const r = Math.round(Math.cbrt(angka(p)[0])); assert.equal(r ** 3, angka(p)[0]); return r; }
    case 'lpBalok': { const [a, b, c] = angka(p); return 2 * (a * b + a * c + b * c); }
    case 'lpKubus': { const [s] = angka(p); return 6 * s * s; }
    // ---------- Geometri ----------
    case 'namaSegi': return v.titik.length;
    case 'simetriLipatSegi': case 'simetriPutarSegi': return segiN(p);
    case 'sudutLuar': return 360 / segiN(p);
    case 'sudutSegiempat': case 'sudutSegilima': {
      const titik = v.titik as T[], label = v.label as string[], i = label.indexOf('?');
      label.forEach((l, k) => { if (k !== i) assert.ok(Math.abs(sudutDi(titik, k) - parseInt(l)) < 1.5, 'label sudut tidak cocok dengan gambar: ' + l + ' vs ' + sudutDi(titik, k)); });
      const sum = titik.reduce((s, _, k) => s + sudutDi(titik, k), 0); assert.ok(Math.abs(sum - (titik.length - 2) * 180) < 1, 'bangun tidak cembung');
      return Math.round(sudutDi(titik, i));
    }
    case 'jumlahSudutSegi': return (segiN(p) - 2) * 180;
    case 'sudutDalamBeraturan': { const n = segiN(p); return ((n - 2) * 180) / n; }
    case 'koordTitik': { const t = (v.titik as { n: string; x: number; y: number }[]).find((u) => u.n === p.match(/titik (\w)\?/)![1])!; return KL(t.x, t.y); }
    case 'jarakSejajar': { const [a, b] = [koord(p.split('titik A')[1]), koord(p.split('titik B')[1])]; assert.ok(a[0] === b[0] || a[1] === b[1]); return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]); }
    case 'geserTitik': { const [x, y] = koord(p); m = p.match(/bergerak (\d+) satuan ke (kanan|kiri) dan (\d+) satuan ke (atas|bawah)/)!; return KL(x + (m[2] === 'kanan' ? +m[1] : -m[1]), y + (m[4] === 'atas' ? +m[3] : -m[3])); }
    case 'simetriLipat': case 'simetriPutar': { const k = Object.keys(SIMETRI).sort((a, b) => b.length - a.length).find((k) => p.includes(k))!; return SIMETRI[k][q.kind === 'simetriLipat' ? 0 : 1]; }
    case 'kongruen': {
      const tanya = p.match(/panjang (\w\w)\?/)![1], b = v.b as T[], nb = v.nb as string[];
      const i = nb.indexOf(tanya[0]), j = nb.indexOf(tanya[1]); return Math.round(Math.hypot(b[i][0] - b[j][0], b[i][1] - b[j][1]));
    }
    case 'refleksiSumbu': { const [x, y] = koord(p); return p.includes('sumbu x') ? KL(x, -y) : KL(-x, y); }
    case 'rotasiO': { const [x, y] = koord(p); return p.includes('180°') ? KL(-x, -y) : p.includes('berlawanan') ? KL(-y, x) : KL(y, -x); }
    case 'dilatasiTitik': { const k = angka(p.split('faktor skala ')[1])[0], [x, y] = koord(p); return KL(k * x, k * y); }
    case 'sisiDilatasi': { const [pp, , k] = angka(p); return pp * k; }
    case 'faktorSkala': { const [pp, , p2] = angka(p); return p2 / pp; }
    // ---------- Data ----------
    case 'jenisData': return JENIS_DATA[p.match(/"(.+)"/)![1]];
    case 'pertanyaanStatistik': assert.match(String(q.answer), /siswa/); assert.ok(q.choices.filter((c) => c.v !== q.answer).every((c) => !/biasanya|paling disukai|siswa kelas 7 dalam|siswa di kelasku/.test(String(c.v)))); return null;
    case 'sampel': assert.match(String(q.answer), /acak/); assert.ok(q.choices.filter((c) => c.v !== q.answer).every((c) => !/acak/.test(String(c.v)))); return null;
    case 'meanData': case 'medianData': case 'jangkauanData': {
      const xs = p.split(': ')[1].split('. Berapa')[0].split(', ').map(num), u = [...xs].sort((a, b) => a - b), n = xs.length;
      return q.kind === 'meanData' ? xs.reduce((a, b) => a + b, 0) / n : q.kind === 'medianData' ? (n % 2 ? u[(n - 1) / 2] : (u[n / 2 - 1] + u[n / 2]) / 2) : u[n - 1] - u[0];
    }
    case 'meanFrekuensi': case 'modusFrekuensi': case 'NFrekuensi': {
      const [nl, f] = (v.baris as { ns: number[] }[]).map((b) => b.ns), N = f.reduce((a, b) => a + b, 0);
      if (q.kind === 'NFrekuensi') return N;
      if (q.kind === 'modusFrekuensi') { const mx = Math.max(...f); assert.equal(f.filter((x) => x === mx).length, 1, 'modus ganda'); return nl[f.indexOf(mx)]; }
      return f.reduce((a, b, i) => a + b * nl[i], 0) / N;
    }
    case 'nilaiHilang': { const [n, mm] = angka(p), xs = angka(p.split(': ')[1]); return n * mm - xs.reduce((a, b) => a + b, 0); }
    case 'lingkaranBanyak': { const N = angka(p)[0], nama = p.match(/memilih (.+)\?/)![1], b = (v.bagian as { label: string; n: number }[]).find((x) => x.label.toLowerCase().startsWith(nama))!; return (num(b.label.match(/(\d+)%/)![1]) * N) / 100; }
    case 'batangGandaSelisih': { const hari = p.match(/hari (\w+)\?/)![1], j = (v.kategori as string[]).indexOf(hari); return Math.abs(v.seri[0].ns[j] - v.seri[1].ns[j]); }
    case 'batangGandaJumlah': return (v.seri[0].ns as number[]).reduce((a, b) => a + b, 0);
    case 'pilihDiagram': return DIAGRAM[p.match(/menyajikan (.+)\?/)![1]];
    case 'kataPeluang': return PELUANG_KATA(KEJADIAN[p.match(/kejadian ini: (.+)\?/)![1]]);
    case 'komplemen': { const x = nilai(p.match(/adalah ([^ ]+)\. Berapa/)![1]); assert.ok(dekat(nilai(String(q.answer)), 1 - x)); return q.answer; }
    case 'bentukPeluang': { m = p.match(/kejadian (\d+)\/(\d+)\. Tulis sebagai (persen|desimal)/)!; assert.ok(dekat(nilai(String(q.answer)), +m[1] / +m[2])); assert.ok(m[3] === 'persen' ? String(q.answer).endsWith('%') : String(q.answer).includes(',')); return q.answer; }
    case 'peluangKantong': { const w = p.match(/kelereng (\w+)\?/)![1], isi = v.isi as Record<string, number>, N = Object.values(isi).reduce((a, b) => a + b, 0); cekSederhana(String(q.answer)); assert.ok(dekat(nilai(String(q.answer)), isi[w] / N)); return q.answer; }
    case 'peluangDadu': { const kej = p.match(/mendapat (.+)\?/)![1]; cekSederhana(String(q.answer)); assert.ok(dekat(nilai(String(q.answer)), DADU[kej].length / 6)); return q.answer; }
    case 'peluangPutar': { const w = p.match(/warna (\w+)\?/)![1], s = v.sektor as string[]; cekSederhana(String(q.answer)); assert.ok(dekat(nilai(String(q.answer)), s.filter((x) => x === w).length / s.length)); return q.answer; }
    case 'hubunganPencar': { const k = korelasi(v.titik); return k > 0.7 ? 'positif' : k < -0.7 ? 'negatif' : (assert.ok(Math.abs(k) < 0.35, 'korelasi meragukan ' + k), 'tidak'); }
    case 'hitungPencar': { const g = angka(p.split('lebih dari ')[1])[0]; return (v.titik as T[]).filter((t) => t[1] > g).length; }
    case 'peluangEksperimen': { const [N, n] = angka(p); cekSederhana(String(q.answer)); assert.ok(dekat(nilai(String(q.answer)), n / N)); return q.answer; }
    case 'prediksi': { const [N, n, M] = angka(p); return (n * M) / N; }
  }
  throw new Error('jenis soal belum diuji: ' + q.kind);
}

const ZONA4 = E.zonaPulau(4);
const NODES4 = E.NODES.filter((n) => E.ZONA_BY[n.zona].pulau === 4);
/** Jenis soal yang pilihannya bilangan pecahan, desimal, atau persen: nilainya harus berbeda semua. */
const NILAI_KIND = /^(pecKeDes|pecKePersen|tambahDesZ|kurangDesZ|kaliPangkat10|bagiPangkat10|bulatkanDes|komplemen|bentukPeluang|peluangKantong|peluangDadu|peluangPutar|peluangEksperimen)$/;

for (const node of NODES4) {
  test('Pulau 4: kunci, pilihan, petunjuk, gambar: ' + node.title, () => {
    const jenis = new Set<string>();
    for (let i = 0; i < 1500; i++) {
      const q = E.soal(node.id);
      jenis.add(q.kind);
      assert.equal(q.node, node.id);
      const h = hitungUlang(q);
      if (h !== null) assert.equal(q.answer, h, q.kind + ': ' + q.prompt);
      const vs = q.choices.map((c) => c.v);
      assert.equal(new Set(vs).size, vs.length, 'pilihan kembar: ' + q.prompt + ' ' + vs.join('|'));
      assert.equal(new Set(q.choices.map((c) => c.label)).size, vs.length, 'label kembar: ' + q.prompt);
      assert.equal(vs.filter((x) => x === q.answer).length, 1, 'jawaban harus ada tepat satu: ' + q.prompt);
      assert.ok(q.choices.length >= 2 && q.choices.length <= 4, 'banyak pilihan: ' + q.prompt);
      assert.ok(vs.every((x) => typeof x !== 'number' || (Number.isInteger(x) && Math.abs(x) <= 10000000)), 'pilihan di luar jangkauan: ' + q.prompt + ' ' + vs.join('|'));
      if (NILAI_KIND.test(q.kind)) { const nv = q.choices.map((c) => nilai(String(c.v))); assert.equal(new Set(nv.map((x) => x.toFixed(9))).size, nv.length, 'dua pilihan bernilai sama: ' + q.prompt + ' ' + vs.join('|')); }
      assert.ok(q.choices.every((c) => c.v === q.answer || c.why), 'pengecoh tanpa penjelasan: ' + q.prompt);
      assert.ok(q.choices.every((c) => c.v !== q.answer || c.why == null), 'jawaban benar tidak perlu penjelasan salah');
      assert.equal(q.hints.length, 5);
      assert.match(q.hints[4], /Sekarang coba soalmu\.$/, 'petunjuk 5 harus contoh kembar');
      const semua = q.prompt + (q.say || '') + q.hints.join('') + q.choices.map((c) => c.label + (c.why || '')).join('');
      assert.ok(!/undefined|NaN|\[object|null|Infinity|--|\+ −|− −(?!\()/.test(semua), 'teks rusak: ' + q.prompt + ' | ' + semua.slice(0, 300));
      assert.ok(q.hintVisual, 'gambar bantu wajib ada');
      // Petunjuk 1 sampai 4 tidak membocorkan jawaban.
      const ansLabel = q.choices.find((c) => c.v === q.answer)!.label;
      if (typeof q.answer === 'number') {
        for (const bentuk of new Set([String(q.answer), fmt(q.answer)])) {
          const re = new RegExp('(=|jadi|adalah|sampai di|menjadi|hasilnya)\\s*(Rp)?' + bentuk.replace(/[.\-−]/g, '\\$&') + '(?![\\d.,]*\\d)');
          for (let k = 0; k < 4; k++) assert.ok(!re.test(q.hints[k]), 'petunjuk ' + (k + 1) + ' membocorkan: ' + q.prompt + ' | ' + q.hints[k]);
        }
      } else if (!q.prompt.toLowerCase().includes(ansLabel.toLowerCase())) {
        const ada = (t: string, l: string) => new RegExp('(^|[^\\p{L}\\d/,])' + l.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\p{L}\\d/,])', 'iu').test(t);
        for (let k = 0; k < 4; k++) {
          const sebutSemua = q.choices.some((c) => c.v !== q.answer && ada(q.hints[k], c.label));
          assert.ok(!ada(q.hints[k], ansLabel) || sebutSemua, 'petunjuk ' + (k + 1) + ' menyebut jawaban "' + ansLabel + '": ' + q.prompt + ' | ' + q.hints[k]);
        }
      }
      for (const g of [q.visual, q.hintVisual, ...q.choices.map((c) => c.gambar)]) {
        if (!g) continue;
        const s = G.visual(g);
        assert.ok(s.startsWith('<svg') && s.endsWith('</svg>') && !/undefined|NaN|Infinity/.test(s), 'gambar rusak ' + g.type + ': ' + q.prompt + ' ' + s.slice(0, 200));
        const w = Number(s.match(/viewBox="0 0 ([\d.]+) /)?.[1]);
        assert.ok(w > 0 && w <= 400, 'gambar terlalu lebar untuk ponsel (' + w + '): ' + g.type);
      }
      // Gambar soal tidak boleh menuliskan jawabannya (kecuali soal membaca gambar yang memang menampilkan pilihan).
      // Mesin di soal tidak boleh menuliskan jawabannya: keluaran (atau masukan) yang ditanya harus bertanda tanya.
      if (q.kind === 'keluaranFungsi') assert.equal(V(q).keluar, '?');
      if (q.kind === 'masukanFungsi') assert.equal(V(q).masuk, '?');
    }
    assert.ok(jenis.size >= 2, 'variasi jenis soal terlalu sedikit di ' + node.id);
  });
}

test('Pulau 4: alat bilangan', () => {
  assert.equal(P.dz(-25, 1), '−2,5'); assert.equal(P.dz(5, 2), '0,05'); assert.equal(P.dzT(250, 2), '2,5'); assert.equal(P.dzT(1200, 2), '12');
  assert.equal(P.pecZ(-6, 8), '−3/4'); assert.equal(P.lin(2, -3), '2x − 3'); assert.equal(P.lin(-1, 0, 'y'), '−y'); assert.equal(P.lin(0, 7), '7');
  for (const [t, x] of [['−0,75', -0.75], ['3/8', 0.375], ['37,5%', 0.375], ['1.250', 1250], ['−2 1/2', -2.5]] as [string, number][]) assert.ok(dekat(P.nilaiQ(t), x), t);
  for (let n = 3; n <= 12; n++) { const t = P.segiBeraturan(n); for (let i = 0; i < n; i++) assert.ok(Math.abs(sudutDi(t, i) - ((n - 2) * 180) / n) < 0.5); }
  for (let i = 0; i < 300; i++) {
    const sd = [90 + 5 * Math.floor(Math.random() * 6), 80, 100]; sd.push(360 - sd.reduce((a, b) => a + b, 0));
    const t = P.segiDariSudut(sd); if (!t) continue;
    sd.forEach((s, k) => assert.ok(Math.abs(sudutDi(t, k) - s) < 1.5, 'segiDariSudut ' + sd + ' ' + k));
  }
  // Hubungan sudut pada garis sejajar sesuai definisi
  for (const [nama, ps] of Object.entries(P.HUBUNGAN)) for (const [a, b] of ps) {
    assert.equal(P.namaHubungan(a, b), nama);
    const sama = P.sudutSejajar(50, a) === P.sudutSejajar(50, b);
    assert.equal(sama, nama !== 'dalam sepihak', nama);
    if (nama === 'dalam sepihak') assert.equal(P.sudutSejajar(50, a) + P.sudutSejajar(50, b), 180);
  }
});

test('Pulau 4: setiap zona punya level terdaftar dan syarat bonus yang benar', () => {
  assert.equal(ZONA4.length, 5);
  for (const z of ZONA4) {
    for (const id of [...z.main, ...z.bonus, ...z.seq]) assert.equal(E.NODE[id].zona, z.id, id);
    assert.equal(new Set(z.seq).size, z.main.length + z.bonus.length);
    for (const b of z.bonus) { assert.ok(E.NODE[b].bonus); assert.ok(z.syarat[b] && z.main.includes(z.syarat[b]!)); assert.ok(z.seq.indexOf(b) > z.seq.indexOf(z.syarat[b]!)); }
  }
  assert.equal(E.NODES.length, E.ZONA.reduce((s, z) => s + z.seq.length, 0));
  assert.equal(new Set(E.NODES.map((n) => n.id)).size, E.NODES.length);
  assert.equal(NODES4.filter((n) => !n.bonus).length, 27);
  assert.equal(NODES4.filter((n) => n.bonus).length, 10);
  for (const n of NODES4) assert.match(n.cam, /Cambridge \d/, 'kode Cambridge ' + n.id);
});

test('misi Peta Harta Karun: rute, skala, laju, dan petunjuk', () => {
  for (let i = 0; i < 3000; i++) {
    const H = P.hartaBaru();
    const [D, K, B] = H.tempat.map((t) => [t.x, t.y]), Ht = H.harta;
    // Titik-titik di dalam peta, berbeda, dan rute selalu mendatar atau tegak.
    for (const t of [D, K, B, Ht]) assert.ok(Math.abs(t[0]) <= H.maks && Math.abs(t[1]) <= H.maks);
    assert.equal(new Set([D, K, B, Ht].map((t) => t.join(','))).size, 4);
    assert.ok(D[1] === K[1] && K[0] === B[0] && B[1] === Ht[1], 'rute harus mendatar, tegak, mendatar');
    assert.ok([...D, ...K, ...B, ...Ht].some((x) => x < 0), 'peta memakai koordinat negatif');
    const per = H.S / 100, L = P.langkahHarta(H), J = Object.fromEntries(L.map((l) => [l.id, l.jawab]));
    const p1 = Math.abs(K[0] - D[0]), p2 = Math.abs(B[1] - K[1]), p3 = Math.abs(Ht[0] - B[0]);
    assert.equal(J.petak1, p1);
    assert.equal(J.arah1, K[0] > D[0] ? 'Timur' : 'Barat');
    assert.equal(J.arah2, B[1] > K[1] ? 'Utara' : 'Selatan');
    assert.equal(J.arah3, Ht[0] > B[0] ? 'Timur' : 'Barat');
    assert.equal(J.meter1, p1 * per); assert.equal(J.meter2, p2 * per); assert.equal(J.meter3, p3 * per);
    assert.equal(J.total, (p1 + p2 + p3) * per);
    assert.ok(Number.isInteger(J.waktu as number) && (J.waktu as number) * H.laju === J.total);
    const R = P.ruteHarta(H);
    assert.equal(R.reduce((s, r) => s + r.meter, 0), J.total);
    for (const l of L) {
      assert.equal(l.hints.length, 5);
      if (typeof l.jawab === 'number') for (let k = 0; k < 4; k++) assert.ok(!new RegExp('(=|jadi|adalah|menjadi)\\s*(' + l.jawab + '|' + fmt(l.jawab).replace(/\./g, '\\.') + ')(\\D|$)').test(l.hints[k]), 'petunjuk misi membocorkan: ' + l.tanya + ' | ' + l.hints[k]);
      else for (let k = 0; k < 4; k++) assert.ok(!l.hints[k].includes(String(l.jawab)), 'petunjuk arah menyebut jawaban: ' + l.hints[k]);
      if (l.pilihan) assert.ok(l.pilihan.includes(String(l.jawab)));
      assert.ok(l.salah.every((s) => s.v !== l.jawab), 'pengecoh sama dengan jawaban: ' + l.id);
      assert.ok(!/undefined|NaN/.test(l.tanya + l.hints.join('')));
    }
    if (i < 200) { const s = G.visual({ type: 'petaHarta', maks: H.maks, tempat: H.tempat, rute: [D, K, B, Ht], harta: Ht, skala: '1 : 5.000' }); assert.ok(s.startsWith('<svg') && !/NaN|undefined/.test(s)); }
  }
  const H = P.hartaBaru(), [hx, hy] = H.harta;
  assert.ok(P.cekHarta(H, hx, hy).ok);
  assert.ok(!P.cekHarta(H, hy, hx).ok || hx === hy);
  if (hx) assert.match(P.cekHarta(H, -hx, hy).pesan, /tanda x/);
  if (hy) assert.match(P.cekHarta(H, hx, -hy).pesan, /tanda y/);
});

test('gerbang Pulau 4: sepuluh soal dari lima zona Pulau 3', () => {
  for (let i = 0; i < 50; i++) {
    const qs = E.soalGerbang(4);
    assert.equal(qs.length, E.GERBANG_SOAL);
    for (const z of E.zonaPulau(3)) assert.equal(qs.filter((q) => z.main.slice(-2).includes(q.node)).length, 2, z.id);
  }
});

test('tes penempatan empat pulau: kelas 7 mulai di Pulau 4', () => {
  const sim = (kelas: number, z: E.ZonaId, fn: (l: number) => boolean) => { const t = E.tesBaru(kelas, z); while (!t.selesai) { E.tesSoal(t); E.tesJawab(t, fn(t.level)); } return { t, h: E.tesHasil(t) }; };
  for (const z of E.ELEMEN) {
    const T = E.tangga(z.id), L123 = E.ZONA.filter((x) => x.elemen === z.id && x.pulau <= 3).reduce((s, x) => s + x.main.length, 0);
    assert.equal(E.ZONA_BY[E.NODE[T[L123]].zona].pulau, 4);
    assert.equal(E.tesBaru(7, z.id).level, L123 + 1, 'kelas 7 mulai di awal Pulau 4');
    assert.equal(sim(7, z.id, (l) => l <= L123).h.mulai, L123 + 1, z.id + ' kelas 7');
    assert.ok(sim(7, z.id, (l) => l <= L123 - 1).h.mulai <= L123, z.id + ' kelas 7 lemah turun ke Pulau 3');
    for (let i = 0; i < 300; i++) { const r = sim(1 + (i % 7), z.id, () => Math.random() < 0.5); assert.ok(r.t.n <= r.t.maks && r.h.mulai >= 1 && r.h.mulai <= T.length + 1); }
  }
  assert.deepEqual([1, 2, 3, 4, 5].map((k) => E.tesBaru(k, 'geo').level), [1, 2, 5, 6, 9], 'titik mulai kelas 1–5 tidak berubah');
  assert.equal(E.pulauKelas(7), 4); assert.equal(E.pulauKelas(6), 3); assert.equal(E.pulauKelas(9), 6);
});

test('aturan buka Pulau 4: gerbang, tes penempatan, misi, dan lencana', async () => {
  const St = await import('../src/lib/store.ts');
  const S = St.baru();
  S.profil = { nama: 'Uji', kelas: 7, mode: 'gabungan', minat: 'game' };
  for (const z of ZONA4) assert.ok(!St.zonaTerbuka(S, z), z.id + ' tertutup');
  assert.ok(!St.pulauTerbuka(S, 4));
  const L123 = E.ZONA.filter((x) => x.elemen === 'aljabar' && x.pulau <= 3).reduce((s, x) => s + x.main.length, 0);
  S.tes = { mulai: 1, zona: { aljabar: L123 + 1 } };
  assert.ok(St.zonaTerbuka(S, E.ZONA_BY.aljabar4) && !St.zonaTerbuka(S, E.ZONA_BY.geo4));
  assert.ok(St.pulauTerbuka(S, 4) && St.terbuka(S, 'a41') && !St.terbuka(S, 'a42') && !St.terbuka(S, 'a4n'));
  S.nodes.a41 = { bintang: 2, tes: false, main: 1 }; S.nodes.a42 = { bintang: 3, tes: false, main: 1 };
  assert.ok(St.terbuka(S, 'a4n') && St.terbuka(S, 'a43') && !St.terbuka(S, 'a4f'));
  St.catatGerbang(S, 4, 9, true);
  for (const z of ZONA4) assert.ok(St.zonaTerbuka(S, z));
  for (const z of E.zonaPulau(3)) for (const id of z.main) assert.ok(St.kuasai(S, id), id);
  assert.ok(St.cekLencana(S).includes('gerbang4'));
  assert.ok(!St.misiTerbuka(S, 4));
  for (const id of St.SYARAT_MISI[4]) S.nodes[id] = { bintang: 2, tes: false, main: 1 };
  assert.ok(St.misiTerbuka(S, 4));
  for (const z of [1, 2, 3, 4].flatMap((p) => E.zonaPulau(p))) for (const id of z.seq) S.nodes[id] = { bintang: 3, tes: false, main: 1 };
  S.misi.selesai = true; S.misi2 = { selesai: true }; S.misi3 = { selesai: true };
  S.gerbang = { ...S.gerbang, 2: { lulus: true, skor: 9, tanggal: '2026-12-19' }, 3: { lulus: true, skor: 9, tanggal: '2026-12-19' } };
  assert.equal(St.posisi(S).id, 'misi');
  assert.equal(St.posisi(S).pulau, 4);
  S.misi4 = { selesai: true };
  St.cekLencana(S);
  for (const k of ['bilangan4', 'aljabar4', 'ukur4', 'geo4', 'data4', 'harta', 'pulau4']) assert.ok(S.lencana.includes(k), k);
  assert.equal(St.posisi(S).id, 'gerbang', 'berikutnya Gerbang ke Gunung Fungsi di peta Pulau 4');
  assert.equal(St.posisi(S).pulau, 4);
  assert.match(St.posisi(S).nama, /Gunung Fungsi/);
  for (const k of Object.keys(St.LENCANA)) { const s = G.lencana(k, 40); assert.ok(s.startsWith('<svg') && !/NaN|undefined/.test(s), k); }
});
