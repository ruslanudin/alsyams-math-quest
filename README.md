# Alsyams Math Quest

Aplikasi belajar matematika berbentuk peta petualangan, dari kelas 1 SD sampai kelas 12, dengan acuan Capaian Pembelajaran (CP) Kurikulum Merdeka, ditambah topik lanjutan di Jalur Dunia. Dikembangkan oleh **alsyamsDev Production**.

Versi ini berisi enam pulau, masing-masing dengan lima zona sesuai elemen CP.

### Pulau 1, Papua dan Asia (kelas 1–2, fase A)

| Zona | Level wajib | Level tambahan (Jalur Dunia) |
| --- | --- | --- |
| Bilangan | Bilangan sampai 20, sampai 100, nilai tempat, membandingkan, tambah dan kurang sampai 20, setengah dan seperempat | Urutan dalam antrean, lompat 2, 5, 10, menaksir, pasangan 10, 20, dan 100, ganjil, genap, dan dobel |
| Aljabar | Pola gambar dan warna, pola bunyi dan gerak, makna tanda sama dengan | Kali 2, 5, 10 |
| Pengukuran | Panjang dan tinggi, berat dan isi, mengukur dengan klip, lama waktu dan hari | Uang rupiah, membaca jam, kalender |
| Geometri | Bangun datar, bangun ruang, menyusun dan mengurai bangun, posisi benda | Simetri cermin, putaran |
| Data dan Peluang | Menyortir benda, turus, piktogram | Lempar koin (dua kemungkinan, pola teratur atau acak) |

Level "Setengah dan seperempat" wajib di kedua jalur tetapi tidak masuk tangga uji awal (`sisip` di `engine.ts`), supaya titik mulai pemain lama tidak bergeser. Anak yang sudah melewati Pulau 1 tidak diminta mengulangnya.

### Pulau 2, Sumatra dan Afrika (kelas 3–4, fase B)

| Zona | Level wajib | Level tambahan (Jalur Dunia) |
| --- | --- | --- |
| Bilangan | Bilangan sampai 10.000, membandingkan dan mengurutkan, tambah dan kurang sampai 1.000, perkalian sampai 100, pembagian sampai 100, faktor dan kelipatan, pecahan dan pecahan senilai, pecahan, desimal, persen | Bilangan negatif, membulatkan, hitung cepat, pembagian dengan sisa, ciri habis dibagi, pecahan dari kumpulan |
| Aljabar | Kotak misteri penjumlahan, kotak misteri pengurangan, pola bilangan naik dan turun, pola gambar berkembang | Pola bilangan persegi |
| Pengukuran | Mengukur dengan penggaris, sentimeter dan meter, gram dan kilogram, luas dengan petak, volume dengan kubus | Jam 12 dan 24, mililiter dan liter |
| Geometri | Ciri segitiga, ciri segiempat, segi banyak, menyusun dan mengurai bangun | Jaring-jaring, koordinat, sumbu simetri |
| Data dan Peluang | Membaca tabel, piktogram dengan kunci, diagram batang, menyajikan data | Kata peluang, diagram titik |

- **Gerbang Pulau 2:** 10 soal campuran dari dua level terakhir setiap zona Pulau 1. Lulus jika minimal 8 benar di percobaan pertama, petunjuk paling tinggi tingkat 3. Lulus gerbang membuka kelima zona Pulau 2 dan menandai level Pulau 1 sebagai dikuasai. Zona Pulau 2 juga terbuka sendiri jika tes penempatan menempatkan anak di sana.
- **Misi Pesta Kelas:** membuat diagram batang dari turus pilihan 24 anak, menentukan camilan favorit, lalu menghitung 9 langkah daftar belanja (bungkus camilan, pak jus, potongan pita, total, dan sisa uang kas). Terbuka setelah level pembagian, sentimeter dan meter, serta diagram batang dikuasai.
- **Lencana Pulau 2:** satu per zona, Penembus Gerbang, Panitia Pesta, Penjelajah Sumatra.

### Pulau 3, Bali dan Amerika Utara (kelas 5–6, fase C)

| Zona | Level wajib | Level tambahan (Jalur Dunia) |
| --- | --- | --- |
| Bilangan | Bilangan sampai 1.000.000, operasi hitung sampai 100.000, uang, KPK dan FPB, pecahan dan pecahan campuran, tambah dan kurang pecahan, kali dan bagi pecahan dengan bilangan asli, desimal satu angka di belakang koma | Urutan operasi hitung, prima, kuadrat, kubik, ciri habis dibagi 3 sampai 9, desimal sampai perseribuan, tambah dan kurang desimal, kali dan bagi desimal, persen dari jumlah |
| Aljabar | Kotak misteri empat operasi sampai 1.000, pola kali dan bagi, rasio, proporsi dan rasio satuan | Aturan suku ke-n dan huruf |
| Pengukuran | Keliling bangun datar, luas bangun datar (persegi panjang, persegi, segitiga, jajar genjang), bangun gabungan, durasi waktu, besar sudut (busur, jenis sudut, dua garis berpotongan) | Sudut dalam segitiga, zona waktu dan jam desimal, isi dan volume |
| Geometri | Kubus dan balok gabungan, tampak depan, atas, samping, lokasi pada peta berpetak, membandingkan bangun ruang | Geser, cermin, putar 90°, koordinat empat kuadran, lingkaran dan jangka |
| Data dan Peluang | Tabel frekuensi, diagram batang berskala, data hasil pengukuran, lebih mungkin atau kurang mungkin | Rata-rata, median, modus, jangkauan, diagram lingkaran, diagram garis |

- **Gerbang Pulau 3:** 10 soal dari dua level terakhir setiap zona Pulau 2, aturan lulus sama dengan Gerbang Pulau 2. Lulus membuka kelima zona Pulau 3 dan menandai level Pulau 2 sebagai dikuasai.
- **Misi Taman Sekolah:** lahan berbentuk L di kertas berpetak (1 petak = 1 m). Anak merancang petak bunga berbentuk persegi panjang dengan luas tertentu dengan mengetuk petak, lalu menghitung 9 langkah: keliling pagar, biaya pagar, luas taman, luas rumput, biaya rumput, banyak bibit, biaya bibit, total, dan sisa dana. Terbuka setelah level uang, bangun gabungan, dan peta berpetak dikuasai.
- **Lencana Pulau 3:** satu per zona, Penjaga Pecahan, Arsitek Taman, Penjelajah Bali.

### Pulau 4, Maluku dan Amerika Selatan (kelas 7, fase D awal)

| Zona | Level wajib | Level tambahan (Jalur Dunia) |
| --- | --- | --- |
| Bilangan | Bilangan bulat pada garis bilangan, tambah dan kurang bilangan bulat (termasuk suhu), kali dan bagi bilangan bulat, bilangan rasional (pecahan, desimal, persen), pangkat dan akar, rasio dan pembagian dengan rasio, skala peta, laju (kecepatan, harga satuan, debit) | Urutan operasi dengan bilangan bulat, pangkat 10 dan pembulatan desimal, hitung cerdas, pecahan campuran, pecahan kali dan bagi pecahan, desimal kali dan bagi desimal |
| Aljabar | Bentuk aljabar (koefisien, konstanta, substitusi), menyederhanakan dan menjabarkan, kalimat menjadi bentuk aljabar dan rumus sederhana, persamaan linear satu variabel satu langkah, persamaan dua langkah dan soal cerita | Rumus suku ke-n, mesin fungsi |
| Pengukuran | Unsur lingkaran, keliling lingkaran, hubungan sudut (pelurus, bertolak belakang, sekitar titik), sudut pada garis sejajar, konversi satuan luas dan hektare | Volume kubus dan balok, luas permukaan |
| Geometri | Segi banyak beraturan (nama, simetri, sudut luar), jumlah sudut dalam segi banyak, koordinat Kartesius (jarak dan geser), simetri dan kongruensi | Pencerminan terhadap sumbu dan putaran terhadap titik asal, dilatasi bilangan bulat dari titik asal, menggambar bangun dengan jangka dan busur |
| Data dan Peluang | Jenis data, pertanyaan statistik dan sampel, rata-rata, median, modus, jangkauan (termasuk dari tabel frekuensi dan nilai yang hilang), memilih dan membaca diagram, skala peluang 0 sampai 1, peluang teoretis | Diagram pencar dan hubungan dua data, peluang eksperimen dan prediksi |

- **Gerbang Pulau 4:** 10 soal dari dua level terakhir setiap zona Pulau 3, aturan lulus sama dengan gerbang lain.
- **Misi Peta Harta Karun:** peta berpetak berskala (1 petak = 2.000, 5.000, atau 10.000 cm). Anak mencari letak pohon kelapa, batu besar, dan harta dengan mengetuk peta, lalu menghitung 9 langkah: letak petak, tiga arah mata angin, tiga jarak sebenarnya dalam meter, jarak total, dan waktu tempuh dengan laju tertentu. Terbuka setelah level skala, laju, dan koordinat Kartesius dikuasai.
- **Lencana Pulau 4:** satu per zona, Penyelam Bilangan, Pemburu Harta, Penjelajah Maluku.
- **Kelas 7** bisa dipilih di perkenalan dan tes penempatan dimulai di awal Pulau 4.

Setiap zona terbuka sendiri-sendiri, jadi anak bisa lebih maju di satu bidang. Fitur lainnya:

- **Perkenalan:** nama panggilan, kelas 1 sampai 9, jalur (Jalur Indonesia, Jalur Dunia, atau Jalur Gabungan), dan minat.
- **Tes penempatan adaptif per bidang, lintas pulau:** setiap bidang punya satu tangga level (level wajib Pulau 1 sampai Pulau 6). Kelas ganjil sampai kelas 5 mulai di awal pulaunya (kelas 1 Pulau 1, kelas 3 Pulau 2, kelas 5 Pulau 3), kelas genap sedikit lebih tinggi, kelas 7 mulai di awal Pulau 4, kelas 8 di awal Pulau 5, dan kelas 9 di awal Pulau 6. Bilangan memakai dua benar berturut untuk naik dan berhenti setelah 10 soal atau 3 kali berbalik arah; bidang lain naik setelah satu benar dan berhenti di belokan pertama. Paling banyak 34 soal, hasilnya titik mulai di setiap bidang, bisa di pulau yang berbeda.
- **Hasil uji awal yang rinci:** selama uji anak melihat jumlah soal yang sudah dikerjakan dan paling banyak berapa lagi. Jawaban disimpan setiap soal, jadi uji yang terputus bisa dilanjutkan. Hasilnya memuat skor per bidang, perkiraan tingkat kelas (bukan penilaian resmi), saran titik mulai, dan pembahasan setiap soal, serta bisa dibuka lagi dari peta dan laporan orang tua.
- **Titik mulai yang sesuai kelas:** anak dibawa ke pulau menurut nilai tengah kelima bidangnya. Bonus dan misi di pulau sebelumnya jadi latihan tambahan yang tidak wajib. Bidang yang masih lemah mulai lebih awal, paling jauh di pulau tempat ujinya berhenti, dengan penjelasan.
- **Beberapa pemain di satu perangkat:** setiap pemain punya kemajuan sendiri. Menambah, mengganti, atau menghapus satu pemain tidak menyentuh pemain lain.
- **Perayaan:** percikan untuk setiap jawaban benar, kembang api untuk tiga benar beruntun, level, gerbang, misi, dan uji awal yang selesai. Tanpa suara, tidak menahan soal berikutnya, dan mati bila perangkat meminta gerak dikurangi.
- **Peta dunia 9 pulau** (Pulau 1 terbuka, Pulau 2 sampai 6 terbuka lewat gerbang atau tes penempatan) dan peta pulau dengan tab pulau, dengan tab lima zona, persentase penguasaan, dan jalur level per zona.
- **Level:** 5 soal acak per level, pengecoh dari kesalahan umum, maskot Kapten Syams dengan tangga petunjuk 5 tingkat (baca ulang, pancingan, ganti cara melihat, langkah pertama, contoh kembar) yang tidak memberikan jawaban.
- **Ragam soal di setiap level:** soal 1 memilih jawaban, soal 2 dan 4 diisi sendiri dengan papan angka, soal 3 memeriksa jawaban teman, dan soal 5 memberi alasan (122 soal) atau soal bertahap (30 cerita, satu per zona, 2 sampai 4 langkah). Kunci soal isian dan soal memeriksa tetap dari mesin soal. Nilai yang tepat dengan bentuk lain, misalnya 2/4 untuk 1/2, dibalas "nilainya sudah tepat" dan tidak dihitung salah. Setelah dua kali keliru, soal isian bisa dibuka pilihannya. Level yang jawabannya bukan bilangan memakai jenis soal yang cocok saja.
- **Soal bergambar:** pola, timbangan, pita, gelas, klip, jam, uang, bangun datar dan ruang, rak, simetri, turus, piktogram, dan koin digambar sebagai SVG; pilihan jawaban boleh berupa gambar.
- **Hadiah:** XP, 1 sampai 3 bintang, 8 lencana (satu per zona, Langkah Pertama, Pemilik Warung, Penjelajah Papua), target 10 menit per hari dengan satu pelindung rangkaian per minggu.
- **Misi Warung Mini (Pulau 1):** menyusun harga, melayani 3 pembeli, menghitung total dan kembalian, mencatat turus, membaca piktogram, lalu menyimpan menu dan 3 struk.
- **Bekal Kapten:** bekal singkat sebelum level, tiga bagian: Coba dulu (anak mencoba sendiri dengan alat peraga), Awas jebakan (memilih alasan mengapa sebuah jawaban pasti salah, terhubung ke Detektif Kesalahan), dan Pakai di rumah. Setiap level punya bekal, dibuka dari tombol Bekal di dalam level. Bekal umum disusun dari contoh, gambar, dan penjelasan milik level itu (`src/lib/topik.ts`) dan tidak dinilai. Tambah dan kurang pecahan di Pulau 3 punya bekal khusus dengan alat peraga sendiri (`src/lib/bekal.ts`), yang muncul sekali saat level itu pertama dibuka dan bisa dilewati.
- **Topik terhubung:** setelah level selesai, halaman hasil menyambungkan topiknya ke Bekal Kapten, jebakannya di Kantor Detektif, misi pulau yang memakainya, dan satu kegiatan rumah. Kegiatan rumah yang ditandai sudah dicoba muncul di laporan orang tua.
- **Detektif Kesalahan:** setiap pengecoh dipetakan ke satu jenis kekeliruan yang tetap (73 "jebakan", misalnya Kali Jadi Tambah atau Tanda Minus). Jawaban pertama anak dicatat per jenis. Sebuah pola baru disebut kasus bila muncul paling sedikit 3 kali dan di 40 persen dari 10 kesempatan terakhir, jadi satu kesalahan tidak pernah disimpulkan. Di Kantor Detektif anak melihat cara jebakannya bekerja, triknya, lalu mengerjakan 5 soal yang semuanya memuat jebakan itu. Yang disalahkan selalu jebakannya, bukan anaknya. Laporan orang tua memuat pola yang sama dengan satu kegiatan 10 menit di rumah. Catatannya hanya ada di perangkat.
- **Tiga jalur:** Jalur Indonesia berisi 149 level wajib menurut fase CP. Jalur Dunia berisi 239 level yang dipelajari anak di banyak negara: 149 level dasar yang sama dengan materi sekolah, lalu 90 level lanjutan. Jalur Gabungan menyatukan keduanya dalam 222 level: setiap topik sekolah langsung diteruskan ke tantangannya (73 level), dan 17 level tambahan yang topiknya datang lagi di pulau yang lebih jauh tidak dihitung (`KEMBAR` di `src/lib/gabungan.ts`). Anak yang mulai di tengah pulau lewat uji awal melanjutkan dari titik mulainya, lalu tantangan yang terlewat menyusul di akhir zona. Mengganti jalur tidak menghapus kemajuan. Di peta jalur, ketiganya digambar sebagai rel yang disejajarkan menurut kelas, dengan kemajuan sendiri-sendiri. Ketukan pada level membuka capaian CP, yang dilatih di level itu (teks `bisa`, ditulis sendiri), dan tombol untuk memainkannya. Nama jalur diatur di `src/lib/jalur.ts`. Peta ini susunan sendiri, bukan peta resmi.
- **Kampung Nusantara:** sebuah pulau kosong yang tumbuh dari level yang dimainkan sampai minimal 2 bintang. Setiap bidang menumbuhkan satu bagian dalam 6 tahap (pada 1, 3, 6, 10, 15, dan 20 level): Bilangan warung, Pengukuran kapal, Geometri rumah, Aljabar sawah, Data mercusuar. Enam misi menambah hiasan. Besarnya selalu dihitung dari kemajuan yang sudah ada, jadi kampung tidak pernah menyusut dan tidak ada batas waktu. Level yang lulus lewat uji awal tidak dihitung, supaya anak kelas atas pun mulai dari pulau kosong. Yang disimpan hanya nama kapal, warna layar, dan tahap yang sudah dilihat. Cerita, warga, dan gambarnya dibuat sendiri untuk aplikasi ini.
- **Rapor mingguan:** satu lembar untuk orang tua, dihitung Senin sampai Minggu: hari dan menit belajar, yang kuat (minimal 5 soal dan 80 persen benar di percobaan pertama), kesalahan yang berulang (jebakan yang sama minimal 3 kali di minggu itu), yang masih dipelajari, yang baru dicapai, dan tepat satu kegiatan 10 menit di rumah. Kegiatannya dipilih dari kesalahan yang paling sering, lalu dari level yang masih dipelajari, lalu dari yang baru dikuasai. Dibuka dari laporan orang tua, bisa dicetak atau disimpan sebagai PDF, dan ringkasannya bisa disalin. Tidak ada akun, server, atau pengiriman. Catatan harian disimpan di perangkat paling lama 10 minggu.
- **Simulasi TKA Matematika:** untuk SD dan SMP, 30 soal dengan waktu 75 menit atau latihan singkat 10 soal, dengan atau tanpa waktu. Tiga bentuk soal: pilihan ganda (dari mesin soal), pilihan ganda kompleks, dan pernyataan benar atau salah (26 cerita baru). Simulasi bisa ditutup dan dilanjutkan, waktu yang habis tidak memaksa berhenti, dan pembahasannya terbuka setelah selesai. **Latihan buatan sendiri, bukan soal resmi.**
  - Format dibaca 26 Desember 2026. Materi dan bentuk soal: laman kerangka asesmen TKA Pusat Asesmen Pendidikan (dasar: Peraturan Kepala BSKAP Nomor 047/H/AN/2025). Waktu 75 menit: siaran pers Kemendikdasmen Nomor 256/sipers/A6/IV/2026. Jumlah 30 soal: pemberitaan yang mengutip pengumuman Kemendikdasmen 9 November 2026, belum ditemukan di dokumen resmi. Banyak soal per bentuk meniru contoh di laman kerangka (SD 18, 3, 9; SMP 16, 7, 7), dan pembagian per materi disusun sendiri. Periksa lagi setiap tahun, lalu ubah `TKA_INFO`, `MATERI`, dan `RANCANGAN` di `src/lib/tka.ts`.
- **Main tanpa internet:** setelah permainan pernah dibuka dengan internet, berkasnya disimpan di perangkat oleh `public/sw.js`. Halaman selalu dicoba dari jaringan dulu, jadi pembaruan tetap sampai. Pemasangannya baru terjadi setelah permainan terunduh, supaya halaman awal tidak bertambah berat. Statusnya terlihat di laporan orang tua. Tidak ada data pemain di simpanan itu.
- **Laporan orang tua:** posisi di peta, persentase per pulau, skor gerbang, kemajuan per zona, waktu belajar 7 hari, keterampilan yang sedang sulit dengan saran kegiatan di rumah, galeri hasil keenam misi, tabel capaian enam pulau, dan pengaturan.

## Yang gratis dan versi lengkap

- **Gratis:** uji awal dengan pembahasannya, Bab 1 di satu kelas, yaitu kelas anak (tiga level, daftarnya di `BAB`), rapor pembuka untuk orang tua, dan satu teka-teki setiap hari.
- **Bab 1** mendirikan warung, rumah, dan sawah di Kampung Nusantara. Kapal dan mercusuar menunggu Bab 2, jadi ceritanya berlanjut di versi lengkap. Bab 2 sampai 5 terlihat samar dan terkunci (`babLanjut`). Setelah teka-teki hari itu terjawab, Teropong Kapten membuat satu gambar menjadi jelas. Bab 1 kelas lain juga terkunci. Setelah Bab 1 selesai, anak memberi nama kampungnya, mendapat piagam, lalu mengantar surat bersegel untuk orang tuanya (`?surat=<kelas>`, tanpa nama anak). Layar anak tidak memuat harga atau ajakan membeli; itu dan kontaknya (`kontakOrtu`) hanya ada di layar orang tua.
- **Pemain lama** (dibuat sebelum 29 Desember 2026) tidak punya tanda `paket: 'bab'`, jadi semuanya tetap terbuka.
- **Kode undangan** membuka versi lengkap di satu perangkat. Pemeriksaannya di browser dan kodenya bisa dibaca di repo ini, jadi hanya untuk uji coba. Penjualan sungguhan harus memeriksa akses di server.
- **Tantang Ayah Bunda:** tautan `/?teka=<tanggal>-<kelas>` membuka teka-teki hari itu tanpa akun. Isinya hanya tanggal dan kelas.
- Kodenya: `src/lib/bab.ts`, `src/components/screens/Bab.tsx`, `src/components/Tantangan.tsx`, dan `arahkan` di `src/components/Game.tsx`. Ujinya di `tests/bab.test.ts`.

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
| `src/lib/pulau1b.ts`, `src/lib/gfx1b.ts` | Generator dan gambar 7 level lanjutan Pulau 1 |
| `src/lib/pulau2b.ts`, `src/lib/gfx2b.ts` | Generator dan gambar 7 level lanjutan Pulau 2 |
| `src/lib/pulau3b.ts`, `src/lib/gfx3b.ts` | Generator dan gambar 9 level lanjutan Pulau 3 |
| `src/lib/pulau4b.ts`, `src/lib/gfx4b.ts` | Generator dan gambar 5 level lanjutan Pulau 4 |
| `src/lib/pulau5b.ts`, `src/lib/gfx5b.ts` | Generator dan gambar 6 level lanjutan Pulau 5 |
| `src/lib/pulau2.ts` | Generator 25 level Pulau 2, data bangun, dan misi Pesta Kelas |
| `src/lib/pulau3.ts` | Generator 33 level Pulau 3 (25 wajib, 8 bonus), data bangun ruang dan peta, dan misi Taman Sekolah |
| `src/lib/gfx3.ts` | Gambar SVG Pulau 3: nilai tempat enam kolom, uang, pecahan campuran, garis desimal, rasio, bangun berukuran, busur derajat, sudut, kubus isometrik, denah, tampak, peta berpetak, bangun ruang, koordinat empat kuadran, transformasi, diagram batang berskala, piringan putar, dadu, diagram lingkaran, denah taman |
| `src/lib/pulau4.ts` | Generator 37 level Pulau 4 (27 wajib, 10 bonus), data jenis data, simetri, dan peluang, dan misi Peta Harta Karun |
| `src/lib/gfx4.ts` | Gambar SVG Pulau 4: garis bilangan bulat, peta berskala, neraca, mesin fungsi, unsur lingkaran dan keliling yang digulung, sudut, garis sejajar, segi banyak, koordinat Kartesius dengan transformasi, balok berukuran dan jaring-jaringnya, diagram batang ganda, diagram pencar, skala peluang, model batang, kartu, peta harta |
| `src/lib/pulau5.ts` | Generator 35 level Pulau 5 (25 wajib, 10 bonus) dan misi Paket Data Termurah |
| `src/lib/gfx5.ts` | Gambar SVG Pulau 5: model batang persen, tabel dan grafik fungsi, grafik biaya dua paket, pertidaksamaan pada garis bilangan, prisma dan jaring-jaringnya, tabung, bangun sebangun dan kongruen, sudut luar, bearing, vektor, populasi dan sampel, diagram lingkaran dengan busur, diagram batang-daun, ruang sampel dua dadu |
| `src/lib/pulau6.ts` | Generator 37 level Pulau 6 (26 wajib, 11 bonus) dan misi Tangga Pemadam |
| `src/lib/gfx6.ts` | Gambar SVG Pulau 6: segitiga siku-siku dan persegi pada sisinya, diagonal ruang, bidang Kartesius dengan garis, titik, dan cermin, juring dan busur, limas, kerucut, bola, bangun gabungan, jaring-jaring, model luas dan kurva kuadrat, diagram dengan sumbu terpotong, diagram pohon, sketsa truk pemadam |
| `src/lib/pulau6b.ts`, `src/lib/gfx6b.ts` | Generator dan gambar 5 level lanjutan Pulau 6 |
| `src/lib/alamat.ts`, `src/lib/pindah.ts` | Alamat aplikasi dan pemindahan kemajuan dari alamat lama ke alamat baru |
| `src/lib/acak.ts` | Pengacak dan penyusun pilihan jawaban yang dipakai kedua pulau |
| `src/lib/gfx.ts` | Gambar SVG Pulau 1: maskot, peta, bingkai sepuluh, balok puluhan, garis bilangan, barang warung, lencana |
| `src/lib/gfx2.ts` | Gambar SVG Pulau 2: blok ribuan, susun bersusun, larik, pecahan, termometer, penggaris, timbangan, petak, kubus, segi banyak, jam 24 jam, jaring-jaring, koordinat, tabel, diagram batang dan titik |
| `src/lib/store.ts` | Keadaan pemain dan aturan kemajuan, disimpan di `localStorage` |
| `src/lib/sesi.ts` | Catatan kecil tentang akun yang sedang masuk, dan saklar fitur akun |
| `src/lib/awan.ts`, `supabase.ts` | Percakapan dengan Supabase dan terjemahan galatnya. Baru diunduh saat akun dipakai |
| `src/lib/sinkron.ts`, `gabung.ts` | Menyamakan kemajuan perangkat dan akun, dan menggabungkan dua perangkat |
| `src/components/akun/` | Halaman daftar, masuk, izin orang tua, simpan kemajuan, pilih anak, dan akun |
| `src/app/privasi/` | Halaman Data dan privasi (tampil setelah akun dinyalakan) |
| `src/lib/seni.ts` | Gambar asli yang dipakai permainan dan peta: Kapten Syams, daftar tempat di peta, poster misi, ikon |
| `src/lib/tempat.ts` | Nama enam pulau (Jalur Indonesia) dan enam benua (Jalur Dunia), lalu tiga pasang tempat untuk SMA yang masih dibangun. Jalur Gabungan memakai keduanya. Bentuk pulaunya mengikuti garis pantai asli dari Natural Earth (domain publik). Nama cukup diganti di sini, nomor pulau dan kemajuan pemain tidak berubah |
| `src/lib/awal.ts` | Isi halaman awal: soal per kelas, contoh Detektif Kesalahan, misi, dan ruas tiga jalur |
| `src/gambar/` | Gambar 3D halaman awal, dibuat sendiri untuk aplikasi ini |
| `src/lib/kunci.ts` | Penyimpanan beberapa pemain di perangkat, dipisah supaya halaman awal tidak memuat mesin soal |
| `src/lib/ujiawal.ts` | Uji awal: jeda dan lanjut, batas jumlah soal, ringkasan hasil, dan penerapannya ke kemajuan pemain |
| `src/lib/ragam.ts` | Jenis soal di dalam level: membaca bilangan yang diketik, memeriksa isian, memeriksa jawaban teman, dan susunan lima kartu |
| `src/lib/alasan.ts`, `src/lib/tahap.ts` | 122 soal alasan dan 30 soal cerita bertahap |
| `src/components/Ragam.tsx` | Papan angka, kartu soal isian, dan kartu soal bertahap |
| `src/lib/pola.ts` | Detektif Kesalahan: daftar jebakan dan aturan pengenalnya, catatan per pemain, syarat sebuah pola disebut kasus, dan latihan terarah |
| `src/lib/jalur.ts` | Nama ketiga jalur, penjelasannya, dan penyesuaian pilihan pemain lama |
| `src/lib/gabungan.ts` | Jalur Gabungan: urutan level dan topik yang cukup dipelajari sekali |
| `src/lib/kurikulum.ts` | Peta jalur: letak setiap level dan kemajuan per fase serta per pulau |
| `src/lib/kampung.ts` | Kampung Nusantara: tahap setiap bagian, cerita warga, dan level berikutnya untuk menumbuhkannya |
| `src/lib/seniKampung.ts` | Gambar kampung: lima bagian dalam tujuh keadaan, warga, dan hiasan misi |
| `src/lib/rapor.ts` | Rapor mingguan: catatan harian, isi rapor, pilihan kegiatan di rumah, dan teks salinan |
| `src/lib/tka.ts` | Simulasi TKA: format dan tanggal bacanya, materi per jenjang, penyusun paket, penilaian, dan ringkasan |
| `src/lib/tkaKonteks.ts` | 26 cerita dengan pernyataan versi benar dan versi salah |
| `src/lib/luring.ts`, `public/sw.js` | Mode tanpa internet |
| `src/lib/perayaan.ts` | Percikan dan kembang api di satu kanvas ringan |
| `src/components/App.tsx` | Halaman awal dirender di server; permainan (`Game.tsx`) baru diunduh saat anak mulai |
| `src/components/Landing.tsx`, `Landing.module.css` | Halaman awal: pilih kelas, jawab satu soal dari gambar pulaunya, dan pilih satu dari tiga jalur. Kelas dan jalur itu dibawa ke perkenalan |
| `src/components/PetaPulau.tsx` | Peta rute sembilan pulau di peta dunia |
| `src/components/` | Layar React: awal dan tes, peta, level, misi Warung Mini, gerbang, misi Pesta Kelas, misi Taman Sekolah, misi Peta Harta Karun, misi Paket Data Termurah, misi Tangga Pemadam, orang tua |
| `supabase/migrations/` | Tabel `izin`, `anak`, dan `kemajuan` dengan Row Level Security per keluarga |
| `tests/engine.test.ts` | Uji zona Bilangan: setiap kunci dihitung ulang dari teks soal |
| `tests/pulau1b.test.ts` | Uji 7 level lanjutan Pulau 1 (2.500 soal acak per level): kunci dihitung ulang dari kalimat dan gambar, petunjuk tidak menyebut jawaban, dan titik mulai uji awal tidak bergeser |
| `tests/pulau2b.test.ts` | Uji 7 level lanjutan Pulau 2 (2.500 soal acak per level): kunci dihitung ulang dari kalimat dan gambar, sumbu simetri diperiksa dengan mencerminkan titik sudut |
| `tests/pulau3b.test.ts` | Uji 9 level lanjutan Pulau 3 (2.500 soal acak per level): desimal dihitung ulang sebagai pecahan tepat, zona waktu dari selisih UTC, nilai diagram dari titiknya |
| `tests/pulau4b.test.ts` | Uji 5 level lanjutan Pulau 4 (2.500 soal acak per level): kalimat hitung dihitung ulang sebagai pecahan tepat, segitiga dan segiempat diperiksa dari koordinatnya |
| `tests/pulau5b.test.ts` | Uji 6 level lanjutan Pulau 5 (2.500 soal acak per level): persamaan diperiksa dengan mencoba semua nilai, luas dihitung dari titik sudut |
| `tests/pulau2.test.ts` | Uji Pulau 2 (1.500 soal acak per level): kunci dihitung ulang secara mandiri (bangun dari titik sudut, lipatan kubus, kalimat soal), pengecoh berbeda dari kunci, petunjuk tidak menyebut jawaban, misi Pesta Kelas 3.000 kali, gerbang, tes penempatan lintas pulau, aturan buka zona |
| `tests/pulau3.test.ts` | Uji Pulau 3 (1.500 soal acak per level): kunci dihitung ulang secara mandiri (pecahan sebagai bilangan rasional, keliling dan luas dari titik sudut, sudut dari koordinat, tampak dan transformasi dari petak), pilihan pecahan dan desimal tidak ada yang bernilai sama, petunjuk tidak menyebut jawaban, gambar tidak terlalu lebar, misi Taman Sekolah 3.000 kali, gerbang, tes penempatan tiga pulau, aturan buka zona dan lencana |
| `tests/pulau4.test.ts` | Uji Pulau 4 (1.500 soal acak per level): kunci dihitung ulang secara mandiri (bilangan bulat dan rasional, persamaan diperiksa dengan substitusi, bentuk aljabar dibandingkan sebagai fungsi, sudut dari gambar, tabel jenis data, simetri, dan peluang), pilihan tidak ada yang bernilai sama, petunjuk tidak menyebut jawaban, gambar tidak terlalu lebar, misi Peta Harta Karun 3.000 kali, gerbang, tes penempatan kelas 7, aturan buka zona dan lencana |
| `tests/pulau5.test.ts` | Uji Pulau 5 (1.500 soal acak per level): kunci dihitung ulang secara mandiri (notasi ilmiah dan pangkat sebagai bilangan, persen dengan bilangan bulat, fungsi dan pertidaksamaan diperiksa dengan substitusi, luas dan volume dari ukuran, sudut dan bearing dari gambar, peluang dari ruang sampel), pilihan tidak ada yang bernilai sama, petunjuk tidak menyebut jawaban, gambar tidak terlalu lebar, misi Paket Data Termurah 3.000 kali, gerbang, tes penempatan kelas 8, aturan buka zona dan lencana |
| `tests/pulau6.test.ts` | Uji Pulau 6 (1.500 soal acak per level): kunci dihitung ulang secara mandiri (akar dan pangkat sebagai bilangan, sistem persamaan diperiksa dengan substitusi, bentuk kuadrat dibandingkan sebagai fungsi, luas dan volume dari ukuran, transformasi dari koordinat, peluang dari ruang sampel), pilihan tidak ada yang bernilai sama, petunjuk tidak menyebut jawaban, misi Tangga Pemadam 3.000 kali, gerbang, tes penempatan kelas 9, aturan buka zona dan lencana |
| `tests/pulau6b.test.ts` | Uji 5 level lanjutan Pulau 6 (2.500 soal acak per level): rumus diperiksa dengan bilangan acak, simetri dihitung dengan mencerminkan dan memutar titik sudutnya |
| `tests/awal.test.ts` | Uji halaman awal: kunci soal dihitung ulang, nama jebakan dan ruas jalur sama dengan isi aplikasi |
| `tests/seni.test.ts` | Uji gambar halaman awal: jumlah pulau dan level di teks sama dengan isi mesin soal |
| `tests/ujiawal.test.ts` | Uji titik mulai kelas 1 sampai 9 di kedua jalur, hitungan soal, hasil dan pembahasan, uji ulang, dan pemain dari versi lama |
| `tests/ragam.test.ts` | Uji ragam soal: setiap jawaban bisa diketik dengan tombol yang ada, pengecoh tetap ditolak, tepat satu balasan benar, semua langkah soal bertahap, dan tidak ada soal kembar dalam satu level |
| `tests/pemain.test.ts` | Uji beberapa pemain: ganti, tambah, hapus, dua tab, dan penyimpanan penuh |
| `tests/pola.test.ts` | Uji Detektif Kesalahan: pengenalan jebakan di semua level, tidak menyimpulkan dari satu kesalahan, latihan selalu memuat jebakan yang dicari, tertangkap dan muncul lagi, bahasa yang tidak merendahkan, pemain dari versi lama |
| `tests/topik.test.ts` | Uji topik terhubung: setiap level punya bekal dan satu alasan yang tepat, misi hanya menunjuk level yang dipakai di sana, latihan dimulai dari level asalnya, dan tanda kegiatan rumah |
| `tests/gabungan.test.ts` | Uji Jalur Gabungan: isi, urutan, topik yang tidak berulang, Bab 1, dan pergantian jalur |
| `tests/kurikulum.test.ts` | Uji letak ke-239 level di dua jalur, hitungan kemajuan, pemain dari versi lama, dan tidak adanya nama merek atau kode kurikulum pihak lain |
| `tests/kampung.test.ts` | Uji Kampung Nusantara: tahap naik berurutan dan tidak menyusut, tanda baru sekali saja, data lama utuh, semua gambar sah |
| `tests/rapor.test.ts` | Uji rapor mingguan: batas minggu, kekuatan dan kesalahan dari minggu itu saja, selalu ada satu kegiatan, catatan lama terhapus, pemain dari versi lama |
| `tests/tka.test.ts` | Uji Simulasi TKA: jumlah dan bentuk soal, tidak ada soal kembar, kunci cerita dihitung ulang dengan cara lain, penilaian, hasil dan rapor |
| `tests/luring.test.ts` | Uji service worker di lingkungan tiruan: tanpa internet, sinyal lemah, versi baru, unduhan gagal |
| `tests/zona.test.ts` | Uji empat zona lain Pulau 1 (2.500 soal acak per level): kunci dihitung ulang dari soal dan gambarnya, pilihan unik, petunjuk 1 sampai 4 tidak menyebut jawaban, semua gambar bisa digambar, tes penempatan, aturan buka level dan lencana |
| `tests/pindah.test.ts` | Uji pindah alamat: dua simpanan terpisah, semua pemain terbawa utuh, tidak menimpa kemajuan baru, alamat baru belum menyala, tautan dari luar |
| `tests/petunjuk.test.ts` | Petunjuk 1 sampai 4 di semua level, soal cerita, dan soal bertahap tidak menyebut jawabannya. Acaknya memakai benih tetap |

### Pulau 5, Jawa dan Australia (kelas 8, fase D tengah)

| Zona | Level wajib | Level tambahan (Jalur Dunia) |
| --- | --- | --- |
| Bilangan | Notasi ilmiah, sifat-sifat pangkat, persen naik dan turun, diskon, pajak, untung dan rugi, bunga, anggaran, dan cicilan, perbandingan berbalik nilai | Angka penting, desimal berulang, dikali dan dibagi 0,1, operasi campuran pecahan, rasio tiga bagian |
| Aljabar | Relasi dan fungsi, nilai dan tabel fungsi, grafik garis lurus (gradien dan titik potong), linear dan tak linear, pertidaksamaan linear | Menjabarkan dan memfaktorkan, rumus y = mx + c, persamaan dengan x di kedua sisi |
| Pengukuran | Luas permukaan prisma, volume prisma, luas permukaan tabung, volume tabung, perubahan panjang, luas, dan volume saat bangun diperbesar | Mil dan kilometer, rumus Euler, luas trapesium |
| Geometri | Bangun yang sebangun, segitiga sebangun, segitiga kongruen, sudut luar segitiga | Arah tiga angka atau bearing, translasi dengan vektor, melukis dengan jangka |
| Data dan Peluang | Populasi dan sampel, membuat diagram lingkaran (sudut juring), membandingkan dua data (pusat dan sebaran), frekuensi relatif dan harapan, ruang sampel kejadian majemuk | Diagram batang-daun, peluang komplemen |

- **Gerbang Pulau 5:** 10 soal dari dua level terakhir setiap zona Pulau 4, aturan lulus sama dengan gerbang lain.
- **Misi Paket Data Termurah:** dua paket internet, Paket A (biaya tetap ditambah biaya per GB) dan Paket B (hanya per GB). Anak mengisi tabel biaya, memilih rumus fungsi, membaca titik impas dari grafik, menghitung rata-rata pemakaian 6 bulan, memilih paket yang lebih hemat, dan menghitung selisihnya, lalu menyimpan grafik dan surat rekomendasi satu paragraf untuk keluarga (9 langkah). Terbuka setelah level nilai fungsi, grafik garis lurus, dan membandingkan dua data dikuasai.
- **Lencana Pulau 5:** satu per zona, Pembaca Grafik, Penasihat Hemat, Penjelajah Jawa.
- **Kelas 8** bisa dipilih di perkenalan dan tes penempatan dimulai di awal Pulau 5. 

### Pulau 6, Kalimantan dan Eropa (kelas 9, fase D akhir)

| Zona | Level wajib | Level tambahan (Jalur Dunia) |
| --- | --- | --- |
| Bilangan | Rasional dan irasional, bentuk akar, pangkat negatif, memperkirakan nilai akar, hitungan notasi ilmiah | Persen majemuk, batas atas dan batas bawah, pecahan dan desimal negatif |
| Aljabar | Persamaan dua variabel, substitusi dan eliminasi, SPLDV pada grafik, soal cerita SPLDV, mengalikan dua kurung | Pecahan aljabar, barisan kuadrat, grafik kuadrat, mengubah rumus |
| Pengukuran | Busur dan juring, limas, kerucut, bola, bangun ruang gabungan | Bangun datar dengan lengkungan, satuan mega sampai nano |
| Geometri | Teorema Pythagoras, Pythagoras di sekitar kita, jarak dua titik, refleksi dan translasi, rotasi dan dilatasi, jaring-jaring limas, kerucut, dan tabung | Gabungan transformasi, sudut luar segi banyak, membagi ruas garis, simetri bangun ruang, melukis segi beraturan |
| Data dan Peluang | Rata-rata yang berubah, data pencilan, rata-rata dari tabel frekuensi, frekuensi harapan, diagram yang menyesatkan | Kejadian saling lepas, kejadian saling bebas |

- **Gerbang Pulau 6:** 10 soal dari dua level terakhir setiap zona Pulau 5, aturan lulus sama dengan gerbang lain.
- **Misi Tangga Pemadam:** anak menghitung beda tinggi dan jarak lurus dari truk ke dua jendela, memilih tangga menurut aturan regu, mencari tinggi yang dicapai truk kedua, menghitung isi tangki dan lama air bertahan, lalu menilai apakah air cukup sampai semua orang turun (9 langkah). Hasilnya sketsa dan laporan regu. Terbuka setelah level teorema Pythagoras, terapannya, dan bangun gabungan dikuasai.
- **Lencana Pulau 6:** satu per zona, Sahabat Pythagoras, Komandan Regu, Penjelajah Kalimantan.
- **Kelas 9** bisa dipilih di perkenalan dan tes penempatan dimulai di awal Pulau 6.
- **Catatan kurikulum:** CP fase D dibaca dari ringkasan pihak ketiga karena dokumen resminya tidak bisa dibuka saat penyusunan. Sebaiknya dicek sekali lagi dengan dokumen resmi. Pembagian fase D ke kelas 7, 8, dan 9 adalah susunan sendiri.

## Alamat aplikasi

Alamat resminya `math.alsyams.id`. Alamat lama `alsyams-math-quest.vercel.app` harus tetap hidup di proyek Vercel yang sama dan jangan dialihkan lewat pengaturan Vercel, karena kemajuan anak tersimpan di browser per alamat dan hanya bisa dibaca dari sana.

Saat alamat lama dibuka, aplikasi memeriksa `https://math.alsyams.id/alamat.txt`. Kalau alamat baru sudah menyala, pengunjung diantar ke sana bersama kemajuan semua pemainnya. Muatannya ada di belakang tanda `#`, jadi tidak dikirim ke server. Selama alamat baru belum menyala, alamat lama bekerja seperti biasa.

## Akun orang tua (Supabase)

Akun bersifat pilihan: anak tetap bisa bermain tanpa akun. Selama kunci Supabase belum diisi di Vercel, seluruh fitur akun tidak tampil dan aplikasi berjalan seperti biasa.

### Tahap 1: masuk dengan Google

1. Buat proyek Supabase (wilayah Singapore), lalu jalankan isi `supabase/migrations/20261229000000_akun.sql` lalu `supabase/migrations/20261230000000_jalur_gabungan.sql` di SQL Editor.
2. Di Supabase, buka Authentication > URL Configuration. Isi Site URL dengan `https://math.alsyams.id` dan tambahkan `https://math.alsyams.id/**` ke Redirect URLs.
3. Di Google Cloud (Google Auth Platform), buat OAuth client jenis Web application. Isi Authorized redirect URI dengan Callback URL yang tertulis di Supabase, Authentication > Providers > Google. Salin Client ID dan Client Secret ke halaman Supabase itu, bukan ke repo.
4. Di Supabase, Authentication > Providers > Email: matikan dulu sampai tahap 2.
5. Di Vercel, isi `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (publishable atau anon key, jangan service role), dan `NEXT_PUBLIC_KONTAK_PRIVASI`, lalu Redeploy.

### Tahap 2: daftar dengan email

1. Siapkan domain dan layanan pengirim email, lalu isi SMTP-nya di Supabase. Tanpa ini Supabase hanya mengirim ke anggota tim.
2. Nyalakan provider Email dengan Confirm email aktif, panjang kode 6 angka, masa berlaku 3600 detik, dan panjang kata sandi minimal 10.
3. Ubah template email "Confirm signup" dan "Reset password" supaya memuat kode `{{ .Token }}`, bukan tautan. Kode dipakai karena tautan bisa terbuka di browser lain yang tidak menyimpan kemajuan anak.
4. Isi `NEXT_PUBLIC_AKUN_EMAIL=1` di Vercel, lalu Redeploy.

### Cara kerjanya

- Perangkat tetap tempat bermain; akun adalah salinannya. Kemajuan dikirim paling cepat 15 detik setelah berubah, saat layar ditutup, dan saat internet kembali.
- Dua perangkat digabung dengan mengambil hasil terbaik di setiap level. Kolom `versi` mencegah dua perangkat saling menimpa.
- Data anak hanya bisa ditulis selama izin orang tua berlaku; aturan itu dijaga di database. Kalau teks izin di `Pintu.tsx` berubah, naikkan `VERSI_IZIN` di `awan.ts`.

## Langkah berikutnya

- Rekaman suara untuk soal kelas 1 (sekarang memakai suara bawaan browser).
- Mentor AI di rute API server, berpijak pada kunci dan petunjuk yang sudah ada di setiap soal.
- Pulau 7 (kelas 10) dan gerbangnya.
- Kurikulum: teks resmi CP 2025 (Kepka BSKAP 046/H/KR/2025) belum dicocokkan kata per kata (fase B, C, dan D dicocokkan dengan ringkasan sekolah).

Rancangan lengkap ada di dokumen "Cetak biru aplikasi matematika petualangan".

© 2026 alsyamsDev Production
