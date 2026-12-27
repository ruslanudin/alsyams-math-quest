/* Uji level lanjutan Benteng Pecahan: setiap kunci dihitung ulang dari kalimat dan gambarnya, tanpa memakai kunci dari mesin. */
import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/lib/engine.ts';
import * as G from '../src/lib/gfx.ts';
import type { NodeId, Soal } from '../src/lib/engine.ts';
import { NODES3B, type VisualP3b } from '../src/lib/pulau3b.ts';

type V<T extends VisualP3b['type']> = Extract<VisualP3b, { type: T }>;
/** Pecahan tepat dengan BigInt, supaya desimal dihitung tanpa pembulatan komputer. */
type P = [bigint, bigint];
const baca = (s: string): P => { const [a, b = ''] = s.replace(/\./g, '').split(','); return [BigInt(a + b), 10n ** BigInt(b.length)]; };
const kurang = (a: P, b: P) => a[0] * b[1] < b[0] * a[1];
const sama = (a: P, b: P) => a[0] * b[1] === b[0] * a[1];
const hit = (a: P, op: string, b: P): P => op === '+' ? [a[0] * b[1] + b[0] * a[1], a[1] * b[1]] : op === '−' ? [a[0] * b[1] - b[0] * a[1], a[1] * b[1]] : op === '×' ? [a[0] * b[0], a[1] * b[1]] : [a[0] * b[1], a[1] * b[0]];
/** Tulis pecahan tepat sebagai desimal berkoma. */
const tulis = ([a, b]: P): string => {
  let u = a / b, r = a % b, d = ''; while (r > 0n) { r *= 10n; d += r / b; r %= b; assert.ok(d.length < 9); }
  return String(u).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (d ? ',' + d : '');
};
const des = (s: string) => (s.match(/\d[\d.]*(,\d+)?/g) ?? []).map((x) => baca(x.replace(/\.$/, '')));
const bul = (s: string) => des(s).map(([a, b]) => { assert.equal(a % b, 0n); return Number(a / b); });
const satu = (q: Soal, f: (v: string | number) => boolean) => { const c = q.choices.filter((x) => f(x.v)); assert.equal(c.length, 1, q.prompt + ' ' + q.choices.map((x) => x.v)); return c[0].v; };
const menit = (s: string) => { const [, h, m] = s.match(/(\d\d)\.(\d\d)/)!; return +h * 60 + +m; };
const pukul = (m: number) => { m = (m + 2880) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + '.' + String(m % 60).padStart(2, '0'); };
/** Selisih dari UTC, ditulis ulang di sini. */
const UTC: Record<string, number> = { WIB: 7, WITA: 8, WIT: 9 };
const LETAK_KOTA: Record<string, string> = { Jakarta: 'WIB', Medan: 'WIB', Surabaya: 'WIB', Pontianak: 'WIB', Palembang: 'WIB', Makassar: 'WITA', Denpasar: 'WITA', Balikpapan: 'WITA', Kupang: 'WITA', Manado: 'WITA', Jayapura: 'WIT', Ambon: 'WIT', Sorong: 'WIT', Merauke: 'WIT' };
const DUNIA: Record<string, number> = { Mekah: 3, Tokyo: 9, Dubai: 4 };
const sisaPanjang = (n: number, d: number) => { let r = 0; for (const c of String(n)) r = (r * 10 + +c) % d; return r; };

function hitungUlang(q: Soal): number | string {
  const p = q.prompt, D = des(p), v = q.visual;
  switch (q.kind) {
    case 'nilaiDes': { const [, n, a] = p.match(/bilangan ([\d,]+), angka (\d)/)!, i = n.replace(',', '').indexOf(a); return a + ['', ' persepuluh', ' perseratus', ' perseribu'][i]; }
    case 'bandingDes3': { const L = q.choices.map((c) => String(c.v)); return satu(q, (x) => L.every((y) => y === x || (p.includes('besar') ? kurang(baca(y), baca(String(x))) : kurang(baca(String(x)), baca(y))))); }
    case 'bulatDes': { const [, a, ke] = p.match(/Bulatkan ([\d,]+) ke (\w+)/)!, b = { satuan: 1n, persepuluhan: 10n, perseratusan: 100n }[ke]!, [x, y] = baca(a); return tulis([(2n * x * b + y) / (2n * y), b]); }
    case 'gabungDes': return tulis(D.reduce((s, x) => hit(s, '+', x)));
    case 'tambahDes': case 'kurangDes': case 'kaliSepuluh': case 'bagiSepuluh': case 'kaliDes': case 'bagiDes': return tulis(hit(D[0], p.match(/ ([+−×:]) /)![1], D[1]));
    case 'genapkanDes': return tulis(hit(D[1], '−', D[0]));
    case 'ceritaDes': return tulis(hit(D[0], '−', D[1]));
    case 'habisMana3': { const d = bul(p)[0]; return satu(q, (x) => sisaPanjang(+x, d) === 0); }
    case 'apakahHabis3': { const [n, d] = bul(p); return sisaPanjang(n, d) ? 'tidak' : 'ya'; }
    case 'angkaHilang3': { const b = p.match(/Bilangan (\S+)/)![1], c = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => sisaPanjang(+b.replace('□', String(d)), 9) === 0); assert.equal(c.length, 1, p); return c[0]; }
    case 'persenDari': { const [a, n] = bul(p); return Number(tulis([BigInt(a * n), 100n])); }
    case 'kePersen': { const [n, d] = bul(p); return Number(tulis([BigInt(100 * n), BigInt(d)])); }
    case 'potongan': { const [h, d] = bul(p.replace('Rp', '')); return (h / 100) * d; }
    case 'hargaDiskon': { const [h, d] = bul(p.replace('Rp', '')); return (h / 100) * (100 - d); }
    case 'zonaIndonesia': { const m = p.match(/Di (\w+) pukul (\S+) (\w+)\. Pukul berapa di (\w+) \((\w+)\)/)!; assert.equal(LETAK_KOTA[m[1]], m[3]); assert.equal(LETAK_KOTA[m[4]], m[5]); return pukul(menit(m[2]) + 60 * (UTC[m[5]] - UTC[m[3]])); }
    case 'zonaDunia': { const k = p.match(/Waktu (\w+)/)![1], s = DUNIA[k] - 7; assert.ok(p.includes(Math.abs(s) + ' jam lebih ' + (s > 0 ? 'cepat' : 'lambat')), p); return pukul(menit(p) + 60 * s); }
    case 'tibaZona': { const m = p.match(/dari (\w+) pukul (\S+) (\w+) dan terbang (\d+) jam(?: (\d+) menit)?\. Pukul berapa (\w+) pesawat tiba di (\w+)/)!; assert.equal(LETAK_KOTA[m[1]], m[3]); assert.equal(LETAK_KOTA[m[7]], m[6]); return pukul(menit(m[2]) + +m[4] * 60 + +(m[5] ?? 0) + 60 * (UTC[m[6]] - UTC[m[3]])); }
    case 'jamKeMenitDes': return Number(tulis(hit(D[0], '×', [60n, 1n])));
    case 'menitKeJamDes': return tulis(hit(D[0], ':', [60n, 1n]));
    case 'isiBalok': { const a = bul(p), g = v as V<'balokIsi'>; assert.deepEqual([g.p, g.l, g.t], a); let n = 0; for (let i = 0; i < a[2]; i++) n += a[0] * a[1]; return n / 1000; }
    case 'mlKubik': { const n = bul(p)[0]; return p.includes('liter') ? n * 1000 : n; }
    case 'volumeBatu': { const [a, b] = bul(p); return b - a; }
    case 'bedaIsi': return satu(q, (x) => /muat|ditampung/.test(String(x)) === p.includes('kapasitas') && !/panjang/.test(String(x)));
    case 'namaUnsur': return { jari: 'Jari-jari', diameter: 'Diameter', tali: 'Tali busur', keliling: 'Keliling' }[(v as V<'garisLingkaran'>).unsur];
    case 'bukaJangka': case 'diameterKeJari': return bul(p)[0] / 2;
    case 'jariKeDiameter': return bul(p)[0] * 2;
    case 'lingkaranJajar': { const [n, j] = bul(p), g = v as V<'lingkaranJajar'>; assert.equal(g.n, n); assert.equal(g.label, j + ' cm'); return Array(n).fill(j + j).reduce((a, b) => a + b, 0); }
    case 'letakTitik': { const [j, d] = bul(p); return d < j ? 'dalam' : d > j ? 'luar' : 'pada'; }
    case 'cocokGaris': return satu(q, (x) => /setiap (minggu|jam|bulan|10 menit)/.test(String(x)));
  }
  const g = v as V<'diagramGaris'>, HARI: Record<string, string> = { Senin: 'Sen', Selasa: 'Sel', Rabu: 'Rab', Kamis: 'Kam', Jumat: 'Jum', Sabtu: 'Sab' };
  const di = (s: string) => { const k = s.match(/pukul (\d\d)|ke-(\d)|hari (\w+)/)!, i = g.x.indexOf(k[1] ?? k[2] ?? HARI[k[3]]); assert.ok(i >= 0, s); return g.y[i]; };
  assert.ok(g.y.every((y) => y > 0 && y < g.maks && y % g.step === 0) && g.maks % g.step === 0);
  if (q.kind === 'bacaGaris') return di(p);
  if (q.kind === 'selisihGaris') { const [a, b] = p.slice(5).split(' ke ').map(di); assert.ok(p.includes(b > a ? 'bertambah' : 'berkurang')); return Math.abs(a - b); }
  if (q.kind === 'naikTajam') { const n = (x: string | number) => { const [a, b] = String(x).split(' ke ').map(di); return b - a; }, m = Math.max(...g.y.slice(1).map((y, i) => y - g.y[i])); return satu(q, (x) => n(x) === m); }
  throw new Error('jenis soal tidak dikenal: ' + q.kind);
}

for (const node of NODES3B) test('kunci, pilihan, petunjuk, dan gambar: ' + node.title, () => {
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
    if (!['apakahHabis3', 'letakTitik', 'bedaIsi'].includes(q.kind)) assert.equal(vs.length, 4, 'pilihan kurang: ' + q.prompt);
    assert.ok(vs.every((x) => typeof x !== 'number' || (x >= 0 && Number.isInteger(x))), q.prompt);
    assert.ok(q.choices.every((c) => (c.v === q.answer) === (c.why === null)), 'penjelasan pengecoh: ' + q.prompt);
    assert.equal(q.hints.length, 5);
    const semua = q.prompt + (q.say ?? '') + q.hints.join('') + q.choices.map((c) => c.label + (c.why ?? '')).join('');
    assert.ok(!/undefined|NaN|\[object|[—–]/.test(semua), semua.slice(0, 300));
    const ans = q.choices.find((c) => c.v === q.answer)!.label;
    for (let k = 0; k < 4; k++) {
      if (typeof q.answer === 'number') assert.ok(!new RegExp('(=|jadi|adalah|sampai di|menjadi|yaitu)\\s*' + ans.replace(/\./g, '\\.') + '(\\D|$)').test(q.hints[k]), 'petunjuk ' + (k + 1) + ' membocorkan: ' + q.prompt + ' | ' + q.hints[k]);
      else if (/^[\d.,]+( jam| m| kg| liter)?$/.test(ans)) { const a = String(q.answer).replace(/\./g, '\\.'); assert.ok(!new RegExp((q.kind === 'bulatDes' ? '(=|jadi|adalah|menjadi|yaitu)\\s*' : '(?<![\\d,.])') + a + '(?![\\d]|[,.]\\d)').test(q.hints[k]), 'petunjuk ' + (k + 1) + ' menyebut "' + a + '": ' + q.prompt + ' | ' + q.hints[k]); }
      else if (!q.prompt.toLowerCase().includes(ans.toLowerCase()) && !['letakTitik', 'namaUnsur'].includes(q.kind)) assert.ok(!q.hints[k].toLowerCase().includes(ans.toLowerCase()), 'petunjuk ' + (k + 1) + ' menyebut "' + ans + '": ' + q.prompt + ' | ' + q.hints[k]);
    }
    // Desimal pada pilihan tidak boleh ada yang senilai, misalnya 0,5 dan 0,50.
    if (vs.every((x) => typeof x === 'string' && /^\d[\d.]*(,\d+)?$/.test(x)) && !/zona|tibaZona/.test(q.kind)) for (let a = 0; a < vs.length; a++) for (let b = 0; b < a; b++) assert.ok(!sama(baca(String(vs[a])), baca(String(vs[b]))), q.prompt + vs);
    assert.ok(q.hintVisual);
    for (const g of [q.visual, q.hintVisual, ...q.choices.map((c) => c.gambar)]) if (g) { const s = G.visual(g); assert.ok(s.startsWith('<svg') && s.endsWith('</svg>') && !/undefined|NaN|Infinity/.test(s), 'gambar rusak ' + g.type); assert.ok(Number(s.match(/width="([\d.]+)"/)![1]) <= 400, 'gambar terlalu lebar ' + g.type + ': ' + q.prompt); }
  }
  assert.ok(jenis.size >= 3, 'variasi terlalu sedikit di ' + node.id);
});

test('gambar menghitung dengan benar: nilai tempat, ekor bilangan, lingkaran, dan titik diagram', () => {
  const n = (s: string, c: string) => s.split(c).length - 1;
  assert.equal(n(G.visual({ type: 'grupDes', n: 6, isi: '0,4' }), '>0,4<'), 6);
  assert.equal(n(G.visual({ type: 'jumlahAngka', n: 1240, ekor: 3 }), '#ffe9bd'), 3);
  assert.equal(n(G.visual({ type: 'lingkaranJajar', n: 4 }), 'stroke="#1ca3cc"'), 4);
  // Tinggi setiap titik diagram harus sebanding dengan nilainya.
  const s = G.visual({ type: 'diagramGaris', judul: 'x', sumbu: { x: 'a', y: 'b' }, satuan: 'y', x: ['1', '2', '3'], y: [10, 30, 20], step: 10, maks: 40 }), t = s.match(/points="([^"]+)"/)![1].split(' ').map((q) => Number(q.split(',')[1]));
  assert.ok(Math.abs(t[0] - t[1] - 2 * (t[0] - t[2])) < 0.2 && t[0] > t[2]);
  // Koma dan angka jatuh di kolom yang sama untuk semua bilangan.
  const d = G.visual({ type: 'tempatDes', ns: ['1,5', '0,275'] }), x = [...d.matchAll(/<text x="([\d.]+)"[^>]*font-size="26"/g)].map((m) => m[1]); assert.equal(new Set(x).size, 1);
});

test('level lanjutan Pulau 3 semuanya pilihan Jalur Dunia dan tidak menggeser uji awal', () => {
  for (const n of NODES3B) { assert.ok(E.NODE[n.id].bonus); for (const el of ['bilangan', 'ukur', 'geo', 'data'] as const) assert.ok(!E.tangga(el).includes(n.id as NodeId)); }
});
