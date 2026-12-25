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

## Intro summon

Kunjungan langsung pertama di tiap tab membuka intro summon SSR selama 2,6 detik. Urutannya: sistem mengunci, energi memusat, kartu hasil dan teks `RIZI` terungkap, lalu dua tirai diagonal membuka hero. Status tersimpan di `sessionStorage` dengan kunci `rizi-gacha-intro-seen`, jadi reload, deep link (`#proyek`, `#kontak`, dan sejenisnya), dan kunjungan berikutnya di tab yang sama tidak memutar ulang otomatis. Tombol **Lewati summon** atau Escape langsung menutup intro dan memindahkan fokus ke hero; tombol **Putar ulang summon** di dialog Tampilan memutar ulang dan mengembalikan fokus ke pemicu pengaturan. Saat fokus berada di dialog, gerak idle hero dijeda.

Preferensi `prefers-reduced-motion: reduce` melewati intro sepenuhnya tanpa memuat WebGL. Jika Three.js gagal dimuat atau konteks WebGL tidak tersedia, intro menampilkan kartu hasil statis dengan salinan yang sama lalu tetap ditutup. Three.js hanya diimpor dinamis saat intro benar-benar tampil, pixel ratio dibatasi maksimal 1,5, partikel dan cincin bersifat deterministik, dan renderer, geometri, material, serta ukuran canvas dibersihkan setelah handoff atau saat intro dilewati. Implementasi berada di `src/gacha-intro.js`, `src/gacha-intro.css`, dan `src/gacha-timeline.js`.

Referensi gerak untuk ritme summon adalah video YouTube [10x Pull and THIS Happens… Kayron Appears | Chaos Zero Nightmare](https://www.youtube.com/watch?v=RkEAi_AQ5Po). Video, logo, dan aset permainan tersebut tidak diunduh, disematkan, atau dikirim bersama situs; efeknya direkonstruksi secara prosedural memakai portret dan palet portofolio yang sudah ada.

Hero memakai Anime.js untuk entrance, lalu idle motion memakai beberapa Web Animations loop dengan durasi dan fase berbeda untuk portrait, spotlight, judul, dan spark sehingga geraknya tidak serempak. Vanta.js HALO memberi cahaya latar halus dan Lottie menampilkan pulse kecil. Vanta.js dan Lottie dimuat saat hero terlihat dan animasi diizinkan. Jeda atau lanjutkan lewat **Tampilan → Animasi idle**; preferensi tersimpan. Idle berhenti saat hero tidak terlihat, tab tersembunyi, atau reduced motion aktif. Animasi bagian proyek/kontak memakai Web Animations API dan IntersectionObserver. Implementasi berada di `src/motion.js`, `src/motion.css`, dan `src/lottie/activity.json`.

## Proyek dan kontak

Bagian **Proyek pilihan** menampilkan Agri-Sort AI, Rexizo Assistant, Absensi TEFA, dan AT Frontend. Agri-Sort AI dan AT Frontend memiliki tautan demo publik; semua proyek memiliki tautan repo. AI Workload Manager ditampilkan terpisah sebagai rencana proyek.

Pratinjau Agri-Sort AI di `public/agri-sort-preview.webp` adalah screenshot situs demo publik yang diambil pada 21 Desember 2026. Etalase memakai komposisi editorial asimetris di desktop dan satu kolom di HP. Teks deskripsi proyek berukuran 18–22 px, teknologi 15 px, dan tautan aksi 16 px.

Pada desktop minimal 1100 px lebar dan 650 px tinggi, saat reduced motion tidak aktif dan browser mendukung `animation-timeline: view()`, bagian Agri-Sort AI menjadi satu scene sticky pendek. Panel pratinjau menyempit dari crop lebar menjadi kolom kanan sementara informasi proyek muncul di kiri mengikuti scroll vertikal native. Scene menambah 56vh jarak scroll (di bawah batas 70vh), tidak menangkap wheel, sentuhan, atau tombol keyboard, tidak memakai snapping, dan tidak mengganti scrollbar. Fokus keyboard di dalam scene langsung menetapkan komposisi akhir yang terbaca. Mobile, landscape pendek, reduced motion, browser tanpa dukungan scroll-driven animation, dan pengunjung tanpa JavaScript tetap mendapat layout statis biasa; semua teks dan tautan tetap tersedia. Pengaturan berada di `src/project-morph.css`, dengan pemicu kelas `motion-ready` dari `src/motion.js`.

Ritme crop, panel yang berbagi tepi, dan easing scroll diadaptasi dari referensi gerak lokal `bento-morph-studio.html`. Referensi itu tidak disertakan di repo dan hanya dipakai sebagai acuan gerak; identitas, teks, gambar, dan navigasi layarnya tidak disalin.

Deskripsi, teknologi, dan tautan dikurasi dari repo publik [rizitakanashi-dev](https://github.com/rizitakanashi-dev) pada 21 Desember 2026. Konten statis berada di `index.html`, tanpa permintaan GitHub API saat halaman dibuka.

Bagian **Kontak** memuat email, GitHub, Instagram, WhatsApp, dan username Discord dari README profil GitHub. Discord memakai tombol salin username karena tautan di profil sumber belum menggunakan ID numerik Discord. Handler salin dan pesan fallback berada di `src/main.js`; layout dan kedua tema berada di `src/style.css`.

## Verifikasi

```sh
npm test
npm run test:browser
npm run build
```

`npm test` menjalankan pemeriksaan sumber dan timeline di `tests/editorial-page.test.js`. `npm run test:browser` menjalankan regresi browser Playwright di `tests/motion.browser.js` (memakai Brave/Chromium yang terpasang, atau atur `PLAYWRIGHT_EXECUTABLE_PATH`; screenshot opsional dengan `MOTION_SCREENSHOTS=/tmp/opencode/shots`). Build produksi saat ini masih mengeluarkan peringatan ukuran chunk Three.js di atas 500 kB dan penggunaan `eval` di `lottie-web`; keduanya tidak menggagalkan build.

## Referensi desain

Konsep awal tersedia di `design-concepts/`. Halaman aktif berada di `index.html`; rancangan editorial dan catatan spacing tersimpan di `docs/`.
