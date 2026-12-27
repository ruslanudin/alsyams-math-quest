import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import * as E from '../src/lib/engine.ts';
import type { NodeId } from '../src/lib/engine.ts';
import { rapikanMode } from '../src/lib/jalur.ts';
import { FASE, LETAK, jumlahJenis, majuDunia, majuFase } from '../src/lib/kurikulum.ts';
import { baru, bonusWajib, perbaikiLama, posisi, type State } from '../src/lib/store.ts';

const semua = E.ZONA.flatMap((z) => z.seq);

test('setiap level punya satu letak di peta, dan level tambahan tidak pernah disebut wajib di Merdeka', () => {
  assert.equal(Object.keys(LETAK).length, semua.length);
  for (const z of E.ZONA) for (const id of z.seq) {
    const L = LETAK[id];
    assert.equal(L.pulau, z.pulau);
    if (z.bonus.includes(id)) { assert.equal(L.jenis, 'plus'); assert.equal(L.fase, null); }
    else { assert.equal(L.jenis, 'sama'); assert.equal(L.fase, FASE[z.pulau]); assert.match(E.NODE[id].cp, new RegExp('^CP fase ' + FASE[z.pulau]), id); }
  }
  for (const p of E.PULAU_ISI) assert.ok(p.fase.startsWith('Fase ' + FASE[p.no]));
  assert.equal(LETAK.b2n.ketNas, 'Fase D'); assert.equal(LETAK.d2d.ketNas, 'Belum ada di Fase B');
  const j = jumlahJenis(semua); assert.equal(j.sama + j.plus, 207);
});
test('setiap level menjelaskan yang dilatih dengan kalimat sendiri', () => {
  const isi = E.NODES.map((n) => n.bisa);
  assert.equal(new Set(isi).size, isi.length);
  for (const n of E.NODES) { assert.match(n.bisa, /^[A-Z].{18,95}[^.]$/, n.id); assert.doesNotMatch(n.bisa, /CP|fase/i, n.id); }
});
test('kemajuan kedua jalur dihitung sendiri-sendiri', () => {
  const S = baru(), kuasai = (id: NodeId) => { S.nodes[id] = { bintang: 3, tes: false } as never; };
  kuasai('u42');
  assert.equal(majuFase(S, 'D').jadi, 1); assert.equal(majuDunia(S, 4).jadi, 1);
  kuasai('b2n');
  assert.equal(majuFase(S, 'B').jadi, 0); assert.equal(majuDunia(S, 2).jadi, 1);
  for (const id of semua) kuasai(id);
  for (const f of 'ABCD') assert.equal(majuFase(S, f).persen, 100);
  for (const p of E.PULAU_ISI) assert.equal(majuDunia(S, p.no).persen, 100);
  assert.equal(E.PULAU_ISI.reduce((n, p) => n + majuDunia(S, p.no).dari, 0), semua.length);
});
test('pemain lama: pilihan kurikulum lama menjadi jalur, dan kemajuannya tidak berubah', () => {
  // Nilai lama selain "nasional" mewajibkan level tambahan. Itu tidak boleh berubah.
  for (const [lama, jadi, wajib] of [['nasional', 'nasional', false], ['gabungan', 'dunia', true], ['pilihan-lama', 'dunia', true]] as const) {
    const S = { ...baru(), id: 'x', xp: 420, lencana: ['langkah'], profil: { nama: 'Dina', kelas: 3, mode: lama as never, minat: 'game' }, tes: { mulai: 1, zona: { bilangan: 7 } }, nodes: { n1: { bintang: 3, tes: false, main: 2 }, bonus: { bintang: 2, tes: false, main: 1 } } } as State;
    const sebelum = structuredClone(S), P = perbaikiLama(S);
    assert.equal(P.profil!.mode, jadi); assert.equal(bonusWajib(P), wajib); assert.equal(rapikanMode(P.profil!.mode), jadi);
    assert.deepEqual({ ...P, profil: null }, { ...perbaikiLama({ ...sebelum, profil: { ...sebelum.profil!, mode: jadi } }), profil: null });
    assert.equal(P.xp, 420); assert.deepEqual(P.nodes, sebelum.nodes); assert.ok(posisi(P).id);
  }
});
test('nama merek dan kode kurikulum pihak lain tidak ada di aplikasi', () => {
  // Kata terlarang dirangkai supaya berkas ini sendiri tidak memuatnya.
  const larang = new RegExp([['cam', 'bridge'], ['ig', 'cse'], ['khan', ' ?academy'], ['algo', 'nova'], ['lower second', 'ary']].map((x) => x.join('')).join('|') + '|\\bstage \\d|\\b[1-9](N[cimpft]|A[es]|G[gpt]|S[sp])\\.\\d\\d\\b', 'i');
  const akar = new URL('../', import.meta.url);
  const telusur = (d: string): string[] => readdirSync(new URL(d, akar)).flatMap((f) => { const p = d + f; return statSync(new URL(p, akar)).isDirectory() ? telusur(p + '/') : /\.(tsx?|css|md|json|js|sql|svg|html)$/.test(f) ? [p] : []; });
  for (const f of [...['src/', 'public/', 'tests/', 'supabase/'].flatMap(telusur), 'README.md', 'package.json']) {
    const kena = readFileSync(new URL(f, akar), 'utf8').match(larang);
    assert.equal(kena?.[0], undefined, f);
  }
});
