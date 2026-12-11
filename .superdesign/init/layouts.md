# Layouts

Single-page layout embedded in `index.html`; no shared layout modules.

```html
<header class="header">
  <a class="identity" href="./" aria-label="Rizi at Ijichi, beranda">Rizi<span>@</span>Ijichi<span class="identity-dot">.</span></a>
</header>
```

Main is a two-column composition: `.copy` with status, pixel heading, quote and controls; `.art` with an oversized character canvas and orbit. Mobile stacks copy above art. Existing viewport sizing locks the page to one screen.

```html
<footer class="footer">
  <p>Sedikit kode. Banyak <span class="footer-idea">ide.</span></p>
  <label for="image-input" class="replace-image" title="Coba gambar karakter dari perangkat">Ganti gambar <span aria-hidden="true">↗</span></label>
</footer>
```

Full authoritative layout document: `index.html`. Full layout styling: `src/style.css`.
