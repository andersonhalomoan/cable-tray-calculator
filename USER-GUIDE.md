# User Guide - Cable Tray Section Calculator

Panduan ini mengikuti alur kerja aplikasi: **Cable Configuration → Cable Derating → Cable Tray Section**. Gunakan **Cable Data Sheet Library** untuk melihat data kabel atau menambahkan data baru melalui CSV.

> Aplikasi ini merupakan alat bantu desain awal. Hasil sangat bergantung pada standar, asumsi instalasi, dan data pabrikan yang dipilih. Verifikasi perhitungan terhadap standar dan datasheet terbaru oleh engineer yang kompeten sebelum digunakan untuk desain atau konstruksi.

## 1. Cable Configuration

Bagian ini mendefinisikan kabel dan arus desain untuk setiap circuit. Klik **1. Cable Configuration** pada menu di sisi kiri.

### Menambahkan circuit/kabel

1. Klik **+ Add cable**. Gunakan **Load example** hanya untuk mencoba aplikasi; contoh bukan data desain proyek. **Clear all** menghapus semua baris konfigurasi yang sedang tersimpan.
2. Isi **Tag** dengan referensi circuit yang mudah dikenali, misalnya `P-101` atau `MDB-L1`.
3. Pada **Datasheet (brand — product)**, pilih produk pabrikan bila tersedia. Pilihan **Item** akan menampilkan kombinasi kabel yang ada di library. Pemilihan produk dapat mengisi atau mengunci sebagian informasi seperti konstruksi, jumlah core, ukuran, konduktor, dan insulasi sesuai data library.
4. Jika data pabrikan yang sesuai tidak tersedia, pilih kabel generik/konfigurasi yang sesuai. Data OD generik hanya indikatif; ganti dengan OD dan data pabrikan yang benar sebelum mengevaluasi tray.
5. Atur field berikut:

| Field | Yang perlu dimasukkan |
| --- | --- |
| **Type** | `Multicore` untuk satu kabel berisi beberapa core; `Single core` untuk kabel satu-core terpisah. |
| **Formation** | Susunan kabel single-core yang sesuai, misalnya trefoil atau flat. Tidak berlaku untuk multicore. |
| **Cores / set** | Jumlah core pada kabel multicore, atau jumlah kabel single-core dalam satu set/circuit. Contoh 3 fasa + netral: 4 kabel per set. |
| **Size (mm²)** | Luas penampang konduktor per core/kabel sesuai datasheet. |
| **Cond. / Insulation** | Jenis konduktor dan insulasi sesuai kabel aktual. Periksa kelas temperatur pada datasheet. |
| **OD (mm)** | Diameter luar kabel. Diisi dari library bila tersedia; jika tidak, masukkan dari datasheet. Diperlukan untuk perhitungan susunan dan luas tray. |
| **Weight (kg/m)** | Berat per kabel dalam kg/m. Opsional untuk ukuran tray, tetapi diperlukan untuk pemeriksaan beban tray. |
| **Earth** | Pilih apakah protective earth berada di dalam kabel atau dipasang sebagai kabel terpisah. |
| **Runs** | Jumlah set/kabel paralel untuk circuit tersebut. Jangan memasukkan jumlah kabel single-core per set di sini jika sudah dimasukkan pada Cores / set. |
| **Ib (A)** | Arus desain total circuit dalam ampere. Gunakan nilai desain yang telah ditetapkan untuk circuit, bukan rating kabel. |

### Protective earth terpisah

1. Pada kolom **Earth**, pilih **Separate cable** bila protective earth dipasang sebagai kabel terpisah. Biarkan **None / in cable** bila earth tidak berupa kabel terpisah yang perlu dihitung dalam tray.
2. Isi ukuran earth, **OD (mm)**, berat **(kg/m)**, dan **qty/run**. OD dan berat dapat terisi otomatis dari produk/ukuran yang sama bila data tersedia; tetap cocokkan terhadap datasheet kabel earth yang benar.
3. Kabel earth terpisah ikut dihitung dalam lebar susunan, fill, gambar, dan berat tray. Earth tidak ditambahkan ke perhitungan kapasitas arus/derating circuit.

Konfigurasi dan hasil ringkasan diperbarui saat data dimasukkan. Periksa kembali jumlah **Runs**, Cores / set, OD, dan satuan sebelum melanjutkan.

## 2. Cable Derating

Klik **2. Cable Derating**. Bagian ini membandingkan arus desain dengan kapasitas hantar arus kabel setelah faktor koreksi.

### Mode Auto

1. Pilih **Auto**.
2. Pada **Iz0 / Cg source**, pilih:
   - **Standard tables** untuk basis rating yang dihitung/diisi berdasarkan pilihan standar.
   - **Cable datasheet (brand)** untuk menggunakan rating dan tabel koreksi produk library bila tersedia. Kabel tanpa data library masih dapat memerlukan input manual atau menggunakan fallback yang ditampilkan.
3. Pilih **Standard** atau **Fallback standard** yang berlaku bagi proyek: IEC 60364-5-52, BS 7671, AS/NZS 3008.1.1, atau NEC 2020 (NFPA 70).
4. Masukkan **Ambient air temperature (°C)** dan pastikan **Tray type** serta **Cable arrangement** sama dengan kondisi instalasi aktual.
5. Untuk mode grouping yang memakai jumlah tray, isi **Number of trays (vertical stack)**. Pada NEC, perhatikan pengaturan netral sebagai penghantar pembawa arus bila berlaku.
6. Isi **Additional factor Cx**. Gunakan `1` bila tidak ada faktor tambahan yang diterapkan; masukkan faktor lain hanya jika ada dasar desain, misalnya pengaruh radiasi matahari atau penutup tray.
7. Tinjau **Iz0 basis**, **Iz0**, **Ca**, **Cg**, **Cx**, **k total**, **Iz / run**, **Iz total**, **Ib / Iz**, dan **Status**. Arahkan kursor ke Ca/Cg bila ingin melihat sumber faktor yang dipakai.
8. Kolom Iz0 atau Cg yang menyediakan nilai otomatis dapat dioverride dengan memasukkan nilai. Override disimpan terpisah untuk mode/standar terkait; dokumentasikan alasan dan sumbernya.

### Mode Manual

1. Pilih **Manual**.
2. Untuk setiap circuit, masukkan **Iz0 (A)** dari tabel standar atau datasheet yang benar-benar sesuai metode pemasangan.
3. Masukkan faktor **Ca**, **Cg**, dan **Cx** sesuai kondisi aktual. Faktor harus dinyatakan sebagai multiplier (contoh `0.8`), bukan persen (`80`).
4. Periksa hasil dan status circuit.

Rumus yang ditampilkan aplikasi adalah:

$$Iz = Iz_0 \times Ca \times Cg \times Cx$$

$$Iz_{total} = Iz \times Runs$$

Bandingkan **Iz total** terhadap **Ib**. Target dasar pemeriksaan adalah $Iz_{total} \ge Ib$, namun pemilihan proteksi, koreksi lain, dan persyaratan standar tetap harus diperiksa terpisah.

**Penting:** Auto bukan pengganti pemeriksaan engineering. Metode referensi, kondisi tray, susunan, ukuran penghantar, temperatur, netral, dan edisi standar dapat mengubah hasil. Perhatikan semua catatan/warning pada layar. Untuk NEC, aplikasi memberi catatan bahwa pemeriksaan fill tray NEC 392.22 tidak dievaluasi; metode fill generik tetap digunakan pada bagian tray.

## 3. Cable Tray Section

Klik **3. Cable Tray Section**. Hasil tray menggunakan data OD dan jumlah kabel dari konfigurasi.

1. Pilih **Tray type** dan **Cable arrangement** yang sesuai kondisi instalasi.
2. Pilih **Laying**: **Single layer** bila kabel disusun satu lapis, atau **Multi-layer** bila bertumpuk. Multi-layer mengubah pemeriksaan susunan; aplikasi memberi warning bahwa faktor grouping derating mengasumsikan single layer, sehingga derating perlu dievaluasi secara terpisah.
3. Pilih **Tray depth / side rail (mm)** sesuai tinggi sisi tray.
4. Tetapkan **Max fill ratio (%)** berdasarkan kriteria proyek/standar yang berlaku.
5. Isi **Spare capacity (%)** sebagai cadangan ruang yang diwajibkan desain.
6. Pada **Standard tray widths (mm)**, masukkan lebar tray yang tersedia, dipisahkan koma, misalnya `100,150,225,300,450,600`.
7. Jika ingin memeriksa batas mekanis, isi **Tray load rating (kg/m)** dari rating pabrikan tray. Pastikan berat kabel di Cable Configuration sudah lengkap agar hasil pemeriksaan beban bermakna.
8. Pilih **Tray width selection**:
   - **Auto** memilih lebar standar terkecil yang memenuhi kebutuhan. Bila lebar maksimum tidak cukup, hasil dapat menunjukkan kebutuhan beberapa tray.
   - **Manual** memungkinkan pemilihan lebar tertentu pada **Tray width to check (mm)**. Periksa status **ADEQUATE**, **UNDERSIZED**, atau **OVERSIZED** dan tabel perbandingan lebar.
9. Tinjau **Required width incl. spare**, **Fill ratio at selected width**, **Spare capacity available**, **Cable weight**, warning, dan tabel **Width check**.
10. Periksa gambar penampang sebagai visualisasi susunan dan referensi circuit. Gambar bersifat ilustratif; pastikan konfigurasi fisik dan jarak instalasi memenuhi persyaratan proyek.

Jika hasil tidak tersedia, kembali ke Cable Configuration dan pastikan setiap kabel memiliki OD valid, **Runs** minimal 1, serta data earth terpisah lengkap bila dipilih.

## 4. Menambahkan / Mengimpor Cable Library Baru

Library diimpor dari CSV, bukan dengan memilih PDF. PDF datasheet harus dibaca terlebih dahulu dan nilainya dipindahkan ke template CSV secara terverifikasi.

### A. Siapkan data dari datasheet

Kumpulkan data untuk tiap kombinasi **brand + product + core count + ukuran**, termasuk construction, insulation, konduktor, standard, temperatur referensi rating, OD, berat, rating arus, serta sumber/tautan datasheet. Pastikan rating arus berasal dari kondisi pemasangan dan temperatur yang diketahui; jangan mencampur rating dari tabel/metode berbeda.

### B. Unduh dan isi template

1. Buka **Cable Data Sheet Library** dari menu kiri.
2. Klik **Download template**.
3. Isi file template menggunakan editor spreadsheet atau teks yang mendukung CSV. Jangan menghapus, mengganti nama, atau mengubah urutan header. Pertahankan satu item kabel per baris.
4. Gunakan nilai berikut:

| Kolom | Isi / format |
| --- | --- |
| `brand` | Nama pabrikan. |
| `country` | Negara pabrikan/pasar data, misalnya `Indonesia` atau `Australia`. |
| `product` | Nama keluarga/seri produk. Baris dengan brand dan product sama digabung menjadi satu datasheet. |
| `construction` | Keterangan konstruksi kabel sebagaimana datasheet. |
| `insulation` | Wajib: `PVC`, `XLPE`, atau `X110`. Beberapa alias seperti `NYY`, `N2XY`, `X-90`, dan `X-HF-110` juga dikenali. |
| `max_temp_c` | Temperatur maksimum konduktor dalam °C. Bila kosong, aplikasi menggunakan nilai default berdasarkan kelas insulasi. |
| `conductor` | `Cu` atau `Al`. |
| `standard` | Standar yang menjadi acuan rating pada datasheet. |
| `rating_ambient_c` | Temperatur ambient referensi rating dalam °C; default aplikasi 30 bila kosong. Jangan gunakan default bila datasheet menyatakan nilai lain. |
| `rating_note` | Catatan kondisi rating, misalnya jumlah circuit, susunan, atau temperatur referensi. |
| `source_url` | URL `http://` atau `https://` menuju sumber datasheet. Simpan referensi edisi/tanggal jika tautan dapat berubah. |
| `derating_table` | Opsional. Isi hanya nama tabel katalog yang didukung oleh template/aplikasi; bila kosong, Ca/Cg tidak dianggap tersedia dari tabel katalog. |
| `cores` | Wajib: jumlah core, bilangan bulat 1–5. Untuk single-core, gunakan `1`. |
| `size_mm2` | Wajib: ukuran konduktor dalam mm², angka positif. |
| `variant` | Varian konduktor/produk bila relevan, misalnya `rm`. |
| `od_mm` | Diameter luar kabel dalam mm. Penting untuk tray section. |
| `weight_kg_km` | Berat dalam kg/km. Aplikasi mengubah nilainya untuk menampilkan kg/m. |
| `iz_air`, `iz_ground` | Rating arus dalam ampere untuk kondisi udara/tanah umum sesuai label rating library. |
| `iz_air_trefoil`, `iz_air_flat` | Rating udara untuk susunan trefoil/flat. |
| `iz_ground_trefoil`, `iz_ground_flat` | Rating tanah untuk susunan trefoil/flat. |
| `iz_spaced`, `iz_spaced_surface`, `iz_touching`, `iz_spaced_trefoil` | Rating untuk susunan/keadaan yang ditentukan label tersebut pada datasheet. |
| `iz_buried`, `iz_duct` | Rating untuk kabel terkubur/di duct sesuai kondisi datasheet. |

Rating yang tidak dicantumkan untuk item tersebut boleh dibiarkan kosong. Masukkan angka ampere, bukan teks seperti `A` atau rentang. Pastikan nilai rating benar-benar cocok dengan tipe kabel, ukuran, jumlah core, susunan, metode pemasangan, ambient, dan standard yang tertulis.

### C. Format dan validasi CSV

1. Simpan sebagai file `.csv`. Aplikasi menerima pemisah koma atau titik koma, dan menerima koma desimal; untuk meminimalkan salah baca, ikuti format template dan pastikan delimiter konsisten di seluruh file.
2. Jika isi sel mengandung koma atau delimiter, bungkus nilainya dengan tanda kutip CSV. Hindari mengedit CSV dengan aplikasi yang mengubah angka, header, atau delimiter secara otomatis.
3. Sebelum impor, cek terutama header wajib `brand`, `product`, `insulation`, `cores`, dan `size_mm2`. Baris yang tidak valid akan dilewati dan pesan kesalahannya ditampilkan.

### D. Impor dan pastikan terbaca

1. Pada **Cable Data Sheet Library**, klik **Import CSV** dan pilih file yang sudah disiapkan.
2. Baca pesan hasil impor. Pesan akan menunjukkan jumlah datasheet dan item kabel yang berhasil masuk, serta baris yang dilewati bila ada.
3. Gunakan filter negara, brand, atau kotak pencarian untuk menemukan produk. Klik **View** untuk memeriksa detail, ukuran, OD, berat, rating, dan sumber.
4. Kembali ke **Cable Configuration**, pilih produk pada **Datasheet (brand — product)**, lalu pilih **Item** yang sesuai. Pastikan nilai yang terisi cocok dengan datasheet sumber.
5. Jika memperbaiki produk yang sama, edit CSV lalu impor ulang. Baris dengan brand + product yang sama menggantikan datasheet impor sebelumnya untuk produk tersebut.
6. Untuk membagikan atau mencadangkan library, klik **Export library** dan simpan CSV hasil ekspor. Pada browser/perangkat lain, impor CSV itu di sana.
7. Produk impor dapat dihapus dari daftar Library menggunakan tombol hapus pada baris produk tersebut.

### Batasan penyimpanan dan sumber

- Library impor disimpan di penyimpanan lokal browser pada perangkat yang digunakan. Data tidak otomatis tersinkron ke browser atau komputer pengguna lain.
- Aplikasi tidak membaca PDF secara otomatis. Ekstraksi nilai dan pengisian CSV harus dilakukan serta diperiksa oleh pengguna.
- Template merupakan format input aplikasi, bukan validasi bahwa data pabrikan atau interpretasi standar sudah benar.
- Periksa nilai terhadap datasheet pabrikan terbaru dan edisi standar yang disepakati proyek. Jangan memakai rating dari konfigurasi yang berbeda hanya karena ukuran kabelnya sama.

## Penyimpanan konfigurasi

Konfigurasi aplikasi disimpan pada browser yang digunakan. Untuk memindahkan library kabel ke perangkat lain, gunakan **Export library** lalu **Import CSV**. Untuk penggunaan lintas perangkat, jangan mengandalkan local browser storage sebagai mekanisme sinkronisasi.