/* Uji level lanjutan Kota Pythagoras: setiap kunci dihitung ulang dari kalimat dan gambarnya, tanpa memakai kunci dari mesin. */
import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/lib/engine.ts';
import * as G from '../src/lib/gfx.ts';
import type { NodeId, Soal } from '../src/lib/engine.ts';
import { NODES6B } from '../src/lib/pulau6b.ts';

/** Pecahan tepat bertanda: pembilang dan penyebut bulat, penyebut positif. */
type P = [number, number];
const fpb = (a: number, b: number): number => (b ? fpb(b, a % b) : Math.abs(a));
const baca = (s: string): P => {
  const m = s.trim().match(/^(−?)(?:(\d+) )?(\d[\d.]*)(?:,(\d+))?(?:\/(\d+))?$/); assert.ok(m, 'bukan bilangan: ' + s);
  const t = m![1] ? -1 : 1, b = +m![3].replace(/\./g, ''); if (m![5]) return [t * (+(m![2] ?? 0) * +m![5] + b), +m![5]];
  const p = 10 ** (m![4]?.length ?? 0); return [t * (b * p + +(m![4] ?? 0)), p];
};
const sama = (a: P, b: P) => a[0] * b[1] === b[0] * a[1];
const rapi = ([a, b]: P): P => (b < 0 ? [-a, -b] : [a, b]);
const hit = (a: P, op: string, b: P): P => rapi(op === '+' ? [a[0] * b[1] + b[0] * a[1], a[1] * b[1]] : op === '−' ? [a[0] * b[1] - b[0] * a[1], a[1] * b[1]] : op === '×' ? [a[0] * b[0], a[1] * b[1]] : [a[0] * b[1], a[1] * b[0]]);
const dua = (s: string): P => { const m = s.match(/^(\S+(?: \d+\/\d+)?) ([+−×:]) \(?(−?[^()]+)\)? = \?$/); assert.ok(m, s); return hit(baca(m![1]), m![2], baca(m![3])); };
const ang = (s: string) => (s.replace(/(\d)\.(?=\d{3})/g, '$1').match(/−?\d+/g) ?? []).map((x) => +x.replace('−', '-'));
const satu = (q: Soal, f: (v: string) => boolean) => { const c = q.choices.filter((x) => f(String(x.v))); assert.equal(c.length, 1, q.prompt + ' ' + q.choices.map((x) => x.v)); return c[0].v; };
/** Rumus tertulis menjadi fungsi dari semua besarannya. */
const NAMA = ['V', 'K', 'L', 'F', 'C', 'p', 'l', 't', 's', 'v', 'u', 'a', 'r', 'x', 'y', 'b', 'c', 'Q'];
const nilai = (e: string, N: Record<string, number>): number => {
  let js = e.replace(/(\d),(\d)/g, '$1.$2').replace(/−/g, '-').replace(/×/g, '*').replace(/:/g, '/').replace(/π/g, 'Q').replace(/²/g, '**2').replace(/³√/g, 'cb#').replace(/³/g, '**3').replace(/√/g, 'rt#');
  js = js.replace(/#(\([^()]*(?:\([^()]*\)[^()]*)*\)|\w+)/g, '($1)');
  assert.match(js, /^[\w\s().*/+-]+$/, js);
  return Function(...NAMA, 'rt', 'cb', 'return ' + js)(...NAMA.map((n) => (n === 'Q' ? 3.14 : (N[n] ?? 0))), Math.sqrt, Math.cbrt) as number;
};
const dekat = (a: number, b: number) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a));
/** Isi semua besaran di kanan rumus dengan bilangan acak, lalu hitung sisi kirinya. */
const contohN = (r: string) => { const [ki, ka] = r.split(' = '), N: Record<string, number> = {}; for (const h of ka.match(/[a-zA-Z]/g)!) N[h] ??= 2 + Math.random() * 7; const v = nilai(ka, N); if (ki === 'c²') N.c = Math.sqrt(v); else N[ki] = v; return N; };
const titik = (s: string) => s.match(/\((−?\d+), (−?\d+)\)/)!.slice(1).map((x) => +x.replace('−', '-'));
const tulis = (p: number[]) => '(' + p.map((x) => String(x).replace('-', '−')).join(', ') + ')';
const SEGI: Record<string, number> = { 'segitiga sama sisi': 3, persegi: 4, 'segi lima': 5, 'segi enam': 6, 'segi tujuh': 7, 'segi delapan': 8, 'segi sembilan': 9, 'segi sepuluh': 10, 'segi dua belas': 12 };
const segi = (p: string) => { const k = Object.keys(SEGI).filter((x) => p.includes(x)); assert.equal(k.length, 1, p); return SEGI[k[0]]; };
/** Banyak sumbu simetri segi-n beraturan, dihitung dengan mencerminkan titik sudutnya. */
const sumbu = (n: number) => { const t = Array.from({ length: n }, (_, i) => (360 / n) * i), cocok = (d: number) => t.every((x) => t.some((y) => { const s = (((2 * d - x - y) % 360) + 360) % 360; return Math.min(s, 360 - s) < 1e-6; })); let k = 0; for (let i = 0; i < 2520; i++) if (cocok((i * 180) / 2520)) k++; return k; };
const putaran = (n: number) => { const t = Array.from({ length: n }, (_, i) => (360 / n) * i), L: number[] = []; for (let d = 1; d <= 360; d++) if (t.every((x) => t.some((y) => Math.abs(((x + d - y) % 360 + 360) % 360) < 1e-6))) L.push(d); return L; };
const TANYA: [string, RegExp][] = [
  ['simetri sebuah tabung', /^Tak terhingga$/], ['simetri sebuah kerucut', /^Tak terhingga$/], ['Balok dengan panjang', /^3$/], ['Kubus punya', /^9$/], ['memotong bola', /saling mencerminkan$/],
  ['ke-1, ke-3, dan ke-5', /^Segitiga sama sisi$/], ['Dua garis tengah', /^Persegi$/], ['segi delapan beraturan?', /^Lukis garis sumbu/], ['Mengapa bukaan jangka', /enam segitiga sama sisi$/], ['membagi dua setiap busurnya', /^Segi dua belas/], ['langkah pertama melukis', /^Lukis lingkaran$/],
];

function hitungUlang(q: Soal): number | string {
  const p = q.prompt, A = ang(p);
  switch (q.kind) {
    case 'tambahNeg': case 'kurangNeg': case 'kaliNeg': case 'bagiNeg': case 'kaliDesNeg': case 'bagiDesNeg': { const z = dua(p); return satu(q, (v) => sama(baca(v), z)); }
    case 'tandaHasil': { const F = p.match(/hasil (.+)\?$/)![1].split(' × ').map((x) => baca(x.replace(/[()]/g, ''))), s = F.reduce((a, x) => a * Math.sign(x[0]), 1); return s > 0 ? 'Positif' : s < 0 ? 'Negatif' : 'Nol'; }
    case 'suhuDes': { const m = p.match(/pendingin (\S+) °C\. .* (naik|turun) (\S+) °C\. .* setelah (\d+) jam/)!; let z = baca(m[1]); for (let i = 0; i < +m[4]; i++) z = hit(z, m[2] === 'naik' ? '+' : '−', baca(m[3])); return satu(q, (v) => sama(baca(v), z)); }
    case 'ubahRumus': { const [, r, x] = p.match(/^Dari rumus (.+), manakah rumus untuk (\w)/)!, C = [0, 1, 2].map(() => contohN(r)); return satu(q, (v) => { const [ki, ka] = v.split(' = '); assert.equal(ki, x); return C.every((N) => dekat(nilai(ka, N), N[x])); }); }
    case 'pakaiKuadrat': case 'pakaiPangkatTiga': { const r = p.match(/rumus y = (.+?), berapa/)![1], y = A[A.length - 1], c = []; for (let x = 1; x < 100; x++) if (nilai(r, { x }) === y) c.push(x); assert.equal(c.length, 1); return c[0]; }
    case 'langkahRumus': {
      // Langkah yang tepat membatalkan operasi terakhir: sisi kanan harus menjadi lebih pendek dan tetap benar.
      const r = p.match(/Rumus y = (.+) akan/)![1], b = [/^(.+) [+−] \d+$/, /^\((.+)\) : \d+$/, /^\((.+)\)²$/].map((x) => r.match(x)).find((m) => m)!;
      return satu(q, (v) => { const n = Number(v.match(/\d+$/)?.[0]), f = (z: number) => v.startsWith('Kurangi') ? z - n : v.startsWith('Tambah') ? z + n : v.startsWith('Kalikan') ? z * n : v.startsWith('Bagi') ? z / n : v.startsWith('Akarkan') ? Math.sqrt(z) : z * z; return [3, 7, 11].every((x) => dekat(f(nilai(r, { x })), nilai(b[1], { x }))); });
    }
    case 'waktuJatuh': { let t = 0; while (5 * t * t < A[1] && t < 99) t++; assert.equal(5 * t * t, ang(p.split('ketinggian')[1])[0]); return t; }
    case 'rusukKubus': { const l = ang(p.split('dengan')[1])[0]; let s = 1; while (6 * s * s < l) s++; assert.equal(6 * s * s, l); return s; }
    case 'titikRasio': case 'rasioTitik': {
      const v = q.visual as unknown as { titik: { x: number; y: number; n: string }[] }, T = (n: string) => v.titik.find((t) => t.n === n)!, a = T('A'), b = T('B');
      if (q.kind === 'rasioTitik') { const c = T('P'), ap = Math.hypot(c.x - a.x, c.y - a.y), pb = Math.hypot(c.x - b.x, c.y - b.y); assert.ok(dekat(ap + pb, Math.hypot(a.x - b.x, a.y - b.y))); return satu(q, (s) => { const [m, n] = s.split(' : ').map(Number); return dekat(m * pb, n * ap) && fpb(m, n) === 1; }); }
      assert.ok(!v.titik.some((t) => t.n === 'P')); const [m, n] = A.slice(-2), x = (a.x * n + b.x * m) / (m + n), y = (a.y * n + b.y * m) / (m + n); return tulis([x, y]);
    }
    case 'titikTengahAB': { const [a, b] = [titik(p.split('ke B')[0]), titik(p.split('ke B')[1])]; return tulis([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); }
    case 'ujungLain': { const [m, a] = [titik(p), titik(p.split('ada di')[1])]; return satu(q, (v) => { const b = titik(v); return a[0] + b[0] === 2 * m[0] && a[1] + b[1] === 2 * m[1]; }); }
    case 'bidangPrisma': return sumbu(segi(p)) + 1;
    case 'bidangLimas': return sumbu(segi(p));
    case 'pilihBidang': case 'bukanBidang': {
      // Bidang simetri sejajar sisi balok dan lewat pusatnya; dibaca dari gambarnya sendiri.
      const ya = (v: unknown) => /^tengah[PLT]$/.test(String(v)); for (const c of q.choices) assert.equal((c.gambar as unknown as { bidang: string }).bidang, c.v);
      return satu(q, (v) => ya(v) === (q.kind === 'pilihBidang'));
    }
    case 'tingkatPutar': return putaran(segi(p)).length;
    case 'sudutPutar': return putaran(segi(p))[0];
    case 'sudutPusat': return 360 / segi(p);
    case 'banyakSisi': { let n = 0; while (n * A[0] < 360) n++; assert.equal(n * A[0], 360); return n; }
    case 'sisiSegiEnam': return A[0];
    case 'kelilingSegiEnam': return A[0] * 6;
    case 'jariSegiEnam': return A[0] / 6;
    case 'gabungSudut': return satu(q, (v) => ang(v).reduce((a, b) => a + b, 0) === A[0]);
    case 'simetriRuang': case 'caraSegi': { const c = TANYA.filter(([k]) => p.includes(k)); assert.equal(c.length, 1, p); return satu(q, (v) => c[0][1].test(v)); }
  }
  throw new Error('jenis soal tidak dikenal: ' + q.kind);
}

for (const node of NODES6B) test('kunci, pilihan, petunjuk, dan gambar: ' + node.title, () => {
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
    assert.ok(vs.every((x) => typeof x !== 'number' || (Number.isInteger(x) && x >= 0)), q.prompt);
    assert.ok(q.choices.every((c) => (c.v === q.answer) === (c.why === null)), 'penjelasan pengecoh: ' + q.prompt);
    assert.equal(q.hints.length, 5);
    const semua = q.prompt + (q.say ?? '') + q.hints.join('') + q.choices.map((c) => c.label + (c.why ?? '')).join('');
    assert.ok(!/undefined|NaN|\[object|[—–]/.test(semua), semua.slice(0, 300));
    const ans = q.choices.find((c) => c.v === q.answer)!.label;
    for (let k = 0; k < 4; k++) {
      if (typeof q.answer === 'number') assert.ok(!new RegExp('(=|jadi|adalah|sampai di|menjadi|yaitu)\\s*' + ans.replace(/\./g, '\\.') + '([^\\dx]|$)').test(q.hints[k]), 'petunjuk ' + (k + 1) + ' membocorkan: ' + q.prompt + ' | ' + q.hints[k]);
      else if (/^−?[\d.,/ ]+( °C)?$/.test(ans)) { const a = String(q.answer).replace(/\./g, '\\.'); assert.ok(!new RegExp('(?<![\\d,./−]|\\d )' + a + '(?![\\d/]|[,.]\\d| \\d+/\\d)').test(q.hints[k]), 'petunjuk ' + (k + 1) + ' menyebut "' + a + '": ' + q.prompt + ' | ' + q.hints[k]); }
      else if (!q.prompt.toLowerCase().includes(ans.toLowerCase()) && !['langkahRumus'].includes(q.kind)) assert.ok(!q.hints[k].toLowerCase().includes(ans.toLowerCase()), 'petunjuk ' + (k + 1) + ' menyebut "' + ans + '": ' + q.prompt + ' | ' + q.hints[k]);
    }
    // Pecahan dan desimal pada pilihan tidak boleh ada yang senilai.
    const L = vs.map(String).filter((x) => /^−?(\d+ )?[\d.]+(\/\d+|,\d+)?$/.test(x)).map(baca); for (let a = 0; a < L.length; a++) for (let b = 0; b < a; b++) assert.ok(!sama(L[a], L[b]), q.prompt + ' ' + vs);
    if (/Neg$/.test(q.kind) && String(q.answer).includes('/')) { const [n, d] = String(q.answer).replace('−', '').split(' ').pop()!.split('/').map(Number); assert.equal(fpb(n, d), 1, 'belum paling sederhana: ' + q.answer); assert.ok(n < d); }
    assert.ok(q.hintVisual);
    for (const g of [q.visual, q.hintVisual, ...q.choices.map((c) => c.gambar)]) if (g) { const s = G.visual(g); assert.ok(s.startsWith('<svg') && s.endsWith('</svg>') && !/undefined|NaN|Infinity/.test(s), 'gambar rusak ' + g.type); assert.ok(Number(s.match(/width="([\d.]+)"/)![1]) <= 400, 'gambar terlalu lebar ' + g.type + ': ' + q.prompt); }
  }
  assert.ok(jenis.size >= 3, 'variasi terlalu sedikit di ' + node.id);
});

test('gambar menghitung dengan benar: garis simetri alas, titik pada lingkaran, dan bidang pada balok', () => {
  const n = (s: string, c: string) => s.split(c).length - 1;
  for (const k of [3, 5, 6, 8]) assert.equal(n(G.visual({ type: 'alasSimetri', n: k }), '<line'), k);
  for (const k of [3, 4, 6, 12]) {
    const t = [...G.visual({ type: 'segiLingkaran', n: k, jenis: 'pusat' }).matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="4.5"/g)].map((m) => [+m[1], +m[2]]); assert.equal(t.length, k);
    for (const [x, y] of t) assert.ok(Math.abs(Math.hypot(x - 100, y - 98) - 76) < 0.2);
  }
  // Segi enam: jari-jari dan sisi yang diberi warna sama harus sama panjang.
  const m = [...G.visual({ type: 'segiLingkaran', n: 6, jenis: 'jangka' }).matchAll(/<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)" stroke="var\(--coral\)"/g)].map((a) => Math.hypot(+a[1] - +a[3], +a[2] - +a[4])); assert.equal(m.length, 2); assert.ok(Math.abs(m[0] - m[1]) < 0.2);
});

test('nomor gambar pada pilihan bidang tidak membocorkan kunci', () => {
  const no = new Set<string>(); for (let i = 0; i < 2000; i++) { const q = E.soal('g6s'); if (/Bidang$/.test(q.kind) && q.choices[0].gambar) { assert.deepEqual(q.choices.map((c) => c.label), ['Gambar 1', 'Gambar 2', 'Gambar 3', 'Gambar 4']); no.add(q.choices.find((c) => c.v === q.answer)!.label); } } assert.equal(no.size, 4);
});

test('level lanjutan Pulau 6 semuanya pilihan Jalur Dunia dan tidak menggeser uji awal', () => {
  for (const n of NODES6B) { assert.ok(E.NODE[n.id].bonus); for (const el of ['bilangan', 'aljabar', 'ukur', 'geo'] as const) assert.ok(!E.tangga(el).includes(n.id as NodeId)); }
});
