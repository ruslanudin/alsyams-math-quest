/* Soal cerita sehari-hari: matematika yang sama, dipakai untuk memutuskan sesuatu di rumah, sekolah, pasar, atau perjalanan.
   Semua cerita ditulis sendiri. Isinya dibagi tiga berkas: Pulau 1 sampai 3, Pulau 4 sampai 6, dan tambahan. */
import { pick, shuffle } from './acak.ts';
import type { NodeId, Pilihan, Soal, Visual } from './engine.ts';
import { tulis } from './tahap.ts';
import { KONTEKS_A } from './konteksA.ts';
import { KONTEKS_B } from './konteksB.ts';
import { KONTEKS_C } from './konteksC.ts';

/** Satu cerita: soal, jawaban, jawaban lain yang sering muncul beserta balasannya, dan dua petunjuk. */
export interface Kisah {
  t: string; j: number | string; s: [number | string, string][]; h: [string, string];
  /** Ditulis di depan dan di belakang jawaban berupa bilangan, misalnya "Rp" atau " cm". */
  pre?: string; post?: string; v?: Visual;
  /** Arti jawabannya di dalam cerita, muncul setelah anak menjawab. */
  b?: string;
}
export type PetaKisah = Partial<Record<NodeId, (() => Kisah)[]>>;
export const KONTEKS: PetaKisah = { ...KONTEKS_A, ...KONTEKS_B, ...KONTEKS_C };
export const punyaKonteks = (n: NodeId) => KONTEKS[n]?.length ?? 0;

export function soalKonteks(n: NodeId): Soal | null {
  const G = KONTEKS[n];
  if (!G) return null;
  const k = pick(G)(), label = (x: number | string) => (typeof x === 'number' ? (k.pre ?? '') + tulis(x) + (k.post ?? '') : x);
  const ada = new Set([label(k.j)]), lain: Pilihan[] = [];
  const tambah = (v: number | string, why: string) => {
    if (lain.length >= 3 || (typeof v === 'number' && typeof k.j === 'number' && ((v < 0 && k.j >= 0) || !Number.isFinite(v) || (Number.isInteger(k.j) && !Number.isInteger(v))))) return;
    if (!ada.has(label(v))) { ada.add(label(v)); lain.push({ v, label: label(v), why }); }
  };
  k.s.forEach(([v, why]) => tambah(v, why));
  if (typeof k.j === 'number') { const d = Math.abs(k.j) >= 1000 ? 10 ** (String(Math.round(Math.abs(k.j))).length - 2) : Math.abs(k.j) >= 100 ? 10 : 1; for (const x of [k.j + d, k.j - d, k.j + 2 * d]) if (lain.length < 2 || (lain.length < 3 && k.s.length > 2)) tambah(Math.round(x * 1000) / 1000, 'Belum tepat. Baca ceritanya sekali lagi, lalu hitung pelan-pelan.'); }
  return {
    node: n, kind: 'cerita', prompt: k.t, visual: k.v ?? null, answer: k.j, choices: shuffle([{ v: k.j, label: label(k.j), why: null }, ...lain]),
    hints: ['Bayangkan kejadiannya. Apa yang diketahui, dan apa yang ditanyakan?', ...k.h], hintVisual: null, bahas: k.b,
  };
}

/** Soal mesin yang sudah berlatar kehidupan sehari-hari, dipakai untuk level yang ceritanya sudah banyak. */
const SEHARI = /\b(Dina|Raka|Sari|Fikri|Wati|Budi|Rani|Dimas|Ayu|Joko|Sinta|Rina|Andi|Ani|Bayu|Lala|Bu|Pak|Ibu|Ayah|Kakak|Adik|toko|pasar|kelas|sekolah|siswa|anak|murid|orang|kue|roti|apel|jeruk|mangga|pensil|buku|kelereng|kebun|taman|kolam|sawah|petani|harga|uang|belanja|membeli|beras|gula|air|gelas|botol|ember|mobil|motor|sepeda|bus|kereta|kapal|rumah|pohon|tanaman|tangga|tiang|bola|dadu|koin|kantong|suhu|hujan|pukul|menit|hari|minggu|resep|kardus|kotak|kaleng|pita|tali|peta|tabungan|diskon|pajak|burung|ayam|kucing|ikan|penumpang|ulangan|permen|lampu|baterai|telur|kalender|jengkal|klip)\b|Rp\d/;
/** Isian hitungan murni, seperti "3 jam 25 menit = … menit", belum termasuk cerita. */
const MURNI = /= …|= \?|sama dengan (…|berapa)|□|^(Lengkapi|Sederhanakan|Hitung)/;
export const berkonteks = (q: Soal) => q.kind === 'cerita' || (SEHARI.test(q.prompt) && !MURNI.test(q.prompt));
