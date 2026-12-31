import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import * as A from '../src/lib/awal.ts';
import * as E from '../src/lib/engine.ts';
import { POLA } from '../src/lib/pola.ts';
import { FASE } from '../src/lib/kurikulum.ts';
import { JUMLAH_JADI, JUMLAH_LEVEL } from '../src/lib/seni.ts';
import { tantangan } from '../src/lib/gabungan.ts';
import { PILIH_JALUR } from '../src/lib/jalur.ts';
import { baru, ruteZona, type State } from '../src/lib/store.ts';
import { SIAGA } from '../src/lib/siaga.ts';

const kunci = (k: number) => A.SOAL_AWAL[k].jawab.filter((j) => !j.alasan).map((j) => j.t);

test('setiap kelas 1 sampai 9 punya satu soal di pulaunya, dengan tepat satu jawaban benar', () => {
  assert.deepEqual(Object.keys(A.SOAL_AWAL).map(Number), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  for (const [k, q] of Object.entries(A.SOAL_AWAL)) {
    assert.equal(q.pulau, E.pulauKelas(Number(k)), 'pulau kelas ' + k);
    assert.equal(kunci(Number(k)).length, 1, 'kunci kelas ' + k);
    assert.equal(new Set(q.jawab.map((j) => j.t)).size, 3, 'pilihan kembar kelas ' + k);
  }
});
test('kunci soal halaman awal benar kalau dihitung ulang', () => {
  const hitung: Record<number, string> = { 1: String(5 + 3), 2: String(2 * 10 + 4), 3: String(3 * 5), 4: String(15 / 3), 5: '{3/4}', 6: '2 : 1', 7: String(-2 + 5), 8: String(6 / 2 + 1), 9: String(Math.hypot(3, 4)) };
  assert.equal(1 / 2 + 1 / 4, 3 / 4); assert.equal((1 / 2) / (1 / 4), 2);
  for (const k of Object.keys(hitung)) assert.deepEqual(kunci(Number(k)), [hitung[Number(k)]], 'kelas ' + k);
});
test('contoh Detektif Kesalahan sesuai dengan jebakan di aplikasi', () => {
  assert.equal(A.JUMLAH_JEBAKAN, POLA.length);
  for (const k of A.KASUS) assert.ok(POLA.some((p) => p.nama === k.nama), k.nama);
});
test('ruas kurikulum menutup sembilan pulau dan cocok dengan peta kurikulum', () => {
  for (const R of [A.RUAS_MERDEKA, A.RUAS_GABUNGAN, A.RUAS_DUNIA]) {
    let di = 1;
    for (const [nama, mulai, n] of R) { assert.equal(mulai, di, nama); di += n; }
    assert.equal(di, 10);
  }
  for (let p = 1; p <= JUMLAH_JADI; p++) {
    assert.equal(A.RUAS_MERDEKA.find(([, a, n]) => p >= a && p < a + n)![0], 'Fase ' + FASE[p]);
    assert.equal(A.RUAS_DUNIA.find(([, a, n]) => p >= a && p < a + n)![0], '+' + E.zonaPulau(p).reduce((n, z) => n + z.bonus.length, 0) + ' topik');
  }
  for (let p = 1; p <= JUMLAH_JADI; p++) assert.equal(A.RUAS_GABUNGAN[p - 1][0], '+' + E.zonaPulau(p).reduce((n, z) => n + tantangan(z).length, 0) + ' tantangan');
  assert.equal(A.JUMLAH_TANTANGAN, E.ZONA.reduce((n, z) => n + tantangan(z).length, 0));
  assert.equal(A.JUMLAH_TAMBAHAN, E.NODES.filter((n) => n.bonus).length);
  assert.equal(A.DUNIA.length, JUMLAH_JADI);
});
test('banyak level di kartu ketiga jalur sama dengan isi rutenya, dan ketiganya tampil di halaman awal', () => {
  const isi = (mode: string) => { const S = { ...baru(), profil: { nama: 'Dina', kelas: 1, mode, minat: 'game' } } as State; return E.ZONA.reduce((n, z) => n + ruteZona(S, z).length, 0); };
  const sekolah = JUMLAH_LEVEL - A.JUMLAH_TAMBAHAN;
  assert.deepEqual(PILIH_JALUR.map(([m]) => isi(m)), [sekolah, JUMLAH_LEVEL, sekolah + A.JUMLAH_TANTANGAN]);
  const tsx = readFileSync(new URL('../src/components/Landing.tsx', import.meta.url), 'utf8');
  assert.match(tsx, /PILIH_JALUR\.map/); assert.match(tsx, /namaTempat\(i \+ 1, jalur\)/);
});
test('gambar yang dipakai halaman awal ada, dan gaya halaman awal memakai light-dark() hanya di dalam @supports', () => {
  const tsx = readFileSync(new URL('../src/components/Landing.tsx', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/components/Landing.module.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [, f] of tsx.matchAll(/@\/gambar\/([\w-]+\.webp)/g)) assert.ok(existsSync(new URL('../src/gambar/' + f, import.meta.url)), f);
  assert.doesNotMatch(css.replace(/@supports[^{]*\{[^{}]*\{[^{}]*\}\}/g, ''), /light-dark\(/);
  for (const [, k] of tsx.matchAll(/\bs\.(\w+)/g)) assert.match(css, new RegExp('\\.' + k + '(?![\\w-])'), 'gaya .' + k);
});
test('gambar pulau tidak menutupi tombol kelas di HP', () => {
  const css = readFileSync(new URL('../src/components/Landing.module.css', import.meta.url), 'utf8');
  assert.match(css, /\n\.pulau\{[^}]*pointer-events:none/);
  assert.match(css, /\n\.pilih\{[^}]*position:relative;z-index:1/);
});
test('ketukan sebelum halaman siap dijalankan sekali, urut, dan berhenti dicatat setelahnya', async () => {
  const pasang: Record<string, (e: unknown) => void> = {}, klik: string[] = [];
  const tombol = (n: string, ada = true) => ({ isConnected: ada, setAttribute() {}, removeAttribute() {}, click() { klik.push(n); } });
  const w: Record<string, unknown> = { addEventListener() {} };
  new Function('window', 'document', 'sessionStorage', SIAGA)(w, { addEventListener: (n: string, f: (e: unknown) => void) => { pasang[n] = f; }, documentElement: tombol('html') }, { removeItem() {} });
  const ketuk = (b: object | null) => pasang.click({ target: { closest: () => b } });
  const a = tombol('a'), b = tombol('b'), hilang = tombol('hilang', false);
  [a, b, a, hilang, null].forEach(ketuk);
  (w.amqSiap as () => void)();
  ketuk(b);
  await new Promise((ya) => setTimeout(ya, 10));
  assert.deepEqual(klik, ['b', 'a']);
});
test('tidak ada pola yang mematikan permainan di iPhone lama (lookbehind baru ada di iOS 16.4)', () => {
  for (const f of readdirSync(new URL('../src/lib/', import.meta.url))) assert.doesNotMatch(readFileSync(new URL('../src/lib/' + f, import.meta.url), 'utf8'), /\(\?<[!=]/, f);
});
