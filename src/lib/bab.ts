/* Bab 1: bagian gratis. Setiap pemain mendapat Bab 1 di satu kelas, yaitu kelasnya: tiga level, satu untuk warung (Bilangan), rumah (Geometri), dan sawah (Aljabar)
   di Kampung Nusantara. Kapal dan mercusuar sengaja belum tumbuh, karena di sanalah Bab 2 dimulai. */
import * as E from './engine.ts';
import type { NodeId } from './engine.ts';
import { kuasai, pemainBaru, today, type Profil, type State } from './store.ts';
import type { RingkasUji } from './ujiawal.ts';
import { MISI_AWAL } from './awal.ts';
import type { Mode } from './jalur.ts';
import { namaTempat } from './tempat.ts';
import { alamatSitus } from './alamat.ts';

export const BAB: Record<number, [NodeId, NodeId, NodeId]> = {
  1: ['n1', 'g1', 'a1'], 2: ['n3', 'g3', 'a3'], 3: ['b24', 'g21', 'a21'], 4: ['b27', 'g23', 'a24'], 5: ['b36', 'g31', 'a32'],
  6: ['b37', 'g33', 'a33'], 7: ['b42', 'g43', 'a44'], 8: ['b54', 'g52', 'a53'], 9: ['b62', 'g61', 'a62'],
};
export const KELAS_BAB = Object.keys(BAB).map(Number);
/** Awal Bab 2 di setiap kelas: satu level Pengukuran untuk kapal dan satu level Data untuk mercusuar. */
export const BAB2: Record<number, [NodeId, NodeId]> = {
  1: ['u1', 'd1'], 2: ['u3', 'd3'], 3: ['u22', 'd22'], 4: ['u24', 'd23'], 5: ['u32', 'd32'], 6: ['u33', 'd34'], 7: ['u42', 'd42'], 8: ['u52', 'd53'], 9: ['u63', 'd62'],
};

// ---------- satu kelas gratis untuk setiap pemain ----------
/** Kelas yang Bab 1-nya gratis: pilihan setelah uji awal, atau kelas saat berkenalan. */
export const kelasGratis = (S: State): number => { const k = S.kelasBab ?? S.profil?.kelas ?? 1; return BAB[k] ? k : 1; };
/** Kelasnya masih bisa diganti selama belum ada level Bab 1 yang diselesaikan. */
export const kelasTetap = (S: State) => BAB[kelasGratis(S)].some((id) => (S.nodes[id]?.main ?? 0) > 0);
export function gantiKelasGratis(S: State, k: number): boolean {
  if (!BAB[k] || kelasTetap(S)) return false;
  S.kelasBab = k; return true;
}
/** Level yang boleh dimainkan. Level yang sudah pernah diselesaikan tidak pernah dikunci lagi, dari kelas mana pun. */
export const levelBuka = (S: State, id: unknown) => BAB[kelasGratis(S)].includes(id as NodeId) || (kelasBabLevel(id) > 0 && (S.nodes[id as NodeId]?.main ?? 0) > 0);
const kelasBabLevel = (id: unknown) => KELAS_BAB.find((k) => BAB[k].includes(id as NodeId)) ?? 0;

/** Pemain yang dibuat sejak Bab 1 berlaku ditandai `paket: 'bab'`. Pemain lama tidak punya tanda itu, jadi semuanya tetap terbuka untuk mereka. */
export const pemainBab = (profil: Profil): State => ({ ...pemainBaru(), profil, paket: 'bab' });

// ---------- kode undangan ----------
/* Kode dan catatannya ada di browser, jadi ini hanya untuk masa uji coba, bukan pengaman pembayaran. Versi berbayar diperiksa di server. */
const KEY_KODE = 'alsyams-math-quest-kode';
export const rapikanKode = (t: string) => t.toUpperCase().replace(/[^A-Z0-9]/g, '');
const sidik = (t: string) => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };
const KODE_SAH = new Set([sidik('KAPTEN2027')]);
export const kodeSah = (t: string) => KODE_SAH.has(sidik(rapikanKode(t)));
export function pakaiKode(t: string): boolean {
  if (!kodeSah(t)) return false;
  try { localStorage.setItem(KEY_KODE, rapikanKode(t)); return true; } catch { return false; }
}
const punyaKode = () => { try { return kodeSah(localStorage.getItem(KEY_KODE) ?? ''); } catch { return false; } };
/** Benar bila pemain ini hanya boleh memainkan Bab 1. */
export const terbatas = (S: State) => S.paket === 'bab' && !punyaKode();

// ---------- kemajuan Bab 1 ----------
const main = (S: State, id: NodeId) => (S.nodes[id]?.bintang ?? 0) >= 2;
/** Dihitung dari level yang dimainkan sampai 2 bintang, sama dengan aturan kampung. Lulus lewat uji awal tidak dihitung. */
export const selesaiBab = (S: State, kelas: number) => BAB[kelas].filter((id) => main(S, id)).length;
export const tamatBab = (S: State, kelas: number) => selesaiBab(S, kelas) === 3;
export const kelasLevel = (id: NodeId) => kelasBabLevel(id) || 1;
/** Kelas yang disarankan uji awal: kelas anak kalau pulaunya cocok, kelas tertinggi di pulau sebelumnya, atau kelas pertama di pulau sesudahnya. */
export function saranKelas(kelas: number, R: Pick<RingkasUji, 'pulau'> | null): number {
  if (!R) return kelas;
  const cocok = E.pulauMain(kelas);
  if (R.pulau === cocok) return kelas;
  const di = KELAS_BAB.filter((k) => E.pulauMain(k) === R.pulau);
  return (R.pulau < cocok ? di.at(-1) : di[0]) ?? kelas;
}

// ---------- surat untuk Ayah Bunda ----------
/* Saat Bab 1 selesai, Kapten Syams menitipkan satu surat bersegel. Anak yang mengantar, orang tua yang membuka.
   Pesannya hanya memuat kelas, tanpa nama anak, dan tidak menyuruh membeli. */
export const adaSurat = (S: State) => terbatas(S) && tamatBab(S, kelasGratis(S)) && S.surat !== 'dibaca';
export const bacaSurat = (t: string | null) => (/^[1-9]$/.test(t ?? '') ? Number(t) : null);
export const pesanSurat = (kelas: number, alamat: string) => 'Ada surat bersegel dari Kapten Syams untuk Ayah Bunda.\n\nIsinya tentang tiga hal yang dikuasai di Bab 1 kelas ' + kelas + ', dan satu tantangan untuk dicoba bersama.\n\nBuka suratnya: ' + alamat + '/?surat=' + kelas;
/** Alamat yang dikirim ke keluarga. */
export const SITUS = alamatSitus();
/** Tempat orang tua bertanya dan meminta kode undangan. Hanya ditampilkan di layar orang tua. */
export const kontakOrtu = (kelas: number) => ({
  wa: 'https://wa.me/628567892884?text=' + encodeURIComponent('Halo, saya ingin membuka versi lengkap Alsyams Math Quest untuk anak kelas ' + kelas + '.'),
  ig: 'https://www.instagram.com/alsyams.id/',
});

// ---------- isi versi lengkap untuk anak ini ----------
/** Level yang belum dikuasai di pulau untuk kelas itu. */
export const sisaLevel = (S: State, kelas: number) => { const p = E.pulauMain(kelas); return E.zonaPulau(p).flatMap((z) => z.seq).filter((id) => !kuasai(S, id)).length; };

// ---------- teka-teki harian ----------
export interface Teka { tanya: string; jawab: number; satuan: string; bantu: string; bahas: string }
type Buat = { kelas: [number, number]; f: (n: (a: number, b: number) => number) => Teka };
const TEKA: Buat[] = [
  { kelas: [1, 2], f: (n) => { const a = n(12, 19), b = n(3, 8); return { tanya: `Tali kapal panjangnya ${a} meter. Pak Baso memotong ${b} meter. Berapa meter sisanya?`, jawab: a - b, satuan: 'meter', bantu: `Mulai dari ${a}, lalu mundur ${b} langkah.`, bahas: `${a} − ${b} = ${a - b}, jadi sisanya ${a - b} meter.` }; } },
  { kelas: [1, 2], f: (n) => { const a = n(3, 7) * 2; return { tanya: `Ada ${a} peti di dermaga. Setiap orang membawa 2 peti. Berapa orang yang dibutuhkan?`, jawab: a / 2, satuan: 'orang', bantu: 'Kelompokkan petinya dua-dua, lalu hitung kelompoknya.', bahas: `${a} peti dikelompokkan dua-dua menjadi ${a / 2} kelompok.` }; } },
  { kelas: [1, 2], f: (n) => { const a = n(3, 7), s = n(2, 6); return { tanya: `Pagi ini lewat ${a} kapal, dan sore ini ${a + s} kapal. Berapa lebih banyak kapal sore ini?`, jawab: s, satuan: 'kapal', bantu: `Hitung maju dari ${a} sampai ${a + s}.`, bahas: `Dari ${a} ke ${a + s} ada ${s} langkah.` }; } },
  { kelas: [1, 2], f: (n) => { const a = n(2, 6); return { tanya: `Satu papan panjangnya 5 jengkal. Berapa jengkal panjang ${a} papan yang disambung?`, jawab: 5 * a, satuan: 'jengkal', bantu: `Lompat lima sebanyak ${a} kali.`, bahas: `Lompat lima ${a} kali sampai di ${5 * a}.` }; } },
  { kelas: [1, 2], f: (n) => { const a = n(6, 8), d = n(2, 3); return { tanya: `Perahu berangkat pukul ${a} dan berlayar ${d} jam. Pukul berapa perahu itu tiba?`, jawab: a + d, satuan: 'tepat', bantu: `Putar jarum pendek ${d} angka dari ${a}.`, bahas: `${a} ditambah ${d} jam menjadi pukul ${a + d}.` }; } },
  { kelas: [3, 4], f: (n) => { const a = n(4, 9), b = n(6, 12); return { tanya: `Satu peti beratnya ${a} kilogram. Kapal memuat ${b} peti. Berapa kilogram semuanya?`, jawab: a * b, satuan: 'kilogram', bantu: `Ada ${b} kelompok, masing-masing ${a}.`, bahas: `${b} × ${a} = ${a * b} kilogram.` }; } },
  { kelas: [3, 4], f: (n) => { const a = n(3, 9); return { tanya: `Papan ${a} meter dipotong menjadi potongan 50 sentimeter. Jadi berapa potong?`, jawab: 2 * a, satuan: 'potong', bantu: 'Dari 1 meter, berapa potong 50 sentimeter yang didapat?', bahas: `Setiap meter menjadi 2 potong, jadi ${a} × 2 = ${2 * a}.` }; } },
  { kelas: [3, 4], f: (n) => { const a = n(11, 19), b = n(8, 17), c = n(12, 24); return { tanya: `Kak Mei mencatat kapal yang lewat: ${a} di hari Senin, ${b} di hari Selasa, dan ${c} di hari Rabu. Berapa kapal semuanya?`, jawab: a + b + c, satuan: 'kapal', bantu: 'Jumlahkan dua hari yang paling mudah dulu.', bahas: `${a} + ${b} + ${c} = ${a + b + c}.` }; } },
  { kelas: [3, 4], f: (n) => { const m = n(3, 9) * 5; return { tanya: `Kapal berangkat pukul 07.${m} dan tiba pukul 09.00. Berapa menit perjalanannya?`, jawab: 120 - m, satuan: 'menit', bantu: `Hitung dulu dari 07.${m} sampai 08.00.`, bahas: `Sampai 08.00 ada ${60 - m} menit, ditambah 60 menit menjadi ${120 - m} menit.` }; } },
  { kelas: [3, 4], f: (n) => { const p = n(6, 12), l = n(3, 5); return { tanya: `Geladak kapal berbentuk persegi panjang, ${p} meter kali ${l} meter. Berapa meter persegi luasnya?`, jawab: p * l, satuan: 'meter persegi', bantu: `Bayangkan ${l} baris petak, setiap baris ${p} petak.`, bahas: `${p} × ${l} = ${p * l} meter persegi.` }; } },
  { kelas: [5, 6], f: (n) => { const a = n(1, 4) * 3; return { tanya: `Papan ${a} meter dipotong-potong. Setiap potong panjangnya ¾ meter. Jadi berapa potong?`, jawab: a * 4 / 3, satuan: 'potong', bantu: 'Dari 3 meter, berapa potong ¾ meter yang didapat?', bahas: `Dari setiap 3 meter didapat 4 potong, jadi semuanya ${a * 4 / 3} potong.` }; } },
  { kelas: [5, 6], f: (n) => { const v = n(4, 10) * 2; return { tanya: `Kapal melaju ${v} kilometer per jam. Berapa kilometer yang ditempuh dalam 1½ jam?`, jawab: v * 1.5, satuan: 'kilometer', bantu: 'Hitung dulu untuk 1 jam, lalu untuk setengah jam.', bahas: `${v} kilometer ditambah setengahnya, ${v / 2}, menjadi ${v * 1.5} kilometer.` }; } },
  { kelas: [5, 6], f: (n) => { const r = n(14, 20), a = r - n(1, 5), b = r + n(1, 4); return { tanya: `Rata-rata kapal yang lewat selama 3 hari adalah ${r}. Hari pertama ${a} kapal dan hari kedua ${b} kapal. Berapa kapal di hari ketiga?`, jawab: 3 * r - a - b, satuan: 'kapal', bantu: 'Cari dulu jumlah kapal selama 3 hari.', bahas: `Jumlahnya 3 × ${r} = ${3 * r}. Dikurangi ${a} dan ${b}, sisanya ${3 * r - a - b}.` }; } },
  { kelas: [5, 6], f: (n) => { const p = n(4, 8), l = n(2, 4), t = n(2, 3); return { tanya: `Ruang muatan kapal berbentuk balok, ${p} m × ${l} m × ${t} m. Berapa peti berukuran 1 meter kubik yang muat?`, jawab: p * l * t, satuan: 'peti', bantu: 'Hitung dulu peti di lapisan paling bawah.', bahas: `Satu lapis ${p * l} peti, dan ada ${t} lapis, jadi ${p * l * t} peti.` }; } },
  { kelas: [5, 6], f: (n) => { const a = n(3, 9) * 40; return { tanya: `Tangki kapal berisi ${a} liter air. Sudah dipakai 25%. Berapa liter sisanya?`, jawab: a * 0.75, satuan: 'liter', bantu: '25% sama dengan seperempat.', bahas: `Seperempat dari ${a} adalah ${a / 4}, jadi sisanya ${a * 0.75} liter.` }; } },
  { kelas: [7, 9], f: (n) => { const c = n(4, 12); return { tanya: `Di peta berskala 1 : 200.000, jarak dua pulau ${c} cm. Berapa kilometer jarak sebenarnya?`, jawab: 2 * c, satuan: 'kilometer', bantu: '1 cm di peta mewakili 200.000 cm. Berapa kilometer itu?', bahas: `1 cm mewakili 2 km, jadi ${c} cm mewakili ${2 * c} km.` }; } },
  { kelas: [7, 9], f: (n) => { const [a, b, k] = ([[4, 6, 12], [6, 8, 24], [6, 9, 18], [8, 12, 24], [10, 15, 30]])[n(0, 4)]; return { tanya: `Lampu mercusuar berkedip setiap ${a} detik, dan lampu pelabuhan setiap ${b} detik. Keduanya baru saja berkedip bersama. Berapa detik lagi keduanya berkedip bersama?`, jawab: k, satuan: 'detik', bantu: `Cari bilangan yang ada di kelipatan ${a} dan kelipatan ${b}.`, bahas: `Kelipatan persekutuan terkecil dari ${a} dan ${b} adalah ${k}.` }; } },
  { kelas: [7, 9], f: (n) => { const a = n(4, 9) * 10, b = n(2, 5) * 5, j = n(3, 7); return { tanya: `Sewa perahu Rp${a}.000, ditambah Rp${b}.000 untuk setiap jam. Uang yang ada Rp${a + b * j}.000. Berapa jam paling lama?`, jawab: j, satuan: 'jam', bantu: 'Kurangi dulu biaya tetapnya.', bahas: `(${a + b * j}.000 − ${a}.000) : ${b}.000 = ${j} jam.` }; } },
  { kelas: [7, 9], f: (n) => { const p = n(2, 8); return { tanya: `Peluang hujan setiap hari di pulau ini 0,${p}. Dalam 30 hari, kira-kira berapa hari hujan?`, jawab: 3 * p, satuan: 'hari', bantu: 'Kalikan peluangnya dengan banyak hari.', bahas: `0,${p} × 30 = ${3 * p} hari. Kenyataannya bisa sedikit berbeda.` }; } },
  { kelas: [9, 9], f: (n) => { const k = n(2, 6); return { tanya: `Kapal berlayar ${3 * k} km ke timur, lalu ${4 * k} km ke utara. Berapa kilometer jarak lurusnya dari titik awal?`, jawab: 5 * k, satuan: 'kilometer', bantu: 'Gambar jalurnya. Dua sisi siku-sikunya sudah diketahui.', bahas: `√(${3 * k}² + ${4 * k}²) = √${25 * k * k} = ${5 * k} km.` }; } },
];
/** Teka-teki untuk satu tanggal dan kelas. Selalu sama sepanjang hari, dan setiap hari berganti. */
export function tekaHari(kelas: number, tanggal = today()): Teka {
  const hari = Math.floor(Date.UTC(+tanggal.slice(0, 4), +tanggal.slice(5, 7) - 1, +tanggal.slice(8)) / 864e5);
  const daftar = TEKA.filter((t) => kelas >= t.kelas[0] && kelas <= t.kelas[1]);
  let h = (hari * 7919 + kelas * 104729) % 2147483647;
  const n = (a: number, b: number) => { h = (h * 48271) % 2147483647; return a + (h % (b - a + 1)); };
  n(0, 1); return daftar[hari % daftar.length].f(n);
}
/** Tantangan untuk keluarga: hanya tanggal dan kelas, tanpa nama atau kemajuan anak. */
export const kodeTantang = (kelas: number, tanggal = today()) => tanggal + '-' + kelas;
export function bacaTantang(t: string | null): { kelas: number; tanggal: string } | null {
  const m = /^(20\d\d-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01]))-([1-9])$/.exec(t ?? '');
  return m ? { tanggal: m[1], kelas: Number(m[2]) } : null;
}
export const pesanTantang = (kelas: number, alamat: string) => 'Teka-teki Kapten Syams hari ini, kelas ' + kelas + ':\n\n' + tekaHari(kelas).tanya + '\n\nCoba jawab di sini: ' + alamat + '/?teka=' + kodeTantang(kelas);
export const tekaSelesai = (S: State, kelas: number) => S.teka?.tanggal === today() && S.teka.kelas === kelas;

// ---------- bab berikutnya dan Teropong Kapten ----------
/* Bab 2 sampai 5 berisi yang memang ada di versi lengkap untuk kelas itu. Di versi gratis namanya jelas dan gambarnya samar.
   Setelah teka-teki hari itu terjawab, anak boleh meneropong satu bab: gambarnya menjadi jelas, tetapi babnya tetap terkunci. */
/** `ajak` untuk anak, `isi` untuk daftar di layar orang tua. */
export interface BabLanjut { no: number; judul: string; ajak: string; isi: string }
export function babLanjut(kelas: number, mode?: Mode): BabLanjut[] {
  const p = E.pulauMain(kelas), M = MISI_AWAL[p - 1], N = E.PULAU_ISI[p];
  return [
    { no: 2, judul: 'Kapal di dermaga', ajak: 'Pak Baso mencari juru ukur untuk kapalnya. Kapal dan mercusuar ini berdiri dari hitunganmu.', isi: 'Pengukuran dan data, mulai dari level ' + BAB2[kelas].map((id) => '“' + E.NODE[id].title + '”').join(' dan ') + '.' },
    { no: 3, judul: M.n, ajak: M.t, isi: 'Misi proyek. ' + M.t },
    { no: 4, judul: 'Kantor Detektif', ajak: 'Setiap jebakan hitungan punya wajah dan kebiasaan. Kenali yang pernah menipumu, lalu tangkap.', isi: 'Latihan khusus untuk jebakan hitungan yang berulang pada anak.' },
    N ? { no: 5, judul: namaTempat(N.no, mode), ajak: 'Lewati gerbangnya untuk menjelajahi tempat berikutnya, dengan warga, soal, dan misi yang baru.', isi: 'Tujuan berikutnya, ' + N.kelas.toLowerCase() + ', dengan gerbang tantangan dan misinya sendiri.' }
      : { no: 5, judul: 'Simulasi TKA', ajak: 'Uji dirimu dengan latihan buatan Kapten, lengkap dengan pembahasannya.', isi: 'Latihan buatan sendiri, lengkap dengan pembahasan setiap soal.' },
  ];
}
export const babJelas = (S: State, no: number) => !terbatas(S) || !!S.teropong?.[no] || (no === 2 && tamatBab(S, kelasGratis(S)));
/** 'siap': boleh meneropong satu bab sekarang. */
export function statusTeropong(S: State): 'siap' | 'teka' | 'besok' | 'habis' {
  const kelas = kelasGratis(S);
  if (babLanjut(kelas).every((b) => babJelas(S, b.no))) return 'habis';
  if (Object.values(S.teropong ?? {}).includes(today())) return 'besok';
  return tekaSelesai(S, kelas) ? 'siap' : 'teka';
}
export function teropong(S: State, no: number): boolean {
  if (statusTeropong(S) !== 'siap' || babJelas(S, no)) return false;
  S.teropong = { ...S.teropong, [no]: today() }; return true;
}
