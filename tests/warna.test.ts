import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/app/globals.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
/** Isi CSS tanpa blok @supports. */
function diLuarSupports(s: string) {
  let hasil = '';
  for (let i = 0; i < s.length;) {
    if (!s.startsWith('@supports', i)) { hasil += s[i++]; continue; }
    i = s.indexOf('{', i) + 1;
    for (let d = 1; d > 0 && i < s.length; i++) d += s[i] === '{' ? 1 : s[i] === '}' ? -1 : 0;
  }
  return hasil;
}

test('light-dark() hanya dipakai di dalam @supports, karena di luar itu warnanya hilang setelah dibangun', () => {
  assert.doesNotMatch(diLuarSupports(css), /light-dark\(/);
});
test('setiap warna yang berganti di mode gelap punya cadangan terang', () => {
  const luar = diLuarSupports(css);
  for (const [, nama] of css.matchAll(/(--[\w-]+):light-dark\(/g)) assert.match(luar, new RegExp(nama + ':(?!light-dark)'), nama);
});
