/* Topik terhubung: satu level menyambung ke Bekal, Detektif Kesalahan, misi pulau, dan kegiatan rumah yang sama topiknya.
   Bekal umum disusun dari soal, contoh, dan penjelasan milik level itu sendiri, jadi setiap level punya bekal. */
import * as E from './engine.ts';
import type { NodeId, Pilihan, Soal } from './engine.ts';
import { infoPola, polaDari, type Pola } from './pola.ts';
import { today, type State } from './store.ts';

const ingat = new Map<NodeId, string | null>();
/** Jebakan yang paling sering muncul di level ini. */
export function polaLevel(node: NodeId): Pola | undefined {
  let id = ingat.get(node);
  if (id === undefined) {
    const n = new Map<string, number>();
    for (let i = 0; i < 80; i++) for (const c of E.soal(node).choices) { const p = polaDari(node, c.why); if (p) n.set(p, (n.get(p) ?? 0) + 1); }
    id = [...n].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null; ingat.set(node, id);
  }
  return id ? infoPola(id) : undefined;
}

/** Alasan yang bisa cocok untuk jawaban salah mana pun, jadi tidak dipakai sebagai pilihan. */
const KABUR = /^(Belum tepat|Hampir|Hitung lagi|Periksa|Coba|Kelebihan|Kurang)/;
export interface Alasan { t: string; benar: boolean; balas: string }
export interface BekalTopik { q: Soal; contoh: string; jebak: { q: Soal; bisik: Pilihan; alasan: Alasan[]; pola: Pola } | null }
/** Bekal umum: satu contoh dengan gambarnya, satu soal dengan gambar yang sudah terbuka, dan satu bisikan jebakan yang harus dibantah. */
export function bekalTopik(node: NodeId): BekalTopik {
  const q = E.soal(node), contoh = q.hints[4].replace(/\s*Sekarang coba soalmu\.?$/, '');
  const pola = polaLevel(node);
  if (!pola) return { q, contoh, jebak: null };
  let jebak: BekalTopik['jebak'] = null;
  // Lebih dulu soal yang punya alasan lain sebagai pembanding, supaya anak benar-benar memilih.
  for (let i = 0; i < 400; i++) {
    const s = E.soal(node), bisik = s.choices.find((c) => polaDari(node, c.why) === pola.id);
    if (!bisik?.why) continue;
    const lain = [...new Set(s.choices.map((c) => c.why).filter((w): w is string => !!w && w !== bisik.why && !KABUR.test(w)))].slice(0, 1);
    if (!lain.length && i < 300) { jebak ??= susun(s, bisik, [], pola); continue; }
    jebak = susun(s, bisik, lain, pola); break;
  }
  return { q, contoh, jebak };
}
/** Tanpa sapaan "Hampir!" di depannya, karena di sini anak yang menjelaskan. */
export const rapi = (w: string) => w.replace(/^(Hampir!|Belum tepat\.)\s*/, '');
function susun(q: Soal, bisik: Pilihan, lain: string[], pola: Pola): BekalTopik['jebak'] {
  const alasan: Alasan[] = [{ t: rapi(bisik.why!), benar: true, balas: 'Tepat! Kamu bisa menjelaskan kelirunya, bukan hanya menghindarinya.' },
    ...lain.map((t) => ({ t, benar: false, balas: 'Itu alasan untuk jawaban yang lain. Cocokkan dengan bisikan ini.' })),
    { t: 'Bisikan itu tidak keliru', benar: false, balas: 'Ada yang keliru di sana. Kerjakan soalnya, lalu bandingkan dengan bisikannya.' }];
  for (let i = alasan.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [alasan[i], alasan[j]] = [alasan[j], alasan[i]]; }
  return { q, bisik, alasan, pola };
}

/** Level yang benar-benar dipakai di dalam misi pulaunya, dan untuk apa. */
const MISI: Partial<Record<NodeId, string>> = {
  n5: 'menjumlahkan harga belanjaan', n6: 'menghitung kembalian', d2: 'mencatat penjualan', d3: 'membaca barang terlaris',
  b23: 'menghitung total belanja dan sisa kas', b24: 'menghitung harga beberapa bungkus', b25: 'menghitung banyak bungkus untuk 24 anak', u22: 'mengubah panjang pita menjadi meter', d23: 'membuat diagram camilan favorit',
  b33: 'menghitung biaya dan sisa dana', u31: 'mengukur panjang pagar', u32: 'menghitung luas petak bunga', u33: 'menghitung luas taman berbentuk L', g33: 'menata petak di denah',
  b47: 'mengubah jarak di peta menjadi jarak sebenarnya', b48: 'menghitung lama perjalanan', g43: 'menemukan letak harta',
  a52: 'mengisi tabel biaya kedua paket', a53: 'membaca titik saat biayanya sama', a5m: 'menyusun rumus biaya', d53: 'memakai rata-rata pemakaian keluarga',
  g61: 'menghitung jarak dari truk ke jendela', g62: 'memilih tangga yang cukup panjang', u65: 'menghitung isi tangki air',
};
export function misiTopik(node: NodeId): { pulau: number; nama: string; untuk: string } | null {
  const untuk = MISI[node]; if (!untuk) return null;
  const pulau = E.ZONA_BY[E.NODE[node].zona].pulau;
  return { pulau, nama: E.PULAU_ISI[pulau - 1].misi, untuk };
}

/** Kegiatan rumah yang sudah dicoba bersama, dengan tanggalnya. Ditekan lagi berarti dibatalkan. */
export function tandaiRumah(S: State, node: NodeId) {
  const R = (S.rumah ??= {});
  if (R[node]) delete R[node]; else R[node] = today();
}
export const daftarRumah = (S: State): { id: NodeId; tanggal: string }[] =>
  (Object.entries(S.rumah ?? {}) as [NodeId, string][]).filter(([id]) => E.NODE[id]).map(([id, tanggal]) => ({ id, tanggal })).sort((a, b) => (a.tanggal < b.tanggal ? 1 : -1));
