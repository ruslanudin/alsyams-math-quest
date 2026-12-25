import test from 'node:test';
import assert from 'node:assert/strict';
import { NODES, NODE, ZONA_BY, PULAU_ISI, type NodeId } from '../src/lib/engine.ts';
import { baru, lewatiUji, mulaiDiPulau, terbuka, type State } from '../src/lib/store.ts';
import { AMBANG, BAGIAN, HIASAN, TAHAP_AKHIR, WARNA_LAYAR, baruTumbuh, hiasanKampung, jumlahKuasai, kurangBerapa, levelUntuk, rapikanNama, tahapDari, tahapKampung, tandaiDilihat } from '../src/lib/kampung.ts';
import { LETAK_KAMPUNG, gambarBagian, pemandangan } from '../src/lib/seniKampung.ts';

const isi = (S: State, ids: NodeId[], bintang = 3) => ids.forEach((id) => { S.nodes[id] = { bintang, tes: false, main: 1 }; });
const semua = (e: string) => NODES.filter((n) => ZONA_BY[n.zona].elemen === e).map((n) => n.id);

test('setiap bagian punya 7 tahap dan 7 cerita, dan levelnya cukup untuk tahap akhir', () => {
  assert.equal(BAGIAN.length, 5);
  for (const b of BAGIAN) {
    assert.equal(b.tahap.length, TAHAP_AKHIR + 1); assert.equal(b.cerita.length, TAHAP_AKHIR + 1);
    assert.ok(semua(b.id).length >= AMBANG[TAHAP_AKHIR - 1], b.nama);
  }
  assert.equal(HIASAN.length, PULAU_ISI.length);
});
test('kampung mulai kosong, juga untuk anak yang langsung mulai di kelas 9', () => {
  const S = baru();
  S.profil = { nama: 'A', kelas: 9, mode: 'gabungan', minat: 'game' };
  S.tes = { mulai: 1, zona: mulaiDiPulau(6), tanggal: '2026-12-25' };
  for (const n of NODES) if (ZONA_BY[n.zona].pulau < 6) S.nodes[n.id] = { bintang: 0, tes: true, main: 0 };
  assert.deepEqual(Object.values(tahapKampung(S)), [0, 0, 0, 0, 0]);
  for (const b of BAGIAN) { const id = levelUntuk(S, b.id)!; assert.equal(ZONA_BY[NODE[id].zona].pulau, 6); assert.ok(terbuka(S, id)); }
});
test('level dengan 2 bintang menumbuhkan bagian yang benar, 1 bintang belum', () => {
  const S = baru(); lewatiUji(S);
  isi(S, ['n1'], 1); assert.equal(tahapKampung(S).bilangan, 0);
  isi(S, ['n1'], 2); assert.equal(tahapKampung(S).bilangan, 1); assert.equal(tahapKampung(S).geo, 0);
  assert.equal(kurangBerapa(S, 'bilangan'), 2);
});
test('kampung tidak pernah menyusut, dan tahapnya naik berurutan', () => {
  for (const b of BAGIAN) {
    const S = baru(); let lalu = 0;
    for (const id of semua(b.id)) { isi(S, [id]); const t = tahapKampung(S)[b.id]; assert.ok(t >= lalu && t - lalu <= 1); lalu = t; }
    assert.equal(lalu, TAHAP_AKHIR); assert.equal(kurangBerapa(S, b.id), null); assert.equal(jumlahKuasai(S, b.id), semua(b.id).length); assert.equal(levelUntuk(S, b.id), null);
  }
  assert.equal(tahapDari(0), 0);
});
test('tanda "baru" hanya muncul sekali, dan data lama tetap utuh', () => {
  const S = baru(); isi(S, ['n1', 'g1']);
  const sebelum = structuredClone(S);
  assert.deepEqual(baruTumbuh(S), ['bilangan', 'geo']);
  tandaiDilihat(S); assert.deepEqual(baruTumbuh(S), []);
  assert.deepEqual({ ...S, kampung: undefined }, { ...sebelum, kampung: undefined });
  S.misi.selesai = true; assert.deepEqual(hiasanKampung(S), [true, false, false, false, false, false]);
});
test('nama kapal dirapikan', () => {
  assert.equal(rapikanNama('  Elang   Laut '), 'Elang Laut'); assert.equal(rapikanNama('a'.repeat(40)).length, 18);
});
test('semua gambar sah: tanpa NaN, tanpa id, tag seimbang', () => {
  const periksa = (s: string) => {
    assert.ok(!/NaN|undefined|\sid=/.test(s));
    for (const t of ['g', 'svg', 'text']) assert.equal((s.match(new RegExp('<' + t + '[ >]', 'g')) ?? []).length, (s.match(new RegExp('</' + t + '>', 'g')) ?? []).length, t);
  };
  for (let n = 0; n <= TAHAP_AKHIR; n++) {
    for (const b of BAGIAN) for (const [w] of WARNA_LAYAR) periksa(gambarBagian(b.id, n, w));
    periksa(pemandangan({ bilangan: n, aljabar: n, ukur: n, geo: n, data: n }, { warna: '#e8481f', hias: Array(6).fill(true), baru: ['geo'] }));
  }
  for (const { kotak: [x, y, l, t] } of Object.values(LETAK_KAMPUNG)) assert.ok(x >= 0 && y >= 0 && x + l <= 100 && y + t <= 100);
});
