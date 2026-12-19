import type { Metadata, Viewport } from 'next';
import { Baloo_2, Nunito } from 'next/font/google';
import './globals.css';

const baloo = Baloo_2({ subsets: ['latin'], weight: ['700', '800'], variable: '--font-baloo' });
const nunito = Nunito({ subsets: ['latin'], weight: ['400', '600', '700', '800'], variable: '--font-nunito' });

export const metadata: Metadata = {
  title: 'Alsyams Math Quest',
  description: 'Petualangan belajar matematika dari Pulau Hitung sampai Puncak Kalkulus, untuk SD, SMP, dan SMA. Kurikulum Merdeka dan Cambridge.',
  applicationName: 'Alsyams Math Quest',
  authors: [{ name: 'alsyamsDev Production' }],
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#1ca3cc' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={baloo.variable + ' ' + nunito.variable}>
      <body>{children}</body>
    </html>
  );
}
