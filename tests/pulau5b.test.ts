/* Uji level lanjutan Gunung Fungsi: setiap kunci dihitung ulang dari kalimat dan gambarnya, tanpa memakai kunci dari mesin. */
import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/lib/engine.ts';
import * as G from '../src/lib/gfx.ts';
import type { NodeId, Soal } from '../src/lib/engine.ts';
import { NODES5B } from '../src/lib/pulau5b.ts';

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
/** Penghitung kalimat hitung dengan kurung, pangkat, × dan : lebih dulu. */
function kalimat(s: string): P {
  const t = s.replace(/ = \?$/, '').match(/(?:\d+ )?\d+(?:\.\d{3})*(?:,\d+|\/\d+)?|[+−×:()²³]/g)!; let i = 0;
  const atom = (): P => { let v: P; if (t[i] === '(') { i++; v = jml(); assert.equal(t[i++], ')'); } else v = baca(t[i++]); while (t[i] === '²' || t[i] === '³') { const n = t[i++] === '²' ? 2 : 3; v = [v[0] ** n, v[1] ** n]; } return v; };
  const kl = (): P => { let v = atom(); while (t[i] === '×' || t[i] === ':') { const o = t[i++]; v = hit(v, o, atom()); } return v; };
  const jml = (): P => { let v = kl(); while (t[i] === '+' || t[i] === '−') { const o = t[i++]; v = hit(v, o, kl()); } return v; };
  const v = jml(); assert.equal(i, t.length, s); return v;
}
/** Bentuk aljabar satu huruf sebagai fungsi. */
const f = (e: string) => { const js = e.replace(/−/g, '-').replace(/(\d)([x(])/g, '$1*$2'); assert.match(js, /^[\d\sx+\-*()]+$/); return Function('x', 'return ' + js) as (x: number) => number; };
/** Persamaan linear harus punya tepat satu penyelesaian bulat; dicari dengan mencoba semuanya. */
const cariX = (e: string) => { const [a, b] = e.split(' = ').map(f), c: number[] = []; for (let x = -60; x <= 60; x++) if (a(x) === b(x)) c.push(x); assert.equal(c.length, 1, e); return c[0]; };
/** Luas dari titik sudut (rumus tali sepatu). */
const luas = (t: number[][]) => Math.abs(t.reduce((s, [x, y], i) => { const [u, v] = t[(i + 1) % t.length]; return s + x * v - u * y; }, 0)) / 2;
const ang = (s: string) => (s.replace(/(\d)\.(?=\d{3})/g, '$1').match(/\d+/g) ?? []).map(Number);
const CARA: [string, RegExp][] = [['dua rumah', /garis sumbu/], ['dua pagar', /Garis bagi/], ['seberapa lebar', /Lebih dari setengah/], ['busur pertama', /titik sudutnya/], ['Sudut 45°', /90°, lalu/], ['Sudut 30°', /sama sisi, lalu/], ['membentuk sudut berapa', /^90°$/]];

function hitungUlang(q: Soal): number | string {
  const p = q.prompt, A = ang(p), v = q.visual as unknown as { titik: number[][]; tinggi: { dari: number[]; ke: number[]; label: string }; label: (string | null)[] };
  switch (q.kind) {
    case 'duaSisi': case 'duaSisiKurung': return cariX(p.split(': ')[1]);
    case 'langkahDuaSisi': {
      const [a, b] = p.match(/^Pada (.+), langkah/)![1].split(' = ').map(f), s = (g: (x: number) => number) => g(1) - g(0);
      return satu(q, (t) => { const m = t.match(/^(Kurangi|Tambah) kedua sisi dengan (\S+)$/); if (!m) return false; const e = f(m[2]), k = m[1] === 'Tambah' ? 1 : -1; return s(a) + k * s(e) === 0 || s(b) + k * s(e) === 0; });
    }
    case 'biayaSama': { let n = 0; while (A[0] + A[1] * n !== A[2] + A[3] * n) { n++; assert.ok(n < 99); } return n; }
    case 'kaliKecil': case 'bagiKecil': return des(kalimat(p));
    case 'samaArti': { const h = (t: string) => { const m = t.match(/(kali|bagi) ([\d,]+)/)!; return hit([5, 1], m[1] === 'kali' ? '×' : ':', baca(m[2])); }, z = h(p); return satu(q, (t) => sama(h(t), z)); }
    case 'cariPengali': { const m = p.match(/^(\S+) ([×:]) __ = (\S+)$/)!; return satu(q, (t) => sama(hit(baca(m[1]), m[2], baca(t)), baca(m[3]))); }
    case 'kaliCampur': case 'bagiCampur': case 'pangkatPec': case 'urutPec': return pec(kalimat(p));
    case 'sederhanaTiga': { let g = A[0]; for (const x of A) g = fpb(g, x); return A.map((x) => x / g).join(' : '); }
    case 'luasTrap': return luas(v.titik);
    case 'tinggiTrap': assert.equal(luas(v.titik), A[0]); return Math.abs(v.tinggi.dari[1] - v.tinggi.ke[1]);
    case 'sisiTrap': assert.equal(luas(v.titik), A[0]); assert.equal(v.label[2], '?'); return Math.abs(v.titik[2][0] - v.titik[3][0]);
    case 'luasGabungTrap': return luas(v.titik);
    case 'biayaTrap': return luas([[0, 0], [A[1], 0], [A[0], A[2]], [0, A[2]]]) * A[3];
    case 'bagiSudut': case 'titikTengah': return A[0] / 2;
    case 'sudutPenuh': return A[0] * 2;
    case 'jarakSama': return A[0];
    case 'caraLukis': { const c = CARA.filter(([k]) => p.includes(k)); assert.equal(c.length, 1, p); return satu(q, (t) => c[0][1].test(t)); }
  }
  // Rasio tiga bagian: cari besar satu bagian dengan mencoba.
  const R = p.match(/rasio (\d+) : (\d+) : (\d+)/)!.slice(1).map(Number), S = R[0] + R[1] + R[2], N = p.match(/untuk (\S.*), (\S.*), dan (\S.*?) dengan/)!.slice(1), i = (s: string) => N.findIndex((n) => s.includes(n));
  const cari = (g: (k: number) => boolean) => { for (let k = 1; k <= 40000; k++) if (g(k)) return k; throw new Error(p); };
  if (q.kind === 'bagiTiga') return cari((k) => k * S === A[0]) * R[i(p.split('Berapa')[1])];
  const [, kal] = p.split(/rasio \d+ : \d+ : \d+\. /);
  if (q.kind === 'dariSelisih') { const m = kal.match(/^(.+) mendapat (.+) lebih banyak dari (.+)\. Berapa/)!, d = ang(m[2])[0]; return cari((k) => k * (R[i(m[1])] - R[i(m[3])]) === d) * S; }
  if (q.kind === 'totalDariSatu' || q.kind === 'lainDariSatu') { const m = kal.match(/^(.+) mendapat (.+)\. Berapa (.+)\?/)!, k = cari((x) => x * R[i(m[1])] === ang(m[2])[0]); return q.kind === 'totalDariSatu' ? k * S : k * R[i(m[3])]; }
  throw new Error('jenis soal tidak dikenal: ' + q.kind);
}

for (const node of NODES5B) test('kunci, pilihan, petunjuk, dan gambar: ' + node.title, () => {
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
    if (!['-'].includes(q.kind)) assert.equal(vs.length, 4, 'pilihan kurang: ' + q.prompt);
    assert.ok(vs.every((x) => typeof x !== 'number' || (Number.isInteger(x) && (x >= 0 || q.node === 'a5p'))), q.prompt);
    assert.ok(q.choices.every((c) => (c.v === q.answer) === (c.why === null)), 'penjelasan pengecoh: ' + q.prompt);
    assert.equal(q.hints.length, 5);
    const semua = q.prompt + (q.say ?? '') + q.hints.join('') + q.choices.map((c) => c.label + (c.why ?? '')).join('');
    assert.ok(!/undefined|NaN|\[object|[—–]/.test(semua), semua.slice(0, 300));
    const ans = q.choices.find((c) => c.v === q.answer)!.label;
    for (let k = 0; k < 4; k++) {
      if (typeof q.answer === 'number') assert.ok(!new RegExp('(=|jadi|adalah|sampai di|menjadi|yaitu)\\s*' + ans.replace(/\./g, '\\.') + '([^\\dx]|$)').test(q.hints[k]), 'petunjuk ' + (k + 1) + ' membocorkan: ' + q.prompt + ' | ' + q.hints[k]);
      else if (/^[\d.,/ ]+( jam| m| kg| liter)?$/.test(ans)) { const a = String(q.answer).replace(/\./g, '\\.'); assert.ok(!new RegExp('(?<![\\d,./]|\\d )' + a + '(?![\\d/]|[,.]\\d| \\d+/\\d)').test(q.hints[k]), 'petunjuk ' + (k + 1) + ' menyebut "' + a + '": ' + q.prompt + ' | ' + q.hints[k]); }
      else if (!q.prompt.toLowerCase().includes(ans.toLowerCase()) && !['samaArti', 'langkahDuaSisi'].includes(q.kind)) assert.ok(!q.hints[k].toLowerCase().includes(ans.toLowerCase()), 'petunjuk ' + (k + 1) + ' menyebut "' + ans + '": ' + q.prompt + ' | ' + q.hints[k]);
    }
    // Pecahan dan desimal pada pilihan tidak boleh ada yang senilai.
    const L = vs.map(String).filter((x) => /^(\d+ )?[\d.]+(\/\d+|,\d+)?$/.test(x)).map(baca); for (let a = 0; a < L.length; a++) for (let b = 0; b < a; b++) assert.ok(!sama(L[a], L[b]), q.prompt + ' ' + vs);
    if (/Campur|Pec$/.test(q.kind) && String(q.answer).includes('/')) { const [n, d] = String(q.answer).split(' ').pop()!.split('/').map(Number); assert.equal(fpb(n, d), 1, 'belum paling sederhana: ' + q.answer); assert.ok(n < d); }
    assert.ok(q.hintVisual);
    for (const g of [q.visual, q.hintVisual, ...q.choices.map((c) => c.gambar)]) if (g) { const s = G.visual(g); assert.ok(s.startsWith('<svg') && s.endsWith('</svg>') && !/undefined|NaN|Infinity/.test(s), 'gambar rusak ' + g.type); assert.ok(Number(s.match(/width="([\d.]+)"/)![1]) <= 400, 'gambar terlalu lebar ' + g.type + ': ' + q.prompt); }
  }
  assert.ok(jenis.size >= 3, 'variasi terlalu sedikit di ' + node.id);
});

test('gambar menghitung dengan benar: kotak x, kotak rasio, dan garis sumbu', () => {
  const n = (s: string, c: string) => s.split(c).length - 1;
  assert.equal(n(G.visual({ type: 'neracaDua', a: 6, b: 2, c: 3, d: 14 }), '>x<'), 9);
  const r = G.visual({ type: 'batangRasio3', bagian: [2, 5, 1], nama: ['A', 'B', 'C'] }); assert.deepEqual(['#86d8ee', '#ffc21a', '#ffb3a0'].map((c) => n(r, c)), [2, 5, 1]);
  // Ketiga titik di garis sumbu harus berjarak sama ke A dan ke B.
  const t = [...G.visual({ type: 'lukisJangka', jenis: 'sumbu' }).matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)"/g)].map((m) => [+m[1], +m[2]]), J = (x: number[], y: number[]) => Math.hypot(x[0] - y[0], x[1] - y[1]);
  for (const x of t.slice(2)) assert.ok(Math.abs(J(x, t[0]) - J(x, t[1])) < 0.2);
  // Garis bagi: titik temu busur berjarak sama ke kedua kaki sudut, untuk sudut lancip dan tumpul.
  for (const sudut of [32, 90, 144]) { const c = [...G.visual({ type: 'lukisJangka', jenis: 'garisBagi', sudut }).matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)"/g)].map((m) => [+m[1], +m[2]]); assert.ok(Math.abs(J(c[2], c[0]) - J(c[2], c[1])) < 0.2); }
});

test('level lanjutan Pulau 5 semuanya pilihan Jalur Dunia dan tidak menggeser uji awal', () => {
  for (const n of NODES5B) { assert.ok(E.NODE[n.id].bonus); for (const el of ['bilangan', 'aljabar', 'ukur', 'geo'] as const) assert.ok(!E.tangga(el).includes(n.id as NodeId)); }
});
