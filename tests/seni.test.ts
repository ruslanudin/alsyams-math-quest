import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as A from '../src/lib/seni.ts';
import * as E from '../src/lib/engine.ts';
import { KEY, SKRIP_AWAL } from '../src/lib/kunci.ts';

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
    ...[0, 1, 2, 3, 4].map(A.posterMisi), ...[0, 1, 2, 3].map(A.hiasan),
  ];
  for (const s of semua) {
    assert.match(s, /^<svg [\s\S]*<\/svg>$/);
    assert.doesNotMatch(s, /NaN|undefined|\sid="/);
    assert.equal((s.match(/<g[ >]/g) ?? []).length, (s.match(/<\/g>/g) ?? []).length);
  }
});

test('skrip awal memakai kunci penyimpanan yang sama dan hanya mengenali profil yang terisi', () => {
  const jalankan = (isi: string | null) => {
    const dataset: Record<string, string> = {};
    new Function('localStorage', 'document', SKRIP_AWAL)({ getItem: (k: string) => (k === KEY ? isi : null) }, { documentElement: { dataset } });
    return dataset.pemain;
  };
  assert.equal(KEY, 'alsyams-math-quest-v1');
  assert.equal(jalankan(null), undefined);
  assert.equal(jalankan('{"v":1,"profil":null}'), undefined);
  assert.equal(jalankan(JSON.stringify({ v: 1, profil: { nama: '', kelas: 3 } })), '1');
});
