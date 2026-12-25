{
const $ = (i) => document.getElementById(i), h = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Pecahan bersusun. Ditulis {a/b} di teks.
const pc = (t) => t.replace(/\{(\d+)\/(\d+)\}/g, '<span class="pc" role="img" aria-label="$1 per $2"><i>$1</i><i>$2</i></span>');
// ---------- Pulau, gambar, dan warna dunianya ----------
const PULAU = [
  { g: 'warung', n: 'Pulau Hitung', k: 'Kelas 1–2', w: '#bdebf0', t: 'Bilangan sampai 100, tambah, kurang, dan pola' },
  { g: 'kali', n: 'Kepulauan Kali-Bagi', k: 'Kelas 3–4', w: '#ffe08a', t: 'Perkalian, pembagian, pecahan awal, dan luas' },
  { g: 'benteng', n: 'Benteng Pecahan', k: 'Kelas 5–6', w: '#ffcfb8', t: 'Pecahan, desimal, rasio, dan bangun gabungan' },
  { g: 'lembah', n: 'Lembah Bilangan Bulat', k: 'Kelas 7', w: '#cdeebd', t: 'Bilangan negatif, aljabar, skala, dan koordinat' },
  { g: 'gunung', n: 'Gunung Fungsi', k: 'Kelas 8', w: '#ffc2c9', t: 'Fungsi, grafik garis lurus, persen, dan peluang' },
  { g: 'kota', n: 'Kota Pythagoras', k: 'Kelas 9', w: '#d9d0ff', t: 'Teorema Pythagoras, bentuk akar, dan dua variabel' },
  { g: 'suar', n: 'Samudra Eksponen', k: 'Kelas 10, segera', t: 'Eksponen, barisan, dan trigonometri' },
  { g: 'pelabuhan', n: 'Pelabuhan Model', k: 'Kelas 11–12, segera', t: 'Pemodelan, statistika, dan peluang' },
  { g: 'puncak', n: 'Puncak Kalkulus', k: 'Kelas 11–12, segera', t: 'Limit, turunan, dan integral' },
];
// Setiap soal menanyakan sesuatu yang benar-benar terlihat di gambar pulaunya. [jawaban, tanggapan]
const SOAL = {
  1: { p: 0, q: 'Ada 5 buah di meja warung dan 3 mangga di rumput. Berapa semuanya?', a: [['7', 'Hampir. Hitung maju tiga langkah dari 5: 6, 7, lalu …'], ['8'], ['2', 'Itu selisihnya. Di sini buahnya digabung.']], y: '5 ditambah 3 sama dengan 8.', alt: 'Pulau dengan warung berisi 5 buah, 3 mangga di rumput, dan sempoa' },
  2: { p: 0, q: 'Sempoa di kanan punya 3 baris. Setiap baris berisi 5 manik. Berapa manik semuanya?', a: [['8', 'Itu 3 + 5. Coba lompat lima sebanyak tiga kali.'], ['10', 'Baru dua baris. Masih ada satu baris lagi.'], ['15']], y: 'Lompat lima tiga kali: 5, 10, 15.', alt: 'Pulau dengan warung dan sempoa tiga baris, setiap baris lima manik' },
  3: { p: 1, q: 'Ada 6 pulau kecil. Setiap pulau punya 2 pohon. Berapa pohon semuanya?', a: [['8', 'Itu 6 + 2. Di sini ada 6 kelompok yang isinya 2.'], ['12'], ['10', 'Kurang satu pulau. Coba hitung lagi kelompoknya.']], y: '6 kelompok isi 2, jadi 6 × 2 = 12.', alt: 'Enam pulau kecil yang tersambung jembatan, masing-masing dengan dua pohon' },
  4: { p: 1, q: 'Semua pohon di gambar ada 12. Empat regu merawatnya sama banyak. Berapa pohon untuk setiap regu?', a: [['3'], ['8', 'Itu 12 − 4. Kita membagi rata, bukan mengurangi.'], ['4', 'Itu banyak regunya. Kita mencari isi setiap regu.']], y: '12 dibagi 4 sama dengan 3.', alt: 'Enam pulau kecil dengan dua belas pohon' },
  5: { p: 2, q: 'Atap benteng dipasang {1/2} bagian kuning dan {1/4} bagian merah. Berapa bagian yang sudah terpasang?', a: [['{2/6}', 'Itu menjumlahkan atas dan bawah. Ukuran potongannya harus sama dulu.'], ['{3/4}'], ['{2/4}', 'Hampir. {1/2} sama dengan {2/4}, lalu masih ditambah {1/4}.']], y: '{1/2} sama dengan {2/4}. Ditambah {1/4} jadi {3/4}, persis seperti atapnya.', alt: 'Benteng dengan atap bundar yang terbagi empat: dua potong kuning, satu merah, satu belum terpasang' },
  6: { p: 2, q: 'Dinding depan punya 3 bagian kuning dan 1 bagian putih. Berapa rasio kuning terhadap putih?', a: [['3 : 4', 'Itu kuning terhadap seluruh dinding. Yang diminta terhadap putih.'], ['1 : 3', 'Urutannya terbalik. Kuning disebut dulu.'], ['3 : 1']], y: 'Kuning 3 bagian, putih 1 bagian, jadi 3 : 1.', alt: 'Benteng dengan dinding depan empat bagian: tiga kuning dan satu putih' },
  7: { p: 3, q: 'Kapten Syams berdiri di anak tangga −2, lalu naik 5 anak tangga. Di angka berapa ia sekarang?', a: [['7', 'Itu 2 + 5. Ia mulai dari −2, jadi melewati 0 dulu.'], ['3'], ['−7', 'Naik berarti ke arah kanan, bukan makin ke bawah.']], y: 'Dari −2 naik lima langkah: −1, 0, 1, 2, 3.', alt: 'Lembah dengan air terjun dan tangga bernomor −3 sampai 3' },
  8: { p: 4, q: 'Garis merah melewati (0, 1), (2, 2), dan (4, 3). Kalau diteruskan sampai x = 6, berapa nilai y?', a: [['5', 'Setiap x maju 2, y hanya naik 1.'], ['4'], ['3', 'Itu nilai y saat x = 4. Masih maju 2 lagi.']], y: 'Setiap x maju 2, y naik 1. Dari 3 menjadi 4.', alt: 'Gunung berapi dengan papan grafik garis lurus dan tiga titik kuning' },
  9: { p: 5, q: 'Persegi kuning berisi 9 petak dan persegi biru 16 petak. Berapa petak persegi merah di sisi miringnya?', a: [['12', 'Itu 3 × 4. Coba jumlahkan luas kedua perseginya.'], ['5', 'Itu panjang sisinya. Yang ditanya banyak petaknya.'], ['25']], y: '9 + 16 = 25. Itulah teorema Pythagoras.', alt: 'Kota dengan segitiga siku-siku besar dan persegi berpetak di ketiga sisinya: kuning 9, biru 16, merah' },
};
let K = 5, lama = 5;
const kelas = $('kelas');
kelas.innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => `<button data-k="${k}" aria-label="Kelas ${k}">${k}</button>`).join('');
function pasang(k, awal) {
  K = k; const S = SOAL[k], P = PULAU[S.p], g = $('gbr');
  document.documentElement.style.setProperty('--dunia', P.w);
  $('kls').textContent = k; $('nmp').textContent = P.n; $('rtp').textContent = P.k;
  for (const b of kelas.children) b.setAttribute('aria-pressed', b.dataset.k == k);
  if (!awal && SOAL[lama].p !== S.p) { g.classList.remove('ganti'); void g.offsetWidth; g.classList.add('ganti'); }
  g.src = `img/${P.g}.webp`; g.alt = S.alt; lama = k;
  $('tanya').innerHTML = pc(S.q);
  $('jwb').innerHTML = S.a.map(([t], i) => `<button data-i="${i}">${pc(t)}</button>`).join('');
  $('kpt').src = 'img/kapten2.webp'; $('psn').textContent = 'Lihat gambarnya, lalu pilih jawabanmu.'; $('lanjut').hidden = true;
}
$('gbr').addEventListener('animationend', (e) => e.target.classList.remove('ganti'));
kelas.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) pasang(+b.dataset.k); });
kelas.addEventListener('pointerover', (e) => { const b = e.target.closest('button'); if (b) new Image().src = `img/${PULAU[SOAL[b.dataset.k].p].g}.webp`; });
$('jwb').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  const S = SOAL[K], [, salah] = S.a[+b.dataset.i];
  if (salah) { b.className = 'no'; b.disabled = true; $('psn').innerHTML = pc(salah); return; }
  b.className = 'ya'; for (const x of $('jwb').children) x.disabled = true;
  $('kpt').src = 'img/kapten.webp'; $('psn').innerHTML = pc('Betul! ' + S.y);
  $('lanjut').textContent = 'Lanjut main di ' + PULAU[S.p].n; $('lanjut').hidden = false;
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const r = b.getBoundingClientRect(), o = $('soal').getBoundingClientRect();
  for (let i = 0; i < 22; i++) {
    const s = document.createElement('i'), a = Math.random() * 6.28, d = 60 + Math.random() * 110; s.className = 'kilat';
    s.style.cssText = `left:${r.left - o.left + r.width / 2}px;top:${r.top - o.top + r.height / 2}px;background:${['#ffc21a', '#e2461d', '#1ba6c4', '#46b867'][i % 4]};--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d - 30}px`;
    $('soal').append(s); setTimeout(() => s.remove(), 950);
  }
});
pasang(5, true);

// ---------- Perbandingan usulan ----------
function usul(n) { document.body.dataset.u = n; $('t1').setAttribute('aria-pressed', n == 1); $('t2').setAttribute('aria-pressed', n == 2); }
$('t1').onclick = () => { usul(1); scrollTo(0, 0); }; $('t2').onclick = () => { usul(2); scrollTo(0, 0); };
if (location.hash === '#usulan-2') usul(2);

// ---------- Rute dan dua kurikulum ----------
const M = [['Fase A', 1, 1], ['Fase B', 2, 1], ['Fase C', 3, 1], ['Fase D', 4, 3], ['Fase E', 7, 1, 1], ['Fase F', 8, 2, 1]];
const C = [['Stage 1–2', 1, 1], ['Stage 3–4', 2, 1], ['Stage 5–6', 3, 1], ['Stage 7', 4, 1], ['Stage 8', 5, 1], ['Stage 9', 6, 1], ['IGCSE', 7, 1, 1], ['AS dan A Level', 8, 2, 1]];
const ruas = (X, c, nm) => X.map(([t, a, n, s]) => `<div class="sg ${c}${s ? ' nanti' : ''}" style="grid-column:${a}/span ${n}">${nm} ${t}</div>`).join('');
$('rel').innerHTML = PULAU.map((p, i) => `<article class="kp${i > 5 ? ' nanti' : ''}" style="grid-column:${i + 1}"><img src="img/${p.g}${i > 5 ? '' : '-k'}.webp" alt="" loading="lazy" width="272" height="272"><h3>${p.n}</h3><p class="kl">${p.k}</p><p>${p.t}</p></article>`).join('') + ruas(M, 'm', 'Merdeka') + ruas(C, 'c', 'Cambridge');
const lompat = (d) => $('geser').scrollBy({ left: d * 580, behavior: 'smooth' });
$('kr').onclick = () => lompat(-1); $('kn').onclick = () => lompat(1);

// ---------- Detektif Kesalahan ----------
const bar = (t, n, isi, w) => `<div><b>${pc(t)}</b><span>${Array.from({ length: n }, (_, i) => `<i style="${i < isi ? 'background:' + w : ''}"></i>`).join('')}</span></div>`;
const dot = (n, w) => `<span>${`<i style="background:${w}"></i>`.repeat(n)}</span>`;
const KASUS = [
  { s: '{1/2} + {1/4} = {2/6}', n: 'Jebakan Jumlah Penyebut', t: 'Jebakan ini menjumlahkan atas dengan atas dan bawah dengan bawah.', c: 'Samakan ukuran potongannya dulu. Setelah sama, jumlahkan hanya banyak potongannya.', v: '<div class="batang">' + bar('{2/6}', 6, 2, '#ff8a5c') + bar('{1/2} + {1/4}', 4, 3, '#0f9ab3') + '</div>' },
  { s: '3 + 4 × 2 = 14', n: 'Jebakan Urutan Hitung', t: 'Jebakan ini menyuruhmu menghitung urut dari kiri.', c: 'Kerjakan kurung, lalu pangkat, lalu kali dan bagi, baru tambah dan kurang. Hasilnya 11.', v: '<div class="titik">' + dot(3, '#ff8a5c') + '+' + dot(4, '#0f9ab3') + dot(4, '#0f9ab3') + '= 11</div>' },
  { s: '{1/8} > {1/4}', n: 'Jebakan Penyebut Besar', t: 'Jebakan ini bilang {1/8} lebih besar karena 8 lebih besar dari 4.', c: 'Bayangkan satu kue. Makin banyak yang berbagi, makin kecil potongannya.', v: '<div class="batang">' + bar('{1/8}', 8, 1, '#ff8a5c') + bar('{1/4}', 4, 1, '#0f9ab3') + '</div>' },
];
$('kasus').innerHTML = KASUS.map((k, i) => `<button data-i="${i}">${pc(h(k.s))}</button>`).join('');
function buka(i) {
  const k = KASUS[i]; for (const b of $('kasus').children) b.setAttribute('aria-pressed', b.dataset.i == i);
  $('berkas').innerHTML = `<small>Jawaban anak</small><p class="jw">${pc(h(k.s))} <em>keliru</em></p>${k.v}<h3>${k.n}</h3><p>${pc(k.t)}</p><p class="trik"><b>Cara menghindar.</b> ${k.c}</p>`;
}
$('kasus').onclick = (e) => { const b = e.target.closest('button'); if (b) buka(+b.dataset.i); };
buka(0);

// ---------- Misi ----------
$('dafmisi').innerHTML = [
  ['warung', 'Warung Mini', 'Menyusun harga, melayani tiga pembeli, dan menghitung kembalian.', '#fff0c4'],
  ['pesta', 'Pesta Kelas', 'Mengolah hasil survei camilan, lalu belanja sesuai uang kas.', '#e6ddfb'],
  ['taman', 'Taman Sekolah', 'Merancang taman, menghitung luas, keliling, dan biayanya.', '#d3f0d2'],
  ['harta', 'Peta Harta Karun', 'Membaca koordinat dan skala untuk menemukan harta.', '#fde3bd'],
  ['paket', 'Paket Data Termurah', 'Membandingkan dua grafik, lalu memberi saran ke keluarga.', '#ffdccf'],
  ['pemadam', 'Tangga Pemadam', 'Menghitung jarak ke jendela, memilih tangga, dan memeriksa isi tangki.', '#f8d3df'],
].map(([g, n, t, w], i) => `<li style="--w:${w}"><img src="img/m_${g}.webp" alt="" loading="lazy" width="640" height="640"><div><h3>${n}</h3><p>${t}</p></div></li>`).join('');

// ---------- Contoh rapor ----------
$('mnt').innerHTML = [['Sen', 12], ['Sel', 10], ['Rab', 0], ['Kam', 15], ['Jum', 8], ['Sab', 0], ['Min', 11]].map(([d, m]) => `<div class="${m ? '' : 'o'}">${m || ''}<i style="height:${m / 15 * 88}px"></i>${d}</div>`).join('');
}
