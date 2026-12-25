import test from 'node:test';
import assert from 'node:assert/strict';
import { NODE, NODES, soal, type NodeId } from '../src/lib/engine.ts';
import { addDays, baru, lewatiUji, type State } from '../src/lib/store.ts';
import { polaDari } from '../src/lib/pola.ts';
import { SIMPAN_HARI, buatRapor, catatJawaban, catatKuasai, daftarMinggu, mingguAwal, rentang, ringkas, teksRapor } from '../src/lib/rapor.ts';

const SEN = '2026-12-21', KAM = '2026-12-24', SAB = '2026-12-26';
const pemain = (): State => { const S = baru(); S.profil = { nama: 'Aisyah', kelas: 3, mode: 'gabungan', minat: 'game' }; lewatiUji(S); return S; };
/** Menjawab n soal di satu level: benar, atau jatuh ke jebakan `pola`. */
function jawab(S: State, id: NodeId, n: number, t: string, pola?: string) {
  for (let k = 0, j = 0; j < n && k < 4000; k++) {
    const q = soal(id), i = q.choices.findIndex((c) => (pola ? c.v !== q.answer && polaDari(id, c.why) === pola : c.v === q.answer));
    if (i < 0) continue;
    catatJawaban(S, q, i, t); j++;
  }
}
test('minggu dihitung Senin sampai Minggu, dengan rentang yang terbaca', () => {
  const r = buatRapor(pemain(), SAB);
  assert.equal(r.mulai, SEN); assert.equal(r.akhir, '2026-12-27'); assert.equal(r.kosong, true);
  assert.equal(rentang(SEN), '21–27 Desember 2026'); assert.equal(rentang('2026-12-28'), '28 Desember 2026 – 3 Januari 2027'); assert.equal(rentang('2026-11-30'), '30 November – 6 Desember 2026');
});
test('kekuatan, kesalahan berulang, dan kegiatan diambil dari jawaban minggu itu saja', () => {
  const S = pemain(); S.waktu = { [SEN]: 600, [KAM]: 900, '2026-12-16': 1200 };
  jawab(S, 'b21', 8, SEN); jawab(S, 'b24', 4, KAM, 'kalitambah'); jawab(S, 'b22', 6, '2026-12-16');
  const r = buatRapor(S, SAB);
  assert.deepEqual([r.menit, r.menitLalu, r.hariBelajar, r.soal, r.benar], [25, 20, 2, 12, 8]);
  assert.deepEqual(r.kuat.map((k) => k.id), ['b21']); assert.deepEqual(r.ulang.map((u) => [u.pola.id, u.kali]), [['kalitambah', 4]]);
  assert.equal(r.kegiatan.inti, r.ulang[0].pola.rumah); assert.match(r.cakupan, /Fase B \(Merdeka\), Stage 3–4 \(Cambridge\)/);
  assert.match(ringkas('Aisyah', r), /belajar 2 hari, sekitar 25 menit, dan mengerjakan 12 soal\. 8 di antaranya/);
  assert.deepEqual(buatRapor(S, '2026-12-16').kuat.map((k) => k.id), ['b22']);
});
test('dua kali salah belum disebut berulang', () => {
  const S = pemain(); jawab(S, 'b24', 2, KAM, 'kalitambah');
  assert.equal(buatRapor(S, SAB).ulang.length, 0);
});
test('selalu ada satu kegiatan di rumah, juga saat minggu kosong', () => {
  const S = pemain(); assert.ok(buatRapor(S, SAB).kegiatan.inti.length > 10);
  catatKuasai(S, 'g21', KAM); catatKuasai(S, 'g21', KAM);
  const r = buatRapor(S, SAB); assert.deepEqual(r.baru, ['g21']); assert.equal(r.kegiatan.inti, NODE.g21.rumah);
  for (const n of NODES) assert.ok(n.rumah.length > 10, n.id);
});
test('catatan lama dihapus setelah 10 minggu, yang baru tetap', () => {
  const S = pemain(); jawab(S, 'n1', 1, addDays(SAB, -SIMPAN_HARI)); jawab(S, 'n1', 1, addDays(SAB, -SIMPAN_HARI + 1)); jawab(S, 'n1', 1, SAB);
  assert.deepEqual(Object.keys(S.harian!).sort(), [addDays(SAB, -SIMPAN_HARI + 1), SAB]);
});
test('pemain dari versi lama: waktu belajar terbaca, catatan soal belum ada', () => {
  const S = pemain(); S.waktu = { [KAM]: 700 };
  const r = buatRapor(S, SAB); assert.equal(r.tanpaCatatan, true); assert.equal(r.kosong, false); assert.equal(ringkas('Aisyah', r), 'Aisyah belajar 1 hari, sekitar 12 menit.');
});
test('di awal minggu, rapor minggu lalu yang dibuka lebih dulu', () => {
  const S = pemain(); S.waktu = { [KAM]: 700 };
  assert.equal(mingguAwal(S, '2026-12-28'), SEN); assert.equal(mingguAwal(S, '2026-12-31'), '2026-12-28'); assert.deepEqual(daftarMinggu(S, SAB), [SEN]);
});
test('teks salinan tidak merendahkan dan menyebut bukan penilaian resmi', () => {
  const S = pemain(); S.waktu = { [KAM]: 600 }; jawab(S, 'b24', 5, KAM, 'kalitambah');
  const t = teksRapor('Aisyah', buatRapor(S, SAB));
  assert.match(t, /bukan penilaian resmi/); assert.match(t, /10 menit di rumah/); assert.ok(!/bodoh|malas|gagal|buruk|lemah|undefined|NaN/i.test(t));
});
