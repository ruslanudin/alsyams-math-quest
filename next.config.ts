import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Alamat lama membaca berkas ini dari alamat baru sebelum memindahkan pemain (lihat src/lib/pindah.ts).
  headers: async () => [{ source: '/alamat.txt', headers: [{ key: 'Access-Control-Allow-Origin', value: '*' }, { key: 'Cache-Control', value: 'no-store' }] }],
};

export default nextConfig;
