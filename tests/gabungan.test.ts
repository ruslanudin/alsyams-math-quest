import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/lib/engine.ts';
import type { NodeId } from '../src/lib/engine.ts';
import { KEMBAR, ruteGabungan, tantangan } from '../src/lib/gabungan.ts';
import { PILIH_JALUR, namaJalur, rapikanMode, type Mode } from '../src/lib/jalur.ts';
import { majuGabungan } from '../src/lib/kurikulum.ts';
import { BAB, BAB2 } from '../src/lib/bab.ts';
import { baru, cekLencana, kuasai, lewatiUji, perbaikiLama, persenZona, posisi, posisiZona, ruteZona, terbuka, zonaSelesai, type State } from '../src/lib/store.ts';

const anak = (mode: Mode, kelas = 5): State => ({ ...baru(), id: 'x', profil: { nama: 'Uji', kelas, mode, minat: 'game' } });
const main = (S: State, id: NodeId, bintang = 3) => { S.nodes[id] = { bintang, tes: false, main: 1 }; };
const pulau = (id: NodeId) => E.ZONA_BY[E.NODE[id].zona].pulau;

test('isi: semua level sekolah, 73 tantangan, dan 17 topik yang cukup sekali', () => {
  const semua = E.ZONA.flatMap(ruteGabungan);
  assert.equal(semua.length, 222); assert.equal(new Set(semua).size, 222);
  for (const z of E.ZONA) for (const id of E.wajibZona(z)) assert.ok(semua.includes(id), id);
  assert.equal(E.ZONA.flatMap(tantangan).length, 73); assert.equal(Object.keys(KEMBAR).length, 17);
  assert.deepEqual(E.PULAU_ISI.map((p) => majuGabungan(baru(), p.no, 'plus').dari), [8, 10, 12, 11, 16, 16]);
  for (const [awal, tujuan] of Object.entries(KEMBAR) as [NodeId, NodeId][]) {
    assert.ok(E.NODE[awal].bonus, awal + ' bukan level wajib');
    assert.ok(pulau(tujuan) > pulau(awal), awal + ' datang lagi di pulau yang lebih jauh');
    assert.ok(semua.includes(tujuan), tujuan + ' ada di rute, jadi topiknya tidak hilang');
  }
});
test('urutan: tantangan datang sesudah dasarnya, dan tidak ada level yang ditunjuk saat masih terkunci', () => {
  for (const kelas of [1, 3, 5, 7, 8, 9]) {
    const S = anak('padu', kelas); lewatiUji(S);
    const zs = E.zonaPulau(E.pulauMain(kelas)), jalan: NodeId[] = [];
    for (const z of zs) for (let id = posisiZona(S, z); id; id = posisiZona(S, z)) { assert.ok(terbuka(S, id), id); jalan.push(id); main(S, id, 2); assert.ok(jalan.length < 60); }
    assert.deepEqual(jalan, zs.flatMap(ruteGabungan), 'kelas ' + kelas);
    for (const z of zs) for (const t of tantangan(z)) {
      const a = jalan.indexOf(z.syarat[t]!), b = jalan.indexOf(t);
      assert.ok(a >= 0 && b > a, t);
      assert.ok(jalan.slice(a + 1, b).every((x) => tantangan(z).includes(x)) || z.id === 'bilangan', t + ' langsung sesudah topiknya');
    }
  }
});
test('berbeda dari Jalur Dunia: Dunia menuntaskan materi dasar dulu', () => {
  const G = anak('padu'), D = anak('dunia'), M = anak('nasional'), z = E.ZONA_BY.bilangan3;
  for (const S of [G, D, M]) { lewatiUji(S); main(S, 'b31'); main(S, 'b32'); }
  assert.equal(posisiZona(G, z), 'b3o'); assert.equal(posisiZona(D, z), 'b33'); assert.equal(posisiZona(M, z), 'b33');
  assert.equal(ruteZona(D, z).length, 15); assert.equal(ruteZona(M, z).length, 8);
});
test('anak yang mulai di tengah pulau tidak ditarik mundur, dan tantangan yang terlewat menyusul di akhir', () => {
  const S = anak('padu'), z = E.ZONA_BY.bilangan3;
  S.tes = { mulai: 1, zona: { bilangan: E.awalBidang('bilangan', 3) + 4 } };
  for (const id of ['b31', 'b32', 'b33', 'b34'] as NodeId[]) S.nodes[id] = { bintang: 0, tes: true, main: 0 };
  const jalan: NodeId[] = [];
  for (let id = posisiZona(S, z); id; id = posisiZona(S, z)) { jalan.push(id); main(S, id); }
  assert.deepEqual(jalan, ['b35', 'b36', 'b37', 'b38', 'b3t', 'b3d', 'b3k', 'b3s', 'b3o', 'b3p', 'b3h']);
});
test('zona selesai dan lencana tanpa menunggu topik yang datang lagi', () => {
  const S = anak('padu', 7), z = E.ZONA_BY.geo4; lewatiUji(S);
  for (const id of ruteGabungan(z)) main(S, id);
  assert.ok(!kuasai(S, 'g4r')); assert.ok(terbuka(S, 'g4r'), 'tetap boleh dimainkan');
  assert.ok(zonaSelesai(S, z)); assert.equal(persenZona(S, z), 100); assert.ok(cekLencana(S).includes('geo4'));
  S.profil!.mode = 'dunia'; assert.ok(!zonaSelesai(S, z));
});
test('Bab 1 dan awal Bab 2 ada di setiap jalur', () => {
  for (const mode of PILIH_JALUR.map(([m]) => m)) { const S = anak(mode), rute = E.ZONA.flatMap((z) => ruteZona(S, z)); for (let k = 1; k <= 9; k++) for (const id of [...BAB[k], ...BAB2[k]]) assert.ok(rute.includes(id), mode + ' ' + id); }
});
test('mengganti jalur tidak menghapus kemajuan, dan pilihan lama tidak berpindah ke Jalur Gabungan', () => {
  const S = anak('dunia'); lewatiUji(S); main(S, 'b31'); main(S, 'b3o'); S.xp = 420; S.lencana = ['langkah', 'bilangan3'];
  const { profil: _, ...sebelum } = structuredClone(S);
  for (const m of ['padu', 'nasional', 'dunia'] as Mode[]) { S.profil!.mode = m; cekLencana(S); const { profil: __, ...kini } = S; assert.deepEqual(kini, sebelum); assert.ok(posisi(S).id); }
  assert.deepEqual(['nasional', 'dunia', 'padu', 'gabungan', undefined].map(rapikanMode), ['nasional', 'dunia', 'padu', 'dunia', 'dunia']);
  assert.equal(perbaikiLama(anak('padu')).profil!.mode, 'padu');
  assert.deepEqual(PILIH_JALUR.map(([m]) => namaJalur(m)), ['Jalur Indonesia', 'Jalur Dunia', 'Jalur Gabungan']);
});
