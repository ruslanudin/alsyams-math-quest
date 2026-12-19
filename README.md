# Alsyams Math Quest

Aplikasi belajar matematika berbentuk peta petualangan, dari kelas 1 SD sampai kelas 12, dengan pendekatan Kurikulum Merdeka dan Cambridge. Dikembangkan oleh **alsyamsDev Production**.

Versi ini berisi **Pulau 1, Pulau Hitung** (kelas 1–2, fase A, Cambridge Primary Stage 1–2) dengan kelima zona sesuai elemen CP:

| Zona | Level wajib | Level bonus Cambridge |
| --- | --- | --- |
| Bilangan | Bilangan sampai 20, sampai 100, nilai tempat, membandingkan, tambah dan kurang sampai 20 | Lompat 2, 5, 10 |
| Aljabar | Pola gambar dan warna, pola bunyi dan gerak, makna tanda sama dengan | Kali 2, 5, 10 |
| Pengukuran | Panjang dan tinggi, berat dan isi, mengukur dengan klip, lama waktu dan hari | Uang rupiah, membaca jam |
| Geometri | Bangun datar, bangun ruang, menyusun dan mengurai bangun, posisi benda | Simetri cermin |
| Data dan Peluang | Menyortir benda, turus, piktogram | Lempar koin (dua kemungkinan, pola teratur atau acak) |

Setiap zona terbuka sendiri-sendiri, jadi anak bisa lebih maju di satu bidang. Fitur lainnya:

- **Perkenalan:** nama panggilan, kelas, mode kurikulum (Nasional, Cambridge, Gabungan), dan minat.
- **Tes penempatan adaptif per zona:** Bilangan memakai dua benar berturut untuk naik dan berhenti setelah 12 soal atau 3 kali berbalik arah; zona lain naik setelah satu benar dan berhenti di belokan pertama. Paling banyak 26 soal, hasilnya titik mulai di setiap zona.
- **Peta dunia 9 pulau** (hanya Pulau 1 terbuka) dan peta pulau dengan tab lima zona, persentase penguasaan, dan jalur level per zona.
- **Level:** 5 soal acak per level, pengecoh dari kesalahan umum, maskot Syamsi dengan tangga petunjuk 5 tingkat (baca ulang, pancingan, ganti cara melihat, langkah pertama, contoh kembar) yang tidak memberikan jawaban.
- **Soal bergambar:** pola, timbangan, pita, gelas, klip, jam, uang, bangun datar dan ruang, rak, simetri, turus, piktogram, dan koin digambar sebagai SVG; pilihan jawaban boleh berupa gambar.
- **Hadiah:** XP, 1 sampai 3 bintang, 8 lencana (satu per zona, Langkah Pertama, Pemilik Warung, Penjelajah Pulau Hitung), target 10 menit per hari dengan satu pelindung rangkaian per minggu.
- **Misi Warung Mini:** menyusun harga, melayani 3 pembeli, menghitung total dan kembalian, mencatat turus, membaca piktogram, lalu menyimpan menu dan 3 struk.
- **Laporan orang tua:** posisi di peta, kemajuan per zona, waktu belajar 7 hari, keterampilan yang sedang sulit dengan saran kegiatan di rumah, galeri hasil misi, peta kurikulum, dan pengaturan.

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # uji mesin soal (Node 22.6 ke atas)
npm run build
```

## Susunan kode

| Berkas | Isi |
| --- | --- |
| `src/lib/engine.ts` | Mesin soal tanpa DOM: generator per level, kunci jawaban, petunjuk, tes penempatan, bintang dan XP, data misi |
| `src/lib/gfx.ts` | Gambar SVG: maskot, peta, bingkai sepuluh, balok puluhan, garis bilangan, barang warung, lencana |
| `src/lib/store.ts` | Keadaan pemain dan aturan kemajuan, disimpan di `localStorage` |
| `src/lib/supabase.ts` | Klien Supabase dan fungsi simpan kemajuan (belum dipakai antarmuka) |
| `src/components/` | Layar React: awal dan tes, peta, level, misi, orang tua |
| `supabase/migrations/` | Skema tabel `anak`, `kemajuan`, `percobaan` dengan Row Level Security per keluarga |
| `tests/engine.test.ts` | Uji zona Bilangan: setiap kunci dihitung ulang dari teks soal |
| `tests/zona.test.ts` | Uji empat zona lain (2.500 soal acak per level): kunci dihitung ulang dari soal dan gambarnya, pilihan unik, petunjuk 1 sampai 4 tidak menyebut jawaban, semua gambar bisa digambar, tes penempatan, aturan buka level dan lencana |

## Supabase

1. Buat proyek Supabase, lalu jalankan isi `supabase/migrations/20261219000000_awal.sql` di SQL Editor.
2. Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` di Vercel (lihat `.env.example`).

Tanpa langkah ini aplikasi tetap berjalan dan menyimpan kemajuan di perangkat.

## Langkah berikutnya

- Login orang tua (Supabase Auth) dan pilihan anak, lalu sinkronkan kemajuan ke tabel `kemajuan` dan `percobaan`.
- Rekaman suara untuk soal kelas 1 (sekarang memakai suara bawaan browser).
- Mentor AI di rute API server, berpijak pada kunci dan petunjuk yang sudah ada di setiap soal.
- Gerbang ke Pulau 2 (tantangan campuran lima zona), lalu Pulau 2.
- Kurikulum: teks resmi CP 2025 (Kepka BSKAP 046/H/KR/2025) belum dicocokkan kata per kata; kerangka Cambridge Primary bisa berubah mulai September 2026.

Rancangan lengkap ada di dokumen "Cetak biru aplikasi matematika petualangan".

© 2026 alsyamsDev Production
