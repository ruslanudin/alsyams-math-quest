/* Gambar 3D untuk peta di dalam permainan. Hanya dipakai layar peta, jadi halaman awal tidak ikut mengunduhnya. */
import p1 from '@/gambar/peta/p1.webp';
import p2 from '@/gambar/peta/p2.webp';
import p3 from '@/gambar/peta/p3.webp';
import p4 from '@/gambar/peta/p4.webp';
import p5 from '@/gambar/peta/p5.webp';
import p6 from '@/gambar/peta/p6.webp';
import p7 from '@/gambar/peta/p7.webp';
import p8 from '@/gambar/peta/p8.webp';
import p9 from '@/gambar/peta/p9.webp';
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
import perahu from '@/gambar/peta/perahu.webp';
import bintang from '@/gambar/peta/bintang.webp';
import bintang0 from '@/gambar/peta/bintang0.webp';
import kapten from '@/gambar/kapten.webp';

const s = (x: { src: string }) => x.src, u = (x: { src: string }) => 'url("' + x.src + '")';
export const PULAU3D = [p1, p2, p3, p4, p5, p6, p7, p8, p9].map(s);
export const MISI3D = [m1, m2, m3, m4, m5, m6].map(s);
export const GERBANG = s(gerbang), AWAN = s(awan), PERAHU = s(perahu), KAPTEN = s(kapten), BINTANG = s(bintang), BINTANG0 = s(bintang0);
const HP = [h1, h2, h3, h4, h5, h6], LP = [l1, l2, l3, l4, l5, l6];
/** Variabel CSS untuk latar laut dan tombol level. */
export const latarLaut = { '--laut': u(laut) } as React.CSSProperties;
/** Jalan pulau. Browser hanya mengunduh ukuran yang dipakai layarnya. */
export const latarJalan = (no: number) => ({ '--hp': u(HP[no - 1]), '--lp': u(LP[no - 1]), '--tombol': u(tombol) }) as React.CSSProperties;

/** Semua gambar peta untuk disimpan di perangkat, supaya peta tetap lengkap saat main tanpa internet.
    Jalan pulau cukup satu ukuran, yaitu yang dipakai layar ini (batas lebarnya sama dengan di Peta3D.module.css). */
export const berkasPeta = () => [...PULAU3D, ...MISI3D, GERBANG, AWAN, PERAHU, KAPTEN, BINTANG, BINTANG0, s(laut), s(tombol), ...(matchMedia('(min-width:460px)').matches ? LP : HP).map(s)];
