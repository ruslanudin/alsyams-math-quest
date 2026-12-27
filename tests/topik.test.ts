/* Uji topik terhubung: setiap level punya bekal, jebakan, dan kegiatan rumah, dan misi hanya menunjuk level yang benar-benar dipakai di sana. */
import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/lib/engine.ts';
import { baru, SYARAT_MISI, type State } from '../src/lib/store.ts';
import { jebakanSoal, latihanPola, polaDari } from '../src/lib/pola.ts';
import { bekalTopik, daftarRumah, misiTopik, polaLevel, rapi, tandaiRumah } from '../src/lib/topik.ts';

test('setiap level punya bekal: contoh, gambar, bisikan jebakan, dan satu alasan yang tepat', () => {
  for (const n of E.NODES) for (let i = 0; i < 3; i++) {
    const B = bekalTopik(n.id), J = B.jebak;
    assert.match(B.contoh, /^Contoh/, n.id); assert.doesNotMatch(B.contoh, /Sekarang coba/, n.id);
    assert.ok(B.q.visual || B.q.hintVisual, 'tanpa gambar: ' + n.id);
    assert.ok(J, 'tanpa bisikan: ' + n.id);
    assert.equal(J.q.node, n.id); assert.notEqual(J.bisik.v, J.q.answer, 'bisikan harus keliru: ' + n.id);
    assert.equal(polaDari(n.id, J.bisik.why), J.pola.id);
    const b = J.alasan.filter((a) => a.benar); assert.equal(b.length, 1); assert.equal(b[0].t, rapi(J.bisik.why!)); assert.match(b[0].t, /^\S/);
    assert.ok(J.alasan.length >= 2 && new Set(J.alasan.map((a) => a.t)).size === J.alasan.length, n.id);
  }
});

test('alasan yang tepat tidak selalu ada di tempat yang sama', () => {
  const ke = new Set<number>(); for (let i = 0; i < 60; i++) ke.add(bekalTopik('b36').jebak!.alasan.findIndex((a) => a.benar)); assert.ok(ke.size > 1);
});

test('misi hanya disebut di level pulaunya sendiri, dan semua syarat misi ikut disebut', () => {
  const ada = E.NODES.filter((n) => misiTopik(n.id));
  for (const n of ada) { const m = misiTopik(n.id)!; assert.equal(m.pulau, E.ZONA_BY[n.zona].pulau); assert.match(m.nama, /^Misi /); assert.doesNotMatch(m.untuk, /[.!?]$/); }
  for (const [p, L] of Object.entries(SYARAT_MISI)) for (const id of L) assert.equal(misiTopik(id)?.pulau, Number(p), id);
});

test('latihan jebakan dari sebuah level memakai level itu lebih dulu', () => {
  const S = baru() as State;
  for (const id of ['b36', 'a5p', 'n6', 'g6s'] as const) { const p = polaLevel(id)!, L = latihanPola(S, p.id, id); assert.equal(L[0].node, id); for (const q of L) assert.ok(jebakanSoal(q).includes(p.id)); }
});

test('kegiatan rumah bisa ditandai, dibatalkan, dan diurutkan dari yang terbaru', () => {
  const S = baru() as State; assert.deepEqual(daftarRumah(S), []);
  tandaiRumah(S, 'n5'); S.rumah!.n5 = '2026-12-01'; tandaiRumah(S, 'b36'); assert.deepEqual(daftarRumah(S).map((x) => x.id), ['b36', 'n5']);
  tandaiRumah(S, 'b36'); assert.deepEqual(daftarRumah(S).map((x) => x.id), ['n5']);
});
