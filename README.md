# Alsyams Math Quest

Aplikasi belajar matematika berbentuk peta petualangan, dari kelas 1 SD sampai kelas 12, dengan pendekatan Kurikulum Merdeka dan Cambridge. Dikembangkan oleh **alsyamsDev Production**.

Versi ini berisi **Pulau 1, Pulau Hitung** (kelas 1–2, fase A, Cambridge Primary Stage 1–2), zona Bilangan:

- **Perkenalan:** nama panggilan, kelas, mode kurikulum (Nasional, Cambridge, Gabungan), dan minat.
- **Tes penempatan adaptif:** dua benar berturut naik satu level, satu salah turun; berhenti setelah 12 soal, 3 kali berbalik arah, atau 3 salah di level 1.
- **Peta dunia 9 pulau** (hanya Pulau 1 terbuka) dan jalur zona Bilangan: 6 level plus level bonus Cambridge lompat 2, 5, 10.
- **Level:** 5 soal acak per level, pengecoh dari kesalahan umum, maskot Syamsi dengan tangga petunjuk 5 tingkat (baca ulang, pancingan, ganti cara melihat, langkah pertama, contoh kembar) yang tidak memberikan jawaban.
- **Hadiah:** XP, 1 sampai 3 bintang, 3 lencana, target 10 menit per hari dengan satu pelindung rangkaian per minggu.
- **Misi Warung Mini:** menyusun harga, melayani 3 pembeli, menghitung total dan kembalian, mencatat turus, membaca piktogram, lalu menyimpan menu dan 3 struk.
- **Laporan orang tua:** posisi di peta, waktu belajar 7 hari, keterampilan yang sedang sulit dengan saran kegiatan di rumah, galeri hasil misi, peta kurikulum, dan pengaturan.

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
| `tests/engine.test.ts` | Uji 21.000 soal acak: setiap kunci dihitung ulang dari teks soal |

## Supabase

1. Buat proyek Supabase, lalu jalankan isi `supabase/migrations/20261219000000_awal.sql` di SQL Editor.
2. Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` di Vercel (lihat `.env.example`).

Tanpa langkah ini aplikasi tetap berjalan dan menyimpan kemajuan di perangkat.

## Langkah berikutnya

- Login orang tua (Supabase Auth) dan pilihan anak, lalu sinkronkan kemajuan ke tabel `kemajuan` dan `percobaan`.
- Rekaman suara untuk soal kelas 1 (sekarang memakai suara bawaan browser).
- Mentor AI di rute API server, berpijak pada kunci dan petunjuk yang sudah ada di setiap soal.
- Zona Aljabar, Pengukuran, Geometri, Data dan Peluang, lalu Gerbang ke Pulau 2.

Rancangan lengkap ada di dokumen "Cetak biru aplikasi matematika petualangan".

© 2026 alsyamsDev Production
