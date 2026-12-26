# Rizi@Ijichi

Portofolio personal dengan komposisi editorial anime: latar arang, aksen kuning dan pink, judul PORTOFOLIO besar, serta perkenalan “Aku Rizi.” Tema terang juga tersedia.

## Jalankan

```sh
npm install
npm run dev
```

Build produksi: `npm run build`. Pratinjau build: `npm run preview`.

## Tampilan dan karakter

Ilustrasi default berada di **`public/Cheerful Blonde Anime Girl Peace Signs.png`**. PNG transparan dimuat langsung dari aset situs; mode ASCII digambar di canvas.

Tombol **Tampilan** membuka pengaturan tema Arang / Terang, ilustrasi Asli / ASCII, dan karakter Peace / Poster / Autumn / Eyepatch. Preferensi disimpan di localStorage dengan awalan `rizi-poster-`.

Pengaturan juga menyediakan pemilihan gambar lokal. Gambar diproses di perangkat, tidak diunggah, dan pilihan file hilang setelah reload. Quote bisa dijeda atau dinavigasi manual; preferensi reduced motion menjeda rotasi secara default. Dialog bisa ditutup dengan tombol tutup atau Escape.

Font DM Sans dan Barlow Condensed dimuat dari Google Fonts, dengan fallback lokal bila offline. Layout HP menggunakan scroll vertikal alami.

## Home dan bento scroll

Halaman home ikut menjadi tahap pertama dari urutan scroll: header dan hero berada di `.home-stage` / `.home-frame` di dalam `.bento-scroll`, dengan tata letak dan konten aslinya tanpa perubahan ukuran. Home tidak digeser sebagai satu blok halaman; header, item navigasi, judul poster, teks perkenalan, ilustrasi, rail, spark, pulse, dan elemen bawah hero keluar masing-masing dengan jeda, arah, dan skala sendiri. Setelahnya konten portofolio disusun sebagai papan bento lima tahap pada satu bidang sticky: **01 Beranda** (header dan hero), **02 Tentang** (perkenalan, cerita, yang dipelajari, potret), **03 Proyek pilihan / Agri-Sort AI**, **04 Rexizo Assistant & Absensi TEFA**, **05 AT Frontend & Rencana / AI Workload Manager**, dan **06 Kontak & Penutup**. Ketiga belas tile memakai konten, tautan, dan palet portofolio yang sudah ada.

Tanpa JavaScript atau saat enhancement tidak aktif, halaman home dan papan bento tampil sebagai alur dokumen biasa: header, hero, lalu grid bento statis. Di desktop minimal 1100 px lebar dan 650 px tinggi, saat reduced motion tidak aktif dan browser mendukung `100svh`, `ResizeObserver`, serta `inert`, `src/motion.js` memanggil `setupBentoScroll()` dari `src/bento-scroll.js`. Wrapper aktif setinggi `100svh + 5 × 60svh`, `.bento-sticky` menempel setinggi `100svh`, dan kedua belas kolom grid dipetakan ke bidang 12 × 12 dengan `BENTO_LAYOUTS` di `src/bento-scroll.js`. Setiap tile yang keluar menuju sisi terdekatnya sendiri sementara tile yang masuk datang dari sisi terdekat posisi barunya, dengan jeda, lintasan lokal, rotasi, penyusutan, dan fade yang berbeda; isi tile juga muncul bertahap lewat `--content-reveal` dan stagger anak. Tile yang bertahan di kedua layout bermorph mengikuti posisi scroll dengan easing `cubic-bezier(.65, 0, .35, 1)`. Label `01 / 06` sampai `06 / 06` dan bilah progres mengikuti posisi.

Scroll tetap native sepenuhnya: tidak ada intersepsi wheel, sentuhan, PageDown, panah, atau Space, tanpa snapping, dan tanpa scrollbar pengganti. Render dijadwalkan lewat `requestAnimationFrame` dari listener scroll pasif. Panel home dan tile yang keluar bidang diberi `visibility: hidden` dan `inert` agar tidak tertangkap fokus atau klik. Tautan ke `#perkenalan`, `#tentang`, `#proyek`, `#rencana`, dan `#kontak` menggulir ke tahap terkait; hash saat halaman dibuka juga langsung menuju tahapnya. Resize, perubahan mode reduced motion, atau viewport yang keluar dari syarat desktop membersihkan seluruh inline style dan mengembalikan alur statis. Tata letak statis, breakpoint HP/tablet, serta gaya aktif sticky berada di `src/style.css` dan `src/bento.css`.

## Animasi hero

Hero memakai Anime.js untuk entrance, lalu idle motion memakai beberapa Web Animations loop dengan durasi dan fase berbeda untuk portrait, spotlight, judul, dan spark sehingga geraknya tidak serempak. Vanta.js HALO memberi cahaya latar halus dan Lottie menampilkan pulse kecil. Vanta.js dan Lottie dimuat saat hero terlihat dan animasi diizinkan. Jeda atau lanjutkan lewat **Tampilan → Animasi idle**; preferensi tersimpan. Idle berhenti saat hero tidak terlihat, tab tersembunyi, atau reduced motion aktif. Implementasi berada di `src/motion.js`, `src/motion.css`, `src/bento-scroll.js`, `src/bento.css`, dan `src/lottie/activity.json`.

## Proyek dan kontak

Bagian **Proyek pilihan** menampilkan Agri-Sort AI, Rexizo Assistant, Absensi TEFA, dan AT Frontend. Agri-Sort AI dan AT Frontend memiliki tautan demo publik; semua proyek memiliki tautan repo. AI Workload Manager ditampilkan terpisah sebagai rencana proyek.

Pratinjau Agri-Sort AI di `public/agri-sort-preview.webp` adalah screenshot situs demo publik yang diambil pada 21 Desember 2026. Teks deskripsi proyek berukuran 18–22 px, teknologi 15 px, dan tautan aksi 16 px pada tampilan editorialnya; tile bento menyesuaikan ukuran huruf agar tetap terbaca di dalam bidang sticky.

Ritme morph, tile yang bergeser berlawanan arah, dan easing scroll diadaptasi dari referensi gerak lokal `bento-morph-studio.html`. Referensi itu tidak disertakan di repo dan hanya dipakai sebagai acuan gerak; identitas, teks, gambar, metrik buatan, urutan mengetik, dan navigasi layarnya tidak disalin.

Deskripsi, teknologi, dan tautan dikurasi dari repo publik [rizitakanashi-dev](https://github.com/rizitakanashi-dev) pada 21 Desember 2026. Konten statis berada di `index.html`, tanpa permintaan GitHub API saat halaman dibuka.

Bagian **Kontak** memuat email, GitHub, Instagram, WhatsApp, dan username Discord dari README profil GitHub. Discord memakai tombol salin username karena tautan di profil sumber belum menggunakan ID numerik Discord. Handler salin dan pesan fallback berada di `src/main.js`; layout dan kedua tema berada di `src/style.css`.

## Verifikasi

```sh
npm test
npm run test:browser
npm run build
```

`npm test` menjalankan pemeriksaan sumber, kontrak enam tahap scroll (home dan lima layout bento), easing, dan static-first CSS di `tests/editorial-page.test.js`. `npm run test:browser` menjalankan regresi browser Playwright di `tests/motion.browser.js` untuk tahap home dan lima tahap bento desktop, transisi dan arah balik, layout home di beberapa ukuran desktop, wheel/PageDown/panah native, tautan hash dan deep link, inert/focus, tema dan pengaturan, reduced motion, HP/landscape pendek, WebGL gagal, serta fallback tanpa JavaScript (memakai Brave/Chromium yang terpasang, atau atur `PLAYWRIGHT_EXECUTABLE_PATH`; screenshot opsional dengan `MOTION_SCREENSHOTS=/tmp/opencode/shots`). Build produksi saat ini masih mengeluarkan peringatan ukuran chunk Three.js di atas 500 kB dan penggunaan `eval` di `lottie-web`; keduanya tidak menggagalkan build.

## Referensi desain

Konsep awal tersedia di `design-concepts/`. Halaman aktif berada di `index.html`; rancangan editorial dan catatan spacing tersimpan di `docs/`.
