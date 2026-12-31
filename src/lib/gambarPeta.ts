/* Gambar 3D untuk peta di dalam permainan. Hanya dipakai layar peta, jadi halaman awal tidak ikut mengunduhnya. */
import i1 from '@/gambar/peta/i1.webp';
import i2 from '@/gambar/peta/i2.webp';
import i3 from '@/gambar/peta/i3.webp';
import i4 from '@/gambar/peta/i4.webp';
import i5 from '@/gambar/peta/i5.webp';
import i6 from '@/gambar/peta/i6.webp';
import b1 from '@/gambar/peta/b1.webp';
import b2 from '@/gambar/peta/b2.webp';
import b3 from '@/gambar/peta/b3.webp';
import b4 from '@/gambar/peta/b4.webp';
import b5 from '@/gambar/peta/b5.webp';
import b6 from '@/gambar/peta/b6.webp';
import i7 from '@/gambar/peta/i7.webp';
import b7 from '@/gambar/peta/b7.webp';
import i8 from '@/gambar/peta/i8.webp';
import b8 from '@/gambar/peta/b8.webp';
import i9 from '@/gambar/peta/i9.webp';
import b9 from '@/gambar/peta/b9.webp';
import h1 from '@/gambar/peta/u1-hp.webp';
import h2 from '@/gambar/peta/u2-hp.webp';
import h3 from '@/gambar/peta/u3-hp.webp';
import h4 from '@/gambar/peta/u4-hp.webp';
import h5 from '@/gambar/peta/u5-hp.webp';
import h6 from '@/gambar/peta/u6-hp.webp';
import l1 from '@/gambar/peta/u1-lp.webp';
import l2 from '@/gambar/peta/u2-lp.webp';
import l3 from '@/gambar/peta/u3-lp.webp';
import l4 from '@/gambar/peta/u4-lp.webp';
import l5 from '@/gambar/peta/u5-lp.webp';
import l6 from '@/gambar/peta/u6-lp.webp';
import m1 from '@/gambar/peta/m1.webp';
import m2 from '@/gambar/peta/m2.webp';
import m3 from '@/gambar/peta/m3.webp';
import m4 from '@/gambar/peta/m4.webp';
import m5 from '@/gambar/peta/m5.webp';
import m6 from '@/gambar/peta/m6.webp';
import laut from '@/gambar/peta/laut.webp';
import tombol from '@/gambar/peta/tombol.webp';
import gerbang from '@/gambar/peta/gerbang.webp';
import awan from '@/gambar/peta/awan.webp';
import balon from '@/gambar/peta/balon.webp';
import bintang from '@/gambar/peta/bintang.webp';
import bintang0 from '@/gambar/peta/bintang0.webp';
import kapten from '@/gambar/kapten.webp';

import type { Mode } from './jalur.ts';

const s = (x: { src: string }) => x.src, u = (x: { src: string }) => 'url("' + x.src + '")';
const PULAU3D = [i1, i2, i3, i4, i5, i6, i7, i8, i9].map(s), BENUA3D = [b1, b2, b3, b4, b5, b6, b7, b8, b9].map(s);
/** Gambar tempat nomor `no`: benua di Jalur Dunia, pulau di dua jalur lainnya. Peta Jalur Gabungan menampilkan benuanya di samping pulaunya. */
export const gambarTempat = (no: number, mode?: Mode) => (mode === 'dunia' && BENUA3D[no - 1]) || PULAU3D[no - 1];
export const adaBenua = (no: number) => no <= BENUA3D.length;
export const MISI3D = [m1, m2, m3, m4, m5, m6].map(s);
export const GERBANG = s(gerbang), AWAN = s(awan), BALON = s(balon), KAPTEN = s(kapten), BINTANG = s(bintang), BINTANG0 = s(bintang0);
const HP = [h1, h2, h3, h4, h5, h6], LP = [l1, l2, l3, l4, l5, l6];
/** Variabel CSS untuk latar laut dan tombol level. */
export const latarLaut = { '--laut': u(laut) } as React.CSSProperties;
/** Jalan pulau. Browser hanya mengunduh ukuran yang dipakai layarnya. */
export const latarJalan = (no: number) => ({ '--hp': u(HP[no - 1]), '--lp': u(LP[no - 1]), '--tombol': u(tombol) }) as React.CSSProperties;

/** Semua gambar peta untuk disimpan di perangkat, supaya peta tetap lengkap saat main tanpa internet.
    Jalan pulau cukup satu ukuran, yaitu yang dipakai layar ini (batas lebarnya sama dengan di Peta3D.module.css). */
export const berkasPeta = (mode?: Mode) => [...(mode === 'padu' ? [...PULAU3D, ...BENUA3D] : PULAU3D.map((_, i) => gambarTempat(i + 1, mode))), ...MISI3D, GERBANG, AWAN, BALON, KAPTEN, BINTANG, BINTANG0, s(laut), s(tombol), ...(matchMedia('(min-width:460px)').matches ? LP : HP).map(s)];
