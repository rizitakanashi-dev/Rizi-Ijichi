# Components

Vanilla HTML, CSS and JavaScript served by Vite 6. No framework or component library. Primitives are inline in `index.html`; there is no shared component directory.

## Quote controls
```html
<div class="quote-controls">
  <span class="quote-count"><span id="quote-number">01</span><span class="count-divider">/</span>08</span>
  <div class="quote-buttons">
    <button id="quote-prev" aria-label="Quote sebelumnya" title="Quote sebelumnya" type="button">←</button>
    <button id="quote-pause" aria-label="Jeda pergantian quote" title="Jeda pergantian quote" type="button">Ⅱ</button>
    <button id="quote-next" aria-label="Quote berikutnya" title="Quote berikutnya" type="button">→</button>
  </div>
</div>
```

Character rendering is page-specific: `createCharacterRenderer(canvas)` in `src/character.js` returns `load(url)`, `draw()` and `reveal()`. `src/main.js` handles theme, original/ASCII, Peace/Autumn, local image selection and quote rotation. Full page source is supplied directly as generation context.
