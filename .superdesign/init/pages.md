# Page dependencies

## / (Portfolio)
```text
index.html
└── src/main.js
    ├── src/style.css
    │   └── Google Fonts: DM Sans, Pixelify Sans
    └── src/character.js
```

Content imagery loaded dynamically: `public/Cheerful Blonde Anime Girl Peace Signs.png` and `public/Windblown Autumn Anime Girl (1).png`.

No other local imports. Full render branch is inline HTML in `index.html`, not a conditional framework component. Responsive branches are CSS media queries. Pass all four source files plus the design system; total source is under 450 lines.
