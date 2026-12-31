import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import * as E from '../src/lib/engine.ts';
import * as St from '../src/lib/store.ts';
import { DUNIA } from '../src/lib/awal.ts';
import type { Mode } from '../src/lib/jalur.ts';
import { SEMUA_TEMPAT, TEMPAT, namaTempat } from '../src/lib/tempat.ts';

const pemain = (mode: Mode) => ({ ...St.pemainBaru(), profil: { nama: 'Dina', kelas: 5, mode, minat: '' } });

test('setiap pulau yang sudah jadi punya pasangan benua, tanpa nama kembar', () => {
  assert.equal(TEMPAT.length, E.PULAU_ISI.length);
  const semua = SEMUA_TEMPAT.flatMap((t) => [t.pulau, t.benua]);
  assert.equal(SEMUA_TEMPAT.length, E.NAMA_PULAU.length); assert.equal(new Set(semua).size, 18);
});
test('nama tempat mengikuti jalur: pulau, benua, atau keduanya. Tempat SMA juga', () => {
  assert.deepEqual((['nasional', 'dunia', 'padu'] as Mode[]).map((m) => namaTempat(2, m)), ['Sumatra', 'Afrika', 'Sumatra dan Afrika']);
  assert.deepEqual((['nasional', 'dunia', 'padu'] as Mode[]).map((m) => namaTempat(7, m)), ['Flores', 'Samudra Pasifik', 'Flores dan Samudra Pasifik']);
  assert.equal(namaTempat(10), '');
  assert.equal(St.pulauDi(pemain('dunia'), 4).nama, 'Amerika Selatan');
  assert.equal(St.pulauDi(pemain('dunia'), 4).kelas, 'Kelas 7');
});
test('nama lencana ikut jalurnya, kunci dan banyaknya tidak berubah', () => {
  const S = pemain('dunia');
  assert.equal(St.lencanaDi(S, 'bilangan2').nama, 'Ahli Bilangan Afrika');
  assert.match(St.lencanaDi(S, 'gerbang3').cara, /Amerika Utara$/);
  assert.equal(Object.keys(St.LENCANA).length, 48);
  for (const k of Object.keys(St.LENCANA)) for (const t of TEMPAT) { const l = St.lencanaDi(S, k); assert.ok(!l.nama.includes(t.pulau) && !l.cara.includes(t.pulau), k); }
});
test('semua gambar tempat ada: peta pulau, peta benua, dan pulau di halaman awal', () => {
  const ada = (f: string) => assert.ok(existsSync(new URL('../src/gambar/' + f, import.meta.url)), f);
  SEMUA_TEMPAT.forEach((_, i) => { ada('peta/i' + (i + 1) + '.webp'); ada('peta/b' + (i + 1) + '.webp'); });
  TEMPAT.forEach((t, i) => { ada('peta/i' + (i + 1) + '.webp'); ada('peta/b' + (i + 1) + '.webp'); ada(DUNIA[i].g + '.webp'); ada(DUNIA[i].g + '-k.webp'); assert.equal(DUNIA[i].g, t.pulau.toLowerCase()); });
});
