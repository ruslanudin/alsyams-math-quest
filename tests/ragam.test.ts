import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/lib/engine.ts';
import type { NodeId, Soal } from '../src/lib/engine.ts';
import { ALASAN, punyaAlasan, soalAlasan } from '../src/lib/alasan.ts';
import { URUTAN, baca, bisaDiisi, kartu, periksaIsi, soalPeriksa, tombolIsi, urai, type Kartu } from '../src/lib/ragam.ts';
import { punyaTahap, soalTahap, tulis } from '../src/lib/tahap.ts';
import { catatHasil } from '../src/lib/rapor.ts';
import { SOAL_PER_LEVEL, baru } from '../src/lib/store.ts';

const contoh: Soal[] = E.NODES.flatMap((n) => Array.from({ length: 60 }, () => E.soal(n.id)));
const kunci = (q: Soal) => q.choices.find((c) => c.v === q.answer)!;
const pulauDari = (n: NodeId) => E.ZONA_BY[E.NODE[n].zona].pulau;

test('bilangan yang diketik dibaca dengan aturan tulisan Indonesia', () => {
  const nilai = (t: string) => { const x = baca(t); return x && x.n / x.d; };
  assert.equal(nilai('1.250'), 1250); assert.equal(nilai('−3'), -3); assert.equal(nilai('-3'), -3); assert.equal(nilai('0,75'), 0.75);
  assert.equal(nilai('7/4'), 1.75); assert.equal(nilai('1 3/4'), 1.75); assert.equal(nilai('045'), 45);
  for (const t of ['', '−', '1.25', '3/', '3/0', ',5', '1,2/3', 'a']) assert.equal(baca(t), null, t);
  assert.equal(urai('5x'), null); assert.deepEqual(urai('Rp16.000'), { pre: 'Rp', isi: '16.000', post: '' }); assert.deepEqual(urai('15 cm'), { pre: '', isi: '15', post: ' cm' });
});

test('soal isian: jawaban benar bisa diketik dengan tombol yang tersedia, dan pengecoh dikenali', () => {
  const nodes = new Set<string>();
  for (const q of contoh) {
    if (!bisaDiisi(q)) continue;
    nodes.add(q.node);
    const isi = urai(kunci(q).label)!.isi, T = tombolIsi(q).join('');
    for (const h of isi.replace(/[\d. ]/g, '')) assert.ok(T.includes(h), `${q.node}: tombol ${h} tidak ada untuk ${isi}`);
    const m = /^(−?)(\d+) (\d+)\/(\d+)$/.exec(isi), ketik = m ? `${m[1]}${Number(m[2]) * Number(m[4]) + Number(m[3])}/${m[4]}` : isi;
    assert.ok(periksaIsi(q, ketik)?.benar, `${q.node}: ${ketik} seharusnya benar (${q.prompt})`);
    assert.ok(isi.replace(/\D/g, '').length <= 10, `${q.node}: ${isi} terlalu panjang untuk papan angka`);
    for (const c of q.choices) {
      const u = c.v === q.answer ? null : urai(c.label), h = u && periksaIsi(q, u.isi);
      if (h && !h.lunak) { assert.equal(h.benar, false, `${q.node}: ${u!.isi} diterima, padahal pengecoh`); assert.ok(h.pesan); }
    }
  }
  for (const p of ['Hasil 32 + 19 paling dekat dengan …', 'Isi satu ember kira-kira …']) assert.ok(!bisaDiisi({ prompt: p, answer: 50, choices: [{ v: 50, label: '50', why: null }, { v: 40, label: '40', why: 'x' }] } as unknown as Soal), 'taksiran tidak diketik');
  assert.ok(nodes.size > 150, 'hanya ' + nodes.size + ' level yang bisa diisi');
});

test('soal isian: nilai yang sama dengan bentuk lain tidak dihitung salah', () => {
  const q = { ...E.soal('b36'), choices: [{ v: 1, label: '1/2', why: null }, { v: 2, label: '2/6', why: 'Penyebutnya dijumlahkan.' }], answer: 1 } as Soal;
  assert.equal(periksaIsi(q, '1/2')!.benar, true);
  assert.equal(periksaIsi(q, '2/4')!.lunak, true);
  assert.equal(periksaIsi(q, '0,5')!.lunak, true);
  assert.deepEqual([periksaIsi(q, '2/6')!.idx, periksaIsi(q, '1/3')!.idx], [1, 1]);
  assert.equal(periksaIsi(q, '3/4')!.idx, -1);
  assert.equal(periksaIsi(q, '3/'), null);
});

test('memeriksa jawaban teman: satu balasan benar, dan yang lain tidak menyebut jawaban temannya', () => {
  const nodes = new Set<string>();
  for (const q of contoh) {
    const p = soalPeriksa(q);
    if (!p) continue;
    nodes.add(q.node);
    const { teman: t, q: s } = p;
    assert.equal(s.choices.filter((c) => c.v === s.answer).length, 1);
    assert.equal(new Set(s.choices.map((c) => c.label)).size, s.choices.length, q.node);
    assert.equal(t.benar, t.label === kunci(q).label, `${q.node}: ${t.label}`);
    assert.equal(s.answer, pulauDari(q.node) === 1 ? (t.benar ? 'benar' : 'keliru') : t.benar ? 'tepat' : 'salah0');
    if (!t.benar && pulauDari(q.node) > 1) assert.equal(s.choices.find((c) => c.v === s.answer)!.label, q.choices.find((c) => c.label === t.label)!.why);
    assert.ok(s.choices.every((c) => (c.v === s.answer) === (c.why === null)));
    assert.equal(s.hints.length, 5);
    assert.ok(!q.prompt.includes(t.nama), q.prompt);
  }
  assert.ok(nodes.size > 120, 'hanya ' + nodes.size + ' level');
});

test('soal alasan: tiap level menunjuk level yang ada, tiga pilihan berbeda, dan balasan yang jelas', () => {
  for (const [n, soal, tepat, a, b, bantu] of ALASAN) {
    assert.ok(E.NODE[n], n);
    assert.ok(soal && bantu, n);
    assert.equal(new Set([tepat, a[0], b[0]]).size, 3, n + ': ' + soal);
    assert.ok(a[1] && b[1], n);
    assert.ok(!/[—–]/.test([soal, tepat, ...a, ...b, bantu].join(' ')), n + ' memakai tanda pisah');
  }
  assert.equal(new Set(ALASAN.map((x) => x[1])).size, ALASAN.length, 'ada soal alasan yang kembar');
  assert.equal(new Set(ALASAN.map((x) => E.NODE[x[0]].zona)).size, 30, 'setiap zona punya soal alasan');
  const q = soalAlasan(ALASAN[0][0], new Set())!;
  assert.equal(q.answer, 'tepat'); assert.equal(q.hints.length, 2); assert.ok(punyaAlasan(ALASAN[0][0]));
  assert.ok(new Set(Array.from({ length: 60 }, () => soalAlasan(ALASAN[0][0], new Set())!.choices.findIndex((c) => c.v === 'tepat'))).size === 3, 'letak jawaban benar harus acak');
});

test('soal bertahap: semua langkah punya jawaban bulat rapi, dan salahnya tidak pernah sama dengan jawabannya', () => {
  const zona = new Set<string>();
  for (const n of E.NODES) {
    if (!punyaTahap(n.id)) continue;
    zona.add(n.zona);
    for (let i = 0; i < 300; i++) {
      const t = soalTahap(n.id)!;
      assert.ok(t.langkah.length >= 2 && t.langkah.length <= 4);
      assert.ok(!/undefined|NaN|[—–]/.test(JSON.stringify(t)), n.id);
      for (const l of t.langkah) {
        assert.ok(l.jawab >= 0 && Number.isFinite(l.jawab), `${n.id}: ${l.tanya} = ${l.jawab}`);
        assert.ok(Math.abs(l.jawab * 100 - Math.round(l.jawab * 100)) < 1e-6, `${n.id}: ${l.jawab}`);
        const x = baca(tulis(l.jawab));
        assert.ok(x && Math.abs(x.n / x.d - l.jawab) < 1e-9, `${n.id}: ${tulis(l.jawab)}`);
        assert.ok(l.salah.every(([s, w]) => Math.abs(s - l.jawab) > 1e-9 && w), `${n.id}: ${l.tanya} ${JSON.stringify(l)}`);
        assert.ok(tulis(l.jawab).replace(/\D/g, '').length <= 10);
      }
    }
  }
  assert.equal(zona.size, 30, 'setiap zona punya soal bertahap');
});

test('satu level selalu berisi lima kartu tanpa soal kembar, dan jenisnya beragam', () => {
  let ragam = 0;
  for (const n of E.NODES) for (let ulang = 0; ulang < 4; ulang++) {
    const ada = new Set<string>(), K: Kartu[] = [];
    for (let i = 0; i < SOAL_PER_LEVEL; i++) K.push(kartu(n.id, i, ada));
    assert.equal(K[0].cara, 'pilih', n.id);
    for (const k of K) if (k.cara !== 'tahap') { assert.equal(k.q.node, n.id); assert.ok(k.q.choices.some((c) => c.v === k.q.answer)); if (k.cara === 'isi') assert.ok(bisaDiisi(k.q)); }
    if (new Set(K.map((k) => k.cara)).size >= 3) ragam++;
  }
  assert.equal(URUTAN.length, SOAL_PER_LEVEL);
  assert.ok(ragam > 400, 'level yang memakai tiga jenis soal atau lebih: ' + ragam + ' dari 800');
});

test('modus ukuran sepatu: angka di kalimat sama dengan angka di gambar', () => {
  for (let i = 0; i < 200; i++) {
    const q = E.soal('d3m');
    if (q.kind === 'modus') assert.ok(q.prompt.includes((q.visual as { nilai: number[] }).nilai.join(', ')), q.prompt);
  }
});

test('catatHasil menghitung soal tanpa mencatat jebakan', () => {
  const S = baru();
  catatHasil(S, 'n1', true, '2026-12-27'); catatHasil(S, 'n1', false, '2026-12-27');
  assert.deepEqual(S.harian, { '2026-12-27': { n: { n1: [2, 1] } } });
  assert.deepEqual(S.pola, baru().pola);
});
