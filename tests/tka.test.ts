import test from 'node:test';
import assert from 'node:assert/strict';
import { NODE, ZONA_BY, type NodeId } from '../src/lib/engine.ts';
import { visual } from '../src/lib/gfx.ts';
import { tandaSoal } from '../src/lib/pola.ts';
import { buatRapor } from '../src/lib/rapor.ts';
import { baru, type State } from '../src/lib/store.ts';
import { KONTEKS } from '../src/lib/tkaKonteks.ts';
import { LATIH, MATERI, RANCANGAN, TKA_INFO, banyakSoal, buatPaket, jamMenit, kosongkan, mulaiTka, nilai, ringkasTka, selesaiTka, terisi, type ButirTka, type JawabTka } from '../src/lib/tka.ts';

const kunci = (b: ButirTka): JawabTka => (b.f === 'pg' ? b.q.choices.findIndex((c) => c.v === b.q.answer) : b.f === 'mcma' ? b.butir.flatMap((p, i) => (p.b ? [i] : [])) : b.butir.map((p) => p.b));

test('simulasi penuh mengikuti format yang dibaca: 30 soal dan 75 menit, tiga bentuk soal', () => {
  assert.deepEqual([TKA_INFO.soal, TKA_INFO.menit], [30, 75]);
  for (const j of ['sd', 'smp'] as const) {
    assert.equal(banyakSoal(j, 'penuh'), 30); assert.equal(banyakSoal(j, 'singkat'), 10);
    assert.equal(mulaiTka(j, 'penuh', true).sisa, 75 * 60); assert.equal(mulaiTka(j, 'singkat', true).sisa, 25 * 60); assert.equal(mulaiTka(j, 'penuh', false).sisa, null);
  }
});
test('paket soal: tidak ada yang kembar, semua materi dari jenjangnya, dan gambarnya bisa dibuat', () => {
  for (const j of ['sd', 'smp'] as const) for (const m of ['penuh', 'singkat'] as const) for (let k = 0; k < 60; k++) {
    const P = buatPaket(j, m), R = RANCANGAN[j][m];
    assert.equal(P.length, banyakSoal(j, m)); assert.equal(P.filter((b) => b.f === 'mcma').length, R.mcma); assert.equal(P.filter((b) => b.f === 'kategori').length, R.kategori);
    const pg = P.flatMap((b) => (b.f === 'pg' ? [b] : [])), cerita = P.flatMap((b) => (b.f === 'pg' ? [] : [b]));
    assert.equal(new Set(pg.map((b) => tandaSoal(b.q))).size, pg.length); assert.equal(new Set(cerita.map((b) => b.k)).size, cerita.length);
    for (const b of pg) assert.ok(MATERI[j][b.e]!.includes(b.q.node));
    for (const b of cerita) {
      const benar = b.butir.filter((p) => p.b).length;
      if (b.f === 'mcma') assert.ok(b.butir.length === 4 && (benar === 2 || benar === 3)); else assert.ok(b.butir.length === 3 && (benar === 1 || benar === 2));
      if (b.visual && k < 5) assert.match(visual(b.visual), /<svg/);
    }
    if (m === 'penuh') assert.deepEqual([...new Set(P.map((b) => b.e))].sort(), Object.keys(MATERI[j]).sort());
  }
});
test('setiap cerita: versi benar dan salah selalu berbeda, tanpa angka rusak', () => {
  for (const K of KONTEKS) {
    assert.ok(NODE[LATIH[K.id]], K.id);
    for (let k = 0; k < 1500; k++) {
      const C = K.buat(), t = C.fakta.flatMap((f) => [f.ya, f.bukan]);
      assert.ok(C.fakta.length >= 5, K.id); assert.equal(new Set(t).size, t.length, K.id + ': ' + t.join(' | '));
      assert.ok(!/NaN|undefined|Infinity|--|−−/.test(JSON.stringify(C)), K.id + ': ' + C.teks);
    }
  }
});
test('kunci cerita dihitung ulang dengan cara lain', () => {
  const cari = (id: string) => KONTEKS.find((k) => k.id === id)!, angka = (s: string) => Number(s.replace(/\./g, '').replace(',', '.').replace('−', '-'));
  for (let k = 0; k < 400; k++) {
    const b = cari('kebun').buat(), [, p, l] = b.teks.match(/Panjangnya (\d+) m dan lebarnya (\d+)/)!.map(Number);
    assert.ok(b.fakta[0].ya.includes(' ' + (p + p + l + l) + ' m.')); assert.ok(b.fakta[1].ya.includes(' ' + p * l + ' m²'));
    const s = cari('perahu').buat(), [, a, c] = s.teks.match(/setiap (\d+) menit dan perahu biru setiap (\d+)/)!.map(Number);
    let t = 1; while (t % a || t % c) t++;
    assert.ok(s.fakta[0].ya.includes(' ' + t + ' menit'));
    const r = cari('nilai').buat(), xs = r.teks.match(/\d+/g)!.map(Number), u = [...xs].sort((x, y) => x - y);
    assert.equal(r.fakta[0].ya, 'Rata-ratanya ' + xs.reduce((x, y) => x + y, 0) / 7 + '.'); assert.equal(r.fakta[1].ya, 'Mediannya ' + u[3] + '.');
    const v = cari('toko').buat(), [, a1, b1, h1, a2, b2, h2] = v.teks.match(/, (\d+) buku dan (\d+) pensil harganya Rp([\d.]+)\..*, (\d+) buku dan (\d+) pensil harganya Rp([\d.]+)\./)!.map(angka);
    const x = (h1 * b2 - h2 * b1) / (a1 * b2 - a2 * b1), y = (h1 - a1 * x) / b1;
    assert.equal(angka(v.fakta[1].ya.match(/Rp([\d.]+)\./)![1].replace(/\.$/, '')), x); assert.equal(angka(v.fakta[2].ya.match(/Rp([\d.]+)\./)![1].replace(/\.$/, '')), y);
    const g = cari('kursi').buat(), [, a0, d0, n0] = g.teks.match(/berisi (\d+) kursi.*bertambah (\d+) kursi.*ada (\d+) baris/)!.map(Number);
    let J = 0; for (let i = 0; i < n0; i++) J += a0 + i * d0;
    assert.ok(g.fakta[2].ya.includes(' ' + J + ' kursi'));
  }
});
test('penilaian: penuh hanya kalau semua bagian tepat, kosong tidak dihitung tepat', () => {
  for (const j of ['sd', 'smp'] as const) for (const b of buatPaket(j, 'penuh')) {
    const K = kunci(b); assert.ok(nilai(b, K).penuh); assert.ok(terisi(b, K)); assert.ok(!terisi(b, kosongkan(b))); assert.equal(nilai(b, kosongkan(b)).penuh, false); assert.equal(nilai(b, null).penuh, false);
    if (b.f === 'kategori') { const s = (K as boolean[]).slice(); s[0] = !s[0]; assert.deepEqual(nilai(b, s), { penuh: false, tepat: 2, dari: 3 }); }
    if (b.f === 'mcma') assert.equal(nilai(b, [0, 1, 2, 3]).penuh, false);
  }
});
test('selesai: hasil, riwayat, dan rapor mingguan terisi, simulasi yang berjalan ditutup', () => {
  const S: State = baru(); S.profil = { nama: 'A', kelas: 6, mode: 'gabungan', minat: 'game' };
  S.tka = { jalan: mulaiTka('sd', 'penuh', true) }; const J = S.tka.jalan!; J.jawab = J.soal.map(kunci); J.jawab[0] = kosongkan(J.soal[0]); J.sisa = 75 * 60 - 1800;
  selesaiTka(S, '2026-12-26');
  assert.equal(S.tka!.jalan, undefined); assert.equal(S.tka!.riwayat![0].penuh, 29); assert.equal(S.tka!.hasil!.pakai, 1800);
  const R = ringkasTka(S.tka!.hasil!); assert.equal(R.elemen.reduce((x, e) => x + e.dari, 0), 30); assert.equal(R.latih.length, 1);
  assert.deepEqual(buatRapor(S, '2026-12-26').simulasi, [{ jenjang: 'SD', penuh: 29, dari: 30 }]);
  assert.ok(JSON.stringify(S).length < 120000, 'ukuran simpanan');
});
test('materi hanya memakai level yang ada, dan waktu ditulis rapi', () => {
  for (const M of Object.values(MATERI)) for (const ids of Object.values(M)) for (const id of ids as NodeId[]) assert.ok(ZONA_BY[NODE[id].zona]);
  assert.equal(jamMenit(4500), '75:00'); assert.equal(jamMenit(9), '00:09');
});
