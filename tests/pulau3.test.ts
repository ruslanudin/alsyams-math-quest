/* Uji Pulau 3 (Benteng Pecahan): setiap kunci jawaban dihitung ulang dari teks soal dan data gambarnya dengan perhitungan sendiri
   (pecahan dengan bilangan rasional, keliling dan luas dari titik sudut, sudut dari koordinat, tampak dan transformasi dari petak),
   tanpa memakai kunci dari mesin. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NODES3B } from '../src/lib/pulau3b.ts';
import * as E from '../src/lib/engine.ts';
import * as P from '../src/lib/pulau3.ts';
import * as G from '../src/lib/gfx.ts';
import type { Soal } from '../src/lib/engine.ts';

type T = number[];
const fmt = (n: number): string => (n < 0 ? '−' + fmt(-n) : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'));
const num = (s: string) => Number(s.replace(/\./g, '').replace('−', '-'));
const angka = (s: string) => (s.match(/−?\d[\d.]*/g) || []).map((x) => num(x.replace(/\.$/, '')));
const V = (q: Soal) => q.visual as unknown as Record<string, any>;
const gb = (c: { gambar?: unknown }) => c.gambar as unknown as Record<string, any>;
const satuDari = (q: Soal, f: (c: Soal['choices'][number]) => boolean) => { const c = q.choices.filter(f); assert.equal(c.length, 1, 'harus tepat satu yang cocok: ' + q.prompt + ' ' + q.choices.map((x) => x.label).join('|')); return c[0].v; };
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));

// ---------- pecahan ----------
/** Nilai pecahan dari teks "3", "7/4", "2 1/3". */
function nilaiPec(s: string): number {
  const m = s.trim().match(/^(\d+)(?: (\d+)\/(\d+))?$|^(\d+)\/(\d+)$/);
  assert.ok(m, 'bukan pecahan: ' + s);
  if (m![4]) return +m![4] / +m![5];
  return +m![1] + (m![2] ? +m![2] / +m![3] : 0);
}
/** Bentuk baku: bilangan bulat, pecahan sederhana, atau pecahan campuran dengan bagian sederhana. */
function baku(n: number, d: number): string {
  const g = gcd(n, d); n /= g; d /= g;
  const w = Math.floor(n / d), r = n - w * d;
  return r === 0 ? String(w) : w ? w + ' ' + r + '/' + d : r + '/' + d;
}
const pecDi = (s: string) => [...s.matchAll(/(?:(\d+) )?(\d+)\/(\d+)/g)].map((m) => ({ w: m[1] ? +m[1] : 0, n: +m[2], d: +m[3] }));
// ---------- geometri ----------
const jarak = (p: T, q: T) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const keliling = (p: T[]) => p.reduce((s, a, i) => s + jarak(a, p[(i + 1) % p.length]), 0);
const luas = (p: T[]) => Math.abs(p.reduce((s, a, i) => s + a[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * a[1], 0)) / 2;
const sudutDi = (p: T[], i: number) => { const n = p.length, a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n]; const v = [a[0] - b[0], a[1] - b[1]], w = [c[0] - b[0], c[1] - b[1]]; return (Math.acos((v[0] * w[0] + v[1] * w[1]) / (Math.hypot(v[0], v[1]) * Math.hypot(w[0], w[1]))) * 180) / Math.PI; };
const bulat = (x: number) => { assert.ok(Math.abs(x - Math.round(x)) < 1e-6, 'bukan bilangan bulat: ' + x); return Math.round(x); };
// ---------- bilangan dalam kata ----------
const SAT: Record<string, number> = { satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9 };
function bacaKata(t: string): number {
  let total = 0, n = 0;
  for (const w of t.split(' ')) {
    if (w === 'nol' && t === 'nol') return 0;
    if (w in SAT) n = SAT[w];
    else if (w === 'sepuluh') total += 10; else if (w === 'sebelas') total += 11;
    else if (w === 'belas') { total += n + 10; n = 0; } else if (w === 'puluh') { total += n * 10; n = 0; }
    else if (w === 'seratus') total += 100; else if (w === 'ratus') { total += n * 100; n = 0; }
    else if (w === 'seribu') total += 1000; else if (w === 'ribu') { total = (total + n) * 1000; n = 0; }
    else if (w === 'juta') { total = (total + n) * 1000000; n = 0; }
    else throw new Error('kata tak dikenal ' + w);
  }
  return total + n;
}
const menit = (s: string) => { const [h, m] = s.split('.').map(Number); return h * 60 + m; };
const lama = (m: number) => [Math.floor(m / 60) ? Math.floor(m / 60) + ' jam' : '', m % 60 ? (m % 60) + ' menit' : ''].filter(Boolean).join(' ');
const jam = (m: number) => String(Math.floor(m / 60) % 24).padStart(2, '0') + '.' + String(m % 60).padStart(2, '0');
const desT = (t: number) => Math.floor(t / 10) + ',' + (t % 10);
const desN = (s: string) => Number(s.replace(',', '.'));
const RUANG: Record<string, number[]> = { kubus: [6, 12, 8], balok: [6, 12, 8], prisma: [5, 9, 6], limas4: [5, 8, 5], limas3: [4, 6, 4] };
const IDX: Record<string, number> = { sisi: 0, rusuk: 1, titik: 2 };
const kunci = (s: number[][]) => s.map((c) => c.join(',')).sort().join(';');
function evalEkspr(e: string): number {
  const js = e.replace(/×/g, '*').replace(/:/g, '/').replace(/−/g, '-');
  assert.ok(/^[\d\s+\-*/()]+$/.test(js), 'ekspresi aneh: ' + e);
  return Function('return (' + js + ')')() as number;
}

function hitungUlang(q: Soal): number | string {
  const p = q.prompt, v = V(q);
  let m: RegExpMatchArray | null;
  switch (q.kind) {
    // ---------- Bilangan ----------
    case 'nilaiAngka6': { m = p.match(/bilangan ([\d.]+), angka (\d)/)!; const d = m[1].replace(/\./g, ''); assert.equal(d.split(m[2]).length, 2); return +m[2] * 10 ** (d.length - 1 - d.indexOf(m[2])); }
    case 'kataBilangan6': return bacaKata(p.match(/"(.+)"/)![1]);
    case 'tanda6': case 'bandingDes': { const [a, b] = q.kind === 'bandingDes' ? p.split(' __ ').map(desN) : angka(p); return a > b ? '>' : a < b ? '<' : '='; }
    case 'bentukPanjang6': return angka(p.replace(' = ?', '')).reduce((a, b) => a + b, 0);
    case 'tambah5': { const [a, b] = angka(p); return a + b; }
    case 'kurang5': { const [a, b] = angka(p); return a - b; }
    case 'kali5': case 'kaliCerita5': { const [a, b] = angka(p); return a * b; }
    case 'bagi5': { const [a, b] = angka(p); assert.equal(a % b, 0); return a / b; }
    case 'totalBelanja': { const [na, ha, nb, hb] = angka(p); return na * ha + nb * hb; }
    case 'kembalian3': { const [t, b] = angka(p); return b - t; }
    case 'hargaSatuan': { const [n, t] = angka(p); assert.equal(t % n, 0); return t / n; }
    case 'hitungUang': return (v.uang as number[]).reduce((a, b) => a + b, 0);
    case 'kpk': case 'ceritaKPK': { const [a, b] = angka(p); return (a * b) / gcd(a, b); }
    case 'fpb': case 'ceritaFPB': { const [a, b] = angka(p); return gcd(a, b); }
    case 'campurKeBiasa': { const [f] = pecDi(p); return f.w * f.d + f.n + '/' + f.d; }
    case 'biasaKeCampur': { const [f] = pecDi(p); return baku(f.n, f.d); }
    case 'sederhana': { const [f] = pecDi(p); return baku(f.n, f.d); }
    case 'bandingPec': { const [a, b] = p.split(' __ ').map(nilaiPec); return Math.abs(a - b) < 1e-9 ? '=' : a > b ? '>' : '<'; }
    case 'pecTerbesar': case 'pecTerkecil': { const vs = q.choices.map((c) => nilaiPec(String(c.v))), t = q.kind === 'pecTerbesar' ? Math.max(...vs) : Math.min(...vs); return q.choices[vs.indexOf(t)].v; }
    case 'tambahPec': case 'kurangPec': case 'tambahPecCerita': case 'kurangPecCerita': case 'tambahCampur': case 'kurangCampur': {
      const [a, b] = pecDi(p), L = a.d * b.d, x = (a.w * a.d + a.n) * b.d, y = (b.w * b.d + b.n) * a.d;
      const tambah = q.kind.startsWith('tambah');
      assert.equal(tambah, /\+|minum/.test(p), 'jenis operasi cocok dengan kalimat');
      return baku(tambah ? x + y : x - y, L);
    }
    case 'kaliPec': { const [f] = pecDi(p), k = angka(p.replace(/\d+\/\d+/, '')).filter((x) => x > 0)[0]; return baku(f.n * k, f.d); }
    case 'pecahanDari': { const [f] = pecDi(p), t = angka(p.split(' dari ')[1])[0]; assert.equal((t * f.n) % f.d, 0); return (t * f.n) / f.d; }
    case 'bagiPec': case 'bagiPecCerita': { const [f] = pecDi(p), k = angka(p.replace(/\d+\/\d+/, ''))[0]; return baku(f.n, f.d * k); }
    case 'pecKeDes': { const [f] = pecDi(p), val = f.w + f.n / f.d; return desT(Math.round(val * 10)); }
    case 'garisDes': return desT(v.panah);
    case 'desTerbesar': case 'desTerkecil': { const vs = q.choices.map((c) => desN(String(c.v))), t = q.kind === 'desTerbesar' ? Math.max(...vs) : Math.min(...vs); return q.choices[vs.indexOf(t)].v; }
    case 'cariPrima': return satuDari(q, (c) => { const n = c.v as number; if (n < 2) return false; for (let k = 2; k * k <= n; k++) if (n % k === 0) return false; return true; }) as number;
    case 'kuadrat': { const n = angka(p)[0]; assert.ok(p.includes('²')); return n * n; }
    case 'kubik': { const n = angka(p)[0]; assert.ok(p.includes('³')); return n ** 3; }
    case 'urutanKali': case 'urutanBagi': case 'urutanKurung': { const r = evalEkspr(p.replace(' = ?', '')); assert.ok(Number.isInteger(r)); return r; }
    // ---------- Aljabar ----------
    case 'misteriTambah': case 'misteriKurang': case 'misteriKali': case 'misteriBagi': {
      const [kiri, kanan] = p.split(' = ');
      const sol: number[] = [];
      for (let x = 0; x <= 1000; x++) { const a = evalEkspr(kiri.replace('__', String(x))), b = evalEkspr(kanan.replace('__', String(x))); if (Math.abs(a - b) < 1e-9) sol.push(x); }
      assert.equal(sol.length, 1, 'kotak misteri harus punya satu jawaban: ' + p);
      return sol[0];
    }
    case 'lanjutPolaKali': { const ns = angka(p.split(':')[1]); const r = ns[1] / ns[0]; for (let i = 1; i < ns.length; i++) assert.ok(Math.abs(ns[i] / ns[i - 1] - r) < 1e-9); return bulat(ns[ns.length - 1] * r); }
    case 'sukuHilang': {
      const t = p.split(': ')[1].split(', ').map((x) => (x === '__' ? null : num(x)));
      let r = 0;
      for (let i = 1; i < t.length; i++) if (t[i] != null && t[i - 1] != null) { r = t[i]! / t[i - 1]!; break; }
      const i = t.indexOf(null);
      return bulat(i > 0 && t[i - 1] != null ? t[i - 1]! * r : t[i + 1]! / r);
    }
    case 'aturanPola': { const ns = angka(p.split('pola ')[1]); const r = ns[1] / ns[0]; for (let i = 1; i < ns.length; i++) assert.ok(Math.abs(ns[i] / ns[i - 1] - r) < 1e-9); return r > 1 ? 'dikali ' + bulat(r) : 'dibagi ' + bulat(1 / r); }
    case 'bacaRasio': { const a = v.grup[0].n, b = v.grup[1].n, g = gcd(a, b); return a / g + ' : ' + b / g; }
    case 'sederhanaRasio': { const [a, b] = angka(p), g = gcd(a, b); return a / g + ' : ' + b / g; }
    case 'rasioSenilai': { const [x, y, X] = angka(p); assert.equal(X % x, 0); return (X / x) * y; }
    case 'rasioTotal': { const [tot, x, y] = angka(p); assert.equal(tot % (x + y), 0); return (tot / (x + y)) * x; }
    case 'hargaProporsi': { const [n, t, k] = angka(p); assert.equal(t % n, 0); return (t / n) * k; }
    case 'resep': { const [b, a, t] = angka(p); return bulat((a * t) / b); }
    case 'lajuSatuan': { const [Q, t1, t2] = angka(p); assert.equal(Q % t1, 0); return (Q / t1) * t2; }
    case 'rumusSuku': { m = p.match(/= (\d+) × n(?: \+ (\d+))?\. Berapa suku ke-(\d+)/)!; return +m[1] * +m[3] + (m[2] ? +m[2] : 0); }
    case 'sukuJauh': { const ns = angka(p.split('…')[0]), N = angka(p.split('suku ke-')[1])[0], d = ns[1] - ns[0]; for (let i = 1; i < ns.length; i++) assert.equal(ns[i] - ns[i - 1], d); return ns[0] + d * (N - 1); }
    case 'sukuKuadrat': { const N = angka(p.split('suku ke-')[1])[0]; return N * N; }
    case 'nilaiHuruf': { const [b, c] = angka(p); return p.includes(' + ') ? c - b : c + b; }
    // ---------- Pengukuran ----------
    case 'kelilingPP': case 'kelilingPersegi': case 'kelilingSegitiga': case 'kelilingSegiBanyak': case 'kelilingL': {
      (v.label as (string | null)[]).forEach((l, i) => { if (l && l !== '?') assert.ok(Math.abs(angka(l)[0] - jarak(v.titik[i], v.titik[(i + 1) % v.titik.length])) < 1e-6, 'label sisi tidak cocok dengan gambar: ' + p); });
      return bulat(keliling(v.titik));
    }
    case 'sisiPersegi': return angka(p)[0] / 4;
    case 'luasPP': case 'luasPersegi': case 'luasSegitiga': case 'luasJajar': case 'luasL': case 'luasRumah': {
      if (v.tinggi) { const t = v.tinggi; assert.ok(Math.abs(angka(t.label)[0] - jarak(t.dari, t.ke)) < 1e-6, 'label tinggi tidak cocok'); }
      (v.label as (string | null)[]).forEach((l, i) => { if (l && l !== '?') assert.ok(Math.abs(angka(l)[0] - jarak(v.titik[i], v.titik[(i + 1) % v.titik.length])) < 1e-6, 'label sisi tidak cocok dengan gambar: ' + p); });
      return bulat(luas(v.titik));
    }
    case 'lebarDariLuas': { const [L, pj] = angka(p); return L / pj; }
    case 'durasi': { const [a, b] = p.match(/\d\d\.\d\d/g)!; return lama(menit(b) - menit(a)); }
    case 'jamSelesai': { const a = p.match(/\d\d\.\d\d/)![0]; m = p.match(/berlangsung (?:(\d+) jam)? ?(?:(\d+) menit)?/)!; return jam(menit(a) + (+(m[1] ?? 0)) * 60 + +(m[2] ?? 0)); }
    case 'jamKeMenit': { const [h, mm] = angka(p); return h * 60 + mm; }
    case 'bacaBusur': return v.sudut;
    case 'jenisSudut': return v.sudut < 90 ? 'lancip' : v.sudut === 90 ? 'siku-siku' : 'tumpul';
    case 'sudutPotong': { const x = v.arah[1] - v.arah[0], besar = [x, 180 - x, x, 180 - x]; assert.equal(besar[v.tahu], angka(p)[0]); return besar[v.tanya]; }
    case 'sudutKetiga': return bulat(sudutDi(v.titik, 2));
    case 'sudutSamaKaki': { assert.ok(Math.abs(sudutDi(v.titik, 0) - sudutDi(v.titik, 1)) < 1e-6); return bulat(sudutDi(v.titik, 0)); }
    // ---------- Geometri ----------
    case 'hitungKubus': return (v.peta as number[][]).flat().reduce((a, b) => a + b, 0);
    case 'lengkapiBalok': { const [pp, l, t] = angka(p.split('balok ')[1]); assert.equal(v.peta.length, l); assert.equal(v.peta[0].length, pp); return pp * l * t - (v.peta as number[][]).flat().reduce((a, b) => a + b, 0); }
    case 'tampakDepan': case 'tampakAtas': case 'tampakKanan': {
      const peta = v.peta as number[][], l = peta.length, pp = peta[0].length, sel: number[][] = [];
      if (/tampak atas/.test(p)) { for (let z = 0; z < l; z++) for (let x = 0; x < pp; x++) if (peta[z][x] > 0) sel.push([x, z]); }
      else if (/tampak depan/.test(p)) { for (let x = 0; x < pp; x++) { let h = 0; for (let z = 0; z < l; z++) h = Math.max(h, peta[z][x]); for (let y = 0; y < h; y++) sel.push([x, y]); } }
      else { assert.ok(/samping kanan/.test(p)); for (let z = 0; z < l; z++) { let h = 0; for (let x = 0; x < pp; x++) h = Math.max(h, peta[z][x]); for (let y = 0; y < h; y++) sel.push([l - 1 - z, y]); } }
      return satuDari(q, (c) => kunci(gb(c).sel) === kunci(sel)) as string;
    }
    case 'petakTempat': { const n = p.match(/letak (.+)\?/)![1], t = v.tempat.find((u: { n: string }) => u.n === n); return 'ABCDEF'[t.x] + (t.y + 1); }
    case 'tempatDiPetak': { const k = p.match(/petak ([A-F])(\d)/)!; return v.tempat.find((u: { x: number; y: number }) => u.x === 'ABCDEF'.indexOf(k[1]) && u.y === +k[2] - 1).n; }
    case 'jalanArah': {
      const a = v.tempat.find((u: { n: string }) => p.startsWith('Dari ' + u.n + ','));
      let x = a.x, y = a.y;
      for (const mm of p.matchAll(/(\d+) petak ke (timur|barat|utara|selatan)/g)) { const k = +mm[1]; if (mm[2] === 'timur') x += k; if (mm[2] === 'barat') x -= k; if (mm[2] === 'utara') y -= k; if (mm[2] === 'selatan') y += k; }
      return v.tempat.find((u: { x: number; y: number }) => u.x === x && u.y === y).n;
    }
    case 'unsurRuang': { const u = /banyak rusuk/.test(p) ? 'rusuk' : /banyak titik/.test(p) ? 'titik' : 'sisi'; return RUANG[v.b][IDX[u]]; }
    case 'cariRuang': { const n = angka(p)[0], u = /sisi/.test(p) ? 'sisi' : /rusuk/.test(p) ? 'rusuk' : 'titik'; return satuDari(q, (c) => RUANG[String(c.v)][IDX[u]] === n) as string; }
    case 'tulisKoord4': { const n = p.match(/titik (\w)\?/)![1], t = v.titik.find((u: { n: string }) => u.n === n); return '(' + fmt(t.x) + ', ' + fmt(t.y) + ')'; }
    case 'bacaKoord4': { const [x, y] = angka(p); return v.titik.find((u: { x: number; y: number }) => u.x === x && u.y === y).n; }
    case 'kuadran': { const [x, y] = angka(p); return x > 0 ? (y > 0 ? 'I' : 'IV') : y > 0 ? 'II' : 'III'; }
    case 'translasi': case 'refleksi': case 'rotasi': {
      const asal = v.asal as number[][];
      let hasil: number[][];
      if (q.kind === 'translasi') {
        m = p.match(/digeser (\d+) petak ke (kanan|kiri) dan (\d+) petak ke (atas|bawah)/)!;
        const dx = (m[2] === 'kanan' ? 1 : -1) * +m[1], dy = (m[4] === 'atas' ? 1 : -1) * +m[3];
        hasil = asal.map(([x, y]) => [x + dx, y + dy]);
      } else if (q.kind === 'refleksi') {
        const c = v.cermin;
        hasil = asal.map(([x, y]) => (c.x != null ? [Math.floor(2 * c.x - (x + 0.5)), y] : [x, Math.floor(2 * c.y - (y + 0.5))]));
      } else {
        const [px, py] = v.pusat;
        hasil = asal.map(([x, y]) => { const cx = x + 0.5 - px, cy = y + 0.5 - py; return [Math.floor(px + cy), Math.floor(py - cx)]; });
      }
      return satuDari(q, (c) => kunci(gb(c).hasil) === kunci(hasil)) as string;
    }
    // ---------- Data ----------
    case 'hitungFrek': { const x = angka(p.split('nilai ').pop()!)[0]; return (v.nilai as number[]).filter((n) => n === x).length; }
    case 'lebihDari': case 'kurangDari': { const b = angka(p.split('nilainya')[1])[0]; return v.baris.filter((r: { label: string }) => (q.kind === 'lebihDari' ? +r.label > b : +r.label < b)).reduce((s: number, r: { n: number }) => s + r.n, 0); }
    case 'totalFrek': return v.baris.reduce((s: number, r: { n: number }) => s + r.n, 0);
    case 'bacaBatang3': { const r = v.baris.find((b: { label: string }) => p.includes(b.label)); return r.n; }
    case 'bedaBatang3': { const [a, b] = v.baris.filter((r: { label: string }) => p.includes(r.label)).sort((r: { label: string }, t: { label: string }) => p.indexOf(r.label) - p.indexOf(t.label)); return a.n - b.n; }
    case 'totalBatang3': return v.baris.reduce((s: number, r: { n: number }) => s + r.n, 0);
    case 'ukurTerbesar': case 'ukurTerkecil': { const ns = v.baris.map((b: { n: number }) => b.n), t = q.kind === 'ukurTerbesar' ? Math.max(...ns) : Math.min(...ns); return v.baris.find((b: { n: number }) => b.n === t).label; }
    case 'selisihUkur': { const ns = v.baris.map((b: { n: number }) => b.n); return Math.max(...ns) - Math.min(...ns); }
    case 'palingSedikit': { const b = angka(p)[0]; return v.baris.filter((r: { n: number }) => r.n >= b).length; }
    case 'lebihMungkin3': { m = p.match(/di (\w+) atau di (\w+)\?/)!; const a = v.sektor.filter((w: string) => w === m![1]).length, b = v.sektor.filter((w: string) => w === m![2]).length; return a > b ? m[1] : a < b ? m[2] : 'sama'; }
    case 'daduMungkin': {
      const UJI: Record<string, (x: number) => boolean> = { 'bilangan genap': (x) => x % 2 === 0, 'angka 6': (x) => x === 6, 'bilangan lebih dari 4': (x) => x > 4, 'bilangan kurang dari 3': (x) => x < 3, 'bilangan ganjil': (x) => x % 2 === 1, 'bilangan lebih dari 1': (x) => x > 1, 'angka 1 atau 2': (x) => x === 1 || x === 2 };
      m = p.match(/mendapat (.+) atau mendapat (.+)\?/)!;
      const a = [1, 2, 3, 4, 5, 6].filter(UJI[m[1]]).length, b = [1, 2, 3, 4, 5, 6].filter(UJI[m[2]]).length;
      return a > b ? 'a' : a < b ? 'b' : 'sama';
    }
    case 'palingMungkin': case 'kurangMungkin': { const e = Object.entries(v.isi as Record<string, number>).sort((a, b) => b[1] - a[1]); return q.kind === 'palingMungkin' ? e[0][0] : e[e.length - 1][0]; }
    case 'rataRata': { const ns = angka(p.split(': ')[1]); const s = ns.reduce((a, b) => a + b, 0); assert.equal(s % ns.length, 0); return s / ns.length; }
    case 'median': { const ns = angka(p.split(': ')[1].split('.')[0]).sort((a, b) => a - b); return ns[(ns.length - 1) / 2]; }
    case 'modus': {
      const ns = v.nilai as number[], c = new Map<number, number>();
      ns.forEach((x) => c.set(x, (c.get(x) || 0) + 1));
      const mx = Math.max(...c.values());
      assert.equal([...c.values()].filter((x) => x === mx).length, 1, 'modus harus tunggal');
      assert.deepEqual(ns, angka(p.split(': ')[1]), 'data di soal sama dengan gambar');
      return [...c.entries()].find(([, n]) => n === mx)![0];
    }
    case 'jangkauan': { const ns = angka(p.split('(°C): ')[1]); return Math.max(...ns) - Math.min(...ns); }
    case 'lingkaranBanyak': { const N = angka(p)[0], tot = v.bagian.reduce((s: number, b: { n: number }) => s + b.n, 0); assert.equal(tot, N); return v.bagian.find((b: { label: string }) => p.includes(b.label.toLowerCase() + '?')).n; }
    case 'lingkaranPersen': { const tot = v.bagian.reduce((s: number, b: { n: number }) => s + b.n, 0), b = v.bagian.find((r: { label: string }) => p.includes(r.label.toLowerCase() + '?')); return bulat((100 * b.n) / tot); }
  }
  throw new Error('jenis soal tidak dikenal: ' + q.kind);
}

const ZONA3 = E.zonaPulau(3);
const NODES3 = E.NODES.filter((n) => E.ZONA_BY[n.zona].pulau === 3 && !NODES3B.includes(n));
const PECAHAN_KIND = /^(pecTerbesar|pecTerkecil|tambahPec|kurangPec|tambahPecCerita|kurangPecCerita|tambahCampur|kurangCampur|campurKeBiasa|biasaKeCampur|sederhana|kaliPec|bagiPec|bagiPecCerita)$/;

for (const node of NODES3) {
  test('Pulau 3: kunci, pilihan, petunjuk, gambar: ' + node.title, () => {
    const jenis = new Set<string>();
    for (let i = 0; i < 1500; i++) {
      const q = E.soal(node.id);
      jenis.add(q.kind);
      assert.equal(q.node, node.id);
      assert.equal(q.answer, hitungUlang(q), q.kind + ': ' + q.prompt);
      const vs = q.choices.map((c) => c.v);
      assert.equal(new Set(vs).size, vs.length, 'pilihan kembar: ' + q.prompt + ' ' + vs.join('|'));
      assert.equal(new Set(q.choices.map((c) => c.label)).size, vs.length, 'label kembar: ' + q.prompt + ' ' + q.choices.map((c) => c.label).join('|'));
      assert.equal(vs.filter((x) => x === q.answer).length, 1, 'jawaban harus ada tepat satu: ' + q.prompt);
      assert.ok(q.choices.length >= 2 && q.choices.length <= 4, 'banyak pilihan: ' + q.prompt);
      assert.ok(vs.every((x) => typeof x !== 'number' || (Number.isInteger(x) && x >= 0 && x <= 1000000)), 'pilihan di luar jangkauan: ' + q.prompt + ' ' + vs.join('|'));
      // Pilihan pecahan atau desimal: nilainya harus berbeda semua, supaya tidak ada dua jawaban yang sama-sama benar.
      if (PECAHAN_KIND.test(q.kind) && !/bandingPec/.test(q.kind)) { const nv = q.choices.map((c) => nilaiPec(String(c.v))); assert.equal(new Set(nv.map((x) => x.toFixed(9))).size, nv.length, 'dua pilihan bernilai sama: ' + q.prompt + ' ' + vs.join('|')); }
      if (/Des|des/.test(q.kind) && q.kind !== 'bandingDes') { const nv = q.choices.map((c) => desN(String(c.v))); assert.equal(new Set(nv).size, nv.length, 'dua desimal bernilai sama: ' + vs.join('|')); }
      assert.ok(q.choices.every((c) => c.v === q.answer || c.why), 'pengecoh tanpa penjelasan: ' + q.prompt);
      assert.ok(q.choices.every((c) => c.v !== q.answer || c.why == null), 'jawaban benar tidak perlu penjelasan salah');
      assert.equal(q.hints.length, 5);
      const semua = q.prompt + (q.say || '') + q.hints.join('') + q.choices.map((c) => c.label + (c.why || '')).join('');
      assert.ok(!/undefined|NaN|\[object|null|Infinity/.test(semua), 'teks rusak: ' + q.prompt + ' | ' + semua.slice(0, 400));
      assert.ok(q.hintVisual, 'gambar bantu wajib ada');
      // Petunjuk 1 sampai 4 tidak membocorkan jawaban.
      const ansLabel = q.choices.find((c) => c.v === q.answer)!.label;
      if (typeof q.answer === 'number') {
        for (const bentuk of new Set([String(q.answer), fmt(q.answer)])) {
          const re = new RegExp('(=|jadi|adalah|sampai di|menjadi|hasilnya)\\s*(Rp)?' + bentuk.replace(/[.\-−]/g, '\\$&') + '(?![\\d.]*\\d)');
          for (let k = 0; k < 4; k++) assert.ok(!re.test(q.hints[k]), 'petunjuk ' + (k + 1) + ' membocorkan: ' + q.prompt + ' | ' + q.hints[k]);
        }
      } else if (!q.prompt.toLowerCase().includes(ansLabel.toLowerCase())) {
        const ada = (t: string, l: string) => new RegExp('(^|[^\\p{L}\\d/])' + l.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\p{L}\\d/])', 'iu').test(t);
        for (let k = 0; k < 4; k++) {
          const sebutSemua = q.choices.some((c) => c.v !== q.answer && ada(q.hints[k], c.label));
          assert.ok(!ada(q.hints[k], ansLabel) || sebutSemua, 'petunjuk ' + (k + 1) + ' menyebut jawaban "' + ansLabel + '": ' + q.prompt + ' | ' + q.hints[k]);
        }
      }
      for (const g of [q.visual, q.hintVisual, ...q.choices.map((c) => c.gambar)]) {
        if (!g) continue;
        const s = G.visual(g);
        assert.ok(s.startsWith('<svg') && s.endsWith('</svg>') && !/undefined|NaN|Infinity/.test(s), 'gambar rusak ' + g.type + ': ' + q.prompt + ' ' + s.slice(0, 200));
        const w = Number(s.match(/viewBox="0 0 ([\d.]+) /)?.[1]);
        assert.ok(w > 0 && w <= 430, 'gambar terlalu lebar untuk ponsel (' + w + '): ' + g.type);
      }
    }
    assert.ok(jenis.size >= 2, 'variasi jenis soal terlalu sedikit di ' + node.id);
  });
}

test('Pulau 3: bilangan dalam kata sampai 1.000.000', () => {
  const cek: Record<number, string> = { 0: 'nol', 1000: 'seribu', 100000: 'seratus ribu', 205040: 'dua ratus lima ribu empat puluh', 999999: 'sembilan ratus sembilan puluh sembilan ribu sembilan ratus sembilan puluh sembilan', 1000000: 'satu juta', 11011: 'sebelas ribu sebelas', 310700: 'tiga ratus sepuluh ribu tujuh ratus' };
  for (const [n, w] of Object.entries(cek)) { assert.equal(P.katajt(+n), w); assert.equal(bacaKata(w), +n); }
  for (let i = 0; i < 5000; i++) { const n = Math.floor(Math.random() * 1000001); assert.equal(bacaKata(P.katajt(n)), n); }
});

test('Pulau 3: bentuk pecahan baku', () => {
  for (let n = 0; n < 60; n++) for (let d = 1; d <= 24; d++) { assert.equal(P.pec(n, d), baku(n, d)); assert.ok(Math.abs(nilaiPec(P.pec(n, d)) - n / d) < 1e-9); }
});

test('Pulau 3: setiap zona punya level terdaftar dan syarat bonus yang benar', () => {
  assert.equal(ZONA3.length, 5);
  for (const z of ZONA3) {
    for (const id of [...z.main, ...z.bonus, ...z.seq]) assert.equal(E.NODE[id].zona, z.id, id);
    assert.equal(new Set(z.seq).size, z.main.length + z.bonus.length);
    for (const b of z.bonus) { assert.ok(E.NODE[b].bonus); assert.ok(z.syarat[b] && z.main.includes(z.syarat[b]!)); assert.ok(z.seq.indexOf(b) > z.seq.indexOf(z.syarat[b]!)); }
  }
  assert.equal(E.NODES.length, E.ZONA.reduce((s, z) => s + z.seq.length, 0));
  assert.equal(new Set(E.NODES.map((n) => n.id)).size, E.NODES.length);
  assert.equal(NODES3.filter((n) => !n.bonus).length, 25);
  assert.equal(NODES3.filter((n) => n.bonus).length, 8);
});

test('misi Taman Sekolah: angka, bentuk taman, dan petunjuk', () => {
  for (let i = 0; i < 3000; i++) {
    const T = P.tamanBaru();
    // Taman dihitung ulang dari petak-petaknya.
    const isi = new Set(T.sel.map((c) => c.join(',')));
    assert.equal(T.sel.length, T.W * T.H - T.w * T.h);
    let tepi = 0;
    for (const [x, y] of T.sel) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!isi.has(x + dx + ',' + (y + dy))) tepi++;
    const L = P.langkahTaman(T), J = Object.fromEntries(L.map((l) => [l.id, l.jawab]));
    assert.equal(J.keliling, tepi, 'keliling = banyak tepi petak');
    assert.equal(J.luas, T.sel.length);
    assert.equal(J.rumput, J.luas - T.bungaLuas);
    assert.equal(J.biayaPagar, J.keliling * T.hargaPagar);
    assert.equal(J.biayaRumput, J.rumput * T.hargaRumput);
    assert.equal(J.bibit, T.bungaLuas * T.bibitPerM);
    assert.equal(J.biayaBibit, J.bibit * T.hargaBibit);
    assert.equal(J.total, J.biayaPagar + J.biayaRumput + J.biayaBibit);
    assert.equal(J.sisa, T.dana - J.total);
    assert.ok(J.sisa >= 50000 && T.dana % 100000 === 0 && J.total < 10000000);
    const rinci = P.rincianTaman(T);
    assert.equal(rinci.reduce((s, r) => s + r.total, 0), J.total);
    // Selalu ada tempat untuk petak bunga persegi panjang dengan luas yang diminta.
    let muat = false;
    for (const [w, h] of [[1, T.bungaLuas], [2, T.bungaLuas / 2], [T.bungaLuas / 2, 2], [T.bungaLuas, 1]]) if (Number.isInteger(h) && T.sel.some(([x0, y0]) => Array.from({ length: w * h }, (_, k) => [x0 + (k % w), y0 + Math.floor(k / w)]).every((c) => isi.has(c.join(','))))) muat = true;
    assert.ok(muat, 'petak bunga harus muat');
    for (const l of L) {
      assert.equal(l.hints.length, 5);
      for (let k = 0; k < 4; k++) assert.ok(!new RegExp('(=|jadi|adalah|menjadi)\\s*(Rp)?(' + l.jawab + '|' + fmt(l.jawab).replace(/\./g, '\\.') + ')(\\D|$)').test(l.hints[k]), 'petunjuk misi membocorkan: ' + l.tanya + ' | ' + l.hints[k]);
      assert.ok(l.salah.every((s) => s.v !== l.jawab), 'pengecoh sama dengan jawaban: ' + l.id);
      assert.ok(!/undefined|NaN/.test(l.tanya + l.hints.join('')));
      if (l.hv) { const s = G.visual(l.hv); assert.ok(s.startsWith('<svg') && !/NaN|undefined/.test(s)); }
    }
  }
  // Pemeriksaan petak bunga
  const T = P.tamanBaru();
  T.bungaLuas = 6;
  assert.ok(P.cekBunga(T, [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]]).ok);
  assert.ok(!P.cekBunga(T, [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [3, 1]]).ok, 'bukan persegi panjang');
  assert.ok(!P.cekBunga(T, [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1]]).ok, 'luas kurang');
  assert.ok(!P.cekBunga(T, [[T.W - 1, T.H - 1], [T.W - 2, T.H - 1], [T.W - 1, T.H - 2], [T.W - 2, T.H - 2], [T.W - 1, T.H - 3], [T.W - 2, T.H - 3]]).ok, 'di pojok yang bukan taman');
});

test('gerbang Pulau 3: sepuluh soal dari lima zona Pulau 2', () => {
  for (let i = 0; i < 50; i++) {
    const qs = E.soalGerbang(3);
    assert.equal(qs.length, E.GERBANG_SOAL);
    for (const z of E.zonaPulau(2)) assert.equal(qs.filter((q) => z.main.slice(-2).includes(q.node)).length, 2, z.id);
  }
});

test('tes penempatan tiga pulau', () => {
  const sim = (kelas: number, z: E.ZonaId, fn: (l: number) => boolean) => { const t = E.tesBaru(kelas, z); while (!t.selesai) { E.tesSoal(t); E.tesJawab(t, fn(t.level)); } return { t, h: E.tesHasil(t) }; };
  for (const z of E.ELEMEN) {
    const T = E.tangga(z.id), L12 = E.ZONA.filter((x) => x.elemen === z.id && x.pulau <= 2).reduce((s, x) => s + x.main.length, 0);
    assert.equal(T.length, E.ZONA.filter((x) => x.elemen === z.id).reduce((s, x) => s + x.main.length, 0));
    assert.equal(E.ZONA_BY[E.NODE[T[L12]].zona].pulau, 3);
    // Kelas 5 mulai di level pertama Pulau 3.
    assert.equal(E.tesBaru(5, z.id).level, L12 + 1);
    assert.ok(E.tesBaru(6, z.id).level > L12 + 1);
    // Kelas 5 yang menguasai Pulau 1 dan 2 tetapi belum Pulau 3 mulai di level pertama Pulau 3.
    assert.equal(sim(5, z.id, (l) => l <= L12).h.mulai, L12 + 1, z.id + ' kelas 5');
    // Kelas 5 yang lemah turun ke Pulau 2.
    assert.ok(sim(5, z.id, (l) => l <= L12 - 1).h.mulai <= L12, z.id + ' kelas 5 lemah');
    for (let i = 0; i < 300; i++) { const r = sim(1 + (i % 6), z.id, () => Math.random() < 0.5); assert.ok(r.t.n <= r.t.maks && r.h.mulai >= 1 && r.h.mulai <= T.length + 1); }
  }
  assert.deepEqual([1, 2, 3, 4].map((k) => E.tesBaru(k, 'geo').level), [1, 2, 5, 6], 'titik mulai kelas 1–4 tidak berubah');
});

test('aturan buka Pulau 3: gerbang, tes penempatan, misi, dan lencana', async () => {
  const St = await import('../src/lib/store.ts');
  const S = St.baru();
  S.profil = { nama: 'Uji', kelas: 5, mode: 'dunia', minat: 'game' };
  for (const z of ZONA3) assert.ok(!St.zonaTerbuka(S, z), z.id + ' tertutup');
  assert.ok(!St.pulauTerbuka(S, 3));
  // Tes penempatan menaruh Data di Pulau 3.
  const L12 = E.ZONA.filter((x) => x.elemen === 'data' && x.pulau <= 2).reduce((s, x) => s + x.main.length, 0);
  S.tes = { mulai: 1, zona: { data: L12 + 1 } };
  assert.ok(St.zonaTerbuka(S, E.ZONA_BY.data3) && !St.zonaTerbuka(S, E.ZONA_BY.geo3));
  assert.ok(St.pulauTerbuka(S, 3) && St.terbuka(S, 'd31') && !St.terbuka(S, 'd32') && !St.terbuka(S, 'd3m'));
  S.nodes.d31 = { bintang: 2, tes: false, main: 1 };
  assert.ok(St.terbuka(S, 'd3m') && St.terbuka(S, 'd32'));
  St.catatGerbang(S, 3, 9, true);
  for (const z of ZONA3) assert.ok(St.zonaTerbuka(S, z));
  for (const z of E.zonaPulau(2)) for (const id of z.main) assert.ok(St.kuasai(S, id), id);
  assert.ok(St.cekLencana(S).includes('gerbang3'));
  assert.ok(!St.misiTerbuka(S, 3));
  for (const id of St.SYARAT_MISI[3]) S.nodes[id] = { bintang: 2, tes: false, main: 1 };
  assert.ok(St.misiTerbuka(S, 3));
  for (const z of E.zonaPulau(1)) for (const id of z.seq) S.nodes[id] = { bintang: 3, tes: false, main: 1 };
  for (const z of [...E.zonaPulau(2), ...ZONA3]) for (const id of z.seq) S.nodes[id] = { bintang: 3, tes: false, main: 1 };
  S.misi.selesai = true; S.misi2 = { selesai: true };
  S.gerbang = { ...S.gerbang, 2: { lulus: true, skor: 9, tanggal: '2026-12-19' } };
  assert.equal(St.posisi(S).id, 'misi');
  assert.equal(St.posisi(S).pulau, 3);
  S.misi3 = { selesai: true };
  St.cekLencana(S);
  for (const k of ['bilangan3', 'aljabar3', 'ukur3', 'geo3', 'data3', 'taman', 'pulau3']) assert.ok(S.lencana.includes(k), k);
  assert.equal(St.posisi(S).id, 'gerbang', 'berikutnya Gerbang ke Lembah Bilangan Bulat di peta Pulau 3');
  assert.equal(St.posisi(S).pulau, 3);
  assert.match(St.posisi(S).nama, /Lembah Bilangan Bulat/);
  for (const k of Object.keys(St.LENCANA)) { const s = G.lencana(k, 40); assert.ok(s.startsWith('<svg') && !/NaN|undefined/.test(s), k); }
});
