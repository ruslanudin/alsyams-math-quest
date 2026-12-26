/* Uji mesin soal: jalankan `npm test`. Setiap kunci jawaban dihitung ulang dari teks soal. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NODES1B } from '../src/lib/pulau1b.ts';
import * as E from '../src/lib/engine.ts';
import type { Soal } from '../src/lib/engine.ts';

const kataKe: Record<string, number> = {};
for (let i = 0; i <= 100; i++) kataKe[E.kata(i)] = i;

function hitungUlang(q: Soal): number | string {
  const p = q.prompt;
  let m: RegExpMatchArray | null;
  switch (q.kind) {
    case 'count': return (q.visual as { n: number }).n;
    case 'sesudah': m = p.match(/sesudah (\d+)/)!; return +m[1] + 1;
    case 'sebelum': m = p.match(/sebelum (\d+)/)!; return +m[1] - 1;
    case 'kata': m = p.match(/"(.+)"/)!; return kataKe[m[1]];
    case 'balok': { const v = q.visual as { t: number; s: number }; return v.t * 10 + v.s; }
    case 'nilai': { m = p.match(/bilangan (\d+), angka (\d)/)!; return m[1][0] === m[2] ? +m[2] * 10 : +m[2]; }
    case 'besar': case 'kecil': { const [a, b] = q.choices.map((c) => c.v as number); return q.kind === 'besar' ? Math.max(a, b) : Math.min(a, b); }
    case 'tanda': { m = p.match(/(\d+) __ (\d+)/)!; const a = +m[1], b = +m[2]; return a > b ? '>' : a < b ? '<' : '='; }
    case 'tambah': m = p.match(/(\d+) \+ (\d+)/)!; return +m[1] + +m[2];
    case 'kurang': m = p.match(/(\d+) − (\d+)/)!; return +m[1] - +m[2];
    case 'cerita':
      if (q.node === 'n5') { m = p.match(/punya (\d+) .* memberi (\d+)/)!; return +m[1] + +m[2]; }
      m = p.match(/Ada (\d+) .*\. (\d+) /)!; return +m[1] - +m[2];
    case 'pola': { const s = p.split(',').slice(0, 4).map(Number); return s[3] + (s[1] - s[0]); }
  }
  throw new Error('jenis soal tidak dikenal: ' + q.kind);
}

test('kata bilangan Bahasa Indonesia', () => {
  const cek: Record<number, string> = { 0: 'nol', 10: 'sepuluh', 11: 'sebelas', 12: 'dua belas', 19: 'sembilan belas', 20: 'dua puluh', 37: 'tiga puluh tujuh', 70: 'tujuh puluh', 99: 'sembilan puluh sembilan', 100: 'seratus' };
  for (const [n, w] of Object.entries(cek)) assert.equal(E.kata(+n), w);
});

for (const node of E.NODES.filter((n) => n.zona === 'bilangan' && !NODES1B.includes(n))) {
  test('kunci jawaban dan pilihan: ' + node.title, () => {
    for (let i = 0; i < 3000; i++) {
      const q = E.soal(node.id);
      assert.equal(q.answer, hitungUlang(q), q.prompt);
      const vs = q.choices.map((c) => c.v);
      assert.equal(new Set(vs).size, vs.length, 'pilihan ganda kembar: ' + q.prompt);
      assert.equal(vs.filter((v) => v === q.answer).length, 1, 'jawaban harus ada tepat satu: ' + q.prompt);
      assert.ok(vs.every((v) => typeof v !== 'number' || (v >= 0 && Number.isInteger(v))), 'pilihan negatif: ' + q.prompt);
      assert.ok(q.choices.every((c) => c.v === q.answer || c.why), 'pengecoh tanpa penjelasan: ' + q.prompt);
      assert.equal(q.hints.length, 5);
      assert.ok(!/undefined|NaN/.test(q.prompt + q.hints.join('')), q.prompt);
      if (typeof q.answer === 'number') assert.ok(q.answer <= 100, 'di luar fase A: ' + q.prompt);
      if (node.id === 'n5' || node.id === 'n1') assert.ok((q.answer as number) <= 20);
      // Petunjuk 1 sampai 4 tidak menyebut jawaban akhir sebagai hasil
      const ans = String(q.answer).replace(/[<>=]/, '\\$&');
      for (let k = 0; k < 4; k++) assert.ok(!new RegExp('(=|jadi|adalah|sampai di|menjadi)\\s*' + ans + '(\\D|$)').test(q.hints[k]), 'petunjuk ' + (k + 1) + ' membocorkan: ' + q.prompt + ' | ' + q.hints[k]);
    }
  });
}

test('tes penempatan adaptif', () => {
  const sim = (kelas: number, fn: (l: number) => boolean) => { const t = E.tesBaru(kelas); while (!t.selesai) E.tesJawab(t, fn(t.level)); return { t, h: E.tesHasil(t) }; };
  assert.equal(sim(1, () => true).h.mulai, 6); // paling banyak 10 soal: lima level lulus
  const salah = sim(1, () => false);
  assert.equal(salah.h.mulai, 1); assert.equal(salah.t.n, 3);
  assert.equal(sim(2, (l) => l <= 3).h.mulai, 4);
  assert.equal(sim(1, (l) => l <= 4).h.mulai, 5);
});

test('bintang dan XP', () => {
  const mk = (benar: number, ptj: number[] = []) => Array.from({ length: 5 }, (_, i) => ({ pertamaBenar: i < benar, petunjuk: ptj[i] || 0, selesai: true }));
  assert.equal(E.bintang(mk(5)), 3);
  assert.equal(E.bintang(mk(4)), 3);
  assert.equal(E.bintang(mk(3)), 1);
  assert.equal(E.bintang(mk(5, [4])), 2);
  assert.equal(E.xpSoal({ pertamaBenar: true, petunjuk: 2, selesai: true }), 10);
  assert.equal(E.xpSoal({ pertamaBenar: true, petunjuk: 3, selesai: true }), 5);
  assert.equal(E.xpSoal({ pertamaBenar: false, petunjuk: 0, selesai: true }), 5);
});

test('misi Warung Mini: total, kembalian, terlaris', () => {
  for (let i = 0; i < 2000; i++) {
    const harga: E.Harga = {};
    for (const b of E.BARANG) harga[b.id] = b.harga[Math.floor(Math.random() * 3)];
    const d = E.pembeliHari(harga);
    for (const p of d.daftar) {
      const tot = p.items.reduce((s, it) => s + harga[it.id] * it.n, 0);
      assert.equal(p.total, tot); assert.equal(p.kembali, p.bayar - tot);
      assert.ok(p.kembali > 0 && p.total <= 20);
      const pt = E.petunjukTotal(p, harga); assert.equal(pt.a + pt.b, p.total);
    }
    const max = Math.max(...Object.values(d.hitung));
    assert.equal(d.hitung[d.terlaris], max);
    assert.equal(Object.values(d.hitung).filter((v) => v === max).length, 1);
  }
});
