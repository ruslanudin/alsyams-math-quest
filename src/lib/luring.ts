/* Mode offline. Dipasang hanya setelah permainan terunduh, supaya halaman awal tidak bertambah berat.
   Yang disimpan hanya berkas aplikasi. Kemajuan pemain tetap di localStorage seperti biasa. */
export type StatusLuring = 'tidakBisa' | 'belum' | 'siap';
let status: StatusLuring = 'belum';
const pendengar = new Set<() => void>();
const ganti = (s: StatusLuring) => { status = s; pendengar.forEach((f) => f()); };
export const statusLuring = () => status;
export const dengarLuring = (f: () => void) => { pendengar.add(f); return () => { pendengar.delete(f); }; };

/** Alamat berkas aplikasi yang sudah dipakai halaman ini: skrip, gaya, dan huruf. */
export function berkasAplikasi(d: Document = document, p: Performance = performance): string[] {
  const dari = [...d.querySelectorAll<HTMLScriptElement>('script[src]')].map((x) => x.src).concat([...d.querySelectorAll<HTMLLinkElement>('link[href]')].map((x) => x.href), p.getEntriesByType('resource').map((x) => x.name));
  return [...new Set(dari.filter((x) => x.includes('/_next/static/') || /\/(icon|apple-icon|manifest)[\w.-]*/.test(x)).map((x) => x.split('#')[0]))];
}
/** `tambahan`: berkas yang mungkin belum dibuka halaman ini, misalnya gambar pulau lain. */
export async function pasangLuring(tambahan: string[] = []) {
  // Halaman pratinjau satu berkas dan server pengembangan tidak punya berkas /_next/static yang bernama tetap.
  if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator) || !document.querySelector('script[src*="/_next/static/"]')) { ganti('tidakBisa'); return; }
  try {
    navigator.serviceWorker.addEventListener('message', (e) => { if (e.data?.jenis === 'offline') ganti(e.data.siap ? 'siap' : 'belum'); });
    await navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' });
    const r = await navigator.serviceWorker.ready;
    if (!navigator.onLine) { ganti((await caches.match('/')) ? 'siap' : 'belum'); return; }
    r.active?.postMessage({ jenis: 'simpan', urls: [...new Set([...berkasAplikasi(), ...tambahan.map((x) => new URL(x, location.href).href)])] });
  } catch { ganti('tidakBisa'); }
}
