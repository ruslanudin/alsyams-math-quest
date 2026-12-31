import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { JUMLAH_JADI, PULAU } from '../src/lib/seni.ts';

const baca = (p: string) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const sumber = baca('src/lib/gambarPeta.ts'), css = baca('src/components/Peta3D.module.css');
const berkas = [...sumber.matchAll(/from '@\/(gambar\/peta\/[^']+)'/g)].map((m) => new URL('../src/' + m[1], import.meta.url));

test('setiap pulau di peta punya gambar, dan setiap pulau yang sudah jadi punya jalan dan misi', () => {
  for (const f of berkas) assert.ok(existsSync(f), f.pathname);
  for (let i = 1; i <= PULAU.length; i++) for (const n of i <= JUMLAH_JADI ? ['i' + i, 'b' + i] : ['p' + i]) assert.match(sumber, new RegExp('peta/' + n + '\\.webp'));
  for (let i = 1; i <= JUMLAH_JADI; i++) for (const n of ['u' + i + '-hp', 'u' + i + '-lp', 'm' + i]) assert.match(sumber, new RegExp('peta/' + n + '\\.webp'));
});
test('gambar peta di HP tetap ringan: paling banyak 750 KB untuk semuanya', () => {
  const hp = berkas.filter((f) => !f.pathname.endsWith('-lp.webp')).reduce((n, f) => n + statSync(f).size, 0);
  assert.ok(hp < 750 * 1024, Math.round(hp / 1024) + ' KB');
});
test('letak tombol level sama dengan lingkaran di gambar jalan', () => {
  const peta = baca('src/components/screens/Peta.tsx');
  assert.match(peta, /GESER = \[0, 86, 0, -86\], BARIS = 172/);
  assert.ok(css.includes('430px 688px') && css.includes('900px 688px'), 'satu gambar jalan setinggi empat baris');
});
test('gaya peta tidak memakai light-dark(), yang warnanya hilang setelah dibangun', () => {
  assert.doesNotMatch(css.replace(/\/\*[\s\S]*?\*\//g, ''), /light-dark\(/);
});
