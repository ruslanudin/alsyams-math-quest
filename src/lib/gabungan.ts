/* Jalur Gabungan: Jalur Indonesia sebagai tulang punggung, dan setiap topik langsung diteruskan ke tantangan dunianya.
   Bedanya dengan Jalur Dunia: urutannya berselang-seling, bukan semua materi dasar dulu, dan setiap topik cukup dipelajari sekali. */
import type { InfoZona, NodeId } from './engine.ts';

/** Level tambahan yang hanya mendahului level lain dengan isi yang sama di pulau yang lebih jauh.
    Di Jalur Gabungan topiknya dipelajari sekali, di level tujuannya. Level awalnya tetap boleh dimainkan. */
export const KEMBAR: Partial<Record<NodeId, NodeId>> = {
  bonus: 'a23', ab: 'b24', gs: 'g2s', dp: 'd34',
  b2n: 'b41', a2k: 'b3p', g2k: 'g43', d2p: 'd34',
  a3n: 'a4n', g3k: 'g43', g3l: 'u41', d3m: 'd42', d3l: 'd43',
  a4f: 'a52', g4r: 'g65', g4d: 'g65', d4e: 'd54',
};
/** Rute satu zona di Jalur Gabungan: urutan peta, tanpa level yang topiknya datang lagi. */
export const ruteGabungan = (z: InfoZona): NodeId[] => z.seq.filter((id) => !KEMBAR[id]);
/** Tantangan dunia yang dihitung di Jalur Gabungan. */
export const tantangan = (z: InfoZona): NodeId[] => z.bonus.filter((id) => !KEMBAR[id]);
