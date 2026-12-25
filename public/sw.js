/* Mode offline Alsyams Math Quest.
   Halaman: jaringan dulu, dan salinan terakhir kalau sedang tanpa internet, jadi pembaruan selalu sampai.
   Berkas /_next/static punya nama unik per versi, jadi aman diambil dari simpanan. Tidak ada data pemain di sini. */
const SIMPANAN = 'amq-v1';
const HALAMAN = '/';
const TUNGGU = 4000;
const tetap = (u) => u.pathname.startsWith('/_next/static/') || /^\/(icon[\w-]*\.(svg|png)|apple-icon\.png|manifest\.webmanifest)$/.test(u.pathname);

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('amq-') && k !== SIMPANAN) await caches.delete(k);
  await self.clients.claim();
})()));

/** Halaman mengirim daftar berkas yang dipakainya setelah permainan terunduh. Berkas versi lama lalu dibuang. */
self.addEventListener('message', (e) => {
  if (e.data?.jenis !== 'simpan') return;
  e.waitUntil((async () => {
    const kotak = await caches.open(SIMPANAN);
    const urls = [...new Set(e.data.urls)].map((x) => new URL(x, self.location.origin)).filter((u) => u.origin === self.location.origin && tetap(u));
    let lengkap = true;
    for (const u of [new URL(HALAMAN, self.location.origin), ...urls]) {
      try {
        if (u.pathname !== HALAMAN && await kotak.match(u.href)) continue;
        const r = await fetch(u.href, u.pathname === HALAMAN ? { cache: 'no-cache' } : undefined);
        if (r.ok) await kotak.put(u.href, r); else lengkap = false;
      } catch { lengkap = false; }
    }
    if (lengkap) {
      const pakai = new Set(urls.map((u) => u.href));
      for (const q of await kotak.keys()) { const u = new URL(q.url); if (u.pathname.startsWith('/_next/static/') && !pakai.has(u.href)) await kotak.delete(q); }
    }
    e.source?.postMessage({ jenis: 'offline', siap: lengkap });
  })());
});

self.addEventListener('fetch', (e) => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== self.location.origin) return;
  if (q.mode === 'navigate') {
    if (u.pathname !== HALAMAN) return;
    e.respondWith((async () => {
      const kotak = await caches.open(SIMPANAN), jaringan = fetch(q).then((r) => { if (r.ok) e.waitUntil(kotak.put(HALAMAN, r.clone())); return r; });
      const lama = () => kotak.match(HALAMAN);
      if (!await lama()) return jaringan;
      jaringan.catch(() => {});
      // Sinyal lemah: setelah 4 detik, pakai salinan terakhir.
      return Promise.race([jaringan, new Promise((ya) => setTimeout(() => ya(lama()), TUNGGU))]).catch(lama);
    })());
    return;
  }
  if (!tetap(u)) return;
  e.respondWith((async () => {
    const kotak = await caches.open(SIMPANAN), ada = await kotak.match(q.url);
    if (ada) return ada;
    const r = await fetch(q);
    if (r.ok) e.waitUntil(kotak.put(q.url, r.clone()));
    return r;
  })());
});
