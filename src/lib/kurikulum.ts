/* Peta dua kurikulum: setiap level dibaca letaknya di Kurikulum Merdeka dan di Cambridge.
   Sumbernya kalimat `cp` dan `cam` yang sudah ada di setiap level, jadi tidak ada data ganda yang bisa berbeda. */
import * as E from './engine.ts';
import type { NodeId } from './engine.ts';
import { kuasai, type State } from './store.ts';

/** Jenis stasiun: ada di kedua jalur, wajib di Merdeka saja, atau tambahan dari Cambridge. */
export type Jenis = 'sama' | 'nas' | 'cam';
export interface Letak {
  id: NodeId; pulau: number; jenis: Jenis;
  /** Fase Merdeka tempat level ini wajib. Kosong untuk level bonus. */
  fase: string | null;
  /** Letaknya di Merdeka, singkat. */
  ketNas: string;
  /** Pulau yang rentang Stage-nya memuat level ini di Cambridge. Kosong kalau tidak ada di Stage 1 sampai 9. */
  stagePulau: number | null;
  ketCam: string;
  /** Kode tujuan belajar Cambridge yang disebut. */
  kode: string[];
}
/** Rentang Stage Cambridge untuk setiap pulau. */
export const STAGE: Record<number, [number, number]> = { 1: [1, 2], 2: [3, 4], 3: [5, 6], 4: [7, 7], 5: [8, 8], 6: [9, 9] };
export const FASE: Record<number, string> = { 1: 'A', 2: 'B', 3: 'C', 4: 'D', 5: 'D', 6: 'D' };
export const namaStage = (p: number) => { const [a, b] = STAGE[p]; return 'Stage ' + (a === b ? a : a + '–' + b); };
const pulauStage = (s: number) => Number(Object.keys(STAGE).find((p) => STAGE[Number(p)][0] <= s && s <= STAGE[Number(p)][1]) ?? 0) || null;
const unik = <T,>(xs: T[]) => [...new Set(xs)];

function baca(id: NodeId, pulau: number, bonus: boolean): Letak {
  const { cp, cam } = E.NODE[id];
  const kode = unik(cam.match(/\b[1-9][A-Z][a-z]\.\d\d\b/g) ?? []);
  // Kode paling bisa dipegang. Kalimat hanya dipakai bila kodenya tidak ada.
  let stage = kode.map((k) => Number(k[0]));
  if (!stage.length && !/tidak ada di Cambridge/.test(cam)) for (const m of cam.matchAll(/Stage (\d)(?: to (\d))?/g)) stage.push(Number(m[1]), Number(m[2] ?? m[1]));
  stage = unik(stage).sort();
  const di = stage.some((s) => pulauStage(s) === pulau) ? pulau : stage.length ? pulauStage(stage[0]) : null;
  const fase = bonus ? null : FASE[pulau];
  const ketCam = di ? namaStage(di) : /IGCSE/.test(cam) ? 'IGCSE' : 'Tidak ada di ' + namaStage(pulau);
  let ketNas = 'Fase ' + fase;
  if (bonus) {
    const f = unik([...cp.matchAll(/fase ([A-F])/g)].map((m) => m[1]));
    ketNas = /belum (ada|disebut)/.test(cp) ? 'Belum ada di Fase ' + FASE[pulau] : f.length && f.some((x) => x !== FASE[pulau]) ? 'Fase ' + f.join(' dan ') : 'Pengayaan';
  }
  return { id, pulau, jenis: bonus ? 'cam' : di === pulau ? 'sama' : 'nas', fase, ketNas, stagePulau: di, ketCam, kode };
}
export const LETAK = Object.fromEntries(E.ZONA.flatMap((z) => z.seq.map((id) => [id, baca(id, z.pulau, z.bonus.includes(id))]))) as Record<NodeId, Letak>;
const SEMUA = Object.values(LETAK);

export interface Maju { dari: number; jadi: number; persen: number }
const hitung = (S: State, xs: Letak[]): Maju => {
  const jadi = xs.filter((l) => kuasai(S, l.id)).length;
  // Dibulatkan ke bawah supaya 100 hanya muncul kalau memang semuanya dikuasai.
  return { dari: xs.length, jadi, persen: xs.length ? Math.floor((jadi / xs.length) * 100) : 0 };
};
/** Kemajuan satu fase Merdeka: level wajib di fase itu. */
export const majuFase = (S: State, fase: string) => hitung(S, SEMUA.filter((l) => l.fase === fase));
/** Kemajuan satu rentang Stage: semua level aplikasi yang ada di Stage itu, dari pulau mana pun. */
export const majuStage = (S: State, pulau: number) => hitung(S, SEMUA.filter((l) => l.stagePulau === pulau));
export const majuMerdeka = (S: State) => hitung(S, SEMUA.filter((l) => l.fase));
export const majuCambridge = (S: State) => hitung(S, SEMUA.filter((l) => l.stagePulau));
export const jumlahJenis = (ids: NodeId[]) => ids.reduce((j, id) => { j[LETAK[id].jenis]++; return j; }, { sama: 0, nas: 0, cam: 0 } as Record<Jenis, number>);
