/* Isi halaman awal: soal di layar pertama, contoh Detektif Kesalahan, misi, dan pilihan tiga jalur.
   Berkas ini sengaja tidak mengimpor mesin soal, supaya halaman awal tetap ringan. Dijaga oleh tests/awal.test.ts.
   Pecahan ditulis {a/b}, lalu disusun atas-bawah oleh komponennya. */

export type Pulau3D = 'papua' | 'sumatra' | 'bali' | 'maluku' | 'jawa' | 'kalimantan';
/** Gambar 3D untuk pulau 1 sampai 6, urut seperti TEMPAT di tempat.ts. */
export const DUNIA: { g: Pulau3D }[] = [{ g: 'papua' }, { g: 'sumatra' }, { g: 'bali' }, { g: 'maluku' }, { g: 'jawa' }, { g: 'kalimantan' }];
/** `alasan` hanya ada pada jawaban yang keliru. */
export interface SoalAwal { pulau: number; tanya: string; jawab: { t: string; alasan?: string }[]; benar: string; alt: string }
/** Satu soal per kelas. Setiap soal menanyakan sesuatu yang benar-benar terlihat di gambar pulaunya. Kalau gambarnya diganti, soalnya ikut diperiksa. */
export const SOAL_AWAL: Record<number, SoalAwal> = {
  1: { pulau: 1, tanya: 'Ada 5 ubi ungu di tikar dan 3 ubi jingga di papan rakit. Berapa semuanya?', benar: '5 ditambah 3 sama dengan 8.', alt: 'Pulau Papua dengan rumah honai, pegunungan salju, dan cenderawasih. Di lautnya ada rakit berisi 5 ubi ungu di tikar dan 3 ubi jingga',
    jawab: [{ t: '7', alasan: 'Hampir. Hitung maju tiga langkah dari 5: 6, 7, lalu …' }, { t: '8' }, { t: '2', alasan: 'Itu selisihnya. Di sini ubinya digabung.' }] },
  2: { pulau: 1, tanya: 'Di rakit ada 2 ikat kayu dan 4 batang lepas. Setiap ikat berisi 10 batang. Berapa batang semuanya?', benar: '2 puluhan dan 4 satuan, jadi 24.', alt: 'Pulau Papua dengan rumah honai. Di lautnya ada rakit berisi 2 ikat kayu, masing-masing 10 batang, dan 4 batang lepas',
    jawab: [{ t: '6', alasan: 'Itu 2 + 4. Ingat, setiap ikat berisi 10 batang.' }, { t: '42', alasan: 'Terbalik. Yang puluhan adalah ikatannya, ada 2.' }, { t: '24' }] },
  3: { pulau: 2, tanya: 'Keramba ikan di laut Sumatra punya 3 baris. Setiap baris berisi 5 kotak. Berapa kotak semuanya?', benar: '3 baris isi 5, jadi 3 × 5 = 15.', alt: 'Pulau Sumatra dengan Rumah Gadang dan Danau Toba. Di lautnya ada keramba ikan dengan 3 baris, setiap baris 5 kotak',
    jawab: [{ t: '8', alasan: 'Itu 3 + 5. Di sini ada 3 baris yang isinya 5.' }, { t: '15' }, { t: '10', alasan: 'Baru dua baris. Masih ada satu baris lagi.' }] },
  4: { pulau: 2, tanya: 'Keramba di laut punya 15 kotak. Tiga nelayan memakainya sama banyak. Berapa kotak untuk setiap nelayan?', benar: '15 dibagi 3 sama dengan 5.', alt: 'Pulau Sumatra dengan Rumah Gadang. Di lautnya ada keramba ikan berisi 15 kotak',
    jawab: [{ t: '5' }, { t: '12', alasan: 'Itu 15 − 3. Kita membagi rata, bukan mengurangi.' }, { t: '3', alasan: 'Itu banyak nelayannya. Kita mencari kotak untuk setiap nelayan.' }] },
  5: { pulau: 3, tanya: 'Air subak mengalir {1/2} bagian ke sawah kuning di kiri dan {1/4} bagian ke sawah hijau di tengah. Berapa bagian untuk kedua sawah itu?', benar: '{1/2} sama dengan {2/4}. Ditambah {1/4} jadi {3/4}. Sisanya untuk sawah di kanan.', alt: 'Pulau Bali dengan gunung api, lumbung padi, sawah bertingkat, dan empat aliran air: dua ke sawah kuning di kiri, satu ke sawah tengah, satu ke sawah kanan',
    jawab: [{ t: '{2/6}', alasan: 'Itu menjumlahkan atas dan bawah. Ukuran bagiannya harus sama dulu.' }, { t: '{3/4}' }, { t: '{2/4}', alasan: 'Hampir. {1/2} sama dengan {2/4}, lalu masih ditambah {1/4}.' }] },
  6: { pulau: 3, tanya: 'Sawah kuning di kiri mendapat {1/2} bagian air, sawah di kanan {1/4} bagian. Berapa rasio air sawah kiri terhadap sawah kanan?', benar: '{1/2} sama dengan {2/4}, jadi 2 bagian banding 1 bagian, 2 : 1.', alt: 'Pulau Bali dengan gunung api, lumbung padi, sawah bertingkat, dan empat aliran air: dua ke sawah kuning di kiri, satu ke sawah tengah, satu ke sawah kanan',
    jawab: [{ t: '2 : 4', alasan: 'Itu membandingkan penyebutnya. Samakan dulu ukuran bagiannya.' }, { t: '1 : 2', alasan: 'Urutannya terbalik. Sawah kiri disebut dulu.' }, { t: '2 : 1' }] },
  7: { pulau: 4, tanya: 'Penyelam ada di angka −2, lalu naik 5 angka. Di angka berapa ia sekarang?', benar: 'Dari −2 naik lima langkah: −1, 0, 1, 2, 3.', alt: 'Kepulauan Maluku dengan gunung api, perahu, dan tiang angka dari −3 sampai 3 yang masuk ke laut. Penyelam berada di −2',
    jawab: [{ t: '7', alasan: 'Itu 2 + 5. Ia mulai dari −2, jadi melewati 0 dulu.' }, { t: '3' }, { t: '−7', alasan: 'Naik berarti makin ke atas, bukan makin ke bawah.' }] },
  8: { pulau: 5, tanya: 'Garis merah melewati (0, 1), (2, 2), dan (4, 3). Kalau diteruskan sampai x = 6, berapa nilai y?', benar: 'Setiap x maju 2, y naik 1. Dari 3 menjadi 4.', alt: 'Pulau Jawa dan Madura dengan joglo, gunung api, kereta di jembatan, dan papan grafik berisi garis lurus dengan tiga titik kuning',
    jawab: [{ t: '5', alasan: 'Setiap x maju 2, y hanya naik 1.' }, { t: '4' }, { t: '3', alasan: 'Itu nilai y saat x = 4. Masih maju 2 lagi.' }] },
  9: { pulau: 6, tanya: 'Tiang merah putih tingginya 4 ruas. Kaki tangga kuning berjarak 3 ruas dari tiang. Berapa ruas panjang tangganya?', benar: '3² + 4² = 25, dan akar dari 25 adalah 5. Itulah teorema Pythagoras.', alt: 'Pulau Kalimantan dengan rumah betang, orang utan, dan pondok pantau. Tiangnya 4 ruas, jarak kaki tangganya 3 ruas, dan tangganya bersandar miring',
    jawab: [{ t: '7', alasan: 'Itu 3 + 4. Tangganya miring, jadi lebih pendek daripada berbelok.' }, { t: '25', alasan: 'Itu kuadrat panjangnya. Tinggal dicari akarnya.' }, { t: '5' }] },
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

/** Ruas setiap jalur di bawah petanya: [nama, mulai di pulau, sepanjang berapa pulau]. Pulau 7 sampai 9 masih rencana. */
export const RUAS_MERDEKA: [string, number, number][] = [['Fase A', 1, 1], ['Fase B', 2, 1], ['Fase C', 3, 1], ['Fase D', 4, 3], ['Fase E', 7, 1], ['Fase F', 8, 2]];
/** Level tambahan per pulau, dicocokkan dengan mesin soal di tests/awal.test.ts. */
const TAMBAHAN = [12, 14, 17, 15, 16, 16];
export const JUMLAH_TAMBAHAN = TAMBAHAN.reduce((a, b) => a + b, 0);
/** Tantangan per pulau di Jalur Gabungan, tanpa topik yang datang dua kali. */
const GABUNGAN = [8, 10, 12, 11, 16, 16];
export const JUMLAH_TANTANGAN = GABUNGAN.reduce((a, b) => a + b, 0);
export const RUAS_GABUNGAN: [string, number, number][] = [...GABUNGAN.map((n, i): [string, number, number] => ['+' + n + ' tantangan', i + 1, 1]), ['Segera', 7, 3]];
export const RUAS_DUNIA: [string, number, number][] = [...TAMBAHAN.map((n, i): [string, number, number] => ['+' + n + ' topik', i + 1, 1]), ['Segera', 7, 3]];
