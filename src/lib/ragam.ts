/* Ragam soal di dalam level: memilih, mengisi sendiri, memeriksa jawaban teman, memberi alasan, dan soal bertahap.
   Soal isian dan soal memeriksa dibuat dari mesin soal yang sudah ada, jadi kuncinya tetap satu sumber. */
import { pick, shuffle } from './acak.ts';
import * as E from './engine.ts';
import type { NodeId, Pilihan, Soal } from './engine.ts';
import { berkonteks, punyaKonteks, soalKonteks } from './konteks.ts';
import { infoPola, polaDari } from './pola.ts';
import { punyaAlasan, soalAlasan } from './alasan.ts';
import { punyaTahap, soalTahap, type Tahap } from './tahap.ts';

export type Kartu = { cara: 'pilih' | 'isi' | 'periksa' | 'alasan'; q: Soal; teman?: Teman; /** Soal cerita sehari-hari. */ cerita?: boolean } | { cara: 'tahap'; t: Tahap };
export interface Teman { nama: string; label: string; benar: boolean }
export const NAMA_CARA: Record<Kartu['cara'], string> = { pilih: 'Pilih jawaban', isi: 'Isi sendiri', periksa: 'Periksa jawaban teman', alasan: 'Beri alasan', tahap: 'Soal bertahap' };

// ---------- Membaca bilangan yang diketik ----------
/** "1.250", "−3", "0,75", "7/4", atau "1 3/4" menjadi pecahan pembilang dan penyebut. */
export function baca(teks: string): { n: number; d: number } | null {
  const t = teks.trim().replace(/-/g, '−'), m = /^(−)?(?:(\d+) )?(\d[\d.]*)(?:,(\d+))?(?:\/(\d+))?$/.exec(t);
  if (!m || (m[4] && m[5]) || (m[2] && !m[5]) || (m[3].includes('.') && !/^\d{1,3}(\.\d{3})+$/.test(m[3]))) return null;
  const k = m[1] ? -1 : 1, b = Number(m[3].replace(/\./g, ''));
  if (m[5]) { const d = Number(m[5]); return d ? { n: k * (Number(m[2] ?? 0) * d + b), d } : null; }
  const d = 10 ** (m[4]?.length ?? 0);
  return { n: k * (b * d + Number(m[4] ?? 0)), d };
}
const sama = (a: { n: number; d: number }, b: { n: number; d: number }) => a.n * b.d === b.n * a.d;
const fpb = (a: number, b: number): number => (b ? fpb(b, a % b) : Math.abs(a));
type Bentuk = 'pecahan' | 'desimal';
const bentuk = (t: string): Bentuk => (t.includes('/') ? 'pecahan' : 'desimal');

/** Bagian depan, bilangan, dan satuan dari tulisan sebuah pilihan: "Rp16.000", "−6 °C", "15 cm". "5x" bukan satuan. */
export function urai(label: string): { pre: string; isi: string; post: string } | null {
  const m = /^(Rp)?(−?\d[\d.]*(?:,\d+)?(?:(?: \d+)?\/\d+)?)( ?(?:%|°C|°)| [a-zA-Z]+[²³]?)?$/.exec(label.trim());
  return m && baca(m[2]) ? { pre: m[1] ?? '', isi: m[2], post: m[3] ?? '' } : null;
}
const JAM = /^\d{1,2}\.\d\d$/;
/** Soal ini masih utuh maknanya tanpa pilihan jawaban, dan jawabannya sebuah bilangan. */
export function bisaDiisi(q: Soal): boolean {
  const a = q.choices.find((c) => c.v === q.answer);
  if (!a || q.choices.some((c) => c.gambar) || JAM.test(a.label) || !urai(a.label)) return false;
  if (/\b(mana|manakah)\b|campuran|antara dua bilangan|paling dekat dengan|kira-kira/i.test(q.prompt)) return false;
  // Pilihan dengan satuan berbeda (5 ml dan 5 liter) kehilangan artinya kalau hanya angkanya yang diketik.
  if (new Set(q.choices.map((c) => urai(c.label)?.post ?? '')).size > 1) return false;
  return true;
}
/** Nama jenis soal di atas kartu. */
export const namaKartu = (k: Kartu): string | undefined => (k.cara !== 'tahap' && k.cerita ? 'Cerita sehari-hari' : k.cara === 'pilih' ? undefined : NAMA_CARA[k.cara]);
/** Tombol khusus yang perlu ada untuk soal ini. Minus selalu ada mulai Pulau 4, supaya tidak membocorkan tandanya. */
export function tombolIsi(q: Soal): string[] {
  const semua = q.choices.map((c) => c.label).join(' '), a = q.choices.find((c) => c.v === q.answer)!.label, p = E.ZONA_BY[E.NODE[q.node].zona].pulau;
  return [p >= 4 || semua.includes('−') ? '−' : '', p >= 5 || semua.includes(',') ? ',' : '', a.includes('/') || q.choices.filter((c) => c.label.includes('/')).length > 1 ? '/' : ''].filter(Boolean);
}
export interface HasilIsi { benar: boolean; /** Pilihan mesin soal yang nilainya sama, dipakai untuk mencatat jebakan. */ idx: number; pesan: string; /** Nilainya tepat, hanya bentuk tulisannya yang diminta lain. Tidak dihitung salah. */ lunak?: boolean }
/** Memeriksa jawaban yang diketik. Jawaban salah yang dikenal memakai penjelasan yang sama dengan pilihan ganda. */
export function periksaIsi(q: Soal, ketik: string): HasilIsi | null {
  const x = baca(ketik), kunci = q.choices.find((c) => c.v === q.answer)!, k = baca(urai(kunci.label)!.isi)!, ki = urai(kunci.label)!.isi;
  if (!x) return null;
  if (sama(x, k)) {
    const idx = q.choices.indexOf(kunci), t = ketik.trim();
    if (/angka penting|tempat desimal/i.test(q.prompt) && bentuk(ki) === 'desimal' && (t.split(',')[1] ?? '').length !== (ki.split(',')[1] ?? '').length) return { benar: false, idx, lunak: true, pesan: 'Nilainya sama. Periksa banyak angka di belakang koma yang diminta.' };
    if (bentuk(t) !== bentuk(ki)) return { benar: false, idx, lunak: true, pesan: bentuk(ki) === 'pecahan' ? 'Nilainya sudah tepat. Sekarang tulis sebagai pecahan.' : 'Nilainya sudah tepat. Selesaikan pembagiannya, jangan ditulis sebagai pecahan.' };
    if (bentuk(t) === 'pecahan' && t !== ki && fpb(x.n, x.d) > 1) return { benar: false, idx, lunak: true, pesan: 'Nilainya sudah tepat. Sekarang tulis bentuk yang paling sederhana.' };
    return { benar: true, idx, pesan: '' };
  }
  const idx = q.choices.findIndex((c) => { const u = c.v === q.answer ? null : urai(c.label); const b = u && baca(u.isi); return !!b && sama(b, x); });
  if (idx >= 0) return { benar: false, idx, pesan: q.choices[idx].why ?? 'Belum tepat.' };
  return { benar: false, idx: -1, pesan: petunjukNilai(x.n / x.d, k.n / k.d) };
}
/** Balasan untuk bilangan yang tidak dikenal sebagai jebakan. Tidak pernah menyebut jawabannya. */
export function petunjukNilai(x: number, k: number): string {
  if (x === -k) return 'Angkanya sudah tepat. Periksa lagi tandanya.';
  for (const f of [10, 100, 1000]) if (Math.abs(x - k * f) < 1e-9 || Math.abs(x * f - k) < 1e-9) return 'Angkanya mirip, tetapi letak nilainya bergeser. Periksa lagi nol atau komanya.';
  if (Math.abs(x - k) === 1 && Math.abs(k) > 2) return 'Hampir! Hitung sekali lagi pelan-pelan.';
  return x > k ? 'Terlalu besar. Perkirakan dulu, lalu hitung lagi.' : 'Terlalu kecil. Perkirakan dulu, lalu hitung lagi.';
}

// ---------- Memeriksa jawaban teman ----------
const NAMA = ['Dina', 'Raka', 'Sari', 'Fikri', 'Wati', 'Budi', 'Rani', 'Dimas', 'Ayu', 'Joko', 'Gita', 'Putri'];
const TEPAT = 'Jawabannya sudah tepat';
const UMUM = /^(Belum tepat|Hampir! (Hitung|Periksa|Jumlahkan|Coba|Ada)|Hitung (lagi|ulang)|Terlalu (besar|kecil)|Kurang\.|Kelebihan\.)/;
/** Balasan ini cukup jelas untuk dijadikan pilihan, dan tidak menyebut jawaban temannya sendiri. */
const SEBAB = /^Itu |bukan |tertukar|terbalik|belum |[Kk]elebihan |[Kk]urang satu|hanya |tidak |hilang|juga /, SARAN = /^(Periksa|Bandingkan|Lihat|Cek|Coba|Bagi|Kalikan|Hitung|Satuan|Baca|Ubah|Cocokkan|Bilangan itu memenuhi)/;
const jelas = (c: Pilihan) => !!c.why && !UMUM.test(c.why) && SEBAB.test(c.why) && !SARAN.test(c.why) && !c.why.toLowerCase().includes((urai(c.label)?.isi ?? c.label).toLowerCase());
/** Dua balasan yang isinya hampir sama tidak dipasangkan, supaya hanya satu yang tepat. */
const beda = (a: string, b: string) => {
  if (['tanda', 'kurang', 'terbalik', 'kubus', '180°'].some((w) => a.toLowerCase().includes(w) && b.toLowerCase().includes(w))) return false;
  const A = new Set(a.toLowerCase().match(/[\p{L}\d]+/gu)), B = [...new Set(b.toLowerCase().match(/[\p{L}\d]+/gu))];
  return B.filter((w) => A.has(w)).length / Math.min(A.size, B.length) < 0.5;
};
/** Pengecoh yang bisa dipasangkan dengan satu balasan yang tepat dan satu balasan lain yang tidak cocok. */
function calonPeriksa(q: Soal): { c: Pilihan; lain: Pilihan[] }[] {
  if (q.choices.some((c) => c.gambar)) return [];
  // "Cara mana yang paling baik?" tidak bisa dinilai tanpa melihat semua pilihannya.
  const kunci = q.choices.find((c) => c.v === q.answer)!.label;
  if (/\b(mana|manakah|berikut)\b/i.test(q.prompt) && !urai(kunci) && !q.prompt.toLowerCase().includes(kunci.toLowerCase())) return [];
  const salah = q.choices.filter((c) => c.v !== q.answer);
  if (E.ZONA_BY[E.NODE[q.node].zona].pulau === 1) return salah.filter((c) => c.why && !UMUM.test(c.why)).map((c) => ({ c, lain: [] }));
  const baik = salah.filter(jelas);
  return baik.map((c) => ({ c, lain: baik.filter((x) => beda(x.why!, c.why!) && !x.why!.includes(c.label)) })).filter((x) => x.lain.length);
}
/** "Raka menjawab 2/6. Balasan mana yang tepat?" Pulau 1 cukup menilai benar atau keliru. */
export function soalPeriksa(q: Soal): { q: Soal; teman: Teman } | null {
  const calon = calonPeriksa(q);
  if (!calon.length) return null;
  const pulau = E.ZONA_BY[E.NODE[q.node].zona].pulau, { c, lain } = pick(calon), temanBenar = Math.random() < (pulau === 1 ? 0.45 : 0.25);
  const nama = pick(NAMA.filter((x) => !(q.prompt + q.choices.map((k) => k.label)).includes(x))), label = temanBenar ? q.choices.find((x) => x.v === q.answer)!.label : c.label;
  let choices: Pilihan[], answer: string;
  if (pulau === 1) {
    answer = temanBenar ? 'benar' : 'keliru';
    choices = [{ v: 'benar', label: 'Benar', why: 'Coba kerjakan sendiri dulu. Apakah hasilmu sama?' }, { v: 'keliru', label: 'Keliru', why: 'Coba kerjakan sendiri dulu. Hasilmu sama dengan jawaban itu.' }];
  } else {
    answer = temanBenar ? 'tepat' : 'salah0';
    choices = shuffle([c, pick(lain)].map((x, i): Pilihan => ({ v: 'salah' + i, label: x.why!, why: temanBenar ? `Hitung sekali lagi. Hasilmu sama dengan jawaban ${nama}?` : `Balasan itu untuk kekeliruan lain. Dari mana ${label} bisa muncul?` })))
      .concat({ v: 'tepat', label: TEPAT, why: `Kerjakan sendiri dulu. Hasilmu sama dengan ${label}?` });
  }
  for (const x of choices) if (x.v === answer) x.why = null;
  const id = temanBenar ? null : polaDari(q.node, c.why), P = id ? infoPola(id) : undefined;
  return {
    teman: { nama, label, benar: temanBenar },
    q: {
      ...q, kind: 'periksa', say: `${q.say || q.prompt} ${nama} menjawab ${label}. ${pulau === 1 ? 'Benar atau keliru?' : 'Balasan mana yang tepat? ' + choices.map((x) => x.label).join(' Atau: ')}`, choices, answer,
      bahas: temanBenar ? `Jawaban ${nama} memang tepat.` : pulau === 1 ? c.why! : P ? 'Triknya: ' + P.trik : `Sekarang ${nama} tahu harus memperbaiki apa.`,
      hints: [`Kerjakan soalnya dulu tanpa melihat jawaban ${nama}.`, ...q.hints.slice(1, 4), `Sudah punya hasil sendiri? Bandingkan dengan jawaban ${nama}, yaitu ${label}.`],
    },
  };
}

// ---------- Susunan satu level ----------
export const URUTAN: Kartu['cara'][] = ['pilih', 'isi', 'periksa', 'isi', 'alasan'];
const tanda = (q: Soal) => q.prompt + JSON.stringify(q.visual);
function ambil(n: NodeId, ada: Set<string>, cocok: (q: Soal) => boolean, coba = 40): Soal | null {
  for (let i = 0; i < coba; i++) { const q = E.soal(n); if (!ada.has(tanda(q)) && cocok(q)) return q; }
  return null;
}
/** Urutan kartu yang selalu berupa cerita sehari-hari, di setiap level. */
export const KE_CERITA = 3;
/** Cerita dari kumpulan cerita, atau soal mesin yang memang berlatar kehidupan sehari-hari. */
function soalCerita(n: NodeId, ada: Set<string>): Soal | null {
  const mesin = () => ambil(n, ada, (q) => berkonteks(q) && bisaDiisi(q), 60) ?? ambil(n, ada, berkonteks, 60);
  if (punyaKonteks(n)) for (let i = 0; i < 20; i++) { const q = soalKonteks(n)!; if (!ada.has(tanda(q))) return { ...q, say: E.lisan(q.prompt) }; }
  return mesin();
}
/** Kartu ke-`i` (mulai 0) dalam satu kali main. `ada` mencatat soal yang sudah keluar. */
export function kartu(n: NodeId, i: number, ada: Set<string>): Kartu {
  const catat = (k: Kartu): Kartu => { ada.add(k.cara === 'tahap' ? k.t.cerita : k.cara === 'alasan' ? k.q.prompt : tanda(k.q)); return k; };
  const cara = URUTAN[i % URUTAN.length];
  if (i % URUTAN.length === KE_CERITA) {
    const q = soalCerita(n, ada);
    if (q) return catat({ cara: bisaDiisi(q) ? 'isi' : 'pilih', q, cerita: true });
  }
  if (cara === 'alasan') {
    const boleh = [punyaTahap(n) ? 'tahap' : '', punyaAlasan(n) ? 'alasan' : ''].filter(Boolean), x = boleh.length ? pick(boleh) : '';
    if (x === 'tahap') return catat({ cara: 'tahap', t: soalTahap(n)! });
    const q = x ? soalAlasan(n, ada) : null;
    if (q) return catat({ cara: 'alasan', q });
  }
  if (cara === 'periksa' || (cara === 'alasan' && Math.random() < 0.5)) {
    const q = ambil(n, ada, (s) => calonPeriksa(s).length > 0);
    const p = q && soalPeriksa(q);
    if (p) { ada.add(tanda(q)); return { cara: 'periksa', ...p }; }
  }
  if (cara !== 'pilih') {
    // Isian pertama mendahulukan soal berlatar sehari-hari pada separuh permainan.
    const q = (Math.random() < 0.5 ? ambil(n, ada, (s) => bisaDiisi(s) && berkonteks(s), 25) : null) ?? ambil(n, ada, bisaDiisi);
    if (q) return catat({ cara: 'isi', q });
  }
  return catat({ cara: 'pilih', q: ambil(n, ada, () => true, 15) ?? E.soal(n) });
}
