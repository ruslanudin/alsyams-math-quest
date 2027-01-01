import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ID_LAMA, KEY, bacaPemain, buangPemain, daftarPemain, jadikanAktif, pilihPemain } from '../src/lib/kunci.ts';
import { baru, muat, pemainBaru, simpan, type State } from '../src/lib/store.ts';
import { ISI_TANDA, KEPALA, RUMAH_BARU, RUMAH_LAMA, alamatSitus } from '../src/lib/alamat.ts';
import { bacaSandi, sandikan, sebutKemajuan, terimaPindahan, tujuanPindah } from '../src/lib/pindah.ts';

/** Dua alamat dengan simpanan sendiri-sendiri, seperti di browser. */
const G = globalThis as any;
let simpanan: Record<string, Map<string, string>>, nyala: string | null, ditanya: string[];
function buka(url: string, dari = '') {
  const u = new URL(url), M = (simpanan[u.hostname] ??= new Map());
  G.location = { hostname: u.hostname, pathname: u.pathname, search: u.search, hash: u.hash };
  G.localStorage = { getItem: (k: string) => M.get(k) ?? null, setItem: (k: string, v: string) => { M.set(k, v); }, removeItem: (k: string) => { M.delete(k); } };
  G.document = { referrer: dari };
  G.history = { replaceState: (_: unknown, __: string, a: string) => { const n = new URL(a, url); G.location.search = n.search; G.location.hash = n.hash; } };
}
const LAMA = 'https://' + RUMAH_LAMA + '/', BARU = 'https://' + RUMAH_BARU + '/';
beforeEach(() => {
  simpanan = {}; nyala = ISI_TANDA + '\n'; ditanya = [];
  G.fetch = async (a: string) => { assert.equal(a, 'https://' + RUMAH_BARU + '/alamat.txt'); if (nyala === null) throw new TypeError('gagal'); return new Response(nyala); };
});
const tambah = (nama: string, xp: number) => { const S: State = pemainBaru(); S.profil = { nama, kelas: 4, mode: 'dunia', minat: 'game' }; S.xp = xp; S.nodes = { n1: { bintang: 3, tes: false, main: 2 } }; assert.ok(jadikanAktif(S)); simpan(S); return S.id!; };
const antar = async (jawab = true, url = LAMA) => { buka(url); const t = await tujuanPindah(); assert.ok(t); buka(t, LAMA); return terimaPindahan((p) => { ditanya.push(p); return jawab; }); };
const isi = () => daftarPemain().map((p) => [p.nama, p.xp, p.aktif]);

test('semua pemain pindah utuh, termasuk pemain lama tanpa id dan yang sedang aktif', async () => {
  buka(LAMA); localStorage.setItem(KEY, JSON.stringify({ ...baru(), xp: 120, profil: { nama: 'Aisyah', kelas: 2, mode: 'nasional', minat: 'hewan' }, kampung: { nama: 'Kampung Ceria 🌴' } }));
  const id = tambah('Umar', 45), asli = JSON.stringify([bacaPemain(ID_LAMA), bacaPemain(id)]);
  assert.deepEqual((await antar()).sort(), ['Aisyah', 'Umar']);
  assert.deepEqual(isi(), [['Umar', 45, true], ['Aisyah', 120, false]]);
  assert.equal(JSON.stringify([bacaPemain(ID_LAMA), bacaPemain(id)]), asli); assert.equal(muat().nodes.n1?.bintang, 3);
  assert.equal(location.hash, '', 'muatannya dihapus dari alamat'); assert.deepEqual(ditanya, []);
  buka(LAMA); assert.equal(daftarPemain().length, 2, 'data di alamat lama tidak dihapus');
});

test('membuka alamat lama lagi tidak menimpa kemajuan baru dan tidak menghidupkan pemain yang dihapus', async () => {
  buka(LAMA); const a = tambah('Umar', 45), b = tambah('Zahra', 10);
  await antar();
  assert.ok(pilihPemain(a)); const S = muat(); S.xp = 300; simpan(S); buangPemain(b);
  assert.deepEqual(await antar(), []); assert.deepEqual(isi(), [['Umar', 300, true]]);
});

test('kemajuan yang bertambah di alamat lama saat tanpa internet ikut menyusul', async () => {
  buka(LAMA); tambah('Umar', 45); await antar();
  buka(LAMA); const S = muat(); S.xp = 60; await new Promise((r) => setTimeout(r, 5)); simpan(S);
  assert.deepEqual(await antar(), ['Umar']); assert.deepEqual(isi(), [['Umar', 60, true]]);
});

test('pemain yang sudah ada di alamat baru tetap aktif', async () => {
  buka(BARU); tambah('Baru', 5); buka(LAMA); tambah('Umar', 45);
  await antar(); assert.deepEqual(isi(), [['Baru', 5, true], ['Umar', 45, false]]);
});

test('kode undangan, surat, dan tantangan ikut terbawa', async () => {
  buka(LAMA); localStorage.setItem('alsyams-math-quest-kode', 'KAPTEN2027');
  await antar(true, LAMA + '?surat=3'); assert.equal(localStorage.getItem('alsyams-math-quest-kode'), 'KAPTEN2027'); assert.equal(location.search, '?surat=3');
  buka(LAMA + '?teka=20270101-4'); localStorage.removeItem('alsyams-math-quest-kode');
  assert.equal(await tujuanPindah(), BARU + '?teka=20270101-4', 'pengunjung tanpa kemajuan diantar tanpa muatan');
});

test('alamat lama diam selama alamat baru belum menyala, masih halaman parkir, atau sedang masuk akun', async () => {
  for (const n of [null, '<html>Domain ini diparkir</html>']) { nyala = n; buka(LAMA); assert.equal(await tujuanPindah(), null); }
  nyala = ISI_TANDA;
  for (const u of ['?akun=google&code=abc', '?code=abc', '#access_token=x']) { buka(LAMA + u); assert.equal(await tujuanPindah(), null); }
  for (const h of [BARU, 'https://alsyams-math-quest-git-coba.vercel.app/', 'http://localhost:3000/']) { buka(h); assert.equal(await tujuanPindah(), null); }
});

test('tautan yang tidak datang dari alamat lama ditanyakan dulu, dan isi yang rusak ditolak', async () => {
  const x = { v: 1 as const, aktif: 'p1', pemain: [{ ...baru(), id: 'p1', profil: { nama: 'Tamu', kelas: 3, mode: 'dunia' as const, minat: 'game' } }] };
  const t = BARU + KEPALA + await sandikan(x);
  buka(t, 'https://lain.test/'); assert.deepEqual(await terimaPindahan((p) => { ditanya.push(p); return false; }), []); assert.equal(daftarPemain().length, 0); assert.match(ditanya[0], /Tamu/);
  buka(t); assert.deepEqual(await terimaPindahan(() => true), ['Tamu']);
  for (const r of ['', 'g', 'gabc', 'pabc', 'x123', 'p' + btoa('{"v":2}'), 'p' + btoa('null')]) assert.equal(await bacaSandi(r), null, r);
  assert.equal((await bacaSandi('p' + btoa(JSON.stringify({ v: 1, aktif: null, pemain: [null, { id: '<b>', profil: { nama: 'a', kelas: 1 } }, { id: 'ok', profil: { nama: 5 } }] }))))!.pemain.length, 0);
});

test('pesan pindah tetap rapi untuk pemain tanpa nama', () => {
  for (const [n, k] of [[['Umar'], 'Kemajuan Umar'], [['Umar', 'Aisyah'], 'Kemajuan Umar dan Aisyah'], [['Umar', 'Aisyah', 'Zahra'], 'Kemajuan Umar, Aisyah, dan Zahra'], [[''], 'Kemajuanmu'], [['Umar', ' ', 'Zahra'], 'Kemajuan 3 pemain']] as [string[], string][]) assert.equal(sebutKemajuan(n), k);
});

test('browser tanpa pemadatan tetap bisa memindahkan', async () => {
  const C = G.CompressionStream; buka(LAMA); tambah('Umar', 45);
  try { delete G.CompressionStream; assert.deepEqual(await antar(), ['Umar']); } finally { G.CompressionStream = C; }
});

test('tautan keluarga dan berkas tanda memakai alamat yang benar', () => {
  buka(LAMA); assert.equal(alamatSitus(), LAMA.slice(0, -1)); buka(BARU); assert.equal(alamatSitus(), BARU.slice(0, -1));
  buka('https://contoh.vercel.app/'); assert.equal(alamatSitus(), LAMA.slice(0, -1));
  assert.equal(readFileSync(new URL('../public/alamat.txt', import.meta.url), 'utf8').trim(), ISI_TANDA);
});
