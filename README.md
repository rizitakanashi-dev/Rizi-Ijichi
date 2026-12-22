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

Intro profile-file berdurasi sekitar 2,8 detik memakai video hasil render Remotion, komposisi diagonal, portrait anime, dan reveal identitas `RIZI`, lalu membuka portofolio. Intro berjalan sekali per sesi tab pada kunjungan tanpa anchor; tombol **Lewati intro** dan Escape menutupnya lebih cepat. Putar ulang melalui **Tampilan → Putar ulang intro**. Preferensi reduced motion melewati intro otomatis dan menampilkan replay tanpa animasi. Source composition berada di `intro-remotion/`, sedangkan video siap pakai berada di `public/intro-profile.webm` dengan fallback MP4.

Hero memakai Anime.js untuk entrance, lalu idle motion memakai beberapa Web Animations loop dengan durasi dan fase berbeda untuk portrait, spotlight, judul, dan spark sehingga geraknya tidak serempak. Vanta.js HALO memberi cahaya latar halus dan Lottie menampilkan pulse kecil. Vanta.js dan Lottie dimuat saat hero terlihat dan animasi diizinkan. Jeda atau lanjutkan lewat **Tampilan → Animasi idle**; preferensi tersimpan. Idle berhenti saat hero tidak terlihat, tab tersembunyi, intro terbuka, atau reduced motion aktif. Animasi bagian proyek/kontak memakai Web Animations API dan IntersectionObserver. Implementasi berada di `src/motion.js`, `src/motion.css`, dan `src/lottie/activity.json`.

## Proyek dan kontak

Bagian **Proyek pilihan** menampilkan Agri-Sort AI, Rexizo Assistant, Absensi TEFA, dan AT Frontend. Agri-Sort AI dan AT Frontend memiliki tautan demo publik; semua proyek memiliki tautan repo. AI Workload Manager ditampilkan terpisah sebagai rencana proyek.

Pratinjau Agri-Sort AI di `public/agri-sort-preview.webp` adalah screenshot situs demo publik yang diambil pada 21 Desember 2026. Etalase memakai komposisi editorial asimetris di desktop dan satu kolom di HP. Teks deskripsi proyek berukuran 18–22 px, teknologi 15 px, dan tautan aksi 16 px.

Deskripsi, teknologi, dan tautan dikurasi dari repo publik [rizitakanashi-dev](https://github.com/rizitakanashi-dev) pada 21 Desember 2026. Konten statis berada di `index.html`, tanpa permintaan GitHub API saat halaman dibuka.

Bagian **Kontak** memuat email, GitHub, Instagram, WhatsApp, dan username Discord dari README profil GitHub. Discord memakai tombol salin username karena tautan di profil sumber belum menggunakan ID numerik Discord. Handler salin dan pesan fallback berada di `src/main.js`; layout dan kedua tema berada di `src/style.css`.

Verifikasi: `node --test tests/editorial-page.test.js` dan `npm run build`.

## Referensi desain

Konsep awal tersedia di `design-concepts/`. Halaman aktif berada di `index.html`; rancangan editorial dan catatan spacing tersimpan di `docs/`.
