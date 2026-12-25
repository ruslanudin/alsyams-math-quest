import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as A from '../src/lib/seni.ts';
import * as E from '../src/lib/engine.ts';

test('daftar pulau di halaman awal sama dengan mesin soal', () => {
  assert.equal(A.PULAU.length, 9);
  assert.deepEqual(A.PULAU.map((p) => p.n), E.NAMA_PULAU);
  assert.equal(A.JUMLAH_JADI, E.PULAU_ISI.length);
  for (const p of E.PULAU_ISI) assert.equal(A.PULAU[p.no - 1].k, p.kelas);
  assert.equal(A.JUMLAH_LEVEL, E.NODES.length);
});

test('semua ilustrasi berupa SVG utuh tanpa id, jadi aman dipasang berulang', () => {
  const semua = [
    ...A.PULAU.flatMap((_, i) => [A.pulau(i + 1), A.pulau(i + 1, { kabut: true })]),
    A.pinisi(), A.syamsi(40), A.syamsi(40, 'wow'), A.syamsi(40, 'riang'), A.ombak(),
    ...[0, 1, 2, 3, 4, 5].map(A.posterMisi), ...[0, 1, 2, 3].map(A.hiasan),
  ];
  for (const s of semua) {
    assert.match(s, /^<svg [\s\S]*<\/svg>$/);
    assert.doesNotMatch(s, /NaN|undefined|\sid="/);
    assert.equal((s.match(/<g[ >]/g) ?? []).length, (s.match(/<\/g>/g) ?? []).length);
  }
});
