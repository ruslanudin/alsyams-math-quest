import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { NODES } from '../src/lib/engine.ts';
import { gabung, tetap } from '../src/lib/gabung.ts';
import { PESAN, VERSI_IZIN, isiKirim, kenali } from '../src/lib/awan.ts';
import { KEY, bacaPemain, buangPemain, daftarPemain, dengarSimpan, jadikanAktif, tulisPemain } from '../src/lib/kunci.ts';
import { AKUN_ADA, KEY_AKUN, bacaSesi, dengarSesi, tulisSesi, ubahSesi, type Sesi } from '../src/lib/sesi.ts';
import { baru, muat, pemainBaru, simpan, type State } from '../src/lib/store.ts';
import { mulaiTka, selesaiTka } from '../src/lib/tka.ts';

let isi: Map<string, string>;
beforeEach(() => {
  isi = new Map(); dengarSimpan(null);
  (globalThis as any).localStorage = { getItem: (k: string) => isi.get(k) ?? null, setItem: (k: string, v: string) => { isi.set(k, v); }, removeItem: (k: string) => { isi.delete(k); } };
});
const S = (x: Partial<State> = {}): State => ({ ...baru(), profil: { nama: 'Dina', kelas: 5, mode: 'dunia', minat: 'game' }, diubah: 1, ...x });
const n = (bintang: number, tes = false, main = 1) => ({ bintang, tes, main });

test('hasil belajar tidak pernah berkurang, urutan apa pun', () => {
  const a = S({ diubah: 5, xp: 100, nodes: { n1: n(3), n2: n(1) }, lencana: ['langkah'], waktu: { '2026-12-28': 600 }, misi: { selesai: true }, gerbang: { 2: { lulus: true, skor: 7, tanggal: '2026-12-20' } } });
  const b = S({ diubah: 9, xp: 80, nodes: { n1: n(1, true, 4), n3: n(2) }, lencana: ['warung', 'langkah'], waktu: { '2026-12-28': 300, '2026-12-29': 60 }, gerbang: { 2: { lulus: false, skor: 8, tanggal: '2026-12-27' } }, misi2: { selesai: true } });
  for (const H of [gabung(a, b), gabung(b, a)]) {
    assert.deepEqual(H.nodes, { n1: n(3, true, 4), n2: n(1), n3: n(2) });
    assert.equal(H.xp, 100); assert.deepEqual([...H.lencana].sort(), ['langkah', 'warung']); assert.deepEqual(H.waktu, { '2026-12-28': 600, '2026-12-29': 60 });
    assert.ok(H.misi.selesai && H.misi2?.selesai); assert.equal(H.gerbang?.[2]?.lulus, true); assert.equal(H.gerbang?.[2]?.skor, 8);
  }
  assert.equal(tetap(gabung(a, b)), tetap(gabung(b, a)), 'hasilnya sama dari perangkat mana pun');
  const H = gabung(a, b); assert.equal(tetap(gabung(H, a)), tetap(H)); assert.equal(tetap(gabung(H, H)), tetap(H), 'menggabungkan lagi tidak mengubah apa pun');
});
test('pengaturan, profil, dan pekerjaan yang belum selesai mengikuti perangkat yang terakhir dipakai', () => {
  const lama = S({ diubah: 1, set: { bacakan: true, ujiBuka: false }, ujiJalan: { kelas: 5 } as any, tka: { jalan: { i: 3 } as any }, tes: { mulai: 1, lewat: true } });
  const kini = S({ diubah: 2, set: { bacakan: false, ujiBuka: false }, profil: { nama: 'Dina', kelas: 6, mode: 'nasional', minat: 'seni' }, tka: { riwayat: [] }, tes: { mulai: 3, tanggal: '2026-12-20' } });
  const H = gabung(lama, kini);
  assert.equal(H.set.bacakan, false); assert.equal(H.profil?.kelas, 6); assert.equal(H.ujiJalan, undefined); assert.equal(H.tka?.jalan, undefined); assert.equal(H.tes?.mulai, 3);
  assert.equal(gabung({ ...lama, diubah: 9 }, kini).tes?.mulai, 3, 'uji sungguhan mengalahkan uji yang dilewati');
});
test('galeri dan riwayat disatukan tanpa kembar, walau urutan kuncinya diubah Postgres', () => {
  const k = (tanggal: string, xx = 1) => ({ tanggal, suara: { a: xx, b: 2 }, favorit: 'a', belanja: [], total: 1, kas: 2, sisa: 1 });
  const balik = { sisa: 1, kas: 2, total: 1, belanja: [], favorit: 'a', suara: { b: 2, a: 1 }, tanggal: '2026-12-01' };
  assert.deepEqual(gabung(S({ galeri2: [k('2026-12-05', 9), k('2026-12-01')] }), S({ galeri2: [balik] })).galeri2?.map((x) => x.tanggal), ['2026-12-05', '2026-12-01']);
});
test('rangkaian hari dan catatan harian memakai yang paling lengkap', () => {
  const a = S({ streak: { n: 4, last: '2026-12-28', shieldWeek: null }, harian: { '2026-12-28': { n: { n1: [5, 4] }, p: { x: 2 } } } }), b = S({ streak: { n: 1, last: '2026-12-29', shieldWeek: null }, harian: { '2026-12-28': { n: { n1: [3, 3], n2: [5, 5] }, k: ['n2'] } } });
  const H = gabung(a, b); assert.equal(H.streak.last, '2026-12-29'); assert.deepEqual(H.harian?.['2026-12-28'], { n: { n1: [5, 4], n2: [5, 5] }, p: { x: 2 }, k: ['n2'] });
});
test('kemajuan yang sangat lengkap masih muat di batas ukuran database', () => {
  const X = S({ nodes: Object.fromEntries(NODES.map((x) => [x.id, n(3, true, 40)])), stat: Object.fromEntries(NODES.map((x) => [x.id, { soal: 200, pertama: 150, bantu: 30 }])) });
  X.harian = Object.fromEntries(Array.from({ length: 70 }, (_, i) => ['2026-10-' + i, { n: Object.fromEntries(NODES.slice(0, 40).map((x) => [x.id, [10, 9]])) as any }]));
  X.tka = { jalan: mulaiTka('smp', 'penuh', true) }; selesaiTka(X, '2026-12-29'); X.tka!.jalan = mulaiTka('sd', 'penuh', true);
  const besar = JSON.stringify(isiKirim(X)).length; assert.ok(besar < 700_000, 'besarnya ' + besar);
});
test('penanda perangkat tidak ikut dikirim ke akun', () => {
  const D = isiKirim(S({ id: 'p1', anakId: 'u1', xp: 3 })) as State; assert.ok(!('id' in D) && !('anakId' in D)); assert.equal(D.xp, 3);
});
test('galat dari Supabase dan jaringan diterjemahkan', () => {
  assert.equal(kenali({ code: 'invalid_credentials', status: 400 }), 'salah'); assert.equal(kenali({ code: 'otp_expired', status: 403 }), 'kode'); assert.equal(kenali({ status: 429 }), 'batas'); assert.equal(kenali({ code: '42501' }), 'izin');
  assert.equal(kenali({ code: 'P0001', message: 'perlu_masuk_lagi' }), 'masukLagi'); assert.equal(kenali({ message: 'TypeError: Failed to fetch' }), 'luring'); assert.equal(kenali({ name: 'AuthRetryableFetchError', status: 0, message: 'x' }), 'luring'); assert.equal(kenali({ name: 'AuthRetryableFetchError', status: 503, message: 'x' }), 'lain'); assert.equal(kenali(null), 'lain');
  for (const p of Object.values(PESAN)) assert.match(p, /\.$/);
});
test('sesi di perangkat: isi rusak dianggap belum masuk, dan objeknya tetap sama selama tidak berubah', () => {
  isi.set(KEY_AKUN, '{rusak'); assert.equal(bacaSesi(), null);
  const X: Sesi = { uid: 'u', email: 'e', cara: 'email', izin: null, anak: [], tunggu: [] }; let kali = 0; const lepas = dengarSesi(() => kali++);
  tulisSesi(X); assert.equal(bacaSesi(), bacaSesi()); ubahSesi({ izin: 'x' }); assert.equal(bacaSesi()?.izin, 'x'); tulisSesi(null); assert.equal(bacaSesi(), null); assert.equal(kali, 3); lepas();
  assert.equal(AKUN_ADA, false, 'tanpa alamat Supabase, akun tidak tampil');
});
test('membaca, menulis, dan membuang pemain tanpa mengganti siapa yang aktif', () => {
  const a = pemainBaru(); a.profil = S().profil; jadikanAktif(a); const b = { ...S({ xp: 7 }), id: 'a-1', anakId: '1' };
  assert.ok(tulisPemain(b)); assert.deepEqual(daftarPemain().map((p) => [p.id, p.aktif, p.anakId]), [[a.id, true, undefined], ['a-1', false, '1']]); assert.equal(bacaPemain<State>('a-1')?.xp, 7);
  tulisPemain({ ...a, id: a.id!, xp: 9 }); assert.equal(muat().xp, 9); buangPemain('a-1'); assert.equal(bacaPemain('a-1'), null); buangPemain(a.id!); assert.equal(isi.has(KEY), false);
});
test('setiap simpan memberi tahu siapa yang berubah dan kapan', () => {
  const x: unknown[] = []; dengarSimpan((id, anak) => x.push([id, anak])); const a = { ...S(), id: 'p1', anakId: 'u1' }; simpan(a); assert.deepEqual(x, [['p1', 'u1']]); assert.ok(muat().diubah! > 1e12);
});
test('database: setiap tabel dikunci per keluarga, dan data anak menuntut izin yang berlaku', () => {
  const d = new URL('../supabase/migrations/', import.meta.url), sql = readdirSync(d).map((f) => readFileSync(new URL(f, d), 'utf8')).join('\n').replace(/--.*$/gm, '');
  const tabel = [...sql.matchAll(/create table if not exists public\.(\w+)/g)].map((m) => m[1]); assert.deepEqual(tabel, ['izin', 'anak', 'kemajuan']);
  for (const t of tabel) { assert.match(sql, new RegExp('alter table public\\.' + t + ' enable row level security')); assert.match(sql, new RegExp('create policy "[^"]+" on public\\.' + t)); }
  assert.match(sql, /revoke all on public\.izin, public\.anak, public\.kemajuan from anon, authenticated/); assert.doesNotMatch(sql, /grant [^;]* to [^;]*\banon\b/);
  assert.equal(sql.match(/with check [^;]*izin_berlaku\(\)/g)?.length, 2);
  for (const f of sql.split('create or replace function').slice(1)) assert.match(f, /set search_path = ''/);
  assert.ok(VERSI_IZIN.length <= 20);
});
test('gaya halaman akun: light-dark() hanya di dalam @supports', () => {
  const css = readFileSync(new URL('../src/components/akun/akun.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.match(css, /light-dark\(/); assert.doesNotMatch(css.split('\n').filter((b) => !b.startsWith('@supports')).join('\n'), /light-dark\(/);
});
