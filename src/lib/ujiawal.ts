/* Uji awal (tes penempatan): lima bidang bertingkat, bisa dijeda, dan hasilnya disimpan lengkap dengan soalnya. */
import * as E from './engine.ts';
import type { Soal, Tes, ZonaId } from './engine.ts';
import { cekLencana, mulaiDiPulau, posisi, pulauDi, terbuka, today, type State } from './store.ts';

/** Satu soal yang sudah dijawab: soalnya utuh supaya bisa dibahas lagi, dan pilihan yang diambil. */
export interface CatatanUji { zona: ZonaId; q: Soal; i: number }
/** Uji yang sedang berjalan. Disimpan setiap kali anak menjawab. */
export interface UjiAwal { kelas: number; zi: number; tes: Tes; q: Soal; lulus: Partial<Record<ZonaId, number>>; mulai: Partial<Record<ZonaId, number>>; catatan: CatatanUji[]; selesai?: boolean }
/** `lulus`: banyak level yang terbukti dikuasai di tangga tiap bidang. `mulai`: nomor level tempat anak mulai. */
export interface HasilUji { kelas: number; tanggal: string; lulus: Partial<Record<ZonaId, number>>; mulai: Partial<Record<ZonaId, number>>; catatan: CatatanUji[]; dilihat?: boolean }

export const benarkah = (c: CatatanUji) => c.q.choices[c.i]?.v === c.q.answer;
const tanda = (q: Soal) => q.prompt + JSON.stringify(q.visual);
/** Soal berikutnya, diusahakan tidak sama persis dengan yang sudah keluar. */
function soalBaru(t: Tes, catatan: CatatanUji[]): Soal {
  const ada = new Set(catatan.map((c) => tanda(c.q)));
  let q = E.tesSoal(t);
  for (let k = 0; k < 15 && ada.has(tanda(q)); k++) q = E.tesSoal(t);
  return q;
}
export function mulaiUji(kelas: number): UjiAwal {
  const tes = E.tesBaru(kelas, E.ELEMEN[0].id);
  return { kelas, zi: 0, tes, q: soalBaru(tes, []), lulus: {}, mulai: {}, catatan: [] };
}
/** Mencatat jawaban dan menyiapkan soal berikutnya. Tidak mengubah `u`. */
export function jawabUji(u: UjiAwal, i: number): UjiAwal {
  const tes = structuredClone(u.tes), catatan = [...u.catatan, { zona: u.tes.zona, q: u.q, i }];
  E.tesJawab(tes, u.q.choices[i].v === u.q.answer);
  if (!tes.selesai) return { ...u, tes, catatan, q: soalBaru(tes, catatan) };
  const h = E.tesHasil(tes), lulus = { ...u.lulus, [tes.zona]: h.lulusSampai }, mulai = { ...u.mulai, [tes.zona]: h.mulai };
  if (u.zi + 1 >= E.ELEMEN.length) return { ...u, tes, catatan, lulus, mulai, selesai: true };
  const t2 = E.tesBaru(u.kelas, E.ELEMEN[u.zi + 1].id);
  return { ...u, zi: u.zi + 1, tes: t2, catatan, lulus, mulai, q: soalBaru(t2, catatan) };
}
/** Jumlah soal terbanyak yang masih mungkin, termasuk yang sudah dijawab. Hanya bisa turun, yaitu saat satu bidang selesai lebih cepat. */
export function batasUji(u: UjiAwal): number {
  if (u.selesai) return u.catatan.length;
  return u.catatan.length + (u.tes.maks - u.tes.n) + E.ELEMEN.slice(u.zi + 1).reduce((s, z) => s + E.tesBaru(u.kelas, z.id).maks, 0);
}
/** Banyak benar berturut-turut sampai soal terakhir. */
export function runtunUji(catatan: CatatanUji[]): number {
  let n = 0;
  while (n < catatan.length && benarkah(catatan[catatan.length - 1 - n])) n++;
  return n;
}

/** Memasukkan hasil uji ke kemajuan pemain. Uji ulang hanya bisa menambah: level yang sudah dikuasai dan zona yang sudah terbuka tetap. */
export function terapkanUji(S: State, u: UjiAwal) {
  const lulus = u.lulus;
  for (const z of E.ELEMEN) {
    const T = E.tangga(z.id);
    for (let k = 0; k < (lulus[z.id] ?? 0); k++) S.nodes[T[k]] = { ...(S.nodes[T[k]] ?? { bintang: 0, main: 0 }), tes: true };
  }
  // Zona yang dibuka karena uji awal dilewati bukan hasil uji, jadi tidak ikut dihitung.
  const lama = (S.tes?.lewat ? null : S.tes?.zona) ?? {};
  const zona = Object.fromEntries(E.ELEMEN.map((z) => [z.id, Math.max(lama[z.id] ?? 0, u.mulai[z.id] ?? 1)]));
  S.tes = { mulai: zona.bilangan ?? 1, tanggal: today(), zona };
  S.hasilUji = { kelas: u.kelas, tanggal: today(), lulus, mulai: u.mulai, catatan: u.catatan };
  delete S.ujiJalan;
  // Peta langsung membuka tempat anak mulai.
  const P = posisi(S), n = E.NODE[P.id as E.NodeId];
  S.pulau = P.pulau; S.zona = n ? n.zona : E.zonaPulau(P.pulau)[0].id;
  cekLencana(S);
}

export interface RingkasBidang {
  id: ZonaId; nama: string; benar: number; dari: number; lulus: number; tangga: number;
  mulai: E.NodeId | null; pulau: number; tingkat: string;
  /** Penjelasan ramah bila bidang ini mulai di pulau sebelum pulau kelasnya. */
  alasan?: string;
}
export interface RingkasUji { bidang: RingkasBidang[]; benar: number; dari: number; kelas: number; tingkat: string; banding: string; pulau: number; saran: RingkasBidang | null; saranBuka: boolean; rinci: boolean; catatan: CatatanUji[] }
const BELUM = 'Belum terukur', TUNTAS = 'Di atas Kelas 9';

/** Ringkasan hasil uji. Tingkat kelas adalah perkiraan dari pulau tempat setiap bidang mulai, bukan penilaian resmi. */
export function ringkasUji(S: State): RingkasUji | null {
  const H = S.hasilUji, zona = S.tes?.lewat ? undefined : S.tes?.zona;
  if (!H && !zona) return null;
  const kelas = H?.kelas ?? S.profil?.kelas ?? 1, cocok = E.pulauMain(kelas), n = E.PULAU_ISI.length;
  const mulaiDari = (H?.mulai ?? zona ?? mulaiDiPulau(1)) as Partial<Record<ZonaId, number>>;
  const bidang = E.ELEMEN.map((z): RingkasBidang => {
    const T = E.tangga(z.id), no = mulaiDari[z.id] ?? 1, mulai = T[no - 1] ?? null, pulau = E.pulauLevel(z.id, no);
    // Hasil versi lama tidak menyimpan jumlah lulus, jadi dibaca dari level yang ditandai lulus tes.
    const lulus = H ? H.lulus[z.id] ?? 0 : T.reduce((m, id, k) => (k < no - 1 && S.nodes[id]?.tes ? k + 1 : m), 0);
    const c = (H?.catatan ?? []).filter((x) => x.zona === z.id);
    const belum = lulus === 0 && cocok > 1;
    const alasan = pulau < cocok ? 'Soal kelas ' + kelas + ' di bidang ini masih menantang, jadi kita kuatkan bekalnya dulu. Itu wajar, dan kamu bisa menyusul.' : undefined;
    return { id: z.id, nama: z.nama, benar: c.filter(benarkah).length, dari: c.length, lulus, tangga: T.length, mulai, pulau, tingkat: belum ? BELUM : mulai ? 'Sekitar ' + E.PULAU_ISI[pulau - 1].kelas : TUNTAS, alasan };
  });
  const tengah = bidang.map((b) => b.pulau).sort((a, b) => a - b)[2], pulau = Math.min(n, tengah), P = pulauDi(S, pulau);
  const belum = bidang.filter((b) => b.tingkat === BELUM).length >= 3;
  // Kalau masih ada bidang di bawah kelasnya, jangan menyebut anak sudah di atas kelas.
  const susul = bidang.filter((b) => b.alasan).map((b) => b.nama), ada = susul.length > 0 && susul.length < 3;
  const sebut = susul.length > 1 ? susul.slice(0, -1).join(', ') + ' dan ' + susul.at(-1) : susul[0];
  const tingkat = belum ? BELUM : ada && tengah > cocok ? 'Sekitar ' + E.PULAU_ISI[cocok - 1].kelas : tengah > n ? TUNTAS : 'Sekitar ' + P.kelas;
  const banding = belum ? (pulau < cocok ? 'Soal kelas ' + kelas + ' masih terasa sulit, jadi kita mulai dari ' + P.nama + ' dulu.' : 'Kita mulai dari awal ' + P.nama + ', pelan-pelan saja.') + ' Pulau sebelumnya juga terbuka kalau ingin mengulang.'
    : ada && tengah >= cocok ? 'Sebagian besar bidang sudah sesuai kelasmu. ' + sebut + ' kita kuatkan dulu.'
    : tengah > cocok ? 'Ini di atas kelasmu sekarang. Boleh melaju lebih cepat.'
      : tengah === cocok ? 'Ini sesuai dengan kelasmu sekarang.' : 'Kita kuatkan bekal dari kelas sebelumnya dulu, lalu menyusul ke kelas ' + kelas + '.';
  // Saran: bidang pertama yang mulai di pulau anak, sama dengan tombol Lanjutkan di peta untuk pemain baru.
  const saran = bidang.find((b) => b.mulai && b.pulau === pulau) ?? bidang.find((b) => b.mulai) ?? null;
  return { bidang, benar: bidang.reduce((s, b) => s + b.benar, 0), dari: bidang.reduce((s, b) => s + b.dari, 0), kelas, tingkat, banding, pulau, saran, saranBuka: !!saran?.mulai && terbuka(S, saran.mulai), rinci: !!H?.catatan.length, catatan: H?.catatan ?? [] };
}
