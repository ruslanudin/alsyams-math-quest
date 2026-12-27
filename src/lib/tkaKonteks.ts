/* Soal berkonteks untuk Simulasi TKA: satu cerita dengan beberapa pernyataan yang dinilai benar atau salah.
   Semua cerita dan angkanya dibuat sendiri. Setiap pernyataan punya versi benar dan versi salah, jadi satu cerita bisa dipakai untuk dua bentuk soal. */
import type { Visual } from './engine.ts';
import { pick, ri, shuffle } from './acak.ts';

export type Jenjang = 'sd' | 'smp';
export type ElemenTka = 'bilangan' | 'aljabar' | 'geo' | 'data';
/** `ya`: versi yang benar. `bukan`: versi yang salah. `sebab`: penjelasan untuk pembahasan. */
export interface Fakta { ya: string; bukan: string; sebab: string }
export interface Cerita { teks: string; visual?: Visual; fakta: Fakta[] }
export interface Konteks { id: string; jenjang: Jenjang; elemen: ElemenTka; buat: () => Cerita }

const N = (n: number) => { const [a, b] = String(Math.round(Math.abs(n) * 1000) / 1000).split('.'); return (n < 0 ? '−' : '') + a.replace(/\B(?=(\d{3})+$)/g, '.') + (b ? ',' + b : ''); };
const rp = (n: number) => 'Rp' + N(n);
const fpb = (a: number, b: number): number => (b ? fpb(b, a % b) : a);
const F = (n: number, d: number) => { const k = fpb(n, d); return n / k + '/' + d / k; };
const jam = (m: number) => String(Math.floor(m / 60)).padStart(2, '0') + '.' + String(m % 60).padStart(2, '0');
/** Nilai salah pertama yang memang berbeda dari jawaban. */
const lain = (benar: number, ...calon: number[]) => calon.find((c) => Math.abs(c - benar) > 1e-9) ?? benar + 1;
const pangkat = (n: number) => String(n).replace(/[-0-9]/g, (c) => ({ '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' })[c]!);
const f = (ya: string, bukan: string, sebab: string): Fakta => ({ ya, bukan, sebab });
const suku = (b: number) => (b < 0 ? ' − ' + -b : ' + ' + b);
const NAMA = ['Dina', 'Eko', 'Fitri', 'Bayu', 'Sari', 'Tio', 'Wulan', 'Raka'];

const SD: [string, ElemenTka, () => Cerita][] = [
  ['pecahan', 'bilangan', () => {
    const [A, B, C] = shuffle(NAMA), [a, b, c] = shuffle([4, 5, 8, 10, 12, 14, 15, 16]);
    const urut = [{ n: A, v: a }, { n: B, v: b }, { n: C, v: c }].sort((x, y) => x.v - y.v), [lo, md, hi] = urut;
    const samakan = 'Samakan penyebutnya: ' + [[A, a], [B, b], [C, c]].map(([n, v]) => n + ' ' + v + '/20').join(', ') + '.';
    const s = a + b, X = a === 10 ? { n: B, v: b } : { n: A, v: a };
    return { teks: 'Tiga botol air ukurannya sama dan semuanya penuh. ' + A + ' minum ' + F(a, 20) + ' botol, ' + B + ' minum ' + F(b, 20) + ' botol, dan ' + C + ' minum ' + F(c, 20) + ' botol.', fakta: [
      f(hi.n + ' minum paling banyak.', md.n + ' minum paling banyak.', samakan),
      f('Urutan dari yang paling sedikit minum: ' + lo.n + ', ' + md.n + ', ' + hi.n + '.', 'Urutan dari yang paling sedikit minum: ' + md.n + ', ' + lo.n + ', ' + hi.n + '.', samakan),
      f('Air di botol ' + X.n + ' masih tersisa ' + F(20 - X.v, 20) + ' bagian.', 'Air di botol ' + X.n + ' masih tersisa ' + F(X.v, 20) + ' bagian.', '1 − ' + F(X.v, 20) + ' = ' + F(20 - X.v, 20) + '.'),
      f('Bagian yang diminum ' + C + ' sama dengan ' + 5 * c + '%.', 'Bagian yang diminum ' + C + ' sama dengan ' + lain(5 * c, 100 - 5 * c, 20) + '%.', F(c, 20) + ' = ' + 5 * c + '/100 = ' + 5 * c + '%.'),
      f(A + ' dan ' + B + ' bersama-sama minum ' + (s > 20 ? 'lebih dari' : s < 20 ? 'kurang dari' : 'tepat') + ' satu botol.', A + ' dan ' + B + ' bersama-sama minum ' + (s > 20 ? 'kurang dari' : 'lebih dari') + ' satu botol.', a + '/20 + ' + b + '/20 = ' + s + '/20.'),
      f('Selisih minum ' + hi.n + ' dan ' + lo.n + ' adalah ' + F(hi.v - lo.v, 20) + ' botol.', 'Selisih minum ' + hi.n + ' dan ' + lo.n + ' adalah ' + F(hi.v - lo.v + 1, 20) + ' botol.', hi.v + '/20 − ' + lo.v + '/20 = ' + F(hi.v - lo.v, 20) + '.'),
    ] };
  }],
  ['perahu', 'bilangan', () => {
    const [a, b] = pick([[12, 18], [15, 20], [10, 15], [20, 30], [15, 25], [12, 20]]), p = fpb(a, b), k = (a * b) / p, m = ri(3, 4);
    return { teks: 'Perahu merah berangkat setiap ' + a + ' menit dan perahu biru setiap ' + b + ' menit. Pukul 07.00 keduanya berangkat bersama.', fakta: [
      f('Keduanya berangkat bersama lagi ' + k + ' menit kemudian.', 'Keduanya berangkat bersama lagi ' + (a + b) + ' menit kemudian.', 'KPK dari ' + a + ' dan ' + b + ' adalah ' + k + '.'),
      f('FPB dari ' + a + ' dan ' + b + ' adalah ' + p + '.', 'FPB dari ' + a + ' dan ' + b + ' adalah ' + k + '.', p + ' adalah bilangan terbesar yang membagi habis ' + a + ' dan ' + b + '. ' + k + ' adalah KPK-nya.'),
      f('Pukul ' + jam(420 + a * m) + ' ada perahu merah yang berangkat.', 'Pukul ' + jam(420 + a * m + 5) + ' ada perahu merah yang berangkat.', 'Perahu merah berangkat pada menit ke-' + [1, 2, 3, 4].map((x) => a * x).join(', ') + ', dan seterusnya.'),
      f('Dalam ' + k + ' menit setelah pukul 07.00, perahu merah berangkat ' + k / a + ' kali lagi.', 'Dalam ' + k + ' menit setelah pukul 07.00, perahu merah berangkat ' + k / b + ' kali lagi.', k + ' : ' + a + ' = ' + k / a + '.'),
      f(k + ' adalah kelipatan ' + a + ' dan juga kelipatan ' + b + '.', b + ' adalah kelipatan ' + a + '.', k + ' = ' + k / a + ' × ' + a + ' = ' + k / b + ' × ' + b + ', sedangkan ' + b + ' tidak habis dibagi ' + a + '.'),
    ] };
  }],
  ['panen', 'bilangan', () => {
    let k = 0, m = 0, p = 0, r = 0;
    do { k = ri(8, 15); m = ri(24, 38); p = pick([12, 15, 18, 20]); r = (k * m) % p; } while (!r);
    const n = k * m, q = Math.floor(n / p);
    return { teks: 'Hasil panen jeruk dikemas dalam ' + k + ' peti. Setiap peti berisi ' + m + ' jeruk. Semua jeruk lalu dipindahkan ke kantong yang masing-masing memuat ' + p + ' jeruk.', fakta: [
      f('Hasil panennya ' + N(n) + ' jeruk.', 'Hasil panennya ' + N(n + m) + ' jeruk.', k + ' × ' + m + ' = ' + N(n) + '.'),
      f('Ada ' + q + ' kantong yang terisi penuh.', 'Ada ' + (q + 1) + ' kantong yang terisi penuh.', N(n) + ' : ' + p + ' = ' + q + ' sisa ' + r + '.'),
      f('Setelah kantong-kantong penuh, tersisa ' + r + ' jeruk.', 'Setelah kantong-kantong penuh, tersisa ' + lain(r, p - r, r + 1) + ' jeruk.', N(n) + ' − ' + q + ' × ' + p + ' = ' + r + '.'),
      f('Perlu ' + (p - r) + ' jeruk lagi supaya kantong terakhir ikut penuh.', 'Perlu ' + lain(p - r, r, r + 1) + ' jeruk lagi supaya kantong terakhir ikut penuh.', 'Kantong terakhir baru berisi ' + r + ', jadi kurang ' + p + ' − ' + r + ' = ' + (p - r) + '.'),
      f('Kalau 2 peti dijual, sisanya ' + N(n - 2 * m) + ' jeruk.', 'Kalau 2 peti dijual, sisanya ' + N(n - 2) + ' jeruk.', '2 peti berisi ' + 2 * m + ' jeruk. ' + N(n) + ' − ' + 2 * m + ' = ' + N(n - 2 * m) + '.'),
    ] };
  }],
  ['beras', 'bilangan', () => {
    const h = ri(12, 16) * 1000, u = ri(1, 3), w = u + 0.5, tot = h * w, byr = tot > 50000 ? 100000 : 50000, bs = Math.floor(byr / h);
    return { teks: 'Harga beras ' + rp(h) + ' per kilogram. Bu Ratna membeli ' + N(w) + ' kg dan membayar dengan uang ' + rp(byr) + '.', fakta: [
      f('Berat beras itu ' + N(w * 1000) + ' gram.', 'Berat beras itu ' + N(w * 100) + ' gram.', '1 kg = 1.000 gram, jadi ' + N(w) + ' kg = ' + N(w * 1000) + ' gram.'),
      f(N(w) + ' kg sama dengan ' + u + ' 1/2 kg.', N(w) + ' kg sama dengan ' + u + ' 1/5 kg.', '0,5 = 5/10 = 1/2.'),
      f('Harga beras yang dibeli ' + rp(tot) + '.', 'Harga beras yang dibeli ' + rp(h * u + 500) + '.', u + ' kg harganya ' + rp(h * u) + ', setengah kilogram ' + rp(h / 2) + '. Jumlahnya ' + rp(tot) + '.'),
      f('Kembaliannya ' + rp(byr - tot) + '.', 'Kembaliannya ' + rp(byr - h * u) + '.', rp(byr) + ' − ' + rp(tot) + ' = ' + rp(byr - tot) + '.'),
      f('Dengan ' + rp(byr) + ', Bu Ratna bisa membeli paling banyak ' + bs + ' kg beras utuh.', 'Dengan ' + rp(byr) + ', Bu Ratna bisa membeli paling banyak ' + (bs + 1) + ' kg beras utuh.', bs + ' kg harganya ' + rp(bs * h) + ', sedangkan ' + (bs + 1) + ' kg harganya ' + rp((bs + 1) * h) + '.'),
    ] };
  }],
  ['kebun', 'geo', () => {
    const l = ri(5, 9), p = l + 2 * ri(1, 4), K = 2 * (p + l), s = (p + l) / 2;
    return { teks: 'Kebun Pak Hasan berbentuk persegi panjang. Panjangnya ' + p + ' m dan lebarnya ' + l + ' m.', visual: { type: 'bangunUkur', titik: [[0, 0], [p, 0], [p, l], [0, l]], label: [p + ' m', l + ' m', null, null] } as Visual, fakta: [
      f('Keliling kebun itu ' + K + ' m.', 'Keliling kebun itu ' + (p + l) + ' m.', '2 × (' + p + ' + ' + l + ') = ' + K + ' m.'),
      f('Luas kebun itu ' + p * l + ' m².', 'Luas kebun itu ' + lain(p * l, K, p * l + l) + ' m².', p + ' × ' + l + ' = ' + p * l + ' m².'),
      f('Kalau panjangnya ditambah 2 m, luasnya bertambah ' + 2 * l + ' m².', 'Kalau panjangnya ditambah 2 m, luasnya bertambah 2 m².', 'Tambahannya persegi panjang 2 m × ' + l + ' m = ' + 2 * l + ' m².'),
      f('Kebun persegi dengan sisi ' + s + ' m kelilingnya sama dengan kebun itu.', 'Kebun persegi dengan sisi ' + l + ' m kelilingnya sama dengan kebun itu.', '4 × ' + s + ' = ' + K + ' m, sedangkan 4 × ' + l + ' = ' + 4 * l + ' m.'),
      f('Kebun persegi dengan keliling yang sama akan lebih luas.', 'Kebun persegi dengan keliling yang sama akan lebih sempit.', 'Persegi bersisi ' + s + ' m luasnya ' + s * s + ' m², lebih besar daripada ' + p * l + ' m².'),
    ] };
  }],
  ['akuarium', 'geo', () => {
    const p = pick([40, 50, 60]), l = pick([20, 30]), t = pick([30, 40]), h = t - 10, V = (p * l * t) / 1000, v = (p * l * h) / 1000;
    return { teks: 'Akuarium berbentuk balok. Panjangnya ' + p + ' cm, lebarnya ' + l + ' cm, dan tingginya ' + t + ' cm. Sekarang akuarium itu berisi air setinggi ' + h + ' cm. Ingat, 1 liter = 1.000 cm³.', fakta: [
      f('Akuarium itu bisa menampung paling banyak ' + N(V) + ' liter air.', 'Akuarium itu bisa menampung paling banyak ' + N(V / 10) + ' liter air.', p + ' × ' + l + ' × ' + t + ' = ' + N(p * l * t) + ' cm³ = ' + N(V) + ' liter.'),
      f('Air di dalamnya sekarang ' + N(v) + ' liter.', 'Air di dalamnya sekarang ' + N(V) + ' liter.', p + ' × ' + l + ' × ' + h + ' = ' + N(p * l * h) + ' cm³ = ' + N(v) + ' liter.'),
      f('Perlu ' + N(V - v) + ' liter lagi supaya penuh.', 'Perlu ' + N(lain(V - v, 10, v)) + ' liter lagi supaya penuh.', N(V) + ' − ' + N(v) + ' = ' + N(V - v) + ' liter.'),
      f('Luas alas akuarium ' + N(p * l) + ' cm².', 'Luas alas akuarium ' + N(2 * (p + l)) + ' cm².', p + ' × ' + l + ' = ' + N(p * l) + ' cm².'),
      f('Airnya sudah mengisi lebih dari setengah akuarium.', 'Airnya belum sampai setengah akuarium.', 'Setengah dari ' + t + ' cm adalah ' + t / 2 + ' cm, sedangkan airnya setinggi ' + h + ' cm.'),
    ] };
  }],
  ['bus', 'geo', () => {
    const v1 = pick([40, 50, 60]), v2 = pick([45, 55, 70]), t1 = ri(2, 4), t2 = pick([2, 3, 4].filter((x) => x !== t1)), d1 = v1 * t1, d2 = v2 * t2, cepat = v1 > v2 ? 'Melati' : 'Kenanga', lambat = v1 > v2 ? 'Kenanga' : 'Melati';
    return { teks: 'Bus Melati menempuh ' + d1 + ' km dalam ' + t1 + ' jam. Bus Kenanga menempuh ' + d2 + ' km dalam ' + t2 + ' jam. Kecepatan keduanya tetap.', fakta: [
      f('Kecepatan Bus Melati ' + v1 + ' km/jam.', 'Kecepatan Bus Melati ' + v2 + ' km/jam.', d1 + ' : ' + t1 + ' = ' + v1 + ' km/jam.'),
      f('Bus ' + cepat + ' lebih cepat.', 'Bus ' + lambat + ' lebih cepat.', 'Bandingkan jarak dalam 1 jam: Melati ' + v1 + ' km, Kenanga ' + v2 + ' km.'),
      f('Dalam 30 menit, Bus Melati menempuh ' + v1 / 2 + ' km.', 'Dalam 30 menit, Bus Melati menempuh ' + v1 + ' km.', '30 menit adalah setengah jam, jadi ' + v1 + ' : 2 = ' + v1 / 2 + ' km.'),
      f('Untuk menempuh ' + v1 * 5 + ' km, Bus Melati perlu 5 jam.', 'Untuk menempuh ' + v1 * 5 + ' km, Bus Melati perlu 4 jam.', v1 * 5 + ' : ' + v1 + ' = 5 jam.'),
      f('Dalam ' + (t2 + 1) + ' jam, Bus Kenanga menempuh ' + v2 * (t2 + 1) + ' km.', 'Dalam ' + (t2 + 1) + ' jam, Bus Kenanga menempuh ' + (d2 + v1) + ' km.', v2 + ' × ' + (t2 + 1) + ' = ' + v2 * (t2 + 1) + ' km.'),
    ] };
  }],
  ['segiempat', 'geo', () => ({ teks: 'Perhatikan sifat-sifat bangun segiempat.', fakta: shuffle([
    f('Keempat sisi belah ketupat sama panjang.', 'Keempat sisi persegi panjang selalu sama panjang.', 'Belah ketupat punya empat sisi yang sama. Pada persegi panjang, yang pasti sama hanya sisi yang berhadapan.'),
    f('Persegi panjang punya empat sudut siku-siku.', 'Belah ketupat selalu punya empat sudut siku-siku.', 'Sudut belah ketupat boleh lancip dan tumpul. Yang selalu siku-siku adalah persegi dan persegi panjang.'),
    f('Jajargenjang punya dua pasang sisi yang sejajar.', 'Layang-layang selalu punya dua pasang sisi yang sejajar.', 'Sisi jajargenjang yang berhadapan sejajar. Pada layang-layang, sisi yang sama panjang justru berdekatan.'),
    f('Persegi punya empat sumbu simetri.', 'Setiap persegi panjang punya empat sumbu simetri.', 'Persegi bisa dilipat tepat lewat dua garis tengah dan dua diagonal. Persegi panjang biasa hanya punya dua.'),
    f('Kedua diagonal persegi panjang sama panjang.', 'Kedua diagonal jajargenjang selalu sama panjang.', 'Jajargenjang yang miring punya satu diagonal panjang dan satu diagonal pendek.'),
    f('Jumlah keempat sudut segiempat adalah 360°.', 'Jumlah keempat sudut segiempat adalah 180°.', 'Segiempat bisa dipotong menjadi dua segitiga, jadi 2 × 180° = 360°.'),
  ]) })],
  ['jadwal', 'geo', () => {
    const s = 60 * ri(7, 9) + pick([10, 15, 30, 45]), d = pick([75, 90]), i = pick([15, 20]), p = pick([30, 40, 45]), T = d + i + p;
    return { teks: 'Latihan angklung dimulai pukul ' + jam(s) + ' dan berlangsung ' + d + ' menit. Setelah istirahat ' + i + ' menit, ada pentas kecil selama ' + p + ' menit.', fakta: [
      f('Latihan selesai pukul ' + jam(s + d) + '.', 'Latihan selesai pukul ' + jam(s + d + 10) + '.', jam(s) + ' ditambah ' + d + ' menit adalah ' + jam(s + d) + '.'),
      f('Pentas dimulai pukul ' + jam(s + d + i) + '.', 'Pentas dimulai pukul ' + jam(s + d + i + 5) + '.', 'Latihan selesai pukul ' + jam(s + d) + ', lalu istirahat ' + i + ' menit.'),
      f('Seluruh kegiatan berlangsung ' + Math.floor(T / 60) + ' jam ' + (T % 60 ? T % 60 + ' menit.' : 'tepat.'), 'Seluruh kegiatan berlangsung ' + Math.floor(T / 100) + ' jam ' + (T % 100) + ' menit.', d + ' + ' + i + ' + ' + p + ' = ' + T + ' menit. Satu jam adalah 60 menit.'),
      f('Latihan berlangsung ' + (d === 75 ? '1 1/4' : '1 1/2') + ' jam.', 'Latihan berlangsung ' + (d === 75 ? '1 1/2' : '1 1/4') + ' jam.', d + ' menit = 60 menit + ' + (d - 60) + ' menit, dan ' + (d - 60) + ' menit adalah ' + F(d - 60, 60) + ' jam.'),
      f('Latihan ' + (d - p) + ' menit lebih lama daripada pentas.', 'Latihan ' + (d - i) + ' menit lebih lama daripada pentas.', d + ' − ' + p + ' = ' + (d - p) + ' menit.'),
    ] };
  }],
  ['satuan', 'geo', () => {
    const a = ri(2, 6), c = ri(3, 8), d = ri(2, 7), e = pick([125, 175, 245, 275, 340]), j = ri(1, 3), m = pick([10, 15, 25]);
    return { teks: 'Wulan memeriksa catatan ukuran di buku percobaannya.', fakta: [
      f(a + ',5 kg sama dengan ' + N(a * 1000 + 500) + ' gram.', a + ',5 kg sama dengan ' + N(a * 100 + 50) + ' gram.', '1 kg = 1.000 gram.'),
      f(c + ' menit sama dengan ' + c * 60 + ' detik.', c + ' menit sama dengan ' + c * 100 + ' detik.', '1 menit = 60 detik.'),
      f(d + ' liter sama dengan ' + N(d * 1000) + ' mililiter.', d + ' liter sama dengan ' + N(d * 100) + ' mililiter.', '1 liter = 1.000 mililiter.'),
      f(e + ' cm sama dengan ' + N(e / 100) + ' m.', e + ' cm sama dengan ' + N(e / 10) + ' m.', '1 m = 100 cm, jadi ' + e + ' : 100 = ' + N(e / 100) + '.'),
      f(j + ' jam ' + m + ' menit sama dengan ' + (j * 60 + m) + ' menit.', j + ' jam ' + m + ' menit sama dengan ' + (j * 100 + m) + ' menit.', '1 jam = 60 menit.'),
    ] };
  }],
  ['pinjam', 'data', () => {
    const ns = shuffle([10, 15, 20, 25, 30, 35, 40, 45]).slice(0, 4), H = ['Senin', 'Selasa', 'Rabu', 'Kamis'], tot = ns.reduce((x, y) => x + y, 0);
    const hi = Math.max(...ns), lo = Math.min(...ns), i = ns.indexOf(hi), j = ns.indexOf(lo), kiri = ns[0] + ns[1], kanan = ns[2] + ns[3], banding = kiri > kanan ? 'lebih banyak daripada' : kiri < kanan ? 'lebih sedikit daripada' : 'sama dengan';
    return { teks: 'Diagram ini menunjukkan banyak buku yang dipinjam dari perpustakaan selama empat hari.', visual: { type: 'batang3', judul: 'Buku yang dipinjam', sumbu: { x: 'Hari', y: 'Banyak buku' }, baris: H.map((label, k) => ({ label, n: ns[k] })), skala: 5, maks: 45 } as Visual, fakta: [
      f('Buku paling banyak dipinjam pada hari ' + H[i] + '.', 'Buku paling banyak dipinjam pada hari ' + H[(i + 1) % 4] + '.', 'Batang tertinggi ada di hari ' + H[i] + ', yaitu ' + hi + ' buku.'),
      f('Selama empat hari, ' + tot + ' buku dipinjam.', 'Selama empat hari, ' + (tot - 5) + ' buku dipinjam.', ns.join(' + ') + ' = ' + tot + '.'),
      f('Selisih hari paling ramai dan paling sepi adalah ' + (hi - lo) + ' buku.', 'Selisih hari paling ramai dan paling sepi adalah ' + (hi - lo + 5) + ' buku.', H[i] + ' ' + hi + ', ' + H[j] + ' ' + lo + '. Selisihnya ' + (hi - lo) + '.'),
      f('Dari Senin ke Selasa, banyak buku yang dipinjam ' + (ns[1] > ns[0] ? 'bertambah' : 'berkurang') + '.', 'Dari Senin ke Selasa, banyak buku yang dipinjam ' + (ns[1] > ns[0] ? 'berkurang' : 'bertambah') + '.', 'Senin ' + ns[0] + ' buku, Selasa ' + ns[1] + ' buku.'),
      f('Gabungan Senin dan Selasa ' + banding + ' gabungan Rabu dan Kamis.', 'Gabungan Senin dan Selasa ' + (kiri > kanan ? 'lebih sedikit daripada' : 'lebih banyak daripada') + ' gabungan Rabu dan Kamis.', 'Senin dan Selasa ' + kiri + ', Rabu dan Kamis ' + kanan + '.'),
    ] };
  }],
  ['sepatu', 'data', () => {
    const U = [35, 36, 37, 38, 39], ns = shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5), tot = ns.reduce((x, y) => x + y, 0), hi = Math.max(...ns), i = ns.indexOf(hi), besar = ns[3] + ns[4], kecil = ns[0];
    return { teks: 'Tabel ini mencatat ukuran sepatu murid di satu kelas.', visual: { type: 'tabel', judul: 'Ukuran sepatu', kolom: ['Ukuran', 'Banyak murid'], baris: U.map((u, k) => ({ label: String(u), n: ns[k] })) } as Visual, fakta: [
      f('Ukuran yang paling banyak dipakai adalah ' + U[i] + '.', 'Ukuran yang paling banyak dipakai adalah ' + U[(i + 1) % 5] + '.', 'Ukuran ' + U[i] + ' dipakai ' + hi + ' murid, paling banyak di tabel.'),
      f('Banyak murid yang dicatat ' + tot + ' orang.', 'Banyak murid yang dicatat 5 orang.', ns.join(' + ') + ' = ' + tot + '.'),
      f('Murid yang ukuran sepatunya lebih dari 37 ada ' + besar + ' orang.', 'Murid yang ukuran sepatunya lebih dari 37 ada ' + (besar + ns[2]) + ' orang.', 'Lebih dari 37 berarti 38 dan 39: ' + ns[3] + ' + ' + ns[4] + ' = ' + besar + '.'),
      f('Murid yang ukuran sepatunya kurang dari 36 ada ' + kecil + ' orang.', 'Murid yang ukuran sepatunya kurang dari 36 ada ' + (kecil + ns[1]) + ' orang.', 'Kurang dari 36 berarti hanya ukuran 35.'),
      f('Selisih banyak murid berukuran 36 dan 38 adalah ' + Math.abs(ns[1] - ns[3]) + ' orang.', 'Selisih banyak murid berukuran 36 dan 38 adalah ' + lain(Math.abs(ns[1] - ns[3]), 2, 3) + ' orang.', 'Yang dibandingkan banyak muridnya, ' + ns[1] + ' dan ' + ns[3] + ', bukan ukuran sepatunya.'),
    ] };
  }],
];

const SMP: [string, ElemenTka, () => Cerita][] = [
  ['suhu', 'bilangan', () => {
    let a = 0, b = 0, c = 0, d = 0;
    do { a = ri(4, 9); b = -ri(1, 4); c = -ri(5, 9); d = ri(6, 14); } while ((a + b + c + d) % 4 || a + b === 0);
    const r = (a + b + c + d) / 4;
    return { teks: 'Suhu di puncak gunung dicatat empat kali: pukul 18.00 ' + N(a) + '°C, pukul 24.00 ' + N(b) + '°C, pukul 04.00 ' + N(c) + '°C, dan pukul 10.00 ' + N(d) + '°C.', fakta: [
      f('Dari pukul 18.00 ke 24.00 suhu turun ' + (a - b) + ' derajat.', 'Dari pukul 18.00 ke 24.00 suhu turun ' + Math.abs(a + b) + ' derajat.', N(a) + ' − (' + N(b) + ') = ' + (a - b) + '.'),
      f('Pukul 04.00 lebih dingin daripada pukul 24.00.', 'Pukul 24.00 lebih dingin daripada pukul 04.00.', N(c) + ' < ' + N(b) + ', karena ' + N(c) + ' lebih jauh di bawah nol.'),
      f('Rata-rata keempat suhu itu ' + N(r) + '°C.', 'Rata-rata keempat suhu itu ' + N((a - b - c + d) / 4) + '°C.', 'Jumlahnya ' + N(a + b + c + d) + ', lalu dibagi 4. Tanda minusnya ikut dihitung.'),
      f('Kalau suhu pukul 24.00 dan 04.00 dijumlahkan, hasilnya ' + N(b + c) + '.', 'Kalau suhu pukul 24.00 dan 04.00 dijumlahkan, hasilnya ' + N(b - c) + '.', N(b) + ' + (' + N(c) + ') = ' + N(b + c) + '.'),
      f('Selisih suhu tertinggi dan terendah ' + (Math.max(a, d) - c) + ' derajat.', 'Selisih suhu tertinggi dan terendah ' + (Math.max(a, d) + c) + ' derajat.', N(Math.max(a, d)) + ' − (' + N(c) + ') = ' + (Math.max(a, d) - c) + '.'),
    ] };
  }],
  ['peta', 'bilangan', () => {
    const [n, per] = pick([[50000, 0.5], [200000, 2], [500000, 5]]), x = ri(3, 8), y = pick([4, 5, 6, 9, 10].filter((v) => v !== x));
    return { teks: 'Pada peta berskala 1 : ' + N(n) + ', jarak Desa Asri ke Desa Bening ' + x + ' cm, dan jarak Desa Bening ke Desa Cempaka ' + y + ' cm.', fakta: [
      f('1 cm pada peta mewakili ' + N(per) + ' km.', '1 cm pada peta mewakili ' + N(per * 10) + ' km.', N(n) + ' cm = ' + N(n / 100) + ' m = ' + N(per) + ' km.'),
      f('Jarak sebenarnya Asri ke Bening ' + N(x * per) + ' km.', 'Jarak sebenarnya Asri ke Bening ' + N(x + per) + ' km.', x + ' × ' + N(per) + ' km = ' + N(x * per) + ' km.'),
      f('Perjalanan Asri ke Cempaka lewat Bening ' + N((x + y) * per) + ' km.', 'Perjalanan Asri ke Cempaka lewat Bening ' + (x + y) + ' km.', '(' + x + ' + ' + y + ') × ' + N(per) + ' = ' + N((x + y) * per) + ' km.'),
      f('Jarak ' + N(10 * per) + ' km digambar 10 cm pada peta itu.', 'Jarak 10 km digambar 10 cm pada peta itu.', '10 cm mewakili 10 × ' + N(per) + ' = ' + N(10 * per) + ' km.'),
      f('Pada peta berskala 1 : ' + N(2 * n) + ', jarak Asri ke Bening digambar ' + N(x / 2) + ' cm.', 'Pada peta berskala 1 : ' + N(2 * n) + ', jarak Asri ke Bening digambar ' + 2 * x + ' cm.', 'Setiap 1 cm mewakili jarak dua kali lipat, jadi gambarnya menjadi setengahnya.'),
    ] };
  }],
  ['pagar', 'bilangan', () => {
    const [p, h, q, r] = pick([[6, 10, 5, 12], [8, 15, 12, 20], [12, 10, 8, 15], [10, 12, 8, 15]]), W = p * h;
    return { teks: 'Sebuah pagar selesai dikerjakan ' + p + ' orang dalam ' + h + ' hari. Semua orang bekerja sama cepat.', fakta: [
      f('Kalau dikerjakan ' + q + ' orang, pagar selesai dalam ' + W / q + ' hari.', 'Kalau dikerjakan ' + q + ' orang, pagar selesai dalam ' + N(Math.round((h * q) / p * 10) / 10) + ' hari.', p + ' × ' + h + ' = ' + W + ' hari kerja, lalu ' + W + ' : ' + q + ' = ' + W / q + '.'),
      f('Kalau dikerjakan satu orang saja, pagar selesai dalam ' + W + ' hari.', 'Kalau dikerjakan satu orang saja, pagar selesai dalam ' + (p + h) + ' hari.', p + ' × ' + h + ' = ' + W + '.'),
      f('Banyak orang dan lama pengerjaan berbanding berbalik nilai.', 'Banyak orang dan lama pengerjaan berbanding senilai.', 'Makin banyak orang, makin sedikit harinya, dan hasil kalinya tetap ' + W + '.'),
      f('Supaya selesai dalam ' + W / r + ' hari, perlu tambahan ' + (r - p) + ' orang.', 'Supaya selesai dalam ' + W / r + ' hari, perlu tambahan ' + r + ' orang.', W + ' : ' + W / r + ' = ' + r + ' orang. Yang sudah ada ' + p + ', jadi tambahannya ' + (r - p) + '.'),
      f('Setelah 2 hari, ' + p + ' orang itu menyelesaikan ' + F(2, h) + ' bagian pagar.', 'Setelah 2 hari, ' + p + ' orang itu menyelesaikan ' + F(2, h + 2) + ' bagian pagar.', 'Seluruhnya ' + h + ' hari, jadi 2 hari adalah 2/' + h + ' = ' + F(2, h) + ' bagian.'),
    ] };
  }],
  ['akar', 'bilangan', () => {
    const k = ri(4, 8), n = k * k + ri(1, 2 * k), q = pick([36, 49, 64, 81, 100]), m = pick([2, 3, 5, 7]), a = pick([2, 3, 5]), e = pick([2, 3]), s = pick([24, 36, 45, 72]), z = ri(4, 6);
    return { teks: 'Perhatikan bilangan akar dan bilangan berpangkat.', fakta: [
      f('√' + n + ' terletak di antara ' + k + ' dan ' + (k + 1) + '.', '√' + n + ' terletak di antara ' + (k + 1) + ' dan ' + (k + 2) + '.', k + '² = ' + k * k + ' dan ' + (k + 1) + '² = ' + (k + 1) ** 2 + '.'),
      f('√' + q + ' adalah bilangan rasional.', '√' + m + ' adalah bilangan rasional.', '√' + q + ' = ' + Math.sqrt(q) + '. √' + m + ' desimalnya tidak berakhir dan tidak berulang.'),
      f('√' + 4 * m + ' = 2√' + m + '.', '√' + 4 * m + ' = 4√' + m + '.', '√' + 4 * m + ' = √4 × √' + m + ' = 2√' + m + '.'),
      f(a + pangkat(-e) + ' = 1/' + a ** e + '.', a + pangkat(-e) + ' = −' + a ** e + '.', 'Pangkat negatif berarti kebalikan: ' + a + pangkat(-e) + ' = 1/' + a + pangkat(e) + '.'),
      f(N(s * 10 ** (z - 1)) + ' = ' + N(s / 10) + ' × 10' + pangkat(z) + '.', N(s * 10 ** (z - 1)) + ' = ' + N(s / 10) + ' × 10' + pangkat(z - 1) + '.', 'Koma bergeser ' + z + ' tempat.'),
    ] };
  }],
  ['toko', 'aljabar', () => {
    const x = pick([4000, 5000, 6000]), y = pick([1500, 2000, 2500]), [a, b, c, d] = pick([[2, 3, 3, 1], [3, 2, 1, 4], [2, 1, 1, 3]]), A = a * x + b * y, B = c * x + d * y, n = Math.floor(20000 / x), g = 5 * (x + y);
    return { teks: 'Di toko alat tulis, ' + a + ' buku dan ' + b + ' pensil harganya ' + rp(A) + '. Di toko yang sama, ' + c + ' buku dan ' + d + ' pensil harganya ' + rp(B) + '.', fakta: [
      f('Kalau harga buku x dan harga pensil y, salah satu persamaannya ' + a + 'x + ' + (b === 1 ? '' : b) + 'y = ' + N(A) + '.', 'Kalau harga buku x dan harga pensil y, salah satu persamaannya ' + (b === 1 ? '' : b) + 'x + ' + a + 'y = ' + N(A) + '.', 'Banyak buku mendampingi x, dan banyak pensil mendampingi y.'),
      f('Harga satu buku ' + rp(x) + '.', 'Harga satu buku ' + rp(x + 500) + '.', 'Selesaikan kedua persamaan: x = ' + N(x) + ' dan y = ' + N(y) + '. Periksa: ' + a + ' × ' + N(x) + ' + ' + b + ' × ' + N(y) + ' = ' + N(A) + '.'),
      f('Harga satu pensil ' + rp(y) + '.', 'Harga satu pensil ' + rp(y - 500) + '.', 'Setelah x = ' + N(x) + ', persamaan pertama memberi y = ' + N(y) + '.'),
      f('5 buku dan 5 pensil harganya ' + rp(g) + '.', '5 buku dan 5 pensil harganya ' + rp(g + 1000) + '.', '5 × (' + N(x) + ' + ' + N(y) + ') = ' + N(g) + '.'),
      f('Dengan ' + rp(20000) + ', bisa dibeli paling banyak ' + n + ' buku.', 'Dengan ' + rp(20000) + ', bisa dibeli paling banyak ' + (n + 1) + ' buku.', n + ' buku harganya ' + rp(n * x) + ', sedangkan ' + (n + 1) + ' buku ' + rp((n + 1) * x) + '.'),
    ] };
  }],
  ['fungsi', 'aljabar', () => {
    let a = 0, b = 0, k = 0, m = 0;
    do { a = ri(2, 5); b = pick([-7, -5, -4, -3, 1, 3, 4, 6]); k = ri(3, 6); m = ri(2, 5); } while (a === b || a * m + b === m || k === m);
    const v = (x: number) => a * x + b;
    return { teks: 'Diketahui fungsi f(x) = ' + a + 'x' + suku(b) + '.', fakta: [
      f('f(' + k + ') = ' + N(v(k)) + '.', 'f(' + k + ') = ' + N(a * k - b) + '.', a + ' × ' + k + suku(b) + ' = ' + N(v(k)) + '.'),
      f('f(−2) = ' + N(v(-2)) + '.', 'f(−2) = ' + N(2 * a + b) + '.', a + ' × (−2)' + suku(b) + ' = ' + N(v(-2)) + '.'),
      f('Setiap x bertambah 1, nilai f(x) bertambah ' + a + '.', 'Setiap x bertambah 1, nilai f(x) bertambah ' + (a + 1) + '.', 'Gradiennya ' + a + ', yaitu koefisien x.'),
      f('Grafiknya memotong sumbu-y di titik (0, ' + N(b) + ').', 'Grafiknya memotong sumbu-y di titik (' + N(b) + ', 0).', 'Di sumbu-y nilai x = 0, dan f(0) = ' + N(b) + '.'),
      f('Grafiknya melalui titik (' + m + ', ' + N(v(m)) + ').', 'Grafiknya melalui titik (' + N(v(m)) + ', ' + m + ').', 'f(' + m + ') = ' + N(v(m)) + ', jadi titiknya (' + m + ', ' + N(v(m)) + ').'),
    ] };
  }],
  ['kursi', 'aljabar', () => {
    const d = ri(2, 4), a = d + ri(5, 10), n = ri(8, 12), u = (k: number) => a + (k - 1) * d, k = ri(5, 7), J = (n * (2 * a + (n - 1) * d)) / 2;
    return { teks: 'Di gedung pertunjukan, baris pertama berisi ' + a + ' kursi. Setiap baris berikutnya bertambah ' + d + ' kursi. Seluruhnya ada ' + n + ' baris.', fakta: [
      f('Baris ke-' + k + ' berisi ' + u(k) + ' kursi.', 'Baris ke-' + k + ' berisi ' + (a + k * d) + ' kursi.', a + ' + (' + k + ' − 1) × ' + d + ' = ' + u(k) + '.'),
      f('Banyak kursi di baris ke-n adalah ' + d + 'n + ' + (a - d) + '.', 'Banyak kursi di baris ke-n adalah ' + d + 'n + ' + a + '.', 'Untuk n = 1: ' + d + ' + ' + (a - d) + ' = ' + a + '. Cocok dengan baris pertama.'),
      f('Seluruh gedung punya ' + J + ' kursi.', 'Seluruh gedung punya ' + n * a + ' kursi.', n + '/2 × (' + a + ' + ' + u(n) + ') = ' + J + '.'),
      f('Baris terakhir berisi ' + (n - 1) * d + ' kursi lebih banyak daripada baris pertama.', 'Baris terakhir berisi ' + n * d + ' kursi lebih banyak daripada baris pertama.', 'Dari baris 1 ke baris ' + n + ' ada ' + (n - 1) + ' kali kenaikan.'),
      f('Ada baris yang berisi tepat ' + u(k - 1) + ' kursi.', 'Ada baris yang berisi tepat ' + (u(k - 1) + 1) + ' kursi.', 'Isi setiap baris: ' + [1, 2, 3, 4, 5, 6].map(u).join(', ') + ', dan seterusnya.'),
    ] };
  }],
  ['sepeda', 'aljabar', () => {
    const A = pick([8000, 10000, 12000]), B = pick([4000, 5000]), m = ri(4, 7), M = A + B * m + pick([0, 1000, 2000]), k = 3;
    return { teks: 'Ongkos sewa sepeda ' + rp(A) + ' ditambah ' + rp(B) + ' untuk setiap jam. Tio membawa uang ' + rp(M) + '. Lama sewa x jam.', fakta: [
      f('Supaya uang Tio cukup, ' + N(B) + 'x + ' + N(A) + ' ≤ ' + N(M) + '.', 'Supaya uang Tio cukup, ' + N(B) + 'x + ' + N(A) + ' ≥ ' + N(M) + '.', 'Ongkos tidak boleh melebihi uangnya.'),
      f('Tio bisa menyewa paling lama ' + m + ' jam.', 'Tio bisa menyewa paling lama ' + (m + 1) + ' jam.', '(' + N(M) + ' − ' + N(A) + ') : ' + N(B) + ' = ' + N(Math.floor(((M - A) / B) * 100) / 100) + ', jadi paling lama ' + m + ' jam penuh.'),
      f('Ongkos sewa ' + k + ' jam ' + rp(A + B * k) + '.', 'Ongkos sewa ' + k + ' jam ' + rp((A + B) * k) + '.', 'Biaya awal hanya dibayar sekali: ' + N(A) + ' + ' + k + ' × ' + N(B) + '.'),
      f('Ongkos 5 jam lebih mahal ' + rp(2 * B) + ' daripada ongkos 3 jam.', 'Ongkos 5 jam lebih mahal ' + rp(2 * B + A) + ' daripada ongkos 3 jam.', 'Biaya awalnya sama, jadi selisihnya hanya 2 jam.'),
      f('Ongkos 4 jam kurang dari dua kali ongkos 2 jam.', 'Ongkos 4 jam tepat dua kali ongkos 2 jam.', 'Ongkos 4 jam ' + rp(A + 4 * B) + ', dua kali ongkos 2 jam ' + rp(2 * (A + 2 * B)) + '.'),
    ] };
  }],
  ['tangga', 'geo', () => {
    const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15]]);
    return { teks: 'Tangga penyelamat bersandar pada dinding tegak. Kaki tangga berjarak ' + a + ' m dari dinding, dan ujung atasnya menyentuh dinding setinggi ' + b + ' m.', fakta: [
      f('Panjang tangga ' + c + ' m.', 'Panjang tangga ' + (a + b) + ' m.', '√(' + a + '² + ' + b + '²) = √' + c * c + ' = ' + c + '.'),
      f('Tangga menjadi sisi miring segitiga siku-siku.', 'Dinding menjadi sisi miring segitiga siku-siku.', 'Sudut siku-sikunya di antara dinding dan tanah. Sisi miring ada di depan sudut itu.'),
      f('Luas segitiga di bawah tangga ' + N((a * b) / 2) + ' m².', 'Luas segitiga di bawah tangga ' + a * b + ' m².', a + ' × ' + b + ' : 2 = ' + N((a * b) / 2) + '.'),
      f('Keliling segitiga itu ' + (a + b + c) + ' m.', 'Keliling segitiga itu ' + 2 * (a + b) + ' m.', a + ' + ' + b + ' + ' + c + ' = ' + (a + b + c) + '.'),
      f('Segitiga dengan sisi ' + 2 * a + ' m, ' + 2 * b + ' m, dan ' + 2 * c + ' m juga siku-siku.', 'Segitiga dengan sisi ' + (a + 1) + ' m, ' + (b + 1) + ' m, dan ' + (c + 1) + ' m juga siku-siku.', 'Semua sisi dikali 2 menghasilkan segitiga yang sebangun. Menambah 1 di setiap sisi mengubah bentuknya: ' + (a + 1) ** 2 + ' + ' + (b + 1) ** 2 + ' ≠ ' + (c + 1) ** 2 + '.'),
    ] };
  }],
  ['sejajar', 'geo', () => {
    const s = pick([48, 55, 62, 65, 72, 112, 118, 125]), t = 180 - s;
    return { teks: 'Garis k sejajar dengan garis l. Keduanya dipotong garis m, dan salah satu sudut di titik potong pertama besarnya ' + s + '°.', fakta: [
      f('Sudut yang sehadap dengannya ' + s + '°.', 'Sudut yang sehadap dengannya ' + t + '°.', 'Pada garis sejajar, sudut sehadap sama besar.'),
      f('Sudut yang bertolak belakang dengannya ' + s + '°.', 'Sudut yang bertolak belakang dengannya ' + t + '°.', 'Sudut bertolak belakang selalu sama besar.'),
      f('Sudut pelurusnya ' + t + '°.', 'Sudut pelurusnya ' + (t > 90 ? t - 90 : t + 90) + '°.', '180° − ' + s + '° = ' + t + '°.'),
      f('Dari delapan sudut yang terbentuk, tepat empat besarnya ' + s + '°.', 'Dari delapan sudut yang terbentuk, tepat dua besarnya ' + s + '°.', 'Di setiap titik potong ada dua sudut ' + s + '° dan dua sudut ' + t + '°.'),
      f('Sudut dalam sepihak pada garis sejajar berjumlah 180°.', 'Sudut dalam sepihak pada garis sejajar selalu sama besar.', 'Yang sama besar adalah sudut sehadap dan sudut berseberangan. Sudut dalam sepihak jumlahnya 180°.'),
    ] };
  }],
  ['titik', 'geo', () => {
    let a = 0, b = 0; do { a = ri(-6, 6); b = ri(-6, 6); } while (!a || !b || Math.abs(a) === Math.abs(b) || a === 2 || b === 2);
    const p = ri(1, 4), q = -ri(1, 4), T = (x: number, y: number) => '(' + N(x) + ', ' + N(y) + ')';
    return { teks: 'Titik P berada di ' + T(a, b) + ' pada bidang Kartesius.', fakta: [
      f('Kalau P dicerminkan terhadap sumbu-x, bayangannya ' + T(a, -b) + '.', 'Kalau P dicerminkan terhadap sumbu-x, bayangannya ' + T(-a, b) + '.', 'Cermin sumbu-x hanya mengubah tanda y.'),
      f('Kalau P digeser oleh (' + p + ', ' + N(q) + '), bayangannya ' + T(a + p, b + q) + '.', 'Kalau P digeser oleh (' + p + ', ' + N(q) + '), bayangannya ' + T(a + p, b - q) + '.', N(a) + ' + ' + p + ' = ' + N(a + p) + ' dan ' + N(b) + ' + (' + N(q) + ') = ' + N(b + q) + '.'),
      f('Kalau P diputar 90° berlawanan arah jarum jam terhadap (0, 0), bayangannya ' + T(-b, a) + '.', 'Kalau P diputar 90° berlawanan arah jarum jam terhadap (0, 0), bayangannya ' + T(b, -a) + '.', 'Aturannya (x, y) menjadi (−y, x).'),
      f('Kalau P didilatasi dengan faktor 2 terhadap (0, 0), bayangannya ' + T(2 * a, 2 * b) + '.', 'Kalau P didilatasi dengan faktor 2 terhadap (0, 0), bayangannya ' + T(a + 2, b + 2) + '.', 'Kedua koordinat dikali 2, bukan ditambah 2.'),
      f('Kalau P diputar 180° terhadap (0, 0), bayangannya ' + T(-a, -b) + '.', 'Kalau P diputar 180° terhadap (0, 0), bayangannya ' + T(b, a) + '.', 'Putaran 180° mengubah tanda kedua koordinat.'),
    ] };
  }],
  ['limas', 'geo', () => {
    const s = pick([6, 9, 12]), t = pick([10, 15, 20]), V = s * s * t;
    return { teks: 'Sebuah prisma dan sebuah limas punya alas persegi yang sama, sisinya ' + s + ' cm. Tinggi keduanya juga sama, yaitu ' + t + ' cm.', fakta: [
      f('Volume prisma ' + N(V) + ' cm³.', 'Volume prisma ' + N(4 * s * t) + ' cm³.', 'Luas alas × tinggi = ' + s * s + ' × ' + t + ' = ' + N(V) + '.'),
      f('Volume limas ' + N(V / 3) + ' cm³.', 'Volume limas ' + N(V / 2) + ' cm³.', '1/3 × ' + s * s + ' × ' + t + ' = ' + N(V / 3) + '.'),
      f('Isi limas tiga kali penuh pas untuk mengisi prisma.', 'Isi limas dua kali penuh pas untuk mengisi prisma.', 'Volume limas sepertiga volume prisma dengan alas dan tinggi yang sama.'),
      f('Kalau tinggi prisma dijadikan dua kali, volumenya menjadi dua kali.', 'Kalau tinggi prisma dijadikan dua kali, volumenya menjadi empat kali.', 'Alasnya tetap, jadi volumenya hanya mengikuti tinggi.'),
      f('Kalau sisi alas prisma dijadikan dua kali, volumenya menjadi empat kali.', 'Kalau sisi alas prisma dijadikan dua kali, volumenya menjadi dua kali.', 'Luas alasnya menjadi 2 × 2 = 4 kali.'),
    ] };
  }],
  ['nilai', 'data', () => {
    let xs: number[] = [], mo = 0, me = 0, md = 0;
    for (;;) {
      xs = Array.from({ length: 7 }, () => ri(5, 10)).sort((x, y) => x - y);
      const c = new Map<number, number>(); xs.forEach((x) => c.set(x, (c.get(x) ?? 0) + 1));
      const u = [...c].sort((x, y) => y[1] - x[1]), jml = xs.reduce((x, y) => x + y, 0);
      if (jml % 7 === 0 && u[0][1] > (u[1]?.[1] ?? 0) && jml / 7 !== xs[3] && u[0][0] !== xs[3]) { mo = u[0][0]; me = jml / 7; md = xs[3]; break; }
    }
    const acak = shuffle(xs), j = xs[6] - xs[0];
    return { teks: 'Nilai latihan tujuh murid: ' + acak.join(', ') + '.', fakta: [
      f('Rata-ratanya ' + me + '.', 'Rata-ratanya ' + md + '.', 'Jumlahnya ' + me * 7 + ', dibagi 7 menjadi ' + me + '.'),
      f('Mediannya ' + md + '.', 'Mediannya ' + lain(md, acak[3], me) + '.', 'Urutkan dulu: ' + xs.join(', ') + '. Yang di tengah ' + md + '.'),
      f('Modusnya ' + mo + '.', 'Modusnya ' + md + '.', mo + ' paling sering muncul.'),
      f('Jangkauannya ' + j + '.', 'Jangkauannya ' + (xs[6] + xs[0]) + '.', xs[6] + ' − ' + xs[0] + ' = ' + j + '.'),
      f('Kalau ada murid kedelapan dengan nilai ' + me + ', rata-ratanya tetap ' + me + '.', 'Kalau ada murid kedelapan dengan nilai ' + me + ', rata-ratanya naik.', 'Nilai yang sama dengan rata-rata tidak mengubah rata-ratanya.'),
    ] };
  }],
  ['kelereng', 'data', () => {
    let m = 0, b = 0, h = 0; do { [m, b, h] = shuffle([3, 4, 5, 6, 7, 8]); } while (m + h === b); // Peluang biru jangan tepat setengah.
    const n = m + b + h, C = [['merah', m], ['biru', b], ['hijau', h]] as [string, number][], atas = [...C].sort((x, y) => y[1] - x[1]);
    let k = 0; do { k = ri(12, 30); } while (k * n === 60 * m);
    return { teks: 'Sebuah kantong berisi ' + m + ' kelereng merah, ' + b + ' biru, dan ' + h + ' hijau. Satu kelereng diambil tanpa melihat, dicatat warnanya, lalu dikembalikan. Dari 60 kali pengambilan, merah muncul ' + k + ' kali.', fakta: [
      f('Peluang teoretis mengambil kelereng merah ' + F(m, n) + '.', 'Peluang teoretis mengambil kelereng merah ' + F(m, b + h) + '.', 'Merah ' + m + ' dari ' + n + ' kelereng.'),
      f('Frekuensi relatif merah pada percobaan itu ' + F(k, 60) + '.', 'Frekuensi relatif merah pada percobaan itu ' + F(m, n) + '.', k + ' dari 60 pengambilan. ' + F(m, n) + ' adalah peluang teoretisnya.'),
      f('Warna yang paling mungkin terambil adalah ' + atas[0][0] + '.', 'Warna yang paling mungkin terambil adalah ' + atas[1][0] + '.', 'Kelereng ' + atas[0][0] + ' paling banyak, yaitu ' + atas[0][1] + '.'),
      f('Peluang yang terambil bukan biru ' + F(n - b, n) + '.', 'Peluang yang terambil bukan biru ' + F(b, n) + '.', '1 − ' + F(b, n) + ' = ' + F(n - b, n) + '.'),
      f('Kalau ditambah 2 kelereng merah, peluang merah menjadi ' + F(m + 2, n + 2) + '.', 'Kalau ditambah 2 kelereng merah, peluang merah menjadi ' + F(m + 2, n) + '.', 'Banyak merah dan banyak seluruh kelereng sama-sama bertambah 2.'),
    ] };
  }],
];
const jadi = (jenjang: Jenjang) => ([id, elemen, buat]: [string, ElemenTka, () => Cerita]): Konteks => ({ id, jenjang, elemen, buat });
export const KONTEKS: Konteks[] = [...SD.map(jadi('sd')), ...SMP.map(jadi('smp'))];
