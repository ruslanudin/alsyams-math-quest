import type { Metadata, Viewport } from 'next';
import { Gabarito, Plus_Jakarta_Sans } from 'next/font/google';
import { SIAGA } from '@/lib/siaga.ts';
import { RUMAH_BARU } from '@/lib/alamat.ts';
import './globals.css';

const judul = Gabarito({ subsets: ['latin'], variable: '--font-judul', display: 'swap' });
const isi = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-isi', display: 'swap' });

const deskripsi = 'Petualangan belajar matematika dari pulau ke pulau. Enam pulau untuk kelas 1 sampai 9 sudah bisa dimainkan, disusun dengan acuan Kurikulum Merdeka dan ditambah topik lanjutan.';
// Vercel memberi alamat produksi yang terpendek. Kalau itu alsyams.id, yang dipakai tetap alamat aplikasi ini.
const produksi = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const metadata: Metadata = {
  metadataBase: new URL(produksi ? 'https://' + (produksi.endsWith('alsyams.id') ? RUMAH_BARU : produksi) : 'http://localhost:3000'),
  title: 'Alsyams Math Quest',
  description: deskripsi,
  applicationName: 'Alsyams Math Quest',
  authors: [{ name: 'alsyamsDev Production' }],
  openGraph: { title: 'Alsyams Math Quest', description: deskripsi, type: 'website', locale: 'id_ID', siteName: 'Alsyams Math Quest', images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'Logo Alsyams Math Quest: huruf A berbentuk gunung dengan matahari terbit, di sebelah pulau tempat belajar pecahan dan Kapten Syams' }] },
  twitter: { card: 'summary_large_image' },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: [{ media: '(prefers-color-scheme: light)', color: '#1f63e0' }, { media: '(prefers-color-scheme: dark)', color: '#0a1533' }] };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={judul.variable + ' ' + isi.variable}>
      <head><script dangerouslySetInnerHTML={{ __html: SIAGA }} /></head>
      <body>
        <p className="macet">Halaman ini belum terunduh lengkap. <a href="/">Muat ulang</a></p>
        {children}
      </body>
    </html>
  );
}
