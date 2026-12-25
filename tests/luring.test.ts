import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

/** Menjalankan public/sw.js di lingkungan tiruan: simpanan, jaringan, dan peristiwa service worker. */
function dunia(jaringan: { hidup: boolean; isi: Record<string, string>; lambat?: boolean }) {
  const A = 'https://contoh.test', kotak = new Map<string, Response>(), dengar: Record<string, (e: unknown) => void> = {}, pesan: unknown[] = [];
  const K = {
    match: async (k: string | Request) => kotak.get(new URL(typeof k === 'string' ? k : k.url, A).href)?.clone(),
    put: async (k: string, r: Response) => { kotak.set(new URL(k, A).href, r); },
    keys: async () => [...kotak.keys()].map((url) => ({ url })), delete: async (q: { url: string }) => kotak.delete(q.url),
  };
  const lain = new Set(['amq-v0', 'amq-v1', 'milik-lain']);
  const self = { location: { origin: A }, addEventListener: (n: string, f: (e: unknown) => void) => { dengar[n] = f; }, skipWaiting: () => {}, clients: { claim: async () => {} } };
  const ambil = async (q: string | { url: string }) => {
    if (jaringan.lambat) await new Promise((r) => setTimeout(r, 200));
    if (!jaringan.hidup) throw new TypeError('offline');
    const p = new URL(typeof q === 'string' ? q : q.url, A).pathname;
    return p in jaringan.isi ? new Response(jaringan.isi[p]) : new Response('tidak ada', { status: 404 });
  };
  const ctx = { self, caches: { open: async () => K, keys: async () => [...lain], delete: async (k: string) => lain.delete(k) }, fetch: ambil, URL, Set, Promise, setTimeout: (f: () => void) => setTimeout(f, 40), console };
  vm.runInNewContext(readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8'), ctx);
  const jalan = async (n: string, e: Record<string, unknown>) => {
    const tunggu: Promise<unknown>[] = []; let jawab: Promise<Response> | undefined;
    dengar[n]({ ...e, waitUntil: (p: Promise<unknown>) => tunggu.push(p), respondWith: (p: Promise<Response>) => { jawab = p; } });
    const r = jawab ? await jawab : undefined; await Promise.allSettled(tunggu); return r;
  };
  const minta = (p: string, mode = 'no-cors', method = 'GET') => jalan('fetch', { request: { url: new URL(p, A).href, mode, method } });
  const simpan = (urls: string[]) => jalan('message', { data: { jenis: 'simpan', urls }, source: { postMessage: (m: unknown) => pesan.push(m) } });
  return { kotak, lain, pesan, jalan, minta, simpan, A };
}
const J = (isi: Record<string, string>) => ({ hidup: true, isi, lambat: false });

test('setelah disimpan, permainan terbuka tanpa internet', async () => {
  const j = J({ '/': 'halaman v1', '/_next/static/a.js': 'skrip', '/_next/static/g.woff2': 'huruf' }), D = dunia(j);
  await D.simpan([D.A + '/_next/static/a.js', D.A + '/_next/static/g.woff2', 'https://luar.test/x.js']);
  assert.deepEqual(JSON.parse(JSON.stringify(D.pesan)), [{ jenis: 'offline', siap: true }]); assert.ok(![...D.kotak.keys()].some((k) => k.includes('luar')));
  j.hidup = false;
  assert.equal(await (await D.minta('/', 'navigate'))!.text(), 'halaman v1'); assert.equal(await (await D.minta('/_next/static/a.js'))!.text(), 'skrip');
});
test('saat ada internet, halaman terbaru yang dipakai, dan berkas versi lama dibuang', async () => {
  const j = J({ '/': 'v1', '/_next/static/a.js': 'a' }), D = dunia(j); await D.simpan([D.A + '/_next/static/a.js']);
  j.isi = { '/': 'v2', '/_next/static/b.js': 'b' };
  assert.equal(await (await D.minta('/', 'navigate'))!.text(), 'v2'); await D.simpan([D.A + '/_next/static/b.js']);
  assert.deepEqual([...D.kotak.keys()].sort(), [D.A + '/', D.A + '/_next/static/b.js']);
  j.hidup = false; assert.equal(await (await D.minta('/', 'navigate'))!.text(), 'v2');
});
test('kalau ada berkas yang gagal, statusnya belum siap dan berkas lama tidak dibuang', async () => {
  const j = J({ '/': 'v1', '/_next/static/a.js': 'a' }), D = dunia(j); await D.simpan([D.A + '/_next/static/a.js']);
  await D.simpan([D.A + '/_next/static/hilang.js']);
  assert.equal((D.pesan.at(-1) as { siap: boolean }).siap, false); assert.ok(D.kotak.has(D.A + '/_next/static/a.js'));
});
test('sinyal lemah: salinan terakhir dipakai, dan halaman lain tidak disentuh', async () => {
  const j = J({ '/': 'v1' }), D = dunia(j); await D.simpan([]); j.isi['/'] = 'v2'; j.lambat = true;
  assert.equal(await (await D.minta('/', 'navigate'))!.text(), 'v1');
  assert.equal(await D.minta('/lain', 'navigate'), undefined); assert.equal(await D.minta('/', 'navigate', 'POST'), undefined); assert.equal(await D.minta('/api/x'), undefined);
});
test('versi simpanan lama dihapus, milik aplikasi lain tidak', async () => {
  const D = dunia(J({ '/': 'v1' })); await D.jalan('activate', {}); assert.deepEqual([...D.lain], ['amq-v1', 'milik-lain']);
});
test('tidak ada data pemain atau alamat luar di service worker', () => {
  const s = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');
  assert.ok(!/localStorage|https?:\/\/|sendBeacon|XMLHttpRequest/.test(s.replace(/\/\*[\s\S]*?\*\//g, '')));
});
