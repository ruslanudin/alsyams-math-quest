/* Detektif Kesalahan: mengenali pola salah dari pilihan yang diambil anak.
   Setiap pengecoh di mesin soal punya alasan (`why`). Di sini alasan itu dipetakan ke jenis jebakan yang tetap,
   dipakai lintas level dan pulau. Yang disebut nakal selalu jebakannya, bukan anaknya.
   Catatan hanya disimpan di perangkat, bersama kemajuan pemain. */
import * as E from './engine.ts';
import type { NodeId, Soal, ZonaId } from './engine.ts';
import { terbuka, today, type State } from './store.ts';

/** `tipu`: cara jebakan bekerja, untuk anak. `trik`: cara menghindarinya. `ortu`: pola yang terlihat, lanjutan dari "Sering …". `rumah`: kegiatan sekitar 10 menit. */
export interface Pola { id: string; nama: string; bidang: ZonaId; tipu: string; trik: string; ortu: string; rumah: string; aturan: [RegExp, RegExp][] }
const p = (id: string, nama: string, bidang: ZonaId, tipu: string, trik: string, ortu: string, rumah: string, ...aturan: [RegExp, RegExp][]): Pola => ({ id, nama, bidang, tipu, trik, ortu, rumah, aturan });

/** Urutan penting: aturan pertama yang cocok dipakai, jadi yang khusus ditulis lebih dulu. */
export const POLA: Pola[] = [
  // ---------- Bilangan dasar ----------
  p('nol', 'Jebakan Nol yang Hilang', 'bilangan', 'Jebakan ini menyembunyikan angka 0, supaya angka lain bergeser tempat.', 'Siapkan kotak untuk setiap tempat: ribuan, ratusan, puluhan, satuan. Kotak yang kosong diisi 0.',
    'lupa menulis 0 di tempat yang kosong saat menulis bilangan', 'Sebutkan bilangan seperti "tiga ribu lima", lalu anak menulisnya di tabel ribuan, ratusan, puluhan, satuan.',
    [/^b6n$/, /faktor 0/], [/^b3t$/, /tempatnya diisi 0/], [/^b2r$/, /^Nolnya/], [/^(n2|b21|b31)$/, /ditulis 0|diisi 0|dua angka saja/]),
  p('tempat', 'Jebakan Tukar Tempat', 'bilangan', 'Jebakan ini menukar letak angka, padahal letak menentukan nilainya.', 'Tanya dulu: angka ini ada di tempat apa? Angka 3 di tempat puluhan bernilai 30, bukan 3.',
    'menukar nilai tempat, misalnya puluhan dan satuan', 'Ambil 30 biji atau koin. Ikat per sepuluh, lalu minta anak menulis berapa ikat dan berapa sisanya.',
    [/^b3t$/, /mulai dari koma|perseratusannya tertukar|punya tempat sendiri|perseratusan, bukan perseribuan/], [/^np$/, /berubah angka puluhannya|Satuannya jangan|banyak puluhannya/], [/^nt$/, /Lihat angka puluhannya/], [/^(n1|n2|n3)$/, /tertukar|bernilai 10, bukan 1|di tempat (satuan|puluhan), jadi/], [/^n4$/, /Satuan tidak menentukan/],
    [/^(b21|b31)$/, /tertukar|terbalik|tidak berada di tempat|nilai setiap tempat|punya nilai berbeda/], [/^b32$/, /seperti satuan/], [/^b22$/, /angka ribuannya dulu/]),
  p('arah', 'Jebakan Maju Mundur', 'bilangan', 'Jebakan ini menukar kata sesudah dan sebelum.', 'Sesudah berarti maju satu langkah. Sebelum berarti mundur satu langkah. Tunjuk arahnya dulu.',
    'menukar arti "sesudah" dan "sebelum"', 'Main tebak hari dan bilangan: "Hari apa sebelum Kamis? Bilangan apa sesudah 29?" Bergantian bertanya.',
    [/^(n1|n2|u4)$/, /^Itu (bilangan|hari) (sebelum|sesudah)/], [/^nu$/, /Baca lagi arahnya/], [/^uk$/, /^Itu (bulan (sebelum|sesudah)|satu minggu)/], [/^gp$/, /arah sebaliknya\.$|Panah ini/]),
  p('awal', 'Jebakan Langkah Pertama', 'bilangan', 'Jebakan ini membuatmu ikut menghitung bilangan awal.', 'Bilangan awal belum dihitung. Langkah pertama mendarat di bilangan sebelahnya.',
    'ikut menghitung bilangan awal saat berhitung maju atau mundur, jadi hasilnya selisih satu', 'Lompat di ubin: berdiri di ubin 6, lalu melompat 4 kali. Hitung lompatannya, bukan ubinnya.',
    [/^(n5|n6|a3)$/, /(lompatan|langkah) pertama sampai|jangan ikut menghitung/], [/^nu$/, /tidak ikut dihitung|bukan (dari nol|ke-0)/]),
  p('simpan', 'Jebakan Simpan dan Pinjam', 'bilangan', 'Jebakan ini menyembunyikan angka simpanan atau pinjaman.', 'Tulis simpanan kecil di atas kolom kirinya. Saat meminjam, coret dan kurangi 1 di kolom yang dipinjami.',
    'melupakan simpanan atau pinjaman saat menghitung bersusun', 'Kerjakan 4 soal bersusun bersama di kertas berpetak, dan minta anak menyebutkan setiap simpanan dengan suara.',
    [/^b4c$/, /sudah dipecah untuk meminjam|dibalik\. Pinjam/], [/^b3d$/, /[Ss]impanan|dipinjam|pinjamannya/], [/^b2c$/, /sudah terbentuk dari/], [/^n6$/, /tidak bisa langsung dikurangi/], [/^(b23|b32|b33)$/, /[Ss]impanan|[Pp]injam|angka bawah dikurangi angka atas/]),
  p('hitungganda', 'Jebakan Hitung Ganda', 'bilangan', 'Jebakan ini membuat satu benda terhitung dua kali, atau terlewat.', 'Sentuh dan beri tanda setiap benda yang sudah dihitung. Kerjakan berurutan dari satu sisi.',
    'melewatkan atau menghitung dua kali saat menghitung benda', 'Hitung 17 sendok sambil memindahkannya satu per satu ke mangkuk lain.',
    [/^(n1|n3|n5|n6|u3|u24|g1|g3|g23|d1|d2|d3|d31|uu)$/, /dua kali|terlewat|hitung lagi (batang|kotak)|Kelebihan\. Coba tandai/]),
  p('buaya', 'Jebakan Mulut Buaya', 'bilangan', 'Jebakan ini membalik tanda < dan >.', 'Mulut yang terbuka selalu menghadap bilangan yang lebih besar. Baca kalimatnya dari kiri untuk memeriksa.',
    'membalik tanda < dan >', 'Tulis tanda < dan > di dua kartu. Sebutkan dua bilangan, anak menaruh kartu yang tepat di antaranya.',
    [/^n4$/, /Ujung lancip/], [/^(b22|b31|b35|b38)$/, /^Tanda [<>] artinya/]),
  p('uang', 'Jebakan Banyak Lembar', 'ukur', 'Jebakan ini menyuruhmu menghitung lembarnya, bukan nilainya.', 'Baca angka di setiap uang dan setiap harga. Tulis nilainya satu per satu, baru jumlahkan.',
    'menghitung banyak lembar atau barang, bukan nilai uangnya', 'Beri uang receh campuran. Anak menyebutkan nilai setiap lembar sebelum menjumlahkannya.',
    [/^uu$/, /banyak lembar|Lembarnya/], [/^b33$/, /banyak lembar|berbeda dengan harga|juga dibeli|membeli lebih dari satu/]),
  // ---------- Operasi ----------
  p('sama', 'Jebakan Tanda Sama Dengan', 'aljabar', 'Jebakan ini berbisik bahwa tanda = berarti "tulis hasilnya di sini".', 'Tanda = berarti sisi kiri dan sisi kanan sama banyak. Hitung kedua sisinya, lalu bandingkan.',
    'menganggap tanda = sebagai perintah menulis hasil, bukan tanda bahwa kedua sisi sama', 'Buat timbangan pura-pura dengan dua tangan. "5 + 3 di sini, 6 + berapa di sana supaya seimbang?"',
    [/^a5p$/, /kedua sisi|satu sisi|selisih/], [/^a3$/, /bukan perintah|[Kk]edua sisi|adalah nilai keseluruhan|Itu bilangan di kiri/], [/^(a21|a22)$/, /kedua sisi|bilangan awal sebelum|sudah memberikan sebagian/]),
  p('kalitambah', 'Jebakan Kali Jadi Tambah', 'bilangan', 'Jebakan ini mengganti perkalian dengan penjumlahan.', 'Baca 4 × 6 sebagai "4 kelompok, isinya 6". Gambar kelompoknya kalau ragu.',
    'menjumlahkan padahal soalnya perkalian', 'Susun kancing dalam baris: 4 baris, isi 6. Hitung bersama, lalu tulis perkaliannya.',
    [/^b5t$/, /^Itu hasil penjumlahan|dibaca sebagai \+/], [/^(b4f|b4d)$/, /^Itu hasil penjumlahan|Luas memakai perkalian/], [/^b4e$/, /tidak ada yang dijumlahkan|bukan ditambahkan/], [/^b3k$/, /^Itu penjumlahan\./], [/^u3v$/, /dikalikan, bukan dijumlahkan/], [/^b2c$/, /^Itu penjumlahan\.|juga (harus )?dikali/], [/^b2r$/, /^Itu kalau dijumlahkan/], [/^ab$/, /menjumlahkan banyak kelompok/], [/^(b24|b32|b37)$/, /Itu hasil penjumlahan\. Perkalian|Itu penjumlahan banyak baris|Itu penjumlahan\. Soalnya perkalian/], [/^b43$/, /Itu penjumlahan/]),
  p('bagikurang', 'Jebakan Bagi Jadi Kurang', 'bilangan', 'Jebakan ini mengganti pembagian dengan pengurangan.', 'Membagi berarti mencari berapa kali atau berapa isi setiap bagian. Periksa dengan mengalikannya kembali.',
    'mengurangi padahal soalnya pembagian', 'Bagikan 24 kacang ke 4 mangkuk sampai sama banyak. Tanyakan: berapa isi setiap mangkuk?',
    [/^(b4f|b4d)$/, /^Itu (hasil )?pengurangan/], [/^b3k$/, /^Itu pengurangan\./], [/^b2q$/, /bukan dikurangi/], [/^(b25|a31|b43|u31|u32)$/, /^Itu (hasil )?pengurangan|dikurangi .* Kita mencari bilangan yang dikalikan/], [/^(u52|u62)$/, /, bukan (dikurangi|mengurangi)/], [/^(ng|nh)$/, /bukan dikurangi/]),
  p('operasi', 'Jebakan Tukar Tanda Hitung', 'bilangan', 'Jebakan ini menukar tanda + dan −, atau × dan :.', 'Lingkari tanda hitungnya dulu. Perkirakan: hasilnya harus lebih besar atau lebih kecil?',
    'menukar operasi hitung, misalnya menambah padahal diminta mengurangi', 'Bacakan cerita pendek belanja. Anak hanya menebak "tambah, kurang, kali, atau bagi", belum menghitung.',
    [/^b5k$/, /^Itu hasil (pengurangan|penjumlahan)/], [/^b4c$/, /^Itu kalau (ditambah|dikurangi)|berarti dikurangi/], [/^b4e$/, /Jadi hasilnya (ditambah|dikurangi)/], [/^b3d$/, /^Itu kalau (ditambah|dikurangi)\./], [/^(b2r|b2c)$/, /^Itu kalau dikurangi\. Tanda|^Tanda [+−] berarti/], [/^(n5|n6|a3)$/, /Sepertinya kamu (mengurangi|menambah)/], [/^(np|nt)$/, /^Itu kalau (ditambah|dikurangi)|^Tanda [+−] berarti/], [/^(b23|b32|b33|b37|a31|b42|a34)$/, /^Itu (hasil )?(penjumlahan|pengurangan|perkalian)|dikurangi harga, bukan|jangan dikali|^Itu penjumlahan|Naik berarti|Turun berarti|Suhunya turun/], [/^(d32|d33|d43)$/, /Itu jumlahnya\. Selisih/]),
  p('kelompok', 'Jebakan Satu Kelompok', 'bilangan', 'Jebakan ini menambah atau mengambil satu kelompok diam-diam.', 'Sentuh kelompoknya satu per satu sambil melompat: 6, 12, 18. Berhenti tepat di kelompok terakhir.',
    'kelebihan atau kekurangan satu kelompok saat mengalikan', 'Sebutkan kelipatan 6 sambil mengangkat satu jari setiap lompatan. Berhenti di jari yang diminta.',
    [/^b5r$/, /^(Kelebihan|Kurang) (satu|dua) bagian/], [/^b4e$/, /kelompok|Kelebihan\.$/], [/^(b4f|b4d)$/, /memerlukan .* Kelebihan/], [/^b3k$/, /satu kelompok berisi/], [/^(b2c|b2s|b2q)$/, /satu kelompok berisi|mengisi setiap kotak satu lagi|Kelebihan satu bagian/], [/^(ab|b24|b32|a31|u24|u32|bonus)$/, /[Kk]elebihan satu (kelompok|baris|kolom|kali|lompatan)|satu kelompok yang terlewat|Kurang satu (baris|kelompok)/]),
  p('faktor', 'Jebakan Faktor dan Kelipatan', 'bilangan', 'Jebakan ini menukar faktor dengan kelipatan.', 'Faktor membagi habis, jadi paling besar sama dengan bilangannya. Kelipatan hasil kali, jadi makin lama makin besar.',
    'menukar faktor dengan kelipatan, atau FPB dengan KPK', 'Sebutkan bilangan 12. Anak menyebut faktornya sebanyak mungkin, lalu tiga kelipatannya.',
    [/^b2h$/, /Bilangan yang habis dibagi|bersisa/], [/^b26$/, /faktor dari|Kelipatan \S+ selalu/], [/^b34$/, /Itu KPK|faktor (persekutuan|keduanya)|kelipatan persekutuan/], [/^b3p$/, /lebih dari dua faktor|bukan prima/], [/^a5f$/, /kelipatan persekutuan, bukan/]),
  p('urutan', 'Jebakan Urutan Hitung', 'bilangan', 'Jebakan ini menyuruhmu menghitung urut dari kiri.', 'Kerjakan yang di dalam kurung, lalu pangkat, lalu kali dan bagi, baru tambah dan kurang.',
    'menghitung urut dari kiri tanpa mendahulukan kurung, pangkat, kali, dan bagi', 'Tulis 3 + 4 × 2 dan (3 + 4) × 2. Minta anak menjelaskan mengapa hasilnya berbeda.',
    [/^b5t$/, /dikerjakan dulu|Kalikan dulu/], [/^(b3o|b4o)$/, /dari kiri/], [/^(a3n|a43|a54|a6k|a45)$/, /[Kk]alikan dulu|dulu, baru|perlu kurung|juga ikut dikali|Hanya \S+ yang dikali|^Urutannya:/]),
  // ---------- Pecahan, desimal, persen ----------
  p('jumlahpenyebut', 'Jebakan Jumlah Penyebut', 'bilangan', 'Jebakan ini menjumlahkan atas dengan atas dan bawah dengan bawah.', 'Samakan ukuran potongannya dulu (penyebut). Setelah sama, jumlahkan hanya banyak potongannya.',
    'menjumlahkan pembilang dan penyebut langsung', 'Lipat kertas jadi 2 dan jadi 4. Tunjukkan bahwa 1/2 + 1/4 bukan 2/6, dengan menempelkan potongannya.',
    [/^b6n$/, /tidak boleh langsung/], [/^b5t$/, /tidak boleh langsung/], [/^b4c$/, /tidak boleh langsung/], [/^b4f$/, /penyebutnya dijumlahkan|penyebutnya juga harus/], [/^(b36|a6p)$/, /tidak boleh langsung dijumlah|pembilangnya (belum|juga) (diubah|berubah)/]),
  p('atasbawah', 'Jebakan Atas Bawah', 'bilangan', 'Jebakan ini menukar pembilang dan penyebut.', 'Penyebut di bawah: banyak semua bagian. Pembilang di atas: bagian yang dibicarakan.',
    'menukar pembilang dan penyebut', 'Potong kue atau roti menjadi 6. Anak menulis pecahan yang dimakan dan yang tersisa.',
    [/^b6n$/, /dibalik/], [/^b5t$/, /dibalik/], [/^b4f$/, /dibalik|balik dulu/], [/^b2q$/, /^Terbalik/], [/^(b27|b35|b37|b44|b61|a6p)$/, /[Pp]embilang dan penyebut(nya)? (tertukar|terbalik)|Terbalik\. Bagian yang diwarnai|Penyebut adalah banyak semua|Pecahannya terbalik|penyebut dibagi pembilang|Itu penyebutnya\. Kita/]),
  p('penyebutbesar', 'Jebakan Penyebut Besar', 'bilangan', 'Jebakan ini bilang 1/8 lebih besar dari 1/4 karena 8 lebih besar dari 4.', 'Bayangkan satu kue. Makin banyak yang berbagi, makin kecil potongannya.',
    'mengira pecahan dengan penyebut lebih besar pasti lebih besar', 'Bagi satu roti untuk 2 orang, lalu roti yang sama besar untuk 4 orang. Bandingkan potongannya.',
    [/^b27$/, /Makin besar penyebutnya/]),
  p('senilai', 'Jebakan Pecahan Senilai', 'bilangan', 'Jebakan ini menambah atau mengurangi atas dan bawah, lalu bilang nilainya tetap.', 'Pecahan senilai didapat dengan mengalikan atau membagi atas dan bawah dengan bilangan yang sama.',
    'menambah atau mengurangi pembilang dan penyebut untuk mencari pecahan senilai', 'Lipat kertas: arsir 1/2, lalu lipat lagi. Anak menulis nama barunya: 2/4, 4/8.',
    [/^(b27|b35|b37|a6p)$/, /bukan menambah|bilangan yang sama|Mengurangi pembilang|sama-sama dikali|Penyebutnya juga harus dibagi|bukan ditambah|hanya pembilangnya|Pembilangnya tetap 1/]),
  p('campuran', 'Jebakan Pecahan Campuran', 'bilangan', 'Jebakan ini lupa bahwa satu utuh berisi beberapa bagian.', 'Ubah yang utuh menjadi bagian dulu: 2 utuh perempatan berisi 8 bagian.',
    'keliru mengubah bilangan bulat menjadi bagian pada pecahan campuran', 'Pakai 2 roti utuh dan setengah roti. Hitung semuanya dalam "setengahan".',
    [/^b5t$/, /^Bagian utuh/], [/^b4c$/, /utuh/], [/^(b35|b36)$/, /[Bb]ilangan bulat|utuh|belum ditambahkan/]),
  p('koma', 'Jebakan Koma', 'bilangan', 'Jebakan ini menempelkan angka pecahan di belakang koma begitu saja.', 'Ubah penyebutnya menjadi 10 atau 100 dulu, atau bagi pembilang dengan penyebut.',
    'menulis pecahan sebagai desimal dengan menyalin angkanya, misalnya 1/4 menjadi 1,4', 'Baca label harga atau ukuran botol, misalnya 0,5 liter. Tanyakan: ini sama dengan pecahan berapa?',
    [/^b3t$/, /Bandingkan dari kiri/], [/^b3d$/, /dirapatkan ke kanan/], [/^b3k$/, /^Komanya hilang/], [/^(b28|b38|b44|b5d|d44)$/, /tidak langsung menjadi angka desimal|di belakang koma\.$|ditulis berdampingan|perseratusan|sesudah koma|Itu pembilangnya|Itu penyebutnya\. Persen|Penyebutnya bukan 10|sama dengan \S+, bukan|per seratus|letak komanya/]),
  p('geserkoma', 'Jebakan Geser Koma', 'bilangan', 'Jebakan ini menggeser koma ke arah yang salah atau kelebihan langkah.', 'Perkirakan dulu: hasilnya membesar atau mengecil? Lalu hitung langkah koma sebanyak pangkatnya.',
    'salah arah atau salah hitung saat menggeser koma pada pangkat 10', 'Tulis 3,5. Anak mengalikan dan membagi dengan 10 dan 100, sambil menyebut arah komanya.',
    [/^b6n$/, /^Letak komanya/], [/^b5k$/, /mengecil|membesar|^Gesernya|bukan 1\/|kebalikannya|^Arahnya/], [/^b4d$/, /^Komanya|^Letak komanya|di belakang koma|tanpa koma/], [/^b3t$/, /^Komanya bergeser/], [/^b3k$/, /^Geserannya|belum dipindahkan|^Komanya terlalu|^Itu (dikali|dibagi)\./], [/^(b4p|b51|b65)$/, /[Kk]oma (bergeser|digeser)|kelebihan satu\. Hitung|kurang satu\. Hitung|dengan pangkat (positif|negatif)|Angka di depan harus|geseran koma|membuat bilangan lebih kecil|jadi hasilnya lebih besar|harus diubah dulu supaya|punya angka di belakang koma/], [/^b61$/, /bukan 2,25|jauh lebih kecil/]),
  p('persen', 'Jebakan Persen', 'bilangan', 'Jebakan ini memakai angka persen seolah-olah itu rupiah, atau menghitungnya dari nilai yang salah.', 'Persen selalu "dari sesuatu". Tanya dulu: persen dari berapa? Baru hitung.',
    'salah memilih nilai dasar persen, atau memakai angka persen sebagai rupiah', 'Cari label diskon di brosur. Hitung potongannya dulu, baru harga akhirnya.',
    [/^b3s$/, /angka persennya|langsung dikurangkan|bukan Rp|per seratus\.$|Diskon mengurangi|^Kelebihan satu nol/], [/^(b53|b54|b55|b6m)$/, /Persen tidak boleh|Persen harus diubah|rupiah\.|langsung dijumlah|bukan (nilai akhir|harga jual)|harga yang baru|tahun sebelumnya|setelah diskon pertama|untuk satu tahun penuh|dibagi 12 dulu|Diskon mengurangi|Pajak menambah/], [/^(d52|d3l)$/, /Sudut tidak sama dengan persen|100% sama dengan|Persen adalah per seratus/]),
  p('bulat', 'Jebakan Pembulatan', 'bilangan', 'Jebakan ini membulatkan ke arah yang salah.', 'Lihat satu angka sesudahnya: 5 atau lebih naik, kurang dari 5 tetap.',
    'keliru membulatkan atau menentukan batas pembulatan', 'Bulatkan harga di struk belanja ke ribuan terdekat, lalu bandingkan jumlahnya.',
    [/^b3t$/, /5 atau lebih berarti naik|^Naiknya kelebihan|masih terlalu panjang|^Itu dibulatkan ke/], [/^b2r$/, /lebih dekat|di tengah|^Itu dibulatkan ke/], [/^nt$/, /puluhan yang lebih dekat/], [/^(b4p|b5s|b6b)$/, /dibulatkan|tempat desimal|angka penting|Nilai tempatnya|[Bb]atasnya|batas (atas|bawah)|hasil pembulatannya|lebih kecil dari \S+$/]),
  // ---------- Bilangan negatif, pangkat, akar ----------
  p('urutnegatif', 'Jebakan Negatif Besar', 'bilangan', 'Jebakan ini bilang −8 lebih besar dari −2 karena angkanya besar.', 'Bayangkan garis bilangan. Yang lebih kanan selalu lebih besar, dan −2 ada di kanan −8.',
    'mengurutkan bilangan negatif menurut angkanya saja', 'Tulis suhu beberapa kota dingin, misalnya −8, −2, 5. Urutkan dari yang paling dingin.',
    [/^(b2n|b41|b44)$/, /justru|Bilangan negatif terbalik|tanpa memperhatikan tanda|lebih kecil dari nol|semua bilangan negatif|lebih kanan lebih besar|lebih ke kanan/]),
  p('minus', 'Jebakan Tanda Minus', 'bilangan', 'Jebakan ini menghapus atau membalik tanda minus saat kamu sibuk menghitung angkanya.', 'Tentukan tandanya dulu, baru angkanya. Beri kurung pada bilangan negatif supaya tidak lepas.',
    'kehilangan atau membalik tanda negatif', 'Main lift: lantai 2 turun 5 lantai, sampai di mana? Tulis kalimat hitungnya setiap kali.',
    [/^b6n$/, /tandanya terbalik|Tandanya terbalik|^Tanda dan cara|Faktor negatifnya|bergerak ke (arah|kiri)|menambah lawannya|^Bisa\. Cukup/], [/^(b2n|b41|b42|b43|b44|b45|b48|b4o)$/, /[Tt]anda|negatif|positif/], [/^(a4\w|a5\w|a6\w)$/, /^(Periksa|Perhatikan) (lagi )?tanda|^Tandanya|^Tanda \S+ (×|terbalik)|terbalik\. Ganti|Kuadrat bilangan negatif|hasilnya positif|Tanda di depan suku|Tanda konstantanya|Tanda di depan konstanta|tanda (positif|yang benar)|lengkap dengan tandanya/], [/^d42$/, /Tanda negatif/], [/^b63$/, /Mengurangi bilangan negatif/]),
  p('kuadrat', 'Jebakan Pangkat Jadi Kali', 'bilangan', 'Jebakan ini mengubah 4² menjadi 4 × 2.', '4² dibaca "4 dikali 4". Pangkat menghitung berapa kali bilangannya dipakai.',
    'menghitung pangkat sebagai perkalian, misalnya 4² = 8', 'Gambar persegi 3 × 3 dan 5 × 5 di kertas berpetak. Tulis 3² dan 5² di sampingnya.',
    [/^a6u$/, /bukan (dengan )?dibagi [23]|bukan dikali [23]|^Pangkatnya malah/], [/^b5t$/, /^Pangkat \d bukan|Nilainya malah|juga dipangkatkan/], [/^(b3p|b45)$/, /Pangkat (\S+ )?(bukan|artinya)|Akar bukan|^Itu (kuadrat|pangkat tiga)|Itu bukan akarnya/], [/^a2k$/, /belum tepat\. Bilangan persegi/], [/^(a3n|a41|a43|a54|a6g|a6k|b52|b63|b62|b61|b64|a65|u32|a5f)$/, /bukan 2 × |bukan n × 2|dikali sendiri|bukan sisi × 2|bukan dikali 2|Akar kuadrat bukan|bukan 7²/]),
  p('pangkat', 'Jebakan Aturan Pangkat', 'bilangan', 'Jebakan ini menukar aturan pangkat: dikali padahal dijumlah, atau dibagi padahal dikurangi.', 'Kalau lupa, tulis panjangnya: 2³ × 2² = (2×2×2) × (2×2), jadi 2⁵.',
    'menukar aturan pangkat saat mengali dan membagi', 'Tulis panjang 3² × 3⁴ dan 3⁵ : 3². Hitung banyak angka 3 yang tersisa.',
    [/^(b51|b52|b63|b65)$/, /[Pp]angkat(nya)? (10 )?(dijumlah|dikurangi|dikali|tidak dijumlah)|pangkatnya (dijumlah|dikurangi|dikali)|Bilangan pokoknya|[Pp]angkat nol|Pangkat kedua suku|[Pp]angkat negatif|Tanda negatif ada di pangkat|kebalikannya|Angka depannya (dikali|dibagi), bukan|Koefisiennya dikali|Tidak ada angka|Pangkat 10-nya berbeda|menjadi negatif|bandingkan pangkat 10|Bandingkan pangkat 10/]),
  p('taksir', 'Jebakan Tebak Akar', 'bilangan', 'Jebakan ini menawarkan akar yang terlalu jauh.', 'Kuadratkan tebakanmu. Kalau hasilnya kelebihan, turunkan. Kalau kurang, naikkan.',
    'menebak nilai akar tanpa memeriksanya dengan kuadrat', 'Tebak akar 50 di antara bilangan bulat berapa, lalu periksa bersama dengan mengalikan.',
    [/^(b64|b45)$/, /[Kk]uadrat|akar|kurang dari|lebih dari|lebih jauh/]),
  p('akar', 'Jebakan Tanda Akar', 'bilangan', 'Jebakan ini menjumlahkan bilangan di bawah dua tanda akar.', 'Periksa dengan mengkuadratkan jawabanmu. Akar hanya boleh dijumlah kalau bilangan di bawahnya sama.',
    'keliru mengolah bentuk akar', 'Hitung √9 + √16 dan √25 bersama. Tanyakan mengapa hasilnya berbeda.',
    [/^a6u$/, /^Akar dari|^Sendirikan √x/], [/^(b61|b62)$/, /akar/]),
  // ---------- Pola dan aljabar ----------
  p('pola', 'Jebakan Aturan Pola', 'aljabar', 'Jebakan ini memberi aturan yang cocok untuk dua bilangan pertama saja.', 'Tulis selisih setiap pasangan. Uji aturanmu sampai suku ketiga sebelum percaya.',
    'memakai aturan pola yang baru cocok di awal', 'Buat pola dengan sendok dan garpu atau bilangan. Anak menyebutkan aturannya, lalu giliran anak yang membuat.',
    [/^(bonus|b26|a2|a23|a24|a2k|a32|a3n|a4n|a6k)$/, /bukan satu-satu|setiap langkah, bukan|bagian yang berulang|bagi polanya|bukan 1\.|lebih dari 1|[Pp]olanya bukan|Pola ini memakai|hanya cocok|hasilnya tidak sama|Aturannya bukan|[Ss]elisih(nya)? |Tambahannya|Barisannya|Nomor sukunya|langkah, bukan|[Ss]uku pertama|bertambah \S+ setiap/], [/^(a1|a2)$/, /bukan gilirannya|polanya|mulai berulang/]),
  p('huruf', 'Jebakan Huruf dan Angka', 'aljabar', 'Jebakan ini membaca 5x sebagai 5 + x, atau menempelkan angkanya.', 'Angka yang menempel pada huruf selalu berarti dikali: 5x = 5 × x.',
    'membaca 5x sebagai 5 ditambah x, atau menyambung angkanya', 'Pakai kata sandi: "3p, p = harga pensil". Hitung harga 3 pensil dan tulis kalimatnya.',
    [/^(a3n|a41|a43|a4n|a52|a5m)$/, /dikali (x|nomor suku), bukan|berarti \S+ × \S+(, bukan \S+ \+|\.$)|berarti perkalian|harus dikali|Koefisien \S+ adalah|Konstanta adalah|bukan perkalian|bukan hanya/]),
  p('sejenis', 'Jebakan Suku Tak Sejenis', 'aljabar', 'Jebakan ini menggabungkan 3x + 5 menjadi 8x.', 'Hanya suku dengan huruf yang sama boleh digabung. 3 apel dan 5 rupiah tidak bisa jadi 8 apel.',
    'menggabungkan suku yang tidak sejenis, misalnya 3x + 5 = 8x', 'Kelompokkan barang di dapur: 3 sendok dan 2 piring ditambah 1 sendok. Tulis dengan huruf s dan p.',
    [/^(a42|a61|a6p)$/, /bukan suku sejenis|menjadi satu suku/], [/^a65$/, /adalah jumlah kedua bilangan/]),
  p('kurung', 'Jebakan Kurung', 'aljabar', 'Jebakan ini mengalikan suku pertama saja dan melewatkan suku yang lain.', 'Gambar panah dari luar kurung ke setiap suku di dalamnya. Banyak panah sama dengan banyak suku.',
    'hanya mengalikan sebagian suku di dalam kurung', 'Belanja paket: 3 × (2 roti + 1 susu). Anak menyebutkan isi seluruhnya, lalu menulisnya sebagai 3(2r + s).',
    [/^a6u$/, /^Tanpa kurung|di dalam kurung/], [/^a5p$/, /^Kurungnya/], [/^a42$/, /kurung/], [/^a42$/, /dikalikan, bukan/], [/^a5f$/, /juga harus dikali|Setiap suku|Kedua suku harus|Jabarkan lagi|faktor persekutuan\. Keluarkan|difaktorkan lagi/], [/^(a61|a6p)$/, /Semua suku|Kedua suku|Kedua ruas/], [/^a65$/, /[Ss]uku tengah|Kuadrat dari jumlah|Konstantanya|hasil kalinya/]),
  p('kebalikan', 'Jebakan Kebalikan', 'aljabar', 'Jebakan ini memakai operasi yang sama, padahal kamu perlu membatalkannya.', 'Untuk membatalkan + pakai −, untuk membatalkan × pakai :. Lalu masukkan jawabanmu ke soal.',
    'tidak memakai operasi kebalikan saat mencari bilangan yang belum diketahui', 'Tebak bilanganku: "kukali 3 lalu kutambah 4, hasilnya 19". Anak mundur dari hasilnya.',
    [/^a6u$/, /[Kk]ebalikan|dulu, baru|dulu, karena|malah menjadi|^Terbalik|Batalkan pembagiannya/], [/^a5p$/, /dipindahkan|^Suku x/], [/^(a31|a3n)$/, /Kebalikan|lebih (kecil|besar) dari|Kalikan\.|Kotak/], [/^(a44|a45)$/, /[Kk]ebalikan|Pindahkan|bukan (dikali|kalikan|ditambahkan)|dulu, baru|Itu hasil baginya/], [/^(a4f|g5v)$/, /mundur|terbalik\. Ikuti|langkah terakhir/], [/^(a52|a61|a62)$/, /memindahkan|berpindah ruas|Pindahkan|sudah di ruas/]),
  p('balik', 'Jebakan Balik Tanda', 'aljabar', 'Jebakan ini lupa membalik tanda, atau membaliknya saat tidak perlu.', 'Tanda pertidaksamaan dibalik hanya saat dikali atau dibagi bilangan negatif. Uji dengan satu nilai x.',
    'keliru membalik tanda pertidaksamaan atau mengubah ≥ menjadi >', 'Tulis "tinggi minimal 120 cm" dan "umur di bawah 12" sebagai pertidaksamaan. Cari contoh lain di rumah.',
    [/^a55$/, /dibalik|tidak boleh berubah|Bulatannya|arah panahnya|itu tidak [<>≤≥]|tidak memenuhi/]),
  p('gradien', 'Jebakan Miring dan Potong', 'aljabar', 'Jebakan ini menukar kemiringan garis dengan titik potongnya.', 'Di y = mx + c, m menempel pada x (kemiringan) dan c berdiri sendiri (titik potong sumbu y).',
    'menukar gradien dengan titik potong sumbu y', 'Ongkos ojek: Rp5.000 di awal, lalu Rp2.000 per km. Tanyakan angka mana yang ikut berubah.',
    [/^(a52|a53|a5m|a61|a63)$/, /suku tetapnya tertukar|konstantanya tertukar|potongnya tertukar|bukan gradien|perubahan y|[Gg]radien|sumbu [xy]|dikali x|hanya sekali|sebagai suku tetap|Itu kebalikannya|Kemiringan|kemiringan|Biaya awal|setiap galon/]),
  p('fungsi', 'Jebakan Asal dan Hasil', 'aljabar', 'Jebakan ini menukar daerah asal dengan daerah hasil, atau masukan dengan keluaran.', 'Panah berangkat dari daerah asal dan mendarat di daerah hasil. x masuk, f(x) keluar.',
    'menukar daerah asal, daerah kawan, dan daerah hasil fungsi', 'Buat tabel "siapa suka apa" di keluarga. Tunjukkan asal, kawan, dan hasilnya.',
    [/^a51$/, /daerah|Panah|panah|(x, f\(x\))/], [/^a52$/, /masukannya/]),
  p('duasyarat', 'Jebakan Dua Syarat', 'aljabar', 'Jebakan ini memberi jawaban yang cocok untuk satu persamaan saja.', 'Masukkan jawabanmu ke kedua persamaan. Kalau salah satunya tidak cocok, jebakan sedang bekerja.',
    'memberi jawaban yang hanya memenuhi satu dari dua syarat', 'Teka-teki kandang: 5 hewan, 14 kaki, ayam dan kambing. Periksa jumlah hewan dan jumlah kakinya.',
    [/^b3h$/, /selalu genap|habis dibagi 3 tetapi/], [/^b2h$/, /^Memang habis dibagi/], [/^(a62|a63)$/, /kedua persamaan|persamaan kedua|tidak hilang|berimpit|kelipatan/], [/^a64$/, /kedua (informasi|belanjaan)|[Bb]elum tentu sama|dibagi rata|tidak sama besar|jumlah (uangnya|rodanya)|Tidak semua/]),
  // ---------- Perbandingan ----------
  p('bagiansemua', 'Jebakan Bagian dan Semua', 'data', 'Jebakan ini membandingkan dengan bagian yang lain, bukan dengan semuanya.', 'Tanya: pembandingnya semua, atau hanya sisanya? Hitung dulu jumlah semuanya.',
    'menukar perbandingan "bagian dengan bagian" dan "bagian dengan semua"', 'Ambil 3 sendok dan 5 garpu. Tanyakan rasio sendok dengan garpu, lalu bagian sendok dari semua alat.',
    [/^g6r$/, /seluruh AB/], [/^b5r$/, /^Itu (jumlah|bagian|nilai satu)|dibagi rata|bukan satu bagian|ikut dihitung/], [/^b3s$/, /^Itu (sisanya|persen yang lainnya)/], [/^(a33|b46)$/, /dibanding semua|jumlah bagian|semuanya\.$|dibagi \S+ bagian|sama rata/], [/^(d45|d4e|d54|g52)$/, /Pembandingnya|dibanding semua|bukan dibanding|seluruh lemparan|\(seluruh sisi\)|bukan AB : DB/]),
  p('tambahkali', 'Jebakan Ditambah, Bukan Dikali', 'aljabar', 'Jebakan ini menambah selisih yang sama, padahal ukurannya harus dikali.', 'Tanya "berapa kali lipat?", bukan "berapa selisihnya?".',
    'memakai selisih, bukan kelipatan, pada soal perbandingan, resep, dan skala', 'Masak bersama: resep untuk 2 orang diubah untuk 6 orang. Semua bahan dikali 3.',
    [/^b5r$/, /disederhanakan dengan membagi/], [/^b2q$/, /Dikalikan, bukan dijumlahkan/], [/^(a33|a34|b46|b56|u55|g4d|g51|g52|g65|d4e|d51|u5m)$/, /selisih|bukan (ditambah|dikurangi|penjumlahan|mengurangi|menambah|pengurangan)|dengan membagi, bukan|tidak bertambah|dikali, bukan|perkalian|dengan dikali|berbanding senilai/]),
  p('senilaibalik', 'Jebakan Berbalik Nilai', 'bilangan', 'Jebakan ini memakai perbandingan biasa, padahal arahnya berlawanan.', 'Bayangkan satu nilai dibuat dua kali lipat. Yang lain ikut naik, atau justru jadi setengah?',
    'menukar perbandingan senilai dengan berbalik nilai', 'Bahas: 2 orang mengecat pagar selama 6 jam. Kalau 4 orang, lebih cepat atau lebih lama?',
    [/^b56$/, /./]),
  // ---------- Pengukuran ----------
  p('titiknol', 'Jebakan Titik Nol', 'ukur', 'Jebakan ini tidak memulai pengukuran dari 0.', 'Lihat ujung awalnya dulu. Kalau tidak di 0, hitung jaraknya dari awal sampai akhir.',
    'membaca angka ujung tanpa memeriksa titik awalnya', 'Ukur pensil mulai dari angka 3 di penggaris. Tanyakan panjang sebenarnya.',
    [/^u1$/, /tidak mulai dari tempat/], [/^u21$/, /tidak dimulai dari 0|jarak antar garis|Kedua angka ujung/], [/^u35$/, /skala yang salah/]),
  p('jam', 'Jebakan 60 Menit', 'ukur', 'Jebakan ini menghitung seolah 1 jam berisi 100 menit, atau menukar jarum jam.', '1 jam = 60 menit. Hitung maju ke jam bulat dulu, baru lanjutkan sisanya.',
    'menghitung waktu seolah 1 jam 100 menit, atau menukar jarum jam dan menit', 'Tanyakan tiga kali hari ini: "Sekarang jam berapa? 45 menit lagi jam berapa?"',
    [/^u3z$/, /60 menit|bukan menit|Bagi dulu dengan 60/], [/^(uj|u2j|u34)$/, /[Jj]arum|60 menit|bukan 100|ditambah 12|kurangi 12|angka jam|diubah ke menit|dikurangkan terpisah/]),
  p('satuan', 'Jebakan Satuan', 'ukur', 'Jebakan ini mencampur satuan yang berbeda.', 'Samakan satuannya dulu, tulis di samping angkanya, baru hitung.',
    'menghitung tanpa menyamakan satuan, misalnya meter dengan sentimeter', 'Ukur meja dalam cm, lalu tulis dalam m. Lakukan juga untuk berat beras: gram dan kilogram.',
    [/^u3v$/, /1 liter|1 cm³|cm³, bukan/], [/^u2m$/, /1 liter = 1\.000 ml|harus diubah dulu|angka mililiternya/], [/^(u4|u22|u23|b46|b47|u45|u42|u5m|u6s)$/, /[Ss]atuan|= 1\.?000|= 100|sama dengan 1|menjadi 1 meter|langsung disambung|tidak bisa langsung dijumlahkan|dalam (cm|m²)|awalan|Awalan|bukan (10|100) (cm|m²)|nol|faktornya dikuadratkan|\d (mil|km)|km ke cm|[Bb]agi juga|[Kk]alikan juga/], [/^(u21|u23)$/, /terlalu (panjang|pendek|berat|ringan)|baca angka besar/i]),
  p('tersembunyi', 'Jebakan Kubus Tersembunyi', 'ukur', 'Jebakan ini hanya memperlihatkan kubus yang di depan.', 'Hitung per lapisan: panjang × lebar, lalu kalikan banyak lapisannya.',
    'hanya menghitung bagian bangun ruang yang terlihat di gambar', 'Susun kotak korek atau balok 2 × 3 × 2. Tebak banyaknya dari depan, lalu hitung.',
    [/^(u25|g31|g34|u4v)$/, /tidak terlihat|di belakang|tersembunyi|yang terlihat|satu lapisan|Tidak semua tumpukan|tidak sama tinggi/]),
  p('kelilingluas', 'Jebakan Keliling dan Luas', 'ukur', 'Jebakan ini menukar pinggir dengan isinya.', 'Keliling: berjalan di tepi, jadi dijumlah. Luas: menutup lantainya, jadi dikali.',
    'menukar keliling dengan luas', 'Ukur satu ubin atau meja. Anak berjalan dengan jari di tepinya (keliling), lalu menutupnya dengan kertas (luas).',
    [/^b4d$/, /^Itu kelilingnya/], [/^(u24|u25|u31|u32|u33|u42|u45|u51|u53|u61|u62|g53)$/, /Itu (luasnya|kelilingnya)|bukan luas\. Luas|sekeliling tepinya|Panjang dan lebar dijumlahkan|Luas dikalikan|Keliling (bukan|dijumlahkan)|bukan (luasnya|keliling)|tepi lantai|sisi dari keliling|Luas persegi panjang =|bukan kelilingnya|Itu luas juringnya|Itu panjang busurnya|dari menjumlahkan|tidak didapat dengan menjumlahkan/], [/^u55$/, /Keliling/]),
  p('sisiterlewat', 'Jebakan Sisi Terlewat', 'ukur', 'Jebakan ini menyembunyikan sisi, supaya ada yang terlewat atau ikut terhitung padahal tertutup.', 'Mulai dari satu sudut, beri tanda, lalu berkeliling sampai kembali ke tanda itu.',
    'keliru memilih sisi mana saja yang ikut dihitung pada keliling atau permukaan', 'Gambar bangun L. Anak menandai setiap sisi yang sudah dihitung dengan warna.',
    [/^u31$/, /punya (empat|\S+) sisi, bukan|dua sisi|kurang satu sisi|sisi yang belum|Lebarnya/], [/^u33$/, /sisi/i], [/^u6g$/, /Sisi lurusnya|ujungnya|tepi luarnya/], [/^(u4s|u51|u53|u62|u63|u64|u65)$/, /punya (6 sisi|dua)|pasangan yang sama|tidak semuanya sama|belum dihitung|Itu baru|juga membentuk|ada empat|tidak termasuk permukaan|tidak ikut dihitung/]),
  p('setengah', 'Jebakan Setengah dan Sepertiga', 'ukur', 'Jebakan ini lupa membagi 2 pada segitiga, atau membagi 3 pada limas dan kerucut.', 'Segitiga setengah persegi panjang. Limas dan kerucut sepertiga prisma dan tabung.',
    'lupa faktor setengah atau sepertiga pada rumus luas dan volume', 'Gunting kertas persegi panjang secara miring. Tunjukkan bahwa dua segitiganya sama besar.',
    [/^u5t$/, /dibagi 2|dikali 2|Kelipatan dua/], [/^(u32|u33|u51|u52)$/, /dibagi 2|setengahnya|½|rumus segitiga|Bagi 2 saja/], [/^(u52|u54|u62|u63|u64|u65)$/, /sepertiga|1\/3|[Dd]ibagi 3|4\/3|2\/3|1 banding|setengah × alas|untuk tabung|tidak dibagi 2|dikali 3|Dibagi 3|setengah dari 4|bola penuh|setengah bola/], [/^u6g$/, /setengah lingkaran|Setengah lingkaran/i]),
  p('luasvolume', 'Jebakan Permukaan dan Isi', 'ukur', 'Jebakan ini menukar kulit bangun ruang dengan isinya.', 'Permukaan: kertas untuk membungkusnya (satuan persegi). Volume: air untuk mengisinya (satuan kubik).',
    'menukar luas permukaan dengan volume', 'Ambil kotak susu. Tanyakan: berapa kertas untuk membungkus, dan berapa susu di dalamnya?',
    [/^(u4v|u4s|u51|u52|u53|u54|u55|u62|u63|u64|u65)$/, /^Itu (volumenya|luas (permukaannya|selimut|sisi tegak|alasnya))|untuk (volume|luas)|ukuran|Volume (=|tidak hanya)|Luas tidak hanya|bukan volume dibagi/]),
  p('jarijari', 'Jebakan Jari-Jari', 'ukur', 'Jebakan ini menukar jari-jari dengan diameter, atau menyembunyikan π.', 'Tulis r = … dulu sebelum memakai rumus. Diameter dua kali jari-jari.',
    'menukar jari-jari dengan diameter, atau keliru memakai π', 'Ukur diameter piring, lalu kelilingnya dengan tali. Bagi keliling dengan diameter: hasilnya sekitar 3,14.',
    [/^u41$/, /jari-jari|[Dd]iameter|sudah diketahui/], [/^g6j$/, /garis tengah(\.| lingkarannya)/], [/^g3l$/, /jari-jari|[Dd]iameter/], [/^(u41|u42|u53|u54|u61|u62|u63|u64|u65|u6g|g66)$/, /[Jj]ari-jari|[Dd]iameter|π|r × r|setengah kelilingnya/]),
  // ---------- Geometri ----------
  p('jenissudut', 'Jebakan Jenis Sudut', 'geo', 'Jebakan ini memberi nama yang salah pada sudut.', 'Bandingkan dengan pojok buku. Lebih sempit: lancip. Lebih lebar: tumpul. Tepat: siku-siku.',
    'keliru menamai jenis sudut atau pasangan sudut', 'Cari 5 sudut di ruangan, misalnya pintu yang terbuka. Bandingkan dengan pojok buku.',
    [/^u35$/, /pojok/], [/^gp$/, /[Pp]ojok/], [/^u44$/, /^(Sehadap|Dalam|Luar|Bertolak)|sama besar/]),
  p('sudut', 'Jebakan 180 dan 360', 'geo', 'Jebakan ini menukar jumlah sudut 180° dengan 360°.', 'Garis lurus dan segitiga: 180°. Satu putaran dan segi empat: 360°. Gambar dulu sudutnya.',
    'menukar 180° dan 360° saat mencari sudut', 'Robek ketiga sudut segitiga kertas, lalu susun berdampingan. Hasilnya garis lurus, 180°.',
    [/^(g6s|g6j)$/, /bukan 180/], [/^g5j$/, /180°|siku-siku/], [/^(u35|u3t|u43|u44|g41|g42|g52|g54|g66|g6l|d52|u61|g5b)$/, /^(?!Hitung lagi|Sederhanakan).*(180|360|berpelurus|siku-siku|bukan 90|[Ss]udut (dalam|luar)nya|sudut dalam)/], [/^(g41|g42)$/, /segitiga/]),
  p('rusuk', 'Jebakan Sisi, Rusuk, Titik', 'geo', 'Jebakan ini menukar sisi, rusuk, dan titik sudut.', 'Sisi itu bidang yang bisa ditempel stiker. Rusuk itu garis pertemuan. Titik sudut itu ujungnya.',
    'menukar sisi, rusuk, dan titik sudut bangun ruang', 'Pegang kotak sepatu. Hitung sisi, rusuk, dan titik sudutnya sambil menyentuhnya.',
    [/^(g34|u5e)$/, /rusuk|sisi|titik sudut/], [/^(g2j|g66)$/, /punya|terdiri atas|jaring-jaring|bertumpuk/]),
  p('ciri', 'Jebakan Mirip Bangun', 'geo', 'Jebakan ini memakai bangun yang mirip untuk mengecohmu.', 'Jangan percaya sekilas. Hitung sisinya, lalu periksa sisi yang sama panjang dan sudut sikunya.',
    'mengenali bangun dari kesannya, belum dari cirinya', 'Cari benda di rumah berbentuk persegi, persegi panjang, dan trapesium. Anak menyebutkan cirinya.',
    [/^u41$/, /./], [/^g6j$/, /[Uu]jungnya|keenam titiknya|hanya tiga|menghasilkan segi enam|menjadi empat, bukan|jadi banyaknya|menjadi dua belas/], [/^g4b$/, /lebih tepat|^(Persegi|Belah|Jajar|Trapesium)/], [/^(g1|g2|g21|g22|g23|g24)$/, /sisi|pipih|sudut|bulat|alas|garis|Titik awal/], [/^g3$/, /bentuk/]),
  p('kirikanan', 'Jebakan Kiri Kanan', 'geo', 'Jebakan ini membalik arah.', 'Tunjuk arahnya dengan tangan sebelum menjawab. Untuk arah angin, mulai dari utara.',
    'membalik arah kiri dan kanan, atau arah mata angin', 'Main navigator: anak memberi petunjuk arah dari kamar ke dapur, dan Anda mengikutinya persis.',
    [/^g4$/, /sebelah/], [/^g33$/, /Arahnya terbalik/], [/^g5b$/, /./]),
  p('koordinat', 'Jebakan Tukar Koordinat', 'geo', 'Jebakan ini menukar angka mendatar dengan angka tegak.', 'Jalan dulu, baru naik tangga: angka pertama ke samping, angka kedua ke atas atau ke bawah.',
    'menukar urutan atau tanda koordinat x dan y', 'Gambar peta harta berpetak. Bergantian menyebutkan letak harta dengan dua angka.',
    [/^g6r$/, /^Bilangan pertama untuk/], [/^g2k$/, /terbalik|mengubah angka/], [/^g33$/, /Huruf/], [/^(g3k|g43)$/, /./], [/^(a62|a63|g5v|g63|g64)$/, /tertukar|urutan x|Komponen|komponen|di kanan atau di kiri/], [/^g3t$/, /mendatar dan tegaknya/]),
  p('tampak', 'Jebakan Sudut Pandang', 'geo', 'Jebakan ini memperlihatkan bangun dari arah yang lain.', 'Bayangkan matamu tepat di arah yang diminta: depan, atas, atau samping. Yang terhalang tidak terlihat.',
    'menukar tampak depan, atas, dan samping', 'Susun 5 kotak kecil. Foto dari depan, atas, dan samping, lalu anak menebak setiap fotonya.',
    [/^g32$/, /tampak|Ada bagian yang hilang/]),
  p('cermin', 'Jebakan Cermin dan Putar', 'geo', 'Jebakan ini menukar pencerminan, putaran, dan geseran.', 'Cermin: jarak ke garis cermin sama, arahnya terbalik. Putar: semua titik mengelilingi pusat. Geser: arah hadapnya tetap.',
    'menukar pencerminan, putaran, dan geseran', 'Pakai cermin kecil dan huruf seperti F atau R. Tebak bayangannya sebelum dilihat.',
    [/^g6s$/, /saling mencerminkan|sama besar\.$|bidang diagonalnya|kembar\.$/], [/^g2s$/, /bertumpuk|dari arah lain|Garisnya tidak di tengah|garis lipat yang pas/], [/^gs$/, /dilipat/], [/^g32$/, /tercermin/], [/^g44$/, /simetri|putar/], [/^(g3t|g4r|g64|g65|g6t)$/, /putar|[Cc]ermin|digeser|[Dd]ibalik|terbalik|bayangan|searah|langkah pertama|menukar x|Langkah pertama/]),
  p('pasangan', 'Jebakan Pasangan Sisi', 'geo', 'Jebakan ini memasangkan sisi yang tidak bersesuaian.', 'Tulis urutan hurufnya bertumpuk, atau warnai sisi yang berpasangan dengan warna yang sama.',
    'memasangkan sisi atau sudut yang tidak bersesuaian', 'Gunting dua segitiga sama persis, putar salah satunya. Anak menunjukkan sisi yang berpasangan.',
    [/^(g44|g51|g52|g53)$/, /bersesuaian|Perbandingannya|Pasangkan|diapit|Itu sisi yang lain|besar ke yang kecil/]),
  p('miring', 'Jebakan Sisi Miring', 'geo', 'Jebakan ini menjumlahkan panjang sisinya langsung, bukan kuadratnya.', 'Kuadratkan, jumlahkan atau kurangkan, lalu akarkan. Sisi miring harus jadi yang terpanjang.',
    'memakai teorema Pythagoras tanpa mengkuadratkan, atau salah menentukan sisi miring', 'Ukur lebar dan tinggi pintu. Hitung diagonalnya, lalu ukur dengan tali.',
    [/^(g61|g62|g63|u63|u62)$/, /[Ss]isi miring|panjang sisi|Pythagoras|[Kk]uadratkan dulu|garis petak|jarak yang ditempuh|pasti (kurang|lebih)|sisi terpanjang|dijumlahkan\.$|kuadrat selisihnya|dijumlah biasa|jumlah kedua sisi/]),
  // ---------- Data dan peluang ----------
  p('skala', 'Jebakan Skala Diagram', 'data', 'Jebakan ini menyuruhmu menghitung kotak atau gambarnya satu-satu.', 'Baca dulu kuncinya: satu gambar atau satu garis bernilai berapa?',
    'membaca diagram tanpa memperhatikan skala atau kuncinya', 'Cari diagram di berita. Tanyakan: satu garis bernilai berapa, dan apakah sumbunya mulai dari 0?',
    [/^d3g$/, /^(Kelebihan|Kurang) (satu|dua) garis|Itu banyak garisnya/], [/^u2m$/, /nilai satu garis|bukan 1 ml/], [/^b22$/, /Setiap garis/], [/^d2$/, /bernilai 5/], [/^d22$/, /berarti|dikali|mewakili/], [/^(d32|d43|d65)$/, /Setiap garis|kotak|skala|garis tepat|dasarnya|sumbu|antargaris|tinggi gambarnya/]),
  p('baris', 'Jebakan Salah Baris', 'data', 'Jebakan ini menggeser matamu ke baris atau kategori sebelahnya.', 'Letakkan jari atau penggaris di bawah baris yang ditanya sebelum membaca angkanya.',
    'membaca baris, kolom, atau kategori yang salah', 'Pakai jadwal atau struk belanja. Tanyakan satu informasi, anak menunjuk barisnya.',
    [/^d3g$/, /Telusuri lurus ke atas/], [/^(d1|d2|d3|d21|d23|d32|d43|d52|g33|b46|d2d|d24)$/, /^Itu (untuk|baris|turus baris|letak|kelas|kolom)|^Itu banyak (siswa|benda|segi|persegi|lingkaran|bintang)|sudut juring|jumlah semuanya|kedua kelas|meleset|Itu bagian [A-Z]|tidak sama dengan (data|tinggi)/]),
  p('mean', 'Jebakan Rata-Rata, Median, Modus', 'data', 'Jebakan ini menukar rata-rata, median, modus, dan jangkauan.', 'Rata-rata: dibagi rata. Median: di tengah setelah diurutkan. Modus: paling sering. Jangkauan: terbesar dikurangi terkecil.',
    'menukar rata-rata, median, modus, dan jangkauan', 'Catat ukuran sepatu sekeluarga. Cari mediannya, modusnya, dan jangkauannya.',
    [/^(d3m|d42|d53|d5b|d62|d63|d61)$/, /[Mm]edian|[Mm]odus|[Jj]angkauan|Itu rata-rata \(|rata-ratanya\. Median|[Uu]rutkan|terkecil|terendah|nilai tengah/]),
  p('frekuensi', 'Jebakan Tabel Frekuensi', 'data', 'Jebakan ini lupa bahwa setiap nilai muncul beberapa kali.', 'Kalikan setiap nilai dengan frekuensinya. Banyak data adalah jumlah semua frekuensi.',
    'melupakan frekuensi saat menghitung dari tabel', 'Lempar dadu 20 kali, catat turusnya, lalu hitung rata-ratanya bersama.',
    [/^(d31|d42|d63)$/, /[Ff]rekuensi|banyak jenis|muncul beberapa|jumlah semua nilai|jumlah nilainya|titik tengah|banyak (nilai|kolom)/], [/^d2$/, /banyak jenis/], [/^d2d$/, /./], [/^(d42|d61|d3m|d53)$/, /jumlah|Jumlah|banyak data|Sekarang ada|tersisa|nilai lamamu|hanya satu dari/]),
  p('dandan', 'Jebakan Dan, Atau', 'data', 'Jebakan ini menjumlah peluang yang harus dikali, atau sebaliknya.', '"Dan" berarti keduanya terjadi: dikali. "Atau" pada kejadian yang tidak bersamaan: dijumlah.',
    'menukar kapan peluang dikali dan kapan dijumlah', 'Lempar koin dan dadu bersama. Daftar semua 12 hasilnya, lalu hitung yang cocok.',
    [/^d55$/, /dikali|"dan"|juga harus/], [/^d6b$/, /dikali|Untuk|berubah|disisihkan|tidak bisa dipilih|dikembalikan|tidak memengaruhi|tidak mengubah|bukan \S+ \+ \S+|satu kali pengambilan|saja\.$/], [/^d6l$/, /"atau"|Tambahkan|memenuhi keduanya/]),
  p('peluanglawan', 'Jebakan Bagian yang Lain', 'data', 'Jebakan ini memberimu bagian yang tidak ditanya.', 'Tulis dulu apa yang ditanya: yang terjadi, atau yang tidak terjadi? Keduanya berjumlah 1.',
    'menjawab bagian atau peluang kebalikannya', 'Kantong berisi 3 kancing merah dan 7 biru. Tanyakan peluang merah, lalu peluang bukan merah.',
    [/^b2q$/, /^Itu (sisanya|bagian yang lainnya)/], [/^(b27|b28|d3l|d31|d33|d44|d45|d4e|d4p|d51|d54|d55|d5k|d5b|d6b|d6l|d64|u61|b37)$/, /^(?!.*(teoretis|satu bagian|lebih dari)).*(tidak diwarnai|bagian sisanya|yang tidak|peluang tidak|Peluang tidak terjadi|sebaliknya|selain|yang lainnya|Itu (peluang|persen|sisanya|bagian)|harapan untuk|juga harus dikurangkan|untuk yang|berjumlah 1|= 1 −|warna (kuning|merah|biru|hijau)|bagian yang satunya|yang hasilnya kurang)/]),
  p('samamungkin', 'Jebakan Semua Sama Mungkin', 'data', 'Jebakan ini bilang semua hasil punya peluang yang sama.', 'Hitung banyak bagian atau kelerengnya. Yang lebih banyak lebih mungkin muncul.',
    'menganggap semua hasil sama mungkin, atau belum mendaftar semua hasilnya', 'Isi kantong dengan 6 kancing merah dan 2 putih. Tebak, lalu ambil 20 kali dan catat.',
    [/^(d2p|d34|d45|d4e|d54|d55|d5k|d6l|d64)$/, /sama mungkin|berbeda|Bandingkan banyak|tidak lebih banyak|tidak selalu|tidak sama besar|mata dadu yang cocok|cocok|teoretis|hasil|1 dibagi/]),
  p('pasti', 'Jebakan Pasti dan Mungkin', 'data', 'Jebakan ini memakai kata "pasti" untuk hal yang baru mungkin.', 'Cari satu contoh yang membuatnya tidak terjadi. Kalau ada, berarti belum pasti.',
    'menukar arti pasti, mungkin, dan mustahil', 'Bergantian menyebutkan kejadian besok pagi. Yang lain menjawab pasti, mungkin, atau mustahil.',
    [/^dp$/, /pasti|hanya (menunjukkan|menunjuk)|pola|acak/], [/^d2p$/, /berarti/], [/^d44$/, /berarti|lebih dari/], [/^d5k$/, /lebih dari/]),
  p('sampel', 'Jebakan Pilih Sampel', 'data', 'Jebakan ini hanya bertanya kepada kelompok yang mirip.', 'Tanya: apakah semua kelompok punya kesempatan ikut? Kalau tidak, hasilnya berat sebelah.',
    'menerima sampel yang terlalu kecil atau tidak mewakili', 'Ingin tahu lauk kesukaan sekeluarga besar: siapa saja yang harus ditanya supaya adil?',
    [/^(d41|d51)$/, /mewakili|terwakili|berat sebelah|terlalu (kecil|sedikit)|satu kelompok|sampelnya|populasinya|Yang diteliti|bukan kelompok|melakukan survei/]),
  p('jenisdata', 'Jebakan Jenis Diagram', 'data', 'Jebakan ini memilih jenis data atau diagram yang tidak cocok.', 'Tanya dulu datanya: dihitung, diukur, atau berupa nama? Baru pilih diagramnya.',
    'keliru memilih jenis data, jenis diagram, atau arah hubungan data', 'Sebutkan data di rumah, misalnya tinggi badan, warna baju, banyak adik. Anak menentukan jenisnya.',
    [/^d3g$/, /kelompok yang terpisah/], [/^d41$/, /Data|jawaban pasti/], [/^d43$/, /cocok untuk/], [/^d4p$/, /ubungan/]),
  // ---------- Lintas bidang ----------
  p('tengahjalan', 'Jebakan Berhenti di Tengah', 'bilangan', 'Jebakan ini menawarkan hasil sementara sebagai jawaban.', 'Baca lagi pertanyaannya setelah menghitung. Masih ada langkah yang belum dikerjakan?',
    'berhenti di hasil sementara, sebelum langkah terakhir', 'Minta anak menggarisbawahi pertanyaan soal cerita, lalu menjawabnya dengan kalimat lengkap.',
    [/^a6u$/, /Akarkan sekali lagi/], [/^g6r$/, /Tambahkan pada letak A|Lanjutkan langkah/], [/^g6s$/, /^Masih ada/], [/^u5t$/, /^Itu luas .* saja|belum dikalikan/], [/./, /^Itu (baru|kuadratnya|kuadrat sis|hanya|besar (diskon|pajak|perubahan)|bunganya|seluruh sisa|kelebihan|masih|harga (satu|1|\d+ (kali|tiket|buku|susu|pensil|roti|kg|gelas|mangkuk))|hasil dalam 1|1\/\S+ bagian|isi satu|jumlah(nya| kedua| dua| semua sudut| sudut| semua data)|ruas kanan|nilai −?\d*[a-z]+( \+ \d+)?\.|dua kali|\d+ kali|berapa kali|\d+ × \d+)|belum (dihitung|ditambahkan|dikurangi)|Bagi (lagi|juga)|[Aa]karkan dulu|Belum diakarkan|lalu akarkan|masih harus|Kurangkan (dari|pada)|Itu selisih(nya)?\. Ubah|Diskon|100%/]),
  p('pertanyaan', 'Jebakan Salah Tanya', 'bilangan', 'Jebakan ini menjawab pertanyaan lain yang tidak ditanyakan.', 'Garis bawahi kata yang ditanya: selisih, jumlah, yang paling kecil? Baru pilih angkanya.',
    'menjawab hal lain dari yang ditanyakan', 'Bacakan satu soal cerita. Sebelum menghitung, anak menceritakan ulang apa yang ditanya.',
    [/^g6r$/, /AP disebut lebih dulu/], [/^g6s$/, /^Itu (satu putaran|sudut dalam)/], [/^g6j$/, /^Itu (setengah |keliling|kelilingnya)/], [/^u3v$/, /^Itu volume air/], [/./, /[Yy]ang (ditanya|dicari)|Kita (hanya )?(mencari|menghitung|membaca)|[Ss]oal meminta|Baca lagi|^Itu (yang paling|nilai (ter|[A-Z])|justru|dari yang|banyak|untuk|harga|bilangan|suhu|umur|panjang|data|hasil (penj|pen|terbesar))|[Kk]ebalikannya\.$/]),
];
const PETA = new Map(POLA.map((x) => [x.id, x]));
export const infoPola = (id: string): Pola | undefined => PETA.get(id);

/** Alasan yang terlalu umum untuk menunjuk satu pola. */
const UMUM = /^Belum tepat\. Coba hitung sekali lagi|^Hampir! (Hitung lagi|Hitung sekali|Periksa jumlahnya|Jumlahkan)/;
const simpanan = new Map<string, string | null>();
/** Jenis jebakan di balik satu pengecoh, atau null bila alasannya terlalu umum untuk disimpulkan (misalnya "coba hitung sekali lagi"). */
export function polaDari(node: NodeId, why: string | null | undefined): string | null {
  if (!why || UMUM.test(why)) return null;
  const k = node + '|' + why;
  let id = simpanan.get(k);
  if (id === undefined) {
    id = POLA.find((x) => x.aturan.some(([n, w]) => n.test(node) && w.test(why)))?.id ?? null;
    if (simpanan.size > 3000) simpanan.clear();
    simpanan.set(k, id);
  }
  return id;
}
/** Semua jebakan yang ada di satu soal. */
export const jebakanSoal = (q: Soal): string[] => [...new Set(q.choices.map((c) => (c.v === q.answer ? null : polaDari(q.node, c.why))).filter((x): x is string => !!x))];

// ---------- Catatan per pemain ----------
/** Catatan satu jebakan. `w`: kesempatan terakhir, 1 bila tertipu dan 0 bila lolos. `t`: tanggal tertipu. `n`: level tempat tertipu, terbaru lebih dulu. */
export interface CatatanPola { w: string; t: string[]; n: NodeId[]; beres?: string; kali?: number }
const JENDELA = 10, MIN = 3, RASIO = 0.4;
const satu = (w: string) => w.split('1').length - 1;

/** Dicatat hanya dari jawaban pertama, sekali per soal. Lolos dari jebakan juga dicatat, supaya kesalahan lama memudar sendiri.
    Mengembalikan jebakan yang baru saja menjadi kasus. */
export function catatPola(S: State, q: Soal, i: number, tanggal = today()): string | null {
  const c = q.choices[i], kena = c && c.v !== q.answer ? polaDari(q.node, c.why) : null, benar = c?.v === q.answer;
  // Jawaban salah karena hal lain tidak membuktikan apa pun tentang jebakan ini, jadi hanya jawaban benar yang dihitung lolos.
  if (!kena && !benar) return null;
  const P = (S.pola ??= {});
  const sebelum = kena ? kasusAktif(S, kena) : false;
  for (const id of kena ? [kena] : jebakanSoal(q)) {
    const x = P[id];
    if (!kena && !x) continue; // Jebakan yang belum pernah berhasil tidak perlu disimpan.
    P[id] = {
      ...(x ?? { w: '', t: [], n: [] }), w: ((x?.w ?? '') + (kena ? '1' : '0')).slice(-JENDELA),
      ...(kena ? { t: [...(x?.t ?? []), tanggal].slice(-JENDELA), n: [q.node, ...(x?.n ?? []).filter((n) => n !== q.node)].slice(0, 6) } : {}),
    };
  }
  return kena && !sebelum && kasusAktif(S, kena) ? kena : null;
}
/** Sebuah pola baru disebut kasus setelah jebakan yang sama menipu minimal 3 kali, dan minimal 4 dari 10 kesempatan terakhirnya. */
export function kasusAktif(S: State, id: string): boolean {
  const w = S.pola?.[id]?.w ?? '', n = satu(w);
  return n >= MIN && n / w.length >= RASIO;
}
export interface Kasus { pola: Pola; kena: number; dari: number; nodes: NodeId[]; terakhir: string; muncul: boolean }
/** Kasus yang masih terbuka, yang paling sering menipu lebih dulu. */
export function daftarKasus(S: State): Kasus[] {
  return Object.keys(S.pola ?? {}).filter((id) => PETA.has(id) && kasusAktif(S, id)).map((id) => {
    const c = S.pola![id]!;
    return { pola: PETA.get(id)!, kena: satu(c.w), dari: c.w.length, nodes: c.n, terakhir: c.t.at(-1) ?? '', muncul: !!c.beres };
  }).sort((a, b) => b.kena / b.dari - a.kena / a.dari || b.kena - a.kena || (a.terakhir < b.terakhir ? 1 : -1));
}
/** Jebakan yang sudah ditangkap lewat latihan dan belum muncul lagi. */
export const tertangkap = (S: State): { pola: Pola; tanggal: string }[] =>
  Object.entries(S.pola ?? {}).filter(([id, c]) => c?.beres && PETA.has(id) && !kasusAktif(S, id)).map(([id, c]) => ({ pola: PETA.get(id)!, tanggal: c!.beres! })).sort((a, b) => (a.tanggal < b.tanggal ? 1 : -1));

// ---------- Latihan khusus ----------
const berisi = (q: Soal, id: string) => jebakanSoal(q).includes(id);
/** Level yang memuat jebakan ini: tempat anak tertipu lebih dulu, lalu level lain yang sudah terbuka supaya triknya terpakai di tempat baru. */
export function sumberPola(S: State, id: string, dari?: NodeId): NodeId[] {
  // Level yang sudah tercatat dicoba lebih lama: jebakannya pasti ada di sana, walau jarang muncul.
  const punya = (n: NodeId, coba = 25) => { for (let k = 0; k < coba; k++) if (berisi(E.soal(n), id)) return true; return false; };
  const utama = [...new Set([...(dari && E.NODE[dari] ? [dari] : []), ...(S.pola?.[id]?.n ?? [])])].filter((n) => punya(n, 600));
  const pulau = Math.max(1, ...utama.map((n) => E.ZONA_BY[E.NODE[n].zona].pulau));
  const lain = E.NODES.filter((n) => !utama.includes(n.id) && E.ZONA_BY[n.zona].pulau <= pulau && terbuka(S, n.id) && punya(n.id)).map((n) => n.id);
  return [...utama, ...lain.reverse()];
}
/** Satu soal yang pasti memuat jebakan `id`, atau null bila tidak ditemukan. */
export function soalPola(id: string, nodes: NodeId[], hindari: Set<string> = new Set()): Soal | null {
  let cadangan: Soal | null = null;
  for (const n of nodes) for (let k = 0; k < 600; k++) {
    const q = E.soal(n);
    if (!berisi(q, id)) continue;
    if (!hindari.has(tandaSoal(q))) return q;
    cadangan ??= q;
  }
  return cadangan;
}
export const tandaSoal = (q: Soal) => q.prompt + JSON.stringify(q.visual);
export const SOAL_LATIHAN = 5;
/** Lima soal: tiga dari level tempat anak tertipu, dua dari level lain bila ada. */
export function latihanPola(S: State, id: string, dari?: NodeId): Soal[] {
  const sumber = sumberPola(S, id, dari), utama = [...new Set([...(dari ? [dari] : []), ...(S.pola?.[id]?.n ?? [])])].filter((n) => sumber.includes(n)), lain = sumber.filter((n) => !utama.includes(n));
  const ada = new Set<string>(), out: Soal[] = [];
  for (let i = 0; i < SOAL_LATIHAN; i++) {
    const kolam = i >= 3 && lain.length ? lain.slice(i - 3).concat(lain, utama) : utama.length ? utama.slice(i % utama.length).concat(utama, lain) : lain;
    const q = soalPola(id, kolam, ada);
    if (q) { ada.add(tandaSoal(q)); out.push(q); }
  }
  return out;
}
/** Contoh bukti: satu soal beserta pilihan jebakannya. */
export function contohPola(S: State, id: string, dari?: NodeId): { q: Soal; jebak: Soal['choices'][number]; benar: Soal['choices'][number] } | null {
  const q = soalPola(id, sumberPola(S, id, dari));
  if (!q) return null;
  return { q, jebak: q.choices.find((c) => c.v !== q.answer && polaDari(q.node, c.why) === id)!, benar: q.choices.find((c) => c.v === q.answer)! };
}
/** Jebakan tertangkap bila minimal 4 dari 5 soal benar di percobaan pertama. Catatan lamanya dikosongkan supaya mulai bersih. */
export function selesaiLatihan(S: State, id: string, benar: number, dari: number): boolean {
  const tangkap = dari > 0 && benar / dari >= 0.8, c = S.pola?.[id];
  if (!c) return tangkap;
  if (tangkap) S.pola![id] = { ...c, w: '', beres: today(), kali: (c.kali ?? 0) + 1 };
  return tangkap;
}
/** Pemain lama: hasil uji awal yang tersimpan dibaca sekali supaya catatannya tidak mulai dari kosong. */
export function polaDariUji(S: State) {
  if (S.pola || !S.hasilUji?.catatan.length) return;
  S.pola = {};
  for (const c of S.hasilUji.catatan) catatPola(S, c.q, c.i, S.hasilUji.tanggal);
}
