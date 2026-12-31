/* Keadaan pemain dan aturan kemajuan. Saat ini disimpan di localStorage perangkat;
   bila orang tua masuk ke akunnya, kemajuan yang sama juga dikirim ke sana (lihat sinkron.ts). */
import { wajibZona, ELEMEN, NODE, PULAU_ISI, ZONA, ZONA_BY, awalBidang, pulauLevel, pulauMain, tangga, zonaPulau, type Harga, type InfoZona, type NodeId, type Pembeli, type ZonaId } from './engine.ts';
import { namaTempat } from './tempat.ts';
import type { Belanja } from './pulau2.ts';
import type { RincianTaman, Sel } from './pulau3.ts';
import type { RuteHarta } from './pulau4.ts';
import type { PaketData } from './pulau5.ts';
import type { PemadamData } from './pulau6.ts';
import type { Titik } from './pulau2.ts';

import type { HasilUji, UjiAwal } from './ujiawal.ts';
import type { CatatanPola } from './pola.ts';
import type { HariRapor } from './rapor.ts';
import type { CatatanTka } from './tka.ts';
import { ID_LAMA, KEY, simpanPemain } from './kunci.ts';
export { KEY };
export const SOAL_PER_LEVEL = 5;
export const TARGET_DETIK = 600;

import { rapikanMode, type Mode } from './jalur.ts';
import { ruteGabungan } from './gabungan.ts';
export type { Mode };
export interface Profil { nama: string; kelas: number; mode: Mode; minat: string }
export interface NodeState { bintang: number; tes: boolean; main: number }
export interface Karya { tanggal: string; harga: Harga; daftar: Pembeli[]; terlaris: string }
/** Hasil misi Pesta Kelas (Pulau 2). */
export interface KaryaPesta { tanggal: string; suara: Record<string, number>; favorit: string; belanja: Belanja[]; total: number; kas: number; sisa: number }
/** Hasil misi Taman Sekolah (Pulau 3). */
export interface KaryaTaman { tanggal: string; W: number; H: number; w: number; h: number; sel: Sel[]; bunga: Sel[]; keliling: number; luas: number; rincian: RincianTaman[]; total: number; dana: number; sisa: number }
/** Hasil misi Peta Harta Karun (Pulau 4). */
export interface KaryaHarta { tanggal: string; maks: number; tempat: { n: string; x: number; y: number }[]; harta: Titik; skala: number; rute: RuteHarta[]; total: number; laju: number; waktu: number }
/** Hasil misi Paket Data Termurah (Pulau 5). */
export interface KaryaPaket extends PaketData { tanggal: string; pilih: 'A' | 'B'; biayaA: number; biayaB: number; hemat: number; surat: string }
/** Hasil misi Tangga Pemadam (Pulau 6). */
export interface KaryaPemadam extends PemadamData { tanggal: string; laporan: string }
export interface HasilGerbang { lulus: boolean; skor: number; tanggal: string }
export interface State {
  v: 1;
  /** Penanda pemain. Kemajuan lama belum punya id dan dianggap pemain 'utama'. */
  id?: string;
  /** Nomor anak di akun orang tua, bila kemajuannya juga disimpan di sana. */
  anakId?: string;
  /** Kapan terakhir disimpan (milidetik), untuk menggabungkan kemajuan dari dua perangkat. */
  diubah?: number;
  profil: Profil | null;
  tes: { mulai: number; tanggal?: string; lewat?: boolean; zona?: Partial<Record<ZonaId, number>> } | null;
  /** Uji awal yang belum selesai, supaya bisa dilanjutkan. */
  ujiJalan?: UjiAwal;
  /** Hasil uji awal terakhir beserta soal-soalnya. */
  hasilUji?: HasilUji;
  /** Zona yang terakhir dibuka di peta pulau. */
  zona?: ZonaId;
  /** Pulau yang terakhir dibuka. */
  pulau?: number;
  /** Hasil tantangan gerbang, per nomor pulau tujuan. */
  gerbang?: Partial<Record<string, HasilGerbang>>;
  /** Misi Pesta Kelas (Pulau 2) dan galerinya. */
  misi2?: { selesai: boolean };
  galeri2?: KaryaPesta[];
  /** Misi Taman Sekolah (Pulau 3) dan galerinya. */
  misi3?: { selesai: boolean };
  galeri3?: KaryaTaman[];
  /** Misi Peta Harta Karun (Pulau 4) dan galerinya. */
  misi4?: { selesai: boolean };
  galeri4?: KaryaHarta[];
  /** Misi Paket Data Termurah (Pulau 5) dan galerinya. */
  misi5?: { selesai: boolean };
  galeri5?: KaryaPaket[];
  /** Misi Tangga Pemadam (Pulau 6) dan galerinya. */
  misi6?: { selesai: boolean };
  galeri6?: KaryaPemadam[];
  /** 'bab': pemain baru yang memainkan Bab 1 (lihat bab.ts). Pemain lama tidak punya tanda ini, jadi semuanya terbuka. */
  paket?: 'bab';
  /** Kelas yang Bab 1-nya gratis untuk pemain ini, kalau berbeda dari kelas di profilnya (lihat bab.ts). */
  kelasBab?: number;
  /** Bab berbayar yang sudah diteropong, dengan tanggalnya. Gambarnya jelas, tetapi babnya tetap terkunci. */
  teropong?: Partial<Record<string, string>>;
  /** Surat Kapten Syams untuk orang tua setelah Bab 1 selesai. */
  surat?: 'diantar' | 'dibaca';
  /** Teka-teki harian terakhir yang selesai. */
  teka?: { tanggal: string; kelas: number };
  nodes: Partial<Record<NodeId, NodeState>>;
  xp: number;
  lencana: string[];
  streak: { n: number; last: string | null; shieldWeek: string | null };
  waktu: Record<string, number>;
  galeri: Karya[];
  misi: { selesai: boolean };
  set: { bacakan: boolean; ujiBuka: boolean };
  stat: Partial<Record<NodeId, { soal: number; pertama: number; bantu: number }>>;
  /** Detektif Kesalahan: catatan jebakan yang pernah menipu, per jenis (lihat pola.ts). */
  pola?: Partial<Record<string, CatatanPola>>;
  /** Catatan harian untuk rapor mingguan, paling lama 10 minggu (lihat rapor.ts). */
  harian?: Record<string, HariRapor>;
  /** Simulasi TKA: yang sedang berjalan, hasil terakhir, dan riwayat singkat (lihat tka.ts). */
  tka?: CatatanTka;
  /** Bekal Kapten yang sudah pernah dibuka, supaya tidak muncul sendiri lagi. */
  bekal?: Partial<Record<NodeId, true>>;
  /** Kegiatan rumah yang sudah dicoba bersama keluarga, dengan tanggalnya (lihat topik.ts). */
  rumah?: Partial<Record<NodeId, string>>;
  /** Kampung Nusantara: pilihan anak dan tahap yang sudah pernah dilihat. Besarnya dihitung dari level (lihat kampung.ts). */
  kampung?: { /** Nama pilihan anak saat meresmikan kampungnya di akhir Bab 1, dan tanggalnya. */ nama?: string; resmi?: string; kapal?: string; layar?: number; lihat?: Partial<Record<string, number>> };
}

export const baru = (): State => ({
  v: 1, profil: null, tes: null, nodes: {}, xp: 0, lencana: [],
  streak: { n: 0, last: null, shieldWeek: null }, waktu: {}, galeri: [], misi: { selesai: false },
  set: { bacakan: true, ujiBuka: false }, stat: {},
});

export function muat(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return perbaikiLama({ ...baru(), id: ID_LAMA, ...JSON.parse(raw) });
  } catch { /* penyimpanan tidak tersedia */ }
  return baru();
}
export function simpan(S: State) { S.diubah = Date.now(); simpanPemain(S); }
/** Pemain baru dengan penanda sendiri. */
export const pemainBaru = (): State => ({ ...baru(), id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) });

// ---------- tanggal lokal ----------
export const fmt = (d: Date) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
export const today = () => fmt(new Date());
export const parseDay = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const dayDiff = (a: string, b: string) => Math.round((parseDay(b).getTime() - parseDay(a).getTime()) / 86400000);
export const addDays = (s: string, n: number) => { const d = parseDay(s); d.setDate(d.getDate() + n); return fmt(d); };
export const senin = (s: string) => { const d = parseDay(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return fmt(d); };
export const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

// ---------- aturan kemajuan ----------
export const kuasai = (S: State, id: NodeId) => { const n = S.nodes[id]; return (!!n && (n.bintang >= 2 || n.tes)) || sisipLewat(S, id); };
const SISIP = new Set<NodeId>(ZONA.flatMap((z) => z.sisip ?? []));
/** Level sisipan ikut dianggap dikuasai kalau pulaunya sudah dilampaui lewat uji awal atau gerbang, sama seperti level utamanya. */
const sisipLewat = (S: State, id: NodeId) => { if (!SISIP.has(id)) return false; const z = ZONA_BY[NODE[id].zona]; return gerbangLulus(S, z.pulau + 1) || (!S.tes?.lewat && pulauLevel(z.elemen, S.tes?.zona?.[z.elemen] ?? 1) > z.pulau); };
export const gerbangLulus = (S: State, p: number) => !!S.gerbang?.[p]?.lulus;
/** Zona Pulau 1 selalu terbuka. Zona pulau berikutnya terbuka setelah gerbang pulau itu dilewati,
    atau bila tes penempatan menaruh anak di pulau itu untuk bidang yang sama. */
export function zonaTerbuka(S: State, z: InfoZona): boolean {
  if (z.pulau === 1 || S.set.ujiBuka || gerbangLulus(S, z.pulau)) return true;
  const mulai = S.tes?.zona?.[z.elemen] ?? 0;
  return mulai > ZONA.filter((x) => x.elemen === z.elemen && x.pulau < z.pulau).reduce((n, x) => n + x.main.length, 0);
}
export const pulauTerbuka = (S: State, p: number) => p === 1 || zonaPulau(p).some((z) => zonaTerbuka(S, z));
/** Setiap zona terbuka sendiri-sendiri: level pertama selalu terbuka, level berikutnya setelah level sebelumnya dikuasai,
    level bonus setelah level syaratnya dikuasai. */
export function terbuka(S: State, id: NodeId) {
  if (S.set.ujiBuka) return true;
  const z = ZONA_BY[NODE[id].zona];
  if (!zonaTerbuka(S, z)) return kuasai(S, id);
  if (id === z.main[0]) return true;
  const syarat = z.syarat[id];
  if (syarat) return kuasai(S, syarat) || kuasai(S, id);
  const i = z.main.indexOf(id);
  return kuasai(S, z.main[i - 1]) || kuasai(S, id);
}
/** Syarat misi proyek: Warung Mini setelah tambah dan kurang sampai 20; Pesta Kelas setelah pembagian, cm dan m, serta diagram batang;
    Taman Sekolah setelah uang, bangun gabungan, dan peta berpetak; Peta Harta Karun setelah skala, laju, dan bidang Kartesius;
    Paket Data Termurah setelah nilai fungsi, grafik garis lurus, dan membandingkan data;
    Tangga Pemadam setelah teorema Pythagoras, terapannya, dan bangun ruang gabungan. */
export const SYARAT_MISI: Record<number, NodeId[]> = { 1: ['n5', 'n6'], 2: ['b25', 'u22', 'd23'], 3: ['b33', 'u33', 'g33'], 4: ['b47', 'b48', 'g43'], 5: ['a52', 'a53', 'd53'], 6: ['g61', 'g62', 'u65'] };
export const misiTerbuka = (S: State, p = 1) => S.set.ujiBuka || SYARAT_MISI[p].every((id) => kuasai(S, id));
export const misiSelesai = (S: State, p: number) => (p === 1 ? S.misi.selesai : !!({ 2: S.misi2, 3: S.misi3, 4: S.misi4, 5: S.misi5, 6: S.misi6 } as Record<number, { selesai: boolean } | undefined>)[p]?.selesai);
export const bonusWajib = (S: State) => !!S.profil && S.profil.mode !== 'nasional';
/** Level yang dihitung di satu zona menurut jalur anak, urut. Indonesia: level wajib. Dunia: level wajib, lalu semua tambahan. Gabungan: berselang-seling. */
export const ruteZona = (S: State, z: InfoZona): NodeId[] => (!bonusWajib(S) ? wajibZona(z) : S.profil?.mode === 'padu' ? ruteGabungan(z) : [...wajibZona(z), ...z.bonus]);
/** Tantangan dari level yang hanya lulus lewat uji awal atau gerbang. Di Jalur Gabungan ini ditunda ke akhir zona, supaya anak mulai dari titik mulainya. */
const susulan = (S: State, z: InfoZona, id: NodeId) => { const s = z.bonus.includes(id) ? z.syarat[id] : undefined; return !!s && (S.nodes[s]?.bintang ?? 0) < 2 && kuasai(S, s); };
/** Level berikutnya yang perlu dikerjakan di satu zona, atau null kalau zona itu sudah selesai. */
export function posisiZona(S: State, z: InfoZona): NodeId | null {
  const sisa = ruteZona(S, z).filter((id) => !kuasai(S, id));
  return (S.profil?.mode === 'padu' ? sisa.find((id) => !susulan(S, z, id)) : undefined) ?? sisa[0] ?? null;
}
export const zonaSelesai = (S: State, z: InfoZona) => posisiZona(S, z) === null;
export const pulauSelesai = (S: State, p: number) => zonaPulau(p).every((z) => zonaSelesai(S, z)) && misiSelesai(S, p);
/** Persentase level utama zona yang sudah dikuasai. Di Jalur Gabungan tantangannya ikut dihitung. */
export const persenZona = (S: State, z: InfoZona) => { const xs = S.profil?.mode === 'padu' ? ruteGabungan(z) : wajibZona(z); return Math.round((xs.filter((id) => kuasai(S, id)).length / xs.length) * 100); };
/** Pulau tempat anak mulai: nilai tengah titik mulai kelima bidang di uji awal, atau pulau gerbang tertinggi yang sudah lulus.
    Bonus dan misi di pulau sebelumnya tetap bisa dimainkan sebagai latihan tambahan, tapi tidak wajib lagi. */
export function pulauAwal(S: State): number {
  const Z = S.tes?.zona, urut = Z ? ELEMEN.map((z) => pulauLevel(z.id, Z[z.id] ?? 1)).sort((a, b) => a - b) : [1, 1, 1];
  const gerbang = Math.max(1, ...PULAU_ISI.filter((p) => gerbangLulus(S, p.no)).map((p) => p.no));
  return Math.min(PULAU_ISI.length, Math.max(urut[Math.floor(urut.length / 2)], gerbang));
}
/** Titik mulai bidang ini ada di pulau yang lebih jauh, jadi zonanya sudah terlampaui. */
const terlampaui = (S: State, z: InfoZona) => pulauLevel(z.elemen, S.tes?.zona?.[z.elemen] ?? 1) > z.pulau;
/** Level berikutnya di satu bidang mulai dari titik mulainya, sampai sebelum pulau `p`. Untuk bidang yang mulai lebih awal dari pulau anak. */
const bekal = (S: State, elemen: ZonaId, p: number): NodeId | undefined =>
  tangga(elemen).slice((S.tes?.zona?.[elemen] ?? 1) - 1).find((id) => ZONA_BY[NODE[id].zona].pulau < p && !kuasai(S, id) && terbuka(S, id));
/** Satu pulau dengan nama menurut jalur anak: pulau, benua, atau keduanya. */
export const pulauDi = (S: State, no: number) => ({ ...PULAU_ISI[no - 1], nama: namaTempat(no, S.profil?.mode) });
/** Tempat berikutnya di peta, dimulai dari pulau yang sesuai dengan hasil uji awal. */
export function posisi(S: State): { id: string; nama: string; pulau: number } {
  const di = (id: NodeId) => { const z = ZONA_BY[NODE[id].zona], P = pulauDi(S, z.pulau); return { id, nama: P.nama + ' · ' + z.nama + ': ' + NODE[id].title, pulau: z.pulau }; };
  for (const P of PULAU_ISI.slice(pulauAwal(S) - 1)) {
    const zs = zonaPulau(P.no), gerbang = { id: 'gerbang', nama: 'Gerbang ke ' + pulauDi(S, P.no).nama, pulau: P.no - 1 };
    if (!zs.some((z) => zonaTerbuka(S, z))) return gerbang;
    for (const z of zs) {
      if (!zonaTerbuka(S, z) || terlampaui(S, z)) continue;
      const id = posisiZona(S, z);
      if (id) return di(id);
    }
    // Bidang yang mulai lebih awal: lanjutkan dari titik mulainya sebelum mencoba gerbang.
    for (const z of zs) if (!zonaTerbuka(S, z)) { const id = bekal(S, z.elemen, P.no); if (id) return di(id); }
    if (zs.some((z) => !zonaTerbuka(S, z))) return gerbang;
    // Pulau terakhir belum punya lanjutan, jadi bonusnya ditawarkan juga ke anak yang sudah menuntaskan levelnya.
    const akhir = P.no === PULAU_ISI.length;
    if (akhir) for (const z of zs) { const id = posisiZona(S, z); if (id) return di(id); }
    if (!misiSelesai(S, P.no) && (akhir || !zs.every((z) => terlampaui(S, z)))) return { id: 'misi', nama: P.misi, pulau: P.no };
  }
  const n = PULAU_ISI.length + 1;
  return { id: 'gerbang' + n, nama: 'Gerbang ke ' + namaTempat(n, S.profil?.mode) + ' (segera)', pulau: PULAU_ISI.length };
}
/** Titik mulai kelima bidang di awal satu pulau. */
export const mulaiDiPulau = (p: number): Partial<Record<ZonaId, number>> => Object.fromEntries(ELEMEN.map((z) => [z.id, awalBidang(z.id, p)]));
/** Melewati uji awal: anak mulai di pulau untuk kelasnya, tanpa menandai level apa pun sebagai dikuasai. */
export function lewatiUji(S: State) {
  const p = pulauMain(S.profil?.kelas ?? 1), zona = mulaiDiPulau(p);
  S.tes = { mulai: zona.bilangan ?? 1, lewat: true, zona };
  delete S.ujiJalan;
  S.pulau = p; S.zona = zonaPulau(p)[0].id;
}
/** Kemajuan dari versi sebelumnya: anak kelas atas yang tidak lulus satu level pun (atau melewati uji awal dan belum bermain) dulu selalu ditaruh di Pulau 1. */
export function perbaikiLama(S: State): State {
  if (S.profil) S.profil.mode = rapikanMode(S.profil.mode);
  const p = S.profil ? pulauMain(S.profil.kelas) : 1;
  if (p === 1 || !S.tes || S.hasilUji) return S;
  if (S.tes.lewat) { if (!S.tes.zona && !Object.keys(S.nodes).length && !S.gerbang) lewatiUji(S); return S; }
  // Titik mulai 1 berarti tidak ada level yang lulus di bidang itu. Uji awal dulu tidak menyimpan sampai mana, jadi dipakai satu pulau sebelum kelasnya.
  if (S.tes.zona) for (const z of ELEMEN) if ((S.tes.zona[z.id] ?? 1) === 1) S.tes.zona[z.id] = awalBidang(z.id, p - 1);
  return S;
}
/** Mencatat hasil gerbang. Bila lulus, semua level utama pulau sebelumnya ditandai dikuasai (lompat maju). */
export function catatGerbang(S: State, p: number, skor: number, lulus: boolean) {
  const lama = S.gerbang?.[p];
  S.gerbang = { ...(S.gerbang ?? {}), [p]: { lulus: lulus || !!lama?.lulus, skor: Math.max(skor, lama?.skor ?? 0), tanggal: today() } };
  if (lulus) for (const z of zonaPulau(p - 1)) for (const id of z.main) if (!kuasai(S, id)) S.nodes[id] = { ...(S.nodes[id] ?? { bintang: 0, main: 0 }), tes: true };
}

export const LENCANA: Record<string, { nama: string; cara: string; pulau: number }> = {
  langkah: { nama: 'Langkah Pertama', cara: 'Selesaikan satu level', pulau: 1 },
  bilangan: { nama: 'Ahli Bilangan Papua', cara: 'Kuasai semua level zona Bilangan di Papua', pulau: 1 },
  aljabar: { nama: 'Ahli Pola Papua', cara: 'Kuasai semua level zona Aljabar di Papua', pulau: 1 },
  ukur: { nama: 'Ahli Ukur Papua', cara: 'Kuasai semua level zona Pengukuran di Papua', pulau: 1 },
  geo: { nama: 'Ahli Bangun Papua', cara: 'Kuasai semua level zona Geometri di Papua', pulau: 1 },
  data: { nama: 'Ahli Data Papua', cara: 'Kuasai semua level zona Data dan Peluang di Papua', pulau: 1 },
  warung: { nama: 'Pemilik Warung', cara: 'Selesaikan misi Warung Mini', pulau: 1 },
  pulau: { nama: 'Penjelajah Papua', cara: 'Selesaikan kelima zona dan misi Warung Mini', pulau: 1 },
  gerbang2: { nama: 'Penembus Gerbang', cara: 'Lulus Gerbang ke Sumatra', pulau: 2 },
  bilangan2: { nama: 'Ahli Bilangan Sumatra', cara: 'Kuasai semua level zona Bilangan di Sumatra', pulau: 2 },
  aljabar2: { nama: 'Ahli Pola Sumatra', cara: 'Kuasai semua level zona Aljabar di Sumatra', pulau: 2 },
  ukur2: { nama: 'Ahli Ukur Sumatra', cara: 'Kuasai semua level zona Pengukuran di Sumatra', pulau: 2 },
  geo2: { nama: 'Ahli Bangun Sumatra', cara: 'Kuasai semua level zona Geometri di Sumatra', pulau: 2 },
  data2: { nama: 'Ahli Data Sumatra', cara: 'Kuasai semua level zona Data dan Peluang di Sumatra', pulau: 2 },
  pesta: { nama: 'Panitia Pesta', cara: 'Selesaikan misi Pesta Kelas', pulau: 2 },
  pulau2: { nama: 'Penjelajah Sumatra', cara: 'Selesaikan kelima zona dan misi Pesta Kelas', pulau: 2 },
  gerbang3: { nama: 'Penjaga Pecahan', cara: 'Lulus Gerbang ke Bali', pulau: 3 },
  bilangan3: { nama: 'Ahli Bilangan Bali', cara: 'Kuasai semua level zona Bilangan di Bali', pulau: 3 },
  aljabar3: { nama: 'Ahli Pola Bali', cara: 'Kuasai semua level zona Aljabar di Bali', pulau: 3 },
  ukur3: { nama: 'Ahli Ukur Bali', cara: 'Kuasai semua level zona Pengukuran di Bali', pulau: 3 },
  geo3: { nama: 'Ahli Bangun Bali', cara: 'Kuasai semua level zona Geometri di Bali', pulau: 3 },
  data3: { nama: 'Ahli Data Bali', cara: 'Kuasai semua level zona Data dan Peluang di Bali', pulau: 3 },
  taman: { nama: 'Arsitek Taman', cara: 'Selesaikan misi Taman Sekolah', pulau: 3 },
  pulau3: { nama: 'Penjelajah Bali', cara: 'Selesaikan kelima zona dan misi Taman Sekolah', pulau: 3 },
  gerbang4: { nama: 'Penyelam Bilangan', cara: 'Lulus Gerbang ke Maluku', pulau: 4 },
  bilangan4: { nama: 'Ahli Bilangan Maluku', cara: 'Kuasai semua level zona Bilangan di Maluku', pulau: 4 },
  aljabar4: { nama: 'Ahli Aljabar Maluku', cara: 'Kuasai semua level zona Aljabar di Maluku', pulau: 4 },
  ukur4: { nama: 'Ahli Ukur Maluku', cara: 'Kuasai semua level zona Pengukuran di Maluku', pulau: 4 },
  geo4: { nama: 'Ahli Bangun Maluku', cara: 'Kuasai semua level zona Geometri di Maluku', pulau: 4 },
  data4: { nama: 'Ahli Data Maluku', cara: 'Kuasai semua level zona Data dan Peluang di Maluku', pulau: 4 },
  harta: { nama: 'Pemburu Harta', cara: 'Selesaikan misi Peta Harta Karun', pulau: 4 },
  pulau4: { nama: 'Penjelajah Maluku', cara: 'Selesaikan kelima zona dan misi Peta Harta Karun', pulau: 4 },
  gerbang5: { nama: 'Pembaca Grafik', cara: 'Lulus Gerbang ke Jawa', pulau: 5 },
  bilangan5: { nama: 'Ahli Bilangan Jawa', cara: 'Kuasai semua level zona Bilangan di Jawa', pulau: 5 },
  aljabar5: { nama: 'Ahli Fungsi Jawa', cara: 'Kuasai semua level zona Aljabar di Jawa', pulau: 5 },
  ukur5: { nama: 'Ahli Ukur Jawa', cara: 'Kuasai semua level zona Pengukuran di Jawa', pulau: 5 },
  geo5: { nama: 'Ahli Bangun Jawa', cara: 'Kuasai semua level zona Geometri di Jawa', pulau: 5 },
  data5: { nama: 'Ahli Data Jawa', cara: 'Kuasai semua level zona Data dan Peluang di Jawa', pulau: 5 },
  paket: { nama: 'Penasihat Hemat', cara: 'Selesaikan misi Paket Data Termurah', pulau: 5 },
  pulau5: { nama: 'Penjelajah Jawa', cara: 'Selesaikan kelima zona dan misi Paket Data Termurah', pulau: 5 },
  gerbang6: { nama: 'Sahabat Pythagoras', cara: 'Lulus Gerbang ke Kalimantan', pulau: 6 },
  bilangan6: { nama: 'Ahli Bilangan Kalimantan', cara: 'Kuasai semua level zona Bilangan di Kalimantan', pulau: 6 },
  aljabar6: { nama: 'Ahli Aljabar Kalimantan', cara: 'Kuasai semua level zona Aljabar di Kalimantan', pulau: 6 },
  ukur6: { nama: 'Ahli Ukur Kalimantan', cara: 'Kuasai semua level zona Pengukuran di Kalimantan', pulau: 6 },
  geo6: { nama: 'Ahli Bangun Kalimantan', cara: 'Kuasai semua level zona Geometri di Kalimantan', pulau: 6 },
  data6: { nama: 'Ahli Data Kalimantan', cara: 'Kuasai semua level zona Data dan Peluang di Kalimantan', pulau: 6 },
  pemadam: { nama: 'Komandan Regu', cara: 'Selesaikan misi Tangga Pemadam', pulau: 6 },
  pulau6: { nama: 'Penjelajah Kalimantan', cara: 'Selesaikan kelima zona dan misi Tangga Pemadam', pulau: 6 },
};
/** Lencana dengan nama tempat menurut jalur anak. Kuncinya tetap, jadi lencana yang sudah didapat tidak hilang saat jalurnya berganti. */
export const lencanaDi = (S: State, k: string) => {
  const l = LENCANA[k], ganti = (t: string) => t.replace(namaTempat(l.pulau), namaTempat(l.pulau, S.profil?.mode));
  return { ...l, nama: ganti(l.nama), cara: ganti(l.cara) };
};
/** Memberi lencana yang syaratnya terpenuhi. Mengubah S dan mengembalikan lencana yang baru didapat. */
export function cekLencana(S: State): string[] {
  const dapat: string[] = [];
  const beri = (k: string) => { if (!S.lencana.includes(k)) { S.lencana.push(k); dapat.push(k); } };
  if (Object.values(S.nodes).some((n) => n && n.main > 0)) beri('langkah');
  for (const z of ZONA) if (zonaTerbuka(S, z) && zonaSelesai(S, z)) beri(z.lencana);
  if (S.misi.selesai) beri('warung');
  if (pulauSelesai(S, 1)) beri('pulau');
  if (gerbangLulus(S, 2)) beri('gerbang2');
  if (misiSelesai(S, 2)) beri('pesta');
  if (pulauSelesai(S, 2) && zonaPulau(2).every((z) => zonaTerbuka(S, z))) beri('pulau2');
  if (gerbangLulus(S, 3)) beri('gerbang3');
  if (misiSelesai(S, 3)) beri('taman');
  if (pulauSelesai(S, 3) && zonaPulau(3).every((z) => zonaTerbuka(S, z))) beri('pulau3');
  if (gerbangLulus(S, 4)) beri('gerbang4');
  if (misiSelesai(S, 4)) beri('harta');
  if (pulauSelesai(S, 4) && zonaPulau(4).every((z) => zonaTerbuka(S, z))) beri('pulau4');
  if (gerbangLulus(S, 5)) beri('gerbang5');
  if (misiSelesai(S, 5)) beri('paket');
  if (pulauSelesai(S, 5) && zonaPulau(5).every((z) => zonaTerbuka(S, z))) beri('pulau5');
  if (gerbangLulus(S, 6)) beri('gerbang6');
  if (misiSelesai(S, 6)) beri('pemadam');
  if (pulauSelesai(S, 6) && zonaPulau(6).every((z) => zonaTerbuka(S, z))) beri('pulau6');
  return dapat;
}

// ---------- rangkaian hari ----------
/** Dipanggil saat target harian tercapai. Mengembalikan pesan untuk anak. */
export function capaiTarget(S: State, t: string): string[] {
  const st = S.streak, pesan: string[] = [];
  if (st.last === t) return pesan;
  const d = st.last ? dayDiff(st.last, t) : 99;
  const kemarin = addDays(t, -1);
  if (d === 1) st.n++;
  else if (d === 2 && st.shieldWeek !== senin(kemarin)) { st.n++; st.shieldWeek = senin(kemarin); pesan.push('Pelindung rangkaian dipakai untuk kemarin. Rangkaianmu aman!'); }
  else st.n = 1;
  st.last = t;
  pesan.push('Target 10 menit hari ini tercapai! Rangkaian: ' + st.n + ' hari');
  return pesan;
}
export function rangkaian(S: State) {
  const st = S.streak, t = today();
  if (!st.last) return 0;
  const d = dayDiff(st.last, t);
  if (d <= 1) return st.n;
  if (d === 2 && st.shieldWeek !== senin(addDays(t, -1))) return st.n;
  return 0;
}
export const pelindungAda = (S: State) => S.streak.shieldWeek !== senin(today()) && S.streak.shieldWeek !== senin(addDays(today(), -1));
