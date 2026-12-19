import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Alsyams Math Quest',
    short_name: 'Math Quest',
    description: 'Petualangan belajar matematika SD sampai SMA.',
    start_url: '/',
    display: 'standalone',
    background_color: '#dcf3fa',
    theme_color: '#1ca3cc',
    lang: 'id',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }],
  };
}
