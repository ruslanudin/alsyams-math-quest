/* Uji empat zona baru: setiap kunci jawaban dihitung ulang dari soal dan gambarnya, tanpa memakai kunci dari mesin. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/lib/engine.ts';
import { NODES1B } from '../src/lib/pulau1b.ts';
import * as G from '../src/lib/gfx.ts';
import type { Soal, Tok, VisualZona } from '../src/lib/engine.ts';

const kunci = (t: Tok) => t.s + '-' + t.c;
const jumlah = (s: string) => s.split('+').map((x) => Number(x.trim())).reduce((a, b) => a + b, 0);
const vz = (q: Soal) => q.visual as VisualZona;

// Periode terkecil dari urutan yang sebagian kosong (null), dihitung dari awal.
function periode(seq: (Tok | null)[]): number {
  for (let p = 1; p < seq.length; p++) {
    let ok = true;
    for (let i = 0; i < seq.length && ok; i++) for (let j = i + p; j < seq.length; j += p) {
      if (seq[i] && seq[j] && kunci(seq[i] as Tok) !== kunci(seq[j] as Tok)) { ok = false; break; }
    }
    if (ok) return p;
  }
  return seq.length;
}
function isiPola(seq: (Tok | null)[]): string {
  const p = periode(seq), i = seq.indexOf(null);
  for (let j = i % p; j < seq.length; j += p) if (seq[j]) return kunci(seq[j] as Tok);
  throw new Error('pola tidak bisa dilengkapi');
}
// Simetri dihitung ulang dari titik sudut: bayangan himpunan titik harus sama dengan himpunannya.
function simetris(titik: number[][], garis: 'v' | 'h'): boolean {
  const xs = titik.map((p) => p[0]), ys = titik.map((p) => p[1]);
  const mx = Math.min(...xs) + Math.max(...xs), my = Math.min(...ys) + Math.max(...ys);
  const k = (p: number[]) => p[0].toFixed(2) + ',' + p[1].toFixed(2);
  const asli = new Set(titik.map(k));
  return titik.every((p) => asli.has(k(garis === 'v' ? [mx - p[0], p[1]] : [p[0], my - p[1]])));
}
const DETIK: Record<string, number> = { detik: 1, menit: 60, jam: 3600, hari: 86400, minggu: 604800, bulan: 2592000, tahun: 31536000 };
const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
const SISI: Record<string, number> = { segitiga: 3, persegi: 4, persegiPanjang: 4, segiLima: 5, segiEnam: 6 };

function hitungUlang(q: Soal): number | string {
  const p = q.prompt, v = vz(q);
  let m: RegExpMatchArray | null;
  switch (q.kind) {
    case 'polaNext': case 'polaTengah': return isiPola((v as { seq: (Tok | null)[] }).seq);
    case 'polaSatuan': return periode((v as { seq: Tok[] }).seq);
    case 'samaKanan': m = p.match(/^(\d+) = (\d+) \+ __$/)!; return +m[1] - +m[2];
    case 'duaSisi': m = p.match(/^(\d+) \+ (\d+) = __ \+ (\d+)$/)!; return +m[1] + +m[2] - +m[3];
    case 'kiriKosong': m = p.match(/^__ = (\d+) \+ (\d+)$/)!; return +m[1] + +m[2];
    case 'benarSalah': { const [l, r] = p.replace('Benar atau salah? ', '').split('='); return jumlah(l) === jumlah(r) ? 'benar' : 'salah'; }
    case 'kali': m = p.match(/^(\d+) × (\d+) = \?$/)!; return +m[1] * +m[2];
    case 'kelompok': m = p.match(/Ada (\d+) kelompok\. Setiap kelompok berisi (\d+)/)!; return +m[1] * +m[2];
    case 'ulangKali': { const [l, r] = p.split('='); return jumlah(l) / +r.split('×')[1]; }
    case 'panjang': case 'tinggi': case 'tidakRata': {
      const ps = (v as { pita: { c: string; p: number }[] }).pita;
      const cari = /panjang|tinggi/.test(p.split(' ').slice(-1)[0]) ? Math.max(...ps.map((x) => x.p)) : Math.min(...ps.map((x) => x.p));
      return ps.find((x) => x.p === cari)!.c;
    }
    case 'timbang2': { const t = (v as { t: { kiri: string; kanan: string; turun: string }[] }).t[0]; const berat = t.turun === 'kiri' ? t.kiri : t.kanan; return /berat/.test(p) ? berat : berat === t.kiri ? t.kanan : t.kiri; }
    case 'timbang3': {
      const ts = (v as { t: { kiri: string; kanan: string; turun: string }[] }).t;
      const menang: Record<string, number> = {}, kalah: Record<string, number> = {};
      for (const t of ts) { const b = t.turun === 'kiri' ? t.kiri : t.kanan, r = b === t.kiri ? t.kanan : t.kiri; menang[b] = (menang[b] || 0) + 1; kalah[r] = (kalah[r] || 0) + 1; }
      const semua = Object.keys({ ...menang, ...kalah });
      return /berat/.test(p) ? semua.find((x) => !kalah[x])! : semua.find((x) => !menang[x])!;
    }
    case 'gelas': { const isi = (v as { isi: number[] }).isi; return 'ABC'[isi.indexOf(/banyak/.test(p) ? Math.max(...isi) : Math.min(...isi))]; }
    case 'ukurHitung': return (v as { baris: { p: number }[] }).baris[0].p;
    case 'selisihUkur': { const b = (v as { baris: { p: number }[] }).baris; m = p.match(/(\d+) \w+\. Panjang \w+ (\d+)/)!; assert.equal(+m[1], b[0].p); assert.equal(+m[2], b[1].p); return b[0].p - b[1].p; }
    case 'satuanBeda': { m = p.match(/dan (?:jengkal|langkah kaki) (.+?)\. .*lebih (besar|kecil)\?$/)!; const kecil = m[1]; const besar = p.match(/dengan (?:jengkal|langkah kaki) (.+?) dan/)![1]; return m[2] === 'besar' ? kecil : besar; }
    case 'kiraUkur': { const n = (v as { baris: { p: number }[] }).baris[0].p; return q.choices.map((c) => c.v as number).sort((a, b) => Math.abs(a - n) - Math.abs(b - n))[0]; }
    case 'lebihLama': { m = p.match(/lebih (lama|sebentar): (.+) atau (.+)\?$/)!; const d = (s: string) => E.KEGIATAN.find((k) => k.nama === s)!.detik; const lama = d(m[2]) > d(m[3]) ? m[2] : m[3]; return m[1] === 'lama' ? lama : lama === m[2] ? m[3] : m[2]; }
    case 'satuanWaktu': { m = p.match(/lebih (lama|sebentar): 1 (\w+) atau 1 (\w+)\?$/)!; const lama = DETIK[m[2]] > DETIK[m[3]] ? m[2] : m[3]; return '1 ' + (m[1] === 'lama' ? lama : lama === m[2] ? m[3] : m[2]); }
    case 'hari': {
      m = p.match(/^Dua hari sesudah (\w+)/);
      if (m) return HARI[(HARI.indexOf(m[1]) + 2) % 7];
      m = p.match(/^Hari (sesudah|sebelum) (\w+)/)!;
      return HARI[(HARI.indexOf(m[2]) + (m[1] === 'sesudah' ? 1 : 6)) % 7];
    }
    case 'jam': { const j = v as { h: number; m: number }; return j.h + '.' + String(j.m).padStart(2, '0'); }
    case 'jumlahUang': return (v as { kiri: number[] }).kiri.reduce((a, b) => a + b, 0);
    case 'bandingUang': { const u = v as { kiri: number[]; kanan: number[] }; const a = u.kiri.reduce((x, y) => x + y, 0), b = u.kanan.reduce((x, y) => x + y, 0); return a > b ? 'kiri' : a < b ? 'kanan' : 'sama'; }
    case 'namaBangun': return (v as { s: string }).s;
    case 'sisi': case 'sudut': return SISI[(v as { s: string }).s];
    case 'cariBangun': { const nama = p.match(/^Mana yang (.+)\?$/)![1]; const c = q.choices.filter((x) => E.BANGUN[(x.gambar as { s: string }).s].nama === nama); assert.equal(c.length, 1, p); return (c[0].gambar as { s: string }).s; }
    case 'namaRuang': return (v as { s: string }).s;
    case 'bendaRuang': return E.BENDA3[(v as { id: string }).id].ruang;
    case 'datarRuang': { const c = q.choices.filter((x) => x.gambar?.type === 'ruang'); assert.equal(c.length, 1); return (c[0].gambar as { s: string }).s; }
    case 'berapaPotong': return E.FIGUR[(v as { f: string }).f].potong.length;
    case 'bentukPotong': {
      const ps = E.FIGUR[(v as { f: string }).f].potong.map(E.bentukPotongan);
      assert.equal(new Set(ps).size, 1, 'potongan harus sebentuk');
      return ps[0];
    }
    case 'gabung': {
      // Bentuk gabungan dari titik-titik luar: kotak pembatas yang terisi penuh adalah segi empat.
      const bag = E.GABUNG[(v as { g: string }).g].bagian;
      const luas = (pg: number[][]) => Math.abs(pg.reduce((s, a, i) => s + a[0] * pg[(i + 1) % pg.length][1] - pg[(i + 1) % pg.length][0] * a[1], 0)) / 2;
      const all = bag.flat(), xs = all.map((a) => a[0]), ys = all.map((a) => a[1]);
      const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
      const total = bag.reduce((s, pg) => s + luas(pg), 0);
      if (Math.abs(total - w * h) < 1e-6) return Math.abs(w - h) < 1e-6 ? 'persegi' : 'persegiPanjang';
      if (Math.abs(total - (w * h) / 2) < 1e-6) return 'segitiga';
      throw new Error('bentuk gabungan tak dikenal');
    }
    case 'kanan': case 'kiri': { const a = (v as { atas: string[] }).atas; m = p.match(/sebelah (kanan|kiri) (\w+)\?$/)!; return a[a.indexOf(m[2]) + (m[1] === 'kanan' ? 1 : -1)]; }
    case 'antara': { const a = (v as { atas: string[] }).atas; m = p.match(/antara (\w+) dan (\w+)\?$/)!; const i = a.indexOf(m[1]), j = a.indexOf(m[2]); assert.equal(Math.abs(i - j), 2); return a[(i + j) / 2]; }
    case 'atasBawah': { const r = v as { atas: string[]; bawah: string[] }; m = p.match(/di (atas|bawah) (\w+)\?$/)!; return m[1] === 'atas' ? r.atas[r.bawah.indexOf(m[2])] : r.bawah[r.atas.indexOf(m[2])]; }
    case 'garisSimetri': { const s = v as { f: string; garis: 'v' | 'h' }; return simetris(E.SIMETRI[s.f].titik, s.garis) ? 'ya' : 'tidak'; }
    case 'cariSimetri': {
      const garis = /tegak/.test(p) ? 'v' : 'h';
      const c = q.choices.filter((x) => simetris(E.SIMETRI[(x.gambar as { f: string }).f].titik, garis));
      assert.equal(c.length, 1, 'harus tepat satu yang simetris: ' + p);
      return (c[0].gambar as { f: string }).f;
    }
    case 'bukanKelompok': {
      const toks = q.choices.map((c) => (c.gambar as { t: Tok }).t);
      for (const sifat of ['s', 'c'] as const) {
        const hit: Record<string, number> = {};
        for (const t of toks) hit[t[sifat]] = (hit[t[sifat]] || 0) + 1;
        if (Object.values(hit).includes(3)) return kunci(toks.find((t) => hit[t[sifat]] === 1)!);
      }
      throw new Error('tidak ada kelompok');
    }
    case 'hitungWarna': { const w = p.match(/berwarna (\w+)\?$/)![1]; return (v as { items: Tok[] }).items.filter((t) => t.c === w).length; }
    case 'hitungBentuk': { const b = p.match(/Ada berapa (\w+)\?$/)![1]; return (v as { items: Tok[] }).items.filter((t) => t.s === b).length; }
    case 'palingBanyak': {
      const sifat = /^Warna/.test(p) ? 'c' : 's', hit: Record<string, number> = {};
      for (const t of (v as { items: Tok[] }).items) hit[t[sifat]] = (hit[t[sifat]] || 0) + 1;
      const mx = Math.max(...Object.values(hit)); const top = Object.keys(hit).filter((k) => hit[k] === mx); assert.equal(top.length, 1); return top[0];
    }
    case 'turusKe': { const n = +p.match(/menunjukkan (\d+)/)![1]; const c = q.choices.filter((x) => (x.gambar as { n: number }).n === n); assert.equal(c.length, 1); return c[0].v as number; }
    case 'bacaTurus': { const b = (v as { baris: { label: string; n: number }[] }).baris; return b.find((x) => x.label === p.match(/memilih (\w+)\?$/)![1])!.n; }
    case 'palingTurus': { const b = (v as { baris: { label: string; n: number }[] }).baris; const ns = b.map((x) => x.n); const t = /banyak/.test(p) ? Math.max(...ns) : Math.min(...ns); assert.equal(ns.filter((x) => x === t).length, 1); return b.find((x) => x.n === t)!.label; }
    case 'totalTurus': return (v as { baris: { n: number }[] }).baris.reduce((s, x) => s + x.n, 0);
    case 'bacaPikto': { const b = (v as { baris: { id: string; n: number }[] }).baris; return b.find((x) => x.id === p.match(/suka (\w+)\?$/)![1])!.n; }
    case 'palingPikto': { const b = (v as { baris: { id: string; n: number }[] }).baris; const ns = b.map((x) => x.n); const t = /banyak/.test(p) ? Math.max(...ns) : Math.min(...ns); assert.equal(ns.filter((x) => x === t).length, 1); return b.find((x) => x.n === t)!.id; }
    case 'selisihPikto': { const b = (v as { baris: { id: string; n: number }[] }).baris; m = p.match(/suka (\w+) daripada (\w+)\?$/)!; return b.find((x) => x.id === m![1])!.n - b.find((x) => x.id === m![2])!.n; }
    case 'hasilMungkin': return q.choices.find((c) => / atau /.test(c.label))!.v as string;
    case 'catatKoin': { const h = (v as { hasil: string[] }).hasil; return h.filter((x) => x === (/gambar\?$/.test(p) ? 'G' : 'A')).length; }
    case 'seringKoin': { const h = (v as { hasil: string[] }).hasil; const g = h.filter((x) => x === 'G').length, a = h.length - g; return g > a ? 'gambar' : g < a ? 'angka' : 'sama'; }
    case 'teraturAcak': return periode((v as { seq: Tok[] }).seq) <= 4 ? 'teratur' : 'acak';
  }
  throw new Error('jenis soal tidak dikenal: ' + q.kind);
}

const YA_TIDAK = new Set(['ya', 'tidak', 'benar', 'salah']);
const ZONA_BARU = E.NODES.filter((n) => n.zona !== 'bilangan' && E.ZONA_BY[n.zona].pulau === 1 && !NODES1B.includes(n));

for (const node of ZONA_BARU) {
  test('kunci, pilihan, dan petunjuk: ' + node.title, () => {
    const jenis = new Set<string>();
    for (let i = 0; i < 2500; i++) {
      const q = E.soal(node.id);
      jenis.add(q.kind);
      assert.equal(q.node, node.id);
      assert.equal(q.answer, hitungUlang(q), q.prompt);
      const vs = q.choices.map((c) => c.v);
      assert.equal(new Set(vs).size, vs.length, 'pilihan kembar: ' + q.prompt + ' ' + vs.join('|'));
      assert.equal(new Set(q.choices.map((c) => c.label)).size, vs.length, 'label kembar: ' + q.prompt);
      assert.equal(vs.filter((x) => x === q.answer).length, 1, 'jawaban harus ada tepat satu: ' + q.prompt);
      assert.ok(q.choices.length >= 2 && q.choices.length <= 4);
      assert.ok(vs.every((x) => typeof x !== 'number' || (x >= 0 && Number.isInteger(x))), 'pilihan negatif: ' + q.prompt);
      assert.ok(q.choices.every((c) => c.v === q.answer || c.why), 'pengecoh tanpa penjelasan: ' + q.prompt);
      assert.ok(q.choices.every((c) => c.v !== q.answer || c.why == null), 'jawaban benar tidak perlu penjelasan salah');
      assert.equal(q.hints.length, 5);
      const semua = q.prompt + (q.say || '') + q.hints.join('') + q.choices.map((c) => c.label + (c.why || '')).join('');
      assert.ok(!/undefined|NaN|\[object/.test(semua), 'teks rusak: ' + q.prompt + ' | ' + semua.slice(0, 300));
      assert.ok(q.hintVisual, 'gambar bantu wajib ada');
      // Petunjuk 1 sampai 4 tidak membocorkan jawaban.
      const ansLabel = q.choices.find((c) => c.v === q.answer)!.label;
      if (typeof q.answer === 'number') {
        for (let k = 0; k < 4; k++) assert.ok(!new RegExp('(=|jadi|adalah|sampai di|menjadi)\\s*' + q.answer + '(\\D|$)').test(q.hints[k]), 'petunjuk ' + (k + 1) + ' membocorkan: ' + q.prompt + ' | ' + q.hints[k]);
      } else if (!YA_TIDAK.has(String(q.answer)) && !q.prompt.toLowerCase().includes(ansLabel.toLowerCase())) {
        for (let k = 0; k < 4; k++) assert.ok(!q.hints[k].toLowerCase().includes(ansLabel.toLowerCase()), 'petunjuk ' + (k + 1) + ' menyebut jawaban "' + ansLabel + '": ' + q.prompt + ' | ' + q.hints[k]);
      }
      // Gambar soal, gambar bantu, dan gambar pilihan bisa digambar.
      for (const g of [q.visual, q.hintVisual, ...q.choices.map((c) => c.gambar)]) {
        if (!g) continue;
        const s = G.visual(g);
        assert.ok(s.startsWith('<svg') && s.endsWith('</svg>') && !/undefined|NaN/.test(s), 'gambar rusak ' + g.type + ': ' + q.prompt);
      }
    }
    assert.ok(jenis.size >= 2 || node.id === 'uj', 'variasi jenis soal terlalu sedikit di ' + node.id);
  });
}

test('data simetri cocok dengan perhitungan', () => {
  for (const [k, f] of Object.entries(E.SIMETRI)) {
    assert.equal(simetris(f.titik, 'v'), f.v, k + ' tegak');
    assert.equal(simetris(f.titik, 'h'), f.h, k + ' mendatar');
  }
});

test('tes penempatan per zona (bagian Pulau 1 dari tangga lintas pulau)', () => {
  const sim = (kelas: number, zona: E.ZonaId, fn: (l: number) => boolean) => { const t = E.tesBaru(kelas, zona); while (!t.selesai) { E.tesSoal(t); E.tesJawab(t, fn(t.level)); } return { t, h: E.tesHasil(t) }; };
  for (const z of E.zonaPulau(1).filter((x) => x.id !== 'bilangan')) {
    const T = E.tangga(z.id).length, M = Math.min(T, 6);
    assert.equal(sim(1, z.id, () => true).h.mulai, M + 1, z.id + ' semua benar');
    assert.equal(sim(1, z.id, () => true).t.n, M, z.id + ' banyak soal');
    assert.equal(sim(1, z.id, () => false).h.mulai, 1, z.id + ' semua salah');
    assert.equal(sim(2, z.id, () => false).h.mulai, 1, z.id + ' kelas 2 salah');
    assert.equal(sim(2, z.id, (l) => l <= 2).h.mulai, 3, z.id + ' kelas 2 sampai level 2');
    assert.equal(sim(1, z.id, (l) => l <= 1).h.mulai, 2, z.id + ' kelas 1 sampai level 1');
    for (let i = 0; i < 300; i++) { const r = sim(1 + (i % 2), z.id, () => Math.random() < 0.5); assert.ok(r.t.n <= 6 && r.h.mulai >= 1 && r.h.mulai <= T + 1); }
  }
});

test('setiap level punya zona, dan setiap zona punya level yang terdaftar', () => {
  const ids = new Set(E.NODES.map((n) => n.id));
  for (const z of E.ZONA) {
    for (const id of [...z.main, ...z.bonus, ...z.seq]) { assert.ok(ids.has(id), id); assert.equal(E.NODE[id].zona, z.id); }
    assert.equal(new Set(z.seq).size, E.wajibZona(z).length + z.bonus.length);
    for (const b of z.bonus) { assert.ok(E.NODE[b].bonus); assert.ok(z.syarat[b] && z.main.includes(z.syarat[b]!)); }
    for (const m of E.wajibZona(z)) assert.ok(!E.NODE[m].bonus);
    for (const m of z.sisip ?? []) assert.ok(z.syarat[m] && z.main.includes(z.syarat[m]!) && !z.main.includes(m));
  }
  assert.equal(E.NODES.length, E.ZONA.reduce((s, z) => s + z.seq.length, 0));
});

test('aturan buka level dan lencana per zona', async () => {
  const St = await import('../src/lib/store.ts');
  const S = St.baru();
  S.profil = { nama: 'Uji', kelas: 1, mode: 'nasional', minat: 'game' };
  for (const z of E.zonaPulau(1)) {
    assert.ok(St.terbuka(S, z.main[0]), 'level pertama ' + z.id + ' terbuka');
    for (const id of z.main.slice(1)) assert.ok(!St.terbuka(S, id), id + ' masih terkunci');
    for (const b of z.bonus) assert.ok(!St.terbuka(S, b), b + ' masih terkunci');
  }
  const kuasaiSemua = (z: E.InfoZona, ids: E.NodeId[]) => { for (const id of ids) S.nodes[id] = { bintang: 2, tes: false, main: 1 }; void z; };
  const alj = E.ZONA_BY.aljabar;
  kuasaiSemua(alj, alj.main);
  assert.ok(St.terbuka(S, 'ab'), 'bonus terbuka setelah syaratnya');
  assert.deepEqual(St.cekLencana(S).filter((x) => x === 'aljabar'), ['aljabar'], 'mode nasional: bonus tidak wajib');
  const S2 = St.baru(); S2.profil = { nama: 'Uji', kelas: 1, mode: 'dunia', minat: 'game' };
  for (const id of alj.main) S2.nodes[id] = { bintang: 2, tes: false, main: 1 };
  assert.ok(!St.cekLencana(S2).includes('aljabar'), 'mode gabungan: bonus wajib');
  assert.equal(St.posisiZona(S2, alj), 'ab');
  S2.nodes.ab = { bintang: 2, tes: false, main: 1 };
  assert.ok(St.cekLencana(S2).includes('aljabar'));
  for (const z of E.zonaPulau(1)) for (const id of z.seq) S2.nodes[id] = { bintang: 3, tes: false, main: 1 };
  S2.misi.selesai = true;
  const l = St.cekLencana(S2);
  for (const k of ['bilangan', 'ukur', 'geo', 'data', 'warung', 'pulau']) assert.ok(S2.lencana.includes(k), k);
  void l;
  assert.equal(St.posisi(S2).id, 'gerbang');
});
