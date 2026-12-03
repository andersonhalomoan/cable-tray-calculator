# User Guide — Cable Tray Section Calculator

[Bahasa Indonesia](#bahasa-indonesia) · [English](#english)

# Bahasa Indonesia

Alur utama di menu **Workflow**: **Cable Schedule/list → Cable Tray Section**. **Cable Group Derating** ada di menu **Assessment**. Gunakan **Data → Cable Data Sheet Library** untuk data kabel, **Output → Export full report** untuk laporan, dan **How to → User Guide** untuk panduan ini.

> Aplikasi ini adalah alat bantu desain awal. Hasil bergantung pada standar, asumsi instalasi, dan data pabrikan yang dipilih. Perhitungan harus diverifikasi oleh engineer terhadap standar dan datasheet terbaru sebelum dipakai untuk desain atau konstruksi.

## 1. Tampilan awal & install aplikasi

1.  Saat aplikasi dibuka, muncul tampilan awal. Klik **Enter application** (atau tekan Enter) untuk masuk, atau **User guide** untuk langsung membuka panduan ini.
2.  Untuk kembali ke tampilan awal, klik judul **Cable Tray — Section Calculator** di kiri atas sidebar.
3.  **Install app** (laptop/Android, Edge atau Chrome): klik tombol **Install app** di tampilan awal atau di bagian bawah sidebar, lalu konfirmasi. Aplikasi akan muncul seperti aplikasi biasa di Start menu / layar utama.
4.  **iPhone/iPad**: buka di Safari, tap **Share** lalu **Add to Home Screen**.
5.  Setelah pernah dibuka saat online, aplikasi tetap bisa dipakai offline. Saat online, aplikasi otomatis memakai versi terbaru.

Tombol Install hanya muncul bila browser mendukung dan aplikasi belum ter-install.

## 2. Cable Schedule/list

Bagian ini mendefinisikan kabel dan arus desain setiap circuit. Klik **Workflow → 1. Cable Schedule/list**.

### Menambahkan circuit/kabel

1.  Klik **+ Add cable**. **Load example** hanya untuk mencoba aplikasi (bukan data proyek). **Clear all** menghapus semua baris kabel.
2.  Isi **Tag** dengan referensi circuit, misalnya `P-101` atau `MDB-L1`. Tag muncul di gambar tray dan laporan.
3.  Pada **Datasheet (brand — product)**, pilih produk pabrikan bila tersedia, lalu pilih **Item** (core × ukuran). Konstruksi, jumlah core, ukuran, konduktor, insulasi, OD, dan berat akan terisi dan terkunci sesuai library.
4.  Bila datasheet tidak tersedia, pilih **Generic (manual)**. OD generik hanya indikatif — ganti dengan OD dari datasheet sebelum mengevaluasi tray.
5.  Lengkapi field berikut:

| Field | Yang perlu dimasukkan |
|----|----|
| **Type** | *Multicore* untuk satu kabel berisi beberapa core; *Single-core* untuk kabel satu-core terpisah. |
| **Formation** | Susunan kabel single-core: *Trefoil* atau *Flat*. Tidak berlaku untuk multicore. |
| **Cores / set** | Jumlah core pada kabel multicore, atau jumlah kabel single-core per set. Contoh 3 fasa + netral = 4. |
| **Size (mm²)** | Luas penampang konduktor per core sesuai datasheet. |
| **Cond. / Insulation** | Jenis konduktor (Cu/Al) dan insulasi (PVC, XLPE, X-HF-110) sesuai kabel aktual. |
| **OD (mm)** | Diameter luar kabel. Wajib untuk perhitungan tray. |
| **Weight (kg/m)** | Berat per kabel. Opsional, tetapi diperlukan untuk cek beban tray. |
| **Earth** | *None / in cable* atau *Separate cable* (lihat di bawah). |
| **Runs** | Jumlah set/kabel paralel per circuit. Jangan menggandakan kabel single-core yang sudah diisi di Cores / set. |
| **Ib (A)** | Arus desain total circuit (bukan rating kabel). |

### Protective earth terpisah

1.  Pada kolom **Earth**, pilih **Separate cable** bila earth dipasang sebagai kabel tersendiri.
2.  Isi ukuran earth, **OD**, berat **(kg/m)**, dan jumlah per run. OD dan berat terisi otomatis dari brand yang sama bila tersedia — tetap cocokkan dengan datasheet.
3.  Kabel earth ikut dihitung dalam lebar, fill, berat, dan gambar tray, tetapi **tidak** dihitung dalam derating arus.

Ringkasan (jumlah circuit, kabel fisik, luas total, dan berat) diperbarui otomatis. Periksa kembali Runs, Cores / set, OD, dan satuan sebelum melanjutkan.

## 3. Cable Tray Section

Klik **Workflow → 2. Cable Tray Section**. Perhitungan memakai OD dan jumlah kabel dari Cable Schedule/list.

### A. Tray parameters

| Field | Keterangan |
|----|----|
| **Tray type** | Perforated, ladder, atau unperforated (solid). Ikut dipakai untuk faktor grouping derating. |
| **Cable arrangement** | *Touching*: kabel/grup saling menempel. *Spaced (1D)*: jarak antar kabel/grup = 1 × OD terbesar dari dua kabel yang bersebelahan. *Spaced (≤2D)*: jarak = 2 × OD. Jarak ini masuk ke lebar susunan, gambar, dan faktor derating. |
| **Laying** | *Single layer* (kabel satu lapis) atau *Multi-layer (fill ratio)* (kabel bertumpuk, ukuran berdasarkan fill ratio). Untuk multi-layer, faktor grouping derating mengasumsikan single layer — gunakan Manual derating dengan faktor bunched. |
| **Tray depth / side rail (mm)** | Tinggi side rail tray. |
| **Max fill ratio (%)** | Batas maksimum luas penampang kabel terhadap luas tray yang bisa dipakai. |
| **Spare capacity (%)** | Cadangan ruang yang dipersyaratkan proyek. |
| **Edge clearance each side (mm)** | Jarak bebas dari side rail ke kabel terluar, di kiri dan kanan. Berlaku untuk single layer dan multi-layer, dan untuk setiap tray bila memakai lebih dari satu tray. Fill ratio dihitung terhadap lebar yang bisa dipakai (lebar tray − 2 × edge clearance). Isi `0` bila tidak ada persyaratan. |
| **Standard tray widths (mm)** | Lebar tray standar yang tersedia, dipisah koma, mis. `100, 150, 200, 300, 450, 600`. |
| **Tray load rating (kg/m)** | Opsional, dari pabrikan tray, untuk cek beban kabel. |
| **Tray width selection** | *Auto* atau *Manual* (lihat B dan C). |

### B. Mode Auto

1.  Aplikasi memilih lebar standar terkecil yang memenuhi single layer, fill ratio, spare capacity, dan edge clearance.
2.  Bila lebar terbesar pun tidak cukup, aplikasi memakai beberapa tray dengan lebar terbesar, mis. **2 × 600 mm**. Kabel diisi **berurutan**: Tray 1 diisi sampai batasnya tercapai, sisanya masuk Tray 2, dan seterusnya.

### C. Mode Manual

1.  Pilih **Tray width to check (mm)**.
2.  Pilih **Set of tray (qty)**: jumlah tray berdampingan (1–10).
3.  Baca status **Width check**:
    - **ADEQUATE** — jumlah dan lebar tray memenuhi semua batas termasuk spare.
    - **UNDERSIZED** — tray yang dipilih tidak cukup (butuh lebih banyak set, atau satu grup kabel tidak muat di lebar tersebut). Kabel yang tidak muat digambar meluber di tray terakhir.
    - **OVERSIZED** — jumlah set lebih dari yang dibutuhkan, atau ada lebar standar lebih kecil yang sudah cukup.

### D. Membaca hasil

1.  **Result**: Selected cable tray (W × H, termasuk jumlah set), Width check, Required width incl. spare, Single-layer cable width, Width by fill ratio, Fill ratio at selected width, Spare capacity available, Circuits / physical cables, dan Cable weight. Baca juga semua warning.
2.  Tabel **Tray width check**: untuk setiap lebar standar ditampilkan **Sets required**, **Set of tray** (mis. 2 × 600), fill ratio, spare available, dan hasil.
3.  **Indicative cross-section**: pilih **2D section** atau **3D view**. Pada 3D, atur **Angle** dan **Length** dengan slider. Bila memakai beberapa tray, setiap tray diberi label Tray 1, Tray 2, dan seterusnya. Gambar bersifat ilustratif.
4.  Tabel **Circuit reference** menampilkan tag, kabel, runs, OD, earth, Ib, Iz total, dan status derating. “#n” pada gambar = run paralel ke-n.
5.  Klik **Export PDF** untuk menyimpan laporan tray section (lihat bagian 6).

Bila hasil tidak muncul, pastikan setiap kabel punya OD valid, Runs ≥ 1, dan data earth terpisah lengkap.

## 4. Cable Group Derating

Klik **Assessment → 1. Cable Group Derating**. Bagian ini membandingkan arus desain dengan kapasitas hantar arus kabel setelah faktor koreksi.

> **Acuan utama: group derating (Cg).** Faktor grouping (Cg) dari tabel standar atau katalog pabrikan (sheet **Group_Derating**) adalah acuan utama. Rating arus (Iz0), ambient (Ca), dan status OK/FAIL dipakai untuk **assessment** saja.

### Mode Auto

1.  Pilih **Auto**.
2.  Pada **Iz0 / Cg source** pilih *Standard tables* atau *Cable datasheet (brand)*. Kabel tanpa datasheet memakai fallback standard.
3.  Pilih **Standard**: IEC 60364-5-52, BS 7671, AS/NZS 3008.1.1, atau NEC 2020 (NFPA 70).
4.  Isi **Ambient air temperature (°C)**. **Tray type** dan **Cable arrangement** mengikuti pilihan di Cable Tray Section — pastikan sesuai kondisi instalasi.
5.  Isi **Number of trays (vertical stack)**, atau untuk NEC pilih apakah netral dihitung sebagai penghantar berarus.
6.  Isi **Additional factor Cx** (`1` bila tidak ada faktor tambahan).
7.  Tinjau **Iz0 basis, Iz0, Ca, Cg, Cx, k total, Iz / run, Iz total, Ib / Iz** dan **Status**. Arahkan kursor ke Ca/Cg untuk melihat sumber faktor.
8.  Iz0 atau Cg bisa di-override dengan mengetik nilai; kosongkan untuk kembali ke nilai otomatis. Override disimpan per standard/mode — catat alasannya.

### Mode Manual

1.  Pilih **Manual**.
2.  Masukkan **Iz0 (A)** per circuit dari tabel standar atau datasheet sesuai metode pemasangan.
3.  Masukkan **Ca**, **Cg**, dan **Cx** sebagai faktor pengali (contoh `0.8`, bukan `80`).

Iz = Iz0 × Ca × Cg × Cx   ·   Iz total = Iz × Runs   ·   OK bila Iz total ≥ Ib

> Mode Auto bukan pengganti pemeriksaan engineering. Koordinasi proteksi, voltage drop, dan short-circuit harus diperiksa terpisah. Untuk NEC, fill tray NEC 392.22 tidak dievaluasi.

## 5. Cable Data Sheet Library & Excel data bank

Data kabel disimpan di **Excel data bank** `Cable-Data-Bank.xlsx`. Aplikasi **tidak** membaca PDF datasheet — nilai dari PDF disalin ke Excel dan diverifikasi. Bila belum ada Excel yang di-link, aplikasi memakai library bawaan.

### A. Struktur Excel

| Tab | Isi |
|----|----|
| **Satu tab per brand** (Supreme, Jembo, …) | Baris 2: Brand ID, Brand name, Country, Company. Mulai baris 5: satu baris per item kabel — Product ID, Product, Construction, Insulation, Conductor, Cores, Size, OD, Weight, rating arus (Iz …), standard, Source URL, Source note. |
| **Group_Derating** | Faktor grouping Cg (acuan utama): IEC B.52.20 (multicore), IEC B.52.21 (single-core), dan tabel katalog pabrikan. |
| **Ambient_Derating** | Faktor ambient Ca (assessment): IEC B.52.14, NEC 310.15(B)(1), dan tabel katalog. |
| **\_New Brand Template** | Tab kosong untuk brand baru. |

### B. Tambah jenis kabel pada brand yang ada

1.  Buka tab brand, ketik langsung di bawah baris terakhir — tabel otomatis bertambah.
2.  Gunakan satu **Product ID** per datasheet (mis. `supreme-n2xy-fr`) dan ulangi di setiap baris produk tersebut.
3.  Wajib: Product ID, Product, Insulation (PVC / XLPE / X110), Cores (1–5), Size (mm²). **OD (mm)** wajib untuk tray section; **Weight (kg/km)** untuk cek beban tray.
4.  Rating arus (Iz …) opsional — isi hanya dari datasheet, lengkap dengan Rating ambient dan Rating note.
5.  **Group derating table**: kosongkan untuk memakai tabel standar, atau pilih Table ID katalog dari Group_Derating.
6.  **Source URL**: link datasheet yang diawali `http://` atau `https://` (mis. website pabrikan atau SharePoint). Link ini dipakai tombol **Open datasheet ↗** dan tabel referensi di report. Path lokal seperti `C:\...` diabaikan.

### C. Tambah brand baru

1.  Klik kanan tab **\_New Brand Template** → **Move or Copy** → centang **Create a copy**.
2.  Ganti nama tab menjadi nama brand (jangan diawali “\_”).
3.  Isi baris 2 (Brand ID huruf kecil tanpa spasi, mis. `nexans`), lalu isi item kabel seperti langkah B.

### D. Hubungkan ke aplikasi

1.  Simpan Excel (.xlsx).
2.  Buka **Data → Cable Data Sheet Library** → **Excel cable data bank** → klik **Link / import Excel** → pilih `Cable-Data-Bank.xlsx`.
3.  Baca pesan hasil impor (jumlah brand, produk, item, dan warning per baris).
4.  Setelah mengedit Excel lagi, klik **Reload linked Excel** (Edge / Chrome mengingat file) atau **Link / import Excel** lagi.
5.  Di **Cable Schedule/list**, pilih produk pada **Datasheet**, lalu **Item**.
6.  **Use built-in data** mengembalikan library bawaan aplikasi.

Jangan mengganti nama header, tab Group_Derating, atau Ambient_Derating. Satuan: mm², mm, kg/km, A, °C. Faktor sebagai pengali (0.87, bukan 87). Import CSV cepat masih tersedia untuk menambah satu datasheet tanpa Excel.

## 6. Export PDF & Export Full Report

1.  **Cable Tray Section** dan **User Guide** punya tombol **Export PDF**. Menu **Output → Export full report** berisi seluruh laporan: cable schedule, tray section (termasuk gambar), derating, dan referensi datasheet.
2.  Klik **Export PDF**. Dialog print browser akan terbuka.
3.  Pada **Destination / Printer**, pilih **Save as PDF** atau **Microsoft Print to PDF**, lalu klik **Save**.
4.  Laporan dicetak A4 landscape, user guide A4 portrait. Bila warna tidak muncul, aktifkan **Background graphics** di opsi print.
5.  User Guide dicetak dalam bahasa yang sedang dipilih.

## 7. Penyimpanan data

- Cable schedule, pengaturan, dan data bank yang di-link disimpan di browser pada perangkat ini. Data **tidak** tersinkron otomatis ke perangkat atau pengguna lain, dan bisa hilang bila data browser dihapus.
- `Cable-Data-Bank.xlsx` adalah master data — bagikan file ini ke pengguna lain, lalu mereka klik **Link / import Excel**.
- Simpan hasil kerja sebagai PDF (Export full report) untuk arsip proyek.

------------------------------------------------------------------------

# English

The main **Workflow** is **Cable Schedule/list → Cable Tray Section**. **Cable Group Derating** is under **Assessment**. Use **Data → Cable Data Sheet Library** for cable data, **Output → Export full report** for reports, and **How to → User Guide** for this guide.

> This application is a preliminary design aid. Results depend on the selected standard, installation assumptions and manufacturer data. Calculations must be verified by an engineer against current standards and datasheets before use for design or construction.

## 1. Start screen & installing the app

1.  A start screen appears when the app opens. Click **Enter application** (or press Enter) to continue, or **User guide** to open this guide directly.
2.  To return to the start screen, click the **Cable Tray — Section Calculator** title at the top of the sidebar.
3.  **Install app** (laptop/Android, Edge or Chrome): click **Install app** on the start screen or at the bottom of the sidebar, then confirm. The app then opens like a normal app from the Start menu / home screen.
4.  **iPhone/iPad**: open the page in Safari, tap **Share**, then **Add to Home Screen**.
5.  Once opened online, the app also works offline. When online, it always loads the latest version.

The Install button only appears when the browser supports it and the app is not yet installed.

## 2. Cable Schedule/list

This step defines the cables and design current of each circuit. Click **Workflow → 1. Cable Schedule/list**.

### Adding circuits / cables

1.  Click **+ Add cable**. **Load example** is for trying the app only (not project data). **Clear all** removes all cable rows.
2.  Enter a **Tag** as the circuit reference, e.g. `P-101` or `MDB-L1`. The tag appears on the tray drawing and in reports.
3.  In **Datasheet (brand — product)**, select a manufacturer product where available, then the **Item** (cores × size). Construction, cores, size, conductor, insulation, OD and weight are filled and locked from the library.
4.  If no datasheet is available, choose **Generic (manual)**. Generic ODs are indicative only — replace them with the manufacturer OD before checking the tray.
5.  Complete the following fields:

| Field | What to enter |
|----|----|
| **Type** | *Multicore* for one cable with several cores; *Single-core* for separate single-core cables. |
| **Formation** | Single-core arrangement: *Trefoil* or *Flat*. Not applicable to multicore. |
| **Cores / set** | Cores in a multicore cable, or number of single-core cables per set. E.g. 3 phases + neutral = 4. |
| **Size (mm²)** | Conductor cross-section per core, from the datasheet. |
| **Cond. / Insulation** | Conductor (Cu/Al) and insulation (PVC, XLPE, X-HF-110) of the actual cable. |
| **OD (mm)** | Overall cable diameter. Required for the tray calculation. |
| **Weight (kg/m)** | Weight per cable. Optional, but needed for the tray load check. |
| **Earth** | *None / in cable* or *Separate cable* (see below). |
| **Runs** | Number of parallel cables/sets per circuit. Do not double-count single-core cables already entered in Cores / set. |
| **Ib (A)** | Total design current of the circuit (not the cable rating). |

### Separate protective earth

1.  In the **Earth** column, choose **Separate cable** when the earth runs as its own cable.
2.  Enter the earth size, **OD**, weight **(kg/m)** and quantity per run. OD and weight auto-fill from the same brand where available — still check against the datasheet.
3.  The earth cable is included in tray width, fill, weight and drawing, but **not** in current derating.

The summary (circuits, physical cables, total area and weight) updates automatically. Re-check Runs, Cores / set, OD and units before continuing.

## 3. Cable Tray Section

Click **Workflow → 2. Cable Tray Section**. The calculation uses the OD and cable quantities from Cable Schedule/list.

### A. Tray parameters

| Field | Description |
|----|----|
| **Tray type** | Perforated, ladder or unperforated (solid). Also used for the derating grouping factor. |
| **Cable arrangement** | *Touching*: cables/groups touch each other. *Spaced (1D)*: gap between adjacent cables/groups = 1 × the larger OD of the two. *Spaced (≤2D)*: gap = 2 × OD. The gap is included in the layer width, drawing and derating factor. |
| **Laying** | *Single layer* (one layer of cables) or *Multi-layer (fill ratio)* (stacked cables, sized by fill ratio). For multi-layer, the derating grouping factors assume a single layer — use Manual derating with bunched-cable factors. |
| **Tray depth / side rail (mm)** | Height of the tray side rail. |
| **Max fill ratio (%)** | Maximum cable cross-section area relative to the usable tray area. |
| **Spare capacity (%)** | Spare space required by the project. |
| **Edge clearance each side (mm)** | Clear gap from each side rail to the outer cable, left and right. Applies to single and multi-layer, and to every tray when more than one tray is used. Fill ratio is checked on the usable width (tray width − 2 × edge clearance). Enter `0` if not required. |
| **Standard tray widths (mm)** | Available standard widths, comma-separated, e.g. `100, 150, 200, 300, 450, 600`. |
| **Tray load rating (kg/m)** | Optional, from the tray manufacturer, for the cable load check. |
| **Tray width selection** | *Auto* or *Manual* (see B and C). |

### B. Auto mode

1.  The app selects the smallest standard width that meets the single-layer, fill-ratio, spare-capacity and edge-clearance limits.
2.  If even the largest width is not enough, the app uses several trays of the largest width, e.g. **2 × 600 mm**. Cables are filled **in order**: Tray 1 is filled until its limits are reached, the rest go into Tray 2, and so on.

### C. Manual mode

1.  Select the **Tray width to check (mm)**.
2.  Select the **Set of tray (qty)**: number of trays side by side (1–10).
3.  Read the **Width check** status:
    - **ADEQUATE** — the selected number and width of trays meet all limits including spare.
    - **UNDERSIZED** — not enough (more sets needed, or a single cable group does not fit that width). Cables that do not fit are drawn overflowing in the last tray.
    - **OVERSIZED** — more sets than needed, or a smaller standard width is already adequate.

### D. Reading the results

1.  **Result**: Selected cable tray (W × H, incl. number of sets), Width check, Required width incl. spare, Single-layer cable width, Width by fill ratio, Fill ratio at selected width, Spare capacity available, Circuits / physical cables and Cable weight. Review all warnings.
2.  **Tray width check** table: for each standard width it shows **Sets required**, **Set of tray** (e.g. 2 × 600), fill ratio, spare available and the result.
3.  **Indicative cross-section**: choose **2D section** or **3D view**. In 3D, adjust **Angle** and **Length** with the sliders. With several trays, each is labelled Tray 1, Tray 2, etc. The drawing is indicative.
4.  The **Circuit reference** table lists tag, cable, runs, OD, earth, Ib, Iz total and derating status. “#n” in the drawing = parallel run n.
5.  Click **Export PDF** to save the tray section report (see section 6).

If no result appears, make sure every cable has a valid OD, Runs ≥ 1 and complete separate-earth data.

## 4. Cable Group Derating

Click **Assessment → 1. Cable Group Derating**. This step compares the design current with the cable current-carrying capacity after correction factors.

> **Main reference: group derating (Cg).** The grouping factor (Cg) from the standard or manufacturer catalogue tables (**Group_Derating** sheet) is the main reference. Current ratings (Iz0), ambient (Ca) and the OK/FAIL status are for **assessment** only.

### Auto mode

1.  Select **Auto**.
2.  In **Iz0 / Cg source**, choose *Standard tables* or *Cable datasheet (brand)*. Cables without a datasheet use the fallback standard.
3.  Select the **Standard**: IEC 60364-5-52, BS 7671, AS/NZS 3008.1.1 or NEC 2020 (NFPA 70).
4.  Enter the **Ambient air temperature (°C)**. **Tray type** and **Cable arrangement** follow the Cable Tray Section settings — make sure they match the installation.
5.  Enter the **Number of trays (vertical stack)**, or for NEC choose whether the neutral counts as a current-carrying conductor.
6.  Enter the **Additional factor Cx** (`1` if no additional factor applies).
7.  Review **Iz0 basis, Iz0, Ca, Cg, Cx, k total, Iz / run, Iz total, Ib / Iz** and **Status**. Hover over Ca/Cg to see the factor source.
8.  Iz0 or Cg can be overridden by typing a value; clear it to return to the automatic value. Overrides are stored per standard/mode — record the reason.

### Manual mode

1.  Select **Manual**.
2.  Enter **Iz0 (A)** per circuit from the standard tables or datasheet matching the installation method.
3.  Enter **Ca**, **Cg** and **Cx** as multipliers (e.g. `0.8`, not `80`).

Iz = Iz0 × Ca × Cg × Cx   ·   Iz total = Iz × Runs   ·   OK when Iz total ≥ Ib

> Auto mode does not replace engineering checks. Protection coordination, voltage drop and short-circuit ratings must be checked separately. For NEC, tray fill per NEC 392.22 is not evaluated.

## 5. Cable Data Sheet Library & Excel data bank

Cable data is kept in the **Excel data bank** `Cable-Data-Bank.xlsx`. The app does **not** read PDF datasheets — values from the PDF are copied into Excel and verified. If no workbook is linked, the app uses its built-in library.

### A. Workbook structure

| Tab | Content |
|----|----|
| **One tab per brand** (Supreme, Jembo, …) | Row 2: Brand ID, Brand name, Country, Company. From row 5: one row per cable item — Product ID, Product, Construction, Insulation, Conductor, Cores, Size, OD, Weight, current ratings (Iz …), standard, Source URL, Source note. |
| **Group_Derating** | Grouping factor Cg (main reference): IEC B.52.20 (multicore), IEC B.52.21 (single-core) and manufacturer catalogue tables. |
| **Ambient_Derating** | Ambient factor Ca (assessment): IEC B.52.14, NEC 310.15(B)(1) and catalogue tables. |
| **\_New Brand Template** | Empty tab for a new brand. |

### B. Add a cable type to an existing brand

1.  Open the brand tab and type directly below the last row — the table expands automatically.
2.  Use one **Product ID** per datasheet (e.g. `supreme-n2xy-fr`) and repeat it on every row of that product.
3.  Required: Product ID, Product, Insulation (PVC / XLPE / X110), Cores (1–5), Size (mm²). **OD (mm)** is required for the tray section; **Weight (kg/km)** for the tray load check.
4.  Current ratings (Iz …) are optional — enter them only from the datasheet, with the matching Rating ambient and Rating note.
5.  **Group derating table**: leave blank to use the standard tables, or select a catalogue Table ID from Group_Derating.
6.  **Source URL**: datasheet link starting with `http://` or `https://` (e.g. manufacturer website or SharePoint). It is used by the **Open datasheet ↗** button and the report reference table. Local paths such as `C:\...` are ignored.

### C. Add a new brand

1.  Right-click the **\_New Brand Template** tab → **Move or Copy** → tick **Create a copy**.
2.  Rename the tab to the brand name (do not start it with “\_”).
3.  Fill row 2 (Brand ID lower-case without spaces, e.g. `nexans`), then add the cable items as in step B.

### D. Link to the app

1.  Save the workbook (.xlsx).
2.  Open **Data → Cable Data Sheet Library** → **Excel cable data bank** → click **Link / import Excel** → select `Cable-Data-Bank.xlsx`.
3.  Read the import message (brands, products, items and any row warnings).
4.  After editing the workbook again, click **Reload linked Excel** (Edge / Chrome remember the file) or **Link / import Excel** again.
5.  In **Cable Schedule/list**, select the product under **Datasheet**, then the **Item**.
6.  **Use built-in data** returns to the app's built-in library.

Do not rename the header cells or the Group_Derating / Ambient_Derating tabs. Units: mm², mm, kg/km, A, °C. Factors are multipliers (0.87, not 87). Quick CSV import remains available to add a single datasheet without Excel.

## 6. Export PDF & Export Full Report

1.  **Cable Tray Section** and **User Guide** have an **Export PDF** button. **Output → Export full report** contains all reports: cable schedule, tray section (including the drawing), derating and datasheet references.
2.  Click **Export PDF**. The browser print dialog opens.
3.  Under **Destination / Printer**, choose **Save as PDF** or **Microsoft Print to PDF**, then click **Save**.
4.  Reports print on A4 landscape, the user guide on A4 portrait. If colours are missing, enable **Background graphics** in the print options.
5.  The User Guide is printed in the currently selected language.

## 7. Data storage

- The cable schedule, settings and linked data bank are stored in this browser on this device. They do **not** sync to other devices or users, and may be lost if browser data is cleared.
- `Cable-Data-Bank.xlsx` is the master data — share this file with other users, who then click **Link / import Excel**.
- Keep results as PDF (Export full report) for the project record.
