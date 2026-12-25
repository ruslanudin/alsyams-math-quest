import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/lib/engine.ts';
import type { NodeId } from '../src/lib/engine.ts';
import { FASE, LETAK, STAGE, jumlahJenis, majuCambridge, majuFase, majuMerdeka, majuStage, namaStage } from '../src/lib/kurikulum.ts';
import { baru } from '../src/lib/store.ts';

const semua = E.ZONA.flatMap((z) => z.seq);

test('setiap level punya satu letak di peta, dan bonus tidak pernah disebut wajib di Merdeka', () => {
  assert.equal(Object.keys(LETAK).length, semua.length);
  for (const z of E.ZONA) for (const id of z.seq) {
    const L = LETAK[id];
    assert.equal(L.pulau, z.pulau);
    if (z.bonus.includes(id)) { assert.equal(L.jenis, 'cam'); assert.equal(L.fase, null); assert.equal(L.stagePulau, z.pulau, id + ' bonus harus ada di Stage pulaunya'); }
    else { assert.equal(L.fase, FASE[z.pulau]); assert.notEqual(L.jenis, 'cam'); assert.match(E.NODE[id].cp, new RegExp('^CP fase ' + FASE[z.pulau]), id); }
  }
});
test('kode Cambridge yang dipakai untuk level bersama memang dari Stage pulau itu', () => {
  for (const L of Object.values(LETAK)) if (L.jenis === 'sama' && L.kode.length) {
    const [a, b] = STAGE[L.pulau];
    assert.ok(L.kode.some((k) => Number(k[0]) >= a && Number(k[0]) <= b), L.id + ' ' + L.kode);
  }
});
test('perbedaan yang sudah diketahui terbaca benar', () => {
  const cek = (id: NodeId, ket: string) => { assert.equal(LETAK[id].jenis, 'nas', id); assert.equal(LETAK[id].ketCam, ket, id); };
  cek('u42', 'Stage 8'); cek('u53', 'Stage 9'); cek('u54', 'Stage 9'); cek('u63', 'IGCSE'); cek('u64', 'IGCSE'); cek('u25', 'Tidak ada di Stage 3–4'); cek('g21', 'Stage 5–6');
  assert.equal(LETAK.b2n.ketNas, 'Fase D'); assert.equal(LETAK.d2d.ketNas, 'Belum ada di Fase B'); assert.equal(LETAK.b28.jenis, 'sama');
  // Stage dibaca dari kode, bukan dari catatan "lebih dalam di Stage 8".
  assert.equal(LETAK.a45.stagePulau, 4);
});
test('kemajuan kedua jalur dihitung sendiri-sendiri', () => {
  const S = baru(), kuasai = (id: NodeId) => { S.nodes[id] = { bintang: 3, tes: false } as never; };
  assert.deepEqual(majuMerdeka(S), { dari: E.ZONA.reduce((n, z) => n + z.main.length, 0), jadi: 0, persen: 0 });
  kuasai('u42');
  assert.equal(majuFase(S, 'D').jadi, 1); assert.equal(majuStage(S, 4).jadi, 0); assert.equal(majuStage(S, 5).jadi, 1);
  kuasai('b2n');
  assert.equal(majuFase(S, 'B').jadi, 0); assert.equal(majuStage(S, 2).jadi, 1);
  kuasai('n1');
  assert.equal(majuFase(S, 'A').jadi, 1); assert.equal(majuStage(S, 1).jadi, 1);
  for (const id of semua) kuasai(id);
  for (const f of 'ABCD') assert.equal(majuFase(S, f).persen, 100);
  for (const p of E.PULAU_ISI) assert.equal(majuStage(S, p.no).persen, 100);
  assert.equal(majuCambridge(S).dari, semua.length - 3);
});
test('nama Stage cocok dengan nama di daftar pulau', () => {
  for (const p of E.PULAU_ISI) { assert.ok(p.cam.endsWith(namaStage(p.no)), p.cam); assert.ok(p.fase.startsWith('Fase ' + FASE[p.no])); }
  const j = jumlahJenis(semua); assert.equal(j.sama + j.nas + j.cam, 200);
});
