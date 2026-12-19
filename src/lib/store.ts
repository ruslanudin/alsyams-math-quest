/* Keadaan pemain dan aturan kemajuan. Saat ini disimpan di localStorage perangkat;
   lihat src/lib/supabase.ts untuk sinkronisasi ke Supabase setelah login keluarga dibuat. */
import { NODE, ZONA, ZONA_BY, type Harga, type InfoZona, type NodeId, type Pembeli, type ZonaId } from './engine.ts';

export const KEY = 'alsyams-math-quest-v1';
export const MAIN: NodeId[] = ['n1', 'n2', 'n3', 'n4', 'n5', 'n6'];
export const SOAL_PER_LEVEL = 5;
export const TARGET_DETIK = 600;

export type Mode = 'nasional' | 'cambridge' | 'gabungan';
export interface Profil { nama: string; kelas: number; mode: Mode; minat: string }
export interface NodeState { bintang: number; tes: boolean; main: number }
export interface Karya { tanggal: string; harga: Harga; daftar: Pembeli[]; terlaris: string }
export interface State {
  v: 1;
  profil: Profil | null;
  tes: { mulai: number; tanggal?: string; lewat?: boolean; zona?: Partial<Record<ZonaId, number>> } | null;
  /** Zona yang terakhir dibuka di peta pulau. */
  zona?: ZonaId;
  nodes: Partial<Record<NodeId, NodeState>>;
  xp: number;
  lencana: string[];
  streak: { n: number; last: string | null; shieldWeek: string | null };
  waktu: Record<string, number>;
  galeri: Karya[];
  misi: { selesai: boolean };
  set: { bacakan: boolean; ujiBuka: boolean };
  stat: Partial<Record<NodeId, { soal: number; pertama: number; bantu: number }>>;
}

export const baru = (): State => ({
  v: 1, profil: null, tes: null, nodes: {}, xp: 0, lencana: [],
  streak: { n: 0, last: null, shieldWeek: null }, waktu: {}, galeri: [], misi: { selesai: false },
  set: { bacakan: true, ujiBuka: false }, stat: {},
});

export function muat(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...baru(), ...JSON.parse(raw) };
  } catch { /* penyimpanan tidak tersedia */ }
  return baru();
}
export function simpan(S: State) {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* abaikan */ }
}

// ---------- tanggal lokal ----------
export const fmt = (d: Date) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
export const today = () => fmt(new Date());
export const parseDay = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const dayDiff = (a: string, b: string) => Math.round((parseDay(b).getTime() - parseDay(a).getTime()) / 86400000);
export const addDays = (s: string, n: number) => { const d = parseDay(s); d.setDate(d.getDate() + n); return fmt(d); };
export const senin = (s: string) => { const d = parseDay(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return fmt(d); };
export const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

// ---------- aturan kemajuan ----------
export const kuasai = (S: State, id: NodeId) => { const n = S.nodes[id]; return !!n && (n.bintang >= 2 || n.tes); };
/** Setiap zona terbuka sendiri-sendiri: level pertama selalu terbuka, level berikutnya setelah level sebelumnya dikuasai,
    level bonus setelah level syaratnya dikuasai. */
export function terbuka(S: State, id: NodeId) {
  if (S.set.ujiBuka) return true;
  const z = ZONA_BY[NODE[id].zona];
  if (id === z.main[0]) return true;
  const syarat = z.syarat[id];
  if (syarat) return kuasai(S, syarat) || kuasai(S, id);
  const i = z.main.indexOf(id);
  return kuasai(S, z.main[i - 1]) || kuasai(S, id);
}
export const misiTerbuka = (S: State) => S.set.ujiBuka || (kuasai(S, 'n5') && kuasai(S, 'n6'));
export const bonusWajib = (S: State) => !!S.profil && S.profil.mode !== 'nasional';
/** Level berikutnya yang perlu dikerjakan di satu zona, atau null kalau zona itu sudah selesai. */
export function posisiZona(S: State, z: InfoZona): NodeId | null {
  for (const id of z.main) if (!kuasai(S, id)) return id;
  if (bonusWajib(S)) for (const id of z.bonus) if (!kuasai(S, id)) return id;
  return null;
}
export const zonaSelesai = (S: State, z: InfoZona) => posisiZona(S, z) === null;
/** Persentase level utama zona yang sudah dikuasai. */
export const persenZona = (S: State, z: InfoZona) => Math.round((z.main.filter((id) => kuasai(S, id)).length / z.main.length) * 100);
export function posisi(S: State): { id: string; nama: string } {
  for (const z of ZONA) { const id = posisiZona(S, z); if (id) return { id, nama: z.nama + ': ' + NODE[id].title }; }
  if (!S.misi.selesai) return { id: 'misi', nama: 'Misi Warung Mini' };
  return { id: 'gerbang', nama: 'Gerbang ke Kepulauan Kali-Bagi' };
}

export const LENCANA: Record<string, { nama: string; cara: string }> = {
  langkah: { nama: 'Langkah Pertama', cara: 'Selesaikan satu level' },
  bilangan: { nama: 'Ahli Bilangan Pulau Hitung', cara: 'Kuasai semua level zona Bilangan' },
  aljabar: { nama: 'Ahli Pola Pulau Hitung', cara: 'Kuasai semua level zona Aljabar' },
  ukur: { nama: 'Ahli Ukur Pulau Hitung', cara: 'Kuasai semua level zona Pengukuran' },
  geo: { nama: 'Ahli Bangun Pulau Hitung', cara: 'Kuasai semua level zona Geometri' },
  data: { nama: 'Ahli Data Pulau Hitung', cara: 'Kuasai semua level zona Data dan Peluang' },
  warung: { nama: 'Pemilik Warung', cara: 'Selesaikan misi Warung Mini' },
  pulau: { nama: 'Penjelajah Pulau Hitung', cara: 'Selesaikan kelima zona dan misi Warung Mini' },
};
/** Memberi lencana yang syaratnya terpenuhi. Mengubah S dan mengembalikan lencana yang baru didapat. */
export function cekLencana(S: State): string[] {
  const dapat: string[] = [];
  const beri = (k: string) => { if (!S.lencana.includes(k)) { S.lencana.push(k); dapat.push(k); } };
  if (Object.values(S.nodes).some((n) => n && n.main > 0)) beri('langkah');
  for (const z of ZONA) if (zonaSelesai(S, z)) beri(z.lencana);
  if (S.misi.selesai) beri('warung');
  if (S.misi.selesai && ZONA.every((z) => zonaSelesai(S, z))) beri('pulau');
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
