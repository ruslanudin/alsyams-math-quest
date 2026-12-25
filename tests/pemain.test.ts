import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { ID_LAMA, KEY, KEY_LAIN, daftarPemain, hapusAktif, jadikanAktif, pilihPemain } from '../src/lib/kunci.ts';
import { baru, muat, pemainBaru, simpan, type State } from '../src/lib/store.ts';

let isi: Map<string, string>, penuh = false;
beforeEach(() => {
  isi = new Map(); penuh = false;
  (globalThis as any).localStorage = {
    getItem: (k: string) => isi.get(k) ?? null,
    setItem: (k: string, v: string) => { if (penuh) throw new Error('QuotaExceededError'); isi.set(k, v); },
    removeItem: (k: string) => { isi.delete(k); },
  };
});
const profil = (nama: string, kelas = 4) => ({ nama, kelas, mode: 'gabungan' as const, minat: 'game' });
const lama = () => { const { ...S } = baru(); isi.set(KEY, JSON.stringify({ ...S, xp: 120, profil: profil('Aisyah'), gerbang: { 2: { skor: 9, lulus: true } } })); };
const buat = (nama: string) => { const S: State = pemainBaru(); S.profil = profil(nama); assert.ok(jadikanAktif(S)); return S.id!; };

test('kemajuan lama tanpa id dikenali dan tidak hilang saat pemain baru dibuat', () => {
  lama();
  assert.deepEqual(daftarPemain().map((p) => [p.id, p.nama, p.xp, p.aktif]), [[ID_LAMA, 'Aisyah', 120, true]]);
  const id = buat('Umar');
  assert.deepEqual(daftarPemain().map((p) => [p.nama, p.aktif]), [['Umar', true], ['Aisyah', false]]);
  assert.equal(muat().xp, 0); assert.equal(muat().gerbang, undefined, 'data pemain lama tidak terbawa');
  assert.ok(pilihPemain(ID_LAMA));
  assert.equal(muat().xp, 120); assert.equal(muat().gerbang?.[2]?.skor, 9);
  assert.ok(pilihPemain(id)); assert.equal(muat().profil?.nama, 'Umar');
  assert.equal(daftarPemain().length, 2);
});

test('menghapus pemain aktif tidak menyentuh pemain lain', () => {
  lama(); buat('Umar'); hapusAktif();
  assert.deepEqual(daftarPemain().map((p) => [p.nama, p.aktif]), [['Aisyah', false]]);
  assert.equal(muat().profil, null);
  assert.ok(pilihPemain(ID_LAMA)); assert.equal(muat().xp, 120);
});

test('tab lain yang masih memainkan pemain sebelumnya tidak menimpa pemain aktif', () => {
  lama(); const S = muat();
  buat('Umar');
  S.xp = 150; simpan(S);
  assert.equal(muat().profil?.nama, 'Umar');
  assert.ok(pilihPemain(ID_LAMA)); assert.equal(muat().xp, 150);
});

test('bila penyimpanan penuh, tidak ada yang berubah', () => {
  lama(); const sebelum = isi.get(KEY); penuh = true;
  const S = pemainBaru(); S.profil = profil('Umar');
  assert.equal(jadikanAktif(S), false);
  assert.equal(isi.get(KEY), sebelum); assert.equal(isi.get(KEY_LAIN), undefined);
});

test('isi penyimpanan yang rusak tidak membuat halaman awal gagal', () => {
  isi.set(KEY, '{rusak'); isi.set(KEY_LAIN, '[1,2]');
  assert.deepEqual(daftarPemain(), []); assert.equal(pilihPemain('x'), false);
});
