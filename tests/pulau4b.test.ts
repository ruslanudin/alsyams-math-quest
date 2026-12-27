/* Uji level lanjutan Lembah Bilangan Bulat: setiap kunci dihitung ulang dari kalimatnya, tanpa memakai kunci dari mesin. */
import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/lib/engine.ts';
import * as G from '../src/lib/gfx.ts';
import type { NodeId, Soal } from '../src/lib/engine.ts';
import { NODES4B, type VisualP4b } from '../src/lib/pulau4b.ts';

type V<T extends VisualP4b['type']> = Extract<VisualP4b, { type: T }>;
/** Pecahan tepat: pembilang dan penyebut bulat. */
type P = [number, number];
const fpb = (a: number, b: number): number => (b ? fpb(b, a % b) : Math.abs(a));
const baca = (s: string): P => {
  const m = s.trim().match(/^(?:(\d+) )?(\d[\d.]*)(?:,(\d+))?(?:\/(\d+))?$/); assert.ok(m, 'bukan bilangan: ' + s);
  const b = +m![2].replace(/\./g, ''); if (m![4]) return [+(m![1] ?? 0) * +m![4] + b, +m![4]];
  const p = 10 ** (m![3]?.length ?? 0); return [b * p + +(m![3] ?? 0), p];
};
const sama = (a: P, b: P) => a[0] * b[1] === b[0] * a[1];
const hit = (a: P, op: string, b: P): P => op === '+' ? [a[0] * b[1] + b[0] * a[1], a[1] * b[1]] : op === '−' ? [a[0] * b[1] - b[0] * a[1], a[1] * b[1]] : op === '×' ? [a[0] * b[0], a[1] * b[1]] : [a[0] * b[1], a[1] * b[0]];
const pec = ([n, d]: P): string => { const g = fpb(n, d), a = n / g, b = d / g; return b === 1 ? String(a) : (a > b ? Math.floor(a / b) + ' ' : '') + (a % b) + '/' + b; };
const des = ([n, d]: P): string => {
  let u = Math.floor(n / d), r = n % d, t = ''; while (r) { r *= 10; t += Math.floor(r / d); r %= d; assert.ok(t.length < 8); }
  return String(u).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (t ? ',' + t : '');
};
const BIL = String.raw`(?:\d+ )?\d+(?:\.\d{3})*(?:,\d+|\/\d+)?`;
const semua = (s: string) => (s.match(new RegExp(BIL, 'g')) ?? []).map(baca);
const int = (p: P) => { assert.equal(p[0] % p[1], 0, String(p)); return p[0] / p[1]; };
const satu = (q: Soal, f: (v: string) => boolean) => { const c = q.choices.filter((x) => f(String(x.v))); assert.equal(c.length, 1, q.prompt + ' ' + q.choices.map((x) => x.v)); return c[0].v; };
/** Hitung kalimat hitung dengan mendahulukan × dan :. */
const kalimat = (s: string): P => {
  const t = s.replace(/ = \?$/, '').split(/ ([+−×:]) /); let v = [baca(t[0])], o: string[] = [];
  for (let i = 1; i < t.length; i += 2) if ('×:'.includes(t[i])) v.push(hit(v.pop()!, t[i], baca(t[i + 1]))); else { o.push(t[i]); v.push(baca(t[i + 1])); }
  return v.slice(1).reduce((x, y, i) => hit(x, o[i], y), v[0]);
};
/** Segitiga bisa digambar kalau titik ketiganya punya tinggi di atas alas (rumus Heron, dikali 16). */
const heron = (s: number[]) => { const [a, b, c] = s; return (a + b + c) * (-a + b + c) * (a - b + c) * (a + b - c); };
/** Bangun dari koordinat: gambar langkahnya, lalu ukur sisi dan sudutnya. */
function bangun(p: number, sA: number, t: number, sB: number, u: number): string {
  const r = Math.PI / 180, A = [0, 0], B = [p, 0], D = [t * Math.cos(sA * r), t * Math.sin(sA * r)], C = [p + u * Math.cos((180 - sB) * r), u * Math.sin((180 - sB) * r)];
  const J = (x: number[], y: number[]) => Math.hypot(x[0] - y[0], x[1] - y[1]), sj = (a: number[], b: number[], c: number[], d: number[]) => Math.abs((b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0])) < 1e-6;
  const s = [J(A, B), J(B, C), J(C, D), J(D, A)], samaSisi = s.every((x) => Math.abs(x - s[0]) < 1e-6), jajar = sj(A, D, B, C) && sj(A, B, D, C), siku = Math.abs(D[0]) < 1e-6 && jajar;
  assert.ok(sj(A, D, B, C) || sj(A, B, D, C));
  return jajar ? (siku ? (samaSisi ? 'Persegi' : 'Persegi panjang') : samaSisi ? 'Belah ketupat' : 'Jajar genjang') : 'Trapesium';
}
const CARA: Record<string, string> = { 'ketiga sisi': 'Penggaris dan jangka', 'dua sudut di ujungnya': 'Penggaris dan busur derajat', 'benar-benar sejajar': 'Jaraknya sama di dua tempat yang berjauhan', 'tegak lurus': '90°', 'sama sisi 6 cm': '6 cm', 'Langkah pertama': 'Menggambar garis 7 cm dengan penggaris' };

function hitungUlang(q: Soal): number | string {
  const p = q.prompt, D = semua(p);
  switch (q.kind) {
    case 'taksirCampur': { const s = hit(D[0], '+', D[1]), x = s[0] / s[1], n = Math.round(x); assert.ok(Math.abs(x - n) < 0.46); return n; }
    case 'tambahCampur': case 'kurangCampur': case 'kaliPec2': case 'bagiPec2': return pec(kalimat(p));
    case 'tambahCampurCerita': return pec(hit(D[0], '+', D[1]));
    case 'kurangCampurCerita': return pec(hit(D[0], '−', D[1]));
    case 'bagianDariBagian': return pec(hit(D[0], '×', D[1]));
    case 'muatBerapa': case 'berapaWadah': return int(hit(D[0], ':', D[1]));
    case 'besarHasil': { const [, a, op, b] = p.match(/, (\S+) ([×:]) (\S+) itu/)!, x = baca(a), h = hit(x, op, baca(b)), s = h[0] * x[1] - x[0] * h[1]; return s > 0 ? 'besar' : s < 0 ? 'kecil' : 'sama'; }
    case 'kaliDes2': case 'bagiDes2': return des(kalimat(p));
    case 'pakaiFakta': { const [, f, s] = p.match(/^Diketahui (.+)\. Berapa (.+)\?$/)!, [ki, ka] = f.split(' = '); assert.ok(sama(kalimat(ki), baca(ka))); return des(kalimat(s)); }
    case 'luasDes': return des(hit(D[0], '×', D[1]));
    case 'pasanganKali': case 'hampirSeratus': case 'faktorSama': case 'bagiCerdas': return int(kalimat(p));
    case 'samaDengan': { const t = kalimat(p.match(/dengan (\d+ × \d+)/)![1]); const v = satu(q, (x) => sama(kalimat(x), t)); assert.equal(+String(v).split(' ')[0] % 10, 0); return v; }
    case 'sisiBisa': case 'sisiTakBisa': return satu(q, (x) => heron(x.split('-').map(Number)) > 0 === (q.kind === 'sisiBisa'));
    case 'jadiBangun': { const a = (p.match(/\d+/g) ?? []).map(Number); assert.equal(a.length, 5); return bangun(a[0], a[1], a[2], a[3], a[4]); }
    case 'busurJangka': { const [ab, ra, rb] = (p.match(/\d+/g) ?? []).map(Number), g = q.hintVisual as V<'busurPotong'>; assert.deepEqual([g.ab, g.ra, g.rb], [ab, ra, rb]); assert.ok(heron([ab, ra, rb]) > 0); return p.includes('panjang AC') ? ra : rb; }
    case 'caraGambar': return CARA[Object.keys(CARA).find((k) => p.includes(k))!];
  }
  throw new Error('jenis soal tidak dikenal: ' + q.kind);
}

for (const node of NODES4B) test('kunci, pilihan, petunjuk, dan gambar: ' + node.title, () => {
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
    if (!['besarHasil'].includes(q.kind)) assert.equal(vs.length, 4, 'pilihan kurang: ' + q.prompt);
    assert.ok(vs.every((x) => typeof x !== 'number' || (x >= 0 && Number.isInteger(x))), q.prompt);
    assert.ok(q.choices.every((c) => (c.v === q.answer) === (c.why === null)), 'penjelasan pengecoh: ' + q.prompt);
    assert.equal(q.hints.length, 5);
    const semua = q.prompt + (q.say ?? '') + q.hints.join('') + q.choices.map((c) => c.label + (c.why ?? '')).join('');
    assert.ok(!/undefined|NaN|\[object|[—–]/.test(semua), semua.slice(0, 300));
    const ans = q.choices.find((c) => c.v === q.answer)!.label;
    for (let k = 0; k < 4; k++) {
      if (typeof q.answer === 'number') assert.ok(!new RegExp('(=|jadi|adalah|sampai di|menjadi|yaitu)\\s*' + ans.replace(/\./g, '\\.') + '(\\D|$)').test(q.hints[k]), 'petunjuk ' + (k + 1) + ' membocorkan: ' + q.prompt + ' | ' + q.hints[k]);
      else if (/^[\d.,]+( jam| m| kg| liter)?$/.test(ans)) { const a = String(q.answer).replace(/\./g, '\\.'); assert.ok(!new RegExp('(?<![\\d,./])' + a + '(?![\\d/]|[,.]\\d)').test(q.hints[k]), 'petunjuk ' + (k + 1) + ' menyebut "' + a + '": ' + q.prompt + ' | ' + q.hints[k]); }
      else if (!q.prompt.toLowerCase().includes(ans.toLowerCase()) && !['besarHasil', 'sisiBisa', 'sisiTakBisa'].includes(q.kind)) assert.ok(!q.hints[k].toLowerCase().includes(ans.toLowerCase()), 'petunjuk ' + (k + 1) + ' menyebut "' + ans + '": ' + q.prompt + ' | ' + q.hints[k]);
    }
    // Pecahan dan desimal pada pilihan tidak boleh ada yang senilai.
    const L = vs.map(String).filter((x) => /^(\d+ )?[\d.]+(\/\d+|,\d+)?$/.test(x)).map(baca); for (let a = 0; a < L.length; a++) for (let b = 0; b < a; b++) assert.ok(!sama(L[a], L[b]), q.prompt + ' ' + vs);
    if (/Pec2|Campur|Bagian$/.test(q.kind) && String(q.answer).includes('/')) { const [n, d] = String(q.answer).split(' ').pop()!.split('/').map(Number); assert.equal(fpb(n, d), 1, 'belum paling sederhana: ' + q.answer); assert.ok(n < d); }
    assert.ok(q.hintVisual);
    for (const g of [q.visual, q.hintVisual, ...q.choices.map((c) => c.gambar)]) if (g) { const s = G.visual(g); assert.ok(s.startsWith('<svg') && s.endsWith('</svg>') && !/undefined|NaN|Infinity/.test(s), 'gambar rusak ' + g.type); assert.ok(Number(s.match(/width="([\d.]+)"/)![1]) <= 400, 'gambar terlalu lebar ' + g.type + ': ' + q.prompt); }
  }
  assert.ok(jenis.size >= 3, 'variasi terlalu sedikit di ' + node.id);
});

test('gambar menghitung dengan benar: petak pecahan, pita, dan titik potong busur', () => {
  const n = (s: string, c: string) => s.split(c).length - 1;
  const l = G.visual({ type: 'luasPecahan', a: 2, b: 5, c: 3, d: 4 }); assert.equal(n(l, '#ff9a1a'), 6); assert.equal(n(l, '#86d8ee'), 2); assert.equal(n(l, '#ffe9bd'), 9);
  const d = G.visual({ type: 'duaPita', a: 3, b: 4, c: 1, d: 6 }); assert.equal(n(d, '#86d8ee'), 9); assert.equal(n(d, '#ffe9bd'), 2);
  // Titik C harus berjarak ra dari A dan rb dari B pada skala yang sama.
  const s = G.visual({ type: 'busurPotong', ab: 8, ra: 7, rb: 5, label: ['', '', ''] }), t = [...s.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)"/g)].map((m) => [+m[1], +m[2]]), J = (x: number[], y: number[]) => Math.hypot(x[0] - y[0], x[1] - y[1]), k = J(t[0], t[1]) / 8;
  assert.ok(Math.abs(J(t[0], t[2]) / k - 7) < 0.05 && Math.abs(J(t[1], t[2]) / k - 5) < 0.05);
});

test('level lanjutan Pulau 4 semuanya pilihan Jalur Dunia dan tidak menggeser uji awal', () => {
  for (const n of NODES4B) { assert.ok(E.NODE[n.id].bonus); for (const el of ['bilangan', 'geo'] as const) assert.ok(!E.tangga(el).includes(n.id as NodeId)); }
});
