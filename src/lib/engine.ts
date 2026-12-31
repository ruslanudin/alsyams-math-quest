/* Alsyams Math Quest: mesin soal Pulau 1 (Pulau Hitung), lima zona: Bilangan, Aljabar, Pengukuran, Geometri, Data dan Peluang.
   Tanpa DOM, supaya bisa diuji dengan Node (node --test) dan dipakai komponen React. */

import { namaTempat } from './tempat.ts';

export type NodeId = 'n1' | 'n2' | 'n3' | 'n4' | 'n5' | 'n6' | 'bonus'
  | 'a1' | 'a2' | 'a3' | 'ab'
  | 'u1' | 'u2' | 'u3' | 'u4' | 'uu' | 'uj'
  | 'g1' | 'g2' | 'g3' | 'g4' | 'gs'
  | 'd1' | 'd2' | 'd3' | 'dp'
  | 'nu' | 'nt' | 'np' | 'ng' | 'nh' | 'uk' | 'gp'
  // Pulau 2, Kepulauan Kali-Bagi
  | 'b21' | 'b22' | 'b23' | 'b24' | 'b25' | 'b26' | 'b27' | 'b28' | 'b2n'
  | 'a21' | 'a22' | 'a23' | 'a24' | 'a2k'
  | 'b2r' | 'b2c' | 'b2s' | 'b2h' | 'b2q' | 'u2m' | 'g2s'
  | 'u21' | 'u22' | 'u23' | 'u24' | 'u25' | 'u2j'
  | 'g21' | 'g22' | 'g23' | 'g24' | 'g2j' | 'g2k'
  | 'd21' | 'd22' | 'd23' | 'd24' | 'd2d' | 'd2p'
  // Pulau 3, Benteng Pecahan
  | 'b31' | 'b32' | 'b33' | 'b34' | 'b35' | 'b36' | 'b37' | 'b38' | 'b3p' | 'b3o'
  | 'a31' | 'a32' | 'a33' | 'a34' | 'a3n'
  | 'b6n' | 'a6u' | 'g6r' | 'g6s' | 'g6j'
  | 'b5k' | 'b5t' | 'b5r' | 'a5p' | 'u5t' | 'g5j'
  | 'b4e' | 'b4c' | 'b4f' | 'b4d' | 'g4b'
  | 'b3h' | 'b3t' | 'b3d' | 'b3k' | 'b3s' | 'u3z' | 'u3v' | 'g3l' | 'd3g'
  | 'u31' | 'u32' | 'u33' | 'u34' | 'u35' | 'u3t'
  | 'g31' | 'g32' | 'g33' | 'g34' | 'g3k' | 'g3t'
  | 'd31' | 'd32' | 'd33' | 'd34' | 'd3m' | 'd3l'
  // Pulau 4, Lembah Bilangan Bulat
  | 'b41' | 'b42' | 'b43' | 'b44' | 'b45' | 'b46' | 'b47' | 'b48' | 'b4o' | 'b4p'
  | 'a41' | 'a42' | 'a43' | 'a44' | 'a45' | 'a4n' | 'a4f'
  | 'u41' | 'u42' | 'u43' | 'u44' | 'u45' | 'u4v' | 'u4s'
  | 'g41' | 'g42' | 'g43' | 'g44' | 'g4r' | 'g4d'
  | 'd41' | 'd42' | 'd43' | 'd44' | 'd45' | 'd4p' | 'd4e'
  // Pulau 5, Gunung Fungsi
  | 'b51' | 'b52' | 'b53' | 'b54' | 'b55' | 'b56' | 'b5s' | 'b5d'
  | 'a51' | 'a52' | 'a53' | 'a54' | 'a55' | 'a5f' | 'a5m'
  | 'u51' | 'u52' | 'u53' | 'u54' | 'u55' | 'u5m' | 'u5e'
  | 'g51' | 'g52' | 'g53' | 'g54' | 'g5b' | 'g5v'
  | 'd51' | 'd52' | 'd53' | 'd54' | 'd55' | 'd5b' | 'd5k'
  // Pulau 6, Kota Pythagoras
  | 'b61' | 'b62' | 'b63' | 'b64' | 'b65' | 'b6m' | 'b6b'
  | 'a61' | 'a62' | 'a63' | 'a64' | 'a65' | 'a6p' | 'a6k' | 'a6g'
  | 'u61' | 'u62' | 'u63' | 'u64' | 'u65' | 'u6g' | 'u6s'
  | 'g61' | 'g62' | 'g63' | 'g64' | 'g65' | 'g66' | 'g6t' | 'g6l'
  | 'd61' | 'd62' | 'd63' | 'd64' | 'd65' | 'd6l' | 'd6b';
export type ZonaId = 'bilangan' | 'aljabar' | 'ukur' | 'geo' | 'data' | 'bilangan2' | 'aljabar2' | 'ukur2' | 'geo2' | 'data2' | 'bilangan3' | 'aljabar3' | 'ukur3' | 'geo3' | 'data3' | 'bilangan4' | 'aljabar4' | 'ukur4' | 'geo4' | 'data4' | 'bilangan5' | 'aljabar5' | 'ukur5' | 'geo5' | 'data5' | 'bilangan6' | 'aljabar6' | 'ukur6' | 'geo6' | 'data6';
export type Nilai = number | string;
export interface Pilihan { v: Nilai; label: string; why: string | null; gambar?: Visual }
export interface Calon { v: Nilai; label?: string; why: string | null; gambar?: Visual }
export type Visual =
  | { type: 'frames'; n: number; label10?: boolean }
  | { type: 'blocks'; t: number; s: number; label?: boolean }
  | { type: 'blocks2'; a: number; b: number }
  | { type: 'digits'; n: number }
  | { type: 'line'; lo: number; hi: number; mark?: number; ask?: number }
  | { type: 'jumps'; seq: number[]; step: number }
  | VisualZona
  | VisualP1b
  | VisualP2
  | VisualP2b
  | VisualP3
  | VisualP3b
  | VisualP4
  | VisualP4b
  | VisualP5
  | VisualP5b
  | VisualP6
  | VisualP6b;
export interface Soal {
  node: NodeId; kind: string; prompt: string; say?: string; visual: Visual | null;
  answer: Nilai; choices: Pilihan[]; hints: string[]; hintVisual: Visual | null;
  /** Pembahasan singkat dengan jawaban, ditampilkan setelah soal selesai. */
  bahas?: string;
}
export interface InfoNode { id: NodeId; zona: ZonaId; title: string; short: string; ikon?: string; gen: () => Soal; bonus?: boolean; cp: string; /** Yang dilatih di level ini, dengan kalimat sendiri. */ bisa: string; rumah: string }
export interface Tes { zona: ZonaId; L: number; perlu: number; maks: number; maxBelok: number; maxSalahDasar: number; level: number; runtun: number; arah: number; belokan: number; n: number; lulus: Record<number, boolean>; riwayat: { level: number; benar: boolean }[]; selesai?: boolean; salahDasar?: number }
export interface HasilSoal { pertamaBenar: boolean | null; petunjuk: number; selesai: boolean; xp?: number }
export interface Barang { id: string; nama: string; harga: number[] }
export interface Beli { id: string; n: number }
export interface Pembeli { nama: string; items: Beli[]; total: number; bayar: number; kembali: number }
export interface Hari { daftar: Pembeli[]; hitung: Record<string, number>; terlaris: string }
export type Harga = Record<string, number>;

/* Alsyams Math Quest: mesin soal Pulau 1 (Pulau Hitung), zona Bilangan.
 Tanpa DOM, supaya bisa diuji dengan Node dan nanti dipindah ke Next.js.
 Setiap soal: { node, kind, prompt, say, visual, choices:[{v,label,why}], answer, hints:[5], hintVisual } */

import { pick, ri, shuffle, susun, susunP } from './acak.ts';
import { NODES1B } from './pulau1b.ts';
import { NODES2B } from './pulau2b.ts';
import type { VisualP2b } from './pulau2b.ts';
import { NODES3B } from './pulau3b.ts';
import type { VisualP3b } from './pulau3b.ts';
import { NODES4B } from './pulau4b.ts';
import type { VisualP4b } from './pulau4b.ts';
import { NODES5B } from './pulau5b.ts';
import type { VisualP5b } from './pulau5b.ts';
import { NODES6B } from './pulau6b.ts';
import type { VisualP6b } from './pulau6b.ts';
import type { VisualP1b } from './pulau1b.ts';
import { NODES2 } from './pulau2.ts';
import type { VisualP2 } from './pulau2.ts';
import { NODES3 } from './pulau3.ts';
import type { VisualP3 } from './pulau3.ts';
import { NODES4 } from './pulau4.ts';
import type { VisualP4 } from './pulau4.ts';
import { NODES5 } from './pulau5.ts';
import type { VisualP5 } from './pulau5.ts';
import { NODES6 } from './pulau6.ts';
import type { VisualP6 } from './pulau6.ts';
export { susun, susunP } from './acak.ts';

const SATUAN = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan'];
export function kata(n: number): string {
  if (n < 0 || n > 100 || n !== Math.floor(n)) throw new Error('kata() 0..100');
  if (n === 100) return 'seratus';
  if (n < 10) return SATUAN[n];
  if (n === 10) return 'sepuluh';
  if (n === 11) return 'sebelas';
  if (n < 20) return SATUAN[n - 10] + ' belas';
  const t = Math.floor(n / 10), s = n % 10;
  return SATUAN[t] + ' puluh' + (s ? ' ' + SATUAN[s] : '');
}

// Ubah teks soal menjadi kalimat yang enak dibacakan.
export function lisan(t: string): string {
  return t
    .replace(/(^|[\s,(])−(\d)/g, '$1minus $2')
    .replace(/(\d+)\/(\d+)/g, '$1 per $2')
    .replace(/(\d)\s*:\s*(\d)/g, '$1 dibagi $2')
    .replace(/%/g, ' persen')
    .replace(/(\d+)\s*\+\s*(\d+)/g, '$1 tambah $2')
    .replace(/(\d+)\s*[−-]\s*(\d+)/g, '$1 kurang $2')
    .replace(/(\d+)\s*×\s*(\d+)/g, '$1 kali $2')
    .replace(/×/g, ' kali ')
    .replace(/=\s*\?/g, 'sama dengan berapa?')
    .replace(/_{2,}|…/g, ' titik-titik ')
    .replace(/</g, ' lebih kecil dari ')
    .replace(/>/g, ' lebih besar dari ');
}

// ---------- Generator per node ----------

// N1: Bilangan sampai 20
function genN1(): Soal {
  if (Math.random() < 0.5) {
    const N = ri(6, 20);
    const rev = N >= 12 ? Number(String(N).split('').reverse().join('')) : null;
    const answer = N;
    const choices = susun(answer, shuffle([
      { v: N - 1, why: 'Hampir! Sepertinya ada bintang yang terlewat. Tunjuk satu per satu sambil menghitung.' },
      { v: N + 1, why: 'Hampir! Sepertinya ada bintang yang terhitung dua kali.' },
      rev && rev !== N ? { v: rev, why: 'Angka puluhan dan satuannya tertukar.' } : null,
      { v: N + 2, why: 'Kelebihan. Coba tandai bintang yang sudah dihitung.' },
      { v: N - 2, why: 'Kurang. Coba hitung lagi kotak kedua.' },
    ].filter(Boolean)));
    let M;
    do { M = ri(11, 18); } while (M === N);
    return {
      node: 'n1', kind: 'count',
      prompt: 'Ada berapa bintang?',
      visual: { type: 'frames', n: N },
      answer, choices,
      hints: [
        'Soal ini bertanya: ada berapa bintang semuanya di dalam kotak?',
        'Satu kotak penuh berisi 10 bintang. Apakah kotak pertama penuh?',
        N >= 10 ? 'Lihat lagi. Kotak yang penuh sudah kuberi tanda 10.' : 'Lihat lagi. Bintangnya tersusun 5 di baris atas dan sisanya di baris bawah.',
        N > 10
          ? 'Kotak pertama penuh, itu 10. Sekarang hitung terus bintang di kotak kedua: 11, 12, dan seterusnya.'
          : 'Hitung baris atas dulu: ada ' + Math.min(N, 5) + '. Lanjutkan menghitung baris bawah.',
        'Contoh: kalau kotak pertama penuh dan kotak kedua berisi ' + (M - 10) + ' bintang, kita hitung 10, lalu ' +
          Array.from({ length: M - 10 }, (_, i) => 11 + i).join(', ') + '. Jadi ada ' + M + ' bintang. Sekarang hitung bintangmu sendiri.',
      ],
      hintVisual: { type: 'frames', n: N, label10: true },
    };
  }
  return genSesudah('n1', 1, 20);
}

// Bilangan sesudah / sebelum, dipakai N1 (sampai 20) dan N2 (sampai 100)
function genSesudah(node: NodeId, lo: number, hi: number): Soal {
  const sesudah = Math.random() < 0.6;
  let n;
  if (node === 'n2' && Math.random() < 0.5) n = ri(2, 9) * 10 + (sesudah ? 9 : 0);
  else n = sesudah ? ri(lo, hi - 1) : ri(lo + 1, hi);
  if (!sesudah && n === 0) n = 1;
  const answer = sesudah ? n + 1 : n - 1;
  const t = Math.floor(n / 10), s = n % 10;
  const cands: (Calon | null)[] = sesudah
    ? [
        { v: n - 1, why: 'Itu bilangan sebelum ' + n + '. Sesudah artinya maju satu langkah.' },
        { v: n, why: 'Itu bilangannya sendiri. Kita cari yang datang tepat sesudahnya.' },
        s === 9 && t > 0 ? { v: Number(String(t) + '10'), why: 'Sesudah 9 satuan, kita pindah ke puluhan berikutnya. Bilangannya tetap ditulis dengan dua angka.' } : null,
        s === 9 ? { v: t * 10, why: 'Puluhannya ikut bertambah. Coba lihat garis bilangan.' } : null,
        { v: n + 2, why: 'Kelebihan satu langkah. Sesudah artinya tepat satu langkah maju.' },
      ]
    : [
        { v: n + 1, why: 'Itu bilangan sesudah ' + n + '. Sebelum artinya mundur satu langkah.' },
        { v: n, why: 'Itu bilangannya sendiri. Kita cari yang datang tepat sebelumnya.' },
        { v: n - 2, why: 'Kelebihan satu langkah mundur.' },
      ];
  const choices = susun(answer, cands.filter(Boolean), 4, { max: 100 });
  const kataArah = sesudah ? 'sesudah' : 'sebelum';
  let m;
  do { m = ri(lo + 1, Math.min(hi - 1, lo + 30)); } while (m === n);
  const tw = sesudah ? m + 1 : m - 1;
  const step4 = sesudah
    ? (s === 9
        ? 'Sesudah 9 satuan, satuannya kembali ke 0 dan puluhannya bertambah satu. Jadi puluhannya menjadi berapa?'
        : 'Hitung maju: ' + [n - 2, n - 1, n].filter((x) => x >= 0).join(', ') + ', lalu bilangan apa?')
    : 'Hitung mundur: ' + [n + 2, n + 1, n].filter((x) => x <= 100).join(', ') + ', lalu bilangan apa?';
  return {
    node, kind: kataArah,
    prompt: 'Bilangan ' + kataArah + ' ' + n + ' adalah …',
    visual: null,
    answer, choices,
    hints: [
      'Soal ini bertanya bilangan yang datang tepat ' + kataArah + ' ' + n + ' saat kita menghitung.',
      sesudah ? 'Kalau kamu menghitung sampai ' + n + ', apa yang kamu sebut berikutnya?' : 'Kalau kamu menghitung mundur dari ' + n + ', apa yang kamu sebut berikutnya?',
      'Lihat garis bilangan. ' + n + ' kuberi warna. Bilangan yang dicari ada di tanda tanya.',
      step4,
      'Contoh: bilangan ' + kataArah + ' ' + m + ' adalah ' + tw + ', karena ' + (sesudah ? m + ' lalu ' + tw : tw + ' lalu ' + m) + '. Sekarang coba soalmu.',
    ],
    hintVisual: { type: 'line', lo: Math.max(0, n - 3), hi: Math.min(100, n + 3), mark: n, ask: answer },
  };
}

// N2: Bilangan sampai 100
function genN2(): Soal {
  if (Math.random() < 0.5) return genSesudah('n2', 20, 99);
  let t = ri(2, 9), s = ri(0, 9);
  const n = t * 10 + s;
  const cands = [
    s > 0 && s !== t ? { v: s * 10 + t, why: 'Puluhan dan satuannya tertukar. Yang disebut pertama adalah puluhan.' } : null,
    s > 0 ? { v: t * 100 + s, why: kata(n) + ' ditulis dengan dua angka saja: puluhan lalu satuan.' } : { v: t, why: kata(n) + ' artinya ' + t + ' puluhan. Tempat satuannya diisi 0.' },
    n + 10 <= 99 ? { v: n + 10, why: 'Lihat lagi kata puluhnya. Ada berapa puluhan?' } : { v: n - 10, why: 'Lihat lagi kata puluhnya. Ada berapa puluhan?' },
    { v: n + 1, why: 'Lihat lagi kata satuannya.' },
  ].filter(Boolean);
  const choices = susun(n, cands, 4, { max: 999 });
  let t2, s2;
  do { t2 = ri(2, 9); s2 = ri(1, 9); } while (t2 * 10 + s2 === n);
  return {
    node: 'n2', kind: 'kata',
    prompt: 'Angka untuk "' + kata(n) + '" adalah …',
    say: 'Angka untuk ' + kata(n) + ' adalah titik-titik',
    visual: null,
    answer: n, choices,
    hints: [
      'Kata "' + SATUAN[t] + ' puluh" menunjukkan puluhan' + (s ? ', dan kata "' + SATUAN[s] + '" menunjukkan satuan.' : '. Tidak ada kata satuan.'),
      SATUAN[t] + ' puluh itu berapa ikat sepuluh? Dan sisanya berapa?',
      'Lihat balok ini. Satu batang panjang sama dengan 10, satu kotak kecil sama dengan 1.',
      SATUAN[t] + ' puluh ditulis ' + t + ' di tempat puluhan. Sekarang, angka apa yang ditulis di tempat satuan?',
      'Contoh: "' + kata(t2 * 10 + s2) + '" berarti ' + t2 + ' puluhan dan ' + s2 + ' satuan, jadi ditulis ' + (t2 * 10 + s2) + '. Sekarang coba soalmu.',
    ],
    hintVisual: { type: 'blocks', t, s },
  };
}

// N3: Nilai tempat
function genN3(): Soal {
  if (Math.random() < 0.5) {
    const t = ri(1, 9), s = ri(0, 9), n = t * 10 + s;
    const cands = [
      s > 0 && s !== t ? { v: s * 10 + t, why: 'Batang panjang adalah puluhan, kotak kecil adalah satuan. Sepertinya tertukar.' } : null,
      { v: t + s, why: 'Satu batang bernilai 10, bukan 1.' },
      { v: n + 10, why: 'Coba hitung lagi batangnya.' },
      { v: n - 1 >= 10 ? n - 1 : n + 1, why: 'Coba hitung lagi kotak kecilnya.' },
    ].filter(Boolean);
    let t2, s2;
    do { t2 = ri(1, 9); s2 = ri(1, 9); } while (t2 === t && s2 === s);
    return {
      node: 'n3', kind: 'balok',
      prompt: 'Berapa bilangan yang ditunjukkan balok ini?',
      visual: { type: 'blocks', t, s },
      answer: n, choices: susun(n, cands, 4, { max: 99 }),
      hints: [
        'Ada batang panjang dan kotak kecil. Kita cari bilangan yang mereka tunjukkan.',
        'Satu batang panjang berisi 10 kotak. Ada berapa batang? Ada berapa kotak kecil?',
        'Lihat lagi. Setiap batang sudah kuberi tanda 10.',
        'Ada ' + t + ' batang, jadi ' + t + ' puluhan. Tulis ' + t + ' di tempat puluhan. Angka apa di tempat satuan?',
        'Contoh: ' + t2 + ' batang dan ' + s2 + ' kotak kecil berarti ' + t2 + ' puluhan dan ' + s2 + ' satuan, jadi ' + (t2 * 10 + s2) + '. Sekarang coba soalmu.',
      ],
      hintVisual: { type: 'blocks', t, s, label: true },
    };
  }
  let t, s;
  do { t = ri(1, 9); s = ri(1, 9); } while (t === s);
  const n = t * 10 + s;
  const tanyaPuluhan = Math.random() < 0.6;
  const d = tanyaPuluhan ? t : s;
  const answer = tanyaPuluhan ? t * 10 : s;
  const cands: Calon[] = tanyaPuluhan
    ? [
        { v: t, why: 'Angka ' + t + ' ada di tempat puluhan, jadi nilainya ' + t + ' puluhan, bukan ' + t + ' satuan.' },
        { v: n, why: 'Itu bilangan seluruhnya. Kita hanya mencari nilai angka ' + t + '.' },
        { v: s, why: 'Itu angka satuannya. Kita mencari nilai angka ' + t + '.' },
        { v: s * 10, why: 'Itu nilai angka ' + s + '. Kita mencari nilai angka ' + t + '.' },
      ]
    : [
        { v: s * 10, why: 'Angka ' + s + ' ada di tempat satuan, jadi nilainya hanya ' + s + ' satuan.' },
        { v: n, why: 'Itu bilangan seluruhnya. Kita hanya mencari nilai angka ' + s + '.' },
        { v: t * 10, why: 'Itu nilai angka ' + t + '. Kita mencari nilai angka ' + s + '.' },
        { v: t, why: 'Itu angka puluhannya. Kita mencari nilai angka ' + s + '.' },
      ];
  let n2;
  do { n2 = ri(2, 9) * 10 + ri(1, 9); } while (n2 === n || Math.floor(n2 / 10) === n2 % 10);
  const t2 = Math.floor(n2 / 10), s2 = n2 % 10;
  return {
    node: 'n3', kind: 'nilai',
    prompt: 'Pada bilangan ' + n + ', angka ' + d + ' bernilai …',
    visual: { type: 'digits', n },
    answer, choices: susun(answer, cands, 4, { max: 99 }),
    hints: [
      'Bilangan ' + n + ' punya dua tempat: puluhan dan satuan. Angka ' + d + ' ada di tempat yang mana?',
      'Angka kiri ada di tempat puluhan, angka kanan di tempat satuan. Angka ' + d + ' ada di kiri atau kanan?',
      'Lihat balok untuk ' + n + '. Batang panjang adalah puluhan, kotak kecil adalah satuan.',
      tanyaPuluhan
        ? 'Angka ' + t + ' ada di tempat puluhan. ' + (t === 1 ? 'Satu puluhan sama banyak dengan berapa satuan?' : 'Satu puluhan bernilai 10. Jadi ' + t + ' puluhan bernilai berapa?')
        : 'Angka ' + s + ' ada di tempat satuan. Satu satuan bernilai 1. Jadi ' + s + ' satuan bernilai berapa?',
      'Contoh: pada ' + n2 + ', angka ' + t2 + ' bernilai ' + t2 * 10 + ' dan angka ' + s2 + ' bernilai ' + s2 + '. Sekarang coba soalmu.',
    ],
    hintVisual: { type: 'blocks', t, s, label: true },
  };
}

// N4: Membandingkan
function genN4(): Soal {
  let a, b;
  const r = Math.random();
  if (r < 0.35) { // angka tertukar, 38 dan 83
    let t, s;
    do { t = ri(1, 9); s = ri(1, 9); } while (t === s);
    a = t * 10 + s; b = s * 10 + t;
  } else if (r < 0.7) { // puluhan sama
    const t = ri(1, 9);
    let s1, s2;
    do { s1 = ri(0, 9); s2 = ri(0, 9); } while (s1 === s2);
    a = t * 10 + s1; b = t * 10 + s2;
  } else {
    do { a = ri(10, 99); b = ri(10, 99); } while (a === b);
  }
  const ta = Math.floor(a / 10), tb = Math.floor(b / 10), sa = a % 10, sb = b % 10;
  const samaPuluhan = ta === tb;
  const banding = samaPuluhan
    ? 'Puluhannya sama-sama ' + ta + '. Sekarang bandingkan satuannya: ' + sa + ' dan ' + sb + '. Mana yang lebih banyak?'
    : a + ' punya ' + ta + ' puluhan, ' + b + ' punya ' + tb + ' puluhan. Mana yang puluhannya lebih banyak?';
  let x, y;
  do { x = ri(2, 9); y = ri(1, x - 1); } while ([a, b].includes(x * 10 + y) || [a, b].includes(y * 10 + x));
  const p1 = x * 10 + y, p2 = y * 10 + x;
  const twin = 'Contoh: ' + p1 + ' dan ' + p2 + '. ' + p1 + ' punya ' + x + ' puluhan, ' + p2 + ' punya ' + y + ' puluhan, jadi ' + p1 + ' lebih besar. Kalau puluhannya sama, lihat satuannya.';

  if (Math.random() < 0.5) {
    const besar = Math.random() < 0.65;
    const answer = besar ? Math.max(a, b) : Math.min(a, b);
    const other = answer === a ? b : a;
    const why = !samaPuluhan && Math.max(sa, sb) > 0 && ((besar && (other % 10) > (answer % 10)) || (!besar && (other % 10) < (answer % 10)))
      ? 'Satuan tidak menentukan di sini. Bandingkan puluhannya dulu.'
      : 'Belum tepat. Bandingkan puluhannya dulu, lalu satuannya.';
    return {
      node: 'n4', kind: besar ? 'besar' : 'kecil',
      prompt: 'Mana yang lebih ' + (besar ? 'besar' : 'kecil') + '?',
      visual: null,
      answer,
      choices: [a, b].map((v) => ({ v, label: String(v), why: v === answer ? null : why })),
      hints: [
        'Ada dua bilangan, ' + a + ' dan ' + b + '. Kita cari yang lebih ' + (besar ? 'besar' : 'kecil') + '.',
        'Bandingkan puluhannya dulu. Puluhan ada di angka sebelah kiri.',
        'Lihat balok keduanya. Batang panjang adalah puluhan.',
        banding,
        twin,
      ],
      hintVisual: { type: 'blocks2', a, b },
    };
  }
  if (Math.random() < 0.15) b = a;
  const answer = a > b ? '>' : a < b ? '<' : '=';
  const why: Record<string, string> = {
    '>': 'Belum tepat. Ujung lancip menunjuk ke bilangan yang lebih kecil, mulut yang terbuka menghadap yang lebih besar.',
    '<': 'Belum tepat. Ujung lancip menunjuk ke bilangan yang lebih kecil, mulut yang terbuka menghadap yang lebih besar.',
    '=': 'Tanda = hanya untuk dua bilangan yang sama persis. Apakah kedua bilangan ini sama?',
  };
  if (answer === '=') why['<'] = why['>'] = 'Lihat lagi: kedua bilangannya sama persis.';
  return {
    node: 'n4', kind: 'tanda',
    prompt: a + ' __ ' + b,
    say: 'Tanda apa yang tepat di antara ' + a + ' dan ' + b + '?',
    visual: null,
    answer,
    choices: ['<', '>', '='].map((v) => ({ v, label: v, why: v === answer ? null : why[v] })),
    hints: [
      'Kita cari tanda yang tepat di antara ' + a + ' dan ' + b + ': lebih kecil, lebih besar, atau sama dengan.',
      'Tanda < dan > seperti mulut buaya yang selalu membuka ke bilangan yang lebih besar. Mana yang lebih besar?',
      'Lihat balok keduanya. Batang panjang adalah puluhan.',
      a === b ? 'Puluhannya sama, satuannya juga sama. Jadi bagaimana hubungan keduanya?' : banding,
      'Contoh: ' + p1 + ' __ ' + p2 + '. ' + p1 + ' lebih besar, jadi mulut buaya membuka ke ' + p1 + ': ' + p1 + ' > ' + p2 + '. Sekarang coba soalmu.',
    ],
    hintVisual: { type: 'blocks2', a, b },
  };
}

// Penjumlahan dan pengurangan sampai 20 (dipakai juga oleh misi Warung Mini)
function petunjukTambah(a: number, b: number): string[] {
  const big = Math.max(a, b), small = Math.min(a, b), sum = a + b;
  const lewat10 = big < 10 && sum > 10;
  let c, d;
  do { c = ri(lewat10 ? 6 : 2, 9); d = ri(2, 9); } while ((c === big && d === small) || (c === small && d === big) || (lewat10 ? c + d <= 10 : c + d > 20) || c + d === sum);
  const twinStep = (c < 10 && c + d > 10)
    ? 'Dari ' + c + ' lompat ' + (10 - c) + ' sampai 10, masih ada ' + (d - (10 - c)) + ' lompatan lagi, jadi sampai ' + (c + d) + '.'
    : 'Dari ' + c + ' lompat ' + d + ' kali: ' + Array.from({ length: d }, (_, i) => c + 1 + i).join(', ') + '.';
  return [
    'Soal ini meminta kita menggabungkan ' + a + ' dan ' + b + '.',
    'Mulai dari bilangan yang lebih besar, lalu hitung maju sebanyak bilangan yang lebih kecil. Kita mulai dari berapa?',
    'Lihat garis bilangan. Mulai dari ' + big + ' yang kuberi warna, lalu lompat ' + small + ' kali ke kanan.',
    lewat10
      ? 'Dari ' + big + ', lompat ' + (10 - big) + ' dulu sampai 10. Masih ada berapa lompatan lagi? Lanjutkan dari 10.'
      : 'Dari ' + big + ', lompatan pertama sampai di ' + (big + 1) + '. Lanjutkan ' + (small - 1) + ' lompatan lagi.',
    'Contoh: ' + c + ' + ' + d + '. ' + twinStep + ' Jadi ' + c + ' + ' + d + ' = ' + (c + d) + '. Sekarang coba soalmu.',
  ];
}
function petunjukKurang(a: number, b: number): string[] {
  const diff = a - b;
  const lewat10 = a > 10 && diff < 10;
  let c, d;
  do { c = ri(lewat10 ? 11 : 6, lewat10 ? 18 : 20); d = ri(2, 9); } while (d >= c || (c === a && d === b) || (lewat10 && c - d >= 10) || c - d === diff);
  const twinStep = (c > 10 && c - d < 10)
    ? 'Dari ' + c + ' mundur ' + (c - 10) + ' sampai 10, masih mundur ' + (d - (c - 10)) + ' lagi, jadi sampai ' + (c - d) + '.'
    : 'Dari ' + c + ' mundur ' + d + ' kali: ' + Array.from({ length: d }, (_, i) => c - 1 - i).join(', ') + '.';
  return [
    'Soal ini meminta kita mengambil ' + b + ' dari ' + a + '.',
    'Mulai dari ' + a + ', lalu hitung mundur ' + b + ' langkah. Atau hitung maju dari ' + b + ' sampai ' + a + '.',
    'Lihat garis bilangan. Mulai dari ' + a + ' yang kuberi warna, lalu mundur ' + b + ' kali ke kiri.',
    lewat10
      ? 'Dari ' + a + ', mundur ' + (a - 10) + ' dulu sampai 10. Masih harus mundur berapa langkah lagi? Lanjutkan dari 10.'
      : 'Dari ' + a + ', langkah mundur pertama sampai di ' + (a - 1) + '. Lanjutkan ' + (b - 1) + ' langkah lagi.',
    'Contoh: ' + c + ' − ' + d + '. ' + twinStep + ' Jadi ' + c + ' − ' + d + ' = ' + (c - d) + '. Sekarang coba soalmu.',
  ];
}
function salahTambah(a: number, b: number): Calon[] {
  const sum = a + b, big = Math.max(a, b);
  return [
    { v: sum - 1, why: 'Hampir! Saat menghitung maju dari ' + big + ', lompatan pertama sampai di ' + (big + 1) + ', bukan ' + big + '.' },
    { v: sum + 1, why: 'Hampir! Sepertinya ada lompatan yang terhitung dua kali.' },
    { v: Math.abs(a - b), why: 'Sepertinya kamu mengurangi. Tanda + artinya digabung, jadi hasilnya lebih banyak.' },
    { v: sum + 2, why: 'Kelebihan. Hitung lompatannya sambil menunjuk.' },
    { v: sum - 2, why: 'Kurang. Hitung lompatannya sambil menunjuk.' },
  ];
}
function salahKurang(a: number, b: number): Calon[] {
  const diff = a - b;
  const out: Calon[] = [
    { v: diff + 1, why: 'Hampir! Saat mundur dari ' + a + ', langkah pertama sampai di ' + (a - 1) + ', bukan ' + a + '.' },
    { v: diff - 1, why: 'Hampir! Sepertinya ada langkah yang terhitung dua kali.' },
    { v: a + b, why: 'Sepertinya kamu menambah. Tanda − artinya diambil, jadi hasilnya lebih sedikit.' },
  ];
  const s = a % 10;
  if (a > 10 && b > s) out.splice(1, 0, { v: 10 + (b - s), why: 'Satuan ' + s + ' tidak bisa langsung dikurangi ' + b + '. Mundur dulu sampai 10, lalu lanjutkan.' });
  return out;
}

// N5: Tambah sampai 20
const BENDA = ['kelereng', 'apel', 'kue', 'bola', 'pensil', 'jeruk', 'kancing', 'bunga'];
function genN5(): Soal {
  let a, b;
  if (Math.random() < 0.6) { a = ri(5, 9); b = ri(11 - a, 9); } // melewati 10
  else { a = ri(2, 15); b = ri(2, Math.min(9, 20 - a)); }
  if (Math.random() < 0.5) [a, b] = [b, a];
  const sum = a + b;
  const cerita = Math.random() < 0.35;
  const benda = pick(BENDA);
  const prompt = cerita ? 'Ani punya ' + a + ' ' + benda + '. Budi memberi ' + b + ' ' + benda + ' lagi. Berapa ' + benda + ' Ani sekarang?' : a + ' + ' + b + ' = ?';
  return {
    node: 'n5', kind: cerita ? 'cerita' : 'tambah',
    prompt,
    visual: null,
    answer: sum,
    choices: susun(sum, salahTambah(a, b), 4, { max: 40 }),
    hints: petunjukTambah(a, b),
    hintVisual: { type: 'line', ...jendela(Math.max(a, b), sum), mark: Math.max(a, b) },
  };
}

// N6: Kurang sampai 20
function genN6(): Soal {
  let a, b;
  if (Math.random() < 0.6) { a = ri(11, 18); b = ri(a - 9, 9); if (b < 2) b = 2; } // melewati 10
  else { a = ri(6, 20); b = ri(2, Math.min(9, a - 1)); }
  const diff = a - b;
  const cerita = Math.random() < 0.35;
  const benda = pick(BENDA);
  const prompt = cerita ? 'Ada ' + a + ' ' + benda + ' di keranjang. ' + b + ' ' + benda + ' diambil. Berapa sisanya?' : a + ' − ' + b + ' = ?';
  return {
    node: 'n6', kind: cerita ? 'cerita' : 'kurang',
    prompt,
    visual: null,
    answer: diff,
    choices: susun(diff, salahKurang(a, b), 4, { max: 40 }),
    hints: petunjukKurang(a, b),
    hintVisual: { type: 'line', ...jendela(diff, a), mark: a },
  };
}

// Jendela garis bilangan 13 titik yang memuat dua bilangan.
export function jendela(x: number, y: number): { lo: number; hi: number } {
  const lo0 = Math.max(0, Math.min(x, y) - 2);
  const lo = Math.min(lo0, Math.max(0, 20 - 12), Math.min(x, y));
  return { lo, hi: lo + 12 };
}

// Tambahan: lompat 2, 5, 10
function genBonus(): Soal {
  const step = pick([2, 5, 10]);
  const maxK = step === 2 ? 11 : step === 5 ? 15 : 6;
  const k = ri(0, maxK);
  const start = k * step;
  const seq = [0, 1, 2, 3].map((i) => start + i * step);
  const last = seq[3];
  const answer = last + step;
  const cands = [
    { v: last + 1, why: 'Pola ini melompat ' + step + '-' + step + ', bukan satu-satu.' },
    { v: last + 2 * step, why: 'Kelebihan satu lompatan. Cari bilangan tepat sesudah ' + last + ' dalam pola ini.' },
    { v: last + step - 1, why: 'Hampir! Hitung lagi lompatan ' + step + ' dari ' + last + '.' },
    { v: last + step + 1, why: 'Hampir! Hitung lagi lompatan ' + step + ' dari ' + last + '.' },
  ];
  const step2 = step === 2 ? 5 : 2;
  const tw = [0, 1, 2, 3].map((i) => 10 + i * step2);
  return {
    node: 'bonus', kind: 'pola',
    prompt: seq.join(', ') + ', __',
    say: seq.join(', ') + ', lalu berapa?',
    visual: null,
    answer,
    choices: susun(answer, cands, 4, { max: 200 }),
    hints: [
      'Lihat polanya. Bilangannya naik berapa setiap kali?',
      'Dari ' + seq[0] + ' ke ' + seq[1] + ' naik berapa? Dari ' + seq[1] + ' ke ' + seq[2] + ' naik berapa?',
      'Lihat lompatannya di garis bilangan. Setiap lompatan sama panjang.',
      'Polanya naik ' + step + ' setiap langkah. Lanjutkan satu lompatan lagi dari ' + last + '.',
      'Contoh: ' + tw.join(', ') + ', lalu ' + (tw[3] + step2) + ', karena polanya naik ' + step2 + '. Sekarang coba soalmu.',
    ],
    hintVisual: { type: 'jumps', seq, step },
  };
}

const NODES1: InfoNode[] = [
  { id: 'n1', zona: 'bilangan', title: 'Bilangan sampai 20', short: 'Sampai 20', gen: genN1,
    cp: 'CP fase A Bilangan: membilang dan membaca bilangan cacah', bisa: 'Menghitung benda satu per satu dan tahu bilangan tetangganya sampai 20',
    rumah: 'Hitung barang di rumah bersama, misalnya sendok atau sandal, lalu kelompokkan per 10.' },
  { id: 'n2', zona: 'bilangan', title: 'Bilangan sampai 100', short: 'Sampai 100', gen: genN2,
    cp: 'CP fase A Bilangan: bilangan cacah sampai 100', bisa: 'Membaca angka dari namanya, dan mencari tetangga setiap bilangan sampai 100',
    rumah: 'Sebut bilangan bergantian sampai 100 dan cari nomor rumah atau halaman buku.' },
  { id: 'n3', zona: 'bilangan', title: 'Nilai tempat', short: 'Nilai tempat', gen: genN3,
    cp: 'CP fase A Bilangan: nilai tempat puluhan dan satuan', bisa: 'Tahu bahwa 47 berisi 4 ikat puluhan dan 7 satuan',
    rumah: 'Ikat stik es krim per 10, lalu buat bilangan dengan ikatan dan stik lepas.' },
  { id: 'n4', zona: 'bilangan', title: 'Membandingkan', short: 'Bandingkan', gen: genN4,
    cp: 'CP fase A Bilangan: membandingkan dan mengurutkan bilangan', bisa: 'Memilih tanda <, >, atau = untuk dua bilangan dan menjelaskan mana yang lebih banyak',
    rumah: 'Bandingkan harga dua barang di warung: mana yang lebih mahal?' },
  { id: 'n5', zona: 'bilangan', title: 'Tambah sampai 20', short: 'Tambah', gen: genN5,
    cp: 'CP fase A Bilangan: penjumlahan sampai 20', bisa: 'Menggabungkan dua kumpulan benda dan menghitung jumlahnya sampai 20',
    rumah: 'Main dadu dua buah dan jumlahkan matanya, mulai dari angka yang lebih besar.' },
  { id: 'n6', zona: 'bilangan', title: 'Kurang sampai 20', short: 'Kurang', gen: genN6,
    cp: 'CP fase A Bilangan: pengurangan sampai 20', bisa: 'Mencari sisa setelah sebagian benda diambil, sampai 20',
    rumah: 'Hitung kembalian saat belanja kecil, dengan menghitung maju dari harga ke uang bayar.' },
  { id: 'bonus', zona: 'bilangan', title: 'Lompat 2, 5, 10', short: 'Lompat', gen: genBonus, bonus: true,
    cp: 'Pola bilangan (fase A Aljabar, dikenalkan lebih awal)', bisa: 'Melompat 2, 5, atau 10 langkah sekaligus di garis bilangan',
    rumah: 'Hitung sepasang-sepasang kaus kaki (2), jari tangan (5), dan uang Rp10.000-an (10).' },
  // ---------- Aljabar ----------
  { id: 'a1', zona: 'aljabar', title: 'Pola gambar dan warna', short: 'Pola gambar', gen: genA1,
    cp: 'CP fase A Aljabar: mengenali, meniru, dan melanjutkan pola bukan bilangan (gambar, warna)', bisa: 'Menebak gambar berikutnya dengan menemukan bagian yang berulang',
    rumah: 'Susun kancing atau tutup botol berpola warna, lalu minta anak melanjutkannya.' },
  { id: 'a2', zona: 'aljabar', title: 'Pola bunyi dan gerak', short: 'Pola gerak', gen: genA2,
    cp: 'CP fase A Aljabar: pola bukan bilangan (suara dan gerak)', bisa: 'Mengikuti irama tepuk dan gerak, lalu menemukan bagian yang hilang',
    rumah: 'Main tepuk-hentak: orang tua membuat pola tepuk tangan dan hentak kaki, anak menirukan dan melanjutkan.' },
  { id: 'a3', zona: 'aljabar', title: 'Makna tanda sama dengan', short: 'Tanda =', gen: genA3,
    cp: 'CP fase A Aljabar: makna simbol = pada kalimat matematika penjumlahan dan pengurangan sampai 20 dengan gambar', bisa: 'Tahu bahwa kedua sisi tanda sama dengan harus seimbang seperti timbangan',
    rumah: 'Pakai timbangan mainan atau gantungan baju: 5 jepit di kiri, 3 jepit di kanan. Berapa jepit lagi supaya seimbang?' },
  { id: 'ab', zona: 'aljabar', title: 'Kali 2, 5, 10', short: 'Kali', gen: genAB, bonus: true,
    cp: 'Perkalian sebagai penjumlahan berulang (fase B Bilangan, dikenalkan lebih awal)', bisa: 'Mengubah penjumlahan yang berulang menjadi perkalian 2, 5, dan 10',
    rumah: 'Hitung sandal berpasangan (kali 2), jari tangan sekeluarga (kali 5), dan uang Rp10.000-an (kali 10).' },
  // ---------- Pengukuran ----------
  { id: 'u1', zona: 'ukur', title: 'Panjang dan tinggi', short: 'Panjang', gen: genU1,
    cp: 'CP fase A Pengukuran: membandingkan panjang benda secara langsung', bisa: 'Membandingkan panjang dan tinggi dengan melihat ujung-ujungnya',
    rumah: 'Jajarkan sendok, garpu, dan sedotan di meja dari satu garis, lalu bandingkan panjangnya.' },
  { id: 'u2', zona: 'ukur', title: 'Berat dan isi', short: 'Berat', gen: genU2,
    cp: 'CP fase A Pengukuran: membandingkan berat benda secara langsung', bisa: 'Menebak mana yang lebih berat, dan melihat gelas mana yang airnya lebih banyak',
    rumah: 'Angkat dua benda di kedua tangan, tebak mana yang lebih berat, lalu cek dengan gantungan baju sebagai timbangan.' },
  { id: 'u3', zona: 'ukur', title: 'Mengukur dengan klip', short: 'Klip', gen: genU3,
    cp: 'CP fase A Pengukuran: mengukur dan mengestimasi panjang dengan satuan tidak baku', bisa: 'Mengukur benda dengan klip atau kubus yang disusun rapat',
    rumah: 'Ukur buku dan meja dengan klip kertas atau jengkal, tebak dulu sebelum mengukur.' },
  { id: 'u4', zona: 'ukur', title: 'Lama waktu dan hari', short: 'Waktu', gen: genU4,
    cp: 'CP fase A Pengukuran: membandingkan durasi waktu', bisa: 'Mengurutkan hari dan memilih kegiatan yang lebih lama',
    rumah: 'Tanyakan setiap pagi: hari ini hari apa, besok hari apa? Bandingkan lama kegiatan sehari-hari.' },
  { id: 'uu', zona: 'ukur', title: 'Uang rupiah', short: 'Uang', gen: genUU, bonus: true,
    cp: 'Nilai uang (fase C Bilangan, dikenalkan lebih awal)', bisa: 'Menjumlahkan uang kertas dan koin rupiah',
    rumah: 'Ajak anak membayar belanja kecil dengan beberapa lembar uang dan menghitung jumlahnya dalam ribuan.' },
  { id: 'uj', zona: 'ukur', title: 'Membaca jam', short: 'Jam', gen: genUJ, bonus: true,
    cp: 'Membaca jam (fase B Pengukuran, dikenalkan lebih awal)', bisa: 'Membaca jam jarum sampai lompatan lima menit',
    rumah: 'Tunjukkan jam dinding saat waktu salat, makan, dan tidur, lalu minta anak membacanya.' },
  // ---------- Geometri ----------
  { id: 'g1', zona: 'geo', title: 'Bangun datar', short: 'Datar', gen: genG1,
    cp: 'CP fase A Geometri: mengenal bangun datar (segitiga, segiempat, segibanyak, lingkaran)', bisa: 'Mengenali bangun datar dari banyak sisi dan sudutnya',
    rumah: 'Berburu bentuk di rumah: jam dinding (lingkaran), pintu (persegi panjang), ubin (persegi).' },
  { id: 'g2', zona: 'geo', title: 'Bangun ruang', short: 'Ruang', gen: genG2,
    cp: 'CP fase A Geometri: mengenal bangun ruang (balok, kubus, kerucut, bola)', bisa: 'Menemukan kubus, balok, bola, tabung, dan kerucut pada benda sehari-hari',
    rumah: 'Kumpulkan kardus, kaleng, bola, dan dadu, lalu kelompokkan menurut bentuknya.' },
  { id: 'g3', zona: 'geo', title: 'Menyusun dan mengurai bangun', short: 'Susun', gen: genG3,
    cp: 'CP fase A Geometri: menyusun dan mengurai bangun datar', bisa: 'Menyusun beberapa potongan menjadi bangun baru, dan sebaliknya',
    rumah: 'Lipat dan gunting kertas persegi menjadi segitiga, lalu susun kembali menjadi bentuk lain.' },
  { id: 'g4', zona: 'geo', title: 'Posisi benda', short: 'Posisi', gen: genG4,
    cp: 'CP fase A Geometri: menentukan posisi benda terhadap benda lain (kanan, kiri, atas, bawah)', bisa: 'Menyebutkan letak benda: di atas, di bawah, di kiri, atau di kanan',
    rumah: 'Main petunjuk harta karun: "ambil benda di sebelah kanan vas" atau "di bawah meja".' },
  { id: 'gs', zona: 'geo', title: 'Simetri cermin', short: 'Simetri', gen: genGS, bonus: true,
    cp: 'Simetri (fase D Geometri, dikenalkan lebih awal)', bisa: 'Menemukan garis lipat yang membuat dua sisi gambar saling menutup',
    rumah: 'Lipat kertas, gunting setengah bentuk di lipatannya, lalu buka untuk melihat bentuk simetris.' },
  // ---------- Analisis Data dan Peluang ----------
  { id: 'd1', zona: 'data', title: 'Menyortir benda', short: 'Sortir', gen: genD1,
    cp: 'CP fase A Data: mengurutkan, menyortir, mengelompokkan, dan membandingkan data', bisa: 'Mengelompokkan benda menurut warna atau bentuk, lalu membandingkan banyaknya',
    rumah: 'Sortir cucian bersih atau mainan menurut warna atau jenis, lalu hitung setiap kelompok.' },
  { id: 'd2', zona: 'data', title: 'Turus', short: 'Turus', gen: genD2,
    cp: 'CP fase A Data: menyajikan data dengan turus (paling banyak 4 kategori)', bisa: 'Mencatat hitungan dengan turus dan membacanya kembali',
    rumah: 'Catat dengan turus mobil merah, putih, dan hitam yang lewat depan rumah selama 5 menit.' },
  { id: 'd3', zona: 'data', title: 'Piktogram', short: 'Piktogram', gen: genD3,
    cp: 'CP fase A Data: menyajikan dan membaca data dengan piktogram (paling banyak 4 kategori)', bisa: 'Membaca diagram gambar, termasuk selisih dua pilihan',
    rumah: 'Gambar piktogram buah kesukaan anggota keluarga, satu gambar untuk satu orang.' },
  { id: 'dp', zona: 'data', title: 'Lempar koin', short: 'Peluang', gen: genDP, bonus: true,
    cp: 'Peluang (fase C, dikenalkan lebih awal)', bisa: 'Membedakan hal yang teratur dari hal yang kebetulan, dengan koin dan roda putar',
    rumah: 'Lempar koin 10 kali bersama, catat dengan turus, lalu bandingkan gambar dan angka.' },
];
export const NODES: InfoNode[] = [...NODES1, ...NODES1B, ...NODES2, ...NODES2B, ...NODES3, ...NODES3B, ...NODES4, ...NODES4B, ...NODES5, ...NODES5B, ...NODES6, ...NODES6B];
export const NODE = Object.fromEntries(NODES.map((n) => [n.id, n])) as Record<NodeId, InfoNode>;

export interface InfoZona { id: ZonaId; pulau: number; elemen: ZonaId; nama: string; main: NodeId[]; /** Level wajib di kedua jalur yang ditambahkan belakangan. Tidak masuk tangga uji awal, supaya titik mulai pemain lama tidak bergeser. */ sisip?: NodeId[]; bonus: NodeId[]; seq: NodeId[]; syarat: Partial<Record<NodeId, NodeId>>; lencana: string }
export const ZONA: InfoZona[] = [
  { id: 'bilangan', pulau: 1, elemen: 'bilangan', nama: 'Bilangan', main: ['n1', 'n2', 'n3', 'n4', 'n5', 'n6'], sisip: ['nh'], bonus: ['nu', 'bonus', 'nt', 'np', 'ng'], seq: ['n1', 'nu', 'n2', 'bonus', 'n3', 'n4', 'nt', 'n5', 'np', 'n6', 'ng', 'nh'], syarat: { nu: 'n1', bonus: 'n2', nt: 'n4', np: 'n5', ng: 'n6', nh: 'n6' }, lencana: 'bilangan' },
  { id: 'aljabar', pulau: 1, elemen: 'aljabar', nama: 'Aljabar', main: ['a1', 'a2', 'a3'], bonus: ['ab'], seq: ['a1', 'a2', 'a3', 'ab'], syarat: { ab: 'a3' }, lencana: 'aljabar' },
  { id: 'ukur', pulau: 1, elemen: 'ukur', nama: 'Pengukuran', main: ['u1', 'u2', 'u3', 'u4'], bonus: ['uu', 'uj', 'uk'], seq: ['u1', 'u2', 'u3', 'uu', 'u4', 'uk', 'uj'], syarat: { uu: 'u3', uj: 'u4', uk: 'u4' }, lencana: 'ukur' },
  { id: 'geo', pulau: 1, elemen: 'geo', nama: 'Geometri', main: ['g1', 'g2', 'g3', 'g4'], bonus: ['gs', 'gp'], seq: ['g1', 'g2', 'g3', 'gs', 'g4', 'gp'], syarat: { gs: 'g3', gp: 'g4' }, lencana: 'geo' },
  { id: 'data', pulau: 1, elemen: 'data', nama: 'Data dan Peluang', main: ['d1', 'd2', 'd3'], bonus: ['dp'], seq: ['d1', 'd2', 'd3', 'dp'], syarat: { dp: 'd2' }, lencana: 'data' },
  // Pulau 2, Kepulauan Kali-Bagi
  { id: 'bilangan2', pulau: 2, elemen: 'bilangan', nama: 'Bilangan', main: ['b21', 'b22', 'b23', 'b24', 'b25', 'b26', 'b27', 'b28'], bonus: ['b2n', 'b2r', 'b2c', 'b2s', 'b2h', 'b2q'], seq: ['b21', 'b22', 'b2n', 'b2r', 'b23', 'b24', 'b2c', 'b25', 'b2s', 'b26', 'b2h', 'b27', 'b2q', 'b28'], syarat: { b2n: 'b22', b2r: 'b22', b2c: 'b24', b2s: 'b25', b2h: 'b26', b2q: 'b27' }, lencana: 'bilangan2' },
  { id: 'aljabar2', pulau: 2, elemen: 'aljabar', nama: 'Aljabar', main: ['a21', 'a22', 'a23', 'a24'], bonus: ['a2k'], seq: ['a21', 'a22', 'a23', 'a24', 'a2k'], syarat: { a2k: 'a24' }, lencana: 'aljabar2' },
  { id: 'ukur2', pulau: 2, elemen: 'ukur', nama: 'Pengukuran', main: ['u21', 'u22', 'u23', 'u24', 'u25'], bonus: ['u2j', 'u2m'], seq: ['u21', 'u22', 'u2j', 'u23', 'u2m', 'u24', 'u25'], syarat: { u2j: 'u22', u2m: 'u23' }, lencana: 'ukur2' },
  { id: 'geo2', pulau: 2, elemen: 'geo', nama: 'Geometri', main: ['g21', 'g22', 'g23', 'g24'], bonus: ['g2j', 'g2k', 'g2s'], seq: ['g21', 'g22', 'g2j', 'g23', 'g2k', 'g24', 'g2s'], syarat: { g2j: 'g22', g2k: 'g23', g2s: 'g24' }, lencana: 'geo2' },
  { id: 'data2', pulau: 2, elemen: 'data', nama: 'Data dan Peluang', main: ['d21', 'd22', 'd23', 'd24'], bonus: ['d2p', 'd2d'], seq: ['d21', 'd2p', 'd22', 'd23', 'd2d', 'd24'], syarat: { d2p: 'd21', d2d: 'd23' }, lencana: 'data2' },
  // Pulau 3, Benteng Pecahan
  { id: 'bilangan3', pulau: 3, elemen: 'bilangan', nama: 'Bilangan', main: ['b31', 'b32', 'b33', 'b34', 'b35', 'b36', 'b37', 'b38'], bonus: ['b3o', 'b3p', 'b3h', 'b3t', 'b3d', 'b3k', 'b3s'], seq: ['b31', 'b32', 'b3o', 'b33', 'b34', 'b3p', 'b3h', 'b35', 'b36', 'b37', 'b38', 'b3t', 'b3d', 'b3k', 'b3s'], syarat: { b3o: 'b32', b3p: 'b34', b3h: 'b34', b3t: 'b38', b3d: 'b38', b3k: 'b38', b3s: 'b38' }, lencana: 'bilangan3' },
  { id: 'aljabar3', pulau: 3, elemen: 'aljabar', nama: 'Aljabar', main: ['a31', 'a32', 'a33', 'a34'], bonus: ['a3n'], seq: ['a31', 'a32', 'a3n', 'a33', 'a34'], syarat: { a3n: 'a32' }, lencana: 'aljabar3' },
  { id: 'ukur3', pulau: 3, elemen: 'ukur', nama: 'Pengukuran', main: ['u31', 'u32', 'u33', 'u34', 'u35'], bonus: ['u3t', 'u3z', 'u3v'], seq: ['u31', 'u32', 'u33', 'u34', 'u3z', 'u35', 'u3t', 'u3v'], syarat: { u3t: 'u35', u3z: 'u34', u3v: 'u35' }, lencana: 'ukur3' },
  { id: 'geo3', pulau: 3, elemen: 'geo', nama: 'Geometri', main: ['g31', 'g32', 'g33', 'g34'], bonus: ['g3t', 'g3k', 'g3l'], seq: ['g31', 'g32', 'g3t', 'g33', 'g3k', 'g34', 'g3l'], syarat: { g3t: 'g32', g3k: 'g33', g3l: 'g34' }, lencana: 'geo3' },
  { id: 'data3', pulau: 3, elemen: 'data', nama: 'Data dan Peluang', main: ['d31', 'd32', 'd33', 'd34'], bonus: ['d3m', 'd3l', 'd3g'], seq: ['d31', 'd3m', 'd32', 'd3g', 'd3l', 'd33', 'd34'], syarat: { d3m: 'd31', d3g: 'd32', d3l: 'd32' }, lencana: 'data3' },
  // Pulau 4, Lembah Bilangan Bulat
  { id: 'bilangan4', pulau: 4, elemen: 'bilangan', nama: 'Bilangan', main: ['b41', 'b42', 'b43', 'b44', 'b45', 'b46', 'b47', 'b48'], bonus: ['b4o', 'b4p', 'b4e', 'b4c', 'b4f', 'b4d'], seq: ['b41', 'b42', 'b43', 'b4o', 'b4e', 'b44', 'b4c', 'b4f', 'b4p', 'b4d', 'b45', 'b46', 'b47', 'b48'], syarat: { b4o: 'b43', b4e: 'b43', b4p: 'b44', b4c: 'b44', b4f: 'b44', b4d: 'b44' }, lencana: 'bilangan4' },
  { id: 'aljabar4', pulau: 4, elemen: 'aljabar', nama: 'Aljabar', main: ['a41', 'a42', 'a43', 'a44', 'a45'], bonus: ['a4n', 'a4f'], seq: ['a41', 'a42', 'a4n', 'a43', 'a44', 'a4f', 'a45'], syarat: { a4n: 'a42', a4f: 'a44' }, lencana: 'aljabar4' },
  { id: 'ukur4', pulau: 4, elemen: 'ukur', nama: 'Pengukuran', main: ['u41', 'u42', 'u43', 'u44', 'u45'], bonus: ['u4v', 'u4s'], seq: ['u41', 'u42', 'u43', 'u44', 'u45', 'u4v', 'u4s'], syarat: { u4v: 'u45', u4s: 'u45' }, lencana: 'ukur4' },
  { id: 'geo4', pulau: 4, elemen: 'geo', nama: 'Geometri', main: ['g41', 'g42', 'g43', 'g44'], bonus: ['g4r', 'g4d', 'g4b'], seq: ['g41', 'g42', 'g4b', 'g43', 'g4r', 'g4d', 'g44'], syarat: { g4b: 'g42', g4r: 'g43', g4d: 'g43' }, lencana: 'geo4' },
  { id: 'data4', pulau: 4, elemen: 'data', nama: 'Data dan Peluang', main: ['d41', 'd42', 'd43', 'd44', 'd45'], bonus: ['d4p', 'd4e'], seq: ['d41', 'd42', 'd43', 'd4p', 'd44', 'd45', 'd4e'], syarat: { d4p: 'd43', d4e: 'd45' }, lencana: 'data4' },
  // Pulau 5, Gunung Fungsi
  { id: 'bilangan5', pulau: 5, elemen: 'bilangan', nama: 'Bilangan', main: ['b51', 'b52', 'b53', 'b54', 'b55', 'b56'], bonus: ['b5s', 'b5d', 'b5k', 'b5t', 'b5r'], seq: ['b51', 'b5s', 'b5k', 'b52', 'b5t', 'b53', 'b54', 'b55', 'b56', 'b5r', 'b5d'], syarat: { b5s: 'b51', b5k: 'b51', b5t: 'b52', b5r: 'b56', b5d: 'b56' }, lencana: 'bilangan5' },
  { id: 'aljabar5', pulau: 5, elemen: 'aljabar', nama: 'Aljabar', main: ['a51', 'a52', 'a53', 'a54', 'a55'], bonus: ['a5f', 'a5m', 'a5p'], seq: ['a51', 'a52', 'a5f', 'a5p', 'a53', 'a5m', 'a54', 'a55'], syarat: { a5f: 'a52', a5p: 'a52', a5m: 'a53' }, lencana: 'aljabar5' },
  { id: 'ukur5', pulau: 5, elemen: 'ukur', nama: 'Pengukuran', main: ['u51', 'u52', 'u53', 'u54', 'u55'], bonus: ['u5m', 'u5e', 'u5t'], seq: ['u51', 'u5t', 'u52', 'u5e', 'u53', 'u54', 'u55', 'u5m'], syarat: { u5t: 'u51', u5e: 'u52', u5m: 'u55' }, lencana: 'ukur5' },
  { id: 'geo5', pulau: 5, elemen: 'geo', nama: 'Geometri', main: ['g51', 'g52', 'g53', 'g54'], bonus: ['g5b', 'g5v', 'g5j'], seq: ['g51', 'g52', 'g53', 'g5v', 'g5j', 'g54', 'g5b'], syarat: { g5v: 'g53', g5j: 'g53', g5b: 'g54' }, lencana: 'geo5' },
  { id: 'data5', pulau: 5, elemen: 'data', nama: 'Data dan Peluang', main: ['d51', 'd52', 'd53', 'd54', 'd55'], bonus: ['d5b', 'd5k'], seq: ['d51', 'd52', 'd5b', 'd53', 'd54', 'd55', 'd5k'], syarat: { d5b: 'd52', d5k: 'd55' }, lencana: 'data5' },
  // Pulau 6, Kota Pythagoras
  { id: 'bilangan6', pulau: 6, elemen: 'bilangan', nama: 'Bilangan', main: ['b61', 'b62', 'b63', 'b64', 'b65'], bonus: ['b6m', 'b6b', 'b6n'], seq: ['b61', 'b6n', 'b62', 'b63', 'b64', 'b6b', 'b65', 'b6m'], syarat: { b6n: 'b61', b6b: 'b64', b6m: 'b65' }, lencana: 'bilangan6' },
  { id: 'aljabar6', pulau: 6, elemen: 'aljabar', nama: 'Aljabar', main: ['a61', 'a62', 'a63', 'a64', 'a65'], bonus: ['a6p', 'a6k', 'a6g', 'a6u'], seq: ['a61', 'a62', 'a63', 'a64', 'a6u', 'a65', 'a6p', 'a6k', 'a6g'], syarat: { a6u: 'a64', a6p: 'a65', a6k: 'a65', a6g: 'a65' }, lencana: 'aljabar6' },
  { id: 'ukur6', pulau: 6, elemen: 'ukur', nama: 'Pengukuran', main: ['u61', 'u62', 'u63', 'u64', 'u65'], bonus: ['u6g', 'u6s'], seq: ['u61', 'u6g', 'u62', 'u63', 'u64', 'u65', 'u6s'], syarat: { u6g: 'u61', u6s: 'u65' }, lencana: 'ukur6' },
  { id: 'geo6', pulau: 6, elemen: 'geo', nama: 'Geometri', main: ['g61', 'g62', 'g63', 'g64', 'g65', 'g66'], bonus: ['g6t', 'g6l', 'g6r', 'g6s', 'g6j'], seq: ['g61', 'g62', 'g63', 'g6r', 'g64', 'g65', 'g6t', 'g66', 'g6s', 'g6l', 'g6j'], syarat: { g6r: 'g63', g6t: 'g65', g6s: 'g66', g6l: 'g66', g6j: 'g66' }, lencana: 'geo6' },
  { id: 'data6', pulau: 6, elemen: 'data', nama: 'Data dan Peluang', main: ['d61', 'd62', 'd63', 'd64', 'd65'], bonus: ['d6l', 'd6b'], seq: ['d61', 'd62', 'd63', 'd64', 'd6l', 'd6b', 'd65'], syarat: { d6l: 'd64', d6b: 'd64' }, lencana: 'data6' },
];
/** Pulau yang sudah dibangun, dengan nama di Jalur Indonesia. Untuk nama menurut jalur anak, pakai pulauDi() di store.ts. */
export const PULAU_ISI = [
  { no: 1, nama: namaTempat(1), kelas: 'Kelas 1–2', fase: 'Fase A', misi: 'Misi Warung Mini' },
  { no: 2, nama: namaTempat(2), kelas: 'Kelas 3–4', fase: 'Fase B', misi: 'Misi Pesta Kelas' },
  { no: 3, nama: namaTempat(3), kelas: 'Kelas 5–6', fase: 'Fase C', misi: 'Misi Taman Sekolah' },
  { no: 4, nama: namaTempat(4), kelas: 'Kelas 7', fase: 'Fase D awal', misi: 'Misi Peta Harta Karun' },
  { no: 5, nama: namaTempat(5), kelas: 'Kelas 8', fase: 'Fase D tengah', misi: 'Misi Paket Data Termurah' },
  { no: 6, nama: namaTempat(6), kelas: 'Kelas 9', fase: 'Fase D akhir', misi: 'Misi Tangga Pemadam' },
];
/** Pulau yang cocok untuk satu kelas: SD dua kelas per pulau, SMP satu kelas per pulau (kelas 7 Pulau 4, kelas 8 Pulau 5, kelas 9 Pulau 6). */
export const pulauKelas = (kelas: number) => (kelas <= 6 ? Math.max(1, Math.ceil(kelas / 2)) : kelas - 3);
/** Fase Kurikulum Merdeka menurut kelas: A (1-2), B (3-4), C (5-6), D (7-9), E (10), F (11-12). */
export const faseKelas = (kelas: number) => 'Fase ' + (kelas <= 6 ? 'ABC'[Math.ceil(kelas / 2) - 1] ?? 'A' : kelas <= 9 ? 'D' : kelas === 10 ? 'E' : 'F');
/** Pulau untuk satu kelas yang sudah bisa dimainkan. Kelas yang pulaunya belum dibangun memakai pulau terakhir. */
export const pulauMain = (kelas: number) => Math.min(PULAU_ISI.length, pulauKelas(kelas));
/** Nama kesembilan pulau di peta dunia, termasuk yang belum dibangun. */
export const NAMA_PULAU = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((no) => namaTempat(no));
export const zonaPulau = (p: number): InfoZona[] => ZONA.filter((z) => z.pulau === p);
/** Elemen CP (zona di Pulau 1) dipakai sebagai nama bidang di tes penempatan. */
export const ELEMEN = zonaPulau(1);
/** Level wajib satu zona di kedua jalur: tangga utama ditambah level sisipan. */
export const wajibZona = (z: InfoZona): NodeId[] => (z.sisip ? [...z.main, ...z.sisip] : z.main);
export const ZONA_BY = Object.fromEntries(ZONA.map((z) => [z.id, z])) as Record<ZonaId, InfoZona>;

export function soal(nodeId: NodeId): Soal { return NODE[nodeId].gen(); }

// Tes penempatan adaptif per bidang (elemen CP), memakai tangga level lintas pulau: level utama Pulau 1 lalu Pulau 2.
// Bilangan: dua benar berturut naik satu level, satu salah turun satu level, paling banyak 10 soal.
// Bidang lain: satu benar naik, satu salah turun; berhenti di belokan pertama, paling banyak 6 soal.
// Titik awal menurut kelas: kelas ganjil di awal pulaunya (kelas 1 Pulau 1, kelas 3 Pulau 2, kelas 5 Pulau 3), kelas genap SD sedikit lebih tinggi.
// Kelas 7 mulai di awal Pulau 4, kelas 8 di awal Pulau 5, kelas 9 di awal Pulau 6. Kelas yang pulaunya belum dibangun mulai di awal pulau terakhir yang sudah ada.
export const tangga = (elemen: ZonaId): NodeId[] => ZONA.filter((z) => z.elemen === elemen).sort((a, b) => a.pulau - b.pulau).flatMap((z) => z.main);
export function tesBaru(kelas: number, zona: ZonaId = 'bilangan'): Tes {
  const T = tangga(zona), L = T.length, bil = zona === 'bilangan';
  const geser = bil ? 2 : 1;
  const pulau = Math.min(PULAU_ISI.length, pulauKelas(kelas));
  const awal = ZONA.filter((z) => z.elemen === zona && z.pulau < pulau).reduce((n, z) => n + z.main.length, 0);
  const level = Math.min(L, awal + 1 + (kelas % 2 === 0 && kelas <= 6 && pulauKelas(kelas) <= PULAU_ISI.length ? geser : 0));
  const dasar = { zona, L, runtun: 0, arah: 0, belokan: 0, n: 0, lulus: {}, riwayat: [] };
  if (bil) return { ...dasar, perlu: 2, maks: 10, maxBelok: 3, maxSalahDasar: 3, level };
  return { ...dasar, perlu: 1, maks: 6, maxBelok: 1, maxSalahDasar: 1, level };
}
/** Soal untuk level yang sedang dites. */
export const tesSoal = (t: Tes): Soal => soal(tangga(t.zona)[t.level - 1]);
export function tesJawab(t: Tes, benar: boolean): Tes {
  t.n++;
  t.riwayat.push({ level: t.level, benar });
  let arahBaru = 0;
  if (benar) {
    t.runtun++;
    if (t.runtun >= t.perlu) {
      t.lulus[t.level] = true;
      t.runtun = 0;
      if (t.level < t.L) { t.level++; arahBaru = 1; } else { t.selesai = true; }
    }
  } else {
    t.runtun = 0;
    if (t.level > 1) { t.level--; arahBaru = -1; } else { t.salahDasar = (t.salahDasar || 0) + 1; if (t.salahDasar >= t.maxSalahDasar) t.selesai = true; }
  }
  if (arahBaru) {
    if (t.arah && arahBaru !== t.arah) t.belokan++;
    t.arah = arahBaru;
  }
  // Level yang sudah lulus tidak perlu diulang: turun ke level yang sudah lulus berarti tes selesai.
  if (arahBaru === -1 && t.lulus[t.level]) t.selesai = true;
  if (t.n >= t.maks || t.belokan >= t.maxBelok) t.selesai = true;
  return t;
}
/** Nomor level pertama satu bidang di pulau tertentu, dihitung dari 1 di tangga bidang itu. */
export const awalBidang = (elemen: ZonaId, pulau: number) => 1 + ZONA.filter((z) => z.elemen === elemen && z.pulau < pulau).reduce((n, z) => n + z.main.length, 0);
/** Pulau tempat level ke-`level` di tangga satu bidang. Di atas level terakhir: satu lebih dari pulau terakhir. */
export const pulauLevel = (elemen: ZonaId, level: number) => { const id = tangga(elemen)[level - 1]; return id ? ZONA_BY[NODE[id].zona].pulau : PULAU_ISI.length + 1; };
// Level mulai = level pertama yang belum lulus, dengan semua level di bawahnya lulus.
export function tesHasil(t: Tes): { mulai: number; lulusSampai: number } {
  // Tidak ada yang lulus: mulai di awal pulau tempat tes berhenti. Pulau di bawahnya belum diuji, jadi tidak ditandai dikuasai, tapi juga bukan titik mulai.
  if (!Object.keys(t.lulus).length) return { mulai: awalBidang(t.zona, pulauLevel(t.zona, t.level)), lulusSampai: 0 };
  let mulai = 1;
  while (mulai <= t.L && t.lulus[mulai]) mulai++;
  // Level di bawah level tertinggi yang lulus dianggap dikuasai juga (prasyarat).
  const tertinggi = Math.max(0, ...Object.keys(t.lulus).map(Number));
  if (tertinggi >= mulai) mulai = Math.min(t.L + 1, tertinggi + 1);
  return { mulai, lulusSampai: mulai - 1 };
}

// Gerbang pulau: tantangan campuran sebelum pindah ke pulau berikutnya. Dua soal dari setiap zona pulau sebelumnya,
// diambil dari dua level utama terakhir zona itu. Lulus jika minimal 8 dari 10 benar di percobaan pertama tanpa petunjuk tingkat 4 ke atas.
export const GERBANG_SOAL = 10, GERBANG_LULUS = 8, GERBANG_PETUNJUK = 3;
export function soalGerbang(keP: number): Soal[] {
  return shuffle(zonaPulau(keP - 1).flatMap((z) => z.main.slice(-2).map((id) => soal(id))));
}
export function lulusGerbang(hasil: HasilSoal[]): boolean {
  return hasil.filter((h) => h.pertamaBenar && h.petunjuk < 4).length >= GERBANG_LULUS;
}

// Bintang satu level: 1 selesai, 2 jika 80 persen benar, 3 jika 80 persen benar tanpa petunjuk tingkat 4 ke atas.
export function bintang(hasil: HasilSoal[]): number {
  const n = hasil.length;
  const benar = hasil.filter((h) => h.pertamaBenar).length;
  if (benar / n < 0.8) return 1;
  if (hasil.some((h) => h.petunjuk >= 4)) return 2;
  return 3;
}
export function xpSoal(h: HasilSoal): number {
  if (!h.selesai) return 0;
  return h.pertamaBenar && h.petunjuk < 3 ? 10 : 5;
}

// ---------- Misi Warung Mini ----------
export const BARANG: Barang[] = [
  { id: 'permen', nama: 'Permen', harga: [1, 2, 3] },
  { id: 'kue', nama: 'Kue', harga: [4, 5, 6] },
  { id: 'jus', nama: 'Jus', harga: [3, 4, 6] },
  { id: 'pensil', nama: 'Pensil', harga: [5, 7, 8] },
];
const PEMBELI = ['Pak Ujang', 'Bu Siti', 'Dimas', 'Kak Rina', 'Nenek Ijah', 'Raka'];
// Tiga pembeli, masing-masing membeli dua barang. Barang terlaris dibuat tunggal.
export function pembeliHari(harga: Harga): Hari {
  for (let coba = 0; coba < 200; coba++) {
    const nama = shuffle(PEMBELI).slice(0, 3);
    const daftar: Pembeli[] = nama.map((n) => {
      const x = pick(BARANG).id;
      const y = Math.random() < 0.25 ? x : pick(BARANG).id;
      const items = x === y ? [{ id: x, n: 2 }] : [{ id: x, n: 1 }, { id: y, n: 1 }];
      const total = items.reduce((s, it) => s + harga[it.id] * it.n, 0);
      const bayar = total < 10 ? 10 : 20;
      return { nama: n, items, total, bayar, kembali: bayar - total };
    });
    const hitung: Record<string, number> = {};
    for (const p of daftar) for (const it of p.items) hitung[it.id] = (hitung[it.id] || 0) + it.n;
    const mx = Math.max(...Object.values(hitung));
    const juara = Object.keys(hitung).filter((k) => hitung[k] === mx);
    if (juara.length === 1 && daftar.every((p) => p.total <= 18 && p.kembali > 0)) return { daftar, hitung, terlaris: juara[0] };
  }
  throw new Error('gagal menyusun pembeli');
}

// Petunjuk untuk total belanja dua barang
export function petunjukTotal(p: Pembeli, harga: Harga): { a: number; b: number; hints: string[]; mistakes: Calon[] } {
  const [a, b] = p.items.length === 2 ? [harga[p.items[0].id], harga[p.items[1].id]] : [harga[p.items[0].id], harga[p.items[0].id]];
  const h = petunjukTambah(a, b);
  h[0] = 'Kita perlu menjumlahkan harga barang yang dibeli ' + p.nama + ': ' + a + ' koin dan ' + b + ' koin.';
  return { a, b, hints: h, mistakes: salahTambah(a, b) };
}
export function petunjukKembali(p: Pembeli): { hints: string[]; mistakes: Calon[]; hintVisual: Visual } {
  const { total, bayar } = p;
  let c, e;
  do { c = ri(2, 9) + (bayar === 20 ? 10 : 0); e = bayar; } while (c === total);
  const langkah = Array.from({ length: e - c }, (_, i) => c + 1 + i).join(', ');
  return {
    hints: [
      p.nama + ' membayar ' + bayar + ' koin untuk belanja ' + total + ' koin. Kita cari berapa koin yang dikembalikan.',
      'Kembalian adalah selisih ' + bayar + ' dan ' + total + '. Coba hitung maju dari ' + total + ' sampai ' + bayar + '.',
      'Lihat garis bilangan. Mulai dari ' + total + ', hitung berapa lompatan sampai ' + bayar + '.',
      'Dari ' + total + ', lompatan pertama sampai di ' + (total + 1) + '. Itu 1. Teruskan sampai ' + bayar + ' sambil menghitung lompatannya.',
      'Contoh: belanja ' + c + ' koin, bayar ' + e + ' koin. Hitung maju ' + langkah + ': ada ' + (e - c) + ' lompatan, jadi kembaliannya ' + (e - c) + ' koin. Sekarang coba soalmu.',
    ],
    mistakes: [
      { v: bayar - total + 1, why: 'Hampir! Saat menghitung maju dari ' + total + ', jangan ikut menghitung ' + total + ' sendiri.' },
      { v: bayar - total - 1, why: 'Hampir! Hitung lompatannya sampai benar-benar tiba di ' + bayar + '.' },
      { v: bayar + total, why: 'Sepertinya kamu menambah. Kembalian artinya uang bayar dikurangi harga belanja.' },
      { v: total, why: 'Itu harga belanjanya. Kita mencari kembaliannya.' },
    ],
    hintVisual: { type: 'line', ...jendela(total, bayar), mark: total },
  };
}

// =====================================================================
// Empat zona lain Pulau Hitung: Aljabar, Pengukuran, Geometri, Data dan Peluang.
// Pola tiap soal sama dengan zona Bilangan: kunci, pengecoh dengan penjelasan,
// lima tingkat petunjuk (petunjuk 1 sampai 4 tidak menyebut jawaban), dan gambar bantu.
// =====================================================================

export interface Tok { s: string; c: string }
export interface Pita { c: string; dari: number; p: number }
export interface BarisUkur { benda: string; p: number; u?: number }
export interface Timbang { kiri: string; kanan: string; turun: 'kiri' | 'kanan' }
export type VisualZona =
  | { type: 'pola'; seq: (Tok | null)[]; unit?: number; nomor?: boolean }
  | { type: 'tok'; t: Tok }
  | { type: 'neraca'; kiri: (number | null)[]; kanan: (number | null)[]; tanya?: boolean }
  | { type: 'kelompok'; g: number; n: number; bantu?: boolean }
  | { type: 'pita'; pita: Pita[]; tegak?: boolean; grid?: boolean; bantu?: boolean }
  | { type: 'timbangan'; t: Timbang[]; panah?: boolean }
  | { type: 'gelas'; isi: number[]; bantu?: boolean }
  | { type: 'ukur'; baris: BarisUkur[]; satuan: string; tampil: 'semua' | 'satu' | 'tanda'; nomor?: boolean }
  | { type: 'waktu' }
  | { type: 'hari'; dari: number; ke: number }
  | { type: 'jam'; h: number; m: number; bantu?: boolean }
  | { type: 'uang'; kiri: number[]; kanan?: number[]; urut?: boolean }
  | { type: 'bangun'; s: string; rot: number; c: string; tandai?: boolean }
  | { type: 'ruang'; s: string; c: string }
  | { type: 'benda3'; id: string }
  | { type: 'datarRuang'; datar: string; ruang: string }
  | { type: 'potong'; f: string; tandai?: 'semua' | 'satu' }
  | { type: 'gabung'; g: string; satukan?: boolean }
  | { type: 'rak'; atas: string[]; bawah?: string[]; arah?: boolean }
  | { type: 'simetri'; f: string; garis?: 'v' | 'h'; lipat?: boolean }
  | { type: 'sebar'; items: Tok[]; kelompok?: 'c' | 's' }
  | { type: 'turus'; baris: { label: string; n: number }[]; bantu?: boolean }
  | { type: 'turus1'; n: number }
  | { type: 'pikto'; baris: { id: string; n: number }[]; bantu?: boolean }
  | { type: 'koin'; hasil: string[]; bantu?: boolean }
  | { type: 'putar'; warna: string[] };

const besar1 = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const lainDari = <T,>(arr: T[], kecuali: T[]): T[] => arr.filter((x) => !kecuali.includes(x));

// ---------- Aljabar: pola gambar, warna, dan gerak ----------
export const BENTUK = ['lingkaran', 'segitiga', 'persegi', 'bintang'];
export const WARNA = ['merah', 'biru', 'kuning', 'hijau'];
export const GERAK: Record<string, string> = { tepuk: 'tepuk tangan', hentak: 'hentak kaki', jentik: 'jentik jari', lompat: 'lompat' };
export const namaTok = (t: Tok): string => (t.c ? t.s + ' ' + t.c : GERAK[t.s] || t.s);
const kunciTok = (t: Tok): string => t.s + '-' + t.c;
const STRUKTUR = ['AB', 'AAB', 'ABB', 'ABC', 'AABB'];
const KEMBAR_POLA = [
  ['apel', 'jeruk', 'jeruk'], ['payung', 'topi'], ['kucing', 'kucing', 'ayam'], ['bulan', 'awan', 'bintang'],
];

function buatUnit(gerak: boolean): Tok[] {
  const st = pick(STRUKTUR);
  const k = new Set(st.split('')).size;
  let toks: Tok[];
  if (gerak) toks = shuffle(Object.keys(GERAK)).slice(0, k).map((s) => ({ s, c: '' }));
  else {
    const mode = pick(['warna', 'bentuk', 'dua']);
    const bs = shuffle(BENTUK), ws = shuffle(WARNA);
    toks = Array.from({ length: k }, (_, i) => ({ s: mode === 'warna' ? bs[0] : bs[i], c: mode === 'bentuk' ? ws[0] : ws[i] }));
  }
  return st.split('').map((ch) => toks[ch.charCodeAt(0) - 65]);
}

function calonTok(t: Tok, why: string): Calon {
  return { v: kunciTok(t), label: besar1(namaTok(t)), why, gambar: { type: 'tok', t } };
}

function genPola(node: NodeId, gerak: boolean): Soal {
  const unit = buatUnit(gerak), u = unit.length;
  const tengah = Math.random() < 0.35;
  const L = tengah ? Math.max(6, u * 3) : u * 2 + ri(0, u - 1);
  const full = Array.from({ length: L + 1 }, (_, i) => unit[i % u]);
  const pos = tengah ? ri(1, L - 2) : L;
  const ans = full[pos];
  const seq: (Tok | null)[] = (tengah ? full.slice(0, L) : full.slice(0, L)).map((t, i) => (i === pos ? null : t));
  if (!tengah) seq.push(null);
  const dipakai = new Set(unit.map(kunciTok));
  const cands: Calon[] = [];
  for (const t of unit) if (kunciTok(t) !== kunciTok(ans)) cands.push(calonTok(t, 'Benda itu ada di pola, tetapi bukan gilirannya sekarang. Sebut pola dari awal sekali lagi.'));
  if (gerak) {
    for (const s of shuffle(Object.keys(GERAK))) if (!dipakai.has(s + '-')) cands.push(calonTok({ s, c: '' }, 'Gerakan itu tidak ada di pola ini.'));
  } else {
    const lainWarna = WARNA.filter((c) => !dipakai.has(ans.s + '-' + c));
    if (lainWarna.length) cands.push(calonTok({ s: ans.s, c: pick(lainWarna) }, 'Bentuknya cocok, tetapi warnanya belum. Lihat warna pada pola.'));
    const lainBentuk = BENTUK.filter((s) => !dipakai.has(s + '-' + ans.c));
    if (lainBentuk.length) cands.push(calonTok({ s: pick(lainBentuk), c: ans.c }, 'Warnanya cocok, tetapi bentuknya belum. Lihat bentuk pada pola.'));
    for (let i = 0; i < 6; i++) {
      const t = { s: pick(BENTUK), c: pick(WARNA) };
      if (!dipakai.has(kunciTok(t))) cands.push(calonTok(t, 'Benda itu tidak ada di pola ini.'));
    }
  }
  const choices = susunP(calonTok(ans, null as unknown as string), shuffle(cands.slice(0, Math.max(1, u - 1))).concat(shuffle(cands.slice(u - 1))), 4);
  const kata = gerak ? 'gerakan' : 'benda';
  const prompt = tengah ? (gerak ? 'Gerakan apa yang hilang dari pola?' : 'Benda apa yang hilang dari pola?') : (gerak ? 'Gerakan apa berikutnya?' : 'Benda apa berikutnya?');
  const say = 'Lihat polanya: ' + seq.map((t) => (t ? namaTok(t) : 'tanda tanya')).join(', ') + '. ' + prompt;
  const ke = (pos % u) + 1;
  const tw = pick(KEMBAR_POLA);
  const twSeq = Array.from({ length: tw.length * 2 + 1 }, (_, i) => tw[i % tw.length]);
  return {
    node, kind: tengah ? 'polaTengah' : 'polaNext', prompt, say, visual: { type: 'pola', seq }, answer: kunciTok(ans), choices,
    hints: [
      (tengah ? 'Ada satu ' + kata + ' yang hilang dari pola.' : 'Kita mencari ' + kata + ' sesudah yang terakhir.') + ' Pola artinya ada bagian yang berulang terus.',
      'Coba sebut polanya dari awal sambil menunjuk. Kapan polanya mulai berulang?',
      'Lihat garis pemisah. Setiap kelompok berisi bagian yang berulang.',
      'Bagian yang berulang ada ' + u + ' ' + kata + '. Tanda tanya ada di urutan ke-' + ke + ' dalam kelompoknya. Lihat urutan ke-' + ke + ' di kelompok lain yang lengkap.',
      'Contoh: ' + twSeq.slice(0, -1).join(', ') + ', lalu ' + twSeq[twSeq.length - 1] + ', karena bagian yang berulang adalah ' + tw.join(', ') + '. Sekarang coba soalmu.',
    ],
    hintVisual: { type: 'pola', seq, unit: u },
  };
}

function genA1(): Soal { return genPola('a1', false); }

function genA2(): Soal {
  if (Math.random() < 0.7) return genPola('a2', true);
  // Bagian yang berulang ada berapa gerakan?
  const unit = buatUnit(true), u = unit.length;
  const L = u * (u === 2 ? 3 : 2);
  const seq = Array.from({ length: L }, (_, i) => unit[i % u]);
  const lain = pick([2, 3, 4].filter((x) => x !== u));
  return {
    node: 'a2', kind: 'polaSatuan', prompt: 'Bagian yang berulang ada berapa gerakan?',
    say: 'Lihat polanya: ' + seq.map(namaTok).join(', ') + '. Bagian yang berulang ada berapa gerakan?',
    visual: { type: 'pola', seq }, answer: u,
    choices: susun(u, [
      { v: L, why: 'Itu banyak semua gerakan. Kita mencari satu bagian yang berulang saja.' },
      { v: u * 2, why: 'Itu dua kali bagian yang berulang. Cari bagian terpendek yang terus diulang.' },
      { v: lain, why: 'Coba bagi polanya per ' + lain + ' gerakan. Apakah setiap bagian sama persis?' },
      { v: u + 1, why: 'Hampir! Lihat lagi di mana pola mulai berulang.' },
    ], 4, { max: 20 }),
    hints: [
      'Pola gerakan ini terus mengulang satu bagian. Kita mencari berapa gerakan di bagian itu.',
      'Coba kelompokkan per 2 gerakan. Apakah setiap kelompok sama persis? Kalau tidak, coba per 3, lalu per 4.',
      'Lihat garis pemisah. Setiap kelompok sama persis.',
      'Gerakan pertama adalah ' + namaTok(unit[0]) + '. Tutup gerakan satu per satu sampai sisanya kembali seperti awal pola. Hitung gerakan yang kamu tutup.',
      'Contoh: tepuk, tepuk, hentak, tepuk, tepuk, hentak. Bagian tepuk, tepuk, hentak berulang, jadi bagiannya ada 3 gerakan. Sekarang coba soalmu.',
    ],
    hintVisual: { type: 'pola', seq, unit: u },
  };
}

// A3: makna tanda sama dengan, seperti timbangan seimbang
function genA3(): Soal {
  const r = Math.random();
  const kembarSama = () => {
    const c = ri(6, 12), d = ri(2, c - 2);
    return 'Contoh: ' + c + ' = ' + d + ' + __. Dari ' + d + ' hitung maju sampai ' + c + ': ada ' + (c - d) + ' langkah. Jadi ' + c + ' = ' + d + ' + ' + (c - d) + '. Sekarang coba soalmu.';
  };
  const satu = 'Tanda = artinya nilai di kiri sama banyak dengan nilai di kanan, seperti timbangan yang seimbang.';
  if (r < 0.3) { // a = b + __
    const a = ri(5, 20), b = ri(1, a - 1), ans = a - b;
    return {
      node: 'a3', kind: 'samaKanan', prompt: a + ' = ' + b + ' + __', say: a + ' sama dengan ' + b + ' tambah titik-titik',
      visual: { type: 'neraca', kiri: [a], kanan: [b, null] }, answer: ans,
      choices: susun(ans, [
        { v: a + b, why: 'Bilangan di kiri tanda = adalah nilai keseluruhan. ' + b + ' + __ harus sama dengan ' + a + '.' },
        { v: a, why: 'Itu bilangan di kiri. Kita mencari yang perlu ditambahkan ke ' + b + '.' },
        { v: ans + 1, why: 'Hampir! Saat menghitung maju dari ' + b + ', jangan ikut menghitung ' + b + ' sendiri.' },
        { v: ans - 1, why: 'Hampir! Hitung langkahnya sampai benar-benar tiba di ' + a + '.' },
      ], 4, { max: 40 }),
      hints: [satu, 'Di kiri ada ' + a + '. Di kanan sudah ada ' + b + '. Berapa lagi supaya kanan sama banyak dengan kiri?',
        'Lihat timbangan. Hitung titik di kiri, lalu bayangkan titik di kanan ditambah sampai sama banyak.',
        'Mulai dari ' + b + ', hitung maju satu per satu sampai ' + a + '. Hitung berapa langkahnya.', kembarSama()],
      hintVisual: { type: 'neraca', kiri: [a], kanan: [b, null] },
    };
  }
  if (r < 0.55) { // a + b = __ + c
    let a, b, c;
    do { a = ri(2, 10); b = ri(2, 10); c = ri(1, a + b - 1); } while (a + b > 20 || c === a || c === b);
    const s = a + b, ans = s - c;
    return {
      node: 'a3', kind: 'duaSisi', prompt: a + ' + ' + b + ' = __ + ' + c, say: a + ' tambah ' + b + ' sama dengan titik-titik tambah ' + c,
      visual: { type: 'neraca', kiri: [a, b], kanan: [null, c] }, answer: ans,
      choices: susun(ans, [
        { v: s, why: 'Itu nilai ' + a + ' + ' + b + '. Tanda = bukan perintah menulis hasil, tetapi artinya kedua sisi sama banyak. __ + ' + c + ' juga harus bernilai ' + s + '.' },
        { v: s + c, why: 'Sepertinya kamu menjumlahkan semua bilangan. Ingat, kedua sisi harus sama banyak.' },
        { v: ans + 1, why: 'Hampir! Coba periksa lagi: apakah kedua sisi sudah sama banyak?' },
        { v: ans - 1, why: 'Hampir! Coba periksa lagi: apakah kedua sisi sudah sama banyak?' },
      ], 4, { max: 40 }),
      hints: [satu, 'Hitung dulu sisi kiri, yaitu ' + a + ' + ' + b + '. Sisi kanan harus sama banyak dengan itu.',
        'Lihat timbangan. Kedua piring harus berisi titik yang sama banyak.',
        'Sisi kiri bernilai ' + s + '. Di kanan sudah ada ' + c + '. Mulai dari ' + c + ', hitung maju sampai ' + s + '.',
        'Contoh: 4 + 5 = __ + 6. Sisi kiri bernilai 9. Dari 6 ke 9 ada 3 langkah, jadi 4 + 5 = 3 + 6. Sekarang coba soalmu.'],
      hintVisual: { type: 'neraca', kiri: [a, b], kanan: [null, c] },
    };
  }
  if (r < 0.7) { // __ = a + b
    let a, b;
    do { a = ri(2, 12); b = ri(2, 9); } while (a + b > 20);
    const ans = a + b, big = Math.max(a, b), small = Math.min(a, b);
    return {
      node: 'a3', kind: 'kiriKosong', prompt: '__ = ' + a + ' + ' + b, say: 'titik-titik sama dengan ' + a + ' tambah ' + b,
      visual: { type: 'neraca', kiri: [null], kanan: [a, b] }, answer: ans,
      choices: susun(ans, salahTambah(a, b), 4, { max: 40 }),
      hints: [satu, 'Tanda = boleh ada di depan. Bilangan di kiri harus sama banyak dengan ' + a + ' + ' + b + '.',
        'Lihat timbangan. Hitung semua titik di piring kanan.',
        'Mulai dari ' + big + ', lalu hitung maju ' + small + ' langkah.',
        'Contoh: __ = 6 + 3. Dari 6 maju 3 langkah: 7, 8, 9. Jadi 9 = 6 + 3. Sekarang coba soalmu.'],
      hintVisual: { type: 'neraca', kiri: [null], kanan: [a, b] },
    };
  }
  // Benar atau salah?
  const jenis = ri(0, 5);
  let kiri: number[], kanan: number[];
  if (jenis === 0) { const b = ri(2, 9), c = ri(2, 9); kiri = [b + c]; kanan = [b, c]; }
  else if (jenis === 1) { let a, b; do { a = ri(2, 9); b = ri(2, 9); } while (a === b); kiri = [a, b]; kanan = [b, a]; }
  else if (jenis === 2) { let a, b, c; do { a = ri(2, 9); b = ri(2, 9); c = ri(1, a + b - 1); } while (c === a || c === b); kiri = [a, b]; kanan = [c, a + b - c]; }
  else if (jenis === 3) { const a = ri(2, 9), b = ri(2, 9), c = ri(1, 5); kiri = [a, b]; kanan = [a + b, c]; } // salah kaprah "tanda = berarti hasilnya"
  else if (jenis === 4) { const b = ri(2, 9), c = ri(2, 9); kiri = [b + c + pick([-2, -1, 1, 2])]; kanan = [b, c]; }
  else { let a, b, c, d; do { a = ri(2, 9); b = ri(2, 9); c = ri(2, 9); d = ri(2, 9); } while (a + b === c + d || Math.abs(a + b - c - d) > 3 || a + b > 20 || c + d > 20); kiri = [a, b]; kanan = [c, d]; }
  if (Math.random() < 0.5 && jenis !== 3) [kiri, kanan] = [kanan, kiri];
  const L = kiri.reduce((x, y) => x + y, 0), R = kanan.reduce((x, y) => x + y, 0);
  const benar = L === R;
  const kal = kiri.join(' + ') + ' = ' + kanan.join(' + ');
  return {
    node: 'a3', kind: 'benarSalah', prompt: 'Benar atau salah? ' + kal, say: 'Benar atau salah? ' + kal,
    visual: null, answer: benar ? 'benar' : 'salah',
    choices: [
      { v: 'benar', label: 'Benar', why: benar ? null : 'Hitung nilai kedua sisi. Kalau tidak sama banyak, kalimatnya salah.' + (jenis === 3 ? ' Tanda = bukan perintah menulis hasil.' : '') },
      { v: 'salah', label: 'Salah', why: benar ? 'Hitung nilai kedua sisi. Kalau sama banyak, kalimatnya benar, walaupun bilangannya ditulis berbeda.' : null },
    ],
    hints: ['Kalimat ini benar kalau nilai di kiri tanda = sama banyak dengan nilai di kanan.',
      'Hitung nilai sisi kiri dulu, lalu hitung nilai sisi kanan.',
      'Lihat timbangan. Apakah titik di kiri dan di kanan sama banyak?',
      'Sisi kiri bernilai ' + L + '. Sisi kanan bernilai ' + R + '. Apakah keduanya sama banyak?',
      'Contoh: 3 + 4 = 7 + 1. Kiri bernilai 7, kanan bernilai 8. Tidak sama banyak, jadi kalimat itu salah. Sekarang coba soalmu.'],
    hintVisual: { type: 'neraca', kiri, kanan, tanya: true },
  };
}

// Tambahan: kelompok sama banyak, kali 2, 5, 10
function genAB(): Soal {
  const g = pick([2, 5, 10]);
  const n = g === 2 ? ri(2, 10) : g === 5 ? ri(2, 6) : ri(2, 5);
  const ans = g * n;
  const r = Math.random();
  const lompat = Array.from({ length: n - 1 }, (_, i) => g * (i + 1));
  const g2 = g === 5 ? 2 : 5, n2 = g === 5 ? 4 : 3;
  const tw = 'Contoh: ' + n2 + ' kelompok berisi ' + g2 + ' sama dengan ' + n2 + ' × ' + g2 + '. Lompat ' + g2 + ': ' + Array.from({ length: n2 }, (_, i) => g2 * (i + 1)).join(', ') + '. Jadi semuanya ' + g2 * n2 + '. Sekarang coba soalmu.';
  if (r < 0.3) {
    return {
      node: 'ab', kind: 'ulangKali', prompt: Array(n).fill(g).join(' + ') + ' = __ × ' + g, say: Array(n).fill(g).join(' tambah ') + ' sama dengan titik-titik kali ' + g,
      visual: { type: 'kelompok', g, n }, answer: n,
      choices: susun(n, [
        { v: ans, why: 'Itu hasil penjumlahannya. Kita mencari berapa kali ' + g + ' ditambahkan.' },
        { v: g, why: 'Itu isi setiap kelompok. Kita mencari banyak kelompoknya.' },
        { v: n + 1, why: 'Hampir! Hitung lagi berapa kali ' + g + ' ditulis.' },
        { v: n - 1, why: 'Hampir! Hitung lagi berapa kali ' + g + ' ditulis.' },
      ], 4, { max: 100 }),
      hints: ['Kalimat kali menyingkat penjumlahan berulang. __ × ' + g + ' artinya ' + g + ' ditambahkan berkali-kali.',
        'Berapa kali bilangan ' + g + ' ditulis di sisi kiri?', 'Lihat kelompoknya. Setiap kelompok berisi ' + g + '.',
        'Tunjuk setiap ' + g + ' di sisi kiri sambil menghitung 1, 2, 3, dan seterusnya.', tw],
      hintVisual: { type: 'kelompok', g, n, bantu: true },
    };
  }
  const kal = r < 0.65;
  return {
    node: 'ab', kind: kal ? 'kali' : 'kelompok',
    prompt: kal ? n + ' × ' + g + ' = ?' : 'Ada ' + n + ' kelompok. Setiap kelompok berisi ' + g + '. Berapa semuanya?',
    say: kal ? n + ' kali ' + g + ' sama dengan berapa?' : undefined,
    visual: { type: 'kelompok', g, n }, answer: ans,
    choices: susun(ans, [
      { v: g + n, why: 'Sepertinya kamu menjumlahkan banyak kelompok dan isinya. Setiap kelompok berisi ' + g + ', jadi lompat ' + g + ' sebanyak ' + n + ' kali.' },
      { v: ans - g, why: 'Ada satu kelompok yang terlewat. Hitung lagi kelompoknya.' },
      { v: ans + g, why: 'Kelebihan satu kelompok. Hitung lagi kelompoknya.' },
      { v: n, why: 'Itu banyak kelompoknya. Kita mencari banyak semuanya.' },
    ], 4, { max: 100 }),
    hints: [(kal ? n + ' × ' + g + ' artinya ' + n + ' kelompok, masing-masing berisi ' + g + '.' : 'Ada ' + n + ' kelompok yang sama banyak.') + ' Kita mencari banyak semuanya.',
      'Setiap kelompok berisi ' + g + '. Bisakah kamu menghitung lompat ' + g + '?',
      'Lihat angka kecil di bawah kelompok. Hitung terus lompat ' + g + ' sampai kelompok terakhir.',
      'Lompat ' + g + ' mulai dari ' + g + ': ' + lompat.join(', ') + ', lalu satu lompatan lagi.', tw],
    hintVisual: { type: 'kelompok', g, n, bantu: true },
  };
}

// ---------- Pengukuran ----------
export const WARNA_PITA = ['merah', 'biru', 'kuning', 'hijau', 'ungu'];

function genU1(): Soal {
  const r = Math.random();
  const tiga = r >= 0.3;
  const tegak = r >= 0.55 && r < 0.75;
  const tidakRata = r >= 0.75;
  const k = tiga ? 3 : 2;
  const cs = shuffle(WARNA_PITA).slice(0, k);
  let ps: number[];
  do { ps = Array.from({ length: k }, () => ri(3, tidakRata ? 9 : 12)); } while (new Set(ps).size < k);
  const panjang = Math.random() < 0.6;
  const target = panjang ? Math.max(...ps) : Math.min(...ps);
  let dari = ps.map(() => 0);
  if (tidakRata) {
    // Pita jawaban dimulai paling kiri, pita lain digeser sehingga ujung kanannya menipu mata.
    for (let coba = 0; coba < 50; coba++) {
      dari = ps.map(() => ri(0, 4));
      const ujung = ps.map((p, i) => p + dari[i]);
      const iT = ps.indexOf(target);
      const tipu = panjang ? ujung[iT] < Math.max(...ujung) : ujung[iT] > Math.min(...ujung);
      if (tipu) break;
    }
  }
  const pita: Pita[] = cs.map((c, i) => ({ c, dari: dari[i], p: ps[i] }));
  const ans = cs[ps.indexOf(target)];
  const benda = tegak ? 'Menara' : 'Pita';
  const sifat = tegak ? (panjang ? 'tinggi' : 'rendah') : (panjang ? 'panjang' : 'pendek');
  const prompt = benda + ' mana yang ' + (tiga ? 'paling ' : 'lebih ') + sifat + '?';
  const cands = cs.filter((c) => c !== ans).map((c): Calon => {
    const i = cs.indexOf(c);
    const tipu = tidakRata && (panjang ? ps[i] + dari[i] > target + dari[ps.indexOf(target)] : ps[i] + dari[i] < target + dari[ps.indexOf(target)]);
    return { v: c, label: benda + ' ' + c, why: tipu ? 'Ujungnya memang terlihat ' + (panjang ? 'paling jauh' : 'paling dekat') + ', tetapi pita itu tidak mulai dari tempat yang sama. Hitung kotak yang ditutupinya.' : 'Bandingkan lagi ' + (tegak ? 'puncaknya' : 'ujungnya') + '. Ada yang lebih ' + sifat + ' dari itu.' };
  });
  const tw = shuffle(lainDari(WARNA_PITA, cs).concat(cs)).slice(0, 2);
  return {
    node: 'u1', kind: tidakRata ? 'tidakRata' : tegak ? 'tinggi' : 'panjang', prompt, visual: { type: 'pita', pita, tegak, grid: tidakRata }, answer: ans,
    choices: susunP({ v: ans, label: benda + ' ' + ans, why: null }, cands, k),
    hints: [
      'Kita mencari ' + benda.toLowerCase() + ' yang ' + (tiga ? 'paling ' : 'lebih ') + sifat + '.',
      tidakRata ? 'Lihat ujung kiri. Pita-pita ini tidak mulai dari tempat yang sama, jadi ujung kanan saja belum cukup.'
        : tegak ? 'Semua menara berdiri di lantai yang sama. Bandingkan puncaknya.' : 'Semua pita mulai dari garis yang sama di kiri. Bandingkan ujung kanannya.',
      'Lihat garis bantu di ' + (tegak ? 'puncak' : 'ujung') + ' setiap ' + benda.toLowerCase() + '.',
      tidakRata ? 'Hitung kotak yang ditutupi setiap pita, lalu bandingkan banyaknya.'
        : 'Telusuri dengan jari dari ' + (tegak ? 'lantai' : 'garis mulai') + '. ' + besar1(benda.toLowerCase()) + ' yang ' + (tegak ? 'puncaknya' : 'ujungnya') + ' paling ' + (panjang ? 'jauh' : 'dekat') + ' adalah yang paling ' + sifat + '.',
      'Contoh: ' + benda.toLowerCase() + ' ' + tw[0] + ' sepanjang 7 kotak dan ' + benda.toLowerCase() + ' ' + tw[1] + ' sepanjang 5 kotak. 7 lebih banyak, jadi ' + benda.toLowerCase() + ' ' + tw[0] + ' lebih ' + (tegak ? 'tinggi' : 'panjang') + '. Sekarang coba soalmu.',
    ],
    hintVisual: { type: 'pita', pita, tegak, grid: true, bantu: true },
  };
}

export const BERAT = ['bulu', 'pensil', 'apel', 'buku', 'batu', 'semangka'];
function genU2(): Soal {
  const r = Math.random();
  if (r < 0.45) {
    const [a, b] = shuffle(BERAT).slice(0, 2);
    const berat = BERAT.indexOf(a) > BERAT.indexOf(b) ? a : b, ringan = berat === a ? b : a;
    const kiriB = Math.random() < 0.5;
    const t: Timbang = kiriB ? { kiri: berat, kanan: ringan, turun: 'kiri' } : { kiri: ringan, kanan: berat, turun: 'kanan' };
    const tanyaBerat = Math.random() < 0.6;
    const ans = tanyaBerat ? berat : ringan;
    const sisiAns = t.kiri === ans ? 'kiri' : 'kanan';
    const [p, q] = shuffle(BERAT.filter((x) => x !== a && x !== b)).slice(0, 2);
    const pb = BERAT.indexOf(p) > BERAT.indexOf(q) ? p : q, pr = pb === p ? q : p;
    return {
      node: 'u2', kind: 'timbang2', prompt: 'Mana yang lebih ' + (tanyaBerat ? 'berat' : 'ringan') + ', ' + t.kiri + ' atau ' + t.kanan + '?',
      visual: { type: 'timbangan', t: [t] }, answer: ans,
      choices: [
        { v: t.kiri, label: besar1(t.kiri), why: t.kiri === ans ? null : 'Sisi ' + (t.kiri === berat ? 'yang turun' : 'yang naik') + ' membawa benda yang lebih ' + (t.kiri === berat ? 'berat' : 'ringan') + '. Lihat lagi sisi mana yang turun.' },
        { v: t.kanan, label: besar1(t.kanan), why: t.kanan === ans ? null : 'Sisi ' + (t.kanan === berat ? 'yang turun' : 'yang naik') + ' membawa benda yang lebih ' + (t.kanan === berat ? 'berat' : 'ringan') + '. Lihat lagi sisi mana yang turun.' },
        { v: 'sama', label: 'Sama berat', why: 'Kalau sama berat, timbangannya datar. Timbangan ini miring.' },
      ],
      hints: ['Timbangan ini membandingkan berat ' + a + ' dan ' + b + '.',
        'Sisi timbangan yang turun membawa benda yang lebih berat. Sisi yang naik membawa benda yang lebih ringan. Sisi mana yang turun?',
        'Lihat panah. Panah menunjuk sisi yang turun.',
        'Sisi ' + t.turun + ' turun. Sekarang lihat benda di sisi ' + sisiAns + '. Kita mencari yang lebih ' + (tanyaBerat ? 'berat' : 'ringan') + '.',
        'Contoh: ' + pb + ' dan ' + pr + ' ditimbang. Sisi ' + pb + ' turun, jadi ' + pb + ' lebih berat dan ' + pr + ' lebih ringan. Sekarang coba soalmu.'],
      hintVisual: { type: 'timbangan', t: [t], panah: true },
    };
  }
  if (r < 0.75) {
    const tiga = shuffle(BERAT).slice(0, 3).sort((x, y) => BERAT.indexOf(y) - BERAT.indexOf(x)); // berat ke ringan
    const [A, B, C] = tiga;
    const tb = (x: string, y: string): Timbang => (Math.random() < 0.5 ? { kiri: x, kanan: y, turun: 'kiri' } : { kiri: y, kanan: x, turun: 'kanan' });
    const t = shuffle([tb(A, B), tb(B, C)]);
    const tanyaBerat = Math.random() < 0.55;
    const ans = tanyaBerat ? A : C;
    const urutNama = shuffle(tiga);
    const pertama = t[0];
    const berat1 = pertama.turun === 'kiri' ? pertama.kiri : pertama.kanan, ringan1 = berat1 === pertama.kiri ? pertama.kanan : pertama.kiri;
    return {
      node: 'u2', kind: 'timbang3', prompt: 'Mana yang paling ' + (tanyaBerat ? 'berat' : 'ringan') + ': ' + urutNama.join(', ').replace(/, ([^,]+)$/, ', atau $1') + '?',
      visual: { type: 'timbangan', t }, answer: ans,
      choices: susunP({ v: ans, label: besar1(ans), why: null }, [
        { v: B, label: besar1(B), why: B + ' lebih ' + (tanyaBerat ? 'berat dari ' + C : 'ringan dari ' + A) + ', tetapi di timbangan lain ' + B + ' kalah. Lihat kedua timbangan.' },
        { v: tanyaBerat ? C : A, label: besar1(tanyaBerat ? C : A), why: 'Itu justru yang paling ' + (tanyaBerat ? 'ringan' : 'berat') + '. Sisi yang turun membawa benda yang lebih berat.' },
      ], 3),
      hints: ['Ada dua timbangan. Kita mencari benda yang paling ' + (tanyaBerat ? 'berat' : 'ringan') + ' dari ketiganya.',
        'Lihat timbangan pertama: sisi mana yang turun? Lalu lihat timbangan kedua.',
        'Lihat panah di setiap timbangan. Panah menunjuk sisi yang turun, yaitu benda yang lebih berat.',
        'Di timbangan pertama, ' + berat1 + ' lebih berat dari ' + ringan1 + '. Sekarang lihat timbangan kedua dan sambungkan.',
        'Contoh: semangka lebih berat dari buku, dan buku lebih berat dari bulu. Jadi semangka paling berat dan bulu paling ringan. Sekarang coba soalmu.'],
      hintVisual: { type: 'timbangan', t, panah: true },
    };
  }
  // Isi gelas
  let isi: number[];
  do { isi = [ri(1, 9), ri(1, 9), ri(1, 9)]; } while (new Set(isi).size < 3 || Math.max(...isi) - Math.min(...isi) < 3);
  const banyak = Math.random() < 0.6;
  const iA = isi.indexOf(banyak ? Math.max(...isi) : Math.min(...isi));
  const huruf = ['A', 'B', 'C'];
  return {
    node: 'u2', kind: 'gelas', prompt: 'Gelas mana yang airnya paling ' + (banyak ? 'banyak' : 'sedikit') + '?', visual: { type: 'gelas', isi }, answer: huruf[iA],
    choices: huruf.map((h, i) => ({ v: h, label: 'Gelas ' + h, why: i === iA ? null : 'Bandingkan lagi tinggi airnya. Ada gelas yang airnya lebih ' + (banyak ? 'tinggi' : 'rendah') + '.' })),
    hints: ['Ketiga gelas sama besar. Kita mencari gelas yang airnya paling ' + (banyak ? 'banyak' : 'sedikit') + '.',
      'Karena gelasnya sama besar, bandingkan tinggi permukaan airnya.', 'Lihat garis bantu di permukaan air setiap gelas.',
      'Air yang permukaannya paling ' + (banyak ? 'tinggi' : 'rendah') + ' adalah yang paling ' + (banyak ? 'banyak' : 'sedikit') + '. Telusuri garisnya dengan jari.',
      'Contoh: kalau air gelas pertama sampai setengah dan gelas kedua hampir penuh, gelas kedua berisi lebih banyak air. Sekarang coba soalmu.'],
    hintVisual: { type: 'gelas', isi, bantu: true },
  };
}

export const BENDA_UKUR = ['pensil', 'krayon', 'sendok', 'pita'];
export const SATUAN_UKUR = ['klip', 'kubus'];
function genU3(): Soal {
  const r = Math.random();
  const satuan = pick(SATUAN_UKUR);
  if (r < 0.45) {
    const benda = pick(BENDA_UKUR), p = ri(3, 12);
    let p2; do { p2 = ri(3, 9); } while (p2 === p);
    return {
      node: 'u3', kind: 'ukurHitung', prompt: 'Panjang ' + benda + ' ini berapa ' + satuan + '?',
      visual: { type: 'ukur', baris: [{ benda, p }], satuan, tampil: 'semua' }, answer: p,
      choices: susun(p, [
        { v: p - 1, why: 'Hampir! Ada ' + satuan + ' yang terlewat. Tunjuk satu per satu sambil menghitung.' },
        { v: p + 1, why: 'Hampir! Ada ' + satuan + ' yang terhitung dua kali.' },
        { v: p + 2, why: 'Kelebihan. Hitung hanya ' + satuan + ' yang ada di bawah ' + benda + '.' },
        { v: p - 2, why: 'Kurang. Hitung sampai ujung kanan ' + benda + '.' },
      ], 4, { max: 20 }),
      hints: ['Kita menghitung berapa ' + satuan + ' yang berjajar dari ujung ke ujung ' + benda + '.',
        satuan + ' pertama dimulai tepat di ujung kiri ' + benda + '. Apakah ' + satuan + ' terakhir berhenti tepat di ujung kanan?',
        'Lihat nomor kecil pada tiga ' + satuan + ' pertama. Lanjutkan menghitung.',
        'Hitung sambil menunjuk: 1, 2, 3, lalu terus sampai ujung kanan ' + benda + '.',
        'Contoh: kalau ada ' + p2 + ' ' + satuan + ' berjajar dari ujung ke ujung, panjangnya ' + p2 + ' ' + satuan + '. Sekarang coba soalmu.'],
      hintVisual: { type: 'ukur', baris: [{ benda, p }], satuan, tampil: 'semua', nomor: true },
    };
  }
  if (r < 0.65) {
    const [b1, b2] = shuffle(BENDA_UKUR).slice(0, 2);
    let a, b; do { a = ri(4, 14); b = ri(2, a - 1); } while (a - b > 9);
    const ans = a - b;
    return {
      node: 'u3', kind: 'selisihUkur', prompt: 'Panjang ' + b1 + ' ' + a + ' ' + satuan + '. Panjang ' + b2 + ' ' + b + ' ' + satuan + '. ' + besar1(b1) + ' lebih panjang berapa ' + satuan + '?',
      visual: { type: 'ukur', baris: [{ benda: b1, p: a }, { benda: b2, p: b }], satuan, tampil: 'semua' }, answer: ans,
      choices: susun(ans, [
        { v: a + b, why: 'Kita mencari selisihnya, bukan jumlahnya. Berapa ' + satuan + ' lebihnya?' },
        { v: a, why: 'Itu panjang ' + b1 + '. Kita mencari kelebihannya dari ' + b2 + '.' },
        { v: ans + 1, why: 'Hampir! Hitung lagi ' + satuan + ' yang tidak punya pasangan.' },
        { v: ans - 1, why: 'Hampir! Hitung lagi ' + satuan + ' yang tidak punya pasangan.' },
      ], 4, { max: 40 }),
      hints: ['Kita mencari berapa ' + satuan + ' ' + b1 + ' lebih panjang dari ' + b2 + '.',
        'Jajarkan keduanya dari kiri. Bagian ' + b1 + ' yang tidak punya pasangan adalah kelebihannya.',
        'Lihat gambar. Kedua benda mulai dari garis yang sama.',
        'Mulai dari ' + b + ', hitung maju sampai ' + a + '. Hitung langkahnya.',
        'Contoh: pita 9 ' + satuan + ' dan pensil 6 ' + satuan + '. Dari 6 maju ke 9 ada 3 langkah, jadi pita lebih panjang 3 ' + satuan + '. Sekarang coba soalmu.'],
      hintVisual: { type: 'ukur', baris: [{ benda: b1, p: a }, { benda: b2, p: b }], satuan, tampil: 'semua', nomor: true },
    };
  }
  if (r < 0.82) {
    const [orangBesar, orangKecil] = pick([['Ayah', 'Adik'], ['Kakak', 'Adik'], ['Ibu', 'Dina'], ['Pak Guru', 'Raka']]);
    const alat = pick(['jengkal', 'langkah kaki']);
    const benda = alat === 'jengkal' ? pick(['meja', 'papan tulis', 'kasur']) : pick(['halaman', 'kelas', 'lapangan']);
    const tanyaBesar = Math.random() < 0.6;
    const ans = tanyaBesar ? orangKecil : orangBesar;
    const prompt = besar1(benda) + ' diukur dengan ' + alat + ' ' + orangBesar + ' dan ' + alat + ' ' + orangKecil + '. ' + besar1(alat) + ' ' + orangKecil + ' lebih kecil. Hasil siapa yang angkanya lebih ' + (tanyaBesar ? 'besar' : 'kecil') + '?';
    return {
      node: 'u3', kind: 'satuanBeda', prompt, visual: null, answer: ans,
      choices: [
        { v: orangKecil, label: besar1(alat) + ' ' + orangKecil, why: ans === orangKecil ? null : besar1(alat) + ' yang kecil harus dipakai lebih banyak kali untuk menutupi ' + benda + ' yang sama.' },
        { v: orangBesar, label: besar1(alat) + ' ' + orangBesar, why: ans === orangBesar ? null : besar1(alat) + ' yang besar cukup dipakai lebih sedikit kali, jadi angkanya lebih kecil.' },
        { v: 'sama', label: 'Sama saja', why: besar1(benda) + 'nya memang sama, tetapi ' + alat + 'nya berbeda besar. Banyaknya ' + alat + ' jadi berbeda.' },
      ],
      hints: [besar1(benda) + 'nya sama. Yang berbeda hanya besar ' + alat + 'nya.',
        'Kalau ' + alat + 'nya kecil, perlu lebih banyak atau lebih sedikit ' + alat + ' untuk menutupi ' + benda + '?',
        'Lihat gambar: pita yang sama diukur dengan kotak kecil dan kotak besar.',
        'Hitung kotak kecil dan kotak besar di gambar. Mana yang lebih banyak? Itu sama seperti ' + alat + ' kecil dan ' + alat + ' besar.',
        'Contoh: pintu diukur dengan pensil dan dengan krayon pendek. Krayon lebih pendek, jadi krayon perlu dipakai lebih banyak kali dan angkanya lebih besar. Sekarang coba soalmu.'],
      hintVisual: { type: 'ukur', baris: [{ benda: 'pita', p: 8, u: 1 }, { benda: 'pita', p: 4, u: 2 }], satuan: 'kubus', tampil: 'semua', nomor: true },
    };
  }
  // Perkiraan
  const benda = pick(BENDA_UKUR), p = ri(6, 10);
  const sedikit = 2, banyak = p * 3;
  return {
    node: 'u3', kind: 'kiraUkur', prompt: 'Kira-kira panjang ' + benda + ' ini berapa ' + satuan + '?',
    visual: { type: 'ukur', baris: [{ benda, p }], satuan, tampil: 'satu' }, answer: p,
    choices: susun(p, [
      { v: sedikit, why: 'Satu ' + satuan + ' saja sudah segitu. ' + besar1(benda) + ' ini jauh lebih panjang dari dua ' + satuan + '.' },
      { v: banyak, why: 'Terlalu banyak. Bayangkan ' + satuan + 'nya dijajarkan sampai ujung ' + benda + '.' },
    ], 3),
    hints: ['Kita menebak dengan cerdas, tidak perlu tepat. Ada satu ' + satuan + ' sebagai contoh.',
      'Kira-kira berapa ' + satuan + ' yang muat sampai ujung ' + benda + '? Sedikit, sedang, atau banyak sekali?',
      'Lihat tanda kecil di bawah ' + benda + '. Setiap tanda menunjukkan tempat satu ' + satuan + '.',
      'Bayangkan ' + satuan + ' pertama dipindah terus ke kanan. Kira-kira berapa kali sampai ujung?',
      'Contoh: kalau satu ' + satuan + ' kira-kira sepersepuluh panjang penggaris, maka penggaris itu kira-kira 10 ' + satuan + '. Sekarang coba soalmu.'],
    hintVisual: { type: 'ukur', baris: [{ benda, p }], satuan, tampil: 'tanda' },
  };
}

export const KEGIATAN = [
  { nama: 'berkedip sekali', detik: 0.3, kira: 'kurang dari satu detik' },
  { nama: 'mencuci tangan', detik: 30, kira: 'sekitar setengah menit' },
  { nama: 'makan siang', detik: 1200, kira: 'sekitar 20 menit' },
  { nama: 'menonton satu film', detik: 7200, kira: 'sekitar 2 jam' },
  { nama: 'tidur malam', detik: 32400, kira: 'sekitar 9 jam' },
  { nama: 'libur semester', detik: 1209600, kira: 'sekitar 2 minggu' },
];
export const SATUAN_WAKTU = ['detik', 'menit', 'jam', 'hari', 'minggu', 'bulan', 'tahun'];
export const HARI_NAMA = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

function genU4(): Soal {
  const r = Math.random();
  if (r < 0.35) {
    const [x, y] = shuffle(KEGIATAN).slice(0, 2);
    const lama = Math.random() < 0.65;
    const ans = (x.detik > y.detik) === lama ? x : y, lain = ans === x ? y : x;
    return {
      node: 'u4', kind: 'lebihLama', prompt: 'Mana yang lebih ' + (lama ? 'lama' : 'sebentar') + ': ' + x.nama + ' atau ' + y.nama + '?', visual: null, answer: ans.nama,
      choices: [x, y].map((k) => ({ v: k.nama, label: besar1(k.nama), why: k === ans ? null : besar1(lain.nama) + ' biasanya ' + lain.kira + ', sedangkan ' + ans.nama + ' biasanya ' + ans.kira + '.' })),
      hints: ['Kita membandingkan berapa lama ' + x.nama + ' dan ' + y.nama + '.',
        'Bayangkan kamu mulai melakukan keduanya bersamaan. Mana yang selesai lebih dulu?',
        'Lihat urutan satuan waktu. Kegiatan sebentar diukur dengan detik atau menit, kegiatan lama dengan jam, hari, atau minggu.',
        besar1(x.nama) + ' biasanya ' + x.kira + '. ' + besar1(y.nama) + ' biasanya ' + y.kira + '. Bandingkan keduanya.',
        'Contoh: memakai sepatu biasanya beberapa menit, perjalanan mudik bisa beberapa jam. Jadi perjalanan mudik lebih lama. Sekarang coba soalmu.'],
      hintVisual: { type: 'waktu' },
    };
  }
  if (r < 0.6) {
    let i, j; do { i = ri(0, 6); j = ri(0, 6); } while (i === j);
    const lama = Math.random() < 0.65;
    const ans = (i > j) === lama ? i : j, lain = ans === i ? j : i;
    const u = (k: number) => '1 ' + SATUAN_WAKTU[k];
    return {
      node: 'u4', kind: 'satuanWaktu', prompt: 'Mana yang lebih ' + (lama ? 'lama' : 'sebentar') + ': ' + u(i) + ' atau ' + u(j) + '?', visual: null, answer: u(ans),
      choices: [i, j].map((k) => ({ v: u(k), label: besar1(u(k)), why: k === ans ? null : (lama ? 'Satuan ' + SATUAN_WAKTU[lain] + ' lebih kecil dari ' + SATUAN_WAKTU[ans] + '.' : 'Satuan ' + SATUAN_WAKTU[lain] + ' lebih besar dari ' + SATUAN_WAKTU[ans] + '.') })),
      hints: ['Kita membandingkan dua satuan waktu: ' + SATUAN_WAKTU[i] + ' dan ' + SATUAN_WAKTU[j] + '.',
        'Ingat: 1 menit berisi 60 detik, 1 hari berisi 24 jam, 1 minggu berisi 7 hari.',
        'Lihat urutan satuan waktu dari yang paling sebentar sampai yang paling lama.',
        'Cari ' + SATUAN_WAKTU[i] + ' dan ' + SATUAN_WAKTU[j] + ' pada urutan itu. Yang lebih ke kanan lebih lama.',
        'Contoh: 1 jam atau 1 menit? 1 jam berisi 60 menit, jadi 1 jam lebih lama. Sekarang coba soalmu.'],
      hintVisual: { type: 'waktu' },
    };
  }
  const d = ri(0, 6);
  const jenis = pick(['sesudah', 'sebelum', 'dua']);
  const langkah = jenis === 'sesudah' ? 1 : jenis === 'sebelum' ? -1 : 2;
  const ans = (d + langkah + 7) % 7;
  const prompt = jenis === 'dua' ? 'Dua hari sesudah ' + HARI_NAMA[d] + ' adalah hari …' : 'Hari ' + jenis + ' ' + HARI_NAMA[d] + ' adalah …';
  const H = (k: number) => HARI_NAMA[(k + 7) % 7];
  let tw; do { tw = ri(0, 6); } while (tw === d);
  return {
    node: 'u4', kind: 'hari', prompt, visual: null, answer: H(ans),
    choices: susunP({ v: H(ans), label: H(ans), why: null }, [
      { v: H(d - langkah), label: H(d - langkah), why: 'Itu hari ' + (langkah > 0 ? 'sebelum' : 'sesudah') + ' ' + HARI_NAMA[d] + '. Kita mencari hari ' + (langkah > 0 ? 'sesudah' : 'sebelum') + 'nya.' },
      { v: H(d), label: H(d), why: 'Itu harinya sendiri. Kita mencari hari yang lain.' },
      { v: jenis === 'dua' ? H(d + 1) : H(d + langkah * 2), label: jenis === 'dua' ? H(d + 1) : H(d + langkah * 2), why: jenis === 'dua' ? 'Itu baru satu hari sesudahnya. Maju satu hari lagi.' : 'Kelebihan satu hari. Cukup satu langkah.' },
      { v: H(d + 3), label: H(d + 3), why: 'Belum tepat. Sebutkan nama hari berurutan.' },
    ], 4),
    hints: ['Kita mencari hari yang datang ' + (jenis === 'dua' ? 'dua hari' : 'tepat') + ' ' + (langkah > 0 ? 'sesudah' : 'sebelum') + ' ' + HARI_NAMA[d] + '.',
      'Sebutkan nama-nama hari berurutan. Sesudah hari terakhir dalam satu pekan, kembali lagi ke hari pertama.',
      'Lihat deretan hari. ' + HARI_NAMA[d] + ' kuberi warna. Hari yang dicari ada di tanda tanya.',
      'Dari ' + HARI_NAMA[d] + ', geser jarimu ' + (jenis === 'dua' ? 'dua langkah ke kanan' : langkah > 0 ? 'satu langkah ke kanan' : 'satu langkah ke kiri') + ' pada deretan hari.',
      'Contoh: hari sesudah ' + H(tw) + ' adalah ' + H(tw + 1) + ', dan hari sebelum ' + H(tw) + ' adalah ' + H(tw - 1) + '. Sekarang coba soalmu.'],
    hintVisual: { type: 'hari', dari: d, ke: ans },
  };
}

// Tambahan: membaca jam
const fmtJam = (h: number, m: number) => h + '.' + String(m).padStart(2, '0');
function genUJ(): Soal {
  const h = ri(1, 12);
  const m = Math.random() < 0.7 ? pick([0, 30]) : pick([5, 10, 15, 20, 25, 35, 40, 45, 50, 55]);
  const ans = fmtJam(h, m);
  const jam = (x: number) => ((x - 1 + 12) % 12) + 1;
  const M = m / 5 === 0 ? 12 : m / 5;
  const cands: Calon[] = [];
  if (m === 30) cands.push({ v: fmtJam(jam(h + 1), 30), label: 'pukul ' + fmtJam(jam(h + 1), 30), why: 'Jarum pendek baru lewat ' + h + ', belum sampai ' + jam(h + 1) + '. Waktu ini disebut setengah ' + jam(h + 1) + ', tetapi angka jamnya masih ' + h + '.' });
  if (M !== h) cands.push({ v: fmtJam(M, (h % 12) * 5), label: 'pukul ' + fmtJam(M, (h % 12) * 5), why: 'Jarum panjang menunjuk menit, jarum pendek menunjuk jam. Sepertinya keduanya tertukar.' });
  if (m % 5 === 0 && M !== 12 && M !== m) cands.push({ v: fmtJam(h, M), label: 'pukul ' + fmtJam(h, M), why: 'Jarum panjang di angka ' + M + ' berarti ' + m + ' menit, karena setiap angka bernilai 5 menit.' });
  if (m === 0) cands.push({ v: fmtJam(h, 12), label: 'pukul ' + fmtJam(h, 12), why: 'Jarum panjang di angka 12 berarti tepat, tanpa menit.' });
  cands.push({ v: fmtJam(jam(h - 1), m), label: 'pukul ' + fmtJam(jam(h - 1), m), why: 'Lihat jarum pendek lagi. Angka jam yang ditunjuk adalah angka yang baru dilewati jarum pendek.' });
  cands.push({ v: fmtJam(jam(h + 1), m), label: 'pukul ' + fmtJam(jam(h + 1), m), why: 'Jarum pendek belum sampai di angka itu.' });
  let h2; do { h2 = ri(1, 11); } while (h2 === h);
  return {
    node: 'uj', kind: 'jam', prompt: 'Pukul berapa sekarang?', visual: { type: 'jam', h, m }, answer: ans,
    choices: susunP({ v: ans, label: 'pukul ' + ans, why: null }, cands, 4),
    hints: ['Jam ini punya jarum pendek yang menunjuk jam dan jarum panjang yang menunjuk menit.',
      'Lihat jarum panjang dulu. Ia menunjuk angka berapa? Lalu lihat jarum pendek.',
      'Lihat angka kecil di luar lingkaran. Itu menit untuk setiap angka.',
      m === 0 ? 'Jarum panjang di angka 12, artinya tepat. Sekarang baca angka yang ditunjuk jarum pendek.'
        : m === 30 ? 'Jarum panjang di angka 6, artinya 30 menit. Jarum pendek ada di antara dua angka. Ambil angka yang baru dilewati jarum pendek.'
          : 'Jarum panjang di angka ' + M + '. Hitung lompat 5 dari angka 1 sampai angka ' + M + ' untuk menitnya. Jamnya adalah angka yang baru dilewati jarum pendek.',
      'Contoh: jarum pendek di antara ' + h2 + ' dan ' + (h2 + 1) + ', jarum panjang di angka 6. Itu pukul ' + h2 + '.30, atau setengah ' + (h2 + 1) + '. Sekarang coba soalmu.'],
    hintVisual: { type: 'jam', h, m, bantu: true },
  };
}

// Tambahan: uang rupiah
export const UANG = [1000, 2000, 5000, 10000];
export const rupiah = (n: number) => 'Rp' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
function genUU(): Soal {
  const ambil = (k: number, max: number) => { let a: number[]; do { a = Array.from({ length: k }, () => pick(UANG)); } while (a.reduce((x, y) => x + y, 0) > max); return a; };
  if (Math.random() < 0.6) {
    const items = ambil(ri(2, 4), 20000);
    const tot = items.reduce((x, y) => x + y, 0);
    const urut = items.slice().sort((x, y) => y - x);
    const c = (v: number, why: string): Calon => ({ v, label: rupiah(v), why });
    return {
      node: 'uu', kind: 'jumlahUang', prompt: 'Berapa jumlah uang ini?', visual: { type: 'uang', kiri: items }, answer: tot,
      choices: susunP(c(tot, ''), shuffle([
        c(items.length * 1000, 'Itu seperti menghitung banyak lembar dan koin saja. Setiap uang punya nilai yang berbeda.'),
        c(tot - urut[urut.length - 1], 'Ada uang yang terlewat. Jumlahkan semuanya.'),
        c(tot + 1000, 'Hampir! Jumlahkan sekali lagi pelan-pelan.'),
        c(tot - 1000 > 0 ? tot - 1000 : tot + 2000, 'Hampir! Jumlahkan sekali lagi pelan-pelan.'),
        c(tot + 5000, 'Kelebihan. Lihat lagi angka di setiap uang.'),
      ]), 4),
      hints: ['Kita menjumlahkan nilai semua uang, bukan menghitung banyak lembarnya.',
        'Mulai dari uang yang nilainya paling besar. Berapa nilainya?',
        'Lihat uang yang sudah kuurutkan dari nilai terbesar.',
        'Mulai dari ' + rupiah(urut[0]) + ', lalu tambahkan ' + urut.slice(1).map(rupiah).join(', lalu ') + '. Hitung dalam ribuan: ' + urut.map((x) => x / 1000).join(' + ') + ' ribu.',
        'Contoh: Rp5.000 dan dua Rp2.000. 5 ribu + 2 ribu + 2 ribu = 9 ribu, jadi Rp9.000. Sekarang coba soalmu.'],
      hintVisual: { type: 'uang', kiri: urut, urut: true },
    };
  }
  let kiri: number[], kanan: number[], tk: number, tn: number;
  do {
    kiri = ambil(ri(1, 4), 20000); kanan = ambil(ri(1, 4), 20000);
    tk = kiri.reduce((x, y) => x + y, 0); tn = kanan.reduce((x, y) => x + y, 0);
  } while (tk === tn && Math.random() < 0.8);
  const ans = tk > tn ? 'kiri' : tk < tn ? 'kanan' : 'sama';
  const tipu = (s: string) => (s === 'kiri' ? kiri.length > kanan.length : kanan.length > kiri.length);
  return {
    node: 'uu', kind: 'bandingUang', prompt: 'Uang mana yang nilainya lebih banyak?', visual: { type: 'uang', kiri, kanan }, answer: ans,
    choices: [
      { v: 'kiri', label: 'Uang kiri', why: ans === 'kiri' ? null : tipu('kiri') ? 'Lembarnya memang lebih banyak, tetapi nilainya lebih sedikit. Jumlahkan nilainya.' : 'Jumlahkan nilai uang di setiap sisi, lalu bandingkan.' },
      { v: 'kanan', label: 'Uang kanan', why: ans === 'kanan' ? null : tipu('kanan') ? 'Lembarnya memang lebih banyak, tetapi nilainya lebih sedikit. Jumlahkan nilainya.' : 'Jumlahkan nilai uang di setiap sisi, lalu bandingkan.' },
      { v: 'sama', label: 'Sama banyak', why: ans === 'sama' ? null : 'Jumlahkan nilai uang di setiap sisi. Apakah benar-benar sama?' },
    ],
    hints: ['Kita membandingkan nilai uang, bukan banyak lembarnya.', 'Jumlahkan nilai uang di sisi kiri dulu, lalu sisi kanan.',
      'Lihat angka di setiap uang. Hitung dalam ribuan.',
      'Sisi kiri: ' + kiri.map((x) => x / 1000).join(' + ') + ' ribu. Sisi kanan: ' + kanan.map((x) => x / 1000).join(' + ') + ' ribu. Hitung keduanya, lalu bandingkan.',
      'Contoh: satu Rp10.000 dan lima Rp1.000. Lembar Rp1.000 lebih banyak, tetapi nilainya hanya Rp5.000. Jadi Rp10.000 lebih banyak. Sekarang coba soalmu.'],
    hintVisual: { type: 'uang', kiri, kanan, urut: true },
  };
}

// ---------- Geometri ----------
export const BANGUN: Record<string, { nama: string; sisi: number }> = {
  segitiga: { nama: 'segitiga', sisi: 3 }, persegi: { nama: 'persegi', sisi: 4 }, persegiPanjang: { nama: 'persegi panjang', sisi: 4 },
  segiLima: { nama: 'segi lima', sisi: 5 }, segiEnam: { nama: 'segi enam', sisi: 6 }, lingkaran: { nama: 'lingkaran', sisi: 0 },
};
const WARNA_BANGUN = ['merah', 'biru', 'kuning', 'hijau', 'ungu'];
const ROT = [0, 0, 15, 30, 45, 90];
function genG1(): Soal {
  const r = Math.random();
  const vis = (s: string, rot?: number): Visual => ({ type: 'bangun', s, rot: rot ?? pick(ROT), c: pick(WARNA_BANGUN) });
  const salahNama: Record<string, string> = {
    segitiga: 'Segitiga punya 3 sisi lurus. Hitung lagi sisinya.', persegi: 'Sisi persegi sama panjang semua.',
    persegiPanjang: 'Persegi panjang punya dua sisi panjang dan dua sisi pendek.', segiLima: 'Hitung lagi sisinya satu per satu.',
    segiEnam: 'Hitung lagi sisinya satu per satu.', lingkaran: 'Lingkaran tidak punya sisi lurus dan tidak punya sudut.',
  };
  if (r < 0.45) {
    const s = pick(Object.keys(BANGUN));
    const v = vis(s);
    const lain = shuffle(Object.keys(BANGUN).filter((x) => x !== s));
    if (s === 'persegi' || s === 'persegiPanjang') lain.unshift(s === 'persegi' ? 'persegiPanjang' : 'persegi');
    const ns = BANGUN[s].sisi;
    return {
      node: 'g1', kind: 'namaBangun', prompt: 'Bangun apa ini?', visual: v, answer: s,
      choices: susunP({ v: s, label: besar1(BANGUN[s].nama), why: null }, lain.map((x) => ({ v: x, label: besar1(BANGUN[x].nama), why: salahNama[x] + (s === 'persegi' && (v as { rot: number }).rot === 45 ? ' Bangun yang diputar tetap bangun yang sama.' : '') }))),
      hints: ['Perhatikan pinggir bangun ini: lurus atau melengkung? Ada berapa sisi?',
        ns ? 'Tunjuk satu sisi lurus, lalu hitung sisi sambil berkeliling.' : 'Apakah bangun ini punya sisi lurus atau sudut?',
        ns ? 'Sisi pertama sudah kuberi tanda. Lanjutkan berkeliling.' : 'Lihat pinggirnya. Tidak ada sudut sama sekali.',
        ns === 3 ? 'Bangun ini punya 3 sisi lurus dan 3 sudut.'
          : s === 'persegi' ? 'Bangun ini punya 4 sisi, dan keempat sisinya sama panjang. Kalau diputar pun tetap sama.'
            : s === 'persegiPanjang' ? 'Bangun ini punya 4 sisi. Dua sisi panjang dan dua sisi pendek, dan semua sudutnya siku-siku.'
              : ns ? 'Bangun ini punya ' + ns + ' sisi lurus.' : 'Bangun ini bulat penuh. Semua titik di pinggirnya sama jauh dari tengah.',
        'Contoh: papan catur berbentuk persegi karena keempat sisinya sama panjang. Pintu berbentuk persegi panjang. Sekarang coba soalmu.'],
      hintVisual: { ...(v as { type: 'bangun'; s: string; rot: number; c: string }), tandai: true },
    };
  }
  if (r < 0.75) {
    const s = pick(Object.keys(BANGUN).filter((x) => x !== 'lingkaran'));
    const v = vis(s), n = BANGUN[s].sisi;
    const sudut = Math.random() < 0.4;
    const kata = sudut ? 'titik sudut' : 'sisi';
    return {
      node: 'g1', kind: sudut ? 'sudut' : 'sisi', prompt: 'Berapa banyak ' + kata + ' bangun ini?', visual: v, answer: n,
      choices: susun(n, [
        { v: n - 1, why: 'Hampir! Ada ' + kata + ' yang terlewat. Beri tanda yang sudah dihitung.' },
        { v: n + 1, why: 'Hampir! Ada ' + kata + ' yang terhitung dua kali. Berhenti saat kembali ke awal.' },
        { v: n + 2, why: 'Kelebihan. Hitung pelan-pelan sambil berkeliling.' },
      ], 4, { max: 10 }),
      hints: ['Kita menghitung ' + kata + ' bangun ini.',
        sudut ? 'Titik sudut adalah tempat dua sisi bertemu. Tunjuk satu titik sudut.' : 'Sisi adalah garis lurus di pinggir bangun. Tunjuk satu sisi.',
        'Yang pertama sudah kuberi tanda. Lanjutkan berkeliling.',
        'Mulai dari tanda, hitung 1, 2, 3, terus berkeliling sampai kembali ke tanda. Jangan dihitung dua kali.',
        'Contoh: sebuah segi empat punya 4 sisi dan 4 titik sudut. Pada bangun bersisi lurus, banyak sisi selalu sama dengan banyak titik sudut. Sekarang coba soalmu.'],
      hintVisual: { ...(v as { type: 'bangun'; s: string; rot: number; c: string }), tandai: true },
    };
  }
  const s = pick(['segitiga', 'persegi', 'persegiPanjang', 'lingkaran', 'segiEnam']);
  const lain = shuffle(Object.keys(BANGUN).filter((x) => x !== s));
  if (s === 'persegi') lain.unshift('persegiPanjang');
  if (s === 'persegiPanjang') lain.unshift('persegi');
  const nama = BANGUN[s].nama;
  return {
    node: 'g1', kind: 'cariBangun', prompt: 'Mana yang ' + nama + '?', visual: null, answer: s,
    choices: susunP({ v: s, label: besar1(nama), why: null, gambar: vis(s) }, lain.map((x) => ({ v: x, label: besar1(BANGUN[x].nama), why: 'Itu ' + BANGUN[x].nama + '. ' + salahNama[s], gambar: vis(x) }))),
    hints: ['Kita mencari ' + nama + ' di antara empat gambar.',
      s === 'lingkaran' ? 'Lingkaran tidak punya sisi lurus. Cari yang bulat penuh.' : 'Hitung sisi setiap gambar. ' + besar1(nama) + ' punya ' + BANGUN[s].sisi + ' sisi.',
      'Lihat contoh cara menghitung sisi: sisi pertama kuberi tanda, lalu hitung berkeliling. Lakukan pada setiap pilihan.',
      s === 'persegi' ? 'Ada dua bangun bersisi 4. Pilih yang keempat sisinya sama panjang.' : s === 'persegiPanjang' ? 'Ada dua bangun bersisi 4. Pilih yang punya dua sisi panjang dan dua sisi pendek.' : 'Coret dulu gambar yang jumlah sisinya tidak cocok.',
      'Contoh: roda sepeda berbentuk lingkaran, dan sepotong roti lapis yang dipotong miring berbentuk segitiga. Sekarang coba soalmu.'],
    hintVisual: { type: 'bangun', s: 'segiLima', rot: 0, c: 'abu', tandai: true },
  };
}

export const RUANG: Record<string, string> = { kubus: 'kubus', balok: 'balok', bola: 'bola', kerucut: 'kerucut', tabung: 'tabung' };
export const BENDA3: Record<string, { nama: string; ruang: string }> = {
  dadu: { nama: 'dadu', ruang: 'kubus' }, kotakSusu: { nama: 'kotak susu', ruang: 'balok' }, bolaSepak: { nama: 'bola sepak', ruang: 'bola' },
  topiUltah: { nama: 'topi ulang tahun', ruang: 'kerucut' }, kaleng: { nama: 'kaleng', ruang: 'tabung' },
};
const CIRI_RUANG: Record<string, string> = {
  kubus: 'Kubus punya 6 sisi berbentuk persegi yang sama besar.', balok: 'Balok punya 6 sisi, dan ada sisi yang berbentuk persegi panjang.',
  bola: 'Bola bulat ke segala arah dan tidak punya sudut.', kerucut: 'Kerucut punya alas bulat dan satu ujung lancip.',
  tabung: 'Tabung punya alas dan tutup bulat, dan sisi lengkung di sekelilingnya.',
};
const DATAR_MIRIP: Record<string, string> = { kubus: 'persegi', balok: 'persegiPanjang', bola: 'lingkaran', kerucut: 'segitiga', tabung: 'persegiPanjang' };
function genG2(): Soal {
  const r = Math.random();
  const w = pick(WARNA_BANGUN);
  if (r < 0.7) {
    const lihatBenda = r < 0.35;
    const bendaId = pick(Object.keys(BENDA3));
    const s = lihatBenda ? BENDA3[bendaId].ruang : pick(Object.keys(RUANG));
    const datar = DATAR_MIRIP[s];
    const cands: Calon[] = [
      { v: datar, label: besar1(BANGUN[datar].nama), why: besar1(BANGUN[datar].nama) + ' itu bangun datar yang pipih. Benda ini punya isi dan bisa dipegang, jadi bangun ruang.' },
      ...shuffle(Object.keys(RUANG).filter((x) => x !== s)).map((x) => ({ v: x, label: besar1(x), why: CIRI_RUANG[x] + ' Lihat lagi bentuk benda ini.' })),
    ];
    if (s === 'kubus') cands.splice(1, 0, { v: 'balok', label: 'Balok', why: 'Semua sisi benda ini persegi yang sama besar. Itu ciri kubus, bukan balok.' });
    if (s === 'balok') cands.splice(1, 0, { v: 'kubus', label: 'Kubus', why: 'Sisi benda ini tidak semuanya persegi. Ada sisi yang panjang.' });
    return {
      node: 'g2', kind: lihatBenda ? 'bendaRuang' : 'namaRuang', prompt: lihatBenda ? 'Benda ini berbentuk bangun ruang apa?' : 'Bangun ruang apa ini?',
      visual: lihatBenda ? { type: 'benda3', id: bendaId } : { type: 'ruang', s, c: w }, answer: s,
      choices: susunP({ v: s, label: besar1(s), why: null }, cands, 4),
      hints: ['Bangun ruang punya isi dan bisa dipegang. Kita mencari namanya.',
        'Apakah permukaannya datar semua, ada yang melengkung, atau bulat semua?',
        'Lihat bangun ini digambar dengan garis bantu.',
        s === 'kubus' ? 'Semua sisinya datar dan sama besar. Bentuknya seperti dadu.' : s === 'balok' ? 'Semua sisinya datar, tetapi ada sisi yang lebih panjang. Bentuknya seperti kotak kardus.'
          : s === 'bola' ? 'Bulat ke segala arah, tidak ada sisi datar sama sekali.' : s === 'kerucut' ? 'Ada alas bulat yang datar dan satu ujung yang lancip.' : 'Ada dua alas bulat yang datar dan sisi lengkung di sekelilingnya.',
        'Contoh: kardus mi instan berbentuk balok, sedangkan kelereng berbentuk bola. Sekarang coba soalmu.'],
      hintVisual: { type: 'ruang', s, c: 'abu' },
    };
  }
  const s = pick(Object.keys(RUANG));
  const datar = shuffle(['lingkaran', 'persegi', 'segitiga', 'persegiPanjang', 'segiEnam']).slice(0, 3);
  const contoh = pick(Object.keys(RUANG).filter((x) => x !== s));
  return {
    node: 'g2', kind: 'datarRuang', prompt: 'Mana yang bangun ruang?', visual: null, answer: s,
    choices: susunP({ v: s, label: besar1(s), why: null, gambar: { type: 'ruang', s, c: w } },
      datar.map((d) => ({ v: d, label: besar1(BANGUN[d].nama), why: besar1(BANGUN[d].nama) + ' itu bangun datar. Bentuknya pipih seperti kertas.', gambar: { type: 'bangun', s: d, rot: 0, c: pick(WARNA_BANGUN) } }))),
    hints: ['Bangun datar pipih seperti kertas. Bangun ruang punya isi, seperti benda yang bisa kamu pegang.',
      'Gambar mana yang terlihat tebal, punya bagian depan dan samping atau bulat penuh?',
      'Lihat contoh: bangun datar di kiri, bangun ruang di kanan.',
      'Bangun ruang digambar dengan garis yang menunjukkan bagian samping atau bayangan. Cari gambar seperti itu.',
      'Contoh: selembar kertas lipat itu datar, sedangkan kotak pensil itu bangun ruang. Sekarang coba soalmu.'],
    hintVisual: { type: 'datarRuang', datar: pick(datar), ruang: contoh },
  };
}

// Menyusun dan mengurai bangun. Setiap potongan adalah daftar titik sudut pada petak 0..4.
export const FIGUR: Record<string, { luar: string; potong: number[][][] }> = {
  f1: { luar: 'persegi', potong: [[[0, 0], [4, 0], [4, 4]], [[0, 0], [4, 4], [0, 4]]] },
  f2: { luar: 'persegi', potong: [[[0, 0], [4, 0], [2, 2]], [[4, 0], [4, 4], [2, 2]], [[4, 4], [0, 4], [2, 2]], [[0, 4], [0, 0], [2, 2]]] },
  f3: { luar: 'persegiPanjang', potong: [[[0, 1], [2, 1], [2, 3], [0, 3]], [[2, 1], [4, 1], [4, 3], [2, 3]]] },
  f4: { luar: 'segiEnam', potong: [] },
  f5: { luar: 'persegiPanjang', potong: [[[0, 1], [4, 1], [4, 3]], [[0, 1], [4, 3], [0, 3]]] },
  f6: { luar: 'segitiga', potong: [[[0, 4], [2, 4], [1, 2]], [[2, 4], [4, 4], [3, 2]], [[1, 2], [3, 2], [2, 0]], [[1, 2], [2, 4], [3, 2]]] },
  f7: { luar: 'persegiPanjang', potong: [[[0, 1.5], [1.33, 1.5], [1.33, 2.83], [0, 2.83]], [[1.33, 1.5], [2.67, 1.5], [2.67, 2.83], [1.33, 2.83]], [[2.67, 1.5], [4, 1.5], [4, 2.83], [2.67, 2.83]]] },
  f8: { luar: 'persegi', potong: [[[0, 0], [2, 0], [2, 2], [0, 2]], [[2, 0], [4, 0], [4, 2], [2, 2]], [[0, 2], [2, 2], [2, 4], [0, 4]], [[2, 2], [4, 2], [4, 4], [2, 4]]] },
};
// Segi enam beraturan dibagi enam segitiga dari pusat
{
  const pt = (k: number) => [Math.round((2 + 2 * Math.cos((Math.PI / 3) * k)) * 100) / 100, Math.round((2 + 2 * Math.sin((Math.PI / 3) * k)) * 100) / 100];
  FIGUR.f4.potong = Array.from({ length: 6 }, (_, k) => [pt(k), pt(k + 1), [2, 2]]);
}
export const GABUNG: Record<string, { bagian: number[][][]; jadi: string; nama: string }> = {
  // potongan dalam posisi tersatukan; gambar soal memisahkan dan memutar sebagian
  dua_segitiga_persegi: { bagian: [[[0, 0], [2, 0], [2, 2]], [[0, 0], [2, 2], [0, 2]]], jadi: 'persegi', nama: 'dua segitiga' },
  dua_segitiga_pp: { bagian: [[[0, 0], [4, 0], [4, 2]], [[0, 0], [4, 2], [0, 2]]], jadi: 'persegiPanjang', nama: 'dua segitiga' },
  dua_persegi_pp: { bagian: [[[0, 0], [2, 0], [2, 2], [0, 2]], [[2, 0], [4, 0], [4, 2], [2, 2]]], jadi: 'persegiPanjang', nama: 'dua persegi' },
  empat_persegi: { bagian: [[[0, 0], [1, 0], [1, 1], [0, 1]], [[1, 0], [2, 0], [2, 1], [1, 1]], [[0, 1], [1, 1], [1, 2], [0, 2]], [[1, 1], [2, 1], [2, 2], [1, 2]]], jadi: 'persegi', nama: 'empat persegi' },
  dua_segitiga_segitiga: { bagian: [[[0, 2], [1, 0], [1, 2]], [[1, 0], [2, 2], [1, 2]]], jadi: 'segitiga', nama: 'dua segitiga siku-siku' },
};
export function bentukPotongan(p: number[][]): string {
  if (p.length === 3) return 'segitiga';
  const d = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const s = p.map((q, i) => d(q, p[(i + 1) % p.length]));
  return Math.abs(s[0] - s[1]) < 0.05 ? 'persegi' : 'persegiPanjang';
}
function genG3(): Soal {
  const r = Math.random();
  if (r < 0.65) {
    const f = pick(Object.keys(FIGUR));
    const F = FIGUR[f], n = F.potong.length;
    const bentuk = bentukPotongan(F.potong[0]);
    if (r < 0.35) {
      return {
        node: 'g3', kind: 'berapaPotong', prompt: 'Bangun ini tersusun dari berapa potongan?', visual: { type: 'potong', f }, answer: n,
        choices: susun(n, [
          { v: n + 1, why: 'Kelebihan. Hitung setiap potongan sekali saja.' },
          { v: n - 1, why: 'Ada potongan yang terlewat. Beri tanda pada potongan yang sudah dihitung.' },
          { v: F.potong.length + (F.potong[0].length === 3 ? 3 : 4), why: 'Sepertinya kamu menghitung garis atau sudut. Kita menghitung potongannya.' },
        ], 4, { max: 12 }),
        hints: ['Garis di dalam bangun membaginya menjadi beberapa potongan. Kita menghitung potongannya.',
          'Tunjuk satu potongan. Potongan itu dibatasi garis di semua sisinya.',
          'Lihat: setiap potongan kuberi warna berbeda.',
          'Hitung warnanya satu per satu, mulai dari potongan paling atas atau paling kiri.',
          'Contoh: selembar roti tawar persegi yang dipotong silang dari sudut ke sudut menjadi 4 potongan segitiga. Sekarang coba soalmu.'],
        hintVisual: { type: 'potong', f, tandai: 'semua' },
      };
    }
    const luar = F.luar;
    const cands: Calon[] = ['segitiga', 'persegi', 'persegiPanjang', 'lingkaran'].filter((x) => x !== bentuk).map((x) => ({
      v: x, label: besar1(BANGUN[x].nama), why: x === luar ? 'Itu bentuk bangun besarnya. Kita mencari bentuk setiap potongan.' : 'Lihat satu potongan saja, lalu hitung sisinya.',
    }));
    return {
      node: 'g3', kind: 'bentukPotong', prompt: 'Setiap potongan berbentuk apa?', visual: { type: 'potong', f }, answer: bentuk,
      choices: susunP({ v: bentuk, label: besar1(BANGUN[bentuk].nama), why: null }, cands, 4),
      hints: ['Bangun besar ini dipotong-potong. Kita mencari bentuk setiap potongannya, bukan bentuk bangun besarnya.',
        'Lihat satu potongan saja. Ada berapa sisinya?',
        'Satu potongan sudah kuwarnai. Lihat pinggirnya.',
        'Potongan yang kuwarnai punya ' + F.potong[0].length + ' sisi' + (bentuk === 'persegi' ? ' yang sama panjang.' : bentuk === 'persegiPanjang' ? ', dengan dua sisi panjang dan dua sisi pendek.' : '.'),
        'Contoh: kue lapis persegi panjang yang dipotong-potong kotak sama besar menghasilkan potongan persegi. Sekarang coba soalmu.'],
      hintVisual: { type: 'potong', f, tandai: 'satu' },
    };
  }
  const g = pick(Object.keys(GABUNG));
  const G = GABUNG[g];
  const cands: Calon[] = ['segitiga', 'persegi', 'persegiPanjang', 'segiEnam', 'lingkaran'].filter((x) => x !== G.jadi).map((x) => ({
    v: x, label: besar1(BANGUN[x].nama), why: x === bentukPotongan(G.bagian[0]) ? 'Itu bentuk potongannya. Kita mencari bentuk setelah digabung.' : 'Bayangkan potongannya digeser sampai menempel. Lihat pinggir luarnya.',
  }));
  return {
    node: 'g3', kind: 'gabung', prompt: besar1(G.nama) + ' ini digabung mengikuti panah. Jadi bangun apa?', visual: { type: 'gabung', g }, answer: G.jadi,
    choices: susunP({ v: G.jadi, label: besar1(BANGUN[G.jadi].nama), why: null }, cands, 4),
    hints: ['Potongan-potongan ini digeser sampai saling menempel. Kita mencari bentuk gabungannya.',
      'Setelah menempel, garis di tengah tidak dihitung lagi. Lihat pinggir luarnya saja.',
      'Lihat garis putus-putus. Itu pinggir luar setelah digabung.',
      'Hitung sisi pinggir luarnya, lalu bandingkan panjang sisi-sisinya.',
      'Contoh: dua segitiga siku-siku yang sama besar bisa digabung menjadi persegi panjang, seperti dua potong roti lapis yang disatukan lagi. Sekarang coba soalmu.'],
    hintVisual: { type: 'gabung', g, satukan: true },
  };
}

export const BENDA_RAK = ['apel', 'buku', 'bola', 'pensil', 'gelas', 'jeruk'];
function genG4(): Soal {
  const r = Math.random();
  const tw = 'Contoh: di rak ada boneka, mobil, lalu kapal dari kiri ke kanan. Di sebelah kanan mobil ada kapal, di sebelah kiri mobil ada boneka. Sekarang coba soalmu.';
  const arah1 = 'Kiri dan kanan dilihat dari arahmu memandang layar.';
  if (r < 0.65) {
    const atas = shuffle(BENDA_RAK).slice(0, 5);
    const jenis = r < 0.3 ? 'kanan' : r < 0.5 ? 'kiri' : 'antara';
    let ans: string, prompt: string, cands: Calon[];
    if (jenis === 'antara') {
      const i = ri(1, 3);
      ans = atas[i];
      prompt = 'Benda apa yang ada di antara ' + atas[i - 1] + ' dan ' + atas[i + 1] + '?';
      cands = atas.filter((x) => x !== ans).map((x) => ({ v: x, label: besar1(x), why: x === atas[i - 1] || x === atas[i + 1] ? 'Itu salah satu benda yang disebut. Kita mencari yang ada di tengah keduanya.' : 'Benda itu tidak berada di antara keduanya.' }));
    } else {
      const i = jenis === 'kanan' ? ri(0, 3) : ri(1, 4);
      const j = jenis === 'kanan' ? i + 1 : i - 1;
      ans = atas[j];
      prompt = 'Benda apa yang ada tepat di sebelah ' + jenis + ' ' + atas[i] + '?';
      const sebalik = jenis === 'kanan' ? atas[i - 1] : atas[i + 1];
      cands = atas.filter((x) => x !== ans && x !== atas[i]).map((x) => ({ v: x, label: besar1(x), why: x === sebalik ? 'Itu di sebelah ' + (jenis === 'kanan' ? 'kiri' : 'kanan') + ' ' + atas[i] + '. Coba lihat sisi yang satunya.' : 'Benda itu tidak tepat bersebelahan dengan ' + atas[i] + '.' }));
      cands.push({ v: atas[i], label: besar1(atas[i]), why: 'Itu bendanya sendiri. Kita mencari tetangganya.' });
      return {
        node: 'g4', kind: jenis, prompt, visual: { type: 'rak', atas }, answer: ans,
        choices: susunP({ v: ans, label: besar1(ans), why: null }, shuffle(cands.slice(0, 1)).concat(shuffle(cands.slice(1))), 4),
        hints: [arah1 + ' Kita mencari tetangga ' + atas[i] + ' di sebelah ' + jenis + '.', 'Temukan ' + atas[i] + ' dulu. Tunjuk dengan jari.',
          'Lihat tanda KIRI dan KANAN di bawah rak.', 'Dari ' + atas[i] + ', geser jarimu satu benda ke arah tanda ' + jenis.toUpperCase() + '.', tw],
        hintVisual: { type: 'rak', atas, arah: true },
      };
    }
    return {
      node: 'g4', kind: jenis, prompt, visual: { type: 'rak', atas }, answer: ans,
      choices: susunP({ v: ans, label: besar1(ans), why: null }, shuffle(cands), 4),
      hints: ['Di antara artinya berada di tengah, diapit dua benda itu.', 'Temukan kedua benda yang disebut. Tunjuk keduanya.',
        'Lihat rak ini. Kedua benda itu ada di baris yang sama.', 'Benda yang dicari ada tepat di tengah, menempel pada kedua benda itu.', tw],
      hintVisual: { type: 'rak', atas, arah: true },
    };
  }
  const semua = shuffle(BENDA_RAK);
  const atas = semua.slice(0, 3), bawah = semua.slice(3, 6);
  const k = ri(0, 2);
  const tanyaAtas = Math.random() < 0.5;
  const acuan = tanyaAtas ? bawah[k] : atas[k], ans = tanyaAtas ? atas[k] : bawah[k];
  const cands: Calon[] = [
    { v: (tanyaAtas ? bawah : atas)[(k + 1) % 3], label: besar1((tanyaAtas ? bawah : atas)[(k + 1) % 3]), why: 'Benda itu ada di baris yang sama dengan ' + acuan + '. Kita mencari baris yang lain.' },
    ...(tanyaAtas ? atas : bawah).filter((x) => x !== ans).map((x) => ({ v: x, label: besar1(x), why: 'Benda itu ada di baris yang benar, tetapi tidak tepat ' + (tanyaAtas ? 'di atas' : 'di bawah') + ' ' + acuan + '.' })),
  ];
  return {
    node: 'g4', kind: 'atasBawah', prompt: 'Benda apa yang ada tepat ' + (tanyaAtas ? 'di atas' : 'di bawah') + ' ' + acuan + '?', visual: { type: 'rak', atas, bawah }, answer: ans,
    choices: susunP({ v: ans, label: besar1(ans), why: null }, cands, 4),
    hints: ['Rak ini punya dua baris. Kita mencari benda yang tepat ' + (tanyaAtas ? 'di atas' : 'di bawah') + ' ' + acuan + '.',
      'Temukan ' + acuan + ' dulu. Ia ada di baris ' + (tanyaAtas ? 'bawah' : 'atas') + '.',
      'Lihat garis tegak yang membagi rak menjadi kolom-kolom.',
      'Dari ' + acuan + ', gerakkan jarimu lurus ' + (tanyaAtas ? 'ke atas' : 'ke bawah') + ' tanpa bergeser ke samping.',
      'Contoh: di lemari, sepatu ada di rak bawah dan tas tepat di atasnya. Jadi tas ada di atas sepatu. Sekarang coba soalmu.'],
    hintVisual: { type: 'rak', atas, bawah, arah: true },
  };
}

// Tambahan: simetri cermin. Titik sudut pada petak 0..4 (x ke kanan, y ke bawah).
export const SIMETRI: Record<string, { nama: string; titik: number[][]; v: boolean; h: boolean }> = {
  rumah: { nama: 'rumah', titik: [[0, 2], [2, 0], [4, 2], [4, 5], [0, 5]], v: true, h: false },
  persegiPanjang: { nama: 'persegi panjang', titik: [[0, 1], [4, 1], [4, 4], [0, 4]], v: true, h: true },
  segitigaSamaKaki: { nama: 'segitiga sama kaki', titik: [[0, 4], [2, 0], [4, 4]], v: true, h: false },
  panah: { nama: 'panah', titik: [[2, 0], [4, 2], [3, 2], [3, 5], [1, 5], [1, 2], [0, 2]], v: true, h: false },
  belahKetupat: { nama: 'belah ketupat', titik: [[2, 0], [4, 2.5], [2, 5], [0, 2.5]], v: true, h: true },
  hurufT: { nama: 'huruf T', titik: [[0, 0], [4, 0], [4, 1], [2.5, 1], [2.5, 5], [1.5, 5], [1.5, 1], [0, 1]], v: true, h: false },
  hurufE: { nama: 'huruf E', titik: [[0, 0], [3, 0], [3, 1], [1, 1], [1, 2], [2.5, 2], [2.5, 3], [1, 3], [1, 4], [3, 4], [3, 5], [0, 5]], v: false, h: true },
  hurufL: { nama: 'huruf L', titik: [[0, 0], [1, 0], [1, 4], [3, 4], [3, 5], [0, 5]], v: false, h: false },
  bendera: { nama: 'bendera', titik: [[0, 0], [1, 0], [1, 0.5], [4, 1.5], [1, 2.5], [1, 5], [0, 5]], v: false, h: false },
  segitigaSiku: { nama: 'segitiga siku-siku', titik: [[0, 0], [0, 4], [3, 4]], v: false, h: false },
  jajarGenjang: { nama: 'jajar genjang', titik: [[1, 1], [4, 1], [3, 4], [0, 4]], v: false, h: false },
};
function genGS(): Soal {
  if (Math.random() < 0.55) {
    const f = pick(Object.keys(SIMETRI));
    const garis: 'v' | 'h' = Math.random() < 0.6 ? 'v' : 'h';
    const ya = SIMETRI[f][garis];
    return {
      node: 'gs', kind: 'garisSimetri', prompt: 'Apakah garis putus-putus ini garis simetri?', visual: { type: 'simetri', f, garis }, answer: ya ? 'ya' : 'tidak',
      choices: [
        { v: 'ya', label: 'Ya', why: ya ? null : 'Kalau dilipat di garis itu, kedua bagiannya tidak saling menutupi dengan tepat.' },
        { v: 'tidak', label: 'Tidak', why: ya ? 'Coba bayangkan dilipat di garis itu. Kedua bagiannya saling menutupi dengan tepat.' : null },
      ],
      hints: ['Garis simetri membagi bangun menjadi dua bagian yang sama persis, seperti bayangan di cermin.',
        'Bayangkan gambar ini dilipat di garis putus-putus. Apakah kedua bagian saling menutupi?',
        'Lihat garis tipis. Itu bayangan satu bagian setelah dilipat ke sisi lain.',
        'Bandingkan bayangan dengan bagian aslinya. Apakah semua ujungnya bertemu tepat?',
        'Contoh: kupu-kupu dilipat di tengah badannya, kedua sayapnya saling menutupi. Jadi garis tengah badan kupu-kupu adalah garis simetri. Sekarang coba soalmu.'],
      hintVisual: { type: 'simetri', f, garis, lipat: true },
    };
  }
  const garis: 'v' | 'h' = Math.random() < 0.7 ? 'v' : 'h';
  const ya = shuffle(Object.keys(SIMETRI).filter((k) => SIMETRI[k][garis]));
  const tidak = shuffle(Object.keys(SIMETRI).filter((k) => !SIMETRI[k][garis]));
  const ans = ya[0];
  const kata = garis === 'v' ? 'tegak' : 'mendatar';
  return {
    node: 'gs', kind: 'cariSimetri', prompt: 'Mana yang punya garis simetri ' + kata + '?', visual: null, answer: ans,
    choices: susunP({ v: ans, label: besar1(SIMETRI[ans].nama), why: null, gambar: { type: 'simetri', f: ans } },
      tidak.slice(0, 3).map((k) => ({ v: k, label: besar1(SIMETRI[k].nama), why: 'Kalau dilipat ' + kata + ' di tengah, kedua bagiannya tidak sama persis.', gambar: { type: 'simetri', f: k } }))),
    hints: ['Garis simetri ' + kata + ' membagi gambar menjadi ' + (garis === 'v' ? 'kiri dan kanan' : 'atas dan bawah') + ' yang sama persis.',
      'Bayangkan setiap gambar dilipat ' + kata + ' tepat di tengahnya. Mana yang kedua bagiannya saling menutupi?',
      'Lihat contoh lipatan pada gambar lain di atas pilihan.',
      'Bandingkan ' + (garis === 'v' ? 'bagian kiri dan bagian kanan' : 'bagian atas dan bagian bawah') + ' setiap gambar. Coret yang tidak sama.',
      'Contoh: huruf A punya garis simetri tegak, karena kiri dan kanannya sama. Huruf F tidak punya. Sekarang coba soalmu.'],
    hintVisual: { type: 'simetri', f: tidak[tidak.length - 1], garis, lipat: true },
  };
}

// ---------- Analisis Data dan Peluang ----------
function genD1(): Soal {
  const r = Math.random();
  if (r < 0.3) {
    // Mana yang bukan anggota kelompok? Tiga punya sifat yang sama, sifat lain semua berbeda.
    const menurutBentuk = Math.random() < 0.5;
    const ws = shuffle(WARNA), bs = shuffle(BENTUK);
    const items: Tok[] = menurutBentuk
      ? [0, 1, 2].map((i) => ({ s: bs[0], c: ws[i] })).concat([{ s: bs[1], c: ws[3] }])
      : [0, 1, 2].map((i) => ({ s: bs[i], c: ws[0] })).concat([{ s: bs[3], c: ws[1] }]);
    const ans = items[3];
    return {
      node: 'd1', kind: 'bukanKelompok', prompt: 'Mana yang bukan anggota kelompok?', visual: null, answer: kunciTok(ans),
      choices: susunP(calonTok(ans, ''), items.slice(0, 3).map((t) => calonTok(t, menurutBentuk ? 'Benda itu bentuknya sama dengan dua benda lain. Warnanya memang berbeda-beda semua.' : 'Benda itu warnanya sama dengan dua benda lain. Bentuknya memang berbeda-beda semua.')), 4),
      hints: ['Tiga benda punya kesamaan. Satu benda tidak ikut kelompok itu.',
        'Lihat warnanya dulu, lalu lihat bentuknya. Mana yang sama pada tiga benda?',
        'Lihat benda-benda yang sudah kukelompokkan menurut ' + (menurutBentuk ? 'bentuk' : 'warna') + '.',
        'Ketiga anggota kelompok punya ' + (menurutBentuk ? 'bentuk' : 'warna') + ' yang sama. Cari yang ' + (menurutBentuk ? 'bentuknya' : 'warnanya') + ' berbeda.',
        'Contoh: apel, jeruk, pisang, dan sendok. Apel, jeruk, dan pisang adalah buah, jadi sendok bukan anggota kelompok. Sekarang coba soalmu.'],
      hintVisual: { type: 'sebar', items, kelompok: menurutBentuk ? 's' : 'c' },
    };
  }
  let items: Tok[], hit: Record<string, number>;
  const menurut: 'c' | 's' = Math.random() < 0.55 ? 'c' : 's';
  do {
    items = Array.from({ length: ri(8, 12) }, () => ({ s: pick(BENTUK), c: pick(WARNA) }));
    hit = {};
    for (const t of items) hit[t[menurut]] = (hit[t[menurut]] || 0) + 1;
  } while (Object.keys(hit).length < 3 || Object.values(hit).filter((v) => v === Math.max(...Object.values(hit))).length > 1);
  const kunci = Object.keys(hit);
  if (r < 0.75) {
    const x = pick(kunci), n = hit[x];
    const lain = kunci.filter((k) => k !== x);
    const jen = menurut === 'c' ? 'benda berwarna ' + x : x;
    return {
      node: 'd1', kind: menurut === 'c' ? 'hitungWarna' : 'hitungBentuk', prompt: 'Ada berapa ' + jen + '?', visual: { type: 'sebar', items }, answer: n,
      choices: susun(n, [
        { v: items.length, why: 'Itu banyak semua benda. Kita hanya menghitung ' + jen + '.' },
        { v: hit[lain[0]], why: 'Itu banyak ' + (menurut === 'c' ? 'benda berwarna ' + lain[0] : lain[0]) + '. Kita menghitung ' + jen + '.' },
        { v: n + 1, why: 'Hampir! Ada yang terhitung dua kali. Beri tanda yang sudah dihitung.' },
        { v: n - 1, why: 'Hampir! Ada yang terlewat. Cari sekali lagi di seluruh gambar.' },
      ], 4, { max: 20 }),
      hints: ['Kita hanya menghitung ' + jen + ', yang lain tidak dihitung.',
        'Cari ' + jen + ' satu per satu. Tunjuk yang sudah kamu hitung.',
        'Lihat benda-benda yang sudah kukelompokkan menurut ' + (menurut === 'c' ? 'warna' : 'bentuk') + '.',
        'Lihat kelompok ' + x + ' saja. Hitung satu per satu dari atas.',
        'Contoh: di keranjang ada 3 jeruk dan 4 apel. Kalau yang ditanya apel, jawabannya 4, bukan 7. Sekarang coba soalmu.'],
      hintVisual: { type: 'sebar', items, kelompok: menurut },
    };
  }
  const mx = Math.max(...Object.values(hit));
  const ans = kunci.find((k) => hit[k] === mx) as string;
  const kata = menurut === 'c' ? 'Warna' : 'Bentuk';
  return {
    node: 'd1', kind: 'palingBanyak', prompt: kata + ' apa yang paling banyak?', visual: { type: 'sebar', items }, answer: ans,
    choices: susunP({ v: ans, label: besar1(ans), why: null }, kunci.filter((k) => k !== ans).map((k) => ({ v: k, label: besar1(k), why: 'Ada ' + kata.toLowerCase() + ' lain yang lebih banyak. Kelompokkan dulu, lalu hitung.' })), 4),
    hints: ['Kita mencari ' + kata.toLowerCase() + ' yang muncul paling banyak.',
      'Kelompokkan benda menurut ' + kata.toLowerCase() + 'nya dulu, lalu hitung setiap kelompok.',
      'Lihat benda-benda yang sudah kukelompokkan. Setiap kolom satu ' + kata.toLowerCase() + '.',
      'Bandingkan tinggi setiap kolom. Kolom paling tinggi punya benda paling banyak.',
      'Contoh: 2 bola merah, 5 bola biru, dan 3 bola kuning. Biru paling banyak karena 5 lebih banyak dari 2 dan 3. Sekarang coba soalmu.'],
    hintVisual: { type: 'sebar', items, kelompok: menurut },
  };
}

export const BUAH = ['apel', 'jeruk', 'pisang', 'anggur'];
function dataBuah(k: number, maks: number, unik: boolean): { id: string; n: number }[] {
  let b: { id: string; n: number }[];
  do { b = shuffle(BUAH).slice(0, k).map((id) => ({ id, n: ri(1, maks) })); }
  while (unik && (new Set(b.map((x) => x.n)).size < k));
  return b;
}
function genD2(): Soal {
  const r = Math.random();
  if (r < 0.25) {
    const n = ri(3, 13);
    const c = (v: number, why: string): Calon => ({ v, label: v + ' turus', why, gambar: { type: 'turus1', n: v } });
    return {
      node: 'd2', kind: 'turusKe', prompt: 'Turus mana yang menunjukkan ' + n + '?', visual: null, answer: n,
      choices: susunP(c(n, ''), [
        c(n - 1, 'Itu ' + (n - 1) + '. Hitung lagi: setiap kelompok yang dicoret miring bernilai 5.'),
        c(n + 1, 'Itu ' + (n + 1) + '. Hitung lagi: setiap kelompok yang dicoret miring bernilai 5.'),
        n > 6 ? c(n - 5, 'Itu ' + (n - 5) + '. Ada satu kelompok lima yang kurang.') : c(n + 5, 'Itu ' + (n + 5) + '. Ada satu kelompok lima yang berlebih.'),
        c(n + 2, 'Itu ' + (n + 2) + '. Hitung lagi garis yang berdiri sendiri.'),
      ], 4),
      hints: ['Turus adalah garis-garis untuk mencatat banyak. Kita mencari turus yang bernilai ' + n + '.',
        'Satu kelompok turus berisi 4 garis tegak dan 1 garis miring, jadi bernilai 5. Berapa kelompok yang dibutuhkan?',
        'Lihat cara membuat turus: garis kelima selalu dibuat miring mencoret empat garis sebelumnya.',
        n >= 5 ? n + ' sama dengan ' + Math.floor(n / 5) + ' kelompok lima dan ' + (n % 5) + ' garis lagi. Cari turus yang seperti itu.' : n + ' kurang dari 5, jadi belum ada garis miring. Cari ' + n + ' garis tegak.',
        'Contoh: 7 ditulis dengan satu kelompok lima yang dicoret miring dan 2 garis tegak. Sekarang coba soalmu.'],
      hintVisual: { type: 'turus1', n: 5 },
    };
  }
  const baris = dataBuah(r < 0.75 ? ri(3, 4) : ri(2, 3), r < 0.75 ? 12 : 9, true).map((b) => ({ label: b.id, n: b.n }));
  const bantu = { type: 'turus' as const, baris, bantu: true };
  if (r < 0.55) {
    const x = pick(baris);
    const kel = Math.floor(x.n / 5);
    const lain = baris.find((b) => b !== x) as { label: string; n: number };
    return {
      node: 'd2', kind: 'bacaTurus', prompt: 'Berapa anak yang memilih ' + x.label + '?', visual: { type: 'turus', baris }, answer: x.n,
      choices: susun(x.n, [
        kel ? { v: x.n - kel, why: 'Garis miring juga dihitung satu. Setiap kelompok bernilai 5, bukan 4.' } : null,
        { v: lain.n, why: 'Itu turus baris ' + lain.label + '. Lihat baris ' + x.label + '.' },
        { v: x.n + 1, why: 'Hampir! Hitung lagi garis yang berdiri sendiri.' },
        { v: x.n - 1, why: 'Hampir! Hitung lagi garis yang berdiri sendiri.' },
      ], 4, { max: 20 }),
      hints: ['Teman-teman memilih buah kesukaan dan dicatat dengan turus. Kita membaca baris ' + x.label + '.',
        'Setiap kelompok turus yang dicoret miring bernilai 5. Ada berapa kelompok penuh di baris ' + x.label + '?',
        'Lihat angka 5 di atas setiap kelompok penuh.',
        kel ? 'Hitung lompat 5 untuk setiap kelompok penuh, lalu lanjutkan satu-satu untuk garis yang berdiri sendiri.' : 'Tidak ada kelompok penuh. Hitung garisnya satu per satu.',
        'Contoh: satu kelompok lima ditambah 3 garis berarti 5, lalu 6, 7, 8. Jadi 8. Sekarang coba soalmu.'],
      hintVisual: bantu,
    };
  }
  if (r < 0.75) {
    const tanyaBanyak = Math.random() < 0.6;
    const ns = baris.map((b) => b.n);
    const ans = baris[ns.indexOf(tanyaBanyak ? Math.max(...ns) : Math.min(...ns))].label;
    return {
      node: 'd2', kind: 'palingTurus', prompt: 'Buah apa yang paling ' + (tanyaBanyak ? 'banyak' : 'sedikit') + ' dipilih?', visual: { type: 'turus', baris }, answer: ans,
      choices: susunP({ v: ans, label: besar1(ans), why: null }, baris.filter((b) => b.label !== ans).map((b) => ({ v: b.label, label: besar1(b.label), why: 'Ada buah lain yang turusnya lebih ' + (tanyaBanyak ? 'banyak' : 'sedikit') + '. Hitung setiap baris.' })), 4),
      hints: ['Kita mencari buah yang paling ' + (tanyaBanyak ? 'banyak' : 'sedikit') + ' dipilih teman-teman.',
        'Hitung turus di setiap baris. Ingat, satu kelompok yang dicoret miring bernilai 5.',
        'Lihat angka 5 di atas setiap kelompok penuh.',
        'Bandingkan dulu banyaknya kelompok penuh di setiap baris, lalu garis yang berdiri sendiri.',
        'Contoh: jambu 6 turus dan mangga 9 turus. 9 lebih banyak, jadi mangga lebih banyak dipilih. Sekarang coba soalmu.'],
      hintVisual: bantu,
    };
  }
  const tot = baris.reduce((s, b) => s + b.n, 0);
  return {
    node: 'd2', kind: 'totalTurus', prompt: 'Berapa anak yang memilih semuanya?', visual: { type: 'turus', baris }, answer: tot,
    choices: susun(tot, [
      { v: baris.length, why: 'Itu banyak jenis buahnya. Kita menghitung semua anak.' },
      { v: tot - baris[baris.length - 1].n, why: 'Ada baris yang terlewat. Jumlahkan semua baris.' },
      { v: tot + 1, why: 'Hampir! Jumlahkan sekali lagi.' },
      { v: tot - 1, why: 'Hampir! Jumlahkan sekali lagi.' },
    ], 4, { max: 40 }),
    hints: ['Setiap turus adalah satu anak. Kita menghitung semua anak di semua baris.',
      'Baca dulu banyak turus di setiap baris.', 'Lihat angka 5 di atas setiap kelompok penuh.',
      'Baris pertama ada ' + baris[0].n + '. Lanjutkan menghitung maju dengan turus baris berikutnya.',
      'Contoh: 4 anak memilih jambu dan 6 anak memilih mangga. 4 + 6 = 10 anak. Sekarang coba soalmu.'],
    hintVisual: bantu,
  };
}

function genD3(): Soal {
  const r = Math.random();
  const baris = dataBuah(ri(3, 4), 9, true);
  const bantu: Visual = { type: 'pikto', baris, bantu: true };
  if (r < 0.35) {
    const x = pick(baris), lain = baris.find((b) => b !== x) as { id: string; n: number };
    return {
      node: 'd3', kind: 'bacaPikto', prompt: 'Berapa anak yang suka ' + x.id + '?', visual: { type: 'pikto', baris }, answer: x.n,
      choices: susun(x.n, [
        { v: lain.n, why: 'Itu baris ' + lain.id + '. Lihat baris ' + x.id + '.' },
        { v: baris.reduce((s, b) => s + b.n, 0), why: 'Itu semua anak. Kita hanya menghitung yang suka ' + x.id + '.' },
        { v: x.n + 1, why: 'Hampir! Hitung gambarnya satu per satu sambil menunjuk.' },
        { v: x.n - 1, why: 'Hampir! Ada gambar yang terlewat.' },
      ], 4, { max: 40 }),
      hints: ['Satu gambar buah berarti satu anak. Kita membaca baris ' + x.id + '.', 'Temukan baris ' + x.id + ', lalu hitung gambarnya.',
        'Lihat nomor kecil di bawah tiga gambar pertama setiap baris.', 'Mulai dari gambar pertama di baris ' + x.id + ': 1, 2, 3, lalu lanjutkan sampai ujung.',
        'Contoh: kalau di baris jambu ada 6 gambar, berarti 6 anak suka jambu. Sekarang coba soalmu.'],
      hintVisual: bantu,
    };
  }
  if (r < 0.65) {
    const banyak = Math.random() < 0.6;
    const ns = baris.map((b) => b.n);
    const ans = baris[ns.indexOf(banyak ? Math.max(...ns) : Math.min(...ns))].id;
    return {
      node: 'd3', kind: 'palingPikto', prompt: 'Buah apa yang paling ' + (banyak ? 'banyak' : 'sedikit') + ' disukai?', visual: { type: 'pikto', baris }, answer: ans,
      choices: susunP({ v: ans, label: besar1(ans), why: null }, baris.filter((b) => b.id !== ans).map((b) => ({ v: b.id, label: besar1(b.id), why: 'Ada baris lain yang gambarnya lebih ' + (banyak ? 'banyak' : 'sedikit') + '. Bandingkan panjang barisnya.' })), 4),
      hints: ['Kita mencari buah yang paling ' + (banyak ? 'banyak' : 'sedikit') + ' disukai.', 'Karena gambarnya sama besar dan berjajar rapi, bandingkan panjang setiap baris.',
        'Lihat nomor kecil di bawah tiga gambar pertama setiap baris. Gambar-gambarnya berjajar rapi.', 'Baris yang paling ' + (banyak ? 'panjang' : 'pendek') + ' adalah jawabannya. Telusuri ujung setiap baris.',
        'Contoh: baris jambu berisi 3 gambar dan baris mangga 7 gambar. Baris mangga lebih panjang, jadi mangga lebih banyak disukai. Sekarang coba soalmu.'],
      hintVisual: bantu,
    };
  }
  const urut = baris.slice().sort((x, y) => y.n - x.n);
  const a = urut[0], b = pick(urut.slice(1));
  const ans = a.n - b.n;
  return {
    node: 'd3', kind: 'selisihPikto', prompt: 'Berapa lebih banyak anak yang suka ' + a.id + ' daripada ' + b.id + '?', visual: { type: 'pikto', baris }, answer: ans,
    choices: susun(ans, [
      { v: a.n + b.n, why: 'Kita mencari selisihnya, bukan jumlahnya.' },
      { v: a.n, why: 'Itu banyak anak yang suka ' + a.id + '. Kita mencari kelebihannya dari ' + b.id + '.' },
      { v: b.n, why: 'Itu banyak anak yang suka ' + b.id + '. Kita mencari kelebihan ' + a.id + '.' },
      { v: ans + 1, why: 'Hampir! Hitung lagi gambar yang tidak punya pasangan.' },
    ], 4, { max: 40 }),
    hints: ['Kita membandingkan baris ' + a.id + ' dan baris ' + b.id + '. Berapa kelebihannya?',
      'Pasangkan gambar ' + a.id + ' dengan gambar ' + b.id + ' satu lawan satu. Gambar ' + a.id + ' yang tidak punya pasangan adalah kelebihannya.',
      'Lihat nomor kecil di bawah tiga gambar pertama setiap baris. Gambar-gambarnya berjajar rapi, jadi mudah dipasangkan.', 'Baris ' + b.id + ' berisi ' + b.n + ' gambar. Di baris ' + a.id + ', lewati ' + b.n + ' gambar pertama, lalu hitung sisanya.',
      'Contoh: 7 anak suka mangga dan 4 anak suka jambu. Dari 4 hitung maju sampai 7: 5, 6, 7. Ada 3, jadi 3 anak lebih banyak. Sekarang coba soalmu.'],
    hintVisual: bantu,
  };
}

// Tambahan: percobaan dengan dua kemungkinan
function genDP(): Soal {
  const r = Math.random();
  if (r < 0.3) {
    const koin = Math.random() < 0.6;
    const [w1, w2] = shuffle(['merah', 'biru', 'kuning', 'hijau']).slice(0, 2);
    const A = koin ? 'gambar' : w1, B = koin ? 'angka' : w2;
    const ans = besar1(A) + ' atau ' + B;
    return {
      node: 'dp', kind: 'hasilMungkin', prompt: koin ? 'Sebuah koin dilempar sekali. Hasil apa yang mungkin muncul?' : 'Jarum putaran ini diputar sekali. Warna apa yang mungkin ditunjuk?',
      visual: koin ? { type: 'koin', hasil: ['G', 'A'] } : { type: 'putar', warna: [w1, w2] }, answer: ans,
      choices: susunP({ v: ans, label: ans, why: null }, [
        { v: 'pasti ' + A, label: 'Pasti ' + A, why: 'Tidak pasti. ' + (koin ? 'Koin' : 'Jarum') + ' bisa berhenti di ' + (koin ? 'sisi' : 'warna') + ' mana saja.' },
        { v: 'pasti ' + B, label: 'Pasti ' + B, why: 'Tidak pasti. ' + (koin ? 'Koin' : 'Jarum') + ' bisa berhenti di ' + (koin ? 'sisi' : 'warna') + ' mana saja.' },
        { v: 'keduanya', label: besar1(A) + ' dan ' + B + ' bersamaan', why: koin ? 'Koin hanya menunjukkan satu sisi setiap kali jatuh.' : 'Jarum hanya menunjuk satu warna setiap kali berhenti.' },
      ], 4),
      hints: [koin ? 'Koin punya dua sisi: sisi gambar dan sisi angka.' : 'Putaran ini punya dua warna: ' + w1 + ' dan ' + w2 + '.',
        'Sebelum ' + (koin ? 'dilempar' : 'diputar') + ', bisakah kita tahu pasti hasilnya?', 'Lihat gambar: ada dua kemungkinan hasil.',
        'Setiap kali ' + (koin ? 'dilempar' : 'diputar') + ', hasilnya hanya satu, tetapi kita tidak bisa tahu pasti yang mana.',
        'Contoh: saat menebak tangan mana yang menyembunyikan permen, hasilnya bisa tangan kiri atau tangan kanan. Sekarang coba soalmu.'],
      hintVisual: koin ? { type: 'koin', hasil: ['G', 'A'], bantu: true } : { type: 'putar', warna: [w1, w2] },
    };
  }
  if (r < 0.7) {
    let hasil: string[];
    do { hasil = Array.from({ length: ri(6, 12) }, () => pick(['G', 'A'])); } while (!hasil.includes('G') || !hasil.includes('A'));
    const g = hasil.filter((x) => x === 'G').length, a = hasil.length - g;
    if (Math.random() < 0.5) {
      const tanyaG = Math.random() < 0.5;
      const n = tanyaG ? g : a, kata = tanyaG ? 'gambar' : 'angka';
      return {
        node: 'dp', kind: 'catatKoin', prompt: 'Koin dilempar ' + hasil.length + ' kali. Berapa kali muncul ' + kata + '?', visual: { type: 'koin', hasil }, answer: n,
        choices: susun(n, [
          { v: hasil.length, why: 'Itu banyak semua lemparan. Kita hanya menghitung ' + kata + '.' },
          { v: tanyaG ? a : g, why: 'Itu banyak ' + (tanyaG ? 'angka' : 'gambar') + '. Kita menghitung ' + kata + '.' },
          { v: n + 1, why: 'Hampir! Hitung lagi satu per satu.' },
          { v: n - 1, why: 'Hampir! Hitung lagi satu per satu.' },
        ], 4, { max: 20 }),
        hints: ['Setiap koin menunjukkan hasil satu lemparan. Kita menghitung yang ' + kata + ' saja.',
          'Tunjuk koin satu per satu dari kiri. Hitung hanya yang ' + kata + '.', 'Lihat koin yang sudah kukelompokkan: gambar di atas, angka di bawah.',
          'Hitung baris ' + kata + ' saja, satu per satu.', 'Contoh: gambar, angka, gambar, gambar. Gambar muncul 3 kali dan angka 1 kali. Sekarang coba soalmu.'],
        hintVisual: { type: 'koin', hasil, bantu: true },
      };
    }
    const ans = g > a ? 'gambar' : g < a ? 'angka' : 'sama';
    return {
      node: 'dp', kind: 'seringKoin', prompt: 'Koin dilempar ' + hasil.length + ' kali. Mana yang lebih sering muncul, gambar atau angka?', visual: { type: 'koin', hasil }, answer: ans,
      choices: [
        { v: 'gambar', label: 'Gambar', why: ans === 'gambar' ? null : 'Hitung gambar dan angka, lalu bandingkan.' },
        { v: 'angka', label: 'Angka', why: ans === 'angka' ? null : 'Hitung gambar dan angka, lalu bandingkan.' },
        { v: 'sama', label: 'Sama sering', why: ans === 'sama' ? null : 'Hitung gambar dan angka. Apakah benar-benar sama banyak?' },
      ],
      hints: ['Kita membandingkan berapa kali gambar dan berapa kali angka muncul.', 'Hitung gambar dulu, lalu hitung angka.',
        'Lihat koin yang sudah kukelompokkan: gambar di atas, angka di bawah.', 'Baris yang lebih panjang menunjukkan hasil yang lebih sering muncul.',
        'Contoh: dari 10 lemparan, gambar muncul 6 kali dan angka 4 kali. Gambar lebih sering, tetapi lemparan berikutnya tetap bisa gambar atau angka. Sekarang coba soalmu.'],
      hintVisual: { type: 'koin', hasil, bantu: true },
    };
  }
  // Pola teratur atau acak
  const [w1, w2] = shuffle(WARNA).slice(0, 2);
  const teratur = Math.random() < 0.5;
  let seq: Tok[];
  if (teratur) {
    const st = pick(['AB', 'AAB', 'ABB', 'AABB']);
    seq = Array.from({ length: 8 }, (_, i) => ({ s: 'lingkaran', c: st[i % st.length] === 'A' ? w1 : w2 }));
  } else {
    do { seq = Array.from({ length: 8 }, () => ({ s: 'lingkaran', c: pick([w1, w2]) })); } while (periodeTok(seq) <= 4);
  }
  return {
    node: 'dp', kind: 'teraturAcak', prompt: 'Urutan manik-manik ini teratur atau acak?', visual: { type: 'pola', seq }, answer: teratur ? 'teratur' : 'acak',
    choices: [
      { v: 'teratur', label: 'Teratur', why: teratur ? null : 'Coba cari bagian yang berulang. Kalau tidak ada bagian yang terus berulang, urutannya acak.' },
      { v: 'acak', label: 'Acak', why: teratur ? 'Ada bagian yang terus berulang dengan urutan sama. Itu pola teratur.' : null },
    ],
    hints: ['Urutan teratur punya bagian yang terus berulang. Urutan acak tidak punya bagian yang berulang dengan tetap.',
      'Sebut warnanya dari kiri. Bisakah kamu menebak warna berikutnya dengan yakin?', 'Lihat nomor urut di bawah manik-manik. Bandingkan manik-manik pertama, kedua, dan ketiga dengan yang sesudahnya.',
      'Coba tebak warna berikutnya satu per satu dari kiri. Kalau tebakanmu bisa selalu benar setelah beberapa manik-manik, urutannya teratur.',
      'Contoh: merah, biru, merah, biru, merah, biru itu teratur. Merah, merah, biru, merah, biru, biru, biru, merah itu acak. Sekarang coba soalmu.'],
    hintVisual: { type: 'pola', seq, nomor: true },
  };
}
/** Periode terkecil urutan warna (panjang urutan jika tidak berulang). */
export function periodeTok(seq: Tok[]): number {
  for (let p = 1; p < seq.length; p++) if (seq.every((t, i) => i < p || kunciTok(t) === kunciTok(seq[i - p]))) return p;
  return seq.length;
}
