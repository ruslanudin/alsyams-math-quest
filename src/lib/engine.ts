/* Alsyams Math Quest: mesin soal Pulau 1 (Pulau Hitung), zona Bilangan.
   Tanpa DOM, supaya bisa diuji dengan Node (node --test) dan dipakai komponen React. */

export type NodeId = 'n1' | 'n2' | 'n3' | 'n4' | 'n5' | 'n6' | 'bonus';
export type Nilai = number | string;
export interface Pilihan { v: Nilai; label: string; why: string | null }
export interface Calon { v: Nilai; label?: string; why: string | null }
export type Visual =
  | { type: 'frames'; n: number; label10?: boolean }
  | { type: 'blocks'; t: number; s: number; label?: boolean }
  | { type: 'blocks2'; a: number; b: number }
  | { type: 'digits'; n: number }
  | { type: 'line'; lo: number; hi: number; mark?: number; ask?: number }
  | { type: 'jumps'; seq: number[]; step: number };
export interface Soal {
  node: NodeId; kind: string; prompt: string; say?: string; visual: Visual | null;
  answer: Nilai; choices: Pilihan[]; hints: string[]; hintVisual: Visual;
}
export interface InfoNode { id: NodeId; title: string; short: string; gen: () => Soal; bonus?: boolean; cp: string; cam: string; rumah: string }
export interface Tes { level: number; runtun: number; arah: number; belokan: number; n: number; lulus: Record<number, boolean>; riwayat: { level: number; benar: boolean }[]; selesai?: boolean; salahDasar?: number }
export interface HasilSoal { pertamaBenar: boolean | null; petunjuk: number; selesai: boolean; xp?: number }
export interface Barang { id: string; nama: string; harga: number[] }
export interface Beli { id: string; n: number }
export interface Pembeli { nama: string; items: Beli[]; total: number; bayar: number; kembali: number }
export interface Hari { daftar: Pembeli[]; hitung: Record<string, number>; terlaris: string }
export type Harga = Record<string, number>;

/* Alsyams Math Quest: mesin soal Pulau 1 (Pulau Hitung), zona Bilangan.
 Tanpa DOM, supaya bisa diuji dengan Node dan nanti dipindah ke Next.js.
 Setiap soal: { node, kind, prompt, say, visual, choices:[{v,label,why}], answer, hints:[5], hintVisual } */

const ri = (a: number, b: number): number => a + Math.floor(Math.random() * (b - a + 1));
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const shuffle = <T,>(arr: T[]): T[] => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const SATUAN = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan'];
export function kata(n: number): string {
  if (n < 0 || n > 100 || n !== Math.floor(n)) throw new Error('kata() 0..100');
  if (n === 100) return 'seratus';
  if (n < 10) return SATUAN[n];
  if (n === 10) return 'sepuluh';
  if (n === 11) return 'sebelas';
  if (n < 20) return SATUAN[n - 10] + ' belas';
  const t = Math.floor(n / 10), s = n % 10;
  return SATUAN[t] + ' puluh' + (s ? ' ' + SATUAN[s] : '');
}

// Ubah teks soal menjadi kalimat yang enak dibacakan.
export function lisan(t: string): string {
  return t
    .replace(/(\d+)\s*\+\s*(\d+)/g, '$1 tambah $2')
    .replace(/(\d+)\s*[−-]\s*(\d+)/g, '$1 kurang $2')
    .replace(/=\s*\?/g, 'sama dengan berapa?')
    .replace(/_{2,}|…/g, ' titik-titik ')
    .replace(/</g, ' lebih kecil dari ')
    .replace(/>/g, ' lebih besar dari ');
}

// Susun pilihan: jawaban + pengecoh unik (bilangan cacah, bukan jawaban).
export function susun(answer: Nilai, cands: (Calon | null)[], n = 4, opts: { max?: number } = {}): Pilihan[] {
  const seen = new Set<Nilai>([answer]);
  const out: Calon[] = [{ v: answer, why: null }];
  for (const c of cands) {
    if (out.length >= n) break;
    if (c == null || c.v == null) continue;
    if (typeof c.v === 'number' && (c.v < 0 || c.v !== Math.floor(c.v) || (opts.max != null && c.v > opts.max))) continue;
    if (seen.has(c.v)) continue;
    seen.add(c.v);
    out.push(c);
  }
  // Isi bila kurang, dengan tetangga jawaban.
  let d = 1;
  while (out.length < n && typeof answer === 'number' && d < 50) {
    for (const v of [answer + d, answer - d]) {
      if (out.length < n && v >= 0 && (opts.max == null || v <= opts.max) && !seen.has(v)) {
        seen.add(v);
        out.push({ v, why: 'Belum tepat. Coba hitung sekali lagi pelan-pelan.' });
      }
    }
    d++;
  }
  return shuffle(out).map((c) => ({ v: c.v, label: c.label || String(c.v), why: c.why }));
}

// ---------- Generator per node ----------

// N1: Bilangan sampai 20
function genN1(): Soal {
  if (Math.random() < 0.5) {
    const N = ri(6, 20);
    const rev = N >= 12 ? Number(String(N).split('').reverse().join('')) : null;
    const answer = N;
    const choices = susun(answer, shuffle([
      { v: N - 1, why: 'Hampir! Sepertinya ada bintang yang terlewat. Tunjuk satu per satu sambil menghitung.' },
      { v: N + 1, why: 'Hampir! Sepertinya ada bintang yang terhitung dua kali.' },
      rev && rev !== N ? { v: rev, why: 'Angka puluhan dan satuannya tertukar.' } : null,
      { v: N + 2, why: 'Kelebihan. Coba tandai bintang yang sudah dihitung.' },
      { v: N - 2, why: 'Kurang. Coba hitung lagi kotak kedua.' },
    ].filter(Boolean)));
    let M;
    do { M = ri(11, 18); } while (M === N);
    return {
      node: 'n1', kind: 'count',
      prompt: 'Ada berapa bintang?',
      visual: { type: 'frames', n: N },
      answer, choices,
      hints: [
        'Soal ini bertanya: ada berapa bintang semuanya di dalam kotak?',
        'Satu kotak penuh berisi 10 bintang. Apakah kotak pertama penuh?',
        N >= 10 ? 'Lihat lagi. Kotak yang penuh sudah kuberi tanda 10.' : 'Lihat lagi. Bintangnya tersusun 5 di baris atas dan sisanya di baris bawah.',
        N > 10
          ? 'Kotak pertama penuh, itu 10. Sekarang hitung terus bintang di kotak kedua: 11, 12, dan seterusnya.'
          : 'Hitung baris atas dulu: ada ' + Math.min(N, 5) + '. Lanjutkan menghitung baris bawah.',
        'Contoh: kalau kotak pertama penuh dan kotak kedua berisi ' + (M - 10) + ' bintang, kita hitung 10, lalu ' +
          Array.from({ length: M - 10 }, (_, i) => 11 + i).join(', ') + '. Jadi ada ' + M + ' bintang. Sekarang hitung bintangmu sendiri.',
      ],
      hintVisual: { type: 'frames', n: N, label10: true },
    };
  }
  return genSesudah('n1', 1, 20);
}

// Bilangan sesudah / sebelum, dipakai N1 (sampai 20) dan N2 (sampai 100)
function genSesudah(node: NodeId, lo: number, hi: number): Soal {
  const sesudah = Math.random() < 0.6;
  let n;
  if (node === 'n2' && Math.random() < 0.5) n = ri(2, 9) * 10 + (sesudah ? 9 : 0);
  else n = sesudah ? ri(lo, hi - 1) : ri(lo + 1, hi);
  if (!sesudah && n === 0) n = 1;
  const answer = sesudah ? n + 1 : n - 1;
  const t = Math.floor(n / 10), s = n % 10;
  const cands: (Calon | null)[] = sesudah
    ? [
        { v: n - 1, why: 'Itu bilangan sebelum ' + n + '. Sesudah artinya maju satu langkah.' },
        { v: n, why: 'Itu bilangannya sendiri. Kita cari yang datang tepat sesudahnya.' },
        s === 9 && t > 0 ? { v: Number(String(t) + '10'), why: 'Sesudah 9 satuan, kita pindah ke puluhan berikutnya. Bilangannya tetap ditulis dengan dua angka.' } : null,
        s === 9 ? { v: t * 10, why: 'Puluhannya ikut bertambah. Coba lihat garis bilangan.' } : null,
        { v: n + 2, why: 'Kelebihan satu langkah. Sesudah artinya tepat satu langkah maju.' },
      ]
    : [
        { v: n + 1, why: 'Itu bilangan sesudah ' + n + '. Sebelum artinya mundur satu langkah.' },
        { v: n, why: 'Itu bilangannya sendiri. Kita cari yang datang tepat sebelumnya.' },
        { v: n - 2, why: 'Kelebihan satu langkah mundur.' },
      ];
  const choices = susun(answer, cands.filter(Boolean), 4, { max: 100 });
  const kataArah = sesudah ? 'sesudah' : 'sebelum';
  let m;
  do { m = ri(lo + 1, Math.min(hi - 1, lo + 30)); } while (m === n);
  const tw = sesudah ? m + 1 : m - 1;
  const step4 = sesudah
    ? (s === 9
        ? 'Sesudah 9 satuan, satuannya kembali ke 0 dan puluhannya bertambah satu. Jadi puluhannya menjadi berapa?'
        : 'Hitung maju: ' + [n - 2, n - 1, n].filter((x) => x >= 0).join(', ') + ', lalu bilangan apa?')
    : 'Hitung mundur: ' + [n + 2, n + 1, n].filter((x) => x <= 100).join(', ') + ', lalu bilangan apa?';
  return {
    node, kind: kataArah,
    prompt: 'Bilangan ' + kataArah + ' ' + n + ' adalah …',
    visual: null,
    answer, choices,
    hints: [
      'Soal ini bertanya bilangan yang datang tepat ' + kataArah + ' ' + n + ' saat kita menghitung.',
      sesudah ? 'Kalau kamu menghitung sampai ' + n + ', apa yang kamu sebut berikutnya?' : 'Kalau kamu menghitung mundur dari ' + n + ', apa yang kamu sebut berikutnya?',
      'Lihat garis bilangan. ' + n + ' kuberi warna. Bilangan yang dicari ada di tanda tanya.',
      step4,
      'Contoh: bilangan ' + kataArah + ' ' + m + ' adalah ' + tw + ', karena ' + (sesudah ? m + ' lalu ' + tw : tw + ' lalu ' + m) + '. Sekarang coba soalmu.',
    ],
    hintVisual: { type: 'line', lo: Math.max(0, n - 3), hi: Math.min(100, n + 3), mark: n, ask: answer },
  };
}

// N2: Bilangan sampai 100
function genN2(): Soal {
  if (Math.random() < 0.5) return genSesudah('n2', 20, 99);
  let t = ri(2, 9), s = ri(0, 9);
  const n = t * 10 + s;
  const cands = [
    s > 0 && s !== t ? { v: s * 10 + t, why: 'Puluhan dan satuannya tertukar. Yang disebut pertama adalah puluhan.' } : null,
    s > 0 ? { v: t * 100 + s, why: kata(n) + ' ditulis dengan dua angka saja: puluhan lalu satuan.' } : { v: t, why: kata(n) + ' artinya ' + t + ' puluhan. Tempat satuannya diisi 0.' },
    n + 10 <= 99 ? { v: n + 10, why: 'Lihat lagi kata puluhnya. Ada berapa puluhan?' } : { v: n - 10, why: 'Lihat lagi kata puluhnya. Ada berapa puluhan?' },
    { v: n + 1, why: 'Lihat lagi kata satuannya.' },
  ].filter(Boolean);
  const choices = susun(n, cands, 4, { max: 999 });
  let t2, s2;
  do { t2 = ri(2, 9); s2 = ri(1, 9); } while (t2 * 10 + s2 === n);
  return {
    node: 'n2', kind: 'kata',
    prompt: 'Angka untuk "' + kata(n) + '" adalah …',
    say: 'Angka untuk ' + kata(n) + ' adalah titik-titik',
    visual: null,
    answer: n, choices,
    hints: [
      'Kata "' + SATUAN[t] + ' puluh" menunjukkan puluhan' + (s ? ', dan kata "' + SATUAN[s] + '" menunjukkan satuan.' : '. Tidak ada kata satuan.'),
      SATUAN[t] + ' puluh itu berapa ikat sepuluh? Dan sisanya berapa?',
      'Lihat balok ini. Satu batang panjang sama dengan 10, satu kotak kecil sama dengan 1.',
      SATUAN[t] + ' puluh ditulis ' + t + ' di tempat puluhan. Sekarang, angka apa yang ditulis di tempat satuan?',
      'Contoh: "' + kata(t2 * 10 + s2) + '" berarti ' + t2 + ' puluhan dan ' + s2 + ' satuan, jadi ditulis ' + (t2 * 10 + s2) + '. Sekarang coba soalmu.',
    ],
    hintVisual: { type: 'blocks', t, s },
  };
}

// N3: Nilai tempat
function genN3(): Soal {
  if (Math.random() < 0.5) {
    const t = ri(1, 9), s = ri(0, 9), n = t * 10 + s;
    const cands = [
      s > 0 && s !== t ? { v: s * 10 + t, why: 'Batang panjang adalah puluhan, kotak kecil adalah satuan. Sepertinya tertukar.' } : null,
      { v: t + s, why: 'Satu batang bernilai 10, bukan 1.' },
      { v: n + 10, why: 'Coba hitung lagi batangnya.' },
      { v: n - 1 >= 10 ? n - 1 : n + 1, why: 'Coba hitung lagi kotak kecilnya.' },
    ].filter(Boolean);
    let t2, s2;
    do { t2 = ri(1, 9); s2 = ri(1, 9); } while (t2 === t && s2 === s);
    return {
      node: 'n3', kind: 'balok',
      prompt: 'Berapa bilangan yang ditunjukkan balok ini?',
      visual: { type: 'blocks', t, s },
      answer: n, choices: susun(n, cands, 4, { max: 99 }),
      hints: [
        'Ada batang panjang dan kotak kecil. Kita cari bilangan yang mereka tunjukkan.',
        'Satu batang panjang berisi 10 kotak. Ada berapa batang? Ada berapa kotak kecil?',
        'Lihat lagi. Setiap batang sudah kuberi tanda 10.',
        'Ada ' + t + ' batang, jadi ' + t + ' puluhan. Tulis ' + t + ' di tempat puluhan. Angka apa di tempat satuan?',
        'Contoh: ' + t2 + ' batang dan ' + s2 + ' kotak kecil berarti ' + t2 + ' puluhan dan ' + s2 + ' satuan, jadi ' + (t2 * 10 + s2) + '. Sekarang coba soalmu.',
      ],
      hintVisual: { type: 'blocks', t, s, label: true },
    };
  }
  let t, s;
  do { t = ri(1, 9); s = ri(1, 9); } while (t === s);
  const n = t * 10 + s;
  const tanyaPuluhan = Math.random() < 0.6;
  const d = tanyaPuluhan ? t : s;
  const answer = tanyaPuluhan ? t * 10 : s;
  const cands: Calon[] = tanyaPuluhan
    ? [
        { v: t, why: 'Angka ' + t + ' ada di tempat puluhan, jadi nilainya ' + t + ' puluhan, bukan ' + t + ' satuan.' },
        { v: n, why: 'Itu bilangan seluruhnya. Kita hanya mencari nilai angka ' + t + '.' },
        { v: s, why: 'Itu angka satuannya. Kita mencari nilai angka ' + t + '.' },
        { v: s * 10, why: 'Itu nilai angka ' + s + '. Kita mencari nilai angka ' + t + '.' },
      ]
    : [
        { v: s * 10, why: 'Angka ' + s + ' ada di tempat satuan, jadi nilainya hanya ' + s + ' satuan.' },
        { v: n, why: 'Itu bilangan seluruhnya. Kita hanya mencari nilai angka ' + s + '.' },
        { v: t * 10, why: 'Itu nilai angka ' + t + '. Kita mencari nilai angka ' + s + '.' },
        { v: t, why: 'Itu angka puluhannya. Kita mencari nilai angka ' + s + '.' },
      ];
  let n2;
  do { n2 = ri(2, 9) * 10 + ri(1, 9); } while (n2 === n || Math.floor(n2 / 10) === n2 % 10);
  const t2 = Math.floor(n2 / 10), s2 = n2 % 10;
  return {
    node: 'n3', kind: 'nilai',
    prompt: 'Pada bilangan ' + n + ', angka ' + d + ' bernilai …',
    visual: { type: 'digits', n },
    answer, choices: susun(answer, cands, 4, { max: 99 }),
    hints: [
      'Bilangan ' + n + ' punya dua tempat: puluhan dan satuan. Angka ' + d + ' ada di tempat yang mana?',
      'Angka kiri ada di tempat puluhan, angka kanan di tempat satuan. Angka ' + d + ' ada di kiri atau kanan?',
      'Lihat balok untuk ' + n + '. Batang panjang adalah puluhan, kotak kecil adalah satuan.',
      tanyaPuluhan
        ? 'Angka ' + t + ' ada di tempat puluhan. Satu puluhan bernilai 10. Jadi ' + t + ' puluhan bernilai berapa?'
        : 'Angka ' + s + ' ada di tempat satuan. Satu satuan bernilai 1. Jadi ' + s + ' satuan bernilai berapa?',
      'Contoh: pada ' + n2 + ', angka ' + t2 + ' bernilai ' + t2 * 10 + ' dan angka ' + s2 + ' bernilai ' + s2 + '. Sekarang coba soalmu.',
    ],
    hintVisual: { type: 'blocks', t, s, label: true },
  };
}

// N4: Membandingkan
function genN4(): Soal {
  let a, b;
  const r = Math.random();
  if (r < 0.35) { // angka tertukar, 38 dan 83
    let t, s;
    do { t = ri(1, 9); s = ri(1, 9); } while (t === s);
    a = t * 10 + s; b = s * 10 + t;
  } else if (r < 0.7) { // puluhan sama
    const t = ri(1, 9);
    let s1, s2;
    do { s1 = ri(0, 9); s2 = ri(0, 9); } while (s1 === s2);
    a = t * 10 + s1; b = t * 10 + s2;
  } else {
    do { a = ri(10, 99); b = ri(10, 99); } while (a === b);
  }
  const ta = Math.floor(a / 10), tb = Math.floor(b / 10), sa = a % 10, sb = b % 10;
  const samaPuluhan = ta === tb;
  const banding = samaPuluhan
    ? 'Puluhannya sama-sama ' + ta + '. Sekarang bandingkan satuannya: ' + sa + ' dan ' + sb + '. Mana yang lebih banyak?'
    : a + ' punya ' + ta + ' puluhan, ' + b + ' punya ' + tb + ' puluhan. Mana yang puluhannya lebih banyak?';
  let x, y;
  do { x = ri(2, 9); y = ri(1, x - 1); } while ([a, b].includes(x * 10 + y) || [a, b].includes(y * 10 + x));
  const p1 = x * 10 + y, p2 = y * 10 + x;
  const twin = 'Contoh: ' + p1 + ' dan ' + p2 + '. ' + p1 + ' punya ' + x + ' puluhan, ' + p2 + ' punya ' + y + ' puluhan, jadi ' + p1 + ' lebih besar. Kalau puluhannya sama, lihat satuannya.';

  if (Math.random() < 0.5) {
    const besar = Math.random() < 0.65;
    const answer = besar ? Math.max(a, b) : Math.min(a, b);
    const other = answer === a ? b : a;
    const why = !samaPuluhan && Math.max(sa, sb) > 0 && ((besar && (other % 10) > (answer % 10)) || (!besar && (other % 10) < (answer % 10)))
      ? 'Satuan tidak menentukan di sini. Bandingkan puluhannya dulu.'
      : 'Belum tepat. Bandingkan puluhannya dulu, lalu satuannya.';
    return {
      node: 'n4', kind: besar ? 'besar' : 'kecil',
      prompt: 'Mana yang lebih ' + (besar ? 'besar' : 'kecil') + '?',
      visual: null,
      answer,
      choices: [a, b].map((v) => ({ v, label: String(v), why: v === answer ? null : why })),
      hints: [
        'Ada dua bilangan, ' + a + ' dan ' + b + '. Kita cari yang lebih ' + (besar ? 'besar' : 'kecil') + '.',
        'Bandingkan puluhannya dulu. Puluhan ada di angka sebelah kiri.',
        'Lihat balok keduanya. Batang panjang adalah puluhan.',
        banding,
        twin,
      ],
      hintVisual: { type: 'blocks2', a, b },
    };
  }
  if (Math.random() < 0.15) b = a;
  const answer = a > b ? '>' : a < b ? '<' : '=';
  const why: Record<string, string> = {
    '>': 'Belum tepat. Ujung lancip menunjuk ke bilangan yang lebih kecil, mulut yang terbuka menghadap yang lebih besar.',
    '<': 'Belum tepat. Ujung lancip menunjuk ke bilangan yang lebih kecil, mulut yang terbuka menghadap yang lebih besar.',
    '=': 'Tanda = hanya untuk dua bilangan yang sama persis. Apakah kedua bilangan ini sama?',
  };
  if (answer === '=') why['<'] = why['>'] = 'Lihat lagi: kedua bilangannya sama persis.';
  return {
    node: 'n4', kind: 'tanda',
    prompt: a + ' __ ' + b,
    say: 'Tanda apa yang tepat di antara ' + a + ' dan ' + b + '?',
    visual: null,
    answer,
    choices: ['<', '>', '='].map((v) => ({ v, label: v, why: v === answer ? null : why[v] })),
    hints: [
      'Kita cari tanda yang tepat di antara ' + a + ' dan ' + b + ': lebih kecil, lebih besar, atau sama dengan.',
      'Tanda < dan > seperti mulut buaya yang selalu membuka ke bilangan yang lebih besar. Mana yang lebih besar?',
      'Lihat balok keduanya. Batang panjang adalah puluhan.',
      a === b ? 'Puluhannya sama, satuannya juga sama. Jadi bagaimana hubungan keduanya?' : banding,
      'Contoh: ' + p1 + ' __ ' + p2 + '. ' + p1 + ' lebih besar, jadi mulut buaya membuka ke ' + p1 + ': ' + p1 + ' > ' + p2 + '. Sekarang coba soalmu.',
    ],
    hintVisual: { type: 'blocks2', a, b },
  };
}

// Penjumlahan dan pengurangan sampai 20 (dipakai juga oleh misi Warung Mini)
function petunjukTambah(a: number, b: number): string[] {
  const big = Math.max(a, b), small = Math.min(a, b), sum = a + b;
  const lewat10 = big < 10 && sum > 10;
  let c, d;
  do { c = ri(lewat10 ? 6 : 2, 9); d = ri(2, 9); } while ((c === big && d === small) || (c === small && d === big) || (lewat10 ? c + d <= 10 : c + d > 20) || c + d === sum);
  const twinStep = (c < 10 && c + d > 10)
    ? 'Dari ' + c + ' lompat ' + (10 - c) + ' sampai 10, masih ada ' + (d - (10 - c)) + ' lompatan lagi, jadi sampai ' + (c + d) + '.'
    : 'Dari ' + c + ' lompat ' + d + ' kali: ' + Array.from({ length: d }, (_, i) => c + 1 + i).join(', ') + '.';
  return [
    'Soal ini meminta kita menggabungkan ' + a + ' dan ' + b + '.',
    'Mulai dari bilangan yang lebih besar, lalu hitung maju sebanyak bilangan yang lebih kecil. Kita mulai dari berapa?',
    'Lihat garis bilangan. Mulai dari ' + big + ' yang kuberi warna, lalu lompat ' + small + ' kali ke kanan.',
    lewat10
      ? 'Dari ' + big + ', lompat ' + (10 - big) + ' dulu sampai 10. Masih ada berapa lompatan lagi? Lanjutkan dari 10.'
      : 'Dari ' + big + ', lompatan pertama sampai di ' + (big + 1) + '. Lanjutkan ' + (small - 1) + ' lompatan lagi.',
    'Contoh: ' + c + ' + ' + d + '. ' + twinStep + ' Jadi ' + c + ' + ' + d + ' = ' + (c + d) + '. Sekarang coba soalmu.',
  ];
}
function petunjukKurang(a: number, b: number): string[] {
  const diff = a - b;
  const lewat10 = a > 10 && diff < 10;
  let c, d;
  do { c = ri(lewat10 ? 11 : 6, lewat10 ? 18 : 20); d = ri(2, 9); } while (d >= c || (c === a && d === b) || (lewat10 && c - d >= 10) || c - d === diff);
  const twinStep = (c > 10 && c - d < 10)
    ? 'Dari ' + c + ' mundur ' + (c - 10) + ' sampai 10, masih mundur ' + (d - (c - 10)) + ' lagi, jadi sampai ' + (c - d) + '.'
    : 'Dari ' + c + ' mundur ' + d + ' kali: ' + Array.from({ length: d }, (_, i) => c - 1 - i).join(', ') + '.';
  return [
    'Soal ini meminta kita mengambil ' + b + ' dari ' + a + '.',
    'Mulai dari ' + a + ', lalu hitung mundur ' + b + ' langkah. Atau hitung maju dari ' + b + ' sampai ' + a + '.',
    'Lihat garis bilangan. Mulai dari ' + a + ' yang kuberi warna, lalu mundur ' + b + ' kali ke kiri.',
    lewat10
      ? 'Dari ' + a + ', mundur ' + (a - 10) + ' dulu sampai 10. Masih harus mundur berapa langkah lagi? Lanjutkan dari 10.'
      : 'Dari ' + a + ', langkah mundur pertama sampai di ' + (a - 1) + '. Lanjutkan ' + (b - 1) + ' langkah lagi.',
    'Contoh: ' + c + ' − ' + d + '. ' + twinStep + ' Jadi ' + c + ' − ' + d + ' = ' + (c - d) + '. Sekarang coba soalmu.',
  ];
}
function salahTambah(a: number, b: number): Calon[] {
  const sum = a + b, big = Math.max(a, b);
  return [
    { v: sum - 1, why: 'Hampir! Saat menghitung maju dari ' + big + ', lompatan pertama sampai di ' + (big + 1) + ', bukan ' + big + '.' },
    { v: sum + 1, why: 'Hampir! Sepertinya ada lompatan yang terhitung dua kali.' },
    { v: Math.abs(a - b), why: 'Sepertinya kamu mengurangi. Tanda + artinya digabung, jadi hasilnya lebih banyak.' },
    { v: sum + 2, why: 'Kelebihan. Hitung lompatannya sambil menunjuk.' },
    { v: sum - 2, why: 'Kurang. Hitung lompatannya sambil menunjuk.' },
  ];
}
function salahKurang(a: number, b: number): Calon[] {
  const diff = a - b;
  const out: Calon[] = [
    { v: diff + 1, why: 'Hampir! Saat mundur dari ' + a + ', langkah pertama sampai di ' + (a - 1) + ', bukan ' + a + '.' },
    { v: diff - 1, why: 'Hampir! Sepertinya ada langkah yang terhitung dua kali.' },
    { v: a + b, why: 'Sepertinya kamu menambah. Tanda − artinya diambil, jadi hasilnya lebih sedikit.' },
  ];
  const s = a % 10;
  if (a > 10 && b > s) out.splice(1, 0, { v: 10 + (b - s), why: 'Satuan ' + s + ' tidak bisa langsung dikurangi ' + b + '. Mundur dulu sampai 10, lalu lanjutkan.' });
  return out;
}

// N5: Tambah sampai 20
const BENDA = ['kelereng', 'apel', 'kue', 'bola', 'pensil', 'jeruk', 'kancing', 'bunga'];
function genN5(): Soal {
  let a, b;
  if (Math.random() < 0.6) { a = ri(5, 9); b = ri(11 - a, 9); } // melewati 10
  else { a = ri(2, 15); b = ri(2, Math.min(9, 20 - a)); }
  if (Math.random() < 0.5) [a, b] = [b, a];
  const sum = a + b;
  const cerita = Math.random() < 0.35;
  const benda = pick(BENDA);
  const prompt = cerita ? 'Ani punya ' + a + ' ' + benda + '. Budi memberi ' + b + ' ' + benda + ' lagi. Berapa ' + benda + ' Ani sekarang?' : a + ' + ' + b + ' = ?';
  return {
    node: 'n5', kind: cerita ? 'cerita' : 'tambah',
    prompt,
    visual: null,
    answer: sum,
    choices: susun(sum, salahTambah(a, b), 4, { max: 40 }),
    hints: petunjukTambah(a, b),
    hintVisual: { type: 'line', ...jendela(Math.max(a, b), sum), mark: Math.max(a, b) },
  };
}

// N6: Kurang sampai 20
function genN6(): Soal {
  let a, b;
  if (Math.random() < 0.6) { a = ri(11, 18); b = ri(a - 9, 9); if (b < 2) b = 2; } // melewati 10
  else { a = ri(6, 20); b = ri(2, Math.min(9, a - 1)); }
  const diff = a - b;
  const cerita = Math.random() < 0.35;
  const benda = pick(BENDA);
  const prompt = cerita ? 'Ada ' + a + ' ' + benda + ' di keranjang. ' + b + ' ' + benda + ' diambil. Berapa sisanya?' : a + ' − ' + b + ' = ?';
  return {
    node: 'n6', kind: cerita ? 'cerita' : 'kurang',
    prompt,
    visual: null,
    answer: diff,
    choices: susun(diff, salahKurang(a, b), 4, { max: 40 }),
    hints: petunjukKurang(a, b),
    hintVisual: { type: 'line', ...jendela(diff, a), mark: a },
  };
}

// Jendela garis bilangan 13 titik yang memuat dua bilangan.
export function jendela(x: number, y: number): { lo: number; hi: number } {
  const lo0 = Math.max(0, Math.min(x, y) - 2);
  const lo = Math.min(lo0, Math.max(0, 20 - 12), Math.min(x, y));
  return { lo, hi: lo + 12 };
}

// Bonus Cambridge: lompat 2, 5, 10
function genBonus(): Soal {
  const step = pick([2, 5, 10]);
  const maxK = step === 2 ? 11 : step === 5 ? 15 : 6;
  const k = ri(0, maxK);
  const start = k * step;
  const seq = [0, 1, 2, 3].map((i) => start + i * step);
  const last = seq[3];
  const answer = last + step;
  const cands = [
    { v: last + 1, why: 'Pola ini melompat ' + step + '-' + step + ', bukan satu-satu.' },
    { v: last + 2 * step, why: 'Kelebihan satu lompatan. Cari bilangan tepat sesudah ' + last + ' dalam pola ini.' },
    { v: last + step - 1, why: 'Hampir! Hitung lagi lompatan ' + step + ' dari ' + last + '.' },
    { v: last + step + 1, why: 'Hampir! Hitung lagi lompatan ' + step + ' dari ' + last + '.' },
  ];
  const step2 = step === 2 ? 5 : 2;
  const tw = [0, 1, 2, 3].map((i) => 10 + i * step2);
  return {
    node: 'bonus', kind: 'pola',
    prompt: seq.join(', ') + ', __',
    say: seq.join(', ') + ', lalu berapa?',
    visual: null,
    answer,
    choices: susun(answer, cands, 4, { max: 200 }),
    hints: [
      'Lihat polanya. Bilangannya naik berapa setiap kali?',
      'Dari ' + seq[0] + ' ke ' + seq[1] + ' naik berapa? Dari ' + seq[1] + ' ke ' + seq[2] + ' naik berapa?',
      'Lihat lompatannya di garis bilangan. Setiap lompatan sama panjang.',
      'Polanya naik ' + step + ' setiap langkah. Lanjutkan satu lompatan lagi dari ' + last + '.',
      'Contoh: ' + tw.join(', ') + ', lalu ' + (tw[3] + step2) + ', karena polanya naik ' + step2 + '. Sekarang coba soalmu.',
    ],
    hintVisual: { type: 'jumps', seq, step },
  };
}

export const NODES: InfoNode[] = [
  { id: 'n1', title: 'Bilangan sampai 20', short: 'Sampai 20', gen: genN1,
    cp: 'CP fase A Bilangan: membilang dan membaca bilangan cacah', cam: 'Cambridge Stage 1 Number: count, read and write numbers to 20',
    rumah: 'Hitung barang di rumah bersama, misalnya sendok atau sandal, lalu kelompokkan per 10.' },
  { id: 'n2', title: 'Bilangan sampai 100', short: 'Sampai 100', gen: genN2,
    cp: 'CP fase A Bilangan: bilangan cacah sampai 100', cam: 'Cambridge Stage 2 Number: numbers to 100',
    rumah: 'Sebut bilangan bergantian sampai 100 dan cari nomor rumah atau halaman buku.' },
  { id: 'n3', title: 'Nilai tempat', short: 'Nilai tempat', gen: genN3,
    cp: 'CP fase A Bilangan: nilai tempat puluhan dan satuan', cam: 'Cambridge Stage 2 Number: place value (tens and ones)',
    rumah: 'Ikat stik es krim per 10, lalu buat bilangan dengan ikatan dan stik lepas.' },
  { id: 'n4', title: 'Membandingkan', short: 'Bandingkan', gen: genN4,
    cp: 'CP fase A Bilangan: membandingkan dan mengurutkan bilangan', cam: 'Cambridge Stage 2 Number: compare and order, < > =',
    rumah: 'Bandingkan harga dua barang di warung: mana yang lebih mahal?' },
  { id: 'n5', title: 'Tambah sampai 20', short: 'Tambah', gen: genN5,
    cp: 'CP fase A Bilangan: penjumlahan sampai 20', cam: 'Cambridge Stage 1 Number: addition within 20',
    rumah: 'Main dadu dua buah dan jumlahkan matanya, mulai dari angka yang lebih besar.' },
  { id: 'n6', title: 'Kurang sampai 20', short: 'Kurang', gen: genN6,
    cp: 'CP fase A Bilangan: pengurangan sampai 20', cam: 'Cambridge Stage 1 Number: subtraction within 20',
    rumah: 'Hitung kembalian saat belanja kecil, dengan menghitung maju dari harga ke uang bayar.' },
  { id: 'bonus', title: 'Lompat 2, 5, 10', short: 'Lompat', gen: genBonus, bonus: true,
    cp: 'Pola bilangan (fase A Aljabar, dikenalkan lebih awal)', cam: 'Cambridge Stage 1 to 2 Number: count on in steps of 2, 5 and 10',
    rumah: 'Hitung sepasang-sepasang kaus kaki (2), jari tangan (5), dan uang Rp10.000-an (10).' },
];
export const NODE = Object.fromEntries(NODES.map((n) => [n.id, n])) as Record<NodeId, InfoNode>;

export function soal(nodeId: NodeId): Soal { return NODE[nodeId].gen(); }

// Tes penempatan adaptif: dua benar berturut naik satu node, satu salah turun satu node.
export function tesBaru(kelas: number): Tes {
  const mulai = kelas >= 2 ? 3 : 1;
  return { level: mulai, runtun: 0, arah: 0, belokan: 0, n: 0, lulus: {}, riwayat: [] };
}
export function tesJawab(t: Tes, benar: boolean): Tes {
  t.n++;
  t.riwayat.push({ level: t.level, benar });
  let arahBaru = 0;
  if (benar) {
    t.runtun++;
    if (t.runtun >= 2) {
      t.lulus[t.level] = true;
      t.runtun = 0;
      if (t.level < 6) { t.level++; arahBaru = 1; } else { t.selesai = true; }
    }
  } else {
    t.runtun = 0;
    if (t.level > 1) { t.level--; arahBaru = -1; } else { t.salahDasar = (t.salahDasar || 0) + 1; if (t.salahDasar >= 3) t.selesai = true; }
  }
  if (arahBaru) {
    if (t.arah && arahBaru !== t.arah) t.belokan++;
    t.arah = arahBaru;
  }
  if (t.n >= 12 || t.belokan >= 3) t.selesai = true;
  return t;
}
// Node mulai = node pertama yang belum lulus, dengan semua node di bawahnya lulus.
export function tesHasil(t: Tes): { mulai: number; lulusSampai: number } {
  let mulai = 1;
  while (mulai <= 6 && t.lulus[mulai]) mulai++;
  // Node di bawah node tertinggi yang lulus dianggap dikuasai juga (prasyarat).
  const tertinggi = Math.max(0, ...Object.keys(t.lulus).map(Number));
  if (tertinggi >= mulai) mulai = Math.min(7, tertinggi + 1);
  return { mulai, lulusSampai: mulai - 1 };
}

// Bintang satu level: 1 selesai, 2 jika 80 persen benar, 3 jika 80 persen benar tanpa petunjuk tingkat 4 ke atas.
export function bintang(hasil: HasilSoal[]): number {
  const n = hasil.length;
  const benar = hasil.filter((h) => h.pertamaBenar).length;
  if (benar / n < 0.8) return 1;
  if (hasil.some((h) => h.petunjuk >= 4)) return 2;
  return 3;
}
export function xpSoal(h: HasilSoal): number {
  if (!h.selesai) return 0;
  return h.pertamaBenar && h.petunjuk < 3 ? 10 : 5;
}

// ---------- Misi Warung Mini ----------
export const BARANG: Barang[] = [
  { id: 'permen', nama: 'Permen', harga: [1, 2, 3] },
  { id: 'kue', nama: 'Kue', harga: [4, 5, 6] },
  { id: 'jus', nama: 'Jus', harga: [3, 4, 6] },
  { id: 'pensil', nama: 'Pensil', harga: [5, 7, 8] },
];
const PEMBELI = ['Pak Ujang', 'Bu Siti', 'Dimas', 'Kak Rina', 'Nenek Ijah', 'Raka'];
// Tiga pembeli, masing-masing membeli dua barang. Barang terlaris dibuat tunggal.
export function pembeliHari(harga: Harga): Hari {
  for (let coba = 0; coba < 200; coba++) {
    const nama = shuffle(PEMBELI).slice(0, 3);
    const daftar: Pembeli[] = nama.map((n) => {
      const x = pick(BARANG).id;
      const y = Math.random() < 0.25 ? x : pick(BARANG).id;
      const items = x === y ? [{ id: x, n: 2 }] : [{ id: x, n: 1 }, { id: y, n: 1 }];
      const total = items.reduce((s, it) => s + harga[it.id] * it.n, 0);
      const bayar = total < 10 ? 10 : 20;
      return { nama: n, items, total, bayar, kembali: bayar - total };
    });
    const hitung: Record<string, number> = {};
    for (const p of daftar) for (const it of p.items) hitung[it.id] = (hitung[it.id] || 0) + it.n;
    const mx = Math.max(...Object.values(hitung));
    const juara = Object.keys(hitung).filter((k) => hitung[k] === mx);
    if (juara.length === 1 && daftar.every((p) => p.total <= 18 && p.kembali > 0)) return { daftar, hitung, terlaris: juara[0] };
  }
  throw new Error('gagal menyusun pembeli');
}

// Petunjuk untuk total belanja dua barang
export function petunjukTotal(p: Pembeli, harga: Harga): { a: number; b: number; hints: string[]; mistakes: Calon[] } {
  const [a, b] = p.items.length === 2 ? [harga[p.items[0].id], harga[p.items[1].id]] : [harga[p.items[0].id], harga[p.items[0].id]];
  const h = petunjukTambah(a, b);
  h[0] = 'Kita perlu menjumlahkan harga barang yang dibeli ' + p.nama + ': ' + a + ' koin dan ' + b + ' koin.';
  return { a, b, hints: h, mistakes: salahTambah(a, b) };
}
export function petunjukKembali(p: Pembeli): { hints: string[]; mistakes: Calon[]; hintVisual: Visual } {
  const { total, bayar } = p;
  let c, e;
  do { c = ri(2, 9) + (bayar === 20 ? 10 : 0); e = bayar; } while (c === total);
  const langkah = Array.from({ length: e - c }, (_, i) => c + 1 + i).join(', ');
  return {
    hints: [
      p.nama + ' membayar ' + bayar + ' koin untuk belanja ' + total + ' koin. Kita cari berapa koin yang dikembalikan.',
      'Kembalian adalah selisih ' + bayar + ' dan ' + total + '. Coba hitung maju dari ' + total + ' sampai ' + bayar + '.',
      'Lihat garis bilangan. Mulai dari ' + total + ', hitung berapa lompatan sampai ' + bayar + '.',
      'Dari ' + total + ', lompatan pertama sampai di ' + (total + 1) + '. Itu 1. Teruskan sampai ' + bayar + ' sambil menghitung lompatannya.',
      'Contoh: belanja ' + c + ' koin, bayar ' + e + ' koin. Hitung maju ' + langkah + ': ada ' + (e - c) + ' lompatan, jadi kembaliannya ' + (e - c) + ' koin. Sekarang coba soalmu.',
    ],
    mistakes: [
      { v: bayar - total + 1, why: 'Hampir! Saat menghitung maju dari ' + total + ', jangan ikut menghitung ' + total + ' sendiri.' },
      { v: bayar - total - 1, why: 'Hampir! Hitung lompatannya sampai benar-benar tiba di ' + bayar + '.' },
      { v: bayar + total, why: 'Sepertinya kamu menambah. Kembalian artinya uang bayar dikurangi harga belanja.' },
      { v: total, why: 'Itu harga belanjanya. Kita mencari kembaliannya.' },
    ],
    hintVisual: { type: 'line', ...jendela(total, bayar), mark: total },
  };
}

