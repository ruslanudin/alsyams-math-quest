/* Soal bertahap: satu cerita, dua sampai empat langkah yang saling bergantung, semua diisi sendiri.
   Hasil satu langkah dipakai di langkah berikutnya. Kekeliruan yang umum punya balasan sendiri. */
import { pick, ri, shuffle } from './acak.ts';
import type { NodeId } from './engine.ts';

export interface Langkah { tanya: string; jawab: number; /** Ditulis di depan dan di belakang isian, misalnya "Rp" atau " cm". */ pre?: string; post?: string; salah: [number, string][]; bantu: string }
export interface Tahap { node: NodeId; cerita: string; langkah: Langkah[]; akhir: string }

/** 1250 menjadi "1.250", −3 menjadi "−3", 62.8 menjadi "62,8". */
export const tulis = (n: number): string => {
  const [b, d] = String(Math.abs(Math.round(n * 1000) / 1000)).split('.');
  return (n < 0 ? '−' : '') + b.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (d ? ',' + d : '');
};
const rp = (n: number) => 'Rp' + tulis(n);
const NAMA = ['Dina', 'Raka', 'Sari', 'Fikri', 'Wati', 'Budi', 'Rani', 'Dimas', 'Ayu', 'Joko'];
const rapi = (n: number) => Math.round(n * 1000) / 1000;
const L = (tanya: string, jawab: number, bantu: string, salah: [number, string][] = [], sat: { pre?: string; post?: string } = {}): Langkah => ({ tanya, jawab: rapi(jawab), bantu, salah: salah.map(([v, k]): [number, string] => [rapi(v), k]).filter(([v], i, a) => v !== rapi(jawab) && a.findIndex((s) => s[0] === v) === i), ...sat });
const RP = { pre: 'Rp' };

export const TAHAP: Partial<Record<NodeId, () => Omit<Tahap, 'node'>>> = {
  // ---------- Pulau 1 ----------
  n6: () => {
    const a = ri(6, 12), b = ri(3, 7), c = ri(2, 6), t = a + b;
    return { cerita: `Di pohon ada ${a} burung. Lalu datang ${b} burung lagi. Setelah itu ${c} burung terbang pergi.`, langkah: [
      L('Berapa burung setelah yang baru datang?', t, `Mulai dari ${a}, lalu maju ${b} langkah.`, [[a - b, 'Burungnya datang, jadi bertambah.'], [t + 1, 'Kelebihan satu. Langkah pertama sampai di ' + (a + 1) + '.'], [t - 1, 'Kurang satu. Hitung lagi langkahnya.']], { post: ' burung' }),
      L('Berapa burung yang masih di pohon?', t - c, `Mulai dari ${t}, lalu mundur ${c} langkah.`, [[t + c, 'Burungnya pergi, jadi berkurang.'], [a - c, 'Burung yang datang belum ikut dihitung.'], [c, 'Itu yang pergi. Kita mencari yang tinggal.']], { post: ' burung' }),
    ], akhir: `Datang berarti ditambah, pergi berarti dikurangi: ${a} + ${b} − ${c} = ${t - c}.` };
  },
  a3: () => {
    const a = ri(4, 9), b = ri(3, 9), c = ri(2, a + b - 2), t = a + b;
    return { cerita: `Sebuah timbangan seimbang. Di kiri ada kotak berisi ${a} dan ${b} kelereng. Di kanan ada kotak berisi ${c} kelereng dan satu kotak tertutup.`, langkah: [
      L('Berapa kelereng di sisi kiri?', t, `Gabungkan ${a} dan ${b}.`, [[a, 'Kotak yang satu lagi belum dihitung.'], [b, 'Kotak yang satu lagi belum dihitung.']], { post: ' kelereng' }),
      L('Supaya seimbang, sisi kanan juga harus berisi berapa?', t, 'Seimbang berarti kiri dan kanan sama banyak.', [[c, 'Itu baru kotak yang terbuka.']], { post: ' kelereng' }),
      L('Berapa kelereng di kotak tertutup?', t - c, `Dari ${c} sampai ${t}, kurang berapa?`, [[t + c, 'Kotak tertutup hanya melengkapi kekurangannya.'], [t, 'Itu semua kelereng di kanan. Kurangi yang sudah terlihat.']], { post: ' kelereng' }),
    ], akhir: `${a} + ${b} = ${c} + ${t - c}. Kedua sisinya sama-sama ${t}.` };
  },
  uu: () => {
    const a = ri(2, 4) * 1000, b = ri(3, 5) * 1000, t = a + b;
    return { cerita: `${pick(NAMA)} membeli pensil ${rp(a)} dan buku ${rp(b)}. Uangnya selembar Rp10.000.`, langkah: [
      L('Berapa harga semuanya?', t, `${a / 1000} ribu dan ${b / 1000} ribu digabung menjadi berapa ribu?`, [[b - a, 'Harganya digabung, jadi ditambah.'], [t / 1000, 'Tulis juga ribuannya, dengan tiga angka 0.']], RP),
      L('Berapa uang kembaliannya?', 10000 - t, `Dari ${t / 1000} ribu sampai 10 ribu, kurang berapa ribu?`, [[10000 + t, 'Uangnya dipakai membayar, jadi berkurang.'], [10000 - a, 'Harga bukunya belum dikurangkan.'], [10000 - b, 'Harga pensilnya belum dikurangkan.'], [(10000 - t) / 1000, 'Tulis juga ribuannya, dengan tiga angka 0.']], RP),
    ], akhir: `${rp(t)} ditambah kembalian ${rp(10000 - t)} harus kembali menjadi Rp10.000.` };
  },
  g1: () => {
    const x = ri(2, 4), y = ri(1, 3);
    return { cerita: `${pick(NAMA)} membuat ${x} segitiga dan ${y} persegi dari batang korek. Setiap sisi satu batang, dan semua bangun terpisah.`, langkah: [
      L(`Berapa batang untuk ${x} segitiga?`, 3 * x, `Satu segitiga punya 3 sisi. Lompat 3 sebanyak ${x} kali.`, [[x + 3, 'Setiap segitiga perlu 3 batang, jadi lompat 3 berkali-kali.'], [4 * x, 'Segitiga punya 3 sisi, bukan 4.']], { post: ' batang' }),
      L(`Berapa batang untuk ${y} persegi?`, 4 * y, y === 1 ? 'Tunjuk sisi persegi itu satu per satu. Setiap sisi memakai satu batang.' : `Satu persegi punya 4 sisi. Lompat 4 sebanyak ${y} kali.`, [[y + 4, 'Setiap persegi perlu 4 batang.'], [3 * y, 'Persegi punya 4 sisi, bukan 3.']], { post: ' batang' }),
      L('Berapa batang semuanya?', 3 * x + 4 * y, 'Gabungkan kedua hasil tadi.', [[x + y, 'Itu banyak bangunnya. Kita menghitung batangnya.']], { post: ' batang' }),
    ], akhir: 'Banyak batang sama dengan banyak semua sisi bangunnya.' };
  },
  d3: () => {
    const c = ri(2, 5), a = c + ri(2, 5), b = ri(3, 7);
    return { cerita: `Hasil bertanya di kelas: ${a} anak suka apel, ${b} anak suka jeruk, dan ${c} anak suka pisang. Setiap anak memilih satu.`, langkah: [
      L('Berapa anak yang ditanya?', a + b + c, `Jumlahkan ketiganya. Mulai dari ${a} + ${b}.`, [[a + b, 'Yang suka pisang belum dihitung.'], [3, 'Itu banyak jenis buahnya. Jumlahkan anaknya.']], { post: ' anak' }),
      L('Berapa lebih banyak yang suka apel daripada pisang?', a - c, `Bandingkan ${a} dan ${c}. Selisihnya berapa?`, [[a + c, 'Kita mencari selisihnya, bukan jumlahnya.'], [a, 'Itu semua yang suka apel.']], { post: ' anak' }),
    ], akhir: '"Berapa lebih banyak" selalu berarti selisih.' };
  },
  // ---------- Pulau 2 ----------
  b25: () => {
    const c = ri(3, 8), m = ri(3, 9), a = pick([2, 3, 4, 6].filter((x) => (c * m) % x === 0 && (c * m) / x <= 12 && (c * m) / x > 1)) ?? c, isi = (c * m) / a, t = c * m;
    return { cerita: `Bu Guru punya ${a} kotak pensil. Setiap kotak berisi ${isi} pensil. Semua pensil dibagikan sama banyak kepada ${c} anak.`, langkah: [
      L('Berapa pensil semuanya?', t, `${a} kelompok berisi ${isi}.`, [[a + isi, `Setiap kotak berisi ${isi}, jadi dikali.`], [t + isi, 'Kelebihan satu kotak.'], [t - isi, 'Kurang satu kotak.']], { post: ' pensil' }),
      L('Berapa pensil untuk setiap anak?', m, `${c} dikali berapa sama dengan ${t}?`, [[t - c, 'Dibagi sama banyak, bukan dikurangi.'], [m + 1, `Periksa: ${c} × ${m + 1} = ${c * (m + 1)}, terlalu banyak.`], [m - 1, `Periksa: ${c} × ${m - 1} = ${c * (m - 1)}, masih ada sisa.`]], { post: ' pensil' }),
    ], akhir: `Periksa dengan perkalian: ${c} × ${m} = ${t}.` };
  },
  a22: () => {
    const z = ri(12, 40), y = ri(5, 18), s = z + y, X = ri(6, Math.min(20, s - 5)), m = s - X;
    return { cerita: `${pick(NAMA)} punya beberapa kelereng. Ia diberi ${X} kelereng oleh Kakak. Lalu ${y} kelereng hilang. Sekarang tersisa ${z}.`, langkah: [
      L('Berapa kelerengnya sebelum ada yang hilang?', s, `Kembalikan ${y} kelereng yang hilang ke ${z}.`, [[z - y, 'Sebelum hilang, kelerengnya lebih banyak.']], { post: ' kelereng' }),
      L('Berapa kelerengnya mula-mula?', m, `Ambil lagi ${X} kelereng pemberian Kakak dari ${s}.`, [[s + X, 'Mula-mula pemberian Kakak belum ada, jadi lebih sedikit.'], [s, 'Itu setelah diberi Kakak. Mundur satu langkah lagi.']], { post: ' kelereng' }),
    ], akhir: `Kita berjalan mundur: yang hilang dikembalikan, yang diberi diambil lagi. Periksa maju: ${m} + ${X} − ${y} = ${z}.` };
  },
  u24: () => {
    const p = ri(6, 10), l = ri(4, 6), k = ri(2, 4), kl = 2;
    return { cerita: `Kebun sekolah berukuran ${p} m × ${l} m. Di dalamnya ada kolam ${k} m × ${kl} m. Sisanya ditanami rumput.`, langkah: [
      L('Berapa luas kebun?', p * l, `${l} baris, setiap baris ${p} petak.`, [[2 * (p + l), 'Itu kelilingnya. Luas menghitung petak di dalamnya.'], [p + l, 'Luas dikalikan, bukan dijumlahkan.']], { post: ' m²' }),
      L('Berapa luas kolam?', k * kl, `${kl} baris, setiap baris ${k} petak.`, [[2 * (k + kl), 'Itu kelilingnya.'], [k + kl, 'Luas dikalikan, bukan dijumlahkan.']], { post: ' m²' }),
      L('Berapa luas rumputnya?', p * l - k * kl, 'Ambil bagian kolam dari seluruh kebun.', [[p * l + k * kl, 'Kolam ada di dalam kebun, jadi dikurangkan.']], { post: ' m²' }),
    ], akhir: 'Luas sisa didapat dari luas seluruhnya dikurangi bagian yang tidak dipakai.' };
  },
  g23: () => {
    const a = ri(2, 5), b = ri(2, 4), t = 5 * a + 6 * b, s = (Math.floor(t / 10) + 1) * 10;
    return { cerita: `${pick(NAMA)} membuat ${a} segi lima dan ${b} segi enam dari sedotan. Setiap sisi satu sedotan. Ia punya ${s} sedotan.`, langkah: [
      L(`Berapa sedotan untuk ${a} segi lima?`, 5 * a, `Satu segi lima punya 5 sisi. ${a} × 5.`, [[a + 5, 'Setiap segi lima perlu 5 sedotan, jadi dikali.']], { post: ' sedotan' }),
      L(`Berapa sedotan untuk ${b} segi enam?`, 6 * b, `Satu segi enam punya 6 sisi. ${b} × 6.`, [[b + 6, 'Setiap segi enam perlu 6 sedotan, jadi dikali.']], { post: ' sedotan' }),
      L('Berapa sedotan yang tersisa?', s - t, `Jumlahkan yang terpakai, lalu kurangkan dari ${s}.`, [[t, 'Itu yang terpakai. Kita mencari sisanya.'], [s - 5 * a, 'Sedotan untuk segi enam belum dikurangkan.'], [s - 6 * b, 'Sedotan untuk segi lima belum dikurangkan.']], { post: ' sedotan' }),
    ], akhir: `Terpakai ${t} dari ${s} sedotan.` };
  },
  d22: () => {
    const k = pick([2, 5, 10]), a = ri(4, 8), b = ri(2, a - 1);
    return { cerita: `Pada sebuah piktogram, satu gambar buku berarti ${k} buku. Senin ada ${a} gambar. Selasa ada ${b} gambar.`, langkah: [
      L('Berapa buku dipinjam pada Senin?', a * k, `${a} gambar, masing-masing bernilai ${k}.`, [[a, `Itu banyak gambarnya. Satu gambar berarti ${k} buku.`], [a + k, 'Setiap gambar bernilai sama, jadi dikali.']], { post: ' buku' }),
      L('Berapa buku dipinjam pada Selasa?', b * k, `${b} gambar, masing-masing bernilai ${k}.`, [[b, `Itu banyak gambarnya. Satu gambar berarti ${k} buku.`], [b + k, 'Setiap gambar bernilai sama, jadi dikali.']], { post: ' buku' }),
      L('Berapa selisihnya?', (a - b) * k, 'Kurangkan banyak bukunya, bukan gambarnya.', [[a - b, `Itu selisih gambarnya. Satu gambar berarti ${k} buku.`], [(a + b) * k, 'Itu jumlahnya. Selisih berarti dikurangi.']], { post: ' buku' }),
    ], akhir: `Bisa juga lebih cepat: selisih ${a - b} gambar, dikali ${k}, hasilnya ${(a - b) * k}.` };
  },
  // ---------- Pulau 3 ----------
  b33: () => {
    const x = ri(2, 5), y = ri(3, 6), hb = pick([4500, 5500, 6000, 7500]), hp = pick([1500, 2000, 2500]), A = x * hb, B = y * hp, byr = pick([50000, 100000].filter((u) => u > A + B));
    return { cerita: `${pick(NAMA)} membeli ${x} buku seharga ${rp(hb)} per buah dan ${y} pensil seharga ${rp(hp)} per buah. Ia membayar dengan ${rp(byr)}.`, langkah: [
      L('Berapa harga semua buku?', A, `${x} × ${tulis(hb)}.`, [[hb, 'Itu harga satu buku.'], [hb + x, 'Harga dikali banyak buku.']], RP),
      L('Berapa harga semua pensil?', B, `${y} × ${tulis(hp)}.`, [[hp, 'Itu harga satu pensil.']], RP),
      L('Berapa uang kembaliannya?', byr - A - B, 'Jumlahkan belanjanya dulu, lalu kurangkan dari uang yang dibayar.', [[A + B, 'Itu total belanjanya. Kurangkan dari uang yang dibayar.'], [byr - A, 'Harga pensil belum dikurangkan.'], [byr - B, 'Harga buku belum dikurangkan.']], RP),
    ], akhir: `Total belanja ${rp(A + B)}, dibayar ${rp(byr)}.` };
  },
  a34: () => {
    const p = pick([4, 5, 6]), g = pick([40, 50, 60, 75]), n = pick([8, 10, 12, 15].filter((v) => v % p !== 0 || v > p)), T = p * g, butuh = n * g, ada = (Math.floor(butuh / 500) + 1) * 500;
    return { cerita: `Resep untuk ${p} porsi memakai ${T} gram beras. Ibu ingin memasak ${n} porsi. Di dapur ada ${tulis(ada)} gram beras.`, langkah: [
      L('Berapa gram beras untuk satu porsi?', g, `Bagi ${T} dengan ${p}.`, [[T - p, 'Dibagi rata, bukan dikurangi.'], [T, `Itu untuk ${p} porsi.`]], { post: ' gram' }),
      L(`Berapa gram beras untuk ${n} porsi?`, butuh, `Kalikan beras satu porsi dengan ${n}.`, [[T + (n - p), `Setiap porsi tambahan perlu ${g} gram, bukan 1 gram.`], [T * n, `${T} gram sudah untuk ${p} porsi. Pakai beras untuk satu porsi.`]], { post: ' gram' }),
      L('Berapa gram beras yang tersisa?', ada - butuh, `Kurangkan dari ${tulis(ada)}.`, [[ada - T, `Itu sisa kalau memasak ${p} porsi.`]], { post: ' gram' }),
    ], akhir: 'Kuncinya mencari dulu untuk satu porsi, baru dikali.' };
  },
  u33: () => {
    const p = ri(8, 14), l = ri(6, 9), a = ri(2, 4), b = ri(2, 4), h = pick([15000, 20000, 25000]), s = p * l - a * b;
    return { cerita: `Halaman berbentuk persegi panjang ${p} m × ${l} m. Di satu pojok ada pos jaga ${a} m × ${b} m. Sisanya dipasangi rumput seharga ${rp(h)} per m².`, langkah: [
      L('Berapa luas seluruh halaman?', p * l, `${p} × ${l}.`, [[2 * (p + l), 'Itu kelilingnya. Rumput menutup luasnya.']], { post: ' m²' }),
      L('Berapa luas pos jaga?', a * b, `${a} × ${b}.`, [[2 * (a + b), 'Itu kelilingnya.']], { post: ' m²' }),
      L('Berapa luas yang dipasangi rumput?', s, 'Kurangkan luas pos jaga.', [[p * l + a * b, 'Pos jaga tidak dipasangi rumput, jadi dikurangkan.']], { post: ' m²' }),
      L('Berapa biaya rumputnya?', s * h, `Setiap 1 m² ${rp(h)}.`, [[p * l * h, 'Pos jaga ikut terhitung. Pakai luas rumputnya.'], [s + h, 'Harga per m² dikali luasnya.']], RP),
    ], akhir: `Luas rumput ${s} m², biayanya ${rp(s * h)}.` };
  },
  g31: () => {
    const p = ri(3, 5), l = ri(2, 4), t = ri(2, 4), n = p * l * t, m = p * l * (t + 2);
    return { cerita: `Kubus kecil disusun menjadi balok: ${p} ke samping, ${l} ke belakang, dan ${t} ke atas. Kardusnya setinggi ${t + 2} kubus.`, langkah: [
      L('Berapa kubus di lapisan paling bawah?', p * l, `${l} baris, setiap baris ${p} kubus.`, [[p + l, 'Barisnya sama banyak, jadi dikali.']], { post: ' kubus' }),
      L('Berapa kubus pada balok itu?', n, `Ada ${t} lapisan yang sama.`, [[p + l + t, 'Volume dikalikan, bukan dijumlahkan.'], [p * l, 'Itu baru satu lapisan.']], { post: ' kubus' }),
      L('Berapa kubus lagi untuk memenuhi kardus?', m - n, 'Masih ada 2 lapisan yang kosong.', [[m, 'Itu isi seluruh kardus. Kurangi yang sudah ada.'], [2, 'Itu banyak lapisannya. Setiap lapisan berisi banyak kubus.']], { post: ' kubus' }),
    ], akhir: 'Hitung satu lapisan dulu, lalu kalikan banyak lapisannya.' };
  },
  d32: () => {
    const d = [ri(3, 9), ri(3, 9), ri(3, 9), ri(3, 9)].map((x) => x * 10), t = d[0] + d[1] + d[2] + d[3], x = (Math.floor(t / 100) + 1) * 100;
    return { cerita: `Diagram batang menunjukkan botol yang dikumpulkan: Senin ${d[0]}, Selasa ${d[1]}, Rabu ${d[2]}, Kamis ${d[3]}. Targetnya ${x} botol sampai Jumat.`, langkah: [
      L('Berapa botol yang terkumpul dalam empat hari?', t, 'Pasangkan yang mudah dijumlahkan dulu.', [[t - d[3], 'Hari Kamis belum dihitung.'], [t / 10, 'Itu jumlah puluhannya saja.']], { post: ' botol' }),
      L('Berapa botol lagi supaya mencapai target?', x - t, `Dari ${t} sampai ${x}.`, [[x, 'Itu targetnya. Kurangi yang sudah terkumpul.']], { post: ' botol' }),
    ], akhir: `Jumat harus terkumpul ${x - t} botol atau lebih.` };
  },
  // ---------- Pulau 4 ----------
  b48: () => {
    const v = pick([50, 60]), t = ri(2, 3), v2 = pick([30, 40]), t2 = ri(2, 3), J = v * t + v2 * t2;
    return { cerita: `Jarak dua kota ${J} km. Bus melaju ${v} km/jam selama ${t} jam, lalu jalannya menanjak dan kecepatannya menjadi ${v2} km/jam sampai tiba.`, langkah: [
      L(`Berapa km yang ditempuh dalam ${t} jam pertama?`, v * t, 'Jarak = kecepatan × waktu.', [[v, 'Itu jarak dalam 1 jam.'], [v + t, 'Kecepatan dikali waktu, bukan ditambah.']], { post: ' km' }),
      L('Berapa km sisa jaraknya?', v2 * t2, `Kurangkan dari ${J} km.`, [[J + v * t, 'Sisa berarti dikurangi.']], { post: ' km' }),
      L('Berapa jam untuk sisa jarak itu?', t2, `Waktu = jarak : kecepatan. Kecepatannya sekarang ${v2} km/jam.`, [[(v2 * t2) / v, 'Pakai kecepatan yang baru.'], [v2 * t2 * v2, 'Untuk mencari waktu, jarak dibagi kecepatan.']], { post: ' jam' }),
      L('Berapa jam perjalanan seluruhnya?', t + t2, 'Jumlahkan kedua waktunya.', [[t2, 'Waktu bagian pertama belum dihitung.']], { post: ' jam' }),
    ], akhir: `Kecepatan rata-ratanya ${J} km : ${t + t2} jam, bukan rata-rata ${v} dan ${v2} begitu saja.` };
  },
  a45: () => {
    const A = pick([6000, 8000, 10000]), B = pick([3000, 4000, 5000]), x = ri(4, 12), T = A + B * x;
    return { cerita: `Ongkos taksi: ${rp(A)} saat naik, ditambah ${rp(B)} setiap km. ${pick(NAMA)} membayar ${rp(T)}. Misalkan jaraknya x km.`, langkah: [
      L(`Pada persamaan ${tulis(B)}x + a = ${tulis(T)}, berapa nilai a?`, A, 'a adalah ongkos yang tidak bergantung pada jarak.', [[B, 'Itu ongkos per km, yang menempel pada x.'], [A + B, 'Ongkos per km sudah ada di suku x.']]),
      L(`Kurangkan a dari kedua ruas. ${tulis(B)}x sama dengan berapa?`, B * x, `${tulis(T)} − ${tulis(A)}.`, [[T + A, 'Dikurangkan, bukan ditambahkan.'], [T, 'Ruas kanan juga harus dikurangi.']]),
      L('Berapa km jarak yang ditempuh?', x, `Bagi dengan ${tulis(B)}.`, [[T / B, 'Ongkos saat naik belum dikurangkan.'], [B * x, 'Itu ongkos jaraknya dalam rupiah. Bagi dengan ongkos per km.']], { post: ' km' }),
    ], akhir: `Periksa: ${tulis(B)} × ${x} + ${tulis(A)} = ${tulis(T)}.` };
  },
  u42: () => {
    const d = pick([35, 42, 56, 70]), k = (22 * d) / 7, n = pick([50, 100, 200]), m = (k * n) / 100;
    return { cerita: `Roda sepeda berdiameter ${d} cm berputar ${n} kali. Gunakan π = 22/7.`, langkah: [
      L('Berapa cm keliling rodanya?', k, 'Keliling = π × diameter.', [[2 * k, 'Yang diketahui diameter, jadi tidak perlu dikali 2 lagi.'], [k / 2, 'Itu memakai jari-jari. Pakai diameternya.']], { post: ' cm' }),
      L(`Berapa cm jarak ${n} putaran?`, k * n, 'Satu putaran menempuh satu keliling.', [[k + n, 'Setiap putaran menempuh satu keliling, jadi dikali.']], { post: ' cm' }),
      L('Berapa meter jarak itu?', m, '1 meter = 100 cm.', [[k * n * 100, 'Dari cm ke m, bilangannya mengecil.'], [m * 10, '1 meter 100 cm, bukan 10 cm.'], [m / 10, '1 meter 100 cm, bukan 1.000 cm.']], { post: ' m' }),
    ], akhir: `Jarak = π × diameter × banyak putaran, lalu diubah ke meter.` };
  },
  g42: () => {
    const n = pick([5, 6, 8, 9, 10, 12]), nama = ({ 5: 'lima', 6: 'enam', 8: 'delapan', 9: 'sembilan', 10: 'sepuluh', 12: 'dua belas' } as Record<number, string>)[n], J = (n - 2) * 180;
    return { cerita: `Dari satu titik sudut segi ${nama} beraturan, ditarik garis ke semua titik sudut lain.`, langkah: [
      L('Segi itu terbagi menjadi berapa segitiga?', n - 2, 'Coba dulu pada persegi: ada 4 sisi dan terbagi menjadi 2 segitiga.', [[n, 'Dua titik di sebelahnya tidak menghasilkan segitiga baru.'], [n - 1, 'Coba pada segi lima: 5 sisi, 3 segitiga.'], [n - 3, 'Itu banyak garisnya. Banyak segitiganya lebih satu.']], { post: ' segitiga' }),
      L('Berapa derajat jumlah semua sudut dalamnya?', J, 'Setiap segitiga menyumbang 180°.', [[n * 180, 'Kalikan banyak segitiganya, bukan banyak sisinya.'], [360, 'Itu jumlah sudut luarnya.']], { post: '°' }),
      L('Berapa derajat satu sudut dalamnya?', J / n, `Semua sudutnya sama besar. Bagi dengan ${n}.`, [[J / (n - 2), 'Bagi dengan banyak sudutnya, bukan banyak segitiganya.'], [360 / n, 'Itu satu sudut luarnya.']], { post: '°' }),
    ], akhir: `Rumusnya kita temukan sendiri: (n − 2) × 180° : n.` };
  },
  d42: () => {
    const m = ri(70, 85), a = m + ri(-9, 9), b = m + ri(-9, 9), c = m + ri(-9, 9), x = 4 * m - a - b - c;
    if (x > 100 || x < 40 || x === m) return TAHAP.d42!();
    return { cerita: `Tiga nilai ulangan ${pick(NAMA)}: ${a}, ${b}, dan ${c}. Ia ingin rata-rata keempat nilainya ${m}.`, langkah: [
      L('Berapa jumlah keempat nilai supaya rata-ratanya tercapai?', 4 * m, 'Jumlah = rata-rata × banyak data.', [[3 * m, 'Datanya empat, termasuk ulangan berikutnya.'], [m, 'Itu rata-ratanya. Kalikan dengan banyak nilai.']]),
      L('Berapa jumlah tiga nilai yang sudah ada?', a + b + c, `${a} + ${b} + ${c}.`),
      L('Berapa nilai yang harus didapat pada ulangan keempat?', x, 'Kurangkan kedua jumlah tadi.', [[m, 'Itu hanya benar kalau rata-rata tiga nilainya juga ' + m + '.']]),
    ], akhir: `Periksa: (${a} + ${b} + ${c} + ${x}) : 4 = ${m}.` };
  },
  // ---------- Pulau 5 ----------
  b54: () => {
    const h = pick([200000, 250000, 400000, 500000]), p = pick([10, 20, 25, 30]), q = 10, D = (h * p) / 100, s = h - D, P = (s * q) / 100;
    return { cerita: `Sepatu seharga ${rp(h)} mendapat diskon ${p}%. Setelah itu dikenakan pajak ${q}% dari harga setelah diskon.`, langkah: [
      L('Berapa rupiah potongannya?', D, `${p}% dari ${rp(h)}.`, [[p, 'Itu persennya. Hitung dari harganya.'], [s, 'Itu harga setelah dipotong.']], RP),
      L('Berapa harga setelah diskon?', s, 'Harga awal dikurangi potongan.', [[h + D, 'Diskon mengurangi harga.']], RP),
      L('Berapa rupiah pajaknya?', P, `${q}% dari harga setelah diskon.`, [[(h * q) / 100, 'Pajaknya dari harga setelah diskon, bukan harga awal.']], RP),
      L('Berapa yang harus dibayar?', s + P, 'Pajak ditambahkan.', [[s - P, 'Pajak menambah harga.'], [(h * (100 - p + q)) / 100, 'Persen dari dua harga yang berbeda tidak boleh langsung dijumlahkan.']], RP),
    ], akhir: `Diskon ${p}% lalu pajak ${q}% tidak sama dengan diskon ${p - q}%.` };
  },
  a52: () => {
    const a = pick([15000, 20000, 30000]), b = pick([2000, 3000]), c = b + pick([2000, 3000]), x = ri(5, 14), A = a + b * x, B = c * x, i = a / (c - b);
    if (A === B || i !== Math.floor(i)) return TAHAP.a52!();
    return { cerita: `Paket A: f(x) = ${tulis(b)}x + ${tulis(a)}. Paket B: g(x) = ${tulis(c)}x. x adalah pemakaian dalam GB, hasilnya dalam rupiah.`, langkah: [
      L(`Berapa f(${x})?`, A, `Ganti x dengan ${x}: ${tulis(b)} × ${x} + ${tulis(a)}.`, [[(b + a) * x, 'Kalikan dulu, baru tambahkan. Hanya suku x yang dikali.'], [b * x, 'Biaya tetapnya belum ditambahkan.']], RP),
      L(`Berapa g(${x})?`, B, `${tulis(c)} × ${x}.`, [[c + x, `${tulis(c)}x berarti ${tulis(c)} × x.`]], RP),
      L('Pada pemakaian berapa GB kedua paket sama mahal?', i, `Selisih biaya per GB-nya ${tulis(c - b)}. Berapa kali sampai menutup ${tulis(a)}?`, [[a / c, 'Paket A juga bertambah setiap GB. Pakai selisih biaya per GB-nya.'], [a / b, 'Pakai selisih kedua biaya per GB-nya.']], { post: ' GB' }),
    ], akhir: `Di bawah ${i} GB Paket B lebih murah, di atasnya Paket A.` };
  },
  u54: () => {
    const r = pick([10, 20]), t = pick([20, 30, 50, 100]), La = 3.14 * r * r, V = La * t;
    return { cerita: `Ember berbentuk tabung berjari-jari ${r} cm dan tingginya ${t} cm. Gunakan π = 3,14 dan 1 liter = 1.000 cm³.`, langkah: [
      L('Berapa cm² luas alasnya?', La, 'Luas lingkaran = π × r × r.', [[2 * 3.14 * r, 'Itu kelilingnya. Luas memakai r × r.'], [3.14 * 4 * r * r, 'Pakai jari-jari, bukan diameter.']], { post: ' cm²' }),
      L('Berapa cm³ volumenya?', V, 'Luas alas dikali tinggi.', [[V / 3, 'Sepertiga itu untuk kerucut.'], [La + t, 'Dikali, bukan ditambah.']], { post: ' cm³' }),
      L('Berapa liter air yang muat?', V / 1000, 'Bagi dengan 1.000.', [[V / 100, '1 liter 1.000 cm³, bukan 100 cm³.'], [V * 1000, 'Dari cm³ ke liter, bilangannya mengecil.']], { post: ' liter' }),
    ], akhir: `${tulis(V)} cm³ sama dengan ${tulis(V / 1000)} liter.` };
  },
  g52: () => {
    const t = pick([1, 2]), b = pick([2, 3, 4]), k = ri(3, 8);
    return { cerita: `Tongkat setinggi ${t} m punya bayangan ${b} m. Pada saat yang sama, bayangan sebuah pohon ${b * k} m.`, langkah: [
      L('Bayangan pohon berapa kali bayangan tongkat?', k, `Bagi ${b * k} dengan ${b}.`, [[b * k - b, 'Itu selisihnya. Kita mencari berapa kali lipat.']], { post: ' kali' }),
      L('Berapa meter tinggi pohon?', t * k, 'Kedua segitiga sebangun, jadi tingginya juga sekian kali.', [[t + b * k - b, 'Pada bangun sebangun, ukurannya dikali, bukan ditambah selisihnya.'], [b * k, 'Itu panjang bayangannya.'], [k, `Tinggi tongkatnya ${t} m. Kalikan dengan itu.`]], { post: ' m' }),
    ], akhir: `Matahari yang sama membuat kedua segitiganya sebangun: ${t} : ${b} = ${t * k} : ${b * k}.` };
  },
  d54: () => {
    const n = pick([20, 40, 50]), p = pick([20, 30, 40, 60, 70].filter((x) => (n * x) % 100 === 0)), k = (n * p) / 100, N = pick([200, 300, 500]);
    return { cerita: `Tutup botol dilempar ${n} kali. Sebanyak ${k} kali jatuh terbuka.`, langkah: [
      L('Berapa persen frekuensi relatif jatuh terbuka?', p, `${k} dari ${n}, ubah menjadi per seratus.`, [[k, 'Itu banyak kejadiannya. Bandingkan dengan semua lemparan.'], [100 - p, 'Itu untuk jatuh tertutup.']], { post: '%' }),
      L(`Kira-kira berapa kali jatuh terbuka dalam ${N} lemparan?`, (N * p) / 100, `${p}% dari ${N}.`, [[k + N - n, 'Lemparannya dikalikan, bukan ditambah selisihnya.'], [p, 'Itu persennya. Hitung dari banyak lemparan.']], { post: ' kali' }),
    ], akhir: 'Tutup botol tidak simetris, jadi peluangnya ditaksir dari percobaan, bukan 1/2.' };
  },
  // ---------- Pulau 6 ----------
  b6m: () => {
    const h = pick([100000, 200000, 500000]), p = pick([10, 20, 30]), a = (h * (100 + p)) / 100, b = (a * (100 - p)) / 100;
    return { cerita: `Harga tiket ${rp(h)} naik ${p}% saat liburan. Setelah liburan, harganya turun ${p}%.`, langkah: [
      L('Berapa harga saat liburan?', a, `Tambahkan ${p}% dari ${rp(h)}.`, [[h + p, 'Persen harus dihitung dari harganya.'], [(h * p) / 100, 'Itu kenaikannya saja.']], RP),
      L('Berapa harga setelah turun lagi?', b, `${p}% sekarang dihitung dari ${rp(a)}.`, [[h, `Potongannya ${p}% dari harga liburan, bukan dari harga awal.`]], RP),
      L('Berapa rupiah lebih murah daripada harga awal?', h - b, 'Bandingkan dengan harga awal.', [[a - b, 'Itu potongannya. Bandingkan dengan harga awal.']], RP),
    ], akhir: `Naik ${p}% lalu turun ${p}% sama dengan dikali ${tulis((100 + p) / 100)} × ${tulis((100 - p) / 100)} = ${tulis(((100 + p) * (100 - p)) / 10000)}.` };
  },
  a64: () => {
    const k = ri(4, 15), a = ri(5, 16), n = k + a, kaki = 4 * k + 2 * a;
    return { cerita: `Di kandang ada ${n} hewan, terdiri dari ayam dan kambing. Kakinya ${kaki}.`, langkah: [
      L('Kalau semuanya ayam, berapa kakinya?', 2 * n, `${n} hewan, masing-masing 2 kaki.`, [[4 * n, 'Itu kalau semuanya kambing.']], { post: ' kaki' }),
      L('Berapa kaki yang belum terhitung?', kaki - 2 * n, `Bandingkan dengan ${kaki}.`, [], { post: ' kaki' }),
      L('Berapa kambingnya?', k, 'Setiap ayam yang diganti kambing menambah 2 kaki.', [[kaki - 2 * n, 'Setiap kambing menambah 2 kaki, jadi bagi 2.'], [a, 'Itu ayamnya.'], [(kaki - 2 * n) / 4, 'Kambing hanya kelebihan 2 kaki dari ayam, bukan 4.']], { post: ' ekor' }),
      L('Berapa ayamnya?', a, `Semua hewan ada ${n}.`, [[k, 'Itu kambingnya.']], { post: ' ekor' }),
    ], akhir: `Dengan persamaan: x + y = ${n} dan 2x + 4y = ${kaki}. Hasilnya sama.` };
  },
  u65: () => {
    const s = pick([3, 6, 9]), t = ri(4, 10), h = pick([4, 5, 6, 8]), A = s * s, B = A * t, C = (A * h) / 3;
    return { cerita: `Menara berupa balok beralas persegi ${s} m × ${s} m setinggi ${t} m. Di atasnya ada atap limas setinggi ${h} m dengan alas yang sama.`, langkah: [
      L('Berapa m³ volume baloknya?', B, 'Luas alas × tinggi balok.', [[4 * s * t, 'Itu luas dinding sampingnya.'], [A, 'Itu luas alasnya. Kalikan dengan tinggi balok.']], { post: ' m³' }),
      L('Berapa m³ volume atapnya?', C, 'Limas: sepertiga × luas alas × tinggi.', [[A * h, 'Itu volume balok. Limas sepertiganya.'], [(A * h) / 2, 'Limas sepertiga, bukan setengah.']], { post: ' m³' }),
      L('Berapa m³ volume seluruhnya?', B + C, 'Jumlahkan keduanya.', [[B, 'Atapnya belum ditambahkan.']], { post: ' m³' }),
    ], akhir: 'Bangun gabungan dipecah menjadi bangun yang rumusnya sudah kita kenal.' };
  },
  g62: () => {
    const [a0, b0, c0] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]), [a, b] = shuffle([a0, b0]);
    return { cerita: `Kapal berlayar ${a} km ke timur, lalu ${b} km ke utara. Kapal lain berlayar lurus dari tempat yang sama ke tujuan yang sama.`, langkah: [
      L(`Berapa ${a}² + ${b}²?`, a * a + b * b, `${a} × ${a} ditambah ${b} × ${b}.`, [[2 * a + 2 * b, 'Kuadrat berarti dikali dirinya sendiri, bukan dikali 2.'], [(a + b) ** 2, 'Kuadratkan satu per satu dulu, baru dijumlahkan.']]),
      L('Berapa km jarak lurusnya?', c0, `Bilangan berapa yang kalau dikuadratkan menjadi ${a * a + b * b}?`, [[a + b, 'Itu jarak kapal pertama yang berbelok.'], [(a * a + b * b) / 2, 'Akar bukan dibagi 2.']], { post: ' km' }),
      L('Berapa km lebih dekat jalur yang lurus?', a + b - c0, `Kapal pertama menempuh ${a} + ${b} km.`, [[c0, 'Itu jarak lurusnya. Bandingkan dengan jalur yang berbelok.']], { post: ' km' }),
    ], akhir: 'Sisi miring selalu lebih pendek daripada jumlah dua sisi siku-sikunya.' };
  },
  d61: () => {
    const n = pick([4, 5]), m = ri(70, 82), m2 = m + ri(1, 2), x = m2 * (n + 1) - m * n;
    return { cerita: `Rata-rata ${n} nilai ulangan ${pick(NAMA)} adalah ${m}. Ia ingin rata-ratanya menjadi ${m2} setelah satu ulangan lagi.`, langkah: [
      L(`Berapa jumlah ${n} nilai yang sudah ada?`, m * n, 'Jumlah = rata-rata × banyak data.', [[m, 'Itu rata-ratanya. Kalikan dengan banyak nilai.']]),
      L(`Berapa jumlah ${n + 1} nilai supaya rata-ratanya ${m2}?`, m2 * (n + 1), `${m2} × ${n + 1}.`, [[m2 * n, `Datanya sekarang ${n + 1}.`]]),
      L('Berapa nilai yang harus didapat?', x, 'Kurangkan kedua jumlah tadi.', [[m2, `Kalau hanya mendapat ${m2}, rata-ratanya belum sampai ${m2}.`]]),
    ], akhir: `Menaikkan rata-rata ${m2 - m} angka perlu nilai ${x}, karena ${n} nilai lama ikut diangkat.` };
  },
};

export const punyaTahap = (n: NodeId) => !!TAHAP[n];
export function soalTahap(n: NodeId): Tahap | null {
  const f = TAHAP[n];
  return f ? { node: n, ...f() } : null;
}
