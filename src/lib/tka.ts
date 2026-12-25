/* Simulasi TKA Matematika untuk SD dan SMP. Soalnya buatan sendiri; yang diikuti hanya bentuk, banyak soal, waktu, dan cakupan materinya.
   Format dibaca pada TKA_INFO.dibaca. Kalau aturan resminya berubah, ubah TKA_INFO, MATERI, dan RANCANGAN. */
import * as E from './engine.ts';
import type { NodeId, Soal, Visual } from './engine.ts';
import { pick, shuffle } from './acak.ts';
import { tandaSoal } from './pola.ts';
import { today, type State } from './store.ts';
import { catatJawaban } from './rapor.ts';
import { KONTEKS, type ElemenTka, type Jenjang } from './tkaKonteks.ts';

export type { ElemenTka, Jenjang };
export const TKA_INFO = {
  soal: 30, menit: 75, dibaca: '26 Desember 2026',
  dasar: 'Peraturan Kepala BSKAP Nomor 047/H/AN/2025 tentang kerangka asesmen TKA SD/MI dan SMP/MTs',
};
export const NAMA_JENJANG: Record<Jenjang, string> = { sd: 'SD/MI', smp: 'SMP/MTs' };
export const NAMA_ELEMEN: Record<ElemenTka, string> = { bilangan: 'Bilangan', aljabar: 'Aljabar', geo: 'Geometri dan Pengukuran', data: 'Data' };
export const namaElemen = (j: Jenjang, e: ElemenTka) => (e === 'data' && j === 'smp' ? 'Data dan Peluang' : NAMA_ELEMEN[e]);

/** Level yang materinya ada di kerangka TKA setiap jenjang. Bangun, data, atau peluang di luar kerangka tidak dimasukkan. */
export const MATERI: Record<Jenjang, Partial<Record<ElemenTka, NodeId[]>>> = {
  sd: {
    bilangan: ['b27', 'b28', 'b32', 'b33', 'b34', 'b35', 'b36', 'b37', 'b38'],
    geo: ['g21', 'g22', 'g23', 'g31', 'g32', 'u22', 'u23', 'u25', 'u31', 'u32', 'u33', 'u34', 'u35'],
    data: ['d22', 'd23', 'd31', 'd32', 'd21'],
  },
  smp: {
    bilangan: ['b34', 'b42', 'b43', 'b44', 'b46', 'b47', 'b48', 'b51', 'b56', 'b61', 'b62', 'b64'],
    aljabar: ['a42', 'a45', 'a4n', 'a51', 'a52', 'a53', 'a55', 'a62', 'a63', 'a64', 'a65'],
    geo: ['u42', 'u43', 'u44', 'u33', 'u52', 'u62', 'u64', 'g51', 'g52', 'g53', 'g61', 'g62', 'g64', 'g65', 'g66'],
    data: ['d42', 'd43', 'd44', 'd45', 'd53', 'd54'],
  },
};
/** Level yang sebagian soalnya di luar kerangka: hanya soal tentang volume yang dipakai. */
const SARING: Partial<Record<NodeId, RegExp>> = { u62: /volume/i, u64: /volume/i };
/** Diutamakan soal dengan empat pilihan, seperti pilihan ganda pada umumnya. Level yang memang hanya punya dua atau tiga pilihan tetap dipakai. */
function soalTka(id: NodeId): Soal {
  const cocok = (q: Soal) => !SARING[id] || SARING[id]!.test(q.prompt);
  let q = E.soal(id);
  for (let k = 0; k < 200 && !cocok(q); k++) q = E.soal(id);
  for (let k = 0; k < 40 && q.choices.length < 4; k++) { const r = E.soal(id); if (cocok(r)) q = r; }
  return q;
}
export type Mode = 'penuh' | 'singkat';
/** Banyak pilihan ganda per elemen, lalu banyak soal berkonteks per bentuk. Pembagian per elemen disusun sendiri karena kerangka resminya tidak menyebut angka. */
export const RANCANGAN: Record<Jenjang, Record<Mode, { pg: Partial<Record<ElemenTka, number>>; mcma: number; kategori: number }>> = {
  sd: { penuh: { pg: { bilangan: 8, geo: 6, data: 4 }, mcma: 3, kategori: 9 }, singkat: { pg: { bilangan: 3, geo: 2, data: 1 }, mcma: 1, kategori: 3 } },
  smp: { penuh: { pg: { bilangan: 4, aljabar: 4, geo: 5, data: 3 }, mcma: 7, kategori: 7 }, singkat: { pg: { bilangan: 2, aljabar: 2, geo: 1, data: 1 }, mcma: 2, kategori: 2 } },
};
export const banyakSoal = (j: Jenjang, m: Mode) => { const r = RANCANGAN[j][m]; return Object.values(r.pg).reduce((a, b) => a + b, 0) + r.mcma + r.kategori; };

export interface Pernyataan { t: string; b: boolean; s: string }
export type ButirTka =
  | { f: 'pg'; e: ElemenTka; q: Soal }
  | { f: 'mcma' | 'kategori'; e: ElemenTka; k: string; teks: string; visual?: Visual; butir: Pernyataan[] };
/** Pilihan ganda: nomor pilihan. MCMA: nomor-nomor yang dicentang. Kategori: benar, salah, atau null per pernyataan. */
export type JawabTka = number | number[] | (boolean | null)[] | null;

function butirKonteks(id: string, f: 'mcma' | 'kategori'): ButirTka {
  const K = KONTEKS.find((x) => x.id === id)!, C = K.buat(), n = f === 'mcma' ? 4 : 3;
  const benar = f === 'mcma' ? pick([2, 2, 3]) : pick([1, 2]);
  const tanda = shuffle(Array.from({ length: n }, (_, i) => i < benar));
  return { f, e: K.elemen, k: id, teks: C.teks, ...(C.visual ? { visual: C.visual } : {}), butir: shuffle(C.fakta).slice(0, n).map((x, i) => ({ t: tanda[i] ? x.ya : x.bukan, b: tanda[i], s: x.sebab })) };
}
/** Satu paket soal baru. Level dan cerita dipakai bergiliran, dan tidak ada soal yang sama persis. */
export function buatPaket(j: Jenjang, m: Mode): ButirTka[] {
  const R = RANCANGAN[j][m], ada = new Set<string>(), out: ButirTka[] = [];
  for (const [e, n] of Object.entries(R.pg) as [ElemenTka, number][]) {
    const antre = shuffle(MATERI[j][e]!);
    for (let i = 0; i < n; i++) {
      let q = soalTka(antre[i % antre.length]);
      for (let k = 0; k < 40 && ada.has(tandaSoal(q)); k++) q = soalTka(antre[i % antre.length]);
      ada.add(tandaSoal(q));
      out.push({ f: 'pg', e, q: { ...q, hintVisual: undefined as unknown as Visual } });
    }
  }
  // Cerita dipilih merata antarelemen, supaya latihan singkat pun tidak menumpuk di satu elemen.
  const per = new Map<ElemenTka, string[]>();
  for (const k of shuffle(KONTEKS.filter((x) => x.jenjang === j))) per.set(k.elemen, [...(per.get(k.elemen) ?? []), k.id]);
  const giliran: string[] = [], kolam = shuffle([...per.values()]);
  while (kolam.some((x) => x.length)) for (const x of kolam) { const id = x.pop(); if (id) giliran.push(id); }
  const pakai = giliran.slice(0, R.mcma + R.kategori), bentuk = shuffle(pakai.map((_, i) => (i < R.mcma ? 'mcma' as const : 'kategori' as const)));
  pakai.forEach((id, i) => out.push(butirKonteks(id, bentuk[i])));
  return shuffle(out);
}

export const kosongkan = (b: ButirTka): JawabTka => (b.f === 'pg' ? null : b.f === 'mcma' ? [] : b.butir.map(() => null));
export const terisi = (b: ButirTka, j: JawabTka) => (b.f === 'pg' ? typeof j === 'number' : Array.isArray(j) && (b.f === 'mcma' ? j.length > 0 : j.every((x) => x !== null)));
export interface Nilai { penuh: boolean; tepat: number; dari: number }
/** Satu soal bernilai penuh kalau semua bagiannya tepat. `tepat` dan `dari` menghitung bagiannya. */
export function nilai(b: ButirTka, j: JawabTka): Nilai {
  if (b.f === 'pg') { const ok = typeof j === 'number' && b.q.choices[j]?.v === b.q.answer; return { penuh: ok, tepat: ok ? 1 : 0, dari: 1 }; }
  const xs = (Array.isArray(j) ? j : []) as (number | boolean | null)[];
  const tepat = b.f === 'mcma' ? (xs.length ? b.butir.filter((p, i) => xs.includes(i) === p.b).length : 0) : b.butir.filter((p, i) => xs[i] === p.b).length;
  return { penuh: tepat === b.butir.length, tepat, dari: b.butir.length };
}

export interface JalanTka { jenjang: Jenjang; mode: Mode; soal: ButirTka[]; jawab: JawabTka[]; ragu: number[]; i: number; /** Detik tersisa, atau null kalau tanpa waktu. */ sisa: number | null; habis?: boolean }
export interface HasilTka { tanggal: string; jenjang: Jenjang; mode: Mode; soal: ButirTka[]; jawab: JawabTka[]; pakai: number | null }
export interface RiwayatTka { tanggal: string; jenjang: Jenjang; mode: Mode; penuh: number; dari: number }
export interface CatatanTka { jalan?: JalanTka; hasil?: HasilTka; riwayat?: RiwayatTka[] }

export function mulaiTka(j: Jenjang, m: Mode, waktu: boolean): JalanTka {
  const soal = buatPaket(j, m);
  return { jenjang: j, mode: m, soal, jawab: soal.map(kosongkan), ragu: [], i: 0, sisa: waktu ? Math.round((TKA_INFO.menit * 60 * soal.length) / TKA_INFO.soal) : null };
}
const penuhWaktu = (n: number) => Math.round((TKA_INFO.menit * 60 * n) / TKA_INFO.soal);
/** Menutup simulasi: hasil disimpan, dan pilihan gandanya ikut dicatat untuk Detektif Kesalahan dan rapor mingguan. */
export function selesaiTka(S: State, tanggal = today()) {
  const J = S.tka?.jalan;
  if (!J) return;
  J.soal.forEach((b, i) => { const j = J.jawab[i]; if (b.f === 'pg' && typeof j === 'number') catatJawaban(S, b.q, j, tanggal); });
  const penuh = J.soal.filter((b, i) => nilai(b, J.jawab[i]).penuh).length;
  S.tka = {
    hasil: { tanggal, jenjang: J.jenjang, mode: J.mode, soal: J.soal, jawab: J.jawab, pakai: J.sisa === null || J.habis ? null : penuhWaktu(J.soal.length) - J.sisa },
    riwayat: [{ tanggal, jenjang: J.jenjang, mode: J.mode, penuh, dari: J.soal.length }, ...(S.tka?.riwayat ?? [])].slice(0, 12),
  };
}
export interface RingkasTka { penuh: number; dari: number; elemen: { e: ElemenTka; nama: string; penuh: number; dari: number }[]; bentuk: { f: ButirTka['f']; nama: string; penuh: number; dari: number }[]; latih: NodeId[] }
export const NAMA_BENTUK: Record<ButirTka['f'], string> = { pg: 'Pilihan ganda', mcma: 'Pilihan ganda kompleks', kategori: 'Benar atau salah' };
/** Cerita dipetakan ke level yang materinya paling dekat, untuk saran latihan. */
export const LATIH: Record<string, NodeId> = {
  pecahan: 'b36', perahu: 'b34', panen: 'b32', beras: 'b38', kebun: 'u32', akuarium: 'u25', bus: 'b48', segiempat: 'g22', jadwal: 'u34', satuan: 'u23', pinjam: 'd32', sepatu: 'd31',
  suhu: 'b42', peta: 'b47', pagar: 'b56', akar: 'b62', toko: 'a64', fungsi: 'a52', kursi: 'a4n', sepeda: 'a55', tangga: 'g62', sejajar: 'u44', titik: 'g64', limas: 'u62', nilai: 'd42', kelereng: 'd54',
};
export function ringkasTka(H: HasilTka): RingkasTka {
  const n = H.soal.map((b, i) => ({ b, v: nilai(b, H.jawab[i]) }));
  const kira = (xs: typeof n) => ({ penuh: xs.filter((x) => x.v.penuh).length, dari: xs.length });
  const es = (Object.keys(NAMA_ELEMEN) as ElemenTka[]).filter((e) => n.some((x) => x.b.e === e)), fs = (['pg', 'mcma', 'kategori'] as const).filter((f) => n.some((x) => x.b.f === f));
  const salah = n.filter((x) => !x.v.penuh).map((x) => (x.b.f === 'pg' ? x.b.q.node : LATIH[x.b.k]));
  const hitung = new Map<NodeId, number>(); salah.forEach((id) => hitung.set(id, (hitung.get(id) ?? 0) + 1));
  return {
    ...kira(n), elemen: es.map((e) => ({ e, nama: namaElemen(H.jenjang, e), ...kira(n.filter((x) => x.b.e === e)) })),
    bentuk: fs.map((f) => ({ f, nama: NAMA_BENTUK[f], ...kira(n.filter((x) => x.b.f === f)) })),
    latih: [...hitung].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id]) => id),
  };
}
export const jamMenit = (d: number) => String(Math.floor(d / 60)).padStart(2, '0') + ':' + String(d % 60).padStart(2, '0');
