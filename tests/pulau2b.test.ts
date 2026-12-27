/* Uji level lanjutan Pulau 2: setiap kunci dihitung ulang dari kalimat dan gambarnya, tanpa memakai kunci dari mesin. */
import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/lib/engine.ts';
import * as G from '../src/lib/gfx.ts';
import type { NodeId, Soal } from '../src/lib/engine.ts';
import { HURUF, ISI, LIPAT, NODES2B, SUMBU, type VisualP2b } from '../src/lib/pulau2b.ts';

type V<T extends VisualP2b['type']> = Extract<VisualP2b, { type: T }>;
const ang = (s: string) => (s.replace(/(\d)\.(?=\d{3})/g, '$1').match(/\d+/g) ?? []).map(Number);
const BASIS: [string, number][] = [['puluhan', 10], ['ratusan', 100], ['ribuan', 1000]];
const basis = (p: string) => BASIS.find(([k]) => p.includes(k))![1];
/** Pembulatan dengan mencari kelipatan terdekat satu per satu; kalau jaraknya sama, ambil yang lebih besar. */
const dekat = (n: number, b: number) => { let t = 0; for (let k = 0; k <= n + b; k += b) if (Math.abs(k - n) <= Math.abs(t - n)) t = k; return t; };
/** Cerminkan titik sudut terhadap garis, lalu cocokkan dengan titik sudut asli. */
const cocok = (P: number[][], [sudut, geser]: [number, number]) => {
  const a = (sudut * Math.PI) / 180, d = [Math.sin(a), -Math.cos(a)], n = [-d[1], d[0]];
  return P.every(([x, y]) => { const j = x * n[0] + y * n[1] - geser, q = [x - 2 * j * n[0], y - 2 * j * n[1]]; return P.some((z) => Math.hypot(z[0] - q[0], z[1] - q[1]) < 0.01); });
};
function hitungUlang(q: Soal): number | string {
  const p = q.prompt, a = ang(p), v = q.visual;
  switch (q.kind) {
    case 'bulatkan': return dekat(a[0], basis(p));
    case 'mungkinAsal': { const c = q.choices.filter((x) => dekat(x.v as number, basis(p)) === a[0]); assert.equal(c.length, 1, p); return c[0].v; }
    case 'taksirTambah': return dekat(a[0], 100) + dekat(a[1], 100);
    case 'taksirKali': return dekat(a[0], 10) * a[1];
    case 'sisaBagi': { let s = a[0]; while (s >= a[1]) s -= a[1]; return s; }
    case 'tulisSisa': { let s = a[0], h = 0; while (s >= a[1]) { s -= a[1]; h++; } return h + ' sisa ' + s; }
    case 'keAtas': { let w = 0; while (w * a[0] < a[1]) w++; return w; }
    case 'keBawah': { let w = 0; while ((w + 1) * a[0] <= a[1]) w++; return w; }
    case 'genapkan': return a[1] - a[0];
    case 'hampirRatus': return p.includes('+') ? a[0] + a[1] : a[0] - a[1];
    case 'urutKali': return a[0] * a[1] * a[2];
    case 'pecahKali': return (a[0] * a[1] - a[2] * a[3]) / a[4];
    case 'kaliBelasan': return a[0] * a[1];
    case 'habisMana': { const c = q.choices.filter((x) => (x.v as number) % a[0] === 0); assert.equal(c.length, 1, p); return c[0].v; }
    case 'apakahHabis': return a[0] % a[1] === 0 ? 'ya' : 'tidak';
    case 'angkaHilang': {
      const isi = (d: number) => Number(p.match(/Bilangan ([\d.□]+)/)![1].replace('.', '').replace('□', String(d))), c = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => (p.includes('dibagi 100') ? isi(d) % 100 === 0 : isi(d) % 5 === 0 && isi(d) % 2 === (p.includes('ganjil') ? 1 : 0)));
      assert.equal(c.length, 1, p); return c[0];
    }
    case 'ganjilGenapHasil': {
      const [, x, op, y] = p.match(/^(\w+) (\S) (\w+),/)!, S = new Set<number>(), jenis = (k: string) => (k.toLowerCase() === 'ganjil' ? 1 : 0);
      for (let m = 0; m < 20; m++) for (let n = 0; n < 20; n++) if (m % 2 === jenis(x) && n % 2 === jenis(y)) S.add(Math.abs(op === '+' ? m + n : op === '−' ? m - n : m * n) % 2);
      return S.size > 1 ? 'kadang' : S.has(1) ? 'ganjil' : 'genap';
    }
    case 'bagianDari': return (a[2] / a[1]) * a[0];
    case 'bagiRoti': return a[0] + '/' + a[1];
    case 'cariUtuh': return a[1] * a[2];
    case 'bacaUkur': { const g = v as V<'gelasUkur'>; assert.ok(g.ml % g.step === 0 && g.ml < g.maks && g.label % g.step === 0 && g.maks % g.label === 0); return g.ml; }
    case 'mlKeLiter': return a[0] / 1000;
    case 'literKeMl': return a[0] * 1000 + (a[1] ?? 0);
    case 'kiraIsi': return ISI.find(([b]) => p.includes(b + ' '))![1];
    case 'berapaGelas': return (a[0] * 1000) / a[1];
    case 'sisaCair': return a[0] * 1000 - a[1] * a[2];
    case 'banyakSumbu': { const s = (v as V<'lipat'>).s; let n = 0; for (let k = 0; k < 180; k++) if (cocok(LIPAT[s], [k, 0])) n++; return n; }
    case 'garisTepat': { const c = q.choices.filter((x) => { const g = x.gambar as V<'lipat'>; return cocok(LIPAT[g.s], g.garis!); }); assert.equal(c.length, 1, p); return c[0].v; }
    case 'hurufSumbu': { const t = p.includes('tegak'), c = q.choices.filter((x) => (t ? 'AMTUVWYHIOX' : 'BCDEKHIOX').includes(String(x.v))); assert.equal(c.length, 1, p); return c[0].v; }
  }
  throw new Error('jenis soal tidak dikenal: ' + q.kind);
}

for (const node of NODES2B) test('kunci, pilihan, petunjuk, dan gambar: ' + node.title, () => {
  const jenis = new Set<string>();
  for (let i = 0; i < 2500; i++) {
    const q = E.soal(node.id), vs = q.choices.map((c) => c.v);
    jenis.add(q.kind);
    assert.equal(q.node, node.id);
    assert.equal(q.answer, hitungUlang(q), q.prompt);
    assert.equal(new Set(vs).size, vs.length, 'pilihan kembar: ' + q.prompt);
    assert.equal(new Set(q.choices.map((c) => c.label)).size, vs.length, 'label kembar: ' + q.prompt);
    assert.equal(vs.filter((x) => x === q.answer).length, 1, q.prompt);
    assert.ok(vs.length >= 2 && vs.length <= 4);
    if (!['apakahHabis', 'ganjilGenapHasil'].includes(q.kind)) assert.equal(vs.length, 4, 'pilihan kurang: ' + q.prompt);
    assert.ok(vs.every((x) => typeof x !== 'number' || (x >= 0 && Number.isInteger(x))), q.prompt);
    assert.ok(q.choices.every((c) => (c.v === q.answer) === (c.why === null)), 'penjelasan pengecoh: ' + q.prompt);
    assert.equal(q.hints.length, 5);
    const semua = q.prompt + (q.say ?? '') + q.hints.join('') + q.choices.map((c) => c.label + (c.why ?? '')).join('');
    assert.ok(!/undefined|NaN|\[object|[—–]/.test(semua), semua.slice(0, 300));
    const ans = q.choices.find((c) => c.v === q.answer)!.label;
    for (let k = 0; k < 4; k++) {
      if (typeof q.answer === 'number') assert.ok(!new RegExp('(=|jadi|adalah|sampai di|menjadi|yaitu)\\s*' + ans.replace(/\./g, '\\.') + '(\\D|$)').test(q.hints[k]), 'petunjuk ' + (k + 1) + ' membocorkan: ' + q.prompt + ' | ' + q.hints[k]);
      else if (!q.prompt.toLowerCase().includes(ans.toLowerCase()) && !['ganjilGenapHasil', 'hurufSumbu'].includes(q.kind)) assert.ok(!q.hints[k].toLowerCase().includes(ans.toLowerCase()), 'petunjuk ' + (k + 1) + ' menyebut "' + ans + '": ' + q.prompt + ' | ' + q.hints[k]);
    }
    // Pecahan pada pilihan tidak boleh ada yang senilai.
    if (q.kind === 'bagiRoti') { const n = vs.map((x) => { const [m, d] = String(x).split('/').map(Number); return m / d; }); assert.equal(new Set(n.map((x) => x.toFixed(6))).size, n.length, q.prompt + vs); }
    assert.ok(q.hintVisual);
    for (const g of [q.visual, q.hintVisual, ...q.choices.map((c) => c.gambar)]) if (g) { const s = G.visual(g); assert.ok(s.startsWith('<svg') && s.endsWith('</svg>') && !/undefined|NaN|Infinity/.test(s), 'gambar rusak ' + g.type); assert.ok(Number(s.match(/width="([\d.]+)"/)![1]) <= 400, 'gambar terlalu lebar ' + g.type + ': ' + q.prompt); }
  }
  assert.ok(jenis.size >= 3, 'variasi terlalu sedikit di ' + node.id);
});

test('gambar menghitung dengan benar: sisa, bagian, kelipatan, dan petak terisi', () => {
  const n = (s: string, c: string) => s.split(c).length - 1;
  for (const [a, k] of [[17, 5], [23, 4], [44, 7]]) { const s = G.visual({ type: 'bagiSisa', n: a, k }); assert.equal(n(s, '<circle'), a); assert.equal(n(s, 'r="6.5" fill="var(--coral)"'), a % k); assert.equal(n(G.visual({ type: 'larikSisa', n: a, k }), '<circle'), a); }
  const b = G.visual({ type: 'bagianDari', n: 20, d: 4, ambil: 3 }); assert.equal(n(b, '#ff9a1a'), 15); assert.equal(n(b, '#1ca3cc'), 5);
  assert.equal(n(G.visual({ type: 'seratus', isi: 37 }), 'fill="#1ca3cc"'), 37); assert.equal(n(G.visual({ type: 'seratus', kelipatan: 25 }), 'fill="#ffc21a"'), 4);
  assert.equal(n(G.visual({ type: 'bagiRoti', p: 3, a: 4 }), '#ff9a1a'), 3);
});

test('daftar sumbu simetri lengkap, dan setiap huruf hanya masuk satu kelompok', () => {
  for (const s of Object.keys(LIPAT) as (keyof typeof LIPAT)[]) { const k: number[] = []; for (let i = 0; i < 180; i++) if (cocok(LIPAT[s], [i, 0])) k.push(i); assert.deepEqual(k, SUMBU[s], s); }
  const h = Object.values(HURUF).flat(); assert.equal(new Set(h).size, h.length);
});

test('level lanjutan Pulau 2 semuanya pilihan Jalur Dunia dan tidak menggeser uji awal', () => {
  for (const n of NODES2B) { assert.ok(E.NODE[n.id].bonus); for (const el of ['bilangan', 'ukur', 'geo'] as const) assert.ok(!E.tangga(el).includes(n.id as NodeId)); }
});
