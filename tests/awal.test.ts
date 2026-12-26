import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import * as A from '../src/lib/awal.ts';
import * as E from '../src/lib/engine.ts';
import { POLA } from '../src/lib/pola.ts';
import { FASE } from '../src/lib/kurikulum.ts';
import { JUMLAH_JADI } from '../src/lib/seni.ts';

const kunci = (k: number) => A.SOAL_AWAL[k].jawab.filter((j) => !j.alasan).map((j) => j.t);

test('setiap kelas 1 sampai 9 punya satu soal di pulaunya, dengan tepat satu jawaban benar', () => {
  assert.deepEqual(Object.keys(A.SOAL_AWAL).map(Number), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  for (const [k, q] of Object.entries(A.SOAL_AWAL)) {
    assert.equal(q.pulau, E.pulauKelas(Number(k)), 'pulau kelas ' + k);
    assert.equal(kunci(Number(k)).length, 1, 'kunci kelas ' + k);
    assert.equal(new Set(q.jawab.map((j) => j.t)).size, 3, 'pilihan kembar kelas ' + k);
  }
});
test('kunci soal halaman awal benar kalau dihitung ulang', () => {
  const hitung: Record<number, string> = { 1: String(5 + 3), 2: String(3 * 5), 3: String(6 * 2), 4: String(12 / 4), 5: '{3/4}', 6: '3 : 1', 7: String(-2 + 5), 8: String(6 / 2 + 1), 9: String(3 ** 2 + 4 ** 2) };
  assert.equal(1 / 2 + 1 / 4, 3 / 4);
  for (const k of Object.keys(hitung)) assert.deepEqual(kunci(Number(k)), [hitung[Number(k)]], 'kelas ' + k);
});
test('contoh Detektif Kesalahan sesuai dengan jebakan di aplikasi', () => {
  assert.equal(A.JUMLAH_JEBAKAN, POLA.length);
  for (const k of A.KASUS) assert.ok(POLA.some((p) => p.nama === k.nama), k.nama);
});
test('ruas kurikulum menutup sembilan pulau dan cocok dengan peta kurikulum', () => {
  for (const R of [A.RUAS_MERDEKA, A.RUAS_DUNIA]) {
    let di = 1;
    for (const [nama, mulai, n] of R) { assert.equal(mulai, di, nama); di += n; }
    assert.equal(di, 10);
  }
  for (let p = 1; p <= JUMLAH_JADI; p++) {
    assert.equal(A.RUAS_MERDEKA.find(([, a, n]) => p >= a && p < a + n)![0], 'Fase ' + FASE[p]);
    assert.equal(A.RUAS_DUNIA.find(([, a, n]) => p >= a && p < a + n)![0], '+' + E.zonaPulau(p).reduce((n, z) => n + z.bonus.length, 0) + ' topik');
  }
  assert.equal(A.JUMLAH_TAMBAHAN, E.NODES.filter((n) => n.bonus).length);
  assert.equal(A.DUNIA.length, JUMLAH_JADI);
});
test('gambar yang dipakai halaman awal ada, dan gaya halaman awal tidak memakai light-dark()', () => {
  const tsx = readFileSync(new URL('../src/components/Landing.tsx', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/components/Landing.module.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [, f] of tsx.matchAll(/@\/gambar\/([\w-]+\.webp)/g)) assert.ok(existsSync(new URL('../src/gambar/' + f, import.meta.url)), f);
  assert.doesNotMatch(css, /light-dark\(/);
  for (const [, k] of tsx.matchAll(/\bs\.(\w+)/g)) assert.match(css, new RegExp('\\.' + k + '(?![\\w-])'), 'gaya .' + k);
});
