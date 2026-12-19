# Alsyams Math Quest

Aplikasi belajar matematika berbentuk peta petualangan, dari kelas 1 SD sampai kelas 12, dengan pendekatan Kurikulum Merdeka dan Cambridge. Dikembangkan oleh **alsyamsDev Production**.

Versi ini berisi dua pulau, masing-masing dengan lima zona sesuai elemen CP.

### Pulau 1, Pulau Hitung (kelas 1–2, fase A, Cambridge Primary Stage 1–2)

| Zona | Level wajib | Level bonus Cambridge |
| --- | --- | --- |
| Bilangan | Bilangan sampai 20, sampai 100, nilai tempat, membandingkan, tambah dan kurang sampai 20 | Lompat 2, 5, 10 |
| Aljabar | Pola gambar dan warna, pola bunyi dan gerak, makna tanda sama dengan | Kali 2, 5, 10 |
| Pengukuran | Panjang dan tinggi, berat dan isi, mengukur dengan klip, lama waktu dan hari | Uang rupiah, membaca jam |
| Geometri | Bangun datar, bangun ruang, menyusun dan mengurai bangun, posisi benda | Simetri cermin |
| Data dan Peluang | Menyortir benda, turus, piktogram | Lempar koin (dua kemungkinan, pola teratur atau acak) |

### Pulau 2, Kepulauan Kali-Bagi (kelas 3–4, fase B, Cambridge Primary Stage 3–4)

| Zona | Level wajib | Level bonus Cambridge |
| --- | --- | --- |
| Bilangan | Bilangan sampai 10.000, membandingkan dan mengurutkan, tambah dan kurang sampai 1.000, perkalian sampai 100, pembagian sampai 100, faktor dan kelipatan, pecahan dan pecahan senilai, pecahan, desimal, persen | Bilangan negatif (4Nc.01, 4Ni.01, 4Np.04) |
| Aljabar | Kotak misteri penjumlahan, kotak misteri pengurangan, pola bilangan naik dan turun, pola gambar berkembang | Pola bilangan persegi (4Nc.05) |
| Pengukuran | Mengukur dengan penggaris, sentimeter dan meter, gram dan kilogram, luas dengan petak, volume dengan kubus | Jam 12 dan 24 (4Gt.02, 4Gt.03) |
| Geometri | Ciri segitiga, ciri segiempat, segi banyak, menyusun dan mengurai bangun | Jaring-jaring (4Gg.06), koordinat (4Gp.02) |
| Data dan Peluang | Membaca tabel, piktogram dengan kunci, diagram batang, menyajikan data | Kata peluang (3Sp.01, 4Sp.01), diagram titik (4Ss.02) |

- **Gerbang Pulau 2:** 10 soal campuran dari dua level terakhir setiap zona Pulau 1. Lulus jika minimal 8 benar di percobaan pertama, petunjuk paling tinggi tingkat 3. Lulus gerbang membuka kelima zona Pulau 2 dan menandai level Pulau 1 sebagai dikuasai. Zona Pulau 2 juga terbuka sendiri jika tes penempatan menempatkan anak di sana.
- **Misi Pesta Kelas:** membuat diagram batang dari turus pilihan 24 anak, menentukan camilan favorit, lalu menghitung 9 langkah daftar belanja (bungkus camilan, pak jus, potongan pita, total, dan sisa uang kas). Terbuka setelah level pembagian, sentimeter dan meter, serta diagram batang dikuasai.
- **Lencana Pulau 2:** satu per zona, Penembus Gerbang, Panitia Pesta, Penjelajah Kali-Bagi.

Setiap zona terbuka sendiri-sendiri, jadi anak bisa lebih maju di satu bidang. Fitur lainnya:

- **Perkenalan:** nama panggilan, kelas 1 sampai 4, mode kurikulum (Nasional, Cambridge, Gabungan), dan minat.
- **Tes penempatan adaptif per bidang, lintas pulau:** setiap bidang punya satu tangga level (level wajib Pulau 1 lalu Pulau 2). Kelas 1 mulai di level 1, kelas 2 sedikit lebih tinggi, kelas 3 mulai di awal Pulau 2, kelas 4 sedikit lebih tinggi. Bilangan memakai dua benar berturut untuk naik dan berhenti setelah 10 soal atau 3 kali berbalik arah; bidang lain naik setelah satu benar dan berhenti di belokan pertama. Paling banyak 34 soal, hasilnya titik mulai di setiap bidang, bisa di pulau yang berbeda.
- **Peta dunia 9 pulau** (Pulau 1 terbuka, Pulau 2 terbuka lewat gerbang atau tes penempatan) dan peta pulau dengan tab pulau, dengan tab lima zona, persentase penguasaan, dan jalur level per zona.
- **Level:** 5 soal acak per level, pengecoh dari kesalahan umum, maskot Syamsi dengan tangga petunjuk 5 tingkat (baca ulang, pancingan, ganti cara melihat, langkah pertama, contoh kembar) yang tidak memberikan jawaban.
- **Soal bergambar:** pola, timbangan, pita, gelas, klip, jam, uang, bangun datar dan ruang, rak, simetri, turus, piktogram, dan koin digambar sebagai SVG; pilihan jawaban boleh berupa gambar.
- **Hadiah:** XP, 1 sampai 3 bintang, 8 lencana (satu per zona, Langkah Pertama, Pemilik Warung, Penjelajah Pulau Hitung), target 10 menit per hari dengan satu pelindung rangkaian per minggu.
- **Misi Warung Mini (Pulau 1):** menyusun harga, melayani 3 pembeli, menghitung total dan kembalian, mencatat turus, membaca piktogram, lalu menyimpan menu dan 3 struk.
- **Laporan orang tua:** posisi di peta, persentase per pulau, skor gerbang, kemajuan per zona, waktu belajar 7 hari, keterampilan yang sedang sulit dengan saran kegiatan di rumah, galeri hasil kedua misi, peta kurikulum dua pulau, dan pengaturan.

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
| `src/lib/engine.ts` | Mesin soal tanpa DOM: generator Pulau 1, daftar zona dan pulau, tes penempatan lintas pulau, gerbang, bintang dan XP, data misi Warung Mini |
| `src/lib/pulau2.ts` | Generator 25 level Pulau 2, data bangun, dan misi Pesta Kelas |
| `src/lib/acak.ts` | Pengacak dan penyusun pilihan jawaban yang dipakai kedua pulau |
| `src/lib/gfx.ts` | Gambar SVG Pulau 1: maskot, peta, bingkai sepuluh, balok puluhan, garis bilangan, barang warung, lencana |
| `src/lib/gfx2.ts` | Gambar SVG Pulau 2: blok ribuan, susun bersusun, larik, pecahan, termometer, penggaris, timbangan, petak, kubus, segi banyak, jam 24 jam, jaring-jaring, koordinat, tabel, diagram batang dan titik |
| `src/lib/store.ts` | Keadaan pemain dan aturan kemajuan, disimpan di `localStorage` |
| `src/lib/supabase.ts` | Klien Supabase dan fungsi simpan kemajuan (belum dipakai antarmuka) |
| `src/components/` | Layar React: awal dan tes, peta, level, misi Warung Mini, gerbang, misi Pesta Kelas, orang tua |
| `supabase/migrations/` | Skema tabel `anak`, `kemajuan`, `percobaan` dengan Row Level Security per keluarga |
| `tests/engine.test.ts` | Uji zona Bilangan: setiap kunci dihitung ulang dari teks soal |
| `tests/pulau2.test.ts` | Uji Pulau 2 (1.500 soal acak per level): kunci dihitung ulang secara mandiri (bangun dari titik sudut, lipatan kubus, kalimat soal), pengecoh berbeda dari kunci, petunjuk tidak menyebut jawaban, misi Pesta Kelas 3.000 kali, gerbang, tes penempatan lintas pulau, aturan buka zona |
| `tests/zona.test.ts` | Uji empat zona lain Pulau 1 (2.500 soal acak per level): kunci dihitung ulang dari soal dan gambarnya, pilihan unik, petunjuk 1 sampai 4 tidak menyebut jawaban, semua gambar bisa digambar, tes penempatan, aturan buka level dan lencana |

## Supabase

1. Buat proyek Supabase, lalu jalankan isi `supabase/migrations/20261219000000_awal.sql` di SQL Editor.
2. Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` di Vercel (lihat `.env.example`).

Tanpa langkah ini aplikasi tetap berjalan dan menyimpan kemajuan di perangkat.

## Langkah berikutnya

- Login orang tua (Supabase Auth) dan pilihan anak, lalu sinkronkan kemajuan ke tabel `kemajuan` dan `percobaan`.
- Rekaman suara untuk soal kelas 1 (sekarang memakai suara bawaan browser).
- Mentor AI di rute API server, berpijak pada kunci dan petunjuk yang sudah ada di setiap soal.
- Pulau 3 (Benteng Pecahan, kelas 5–6) dan gerbangnya.
- Kurikulum: teks resmi CP 2025 (Kepka BSKAP 046/H/KR/2025) belum dicocokkan kata per kata (fase B dicocokkan dengan ringkasan sekolah); kode Cambridge diambil dari kerangka Primary 0096 yang berlaku, yang bisa berubah mulai September 2026.

Rancangan lengkap ada di dokumen "Cetak biru aplikasi matematika petualangan".

© 2026 alsyamsDev Production
