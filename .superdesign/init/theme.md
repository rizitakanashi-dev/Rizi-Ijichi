# Theme

## Compact tokens

Dark: background `#171c25`, text `#eeeade`, muted `#9b9fa6`, accent `#e8bc79`, line `#343942`, orbit `#202833`, button `#242b35`, art-shadow `#526861`, art-mid `#a4bab3`, art-light `#e8dbb7`.

Soft: background `#f2eddf`, text `#344c42`, muted `#727e70`, accent `#a06b37`, line `#d4d6c5`, orbit `#e3e6d5`, button `#e9e7d8`, art-shadow `#172e26`, art-mid `#2d493a`, art-light `#48634b`.

Fonts: Pixelify Sans display, DM Sans body. Heading originally clamp(64px,7.8vw,146px), reduced by viewport height; body quote 17–22px. Outer padding clamp(24px,5.2vw,100px). Breakpoints 600px, 900px, 1500px, short landscape 500px height. Controls radius 8px; group 12px. Reduced motion disables animation.

## Raw token definitions
```css
:root {font-family:'DM Sans',sans-serif;color-scheme:dark;--bg:#171c25;--text:#eeeade;--muted:#9b9fa6;--accent:#e8bc79;--line:#343942;--art:#a4bab3;--orbit:#202833;--button:#242b35;--art-shadow:#526861;--art-light:#e8dbb7;--art-mid:#a4bab3}
:root[data-theme='soft'] {color-scheme:light;--bg:#f2eddf;--text:#344c42;--muted:#727e70;--accent:#a06b37;--line:#d4d6c5;--art:#344c42;--orbit:#e3e6d5;--button:#e9e7d8;--art-shadow:#172e26;--art-light:#48634b;--art-mid:#2d493a}
```

Full stylesheet source passed directly: `src/style.css` (108 lines). Theme toggling is in `src/main.js`; initial persisted theme is set in the head of `index.html`.
