/* Alsyams Math Quest: level lanjutan Pulau Hitung. Urutan, menaksir, pasangan bilangan, ganjil dan genap,
   setengah dan seperempat, kalender, dan putaran. Bentuk soalnya sama dengan zona lain: kunci, pengecoh dengan penjelasan,
   lima tingkat petunjuk (petunjuk 1 sampai 4 tidak menyebut jawaban), dan gambar bantu. */
import { pick, ri, shuffle, susun, susunP } from './acak.ts';
import type { Calon, InfoNode, NodeId, Soal, Visual } from './engine.ts';

export type BentukBagi = 'lingkaran' | 'kotak';
export type VisualP1b =
  /** Bangun yang dibagi n. `rata` false: potongannya tidak sama besar. */
  | { type: 'bagiBentuk'; b: BentukBagi; n: number; arsir: number; rata: boolean }
  /** n benda dalam d kelompok sama banyak. */
  | { type: 'bagiKumpulan'; n: number; d: number; bagi?: boolean }
  | { type: 'pasangan'; n: number }
  | { type: 'antre'; nama: string[]; nomor?: boolean; sorot?: number }
  | { type: 'taksir'; n: number; benih: number; bantu?: boolean }
  /** hari1: hari tanggal 1, 0 = Senin. */
  | { type: 'kalender'; bulan: string; hari1: number; n: number; kolom?: number; baris?: boolean }
  | { type: 'bulan'; dari: number; ke: number }
  /** Panah berputar dari `dari` (0 atas, 1 kanan, 2 bawah, 3 kiri) sejauh `besar` perempat putaran. */
  | { type: 'putaran'; dari: number; besar: number; arah: 1 | -1; bagi?: boolean }
  | { type: 'sekitar'; benda: string[]; hadap: number; besar?: number; arah?: 1 | -1 }
  | { type: 'sudut1'; derajat: number; siku?: boolean };

const besar1 = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// ---------- Urutan dalam antrean ----------
export const ANTRE = ['Ani', 'Budi', 'Cici', 'Dedi', 'Eka', 'Fajar', 'Gita', 'Hadi', 'Intan', 'Joko'];
function genUrutan(): Soal {
  const r = Math.random();
  if (r < 0.3) {
    const N = ri(6, 10), k = ri(3, N - 1), nama = pick(ANTRE), depan = Math.random() < 0.6, ans = depan ? k - 1 : N - k;
    return {
      node: 'nu', kind: 'banyakSebelum', prompt: 'Ada ' + N + ' anak antre. ' + nama + ' di urutan ke-' + k + ' dari depan. Berapa anak di ' + (depan ? 'depan' : 'belakang') + ' ' + nama + '?',
      visual: null, answer: ans,
      choices: susun(ans, [
        { v: k, why: 'Itu nomor urutan ' + nama + '. ' + nama + ' sendiri tidak ikut dihitung.' },
        { v: depan ? N - k : k - 1, why: 'Itu anak di ' + (depan ? 'belakang' : 'depan') + ' ' + nama + '. Baca lagi arahnya.' },
        { v: N, why: 'Itu semua anak yang antre.' },
        { v: ans + 1, why: 'Kelebihan satu. ' + nama + ' sendiri tidak ikut dihitung.' },
      ], 4, { max: 10 }),
      hints: ['Urutan ke-' + k + ' artinya ' + nama + ' adalah anak nomor ' + k + ' dari depan.', 'Kita hanya menghitung anak di ' + (depan ? 'depan' : 'belakang') + ' ' + nama + ', bukan ' + nama + ' sendiri.',
        'Lihat antrean ini. ' + nama + ' kuberi warna.', depan ? 'Anak sebelum nomor ' + k + ' bernomor 1, 2, dan seterusnya. Nomor terakhir sebelum ' + k + ' berapa?' : 'Anak sesudah nomor ' + k + ' dimulai dari nomor ' + (k + 1) + ' dan berakhir di nomor ' + N + '. Hitung satu per satu.',
        'Contoh: 5 anak antre dan Rudi di urutan ke-2. Di depannya ada 1 anak, di belakangnya ada 3 anak. Sekarang coba soalmu.'],
      hintVisual: { type: 'antre', nama: Array.from({ length: N }, () => ''), nomor: true, sorot: k - 1 },
    };
  }
  const nama = shuffle(ANTRE).slice(0, ri(6, 8)), N = nama.length, blk = Math.random() < 0.35, arah = blk ? 'belakang' : 'depan', i = ri(1, N - 2);
  const k = blk ? N - i : i + 1, visual: Visual = { type: 'antre', nama }, bantu: Visual = { type: 'antre', nama: blk ? [...nama].reverse() : nama, nomor: true };
  if (r < 0.68) {
    const dari = (j: number) => nama[blk ? N - j : j - 1], ans = dari(k);
    return {
      node: 'nu', kind: 'siapaKe', prompt: 'Siapa di urutan ke-' + k + ' dari ' + arah + '?', visual, answer: ans,
      choices: susunP({ v: ans, label: ans, why: null }, [
        k > 1 ? { v: dari(k - 1), label: dari(k - 1), why: dari(k - 1) + ' di urutan ke-' + (k - 1) + '. Mulai menghitung dari satu, bukan dari nol.' } : null,
        dari(N + 1 - k) !== ans ? { v: dari(N + 1 - k), label: dari(N + 1 - k), why: 'Itu kalau dihitung dari ' + (blk ? 'depan' : 'belakang') + '. Baca lagi arahnya.' } : null,
        k < N ? { v: dari(k + 1), label: dari(k + 1), why: 'Terlewat satu. Tunjuk anak satu per satu sambil menghitung.' } : null,
        ...shuffle(nama).map((x) => ({ v: x, label: x, why: 'Belum tepat. Tunjuk satu per satu mulai dari ' + arah + '.' })),
      ].filter((c) => !c || c.v !== ans)),
      hints: ['Ke-' + k + ' menunjukkan urutan, bukan banyaknya anak.', 'Cari dulu ujung ' + arah + ' antrean. Anak di ujung itu urutan ke-1.', 'Lihat antrean dengan nomor urutan dari ' + arah + '.',
        'Tunjuk anak satu per satu dari ' + arah + ' sambil menyebut ke-1, ke-2, sampai ke-' + k + '.', 'Contoh: antrean kucing, ayam, bebek dari depan. Urutan ke-2 dari depan adalah ayam. Sekarang coba soalmu.'],
      hintVisual: bantu,
    };
  }
  const siapa = nama[i];
  return {
    node: 'nu', kind: 'urutanSiapa', prompt: siapa + ' di urutan ke berapa dari ' + arah + '?', visual, answer: k,
    choices: susun(k, [
      { v: N + 1 - k, label: 'ke-' + (N + 1 - k), why: 'Itu kalau dihitung dari ' + (blk ? 'depan' : 'belakang') + '. Baca lagi arahnya.' },
      { v: k - 1, label: 'ke-' + (k - 1), why: 'Kurang satu. Anak paling ' + arah + ' adalah urutan ke-1, bukan ke-0.' },
      { v: k + 1, label: 'ke-' + (k + 1), why: 'Kelebihan satu. Tunjuk satu per satu sambil menghitung.' },
      { v: N, label: 'ke-' + N, why: 'Itu urutan yang terakhir.' },
    ].filter((c) => c.v > 0), 4, { max: 10, fmt: (v) => 'ke-' + v }),
    hints: ['Kita mencari nomor urutan ' + siapa + '.', 'Cari dulu ujung ' + arah + ' antrean. Anak di ujung itu urutan ke-1.', 'Lihat antrean dengan nomor urutan dari ' + arah + '.',
      'Tunjuk satu per satu dari ' + arah + ' sambil menyebut ke-1, ke-2, dan seterusnya. Berhenti di ' + siapa + '.', 'Contoh: antrean kucing, ayam, bebek dari depan. Bebek di urutan ke-3 dari depan. Sekarang coba soalmu.'],
    hintVisual: bantu,
  };
}

// ---------- Menaksir ----------
function genTaksir(): Soal {
  const r = Math.random();
  if (r < 0.4) {
    const ans = pick([20, 30, 50, 80]), n = ans + pick([-2, -1, 1, 2]), benih = ri(1, 9999);
    const jauh = { 20: [50, 80, 5], 30: [80, 10, 60], 50: [20, 100, 10], 80: [30, 50, 10] }[ans as 20 | 30 | 50 | 80];
    return {
      node: 'nt', kind: 'taksir', prompt: 'Tanpa menghitung satu per satu, kira-kira ada berapa titik?', visual: { type: 'taksir', n, benih }, answer: ans,
      choices: susun(ans, jauh.map((v): Calon => ({ v, why: v < ans ? 'Terlalu sedikit. Lingkari 10 titik dulu, lalu bayangkan ada berapa kelompok seperti itu.' : 'Terlalu banyak. Lingkari 10 titik dulu, lalu bayangkan ada berapa kelompok seperti itu.' })), 4, { max: 100, fmt: (v) => 'Sekitar ' + v }),
      hints: ['Menaksir berarti menebak dengan alasan. Hasilnya boleh meleset sedikit.', 'Cari kelompok yang isinya kira-kira 10 titik.', 'Lihat gambar ini. Satu kelompok berisi 10 titik sudah kulingkari.',
        'Ada berapa kelompok yang sebesar lingkaran itu? Setiap kelompok bernilai 10.', 'Contoh: kalau ada kira-kira 4 kelompok berisi 10, berarti sekitar 40 titik. Sekarang coba soalmu.'],
      hintVisual: { type: 'taksir', n, benih, bantu: true },
    };
  }
  if (r < 0.75) {
    const t = ri(1, 8), s = pick([1, 2, 3, 4, 6, 7, 8, 9]), n = t * 10 + s, ans = s < 5 ? t * 10 : t * 10 + 10, lain = s < 5 ? t * 10 + 10 : t * 10;
    return {
      node: 'nt', kind: 'puluhanDekat', prompt: 'Puluhan mana yang paling dekat dengan ' + n + '?', visual: null, answer: ans,
      choices: susun(ans, [
        { v: lain, why: 'Hitung langkahnya. Dari ' + n + ' ke ' + lain + ' ada ' + Math.abs(lain - n) + ' langkah. Ada puluhan yang lebih dekat.' },
        { v: s * 10, why: 'Lihat angka puluhannya, bukan angka satuannya.' },
        { v: ans + (s < 5 ? -10 : 10), why: 'Terlalu jauh. ' + n + ' ada di antara ' + t * 10 + ' dan ' + (t * 10 + 10) + '.' },
        { v: 100, why: 'Terlalu jauh. ' + n + ' ada di antara ' + t * 10 + ' dan ' + (t * 10 + 10) + '.' },
      ], 4, { max: 100 }),
      hints: ['Puluhan itu 10, 20, 30, dan seterusnya. ' + n + ' ada di antara dua puluhan.', n + ' ada di antara ' + t * 10 + ' dan ' + (t * 10 + 10) + '. Mana yang lebih dekat?', 'Lihat garis bilangan. Hitung langkah ke kiri dan langkah ke kanan.',
        'Dari ' + n + ' ke ' + t * 10 + ' ada ' + s + ' langkah. Dari ' + n + ' ke ' + (t * 10 + 10) + ' ada ' + (10 - s) + ' langkah.', 'Contoh: 93 ada di antara 90 dan 100. Ke 90 hanya 3 langkah, jadi yang paling dekat 90. Sekarang coba soalmu.'],
      hintVisual: { type: 'line', lo: t * 10, hi: t * 10 + 10, mark: n },
    };
  }
  const a = ri(1, 5) * 10, b = ri(1, Math.min(4, 9 - a / 10)) * 10, x = a + pick([-1, 1, 2, -2]), y = b + pick([-1, 1, 2, -2]), ans = a + b;
  return {
    node: 'nt', kind: 'taksirJumlah', prompt: 'Hasil ' + x + ' + ' + y + ' paling dekat dengan …', visual: null, answer: ans,
    choices: susun(ans, [
      { v: Math.abs(a - b), why: 'Itu kalau dikurangi. Tanda + berarti digabung.' },
      { v: ans + 20, why: 'Terlalu banyak. Ganti dulu setiap bilangan dengan puluhan terdekatnya.' },
      { v: Math.max(a, b), why: 'Bilangan yang satunya belum ditambahkan.' },
      { v: ans - 10, why: 'Terlalu sedikit. Ganti dulu setiap bilangan dengan puluhan terdekatnya.' },
    ], 4, { max: 120 }),
    hints: ['Kita tidak perlu hasil tepat. Cukup cari puluhan yang paling dekat dengan hasilnya.', 'Ganti ' + x + ' dengan puluhan terdekatnya. Lakukan hal yang sama untuk ' + y + '.', 'Lihat balok kedua bilangan. Bayangkan batang yang hampir penuh menjadi penuh.',
      x + ' dekat dengan ' + a + ', dan ' + y + ' dekat dengan ' + b + '. Sekarang gabungkan keduanya.', 'Contoh: 59 + 11 dekat dengan 60 + 10, jadi sekitar 70. Sekarang coba soalmu.'],
    hintVisual: { type: 'blocks2', a: x, b: y },
  };
}

// ---------- Pasangan bilangan ----------
function genPasangan(): Soal {
  const r = Math.random();
  if (r < 0.5) {
    const total = r < 0.17 ? 10 : r < 0.33 ? 20 : 100, puluh = total === 100, a = puluh ? ri(1, 9) * 10 : total === 10 ? ri(1, 9) : ri(3, 18), ans = total - a, st = puluh ? 10 : 1;
    return {
      node: 'np', kind: 'pasangan' + total, prompt: a + ' + __ = ' + total, say: a + ' tambah titik-titik sama dengan ' + total, visual: null, answer: ans,
      choices: susun(ans, [
        { v: a, why: a + ' + ' + a + ' = ' + 2 * a + ', bukan ' + total + '.' },
        { v: total, why: 'Itu jumlahnya. Kita mencari yang perlu ditambahkan ke ' + a + '.' },
        { v: ans + st, why: 'Kelebihan satu ' + (puluh ? 'puluhan' : 'langkah') + '. Hitung maju dari ' + a + ' sampai ' + total + '.' },
        { v: ans - st, why: 'Kurang satu ' + (puluh ? 'puluhan' : 'langkah') + '. Hitung maju dari ' + a + ' sampai ' + total + '.' },
        puluh ? { v: ans / 10, why: 'Itu banyak puluhannya. Satu puluhan bernilai 10.' } : null,
      ].filter((c) => !c || c.v !== ans), 4, { max: 100 }),
      hints: ['Kita mencari pasangan ' + a + ' supaya jumlahnya ' + total + '.', puluh ? 'Pakai puluhan: 100 sama dengan 10 puluhan. ' + a + ' itu berapa puluhan?' : 'Mulai dari ' + a + ', lalu hitung maju sampai ' + total + '. Berapa langkahnya?',
        puluh ? 'Lihat balok ' + a + '. Satu batang bernilai 10. Berapa batang lagi supaya ada 10 batang?' : 'Lihat kotak yang masih kosong.', puluh ? 'Sudah ada ' + a / 10 + ' batang. Hitung maju per batang sampai lengkap sepuluh batang.' : total === 20 ? 'Kedua kotak penuh berisi 20. Yang sudah terisi ' + a + '. Hitung tempat yang kosong.' : 'Satu kotak penuh berisi 10. Yang sudah terisi ' + a + '. Hitung tempat yang kosong.',
        puluh ? 'Contoh: 50 + 50 = 100, karena 5 puluhan dan 5 puluhan menjadi 10 puluhan. Sekarang coba soalmu.' : 'Contoh: 5 + 5 = 10, dan 15 + 5 = 20. Sekarang coba soalmu.'],
      hintVisual: puluh ? { type: 'blocks', t: a / 10, s: 0, label: true } : { type: 'frames', n: a, label10: total === 20 },
    };
  }
  if (r < 0.65) {
    const a = ri(3, 30), jenis = pick(['tambah', 'kurang', 'habis']), ans = jenis === 'habis' ? 0 : a, prompt = jenis === 'tambah' ? pick([a + ' + 0 = ?', '0 + ' + a + ' = ?']) : jenis === 'kurang' ? a + ' − 0 = ?' : a + ' − ' + a + ' = ?';
    return {
      node: 'np', kind: 'denganNol', prompt, visual: null, answer: ans,
      choices: susun(ans, [
        jenis === 'habis' ? { v: a, why: 'Semuanya diambil. Apakah masih ada sisanya?' } : { v: 0, why: '0 berarti tidak ada. Tidak ada yang berubah pada ' + a + '.' },
        jenis === 'habis' ? { v: 2 * a, why: 'Itu kalau ditambah. Tanda − berarti diambil.' } : { v: a * 10, why: 'Itu kalau menulis angka 0 di belakangnya. Menambah atau mengurangi 0 berbeda.' },
        { v: ans + 1, why: '0 berarti tidak ada, jadi tidak ada satu langkah pun.' }, { v: ans + 2, why: 'Belum tepat. Ambil benda sungguhan dan coba.' },
      ], 4, { max: 300 }),
      hints: ['Angka 0 berarti tidak ada benda.', jenis === 'habis' ? 'Bayangkan ' + a + ' kue, lalu semuanya dimakan.' : 'Bayangkan ' + a + ' kue. ' + (jenis === 'tambah' ? 'Tidak ada kue yang ditambahkan.' : 'Tidak ada kue yang diambil.'), 'Lihat balok ' + a + '. ' + (jenis === 'habis' ? 'Tutup semuanya dengan tanganmu.' : 'Apakah ada yang berubah?'),
        jenis === 'habis' ? 'Bilangan yang dikurangi dirinya sendiri selalu habis.' : 'Kalau tidak ada yang datang dan tidak ada yang pergi, banyaknya tetap.', 'Contoh: 50 + 0 = 50, 50 − 0 = 50, dan 50 − 50 = 0. Sekarang coba soalmu.'],
      hintVisual: { type: 'blocks', t: Math.floor(a / 10), s: a % 10 },
    };
  }
  if (r < 0.82) {
    const x = ri(1, 9), y = 10 - x, z = ri(2, 9), ans = 10 + z;
    if (x === y || z === x || z === y) return genPasangan();
    const [p, q, s] = shuffle([x, y, z]), besar = Math.max(x, y), kecil = Math.min(x, y);
    return {
      node: 'np', kind: 'tigaBilangan', prompt: p + ' + ' + q + ' + ' + s + ' = ?', visual: null, answer: ans,
      choices: susun(ans, [
        { v: 10, why: 'Itu baru ' + besar + ' + ' + kecil + '. Masih ada ' + z + ' yang belum ditambahkan.' }, { v: ans - 1, why: 'Kurang satu. Cari dulu dua bilangan yang jumlahnya 10.' },
        { v: ans + 1, why: 'Kelebihan satu. Cari dulu dua bilangan yang jumlahnya 10.' }, { v: p + q === 10 ? 20 : p + q, why: p + q === 10 ? 'Hanya satu pasang yang jumlahnya 10.' : 'Itu baru dua bilangan pertama. Tambahkan yang ketiga.' },
      ], 4, { max: 40 }),
      hints: ['Ada tiga bilangan yang digabung. Urutannya boleh ditukar.', 'Cari dua bilangan yang jumlahnya 10, lalu gabungkan dulu.', 'Lihat kotak sepuluh ini. ' + besar + ' tempat sudah terisi. Bilangan mana yang pas mengisi sisanya?',
        besar + ' dan ' + kecil + ' adalah pasangan 10. Tinggal tambahkan ' + z + '.', 'Contoh: 7 + 5 + 3. Gabungkan 7 dan 3 dulu menjadi 10, lalu tambah 5, jadi 15. Sekarang coba soalmu.'],
      hintVisual: { type: 'frames', n: besar },
    };
  }
  const tambah = Math.random() < 0.55, k = ri(1, 4) * 10, t = tambah ? ri(1, 9 - k / 10) : ri(k / 10 + 1, 9), s = ri(1, 9), a = t * 10 + s, ans = tambah ? a + k : a - k;
  return {
    node: 'np', kind: 'tambahPuluhan', prompt: a + (tambah ? ' + ' : ' − ') + k + ' = ?', visual: null, answer: ans,
    choices: susun(ans, [
      { v: tambah ? a + k / 10 : a - k / 10, why: k + ' adalah ' + k / 10 + ' puluhan, jadi yang berubah angka puluhannya.' }, { v: tambah ? a - k : a + k, why: tambah ? 'Tanda + berarti ditambah, jadi hasilnya lebih banyak.' : 'Tanda − berarti dikurangi, jadi hasilnya lebih sedikit.' },
      { v: tambah ? ans + 10 : ans - 10, why: 'Satu puluhan terhitung lebih. Lompat 10 sebanyak ' + k / 10 + ' kali.' }, { v: Math.floor(ans / 10) * 10, why: 'Satuannya jangan hilang. Angka ' + s + ' tetap ada.' },
    ].filter((c) => c.v >= 0 && c.v !== ans), 4, { max: 120 }),
    hints: [k + ' terdiri dari ' + k / 10 + ' puluhan dan tidak punya satuan.', 'Yang berubah hanya angka puluhannya. Angka satuannya tetap ' + s + '.', 'Lihat balok ' + a + '. ' + (tambah ? 'Bayangkan ' : 'Tutup ') + k / 10 + ' batang' + (tambah ? ' ditambahkan.' : ' dengan jarimu.'),
      'Puluhannya sekarang ' + t + '. ' + (tambah ? 'Tambahkan ' : 'Kurangi ') + k / 10 + '. Lalu tulis satuannya.', 'Contoh: 46 + 30 = 76 dan 46 − 30 = 16. Angka 6 tidak berubah. Sekarang coba soalmu.'],
    hintVisual: { type: 'blocks', t, s, label: true },
  };
}

// ---------- Ganjil, genap, dan dobel ----------
function genGanjilGenap(): Soal {
  const r = Math.random();
  if (r < 0.32) {
    const n = Math.random() < 0.6 ? ri(3, 20) : ri(21, 99), genap = n % 2 === 0, s = n % 10, kecil = n <= 20;
    return {
      node: 'ng', kind: 'ganjilGenap', prompt: 'Bilangan ' + n + ' ganjil atau genap?', visual: kecil ? { type: 'bagiKumpulan', n, d: 2 } : { type: 'digits', n }, answer: genap ? 'genap' : 'ganjil',
      choices: [{ v: 'ganjil', label: 'Ganjil', why: genap ? 'Ganjil berarti ada satu yang tidak punya pasangan. Coba pasangkan dua-dua.' : null }, { v: 'genap', label: 'Genap', why: genap ? null : 'Genap berarti semua punya pasangan. Coba pasangkan dua-dua.' }],
      hints: ['Genap berarti semua benda bisa dipasangkan dua-dua. Ganjil berarti tersisa satu.', kecil ? 'Pasangkan titiknya dua-dua. Apakah ada yang sendirian?' : 'Puluhan selalu bisa dipasangkan habis. Jadi cukup periksa angka satuannya.', kecil ? 'Lihat pasangan titik di gambar.' : 'Lihat titik untuk angka satuan ' + s + '.',
        kecil ? 'Perhatikan titik yang paling kanan. Apakah punya teman?' : s === 0 ? 'Satuannya 0. Tidak ada sisa yang harus dipasangkan.' : 'Satuannya ' + s + '. Pasangkan ' + s + ' titik dua-dua.', 'Contoh: 6 dipasangkan menjadi 3 pasang tanpa sisa. Kalau 7, ada satu yang sendirian. Sekarang coba soalmu.'],
      hintVisual: { type: 'pasangan', n: kecil ? n : s || 10 },
    };
  }
  if (r < 0.55) {
    const cari = pick(['ganjil', 'genap']), g = cari === 'genap' ? 0 : 1, atas = pick([20, 50, 99]);
    const buat = (p: number) => { let x; do { x = ri(3, atas); } while (x % 2 !== p); return x; };
    const ans = buat(g), lain = new Set<number>(); while (lain.size < 3) lain.add(buat(1 - g));
    const s = ans % 10;
    return {
      node: 'ng', kind: 'cariGanjilGenap', prompt: 'Mana bilangan ' + cari + '?', visual: null, answer: ans,
      choices: susun(ans, [...lain].map((v) => ({ v, why: 'Angka satuannya ' + (v % 10) + '. ' + (g ? 'Semuanya bisa dipasangkan, jadi genap.' : 'Tersisa satu yang tidak berpasangan, jadi ganjil.') }))),
      hints: ['Kita mencari bilangan yang ' + (g ? 'menyisakan satu kalau dipasangkan dua-dua.' : 'habis kalau dipasangkan dua-dua.'), 'Cukup lihat angka satuannya, yaitu angka paling kanan.', 'Lihat contoh pasangan ini. Titik yang sendirian berarti ganjil.',
        'Satuan 0, 2, 4, 6, 8 berarti genap. Satuan 1, 3, 5, 7, 9 berarti ganjil. Periksa satu per satu.', 'Contoh: di antara 14, 22, dan 35, yang ganjil 35 karena satuannya 5. Sekarang coba soalmu.'],
      hintVisual: { type: 'pasangan', n: s < 2 ? s + 10 : s },
    };
  }
  if (r < 0.8) {
    const n = pick([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 20]), ans = 2 * n;
    return {
      node: 'ng', kind: 'dobel', prompt: 'Dobel dari ' + n + ' adalah …', visual: null, answer: ans,
      choices: susun(ans, [{ v: n + 2, why: 'Dobel berarti dua kali, bukan ditambah 2. Coba ' + n + ' + ' + n + '.' }, { v: n * 10 + n, why: 'Dobel bukan menulis angkanya dua kali. Coba ' + n + ' + ' + n + '.' }, { v: ans + 1, why: 'Dobel selalu genap. Hitung lagi ' + n + ' + ' + n + '.' }, { v: ans - 2, why: 'Kurang. Hitung lagi ' + n + ' + ' + n + '.' }, { v: ans + 2, why: 'Kelebihan. Hitung lagi ' + n + ' + ' + n + '.' }], 4, { max: 250 }),
      hints: ['Dobel berarti bilangan itu ditambah dengan dirinya sendiri.', 'Tulis menjadi penjumlahan: ' + n + ' + ' + n + '.', n <= 12 ? 'Lihat dua baris titik yang sama banyak.' : 'Lihat balok kedua bilangan yang sama ini.', n > 10 ? 'Dobelkan puluhannya dulu, lalu dobelkan satuannya.' : 'Mulai dari ' + n + ', lalu hitung maju ' + n + ' langkah lagi.', 'Contoh: dobel dari 2 adalah 2 + 2 = 4. Sekarang coba soalmu.'],
      hintVisual: n <= 12 ? { type: 'pasangan', n: ans } : { type: 'blocks2', a: n, b: n },
    };
  }
  const ans = pick([3, 4, 5, 6, 7, 8, 9, 10]), n = 2 * ans;
  return {
    node: 'ng', kind: 'bagiDuaSama', prompt: n + ' = __ + __ dengan dua bilangan yang sama. Bilangan apa itu?', say: n + ' adalah dobel dari bilangan apa?', visual: null, answer: ans,
    choices: susun(ans, [{ v: n, why: n + ' + ' + n + ' = ' + 2 * n + '. Terlalu banyak.' }, { v: n - 2, why: 'Dibagi dua sama banyak, bukan dikurangi 2.' }, { v: ans + 1, why: ans + 1 + ' + ' + (ans + 1) + ' = ' + (n + 2) + '. Kelebihan.' }, { v: ans - 1, why: ans - 1 + ' + ' + (ans - 1) + ' = ' + (n - 2) + '. Masih kurang.' }], 4, { max: 40 }),
    hints: ['Kita membagi ' + n + ' menjadi dua kelompok yang sama banyak.', 'Bagikan satu ke kiri, satu ke kanan, sampai habis.', 'Lihat dua baris titik. Hitung satu baris saja.', 'Coba satu bilangan, tambahkan dengan dirinya sendiri, lalu lihat apakah hasilnya ' + n + '.', 'Contoh: 4 = 2 + 2, jadi 4 adalah dobel dari 2. Sekarang coba soalmu.'],
    hintVisual: { type: 'pasangan', n },
  };
}

// ---------- Setengah dan seperempat ----------
const NAMA_BAGIAN: Record<string, string> = { '1/2': 'Setengah', '1/4': 'Seperempat', '3/4': 'Tiga perempat', '1/1': 'Satu utuh' };
function genSetengah(): Soal {
  const r = Math.random(), b = pick<BentukBagi>(['lingkaran', 'kotak']);
  if (r < 0.3) {
    const [n, arsir, ans] = pick<[number, number, string]>([[2, 1, '1/2'], [2, 1, '1/2'], [4, 1, '1/4'], [4, 1, '1/4'], [4, 2, '1/2'], [4, 3, '3/4']]);
    const w: Record<string, string> = {
      '1/2': n === 4 && arsir === 1 ? 'Setengah berarti 1 dari 2 bagian. Di sini ada 4 bagian.' : 'Yang diwarnai lebih banyak dari setengah.',
      '1/4': n === 2 ? 'Seperempat berarti 1 dari 4 bagian yang sama besar. Hitung semua bagiannya.' : 'Hitung bagian yang diwarnai. Ada lebih dari satu.',
      '3/4': 'Tiga perempat berarti 3 dari 4 bagian diwarnai.', '1/1': 'Satu utuh berarti semuanya diwarnai.',
    };
    return {
      node: 'nh', kind: 'namaBagian', prompt: 'Berapa bagian yang diwarnai?', visual: { type: 'bagiBentuk', b, n, arsir, rata: true }, answer: ans,
      choices: susunP({ v: ans, label: NAMA_BAGIAN[ans], why: null }, shuffle(Object.keys(NAMA_BAGIAN)).filter((k) => k !== ans).map((k) => ({ v: k, label: NAMA_BAGIAN[k], why: w[k] }))),
      hints: ['Kita mencari nama untuk bagian yang diwarnai.', 'Hitung semua bagiannya dulu. Lalu hitung yang diwarnai.', 'Bandingkan dengan gambar ini. Bangun yang sama dibagi dua sama besar.',
        n === 2 ? 'Semua ada 2 bagian yang sama besar, dan 1 diwarnai.' : arsir === 2 ? 'Semua ada 4 bagian, dan 2 diwarnai. Bandingkan yang diwarnai dengan yang tidak. Sama banyakkah?' : 'Semua ada 4 bagian yang sama besar, dan ' + arsir + ' diwarnai.',
        n === 2 ? 'Contoh: roti dibagi 4 sama besar, lalu 1 potong diambil. Itu seperempat roti. Sekarang coba soalmu.' : 'Contoh: roti dibagi 2 sama besar, lalu 1 potong diambil. Itu setengah roti. Sekarang coba soalmu.'],
      hintVisual: { type: 'bagiBentuk', b, n: 2, arsir: 0, rata: true },
    };
  }
  if (r < 0.52) {
    const n = pick([2, 4]), nama = n === 2 ? 'setengah' : 'seperempat', L = (n1: number, arsir: number, rata: boolean): Visual => ({ type: 'bagiBentuk', b, n: n1, arsir, rata });
    return {
      node: 'nh', kind: 'gambarBagian', prompt: 'Gambar mana yang diwarnai ' + nama + '?', visual: null, answer: 'tepat',
      choices: susunP({ v: 'tepat', label: 'Dibagi ' + n + ' sama besar', why: null, gambar: L(n, 1, true) }, shuffle([
        { v: 'miring', label: 'Dibagi ' + n + ' tidak sama besar', why: 'Bagiannya memang ' + n + ', tetapi tidak sama besar.', gambar: L(n, 1, false) },
        { v: 'lain', label: 'Dibagi ' + (6 - n) + ' sama besar', why: 'Itu ' + (n === 2 ? 'seperempat' : 'setengah') + '. Hitung semua bagiannya.', gambar: L(6 - n, 1, true) },
        { v: 'tiga', label: 'Dibagi 3 sama besar', why: 'Itu dibagi 3. ' + besar1(nama) + ' berarti dibagi ' + n + ' sama besar.', gambar: L(3, 1, true) },
      ])),
      hints: [besar1(nama) + ' berarti 1 dari ' + n + ' bagian yang sama besar.', 'Periksa dua hal: banyak bagiannya, dan apakah semuanya sama besar.', 'Lihat bangun ini. Bagiannya sama besar.', 'Coret gambar yang bagiannya tidak sama besar. Lalu hitung bagian pada gambar yang tersisa.',
        n === 2 ? 'Contoh: pizza dibagi 4 sama besar dan 1 potong diwarnai. Itu seperempat, bukan setengah. Sekarang coba soalmu.' : 'Contoh: pizza dibagi 2 sama besar dan 1 potong diwarnai. Itu setengah, bukan seperempat. Sekarang coba soalmu.'],
      hintVisual: { type: 'bagiBentuk', b, n, arsir: 0, rata: true },
    };
  }
  if (r < 0.8) {
    const d = pick([2, 2, 4]), ans = d === 2 ? ri(2, 10) : ri(1, 5), n = ans * d, nama = d === 2 ? 'Setengah' : 'Seperempat', x = pick(['kue', 'jeruk', 'kelereng', 'permen', 'stroberi']);
    return {
      node: 'nh', kind: 'bagianKumpulan', prompt: nama + ' dari ' + n + ' ' + x + ' adalah berapa ' + x + '?', visual: { type: 'bagiKumpulan', n, d }, answer: ans,
      choices: susun(ans, [{ v: d === 2 ? n / 4 : n / 2, why: 'Itu ' + (d === 2 ? 'seperempatnya. Setengah berarti dibagi 2' : 'setengahnya. Seperempat berarti dibagi 4') + ' sama banyak.' }, { v: n - d, why: 'Dibagi ' + d + ' sama banyak, bukan dikurangi ' + d + '.' }, { v: d, why: 'Itu banyak kelompoknya. Hitung isi satu kelompok.' }, { v: ans + 1, why: 'Kelebihan satu. Setiap kelompok harus sama banyak.' }, { v: n, why: 'Itu semuanya. Kita hanya mengambil sebagian.' }].filter((c) => Number.isInteger(c.v) && c.v !== ans), 4, { max: 40 }),
      hints: [nama + ' berarti dibagi ' + d + ' kelompok sama banyak, lalu ambil satu kelompok.', 'Siapkan ' + d + ' piring. Bagikan satu per satu sampai habis.', 'Lihat pembagiannya. Hitung isi satu kelompok saja.', d + ' kelompok yang sama banyak harus berjumlah ' + n + '. Berapa isi setiap kelompok?',
        d === 2 ? 'Contoh: setengah dari 24 benda adalah 12 benda, karena 12 + 12 = 24. Sekarang coba soalmu.' : 'Contoh: seperempat dari 40 benda adalah 10 benda, karena 10 + 10 + 10 + 10 = 40. Sekarang coba soalmu.'],
      hintVisual: { type: 'bagiKumpulan', n, d, bagi: true },
    };
  }
  const [besar, kecil, ans] = pick<[string, string, number]>([['satu lingkaran utuh', 'seperempat', 4], ['satu lingkaran utuh', 'setengah', 2], ['setengah lingkaran', 'seperempat', 2]]), n = kecil === 'setengah' ? 2 : 4;
  return {
    node: 'nh', kind: 'susunBagian', prompt: 'Berapa potong ' + kecil + ' lingkaran untuk menyusun ' + besar + '?', visual: { type: 'bagiBentuk', b: 'lingkaran', n, arsir: 1, rata: true }, answer: ans,
    choices: susun(ans, [{ v: ans === 4 ? 2 : 4, why: ans === 4 ? 'Dua potong seperempat baru menjadi setengah.' : kecil === 'setengah' ? 'Empat potong setengah menjadi dua lingkaran.' : 'Empat potong seperempat menjadi satu lingkaran utuh.' }, { v: 1, why: 'Satu potong baru ' + kecil + '. Masih kurang.' }, { v: 3, why: 'Coba susun di gambar. Tiga potong ' + (kecil === 'setengah' ? 'terlalu banyak.' : 'belum pas.') }], 4, { max: 8 }),
    hints: ['Kita menyusun ' + besar + ' dari potongan ' + kecil + '.', kecil === 'setengah' ? 'Setengah berarti lingkarannya dibagi sama besar menjadi dua.' : 'Seperempat berarti lingkarannya dibagi sama besar menjadi empat.', 'Lihat gambar. Bagian yang harus tertutup kuberi warna.', 'Hitung potongan yang berwarna satu per satu.', 'Contoh: untuk menyusun dua lingkaran utuh perlu 8 potong seperempat. Sekarang coba soalmu.'],
    hintVisual: { type: 'bagiBentuk', b: 'lingkaran', n, arsir: ans, rata: true },
  };
}

// ---------- Kalender ----------
export const NAMA_HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
export const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const HARI_BULAN = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
function genKalender(): Soal {
  const r = Math.random(), b = ri(0, 11), hari1 = ri(0, 6), n = HARI_BULAN[b], K = (o: object = {}): Visual => ({ type: 'kalender', bulan: BULAN[b], hari1, n, ...o });
  const hari = (t: number) => NAMA_HARI[(hari1 + t - 1) % 7], C = (v: string, why: string | null): Calon => ({ v, label: v, why });
  if (r < 0.28) {
    const t = ri(3, n), ans = hari(t), h = (hari1 + t - 1) % 7;
    return {
      node: 'uk', kind: 'hariTanggal', prompt: 'Tanggal ' + t + ' jatuh pada hari apa?', visual: K(), answer: ans,
      choices: susunP(C(ans, null), [C(NAMA_HARI[(h + 1) % 7], 'Itu kolom sebelah kanannya. Telusuri lurus ke atas dari tanggal ' + t + '.'), C(NAMA_HARI[(h + 6) % 7], 'Itu kolom sebelah kirinya. Telusuri lurus ke atas dari tanggal ' + t + '.'), C(NAMA_HARI[(h + 3) % 7], 'Cari tanggal ' + t + ' dulu, lalu lihat nama hari di kolomnya.')]),
      hints: ['Di kalender, nama hari ada di baris paling atas.', 'Cari angka ' + t + ' di kalender. Letakkan jarimu di sana.', 'Lihat kolom yang kuberi warna. Tanggal ' + t + ' ada di kolom itu.', 'Dari angka ' + t + ', geser jarimu lurus ke atas sampai menemukan nama hari.', 'Contoh: kalau tanggal 1 di kolom paling kiri, tanggal 8 juga di kolom paling kiri. Sekarang coba soalmu.'],
      hintVisual: K({ kolom: h }),
    };
  }
  if (r < 0.48) {
    const h = ri(0, 6), awal = ((h - hari1 + 7) % 7) + 1, ke = ri(1, 3), ans = awal + 7 * (ke - 1), kt = ['pertama', 'kedua', 'ketiga'][ke - 1];
    return {
      node: 'uk', kind: 'tanggalHari', prompt: 'Hari ' + NAMA_HARI[h] + ' ' + kt + ' di bulan ini tanggal berapa?', visual: K(), answer: ans,
      choices: susun(ans, [{ v: ans + 7, why: 'Itu hari ' + NAMA_HARI[h] + ' berikutnya. Hitung lagi dari yang paling atas.' }, { v: ans > 7 ? ans - 7 : ans + 14, why: 'Hitung hari ' + NAMA_HARI[h] + ' dari yang paling atas: pertama, kedua, ketiga.' }, { v: ans + 1, why: 'Itu hari ' + NAMA_HARI[(h + 1) % 7] + '. Telusuri kolom ' + NAMA_HARI[h] + '.' }, { v: ke, why: 'Itu urutan minggunya, bukan tanggalnya.' }].filter((c) => c.v !== ans), 4, { max: 31 }),
      hints: ['Cari dulu kolom hari ' + NAMA_HARI[h] + ' di baris paling atas.', 'Turun dari nama hari itu. Angka pertama yang kamu temui adalah hari ' + NAMA_HARI[h] + ' pertama.', 'Lihat kolom yang kuberi warna.', 'Hitung angka di kolom itu dari atas: pertama, kedua, ketiga. Berhenti di yang ' + kt + '.', 'Contoh: kalau hari Rabu pertama tanggal 2, hari Rabu kedua tanggal 9. Sekarang coba soalmu.'],
      hintVisual: K({ kolom: h }),
    };
  }
  if (r < 0.68) {
    const maju = Math.random() < 0.65, t = maju ? ri(1, n - 7) : ri(8, n), ans = maju ? t + 7 : t - 7;
    return {
      node: 'uk', kind: 'satuMinggu', prompt: 'Hari ini tanggal ' + t + '. Satu minggu ' + (maju ? 'lagi' : 'yang lalu') + ' tanggal berapa?', visual: K(), answer: ans,
      choices: susun(ans, [{ v: maju ? t - 7 : t + 7, why: maju ? 'Itu satu minggu yang lalu.' : 'Itu satu minggu lagi.' }, { v: maju ? t + 1 : t - 1, why: 'Itu hanya satu hari. Satu minggu ada 7 hari.' }, { v: maju ? t + 6 : t - 6, why: 'Baru 6 hari. Satu minggu ada 7 hari.' }, { v: maju ? t + 10 : t - 10, why: 'Satu minggu ada 7 hari, bukan 10.' }].filter((c) => c.v > 0), 4, { max: 31 }),
      hints: ['Satu minggu ' + (maju ? 'lagi' : 'yang lalu') + ' harinya sama dengan hari ini.', 'Cari angka ' + t + ' di kalender. Hari yang sama ada di kolom yang sama.', 'Lihat kolom yang kuberi warna.', 'Dari angka ' + t + ', pindah satu baris ke ' + (maju ? 'bawah' : 'atas') + ' di kolom yang sama.', 'Contoh: satu minggu setelah tanggal 2 adalah tanggal 9, karena 2 + 7 = 9. Sekarang coba soalmu.'],
      hintVisual: K({ kolom: (hari1 + t - 1) % 7 }),
    };
  }
  if (r < 0.88) {
    const maju = Math.random() < 0.6, ai = (b + (maju ? 1 : 11)) % 12, ans = BULAN[ai];
    return {
      node: 'uk', kind: 'bulanUrut', prompt: 'Bulan ' + (maju ? 'sesudah ' : 'sebelum ') + BULAN[b] + ' adalah …', visual: null, answer: ans,
      choices: susunP(C(ans, null), [C(BULAN[(b + (maju ? 11 : 1)) % 12], 'Itu bulan ' + (maju ? 'sebelum ' : 'sesudah ') + BULAN[b] + '.'), C(BULAN[(b + (maju ? 2 : 10)) % 12], 'Terlewat satu bulan.'), C(BULAN[(b + 6) % 12], 'Terlalu jauh. Sebut nama bulan berurutan mulai dari Januari.')]),
      hints: ['Ada 12 bulan dalam satu tahun. Urutannya selalu sama.', 'Sebut nama bulan berurutan pelan-pelan. ' + (maju ? 'Apa yang kamu sebut tepat setelah ' + BULAN[b] + '?' : 'Apa yang kamu sebut tepat sebelum ' + BULAN[b] + '?'), 'Lihat lingkaran bulan. ' + BULAN[b] + ' kuberi warna, dan yang dicari bertanda tanya.',
        b === 11 && maju ? 'Desember adalah bulan terakhir. Setelah itu tahun baru dimulai.' : b === 0 && !maju ? 'Januari adalah bulan pertama. Sebelum itu masih tahun yang lalu, di bulan paling akhir.' : BULAN[b] + ' adalah bulan ke-' + (b + 1) + '. Jadi kita mencari bulan ke-' + (ai + 1) + '.', 'Contoh: hari kemerdekaan ada di bulan ke-8. Bulan ke-9 datang tepat sesudahnya. Sekarang coba soalmu.'],
      hintVisual: { type: 'bulan', dari: b, ke: ai },
    };
  }
  const [prompt, ans, lain, ing] = pick<[string, number, [number, string][], string]>([
    ['Satu minggu ada berapa hari?', 7, [[5, 'Itu hari sekolah saja. Sabtu dan Minggu juga dihitung.'], [6, 'Kurang satu. Sebut nama hari dari Senin sampai Minggu.'], [10, 'Terlalu banyak. Sebut nama hari dari Senin sampai Minggu.']], 'Sebut nama hari satu per satu dan angkat satu jari setiap kali.'],
    ['Satu tahun ada berapa bulan?', 12, [[10, 'Kurang. Sebut nama bulan dari Januari sampai Desember.'], [7, 'Itu banyak hari dalam satu minggu.'], [30, 'Itu kira-kira banyak hari dalam satu bulan.']], 'Sebut nama bulan satu per satu dan angkat satu jari setiap kali.'],
    ['Tanggal terakhir di kalender ini berapa?', n, [[n - 1, 'Masih ada satu tanggal lagi. Lihat baris paling bawah.'], [7, 'Itu banyak hari dalam satu minggu.'], [n === 31 ? 28 : 31, 'Tidak semua bulan sama panjang. Lihat baris paling bawah.']], 'Lihat baris paling bawah, lalu cari angka yang paling kanan.'],
  ]);
  return {
    node: 'uk', kind: 'satuanKalender', prompt, visual: K(), answer: ans, choices: susun(ans, lain.map(([v, why]) => ({ v, why })), 4, { max: 40 }),
    hints: ['Kalender mencatat hari, minggu, dan bulan.', ing, prompt.includes('bulan?') ? 'Lihat lingkaran bulan. Hitung semuanya, termasuk yang bertanda tanya.' : 'Lihat kalender. Satu baris penuh adalah satu minggu.', 'Hitung pelan-pelan, jangan ada yang terlewat.', 'Contoh: satu hari penuh terdiri dari 24 jam. Sekarang coba soalmu.'],
    hintVisual: prompt.includes('bulan?') ? { type: 'bulan', dari: 0, ke: 11 } : K({ baris: true }),
  };
}

// ---------- Putaran ----------
const NAMA_PUTAR = ['', 'Seperempat putaran', 'Setengah putaran', 'Tiga perempat putaran', 'Satu putaran penuh'];
const SEKITAR = ['pohon', 'rumah', 'sepeda', 'bola', 'kucing', 'payung'];
function genPutaran(): Soal {
  const r = Math.random();
  if (r < 0.32) {
    const besar = pick([1, 1, 2, 2, 3, 4]), dari = ri(0, 3), arah = pick<1 | -1>([1, -1]), w = ['', 'Itu hanya sampai seperempat jalan.', 'Setengah putaran membuat panah menunjuk ke arah sebaliknya.', 'Ikuti garis lengkungnya. Tiga perempat berarti melewati tiga bagian.', 'Satu putaran penuh berarti kembali ke tempat semula.'];
    return {
      node: 'gp', kind: 'besarPutar', prompt: 'Panah berputar mengikuti garis lengkung. Seberapa jauh putarannya?', visual: { type: 'putaran', dari, besar, arah }, answer: besar,
      choices: susunP({ v: besar, label: NAMA_PUTAR[besar], why: null }, shuffle([1, 2, 3, 4].filter((x) => x !== besar)).map((x) => ({ v: x, label: NAMA_PUTAR[x], why: w[x] }))),
      hints: ['Kita mengukur seberapa jauh panah berputar.', 'Bayangkan lingkaran itu dibagi menjadi empat bagian yang sama besar.', 'Lihat lingkaran yang sudah dibagi empat.', 'Hitung berapa bagian yang dilewati garis lengkung. Satu bagian dari empat disebut apa?', 'Contoh: jarum panjang jam dari angka 12 sampai angka 12 lagi berputar 4 dari 4 bagian. Sekarang coba soalmu.'],
      hintVisual: { type: 'putaran', dari, besar, arah, bagi: true },
    };
  }
  if (r < 0.5) {
    const besar = pick([1, 2, 3]), dari = ri(0, 3), arah = pick<1 | -1>([1, -1]);
    return {
      node: 'gp', kind: 'arahPutar', prompt: 'Panah ini berputar ke arah mana?', visual: { type: 'putaran', dari, besar, arah }, answer: arah === 1 ? 'searah' : 'berlawanan',
      choices: [{ v: 'searah', label: 'Searah jarum jam', why: arah === 1 ? null : 'Jarum jam bergerak dari 12 ke 1, ke 2, ke 3. Panah ini sebaliknya.' }, { v: 'berlawanan', label: 'Berlawanan arah jarum jam', why: arah === 1 ? 'Jarum jam bergerak dari 12 ke 1, ke 2, ke 3. Panah ini sama.' : null }],
      hints: ['Kita membandingkan putaran panah dengan putaran jarum jam.', 'Jarum jam bergerak dari angka 12 ke angka 1, ke 2, lalu ke 3.', 'Lihat panah yang benar-benar berputar seperti jarum jam ini. Samakah arahnya?', 'Telusuri garis lengkung dengan jari, mulai dari panah yang pucat. Jarimu bergerak seperti jarum jam atau kebalikannya?', 'Contoh: kipas yang bergerak dari atas ke kanan lalu ke bawah berputar seperti jarum jam. Sekarang coba soalmu.'],
      hintVisual: { type: 'putaran', dari: 0, besar: 1, arah: 1, bagi: true },
    };
  }
  if (r < 0.65) {
    // Bangun yang tampak sama setelah diputar: [bangun, nama, tampak sama setelah seperempat, setelah setengah].
    const [s, nama, p1, p2] = pick<[string, string, boolean, boolean]>([['persegi', 'Persegi', true, true], ['persegiPanjang', 'Persegi panjang', false, true], ['persegiPanjang', 'Persegi panjang', false, true], ['lingkaran', 'Lingkaran', true, true], ['segitiga', 'Segitiga', false, false]]), besar = pick([1, 2]), sama = besar === 1 ? p1 : p2, c = pick(['merah', 'biru', 'hijau']);
    return {
      node: 'gp', kind: 'tampakSama', prompt: nama + ' ini diputar ' + NAMA_PUTAR[besar].toLowerCase() + '. Apakah tampak sama seperti semula?', visual: { type: 'bangun', s, rot: 0, c }, answer: sama ? 'ya' : 'tidak',
      choices: [{ v: 'ya', label: 'Ya, tampak sama', why: sama ? null : 'Bandingkan sebelum dan sesudah diputar. Letak sisi atau sudutnya berubah.' }, { v: 'tidak', label: 'Tidak, tampak berbeda', why: sama ? 'Bandingkan sebelum dan sesudah diputar. Sisi dan sudutnya kembali ke tempat yang sama.' : null }],
      hints: ['Bangunnya diputar di tempat, tidak diubah ukurannya.', 'Bayangkan kamu menutup mata, lalu seseorang memutar bangun itu. Apakah kamu bisa tahu?', 'Lihat bangun ini setelah diputar.', 'Perhatikan bagian atasnya. Sebelum dan sesudah diputar, apakah bentuknya sama?', 'Contoh: bintang laut dengan lima lengan tampak berbeda setelah diputar setengah putaran, karena lengannya menunjuk ke bawah. Sekarang coba soalmu.'],
      hintVisual: { type: 'bangun', s, rot: besar * 90, c },
    };
  }
  if (r < 0.86) {
    const benda = shuffle(SEKITAR).slice(0, 4), hadap = ri(0, 3), besar = pick([1, 1, 2, 4]), arah = pick<1 | -1>([1, -1]), i = (hadap + arah * besar + 8) % 4, ans = benda[i];
    const C = (v: string, why: string | null): Calon => ({ v, label: besar1(v), why }), tutup = besar === 2 || besar === 4 ? '' : arah === 1 ? ' searah jarum jam' : ' berlawanan arah jarum jam';
    const cands = benda.filter((x) => x !== ans).map((x) => C(x, x === benda[hadap] ? 'Itu arah semula. Setelah berputar, arahnya berubah.' : besar === 1 && x === benda[(hadap - arah + 4) % 4] ? 'Itu kalau berputar ke arah sebaliknya.' : besar === 1 ? 'Itu setengah putaran. Putarannya hanya seperempat.' : besar === 2 ? 'Itu baru seperempat putaran.' : 'Satu putaran penuh kembali ke arah semula.'));
    return {
      node: 'gp', kind: 'hadapPutar', prompt: 'Raka menghadap ' + benda[hadap] + '. Ia berputar ' + NAMA_PUTAR[besar].toLowerCase() + tutup + '. Sekarang ia menghadap apa?', visual: { type: 'sekitar', benda, hadap }, answer: ans,
      choices: susunP(C(ans, null), cands),
      hints: ['Raka berdiri di tengah dan berputar di tempat.', ['', 'Seperempat putaran berarti pindah ke benda di sebelahnya.', 'Setengah putaran berarti menghadap ke arah sebaliknya.', '', 'Satu putaran penuh berarti berputar sampai kembali.'][besar], 'Lihat garis lengkung putarannya.', 'Berdirilah dan coba sendiri. Berputarlah ' + NAMA_PUTAR[besar].toLowerCase() + tutup + '.', 'Contoh: kalau kamu menghadap pintu lalu berputar setengah putaran, pintu itu ada di belakangmu. Sekarang coba soalmu.'],
      hintVisual: { type: 'sekitar', benda, hadap, besar, arah },
    };
  }
  const S = (derajat: number, siku = false): Visual => ({ type: 'sudut1', derajat, siku });
  if (Math.random() < 0.5) {
    const d = pick([30, 45, 90, 90, 130, 150]), ans = d === 90 ? 'sama' : d < 90 ? 'kecil' : 'besar';
    const L: Record<string, string> = { sama: 'Sama besar', kecil: 'Lebih kecil', besar: 'Lebih besar' };
    return {
      node: 'gp', kind: 'bandingSiku', prompt: 'Bandingkan sudut ini dengan seperempat putaran.', visual: S(d), answer: ans,
      choices: susunP({ v: ans, label: L[ans], why: null }, ['kecil', 'sama', 'besar'].filter((x) => x !== ans).map((x) => ({ v: x, label: L[x], why: x === 'sama' ? 'Seperempat putaran membentuk pojok tegak seperti pojok buku.' : x === 'kecil' ? 'Lebih kecil berarti lebih sempit dari pojok buku.' : 'Lebih besar berarti lebih lebar dari pojok buku.' }))),
      hints: ['Seperempat putaran membentuk pojok tegak seperti pojok buku.', 'Bayangkan pojok buku diletakkan di titik sudutnya. Apakah pas?', 'Lihat pojok buku ini. Bandingkan bukaannya.', 'Kalau pojok buku menutupi seluruh bukaan dan masih lebih, sudutnya sempit. Kalau bukaannya masih terlihat, sudutnya lebar.', 'Contoh: pojok pintu dan pojok kertas membentuk seperempat putaran. Sekarang coba soalmu.'],
      hintVisual: S(90, true),
    };
  }
  return {
    node: 'gp', kind: 'cariSiku', prompt: 'Mana yang membentuk seperempat putaran, seperti pojok buku?', visual: null, answer: 'siku',
    choices: susunP({ v: 'siku', label: 'Pojok tegak', why: null, gambar: S(90) }, shuffle([
      { v: 'sempit', label: 'Bukaan sempit', why: 'Terlalu sempit. Pojok buku lebih lebar dari ini.', gambar: S(pick([30, 45, 50])) },
      { v: 'lebar', label: 'Bukaan lebar', why: 'Terlalu lebar. Pojok buku lebih sempit dari ini.', gambar: S(pick([125, 140, 150])) },
      { v: 'lurus', label: 'Garis lurus', why: 'Garis lurus terbentuk dari setengah putaran.', gambar: S(180) },
    ])),
    hints: ['Seperempat putaran membentuk sudut yang disebut sudut siku-siku.', 'Ambil buku atau kertas. Perhatikan pojoknya.', 'Lihat pojok ini. Kotak kecil menandai sudut siku-siku.', 'Coret yang terlalu sempit, lalu coret yang terlalu lebar.', 'Contoh: pada pukul 3 tepat, kedua jarum jam membentuk sudut siku-siku. Sekarang coba soalmu.'],
    hintVisual: S(90, true),
  };
}

const N = (id: NodeId, zona: InfoNode['zona'], title: string, short: string, gen: () => Soal, bonus: boolean, cp: string, bisa: string, rumah: string): InfoNode => ({ id, zona, title, short, gen, ...(bonus ? { bonus } : {}), cp, bisa, rumah });
export const NODES1B: InfoNode[] = [
  N('nu', 'bilangan', 'Urutan dalam antrean', 'Urutan', genUrutan, true, 'Bilangan urutan, pengayaan', 'Menyebutkan urutan seseorang dalam antrean, dari depan maupun dari belakang', 'Saat antre atau naik tangga, tanyakan: kita di urutan atau anak tangga ke berapa? Berapa orang di depan kita?'),
  N('nt', 'bilangan', 'Menaksir', 'Taksir', genTaksir, true, 'Menaksir banyak benda dan puluhan terdekat, pengayaan', 'Menebak banyak benda dengan alasan, dan memilih puluhan yang paling dekat', 'Ambil segenggam kacang. Setiap orang menaksir banyaknya, lalu hitung per 10. Siapa yang paling dekat?'),
  N('np', 'bilangan', 'Pasangan 10, 20, dan 100', 'Pasangan', genPasangan, true, 'Pasangan bilangan dan penjumlahan puluhan sampai 100, pengayaan', 'Menemukan pasangan yang menggenapkan 10, 20, atau 100, dan menambah puluhan', 'Main kartu 1 sampai 9: bergantian mencari dua kartu yang jumlahnya 10.'),
  N('ng', 'bilangan', 'Ganjil, genap, dan dobel', 'Genap', genGanjilGenap, true, 'Bilangan ganjil dan genap, pengayaan', 'Membedakan ganjil dan genap dengan memasangkan, lalu menghitung dobelnya', 'Lihat nomor rumah di jalan. Sisi kiri ganjil atau genap? Lalu hitung dobel dari umur anak.'),
  N('nh', 'bilangan', 'Setengah dan seperempat', 'Setengah', genSetengah, false, 'CP fase A Bilangan: pecahan setengah dan seperempat sebagai bagian dari keseluruhan', 'Membagi benda atau kumpulan benda sama banyak menjadi setengah dan seperempat', 'Potong roti menjadi dua, lalu menjadi empat sama besar. Minta anak menunjuk setengah dan seperempatnya.'),
  N('uk', 'ukur', 'Kalender', 'Kalender', genKalender, true, 'Membaca kalender dan urutan bulan, pengayaan', 'Mencari hari dan tanggal di kalender, dan menyebut bulan sesudah atau sebelumnya', 'Tandai ulang tahun keluarga di kalender. Tanyakan: jatuh pada hari apa, dan berapa minggu lagi?'),
  N('gp', 'geo', 'Putaran', 'Putaran', genPutaran, true, 'Putaran dan sudut siku-siku, pengayaan', 'Menjelaskan putaran seperempat, setengah, dan penuh beserta arahnya', 'Main robot: "putar seperempat ke kanan, maju dua langkah, putar setengah." Bergantian memberi perintah.'),
];
