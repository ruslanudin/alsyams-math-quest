/* Rapor mingguan untuk orang tua. Dihitung di perangkat dari catatan harian, tanpa akun dan tanpa mengirim apa pun.
   Satu minggu dimulai hari Senin. Catatan harian disimpan 10 minggu, lalu yang lama dihapus. */
import * as E from './engine.ts';
import type { NodeId, Soal } from './engine.ts';
import { TARGET_DETIK, addDays, dayDiff, parseDay, posisi, senin, today, type State } from './store.ts';
import { catatPola, infoPola, polaDari, type Pola } from './pola.ts';
import { FASE } from './kurikulum.ts';

/** Catatan satu hari. `n`: soal dan benar di percobaan pertama per level. `p`: berapa kali tiap jebakan menipu. `k`: level yang baru dikuasai. */
export interface HariRapor { n: Partial<Record<NodeId, [number, number]>>; p?: Record<string, number>; k?: NodeId[] }
export const SIMPAN_HARI = 70, MINGGU_TAMPIL = 8;

function hari(S: State, t: string): HariRapor {
  const R = (S.harian ??= {});
  if (!R[t]) for (const d of Object.keys(R)) if (dayDiff(d, t) >= SIMPAN_HARI) delete R[d];
  return (R[t] ??= { n: {} });
}
/** Jawaban pertama satu soal: masuk ke Detektif Kesalahan dan ke catatan harian. Mengembalikan kasus yang baru muncul. */
export function catatJawaban(S: State, q: Soal, i: number, tanggal = today()): string | null {
  const H = hari(S, tanggal), c = q.choices[i], benar = c?.v === q.answer, [a, b] = H.n[q.node] ?? [0, 0];
  H.n[q.node] = [a + 1, b + (benar ? 1 : 0)];
  const id = benar || !c ? null : polaDari(q.node, c.why);
  if (id) { const P = (H.p ??= {}); P[id] = (P[id] ?? 0) + 1; }
  return catatPola(S, q, i, tanggal);
}
/** Jawaban pertama yang tidak menunjuk jebakan tertentu: soal alasan, soal bertahap, memeriksa jawaban teman, atau isian yang tidak dikenal. */
export function catatHasil(S: State, id: NodeId, benar: boolean, tanggal = today()) {
  const H = hari(S, tanggal), [a, b] = H.n[id] ?? [0, 0];
  H.n[id] = [a + 1, b + (benar ? 1 : 0)];
}
/** Level yang baru pertama kali mencapai 2 bintang. */
export function catatKuasai(S: State, id: NodeId, tanggal = today()) {
  const H = hari(S, tanggal);
  if (!H.k?.includes(id)) H.k = [...(H.k ?? []), id];
}

// ---------- Isi rapor ----------
export interface BarisLevel { id: NodeId; soal: number; benar: number }
export interface Kegiatan { judul: string; alasan: string; inti: string; kata: string }
export interface Rapor {
  mulai: string; akhir: string; hari: string[];
  menit: number; menitLalu: number; hariBelajar: number; soal: number; benar: number;
  baru: NodeId[]; kuat: BarisLevel[]; ulang: { pola: Pola; kali: number }[]; temani: BarisLevel[];
  misi: string[]; gerbang: { no: number; lulus: boolean; skor: number }[]; ditangkap: Pola[]; simulasi: { jenjang: string; penuh: number; dari: number }[];
  cakupan: string; kegiatan: Kegiatan; berikut: string; kosong: boolean; tanpaCatatan: boolean;
}
const menit = (S: State, ds: string[]) => Math.round(ds.reduce((x, d) => x + (S.waktu[d] || 0), 0) / 60);
const tujuh = (awal: string) => Array.from({ length: 7 }, (_, i) => addDays(awal, i));
const pulauDari = (id: NodeId) => E.ZONA_BY[E.NODE[id].zona].pulau;
const KATA = {
  pola: 'Jebakannya memang licik. Coba tunjukkan cara kamu menghindarinya.',
  temani: 'Tidak apa-apa belum bisa. Kita coba pelan-pelan, satu langkah dulu.',
  kuat: 'Kamu sudah bisa ini. Sekarang giliran kamu yang mengajari.',
  mulai: 'Coba ceritakan, bagian mana yang membuatmu penasaran?',
};

function pilihKegiatan(S: State, r: Pick<Rapor, 'ulang' | 'temani' | 'baru' | 'kuat'>): Kegiatan {
  if (r.ulang[0]) return { judul: r.ulang[0].pola.nama, alasan: 'Dipilih karena jebakan ini paling sering muncul minggu ini.', inti: r.ulang[0].pola.rumah, kata: KATA.pola };
  const buat = (id: NodeId, alasan: string, kata: string): Kegiatan => ({ judul: E.NODE[id].title, alasan, inti: E.NODE[id].rumah, kata });
  if (r.temani[0]) return buat(r.temani[0].id, 'Dipilih karena level ini masih dipelajari minggu ini.', KATA.temani);
  const id = r.baru.at(-1) ?? r.kuat[0]?.id;
  if (id) return buat(id, 'Dipilih supaya yang baru dikuasai makin kuat.', KATA.kuat);
  const p = posisi(S).id as NodeId;
  return buat(E.NODE[p] ? p : 'n1', 'Dipilih dari level berikutnya di peta.', KATA.mulai);
}

/** Rapor untuk minggu yang memuat tanggal `t`. */
export function buatRapor(S: State, t = today()): Rapor {
  const mulai = senin(t), hs = tujuh(mulai), dalam = (d?: string) => !!d && d >= mulai && d <= hs[6];
  const L = new Map<NodeId, [number, number]>(), P = new Map<string, number>(), baru: NodeId[] = [];
  for (const d of hs) {
    const H = S.harian?.[d];
    if (!H) continue;
    for (const [id, [a, b]] of Object.entries(H.n) as [NodeId, [number, number]][]) { if (!E.NODE[id]) continue; const [x, y] = L.get(id) ?? [0, 0]; L.set(id, [x + a, y + b]); }
    for (const [id, k] of Object.entries(H.p ?? {})) P.set(id, (P.get(id) ?? 0) + k);
    for (const id of H.k ?? []) if (E.NODE[id] && !baru.includes(id)) baru.push(id);
  }
  const baris: BarisLevel[] = [...L].map(([id, [soal, benar]]) => ({ id, soal, benar }));
  const rasio = (b: BarisLevel) => b.benar / b.soal;
  const kuat = baris.filter((b) => b.soal >= 5 && rasio(b) >= 0.8).sort((a, b) => rasio(b) - rasio(a) || b.soal - a.soal || pulauDari(b.id) - pulauDari(a.id)).slice(0, 3);
  const temani = baris.filter((b) => b.soal >= 5 && rasio(b) < 0.6).sort((a, b) => rasio(a) - rasio(b)).slice(0, 2);
  const ulang = [...P].filter(([, k]) => k >= 3).map(([id, kali]) => ({ pola: infoPola(id)!, kali })).filter((x) => x.pola).sort((a, b) => b.kali - a.kali).slice(0, 3);
  const G = [S.galeri, S.galeri2, S.galeri3, S.galeri4, S.galeri5, S.galeri6] as ({ tanggal: string }[] | undefined)[];
  const misi = E.PULAU_ISI.filter((_, i) => G[i]?.some((k) => dalam(k.tanggal))).map((p) => p.misi.replace('Misi ', ''));
  const gerbang = E.PULAU_ISI.slice(1).map((p) => ({ no: p.no, g: S.gerbang?.[p.no] })).filter(({ g }) => g && dalam(g.tanggal)).map(({ no, g }) => ({ no, lulus: g!.lulus, skor: g!.skor }));
  const ditangkap = Object.entries(S.pola ?? {}).filter(([, c]) => dalam(c?.beres)).map(([id]) => infoPola(id)!).filter(Boolean);
  const simulasi = (S.tka?.riwayat ?? []).filter((x) => dalam(x.tanggal)).map((x) => ({ jenjang: x.jenjang === 'sd' ? 'SD' : 'SMP', penuh: x.penuh, dari: x.dari }));
  const soal = baris.reduce((x, b) => x + b.soal, 0), benar = baris.reduce((x, b) => x + b.benar, 0);
  const m = menit(S, hs), hariBelajar = hs.filter((d) => (S.waktu[d] || 0) >= 60 || Object.keys(S.harian?.[d]?.n ?? {}).length).length;
  const ps = [...new Set(baris.map((b) => pulauDari(b.id)))].sort((a, b) => a - b);
  const cakupan = ps.length ? [...new Set(ps.map((p) => 'Fase ' + FASE[p]))].join(' dan ') + ', ' + ps.map((p) => E.PULAU_ISI[p - 1].kelas.toLowerCase()).join(' dan ') : '';
  const inti = { ulang, temani, baru, kuat };
  return {
    mulai, akhir: hs[6], hari: hs, menit: m, menitLalu: menit(S, tujuh(addDays(mulai, -7))), hariBelajar, soal, benar, ...inti, misi, gerbang, ditangkap, simulasi,
    cakupan, kegiatan: pilihKegiatan(S, inti), berikut: posisi(S).nama, kosong: !hariBelajar && !soal, tanpaCatatan: !soal && hariBelajar > 0,
  };
}
/** Minggu yang punya catatan, terbaru lebih dulu. Minggu ini selalu ada. */
export function daftarMinggu(S: State, t = today()): string[] {
  const kini = senin(t), ada = new Set([...Object.keys(S.waktu).filter((d) => S.waktu[d] >= 60), ...Object.keys(S.harian ?? {})].map(senin));
  return Array.from({ length: MINGGU_TAMPIL }, (_, i) => addDays(kini, -7 * i)).filter((m, i) => i === 0 || ada.has(m));
}
/** Di awal minggu, minggu lalu lebih berguna untuk dibaca. */
export function mingguAwal(S: State, t = today()): string {
  const [kini, lalu] = daftarMinggu(S, t);
  return lalu && dayDiff(kini, t) < 2 && dayDiff(lalu, kini) === 7 && buatRapor(S, kini).hariBelajar < 2 ? lalu : kini;
}

const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
export function rentang(mulai: string): string {
  const a = parseDay(mulai), b = parseDay(addDays(mulai, 6)), bln = (d: Date) => BULAN[d.getMonth()];
  const kiri = a.getFullYear() !== b.getFullYear() ? a.getDate() + ' ' + bln(a) + ' ' + a.getFullYear() : a.getMonth() !== b.getMonth() ? a.getDate() + ' ' + bln(a) : String(a.getDate());
  return kiri + (kiri.includes(' ') ? ' – ' : '–') + b.getDate() + ' ' + bln(b) + ' ' + b.getFullYear();
}
export function ringkas(nama: string, r: Rapor): string {
  if (r.kosong) return 'Belum ada catatan belajar di minggu ini.';
  const awal = nama + ' belajar ' + r.hariBelajar + ' hari, ' + (r.menit ? 'sekitar ' + r.menit + ' menit' : 'kurang dari 1 menit');
  return r.soal ? awal + ', dan mengerjakan ' + r.soal + ' soal. ' + r.benar + ' di antaranya benar di percobaan pertama.' : awal + '.';
}
/** Teks untuk ditempel orang tua sendiri ke catatan atau pesan. */
export function teksRapor(nama: string, r: Rapor): string {
  const b = ['Rapor mingguan ' + nama + ', ' + rentang(r.mulai), ringkas(nama, r)];
  const daftar = (judul: string, xs: string[]) => { if (xs.length) b.push('', judul, ...xs.map((x) => '- ' + x)); };
  daftar('Yang kuat', r.kuat.map((k) => E.NODE[k.id].title + ': ' + k.benar + ' dari ' + k.soal + ' benar'));
  daftar('Baru dikuasai', r.baru.map((id) => E.NODE[id].title));
  daftar('Kesalahan yang berulang', r.ulang.map((u) => 'Sering ' + u.pola.ortu + ' (' + u.kali + ' kali)'));
  b.push('', '10 menit di rumah: ' + r.kegiatan.inti, '', 'Catatan latihan dari Alsyams Math Quest, bukan penilaian resmi.');
  return b.join('\n');
}
export const targetHari = (S: State, d: string) => (S.waktu[d] || 0) >= TARGET_DETIK;
