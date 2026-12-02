'use strict';

// In-app user guide (static, trusted content). Keys: id = Bahasa Indonesia, en = English.
const USER_GUIDE = {
  id: {
    label: 'Bahasa Indonesia',
    title: 'User Guide — Cable Tray Section Calculator',
    html: `
<p>Alur utama pada menu <b>Workflow</b>: <b>Cable Schedule/list → Cable Tray Section</b>. <b>Cable Group Derating</b> berada di menu <b>Assesment</b>. Gunakan <b>Data → Cable Data Sheet Library</b> untuk data kabel, <b>Output → Export full report</b> untuk laporan, dan <b>How to → User Guide</b> untuk panduan.</p>
<div class="callout">Aplikasi ini merupakan alat bantu desain awal. Hasil sangat bergantung pada standar, asumsi instalasi, dan data pabrikan yang dipilih. Verifikasi perhitungan terhadap standar dan datasheet terbaru oleh engineer yang kompeten sebelum digunakan untuk desain atau konstruksi.</div>
<nav class="toc"><b>Daftar isi</b><ol>
  <li>Cable Schedule/list</li><li>Cable Group Derating</li><li>Cable Tray Section</li>
  <li>Menambahkan / mengimpor cable library baru</li><li>Export PDF &amp; Export Full Report</li><li>Penyimpanan data</li>
</ol></nav>

<h2>1. Cable Schedule/list</h2>
<p>Bagian ini mendefinisikan kabel dan arus desain untuk setiap circuit. Klik <b>Workflow → 1. Cable Schedule/list</b> pada menu di sisi kiri.</p>
<h3>Menambahkan circuit/kabel</h3>
<ol>
  <li>Klik <b>+ Add cable</b>. <b>Load example</b> hanya untuk mencoba aplikasi; contoh bukan data desain proyek. <b>Clear all</b> menghapus semua baris kabel.</li>
  <li>Isi <b>Tag</b> dengan referensi circuit yang mudah dikenali, misalnya <code>P-101</code> atau <code>MDB-L1</code>. Tag ini muncul pada gambar penampang tray dan laporan.</li>
  <li>Pada <b>Datasheet (brand — product)</b>, pilih produk pabrikan bila tersedia, lalu pilih <b>Item</b> (core × ukuran). Pemilihan produk mengisi dan mengunci konstruksi, jumlah core, ukuran, konduktor, insulasi, OD, dan berat sesuai library.</li>
  <li>Bila datasheet tidak tersedia, pilih <b>Generic (manual)</b>. OD generik hanya indikatif; ganti dengan OD dari datasheet pabrikan sebelum mengevaluasi tray.</li>
  <li>Lengkapi field berikut:</li>
</ol>
<table>
  <thead><tr><th>Field</th><th>Yang perlu dimasukkan</th></tr></thead>
  <tbody>
    <tr><td><b>Type</b></td><td><i>Multicore</i> untuk satu kabel berisi beberapa core; <i>Single-core</i> untuk kabel satu-core terpisah.</td></tr>
    <tr><td><b>Formation</b></td><td>Susunan kabel single-core: <i>Trefoil</i> atau <i>Flat</i>. Tidak berlaku untuk multicore.</td></tr>
    <tr><td><b>Cores / set</b></td><td>Jumlah core pada kabel multicore, atau jumlah kabel single-core per set. Contoh 3 fasa + netral = 4.</td></tr>
    <tr><td><b>Size (mm²)</b></td><td>Luas penampang konduktor per core sesuai datasheet.</td></tr>
    <tr><td><b>Cond. / Insulation</b></td><td>Jenis konduktor (Cu/Al) dan insulasi (PVC, XLPE, X-HF-110) sesuai kabel aktual.</td></tr>
    <tr><td><b>OD (mm)</b></td><td>Diameter luar kabel. Wajib untuk perhitungan tray.</td></tr>
    <tr><td><b>Weight (kg/m)</b></td><td>Berat per kabel. Opsional, tetapi diperlukan untuk pemeriksaan beban tray.</td></tr>
    <tr><td><b>Earth</b></td><td><i>None / in cable</i> atau <i>Separate cable</i> (lihat di bawah).</td></tr>
    <tr><td><b>Runs</b></td><td>Jumlah set/kabel paralel per circuit. Jangan menggandakan jumlah kabel single-core yang sudah diisi pada Cores / set.</td></tr>
    <tr><td><b>Ib (A)</b></td><td>Arus desain total circuit (bukan rating kabel).</td></tr>
  </tbody>
</table>
<h3>Protective earth terpisah</h3>
<ol>
  <li>Pada kolom <b>Earth</b>, pilih <b>Separate cable</b> bila earth dipasang sebagai kabel tersendiri.</li>
  <li>Isi ukuran earth, <b>OD</b>, berat <b>(kg/m)</b>, dan jumlah per run. OD dan berat terisi otomatis dari brand yang sama bila tersedia — tetap cocokkan dengan datasheet.</li>
  <li>Kabel earth ikut dihitung dalam lebar, fill, berat, dan gambar tray, tetapi <b>tidak</b> dihitung dalam derating arus.</li>
</ol>
<p>Ringkasan (jumlah circuit, kabel fisik, luas total, dan berat) diperbarui otomatis. Periksa kembali Runs, Cores / set, OD, dan satuan sebelum melanjutkan.</p>

<h2>2. Cable Group Derating</h2>
<p>Klik <b>Assesment → 1. Cable Group Derating</b>. Bagian ini membandingkan arus desain dengan kapasitas hantar arus kabel setelah faktor koreksi.</p>
<div class="callout"><b>Acuan utama: Group derating (Cg).</b> Aplikasi ini adalah cable tray section calculator. Faktor grouping (Cg) dari tabel standar atau katalog pabrikan (sheet <b>Group_Derating</b>) adalah acuan utama derating. Rating arus (Iz0), ambient (Ca), dan status OK/FAIL dipakai untuk <b>assessment</b> saja.</div>
<h3>Mode Auto</h3>
<ol>
  <li>Pilih <b>Auto</b>.</li>
  <li>Pada <b>Iz0 / Cg source</b> pilih <i>Standard tables</i> (basis standar) atau <i>Cable datasheet (brand)</i> (rating dan tabel derating pabrikan bila tersedia; kabel tanpa datasheet memakai fallback standard).</li>
  <li>Pilih <b>Standard</b> proyek: IEC 60364-5-52, BS 7671, AS/NZS 3008.1.1, atau NEC 2020 (NFPA 70).</li>
  <li>Isi <b>Ambient air temperature (°C)</b>, lalu pastikan <b>Tray type</b> dan <b>Cable arrangement</b> sesuai kondisi instalasi.</li>
  <li>Isi <b>Number of trays (vertical stack)</b>, atau untuk NEC pilih apakah netral dihitung sebagai penghantar berarus.</li>
  <li>Isi <b>Additional factor Cx</b> (gunakan <code>1</code> bila tidak ada faktor tambahan, mis. radiasi matahari atau tray tertutup).</li>
  <li>Tinjau kolom <b>Iz0 basis, Iz0, Ca, Cg, Cx, k total, Iz / run, Iz total, Ib / Iz</b> dan <b>Status</b>. Arahkan kursor ke Ca/Cg untuk melihat sumber faktor.</li>
  <li>Iz0 atau Cg dapat di-override dengan mengetik nilai; kosongkan untuk kembali ke nilai otomatis. Override disimpan per standard/mode — dokumentasikan alasannya.</li>
</ol>
<h3>Mode Manual</h3>
<ol>
  <li>Pilih <b>Manual</b>.</li>
  <li>Masukkan <b>Iz0 (A)</b> per circuit dari tabel standar atau datasheet yang sesuai metode pemasangan.</li>
  <li>Masukkan <b>Ca</b>, <b>Cg</b>, dan <b>Cx</b> sebagai faktor pengali (contoh <code>0.8</code>, bukan <code>80</code>).</li>
</ol>
<p class="formula">Iz = Iz0 × Ca × Cg × Cx &nbsp;&nbsp;·&nbsp;&nbsp; Iz total = Iz × Runs &nbsp;&nbsp;·&nbsp;&nbsp; OK bila Iz total ≥ Ib</p>
<div class="callout">Mode Auto bukan pengganti pemeriksaan engineering. Perhatikan semua catatan/warning di layar. Koordinasi proteksi, voltage drop, dan short-circuit harus diperiksa terpisah. Untuk NEC, fill tray NEC 392.22 tidak dievaluasi.</div>

<h2>3. Cable Tray Section</h2>
<p>Klik <b>Workflow → 2. Cable Tray Section</b>. Perhitungan memakai OD dan jumlah kabel dari Cable Schedule/list.</p>
<ol>
  <li>Pilih <b>Tray type</b> dan <b>Cable arrangement</b>.</li>
  <li>Pilih <b>Laying</b>: <i>Single layer</i> atau <i>Multi-layer (fill ratio)</i>. Untuk multi-layer, faktor grouping derating mengasumsikan single layer — gunakan Manual derating dengan faktor bunched.</li>
  <li>Pilih <b>Tray depth / side rail (mm)</b>.</li>
  <li>Isi <b>Max fill ratio (%)</b> dan <b>Spare capacity (%)</b> sesuai kriteria proyek.</li>
  <li>Isi <b>Standard tray widths (mm)</b> yang tersedia, dipisah koma, mis. <code>100, 150, 200, 300, 450, 600</code>.</li>
  <li>Opsional: isi <b>Tray load rating (kg/m)</b> dari pabrikan tray untuk pemeriksaan beban.</li>
  <li>Pilih <b>Tray width selection</b>: <i>Auto</i> memilih lebar standar terkecil yang memenuhi; <i>Manual</i> memeriksa lebar tertentu dengan status <b>ADEQUATE</b>, <b>UNDERSIZED</b>, atau <b>OVERSIZED</b>.</li>
  <li>Tinjau <b>Required width incl. spare</b>, <b>Fill ratio</b>, <b>Spare capacity available</b>, <b>Cable weight</b>, warning, dan tabel <b>Tray width check</b>.</li>
  <li>Periksa gambar <b>2D section / 3D view</b> dan tabel <b>Circuit reference</b>. Gambar bersifat ilustratif.</li>
  <li>Klik <b>Export PDF</b> untuk menyimpan laporan tray section (lihat bagian 5).</li>
</ol>
<p>Bila hasil tidak muncul, pastikan setiap kabel memiliki OD valid, Runs ≥ 1, dan data earth terpisah lengkap.</p>

<h2>4. Menambahkan / mengimpor cable library baru</h2>
<p>Data kabel disimpan di <b>Excel data bank</b> <code>Cable-Data-Bank.xlsx</code> (folder aplikasi). Aplikasi tidak membaca PDF secara otomatis — nilai dari PDF datasheet disalin ke Excel dan diverifikasi.</p>
<h3>A. Struktur Excel</h3>
<table>
  <thead><tr><th>Tab</th><th>Isi</th></tr></thead>
  <tbody>
    <tr><td><b>Satu tab per brand</b> (Supreme, Jembo, …)</td><td>Baris 2: Brand ID, Brand name, Country, Company. Mulai baris 5: satu baris per item kabel — Product ID, Product, Construction, Insulation, Conductor, Cores, Size, OD, Weight, rating arus (Iz …), standard, sumber.</td></tr>
    <tr><td><b>Group_Derating</b></td><td>Faktor grouping Cg (acuan utama): IEC B.52.20 (multicore), IEC B.52.21 (single-core), dan tabel katalog pabrikan.</td></tr>
    <tr><td><b>Ambient_Derating</b></td><td>Faktor ambient Ca (assessment): IEC B.52.14, NEC 310.15(B)(1), dan tabel katalog.</td></tr>
    <tr><td><b>_New Brand Template</b></td><td>Tab kosong untuk brand baru.</td></tr>
  </tbody>
</table>
<h3>B. Tambah jenis kabel pada brand yang ada</h3>
<ol>
  <li>Buka tab brand, ketik langsung di bawah baris terakhir — tabel otomatis bertambah.</li>
  <li>Gunakan satu <b>Product ID</b> per datasheet (mis. <code>supreme-n2xy-fr</code>) dan ulangi di setiap baris produk tersebut.</li>
  <li>Wajib: Product ID, Product, Insulation (PVC / XLPE / X110), Cores (1–5), Size (mm²). <b>OD (mm)</b> wajib untuk tray section; <b>Weight (kg/km)</b> untuk cek beban tray.</li>
  <li>Rating arus (Iz …) opsional — isi hanya dari datasheet, lengkap dengan Rating ambient dan Rating note.</li>
  <li><b>Group derating table</b>: kosongkan untuk memakai tabel standar, atau pilih Table ID katalog dari Group_Derating.</li>
</ol>
<h3>C. Tambah brand baru</h3>
<ol>
  <li>Klik kanan tab <b>_New Brand Template</b> → <b>Move or Copy</b> → centang <b>Create a copy</b>.</li>
  <li>Ganti nama tab menjadi nama brand (jangan diawali “_”).</li>
  <li>Isi baris 2 (Brand ID huruf kecil tanpa spasi, mis. <code>nexans</code>) lalu isi item kabel seperti langkah B.</li>
</ol>
<h3>D. Hubungkan ke aplikasi</h3>
<ol>
  <li>Simpan Excel (.xlsx).</li>
  <li>Di <b>Cable Data Sheet Library</b> → <b>Excel cable data bank</b> → klik <b>Link / import Excel</b> → pilih <code>Cable-Data-Bank.xlsx</code>.</li>
  <li>Baca pesan hasil impor (jumlah brand, produk, item, dan warning per baris).</li>
  <li>Setelah mengedit Excel lagi, klik <b>Reload linked Excel</b> (Edge / Chrome mengingat file) atau <b>Link / import Excel</b> lagi.</li>
  <li>Di <b>Cable Schedule/list</b>, pilih produk pada <b>Datasheet</b>, lalu <b>Item</b>.</li>
  <li><b>Use built-in data</b> mengembalikan library bawaan aplikasi.</li>
</ol>
<p class="muted">Jangan mengganti nama header, tab Group_Derating, atau Ambient_Derating. Satuan: mm², mm, kg/km, A, °C. Faktor sebagai pengali (0.87, bukan 87). Import CSV cepat masih tersedia untuk menambah satu datasheet tanpa Excel.</p>

<h2>5. Export PDF &amp; Export Full Report</h2>
<ol>
  <li><b>Cable Tray Section</b> dan <b>User Guide</b> memiliki tombol <b>Export PDF</b>. Tab <b>Export Full Report</b> menampilkan seluruh laporan: konfigurasi kabel, derating, tray section (termasuk gambar), dan referensi datasheet.</li>
  <li>Klik <b>Export PDF</b>. Dialog print browser akan terbuka.</li>
  <li>Pada <b>Destination / Printer</b>, pilih <b>Save as PDF</b> atau <b>Microsoft Print to PDF</b>, lalu klik <b>Save</b>.</li>
  <li>Laporan dicetak A4 landscape, user guide A4 portrait. Bila warna tidak muncul, aktifkan <b>Background graphics</b> pada opsi print.</li>
  <li>User Guide dicetak dalam bahasa yang sedang dipilih.</li>
</ol>

<h2>6. Penyimpanan data</h2>
<ul>
  <li>Konfigurasi dan data bank yang di-link disimpan di penyimpanan lokal browser pada perangkat ini; tidak tersinkron otomatis ke perangkat atau pengguna lain.</li>
  <li>File <code>Cable-Data-Bank.xlsx</code> adalah master data — bagikan file ini ke pengguna lain, lalu mereka klik <b>Link / import Excel</b>. Simpan laporan sebagai PDF.</li>
</ul>`,
  },

  en: {
    label: 'English',
    title: 'User Guide — Cable Tray Section Calculator',
    html: `
<p>The main <b>Workflow</b> is <b>Cable Schedule/list → Cable Tray Section</b>. <b>Cable Group Derating</b> is under <b>Assesment</b>. Use <b>Data → Cable Data Sheet Library</b> for cable data, <b>Output → Export full report</b> for reports, and <b>How to → User Guide</b> for this guide.</p>
<div class="callout">This application is a preliminary design aid. Results depend on the selected standard, installation assumptions and manufacturer data. Calculations must be verified against the current standards and datasheets by a competent engineer before use for design or construction.</div>
<nav class="toc"><b>Contents</b><ol>
  <li>Cable Schedule/list</li><li>Cable Group Derating</li><li>Cable Tray Section</li>
  <li>Adding / importing a new cable library</li><li>Export PDF &amp; Export Full Report</li><li>Data storage</li>
</ol></nav>

<h2>1. Cable Schedule/list</h2>
<p>This step defines the cables and design current of each circuit. Click <b>Workflow → 1. Cable Schedule/list</b> in the left menu.</p>
<h3>Adding circuits / cables</h3>
<ol>
  <li>Click <b>+ Add cable</b>. <b>Load example</b> is for trying the app only — it is not project data. <b>Clear all</b> removes all cable rows.</li>
  <li>Enter a <b>Tag</b> as the circuit reference, e.g. <code>P-101</code> or <code>MDB-L1</code>. The tag appears on the tray drawing and in the reports.</li>
  <li>In <b>Datasheet (brand — product)</b>, select a manufacturer product where available, then select the <b>Item</b> (cores × size). Selecting a product fills and locks the construction, cores, size, conductor, insulation, OD and weight from the library.</li>
  <li>If no datasheet is available, choose <b>Generic (manual)</b>. Generic ODs are indicative only; replace them with the manufacturer OD before checking the tray.</li>
  <li>Complete the following fields:</li>
</ol>
<table>
  <thead><tr><th>Field</th><th>What to enter</th></tr></thead>
  <tbody>
    <tr><td><b>Type</b></td><td><i>Multicore</i> for one cable with several cores; <i>Single-core</i> for separate single-core cables.</td></tr>
    <tr><td><b>Formation</b></td><td>Single-core arrangement: <i>Trefoil</i> or <i>Flat</i>. Not applicable to multicore.</td></tr>
    <tr><td><b>Cores / set</b></td><td>Cores in a multicore cable, or number of single-core cables per set. E.g. 3 phases + neutral = 4.</td></tr>
    <tr><td><b>Size (mm²)</b></td><td>Conductor cross-section per core, from the datasheet.</td></tr>
    <tr><td><b>Cond. / Insulation</b></td><td>Conductor (Cu/Al) and insulation (PVC, XLPE, X-HF-110) of the actual cable.</td></tr>
    <tr><td><b>OD (mm)</b></td><td>Overall cable diameter. Required for the tray calculation.</td></tr>
    <tr><td><b>Weight (kg/m)</b></td><td>Weight per cable. Optional, but needed for the tray load check.</td></tr>
    <tr><td><b>Earth</b></td><td><i>None / in cable</i> or <i>Separate cable</i> (see below).</td></tr>
    <tr><td><b>Runs</b></td><td>Number of parallel cables/sets per circuit. Do not double-count single-core cables already entered in Cores / set.</td></tr>
    <tr><td><b>Ib (A)</b></td><td>Total design current of the circuit (not the cable rating).</td></tr>
  </tbody>
</table>
<h3>Separate protective earth</h3>
<ol>
  <li>In the <b>Earth</b> column, choose <b>Separate cable</b> when the earth runs as its own cable.</li>
  <li>Enter the earth size, <b>OD</b>, weight <b>(kg/m)</b> and quantity per run. OD and weight auto-fill from the same brand where available — still check against the datasheet.</li>
  <li>The earth cable is included in tray width, fill, weight and drawing, but <b>not</b> in current derating.</li>
</ol>
<p>The summary (circuits, physical cables, total area and weight) updates automatically. Re-check Runs, Cores / set, OD and units before continuing.</p>

<h2>2. Cable Group Derating</h2>
<p>Click <b>Assesment → 1. Cable Group Derating</b>. This step compares the design current with the cable current-carrying capacity after correction factors.</p>
<div class="callout"><b>Main reference: group derating (Cg).</b> This application is a cable tray section calculator. The grouping factor (Cg) from the standard or manufacturer catalogue tables (<b>Group_Derating</b> sheet) is the main derating reference. Current ratings (Iz0), ambient (Ca) and the OK/FAIL status are for <b>assessment</b> only.</div>
<h3>Auto mode</h3>
<ol>
  <li>Select <b>Auto</b>.</li>
  <li>In <b>Iz0 / Cg source</b>, choose <i>Standard tables</i> (standard basis) or <i>Cable datasheet (brand)</i> (manufacturer ratings and derating tables where available; cables without a datasheet use the fallback standard).</li>
  <li>Select the project <b>Standard</b>: IEC 60364-5-52, BS 7671, AS/NZS 3008.1.1 or NEC 2020 (NFPA 70).</li>
  <li>Enter the <b>Ambient air temperature (°C)</b> and make sure <b>Tray type</b> and <b>Cable arrangement</b> match the installation.</li>
  <li>Enter the <b>Number of trays (vertical stack)</b>, or for NEC choose whether the neutral counts as a current-carrying conductor.</li>
  <li>Enter the <b>Additional factor Cx</b> (use <code>1</code> if no additional factor applies, e.g. solar radiation or covered tray).</li>
  <li>Review <b>Iz0 basis, Iz0, Ca, Cg, Cx, k total, Iz / run, Iz total, Ib / Iz</b> and <b>Status</b>. Hover over Ca/Cg to see the factor source.</li>
  <li>Iz0 or Cg can be overridden by typing a value; clear it to return to the automatic value. Overrides are stored per standard/mode — record the reason.</li>
</ol>
<h3>Manual mode</h3>
<ol>
  <li>Select <b>Manual</b>.</li>
  <li>Enter <b>Iz0 (A)</b> per circuit from the standard tables or datasheet matching the installation method.</li>
  <li>Enter <b>Ca</b>, <b>Cg</b> and <b>Cx</b> as multipliers (e.g. <code>0.8</code>, not <code>80</code>).</li>
</ol>
<p class="formula">Iz = Iz0 × Ca × Cg × Cx &nbsp;&nbsp;·&nbsp;&nbsp; Iz total = Iz × Runs &nbsp;&nbsp;·&nbsp;&nbsp; OK when Iz total ≥ Ib</p>
<div class="callout">Auto mode does not replace engineering checks. Review all notes/warnings on screen. Protection coordination, voltage drop and short-circuit ratings must be checked separately. For NEC, tray fill per NEC 392.22 is not evaluated.</div>

<h2>3. Cable Tray Section</h2>
<p>Click <b>Workflow → 2. Cable Tray Section</b>. The calculation uses the OD and cable quantities from Cable Schedule/list.</p>
<ol>
  <li>Select the <b>Tray type</b> and <b>Cable arrangement</b>.</li>
  <li>Select <b>Laying</b>: <i>Single layer</i> or <i>Multi-layer (fill ratio)</i>. For multi-layer, the derating grouping factors assume a single layer — use Manual derating with bunched-cable factors.</li>
  <li>Select the <b>Tray depth / side rail (mm)</b>.</li>
  <li>Enter the <b>Max fill ratio (%)</b> and <b>Spare capacity (%)</b> per the project criteria.</li>
  <li>Enter the available <b>Standard tray widths (mm)</b>, comma-separated, e.g. <code>100, 150, 200, 300, 450, 600</code>.</li>
  <li>Optional: enter the <b>Tray load rating (kg/m)</b> from the tray manufacturer for the load check.</li>
  <li>Select <b>Tray width selection</b>: <i>Auto</i> picks the smallest adequate standard width; <i>Manual</i> checks a chosen width with status <b>ADEQUATE</b>, <b>UNDERSIZED</b> or <b>OVERSIZED</b>.</li>
  <li>Review <b>Required width incl. spare</b>, <b>Fill ratio</b>, <b>Spare capacity available</b>, <b>Cable weight</b>, warnings and the <b>Tray width check</b> table.</li>
  <li>Check the <b>2D section / 3D view</b> drawing and the <b>Circuit reference</b> table. The drawing is indicative.</li>
  <li>Click <b>Export PDF</b> to save the tray section report (see section 5).</li>
</ol>
<p>If no result appears, make sure every cable has a valid OD, Runs ≥ 1 and complete separate-earth data.</p>

<h2>4. Adding / importing a new cable library</h2>
<p>Cable data is kept in the <b>Excel data bank</b> <code>Cable-Data-Bank.xlsx</code> (app folder). The app does not read PDFs automatically — values from the PDF datasheet are copied into Excel and verified.</p>
<h3>A. Workbook structure</h3>
<table>
  <thead><tr><th>Tab</th><th>Content</th></tr></thead>
  <tbody>
    <tr><td><b>One tab per brand</b> (Supreme, Jembo, …)</td><td>Row 2: Brand ID, Brand name, Country, Company. From row 5: one row per cable item — Product ID, Product, Construction, Insulation, Conductor, Cores, Size, OD, Weight, current ratings (Iz …), standard, source.</td></tr>
    <tr><td><b>Group_Derating</b></td><td>Grouping factor Cg (main reference): IEC B.52.20 (multicore), IEC B.52.21 (single-core) and manufacturer catalogue tables.</td></tr>
    <tr><td><b>Ambient_Derating</b></td><td>Ambient factor Ca (assessment): IEC B.52.14, NEC 310.15(B)(1) and catalogue tables.</td></tr>
    <tr><td><b>_New Brand Template</b></td><td>Empty tab for a new brand.</td></tr>
  </tbody>
</table>
<h3>B. Add a cable type to an existing brand</h3>
<ol>
  <li>Open the brand tab and type directly below the last row — the table expands automatically.</li>
  <li>Use one <b>Product ID</b> per datasheet (e.g. <code>supreme-n2xy-fr</code>) and repeat it on every row of that product.</li>
  <li>Required: Product ID, Product, Insulation (PVC / XLPE / X110), Cores (1–5), Size (mm²). <b>OD (mm)</b> is required for the tray section; <b>Weight (kg/km)</b> for the tray load check.</li>
  <li>Current ratings (Iz …) are optional — enter them only from the datasheet, with the matching Rating ambient and Rating note.</li>
  <li><b>Group derating table</b>: leave blank to use the standard tables, or select a catalogue Table ID from Group_Derating.</li>
</ol>
<h3>C. Add a new brand</h3>
<ol>
  <li>Right-click the <b>_New Brand Template</b> tab → <b>Move or Copy</b> → tick <b>Create a copy</b>.</li>
  <li>Rename the tab to the brand name (do not start it with “_”).</li>
  <li>Fill row 2 (Brand ID lower-case without spaces, e.g. <code>nexans</code>), then add the cable items as in step B.</li>
</ol>
<h3>D. Link to the app</h3>
<ol>
  <li>Save the workbook (.xlsx).</li>
  <li>In <b>Cable Data Sheet Library</b> → <b>Excel cable data bank</b> → click <b>Link / import Excel</b> → select <code>Cable-Data-Bank.xlsx</code>.</li>
  <li>Read the import message (brands, products, items and any row warnings).</li>
  <li>After editing the workbook again, click <b>Reload linked Excel</b> (Edge / Chrome remember the file) or <b>Link / import Excel</b> again.</li>
  <li>In <b>Cable Schedule/list</b>, select the product under <b>Datasheet</b>, then the <b>Item</b>.</li>
  <li><b>Use built-in data</b> returns to the app's built-in library.</li>
</ol>
<p class="muted">Do not rename the header cells or the Group_Derating / Ambient_Derating tabs. Units: mm², mm, kg/km, A, °C. Factors are multipliers (0.87, not 87). Quick CSV import remains available to add a single datasheet without Excel.</p>

<h2>5. Export PDF &amp; Export Full Report</h2>
<ol>
  <li><b>Cable Tray Section</b> and <b>User Guide</b> have an <b>Export PDF</b> button. The <b>Export Full Report</b> tab shows all reports: cable configuration, derating, tray section (including the drawing) and datasheet references.</li>
  <li>Click <b>Export PDF</b>. The browser print dialog opens.</li>
  <li>Under <b>Destination / Printer</b>, choose <b>Save as PDF</b> or <b>Microsoft Print to PDF</b>, then click <b>Save</b>.</li>
  <li>Reports print on A4 landscape, the user guide on A4 portrait. If colours are missing, enable <b>Background graphics</b> in the print options.</li>
  <li>The User Guide is printed in the currently selected language.</li>
</ol>

<h2>6. Data storage</h2>
<ul>
  <li>Configuration and the linked data bank are stored in this browser's local storage on this device; they do not sync to other devices or users.</li>
  <li><code>Cable-Data-Bank.xlsx</code> is the master data — share this file with other users, who then click <b>Link / import Excel</b>. Keep reports as PDF.</li>
</ul>`,
  },
};
