# Rizi@Ijichi

Portofolio personal dengan komposisi poster anime: latar krem, aksen kuning dan cokelat, tulisan outline besar, serta perkenalan “Hei, aku Rizi.”

## Jalankan

```sh
npm install
npm run dev
```

Build produksi: `npm run build`. Pratinjau build: `npm run preview`.

## Tampilan dan karakter

Ilustrasi utama berada di **`public/Chitoge-Inspired Blonde Anime Character.png`**. PNG transparan dimuat langsung dari aset situs; mode ASCII digambar di canvas.

Tombol **Tampilan** membuka pengaturan tema Krem / Gelap, ilustrasi Asli / ASCII, dan karakter Poster / Peace / Autumn. Preferensi disimpan di localStorage dengan awalan `rizi-poster-`.

Pengaturan juga menyediakan pemilihan gambar lokal. Gambar diproses di perangkat, tidak diunggah, dan pilihan file hilang setelah reload. Quote bisa dijeda atau dinavigasi manual; preferensi reduced motion menjeda rotasi secara default. Dialog bisa ditutup dengan tombol tutup atau Escape.

Font DM Sans dimuat dari Google Fonts, dengan fallback sans-serif bila offline. Layout HP menggunakan scroll vertikal alami.

## Referensi desain

Preview mandiri tersedia di `design-concepts/intro-preview.html`. Konteks dan metadata draft Superdesign disimpan di `.superdesign/`.
