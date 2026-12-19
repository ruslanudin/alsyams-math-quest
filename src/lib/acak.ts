/* Alat bersama mesin soal: bilangan acak dan penyusun pilihan jawaban. Dipakai Pulau 1 (engine.ts) dan Pulau 2 (pulau2.ts). */
import type { Calon, Nilai, Pilihan } from './engine.ts';

export const ri = (a: number, b: number): number => a + Math.floor(Math.random() * (b - a + 1));
export const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
export const shuffle = <T,>(arr: T[]): T[] => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const jadiPilihan = (c: Calon, fmt: (v: Nilai) => string): Pilihan => (c.gambar ? { v: c.v, label: c.label || fmt(c.v), why: c.why, gambar: c.gambar } : { v: c.v, label: c.label || fmt(c.v), why: c.why });

/** Susun pilihan: jawaban + pengecoh unik (bilangan bulat, bukan jawaban). Bawaannya bilangan cacah; `min` membolehkan bilangan negatif. */
export function susun(answer: Nilai, cands: (Calon | null)[], n = 4, opts: { max?: number; min?: number; fmt?: (v: Nilai) => string } = {}): Pilihan[] {
  const min = opts.min ?? 0, fmt = opts.fmt ?? String;
  const seen = new Set<Nilai>([answer]);
  const out: Calon[] = [{ v: answer, why: null }];
  for (const c of cands) {
    if (out.length >= n) break;
    if (c == null || c.v == null) continue;
    if (typeof c.v === 'number' && (c.v < min || c.v !== Math.floor(c.v) || (opts.max != null && c.v > opts.max))) continue;
    if (seen.has(c.v)) continue;
    seen.add(c.v);
    out.push(c);
  }
  // Isi bila kurang, dengan tetangga jawaban.
  let d = 1;
  while (out.length < n && typeof answer === 'number' && d < 50) {
    for (const v of [answer + d, answer - d]) {
      if (out.length < n && v >= min && (opts.max == null || v <= opts.max) && !seen.has(v)) {
        seen.add(v);
        out.push({ v, why: 'Belum tepat. Coba hitung sekali lagi pelan-pelan.' });
      }
    }
    d++;
  }
  return shuffle(out).map((c) => jadiPilihan(c, fmt));
}
/** Seperti susun, tetapi jawabannya juga membawa label dan gambar (untuk jawaban berupa kata atau gambar). */
export function susunP(jawab: Calon, cands: (Calon | null)[], n = 4): Pilihan[] {
  const seen = new Set<Nilai>([jawab.v]);
  const out: Calon[] = [{ ...jawab, why: null }];
  for (const c of cands) {
    if (out.length >= n) break;
    if (c == null || seen.has(c.v)) continue;
    seen.add(c.v);
    out.push(c);
  }
  return shuffle(out).map((c) => jadiPilihan(c, String));
}
