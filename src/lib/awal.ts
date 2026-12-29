/* Isi halaman awal: soal di layar pertama, contoh Detektif Kesalahan, misi, dan peta dua jalur.
   Berkas ini sengaja tidak mengimpor mesin soal, supaya halaman awal tetap ringan. Dijaga oleh tests/awal.test.ts.
   Pecahan ditulis {a/b}, lalu disusun atas-bawah oleh komponennya. */

export type Pulau3D = 'warung' | 'kali' | 'benteng' | 'lembah' | 'gunung' | 'kota';
/** Gambar 3D dan warna dunia untuk pulau 1 sampai 6, urut. */
export const DUNIA: { g: Pulau3D; w: string }[] = [
  { g: 'warung', w: '#bdebf0' }, { g: 'kali', w: '#ffe08a' }, { g: 'benteng', w: '#ffcfb8' },
  { g: 'lembah', w: '#cdeebd' }, { g: 'gunung', w: '#ffc2c9' }, { g: 'kota', w: '#d9d0ff' },
];
/** `alasan` hanya ada pada jawaban yang keliru. */
export interface SoalAwal { pulau: number; tanya: string; jawab: { t: string; alasan?: string }[]; benar: string; alt: string }
/** Satu soal per kelas. Setiap soal menanyakan sesuatu yang benar-benar terlihat di gambar pulaunya. */
export const SOAL_AWAL: Record<number, SoalAwal> = {
  1: { pulau: 1, tanya: 'Ada 5 buah di meja warung dan 3 mangga di rumput. Berapa semuanya?', benar: '5 ditambah 3 sama dengan 8.', alt: 'Pulau dengan warung berisi 5 buah, 3 mangga di rumput, dan sempoa',
    jawab: [{ t: '7', alasan: 'Hampir. Hitung maju tiga langkah dari 5: 6, 7, lalu …' }, { t: '8' }, { t: '2', alasan: 'Itu selisihnya. Di sini buahnya digabung.' }] },
  2: { pulau: 1, tanya: 'Sempoa di kanan punya 3 baris. Setiap baris berisi 5 manik. Berapa manik semuanya?', benar: 'Lompat lima tiga kali: 5, 10, 15.', alt: 'Pulau dengan warung dan sempoa tiga baris, setiap baris lima manik',
    jawab: [{ t: '8', alasan: 'Itu 3 + 5. Coba lompat lima sebanyak tiga kali.' }, { t: '10', alasan: 'Baru dua baris. Masih ada satu baris lagi.' }, { t: '15' }] },
  3: { pulau: 2, tanya: 'Ada 6 pulau kecil. Setiap pulau punya 2 pohon. Berapa pohon semuanya?', benar: '6 kelompok isi 2, jadi 6 × 2 = 12.', alt: 'Enam pulau kecil yang tersambung jembatan, masing-masing dengan dua pohon',
    jawab: [{ t: '8', alasan: 'Itu 6 + 2. Di sini ada 6 kelompok yang isinya 2.' }, { t: '12' }, { t: '10', alasan: 'Kurang satu pulau. Coba hitung lagi kelompoknya.' }] },
  4: { pulau: 2, tanya: 'Semua pohon di gambar ada 12. Empat regu merawatnya sama banyak. Berapa pohon untuk setiap regu?', benar: '12 dibagi 4 sama dengan 3.', alt: 'Enam pulau kecil dengan dua belas pohon',
    jawab: [{ t: '3' }, { t: '8', alasan: 'Itu 12 − 4. Kita membagi rata, bukan mengurangi.' }, { t: '4', alasan: 'Itu banyak regunya. Kita mencari isi setiap regu.' }] },
  5: { pulau: 3, tanya: 'Atap benteng dipasang {1/2} bagian kuning dan {1/4} bagian merah. Berapa bagian yang sudah terpasang?', benar: '{1/2} sama dengan {2/4}. Ditambah {1/4} jadi {3/4}, persis seperti atapnya.', alt: 'Benteng dengan atap bundar yang terbagi empat: dua potong kuning, satu merah, satu belum terpasang',
    jawab: [{ t: '{2/6}', alasan: 'Itu menjumlahkan atas dan bawah. Ukuran potongannya harus sama dulu.' }, { t: '{3/4}' }, { t: '{2/4}', alasan: 'Hampir. {1/2} sama dengan {2/4}, lalu masih ditambah {1/4}.' }] },
  6: { pulau: 3, tanya: 'Dinding depan punya 3 bagian kuning dan 1 bagian putih. Berapa rasio kuning terhadap putih?', benar: 'Kuning 3 bagian, putih 1 bagian, jadi 3 : 1.', alt: 'Benteng dengan dinding depan empat bagian: tiga kuning dan satu putih',
    jawab: [{ t: '3 : 4', alasan: 'Itu kuning terhadap seluruh dinding. Yang diminta terhadap putih.' }, { t: '1 : 3', alasan: 'Urutannya terbalik. Kuning disebut dulu.' }, { t: '3 : 1' }] },
  7: { pulau: 4, tanya: 'Kapten Syams berdiri di anak tangga −2, lalu naik 5 anak tangga. Di angka berapa ia sekarang?', benar: 'Dari −2 naik lima langkah: −1, 0, 1, 2, 3.', alt: 'Lembah dengan air terjun dan tangga bernomor −3 sampai 3',
    jawab: [{ t: '7', alasan: 'Itu 2 + 5. Ia mulai dari −2, jadi melewati 0 dulu.' }, { t: '3' }, { t: '−7', alasan: 'Naik berarti ke arah kanan, bukan makin ke bawah.' }] },
  8: { pulau: 5, tanya: 'Garis merah melewati (0, 1), (2, 2), dan (4, 3). Kalau diteruskan sampai x = 6, berapa nilai y?', benar: 'Setiap x maju 2, y naik 1. Dari 3 menjadi 4.', alt: 'Gunung berapi dengan papan grafik garis lurus dan tiga titik kuning',
    jawab: [{ t: '5', alasan: 'Setiap x maju 2, y hanya naik 1.' }, { t: '4' }, { t: '3', alasan: 'Itu nilai y saat x = 4. Masih maju 2 lagi.' }] },
  9: { pulau: 6, tanya: 'Persegi kuning berisi 9 petak dan persegi biru 16 petak. Berapa petak persegi merah di sisi miringnya?', benar: '9 + 16 = 25. Itulah teorema Pythagoras.', alt: 'Kota dengan segitiga siku-siku besar dan persegi berpetak di ketiga sisinya: kuning 9, biru 16, dan merah',
    jawab: [{ t: '12', alasan: 'Itu 3 × 4. Coba jumlahkan luas kedua perseginya.' }, { t: '5', alasan: 'Itu panjang sisinya. Yang ditanya banyak petaknya.' }, { t: '25' }] },
};

/** Banyak jenis jebakan di src/lib/pola.ts. */
export const JUMLAH_JEBAKAN = 73;
/** Contoh kasus, bagian `nama` sama dengan nama jebakannya di pola.ts. `batang`: [tulisan, banyak bagian, yang diwarnai]. */
export interface Kasus { jawaban: string; nama: string; tipu: string; hindari: string; batang?: [string, number, number][]; titik?: [number[], number] }
export const KASUS: Kasus[] = [
  { jawaban: '{1/2} + {1/4} = {2/6}', nama: 'Jebakan Jumlah Penyebut', tipu: 'Jebakan ini menjumlahkan atas dengan atas dan bawah dengan bawah.', hindari: 'Samakan ukuran potongannya dulu. Setelah sama, jumlahkan hanya banyak potongannya.', batang: [['{2/6}', 6, 2], ['{1/2} + {1/4}', 4, 3]] },
  { jawaban: '3 + 4 × 2 = 14', nama: 'Jebakan Urutan Hitung', tipu: 'Jebakan ini menyuruhmu menghitung urut dari kiri.', hindari: 'Kerjakan kurung, lalu pangkat, lalu kali dan bagi, baru tambah dan kurang. Hasilnya 11.', titik: [[3, 4, 4], 11] },
  { jawaban: '{1/8} > {1/4}', nama: 'Jebakan Penyebut Besar', tipu: 'Jebakan ini bilang {1/8} lebih besar karena 8 lebih besar dari 4.', hindari: 'Bayangkan satu kue. Makin banyak yang berbagi, makin kecil potongannya.', batang: [['{1/8}', 8, 1], ['{1/4}', 4, 1]] },
];

export const MISI_AWAL = [
  { g: 'warung', n: 'Warung Mini', w: '#fff0c4', t: 'Menyusun harga, melayani tiga pembeli, dan menghitung kembalian.' },
  { g: 'pesta', n: 'Pesta Kelas', w: '#e6ddfb', t: 'Mengolah hasil survei camilan, lalu belanja sesuai uang kas.' },
  { g: 'taman', n: 'Taman Sekolah', w: '#d3f0d2', t: 'Merancang taman, menghitung luas, keliling, dan biayanya.' },
  { g: 'harta', n: 'Peta Harta Karun', w: '#fde3bd', t: 'Membaca koordinat dan skala untuk menemukan harta.' },
  { g: 'paket', n: 'Paket Data Termurah', w: '#ffdccf', t: 'Membandingkan dua grafik, lalu memberi saran ke keluarga.' },
  { g: 'pemadam', n: 'Tangga Pemadam', w: '#f8d3df', t: 'Menghitung jarak ke jendela, memilih tangga, dan memeriksa isi tangki.' },
] as const;

/** Ruas jalur di bawah peta: [nama, mulai di pulau, sepanjang berapa pulau]. Pulau 7 sampai 9 masih rencana. */
export const RUAS_MERDEKA: [string, number, number][] = [['Fase A', 1, 1], ['Fase B', 2, 1], ['Fase C', 3, 1], ['Fase D', 4, 3], ['Fase E', 7, 1], ['Fase F', 8, 2]];
/** Level tambahan per pulau, dicocokkan dengan mesin soal di tests/awal.test.ts. */
const TAMBAHAN = [12, 14, 17, 15, 16, 16];
export const JUMLAH_TAMBAHAN = TAMBAHAN.reduce((a, b) => a + b, 0);
/** Tantangan per pulau di Jalur Gabungan, tanpa topik yang datang dua kali. */
const GABUNGAN = [8, 10, 12, 11, 16, 16];
export const JUMLAH_TANTANGAN = GABUNGAN.reduce((a, b) => a + b, 0);
export const RUAS_GABUNGAN: [string, number, number][] = [...GABUNGAN.map((n, i): [string, number, number] => ['+' + n + ' tantangan', i + 1, 1]), ['SMA', 7, 3]];
export const RUAS_DUNIA: [string, number, number][] = [...TAMBAHAN.map((n, i): [string, number, number] => ['+' + n + ' topik', i + 1, 1]), ['SMA', 7, 3]];
