import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/lib/engine.ts';
import { BAB, BAB2, KELAS_BAB, babJelas, babLanjut, statusTeropong, teropong, adaSurat, bacaSurat, bacaTantang, gantiKelasGratis, kelasGratis, kelasTetap, kodeSah, kodeTantang, levelBuka, pemainBab, pesanSurat, pesanTantang, saranKelas, selesaiBab, tamatBab, tekaHari, terbatas } from '../src/lib/bab.ts';
import { gabung } from '../src/lib/gabung.ts';
import { baru, today } from '../src/lib/store.ts';
import { tahapKampung } from '../src/lib/kampung.ts';

const profil = { nama: 'Dina', kelas: 5, mode: 'dunia' as const, minat: '' };
test('Bab 1: tiga level berbeda per kelas, dari pulau kelasnya, urut warung, rumah, sawah', () => {
  assert.deepEqual(KELAS_BAB, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  const semua = KELAS_BAB.flatMap((k) => BAB[k]);
  assert.equal(new Set(semua).size, 27);
  for (const k of KELAS_BAB) {
    assert.deepEqual(BAB[k].map((id) => E.ZONA_BY[E.NODE[id].zona].elemen), ['bilangan', 'geo', 'aljabar']);
    for (const id of BAB[k]) { assert.equal(E.ZONA_BY[E.NODE[id].zona].pulau, E.pulauMain(k), id); assert.ok(!E.NODE[id].bonus); }
  }
});
test('Bab 2: satu level Pengukuran dan satu level Data dari pulau yang sama, di luar Bab 1', () => {
  for (const k of KELAS_BAB) {
    assert.deepEqual(BAB2[k].map((id) => E.ZONA_BY[E.NODE[id].zona].elemen), ['ukur', 'data']);
    for (const id of BAB2[k]) { assert.equal(E.ZONA_BY[E.NODE[id].zona].pulau, E.pulauMain(k), id); assert.ok(!E.NODE[id].bonus && !BAB[k].includes(id)); }
  }
});
test('Gratis hanya Bab 1 di satu kelas', () => {
  const S = pemainBab(profil), buka = () => E.NODES.filter((n) => levelBuka(S, n.id)).map((n) => n.id).sort();
  assert.equal(kelasGratis(S), 5); assert.deepEqual(buka(), [...BAB[5]].sort()); assert.ok(!levelBuka(S, undefined));
  assert.ok(gantiKelasGratis(S, 4)); assert.deepEqual(buka(), [...BAB[4]].sort()); assert.ok(!gantiKelasGratis(S, 12));
  S.nodes[BAB[4][0]] = { bintang: 1, tes: false, main: 1 };
  assert.ok(kelasTetap(S)); assert.ok(!gantiKelasGratis(S, 5)); assert.equal(kelasGratis(S), 4);
});
test('Level kelas lain yang sudah pernah diselesaikan tidak dikunci lagi', () => {
  const S = pemainBab(profil); S.nodes[BAB[7][1]] = { bintang: 2, tes: false, main: 2 }; S.nodes.b31 = { bintang: 0, tes: true, main: 0 };
  assert.ok(levelBuka(S, BAB[7][1])); assert.ok(!levelBuka(S, BAB[7][0])); assert.ok(!levelBuka(S, 'b31'));
});
test('Surat untuk orang tua: ada setelah Bab 1 selesai, hilang setelah dibaca, tanpa nama atau suruhan membeli', () => {
  const S = pemainBab(profil); assert.ok(!adaSurat(S));
  for (const id of BAB[5]) S.nodes[id] = { bintang: 2, tes: false, main: 1 };
  assert.ok(adaSurat(S)); S.surat = 'diantar'; assert.ok(adaSurat(S)); S.surat = 'dibaca'; assert.ok(!adaSurat(S));
  const p = pesanSurat(5, 'https://contoh.test'); assert.match(p, /\/\?surat=5$/); assert.doesNotMatch(p, /Dina|beli|harga|Rp/i);
  assert.equal(bacaSurat('5'), 5); for (const x of [null, '', '0', '12', '5x']) assert.equal(bacaSurat(x), null);
});
test('Pemain lama tidak dibatasi, pemain baru dibatasi', () => {
  assert.equal(terbatas({ ...baru(), id: 'x', profil }), false);
  assert.equal(terbatas(pemainBab(profil)), true);
});
test('Kampung: kapal dan mercusuar tetap menunggu Bab 2 walaupun kesembilan kelas selesai', () => {
  const S = pemainBab(profil);
  for (const id of BAB[5]) S.nodes[id] = { bintang: 2, tes: false, main: 1 };
  assert.ok(tamatBab(S, 5)); assert.equal(selesaiBab(S, 6), 0);
  assert.deepEqual(tahapKampung(S), { bilangan: 1, ukur: 0, geo: 1, aljabar: 1, data: 0 });
  for (const k of KELAS_BAB) for (const id of BAB[k]) S.nodes[id] = { bintang: 3, tes: false, main: 1 };
  const t = tahapKampung(S); assert.equal(t.ukur, 0); assert.equal(t.data, 0); assert.equal(t.bilangan, 3);
});
test('Digabung dengan kemajuan lama: tetap terbuka, dari arah mana pun', () => {
  const L = { ...baru(), id: 'l', profil, diubah: 1 }, B = { ...pemainBab(profil), diubah: 2 };
  assert.equal(gabung(L, B).paket, undefined); assert.equal(gabung(B, L).paket, undefined);
  assert.equal(gabung(B, { ...pemainBab(profil), diubah: 3 }).paket, 'bab');
});
test('Saran kelas dari uji awal', () => {
  assert.equal(saranKelas(5, null), 5); assert.equal(saranKelas(6, { pulau: 3 }), 6); assert.equal(saranKelas(5, { pulau: 2 }), 4); assert.equal(saranKelas(5, { pulau: 4 }), 7);
});
test('Teropong: satu bab per hari setelah teka-teki, babnya tetap terkunci', () => {
  const S = pemainBab(profil), T = today();
  assert.deepEqual(babLanjut(5).map((b) => b.judul), ['Kapal di dermaga', 'Taman Sekolah', 'Kantor Detektif', 'Lembah Bilangan Bulat']); assert.equal(babLanjut(9)[3].judul, 'Simulasi TKA');
  assert.equal(statusTeropong(S), 'teka'); assert.ok(!teropong(S, 3));
  S.teka = { tanggal: T, kelas: 5 }; assert.equal(statusTeropong(S), 'siap'); assert.ok(teropong(S, 3)); assert.ok(babJelas(S, 3)); assert.ok(!teropong(S, 4)); assert.equal(statusTeropong(S), 'besok');
  assert.ok(!levelBuka(S, BAB2[5][0])); S.teropong = { 2: '2026-01-01', 3: '2026-01-02', 4: '2026-01-03', 5: '2026-01-04' }; assert.equal(statusTeropong(S), 'habis');
  assert.deepEqual(gabung({ ...pemainBab(profil), teropong: { 3: 'a' }, diubah: 2 }, { ...pemainBab(profil), teropong: { 4: 'b' }, diubah: 1 }).teropong, { 3: 'a', 4: 'b' });
  for (const k of KELAS_BAB) assert.equal(babLanjut(k).length, 4);
});
test('Kode undangan', () => { assert.ok(kodeSah(' kapten-2027 ')); for (const x of ['', 'KAPTEN', 'KAPTEN2028']) assert.ok(!kodeSah(x)); });

/** Menghitung ulang jawaban dari kalimatnya, tanpa melihat rumus di bab.ts. */
function hitung(t: string): number {
  const n = (t.replace(/Rp/g, '').match(/\d+(?:[.,]\d+)?/g) ?? []);
  const a = n.map((x) => Number(x.replace(/\.(\d{3})$/, '$1').replace(',', '.')));
  if (/Pak Baso/.test(t)) return a[0] - a[1];
  if (/membawa 2 peti/.test(t)) return a[0] / a[1];
  if (/lebih banyak kapal/.test(t)) return a[1] - a[0];
  if (/jengkal/.test(t)) return a[0] * a[1];
  if (/Pukul berapa/.test(t)) return a[0] + a[1];
  if (/beratnya/.test(t)) return a[0] * a[1];
  if (/50 sentimeter/.test(t)) return a[0] * 100 / a[1];
  if (/Senin/.test(t)) return a[0] + a[1] + a[2];
  if (/Berapa menit/.test(t)) return 120 - Number(/07\.(\d\d)/.exec(t)![1]);
  if (/Geladak/.test(t)) return a[0] * a[1];
  if (/¾/.test(t)) return a[0] / 0.75;
  if (/1½/.test(t)) return a[0] + a[0] / 2;
  if (/Rata-rata/.test(t)) return a[0] * a[1] - a[2] - a[3];
  if (/balok/.test(t)) return a[0] * a[1] * a[2];
  if (/25%/.test(t)) return a[0] * 3 / 4;
  if (/berskala/.test(t)) return Number(/pulau (\d+) cm/.exec(t)![1]) * 200000 / 100000;
  if (/mercusuar/.test(t)) { let k = a[0]; while (k % a[1]) k += a[0]; return k; }
  if (/Sewa/.test(t)) return Math.floor((a[2] - a[0]) / a[1]);
  if (/Peluang/.test(t)) return Math.round(a[0] * a[1] * 10) / 10;
  if (/lurusnya/.test(t)) return Math.hypot(a[0], a[1]);
  throw new Error('tidak dikenal: ' + t);
}
test('Teka-teki harian: dua tahun, semua kelas, jawabannya dihitung ulang dari kalimat', () => {
  const bentuk = new Set<string>();
  for (let h = 0; h < 730; h++) {
    const t = new Date(Date.UTC(2026, 11, 29 + h)).toISOString().slice(0, 10);
    for (const k of KELAS_BAB) {
      const T = tekaHari(k, t);
      assert.equal(T.jawab, hitung(T.tanya), T.tanya); assert.ok(Number.isInteger(T.jawab) && T.jawab > 0, T.tanya);
      assert.ok(T.bahas.includes(String(T.jawab)), T.bahas); assert.ok(!new RegExp('(^|\\D)' + T.jawab + '(\\D|$)').test(T.bantu) || new RegExp('(^|\\D)' + T.jawab + '(\\D|$)').test(T.tanya), T.bantu + ' = ' + T.jawab);
      assert.deepEqual(T, tekaHari(k, t)); bentuk.add(T.satuan + T.tanya.replace(/\d/g, ''));
    }
  }
  assert.ok(bentuk.size >= 20, String(bentuk.size));
});
test('Tautan tantangan hanya memuat tanggal dan kelas', () => {
  assert.deepEqual(bacaTantang(kodeTantang(5, '2026-12-29')), { kelas: 5, tanggal: '2026-12-29' });
  for (const x of [null, '', '2026-13-01-5', '2026-12-29-0', '2026-12-29-5x', '<b>']) assert.equal(bacaTantang(x), null);
  assert.match(pesanTantang(5, 'https://contoh.test'), /\/\?teka=20\d\d-\d\d-\d\d-5$/);
});
