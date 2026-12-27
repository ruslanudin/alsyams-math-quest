import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/lib/engine.ts';
import * as G from '../src/lib/gfx.ts';
import { KONTEKS, berkonteks, soalKonteks } from '../src/lib/konteks.ts';
import { KE_CERITA, bisaDiisi, kartu, periksaIsi, tombolIsi, urai, type Kartu } from '../src/lib/ragam.ts';
import { SOAL_PER_LEVEL } from '../src/lib/store.ts';

const IDS = Object.keys(KONTEKS) as E.NodeId[];

test('setiap cerita punya satu jawaban benar, pilihan yang berbeda, dan petunjuk yang tidak membocorkan jawaban', () => {
  for (const id of IDS) {
    assert.ok(E.NODE[id], id);
    for (let i = 0; i < 400; i++) {
      const q = soalKonteks(id)!, k = q.choices.filter((c) => c.v === q.answer), teks = JSON.stringify(q);
      assert.equal(k.length, 1, id); assert.equal(k[0].why, null);
      assert.ok(q.choices.length >= 2 && q.choices.length <= 4, `${id}: ${q.choices.length} pilihan`);
      assert.equal(new Set(q.choices.map((c) => c.label)).size, q.choices.length, id);
      assert.ok(q.choices.every((c) => c.v === q.answer || c.why), id);
      assert.ok(!/undefined|NaN|Infinity|[—–]/.test(teks), `${id}: ${teks}`);
      assert.ok(!/\d\.\d{1,2}(?!\d)/.test(teks.replace(/"visual":.*?"answer"/, '"answer"').replace(/"(v|answer)":-?[\d.]+/g, '').replace(/pukul \d+\.\d\d/g, '')), `${id}: desimal memakai titik: ${q.prompt} ${q.choices.map((c) => c.label)}`);
      assert.ok(q.prompt.length <= 260, `${id}: ${q.prompt.length} huruf`);
      if (typeof q.answer === 'string') assert.ok(q.hints.every((h) => !h.includes(k[0].label)), `${id}: ${k[0].label}`);
    }
  }
});

test('cerita yang diketik bisa dijawab dengan tombol yang tersedia', () => {
  for (const id of IDS) for (let i = 0; i < 100; i++) {
    const q = soalKonteks(id)!;
    if (!bisaDiisi(q)) continue;
    const isi = urai(q.choices.find((c) => c.v === q.answer)!.label)!.isi, T = tombolIsi(q).join('');
    for (const h of isi.replace(/[\d. ]/g, '')) assert.ok(T.includes(h), `${id}: tombol ${h}`);
    assert.ok(periksaIsi(q, isi)?.benar, `${id}: ${isi}`);
  }
});

test('setiap level selalu punya satu kartu cerita sehari-hari', () => {
  for (const n of E.NODES) for (let ulang = 0; ulang < 5; ulang++) {
    const ada = new Set<string>(), K: Kartu[] = [];
    for (let i = 0; i < SOAL_PER_LEVEL; i++) K.push(kartu(n.id, i, ada));
    const c = K[KE_CERITA];
    assert.ok(c.cara !== 'tahap' && c.cerita && berkonteks(c.q), `${n.id}: ${c.cara !== 'tahap' && c.q.prompt}`);
  }
});

test('hitung ulang beberapa cerita dari kalimatnya', () => {
  const angka = (s: string) => (s.match(/\d[\d.]*(?:,\d+)?/g) ?? []).map((x) => Number(x.replace(/\.$/, '').replace(/\./g, '').replace(',', '.')));
  const H: [E.NodeId, (a: number[]) => number][] = [
    ['n3', ([a, b]) => 10 * a + b], ['a3', ([a, b, c]) => a + b - c], ['d1', ([a, b]) => a + b], ['a21', ([a, b]) => a - b], ['u24', ([a, b, c]) => a * b - c], ['u25', ([a, b, c]) => a * b * c],
    ['b32', ([m, n, b]) => m - n * b], ['u33', ([a, b, c, d]) => a * b - c * d], ['b3k', ([a, b]) => a * b], ['g31', ([a, b, c, d]) => a * b * c - d], ['b43', ([a, , b]) => -a * b], ['b45', ([l]) => 4 * Math.sqrt(l)],
    ['u45', ([p, l, t]) => (p * l * t) / 10000], ['g42', ([a, b, c]) => 360 - a - b - c], ['a55', ([m, b, w]) => Math.floor((m - b) / w)], ['u5e', (a) => a.at(-1)! + 2 - a.at(-2)!], ['a6k', ([n]) => (n * (n - 1)) / 2], ['u62', ([s, t, c]) => (s * s * t) / 3 / c],
    ['a5p', ([F, b, a]) => F / (a - b)], ['a6u', ([f]) => (f - 32) / 1.8], ['g61', ([a, b]) => Math.hypot(a, b)], ['g6l', ([, a]) => 360 / a], ['g6j', ([n]) => 360 / n], ['u6s', ([g, v]) => (g * 1000) / v],
  ];
  for (const [id, f] of H) for (let i = 0; i < 100; i++) { const q = soalKonteks(id)!; assert.ok(Math.abs(Number(q.answer) - f(angka(q.prompt))) < 1e-6, `${id}: ${q.prompt} = ${q.answer}, hitung ulang ${f(angka(q.prompt))}`); }
});

test('gambar pada cerita diagram memuat nama kedua sumbu', () => {
  for (const id of ['d23', 'd32', 'd3g', 'd43', 'd65'] as E.NodeId[]) for (let i = 0; i < 30; i++) {
    const v = soalKonteks(id)!.visual as unknown as { sumbu: { x: string; y: string } }, svg = G.visual(v as never);
    assert.ok(svg.includes(v.sumbu.x) && svg.includes(v.sumbu.y), id);
  }
});
