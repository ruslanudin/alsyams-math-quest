/* Menggabungkan kemajuan satu anak dari dua perangkat. Hasil belajar tidak pernah berkurang: yang dipakai selalu yang terbaik.
   Hal yang hanya boleh ada satu (pengaturan, simulasi yang sedang berjalan) diambil dari perangkat yang terakhir dipakai. */
import type { HariRapor } from './rapor.ts';
import type { State } from './store.ts';

type Peta<T> = Partial<Record<string, T>>;
/** JSON dengan urutan kunci tetap, karena Postgres mengubah urutan kunci jsonb. */
export function tetap(x: unknown): string {
  if (Array.isArray(x)) return '[' + x.map((y) => tetap(y ?? null)).join(',') + ']';
  if (x && typeof x === 'object') return '{' + Object.entries(x).filter(([, v]) => v !== undefined).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => JSON.stringify(k) + ':' + tetap(v)).join(',') + '}';
  return JSON.stringify(x) ?? 'null';
}
const perKunci = <T,>(a: Peta<T> | undefined, b: Peta<T> | undefined, f: (x: T, y: T) => T): Peta<T> | undefined => {
  if (!a || !b) return a ?? b;
  const H: Peta<T> = { ...b };
  for (const [k, v] of Object.entries(a)) if (v !== undefined) H[k] = H[k] === undefined ? v : f(v, H[k] as T);
  return H;
};
const satukan = <T,>(a: T[] = [], b: T[] = []): T[] => [...new Set([...a, ...b])];
/** Dua daftar bertanggal, yang terbaru dulu, tanpa isi kembar. */
const riwayat = <T extends { tanggal: string }>(a: T[] | undefined, b: T[] | undefined, maks: number): T[] | undefined => {
  if (!a || !b) return a ?? b;
  const ada = new Set<string>();
  return [...a, ...b].filter((x) => { const k = tetap(x); return ada.has(k) ? false : ada.add(k); }).sort((x, y) => (x.tanggal < y.tanggal ? 1 : x.tanggal > y.tanggal ? -1 : 0)).slice(0, maks);
};
/** Yang bertanggal lebih akhir. Bila sama, yang pertama. */
const akhir = <T extends { tanggal?: string }>(a: T | undefined, b: T | undefined): T | undefined => (!a || !b ? a ?? b : (b.tanggal ?? '') > (a.tanggal ?? '') ? b : a);
const selesai = (a?: { selesai: boolean }, b?: { selesai: boolean }) => (a || b ? { selesai: !!(a?.selesai || b?.selesai) } : undefined);
const hari = (a: HariRapor, b: HariRapor): HariRapor => {
  const p = perKunci<number>(a.p, b.p, Math.max) as HariRapor['p'], k = a.k || b.k ? satukan(a.k, b.k) : undefined;
  return { n: perKunci<[number, number]>(a.n, b.n, (x, y) => (y[0] > x[0] ? y : x)) as HariRapor['n'], ...(p ? { p } : {}), ...(k ? { k } : {}) };
};

/** `x` dan `y` boleh terbalik: yang lebih baru dilihat dari `diubah`. Bila sama, `x` dianggap lebih baru. */
export function gabung(x: State, y: State): State {
  const [B, L] = (y.diubah ?? 0) > (x.diubah ?? 0) ? [y, x] : [x, y];
  // Uji awal sungguhan mengalahkan uji yang dilewati. Selebihnya yang terakhir dikerjakan.
  const tes = !B.tes || !L.tes ? B.tes ?? L.tes : !!B.tes.lewat !== !!L.tes.lewat ? (B.tes.lewat ? L.tes : B.tes) : (L.tes.tanggal ?? '') > (B.tes.tanggal ?? '') ? L.tes : B.tes;
  const hasilUji = akhir(B.hasilUji, L.hasilUji);
  const streak = !L.streak.last || (B.streak.last ?? '') > L.streak.last ? B.streak : L.streak.last > (B.streak.last ?? '') ? L.streak : B.streak.n >= L.streak.n ? B.streak : L.streak;
  const tka = B.tka || L.tka ? { ...(B.tka?.jalan ? { jalan: B.tka.jalan } : {}), hasil: akhir(B.tka?.hasil, L.tka?.hasil), riwayat: riwayat(B.tka?.riwayat, L.tka?.riwayat, 12) } : undefined;
  const lihat = perKunci<number>(B.kampung?.lihat, L.kampung?.lihat, Math.max);
  const H: State = {
    ...L, ...B, tes, streak, hasilUji, tka,
    // Uji yang belum selesai di perangkat lama tidak dihidupkan lagi.
    ujiJalan: B.ujiJalan,
    // Kalau salah satunya pemain lama yang semuanya terbuka, hasil gabungannya juga terbuka.
    paket: B.paket && L.paket,
    gerbang: perKunci(B.gerbang, L.gerbang, (a, b) => ({ ...(a.lulus !== b.lulus ? (a.lulus ? a : b) : a.skor >= b.skor ? a : b), skor: Math.max(a.skor, b.skor) })) as State['gerbang'],
    nodes: perKunci(B.nodes, L.nodes, (a, b) => ({ bintang: Math.max(a!.bintang, b!.bintang), tes: a!.tes || b!.tes, main: Math.max(a!.main, b!.main) })) as State['nodes'],
    xp: Math.max(B.xp, L.xp),
    lencana: satukan(B.lencana, L.lencana),
    waktu: perKunci<number>(B.waktu, L.waktu, Math.max) as State['waktu'],
    galeri: riwayat(B.galeri, L.galeri, 10) ?? [], galeri2: riwayat(B.galeri2, L.galeri2, 10), galeri3: riwayat(B.galeri3, L.galeri3, 10), galeri4: riwayat(B.galeri4, L.galeri4, 10), galeri5: riwayat(B.galeri5, L.galeri5, 10), galeri6: riwayat(B.galeri6, L.galeri6, 10),
    misi: selesai(B.misi, L.misi)!, misi2: selesai(B.misi2, L.misi2), misi3: selesai(B.misi3, L.misi3), misi4: selesai(B.misi4, L.misi4), misi5: selesai(B.misi5, L.misi5), misi6: selesai(B.misi6, L.misi6),
    stat: perKunci(B.stat, L.stat, (a, b) => (b!.soal > a!.soal ? b : a)) as State['stat'],
    pola: { ...L.pola, ...B.pola },
    harian: perKunci<HariRapor>(B.harian, L.harian, hari) as State['harian'],
    teropong: B.teropong || L.teropong ? { ...L.teropong, ...B.teropong } : undefined,
    bekal: B.bekal || L.bekal ? { ...L.bekal, ...B.bekal } : undefined,
    rumah: B.rumah || L.rumah ? { ...L.rumah, ...B.rumah } : undefined,
    kampung: B.kampung || L.kampung ? { ...L.kampung, ...B.kampung, ...(lihat ? { lihat } : {}) } : undefined,
  };
  if (!B.pola && !L.pola) delete H.pola;
  for (const k of Object.keys(H) as (keyof State)[]) if (H[k] === undefined) delete H[k];
  return H;
}
