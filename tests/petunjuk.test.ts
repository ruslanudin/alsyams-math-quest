/* Petunjuk tidak boleh menyebut jawabannya. Soalnya acak, jadi setiap level diperiksa dengan banyak soal.
   Acaknya memakai benih tetap supaya hasil uji ini sama setiap kali dijalankan. */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/lib/engine.ts';
import { soalKonteks } from '../src/lib/konteks.ts';
import { soalTahap, tulis } from '../src/lib/tahap.ts';

const asli = Math.random;
before(() => { let a = 20270101; Math.random = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; });
after(() => { Math.random = asli; });

/** Petunjuk yang memuat angka atau kata yang sama dengan jawabannya, tetapi sudah dibaca satu per satu dan tidak membocorkan:
    angkanya data soal, langkah hitungan, atau kunci gambar, atau semua pilihan memang disebut. Bentuknya jenis soal:nomor petunjuk.
    Kalau uji ini gagal, baca dulu petunjuknya. Tambahkan ke sini hanya kalau anak masih harus berpikir untuk menjawab. */
const SUDAH_DIBACA: Partial<Record<E.NodeId, string>> = {
  a2: 'polaSatuan:2', a22: 'kurangKanan:1', a24: 'tumbuhTahap:4 tumbuhTambah:124', a3: 'duaSisi:4 samaKanan:2', a33: 'rasioTotal:123',
  a41: 'substitusi:23', a44: 'plsvKali:4', a45: 'plsv2:4', a4f: 'keluaranFungsi:24 masukanFungsi:34', a4n: 'sukuKeK:3',
  a52: 'cariX:4 nilaiF:2 tabelF:234', a54: 'nilaiKuadrat:24', a55: 'bulatTerbesar:2 bulatTerkecil:2', a5p: 'duaSisiKurung:24',
  a61: 'cariXdariY:24 cariYdariX:24', a62: 'eliminasiX:4 eliminasiY:4 substitusiX:4 substitusiY:4', a63: 'banyakPenyelesaian:2', a64: 'kakiSPLDV:4',
  a6g: 'cocokKurva:4 tabelKuadrat:12', a6u: 'pakaiPangkatTiga:4', ab: 'ulangKali:4', b22: 'garis:4',
  b25: 'bagiCerita:4 bagiFakta:4 bagiKelompok:4 kaliKosong:4', b27: 'senilaiAtas:2', b28: 'pecahanKePersen:24 persenGrid:23', b2h: 'apakahHabis:2',
  b2n: 'termo:2', b2q: 'bagianDari:12', b2r: 'bulatkan:24', b2s: 'keAtas:4 keBawah:4 sisaBagi:4', b37: 'kaliPec:24 pecahanDari:134',
  b3p: 'cariPrima:2', b3s: 'persenDari:234', b3t: 'bulatDes:124', b41: 'panahZ:1', b42: 'tambahZ:4', b43: 'bagiZ:4',
  b44: 'kurangDesZ:34 tambahDesZ:34', b47: 'petaKeAsli:14', b48: 'waktuLaju:3', b4d: 'berapaWadah:4', b4e: 'bagiCerdas:2', b52: 'nilaiPangkat:34',
  b5r: 'bagiTiga:24 lainDariSatu:2', b62: 'jumlahAkar:14', b63: 'pecahanNeg:4', d2: 'bacaTurus:234 totalTurus:3', d21: 'bedaTabel:4',
  d22: 'bacaPikto2:234 gambarPikto2:234 selisihPikto2:24', d23: 'bedaBatang:4', d2p: 'kataPeluang:1 lebihMungkin:4', d3: 'bacaPikto:4 selisihPikto:4',
  d31: 'kurangDari:4 lebihDari:4', d32: 'bacaBatang3:2 bedaBatang3:4', d34: 'daduMungkin:1 lebihMungkin3:1', d3g: 'bacaGaris:24 selisihGaris:4',
  d3l: 'lingkaranPersen:2', d3m: 'median:4', d42: 'meanData:4 medianData:4', d43: 'batangGandaSelisih:3 lingkaranBanyak:12', d44: 'kataPeluang:14',
  d4p: 'hubunganPencar:4', d52: 'batangKeSudut:2 sudutSektor:2', d53: 'selisihRata:2',
  d5b: 'bdJangkauan:2 bdLebihDari:23 bdMedian:2 bdModus:2 bdTerkecil:2', d62: 'medianBaru:2 palingBerubah:4 tidakBerubah:2 ukuranWakil:1',
  d63: 'medianTabel:24 rataKelompok:34 rataTabel:24', d64: 'harapanDesimal:2 harapanDuaDadu:1 selisihHarapan:2', d65: 'kaliTampak:4 selisihDiagram:3',
  d6b: 'bebasAtauTidak:4', d6l: 'cekLepas:1', g1: 'sisi:4 sudut:4', g21: 'jenisSisi:4', g23: 'namaSegiBanyak:1', g2j: 'jaringBangun:2',
  g2s: 'garisTepat:2', g44: 'simetriPutar:1', g51: 'cekSebangun:4 sisiSebangun:24', g52: 'bersarang:24',
  g54: 'dalamDariLuar:234', g6j: 'jariSegiEnam:4', g6s: 'tingkatPutar:2', gp: 'cariSiku:13 tampakSama:1', n1: 'count:234', n3: 'balok:23 nilai:4',
  n4: 'besar:14 kecil:14 tanda:2', n6: 'cerita:4 kurang:4', ng: 'cariGanjilGenap:4', nh: 'bagianKumpulan:124', np: 'denganNol:1 pasangan100:23',
  nt: 'puluhanDekat:124', nu: 'banyakSebelum:4 urutanSiapa:4', u21: 'bedaPanjang:4 penggarisGeser:4', u23: 'bacaDial:24 kiraBerat:3',
  u24: 'bandingLuas:4', u25: 'bandingMenara:24 menara:2', u3: 'ukurHitung:4', u31: 'sisiPersegi:24', u3t: 'sudutKetiga:4', u42: 'dariKeliling:4',
  u43: 'pelurusTiga:4 sekitarTitik:4', u45: 'hektare:3 konversiLuas:124', u4v: 'rusukKubus:3', u5m: 'lebihJauh:1', u5t: 'sisiTrap:4 tinggiTrap:4',
  u62: 'tinggiLimas:24', u64: 'rDariLp:124', uu: 'bandingUang:24',
};
const CERITA = new Set(['b64:3', 'b5t:3', 'n6:3', 'np:3', 'b2q:2', 'b4d:2', 'b4d:3', 'a3:3', 'u52:3', 'a21:2', 'a21:3', 'b6n:2', 'g31:3']);
const TAHAP = new Set(['d3:2', 'g42:1', 'b25:2', 'g52:1', 'd54:1', 'a3:3', 'n6:2', 'a22:2']);

const lolos = (t: string) => t.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
const ribu = (n: number) => (n < 0 ? '−' : '') + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const HASIL = '(?:=|≈|jadi|adalah|sampai di|sampai|menjadi|yaitu|hasilnya|berarti|sama dengan|ada|tinggal|dapat|ketemu|totalnya|jumlahnya|selisihnya|sisanya)\\s*';
/** Pola jawaban yang berdiri sendiri: 5 tidak cocok dengan 15, 5/6, atau 5,2. */
const pola = (q: E.Soal) => {
  const lab = q.choices.find((c) => c.v === q.answer)!.label, b = [...new Set([lab, String(q.answer), ...(typeof q.answer === 'number' ? [ribu(q.answer)] : [])])].map(lolos).join('|');
  return /\d/.test(lab) ? `(?<![\\d.,/−^]|\\d )(?:Rp ?)?(?:${b})(?![\\d/]|[.,]\\d| \\d+/\\d|[a-z²³√])` : `(?<!\\p{L})(?:${b})(?!\\p{L})`;
};
const menyebut = (q: E.Soal, h: string) => { const p = pola(q), ada = new RegExp(p, 'iu'); return ada.test(h) && (!ada.test(q.prompt) || new RegExp(HASIL + p, 'iu').test(h)); };

test('petunjuk 1 sampai 4 di semua level tidak menyebut jawabannya', () => {
  const temuan = new Map<string, string>();
  for (const { id } of E.NODES) {
    const boleh = new Set((SUDAH_DIBACA[id] ?? '').split(' ').flatMap((x) => { const [k, n] = x.split(':'); return [...(n ?? '')].map((i) => k + ':' + i); }));
    for (let i = 0; i < 1500; i++) {
      const q = E.soal(id);
      for (let k = 0; k < 4; k++) if (!boleh.has(q.kind + ':' + (k + 1)) && menyebut(q, q.hints[k])) temuan.set(`${id} ${q.kind}:${k + 1}`, `${q.prompt} | jawaban ${q.answer} | ${q.hints[k]}`);
    }
  }
  assert.deepEqual([...temuan], []);
});
test('petunjuk soal cerita dan bantuan soal bertahap tidak menyebut jawabannya', () => {
  const temuan = new Map<string, string>();
  for (const { id } of E.NODES) for (let i = 0; i < 400; i++) {
    const q = soalKonteks(id), T = soalTahap(id);
    q?.hints.forEach((h, k) => { if (!CERITA.has(id + ':' + (k + 1)) && new RegExp(pola(q), 'iu').test(h)) temuan.set(`cerita ${id}:${k + 1}`, `${q.prompt} | ${q.answer} | ${h}`); });
    T?.langkah.forEach((l, k) => { if (!TAHAP.has(id + ':' + (k + 1)) && new RegExp(`(?<![\\d.,/−])${lolos(tulis(l.jawab))}(?![\\d/]|[.,]\\d)`).test(l.bantu)) temuan.set(`tahap ${id}:${k + 1}`, `${l.tanya} | ${l.jawab} | ${l.bantu}`); });
  }
  assert.deepEqual([...temuan], []);
});
test('petunjuk pengganti tetap menuntun: tidak kosong, tidak kembar, dan tidak memuat teks rusak', () => {
  for (const { id } of E.NODES) for (let i = 0; i < 200; i++) {
    const q = E.soal(id);
    assert.equal(q.hints.length, 5); assert.equal(new Set(q.hints).size, 5, id + ' ' + q.kind + ': ' + q.hints.join(' | '));
    for (const h of q.hints) assert.ok(h.trim().length > 5 && !/undefined|NaN|\[object/.test(h), id + ': ' + h);
  }
});
test('petunjuk yang pernah menyebut jawabannya, di kasus yang langkah terakhirnya cuma dikali atau dibagi 1', () => {
  const lihat = new Set<string>();
  const cek = (q: E.Soal, larang: string, k = 3) => { lihat.add(q.kind); assert.ok(!q.hints[k].includes(larang), `${q.prompt} | ${q.answer} | ${q.hints[k]}`); };
  for (let i = 0; i < 4000; i++) {
    let q = E.soal('n3'); if (q.kind === 'nilai' && q.answer === 10) cek(q, 'bernilai 10');
    q = E.soal('b28'); if (q.kind === 'pecahanKePersen' && q.prompt.startsWith('1/')) cek(q, 'dikali ' + q.answer);
    q = E.soal('d65'); if (q.kind === 'kaliTampak' && /setinggi 1 kotak/.test(q.hints[3])) cek(q, q.answer + ' kotak');
    q = E.soal('g53'); if (q.kind === 'syaratKongruen' && q.answer === 'tidak') cek(q, 'tidak cukup');
    q = E.soal('b4p'); if (/Pangkat10$/.test(q.kind)) for (const h of [10, 100, 1000].map((n) => n.toLocaleString('id-ID'))) cek(q, h, 0);
  }
  assert.equal(lihat.size, 6);
});
