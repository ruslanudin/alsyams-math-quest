/* Uji level lanjutan Pulau 1: setiap kunci dihitung ulang dari kalimat dan gambarnya, tanpa memakai kunci dari mesin. */
import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/lib/engine.ts';
import * as G from '../src/lib/gfx.ts';
import type { NodeId, Soal } from '../src/lib/engine.ts';
import { ANTRE, BULAN, NAMA_HARI, NODES1B, type VisualP1b } from '../src/lib/pulau1b.ts';
import { baru, catatGerbang, kuasai, persenZona, posisiZona, terbuka, type State } from '../src/lib/store.ts';

type V<T extends VisualP1b['type']> = Extract<VisualP1b, { type: T }>;
const PUTAR = ['', 'seperempat putaran', 'setengah putaran', 'tiga perempat putaran', 'satu putaran penuh'];
const ang = (s: string) => (s.match(/\d+/g) ?? []).map(Number);
function hitungUlang(q: Soal): number | string {
  const p = q.prompt, v = q.visual, a = ang(p);
  switch (q.kind) {
    case 'banyakSebelum': return p.includes('di depan ') ? a[1] - 1 : a[0] - a[1];
    case 'siapaKe': { const n = (v as V<'antre'>).nama; return p.includes('dari belakang') ? n[n.length - a[0]] : n[a[0] - 1]; }
    case 'urutanSiapa': { const n = (v as V<'antre'>).nama, i = n.indexOf(p.split(' ')[0]); return p.includes('dari belakang') ? n.length - i : i + 1; }
    case 'taksir': { const n = (v as V<'taksir'>).n; return q.choices.map((c) => c.v as number).sort((x, y) => Math.abs(x - n) - Math.abs(y - n))[0]; }
    case 'puluhanDekat': return Math.round(a[0] / 10) * 10;
    case 'taksirJumlah': return Math.round(a[0] / 10) * 10 + Math.round(a[1] / 10) * 10;
    case 'pasangan10': case 'pasangan20': case 'pasangan100': return a[1] - a[0];
    case 'denganNol': case 'tambahPuluhan': return p.includes('+') ? a[0] + a[1] : a[0] - a[1];
    case 'tigaBilangan': return a[0] + a[1] + a[2];
    case 'ganjilGenap': return '02468'.includes(String(a[0]).slice(-1)) ? 'genap' : 'ganjil';
    case 'cariGanjilGenap': { const g = p.includes('genap') ? 0 : 1, c = q.choices.filter((x) => (x.v as number) % 2 === g); assert.equal(c.length, 1); return c[0].v; }
    case 'dobel': return a[0] + a[0];
    case 'bagiDuaSama': return a[0] / 2;
    case 'namaBagian': { const b = v as V<'bagiBentuk'>; assert.ok(b.rata); return ({ 0.25: '1/4', 0.5: '1/2', 0.75: '3/4', 1: '1/1' } as Record<number, string>)[b.arsir / b.n]; }
    case 'gambarBagian': { const n = p.includes('setengah') ? 2 : 4, c = q.choices.filter((x) => { const b = x.gambar as V<'bagiBentuk'>; return b.rata && b.n === n && b.arsir === 1; }); assert.equal(c.length, 1); return c[0].v; }
    case 'bagianKumpulan': assert.equal((v as V<'bagiKumpulan'>).n, a[0]); return a[0] / (p.startsWith('Setengah') ? 2 : 4);
    case 'susunBagian': return (p.includes('menyusun satu') ? 1 : 0.5) / (p.includes('potong setengah') ? 0.5 : 0.25);
    case 'hariTanggal': return NAMA_HARI[((v as V<'kalender'>).hari1 + a[0] - 1) % 7];
    case 'tanggalHari': {
      const k = v as V<'kalender'>, m = p.match(/^Hari (\w+) (pertama|kedua|ketiga)/)!, t = Array.from({ length: k.n }, (_, i) => i + 1).filter((x) => NAMA_HARI[(k.hari1 + x - 1) % 7] === m[1]);
      return t[['pertama', 'kedua', 'ketiga'].indexOf(m[2])];
    }
    case 'satuMinggu': return a[0] + (p.includes('lagi') ? 7 : -7);
    case 'bulanUrut': { const m = p.match(/^Bulan (sesudah|sebelum) (\w+)/)!; return BULAN[(BULAN.indexOf(m[2]) + (m[1] === 'sesudah' ? 1 : 11)) % 12]; }
    case 'satuanKalender': return p.includes('minggu ada') ? 7 : p.includes('tahun ada') ? 12 : (v as V<'kalender'>).n;
    case 'besarPutar': return (v as V<'putaran'>).besar;
    case 'arahPutar': return (v as V<'putaran'>).arah === 1 ? 'searah' : 'berlawanan';
    case 'tampakSama': {
      // Bangun digambar sebagai titik sudut, lalu diputar dan dibandingkan.
      const s = (v as unknown as { s: string }).s, b = p.includes('seperempat') ? 1 : 2; if (s === 'lingkaran') return 'ya';
      const T: Record<string, number[][]> = { persegi: [[1, 1], [1, -1], [-1, -1], [-1, 1]], persegiPanjang: [[2, 1], [2, -1], [-2, -1], [-2, 1]], segitiga: [[0, 2], [1, -1], [-1, -1]] };
      const k = (q2: number[][]) => q2.map((x) => x.map((y) => y + 0).join()).sort().join('|'), putar = (q2: number[][]) => q2.map(([x, y]) => [y, -x]);
      return k(b === 1 ? putar(T[s]) : putar(putar(T[s]))) === k(T[s]) ? 'ya' : 'tidak';
    }
    case 'hadapPutar': { const s = v as V<'sekitar'>, m = p.match(/menghadap (\w+)\. Ia berputar (.+?)( searah| berlawanan|\.)/)!, k = PUTAR.indexOf(m[2]); assert.ok(k > 0); return s.benda[(s.benda.indexOf(m[1]) + (p.includes('berlawanan') ? 8 - k : k)) % 4]; }
    case 'bandingSiku': { const d = (v as V<'sudut1'>).derajat; return d < 90 ? 'kecil' : d > 90 ? 'besar' : 'sama'; }
    case 'cariSiku': { const c = q.choices.filter((x) => (x.gambar as V<'sudut1'>).derajat === 90); assert.equal(c.length, 1); return c[0].v; }
  }
  throw new Error('jenis soal tidak dikenal: ' + q.kind);
}

for (const node of NODES1B) test('kunci, pilihan, petunjuk, dan gambar: ' + node.title, () => {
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
    assert.ok(vs.every((x) => typeof x !== 'number' || (x >= 0 && Number.isInteger(x))), q.prompt);
    assert.ok(q.choices.every((c) => (c.v === q.answer) === (c.why === null)), 'penjelasan pengecoh: ' + q.prompt);
    assert.equal(q.hints.length, 5);
    const semua = q.prompt + (q.say ?? '') + q.hints.join('') + q.choices.map((c) => c.label + (c.why ?? '')).join('');
    assert.ok(!/undefined|NaN|\[object|[—–]/.test(semua), semua.slice(0, 300));
    const ans = q.choices.find((c) => c.v === q.answer)!.label;
    for (let k = 0; k < 4; k++) {
      if (typeof q.answer === 'number') assert.ok(!new RegExp('(=|jadi|adalah|sampai di|menjadi)\\s*' + q.answer + '(\\D|$)').test(q.hints[k]), 'petunjuk ' + (k + 1) + ' membocorkan: ' + q.prompt + ' | ' + q.hints[k]);
      else if (!q.prompt.toLowerCase().includes(ans.toLowerCase()) && !['ganjilGenap', 'arahPutar', 'bandingSiku', 'tampakSama'].includes(q.kind)) assert.ok(!q.hints[k].toLowerCase().includes(ans.toLowerCase()), 'petunjuk ' + (k + 1) + ' menyebut "' + ans + '": ' + q.prompt + ' | ' + q.hints[k]);
    }
    assert.ok(q.hintVisual);
    for (const g of [q.visual, q.hintVisual, ...q.choices.map((c) => c.gambar)]) if (g) { const s = G.visual(g); assert.ok(/^<(svg|div)/.test(s) && s.includes('</svg>') && !/undefined|NaN/.test(s), 'gambar rusak ' + g.type); }
  }
  assert.ok(jenis.size >= 3, 'variasi terlalu sedikit di ' + node.id);
});

test('gambar taksiran memuat titik sebanyak yang dimaksud, dan bantuannya melingkari sepuluh', () => {
  for (const n of [18, 22, 31, 48, 52, 82]) for (const benih of [1, 77, 4242]) {
    assert.equal(G.visual({ type: 'taksir', n, benih }).split('<circle').length - 1, n);
    assert.equal(G.visual({ type: 'taksir', n, benih, bantu: true }).split('fill="#ff9a1a"').length - 1, 10);
  }
  assert.equal(new Set(ANTRE).size, 10);
});

test('level sisipan: titik mulai uji awal tidak bergeser, dan pemain yang sudah melewati pulaunya tidak diminta mengulang', () => {
  assert.equal(E.awalBidang('bilangan', 2), 7);
  assert.ok(!E.tangga('bilangan').includes('nh'));
  const S: State = { ...baru(), profil: { nama: 'Uji', kelas: 1, mode: 'nasional', minat: 'game' } }, z = E.ZONA_BY.bilangan;
  for (const id of z.main) S.nodes[id as NodeId] = { bintang: 3, tes: false, main: 1 };
  assert.ok(!kuasai(S, 'nh') && terbuka(S, 'nh')); assert.equal(posisiZona(S, z), 'nh'); assert.ok(persenZona(S, z) < 100);
  const lewatUji = { ...structuredClone(S), tes: { mulai: 7, zona: { bilangan: 7 } } } as State;
  assert.ok(kuasai(lewatUji, 'nh')); assert.equal(persenZona(lewatUji, z), 100);
  const lulus = structuredClone(S); catatGerbang(lulus, 2, 9, true);
  assert.ok(kuasai(lulus, 'nh'));
  assert.ok(!kuasai({ ...lewatUji, tes: { mulai: 7, lewat: true, zona: { bilangan: 7 } } } as State, 'nh'), 'uji awal yang dilewati bukan bukti');
});
