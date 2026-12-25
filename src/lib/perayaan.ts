/* Perayaan ringan di satu kanvas: percikan untuk tiap jawaban benar, kembang api untuk momen besar.
   Tidak menghalangi sentuhan, tidak bersuara, berhenti sendiri, dan diam bila perangkat meminta gerak dikurangi. */
interface Butir { x: number; y: number; vx: number; vy: number; umur: number; usia: number; r: number; warna: string; bintang: boolean; rot: number }
const WARNA = ['#ffc21a', '#ff6b3d', '#12a5c4', '#2fae62', '#8a5cd6', '#ff8fb8'];
let kanvas: HTMLCanvasElement | null = null, ctx: CanvasRenderingContext2D | null = null;
let butir: Butir[] = [], antre: { t: number; aksi: () => void }[] = [], jalan = 0, lalu = 0, lambat = 0;

const diam = () => typeof window === 'undefined' || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
/** Perangkat dengan sedikit inti prosesor mendapat butir lebih sedikit. */
const hemat = () => ((navigator.hardwareConcurrency || 4) <= 4 ? 0.6 : 1);

function siap(): boolean {
  if (diam()) return false;
  if (kanvas) return true;
  const k = document.createElement('canvas');
  let c: CanvasRenderingContext2D | null = null;
  try { c = k.getContext('2d'); } catch { /* kanvas tidak didukung */ }
  if (!c) return false;
  const d = Math.min(window.devicePixelRatio || 1, 1.5);
  k.width = Math.round(window.innerWidth * d); k.height = Math.round(window.innerHeight * d);
  k.className = 'perayaan'; k.setAttribute('aria-hidden', 'true');
  c.scale(d, d);
  document.body.append(k);
  kanvas = k; ctx = c; lambat = 0;
  return true;
}
function tutup() { kanvas?.remove(); kanvas = null; ctx = null; butir = []; antre = []; jalan = 0; }

function bintang(c: CanvasRenderingContext2D, r: number) {
  c.beginPath();
  for (let i = 0; i < 10; i++) { const s = i % 2 ? r * 0.45 : r, a = (i * Math.PI) / 5; c.lineTo(Math.sin(a) * s, -Math.cos(a) * s); }
  c.closePath(); c.fill();
}
function gambar(kini: number) {
  if (!ctx || !kanvas) return;
  const dt = Math.min(0.05, (kini - lalu) / 1000 || 0.016); lalu = kini;
  // Bila layar tersendat beberapa kali, kurangi butir supaya permainan tetap lancar.
  if (dt > 0.04 && ++lambat === 6) butir = butir.filter((_, i) => i % 2);
  antre = antre.filter((a) => { if (kini < a.t) return true; a.aksi(); return false; });
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  butir = butir.filter((b) => (b.umur += dt) < b.usia);
  for (const b of butir) {
    const hambat = Math.pow(0.12, dt);
    b.vx *= hambat; b.vy = b.vy * hambat + 420 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += dt * 5;
    const sisa = 1 - b.umur / b.usia;
    ctx.globalAlpha = Math.min(1, sisa * 1.8); ctx.fillStyle = b.warna;
    ctx.save(); ctx.translate(b.x, b.y);
    if (b.bintang) { ctx.rotate(b.rot); bintang(ctx, b.r * 1.5 * (0.5 + sisa / 2)); }
    else { ctx.rotate(Math.atan2(b.vy, b.vx)); const p = Math.max(b.r, Math.hypot(b.vx, b.vy) * 0.035); ctx.beginPath(); ctx.roundRect?.(-p, -b.r / 2, p + b.r / 2, b.r, b.r / 2); ctx.fill(); }
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  if (butir.length || antre.length) jalan = requestAnimationFrame(gambar); else tutup();
}
const mulai = () => { if (!jalan) { lalu = performance.now(); jalan = requestAnimationFrame(gambar); } };
function letus(x: number, y: number, n: number, laju: number, usia: number, warna: string[]) {
  const jml = Math.min(Math.round(n * hemat()), 320 - butir.length);
  for (let i = 0; i < jml; i++) {
    const a = (i / jml) * Math.PI * 2 + Math.random() * 0.3, v = laju * (0.55 + Math.random() * 0.6);
    butir.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, umur: 0, usia: usia * (0.7 + Math.random() * 0.5), r: 3.5 + Math.random() * 3, warna: warna[i % warna.length], bintang: i % 4 === 0, rot: a });
  }
}

/** Percikan singkat dari tombol yang ditekan. Tanpa elemen, dari tengah bawah layar. */
export function percik(el?: Element | null) {
  if (!siap()) return;
  const k = el?.getBoundingClientRect();
  letus(k ? k.left + k.width / 2 : window.innerWidth / 2, k ? k.top + k.height / 2 : window.innerHeight * 0.6, 26, k ? 330 + k.width / 2 : 380, 0.7, WARNA);
  mulai();
}
/** Kembang api. `kecil` untuk benar beruntun, `besar` untuk level, misi, gerbang, atau uji yang selesai. */
export function kembangApi(ukuran: 'kecil' | 'besar' = 'besar') {
  if (!siap()) return;
  const n = ukuran === 'besar' ? 7 : 3, kini = performance.now(), l = window.innerWidth, t = window.innerHeight;
  for (let i = 0; i < n; i++) {
    const x = l * (0.15 + 0.7 * ((i * 0.38 + 0.2) % 1)), y = t * (0.14 + 0.26 * Math.random()), w = [WARNA[i % 6], WARNA[(i + 1) % 6], '#ffc21a'];
    antre.push({ t: kini + i * (ukuran === 'besar' ? 260 : 170), aksi: () => letus(x, y, 46, Math.min(l, 900) * 0.62, 1.25, w) });
  }
  mulai();
}
/** Perayaan satu jawaban benar: percikan, dan kembang api kecil di setiap tiga benar beruntun. */
export function rayakanBenar(runtun: number, el?: Element | null) { percik(el); if (runtun > 0 && runtun % 3 === 0) kembangApi('kecil'); }
