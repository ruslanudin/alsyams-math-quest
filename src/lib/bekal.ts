/* Bekal Kapten: dua menit sebelum level. Coba dulu, awas jebakan, lalu pakai di rumah.
   Semua cerita, gambar, dan soalnya ditulis untuk aplikasi ini. Pecahan di dalam teks ditulis {1/2}. */
import type { NodeId } from './engine.ts';

export type Pecahan = [number, number];
export interface Bekal {
  /** Anak memotong jembatan sampai ujung kedua papan jatuh tepat di garis potong. */
  coba: { cerita: string; ronde: { papan: [Pecahan, Pecahan]; ajak: string }[]; maks: number; kunci: string };
  /** `pola` adalah jebakan yang sama di Detektif Kesalahan. */
  jebak: { pola: string; kata: string; batang: { nama: string; isi: Pecahan[]; palsu?: boolean }[]; tanya: string; pilih: { t: string; benar?: boolean; balas: string }[]; trik: string };
  /** Anak menebak tinggi air, lalu menuangnya. */
  rumah: { ajak: string; isi: Pecahan[]; hasil: string; langkah: string[]; ortu: string };
}

export const BEKAL: Partial<Record<NodeId, Bekal>> = {
  b36: {
    coba: {
      cerita: 'Jembatan ke benteng putus. Kapten menyambungnya dengan dua papan.',
      ronde: [
        { papan: [[1, 2], [1, 3]], ajak: 'Papan jingga {1/2} jembatan, papan biru {1/3} jembatan. Geser gergajinya sampai ujung kedua papan tepat di garis potong.' },
        { papan: [[1, 4], [2, 3]], ajak: 'Papan baru: {1/4} dan {2/3} jembatan. Potongan sebanyak apa yang pas untuk keduanya?' },
      ],
      maks: 12,
      kunci: 'Kamu baru saja menyamakan penyebut. Potongannya dibuat sama besar dulu, baru banyaknya dijumlahkan.',
    },
    jebak: {
      pola: 'jumlahpenyebut',
      kata: 'Ada jebakan berbisik: {1/2} + {1/3} = {2/5}. Atas ditambah atas, bawah ditambah bawah.',
      batang: [{ nama: 'Papan jingga', isi: [[1, 2]] }, { nama: 'Kedua papan', isi: [[1, 2], [1, 3]] }, { nama: 'Kata jebakan', isi: [[2, 5]], palsu: true }],
      tanya: 'Tanpa menghitung, bagaimana kamu tahu bisikan itu pasti keliru?',
      pilih: [
        { t: '{2/5} lebih pendek dari papan jingga saja', benar: true, balas: 'Tepat! Setelah ditambah papan biru, jembatannya tidak mungkin jadi lebih pendek.' },
        { t: '{2/5} lebih panjang dari seluruh jembatan', balas: 'Lihat batang paling bawah. {2/5} belum sampai setengah jembatan.' },
        { t: 'Angka 5 tidak boleh menjadi penyebut', balas: 'Boleh. Kue yang dipotong 5 punya potongan {1/5}. Coba bandingkan panjang batangnya.' },
      ],
      trik: 'Bandingkan hasilmu dengan bilangan pertamanya. Kalau ditambah, hasilnya harus lebih besar.',
    },
    rumah: {
      ajak: 'Gelas diisi {1/2} gelas air, lalu ditambah {1/4} gelas lagi. Geser karet gelangnya ke tempat permukaan air nanti berhenti.',
      isi: [[1, 2], [1, 4]],
      hasil: '{1/2} sama dengan {2/4}. Ditambah {1/4} menjadi {3/4} gelas.',
      langkah: ['Siapkan gelas bening yang lurus, air, dan karet gelang.', 'Pasang karet di tempat tebakanmu, lalu tuang {1/2} gelas dan {1/4} gelas.', 'Coba lagi dengan {1/3} dan {1/2} gelas. Kali ini potongannya harus dibuat seberapa kecil?'],
      ortu: 'Untuk orang tua: biarkan anak menebak dulu. Lalu tanya, "Kenapa bukan dua per enam?"',
    },
  },
};

/** Apakah pecahan ini jatuh tepat di garis bila jembatan dipotong n bagian? */
export const pas = (n: number, [a, b]: Pecahan) => (n * a) % b === 0;
export const potong = (n: number, [a, b]: Pecahan) => (n * a) / b;
/** Balasan untuk jumlah potongan yang diketik anak. Null berarti benar. */
export function balasPotong(n: number, papan: [Pecahan, Pecahan], jawab: number): string | null {
  const [a, b] = papan.map((p) => potong(n, p));
  if (jawab === a + b) return null;
  if (jawab === papan[0][0] + papan[1][0]) return 'Itu pembilang di papannya, sebelum dipotong. Hitung potongan yang tertutup papan.';
  if (jawab === n) return 'Itu banyak potongan satu jembatan penuh. Hitung yang tertutup papan saja.';
  if (jawab === a || jawab === b) return 'Itu baru satu papan. Masih ada papan satunya.';
  return 'Hitung satu per satu: potongan jingga dulu, lalu lanjutkan ke potongan biru.';
}
/** Tebakan tinggi air: selisihnya dibandingkan dengan tinggi sebenarnya, dalam persen gelas. */
export function balasTebak(tebak: number, isi: Pecahan[]): { tepat: boolean; kata: string } {
  const benar = isi.reduce((x, [a, b]) => x + a / b, 0) * 100, d = tebak - benar;
  if (Math.abs(d) <= 4) return { tepat: true, kata: 'Karetmu tepat di permukaan air!' };
  return { tepat: false, kata: Math.abs(d) <= 12 ? 'Hampir! Karetmu sedikit terlalu ' + (d > 0 ? 'tinggi.' : 'rendah.') : 'Airnya berhenti ' + (d > 0 ? 'di bawah' : 'di atas') + ' karetmu.' };
}
