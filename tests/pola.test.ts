import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/lib/engine.ts';
import type { NodeId, Soal } from '../src/lib/engine.ts';
import { baru, type State } from '../src/lib/store.ts';
import { POLA, catatPola, contohPola, daftarKasus, jebakanSoal, kasusAktif, latihanPola, polaDari, polaDariUji, selesaiLatihan, sumberPola, tertangkap } from '../src/lib/pola.ts';
import { jawabUji, mulaiUji, terapkanUji } from '../src/lib/ujiawal.ts';

const contoh: Soal[] = E.NODES.flatMap((n) => Array.from({ length: 400 }, () => E.soal(n.id)));
const pemain = (kelas = 4): State => { const S = baru(); S.profil = { nama: 'Uji', kelas, mode: 'gabungan', minat: 'game' }; S.set.ujiBuka = true; return S; };
/** Soal yang memuat jebakan `id`, dari level `n`. */
const cari = (id: string, n?: NodeId) => contoh.find((q) => (!n || q.node === n) && jebakanSoal(q).includes(id))!;
const iJebak = (q: Soal, id: string) => q.choices.findIndex((c) => c.v !== q.answer && polaDari(q.node, c.why) === id);
const iBenar = (q: Soal) => q.choices.findIndex((c) => c.v === q.answer);

test('setiap aturan pola benar-benar cocok dengan pengecoh di mesin soal', () => {
  const pakai = new Set<string>();
  for (const q of contoh) for (const c of q.choices) if (c.why) {
    const id = polaDari(q.node, c.why);
    if (id) { const P = POLA.find((x) => x.id === id)!; pakai.add(id + P.aturan.findIndex(([n, w]) => n.test(q.node) && w.test(c.why!))); }
  }
  for (const P of POLA) P.aturan.forEach((_, i) => assert.ok(pakai.has(P.id + i), P.id + ' aturan ' + i + ' tidak pernah cocok'));
  assert.equal(new Set(POLA.map((x) => x.id)).size, POLA.length);
});
test('minimal dua pertiga pengecoh punya jenis jebakan, dan jawaban benar tidak pernah', () => {
  let ada = 0, semua = 0;
  for (const q of contoh) for (const c of q.choices) {
    if (c.v === q.answer) { assert.equal(polaDari(q.node, c.why), null); continue; }
    semua++; if (polaDari(q.node, c.why)) ada++;
  }
  assert.ok(ada / semua > 0.66, String(ada / semua));
  assert.equal(polaDari('b56', 'Belum tepat. Coba hitung sekali lagi pelan-pelan.'), null, 'alasan umum tidak dipetakan');
});
test('kalimat untuk anak ramah: yang disebut nakal selalu jebakannya', () => {
  for (const P of POLA) {
    assert.match(P.nama, /^Jebakan /);
    for (const k of [P.tipu, P.trik, P.ortu, P.rumah]) { assert.ok(k.length > 10 && k.length < 190, P.id + ': ' + k.length); assert.doesNotMatch(k, /bodoh|malas|payah|ceroboh|lemah|gagal|—|–/i); }
    assert.match(P.tipu, /\.$/); assert.match(P.trik, /[.?]"?$/); assert.match(P.rumah, /[.?]"?$/); assert.doesNotMatch(P.ortu, /\.$/);
  }
});
test('beberapa pola yang mudah tertukar dipetakan ke jenis yang tepat', () => {
  const p: [NodeId, string, string | null][] = [
    ['a41', '2x berarti 2 × x, bukan 2 + x.', 'huruf'], ['a41', 'x² berarti x × x, bukan 2 × x.', 'kuadrat'],
    ['b36', 'Pembilang dan penyebut tidak boleh langsung dijumlahkan. Samakan dulu penyebutnya.', 'jumlahpenyebut'],
    ['a55', 'Saat kedua ruas dibagi bilangan negatif, tanda pertidaksamaan harus dibalik.', 'balik'],
    ['a63', 'Urutannya tertukar. Tulis x dulu (mendatar), baru y (tegak).', 'koordinat'],
    ['u61', 'Itu luas juringnya. Busur adalah bagian dari keliling.', 'kelilingluas'],
    ['g61', 'Itu kuadrat sisinya. Akarkan dulu.', 'tengahjalan'], ['a42', 'Suku x di dalam kurung juga ikut dikurangkan.', 'kurung'],
  ];
  for (const [n, w, id] of p) assert.equal(polaDari(n, w), id, w);
});
test('satu atau dua kesalahan belum menjadi kasus, tiga menjadi kasus', () => {
  const S = pemain(), q = cari('jumlahpenyebut');
  assert.equal(catatPola(S, q, iJebak(q, 'jumlahpenyebut')), null); assert.equal(daftarKasus(S).length, 0);
  assert.equal(catatPola(S, q, iJebak(q, 'jumlahpenyebut')), null); assert.equal(kasusAktif(S, 'jumlahpenyebut'), false);
  assert.equal(catatPola(S, q, iJebak(q, 'jumlahpenyebut')), 'jumlahpenyebut', 'kasus baru dilaporkan sekali');
  assert.equal(catatPola(S, q, iJebak(q, 'jumlahpenyebut')), null, 'tidak dilaporkan lagi selama masih terbuka');
  const [k] = daftarKasus(S);
  assert.equal(k.pola.id, 'jumlahpenyebut'); assert.equal(k.kena, 4); assert.equal(k.dari, 4); assert.deepEqual(k.nodes, [q.node]);
});
test('kasus memudar sendiri kalau anak berkali-kali lolos dari jebakan yang sama', () => {
  const S = pemain(), q = cari('minus');
  for (let i = 0; i < 3; i++) catatPola(S, q, iJebak(q, 'minus'));
  assert.ok(kasusAktif(S, 'minus'));
  for (let i = 0; i < 5; i++) catatPola(S, q, iBenar(q));
  assert.equal(kasusAktif(S, 'minus'), false, '3 dari 8 kesempatan');
  for (let i = 0; i < 20; i++) catatPola(S, q, iBenar(q));
  assert.equal(S.pola!.minus!.w, '0000000000', 'hanya 10 kesempatan terakhir yang disimpan');
});
test('jebakan yang belum pernah menipu tidak disimpan, dan salah karena hal lain tidak dihitung lolos', () => {
  const S = pemain();
  for (const q of contoh.slice(0, 500)) catatPola(S, q, iBenar(q));
  assert.deepEqual(S.pola, {});
  const q = contoh.find((x) => { const j = x.choices.map((c) => (c.v === x.answer ? 'benar' : polaDari(x.node, c.why))); return j.includes('minus') && j.includes(null); })!;
  catatPola(S, q, iJebak(q, 'minus'));
  catatPola(S, q, q.choices.findIndex((c) => c.v !== q.answer && polaDari(q.node, c.why) === null));
  assert.equal(S.pola!.minus!.w, '1');
});
test('latihan setiap pola: lima soal berbeda yang semuanya memuat jebakannya', () => {
  for (const P of POLA) {
    const S = pemain(), q = cari(P.id);
    for (let i = 0; i < 3; i++) catatPola(S, q, iJebak(q, P.id));
    const L = latihanPola(S, P.id);
    assert.equal(L.length, 5, P.id);
    for (const x of L) assert.ok(jebakanSoal(x).includes(P.id), P.id + ' di ' + x.node);
    const c = contohPola(S, P.id)!;
    assert.ok(c.jebak && c.benar && c.jebak.v !== c.benar.v, P.id);
    if (sumberPola(S, P.id).length > 3) assert.ok(new Set(L.map((x) => x.node)).size > 1, P.id + ': triknya dipakai di level lain juga');
  }
});
test('latihan hanya memakai level tempat anak tertipu atau level yang sudah terbuka', () => {
  const S = pemain(1); S.set.ujiBuka = false;
  const q = cari('tengahjalan', 'u4');
  for (let i = 0; i < 3; i++) catatPola(S, q, iJebak(q, 'tengahjalan'));
  assert.ok(sumberPola(S, 'tengahjalan').every((n) => E.ZONA_BY[E.NODE[n].zona].pulau === 1));
});
test('empat dari lima benar menangkap jebakan, kurang dari itu kasusnya tetap terbuka', () => {
  const S = pemain(), q = cari('kurung');
  for (let i = 0; i < 3; i++) catatPola(S, q, iJebak(q, 'kurung'));
  assert.equal(selesaiLatihan(S, 'kurung', 3, 5), false); assert.ok(kasusAktif(S, 'kurung'));
  assert.equal(selesaiLatihan(S, 'kurung', 4, 5), true); assert.equal(kasusAktif(S, 'kurung'), false);
  assert.deepEqual(tertangkap(S).map((x) => x.pola.id), ['kurung']);
  for (let i = 0; i < 3; i++) catatPola(S, q, iJebak(q, 'kurung'));
  assert.equal(tertangkap(S).length, 0); assert.ok(daftarKasus(S)[0].muncul, 'muncul lagi setelah tiga kali');
});
test('pemain lama: hasil uji awal dibaca sekali, kemajuan lain tidak berubah', () => {
  const S = pemain(5); let u = mulaiUji(5);
  while (!u.selesai) u = jawabUji(u, u.q.choices.findIndex((c) => c.v !== u.q.answer));
  terapkanUji(S, u); delete S.pola;
  const lain = structuredClone(S); polaDariUji(S);
  assert.ok(Object.keys(S.pola!).length > 0);
  const { pola, ...sisa } = S; void pola;
  assert.deepEqual(sisa, lain);
  const p1 = structuredClone(S.pola); polaDariUji(S); assert.deepEqual(S.pola, p1);
  const B = baru(); polaDariUji(B); assert.equal(B.pola, undefined);
});
test('catatan tetap kecil walau anak bermain lama', () => {
  const S = pemain();
  for (const q of contoh) catatPola(S, q, Math.floor(Math.random() * q.choices.length));
  assert.ok(JSON.stringify(S.pola).length < 25000, String(JSON.stringify(S.pola).length));
});
