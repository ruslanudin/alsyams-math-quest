import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Alsyams Math Quest',
    short_name: 'Math Quest',
    description: 'Petualangan belajar matematika dari pulau ke pulau.',
    start_url: '/',
    display: 'standalone',
    background_color: '#2bbccd',
    theme_color: '#2bbccd',
    lang: 'id',
    icons: [
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
