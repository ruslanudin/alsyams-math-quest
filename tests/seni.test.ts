import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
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

test('setiap nama gambar soal hanya dipakai satu pulau, supaya gambarnya tidak tertukar', () => {
  const asal = new Map<string, string>(), dir = new URL('../src/lib/', import.meta.url);
  for (const f of readdirSync(dir).filter((x) => /^(engine|pulau\w+)\.ts$/.test(x))) for (const m of readFileSync(new URL(f, dir), 'utf8').matchAll(/^\s*\| \{ type: '(\w+)'/gm)) {
    assert.ok(!asal.has(m[1]), 'gambar "' + m[1] + '" ada di ' + asal.get(m[1]) + ' dan ' + f); asal.set(m[1], f);
  }
  assert.ok(asal.size > 80, String(asal.size));
});

test('nomor pada pilihan bergambar mengikuti urutannya, jadi tidak membocorkan kunci ke pembaca layar', () => {
  const kunci = new Map<string, Set<string>>();
  for (const n of E.NODES) for (let i = 0; i < 300; i++) {
    const q = E.soal(n.id), L = q.choices.map((c) => c.label); if (!q.choices.every((c) => c.gambar) || !L.every((x) => / (\d|[A-D])$/.test(x))) continue;
    const k = n.id + ' ' + q.kind; if (!kunci.has(k)) kunci.set(k, new Set()); kunci.get(k)!.add(q.choices.find((c) => c.v === q.answer)!.label);
  }
  assert.ok(kunci.size > 5); for (const [k, L] of kunci) assert.ok(L.size > 1, 'kunci selalu bernomor sama: ' + k);
});
