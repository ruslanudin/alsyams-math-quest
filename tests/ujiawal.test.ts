import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/lib/engine.ts';
import * as U from '../src/lib/ujiawal.ts';
import { baru, bonusWajib, lewatiUji, perbaikiLama, posisi, posisiZona, pulauAwal, terbuka, zonaTerbuka, type State } from '../src/lib/store.ts';

const pemain = (kelas: number): State => ({ ...baru(), id: 'x', profil: { nama: 'Dina', kelas, mode: 'gabungan', minat: 'game' } });
type Pola = (n: number, q: E.Soal) => boolean;
const kerjakan = (kelas: number, pola: Pola, tiap?: (u: U.UjiAwal, sebelum: U.UjiAwal) => void) => {
  let u = U.mulaiUji(kelas), n = 0;
  while (!u.selesai) {
    const kunci = u.q.choices.findIndex((c) => c.v === u.q.answer), salah = u.q.choices.findIndex((c) => c.v !== u.q.answer);
    const v = U.jawabUji(u, pola(n++, u.q) ? kunci : salah);
    tiap?.(v, u); u = v;
    assert.ok(n <= 34, 'uji awal berhenti paling banyak setelah 34 soal');
  }
  return u;
};
const POLA: Record<string, Pola> = { benar: () => true, salah: () => false, selang: (n) => n % 2 === 0, acak: () => Math.random() < 0.7 };

test('jumlah soal jujur: yang dikerjakan naik satu per jawaban, batasnya tidak pernah naik, dan keduanya bertemu di akhir', () => {
  for (let kelas = 1; kelas <= 9; kelas++) for (const [nama, pola] of Object.entries(POLA)) for (let ulang = 0; ulang < 3; ulang++) {
    const awal = U.batasUji(U.mulaiUji(kelas));
    assert.equal(awal, 34);
    let batas = awal;
    const u = kerjakan(kelas, pola, (v, s) => {
      assert.equal(v.catatan.length, s.catatan.length + 1);
      assert.ok(U.batasUji(v) <= batas, nama + ' kelas ' + kelas);
      if (v.zi === s.zi && !v.selesai) assert.equal(U.batasUji(v), batas, 'batas hanya turun saat satu bidang selesai');
      assert.ok(v.catatan.length <= U.batasUji(v));
      batas = U.batasUji(v);
    });
    assert.equal(U.batasUji(u), u.catatan.length);
    assert.deepEqual([...new Set(u.catatan.map((c) => c.zona))], E.ELEMEN.map((z) => z.id));
  }
});

test('uji awal yang disimpan lalu dibuka lagi berlanjut dari soal yang sama', () => {
  for (let ulang = 0; ulang < 40; ulang++) {
    let u = U.mulaiUji(5);
    for (let k = 0; k < 8 && !u.selesai; k++) u = U.jawabUji(u, 0);
    const v: U.UjiAwal = JSON.parse(JSON.stringify(u));
    assert.equal(v.q.prompt, u.q.prompt);
    assert.equal(U.batasUji(v), U.batasUji(u));
    assert.deepEqual(v.catatan.map(U.benarkah), u.catatan.map(U.benarkah));
    for (let i = 0; i < u.q.choices.length; i++) assert.equal(v.q.choices[i].v === v.q.answer, u.q.choices[i].v === u.q.answer);
  }
});

test('hasil lengkap: setiap soal tercatat dengan bidang, pilihan, jawaban benar, dan pembahasan', () => {
  for (let kelas = 1; kelas <= 9; kelas++) for (const pola of Object.values(POLA)) {
    const S = pemain(kelas), u = kerjakan(kelas, pola);
    S.ujiJalan = u; U.terapkanUji(S, u);
    const R = U.ringkasUji(S)!;
    assert.equal(S.ujiJalan, undefined);
    assert.equal(R.dari, u.catatan.length);
    assert.equal(R.benar, u.catatan.filter(U.benarkah).length);
    assert.equal(R.bidang.length, 5);
    for (const c of R.catatan) {
      assert.ok(c.q.choices.some((x) => x.v === c.q.answer));
      assert.ok((c.q.bahas ?? c.q.hints[3]).length > 5 && c.q.hints[4]);
    }
    for (const b of R.bidang) if (b.mulai && b.lulus) assert.equal(E.tangga(b.id)[b.lulus], b.mulai);
    for (const b of R.bidang) if (!b.lulus) assert.ok(!E.tangga(b.id).some((id) => S.nodes[id]?.tes), 'yang tidak lulus tidak ditandai dikuasai');
    assert.ok(R.saran === null || R.saran.mulai);
    if (R.saran) assert.ok(R.saranBuka, 'level yang disarankan sudah terbuka: ' + R.saran.mulai + ' kelas ' + kelas);
    assert.ok(JSON.stringify(S).length < 120_000, 'kemajuan tetap muat di penyimpanan browser');
  }
});

test('perkiraan tingkat: semua salah tidak dinamai kelas tertentu, semua benar tidak di bawah kelasnya', () => {
  for (let kelas = 3; kelas <= 8; kelas++) {
    const A = pemain(kelas); U.terapkanUji(A, kerjakan(kelas, POLA.salah));
    assert.equal(U.ringkasUji(A)!.tingkat, 'Belum terukur');
    const B = pemain(kelas); U.terapkanUji(B, kerjakan(kelas, POLA.benar));
    for (const b of U.ringkasUji(B)!.bidang) assert.ok(b.pulau >= E.pulauKelas(kelas), b.nama + ' kelas ' + kelas);
  }
});

const MODE = ['nasional', 'cambridge', 'gabungan'] as const;
const campur = (benarPeluang: number): Pola => () => Math.random() < benarPeluang;
/** Lemah di dua bidang, kuat di tiga bidang lain. */
const timpang: Pola = (_, q) => !['bilangan', 'geo'].includes(E.ZONA_BY[E.NODE[q.node].zona].elemen);

test('kelas 1 sampai 9 di ketiga kurikulum: anak dibawa ke pulau yang sesuai, tidak ditahan bonus atau misi pulau sebelumnya', () => {
  for (let kelas = 1; kelas <= 9; kelas++) for (const mode of MODE) for (const [nama, pola] of Object.entries({ ...POLA, lemah: campur(0.25), kuat: campur(0.9), timpang })) for (let ulang = 0; ulang < 2; ulang++) {
    const S = pemain(kelas); S.profil!.mode = mode;
    U.terapkanUji(S, kerjakan(kelas, pola));
    const R = U.ringkasUji(S)!, P = posisi(S), cocok = E.pulauMain(kelas), ket = [nama, mode, 'kelas', kelas].join(' ');
    assert.equal(R.pulau, pulauAwal(S), ket + ': peta dan hasil uji menunjuk pulau yang sama');
    // Pulau anak hanya dilewati kalau semua levelnya di sana sudah tuntas dan masih ada bidang yang mulai lebih awal.
    if (P.pulau !== R.pulau) assert.ok(R.pulau === E.PULAU_ISI.length && !R.bidang.some((b) => b.pulau === R.pulau) && R.saran, ket);
    assert.equal(S.pulau, P.pulau, ket + ': peta pulau langsung terbuka di sana');
    if (R.saran) { assert.equal(P.id, R.saran.mulai, ket + ': Lanjutkan sama dengan saran'); assert.ok(R.saranBuka, ket); }
    else assert.equal(P.pulau, E.PULAU_ISI.length, ket + ': semua bidang sudah tuntas');
    if (nama === 'benar') assert.ok(P.pulau >= cocok, ket + ': hasil sempurna tidak di bawah kelasnya');
    if (nama === 'timpang') assert.ok(R.pulau >= cocok, ket + ': dua bidang lemah tidak menarik anak ke bawah');
    if (R.bidang.some((b) => b.pulau < cocok)) assert.doesNotMatch(R.tingkat + R.banding, /[Dd]i atas/, ket + ': tidak dipuji berlebihan saat masih ada bidang yang tertinggal');
    if (nama === 'salah') assert.ok(P.pulau >= cocok - 2, ket + ': semua salah tidak dilempar ke pulau yang jauh, dapat ' + P.pulau);
    for (const b of R.bidang) {
      assert.equal(!!b.alasan, b.pulau < cocok, ket + ': bidang yang mulai lebih awal dijelaskan');
      if (b.mulai) assert.ok(terbuka(S, b.mulai), ket + ': titik mulai ' + b.nama + ' terbuka');
    }
  }
});

test('hasil sempurna kelas 9 gabungan langsung ke Kota Pythagoras, dan pulau sebelumnya tetap bisa dimainkan', () => {
  const S = pemain(9); U.terapkanUji(S, kerjakan(9, POLA.benar));
  assert.ok(bonusWajib(S)); assert.equal(posisi(S).pulau, 6); assert.equal(E.faseKelas(9), 'Fase D');
  // Kelas 8: melewati uji mulai di Gunung Fungsi, dan hasil sempurna boleh melaju satu pulau.
  const S8 = pemain(8); lewatiUji(S8); assert.equal(posisi(S8).pulau, 5);
  const T8 = pemain(8); U.terapkanUji(T8, kerjakan(8, POLA.benar)); assert.ok(posisi(T8).pulau >= 5);
  assert.ok(E.ZONA.every((z) => zonaTerbuka(S, z)));
  assert.ok(E.ZONA_BY.bilangan.bonus.every((id) => terbuka(S, id)));
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(E.faseKelas).join(), 'Fase A,Fase A,Fase B,Fase B,Fase C,Fase C,Fase D,Fase D,Fase D,Fase E,Fase F,Fase F');
});

test('bidang yang mulai lebih awal dilanjutkan sesudah pulau anak, sebelum gerbang, dan tidak pernah buntu', () => {
  for (let ulang = 0; ulang < 6; ulang++) for (const kelas of [4, 6, 8, 9]) {
    const S = pemain(kelas); U.terapkanUji(S, kerjakan(kelas, timpang));
    const bekal = U.ringkasUji(S)!.bidang.filter((b) => b.pulau < posisi(S).pulau).length;
    let langkah = 0, turun = false;
    for (; langkah < 200; langkah++) {
      const p = posisi(S), id = p.id as E.NodeId;
      if (!E.NODE[id]) break;
      assert.ok(terbuka(S, id), id + ' terbuka saat ditunjuk'); if (p.pulau < pulauAwal(S)) turun = true;
      S.nodes[id] = { bintang: 3, tes: false, main: 1 };
    }
    assert.ok(langkah < 200); if (bekal) assert.ok(turun, 'bidang yang mulai lebih awal ikut dilanjutkan');
  }
});

test('melewati uji awal membawa anak ke pulau kelasnya', () => {
  for (let kelas = 1; kelas <= 9; kelas++) for (const mode of MODE) {
    const S = pemain(kelas); S.profil!.mode = mode; lewatiUji(S);
    assert.equal(posisi(S).pulau, E.pulauMain(kelas)); assert.equal(posisi(S).id, E.zonaPulau(E.pulauMain(kelas))[0].main[0]);
    assert.equal(U.ringkasUji(S), null); assert.equal(Object.keys(S.nodes).length, 0);
  }
});

test('pemain lama yang sudah tersimpan ikut benar', () => {
  // Seperti laporan pengguna: kelas 8 gabungan, kelima zona Pulau 1 sudah 100%, misi dan bonus belum.
  for (const mode of MODE) {
    const S = pemain(8); S.profil!.mode = mode;
    const zona: Record<string, number> = {};
    for (const z of E.ELEMEN) { const n = E.awalBidang(z.id, 5); zona[z.id] = n; for (const id of E.tangga(z.id).slice(0, n - 1)) S.nodes[id] = { bintang: 0, tes: true, main: 0 }; }
    S.tes = { mulai: zona.bilangan, tanggal: '2026-12-25', zona }; S.pulau = 1; S.zona = 'bilangan';
    assert.equal(posisi(perbaikiLama(S)).pulau, 5, mode);
    assert.equal(U.ringkasUji(S)!.bidang[0].lulus, zona.bilangan - 1);
    // Semua salah di versi lama: titik mulai 1 di semua bidang.
    const L = pemain(8); L.profil!.mode = mode; L.tes = { mulai: 1, tanggal: '2026-12-25', zona: Object.fromEntries(E.ELEMEN.map((z) => [z.id, 1])) };
    assert.equal(posisi(perbaikiLama(L)).pulau, 4, mode); assert.deepEqual(perbaikiLama(structuredClone(L)), L);
    // Melewati uji di versi lama: yang belum bermain dipindah, yang sudah bermain tidak diusik.
    const A = pemain(8); A.tes = { mulai: 1, lewat: true }; assert.equal(posisi(perbaikiLama(A)).pulau, 5);
    const B = pemain(8); B.tes = { mulai: 1, lewat: true }; B.nodes[E.tangga('bilangan')[0]] = { bintang: 3, tes: false, main: 1 };
    assert.equal(posisi(perbaikiLama(B)).pulau, 1);
  }
});

test('mengulang uji awal tidak pernah mengurangi kemajuan', () => {
  const S = pemain(6);
  U.terapkanUji(S, kerjakan(6, POLA.benar));
  const zona = { ...S.tes!.zona }, buka = E.NODES.filter((n) => terbuka(S, n.id)).map((n) => n.id), pos = E.ZONA.map((z) => posisiZona(S, z));
  S.nodes[E.NODES[0].id] = { bintang: 3, tes: true, main: 2 };
  U.terapkanUji(S, kerjakan(6, POLA.salah));
  assert.deepEqual(S.tes!.zona, zona);
  assert.ok(buka.every((id) => terbuka(S, id)));
  assert.deepEqual(E.ZONA.map((z) => posisiZona(S, z)), pos);
  assert.equal(U.ringkasUji(S)!.benar, 0, 'yang ditampilkan adalah hasil uji terakhir');
});

test('hasil dari versi lama tetap bisa dibuka sebagai ringkasan', () => {
  const S = pemain(4);
  assert.equal(U.ringkasUji(S), null);
  S.tes = { mulai: 1, lewat: true };
  assert.equal(U.ringkasUji(S), null, 'yang melewati uji awal belum punya hasil');
  S.tes = { mulai: 5, tanggal: '2026-12-20', zona: Object.fromEntries(E.ELEMEN.map((z) => [z.id, 5])) };
  for (const z of E.ELEMEN) for (const id of E.tangga(z.id).slice(0, 4)) S.nodes[id] = { bintang: 0, tes: true, main: 0 };
  const R = U.ringkasUji(S)!;
  assert.equal(R.rinci, false); assert.equal(R.dari, 0); assert.equal(R.bidang[0].lulus, 4);
});

test('benar beruntun dihitung dari soal terakhir', () => {
  const u = kerjakan(4, (n) => n !== 2);
  assert.equal(U.runtunUji(u.catatan), u.catatan.length - 3);
  assert.equal(U.runtunUji(u.catatan.slice(0, 3)), 0);
});

test('soal pertidaksamaan memakai kata "memenuhi" dan pembahasannya memeriksa jawaban', () => {
  let ada = 0;
  const n5 = E.NODES.filter((n) => E.ZONA_BY[n.zona].pulau === 5);
  for (const n of n5) for (let k = 0; k < 200; k++) {
    const q = E.soal(n.id); if (!q.prompt.startsWith('Nilai x manakah')) continue;
    ada++;
    assert.match(q.prompt, /^Nilai x manakah yang memenuhi .+[<>≤≥].+\?$/);
    assert.match(q.bahas!, /itu benar\. Pertidaksamaan punya banyak penyelesaian/);
    assert.ok(q.bahas!.includes('x = ' + q.choices.find((c) => c.v === q.answer)!.label));
  }
  assert.ok(ada > 5);
});

test('huruf variabel tidak merusak kata lain di soal kalimat aljabar', () => {
  for (const n of E.NODES) for (let k = 0; k < 40; k++) {
    const q = E.soal(n.id);
    for (const t of [q.prompt, ...q.choices.flatMap((c) => [c.label, c.why ?? ''])]) assert.doesNotMatch(t, /kura[a-z]gya|kura[^n]g|a[xyab]gka|bila[^n]ga/, n.id + ': ' + t);
  }
});
