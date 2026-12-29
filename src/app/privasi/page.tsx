import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AKUN_ADA } from '@/lib/sesi.ts';
import s from './privasi.module.css';

export const metadata: Metadata = { title: 'Data dan privasi · Alsyams Math Quest', description: 'Data apa yang disimpan Alsyams Math Quest, untuk apa, dan cara menghapusnya.' };
const KONTAK = process.env.NEXT_PUBLIC_KONTAK_PRIVASI;

/** Halaman ini menjelaskan akun, jadi baru ada setelah akun dinyalakan. */
export default function Privasi() {
  if (!AKUN_ADA) notFound();
  return (
    <main className={s.isi}>
      <a href="/">Kembali ke Alsyams Math Quest</a>
      <h1>Data dan privasi</h1>
      <p>Berlaku mulai 29 Desember 2026. Aplikasi ini dikelola oleh alsyamsDev Production.</p>
      <h2>Bermain tanpa akun</h2>
      <p>Nama panggilan, kelas, dan kemajuan anak hanya disimpan di browser perangkat yang dipakai. Data itu tidak dikirim kepada kami, dan hilang kalau data browser dihapus.</p>
      <h2>Kalau orang tua membuat akun</h2>
      <p>Akun dibuat oleh orang tua atau wali, bukan oleh anak. Data anak baru disimpan setelah orang tua memberi izin.</p>
      <ul>
        <li><b>Data orang tua:</b> alamat email untuk masuk. Kata sandi disimpan dalam bentuk teracak yang tidak bisa kami baca. Kalau memakai Google, nama dan alamat foto akun Google ikut diterima, tetapi tidak kami pakai.</li>
        <li><b>Data anak:</b> nama panggilan, kelas, jalur belajar, kesukaan yang dipilih, serta hasil dan lama belajar.</li>
        <li><b>Yang tidak kami minta:</b> nama lengkap anak, tanggal lahir, sekolah, foto, dan lokasi.</li>
      </ul>
      <h2>Untuk apa datanya dipakai</h2>
      <p>Untuk melanjutkan belajar di perangkat lain dan membuat rapor untuk orang tua. Data anak tidak dipakai untuk iklan dan tidak dijual.</p>
      <h2>Di mana disimpan</h2>
      <p>Akun dan kemajuan disimpan di layanan Supabase, dan situs ini berjalan di layanan Vercel. Keduanya memproses data atas permintaan kami.</p>
      <h2>Berapa lama</h2>
      <p>Sampai orang tua menghapus profil anak, mencabut izin, atau menghapus akunnya. Salinan cadangan di penyedia layanan bisa tersisa sebentar sebelum ikut terhapus.</p>
      <h2>Hak Anda</h2>
      <p>Di halaman Akun orang tua, Anda bisa melihat, mengubah, mengunduh, dan menghapus data anak, mencabut izin, dan menghapus akun kapan saja.{KONTAK ? <> Untuk pertanyaan lain, tulis ke <b>{KONTAK}</b>.</> : null}</p>
    </main>
  );
}
