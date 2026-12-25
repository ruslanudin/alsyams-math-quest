/* Kampung Nusantara: dunia milik anak yang tumbuh dari level yang dikuasai.
   Besarnya selalu dihitung dari kemajuan yang sudah ada, jadi kampung tidak bisa menyusut dan tidak perlu data baru.
   Yang disimpan hanya pilihan anak (nama kapal, warna layar) dan tahap yang sudah pernah dilihat. */
import { ZONA, type NodeId } from './engine.ts';
import { kuasai, misiSelesai, pulauAwal, terbuka, zonaTerbuka, type State } from './store.ts';

export type Elemen = 'bilangan' | 'aljabar' | 'ukur' | 'geo' | 'data';
/** Banyak level yang dikuasai di satu bidang untuk mencapai tahap 1 sampai 6. */
export const AMBANG = [1, 3, 6, 10, 15, 20];
export const TAHAP_AKHIR = AMBANG.length;

export interface Bagian {
  id: Elemen; nama: string; bidang: string; warga: string;
  /** Nama setiap tahap, mulai dari 0 (lahan kosong). */
  tahap: string[];
  /** Kata warga saat tahap itu tercapai, mulai dari 0. Setiap cerita memakai bidang matematikanya. */
  cerita: string[];
  /** Kartu pengetahuan tentang Nusantara, terbuka mulai tahap 3. */
  tahu: { judul: string; isi: string };
}
export const BAGIAN: Bagian[] = [
  { id: 'bilangan', nama: 'Warung', bidang: 'Bilangan', warga: 'Bu Sari',
    tahap: ['Lahan warung', 'Lapak tikar', 'Lapak beratap', 'Warung kayu', 'Warung genting', 'Warung dan gerobak', 'Toko kampung'],
    cerita: ['Aku ingin membuka warung di sini. Kalau kamu pandai berhitung, bantu aku mulai, ya?',
      'Tikar sudah digelar! Pagi ini aku menghitung pisang satu per satu, dan jumlahnya pas.',
      'Sekarang ada atapnya. Telur kususun sepuluh-sepuluh supaya cepat dihitung.',
      'Warungku sudah berdinding kayu. Setiap rak punya angka, jadi mudah mencari barang.',
      'Atapnya sudah genting. Uang kembalian pembeli tidak pernah salah lagi.',
      'Gerobak baru! Setengah kue untuk warung, setengah lagi untuk keliling kampung.',
      'Dari selembar tikar jadi toko kampung. Semua hitungannya kamu yang ajari.'],
    tahu: { judul: 'Congklak', isi: 'Papan congklak biasanya punya 16 lubang: 7 lubang kecil di setiap sisi dan 2 lubang besar. Kalau setiap lubang kecil diisi 7 biji, semuanya 14 × 7 = 98 biji.' } },
  { id: 'ukur', nama: 'Kapal', bidang: 'Pengukuran', warga: 'Pak Baso',
    tahap: ['Tumpukan kayu', 'Sampan', 'Sampan berlayar', 'Kapal satu tiang', 'Kapal dua tiang', 'Kapal pinisi', 'Pinisi kebanggaan'],
    cerita: ['Kayunya sudah ada, tapi belum ada yang mengukur. Mau jadi juru ukurku?',
      'Sampan pertama kita! Panjangnya tepat tiga depa, sesuai ukuranmu.',
      'Layarnya sudah terpasang. Kita mengukur tiangnya dua kali sebelum memotong kayu.',
      'Lambungnya lebih besar. Kamu menghitung berapa peti yang muat, dan ternyata pas.',
      'Dua tiang berdiri tegak. Jarak keduanya kita ukur dari haluan.',
      'Semua layar terkembang. Ini sudah pinisi sungguhan!',
      'Pinisi ini siap keliling Nusantara. Juru ukurnya kamu.'],
    tahu: { judul: 'Pinisi', isi: 'Pinisi dibuat oleh para pembuat kapal di Sulawesi Selatan, terutama di Bulukumba. Seni membuat kapal ini diakui UNESCO sebagai warisan budaya takbenda pada 2017.' } },
  { id: 'geo', nama: 'Rumah', bidang: 'Geometri', warga: 'Mak Upik',
    tahap: ['Batu pertama', 'Rangka tiang', 'Rumah bambu', 'Rumah panggung', 'Atap gonjong', 'Rumah dan balai', 'Rumah gadang'],
    cerita: ['Baru ada empat batu di sudutnya. Bentuk apa yang cocok untuk lantainya?',
      'Tiangnya sudah berdiri. Keempat sudutnya siku-siku, jadi tidak miring.',
      'Dindingnya dari anyaman bambu. Coba lihat, anyamannya penuh segi empat kecil.',
      'Rumahnya sudah punya tangga dan jendela. Sisi kiri dan kanannya simetris.',
      'Atapnya melengkung ke atas seperti tanduk. Lengkung kiri dan kanan sama persis.',
      'Sekarang ada balai untuk berkumpul. Atapnya limas dengan empat segitiga.',
      'Ukiran dindingnya selesai. Pola segitiga dan belah ketupatnya kamu yang rancang.'],
    tahu: { judul: 'Rumah panggung', isi: 'Banyak rumah adat Nusantara lantainya diangkat dengan tiang. Penghuninya jadi lebih aman dari banjir dan binatang, dan kolongnya bisa dipakai untuk menyimpan barang.' } },
  { id: 'aljabar', nama: 'Sawah', bidang: 'Aljabar', warga: 'Pak Wayan',
    tahap: ['Bukit rumput', 'Satu petak sawah', 'Dua teras', 'Tiga teras', 'Empat teras', 'Sawah dan saung', 'Sawah menguning'],
    cerita: ['Bukit ini cocok untuk sawah. Kita perlu pola supaya airnya mengalir rapi.',
      'Petak pertama sudah hijau. Bibitnya ditanam berselang-seling dengan jarak yang sama.',
      'Dua teras! Teras kedua dua langkah lebih tinggi daripada yang pertama.',
      'Tiga teras. Kamu sudah tahu aturannya: setiap teras naik dua langkah.',
      'Air dibagi sama ke empat teras. Yang masuk harus sama dengan yang keluar.',
      'Saungnya jadi tempat istirahat. Dari sini polanya kelihatan jelas.',
      'Padinya menguning! Tebakanmu tentang banyaknya panen hampir tepat.'],
    tahu: { judul: 'Subak', isi: 'Di Bali, petani mengatur pembagian air sawah bersama-sama lewat subak. Lanskap subak masuk daftar Warisan Dunia UNESCO pada 2012.' } },
  { id: 'data', nama: 'Mercusuar', bidang: 'Data dan Peluang', warga: 'Kak Mei',
    tahap: ['Batu karang', 'Pos pantau', 'Menara pendek', 'Menara sedang', 'Mercusuar', 'Stasiun cuaca', 'Mercusuar bintang'],
    cerita: ['Dari karang ini aku ingin mencatat cuaca. Bantu aku membaca datanya, ya?',
      'Pos pantau berdiri. Setiap kapal yang lewat kucatat dengan turus.',
      'Menaranya mulai naik. Catatan seminggu sudah jadi diagram batang.',
      'Dari sini aku melihat lebih jauh. Paling banyak kapal lewat pada pagi hari.',
      'Lampunya menyala! Nelayan pulang dengan aman malam ini.',
      'Alat cuaca terpasang. Awan gelap artinya hujan lebih mungkin turun, tapi belum pasti.',
      'Malam ini kita mencatat bintang. Datamu membuat ramalanku makin sering tepat.'],
    tahu: { judul: 'Bintang Waluku', isi: 'Petani Jawa dulu memakai rasi bintang Waluku, yang juga dikenal sebagai Orion, sebagai penanda musim tanam. Mereka mengamati, mencatat, lalu menemukan polanya.' } },
];
export const bagian = (id: string) => BAGIAN.find((b) => b.id === id);

const LEVEL = Object.fromEntries(BAGIAN.map((b) => [b.id, ZONA.filter((z) => z.elemen === b.id).flatMap((z) => z.seq)])) as Record<Elemen, NodeId[]>;
/** Hanya level yang dimainkan sampai minimal 2 bintang. Level yang lulus lewat uji awal tidak dihitung,
    supaya anak kelas atas pun mulai dari pulau kosong dan melihat kampungnya tumbuh. */
const dimainkan = (S: State, n: NodeId) => (S.nodes[n]?.bintang ?? 0) >= 2;
export const jumlahKuasai = (S: State, id: Elemen) => LEVEL[id].filter((n) => dimainkan(S, n)).length;
/** Level berikutnya untuk menumbuhkan satu bagian: mulai dari pulau anak, lalu level lama yang belum pernah dimainkan. */
export function levelUntuk(S: State, id: Elemen): NodeId | null {
  const awal = pulauAwal(S), zs = ZONA.filter((z) => z.elemen === id && zonaTerbuka(S, z));
  const urut = [...zs.filter((z) => z.pulau >= awal), ...zs.filter((z) => z.pulau < awal).reverse()].flatMap((z) => z.seq).filter((n) => terbuka(S, n) && !dimainkan(S, n));
  return urut.find((n) => !kuasai(S, n)) ?? urut[0] ?? null;
}
export const tahapDari = (n: number) => AMBANG.filter((a) => n >= a).length;
export type Tahap = Record<Elemen, number>;
export const tahapKampung = (S: State): Tahap => Object.fromEntries(BAGIAN.map((b) => [b.id, tahapDari(jumlahKuasai(S, b.id))])) as Tahap;
/** Berapa level lagi sampai tahap berikutnya, atau null kalau sudah tahap akhir. */
export const kurangBerapa = (S: State, id: Elemen) => { const n = jumlahKuasai(S, id), a = AMBANG.find((x) => x > n); return a ? a - n : null; };
/** Misi proyek yang selesai menambah satu hiasan. */
export const HIASAN = ['Gerobak kue Warung Mini', 'Umbul-umbul Pesta Kelas', 'Taman bunga sekolah', 'Peti harta karun', 'Menara sinyal', 'Pos pemadam'];
export const hiasanKampung = (S: State) => HIASAN.map((_, i) => misiSelesai(S, i + 1));

/** Bagian yang tumbuh sejak terakhir dilihat di kampung. */
export const baruTumbuh = (S: State): Elemen[] => { const t = tahapKampung(S), l = S.kampung?.lihat ?? {}; return BAGIAN.filter((b) => t[b.id] > (l[b.id] ?? 0)).map((b) => b.id); };
export function tandaiDilihat(S: State) { S.kampung = { ...(S.kampung ?? {}), lihat: tahapKampung(S) }; }

/** Nama kapal dari anak, dirapikan. */
export const rapikanNama = (s: string) => s.replace(/\s+/g, ' ').trim().slice(0, 18);
export const WARNA_LAYAR = [['#e8481f', 'Merah'], ['#0b7a96', 'Biru laut'], ['#2f9e57', 'Hijau'], ['#7b52c9', 'Ungu']] as const;
export const warnaLayar = (S: State) => (WARNA_LAYAR[S.kampung?.layar ?? 0] ?? WARNA_LAYAR[0])[0];
