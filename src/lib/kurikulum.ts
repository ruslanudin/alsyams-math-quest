/* Peta jalur: Jalur Indonesia berisi level wajib menurut fase, Jalur Dunia berisi semuanya ditambah level tambahan,
   dan Jalur Gabungan berisi level wajib dan tambahan tanpa topik yang datang dua kali. */
import * as E from './engine.ts';
import type { NodeId } from './engine.ts';
import { kuasai, type State } from './store.ts';
import { KEMBAR } from './gabungan.ts';

/** Jenis stasiun: ada di kedua jalur, atau hanya di Jalur Dunia. */
export type Jenis = 'sama' | 'plus';
export interface Letak {
  id: NodeId; pulau: number; jenis: Jenis;
  /** Fase Merdeka tempat level ini wajib. Kosong untuk level tambahan. */
  fase: string | null;
  /** Letaknya di Merdeka, singkat. */
  ketNas: string;
}
export const FASE: Record<number, string> = { 1: 'A', 2: 'B', 3: 'C', 4: 'D', 5: 'D', 6: 'D' };
const unik = <T,>(xs: T[]) => [...new Set(xs)];

function baca(id: NodeId, pulau: number, bonus: boolean): Letak {
  if (!bonus) return { id, pulau, jenis: 'sama', fase: FASE[pulau], ketNas: 'Fase ' + FASE[pulau] };
  const { cp } = E.NODE[id], f = unik([...cp.matchAll(/fase ([A-F])/g)].map((m) => m[1]));
  const ketNas = /belum (ada|disebut)/.test(cp) ? 'Belum ada di Fase ' + FASE[pulau] : f.length && f.some((x) => x !== FASE[pulau]) ? 'Fase ' + f.join(' dan ') : 'Pengayaan';
  return { id, pulau, jenis: 'plus', fase: null, ketNas };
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
/** Kemajuan Jalur Dunia di satu pulau: semua level pulau itu. */
export const majuDunia = (S: State, pulau: number) => hitung(S, SEMUA.filter((l) => l.pulau === pulau));
/** Kemajuan Jalur Gabungan di satu pulau, dan bagiannya: materi sekolah atau tantangan dunia saja. */
export const majuGabungan = (S: State, pulau: number, jenis?: Jenis) => hitung(S, SEMUA.filter((l) => l.pulau === pulau && !KEMBAR[l.id] && (!jenis || l.jenis === jenis)));
export const jumlahJenis = (ids: NodeId[]) => ids.reduce((j, id) => { j[LETAK[id].jenis]++; return j; }, { sama: 0, plus: 0 } as Record<Jenis, number>);
