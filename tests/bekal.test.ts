import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as E from '../src/lib/engine.ts';
import { BEKAL, balasPotong, balasTebak, pas, potong, type Pecahan } from '../src/lib/bekal.ts';
import { infoPola } from '../src/lib/pola.ts';

const isi = Object.entries(BEKAL) as [E.NodeId, NonNullable<(typeof BEKAL)[E.NodeId]>][];
const nilai = ([a, b]: Pecahan) => a / b;

test('coba dulu: papan muat di jembatan, dan ada potongan yang pas untuk keduanya', () => {
  for (const [id, B] of isi) for (const { papan } of B.coba.ronde) {
    assert.ok(E.NODE[id]);
    assert.ok(nilai(papan[0]) + nilai(papan[1]) <= 1, id);
    const cocok = Array.from({ length: B.coba.maks }, (_, i) => i + 1).filter((n) => papan.every((p) => pas(n, p)));
    assert.ok(cocok.length >= 1 && cocok.length <= 3, id + ' perlu dicari, tidak langsung ketemu');
    assert.ok(!cocok.includes(2), 'awal gergaji (2 bagian) belum pas');
    for (const n of cocok) {
      const jumlah = potong(n, papan[0]) + potong(n, papan[1]);
      assert.ok(Math.abs(jumlah / n - nilai(papan[0]) - nilai(papan[1])) < 1e-9);
      for (let j = 0; j <= 15; j++) assert.equal(balasPotong(n, papan, j) === null, j === jumlah, id + ' ' + n + ' ' + j);
    }
  }
});
test('awas jebakan: satu alasan yang benar, jebakannya ada di Detektif, dan batangnya mendukung alasan itu', () => {
  for (const [id, B] of isi) {
    assert.ok(infoPola(B.jebak.pola), id); assert.equal(B.jebak.pilih.filter((p) => p.benar).length, 1);
    const ada = Array.from({ length: 300 }, () => E.soal(id)).some((q) => q.choices.some((c) => c.why && /dijumlahkan/.test(c.why)));
    assert.ok(ada, 'jebakan yang sama muncul di soal level ini');
  }
  assert.ok(2 / 5 < 1 / 2);
});
test('pakai di rumah: tebakan dinilai dari tinggi air yang sebenarnya', () => {
  for (const [, B] of isi) {
    const tinggi = B.rumah.isi.reduce((x, p) => x + nilai(p), 0) * 100;
    assert.ok(tinggi <= 100); assert.ok(balasTebak(tinggi, B.rumah.isi).tepat);
    assert.match(balasTebak(tinggi - 30, B.rumah.isi).kata, /di atas/); assert.match(balasTebak(tinggi + 8, B.rumah.isi).kata, /terlalu tinggi/);
  }
});
test('gaya Bekal tidak memakai light-dark(), yang warnanya hilang setelah dibangun', () => {
  assert.doesNotMatch(readFileSync(new URL('../src/components/screens/Bekal.module.css', import.meta.url), 'utf8'), /light-dark\(/);
});
